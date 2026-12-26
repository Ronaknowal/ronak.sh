// node check_labs.mjs — compares membrane-model.js (what the labs and drawings run) with the
// saved runs of finals.py and byhand.py. Exit 1 on a difference above the stated tolerance.
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const model = await import(pathToFileURL(path.join(root, 'src/learn/data/membrane-model.js')).href);
const pub = f => JSON.parse(fs.readFileSync(path.join(root, 'public/learn-code/membrane', f), 'utf8'));
const t10 = pub('finals-tau10.json'), byhand = pub('byhand.json');
const g = t10.grid, eff = t10.tau['10.0'].effect;
let worst = 0, n = 0;
// every opening strength 1.4 cell of the map (the cells the timing lab can reach) and a spread of others
const cells = [];
g.E_mV.forEach((_, i) => g.onset_ms.forEach((__, k) => cells.push([i, 1, k])));
for (const j of [0, 2, 3]) for (const [i, k] of [[0, 0], [7, 4], [12, 8], [19, 3]]) cells.push([i, j, k]);
const base = model.needed({ tauM: 10 });
for (const [i, j, k] of cells) {
  const e = Math.log(model.needed({ tauM: 10, gcPeak: g.strength_gL[j] * model.CM / 10, ec: g.E_mV[i], onset: g.onset_ms[k] }) / base);
  const saved = eff[(i * g.strength_gL.length + j) * g.onset_ms.length + k];
  worst = Math.max(worst, Math.abs(e - saved)); n += 1;
}
const baseOk = Math.abs(base / (model.CM / 10) - t10.tau['10.0'].base_gL) < 1e-9;
let nernstWorst = 0;
for (const [ion, o, i, z] of [['K', 5, 140, 1], ['Na', 145, 10, 1], ['Cl', 120, 7, -1]]) for (const c of ['20.0', '37.0'])
  nernstWorst = Math.max(nernstWorst, Math.abs(model.nernst(o, i, z, Number(c)) - byhand.nernst_mammal[c][ion]));
const ok = worst < 1e-9 && baseOk && nernstWorst < 1e-9;
console.log(`${n} cells: largest difference of the natural-log effect ${worst.toExponential(2)} (tolerance 1e-9); baseline input equal: ${baseOk}; Nernst largest difference ${nernstWorst.toExponential(2)} mV`);
console.log(ok ? 'labs agree with the saved runs' : 'LABS DIFFER FROM THE SAVED RUNS');
process.exit(ok ? 0 : 1);
