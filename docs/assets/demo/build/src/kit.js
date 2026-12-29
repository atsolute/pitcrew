// Drawing kit. Everything is a pure function of its inputs: no clocks, no Math.random.
export const W = 1920, H = 1080, FPS = 60, BEAT = 0.4;
export const OR = '#f25600', WH = '#ffffff', NI = '#101010', INK = '#101010';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, d) => clamp((t - a) / d);
export const outExpo = k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k);
export const outCubic = k => 1 - Math.pow(1 - k, 3);
export const inCubic = k => k * k * k;
export const inQuad = k => k * k;
export const inOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const outBack = (k, s = 1.9) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const io = k => (1 - Math.cos(Math.PI * clamp(k))) / 2;                       // soft at both ends
export const smooth = k => { k = clamp(k); return k * k * k * (k * (6 * k - 15) + 10); };
export const snap = k => outCubic(k * k * (3 - 2 * k));                                // quick, but from rest and back to rest
export const land = k => { k = clamp(k); return 1 - Math.pow(1 - k, 4); };             // arrives from outside the frame, settles without overshoot
// A hit moves the world, never the words: one damped swing, 7 Hz, a function of time alone
export const swing = (t, at, amp = 20) => t < at ? [0, 0] : (v => [Math.sin(v * 2 * Math.PI * 5.5) * Math.exp(-v * 9) * (1 - Math.exp(-v * 45)) * amp * .4, Math.sin(v * 2 * Math.PI * 7) * Math.exp(-v * 8) * (1 - Math.exp(-v * 45)) * amp * 1.4])(t - at);
// smooth curve through [x, y] keys, no overshoot (monotone cubic); flat before and after
export function curve(K) {
  const n = K.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { if (x <= K[0][0]) return K[0][1]; if (x >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (x > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], k = (x - K[i][0]) / h, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * K[i][1] + (k3 - 2 * k2 + k) * h * m[i] + (3 * k2 - 2 * k3) * K[i + 1][1] + (k3 - k2) * h * m[i + 1]; };
}
// the integral of a function from a to b, readable at any time in between
export function travel(f, a, b, hz = 960) { const n = Math.ceil((b - a) * hz), D = [0]; for (let i = 0; i < n; i++) D.push(D[i] + f(a + (i + .5) / hz) / hz); return t => { const q = clamp((t - a) * hz, 0, n - 1e-6), i = Math.floor(q); return lerp(D[i], D[i + 1], q - i); }; }
// Big words arrive and leave like the digits of a mileage counter: they roll up through a window exactly as tall as themselves.
export function roll(c, y, h, t, at, out, draw, d = .3) { const a = snap(clamp((t - at) / d)), z = out === undefined ? 0 : smooth(clamp((t - out) / d)); if (t < at || z >= 1) return;
  const p = h * .16; c.save(); c.beginPath(); c.rect(-2000, y - h - p, 6000, h + p * 2); c.clip(); c.translate(0, ((1 - a) - z) * (h + p * 2)); REC.win = 2; draw(); REC.win = 0; c.restore(); }
export const mark = (c, x, y) => note(c, x, y, x + 1, y + 1);                              // a thing whose movement the check should follow
export const tick = t => Math.floor(t * FPS + 1e-4) / FPS;                              // for things that switch: only ever on a frame
// what the checks read: every text says its name while it is drawn
export const REC = { on: false, id: null, out: [] };
export const say = (id, draw) => { const p = REC.id; REC.id = id; const r = draw(); REC.id = p; return r; };
const note = (c, x, y, x2, y2, whole = 0) => { if (!REC.on || !REC.id) return; const m = c.getTransform(), P = (a, b) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]; REC.out.push([REC.id, ...P(x, y), ...P(x2, y2), whole + (REC.win || 0)]); };
export const ring = (t, at, f = 5, d = 9) => t < at ? 0 : Math.sin((t - at) * f * Math.PI * 2) * Math.exp(-(t - at) * d);

let F; export async function loadFont(url) { F = await (await fetch(url)).json(); return F; }
const cache = new Map();
function glyph(ch, w) {
  const k = ch + w; if (cache.has(k)) return cache.get(k); if (cache.size > 4000) cache.clear();
  const ws = F.widths, g = F.glyphs[ch]; let i = w <= ws[1] ? 0 : 1;
  const u = (w - ws[i]) / (ws[i + 1] - ws[i]), A = g[i], B = g[i + 1];
  const r = { a: lerp(A.a, B.a, u), d: A.d.map((c, n) => c.map((v, m) => m ? lerp(v, B.d[n][m], u) : v)) };
  cache.set(k, r); return r;
}
// Lay a line out. h is the CAP HEIGHT in pixels, w the font's own width axis.
export function layout(s, { h, w = 100, track = -.012, words = 1 }) {
  const sc = h / F.cap, out = []; let x = 0; if (!Array.isArray(w)) track += Math.max(0, 100 - w) * .0011;
  [...s].forEach((ch, i, a) => {
    if (ch === ' ') { x += h * .27 * (w / 100) * words; return; }
    const ww = Array.isArray(w) ? w[i] : w, g = glyph(ch, ww);
    out.push({ ch, i, x, a: g.a * sc, g, sc }); x += g.a * sc + track * h + ((F.kern[ch + a[i + 1]] || 0) * sc * (ww / 100));
  });
  out.width = x - track * h; return out;
}
function trace(c, d, sc, ox, oy, warp) {
  let px = 0, py = 0, sx = 0, sy = 0; const P = (x, y) => { x = ox + x * sc; y = oy - y * sc; return warp ? warp(x, y) : [x, y]; };
  for (const q of d) {
    if (q[0] === 'M') { c.moveTo(...P(q[1], q[2])); [px, py] = [sx, sy] = [q[1], q[2]]; }
    else if (q[0] === 'L') { if (warp) for (let n = 1; n < 8; n++) c.lineTo(...P(lerp(px, q[1], n / 8), lerp(py, q[2], n / 8))); c.lineTo(...P(q[1], q[2])); [px, py] = [q[1], q[2]]; }
    else if (q[0] === 'Q') { c.quadraticCurveTo(...P(q[1], q[2]), ...P(q[3], q[4])); [px, py] = [q[3], q[4]]; }
    else { if (warp && (px !== sx || py !== sy)) for (let n = 1; n < 8; n++) c.lineTo(...P(lerp(px, sx, n / 8), lerp(py, sy, n / 8))); c.closePath(); [px, py] = [sx, sy]; }
  }
}
// Draw a line of type. each(glyph, index) may return {dx,dy,rot,sx,sy,fill,skip}
export function type(c, s, o) {
  const { x = 0, y = 0, h, align = 'l', fill = WH, stroke, lw = 6, warp, each, skew = 0, sx = 1, sy = 1, rot = 0, fit } = o;
  let L = layout(s, o), hh = h; if (fit) { hh = h * fit / L.width; L = layout(s, { ...o, h: hh }); }
  const off = align === 'c' ? -L.width / 2 : align === 'r' ? -L.width : 0;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.transform(sx, 0, -skew * sy, sy, 0, 0);
  L.forEach((g, n) => {
    const e = each ? each(g, n) || {} : {}; if (e.skip) return;
    c.save(); const cx = off + g.x + g.a / 2;
    if (e.dx || e.dy || e.rot || e.sx || e.sy) { c.translate(cx + (e.dx || 0), e.dy || 0); if (e.rot) c.rotate(e.rot); c.scale(e.sx ?? 1, e.sy ?? 1); c.translate(-cx, 0); }
    c.beginPath(); trace(c, g.g.d, g.sc, off + g.x, 0, warp); note(c, off + g.x, 0, off + g.x + g.a, -h);
    if (o.key) { c.strokeStyle = NI; c.lineWidth = o.key; c.lineJoin = 'round'; c.stroke(); }
    if (e.fill || fill) { c.fillStyle = e.fill || fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
    c.restore();
  });
  c.restore(); L.h = hh; return L;
}
export function typePath(c, s, o) { const L = layout(s, o); const off = o.align === 'c' ? -L.width / 2 : o.align === 'r' ? -L.width : 0; L.forEach(g => trace(c, g.g.d, g.sc, (o.x || 0) + off + g.x, o.y || 0, o.warp)); return L; }
export const HELMET = new Path2D('M1 20C1 9 6 2 16 2C23 2 29 6 30 13H21L25 21H30L31 28L29 30H11Z');
export const SHELL = HELMET;
export function visor(c, cx, cy, s, open = 1, fill = NI) { // the > of the mark, centred; open 1..0 closes it like an eye
  const o = Math.max(open, .13); c.save(); c.translate(cx, cy); c.scale(s, s * o); c.fillStyle = fill; c.beginPath();
  c.moveTo(-6, -6); c.lineTo(0, 0); c.lineTo(-6, 6); c.lineTo(0, 6); c.lineTo(6, 0); c.lineTo(0, -6); c.closePath(); c.fill(); c.restore();
}
export const mono = (c, s, x, y, px, fill = WH, wt = 700, align = 'left') => { c.font = `${wt} ${px}px JBM`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = fill; c.fillText(s, x, y); const w = c.measureText(s).width, l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; note(c, l, y, l + w, y - px * .73, 1); return w; };
export const man = (c, s, x, y, px, fill = WH, wt = 700, align = 'left') => { c.font = `${wt} ${px}px Manrope`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = fill; c.fillText(s, x, y); const w = c.measureText(s).width, l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; note(c, l, y, l + w, y - px * .73); return w; };
// the width-axis value that makes a line exactly `target` px wide at cap height h
const FW = new Map();
export function fitW(s, h, target, track = -.012) { const key = s + '|' + h + '|' + target + '|' + track; if (FW.has(key)) return FW.get(key); const v = fitW0(s, h, target, track); FW.set(key, v); return v; }
function fitW0(s, h, target, track) { let a = 50, b = 150; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; layout(s, { h, w: m, track }).width < target ? a = m : b = m; } return (a + b) / 2; }
export const poly = (c, pts, fill) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } };
export const rect = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
export const line = (c, pts, w, col, cap = 'round') => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(); };
export const bg = (c, f) => rect(c, -300, -300, W + 600, H + 600, f);
export const cam = (c, z, x = W / 2, y = H / 2, r = 0) => { c.translate(x, y); if (r) c.rotate(r); c.scale(z, z); c.translate(-x, -y); };
export const keyed = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts.at(-1)[1]; };
export const slamIn = (u, at, d = .16, from = .45) => 1 + from * (1 - outExpo(prog(u, at, d)));
