import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A squid (Loligo, the animal of the giant-axon experiments) seen from above (dorsal view), the
 * arms to the LEFT (`flip` turns it to face right) and the mantle running back to the right.
 * Frame: the midline on y = 0; the tips of the eight arms at x ≈ 2, the head with its two eyes
 * bulging at the sides at x ≈ 31, the collar (the mantle's front edge) at x ≈ 38, the mantle
 * tapering to its pointed tip at x = 100, with the two fins forming an arrowhead over its last third.
 * The two tentacles, longer than the arms, end in clubs at x ≈ −8.  About 100 units from the arm
 * tips to the mantle tip; the mantle is about 9 units wide either side at its widest.
 * Drawn as if the dorsal mantle wall were clear: the brain between the eyes, the pallial nerve
 * from it back to the stellate ganglion on each side of the mantle (x ≈ 46), and from each
 * ganglion the stellar nerves fanning back along the mantle wall; the hindmost and longest holds
 * the largest giant axon, drawn thickest (`axonColour` paints it on both sides, `axonSide` 1 or −1
 * on one side only).  The gladius (the pen) runs faintly down the midline; chromatophores are a
 * faint stipple.
 * Landmarks (squidPoint): armTip, tentacleClub, head, eye (the right eye, y > 0; { side: -1 } for
 * the left), brain, collar, mantle (the middle of the mantle), fin (the right fin's outer corner),
 * tip, ganglion (the right stellate ganglion), giantAxon (a point a fraction `t` along the right
 * giant axon, from the ganglion, default 0.6), giantAxonEnd.
 * Proportions follow textbook drawings of Loligo; arms, suckers and the fin's shape are
 * simplified, and the nerves are drawn far thicker than they are. */

const MANTLE = [[38, -7], [44, -9], [54, -9.4], [64, -8.8], [74, -7.2], [84, -5], [93, -2.4], [100, 0], [93, 2.4], [84, 5], [74, 7.2], [64, 8.8], [54, 9.4], [44, 9], [38, 7]];
const halfWidth = x => { // the mantle's half-width at x (its outline, for points on the wall)
  for (let i = 0; i < 7; i += 1) { const [x0, y0] = MANTLE[i], [x1, y1] = MANTLE[i + 1]; if (x >= x0 && x <= x1) return -(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); }
  return 0;
};
const FIN = [[64, -8.8], [72, -14], [82, -19.5], [88, -17], [94, -9], [100, 0]];
const HEAD = [[38, -6.6], [35, -7.4], [32, -8], [28, -7.2], [25, -5.2], [24, 0], [25, 5.2], [28, 7.2], [32, 8], [35, 7.4], [38, 6.6]];
const ARMS = [[-5.4, 4], [-3.6, 2.4], [-1.6, 3], [0.4, 2.6], [2.2, 2.2], [4, 3.6]];   // [offset at the head, tip x]
const GANGLION = [46, 5.2];
const STELLAR = [56, 66, 76, 86, 95];

/** Point along the right giant axon (the last stellar nerve) at fraction t from the ganglion. */
const axonPath = side => {
  const end = [95, side * (halfWidth(95) - 1.1)], g = [GANGLION[0], side * GANGLION[1]];
  return [g, [60, side * (halfWidth(60) - 1.6)], [78, side * (halfWidth(78) - 1.4)], end];
};

const LOCAL = {
  armTip: [2, 0], tentacleClub: [-7, 1.8], head: [30, 0], brain: [31.5, 0], collar: [38, 0], mantle: [66, 0],
  fin: [82, 19.5], tip: [100, 0], ganglion: GANGLION, giantAxonEnd: [95, halfWidth(95) - 1.1],
};

export function squidPoint(name, at, { side = 1, t = 0.6 } = {}) {
  let p;
  if (name === 'eye') p = [31, side * 8.2];
  else if (name === 'giantAxon') {
    const P = axonPath(side), n = P.length - 1, s = Math.max(0, Math.min(1, t)) * n, i = Math.min(n - 1, Math.floor(s)), u = s - i;
    p = [P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u];
  } else {
    const q = LOCAL[name] ?? [0, 0];
    p = [q[0], side < 0 ? -q[1] : q[1]];
  }
  return place(p, at);
}

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${(-2 * r).toFixed(2)} 0a${r} ${r} 0 1 0 ${(2 * r).toFixed(2)} 0`;

export function Squid({ at, axonColour, axonSide = 0, nerveColour = tone.pale, fill = tone.skin, stroke = tone.outline, finFill = tone.skinNear }) {
  const mirror = pts => pts.map(([x, y]) => [x, -y]);
  // arms: tapering tubes from the front of the head to their tips, fanning a little
  const arms = ARMS.map(([dy, tip], i) => {
    const y0 = dy, y1 = dy * 1.7 + (i % 2 ? 0.6 : -0.6);
    return tube([[25, y0], [14, (y0 + y1) / 2 + Math.sin(i) * 0.6], [tip, y1]], [1.25, 0.75, 0.25], [1.25, 0.75, 0.25]);
  });
  const tentacles = [-1, 1].map(s => tube([[25, s * 1], [10, s * 2.2], [-2, s * 2.2]], [0.55, 0.4, 0.35], [0.55, 0.4, 0.35]));
  const clubs = [-1, 1].map(s => smooth(ellipse(-6, s * 2.2, 4.2, 1.5, 0, 360, 20, s * -6), true));
  const suckers = [-1, 1].map(s => Array.from({ length: 5 }, (_, k) => ring(-9 + k * 1.6, s * 2.2, 0.35)).join('')).join('');
  // chromatophores: a fixed faint stipple on the mantle and head
  let dots = '';
  for (let k = 0; k < 70; k += 1) {
    const x = 40 + ((k * 37) % 58), y = (((k * 53) % 17) / 17 - 0.5) * 2 * (halfWidth(x) - 1.2);
    if (halfWidth(x) > 2) dots += ring(x, y, 0.32);
  }
  const nerves = side => {
    const g = [GANGLION[0], side * GANGLION[1]];
    return STELLAR.slice(0, -1).map(x => smooth([g, [(g[0] + x) / 2, side * (GANGLION[1] + halfWidth(x) - 1.4) / 2 + side * 0.6], [x, side * (halfWidth(x) - 1.3)]])).join('');
  };
  const paint = side => (axonColour && (axonSide === 0 || axonSide === side) ? axonColour : nerveColour);
  return <g transform={transform(at)}>
    {/* fins behind the mantle */}
    {[FIN, mirror(FIN)].map((F, i) => <path key={i} d={`${smooth(F)}L${F[0][0]} ${F[0][1]}Z`} fill={finFill} stroke={stroke} {...line(0.9)} />)}
    {/* tentacles and arms */}
    {tentacles.map((d, i) => <path key={`t${i}`} d={d} fill={fill} stroke={stroke} {...line(0.7)} />)}
    {clubs.map((d, i) => <path key={`c${i}`} d={d} fill={fill} stroke={stroke} {...line(0.8)} />)}
    <path d={suckers} fill="none" stroke={tone.faint} {...line(0.5)} />
    {arms.map((d, i) => <path key={`a${i}`} d={d} fill={fill} stroke={stroke} {...line(0.75)} />)}
    {/* head with the eyes bulging at the sides */}
    <path d={smooth(HEAD)} fill={fill} stroke={stroke} {...line(1)} />
    {[1, -1].map(s => <g key={`e${s}`}>
      <path d={smooth(ellipse(31, s * 8.2, 3.6, 2.4, 0, 360, 24), true)} fill={tone.muscle} stroke={stroke} {...line(0.9)} />
      <path d={ring(31.4, s * 8.6, 1.2)} fill={tone.fluid} stroke="none" />
    </g>)}
    {/* the mantle, with the collar at its front edge */}
    <path d={smooth(MANTLE)} fill={fill} stroke={stroke} {...line(1.1)} />
    <path d={`M38 -7Q36.4 0 38 7`} fill="none" stroke={stroke} {...line(0.9)} />
    <path d={dots} fill={tone.faint} fillOpacity={0.5} stroke="none" />
    {/* the gladius down the midline */}
    <path d="M39 0L97 0" fill="none" stroke={tone.faint} strokeOpacity={0.6} {...line(0.6)} />
    {/* the nervous system seen through the dorsal wall */}
    <path d={ring(31.5, 0, 2.2)} fill={tone.white} stroke={nerveColour} {...line(0.7)} />
    {[1, -1].map(s => <g key={`n${s}`}>
      <path d={smooth([[33, s * 1.4], [39, s * 3.6], [GANGLION[0] - 1, s * GANGLION[1]]])} fill="none" stroke={nerveColour} {...line(0.8)} />
      <path d={nerves(s)} fill="none" stroke={nerveColour} {...line(0.7)} />
      <path d={smooth(axonPath(s))} fill="none" stroke={paint(s)} {...line(1.8)} />
      <path d={ring(GANGLION[0], s * GANGLION[1], 1.4)} fill={tone.white} stroke={nerveColour} {...line(0.8)} />
    </g>)}
  </g>;
}
