/**
 * The frame both dashboards sit in: brand bar, section navigation, content.
 *
 * Two decisions worth knowing.
 *
 * The navigation points at sections of the page the reader is already on, not
 * at routes. SafeMed genuinely has one screen per role - the sections are
 * real, the destinations are real, and nothing in the sidebar leads somewhere
 * that does not exist. A nav item that goes nowhere would be the one thing
 * this application must never do: show someone something that is not true.
 *
 * The active item is derived from what is actually on screen rather than from
 * the last link clicked, so scrolling and clicking agree with each other.
 */
import { useEffect, useState, type ReactNode } from "react";

import { useSession } from "../session/useSession";
import "./shell.css";

export interface Section {
  id: string;
  label: string;
  icon: ReactNode;
}

/** Which section is currently nearest the top of the viewport. */
function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
          else visible.delete(entry.target.id);
        }
        /* The topmost visible section wins. Without this, scrolling down
           would highlight whichever section happened to fire last. */
        let best: string | null = null;
        let bestTop = Infinity;
        for (const [id, top] of visible) {
          if (top < bestTop) {
            bestTop = top;
            best = id;
          }
        }
        if (best) setActive(best);
      },
      /* Ignore the strip under the sticky header, so a section counts as
         "current" only once it is genuinely in view. */
      { rootMargin: "-88px 0px -55% 0px", threshold: 0 },
    );

    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((n): n is HTMLElement => n !== null);
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [ids.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  return active;
}

export function AppShell({
  sections,
  children,
  mainId = "dash-main",
}: {
  sections: Section[];
  children: ReactNode;
  mainId?: string;
}) {
  const { user, logOut } = useSession();
  const active = useActiveSection(sections.map((s) => s.id));

  return (
    <div className="shell">
      <a className="sr-only shell-skip" href={`#${mainId}`}>
        Skip to content
      </a>

      <header className="shell-bar">
        <div className="shell-bar__brand">
          <span className="shell-bar__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 3 27 7v8c0 7-11 14-11 14S5 22 5 15V7l11-4Z"
                    stroke="currentColor" strokeWidth="2" />
              <path d="M16 10v12m-6-6h12" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="shell-bar__name">SafeMed</span>
        </div>

        <div className="shell-bar__account">
          {user && (
            <span className="shell-bar__who">
              {user.full_name}
              <span className="shell-bar__role">
                {user.role === "CAREGIVER" ? "Caregiver" : "Patient"}
              </span>
            </span>
          )}
          <button type="button" className="shell-bar__out" onClick={logOut}>
            Log out
          </button>
        </div>
      </header>

      {/* A rail with no destinations is just an empty column, so a screen
          that has no sections to offer does not get one. The caregiver view
          is the case: its sections only exist once a patient is selected,
          and links to sections that are not on the page would be exactly the
          dead controls this application must not show. */}
      <div className={sections.length > 0 ? "shell-body" : "shell-body shell-body--plain"}>
        {sections.length > 0 && (
          <nav className="shell-nav" aria-label="Sections on this page">
            <ul>
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="shell-nav__link"
                    aria-current={active === s.id ? "true" : undefined}
                  >
                    <span className="shell-nav__icon" aria-hidden="true">{s.icon}</span>
                    <span>{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            {/* The disclaimer lives here rather than in a footer nobody
                scrolls to. It is the one piece of text on this screen that
                has to be readable at every moment, not only at the bottom. */}
            <p className="shell-nav__note">
              SafeMed does not diagnose or prescribe. Always speak to your
              doctor or pharmacist.
            </p>
          </nav>
        )}

        <main id={mainId} className="shell-main">
          {children}
        </main>
      </div>
    </div>
  );
}

