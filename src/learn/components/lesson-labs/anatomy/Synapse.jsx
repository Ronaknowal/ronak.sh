import { ellipse, place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* Two kinds of synapse, each in section, in its own frame.
 *  Synapse      a chemical synapse as an electron micrograph shows it.  The cleft is centred at
 *               (0, 0) and runs left to right; the presynaptic side is above.  An axon comes down
 *               from the top (y = -52) and swells into a bouton about 42 units wide, holding a
 *               mitochondrion and a cluster of round synaptic vesicles; three vesicles are docked
 *               on the active zone, where dense projections stand on the membrane.  The cleft is
 *               about 3 units wide.  Below it, the postsynaptic density (a dense band under the
 *               membrane) lines the head of a mushroom-shaped dendritic spine whose neck joins a
 *               dendrite running across the bottom (y 34 to 46), cut at both ends (`post: 'spine'`);
 *               with `post: 'shaft'` the bouton sits directly on the dendrite (y 1.6 to 20).
 *               Options: receptors spanning the postsynaptic membrane, release (one vesicle fused,
 *               transmitter spreading across the cleft), calcium near the active zone.
 *  GapJunction  an electrical synapse: two cell membranes (each a bilayer, drawn as two lines)
 *               running left to right a narrow gap apart, centred on (0, 0), bridged by connexons:
 *               each a pair of hemichannels, one in each membrane, meeting across the gap, with a
 *               pore through both.  Cell A above, cell B below; `width` is the length shown.
 * Scale: not to scale.  In the chemical synapse a bouton is about 1 µm across and the cleft about
 * 20 nm, so the cleft and the receptors are drawn several times too wide; in the gap junction the
 * gap (about 3 nm) and membranes (about 7 nm) are drawn at roughly their true ratio. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

const PRE = -1.6, POST = 1.6;
// the bouton: from the axon's left edge at the top, round the swelling, along the flat active zone, back up
const BOUTON = [[-2.6, -52], [-3, -44], [-8, -37], [-16, -30], [-20.5, -20], [-20.5, -9], [-17.5, -3.4], [-12, PRE], [0, PRE], [12, PRE], [17.5, -3.4], [20.5, -9], [20.5, -20], [16, -30], [8, -37], [3, -44], [2.6, -52]];
const DOCKED = [[-7, PRE - 2.6], [-1.2, PRE - 2.6], [5, PRE - 2.6]];
const POOL = [[-12.5, -7.5], [9.6, -7.2], [-15.5, -12.5], [-9.5, -12.2], [-3.8, -9], [2.2, -9.4], [14.8, -11.8], [8, -13], [-14, -18.5], [-7.6, -17.6], [-2, -14.6], [3.8, -15.2], [13.6, -18], [8.8, -19.4], [-16, -24], [2, -20.6], [-4, -21.4], [14.5, -24.5], [9, -26]];
const MITO = { c: [-6, -29.5], rx: 7.4, ry: 3.4, tilt: -16 };
const DENSE = [-10, -4.1, 2, 8];

// the spine: a dendrite across the bottom with a neck rising to a mushroom head under the cleft
const SPINE_TOP = [[-42, 34], [-12, 34], [-5.6, 33], [-2.8, 30], [-2.4, 22], [-4.4, 17.4], [-11, 14.2], [-16.6, 10], [-18, 5], [-15.5, 2.4], [-12, POST], [0, POST], [12, POST], [15.5, 2.4], [18, 5], [16.6, 10], [11, 14.2], [4.4, 17.4], [2.4, 22], [2.8, 30], [5.6, 33], [12, 34], [42, 34]];

/** Landmarks: axon (where it leaves at the top), bouton (its middle), vesicle (one in the pool),
 *  docked (the middle docked vesicle), activeZone, cleft, psd, receptor, mito, spineHead,
 *  spineNeck, dendrite (the shaft's middle). */
export function synapsePoint(name, at, { post = 'spine' } = {}) {
  const shaft = post === 'shaft';
  const local = {
    axon: [0, -52], bouton: [0, -18], vesicle: POOL[4], docked: DOCKED[1], activeZone: [0, PRE], cleft: [0, 0],
    psd: [0, POST + 1.2], receptor: [4.8, POST], mito: MITO.c, spineHead: [0, 8], spineNeck: [0, 25],
    dendrite: shaft ? [0, 11] : [0, 40],
  }[name];
  return place(local, at);
}

export function Synapse({ at, post = 'spine', vesicles = 19, receptors = true, release = false, calcium = false, mitochondrion = true, fill = tone.tissue, postFill, stroke = tone.outline, accent = tone.ink, calciumColour = tone.pale, receptorColour = tone.outline, highlight }) {
  const shaft = post === 'shaft';
  const docked = release ? [DOCKED[0], DOCKED[2]] : DOCKED;
  const pool = POOL.slice(0, Math.max(0, vesicles - 3));
  const tx = []; // transmitter: dots spreading from the fused vesicle across the cleft
  if (release) for (let i = 0; i < 14; i += 1) tx.push([-1.2 + (i % 7 - 3) * 1.6 + (i > 6 ? 0.8 : 0), i > 6 ? 0.7 : -0.6]);
  const ca = calcium ? [[-9, -3.4], [-4.2, -5.6], [1.6, -3.6], [6.6, -5], [10.6, -3.2], [-12, -5.6], [3.6, -6.6], [-1.6, -6.4]] : [];
  const topPath = smooth(SPINE_TOP.slice(0, 11), false, 0.9) + smooth(SPINE_TOP.slice(10, 13)).replace(/^M[^C]*/, '') + smooth(SPINE_TOP.slice(12), false, 0.9).replace(/^M[^C]*/, '');
  const pf = postFill ?? fill;
  return <g transform={transform(at)}>
    {/* postsynaptic side */}
    {shaft ? <g>
      <path d={`M-42 ${POST}L42 ${POST}L42 20L-42 20Z`} fill={pf} stroke="none" />
      <path d={`M-42 ${POST}L42 ${POST}M-42 20L42 20`} fill="none" stroke={stroke} {...line(1)} />
      <path d="M42 1.6a1.6 9.2 0 0 1 0 18.4M-42 1.6a1.6 9.2 0 0 0 0 18.4" fill="none" stroke={tone.faint} {...line(0.7)} />
      <path d="M-30 9.6L-22 9.4M-8 13.2L4 13M16 8.6L26 8.8" fill="none" stroke={tone.dim} {...line(0.7)} />
    </g> : <g>
      <path d={`${topPath}L42 46L-42 46Z`} fill={pf} stroke="none" />
      <path d={topPath} fill="none" stroke={stroke} {...line(1)} />
      <path d="M-42 46L42 46" fill="none" stroke={stroke} {...line(1)} />
      <path d="M42 34a1.5 6 0 0 1 0 12M-42 34a1.5 6 0 0 0 0 12" fill="none" stroke={tone.faint} {...line(0.7)} />
      {/* the spine apparatus: stacked smooth reticulum in the neck */}
      <path d="M-1.4 19.5L1.4 19.5M-1.2 23L1.2 23M-1 26.4L1 26.4" fill="none" stroke={tone.dim} {...line(0.7)} />
    </g>}
    {highlight && <path d={shaft ? `M-12 ${POST}L12 ${POST}L12 4.6L-12 4.6Z` : smooth(SPINE_TOP.slice(6, 17), true, 0.9)} fill={highlight} fillOpacity={0.25} stroke="none" />}
    {/* postsynaptic density */}
    <path d={`M-11.5 ${POST}L11.5 ${POST}Q11 ${POST + 2.6} 9 ${POST + 2.4}L-9 ${POST + 2.4}Q-11 ${POST + 2.6} -11.5 ${POST}Z`} fill={tone.faint} stroke="none" />
    {receptors && <g fill={receptorColour} stroke="none">
      {[-9.6, -5.6, -1.6, 2.4, 6.4, 9.8].map(x => <path key={x} d={`M${x - 0.7} ${POST + 1.4}L${x - 0.7} ${POST - 0.9}Q${x} ${POST - 1.6} ${x + 0.7} ${POST - 0.9}L${x + 0.7} ${POST + 1.4}Z`} />)}
    </g>}
    {/* presynaptic bouton */}
    <path d={smooth(BOUTON, false, 0.9)} fill={fill} stroke="none" />
    <path d={smooth(BOUTON, false, 0.9)} fill="none" stroke={stroke} {...line(1)} />
    {mitochondrion && <g>
      <path d={smooth(ellipse(MITO.c[0], MITO.c[1], MITO.rx, MITO.ry, 0, 360, 24, MITO.tilt), true)} fill={tone.grey} stroke={stroke} {...line(0.8)} />
      <path d={[-4.5, -2, 0.5, 3, 5.2].map((u, i) => {
        const c = Math.cos(MITO.tilt * Math.PI / 180), s = Math.sin(MITO.tilt * Math.PI / 180), h = (i % 2 ? 1.6 : 2.2);
        const x = MITO.c[0] + u * c, y = MITO.c[1] + u * s;
        return `M${(x + h * s).toFixed(2)} ${(y - h * c).toFixed(2)}L${(x - h * s * 0.2).toFixed(2)} ${(y + h * c * 0.2).toFixed(2)}`;
      }).join('')} fill="none" stroke={tone.faint} {...line(0.6)} />
    </g>}
    {/* dense projections of the active zone */}
    <path d={DENSE.map(x => `M${x - 0.9} ${PRE}L${x - 0.5} ${PRE - 1.6}L${x + 0.5} ${PRE - 1.6}L${x + 0.9} ${PRE}Z`).join('')} fill={tone.faint} stroke="none" />
    <path d={pool.map(([x, y]) => ring(x, y, 2.2)).join('')} fill={tone.fluid} stroke={stroke} {...line(0.7)} />
    <path d={docked.map(([x, y]) => ring(x, y, 2.2)).join('')} fill={tone.fluid} stroke={stroke} {...line(0.7)} />
    {release && <path d={`M-3.6 ${PRE + 0.1}C-3.4 ${PRE - 3.2} -2.4 ${PRE - 4.6} -1.2 ${PRE - 4.6}C0 ${PRE - 4.6} 1 ${PRE - 3.2} 1.2 ${PRE + 0.1}`} fill={tone.fluid} stroke={stroke} {...line(0.7)} />}
    {release && <path d={`M-2.6 ${PRE + 0.2}L0.2 ${PRE + 0.2}`} fill="none" stroke={tone.fluid} {...line(1.4)} />}
    {release && <path d={[...tx, [-1.6, -3.6], [-0.6, -2.4], [-1.8, -1.9]].map(([x, y]) => ring(x, y, 0.45)).join('')} fill={accent} stroke="none" />}
    {calcium && <path d={ca.map(([x, y]) => ring(x, y, 0.5)).join('')} fill={calciumColour} stroke="none" />}
  </g>;
}

/* ------------------------------------------------------------------ gap junction */

const MEM = 2.6, GAP = 1.1; // a membrane's thickness and the gap between the two

/** Landmarks: cellA, cellB (inside each cell), membraneA, membraneB (their faces at the junction),
 *  gap, pore (the middle connexon's channel), connexon0 … (each connexon's middle). */
export function gapJunctionPoint(name, at, { connexons = 5, spacing = 8.5 } = {}) {
  const xs = Array.from({ length: connexons }, (_, i) => (i - (connexons - 1) / 2) * spacing);
  const local = {
    cellA: [0, -12], cellB: [0, 12], membraneA: [0, -GAP / 2 - MEM], membraneB: [0, GAP / 2 + MEM], gap: [0, 0],
    pore: [xs[Math.floor(connexons / 2)], 0], ...Object.fromEntries(xs.map((x, i) => [`connexon${i}`, [x, 0]])),
  }[name];
  return place(local, at);
}

export function GapJunction({ at, width = 60, connexons = 5, spacing = 8.5, flow = false, fill = tone.tissue, stroke = tone.outline, proteinFill = tone.white, accent = tone.ink, cells = true }) {
  const w = width / 2, xs = Array.from({ length: connexons }, (_, i) => (i - (connexons - 1) / 2) * spacing);
  const a0 = -GAP / 2, a1 = a0 - MEM, b0 = GAP / 2, b1 = b0 + MEM;
  // a hemichannel: two subunits either side of the pore, standing a little proud of both faces of its membrane
  const half = (x, top, bottom) => {
    const s = Math.sign(bottom - top), p0 = top - s * 0.9;
    return [-1, 1].map(side => {
      const xi = x + side * 0.7, xo = x + side * 3.1;
      return `M${xi} ${p0}L${xi} ${bottom}L${xo} ${bottom}Q${xo + side * 0.3} ${(p0 + bottom) / 2} ${xo - side * 0.2} ${p0}Z`;
    }).join('');
  };
  const mid = Math.floor(connexons / 2);
  return <g transform={transform(at)}>
    {cells && <path d={`M${-w} ${a1}L${w} ${a1}L${w} -16L${-w} -16Z`} fill={fill} stroke="none" />}
    {cells && <path d={`M${-w} ${b1}L${w} ${b1}L${w} 16L${-w} 16Z`} fill={fill} stroke="none" />}
    {/* each membrane: two leaflets with a faint hydrophobic core between */}
    <path d={`M${-w} ${a0}L${w} ${a0}M${-w} ${a1}L${w} ${a1}M${-w} ${b0}L${w} ${b0}M${-w} ${b1}L${w} ${b1}`} fill="none" stroke={stroke} {...line(1)} />
    <path d={`M${-w} ${(a0 + a1) / 2}L${w} ${(a0 + a1) / 2}M${-w} ${(b0 + b1) / 2}L${w} ${(b0 + b1) / 2}`} fill="none" stroke={tone.dim} strokeDasharray="1 1.4" {...line(0.6)} />
    {xs.map((x, i) => <g key={i}>
      <path d={`${half(x, a1, 0)}${half(x, b1, 0)}`} fill={proteinFill} stroke={stroke} {...line(0.7)} />
      {flow && i === mid && <path d={[[x, a1 - 4], [x, a1 - 0.6], [x, 0], [x, b1 + 0.6], [x, b1 + 4]].map(([px, py]) => ring(px, py, 0.55)).join('')} fill={accent} stroke="none" />}
    </g>)}
  </g>;
}
