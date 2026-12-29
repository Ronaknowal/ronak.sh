import { place, smooth, transform } from './geom.js';
import { line, tone } from './palette.js';

/* An EEG cup electrode on the skin, seen from the side: a small metal cup (silver/silver chloride
 * or gold) with a hole in its crown, pressed onto a dab of conductive paste on the scalp, its lead
 * wire leaving the back of the cup.  Frame: the middle of the cup's rim, where paste meets skin,
 * at (0, 0); the cup rises along −y (turn it with `at.rotate` so that it stands normal to the
 * skin).  The cup is `size` units across (default 10, i.e. 10 mm at 1 unit = 1 mm).  `lead` is the
 * list of points the wire follows from the cup (default a short curl up and back); `colour` paints
 * the cup and the wire (for a drawing that discusses the electrode); `paste` false leaves out the
 * paste.
 * Landmarks (scalpElectrodePoint): contact (the middle of the rim, on the skin), cup (the crown),
 * hole, lead (the wire's end).
 * Scale: real cups are 6–10 mm across; at the scale of a whole head they are drawn larger, so that
 * they read. */

const f = v => v.toFixed(2);

export function scalpElectrodePoint(name, at, { size = 10, lead } = {}) {
  const s = size / 10, wire = lead ?? [[2.6 * s, -4.6 * s], [6 * s, -7.4 * s], [11 * s, -8.6 * s], [16 * s, -8 * s]];
  const local = { contact: [0, 0], cup: [0, -4.8 * s], hole: [0, -5.1 * s], lead: wire[wire.length - 1] }[name] ?? [0, 0];
  return place(local, at);
}

export function ScalpElectrode({ at, size = 10, lead, colour, paste = true, metal = tone.pale, stroke = tone.outline }) {
  const s = size / 10, r = 5 * s;
  const wire = lead ?? [[2.6 * s, -4.6 * s], [6 * s, -7.4 * s], [11 * s, -8.6 * s], [16 * s, -8 * s]];
  const cup = `M${f(-r)} 0C${f(-r)} ${f(-3.2 * s)} ${f(-2.8 * s)} ${f(-4.8 * s)} 0 ${f(-4.8 * s)}C${f(2.8 * s)} ${f(-4.8 * s)} ${f(r)} ${f(-3.2 * s)} ${f(r)} 0`;
  const inner = `M${f(-r + 0.9 * s)} 0C${f(-r + 0.9 * s)} ${f(-2.6 * s)} ${f(-2.3 * s)} ${f(-3.9 * s)} 0 ${f(-3.9 * s)}C${f(2.3 * s)} ${f(-3.9 * s)} ${f(r - 0.9 * s)} ${f(-2.6 * s)} ${f(r - 0.9 * s)} 0`;
  return <g transform={transform(at)}>
    {/* paste filling the cup and squeezed out a little round its rim */}
    {paste && <path d={`M${f(-r - 1.6 * s)} 0.3Q${f(-r)} ${f(-1.4 * s)} ${f(-r + 0.9 * s)} 0${inner.slice(inner.indexOf('C'))}Q${f(r)} ${f(-1.4 * s)} ${f(r + 1.6 * s)} 0.3Z`} fill={tone.white} stroke={tone.faint} {...line(0.6)} />}
    {/* the metal cup, its rim resting in the paste, with the hole in its crown */}
    <path d={cup} fill="none" stroke={colour ?? metal} {...line(1.6)} />
    <path d={`M${f(-0.9 * s)} ${f(-4.75 * s)}h${f(1.8 * s)}`} fill="none" stroke={tone.fluid} {...line(1.2)} />
    {/* the lead, insulated, leaving the back of the cup */}
    <path d={smooth([[1.6 * s, -4.4 * s], ...wire])} fill="none" stroke={colour ?? stroke} {...line(1.3)} />
  </g>;
}
