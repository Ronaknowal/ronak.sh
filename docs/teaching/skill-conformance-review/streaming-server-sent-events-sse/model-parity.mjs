// Parity between the page's lab models (src/learn/data/streaming-sse-models.js) and the
// shipped Python mirror (public/learn-code/streaming-sse/delivery_model.py) on every lab state.
// Run from the repository root: node docs/teaching/skill-conformance-review/streaming-server-sent-events-sse/model-parity.mjs
import { execFileSync } from 'node:child_process';
import { delivery, idle } from '../../../../src/learn/data/streaming-sse-models.js';

const py = `
import json, sys
sys.path.insert(0, 'public/learn-code/streaming-sse')
from delivery_model import delivery, idle
out = {'flush': {}, 'idle': {}}
for n in range(1, 9):
    for p in (0, 4096, 8192):
        out['flush'][f'{n}-{p}'] = delivery(n, p)
for s in range(5, 151, 5):
    for k in (0, 5, 15, 45):
        for t in (30, 60, 120):
            out['idle'][f'{s}-{k}-{t}'] = idle(s, k or None, t)
print(json.dumps(out))
`;
const ref = JSON.parse(execFileSync('python', ['-B', '-c', py], { encoding: 'utf8' }));
let checked = 0, mismatches = 0;
for (const [key, p] of Object.entries(ref.flush)) {
  const [n, b] = key.split('-').map(Number);
  const j = delivery(n, b);
  const pairs = [[j.ttftMs, p.ttft_ms], [j.lastMs, p.last_ms], [j.largestGapMs, p.largest_gap_ms], [j.releases, p.releases], [j.totalBytes, p.total_bytes], [j.heldMs, p.held_ms]];
  for (const [a, c] of pairs) { checked += 1; if (a !== c) { mismatches += 1; console.log('flush', key, a, c); } }
}
for (const [key, p] of Object.entries(ref.idle)) {
  const [s, k, t] = key.split('-').map(Number);
  const j = idle(s, k || null, t);
  const pairs = [[j.closedAt, p.closed_at], [j.longestGapS, p.longest_gap_s], [j.delivered, p.delivered], [j.tokens, p.tokens]];
  for (const [a, c] of pairs) { checked += 1; if (a !== c) { mismatches += 1; console.log('idle', key, a, c); } }
}
console.log(JSON.stringify({ flushStates: Object.keys(ref.flush).length, idleStates: Object.keys(ref.idle).length, checked, mismatches }));
process.exit(mismatches ? 1 : 0);
