# Turns a variable font into outlines at three widths, so the film can stretch letters for real.
import sys, json, io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
import uharfbuzz as hb
src, out, wght, *ws = sys.argv[1:]
chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,…?!—–-:'\"“”’/[]="
data = {"widths": [float(w) for w in ws], "glyphs": {}, "kern": {}}
print({a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in TTFont(src)['fvar'].axes})
for w in ws:
    f = instancer.instantiateVariableFont(TTFont(src), {"wght": float(wght), "wdth": float(w)}, overlap=instancer.OverlapMode.KEEP_AND_DONT_SET_FLAGS)
    f.flavor = None
    gs, cm = f.getGlyphSet(), f.getBestCmap()
    data["upm"] = f['head'].unitsPerEm; data["cap"] = f['OS/2'].sCapHeight
    for c in chars:
        if ord(c) not in cm: print("missing", c); continue
        p = DecomposingRecordingPen(gs); g = gs[cm[ord(c)]]; g.draw(p)
        cmds = []
        for op, a in p.value:
            if op == 'moveTo': cmds.append(['M', *a[0]])
            elif op == 'lineTo': cmds.append(['L', *a[0]])
            elif op == 'qCurveTo':
                if a[-1] is None:
                    pts = list(a[:-1]); s = ((pts[-1][0]+pts[0][0])/2, (pts[-1][1]+pts[0][1])/2)
                    cmds.append(['M', *s]); a = (*pts, s)
                for q in decomposeQuadraticSegment(a): cmds.append(['Q', *q[0], *q[1]])
            elif op == 'curveTo': cmds.append(['C', *a[0], *a[1], *a[2]])
            else: cmds.append(['Z'])
        data["glyphs"].setdefault(c, []).append({"a": g.width, "d": cmds})
    if w == ws[len(ws)//2]:
        b = io.BytesIO(); f.save(b); font = hb.Font(hb.Face(b.getvalue()))
        def adv(s):
            bf = hb.Buffer(); bf.add_str(s); bf.guess_segment_properties(); hb.shape(font, bf, {"liga": False}); return sum(p.x_advance for p in bf.glyph_positions)
        one = {c: adv(c) for c in chars}
        for a in chars:
            for c in chars:
                k = adv(a+c)-one[a]-one[c]
                if k: data["kern"][a+c] = k
for c, v in data["glyphs"].items():
    assert len({len(x["d"]) for x in v}) == 1, c
json.dump(data, open(out, "w"), separators=(',', ':'))
print(out, len(data["glyphs"]), len(data["kern"]))
