# SafeMed — Presentation Script

Ten minutes, then two minutes of questions. This document is what you rehearse
from. [DEMO.md](DEMO.md) is the longer run sheet and stays the reference for
setup and for the full version of each beat; this is the cut that fits the
clock.

---

## 1. Read this first: the deck changed after this script was written

On Dec 1 the deck went from eleven presented slides to **fifteen**, to cover
three rubric criteria it was missing. This document has been reconciled to
the deck that will actually play. Two things follow from that history, and
both of them matter more than anything else on this page.

**The deck is the authority on slide numbers and timings, not this file.**
Every window below was read out of the deck's own speaker notes.

**What the Dec 1 rebuild changed**, if you remember the deck differently: the
seven stale notes below are fixed, the demo beats now add up to the 2:10
window they are given, slide 4 names eight key requirements instead of
counting them, and **slide 20 is a new hidden sequence diagram**. Four layout
defects were fixed at the same time. The deck was verified against the built
file before it replaced the old one.

**Seven speaker notes were stale and have been fixed in the deck itself.**
They were written when Pacifique opened the talk and Victory presented the
bug, and the reorder rewrote each note's timing prefix without touching its
body. They are corrected in the `.pptx` now, so presenter view is safe to
read. Listed here only so nothing surprises you if you remember the old
wording:

| Slide | It used to say | It now says |
|---|---|---|
| **1** | *"I'm Pacifique, I built the patient interface"* | *"I'm Victory — I built the safety engine, the recall monitoring and the background jobs"* |
| **2** | HAND OVER: *"Victory built the engine…"* | *"Keep going — slide 3 is yours"* |
| **6** | *"the bug on slide 5"* | the bug on slide 7 |
| **6** | HAND OVER: *"Back to Victory for what nearly went wrong"* | *"NO HANDOVER: slide 7, the bug, is yours"* |
| **6** | *"Appendix slides 10, 11 and 12"* | *"Hidden slides 18 and 19"* |
| **7** | HAND OVER: *"Chima has the numbers we got out of that"* | *"Keep going — slide 8, the measurement, is yours too"* |
| **9** | *"the defect Victory described"* | *"the defect I described on slide 7"* |

Four of those were phantom handovers — a note telling you to hand over when
the next slide was still yours. None remain. **The general rule still holds:
if a note ever says HAND OVER and the next slide carries your own name,
ignore it.**

Nine further appendix slides were deleted in an earlier pass rather than
carried. Nobody digs through a long appendix under pressure, and what was on
them is in the report, which is where a marker looks anyway. The five that
exist are there for a reason: sources, the recall comparison, the demo as
screenshots, and the recall sequence diagram.

---

## 2. Run of show

Victory opens with five slides, leads the demo, and closes. Chima has the
engineering middle. Pacifique has the human half and the run-in to the close.

| | Time | Length | What | Who |
|---|---|---|---|---|
| Slide 1 | 0:00 | 0:20 | SafeMed — title and team | **Victory** |
| Slide 2 | 0:20 | 0:30 | Two safe prescriptions, nobody holding the list | **Victory** |
| Slide 3 | 0:50 | 0:40 | The architecture is one arrow | **Victory** |
| Slide 4 | 1:30 | 0:40 | What it had to do, and what it is made of | **Victory** |
| Slide 5 | 2:10 | 0:35 | Two functions carry the whole argument | **Victory** |
| Slide 6 | 2:45 | **2:10** | **Live demonstration** — two accounts, one database | **all three** |
| Slide 7 | 4:55 | 0:45 | The bug that defined the project | **Chima** |
| Slide 8 | 5:40 | 0:40 | So we measured what name matching misses | **Chima** |
| Slide 9 | 6:20 | 0:40 | How we know it works | **Chima** |
| Slide 10 | 7:00 | 0:35 | Consent is a switch only the patient holds | **Chima** |
| Slide 11 | 7:35 | 0:30 | Designed for someone who is seventy-two | **Pacifique** |
| Slide 12 | 8:05 | 0:35 | Where the AI is, and where it is not | **Pacifique** |
| Slide 13 | 8:40 | 0:35 | How the three of us worked | **Pacifique** |
| Slide 14 | 9:15 | 0:20 | What we did not build, and what comes next | **Pacifique** |
| Slide 15 | 9:35 | 0:20 | What SafeMed argues | **Victory** |
| | 9:55 | | **five seconds of slack** | |
| Q&A | | 2:00 | | whoever owns the area |

**Hidden slides 16–21.** Advancing past slide 15 ends the show rather than
walking into them. To reach one, type its number and press Enter while
presenting.

| Slide | What it is | When you reach for it |
|---|---|---|
| 16 | Sources | the four citations, if anyone asks |
| 17 | Two recalls, two levels of certainty | if a recall question needs a screen |
| 18 | The patient screen | demo fallback, and for B3 if the projector will not show the browser |
| 19 | The caregiver view | demo fallback |
| 20 | **The recall sequence diagram** | **"show us a design artefact" — the UML the deck otherwise only points at** |
| 21 | **The GitHub Projects board** | **"how did you manage the work?" — twelve issues, all closed, each card linked to its pull request** |

Each slide carries its presenter's name in the top right, for the audience
and for the marker filling in an individual grade. The timings are in the
speaker notes as `[0:20-0:50] VICTORY` prefixes, so presenter view tells you
whose turn it is and whether you are ahead, without arithmetic.

---

## 3. Who says what, and why

Victory frames the project and ends it, which is the right shape for a team
lead: the person who opens has the audience's attention before anyone is
invested, and the person who closes is the one they remember. The middle
belongs to Chima and Pacifique, so the talk is visibly a team's and not one
person's with two helpers.

Each person's demo beats stay together. A demo that changes presenter every
forty seconds loses more to handovers than it gains in fairness.

| | Total | Takes |
|---|---|---|
| **Victory** | **3:48** | Slides 1–5 · demo B1–B2 · Slide 15, the close |
| **Chima** | **3:16** | demo B5–B6 · Slides 7, 8, 9, **10 consent & the audit log, his own** |
| **Pacifique** | **2:51** | demo B3–B4 · **11 the interface, his own** · Slides 12, 13, 14 |

Those totals assume the demo lands on its 2:10 window, with each pair of
beats taking its share of it. Victory's block is the longest because it now
carries the two rubric slides — requirements and the code walkthrough — on
top of the opening, and Pacifique's is the shortest at 2:51. If a marker
asks why the split is uneven, that is the answer, and the code ownership
below is the evidence.

**What each person owns in the code**, which is what you say if asked why the
split is what it is:

- **Victory** — the safety engine, interaction matching, recall monitoring,
  the background workers, the AI layer, CI and the documents. Around nine in
  ten of the commits — it was 80 of 90 on Dec 1, and it moves every time
  anybody pushes, so say the proportion rather than a count.
- **Chima** — authentication and JWT, consent grants, caregiver views,
  role-based access and the append-only audit log.
- **Pacifique** — the account pages, accessibility, the API client, and the
  integration conflict.

> **Slide 13 says 84 commits and the repository has moved past it** — it was
> 90 on Dec 1 and it climbs with every push, including the ones that fix the
> deck. Pacifique presents that slide. Say "eighty-four at the point we built
> this deck", or say no number and talk about the proportion instead. What
> you must not do is read 84 off the slide as a current fact and have a
> marker count.

### Four parts you will be presenting outside your own code

Equal time means two of you present material someone else built. That is
normal and fine — but **learn it properly, because a follow-up question goes
to the presenter first.**

- **Chima, slides 7, 8 and 9.** Slide 7 is Victory's bug and you are telling
  it in the first person — "I want to show you the bug" — so own it. You need
  where the 25%, 45% and 70% came from, and the four test levels on slide 9.
  Read [EVALUATION.md](EVALUATION.md) once.
- **Pacifique, slide 12 and demo B4 (the live recall).** You need the
  CONFIRMED-versus-POSSIBLE rule cold: a recall is confirmed only when it
  names the exact product code on her record, and 45 of 100 FDA recalls carry
  no usable identifier. You also need the three AI rules and the eleven
  forbidden patterns — skim `app/services/ai_explainer.py`, it is a list you
  can read in two minutes.

**If a question goes past what you know, hand it over out loud:** *"Victory
measured that — Victory?"* That reads as a team that knows its own work. What
reads badly is guessing.

### The running order, and the four handovers

| | Who | What | Length |
|---|---|---|---|
| 1 | **Victory** | Slides 1–5, then demo B1–B2 | 3:28 |
| 2 | **Pacifique** | demo B3–B4 | 0:51 |
| 3 | **Chima** | demo B5–B6, then slides 7–10 | 3:16 |
| 4 | **Pacifique** | Slides 11–14 | 2:00 |
| 5 | **Victory** | Slide 15, the close | 0:20 |

**Four handovers.** Victory holding the opening block and the close means the
talk starts and ends in one voice, and each person's slides sit in one run
instead of being scattered. Rehearse them with the actual laptop and the
actual clicker:

1. Victory → Pacifique, during the demo, after B2: *"Pacifique built the screen she actually uses every day."*
2. Pacifique → Chima, during the demo, after B4: *"Chima will show you what her daughter can see."*
3. Chima → Pacifique, after slide 10: *"Pacifique will show you who all of this was built for."*
4. Pacifique → Victory, after slide 14: *"Victory opened, and he'll close."*

**There is no handover between the demo and slide 7.** Chima finishes B6 and
walks straight into the bug. The deck's note says otherwise; it is wrong.

**Decide who holds the clicker.** Simplest is one driver the whole way —
Victory, since he drives the demo — with the other two speaking while he
advances. Passing a laptop three times is three chances to lose the display.

---

## 4. Before you walk in

The full checklist is in [DEMO.md](DEMO.md) under *Before you start*. The short
version, in order:

```powershell
cd ~/dev/safemed; .\scripts\setup.ps1 -Demo
```

```powershell
docker compose exec api python -c "from app.workers.tasks import explain_findings; print(explain_findings())"
```

Expect `'ok': 10`. Then clear the audit log, start the frontend, log in once to
check, and log out:

```powershell
docker compose exec db psql -U safemed -d safemed -c "DELETE FROM audit_events;"
```

```powershell
npm run dev --prefix frontend
```

**Read the port it prints — it must be 5173.** If another dev server already
holds it, Vite starts on 5174 or 5175 instead, and the API accepts
cross-origin requests from 5173 only. The app then loads, looks completely
normal, and fails every request with *Could not reach SafeMed*. Kill the other
server and start again:

```powershell
Get-NetTCPConnection -LocalPort 5173 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

Then, before anyone is watching:

- **Two browser windows, not two tabs.** Tabs share storage and will sign one
  account out mid-demo. Window 1 logged out on the login page, window 2 ready.
- **A terminal visible**, large font, for the recall command and the audit log.
- **Browser zoom about 125%.** The back row cannot read the source citations,
  and slide 7 depends on them reading *Involves: Aspirin, Warfarin*.
- **Do Not Disturb on.** You are projecting a login screen.
- Laptop plugged in, sleep disabled.


---

## 5. The script

Say these in your own words. The sentences in **bold** are the ones that carry
the argument — those, say close to verbatim. These are the deck's speaker
notes, with the five stale ones from section 1 corrected.

### Slide 1 — Title · 0:00–0:20 · VICTORY

> "SafeMed is continuous medication safety monitoring with caregiver alerts.
> **I'm Victory — I built the safety engine, the recall monitoring and the
> background jobs.** Chima built authentication, consent and the audit log.
> Pacifique built the patient interface and the API client."

Know this sentence rather than reading it. It is the first thing the room
hears, and it is the one place a stumble costs you more than the words.

Do not open the app yet. Twenty seconds, then move.

### Slide 2 — The problem · 0:20–0:50 · VICTORY

> "The FDA estimates medication errors injure around 1.3 million people a year
> in the United States. **Most of that is not one bad prescription. It is two
> reasonable prescriptions from two prescribers who never see each other's
> work** — and nobody holding the whole list.
>
> The information needed to catch it is already public. RxNorm publishes
> standard drug naming. openFDA publishes recalls continuously. DDInter
> publishes 160,235 peer-reviewed interaction pairs.
>
> **None of it is anywhere near the person actually taking the tablets, and
> none of it is watching continuously.** That gap is the project."

No handover here — slide 3 is yours as well. Keep going.

### Slide 3 — The architecture is one arrow · 0:50–1:30 · VICTORY

> "The whole design is one rule about ordering.
>
> **Authoritative data decides whether something is dangerous. A deterministic
> engine evaluates it. Only then, and only to rephrase a finding that already
> exists, does a language model run.**
>
> That ordering is why every warning in this system can name its source. The
> severity on the screen is the severity DDInter recorded — we never infer it.
>
> **Reverse that arrow and you get a different system.** Put the patient's
> data into a model and ask it *is this safe?* — and it answers confidently
> whether or not it is right. There is no citation, so a pharmacist has
> nothing to check. And the severity would be invented rather than read from
> a source.
>
> If you remember one thing from this talk, remember the direction of that
> arrow, because everything else follows from it."

Do not rush this slide. It is the thesis.

**Say the reversed-arrow panel.** It is the right-hand half of the slide and
it is the part that makes the argument land — the arrow on its own is just a
diagram until you say what the other direction costs. It is also the answer
to "couldn't ChatGPT do this?" before anybody asks it.

### Slide 4 — What it had to do, and what it is made of · 1:30–2:10 · VICTORY

> "Seventy-one requirements, layered — business, user, functional,
> non-functional, five that exist only to constrain the AI, and three
> boundary constraints.
>
> Rather than read you the count, here are the eight that carry the system.
> Four functional. **Interacting drugs are matched by identifier, with names
> as a fallback only** — that is FR-09, and it is the requirement the bug on
> slide 7 created. **Severity is derived from the dataset and never
> inferred.** openFDA is polled on a schedule with nobody present, which is
> what makes the word *continuous* honest. And a recall is confirmed only on
> an exact product match.
>
> Four non-functional. **No patient identifier ever reaches a third-party AI
> service.** An external service failing has to degrade the system, never
> stop it. Safety evaluation had to finish within a second — **it runs in
> seven milliseconds.** And the accessibility floor: eighteen pixel text,
> forty-four pixel targets, colour never the only signal.
>
> **Every functional requirement names the test that proves it**, so when we
> say we built something that is a command you can run, not a claim you have
> to take on trust.
>
> On the right is the domain model — six entities, which is the whole schema.
> The full class, sequence and ER diagrams are in the design document, and
> slide 20 is the recall sequence if anyone wants to see one."

This slide and slide 9 are what the rubric asks for. Do not skip them to buy
time for the demo.

Eight requirements in forty seconds is too many to read out. Say the four
bolded ones properly and let the slide carry the other four — they are on
screen with their identifiers, which is what the criterion is actually
asking for.

### Slide 5 — Two functions carry the whole argument · 2:10–2:45 · VICTORY

> "I want to show you two functions, because between them they are the whole
> argument.
>
> On the left, severity. DDInter grades every pair — major, moderate, minor.
> **We translate that into our own enum and nothing else. We never decide how
> serious something is; we read it.** And notice 'unknown' maps to mild, not
> to moderate — the interaction is documented but its seriousness is not
> established, so it can never escalate to a caregiver on its own. Guessing
> upward there would be inventing a warning.
>
> On the right, matching. Both paths run: identifiers first, names as a
> fallback. Name matching alone misses a quarter of real interactions, because
> the dataset calls aspirin acetylsalicylic acid. **That is the bug Chima will
> tell you about in two minutes, and this is the line that fixes it.**
>
> And underneath, the dataset sits behind a Protocol — four things the engine
> is allowed to use. Any class implementing them is a valid source. Our
> instructor asked what happens if DDInter's licence turns out unusable, and
> that interface is the answer: it makes it a risk rather than a blocker."

If asked why so little code: the safety-critical parts are small on purpose.
Small enough to read in a meeting is small enough to be reviewed.

### Slide 6 — Live demonstration · 2:45–4:55 · ALL THREE

See section 6. Come back to slide 7 when the demo ends — **Chima, straight
on, no handover.**

### Slide 7 — The bug that defined the project · 4:55–5:40 · CHIMA

> "I want to show you the bug, because it taught us more than the features did.
>
> Early on, aspirin and warfarin — a pair DDInter grades Major, a serious
> bleeding interaction — **returned nothing. No error. The safety check quietly
> found zero.**
>
> The dataset does not call it aspirin. It calls it acetylsalicylic acid. We
> were matching on names, and the two sources name the same drug differently.
>
> **A crash would have been better.** A crash tells the patient something is
> wrong and sends her to a pharmacist. A green screen that says 'no safety
> concerns found' tells her she is fine, and she stops looking."

The strongest moment in the talk. Slow down.

No handover here — slide 8, the measurement, is yours too. Keep going.

### Slide 8 — So we measured what name matching misses · 5:40–6:20 · CHIMA

> "So we stopped guessing and measured it. Across a fifteen-medication panel,
> name matching alone finds 63 of the 84 interactions the dataset actually
> holds for that patient. **It misses 25 percent, including two rated severe.**
> That is why everything is matched by RxNorm identifier instead of name.
>
> Two more numbers. **45 of 100 FDA recalls carry no usable product
> identifier** — that is why a recall is either 'affects you' or 'may affect
> you, check the label', and never a guess. And severity routing cuts what
> reaches a caregiver by **70 percent**, ten findings down to three.
>
> What this does not prove: the panel was chosen by us, not sampled, and we
> measure one dataset's internal consistency, not completeness."

Say that last sentence. A marker who finds a limitation you did not name stops
trusting the numbers you did.

### Slide 9 — How we know it works · 6:20–7:00 · CHIMA

> "Two hundred and one automated tests across four levels: unit, integration
> against a real PostgreSQL instance, system tests through the HTTP API, and
> acceptance by rehearsing the demonstration you just saw. All of it runs on
> every push.
>
> One case in full, on the left. Aspirin and warfarin with no identifiers: the
> expected result is nothing found. **That test asserts a failure on purpose —
> it pins the defect I described so it cannot come back quietly.** Give it the
> identifiers and the same call returns one hit, rated severe.
>
> On the right, the AI. Three ways the model can fail and all three are
> tested: it gives advice and we discard it, it is not configured at all, or
> its answer gets cut off. **Every one of them ends with a complete, readable
> finding. None of them blanks the screen.**
>
> And at the bottom, the honest part: continuous integration found defects our
> own review had not. Our tests built the database one way and the application
> built it another, and the two disagreed for weeks with no symptom at all."

Say "I described" — slide 7 was yours. The test that asserts a failure is the
strongest evidence on this slide; do not rush past it.

### Slide 10 — Consent is a switch only the patient holds · 7:00–7:35 · CHIMA

> "Maria invites her daughter. Elena can accept that invitation — **she can
> never create one.** Only the patient grants access, and only the patient and
> the caregiver can end it.
>
> Three things about how that is enforced.
>
> It is re-checked on **every single request**, not once at login. So when
> Maria revokes, it takes effect on Elena's next call, not whenever her
> session happens to expire.
>
> **Nothing is deleted.** The revoked grant stays, greyed out, with the time
> it ended — because in a health system, who had access and when *is* the
> accountability.
>
> And refused reads are logged as well as successful ones, with the patient id
> left **null**, so the log itself cannot be used to work out who exists.
>
> The audit row for a write commits in the same transaction as the action it
> describes. **A rolled-back action leaves no record, and a recorded action
> cannot be rolled back.**"

This is your own code. If a question goes deep here, it is yours to answer.

*Handover: "Pacifique will show you who all of this was built for."*

### Slide 11 — Designed for someone who is seventy-two · 7:35–8:05 · PACIFIQUE

> "I built the screen Maria actually touches, and the constraint that shaped
> it is that she is seventy-two. **Accessibility here was not a checklist
> item at the end** — it decided the type scale, the colours and the wording.
>
> The body text is **18 pixels, not the usual 16**, and every text and
> background pair meets WCAG AA contrast, with the ratio written into the
> tokens file so it cannot drift. Touch targets are at
> least **44**, which is what a hand with reduced dexterity can hit reliably
> — I treated that as a floor rather than a target.
>
> And **colour is never the only signal**: every severity chip says its level
> in words as well, because a card that only means danger because it is red
> means nothing to someone who cannot see red.
>
> But **the hardest part was the words, not the pixels.** A dose she did not
> take says *Missed* — not *non-adherent*. And when a request fails, the
> screen says *we could not load your information* — because a blank screen
> on a safety app reads as nothing is wrong, and that is the one thing it
> must never imply when it does not actually know."

Your own code. Stay on — the AI slide is yours too.

### Slide 12 — Where the AI is, and where it is not · 8:05–8:40 · PACIFIQUE

> "There is a language model in this system, and the interesting part is what
> it is not allowed to do.
>
> **It never decides whether something is dangerous** — that comes from the
> dataset, deterministically, before any model runs. **It never receives
> patient data** — it gets drug names and the finding's own text, no name, no
> identifier, no age, no medication list. And **every response is checked
> against eleven forbidden patterns and thrown away** if it tells someone to
> stop or change a medication.
>
> That is not theoretical. On the recall findings the model wrote 'do not stop
> taking your medication' — good advice — and our filter refused it anyway,
> because it matches a phrase we will not let through. We kept the false
> positive. **A rejected explanation costs us nicer wording. An accepted one
> that told her to stop a medication costs something we are not willing to
> risk.**
>
> Turn the AI off completely and every finding here still works. It makes
> SafeMed easier to understand. It is never what makes it correct."

If you have a second in hand, the sharpest version of point two is on the
slide: it gets drug names and source text only, so **there is no payload to
leak**. And the line along the bottom — *the model's words sit under the
source's, never instead of them* — is worth pointing at rather than reading.

### Slide 13 — How the three of us worked · 8:40–9:15 · PACIFIQUE

> "Eighty-four commits over five weeks, twelve issues and all of them closed,
> four pull requests. Work was tracked as GitHub issues against milestones,
> one branch per feature, and reviewed on a pull request before merging.
>
> Victory led and wrote most of it: the safety engine, the matching, the
> recall monitoring, the background workers, the AI layer, CI.
>
> Chima owned security: authentication, consent, the caregiver views, the role
> checks and the audit log.
>
> I built the interface and the API client.
>
> And the line at the bottom is our worst day. **Two of us wrote the same API
> client on the same afternoon because neither of us pulled before starting.**
> It cost about four hours. What we changed afterwards was agreeing file
> ownership, and it did not happen again — it is written up in section 9.3 of
> the report rather than left out of it."

The slide says 84 commits and the repository has gone past it. Say
"eighty-four at the point we built this deck", or do not say a number.

This slide is a rubric criterion — process and teamwork. The worst-day line is
the strongest thing on it. Do not skip it out of embarrassment; a team that
names its own integration failure reads as a team that learned something.

### Slide 14 — What we did not build, and what comes next · 9:15–9:35 · PACIFIQUE

> "Five things we are not claiming, on the left.
>
> **There is no screen for the audit log.** Every row is written and
> queryable, but only through SQL — which means the people it protects cannot
> read it.
>
> Schedules are stored as wall-clock UTC, with no per-user time zones. We
> have one interaction dataset, so we can speak to consistency and not to
> completeness. Append-only is enforced in the application, not
> cryptographically — direct database access can still alter history. And it
> is not deployed to a hosted environment; it runs under Docker Compose.
>
> On the right is what comes next, in priority order. **The audit review
> interface is first**, because the data already exists and is unusable by
> the people it protects. Then a second dataset so we could speak to
> completeness, per-user time zones, notification delivery with status and
> retry, and alerting on repeated refused access attempts.
>
> **Every one of these is in the report. We would rather you heard them from
> us than found them yourselves.**"

Say that last sentence — it is on the slide and it is the line that turns a
list of gaps into a claim about how the team works.

Twenty seconds for eleven items is too long if you read them all. Say the
audit log properly, name the other four limitations in one breath, then
point at the right-hand column and say the first item and "in priority
order". The slide carries the rest.

*Handover: "Victory opened, and he'll close."*

### Slide 15 — What SafeMed argues · 9:35–9:55 · VICTORY

> "SafeMed delivers medication management, continuous safety and recall
> monitoring, consent-based caregiver alerting, role-based access control and
> an append-only audit trail, with 201 automated tests running in CI.
>
> But the contribution is not any one feature. It is a position about where
> machine learning belongs in a safety system. **Whether a drug combination is
> dangerous is a question with a sourced, checkable answer, and that answer
> should come from the source. Explaining it to a frightened
> seventy-two-year-old is a language problem, and that is where a model earns
> its place.** Keeping those two jobs apart is what lets SafeMed cite every
> claim it makes.
>
> Thank you — we'll take questions."

The four figures across the slide — **25%**, **45 of 100**, **70%** and
**201** — are the evidence for everything above them. Do not read them out;
twenty seconds will not take it. Gesture at them on the word "contribution"
and let them sit on screen through the questions.

---

## 6. The demo

> ### The budget now adds up — but it has still never been run on a clock
>
> The deck used to give slide 6 a **2:10** window and then list six beats
> totalling **4:30**. Every slide window after the demo derives from 2:10,
> and the talk lands on 9:55 because of it, so 2:10 was kept and the beats
> were trimmed to fit it: **15 + 35 + 15 + 35 + 15 + 15 = 2:10**. The deck
> and this file now agree.
>
> **That is arithmetic, not evidence.** Nobody has yet done these six beats
> with a real browser and a real `docker compose exec`. Two logins, a tap, a
> live API call, a window switch, a revoke and a psql query inside 130
> seconds is tight. Run it twice before you trust it, and if it will not fit,
> cut B3 — the instruction is in the deck's own note now.

### Start the recall command early

The single largest cost in the demo is waiting for `simulate_recall` to come
back from openFDA. **Run it at the start of B2, not at B4.** It then finishes
while Victory is still talking about interactions, and B4 becomes a page
reload rather than a wait.

This keeps the live claim intact — it is still a real call to the real FDA
API, made in front of the room — and it is the difference between a demo that
fits and one that does not. Rehearse it this way.

### The 2:10 plan

Six beats, three contiguous blocks: **Victory B1–B2, Pacifique B3–B4, Chima
B5–B6.** Times are elapsed within the demo.

| Beat | Who | Window | Length |
|---|---|---|---|
| B1 Maria's list | Victory | 0:00–0:15 | 15s |
| B2 What it found | Victory | 0:15–0:50 | 35s |
| B3 The daily check-in | Pacifique | 0:50–1:05 | 15s |
| B4 A live FDA recall | Pacifique | 1:05–1:40 | 35s |
| B5 Her daughter's view | Chima | 1:40–1:55 | 15s |
| B6 Consent and the audit log | Chima | 1:55–2:10 | 15s |

**If rehearsal says 2:10 is impossible** — and it may well — the honest fix is
not to rush. It is to cut a beat. **B3 is the one to cut**: it is the only
beat that demonstrates a feature rather than the argument, and slide 11 makes
the adherence point in words anyway. Cutting it buys 15 seconds and loses
nothing a marker is scoring. Decide that in rehearsal, not on the day.

Do **not** buy time by cutting B2 or B4. B2 is where the audience sees
*Acetylsalicylic acid* and *Aspirin* on one card, which is the setup for
slide 7, the strongest moment in the talk. B4 is the only live external call
in the whole presentation.

### B1 · 0:00–0:15 · Maria's list · VICTORY

Log in as Maria. Let the dashboard land.

> "Maria is 72 and takes five medications from two prescribers. Every one has a
> green badge — that is her entry resolved to an RxNorm identifier, not to the
> string she typed."

### B2 · 0:15–0:50 · What it found · VICTORY

**First, start the recall command in the visible terminal** so it runs while
you talk:

```powershell
docker compose exec api python -c "from app.workers.tasks import simulate_recall; print(simulate_recall.delay('metformin').get(timeout=120))"
```

Then scroll to the top of Safety checks.

> "Three serious interactions — aspirin and warfarin, aspirin and ibuprofen,
> ibuprofen and warfarin. All three raise bleeding risk, all three rated Major
> in the source data. Every finding says where it came from and which of her
> own medicines are involved."

Point at the card title, then the *Involves* line. **This is the beat that
sets up slide 7 — do not drop it.**

> "And look at the two names on this one card. The title says **Acetylsalicylic
> acid**. The line below says **Aspirin**. Those are the same drug, and getting
> that wrong is the bug Chima will come back to in a minute."

Scroll to *Also worth knowing*.

> "Seven more, moderate and minor. Recorded, not shouting, and not sent to her
> daughter."

*Handover: "Pacifique built the screen she actually uses every day."*

### B3 · 0:50–1:05 · The daily check-in · PACIFIQUE

**The first beat to cut if the clock demands it.**

Scroll to Today's doses. Tap **I took it** on one dose. Read the adherence
number off the screen before and after.

> "This is the part she touches. One tap, and it updates. Deliberate skips are
> counted separately from missed doses, because a patient who tells you she
> skipped one is giving you better information than one who says nothing."

Stay on the clicker — B4 is yours too.

### B4 · 1:05–1:40 · A live FDA recall · PACIFIQUE

The command Victory started in B2 should have returned `findings_created: 5`
by now. Point at it, then reload Maria's dashboard.

> "That was a background worker querying openFDA — the real FDA enforcement
> API, live, not a fixture. Five findings, and they are not all the same.
> **This one says the recall affects her** — it names the exact product code on
> her record: Cardinal Health, D-0435-2021, a real recall. **This one says it
> may affect her, check the label** — same drug, but the manufacturer code on
> her record does not identify the recalled product, so we will not tell her
> she is affected.
>
> 45 of 100 FDA recalls have no usable product identifier. **A system that
> cried wolf on every recall would be switched off inside a week.**"

If the command has not returned, say *"that is still coming back from the
FDA"* once, and go to B5. Do not stand and watch it.

*Handover: "Chima will show you what her daughter can see."*

### B5 · 1:40–1:55 · Her daughter's view · CHIMA

Switch to the second window, already logged in as Elena.

> "This is Elena, Maria's daughter. Maria has ten findings. **Elena sees
> three** — and the screen says so in words: serious alerts only. That is not a
> filter in the browser. The server decides, on every single request, and it
> re-checks the consent grant each time."

### B6 · 1:55–2:10 · Consent and the audit log · CHIMA

In Maria's window, revoke Elena's access. Reload Elena's screen — her patient
list is now empty. Run the audit query in the terminal:

```powershell
docker compose exec db psql -U safemed -d safemed -c "SELECT created_at, action, patient_id FROM audit_events ORDER BY created_at DESC LIMIT 8;"
```

> "Maria revokes it, and it takes effect on Elena's **next request**, not when
> her session expires. The grant is kept, not deleted. And every one of those
> actions is in an append-only log: the invitation, the acceptance, each time
> Elena read the record, and the revocation. **The application cannot update or
> delete a row in this table.**"

**Then go straight to slide 7 and keep talking.** It is yours. The deck's note
says to hand back to Victory; that is left over from an older running order.

---

## 7. Q&A — two minutes

That is roughly **three questions**. Answer in forty seconds each. If an answer
needs a screen, say the hidden slide number out loud to your clicker-holder —
16 sources, 17 recalls, 18 the patient screen, 19 the caregiver view.

**Who answers what.** Agree this beforehand so you are not looking at each
other. Interactions, recalls, measurement, CI, deployment → Victory.
Authentication, consent, caregiver access, the audit log → Chima. The
interface, accessibility, the API client, how the team worked → Pacifique.

**The AI is split.** Pacifique presents slide 12, so an AI question lands on
him first and he answers the three rules and the eleven patterns. Anything
about how the guardrails are implemented is Victory's — he wrote them. Hand
over out loud rather than guessing.

**"How did you manage the work?" has a screen: slide 21, the project board.**
Pacifique presents slide 13 and owns teamwork, so by the split above it is
his question. **Agree beforehand whether Victory takes this one instead** —
he set the board up and he is holding the clicker, so him calling the slide
and answering it is defensible. What is not defensible is both of you
starting, or neither.
Anything else → whoever the question was aimed at, and **hand over out loud if
it is not yours.**

The questions below are grouped. The first six are the likely ones; the rest
are there so nothing lands cold.

### The ones you will almost certainly get

**"Couldn't ChatGPT just tell you about drug interactions?"**

> It could describe one. It cannot monitor. The point is not answering a
> question once — it is that a recall was published at 3am and something
> checked Maria's specific product code against it. And a model asked "is this
> dangerous?" answers confidently whether or not it is right, with no citation.
> Every finding here points at a dataset a pharmacist can check.

**"That is a Class I recall, the FDA's most serious class, and you show it as Moderate?"**

> Severity is two axes, not one: the FDA's class, and how confident we are that
> it is her product. An unconfirmed Class I and a confirmed Class II both land
> on Moderate. We would rather be honest about the uncertainty than inflate it.

**"It is four in the afternoon — why does it say the 8pm dose was missed?"**

> Two kinds of time. A schedule is the number she typed, so it renders as she
> entered it, in UTC. An event is a real instant, so it renders in her own time
> zone. Per-user time zones are a stated limitation.

**"How do you know the audit log is complete?"**

> The audit row for a write is committed in the same transaction as the action
> it describes, so a rolled-back action leaves no record and a recorded action
> cannot be rolled back. Refusals are logged too, with the patient id null, so
> the log cannot be used to find out who exists.

**"Is this a medical device?"**

> No. SafeMed does not diagnose, prescribe, or advise changing a medication,
> and every screen says to talk to a pharmacist. It surfaces published safety
> information about a list the patient entered herself.

**"How much of this is AI-generated?"**

> Answer honestly and specifically. Say what you designed, what you decided,
> and what you can explain — and you can explain every decision in this
> project. Do not be vague here; vagueness reads as evasion.

**"Why isn't it deployed?"**

> It runs under Docker Compose and we did not do a hosted deployment — it is
> listed as a limitation. What we did do is make CI build the image and start
> the stack, because the compose file mounts the source over the container's
> own copy, which means `compose up` alone never proves the image works.

### On the engineering

**"Why PostgreSQL and not SQLite?"** *(Victory)*

> The application depends on server-side defaults and real constraint
> enforcement. A test suite running against a different database is testing
> something we do not ship. It cost us a container and bought us tests that
> mean something.

**"Why a background worker? Why not just check when she opens the app?"** *(Victory)*

> Because the whole claim is continuous monitoring. A recall published on
> Tuesday should be found on Tuesday, whether or not she opens the app. The
> recall job runs hourly and nothing about it depends on a user being present.

**"How do you know your tests are testing anything?"** *(Victory)*

> The best evidence is a test that asserts a failure. `test_interactions.py`
> has one that asserts name matching returns an empty list for aspirin and
> warfarin — the bug, pinned so it cannot come back silently. And the tests run
> against real PostgreSQL in CI, not a stub.

**"What happens if DDInter or openFDA goes down?"** *(Victory)*

> Every external call returns empty rather than raising. A missed polling cycle
> is recoverable; a crashed worker is not. The trade is that a failure is
> quiet, which is exactly the thing that bit us once — so the import now
> reports counts, and the seed refuses to run against an empty dataset.

**"Could a caregiver see a patient they aren't connected to?"** *(Chima)*

> No, and it is re-checked on every request rather than at login. A caregiver
> asking for a patient they have no grant for, and a caregiver asking for a
> patient who does not exist, get byte-identical 403s — so the error cannot be
> used to discover who exists.

**"Why 'append-only' if it's just a normal table?"** *(Chima)*

> Fair. The application cannot update or delete a row — that is enforced in
> code and tested. Anyone with direct database access still can. Real
> tamper-evidence needs cryptographic chaining, and we say so in the
> limitations rather than claiming more than we built.

### On the AI, which this course cares about

**"How much of this is AI-generated?"** *(whoever is asked — answer for yourself)*

> Be specific and do not hedge. Name what you decided, and demonstrate that you
> can explain it. The honest framing: AI was used as a tool throughout, under
> the rule that we had to understand and be able to defend everything — and
> the handbook exists because of that rule. Then invite the follow-up: "ask me
> about any file."

**"If the AI wrote code, how do you know it's right?"** *(Victory)*

> The same way we would with any code we did not write from scratch: 201 tests,
> type checking and linting on every push, and a measurement of the thing we
> were most likely to get wrong. The 25% figure exists because we did not trust
> our own assumption about drug names.

**"What stops the model giving medical advice?"** *(Pacifique — he presents slide 12)*

> Three layers. It never decides severity — that is settled before any model
> runs. It never receives patient data. And every response is matched against
> eleven forbidden patterns and discarded if it hits one. That last layer fires
> in practice: on the recall findings the model wrote "do not stop taking your
> medication" and we threw the whole explanation away.

**"Isn't throwing away a correct answer a bug?"** *(Pacifique, or Victory on the implementation)*

> It is a false positive we chose. A rejected explanation costs nicer wording.
> An accepted one that told a patient to stop a medication costs something
> else. We could special-case the negation, but a filter that reasons about
> "not" is a filter that can be talked around.

### On process and scope

**"How did the three of you actually divide the work?"** *(Pacifique)*

> By feature, on separate branches: Chima took authentication, consent and
> audit; I took the account pages and the API client; Victory took the safety
> engine and the workers. The git history shows it.

**"Did you hit any integration problems?"** *(Pacifique — answer honestly)*

> Yes. We both wrote an API client for the same screens on the same day and
> neither of us had pulled first. We resolved it by hand and agreed on file
> ownership afterwards. It cost us a few hours and it is written up in the
> report as a retrospective, not an excuse.

**"What would you do differently?"** *(Victory)*

> Add CI on day one. We added it late, and the first thing it found was that
> our migrations had never been run against an empty database — the tests were
> building the schema a different way, so two paths had disagreed for weeks
> with no symptom.

**"What is the single biggest weakness?"** *(Victory)*

> One interaction dataset. Everything we measure is internal consistency. We
> cannot make a claim about completeness, and a second source is the thing that
> would change that.

**"Who is this for? Would a real patient use it?"** *(Pacifique)*

> It is designed for someone like Maria — 18px minimum text, 44px touch
> targets, colour never carrying meaning on its own, and plain language. We
> have not done user testing with older adults, which is the honest limit on
> that claim.

### If you are asked something you did not prepare

Say one of these, and mean it:

> "I don't know — what I do know is X, and I'd want to check before I guessed."

> "We didn't measure that, so I'd be speculating."

Markers reward a student who can mark the edge of their own knowledge. They
punish a confident wrong answer, and so does the subject matter.

---

## 8. If something breaks

| Symptom | Do this |
|---|---|
| Dashboard spinner forever | API is down. `docker compose restart api`, wait 10s, reload |
| "Could not reach SafeMed" | **Check the port Vite printed.** Anything but 5173 and every request fails on CORS — kill the other dev server and restart. Otherwise the API is down, and the message is *supposed* to appear rather than a blank screen. Say so |
| Recall command hangs | Worker, or the network. Say "that is still coming back from the FDA" and **skip to B5.** Do not debug |
| Recall returns `findings_created: 0` | openFDA is unreachable. Jump to **slide 17** — the two match levels side by side — and narrate it |
| Login fails | Re-run `scripts.seed_demo`, then regenerate explanations |
| No *In plain language* panels | You re-seeded and did not re-run `explain_findings`. Harmless — say the AI layer is off and the findings still work. That is slide 12's point |
| Nothing starts at all | **Slides 18 and 19** are the demo as screenshots. Narrate them with the same words |

**The hidden slides are 16 to 21.** Type the number and press
Enter. Nothing below 16 is a backup slide — slide 10 is Chima's consent
slide, so do not type 10 during the demo looking for a screenshot.

**The rule: one sentence, then move on.** "The worker isn't responding — I'll
come back to that." Never debug in front of the room. Slides 7, 8 and 9 carry
the presentation on their own.

---

## 9. The numbers, and nothing else

Memorise these six. Do not quote a number that is not on this list.

| | |
|---|---|
| **1.3 million** | people a year injured by medication errors in the US (FDA estimate) |
| **160,235** | interaction pairs from DDInter 2.0, 99.8% identifier-addressable |
| **25%** | of real interactions missed by name matching alone — two of them severe |
| **45 of 100** | FDA recalls carry no usable product identifier |
| **70%** | reduction in what reaches a caregiver — **ten findings down to three** |
| **201** | automated tests, run by CI on every push |

Three more are on slides and worth having straight, because they are rubric
material and a marker may well ask:

| | |
|---|---|
| **71 requirements** | 5 business · 10 user · 37 functional · 11 non-functional · 5 AI · 3 boundary constraints (slide 4) |
| **7 milliseconds** | safety evaluation, against a one-second requirement (slide 4) |
| **84 commits** | what slide 13 shows. **The repository has moved past it** — 90 on Dec 1, and rising. Say "at the point we built the deck", or say no number |

The 70% denominator is the one that trips people. It is measured on the ten
interaction findings. After the recall beat the screen shows fifteen findings
and three alerts, which is 80% — if someone does that arithmetic out loud,
agree with them and say which number you measured.

---

## 10. The documents, and what each one is for

Nine documents exist. **Check the syllabus for what is actually required** —
this list is what the project has, not what the course asks for, and only you
can match the two.

| Document | What it is | Who needs it |
|---|---|---|
| `FINAL_REPORT.pdf` | The main deliverable: problem, design, implementation, evaluation, retrospective, limitations | Submission |
| `REQUIREMENTS.pdf` | BR / UR / FR / NFR / AIR, each with the test that proves it | Submission |
| `DESIGN.pdf` | Architecture, four views, ER diagram, sequence diagrams | Submission |
| `EVALUATION.pdf` | Method and results for the 25%, 45%, 70% figures | Submission |
| `SafeMed_Final_Presentation.pptx` | The deck | The day |
| `README.md` | How a stranger runs it, in five steps | Whoever opens the repo first |
| `PRESENTATION_SCRIPT.pdf` | This file | You, rehearsing |
| `DEMO.md` | Setup checklist and the full nine-beat demo | You, on the day |
| `HANDBOOK.pdf` | The 42-page explanation of every decision | You, preparing for questions |

The PDFs are **generated** from the Markdown — the Markdown is the source of
truth, and `docs/*.pdf` is git-ignored precisely so the two cannot drift. That
means **you must rebuild them after any edit**, and before you submit:

```powershell
cd ~/dev/safemed; foreach ($d in "FINAL_REPORT","REQUIREMENTS","DESIGN","EVALUATION","PRESENTATION_SCRIPT","HANDBOOK") { docker compose exec -T api python -m scripts.build_report $d }
```

### Packaging the submission

```powershell
cd ~/dev/safemed; .\scripts\make-submission.ps1
```

Writes `SafeMed-submission.zip` beside the repository. It builds from
`git archive`, so the zip contains exactly what is committed — **`.env` cannot
travel with it**, and neither can `node_modules` or the database volume — and
then adds the generated PDFs back, because `docs/*.pdf` is git-ignored and a
`git archive` on its own would hand your marker the report's source without
the report.

It refuses to build on an uncommitted tree, on a PDF older than its Markdown,
or if an API key appears anywhere in the staged files. Commit first, rebuild
the PDFs first, and it will run clean.

Open the zip once before you submit and check `docs\` holds the four PDFs and
the `.pptx`.

### The deck plays 1 → 15

The six appendix slides are **hidden**: advancing past the close ends the
show rather than walking into them. To reach one during questions, type its
number and press Enter while presenting. They look greyed out with a
struck-through number in the editing view — that is correct, not broken.

| | | | |
|---|---|---|---|
| **16** | Sources | **17** | Recalls: confirmed vs possible |
| **18** | The patient screen | **19** | The caregiver view |
| **20** | The recall sequence diagram | **21** | The GitHub Projects board |

**Victory owns the `.pptx`.** It cannot be merged — two people editing it
means one person's work disappears silently, with no conflict and no warning.
Send him wording changes instead.

**Anyone rebuilding with `build.js` must check the built file afterwards.**
The rebuild on Dec 1 was safe because nothing had been edited in PowerPoint,
and it was verified before it replaced the deck: presenter badges against
note prefixes, the demo beats against their window, and the three layout
checks. A rebuild that is not checked is how the seven stale notes survived a
restructure in the first place.

> **`docs/presentation/README.md` describes a ten-slide deck that no longer
> exists.** It was written before two restructures and was never updated.
> Ignore it until after the presentation. This file is the run sheet.

---

## 11. Two days left: Dec 2, 3

### Tonight and Tuesday — make it fluent

1. **Time the demo.** This is the first thing, before any rehearsing. Section
   6 explains why: the deck gives it 2:10 and its own beats add to 4:30, and
   nobody has yet done it on a clock to find out which is true. Run it twice.
   Decide then whether B3 gets cut.
2. **Each person reads their own parts out loud, alone, three times.** Not in
   their head. Victory now has five slides at the front, not three.
3. **The seven corrections in section 1, out loud, by the person who owns
   them.** Victory's "I'm Victory" on slide 1 is the one that cannot go wrong
   — it is the first sentence of the talk and the note on screen says
   something else.
4. **Chima** reads `EVALUATION.md` and skims `ai_explainer.py` — he now
   presents slides 7, 8 and 9, which is the bug, the measurement and the
   testing. **Pacifique** reads `EVALUATION.md` for the recall rule and
   `ai_explainer.py` for slide 12.
5. **One full run-through together, timed**, with the real laptop, the real
   two browser windows, and the real handovers. Expect it to overrun — that
   is what the run-through is for.
6. Fix what overran. The demo is the usual culprit, and B3 is where to cut.
7. **Second full run-through.** Aim for 9:30, not 10:00.
8. **Rebuild every PDF** with the command in section 10, and open two of them
   to check the tables did not break. `PRESENTATION_SCRIPT.pdf` is now out of
   date with this file until you do.

### The clean-checkout test, already run

Run on Dec 1 — **and it failed.** Worth knowing what it caught, because it is
the best answer you have to "did you really learn that lesson":

```powershell
cd ~/dev/safemed; docker compose down -v; .\scripts\setup.ps1 -Demo
```

It destroys the database and rebuilds everything from nothing. The first run
exited 0, reported success at every step, imported all 160,235 interactions —
and produced **six findings instead of ten**, with every aspirin interaction
missing, both severe ones included, and no error anywhere.

The setup was missing `scripts/resolve_rxcuis`, which bridges DDInter's drug
names to RXCUIs. Without it the engine falls back to matching names, and
DDInter calls aspirin *Acetylsalicylic acid*. **It reproduced the slide 7 bug
exactly, on the path a marker takes.** Setup now runs it as step 6, the seed
refuses to run against an unresolved dataset, and four tests pin the guard.

Re-run it only if you change something before Wednesday. Allow **twenty-five
minutes** — the dataset download plus about 1,900 RxNorm lookups. Regenerate
the explanations afterwards (`explain_findings`, expect `'ok': 10`), because
`down -v` takes them with the database.

### Wednesday — presentation day

Two hours before: charge the laptop, confirm Docker starts, test the HDMI or
USB-C adapter on any screen.

Twenty minutes before, in the room, section 4 of this document. In order, no
improvising.

Five minutes before: both browser windows positioned, terminal sized and
visible, Do Not Disturb on, notifications off, **phone silent**.

Then stop touching it. Re-seeding at T-minus-two-minutes is how demos die.

---

## 12. What to actually rehearse

In priority order, because you will not have time for all of it.

1. **The demo, on a clock, twice.** Ahead of everything else. The beats add
   up to 2:10 on paper and have never been run; section 6 says why that is
   not the same thing.
2. **Slide 3 and slide 7, out loud, until they need no notes.** The thesis and
   the bug are what the presentation is. Everything else is support. Note that
   those are Victory's and **Chima's** — the bug moved.
3. **Slide 4, out loud, once, with a timer.** Eight requirements in forty
   seconds is the tightest slide in the talk. Decide which four you say and
   leave the rest on screen.
4. **The four handover sentences**, with the actual laptop and the actual
   clicker. And the two places where there is deliberately *no* handover:
   slide 2→3, and the demo→slide 7.
5. **The first six Q&A answers**, out loud once each, by whoever owns them.
6. **Type 20 and press Enter once**, so you know the sequence diagram is
   there and what it looks like before you need it in front of a marker.
7. Everything else once.

The strongest moment in this talk is not a feature. It is slide 7 — when
Chima says the safety check returned nothing and no error, and explains why
that was worse than a crash. Markers have seen a lot of projects that work.
They have seen very few students explain a bug that was invisible, why it was
invisible, and what they changed so it could not happen again.

Do not rush that part.
