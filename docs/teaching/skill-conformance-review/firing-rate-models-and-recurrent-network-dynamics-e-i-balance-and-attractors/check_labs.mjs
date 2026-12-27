// Compares ratenet-model.js (the labs' and drawings' arithmetic) with the Python programs' saved results.
// Run from this folder: node check_labs.mjs   (exit status 1 on a mismatch)
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../../../..');
const M = await import(pathToFileURL(path.join(repo, 'src/learn/data/ratenet-model.js')).href);
const F = JSON.parse(fs.readFileSync(path.join(repo, 'public/learn-code/ratenet/finals.json'), 'utf8'));
let bad = 0; const check = (ok, what) => { console.log((ok ? 'PASS ' : 'FAIL ') + what); if (!ok) bad += 1; };
const rel = (a, b) => Math.abs(a - b) / Math.max(1e-9, Math.abs(b));

// 1. the rate curve against lifcurve.R_inf (saved in finals-half and demos)
let worst = 0;
for (const c of F['finals-half'].cells) { worst = Math.max(worst, rel(M.Rinf(c.mu, 4, 20), c.formula_E), rel(M.Rinf(c.mu, 4, 10), c.formula_I)); }
F.demos.curves_mu.forEach((mu, i) => { for (const s of ['2.0', '4.0']) { const v = F.demos.curves[s][i]; if (v > 0.01) worst = Math.max(worst, rel(M.Rinf(mu, Number(s), 20), v)); } });
check(worst < 1e-4, `R_inf: largest relative difference ${worst.toExponential(2)} (bound 1e-4)`);

// 2. fixed points, loop gain and class against finals_osc.py (dV_IE 0.5, mu_ext_E 20: the lab's base)
let wf = 0, wg = 0, cls = true;
for (const key of ['0.35', '0.45']) for (const r of F[`finals-osc-${key}`]) {
  const p = { ...M.NET, dV_EE: Number(key), tau_syn_I: r.tau_syn_I }, curve = M.makeCurve(p, true), m = M.modelParams(p);
  const fp = M.newton(r.model_R, m, curve), fpl = r.model_unstable ? fp : M.lowFixedPoint(m, curve);
  wf = Math.max(wf, rel(fpl[0], r.model_R[0]), rel(fpl[1], r.model_R[1]));
  wg = Math.max(wg, rel(M.slopes(fp, m, curve)[0][0], r.gamma_E));
  cls = cls && M.classify(M.jacobian(fp, m, curve)) === r.cls;
}
check(wf < 1e-3, `fixed points (lab's relaxation + Newton): largest relative difference ${wf.toExponential(2)} (bound 1e-3)`);
check(wg < 1e-3, `loop gain: largest relative difference ${wg.toExponential(2)} (bound 1e-3)`);
check(cls, 'class (settle / ring / oscillate / run away) equal at all 12 settings');

// 3. the paradox planes of the page (mu_ext_E 22) against finals_par.py's model
for (const dv of [0.15, 0.45]) {
  const row = F['finals-par-' + (dv === 0.15 ? 0 : 3)].find(r => r.dV_EE === dv && r.dV_IE === 0.6 && r.mu_ext_E === 22);
  const p = { ...M.NET, dV_EE: dv, dV_IE: 0.6, mu_ext_E: 22 }, curve = M.makeCurve(p, true), m = M.modelParams(p);
  const a = M.lowFixedPoint(m, curve), b = M.lowFixedPoint({ ...m, mu_ext_I: m.mu_ext_I + 1 }, curve);
  check(rel(a[1], row.own_noise.R[1]) < 1e-3 && Math.abs((b[1] - a[1]) - row.own_noise.dR[1]) < 2e-3,
    `paradox plane dV_EE ${dv}: R_I ${a[1].toFixed(4)} vs ${row.own_noise.R[1].toFixed(4)}, dR_I ${(b[1] - a[1]).toFixed(4)} vs ${row.own_noise.dR[1].toFixed(4)}`);
}

// 4. the ring: same model, own random draws; with no noise and no unevenness it must hold exactly
const r0 = M.ringRun(0, 0, 1, 10, 0.5);
check(Math.abs(r0.angles[r0.angles.length - 1]) < 1e-6, `ring, even and noiseless: final angle ${r0.angles[r0.angles.length - 1].toExponential(2)} degrees`);
const py = F['finals-ring'].cells.find(c => c.unevenness === 0 && c.noise === 0);
check(py.median_abs_drift_10s < 1e-6, 'ring in Python, even and noiseless: no drift either');
process.exit(bad ? 1 : 0);
