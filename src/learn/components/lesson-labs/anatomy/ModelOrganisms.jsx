import { useId } from 'react';
import { ellipse, place, sample, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Small model organisms of neuroscience, each seen from the side and facing LEFT (`flip` turns
 * one to face right), each about 100 units long from its front to its hind end.
 *  Fly            an adult fly (Drosophila, or a blowfly drawn the same way): the head with its
 *                 large compound eye (facets), three ocelli, an antenna with its feathery arista
 *                 and the proboscis; the thorax with bristles and the scutellum; the striped
 *                 abdomen; a wing folded over the back (`wings: 'folded'`) or raised
 *                 (`'raised'`), the haltere, and three near legs (the far legs faint).  Head front
 *                 at x = 0, body axis on y ≈ 0, the feet at y ≈ 30.  `holder` adds the rod and
 *                 wax that hold a fly still for recording, on the top of the thorax.
 *  Worm           C. elegans: a tapered, round-ended body following a gentle wave (`wave`, the
 *                 amplitude), with the pharynx (procorpus, metacorpus bulb, isthmus, terminal
 *                 bulb), the nerve ring round the isthmus, the intestine, the vulva on the ventral
 *                 side at mid-body and the pointed tail.  Head at x = 0, tail at x = 100.
 *  ZebrafishLarva a larva about 5 days old: the large eye, the otic vesicle with its otoliths,
 *                 the inflated swim bladder, what is left of the yolk, the notochord, V-shaped
 *                 muscle segments (myotomes), the pectoral fin and the clear median fin fold
 *                 round the tail.  Snout at x = 0, axis on y = 0, tail tip at x ≈ 106.
 * Landmarks: flyPoint (head, eye, antenna, arista, proboscis, ocelli, neck, backOfHead,
 * lobulaPlate — inside the head behind the eye, where the cell H1 lies — thorax, scutum, abdomen,
 * wingBase, wingTip, haltere, foreFoot, midFoot, hindFoot, holder), wormPoint (head, pharynx,
 * metacorpus, terminalBulb, nerveRing, intestine, vulva, anus, tail), fishPoint (snout, eye,
 * brain, ear, swimBladder, yolk, notochord, finFold, pectoralFin, tail).
 * Proportions follow textbook drawings; legs, bristles, facets and segments are fewer than in
 * life.  Not to scale with each other: a worm is about 1 mm long, a fly 2.5 mm (a blowfly about
 * 10 mm), a 5-day zebrafish larva about 4 mm. */

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;
const rot = (pts, [cx, cy], deg) => {
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};

/* ------------------------------------------------------------------ fly */

const FLY = {
  head: [[1, -3], [3, -9], [8, -12.6], [14, -13.2], [19.5, -10.4], [22.2, -4], [21.8, 3], [18.2, 8.6], [12, 11], [6, 9.6], [2, 4.4]],
  eye: [12.6, -1.6, 7.4, 9.4, -10],
  thorax: [[23, -3], [26, -11], [33, -15.6], [42, -16.8], [50, -15], [55.5, -10.6], [57.4, -4.6], [56.4, 2.4], [52, 8.4], [44, 11.2], [34, 11.2], [27, 7.4], [23.4, 2]],
  scutellum: [[49, -15], [54.5, -15.8], [58.6, -12.6], [56.4, -9.6]],
  abdomen: [[55, -6.4], [62, -10.4], [72, -11.4], [83, -9.8], [92, -6.2], [98, -1.6], [99.2, 2.2], [96, 5.8], [88, 8.8], [76, 10.2], [64, 9.8], [57, 6.2], [54.4, 1]],
  wing: [[52, -12.4], [64, -15.6], [80, -16.2], [95, -12.6], [104, -7.4], [100.5, -3.4], [86, -3.8], [70, -5.8], [57, -9]],
  legs: [[[30, 9.6], [24.6, 17], [27.2, 24], [21.6, 29.6]], [[39, 11], [40.4, 19], [44, 25.2], [46.4, 30.2]], [[47.4, 9.6], [54.6, 17], [57.4, 24], [62.6, 30]]],
};
const FLY_POINTS = {
  head: [11, -1], eye: [12.6, -1.6], antenna: [1.6, -3.4], arista: [-6, -12], proboscis: [4, 16.2], ocelli: [13.6, -13], neck: [22.8, -1],
  backOfHead: [21.8, -3], lobulaPlate: [21.2, -3], thorax: [40, -2], scutum: [42, -16.8], abdomen: [77, 0], wingBase: [52.5, -12],
  wingTip: [104, -7.4], haltere: [59.6, 2.6], foreFoot: [21.6, 29.6], midFoot: [46.4, 30.2], hindFoot: [62.6, 30], holder: [42, -40],
};
export const flyPoint = (name, at, { wings = 'folded' } = {}) => {
  const p = name === 'wingTip' && wings === 'raised' ? rot([FLY_POINTS.wingTip], [52.5, -12], -38)[0] : FLY_POINTS[name];
  return place(p, at);
};

export function Fly({ at, wings = 'folded', holder = false, fill = tone.skin, near = tone.skinNear, stroke = tone.outline, eyeFill = tone.muscle, wingFill = tone.white, highlight, highlightPart }) {
  const clip = useId().replace(/:/g, '');
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  const [ex, ey, erx, ery, et] = FLY.eye;
  const eye = ellipse(ex, ey, erx, ery, 0, 360, 30, et);
  // facets: a staggered grid of tiny rings inside the eye
  let facets = '';
  for (let r = 0; r < 12; r += 1) for (let c = 0; c < 10; c += 1) facets += ring(ex - erx + 0.9 + c * 1.6 + (r % 2) * 0.8, ey - ery + 0.8 + r * 1.6, 0.55);
  const wing = wings === 'raised' ? rot(FLY.wing, [52.5, -12], -38) : FLY.wing;
  const veinsBase = [[53, -11.6], [70, -12.4], [88, -11], [101, -7.6]];
  const veins = [veinsBase, [[53, -11], [72, -9], [90, -7.6], [102, -5.4]], [[54, -10.4], [70, -7], [86, -5.4]]].map(v => (wings === 'raised' ? rot(v, [52.5, -12], -38) : v));
  const leg = (pts, w = 1) => tube(pts, [1.5 * w, 1.15 * w, 0.85 * w, 0.5 * w]);
  const bristles = [[29, -13.4], [35, -15.8], [41, -16.8], [47, -16], [53, -13.2]].map(([x, y], i) => `M${x} ${y}l${2 + i * 0.3} ${-3.2}`).join('');
  const arista = smooth([[-0.6, -3.6], [-3, -7], [-6, -12]]);
  const hairs = [[-1.6, -5.2], [-2.8, -7.2], [-4, -9], [-5, -10.6]].map(([x, y]) => `M${x} ${y}l-1.6 0.8M${x} ${y}l1.4 -1.2`).join('');
  return <g transform={transform(at)}>
    {/* far legs, faint, then the body */}
    {FLY.legs.map((p, i) => <path key={`f${i}`} d={leg(p.map(([x, y]) => [x + 3.4, y - 1]), 0.85)} fill={tone.tissue} stroke={tone.faint} {...line(0.6)} />)}
    {holder && <g>
      <path d={`M40.4 -40V-19.5h3.2V-40Z`} fill={tone.pale} stroke={tone.outline} {...line(0.6)} />
      <path d={smooth([[36, -15.6], [38.6, -20.6], [45.4, -20.6], [48, -15.4]])} fill={tone.white} stroke={tone.faint} {...line(0.6)} />
    </g>}
    <path d={smooth(FLY.abdomen, true)} fill={hl('abdomen') ?? fill} stroke={stroke} {...line(0.9)} />
    <clipPath id={clip}><path d={smooth(FLY.abdomen, true)} /></clipPath>
    <g clipPath={`url(#${clip})`}>
      {[63, 71, 79, 87, 93].map(x => <path key={x} d={smooth([[x, -12], [x + 1.6, -1], [x, 11]])} fill="none" stroke={tone.faint} {...line(0.7)} />)}
      {[63, 79].map(x => <path key={`b${x}`} d={smooth([[x + 1.4, -12], [x + 3, -1], [x + 1.4, 11], [x + 6.6, 11], [x + 8.2, -1], [x + 6.6, -12]], true)} fill={tone.dim} fillOpacity={0.5} stroke="none" />)}
    </g>
    <path d={`M57.4 1.4L59.6 3`} fill="none" stroke={stroke} {...line(0.8)} />
    <path d={ring(60.4, 3.6, 1.3)} fill={near} stroke={stroke} {...line(0.7)} />
    <path d={smooth(FLY.thorax, true)} fill={hl('thorax') ?? fill} stroke={stroke} {...line(0.9)} />
    <path d={smooth(FLY.scutellum)} fill={near} stroke={stroke} {...line(0.8)} />
    <path d={smooth([[28, 4], [34, -2], [44, -3], [52, 2]])} fill="none" stroke={tone.faint} {...line(0.6)} />
    <path d={bristles} fill="none" stroke={tone.faint} {...line(0.6)} />
    {FLY.legs.map((p, i) => <path key={`n${i}`} d={leg(p)} fill={near} stroke={stroke} {...line(0.7)} />)}
    {/* the wing, translucent, over the abdomen */}
    <path d={smooth(wing, true)} fill={wingFill} fillOpacity={0.22} stroke={stroke} {...line(0.7)} />
    {veins.map((v, i) => <path key={`v${i}`} d={smooth(v)} fill="none" stroke={tone.faint} {...line(0.55)} />)}
    {/* head: proboscis, antenna, eye */}
    <path d={tube([[7, 8.6], [5.4, 12.6], [4.4, 15]], [1.6, 1.3, 1.1])} fill={near} stroke={stroke} {...line(0.7)} />
    <path d={smooth(ellipse(4, 16.2, 2.6, 1.6, 0, 360, 18), true)} fill={near} stroke={stroke} {...line(0.7)} />
    <path d={smooth(FLY.head, true)} fill={hl('head') ?? fill} stroke={stroke} {...line(0.9)} />
    <path d={smooth(eye, true)} fill={hl('eye') ?? eyeFill} stroke={stroke} {...line(0.8)} />
    <clipPath id={`${clip}e`}><path d={smooth(eye, true)} /></clipPath>
    <path d={facets} clipPath={`url(#${clip}e)`} fill="none" stroke={tone.dim} {...line(0.4)} />
    <path d={`${ring(12, -12.6, 0.55)}${ring(14.2, -13, 0.55)}${ring(16.2, -12.2, 0.55)}`} fill={tone.faint} stroke="none" />
    <path d={smooth(ellipse(1.2, -2.6, 1.7, 2.8, 0, 360, 16, 20), true)} fill={near} stroke={stroke} {...line(0.7)} />
    <path d={arista + hairs} fill="none" stroke={tone.faint} {...line(0.5)} />
  </g>;
}

/* ------------------------------------------------------------------ worm */

const wormPath = (wave, n = 21) => Array.from({ length: n }, (_, i) => { const x = 100 * i / (n - 1); return [x, wave * Math.sin(2 * Math.PI * x / 62 + 0.4)]; });
const wormHalf = x => (x < 6 ? 0.9 + 1.4 * Math.sqrt(x / 6) : x < 80 ? 2.3 + 0.9 * Math.sin(Math.PI * (x - 6) / 74) : 2.3 * (100 - x) / 20 + 0.08);
const along = (pts, x) => { // the point of the body at distance x along the axis (by the axis' x)
  const s = sample(pts, 10); let best = s[0];
  s.forEach(q => { if (Math.abs(q[0] - x) < Math.abs(best[0] - x)) best = q; });
  return [best[0], best[1]];
};
export const wormPoint = (name, at, { wave = 5 } = {}) => {
  const P = wormPath(wave);
  const x = { head: 0, pharynx: 6, metacorpus: 6.4, terminalBulb: 12.4, nerveRing: 9.4, intestine: 40, vulva: 52, anus: 86, tail: 100 }[name];
  const p = along(P, x), ventral = ['vulva', 'anus'].includes(name) ? wormHalf(x) : 0;
  return place([p[0], p[1] + ventral], at);
};

export function Worm({ at, wave = 5, fill = tone.skin, stroke = tone.outline, gut = tone.tissue, highlight, highlightPart }) {
  const P = wormPath(wave);
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  const ws = P.map(([x]) => wormHalf(x));
  const body = tube(P, ws, ws, { capStart: true, capEnd: false });
  const sub = (x0, x1) => { const s = sample(P, 10).filter(q => q[0] >= x0 && q[0] <= x1); return s.map(q => [q[0], q[1]]); };
  const ph = sub(1, 13.6), gutP = sub(15, 85);
  const at2 = x => along(P, x);
  const [m, t] = [at2(6.4), at2(12.4)];
  const ringPts = (() => { const p = at2(9.4), q = at2(9.9), dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, w = wormHalf(9.4) * 0.9; return [[p[0] - dy / n * w, p[1] + dx / n * w], [p[0] + dy / n * w, p[1] - dx / n * w]]; })();
  const v = at2(52), vw = wormHalf(52);
  let granules = '';
  gutP.forEach((q, i) => { if (i % 3 === 0) granules += ring(q[0] + ((i * 7) % 5 - 2) * 0.25, q[1] + ((i * 3) % 5 - 2) * 0.3, 0.3); });
  return <g transform={transform(at)}>
    <path d={body} fill={hl('body') ?? fill} stroke={stroke} {...line(0.9)} />
    <path d={tube(gutP, gutP.map(() => 1.1))} fill={hl('intestine') ?? gut} stroke={tone.faint} {...line(0.6)} />
    <path d={granules} fill={tone.dim} stroke="none" />
    <path d={tube(ph, ph.map(([x]) => (x < 5 ? 0.6 : x < 8 ? 0.8 : 0.45)))} fill={hl('pharynx') ?? tone.white} stroke={tone.faint} {...line(0.5)} />
    <path d={ring(m[0], m[1], 1.25)} fill={hl('pharynx') ?? tone.white} stroke={tone.faint} {...line(0.6)} />
    <path d={ring(t[0], t[1], 1.55)} fill={hl('pharynx') ?? tone.white} stroke={tone.faint} {...line(0.6)} />
    <path d={smooth(ringPts)} fill="none" stroke={hl('nerveRing') ?? tone.pale} {...line(1.3)} />
    <path d={`M${v[0] - 1.2} ${v[1] + vw - 0.1}L${v[0]} ${v[1] + vw - 1.1}L${v[0] + 1.2} ${v[1] + vw - 0.1}`} fill="none" stroke={stroke} {...line(0.7)} />
  </g>;
}

/* ------------------------------------------------------------------ zebrafish larva */

const FISH = {
  body: [[0, -1], [1.6, -5.6], [6.4, -8.8], [13.6, -10], [21.6, -8.8], [32, -7], [45, -5.4], [60, -3.9], [75, -2.7], [90, -1.4], [100, -0.4], [100, 0.6], [90, 1.6], [75, 2.8], [60, 4], [50, 5.2], [42, 7.2], [34, 9], [26, 10], [18, 9.6], [12, 8], [6, 6.2], [1.8, 3.6]],
  fold: [[34, -6.8], [44, -8.4], [58, -9.4], [74, -8.8], [88, -7], [98, -4.6], [106, 0], [98, 4.8], [88, 7.4], [74, 9], [62, 8.6], [53, 6.4], [49, 5.4]],
};
const FISH_POINTS = { snout: [0, 0], eye: [9.6, -0.6], brain: [14, -7.4], ear: [19.6, -3], swimBladder: [30.4, -0.6], yolk: [24.4, 6.4], notochord: [60, 0], finFold: [80, -8], pectoralFin: [26, 2.6], tail: [106, 0] };
export const fishPoint = (name, at) => place(FISH_POINTS[name], at);

export function ZebrafishLarva({ at, yolk = true, fill = tone.skin, stroke = tone.outline, highlight, highlightPart }) {
  const clip = useId().replace(/:/g, '');
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  const half = x => (x < 20 ? 9 : 7 - 6.2 * (x - 20) / 80);
  const myo = [];
  for (let x = 24; x <= 96; x += 3.2) { const h = half(x) * 0.92; myo.push(`M${(x + 1.8).toFixed(1)} ${(-h).toFixed(2)}L${x.toFixed(1)} 0L${(x + 1.8).toFixed(1)} ${h.toFixed(2)}`); }
  const vac = [];
  for (let x = 20; x <= 94; x += 2.4) vac.push(`M${x} -0.9V0.9`);
  return <g transform={transform(at)}>
    <path d={smooth(FISH.fold, true)} fill={tone.white} fillOpacity={0.14} stroke={tone.faint} {...line(0.6)} />
    <path d={smooth(FISH.body, true)} fill={hl('body') ?? fill} stroke={stroke} {...line(0.9)} />
    <clipPath id={clip}><path d={smooth(FISH.body, true)} /></clipPath>
    <g clipPath={`url(#${clip})`}>
      <path d={myo.join('')} fill="none" stroke={tone.dim} {...line(0.55)} />
      <path d={`M19 -1H96M19 1H96`} fill="none" stroke={hl('notochord') ?? tone.faint} {...line(0.6)} />
      <path d={vac.join('')} fill="none" stroke={tone.dim} {...line(0.4)} />
      <path d={smooth([[4, -6.6], [9, -8.6], [15, -8.4], [20, -6.4]])} fill="none" stroke={tone.faint} {...line(0.6)} />
      <path d={smooth([[33, 5], [42, 5.4], [52, 4.2]])} fill="none" stroke={tone.faint} {...line(0.6)} />
    </g>
    {yolk && <path d={smooth(ellipse(24.4, 6.2, 6.6, 3.2, 0, 360, 22, -4), true)} fill={hl('yolk') ?? tone.fat} stroke={tone.faint} {...line(0.7)} />}
    <path d={smooth(ellipse(30.4, -0.6, 4.2, 2.6, 0, 360, 22, -6), true)} fill={hl('swimBladder') ?? tone.fluid} stroke={stroke} {...line(0.8)} />
    <path d={smooth(ellipse(19.6, -3, 2.1, 1.6, 0, 360, 16), true)} fill={tone.tissue} stroke={tone.faint} {...line(0.6)} />
    <path d={`${ring(18.8, -3.2, 0.45)}${ring(20.4, -2.6, 0.45)}`} fill={tone.pale} stroke="none" />
    <path d={smooth([[22, 2.4], [26.6, 1], [31, 1.4], [29, 4], [24, 4.4]], true)} fill={tone.white} fillOpacity={0.25} stroke={tone.faint} {...line(0.6)} />
    <path d={ring(9.6, -0.6, 5.2)} fill={hl('eye') ?? tone.fluid} stroke={stroke} {...line(0.9)} />
    <path d={ring(9.2, -0.8, 2.2)} fill="none" stroke={tone.faint} {...line(0.6)} />
    <path d={ring(8.2, -2, 0.7)} fill={tone.pale} stroke="none" />
  </g>;
}
