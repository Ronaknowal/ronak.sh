import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* One ion channel in section, on its own, drawn exactly as MembranePatch draws its 'channel' proteins,
 * so that a drawing can lay a channel in its own colour over a MembranePatch (MembranePatch strokes all
 * its proteins in one colour).  Frame: MembranePatch's, with the channel's axis at x = 0: the bilayer's
 * midplane at y = 0, the outside of the cell above (y < 0), the head groups at y = ±4; the channel
 * stands proud of both faces (y -6.6 … 6.6) and is about 9 units wide.  Place it with `at` at the
 * same scale as the patch and at the protein's x.
 * state: 'open' (pore clear), 'closed' (the subunits' inner ends pinch the pore shut: the activation
 * gate) or 'inactivated' (open at the gate but plugged from inside by a tethered ball).
 * An open pore is drawn wider than in MembranePatch (half-gap 1.4 against 0.75), so that open and shut
 * channels read apart at small sizes.  Scale: as MembranePatch; a channel is about 10 nm tall. */

const HEAD = 4;
const ring = (x, y, r) => `M${(x + r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;

/** Landmarks: pore (its mouth outside), gate (the pore's inner end), middle. */
export function ionChannelPoint(name, at) {
  const local = { pore: [0, -HEAD - 2], gate: [0, HEAD + 1], middle: [0, 0] }[name];
  return place(local, at);
}

export function IonChannel({ at, state = 'open', stroke = tone.outline, fill = tone.white, water = tone.fluid }) {
  // open pores are drawn wider than MembranePatch's (1.4 against 0.75) so open and shut read apart when small
  // (the whole pore is widened by d when open, the outer faces by d / 2)
  const open = state !== 'closed', gap = open ? 1.4 : 0, d = open ? 0.6 : 0, wet = open ? gap + 0.3 : 1;
  const sub = side => {
    const x = q => side * q, top = -HEAD - 2.6, bot = HEAD + 2.4;
    return smooth([
      [x(0.9 + d), top], [x(3.9 + d / 2), top - 0.2], [x(4.5 + d / 2), -1], [x(4.1 + d / 2), bot], [x(gap + 0.5), bot + 0.2],
      [x(gap + 0.05), HEAD - 0.6], [x(0.95 + d), 0], [x(0.45 + d), -HEAD + 0.8], [x(0.8 + d), top + 0.6],
    ], true, 0.8);
  };
  return <g transform={transform(at)}>
    <path d={`M${-wet} ${-HEAD - 2.8}L${wet} ${-HEAD - 2.8}L${wet} ${HEAD + 2.8}L${-wet} ${HEAD + 2.8}Z`} fill={water} stroke="none" />
    <path d={`${sub(-1)}${sub(1)}`} fill={fill} stroke={stroke} {...line(0.9)} />
    {state === 'inactivated' && <g>
      <path d={smooth([[-4.4, HEAD + 2.6], [-3.6, HEAD + 5.4], [-1.2, HEAD + 5.2], [0, HEAD + 3.6]])} fill="none" stroke={stroke} {...line(0.8)} />
      <path d={ring(0, HEAD + 2.6, 1.15)} fill={fill} stroke={stroke} {...line(0.8)} />
    </g>}
  </g>;
}
