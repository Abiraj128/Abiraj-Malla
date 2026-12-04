"""Motion-graphics renderer for Hassless Content explainer videos.

Usage:
  python3 render.py long            # full 16:9 video  -> out/long.mp4
  python3 render.py short           # 9:16 Short       -> out/short.mp4
  python3 render.py still N T       # preview frame of scene N at T seconds -> out/still.png
"""
import json, math, os, subprocess, sys, random
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
FPS = 30
W, H = 1920, 1080
END_PAD = 8.0  # seconds of end screen after last line

BG = (20, 22, 27)
YEL = (255, 210, 31)
RED = (255, 84, 72)
WHITE = (245, 245, 240)
GREY = (140, 145, 155)
PAPER = (246, 244, 236)
INK = (25, 25, 28)
GREEN = (60, 200, 120)

FONT_DIR = "/usr/share/fonts/opentype/inter/"
_fc = {}


def F(size, w="Black"):
    size = max(8, int(size))
    k = (size, w)
    if k not in _fc:
        name = {"Black": "InterDisplay-Black.otf", "Bold": "InterDisplay-Bold.otf",
                "Semi": "Inter-SemiBold.otf", "Mono": None}[w]
        if name is None:
            _fc[k] = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", size)
        else:
            _fc[k] = ImageFont.truetype(FONT_DIR + name, size)
    return _fc[k]


# ---------- easing ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def eo(x):  # ease out cubic
    x = clamp(x)
    return 1 - (1 - x) ** 3


def eback(x):  # ease out back (overshoot pop)
    x = clamp(x)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def prog(t, start, dur=0.5):
    return clamp((t - start) / dur)


def lerp(a, b, p):
    return a + (b - a) * p


def rgba(c, a):
    return (c[0], c[1], c[2], int(255 * clamp(a)))


# ---------- background ----------
_bg = None


def background():
    global _bg
    if _bg is None:
        img = Image.new("RGB", (W + 120, H + 120), BG)
        d = ImageDraw.Draw(img)
        for x in range(0, W + 120, 60):
            d.line([(x, 0), (x, H + 120)], fill=(27, 30, 36), width=1)
        for y in range(0, H + 120, 60):
            d.line([(0, y), (W + 120, y)], fill=(27, 30, 36), width=1)
        glow = Image.new("L", (W + 120, H + 120), 0)
        gd = ImageDraw.Draw(glow)
        gd.ellipse([W * 0.25, H * 0.1, W * 0.85, H * 0.95], fill=60)
        glow = glow.filter(ImageFilter.GaussianBlur(220))
        img = Image.composite(Image.new("RGB", img.size, (45, 48, 58)), img, glow)
        _bg = img
    return _bg


def base_frame(gt):
    bg = background()
    ox = int(60 + 40 * math.sin(gt * 0.07))
    oy = int(60 + 30 * math.cos(gt * 0.05))
    return bg.crop((ox, oy, ox + W, oy + H)).convert("RGBA")


# ---------- drawing helpers ----------
def text(d, xy, s, size, fill, a=1.0, anchor="mm", w="Black", shadow=True):
    f = F(size, w)
    if shadow and a > 0.05:
        d.text((xy[0] + 5, xy[1] + 7), s, font=f, fill=(0, 0, 0, int(140 * a)), anchor=anchor)
    d.text(xy, s, font=f, fill=rgba(fill, a), anchor=anchor)


def pop_text(d, xy, s, size, fill, t, start, w="Black"):
    p = prog(t, start, 0.45)
    if p <= 0:
        return
    sc = eback(p)
    text(d, (xy[0], xy[1] + (1 - eo(p)) * 40), s, size * (0.6 + 0.4 * sc), fill, eo(p * 1.5), w=w)


def rrect(d, box, r, fill, outline=None, width=0):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


def mascot(d, cx, cy, size, mood, t, a=1.0):
    bob = math.sin(t * 3.2) * size * 0.03
    cy = cy + bob
    s = size
    rrect(d, (cx - s / 2 + 8, cy - s / 2 + 12, cx + s / 2 + 8, cy + s / 2 + 12), s * 0.18, rgba((0, 0, 0), 0.35 * a))
    rrect(d, (cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2), s * 0.18, rgba(YEL, a))
    blink = (t % 3.7) < 0.12
    er = s * 0.075
    ex, ey = s * 0.2, -s * 0.1
    look = -s * 0.04 if mood == "think" else 0
    for sx in (-1, 1):
        x, y = cx + sx * ex, cy + ey + look
        if blink:
            d.rectangle((x - er, y - 3, x + er, y + 3), fill=rgba(INK, a))
        else:
            d.ellipse((x - er, y - er, x + er, y + er), fill=rgba(INK, a))
    my = cy + s * 0.2
    if mood == "shock":
        r = s * 0.09 + s * 0.015 * math.sin(t * 8)
        d.ellipse((cx - r, my - r, cx + r, my + r), fill=rgba(INK, a))
    elif mood == "happy":
        d.arc((cx - s * 0.16, my - s * 0.12, cx + s * 0.16, my + s * 0.08), 20, 160, fill=rgba(INK, a), width=int(s * 0.04))
    elif mood == "angry":
        d.arc((cx - s * 0.13, my - s * 0.02, cx + s * 0.13, my + s * 0.16), 200, 340, fill=rgba(INK, a), width=int(s * 0.04))
        for sx in (-1, 1):
            d.line((cx + sx * s * 0.32, cy - s * 0.27, cx + sx * s * 0.1, cy - s * 0.2), fill=rgba(INK, a), width=int(s * 0.04))
    else:  # think / neutral
        d.line((cx - s * 0.1, my, cx + s * 0.1, my), fill=rgba(INK, a), width=int(s * 0.04))


def bubble(d, x, y, wdt, s, size, t, start):
    p = eback(prog(t, start, 0.4))
    if p <= 0:
        return
    f = F(size * p)
    words, lines, cur = s.split(), [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        if f.getlength(trial) > wdt - 80 and cur:
            lines.append(cur)
            cur = wd
        else:
            cur = trial
    lines.append(cur)
    lh = size * p * 1.15
    hh = lh * len(lines) + 70 * p
    rrect(d, (x, y - hh / 2, x + wdt * p, y + hh / 2), 36, (255, 255, 255, 255))
    d.polygon([(x + 10, y + 10), (x - 50 * p, y + 40), (x + 30, y + 40)], fill=(255, 255, 255, 255))
    for i, ln in enumerate(lines):
        d.text((x + wdt * p / 2, y - hh / 2 + 35 * p + lh * (i + 0.5)), ln, font=f, fill=INK, anchor="mm")


def count(v, p, dec):
    val = v * eo(p)
    return f"{val:.{dec}f}"


# ---------- scenes ----------
def sc_title(d, v, t, D, img):
    lines = v["lines"]
    n = len(lines)
    size = 150 if n <= 2 else 120
    for i, ln in enumerate(lines):
        y = H / 2 + (i - (n - 1) / 2) * size * 1.12 - 40
        col = YEL if i == v.get("accent", -1) else WHITE
        if ln == "≠":
            col = RED
        pop_text(d, (W / 2, y), ln, size, col, t, 0.15 + i * 0.35)


def sc_mascot(d, v, t, D, img):
    mood = v.get("mood", "think")
    p = eback(prog(t, 0, 0.5))
    mascot(d, 640, 560, 380 * p, mood, t)
    if mood == "shock":
        for i, ox in enumerate((-60, 0)):
            pop_text(d, (600 + ox + i * 60, 300), "!", 120, YEL, t, 0.3 + i * 0.1)
    bubble(d, 950, 460, 760, v["text"], 84, t, 0.5)


def sc_receipt(d, v, t, D, img):
    rows = v["rows"]
    rx, rw = 560, 800
    p = eo(prog(t, 0, 0.6))
    top = lerp(H + 50, 60, p)
    rh = 220 + len(rows) * 150 + 200
    paper = [(rx, top)] + [(rx + rw, top)]
    bot = top + rh
    pts = [(rx, top), (rx + rw, top), (rx + rw, bot)]
    teeth = 16
    for i in range(teeth, -1, -1):
        pts.append((rx + rw * i / teeth, bot + (22 if i % 2 else 0)))
    d.polygon([(x + 10, y + 14) for x, y in pts], fill=(0, 0, 0, 110))
    d.polygon(pts, fill=PAPER)
    d.text((rx + rw / 2, top + 90), v["title"], font=F(76), fill=INK, anchor="mm")
    d.line((rx + 50, top + 160, rx + rw - 50, top + 160), fill=(180, 180, 175), width=4)
    for i, (k, val) in enumerate(rows):
        q = prog(t, 0.9 + i * 0.9, 0.4)
        if q <= 0:
            continue
        y = top + 240 + i * 150
        d.text((rx + 70 + (1 - eo(q)) * -40, y), k, font=F(80, "Mono"), fill=rgba(INK, eo(q)), anchor="lm")
        d.text((rx + rw - 70, y), val, font=F(96 * (0.7 + 0.3 * eback(q))), fill=rgba(RED if i else INK, eo(q)), anchor="rm")
    q = prog(t, 1.0 + len(rows) * 0.9, 0.35)
    if q > 0:
        stamp = Image.new("RGBA", (700, 220), (0, 0, 0, 0))
        sd = ImageDraw.Draw(stamp)
        sd.rounded_rectangle((10, 10, 690, 210), 24, outline=RED, width=14)
        fs = 120
        while F(fs).getlength(v["total"]) > 620:
            fs -= 6
        sd.text((350, 112), v["total"], font=F(fs), fill=RED, anchor="mm")
        sc = lerp(1.8, 1.0, eo(q))
        stamp = stamp.resize((int(700 * sc), int(220 * sc))).rotate(-12, expand=True, resample=Image.BICUBIC)
        a = stamp.getchannel("A").point(lambda x: int(x * eo(q)))
        stamp.putalpha(a)
        img.alpha_composite(stamp, (int(rx + rw / 2 - stamp.width / 2), int(bot - 130 - stamp.height / 2)))
    mascot(d, 1600, 760, 230 * eback(prog(t, 0.6, 0.5)), "shock" if t > 2 else "think", t)


def sc_number(d, v, t, D, img):
    val = v["value"]
    dec = 1 if isinstance(val, float) and val != int(val) else 0
    p = prog(t, 0.2, 1.4)
    s = v.get("prefix", "") + count(val, p, dec) + v.get("suffix", "")
    sc = eback(prog(t, 0.1, 0.5))
    text(d, (W / 2, H / 2 - 80), s, 330 * (0.5 + 0.5 * sc), YEL, eo(prog(t, 0.1, 0.3)))
    pop_text(d, (W / 2, H / 2 + 150), v["label"].upper(), 72, WHITE, t, 0.7)
    if v.get("note"):
        q = eo(prog(t, 1.2, 0.5))
        text(d, (W / 2, H / 2 + 250), v["note"], 40, GREY, q, w="Semi", shadow=False)


def sc_bars(d, v, t, D, img):
    items = v["items"]
    pop_text(d, (W / 2, 150), v["title"].upper(), 80, WHITE, t, 0.1)
    mx = max(x[1] for x in items)
    n = len(items)
    bw = 260
    gap = 160
    total = n * bw + (n - 1) * gap
    x0 = W / 2 - total / 2
    base = 820
    maxh = 480
    d.line((x0 - 60, base, x0 + total + 60, base), fill=GREY, width=4)
    for i, (lab, val) in enumerate(items):
        p = eo(prog(t, 0.6 + i * 0.7, 0.9))
        h = maxh * val / mx * p
        x = x0 + i * (bw + gap)
        col = YEL if i == n - 1 else (GREY if lab == "Target" else WHITE)
        if v["unit"] == "%" and i == 0 and n == 2:
            col = RED
        rrect(d, (x, base - h, x + bw, base), 18, col)
        if p > 0:
            dec = 2 if v["unit"] == "$" else 1
            s = (v["unit"] + count(val, p, dec)) if v["unit"] == "$" else (count(val, p, dec) + "%")
            text(d, (x + bw / 2, base - h - 60), s, 80, WHITE, p)
            text(d, (x + bw / 2, base + 60), lab, 50, GREY, p, w="Bold", shadow=False)


def sc_stairs(d, v, t, D, img):
    steps = 7
    x0, y0 = 300, 900
    sw, sh = 190, 95
    p = prog(t, 0.2, max(1.0, D * 0.6))
    shown = p * steps
    pts = [(x0, y0)]
    for i in range(steps):
        f = clamp(shown - i)
        if f <= 0:
            break
        x, y = x0 + i * sw, y0 - i * sh
        pts.append((x + sw * min(1, f * 2), y))
        if f > 0.5:
            pts.append((x + sw, y - sh * min(1, (f - 0.5) * 2)))
    if len(pts) > 1:
        d.line(pts, fill=YEL, width=18, joint="curve")
        ex, ey = pts[-1]
        d.ellipse((ex - 22, ey - 22, ex + 22, ey + 22), fill=YEL)
        k = int(min(steps - 1, shown))
        price = 100 * (1.04 ** (k + 1))
        text(d, (ex + 30, ey - 70), f"${price:.0f}", 60, WHITE, 1, anchor="lm")
    pop_text(d, (W / 2, 160), v["label"].upper(), 90, WHITE, t, 0.1)
    q = prog(t, 1.2, 0.4)
    if q > 0:
        cx, cy = 1600, 760
        a = eo(q)
        d.line((cx, cy - 110, cx, cy + 80), fill=rgba(GREY, a), width=22)
        d.polygon([(cx - 60, cy + 40), (cx + 60, cy + 40), (cx, cy + 120)], fill=rgba(GREY, a))
        d.line((cx - 120, cy - 120, cx + 120, cy + 120), fill=rgba(RED, a), width=26)
        d.line((cx + 120, cy - 120, cx - 120, cy + 120), fill=rgba(RED, a), width=26)


def sc_speedo(d, v, t, D, img):
    cx, cy, r = 760, 720, 420
    d.arc((cx - r, cy - r, cx + r, cy + r), 180, 360, fill=(60, 64, 74), width=40)
    p = eo(prog(t, 1.0, D * 0.55))
    val = lerp(v["from"], v["to"], p)
    ang = math.radians(180 + 180 * val / 100)
    d.arc((cx - r, cy - r, cx + r, cy + r), 180, 180 + 180 * val / 100, fill=YEL, width=40)
    for k in range(0, 101, 20):
        a = math.radians(180 + 180 * k / 100)
        text(d, (cx + (r - 90) * math.cos(a), cy + (r - 90) * math.sin(a)), str(k), 40, GREY, 1, w="Bold", shadow=False)
    d.line((cx, cy, cx + (r - 40) * math.cos(ang), cy + (r - 40) * math.sin(ang)), fill=RED, width=16)
    d.ellipse((cx - 30, cy - 30, cx + 30, cy + 30), fill=WHITE)
    text(d, (cx, cy + 110), f"{val:.0f} mph", 90, WHITE, 1)
    pop_text(d, (W / 2, 120), v["label"], 80, WHITE, t, 0.1)
    # odometer = price level, always going up
    q = eo(prog(t, 0.5, 0.4))
    rrect(d, (1340, 380, 1800, 700), 30, rgba((35, 38, 46), q))
    text(d, (1570, 450), "PRICE LEVEL", 44, GREY, q, w="Bold", shadow=False)
    odo = 100 + t * 2.3
    text(d, (1570, 560), f"{odo:06.1f}", 96, YEL, q, w="Mono")
    text(d, (1570, 650), "still going up", 40, WHITE, q, w="Semi", shadow=False)


def sc_rocket(d, v, t, D, img):
    # rocket
    p = prog(t, 0.3, 2.0)
    rx = 620
    ry = lerp(1000, 330, eo(p))
    for i in range(12):
        fy = ry + 160 + i * 35 + random.Random(int(t * 30) + i).random() * 20
        rr = 40 - i * 3
        if rr > 2:
            d.ellipse((rx - rr, fy - rr, rx + rr, fy + rr), fill=rgba((255, 150 - i * 8, 40), 0.85 - i * 0.06))
    d.polygon([(rx, ry - 170), (rx - 70, ry - 40), (rx + 70, ry - 40)], fill=RED)
    rrect(d, (rx - 70, ry - 60, rx + 70, ry + 150), 20, WHITE)
    d.polygon([(rx - 70, ry + 60), (rx - 140, ry + 170), (rx - 70, ry + 150)], fill=RED)
    d.polygon([(rx + 70, ry + 60), (rx + 140, ry + 170), (rx + 70, ry + 150)], fill=RED)
    d.ellipse((rx - 35, ry - 10, rx + 35, ry + 60), fill=(80, 140, 220))
    text(d, (rx, ry + 230 if p < 1 else 900), "", 10, WHITE)
    pop_text(d, (rx - 330, 560), "PRICES UP", 70, RED, t, 0.4)
    # feather
    q = prog(t, 2.0, D)
    fx = 1300 + math.sin(t * 1.6) * 120
    fy = lerp(200, 420, q)
    ang = math.sin(t * 1.6) * 25
    fe = Image.new("RGBA", (360, 120), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fe)
    fd.ellipse((20, 20, 340, 100), fill=(235, 235, 235, 255))
    fd.line((10, 60, 350, 60), fill=(170, 170, 170, 255), width=6)
    for k in range(30, 330, 24):
        fd.line((k, 60, k + 18, 30), fill=(200, 200, 200, 255), width=2)
        fd.line((k, 60, k + 18, 90), fill=(200, 200, 200, 255), width=2)
    fe = fe.rotate(ang - 20, expand=True, resample=Image.BICUBIC)
    if t > 1.8:
        img.alpha_composite(fe, (int(fx - fe.width / 2), int(fy - fe.height / 2)))
        pop_text(d, (1300, 760), "PRICES DOWN", 70, WHITE, t, 2.0)
        text(d, (1300, 830), "(maybe... someday)", 36, GREY, eo(prog(t, 2.5, 0.4)), w="Semi", shadow=False)
    pop_text(d, (W / 2, 100), "ROCKETS & FEATHERS", 80, YEL, t, 0.1)


def sc_list(d, v, t, D, img):
    pop_text(d, (W / 2, 170), v["title"].upper(), 90, YEL, t, 0.0) if v["n"] == 1 else text(d, (W / 2, 170), v["title"].upper(), 90, YEL)
    items = v["items"]
    for i, it in enumerate(items):
        y = 360 + i * 190
        new = i == len(items) - 1
        p = eo(prog(t, 0.3, 0.5)) if new else 1
        x = 360 + (1 - p) * -200
        a = p if new else 0.55
        d.ellipse((x - 60, y - 60, x + 60, y + 60), fill=rgba(YEL if new else GREY, a))
        d.text((x, y), str(i + 1), font=F(70), fill=rgba(INK, a), anchor="mm")
        text(d, (x + 110, y), it, 76, WHITE, a, anchor="lm")
    mascot(d, 1650, 820, 200, "happy" if v["title"] == "3 moves" else "think", t)


def sc_shrink(d, v, t, D, img):
    p = eo(prog(t, 1.5, 3.0))
    sc = lerp(1.0, 0.72, p)
    cx, by = W / 2 - 150, 880
    bw, bh = 420 * sc, 560 * sc
    rrect(d, (cx - bw / 2, by - bh, cx + bw / 2, by), 30, (60, 140, 230))
    rrect(d, (cx - bw / 2 + 30 * sc, by - bh * 0.7, cx + bw / 2 - 30 * sc, by - bh * 0.3), 20, WHITE)
    d.text((cx, by - bh * 0.5), "CHIPS", font=F(90 * sc), fill=INK, anchor="mm")
    d.text((cx, by - bh * 0.85), f"{int(lerp(16, 12, p))} oz", font=F(60 * sc), fill=WHITE, anchor="mm")
    # dashed outline of original size
    if p > 0.05:
        ox0, oy0 = cx - 210, by - 560
        for k in range(0, 420, 40):
            d.line((ox0 + k, oy0, ox0 + k + 20, oy0), fill=GREY, width=4)
        for k in range(0, 560, 40):
            d.line((ox0, oy0 + k, ox0, oy0 + k + 20), fill=GREY, width=4)
            d.line((ox0 + 420, oy0 + k, ox0 + 420, oy0 + k + 20), fill=GREY, width=4)
    # price tag
    tx, ty = 1300, 520
    d.polygon([(tx - 40, ty), (tx + 20, ty - 90), (tx + 300, ty - 90), (tx + 300, ty + 90), (tx + 20, ty + 90)], fill=YEL)
    d.ellipse((tx, ty - 15, tx + 30, ty + 15), fill=BG)
    d.text((tx + 170, ty), "$4.99", font=F(90), fill=INK, anchor="mm")
    text(d, (tx + 140, ty + 160), "same price", 50, WHITE, eo(prog(t, 1.0, 0.4)), w="Bold")
    pop_text(d, (W / 2, 120), "SHRINKFLATION", 90, YEL, t, 0.1)
    q = prog(t, 6.0, 0.5)
    if q > 0:
        pop_text(d, (W / 2, 240), "~$41 / yr of a family's grocery increase", 56, WHITE, t, 6.0)


def sc_compare(d, v, t, D, img):
    if v.get("title"):
        pop_text(d, (W / 2, 140), v["title"], 90, WHITE, t, 0.1)
    for i, (side, col) in enumerate(((v["left"], RED), (v["right"], YEL))):
        p = eback(prog(t, 0.3 + i * 0.6, 0.5))
        if p <= 0:
            continue
        cx = W / 2 + (-380 if i == 0 else 380)
        w2, h2 = 320 * p, 260 * p
        rrect(d, (cx - w2, 540 - h2, cx + w2, 540 + h2), 40, (34, 37, 45), outline=col, width=8)
        text(d, (cx, 540 - 110 * p), side[0], 70 * p, GREY, 1, w="Bold", shadow=False)
        text(d, (cx, 560 + 30 * p), side[1], 120 * p, col, 1)
    q = prog(t, 1.4, 0.3)
    if q > 0 and not v.get("title"):
        text(d, (W / 2, 540), "=" if v["left"][1] == v["right"][1] else "+", 120, WHITE, eo(q))


def sc_gap(d, v, t, D, img):
    x0, x1, y0, y1 = 260, 1660, 880, 260
    d.line((x0, y0, x1, y0), fill=GREY, width=4)
    for i, yr in enumerate(range(2020, 2027)):
        x = lerp(x0, x1, i / 6)
        text(d, (x, y0 + 50), str(yr), 40, GREY, 1, w="Bold", shadow=False)

    def prices(u):  # fast rise 2021-2023
        return clamp((u - 0.12) / 0.45) ** 0.8 * 0.85 + u * 0.15

    def wages(u):  # later, steadier
        return clamp((u - 0.2) / 0.8) ** 1.2 * 0.95 + u * 0.05

    p = eo(prog(t, 0.4, max(1.0, D * 0.5)))
    N = 80
    pp = [(lerp(x0, x1, k / N), lerp(y0, y1, prices(k / N))) for k in range(int(N * p) + 1)]
    ww = [(lerp(x0, x1, k / N), lerp(y0, y1, wages(k / N))) for k in range(int(N * p) + 1)]
    if len(pp) > 1:
        poly = pp + ww[::-1]
        d.polygon(poly, fill=rgba(RED, 0.35))
        d.line(pp, fill=RED, width=12)
        d.line(ww, fill=YEL, width=12)
        text(d, (pp[-1][0] + 20, pp[-1][1] - 40), "PRICES", 50, RED, 1, anchor="lm")
        text(d, (ww[-1][0] + 20, ww[-1][1] + 40), "PAY", 50, YEL, 1, anchor="lm")
    pop_text(d, (W / 2, 120), v["label"].upper(), 80, WHITE, t, 0.1)
    text(d, (W - 60, H - 40), "illustration, not to scale", 30, GREY, 1, anchor="rm", w="Semi", shadow=False)


def sc_cycle(d, v, t, D, img):
    items = v["items"]
    cx, cy, r = W / 2, 520, 300
    n = len(items)
    act = int(clamp(t / (D / (n + 0.5)), 0, n - 0.001) if t > 0.3 else 0)
    for i, it in enumerate(items):
        a = math.radians(-90 + 360 * i / n)
        x, y = cx + 580 * math.cos(a), cy + r * math.sin(a)
        p = eback(prog(t, 0.2 + i * 0.25, 0.4))
        if p <= 0:
            continue
        on = i <= act
        rrect(d, (x - 250 * p, y - 75 * p, x + 250 * p, y + 75 * p), 30, (RED if i == act else (60, 64, 74)))
        d.text((x, y), it, font=F(56 * p), fill=WHITE, anchor="mm")
        a2 = math.radians(-90 + 360 * (i + 0.5) / n)
        ax, ay = cx + 420 * math.cos(a2), cy + (r - 60) * math.sin(a2)
        d.ellipse((ax - 14, ay - 14, ax + 14, ay + 14), fill=YEL if on else GREY)
    pop_text(d, (cx, cy), "DEFLATION", 70, YEL, t, 0.1)
    text(d, (cx, cy + 70), "SPIRAL", 50, WHITE, eo(prog(t, 0.3, 0.4)))


_prev = None


def sc_end(d, v, t, D, img):
    global _prev
    if _prev is None:
        p = "/tmp/claude-0/s/104668250381/scratchpad/prev_thumb.jpg"
        _prev = Image.open(p).convert("RGBA").resize((960, 540)) if os.path.exists(p) else Image.new("RGBA", (960, 540), (60, 60, 60, 255))
    pop_text(d, (W / 2, 120), "WATCH NEXT", 90, YEL, t, 0.1)
    p = eo(prog(t, 0.3, 0.6))
    x, y = int(180), int(lerp(1100, 260, p))
    rrect(d, (x - 12, y - 12, x + 972, y + 552), 24, YEL)
    img.alpha_composite(_prev, (x, y))
    text(d, (x + 480, y + 610), "Who pays when the AI bubble pops?", 44, WHITE, p, w="Bold")
    q = eback(prog(t, 0.8, 0.5))
    mascot(d, 1500, 470, 300 * q, "happy", t)
    rrect(d, (1290, 720, 1710, 820), 50, rgba(RED, eo(prog(t, 1.0, 0.4))))
    text(d, (1500, 770), "SUBSCRIBE", 54, WHITE, eo(prog(t, 1.0, 0.4)))
    text(d, (1500, 880), "Hassless Content", 48, GREY, eo(prog(t, 1.2, 0.4)), w="Bold", shadow=False)


SCENES = {"title": sc_title, "mascot": sc_mascot, "receipt": sc_receipt, "number": sc_number,
          "bars": sc_bars, "stairs": sc_stairs, "speedo": sc_speedo, "rocket": sc_rocket,
          "list": sc_list, "shrink": sc_shrink, "compare": sc_compare, "gap": sc_gap,
          "cycle": sc_cycle, "end": sc_end}


# ---------- captions ----------
def caption_chunks(vo, dur):
    words = vo.split()
    total = sum(len(w) + 1 for w in words)
    tt, timed = 0.0, []
    for w in words:
        d = dur * (len(w) + 1) / total
        timed.append((w, tt, tt + d))
        tt += d
    chunks, cur = [], []
    for w in timed:
        cur.append(w)
        if len(cur) >= 5 or w[0][-1] in ".?!:,":
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def draw_captions(d, chunks, t, cy, size, maxw):
    for ch in chunks:
        if ch[0][1] - 0.05 <= t < ch[-1][2] + 0.05:
            f = F(size)
            s = " ".join(w for w, _, _ in ch)
            while f.getlength(s) > maxw and size > 30:
                size -= 4
                f = F(size)
            wid = f.getlength(s)
            x = W / 2 - wid / 2 if maxw >= W - 200 else None
            x = (CAPW - wid) / 2 if x is None else x
            for w, a, b in ch:
                col = YEL if a <= t < b else WHITE
                d.text((x, cy), w, font=f, fill=col, anchor="lm", stroke_width=max(4, size // 12), stroke_fill=(0, 0, 0))
                x += f.getlength(w + " ")
            return


CAPW = W


# ---------- frame / encode ----------
def scene_list():
    sc = json.load(open(os.path.join(HERE, "scenes.json")))
    audio_len = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                               "-of", "csv=p=0", os.path.join(HERE, "voiceover.mp3")]))
    for i, s in enumerate(sc):
        nxt = sc[i + 1]["start"] if i + 1 < len(sc) else audio_len + END_PAD
        s["dur"] = nxt - s["start"]
        s["vodur"] = (sc[i + 1]["start"] if i + 1 < len(sc) else audio_len) - s["start"]
    return sc, audio_len


def render_frame(s, t, total, caps=True, progress=True):
    img = base_frame(s["start"] + t)
    d = ImageDraw.Draw(img)
    SCENES[s["v"]["type"]](d, s["v"], t, s["dur"], img)
    # transition flash-in
    if t < 0.2:
        ov = Image.new("RGBA", (W, H), (20, 22, 27, int(255 * (1 - t / 0.2))))
        img.alpha_composite(ov)
    if caps:
        draw_captions(ImageDraw.Draw(img), s["chunks"], t, H - 85, 58, W - 200)
    if progress:
        dd = ImageDraw.Draw(img)
        dd.rectangle((0, 0, W, 8), fill=(40, 42, 50))
        dd.rectangle((0, 0, W * (s["start"] + t) / total, 8), fill=YEL)
    return img.convert("RGB")


def render_scene(args):
    idx, s, total, path, caps, mode = args
    n = int(round(s["dur"] * FPS))
    s["chunks"] = caption_chunks(s["vo"], s["vodur"])
    ow, oh = (W, H) if mode == "long" else (1080, 1920)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{ow}x{oh}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                          "-crf", "20", "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for k in range(n):
        t = k / FPS
        if mode == "long":
            fr = render_frame(s, t, total, caps=True)
        else:
            fr = short_frame(s, t)
        p.stdin.write(fr.tobytes())
    p.stdin.close()
    p.wait()
    return path


# ---------- Short (9:16) ----------
SHORT_IDS = [0, 1, 3, 8, 23, 24]


def short_frame(s, t):
    inner = render_frame(s, t, 1, caps=False, progress=False)
    crop = inner.crop((260, 0, 1660, 1080)).resize((1080, 833))
    fr = Image.new("RGBA", (1080, 1920), BG + (255,))
    fr.paste(crop, (0, 470))
    d = ImageDraw.Draw(fr)
    d.text((540, 200), "WHY PRICES", font=F(120), fill=WHITE, anchor="mm")
    d.text((540, 330), "NEVER DROP", font=F(120), fill=YEL, anchor="mm")
    global CAPW
    CAPW = 1080
    f = F(78)
    # captions centred in 1080 width
    for ch in s["chunks"]:
        if ch[0][1] - 0.05 <= t < ch[-1][2] + 0.05:
            words = [w for w, _, _ in ch]
            lines = [words[:3], words[3:]] if len(words) > 3 else [words]
            idx = 0
            for li, ln in enumerate(lines):
                s2 = " ".join(ln)
                x = 540 - f.getlength(s2) / 2
                for w in ln:
                    a, b = ch[idx][1], ch[idx][2]
                    idx += 1
                    d.text((x, 1480 + li * 100), w, font=f, fill=YEL if a <= t < b else WHITE, anchor="lm",
                           stroke_width=7, stroke_fill=(0, 0, 0))
                    x += f.getlength(w + " ")
            break
    return fr.convert("RGB")


def build(mode):
    sc, audio_len = scene_list()
    total = audio_len + END_PAD
    if mode == "short":
        sel = [dict(sc[i]) for i in SHORT_IDS]
        for s in sel:
            s["dur"] = s["vodur"] + 0.05
        jobs = [(i, s, total, os.path.join(OUT, f"short_{i:02d}.mp4"), False, "short") for i, s in enumerate(sel)]
    else:
        sel = sc
        jobs = [(i, s, total, os.path.join(OUT, f"seg_{i:02d}.mp4"), True, "long") for i, s in enumerate(sel)]
    with Pool(os.cpu_count()) as pool:
        paths = pool.map(render_scene, jobs, chunksize=1)
    lst = os.path.join(OUT, f"{mode}_list.txt")
    with open(lst, "w") as fh:
        for p in paths:
            fh.write(f"file '{p}'\n")
    silent = os.path.join(OUT, f"{mode}_silent.mp4")
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent])
    vo = os.path.join(HERE, "voiceover.mp3")
    out = os.path.join(OUT, f"{mode}.mp4")
    if mode == "long":
        afilter = f"[1:a]apad=pad_dur={END_PAD}[vo]"
        music = os.path.join(HERE, "music.mp3")
        if os.path.exists(music):
            afilter = (f"[1:a]apad=pad_dur={END_PAD}[vo];[2:a]volume=0.10,aloop=loop=-1:size=2e9[m];"
                       f"[vo][m]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]")
            subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", vo, "-i", music,
                                   "-filter_complex", afilter, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                                   "-c:a", "aac", "-b:a", "192k", "-shortest", out])
        else:
            subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", vo,
                                   "-filter_complex", afilter, "-map", "0:v", "-map", "[vo]", "-c:v", "copy",
                                   "-c:a", "aac", "-b:a", "192k", "-shortest", out])
    else:
        parts, inputs = [], []
        for i, s in enumerate(sel):
            inputs += ["-ss", f"{s['start']:.3f}", "-t", f"{s['dur']:.3f}", "-i", vo]
            parts.append(f"[{i + 1}:a]")
        fc = "".join(parts) + f"concat=n={len(sel)}:v=0:a=1[a]"
        subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", silent] + inputs +
                              ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                               "-c:a", "aac", "-b:a", "192k", "-shortest", out])
    print(out)


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "still":
        sc, al = scene_list()
        s = sc[int(sys.argv[2])]
        s["chunks"] = caption_chunks(s["vo"], s["vodur"])
        render_frame(s, float(sys.argv[3]), al + END_PAD).save(os.path.join(OUT, f"still_{sys.argv[2]}.png"))
    else:
        build(mode)
