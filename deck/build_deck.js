// Builds deck/vibe-cart-deck.pptx. Run: node deck/build_deck.js
// Style: dark background, no boxes. Content sits on the slide; orange marks the numbers that matter.
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/root/.claude/skills/synced/ef4ecf24-8523-489b-8bb3-2187bb567352_70a5cb11-511d-4871-a085-d1f6f65f310f/pptx/scripts/apply_theme.js");

const OUT = path.join(__dirname, process.env.OUT || "vibe-cart-deck.pptx");
const IMG = (f) => path.join(__dirname, "img", f);
const TEAM = "Team ____"; // TODO: team name

// Colour roles: lt2 = slide background, accent2 = main text (white), lt1 = cream (labels, captions),
// dk2 = muted text, accent1 = orange (key numbers only).
const THEME = {
  name: "Vibe Cart",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: "1C1C1C", lt1: "F6EFE4", dk2: "9E9890", lt2: "17171A",
    accent1: "FF5200", accent2: "FFFFFF", accent3: "3A3A3E", accent4: "FFB38A", accent5: "0C7A52", accent6: "02060C",
    hlink: "FF5200", folHlink: "FF5200",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Vibe Cart";
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "Content",
  background: { color: C.background2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.8, w: 11.5, h: 1.3, fontSize: 32, bold: true, color: C.accent2, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});

const T = (slide, text, opts) => slide.addText(text, { margin: 0, isTextBox: true, ...opts });

function header(slide, n, label) {
  T(slide, `Vibe Cart · ${TEAM}`, { x: 0.6, y: 0.3, w: 5, h: 0.3, fontSize: 12, bold: true, color: C.background1, objectName: "Header" });
  T(slide, `${n} / 5 · ${label}`, { x: 7.73, y: 0.3, w: 5, h: 0.3, fontSize: 12, color: C.text2, align: "right", objectName: "Section" });
}

function label(slide, text, x, y, w, name) {
  T(slide, text.toUpperCase(), { x, y, w, h: 0.35, fontSize: 13, bold: true, charSpacing: 1.5, color: C.background1, objectName: name });
}

// ---------- Slide 1: Campus insight ----------
{
  pres.addSection({ title: "Campus insight" });
  const s = pres.addSlide({ masterName: "Content", sectionTitle: "Campus insight" });
  header(s, 1, "Campus insight");
  s.addText("2 in 3 students who give up on an order blame fees or not being able to decide", { placeholder: "title" });

  // Left: choosing, as a funnel (each step follows from the one before)
  label(s, "Too many choices", 0.6, 2.55, 5.6, "Choices label");
  const funnel = [["77%", "get confused by the options", 3.0], ["42%", "take 15+ minutes to decide", 2.1], ["28%", "give up and don't order", 1.35]];
  funnel.forEach(([num, text, w], j) => {
    const y = 3.1 + j * 0.75;
    const x = 0.6 + (3.0 - w) / 2;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.6, rectRadius: 0.06, fill: { color: C.accent1 }, line: { type: "none" }, objectName: `Funnel step ${j + 1}` });
    T(s, num, { x, y, w, h: 0.6, fontSize: 22, bold: true, color: C.accent2, align: "center", valign: "middle", objectName: `Funnel value ${j + 1}` });
    T(s, text, { x: 3.85, y, w: 2.8, h: 0.6, fontSize: 16, color: C.accent2, valign: "middle", objectName: `Funnel label ${j + 1}` });
  });

  // Right: fees, three numbers in an open row
  label(s, "Fees on small orders", 7.3, 2.55, 5.4, "Fees label");
  [["82%", "often get hit with a small order fee"], ["38%", "gave up because of extra fees, the top reason"], ["78%", "won't pay over ₹20 extra on a ₹150 order"]].forEach(([num, text], j) => {
    const x = 7.3 + j * 1.85;
    T(s, num, { x, y: 3.05, w: 1.7, h: 0.75, fontSize: 40, bold: true, color: C.accent1, objectName: `Fee stat ${j + 1}` });
    T(s, text, { x, y: 3.85, w: 1.6, h: 1.4, fontSize: 15, color: C.accent2, valign: "top", objectName: `Fee label ${j + 1}` });
  });

  // The line that ties both sides back to the headline
  T(s, [
    { text: "38%", options: { bold: true, color: C.accent1 } },
    { text: " left because of fees + " },
    { text: "28%", options: { bold: true, color: C.accent1 } },
    { text: " couldn't decide = " },
    { text: "66%", options: { bold: true, color: C.accent1 } },
    { text: " of lost orders. Vibe Cart goes after both." },
  ], { x: 0.6, y: 5.6, w: 12.1, h: 0.45, fontSize: 18, color: C.background1, objectName: "Tie-back" });

  T(s, [
    { text: "Not just our campus: ", options: { bold: true } },
    { text: "44% of people ordering food online take over 15 minutes to decide, and Swiggy's platform fee is now ₹17.58 an order." },
  ], { x: 0.6, y: 6.55, w: 12.1, h: 0.3, fontSize: 13, color: C.text2, objectName: "Wider evidence" });
  T(s, [
    { text: "We also noticed: ", options: { bold: true } },
    { text: "delivery apps have no student pricing, and at BITS Pilani Swiggy doesn't deliver at all." },
  ], { x: 0.6, y: 6.9, w: 12.1, h: 0.3, fontSize: 13, color: C.text2, objectName: "Observation" });

  s.addNotes("Campus insight. Survey of 79 BITS Pilani students (convenience sample via BITS channels). Q5: last reason for leaving without ordering: extra fee 38%, couldn't decide 28%, others 19%, slow delivery 15%. Q3 77% confused, Q4 42% >15 min, Q2 82% often face a small order fee (77 answered), Q6 78% would pay at most Rs 20 extra on Rs 150 (78 answered). Baymard 2026: 32% took 16-30 min and 12% over 30 min. Business Today 24 Mar 2026: Swiggy platform fee Rs 17.58 incl. GST.");
}

// ---------- Slide 2: Proposed solution ----------
{
  pres.addSection({ title: "Proposed solution" });
  const s = pres.addSlide({ masterName: "Content", sectionTitle: "Proposed solution" });
  header(s, 2, "Proposed solution");
  s.addText("Vibe Cart: say how you feel, swipe a few dishes, and pay less to get them delivered", { placeholder: "title" });

  const rows = [
    {
      problem: "Too many choices",
      fix: "Start from a mood, not a menu",
      detail: [{ text: "Type how you feel, get " }, { text: "at most 8 dishes", options: { bold: true, color: C.accent1 } }, { text: " within budget, swipe yes or no." }],
    },
    {
      problem: "Fees on small orders",
      fix: "Free delivery till 8 pm, shared delivery after",
      detail: [{ text: "One shared rider per slot: " }, { text: "₹35 alone → ₹12 at 9 pm → ₹9 when full", options: { bold: true, color: C.accent1 } }],
    },
    {
      problem: "Not seen as students",
      fix: "Student Pass",
      detail: [{ text: "College email + 4-digit code. " }, { text: "No platform fee", options: { bold: true, color: C.accent1 } }, { text: ". Waitlist where there's no delivery." }],
    },
  ];
  rows.forEach((r, i) => {
    const y = 2.45 + i * 1.4;
    label(s, r.problem, 0.6, y, 7.0, `Problem ${i + 1}`);
    T(s, r.fix, { x: 0.6, y: y + 0.34, w: 7.2, h: 0.42, fontSize: 20, bold: true, color: C.accent2, objectName: `Fix ${i + 1}` });
    T(s, r.detail, { x: 0.6, y: y + 0.8, w: 7.5, h: 0.55, fontSize: 14, color: C.text2, valign: "top", objectName: `Detail ${i + 1}` });
  });

  T(s, [
    { text: "Built, not just drawn: ", options: { bold: true } },
    { text: "a working prototype on 16 of Swiggy's 20 Food MCP tools." },
  ], { x: 0.6, y: 6.85, w: 7.2, h: 0.3, fontSize: 13, color: C.background1, objectName: "Built note" });

  // Two phones: mood screen behind, swipe screen in front, with a zoomed copy of the app's mood box between them
  const ph = 4.5, pw = ph * (1260 / 2403);
  s.addImage({ path: IMG("p5-mood-clean.png"), x: 8.05, y: 2.6, w: pw, h: ph, altText: "Vibe Cart mood screen: type how you feel or pick a vibe", objectName: "Phone mood" });

  const bx = 7.4, by = 3.95, bw = 2.85, bh = 1.95;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y: by, w: bw, h: bh, rectRadius: 0.14, fill: { color: "FFFFFF" }, line: { color: "0C7A52", width: 2.25 },
    shadow: { type: "outer", color: "000000", opacity: 0.5, blur: 12, offset: 4, angle: 90 }, objectName: "Mood box" });
  T(s, "Tell us how you feel", { x: bx + 0.18, y: by + 0.14, w: bw - 0.36, h: 0.25, fontSize: 11, bold: true, color: C.text2, objectName: "Mood box label" });
  T(s, "Exam tomorrow, it's pouring and I'm almost broke", { x: bx + 0.18, y: by + 0.42, w: bw - 0.36, h: 0.8, fontSize: 16, color: C.text1, valign: "top", objectName: "Mood text" });
  T(s, [
    { text: "We understood", options: { color: C.text2, breakLine: true } },
    { text: "Late night · Comfort · Cheap", options: { color: C.accent1, bold: true } },
  ], { x: bx + 0.18, y: by + 1.3, w: bw - 0.3, h: 0.5, fontSize: 12, valign: "top", objectName: "Mood reading" });

  s.addImage({ path: IMG("p6-swipe-clean.png"), x: 12.73 - pw, y: 2.2, w: pw, h: ph, altText: "Vibe Cart swipe screen: one dish card with Yes and No buttons", objectName: "Phone swipe" });

  s.addNotes("Proposed solution. Problem 1 (Q3 77% confused, Q4 42% >15 min): mood input read as late night / comfort / cheap; top 3 open restaurants, one main at a time, max 8 cards within budget and diet; side or drink auto-added at checkout. Problem 2 (Q2 82%, Q5 38%, Q6 78% <= Rs 20): free delivery for orders delivered by 8 pm (proposal); after 8 pm pooled slot to one campus point, price from the Vibe Cart pricing model: Rs 35 solo, Rs 12 at 9 pm slot, Rs 9 full rider. Problem 3 (observation, not in survey): Student Pass via college email + code, platform fee waived (proposal); waitlist where Swiggy doesn't deliver. Prototype uses 16 of the 20 Swiggy Food MCP tools.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
