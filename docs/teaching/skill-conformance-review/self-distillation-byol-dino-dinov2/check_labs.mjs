// node check_labs.mjs : values of the page's own model and data, for check_claims.py. Writes nothing.
import { run, roots, endOf, LAB, labRun } from '../../../../src/learn/data/self-distill-model.js';
import * as data from '../../../../src/learn/data/self-distill-results.js';
const cases = [];
for (const rho of [0.3, 0.8, 1]) for (const decay of [0, 0.1]) for (const [w, p] of [[0.3, 0.1], [0.1, -0.3], [0.5, 1.2]]) for (const oneSided of [true, false]) for (const forecast of [true, false]) for (const slow of [0, 0.05])
  cases.push({ rho, decay, w, p, oneSided, forecast, slow, end: run({ rho, decay, w, p, oneSided, forecast, slow, time: 100 }).at(-1).slice(1, 3) });

// The drawing of the lab of section 3: every control at both ends, in the middle and on every fourth step between (weight decay: 0, 0.05, 0.25), every choice of parts,
// by labRun(), the function the lab itself draws from.
// Largest and smallest strength and trust anywhere on a drawn curve, and the largest gap between the drawn end and the formula.
const frame = { states: 0, wMax: -9, wMin: 9, pMax: -9, pMin: 9, formulaGap: 0, formulaMax: 0, lostRise: -9, at: null };
const look = s => {
  const path = labRun(s);
  frame.states += 1;
  for (const q of path) {
    if (q[1] > frame.wMax) { frame.wMax = q[1]; frame.at = s; }
    frame.wMin = Math.min(frame.wMin, q[1]); frame.pMax = Math.max(frame.pMax, q[2]); frame.pMin = Math.min(frame.pMin, q[2]);
  }
  if (s.forecast && s.oneSided && s.decay === 0) {
    const end = endOf(s.w, s.p, s.rho);
    frame.formulaMax = Math.max(frame.formulaMax, end);
    // kept: the long run ends where the formula says. Lost: a start just inside the lost region creeps to 0 slowly, so only ask that it does not rise again
    const late = labRun(s, { time: 6000, step: 0.05 }).at(-1)[1];
    if (end > 0.2 && Math.abs(end - late) > frame.formulaGap) { frame.formulaGap = Math.abs(end - late); frame.gapAt = { ...s, end }; }
    if (end === 0) frame.lostRise = Math.max(frame.lostRise, late - Math.abs(path.at(-1)[1]));
  }
};
const grid = ({ min, max, step }) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => +(min + i * step).toFixed(4));
const some = range => { const all = grid(range), middle = all[Math.floor(all.length / 2)]; return all.filter((v, i) => i % 4 === 0 || i === all.length - 1 || v === middle); };
for (const forecast of [true, false]) for (const oneSided of [true, false]) for (const slow of [true, false])
  for (const rho of some(LAB.rho)) for (const decay of [0, 0.05, 0.25]) for (const w of some(LAB.w)) for (const p of (forecast ? some(LAB.p) : [0.1])) look({ rho, decay, w, p, forecast, oneSided, slow });
// the corner where the formula is largest, and its neighbours on the grid
for (const p of [-0.1, -0.05, 0, 0.05, 0.1]) for (const slow of [true, false]) look({ rho: 1, decay: 0, w: 1, p, forecast: true, oneSided: true, slow });
// the whole grid of the three sliders that enter the formula
let gridMax = 0;
for (const rho of grid(LAB.rho)) for (const w of grid(LAB.w)) for (const p of grid(LAB.p)) gridMax = Math.max(gridMax, endOf(w, p, rho), w);
const onGrid = (value, { min, max, step }) => value >= min - 1e-9 && value <= max + 1e-9 && Math.abs((value - min) / step - Math.round((value - min) / step)) < 1e-6;
console.log(JSON.stringify({ cases, roots: [[0.9, 0.1], [0.7, 0.1], [0.6, 0.1]].map(a => [...a, roots(...a)]), ends: [[0.3, 0.1, 0.8], [0.2, 0.1, 0.62], [0.1, -0.7, 0.62]].map(a => [...a, endOf(...a)]),
  frame, gridMax, LAB, flowcheck: [true, false].map(slow => { const path = labRun({ rho: 0.8, w: 0.3, p: 0.1, decay: 0, forecast: false, oneSided: true, slow }); return [path.find(q => q[1] < 0.02)[0], path.at(-2)[1], path.at(-1)[1]]; }), practice: { rho1: onGrid(0.62, LAB.rho), eta2: onGrid(0.085, LAB.decay), rho2: [0.92, 0.68, 0.55].map(v => onGrid(v, LAB.rho)), p1: onGrid(-0.7, LAB.p) }, data }));
