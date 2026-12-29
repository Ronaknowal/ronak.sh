import { useId } from 'react';
import { BrainLateral } from './BrainLateral.jsx';
import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A head and neck seen from the side, cut open to show the brain, in the frame of BrainLateral
 * (face to the left, top of the brain at y = 0).  Proportions are an adult's: the brain fills
 * the upper half of the head, the eyes lie about halfway from crown to chin, the chin is at
 * y ≈ 146 and the neck is drawn down to y ≈ 215, about the level of the first thoracic vertebra.
 * `flip` turns it to face right.  The ear is left out so that it does not hide the brain. */

const scalp = [
  [111, 215], [110, 190], [111, 165], [114, 140], [118, 122], [124, 108], [129, 94], [132.5, 78], [134, 60], [132, 40], [125, 22], [111, 7], [91, -4], [65, -8.6], [40, -6.6], [20, 1], [7, 12],
  [-1, 24], [-5, 36], [-6, 46], [-5.4, 52], [-3, 57.5], // forehead, brow, nasion
  [-6.5, 66], [-11, 79], [-15.2, 89], [-13.8, 94], [-7, 97.5], // nose
  [-8.4, 104], [-5.6, 111.5], [-7.6, 118], [-3.4, 126], [-6, 135], [-1.5, 145], // lips and chin
  [11, 150.5], [25, 153], [31, 166], [35, 188], [37, 215], // under the chin, the front of the neck
];
const cranium = [[-2.4, 42], [-0.4, 26], [8, 11], [21, 1.4], [39, -3.2], [58, -4.4], [77, -1.6], [94.5, 5.6], [109.5, 16.5], [119.5, 30], [124.4, 45], [125, 62], [124.4, 73], [121.4, 82], [110, 91.6], [94, 92.8], [83, 89.4], [80.6, 100.5], [68.6, 100.5], [65.4, 90], [60, 72.2], [48, 72.6], [38, 69.4], [30, 62.6], [27.4, 56.6], [16, 56.6], [5.6, 52.8]];
const eye = [[1, 62.5], [5, 60], [10, 61.2], [6, 64.2]];
const jaw = [[70, 92], [67, 112], [63, 128], [54, 136], [30, 142], [10, 146]];

export const HEAD = { chin: [-1.5, 145], nape: [118, 122], neckBack: [111, 190], neckFront: [35, 188], crown: [65, -8.6], back: [134, 60] };
export const headPoint = (name, at) => place(HEAD[name], at);
export const scalpPoints = scalp;

/** The upper trunk below the neck, down to local y = `end`, fading out at the bottom: back and
 *  chest in an adult's proportions (the chest about 16 cm deep at the level of the armpit). */
const trunkBack = [[111, 212], [112, 240], [114.6, 268], [114, 296], [111, 325]];
const trunkFront = [[37, 212], [32, 226], [20, 236], [6, 252], [-2, 275], [-6, 300], [-7.5, 325]];
const upTo = (pts, end) => pts.filter(([, y]) => y <= end);

/** Head and neck with the brain inside.  `strips` is passed to BrainLateral; `trunk` (a local y,
 *  e.g. 300) adds the upper trunk down to that level. */
export function HeadLateral({ at, strips, stripOpacity, showSkull = true, showJaw = true, trunk = 0 }) {
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, ''), id = `anat-trunk-${uid}`, b = upTo(trunkBack, trunk), f = upTo(trunkFront, trunk);
  const fadeStroke = trunk ? `url(#${id}s)` : undefined;
  return <g transform={transform(at)}>
    {trunk > 0 && <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={trunk - 50} x2="0" y2={trunk}><stop offset="0" stopColor={tone.skin} stopOpacity="1" /><stop offset="1" stopColor={tone.skin} stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1="0" y1={trunk - 50} x2="0" y2={trunk}><stop offset="0" stopColor={tone.outline} stopOpacity="1" /><stop offset="1" stopColor={tone.outline} stopOpacity="0" /></linearGradient>
      </defs>
      <path d={`${smooth(b)}L${f[f.length - 1][0]} ${f[f.length - 1][1]}${smooth(f.slice().reverse()).replace(/^M/, 'L')}Z`} fill={`url(#${id})`} stroke="none" />
      <path d={smooth(b)} fill="none" stroke={fadeStroke} {...line(1.1)} />
      <path d={smooth(f)} fill="none" stroke={fadeStroke} {...line(1.1)} />
    </g>}
    <path d={smooth(scalp)} fill={tone.skin} stroke={tone.outline} {...line(1.1)} />
    {showSkull && <path d={smooth(cranium, true)} fill={tone.bone} stroke={tone.boneLine} {...line(0.8)} />}
    {showJaw && <path d={smooth(jaw)} fill="none" stroke={tone.dim} {...line(0.8)} />}
    <path d={smooth(eye, true)} fill="none" stroke={tone.faint} {...line(0.8)} />
    <BrainLateral strips={strips} stripOpacity={stripOpacity} />
  </g>;
}
