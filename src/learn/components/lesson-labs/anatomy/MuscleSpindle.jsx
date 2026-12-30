import { ellipse, place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A muscle spindle, the stretch receptor that lies among the ordinary (extrafusal) fibres of a
 * muscle, enlarged and seen from the side.  Frame: the middle of the spindle at (0, 0), its long
 * axis along x, `length` units long (default 60); it is drawn in its own frame and placed with
 * `at` like the rest of the kit (it does not change MuscleBelly; draw it over a belly).
 * Drawn: the spindle-shaped connective-tissue capsule, swollen in the middle (the fluid-filled
 * equatorial region) and tapering to each pole; inside it a few thin intrafusal muscle fibres,
 * striated towards the poles, two nuclear-bag fibres (nuclei clustered in the middle) and a
 * nuclear-chain fibre (nuclei in a row); the primary (group Ia) sensory ending coiled round the
 * middle of every fibre (the annulospiral ending), its myelinated axon leaving the capsule from the
 * top; optionally (`secondary`) a group II ending beside it; and (`gamma`) the gamma motor axons
 * that enter near the poles and end on the striated parts.
 * `iaColour` paints the Ia ending and its axon, `gammaColour` the gamma axons; `capsule` the
 * capsule's outline.  The Ia axon leaves along `iaTo` (a point of this frame, default up and to
 * the right); draw its continuation in the drawing's own frame from spindlePoint('ia').
 * Landmarks (spindlePoint): centre, ending (the annulospiral coil), ia (the end of the drawn Ia
 * axon), iaExit (where it leaves the capsule), gamma (where the left gamma axon starts), poleLeft,
 * poleRight, top (the capsule's top at the middle).
 * Scale: a real spindle is about 5–10 mm long and 0.2 mm wide, with up to a dozen intrafusal
 * fibres; it is drawn much wider than it is and with three fibres. */

const f = v => v.toFixed(2);
const half = (x, L, w) => { const t = Math.min(1, Math.abs(x) / (L / 2)); return w * (0.42 + 0.58 * Math.cos(t * Math.PI / 2) ** 1.6) * (1 - t ** 6); };

export function spindlePoint(name, at, { length = 60, width = 7, iaTo } = {}) {
  const L = length, w = width, to = iaTo ?? [L * 0.22, -w - 14];
  const local = {
    centre: [0, 0], ending: [0, 0], ia: to, iaExit: [L * 0.03, -half(L * 0.03, L, w)], gamma: [-L * 0.36, w + 8],
    poleLeft: [-L / 2, 0], poleRight: [L / 2, 0], top: [0, -half(0, L, w)],
  }[name] ?? [0, 0];
  return place(local, at);
}

export function MuscleSpindle({ at, length = 60, width = 7, iaTo, iaColour, gammaColour, secondary = true, gamma = true, capsule = tone.outline, fill = tone.fluid }) {
  const L = length, w = width, xs = Array.from({ length: 41 }, (_, i) => -L / 2 + L * i / 40);
  const top = xs.map(x => [x, -half(x, L, w)]), bot = xs.map(x => [x, half(x, L, w)]).reverse();
  const caps = smooth([...top, ...bot], true);
  const fibreYs = [-w * 0.46, 0, w * 0.42];
  const fr = [0.95, 0.95, 0.75];
  const fibre = (y, r) => `M${f(-L * 0.47)} ${f(y * 0.45 - r)}C${f(-L * 0.3)} ${f(y - r)} ${f(L * 0.3)} ${f(y - r)} ${f(L * 0.47)} ${f(y * 0.45 - r)}L${f(L * 0.47)} ${f(y * 0.45 + r)}C${f(L * 0.3)} ${f(y + r)} ${f(-L * 0.3)} ${f(y + r)} ${f(-L * 0.47)} ${f(y * 0.45 + r)}Z`;
  const fy = (y, x) => { const t = Math.abs(x) / (L * 0.47); return y * (1 - 0.55 * t ** 2); };
  const striae = fibreYs.map((y, k) => {
    let d = '';
    for (let x = -L * 0.44; x < L * 0.44; x += 1.6) if (Math.abs(x) > L * 0.17) d += `M${f(x)} ${f(fy(y, x) - fr[k] * 0.85)}V${f(fy(y, x) + fr[k] * 0.85)}`;
    return d;
  }).join('');
  // nuclei: clustered (bag) on the first two fibres, a row (chain) on the third
  const nuclei = [
    ...[-2.6, -1.3, 0, 1.3, 2.6].flatMap(x => [[x, fibreYs[0] + (Math.abs(x) < 1 ? 0 : 0)], [x, fibreYs[1]]]),
    ...[-7, -4.6, -2.3, 0, 2.3, 4.6, 7].map(x => [x, fibreYs[2]]),
  ];
  // the annulospiral ending: a coil round the middle of the fibres
  const coils = fibreYs.map((y, k) => {
    const pts = [];
    for (let t = 0; t <= 1; t += 1 / 60) { const a = t * Math.PI * 2 * 4.5; pts.push([-L * 0.09 + L * 0.18 * t + 0.6 * Math.cos(a), y + (fr[k] + 0.45) * Math.sin(a)]); }
    return smooth(pts);
  });
  const to = iaTo ?? [L * 0.22, -w - 14];
  const exit = [L * 0.03, -half(L * 0.03, L, w)];
  const ia = iaColour ?? tone.ink;
  const gm = gammaColour ?? tone.faint;
  return <g transform={transform(at)}>
    <path d={caps} fill={fill} stroke="none" />
    {fibreYs.map((y, k) => <path key={k} d={fibre(y, fr[k])} fill={tone.muscle} stroke={tone.muscleLine} {...line(0.6)} />)}
    <path d={striae} fill="none" stroke={tone.muscleLine} strokeOpacity={0.8} {...line(0.4)} />
    <path d={nuclei.map(([x, y]) => `M${f(x - 0.55)} ${f(y)}a0.55 0.55 0 1 0 1.1 0a0.55 0.55 0 1 0 -1.1 0`).join('')} fill={tone.pale} stroke="none" />
    {/* group II ending, beside the primary */}
    {secondary && <path d={[-1, 0, 1].map(k => smooth([[L * 0.13 + k * 1.6, -w * 0.5], [L * 0.15 + k * 2, -w * 0.05], [L * 0.13 + k * 1.4, w * 0.4]])).join('')} fill="none" stroke={tone.outline} {...line(0.7)} />}
    {/* the Ia ending and its axon */}
    {coils.map((d, k) => <path key={k} d={d} fill="none" stroke={ia} {...line(0.8)} />)}
    <path d={smooth([[-L * 0.02, fibreYs[2]], [-L * 0.03, fibreYs[1]], [-L * 0.02, fibreYs[0]], [0, -w * 0.5]])} fill="none" stroke={ia} {...line(0.9)} />
    <path d={smooth([[0, -w * 0.52], exit, [exit[0] + (to[0] - exit[0]) * 0.35, exit[1] + (to[1] - exit[1]) * 0.55], to])} fill="none" stroke={ia} {...line(1.6)} />
    {/* gamma motor axons to the poles */}
    {gamma && [-1, 1].map(s => <g key={s}>
      <path d={smooth([[s * L * 0.36, w + 8], [s * L * 0.33, w + 3], [s * L * 0.3, half(L * 0.3, L, w) * 0.2]])} fill="none" stroke={gm} {...line(0.9)} />
      <path d={smooth(ellipse(s * L * 0.3, half(L * 0.3, L, w) * 0.15, 1.6, 0.7, 0, 360, 12), true)} fill={gm} stroke="none" />
    </g>)}
    <path d={caps} fill="none" stroke={capsule} {...line(0.9)} />
  </g>;
}
