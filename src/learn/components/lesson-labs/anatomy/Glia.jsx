import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Glial cells, each drawn in its own frame with the soma's centre at (0, 0), y down; place one
 * with `at` = { x, y, scale, flip, rotate }.  Branching comes from `seed`, so the same cell is
 * drawn every time and two cells with different seeds differ.
 *  Astrocyte        a protoplasmic astrocyte: a small soma (about 9 units across) with a pale
 *                   nucleus and seven or so thick primary processes that fork and end in a bush
 *                   of fine twigs, about 22 units out.  `feet` lists end-feet: each { to: [x, y],
 *                   angle, width, bend } sends a smooth process from the soma to `to` (in this
 *                   frame) and ends it in a flat pad `width` long (default 10) lying across the
 *                   process at `to` (or along `angle`, degrees), curved by `bend` (positive: the
 *                   pad's ends bend away from the soma, to hug a vessel on the far side).
 *                   `reactive` draws the hypertrophic astrocyte of a glial scar: a larger soma
 *                   and fewer, thicker, straighter processes; `toward` (degrees) then turns most
 *                   of them to one side (to the injury or the implant).
 *  Oligodendrocyte  a round soma (about 9 units across) with a dark nucleus; one thin process
 *                   runs to each point of `targets` (in this frame), where it would join a myelin
 *                   sheath (draw the sheaths with MyelinatedAxon).
 *  Microglia        state 'ramified' (resting): a small elongated soma with a dense nucleus and
 *                   four or five long, thin, much-branched processes (about 18 units out);
 *                   'activated': a larger soma with fewer, shorter, thicker processes;
 *                   'amoeboid': a round cell (about 11 units across) with short blunt
 *                   pseudopodia and vacuoles; `debris` adds engulfed fragments (a phagocyte:
 *                   amoeboid microglia, or a macrophage in a peripheral nerve).
 * Landmarks: astrocytePoint ('soma', 'foot' with { index }), oligodendrocytePoint ('soma',
 * 'target' with { index }), microgliaPoint ('soma', 'tip' with { index }: the end of a primary
 * process).  Sizes: soma diameters are drawn about half a neuron soma of Neuron.jsx at the same
 * scale, as in tissue; processes are fewer and shorter than a real cell's. */

const rad = d => d * Math.PI / 180;
const dir = (a, r) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/** A small deterministic generator in [0, 1). */
const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

/** A soma outline: radius r, drawn out a little towards each angle of `lobes`. */
function somaPath(r, lobes, pull = 0.35, ry = r) {
  const pts = [];
  for (let d = -180; d < 180; d += 10) {
    const near = Math.min(...lobes.map(a => Math.abs(((d - a + 540) % 360) - 180)), 180);
    const k = 1 + pull * Math.max(0, 1 - near / 26);
    pts.push([r * k * Math.cos(rad(d)), ry * k * Math.sin(rad(d))]);
  }
  return smooth(pts, true);
}

/** A branch that forks `depth` times; tubes go to `out`, fine twigs (lines) to `twigs`. */
function branch(out, twigs, p, a, len, w, depth, r, { spread = 30, twig = 3, wobble = 14 } = {}) {
  const b = a + (r() - 0.5) * wobble, mid = add(p, dir(b, len * 0.5)), end = add(p, dir(b + (r() - 0.5) * wobble, len));
  out.push({ pts: [p, mid, end], w: [w, w * 0.75, w * 0.5] });
  for (let k = 0; k < twig; k += 1) {
    const t = 0.3 + 0.6 * r(), q = [p[0] + (end[0] - p[0]) * t, p[1] + (end[1] - p[1]) * t], s = r() < 0.5 ? -1 : 1;
    twigs.push([q, add(q, dir(b + s * (35 + 30 * r()), len * (0.14 + 0.16 * r())))]);
  }
  if (depth > 0) [-1, 1].forEach(s => branch(out, twigs, end, b + s * spread * (0.7 + 0.6 * r()), len * (0.55 + 0.15 * r()), w * 0.62, depth - 1, r, { spread, twig, wobble }));
  else for (let k = 0; k < 3; k += 1) twigs.push([end, add(end, dir(b + (k - 1) * 32 + (r() - 0.5) * 16, len * (0.25 + 0.2 * r())))]);
}

/** Tubes drawn as one silhouette: outlines first (twice as wide, so half shows), fills on top. */
function Silhouette({ parts, fill, stroke, width = 0.8 }) {
  return <g>
    {parts.map((d, i) => <path key={`o${i}`} d={tube(d.pts, d.w)} fill={fill} stroke={stroke} {...line(width * 2)} />)}
    {parts.map((d, i) => <path key={`f${i}`} d={tube(d.pts, d.w)} fill={fill} stroke="none" />)}
  </g>;
}

const twigPath = twigs => twigs.map(([p, q]) => `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('');

/* ------------------------------------------------------------------ astrocyte */

const footGeom = (foot, somaR) => {
  const [tx, ty] = foot.to, d = Math.hypot(tx, ty) || 1, a = Math.atan2(ty, tx) * 180 / Math.PI;
  const along = foot.angle ?? a + 90, width = foot.width ?? 10, bend = foot.bend ?? 1.2;
  const u = dir(along, 1), away = [tx / d, ty / d];
  // the pad: a flat bean across the end of the process, its ends bent away from the soma
  const pad = [-1, -0.5, 0, 0.5, 1].map(s => [tx + u[0] * s * width / 2 + away[0] * bend * s * s, ty + u[1] * s * width / 2 + away[1] * bend * s * s]);
  const start = dir(a, somaR * 0.8);
  const mid = [start[0] + (tx - start[0]) * 0.55 + (-away[1]) * (foot.curve ?? 0), start[1] + (ty - start[1]) * 0.55 + away[0] * (foot.curve ?? 0)];
  return { pad, stalk: [start, mid, [tx - away[0] * 0.6, ty - away[1] * 0.6]], a };
};

/** Landmarks of an astrocyte: soma, foot (the middle of end-foot `index`). */
export function astrocytePoint(name, at, { feet = [], index = 0 } = {}) {
  const local = name === 'foot' && feet[index] ? feet[index].to : [0, 0];
  return place(local, at);
}

export function Astrocyte({ at, seed = 3, feet = [], reactive = false, toward = 0, processes, fill = tone.tissue, stroke = tone.outline, footFill, footStroke }) {
  const r = rng(seed), somaR = reactive ? 6 : 4.4, n = processes ?? (reactive ? 6 : 9), parts = [], twigs = [];
  const angles = Array.from({ length: n }, (_, i) => (reactive ? toward + (i - (n - 1) / 2) * (200 / n) : i * 360 / n + seed * 23) + (r() - 0.5) * 18);
  const feetG = feet.map(f => footGeom(f, somaR));
  angles.forEach(a => {
    if (feetG.some(f => Math.abs(((a - f.a + 540) % 360) - 180) < 22)) return; // leave room for an end-foot's process
    const start = dir(a, somaR * 0.8);
    if (reactive) branch(parts, twigs, start, a, 13 + 4 * r(), 2.2, 1, r, { spread: 18, twig: 1, wobble: 6 });
    else branch(parts, twigs, start, a, 6 + 2.5 * r(), 1.25, 2, r, { spread: 34, twig: 3, wobble: 20 });
  });
  const stalks = feetG.map(f => ({ pts: f.stalk, w: [1.2, 0.8, 0.75] }));
  return <g transform={transform(at)}>
    <path d={twigPath(twigs)} fill="none" stroke={stroke} strokeOpacity={0.8} {...line(0.55)} />
    <Silhouette parts={[...parts, ...stalks]} fill={fill} stroke={stroke} />
    {feetG.map((f, i) => <g key={`f${i}`}>
      <path d={tube(f.pad, [0.9, 1.4, 1.6, 1.4, 0.9], [0.9, 1.4, 1.6, 1.4, 0.9], { capStart: true })} fill={footFill ?? fill} stroke={footStroke ?? stroke} {...line(0.9)} />
    </g>)}
    <path d={somaPath(somaR, [...angles, ...feetG.map(f => f.a)], 0.3)} fill={fill} stroke={stroke} {...line(1)} />
    <path d={smooth(ellipse(0.3, -0.2, somaR * 0.5, somaR * 0.42, 0, 360, 18), true)} fill="none" stroke={tone.faint} {...line(0.7)} />
    {reactive && <path d={angles.slice(0, 3).map(a => { const p = dir(a, somaR * 0.25), q = dir(a, somaR * 1.9); return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}L${q[0].toFixed(2)} ${q[1].toFixed(2)}`; }).join('')} fill="none" stroke={tone.faint} strokeOpacity={0.7} {...line(0.5)} />}
  </g>;
}

/* ------------------------------------------------------------------ oligodendrocyte */

export function oligodendrocytePoint(name, at, { targets = [], index = 0 } = {}) {
  return place(name === 'target' && targets[index] ? targets[index] : [0, 0], at);
}

export function Oligodendrocyte({ at, targets = [], fill = tone.tissue, stroke = tone.outline, processColour }) {
  const R = 4.5, angs = targets.map(([x, y]) => Math.atan2(y, x) * 180 / Math.PI);
  return <g transform={transform(at)}>
    {targets.map(([x, y], i) => {
      const a = angs[i], s = dir(a, R * 0.8), d = Math.hypot(x, y);
      const m = [s[0] + (x - s[0]) * 0.5 + (-y / d) * 1.5, s[1] + (y - s[1]) * 0.5 + (x / d) * 1.5];
      return <path key={i} d={tube([s, m, [x, y]], [1.0, 0.5, 0.45], [1.0, 0.5, 0.45], { capEnd: false })} fill={fill} stroke={processColour ?? stroke} {...line(0.75)} />;
    })}
    <path d={somaPath(R, angs, 0.22)} fill={fill} stroke={stroke} {...line(1)} />
    <path d={ring(0.3, 0, 2.5)} fill={tone.dim} stroke={tone.faint} {...line(0.7)} />
  </g>;
}

/* ------------------------------------------------------------------ microglia */

export function microgliaPoint(name, at, { state = 'ramified', seed = 5, index = 0 } = {}) {
  if (name !== 'tip') return place([0, 0], at);
  const r = rng(seed), n = state === 'ramified' ? 5 : 4;
  const angles = Array.from({ length: n }, (_, i) => i * 360 / n + seed * 31 + (r() - 0.5) * 30);
  return place(dir(angles[index % n], state === 'ramified' ? 17 : 9), at);
}

export function Microglia({ at, state = 'ramified', seed = 5, debris = false, fill = tone.tissue, stroke = tone.outline, accent }) {
  const r = rng(seed), props = { fill, stroke, ...line(0.8) };
  if (state === 'amoeboid') {
    const R = 5.4, pods = Array.from({ length: 5 }, (_, i) => i * 72 + seed * 17 + (r() - 0.5) * 30);
    const outline = [];
    for (let d = -180; d < 180; d += 8) {
      const near = Math.min(...pods.map(a => Math.abs(((d - a + 540) % 360) - 180)));
      outline.push(dir(d, R * (1 + 0.32 * Math.max(0, 1 - near / 18) + 0.05 * Math.sin(rad(d * 5 + seed)))));
    }
    const vac = Array.from({ length: 4 }, (_, i) => { const a = i * 90 + 40 + seed * 11, d = R * (0.45 + 0.25 * r()); return [...dir(a, d), 0.6 + 0.4 * r()]; });
    return <g transform={transform(at)}>
      <path d={smooth(outline, true)} {...props} stroke={stroke} {...line(1)} />
      <path d={smooth(ellipse(-0.6, 0.4, 2.3, 1.6, 0, 360, 16, 25), true)} fill={tone.dim} stroke={tone.faint} {...line(0.7)} />
      {vac.map(([x, y, rr], i) => <path key={i} d={ring(x, y, rr)} fill={tone.fluid} stroke={tone.faint} {...line(0.5)} />)}
      {debris && [[1.8, -2.2], [2.6, 1.6], [-2.4, -2.6]].map(([x, y], i) => <path key={`d${i}`} d={smooth(ellipse(x, y, 1.1, 0.7, 0, 360, 10, i * 50), true)} fill={accent ?? tone.white} stroke={tone.faint} {...line(0.5)} />)}
    </g>;
  }
  const ramified = state === 'ramified', n = ramified ? 5 : 4, parts = [], twigs = [];
  const angles = Array.from({ length: n }, (_, i) => i * 360 / n + seed * 31 + (r() - 0.5) * 30);
  angles.forEach(a => {
    const start = dir(a, ramified ? 2.6 : 3.4);
    if (ramified) branch(parts, twigs, start, a, 8 + 3 * r(), 0.75, 2, r, { spread: 34, twig: 2, wobble: 22 });
    else branch(parts, twigs, start, a, 5 + 2 * r(), 1.5, 1, r, { spread: 26, twig: 1, wobble: 14 });
  });
  const rx = ramified ? 3.2 : 4.2, ry = ramified ? 2.1 : 3.4;
  return <g transform={transform(at)}>
    <path d={twigPath(twigs)} fill="none" stroke={stroke} strokeOpacity={0.8} {...line(0.5)} />
    <Silhouette parts={parts} fill={fill} stroke={stroke} />
    <path d={somaPath(rx, angles, 0.3, ry)} fill={fill} stroke={stroke} {...line(1)} />
    <path d={smooth(ellipse(0, 0, rx * 0.62, ry * 0.55, 0, 360, 16), true)} fill={tone.dim} stroke={tone.faint} {...line(0.6)} />
  </g>;
}
