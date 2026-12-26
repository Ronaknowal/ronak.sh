// node check_labs.mjs
// The labs' arithmetic (src/learn/data/neuro-circuits-model.js) against the final run
// (public/learn-code/neuro-circuits/results.json), at the settings the page prints.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..');
const m = await import(pathToFileURL(path.join(root, 'src/learn/data/neuro-circuits-model.js')).href);
const r = JSON.parse(fs.readFileSync(path.join(root, 'public/learn-code/neuro-circuits/results.json'), 'utf8'));
let worst = 0, checked = 0; const bad = [];
const same = (name, lab, table, tolerance = 2e-5) => { checked += 1; const d = Math.abs(lab / table - 1); worst = Math.max(worst, d); if (!(d < tolerance)) bad.push(`${name}: lab ${lab} table ${table}`); };

const electrodes = { A: [1.2e6, 50e3], B: [5e6, 50e3], C: [67e3, 10e3] };
for (const [name, [z1k, rS]] of Object.entries(electrodes)) {
  const c = r.claims[name];
  for (const figure of ['10', '20']) for (const reading of ['rms', 'pp']) {
    const cell = c[reading][figure], b = m.budget({ peak: c.peak, z1k, rS, n: 0.9, f1: c.f1, f2: c.f2, hash: cell.level });
    same(`${name} ${reading} ${figure} ratio`, b.ratio, cell.central);
    for (const key of ['share', 'thermalInput', 'thermalTissue', 'hashInput', 'total']) same(`${name} ${reading} ${figure} ${key}`, b[key], cell.centralBudget[key]);
    const v = m.rivals({ peak: c.peak, z1k, f1: c.f1, f2: c.f2, hash: cell.level });
    for (const key of ['peakOverHash', 'datasheetRival', 'ruleAmpHash', 'datasheetAlone']) same(`${name} ${reading} ${figure} ${key}`, v[key], cell.arms[key]);
  }
}
// claim B by exponent and leak
for (const [key, ratio] of Object.entries(r.claims.B.byExponent)) {
  const [n, leak] = key.split('|');
  same(`B ${key}`, m.budget({ peak: 60, z1k: 5e6, rS: 50e3, n: Number(n), leak: leak === 'none' ? null : Number(leak.replace('M', '')) * 1e6, f1: 600, f2: 3000, hash: 10 }).ratio, ratio);
}
// the suppose table
for (const row of r.budget.suppose) same(`suppose ${row.hash}`, m.budget({ peak: 25, z1k: 1.2e6, rS: 50e3, n: 0.9, f1: 300, f2: 5000, hash: row.hash }).ratio, row.ratio);
// the share table and the shortcut
const columns = { n09: [0.9, null], n09leak: [0.9, 100e6], n08: [0.8, null], n10: [1, null] };
for (const row of r.share.table) for (const [key, [n, leak]] of Object.entries(columns)) {
  const zC = m.elementFor(1.2e6, 50e3, n, leak);
  same(`share ${row.f} ${key}`, 1 - m.share(m.electrode(row.f, 50e3, zC, n, leak), m.amplifierInput(row.f)), row[key], 2e-6);
}
same('shortcut', 1 - m.shortcutShare(1.2e6), r.share.others['1200k'].shortcut, 1e-9);
same('cap', m.capUv(1.2e6), r.electrode.cap.formula, 1e-9);
// an electrode that cannot exist is refused in both
if (m.elementFor(1.2e6, 50e3, 0.9, 1e6) !== null) bad.push('an unreachable electrode was not refused');
if (m.budget({ peak: 25, z1k: 67e3, rS: 150e3, n: 0.9, f1: 300, f2: 5000, hash: 10 }) !== null) bad.push('series resistance above the size was not refused');
console.log(`lab model against results.json: ${checked} values, worst relative difference ${worst.toExponential(1)}`);
if (bad.length) { console.log('FAILED'); bad.forEach(x => console.log('  ' + x)); process.exit(1); }
console.log('OK');
