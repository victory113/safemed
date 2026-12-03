/* SafeMed — final capstone presentation deck.
 * Build:  node build.js
 */
const pptxgen = require("pptxgenjs");
const path = require("path");
// applyTheme writes the theme palette into the generated file. It ships with
// Claude's pptx skill; if it is not present the deck still builds and simply
// falls back to Office's stock scheme colours for the few placeholder
// defaults that use them. Set PPTX_SKILL to its scripts directory to enable.
// The path to the skill used to be hardcoded here. It was one developer's
// machine-specific directory, so it meant nothing to anybody else and had no
// business in a public repository - but it was live on that machine, which
// means a rebuild there applied the theme and a rebuild anywhere else did
// not. Silently producing a differently themed deck is worse than refusing
// to, so an unset PPTX_SKILL now says so loudly.
let applyTheme = null;
if (process.env.PPTX_SKILL) {
  try {
    ({ applyTheme } = require(process.env.PPTX_SKILL + "/apply_theme.js"));
  } catch {
    console.warn("! apply_theme.js not found at PPTX_SKILL - no theme colours.");
  }
} else {
  console.warn(
    "! PPTX_SKILL is not set, so the theme palette will NOT be applied.\n" +
    "! The committed deck was built with it. Point PPTX_SKILL at the pptx\n" +
    "! skill's scripts directory, or expect Office's stock scheme colours.");
}

const THEME = {
  name: "SafeMed",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "16232B",
    lt1: "FFFFFF",
    dk2: "0B3B5C",
    lt2: "EDF4F7",
    accent1: "028090",
    accent2: "02C39A",
    accent3: "C9A227",
    accent4: "B23A48",
    accent5: "5A7A8A",
    accent6: "6D8B74",
    hlink: "028090",
    folHlink: "5A7A8A",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "Victory Orobosa, Chima Onochie, Pacifique Mugisha";
pres.title = "SafeMed - Final Capstone Presentation";
pres.subject = "CSCI 4490 Software Engineering, Fall 2026";

const C = pres.SchemeColor;
const W = 13.3;
const H = 7.5;
const M = 0.7; // side margin

/* ---------------- layouts ---------------- */

pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: THEME.colors.dk2 },
  objects: [
    {
      placeholder: {
        options: { name: "title", type: "title", x: M, y: 2.3, w: W - 2 * M, h: 1.5,
          fontSize: 44, bold: true, color: C.background1, align: "left" },
        text: "",
      },
    },
    {
      placeholder: {
        options: { name: "body", type: "body", x: M, y: 3.9, w: W - 2 * M, h: 2.2,
          fontSize: 16, color: THEME.colors.lt2, align: "left" },
        text: "",
      },
    },
  ],
});

pres.defineSlideMaster({
  title: "SECTION",
  background: { color: THEME.colors.accent1 },
  objects: [
    {
      placeholder: {
        options: { name: "title", type: "title", x: M, y: 3.0, w: W - 2 * M, h: 1.3,
          fontSize: 40, bold: true, color: C.background1, align: "left" },
        text: "",
      },
    },
    {
      placeholder: {
        options: { name: "body", type: "body", x: M, y: 4.3, w: W - 2 * M, h: 1.0,
          fontSize: 17, color: "DFF3F0", align: "left" },
        text: "",
      },
    },
  ],
});

// Light content slide: title at a fixed height on every one.
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    {
      placeholder: {
        options: { name: "title", type: "title", x: M, y: 0.45, w: W - 2 * M, h: 0.85,
          fontSize: 32, bold: true, color: THEME.colors.dk2, align: "left" },
        text: "",
      },
    },
    { text: { text: "SafeMed · CSCI 4490 · Fall 2026",
        options: { x: M, y: H - 0.5, w: 6, h: 0.3, fontSize: 9,
          color: THEME.colors.accent5, isTextBox: true } } },
    { placeholder: { options: { name: "slideNumber", type: "sldNum",
        x: W - 1.45, y: H - 0.5, w: 0.8, h: 0.3, fontSize: 9,
        color: THEME.colors.accent5, align: "right" }, text: "" } },
  ],
  slideNumber: { x: W - 1.45, y: H - 0.5, fontSize: 9, color: THEME.colors.accent5 },
});

// Dark content slide, same title geometry as CONTENT.
pres.defineSlideMaster({
  title: "CONTENT_DARK",
  background: { color: THEME.colors.dk2 },
  objects: [
    {
      placeholder: {
        options: { name: "title", type: "title", x: M, y: 0.45, w: W - 2 * M, h: 0.85,
          fontSize: 32, bold: true, color: C.background1, align: "left" },
        text: "",
      },
    },
    { text: { text: "SafeMed · CSCI 4490 · Fall 2026",
        options: { x: M, y: H - 0.5, w: 6, h: 0.3, fontSize: 9,
          color: "7FA3B8", isTextBox: true } } },
  ],
  slideNumber: { x: W - 1.45, y: H - 0.5, fontSize: 9, color: "7FA3B8" },
});

/* ---------------- helpers ---------------- */

/* The presenter's name, top right of every slide.
 *
 * It is for the audience, not the speaker: in a three-person talk nobody can
 * remember who is who after one introduction, and a marker filling in an
 * individual grade should never have to guess which of you said the thing
 * they are grading. It also quietly keeps the team honest about the running
 * order - a slide whose badge does not match who is talking is a slide
 * somebody picked up by mistake.
 */
function who(slide, name, dark) {
  const w = 1.95;
  const x = W - M - w;
  slide.addShape(pres.ShapeType.roundRect, {
    x, y: 0.3, w, h: 0.42, rectRadius: 0.21,
    fill: { color: dark ? "14496D" : THEME.colors.lt2 },
    line: { color: dark ? "2E6286" : "DCE7ED", width: 0.75 },
    objectName: "presenter",
  });
  slide.addText(name.toUpperCase(), {
    x, y: 0.3, w, h: 0.42, fontSize: 10.5, bold: true, align: "center",
    charSpacing: 1.2,
    color: dark ? "9FD9D2" : THEME.colors.accent1,
    isTextBox: true, margin: 0, valign: "middle",
  });
}

function card(slide, { x, y, w, h, fill, line }) {
  slide.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.1,
    fill: { color: fill || THEME.colors.lt2 },
    line: line ? { color: line, width: 1 } : { color: "DCE7ED", width: 0.75 },
    objectName: "card",
  });
}

function stat(slide, { x, y, w, value, label, color }) {
  slide.addText(value, {
    x, y, w, h: 0.95, fontSize: 52, bold: true, align: "center",
    color: color || THEME.colors.accent1, isTextBox: true, margin: 0,
  });
  slide.addText(label, {
    x, y: y + 0.95, w, h: 0.75, fontSize: 12, align: "center",
    color: THEME.colors.dk1, isTextBox: true, margin: 0,
  });
}

function bullets(slide, items, opts) {
  const o = Object.assign(
    { x: M, y: 1.6, w: W - 2 * M, h: 4.5, fontSize: 16,
      color: THEME.colors.dk1, isTextBox: true, paraSpaceAfter: 10 },
    opts || {}
  );
  slide.addText(
    items.map((t, i) => ({
      text: t,
      options: { bullet: true, breakLine: i !== items.length - 1 },
    })),
    o
  );
}

/* ---------------- slides ---------------- */

/* ---------------- running order ----------------
 * Nine slides carry the ten-minute talk; everything after the close is
 * appendix, kept for questions and for the morning the demo will not start.
 * Jump to an appendix slide by typing its number and pressing Enter in
 * presenter view - the audience never sees it unless you go there.
 */



// 1 — title
pres.addSection({ title: "Opening" });
let s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Opening" });
s.addText("SafeMed", { placeholder: "title" });
who(s, "Victory", true);
s.addText(
  [
    { text: "Continuous medication safety monitoring and caregiver alerts", options: { breakLine: true, fontSize: 19, color: "9FD9D2" } },
    { text: "", options: { breakLine: true, fontSize: 8 } },
    { text: "Victory Orobosa  ·  Chima Onochie  ·  Pacifique Mugisha", options: { breakLine: true, fontSize: 15 } },
    { text: "CSCI 4490 Software Engineering  ·  Fall 2026  ·  University of Central Arkansas", options: { fontSize: 13, color: "7FA3B8" } },
  ],
  { placeholder: "body" }
);
s.addShape(pres.ShapeType.rect, { x: M, y: 1.95, w: 1.2, h: 0.09,
  fill: { color: THEME.colors.accent2 }, line: { width: 0 }, objectName: "rule" });

/* An outline on the title slide. A marking rubric that separates "brief
   introduction" from "introduction with an outline of the presentation"
   is asking for exactly this, and it costs no time: the audience reads it
   while the speaker is still saying who everyone is. */
s.addText("The problem  ·  How it is built  ·  A live demonstration  ·  What we found  ·  What we did not build",
  { x: M, y: 6.25, w: W - 2 * M, h: 0.4, fontSize: 13, bold: true,
    color: "9FD9D2", isTextBox: true, margin: 0 });
s.addNotes(`[0:00-0:20] VICTORY

"SafeMed is continuous medication safety monitoring with caregiver alerts.
I'm Victory - I built the safety engine, the recall monitoring and the
background jobs. Chima built authentication, consent and the audit log.
Pacifique built the patient interface and the API client."

Do NOT open the app yet. 20 seconds, then move.`);


// 2 — the problem
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Opening" });
s.addText("Two safe prescriptions, nobody holding the list", { placeholder: "title" });
who(s, "Victory", true);
s.addText(
  "Most medication harm is not one bad prescription. It is two reasonable prescriptions from two prescribers who never see each other's work.",
  { x: M, y: 1.55, w: 7.3, h: 1.2, fontSize: 17, color: "C8DDE8", isTextBox: true }
);
const probs = [
  ["RxNorm", "Standard drug naming, published and free"],
  ["openFDA", "Recall and enforcement reports, updated continuously"],
  ["DDInter 2.0", "160,235 curated, peer-reviewed interaction pairs"],
];
probs.forEach(([k, v], i) => {
  const y = 3.0 + i * 1.05;
  card(s, { x: M, y, w: 7.3, h: 0.9, fill: "14496D", line: "2E6286" });
  s.addText(k, { x: M + 0.25, y: y + 0.08, w: 2.1, h: 0.4, fontSize: 15, bold: true,
    color: THEME.colors.accent2, isTextBox: true, margin: 0 });
  s.addText(v, { x: M + 2.4, y: y + 0.08, w: 4.7, h: 0.7, fontSize: 13,
    color: "D5E6EF", isTextBox: true, margin: 0 });
});
card(s, { x: 8.5, y: 1.55, w: 4.1, h: 4.5, fill: "0E4463", line: THEME.colors.accent3 });
s.addText("The gap", { x: 8.75, y: 1.8, w: 3.6, h: 0.4, fontSize: 16, bold: true,
  color: THEME.colors.accent3, isTextBox: true, margin: 0 });
s.addText(
  "None of this information is anywhere near the person actually taking the tablets.\n\nAnd none of it is watching continuously.",
  { x: 8.75, y: 2.3, w: 3.6, h: 3.4, fontSize: 15, color: "E8F2F7", isTextBox: true, margin: 0 }
);
s.addNotes(`[0:20-0:50] VICTORY

"The FDA estimates medication errors injure around 1.3 million people a year
in the United States. Most of that is not one bad prescription. It is two
reasonable prescriptions from two prescribers who never see each other's
work, and nobody holding the whole list.

The information needed to catch it is already public. RxNorm publishes
standard drug naming. openFDA publishes recalls continuously. DDInter
publishes 160,235 peer-reviewed interaction pairs.

None of it is anywhere near the person actually taking the tablets, and none
of it is watching continuously. That gap is the project."

Keep going - slide 3 is yours.`);



// 4 — architecture
pres.addSection({ title: "The design" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "The design" });
s.addText("The architecture is one arrow", { placeholder: "title" });
who(s, "Victory", false);
const flow = [
  ["Authoritative\ndata", THEME.colors.accent1],
  ["Deterministic\nengine", THEME.colors.accent1],
  ["Verified\nfinding", THEME.colors.dk2],
  ["AI explains\nit", THEME.colors.accent3],
];
flow.forEach(([label, col], i) => {
  const x = M + i * 3.133;
  s.addShape(pres.ShapeType.roundRect, { x, y: 1.9, w: 2.5, h: 1.3, rectRadius: 0.1,
    fill: { color: col }, line: { width: 0 }, objectName: "flow-box" });
  s.addText(label, { x, y: 2.05, w: 2.5, h: 1.0, fontSize: 15, bold: true, align: "center",
    color: "FFFFFF", isTextBox: true, margin: 0 });
  if (i < 3) {
    s.addShape(pres.ShapeType.rightArrow, { x: x + 2.6, y: 2.4, w: 0.45, h: 0.3,
      fill: { color: THEME.colors.accent5 }, line: { width: 0 }, objectName: "arrow" });
  }
});
s.addText("Reverse that arrow and you get a different system", {
  x: M, y: 3.6, w: W - 2 * M, h: 0.45, fontSize: 18, bold: true, color: THEME.colors.accent4, isTextBox: true,
});
bullets(s, [
  "Patient data into a model, asking \"is this safe?\", answers confidently whether or not it is right",
  "No citation, so a pharmacist has nothing to check",
  "Severity would be invented rather than read from a source",
  /* The fourth bullet here used to be "turn the AI off and everything still
     works", which is slide 7's closing line word for word. Saying it twice
     does not make it twice as true; it just spends the audience's attention
     on something they are about to hear again. */
], { y: 4.15, h: 2.1, fontSize: 15 });
s.addNotes(`[0:50-1:30] VICTORY

"The whole design is one rule about ordering.

Authoritative data decides whether something is dangerous. A deterministic
engine evaluates it. Only then, and only to rephrase a finding that already
exists, does a language model run.

That ordering is why every warning in this system can name its source. The
severity on the screen is the severity DDInter recorded. We never infer it.
If you remember one thing from this talk, remember the direction of that
arrow, because everything else follows from it."

Do not rush. This slide is the thesis of the project.`);



// 12 — demo divider
// requirements and the data model  (VICTORY - rubric criterion 2)
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "The design" });
s.addText("What it had to do, and what it is made of", { placeholder: "title" });
who(s, "Victory", false);

s.addText("71 requirements, every one traced to a test", { x: M, y: 1.4, w: 5.9, h: 0.35,
  fontSize: 15, bold: true, color: THEME.colors.dk2, isTextBox: true, margin: 0 });

/* The counts used to be five rows of their own. They are arithmetic, and
   arithmetic is not a requirement — a marker scoring this criterion wants to
   see what the requirements SAY. One strip for the shape of the spec, then
   the eight that actually carry the system, each with its identifier so it
   can be looked up in REQUIREMENTS.md. */
s.addText(
  [
    { text: "5", options: { bold: true, color: THEME.colors.accent1 } },
    { text: " business  ", options: {} },
    { text: "10", options: { bold: true, color: THEME.colors.accent1 } },
    { text: " user  ", options: {} },
    { text: "37", options: { bold: true, color: THEME.colors.accent1 } },
    { text: " functional  ", options: {} },
    { text: "11", options: { bold: true, color: THEME.colors.accent1 } },
    { text: " non-functional  ", options: {} },
    { text: "5", options: { bold: true, color: THEME.colors.accent1 } },
    { text: " AI  ", options: {} },
    { text: "3", options: { bold: true, color: THEME.colors.accent1 } },
    { text: " boundary", options: {} },
  ],
  { x: M, y: 1.78, w: 5.9, h: 0.3, fontSize: 11, color: THEME.colors.dk1,
    isTextBox: true, margin: 0 });

const keyReqs = [
  ["FR-09", "Interacting drugs are matched by RXCUI; names are a fallback only", true],
  ["FR-11", "Severity is derived from the source dataset, never inferred", true],
  ["FR-13", "openFDA is polled on a schedule, with no user present", true],
  ["FR-14", "A recall is CONFIRMED only on an exact product match, else POSSIBLE", true],
  ["NFR-03", "No patient identifier is ever sent to a third-party AI service", false],
  ["NFR-05", "Failure of an external service degrades function, never prevents it", false],
  ["NFR-07", "Safety evaluation completes within one second — measured at 7 ms", false],
  ["NFR-08", "18px minimum text, 44px targets, colour never the only signal", false],
];
keyReqs.forEach(([id, text, isFR], i) => {
  const y = 2.22 + i * 0.45;
  s.addText(id, { x: M, y, w: 0.82, h: 0.3, fontSize: 10.5, bold: true,
    align: "right", color: isFR ? THEME.colors.accent1 : THEME.colors.accent6,
    isTextBox: true, margin: 0 });
  s.addText(text, { x: M + 0.95, y, w: 4.95, h: 0.3, fontSize: 11.5,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});
s.addText("Full specification, with the verifying test named against every one, in REQUIREMENTS.md",
  { x: M, y: 5.80, w: 5.9, h: 0.3, fontSize: 10.5, italic: true,
    color: THEME.colors.accent5, isTextBox: true, margin: 0 });

/* The data model, drawn rather than described. Six entities is the whole
   schema: a class diagram at this scale is readable from the back of a
   room, and a full one would not be. */
s.addText("The domain model", { x: 7.1, y: 1.4, w: 5.5, h: 0.35, fontSize: 15, bold: true,
  color: THEME.colors.dk2, isTextBox: true, margin: 0 });

const ents = [
  ["User",          7.1,  1.85, "PATIENT | CAREGIVER | ADMIN"],
  ["ConsentGrant", 10.3,  1.85, "PENDING / ACTIVE / REVOKED"],
  ["Medication",    7.1,  2.95, "name_entered + rxcui + ndc"],
  ["DoseEvent",    10.3,  2.95, "SCHEDULED / TAKEN / MISSED"],
  ["SafetyFinding", 7.1,  4.05, "severity, source, source_version"],
  ["AuditEvent",   10.3,  4.05, "append-only; patient_id nullable"],
];
ents.forEach(([name, x, y, note]) => {
  card(s, { x, y, w: 2.9, h: 0.92, fill: THEME.colors.lt2, line: THEME.colors.accent1 });
  s.addText(name, { x: x + 0.15, y: y + 0.08, w: 2.6, h: 0.3, fontSize: 13, bold: true,
    color: THEME.colors.dk2, isTextBox: true, margin: 0 });
  s.addText(note, { x: x + 0.15, y: y + 0.38, w: 2.6, h: 0.45, fontSize: 9.5,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});
[[8.55, 2.77, 0.0, 0.18], [11.75, 2.77, 0.0, 0.18],
 [8.55, 3.87, 0.0, 0.18], [11.75, 3.87, 0.0, 0.18]].forEach(([x, y, w, h]) => {
  s.addShape(pres.ShapeType.line, { x, y, w, h,
    line: { color: THEME.colors.accent5, width: 1.25, endArrowType: "triangle" },
    objectName: "rel" });
});
s.addText("Full class, sequence and ER diagrams in DESIGN.md",
  { x: 7.1, y: 5.1, w: 5.5, h: 0.3, fontSize: 11, italic: true,
    color: THEME.colors.accent5, isTextBox: true, margin: 0 });

card(s, { x: M, y: 6.15, w: W - 2 * M, h: 0.82, fill: THEME.colors.lt2,
  line: THEME.colors.accent1 });
s.addText("Every functional requirement names the test that proves it - so \u201cwe built it\u201d is a command you can run, not a claim",
  { x: M + 0.35, y: 6.34, w: W - 2 * M - 0.7, h: 0.45, fontSize: 14, bold: true,
    align: "center", color: THEME.colors.dk2, isTextBox: true, margin: 0 });
s.addNotes(`[1:30-2:10] VICTORY

"Seventy-one requirements, layered - business, user, functional,
non-functional, five that exist only to constrain the AI, and three
boundary constraints.

Rather than read you the count, here are the eight that carry the system.
Four functional. Interacting drugs are matched by identifier, with names as
a fallback only - that is FR-09, and it is the requirement the bug on slide
7 created. Severity is derived from the dataset and never inferred. openFDA
is polled on a schedule with nobody present, which is what makes the word
continuous honest. And a recall is confirmed only on an exact product match.

Four non-functional. No patient identifier ever reaches a third-party AI
service. An external service failing has to degrade the system, never stop
it. Safety evaluation had to finish within a second - it runs in seven
milliseconds. And the accessibility floor: eighteen pixel text, forty-four
pixel targets, colour never the only signal.

Every functional requirement names the test that proves it, so when we say
we built something that is a command you can run, not a claim you have to
take on trust.

On the right is the domain model - six entities, which is the whole schema.
The full class, sequence and ER diagrams are in the design document, and
slide 20 is the recall sequence if anyone wants to see one."`);

// the code  (VICTORY - how the engine is actually written)
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "The design" });
s.addText("Two functions carry the whole argument", { placeholder: "title" });
who(s, "Victory", false);
s.addText(
  "Both are short on purpose. The safety-critical parts of this system are small enough to read in a meeting.",
  { x: M, y: 1.42, w: W - 2 * M, h: 0.4, fontSize: 15, color: THEME.colors.dk1, isTextBox: true }
);

/* Real code, copied from the repository rather than retyped for the slide.
   Monospace, 11pt: large enough to read from the back of a classroom, which
   is the only size test that matters here. Anything longer than about ten
   lines stops being readable and becomes a texture. */
const snippets = [
  [M, "severity is read, never inferred",
   "app/services/interactions/ddinter.py",
   'LEVEL_TO_SEVERITY = {\n    "major":    Severity.SEVERE,\n    "moderate": Severity.MODERATE,\n    "minor":    Severity.MILD,\n    "unknown":  Severity.MILD,\n}',
   "DDInter grades the pair. We translate, we never decide. \u201cUnknown\u201d maps to MILD so it can never escalate to a caregiver on its own."],
  [6.95, "identifiers first, names only as a fallback",
   "same file, find_interactions()",
   'if len(ids) >= 2:          # the reliable path\n    match_on(drug_a_rxcui, drug_b_rxcui)\n\nif len(keys) >= 2:         # fallback, never alone\n    match_on(drug_a_key, drug_b_key)',
   "Both paths run. Name matching alone misses 25% of real interactions, because DDInter calls aspirin acetylsalicylic acid."],
];

snippets.forEach(([x, label, file, code, note]) => {
  s.addText(label, { x, y: 1.95, w: 5.6, h: 0.3, fontSize: 13, bold: true,
    color: THEME.colors.accent1, isTextBox: true, margin: 0 });
  s.addText(file, { x, y: 2.25, w: 5.6, h: 0.25, fontSize: 10, italic: true,
    color: THEME.colors.accent5, isTextBox: true, margin: 0 });
  card(s, { x, y: 2.55, w: 5.6, h: 1.95, fill: "0E2A3C", line: "1F4357" });
  s.addText(code, { x: x + 0.2, y: 2.7, w: 5.2, h: 1.7, fontSize: 11,
    fontFace: "Consolas", color: "DCEAF2", isTextBox: true, margin: 0,
    lineSpacingMultiple: 1.1 });
  s.addText(note, { x, y: 4.62, w: 5.6, h: 0.8, fontSize: 12.5,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});

card(s, { x: M, y: 5.6, w: W - 2 * M, h: 1.0, fill: THEME.colors.lt2,
  line: THEME.colors.accent1 });
s.addText("The dataset sits behind a Protocol, so swapping it never touches the engine",
  { x: M + 0.35, y: 5.75, w: W - 2 * M - 0.7, h: 0.35, fontSize: 15, bold: true,
    color: THEME.colors.dk2, isTextBox: true, margin: 0 });
s.addText(
  "InteractionSource declares four things the engine may use. Anything implementing them is a valid source - which is what makes a licence problem a risk rather than a blocker.",
  { x: M + 0.35, y: 6.1, w: W - 2 * M - 0.7, h: 0.4, fontSize: 12.5,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 }
);
s.addNotes(`[2:10-2:45] VICTORY

"I want to show you two functions, because between them they are the whole
argument.

On the left, severity. DDInter grades every pair - major, moderate, minor.
We translate that into our own enum and nothing else. We never decide how
serious something is; we read it. And notice 'unknown' maps to mild, not to
moderate - the interaction is documented but its seriousness is not
established, so it can never escalate to a caregiver on its own. Guessing
upward there would be inventing a warning.

On the right, matching. Both paths run: identifiers first, names as a
fallback. Name matching alone misses a quarter of real interactions,
because the dataset calls aspirin acetylsalicylic acid. That is the bug
Chima will tell you about in two minutes, and this is the line that fixes
it.

And underneath, the dataset sits behind a Protocol - four things the engine
is allowed to use. Any class implementing them is a valid source. Our
instructor asked what happens if DDInter's licence turns out unusable, and
that interface is the answer: it makes it a risk rather than a blocker."

If asked why so little code: the safety-critical parts are small on purpose.
Small enough to read in a meeting is small enough to be reviewed.`);

pres.addSection({ title: "Live demonstration" });
/* On the SECTION master rather than CONTENT_DARK until now, which put the
   title at y=3.0 - directly under the screenshot. Moved so the layout is
   ours to control, because this slide has to hold two of them. */
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Live demonstration" });
s.addText("Two accounts, one database", { placeholder: "title" });
who(s, "All three", true);

/* Both screens, side by side. This slide is on display while the presenter
   switches windows - the one moment in the talk with nothing to look at -
   and it makes the consent argument before a word is said: the audience can
   count the findings on the left and the findings on the right. */
const screens = [
  [M, "img/patient-findings.jpg", "MARIA, the patient", "Ten findings. Everything her medications raised."],
  [6.95, "img/caregiver-view.jpg", "ELENA, her daughter", "Three. Serious only, and the screen says so."],
];
screens.forEach(([x, img, label, sub]) => {
  s.addText(label, { x, y: 1.42, w: 5.6, h: 0.3, fontSize: 13, bold: true,
    charSpacing: 1, color: THEME.colors.accent2, isTextBox: true, margin: 0 });
  s.addText(sub, { x, y: 1.72, w: 5.6, h: 0.3, fontSize: 12,
    color: "C8DDE8", isTextBox: true, margin: 0 });
  s.addImage({ path: __dirname + "/" + img, x, y: 2.08, w: 5.6, h: 3.70 });
});

card(s, { x: M, y: 6.0, w: W - 2 * M, h: 0.95, fill: "0E4463", line: THEME.colors.accent3 });
s.addText("Severity decides what crosses the boundary - and the server decides, on every request",
  { x: M + 0.35, y: 6.12, w: W - 2 * M - 0.7, h: 0.35, fontSize: 15, bold: true,
    color: THEME.colors.accent3, isTextBox: true, margin: 0 });
s.addText(
  "Not a filter in the browser. Ten warnings of equal weight is the same as no warnings - so a caregiver is shown 70% less, and told that is what she is seeing.",
  { x: M + 0.35, y: 6.48, w: W - 2 * M - 0.7, h: 0.35, fontSize: 12.5,
    color: "E8F2F7", isTextBox: true, margin: 0 }
);
s.addNotes(`[2:45-4:55 | 2 min 10] ALL THREE

VICTORY   B1 Maria's list (15s). Five medications, two prescribers, every one
          with a green badge: resolved to an RxNorm identifier, not the
          string she typed.

VICTORY   B2 What it found (35s). START THE RECALL COMMAND FIRST so it runs
          while you talk. Three serious interactions, all rated Major. Point
          at the source line. Then: the card title says Acetylsalicylic acid,
          the line below says Aspirin. Same drug, and getting that wrong is
          the bug on slide 7.
          HAND OVER: "Pacifique built the screen she uses every day."

PACIFIQUE B3 Daily check-in (15s). Tap I took it, read the figure before and
          after. Deliberate skips are counted separately from missed.
          CUT THIS BEAT FIRST if the clock is against you - slide 11 makes
          the same point in words.

PACIFIQUE B4 Live FDA recall (35s). The command Victory started should have
          returned. Real openFDA, right now. One finding says affects her:
          Cardinal Health D-0435-2021, a real recall. One says may affect,
          check the label. 45 of 100 recalls carry no usable identifier.
          HAND OVER: "Chima will show you what her daughter can see."

CHIMA     B5 Caregiver view (15s). Maria has ten findings, Elena sees three,
          and the screen says so in words. The server decides, on every
          request.

CHIMA     B6 Revoke and the audit log (15s). Takes effect on her NEXT
          request, not at session expiry. The grant is kept, not deleted.
          Then the psql query: invitation, acceptance, every read, the
          revocation.
          NO HANDOVER: slide 7, the bug, is yours. Walk straight into it.

If a beat fails: one sentence, move on. Never debug live. Hidden slides 18
and 19 are this demo as screenshots - type the number, press Enter.`);



// 6 — the defining bug
pres.addSection({ title: "What we found" });
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "What we found" });
s.addText("The bug that defined the project", { placeholder: "title" });
who(s, "Chima", true);
s.addText(
  "Warfarin + aspirin is a textbook major interaction. Our safety check returned nothing.",
  { x: M, y: 1.5, w: W - 2 * M, h: 0.5, fontSize: 18, color: "C8DDE8", isTextBox: true }
);
card(s, { x: M, y: 2.25, w: 5.8, h: 1.5, fill: "14496D", line: "2E6286" });
s.addText("What the patient types", { x: M + 0.25, y: 2.42, w: 5.3, h: 0.35, fontSize: 12,
  color: "9FD9D2", isTextBox: true, margin: 0 });
s.addText("Aspirin", { x: M + 0.25, y: 2.8, w: 5.3, h: 0.6, fontSize: 26, bold: true,
  color: "FFFFFF", isTextBox: true, margin: 0 });
card(s, { x: 6.9, y: 2.25, w: 5.7, h: 1.5, fill: "14496D", line: "2E6286" });
s.addText("What the dataset calls it", { x: 7.15, y: 2.42, w: 5.2, h: 0.35, fontSize: 12,
  color: "9FD9D2", isTextBox: true, margin: 0 });
s.addText("Acetylsalicylic acid", { x: 7.15, y: 2.8, w: 5.2, h: 0.6, fontSize: 26, bold: true,
  color: THEME.colors.accent3, isTextBox: true, margin: 0 });
card(s, { x: M, y: 4.0, w: 7.2, h: 2.6, fill: "5A1F28", line: THEME.colors.accent4 });
s.addText("No error. No warning. No exception.", { x: M + 0.3, y: 4.25, w: 6.6, h: 0.5,
  fontSize: 22, bold: true, color: "FFD9DE", isTextBox: true, margin: 0 });
s.addText(
  "A safety check that quietly finds zero looks exactly like good news. That is the failure mode that matters here - and it is why every medication is resolved to an RXCUI and matched by identifier, not by name.",
  { x: M + 0.3, y: 4.85, w: 6.6, h: 1.5, fontSize: 15, color: "F6DDE1", isTextBox: true, margin: 0 }
);
/* The fix, in the product. One card carries both names at once: the title
   is what DDInter calls the drug, the line underneath is what Maria typed.
   Saying it is one thing; the audience reading both on the same card is
   another. */
s.addImage({ path: __dirname + "/img/bug-two-names.png",
  x: 8.40, y: 4.00, w: 4.00, h: 2.88 });   // 1.388
s.addText("Today, in the running app", { x: 8.40, y: 6.92, w: 4.00, h: 0.28,
  fontSize: 11, italic: true, align: "center", color: "9FD9D2", isTextBox: true, margin: 0 });
s.addNotes(`[4:55-5:40] CHIMA

"I want to show you the bug, because it taught us more than the features did.

Early on, aspirin and warfarin - a pair DDInter grades Major, a serious
bleeding interaction - returned nothing. No error. The safety check quietly
found zero.

The dataset does not call it aspirin. It calls it acetylsalicylic acid. We
were matching on names, and the two sources name the same drug differently.

A crash would have been better. A crash tells the patient something is wrong
and sends her to a pharmacist. A green screen that says no safety concerns
found tells her she is fine, and she stops looking."

The strongest moment in the talk. Slow down.

Keep going - slide 8, the measurement, is yours too.`);

// 7 — measured: 25%
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "What we found" });
s.addText("So we measured what name matching misses", { placeholder: "title" });
who(s, "Chima", false);
s.addText(
  "15-medication panel. Same drugs, same dataset, same code path. The only variable is whether identifiers are available.",
  { x: M, y: 1.4, w: W - 2 * M, h: 0.5, fontSize: 15, color: THEME.colors.accent5, isTextBox: true }
);
s.addChart(
  pres.ChartType.bar,
  [{ name: "Interactions found", labels: ["Name matching only", "Matched by RXCUI"], values: [63, 84] }],
  {
    x: M, y: 2.1, w: 6.6, h: 3.5, barDir: "col",
    chartColors: [THEME.colors.accent5, THEME.colors.accent1],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 15,
    dataLabelColor: THEME.colors.dk1, dataLabelFontFace: "+mn-lt",
    showLegend: false, showTitle: false,
    catAxisLabelColor: THEME.colors.dk1, catAxisLabelFontSize: 13, catAxisLabelFontFace: "+mn-lt",
    valAxisLabelColor: THEME.colors.accent5, valAxisLabelFontSize: 11, valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "E3EBEF", size: 1 }, catGridLine: { style: "none" },
    valAxisMaxVal: 90,
  }
);
stat(s, { x: 7.6, y: 2.2, w: 2.5, value: "25%", label: "of real interactions missed\nby name matching alone", color: THEME.colors.accent4 });
stat(s, { x: 10.2, y: 2.2, w: 2.5, value: "2", label: "of those rated SEVERE", color: THEME.colors.accent4 });
card(s, { x: 7.6, y: 4.1, w: 5.1, h: 1.5 });
s.addText("Missed by name alone", { x: 7.82, y: 4.25, w: 4.7, h: 0.35, fontSize: 13, bold: true,
  color: THEME.colors.dk2, isTextBox: true, margin: 0 });
s.addText(
  "Acetylsalicylic acid + Warfarin  (Major)\nAcetylsalicylic acid + Ibuprofen  (Major)\nAcetaminophen + Warfarin  (Moderate)",
  { x: 7.82, y: 4.62, w: 4.7, h: 0.9, fontSize: 12, color: THEME.colors.dk1, isTextBox: true, margin: 0 }
);
s.addNotes(`[5:40-6:20] CHIMA

"So we stopped guessing and measured it. Across a fifteen-medication panel,
name matching alone finds 63 of the 84 interactions the dataset actually
holds for that patient. It misses 25 percent, including two rated severe.
That is why everything is matched by RxNorm identifier instead of name.

Two more numbers. 45 of 100 FDA recalls carry no usable product identifier,
which is why a recall is either affects you, or may affect you - check the
label, and never a guess. And severity routing cuts what reaches a caregiver
by 70 percent: ten findings down to three.

What this does not prove: the panel was chosen by us, not sampled, and we
measure one dataset's internal consistency, not completeness."

Say that last sentence. A marker who finds a limit you did not name stops
trusting the numbers you did.`);

// testing and CI  (CHIMA - rubric criterion 4)
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "What we found" });
s.addText("How we know it works", { placeholder: "title" });
who(s, "Chima", true);

[["201", "automated tests"], ["17", "test files"], ["4", "testing levels"],
 ["every push", "runs all of it in CI"]].forEach(([v, l], i) => {
  const x = M + i * 3.12;
  card(s, { x, y: 1.4, w: 2.9, h: 1.15, fill: "14496D", line: "2E6286" });
  s.addText(v, { x: x + 0.15, y: 1.52, w: 2.6, h: 0.5, fontSize: 24, bold: true,
    color: THEME.colors.accent2, isTextBox: true, margin: 0 });
  s.addText(l, { x: x + 0.15, y: 2.02, w: 2.6, h: 0.4, fontSize: 11,
    color: "CFE3EE", isTextBox: true, margin: 0 });
});

s.addText("Unit  \u00b7  Integration against real PostgreSQL  \u00b7  System through the HTTP API  \u00b7  Acceptance by rehearsed demonstration",
  { x: M, y: 2.68, w: W - 2 * M, h: 0.3, fontSize: 12.5, color: "C8DDE8",
    isTextBox: true, margin: 0 });

/* One case, in full. A table of fifteen is unreadable at four metres; one
   case shown properly is the evidence, and the report has the rest. */
card(s, { x: M, y: 3.1, w: 7.3, h: 2.35, fill: "0E2A3C", line: "1F4357" });
s.addText("test_rxcui_matching_finds_what_names_would_miss", { x: M + 0.25, y: 3.22,
  w: 6.8, h: 0.3, fontSize: 12, bold: true, fontFace: "Consolas",
  color: THEME.colors.accent2, isTextBox: true, margin: 0 });
[["Input", "aspirin + warfarin, no identifiers"],
 ["Expected", "nothing found - the defect, pinned"],
 ["Actual", "[]   \u2713"],
 ["Then", "the same pair with RXCUI 1191 + 11289"],
 ["Actual", "1 hit, severity SEVERE   \u2713"]].forEach(([k, v], i) => {
  const y = 3.6 + i * 0.35;
  s.addText(k, { x: M + 0.25, y, w: 1.1, h: 0.3, fontSize: 11, bold: true,
    color: "7FA3B8", isTextBox: true, margin: 0 });
  s.addText(v, { x: M + 1.4, y, w: 5.6, h: 0.3, fontSize: 11,
    fontFace: "Consolas", color: "DCEAF2", isTextBox: true, margin: 0 });
});

card(s, { x: 8.3, y: 3.1, w: 4.3, h: 2.35, fill: "14496D", line: "2E6286" });
s.addText("When the model is wrong", { x: 8.55, y: 3.22, w: 3.8, h: 0.3, fontSize: 13,
  bold: true, color: "FFFFFF", isTextBox: true, margin: 0 });
s.addText(
  "Three failures, all tested, all ending in a complete finding:\n\n\u2022  it gives advice  \u2192  discarded\n\u2022  it is not configured  \u2192  disabled\n\u2022  its answer is cut off  \u2192  truncated\n\nNone of them blanks the screen.",
  { x: 8.55, y: 3.6, w: 3.8, h: 1.7, fontSize: 11.5, color: "CFE3EE",
    isTextBox: true, margin: 0 });

card(s, { x: M, y: 5.65, w: W - 2 * M, h: 1.05, fill: "5A1F28", line: THEME.colors.accent4 });
s.addText("CI found defects our review had not", { x: M + 0.35, y: 5.8, w: 11.2, h: 0.35,
  fontSize: 15, bold: true, color: "FFD9DE", isTextBox: true, margin: 0 });
s.addText(
  "Tests built the schema one way and the application another, and the two disagreed for weeks with no symptom. A clean install imported the dataset but never resolved it, and reported six findings instead of ten without an error.",
  { x: M + 0.35, y: 6.16, w: 11.2, h: 0.45, fontSize: 12, color: "F6DDE1",
    isTextBox: true, margin: 0 });
s.addNotes(`[6:20-7:00] CHIMA

"Two hundred and one automated tests across four levels: unit, integration
against a real PostgreSQL instance, system tests through the HTTP API, and
acceptance by rehearsing the demonstration you just saw. All of it runs on
every push.

One case in full, on the left. Aspirin and warfarin with no identifiers:
the expected result is nothing found. That test asserts a failure on
purpose - it pins the defect I described on slide 7 so it cannot come back
quietly. Give it the identifiers and the same call returns one hit, rated
severe.

On the right, the AI. Three ways the model can fail and all three are
tested: it gives advice and we discard it, it is not configured at all, or
its answer gets cut off. Every one of them ends with a complete, readable
finding. None of them blanks the screen.

And at the bottom, the honest part: continuous integration found defects our
own review had not. Our tests built the database one way and the application
built it another, and the two disagreed for weeks with no symptom at all."`);

// consent and the audit log  (CHIMA - his own code)
pres.addSection({ title: "How it is built" });
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "How it is built" });
s.addText("Consent is a switch only the patient holds", { placeholder: "title" });
who(s, "Chima", true);
s.addText(
  "A caregiver can accept an invitation. A caregiver can never create one.",
  { x: M, y: 1.5, w: W - 2 * M, h: 0.45, fontSize: 18, color: "C8DDE8", isTextBox: true }
);
const consent = [
  ["Checked every request",
   "Not once at login. Revoking takes effect on her caregiver's next call, not when a session happens to expire."],
  ["Nothing is deleted",
   "A revoked grant is kept, greyed out, with the time it ended. In a health system that history is the accountability."],
  ["Refusals are logged too",
   "And recorded with the patient id left NULL, so the log itself cannot be used to find out who exists."],
];
consent.forEach(([t, d], i) => {
  const x = M + i * 4.05;
  card(s, { x, y: 2.15, w: 3.8, h: 2.5, fill: "14496D", line: "2E6286" });
  s.addText(t, { x: x + 0.3, y: 2.4, w: 3.2, h: 0.5, fontSize: 15, bold: true,
    color: "FFFFFF", isTextBox: true, margin: 0 });
  s.addText(d, { x: x + 0.3, y: 2.95, w: 3.2, h: 1.5, fontSize: 12,
    color: "CFE3EE", isTextBox: true, margin: 0 });
});
card(s, { x: M, y: 4.95, w: W - 2 * M, h: 1.45, fill: "0E4463", line: THEME.colors.accent3 });
s.addText("The audit row commits in the same transaction as the action it describes",
  { x: M + 0.35, y: 5.15, w: W - 2 * M - 0.7, h: 0.4, fontSize: 17, bold: true,
    color: THEME.colors.accent3, isTextBox: true, margin: 0 });
s.addText(
  "So a rolled-back action leaves no record, and a recorded action cannot be rolled back. The application cannot update or delete a row in this table - we know who saw what, and when.",
  { x: M + 0.35, y: 5.6, w: W - 2 * M - 0.7, h: 0.7, fontSize: 14,
    color: "E8F2F7", isTextBox: true, margin: 0 }
);
s.addNotes(`[7:00-7:35] CHIMA

"Maria invites her daughter. Elena can accept that invitation - she can
never create one. Only the patient grants access, and only the patient and
the caregiver can end it.

Three things worth knowing about how that is enforced.

It is re-checked on every single request, not once at login. So when Maria
revokes, it takes effect on Elena's next call, not whenever her session
happens to expire.

Nothing is deleted. The revoked grant stays, greyed out, with the time it
ended - because in a health system, who had access and when is the
accountability.

And refused reads are logged as well as successful ones, with the patient id
left NULL, so the log cannot be used to work out who exists.

The audit row for a write commits in the same transaction as the action it
describes. A rolled-back action leaves no record, and a recorded action
cannot be rolled back."

HAND OVER: "Pacifique will show you who all of this was built for."`);

// the interface  (PACIFIQUE - his own code)
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "How it is built" });
s.addText("Designed for someone who is seventy-two", { placeholder: "title" });
who(s, "Pacifique", false);
s.addText(
  "Accessibility here is not a checklist item at the end. It decided the type scale, the colours and the wording.",
  { x: M, y: 1.45, w: W - 2 * M, h: 0.45, fontSize: 17, color: THEME.colors.dk1, isTextBox: true }
);
/* Short on the slide, long in the notes. These are read at four metres by
   people who are also listening to Pacifique speak - the detail belongs in
   his mouth, not on the wall behind him. */
const ui = [
  ["18px body text",
   "Not the usual 16. Every text and background pair meets WCAG AA contrast, with the ratio written into the tokens file."],
  ["44px touch targets",
   "What a hand with reduced dexterity can hit reliably. Treated as a floor, not a target."],
  ["Colour is never alone",
   "Every severity chip states its level in words too. A card that only means danger because it is red means nothing to someone who cannot see red."],
];
ui.forEach(([t, d], i) => {
  const x = M + i * 4.05;
  card(s, { x, y: 2.1, w: 3.8, h: 2.75 });
  s.addText(t, { x: x + 0.3, y: 2.35, w: 3.2, h: 0.5, fontSize: 15, bold: true,
    color: THEME.colors.dk2, isTextBox: true, margin: 0 });
  s.addText(d, { x: x + 0.3, y: 2.88, w: 3.2, h: 1.8, fontSize: 11.5,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});
card(s, { x: M, y: 5.1, w: W - 2 * M, h: 1.35, fill: THEME.colors.lt2,
  line: THEME.colors.accent1 });
s.addText("The hardest part was the words, not the pixels",
  { x: M + 0.35, y: 5.28, w: W - 2 * M - 0.7, h: 0.4, fontSize: 17, bold: true,
    color: THEME.colors.dk2, isTextBox: true, margin: 0 });
s.addText(
  "A dose she did not take says \u201cMissed\u201d, not \u201cnon-adherent\u201d. And a failed request says so - because a blank screen on a safety app reads as nothing is wrong.",
  { x: M + 0.35, y: 5.68, w: W - 2 * M - 0.7, h: 0.65, fontSize: 13,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 }
);
s.addNotes(`[7:35-8:05] PACIFIQUE

"I built the screen Maria actually touches, and the constraint that shaped
it is that she is seventy-two.

The body text is 18 pixels, not the usual 16. Touch targets are at least 44,
which is what a hand with reduced dexterity can hit reliably - I treated
that as a floor rather than a target. And colour is never the only signal:
every severity chip says its level in words as well, because a card that
only means danger because it is red means nothing to someone who cannot
see red.

But the hardest part was the words, not the pixels. A dose she did not take
says Missed - not non-adherent. And when a request fails, the screen says we
could not load your information, because a blank screen on a safety app
reads as nothing is wrong, and that is the one thing it must never imply
when it does not actually know."

Stay on - the AI slide is yours too.`);

// 11 — AI boundary
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "How it is built" });
s.addText("Where the AI is, and where it is not", { placeholder: "title" });
who(s, "Pacifique", true);
const guards = [
  ["It never judges", "Severity comes from the dataset. The prompt asks for a rewrite, not an assessment."],
  ["It never sees a patient", "Drug names and source text only. No name, age, email, id or medication list - there is no payload to leak."],
  ["Every response is checked", "11 forbidden patterns catch any instruction to stop or change a medication. A failing response is discarded, not shown."],
];
guards.forEach(([t, d], i) => {
  const x = M + i * 4.05;
  card(s, { x, y: 1.75, w: 3.8, h: 2.9, fill: "14496D", line: "2E6286" });
  s.addShape(pres.ShapeType.ellipse, { x: x + 0.3, y: 2.0, w: 0.55, h: 0.55,
    fill: { color: THEME.colors.accent2 }, line: { width: 0 }, objectName: "guard-dot" });
  s.addText(String(i + 1), { x: x + 0.3, y: 2.07, w: 0.55, h: 0.4, fontSize: 16, bold: true,
    align: "center", color: "0B3B5C", isTextBox: true, margin: 0 });
  s.addText(t, { x: x + 0.3, y: 2.7, w: 3.2, h: 0.5, fontSize: 15, bold: true,
    color: "FFFFFF", isTextBox: true, margin: 0 });
  s.addText(d, { x: x + 0.3, y: 3.2, w: 3.2, h: 1.3, fontSize: 12,
    color: "CFE3EE", isTextBox: true, margin: 0 });
});
s.addText(
  "Turn the AI off completely and every finding still works. The AI makes SafeMed easier to understand. It is never what makes it correct.",
  { x: M, y: 4.95, w: 7.6, h: 1.1, fontSize: 17, bold: true, color: THEME.colors.accent3, isTextBox: true }
);
/* What the boundary looks like on screen: the finding's own text, then the
   model's rewrite underneath it, labelled. The picture makes the point the
   three rules argue - the AI is an addition, never a replacement. */
/* The caption goes in the band between the cards (which end at 4.65) and
   the image, and the image starts below it. Two earlier positions were both
   wrong: at 4.40 the caption sat inside the third card, and at 4.78 it sat
   on top of the screenshot. The image is also kept clear of x=11.85 / y=7.00,
   where the slide-number placeholder is. */
s.addText("The model's words sit under the source's, never instead of them",
  { x: 8.60, y: 4.70, w: 4.0, h: 0.26, fontSize: 9, italic: true,
    align: "center", color: "9FD9D2", isTextBox: true, margin: 0 });
s.addImage({ path: __dirname + "/img/ai-panel.png",
  x: 8.60, y: 5.02, w: 3.06, h: 1.90 });   // 1.613
s.addNotes(`[8:05-8:40] PACIFIQUE

"There is a language model in this system, and the interesting part is what
it is not allowed to do.

It never decides whether something is dangerous - that comes from the
dataset, deterministically, before any model runs. It never receives patient
data: it gets drug names and the finding's own text. No name, no identifier,
no age, no medication list. And every response is checked against eleven
forbidden patterns and thrown away if it tells someone to stop or change a
medication.

That is not theoretical. On the recall findings the model wrote do not stop
taking your medication - good advice - and our filter refused it anyway,
because it matches a phrase we will not let through. We kept the false
positive. A rejected explanation costs us nicer wording. An accepted one
that told her to stop a medication costs something we are not willing to
risk.

Turn the AI off completely and every finding here still works. It makes
SafeMed easier to understand. It is never what makes it correct." `);


// project management  (PACIFIQUE - rubric criterion 5)
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "How it is built" });
s.addText("How the three of us worked", { placeholder: "title" });
who(s, "Pacifique", false);

[["84", "commits"], ["12", "issues, all closed"], ["4", "pull requests"],
 ["5 weeks", "30 Oct to 1 Dec"]].forEach(([v, l], i) => {
  const x = M + i * 3.12;
  card(s, { x, y: 1.4, w: 2.9, h: 1.1 });
  s.addText(v, { x: x + 0.15, y: 1.52, w: 2.6, h: 0.45, fontSize: 23, bold: true,
    color: THEME.colors.accent1, isTextBox: true, margin: 0 });
  s.addText(l, { x: x + 0.15, y: 1.98, w: 2.6, h: 0.35, fontSize: 11,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});

s.addText("Tracked as GitHub issues against milestones, one branch per feature, reviewed on a pull request before merge.",
  { x: M, y: 2.62, w: W - 2 * M, h: 0.3, fontSize: 12.5, color: THEME.colors.dk1,
    isTextBox: true, margin: 0 });

const people = [
  ["Victory Orobosa", "Project lead, full-stack",
   "Safety engine, interaction matching, recall monitoring, background workers, the AI layer and its guardrails, CI, evaluation, documentation."],
  ["Chima Onochie", "Security and access control",
   "Authentication and JWT, consent grants, caregiver views, role-based access, and the append-only audit log."],
  ["Pacifique Mugisha", "Interface and integration",
   "Account pages, accessibility, the welcome flow, the API client, and resolving the integration conflict below."],
];
people.forEach(([n, role, what], i) => {
  const y = 3.1 + i * 1.08;
  s.addText(n, { x: M, y, w: 3.0, h: 0.3, fontSize: 13.5, bold: true,
    color: THEME.colors.dk2, isTextBox: true, margin: 0 });
  s.addText(role, { x: M, y: y + 0.28, w: 3.0, h: 0.3, fontSize: 11, italic: true,
    color: THEME.colors.accent1, isTextBox: true, margin: 0 });
  s.addText(what, { x: M + 3.2, y, w: 8.7, h: 0.75, fontSize: 12,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});

/* h=0.75 put the bottom edge at 7.05, under the slide-number placeholder. */
card(s, { x: M, y: 6.3, w: W - 2 * M, h: 0.68, fill: "FBF4E6", line: THEME.colors.accent3 });
s.addText("Our worst day: two of us built the same API client, the same afternoon, because neither pulled first. Four hours lost, and file ownership agreed afterwards.",
  { x: M + 0.35, y: 6.48, w: W - 2 * M - 0.7, h: 0.4, fontSize: 13, bold: true,
    align: "center", color: THEME.colors.dk2, isTextBox: true, margin: 0 });
s.addNotes(`[8:40-9:15] PACIFIQUE

"Eighty-four commits over five weeks, twelve issues and all of them closed,
four pull requests. Work was tracked as GitHub issues against milestones,
one branch per feature, and reviewed on a pull request before merging.

Victory led and wrote most of it: the safety engine, the matching, the
recall monitoring, the background workers, the AI layer, CI.

Chima owned security: authentication, consent, the caregiver views, the role
checks and the audit log.

I built the interface and the API client.

And the line at the bottom is our worst day. Two of us wrote the same API
client on the same afternoon because neither of us pulled before starting.
It cost about four hours. What we changed afterwards was agreeing file
ownership, and it did not happen again - it is written up in section 9.3 of
the report rather than left out of it."`);

// 16 — limitations and future work
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "How it is built" });
s.addText("What we did not build, and what comes next", { placeholder: "title" });
who(s, "Pacifique", false);
s.addText("Known limitations", { x: M, y: 1.45, w: 5.9, h: 0.4, fontSize: 17, bold: true,
  color: THEME.colors.accent4, isTextBox: true });
bullets(s, [
  "No interface for reading the audit log - the rows exist, nobody can read them",
  "Schedules are wall-clock UTC; no per-user time zones",
  "One interaction dataset",
  "Append-only is enforced in the application, not cryptographically",
  "Not deployed to a hosted environment",
], { x: M, y: 1.9, w: 5.9, h: 3.4, fontSize: 14 });
s.addText("Next, in priority order", { x: 6.9, y: 1.45, w: 5.7, h: 0.4, fontSize: 17, bold: true,
  color: THEME.colors.accent1, isTextBox: true });
bullets(s, [
  "An audit review interface - the data exists and is unusable by the people it protects",
  "A second interaction dataset, so we could speak to completeness",
  "Per-user time zones",
  "Notification delivery with status and retry",
  "Alerting on repeated refused access attempts",
], { x: 6.9, y: 1.9, w: 5.7, h: 3.4, fontSize: 14 });
/* The slide had 1.7 inches of nothing under the two lists. This is the line
   that explains why the slide exists at all, and it is worth saying out
   loud: a marker who finds a limitation you did not name stops believing
   the parts you did claim. */
card(s, { x: M, y: 5.5, w: W - 2 * M, h: 1.0, fill: THEME.colors.lt2,
  line: THEME.colors.accent1 });
s.addText(
  "Every one of these is in the report. We would rather you heard them from us than found them yourselves.",
  { x: M + 0.35, y: 5.72, w: W - 2 * M - 0.7, h: 0.6, fontSize: 16, bold: true,
    align: "center", color: THEME.colors.dk2, isTextBox: true, margin: 0 }
);
s.addNotes(`[9:15-9:35] PACIFIQUE

"Four things we are not claiming.

There is no screen for the audit log. Every row is written and queryable,
but only through SQL, which means the people it protects cannot read it.
That is the first thing we would build next.

Schedules are stored as wall-clock UTC, with no per-user time zones. The
notifications table exists and nothing writes to it - caregiver alerting is
delivered by the dashboard, not by email. And append-only is enforced in the
application, not in the database: direct database access can still alter
history. Real tamper-evidence needs cryptographic chaining."

HAND OVER: "Victory opened, and he will close." `);


// 18 — close
pres.addSection({ title: "Closing" });
/* On CONTENT_DARK, not TITLE_DARK. The title master's body placeholder runs
   from y=3.9 to y=6.1, and this slide has to hold an argument, four figures
   and a sign-off - the figures landed inside the placeholder and printed
   straight through the last line of text. Nothing warns you: a placeholder
   does not resize, and overlapping boxes are perfectly valid PowerPoint.
   Every position below is explicit, and the whole slide is laid out top to
   bottom with no two boxes sharing a band. */
s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Closing" });
s.addText("What SafeMed argues", { placeholder: "title" });
who(s, "Victory", true);

s.addShape(pres.ShapeType.rect, { x: M, y: 1.42, w: 1.2, h: 0.09,
  fill: { color: THEME.colors.accent2 }, line: { width: 0 }, objectName: "rule" });

s.addText(
  "Whether a drug combination is dangerous is a question with a sourced, checkable answer. That answer should come from the source.",
  { x: M, y: 1.75, w: 11.9, h: 0.6, fontSize: 19, color: THEME.colors.lt2,
    isTextBox: true, margin: 0 }
);
s.addText(
  "Explaining it to a frightened seventy-two-year-old is a language problem. That is where a language model earns its place.",
  { x: M, y: 2.45, w: 11.9, h: 0.6, fontSize: 19, color: THEME.colors.lt2,
    isTextBox: true, margin: 0 }
);
s.addText(
  "Keeping those two jobs apart is what lets SafeMed cite every claim it makes.",
  { x: M, y: 3.18, w: 11.9, h: 0.5, fontSize: 19, bold: true, color: "9FD9D2",
    isTextBox: true, margin: 0 }
);

/* The four numbers. They are what a marker writes down, and this slide stays
   on screen through the whole of the Q&A - so it may as well hold the
   evidence while the questions are being answered. */
const closingStats = [
  ["25%", "of real interactions\nmissed by name alone"],
  ["45 / 100", "FDA recalls carry no\nusable product code"],
  ["70%", "less reaches a caregiver,\nby severity routing"],
  ["201", "automated tests,\nrun by CI on every push"],
];
closingStats.forEach(([v, l], i) => {
  const x = M + i * 3.12;
  card(s, { x, y: 4.05, w: 2.9, h: 1.75, fill: "14496D", line: "2E6286" });
  s.addText(v, { x: x + 0.2, y: 4.25, w: 2.5, h: 0.6, fontSize: 30, bold: true,
    color: THEME.colors.accent2, isTextBox: true, margin: 0 });
  s.addText(l, { x: x + 0.2, y: 4.92, w: 2.5, h: 0.75, fontSize: 11.5,
    color: "9FB8C8", isTextBox: true, margin: 0 });
});

s.addText("Thank you - questions?", { x: M, y: 6.1, w: 11.9, h: 0.5, fontSize: 24,
  bold: true, color: "FFFFFF", isTextBox: true, margin: 0 });
s.addText("github.com/victory113/safemed", { x: M, y: 6.6, w: 11.9, h: 0.3,
  fontSize: 13, color: "7FA3B8", isTextBox: true, margin: 0 });
/* Sources named on the slide that stays up through the Q&A. The full
   citations are one hidden slide away, and section 12 of the report. */
/* Stops short of x=11.85, where the slide-number placeholder begins - at the
   full 11.9in width this line ran under the page number. Slide 16 carries
   the full citations. */
s.addText("Sources: DDInter 2.0 (Nucleic Acids Research)  ·  RxNorm / RxNav (U.S. NLM)  ·  openFDA Drug Enforcement  ·  WCAG 2.1 AA",
  { x: M, y: 6.92, w: 10.9, h: 0.3, fontSize: 10, color: "6E93A8",
    isTextBox: true, margin: 0 });
s.addNotes(`[9:35-9:55] VICTORY

"SafeMed delivers medication management, continuous safety and recall
monitoring, consent-based caregiver alerting, role-based access control and
an append-only audit trail, with 201 automated tests running in CI.

But the contribution is not any one feature. It is a position about where
machine learning belongs in a safety system. Whether a drug combination is
dangerous is a question with a sourced, checkable answer, and that answer
should come from the source. Explaining it to a frightened seventy-two-year-
old is a language problem, and that is where a model earns its place.
Keeping those two jobs apart is what lets SafeMed cite every claim it makes.

Thank you. We'll take questions."

About three questions. Answers in PRESENTATION_SCRIPT.md section 7.
Interactions, recalls, measurement, AI, CI, deployment -> Victory.
Auth, consent, audit -> Chima. Interface, API client, teamwork -> Pacifique.
Say an appendix slide number out loud if an answer needs a screen.`);

// ---- APPENDIX ----
//
// Every slide below sets s.hidden = true. A hidden slide is skipped when you
// advance through the deck, so pressing Next from the close (slide 11) ends
// the show rather than walking into the appendix - but you can still jump
// straight to one by typing its number and pressing Enter in presenter view.
// It is the behaviour a backup slide needs: there when you want it, invisible
// when you do not.
//
// The section has to be declared before the first slide that claims it, or
// pptxgenjs warns and files the slide nowhere.
pres.addSection({ title: "Appendix" });

// sources  (hidden: shown if asked, listed on the close)
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Appendix" });
s.addText("Sources", { placeholder: "title" });
s.hidden = true;
const refs = [
  ["DDInter 2.0", "Xiong, G. et al. DDInter: an online drug-drug interaction database. Nucleic Acids Research. Open-access, peer-reviewed, 160,235 pairs imported.  ddinter.scbdd.com"],
  ["RxNorm / RxNav", "U.S. National Library of Medicine. Standard drug nomenclature providing RXCUI identifiers. The RxNav Drug Interaction API was retired in January 2024, which shaped this architecture.  lhncbc.nlm.nih.gov/RxNav"],
  ["openFDA Drug Enforcement", "U.S. Food and Drug Administration. Live recall and enforcement reports.  open.fda.gov/apis/drug/enforcement"],
  ["FDA medication error statistics", "U.S. Food and Drug Administration. Working to reduce medication errors."],
  ["WCAG 2.1 AA", "W3C. Contrast, target size and non-colour signalling, applied in frontend/src/styles/tokens.css."],
];
refs.forEach(([t, d], i) => {
  const y = 1.5 + i * 1.08;
  s.addText(t, { x: M, y, w: 3.3, h: 0.4, fontSize: 14, bold: true,
    color: THEME.colors.dk2, isTextBox: true, margin: 0 });
  s.addText(d, { x: 4.2, y, w: 8.4, h: 0.9, fontSize: 11.5,
    color: THEME.colors.dk1, isTextBox: true, margin: 0 });
});
s.addNotes("Backup. Full reference list is section 12 of the report. The close names the four sources; jump here if anyone wants the citations.");


// recalls, confirmed vs possible  (hidden: backup for a recall question)
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Appendix" });
s.addText("Two recalls, two levels of certainty", { placeholder: "title" });
s.addImage({ path: __dirname + "/img/recall-confirmed-vs-possible.jpg", x: M, y: 1.45, w: 6.40, h: 4.50 });
card(s, { x: 7.5, y: 1.45, w: 5.1, h: 2.5, fill: "EAF4F2", line: THEME.colors.accent2 });
s.addText([
  { text: "Recall affects your Metformin", options: { bold: true, color: THEME.colors.dk2, breakLine: true } },
  { text: "The recall names the exact product code on her record. We can say it affects her." },
], { x: 7.75, y: 1.7, w: 4.6, h: 2.1, fontSize: 14, color: THEME.colors.dk1, isTextBox: true, margin: 0 });
card(s, { x: 7.5, y: 4.2, w: 5.1, h: 2.55, fill: "FBF4E6", line: THEME.colors.accent3 });
s.addText([
  { text: "Recall may affect your Metformin", options: { bold: true, color: THEME.colors.dk2, breakLine: true } },
  { text: "Same drug, manufacturer unknown. She is asked to check the label, not told she is affected. 45 of 100 FDA recalls carry no usable product identifier, so this is the common case, not the edge case." },
], { x: 7.75, y: 4.45, w: 4.6, h: 2.2, fontSize: 14, color: THEME.colors.dk1, isTextBox: true, margin: 0 });
s.hidden = true;
s.addNotes("Backup. Jump here if a recall question needs a screen: the two match levels, side by side. The 45-of-100 figure is on the measurement slide and the close.");

// A1 - fallback: the patient screen
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Appendix" });
s.hidden = true;
s.addText("If the demo will not start: the patient screen", { placeholder: "title" });
s.addImage({ path: __dirname + "/img/patient-findings.jpg", x: M, y: 1.45, w: 6.10, h: 4.03 });
card(s, { x: 7.2, y: 1.45, w: 5.4, h: 5.3 });
s.addText([
  { text: "Narrate this exactly as you would the live screen.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Severity comes from the dataset, not from us. The card names the interaction, names which of her own medicines are involved, and cites DDInter 2.0 so a pharmacist can check it.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "In plain language", options: { bold: true } },
  { text: " is the only part a model wrote. The paragraph above it is the finding's own text, and the column holding the model's version is nullable: turn the AI off and this screen still works." },
], { x: 7.45, y: 1.7, w: 4.9, h: 4.8, fontSize: 14, color: THEME.colors.dk1, isTextBox: true, margin: 0 });
s.addNotes("Fallback for a failed demo, and the slide for beat 3 if the projector cannot show the browser. Say the same words either way.");

// A3 - fallback: the caregiver screen
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Appendix" });
s.hidden = true;
s.addText("The same data, a deliberately smaller view", { placeholder: "title" });
s.addImage({ path: __dirname + "/img/caregiver-view.jpg", x: M, y: 1.45, w: 6.20, h: 4.09 });
card(s, { x: 7.3, y: 1.45, w: 5.3, h: 5.3 });
s.addText([
  { text: "Elena sees three findings. Maria has ten.", options: { bold: true, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Severity decides what crosses the boundary, and the screen says so in words: serious alerts only.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "The header names the patient and the moment access was granted. Revoking takes effect on her next request, not when her session expires, and the revoked grant is kept rather than deleted.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Ten warnings of equal weight is the same as no warnings.", options: { italic: true, color: THEME.colors.accent1 } },
], { x: 7.55, y: 1.7, w: 4.8, h: 4.8, fontSize: 14, color: THEME.colors.dk1, isTextBox: true, margin: 0 });
s.addNotes("70% reduction, measured on the ten interaction findings reduced to three. Quote that denominator, not the fifteen on screen after the recall beat.");

/* A4 - hidden: the recall sequence, from DESIGN.md section 5.3.
   Hidden on purpose. Slide 3 carries the architecture and slide 4 the domain
   model, so what the deck was missing was behaviour over time - and a design
   question in Q&A is the moment you want it, not a slot in a 9:55 talk. This
   is the scenario worth having: it is the one that proves "continuous", since
   nobody is using the app while it happens. */
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Appendix" });
s.hidden = true;
s.addText("How a recall reaches her while nobody is using the app", { placeholder: "title" });
s.addText("DESIGN.md §5.3  ·  FR-13 to FR-16  ·  sequence view",
  { x: M, y: 1.18, w: 8.0, h: 0.28, fontSize: 11.5, italic: true,
    color: THEME.colors.accent5, isTextBox: true, margin: 0 });

const LANES = [
  ["Celery Beat", "the clock"],
  ["Worker", "the job"],
  ["openFDA", "external"],
  ["PostgreSQL", "our data"],
];
const laneW = 2.35, laneGap = 0.72;
const laneX = i => M + i * (laneW + laneGap);
const LANE_TOP = 1.62, LANE_BOT = 6.35;

LANES.forEach(([name, sub], i) => {
  const x = laneX(i);
  card(s, { x, y: LANE_TOP, w: laneW, h: 0.62,
    fill: i === 2 ? THEME.colors.lt1 : THEME.colors.lt2,
    line: i === 2 ? THEME.colors.accent3 : THEME.colors.accent1 });
  s.addText(name, { x, y: LANE_TOP + 0.06, w: laneW, h: 0.28, fontSize: 12.5,
    bold: true, align: "center", color: THEME.colors.dk2, isTextBox: true, margin: 0 });
  s.addText(sub, { x, y: LANE_TOP + 0.33, w: laneW, h: 0.24, fontSize: 9.5,
    align: "center", color: THEME.colors.accent5, isTextBox: true, margin: 0 });
  // lifeline
  s.addShape(pres.ShapeType.line, {
    x: x + laneW / 2, y: LANE_TOP + 0.62, w: 0, h: LANE_BOT - (LANE_TOP + 0.62),
    line: { color: "C4D6DF", width: 1, dashType: "dash" }, objectName: "lifeline" });
});

/* from lane, to lane, label, y, style */
const MSGS = [
  [0, 1, "check_recalls  —  hourly, no user present", 2.55, "call"],
  [1, 2, "GET /drug/enforcement.json", 3.02, "call"],
  [2, 1, "enforcement reports", 3.49, "return"],
  [1, 3, "SELECT medications matching the drug", 3.96, "call"],
];
MSGS.forEach(([from, to, label, y, kind]) => {
  const x1 = laneX(from) + laneW / 2, x2 = laneX(to) + laneW / 2;
  const left = Math.min(x1, x2);
  s.addShape(pres.ShapeType.line, {
    x: left, y, w: Math.abs(x2 - x1), h: 0,
    line: {
      color: kind === "return" ? THEME.colors.accent5 : THEME.colors.accent1,
      width: kind === "return" ? 1.25 : 1.75,
      dashType: kind === "return" ? "dash" : "solid",
      [x2 > x1 ? "endArrowType" : "beginArrowType"]: "triangle",
    },
    objectName: "msg" });
  s.addText(label, {
    x: left + 0.06, y: y - 0.32, w: Math.abs(x2 - x1) - 0.12, h: 0.28,
    fontSize: 10.5, align: "center",
    color: kind === "return" ? THEME.colors.accent5 : THEME.colors.dk1,
    isTextBox: true, margin: 0 });
});

/* The decision that is the whole point of the diagram. */
/* Spacing here is deliberate, not decorative. Each message needs three
   bands that must not touch: its label above the arrow, the arrow, and the
   quoted wording below it. The alt header needs a band of its own above all
   of that, or it lands on top of the first label. */
const altY = 4.25;
card(s, { x: laneX(1) + 0.1, y: altY, w: laneX(3) + laneW - laneX(1) - 0.2, h: 2.10,
  fill: THEME.colors.lt1, line: THEME.colors.accent5 });
s.addText("alt   does the recall name her exact product?",
  { x: laneX(1) + 0.28, y: altY + 0.06, w: 6.0, h: 0.26, fontSize: 10.5, bold: true,
    italic: true, color: THEME.colors.accent5, isTextBox: true, margin: 0 });
[["NDC matches — INSERT finding (CONFIRMED)", "“Recall affects your Metformin”",
  altY + 0.75, THEME.colors.accent4],
 ["same drug, no identifier — INSERT (POSSIBLE)", "“May affect — check the label”",
  altY + 1.50, THEME.colors.accent3]].forEach(([line, quote, y, col]) => {
  s.addShape(pres.ShapeType.line, {
    x: laneX(1) + laneW / 2, y, w: laneX(3) - laneX(1), h: 0,
    line: { color: col, width: 1.75, endArrowType: "triangle" }, objectName: "msg" });
  s.addText(line, { x: laneX(1) + laneW / 2 + 0.06, y: y - 0.3, w: laneX(3) - laneX(1) - 0.12,
    h: 0.26, fontSize: 10.5, bold: true, align: "center", color: col,
    isTextBox: true, margin: 0 });
  s.addText(quote, { x: laneX(1) + laneW / 2 + 0.06, y: y + 0.04, w: laneX(3) - laneX(1) - 0.12,
    h: 0.26, fontSize: 10, italic: true, align: "center", color: THEME.colors.accent5,
    isTextBox: true, margin: 0 });
});

/* Clears y=7.00, where the slide-number placeholder sits. */
card(s, { x: M, y: 6.45, w: W - 2 * M, h: 0.50, fill: THEME.colors.lt2,
  line: THEME.colors.accent1 });
s.addText("A unique dedupe key means a repeat run inserts nothing  ·  45 of 100 real recalls carry no product identifier — which is why POSSIBLE exists",
  { x: M + 0.3, y: 6.56, w: W - 2 * M - 0.6, h: 0.34, fontSize: 11.5, bold: true,
    align: "center", color: THEME.colors.dk2, isTextBox: true, margin: 0 });

s.addNotes(`Backup, and the answer to "show us a design artefact".

Slide 3 is the architecture and slide 4 is the domain model; this is the
behaviour over time. It is DESIGN.md section 5.3, unchanged.

Why this scenario: nobody is using the application while any of it happens.
That is what the word continuous has to mean, and it is the part a static
diagram cannot show.

The alt block is the honest bit - the same recall becomes CONFIRMED or
POSSIBLE depending on whether it names her exact product, and 45 of 100 real
recalls do not. The other two sequence diagrams, adding a medication and a
caregiver read, are in DESIGN.md.`);

/* A5 - hidden: how the work was tracked.
   Hidden rather than presented because slide 13 already carries the process
   criterion and has no room left, and the talk has no slack. This is the
   screen for "how did you actually manage the work?" - a real board beats
   the sentence "we used GitHub Projects", and the question is common enough
   that it is worth one keystroke. */
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Appendix" });
s.hidden = true;
s.addText("How we tracked the work", { placeholder: "title" });
s.addText("GitHub Projects  ·  12 issues, all closed  ·  one card per issue, linked to the pull request that closed it",
  { x: M, y: 1.18, w: 11.0, h: 0.28, fontSize: 11.5, italic: true,
    color: THEME.colors.accent5, isTextBox: true, margin: 0 });

/* 1910x1012, aspect 1.887. Sized so the bottom edge stops at 6.92 and the
   right edge at 11.75 - the slide-number placeholder sits at x=11.85,
   y=7.00 and the corner of a full-width image lands on top of it. */
s.addImage({ path: __dirname + "/img/github-project-board.png",
  x: 1.555, y: 1.52, w: 10.19, h: 5.40 });

s.addNotes(`Backup. The screen for "how did you manage the work?" or "did you
actually use the board, or set it up afterwards?"

What to say, in one breath: twelve issues, all closed, one card each, every
card linked to the pull request that closed it. Work moved Backlog ->
Todo -> In Progress -> In Review -> Done.

The point worth making if pressed: the issue NUMBERING follows the order the
features were planned - authentication, data model, medication CRUD, RxNorm
normalisation, dose events, role-based access. That is the order of the
sprint plan, not the order the commits landed in. The issues were written
before the work, not after it.

Todo and In Progress are empty because this is the end state. Say that
before anybody reads it as an unused board.

Section 9.2 of the report has the same screenshot and the same argument.`);

const out = process.env.PPTX_OUT || path.join(__dirname, "..", "SafeMed_Final_Presentation.pptx");
pres.writeFile({ fileName: out }).then(async () => {
  if (applyTheme) await applyTheme(out, THEME);
  console.log("wrote", out);
});
