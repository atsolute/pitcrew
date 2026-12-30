import * as K from './kit.js'; const { OR, WH, NI } = K;
// Light comes from the upper left. White is lit, G1 is the turned face, G2 the underside.
export const G1 = '#d2d2d2', G2 = '#8f8f8f', G3 = '#3a3a3a', G4 = '#262626';
const BODY = new Path2D('M8 -150C40 -196 120 -226 230 -234L318 -238C338 -300 392 -306 428 -300L440 -236L596 -236C760 -232 900 -206 968 -176Q1004 -158 1004 -134Q1004 -104 960 -94C840 -74 640 -68 480 -68C300 -68 120 -78 60 -104Q0 -128 8 -150Z');
export function helmet(c, x, y, s, { open = 1, old = false, fill = WH, eye = NI, eyeDx = 0, sx = 1, sy = 1, rot = 0, detail = false } = {}) { // x,y = centre of the helmet's base
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * sx, s * sy); c.translate(-18, -30);
  if (fill === OR) { c.strokeStyle = NI; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(K.HELMET); } c.fillStyle = fill; c.fill(K.HELMET); c.save(); c.clip(K.HELMET);
  if (fill === WH) {
    c.fillStyle = G1; c.beginPath(); c.moveTo(1, 20); c.bezierCurveTo(9, 25, 19, 25.6, 32, 24.6); c.lineTo(32, 32); c.lineTo(1, 32); c.fill();
    c.fillStyle = G2; c.beginPath(); c.moveTo(7, 26); c.lineTo(11.6, 28.1); c.lineTo(31, 28.1); c.lineTo(31, 32); c.lineTo(7, 32); c.fill();
  }
  if (old) { c.fillStyle = NI; c.save(); c.translate(17, 9); c.rotate(-.12); c.fillRect(-4.6, -9, 2.6, 6.2); c.fillRect(-.6, -9, 2.6, 6.2); c.restore(); }
  c.restore();
  if (detail) { c.fillStyle = NI; c.beginPath(); c.arc(24.2, 17.2 + 7, .55, 0, 7); c.fill(); c.strokeStyle = NI; c.lineWidth = .22; c.beginPath(); c.moveTo(11.9, 27.7); c.lineTo(29.6, 27.7); c.stroke(); }
  K.visor(c, 12 + eyeDx, 16, 1, open, eye); c.restore();
}
function wheel(c, x, r, rot, tyre, rim, blur) {
  c.save(); c.translate(x, -r); c.fillStyle = tyre; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.lineWidth = r * .055; c.strokeStyle = rim; c.beginPath(); c.arc(0, 0, r * .974, 0, 7); c.stroke();
  c.fillStyle = rim; c.beginPath(); c.arc(0, 0, r * .56, 0, 7); c.fill(); c.fillStyle = tyre; c.beginPath(); c.arc(0, 0, r * .46, 0, 7); c.fill();
  const b = K.clamp(+blur); c.strokeStyle = rim; if (b < 1) { c.save(); c.globalAlpha *= 1 - b; c.rotate(rot); c.lineWidth = r * .06; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .5); c.stroke(); } c.restore(); }
  if (b > 0) { c.save(); c.globalAlpha *= b; c.lineWidth = r * .035; for (const q of [.2, .3, .38]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); } c.restore(); }
  c.fillStyle = rim; c.beginPath(); c.arc(0, 0, r * .13, 0, 7); c.fill(); c.restore();
}
// x = tail, y = ground. Length about 1000 units. Orange inside the body is fuel.
export function car(c, { x, y, s = 1, fuel = 0, pitch = 0, dy = 0, rot = 0, blur = false, driver = {}, night = true, slosh = 0, lamp = 0, sx = 1, sy = 1, skew = 0, lift = 0, turnR = 0, turnF = 0, blurR = 0, blurF = 0 }) {
  const tyre = night ? '#1f1f1f' : NI, rim = WH, body = WH; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = night ? '#070707' : '#b84100'; c.beginPath(); c.ellipse(505 * sx, 4, 520 * sx * (1 - lift / 400), 13, 0, 0, 7); c.fill(); c.transform(sx, 0, -skew, sy, 0, -lift);
  if (lift > 1) { c.fillStyle = night ? WH : NI; c.fillRect(470, -60, 26, 60 + lift); c.fillRect(420, lift - 12, 126, 12); }
  c.save(); c.translate(26, -10); wheel(c, 200, 104, rot, night ? '#161616' : '#2a0f00', night ? '#4a4a4a' : '#7a2b00', blur); wheel(c, 806, 90, rot, night ? '#161616' : '#2a0f00', night ? '#4a4a4a' : '#7a2b00', blur); c.restore();
  c.save(); c.translate(505, -100 + dy); c.rotate(pitch); c.translate(-505, 100);
  if (driver) { c.save(); c.translate(526 + (driver.dx || 0), -206 + (driver.dy || 0)); helmet(c, 0, 0, 5.7, driver); c.restore(); }
  K.line(c, [[600, -232], [630, -292], [636, -292]], 9, night ? WH : NI); // screen
  c.save(); c.clip(BODY); c.fillStyle = body; c.fillRect(-10, -320, 1030, 270);
  c.fillStyle = G1; c.beginPath(); c.moveTo(-10, -128); c.quadraticCurveTo(500, -104, 1010, -134); c.lineTo(1010, 0); c.lineTo(-10, 0); c.fill();
  if (fuel > 0) { const top = K.lerp(-66, -312, fuel); c.fillStyle = OR; c.beginPath(); c.moveTo(-10, 0); for (let i = 0; i <= 26; i++) c.lineTo(-10 + i * 40, top + Math.sin(i * .62 + slosh * 9) * 9 * (fuel < .97 ? 1 : 0) + (i - 13) * slosh * .9); c.lineTo(1030, 0); c.fill();
    if (fuel > .9) { c.fillStyle = '#c44400'; c.beginPath(); c.moveTo(-10, -112); c.quadraticCurveTo(500, -90, 1010, -118); c.lineTo(1010, 0); c.lineTo(-10, 0); c.fill(); } }
  c.restore();
  c.lineWidth = 7; c.strokeStyle = NI; if (!night) c.stroke(BODY);
  c.fillStyle = NI; c.beginPath(); c.ellipse(990, -137, 9, 27, .06, 0, 7); c.fill();
  c.beginPath(); c.moveTo(436, -240); c.lineTo(600, -240); c.lineTo(590, -219); c.lineTo(446, -219); c.closePath(); c.fill();
  c.lineWidth = 4; c.beginPath(); c.moveTo(690, -226); c.lineTo(676, -82); c.moveTo(336, -232); c.lineTo(330, -78); c.stroke();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(722 + i * 24, -196 + i * 3); c.lineTo(712 + i * 24, -160 + i * 2); c.stroke(); }
  c.font = '800 118px JBM'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = NI; c.fillText('dev', 508, -122);
  c.fillStyle = lamp ? OR : NI; c.beginPath(); c.arc(388, -266, 13, 0, 7); c.fill();
  c.save(); c.translate(0, 0); K.line(c, [[640, -92], [60, -92], [-6, -120]], 30, NI); K.line(c, [[640, -92], [60, -92], [-6, -120]], 19, G2); K.poly(c, [[4, -138], [-52, -156], [-58, -112], [-2, -103]], G2); K.poly(c, [[-52, -156], [-60, -156], [-66, -112], [-58, -112]], night ? WH : NI); c.restore();
  c.restore();
  wheel(c, 200, 112, rot + turnR, tyre, rim, Math.max(+blur, blurR)); wheel(c, 806, 97, rot + turnF, tyre, rim, Math.max(+blur, blurF));
  c.restore();
}
// One cricket. Faces left. x,y = where its feet stand.
export function cricket(c, x, y, s = 1, { chirp = 0, look = 0, jump = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); const f = WH, d = NI;
  K.line(c, [[70, -38], [150, -122 + jump * 60], [188, -4 - jump * 30], [206, -4 - jump * 30]], 11, f);           // far hind leg
  K.line(c, [[-34, -34], [-62, -20], [-70, 0]], 7, f); K.line(c, [[-4, -28], [-14, -12], [-8, 0]], 7, f); K.line(c, [[26, -28], [34, -12], [28, 0]], 7, f);
  c.fillStyle = f; c.beginPath(); c.moveTo(-58, -52); c.quadraticCurveTo(-10, -84, 60, -70); c.quadraticCurveTo(140, -54, 168, -30); c.quadraticCurveTo(80, -14, 0, -22); c.quadraticCurveTo(-46, -26, -58, -52); c.fill();
  c.save(); c.translate(-20, -70); c.rotate(-chirp * .32); c.fillStyle = d; c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(70, -18, 176, 22); c.quadraticCurveTo(80, 24, 0, 8); c.fill(); c.fillStyle = f; c.beginPath(); c.moveTo(4, -5); c.quadraticCurveTo(74, -24, 178, 16); c.quadraticCurveTo(80, 14, 4, 2); c.fill(); c.restore();
  c.save(); c.translate(-62, -56); c.rotate(look); c.fillStyle = f; c.beginPath(); c.ellipse(-12, 0, 29, 31, 0, 0, 7); c.fill(); c.fillStyle = d; c.beginPath(); c.arc(-20, -6, 8.5, 0, 7); c.fill();
  c.lineWidth = 5; c.strokeStyle = f; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, -28); c.quadraticCurveTo(-50, -110, -128, -108 - chirp * 14); c.moveTo(-6, -28); c.quadraticCurveTo(-14, -124, -80, -150 - chirp * 14); c.stroke(); c.restore();
  c.fillStyle = f; c.beginPath(); c.moveTo(42, -26); c.lineTo(126, -138 + jump * 60); c.quadraticCurveTo(142, -146 + jump * 60, 140, -126 + jump * 60); c.lineTo(72, -18); c.fill(); K.line(c, [[134, -132 + jump * 60], [168, -4 - jump * 30], [192, -2 - jump * 30]], 10, f);
  c.lineWidth = 3; c.strokeStyle = d; c.beginPath(); c.moveTo(56, -28); c.lineTo(122, -118 + jump * 60); c.stroke();
  c.restore();
}

// Flat smoke: a few overlapping discs, one tone, that swell and leave.
export function puff(c, x, y, k, seed, size = 1, col = '#333333') {
  if (k <= 0 || k >= 1) return; const e = K.outCubic(k); c.fillStyle = col;
  for (let i = 0; i < 6; i++) { const a = K.rnd(seed + i) * 6.28, r = (26 + K.rnd(seed + i * 3) * 44) * size * (.4 + e) * (1 - K.inCubic(k)); if (r > 1) { c.beginPath(); c.arc(x - e * 150 * size + Math.cos(a) * 58 * e * size, y - e * 90 * size + Math.sin(a) * 40 * e * size, r, 0, 7); c.fill(); } }
}
