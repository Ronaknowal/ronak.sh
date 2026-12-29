import { place, poly, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* Silicon recording probes, in units of 10 µm.
 *  ProbeShank   a Neuropixels-style probe seen face-on: a flat shank `width` wide (default 7 =
 *               70 µm) and `length` long, ending in a sharp chisel tip; recording sites (12 µm
 *               squares) run up its face from just above the tip.  layout 'np1': four columns in a
 *               checkerboard, two sites per row, 20 µm apart (Neuropixels 1.0); 'np2': two aligned
 *               columns, 15 µm apart (Neuropixels 2.0); 'column': one column of larger sites, as on
 *               a simple linear probe.  `shanks` places several shanks `spacing` apart (default 25
 *               = 250 µm), all joined at a wide base that carries the chip and the flex cable.
 *               Frame: the tip of the first (or only) shank at (0, 0), shanks rising along -y and
 *               further shanks to the right; the base starts at y = -length.
 *  ProbeSection the shank cut across (70 × 24 µm), the recording face up, centred at (0, 0).
 *  UtahArray    a 10 × 10 bed of tapered silicon needles, 400 µm apart, standing on a square base,
 *               drawn in an oblique view so the rows recede to the upper right.  Needle tips are
 *               metallised (the recording sites); a bundle of fine gold wires leaves the base for the
 *               connector.  `up` false (default): needles point down into tissue, base on top, as
 *               implanted; `up` true: needles point up, as in a product photograph.  Frame: the centre
 *               of the base's needle side at (0, 0); pitch 4 units, needles 15 long (1.5 mm).
 * Scale: a Neuropixels shank is 10 mm long and its base about 9 mm, drawn much shorter; sites are
 * drawn to scale across the shank.  The Utah array is drawn to scale except the base thickness. */

const f = v => v.toFixed(2);

/* ------------------------------------------------------------------ shank */

const LAYOUTS = {
  np1: { cols: [-2.4, -0.8, 0.8, 2.4], pick: row => (row % 2 ? [1, 3] : [0, 2]), pitch: 2, size: 1.2 },
  np2: { cols: [-1.6, 1.6], pick: () => [0, 1], pitch: 1.5, size: 1.2 },
  column: { cols: [0], pick: () => [0], pitch: 5, size: 2.2 },
};
const TIP = 14;

/** Site centres of one shank in its own frame (tip at (0, 0)): `count` sites from the tip upwards. */
export function probeSites({ layout = 'np1', count = 48 } = {}) {
  const L = LAYOUTS[layout] ?? LAYOUTS.np1, out = [];
  for (let row = 0; out.length < count; row += 1) {
    L.pick(row).forEach(c => { if (out.length < count) out.push([L.cols[c], -TIP - 2 - row * L.pitch]); });
  }
  return out;
}

/** Landmarks: tip (of shank `shank`, default 0), site (site `index` of that shank), top (where
 *  the shank meets the base), base (the middle of the base), chip, cable (where the flex cable leaves). */
export function probePoint(name, at, { length = 120, shanks = 1, spacing = 25, layout = 'np1', sites = 48, index = 0, shank = 0 } = {}) {
  const span = (shanks - 1) * spacing, x0 = shank * spacing;
  const s = probeSites({ layout, count: sites })[Math.min(index, sites - 1)] ?? [0, -TIP];
  const local = {
    tip: [x0, 0], site: [x0 + s[0], s[1]], top: [x0, -length], base: [span / 2, -length - 16], chip: [span / 2, -length - 14],
    cable: [span / 2, -length - 30],
  }[name];
  return place(local, at);
}

export function ProbeShank({ at, length = 120, width = 7, shanks = 1, spacing = 25, layout = 'np1', sites = 48, base = true, active = [], activeColour = tone.ink, silicon = tone.white, stroke = tone.pale, siteFill = tone.outline }) {
  const w = width / 2, span = (shanks - 1) * spacing;
  const xs = Array.from({ length: shanks }, (_, i) => i * spacing);
  const pts = probeSites({ layout, count: sites }), L = LAYOUTS[layout] ?? LAYOUTS.np1, sz = L.size / 2;
  // one shank: a chisel tip, parallel sides, widening into the base at the top
  const shankD = x => `M${f(x)} 0L${f(x + w)} ${-TIP}L${f(x + w)} ${f(-length)}L${f(x - w)} ${f(-length)}L${f(x - w)} ${-TIP}Z`;
  const bw = Math.max(26, span + 18), bx0 = span / 2 - bw / 2, by = -length, bh = 22;
  const baseD = `M${f(bx0)} ${f(by - 4)}L${f(bx0 + 4)} ${f(by)}L${f(bx0 + bw - 4)} ${f(by)}L${f(bx0 + bw)} ${f(by - 4)}L${f(bx0 + bw)} ${f(by - bh)}L${f(bx0)} ${f(by - bh)}Z`;
  return <g transform={transform(at)}>
    {base && <g>
      {/* flex cable leaving the base, with its traces */}
      <path d={`M${f(span / 2 - 7)} ${f(by - bh)}L${f(span / 2 - 6)} ${f(by - bh - 12)}L${f(span / 2 + 6)} ${f(by - bh - 12)}L${f(span / 2 + 7)} ${f(by - bh)}Z`} fill={tone.bone} stroke={tone.outline} {...line(0.8)} />
      <path d={[-4, -2, 0, 2, 4].map(u => `M${f(span / 2 + u)} ${f(by - bh)}L${f(span / 2 + u * 0.9)} ${f(by - bh - 12)}`).join('')} fill="none" stroke={tone.faint} {...line(0.6)} />
      <path d={baseD} fill={silicon} stroke={stroke} {...line(0.9)} />
      {/* the chip on the base, with its bond pads */}
      <path d={`M${f(span / 2 - 7)} ${f(by - 7)}L${f(span / 2 + 7)} ${f(by - 7)}L${f(span / 2 + 7)} ${f(by - 17)}L${f(span / 2 - 7)} ${f(by - 17)}Z`} fill={tone.bone} stroke={tone.outline} {...line(0.8)} />
      <path d={Array.from({ length: 8 }, (_, i) => `M${f(span / 2 - 5.6 + i * 1.6)} ${f(by - 18.6)}L${f(span / 2 - 5.6 + i * 1.6)} ${f(by - 19.8)}`).join('')} fill="none" stroke={tone.outline} {...line(0.9)} />
    </g>}
    {xs.map((x, k) => <g key={k}>
      <path d={shankD(x)} fill={silicon} stroke={stroke} {...line(0.9)} />
      {/* buried wiring, seen faintly beside the sites */}
      <path d={`M${f(x - w + 0.6)} ${f(-TIP - 1)}L${f(x - w + 0.6)} ${f(-length)}M${f(x + w - 0.6)} ${f(-TIP - 1)}L${f(x + w - 0.6)} ${f(-length)}`} fill="none" stroke={tone.faint} strokeOpacity={0.6} {...line(0.5)} />
      <path d={pts.map(([sx, sy], i) => (active.includes(i) && k === 0 ? '' : `M${f(x + sx - sz)} ${f(sy - sz)}h${f(2 * sz)}v${f(2 * sz)}h${f(-2 * sz)}Z`)).join('')} fill={siteFill} stroke="none" />
      {k === 0 && active.length > 0 && <path d={pts.filter((_, i) => active.includes(i)).map(([sx, sy]) => `M${f(x + sx - sz * 1.2)} ${f(sy - sz * 1.2)}h${f(2.4 * sz)}v${f(2.4 * sz)}h${f(-2.4 * sz)}Z`).join('')} fill={activeColour} stroke="none" />}
    </g>)}
  </g>;
}

/** The shank in cross-section: a flat rectangle with the recording face up. */
export function ProbeSection({ at, width = 7, thickness = 2.4, layout = 'np1', silicon = tone.white, stroke = tone.pale, siteFill = tone.outline }) {
  const w = width / 2, t = thickness / 2, cols = (LAYOUTS[layout] ?? LAYOUTS.np1).cols, sz = (LAYOUTS[layout] ?? LAYOUTS.np1).size / 2;
  return <g transform={transform(at)}>
    <path d={`M${-w} ${-t}L${w} ${-t}L${w} ${t}L${-w} ${t}Z`} fill={silicon} stroke={stroke} {...line(0.9)} />
    <path d={cols.map(x => `M${f(x - sz)} ${f(-t - 0.25)}h${f(2 * sz)}v0.5h${f(-2 * sz)}Z`).join('')} fill={siteFill} stroke="none" />
  </g>;
}

/* ------------------------------------------------------------------ Utah array */

const PITCH = 4, NEEDLE = 15, DX = 0.55, DY = 0.34; // depth recedes up and to the right

/** Screen point of array position (column i, row j, height h below the base; rows recede). */
const project = (i, j, h, n) => {
  const X = (i - (n - 1) / 2) * PITCH, Z = (j - (n - 1) / 2) * PITCH;
  return [X + Z * DX, h - Z * DY];
};

/** Landmarks: base (centre of the needle side), top (centre of the far face of the base),
 *  tips (centre of the plane of the tips), bundle (where the wire bundle ends), and the four base
 *  corners frontLeft, frontRight, backLeft, backRight. Use utahTip for one needle. */
export function utahPoint(name, at, { n = 10, up = false } = {}) {
  const s = up ? -1 : 1, e = (n / 2) * PITCH;
  const corner = (X, Z) => [X + Z * DX, -Z * DY];
  const local = {
    base: [0, 0], top: [0, -2 * s], tips: [0, NEEDLE * s], bundle: up ? [e + 20, 10] : [e + 14, -26],
    frontLeft: corner(-e, -e), frontRight: corner(e, -e), backLeft: corner(-e, e), backRight: corner(e, e),
  }[name];
  return place(local, at);
}

/** The tip of needle (i, j): i counts columns left to right, j rows front to back. */
export function utahTip(i, j, at, { n = 10, up = false } = {}) {
  return place(project(i, j, (up ? -1 : 1) * NEEDLE, n), at);
}

export function UtahArray({ at, n = 10, up = false, bundle = true, silicon = tone.white, stroke = tone.pale, tipColour = tone.ink, active = [], activeColour, baseThickness = 2 }) {
  const s = up ? -1 : 1, e = (n / 2) * PITCH, T = baseThickness;
  const corner = (X, Z, h = 0) => [X + Z * DX, h - Z * DY];
  // the base slab: the needle face and, towards the viewer, its near edges
  const face = h => [corner(-e, -e, h), corner(e, -e, h), corner(e, e, h), corner(-e, e, h)];
  const near = face(0), far = face(-s * T);
  const needles = [];
  for (let j = n - 1; j >= 0; j -= 1) for (let i = 0; i < n; i += 1) needles.push([i, j]);
  const needleD = (i, j) => {
    const [bx, by] = project(i, j, 0, n), tip = project(i, j, s * NEEDLE, n), w0 = 0.85, w1 = 0.32;
    return {
      body: `M${f(bx - w0)} ${f(by)}C${f(bx - w0)} ${f(by + s * 6)} ${f(tip[0] - w1)} ${f(tip[1] - s * 4)} ${f(tip[0] - 0.12)} ${f(tip[1])}L${f(tip[0] + 0.12)} ${f(tip[1])}C${f(tip[0] + w1)} ${f(tip[1] - s * 4)} ${f(bx + w0)} ${f(by + s * 6)} ${f(bx + w0)} ${f(by)}Z`,
      tipD: `M${f(tip[0] - 0.34)} ${f(tip[1] - s * 1.6)}L${f(tip[0] - 0.12)} ${f(tip[1])}L${f(tip[0] + 0.12)} ${f(tip[1])}L${f(tip[0] + 0.34)} ${f(tip[1] - s * 1.6)}Z`,
      key: j * n + i,
    };
  };
  const wires = Array.from({ length: 7 }, (_, k) => {
    const a = corner(e, -e + (k + 1.5) * PITCH * 0.7, -s * T * 0.5);
    return up ? smooth([a, [a[0] + 8, a[1] + 4 + k * 0.6], [a[0] + 16, a[1] + 2 + k * 1.4], [e + 20 + k * 0.4, 10 + k * 1.2]]) : smooth([a, [a[0] + 6, a[1] - 3 - k * 0.3], [a[0] + 10, a[1] - 12 - k * 0.5], [e + 14 + k * 0.6, -26 - k * 0.4]]);
  });
  // the slab: its upper face and, towards the viewer, its front and right sides
  const top = up ? near : far, bot = up ? far : near;
  const baseEl = <g>
    <path d={poly([bot[0], bot[1], bot[2], top[2], top[3], top[0]], true)} fill={silicon} stroke={stroke} {...line(0.9)} />
    <path d={poly(top, true)} fill={silicon} stroke={stroke} {...line(0.9)} />
    <path d={poly([top[1], bot[1]])} fill="none" stroke={stroke} {...line(0.7)} />
  </g>;
  const needleEls = needles.map(([i, j]) => {
    const d = needleD(i, j), on = active.includes(d.key);
    return <g key={d.key}>
      <path d={d.body} fill={silicon} stroke={stroke} {...line(0.6)} />
      <path d={d.tipD} fill={on && activeColour ? activeColour : tipColour} stroke="none" />
    </g>;
  });
  const bundleEl = bundle && <path d={wires.join('')} fill="none" stroke={tone.outline} {...line(0.7)} />;
  return <g transform={transform(at)}>
    {up ? <>{bundleEl}{baseEl}{needleEls}</> : <>{needleEls}{baseEl}{bundleEl}</>}
  </g>;
}

