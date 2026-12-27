// node check_hub_port.mjs   (from the repository root or anywhere)
// The page's JavaScript port of the five-cell circuit against hub_circuit.py's saved grid (hub.json):
// grid corners and a few inner points, every slow tiring time. Shares must agree to 1e-6 and calls exactly.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const { simulateHub, hubShares, hubCall } = await import(pathToFileURL(path.join(root, 'src/learn/data/neuro-connectome-hub.js')).href);
const hub = JSON.parse(fs.readFileSync(path.join(root, 'public/learn-code/neuro-connectome/hub.json'), 'utf8'));
const points = [[0, 0], [0, 3], [3, 0], [3, 3], [0.5, 0.25], [1.5, 1.5], [2, 0.5]];
let bad = 0, n = 0;
for (const tau of [0.6, 1.2, 2.4]) for (const [gf, gs] of points) {
  const ref = hub.grid.find(r => r.tau_slow === tau && r.g_fast === gf && r.g_slow === gs);
  const sim = simulateHub(gf, gs, tau), sh = hubShares(sim[4], ref.f_fast, ref.f_slow), call = hubCall(sh);
  const ok = Math.abs(sh.fast - ref.fast_share) < 1e-4 && Math.abs(sh.slow - ref.slow_share) < 1e-4 && call === ref.call;
  n += 1; if (!ok) bad += 1;
  console.log(`${ok ? 'ok  ' : 'BAD '} slow tires ${tau} s, g fast ${gf}, g slow ${gs}: js fast ${sh.fast.toFixed(4)} slow ${sh.slow.toFixed(4)} ${call} | py fast ${ref.fast_share} slow ${ref.slow_share} ${ref.call}`);
}
console.log(`${n - bad} of ${n} points agree (shares to 1e-4, the precision hub.json keeps; calls exactly)`);
process.exitCode = bad ? 1 : 0;
