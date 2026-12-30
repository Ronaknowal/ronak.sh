import { ellipse, place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A slice of brain kept alive in a dish, seen obliquely from above: a round glass (or plastic)
 * dish with its wall and rim, filled with culture medium or oxygenated saline, and a thin slice of
 * tissue lying on a mesh (a membrane insert) in it.  Frame: the centre of the dish's floor at
 * (0, 0); the dish is `r` units in radius (default 20), seen at a slant so that it looks `r` wide
 * and 0.36 r deep, with a wall `wall` units high (default 5).
 * `slice` 'mouse' (default): a coronal slice of a mouse brain, both hemispheres, with the cortex
 * round its edge, the hippocampus and the ventricles faint; 'cortex': a block of human cortex from
 * surgery, a gyrus with its grey matter round white matter.  `sliceColour` washes the slice.
 * Landmarks (dishPoint): centre, slice (the middle of the slice), rim (the near rim, front),
 * rimBack, wall (the left wall), medium (the surface of the liquid, front).
 * Not to scale: a slice is 0.3–0.4 mm thick and about 6 mm across in a 35 mm dish; it is drawn
 * larger relative to the dish. */

const K = 0.36;

export function dishPoint(name, at, { r = 20, wall = 5 } = {}) {
  const local = { centre: [0, 0], slice: [0, -0.6], rim: [0, r * K - wall], rimBack: [0, -r * K - wall], wall: [-r, -wall / 2], medium: [0, r * K * 0.92 - wall * 0.6] }[name] ?? [0, 0];
  return place(local, at);
}

const MOUSE = [[0, -6.4], [4, -6.2], [7.6, -4.6], [9.6, -1.6], [9.6, 1.6], [7.6, 4.2], [4.6, 5.4], [1.4, 4.6], [0, 4.2], [-1.4, 4.6], [-4.6, 5.4], [-7.6, 4.2], [-9.6, 1.6], [-9.6, -1.6], [-7.6, -4.6], [-4, -6.2]];
const GYRUS = [[-9, 3.6], [-8.4, -1], [-6.6, -4.6], [-3, -6.2], [0.6, -5.6], [3.6, -6.4], [7.2, -5.2], [9.2, -1.6], [9, 3.4], [3, 4.6], [-3, 4.4]];

export function CultureDish({ at, r = 20, wall = 5, slice = 'mouse', sliceColour, glass = tone.outline, medium = tone.fluid }) {
  const ry = r * K;
  const floor = ellipse(0, 0, r, ry, 0, 360, 48), rim = ellipse(0, -wall, r, ry, 0, 360, 48), surf = ellipse(0, -wall * 0.6, r * 0.97, ry * 0.97, 0, 360, 48);
  const front = ellipse(0, 0, r, ry, 0, 180, 24), frontTop = ellipse(0, -wall, r, ry, 180, 0, 24);
  const s = r / 20, squash = pts => pts.map(([x, y]) => [x * s, y * s * K * 1.2 - 0.6]);
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.55) };
  return <g transform={transform(at)}>
    {/* the floor and the back of the wall */}
    <path d={smooth(floor, true)} fill={medium} stroke={glass} {...line(0.7)} />
    {/* the mesh the slice lies on */}
    <path d={smooth(ellipse(0, -0.4, r * 0.62, ry * 0.62, 0, 360, 36), true)} fill="none" stroke={tone.faint} strokeDasharray="0.9 1" {...line(0.5)} />
    {/* the slice */}
    {slice === 'mouse' ? <g>
      <path d={smooth(squash(MOUSE), true)} fill={tone.grey} stroke={tone.outline} {...line(0.7)} />
      {sliceColour && <path d={smooth(squash(MOUSE), true)} fill={sliceColour} fillOpacity={0.35} stroke="none" />}
      <path d={smooth(squash([[0, -6.2], [0, 4.2]]))} {...thin} />
      <path d={smooth(squash([[-8, -3.6], [-6, -1.6], [-6.4, 2.4]])) + smooth(squash([[8, -3.6], [6, -1.6], [6.4, 2.4]]))} {...thin} />
      <path d={smooth(squash([[-5.4, -2.6], [-3, -3.4], [-1.6, -1.6], [-3, 0.2]])) + smooth(squash([[5.4, -2.6], [3, -3.4], [1.6, -1.6], [3, 0.2]]))} {...thin} />
    </g> : <g>
      <path d={smooth(squash(GYRUS), true)} fill={tone.grey} stroke={tone.outline} {...line(0.7)} />
      {sliceColour && <path d={smooth(squash(GYRUS), true)} fill={sliceColour} fillOpacity={0.35} stroke="none" />}
      <path d={smooth(squash([[-5.6, 3.6], [-5, -0.6], [-3.4, -2.6], [0, -2.4], [3.6, -2.8], [5.6, -0.8], [5.8, 3.4]]))} fill={tone.white} fillOpacity={0.8} stroke={tone.faint} {...line(0.55)} />
    </g>}
    {/* the liquid's surface, a faint highlight */}
    <path d={smooth(ellipse(0, -wall * 0.6, r * 0.97, ry * 0.97, 200, 250, 8))} fill="none" stroke={tone.pale} strokeOpacity={0.35} {...line(0.6)} />
    <path d={smooth(surf, true)} fill="none" stroke={tone.dim} {...line(0.5)} />
    {/* the rim and the near wall, drawn over everything */}
    <path d={smooth(rim, true)} fill="none" stroke={glass} {...line(0.9)} />
    <path d={`${smooth(front)}L${frontTop[0][0]} ${frontTop[0][1]}${smooth(frontTop).replace(/^M[^C]*/, '')}Z`} fill={tone.pale} fillOpacity={0.06} stroke={glass} {...line(0.9)} />
  </g>;
}
