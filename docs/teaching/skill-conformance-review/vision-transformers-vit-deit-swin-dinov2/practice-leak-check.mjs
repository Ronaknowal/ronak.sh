// Recompute every practice answer and look for it in the lesson body, the drawings' source, the
// downloadable files and the lab states. Run from the repository root with node.
// Optional argument: a JSON file with the printed text of swept lab states ([{id, texts}]).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const id = 'vision-transformers-vit-deit-swin-dinov2';
const m = await import(pathToFileURL(path.resolve('src/learn/data/vision-transformer-models.js')));
const near = (a, b) => { if (Math.abs(a - b) > 5e-4) throw new Error(`${a} is not ${b}`); };

// 2: a three-value strip and two features
const token = ([a, b, c]) => [2 * a - c + 10, b + c - 5];
if (String(token([120, 35, 60])) !== '190,90' || String(token([121, 33, 62])) !== '190,90') throw new Error('practice 2');
// 3: 12x12 patches, 4x4 windows, second read shifted by 2
const one = m.windowRead(Array(144).fill(0), 12, 12, 4, 0).weights, two = m.windowRead(Array(144).fill(0), 12, 12, 4, 2).weights, both = m.composeInfluence(two, one);
for (const [row, column, count, share] of [[5, 9, 64, 64], [0, 9, 32, 32]]) {
  const reach = both[row * 12 + column].filter(v => v > 0);
  if (reach.length !== count) throw new Error('practice 3'); reach.forEach(v => near(v * share, 1));
}
// 4, 6 and 9
near(-0.5 * Math.log(0.3) - 0.5 * Math.log(0.6), 0.8574);
const p = m.softmax([0, Math.log(3)]), g = p.map((v, i) => (v - [0.8, 0.2][i]) / 0.25), after = m.softmax([0, 0.25 * Math.log(3)].map((s, i) => (s - 0.1 * g[i]) / 0.25));
near(g[0], -2.2); near(after[0], 0.6596);
const gram = a => a.flatMap(x => a.map(y => x.reduce((s, v, i) => s + v * y[i], 0)));
const gap = (a, b) => gram(a).reduce((s, v, i) => s + (v - gram(b)[i]) ** 2, 0);
const e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], second = [2 / 3, 1 / 3, 2 / 3];
near(gap([e[0], second, e[1]], [e[0], second, e[2]]), 2 / 9); near(gap([e[0], second, e[1]], [e[0], [2 / 3, 1 / 3, -2 / 3], e[1]]), 0);
console.log('answers recomputed');

const phrases = [/(?<![0-9])27[,{}]*840(?![0-9])/, /(?<![0-9])27[,{}]*968(?![0-9])/, /\[190, ?90\]/, /\[121, ?33, ?62\]/, /\b1\/64\b/, /\b1\/32\b/, /0?\.857[34]/, /1[,{}]*344\b/, /[−-]2\.2\b/, /\b0?\.66\b(?!\d)/, /\b0\.6596?\b/, /sideways|EXIF|upright/i, /turtle/i, /\b2\/9\b|\[2\/3, ?1\/3/];
const hits = [];
const scan = (where, text) => phrases.forEach(x => { const f = text.match(x); if (f) hits.push(`${f[0]} in ${where}: …${text.slice(Math.max(0, f.index - 30), f.index + 40).replace(/\s+/g, ' ')}`); });
const topic = fs.readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8');
scan('lesson body', topic.slice(0, topic.indexOf('data-lesson-ending="practice"')));
const dir = 'src/learn/components/lesson-labs/vision-transformer-reading-flow/';
for (const f of fs.readdirSync(dir)) scan(f, fs.readFileSync(dir + f, 'utf8'));
const files = `public/learn-code/${id}/`;
for (const f of fs.readdirSync(files)) if (/\.(py|md)$/.test(f) || f === 'mechanism-results.json') scan(f, fs.readFileSync(files + f, 'utf8'));
// Window lab: every side, shift, reader and source
const shares = new Set();
for (const M of [2, 3]) for (let s = 0; s < M; s += 1) { const a = m.windowRead(Array(36).fill(0), 6, 6, M, 0).weights, b = m.windowRead(Array(36).fill(0), 6, 6, M, s).weights; m.composeInfluence(b, a).flat().forEach(v => v > 0 && shares.add(Number((1 / v).toFixed(4)))); }
console.log('window lab: 1 / share takes the values', [...shares].sort((a, b) => a - b).join(', '));
if (shares.has(64) || shares.has(32)) hits.push('practice 3 share reached in the window lab');
if (process.argv[2]) for (const lab of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) { const seen = new Set(); for (const text of lab.texts) phrases.forEach(x => { const f = text.match(x); if (f && !seen.has(f[0])) { seen.add(f[0]); hits.push(`${f[0]} in lab ${lab.id}`); } }); }
console.log(hits.length ? hits.join('\n') : 'nothing found');
