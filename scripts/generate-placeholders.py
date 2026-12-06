"""
Generates placeholder artwork for products, categories and hero images.
Run once:  python3 scripts/generate-placeholders.py
Replace the generated files with real photos using the SAME file names.
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..", "public")
INK, PAPER, STONE, ACCENT = "#0B0B0B", "#F5F3EE", "#E6E2DA", "#FF4A1C"
SS = 2  # supersampling
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def font(size, bold=True):
    try:
        return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)
    except OSError:
        return ImageFont.load_default()


def lum(hexcol):
    h = hexcol.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255


def shade(hexcol, f):
    h = hexcol.lstrip("#")
    c = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    c = [max(0, min(255, int(v * f))) for v in c]
    return "#%02x%02x%02x" % tuple(c)


def mirror(left, cx=400):
    return left + [(2 * cx - x, y) for x, y in reversed(left)]


def pts(poly, s):
    return [(x * s, y * s) for x, y in poly]


# ---------- garment outlines (800x1000 canvas, centred on x=400) ----------
def outline(kind):
    if kind in ("tee", "jersey"):
        return mirror([(345, 205), (232, 250), (128, 372), (192, 420), (248, 366), (248, 815), (400, 815)][:-1] + [(248, 815)]) if False else \
            mirror([(345, 205), (232, 250), (128, 372), (192, 420), (248, 366), (248, 815)])
    if kind == "shirt":
        return mirror([(345, 205), (232, 250), (150, 640), (214, 656), (250, 400), (250, 830)])
    if kind == "shorts":
        return mirror([(255, 300), (215, 720), (385, 720), (400, 520)])
    if kind == "pants":
        return mirror([(268, 170), (240, 880), (385, 880), (400, 470)])
    return []


def garment(kind, base, pattern, size, bg, name_label, print_kind=None, number=None):
    w, h = size
    s = SS
    img = Image.new("RGB", (w * s, h * s), bg)
    d = ImageDraw.Draw(img)

    # soft floor shadow
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([200 * s, 840 * s, 600 * s, 890 * s], fill=(0, 0, 0, 40))
    img.paste(sh, (0, 0), sh)
    d = ImageDraw.Draw(img)

    dark = shade(base, 0.82)
    light = shade(base, 1.12)

    if kind == "cap":
        d.pieslice([250 * s, 330 * s, 550 * s, 700 * s], 180, 360, fill=base)
        d.rectangle([250 * s, 515 * s, 550 * s, 580 * s], fill=base)
        d.ellipse([255 * s, 520 * s, 640 * s, 640 * s], fill=dark)
        d.line([(400 * s, 335 * s), (400 * s, 515 * s)], fill=dark, width=3 * s)
        d.ellipse([385 * s, 328 * s, 415 * s, 352 * s], fill=light)
        if print_kind == "logo":
            d.ellipse([360 * s, 440 * s, 440 * s, 500 * s], fill=ACCENT)
    elif kind == "socks":
        for ox in (-95, 95):
            sock = [(340 + ox, 200), (440 + ox, 200), (440 + ox, 640), (560 + ox, 700), (560 + ox, 790), (330 + ox, 790), (340 + ox, 640)]
            sock = [(x, y) for x, y in sock]
            d.polygon(pts(sock, s), fill=base)
            d.rectangle([(340 + ox) * s, 200 * s, (440 + ox) * s, 250 * s], fill=ACCENT)
            d.rectangle([(340 + ox) * s, 262 * s, (440 + ox) * s, 276 * s], fill=PAPER if lum(base) < 0.6 else INK)
    else:
        poly = outline(kind)
        mask = Image.new("L", img.size, 0)
        ImageDraw.Draw(mask).polygon(pts(poly, s), fill=255)
        layer = Image.new("RGB", img.size, base)
        ld = ImageDraw.Draw(layer)
        if pattern == "check":
            c2 = shade(base, 0.7) if lum(base) > 0.35 else shade(base, 1.5)
            step = 46 * s
            for x in range(0, w * s, step):
                ld.rectangle([x, 0, x + 18 * s, h * s], fill=shade(base, 0.86) if lum(base) > 0.35 else shade(base, 1.25))
            for y in range(0, h * s, step):
                ld.rectangle([0, y, w * s, y + 18 * s], fill=shade(base, 0.86) if lum(base) > 0.35 else shade(base, 1.25))
            for x in range(0, w * s, step):
                for y in range(0, h * s, step):
                    ld.rectangle([x, y, x + 18 * s, y + 18 * s], fill=c2)
        elif pattern == "stripe":
            c2 = PAPER if lum(base) < 0.5 else shade(base, 0.7)
            for x in range(0, w * s, 52 * s):
                ld.rectangle([x, 0, x + 20 * s, h * s], fill=c2)
        # gentle vertical shading
        for i in range(0, 60):
            ld.rectangle([0, 0, 0, 0])
        img.paste(layer, (0, 0), mask)
        d = ImageDraw.Draw(img)
        # outline edge
        d.line(pts(poly + [poly[0]], s), fill=shade(base, 0.7), width=2 * s)

        if kind in ("tee", "jersey"):
            # neck
            if kind == "jersey":
                d.polygon(pts([(335, 205), (465, 205), (400, 300)], s), fill=bg if lum(bg) < 0.5 else shade(bg, 0.9))
                d.line(pts([(335, 205), (400, 300), (465, 205)], s), fill=ACCENT, width=6 * s)
                # sleeve trim
                d.line(pts([(128, 372), (192, 420)], s), fill=ACCENT, width=10 * s)
                d.line(pts([(672, 372), (608, 420)], s), fill=ACCENT, width=10 * s)
                # side panels
                d.line(pts([(262, 400), (262, 812)], s), fill=ACCENT, width=8 * s)
                d.line(pts([(538, 400), (538, 812)], s), fill=ACCENT, width=8 * s)
                if number:
                    d.text((400 * s, 520 * s), str(number), font=font(210 * s), fill=PAPER if lum(base) < 0.6 else INK, anchor="mm")
            else:
                d.ellipse([340 * s, 175 * s, 460 * s, 262 * s], fill=bg if lum(bg) < 0.5 else shade(bg, 0.9))
                d.arc([340 * s, 175 * s, 460 * s, 262 * s], 0, 180, fill=shade(base, 0.6), width=6 * s)
        elif kind == "shirt":
            d.polygon(pts([(345, 205), (400, 205), (400, 290), (360, 265)], s), fill=light)
            d.polygon(pts([(455, 205), (400, 205), (400, 290), (440, 265)], s), fill=light)
            d.line(pts([(400, 290), (400, 830)], s), fill=shade(base, 0.7), width=3 * s)
            for y in range(330, 820, 80):
                d.ellipse([392 * s, y * s, 408 * s, (y + 16) * s], fill=shade(base, 0.55))
            d.rectangle([300 * s, 430 * s, 350 * s, 480 * s], outline=shade(base, 0.7), width=2 * s)
        elif kind == "shorts":
            d.rectangle([255 * s, 300 * s, 545 * s, 345 * s], fill=shade(base, 0.8))
            d.line(pts([(400, 300), (400, 520)], s), fill=shade(base, 0.6), width=3 * s)
            d.line(pts([(330, 345), (330, 300)], s), fill=PAPER, width=3 * s)
            for off in (0, 14, 28):
                d.line(pts([(268 - off // 4 + off, 360), (232 + off, 700)], s), fill=PAPER if lum(base) < 0.6 else INK, width=4 * s)
                d.line(pts([(532 + off // 4 - off, 360), (568 - off, 700)], s), fill=PAPER if lum(base) < 0.6 else INK, width=4 * s)
        elif kind == "pants":
            d.rectangle([268 * s, 170 * s, 532 * s, 215 * s], fill=shade(base, 0.8))
            d.line(pts([(400, 215), (400, 470)], s), fill=shade(base, 0.6), width=3 * s)
            d.line(pts([(262, 215), (248, 870)], s), fill=ACCENT, width=6 * s)
            d.line(pts([(538, 215), (552, 870)], s), fill=ACCENT, width=6 * s)

        # prints
        if kind == "tee" and print_kind:
            cx, cy = 400 * s, 500 * s
            if print_kind == "eye":
                d.rounded_rectangle([300 * s, 380 * s, 500 * s, 640 * s], radius=14 * s, fill="#1d5fd6")
                d.polygon(pts([(300, 380), (500, 380), (500, 470), (400, 520)], s), fill="#ff9a1f")
                d.polygon(pts([(300, 640), (500, 640), (500, 560), (380, 600)], s), fill="#e0245e")
                d.ellipse([335 * s, 455 * s, 465 * s, 565 * s], fill=PAPER)
                d.ellipse([370 * s, 470 * s, 435 * s, 550 * s], fill="#14b8a6")
                d.ellipse([392 * s, 492 * s, 414 * s, 528 * s], fill=INK)
            elif print_kind == "butterfly":
                wing = (ACCENT, "#ffcf1f", "#1d5fd6", "#e0245e")
                d.polygon(pts([(400, 470), (300, 400), (290, 520), (400, 530)], s), fill=wing[0])
                d.polygon(pts([(400, 470), (500, 400), (510, 520), (400, 530)], s), fill=wing[1])
                d.polygon(pts([(400, 535), (310, 540), (330, 620), (400, 560)], s), fill=wing[2])
                d.polygon(pts([(400, 535), (490, 540), (470, 620), (400, 560)], s), fill=wing[3])
                d.line(pts([(400, 440), (400, 600)], s), fill=INK, width=6 * s)
            elif print_kind == "burst":
                import math
                star = []
                for i in range(24):
                    r = 140 if i % 2 == 0 else 80
                    a = math.pi * 2 * i / 24
                    star.append((400 + r * math.cos(a), 510 + r * math.sin(a)))
                d.polygon(pts(star, s), fill="#ffcf1f")
                d.ellipse([350 * s, 460 * s, 450 * s, 560 * s], fill="#e0245e")
                d.ellipse([380 * s, 490 * s, 420 * s, 530 * s], fill="#1d5fd6")
            elif print_kind == "mark":
                d.text((400 * s, 480 * s), "MS", font=font(120 * s), fill=ACCENT, anchor="mm")

    # label
    out = img.resize((w, h), Image.LANCZOS)
    od = ImageDraw.Draw(out)
    od.text((w // 2, h - 34), "PHOTO PLACEHOLDER", font=font(15, False), fill="#8a857c" if lum(bg) > 0.5 else "#6f6a62", anchor="mm")
    return out


# ---------- catalogue (must match data/products.ts) ----------
# (category, slug, kind, colours, pattern, print, number)
PRODUCTS = [
    ("jerseys", "striker-football-jersey", "jersey", ["#d4281f", "#1d4ed8"], "solid", None, 10),
    ("jerseys", "matchday-football-jersey", "jersey", ["#111111", "#0f766e"], "solid", None, 7),
    ("jerseys", "classic-cricket-jersey", "jersey", ["#12306b", "#f2f2f2"], "solid", None, 18),
    ("jerseys", "pro-cricket-jersey", "jersey", ["#38bdf8", "#f59e0b"], "stripe", None, 45),
    ("jerseys", "custom-team-jersey-set", "jersey", ["#ff4a1c", "#1f2937"], "solid", None, 99),
    ("sports-wear", "stripe-training-shorts", "shorts", ["#0b1f4d", "#14532d"], "solid", None, None),
    ("sports-wear", "dry-fit-running-shorts", "shorts", ["#111111", "#0e7490"], "solid", None, None),
    ("sports-wear", "slim-fit-track-pants", "pants", ["#1f2937", "#111111"], "solid", None, None),
    ("sports-wear", "performance-training-tee", "tee", ["#2563eb", "#111111"], "solid", "mark", None),
    ("t-shirts", "abstract-eye-oversized-tee", "tee", ["#f6c90e", "#2b2b2b"], "solid", "eye", None),
    ("t-shirts", "burst-print-graphic-tee", "tee", ["#7a1020", "#1e3a8a"], "solid", "burst", None),
    ("t-shirts", "butterfly-graphic-tee", "tee", ["#8ecff0", "#e5e5e5"], "solid", "butterfly", None),
    ("t-shirts", "plain-cotton-tee", "tee", ["#e8e4da", "#111111"], "solid", None, None),
    ("shirts", "linen-blend-casual-shirt", "shirt", ["#d9a7a7", "#9ec5d8"], "solid", None, None),
    ("shirts", "formal-full-sleeve-shirt", "shirt", ["#f4f4f4", "#1c2b4a"], "solid", None, None),
    ("shirts", "classic-check-shirt", "shirt", ["#4b6aa8", "#8a2f2f"], "check", None, None),
    ("shirts", "striped-casual-shirt", "shirt", ["#2f4f8f", "#f1f1f1"], "stripe", None, None),
    ("accessories", "sports-cap", "cap", ["#111111", "#ff4a1c"], "solid", "logo", None),
    ("accessories", "sports-socks-pack", "socks", ["#f2f2f2", "#111111"], "solid", None, None),
]

CATEGORY_ART = {
    "jerseys": ("jersey", "#d4281f", 10, "#E6E2DA"),
    "sports-wear": ("shorts", "#0b1f4d", None, "#DDD8CE"),
    "t-shirts": ("tee", "#f6c90e", None, "#E6E2DA"),
    "shirts": ("shirt", "#4b6aa8", None, "#DDD8CE"),
    "accessories": ("cap", "#111111", None, "#E6E2DA"),
}


def save(img, path, q=82):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "JPEG", quality=q, optimize=True, progressive=True)


def main():
    # products
    for cat, slug, kind, cols, pattern, pr, num in PRODUCTS:
        base = cols[0]
        bg1 = STONE
        bg2 = "#CFC9BD" if lum(base) < 0.25 else "#161513"
        a = garment(kind, base, pattern, (800, 1000), bg1, slug, pr, num)
        b = garment(kind, cols[1] if lum(cols[1]) > 0.1 and kind not in ("jersey",) else base, pattern, (800, 1000), bg2, slug, pr, num)
        save(a, f"{ROOT}/products/{cat}/{slug}-1.jpg")
        save(b, f"{ROOT}/products/{cat}/{slug}-2.jpg")

    # categories (4:5)
    for cat, (kind, base, num, bg) in CATEGORY_ART.items():
        im = garment(kind, base, "solid", (1000, 1250), bg, cat, "eye" if kind == "tee" else None, num)
        save(im, f"{ROOT}/categories/{cat}.jpg")

    # hero
    from PIL import ImageChops
    W, H = 2000, 1250
    hero = Image.new("RGB", (W, H), INK)
    hd = ImageDraw.Draw(hero)
    for r, col in ((900, "#121212"), (680, "#171717"), (460, "#1d1d1d")):
        hd.ellipse([1560 - r, 470 - r, 1560 + r, 470 + r], fill=col)
    g = garment("jersey", "#d4281f", "solid", (800, 1000), INK, "", None, 10).crop((90, 170, 710, 830))
    g = g.resize((640, 680), Image.LANCZOS)
    diff = ImageChops.difference(g, Image.new("RGB", g.size, INK)).convert("L").point(lambda v: 255 if v > 10 else 0)
    hero.paste(g, (1190, 70), diff)
    hd = ImageDraw.Draw(hero)
    hd.rectangle([0, H - 14, W, H], fill=ACCENT)
    save(hero, f"{ROOT}/brand/hero.jpg", 84)

    # brand band
    W, H = 2000, 1000
    band = Image.new("RGB", (W, H), "#161513")
    bd = ImageDraw.Draw(band)
    bd.polygon([(0, 0), (900, 0), (500, H), (0, H)], fill="#1d1c1a")
    bd.polygon([(900, 0), (1020, 0), (620, H), (500, H)], fill=ACCENT)
    for i, (k, c, n) in enumerate((("jersey", "#d4281f", 10), ("tee", "#f6c90e", None), ("shirt", "#4b6aa8", None))):
        gi = garment(k, c, "solid", (800, 1000), "#161513", "", "eye" if k == "tee" else None, n).resize((560, 700), Image.LANCZOS)
        band.paste(gi, (1000 + i * 330 - 60, 150))
    save(band, f"{ROOT}/brand/brand-band.jpg", 84)

    # team
    team = Image.new("RGB", (1200, 1500), STONE)
    for i, (c, n) in enumerate((("#d4281f", 10), ("#1d4ed8", 7), ("#111111", 11))):
        gi = garment("jersey", c, "solid", (800, 1000), STONE, "", None, n).resize((640, 800), Image.LANCZOS)
        team.paste(gi, (-40 + i * 300, 80 + i * 260))
    save(team, f"{ROOT}/brand/team-orders.jpg", 84)

    # og
    og = Image.new("RGB", (1200, 630), INK)
    od = ImageDraw.Draw(og)
    od.rectangle([0, 0, 18, 630], fill=ACCENT)
    od.text((70, 250), "MENSSOME", font=font(120), fill=PAPER)
    od.text((74, 390), "SPORTS & MEN'S WEAR  |  SALEM", font=font(34, False), fill="#bdb8ad")
    save(og, f"{ROOT}/brand/og.jpg", 86)
    print("done")


if __name__ == "__main__":
    main()
