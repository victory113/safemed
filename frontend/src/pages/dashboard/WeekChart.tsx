/**
 * The last seven days, one column per day.
 *
 * It exists because a single percentage hides its own shape. 86% over a week
 * could be six perfect days and one bad one, or seven mediocre ones, and
 * those are different conversations with a pharmacist. The figure says how
 * much; this says when.
 *
 * Three rules it follows, all of them from the same place as the rest of the
 * interface:
 *
 * 1. Colour is never the only signal (NFR-08). Every column carries a mark -
 *    a tick for a day with nothing missed, a cross for a day with a missed
 *    dose, a dash for a day with nothing due - and every column has a text
 *    equivalent read out to assistive technology.
 * 2. Days are grouped in UTC, exactly as the dose rows and the adherence
 *    figure are. Grouping by the reader's local day here would put a dose in
 *    a different column from the day it is listed under three cards above.
 * 3. Deliberate skips are not failures. They are drawn, but they do not turn
 *    a day into a missed one, because the API excludes them from the rate for
 *    the same reason.
 */
import type { Dose } from "../../api/types";

interface Day {
  key: string;
  /** One or two letters, e.g. "Mo". */
  initial: string;
  /** Spoken label, e.g. "Monday 24 November". */
  spoken: string;
  taken: number;
  missed: number;
  skipped: number;
  /** Resolved one way or the other: taken or missed. */
  due: number;
  /** Scheduled but not yet resolved - today's later doses, mostly. */
  pending: number;
}

const UTC_DAY = { timeZone: "UTC" } as const;

function buildWeek(history: Dose[], days = 7): Day[] {
  const byKey = new Map<string, Day>();

  /* Start from the days themselves rather than from the doses: a day with no
     dose at all still needs a column, or the week silently shortens. */
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(
      now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i,
    ));
    const key = d.toISOString().slice(0, 10);
    byKey.set(key, {
      key,
      initial: d.toLocaleDateString([], { weekday: "short", ...UTC_DAY }).slice(0, 2),
      spoken: d.toLocaleDateString([], {
        weekday: "long", day: "numeric", month: "long", ...UTC_DAY,
      }),
      taken: 0,
      missed: 0,
      skipped: 0,
      due: 0,
      pending: 0,
    });
  }

  for (const dose of history) {
    const key = dose.scheduled_for.slice(0, 10);   // the API sends UTC
    const day = byKey.get(key);
    if (!day) continue;
    if (dose.status === "TAKEN") { day.taken++; day.due++; }
    else if (dose.status === "MISSED") { day.missed++; day.due++; }
    else if (dose.status === "SKIPPED") { day.skipped++; }
    else { day.pending++; }   // SCHEDULED or DUE: the day is not over
  }

  return [...byKey.values()];
}

function describe(day: Day): string {
  /* A day still in progress is not a day with nothing on it. Saying "nothing
     due" about today, while seven doses sit unticked three cards above, is
     the interface contradicting itself. */
  if (day.due === 0 && day.skipped === 0) {
    return day.pending > 0
      ? `${day.spoken}: ${day.pending} still to come`
      : `${day.spoken}: nothing scheduled`;
  }
  const parts = [`${day.taken} taken`];
  if (day.missed > 0) parts.push(`${day.missed} missed`);
  if (day.skipped > 0) parts.push(`${day.skipped} skipped`);
  if (day.pending > 0) parts.push(`${day.pending} still to come`);
  return `${day.spoken}: ${parts.join(", ")}`;
}

export function WeekChart({ history }: { history: Dose[] }) {
  const week = buildWeek(history);

  /* Nothing has resolved all week. A row of empty columns would imply seven
     days of doing nothing, which is not what happened. */
  if (week.every((d) => d.due === 0 && d.skipped === 0)) return null;

  return (
    <div className="week">
      <ol className="week__days">
        {week.map((day) => {
          const total = day.due + day.skipped;
          const state =
            day.missed > 0 ? "missed"
            : total > 0 ? "clear"
            : day.pending > 0 ? "pending"
            : "none";
          return (
            <li key={day.key} className="week__day">
              {/* The bar is decorative: the whole column is described once,
                  below, so a screen reader hears one sentence per day rather
                  than a stack of unlabelled fragments. */}
              {/* Height is the share of that day's doses that were taken,
                  not how many were scheduled. Maria takes seven a day every
                  day, so a bar sized by dose count would be the same height
                  all week and carry nothing the mark does not already say.
                  Skips are excluded from both halves of the fraction, for
                  the same reason the API leaves them out of the rate. */}
              <div className="week__bar" aria-hidden="true" data-state={state}>
                <span
                  className="week__fill"
                  style={{
                    height: day.due === 0 ? 0 : `${(day.taken / day.due) * 100}%`,
                  }}
                />
              </div>
              <span className="week__mark" aria-hidden="true" data-state={state}>
                {state === "clear" ? "✓"
                  : state === "missed" ? "✗"
                  : state === "pending" ? "·"
                  : "–"}
              </span>
              <span className="week__initial" aria-hidden="true">{day.initial}</span>
              <span className="sr-only">{describe(day)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
