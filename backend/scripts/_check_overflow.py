"""Report text drawn past the right margin of a submission PDF.

Why monospace only: extraction reads what is in the page, not where it was
drawn, so clipped text extracts perfectly and looks correct - it took a
screenshot to catch this the first time. Measuring position fixes that, but
only if the width estimate is trustworthy, and for a proportional face an
average advance is not: an ordinary justified line ends exactly at the
margin and a crude estimate flags it. A monospace face advances a
predictable 0.6 em, and in these documents every unbreakable identifier -
the actual failure mode - is set in `code` style, which is monospace. So
the check is restricted to where it can be believed.

Usage:  python -I /app/scripts/_check_overflow.py /docs/NAME.pdf [...]
        python -I /app/scripts/_check_overflow.py --selftest /docs/NAME.pdf
"""
import sys

from pypdf import PdfReader

LEFT = 62.4          # 2.2cm
RIGHT = 549.6        # 612 - 2.2cm
MONO_EM = 0.6
SLACK = 1.0


def overflows(path: str, right: float = RIGHT):
    hits = []
    for pageno, page in enumerate(PdfReader(path).pages, 1):
        found = []

        def visitor(text, cm, tm, font_dict, font_size):
            s = (text or "").strip()
            if not s:
                return
            name = ""
            if font_dict:
                base = font_dict.get("/BaseFont")
                name = str(base) if base else ""
            if "courier" not in name.lower() and "mono" not in name.lower():
                return
            x = tm[4] * cm[0] + tm[5] * cm[2] + cm[4]
            size = font_size * (cm[0] or 1.0)
            end = x + len(s) * size * MONO_EM
            if end > right + SLACK:
                found.append((round(x, 1), round(end, 1), s[:70]))

        page.extract_text(visitor_text=visitor)
        hits += [(pageno,) + f for f in found]
    return hits


def report(path, right=RIGHT, label=""):
    hits = overflows(path, right)
    name = path.rsplit("/", 1)[-1]
    if not hits:
        print(f"  {name:24} no monospace run past the margin{label}")
    else:
        print(f"  {name:24} {len(hits)} run(s) past the margin{label}")
        for pageno, x0, x1, s in hits[:8]:
            print(f"      page {pageno:3}  ends {x1} (limit {right})  {s}")
    return len(hits)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--selftest"]
    selftest = "--selftest" in sys.argv
    total = 0
    for p in args:
        total += report(p)
    if selftest:
        # A check that has only ever returned zero has not been shown to
        # work. Tighten the margin and confirm it fires.
        print("\n  self-test, margin pulled in to 300pt:")
        fired = sum(report(p, 300.0, " (tightened)") for p in args)
        print("  self-test PASSED" if fired else "  self-test FAILED - check is inert")
    sys.exit(1 if total else 0)
