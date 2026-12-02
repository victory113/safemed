"""Draw low-fidelity wireframes of the SafeMed screens.

These are **reconstructions**. SafeMed's interface was built directly against
its accessibility constraints rather than through a sketch-wireframe-mockup
pipeline, so no wireframes existed during the design phase. These were drawn
afterwards from the delivered screens, and the report says so where it shows
them. They are deliberately low fidelity - grey boxes, no colour, no real
copy beyond labels - because a wireframe that looks like a finished screen
invites the reader to mistake it for one.

Run standalone:

    docker compose exec api python -m scripts.render_wireframes
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

from scripts.render_diagrams import SCALE, _font, _text_w

LINE = (120, 132, 140)
SOFT = (176, 186, 193)
BOX = (238, 241, 243)
TEXT = (60, 70, 78)
GHOST = (150, 160, 168)
WHITE = (255, 255, 255)

W, H = 420, 560  # logical points per screen


class Sheet:
    def __init__(self, title: str):
        self.img = Image.new("RGB", (W * SCALE, H * SCALE), WHITE)
        self.d = ImageDraw.Draw(self.img)
        self.title = title
        self.d.rectangle([0, 0, W * SCALE - 1, H * SCALE - 1],
                         outline=SOFT, width=1 * SCALE)

    # all coordinates below are logical points, scaled on the way in
    def box(self, x, y, w, h, fill=None, outline=LINE, r=4):
        self.d.rounded_rectangle(
            [x * SCALE, y * SCALE, (x + w) * SCALE, (y + h) * SCALE],
            radius=r * SCALE, fill=fill, outline=outline, width=1 * SCALE)

    def text(self, x, y, s, size=10, bold=False, colour=TEXT, anchor="lt"):
        self.d.text((x * SCALE, y * SCALE), s, font=_font(size, bold=bold),
                    fill=colour, anchor=anchor)

    def label(self, x, y, w, h, s, size=10, bold=False, colour=TEXT):
        self.d.text(((x + w / 2) * SCALE, (y + h / 2) * SCALE), s,
                    font=_font(size, bold=bold), fill=colour, anchor="mm")

    def ghost_lines(self, x, y, w, n=2, gap=9, widths=(1.0, 0.7)):
        """Greeked body text - the wireframe convention for 'words go here'."""
        for i in range(n):
            ww = w * widths[i % len(widths)]
            yy = (y + i * gap) * SCALE
            self.d.line([x * SCALE, yy, (x + ww) * SCALE, yy],
                        fill=GHOST, width=2)

    def chrome(self):
        """Browser frame + app header, common to every screen."""
        self.box(0, 0, W, 26, fill=BOX, outline=SOFT, r=0)
        for i, cx in enumerate((12, 24, 36)):
            self.d.ellipse([(cx - 4) * SCALE, 9 * SCALE,
                            (cx + 4) * SCALE, 17 * SCALE], outline=SOFT,
                           width=1 * SCALE)
        self.box(52, 6, W - 64, 14, fill=WHITE, outline=SOFT, r=3)
        self.text(58, 9, "safemed.local", size=8, colour=GHOST)
        self.box(0, 26, W, 34, fill=WHITE, outline=SOFT, r=0)
        self.text(16, 36, "SafeMed", size=13, bold=True)

    def save(self, path: Path):
        self.img.resize((W, H), Image.LANCZOS).save(path)


def _login() -> Sheet:
    s = Sheet("login")
    s.chrome()
    s.label(0, 90, W, 20, "Sign in", size=15, bold=True)
    s.label(0, 112, W, 14, "Medication safety monitoring", size=9, colour=GHOST)

    y = 150
    for field in ("Email", "Password"):
        s.text(60, y, field, size=9, bold=True)
        s.box(60, y + 14, W - 120, 30)
        y += 60
    s.box(60, y, W - 120, 32, fill=BOX)
    s.label(60, y, W - 120, 32, "Sign in", size=11, bold=True)
    s.label(0, y + 44, W, 14, "Create an account", size=9, colour=GHOST)

    # The one thing this screen must get right.
    s.box(40, y + 86, W - 80, 54, outline=SOFT)
    s.text(52, y + 96, "ERROR REGION", size=8, bold=True, colour=GHOST)
    s.ghost_lines(52, y + 112, W - 104, n=2)
    s.text(52, y + 132, "plain language, never a blank screen",
           size=8, colour=GHOST)
    return s


def _patient() -> Sheet:
    s = Sheet("patient")
    s.chrome()
    s.text(16, 72, "Today", size=13, bold=True)
    s.text(W - 16, 74, "Maria  ·  sign out", size=9, colour=GHOST, anchor="rt")

    s.text(16, 100, "TODAY'S DOSES", size=8, bold=True, colour=GHOST)
    y = 116
    for _ in range(3):
        s.box(16, y, W - 32, 44)
        s.ghost_lines(28, y + 14, 150, n=2)
        s.box(W - 150, y + 9, 60, 26, fill=BOX)
        s.label(W - 150, y + 9, 60, 26, "Took it", size=8, bold=True)
        s.box(W - 84, y + 9, 60, 26)
        s.label(W - 84, y + 9, 60, 26, "Skipped", size=8, bold=True)
        y += 52

    s.text(16, y + 8, "SAFETY CHECKS", size=8, bold=True, colour=GHOST)
    y += 24
    for sev in ("SEVERE", "SEVERE", "MODERATE"):
        s.box(16, y, W - 32, 54)
        s.box(28, y + 10, 62, 16, fill=BOX)
        s.label(28, y + 10, 62, 16, sev, size=7, bold=True)
        s.ghost_lines(28, y + 36, W - 90, n=2, gap=8)
        s.text(W - 28, y + 16, "source", size=7, colour=GHOST, anchor="rt")
        y += 62

    s.text(16, y + 6, "Severity in words as well as colour. 18px body text, "
                      "44px targets.", size=7.5, colour=GHOST)
    return s


def _caregiver() -> Sheet:
    s = Sheet("caregiver")
    s.chrome()
    s.text(16, 72, "Elena — caregiver", size=13, bold=True)

    s.box(16, 98, W - 32, 40, fill=BOX)
    s.text(28, 106, "Maria  ·  access granted 12 Nov", size=9, bold=True)
    s.text(28, 120, "Serious alerts only", size=8, colour=GHOST)

    s.text(16, 152, "SERIOUS ALERTS  (3 of 10)", size=8, bold=True, colour=GHOST)
    y = 170
    for _ in range(3):
        s.box(16, y, W - 32, 56)
        s.box(28, y + 10, 56, 16, fill=BOX)
        s.label(28, y + 10, 56, 16, "SEVERE", size=7, bold=True)
        s.ghost_lines(28, y + 36, W - 90, n=2, gap=8)
        y += 64

    s.box(16, y + 10, W - 32, 46, outline=SOFT)
    s.text(28, y + 20, "The seven milder findings are not shown here.",
           size=8, bold=True, colour=GHOST)
    s.text(28, y + 34, "The server filters by severity on every request.",
           size=8, colour=GHOST)
    return s


SCREENS = {
    "wireframe-login": _login,
    "wireframe-patient": _patient,
    "wireframe-caregiver": _caregiver,
}


def render_all(out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for name, build in SCREENS.items():
        path = out_dir / f"{name}.png"
        build().save(path)
        written.append(path)
    return written


if __name__ == "__main__":
    for p in render_all(Path("/docs/diagrams")):
        print(f"wrote {p}")
