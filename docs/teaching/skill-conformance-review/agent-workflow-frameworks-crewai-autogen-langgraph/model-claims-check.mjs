// Checks every lab state the lesson's prose describes against the lab models.
// Usage: node model-claims-check.mjs   (from the repository root or this folder)
import { workflowRoute, replayEffect } from '../../../../src/learn/data/agent-workflow-models.js';

const checks = [];
const expect = (name, got, want) => checks.push({ name, ok: JSON.stringify(got) === JSON.stringify(want), got, want });

// §2 route lab
let r = workflowRoute(true, 1, 3);
expect('default: approve, 1 failure, limit 3 -> complete after 2 attempts, 1 effect', [r.status, r.attempts, r.effects], ['complete', 2, 1]);
r = workflowRoute(false, 1, 3);
expect('reject -> rejected, 0 attempts, 0 effects', [r.status, r.attempts, r.effects], ['rejected', 0, 0]);
r = workflowRoute(true, 3, 2);
expect('3 failures, limit 2 -> exhausted (drawn as failed), 2 attempts, 0 effects', [r.status, r.attempts, r.effects], ['exhausted', 2, 0]);
let exhaustedWhenLimitTooLow = true;
for (let f = 0; f <= 3; f += 1) for (let l = 1; l <= 4; l += 1) {
  const s = workflowRoute(true, f, l);
  if ((l <= f) !== (s.status === 'exhausted') || s.effects !== (s.status === 'complete' ? 1 : 0)) exhaustedWhenLimitTooLow = false;
}
expect('every state: the limit ends the run exactly when limit <= failures; effects only on complete', exhaustedWhenLimitTooLow, true);

// §3 replay lab
let e = replayEffect('after-effect', 2, true);
expect('default: after effect, 2 deliveries, key check -> complete, counter 1, delivery 2 reuses the receipt',
  [e.checkpoint, e.counter, e.events.map(x => x.effect)], ['complete', 1, ['Apply increment', 'Reuse committed receipt']]);
e = replayEffect('after-effect', 2, false);
expect('no key check -> complete, counter 2', [e.checkpoint, e.counter], ['complete', 2]);
e = replayEffect('before-effect', 1, true);
expect('before effect, 1 delivery -> ready, counter 0', [e.checkpoint, e.counter], ['ready', 0]);
let harmless = true;
for (const w of ['before-effect', 'after-checkpoint']) for (let d = 1; d <= 4; d += 1) for (const k of [true, false]) {
  const s = replayEffect(w, d, k);
  if (s.counter > 1) harmless = false;
}
expect('before effect and after checkpoint never double the counter, with or without key check', harmless, true);
let receiptAlwaysOnce = true;
for (const w of ['before-effect', 'after-effect', 'after-checkpoint']) for (let d = 1; d <= 4; d += 1) if (replayEffect(w, d, true).counter > 1) receiptAlwaysOnce = false;
expect('with the key check the counter never exceeds 1', receiptAlwaysOnce, true);

for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.name}${c.ok ? '' : ` got ${JSON.stringify(c.got)}`}`);
console.log(`${checks.filter(c => c.ok).length}/${checks.length} passed`);
if (checks.some(c => !c.ok)) process.exit(1);
