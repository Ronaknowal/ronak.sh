import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* The brain seen from the side (lateral view), drawn in its own frame with the frontal pole
 * at the left (x ≈ 2) and the occipital pole at the right (x ≈ 119); the top of the hemisphere
 * is at y = 0, the medulla leaves the frame at y ≈ 103.  `flip` turns it to face right.
 * Landmarks: the four lobes, the lateral (Sylvian) fissure, the central sulcus with the
 * precentral (motor) gyrus in front of it and the postcentral (sensory) gyrus behind it,
 * the cerebellum under the occipital lobe and the brainstem (pons and medulla).
 * Proportions follow a standard atlas view; folds other than the main sulci are simplified. */

const outline = [[2, 42], [4, 28], [12, 15], [24, 6], [40, 1.2], [58, 0], [76, 2.6], [92, 9.5], [106, 20], [115, 32], [119.5, 45], [116, 53], [108, 57.5], [97, 60], [84, 63.5], [68, 66.5], [53, 67.8], [44, 66.6], [37, 63.5], [32.5, 59], [30.6, 54.5], [32.4, 51.9], [27, 52.7], [17, 52.2], [8, 48.8]];
const sylvian = [[32.4, 51.9], [42, 50], [54, 47.5], [66, 44.5], [75, 41.5], [80, 38.5], [82, 34.5]];
const central = [[63, 0.4], [61, 6], [59.6, 10], [58, 14.5], [56.8, 18.5], [54.6, 22.5], [53.4, 27], [50.8, 31], [49.6, 35.5], [47.2, 40], [45.6, 44.8]];
const precentral = [[50.5, 1.1], [48.5, 9], [46.5, 15], [44, 22], [40.5, 29], [38, 36], [35.5, 42], [34.2, 46.8]];
const postcentral = [[75, 2.4], [72.5, 10], [70, 17], [67.5, 24], [64.5, 31], [61.5, 37], [58.4, 42.6]];
// secondary sulci: drawn with a slight undulation (see wavy), simplified from an atlas view
const folds = [
  [[45, 12.5], [38, 13.5], [31, 13], [24, 15.5], [16, 19], [10, 23.5]],     // superior frontal sulcus
  [[41.5, 28.5], [35, 29.5], [28, 28.8], [21, 31.5], [13, 34], [7, 37]],   // inferior frontal sulcus
  [[30, 13.5], [27, 7.5]], [[19, 17], [17, 10.5]], [[24, 30.2], [22.5, 23.5]], [[15, 33.5], [16, 27]], [[29, 29], [31, 21]], [[36, 13.2], [37, 20]],
  [[12, 40.5], [20, 42], [27, 44.5]], [[10, 46], [17, 48.3]],                // orbital and opercular folds
  [[37, 49.6], [35, 44.2]], [[37, 49.6], [30.5, 47.2]],                    // the two short rami of the fissure
  [[69, 22], [76, 22.8], [83, 25], [90, 25.4], [97, 28.5], [105, 33.5]],    // intraparietal sulcus
  [[80, 7.5], [84, 14], [82.5, 19.5]], [[93, 12], [96, 18.5]], [[101, 18], [102, 24]],
  [[76, 31.5], [82, 31], [86.5, 35.5], [86, 41.5]],                          // around the end of the fissure (supramarginal)
  [[91, 33], [96, 37.5], [99, 44], [98, 50]],                                // around the end of the temporal sulcus (angular)
  [[38.5, 59.6], [46, 58.4], [53, 57.2], [61, 55.8], [69, 53.4], [77, 51.2], [85, 47.5], [91.5, 43]], // superior temporal sulcus
  [[45, 64.3], [53, 63], [61, 62.6], [70, 60.4], [79, 58.6], [88, 56.6], [95, 55]],                   // inferior temporal sulcus
  [[104, 38.5], [108, 43], [112.5, 48.5]], [[103, 48.5], [109, 52.5]], [[111, 30], [114, 37]],         // occipital sulci
];
const cerebellum = [[79, 64.5], [92, 62.6], [106, 60], [115, 61.5], [120, 69], [117.5, 78.5], [107, 86.5], [93, 88.2], [83, 84.6], [78, 76]];
const folia = [
  [[80.5, 68.5], [96, 65.6], [111, 64], [118.5, 66.8]],
  [[79.4, 72.5], [97, 69.6], [119.4, 71.4]],
  [[79, 76.5], [99, 74.2], [118.8, 75.6]],
  [[80.5, 80.5], [100, 78.6], [116.5, 79.6]],
  [[84, 84], [101, 82.8], [112, 83.2]],
];
const brainstem = [[66, 66.8], [62.4, 71.5], [62, 77], [64, 81.5], [68, 84.6], [69.6, 91], [70.6, 103], [78.6, 103], [78, 92], [78.8, 84], [78.3, 75], [77.5, 67]];
const groove = [[63.6, 81], [68, 83], [72, 83.5]];

/** A gently undulating copy of a sulcus, so that folds read as folds and not as rulings. */
const wavy = (points, amp = 0.7) => points.map((q, i) => {
  if (i === 0 || i === points.length - 1) return q;
  const a = points[i - 1], b = points[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, k = (i % 2 ? 1 : -1) * amp;
  return [q[0] - k * dy / n, q[1] + k * dx / n];
});

/** Closed region between two sulci, bounded by the top margin and the fissure. */
const strip = (front, back) => [...front, ...back.slice().reverse()];

/** Points of the brain's frame by name. */
export const BRAIN = {
  outline, sylvian, central, precentral, postcentral, cerebellum, brainstem,
  // on the surface of each strip, where the hand area roughly lies (about a third of the way down)
  motor: [49.5, 13], sensory: [64.5, 15],
  motorTop: [55.5, 2], sensoryTop: [68, 3],
  stemBottom: [75, 103],
  frontal: [22, 30], parietal: [86, 18], temporal: [62, 60], occipital: [108, 44],
};
export const brainPoint = (name, at) => place(BRAIN[name], at);

/** `strips`: { motor: colour, sensory: colour } fills the two strips of cortex either side of
 *  the central sulcus; `lobes`: true tints the four lobes faintly apart (for a labelled view). */
export function BrainLateral({ at, strips = {}, stripOpacity = 0.3, showStem = true, showCerebellum = true, fill = tone.grey, stroke = tone.outline, width = 1.1 }) {
  const thin = { ...line(0.8), stroke: tone.faint, fill: 'none' };
  return <g transform={transform(at)}>
    {showStem && <g><path d={smooth(brainstem, true)} fill={tone.tissue} stroke={stroke} {...line(width)} /><path d={smooth(groove)} fill="none" stroke={tone.faint} {...line(0.7)} /></g>}
    {showCerebellum && <g>
      <path d={smooth(cerebellum, true)} fill={tone.tissue} stroke={stroke} {...line(width)} />
      {folia.map((p, i) => <path key={i} d={smooth(p)} fill="none" stroke={tone.dim} {...line(0.7)} />)}
    </g>}
    <path d={smooth(outline, true)} fill={fill} stroke={stroke} {...line(width)} />
    {strips.motor && <path d={smooth(strip(precentral, wavy(central, 0.5)), true, 0.6)} fill={strips.motor} fillOpacity={stripOpacity} stroke="none" />}
    {strips.sensory && <path d={smooth(strip(wavy(central, 0.5), postcentral), true, 0.6)} fill={strips.sensory} fillOpacity={stripOpacity} stroke="none" />}
    {folds.map((p, i) => <path key={i} d={smooth(wavy(p))} {...thin} />)}
    <path d={smooth(precentral)} {...thin} />
    <path d={smooth(postcentral)} {...thin} />
    <path d={smooth(wavy(central, 0.5))} fill="none" stroke={tone.outline} {...line(1.1)} />
    <path d={smooth(sylvian)} fill="none" stroke={tone.outline} {...line(1.1)} />
  </g>;
}
