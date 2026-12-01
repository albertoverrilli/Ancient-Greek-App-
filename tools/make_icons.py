"""Draw the Φωνή icons (web app, Android launcher and splash) from one design:
a parchment φ in EB Garamond on an ink medallion with a thin gilt ring,
matching the lesson medallions in the app.

Run from the repo root:  .venv-tools/Scripts/python tools/make_icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / 'app'
RES = APP / 'android/app/src/main/res'
FONT = APP / 'node_modules/@fontsource/eb-garamond/files/eb-garamond-greek-500-normal.woff'

INK = (43, 36, 29)  # --btn
INK_LIGHT = (93, 84, 74)  # highlight of the medallion gradient
PARCHMENT = (250, 243, 230)  # --btn-ink
PAPER = (244, 238, 227)  # --paper
GILT = (168, 131, 58)  # --gilt
SS = 4  # supersampling for smooth edges


def ink_field(size: int) -> Image.Image:
    """Ink with a soft light from the upper left, like the in-app medallions."""
    small = 64
    g = Image.new('RGB', (small, small))
    px = g.load()
    cx, cy = small * 0.34, small * 0.28
    for y in range(small):
        for x in range(small):
            d = min(1.0, (((x - cx) ** 2 + (y - cy) ** 2) ** 0.5) / (small * 0.75))
            t = d**0.9
            px[x, y] = tuple(round(INK_LIGHT[i] * (1 - t) + INK[i] * t) for i in range(3))
    return g.resize((size, size), Image.BICUBIC)


def glyph_layer(size: int, glyph_height: float) -> Image.Image:
    """φ in parchment, its ink box centred in a transparent square."""
    big = size * SS
    font = ImageFont.truetype(str(FONT), int(glyph_height * SS * 1.45))
    probe = Image.new('L', (big * 2, big * 2), 0)
    ImageDraw.Draw(probe).text((big // 2, big // 2), 'φ', font=font, fill=255)
    box = probe.getbbox()
    mark = probe.crop(box)
    scale = glyph_height * SS / mark.height
    mark = mark.resize((max(1, round(mark.width * scale)), round(glyph_height * SS)), Image.LANCZOS)
    layer = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    colour = Image.new('RGBA', mark.size, PARCHMENT + (255,))
    layer.paste(colour, ((big - mark.width) // 2, (big - mark.height) // 2), mark)
    return layer


def ring_layer(size: int, radius: float, width: float) -> Image.Image:
    big = size * SS
    layer = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    c = big / 2
    r = radius * SS
    ImageDraw.Draw(layer).ellipse((c - r, c - r, c + r, c + r), outline=GILT + (255,), width=max(1, round(width * SS)))
    return layer


def emblem(size: int, scale: float = 1.0) -> Image.Image:
    """Transparent square with the gilt ring and φ, scaled to `scale` of the square."""
    layer = ring_layer(size, size * 0.40 * scale, size * 0.014 * scale)
    layer.alpha_composite(glyph_layer(size, size * 0.50 * scale))
    return layer.resize((size, size), Image.LANCZOS)


def shape_mask(size: int, shape: str) -> Image.Image:
    big = size * SS
    m = Image.new('L', (big, big), 0)
    d = ImageDraw.Draw(m)
    if shape == 'circle':
        d.ellipse((0, 0, big - 1, big - 1), fill=255)
    elif shape == 'rounded':
        d.rounded_rectangle((0, 0, big - 1, big - 1), radius=round(big * 0.22), fill=255)
    else:
        d.rectangle((0, 0, big, big), fill=255)
    return m.resize((size, size), Image.LANCZOS)


def full_icon(size: int, shape: str) -> Image.Image:
    base = ink_field(size).convert('RGBA')
    base.alpha_composite(emblem(size))
    out = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    out.paste(base, (0, 0), shape_mask(size, shape))
    return out


def splash(w: int, h: int) -> Image.Image:
    img = Image.new('RGB', (w, h), PAPER)
    d = min(w, h)
    m = round(d * 0.30)
    medal = ink_field(m).convert('RGBA')
    medal.alpha_composite(emblem(m, 0.92))
    img.paste(medal, ((w - m) // 2, (h - m) // 2), shape_mask(m, 'circle'))
    return img


def main() -> None:
    # web app (full-bleed squares work as both "any" and "maskable")
    for s in (192, 512):
        full_icon(s, 'square').save(APP / f'public/icon-{s}.png')

    # Android launcher: legacy square and round icons, plus the adaptive foreground
    legacy = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
    for density, s in legacy.items():
        d = RES / f'mipmap-{density}'
        full_icon(s, 'rounded').save(d / 'ic_launcher.png')
        full_icon(s, 'circle').save(d / 'ic_launcher_round.png')
        fg = s * 108 // 48  # adaptive layers are 108dp, of which the middle 66dp is always visible
        emblem(fg, 66 / 108 * 0.95).save(d / 'ic_launcher_foreground.png')
    (RES / 'values/ic_launcher_background.xml').write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        f'    <color name="ic_launcher_background">#{INK[0]:02X}{INK[1]:02X}{INK[2]:02X}</color>\n'
        '</resources>\n',
        encoding='utf-8',
    )

    # splash screens: keep each existing image's size
    for p in RES.glob('drawable*/splash.png'):
        with Image.open(p) as old:
            w, h = old.size
        splash(w, h).save(p)

    print('icons written')


if __name__ == '__main__':
    main()
