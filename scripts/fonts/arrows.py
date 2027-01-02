"""Archivo has no diagonal arrow, and its upright ones are taller than the level one.
This turns Archivo's own right arrow into ↗ ↑ ↓, so every arrow on the site matches.
Run from the repo root: python scripts/fonts/arrows.py   (needs: pip install fonttools brotli)
Archivo is under the SIL Open Font License; the result carries its own name, as the licence asks."""
from math import radians
from fontTools.fontBuilder import FontBuilder
from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC = 'node_modules/@fontsource-variable/archivo/files/archivo-extra-standard-normal.woff2'
for weight in (400, 700):
    font = instantiateVariableFont(TTFont(SRC), {'wght': weight, 'wdth': 100})
    name, glyphs = font.getBestCmap()[0x2192], font.getGlyphSet()
    box = BoundsPen(glyphs); glyphs[name].draw(box)
    x0, y0, x1, y1 = box.bounds; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    made, widths = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (500, 0)}
    for new, angle, scale in (('northeast', 45, .94), ('up', 90, .9), ('down', -90, .9)):
        # turn around the middle, then stand it on the middle of the capitals with even space at both sides
        turned = BoundsPen(None); t = Transform().rotate(radians(angle)).scale(scale).translate(-cx, -cy)
        glyphs[name].draw(TransformPen(turned, t)); a, b, c, d = turned.bounds; side = 60
        pen = TTGlyphPen(None); mid = 343
        glyphs[name].draw(TransformPen(pen, Transform().translate(side - a, mid - (b + d) / 2).transform(t)))
        made[new] = pen.glyph(); widths[new] = (round(c - a + 2 * side), side)
    fb = FontBuilder(font['head'].unitsPerEm, isTTF=True)
    fb.setupGlyphOrder(list(made)); fb.setupCharacterMap({0x2197: 'northeast', 0x2191: 'up', 0x2193: 'down'})
    fb.setupGlyf(made); fb.setupHorizontalMetrics(widths)
    fb.setupHorizontalHeader(ascent=font['hhea'].ascent, descent=font['hhea'].descent)
    fb.setupNameTable({'familyName': 'Site Arrows', 'styleName': 'Bold' if weight == 700 else 'Regular', 'licenseDescription': 'SIL Open Font License 1.1'})
    fb.setupOS2(sTypoAscender=font['hhea'].ascent, sTypoDescender=font['hhea'].descent, usWeightClass=weight); fb.setupPost()
    fb.font.flavor = 'woff2'; fb.save(f'src/fonts/arrows-{weight}.woff2'); print(weight, widths, font['OS/2'].sCapHeight, font['head'].unitsPerEm)
