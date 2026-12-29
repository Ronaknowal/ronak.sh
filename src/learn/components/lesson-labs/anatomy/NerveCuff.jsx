import { ellipse, place, sample, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A peripheral nerve and the electrodes put on it.  One unit is about 0.2 mm.
 *  PeripheralNerve  a nerve along the curve through `points` (default a straight run of `length`
 *                   units, default 80, from (0, 0) to the right), radius `r` (default 5): the
 *                   epineurium outside, `fascicles` bundles (default 3) running inside it, each
 *                   with faint wavy fibres (the bands of Fontana), and a small vessel on its
 *                   surface.  `cut` 'end' (or 'start', 'both') ends it in a transverse cut that
 *                   shows the fascicles end-on, each in its perineurium and packed with fibres.
 *  NerveCuff        a cuff electrode closed round a nerve of radius `r`, centred at (0, 0) with
 *                   the nerve along x: a silicone tube `length` long (default 18), seen through,
 *                   with `contacts` ring contacts (default 3, platinum bands lining its inside) and
 *                   a lead cable leaving its top.  Draw the nerve first; the cuff goes over it.
 *  HookElectrode    two fine hooked wires `spacing` apart (default 10) that come down behind a
 *                   nerve of radius `r` centred at (0, 0) and curl under it, the nerve resting in
 *                   the hooks (the classic stimulating or recording pair).  `layer` 'back' draws the
 *                   wires behind the nerve, 'front' the hooks seen below it; draw back, nerve,
 *                   front.  'both' (default) draws all of it.  `size` sets the hook's depth.
 * Landmarks: nervePoint ('at' fraction `t` along the axis, 'top' the upper surface there,
 * 'bottom', 'end' the centre of the cut end), cuffPoint ('contact' with { index }: the top of
 * that ring, 'lead' the end of the cable, 'end' the right rim), hookPoint ('hook' with { index }:
 * the bottom of that hook, 'top' with { index }: the wire's upper end).
 * Scale: a human median nerve is about 4 mm across with tens of fascicles; drawn with three.  The
 * cuff wall and contacts are drawn thicker than they are. */

const f = v => v.toFixed(2);
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/* ------------------------------------------------------------------ nerve */

const framesOf = points => {
  const s = sample(points, 14), n = s.length;
  return s.map((p, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { p, t: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], nrm: [(b[1] - a[1]) / d, -(b[0] - a[0]) / d] };
  });
};

export function nervePoint(name, at, { points, length = 80, r = 5, t = 0.5 } = {}) {
  const pts = points ?? [[0, 0], [length, 0]], F = framesOf(pts), q = F[Math.min(F.length - 1, Math.max(0, Math.round(t * (F.length - 1))))];
  const local = {
    at: q.p, top: [q.p[0] + q.nrm[0] * r, q.p[1] + q.nrm[1] * r], bottom: [q.p[0] - q.nrm[0] * r, q.p[1] - q.nrm[1] * r], end: F[F.length - 1].p,
  }[name] ?? q.p;
  return place([local[0], local[1]], at);
}

/** The transverse cut: an ellipse (seen a little from the side) with the fascicles end-on. */
function CutEnd({ p, t, r, fascicles, stroke }) {
  const ang = Math.atan2(t[1], t[0]) * 180 / Math.PI, k = 0.42;
  const fs = Array.from({ length: fascicles }, (_, i) => { const a = (i * 360 / fascicles + 30) * Math.PI / 180, d = fascicles > 1 ? r * 0.42 : 0; return [d * Math.cos(a) * k, d * Math.sin(a), fascicles > 1 ? r * 0.38 : r * 0.6]; });
  return <g transform={`translate(${f(p[0])} ${f(p[1])}) rotate(${f(ang)})`}>
    <path d={smooth(ellipse(0, 0, r * k, r, 0, 360, 28), true)} fill={tone.tissue} stroke={stroke} {...line(0.9)} />
    {fs.map(([x, y, fr], i) => <g key={i}>
      <path d={smooth(ellipse(x, y, fr * k, fr, 0, 360, 20), true)} fill={tone.white} stroke={stroke} {...line(0.7)} />
      {[[-0.35, -0.4], [0.3, -0.45], [0, 0.05], [-0.35, 0.45], [0.32, 0.42]].map(([u, v], j) => <path key={j} d={ring(x + u * fr * k, y + v * fr, Math.max(0.18, fr * 0.13))} fill="none" stroke={tone.faint} {...line(0.4)} />)}
    </g>)}
  </g>;
}

export function PeripheralNerve({ at, points, length = 80, r = 5, fascicles = 3, cut = 'none', vessel = true, fill = tone.tissue, stroke = tone.outline }) {
  const pts = points ?? [[0, 0], [length, 0]], F = framesOf(pts), n = F.length;
  const off = (o, from = 0, to = n) => F.slice(from, to).map(({ p, nrm }) => [p[0] + nrm[0] * o, p[1] + nrm[1] * o]);
  const bandW = r * 1.7 / fascicles, offsets = Array.from({ length: fascicles }, (_, i) => -r * 0.85 + bandW * (i + 0.5));
  const bands = offsets.map(o => { const c = off(o), w = c.map(() => bandW * 0.42); return tube(c, w, w, { capEnd: false, per: 1 }); });
  // wavy fibres: a faint sine riding along each band
  const waves = offsets.map((o, b) => smooth(F.map(({ p, nrm }, i) => { const w = o + Math.sin(i * 0.55 + b) * bandW * 0.18; return [p[0] + nrm[0] * w, p[1] + nrm[1] * w]; })));
  const vesselD = vessel ? smooth(F.map(({ p, nrm }, i) => { const w = r * 0.55 + Math.sin(i * 0.18) * r * 0.2; return [p[0] + nrm[0] * w, p[1] + nrm[1] * w]; })) : '';
  return <g transform={transform(at)}>
    <path d={tube(pts, pts.map(() => r), pts.map(() => r), { capEnd: false })} fill={fill} stroke={stroke} {...line(1)} />
    {bands.map((d, i) => <path key={`b${i}`} d={d} fill={tone.white} fillOpacity={0.45} stroke={tone.faint} strokeOpacity={0.7} {...line(0.5)} />)}
    <path d={waves.join('')} fill="none" stroke={tone.dim} {...line(0.5)} />
    {vessel && <path d={vesselD} fill="none" stroke={tone.muscleLine} strokeOpacity={0.6} {...line(0.6)} />}
    {(cut === 'end' || cut === 'both') && <CutEnd p={F[n - 1].p} t={F[n - 1].t} r={r} fascicles={fascicles} stroke={stroke} />}
    {(cut === 'start' || cut === 'both') && <CutEnd p={F[0].p} t={F[0].t.map(v => -v)} r={r} fascicles={fascicles} stroke={stroke} />}
  </g>;
}

/* ------------------------------------------------------------------ cuff */

const cuffGeom = ({ r, length, contacts }) => {
  const rc = r + 1.8, xs = Array.from({ length: contacts }, (_, i) => (contacts === 1 ? 0 : -length * 0.3 + length * 0.6 * i / (contacts - 1)));
  return { rc, xs };
};

export function cuffPoint(name, at, { r = 5, length = 18, contacts = 3, index = 0, lead = 14 } = {}) {
  const { rc, xs } = cuffGeom({ r, length, contacts });
  const local = { contact: [xs[Math.min(index, xs.length - 1)], -rc + 0.4], lead: [lead * 0.35, -rc - lead], end: [length / 2, 0], top: [0, -rc] }[name];
  return place(local, at);
}

export function NerveCuff({ at, r = 5, length = 18, contacts = 3, lead = 14, contactColour = tone.pale, silicone = tone.pale, stroke = tone.outline }) {
  const { rc, xs } = cuffGeom({ r, length, contacts }), x0 = -length / 2, x1 = length / 2, k = 0.36;
  const rim = x => smooth(ellipse(x, 0, rc * k, rc, 0, 360, 28), true);
  const front = x => smooth(ellipse(x, 0, (rc - 0.5) * k, rc - 0.5, -90, 90, 16));   // the half of a ring facing us
  return <g transform={transform(at)}>
    {/* the lead: a flat cable of fine wires leaving the cuff's top */}
    <path d={tube([[0, -rc], [lead * 0.05, -rc - lead * 0.5], [lead * 0.35, -rc - lead]], [1.6, 1.4, 1.3], [1.6, 1.4, 1.3], { capEnd: false })} fill={tone.white} stroke={stroke} {...line(0.8)} />
    {/* the silicone tube, seen through */}
    <path d={`M${f(x0)} ${f(-rc)}L${f(x1)} ${f(-rc)}A${f(rc * k)} ${f(rc)} 0 0 1 ${f(x1)} ${f(rc)}L${f(x0)} ${f(rc)}A${f(rc * k)} ${f(rc)} 0 0 1 ${f(x0)} ${f(-rc)}Z`} fill={silicone} fillOpacity={0.12} stroke={silicone} strokeOpacity={0.8} {...line(0.9)} />
    {/* ring contacts: bands round the inside, their near halves bright */}
    {xs.map((x, i) => <g key={i}>
      <path d={front(x)} fill="none" stroke={contactColour} {...line(2.2)} />
    </g>)}
    <path d={rim(x0)} fill="none" stroke={silicone} strokeOpacity={0.8} {...line(0.8)} />
    <path d={rim(x1)} fill={silicone} fillOpacity={0.08} stroke={silicone} strokeOpacity={0.8} {...line(0.8)} />
    {/* the slit along the top where the cuff was opened to put it on */}
    <path d={`M${f(x0 + 0.6)} ${f(-rc + 0.7)}L${f(x1 - 0.6)} ${f(-rc + 0.7)}`} fill="none" stroke={silicone} strokeOpacity={0.5} strokeDasharray="1.2 1" {...line(0.6)} />
  </g>;
}

/* ------------------------------------------------------------------ hooks */

export function hookPoint(name, at, { r = 5, spacing = 10, height = 26, index = 0, size } = {}) {
  const x = (index ? 1 : -1) * spacing / 2, h = size ?? Math.max(2.4, r * 0.55);
  return place(name === 'top' ? [x, -height] : [x + 0.35 * h, r + h], at);
}

export function HookElectrode({ at, r = 5, spacing = 10, height = 26, size, layer = 'both', metal = tone.pale, insulation = tone.white, stroke = tone.outline, colour }) {
  const xs = [-spacing / 2, spacing / 2];
  const back = xs.map(x => `M${f(x)} ${f(-height)}L${f(x)} ${f(r + 0.6)}`).join('');
  const ins = xs.map(x => tube([[x, -height], [x, -r - 6]], [0.9, 0.9], [0.9, 0.9], { capEnd: false }));
  // the hook: from behind the nerve's lower edge down round under it and up in front to a tip
  const h = size ?? Math.max(2.4, r * 0.55), hook = xs.map(x => smooth([[x, r - 0.4], [x - 0.15 * h, r + 0.5 * h], [x + 0.35 * h, r + h], [x + 0.95 * h, r + 0.55 * h], [x + 1.05 * h, r - 0.5]]));
  return <g transform={transform(at)}>
    {(layer === 'back' || layer === 'both') && <g>
      <path d={back} fill="none" stroke={colour ?? metal} {...line(1.1)} />
      {ins.map((d, i) => <path key={i} d={d} fill={insulation} stroke={stroke} {...line(0.7)} />)}
    </g>}
    {(layer === 'front' || layer === 'both') && <path d={hook.join('')} fill="none" stroke={colour ?? metal} {...line(1.1)} />}
  </g>;
}
