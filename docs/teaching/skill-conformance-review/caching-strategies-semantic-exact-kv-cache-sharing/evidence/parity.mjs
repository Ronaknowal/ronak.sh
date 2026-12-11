// node parity.mjs : browser models against the saved programme outputs
import fs from 'node:fs';
import { CACHE_DATA } from '../../../../../src/learn/data/caching-strategies-data.js';
import { sweepAt, KV_MODELS, kvBytesPerToken, recomputeSeconds, fetchSeconds, breakEvenGbit } from '../../../../../src/learn/data/caching-strategies-models.js';
const B = new URL('../../../../../public/learn-code/caching-strategies/', import.meta.url);
const sw = JSON.parse(fs.readFileSync(new URL('semantic_sweep.json', B), 'utf8'));
const faq = JSON.parse(fs.readFileSync(new URL('faq_pairs.json', B), 'utf8'));
const zp = JSON.parse(fs.readFileSync(new URL('zipf_eviction.json', B), 'utf8'));
let bad = 0;
for (const r of sw.sweep) { const j = sweepAt(r.tau); if (j.hits !== r.hits || j.right !== r.right || j.wrong !== r.wrong) { bad++; console.log('sweep mismatch', r, j); } }
if (JSON.stringify(CACHE_DATA.similarity) !== JSON.stringify(sw.similarity)) { bad++; console.log('similarity differs'); }
if (JSON.stringify(CACHE_DATA.zipf) !== JSON.stringify(zp)) { bad++; console.log('zipf differs'); }
faq.queries.forEach((q, i) => { if (CACHE_DATA.queries[i].label !== q.same_answer_as || CACHE_DATA.queries[i].question !== q.question) { bad++; console.log('query differs', i); } });
const out = fs.readFileSync(new URL('kv_sharing.py.stdout.txt', B), 'utf8');
for (const [name, m] of Object.entries(KV_MODELS)) {
  const want = [kvBytesPerToken(m).toLocaleString('en-US'), breakEvenGbit(m).toFixed(1) + ' Gb/s', 'recompute ' + recomputeSeconds(m, 4000).toFixed(3)];
  for (const g of [10, 25, 100, 400]) want.push(`${g} Gb/s ${fetchSeconds(m, 4000, g).toFixed(3)}`);
  for (const w of want) if (!out.includes(w)) { bad++; console.log('kv not in output', name, w); }
}
console.log(`${sw.sweep.length} thresholds, ${faq.queries.length} queries, 2 models checked; mismatches: ${bad}`);
