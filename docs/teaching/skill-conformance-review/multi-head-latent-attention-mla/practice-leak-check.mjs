// Recomputes every practice answer and looks for it outside the practice section.
// Run from the repository root: node docs/teaching/skill-conformance-review/multi-head-latent-attention-mla/practice-leak-check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { latentBudget } from '../../../../src/learn/data/latent-attention-models.js';

const id = 'multi-head-latent-attention-mla', topic = fs.readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8');
const cut = topic.indexOf('data-lesson-ending="practice"'), end = topic.indexOf('data-lesson-ending="next"');
const practice = topic.slice(cut, end), body = topic.slice(0, cut) + topic.slice(end);
const near = (a, b) => [a].flat(3).forEach((v, i) => assert.ok(Math.abs(v - [b].flat(3)[i]) < 1e-9, `${a} is not ${b}`));
const mv = (m, v) => m.map(r => r.reduce((s, x, i) => s + x * v[i], 0)), flip = m => m[0].map((_, j) => m.map(r => r[j])), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const softmax = s => { const e = s.map(v => Math.exp(v - Math.max(...s))), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); };
const mix = (w, rows) => rows[0].map((_, j) => rows.reduce((s, r, i) => s + w[i] * r[j], 0));

// 1. Three tokens, then other coordinates.
const U = [[1, 0, 1], [0, 3, -1]], V = [[3, 0, 0], [0, 3, 3]], C = [[1, 0, 1], [0, 1, 0], [1, 1, -2]], q = [2, 1];
near(mv(flip(U), q), [2, 3, 1]); near(C.map(c => dot(mv(flip(U), q), c)), [3, 3, 3]);
near(mix(softmax([3, 3, 3]), C), [2 / 3, 2 / 3, -1 / 3]); near(mv(V, mix(softmax([3, 3, 3]), C)), [2, 1]);
const U2 = [[0, 1, 0.5], [3, 0, -0.5]], V2 = [[0, 3, 0], [3, 0, 1.5]], C2 = C.map(([a, b, c]) => [b, a, 2 * c]);
C.forEach((c, i) => { near(mv(U2, C2[i]), mv(U, c)); near(mv(V2, C2[i]), mv(V, c)); }); near(mv(flip(U2), q), [3, 2, 0.5]);
// 2. Divisors.
near([Math.sqrt(9 + 16), Math.sqrt(84 + 16)], [5, 10]);
// 3. Phone memory.
const perPosition = 12 * (96 + 16 * 2), room = 24 * 2 ** 20 / perPosition; near([perPosition, room, (room - 4096) / 4096], [1536, 16384, 3]);
// 4. Four edits, on random numbers.
{ let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1, vec = n => Array.from({ length: n }, r);
  const c = [vec(3), vec(3), vec(3)], k = [vec(2), vec(2), vec(2)], e = vec(3), p = vec(2), b = vec(3);
  const read = (c, k, e, p) => { const w = softmax(c.map((x, i) => (dot(e, x) + dot(p, k[i])) / 2)); return [w, mix(w, c)]; }, [w, m] = read(c, k, e, p);
  const neg = v => v.map(x => -x), A = read(c, k.map(neg), e, neg(p)), B = read([...c].reverse(), [...k].reverse(), e, p), D2 = read(c.map(v => v.map(x => 2 * x)), k, e.map(x => x / 2), p), D = read(c.map(v => v.map((x, i) => x + b[i])), k, e, p);
  near(A[0], w); near(A[1], m); near([...B[0]].reverse(), w); near(B[1], m); near(D2[0], w); near(D2[1], m.map(x => 2 * x)); near(D[0], w); near(D[1], m.map((x, i) => x + b[i])); }
// 5. Two turns add up.
{ const turn = ([a, b], t) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)]; near(turn(turn([0.3, 0.8], 41 * 0.01), 100 * 0.01), turn([0.3, 0.8], 141 * 0.01)); }
// 6. Squares and a missing weight.
near([0.5 * 9 + 0.25 + 0.25, (0.5 * 3 - 0.25 + 0.25) ** 2, 0.25 * -7 + 0.25 * 1, 4 * 0 - 3 * 0.5], [5, 2.25, -1.5, -1.5]);
// 7. Equal cost.
near([10 + 6 + 14, 2 * 12 + 6, 6 * 24 + 6, 12 + 6], [30, 30, 150, 18]);
// 8. A shorter c.
for (const c of [[1, 2, 3, 4], [-2, 5, 0.5, 1]]) near(dot([2, 0, 1, -1, 3, 7], [...c, c[0] + c[1], 0]), dot([5, 3, 1, -1], c));

// No answer, setup or phrase may stand in the body, a drawing, a program, a result file or the notes about the data.
const folder = 'src/learn/components/lesson-labs/latent-attention-reading-flow/';
const files = [...fs.readdirSync(folder).map(f => folder + f), ...['learn-assets', 'learn-code'].flatMap(a => fs.readdirSync(`public/${a}/${id}`).filter(f => /\.(py|md|json)$/.test(f) && !/^(runtime|latent-forecast)/.test(f)).map(f => `public/${a}/${id}/${f}`))];
const phrases = ['[2, 3, 1]', '[3, 2, 0.5]', 'room for 12,288', '25,165,824', '24 MiB', 'squar(?:e|ing) the mixture', '4c − 3', '2\\.25(?! times)', '(?<![\\d.])18 numbers', '150 numbers', '\\[5, 3, 1, −1\\]', 'sixth', 'hundred more', 'three conversations', 'documents? w(?:as|ere) read', 'multiply the joined query', '80,000', '61\\.', 'library without', 'phone'];
const found = [];
for (const [name, text] of [['lesson body', body], ...files.map(f => [f, fs.readFileSync(f, 'utf8')])]) for (const phrase of phrases) { const re = new RegExp(phrase.startsWith('[') ? phrase.replace(/[[\].]/g, '\\$&') : phrase, 'i'), m = text.match(re); if (m) found.push(`${name}: ${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}`); }

// Every reachable state of the three size labs, against the numbers of tasks 3 and 7.
const taken = new Set([150, 18, 30, 12]), hits = [];
for (let latent = 64; latent <= 1024; latent += 64) for (let rotary = 16; rotary <= 128; rotary += 16) if (taken.has(latent + rotary)) hits.push(['record', latent, rotary]);
for (const heads of [8, 16, 32, 64, 128]) for (const g of [2, 4, 8]) for (let w = 32; w <= 256; w += 32) for (const n of [heads * 2 * w, g * 2 * w, 2 * w]) if ([150, 18].includes(n)) hits.push(['record width', heads, g, w, n]);
for (let latent = 64; latent <= 1024; latent += 64) for (let w = 32; w <= 256; w += 32) { const r = latentBudget({ batch: 1, layers: 1, length: 32768, heads: 128, content: w, value: w, latent, rotary: 64, bytes: 2, queries: 1 }); if (r.absorbedOps === r.expandedOps && latent <= 12) hits.push(['equal work', latent, w]); }
console.log('answers recomputed for tasks 1-8; task 9 has no calculation');
console.log('exercises', (practice.match(/data-lesson-exercise/g) || []).length, 'found outside practice:', found.length ? found : 'none');
console.log('lab states that print a practice number:', hits.slice(0, 8), hits.length);
