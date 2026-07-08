"""Generate photo-transition overlay PNGs.

  photo_fade.png         — horizontal transparent → opaque fade (photo → panel)
  photo_fade_bottom.png  — vertical transparent → opaque fade (scrim for footer)

The point of these overlays is to avoid the "vertical band" artifact you get
if you stack multiple semi-transparent rectangles in pptxgenjs. A single
gradient image blends smoothly.

Edit INK to match the colour of the adjacent content panel.
"""

from PIL import Image
import os

OUT = os.path.dirname(__file__)
INK = (58, 31, 20)  # panel colour the photo fades into


def horizontal(path, w=600, h=1080, gamma=1.4):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()
    for x in range(w):
        a = int(255 * ((x / (w - 1)) ** gamma))
        for y in range(h):
            px[x, y] = (INK[0], INK[1], INK[2], a)
    img.save(path, "PNG", optimize=True)
    print("wrote", path)


def vertical(path, w=1000, h=240, gamma=1.5):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    px = img.load()
    for y in range(h):
        a = int(255 * ((y / (h - 1)) ** gamma))
        for x in range(w):
            px[x, y] = (INK[0], INK[1], INK[2], a)
    img.save(path, "PNG", optimize=True)
    print("wrote", path)


if __name__ == "__main__":
    horizontal(os.path.join(OUT, "photo_fade.png"))
    vertical(os.path.join(OUT, "photo_fade_bottom.png"))
