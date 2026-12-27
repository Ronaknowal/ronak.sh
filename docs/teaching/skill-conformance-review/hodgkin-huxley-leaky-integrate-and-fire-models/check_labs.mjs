// node check_labs.mjs — the labs' JavaScript model (src/learn/data/firing-model.js) against the saved
// Python runs (public/learn-code/firing/*.json). Exit status 1 on any mismatch. Writes nothing.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..', '..', '..');
const m = await import(pathToFileURL(path.join(root, 'src/learn/data/firing-model.js')).href);
const pub = n => JSON.parse(fs.readFileSync(path.join(root, 'public/learn-code/firing', n), 'utf8'));
const D = pub('demos.json'), S = pub('finals-S-steady.json'), W = pub('finals-W-steady.json');
const fails = [];
const close = (a, b, tol, why) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'ok  ' : 'FAIL'} ${why}: js ${a.toFixed(4)} python ${b.toFixed(4)} (tolerance ${tol})`); if (!ok) fails.push(why); };

close(m.rest(m.squid(6.3)), S.rest, 1e-3, 'squid rest (mV)');
close(m.rest(m.interneuron()), W.rest, 1e-3, 'interneuron rest (mV)');
for (const [key, M] of [['squid', m.squid(6.3)], ['squid18', m.squid(18)], ['interneuron', m.interneuron()]]) {
  const d = D[key], amp = d.pulse_used;
  const run = m.simulate(M, { drive: t => (t >= 1 && t < 1.5 ? amp : 0), T: 30, dt: 0.002, every: 1 });
  close(Math.max(...run.V), d.peak, 0.05, `${key}: spike peak (mV)`);
  close(run.qNa, d.Q_Na, 0.005 * d.Q_Na, `${key}: sodium charge (nC/cm²)`);
}
const kn = D.interneuron.knee;
let best = -Infinity, vk = 0;
for (let v = W.rest; v < -30; v += 0.01) { const c = m.steadyCurrent(m.interneuron(), v); if (c < best) break; best = c; vk = v; }
close(best, kn.current, 1e-3, 'interneuron knee current (µA/cm²)');
close(vk, kn.voltage, 0.02, 'interneuron knee voltage (mV)');
for (const [name, F] of [['squid', S], ['interneuron', W]]) {
  const P = { C: 1, gL: F.lif.gL, EL: F.rest, theta: F.lif.theta, Vreset: F.lif.Vreset, tref: F.lif.tref };
  const gaps = F.I.map((I, i) => Math.abs(m.lifRate(P, I, F.gc[2]) - F.lif_rate_exact[2][i]));
  close(Math.max(...gaps), 0, 1e-6, `${name}: integrator rate with the 1.4 shunt, largest gap (Hz)`);
}
const E = D.integrator_example;
const gapsE = D.adapt_plain.I.map((I, i) => Math.abs(m.lifRate(E, I) - D.integrator_exact[i]));
close(Math.max(...gapsE), 0, 1e-6, 'example integrator rate, largest gap (Hz)');
console.log(fails.length ? `FAILED: ${fails.length}` : 'all passed');
process.exit(fails.length ? 1 : 0);
