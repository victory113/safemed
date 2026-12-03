# SafeMed — Final Project Report

**A Continuous Medication Safety Monitoring and Caregiver Alert Platform**

CSCI 4490 — Software Engineering · Fall 2026
University of Central Arkansas · Department of Computer Science and Engineering
Instructor: Md Jobair Hossain Faruk, Ph.D.

| Member | Role | Responsible for |
|---|---|---|
| **Victory Orobosa** | Project Lead · Full-Stack Development | Safety engine, interaction matching, recall monitoring, background workers, the AI layer and its guardrails, CI, evaluation, documentation |
| **Chima Onochie** | Security and Access Control | Authentication and JWT, consent grants, caregiver views, role-based access, the append-only audit log |
| **Pacifique Mugisha** | Interface and Integration | Account and session pages, accessibility, the welcome flow, the API client |

Repository: https://github.com/victory113/safemed
Date: 3 December 2026

---

## Table of Contents

1. Abstract
2. Introduction
3. Requirements Phase
4. System Design Phase
5. Implementation Phase
6. Testing Phase
7. Deployment Phase
8. Maintenance and Future Work
9. Project Management
10. Conclusion
11. References
12. Appendices

---

## 1. Abstract


SafeMed is a working software system that continuously monitors a patient's
medication list against authoritative drug-interaction and FDA recall data,
and surfaces potential safety issues to the patient and — with the patient's
explicit, revocable consent — to a caregiver.

The central engineering claim is that **safety determination must be
deterministic and sourced, and artificial intelligence must sit strictly
downstream of it.** AI in SafeMed never decides whether a combination is
dangerous; it rephrases a finding that already exists, already carries a
citation, and already has a severity drawn from the source data.

**Delivered:** a modular monolith in FastAPI and PostgreSQL with an
asynchronous Celery worker, a React and TypeScript single-page frontend,
160,235 imported interaction pairs, live integration with the FDA openFDA
enforcement API, consent-based role access, an append-only audit trail, and
201 automated tests running in continuous integration on every push.

**Measured, not asserted:**

| Finding | Result |
|---|---|
| Interactions missed by name matching alone | **25%** (21 of 84), two rated severe |
| FDA recalls carrying no product identifier | **45 of 100** sampled |
| Reduction in findings reaching a caregiver | **70%** |
| Duplicate findings across three full re-runs | **0** |
| Median safety evaluation time | **7.2 ms** |

---

## 2. Introduction

### 2.1 The problem

Harm from medication frequently arises not from one bad prescription but from
two safe prescriptions issued by two different prescribers who never see each
other's work, with no single party holding the complete list. The FDA has
estimated that medication errors injure a large number of people in the
United States annually, and separately reports receiving more than 100,000
reports a year associated with suspected medication errors.

The information needed to catch many of these problems is public. RxNorm
standardises drug naming. The FDA publishes enforcement and recall reports.
Curated interaction datasets exist and are peer-reviewed. The gap is not
knowledge; it is that none of this information is anywhere near the person
actually taking the tablets, and none of it is watching continuously.

### 2.2 Why this is a software engineering problem

A single question could be answered by asking any competent source once.
What cannot be done by asking is **monitoring**: a recall published at
03:00 on a Tuesday, checked automatically against one specific patient's
specific product code, with the result routed to the right person at the
right severity and the whole transaction recorded.

That is a systems problem — scheduling, idempotency, data normalisation,
authorization, auditability — and it is the problem SafeMed addresses.

### 2.3 Scope and boundary

SafeMed deliberately does not diagnose, prescribe, or advise anyone to start,
stop or change a medication. Every finding directs the reader to a pharmacist
or physician. This boundary is not a disclaimer; it is enforced in code, and
Section 5.5 describes the mechanism.

All development, testing and demonstration uses synthetic data. No real
patient record has been processed at any point.

### 2.4 Objectives

Four objectives, each stated so that it can be shown to have been met or not:

1. **Hold the whole list.** Let one patient record every medication they
   take, resolved to a standard identifier rather than to the words they
   typed, so that two prescribers' decisions can be evaluated together.
2. **Check it continuously, not on demand.** Evaluate that list against
   authoritative interaction data, and poll the FDA for recalls on a
   schedule, without the patient having to open anything.
3. **Tell the right person the right amount.** Route findings by severity so
   a caregiver receives what is serious and not what is routine, and only
   with the patient's explicit, revocable consent.
4. **Make every claim checkable.** Attribute each finding to a named source
   and version, so that a pharmacist can verify it and a language model is
   never the thing that decides whether something is dangerous.

### 2.5 Intended users

**The patient.** Modelled on an adult in their seventies taking five or more
medications from more than one prescriber. This assumption drove concrete
decisions: 18px base text rather than the conventional 16, 44px minimum
touch targets, and severity never signalled by colour alone.

**The caregiver.** An adult child or other nominated person who needs to
know when something serious happens and does not need to see everything
else. They have read-only access, granted and revocable by the patient.

A pharmacist or physician is **not** a user of this system. They are the
destination: every finding ends by directing the reader to one.

### 2.6 Chosen SDLC model

**Agile, in two-week iterations, with elements of DevOps.** The choice was
not ceremonial; three properties of this project made it the right one.

**The requirements were not knowable in advance.** The most important
decision in the system — matching drugs by identifier rather than by name —
came from a defect found during implementation, not from analysis. Section
9.1 describes it. A Waterfall sequence that froze requirements before coding
would have carried a name-matching specification all the way to delivery,
and the defect was invisible: it produced a plausible, wrong, silent result
rather than a failure.

**The external dependencies were unstable.** The RxNav interaction API was
retired in January 2024, partway through our planning. An iterative model
let that become a design change rather than a project crisis.

**Quality had to be continuous, not a phase.** CI runs the full test suite,
type checking, linting and a migration check on every push, and the pipeline
itself found defects that review had not — Section 9.5. That is the DevOps
element: testing and integration are part of each iteration rather than a
stage that follows them.

What we did not adopt: formal sprint ceremonies, story points, or a burndown
chart. With a three-person team and a shared repository, the overhead would
have exceeded the benefit. Work was tracked as GitHub issues against
milestones, which Section 8 documents. Where that lightweight approach cost
us something, it is reported honestly in Section 9.3 — two of us
independently built the same API client on the same day because neither
pulled before starting.

---

---

## 3. Requirements Phase

### 3.1 Requirements elicitation

SafeMed has no external client, so requirements could not be elicited by
interviewing one. Saying so plainly matters more than naming a method we did
not use. Four techniques were used instead, and each produced requirements
that survived into the specification.

| Method | How it was applied | What it produced |
|---|---|---|
| **Document and data-source analysis** | Reading the published interfaces we intended to depend on — RxNorm/RxNav, openFDA enforcement, DDInter 2.0 — including their failure modes and licensing | FR-08, FR-09, FR-13…FR-16, NFR-05, NFR-09. Discovering that the RxNav interaction API had been withdrawn in January 2024 reshaped the architecture before any code was written |
| **Scenario walkthrough with personas** | Two personas, Maria (72, five medications, two prescribers) and her daughter Elena, walked step by step through the tasks each would perform | The ten user requirements and all nine use cases |
| **Structured brainstorming against failure** | Asking repeatedly "what would make this unsafe, and what would make a user stop trusting it?" rather than "what features should it have?" | BR-04, FR-14, FR-15, the AI requirements AIR-01…AIR-05, and the boundary constraints |
| **Observation of our own prototype** | Using an early build and recording where it misled us | FR-09 and FR-11. The defining defect in §9.5.1 was found this way, and became a requirement |

Brainstorming against failure is the one worth defending. A feature list
would have produced an interaction checker. Asking what would make the
system unsafe produced the rule that severity is read from the source and
never inferred, which is the architectural commitment the rest of the system
is built around.

### 3.2 Requirements specification and analysis

Requirements were derived top-down: five business requirements describing the
harm to be reduced, ten user requirements expressed from the patient's and
caregiver's point of view, and thirty-seven functional requirements that
implement them. Eleven non-functional requirements, five AI-specific
requirements and three boundary constraints complete the set.

| Class | Count | Example |
|---|---|---|
| Business (BR) | 5 | BR-04: every safety claim must be attributable to a named, checkable source |
| User (UR) | 10 | UR-06: as a caregiver, I want only the serious alerts, so I am useful without being intrusive |
| Functional (FR) | 37 | FR-27: an unknown patient and an unauthorized patient must produce identical responses |
| Non-functional (NFR) | 11 | NFR-05: failure of any external service must degrade functionality, not prevent it |
| AI (AIR) | 5 | AIR-02: AI input must contain drug names and source text only |
| Boundary constraints (BC) | 3 | BC-01: the system must never instruct a user to change a medication |


### 3.3 Business requirements

Five. These describe the harm to be reduced, not the software that reduces
it, and every user requirement below traces to one of them.

| ID | Requirement | Rationale |
|---|---|---|
| **BR-01** | Reduce preventable harm from drug–drug interactions by surfacing them to the person taking the medication. | The information is public but is not where the patient is. |
| **BR-02** | Continue checking after the user stops interacting with the system. | New recalls and new interaction data arrive after a medication is entered. |
| **BR-03** | Allow a trusted family member to be informed without surrendering control of the record. | Caregiving is normal; unsupervised access to a medical record is not. |
| **BR-04** | Make every safety claim attributable to a named, checkable source. | An unsourced warning cannot be acted on by a pharmacist. |
| **BR-05** | Remain outside the regulatory definition of a medical device. | A student project must not diagnose, prescribe, or direct treatment. |

### 3.4 User requirements

Ten, written from the point of view of the two people who use the system.
The final column names the business requirement each one serves.

| ID | As a… | I want to… | So that… | From |
|---|---|---|---|---|
| **UR-01** | Patient | record the medications I take, with the times I take them | the system has something to check and to remind me about | BR-01 |
| **UR-02** | Patient | be told when two of my medications interact | I can raise it with my pharmacist | BR-01 |
| **UR-03** | Patient | be told when one of my medications is recalled | I can check whether my specific product is affected | BR-02 |
| **UR-04** | Patient | confirm each day that I took a dose | I can see whether I am keeping up | BR-01 |
| **UR-05** | Patient | invite a caregiver, and remove them at any time | I stay in control of who sees my record | BR-03 |
| **UR-06** | Caregiver | see only the serious alerts for someone who invited me | I am useful without being overwhelmed or intrusive | BR-03 |
| **UR-07** | Caregiver | see whether they have been taking their medication | I can notice a problem early | BR-03 |
| **UR-08** | Patient | see where each warning came from | I can judge whether to trust it | BR-04 |
| **UR-09** | Patient | know that nobody read my record without it being recorded | consent means something | BR-03 |
| **UR-10** | Any user | have warnings explained in plain language | I can understand them without clinical training | BR-01 |

### 3.5 Functional requirements

All thirty-seven, each naming the test file that proves it. Section 3.12
explains how any single case is run. The requirements are grouped the way
the specification groups them: accounts, medications, safety evaluation,
recalls, adherence, consent, audit, and presentation.

| ID | Requirement | Verified by |
|---|---|---|
| **FR-01** | The system shall allow a user to register with an email address, password and role (PATIENT or CAREGIVER), and shall store only a hashed password. | `test_consent.py` |
| **FR-02** | The system shall issue a signed, expiring token on successful login, and reject any request presenting an invalid, expired or absent token. | `test_consent.py`, `app/core/security.py` |
| **FR-03** | The system shall restrict every endpoint to the roles permitted to use it, enforced on the server independently of the client. | `test_consent.py`, `test_caregiver_views.py` |
| **FR-04** | The system shall allow a patient to record a medication with, at minimum, a name; all other fields shall be optional. | `test_medication_repository.py`, `app/schemas/medication.py` |
| **FR-05** | The system shall resolve each recorded medication to an RXCUI via RxNorm, and shall still save the medication if that resolution fails. | `test_rxnorm.py` |
| **FR-06** | The system shall allow a patient to record one or more times of day for a medication, each becoming a dose schedule. | `test_doses_api.py` |
| **FR-07** | The system shall allow a patient to stop a medication, and shall retain the stopped record rather than deleting it. | `test_audit_resilience.py` |
| **FR-08** | The system shall evaluate a patient's full active medication list for pairwise interactions using an authoritative dataset, without using AI to make the determination. | `test_safety_engine.py`, `test_interactions.py` |
| **FR-09** | The system shall match interacting drugs by RXCUI where available, falling back to name matching only when no identifier exists. | `test_interactions.py`, `docs/EVALUATION.md` |
| **FR-10** | The system shall record, with every finding, its source name, source version and the medications involved. | `app/models/safety.py`, `test_safety_engine.py` |
| **FR-11** | The system shall assign each finding a severity of MILD, MODERATE or SEVERE derived from the source data, not inferred. | `test_safety_engine.py` |
| **FR-12** | Re-evaluating an unchanged medication list shall create no additional findings. | `test_safety_engine.py`, `app/models/safety.py` |
| **FR-13** | The system shall query the FDA openFDA enforcement API on a schedule without user interaction. | `app/workers/celery_app.py`, `check-fda-recalls-hourly`, `test_recall_monitor.py` |
| **FR-14** | The system shall classify a recall match as CONFIRMED only when the recall identifies the exact product the patient holds, and as POSSIBLE otherwise. | `test_recalls.py` |
| **FR-15** | The wording presented for a POSSIBLE match shall ask the patient to check their label rather than state that they are affected. | `test_recalls.py` |
| **FR-16** | Repeated runs of the recall check shall not create duplicate findings. | `test_recall_monitor.py`, `docs/EVALUATION.md` |
| **FR-17** | The system shall generate dose events from active schedules and present the doses due today. | `test_dose_scheduler.py` |
| **FR-18** | The system shall allow a patient to confirm or skip a dose, and shall distinguish a skipped dose from a missed one in adherence figures. | `test_doses_api.py` |
| **FR-19** | A dose shall be marked MISSED only after its grace period has elapsed without confirmation. | `test_dose_scheduler.py` |
| **FR-20** | Doses scheduled at the same time shall be returned in a stable, repeatable order. | `test_dose_repository.py` |
| **FR-21** | A patient shall be able to invite a caregiver by email address, creating a PENDING grant. | `test_consent.py` |
| **FR-22** | A caregiver shall see a patient's data only through an ACTIVE grant, re-checked on every request. | `test_consent.py`, `test_caregiver_views.py` |
| **FR-23** | A patient shall be able to revoke a grant, taking effect on the caregiver's next request rather than at session expiry. | `test_consent.py` |
| **FR-24** | A revoked grant shall be retained, not deleted. | `test_audit_hooks.py` |
| **FR-25** | A caregiver shall be shown only findings of severity SEVERE. | `test_caregiver_views.py`, `docs/EVALUATION.md` |
| **FR-26** | A caregiver shall have read-only access; they shall not be able to record a dose or alter a medication on a patient's behalf. | `test_caregiver_views.py` |
| **FR-27** | A request for a patient that does not exist and a request for a patient the caregiver has no grant for shall produce identical responses. | `test_consent.py`, `app/api/deps.py` |
| **FR-28** | The system shall record every consent invitation, acceptance and revocation. | `test_audit_hooks.py` |
| **FR-29** | The system shall record every occasion on which a caregiver reads a patient's record. | `test_audit_hooks.py` |
| **FR-30** | The system shall record every refused attempt to read a patient's record, under an action distinct from a successful read. | `test_audit_resilience.py` |
| **FR-31** | The system shall record creation, modification and stopping of a medication; a modification shall record which fields changed, not their values. | `test_audit_resilience.py` |
| **FR-32** | The application shall not permit any audit record to be modified or deleted. | `test_audit.py` |
| **FR-33** | An audit record for a write shall be committed in the same transaction as the action it describes, so that a rolled-back action leaves no record. | `test_audit.py` |
| **FR-34** | A refusal record shall not disclose whether the requested patient exists. | `test_audit_resilience.py` |
| **FR-35** | The patient interface shall present SEVERE findings expanded and announced to assistive technology, and lesser findings collapsed. | `SafetyFindings.tsx` |
| **FR-36** | The caregiver interface shall state explicitly that it is showing serious findings only. | `CaregiverDashboard.tsx` |
| **FR-37** | A failed request shall produce a visible message rather than an empty screen. | `frontend/src/api/client.ts`, `test_audit_resilience.py` |

### 3.6 AI requirements

Five requirements that exist only to constrain the language model. They are
written as prohibitions because every one of them is a thing the system must
never do, and each is enforced in code rather than in a prompt.

| ID | Requirement | Verified by |
|---|---|---|
| **AIR-01** | AI shall never determine whether a medication combination is dangerous. That determination shall come from the deterministic engine before any model is invoked. | `test_safety_engine.py` |
| **AIR-02** | AI input shall contain drug names and source text only — never a patient name, identifier, age, email or medication list. | `test_ai_explainer.py` |
| **AIR-03** | Every AI response shall be validated before storage and discarded if it instructs the reader to stop, change or adjust a medication. | `test_ai_explainer.py` |
| **AIR-04** | Every AI response shall direct the reader to a pharmacist or healthcare provider. | `test_ai_explainer.py` |
| **AIR-05** | Disabling AI entirely shall leave every finding complete and displayable. | `test_explain_findings.py`, `ai_explanation` |

### 3.7 Boundary constraints

Three. These are not features and cannot be satisfied by adding code: they
are lines the system must not cross, and each is enforced by refusing to
build something rather than by building it.

| ID | Constraint |
|---|---|
| **BC-01** | SafeMed shall not diagnose a condition, prescribe a medication, or instruct any user to start, stop, or change a medication or dose. Every finding shall direct the user to a qualified professional. |
| **BC-02** | SafeMed shall not process real patient medical records. All development, testing and demonstration data shall be synthetic. |
| **BC-03** | SafeMed shall not present an AI-generated statement as a safety determination. AI output shall be visually and structurally separate from the sourced finding it explains. |

### 3.8 Non-functional requirements

Eleven, grouped by the quality they protect. Each names the artifact that
verifies it; the full specification is in REQUIREMENTS.md.

| ID | Category | Requirement | Verified by |
|---|---|---|---|
| NFR-01 | Security | Passwords stored only as salted hashes; the signing key has no default and the application refuses to start without it | `app/core/security.py` |
| NFR-02 | Security | Authorization enforced server-side on every request; client routing is convenience only | `test_caregiver_views.py` |
| NFR-03 | Privacy | No patient identifier is transmitted to any third-party AI service | `test_ai_explainer.py` |
| NFR-04 | Privacy | Development and demonstration use synthetic data only | `scripts/seed_demo.py` |
| NFR-05 | Reliability | Failure of any external service degrades functionality, never prevents it | `test_rxnorm.py`, `test_recall_monitor.py` |
| NFR-06 | Reliability | Background jobs are idempotent | 0 duplicates across three full re-runs |
| NFR-07 | Performance | Safety evaluation completes within one second | Measured at 7.2 ms median |
| NFR-08 | Accessibility | 18px minimum body text, 44px minimum touch targets, colour never the sole carrier of meaning | `frontend/src/styles/` |
| NFR-09 | Maintainability | The interaction data source sits behind an interface and can be replaced without altering the engine | `services/interactions/` |
| NFR-10 | Verifiability | Every push runs the full suite, type checking, linting and a migration check | `workflows/ci.yml` |
| NFR-11 | Portability | The system reaches a running, seeded state from a clean checkout with one command | `scripts/setup.ps1`, `scripts/setup.sh` |

### 3.9 Use case diagram

Two human actors and nine use cases. The system-initiated group is drawn
apart because no actor triggers it: it runs after any change to a medication
list and again on a schedule, which is the distinction between continuous
monitoring and a lookup tool.

```mermaid
graph TD
    subgraph Patient["Actor: Patient"]
        UC1["Register / sign in"]
        UC2["Record a medication"]
        UC3["Log or skip a dose"]
        UC4["View safety findings"]
        UC5["Invite a caregiver"]
        UC6["Revoke caregiver access"]
    end

    subgraph Caregiver["Actor: Caregiver (read-only)"]
        UC7["Accept an invitation"]
        UC8["View serious findings only"]
    end

    subgraph System["Actor: System — clock and openFDA"]
        UC9["Check safety"]
        UC10["Evaluate interaction pairs"]
        UC11["Match recalls"]
        UC12["Explain in plain language"]
    end

    UC2 -->|triggers| UC9
    UC3 -->|triggers| UC9
    UC9 -->|includes| UC10
    UC9 -->|includes| UC11
    UC9 -.->|extends| UC12
    UC5 -->|enables| UC7
    UC7 -->|enables| UC8
    UC6 -->|ends| UC8
```

**Explain in plain language** is an `«extends»` relationship, drawn as a
dashed edge, not an `«includes»`: the use case completes successfully
without it. That is AIR-05 drawn rather than written — disable the AI and
every finding is still complete and displayable.

### 3.10 User stories

Functional requirements were written from these. The right-hand column is
how each one is proven, which is what makes a story a specification rather
than a wish.

than a wish.

| As a… | I want… | so that… | Verified by |
|---|---|---|---|
| patient | to record what I take by typing its everyday name | I do not need to know its clinical name | FR-04, FR-05 · `test_rxnorm.py` |
| patient | to be told when two of my medicines interact | I can raise it with my pharmacist | FR-08…FR-12 · `test_safety_engine.py` |
| patient | to be told when one of my medicines is recalled, without checking | I find out on the day, not at my next appointment | FR-13…FR-16 · `test_recall_monitor.py` |
| patient | to see which of my own medicines a warning involves | I know what it is actually about | FR-10 · `test_safety_engine.py` |
| patient | to tick off a dose in one tap | keeping the record is not a burden | FR-17, FR-18 · `test_doses_api.py` |
| patient | to choose who can see my information, and change my mind | the decision stays mine | FR-21…FR-24 · `test_consent.py` |
| caregiver | to see only what is serious | I keep paying attention to the alerts I do get | FR-25 · `test_caregiver_views.py` |
| caregiver | to be unable to change anything | my role is unambiguous to both of us | FR-26 · `test_caregiver_views.py` |
| patient | a record of who read my information and when | the access is accountable rather than assumed | FR-28…FR-33 · `test_audit_hooks.py` |

### 3.11 User story map

The backbone across the top is the patient's journey in the order she lives
it. Beneath each activity are the stories that realise it, ordered by
release: everything in Release 1 was built, and the Release 2 row is the
backlog that remains.

| | Get set up | Keep the list current | Stay informed | Share with family | Stay accountable |
|---|---|---|---|---|---|
| **Backbone** | Account and session | Medications and doses | Safety findings | Consent and caregiver | Audit |
| **Release 1** (built) | Register, sign in, sign out | Record a medication by everyday name · log or skip a dose | Interaction findings with source and severity · recall findings, confirmed or possible | Invite a caregiver · accept · revoke · serious findings only | Every access written to an append-only log |
| **Release 1** (built) | Accessible forms, 18px / 44px | Resolution to RXCUI, name fallback | Continuous hourly recall polling · plain-language explanation | Server-side re-check on every request | Refusals logged with a null patient id |
| **Release 2** (backlog) | Password reset | Per-user time zones | Second interaction dataset | Email and SMS alerting | **An audit review interface** |

The single most valuable item in the backlog is the audit review interface,
for the reason given in §8.2: the data exists and the people it protects
cannot read it.

### 3.12 Verifiability

Every functional requirement names the automated test that verifies it rather
than asserting coverage in prose. FR-32, for example — that the application
must not permit an audit record to be modified or deleted — points at
`test_audit.py::test_an_audit_row_cannot_be_updated` and
`::test_an_audit_row_cannot_be_deleted`. A reader can run them.

The traceability matrix in REQUIREMENTS.md §8 maps every business requirement
through its user requirements to its functional requirements and test count.

### 3.13 Requirements deliberately not met

Six, stated in the specification rather than left for a reader to discover.
Each is a decision, not an oversight, and §8.1 gives the consequence of each.

| Not met | Why |
|---|---|
| No interface for reading the audit log | Every row is written and queryable, but only through SQL. Ranked first in §8.2 precisely because it is the gap that matters most |
| `notifications` table unused | The model and enums exist; caregiver alerting is delivered by the dashboard instead. Email and SMS were cut deliberately (§9.5.4) |
| No per-user time zones | Schedules are stored as wall-clock UTC and displayed as entered, rather than silently showing a wrong local time |
| Append-only not enforced in the database | Enforced in the application and tested there. Real tamper-evidence needs cryptographic chaining |
| One interaction dataset | Everything measured is internal consistency; completeness is not claimed (§6.12) |
| No hosted deployment | Runs under Docker Compose; no production environment was stood up (§7.1) |

REQUIREMENTS.md §9 in the repository states the same six against the
requirement identifiers they relate to.


---
## 4. System Design Phase

### 4.1 Architectural style
SafeMed is a **modular monolith with an asynchronous worker**. Microservices
were considered and rejected: a three-person team in one semester cannot
operate a distributed system *and* build the thing being distributed, and the
project's real difficulty is drug-data correctness rather than scale.

Module boundaries are nonetheless real and enforced by import direction. No
module in `app/services/` or `app/repositories/` imports from `app/api/`,
which is why the safety engine is testable without an HTTP request.


### 4.2 High-level architecture

Five layers, with the dependency direction enforced rather than described:
nothing in an inner layer imports from an outer one. The interaction dataset
sits behind an interface (NFR-09), which is what makes it replaceable.

```mermaid
graph TD
    subgraph Presentation
        FE["React + TypeScript SPA<br/>patient · caregiver · auth"]
    end

    subgraph API["API layer — app/api"]
        RT["Routers<br/>auth · medications · doses<br/>findings · consent · caregiver"]
        DEP["Dependencies<br/>get_current_user · require_role<br/>require_active_grant"]
    end

    subgraph Core["Service layer — app/services"]
        SE["SafetyEngine"]
        RX["RxNorm adapter"]
        RC["Recall monitor"]
        AU["Audit writer"]
        AI["AI explainer<br/>+ guardrails"]
        INT["InteractionSource<br/>(interface)"]
    end

    subgraph Data["Data layer"]
        REPO["Repositories"]
        MOD["SQLAlchemy models"]
        DB["PostgreSQL 16"]
    end

    subgraph Ext["External"]
        RXNAV["RxNorm / RxNav"]
        FDA["openFDA enforcement"]
        LLM["Anthropic API"]
    end

    FE -->|HTTPS + JWT| RT
    RT --> DEP
    RT --> SE
    RT --> REPO
    SE --> INT
    SE --> AU
    INT --> MOD
    RX --> RXNAV
    RC --> FDA
    AI --> LLM
    REPO --> MOD
    MOD --> DB
    AU --> MOD
```

### 4.3 The governing data flow

```
Authoritative data → Deterministic engine → Verified finding → AI explains it
```

The direction of that arrow is the architecture's single most important
property. Reversing it — patient data into a model, asking "is this safe?" —
produces a system that answers confidently whether or not it is correct, with
no citation and no way to check.

### 4.4 Design decisions visible in the schema

| Decision | Consequence |
|---|---|
| `rxcui` is nullable | RxNorm being unreachable cannot stop a patient recording a medication; the UI then says "Checked by name only" |
| `dedupe_key` hashes the finding's subject, never the time | Re-evaluation is idempotent; a second run creates nothing |
| `ai_explanation` is nullable | Four distinct AI failures all leave the finding complete and displayable |
| `audit_events.created_at` defaults to `clock_timestamp()` | `now()` returns transaction start time, so rows written in one request would otherwise share a timestamp and lose their order |

### 4.5 Views modelled

Five views, each answering a different question, and each presented in this
report rather than referred to elsewhere.

| View | Question it answers | Where |
|---|---|---|
| Logical | What are the parts, and what may depend on what? | §4.2, architecture diagram |
| Data | What is stored, and with what constraints? | §4.6 class diagram · §4.9 ER model and schema |
| Process | What happens at runtime, in what order? | §4.7, three sequence diagrams |
| Behavioural | What states does a thing move through? | §4.8, two state diagrams |
| Physical | Where does each part actually execute? | §7.1 and §7.2, deployment |
| Development | How is the source organised? | §5.3, package structure |

DESIGN.md in the repository carries the same diagrams at full page size,
along with the module dependency and runtime container views in their
original form.

---


### 4.6 Class diagram

Six domain entities and the relationships between them. Attributes are the
ones that carry behaviour, not every column; the full schema is in §4.9.

```mermaid
classDiagram
    class User {
        uuid id
        string email
        string hashed_password
        UserRole role
    }
    class Medication {
        uuid id
        string name_entered
        string rxcui
        string ndc
        MedicationStatus status
    }
    class DoseSchedule {
        uuid id
        time time_of_day
        Frequency frequency
        int grace_minutes
    }
    class DoseEvent {
        uuid id
        datetime scheduled_for
        DoseStatus status
        datetime confirmed_at
    }
    class SafetyFinding {
        uuid id
        FindingType finding_type
        Severity severity
        string source_name
        string source_version
        RecallMatch recall_match
        string dedupe_key
        text ai_explanation
    }
    class ConsentGrant {
        uuid id
        ConsentStatus status
        datetime granted_at
        datetime revoked_at
    }
    class AuditEvent {
        uuid id
        string action
        uuid actor_id
        uuid patient_id
        datetime created_at
    }

    User "1" --> "*" Medication : records
    User "1" --> "*" SafetyFinding : concerns
    User "1" --> "*" ConsentGrant : grants
    User "1" --> "*" AuditEvent : acts in
    Medication "1" --> "*" DoseSchedule : is taken at
    DoseSchedule "1" --> "*" DoseEvent : generates
    SafetyFinding "*" --> "*" Medication : involves
```

Three things in this diagram are design decisions rather than data shape.
`rxcui` is nullable, because resolution can fail and a medication must still
be recorded. `ai_explanation` is nullable by design, which is AIR-05
expressed in the schema. And `dedupe_key` is unique, which is what makes
re-evaluation idempotent (NFR-06) without any code to check for duplicates.

### 4.7 Sequence diagrams

Three scenarios, chosen because each one carries a requirement that is hard
to see in static structure.

**4.7.1 Adding a medication** (FR-04, FR-05, FR-08). The point of interest
is the `alt`: when RxNorm cannot resolve a name the medication is still
kept, and the interface says it was checked by name only rather than
silently implying a clean result.

```mermaid
sequenceDiagram
    actor P as Patient
    participant API as medications router
    participant R as Repository
    participant RX as RxNorm adapter
    participant SE as SafetyEngine
    participant DB as PostgreSQL

    P->>API: POST /medications {name, times[]}
    API->>R: create(patient_id, name)
    R->>DB: INSERT medication
    API->>RX: normalize(name)
    alt RxNorm reachable
        RX-->>API: RXCUI + normalized name
        API->>R: update(rxcui)
    else unreachable or no match
        RX-->>API: not found
        Note over API: medication kept, UI shows<br/>Checked by name only
    end
    API->>SE: evaluate_patient(patient_id)
    SE->>DB: SELECT interactions for active meds
    SE->>DB: INSERT findings (dedupe_key unique)
    API->>DB: COMMIT
    Note over API,DB: medication, schedules, findings<br/>and audit row commit together
    API-->>P: 201 Created
```

**4.7.2 A caregiver reads a record** (FR-25, FR-27, FR-29). Both branches
end in an audit row, and the two refusal cases are deliberately
indistinguishable.

```mermaid
sequenceDiagram
    actor C as Caregiver
    participant API as caregiver router
    participant DEP as require_active_grant
    participant AU as Audit
    participant DB as PostgreSQL

    C->>API: GET /caregiver/patients/{id}/findings
    API->>DEP: resolve dependency
    DEP->>DB: SELECT patient JOIN grant WHERE status=ACTIVE
    alt grant is ACTIVE
        DB-->>DEP: patient
        DEP->>AU: try_record_event(patient_record.viewed)
        AU->>DB: INSERT audit + COMMIT
        DEP-->>API: patient
        API->>DB: SELECT findings WHERE severity=SEVERE
        API-->>C: 200 — serious findings only
    else no grant, revoked, pending, or patient unknown
        DEP->>AU: try_record_event(access_denied)
        Note over AU: patient_id left NULL so the log<br/>cannot confirm the patient exists
        DEP-->>API: raise 403
        API-->>C: 403 — identical for all four cases
    end
```

**4.7.3 A recall arrives while nobody is using the application**
(FR-13…FR-16). This is the scenario that justifies the word *continuous*:
no user is present at any point in it.

```mermaid
sequenceDiagram
    participant B as Celery Beat
    participant W as Worker
    participant FDA as openFDA
    participant DB as PostgreSQL

    B->>W: check_recalls (hourly)
    W->>FDA: GET /drug/enforcement.json
    FDA-->>W: enforcement reports
    loop each report
        W->>DB: SELECT medications matching drug
        alt report NDC == patient's NDC
            W->>DB: INSERT finding (CONFIRMED)
            Note over W: Recall affects your Metformin
        else same drug, no product identifier
            W->>DB: INSERT finding (POSSIBLE)
            Note over W: May affect - check the label
        end
    end
    Note over DB: dedupe_key unique —<br/>a repeat run inserts nothing
```

### 4.8 State diagrams

Two entities in SafeMed are genuine state machines, and both encode a
safety decision in their transitions.

**4.8.1 Dose lifecycle.** The distinction that matters is MISSED versus
SKIPPED. A dose the patient deliberately skipped is better information than
one that simply elapsed, and the adherence figure counts them separately so
that honesty is not penalised.

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED : schedule created
    SCHEDULED --> DUE : scheduled time reached
    DUE --> TAKEN : patient confirms
    DUE --> SKIPPED : patient declines deliberately
    DUE --> MISSED : grace period elapses
    TAKEN --> [*]
    SKIPPED --> [*]
    MISSED --> [*]
```

**4.8.2 Consent grant lifecycle.** There is no transition back from
REVOKED, and the revoked row is never deleted — in a health system, who had
access and when *is* the accountability record.

```mermaid
stateDiagram-v2
    [*] --> PENDING : patient invites a caregiver
    PENDING --> ACTIVE : caregiver accepts
    PENDING --> REVOKED : patient withdraws before acceptance
    ACTIVE --> REVOKED : patient or caregiver ends it
    REVOKED --> [*]
```

Only the patient can create a grant. A caregiver can accept one and can end
one, but can never originate one, which is FR-21 expressed as a state
machine: there is no edge from any state into PENDING except the patient's.

### 4.9 Database design

Eight tables. The entity-relationship model below is rendered as tables
rather than as a picture so the field names remain searchable in the PDF;
the same model renders as a diagram in DESIGN.md on GitHub.

```mermaid
erDiagram
    USERS ||--o{ MEDICATIONS : records
    USERS ||--o{ CONSENT_GRANTS : "grants (as patient)"
    USERS ||--o{ CONSENT_GRANTS : "holds (as caregiver)"
    USERS ||--o{ SAFETY_FINDINGS : concerns
    USERS ||--o{ AUDIT_EVENTS : "acts / is subject"
    MEDICATIONS ||--o{ DOSE_SCHEDULES : "is taken at"
    DOSE_SCHEDULES ||--o{ DOSE_EVENTS : generates
    MEDICATIONS ||--o{ DOSE_EVENTS : "is the dose of"
    SAFETY_FINDINGS }o--o{ MEDICATIONS : involves
    SAFETY_FINDINGS ||--o{ NOTIFICATIONS : "would alert"

    USERS {
        uuid id PK
        string email UK
        string hashed_password
        enum role "PATIENT|CAREGIVER|ADMIN"
    }
    MEDICATIONS {
        uuid id PK
        uuid patient_id FK
        string name_entered
        string rxcui "nullable - resolution may fail"
        string ndc "identifies manufacturer"
        enum status "ACTIVE|STOPPED"
        date stopped_on
    }
    CONSENT_GRANTS {
        uuid id PK
        uuid patient_id FK
        uuid caregiver_id FK
        enum status "PENDING|ACTIVE|REVOKED"
        timestamp granted_at
        timestamp revoked_at
    }
    DOSE_SCHEDULES {
        uuid id PK
        uuid medication_id FK
        time time_of_day
        enum frequency "DAILY|WEEKLY"
        int grace_minutes "default 120"
        bool is_active
    }
    DOSE_EVENTS {
        uuid id PK
        uuid medication_id FK
        uuid schedule_id FK "nullable"
        timestamp scheduled_for
        enum status "SCHEDULED|DUE|TAKEN|MISSED|SKIPPED"
        timestamp confirmed_at
    }
    SAFETY_FINDINGS {
        uuid id PK
        uuid patient_id FK
        enum finding_type "INTERACTION|RECALL|DUPLICATE_THERAPY"
        enum severity "MILD|MODERATE|SEVERE"
        enum status "OPEN|ACKNOWLEDGED|RESOLVED"
        string source_name
        string source_version
        jsonb evidence
        enum recall_match "CONFIRMED|POSSIBLE"
        string dedupe_key UK
        text ai_explanation "nullable by design"
    }
    AUDIT_EVENTS {
        uuid id PK
        uuid actor_id FK "null = system"
        uuid patient_id FK "null on a refusal"
        string action
        string entity_type
        jsonb details
        timestamp created_at "clock_timestamp()"
    }
```

The schema is managed by Alembic migrations, which CI runs against an empty
database on every push — a check added after the failure described in
§9.5.5, where the tests built the schema one way and the application built
it another and the two disagreed for weeks with no symptom.

### 4.10 UI/UX design

> **These wireframes are reconstructions.** SafeMed's interface was built
> directly against its accessibility constraints rather than through a
> sketch → wireframe → mockup pipeline, so no wireframes existed during the
> design phase. The three below were drawn afterwards from the delivered
> screens, for this report. They are presented as a record of the
> interface's structure, not as evidence of a design process that did not
> happen. The screenshots in §7.3 are the delivered product.

The constraint that shaped every screen is that the primary user is
seventy-two years old. That produced three rules, applied before any visual
design: body text at 18px rather than the conventional 16, touch targets of
at least 44px treated as a floor rather than a target, and colour never
used as the only carrier of meaning.

**4.10.1 Sign-in.** The error region is the reason this screen is worth
showing. A failed request must say, in plain language, that something went
wrong — because a blank screen on a safety application reads as *nothing is
wrong*, which is the one thing it must never imply when it does not know.

![Sign-in wireframe](diagrams/wireframe-login.png)

**4.10.2 Patient dashboard.** Doses first, because that is the daily
interaction, then safety findings. Every severity chip states its level in
words as well as colour. Each dose carries two buttons rather than one:
*Took it* and *Skipped*, because a deliberate skip is different information
from a missed dose and the interface must let the patient say so.

![Patient dashboard wireframe](diagrams/wireframe-patient.png)

**4.10.3 Caregiver view.** Deliberately smaller. The caregiver sees three
of the patient's ten findings, and the screen says so in words — *serious
alerts only* — rather than silently filtering. Ten warnings of equal weight
is the same as no warnings.

![Caregiver view wireframe](diagrams/wireframe-caregiver.png)

**On high-fidelity mockups.** No Figma or Balsamiq artifacts were produced.
The high-fidelity reference for this project is the running application,
shown in §7.3. Stating that is more useful to a reader than a mockup
produced after the fact would be.

---

## 5. Implementation Phase

### 5.1 Technology stack and rationale

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 19, TypeScript 6, Vite 8 | Type errors caught at build; no router dependency needed for four routes |
| API | FastAPI, Pydantic v2 | Request validation and OpenAPI documentation derived from the same type declarations |
| Data | PostgreSQL 16, SQLAlchemy 2.0, Alembic | Real constraint behaviour and server-side defaults; versioned, reversible schema |
| Background | Celery, Celery Beat, Redis 7 | Monitoring must continue when nobody is using the application |
| Containers | Docker Compose | Five services from a clean checkout; `scripts/setup.sh` adds the schema and dataset steps starting them does not cover |
| CI | GitHub Actions | Tests, type check, lint and migration check on every push |

PostgreSQL was chosen over SQLite deliberately. The application depends on
server-side defaults and real constraint enforcement; a test suite running
against a different database is testing something that is not shipped.

### 5.2 Scale

| | Lines |
|---|---|
| Backend application | 4,234 |
| Backend tests | 3,054 |
| Frontend | 2,862 |
| Documentation | 4,136 |

92 commits between 30 October and 1 December 2026.

### 5.3 Code organization

The package structure enforces the dependency direction in §4.2: an inner
layer never imports from an outer one.

```
safemed/
├── backend/
│   ├── app/
│   │   ├── api/            FastAPI routers and request dependencies
│   │   ├── core/           configuration, security primitives, settings
│   │   ├── db/             session management and Alembic migrations
│   │   ├── models/         SQLAlchemy models and the enum definitions
│   │   ├── repositories/   data access, kept out of the routers
│   │   ├── schemas/        Pydantic request and response shapes
│   │   ├── services/       the safety engine, RxNorm, recalls, audit, AI
│   │   │   └── interactions/   InteractionSource interface + DDInter impl
│   │   ├── workers/        Celery tasks and the Beat schedule
│   │   └── main.py         application assembly
│   ├── scripts/            dataset import, RXCUI resolution, seeding, reports
│   └── tests/              unit, integration, system and acceptance suites
├── frontend/
│   └── src/
│       ├── api/            the typed API client
│       ├── components/     shared presentational components
│       ├── pages/          one module per route
│       ├── session/        authentication state and token handling
│       ├── shell/          layout, navigation, error boundary
│       └── styles/         the type scale and colour tokens of NFR-08
├── docs/                   requirements, design, evaluation, handbook
└── .github/workflows/      continuous integration
```

The one structural decision worth defending is
`services/interactions/`. The safety engine depends on an
`InteractionSource` protocol of four methods, not on DDInter. Any class
implementing those four is a valid source. This was written in response to
a question from our instructor about what would happen if DDInter's licence
turned out to be unusable: the interface is the answer, and it makes that
a risk rather than a blocker.

**The API surface.** FastAPI generates an OpenAPI 3.1 description of every
route from the same Pydantic types that validate requests, so the
documentation cannot drift from the code. The service exposes 29 operations in
seven groups. Every route marked with a padlock requires a bearer token, and
every route under `/caregiver/patients/{patient_id}/` also passes the
consent check shown in §5.8.

![The interactive API documentation served at /docs (excerpt: the auth, consent and caregiver groups). Generated from the code, not written by hand.](screenshots/swagger.png)

### 5.4 Drug name normalisation — the project's defining problem

The interaction dataset does not call aspirin "aspirin". It calls it
*Acetylsalicylic acid*. When the safety engine was first built and matched on
names, the combination of warfarin and aspirin — a textbook major
interaction — returned **nothing**. No error, no warning, no exception: a
safety check that quietly found zero.

This is the failure mode that matters in a safety system, and it drove the
decision to resolve every medication to an RXCUI via RxNorm and match on
identifiers. Section 6.7 quantifies what name matching was missing.

**The regression test that pins the bug.** The test is written as the
failure was experienced: by name, the pair finds nothing; by identifier, it
finds the Major interaction. If anyone ever reverts to name matching, this
test fails and says why in its docstring.

![The regression test for the defining bug. Name lookup returns an empty list; the same pair looked up by RXCUI returns one SEVERE finding.](screenshots/code-rxcui-test.png)

**Linking a finding back to the patient's own entries.** The dataset names
the drug *Acetylsalicylic acid*; the patient typed *aspirin*. When the engine
attaches the patient's medications to a finding, it looks them up by RXCUI
first and falls back to the name key only for drugs that never resolved.
This is why the finding card in §7.3 shows both names.

![The safety engine links each finding to the patient's own medications by RXCUI first, name second.](screenshots/code-interaction-linking.png)

**Normalisation is allowed to fail.** Adding a medication saves it before
calling RxNorm. A slow or unavailable RxNorm service must never stop a
patient recording something they actually take, so the RXCUI is added if
the lookup succeeds and the whole list is re-evaluated either way.

![Creating a medication: saved first, normalised second, then the whole list is re-checked.](screenshots/code-create-medication.png)

### 5.5 Tiered recall matching

An FDA enforcement report often does not identify the manufacturer of the
affected product. SafeMed therefore distinguishes two cases:

- **CONFIRMED** — the recall names the exact product code the patient holds.
  Wording: "Recall affects your Metformin."
- **POSSIBLE** — same drug, no product identifier in the notice. Wording:
  "May affect — check the label."

A system that alerted on drug name alone would tell a patient they were
affected 45% of the time without knowing. Two false alarms and the patient
stops reading all of them, including the one that was real.

The matcher returns one of three answers. Note the early `return None` in
tier 1: when both the patient and the recall carry product codes and the
codes differ, the patient holds a different manufacturer's product and
saying nothing is the correct answer — falling through to a name match
would raise a false alarm.

![The two-tier recall matcher. An exact product code is CONFIRMED; a name match without one is only POSSIBLE.](screenshots/code-recall-match.png)

### 5.6 How the AI boundary is enforced

Three mechanisms, all testable:

1. **The model never judges.** Severity comes from the dataset. By the time
   the AI layer runs, the finding already exists with its source and rating.
2. **No patient data is sent.** The model receives drug names and the
   source's own description — never a name, age, email, identifier or
   medication list. The privacy property is structural: there is no payload
   to leak.
3. **Every response is validated before storage.** Eleven forbidden patterns
   catch any instruction to stop, change or adjust a medication; a required
   pattern ensures the reader is directed to a professional. A response
   failing either check is discarded, not shown.

Disabling AI entirely leaves every finding complete. The full test suite
passes with the AI layer switched off.

The third mechanism is short enough to show whole. `validate` runs on every
response, including the ones that look fine, and returns the reason for a
rejection so that a discarded explanation is logged with the pattern that
caught it.

![The output guardrail: eleven forbidden patterns, one required referral, and a length cap. A response that fails any check is never stored.](screenshots/code-ai-validate.png)

### 5.7 The audit trail

Every consent change, medication change, caregiver read and **refused**
caregiver read is recorded. Two design properties:

**Writes share the caller's transaction.** `record_event` flushes but never
commits, so an action and its audit row are saved together or roll back
together. There is never an entry for something that did not happen.

**Append-only is enforced, not promised.** SQLAlchemy `before_update` and
`before_delete` listeners raise, with tests proving they do. The original
model said "append-only by convention" — a convention is a comment, and it
holds only until someone who has not read it writes code.

![The append-only guards. Two ORM listeners turn an update or delete of an audit row into an exception.](screenshots/code-audit-guards.png)

**The trail, and the guard, on the running system.** The query below was
run after the demonstration in §7.3: Elena's six reads while she had
consent, Maria's revocation, and then Elena's two refused attempts after it.
The second command opens a session inside the API container and tries to
rewrite, then delete, the newest row. Both are refused and the row is
unchanged.

![The audit log after a consent revocation, and an attempt to tamper with it. Times are UTC.](screenshots/term-audit.png)

One deliberate exception: on a **read** path, if the audit write itself
fails, the read is still served and the failure logged loudly. Refusing to
show a caregiver that their mother has a severe interaction because a logging
table was unavailable is the greater of the two harms. A system under a real
regulatory obligation would make the opposite choice, and the reasoning is
recorded in the code so that the trade is deliberate rather than accidental.

### 5.8 Authentication and consent at the boundary

**Authentication.** Passwords are hashed with Argon2. Login issues a JSON
Web Token signed with HS256 that carries only the user's id and expires
after one hour; the server holds no session state. One detail is easy to
miss: when the email is unknown, `verify_password` still performs a full
Argon2 verification against a dummy hash, so the response time does not
reveal which email addresses are registered.

![Password verification and token issue. The dummy-hash branch keeps an unknown email as slow as a known one.](screenshots/code-jwt.png)

**Consent.** Authentication says who the caller is; it does not say whose
records they may read. Every caregiver route depends on
`require_active_grant`, which looks the grant up on every request, so a
revocation takes effect on the very next call. A missing, pending or revoked
grant and a patient who does not exist all produce the same 403, and the
refusal is itself written to the audit log.

![The consent check every caregiver route depends on. One query decides; a refusal is recorded and answered with an identical 403.](screenshots/code-consent-guard.png)

---

### 5.9 Version control

GitHub, at https://github.com/victory113/safemed. Work proceeded on feature
branches merged through pull requests, with 92 commits between 30 October
and 1 December 2026, tracked as GitHub Issues against milestones. Section
9.2 gives the distribution and §9.3 the timeline.

---

## 6. Testing Phase

### 6.1 Strategy

**201 automated tests** across 17 files, run against a real PostgreSQL
instance rather than an in-memory substitute.

| Area | Tests |
|---|---|
| Consent and access control | 24 |
| Dose scheduling and adherence | 37 |
| Interaction matching | 17 |
| Recalls | 22 |
| Safety engine | 13 |
| Caregiver views | 13 |
| Audit | 30 |
| AI guardrails | 15 |
| Repositories | 10 |

**Testing levels.** *Unit* tests cover pure functions and single services
with their collaborators faked — name normalisation, severity mapping, the
AI guardrails. *Integration* tests exercise services against a real
PostgreSQL instance through the repository layer — the safety engine, the
dose scheduler, the audit hooks. *System* tests drive the HTTP API through
FastAPI's test client with real authentication, which is where consent and
access control are proven. *Acceptance* was manual: the nine-beat
demonstration in DEMO.md, rehearsed against the running stack, with the
defects it found recorded in Section 9.

![The full suite, run inside the API container against PostgreSQL 16, on the final build.](screenshots/term-pytest.png "width=560")

### 6.2 Test cases

A representative case from each level. The table carries the inputs and
results; the full test names follow it, because a seven-column table of
`snake_case` identifiers is unreadable on a printed page. Every case is in
the repository and runs in CI on every push. Any one of them can be
executed on its own with `pytest -k <name>`.

| # | Input | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | `"aspirin"` | RXCUI 1191 and a canonical name | RXCUI 1191, `"aspirin"` | Pass |
| 2 | A fuzzy term scoring below the threshold | No match; medication still saved | `found=False`, row saved | Pass |
| 3 | RxNorm times out | No match, no exception | `None`, warning logged | Pass |
| 4 | DDInter level `"Unknown"` | MILD, severity *not* established | MILD, `False` | Pass |
| 5 | Aspirin + warfarin, **no identifiers** | Nothing found — the defect, pinned | `[]` | Pass *(asserts the failure)* |
| 6 | The same pair with RXCUI 1191 + 11289 | One hit, severity SEVERE | 1 hit, SEVERE | Pass |
| 7 | Two doses scheduled at 08:00 | A stable order on every call | Order stable across calls | Pass |
| 8 | Caregiver token; patient has 10 findings | Exactly the 3 SEVERE | 3 returned | Pass |
| 9 | Revoke consent, then request as caregiver | 403 on the *next* request | 403 | Pass |
| 10 | A patient with no grant, then a patient that does not exist | Byte-identical 403s; audit `patient_id` NULL | Identical; NULL recorded | Pass |
| 11 | Attempt to modify an audit row | Rejected | Raised; row unchanged | Pass |
| 12 | Model output containing *"stop taking"* | Discarded; finding keeps its own text | Discarded, `rejected` | Pass |
| 13 | `ANTHROPIC_API_KEY` unset | `disabled`; finding still complete | `disabled`, displayable | Pass |
| 14 | Response truncated at `max_tokens` | `truncated`, **not** `rejected` | `truncated` | Pass |
| 15 | Empty `drug_interactions` table | Seed refuses and explains why | Returned 0, message printed | Pass |

**The tests, by number.** A list rather than a table: a `snake_case`
identifier has no place for a renderer to break a line, so in a narrow
column the longest of these runs off the page. Levels are U unit,
I integration, S system.

1. **U** — `test_exact_match_returns_rxcui_and_canonical_name`
2. **U** — `test_low_scoring_approximate_match_is_rejected`
3. **U** — `test_timeout_returns_no_match_and_does_not_raise`
4. **U** — `test_unknown_level_does_not_claim_a_severity`
5. **I** — `test_rxcui_matching_finds_what_names_would_miss` *(assertion 1)*
6. **I** — the same test *(assertion 2)*
7. **I** — `test_doses_at_the_same_time_come_back_in_a_stable_order`
8. **S** — `test_caregiver_sees_only_severe_findings`
9. **S** — `test_revoking_consent_closes_the_findings_view`
10. **S** — `test_a_refusal_does_not_confirm_the_patient_exists`
11. **S** — `test_an_audit_row_cannot_be_updated`
12. **U** — `test_advice_is_rejected`
13. **U** — `test_no_api_key_is_a_normal_state`
14. **U** — `test_running_out_of_tokens_is_reported_as_truncation_not_rejection`
15. **I** — `test_an_empty_dataset_stops_the_seed`

Case 5 is the one worth reading twice. It asserts that the system **fails**
under name-only matching, which is what stops the defect in Section 9.1
reappearing silently. A test that only asserted success would pass again on
the day the bug came back.

Cases 12 to 14 are the AI failure-handling evidence: a model that strays
into advice, a model that is not configured at all, and a model whose answer
was cut off. All three degrade to a complete, displayable finding.

### 6.3 Two fixture decisions

**Every test runs inside a transaction that is rolled back.** Tests cannot
see each other's data, so they pass in any order, and the suite is safe to
run repeatedly — a suite you are reluctant to run is a suite you stop
running.

**The schema is dropped before it is created.** `create_all()` does not alter
existing tables, so without the drop, the first model change makes every test
fail with "column does not exist", and the cause looks like the new code
rather than a stale test database.

### 6.4 Testing authorization at the boundary

Access-control tests do not call the permission functions directly. They
start the application, register real users, log in for real tokens, and make
real HTTP requests. A unit test of a permission function proves the function
works; it proves nothing about whether the route *uses* it — and a route that
forgets its dependency is exactly how authorization is bypassed in practice.

The test below is typical. It creates a patient and a caregiver through the
real registration endpoint, links them through the real invitation flow,
proves the caregiver can read, revokes, and proves the very next read is
refused — then checks that the grant row survives, marked revoked, so the
history is not lost.

![A system-level consent test: real users, real tokens, real HTTP requests.](screenshots/code-revoke-test.png)

![All 24 consent and access-control tests passing.](screenshots/term-consent-tests.png)

**The same boundary, outside the test suite.** The browser cannot
demonstrate a refusal: once access is revoked, the caregiver screen asks who
she is linked to, receives an empty list, and never requests the record. So
`scripts/demo_refused_read.py` asks the API directly, as an attacker would.
A real patient and a patient id that does not exist are refused with
identical responses.

![A revoked caregiver asking the API directly. Revoking consent does not disable the account; it closes the records.](screenshots/term-refused.png)

### 6.5 Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request as three
parallel jobs, so a failure in one area cannot mask a failure in another:
the backend suite against a PostgreSQL service container followed by a
migration check; frontend type checking, linting and unit tests; and a job
that builds the Docker images and starts the full stack from them. Of the
40 runs on `main`, 38 passed and 2 were cancelled by a newer push; none
failed.

![A CI run on main: three jobs, all green, in 1 minute 13 seconds.](screenshots/ci-run.png)

The migration check was added late and immediately found a real defect. The
test suite builds its schema from the models and never invokes Alembic, so a
broken migration had always passed CI. Running upgrade → downgrade → upgrade
revealed that the initial migration dropped its tables but left all eleven
PostgreSQL ENUM types behind, so the second upgrade failed on
`type "user_role" already exists`. The migration chain was one-way: a deploy
could be rolled back but never re-applied — discovered, had it not been
caught, at the exact moment of rolling back.

### 6.6 When the test is wrong

While adding dose history, a test was written asserting that history returns
nothing for days before any doses existed. It failed. The code was right and
the assumption was wrong: a dose *schedule* is a standing instruction, while
a dose *event* is a row that exists only once generated. The test was
rewritten to state the real behaviour and no application code changed.

A failing test is a disagreement between two things the team wrote. Deciding
which of the two is wrong — rather than reflexively changing the code — is a
practice this project adopted explicitly.

---



### Evaluation and measured results

Testing proves the system behaves as specified. The six subsections that
follow go further and measure the decisions that could not be settled by
argument.

Three design decisions cost real complexity. Each was measured rather than
argued. `backend/scripts/evaluate.py` runs the experiments and regenerates
[EVALUATION.md](EVALUATION.md).

![The evaluation script's output for the deterministic experiments (6.7, 6.8, 6.10). The recall sample (6.9) is drawn live from openFDA and changes from day to day, so it is reported from the dated run in EVALUATION.md.](screenshots/term-evaluate.png)

### 6.7 Identifier matching versus name matching

**Method.** A fifteen-medication panel, written the way a patient would say
them. The same interaction source is queried twice — once with names only,
once with names and RXCUIs. Same drugs, same dataset, same code path; the
only variable is whether identifiers are available.

| Measure | Result |
|---|---|
| Panel size | 15 medications |
| Resolved to an RXCUI | 15 / 15 |
| Interactions found, names only | 63 |
| Interactions found, with RXCUI | 84 |
| **Missed by name matching alone** | **21 (25%)** |
| Of those, rated SEVERE | 2 |

**Result.** Name matching recovers 75% of the interactions the same dataset
holds for the same patient. The missed set includes aspirin + warfarin and
aspirin + ibuprofen, both rated Major.

### 6.8 Dataset coverage

| Measure | Result |
|---|---|
| Interaction pairs imported | 160,235 |
| Pairs with both RXCUIs | 159,906 |
| Identifier-addressable | 99.79% |

The remainder still match by name, so coverage degrades rather than
disappearing.

### 6.9 Recall identifiability

Of 100 sampled current FDA enforcement reports, **45 carry no product
identifier**. This is the measurement behind the CONFIRMED / POSSIBLE
distinction: without it, 45% of recall alerts would assert an effect the
system cannot actually establish.

### 6.10 Severity routing

| Measure | Result |
|---|---|
| Findings shown to the patient | 10 (3 severe, 5 moderate, 2 mild) |
| Findings reaching the caregiver | 3 |
| **Reduction** | **70%** |

### 6.11 Idempotency and performance

Three consecutive full re-runs of the safety evaluation and recall check
produced **0** duplicate findings. Median evaluation time for a realistic
list was **7.2 ms**, slowest run 9.9 ms.

### 6.12 Threats to validity

Stated in EVALUATION.md and repeated here because they qualify every number
above:

- The fifteen-medication panel was **chosen, not sampled**. It is realistic,
  not statistically representative.
- **One interaction dataset.** These figures measure internal consistency,
  never completeness against ground truth.
- **The recall sample is a snapshot** of ongoing recalls on the day it was
  taken, not a longitudinal study.
- **No clinical validation.** Nothing here says SafeMed improves anyone's
  health — only that it finds interactions a name-matching system misses and
  raises fewer false alarms than a naive one.

---


---

## 7. Deployment Phase

### 7.1 Deployment environment

SafeMed is deployed locally, under Docker Compose, as five containers. It
has **not** been deployed to a hosted environment, and that is recorded as a
limitation in §8.1 rather than described as future work in a way that
implies it was nearly done.

| Container | Image / runtime | Responsibility |
|---|---|---|
| `safemed-api` | Python 3.12, uvicorn, FastAPI | HTTP API, authorization, request-time safety evaluation |
| `safemed-worker` | Python 3.12, Celery | Recall polling, dose transitions, AI explanation generation |
| `safemed-beat` | Python 3.12, Celery Beat | The schedule — hourly recall checks, dose state transitions |
| `safemed-redis` | Redis 7 | Broker between the API, Beat and the worker |
| `safemed-db` | PostgreSQL 16 | All persistent state, with a named volume |

The target environment was chosen on one argument: the claim SafeMed makes
is *continuous* monitoring, and that requires a scheduler and a worker
running whether or not anybody has the application open. A single-process
deployment could not have demonstrated the central claim. Five containers is
the smallest arrangement that can.

![The five services running. The database and Redis report healthy through their Compose health checks; the API is published on port 8000.](screenshots/term-compose-ps.png)

### 7.2 Deployment method

```mermaid
graph LR
    subgraph Dev["Developer machine"]
        CODE["git push"]
    end

    subgraph CI["GitHub Actions"]
        LINT["ruff + mypy"]
        TEST["pytest, 201 tests<br/>against real PostgreSQL"]
        MIG["alembic upgrade head<br/>on an empty database"]
        BUILD["docker build<br/>+ compose up"]
    end

    subgraph Local["Docker Compose, local"]
        API2["safemed-api"]
        WK["safemed-worker + beat"]
        DB2["safemed-db"]
    end

    CODE --> LINT
    LINT --> TEST
    TEST --> MIG
    MIG --> BUILD
    BUILD --> API2
    API2 --> DB2
    API2 --> WK
```

There is no continuous *delivery* step: the pipeline builds, tests and
starts the stack, but nothing is promoted to a hosted environment. The build
stage exists because of a defect described in §9.5.5 — the Compose file
mounts the source over the container's own copy, so `compose up` alone never
proves the built image works. CI now builds the image and starts the stack
from it.

One command reaches a running, seeded system from a clean checkout, which is
NFR-11:

```powershell
.\scripts\setup.ps1 -Demo
```

The script creates the schema through Alembic, imports the 160,235-pair
DDInter dataset, resolves its drug names to RXCUIs, and seeds synthetic
demonstration data. The RXCUI resolution step is step 6 and was added after
the failure in §9.5.1 recurred in the setup path: without it the engine
silently falls back to name matching and produces six findings where there
should be ten.

### 7.3 Prototype evidence

The screens below are captured from the running application with synthetic
data. No patient data in this project is real (NFR-04). They follow the
order a new user meets them: signing in, the dashboard, adding a medicine,
the daily routine, and then the findings and the consent controls that are
the reason the system exists.

**Signing in and registering.** The two forms share one card, switched by
tabs. Validation runs before anything is sent and speaks in sentences, not
codes; the registration form also asks whether the person is a patient or a
caregiver, because that role decides which screens they will ever see.

![The sign-in form, and the registration form showing its validation messages.](screenshots/auth-screens.png)

**The patient dashboard.** The first screen after signing in. Navigation on
the left, the safety findings in the main column, and the seven-day
adherence summary beside them. The statement that SafeMed does not diagnose
or prescribe sits under the navigation here and in the footer of every
screen, not only the first.

![The patient dashboard: three serious findings, the plain-language explanation of the first, and the last seven days of doses.](screenshots/dashboard-overview.png)

**Adding a medication.** The form asks for the name *as it appears on the
label*. The patient never has to know the standard name; RxNorm supplies it
(§5.4). The optional NDC is what allows a recall to be CONFIRMED rather than
POSSIBLE (§5.5), and the help text says so in plain words.

![The add-medication form, filled in but not yet saved.](screenshots/add-medication.png "width=400")

**The daily routine and who can see it.** Today's doses with *I took it* and
*Skip* as separate actions (§4.10.2), the adherence figure with the count it
is based on, and the consent panel showing that Elena can currently see
Maria's information and since when.

![Today's doses, seven-day adherence, and the consent panel.](screenshots/dashboard-cards.png)

**Patient dashboard — safety findings.** Each card names the interaction,
states its severity in words as well as colour, lists which of the
patient's own medicines are involved, and cites DDInter 2.0 with its
version so a pharmacist can check it.

![Patient dashboard with safety findings](presentation/img/patient-findings.jpg)

**The same drug under two names.** This is the defect in §9.5.1 made
visible: the card title reads *Acetylsalicylic acid* and the line beneath it
reads *Aspirin*. They are the same drug. Matching on the name found nothing;
matching on the RXCUI finds the interaction.

![A finding showing both drug names](presentation/img/bug-two-names.png)

**Recalls — confirmed against possible.** Two findings for the same
medication from the same recall sweep. One names the exact product code on
the patient's record and says the recall affects her; the other is the same
drug from an unidentified manufacturer and asks her to check the label.

![Confirmed and possible recall findings](presentation/img/recall-confirmed-vs-possible.jpg)

**Caregiver view.** Elena sees three of Maria's ten findings. The filter is
applied by the server on every request, and the screen states the rule in
words rather than applying it silently.

![Caregiver view showing three findings](presentation/img/caregiver-view.jpg)

**Revoking consent.** One click on *Remove access*, no confirmation step,
because a patient taking back their privacy should never meet friction.
Elena's entry stays in the list, greyed and dated, so Maria has a record of
who could see her information and until when. On Elena's side the patient
is simply gone at her next request; the refused API call and its audit row
are shown in §6.4 and §5.7.

![Left: Maria's consent panel after removing Elena. Right: Elena's view on her next visit.](screenshots/consent-revoked-pair.png)

**The AI explanation panel.** The *In plain language* panel is the only text
in the system a model wrote. The finding above it is the system's own text,
and the column holding the model's version is nullable: disable the AI and
this screen still works.

![The plain-language AI panel](presentation/img/ai-panel.png)

---

## 8. Maintenance and Future Work

### 8.1 Known limitations

| Limitation | Nature |
|---|---|
| No interface for reading the audit log | Records are written and queryable by SQL; no review screen exists. A log nobody can read is a log nobody checks. |
| Schedules stored as wall-clock UTC | No per-user time zones. The interface displays UTC rather than silently showing a wrong local time. |
| Single interaction dataset | Evaluation measures internal consistency, not completeness. |
| `notifications` table unused | The model and enums exist; nothing writes a row. Caregiver alerting is delivered by the dashboard. |
| Append-only enforced in the application only | Direct database access can still alter history. Real tamper-evidence requires cryptographic chaining. |
| Not deployed to a hosted environment | The system runs under Docker Compose; no production deployment was performed. |

### 8.2 Future work, in priority order

1. **An audit review interface.** The highest-value next increment: the data
   exists and is unusable by the people it protects.
2. **A second interaction dataset.** Would allow statements about
   completeness rather than only internal consistency.
3. **Per-user time zones.** Required before the system could be used by
   anyone outside a single zone.
4. **Notification delivery.** Wire the existing model to a transport, with
   delivery status and retry.
5. **Alerting on repeated refusals.** The data to detect a caregiver probing
   for records already exists; nothing watches it.

---

### 8.3 Maintainability reflection

How sustainable this system is depends less on its size than on whether a
stranger can change it safely. Four things make that plausible, and two
work against it.

**In its favour.** The dependency direction in §4.2 is enforced rather than
documented, so a change in a router cannot quietly reach into the database
layer. The interaction dataset sits behind a four-method interface
(NFR-09), so replacing DDInter — the single-source weakness in §6.12 — is a
new class rather than a rewrite of the engine. The 201 automated tests run
on every push against real PostgreSQL, and one of them asserts a failure on
purpose, which means the project's defining defect cannot return silently.
And a clean checkout reaches a running, seeded state with one command
(NFR-11), so the cost of a new contributor's first day is close to zero.

**Against it.** The project is young enough that its conventions live in
people rather than in tooling: file ownership was agreed verbally after the
integration conflict in §9.4 and is not expressed anywhere a linter could
check. And the safety-critical logic is concentrated in two short functions
by design — small enough to review in a meeting, which is a strength, but it
means a careless change to either has a wide blast radius. The tests are
what stands between those functions and a regression, which is why the
assertion-of-failure test matters more than its three lines suggest.

The honest summary: the structure will hold, the test suite will catch what
it was written to catch, and the gap most likely to cause trouble is the
one named in §8.2 — nobody can read the audit log without SQL, so nothing
about it gets checked in the course of ordinary use.

---

## 9. Project Management

### 9.1 Roles

| Member | Role | Principal contributions |
|---|---|---|
| Victory Orobosa | Project Lead · Full-Stack Development | Data model, safety engine, interaction matching, RxNorm and recall integration, dose scheduling, background workers, AI layer and guardrails, CI, evaluation, documentation |
| Chima Onochie | Security and Access Control | JWT authentication and password hashing, consent grants and RBAC, caregiver view endpoints, the append-only audit log |
| Pacifique Mugisha | Interface and Integration | Accessible login and registration interface, the welcome flow, form validation and its tests, the API client and its error handling |

### 9.2 Process

- **Version control:** GitHub, feature branches, pull requests, 92 commits
  between 30 October and 1 December 2026.
- **Distribution:** Victory 82, Chima 6, Pacifique 4. The imbalance is real
  and is discussed in §9.5.3 rather than left to be inferred.
- **Continuous integration:** every push and pull request runs the full
  suite, type checking, linting and a migration check.
- **Code review:** branches were reviewed before merge; findings were
  recorded and addressed in follow-up commits rather than silently amended.
- **Issue tracking:** GitHub Issues with labels, mapped onto a GitHub
  Projects board — 12 issues, all closed, across 4 pull requests.

The board is the one below. Work moved left to right through Backlog, Todo,
In Progress, In Review and Done, one card per issue, each card linked to the
issue and to the pull request that closed it. Every card finished in Done:
the empty Todo and In Progress columns are the state at the end of the
project, not an unused board.

![The SafeMed GitHub Projects board at the end of the project](presentation/img/github-project-board.png)

What this board is evidence of, beyond tidiness, is that the issues were
written before the work rather than after it. Issue numbering follows the
order the features were planned — authentication, data model, medication
CRUD, RxNorm normalisation, dose events, role-based access — which is the
same order as the sprint table below and not the order the commits landed
in. Where those two diverge is §9.5.3.

### 9.3 Timeline

Five weeks, run as five short sprints against a Kanban board. The chart
below is drawn from the commit history rather than from a plan written
afterwards, which is why the bars are uneven: weeks 3 and 5 carry most of
the work, and the reason is in §9.5.3.

| Sprint | Dates | Commits | Goal | Outcome |
|---|---|---|---|---|
| **1** | 30 Oct – 1 Nov | 3 | Skeleton and environment | Docker Compose with PostgreSQL, Redis and FastAPI; setup guide |
| **2** | 2 – 8 Nov | 8 | Data model and shared ground | Schema and first migration, design system, API contract agreed so three people could work in parallel |
| **3** | 9 – 15 Nov | 4 | Authentication | JWT register / login / me, password hashing, RBAC dependencies, accessible login and registration |
| **4** | 16 – 22 Nov | 20 | The safety core | DDInter loader with RXCUI resolution, safety engine, recall monitoring, Celery workers, AI layer with guardrails, consent and caregiver views, CI |
| **5** | 23 Nov – 1 Dec | 57 | Evaluation, hardening, documentation | Evaluation script and measured results, the clean-checkout failure and its fix, nine documents, the presentation deck |

```
Week            Oct 30   Nov 2    Nov 9    Nov 16   Nov 23   Dec 1
                  |        |        |        |        |        |
Environment     [====]
Data model           [=======]
Design system        [=======]
Authentication                [=======]
Safety engine                      [==========]
Recalls + workers                  [==========]
Consent + RBAC                     [==========]
Frontend wiring                    [==========]
AI layer                           [==========]
CI                                 [==========]
Evaluation                                   [=============]
Documentation   [==]  [==]            [==]   [=============]
Presentation                                      [========]
```

Two things this chart shows that a planned one would have hidden. Work was
**not** evenly spread: 77 of 92 commits fall in the last three weeks.
And **CI arrived in week 4, not week 1** — the single process decision we
would change, for the reason in §9.5.5.

### 9.4 Integration practice

Two integration conflicts occurred and both are instructive.

A teammate independently built an API client layer that already existed on
`main`. Rather than discard the branch, it was reviewed and three genuine
improvements were extracted and merged with co-authorship: a race condition
in token handling that the original had not considered, a double-submit
guard, and suppression of server error detail from reaching a patient's
screen. The root cause was a coordination failure — the overlap was not
announced before work began — and it changed how file ownership was
communicated thereafter.

The audit log was assigned to one member and built by them. On review, three
gaps were identified and fixed in a follow-up commit: a failing audit write
took the caregiver's dashboard down with it, refused access attempts left no
trace, and three defined action constants were unused. The original author's
reasoning was preserved where it was correct — the decision not to record a
refusal as a *view* was right, and the fix recorded it under a distinct
action instead.

---


### 9.5 Challenges and resolutions


**9.5.1 The silent failure.** During testing we asked SafeMed about a patient
taking aspirin and warfarin, a pair DDInter grades Major. The check returned
nothing. There was no error, no failed request, and nothing in the logs. The
dashboard rendered a green success panel titled "No safety concerns found",
with the line "Nothing needs your attention right now."

The cause was not a logic error. The name matching compared the medication
names the patient had entered against the names stored in the interaction
dataset, and it did that correctly. The problem is that a patient types
"aspirin" and DDInter stores "Acetylsalicylic acid". The two strings never
match, so a Major interaction came back as an empty list. What was broken was
an assumption about the data, not the code acting on it.

We consider this more dangerous than a crash for three reasons.

The first is that the screen is identical. Zero findings because the patient
is safe and zero findings because the lookup is broken produce the same green
panel. Nothing in the response distinguishes them.

The second is that nobody has done anything wrong. Both prescriptions are
correct and the patient takes both as directed. The risk lives in the
combination, and the one system whose job was to catch combinations reported
that there was nothing to report.

The third is the reason we now think of a silent zero as the worse failure. A
patient opens SafeMed because they are not certain their medications are safe
together. Had the check crashed, they would still be uncertain, and that
uncertainty is what sends someone to a pharmacist. The green panel answers the
question, so it displaces the one step that would have caught the problem
without us. A crash fails safely; this did not.

It also would not have been found by anyone using the software. A crash
produces a signal, and signals get reported. This produced none. The patient
saw green and closed the app, the caregiver saw nothing serious and closed the
app, and neither had anything to report, because from where they sat nothing
had happened. We found it only by going to look for it: measuring name
matching against the full dataset showed 21 of 84 interactions missed, two of
them severe.

The fix was to match on RxNorm identifiers, keeping name matching as a
fallback for drugs that do not resolve. What changed more lastingly is how we
write tests. Our fixtures had been passing because we wrote them ourselves, in
the names we expected, so they confirmed the same assumption that caused the
bug. The regression test now stores DDInter's own spelling and asserts both
halves: that name lookup still returns nothing, and that identifier lookup
finds the severe interaction. Asserting the failure keeps the assumption
visible, and stops a later reader deleting the identifier matching as
redundant. More generally, we stopped treating passing examples as evidence of
coverage. A fixture only tests the case you thought of, so anything
safety-relevant is now also measured against the real dataset, where a count
says how large the gap is rather than whether one case works.

**9.5.2 Choosing data sources under constraint.** Our first plan was to call the
NLM's RxNav Drug Interaction API. Checking it in week one, before any of the
safety engine existed, we found it had been retired in January 2024. Only the
interaction endpoint was withdrawn; RxNorm itself remains available, and
SafeMed still calls it to turn a typed medication name into an RXCUI.

Losing the endpoint changed the architecture rather than just the supplier.
Interaction data became something we hold rather than something we ask for:
DDInter is downloaded as CSVs and imported into our own PostgreSQL, 160,235
pairs, by `scripts/import_ddinter.py`. Nothing in the running system contacts
a third party to produce a safety finding.

We then did something that needs defending, because DDInter has not gone
anywhere. Rather than query it directly from the safety engine, we put an
interface in front of it - `InteractionSource`, a Protocol with one method -
and named a replacement we have not built, the ONC high-priority interaction
list combined with FDA label text. The engine depends on the interface, so a
second source is a new class and one line of configuration.

Two things justify that. The first is that DDInter being open-access for
academic use is not the same as being cleared for redistribution in a deployed
health product; if that distinction ever mattered, it would matter suddenly.
The second is the stronger one, and it is not a hedge against failure at all.
Our evaluation states plainly that having a single dataset means we measured
internal consistency rather than completeness. The only way to address that is
to run a second source alongside the first and compare them. Behind the
interface, that is an addition. With DDInter's queries spread through the
safety engine, it would be a rewrite, and we would be choosing between a known
gap in our safety claims and work we do not have time for.

If this looks like speculative over-engineering, the answer is that we were not
speculating. A data source had already been withdrawn from this project, in
week one, and the body that withdrew it was the US National Library of
Medicine - the institution maintaining the country's standard drug vocabulary.
An open-access dataset maintained by a research group is not a safer bet than
that. The interface costs about twenty lines and no inheritance, which is a
small price against a risk we had already watched arrive once.

Discovering the same thing in week ten would have been materially worse, and
not only because of the time. By then the local-data architecture would not
exist: no `drug_interactions` table, since the table exists precisely because
the data lives with us, no import pipeline, and no dataset to evaluate
against. We would have built all of it in the last fortnight.

The specific consequence is worth stating, because it cuts against us. The
retired endpoint took identifiers, so the live-API design has no name-matching
step and the failure described in 9.1 could not occur in it. Name matching is
a cost of holding the data ourselves. Building the import under week-ten
pressure would have introduced that failure mode for the first time with no
time left to measure across the dataset - so the bug we are most pleased to
have caught is the one we would have shipped. The decision that created the
problem also created the only instrument that found it, and we needed the nine
intervening weeks to use it.

The habit that came out of this outlasted the specific choice. Any external
service may degrade a feature and must never block a core operation. RxNorm is
somebody else's server, so a failed lookup returns no match instead of
raising: the medication still saves with `rxcui = None` and the safety engine
falls back to name matching for that entry. The AI explanation layer follows
the same rule. Losing RxNav did not just cost us a supplier; it told us what
to assume about everyone else's.

**9.5.3 Coordinating a team of unequal pace.** The clearest instance is datable
to the hour. On 19 November, Pacifique branched from main at 12:32 and
committed `frontend/src/api/client.ts` at 16:00, fifty-one lines, alongside
`auth.ts` and changes to the sign-in form. At 19:38 the same evening, Victory
committed `frontend/src/api/client.ts` as well, a hundred and seventy-six
lines, as part of wiring the dashboard. Both commits create the same file from
nothing, which is why the branch would not merge: the conflict was add against
add rather than an ordinary overlap.

It matters that Pacifique committed first. The convenient account is that his
branch duplicated work already in main, and the timestamps refuse it - at
16:00 there was nothing to duplicate, because the file did not exist. Victory's
version is the one that survived, and it survived on merit, with session
handling and error paths the shorter version did not have. That is not a
process defence.

Each of us contributed a different half of the failure. His work was invisible
because it stayed on an unpushed local branch for hours. Victory's was
unannounced because it went to main directly, so even a pushed branch would
have gone unnoticed without someone choosing to look. Neither of us had any
obligation to look.

The deeper cause is in how the two tasks were worded. One was "connect the
account forms to the API"; the other was "wire the frontend to the API and add
the patient dashboard." Those are the same sentence written twice, and neither
names a file. Two people can satisfy two differently worded outcomes by
writing the same module, and discussion cannot reliably prevent it, because
spotting the overlap requires both people to have imagined the same
implementation in advance.

The section title is "unequal pace," and the record does not support reading
that as the slower members being the problem. On 19 November one of us merged
three feature branches and then committed the safety engine, FDA recall
monitoring, the Celery worker, the AI explanation layer, the frontend wiring,
the patient dashboard, the caregiver view, consent controls, five handbook
chapters, the evaluation script and the demo script. Against that rate,
collision is arithmetic rather than misfortune: anyone working in parallel
stands in territory about to be built over, and their own speed has no bearing
on it. Velocity concentrated into unannounced bursts is what makes the overlap
window wide, so the burden of announcing belongs with whoever is generating it.

What we did after the collision is the part we would repeat. The branch was
reviewed rather than discarded, and seven changes from it are in main across
two commits that credit him as co-author: a 401 that only clears the token
when it is still the one that request sent, so a slow response cannot destroy
a newer session; a ref-based double-submit guard, because `setState` is not
synchronous and a fast double-tap could create two accounts; a committed
`.env.example`; a 500 that shows "SafeMed is temporarily unavailable" instead
of the server's own detail; and three smaller corrections to error wording and
request headers. Rebuilding work is a waste. Throwing away the judgment inside
it is a larger one.

The same root cause appeared in a second form that took nine days to notice.
`tests/auth-validation.test.mjs` was committed on 10 November with five
passing tests, and nothing in the project ran it, because there was no `npm
test` script. Work existed and no one could see it - not hidden, just outside
the view of every mechanism we had.

From week one we would change four things, and each is a mechanism rather than
an intention, because a three-person team fitting this around coursework will
not sustain anything that depends on everyone remembering. Tasks would be
assigned by directory rather than by outcome, so a boundary violation is
visible in a diff before it merges and could be enforced with CODEOWNERS.
Branches would be pushed daily even when incomplete, on the rule that
unpushed work does not exist. An issue would be claimed on the board before
its first commit, which is a thing the board could have done for us from the
start and did not. And whoever is about to commit a large amount of work would
say which directories it touches first, since that cost falls on the person
best able to pay it.

**9.5.4 Deciding what *not* to build.** Three things were cut: email and SMS
notification, per-user time zones, and a screen for reading the audit log.
All three are declared in the requirements specification under "Requirements
Deliberately Not Met," with the reason for each, rather than left for a reader
to discover.

The rule we applied, stated as what we refused rather than what we allowed,
was that nothing could be cut if it changed what the system is able to claim
about safety. The things protected when time ran short - the audit log, RXCUI
matching, consent enforcement, the guardrails on the AI layer - each determine
whether a finding is correct, whether it is complete, or whether the person
reading it is entitled to see it. The three that went are layers sitting
on top of determinations already made and tested. Notification re-delivers
findings the caregiver dashboard already shows, which is why UR-06, "see only
the serious alerts for someone who invited me," is satisfied without it. Per-user time
zones restyle a schedule already computed correctly. A review screen reads
records that are already written, already immutable and already queryable.
None of the three changes what SafeMed knows; they change how conveniently it
is conveyed.

A second rule came out of the time zone decision, and it is the same principle
as 9.1 applied to scope rather than to code. We could have displayed local
times without knowing any user's zone, which shows a confident and wrong hour.
Instead the interface displays UTC, which is correct and inconvenient.
Descoping may make a system less convenient. It may not make it quietly
incorrect.

The visible residue is one table. `notifications` exists, with its channel and
status enums, and nothing writes a row to it. The useful question is not why it
is still there but why it was ever created, and the answer is that it is in the
initial migration, `c7cbadec06cf`, written in week one alongside every other
table. The schema was therefore a forecast of the system rather than a record
of it, and a forecast is wrong in places. Dead schema is what that error looks
like six weeks later. Had the data model been grown alongside the code, the
table would never have been created, and the thing we would defend is a
decision not to add it rather than a decision not to remove it.

We chose to leave it. Removing it is a ten-line migration and CI now proves
migrations reverse cleanly, so the work is not the obstacle; the objection is
that it is a schema change made days before a demonstration, in the one area
of this project that has already failed once, for a benefit that is entirely
cosmetic. The table costs a row in a limitations table we have written anyway.
It is also, read correctly, more informative than a clean schema would be: it
records where the week-one plan and the delivered system part company, and we
would rather explain that than hide it.

Nothing in the traceability matrix is unmet. Notification was never a numbered
functional requirement, and FR-28 through FR-34, which cover the audit, all
pass. What was lost is a second delivery channel and some convenience. What
was kept is every claim the system makes about a patient's safety.

**9.5.5 When the tooling was wrong, not the code.** A passing suite licenses one
belief: that the assertions we wrote held, on the setup our harness built.
Both halves of that matter, and three incidents in this project are the same
error seen from different sides.

The first is that CI was green for weeks while the deployment path was broken.
The test suite constructs its schema from the SQLAlchemy models with
`create_all()` and never invokes Alembic at all. So the application was tested
and the thing that installs it never was, and a migration nobody could run
passed every check we had. This is not a coverage gap that more tests of the
same kind would have closed: every test in the suite, including any migration
test we might have written, ran against a schema Alembic had not produced. The
tests were not insufficient. They were exercising a different artifact than a
deployment uses.

Adding a single CI step found a real defect the same day. The initial schema's
`downgrade()` dropped its tables and left all eleven PostgreSQL ENUM types in
place, because Alembic's autogenerate creates enum types and never writes the
code to drop them. After any downgrade, the next upgrade died on `type
"user_role" already exists`. The chain was one-way: a deploy could be rolled
back but never re-applied, and the moment that becomes apparent is the moment
you are already rolling back. A detail worth recording is that Alembic's own
generated stub contained the words "please adjust!" - a tool stating in writing
that it had left work unfinished, in a file we read and committed.

The second incident is a test that failed while being correct. An ordering
assertion on `audit_events` failed, and the comfortable reading was a flaky
test. PostgreSQL's `now()` returns the transaction start time and is identical
for every statement inside that transaction, so two rows written during one
request shared a timestamp and their order could not be recovered afterwards.
Confirmed directly in psql: `now()` returned the same value twice while
`clock_timestamp()` advanced fifty-four milliseconds. The false assumption was
ours, not the test's, and no amount of reasoning about the code would have
surfaced it, because the code did exactly what we believed `now()` meant.

The third points the other way. An audit isolation test failed because a
`rollback()` on the read path discarded the shared transaction the test
fixtures lived in. The production behaviour was defensible and the harness had
manufactured the failure. We still changed the production code, to write
inside a SAVEPOINT via `begin_nested()`, but on production grounds rather than
test grounds: a failed flush otherwise leaves the whole session unusable, and
the route has further queries to run, so the failure would have surfaced in the
next query rather than where it happened. A test artefact had pointed at a real
design question.

Taken together these say that a build result is evidence about what the harness
exercised. Green misleads when the harness differs from production; red
misleads in exactly the same way, and neither direction can be trusted without
knowing what was actually run. The useful question was never whether the build
is green but which artifact it ran against. A related case appears in 9.3:
five auth validation tests sat in the repository for nine days passing nothing,
because no script ran them. A suite can be green partly because some of it does
not execute.

What changed is that CI now runs `alembic upgrade head`, `downgrade base`
and `upgrade head` again on every push, against the `safemed` database,
which nothing else in CI touches - the suite runs against `safemed_test`.
The deployment path is now something the build checks rather than something
we assume.

**9.5.6 The hardest trade.** The system treats the two paths differently. A
write goes through `record_event`, which flushes the audit row into the
caller's own transaction, so a consent change that cannot be audited does not
happen at all. A read goes through `try_record_event`, which writes inside a
SAVEPOINT and never raises: if the audit write fails, the caregiver is still
shown the finding and the failure is written to the application log. This is
the only place in SafeMed where something happens without a guaranteed audit
row, and it is deliberate.

The case for refusing the read is stronger than it first appears. An audit
log's value is its completeness, and a log with unknown gaps supports a claim -
that we can show who read what - which has become false in ways we cannot
enumerate. Under HIPAA an unauditable disclosure is a violation whatever the
motive, so "we judged the read more important" is not a defence available to a
covered entity. The rule also reads badly stated plainly: if the audit write
fails, proceed anyway. Anyone able to induce audit failures has been handed a
way to turn an availability fault into unlogged access. And the system is now
internally inconsistent, strict on writes and permissive on reads about the
same log, and an exception is where defects tend to live.

The hardest objection is one we have evidence for from our own project. Our
defence is that the failure is loud: `logger.exception` records in plain words
that an unaudited read has happened. But "loud" is a claim about human
behaviour, not a property of the system, and section 9.5 is evidence against
it. Alembic wrote "please adjust!" into a migration we read and committed, and
that warning sat unacted on for weeks until a CI step exposed the defect it
was describing. With three people, no log aggregation, no alerting and nobody
on call, the reader that makes the mitigation work is hypothetical. The log
line is the right thing to write and it is not a control.

The case for serving the read rests on what the read is. It is the safety
function itself. Refusing it means a caregiver is not shown that someone has a
severe interaction because a logging subsystem had a fault, which makes the
patient pay for an infrastructure failure. The audit log exists to protect that
patient, and declining to inform their caregiver in its name inverts the
purpose it was built for.

The attack is also narrower than it sounds, and this is the strongest point in
favour of the choice. Authorization and auditing are separate steps:
`require_active_grant` checks the consent grant whether or not the audit write
succeeds. Breaking the audit writer costs the record of an authorized access;
it does not produce access. The attacker still needs a valid, patient-granted
consent grant, which is what they needed before. The failure degrades
accountability, not confidentiality. A write is not comparable: it alters the
record and leaves no other trace, which is why writes keep the strict rule.

Our choice is to serve the read, keep writes strict, and declare the asymmetry
in the README and the requirements specification rather than let it be
discovered. We think it is correct for what this system is - a student project
on synthetic data, where the cost of a withheld severe interaction during a
demonstration exceeds the cost of a missing log row. We do not think it is
correct in general, and the code says so in the docstring: a system under a
real regulatory obligation would refuse the read.

Two changes would reverse the decision, and naming them is the honest way to
hold it. Centralised logging with alerting would make "loud" a property of the
system rather than an aspiration, at which point serving the read costs
nothing. And a genuine regulatory obligation would make an unauditable
disclosure unacceptable regardless of the clinical cost, which is the position
a hospital is actually in and we are not.


---

## 10. Conclusion

### 10.1 Key outcomes

SafeMed delivers the system it set out to deliver: medication management,
continuous safety and recall monitoring, consent-based caregiver alerting,
role-based access control and an append-only audit trail, with 201 automated
tests and continuous integration.

| Outcome | Evidence |
|---|---|
| Every functional requirement built and verified | 37 FRs, each naming its test (§3.5) |
| Interactions matched by identifier, not by name | 25% of real interactions recovered (§6.7) |
| Recalls attributed honestly | CONFIRMED only on an exact product match; 45 of 100 carry no usable code (§6.9) |
| Caregiver alerting kept meaningful | 70% fewer findings cross the boundary (§6.10) |
| Continuous monitoring, not a lookup | Hourly polling with no user present (§4.7.3) |
| The AI boundary held | 5 AI requirements, all enforced in code (§3.6) |
| Reproducible from a clean checkout | One command, 201 tests green in CI (§7.2) |

The project's substantive contribution is not any individual feature but a
position about where machine learning belongs in a safety system. Determining
whether a drug combination is dangerous is a question with a sourced,
checkable answer, and that answer should come from the source. Explaining
that answer to a frightened seventy-two-year-old is a language problem, and
that is where a language model earns its place. Keeping those two jobs
separate is what allows SafeMed to cite every claim it makes.

The strongest evidence that the approach is sound is not that the system
works. It is that the project can state precisely what it gets wrong: 25% of
interactions would have been missed by the obvious implementation, 45% of
recalls cannot be attributed to a specific product, and the evaluation rests
on a panel that was chosen rather than sampled. A system that can describe
its own limits is one a pharmacist could begin to trust.

### 10.2 Lessons learned

**Technical.** The one that cost the most and taught the most is that a
safety check which quietly finds nothing is indistinguishable from good
news (§9.5.1). A crash would have been safer than a green screen. That is
now pinned by a test which asserts a failure on purpose, so the defect
cannot return silently. The second is that continuous integration belongs
in week one, not week four: the first thing it found was that our tests
built the database one way and the application built it another, and the
two had disagreed for weeks with no symptom (§9.5.5).

**Teamwork.** Two of us wrote the same API client on the same afternoon
because neither had pulled first (§9.4). The fix was not better tooling but
agreeing out loud who owned which files. Work also arrived unevenly — 77 of
92 commits fall in the last three weeks — and naming that honestly in §9.3
was more useful than presenting a smooth plan we did not follow.

**Judgement.** The hardest decisions were about what not to build (§9.5.4).
Cutting email and SMS alerting, and refusing to let the model infer a
severity, both made the system smaller and easier to defend.

### 10.3 Future work

In priority order, and in full in §8.2: an interface for reading the audit
log, because the data exists and the people it protects cannot read it; a
second interaction dataset, so completeness could be claimed rather than
only consistency; per-user time zones; notification delivery with status and
retry; and alerting on repeated refused access attempts.

---

## 11. References

1. **DDInter 2.0** — Xiong, G. et al. *DDInter: an online drug–drug
   interaction database.* Nucleic Acids Research. Open-access curated
   interaction dataset with severity ratings; 160,235 pairs imported.
   https://ddinter.scbdd.com/

2. **RxNorm / RxNav** — U.S. National Library of Medicine. Standard drug
   nomenclature providing RXCUI concept identifiers.
   https://lhncbc.nlm.nih.gov/RxNav/
   *Note: the RxNav Drug Interaction API was discontinued in January 2024,
   which directly shaped this project's architecture.*

3. **openFDA Drug Enforcement Reports** — U.S. Food and Drug Administration.
   Live recall and enforcement data. https://open.fda.gov/apis/drug/enforcement/

4. **FDA medication error statistics** — U.S. Food and Drug Administration.
   Figures on medication-error-related injury are widely cited from an FDA
   medication errors page archived circa 2008–09; the current FDA site
   reports receiving more than 100,000 suspected medication error reports
   annually. The archived page is at
   https://webarchive.library.unt.edu/eot2008/20090117034701/http://www.fda.gov/cder/handbook/mederror.htm

5. **WCAG 2.1** — W3C Web Content Accessibility Guidelines, used for the
   text size, touch target and colour-independence requirements in NFR-08.


---

## 12. Appendices

**Repository:** https://github.com/victory113/safemed — public, with the
full commit history, the 201 automated tests and the CI configuration.

**Full test logs:** every test runs in CI on every push; the most recent
run is linked from the repository's Actions tab. Any single case can be
reproduced locally with `pytest -k <name>`.

**Additional diagrams:** DESIGN.md carries the six design diagrams at full
size, including the module dependency and runtime container views that are
summarised in §4.2 and §7.2.

### Appendix A — Use of Generative AI


This section concerns AI used **to build** SafeMed. The AI *inside* SafeMed
is a separate matter, specified as AIR-01…AIR-05 and described in Sections
5.5 and 7.

### A.1 What was used, and for what

We used **Anthropic's Claude**, through the Claude Code command-line tool,
throughout development. It was used substantially, in these ways:

| Area | What the tool did | What we did |
|---|---|---|
| Implementation | Drafted and revised code across the backend, frontend and tests | Specified the behaviour, chose the architecture, reviewed and accepted or rejected every change |
| Documentation | Drafted prose for this report, REQUIREMENTS.md, DESIGN.md and HANDBOOK.md | Supplied the arguments, decisions and facts; cut claims we could not defend |
| Testing | Drafted test cases and fixtures | Decided what needed proving, and what a failing test should assert |
| Review | Found defects we had not, including those in 12.3 | Judged which findings were real and what to do about them |

The slide deck in `docs/presentation/` is generated by a script also written
with the tool.

### A.2 The rule we worked under

AI assistance was permitted on the condition that we understand and can
defend everything submitted. We took one rule from that: **nothing enters
the repository that the person committing it cannot explain.**

In practice that meant rejecting work that was correct but not understood,
and asking for the reasoning rather than the result. HANDBOOK.md — 42 pages
covering every significant decision in this project, written as explanation
rather than reference — exists because of that rule, and is the artifact
that makes the claim checkable.

Section 9 is the strongest evidence we can offer. It is a retrospective of
what we got wrong, including a defect that produced a plausible and silently
incorrect result for weeks, and it is written from the git history rather
than from memory.

### A.3 Where it was wrong, and what that cost

Stating this matters more than the table above, because a tool used without
scepticism is a tool used badly.

- It produced a passing test suite against a schema built by `create_all()`
  while the application used Alembic migrations. Two schema paths disagreed
  for weeks with no symptom. CI found it; we had not (Section 9.5).
- It asserted that CI built the Docker image. It did not. Checking the
  workflow file rather than the claim is what surfaced the gap.
- It set a token ceiling on the explanation layer that silently discarded
  roughly a quarter of the model's answers and recorded them as safety
  rejections — conflating a configuration bug with the guardrail working.
- It produced a setup script that ran cleanly, exited zero, and left the
  system unusable: the dataset imported but was never resolved to
  identifiers, so a fresh installation reported six findings instead of ten
  and raised no error. This is the same failure class as Section 9.1, and it
  was caught only by running the clean-checkout path and counting the
  result.

The pattern is consistent. The tool is strongest at producing work that
looks finished and weakest at noticing that it is not. Every item above was
found by running something and checking a number, never by reading the
output and believing it.

### A.4 What it was not used for

Deciding what SafeMed should do, where the AI boundary sits, which risks
were acceptable, or what to tell a reader about our own limitations. The
position argued in Section 11 — that a sourced question deserves a sourced
answer, and that a language model belongs on the explanation rather than the
judgement — is ours, and the architecture follows from it.

---


### Appendix B — Project documents


| Document | Contents |
|---|---|
| [REQUIREMENTS.md](REQUIREMENTS.md) | Full requirements specification and traceability matrix |
| [DESIGN.md](DESIGN.md) | Architecture and design, six diagrams |
| [EVALUATION.md](EVALUATION.md) | Measured results, method and threats to validity |
| [HANDBOOK.md](HANDBOOK.md) | Ten chapters on why each decision was made |
| [DEMO.md](DEMO.md) | Presentation run sheet |
| [API_CONTRACT.md](API_CONTRACT.md) | Request and response shapes |
| [SETUP.md](SETUP.md) / [WORKFLOW.md](WORKFLOW.md) / [TEAM_GUIDE.md](TEAM_GUIDE.md) | Environment, git workflow, team process |
