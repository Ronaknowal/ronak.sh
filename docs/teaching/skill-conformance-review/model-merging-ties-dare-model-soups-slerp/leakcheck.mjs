// node leakcheck.mjs <body-text.txt>
// Practice leak check for the model-merging lesson. Compares every practice answer and setup value
// (at the lab's own rounding where a lab could show it) against: the rendered body text outside the
// practice section, the programme files and saved results, and every reachable state of the TIES,
// DARE, SLERP and plane labs. Run from the repository root.
import fs from 'node:fs';
import results from '../../../../src/learn/data/model-merging-results.js';

const body = fs.readFileSync(process.argv[2], 'utf8');
const dir = 'public/learn-code/model-merging/';
const programmes = fs.readdirSync(dir).map(f => fs.readFileSync(dir + f, 'utf8')).join('\n');

// answers (and distinctive setup values) per task, as text
const tasks = {
  1: ['0.492', '-0.224', '0.148', '0.495', '-0.215', '0.47, -0.14', '(0.53, -0.26, 0.10)', '(0.46, -0.17, 0.16)'],
  2: ['0.0785', '0.2375', '-0.1215', '0.0375', '0.030, ', '-0.081'],
  3: ['2.121', '2.236', '1.581', '0.707'],
  4: ['0.0075', '0.0000135', '0.0037', '0.003 and', 'p = 0.6'],
  5: ['83.6%', '84.3%', '84.1%', '84.7%', '82.9%'],
  6: ['71.4', '70.2'],
  7: ['0.75, 0', '[[2, 1], [1, -1]]', '[[1, 0.5], [0.5, -0.5]]'],
  8: ['32,768', '1,000,000'],
  9: [' 340 ', ' 314 ', ' 337 ', ' 341 ', ' 308 ', ' 247 ', '341, 308'],
};
const norm = s => s.replace(/−/g, '-');
const text = norm(body), prog = norm(programmes);
const hits = [];
for (const [t, list] of Object.entries(tasks)) for (const v of list) {
  if (text.includes(v)) hits.push(`task ${t}: "${v}" in body text`);
  if (prog.includes(v)) hits.push(`task ${t}: "${v}" in programmes/results`);
}

// lab states
const labs = { ties: new Set(), dare: new Set(), slerp: new Set(), plane: new Set() };
let labVals = labs.ties;
const num = (v, d = 0) => (Math.abs(v) < 0.5 * 10 ** -d ? '0' : (v > 0 ? '' : '-') + Math.abs(v).toFixed(d));
const fix = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
// TIES: every keep, rule and lambda
const V = [[9, -2, 4, -7, 1, 6, -3, 8, 2, -1, 5, -4], [7, 3, -5, -6, 2, -1, 4, 6, -2, 1, -10, 3], [-8, 1, 6, 2, -1, 5, -6, -2, 3, 7, 4, 1], [2, -9, 3, -1, 6, -4, 5, 1, -7, -3, 2, 6]];
function ties(keep, rule) {
  const kept = V.map(v => { const o = v.map((x, i) => [Math.abs(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); const on = new Set(o.slice(0, keep).map(x => x[1])); return v.map((x, i) => (on.has(i) ? x : 0)); });
  return V[0].map((_, p) => { const c = kept.map(v => v[p]); const m = Math.sign(c.reduce((s, x) => s + x, 0)); const vt = c.reduce((s, x) => s + Math.sign(x), 0); const cnt = c.every(x => !x) ? 0 : vt >= 0 ? 1 : -1; const sg = rule === 'mass' ? m : cnt; const ag = c.filter(x => x && Math.sign(x) === sg); return { c, merged: ag.length ? ag.reduce((s, x) => s + x, 0) / ag.length : 0 }; });
}
for (let k = 1; k <= 12; k++) for (const rule of ['mass', 'count']) for (let l = 5; l <= 20; l++) for (const col of ties(k, rule)) {
  labVals.add(num(col.merged, 1)); labVals.add(num((l / 10) * col.merged, 1));
  labVals.add(`col:${col.c.filter(Boolean).sort().join(',')}`);
}
labVals = labs.dare;
// DARE: entries and rescaled entries, for every p and both sets
const dn = v => num(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2);
for (const k of Object.keys(results.dare).filter(k => k !== 'drops')) for (const p of results.dare.drops) for (const x of results.dare[k].first_entries_layer2_row0) labVals.add(dn((x * 1000) / (1 - p)));
labVals = labs.slerp;
// SLERP: every t and ratio
const OM = (110 * Math.PI) / 180;
for (let ti = 0; ti <= 20; ti++) for (let ri = 5; ri <= 20; ri++) {
  const t = ti / 20, r = ri / 10;
  const L = [(1 - t) + t * r * Math.cos(OM), t * r * Math.sin(OM)];
  const ca = Math.sin((1 - t) * OM) / Math.sin(OM), cb = Math.sin(t * OM) / Math.sin(OM);
  const S = [ca + cb * r * Math.cos(OM), cb * r * Math.sin(OM)];
  labVals.add(fix(Math.hypot(...L))); labVals.add(fix(Math.hypot(...S)));
}
labVals = labs.plane;
// plane readouts
const { val_accuracy: acc } = results.plane;
for (let i = 0; i < 17; i++) { const vs = ['upright', 'rotated', 'inverted'].map(d => acc[d][i][i]); vs.forEach(v => labVals.add(fix(v))); labVals.add(fix(vs.reduce((a, b) => a + b) / 3)); }

// each task against the lab that shows the same kind of quantity
const scaled = {
  2: ['ties', ['78.5', '237.5', '-121.5', '37.5', '25.0', 'col:-81,21,24,30']],
  3: ['slerp', ['2.121', '2.236', '1.581']],
  4: ['dare', ['7.50', '3.67']],
  5: ['plane', ['0.836', '0.843', '0.841', '0.847']],
};
for (const [t, [lab, list]] of Object.entries(scaled)) for (const v of list) if (labs[lab].has(v)) hits.push(`task ${t}: "${v}" reachable in the ${lab} lab`);
// task 9 is answered in counts of 360 test images; no lab shows counts.
console.log(hits.length ? hits.join('\n') : 'no leaks found', `\n(${Object.values(labs).reduce((n, x) => n + x.size, 0)} lab strings checked)`);
