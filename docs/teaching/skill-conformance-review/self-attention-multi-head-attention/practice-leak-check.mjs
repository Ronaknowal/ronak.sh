// Recompute every practice answer and look for it in the body, the drawings' source, the served
// files and every reachable state of every lab. Run from the repository root with node.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = process.cwd(), id = 'self-attention-multi-head-attention';
const m = await import(pathToFileURL(path.join(root, 'src/learn/data/self-attention-models.js')));
const { exp, log } = Math, softmax = m.attentionSoftmax, dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const n4 = v => Number(v.toFixed(4)).toString().replace(/^(-?)0\./, '$1.');

// Practice answers
const w1 = softmax([2, 1, 1]), hill = (2 - 3 * w1[0] + w1[1]) / w1[2], w1b = softmax([2, 1, 2]), moved = 3 * w1b[0] - w1b[1] + hill * w1b[2];
const limitP = [1, 2, 3, 4, 5, 6, 7, 8].reduce((s, k) => s + log(k), 0) / 8, limitQ = (log(2) + 6 * log(3)) / 8;
const a = [.42, .35, .23], v = [2, 5, -1], z = dot(a, v), g = z - 3, scores = a.map((w, i) => w * g * (v[i] - z));
const r = exp(-2), l = r * 1.5 + 1.25, u = r * 4.5 + 2;
const answers = {
  1: [hill, moved], 3: [576, 900, 225], 4: [.11610889, 1.0219], 5: [limitP, limitQ], 6: [z, ...scores.map(Math.abs)], 7: [l, u, u / l], 8: [.6 * log(2)],
};
const tokens = Object.entries(answers).flatMap(([k, list]) => list.map(value => [k, n4(value)]));
console.log('answers', JSON.stringify(tokens));

const found = [];
const scan = (where, text) => {
  const printed = new Set((text.match(/\d*\.?\d+/g) || []).map(s => s.replace(/^0\./, '.')));
  for (const [k, token] of tokens) {
    const value = Number(token);
    // Body text may round to 2-4 decimals; integers must match exactly.
    for (const p of printed) if (p === token || (!Number.isInteger(value) && p.split('.')[1]?.length === 3 && Number(p) === Number(value.toFixed(3)))) found.push(`practice ${k}: ${p} in ${where}`);
  }
};
const topic = fs.readFileSync(`src/learn/data/topics/${id}.jsx`, 'utf8');
scan('lesson body', topic.slice(0, topic.indexOf('data-lesson-ending="practice"')));
for (const file of ['SelfAttentionFlowFigures.jsx', 'SelfAttentionLabs.jsx']) scan(file, fs.readFileSync(`src/learn/components/lesson-labs/${file}`, 'utf8'));
for (const file of ['trajectory_attention.py', 'data-provenance.md']) scan(file, fs.readFileSync(`public/learn-code/${id}/${file}`, 'utf8'));
scan('worked examples in movement-results.json', JSON.stringify(JSON.parse(fs.readFileSync(`public/learn-code/${id}/movement-results.json`)).worked_examples));

// Every reachable lab state, with the numbers it prints (4 decimals)
const steps = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
let states = 0; const hits = {};
const state = (lab, setting, values) => {
  states++;
  for (const value of values.flat(Infinity)) { const s = n4(Math.abs(value)); for (const [k, token] of tokens) if (s === token) (hits[`practice ${k} ${token} in ${lab}`] ||= []).push(setting); }
};
const keys = [[1, 0], [0, 1], [1, 1]];
for (const q of steps(-2, 2, .5)) for (const k of steps(-2, 2, .5)) for (const c of steps(-2, 3, .5)) { const x = m.attentionRead([1, q], [[1, k], keys[1], keys[2]], [[2, 0], [0, 2], [1, c]]); state('message', { q, k, c }, [x.raw, x.weights, x.output]); }
for (const future of [false, true]) for (const d of steps(-4, 4, 1)) { const x = m.attentionRead([0, 1], [...keys, [.5, -1]], [[1, 0], [0, 2], [3, 1], [d, 3]], { allowed: [true, true, false, future] }); state('mask', { future, d }, [x.weights, x.output]); }
for (const p of [0, 1, 2]) { const x = m.attentionRead([1, 1], keys, [[2, 0], [0, 2], [1, 1]], { allowed: [0, 1, 2].map(i => i <= p) }); state('cache', { p }, [x.weights, x.output]); }
for (const c of steps(-2, 2, .5)) for (const zero of [0, 1]) { const I = [[1, 0], [0, 1]], maps = { query: I, key: I, output: I, value: zero ? [[0, 0], [0, 0]] : I }; for (const h of [1, 2]) { const x = m.multiHeadRead([[c, 0], [0, 1]], maps, h); state('heads', { c, zero }, [x.output, x.headReads.map(q => q[0].weights)]); } }
for (const raw of steps(-8, 8, .25)) for (const d of steps(1, 64, 1)) for (const t of steps(.25, 4, .25)) { const gap = raw / Math.sqrt(d) / t, p = 1 / (1 + exp(-gap)); state('sensitivity', { raw, d, t }, [gap, p, p * (1 - p)]); }
for (const x of steps(-6, 6, .5)) for (const y of steps(-6, 6, .5)) { const o = m.mixtures([.6, .3, .1], [.2, .3, .5], [x, 2, y]); state('mixtures', { x, y }, [o.outputA, o.outputB, o.contributionsA, o.contributionsB]); }
for (const length of steps(64, 8192, 64)) for (const heads of [4, 8, 16]) { const o = m.attentionStorage({ length, heads }); state('storage', { length, heads }, [o.matrixBytes / 2 ** 20, o.cacheBytes / 2 ** 20]); }
console.log('found', found.length ? found : 'nothing in text or files');
console.log('lab states', states);
for (const [k, list] of Object.entries(hits)) console.log(' coincidence:', k, list.length, 'states, e.g.', JSON.stringify(list[0]));
