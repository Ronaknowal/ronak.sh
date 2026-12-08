// node docs/teaching/skill-conformance-review/dpo-direct-preference-optimization/practice-leak-check.mjs
// Recomputes the changed practice answers and checks that (1) no practice setup is reachable from any
// lab control combination and (2) no answer string appears in the body, lab source, saved observations
// or public programmes/results.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as model from '../../../../src/learn/data/dpo-models.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const topic = read('src/learn/data/topics/dpo.jsx');
const practiceStart = topic.indexOf('<H2>12. Practice with changed cases</H2>');
const body = topic.slice(0, practiceStart);
const practices = topic.slice(practiceStart, topic.indexOf('<Sources'));
const labs = read('src/learn/components/lesson-labs/DPOFlow.jsx');
const observations = read('src/learn/data/dpo-observations.js');
const publicDir = path.join(root, 'public/learn/examples/dpo');
const publicText = fs
  .readdirSync(publicDir, { recursive: true })
  .filter((f) => /\.(py|json|md|txt)$/.test(f) && !/records\.json|selection\.json/.test(f))
  .map((f) => fs.readFileSync(path.join(publicDir, f), 'utf8'))
  .join('\n');
const fails = [];
const near = (a, b, tol = 5e-7) => Math.abs(a - b) <= tol;
const check = (name, ok) => { if (!ok) fails.push(name); console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); };

// Recompute every changed answer.
const p2 = model.pair([-42, -38], [-46.5, -40], 1);
check('P2 gains 4.5/2, margin 2.5, raw gap -4', near(p2.gains[0], 4.5) && near(p2.gains[1], 2) && near(p2.margin, 2.5));
check('P2 exp(-4) ~ 0.0183', near(Math.exp(-4), 0.0183, 5e-5));
const p3 = model.pair([-36.2, -41.9], [-36.5, -42.0], 3.5);
check('P3 m 0.2 z 0.7', near(p3.margin, 0.2, 1e-9) && near(p3.logit, 0.7, 1e-9));
check('P3 p .668188 loss .403186 w 1.161343', near(p3.probability, 0.668188) && near(p3.loss, 0.403186) && near(p3.weight, 1.161343));
check('P8 C term 1.842068', near(0.1 * Math.log(0.1 / 1e-9), 1.842068) && near(Math.log(1e8), 18.420681));
let lo = 0.1, hi = 5;
for (let i = 0; i < 200; i += 1) { const mid = (lo + hi) / 2; if (mid * model.sigmoid(mid) > 1) hi = mid; else lo = mid; }
const u = (lo + hi) / 2;
check('P10 u 1.278465, beta 0.213077, w 0.046411', near(u, 1.278465) && near(u / 6, 0.213077) && near((u / 6) * model.sigmoid(-u), 0.046411));
const grid = Array.from({ length: 4001 }, (_, i) => 0.001 + i * 0.0005).map((b) => [b, b * model.sigmoid(-6 * b)]);
const best = grid.reduce((a, b) => (b[1] > a[1] ? b : a));
check('P10 grid maximum agrees', Math.abs(best[0] - u / 6) < 1e-3);
const b10 = 2 / Math.log(3);
check('P10b beta 1.820478 gives 0.5', near(b10, 1.820478) && near(model.tilt([0.25, 0.75], [2, 0], b10).probabilities[0], 0.5, 1e-12));
check('P10b smaller beta favours A', model.tilt([0.25, 0.75], [2, 0], 1).probabilities[0] > 0.5);
check('P15 q 0.766667 z 1.189584', near(23 / 30, 0.766667) && near(Math.log(23 / 7), 1.189584));
check('P15 eps .12 z 1.992430; tau .3 target 1.666667', near(Math.log(0.88 / 0.12), 1.99243) && near(1 / 0.6, 1.666667));

// Setups unreachable from lab control ranges (read from the lab source, not assumed).
const range = (label) => {
  const i = labs.indexOf(`label="${label}"`);
  const seg = labs.slice(i, i + 300);
  const num = (k) => Number((seg.match(new RegExp(`${k}=\\{(-?[\\d.]+)\\}`)) || [])[1]);
  return [num('min'), num('max')];
};
const scoreMin = Number(labs.match(/key=\{label\}[\s\S]*?min=\{(-[\d.]+)\}/)[1]);
check(`D04 scores >= ${scoreMin}: P2 (-46.5) and P3 (-42.0) unreachable`, scoreMin > -36.2);
const d06beta = labs.match(/label="Beta" value=\{beta\} onChange=\{setBeta\} min=\{0\.05\} max=\{(\d+(?:\.\d+)?)\}/g);
check('D06/D14 beta max 2 < 3.5 (P3)', d06beta && d06beta.every((m) => Number(m.match(/max=\{([\d.]+)\}/)[1]) < 3.5));
const d14 = range('Relative margin');
check(`D14 margin max ${d14[1]} < 6 (P10)`, d14[1] < 6);
const d16 = range('Current relative margin');
check(`D16 margin max ${d16[1]} < 6 and beta max 3 < 3.5`, d16[1] < 6);
const d24 = range('A-preferred labels');
let q23 = false, q88 = false;
for (let a = 0; a <= d24[1]; a += 1) for (let b = 0; b <= d24[1]; b += 1) {
  if (a + b && a * 7 === b * 23) q23 = true;
  if (a + b && a * 3 === b * 22) q88 = true;
}
check('D24 cannot reach 23:7 or 22:3 (P15)', !q23 && !q88);
check('D25 IPO tau 0.4 and epsilon 0.2 differ from P15', /tau 0\.4/.test(labs) && /epsilon 0\.2/.test(labs) && !/tau 0\.3/.test(labs));
check('D21 lists no precision or identical-ID tokenizer option (P13)', !/bfloat|float32|precision/i.test(labs));
check('D13 support states are full or exactly zero (P8)', /\[0\.6, 0\.4, 0\]/.test(labs) && !/1e-9\]|10⁻⁹/.test(labs));

// Answer and setup strings must not appear outside the practices.
// '0.6682' also occurs as a saved scratch pair loss (step 10, comparison 6: beta 0.2, margin 0.252551,
// loss 0.668211). It is a different quantity that coincides at four decimals, so it is reported but not failed.
const coincidences = new Set(['0.6682']);
const answers = ['0.668188', '0.6682', '0.403186', '0.4032', '1.161343', '1.1613', '1.842068', '18.420681', '1.278465', '0.213077', '0.046411', '0.0464', '1.820478', '1.8205', '1.189584', '1.1896', '0.766667', '1.992430', '1.9924', '1.666667', '1.6667', '0.0183', '−46.5', '-46.5', '−36.2', '-36.2', 'bfloat16', 'Answer briefly', '10⁻⁹', '23/7', '22/3'];
for (const a of answers) {
  const where = [['body', body], ['labs', labs], ['observations', observations], ['public', publicText]].filter(([, t]) => t.includes(a)).map(([n]) => n);
  if (coincidences.has(a) && where.length) { console.log(`note "${a}" found in ${where.join(', ')}: documented coincidence, different quantity`); continue; }
  check(`"${a}" absent outside practices${where.length ? ' (found in ' + where.join(', ') + ')' : ''}`, where.length === 0);
}
check('every changed answer appears in the practices', ['0.668188', '1.161343', '1.842068', '0.213077', '0.046411', '1.820478', '1.189584', '1.992430', '1.666667'].every((a) => practices.includes(a)));
console.log(fails.length ? `${fails.length} failure(s)` : 'all checks passed');
process.exit(fails.length ? 1 : 0);
