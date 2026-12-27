// Compare the delay lab's model (src/learn/data/memory-models-model.js) with wm.py, noise switched off.
// Usage: node check_labs.mjs   (needs python with numpy on the path). Writes nothing in the repository.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const { trial } = await import(pathToFileURL(path.join(repo, 'src', 'learn', 'data', 'memory-models-model.js')).href);
const prog = path.join(repo, 'public', 'learn-code', 'memory-models');
let worst = 0, fails = 0;
for (const [arm, wipe, dist] of [['persistent', null, null], ['silent', null, null], ['silent', 1.0, null], ['persistent', null, 1.0], ['silent', null, 1.0]]) {
  const py = `import sys, json, numpy as np; sys.path.insert(0, ${JSON.stringify(prog)}); import wm
R, P = wm.simulate('${arm}', np.array([1]), np.random.default_rng(0), 2.11, probe=2.0, wipe=${wipe ?? 'None'}, distract=${dist ?? 'None'}, d_amp=15.0, others=np.array([2]), keep=True, sigma=0.0)
print(json.dumps({'R': R[::10, 0].tolist(), 'P': P[::10, 0].tolist()}))`;
  const ref = JSON.parse(execFileSync('python', ['-c', py], { env: { ...process.env, OMP_NUM_THREADS: '1' } }).toString());
  const js = trial({ arm, item: 1, other: 2, T: 2.11, probe: 2.0, wipe, distract: dist, dAmp: 15, sigma: 0, r: null, every: 10 });
  let d = 0;
  js.rates.forEach((row, k) => row.forEach((v, i) => { d = Math.max(d, Math.abs(v - ref.R[k][i]), Math.abs(js.prel[k][i] - ref.P[k][i])); }));
  worst = Math.max(worst, d);
  const ok = d < 1e-3;
  if (!ok) fails += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${arm}${wipe ? ' wipe' : ''}${dist ? ' distractor 15' : ''}: largest difference ${d.toExponential(2)} (rates in Hz, p_rel)`);
}
console.log(fails ? `${fails} FAILED` : 'all PASS');
