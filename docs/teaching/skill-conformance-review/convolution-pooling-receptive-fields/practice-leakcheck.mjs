// Practice-leak check for convolution-pooling-receptive-fields.
// Enumerates every reachable state of the labs that touch practices 4, 5, 7 and 8 and every
// printed quantity in them, and checks the lesson body outside the practice section.
// Run from the repository root: node docs/teaching/skill-conformance-review/convolution-pooling-receptive-fields/practice-leakcheck.mjs
import fs from 'node:fs';
import { windowGeometry, poolVector, transpose1d, receptiveTrace, cnnAxisLayers, dilationOffsets, correlate2d, initialImage, initialKernel } from '../../../../src/learn/data/convolution-models.js';
import { channelMix } from '../../../../src/learn/data/convolution-foundations.js';

const problems = [];
const same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-12);
const contains = (hay, needle) => hay.some((_, i) => same(hay.slice(i, i + needle.length), needle));

// Practice 4: width 12, kernel 6; output 4 reads samples 2–7 (centre 5) or 1–6 (centre 4).
let states = 0;
for (const [k, d] of [[3, 1], [3, 2], [4, 1]]) for (const [left, right] of [[0, 0], [1, 1], [1, 2], [2, 1], [2, 2]]) {
  const g = windowGeometry({ n: 8, k, d, s: 1, left, right });
  for (const window of g.windows) {
    states++;
    if (same(window, [2, 3, 4, 5, 6, 7]) || same(window, [1, 2, 3, 4, 5, 6])) problems.push(`P4 window reachable ${window}`);
  }
  if ([4, 5].includes(g.center) && g.span === 6) problems.push(`P4 centre reachable ${g.center}`);
}
console.log('P4 ruler states', states);

// Practice 5: size-3 stride-2 max pool on [4,1,4,2,3]; outputs [4,4]; gradients [1,0,1,0,0] / [0,0,2,0,0].
states = 0;
const grid = Array.from({ length: 19 }, (_, i) => -4 + i * 0.5);
for (const a of grid) for (const b of grid) for (const c of grid) {
  states++;
  const v = [a, b, c];
  for (const mode of ['max', 'mean']) {
    const r = poolVector(v, 2, 1, mode);
    const printed = [...v, ...r.outputs, ...r.gradient];
    if (contains(printed, [4, 1, 4, 2, 3]) || contains(r.gradient, [1, 0, 1, 0, 0]) || contains(r.gradient, [0, 0, 2, 0, 0])) problems.push(`P5 reachable ${v} ${mode}`);
  }
}
console.log('P5 pooling states', states);

// Practice 8: C for [1,-2,1] on four samples; C^T[2,1] = [2,-3,0,1]; outputs [5,-5].
states = 0;
const gs = Array.from({ length: 17 }, (_, i) => -4 + i * 0.5);
for (const g0 of gs) for (const g1 of gs) {
  states++;
  const s = transpose1d([g0, g1], [1, -1]);
  const printed = [...s.contributions.flat(), ...s.output];
  if (contains(printed, [2, -3, 0, 1]) || contains(printed, [5, -5])) problems.push(`P8 reachable ${g0},${g1}`);
}
console.log('P8 scatter states', states);


// Practice 1: filter [[1,0],[0,-1]] gives [[0,-1],[-1,1]], then [[-1,-1],[-1,2]] after the centre edit.
// The anatomy lab keeps its own kernel; check every centre/bias state's printed map.
states = 0;
for (let centre = 0; centre <= 4; centre++) for (let bias = -3; bias <= 3; bias++) {
  states++;
  const img = initialImage.map((row, r) => row.map((v, c) => (r === 1 && c === 1 ? centre : v)));
  const map = correlate2d(img, initialKernel).flat().map(v => v + bias);
  if (same(map, [0, -1, -1, 1]) || same(map, [-1, -1, -1, 2])) problems.push(`P1 reachable centre ${centre} bias ${bias}`);
}
console.log('P1 anatomy states', states);

// Practice 2: sum/difference mix gives [5,-1], then [6,-2]; the mix lab prints A and B for integer inputs -4..4.
states = 0;
for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
  states++;
  const out = channelMix.weights.map((row, o) => row[0] * a + row[1] * b + channelMix.bias[o]);
  if (same(out, [5, -1]) || same(out, [6, -2])) problems.push(`P2 reachable ${a},${b}`);
}
console.log('P2 channel-mix states', states);

// Practice 6: r = 3 then 11, j = 2, a = 0.5, holes at +-2. The trace lab's fixed rows and the holes lab's four settings.
for (const row of receptiveTrace(cnnAxisLayers)) if (row.r === 11) problems.push('P6 r=11 printed by trace lab');
for (const d1 of [1, 2]) for (const d2 of [1, 2]) { const o = dilationOffsets(d1, d2); if (same(o, [-5, -4, -3, -1, 0, 1, 3, 4, 5])) problems.push('P6 offsets reachable'); }

// Practice 7: hypothetical 117 / 0.15 -> 114 / 0.09 must not match a saved run.
const saved = JSON.parse(fs.readFileSync('public/learn-code/convolution-pooling-receptive-fields/calculated-inputs.json', 'utf8'));
for (const fit of saved.experiment.fits) for (const row of fit.trace) for (const split of ['validation', 'train']) {
  const m = row[split];
  if ((m.correct === 114 && Math.abs(m.cross_entropy - 0.09) < 0.005) || (m.correct === 117 && Math.abs(m.cross_entropy - 0.15) < 0.005)) problems.push(`P7 matches saved ${fit.name} seed ${fit.seed} step ${row.step} ${split}`);
}

// Lesson body before the practice section must not state the new setups or answers.
const source = fs.readFileSync('src/learn/data/topics/convolution-pooling-receptive-fields.jsx', 'utf8');
const body = source.slice(0, source.indexOf('11. Practice: construct, diagnose, transfer'));
for (const phrase of ['[4,1,4,2,3]', '[0,0,2,0,0]', '[2,-3,0,1]', '[1,-2,1]', '[5,-5]', 'samples 2–7', 'kernel six', '0.09', '114 correct', 'ramp', '6,912', '6{,}912', '912', '7.58', '[5,-1]', '[6,-2]', 'r=11', '[0,-1],[-1,1]']) {
  if (body.includes(phrase)) problems.push(`body contains ${phrase}`);
}
console.log(problems.length ? problems.join('\n') : 'no practice leaks found');
process.exitCode = problems.length ? 1 : 0;
