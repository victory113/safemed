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
 * The highlighted item is the one the reader last chose, not a guess at what
 * is on screen. Scroll-spy was tried and removed: the content is two columns,
 * so a tall card in the main column sits above every section in the side
 * column at the same time, and "which section am I looking at" has no single
 * answer. A highlight that contradicts the click is worse than no highlight.
 */
import { useState, type ReactNode } from "react";

import { useSession } from "../session/useSession";
import "./shell.css";

export interface Section {
  id: string;
  label: string;
  icon: ReactNode;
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
  const [active, setActive] = useState<string | null>(sections[0]?.id ?? null);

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
                    onClick={() => setActive(s.id)}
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

