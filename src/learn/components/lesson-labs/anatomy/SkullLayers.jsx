import { useId } from 'react';
import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* The coverings of the brain cut straight down, as in a textbook section through the top of the
 * head, and a percutaneous connector (pedestal) fixed to the skull.
 *  SkullLayers  frame: the section runs from x = 0 to x = `width`; y = 0 is the outer surface of
 *               the scalp and depth grows downwards (+y).  From the top: the scalp (`scalp` units
 *               thick, with hair follicles), the skull (`skull`: a dense outer table, the spongy
 *               diploë with its marrow spaces, a dense inner table), the dura mater (`dura`, tough
 *               and fibrous, fixed to the inner table), the arachnoid (a thin membrane under the
 *               dura) over the subarachnoid space filled with cerebrospinal fluid (`csf`), crossed
 *               by fine trabeculae, then the pia, which follows the cortex down into its sulci.  The
 *               cortex (`cortex` units of grey matter) has a gyral surface: `sulci` lists the
 *               sulci as fractions of the width (default two); `white` adds a band of white matter
 *               under the grey (0 = none).  Small vessels run on the pia and in the sulci.
 *               `holes` = [{ x, w, layers }] cuts a gap `w` wide at x through the named layers
 *               ('scalp', 'skull', 'dura'; default all three), for a device that passes through.
 *               `fills` = { scalp, skull, dura, csf, cortex } overrides a layer's fill; `tint` =
 *               { layer: colour } washes a layer with a colour (for a highlighted layer); `clear` lists
 *               boxes [x0, y0, x1, y1] in this frame kept free of texture (cells, marrow, hairs), so that a
 *               label or marker placed on the section sits on plain tissue.
 *  Pedestal     a percutaneous connector, as used for chronic arrays: a flange sitting on the
 *               skull, fixed with bone screws, and a round body rising through the scalp to a
 *               connector face.  Frame: the centre of the flange's underside, on the skull surface,
 *               at (0, 0); the body rises along −y to `height` (default 26) above the bone.
 * Landmarks: skullLayers(opts) gives the depth of every boundary ({ scalpTop, skullTop, diploeTop,
 * diploeBottom, duraTop, arachnoid, piaTop, cortexBottom, whiteBottom }); skullPoint(name, at,
 * { x, ...opts }) gives a point at horizontal position x (default the middle): 'scalp', 'skull',
 * 'diploe', 'dura', 'arachnoid', 'csf' (the middle of each), 'skullTop', 'duraTop', 'surface' (the
 * cortex surface at x, which dips at a sulcus), 'cortex' (the middle of the grey at x), 'white'.
 * pedestalPoint('base' | 'top' | 'flange' (its outer edge, right) | 'screw' (the right screw's tip)
 * | 'neck' (where the body leaves the flange), at, { height }).
 * Proportions: an adult's scalp is about 5 mm thick, the skull about 6–7 mm, the dura about 1 mm,
 * the subarachnoid space a few mm and the cortex 2.5–3 mm; the defaults keep that order but draw
 * the thin layers (dura, arachnoid, CSF) thicker than they are.  Not to scale. */

const f = v => v.toFixed(2);
/** Texture drawn in short paths of a few dozen marks each, so that tools walking an outline stay fast. */
const chunks = (list, n = 24) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n).join(''));
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;
/** A small deterministic generator in [0, 1). */
const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

const DEF = { width: 200, scalp: 12, skull: 16, dura: 3.2, csf: 6, cortex: 46, white: 0, sulci: [0.3, 0.72], sulcusDepth: 0.55 };

/** Depths of the boundaries (y), for the options of SkullLayers. */
export function skullLayers(opts = {}) {
  const o = { ...DEF, ...opts };
  const skullTop = o.scalp, duraTop = skullTop + o.skull, arachnoid = duraTop + o.dura, piaTop = arachnoid + o.csf;
  return {
    scalpTop: 0, skullTop, diploeTop: skullTop + o.skull * 0.28, diploeBottom: duraTop - o.skull * 0.24, duraTop, arachnoid, piaTop,
    cortexBottom: piaTop + o.cortex, whiteBottom: piaTop + o.cortex + o.white,
  };
}

/** The cortex surface at x: the crown of the gyri at piaTop, dipping into each sulcus. */
function surfaceAt(x, o, Y) {
  let dip = 0;
  o.sulci.forEach(s => {
    const c = s * o.width, half = Math.max(4.2, o.width * 0.032), d = Math.abs(x - c);
    // a narrow cleft with a rounded floor, opening into a rounded mouth between two crowns
    dip = Math.max(dip, o.cortex * o.sulcusDepth * Math.exp(-((d / half) ** 4)) + 2.2 * Math.exp(-((d / (half * 2.6)) ** 2)));
  });
  // a gentle swell of the crowns between sulci
  return Y.piaTop + dip + 0.8 * Math.sin(x / o.width * Math.PI * 3);
}

export function skullPoint(name, at, opts = {}) {
  const o = { ...DEF, ...opts }, Y = skullLayers(o), x = opts.x ?? o.width / 2;
  const s = surfaceAt(x, o, Y);
  const y = {
    scalp: Y.skullTop / 2, skullTop: Y.skullTop, skull: (Y.skullTop + Y.duraTop) / 2, diploe: (Y.diploeTop + Y.diploeBottom) / 2,
    duraTop: Y.duraTop, dura: (Y.duraTop + Y.arachnoid) / 2, arachnoid: Y.arachnoid + 0.5, csf: (Y.arachnoid + Y.piaTop) / 2,
    surface: s, pia: s, cortex: (s + Y.cortexBottom) / 2 + 0, white: Y.cortexBottom + o.white / 2,
  }[name] ?? 0;
  return place([x, y], at);
}

export function SkullLayers({ at, holes = [], fills = {}, tint = {}, tintOpacity = 0.3, seed = 5, clear = [], stroke = tone.outline, ...opts }) {
  const o = { ...DEF, ...opts }, Y = skullLayers(o), W = o.width;
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const rand = rng(seed);
  const xs = Array.from({ length: Math.ceil(W / 1.5) + 1 }, (_, i) => Math.min(W, i * 1.5));
  const surf = xs.map(x => [x, surfaceAt(x, o, Y)]);
  const surfPath = surf.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
  // the grey/white boundary: the surface pushed down by the cortex's thickness, its dips shallower
  const wmLine = xs.map(x => [x, Y.piaTop + o.cortex + (surfaceAt(x, o, Y) - Y.piaTop) * 0.45]);
  const bottom = o.white > 0 ? Y.whiteBottom : Y.cortexBottom;
  const band = (y0, y1) => `M0 ${f(y0)}H${f(W)}V${f(y1)}H0Z`;
  const holeOf = layer => holes.filter(h => !h.layers || h.layers.includes(layer));
  // a layer's area with its holes cut out (even-odd)
  const cut = (y0, y1, layer) => band(y0, y1) + holeOf(layer).map(h => `M${f(h.x - h.w / 2)} ${f(y0 - 0.01)}H${f(h.x + h.w / 2)}V${f(y1 + 0.01)}H${f(h.x - h.w / 2)}Z`).join('');
  const inHole = (x, layer, pad = 0.8) => holeOf(layer).some(h => Math.abs(x - h.x) < h.w / 2 + pad);
  const isClear = (x, y, m = 1.5) => clear.some(([x0, y0, x1, y1]) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m);
  // textures
  const follicles = [], marrow = [], fibres = [], trabeculae = [], cells = [], vessels = [];
  for (let x = 3; x < W - 2; x += 5.5 + rand() * 3) if (!inHole(x, 'scalp', 2)) {
    const y = Y.skullTop * (0.38 + rand() * 0.3);
    if (isClear(x, y / 2, 2)) continue;
    follicles.push(`M${f(x)} ${f(y)}l${f(-1.6)} ${f(-y + 0.6)}`, ring(x + 0.25, y + 0.5, 0.7));
  }
  for (let x = 2.5; x < W - 2; x += 3.2 + rand() * 2.4) {
    if (inHole(x, 'skull', 1.6)) continue;
    const y = Y.diploeTop + 1 + rand() * (Y.diploeBottom - Y.diploeTop - 2), r = 0.6 + rand() * 0.9;
    if (!isClear(x, y)) marrow.push(ring(x, y, r));
  }
  for (let k = 1; k <= 2; k += 1) {
    const y = Y.duraTop + o.dura * k / 3;
    let d = '';
    for (let x = 0; x < W; x += 9) if (!inHole(x + 3, 'dura', 2)) d += `M${f(x + 1)} ${f(y + (k % 2 ? 0.2 : -0.2))}l6 ${k % 2 ? -0.3 : 0.3}`;
    fibres.push(d);
  }
  for (let x = 5; x < W - 3; x += 7 + rand() * 4) {
    const s = surfaceAt(x, o, Y);
    if (s - Y.arachnoid > 2) trabeculae.push(smooth([[x, Y.arachnoid + 0.5], [x + 0.8, (Y.arachnoid + s) / 2], [x - 0.3, s - 0.3]]));
  }
  for (let i = 0; i < W * o.cortex / 70; i += 1) {
    const x = 2 + rand() * (W - 4), s = surfaceAt(x, o, Y), y = s + 3 + rand() * (Y.piaTop + o.cortex - s - 5);
    if (y < Y.piaTop + o.cortex + (s - Y.piaTop) * 0.45 - 1.5 && !isClear(x, y)) cells.push(ring(x, y, 0.45 + rand() * 0.35));
  }
  // vessels: cut across, lying on the pia at the mouth of each sulcus and on the crowns
  o.sulci.forEach(sx => vessels.push([sx * W, Y.piaTop + 0.4, 1.5]));
  [0.12, 0.5, 0.9].forEach(t => vessels.push([t * W, surfaceAt(t * W, o, Y) - 1.1, 1]));
  const fill = { scalp: tone.skin, skull: tone.tract, dura: tone.white, csf: tone.fluid, cortex: tone.grey, white: tone.white, ...fills };
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.6) };
  const T = (layer, y0, y1) => tint[layer] && <path d={cut(y0, y1, layer)} fill={tint[layer]} fillOpacity={tintOpacity} fillRule="evenodd" stroke="none" />;
  const cortexArea = `${surfPath}L${f(W)} ${f(bottom)}L0 ${f(bottom)}Z`;
  return <g transform={transform(at)}>
    <clipPath id={`skl-${uid}`}><path d={band(-1, bottom + 1)} /></clipPath>
    <g clipPath={`url(#skl-${uid})`}>
      {/* CSF fills everything between the arachnoid and the cortex */}
      <path d={band(Y.arachnoid, bottom)} fill={fill.csf} stroke="none" />
      {chunks(trabeculae).map((d, i) => <path key={`t${i}`} d={d} fill="none" stroke={tone.dim} {...line(0.5)} />)}
      {/* the cortex with its gyri, the white matter beneath */}
      <path d={cortexArea} fill={fill.cortex} stroke="none" />
      {tint.cortex && <path d={cortexArea} fill={tint.cortex} fillOpacity={tintOpacity} stroke="none" />}
      {o.white > 0 && <path d={`${wmLine.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('')}L${f(W)} ${f(bottom)}L0 ${f(bottom)}Z`} fill={fill.white} stroke="none" />}
      {o.white > 0 && <path d={wmLine.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('')} {...thin} />}
      {chunks(cells).map((d, i) => <path key={`c${i}`} d={d} fill={tone.dim} stroke="none" />)}
      {/* the pia on the surface, and its vessels */}
      <path d={surfPath} fill="none" stroke={stroke} {...line(0.9)} />
      <path d={vessels.map(([x, y, r]) => ring(x, y, r)).join('')} fill={tone.fluid} stroke={tone.faint} {...line(0.6)} />
      {/* the arachnoid: a thin membrane under the dura */}
      <path d={cut(Y.arachnoid, Y.arachnoid + 0.7, 'dura')} fill={tone.tract} fillRule="evenodd" stroke="none" />
      {/* dura, skull and scalp, with their holes */}
      <path d={cut(Y.duraTop, Y.arachnoid, 'dura')} fill={fill.dura} fillRule="evenodd" stroke="none" />
      {T('dura', Y.duraTop, Y.arachnoid)}
      <path d={fibres.join('')} fill="none" stroke={tone.faint} strokeOpacity={0.8} {...line(0.5)} />
      <path d={cut(Y.skullTop, Y.duraTop, 'skull')} fill={fill.skull} fillRule="evenodd" stroke="none" />
      <path d={cut(Y.diploeTop, Y.diploeBottom, 'skull')} fill={tone.bone} fillRule="evenodd" stroke="none" />
      {chunks(marrow).map((d, i) => <path key={`m${i}`} d={d} fill={tone.fat} stroke={tone.boneLine} strokeOpacity={0.7} {...line(0.5)} />)}
      {T('skull', Y.skullTop, Y.duraTop)}
      <path d={cut(0, Y.skullTop, 'scalp')} fill={fill.scalp} fillRule="evenodd" stroke="none" />
      {T('scalp', 0, Y.skullTop)}
      {chunks(follicles).map((d, i) => <path key={`h${i}`} d={d} {...thin} />)}
      {/* boundaries, broken at the holes */}
      {[[0, 'scalp', 1.1], [Y.skullTop, 'skull', 0.9], [Y.diploeTop, 'skull', 0.6], [Y.diploeBottom, 'skull', 0.6], [Y.duraTop, 'skull', 0.9], [Y.arachnoid, 'dura', 0.8]].map(([y, layer, wd], i) => {
        const gaps = holeOf(layer).map(h => [h.x - h.w / 2, h.x + h.w / 2]).sort((a, b) => a[0] - b[0]);
        let d = '', x0 = 0;
        gaps.forEach(([a, b]) => { if (a > x0) d += `M${f(x0)} ${f(y)}H${f(a)}`; x0 = Math.max(x0, b); });
        if (x0 < W) d += `M${f(x0)} ${f(y)}H${f(W)}`;
        return <path key={i} d={d} fill="none" stroke={i === 2 || i === 3 ? tone.dim : i === 1 || i === 4 ? tone.boneLine : stroke} {...line(wd)} />;
      })}
      {/* the walls of each hole */}
      {holes.map((h, i) => {
        const ls = h.layers ?? ['scalp', 'skull', 'dura'], y0 = ls.includes('scalp') ? 0 : ls.includes('skull') ? Y.skullTop : Y.duraTop;
        const y1 = ls.includes('dura') ? Y.arachnoid : ls.includes('skull') ? Y.duraTop : Y.skullTop;
        return <path key={i} d={`M${f(h.x - h.w / 2)} ${f(y0)}V${f(y1)}M${f(h.x + h.w / 2)} ${f(y0)}V${f(y1)}`} fill="none" stroke={tone.faint} {...line(0.7)} />;
      })}
    </g>
    {/* the cut sides */}
    <path d={`M0 0V${f(bottom)}M${f(W)} 0V${f(bottom)}`} fill="none" stroke={tone.dim} {...line(0.6)} />
  </g>;
}

/* ------------------------------------------------------------------ the pedestal */

export function pedestalPoint(name, at, { height = 26 } = {}) {
  const local = { base: [0, 0], top: [0, -height], flange: [13, -1], screw: [10.5, 7], neck: [0, -3] }[name] ?? [0, 0];
  return place(local, at);
}

export function Pedestal({ at, height = 26, screws = true, metal = tone.tract, stroke = tone.pale, highlight }) {
  const h = height;
  return <g transform={transform(at)}>
    {screws && [-10.5, 10.5].map(x => <g key={x}>
      <path d={`M${x - 1.1} -0.4V5.6L${x} 7.2L${x + 1.1} 5.6V-0.4Z`} fill={metal} stroke={stroke} {...line(0.6)} />
      <path d={[1.2, 2.6, 4, 5.3].map(y => `M${f(x - 1.4)} ${y}l2.8 -0.7`).join('')} fill="none" stroke={tone.faint} {...line(0.45)} />
      <path d={`M${x - 2} -0.2h4v-1.4h-4Z`} fill={metal} stroke={stroke} {...line(0.6)} />
    </g>)}
    {/* the flange, curved a little to follow the bone */}
    <path d="M-13 -0.2Q0 -1.2 13 -0.2L12.6 -2.4Q0 -3.6 -12.6 -2.4Z" fill={metal} stroke={stroke} {...line(0.8)} />
    {/* the body, rising through the scalp, with a thread near the top */}
    <path d={`M-4.6 -2.8L-4.6 ${-h + 6}L-6 ${-h + 4.6}L-6 ${-h + 0.8}L6 ${-h + 0.8}L6 ${-h + 4.6}L4.6 ${-h + 6}L4.6 -2.8Z`} fill={highlight ?? metal} stroke={stroke} {...line(0.8)} />
    <path d={[0, 1, 2].map(k => `M-6 ${f(-h + 1.8 + k * 1)}H6`).join('')} fill="none" stroke={tone.faint} {...line(0.45)} />
    {/* the connector face: a ring of contacts */}
    <path d={`M-5.2 ${-h + 0.8}L-4.4 ${-h - 0.6}L4.4 ${-h - 0.6}L5.2 ${-h + 0.8}Z`} fill={tone.bone} stroke={stroke} {...line(0.7)} />
    <path d={[-3, -1.5, 0, 1.5, 3].map(x => `M${x} ${f(-h - 0.6)}v-1`).join('')} fill="none" stroke={stroke} {...line(0.7)} />
  </g>;
}
