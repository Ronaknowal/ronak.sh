import { place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A neuron: cell body (soma) with its nucleus, several dendrites that taper and branch, the axon
 * hillock, the axon with its initial segment and, optionally, myelin segments separated by nodes,
 * ending in a few terminal branches.  Frame: the soma's centre at (0, 0), the soma about 16 units
 * across; the axon leaves at angle `axon` (degrees, 0 = to the right, y down) and is `length` long.
 * Proportions are a motor neuron's in a textbook drawing: dendrites a few soma diameters long, the
 * axon much longer (drawn shortened).  Branching is fixed, so the same neuron is drawn every time. */

const rad = d => d * Math.PI / 180;
const dir = (a, r) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];

/** A dendrite as a list of tubes: a trunk that forks once or twice. */
function dendrite(a, len, w, depth, seed, out) {
  const start = dir(a, 6.2), bend = ((seed * 37) % 11 - 5) * 1.6;
  const mid = add(start, dir(a + bend, len * 0.5)), end = add(start, dir(a + bend * 1.6, len));
  out.push({ pts: [start, mid, end], w: [w, w * 0.72, w * 0.48] });
  if (depth > 0) {
    const fork = add(start, dir(a + bend, len * 0.62));
    [-1, 1].forEach((s, i) => {
      const b = a + bend + s * (24 + (seed % 3) * 6), l2 = len * (0.55 + 0.1 * i);
      const p1 = add(fork, dir(b, l2 * 0.5)), p2 = add(fork, dir(b + s * 8, l2));
      out.push({ pts: [fork, p1, p2], w: [w * 0.6, w * 0.45, w * 0.3] });
      if (depth > 1 && i === 0) {
        const f2 = add(fork, dir(b, l2 * 0.6)), p3 = add(f2, dir(b - s * 28, l2 * 0.45));
        out.push({ pts: [f2, add(f2, dir(b - s * 22, l2 * 0.22)), p3], w: [w * 0.38, w * 0.3, w * 0.24] });
      }
    });
  }
}

const DENDRITES = [[-150, 26, 2.2, 2], [-105, 30, 2.4, 2], [-60, 24, 2.1, 1], [160, 22, 2.0, 1], [115, 25, 2.1, 2], [70, 18, 1.8, 1]];

/** Landmarks: soma centre, the soma's edge facing `toward` (an angle), the hillock, the end of the axon. */
export function neuronPoint(name, at, { axon = 10, length = 70, angle = 0 } = {}) {
  const local = {
    soma: [0, 0], edge: dir(angle, 7.4), hillock: dir(axon, 9.5), axonEnd: dir(axon, length + 9),
    axonMid: dir(axon, 9 + length * 0.5),
  }[name];
  return place(local, at);
}

export function Neuron({ at, axon = 10, length = 70, myelin = true, terminals = true, fill = tone.tissue, stroke = tone.outline, somaFill, dendrites = DENDRITES }) {
  const parts = [];
  dendrites.forEach(([a, len, w, depth], i) => dendrite(a + axon - 10, len, w, depth, i + 2, parts));
  const props = { fill, stroke, ...line(0.9) };
  // the soma: a rounded body drawn out a little towards each dendrite and towards the hillock
  const lobes = [...dendrites.map(([a]) => a + axon - 10), axon].sort((p, q) => p - q);
  const soma = [];
  for (let d = -180; d < 180; d += 10) {
    const near = Math.min(...lobes.map(a => Math.abs(((d - a + 540) % 360) - 180)));
    soma.push(dir(d, 7.2 + 1.6 * Math.max(0, 1 - near / 22)));
  }
  const ax = dir(axon, 1), nx = [-ax[1], ax[0]], at0 = dir(axon, 6.5), at1 = dir(axon, 12.5);
  const hillock = [add(at0, [nx[0] * 3.2, nx[1] * 3.2]), add(at1, [nx[0] * 0.75, nx[1] * 0.75]), add(at1, [-nx[0] * 0.75, -nx[1] * 0.75]), add(at0, [-nx[0] * 3.2, -nx[1] * 3.2])];
  const shaft = [dir(axon, 12), dir(axon, 9 + length)];
  const myelinSegs = [];
  if (myelin) for (let s = 20; s + 11 < 9 + length - 4; s += 13.5) myelinSegs.push([dir(axon, s), dir(axon, s + 11)]);
  const end = dir(axon, 9 + length), tips = terminals ? [-28, 0, 26].map(b => [end, add(end, dir(axon + b, 6)), add(end, dir(axon + b * 1.3, 11))]) : [];
  return <g transform={transform(at)}>
    {parts.map((d, i) => <path key={i} d={tube(d.pts, d.w)} {...props} />)}
    {tips.map((t, i) => <g key={`t${i}`}><path d={smooth(t)} fill="none" stroke={stroke} {...line(0.9)} /><path d={`M${t[2][0] + 1.3} ${t[2][1]}a1.3 1.3 0 1 0 -2.6 0a1.3 1.3 0 1 0 2.6 0`} {...props} /></g>)}
    <path d={smooth(shaft)} fill="none" stroke={stroke} {...line(1.1)} />
    {myelinSegs.map(([p, q], i) => <path key={`m${i}`} d={tube([p, q], [1.7, 1.7], [1.7, 1.7], { capStart: true })} fill={tone.white} stroke={tone.outline} {...line(0.8)} />)}
    <path d={smooth(hillock, true, 0.5)} {...props} stroke="none" />
    <path d={smooth([hillock[0], hillock[1]])} fill="none" stroke={stroke} {...line(0.9)} />
    <path d={smooth([hillock[3], hillock[2]])} fill="none" stroke={stroke} {...line(0.9)} />
    <path d={smooth(soma, true)} fill={somaFill ?? fill} stroke={stroke} {...line(1)} />
    <path d={smooth(soma.map(([x, y]) => [x * 0.42 + 0.6, y * 0.42 - 0.4]), true)} fill="none" stroke={tone.faint} {...line(0.8)} />
    <path d="M1.4 -0.6a0.8 0.8 0 1 0 -1.6 0a0.8 0.8 0 1 0 1.6 0" fill={tone.faint} stroke="none" />
  </g>;
}
