// node check_lab.mjs (from the repository root): the labs' JavaScript taster against the Python runs.
// Lab 1 uses exact(): it must give judge.py's exact table. Lab 2 uses staircase(): over many runs
// its mean must agree with the final runs of world.py for the same rule, line, lapse and budget.
import { exact, staircase, aimLevel, Phi, z } from '../../../../src/learn/data/psychophysics-model.js';
import { results } from '../../../../src/learn/data/psychophysics-results.js';

let bad = 0;
const ok = (name, pass, detail = '') => { console.log(`  ${pass ? 'ok  ' : 'FAIL'}  ${name}${pass ? '' : '  ' + detail}`); if (!pass) bad += 1; };

ok('z inverts Phi to 1e-8, and Phi is within 2e-7 of erf (its stated error bound)', [0.001, 0.02, 0.3, 0.5, 0.77, 0.98, 0.999].every(p => Math.abs(Phi(z(p)) - p) < 1e-8) && Math.abs(Phi(1) - 0.8413447460685429) < 2e-7 && Math.abs(Phi(-2.5) - 0.006209665325776132) < 2e-7);
for (const r of results.exact) {
  const e = exact(r.mean, r.line - r.mean / 2, r.sig);
  const pairs = [[e.pHit, r.p_hit], [e.pFa, r.p_fa], [e.percentCorrect, r['percent correct']], [e.hitsMinusFa, r['hits minus false alarms']], [e.dprime, r["d'"]], [e.twoSpoons, r.area]];
  ok(`lab 1 exact values: spread ${r.sig}, ${r.condition}`, pairs.every(([x, y]) => Math.abs(x - y) < 1e-6), JSON.stringify(pairs));
}
const names = { yesno: '1-up-1-down (yes/no)', two2: '1-up-2-down (two spoons)', two3: '1-up-3-down (two spoons)' };
for (const [rule, name] of Object.entries(names)) {
  const fin = results.b.find(r => r.spoons === 160 && r.method === name);
  const runs = Array.from({ length: 2000 }, (_, i) => staircase({ rule, line: 1.0, lapse: 0, spoons: 160, seed: 1000 + i }).estimate).filter(v => v !== null);
  const logs = runs.map(Math.log10), mean = runs.reduce((a, v) => a + v, 0) / runs.length;
  ok(`lab 2 ${name}: mean of 2000 runs ${mean.toFixed(3)} within 2% of the final runs’ ${fin.mean.toFixed(3)}`, Math.abs(mean / fin.mean - 1) < 0.02);
  ok(`lab 2 ${name}: aims at world.py’s target ${fin.target.toFixed(3)}`, Math.abs(aimLevel(rule, 1.0) - fin.target) < 1e-6);
  void logs;
}
process.exit(bad ? 1 : 0);
