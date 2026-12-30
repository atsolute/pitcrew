// One tool for every picture. 60 frames a second, frame numbers from the start of the film.
// node src/shoot.mjs --from sec --to sec --o part.mkv [--scale 1]        lossless clip with motion blur
// node src/shoot.mjs --t 1.2,3.4 --out dir [--scale 1]                   single frames, as PNG, with the same blur
// node src/shoot.mjs --probe out.json --from sec --to sec                where every text is on every frame, no pictures
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ')]; }));
const root = process.cwd(), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml' }, sc = +(a.scale || 1), FPS = 60; let ff;
const srv = http.createServer((q, r) => {
  if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { const go = () => { r.writeHead(204); r.end(); }; ff.stdin.write(Buffer.concat(b)) ? go() : ff.stdin.once('drain', go); }); return; }
  const f = path.join(root, new URL('http://x' + q.url).pathname); fs.readFile(f, (e, d) => { if (e) { r.writeHead(q.url.includes('favicon') ? 204 : 404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ channel: process.env.CHANNEL || 'msedge', headless: true }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.setDefaultTimeout(0);
p.on('pageerror', e => { console.log('PAGE ERROR', e.message, (e.stack || '').split('\n')[1]); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?src=${a.src || 'src'}`); await p.waitForFunction('window.READY', null, { timeout: 30000 }); await p.evaluate(s => size(s), sc);
const F0 = Math.round(+(a.from || 0) * FPS), F1 = Math.round(+(a.to || 0) * FPS);
if (a.probe) { const out = []; for (let f = F0; f < F1; f += 240) out.push(...await p.evaluate(([f, g]) => { const o = []; for (; f < g; f++) o.push(probe(f / 60 + 1e-5)); return o; }, [f, Math.min(F1, f + 240)])); fs.writeFileSync(a.probe, JSON.stringify({ from: F0, frames: out })); console.log(out.length, 'frames probed'); }
else if (a.t) { fs.mkdirSync(a.out, { recursive: true }); if (a.t.includes(':')) { const [x, y, d] = a.t.split(':').map(Number); a.t = Array.from({ length: Math.round((y - x) / d) }, (_, i) => x + i * d).join(','); }
  for (const t of a.t.split(',').map(Number)) { const f = Math.round(t * FPS), [d, n] = await p.evaluate(t => { const [px, n] = shot(t), e = document.createElement('canvas'); e.width = document.getElementById('c').width; e.height = document.getElementById('c').height; e.getContext('2d').putImageData(new ImageData(px, e.width, e.height), 0, 0); return [e.toDataURL('image/png'), n]; }, f / FPS); fs.writeFileSync(path.join(a.out, 't' + (f / FPS).toFixed(3) + '.png'), Buffer.from(d.split(',')[1], 'base64')); } console.log('ok'); }
else if (a.selftest) console.log('values changed by averaging 16 equal drawings:', await p.evaluate(t => selftest(t), +a.selftest));
else { ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${1920 * sc}x${1080 * sc}`, '-r', '60', '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', '-g', '30', a.o], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => ff.on('close', (code, signal) => { if (code !== 0) { console.log('FFMPEG FAILED', signal ?? code); process.exit(1); } r(); }));
  const t0 = Date.now(), N = await p.evaluate(([a, b]) => run(a, b), [F0, F1]); ff.stdin.end(); await closed; console.log(a.o, N.length, 'frames,', (N.reduce((x, y) => x + y, 0) / N.length).toFixed(1), 'drawings a frame,', ((Date.now() - t0) / 1000).toFixed(0), 's'); }
await b.close(); srv.close();
