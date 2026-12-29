import { useId } from 'react';
import { place, sample, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* The hippocampus in transverse section (a slice cut across its long axis), as a textbook draws the
 * trisynaptic circuit.  Frame: y down, about 136 units across (x -47 … 89) and 112 tall (y -30 … 82).
 * Placed with `at` = { x, y, scale, flip, rotate }; landmarks from hippocampusPoint.
 * Ammon's horn is a C: its pyramidal cell layer runs from the subiculum at the right (44, 34), up and
 * over the top as CA1, round the left side as CA2 and CA3, and ends inside the hilus of the dentate
 * gyrus (-13, 35).  The dentate gyrus is a second, tighter C of densely packed granule cells, its open
 * side facing left so that the end of CA3 enters between its two blades; its crest points right.  The
 * hippocampal fissure runs in between CA1 and the dentate gyrus from the surface at the lower right.
 * The subiculum continues the pyramidal layer down to the entorhinal cortex, a layered cortical
 * strip running away to the lower right, with the islands of cells of its layer II under its pial
 * surface (below) and white matter above it.  A band of white matter (the alveus) covers the outer
 * face of Ammon's horn.  Props: `fill`, `stroke`, and `highlight` { ca1, ca3, dg, ec } (colours laid
 * over those cell layers).
 * Paths (hippocampusPath): the routes of the circuit's fibres, as polylines in this frame, for the
 * drawing to stroke in its own colours:
 *   perforant  entorhinal layer II → across the subiculum and the fissure → dentate molecular layer
 *   direct     entorhinal layer II → beside the perforant path, past the dentate gyrus → the outer
 *              (distal) dendritic layer of CA3, stratum lacunosum-moleculare
 *   mossy      dentate granule cells → through the hilus → along CA3's inner face (stratum lucidum)
 *   recurrent  a CA3 cell's axon looping out and back onto CA3 (recurrent collaterals)
 *   schaffer   CA3 → inside the C → CA1's dendrites (stratum radiatum): the Schaffer collaterals
 *   output     CA1 → subiculum → deep layers of the entorhinal cortex
 * Scale: schematic, not to scale; the layers and fields are in their true order and arrangement for a
 * rodent's dorsal hippocampus, with the cells far larger and fewer than they are. */

const CA = [[44, 34], [46, 16], [38, -2], [22, -15], [2, -21], [-18, -18], [-32, -7], [-38, 9], [-35, 24], [-25, 33], [-13, 35]];
const SUB = [[44, 34], [46, 46], [50, 56]];
const EC = [[50, 56], [56, 66], [67, 72], [82, 73]];
const DG = [[-24, 18], [-6, 12], [12, 16], [22, 30], [16, 46], [-2, 52], [-22, 49]];
const OUTLINE = [[2, -30], [26, -24], [45, -9], [54, 14], [54, 34], [55, 48], [62, 58], [72, 64], [86, 66], [89, 74], [82, 82], [64, 82], [50, 75], [41, 63], [34, 50], [29, 44], [24, 52], [14, 58], [-4, 62], [-26, 58], [-37, 46], [-45, 28], [-47, 9], [-40, -12], [-22, -27]];
const FISSURE = [[31, 46], [32, 30], [25, 10], [8, 3], [-12, 3], [-22, 8]];
const ALVEUS = [[53, 30], [53, 14], [44, -6], [25, -21], [2, -27], [-21, -24], [-37, -11], [-44, 9], [-41, 27]];

const PATHS = {
  perforant: [[54, 70], [42, 52], [34, 34], [24, 12], [6, 8]],
  direct: [[51, 67], [39, 50], [31, 33], [21, 11], [6, 4], [-10, -1], [-21, -4]],
  mossy: [[6, 22], [-6, 29], [-20, 27], [-27, 16], [-31, 2]],
  recurrent: [[-37, 9], [-44, 3], [-44, -9], [-35, -12]],
  schaffer: [[-34, 6], [-27, -5], [-14, -10], [2, -12], [22, -7], [34, 5]],
  output: [[47, 4], [50, 20], [50, 38], [56, 52], [66, 60], [78, 64]],
};

const LOCAL = {
  ca1: [12, -19], ca2: [-22, -16], ca3: [-37, 10], hilus: [-6, 31], dg: [22, 30], dgUpper: [-6, 13], dgLower: [-4, 52],
  dgCrest: [22, 30], sub: [46, 46], ec: [68, 72], ecSurface: [58, 80], fissure: [8, 3], alveus: [2, -27],
  ca1Radiatum: [12, -8], ca3Lucidum: [-29, 4],
};

/** Landmarks: ca1, ca2, ca3, hilus, dg (the crest), dgUpper, dgLower (the two blades), dgCrest, sub
 *  (subiculum), ec (entorhinal cortex), ecSurface, fissure, alveus, ca1Radiatum, ca3Lucidum. */
export function hippocampusPoint(name, at) {
  return place(LOCAL[name], at);
}

/** A fibre route of the circuit (see the header), as points in the frame of the drawing that placed it. */
export function hippocampusPath(name, at) {
  return PATHS[name].map(p => place(p, at));
}

const dotsAlong = (points, every, jitter, r) => {
  const s = sample(points, 16), out = [];
  let acc = 0;
  for (let i = 1; i < s.length; i += 1) {
    acc += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    if (acc < every) continue;
    acc = 0;
    const k = out.length, dx = s[i][0] - s[i - 1][0], dy = s[i][1] - s[i - 1][1], n = Math.hypot(dx, dy) || 1;
    const off = ((k * 7) % 5 - 2) / 2 * jitter;
    out.push([s[i][0] - dy / n * off, s[i][1] + dx / n * off, r]);
  }
  return out;
};
const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/** `highlight`: { ca1, ca3, dg, ec } fills for the named cell layers (others quiet). */
export function Hippocampus({ at, fill = tone.tissue, stroke = tone.outline, highlight = {} }) {
  const clip = useId().replace(/:/g, '');
  // one continuous pyramidal layer: subiculum (widest), CA1 over the top, CA3 thinning to its end in the hilus
  const PYR = [...SUB.slice().reverse(), ...CA.slice(1)], half = i => (i < 2 ? 4.8 - i * 0.6 : i > 9 ? 2.6 : 3.4);
  const caBand = tube(PYR, PYR.map((_, i) => half(i)), PYR.map((_, i) => half(i)), { capEnd: true, capStart: false });
  const dgBand = tube(DG, DG.map(() => 2.4), DG.map(() => 2.4), { capEnd: true, capStart: true });
  const ecBand = tube(EC, [5, 6, 6, 5.4], [5, 6, 6, 5.4], { capEnd: false });
  const pyr = [...dotsAlong(CA, 2.4, 1.6, 0.75), ...dotsAlong(SUB, 2.6, 2.6, 0.75)];
  const gran = dotsAlong(DG, 1.5, 1.6, 0.6);
  const ecCells = dotsAlong(EC, 2.2, 6, 0.75);
  // layer II's islands lie under the pial surface, the side facing the surface (below and left)
  const islands = [[50, 63], [55, 70.5], [62, 75.5], [70, 77.5], [78, 78]];
  // CA1 is the top of the C, CA3 the left side; the split between them (CA2) lies at index 5
  const caFill = (from, to, colour) => {
    if (!colour) return null;
    const pts = PYR.slice(from + 2, to + 2), w = pts.map((_, i) => half(from + 2 + i));
    return <path d={tube(pts, w, w, { capEnd: to >= CA.length })} fill={colour} fillOpacity={0.35} stroke="none" />;
  };
  return <g transform={transform(at)}>
    <defs><clipPath id={clip}><path d={smooth(OUTLINE, true, 0.9)} /></clipPath></defs>
    {/* the slice: tissue, the alveus over Ammon's horn, the fissure */}
    <path d={smooth(OUTLINE, true, 0.9)} fill={fill} stroke={stroke} {...line(1)} />
    <g clipPath={`url(#${clip})`}>
      <path d={tube(ALVEUS, ALVEUS.map(() => 2.4))} fill={tone.white} stroke="none" />
      {/* the entorhinal cortex's white matter, under its deep layers */}
      <path d={tube([[50, 40], [56, 54], [68, 62], [90, 64]], [3, 3, 3, 3])} fill={tone.white} fillOpacity={0.7} stroke="none" />
    </g>
    <path d={smooth(FISSURE, false)} fill="none" stroke={tone.faint} strokeDasharray="1.6 1.4" {...line(0.8)} />
    {/* cell layers: pyramidal (Ammon's horn and subiculum), granule (dentate gyrus), entorhinal */}
    <path d={ecBand} fill={tone.grey} stroke="none" />
    <path d={caBand} fill={tone.grey} stroke={tone.faint} {...line(0.7)} />
    {caFill(0, 6, highlight.ca1)}
    {caFill(5, CA.length, highlight.ca3)}
    <path d={dgBand} fill={tone.white} stroke={tone.faint} {...line(0.7)} />
    {highlight.dg && <path d={dgBand} fill={highlight.dg} fillOpacity={0.35} stroke="none" />}
    {highlight.ec && <path d={ecBand} fill={highlight.ec} fillOpacity={0.3} stroke="none" />}
    <path d={pyr.map(([x, y, r]) => ring(x, y, r)).join('')} fill={tone.faint} stroke="none" />
    <path d={gran.map(([x, y, r]) => ring(x, y, r)).join('')} fill={tone.outline} stroke="none" />
    <path d={ecCells.map(([x, y, r]) => ring(x, y, r)).join('')} fill={tone.dim} stroke="none" />
    <path d={islands.map(([x, y]) => ring(x, y, 1.5)).join('')} fill={tone.faint} stroke="none" />
  </g>;
}
