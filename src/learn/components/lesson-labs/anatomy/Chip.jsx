import { place, poly, transform } from './geom.js';
import { line, tone } from './palette.js';

/* Electronics drawn as the objects themselves: an integrated circuit in its package, a printed
 * circuit board, a recording headstage, a computer's open case and a monitor.  Units as in the lesson
 * canvases (a label is 10 units tall); placed with `at` like the rest of the kit.
 *  ChipPackage  a chip seen from above, centred at (0, 0), body `w` × `h`.  kind 'qfp' (default):
 *               gull-wing leads on all four sides (`pins` per side); 'soic': leads on the left and
 *               right sides only.  A dot marks pin 1 at the upper left.  `die`: the lid cut away
 *               (a fraction `die` of the body) to show the silicon die with its bond wires to the
 *               lead frame; `cores` = [columns, rows] draws the die's array of cores and `highlight`
 *               = [column, row] fills one core with `highlightColour`; `dieAt` moves the die's centre
 *               off the package's centre; `lead` sets the length of the leads.
 *               Landmarks: centre, pin1, top, bottom, left, right (the middle of each edge, on the
 *               lead tips), die (the die's upper-left corner), dieSize (its side, as [s, s]),
 *               core (needs `index` = [column, row]: that core's centre).
 *  PCB          a printed circuit board, upper-left corner at (0, 0), `w` × `h`, with rounded
 *               corners, plated mounting holes (`holes`), copper traces drawn faintly (`traces`, a
 *               list of point lists in the board's frame) and, with `fingers`, an edge connector of
 *               gold fingers along the lower edge.  Landmarks: corner, centre, hole0 … hole3, edge.
 *  Headstage    a small recording headstage seen face-on: a board `w` × `h` (upper-left corner at
 *               (0, 0)) carrying the amplifier chip (`chip` false leaves its place free, for a
 *               drawing that puts the amplifier symbol there), an electrode connector (a nano-strip:
 *               a plastic housing with a row of `contacts`) on the lower edge (`connector` 'bottom')
 *               or the left edge ('left'), and the cable connector on the right edge.
 *               Landmarks: in (the electrode connector's outer face, centre), inFirst, inLast (its
 *               first and last contacts on that face), out (the cable connector's outer end), chip
 *               (the chip's centre), gnd (the ground pad at the lower right corner).
 *  Enclosure    a desktop computer with its side panel off, upper-left corner at (0, 0), `w` × `h`:
 *               the case wall, a fan at the upper back, the power supply at the lower back, vents,
 *               and the power cord leaving the back.  Its inside is left empty for the board.
 *               Landmarks: inside (upper-left corner of the free space), insideSize, cord (the end of
 *               the power cord), fan (its centre).
 *  Monitor      a computer screen on a stand, the screen's upper-left corner at (0, 0), `w` wide with
 *               a 16 : 10 screen; `trace` draws a recorded trace on the screen.  Landmarks: screen
 *               (centre of the screen), base (the foot of the stand), left, right (the screen's edges,
 *               half way down).
 * Colours: the package body is tone.grey with tone.outline edges; leads, fingers and pads tone.pale;
 * the board tone.tissue with tone.faint traces.  `stroke` and `fill` props recolour the outline. */

const f = v => Math.round(v * 100) / 100;
const rect = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${f(-2 * r)} 0a${r} ${r} 0 1 0 ${f(2 * r)} 0`;

/* ------------------------------------------------------------------ chip package */

function packageGeometry({ w = 40, h = 40, kind = 'qfp', die = 0, cores = null, lead, dieAt = [0, 0] }) {
  const sides = kind === 'soic' ? ['left', 'right'] : ['top', 'right', 'bottom', 'left'];
  const ds = die ? Math.min(w, h) * die : 0;
  return { lead: lead ?? Math.min(w, h) * 0.09, sides, ds, dx: dieAt[0] - ds / 2, dy: dieAt[1] - ds / 2, cores };
}

export function chipPoint(name, at, opts = {}) {
  const { w = 40, h = 40, index = [0, 0] } = opts, g = packageGeometry(opts);
  const [c, r] = g.cores ?? [1, 1], cw = g.ds / c, ch = g.ds / r;
  const local = {
    centre: [0, 0], pin1: [-w / 2 + 4, -h / 2 + 4], top: [0, -h / 2 - g.lead], bottom: [0, h / 2 + g.lead],
    left: [-w / 2 - g.lead, 0], right: [w / 2 + g.lead, 0], die: [g.dx, g.dy], dieSize: [g.ds, g.ds],
    core: [g.dx + cw * (index[0] + 0.5), g.dy + ch * (index[1] + 0.5)],
  }[name];
  return name === 'dieSize' ? local.map(v => v * (at?.scale ?? 1)) : place(local, at);
}

export function ChipPackage({ at, w = 40, h = 40, pins = 8, kind = 'qfp', die = 0, dieAt = [0, 0], lead, cores = null, highlight = null, highlightColour = tone.ink, stroke = tone.outline, body = tone.grey, leadColour = tone.pale }) {
  const g = packageGeometry({ w, h, kind, die, cores, lead, dieAt }), out = [], wires = [];
  // leads: short flat feet along each side
  g.sides.forEach(side => {
    const along = side === 'top' || side === 'bottom' ? w : h, n = pins, pitch = along * 0.8 / n, lw = pitch * 0.48;
    for (let i = 0; i < n; i += 1) {
      const u = -along * 0.4 + pitch * (i + 0.5);
      const r = side === 'top' ? [u - lw / 2, -h / 2 - g.lead, lw, g.lead] : side === 'bottom' ? [u - lw / 2, h / 2, lw, g.lead]
        : side === 'left' ? [-w / 2 - g.lead, u - lw / 2, g.lead, lw] : [w / 2, u - lw / 2, g.lead, lw];
      out.push(rect(...r));
      if (g.ds) {
        // a bond wire from the lead frame at the edge of the cavity to a pad on the die
        const cxd = g.dx + g.ds / 2, cyd = g.dy + g.ds / 2, k = g.ds / along, e = 2.6;
        const pad = side === 'top' ? [cxd + u * k * 0.9, g.dy] : side === 'bottom' ? [cxd + u * k * 0.9, g.dy + g.ds] : side === 'left' ? [g.dx, cyd + u * k * 0.9] : [g.dx + g.ds, cyd + u * k * 0.9];
        const inner = side === 'top' ? [cxd + u * k * 1.08, g.dy - e] : side === 'bottom' ? [cxd + u * k * 1.08, g.dy + g.ds + e] : side === 'left' ? [g.dx - e, cyd + u * k * 1.08] : [g.dx + g.ds + e, cyd + u * k * 1.08];
        wires.push(poly([inner, pad]));
      }
    }
  });
  const coreCells = [];
  if (g.ds && cores) {
    const [c, r] = cores, cw = g.ds / c, ch = g.ds / r;
    for (let i = 0; i < c; i += 1) for (let j = 0; j < r; j += 1) coreCells.push({ i, j, d: rect(g.dx + cw * i + 0.6, g.dy + ch * j + 0.6, cw - 1.2, ch - 1.2) });
  }
  const lit = highlight && coreCells.find(q => q.i === highlight[0] && q.j === highlight[1]);
  return <g transform={transform(at)}>
    <path d={out.join('')} fill={leadColour} fillOpacity={0.75} stroke="none" />
    <rect x={f(-w / 2)} y={f(-h / 2)} width={f(w)} height={f(h)} rx={1.2} fill={body} stroke={stroke} {...line(1.2)} />
    {/* the moulded lid's bevel */}
    <rect x={f(-w / 2 + 1.6)} y={f(-h / 2 + 1.6)} width={f(w - 3.2)} height={f(h - 3.2)} rx={0.8} fill="none" stroke={tone.faint} strokeOpacity={0.6} {...line(0.6)} />
    <path d={ring(-w / 2 + 4, -h / 2 + 4, Math.min(1.6, Math.min(w, h) * 0.035))} fill={tone.faint} stroke="none" />
    {g.ds > 0 && <g>
      <rect x={f(g.dx - 3)} y={f(g.dy - 3)} width={f(g.ds + 6)} height={f(g.ds + 6)} rx={0.6} fill={tone.fluid} stroke={tone.faint} {...line(0.6)} />
      <path d={wires.join('')} fill="none" stroke={leadColour} strokeOpacity={0.55} {...line(0.5)} />
      <rect x={f(g.dx)} y={f(g.dy)} width={f(g.ds)} height={f(g.ds)} fill={tone.white} stroke={tone.outline} {...line(0.8)} />
      {coreCells.length > 0 && <path d={coreCells.map(q => q.d).join('')} fill={tone.grey} stroke={tone.faint} {...line(0.5)} />}
      {lit && <path d={lit.d} fill={highlightColour} fillOpacity={0.85} stroke={highlightColour} {...line(0.8)} />}
    </g>}
  </g>;
}

/* ------------------------------------------------------------------ circuit board */

const holesOf = (w, h, inset = 4) => [[inset, inset], [w - inset, inset], [w - inset, h - inset], [inset, h - inset]];

export function pcbPoint(name, at, { w = 120, h = 80 } = {}) {
  const holes = holesOf(w, h);
  const local = { corner: [0, 0], centre: [w / 2, h / 2], edge: [w / 2, h], ...Object.fromEntries(holes.map((p, i) => [`hole${i}`, p])) }[name];
  return place(local, at);
}

export function PCB({ at, w = 120, h = 80, holes = true, traces = [], fingers = 0, fill = tone.tissue, stroke = tone.outline, traceColour = tone.faint }) {
  const fw = fingers ? Math.min(3, w * 0.6 / fingers) : 0;
  return <g transform={transform(at)}>
    <rect x={0} y={0} width={f(w)} height={f(h)} rx={2.2} fill={fill} stroke={stroke} {...line(1.2)} />
    {traces.length > 0 && <path d={traces.map(t => poly(t)).join('')} fill="none" stroke={traceColour} strokeOpacity={0.7} {...line(0.8)} />}
    {holes && <path d={holesOf(w, h).map(([x, y]) => `${ring(x, y, 2)}${ring(x, y, 1)}`).join('')} fill={tone.pale} fillOpacity={0.5} fillRule="evenodd" stroke="none" />}
    {fingers > 0 && <path d={Array.from({ length: fingers }, (_, i) => rect(w / 2 - fingers * fw / 2 + i * fw + fw * 0.15, h - 5, fw * 0.7, 4.6)).join('')} fill={tone.pale} fillOpacity={0.7} stroke="none" />}
  </g>;
}

/* ------------------------------------------------------------------ headstage */

/** Contacts of the electrode connector on its outer face: `count` of them, first to last. */
function headstageContacts({ w = 46, h = 30, connector = 'bottom', contacts = 8 }) {
  const along = connector === 'left' ? h * 0.7 : w * 0.56, start = connector === 'left' ? h * 0.15 : w * 0.42 - along / 2;
  return Array.from({ length: contacts }, (_, i) => {
    const u = start + along * (i + 0.5) / contacts;
    return connector === 'left' ? [-6, u] : [u, h + 5];
  });
}

export function headstagePoint(name, at, opts = {}) {
  const { w = 46, h = 30, connector = 'bottom' } = opts, c = headstageContacts(opts);
  const local = {
    in: connector === 'left' ? [-6, h / 2] : [w * 0.42, h + 5], inFirst: c[0], inLast: c[c.length - 1],
    out: [w + 7, h * 0.36], chip: [w * 0.42, h * 0.4], gnd: [w - 4, h - 4],
  }[name];
  return place(local, at);
}

export function Headstage({ at, w = 46, h = 30, connector = 'bottom', contacts = 8, chip = true, stroke = tone.outline, chipColour = tone.grey, fill = tone.tissue }) {
  const cx = w * 0.42, cy = h * 0.4, pins = headstageContacts({ w, h, connector, contacts });
  const traces = connector === 'left'
    ? [[[0, h * 0.3], [cx - 9, h * 0.3]], [[0, h * 0.7], [cx - 9, h * 0.7]], [[cx + 9, cy], [w - 2, h * 0.36]], [[w - 6, h * 0.36], [w - 6, h - 4]]]
    : [[[cx - 6, cy + 7], [cx - 6, h - 4]], [[cx + 6, cy + 7], [cx + 6, h - 4]], [[cx + 9, cy - 3], [w - 2, h * 0.36]], [[cx + 9, cy + 1], [w - 6, cy + 1], [w - 4, h - 4]]];
  // without the chip, its trace to the cable connector goes too (the drawing wires its own part there)
  if (!chip) traces.splice(2, 1);
  const housing = connector === 'left' ? [-7, h * 0.12, 7, h * 0.76] : [cx - w * 0.28, h - 2, w * 0.56, 7];
  return <g transform={transform(at)}>
    <PCB w={w} h={h} holes={false} fill={fill} stroke={stroke} traces={traces} />
    {chip && <ChipPackage at={{ x: cx, y: cy, scale: 0.36 }} w={36} h={28} pins={7} body={chipColour} stroke={stroke} />}
    {/* small parts: two decoupling capacitors */}
    <path d={`${rect(w * 0.8, h * 0.62, 4, 2.4)}${rect(w * 0.8, h * 0.78, 4, 2.4)}`} fill={tone.bone} stroke={stroke} {...line(0.6)} />
    {/* electrode connector: a dark plastic housing with a row of contacts */}
    <rect x={f(housing[0])} y={f(housing[1])} width={f(housing[2])} height={f(housing[3])} rx={0.8} fill={tone.fluid} stroke={stroke} {...line(0.9)} />
    <path d={pins.map(([x, y]) => (connector === 'left' ? rect(x + 1.2, y - 0.6, 2.6, 1.2) : rect(x - 0.6, y - 3.8, 1.2, 2.6))).join('')} fill={tone.pale} fillOpacity={0.8} stroke="none" />
    {/* cable connector on the right edge */}
    <rect x={f(w - 1)} y={f(h * 0.36 - 4)} width={8} height={8} rx={1} fill={tone.bone} stroke={stroke} {...line(0.9)} />
    <path d={`${ring(w + 3, h * 0.36, 1.6)}`} fill="none" stroke={tone.faint} {...line(0.6)} />
    {/* ground pad */}
    <path d={ring(w - 4, h - 4, 1.8)} fill={tone.pale} fillOpacity={0.6} stroke="none" />
  </g>;
}

/* ------------------------------------------------------------------ computer case */

export function enclosurePoint(name, at, { w = 200, h = 150 } = {}) {
  const local = { inside: [6, 14], insideSize: [w - 34, h - 20], cord: [w + 14, h - 14], fan: [w - 14, 22] }[name];
  return name === 'insideSize' ? local.map(v => v * (at?.scale ?? 1)) : place(local, at);
}

export function Enclosure({ at, w = 200, h = 150, stroke = tone.outline, fill = tone.skin }) {
  const fx = w - 14, fy = 22, fr = 9;
  const blades = Array.from({ length: 6 }, (_, i) => {
    const a = i * Math.PI / 3;
    return `M${f(fx + 2 * Math.cos(a))} ${f(fy + 2 * Math.sin(a))}Q${f(fx + fr * 0.9 * Math.cos(a + 0.5))} ${f(fy + fr * 0.9 * Math.sin(a + 0.5))} ${f(fx + fr * 0.8 * Math.cos(a + 1))} ${f(fy + fr * 0.8 * Math.sin(a + 1))}`;
  }).join('');
  return <g transform={transform(at)}>
    <rect x={0} y={0} width={f(w)} height={f(h)} rx={3} fill={fill} stroke={stroke} {...line(1.4)} />
    <rect x={2.5} y={2.5} width={f(w - 5)} height={f(h - 5)} rx={2} fill="none" stroke={tone.faint} strokeOpacity={0.6} {...line(0.6)} />
    {/* the back wall: fan above, power supply below, slots for cards between */}
    <path d={`M${f(w - 26)} 4V${f(h - 4)}`} fill="none" stroke={tone.faint} strokeOpacity={0.7} {...line(0.7)} />
    <path d={ring(fx, fy, fr)} fill={tone.fluid} stroke={stroke} {...line(0.9)} />
    <path d={blades} fill="none" stroke={tone.faint} {...line(0.8)} />
    <path d={ring(fx, fy, 2)} fill={tone.grey} stroke={tone.faint} {...line(0.6)} />
    <path d={Array.from({ length: 5 }, (_, i) => rect(w - 22, 40 + i * 6, 16, 2)).join('')} fill={tone.fluid} stroke={tone.faint} {...line(0.5)} />
    <rect x={f(w - 24)} y={f(h - 40)} width={20} height={34} rx={1} fill={tone.bone} stroke={stroke} {...line(0.9)} />
    <path d={Array.from({ length: 4 }, (_, i) => `M${f(w - 20)} ${f(h - 34 + i * 6)}h12`).join('')} fill="none" stroke={tone.faint} {...line(0.6)} />
    {/* power cord */}
    <path d={`M${f(w - 4)} ${f(h - 14)}C${f(w + 4)} ${f(h - 14)} ${f(w + 6)} ${f(h - 6)} ${f(w + 14)} ${f(h - 14)}`} fill="none" stroke={stroke} {...line(1.6)} />
  </g>;
}

/* ------------------------------------------------------------------ monitor */

export function monitorPoint(name, at, { w = 40 } = {}) {
  const h = w * 0.625;
  const local = { screen: [w / 2, h / 2], base: [w / 2, h + w * 0.28], left: [0, h / 2], right: [w, h / 2] }[name];
  return place(local, at);
}

export function Monitor({ at, w = 40, trace = true, stroke = tone.outline, fill = tone.fluid, traceColour = tone.pale }) {
  const h = w * 0.625, b = w * 0.04;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = b * 2 + (w - b * 4) * i / 40, spike = i === 14 ? -h * 0.3 : i === 15 ? h * 0.12 : i === 29 ? -h * 0.22 : i === 30 ? h * 0.1 : 0;
    return [x, h * 0.55 + spike + Math.sin(i * 1.7) * h * 0.03];
  });
  return <g transform={transform(at)}>
    <path d={`M${f(w / 2 - w * 0.06)} ${f(h)}L${f(w / 2 - w * 0.08)} ${f(h + w * 0.24)}H${f(w / 2 + w * 0.08)}L${f(w / 2 + w * 0.06)} ${f(h)}Z`} fill={tone.bone} stroke={stroke} {...line(0.9)} />
    <rect x={f(w / 2 - w * 0.22)} y={f(h + w * 0.24)} width={f(w * 0.44)} height={f(w * 0.04)} rx={0.8} fill={tone.bone} stroke={stroke} {...line(0.9)} />
    <rect x={0} y={0} width={f(w)} height={f(h)} rx={1.6} fill={tone.grey} stroke={stroke} {...line(1.2)} />
    <rect x={f(b)} y={f(b)} width={f(w - 2 * b)} height={f(h - 2 * b)} rx={0.6} fill={fill} stroke="none" />
    {trace && <path d={poly(pts)} fill="none" stroke={traceColour} {...line(0.9)} />}
  </g>;
}
