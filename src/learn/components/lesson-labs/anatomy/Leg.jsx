import { useId } from 'react';
import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A lower leg and foot seen from the outer side, standing: the shin faces LEFT and the toes point
 * left (`flip` turns it to face right).  Frame: the middle of the knee joint at (0, 0), y down; the
 * ankle joint at (0, 40), the sole on y = 50, the heel at x ≈ 7 and the toes at x ≈ −25; a short
 * stretch of thigh above the knee, cut off at y = −12.  One unit is about 1 cm of an adult leg.
 * The calf swells behind the shin a third of the way down and narrows to the Achilles tendon.
 * `muscle` (default true) shows the calf muscles through the skin, as if the skin were cut away:
 * the gastrocnemius from the back of the knee (its heads on the femur) and the soleus under it,
 * joining the Achilles tendon to the heel bone; `muscleColour` washes them with a colour.
 * `bones` draws the tibia and fibula faintly.
 * Landmarks (legPoint): knee, ankle, heel, toes, shin, calf (the middle of the gastrocnemius belly),
 * muscleTop (its origin, behind the knee), achilles (the tendon above the heel), sole, thighCut,
 * popliteal (the back of the knee, where the nerves run).
 * Proportions after an adult's leg; toes, malleoli and the fascia are simplified. */

const SKIN = [
  [-6.4, -12], [-6.6, -6], [-7.2, -2], [-6.8, 2], [-5.2, 5.6], [-4.2, 12], [-3.6, 24], [-3.2, 33], [-3.4, 38.6], [-5.4, 41.4], [-10, 44], [-16.5, 46.4], [-22, 47.6], [-25.2, 48.6], [-25.4, 50], // shin, the top of the foot, the toes
  [-14, 50.2], [-4, 50.2], [4, 50.1], [7.2, 49], [7.6, 45.6], // sole and heel
  [5.4, 41], [3.8, 36], [4.6, 30], [7.6, 22], [10.4, 14], [10.6, 7], [9, 1.6], [7.2, -3], [7, -12], // the Achilles tendon, the calf, the back of the knee
];
const GASTRO = [[5.8, -3.4], [8.8, 3], [9.6, 10], [8.2, 18], [5.2, 24.6], [2.6, 26], [1.4, 18], [1.8, 8], [3, 0], [4.4, -3.6]];
const SOLEUS = [[1.2, 8], [5.4, 14], [6.8, 22], [5.2, 30], [3.4, 36], [2, 36], [1, 28], [0.4, 18]];
const ACHILLES = [[2.6, 26], [3.2, 34], [3.6, 40], [4.6, 45.4]];

const LOCAL = {
  knee: [0, 0], ankle: [0, 40], heel: [7.2, 48], toes: [-25.2, 49], shin: [-4, 16], calf: [5.8, 11], muscleTop: [5.4, -2.6],
  achilles: [3.6, 39], sole: [-8, 50.2], thighCut: [0, -12], popliteal: [4.6, -1],
};
export const legPoint = (name, at) => place(LOCAL[name] ?? [0, 0], at);

export function LowerLeg({ at, muscle = true, muscleColour, bones = false, fill = tone.skin, stroke = tone.outline }) {
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, '');
  return <g transform={transform(at)}>
    <path d={smooth(SKIN)} fill={fill} stroke={stroke} {...line(1)} />
    <path d={`M-6.4 -12L7 -12`} fill="none" stroke={tone.dim} strokeDasharray="1.4 1.4" {...line(0.6)} />
    <clipPath id={`leg-${uid}`}><path d={smooth(SKIN)} /></clipPath>
    <g clipPath={`url(#leg-${uid})`}>
      {bones && <path d={smooth([[-2.6, 2], [-2.4, 20], [-2, 39]]) + smooth([[1, 3], [1.4, 20], [1.6, 39]])} fill="none" stroke={tone.boneLine} strokeOpacity={0.6} {...line(1.4)} />}
      {/* the patella and the knee crease */}
      <path d={smooth([[-6.6, -4.4], [-5.8, -1], [-6, 2]])} fill="none" stroke={tone.faint} {...line(0.6)} />
      <path d={smooth([[-6, 38.4], [-3.2, 40.6], [0.2, 41.6]])} fill="none" stroke={tone.faint} {...line(0.6)} />
      {muscle && <g>
        <path d={smooth(SOLEUS, true)} fill={tone.muscle} stroke={tone.muscleLine} {...line(0.7)} />
        <path d={smooth(GASTRO, true)} fill={tone.muscle} stroke={tone.muscleLine} {...line(0.8)} />
        {muscleColour && <path d={smooth(GASTRO, true)} fill={muscleColour} fillOpacity={0.3} stroke="none" />}
        {[[4.6, 0], [5.6, 8], [5, 16], [3, 23]].map((p, i, a) => i < a.length - 1 && <path key={i} d={smooth([[p[0] - 1.6, p[1]], [a[i + 1][0] - 1.4, a[i + 1][1]]]) + smooth([[p[0] + 1.2, p[1] + 1], [a[i + 1][0] + 0.8, a[i + 1][1] + 0.6]])} fill="none" stroke={tone.muscleLine} strokeOpacity={0.55} {...line(0.45)} />)}
        <path d={smooth(ACHILLES)} fill="none" stroke={tone.pale} strokeOpacity={0.75} {...line(1.6)} />
      </g>}
    </g>
  </g>;
}
