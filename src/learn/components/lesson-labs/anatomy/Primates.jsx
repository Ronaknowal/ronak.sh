import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* Primates for drawings of model organisms and of people.
 *  Macaque      a rhesus macaque sitting, seen from the side and facing LEFT (`flip` turns it to
 *               face right): the round head with its heavy brow, short muzzle and small ear, the
 *               sloping back, the haunches folded under it with the knee drawn up, a near arm
 *               reaching forward with an open hand (`reach` true, default) or resting on the knee,
 *               and the tail hanging behind the seat.  Frame: the seat (where it sits) is y = 0,
 *               the tip of the muzzle at x ≈ 1; about 62 units tall (1 unit ≈ 1 cm of an adult).
 *  HumanFigure  an adult standing, seen from the front, arms at the sides: head, neck, shoulders,
 *               trunk, arms with hands, legs with feet.  Frame: the soles on y = 0, the top of the
 *               head at y = −100 (1 unit = 1% of height), the midline x = 0.  `head` colours the head
 *               (for a drawing about the brain), `brain` draws a faint outline of the brain in it.
 * Landmarks: macaquePoint (head, eye, brain (the middle of the cranium), muzzle, ear, shoulder,
 * elbow, hand, knee, foot, seat, back, tailTip), humanPoint (head, brain, neck, chest, waist, hand
 * (right hand, on the drawing's left), foot, top).
 * Proportions follow photographs (macaque) and an eight-head figure (person); fur, digits and the
 * face are simplified. */

const MAC = [
  [-1.4, -46.2], [-0.8, -43.6], [3, -41.6], [8, -40.8], [11, -39.6], [12.6, -36], [13.4, -28], [15.6, -21], [10, -18.4], [6.2, -15.6], [5.4, -11], [7.6, -4.6], [7.6, -1.4],
  [3.6, -0.6], [3.4, 0], [16, 0], [28, 0], [34, -2.6], [37.4, -9], [38, -18], [36, -28], [31.6, -37.4], [26, -44.2], [22, -48.6], [21.4, -55], [17.6, -60.4],
  [11, -62], [5.6, -59.4], [3.4, -56.6], [4.8, -54.6], [3.6, -52.6], [1.4, -50.6], [-0.8, -48.6],
];
const MAC_P = {
  head: [12, -52], eye: [6.6, -53.2], brain: [14.4, -54.6], muzzle: [-1.2, -46], ear: [18.6, -52], shoulder: [25, -38], elbow: [18, -27],
  hand: [-3, -31], knee: [6, -15.4], foot: [5, -0.4], seat: [24, 0], back: [37, -18], tailTip: [44, 16],
};
export const macaquePoint = (name, at) => place(MAC_P[name] ?? [0, 0], at);

export function Macaque({ at, reach = true, fill = tone.skin, near = tone.skinNear, stroke = tone.outline, highlight, highlightPart }) {
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.6) };
  const arm = reach
    ? { up: [[26, -40], [22, -33], [17.6, -27]], fore: [[17.6, -27], [9, -29.4], [1.6, -31]], uw: [3.2, 2.8, 2.4], fw: [2.3, 1.9, 1.5] }
    : { up: [[26, -40], [22, -32], [17, -24]], fore: [[17, -24], [11.6, -19], [8, -16]], uw: [3.2, 2.8, 2.4], fw: [2.3, 1.9, 1.5] };
  const hand = reach ? [[1.6, -31], [-1, -32], [-3.6, -32.4], [-4.4, -31], [-2, -30], [-3.6, -29], [-1.6, -28.6], [0.8, -29.2]] : [[8, -16], [5.4, -15.4], [4.6, -13.6], [7, -13.8]];
  return <g transform={transform(at)}>
    {/* the tail, hanging behind the seat */}
    <path d={tube([[33.4, -3.6], [38, 0], [41.4, 5], [43, 10.6], [44, 16]], [1.9, 1.7, 1.4, 1.1, 0.7])} fill={near} stroke={stroke} {...line(0.8)} />
    <path d={smooth(MAC, true)} fill={hl('body') ?? fill} stroke={stroke} {...line(1)} />
    {/* the haunch and the folded leg */}
    <path d={smooth([[30, -2], [33.6, -10], [31, -20], [22, -22], [15.6, -21]])} {...thin} />
    <path d={smooth([[15.6, -21], [10.4, -12], [9, -4], [9.2, -1.2]])} {...thin} />
    {/* the head: brow, eye, nostril, mouth, ear */}
    <path d={smooth([[3.4, -56.4], [6, -55.6], [9.4, -56.4]])} fill="none" stroke={tone.outline} {...line(0.8)} />
    <path d={smooth(ellipse(6.6, -53.2, 1.15, 0.9, 0, 360, 12), true)} fill={tone.fluid} stroke={tone.outline} {...line(0.6)} />
    <path d="M-0.6 -47.6l1 0.2M-0.4 -44.4Q1.8 -43.8 4 -44.4" {...thin} />
    <path d={smooth(ellipse(18.6, -52.4, 1.8, 2.5, 0, 360, 14, 10), true)} fill={near} stroke={stroke} {...line(0.7)} />
    {/* fur on the back and the crown */}
    <path d="M30 -38l1.6 -1.8M33 -31l1.8 -1.4M35.4 -23l1.8 -0.8M15 -60.4l1 -1.4M11 -61.4l0.4 -1.6" {...thin} />
    {/* the near arm and hand */}
    <path d={tube(arm.up, arm.uw)} fill={hl('arm') ?? near} stroke={stroke} {...line(0.9)} />
    <path d={tube(arm.fore, arm.fw, arm.fw, { capStart: true })} fill={hl('arm') ?? near} stroke={stroke} {...line(0.9)} />
    <path d={smooth(hand, true)} fill={hl('arm') ?? near} stroke={stroke} {...line(0.8)} />
  </g>;
}

/* ------------------------------------------------------------------ person */

const HUMAN_R = [
  [0, -100], [3.6, -99.4], [6, -96.6], [6.8, -92.4], [6.4, -88], [5, -85], [4.2, -82.8], [4.6, -81.2], [10, -80], [15.6, -78.2], [17.6, -75], // head, neck, shoulder
  [18.6, -66], [19.8, -56], [20.8, -46], [21.4, -40], [20.4, -36.4], [18.8, -38.4], [17.6, -45], [16.8, -56], [15.6, -64], [14.6, -67], // arm and hand
  [13.4, -62], [12.2, -54], [11.6, -48], [13.2, -42], [13.2, -32], [11.6, -20], [10.4, -8], [10.6, -3], [12.6, -1.2], [12.6, 0], [4.6, 0], [4.8, -6], [4.4, -18], [3.6, -32], [1.2, -46], [0, -46.6], // trunk, leg, foot
];
const HUMAN_P = { top: [0, -100], head: [0, -91], brain: [0, -93], neck: [0, -82], chest: [0, -68], waist: [0, -54], hand: [-20, -38], foot: [-8, -1] };
export const humanPoint = (name, at) => place(HUMAN_P[name] ?? [0, 0], at);

export function HumanFigure({ at, head, brain = false, fill = tone.skin, stroke = tone.outline }) {
  const right = HUMAN_R, left = HUMAN_R.map(([x, y]) => [-x, y]).reverse();
  const outline = smooth([...right, ...left.slice(1, -1)], true);
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.6) };
  return <g transform={transform(at)}>
    <path d={outline} fill={fill} stroke={stroke} {...line(1)} />
    {head && <path d={smooth(ellipse(0, -91.6, 6.4, 8.2, 0, 360, 24), true)} fill={head} fillOpacity={0.3} stroke="none" />}
    {brain && <path d={smooth([[-5, -91], [-4.6, -95.6], [-1.8, -98.2], [1.8, -98.2], [4.6, -95.6], [5, -91], [3, -88.6], [-3, -88.6]], true)} fill="none" stroke={tone.faint} strokeDasharray="1.2 1.2" {...line(0.6)} />}
    {/* the arms' inner edges against the trunk, the collarbones, the knees */}
    <path d={smooth([[14.6, -64], [14, -72], [15.6, -77]]) + smooth([[-14.6, -64], [-14, -72], [-15.6, -77]])} {...thin} />
    <path d={smooth([[3, -79.2], [8, -78.6], [12.6, -78.4]]) + smooth([[-3, -79.2], [-8, -78.6], [-12.6, -78.4]])} {...thin} />
    <path d={smooth([[6.6, -26], [8.6, -25], [10.6, -26]]) + smooth([[-6.6, -26], [-8.6, -25], [-10.6, -26]])} {...thin} />
  </g>;
}
