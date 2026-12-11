// Practice leak check: every practice setup value and answer against the lesson body (outside
// the practice section), drawing and lab source, saved programme files, and the readouts of
// every reachable lab state. Run from the repository root:
//   node docs/teaching/skill-conformance-review/rate-limiting-quota-management-fairness/leak.mjs
// Writes leak.json beside this file; every hit must be read and judged by a person.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as M from '../../../../src/learn/data/rate-limiting-models.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const topic = readFileSync(path.join(root, 'src/learn/data/topics/rate-limiting.jsx'), 'utf8');
const body = topic.slice(0, topic.indexOf('data-lesson-ending="practice"')) + topic.slice(topic.indexOf('data-lesson-ending="further-learning"'));
const sources = {
  body,
  drawings: readFileSync(path.join(root, 'src/learn/components/lesson-labs/RateLimitDrawings.jsx'), 'utf8'),
  labs: readFileSync(path.join(root, 'src/learn/components/lesson-labs/RateLimitLabs.jsx'), 'utf8'),
};
const code = path.join(root, 'public/learn-code/rate-limiting');
for (const f of readdirSync(code)) sources['code/' + f] = readFileSync(path.join(code, f), 'utf8');

// Lab readouts over every reachable state, as plain strings.
const states = [];
const f0 = v => Math.round(v).toLocaleString('en-US');
for (let c = 5000; c <= 40000; c += 1000) for (let r = 100; r <= 1000; r += 50) {
  const run = M.runBucket(c, r); const ad = run.decisions.filter(d => d.decision === 'admitted');
  states.push(`bucket ${c}/${r}: ${ad.length} ${f0(ad.reduce((s, d) => s + d.cost, 0))} ${f0(c + 60 * r)} ` + run.decisions.map(d => `${d.t} ${f0(d.cost)} ${d.decision} ${d.decision === 'admitted' ? f0(d.level) : d.wait ?? ''}`).join(' '));
}
for (let t = 60; t <= 119; t++) for (let s = 1000; s <= 10000; s += 500) {
  const w = M.windowSeam(t, s);
  states.push(`window ${t}/${s}: ${f0(w.fixed.inWindow)} ${f0(w.log.inWindow)} ${f0(w.counter.inWindow)} ${f0(w.counter.counted)} ${f0(w.log.counted)}`);
}
for (const load of ['light', 'heavy']) { const req = M.outputWorkload(load); for (const p of ['reserve', 'actual']) for (let m = 256; m <= 4096; m += 256) {
  const r = M.simulateOutput(p, m, req);
  states.push(`reserve ${load}/${p}/${m}: ${r.accepted} ${req.length} ${r.rejected} ${r.truncated} ${f0(r.generated)} ${f0(r.mostIn60s)} ${f0(r.lowest)} ${f0(r.mostUnused)}`);
} }
for (const wc of [1, 2, 3]) {
  const sh = M.backloggedShares({ A: 1, B: 1, C: wc });
  M.drrTrace({ A: 1, B: 1, C: wc }).forEach(v => states.push(`drr ${wc}: round ${v.round} ${v.queue} ${f0(v.credit)} ${v.served.map(f0).join(' and ')} ${f0(v.left)} ${v.after.map(f0).join(' ')} ${(100 * sh.A).toFixed(1)}% ${(100 * sh.B).toFixed(1)}% ${(100 * sh.C).toFixed(1)}%`));
}
for (const p of ['fcfs', 'round robin', 'vtc']) for (let g = 16; g <= 160; g += 8) {
  const r = M.serve(p, g); const tot = M.TENANT_NAMES.map(n => r.service[n].reduce((a, b) => a + b, 0)); const all = tot.reduce((a, b) => a + b, 0);
  states.push(`vtc ${p}/${g}: ${M.percentile(r.waits.chat, 0.5)} ${M.percentile(r.waits.chat, 0.99)} ${tot.map(t => (100 * t / all).toFixed(1) + '%').join(' ')} ${M.TENANT_NAMES.map(n => r.left[n]).join(' ')}`);
}
sources.labStates = states.join('\n');

// Practice setup values and answers (practice 7 is an open design task with no numbers).
const probes = {
  1: ['90,000', '1,500 per second', '85,000', '50,000-token requests 15 s', '62,500', '12,500', '35,000', '120,000', '56.7', '33.3 s'],
  2: ['600 requests per 10 minutes', '09:59:50', '10:02:00', '480', '720', '09:50:10'],
  3: ['A 3, B 2, C 1', '700, 900 and 400', '1,100 and 300', '600 and 200', '2,300', '16.7%', 'quantum=500'],
  4: ['9,000 tokens and requests cost 2,500', '9_000', '2_500', 'SPREAD = 10.0', '6,500', '3.76', '76.2%', '4.71', '88.2%'],
  5: ['2,048, and the model stops', '50 to 2,048', '1,049', '51.2%', '50,000,000', '24,414', '47,664', '1.95'],
  6: ['90,000 tokens used per minute', '24,000', '960,000', '88,000', '2,200'],
};
const hits = [];
for (const [ex, list] of Object.entries(probes)) for (const probe of list) for (const [name, text] of Object.entries(sources)) {
  let i = text.indexOf(probe);
  while (i >= 0) {
    hits.push({ practice: Number(ex), probe, where: name, context: text.slice(Math.max(0, i - 50), i + probe.length + 50).replace(/\s+/g, ' ') });
    i = text.indexOf(probe, i + probe.length);
  }
}
writeFileSync(path.join(here, 'leak.json'), JSON.stringify({ checkedOn: new Date().toISOString(), states: states.length, hits }, null, 1) + '\n');
console.log(`${states.length} lab states; ${hits.length} hits`);
for (const h of hits) console.log(`P${h.practice} "${h.probe}" in ${h.where}: …${h.context}…`);
