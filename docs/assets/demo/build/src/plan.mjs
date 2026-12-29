// plan.mjs : the time table, in beats at 150 BPM (0.4 s). A new text stands complete and still for 0.5 s + 0.4 s a word
// before anything else is said. Writes src/cues.json, which the picture, the score and the checks all read.
import fs from 'fs';
const q = {}, texts = {}, R = n => n + 1.25, ROLL = .75, up = Math.ceil;               // 0.5 s + 0.4 s a word is n + 1.25 beats
const text = (id, words, still, o = {}) => { const out = still + (o.beats ?? R(words)); texts[id] = { words, still, out, need: o.need ?? .5 + .4 * words, note: o.note || '' }; return out; };
// Shot 1: the dial, the road, the last words, the next driver, the silence
q.hit = 6; text('cover', 7, 0, { beats: 6, need: 2.4, note: 'FUEL stays whole about 2 s after play, and frame 0 is seen before it' });
q.tilt = 6.5; q.road = 8; q.cough = [8, 9, 10, 11]; q.pu = 12; q.gone = 16; q.lapOut = text('lap', 7, 12); q.drop = q.lapOut + .5;
q.nsOut = text('new', 2, q.drop + ROLL); q.soIn = q.nsOut + .35; q.push = text('so', 5, q.soIn + 1); q.close = q.push + 1.25; q.box = Math.round(q.push + 4.65);
// Shot 2: BOX, BOX, the command, the find
q.boxes = [q.box, q.box + 1]; q.boxOut = q.box + 3; q.type = q.boxOut + .75; q.catIn = text('command', 2, q.type + 1.2); q.find = text('plan', 3, q.catIn + 1.2);
q.fixIn = q.find + 1; q.notIn = q.find + 1.25; q.ink = q.find + 2; q.npIn = text('fix', 3, q.ink, { note: 'PU— is the word already on the road' }); q.ask = text('not pushed', 2, q.npIn + ROLL);
// Shot 3: the question, the answer, the dial
q.fuelIn = text('question', 4, q.ask + 1.4); q.ansIn = text('fuel', 2, q.fuelIn + 1.25); q.merge = Math.ceil(text('answer', 2, q.ansIn + 2) * 2) / 2; q.dial = q.merge + 1.5; q.needle = q.dial + .75; q.flood = q.dial + 2.5; q.go = q.dial + 3.5;
// Shot 4: go ahead, the slam, the run
q.typed = q.go + .5; q.breath = text('go ahead', 2, q.typed + 1); q.shed = up(q.breath + .45); q.fire = q.shed + 5; text('pushed', 1, q.shed + 1, { beats: 4, need: 1.6, note: '1 FIX. and PU are already read' });
q.testIn = q.fire + .75; q.testOut = text('tests', 4, q.testIn + ROLL); q.gos = [0, .5, 1].map(i => up(q.testOut + .2) + i); q.smash = q.gos[2] + 1;
// Shot 5: what it is, and the end card
q.pan = q.smash + .7; q.what = q.pan + 1.5; q.sayIn = q.pan + .95; q.hand = q.sayIn + .35; q.got = q.hand + 1; q.whatOut = text('what', 10, q.got + ROLL, { beats: 9.5, need: 3.8, note: 'about 4 s, set by eye' });
q.end = q.whatOut; q.tag = [q.end + .4, q.end + .7, q.end + .93]; q.instIn = text('tagline', 7, q.tag[2] + ROLL); q.stop = up(text('install', 4, q.instIn + ROLL, { beats: 10, need: 4 }));
fs.writeFileSync('src/cues.json', JSON.stringify({ ...q, texts }, null, 1)); console.log(JSON.stringify(q), '\nend', q.stop * .4, 's');
