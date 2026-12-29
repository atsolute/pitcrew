# The score: every note and effect is synthesised here and written against src/cues.json. 150 BPM, D.
# sound.py out.wav [stem]   stem: band | fx, to listen to or measure one side
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter, fftconvolve
from scipy.io import wavfile; from scipy.interpolate import PchipInterpolator
SR, BEAT = 48000, .4; C = json.load(open('src/cues.json', encoding='utf8')); OUT = sys.argv[1]; STEM = sys.argv[2] if len(sys.argv) > 2 else ''
N = int(C['stop'] * BEAT * SR); rng = np.random.default_rng(11); T = lambda d: np.arange(int(d * SR)) / SR; b = lambda n: n * BEAT
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
drive = lambda x, k: np.tanh(x * k) / np.tanh(k)
fade = lambda x, a=.002, z=.01: x * np.minimum(1, np.arange(len(x)) / (a * SR)) * np.minimum(1, (len(x) - np.arange(len(x))) / (z * SR))
class Bus:
    def __init__(s, n): s.n = n; s.dry = np.zeros((n, 2)); s.wet = np.zeros((n, 2))
    def put(s, x, t, g=1., pan=0., send=0.):
        i = int(round(t * SR)); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, s.n - i)]
        st = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414 * g; s.dry[i:i + len(x)] += st; s.wet[i:i + len(x)] += st * send
    def mix(s, ir, g):
        w = np.stack([fftconvolve(s.wet[:, i], ir[:, i])[:s.n] for i in (0, 1)], 1); return s.dry + w * g
def ir(d, k, lo, hi): x = np.stack([filt(noise(d) * np.exp(-T(d) * k), 'bandpass', [lo, hi]) for _ in (0, 1)], 1); return x / np.sqrt((x ** 2).sum(0))
ROOM, SPRING = ir(.55, 10, 200, 5000), ir(1.4, 4.2, 350, 3000)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
hz = lambda n: 440 * 2 ** ((NOTE[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
memo = {}
def pluck(f, d, damp=.3, sus=.996, pick=.18):             # a plucked string
    k = (round(f, 2), round(d, 3), damp, sus)
    if k in memo: return memo[k]
    P = SR / f; n = int(P - damp); fr = P - damp - n; ex = np.zeros(int(d * SR)); burst = filt(rng.uniform(-1, 1, n + 1), 'lowpass', 5200, 1); m = min(len(ex), n + 1); ex[:m] = burst[:m]; q = int(n * pick)
    ex[q:] -= .7 * ex[:len(ex) - q].copy(); a = np.zeros(n + 4); a[0] = 1; tap = np.convolve([1 - fr, fr], [1 - damp, damp]) * sus; a[n:n + 3] -= tap; y = lfilter([1], a, ex); y /= abs(y).max() + 1e-9; memo[k] = y; return y
def cab(x): return filt(filt(x, 'highpass', 150), 'lowpass', 4200, 2)
# --- players
def kick(B, t, g=.95): u = T(.3); B.put(fade(drive(np.sin(2 * np.pi * (48 * u + 120 * (1 - np.exp(-u * 42)) / 42)) * np.exp(-u * 13), 2.4)), t, g * .85)
def snare(B, t, g=.5): u = T(.24); B.put(filt(noise(.24), 'bandpass', [500, 5200]) * np.exp(-u * 19) * .5 + (np.sin(2 * np.pi * 188 * u) + .5 * np.sin(2 * np.pi * 331 * u)) * np.exp(-u * 22) * .8, t, g, .05, .3)
def hat(B, t, g=.1, o=0): d = .24 if o else .07; u = T(d); B.put(fade(filt(noise(d), 'highpass', 6800, 3) * np.exp(-u * (13 if o else 62))), t, g, .3)
def crash(B, t, g=.2): u = T(1.5); B.put(filt(noise(1.5), 'bandpass', [3600, 13000]) * np.exp(-u * 3.4), t, g, -.25, .2)
def tom(B, t, f, g=.6, p=0): u = T(.34); B.put(drive(np.sin(2 * np.pi * (f * u + f * .5 * (1 - np.exp(-u * 30)) / 30)) * np.exp(-u * 10), 1.8), t, g, p, .25)
def bell(B, t, g=.12): u = T(.16); B.put(np.tanh(3 * (np.sin(2 * np.pi * 562 * u) + np.sin(2 * np.pi * 845 * u))) * np.exp(-u * 26), t, g, .35, .1)
def clap(B, t, g=.3):
    for q in (0, .011, .023): u = T(.09); B.put(filt(noise(.09), 'bandpass', [900, 3600]) * np.exp(-u * (90 if q < .02 else 34)), t + q, g, -.2, .35)
def bass(B, t, n, d=.19, g=.5, cut=1500):
    f = hz(n); u = T(d); x = sum(np.sin(2 * np.pi * f * k * u) / k ** .75 * np.exp(-u * k * 1.5) for k in range(1, 16)); x = filt(drive(x, 2.2), 'lowpass', cut); B.put(fade(x - .45 * filt(x, 'lowpass', 90), .003, .014), t, g * .8)
def chord(B, t, n, d=.36, g=.26, p=-.35, mute=0):          # two guitars, left and right
    f = hz(n)
    for q, side in ((1, p), (1.004, -p)): x = sum(pluck(f * h * q, d, .5 if mute else .32, .97 if mute else .997) for h in (1, 1.4983, 2)); B.put(fade(cab(drive(x, 3.4)), .001, .02), t, g, side, .12)
def lead(B, t, n, d=.2, g=.3, trem=0, p=.12):              # the twang
    f = hz(n); reps = int(round(d / .1)) if trem else 1; dd = d / reps
    for i in range(reps):
        x = pluck(f, max(dd * 1.5, .16) if not trem else dd * 1.3, .22, .9985); v = 1 + .004 * np.sin(2 * np.pi * 5.6 * np.arange(len(x)) / SR); y = np.interp(np.minimum(len(x) - 1, np.cumsum(v)), np.arange(len(x)), x); B.put(fade(filt(filt(drive(y, 1.9), 'lowpass', 3800), 'highpass', 220), .001, .03), t + i * dd, g * (1 if i % 2 == 0 else .82), p, .55)
# --- phrases: eighth notes, two different bars, then somewhere else, then home
RA = ['D2', 'D3', 'D2', 'F2', 'G2', 'G#2', 'A2', 'C3']; RB = ['D2', 'D3', 'C3', 'A2', 'G2', 'F2', 'D2', 'C2']; RG = ['G2', 'G3', 'G2', 'A#2', 'C3', 'C#3', 'D3', 'F3']; RAA = ['A2', 'A3', 'A2', 'C#3', 'E3', 'D3', 'C#3', 'A2']; RP = ['D2', 'D2', 'D3', 'D2', 'C3', 'D2', 'A2', 'C3']
def groove(B, t0, bars, g=1., gtr=True, start=0, stop=99, hats=True, fill=False, busy=1):  # t0 and offsets in beats
    for i, bar in enumerate(bars):
        for e in range(8):
            q = i * 4 + e / 2
            if not start <= q < stop: continue
            t = b(t0 + q); bass(B, t, bar[e], .19, .5 * g)
            if e in (0, 3, 6)[:2 + busy]: kick(B, t, .85 * g)
            if e in (2, 6): snare(B, t, .5 * g)
            if hats: hat(B, t, (.12 if e % 2 else .08) * g, e == 7); hat(B, t + b(.25), .035 * g)
            if gtr: 
                if e in (0, 3): chord(B, t, bar[0], .5 if e == 3 else .3, .2 * g)
                elif e in (1, 2, 5): chord(B, t, bar[0], .08, .15 * g, mute=1)
        if fill and i == len(bars) - 1:
            for k, f in enumerate((210, 180, 150, 120)): tom(B, b(t0 + i * 4 + 3 + k / 4), f, .5 * g, .4 - k * .25)
def tune(B, t0, notes, g=.3):
    for q, n, d, *tr in notes: lead(B, b(t0 + q), n, b(d), g, bool(tr))
def stab(B, t, n, g=1., d=.5): chord(B, t, n, d, .3 * g); bass(B, t, n, min(d, .4), .55 * g); kick(B, t, .9 * g); snare(B, t, .45 * g); crash(B, t, .16 * g)
band, fx = Bus(N), Bus(N)

RBB = ['A#2', 'F3', 'D3', 'F3', 'A#2', 'D3', 'F3', 'D3']; RFF = ['F2', 'C3', 'A2', 'C3', 'F2', 'A2', 'C3', 'A2']; RD = ['D2', 'A2', 'D3', 'A2', 'F#2', 'A2', 'D3', 'E3']
def engine(t0, d, f, g, pan=None, rough=.5):               # f and g are functions of 0..1
    u = np.linspace(0, 1, int(d * SR)); ff = f(u); ph = np.cumsum(ff) / SR; x = sum(np.sin(2 * np.pi * ph * h + h * h * .7) / h ** .8 for h in (.5, 1, 1.5, 2, 3, 4, 5, 6)); fire = np.maximum(0, np.sin(2 * np.pi * ph)) ** 3
    x = drive(x * .5 + filt(noise(d)[:len(u)], 'bandpass', [150, 1800]) * fire * rough, 1.8); x = filt(x, 'lowpass', 1700) * g(u); x = fade(x, .01, .02); p = 0 if pan is None else pan(u)
    i = int(t0 * SR); m = min(len(x), N - i); th = (np.broadcast_to(p, x.shape) + 1) * np.pi / 4; fx.dry[i:i + m] += np.stack([x * np.cos(th), x * np.sin(th)], 1)[:m]
def bang(t, g=.5, f=70): u = T(.3); fx.put(drive(np.sin(2 * np.pi * (f * u + 60 * (1 - np.exp(-u * 30)) / 30)) * np.exp(-u * 14), 2.4) + filt(noise(.3), 'bandpass', [160, 2400]) * np.exp(-u * 30) * .9, t, g, -.1, .25)
def clonk(t, f=310, g=.3): u = T(.5); fx.put(sum(np.sin(2 * np.pi * f * r * u + r) * np.exp(-u * (9 + 5 * r)) / (1 + .3 * r) for r in (1, 1.51, 2.32, 3.4)) + filt(noise(.5), 'bandpass', [300, 2500]) * np.exp(-u * 90) * .7, t, g, .3, .4)
def thud(t, g=.6, f=52): u = T(.5); fx.put(drive(np.sin(2 * np.pi * (f * u + 50 * (1 - np.exp(-u * 24)) / 24)) * np.exp(-u * 9), 2) + filt(noise(.5), 'lowpass', 900) * np.exp(-u * 34) * .5, t, g, 0, .2)
def key(t, i, g=.3): u = T(.06); fx.put(filt(noise(.06), 'bandpass', [900, 4200]) * np.exp(-u * 150) * .5 + np.sin(2 * np.pi * (230 + 45 * np.sin(i * 7.7)) * u) * np.exp(-u * 75) * .7, t, g, -.25 + .04 * (i % 12), .15)
def squelch(t, d=.07, g=.2): x = filt(noise(d), 'bandpass', [800, 2800]); fx.put(fade(np.round(x * 3) / 3, .002, .004), t, g)
def whoosh(t, d, g=.2, hi=2000): u = T(d) / d; fx.put(filt(noise(d), 'bandpass', [220, hi]) * u ** 3, t - d, g)
def spring(t, f=190, g=.16, d=.5): u = T(d); fx.put(np.sin(2 * np.pi * (f * u + 9 * np.sin(2 * np.pi * 9 * u) * np.exp(-u * 5))) * np.exp(-u * 7), t, g, .1, .4)
def cricket(t, f=4550, g=.13):
    for i in range(4): u = T(.013); fx.put(np.sin(2 * np.pi * f * u) * np.sin(np.pi * u / .013) ** 2, t + i * .019, g * (1 - .08 * i), .5, .35)
def tink(t, f, g=.05): u = T(.35); fx.put(sum(np.sin(2 * np.pi * f * r * u) * np.exp(-u * (16 + 9 * r)) for r in (1, 2.76)), t, g, -.3, .6)
def gun(t, g=.24):                                          # a wheel gun: a ratchet that winds up and bites
    d = .3; u = T(d); r = 34 + 60 * u / d; ph = np.cumsum(r) / SR; x = (np.maximum(0, np.sin(2 * np.pi * ph)) ** 6) * (filt(noise(d), 'bandpass', [500, 3200]) + np.sin(2 * np.pi * np.cumsum(420 + 500 * u / d) / SR) * .8); fx.put(fade(drive(x, 1.6), .002, .02), t, g, .3, .15)
def slam(t, g=1., f=36.7):                                  # a steel door the size of the screen
    u = T(1.2); fx.put(drive(np.sin(2 * np.pi * (f * u + 74 * (1 - np.exp(-u * 16)) / 16)) * np.exp(-u * 4.6), 2.6), t, .85 * g); c = T(.16); fx.put(filt(noise(.16), 'bandpass', [160, 3400]) * np.exp(-c * 30), t, .55 * g, 0, .5)
    m = T(.8); fx.put(sum(np.sin(2 * np.pi * h * m + i) * np.exp(-m * (8 + i * 2.4)) for i, h in enumerate([147, 233, 391, 587, 911])) / 5, t, .4 * g, 0, .4)
def slide(t, d, f0, f1, g=.2): u = T(d); f = f0 * (f1 / f0) ** (u / d); fx.put(fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * (.6 + .4 * u / d), .01, .01), t, g, 0, .3)
def snap_(B, t, g=.2): u = T(.07); B.put(filt(noise(.07), 'bandpass', [1300, 3600]) * np.exp(-u * 95) + .5 * np.sin(2 * np.pi * 1500 * u) * np.exp(-u * 120), t, g, .3, .5)
def pad(B, t, notes, d, g=.05):                             # a soft held chord, under words that are being read
    u = T(d); e = np.minimum(1, u / .12) * np.minimum(1, (d - u) / .25)
    for i, n in enumerate(notes): f = hz(n); B.put(filt(sum(np.sin(2 * np.pi * f * h * u * (1 + .0015 * k)) / h ** 1.6 for h in range(1, 6) for k in (-1, 1)), 'lowpass', 1600) * e * (1 + .12 * np.sin(2 * np.pi * 5 * u)), t, g, -.5 + i * .5, .5)
def blip(t, f, g=.1, d=.09): u = T(d); fx.put(np.tanh(2 * np.sin(2 * np.pi * f * u) * np.exp(-u * 20)), t, g, .1, .15)
def plop(t, g=.12): u = T(.12); fx.put(np.sin(2 * np.pi * (700 * u + 2600 * u * u)) * np.exp(-u * 26), t, g, -.2, .8)
def roll_(t, d=.3, g=.05, up=True): u = T(d) / d; fx.put(fade(filt(noise(d), 'bandpass', [260, 1500]) * np.sin(np.pi * (u ** 1.5 if up else u ** .7)), .01, .02), t, g)
# ===== 1. The band is mid-song. The tape slows with the car: the same speed curve drives both
Q = C; tn = int(9.5 * SR); tape = Bus(tn); groove(tape, 0, [RA, RB, RG, RA, RB], 1.); crash(tape, 0, .2); crash(tape, b(8), .16)
tune(tape, 0, [(0, 'D5', .5), (.5, 'F5', .5), (1, 'G5', .5), (1.5, 'G#5', .25), (1.75, 'G5', .25), (2, 'F5', .5), (2.5, 'D5', 1), (4, 'C5', .5), (4.5, 'D5', .5), (5, 'F5', .75, 1), (6, 'D5', .5), (6.5, 'C5', .5), (7, 'A4', 1, 1), (8, 'G5', .5), (8.5, 'A#5', .5), (9, 'C6', .5), (9.5, 'C#6', .5), (10, 'D6', 1.5, 1), (12, 'A5', .5), (12.5, 'G5', .5), (13, 'F5', 1)], .3)
k0 = Q['cough'][0]; tp = tape.mix(SPRING, .5); t = np.arange(N) / SR; KN = np.array([(-99, 1), (.1, 1), (1.1, .74), (2.1, .44), (3.1, .17), (4, 0), (999, 0)]); VA = PchipInterpolator(KN[:, 0], KN[:, 1])
sp = VA(t / BEAT - k0); rate = np.where(sp > .02, np.clip(sp, 0, 1) ** .42, 0); rate = sosfiltfilt(butter(1, 14, 'low', fs=SR, output='sos'), rate); pos = np.cumsum(np.maximum(rate, 0)); dead = int(b(k0 + 3.75) * SR); amp = np.clip(rate * 1.6, 0, 1) ** .7
TAPE = np.stack([np.interp(pos, np.arange(tn), tp[:, i]) for i in (0, 1)], 1) * amp[:, None]; TAPE[dead:] = 0; TAPE[dead - 900:dead] *= np.linspace(1, 0, 900)[:, None]
engine(0, b(k0), lambda u: 92 + 5 * np.sin(u * 60) + 4 * np.sin(u * 23), lambda u: .10 + .05 * (np.sin(u * 31) > .2))
q = Q['hit']; slide(b(q - 1.2), b(1.1), 300, 620, .05); clonk(b(q), 340, .46); spring(b(q) + .02, 240, .13, .4); slide(b(q + .1), .55, 900, 260, .05); roll_(b(Q['tilt']), b(1.6), .09); clonk(b(Q['road']), 180, .26)
engine(b(k0), b(4), lambda u: 26 + 128 * VA(u * 4) ** .55, lambda u: np.clip(.05 + .2 * VA(u * 4), 0, .24) * (u < .97), rough=.9)
for i, g in ((0, .6), (1, .7), (2, .8)): bang(b(k0 + i), g, 68 - i * 6); bang(b(k0 + i + .25), g * .45, 90); whoosh(b(k0 + i + .9), .25, .07)
u = T(.3); fx.put(np.sin(2 * np.pi * (150 * u - 160 * u * u)) * np.exp(-u * 7) * (np.sin(2 * np.pi * 26 * u) > 0), b(Q['cough'][3]), .3, -.1, .2)      # no gas behind it
q = Q['pu']; thud(b(q), .55, 64); clonk(b(q), 130, .16); [tink(b(q + z), f, g) for z, f, g in ((1.1, 1310, .03), (3.4, 1180, .025), (5.6, 1240, .022), (7.2, 1090, .018))]; plop(b(q + 2.9))
q = Q['gone']; u = T(.13); fx.put(np.sin(2 * np.pi * (900 * u - 2900 * u * u)) * np.exp(-u * 16), b(q), .13); slide(b(q) + .05, .24, 420, 170, .05); slide(b(Q['lapOut']), .2, 330, 190, .06); clonk(b(Q['lapOut']) + .12, 210, .06)
# ===== 2. A new driver hums three notes of a tune it has never heard, asks, and gets nothing at all
q = Q['drop']; slide(b(q - .9), b(.85), 1500, 420, .07); thud(b(q), .95, 46); clonk(b(q), 150, .3); [spring(b(q + .05 + i * .75), 175 - i * 22, .13 - i * .035, .34) for i in range(3)]; clonk(b(q) + .14, 420, .05)
for z in (22, 24, 26, 28, 30): snap_(band, b(z), .34)
for z, n, d in ((23, 'D3', .4), (23.5, 'F3', .4), (25, 'D3', .4), (25.5, 'F3', .4), (26, 'G3', .8), (27, 'D3', .4), (28, 'F3', .4), (29, 'G3', .4), (29.5, 'F3', .4), (30.5, 'G3', .4), (31, 'G#3', 1.2)): bass(band, b(z), n, b(d), .36, 800)
roll_(b(Q['nsOut']), .3, .04); [roll_(b(Q['soIn'] + z), .3, .05) for z in (0, .25)]; roll_(b(Q['push']), b(1.5), .06)
hum = filt(noise(b(Q['box'] - Q['push'])), 'lowpass', 220); hum[-int(.08 * SR):] = 0; fx.put(fade(hum, .3, .01), b(Q['push']), .008)
q = Q['close'] + .5; blip(b(Q['push'] + .55), 520, .04); tink(b(Q['push'] + .55) + .4, 1870, .03); CH = [q + z for z in (0, .25, 1.25, 1.5)]; [cricket(b(z)) for z in CH]; squelch(b(Q['box'] - 1.5), .05, .07); u = T(.18); fx.put(np.sin(2 * np.pi * (500 * u + 2600 * u * u)) * np.exp(-u * 14), b(Q['box'] - 1), .07, .5, .3)
# ===== 3. BOX, BOX. Two doors, then the band clears its throat
q = Q['box']; [whoosh(b(q + z), .14, .2) for z in (0, 1)]; slam(b(q)); stab(band, b(q), 'D2', .95, .38); slam(b(q + 1), 1.1, 32.7); stab(band, b(q + 1), 'D2', .95, .7)
for z, n in ((2.5, 'F2'), (3, 'G2'), (3.25, 'G#2')): stab(band, b(q + z), n, .5, .16)
whoosh(b(Q['boxOut'] + .9), .32, .09, 1400)
# ===== 4. The command: bass and hat strut under the typing, one bell when it reads its notes
[key(b(Q['type']) + i * .035, i, .32) for i in range(14)]; groove(band, 41, [RP, RP, RG], .7, gtr=False, stop=9, busy=0); roll_(b(Q['catIn']), .36, .08); [key(b(Q['catIn'] + .42 + i * .12) + .1, i, .24) for i in range(3)]; bell(band, b(Q['catIn'] + 1.24), .12)
tune(band, 41, [(5, 'D4', .5), (5.5, 'F4', .5), (6, 'G4', 1)], .15); [snare(band, b(49 + i / 4), .07 + .03 * i) for i in range(6)]; whoosh(b(Q['find'] + .3), .5, .16)
# ===== 5. The find: the band is back. The tune's first line, and an answer it did not have before
q = Q['find']; blip(b(q), 780, .09); [roll_(b(z), .3, .05) for z in (Q['fixIn'], Q['notIn'])]; [gun(b(Q[k] + .4), .2) for k in ('fixIn', 'notIn')]; crash(band, b(51), .16); groove(band, 51, [RA, RG], .95, stop=8); groove(band, 59, [RP], .6, gtr=False, stop=2, busy=0)
thud(b(Q['ink']), .85); clonk(b(Q['ink']), 120, .25); tune(band, 51, [(0, 'D5', .5), (.5, 'F5', .5), (1, 'G5', .5), (1.5, 'G#5', .5), (2, 'G5', 1)], .24); tune(band, 55, [(0, 'A#4', .5), (.5, 'D5', .5), (1, 'F5', .5), (1.5, 'E5', .5), (2, 'D5', 1.5, 1)], .17)
[blip(b(Q['npIn']) + z, f, .12) for z, f in ((.16, 620), (.28, 466))]; roll_(b(Q['npIn']), .3, .05)
# ===== 6. The question: the band leaves it hanging. The tune tries to end three times and cannot
q = Q['ask']; roll_(b(q), .44, .12); spring(b(q + 1.2) + .05, 260, .06, .3); slide(b(Q['fuelIn'] - .1), .25, 420, 210, .04); stab(band, b(61), 'D2', .45, .3); pad(band, b(61.5), ('D4', 'F4', 'G#4'), b(6), .035)
[bass(band, b(z), n, .17, .38, 700) for z, n in ((63, 'D2'), (63.5, 'A2'), (64, 'C3'), (65, 'D2'), (65.5, 'A2'), (66, 'D#3'), (67, 'G2'), (69, 'G2'), (69.5, 'A#2'), (70, 'C3'), (71, 'G2'), (71.5, 'G#2'))]; [snap_(band, b(z), .2) for z in (62, 64, 66, 68, 70)]; [hat(band, b(z), .05) for z in range(62, 72)]
tune(band, 63, [(0, 'A4', .5), (.5, 'C5', .5), (1, 'D#5', 1.5)], .15); stab(band, b(68), 'F2', .5, .22); roll_(b(Q['fuelIn'] + .45), .3, .07); tune(band, 68, [(.5, 'A#4', .5), (1, 'D5', .5), (1.5, 'E5', 1.5)], .16)
[key(b(Q['ansIn'] + .65) + i * .045, i, .34) for i in range(12)]; key(b(Q['ansIn'] + .55), 3, .3); [bass(band, b(z), n, b(.8), .28, 500) for z, n in ((72, 'A2'), (74, 'E2'), (75, 'G#2'), (76, 'A2'))]; [hat(band, b(z / 2), .05) for z in range(148, 154)]
q = Q['merge']; whoosh(b(q), .18, .1); bang(b(q), .5, 80); clonk(b(q), 420, .22); clonk(b(q) + .32, 250, .28); thud(b(q) + .4, .45, 70); stab(band, b(78.5), 'A2', .55, .3); tune(band, 78.5, [(0, 'C#5', .5)], .2)
# ===== 7. The dial fills: toms climb with the letters, a rush, and the engine catches
q = Q['dial']; roll_(b(q), .7, .12); clonk(b(q + .35) + .45, 300, .16); [tom(band, b(79.5 + i / 4), f, .34 + .025 * i, .5 - i * .1) for i, f in enumerate((125, 135, 150, 165, 180, 195, 215, 235, 255, 275, 300))]; [tink(b(Q['needle']) + .2 + i * .1, f, .07) for i, f in enumerate((880, 1109, 1319, 1760))]; clonk(b(Q['needle']) + .72, 520, .2)
d = b(Q['go'] - Q['needle']); u = T(d); x = filt(noise(d), 'bandpass', [180, 1500]) * (u / d) ** 1.4 * np.minimum(1, (d - u) / .2); fx.put(x * (1 + .5 * np.sin(2 * np.pi * (6 * u + 5 * u * u))), b(Q['needle']), .15, 0, .2)
idle = Q['fire'] - 1.6; engine(b(Q['flood']), b(1.2), lambda u: 34 + 90 * np.sin(np.pi * u ** .8), lambda u: .04 + .15 * np.sin(np.pi * u), rough=.8)
# ===== 8. Two words, a held breath, and the word goes off
engine(b(Q['flood'] + 1.1), b(Q['shed'] - Q['flood'] - 1.1), lambda u: 42 + 3 * np.sin(u * 34), lambda u: .055 * np.minimum(1, (1 - u) * 14), rough=.7); [key(b(Q['typed']) + i * .05, i, .34) for i in range(8)]; [kick(band, b(z), .42) for z in (83, 85)]; [bass(band, b(z), 'D2', .16, .32, 500) for z in (83, 84, 85, 86)]; [hat(band, b(z / 2), .05) for z in range(166, 174)]
q = Q['shed']; whoosh(b(q), .2, .24); slam(b(q), 1.15, 36.7); stab(band, b(q), 'D2', 1.05, .8); stab(band, b(q + .5), 'D2', .45, .12)
for z, n in ((2, 'F2'), (2.5, 'G2'), (3, 'G#2'), (3.5, 'A2')): stab(band, b(q + z), n, .36, .2)
[snare(band, b(q + 4 + i / 8), .1 + i * .045) for i in range(8)]; engine(b(idle), b(1.6), lambda u: 44 + 150 * u ** 1.6, lambda u: .06 + .2 * u, rough=.7)
q = Q['fire']; slam(b(q), 1., 32.7); crash(band, b(q), .24); engine(b(q), b(1.6), lambda u: 150 * (1.25 - .5 * u), lambda u: .3 * (1 - u) ** 1.3, lambda u: -.2 + 1.1 * u); engine(b(q + 1.4), b(Q['testOut'] - q - 1), lambda u: 105 + 6 * np.sin(u * 20) - 40 * np.clip(u - .8, 0, 1), lambda u: .07 * np.minimum(1, u * 6) * np.minimum(1, (1 - u) * 5), lambda u: .5 - 1.3 * u)
groove(band, q, [RA, RAA], 1., stop=7); tune(band, q, [(0, 'D5', .25), (.25, 'F5', .25), (.5, 'G5', .25), (.75, 'G#5', .25), (1, 'A5', 1, 1), (2, 'G5', .5), (2.5, 'F5', .5), (3, 'A5', 1), (4, 'C#5', .5), (4.5, 'E5', .5), (5, 'G5', .5), (5.5, 'A#5', .5), (6, 'A5', 1, 1)], .27); [blip(b(Q['testIn'] + .3 + i * .5), f, .09) for i, f in enumerate((587, 740, 880))]
# ===== 9. GO. GO. GO.
for z, n, g, f in ((Q['gos'][0], 'D2', .8, 60), (Q['gos'][1], 'F2', .95, 54), (Q['gos'][2], 'G2', 1.15, 46)): stab(band, b(z), n, g, .18); thud(b(z), .5 * g, f)
[snare(band, b(Q['gos'][2] + .5 + i / 8), .2 + .06 * i) for i in range(4)]; z = b(Q['smash']); SPD = PchipInterpolator([-9, -.06, .1, .32, 9], [1, 1, .45, 1.08, 1.08]); uu = np.linspace(-.5, 1, 3001); xx = np.concatenate([[0], np.cumsum(SPD(uu[1:]) * .0005)]) * 4300; nose = 1120 + xx - np.interp(0, uu, xx)
engine(z - .42, .42, lambda u: 150 + 90 * u, lambda u: .04 + .36 * u ** 2, lambda u: -.9 + .7 * u, .9); slam(z, 1.15, 36.7); stab(band, z, 'A#2', 1., .4); engine(z, .9, lambda u: 240 * SPD(u * .9) * (1 - .25 * u), lambda u: .4 * (1 - u) ** 1.2, lambda u: -.2 + 1.1 * u, .9)
for i, x in enumerate((140, 285, 385, 560, 770, 930, 1190, 1560, 1800)): h = z + np.interp(x, nose, uu); fx.put(filt(noise(.1), 'bandpass', [250, 2600]) * np.exp(-T(.1) * 45), h, .26 + .02 * i, -.7 + i * .15, .3); tom(fx, h, 240 - i * 13, .2 + .015 * i, -.7 + i * .15)
crash(band, b(Q['smash'] + 1), .22); stab(band, b(Q['smash'] + .5), 'C3', .6, .16); stab(band, b(Q['smash'] + 1), 'D2', .8, .3); tune(band, Q['smash'], [(.5, 'C#6', .25), (.75, 'D6', 1.2, 1)], .32); roll_(b(Q['pan']), .64, .14)
# ===== 10. What it is: the tune at half speed over new chords, with room to read
q = 104; pad(band, b(q), ('A#3', 'D4', 'F4'), b(4), .05); pad(band, b(q + 4), ('A3', 'C4', 'F4'), b(4), .05); pad(band, b(q + 8), ('A#3', 'D4', 'G4'), b(2), .05); pad(band, b(q + 10), ('A3', 'C#4', 'G4'), b(2), .05)
groove(band, q, [RBB, RFF, RG], .62, gtr=False, start=1, stop=10, busy=0); [snap_(band, b(z), .2) for z in (106, 108, 110, 112)]; tune(band, q, [(1, 'D5', 1), (2, 'F5', 1), (3, 'G5', 1), (4, 'A5', 1.5), (5.5, 'G5', .5), (6, 'F5', 1.5), (8, 'G5', 1), (9, 'A#5', 1), (10, 'A5', 1.5, 1)], .19)
whoosh(b(Q['got']), .35, .1); thud(b(Q['got']), .75, 58); clonk(b(Q['got']), 240, .14); [snare(band, b(114 + i / 4), .06 + .035 * i) for i in range(8)]; [bass(band, b(114 + i / 2), n, .18, .4) for i, n in enumerate(('A2', 'B2', 'C#3', 'E3'))]
engine(b(Q['end'] - .1), .5, lambda u: 90 + 140 * u, lambda u: .05 + .2 * np.sin(np.pi * u), lambda u: .1 + .9 * u)
# ===== 11. The end card: the whole tune, and this time it gets home
q = 116; stab(band, b(q), 'D2', 1., .5); [roll_(b(z), .3, .07) for z in Q['tag']]; thud(b(q), .5); groove(band, q, [RD, RG, RAA], .72, stop=10, busy=0)
tune(band, q, [(1, 'D5', .5), (1.5, 'F#5', .5), (2, 'G5', .5), (2.5, 'G#5', .25), (2.75, 'A5', 1.25), (4, 'B5', .5), (4.5, 'A5', .5), (5, 'G5', .5), (5.5, 'F#5', .5), (6, 'E5', 1), (7, 'D5', 1), (8, 'C#5', .5), (8.5, 'E5', .5), (9, 'G5', .5), (9.5, 'A5', .5)], .2)
q = 126; roll_(b(Q['instIn']), .3, .08); thud(b(q), .7); stab(band, b(q), 'D2', .85, .4); [bass(band, b(q + z), n, .19, .42) for z, n in ((.5, 'D3'), (1, 'A2'), (1.5, 'D3'), (2, 'G2'), (2.5, 'G#2'))]; [hat(band, b(q + z / 2), .07) for z in range(6)]; [snare(band, b(q + 2.5 + i / 8), .12 + .05 * i) for i in range(4)]
# five notes everybody knows, and the cricket has the last two
q = Q['stop'] - 8
for z, n, m in ((1, 'D2', 'D5'), (2, 'A2', 'A4'), (2.5, 'A2', 'A4'), (3, 'B2', 'B4'), (4, 'A2', 'A4')): stab(band, b(q + z), n, .95, .17 if z == 2 else .3); lead(band, b(q + z), m, .3, .36)
cricket(b(q + 6), 4434.9, .2); cricket(b(q + 7), 4698.6, .22); z = Q['end'] + 1.5; d = Q['stop'] - z; engine(b(z), b(d), lambda u: 62 + 4 * np.sin(u * 200), lambda u: .026 * np.minimum(1, u * 5) * np.minimum(1, (1 - u) * 12), lambda u: -.7 + 1.1 * u, rough=.6)

# ===== mix: hits push the band down for a moment; one gentle limiter on the end
B1 = band.mix(ROOM, .5); spw = Bus(N); F1 = fx.mix(ROOM, .55); duck = np.ones(N)
for z in (C['box'], C['box'] + 1, C['shed'], C['fire'], C['smash']): i = int(b(z) * SR); n = int(.22 * SR); duck[i:i + n] = np.minimum(duck[i:i + n], .55 + .45 * np.linspace(0, 1, n) ** 1.5)
DYN = np.array([(0, 1), (37, 1.05), (40, 1), (41, .85), (45.5, .75), (50, .8), (51, 1), (52.5, 1), (53.5, .8), (60.5, .72), (72, .8), (77, .85), (79, 1), (88, 1.1), (89, .8), (91.5, .85), (93, 1.12), (94.2, 1), (95.5, .84), (99.5, .88), (100, 1.12), (103.5, 1.05), (105.5, .8), (113.5, .82), (116, 1.05), (117.5, .8), (125, .82), (126, 1), (129, 1.08), (999, 1.08)])     # softer where there is something to read
dyn = np.interp(np.arange(N) / SR / BEAT, DYN[:, 0], DYN[:, 1]); mix = (B1 * (duck * dyn)[:, None] + TAPE) * .36 * (STEM != 'fx') + F1 * .6 * (STEM != 'band')
def soften(x):                                              # take the edge off 2.4 to 4.6 kHz, all the time
    e = sosfiltfilt(butter(2, [2400, 4600], 'bandpass', fs=SR, output='sos'), x, axis=0); return x - e * .16
crk = np.zeros(N, bool)
for z in (*CH, C['stop'] - 2, C['stop'] - 1): crk[int(b(z) * SR):int((b(z) + .2) * SR)] = True
mix = np.where(crk[:, None], mix, soften(mix)); mix = sosfiltfilt(butter(1, 28, 'high', fs=SR, output='sos'), mix, axis=0)
gain = float(sys.argv[3]) if len(sys.argv) > 3 else 1.; mix *= gain; pk = np.abs(mix).max(1); ceil = .79; w = int(.004 * SR); need = np.minimum(1, ceil / np.maximum(pk, 1e-6))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w); rel = lfilter([1 - np.exp(-1 / (.06 * SR))], [1, -np.exp(-1 / (.06 * SR))], g, zi=[np.exp(-1 / (.06 * SR))])[0]; mix *= np.minimum(g, rel)[:, None]; mix = np.clip(mix, -ceil, ceil); mix[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]
wavfile.write(OUT, SR, (mix * 32767).astype(np.int16)); print('peak %.2f  gain reduction worst %.1f dB' % (abs(mix).max(), 20 * np.log10(np.minimum(g, rel).min())))
