// Compares the model in the page with the programs' results. Run from the repository root: node <this file>
import { readFileSync } from 'node:fs';
import results from '../../../../src/learn/data/belief-rl-results.js';
import { EVEN, PAST, belief, firstWalk, learnedBelief, playWeek, weekValue } from '../../../../src/learn/data/belief-rl-model.js';

let bad = 0;
const ok = (name, good, note = '') => { if (!good) bad++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name} ${note}`); };
const read = f => readFileSync(new URL(`../../../../public/learn-code/belief-rl/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const blocks = read('plans.stdout.txt').split('\n\n').map(b => b.trim().split('\n'));
const names = { 'door known': 'known', 'best plan': 'best', 'wall map first': 'map', 'list by share': 'list', 'guess drawn, dropped': 'dropped', 'map in every break': 'always', 'likeliest, one a break': 'likeliest', 'guess drawn, held': 'held' };
const columns = [[1, 2, 3, 5].map(breaks => ({ breaks })), [4, 6, 8, 12].map(minutes => ({ minutes })), [0, 1, 2, 3, 4].map(extra => ({ extra })), [1, 2, 3, 5].map(breaks => ({ breaks, minutes: 3, shares: EVEN })), [1, 2, 3, 5].map(breaks => ({ breaks, minutes: 3 }))];
let gap = 0, cells = 0;
blocks.forEach((b, i) => b.slice(2).forEach(line => { const rule = names[line.slice(0, 24).trim()]; if (!rule) return; line.slice(24).trim().split(/\s+/).forEach((v, j) => { cells++; gap = Math.max(gap, Math.abs(weekValue(rule, columns[i][j]) - Number(v))); }); }));
ok('labs 1 and 2 equal plans.py', gap < 6e-4 && cells > 70, `${cells} numbers, ${gap.toExponential(1)}`);
let above = 0, both = 0;
for (const shares of [PAST, EVEN]) for (let minutes = 3; minutes <= 12; minutes++) for (let extra = 0; extra <= 4; extra++) for (let breaks = 1; breaks <= 5; breaks++) {
  const o = { shares, minutes, extra, breaks }, best = weekValue('best', o), v = ['held', 'dropped', 'list', 'map'].map(r => weekValue(r, o));
  if (v.some(x => x > best + 1e-9)) above++;
  if (best > Math.max(v[2], v[3]) + 1e-9) both++;
}
ok('no plan beats the best plan anywhere in lab 2', above === 0);
ok('the best plan is always the better of map first and the list', both === 0);
ok('look first: one minute extra yes, two a tie, three no', firstWalk({ extra: 1, breaks: 5 }) === 'map' && firstWalk({ extra: 2, breaks: 5 }) === 'tie' && firstWalk({ extra: 3, breaks: 5 }) === 'door');
let far = 0;
for (const rule of ['held', 'dropped', 'list', 'map']) { let sum = 0; const n = 40000; for (let s = 0; s < n; s++) { const u = (s + 0.5) / n, school = u < 0.4 ? 0 : u < 0.7 ? 1 : u < 0.9 ? 2 : 3; sum += playWeek(rule, school, 7919 * s + 13).reduce((a, d) => a + d.tea, 0); } far = Math.max(far, Math.abs(sum / n - weekValue(rule))); }
ok('played weeks of lab 1 have the mean that is printed under them', far < 0.12, far.toFixed(3));
const runs = JSON.parse(read('foretell-runs.json'));
for (const [k, name] of [['all', 'all moments'], ['late', 'late moments only'], ['week', 'list, whole week']]) {
  const W = results.saved[k].at(-1), d = [learnedBelief(W), learnedBelief(W, [0])].flatMap((p, i) => p.map((v, j) => Math.abs(v - runs[name][i ? 'after_door_1' : 'start'][0][j])));
  ok(`lab 3, ${name}: the saved run is run 100 of the final runs`, Math.max(...d) < 1e-3, Math.max(...d).toExponential(1));
}
ok('belief after door 1', Math.abs(belief(PAST, [0])[1] - 0.5) < 1e-12);
console.log(bad ? `${bad} FAILED` : 'all labs agree with the programs');
process.exitCode = bad ? 1 : 0;
