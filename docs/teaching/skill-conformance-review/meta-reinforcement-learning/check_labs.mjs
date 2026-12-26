// Compares the model in the page with the programs' results. Run from the repository root: node <this file>
import { readFileSync } from 'node:fs';
import results from '../../../../src/learn/data/meta-rl-results.js';
import { PAST, START, afterReeds, bestPlan, oneStep, planValue, softmax, trainReeds } from '../../../../src/learn/data/meta-rl-model.js';

let bad = 0;
const ok = (name, good, note = '') => { if (!good) bad++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name} ${note}`); };
const plans = readFileSync(new URL('../../../../public/learn-code/meta-rl/plans.stdout.txt', import.meta.url), 'utf8').split('\n').slice(1, 9).map(l => l.trim().split(/\s+/));
let gap = 0;
plans.forEach(row => { const e = Number(row[0]); gap = Math.max(gap, ...[planValue('favourite', PAST, e), planValue('turn', PAST, e), planValue('climb', PAST, e), bestPlan(PAST, e).fish].map((v, i) => Math.abs(v - Number(row[i + 1])))); });
ok('plans for 1 to 8 mornings equal plans.py', gap < 6e-4, gap.toExponential(1));
let above = 0;
for (let north = 1; north <= 8; north++) for (let e = 1; e <= 8; e++) { const s = [north, 1, 1, 1, 1], b = bestPlan(s, e).fish; if (['favourite', 'turn', 'climb'].some(k => planValue(k, s, e) > b + 1e-9)) above++; }
ok('no plan beats the best plan anywhere in lab 1', above === 0);
let worst = 0;
for (const alpha of [0.5, 4, 12]) for (const base of [-1, 0, 1, 2]) for (let c = 0; c < 6; c++) for (const pay of c < 5 ? [0, 2] : [0]) { const s = oneStep(START, c, pay, base, alpha).after.reduce((a, b) => a + b, 0); worst = Math.max(worst, Math.abs(s - 1)); }
ok('chances add up to 1 in every state of lab 2', worst < 1e-12);
const R = JSON.parse(readFileSync(new URL('../../../../public/learn-code/meta-rl/results.json', import.meta.url), 'utf8'));
const gaps = [];
for (const [arm, options] of [['without', { credit: false }], ['with', {}], ['sent', { credit: false, sent: true }]]) {
  const [step, rate] = results.reeds[arm].best; let sides = 0, read = 0;
  results.starts.forEach((s, i) => { const end = trainReeds([...s, Math.log(step), 0.5], { rate, steps: 1000, every: 1000, ...options }).at(-1), fish = results.reeds[arm].fish[i];
    gaps.push([Math.abs(end.fish - fish), arm, i + 1]); if ((end.fish > 1.4625) !== (fish > 1.4625)) sides++;
    read = Math.max(read, Math.abs(softmax(afterReeds(end.p, 1))[0] - R.reeds[arm].afterReeds[0][i]), Math.abs(softmax(afterReeds(end.p, 0))[1] - R.reeds[arm].afterReeds[1][i])); });
  ok(`lab 3, ${arm}: no run ends on the other side of 1.4625 than in the program`, sides === 0);
  ok(`lab 3, ${arm}: the choice after a morning at the reeds is the program's in all 40 runs`, read < 5e-3, `largest gap ${read.toExponential(1)}`);
}
gaps.sort((a, b) => b[0] - a[0]);
ok('lab 3: the page says “by 0.02 fish in run 18 with credit, by less than 0.005 in every other run”', gaps[0][1] === 'with' && gaps[0][2] === 18 && gaps[0][0].toFixed(2) === '0.02' && gaps[1][0] < 0.005, `largest gaps ${gaps.slice(0, 3).map(g => `${g[0].toFixed(4)} (${g[1]}, run ${g[2]})`).join(', ')}`);
const second = trainReeds([...results.starts[1], Math.log(results.reeds.without.best[0]), 0.5], { rate: results.reeds.without.best[1], credit: false }).at(-1);
ok('lab 3, run 2 without credit: reeds first on one morning in six, then the right bay with chance 1.00 and 1.00', Math.abs(second.first[2] - 1 / 6) < 0.005 && softmax(afterReeds(second.p, 1))[0] > 0.995 && softmax(afterReeds(second.p, 0))[1] > 0.995, `${second.first[2].toFixed(3)} ${softmax(afterReeds(second.p, 1))[0].toFixed(4)} ${softmax(afterReeds(second.p, 0))[1].toFixed(4)}`);
console.log(bad ? `${bad} FAILED` : 'all labs agree with the programs');
process.exitCode = bad ? 1 : 0;
