# check.py probe.json : reads where every text and the camera are on every frame (src/shoot.mjs --probe) and applies the two rules
import sys, json
from collections import defaultdict
P = json.load(open(sys.argv[1], encoding='utf8')); Q = json.load(open('src/cues.json', encoding='utf8')); F0, FR = P['from'], P['frames']; sec = lambda f: (F0 + f) / 60
SLAMS = {'SHED lands': (Q['shed'], .32), 'the word fires': (Q['fire'], .45), 'GO impact': (Q['smash'] - 1, 1.6), 'L is hit': (Q['hit'], .2), **{f'BOX {i}': (b, .3) for i, b in enumerate(Q.get('boxes', []), 1)}}
slam = lambda f: next((k for k, (b, d) in SLAMS.items() if b * .4 - .3 <= sec(f) <= b * .4 + d), None)
TYPED = ('command', 'answer', 'go ahead')                # these appear a letter at a time, as typing does
tr = defaultdict(dict)                                   # tr[id][frame] = glyph boxes
for f, fr in enumerate(FR):
    for i, *xy in fr['text']: tr[i].setdefault(f, []).append(xy)
vis = lambda g: any(-20 < g[k] < 1940 and -20 < g[k + 1] < 1100 for k in (0, 2)); allin = lambda G: all(-4 <= min(g[0], g[2]) and max(g[0], g[2]) <= 1924 and -4 <= min(g[1], g[3]) and max(g[1], g[3]) <= 1084 for g in G)
def series(name, get, frames, limit):                    # reversals under 50 ms apart, and single-frame jumps
    out = []
    for ax in 'xy':
        last = None; sign = 0; prev = None; v0 = 0; still = 0
        for f in frames:
            p = get(f, ax)
            if p is None or prev is None or f - prev[0] != 1: prev = (f, p) if p is not None else None; v0 = None; sign = 0; last = None; continue
            v = p - prev[1]; TOP[name] = max(TOP.get(name, 0), 0 if slam(f) else abs(v))
            if abs(v) <= .3: still += 1
            else:
                if still > 3: sign = 0; last = None          # it had come to rest: this is a new movement
                still = 0
                s = 1 if v > 0 else -1
                if sign and s != sign:
                    if last is not None and f - last < 3: out.append((sec(f), name, f'{ax} turns back twice in {(f - last) * 1000 / 60:.0f} ms', slam(f)))
                    last = f
                sign = s
            if v0 is not None and abs(v) > limit and abs(v0) < abs(v) * .12: out.append((sec(f), name, f'{ax} jumps {v:.0f} px in one frame', slam(f)))
            v0 = v; prev = (f, p)
    return out
TOP = {}; flags = []
for i, D in tr.items():
    n = max(len(G) for G in D.values())
    for g in range(n):
        for c in ((0,) if next(iter(D.values()))[0][4] & 1 else (0, 2)):          # a typed line grows on its right: only its left edge is judged
            get = lambda f, ax: (D[f][g][c + (ax == 'y')] if f in D and len(D[f]) == n and vis(D[f][g]) else None); flags += series(i, get, sorted(D), 12)
    fs = sorted(D)
    for a, f in zip([-9] + fs, fs):                      # turning up in the middle of the frame at full size
        if f - a > 1 and f > 0 and not D[f][0][4] & 2 and i not in TYPED and abs(sec(f) - Q['go'] * .4) > .02 and allin(D[f]) and abs(D[f][0][3] - D[f][0][1]) > 60 and not any(i != j and f - 1 in tr[j] for j in tr if set(map(lambda q: round(q[0]), D[f])) & set(map(lambda q: round(q[0]), tr[j].get(f - 1, [])))): flags.append((sec(f), i, 'appears without travelling', slam(f)))
def freezes(name, pos, frames):                          # moving, dead still for under 0.25 s, moving on the same way
    out = []; run = 0; v0 = None; last = None
    for f in frames:
        p = pos(f); q = pos(f - 1) if f and f - 1 in frames else None
        if p is None or q is None: run = 0; v0 = None; continue
        v = (p[0] - q[0], p[1] - q[1]); s = (v[0] ** 2 + v[1] ** 2) ** .5
        if s < .6: run += 1
        else:
            if s > 3 and v0 and 0 < run < 15 and v[0] * v0[0] + v[1] * v0[1] > 0: out.append((sec(f), name, f'freeze of {run * 1000 / 60:.0f} ms in the middle of a movement', slam(f)))
            if s > 3: v0 = v; run = 0
    return out
for i, D in tr.items():
    n = max(len(G) for G in D.values())
    if i not in TYPED: flags += [q for g in range(n) for q in freezes(i, lambda f: tuple(D[f][g][:2]) if f in D and len(D[f]) == n and vis(D[f][g]) else None, sorted(D))]
cam = [fr['cam'] for fr in FR]; flags += series('camera', lambda f, ax: cam[f]['xy'.index(ax)], [f for f in range(len(FR)) if f == 0 or cam[f][3] == cam[f - 1][3]], 12)
seen = set(); bad = 0; print('MOTION: every text and the camera, every frame,', len(FR), 'frames from', f'{sec(0):.2f} s')
for t, n, w, s in sorted(flags, key=lambda q: q[0]):
    k = (n, w.split(' ')[1], round(t * 5))
    if k in seen: continue
    seen.add(k); bad += s is None; print(f'  {t:6.2f} s  {n:22s} {w}' + (f'   (named slam: {s})' if s else '   <-- FLAG'))
print(f'  {bad} flags outside the named slams\n  fastest movement in one frame outside the slams, px:', ', '.join(f'{k} {v:.0f}' for k, v in TOP.items())); print(f'\nREADING: 0.5 s + 0.4 s a word unless plan.mjs sets another time, complete and moving less than 1 px a frame\n  {"text":24s}words  needs   has    from     to')
for i, q in Q['texts'].items():
    D = tr.get(i)
    if not D: continue
    n = max(len(G) for G in D.values()); best = (0, 0, 0); a = None; prev = None
    for f in range(len(FR) + 1):
        G = D.get(f) if i != 'command' or sec(f) < Q['catIn'] * .4 else None;  # the command is judged at full size, before it shrinks
        ok = G is not None and len(G) == n and allin(G)
        if ok and prev and len(prev) == n: ok = all(max(abs(x - y) for x, y in zip(g[:4], h[:4])) < 1 for g, h in zip(G, prev))
        elif ok and f > 0: ok = False
        if ok: a = f if a is None else a; best = max(best, (f - a + 1, a, f))
        else: a = None
        prev = G
    need = q['need']; has = best[0] / 60; print(f"  {i:24s}{q['words']:4d}  {need:5.2f}  {has:5.2f}  {sec(best[1]):6.2f} {sec(best[2]):6.2f}  {'ok' if has >= need - .02 else 'SHORT'}  {q['note']}")
print('  exceptions, words that hit rather than words to read: BOX, BOX. from the first landing %.2f s, both together %.2f s; GO. GO. GO. from the first landing %.2f s, all three standing about %.2f s' % ((Q['boxOut'] - Q['box']) * .4, (Q['boxOut'] - Q['box'] - 1) * .4, (Q['smash'] - Q['gos'][0]) * .4, (Q['smash'] - Q['gos'][2]) * .4))
