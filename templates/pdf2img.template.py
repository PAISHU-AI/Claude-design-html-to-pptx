"""Rasterise each page of a PDF to a JPG for visual QA.

Usage:  python pdf2img.py deck.pdf thumbs/

Uses PyMuPDF (fitz). Works reliably on Windows with non-ASCII paths,
unlike pdftoppm which can fail silently on paths with spaces or
Chinese characters.

pip install pymupdf
"""

import os
import sys
import fitz   # PyMuPDF


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)

    pdf_path = sys.argv[1]
    out_dir = sys.argv[2]
    dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 72

    os.makedirs(out_dir, exist_ok=True)
    doc = fitz.open(pdf_path)
    for i, page in enumerate(doc, 1):
        pix = page.get_pixmap(dpi=dpi)
        out = os.path.join(out_dir, f"slide-{i:02d}.jpg")
        pix.save(out)
        print(f"slide-{i:02d}.jpg  {pix.width}x{pix.height}")
    doc.close()


if __name__ == "__main__":
    main()
