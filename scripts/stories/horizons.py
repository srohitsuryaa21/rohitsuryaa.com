"""Paints the introduction: Chennai at sunrise to Fulda at dusk, as three parallax layers.

Run: python scripts/stories/horizons.py [sky|far|near]   (needs numpy, scipy and pillow)
Everything is computed here; no photos or outside artwork.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates

rng0 = np.random.default_rng(12)
TILE = gaussian_filter(rng0.standard_normal((512, 512)), 1.1, mode="wrap")
TILE /= TILE.std()


def noise(x, y, octaves=5, gain=.5):
    out, a, t = 0, 1, 0
    for o in range(octaves):
        out = out + a * map_coordinates(TILE, [np.asarray(y) * 2 ** o * 2 + 37 * o, np.asarray(x) * 2 ** o * 2 + 91 * o], order=1, mode="grid-wrap")
        t, a = t + a * a, a * gain
    return out / t ** .5


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ramp(x, stops):
    p, c = [s[0] for s in stops], np.array([[int(s[1][i:i + 2], 16) / 255 for i in (1, 3, 5)] for s in stops])
    return np.stack([np.interp(x, p, c[:, k]) for k in range(3)], -1)


def mix(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def curve(pts, n=24):
    """Catmull-Rom through the points."""
    p = np.array([pts[0], *pts, pts[-1]], float)
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(q) for q in out] + [tuple(p[-1])]


OUT = str(Path(__file__).parents[2] / "public" / "images" / "horizons") + "/"
H, HZ, Q = 900, 640, 1.5  # Q: the front layer is rendered sharper

def save(name, rgb, a=None):
    p = (np.clip(rgb if a is None else np.dstack([rgb, a]), 0, 1) * 255).astype("uint8")
    Image.fromarray(p, "RGB" if a is None else "RGBA").save(OUT + name, quality=86, method=5)

def sky():
    W = 2700
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    u, v = x / W, y / HZ
    dawn = ramp(np.clip(v, 0, 1), [(0, "#1c1310"), (.3, "#5e2614"), (.58, "#c8431d"), (.82, "#ff7d47"), (1, "#ffd3ac")])
    dusk = ramp(np.clip(v, 0, 1), [(0, "#0d0d0c"), (.42, "#17110f"), (.7, "#3b1810"), (.88, "#96331a"), (1, "#f0582b")])
    t = smooth(.30, .78, u)
    c = mix(dawn, dusk, t)
    sx, sy = 640, 560
    d = np.hypot(x - sx, y - sy)
    c += np.exp(-d / 210)[..., None] * [.50, .27, .13] + np.exp(-(d / 60) ** 2)[..., None] * [.5, .42, .32]
    n = noise(x / 420, y / 85 + 3, 6) + .35 * noise(x / 90, y / 30, 4)
    cl = smooth(.05, .75, n) * smooth(0, .25, v) * smooth(1.02, .8, v)
    lit = np.clip(noise(x / 420 - .03, y / 85 + 3.12, 6) - noise(x / 420, y / 85 + 3, 6), -.4, .4) * 1.4
    cc = mix(np.zeros_like(c) + [.93, .50, .30], np.zeros_like(c) + [.34, .14, .09], t) * (1 + lit)[..., None]
    c = mix(c, cc, cl * .62)
    c = mix(c, np.zeros_like(c) + [1, .95, .87], smooth(43, 40, d))
    rng = np.random.default_rng(5)
    st = np.zeros((H, W)); k = 420
    st[(rng.random(k) ** 1.4 * 420).astype(int), (W * (.55 + .45 * rng.random(k))).astype(int)] = rng.random(k) ** 3 * 9
    c += (gaussian_filter(st, .62) * smooth(.55, .8, u) * (1 - cl))[..., None]
    save("sky.webp", c)

def far():
    """Bay of Bengal on the left, the Rhoen hills on the right."""
    W = 3500
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    u = x / W
    dep = np.clip((y - HZ) / (H - HZ), 0, 1)
    w = noise(x / (30 + 190 * dep), y / (3 + 16 * dep), 5)
    sea = mix(np.zeros((H, W, 3)) + [.95, .47, .26], np.zeros((H, W, 3)) + [.075, .055, .048], smooth(0, .75, dep))
    sun = np.exp(-(np.abs(x - 830) / (34 + 260 * dep)) ** 2) * smooth(-.15, .5, w)
    sea = sea * (1 + .28 * w)[..., None] + sun[..., None] * [.95, .62, .42]
    a = smooth(HZ - 1, HZ + 1, y) * smooth(.60, .50, u + .02 * w)
    rgb = sea
    for i, (base, amp, col) in enumerate([(610, 90, "#7a3420"), (655, 80, "#45201a"), (705, 60, "#201411")]):
        rise = smooth(.40 + .04 * i, .70, u)
        top = H - (H - base + amp * (noise(x[0] / (420 - 90 * i) + 7 * i, np.zeros(W) + i, 5) + .35)) * rise[0]
        m = smooth(-1, 1.5, y - top[None])
        k = np.array([int(col[j:j + 2], 16) for j in (1, 3, 5)]) / 255
        tex = 1 + .16 * noise(x / 40, y / 22 + 9 * i, 4)
        g = (k * tex[..., None]) + (np.exp(-np.maximum(y - top[None], 0) / 60) * .10)[..., None] * [1, .45, .25]
        rgb = mix(rgb, g, m); a = np.maximum(a, m)
    fog = np.exp(-((y - 690) / 46) ** 2) * smooth(.38, .55, u) * .42 * smooth(-.6, .6, noise(x / 260, y / 40, 4))
    rgb = mix(rgb, np.zeros_like(rgb) + [.78, .34, .20], fog)
    save("far.webp", rgb, a)

def near():
    W, S = 4600, 2
    img = Image.new("L", (W * S, H * S)); win = Image.new("L", (W * S, H * S)); cut = Image.new("L", (W * S, H * S))
    d, l, k = ImageDraw.Draw(img), ImageDraw.Draw(win), ImageDraw.Draw(cut)
    P = lambda pts: [(a * S, b * S) for a, b in pts]
    box = lambda dr, x0, y0, x1, y1, f=255: dr.rectangle([x0 * S, y0 * S, x1 * S, y1 * S], fill=f)
    poly = lambda pts, dr=d, f=255: dr.polygon(P(pts), fill=f)
    ell = lambda cx, cy, rx, ry, dr=d, f=255: dr.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=f)
    rng = np.random.default_rng(8)
    # --- Chennai: ground, gopuram, lighthouse, palms, boats
    poly(curve([(-60, 780), (300, 770), (700, 778), (1150, 796), (1500, 830), (1760, 905)]) + [(-60, 905)])
    cx, yb = 560, 778
    w0, y0 = 300, yb
    box(d, cx - 170, yb - 74, cx + 170, yb + 6)
    box(k, cx - 26, yb - 58, cx + 26, yb + 6)
    y1 = yb - 74
    for i in range(9):
        hw = 148 - i * 11.6; h = 42 - i * 1.9
        poly([(cx - hw, y1), (cx + hw, y1), (cx + hw - 9, y1 - h), (cx - hw + 9, y1 - h)])
        box(d, cx - hw - 7, y1 - 5, cx + hw + 7, y1 + 2)
        n = max(3, int(hw / 11))
        poly([(cx - hw + 7, y1 - h + 7), (cx + hw - 7, y1 - h + 7), (cx + hw - 8, y1 - h + 1), (cx - hw + 8, y1 - h + 1)], k, 235)
        box(k, cx - hw, y1 + 2, cx + hw, y1 + 6, 235)
        for j in range(-n, n + 1):
            px = cx + j * (hw - 6) / n
            ell(px, y1 - 9, 5.2, 9)
            if abs(j) > 1: box(k, px + 5.4, y1 - h * .72, px + 7.2, y1 - 12, 230)
        box(k, cx - 8 + i * .4, y1 - h * .74, cx + 8 - i * .4, y1 - 9, 210)
        y1 -= h
    tw = 50
    poly(curve([(cx - tw, y1 + 2), (cx - tw - 6, y1 - 20), (cx - tw + 12, y1 - 46), (cx, y1 - 54), (cx + tw - 12, y1 - 46), (cx + tw + 6, y1 - 20), (cx + tw, y1 + 2)]))
    for j in range(-3, 4):
        ell(cx + j * 13, y1 - 54, 4, 5); poly([(cx + j * 13 - 2.4, y1 - 56), (cx + j * 13 + 2.4, y1 - 56), (cx + j * 13, y1 - 76)])
    lx = 1240
    poly([(lx - 21, 812), (lx + 21, 812), (lx + 14, 372), (lx - 14, 372)])
    for q in range(8): box(k, lx - 3, 420 + q * 46, lx + 3, 432 + q * 46, 200)
    poly([(lx - 34, 372), (lx + 34, 372), (lx + 27, 340), (lx - 27, 340)]); box(d, lx - 18, 306, lx + 18, 340)
    poly([(lx - 22, 306), (lx + 22, 306), (lx, 286)]); d.line(P([(lx, 288), (lx, 250)]), fill=255, width=3 * S)
    box(l, lx - 13, 312, lx + 13, 334)
    for x0, w, h in ((30, 90, 66), (128, 70, 92), (206, 84, 58), (300, 60, 82), (790, 92, 56), (890, 64, 78), (962, 100, 48), (1072, 70, 64)):
        box(d, x0, 785 - h, x0 + w, 800); box(d, x0 + 8, 785 - h - 7, x0 + 22, 785 - h)
        for a in range(int(w // 20)):
            for b in range(int(h // 24)):
                if rng.random() < .55: box(l, x0 + 7 + a * 20, 792 - h + b * 22, x0 + 14 + a * 20, 801 - h + b * 22, int(110 + 145 * rng.random()))
    def palm(px, py, h, lean, s):
        t = curve([(px, py), (px + lean * .25, py - h * .5), (px + lean, py - h)])
        for q, (a, b) in enumerate(t):
            r = s * (5.2 - 2.4 * q / len(t)); ell(a, b, r, r)
        tx, ty = px + lean, py - h
        for ang in np.deg2rad([-172, -150, -122, -95, -66, -36, -10, 14, 196]):
            L = s * (74 + 18 * rng.random()); pts = []
            for q in np.linspace(0, 1, 16): pts.append((tx + np.cos(ang) * L * q, ty + np.sin(ang) * L * q * .8 + 62 * s * q ** 2.1))
            d.line(P(pts), fill=255, width=int(3 * S * s))
            for (a, b), q in zip(pts[1:], np.linspace(.07, 1, 15)):
                g = 25 * s * np.sin(np.pi * min(q * .9 + .1, 1)) + 4
                for sg in (-1, 1): d.line(P([(a, b), (a + np.cos(ang) * g * .55 + sg * g * .22, b + g * .92)]), fill=255, width=int(1.7 * S))
        for q in range(4): ell(tx - 7 + q * 5, ty + 7 + q % 2 * 4, 4.6 * s, 5.2 * s)
    for a in ((250, 792, 250, -46, 1.15), (820, 792, 300, 56, 1.25), (905, 796, 220, -30, .95), (1420, 834, 330, 74, 1.35), (1500, 850, 240, 120, 1.05), (60, 800, 330, 60, 1.3)): palm(*a)
    for bx, by, s in ((1720, 772, 1.0), (1930, 742, .62)):
        poly(curve([(bx - 86 * s, by - 26 * s), (bx - 40 * s, by + 2), (bx + 40 * s, by + 2), (bx + 96 * s, by - 34 * s)]) + [(bx - 60 * s, by - 9 * s)])
        d.line(P([(bx, by), (bx + 5 * s, by - 128 * s)]), fill=255, width=int(3 * S * s))
        poly(curve([(bx + 7 * s, by - 126 * s), (bx + 62 * s, by - 62 * s), (bx + 74 * s, by - 18 * s)]) + [(bx + 6 * s, by - 16 * s)])
    # --- Fulda: slope, firs, houses, cathedral
    ground = curve([(2280, 905), (2560, 850), (2900, 812), (3400, 796), (4000, 792), (4660, 780)])
    poly(ground + [(4660, 905)])
    for px in list(np.linspace(2470, 2900, 17)) + list(np.linspace(4330, 4600, 12)):
        px += rng.uniform(-10, 10); b = np.interp(px, *zip(*ground)) + 8; h = rng.uniform(70, 165); 
        for q in range(9):
            f = q / 9; ww = (1 - f) * h * .24 + 3; yy = b - h * (.10 + .8 * f)
            poly([(px - ww, yy + 5), (px, yy - h * .17), (px + ww, yy + 4 + rng.uniform(-3, 3))])
        box(d, px - 2, b - h * .15, px + 2, b)
    def house(x0, w, h, rf, b):
        box(d, x0, b - h, x0 + w, b + 12); poly([(x0 - 6, b - h), (x0 + w / 2, b - h - rf), (x0 + w + 6, b - h)])
        if w > 60: box(d, x0 + w * .68, b - h - rf * .82, x0 + w * .68 + 11, b - h - rf * .25)
        cols, rows = int(w // 21), int(h // 27)
        for a in range(cols):
            for r in range(rows):
                q = rng.random(); X, Y = x0 + (w - cols * 21) / 2 + 6 + a * 21, b - h + 8 + r * 27
                box(l if q < .5 else k, X, Y, X + 9, Y + 14, int(130 + 125 * rng.random()) if q < .5 else 120)
        if rng.random() < .7: box(l, x0 + w / 2 - 4, b - h - rf * .42, x0 + w / 2 + 4, b - h - rf * .42 + 11, 190)
    X = 2900
    while X < 4380:
        w = rng.uniform(58, 104)
        if not 3300 < X + w / 2 < 3960: house(X, w, rng.uniform(66, 122), rng.uniform(38, 66), 806)
        X += w + rng.uniform(-2, 7)
    c, b = 3560, 806  # St. Salvator: two towers, gabled front, dome behind the crossing
    dx = c + 262
    box(d, c - 20, b - 190, dx + 130, b + 10); poly([(c, b - 190), (c + 30, b - 250), (dx + 100, b - 250), (dx + 136, b - 190)])
    box(d, dx - 62, b - 322, dx + 62, b - 240)
    for q in range(5): box(k, dx - 50 + q * 23, b - 308, dx - 42 + q * 23, b - 266, 190)
    box(d, dx - 70, b - 330, dx + 70, b - 320)
    poly(curve([(dx - 66, b - 328), (dx - 58, b - 380), (dx - 30, b - 418), (dx, b - 428), (dx + 30, b - 418), (dx + 58, b - 380), (dx + 66, b - 328)]))
    box(d, dx - 13, b - 462, dx + 13, b - 424); poly(curve([(dx - 17, b - 462), (dx - 8, b - 482), (dx, b - 498), (dx + 8, b - 482), (dx + 17, b - 462)])); d.line(P([(dx, b - 496), (dx, b - 526)]), fill=255, width=3 * S); d.line(P([(dx - 7, b - 516), (dx + 7, b - 516)]), fill=255, width=2 * S)
    box(l, dx - 6, b - 456, dx + 6, b - 432, 210)
    box(d, c - 92, b - 214, c + 92, b + 10); box(d, c - 100, b - 222, c + 100, b - 212)
    poly([(c - 74, b - 222), (c - 58, b - 292), (c - 66, b - 298), (c, b - 336), (c + 66, b - 298), (c + 58, b - 292), (c + 74, b - 222)])
    ell(c, b - 254, 17, 17, l, 235); ell(c, b - 92, 27, 27, l, 200); box(l, c - 27, b - 92, c + 27, b - 0, 200)
    for sg in (-1, 1):
        box(k, c + sg * 58 - 9, b - 168, c + sg * 58 + 9, b - 112, 210); t = c + sg * 138
        box(d, t - 48, b - 330, t + 48, b + 10)
        for yy in (108, 214, 326): box(d, t - 55, b - yy - 8, t + 55, b - yy)
        for yy, hh in ((92, 60), (198, 66)): box(k, t - 10, b - yy, t + 10, b - yy + hh, 220); ell(t, b - yy, 10, 10, k, 220)
        box(d, t - 41, b - 412, t + 41, b - 326); box(l, t - 11, b - 392, t + 11, b - 342, 235); ell(t, b - 392, 11, 11, l, 235); box(d, t - 47, b - 418, t + 47, b - 410)
        poly(curve([(t - 42, b - 416), (t - 46, b - 440), (t - 27, b - 466), (t - 15, b - 474)]) + curve([(t + 15, b - 474), (t + 27, b - 466), (t + 46, b - 440), (t + 42, b - 416)]))
        box(d, t - 14, b - 506, t + 14, b - 470); box(l, t - 5, b - 500, t + 5, b - 478, 200)
        poly(curve([(t - 18, b - 505), (t - 15, b - 524), (t - 4, b - 540), (t, b - 560)]) + curve([(t, b - 560), (t + 4, b - 540), (t + 15, b - 524), (t + 18, b - 505)]))
        d.line(P([(t, b - 555), (t, b - 592)]), fill=255, width=3 * S); d.line(P([(t - 8, b - 580), (t + 8, b - 580)]), fill=255, width=2 * S); ell(t, b - 560, 4, 4)
    f = lambda im: np.asarray(im.resize((int(W * Q), int(H * Q)), Image.LANCZOS), np.float32) / 255
    m, L, K = f(img), f(win), f(cut)
    y, x = np.mgrid[0:int(H * Q), 0:int(W * Q)].astype(np.float32) / Q; u = x / W; t = smooth(.38, .62, u)
    # shading: relief from the mask itself, light from the sun on the left, haze towards the ground
    sh = lambda n: np.clip(m - np.roll(gaussian_filter(m, 1.2 * Q), round(n * Q), 1), 0, 1)
    base = mix(np.zeros((*m.shape, 3)) + [.125, .070, .052], np.zeros((*m.shape, 3)) + [.058, .050, .045], t)
    haze = np.exp(-np.maximum(815 - y, 0) / 120)
    c_ = mix(base, mix(np.zeros_like(base) + [.50, .21, .12], np.zeros_like(base) + [.23, .105, .075], t), haze * .55 * smooth(845, 790, y))
    c_ *= (1 + .09 * noise(x / 40, y / 34, 5) + .06 * noise(x / 7, y / 7, 3))[..., None]
    c_ += (gaussian_filter(sh(5), .7 * Q) * m)[..., None] * mix(np.zeros_like(base) + [1.0, .50, .28], np.zeros_like(base) + [.66, .27, .15], t)
    right = np.clip(m - np.roll(gaussian_filter(m, 1.2 * Q), -round(5 * Q), 1), 0, 1)
    c_ += (right * m * (1 - t))[..., None] * [.60, .27, .13]
    c_ *= (1 - .52 * K)[..., None]
    gl = gaussian_filter(L, 9 * Q)
    c_ = mix(c_, np.zeros_like(c_) + [1.0, .70, .46], L * .92) + gl[..., None] * [.60, .24, .09]
    a = np.maximum(m, gl * .5)
    save("near.webp", c_, a)

if __name__ == "__main__":
    for f in sys.argv[1:] or ["sky", "far", "near"]: globals()[f]()
