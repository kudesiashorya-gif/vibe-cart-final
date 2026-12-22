// Builds deck/vibe-cart-deck.pptx. Run: node deck/build_deck.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/root/.claude/skills/synced/ef4ecf24-8523-489b-8bb3-2187bb567352_70a5cb11-511d-4871-a085-d1f6f65f310f/pptx/scripts/apply_theme.js");

const IMG = (f) => path.join(__dirname, "img", f);
const TEAM = "Team ____"; // TODO: team name

// Colour roles: lt2 = slide background, lt1 = card fill, dk1/dk2 = text on cards,
// accent2 = text on the slide background, accent1 = orange highlight.
const STYLES = {
  white: { bg: "FFFFFF", card: "F3F3F3", onBg: "1C1C1C", bar: "C9C9C9" },
  dark: { bg: "17171A", card: "FFFFFF", onBg: "FFFFFF", bar: "D9D9D9" },
};
const STYLE = process.env.STYLE || "white";
const P = STYLES[STYLE];
const HEX = { orange: "FF5200", dark: "1C1C1C", grey: "6B6B6B", bar: P.bar };
const THEME = {
  name: "Vibe Cart",
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  colors: {
    dk1: HEX.dark, lt1: P.card, dk2: HEX.grey, lt2: P.bg,
    accent1: HEX.orange, accent2: P.onBg, accent3: HEX.bar, accent4: "FFB38A", accent5: "0C7A52", accent6: "02060C",
    hlink: HEX.orange, folHlink: HEX.orange,
  },
};
const OUT = path.join(__dirname, process.env.OUT || "vibe-cart-deck.pptx");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Vibe Cart";
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "Content",
  background: { color: C.background2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.75, w: 6.4, h: 1.5, fontSize: 30, bold: true, color: C.accent2, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});

function header(slide, n, label) {
  slide.addText(`Vibe Cart · ${TEAM}`, { x: 0.6, y: 0.3, w: 5, h: 0.3, fontSize: 12, bold: true, color: C.accent2, margin: 0, isTextBox: true, objectName: "Header" });
  slide.addText(`${n} / 5 · ${label}`, { x: 7.73, y: 0.3, w: 5, h: 0.3, fontSize: 12, color: C.accent2, align: "right", margin: 0, isTextBox: true, objectName: "Section" });
}

function card(slide, x, y, w, h, name) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.15, fill: { color: C.background1 }, line: { type: "none" }, objectName: name });
}

// ---------- Slide 1: Campus insight ----------
{
  pres.addSection({ title: "Campus insight" });
  const s = pres.addSlide({ masterName: "Content", sectionTitle: "Campus insight" });
  header(s, 1, "Campus insight");
  s.addText("2 in 3 students who give up on an order blame fees or not being able to decide", { placeholder: "title" });
  // Chart card: reason for leaving
  card(s, 0.6, 2.55, 6.4, 3.9, "Reasons card");
  s.addText("Why did you last leave without ordering?", { x: 0.85, y: 2.72, w: 5.9, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: "Chart title" });
  s.addChart(pres.charts.BAR, [{ name: "Students", labels: ["Extra fees", "Couldn't decide", "Other", "Slow delivery"], values: [38, 28, 19, 15] }], {
    x: 0.75, y: 3.15, w: 6.1, h: 2.85, barDir: "bar", catAxisOrientation: "maxMin",
    chartColors: [HEX.orange, HEX.orange, HEX.bar, HEX.bar], barGapWidthPct: 45,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', dataLabelColor: HEX.dark, dataLabelFontSize: 14, dataLabelFontFace: "+mn-lt",
    catAxisLabelColor: HEX.dark, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt", catAxisLineShow: false,
    valAxisHidden: true, valAxisMaxVal: 45, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, objectName: "Reasons chart",
  });
  s.addText("Orange: the two problems Vibe Cart fixes, 66% together", { x: 0.85, y: 6.03, w: 5.9, h: 0.3, fontSize: 12, color: C.text2, margin: 0, isTextBox: true, objectName: "Chart note" });

  // Right, card 1: choices as a funnel (each step follows from the one before)
  card(s, 7.4, 0.75, 5.33, 2.7, "Problem 1 card");
  s.addText("Too many choices", { x: 7.65, y: 0.93, w: 4.8, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: "Problem 1 title" });
  const funnel = [["77%", "get confused by the options", 2.2], ["42%", "take 15+ minutes to decide", 1.5], ["28%", "give up and don't order", 1.0]];
  funnel.forEach(([num, label, w], j) => {
    const y = 1.45 + j * 0.62;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.65 + (2.2 - w) / 2, y, w, h: 0.52, rectRadius: 0.08, fill: { color: C.accent1 }, line: { type: "none" }, objectName: `Funnel step ${j + 1}` });
    s.addText(num, { x: 7.65 + (2.2 - w) / 2, y, w, h: 0.52, fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: `Funnel value ${j + 1}` });
    s.addText(label, { x: 10.0, y, w: 2.65, h: 0.52, fontSize: 14, color: C.text1, margin: 0, valign: "middle", isTextBox: true, objectName: `Funnel label ${j + 1}` });
  });

  // Right, card 2: fees
  card(s, 7.4, 3.65, 5.33, 2.8, "Problem 2 card");
  s.addText("Fees on small orders", { x: 7.65, y: 3.83, w: 4.8, h: 0.4, fontSize: 17, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: "Problem 2 title" });
  [["82%", "often get hit with a small order fee"], ["38%", "gave up because of extra fees, the top reason"], ["78%", "won't pay more than ₹20 extra on a ₹150 order"]].forEach(([num, label], j) => {
    const y = 4.38 + j * 0.65;
    s.addText(num, { x: 7.65, y, w: 1.15, h: 0.55, fontSize: 26, bold: true, color: C.accent1, margin: 0, valign: "middle", isTextBox: true, objectName: `P2 stat ${j + 1}` });
    s.addText(label, { x: 8.85, y, w: 3.7, h: 0.55, fontSize: 14, color: C.text1, margin: 0, valign: "middle", isTextBox: true, objectName: `P2 label ${j + 1}` });
  });

  s.addText([
    { text: "Not just our campus: ", options: { bold: true } },
    { text: "44% of people ordering food online take over 15 minutes to decide, and Swiggy's platform fee is now ₹17.58 an order." },
  ], { x: 0.6, y: 6.62, w: 12.13, h: 0.32, fontSize: 13, color: C.accent2, margin: 0, valign: "top", isTextBox: true, objectName: "Wider evidence" });
  s.addText([
    { text: "We also noticed: ", options: { bold: true } },
    { text: "delivery apps have no student pricing, and at BITS Pilani Swiggy doesn't deliver at all." },
  ], { x: 0.6, y: 6.98, w: 12.13, h: 0.32, fontSize: 13, color: C.accent2, margin: 0, valign: "top", isTextBox: true, objectName: "Observation" });
  s.addNotes("Campus insight. Survey of 79 BITS Pilani students (convenience sample via BITS channels). Q5: last reason for leaving without ordering: extra fee 38%, couldn't decide 28%, others 19%, slow delivery 15%. Q3 77% confused, Q4 42% >15 min, Q2 82% often face a small order fee (77 answered), Q6 78% would pay at most Rs 20 extra on Rs 150 (78 answered). Baymard 2026: 32% took 16-30 min and 12% over 30 min. Business Today 24 Mar 2026: Swiggy platform fee Rs 17.58 incl. GST.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
