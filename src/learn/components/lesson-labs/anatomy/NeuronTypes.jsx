import { place, sample, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Three cortical neurons, beside the motor neuron of Neuron.jsx.  Each is drawn in its own frame
 * with the soma's centre at (0, 0), y down, pia (the brain's surface) upwards; turn one with
 * `at.rotate`.  Branching is fixed, so the same cell is drawn every time.
 *  Pyramidal  a triangular soma with its apex towards the pia; one thick apical dendrite rises
 *             from the apex (`apical` units long, default 80), gives off a few oblique branches
 *             and ends in a tuft that fans out under the surface; four or five basal dendrites
 *             spread from the base; the axon descends from the base (`length`, default 50) and
 *             gives off two recurrent collaterals.  Dendrites carry spines when `spines` is set.
 *  Stellate   a spiny stellate cell (cortical layer 4): a small round soma with short dendrites
 *             radiating in every direction, densely spiny; a thin axon descends.
 *  Basket     a basket interneuron: a round soma with a few smooth (aspiny), slightly beaded
 *             dendrites; the axon rises, runs sideways and ends in baskets: terminal branches
 *             that curl around the somata of other cells (`targets`, points in this frame,
 *             faint pyramidal somata drawn there when `drawTargets`), studded with boutons.  The
 *             baskets hug a Pyramidal soma drawn at `targetScale` relative to the basket cell
 *             (default 0.9); place real Pyramidal cells at the targets with drawTargets off.
 * Soma sizes: pyramidal about 14 units tall, stellate and basket about 10 across, so they can be
 * placed side by side at one scale.  Proportions are a textbook (Golgi-stain) drawing's; dendrites
 * are shortened and much less branched than a real cell's. */

const rad = d => d * Math.PI / 180;
const dir = (a, r) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/** A dendrite that forks `depth` times: tubes appended to `out`. Angle in degrees, y down. */
function grow(out, p, a, len, w, depth, spread, seed) {
  const bend = ((seed * 37) % 11 - 5) * 1.3;
  const mid = add(p, dir(a + bend * 0.5, len * 0.5)), end = add(p, dir(a + bend, len));
  out.push({ pts: [p, mid, end], w: [w, w * 0.82, w * 0.66] });
  if (depth > 0) {
    [-1, 1].forEach((s, i) => grow(out, end, a + bend + s * spread, len * (0.6 + 0.1 * i), Math.max(0.35, w * 0.62), depth - 1, spread * 0.85, seed * 3 + i + 1));
  }
}

/** Spines: short stalks with a head, alternately on each side of a tube, every `step` units. */
function spinesOf(parts, step = 2.6) {
  let d = '';
  const heads = [];
  parts.forEach(({ pts, w }, k) => {
    const s = sample(pts, 8);
    let run = 0, side = k % 2 ? 1 : -1;
    for (let i = 1; i < s.length; i += 1) {
      run += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
      if (run < step) continue;
      run = 0; side = -side;
      const dx = s[i][0] - s[i - 1][0], dy = s[i][1] - s[i - 1][1], n = Math.hypot(dx, dy) || 1;
      const nx = -dy / n * side, ny = dx / n * side, t = s[i][2] / (pts.length - 1);
      const wi = w[0] + (w[w.length - 1] - w[0]) * t, a = [s[i][0] + nx * wi * 0.8, s[i][1] + ny * wi * 0.8];
      const b = [a[0] + nx * 1.3, a[1] + ny * 1.3];
      d += `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`;
      heads.push(b);
    }
  });
  return { d, heads };
}

function Tubes({ parts, fill, stroke, width = 0.9 }) {
  return parts.map((t, i) => <path key={i} d={tube(t.pts, t.w)} fill={fill} stroke={stroke} {...line(width)} />);
}

function Spines({ parts, stroke }) {
  const { d, heads } = spinesOf(parts);
  return <g>
    <path d={d} fill="none" stroke={stroke} {...line(0.6)} />
    <path d={heads.map(([x, y]) => ring(x, y, 0.45)).join('')} fill={stroke} stroke="none" />
  </g>;
}

/* ------------------------------------------------------------------ pyramidal */

const pyrSoma = [[0, -11.5], [2.4, -6.6], [5.6, -1], [8, 4], [6.2, 6.6], [0, 7.2], [-6.2, 6.6], [-8, 4], [-5.6, -1], [-2.4, -6.6]];

function pyramidalParts({ apical, length }) {
  const trunk = [[0, -10], [0.8, -apical * 0.35], [-0.6, -apical * 0.7], [0, -apical]];
  const dend = [{ pts: trunk, w: [2.2, 1.5, 1.1, 0.85] }];
  // oblique branches off the trunk, angled up and out
  [[0.3, -1, 38, 18], [0.45, 1, 34, 16], [0.62, -1, 30, 14], [0.78, 1, 26, 12]].forEach(([t, s, ang, len], i) => {
    const p = [0, -apical * t];
    grow(dend, p, -90 + s * (90 - ang), len, 0.7, i % 2, 26, 7 + i);
  });
  // the tuft: branches fanning out under the surface, each forking once or twice
  const top = [0, -apical];
  [-152, -125, -100, -78, -52, -28].forEach((a, i) => grow(dend, top, a, 14 + (i % 3) * 4, 0.7, i % 3 === 1 ? 2 : 1, 30, 11 + i));
  // basal dendrites from the base and lower corners
  [[-6.2, 3.8, 168, 20], [-5, 5.6, 134, 22], [-1.5, 6.2, 104, 17], [1.8, 6.2, 76, 19], [5, 5.6, 46, 22], [6.2, 3.8, 12, 20]].forEach(([x, y, a, len], i) => grow(dend, [x * 1.1, y * 1.1], a, len, 1.0, i % 2 ? 1 : 2, 32, 3 + i));
  // the axon, from the base downwards, with two recurrent collaterals
  const axon = [[0, 7], [0.4, 6 + length * 0.4], [-0.3, 6 + length * 0.75], [0, 6 + length]];
  const coll = [
    [[0.2, 6 + length * 0.3], [-7, 6 + length * 0.42], [-15, 6 + length * 0.38], [-21, 6 + length * 0.22]],
    [[0.1, 6 + length * 0.55], [8, 6 + length * 0.66], [17, 6 + length * 0.6], [23, 6 + length * 0.44]],
  ];
  return { dend, axon, coll };
}

/** Landmarks: soma (centre), apex (top of the soma), trunk (the apical dendrite at fraction `t`
 *  of its height, default 0.5), tuft (where the tuft fans out), tuftTop (above it, in layer 1),
 *  basalLeft / basalRight (ends of the lowest basal dendrites), hillock, axonEnd. */
export function pyramidalPoint(name, at, { apical = 80, length = 50, t = 0.5 } = {}) {
  const local = {
    soma: [0, 0], apex: [0, -11.5], trunk: [0.8 * Math.sin(t * Math.PI), -10 - (apical - 10) * t], tuft: [0, -apical],
    tuftTop: [0, -apical - 26], basalLeft: [-26, 9], basalRight: [26, 9], hillock: [0, 8.5], axonEnd: [0, 6 + length],
  }[name];
  return place(local, at);
}

export function Pyramidal({ at, apical = 80, length = 50, spines = false, axon = true, collaterals = true, fill = tone.tissue, stroke = tone.outline, somaFill, highlight, highlightPart = 'soma' }) {
  const { dend, axon: ax, coll } = pyramidalParts({ apical, length });
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  return <g transform={transform(at)}>
    {axon && <path d={smooth(ax)} fill="none" stroke={hl('axon') ?? stroke} {...line(1)} />}
    {axon && collaterals && coll.map((c, i) => <path key={`c${i}`} d={smooth(c)} fill="none" stroke={stroke} {...line(0.7)} />)}
    {axon && collaterals && coll.map((c, i) => <path key={`b${i}`} d={ring(c[3][0], c[3][1], 0.9)} fill={fill} stroke={stroke} {...line(0.7)} />)}
    {axon && <path d={tube([[0, 5], [0, 9.5]], [2.4, 0.6])} fill={somaFill ?? fill} stroke="none" />}
    <Tubes parts={dend} fill={hl('dendrites') ?? fill} stroke={stroke} />
    {spines && <Spines parts={dend.slice(1)} stroke={stroke} />}
    {spines && <Spines parts={[dend[0]]} stroke={stroke} />}
    <path d={smooth(pyrSoma, true, 0.8)} fill={hl('soma') ?? somaFill ?? fill} stroke={stroke} {...line(1)} />
    <path d={ring(0, 0.6, 2.5)} fill="none" stroke={tone.faint} {...line(0.8)} />
    <path d={ring(0.5, 0.2, 0.7)} fill={tone.faint} stroke="none" />
  </g>;
}

/* ------------------------------------------------------------------ stellate */

const STELLATE = [[-160, 15], [-115, 17], [-70, 16], [-25, 15], [20, 16], [62, 13], [118, 15], [150, 14]];

/** Landmarks: soma, axonEnd, and tip0..tip7 (the end of each dendrite's trunk, clockwise from the left). */
export function stellatePoint(name, at, { length = 40 } = {}) {
  const tips = Object.fromEntries(STELLATE.map(([a, len], i) => [`tip${i}`, dir(a, 5 + len)]));
  const local = { soma: [0, 0], axonEnd: [0, 5 + length], ...tips }[name];
  return place(local, at);
}

export function Stellate({ at, length = 40, spines = true, axon = true, fill = tone.tissue, stroke = tone.outline, somaFill }) {
  const dend = [];
  STELLATE.forEach(([a, len], i) => grow(dend, dir(a, 3.8), a, len * 0.6, 1.1, 1, 34, 5 + i));
  const soma = Array.from({ length: 36 }, (_, i) => {
    const a = i * 10, near = Math.min(...STELLATE.map(([b]) => Math.abs(((a - b + 540) % 360) - 180)));
    return dir(a, 4.8 + 1.1 * Math.max(0, 1 - near / 18));
  });
  const ax = [[0, 5], [0.6, 5 + length * 0.45], [-0.4, 5 + length * 0.8], [0, 5 + length]];
  return <g transform={transform(at)}>
    {axon && <path d={smooth(ax)} fill="none" stroke={stroke} {...line(0.8)} />}
    {axon && <path d={smooth([[0.4, 5 + length * 0.4], [6, 5 + length * 0.5], [10, 5 + length * 0.42]])} fill="none" stroke={stroke} {...line(0.6)} />}
    <Tubes parts={dend} fill={fill} stroke={stroke} />
    {spines && <Spines parts={dend} stroke={stroke} />}
    <path d={smooth(soma, true)} fill={somaFill ?? fill} stroke={stroke} {...line(1)} />
    <path d={ring(0.3, -0.2, 2)} fill="none" stroke={tone.faint} {...line(0.8)} />
  </g>;
}

/* ------------------------------------------------------------------ basket */

const BASKET_DEND = [[-150, 22], [-30, 20], [60, 24], [112, 22], [165, 18]];
const BASKET_TARGETS = [[-30, -26], [30, -26]];
const TARGET_R = 6.2;

/** Landmarks: soma, axonRise (where the ascending axon divides), target0, target1 … (the centres
 *  of the cells it wraps), basket0 … (a point on each basket, below its target). */
export function basketPoint(name, at, { targets = BASKET_TARGETS, targetScale = 0.9 } = {}) {
  const local = {
    soma: [0, 0], axonRise: [0, -16],
    ...Object.fromEntries(targets.map((t, i) => [`target${i}`, t])),
    ...Object.fromEntries(targets.map((t, i) => [`basket${i}`, [t[0], t[1] + 7.2 * targetScale + 1.2]])),
  }[name];
  return place(local, at);
}

const pyrMini = ([cx, cy], s) => pyrSoma.map(([x, y]) => [cx + x * s, cy + y * s]);
/** Part of the soma outline around a target, pushed out by `gap`, from outline index i0 for n steps
 *  (negative n runs the other way), with a small wobble so the branches read as fibres. */
function hug(t, s, gap, i0, n, seed) {
  const pts = sample(pyrMini([0, 0], s), 6, true), m = pts.length, out = [];
  for (let k = 0; k <= Math.abs(n); k += 1) {
    const [x, y] = pts[((i0 + Math.sign(n) * k) % m + m) % m], r = Math.hypot(x, y) || 1;
    const g = gap + 0.35 * Math.sin(k * 1.7 + seed);
    out.push([t[0] + x + x / r * g, t[1] + y + y / r * g]);
  }
  return out;
}

export function Basket({ at, targets = BASKET_TARGETS, targetScale = 0.9, drawTargets = true, fill = tone.tissue, stroke = tone.outline, somaFill, axonStroke, boutons = true }) {
  const dend = [];
  BASKET_DEND.forEach(([a, len], i) => grow(dend, dir(a, 3.6), a, len * 0.62, 1.1, 1, 30, 2 + i));
  const soma = Array.from({ length: 36 }, (_, i) => {
    const a = i * 10, near = Math.min(...BASKET_DEND.map(([b]) => Math.abs(((a - b + 540) % 360) - 180)));
    return dir(a, 4.6 + 1 * Math.max(0, 1 - near / 18));
  }).map(([x, y]) => [x * 1.08, y * 0.94]);
  const ax = axonStroke ?? stroke, rise = [0, -16];
  // main axon: up from the top of the soma, then sideways towards each target
  const trunk = [[0, -4.6], [0.6, -10], rise];
  const routes = targets.map(([tx, ty]) => {
    const side = Math.sign(tx) || 1;
    return [rise, [tx * 0.45, ty * 0.3 - 3], [tx - side * (TARGET_R + 3.5), ty - 1], [tx - side * 6.3, ty + 1.5]];
  });
  // baskets: terminal branches curling around each target soma, with boutons along them
  // the outline has 60 points: 0 at the apex, 30 at the middle of the base; the near side faces the cell
  const baskets = targets.map((t, i) => {
    const side = Math.sign(t[0]) || 1, near = side > 0 ? 48 : 12;
    const k = targetScale;
    return [hug(t, k, 0.9, near, -side * 34, i), hug(t, k, 1.0, near, side * 30, i + 2), hug(t, k, 1.9, near + side * 4, -side * 22, i + 4), hug(t, k, 1.8, near - side * 2, side * 18, i + 1)];
  });
  return <g transform={transform(at)}>
    {drawTargets && targets.map((t, i) => <g key={`t${i}`}>
      <path d={smooth([add(t, [0, -10]), add(t, [0.4, -16]), add(t, [0, -22])])} fill="none" stroke={tone.faint} {...line(1.3)} />
      <path d={smooth(pyrMini(t, targetScale), true, 0.8)} fill={tone.tissue} stroke={tone.faint} {...line(0.8)} />
      <path d={ring(t[0], t[1] + 0.6, 2.2)} fill="none" stroke={tone.dim} {...line(0.7)} />
    </g>)}
    <path d={smooth(trunk)} fill="none" stroke={ax} {...line(0.9)} />
    {routes.map((r, i) => <path key={`r${i}`} d={smooth(r)} fill="none" stroke={ax} {...line(0.8)} />)}
    {baskets.map((b, i) => <g key={`k${i}`}>
      {b.map((arc, j) => <path key={j} d={smooth(arc)} fill="none" stroke={ax} {...line(0.75)} />)}
      {boutons && <path d={b.flatMap(arc => arc.filter((_, k) => k % 4 === 2)).map(([x, y]) => ring(x, y, 0.7)).join('')} fill={ax} stroke="none" />}
    </g>)}
    <Tubes parts={dend} fill={fill} stroke={stroke} />
    <path d={smooth(soma, true)} fill={somaFill ?? fill} stroke={stroke} {...line(1)} />
    <path d={ring(0.2, 0, 2)} fill="none" stroke={tone.faint} {...line(0.8)} />
  </g>;
}
