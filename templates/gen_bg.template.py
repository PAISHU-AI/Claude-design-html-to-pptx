"""Generate gradient background PNGs for pptxgenjs slides.

pptxgenjs does not support gradient fills — bake them as PNGs and reference
with `slide.background = { path: "bg.png" }` or as a full-bleed addImage().

Render at the HTML canvas resolution (e.g. 1920x1080). Customise each
make_*() function to match the deck's CSS :root palette.
"""

import os
import random
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.dirname(__file__)
W, H = 1920, 1080


# ---------- helpers ----------
def hex_rgb(s):
    s = s.lstrip("#")
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))


# ---------- a rich multi-stop background ----------
def make_primary(path):
    """Radial glow at top-centre over a vertical linear wash, plus stars."""
    img = Image.new("RGBA", (W, H), hex_rgb("3A1F14") + (255,))
    px = img.load()

    # Radial red glow + linear top-to-bottom wash
    cx, cy = W * 0.5, H * 0.18
    rx, ry = W * 0.6, H * 0.65
    glow = hex_rgb("E6563F")     # --red-bright
    mid  = hex_rgb("A01A20")     # --red-deep
    base = hex_rgb("4E2A1B")     # --ink-2
    top  = hex_rgb("4E2516")
    bot  = hex_rgb("311810")

    for y in range(H):
        ly = y / H
        bg_col = lerp(top, bot, ly)
        for x in range(W):
            dx = (x - cx) / rx
            dy = (y - cy) / ry
            d = (dx * dx + dy * dy) ** 0.5
            if d < 1.0:
                if d < 0.3:
                    rc, a = lerp(glow, mid, d / 0.3), 0.62 - (d / 0.3) * 0.20
                elif d < 0.7:
                    rc, a = lerp(mid, base, (d - 0.3) / 0.4), 0.42 - ((d - 0.3) / 0.4) * 0.30
                else:
                    rc, a = base, max(0.0, 0.12 - ((d - 0.7) / 0.3) * 0.12)
                mixed = lerp(bg_col, rc, min(1.0, a))
                px[x, y] = (mixed[0], mixed[1], mixed[2], 255)
            else:
                px[x, y] = (bg_col[0], bg_col[1], bg_col[2], 255)

    # Scattered stars
    rnd = random.Random(42)
    star_cols = [(244, 232, 210), (231, 200, 122), (200, 168, 98)]
    for _ in range(160):
        x = rnd.randint(20, W - 20)
        y = rnd.randint(20, int(H * 0.55))
        r = rnd.choice([1, 1, 1, 1, 2])
        c = rnd.choice(star_cols)
        for dx in range(-r, r + 1):
            for dy in range(-r, r + 1):
                if dx * dx + dy * dy <= r * r:
                    img.putpixel((x + dx, y + dy), (c[0], c[1], c[2], 255))

    # Optional: bottom silhouette (dunes / skyline / waves — edit points to taste)
    draw = ImageDraw.Draw(img)
    y_base = H - 420
    pts = [(x, y_base + y) for (x, y) in
           [(0, 260), (260, 180), (480, 300), (780, 220),
            (1080, 140), (1340, 280), (1620, 200), (1920, 190),
            (1920, 420), (0, 420)]]
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(layer).polygon(pts, fill=(74, 26, 13, int(255 * 0.85)))
    img = Image.alpha_composite(img, layer)

    img.convert("RGB").save(path, "PNG", optimize=True)
    print("wrote", path)


# ---------- simple two-stop gradient ----------
def make_ink(path):
    """Vertical linear gradient with a faint glow at bottom."""
    img = Image.new("RGBA", (W, H), (58, 31, 20, 255))
    top = hex_rgb("3A1F14")
    bot = hex_rgb("4E2A1B")
    glow = hex_rgb("C92B30")
    cx, cy = W * 0.5, H * 1.2
    rx, ry = W * 0.55, H * 0.7
    px = img.load()
    for y in range(H):
        base = lerp(top, bot, y / H)
        for x in range(W):
            dx = (x - cx) / rx
            dy = (y - cy) / ry
            d = (dx * dx + dy * dy) ** 0.5
            if d < 1.0:
                a = max(0, 0.4 * (1 - d / 0.55)) if d < 0.55 else 0
                mixed = lerp(base, glow, a)
                px[x, y] = (mixed[0], mixed[1], mixed[2], 255)
            else:
                px[x, y] = (base[0], base[1], base[2], 255)
    img.convert("RGB").save(path, "PNG", optimize=True)
    print("wrote", path)


if __name__ == "__main__":
    make_primary(os.path.join(OUT, "bg_primary.png"))
    make_ink(os.path.join(OUT, "bg_ink.png"))
