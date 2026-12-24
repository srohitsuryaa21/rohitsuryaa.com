"""Draws the logo of every app: a dark tile, one cream shape, one orange idea.

Run: python scripts/logos/logos.py OUTPUT_FOLDER   (no packages needed)
"""
import math
import sys
from pathlib import Path

C, O, K = "#ece8df", "#ff4d1f", "#171715"


def fill(d, c=C): return f'<path d="{d}" fill="{c}"/>'
def line(d, w=5, c=C): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def dot(x, y, r, c=C): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def box(x, y, w, h, r=0, c=C): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>'
def poly(pts, c=C): return f'<path d="M{" ".join(f"{x:g},{y:g}" for x, y in pts)}Z" fill="{c}" stroke="{c}" stroke-width="1.6" stroke-linejoin="round"/>'
def at(r, deg, cx=32, cy=32): a = math.radians(deg); return round(cx + r * math.sin(a), 2), round(cy - r * math.cos(a), 2)
def arc(r, a, b, w=5, c=C):
    (x, y), (u, v) = at(r, a), at(r, b)
    return line(f"M{x} {y}A{r} {r} 0 {int((b - a) % 360 > 180)} 1 {u} {v}", w, c)


blade = "M32 34C25.500 27 26 15 33.500 6.500C39.500 14 39 26 32 34Z"
iso = lambda x, h: [(x, 54 - (x - 34) * .5625), (x, 54 - (x - 34) * .5625 - h), (x + 4, 54 - (x - 30) * .5625 - h), (x + 4, 54 - (x - 30) * .5625)]
fin = lambda x: 50 - (x - 10) * 1.15
plane = "M33 0Q31 -5 17 -5L8 -5L-9 -29H-16L-7 -5L-24 -4L-30 -13H-34L-31 0L-34 13H-30L-24 4L-7 5L-16 29H-9L8 5L17 5Q31 5 33 0"

MARKS = {
    # a film resistor with its L shaped trim cut, made by the beam from above
    "jumo-laser-trimming": box(5, 24, 9, 28, 3) + box(50, 24, 9, 28, 3) + box(17, 24, 30, 28, 2) + line("M27 20V39.500H40", 11, K) + line("M27 8V39.500H40", 5, O),
    # three blades, one of them being pitched
    "windmill-pitch-prediction": fill(blade, O) + "".join(f'<g transform="rotate({a} 32 34)">{fill(blade)}</g>' for a in (120, 240)) + dot(32, 34, 6, K) + dot(32, 34, 3),
    # a parcel whose side is a rising forecast
    "supply-chain-intelligence": poly([(32, 10), (50, 20), (32, 30), (14, 20)], O) + poly([(14, 25.500), (29.500, 34), (29.500, 54), (14, 45.500)]) + "".join(poly(iso(x, h)) for x, h in ((34.500, 7), (40.500, 13), (46.500, 19))),
    # the concierge bell
    "luxury-concierge": fill("M12 43a19 19 0 0 1 38 0Z") + box(8, 46.500, 46, 6.500, 3.250) + box(28, 17, 6, 8, 1) + dot(31, 16.500, 4) + fill("M50 7C51 13.500 52.500 15 59 16C52.500 17 51 18.500 50 25C49 18.500 47.500 17 41 16C47.500 15 49 13.500 50 7Z", O),
    # a tail fin whose livery is a rising chart
    "airline-analytics": '<clipPath id="f"><path d="M8 54L30.500 13.500Q33 9 38 9H51Q55.500 9 55 13.500L50.500 50Q50 54 46 54Z"/></clipPath><g clip-path="url(#f)">' + fill("M0 0H64V64H0Z") + fill("M0 0H64V22L39 40.500L30 33.500L0 58Z", O) + line("M0 58L30 33.500L39 40.500L64 22", 4.500, K) + "</g>",
    # the power button, with a bolt for the switch
    "powerco-churn": arc(21, 38, 322, 6) + fill("M36 7L21 34H30.500L27 52L43 26H33.500Z", O),
    # a speech bubble that answers with figures
    "financial-chatbot": fill("M18 11H46A9 9 0 0 1 55 20V37A9 9 0 0 1 46 46H31L20 55V46H18A9 9 0 0 1 9 37V20A9 9 0 0 1 18 11Z") + box(19, 29, 6.500, 9, 1.500, K) + box(28.750, 24, 6.500, 14, 1.500, K) + box(38.500, 18, 6.500, 20, 1.500, O),
    # a document on a cable
    "mcp-document-chat": fill("M16 5H34L45 16V37A4 4 0 0 1 41 41H16A4 4 0 0 1 12 37V9A4 4 0 0 1 16 5Z") + line("M20.500 23H36.500M20.500 31H30", 4, K) + fill("M34 5L45 16H36A2 2 0 0 1 34 14Z", O) + line("M24 45V48A7 7 0 0 0 31 55H42", 5, O) + '<circle cx="49.500" cy="55" r="5" fill="none" stroke="#ff4d1f" stroke-width="4.500"/>',
    # a shield with the F cut out, one arm is the payment
    "finguard-payops": fill("M32 6L53 13.500V31C53 43.500 44.500 52.500 32 58C19.500 52.500 11 43.500 11 31V13.500Z") + fill("M23 19H43V25.500H29.500V45H23Z", K) + box(32.500, 29.500, 10.500, 6.500, 0, O),
    # a sprout growing inside a block
    "defi-farmer-platform": line("M32 8L52.500 20V44L32 56L11.500 44V20Z", 5) + line("M32 46V31", 4.500, O) + fill("M32 37C23.500 37 19 32 19 24.500C27.500 24.500 32 29 32 37Z", O) + fill("M32 31.500C32 23 36.500 18.500 45 18.500C45 27 40.500 31.500 32 31.500Z", O),
    # a clock made of linked records, the late plane is its hand
    "aviation-delay-ontology": arc(22, 0, 359.900, 4) + "".join(dot(*at(22, a), 8, K) + dot(*at(22, a), 5.500) for a in (0, 90, 180, 270)) + f'<g transform="translate(32 32) rotate(-45) scale(.5)">{fill(plane, O)}</g>',
    # a battery leaning into the corner
    "silverstone-telemetry": '<g transform="translate(8.500 0) skewX(-15)">' + '<rect x="8" y="18" width="42" height="28" rx="6" fill="none" stroke="#ece8df" stroke-width="5"/>' + box(54, 26, 5, 12, 2) + box(15.500, 25.500, 7, 13, 1.500) + box(25.500, 25.500, 7, 13, 1.500) + box(35.500, 25.500, 7, 13, 1.500, O) + "</g>",
    # one leaves the group
    "employee-attrition": "".join(dot(x, y, 5.200) for y in (22, 36.500, 51) for x in (13, 27.500, 42) if (x, y) != (42, 22)) + '<circle cx="42" cy="22" r="4.200" fill="none" stroke="#6f6c66" stroke-width="2" stroke-dasharray="2.600 2.600"/>' + dot(53, 11, 6.200, O),
    # live picture, sent both ways
    "aerolink": arc(15, 52, 128, 5) + arc(24, 48, 132, 5) + arc(15, 232, 308, 5) + arc(24, 228, 312, 5) + poly([(28, 24.500), (28, 39.500), (39, 32)], O),
    # a steering wheel that is also a chip
    "vehicle-control": line("M24.500 6V14M39.500 6V14M24.500 50V58M39.500 50V58M6 24.500H14M6 39.500H14M50 24.500H58M50 39.500H58", 5) + dot(32, 32, 24, K) + arc(18.500, 0, 359.900, 6) + line("M15 32H49M32 32V49", 5.500) + dot(32, 32, 9, K) + dot(32, 32, 6, O),
    # a cart whose basket is a shield
    "guardcart": line("M7 11H12.500L17.500 20", 5) + fill("M15.500 16H56L53 30C51 38.500 44.500 43 36.500 46C28.500 43 22 38.500 20 30Z") + line("M29.500 29L34.500 34L43.500 24.500", 4.500, K) + dot(28, 53.500, 4.500, O) + dot(45, 53.500, 4.500, O),
}


def tile(name):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect x=".75" y=".75" width="78.500" height="78.500" rx="18" fill="{K}" stroke="#33312d" stroke-width="1.500"/>'
            f'<g transform="translate(8 8)">{MARKS[name]}</g></svg>\n')


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for n in MARKS: (out / f"{n}.svg").write_text(tile(n), encoding="utf-8", newline="\n")
    print(len(MARKS), "logos")
