import { ellipse, place, smooth, transform, tube } from './geom.js';
import { line, tone } from './palette.js';

/* A laboratory mouse seen from above (dorsal view), as in a top-down camera over an arena.
 * Frame: the tip of the nose at (0, 0) and the animal facing UP (−y); the midline is x = 0, the
 * animal's right on +x (seen from above, its right is the viewer's right when it faces up); the root
 * of the tail at (0, 100), so 1 unit is about 1% of the head-and-body length (about 0.9 mm for an
 * adult mouse of 9 cm).  Turn it with `at.rotate` (degrees, clockwise on the page): the heading the
 * nose points along is then `rotate` degrees clockwise from up.
 * Drawn: the snout tapering to a dark nose, whiskers fanning to both sides, the eyes bulging at the
 * sides of the head, two large round ears behind them, the neck, the trunk widest over the belly and
 * narrowing to the hips, the four paws showing at the sides (hind feet longer, pointing back), and
 * the tail, about as long as the body, curving gently behind.  `tailCurl` (−1 … 1) bends the tail to
 * one side.  Faint lines mark the shoulder blades and the spine.
 * Implants: `headcap` draws a dental-cement cap on the skull between the ears with a connector on
 * top; `cableTo` (a point of this frame) adds the tether from the connector to that point.
 * Landmarks (rodentDorsalPoint): nose, eye (the right eye; { side: -1 } for the left), ear,
 * whiskerTip, skull (the top of the skull between the ears), headcap, connector, neck, shoulder,
 * back (the middle of the back), hip, forepaw, hindpaw, tailBase, tailTip, heading (a point 30
 * units ahead of the nose, for an arrow showing where the head points).
 * Proportions follow top-down photographs of adult laboratory mice; fur and digits are simplified. */

// right half of the outline, [half-width, y] from the nose back to the tail root
const HALF = [[0.9, 0], [2.4, 2.2], [4.3, 6], [6, 10], [7.5, 14], [8.4, 18], [8.8, 23], [8.9, 28], [9.6, 33], [11.6, 39], [13.4, 48], [14.6, 59], [15.1, 69], [14.4, 79], [12.2, 88], [8.6, 95], [4.4, 99.2], [2.8, 100.6]];
const OUTLINE = [...HALF.map(([w, y]) => [w, y]), ...HALF.slice().reverse().map(([w, y]) => [-w, y])];
const TAIL = c => [[0, 100], [1.5 * c, 112], [4.5 * c, 126], [4 * c, 142], [-1 * c, 158], [-6 * c, 173], [-5 * c, 186]];
const TAIL_W = [2.7, 2.2, 1.8, 1.4, 1.05, 0.75, 0.45];

function local(name, side = 1, curl = 1) {
  return {
    nose: [0, 0], eye: [6.9 * side, 13.2], ear: [10.4 * side, 21], whiskerTip: [20 * side, 0],
    skull: [0, 22.5], headcap: [0, 22.5], connector: [0, 22.5], neck: [0, 30], shoulder: [8 * side, 41],
    back: [0, 60], hip: [9 * side, 86], forepaw: [12.6 * side, 37], hindpaw: [16.6 * side, 90],
    tailBase: [0, 100], tailTip: TAIL(curl)[6], heading: [0, -30],
  }[name];
}

/** A named point of the animal's frame, in the frame of the drawing that placed it. */
export const rodentDorsalPoint = (name, at, { side = 1, tailCurl = 1 } = {}) => place(local(name, side, tailCurl), at);

const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

export function RodentDorsal({ at, tailCurl = 1, headcap = false, cableTo, fill = tone.skin, near = tone.skinNear, stroke = tone.outline, metal = tone.pale, cement = tone.white, highlight, highlightPart }) {
  const hl = part => (highlight && highlightPart === part ? highlight : undefined);
  const thin = { fill: 'none', stroke: tone.faint, ...line(0.6) };
  const sides = [1, -1];
  // paws: a fore paw with four short toes, a long hind foot pointing back and out
  const fore = s => tube([[11.2 * s, 35], [13 * s, 37.5], [13.6 * s, 40]], [1.9, 1.6, 1.2]);
  const hind = s => tube([[12.5 * s, 85], [15.6 * s, 89], [17.6 * s, 94.5]], [2.4, 2, 1.4]);
  const toes = s => [0, 1, 2, 3].map(k => `M${(12.2 + 0.7 * k) * s} ${34.4 + 0.5 * k}l${0.9 * s} ${-1.1}`).join('') + [0, 1, 2, 3, 4].map(k => `M${(16.3 + 0.55 * k) * s} ${94.2 + 0.25 * k}l${0.5 * s} ${1.5}`).join('');
  const whiskers = s => [-24, -12, -2, 8, 18, 28].map((a, i) => {
    const L = 15 + 4 * ((i * 7) % 3) / 2, r = (a * Math.PI) / 180, p0 = [2.6 * s, 4.6 + 0.35 * i];
    const p2 = [p0[0] + s * L * Math.cos(r), p0[1] + L * Math.sin(r) - 2], pm = [p0[0] + s * 0.5 * L * Math.cos(r - 0.08), p0[1] + 0.5 * L * Math.sin(r - 0.08) - 0.4];
    return smooth([p0, pm, p2]);
  }).join('');
  const conn = local('connector');
  return <g transform={transform(at)}>
    {/* tail and paws under the body */}
    <path d={tube(TAIL(tailCurl), TAIL_W)} fill={hl('tail') ?? near} stroke={stroke} {...line(0.8)} />
    {sides.map(s => <path key={`f${s}`} d={fore(s)} fill={near} stroke={stroke} {...line(0.7)} />)}
    {sides.map(s => <path key={`h${s}`} d={hind(s)} fill={near} stroke={stroke} {...line(0.7)} />)}
    <path d={sides.map(toes).join('')} fill="none" stroke={tone.faint} {...line(0.45)} />
    {/* ears behind the head, then the body over them */}
    {sides.map(s => <path key={`e${s}`} d={smooth(ellipse(10.4 * s, 21, 5.6, 6.4, 0, 360, 28, 18 * s), true)} fill={hl('ear') ?? near} stroke={stroke} {...line(0.85)} />)}
    {sides.map(s => <path key={`ei${s}`} d={smooth(ellipse(11 * s, 21.2, 3.3, 4.2, 0, 360, 24, 18 * s), true)} {...thin} />)}
    <path d={smooth(OUTLINE, true)} fill={hl('body') ?? fill} stroke={stroke} {...line(1)} />
    {/* shoulder blades, spine and the haunches, faintly */}
    <path d={sides.map(s => smooth([[3.5 * s, 36], [7.5 * s, 41], [8.5 * s, 49]])).join('')} {...thin} />
    <path d={smooth([[0, 34], [0, 60], [0, 92]])} fill="none" stroke={tone.dim} {...line(0.5)} />
    <path d={sides.map(s => smooth([[6 * s, 76], [11 * s, 82], [11.5 * s, 91]])).join('')} {...thin} />
    {/* head: eyes at the sides, nose tip, whiskers */}
    {sides.map(s => <path key={`y${s}`} d={smooth(ellipse(6.9 * s, 13.2, 1.5, 2.3, 0, 360, 20), true)} fill={hl('eye') ?? tone.fluid} stroke={stroke} {...line(0.7)} />)}
    <path d={ring(0, 1.1, 1.05)} fill={tone.dim} stroke="none" />
    <path d={sides.map(whiskers).join('')} fill="none" stroke={tone.faint} {...line(0.4)} />
    {headcap && <g>
      <path d={smooth(ellipse(0, 22.8, 6.6, 7.4, 0, 360, 28), true)} fill={cement} stroke={tone.faint} {...line(0.7)} />
      <path d={`M-3 ${conn[1] - 2.6}h6v5.2h-6Z`} fill={hl('headcap') ?? metal} stroke={tone.outline} {...line(0.6)} />
      {cableTo && <path d={smooth([conn, [(conn[0] + cableTo[0]) / 2 + 3, (conn[1] + cableTo[1]) / 2], cableTo])} fill="none" stroke={tone.outline} {...line(1.1)} />}
    </g>}
  </g>;
}
