# HTML → PPTX — detailed reference

Expanded rules and formulas the top-level [SKILL.md](SKILL.md) points at. Read this when you hit an edge case; don't try to hold it all in working memory.

---

## 1 · Unit conversion

### Slide size

Match the source canvas aspect ratio with a **custom** pptxgenjs layout, not the default `LAYOUT_16x9` (which is 10×5.625″).

| HTML canvas | pptxgenjs layout |
|---|---|
| 1920 × 1080 | `{ width: 13.333, height: 7.5 }` |
| 1280 × 720 | `{ width: 13.333, height: 7.5 }` (same, just different dpi) |
| Custom | `{ width: W_in, height: H_in }` picked so `W_in / H_in == W_px / H_px` |

```javascript
pres.defineLayout({ name: "DECK", width: 13.333, height: 7.5 });
pres.layout = "DECK";
```

### Positions / sizes

For a 1920-wide canvas on a 13.333″ slide:

```javascript
const IN_PER_PX = 13.333 / 1920;       // ≈ 0.006944
const px = (v) => v * IN_PER_PX;       // use for x, y, w, h (inches)
```

### Font sizes

Slide is 13.333″ @ "PowerPoint 96 dpi" → 1920 HTML px maps to 13.333 × 96 ≈ 1280 device px (PowerPoint doesn't think in dpi, but the visual ratio that matters is). The practical formula:

```javascript
const pt = (v) => v * 0.5;   // CSS px → pt
// A 280px CSS headline becomes 140pt. A 30px body becomes 15pt.
```

### Letter-spacing ⚠

**CSS `letter-spacing: X em`** at a given fontSize **F pt** → pptxgenjs **`charSpacing = X × F`** (in **points**).

```javascript
const ls = (em, fontPt) => em * fontPt;

// CSS:  letter-spacing: .4em; font-size: 24px;
// →     fontPt = 12,  charSpacing = 0.4 × 12 = 4.8
s.addText("DESERT CHALLENGE", {
  fontSize: pt(24),
  charSpacing: ls(0.4, pt(24)),
});
```

**Do not** pass the CSS em value directly (e.g. `charSpacing: 20` for `.4em`). Symptoms when you get this wrong:

- Short Latin labels (TIME, VENUE, MEMBERS) wrap character-by-character
- Chinese titles spread into banner-spaced text that no longer fits the slide
- Time ranges like `18:00 — 18:10` break across two lines

### Line height

CSS `line-height: 1.7` → pptxgenjs `lineSpacingMultiple: 1.7`. For numeric px values divide by the font px.

---

## 2 · Mapping CSS to pptxgenjs — quick reference

| CSS | pptxgenjs |
|---|---|
| `color: #f2d68c` | `color: "F2D68C"` (no `#`) |
| `background: #3a1f14` on slide | `slide.background = { color: "3A1F14" }` |
| `background: linear/radial-gradient(...)` | Bake as PNG via Pillow, `slide.background = { path: "bg.png" }` |
| `font-family: "Noto Serif SC"` | `fontFace: "Noto Serif SC"` |
| `font-weight: 700` or `900` | `bold: true` |
| `font-style: italic` | `italic: true` |
| `letter-spacing: .08em` (font 36pt) | `charSpacing: 2.88` (= 0.08 × 36) |
| `line-height: 1.6` | `lineSpacingMultiple: 1.6` |
| `text-align: center` | `align: "center"` |
| `vertical-align: middle` (flex center) | `valign: "middle"` |
| `opacity: 0.7` | `transparency: 30` (note: opacity=1-transparency/100) |
| `border: 1px solid …` | `line: { color, width: 1 }` on a shape |
| `border-radius` | `pres.shapes.ROUNDED_RECTANGLE` + `rectRadius` |
| `box-shadow` | `shadow: { type, color, blur, offset, angle, opacity }` |
| `display: flex` / grid | Compute x/y/w/h yourself; there is no auto-layout |
| `-webkit-text-stroke` | No equivalent; use transparency on solid color to fake |
| `background-clip: text` gradient | No equivalent; use solid mid-gradient color |

Colors coming from CSS `var(--token)` should be extracted once into a `C` map and reused everywhere.

---

## 3 · Background image generation

Generate background PNGs at the **exact source canvas resolution** (e.g. 1920×1080). PowerPoint stretches slide backgrounds to fit the slide, so matching the pixel ratio keeps things crisp.

Decorative elements that aren't worth recreating as shapes and can safely live in the background image:

- Radial / linear gradient washes
- Scattered stars / noise / grain
- SVG dune silhouettes
- Vignettes

Things that should **stay native on the slide** and not be baked in:

- Any text
- Logos (users often want to swap them)
- Photos (users often want to crop/replace)
- Accent bars / gold rules (users will want to move them)
- Title numerals (users might want to renumber)

See `templates/gen_bg.template.py`.

---

## 4 · Photo fades

For a photo-left / text-right layout with a soft blend at the seam:

Bad (visible bands):

```javascript
rect(s, { x: photoEdge-260, fill: {color:"3A1F14", transparency:70 }, ... });
rect(s, { x: photoEdge-130, fill: {color:"3A1F14", transparency:45 }, ... });
rect(s, { x: photoEdge- 30, fill: {color:"3A1F14", transparency:15 }, ... });
```

Good (single gradient PNG overlapping the seam):

```javascript
// photo_fade.png: 600×1080, alpha 0 → alpha 1 left-to-right with a gamma curve
s.addImage({ path: "photo_fade.png",
  x: photoEdge - 280, y: 0, w: 340, h: slideH });
```

For footer-over-photo legibility, generate a vertical `photo_fade_bottom.png` (transparent top → opaque bottom) and place it over the bottom ~200px of the photo area.

See `templates/gen_fade.template.py`.

---

## 5 · Recurring slide archetypes

Most HTML decks recycle ~5–10 archetypes. Implement each as one function:

| Archetype | Identifying CSS | Native components |
|---|---|---|
| **Cover** | `.cover`, hero title | Gradient bg PNG, logo image, display-font kicker, large title text, meta blocks with dividers |
| **Chapter** | `.chapter`, giant numeral | Gradient bg PNG, large transparent numeral text, Chinese title with flanking gold rules, English kicker |
| **Person** | `.person`, photo + info split | Photo image (cover-sized), gradient fade overlay, large number "badge", typography block |
| **Agenda / list** | Rows with time + label | Row shapes (highlight bg for selected), time text, index, label, arrow glyph |
| **Grid / roster** | `.grid` with repeated cards | Card shapes (bordered rect, optional accent bar), numeric index, name, secondary text |
| **Oath / body text** | Long paragraphs with emphasis | Left-edge gold rule shape, rich-text array with per-run color for highlighted keywords |
| **Close** | Hero end slide | Gradient bg PNG, date band, large title, tagline, brand footer |

Keep one function per archetype. Resist the urge to collapse "speaker" and "veteran" into one function if their visual treatments differ — forking is cheaper than parameterizing.

---

## 6 · Windows tooling cheat-sheet

### PPTX → PDF (PowerShell + PowerPoint COM)

```powershell
# save as templates/to_pdf.template.ps1
param([string]$In, [string]$Out)
$pp   = New-Object -ComObject PowerPoint.Application
$pres = $pp.Presentations.Open((Resolve-Path $In).Path, $true, $false, $false)
$pres.SaveAs($Out, 32)   # 32 = ppSaveAsPDF
$pres.Close()
$pp.Quit()
```

Kill leftover processes before re-exporting — Word/PowerPoint keep file handles:

```powershell
Get-Process POWERPNT -ErrorAction SilentlyContinue | Stop-Process -Force
```

### PDF → JPG (Python PyMuPDF)

Use PyMuPDF over `pdftoppm` on Windows — it handles non-ASCII paths and spaces reliably:

```python
import fitz
doc = fitz.open("deck.pdf")
for i, page in enumerate(doc, 1):
    page.get_pixmap(dpi=72).save(f"slide-{i:02d}.jpg")
```

### Text verification

```bash
python -m markitdown output.pptx | less
```

Scan for typos, missing content, wrong order. Grep for leftover placeholder text:

```bash
python -m markitdown output.pptx | grep -iE "xxx|lorem|todo"
```

---

## 7 · Visual QA

Doing QA yourself is unreliable — you see what you meant, not what you made. For decks > 6 slides **delegate the visual sweep to a subagent** with this prompt shape:

> "Inspect these N slide JPEGs. Fresh eyes, assume there are problems. For each slide look for: overlapping text, text clipped at edges, single letters spaced apart from word wrap, decorative lines mispositioned, footer colliding with other content, low contrast on any element, cards with uneven widths, missing keyword emphasis, leftover placeholder text. Report only problems. Under 400 words."

Feed file paths one by one with short expected-content labels. The subagent's fresh pass consistently catches 3–5× more issues than self-review.

---

## 8 · Known untranslatables

Some CSS effects have no clean PPTX equivalent. Document these as accepted tradeoffs when you hand the file over:

| CSS | Workaround | Lossy? |
|---|---|---|
| `background-clip: text` gradient | Solid color near gradient midpoint | Yes |
| `-webkit-text-stroke` | Transparent solid | Yes |
| Animations (`@keyframes`) | Remove | Yes |
| `mix-blend-mode: screen/overlay` | Bake into background PNG if decorative | Yes |
| `backdrop-filter: blur()` | No equivalent; skip or bake | Yes |
| `clip-path` | Use image with alpha for simple shapes | Partial |
| Web fonts not installed on end-users' machines | Embed fonts in PPTX (PowerPoint → File → Options → Save → Embed fonts) | — |

List these in the final handoff so the user knows what was approximated.
