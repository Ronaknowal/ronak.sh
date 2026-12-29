import { useId } from 'react';
import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A laboratory rat or mouse seen from the side, standing, with optional head implants.
 * Frame: the animal faces LEFT (`flip` turns it to face right); the tip of the nose is at
 * (0, -11.5) and the ground (the soles of the paws) is y = 0; the root of the tail is at
 * x ≈ 101, so 1 unit is about 1% of the head-and-body length.  The tail runs on to the right,
 * resting on the ground, and ends at x ≈ 178 (mouse) or x ≈ 186 (rat); `tail: 'hanging'` lets it
 * hang straight down from its root instead (an animal on a wheel or a perch), ending at y ≈ 54.
 *  species 'mouse'  short snout, large round ears, a large eye, slim tail as long as the body.
 *  species 'rat'    longer snout, small ears, a small eye, heavier body, thick ringed tail a
 *                   little shorter than the body.
 * The near (left) legs are drawn over the body and the far legs faintly behind it.  The skull's
 * top runs from between the eyes to behind the ears: `bregma` and `lambda` mark where those
 * skull sutures lie on that line (mouse: about 4.2 mm apart, Paxinos & Franklin; rat: about
 * 8–9 mm, approximate), so implants sit in the right place.
 * Implants (any combination):
 *  headplate   a metal head plate cemented over the skull, with an opening over a cranial
 *              window (a glass coverslip in the bone, drawn as a light line); `clampTo` (a point
 *              of this frame) adds the bar that holds the plate to a fixed post.
 *  window      the glass window alone (without a plate).
 *  headcap     a dental-cement cap on the skull with a connector on top (a chronic implant);
 *              `cable` adds the tether rising from the connector.
 * Landmarks (rodentPoint): nose, whiskerPad, mouth, eye, ear, skull (top of the skull, midway),
 * bregma, lambda, window, headplate (top of the plate), headplateEnd (its rear end, where a
 * clamp bar attaches), headcap (top of the cap), connector, back, belly, chest, shoulder,
 * forepaw, hindpaw, tailBase, tailMid, tailTip.
 * Proportions follow photographs of adult laboratory animals in side view; fur and digits are
 * simplified. */

const SPECIES = {
  mouse: {
    outline: [[0, -11.5], [2, -14], [7, -17.5], [13, -20.6], [20, -23.6], [28, -25.6], [36, -26.2], [44, -27.4], [54, -31.2], [66, -34], [78, -34.4], [89, -31], [96, -25], [100, -18.5], [101.6, -13.4], [100.6, -9.2], [97, -6.2], [92, -4.6], [82, -5], [66, -5.6], [50, -6], [40, -6.6], [32, -8], [24, -9], [16, -8.6], [10, -8.6], [5, -9], [1.5, -10]],
    eye: [16.5, -18.6, 2.6, 2.3], ear: [33.5, -31, 6.6, 8.2, 18], earInner: [33.9, -30.7, 4, 5.6, 18],
    skull: [[19, -23.4], [24, -24.9], [29, -25.7], [34, -26]], bregma: [21.5, -24.2], lambda: [31, -25.9],
    tail: [[100.6, -11.2], [108, -8], [116, -3.6], [128, -1.3], [145, -1.6], [162, -3.4], [178, -2.2]], tailW: [2.3, 1.9, 1.5, 1.2, 0.95, 0.7, 0.45], rings: false,
    whisker: [5, -12.4], whiskerLen: 23,
  },
  rat: {
    outline: [[0, -12], [2.5, -15], [9, -18.6], [17, -21.6], [24, -24.2], [31, -26.2], [38, -27.2], [46, -29.4], [56, -34.2], [68, -37.6], [80, -37.6], [90, -34], [97, -27], [101, -19.4], [102.2, -13.6], [101, -9], [97, -6], [91, -4.6], [80, -5], [64, -5.6], [50, -6.6], [40, -7.6], [32, -9.2], [24, -10], [16, -9.6], [10, -9.2], [5, -9.6], [1.5, -10.6]],
    eye: [19.5, -20.6, 2, 1.8], ear: [37.5, -29.8, 4.6, 5.8, 18], earInner: [37.8, -29.6, 2.8, 3.9, 18],
    skull: [[21, -23.3], [26, -25], [31, -26.2], [36, -27]], bregma: [23, -23.9], lambda: [34.5, -26.7],
    tail: [[101, -11.4], [109, -8], [118, -3.8], [131, -1.6], [149, -1.8], [167, -3.6], [186, -2.4]], tailW: [3.6, 3.1, 2.6, 2.1, 1.6, 1.15, 0.7], rings: true,
    whisker: [5.5, -12.6], whiskerLen: 24,
  },
};

const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

function local(name, sp, tail = 'ground') {
  const s = SPECIES[sp] ?? SPECIES.mouse, [b, l] = [s.bregma, s.lambda], win = mid(b, l);
  const r = Math.atan2(l[1] - b[1], l[0] - b[0]), along = (u, v) => [win[0] + u * Math.cos(r) - v * Math.sin(r), win[1] + u * Math.sin(r) + v * Math.cos(r)];
  return {
    nose: s.outline[0], whiskerPad: s.whisker, mouth: [8, sp === 'rat' ? -9.8 : -9.2], eye: s.eye.slice(0, 2), ear: s.ear.slice(0, 2),
    skull: win, bregma: b, lambda: l, window: along(0, -0.45),
    headplate: along(-6.3, -4.3), headplateEnd: along(9, -3.4),
    headcap: along(0, -8.4), connector: along(0, -12.7),
    back: [72, sp === 'rat' ? -37.8 : -34.4], belly: [66, -5.6], chest: [34, -8.6], shoulder: [50, -22],
    forepaw: [30, 0], hindpaw: [84, 0], tailBase: s.tail[0], tailMid: tail === 'hanging' ? [s.tail[0][0] + 10.6, 12] : s.tail[3], tailTip: tail === 'hanging' ? [s.tail[0][0] + 5, 54] : s.tail[s.tail.length - 1],
  }[name];
}

/** A named point of the animal's frame, in the frame of the drawing that placed it. */
export const rodentPoint = (name, at, { species = 'mouse', tail = 'ground' } = {}) => place(local(name, species, tail), at);

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;
const rad = d => d * Math.PI / 180;

export function Rodent({ at, species = 'mouse', tail = 'ground', headplate = false, window: win = false, clampTo, headcap = false, cable = false,
  fill = tone.skin, near = tone.skinNear, stroke = tone.outline, metal = tone.pale, cement = tone.white, highlight, highlightPart }) {
  const s = SPECIES[species] ?? SPECIES.mouse;
  const clip = useId().replace(/:/g, '');
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.7) };
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  const [ex, ey, erx, ery] = s.eye;
  const ear = ellipse(s.ear[0], s.ear[1], s.ear[2], s.ear[3], 0, 360, 28, s.ear[4]);
  const earIn = ellipse(s.earInner[0], s.earInner[1], s.earInner[2], s.earInner[3], 0, 360, 24, s.earInner[4]);
  // whiskers: fanning forwards from the whisker pad, gently curved
  const whiskers = [158, 166, 173, 180, 187, 195, 204].map((a, i) => {
    const L = s.whiskerLen * (0.75 + 0.25 * ((i * 5) % 3) / 2), p0 = [s.whisker[0] + (i % 3) * 0.6, s.whisker[1] + (i - 3) * 0.35];
    const p2 = [p0[0] + L * Math.cos(rad(a)), p0[1] + L * Math.sin(rad(a))], pm = [p0[0] + 0.5 * L * Math.cos(rad(a - 4)), p0[1] + 0.5 * L * Math.sin(rad(a - 4))];
    return smooth([p0, pm, p2]);
  }).join('');
  const tailPts = tail === 'hanging' ? [s.tail[0], [s.tail[0][0] + 5.4, -7], [s.tail[0][0] + 9, 0], [s.tail[0][0] + 10.6, 12], [s.tail[0][0] + 10.4, 26], [s.tail[0][0] + 8.4, 40], [s.tail[0][0] + 5, 54]] : s.tail;
  const tailPath = tube(tailPts, s.tailW);
  const rings = [];
  if (s.rings) for (let k = 0; k < tailPts.length - 1; k += 1) for (let j = 1; j <= 4; j += 1) {
    const t = j / 5, p = [tailPts[k][0] + (tailPts[k + 1][0] - tailPts[k][0]) * t, tailPts[k][1] + (tailPts[k + 1][1] - tailPts[k][1]) * t];
    const w = s.tailW[k] + (s.tailW[k + 1] - s.tailW[k]) * t, dx = tailPts[k + 1][0] - tailPts[k][0], dy = tailPts[k + 1][1] - tailPts[k][1], n = Math.hypot(dx, dy);
    rings.push(`M${(p[0] - dy / n * w * 0.85).toFixed(2)} ${(p[1] + dx / n * w * 0.85).toFixed(2)}L${(p[0] + dy / n * w * 0.85).toFixed(2)} ${(p[1] - dx / n * w * 0.85).toFixed(2)}`);
  }
  // legs: near limbs as tapering tubes, feet flat on the ground
  const foreNear = tube([[39, -10], [37, -5], [33.6, -1.4], [28.5, -0.7]], [2.8, 1.9, 1.3, 0.85]);
  const foreFar = tube([[45, -9], [43.5, -4.5], [40.6, -1.3], [36, -0.7]], [2.4, 1.7, 1.2, 0.8]);
  const hindFoot = tube([[95, -2.6], [88.5, -0.75], [80, -0.6]], [1.7, 1.15, 0.8]);
  const hindFar = tube([[90, -2.4], [84, -0.75], [75.5, -0.6]], [1.5, 1.05, 0.75]);
  const haunch = [[80, -23], [90, -25.6], [96.6, -18], [96, -9], [94.6, -3.6], [91.5, -3], [88, -6.6], [82, -10], [78, -16]];
  const lambda = s.lambda, bregma = s.bregma, wc = mid(bregma, lambda);
  const slope = Math.atan2(lambda[1] - bregma[1], lambda[0] - bregma[0]) * 180 / Math.PI;
  const along = (u, v) => { const r = slope * Math.PI / 180; return [wc[0] + u * Math.cos(r) - v * Math.sin(r), wc[1] + u * Math.sin(r) + v * Math.cos(r)]; };
  const plateEnd = along(9, -3.4), conn = along(0, -12.7);
  return <g transform={transform(at)}>
    {/* far limbs and the tail behind the body */}
    <path d={foreFar} fill={tone.tissue} stroke={tone.faint} {...line(0.7)} />
    <path d={hindFar} fill={tone.tissue} stroke={tone.faint} {...line(0.7)} />
    <path d={tailPath} fill={hl('tail') ?? near} stroke={stroke} {...line(0.8)} />
    {rings.length > 0 && <path d={rings.join('')} fill="none" stroke={tone.dim} {...line(0.5)} />}
    {/* the body */}
    <path d={smooth(s.outline, true)} fill={hl('body') ?? fill} stroke={stroke} {...line(1)} />
    <clipPath id={clip}><path d={smooth(s.outline, true)} /></clipPath>
    <g clipPath={`url(#${clip})`}>
      <path d={smooth(haunch, true)} fill={near} stroke={tone.faint} {...line(0.75)} />
      <path d={smooth([[52, -29], [47, -20], [42, -13], [39, -9]])} {...thin} />
      <path d={smooth([[60, -8], [72, -9.5], [80, -10]])} fill="none" stroke={tone.dim} {...line(0.6)} />
    </g>
    <path d={foreNear} fill={near} stroke={stroke} {...line(0.8)} />
    <path d={hindFoot} fill={near} stroke={stroke} {...line(0.8)} />
    <path d={`M28.6 -0.4l-1.3 0.5M29.2 -1.2l-1.6 0.1M80.2 -0.3l-1.2 0.4M80.4 -1l-1.4 0`} fill="none" stroke={tone.faint} {...line(0.5)} />
    {/* head: nose, mouth, eye, ear, whiskers */}
    <path d={ring(s.outline[0][0] + 1.1, s.outline[0][1] - 0.2, 1.15)} fill={tone.dim} stroke="none" />
    <path d={smooth([[2.6, s.outline[0][1] + 2.2], [6, s.outline[0][1] + 2.6], [9.5, s.outline[0][1] + 2.2]])} {...thin} />
    <path d={smooth(ellipse(ex, ey, erx, ery, 0, 360, 24), true)} fill={hl('eye') ?? tone.fluid} stroke={stroke} {...line(0.8)} />
    <path d={ring(ex - erx * 0.35, ey - ery * 0.35, Math.max(0.35, erx * 0.22))} fill={tone.pale} stroke="none" />
    <path d={smooth(ear, true)} fill={near} stroke={stroke} {...line(0.9)} />
    <path d={smooth(earIn, true)} fill="none" stroke={tone.faint} {...line(0.7)} />
    <path d={whiskers} fill="none" stroke={tone.faint} {...line(0.45)} />
    {/* implants, drawn in a frame laid along the skull: origin at the window, x towards the tail */}
    {(win || headplate || headcap) && <g transform={`translate(${wc[0]} ${wc[1]}) rotate(${slope})`}>
      {(win || headplate) && <path d="M-2.8 -0.45L2.8 -0.45" fill="none" stroke={hl('window') ?? tone.ink} {...line(1.3)} />}
      {headplate && <g>
        <path d={smooth([[-9.5, 0.9], [-8.8, -2.3], [-5, -2.7], [-3.1, -2.4], [-2.9, -0.1]])} fill={cement} stroke={tone.faint} {...line(0.6)} />
        <path d={smooth([[2.9, -0.1], [3.1, -2.4], [5, -2.7], [8.8, -2.3], [9.5, 0.9]])} fill={cement} stroke={tone.faint} {...line(0.6)} />
        <path d="M-9.5 -2.5H-3.2v-1.8H-9.5Z M3.2 -2.5H9.5v-1.8H3.2Z" fill={hl('headplate') ?? metal} stroke={tone.outline} {...line(0.6)} />
      </g>}
      {headcap && <g>
        <path d={smooth([[-9.5, 1.4], [-8, -5], [0, -8.4], [8, -5.2], [9.5, 1.2]])} fill={cement} stroke={tone.faint} {...line(0.7)} />
        <path d="M-3.4 -7.9h6.8v-4.8h-6.8Z" fill={hl('headcap') ?? metal} stroke={tone.outline} {...line(0.6)} />
      </g>}
    </g>}
    {headplate && clampTo && <g>
      <path d={tube([plateEnd, clampTo], [1.1, 1.1], [1.1, 1.1], { capEnd: false })} fill={metal} stroke={tone.outline} {...line(0.6)} />
      <path d={`M${clampTo[0] - 3} ${clampTo[1] - 3}h6v6h-6Z`} fill={tone.white} stroke={tone.outline} {...line(0.6)} />
    </g>}
    {headcap && cable && <path d={smooth([conn, [conn[0] + 1.5, conn[1] - 11], [conn[0] - 1, conn[1] - 25]])} fill="none" stroke={tone.outline} {...line(1.4)} />}
  </g>;
}
