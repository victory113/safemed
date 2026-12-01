/**
 * The patient's home screen.
 *
 * Order on the page is a safety decision, not a layout one. Safety findings
 * come first, because a serious interaction is the most important thing
 * SafeMed has to say. The daily check-in comes next, because it is what a
 * patient opens the app to do. Adherence and the medication list follow.
 */
import { AppShell, type Section } from "../../shell/AppShell";
import { icons } from "../../shell/icons";
import { useSession } from "../../session/useSession";
import { AdherenceSummary } from "./AdherenceSummary";
import { Caregivers } from "./Caregivers";
import { Medications } from "./Medications";
import { SafetyFindings } from "./SafetyFindings";
import { TodayDoses } from "./TodayDoses";
import { useDashboard } from "./useDashboard";
import "./dashboard.css";

/* The rail's destinations. Every one is a section that exists on this page -
   there is no entry here for something we have not built. */
const SECTIONS: Section[] = [
  { id: "safety", label: "Safety checks", icon: icons.shield },
  { id: "today", label: "Today's doses", icon: icons.clock },
  { id: "adherence", label: "Last 7 days", icon: icons.chart },
  { id: "medications", label: "Medications", icon: icons.pill },
  { id: "caregivers", label: "Who can see this", icon: icons.people },
];

export function Dashboard() {
  const { user } = useSession();
  const { doses, history, adherence, findings, medications, loading, error, reload } =
    useDashboard();

  /* A patient's first name is enough, and friendlier than the full name. */
  const firstName = user?.full_name?.split(" ")[0] ?? "";

  /* Today's date, in the reader's own zone. Dose schedules render in UTC
     because they are the number she typed, but this is a real instant and
     must agree with the calendar on her wall. */
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <AppShell sections={SECTIONS}>
      <div className="dash-greeting">
        <h1>{firstName ? `Hello, ${firstName}.` : "Hello."}</h1>
        <p>Here is where things stand today, {today}.</p>
      </div>

      {/* A failed load is reported in place. The alternative - an empty
          dashboard with no explanation - would read as "nothing is wrong",
          which is the one thing a safety screen must never imply when it
          does not actually know. */}
      {error && (
        <div className="dash-error" role="alert">
          <p className="dash-error__title">We could not load your information</p>
          <p>{error}</p>
          <button type="button" onClick={() => void reload()}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <p className="dash-loading" role="status">
          Loading your information...
        </p>
      ) : (
        !error && (
          <div className="dash-grid">
            <div className="dash-col dash-col--main">
              <div id="safety">
                <SafetyFindings findings={findings} onChange={reload} />
              </div>
              <div id="today">
                <TodayDoses doses={doses} onChange={reload} />
              </div>
            </div>
            <div className="dash-col dash-col--side">
              <div id="adherence">
                <AdherenceSummary adherence={adherence} history={history} />
              </div>
              <div id="medications">
                <Medications medications={medications} onChange={reload} />
              </div>
              <div id="caregivers">
                <Caregivers />
              </div>
            </div>
          </div>
        )
      )}

      <footer className="dash-footer">
        <span>SafeMed</span>
        <span>
          Not a medical device. Does not diagnose or prescribe. Always speak to
          your doctor or pharmacist.
        </span>
      </footer>
    </AppShell>
  );
}
