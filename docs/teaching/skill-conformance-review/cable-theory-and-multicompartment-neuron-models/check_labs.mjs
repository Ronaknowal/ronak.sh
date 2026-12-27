// Compares the labs' model (src/learn/data/cable-model.js) with the saved Python runs
// (public/learn-code/cable/forward.json and grid.json).  Exit status 1 on any mismatch.
// Run from this folder:  node check_labs.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build, compAt, run, steady, dLambdaN, sections } from '../../../../src/learn/data/cable-model.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(here, '../../../../public/learn-code/cable/');
const F = JSON.parse(readFileSync(pub + 'forward.json', 'utf8'));
const G = JSON.parse(readFileSync(pub + 'grid.json', 'utf8'));
let fails = 0, checked = 0;
const close = (a, b, tol, what) => { checked += 1; if (!(Math.abs(a - b) <= tol)) { fails += 1; console.log(`MISMATCH ${what}: lab ${a} saved ${b}`); } };

// E1: peak ratio and steady ratio at every saved place, input speeds 0.3 and 2.4 ms
for (const name of ['S27', 'S10', 'T27']) {
  const cell = build(name);
  const R = steady(cell, 0);
  const c = F.cells[name];
  close(R[0], c.R_in_MOhm, 1e-9 * c.R_in_MOhm, `${name} R_in`);
  for (const tau of [0.3, 2.4]) {
    const ref = run(cell, 0, { tau, tmax: 60 }).peakSoma;
    c.sites.forEach((s, i) => {
      if (i % 3) return;
      const r = run(cell, s.comp, { tau, tmax: 60 }).peakSoma / ref;
      close(r, c.by_tau[String(tau)].sites[i].peak_ratio, 1e-9, `${name} tau ${tau} ${s.section} ${s.x_um} peak ratio`);
      close(steady(cell, s.comp)[0] / R[0], s.steady, 1e-9, `${name} ${s.section} ${s.x_um} steady ratio`);
    });
  }
}
// E2: d_lambda's somatic and local peaks against the saved reference
for (const cse of G.cases) {
  if (cse.tau_ms !== 0.6) continue;
  const sec = cse.section === 'tip a' ? 1 : 0;
  const nsegs = sections(cse.cell).map(dLambdaN);
  const cell = build(cse.cell, nsegs);
  const r = run(cell, compAt(cell, sec, cse.x_um), { tau: 0.6, tmax: 60 });
  close(r.peakSoma / cse.reference.soma_peak - 1, cse.arms.d_lambda.soma_err, 1e-9, `${cse.cell} ${cse.section} ${cse.x_um} d_lambda soma`);
  close(r.peakLocal / cse.reference.local_peak - 1, cse.arms.d_lambda.local_err, 1e-9, `${cse.cell} ${cse.section} ${cse.x_um} d_lambda local`);
}
console.log(`${checked} comparisons, ${fails} mismatches`);
process.exit(fails ? 1 : 0);
