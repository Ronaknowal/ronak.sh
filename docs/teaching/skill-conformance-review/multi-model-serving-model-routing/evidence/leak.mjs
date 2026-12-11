// node leak.mjs <body.txt> : every practice setup and answer value against the lesson body
// (outside practice, with drawing labels), the programmes and their outputs, and the
// lab readouts and SVG numbers over every reachable lab state. Writes leak.json.
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..', '..', '..');
const M = await import(pathToFileURL(join(root, 'src', 'learn', 'data', 'model-routing-models.js')).href);
const norm = s => s.replace(/−/g, '-').replace(/ /g, ' ');

const PRACTICE = {
  1: ['$0.40', '$1.60', '600 input', '250 output', '0.00064', '0.0111', '0.0577', '5.8%', '74%', '0.00353', '0.318', '0.00378', '0.340', '92%', '30% of requests'],
  2: ['r=0.12', 'r = 0.12', '-3.5', '86%', '0.910', '0.945', '0.962', '0.965', '2.4 s', '0.26', '0.41', '0.57', '1.75'],
  3: ['0.812', '0.826', '0.262', '0.2621', '74%', 'six-turn', '0.014'],
  4: ['twelve subtasks', '50 tools'],
  5: ['0.903', '0.858', '0.874', '0.885', '0.86', '0.52', '0.010', '0.018', '58%', '35%', '7%', '3%'],
  6: ['0.79', '-2.6', '71.5%', '0.792', '0.435', '62.0%', '0.820', '0.530', '0.846', '0.900', '130 code', '100 in the test', 'r=0.15', 'r = 0.15'],
};

const sources = {};
sources.body = norm(readFileSync(process.argv[2], 'utf8'));
const code = join(root, 'public', 'learn-code', 'model-routing');
const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk(code)) if (!f.endsWith('.csv')) sources[f.slice(code.length + 1)] = norm(readFileSync(f, 'utf8'));

// Lab texts: the readout numbers and drawing labels each state can show.
const lab = [];
const f2 = x => x.toFixed(2), f3 = x => x.toFixed(3), p1 = x => `${(100 * x).toFixed(1)}%`;
for (let i = 0; i <= 50; i++) for (let j = 0; j < 25; j++) {
  const tau = Math.round((-5 + i * 0.1) * 10) / 10, r = Math.round((0.02 + j * 0.02) * 100) / 100;
  const s = M.cascade(tau, r);
  const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
  lab.push(`tau ${tau.toFixed(1)} r ${r.toFixed(2)} ${p1(s.h)} ${s.wrongKept} ${p1(1 - s.h)} ${f3(s.quality)} ${f2(s.cost)} ${f2(mean(s.direct))} s ${f2(mean(s.escalated))} s mean ${mean(s.direct).toFixed(1)} s p95 ${M.percentile(s.direct, 95).toFixed(1)} s mean ${mean(s.escalated).toFixed(1)} s p95 ${M.percentile(s.escalated, 95).toFixed(1)} s kept ${Math.round(s.h * 600)} escalated ${600 - Math.round(s.h * 600)} break-even h = r = ${r.toFixed(2)}`);
}
for (let j = 0; j < 25; j++) for (let k = 0; k <= 20; k++) {
  const r = Math.round((0.02 + j * 0.02) * 100) / 100, q = Math.round((0.7 + k * 0.01) * 100) / 100;
  const c = M.cheapest(M.TAUS.map(t => ({ ...M.cascade(t, r), tau: t })), q), l = M.cheapest(M.THETAS.map(t => ({ ...M.learned(t, r), theta: t })), q);
  const o = M.perfect(r);
  lab.push(`r ${r.toFixed(2)} q ${q.toFixed(2)} ${c ? `${f2(c.cost)} tau ${c.tau.toFixed(1)}` : ''} ${l ? `${f2(l.cost)} theta ${l.theta.toFixed(2)}` : ''} ${f3(o.quality)} ${f2(o.cost)}`);
}
sources.labs = lab.join('\n');

const hits = [];
for (const [ex, tokens] of Object.entries(PRACTICE)) for (const t of tokens) {
  const tt = norm(t);
  for (const [name, text] of Object.entries(sources)) {
    const i = text.indexOf(tt);
    if (i >= 0) hits.push({ practice: Number(ex), token: t, source: name, context: text.slice(Math.max(0, i - 50), i + 50).replace(/\s+/g, ' ') });
  }
}
writeFileSync(join(here, 'leak.json'), JSON.stringify({ tokens: Object.values(PRACTICE).flat().length, sources: Object.keys(sources).length, labStates: lab.length, hits }, null, 1) + '\n');
console.log(`tokens ${Object.values(PRACTICE).flat().length}, lab states ${lab.length}, hits ${hits.length}`);
for (const h of hits) console.log(`P${h.practice} "${h.token}" in ${h.source}: …${h.context}…`);
