# SafeMed — Presentation Script

Ten minutes, then two minutes of questions. This document is what you rehearse
from. [DEMO.md](DEMO.md) is the longer run sheet and stays the reference for
setup and for the full version of each beat; this is the cut that fits the
clock.

---

## 1. The constraint, and what it forced

The deck had eighteen slides. The demo script had nine beats and ran about
eight minutes. Eighteen slides at a realistic thirty seconds each is nine
minutes **before** the demo starts. The two documents together described a
sixteen-minute talk, and you have ten.

The deck is now **ten slides that carry the talk** — three each for
Pacifique, Victory and Chima, with the demo shared. Behind them sit **two
hidden slides**: the patient screen and the caregiver screen as screenshots,
so a demo that will not start costs you nothing but the word "live". Reach
one by typing its number and pressing Enter in presenter view.

Nine further appendix slides were deleted rather than carried. Nobody jumps
to slide 19 under pressure, and what was on them is in the report, which is
where a marker looks anyway.

The demo is cut from eight minutes to four and a half. What came out:

| Cut | Why it is safe to cut |
|---|---|
| Beat 1, the spoken problem | Slide 2 does it, with the sources on screen |
| Beat 8, where the AI is | Promoted to its own slide, slide 7 |
| The long form of beat 7b | Compressed; the audit log is shown, not narrated line by line |

---

## 2. Run of show

Victory opens, leads the demo and closes. Chima has the middle. Pacifique
has the run-in to the close.

| | Time | Length | What | Who |
|---|---|---|---|---|
| Slide 1 | 0:00 | 0:20 | SafeMed — title and team | **Victory** |
| Slide 2 | 0:20 | 0:40 | Two safe prescriptions, nobody holding the list | **Victory** |
| Slide 3 | 1:00 | 0:45 | The architecture is one arrow | **Victory** |
| Slide 4 | 1:45 | **3:40** | **Live demonstration** — two accounts, one database | **all three** |
| Slide 5 | 5:25 | 0:50 | The bug that defined the project | **Chima** |
| Slide 6 | 6:15 | 0:45 | So we measured what name matching misses | **Chima** |
| Slide 7 | 7:00 | 0:40 | Consent is a switch only the patient holds | **Chima** |
| Slide 8 | 7:40 | 0:40 | Designed for someone who is seventy-two | **Pacifique** |
| Slide 9 | 8:20 | 0:45 | Where the AI is, and where it is not | **Pacifique** |
| Slide 10 | 9:05 | 0:30 | What we did not build, and what comes next | **Pacifique** |
| Slide 11 | 9:35 | 0:20 | What SafeMed argues | **Victory** |
| | 9:55 | | **five seconds of slack** | |
| Q&A | | 2:00 | | whoever owns the area |

Each slide carries its presenter's name in the top right, for the audience
and for the marker filling in an individual grade. The timings are in the
speaker notes as `[0:20-1:00] VICTORY` prefixes, so presenter view tells you
whose turn it is and whether you are ahead, without
arithmetic.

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
| **Victory** | **3:30** | Slides 1, 2, 3 · demo B1–B2 · Slide 11, the close |
| **Chima** | **3:15** | demo B5–B6 · Slides 5, 6 · **7 consent & the audit log, his own** |
| **Pacifique** | **3:05** | demo B3–B4 · **8 the interface, his own** · Slides 9, 10 |

**What each person owns in the code**, which is what you say if asked why the
split is what it is:

- **Victory** — the safety engine, interaction matching, recall monitoring,
  the background workers, the AI layer, CI and the documents. 51 of 61
  commits.
- **Chima** — authentication and JWT, consent grants, caregiver views,
  role-based access and the append-only audit log.
- **Pacifique** — the account pages, accessibility, the API client, and the
  integration conflict.

### Three parts you will be presenting outside your own code

Equal time means two of you present material someone else built. That is
normal and fine — but **learn it properly, because a follow-up question goes
to the presenter first.**

- **Pacifique, slide 9 and demo B4 (the live recall).** You need the
  CONFIRMED-versus-POSSIBLE rule cold: a recall is confirmed only when it
  names the exact product code on her record, and 45 of 100 FDA recalls carry
  no usable identifier. Read [EVALUATION.md](EVALUATION.md) once.
- **Chima, slides 6 and 7.** You need where the 25%, 45% and 70% came from,
  and the three AI rules. Read EVALUATION.md and `app/services/ai_explainer.py`
  — the eleven forbidden patterns are a list you can skim in two minutes.

**If a question goes past what you know, hand it over out loud:** *"Victory
measured that — Victory?"* That reads as a team that knows its own work. What
reads badly is guessing.

### The running order, and the four handovers

| | Who | What | Length |
|---|---|---|---|
| 1 | **Victory** | Slides 1–3, then demo B1–B2 | 2:50 |
| 2 | **Pacifique** | demo B3–B4 | 1:25 |
| 3 | **Chima** | demo B5–B6, then slides 5–7 | 3:10 |
| 4 | **Pacifique** | Slides 8–10 | 1:55 |
| 5 | **Victory** | Slide 11, the close | 0:20 |

**Four handovers, down from six.** Victory holding the opening block and the
close means the talk starts and ends in one voice, and each person's slides
now sit in one run instead of being scattered. Rehearse them with the actual
laptop and the actual clicker:

1. Victory → Pacifique, during the demo: *"Pacifique built the screen she actually uses every day."*
2. Pacifique → Chima, during the demo: *"Chima will show you what her daughter can see."*
3. Chima → Pacifique, after slide 7: *"Pacifique will show you who all of this was built for."*
4. Pacifique → Victory, after slide 10: *"Victory opened, and he'll close."*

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
  and slide 5 depends on them reading *Involves: Aspirin, Warfarin*.
- **Do Not Disturb on.** You are projecting a login screen.
- Laptop plugged in, sleep disabled.

---

## 5. The script

Say these in your own words. The sentences in **bold** are the ones that carry
the argument — those, say close to verbatim.

### Slide 1 — Title · 0:00–0:20 · VICTORY

> "SafeMed is continuous medication safety monitoring with caregiver alerts.
> I'm Victory — I built the safety engine, the recall monitoring and the
> background jobs. Chima built authentication, consent and the audit log.
> Pacifique built the patient interface and the API client."

Do not open the app yet. Twenty seconds, then move.

### Slide 2 — The problem · 0:20–1:00 · VICTORY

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

### Slide 3 — The architecture is one arrow · 1:00–1:45 · VICTORY

> "The whole design is one rule about ordering.
>
> **Authoritative data decides whether something is dangerous. A deterministic
> engine evaluates it. Only then, and only to rephrase a finding that already
> exists, does a language model run.**
>
> That ordering is why every warning in this system can name its source. The
> severity on the screen is the severity DDInter recorded — we never infer it.
> If you remember one thing from this talk, remember the direction of that
> arrow, because everything else follows from it."

Do not rush this slide. It is the thesis.

### Slide 4 — Live demonstration · 1:45–5:25 · ALL THREE

See section 6. Come back to slide 5 when the demo ends.

### Slide 5 — The bug that defined the project · 5:25–6:15 · CHIMA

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

### Slide 6 — So we measured what name matching misses · 6:15–7:00 · CHIMA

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

### Slide 7 — Consent is a switch only the patient holds · 7:00–7:40 · CHIMA

> "Maria invites her daughter. Elena can accept that invitation — **she can
> never create one.** Only the patient grants access.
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

### Slide 8 — Designed for someone who is seventy-two · 7:40–8:20 · PACIFIQUE

> "I built the screen Maria actually touches, and the constraint that shaped
> it is that she is seventy-two.
>
> The body text is **18 pixels, not the usual 16**. Touch targets are at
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

### Slide 9 — Where the AI is, and where it is not · 8:20–9:05 · PACIFIQUE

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

### Slide 10 — What we did not build, and what comes next · 9:05–9:35 · PACIFIQUE

> "Four things we are not claiming.
>
> **There is no screen for the audit log.** Every row is written and
> queryable, but only through SQL — which means the people it protects cannot
> read it. That is the first thing we would build next.
>
> Schedules are stored as wall-clock UTC, with no per-user time zones. The
> `notifications` table exists and nothing writes to it — caregiver alerting
> is delivered by the dashboard, not by email. And append-only is enforced in
> the application, not in the database: direct database access can still alter
> history. Real tamper-evidence needs cryptographic chaining."

### Slide 11 — What SafeMed argues · 9:35–9:55 · VICTORY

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

---

## 6. The demo, compressed to 3:40

Six beats, in three contiguous blocks: **Victory B1–B2, Pacifique B3–B4,
Chima B5–B6.** Times are elapsed within the demo.

### B1 · 0:00–0:20 · Maria's list · VICTORY

Log in as Maria. Let the dashboard land.

> "Maria is 72 and takes five medications from two prescribers. Every one has a
> green badge — that is her entry resolved to an RxNorm identifier, not to the
> string she typed."

### B2 · 0:20–1:20 · What it found · VICTORY

Scroll to the top of Safety checks.

> "Three serious interactions — aspirin and warfarin, aspirin and ibuprofen,
> ibuprofen and warfarin. All three raise bleeding risk, all three rated Major
> in the source data."

Point at the line under a finding.

> "Every finding says where it came from and which of her own medicines are
> involved. It cites its source, so a pharmacist can check it."

Point at the card title, then the *Involves* line.

> "And look at the two names on this one card. The title says **Acetylsalicylic
> acid**. The line below says **Aspirin**. Those are the same drug, and getting
> that wrong is the bug I'll come back to in a minute."

Scroll to *Also worth knowing*.

> "Seven more, moderate and minor. Recorded, not shouting, and not sent to her
> daughter."

*Handover: "Pacifique built the screen she actually uses every day."*

### B3 · 1:20–1:50 · The daily check-in · PACIFIQUE

Scroll to Today's doses.

> "This is the part she touches. Her doses for today, each one button. Watch
> the adherence figure."

Tap **I took it** on one dose. Read the number off the screen before and after.

> "One tap, and it updates. Deliberate skips are counted separately from missed
> doses, because a patient who tells you she skipped one is giving you better
> information than one who says nothing — penalising her for honesty would
> teach her to stop."

Stay on the clicker — B4 is yours too.

### B4 · 1:50–2:45 · A live FDA recall · PACIFIQUE

Run the command in the visible terminal:

```powershell
docker compose exec api python -c "from app.workers.tasks import simulate_recall; print(simulate_recall.delay('metformin').get(timeout=120))"
```

> "That is a background worker querying openFDA — the real FDA enforcement
> API, right now, not a fixture."

When it returns `findings_created: 5`, reload Maria's dashboard.

> "Five findings, and they are not all the same. **This one says the recall
> affects her** — the recall names the exact product code on her record:
> Cardinal Health, D-0435-2021, a real recall. **This one says it may affect
> her, check the label** — same drug, but the manufacturer code on her record
> does not identify the recalled product, so we will not tell her she is
> affected.
>
> 45 of 100 FDA recalls have no usable product identifier. **A system that
> cried wolf on every recall would be switched off inside a week.**"

*Handover: "Chima will show you what her daughter can see."*

### B5 · 2:45–3:15 · Her daughter's view · CHIMA

Switch to the second window, already logged in as Elena.

> "This is Elena, Maria's daughter. Maria has ten findings. **Elena sees
> three** — and the screen says so in words: serious alerts only.
>
> That is not a filter in the browser. The server decides, on every single
> request, and it re-checks the consent grant each time. Ten warnings of equal
> weight is the same as no warnings."

### B6 · 3:15–3:40 · Consent and the audit log · CHIMA

In Maria's window, revoke Elena's access. Reload Elena's screen — her patient
list is now empty.

> "Maria revokes it, and it takes effect on Elena's **next request**, not when
> her session expires. The grant is kept, not deleted — it shows as access
> removed, with the time."

Run the audit query in the terminal:

```powershell
docker compose exec db psql -U safemed -d safemed -c "SELECT created_at, action, patient_id FROM audit_events ORDER BY created_at DESC LIMIT 8;"
```

> "And every one of those actions is in an append-only log: the invitation, the
> acceptance, each time Elena read the record, and the revocation. **The
> application cannot update or delete a row in this table.** We know who saw
> what, and when."

Stop. Chima stays on for slide 5.



---

## 7. Q&A — two minutes

That is roughly **three questions**. Answer in forty seconds each. If an answer
needs a screen, say the appendix slide number out loud to your clicker-holder.

**Who answers what.** Agree this beforehand so you are not looking at each
other. Interactions, recalls, measurement, AI, CI, deployment → Victory.
Authentication, consent, caregiver access, the audit log → Chima. The
interface, accessibility, the API client, how the team worked → Pacifique.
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

**"What stops the model giving medical advice?"** *(Chima)*

> Three layers. It never decides severity — that is settled before any model
> runs. It never receives patient data. And every response is matched against
> eleven forbidden patterns and discarded if it hits one. That last layer fires
> in practice: on the recall findings the model wrote "do not stop taking your
> medication" and we threw the whole explanation away.

**"Isn't throwing away a correct answer a bug?"** *(Chima)*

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
| Recall command hangs | Worker, or the network. **Skip to B5.** Do not debug |
| Recall returns `findings_created: 0` | openFDA is unreachable. Jump to appendix slide 11 and narrate the screenshot |
| Login fails | Re-run `scripts.seed_demo`, then regenerate explanations |
| No *In plain language* panels | You re-seeded and did not re-run `explain_findings`. Harmless — say the AI layer is off and the findings still work. That is slide 7's point |
| Nothing starts at all | Appendix slides 10, 11, 12 are the demo as screenshots. Narrate them with the same words |

**The rule: one sentence, then move on.** "The worker isn't responding — I'll
come back to that." Never debug in front of the room. Slides 5, 6 and 7 carry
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

### The deck plays 1 → 10

The two appendix slides are **hidden**: advancing past the close ends the
show rather than walking into them. To reach one during questions, type its
number and press Enter while presenting. They look greyed out with a struck
-through number in the editing view — that is correct, not broken.

**The deck is frozen and Victory owns the file.** A `.pptx` cannot be merged;
two people editing it means one person's work disappears silently. Send him
wording changes instead. And nobody runs `build.js` before Wednesday — it
overwrites the file and discards every PowerPoint edit.

---

## 11. Three days: Dec 1, 2, 3

### Monday — make it true

1. **Rebuild every PDF** with the command above, and open two of them to check
   the tables did not break.
2. **Clean-checkout test — run on Dec 1, and it failed.** Worth knowing what
   it caught, because it is the best answer you have to "did you really learn
   that lesson":
   ```powershell
   cd ~/dev/safemed; docker compose down -v; .\scripts\setup.ps1 -Demo
   ```
   It destroys the database and rebuilds everything from nothing. The first
   run exited 0, reported success at every step, imported all 160,235
   interactions — and produced **six findings instead of ten**, with every
   aspirin interaction missing, both severe ones included, and no error
   anywhere.

   The setup was missing `scripts/resolve_rxcuis`, which bridges DDInter's
   drug names to RXCUIs. Without it the engine falls back to matching names,
   and DDInter calls aspirin *Acetylsalicylic acid*. **It reproduced section
   9.1 exactly, on the path a marker takes.** Setup now runs it as step 6, the
   seed refuses to run against an unresolved dataset, and four tests pin the
   guard.

   Re-run it if you change anything before Wednesday. Allow **twenty-five
   minutes** — the dataset download plus about 1,900 RxNorm lookups.
3. Regenerate the explanations afterwards (`explain_findings`, expect
   `'ok': 10`), because `down -v` took them with the database.
4. **Send this script to Chima and Pacifique** and tell them which slides are
   theirs.

### Tuesday — make it fluent

1. **Each person reads their own parts out loud, alone, three times.** Not in
   their head.
2. **Chima** reads `EVALUATION.md` and skims `ai_explainer.py`. **Pacifique**
   reads `EVALUATION.md`. Twenty minutes each; they are presenting it.
3. **One full run-through together, timed**, with the real laptop, the real
   two browser windows, and the real handovers. Expect it to overrun — that is
   what the run-through is for.
4. Fix what overran. The demo is the usual culprit, and B2 is where to cut.
5. **Second full run-through.** Aim for 9:30, not 10:00.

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

1. **Slide 3 and slide 5, out loud, until they need no notes.** The thesis and
   the bug are what the presentation is. Everything else is support.
2. **The demo, twice, end to end, on the clock.** Not reading it — doing it.
   Clicking the wrong thing is what costs you the minute you do not have.
3. **The six handover sentences**, with the actual laptop and the actual
   clicker.
4. **The first six Q&A answers**, out loud once each, by whoever owns them.
5. Everything else once.

The strongest moment in this talk is not a feature. It is slide 5 — when you
say the safety check returned nothing and no error, and explain why that was
worse than a crash. Markers have seen a lot of projects that work. They have
seen very few students explain a bug that was invisible, why it was invisible,
and what they changed so it could not happen again.

Do not rush that part.
