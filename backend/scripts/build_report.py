"""Render a Markdown document in docs/ to a submittable PDF.

Usage, from the repository root:

    docker compose exec api python -m scripts.build_report FINAL_REPORT

The document stays authored in Markdown so it lives in version control and
diffs sensibly. The PDF is a build artifact, regenerated rather than edited,
which is the only way the two can be guaranteed not to drift apart.

Internal links between documents (REQUIREMENTS.md, DESIGN.md) are stripped to
plain text, because they point at other files rather than inside this one.

Mermaid blocks are drawn by `render_diagrams`, which uses Pillow rather than
a browser because there is no browser in this image. They used to be replaced
by a line of text naming the diagram, which left DESIGN.pdf holding none of
the six diagrams it is described as containing. If a diagram uses Mermaid
that renderer does not cover it raises, and the placeholder is used for that
one block rather than a wrong picture being drawn.
"""
import re
import sys
from pathlib import Path

import markdown
from xhtml2pdf import pisa
from xhtml2pdf.config.resources import ResourceAccessPolicy

from PIL import Image

from scripts.render_diagrams import Unsupported, render_block

# Limits for Markdown images, in CSS pixels: 650px is the 488pt text column.
IMG_MAX_W = 650
IMG_MAX_H = 780

DOCS = Path("/docs")

CSS = """
@page { size: letter portrait; margin: 2.0cm 2.2cm 2.2cm 2.2cm;
        @frame footer { -pdf-frame-content: footer; bottom: 1.1cm;
                        margin-left: 2.2cm; margin-right: 2.2cm; height: 1cm; } }
body { font-family: Helvetica, Arial, sans-serif; font-size: 10pt;
       line-height: 1.45; color: #1a1a1a; }
h1 { font-size: 19pt; color: #0b3b5c; margin: 0 0 4pt 0; border-bottom: 2pt solid #0b3b5c;
     padding-bottom: 4pt; }
/* -pdf-keep-with-next stops a heading printing as the last line of a page
   with its own text starting on the next. Three sections landed that way,
   and nothing in the Markdown shows it: it is purely a consequence of where
   the page happens to break, so it only appears once the PDF is built. */
h2 { font-size: 13.5pt; color: #0b3b5c; margin: 16pt 0 5pt 0;
     border-bottom: 0.6pt solid #c3d4de; padding-bottom: 2pt;
     -pdf-keep-with-next: true; }
h3 { font-size: 11pt; color: #22506e; margin: 11pt 0 3pt 0;
     -pdf-keep-with-next: true; }
p  { margin: 0 0 6pt 0; text-align: justify; }
ul, ol { margin: 0 0 6pt 14pt; }
li { margin-bottom: 2pt; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 9pt 0; font-size: 8.8pt; }
th { background: #e8eff4; color: #0b3b5c; text-align: left; padding: 4pt 5pt;
     border: 0.5pt solid #b9ccd8; font-weight: bold; }
td { padding: 4pt 5pt; border: 0.5pt solid #d3dee5; vertical-align: top; }
code { font-family: Courier, monospace; font-size: 8.5pt; background: #f2f5f7; }
pre { background: #f5f7f9; border-left: 2.5pt solid #0b3b5c; padding: 6pt 8pt;
      font-family: Courier, monospace; font-size: 8pt; margin: 6pt 0; }
blockquote { border-left: 2.5pt solid #c9a227; background: #fdfaf0;
             padding: 5pt 9pt; margin: 7pt 0; }
hr { border: 0; border-top: 0.5pt solid #ccd8df; margin: 10pt 0; }
.note { color: #5a6b76; font-style: italic; font-size: 9pt;
        background: #f6f8f9; padding: 5pt 8pt; border: 0.5pt dashed #c3d4de; }
.fig { margin: 0; -pdf-keep-with-next: true; }
.figcap { color: #3d4f5b; font-size: 8.5pt; margin: 3pt 0 10pt 0; }
#footer { text-align: center; color: #8a99a3; font-size: 7.5pt; }
"""


def transform(md_text: str, stem: str = "doc") -> str:
    """Make the Markdown safe and sensible for print."""
    # Mermaid renders on GitHub, not here, so these used to become a line of
    # text naming the diagram. That left DESIGN.pdf - a submission deliverable
    # - holding none of the six diagrams it is described as containing.
    # render_diagrams draws them instead, with Pillow, no browser involved.
    def draw_diagram(match: re.Match) -> str:
        body = match.group(1)
        try:
            return "\n\n" + render_block(body, DOCS / "diagrams", stem) + "\n\n"
        except Unsupported as exc:
            # Never emit a wrong picture. Fall back to naming the diagram,
            # which is what this did for every one of them before.
            kind = body.strip().split("\n", 1)[0].strip()
            print(f"  ! {kind}: {exc} - falling back to a placeholder")
            return (
                f'\n<p class="note">[{kind} — renders in {stem}.md '
                f"on GitHub]</p>\n"
            )

    md_text = re.sub(r"```mermaid\n(.*?)```", draw_diagram, md_text, flags=re.S)

    # Markdown cannot express a width, and xhtml2pdf draws an image at its
    # natural pixel size in points - so an 800px screenshot runs 300pt past
    # a 488pt text column with no warning. Measure each one and emit an
    # <img> that fits the page in both directions.
    def size_image(match: re.Match) -> str:
        alt, src, cap = match.group(1), match.group(2), match.group(3)
        path = DOCS / src
        if not path.exists():
            raise SystemExit(f"{stem}.md references a missing image: {src}")
        with Image.open(path) as im:
            w, h = im.size
        # xhtml2pdf reads the width attribute as CSS pixels (0.75pt each), so
        # the diagram limit of 470 prints at 352pt in a 488pt column. Code
        # listings and terminal output need the whole column to stay legible.
        # An optional Markdown title of the form "width=400" caps it further:
        # a narrow form stretched to the full column prints its text at twice
        # the size of the body text around it.
        limit = min(IMG_MAX_W, int(cap)) if cap else IMG_MAX_W
        shown = min(w, limit)
        if shown * h / w > IMG_MAX_H:
            shown = int(IMG_MAX_H * w / h)
        return (f'<div><img src="{src}" width="{shown}" />'
                f'<p class="note">{alt}</p></div>')

    md_text = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"width=(\d+)")?\)',
                     size_image, md_text)

    # Number every figure - screenshots, code listings and drawn diagrams all
    # arrive here as <img> followed by a caption - so the text and a reader
    # can refer to "Figure 12" instead of "the screenshot further down".
    figure = 0

    def number_caption(match: re.Match) -> str:
        nonlocal figure
        figure += 1
        # The image is held to its caption: without this a page break could
        # fall between them and leave a caption alone at the top of a page.
        return (f'<p class="fig">{match.group(1)}</p><p class="figcap">'
                f'<b>Figure {figure}.</b> {match.group(2)}</p>')

    md_text = re.sub(r'(<img [^>]*/>)\s*<p class="note">(.*?)</p>',
                     number_caption, md_text, flags=re.S)

    # Links to sibling documents become plain text; a PDF reader cannot
    # follow them, and a blue word that does nothing is worse than a name.
    # The negative lookbehind matters: an image is ![alt](path), which
    # contains [alt](path). Without it every figure in the report was
    # stripped to the plain text "!Patient dashboard wireframe".
    md_text = re.sub(r"(?<!!)\[([^\]]+)\]\((?!https?:)[^)]+\)", r"\1", md_text)

    # The in-page table of contents is meaningless without working anchors.
    md_text = re.sub(
        r"## Table of Contents.*?(?=\n---)", "", md_text, flags=re.S
    )

    # The base-14 PDF fonts cover WinAnsi only. An arrow has no glyph and
    # comes out as a blank box, which is worse than an ASCII arrow - and
    # silently so, which is how a submitted document ends up with holes in
    # it. Em-dashes and curly quotes are in WinAnsi and are left alone.
    for bad, good in (
        ("→", "->"),   # →
        ("←", "<-"),   # ←
        ("↑", "^"),    # ↑
        ("↓", "v"),    # ↓
        ("✓", "yes"),  # ✓
        ("✗", "no"),   # ✗
        ("≤", "<="),   # ≤
        ("≥", ">="),   # ≥
        ("×", "x"),    # ×
        # Box drawing and solid arrowheads, used by the ASCII diagrams in the
        # handbook. Mapped to the nearest ASCII so the diagram stays readable
        # rather than becoming a grid of blank boxes.
        ("─", "-"), ("│", "|"), ("┌", "+"), ("┐", "+"),
        ("└", "+"), ("┘", "+"), ("├", "+"), ("┤", "+"),
        ("┬", "+"), ("┴", "+"), ("┼", "+"),
        ("►", ">"), ("◄", "<"), ("▲", "^"), ("▼", "v"),
        ("•", "-"),
    ):
        md_text = md_text.replace(bad, good)
    return md_text


def warn_about_missing_glyphs(md_text: str, stem: str) -> None:
    """Name every character the PDF fonts cannot draw, loudly.

    The table above will always be one character behind the next document.
    The failure it guards against is silent - a glyph the base-14 fonts lack
    becomes a blank box, and nobody notices until the thing has been handed
    in. So rather than trust the table to be complete, ask the encoding
    itself which characters survive, and say which ones do not.
    """
    missing: dict[str, int] = {}
    for char in md_text:
        try:
            char.encode("cp1252")  # what the base-14 fonts actually cover
        except UnicodeEncodeError:
            missing[char] = missing.get(char, 0) + 1
    if not missing:
        return
    print(f"WARNING: {stem}.md has characters the PDF fonts cannot draw.")
    print("         They will appear as blank boxes. Add them to transform().")
    for char, count in sorted(missing.items()):
        print(f"         U+{ord(char):04X}  {char!r}  x{count}")


def build(stem: str) -> Path:
    source = DOCS / f"{stem}.md"
    if not source.exists():
        raise SystemExit(f"No such document: {source}")

    transformed = transform(source.read_text(encoding="utf-8"), stem)
    warn_about_missing_glyphs(transformed, stem)

    html_body = markdown.markdown(
        transformed,
        extensions=["tables", "fenced_code", "sane_lists"],
    )
    html = (
        f"<html><head><meta charset='utf-8'><style>{CSS}</style></head>"
        f"<body><div id='footer'>SafeMed — CSCI 4490 Software Engineering — "
        f"Fall 2026 — page <pdf:pagenumber></div>{html_body}</body></html>"
    )

    out = DOCS / f"{stem}.pdf"
    with out.open("wb") as handle:
        # `path` is what relative <img> srcs resolve against; the policy's
        # base_dir is what local reads are confined to, and it defaults to
        # the working directory (/app). Both have to point at /docs or every
        # rendered diagram is refused for being outside the sandbox. The
        # confinement itself is kept - it is widened to the directory we
        # write into, not switched off.
        result = pisa.CreatePDF(
            # A file path, not a directory: xhtml2pdf takes the dirname of
            # this as the base, so "/docs/" would resolve one level too high.
            html, dest=handle, encoding="utf-8", path=str(source),
            resource_policy=ResourceAccessPolicy(base_dir=str(DOCS)),
        )
    if result.err:
        raise SystemExit(f"PDF generation reported {result.err} error(s)")

    print(f"Wrote {out}  ({out.stat().st_size // 1024} KB)")
    return out


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "FINAL_REPORT")
