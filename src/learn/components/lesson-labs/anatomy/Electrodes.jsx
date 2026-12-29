import { place, poly, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Recording electrodes for single cells, each drawn with its tip at (0, 0) and its shank rising
 * along -y (turn it with `at.rotate`; 0 = pointing straight down).
 *  Micropipette  a pulled glass capillary: a parallel shank (`width` across, default 10) that
 *                tapers over its lower part to an open tip.  The glass wall is drawn with its
 *                thickness, the bore filled with electrolyte up to `fillTo` (a fraction of the
 *                length), and a chlorided silver wire runs down the bore from the top.
 *                kind 'sharp': a long slender taper to a fine tip (intracellular recording);
 *                kind 'patch': a shorter, steeper taper to a blunt, wider tip (patch clamp).
 *                `seal` draws a patch of membrane sucked a little way into the tip, and a short
 *                stretch of the cell surface either side (the gigaseal).
 *  Microwire     an insulated metal wire (tungsten or steel) whose insulation stops a short way
 *                above an etched, conical bare tip (`bare` units long).  `tetrode` draws four such
 *                wires twisted together, cut flat at the tip, where the four metal ends are exposed.
 * Scale: a patch pipette tip is about 1–2 µm and its shank about 1.5 mm across, so the taper is
 * drawn much shorter than it is; a microwire is about 25–50 µm thick, a tetrode about 50 µm. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/* ------------------------------------------------------------------ glass micropipette */

const PIPETTE = {
  sharp: { tip: 0.35, taper: 0.62, power: 2.2 },
  patch: { tip: 0.9, taper: 0.34, power: 1.35 },
};

/** Half-width of the glass at height h above the tip (outer wall). */
function pipetteHalf(h, { length, width, kind }) {
  const k = PIPETTE[kind] ?? PIPETTE.patch, L = length * k.taper, R = width / 2;
  if (h >= L) return R;
  // concave flanks near the tip, meeting the parallel shank without a kink
  const s = h / L;
  return k.tip + (R - k.tip) * (1 - (1 - s ** k.power) ** 2);
}

/** Landmarks: tip, shoulder (where the taper meets the parallel shank), wire (the end of the
 *  silver wire), fill (the electrolyte's surface), top. */
export function micropipettePoint(name, at, { length = 100, width = 10, kind = 'patch', fillTo = 0.78 } = {}) {
  const k = PIPETTE[kind] ?? PIPETTE.patch;
  const local = {
    tip: [0, 0], shoulder: [width / 2, -length * k.taper], wire: [0, -length * Math.max(k.taper + 0.06, 0.5)],
    fill: [0, -length * fillTo], top: [0, -length],
  }[name];
  return place(local, at);
}

export function Micropipette({ at, length = 100, width = 10, kind = 'patch', fillTo = 0.78, wire = true, seal = false, glass = tone.pale, fluid = tone.fluid, wireColour = tone.outline, membrane = tone.outline, cellFill = tone.tissue }) {
  const opts = { length, width, kind }, n = 40;
  const hs = Array.from({ length: n + 1 }, (_, i) => length * (i / n) ** 1.6);
  const outer = hs.map(h => [pipetteHalf(h, opts), -h]);
  const wall = h => Math.max(0.22, pipetteHalf(h, opts) * 0.24);
  const inner = hs.map(h => [Math.max(0.12, pipetteHalf(h, opts) - wall(h)), -h]);
  const mirror = pts => pts.map(([x, y]) => [-x, y]);
  const glassD = `${poly(outer)}L${(-outer[n][0]).toFixed(2)} ${(-length).toFixed(2)}${poly(mirror(outer).reverse()).replace(/^M/, 'L')}Z`;
  const boreTop = -length * fillTo, fillPts = inner.filter(([, y]) => y >= boreTop);
  const wTop = Math.max(0.12, pipetteHalf(length * fillTo, opts) - wall(length * fillTo));
  const boreD = `${poly([...fillPts, [wTop, boreTop]])}L${(-wTop).toFixed(2)} ${boreTop.toFixed(2)}${poly(mirror(fillPts).reverse()).replace(/^M/, 'L')}Z`;
  const k = PIPETTE[kind] ?? PIPETTE.patch, wireEnd = -length * Math.max(k.taper + 0.06, 0.5);
  const tipHalf = inner[0][0];
  return <g transform={transform(at)}>
    {seal && <g>
      {/* the cell surface under the tip, and the patch of membrane drawn up into it */}
      <path d={`M${-tipHalf * 9} ${1.4}Q0 ${-0.2} ${tipHalf * 9} ${1.4}L${tipHalf * 9} 6L${-tipHalf * 9} 6Z`} fill={cellFill} stroke="none" />
      <path d={`M${-tipHalf * 9} ${1.4}Q${-tipHalf * 3} 0.15 ${-tipHalf} 0.1C${-tipHalf * 0.9} ${-tipHalf * 1.6} ${tipHalf * 0.9} ${-tipHalf * 1.6} ${tipHalf} 0.1Q${tipHalf * 3} 0.15 ${tipHalf * 9} 1.4`} fill="none" stroke={membrane} {...line(1)} />
    </g>}
    <path d={glassD} fill={glass} fillOpacity={0.14} stroke={glass} {...line(0.9)} />
    <path d={boreD} fill={fluid} stroke="none" />
    <path d={`${poly(inner)}M${(-inner[0][0]).toFixed(2)} ${inner[0][1]}${poly(mirror(inner)).replace(/^M[^L]*/, '')}`} fill="none" stroke={glass} strokeOpacity={0.55} {...line(0.6)} />
    <path d={`M${(-wTop).toFixed(2)} ${boreTop.toFixed(2)}L${wTop.toFixed(2)} ${boreTop.toFixed(2)}`} fill="none" stroke={glass} strokeOpacity={0.6} {...line(0.7)} />
    {wire && <g>
      <path d={`M0.4 ${-length - 6}L0.4 ${wireEnd + 6}`} fill="none" stroke={wireColour} {...line(1.1)} />
      <path d={`M0.4 ${wireEnd + 6}L0.4 ${wireEnd}`} fill="none" stroke={tone.faint} {...line(1.5)} />
    </g>}
  </g>;
}

/* ------------------------------------------------------------------ microwire and tetrode */

/** Landmarks: tip, bare (where the insulation ends; for a tetrode, the cut face), top; for a
 *  tetrode also wire0 … wire3, the four exposed ends. */
export function microwirePoint(name, at, { length = 80, bare = 7, tetrode = false, width = 3.4 } = {}) {
  const local = {
    tip: [0, 0], bare: [0, tetrode ? 0 : -bare], top: [0, -length],
    ...(tetrode ? Object.fromEntries([-1.5, -0.5, 0.5, 1.5].map((u, i) => [`wire${i}`, [u * width * 0.18, 0]])) : {}),
  }[name];
  return place(local, at);
}

export function Microwire({ at, length = 80, bare = 7, width = 3.4, tetrode = false, metal = tone.pale, insulation = tone.white, stroke = tone.outline, activeColour, active = -1 }) {
  if (tetrode) return <Tetrode at={at} length={length} width={width} metal={metal} insulation={insulation} stroke={stroke} active={active} activeColour={activeColour} />;
  const R = width / 2, core = R * 0.55;
  const ins = [[0, -length], [0, -bare - 2.6], [0, -bare]];
  return <g transform={transform(at)}>
    {/* bare, etched metal: a long cone to a fine point */}
    <path d={`M${-core} ${-bare - 1}L${-core * 0.9} ${-bare}C${-core * 0.7} ${-bare * 0.55} ${-core * 0.25} ${-bare * 0.2} 0 0C${core * 0.25} ${-bare * 0.2} ${core * 0.7} ${-bare * 0.55} ${core * 0.9} ${-bare}L${core} ${-bare - 1}Z`} fill={metal} stroke={stroke} {...line(0.7)} />
    {/* insulation, thinning where it stops */}
    <path d={tube(ins, [R, R, core * 1.15], [R, R, core * 1.15], { capEnd: false })} fill={insulation} stroke={stroke} {...line(0.9)} />
    <path d={`M0 ${-length}L0 ${-bare - 1.6}`} fill="none" stroke={tone.faint} strokeOpacity={0.8} {...line(0.6)} />
  </g>;
}

/** Four insulated wires twisted together.  Each strand is cut into short pieces, drawn from the back
 *  of the bundle to the front, so the strands pass in front of and behind one another; a piece is
 *  filled without an outline and only its two sides are stroked, so the cuts do not show. */
function Tetrode({ at, length, width, metal, insulation, stroke, active, activeColour }) {
  const r = width * 0.21, twist = r * 1.41, pitch = width * 4, step = pitch / 20, pieces = [];
  const centre = (k, y) => { const a = 2 * Math.PI * y / pitch + k * Math.PI / 2; return { x: twist * Math.sin(a), z: Math.cos(a), dx: twist * Math.cos(a) * 2 * Math.PI / pitch }; };
  const f = v => v.toFixed(2);
  for (let k = 0; k < 4; k += 1) {
    for (let y = 0; y < length - 1e-6; y += step) {
      const y1 = Math.min(length, y + step), ys = [y, (y + y1) / 2, y1].map(v => v);
      const side = ys.map(v => { const c = centre(k, v), n = Math.hypot(1, c.dx); return { x: c.x, y: -v, nx: 1 / n, ny: c.dx / n }; });
      const L = side.map(q => [q.x - q.nx * r, q.y - q.ny * r]), R = side.map(q => [q.x + q.nx * r, q.y + q.ny * r]);
      // overlap a little with the next piece so no hairline gap shows between fills
      const ext = ([a, b], [c, d]) => [c + (c - a) * 0.08, d + (d - b) * 0.08];
      const L2 = [...L.slice(0, 2), ext(L[1], L[2])], R2 = [...R.slice(0, 2), ext(R[1], R[2])];
      pieces.push({ k, y, z: centre(k, (y + y1) / 2).z, fillD: `M${L2.map(p => p.map(f).join(' ')).join('L')}L${R2.slice().reverse().map(p => p.map(f).join(' ')).join('L')}Z`, edgeD: `M${L.map(p => p.map(f).join(' ')).join('L')}M${R.map(p => p.map(f).join(' ')).join('L')}`, hiD: `M${side.map(q => [q.x - q.nx * r * 0.4, q.y - q.ny * r * 0.4].map(f).join(' ')).join('L')}` });
    }
  }
  pieces.sort((a, b) => a.z - b.z);
  const shade = z => (z > 0.35 ? insulation : z > -0.35 ? tone.grey : tone.bone);
  const ends = [0, 1, 2, 3].map(k => ({ k, ...centre(k, 0) })).sort((a, b) => a.z - b.z);
  return <g transform={transform(at)}>
    {pieces.map((q, i) => <g key={i}>
      <path d={q.fillD} fill={shade(q.z)} stroke="none" />
      <path d={q.edgeD} fill="none" stroke={stroke} {...line(0.7)} />
      {q.z > 0.55 && <path d={q.hiD} fill="none" stroke={tone.outline} strokeOpacity={0.5} {...line(0.6)} />}
    </g>)}
    {/* the cut face, seen edge-on: each wire's metal core shows at the end */}
    {ends.map(({ k, x }) => <path key={k} d={`M${f(x - r * 0.5)} 0L${f(x + r * 0.5)} 0L${f(x + r * 0.5)} ${f(-r * 0.35)}L${f(x - r * 0.5)} ${f(-r * 0.35)}Z`} fill={k === active && activeColour ? activeColour : metal} stroke="none" />)}
  </g>;
}

/** The four exposed metal ends of a tetrode, seen end-on (the cut face): a 2 × 2 cluster.
 *  Centre at (0, 0); `width` the bundle's width, as for Microwire. */
export function TetrodeFace({ at, width = 3.4, metal = tone.pale, insulation = tone.white, stroke = tone.outline, active = -1, activeColour }) {
  const r = width * 0.26, d = r * 1.02;
  return <g transform={transform(at)}>
    {[[-d, -d], [d, -d], [d, d], [-d, d]].map(([x, y], i) => <g key={i}>
      <path d={ring(x, y, r)} fill={insulation} stroke={stroke} {...line(0.7)} />
      <path d={ring(x, y, r * 0.55)} fill={i === active && activeColour ? activeColour : metal} stroke="none" />
    </g>)}
  </g>;
}
