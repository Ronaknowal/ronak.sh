// Prints every value the CFG lesson's plane labs can show, over all reachable states.
// Run from the repository root: node docs/teaching/skill-conformance-review/classifier-free-guidance-cfg/lab-values.mjs
import { CLASS_NAMES, drawData, guidedSample, height, judge, mean, starts, tiltedHeight } from '../../../../src/learn/data/cfg-models.js';

const f = (v, d = 3) => v.toFixed(d);
const points = starts(600, 21);
console.log('PlaneLab: class, s, in class, confidence, spread, centre offset, centre, outside frame');
for (let c = 0; c < 3; c += 1) for (let k = 0; k <= 12; k += 1) {
  const s = k / 2, x = guidedSample(points, c, s, 50, 0), v = judge(x, c);
  const out = x.filter(([a, b]) => Math.abs(a) > 3.5 || Math.abs(b) > 3.5).length;
  console.log(CLASS_NAMES[c], s, f(100 * v.inClass, 1), f(100 * v.confidence, 1), f(v.spread), f(v.offset), `(${f(v.centre[0])}, ${f(v.centre[1])})`, out);
}
const data = drawData(450, 3);
console.log('data points per class', [0, 1, 2].map(c => data.filter(d => d[2] === c).length));
const tp = starts(1500, 33);
console.log('\nTiltLab: s, sampler, sample mean, sample sd, tilt mean, tilt sd');
const BIN = 0.1, LO = -1.5, HI = 4.4;
for (let k = 2; k <= 12; k += 1) {
  const s = k / 2, tilt = tiltedHeight(0, s, LO, HI, Math.round((HI - LO) / BIN));
  const tm = tilt.reduce((a, [h, d]) => a + h * d * BIN, 0), tsd = Math.sqrt(tilt.reduce((a, [h, d]) => a + (h - tm) ** 2 * d * BIN, 0));
  for (const eta of [0, 1]) {
    const h = guidedSample(tp, 0, s, 1000, eta, 34).map(p => height(p, 0)), m = mean(h);
    console.log(s, eta ? 'DDPM' : 'DDIM', f(m), f(Math.sqrt(mean(h.map(u => (u - m) ** 2)))), f(tm), f(tsd));
  }
}

// DigitsLab: every run x digit, as the readout prints it.
import { readFileSync } from 'fs';
const saved = JSON.parse(readFileSync(new URL('../../../../public/learn-code/cfg/cfg-digits.json', import.meta.url)));
console.log('\nDigitsLab: run, digit, agree of 12, sure of 12, outside %, labels');
for (const run of Object.keys(saved)) for (let d = 0; d < 10; d += 1) {
  const pick = Array.from({ length: 12 }, (_, i) => d * 12 + i), r = saved[run];
  const out = mean(pick.map(i => r.outside[i]));
  console.log(run, d, pick.filter(i => r.labels[i] === d).length, pick.filter(i => r.sure[i] > 0.9).length, (100 * out).toFixed(1) + '%', pick.map(i => r.labels[i]).join(','));
}
