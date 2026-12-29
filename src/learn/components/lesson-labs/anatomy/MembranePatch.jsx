import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* A patch of cell membrane in section: a lipid bilayer running left to right from x = 0 to
 * x = `width`, its midplane at y = 0, the outside of the cell above (y < 0) and the cytoplasm below.
 * Each leaflet is a row of lipids: a round head group at the surface (y = ±4) and two fatty tails
 * reaching towards the midplane.  Proteins span the bilayer where `proteins` says, each
 * { x, kind, state }:
 *   kind 'channel'  an ion channel: two of its subunits seen in section, standing proud of both
 *                   faces, with a water-filled pore between them.  state 'open' (pore clear),
 *                   'closed' (the subunits' inner ends pinch the pore shut: the activation gate) or
 *                   'inactivated' (pore open at the gate but plugged from inside by a tethered ball).
 *   kind 'pump'     a pump (the Na⁺/K⁺-ATPase): a larger, solid protein with no open pore.
 * `ions`: [{ x, y, kind }] drawn as small circles; kind 'a' filled, 'b' open, so two species can be
 * told apart without colour (the drawing that uses the patch says which is which, and may pass
 * `ionColour`).  An ion placed at a pore's x with |y| < 4 sits in the pore.
 * Scale: a bilayer is about 4 nm thick and a channel about 10 nm tall; proteins and lipids are drawn
 * at roughly that ratio, ions larger than they are. */

const f = v => v.toFixed(2);
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0`;
const HEAD = 4, HR = 0.95, PITCH = 2.2, CH = 5; // head-group height, radius, spacing; half-width a channel clears

/** Landmarks: outside, inside (the solutions either side, at the middle), top, bottom (the two
 *  surfaces), protein (protein `index`'s middle), pore (the same, the pore's mouth outside),
 *  gate (the pore's inner end), at x = `x` when given instead of a protein. */
export function membranePoint(name, at, { width = 100, proteins = [], index = 0, x } = {}) {
  const px = x ?? proteins[index]?.x ?? width / 2;
  const local = {
    outside: [width / 2, -12], inside: [width / 2, 12], top: [px, -HEAD - HR], bottom: [px, HEAD + HR],
    protein: [px, 0], pore: [px, -HEAD - 2], gate: [px, HEAD + 1],
  }[name];
  return place(local, at);
}

export function MembranePatch({ at, width = 100, proteins = [], ions = [], solutions = true, fill = tone.tissue, outsideFill = tone.fluid, stroke = tone.outline, lipid = tone.faint, proteinFill = tone.white, ionColour = { a: tone.ink, b: tone.pale } }) {
  const clear = x => proteins.every(p => Math.abs(p.x - x) > (p.kind === 'pump' ? CH + 2.2 : CH));
  const heads = [], tails = [];
  for (let x = PITCH / 2; x < width; x += PITCH) {
    if (!clear(x)) continue;
    [-1, 1].forEach(s => {
      heads.push(ring(x, s * HEAD, HR));
      // two tails per lipid, slightly kinked, ending short of the midplane
      tails.push(`M${f(x - 0.4)} ${f(s * (HEAD - HR))}L${f(x - 0.5)} ${f(s * 2)}L${f(x - 0.3)} ${f(s * 0.4)}M${f(x + 0.4)} ${f(s * (HEAD - HR))}L${f(x + 0.45)} ${f(s * 2.2)}L${f(x + 0.2)} ${f(s * 0.5)}`);
    });
  }
  const protEls = proteins.map((p, i) => {
    if (p.kind === 'pump') {
      const d = smooth([[p.x - 4.6, -6.2], [p.x, -7.4], [p.x + 4.4, -6], [p.x + 6.4, -1], [p.x + 6, 4.8], [p.x + 3.4, 8.4], [p.x - 2.6, 8.6], [p.x - 6.4, 5], [p.x - 6.6, -1]], true);
      return <g key={i}>
        <path d={d} fill={proteinFill} stroke={stroke} {...line(0.9)} />
        <path d={smooth([[p.x - 0.4, -6.6], [p.x + 0.8, -1], [p.x - 0.6, 3], [p.x + 0.2, 8]])} fill="none" stroke={tone.faint} {...line(0.7)} />
      </g>;
    }
    const st = p.state ?? 'open';
    // each subunit: a rounded column from above the outer heads to below the inner heads; the pore
    // between them narrows at the selectivity filter near the outside and, when closed, at the inner end
    const gap = st === 'closed' ? 0 : 0.75;
    const sub = side => {
      const xin = q => p.x + side * q, top = -HEAD - 2.6, bot = HEAD + 2.4;
      return smooth([
        [xin(0.9), top], [xin(3.9), top - 0.2], [xin(4.5), -1], [xin(4.1), bot], [xin(gap + 0.5), bot + 0.2],
        [xin(gap + 0.05), HEAD - 0.6], [xin(0.95), 0], [xin(0.45), -HEAD + 0.8], [xin(0.8), top + 0.6],
      ], true, 0.8);
    };
    return <g key={i}>
      <path d={`${sub(-1)}${sub(1)}`} fill={proteinFill} stroke={stroke} {...line(0.9)} />
      {st === 'inactivated' && <g>
        <path d={smooth([[p.x - 4.4, HEAD + 2.6], [p.x - 3.6, HEAD + 5.4], [p.x - 1.2, HEAD + 5.2], [p.x, HEAD + 3.6]])} fill="none" stroke={stroke} {...line(0.8)} />
        <path d={ring(p.x, HEAD + 2.6, 1.15)} fill={proteinFill} stroke={stroke} {...line(0.8)} />
      </g>}
    </g>;
  });
  const ionEls = ions.map(({ x, y, kind = 'a' }, i) => <path key={i} d={ring(x, y, 1.05)} fill={kind === 'a' ? ionColour.a : tone.fluid} stroke={kind === 'a' ? 'none' : ionColour.b} {...line(0.8)} />);
  return <g transform={transform(at)}>
    {solutions && <path d={`M0 ${-HEAD - HR}L${f(width)} ${-HEAD - HR}L${f(width)} -16L0 -16Z`} fill={outsideFill} stroke="none" />}
    {solutions && <path d={`M0 ${HEAD + HR}L${f(width)} ${HEAD + HR}L${f(width)} 16L0 16Z`} fill={fill} stroke="none" />}
    {/* the bilayer's oily core, and water in the pores */}
    <path d={`M0 ${-HEAD}L${f(width)} ${-HEAD}L${f(width)} ${HEAD}L0 ${HEAD}Z`} fill={tone.fat} stroke="none" />
    <path d={proteins.filter(p => p.kind !== 'pump').map(p => `M${f(p.x - 1)} ${-HEAD - 2.6}L${f(p.x + 1)} ${-HEAD - 2.6}L${f(p.x + 1)} ${HEAD + 2.6}L${f(p.x - 1)} ${HEAD + 2.6}Z`).join('')} fill={outsideFill} stroke="none" />
    <path d={tails.join('')} fill="none" stroke={tone.dim} {...line(0.6)} />
    <path d={heads.join('')} fill={lipid} stroke="none" />
    {protEls}
    {ionEls}
  </g>;
}
