// HTML → editable PPTX — pptxgenjs starter template.
//
// Copy this to your project as build/build.js and adapt:
//   1. CANVAS_W / CANVAS_H to the HTML slide size
//   2. C / F maps to the CSS :root tokens
//   3. Asset paths
//   4. Archetype helpers and calls in the "Build" section

const path = require("path");
const pptxgen = require("pptxgenjs");

const ROOT = path.resolve(__dirname, "..");
const ASSETS = path.join(ROOT, "assets");
const BUILD = __dirname;
const asset = (f) => path.join(ASSETS, f);
const bg = (f) => path.join(BUILD, f);

// ---------- canvas ----------
const CANVAS_W = 1920;   // HTML canvas px
const CANVAS_H = 1080;
const SLIDE_W_IN = 13.333;
const SLIDE_H_IN = SLIDE_W_IN * (CANVAS_H / CANVAS_W);

// ---------- unit helpers ----------
const IN_PER_PX = SLIDE_W_IN / CANVAS_W;
const px = (v) => v * IN_PER_PX;       // inches — for x, y, w, h
const pt = (v) => v * 0.5;             // points — for fontSize
const ls = (em, fontPt) => em * fontPt; // points — CSS letter-spacing → charSpacing

// ---------- palette from CSS :root ----------
const C = {
  // Replace with your deck's tokens
  primary:    "A01A20",
  accent:     "F2D68C",
  text:       "F8EEDA",
  text_dim:   "DEC9A4",
  ink:        "3A1F14",
  white:      "FFFFFF",
};

// ---------- fonts ----------
const F = {
  serif:   "Noto Serif SC",
  sans:    "Noto Sans SC",
  display: "Bebas Neue",
  latin:   "Cormorant Garamond",
};

// ---------- init ----------
const pres = new pptxgen();
pres.defineLayout({ name: "DECK", width: SLIDE_W_IN, height: SLIDE_H_IN });
pres.layout = "DECK";
pres.author = "Generated";
pres.title = "Deck";

// ---------- shape shorthands ----------
const addBg = (s, f) => { s.background = { path: bg(f) }; };
const rect  = (s, o) => s.addShape(pres.shapes.RECTANGLE, o);
const oval  = (s, o) => s.addShape(pres.shapes.OVAL, o);
const line  = (s, o) => s.addShape(pres.shapes.LINE, o);

// ---------- shared chrome ----------
function brandLogo(s, where = "right") {
  if (where === "cover") {
    s.addImage({ path: asset("logo.png"),
      x: px(100), y: px(90), w: px(820), h: px(116) });
  } else {
    s.addImage({ path: asset("logo.png"),
      x: px(CANVAS_W - 90 - 600), y: px(52), w: px(600), h: px(82),
      transparency: 5 });
  }
}

function footer(s, leftText, rightText) {
  const f = pt(24);
  s.addText(leftText, {
    x: px(100), y: px(CANVAS_H - 60), w: px(800), h: px(32),
    fontFace: F.display, fontSize: f, color: C.accent,
    charSpacing: ls(0.4, f), margin: 0, valign: "middle",
  });
  s.addText(rightText, {
    x: px(CANVAS_W - 900), y: px(CANVAS_H - 60), w: px(800), h: px(32),
    fontFace: F.display, fontSize: f, color: C.accent,
    charSpacing: ls(0.4, f), margin: 0, align: "right", valign: "middle",
  });
}

// ---------- archetypes ----------
function slideCover({ kicker, title, subtitle, metaBlocks = [] }) {
  const s = pres.addSlide();
  addBg(s, "bg_primary.png");
  brandLogo(s, "cover");

  let f = pt(30);
  s.addText(kicker, {
    x: px(100), y: px(380), w: px(900), h: px(40),
    fontFace: F.display, fontSize: f, color: C.accent,
    charSpacing: ls(0.5, f), margin: 0,
  });

  f = pt(280);
  s.addText(title, {
    x: px(100), y: px(430), w: px(CANVAS_W - 200), h: px(300),
    fontFace: F.serif, fontSize: f, bold: true, color: C.accent,
    charSpacing: ls(0.06, f), margin: 0,
  });

  if (subtitle) {
    f = pt(42);
    s.addText(subtitle, {
      x: px(100), y: px(770), w: px(500), h: px(60),
      fontFace: F.serif, fontSize: f, color: C.text,
      charSpacing: ls(0.1, f), margin: 0, valign: "middle",
    });
  }

  // Bottom meta row (label + two-line value per block)
  const metaY = px(900);
  metaBlocks.forEach((b, i) => {
    const x = px(100 + i * 520);
    const lf = pt(24);
    s.addText(b.label, {
      x, y: metaY, w: px(420), h: px(28),
      fontFace: F.display, fontSize: lf, color: C.accent,
      charSpacing: ls(0.4, lf), margin: 0,
    });
    const vf = pt(28);
    s.addText([
      { text: b.line1, options: { bold: true, color: C.white, breakLine: true } },
      { text: b.line2, options: { color: C.text } },
    ], {
      x, y: metaY + px(36), w: px(420), h: px(100),
      fontFace: F.serif, fontSize: vf, margin: 0, valign: "top",
      lineSpacingMultiple: 1.3, charSpacing: ls(0.04, vf),
    });
  });
}

function slideChapter({ num, cnTitle, enKicker, footerLeft, footerRight }) {
  const s = pres.addSlide();
  addBg(s, "bg_primary.png");
  brandLogo(s, "right");

  // Ghostly chapter numeral
  let f = pt(680);
  s.addText(num, {
    x: 0, y: px(160), w: px(CANVAS_W), h: px(680),
    fontFace: F.display, fontSize: f, color: C.accent, transparency: 80,
    align: "center", valign: "middle", margin: 0,
    charSpacing: ls(-0.02, f),
  });

  // Chinese title
  f = pt(140);
  s.addText(cnTitle, {
    x: 0, y: px(470), w: px(CANVAS_W), h: px(180),
    fontFace: F.serif, fontSize: f, bold: true, color: C.text,
    charSpacing: ls(0.12, f), margin: 0, align: "center", valign: "middle",
  });

  // English kicker below
  f = pt(26);
  s.addText(enKicker, {
    x: 0, y: px(680), w: px(CANVAS_W), h: px(40),
    fontFace: F.display, fontSize: f, color: C.accent,
    charSpacing: ls(0.5, f), margin: 0, align: "center",
  });

  footer(s, footerLeft, footerRight);
}

function slidePerson({ img, badgeNum, eyebrow, name, pinyin, org, role, tags = [],
                       footerLeft, footerRight }) {
  const s = pres.addSlide();
  addBg(s, "bg_ink.png");
  brandLogo(s, "right");

  const photoW = CANVAS_W * 0.46;
  s.addImage({ path: asset(img), x: 0, y: 0, w: px(photoW), h: px(CANVAS_H),
    sizing: { type: "cover", w: px(photoW), h: px(CANVAS_H) } });

  // Single smooth photo → panel transition
  s.addImage({ path: bg("photo_fade.png"),
    x: px(photoW - 280), y: 0, w: px(340), h: px(CANVAS_H) });
  // Bottom scrim so footer is legible on any photo brightness
  s.addImage({ path: bg("photo_fade_bottom.png"),
    x: 0, y: px(CANVAS_H - 200), w: px(photoW), h: px(200) });

  let f = pt(140);
  s.addText(badgeNum, {
    x: px(50), y: px(50), w: px(300), h: px(160),
    fontFace: F.display, fontSize: f, color: C.accent, transparency: 55,
    margin: 0, charSpacing: ls(0.04, f),
  });

  const rx = photoW + 80;
  f = pt(26);
  s.addText(eyebrow, { x: px(rx), y: px(320), w: px(900), h: px(40),
    fontFace: F.display, fontSize: f, color: C.accent,
    charSpacing: ls(0.42, f), margin: 0 });
  f = pt(120);
  s.addText(name, { x: px(rx), y: px(370), w: px(820), h: px(150),
    fontFace: F.serif, fontSize: f, bold: true, color: C.accent,
    charSpacing: ls(0.1, f), margin: 0 });
  f = pt(32);
  s.addText(pinyin, { x: px(rx), y: px(530), w: px(820), h: px(44),
    fontFace: F.latin, fontSize: f, italic: true, color: C.text_dim,
    charSpacing: ls(0.06, f), margin: 0 });
  rect(s, { x: px(rx), y: px(590), w: px(120), h: px(3),
    fill: { color: C.accent }, line: { width: 0 } });

  let cy = 620;
  if (tags.length) {
    let tx = rx;
    tags.forEach((t) => {
      const tf = pt(22);
      const w = [...t].length * 24 + 36;
      rect(s, { x: px(tx), y: px(cy), w: px(w), h: px(46),
        fill: { type: "none" }, line: { color: C.accent, width: 1 } });
      s.addText(t, { x: px(tx), y: px(cy), w: px(w), h: px(46),
        fontFace: F.display, fontSize: tf, color: C.accent,
        charSpacing: ls(0.3, tf), margin: 0, align: "center", valign: "middle" });
      tx += w + 14;
    });
    cy += 66;
  }
  if (org) {
    f = pt(30);
    s.addText(org, { x: px(rx), y: px(cy), w: px(820), h: px(120),
      fontFace: F.serif, fontSize: f, color: C.text,
      charSpacing: ls(0.04, f), margin: 0, lineSpacingMultiple: 1.5 });
    cy += 130;
  }
  if (role) {
    f = pt(28);
    s.addText(role, { x: px(rx), y: px(cy), w: px(820), h: px(60),
      fontFace: F.sans, fontSize: f, color: C.accent,
      charSpacing: ls(0.1, f), margin: 0 });
  }

  footer(s, footerLeft, footerRight);
}

// ---------- Build ----------
// Call one function per slide, in order. Uncomment + adapt:

// slideCover({
//   kicker:   "· 2026 ·",
//   title:    "标题",
//   subtitle: "副标题",
//   metaBlocks: [
//     { label: "— DATE —",  line1: "2026.04.25",      line2: "Saturday" },
//     { label: "— VENUE —", line1: "上海交通大学",      line2: "徐汇校区" },
//   ],
// });

// slideChapter({ num: "01", cnTitle: "第一章", enKicker: "OPENING",
//   footerLeft: "DECK · SECTION", footerRight: "04 / 13" });

// slidePerson({
//   img: "person.jpg", badgeNum: "01",
//   eyebrow: "SPEAKER · 致辞嘉宾 01",
//   name: "姓名", pinyin: "Pinyin",
//   org: "组织\n职位", role: "头衔",
//   footerLeft: "DECK · SECTION", footerRight: "05 · SPEAKER 01",
// });

// ---------- write ----------
const outPath = path.join(ROOT, "output.pptx");
pres.writeFile({ fileName: outPath }).then((n) => console.log("wrote", n));
