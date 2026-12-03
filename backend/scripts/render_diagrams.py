"""Render the Mermaid diagrams in docs/*.md into something a PDF can show.

Mermaid renders on GitHub because GitHub runs a browser. xhtml2pdf does not,
so until now `build_report.py` replaced every diagram with a line of text
saying "renders in DESIGN.md on GitHub". That left DESIGN.pdf - a submission
deliverable described as holding the architecture, four views, an ER diagram
and three sequence diagrams - containing none of them.

There is no Node and no browser in this image, so this module draws the
diagrams directly with Pillow. It is not a general Mermaid implementation and
is not trying to be: it covers the subset used in `docs/`, and raises on
anything it does not understand rather than quietly emitting a wrong picture.
A wrong picture is worse than the placeholder was.

Two kinds of output, chosen by what carries the meaning:

  * `sequenceDiagram` and `graph TD|LR` become PNGs. The arrangement *is* the
    information, so a picture is the honest rendering.
  * `erDiagram` becomes an HTML table instead. Eight entities with seven
    attributes each is dense text, and text in a PNG cannot be searched,
    copied, or read when the page is scaled - so it stays as markup that
    xhtml2pdf lays out and paginates itself.
"""

from __future__ import annotations

import hashlib
import html
import re
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# Drawn at 2x and downsampled, which is cheaper than hinting every edge and
# gives clean diagonals on the arrowheads.
SCALE = 2

# Greyscale on purpose. These are specification diagrams, not illustrations:
# they have to stay legible photocopied, printed in black and white, and to
# a reader who cannot distinguish colours — which is the same rule NFR-08
# applies to the interface. Nothing here carries meaning by colour alone;
# line weight and dashing do that work instead.
#
# Drawn to match the house UML style: black ink on white, square corners,
# unfilled boxes, dashed boundaries. A tinted fill is decoration, and on a
# specification diagram it only competes with the text inside the box.
INK = (0, 0, 0)
MUTED = (0, 0, 0)
ACCENT = (0, 0, 0)
RETURN = (0, 0, 0)
FILL = (255, 255, 255)
FRAME = (0, 0, 0)
WHITE = (255, 255, 255)
WARN = (0, 0, 0)
GROUP_FILL = (255, 255, 255)
NOTE_FILL = (255, 255, 255)
NOTE_EDGE = (0, 0, 0)

#: Square corners throughout. Passed where a radius used to be.
RADIUS = 0
#: One stroke weight, so nothing is emphasised by accident.
STROKE = 1


def _font_dir() -> Path:
    import reportlab

    return Path(reportlab.__file__).parent / "fonts"


def _font(size: int, bold: bool = False, italic: bool = False):
    name = "VeraBd.ttf" if bold else ("VeraIt.ttf" if italic else "Vera.ttf")
    return ImageFont.truetype(str(_font_dir() / name), size * SCALE)


def _text_w(draw, s: str, font) -> int:
    return int(draw.textlength(s, font=font))


#: Vera covers WinAnsi only. A character outside it draws as an empty box,
#: silently - the box-drawing rule under a class name came out as twelve
#: little rectangles. build_report warns about this for text it lays out;
#: text drawn into an image never reaches that check, so it is done here.
_GLYPH_FALLBACK = {
    "─": "-", "━": "-", "—": "-", "–": "-",
    "→": "->", "←": "<-", "⇒": "=>",
    "•": "*", "·": "-", "…": "...",
    "“": '"', "”": '"', "‘": "'", "’": "'",
    " ": " ", "≤": "<=", "≥": ">=",
}


def _safe(s: str) -> str:
    """Replace characters the base font cannot draw."""
    for bad, good in _GLYPH_FALLBACK.items():
        s = s.replace(bad, good)
    return s


def _dashed_box(d, x0, y0, x1, y1, colour, dash=7, gap=5):
    """A dashed rectangle, used for every boundary.

    The house style distinguishes a boundary (dashed) from a thing that
    exists (solid), which is a distinction colour used to carry here.
    """
    dash, gap = dash * SCALE, gap * SCALE
    step = dash + gap
    x = x0
    while x < x1:
        e = min(x + dash, x1)
        d.line([x, y0, e, y0], fill=colour, width=STROKE * SCALE)
        d.line([x, y1, e, y1], fill=colour, width=STROKE * SCALE)
        x += step
    y = y0
    while y < y1:
        e = min(y + dash, y1)
        d.line([x0, y, x0, e], fill=colour, width=STROKE * SCALE)
        d.line([x1, y, x1, e], fill=colour, width=STROKE * SCALE)
        y += step


def _lines(label: str) -> list[str]:
    """Mermaid uses <br/> for a line break inside a node label."""
    return [_safe(p.strip()) for p in re.split(r"<br\s*/?>", label) if p.strip()]


class Unsupported(Exception):
    """Raised for Mermaid this renderer does not cover."""


# --------------------------------------------------------------------------
# sequence diagrams
# --------------------------------------------------------------------------


@dataclass
class _Msg:
    kind: str  # "msg" | "note" | "open" | "else" | "close"
    frm: str = ""
    to: str = ""
    text: str = ""
    dashed: bool = False
    over: list[str] = field(default_factory=list)
    label: str = ""


def _parse_sequence(src: str):
    actors: list[tuple[str, str]] = []
    events: list[_Msg] = []
    seen = set()

    def note_actor(key: str, label: str | None = None):
        if key not in seen:
            seen.add(key)
            actors.append((key, label or key))

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue

        m = re.match(r"(?:participant|actor)\s+(\S+)(?:\s+as\s+(.+))?$", line)
        if m:
            note_actor(m.group(1), (m.group(2) or m.group(1)).strip())
            continue

        m = re.match(r"(Note)\s+over\s+([^:]+):\s*(.+)$", line, re.I)
        if m:
            over = [p.strip() for p in m.group(2).split(",")]
            for o in over:
                note_actor(o)
            events.append(_Msg("note", text=m.group(3).strip(), over=over))
            continue

        m = re.match(r"(loop|alt|opt|par)\s+(.*)$", line, re.I)
        if m:
            events.append(_Msg("open", label=f"{m.group(1).lower()}  {m.group(2).strip()}"))
            continue

        m = re.match(r"else\s*(.*)$", line, re.I)
        if m:
            events.append(_Msg("else", label=m.group(1).strip()))
            continue

        if line.lower() == "end":
            events.append(_Msg("close"))
            continue

        # A->>B: text   |   A-->>B: text (dashed return)
        m = re.match(r"(\S+?)\s*(-->>|->>|-->|->)\s*(\S+?)\s*:\s*(.+)$", line)
        if m:
            frm, arrow, to, text = m.group(1), m.group(2), m.group(3), m.group(4)
            note_actor(frm)
            note_actor(to)
            events.append(
                _Msg("msg", frm=frm, to=to, text=text.strip(),
                     dashed=arrow.startswith("--"))
            )
            continue

        raise Unsupported(f"sequenceDiagram: {line!r}")

    return actors, events


def _render_sequence(src: str, path: Path) -> None:
    actors, events = _parse_sequence(src)
    actors = [(k, _safe(lbl)) for k, lbl in actors]
    for e in events:
        e.text, e.label = _safe(e.text), _safe(e.label)

    f_hdr = _font(11, bold=True)
    f_msg = _font(9)
    f_note = _font(8, italic=True)
    f_frame = _font(8, bold=True)

    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))

    # Column width is set by the widest thing that must fit in one: the actor
    # box, or the longest single-hop message label.
    col_w = max(_text_w(probe, lbl, f_hdr) for _, lbl in actors) + 34 * SCALE
    for e in events:
        if e.kind == "msg":
            span = abs([a for a, _ in actors].index(e.to) - [a for a, _ in actors].index(e.frm)) or 1
            need = (_text_w(probe, e.text, f_msg) + 24 * SCALE) / span
            col_w = max(col_w, int(need))
    col_w = min(col_w, 330 * SCALE)

    pad = 26 * SCALE
    hdr_h = 34 * SCALE
    row = 34 * SCALE
    note_row = 30 * SCALE

    xs = [pad + i * col_w + col_w // 2 for i in range(len(actors))]
    width = pad * 2 + col_w * len(actors)

    # Pre-measure height, allowing for frame padding.
    y = pad + hdr_h + 16 * SCALE
    depth = 0
    for e in events:
        if e.kind == "open":
            y += 20 * SCALE
            depth += 1
        elif e.kind == "else":
            y += 18 * SCALE
        elif e.kind == "close":
            y += 10 * SCALE
            depth = max(0, depth - 1)
        elif e.kind == "note":
            y += note_row * len(_lines(e.text))
        else:
            y += row
    height = y + pad

    img = Image.new("RGB", (width, height), WHITE)
    d = ImageDraw.Draw(img)

    # actor boxes + lifelines
    for (key, label), x in zip(actors, xs):
        w = _text_w(d, label, f_hdr) + 20 * SCALE
        d.rectangle(
            [x - w // 2, pad, x + w // 2, pad + hdr_h],
            fill=FILL, outline=ACCENT, width=STROKE * SCALE)
        d.text((x, pad + hdr_h // 2), label, font=f_hdr, fill=INK, anchor="mm")
        # Dashed lifeline, as the notation has it. Solid reads as a thing
        # that exists for the whole page rather than as elapsing time.
        yy = pad + hdr_h
        while yy < height - pad:
            d.line([x, yy, x, min(yy + 5 * SCALE, height - pad)],
                   fill=FRAME, width=STROKE * SCALE)
            yy += 9 * SCALE

    def arrow(x1, y1, x2, colour, dashed):
        if dashed:
            step, on = 7 * SCALE, 4 * SCALE
            x = min(x1, x2)
            while x < max(x1, x2):
                d.line([x, y1, min(x + on, max(x1, x2)), y1], fill=colour, width=1 * SCALE)
                x += step
        else:
            d.line([x1, y1, x2, y1], fill=colour, width=STROKE * SCALE)
        h = 5 * SCALE
        tip = x2
        back = tip - h if x2 > x1 else tip + h
        d.polygon([(tip, y1), (back, y1 - h // 1.6), (back, y1 + h // 1.6)], fill=colour)

    idx = {a: i for i, (a, _) in enumerate(actors)}
    y = pad + hdr_h + 16 * SCALE
    stack: list[tuple[int, str]] = []

    for e in events:
        if e.kind == "open":
            stack.append((y, e.label))
            y += 20 * SCALE
        elif e.kind == "else":
            # Dashed, which is how an alt fragment separates its branches.
            xx = pad + 6 * SCALE
            while xx < width - pad - 6 * SCALE:
                d.line([xx, y, min(xx + 6 * SCALE, width - pad - 6 * SCALE), y],
                       fill=FRAME, width=STROKE * SCALE)
                xx += 10 * SCALE
            if e.label:
                lw = _text_w(d, "else  " + e.label, f_frame)
                d.rectangle([pad + 10 * SCALE, y - 7 * SCALE,
                             pad + 16 * SCALE + lw, y + 7 * SCALE], fill=WHITE)
                d.text((pad + 13 * SCALE, y), "else  " + e.label,
                       font=f_frame, fill=MUTED, anchor="lm")
            y += 18 * SCALE
        elif e.kind == "close":
            top, label = stack.pop()
            d.rectangle([pad + 6 * SCALE, top, width - pad - 6 * SCALE, y + 4 * SCALE],
                        outline=FRAME, width=1 * SCALE)
            lw = _text_w(d, label, f_frame)
            d.rectangle([pad + 6 * SCALE, top, pad + 18 * SCALE + lw, top + 15 * SCALE],
                        fill=FILL, outline=FRAME, width=1 * SCALE)
            d.text((pad + 12 * SCALE, top + 7 * SCALE), label,
                   font=f_frame, fill=MUTED, anchor="lm")
            y += 10 * SCALE
        elif e.kind == "note":
            ls = _lines(e.text)
            cols = [xs[idx[o]] for o in e.over if o in idx]
            cx = sum(cols) // len(cols)
            w = max(_text_w(d, l, f_note) for l in ls) + 18 * SCALE
            h = note_row * len(ls)
            d.rectangle([cx - w // 2, y, cx + w // 2, y + h - 6 * SCALE],
                        fill=NOTE_FILL, outline=NOTE_EDGE, width=1 * SCALE)
            for i, l in enumerate(ls):
                d.text((cx, y + (i + 0.5) * (h - 6 * SCALE) / len(ls)), l,
                       font=f_note, fill=INK, anchor="mm")
            y += h
        else:
            x1, x2 = xs[idx[e.frm]], xs[idx[e.to]]
            colour = RETURN if e.dashed else ACCENT
            d.text(((x1 + x2) // 2, y - 9 * SCALE), e.text,
                   font=f_msg, fill=MUTED if e.dashed else INK, anchor="mm")
            arrow(x1, y + 5 * SCALE, x2, colour, e.dashed)
            y += row

    img.resize((width // SCALE, height // SCALE), Image.LANCZOS).save(path)


# --------------------------------------------------------------------------
# graph TD / LR
# --------------------------------------------------------------------------


def _parse_graph(src: str):
    """Returns (direction, groups, edges). A group is (title, [node keys])."""
    head = src.splitlines()[0].strip()
    direction = "LR" if head.upper().endswith("LR") else "TD"

    labels: dict[str, str] = {}
    groups: list[tuple[str, list[str]]] = []
    loose: list[str] = []
    edges: list[tuple[str, str, str, bool]] = []
    cur: list[str] | None = None
    cur_title = ""

    node_re = re.compile(r'([A-Za-z_][\w]*)\s*\[\(?"?(.*?)"?\)?\]')

    def declare(key: str, label: str | None = None) -> str:
        if label:
            labels.setdefault(key, label)
        labels.setdefault(key, key)
        bucket = cur if cur is not None else loose
        if key not in bucket and not any(key in g for _, g in groups) and key not in loose:
            bucket.append(key)
        return key

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line or line.startswith("%%") or line.startswith("style "):
            continue

        # The id must stop at '['. With \S+ a single-word quoted title such as
        # subgraph Ext["External"] matches greedily to the end of the line and
        # never backtracks, so the raw syntax ends up drawn as the title.
        m = re.match(r'subgraph\s+([^\s\[]+)(?:\s*\["?(.*?)"?\])?$', line)
        if m:
            cur_title = (m.group(2) or m.group(1)).strip()
            cur = []
            continue
        if line == "end":
            if cur is not None:
                groups.append((cur_title, cur))
            cur, cur_title = None, ""
            continue

        # An edge line; may also declare its endpoints inline.
        m = re.match(r"^(.*?)\s*(-\.->|-->)\s*(?:\|(.*?)\|)?\s*(.*)$", line)
        if m:
            left, arrow, elabel, right = m.groups()
            dotted = arrow.startswith("-.")

            def keys(part: str) -> list[str]:
                out = []
                for chunk in part.split("&"):
                    chunk = chunk.strip()
                    if not chunk:
                        continue
                    nm = node_re.match(chunk)
                    if nm:
                        out.append(declare(nm.group(1), _lines(nm.group(2)) and nm.group(2)))
                    else:
                        out.append(declare(re.sub(r"\W.*$", "", chunk)))
                return out

            for a in keys(left):
                for b in keys(right):
                    edges.append((a, b, (elabel or "").strip(), dotted))
            continue

        nm = node_re.match(line)
        if nm:
            declare(nm.group(1), nm.group(2))
            continue

        raise Unsupported(f"graph: {line!r}")

    if loose:
        groups.append(("", loose))
    return direction, groups, edges, labels


def _parse_class(src: str):
    """classDiagram -> the same (direction, groups, edges, labels) shape.

    A class box is a node whose label is its name followed by its attributes,
    which is what the graph renderer already draws. Reusing that layout is
    worth more than a second one that has to be debugged separately.
    """
    members: dict[str, list[str]] = {}
    order: list[str] = []
    edges: list[tuple[str, str, str, bool]] = []
    cur = None

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue

        m = re.match(r"class\s+(\w+)\s*\{$", line)
        if m:
            cur = m.group(1)
            members.setdefault(cur, [])
            if cur not in order:
                order.append(cur)
            continue
        if line == "}":
            cur = None
            continue
        if cur:
            members[cur].append(re.sub(r"^[+\-#]\s*", "", line))
            continue

        m = re.match(r"class\s+(\w+)$", line)
        if m:
            members.setdefault(m.group(1), [])
            if m.group(1) not in order:
                order.append(m.group(1))
            continue

        # A "1" --> "*" B : label     (quoted multiplicities are optional)
        m = re.match(
            r'(\w+)\s*(?:"([^"]*)"\s*)?(<\|--|\*--|o--|-->|--|\.\.>)\s*'
            r'(?:"([^"]*)"\s*)?(\w+)\s*(?::\s*(.*))?$',
            line)
        if m:
            a, ma, _arrow, mb, b, lab = m.groups()
            for n in (a, b):
                members.setdefault(n, [])
                if n not in order:
                    order.append(n)
            bits = [p for p in [ma, lab, mb] if p]
            edges.append((a, b, "  ".join(bits), False))
            continue

        raise Unsupported(f"classDiagram: {line!r}")

    labels = {
        k: "<br/>".join([k] + (["-" * 16] if members[k] else []) + members[k])
        for k in order
    }
    return "TD", [("", order)], edges, labels


def _parse_state(src: str):
    """stateDiagram-v2 -> the same shape. [*] becomes start/end markers."""
    order: list[str] = []
    edges: list[tuple[str, str, str, bool]] = []
    labels: dict[str, str] = {}

    def note(key: str, label: str | None = None):
        if key not in order:
            order.append(key)
        labels.setdefault(key, label or key)

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line or line.startswith("%%") or line.startswith("direction "):
            continue
        m = re.match(r"(\S+)\s*-->\s*(\S+)\s*(?::\s*(.*))?$", line)
        if m:
            a, b, lab = m.groups()
            # One start and one end, however many [*] edges there are.
            # Numbering them produced three separate "end" boxes for a state
            # machine that has one terminal state.
            if a == "[*]":
                a = "__start"
                note(a, "start")
            else:
                note(a)
            if b == "[*]":
                b = "__end"
                note(b, "end")
            else:
                note(b)
            edges.append((a, b, (lab or "").strip(), False))
            continue
        m = re.match(r"state\s+\"(.+?)\"\s+as\s+(\S+)$", line)
        if m:
            note(m.group(2), m.group(1))
            continue
        raise Unsupported(f"stateDiagram: {line!r}")

    # One state per row. A state machine's value is in its transition
    # labels, and those need somewhere to go: stacked vertically, every
    # edge sits at its own height and its label has the whole width of the
    # image beside it. Laid out in a grid they overlap and truncate.
    return "TD", [("", order)], edges, labels


def _render_graph(src: str, path: Path) -> None:
    head = src.strip().split("\n", 1)[0].strip()
    if head.startswith("classDiagram"):
        direction, groups, edges, labels = _parse_class(src)
    elif head.startswith("stateDiagram"):
        direction, groups, edges, labels = _parse_state(src)
    else:
        direction, groups, edges, labels = _parse_graph(src)

    # One place, so no drawing path can reach the font with a character it
    # cannot render.
    groups = [(_safe(t), keys) for t, keys in groups]
    edges = [(a, b, _safe(lab), dotted) for a, b, lab, dotted in edges]
    labels = {k: _safe(v) for k, v in labels.items()}

    f_node = _font(9)
    f_title = _font(9, bold=True)
    f_edge = _font(7.5)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))

    # Node boxes are uniform per column so the picture reads as a diagram
    # rather than a ransom note.
    def node_size(key: str) -> tuple[int, int]:
        ls = _lines(labels[key])
        w = max(_text_w(probe, l, f_node) for l in ls) + 22 * SCALE
        return w, (16 * SCALE * len(ls)) + 14 * SCALE

    pad = 24 * SCALE
    # Rows need to be far enough apart that the edge labels crossing between
    # them have somewhere to sit. With a 20pt gap, four relationships
    # arriving at one row put four labels in the same thin band and they
    # crowd each other however cleverly they are placed.
    labelled = any(lab for _, _, lab, _ in edges)
    gap_x = 26 * SCALE
    gap_y = (78 if labelled and direction in ("TD", "TD1") else 20) * SCALE
    grp_pad = 14 * SCALE
    title_h = 18 * SCALE

    # Lay each group out as a row of nodes (LR) or a wrapped grid (TD),
    # stacking the groups along the flow direction.
    placed: dict[str, tuple[int, int, int, int]] = {}
    boxes: list[tuple[str, int, int, int, int]] = []

    per_row = 1 if direction == "TD1" else (3 if direction == "TD" else 99)
    vertical_stack = direction == "TD1"
    y = pad
    max_right = 0
    for title, keys in groups:
        if not keys:
            continue
        rows: list[list[str]] = []
        for k in keys:
            if not rows or len(rows[-1]) >= per_row:
                rows.append([])
            rows[-1].append(k)

        inner_top = y + (title_h if title else 0) + grp_pad
        cy = inner_top
        widest = 0
        for r in rows:
            sizes = [node_size(k) for k in r]
            rh = max(h for _, h in sizes)
            cx = pad + grp_pad
            for k, (w, h) in zip(r, sizes):
                placed[k] = (cx, cy + (rh - h) // 2, w, h)
                cx += w + gap_x
            widest = max(widest, cx - gap_x)
            cy += rh + gap_y
        gh = cy - gap_y - y + grp_pad
        # Room under the last row for edges that are routed below it rather
        # than straight through the boxes in between.
        if len(keys) > 2:
            gh += 36 * SCALE
        gw = widest - pad + grp_pad
        boxes.append((title, pad, y, gw, gh))
        max_right = max(max_right, pad + gw)
        y += gh + 26 * SCALE

    width = max_right + pad
    height = y - 26 * SCALE + pad
    if vertical_stack:
        # Room to the right of the column for the transition labels, which
        # are placed beside their arrow rather than on it.
        longest = max((_text_w(probe, lab, f_edge)
                       for _, _, lab, _ in edges if lab), default=0)
        width += longest + 40 * SCALE

    img = Image.new("RGB", (width, height), WHITE)
    d = ImageDraw.Draw(img)

    for title, gx, gy, gw, gh in boxes:
        # A boundary is only drawn when it bounds something named. A class
        # diagram has no grouping, and an unlabelled dashed rectangle round
        # the whole picture says nothing while looking like it should.
        if not title:
            continue
        _dashed_box(d, gx, gy, gx + gw, gy + gh, FRAME)
        d.text((gx + grp_pad, gy + title_h // 2 + 2 * SCALE), title,
               font=f_title, fill=MUTED, anchor="lm")

    import math

    def draw_path(pts, colour, dotted):
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            if dotted:
                n = max(2, int(math.hypot(x2 - x1, y2 - y1) / (7 * SCALE)))
                for i in range(0, n, 2):
                    d.line([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n,
                            x1 + (x2 - x1) * (i + 1) / n, y1 + (y2 - y1) * (i + 1) / n],
                           fill=colour, width=1 * SCALE)
            else:
                d.line([x1, y1, x2, y2], fill=colour, width=1 * SCALE)
        (px, py), (qx, qy) = pts[-2], pts[-1]
        ang = math.atan2(qy - py, qx - px)
        h = 6 * SCALE
        d.polygon([
            (qx, qy),
            (qx - h * math.cos(ang - 0.42), qy - h * math.sin(ang - 0.42)),
            (qx - h * math.cos(ang + 0.42), qy - h * math.sin(ang + 0.42)),
        ], fill=colour)

    # Edges first so boxes sit on top of the lines.
    edge_labels: list[tuple[int, int, str]] = []
    level = 0
    for a, b, elabel, dotted in edges:
        if a not in placed or b not in placed:
            continue
        ax, ay, aw, ah = placed[a]
        bx, by, bw, bh = placed[b]
        same_row = abs((ay + ah // 2) - (by + bh // 2)) < max(ah, bh) // 2

        # Route below the row only when a box is genuinely in the way.
        # Judging it by distance instead sent neighbouring states on a
        # detour, which made a simple A -> B transition look like an
        # exception path.
        lo, hi = min(ax + aw, bx + bw), max(ax, bx)
        blocked = same_row and any(
            k not in (a, b)
            and abs((oy + oh // 2) - (ay + ah // 2)) < max(ah, oh) // 2
            and ox < hi and lo < ox + ow
            for k, (ox, oy, ow, oh) in placed.items())

        if blocked:
            # Drop below the row and come back up, staggering the depth so
            # several such edges stay followable.
            level = (level + 1) % 3
            depth = ay + ah + (10 + level * 9) * SCALE
            p1 = (ax + aw // 2, ay + ah)
            p2 = (bx + bw // 2, by + bh)
            pts = [p1, (p1[0], depth), (p2[0], depth), p2]
            mx, my = (p1[0] + p2[0]) // 2, depth
        else:
            p1 = (ax + aw // 2, ay + ah)
            p2 = (bx + bw // 2, by)
            if by + bh <= ay:  # target is above
                p1, p2 = (ax + aw // 2, ay), (bx + bw // 2, by + bh)
            elif same_row:
                if bx > ax:
                    p1, p2 = (ax + aw, ay + ah // 2), (bx, by + bh // 2)
                else:
                    p1, p2 = (ax, ay + ah // 2), (bx + bw, by + bh // 2)
            # Orthogonal, never diagonal. A sloping connector is the single
            # thing that stops one of these reading as a drawn UML diagram:
            # leave the source downward, turn once at the midpoint, arrive
            # at the target from directly above.
            if p1[0] == p2[0] or same_row:
                pts = [p1, p2]
            else:
                # Stagger the turn. Several edges leaving one box share a
                # midpoint, and with the same turn height their horizontal
                # runs lie on top of each other - three branches out of one
                # state merged into a single line that went nowhere
                # identifiable.
                level = (level + 1) % 3
                midy = (p1[1] + p2[1]) // 2 + (level - 1) * 7 * SCALE
                midy = max(p1[1] + 4 * SCALE, min(midy, p2[1] - 4 * SCALE))
                pts = [p1, (p1[0], midy), (p2[0], midy), p2]
            mx, my = (p1[0] + p2[0]) // 2, (p1[1] + p2[1]) // 2

        colour = MUTED if dotted else ACCENT
        draw_path(pts, colour, dotted)
        if elabel:
            edge_labels.append((pts, elabel))

    for key, (x, yy, w, h) in placed.items():
        d.rectangle([x, yy, x + w, yy + h],
                    fill=FILL, outline=ACCENT, width=STROKE * SCALE)
        ls = _lines(labels[key])
        for i, l in enumerate(ls):
            cy = yy + (i + 0.5) * h / len(ls)
            # A row of hyphens is the compartment divider of a class box.
            # Drawing it as a rule rather than as text is both what the
            # notation means and what it is supposed to look like.
            if set(l) == {"-"} and len(l) > 2:
                d.line([x, cy, x + w, cy], fill=ACCENT, width=STROKE * SCALE)
                continue
            d.text((x + w // 2, cy), l, font=f_node, fill=INK, anchor="mm")

    # Last, after the lines AND the boxes. Drawn before the boxes, a label
    # near a node is painted over and half of it disappears. Labels also
    # avoid each other and the boxes: several edges leaving one node put
    # their midpoints close together, and an unreadable label is easy to
    # miss when only the picture is checked.
    taken: list[tuple[float, float, float, float]] = [
        (x, yy, x + w, yy + h) for x, yy, w, h in placed.values()
    ]
    col_right = max((x + w for x, _, w, _ in placed.values()), default=0)

    def free(r):
        # Inside the canvas as well as clear of everything placed. Without
        # the bounds test a crowded label steps off the edge of the image
        # and disappears entirely, which is worse than overlapping.
        if r[0] < 2 * SCALE or r[1] < 2 * SCALE:
            return False
        if r[2] > width - 2 * SCALE or r[3] > height - 2 * SCALE:
            return False
        return not any(r[0] < o[2] and o[0] < r[2] and r[1] < o[3] and o[1] < r[3]
                       for o in taken)

    for pts, elabel in edge_labels:
        lw = _text_w(d, elabel, f_edge)
        (ax, ay), (bx, by) = pts[0], pts[-1]

        if vertical_stack:
            # Beside the arrow, not on it: one state per row means the
            # whole width to the right of the column is free. Measured from
            # the widest box's right edge, not from the arrow - the arrow
            # runs down the middle of the column, so offsetting from it
            # puts short labels inside the boxes.
            cx = col_right + lw / 2 + 14 * SCALE
            cy = (ay + by) / 2
            r = (cx - lw / 2 - 3 * SCALE, cy - 7 * SCALE,
                 cx + lw / 2 + 3 * SCALE, cy + 7 * SCALE)
            taken.append(r)
            d.rectangle(list(r), fill=WHITE)
            d.text((cx, cy), elabel, font=f_edge, fill=MUTED, anchor="mm")
            continue

        # Along the edge first, then stepped off it. Where many edges meet
        # one box every point on the line is already taken, and a label
        # just beside the line still reads as belonging to it.
        dx, dy = bx - ax, by - ay
        length = max(1.0, (dx * dx + dy * dy) ** 0.5)
        nx, ny = -dy / length, dx / length
        def overlap(r):
            """Area of r covered by something already placed."""
            total = 0.0
            for o in taken:
                w_ = min(r[2], o[2]) - max(r[0], o[0])
                h_ = min(r[3], o[3]) - max(r[1], o[1])
                if w_ > 0 and h_ > 0:
                    total += w_ * h_
            return total

        best = None
        fallback = None
        for off in (0, 13 * SCALE, -13 * SCALE, 26 * SCALE, -26 * SCALE,
                    40 * SCALE, -40 * SCALE, 56 * SCALE, -56 * SCALE):
            for t in (0.5, 0.35, 0.65, 0.22, 0.78, 0.12, 0.88):
                cx = ax + dx * t + nx * off
                cy = ay + dy * t + ny * off
                r = (cx - lw / 2 - 3 * SCALE, cy - 7 * SCALE,
                     cx + lw / 2 + 3 * SCALE, cy + 7 * SCALE)
                if free(r):
                    best = (cx, cy, r)
                    break
                # Keep the least-bad on-canvas position. Falling back to a
                # fixed point instead loses the label under whichever one
                # is drawn next, so it vanishes rather than crowds.
                if (2 * SCALE < r[0] and 2 * SCALE < r[1]
                        and r[2] < width - 2 * SCALE and r[3] < height - 2 * SCALE):
                    score = overlap(r)
                    if fallback is None or score < fallback[0]:
                        fallback = (score, cx, cy, r)
            if best:
                break
        if best is None:
            if fallback is None:
                cx, cy = (ax + bx) / 2, (ay + by) / 2
                best = (cx, cy, (cx - lw / 2 - 3 * SCALE, cy - 7 * SCALE,
                                 cx + lw / 2 + 3 * SCALE, cy + 7 * SCALE))
            else:
                best = fallback[1:]
        cx, cy, r = best
        taken.append(r)
        d.rectangle(list(r), fill=WHITE)
        d.text((cx, cy), elabel, font=f_edge, fill=MUTED, anchor="mm")


    img.resize((width // SCALE, height // SCALE), Image.LANCZOS).save(path)


# --------------------------------------------------------------------------
# erDiagram -> HTML
# --------------------------------------------------------------------------

_CARD = {
    "||--o{": "one to many",
    "||--|{": "one to many (required)",
    "}o--o{": "many to many",
    "}|--|{": "many to many (required)",
    "||--||": "one to one",
}


def _wrappable(s: str) -> str:
    """Give a long enum list somewhere to break.

    An enum note is written the way Mermaid writes it -
    SCHEDULED|DUE|TAKEN|MISSED|SKIPPED - which is one unbreakable word as far
    as the PDF converter is concerned, so it runs straight out through the
    right-hand edge of the cell. There is no reliable word-wrap property in
    xhtml2pdf, so the break opportunity has to be a real space. A thin space
    would be tidier and has no glyph in the base-14 fonts.
    """
    return html.escape(s).replace("|", " | ")


def _render_er_html(src: str) -> str:
    rels: list[tuple[str, str, str, str]] = []
    ents: list[tuple[str, list[tuple[str, str, str, str]]]] = []
    cur_name, cur_rows, in_ent = "", [], False

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line:
            continue
        if in_ent:
            if line == "}":
                ents.append((cur_name, cur_rows))
                in_ent, cur_name, cur_rows = False, "", []
                continue
            m = re.match(r'(\S+)\s+(\S+)(?:\s+(PK|FK|UK))?(?:\s+"(.*)")?$', line)
            if m:
                cur_rows.append((m.group(2), m.group(1), m.group(3) or "", m.group(4) or ""))
            continue
        m = re.match(r"(\S+)\s*\{$", line)
        if m:
            in_ent, cur_name, cur_rows = True, m.group(1), []
            continue
        m = re.match(r'(\S+)\s+(\S+)\s+(\S+)\s*:\s*"?(.*?)"?$', line)
        if m:
            a, card, b, label = m.groups()
            rels.append((a, _CARD.get(card, card), b, label))
            continue
        raise Unsupported(f"erDiagram: {line!r}")

    out = ['<p class="note">Entity-relationship model, rendered as tables so '
           'the field names stay searchable.</p>']
    out.append('<table><thead><tr><th>Relationship</th><th>Cardinality</th>'
               "<th>Reading</th></tr></thead><tbody>")
    for a, card, b, label in rels:
        out.append(
            # ASCII arrow on purpose: the base-14 PDF fonts have no glyph for
            # U+2192 and it prints as a blank box.
            f"<tr><td>{html.escape(a)} -&gt; {html.escape(b)}</td>"
            f"<td>{html.escape(card)}</td><td>{html.escape(label)}</td></tr>")
    out.append("</tbody></table>")

    for name, rows in ents:
        out.append(f"<p><b>{html.escape(name)}</b></p>")
        # Explicit column widths. Left to itself the converter divides the
        # width evenly, and the Note column - the only one holding a
        # sentence - is the one that runs out.
        out.append('<table><colgroup><col width="26%" /><col width="16%" />'
                   '<col width="10%" /><col width="48%" /></colgroup>'
                   "<thead><tr><th>Field</th><th>Type</th><th>Key</th>"
                   "<th>Note</th></tr></thead><tbody>")
        for fld, typ, key, note in rows:
            out.append(
                f"<tr><td>{html.escape(fld)}</td><td>{html.escape(typ)}</td>"
                f"<td>{html.escape(key)}</td><td>{_wrappable(note)}</td></tr>")
        out.append("</tbody></table>")
    return "\n".join(out)


# --------------------------------------------------------------------------
# entry point used by build_report
# --------------------------------------------------------------------------

# Letter page, 2.0/2.2cm margins: about 488pt of text width and 673pt of
# height. Leave a little back for the caption underneath.
MAX_W = 470
MAX_H = 600

LABELS = {
    "graph TD": "Module dependency diagram",
    "graph LR": "Runtime container diagram",
    "erDiagram": "Entity-relationship model",
    "sequenceDiagram": "Sequence diagram",
    "classDiagram": "Class diagram",
    "stateDiagram-v2": "State diagram",
}


def render_block(body: str, out_dir: Path, stem: str) -> str:
    """Render one ```mermaid block. Returns the HTML to splice in."""
    kind = body.strip().split("\n", 1)[0].strip()
    digest = hashlib.sha1(body.encode()).hexdigest()[:10]

    if kind.startswith("erDiagram"):
        return _render_er_html(body)

    out_dir.mkdir(parents=True, exist_ok=True)
    png = out_dir / f"{stem}-{digest}.png"
    if kind.startswith("sequenceDiagram"):
        _render_sequence(body, png)
    elif kind.startswith(("graph", "flowchart", "classDiagram", "stateDiagram")):
        _render_graph(body, png)
    else:
        raise Unsupported(f"diagram kind {kind!r}")

    with Image.open(png) as im:
        w, h = im.size
    # Keep inside the text column. The src stays relative to the document's
    # base path: xhtml2pdf confines local reads to that directory, and the
    # confinement is worth keeping rather than switching off for an image we
    # just wrote ourselves.
    #
    # Height matters as much as width. xhtml2pdf scales an image to the width
    # it is given and keeps the aspect ratio, so a tall diagram sized only by
    # width runs off the bottom of the page - the module graph is taller than
    # it is wide and came out at 902pt in a 673pt text area.
    shown = min(w, MAX_W)
    if shown * h / w > MAX_H:
        shown = int(MAX_H * w / h)
    caption = LABELS.get(kind, "Diagram")
    rel = f"{out_dir.name}/{png.name}"
    return (f'<div><img src="{rel}" width="{shown}" />'
            f'<p class="note">{html.escape(caption)}</p></div>')
