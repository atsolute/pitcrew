// "Out of fuel", version 2. render(c, t) draws the film at any time t. 150 BPM: a beat is 0.4 s, 24 frames.
// World things (road, car, smoke) may swing and be filmed by a camera. Words that are being read stand still.
import * as K from './kit.js'; import * as P from './props.js'; import Q from './cues.json' with { type: 'json' };
const { W, H, OR, WH, NI, BEAT, prog, lerp, clamp, type, rect, bg, ring, io, smooth, snap, land, inQuad, inCubic, outCubic, swing, curve, travel, tick, say } = K;
let WM; export const ready = async () => { await K.loadFont('assets/anybody.json'); WM = new Image(); WM.width = 870; WM.height = 200; WM.src = 'assets/wordmark-dark.svg'; await WM.decode(); };
export const B = n => n * BEAT, DURATION = B(Q.stop);
const G5 = '#1b1b1b', KERB = 320;                                                        // kerb blocks: 320 px each, 640 px a pair
const blink = (t, at) => at.reduce((o, a) => Math.min(o, t > a && t < a + .26 ? 1 - Math.sin(Math.PI * (t - a) / .26) : 1), 1);
const line = (c, s, x, y, h, w, o = {}) => type(c, s, { x, y, h, w: K.fitW(s, h, w), ...o });
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

function road(c, y, off, { col = NI, night = true, speed = 0, sky = true } = {}) {
  if (sky) bg(c, col); rect(c, -900, y, W + 3400, 1400, night ? G5 : '#d94c00'); const o = ((off % (KERB * 2)) + KERB * 2) % (KERB * 2);
  for (let x = -o - KERB * 4; x < W + KERB * 8; x += KERB * 2) { rect(c, x, y + 12, KERB, 24, night ? '#8f8f8f' : NI); rect(c, x + KERB, y + 12, KERB, 24, night ? '#3a3a3a' : WH); }
  if (speed > .02) for (let i = 0; i < 12; i++) { const m = .55 + K.rnd(i + 9) * .5, l = (300 + K.rnd(i + 40) * 700) * Math.min(1, speed * 1.2), x = W + 500 - ((off * m + K.rnd(i + 70) * 3600) % 3900); c.globalAlpha = clamp(speed * 1.6); rect(c, x, 50 + K.rnd(i) * (y - 130), l, 5 + K.rnd(i + 3) * 5, '#3f3f3f'); c.globalAlpha = 1; }
}

/* ---------- The dial. FUEL is the gauge: it already has an F and an E in it. ---------- */
const DIAL = { px: 960, py: 1690, R: 1180, ang: [-35.6, -15.9, 16.3, 36.2], h: 304, w: 84 }, rad = d => d * Math.PI / 180;
function dial(c, { needle, needleCol = OR, bend = 0, skip = -1, fill = [], lift = [], turn = 0, wave = 0 }) {
  const { px, py, R, ang, h, w } = DIAL; c.save(); c.translate(px, py); c.lineWidth = 26;
  c.strokeStyle = WH; c.beginPath(); c.arc(0, 0, R - 72, rad(-137), rad(-83)); c.stroke(); c.strokeStyle = OR; c.beginPath(); c.arc(0, 0, R - 72, rad(-82), rad(-43)); c.stroke();
  for (let i = 0; i <= 24; i++) { const a = -46.8 + i * 3.9, big = i % 6 === 3; c.save(); c.rotate(rad(a)); rect(c, big ? -8 : -4, -R + 98, big ? 16 : 8, big ? 78 : 40, a > 7 ? OR : WH); c.restore(); }
  'FUEL'.split('').forEach((ch, i) => { if (i === skip) return; c.save(); c.rotate(rad(ang[i])); c.translate(0, -R + (lift[i] || 0)); if (i === 3 && turn) { c.translate(130, 0); c.rotate(turn); c.translate(-130, 0); } type(c, ch, { h, w, align: 'c' });
    if (fill[i] > 0) { c.save(); c.beginPath(); K.typePath(c, ch, { h, w, align: 'c' }); c.clip(); c.fillStyle = OR; c.beginPath(); c.moveTo(-240, 40); for (let q = 0; q <= 24; q++) c.lineTo(-240 + q * 20, -h * fill[i] * 1.1 + 12 + Math.sin(q * .45 + wave * 9 + i) * 12 * (1 - fill[i])); c.lineTo(240, 40); c.fill(); c.restore(); }
    c.restore(); });
  c.rotate(rad(needle)); const L = R + 20, shape = () => { c.beginPath(); c.moveTo(-72, -430); c.quadraticCurveTo(-28 + bend * .3, -L * .72, bend, -L - 16); c.quadraticCurveTo(28 + bend * .3, -L * .72, 72, -430); c.closePath(); };
  shape(); c.lineWidth = 30; c.lineJoin = 'round'; c.strokeStyle = NI; c.stroke(); shape(); c.fillStyle = needleCol; c.fill(); c.restore();
}

function wisp(c, x, y, t, k) {   // a tapering ribbon, slowly swaying as it climbs, gone into the night at the top
  if (k <= 0) return; const N = 40, top = 290 * k, P = i => { const s = i / N; return [x - 46 * s * s + Math.sin(s * 5.2 - t * 2.3) * 30 * s, y - top * s, (9 + 24 * s) * Math.min(1, k * 1.5)]; };
  for (let i = 0; i < N; i++) { const a = P(i), b = P(i + 1.15), g = Math.round(lerp(0x74, 0x10, Math.pow(i / N, 1.4))); c.fillStyle = `rgb(${g},${g},${g})`; c.beginPath(); c.moveTo(a[0] - a[2] / 2, a[1]); c.lineTo(b[0] - b[2] / 2, b[1]); c.lineTo(b[0] + b[2] / 2, b[1]); c.lineTo(a[0] + a[2] / 2, a[1]); c.fill(); }
}

/* ---------- Shot 1. The dial, the road, the last words, the next driver, the silence. No cut anywhere. ---------- */
const PUX = 70, PUH = 236, CARX = 876, GA = 936, PUW = 100;
const C0 = Q.cough[0], VA = curve([[C0 - 1.5, 0], [C0 - .3, 1], [C0 + .1, 1], [C0 + 1.1, .74], [C0 + 2.1, .44], [C0 + 3.1, .17], [C0 + 4, 0]]), DA = travel(t => VA(t / BEAT) * 2300, B(C0 - 2), B(C0 + 5));
const HX = curve([[C0 - 1.6, -1150], [C0 + .1, CARX], [30, CARX]]), FUEL = curve([[C0 - 1, .5], [C0, .4], [C0 + 1, .28], [C0 + 2, .15], [C0 + 3, .05], [C0 + 4, 0]]);
const needleA = t => 16.3 + Math.sin(t * 2 * Math.PI * 1.35) * 2.6 * (1 - prog(t, B(4.6), B(.8))) + smooth(prog(t, B(4.8), B(1.2))) * 12.2 + ring(t, B(Q.hit), 3, 5) * 3;
const TILT = t => smooth(prog(t, B(Q.tilt), B(1.75)));
const VIS = [CARX + .985 * 492, GA - .985 * 286], FACE = [470, 520], ZC = 3.3;            // the driver's visor, wide and close
function camA(t) { const k = smooth(prog(t, B(Q.push), B(1.5))), creep = 1 + .035 * prog(t, B(Q.push + .5), B(Q.box - Q.push)); return { z: Math.exp(k * Math.log(ZC)) * lerp(1, creep, k), p: mix(VIS, FACE, k) }; }
const CHIRPS = [0, .25, 1.25, 1.5].map(q => Q.close + .5 + q);
function exhaustWord(c, s, at, slot, h, w) {     // out of the pipe, along an arc, and gently down in its place
  return t => { const k = prog(t, at, B(1)); if (k <= 0) return; const e = land(k), x = lerp(CARX - 60, slot[0], e), y = lerp(GA - 120, slot[1], 1 - Math.pow(1 - k, 3)) , z = lerp(.1, 1, e);
    c.save(); c.translate(x, y); c.scale(z, z); type(c, s, { h, w, rot: -.34 * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k), skew: (1 - e) * .8 }); c.restore(); }; }
function shotA(c, t, squash = 0) {
  const b = t / BEAT, tilt = TILT(t), y = GA, v = VA(b), dist = DA(t), { z, p } = camA(t); bg(c, NI);
  if (tilt < 1) { c.save(); c.translate(0, -tilt * H);
    say('cover', () => line(c, 'YOUR AGENT JUST RAN OUT OF', 80, 150, 92, 1760));
    say('cover', () => dial(c, { needle: needleA(t), bend: ring(t, B(Q.hit), 4, 6) * 46, skip: b >= Q.hit ? 3 : -1 })); c.restore(); }
  c.save(); c.translate(p[0], p[1]); c.scale(z, z); c.translate(-VIS[0], -VIS[1]); c.translate(0, (1 - tilt) * H);
  const drop = B(Q.drop), [sx, sy] = [0, ring(t, drop, 2.4, 5) * 10]; c.translate(sx, sy);
  if (tilt > 0) road(c, y, dist, { speed: v, sky: false });
  if (b >= Q.hit) { const u = t - B(Q.hit), T = B(Q.road - Q.hit), fall = Math.min(1, u / T), hop = u > T ? Math.abs(Math.sin(prog(u, T, .3) * Math.PI)) * 34 : 0, lx = 1747 - 70 * io(fall) - dist, ly = lerp(615, y - 104, fall * fall) - H * 0, top = lerp(615 - H, y - 104, fall * fall) - hop;
    if (lx > -300) { c.save(); c.translate(lx, top); c.rotate(rad(36.2) + smooth(fall) * rad(53.8)); say(b < Q.hit + .1 ? 'cover' : 'L falls', () => type(c, 'L', { h: DIAL.h, w: DIAL.w, align: 'c', y: DIAL.h / 2 })); c.restore(); } }
  const kick = Q.cough.reduce((a, q, i) => a + ring(t, B(q), 2.6, 5.5) * (1 - Math.exp(-Math.max(0, t - B(q)) * 26)) * [1, 1.1, 1.2, .5][i], 0), cx = HX(b) + kick * 40, tail = cx - 60, gone = smooth(prog(t, B(Q.gone), .3)), look = io(prog(t, B(Q.gone - 1.2), .3));
  Q.cough.forEach((q, i) => { for (let n = 0; n < (i === 3 ? 1 : 3); n++) P.puff(c, CARX - 60 - (DA(t) - DA(B(q))) * .45 - n * 60, y - 150 - n * 22, prog(t, B(q) + n * .07, 1.15), i * 31 + n * 7, [1.1, 1.3, 1.5, .5][i], ['#3d3d3d', '#2e2e2e', '#474747'][n]); });
  // PU—: the last word has no gas behind it. It stays on the road for the rest of the shot.
  if (b >= Q.cough[3]) { const k = prog(t, B(Q.cough[3]), B(Q.pu - Q.cough[3])), e = snap(k), sag = .2 * (smooth(prog(t, B(Q.lapOut), .28)) - smooth(prog(t, drop, .16))), yy = lerp(y - 110, y, k * k) - Math.sin(k * Math.PI) * 130;
    c.save(); c.translate(lerp(CARX - 60, PUX, e), yy); const s = lerp(.1, 1, e); c.scale(s, s); c.rotate((1 - k) * (1 - k) * .4);
    say('lap', () => type(c, 'PU—', { h: PUH, w: PUW, each: (g, i) => i === 2 ? { rot: sag, dy: sag * 90 } : {} })); c.restore(); }
  const f = prog(t, B(Q.drop - 1), B(1)), squat = ring(t, drop, 2.4, 4.2), fresh = b > Q.drop - 1;
  const nod = [Q.drop + 2, Q.soIn + 1, Q.soIn + 3, Q.push - 1.5].reduce((a, q) => a + Math.sin(Math.PI * prog(t, B(q), .42)) ** 2, 0);
  const driver = fresh ? { dy: lerp(-1150, 0, f * f) + squat * 24 - nod * 12 - squash * 17, sy: (1 - squat * .2) * (1 - squash * .62), sx: 1 + squat * .12 + squash * .42, rot: nod * -.07, detail: z > 1.5, open: blink(t, [B(Q.drop + 1.5), B(Q.soIn + 5), B(Q.close + .4), B(Q.close + 2.5)]), eyeDx: 1.7 * (io(prog(t, B(Q.close + 1.1), .16)) - io(prog(t, B(Q.box - .7), .14))) }
    : gone < 1 ? { old: true, open: Math.min(1 - gone, blink(t, [B(Q.gone - 2)])), eyeDx: -1.5 * look, sy: 1 - gone * .97, sx: 1 + gone * .5, dy: -gone * 60 } : null;
  if (b > C0 - 1.6) say('*car', () => K.mark(c, cx, y));
  if (b > C0 - 1.6) P.car(c, { x: cx, y, s: .985, fuel: FUEL(b), slosh: Math.sin(t * 7) * v + kick * .4, rot: dist / 112 + (HX(b) - CARX) / 112, blur: smooth((v - .25) / .5), pitch: kick * .09 + squat * .022, dy: squat * 34 + kick * -20, sx: 1 + kick * .04, driver });
  // the engine is still warm: one thread of smoke
  wisp(c, CARX - 62, y - 118, t, smooth(prog(t, B(Q.pu + .8), 1.3)) * (1 - smooth(prog(t, B(Q.lapOut) - .1, .4))));
  // the last drop of orange
  const dk = smooth(prog(t, B(Q.pu + .2), B(1.9))), df = prog(t, B(Q.pu + 2.1), B(.8)), dx = CARX - 118;
  if (dk > 0 && df < 1) { const r = 27 * dk, yy = lerp(y - 104, y - 4, df * df); c.fillStyle = OR; c.beginPath(); c.moveTo(dx, yy - r * 2.1); c.quadraticCurveTo(dx + r * 1.3, yy, dx, yy + r); c.quadraticCurveTo(dx - r * 1.3, yy, dx, yy - r * 2.1); c.fill(); }
  const sp = prog(t, B(Q.pu + 2.9), .3); if (sp > 0 && sp < 1) for (const q of [-1, 1]) rect(c, dx + q * 80 * sp - 9 * (1 - sp), y - 14 - Math.sin(sp * 3.14) * 46, 18 * (1 - sp), 14, OR);
  // words that belong to the picture: they are left behind when the camera moves in
  const full = 'I HAD ONE MORE THING TO', h = 130, w = K.fitW(full, h, 1740), Lx = K.layout(full, { h, w }), out = inCubic(prog(t, B(Q.lapOut), .34)) * -330;
  if (b < Q.lapOut + 1.1) ['I HAD', 'ONE MORE', 'THING TO'].forEach((s, i) => say('lap', () => exhaustWord(c, s, B(Q.cough[i]), [90 + Lx[[0, 4, 11][i]].x, 220 + out], h, w)(t)));
  K.roll(c, 420, 280, t, B(Q.drop), B(Q.nsOut), () => say('new', () => line(c, 'NEW SESSION.', 90, 420, 280, 1740)));
  const so = () => say('so', () => line(c, 'SO… WHAT ARE', 90, 262, 194, 1740)), so2 = () => say('so', () => line(c, 'WE BUILDING?', 90, 506, 194, 1740));
  c.save(); c.translate(0, -190 * inQuad(prog(t, B(Q.push), B(1.2)))); K.roll(c, 262, 194, t, B(Q.soIn), undefined, so); K.roll(c, 506, 194, t, B(Q.soIn + .25), undefined, so2); c.restore();
  // one cricket. It comes from the right, says its piece twice, looks at the camera and thinks better of it
  const ci = Q.push + .55, cj = prog(t, B(ci), .42), co = prog(t, B(Q.box - 1), .4) ** 1.8;
  if (cj > 0 && co < 1) { const at = VIS[0] + 288, gy = GA - .985 * 219, x = lerp(at + 420, at, io(cj)) + co * 260, yy = gy - Math.sin(Math.PI * cj) * 90 - co * co * 420 - Math.sin(co * Math.PI) * 40, ch = CHIRPS.reduce((a, q) => a + Math.sin(Math.PI * prog(t, B(q), .11)), 0);
    say('*cricket', () => K.mark(c, x, yy)); P.cricket(c, x, yy, .42, { chirp: ch, look: io(prog(t, B(Q.box - 1.5), .14)) * .5, jump: Math.max(Math.sin(Math.PI * cj), co) }); }
  c.restore();
}

/* ---------- Shot 4. The answer, the slam, the run, the three GOs. One road, one camera. ---------- */
const GB = 792, STRIP = 866, ROW = { x: 76, y: 404, h: 288 };
const shade = k => { const g = Math.round(lerp(0x5e, 255, k)); return `rgb(${g},${g},${g})`; };
function strip(c, id, draw, t, at, out = 1e9) { rect(c, -300, STRIP, W + 600, 600, G5); if (t < at) return; const y = (1 - snap(prog(t, at, .4))) * 230 + inCubic(prog(t, out, .3)) * 230; if (y < 229) { c.save(); c.beginPath(); c.rect(0, STRIP, W, H - STRIP); c.clip(); c.translate(0, y); say(id, draw); c.restore(); } }
const PX = 128, TY = STRIP + 107 + PX * .35, term = (c, parts) => { let x = 90; for (const [s, f = WH] of parts) x += K.mono(c, s, x, TY, PX, f, 800); return x; };
const F = Q.fire, G = Q.gos[0], VB = curve([[F + .3, 0], [F + 1.7, 1], [Q.testOut - 1.4, 1], [G - .2, 0]]), DB = travel(t => VB(t / BEAT) * 2300, B(F), B(G));
const W0 = 1006, W1 = 1786, NOSE = 1010;                                                  // PUSHED at rest, PUSHED fired
const SPEED = curve([[-9, 1], [-.06, 1], [.1, .45], [.32, 1.08], [9, 1.08]]), RUN = travel(SPEED, -1.5, 2), runX = u => 110 + (RUN(u) - RUN(0)) * 4300;
const GOS = [[70, 340, 190], [450, 520, 310], [1010, 840, 500]];
function when(x) { let a = -1.5, z = 2; for (let i = 0; i < 40; i++) { const m = (a + z) / 2; runX(m) + NOSE < x ? a = m : z = m; } return a; }   // when the nose reaches x
const HITS = GOS.map(([gx, gw, h]) => ({ gx, h, w: 0, gw })), chase = curve([[F, 1500], [F + 1.1, 1500], [F + 3, 470], [Q.testOut - 1.5, 470], [G - .2, -1350], [G + 9, -1350]]);
function shotB(c, t) {
  const b = t / BEAT, y = GB, v = t - B(Q.shed), f = t - B(F), cam = DB(t), speed = VB(b), hs = t - B(Q.smash), S1 = swing(t, B(Q.shed)), S2 = swing(t, B(Q.smash)), sx = S1[0] + S2[0], sy = S1[1] + S2[1];
  const lean = Math.sin(Math.PI * prog(hs, -.04, .64)) ** 2; bg(c, NI);
  c.save(); c.translate(1100, 700); c.scale(1 + lean * .05, 1 + lean * .05); c.translate(-1100, -700); c.save(); c.translate(sx, sy + 320 * smooth(prog(t, B(Q.pan) + .2, .42))); road(c, y, cam, { speed }); c.restore();
  // the three words the car is about to meet
  if (hs > -2.6) GOS.forEach(([gx, gw, h], i) => { const at = B(Q.gos[i]), e = prog(t, at - .34, .34); if (e <= 0) return; const w = K.fitW('GO.', h, gw), sq = ring(t, at, 3, 9) * .05;
    say('go' + i, () => type(c, 'GO.', { x: gx, y: lerp(-60, y, e * e), h, w, sy: 1 - sq, key: hs > -.4 ? 22 : 0, each: (g, n) => { const hx = gx + g.x + g.a * .5, th = when(hx), q = RUN(hs) - RUN(th); if (hs < th) return {};
      const vx = [900, 500, 1500][n] + i * 160, vy = [2700, 3300, 2500][n] + i * 260, r = [-7, 4.4, 11][n]; return { dx: vx * q, dy: -vy * q + 1300 * q * q, rot: r * q }; } })); });
  // 1 FIX. NOT: the NOT is thrown out, the rest does not move until the camera does
  const w = K.fitW('1 FIX. NOT', ROW.h, 1768), pan = -cam; if (pan > -2300) { say(b < Q.shed ? 'fix not' : 'pushed', () => type(c, '1 FIX.', { x: ROW.x + pan, y: ROW.y, h: ROW.h, w }));
    const N = K.layout('1 FIX. NOT', { h: ROW.h, w }); if (v < 1.2) 'NOT'.split('').forEach((ch, n) => { const g = N[5 + n], q = Math.max(0, v), r = q * (2.6 + n * 1.5); c.save(); c.translate(ROW.x + g.x + g.a / 2 + q * (1700 + n * 380), ROW.y - ROW.h / 2 - q * (1500 - n * 130) + 2100 * q * q); c.rotate(r); say(b < Q.shed ? 'fix not' : 'not flies', () => type(c, ch, { h: ROW.h, w, align: 'c', y: ROW.h / 2, fill: shade(1 - prog(v, 0, .1)) })); c.restore(); }); }
  // the car. SHED knocks it forward; the finished word fires it; the camera catches up; it drops back; it comes through
  const fired = snap(prog(f, 0, .42)), target = lerp(W0, W1, fired), kn = 1 - Math.pow(1 - prog(v, 0, .42), 3), wind = smooth(prog(t, B(F - 1.6), B(1.3))) - smooth(prog(f, 0, .12)), idle = Math.sin(t * 2 * Math.PI * 1.25) * (1 - smooth(prog(t, B(Q.breath), .25)) + smooth(prog(t, B(Q.shed + 2), .5)));
  let x = lerp(CARX, PUX + W0 + 60, kn); if (f > 0) x = lerp(PUX + target + 60 + 900 * inQuad(prog(f, .2, .7)), chase(b), smooth(prog(f, B(.7), B(1.6)))); const run = b > G - .1; if (run) x = runX(hs);
  const surge = Math.sin(Math.PI * prog(f, 0, .8)), sm = lean;
  if (run) for (let i = 0; i < 5; i++) { const l = (1500 - i * 130) * (1 - smooth(prog(t, B(Q.smash) + .06, .24))); rect(c, x - 40 - l, 470 + i * 62, l, 26, i % 2 ? '#c44400' : OR); }
  P.puff(c, x - 70, y - 150, v < 0 ? prog(t, B(Q.typed + .3), 1.3) : prog(t, B(F - 2.2), 1.2), 13, .5, '#333333'); P.puff(c, x - 90, y - 150, v < 0 ? prog(t, B(Q.typed + 2), 1.3) : prog(t, B(F - 1.1), 1.1), 47, .8, '#3a3a3a');
  say('*car', () => K.mark(c, x, y));
  c.save(); c.translate(sx, sy); if (x < W + 200 && x > -1200) P.car(c, { x, y, s: .985, fuel: 1, rot: (cam + x) / 112, blur: Math.max(smooth((speed - .2) / .5), run ? 1 : smooth(prog(f, .05, .2))), pitch: ring(v, 0, 2.4, 5) * -.05 - surge * .1 + wind * .022 - sm * .05, dy: idle * 4 - surge * 40 - sm * 24 + wind * 10, sx: 1 - wind * .02 + (run ? .06 * (1 - sm) : 0),
    driver: { fill: OR, dy: idle * 2, rot: -.2 * surge + sm * .16 - ring(v, 0, 2.4, 5) * .12 - (run ? .12 * (1 - sm) : 0), open: blink(t, [B(Q.typed + 2.2), B(Q.shed + 1.5), B(F - 2)]) } }); c.restore();
  // PU— becomes PUSHED: the hit squeezes PU, and from half a second later the word stands still
  if (pan > -2300) { if (v < 0) say('fix not', () => type(c, 'PU—', { x: PUX, y, h: PUH, w: PUW }));
    const fallS = prog(v, -.2, .2), wr = K.fitW('PUSHED', PUH, W0), k = smooth(prog(v, 0, .3)), wu = lerp(PUW, wr, k), ws = lerp(SW(), wr, k);
    if (v < 0 && fallS > 0) type(c, 'SHED', { x: PUX + K.layout('PUS', { h: PUH, w: [PUW, PUW, SW()] })[2].x, y: lerp(-40, y, fallS * fallS), h: PUH, w: SW(), fill: OR, key: 22, sy: lerp(1.25, 1, fallS * fallS) });
    if (v >= 0) say('pushed', () => type(c, 'PUSHED', { x: PUX + pan, y, h: PUH, w: f > 0 ? K.fitW('PUSHED', PUH, target) : [wu, wu, ws, ws, ws, ws], key: v < .5 ? 22 : 0, each: (g, i) => ({ fill: i < 2 ? WH : OR }) })); }
  c.restore();
  // the terminal
  const n = clamp(Math.floor((tick(t) - B(Q.typed)) / .05) + 1, 0, 8), cur = n < 8 || Math.floor((tick(t) - B(Q.typed)) / .4) % 2 === 0;
  const sink = smooth(prog(t, B(Q.pan), B(1.5))) * 260; c.translate(0, sink);
  if (b < Q.shed + 1) strip(c, 'go ahead', () => { const x = term(c, [['> ', OR], ['Go ahead'.slice(0, n)]]); if (cur && v < 0) rect(c, x + 6, TY - PX * .8, PX * .55, PX, OR); }, t, B(Q.go) - 1, B(Q.shed));
  else strip(c, 'tests', () => term(c, [['All three tests pass.', OR]]), t, B(Q.testIn));
}
let sw = 0; const SW = () => sw || (sw = (() => { let a = 50, z = 150; for (let i = 0; i < 24; i++) { const m = (a + z) / 2; K.layout('PUSHED', { h: PUH, w: [PUW, PUW, m, m, m, m] }).width < W0 + 40 ? a = m : z = m; } return a; })());


/* ---------- Shot 2. BOX, BOX. The driver's > becomes the prompt, and the prompt becomes the driver again. ---------- */
const EYE = [372, 430], ES = 25.5, CPX = 268, CX = 556, CY = [EYE[1] + 96, EYE[1] + 366], CMD = '/pitcrew start', FIXVIS = [CARX + .985 * 492, GB - .985 * 286], FZ = ES / (.985 * 5.7);
function slabs(c, t) {
  const k = i => { const p = prog(t, B(Q.boxes[i]) - .15, .15); return p * p; }, a = k(0), z = k(1), out = smooth(prog(t, B(Q.boxOut), .42)), HH = H / 2, cap = 424;
  const part = (top, k, s) => { const y = top ? lerp(-HH - 60, 0, k) : lerp(H + 60, HH, k); rect(c, -300, y - (top ? 500 : 0), W + 600, HH + 500, OR); say('*' + s, () => K.mark(c, 0, y)); if (out < 1) say('box', () => line(c, s, 80, (top ? y + HH - 62 : y + 62 + cap) + (top ? -1 : 1) * out * 620, cap, 1760, { fill: NI })); };
  if (a > 0) part(true, a, 'BOX,'); if (z > 0) part(false, z, 'BOX.');
}
function shotB1(c, t) {         // the slabs land on the last shot; there is no cut until they have covered it
  const b = t / BEAT; if (b < Q.boxes[1]) { const s = swing(t, B(Q.box)); c.save(); c.translate(...s); shotA(c, t, snap(prog(t, B(Q.box) - .03, .12))); c.restore(); } else bg(c, OR);
  if (b < Q.boxOut + 1.1) { if (b >= Q.boxes[1]) bg(c, OR); slabs(c, t); } if (b >= Q.boxOut) desk(c, t);
}
const EYEP = curve([[Q.catIn, EYE[1]], [Q.catIn + 1, 400], [Q.catIn + 1.6, 420], [Q.find - 1, 715], [Q.find, 735]]), eyeAt = t => [EYE[0], t / BEAT < Q.catIn ? EYE[1] : EYEP(t / BEAT)];
function desk(c, t) {           // the command, then the camera backs away from the > and there is a driver round it
  const b = t / BEAT, back = smooth(prog(t, B(Q.find), B(1.75))), z = Math.exp((1 - back) * Math.log(FZ)), p = mix(FIXVIS, eyeAt(t), 1 - back), u = t - B(Q.find), y = GB;
  if (back > 0) { c.save(); c.translate(p[0], p[1]); c.scale(z, z); c.translate(-FIXVIS[0], -FIXVIS[1]);
    const R = 60 + 2300 * inQuad(prog(t, B(Q.find), B(1.5))) ; c.save(); c.beginPath(); c.arc(FIXVIS[0], FIXVIS[1], R, 0, 7); c.clip(); road(c, y, 0, { col: OR, night: false }); c.restore();
    const ink = smooth(prog(t, B(Q.ink) - .16, .16)); say('fix', () => { if (back >= .5) type(c, 'PU—', { x: PUX, y, h: PUH, w: PUW, fill: `rgb(${Math.round(lerp(196, 16, ink))},${Math.round(lerp(68, 16, ink))},${Math.round(lerp(0, 16, ink))})` }); });
    const dn = B(Q.ink), hit = ring(t, dn, 2.4, 5), lift = 34 * smooth(prog(t, B(Q.find + .8), .26)) * (1 - inQuad(prog(t, dn - .12, .12))), spin = at => smooth(prog(t, at, .75)) * 25.13, sb = at => Math.sin(Math.PI * prog(t, at, .75)), look = io(prog(t, B(Q.npIn + .5), .3)) * (1 - io(prog(t, B(Q.ask - .6), .25)));
    c.save(); if (back < 1) { c.beginPath(); c.arc(FIXVIS[0], FIXVIS[1], 26 + 1500 * inQuad(prog(t, B(Q.find), B(1.5))), 0, 7); c.clip(); }
    say('*car', () => K.mark(c, CARX, y)); P.car(c, { x: CARX, y, s: .985, night: false, lift, turnR: spin(B(Q.fixIn + .4)), turnF: spin(B(Q.notIn + .4)), blurR: smooth(sb(B(Q.fixIn + .4)) * 1.4), blurF: smooth(sb(B(Q.notIn + .4)) * 1.4), pitch: hit * .016, dy: hit * 20, driver: { eyeDx: -1.6 * look, rot: -.14 * look, open: blink(t, [B(Q.ink + 1.5), B(Q.npIn + 2.4)]) } }); c.restore(); if (back < .6) K.visor(c, FIXVIS[0], FIXVIS[1], .985 * 5.7, 1, NI); c.restore(); }
  else { const o = smooth(prog(t, B(Q.boxOut + .15), .4)), g = lerp(.13, 1, o), from = [FACE[0], 620], q = mix(from, eyeAt(t), o); if (o > 0) { say('*visor', () => K.mark(c, q[0], q[1])); K.visor(c, q[0], q[1], lerp(18, ES, o), Math.min(g, blink(t, [B(Q.catIn + 3)])), NI); } }
  // typing: one letter every 0.035 s
  const n = b < Q.type ? 0 : clamp(Math.floor((tick(t) - B(Q.type)) / .035 + 1e-6) + 1, 0, 14), l1 = CMD.slice(0, Math.min(8, n)), l2 = CMD.slice(9, n), adv = CPX * .6, gone = Q.find - .15;
  const sh = smooth(prog(t, B(Q.catIn), .32)), up = inCubic(prog(t, B(gone), .28)) * -200, sm = 78 / CPX; if (b < Q.find + 1) [[l1, CY[0], 84], [l2, CY[1], 84 + (CY[1] - CY[0]) * sm]].forEach(([l, y0, y1]) => { if (!l) return; c.save(); c.translate(CX, lerp(y0, y1, sh) + up); c.scale(lerp(1, sm, sh), lerp(1, sm, sh)); say('command', () => K.mono(c, l, 0, 0, CPX, NI, 800)); c.restore(); });
  ['cat', 'PLAN.md', 'MEMORY.md'].forEach((l, i) => K.roll(c, 402 + i * 262, 190, t, B(Q.catIn + .42 + i * .06), B(Q.find - .1), () => say('plan', () => K.mono(c, l, CX, 398 + i * 262, 236, NI, 800)), .28));
  const ent = Q.catIn - .5; if (b >= Q.boxOut + .8 && b < ent) { const r = n < 9 ? 0 : 1, len = r ? l2.length : l1.length, on = b < Q.type || n < 14 || Math.floor((tick(t) - B(Q.type) - .63) / .4) % 2 === 0; if (on) rect(c, CX + len * adv + 10, CY[r] - CPX * .8, adv * .86 * smooth(prog(t, B(Q.boxOut + .8), .12)), CPX, WH); }
  // the strip: what it reads, then what it found
  const sk = smooth(prog(t, B(Q.find) + .04, .34)), cover = smooth(prog(t, B(Q.ask), .44)); if (sk > 0) { c.save(); c.translate(0, (1 - sk) * 230); rect(c, -300, STRIP, W + 600, 600, NI); c.restore(); }
  const py = STRIP + 107;
  K.roll(c, py + 58, 122, t, B(Q.npIn), B(Q.ask), () => say('not pushed', () => K.mono(c, 'Not pushed', 90, py + 56, 164, OR, 800)), .3);
  const w = K.fitW('1 FIX. NOT', ROW.h, 1768), N = K.layout('1 FIX. NOT', { h: ROW.h, w }); K.roll(c, ROW.y, ROW.h, t, B(Q.fixIn), undefined, () => say('fix', () => type(c, '1 FIX.', { x: ROW.x, y: ROW.y, h: ROW.h, w, fill: NI }))); K.roll(c, ROW.y, ROW.h, t, B(Q.notIn), undefined, () => say('fix', () => type(c, 'NOT', { x: ROW.x + N[5].x, y: ROW.y, h: ROW.h, w, fill: NI })));
  if (cover > 0) { const top = lerp(STRIP, -20, cover); say('*shutter', () => K.mark(c, 0, top)); rect(c, -300, top, W + 600, H + 60, NI); }
}

/* ---------- Shot 3. The question, the answer, and the dial comes back up. ---------- */
function shotC1(c, t) {
  const b = t / BEAT; if (b < Q.ask + 1.2) desk(c, t); else bg(c, NI);
  const down = smooth(prog(t, B(Q.fuelIn), .4)) * 215, h = 236, s = 'fuel = Fuel?', w = K.fitW(s, h, 1760), L = K.layout(s, { h, w }), rise = smooth(prog(t, B(Q.dial), .7)), T = t - B(Q.merge), base = 420;
  c.save(); c.translate(0, -rise * H);
  const qy = [500, 745]; [['should search be', .62], ['case-sensitive?', .62]].forEach(([l, d], i) => K.roll(c, qy[i] + 26 + down, 178, t, B(Q.ask + d), B(Q.ansIn), () => { say('question', () => K.mono(c, l, 90, qy[i] + down, 180, WH, 800)); const w8 = t - B(Q.fuelIn + 1.3); if (i && w8 > 0) { c.globalAlpha = .5 - .5 * Math.cos(w8 * 2 * Math.PI / 1.1); rect(c, 90 + 15 * 108 + 14, qy[i] + down - 140, 84, 172, OR); c.globalAlpha = 1; } }, .32));
  // the driver is the one asking: up from below, a look at the words, and down again when they come
  const pk = land(prog(t, B(Q.ask + 1.2), .5)) - inQuad(prog(t, B(Q.fuelIn - .1), .3)); if (pk > 0) { const px = 1500, py = H + 370 - pk * 300, nod = Math.sin(Math.PI * prog(t, B(Q.ask + 4.4), .5)) ** 2; say('*asker', () => K.mark(c, px, py)); P.helmet(c, px, py + nod * 14, 10.6, { rot: -.13 + nod * .08, open: blink(t, [B(Q.ask + 3), B(Q.ask + 5.6)]) }); }
  // fuel = Fuel?  ... Ignore case.  The question mark is knocked away and the two turn out to be one word
  if (T < 0) K.roll(c, base, h, t, B(Q.fuelIn + .45), undefined, () => say('fuel', () => type(c, s, { x: 80, y: base, h, w, each: (g, i) => ({ fill: i === 0 || i === 5 ? OR : WH }) })), .34);
  else { const k = smooth(prog(T, .02, .42)), eq = 1 - smooth(prog(T, 0, .16)), wh = `rgb(255,${Math.round(lerp(255, 86, smooth(prog(T, .3, .25))))},${Math.round(lerp(255, 0, smooth(prog(T, .3, .25))))})`, step = L[5].x - L[0].x, mid = 480 * k;
    type(c, s, { x: 80, y: base, h, w, each: (g, i) => i === 9 ? { dx: T * 1500, dy: -T * 900 + 2300 * T * T, rot: T * 7 } : i === 4 ? { sy: Math.max(.001, eq), skip: eq <= 0 } : { skip: i > 4 || k > .97, fill: i ? WH : OR, dx: mid * k } });
    c.save(); c.translate(80 + L[5].x - step * k + mid * k, base); type(c, 'Fuel', { h, w, stroke: NI, lw: 30 }); say('*Fuel', () => type(c, 'Fuel', { h, w, each: (g, n) => ({ fill: n ? wh : OR }) })); c.restore(); }
  const n = clamp(Math.floor((tick(t) - B(Q.ansIn + .65)) / .045 + 1e-6) + 1, 0, 12), PA = 200; if (b >= Q.ansIn + .55) { const x = 90 + 2 * .6 * PA, a = K.snap(prog(t, B(Q.ansIn + .55), .24)); c.save(); c.translate(0, (1 - a) * 260); K.mono(c, '>', 90, 860, PA, OR, 800); say('answer', () => n && K.mono(c, 'Ignore case.'.slice(0, n), x, 860, PA, WH, 800)); if (b > Q.ansIn + .65 && (n < 12 || Math.floor((tick(t) - B(Q.ansIn + .65) - .54) / .4) % 2 === 0) && T < 0) rect(c, x + n * .6 * PA + 8, 860 - PA * .8, PA * .5, PA, OR); c.restore(); }
  c.restore();
  if (rise > 0) { const u = t - B(Q.needle), sw = smooth(prog(u, 0, .72)), back = smooth(prog(t, B(Q.dial + .35), .5)), lv = i => smooth(prog(u, .12 + (3 - i) * .1, .42)); c.save(); c.translate(0, (1 - rise) * H); say('*dial', () => K.mark(c, 0, 0));
    dial(c, { needle: lerp(28.5, -35.6, sw) - ring(u, .72, 2.6, 6) * 3, needleCol: WH, bend: -ring(u, .72, 3, 6) * 40, wave: t, fill: [0, 1, 2, 3].map(lv), lift: [0, 0, 0, (1 - back) * 620], turn: (1 - back) * .9 }); c.restore(); }
  tide(c, t, smooth(prog(t, B(Q.flood), B(Q.go - Q.flood))));
}
function tide(c, t, k) { if (k <= 0) return; const top = lerp(H + 60, -70, k); c.fillStyle = OR; c.beginPath(); c.moveTo(-10, H + 80); for (let i = 0; i <= 48; i++) c.lineTo(-10 + i * 40.5, top + Math.sin(i * .35 + t * 7) * 30); c.lineTo(W + 20, H + 80); c.fill(); }

/* ---------- Shot 5. What it is, said once and big. WORK is handed over in front of you. Then the end card. ---------- */
const BASE5 = 742, X0 = 384, X1 = 852, BW = 640;
function shotE(c, t) {          // drawn over the end of the run: the camera pans on after the car and finds this
  const b = t / BEAT, pan = smooth(prog(t, B(Q.pan), B(1.6))), px = (1 - pan) * 2150, off = inQuad(prog(t, B(Q.end + .1), .46)) * 2300, e1 = smooth(prog(t, B(Q.end), .6));
  const wm = lerp(150, 92, e1), ww = WM.width * wm / WM.height; c.save(); c.translate(px, 0); say('*wordmark', () => K.mark(c, 0, 0)); c.drawImage(WM, lerp(74, 76, e1), lerp(48, 38, e1), ww, wm); c.restore();
  if (e1 > 0) { c.globalAlpha = smooth(prog(t, B(Q.end + .8), .3)); K.man(c, 'agent skill', 76 + WM.width * 92 / WM.height + 42, 104, 66, '#a8a8a8', 700); c.globalAlpha = 1; }
  const OUT = B(Q.end); K.roll(c, 366, 110, t, B(Q.sayIn), OUT, () => say('what', () => line(c, 'AN AGENT SKILL THAT HANDS', 80, 366, 110, 1760)));
  const k = smooth(prog(t, B(Q.hand), B(Q.got - Q.hand))), wind = Math.sin(Math.PI * prog(t, B(Q.hand - .9), B(1.2))) ** 2, got = B(Q.got), on = smooth(prog(t, got - .03, .1)), give = ring(t, got, 2.2, 4.5), bob = Math.sin((t - got) * 2 * Math.PI * .625) * smooth(prog(t, got + .5, .8)) * (1 - e1);
  const hc = `rgb(${Math.round(lerp(255, 242, on))},${Math.round(lerp(255, 86, on))},${Math.round(lerp(255, 0, on))})`, lean = Math.sin(Math.PI * prog(t, B(Q.end - .1), .3)) ** 2, bx = lerp(X0, X1, k) + off, leave = inQuad(prog(t, OUT, .45)) * -700;
  if (b < Q.end + 2) { c.save(); c.translate(px, 0);
    P.helmet(c, 250 - wind * 60 + leave, BASE5, 10.6, { old: true, rot: -wind * .16, sy: 1 + bob * .012, open: blink(t, [B(Q.got + 2.2), B(Q.got + 6.5)]) });
    if (off > 4) for (let i = 0; i < 5; i++) rect(c, bx - 30 - Math.min(off * .8, 640), BASE5 - 262 + i * 58, Math.min(off * .8, 640), 18, i % 2 ? '#c44400' : OR);
    c.save(); c.translate(1674 + give * 16 + off - lean * 26, BASE5); P.helmet(c, 0, 0, 10.6, { fill: on > .02 ? hc : WH, rot: give * .05 - lean * .12, sy: 1 - bob * .012, open: blink(t, [B(Q.hand - .6), B(Q.got + 4), B(Q.got + 8)]), eyeDx: -1.5 * (1 - on) }); c.restore();
    say('*WORK', () => K.mark(c, bx, BASE5)); rect(c, bx - lean * 26, BASE5 - 290, BW, 290, OR); say('what', () => line(c, 'WORK', bx - lean * 26 + 36, BASE5 - 48, 194, BW - 72, { fill: NI }));
    rect(c, 80 + e1 * 900, BASE5, 1760 * (1 - e1), 8, '#4d4d4d'); c.restore(); }
  K.roll(c, 960, 150, t, got, OUT, () => say('what', () => line(c, 'TO THE NEXT SESSION.', 80, 960, 150, 1760)));
  if (b < Q.end) return;
  const RY = 1034, sink = (1 - smooth(prog(t, B(Q.end + .3), .6))) * 260; c.save(); c.translate(0, sink); const o = (t * 1100) % (KERB * 2); rect(c, -300, RY, W + 600, 400, G5); for (let x = -o - KERB * 2; x < W + KERB * 2; x += KERB * 2) { rect(c, x, RY + 8, KERB, 16, '#8f8f8f'); rect(c, x + KERB, RY + 8, KERB, 16, '#3a3a3a'); }
  const u = t - B(Q.end + 1.5), cx = -720 + Math.max(0, u) * 252; say('*car', () => K.mark(c, cx, RY)); if (cx > -700) P.car(c, { x: cx, y: RY, s: .6, fuel: 1, rot: t * 11, blur: 1, dy: Math.sin(t * 2 * Math.PI * 1.25) * 3, pitch: -.008, driver: { fill: OR, dy: Math.sin(t * 2 * Math.PI * 1.25 + 1) * 1.5, open: blink(t, [B(Q.stop - 9), B(Q.stop - 3.5)]) } }); c.restore();
  [['DRIVERS CHANGE.', WH, 300], ['PITCREW KEEPS', OR, 446], ['THE RACE GOING.', OR, 592]].forEach(([s, f, y], i) => K.roll(c, y, 126, t, B(Q.tag[i]), undefined, () => say('tagline', () => line(c, s, 80, y, 126, 1760, { fill: f }))));
  K.roll(c, 790, 158, t, B(Q.instIn), undefined, () => { rect(c, 80, 632, 1760, 158, WH); K.visor(c, 146, 711, 5.6, blink(t, [B(Q.instIn + 6)]), OR); say('install', () => K.mono(c, 'npx skills add atsolute/pitcrew', 206, 742, 86, NI, 800)); });
  const j = prog(t, B(Q.tag[2] + 2.4), .5); if (j > 0) { const a = Math.sin(Math.PI * j), ch = [2, 1].reduce((a, q) => a + Math.sin(Math.PI * prog(t, B(Q.stop - q), .13)), 0), x = lerp(2080, 1622, io(j)), yy = 174 - a * 90 - ch * 8; say('*cricket', () => K.mark(c, x, yy)); P.cricket(c, x, yy, .8, { chirp: ch, jump: a }); }
}

const shotD = (c, t) => { const pan = smooth(prog(t, B(Q.pan), B(1.6))); if (pan < 1) { c.save(); c.translate(-pan * 2150, 0); shotB(c, t); c.restore(); tide(c, t, 1 - smooth(prog(t, B(Q.go), .5))); } else bg(c, NI); if (pan > 0) shotE(c, t); };
export const camera = t => { const b = t / BEAT; if (b < Q.box) { const { z, p } = camA(t); return [p[0], p[1] + (1 - TILT(t)) * H, z, 0]; } if (b < Q.go) { const s = b < Q.boxes[1] ? swing(t, B(Q.box)) : [0, 0], k = smooth(prog(t, B(Q.find), B(1.75))), p = mix(eyeAt(t), FIXVIS, k); return [p[0] + s[0], p[1] + s[1] - H * smooth(prog(t, B(Q.dial), .7)), 1, 1]; } const s = swing(t, B(Q.shed)), q = swing(t, B(Q.smash)); return [DB(t) + s[0] + q[0] + smooth(prog(t, B(Q.pan), B(1.6))) * 2150, s[1] + q[1], 1, 2]; };
const SHOTS = [[0, shotA], [Q.box - .5, shotB1], [Q.ask, shotC1], [Q.go, shotD]];
export function render(c, t) { t = clamp(t, 0, DURATION - 1e-4); let s = SHOTS[0]; for (const q of SHOTS) if (t >= B(q[0]) - 1e-6) s = q; c.save(); s[1](c, t); c.restore(); }
