// The page's cluster scores against the Python programme: all 4,140 groupings of eight mentions, and 400 random pairs with missing and invented mentions.
import { execFileSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { clusterScores, keyClusters, moveMention } = await import('file://' + path.join(root, 'src/learn/data/entity-linking-model.js').replace(/\\/g, '/'));
const all = n => n === 0 ? [[]] : all(n - 1).flatMap(p => [...p.map((_, i) => p.map((c, j) => i === j ? [...c, n] : c)), [...p, [n]]]);
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const random = () => { const c = {}; for (let m = 1; m <= 9; m++) if (rnd() < .8) (c[Math.floor(rnd() * 5)] ??= []).push(m); return Object.values(c); };
const cases = [...all(8).map(r => [keyClusters, r]), ...Array.from({ length: 400 }, () => [random(), random()])];
const python = JSON.parse(execFileSync('python', ['-B', '-c', `
import json,sys
sys.path.insert(0,r'${path.join(root, 'public/learn-code/entity-linking')}')
from cluster_scores import score
print(json.dumps([list(score([(k,r)]).values()) for k,r in json.load(sys.stdin)]))`], { input: JSON.stringify(cases), maxBuffer: 1e8 }));
let worst = 0; cases.forEach(([k, r], i) => Object.values(clusterScores(k, r)).forEach((s, j) => [s.recall, s.precision, s.f1].forEach((v, m) => { const w = python[i][j][m]; if ((v === null) !== (w === null)) throw Error(JSON.stringify([k, r, j, v, w])); if (v !== null) worst = Math.max(worst, Math.abs(v - w)); })));
console.log(cases.length, 'cases, largest difference', worst);
// every grouping can be reached by moves
const name = c => JSON.stringify(c), seen = new Set([name(keyClusters)]), queue = [keyClusters];
while (queue.length) { const c = queue.pop(); for (let m = 1; m <= 8; m++) for (const t of [null, 1, 2, 3, 4, 5, 6, 7, 8]) { const d = moveMention(c, m, t); if (!seen.has(name(d))) { seen.add(name(d)); queue.push(d); } } }
console.log(seen.size, 'groupings reachable in the lab');
