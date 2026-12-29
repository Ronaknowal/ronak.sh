import { place, poly, transform } from './geom.js';
import { line, tone } from './palette.js';

/* Standard schematic symbols, drawn as the textbook and datasheet symbols, never as labelled boxes.
 * Each symbol is a group in its own frame, placed with `at` = { x, y, scale, flip, rotate } like the
 * rest of the kit.  Sizes are in the lesson canvases' units (a label is 10 units tall).
 *
 * Two-terminal parts run along +x from pin `a` at (0, 0) to pin `b` at (len, 0); their leads fill
 * the space between the pins and the body, so a wire drawn to a pin meets the symbol.  Turn one with
 * `at.rotate` (90 = running downwards from a).
 *  Resistor        kind 'iec' (default): the plain rectangle, `body` long and `h` tall;
 *                  kind 'zigzag': the American zigzag of six peaks.
 *  Capacitor       two parallel plates `plate` long, `gap` apart, centred on len / 2.
 *  CPE             the constant-phase element: a capacitor whose plates are bent into chevrons (>>),
 *                  as electrochemists draw it; kind 'slanted' gives one straight and one slanted plate.
 *  Switch          a single-pole switch: open contacts at both pins, the blade hinged at a; `closed`.
 *  MOS             a MOS transistor lying along the wire: drain at a, source at b, the channel bar
 *                  `chan` above the wire, the gate plate above it and the gate lead rising to
 *                  (len / 2, -11).  type 'p' adds the bubble on the gate.  Landmark gate.
 *  PseudoResistor  two diode-connected PMOS transistors back to back, their gates tied to the node
 *                  between them (the chip designer's very large "resistor").  Landmark mid.
 * Other symbols:
 *  Ground          pin at (0, 0), the symbol below it along +y.  kind 'earth' (three bars), 'signal'
 *                  (an open triangle) or 'chassis' (a bar with three hatches).
 *  OpAmp           the triangle: input side on x = 0 from (0, -h/2) to (0, h/2), output tip at (w, 0).
 *                  Pins minus and plus on the input side at y = ∓h/4 (swap with `plusTop`), out at the
 *                  tip.  kind 'opamp' (default), 'inamp' (an instrumentation amplifier: adds a
 *                  reference pin `ref` on the lower edge and the gain-resistor pins `rg1`, `rg2` on
 *                  the input side), 'comparator' (adds the step glyph inside), 'buffer' (no signs).
 *                  Landmarks also supply (upper edge, centre), ref (lower edge, centre).
 *  ADC             the converter block: a rectangle `w` × `h` split by its diagonal, a sine on the
 *                  analog (input) side and a staircase on the digital side.  Pins in (0, 0) and out
 *                  (w, 0); `bus` draws the output as a bus with the slash that carries its width.
 *  SelectorSwitch  a multiplexer: contacts at (0, y) for each y in `throws`, the common pivot at
 *                  (len, 0), the blade from the pivot to contact `selected`.  Landmarks contact0 …,
 *                  common.
 *  Dot             a junction dot at (0, 0).
 * `circuitPoint(symbol, name, at, options)` returns a landmark in the drawing's frame; the options
 * are the symbol's own size props (len, w, h, throws …), with the same defaults.
 * Colours: `stroke` (default tone.outline) for lines; `fill` (default 'none') for a body that must
 * hide what is behind it.  Strokes do not scale with `at.scale`. */

const f = v => Math.round(v * 100) / 100;
const seg = (x1, y1, x2, y2) => `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
const ring = (x, y, r) => `M${f(x + r)} ${f(y)}a${r} ${r} 0 1 0 ${f(-2 * r)} 0a${r} ${r} 0 1 0 ${f(2 * r)} 0`;

/* ------------------------------------------------------------------ landmarks */

const DEFAULTS = {
  Resistor: { len: 24 }, Capacitor: { len: 14 }, CPE: { len: 14 }, Switch: { len: 20 }, MOS: { len: 20 },
  PseudoResistor: { len: 36 }, Ground: {}, OpAmp: { w: 30, h: 32, plusTop: false }, ADC: { w: 36, h: 26 },
  SelectorSwitch: { len: 22, throws: [-12, -4, 4, 12] }, Dot: {},
};

/** A landmark of a symbol: 'a', 'b' (two-terminal parts), 'mid'; OpAmp: 'minus', 'plus', 'out',
 *  'supply', 'ref', 'rg1', 'rg2'; ADC: 'in', 'out', 'top', 'bottom'; MOS: 'gate';
 *  SelectorSwitch: 'contact0' …, 'common'; Ground and Dot: 'pin'. */
export function circuitPoint(symbol, name, at, options = {}) {
  const o = { ...DEFAULTS[symbol], ...options };
  let p;
  if (symbol === 'OpAmp') {
    const { w, h, plusTop } = o, s = plusTop ? -1 : 1;
    p = { minus: [0, -s * h / 4], plus: [0, s * h / 4], out: [w, 0], supply: [w / 2, -h / 4], ref: [w / 2, h / 4], rg1: [0, -h * 0.42], rg2: [0, h * 0.42] }[name];
  } else if (symbol === 'ADC') {
    p = { in: [0, 0], out: [o.w, 0], top: [o.w / 2, -o.h / 2], bottom: [o.w / 2, o.h / 2] }[name];
  } else if (symbol === 'SelectorSwitch') {
    p = name === 'common' ? [o.len, 0] : [0, o.throws[Number(name.replace('contact', ''))]];
  } else if (symbol === 'Ground' || symbol === 'Dot') {
    p = [0, 0];
  } else {
    p = { a: [0, 0], b: [o.len, 0], mid: [o.len / 2, 0], gate: [o.len / 2, -11] }[name];
  }
  return place(p, at);
}

/* ------------------------------------------------------------------ two-terminal parts */

export function Resistor({ at, len = 24, body = 12, h = 6, kind = 'iec', stroke = tone.outline, fill = 'none', width = 1.4 }) {
  const x0 = (len - body) / 2, x1 = x0 + body;
  const zig = Array.from({ length: 13 }, (_, i) => [x0 + body * i / 12, i === 0 || i === 12 ? 0 : (i % 2 ? -h / 2 : h / 2)]);
  return <g transform={transform(at)}>
    <path d={`${seg(0, 0, x0, 0)}${seg(x1, 0, len, 0)}`} fill="none" stroke={stroke} {...line(width)} />
    {kind === 'zigzag'
      ? <path d={poly(zig)} fill="none" stroke={stroke} {...line(width)} />
      : <rect x={f(x0)} y={f(-h / 2)} width={f(body)} height={f(h)} rx={0.4} fill={fill} stroke={stroke} {...line(width)} />}
  </g>;
}

export function Capacitor({ at, len = 14, gap = 4, plate = 14, stroke = tone.outline, width = 1.4, plateWidth = 2 }) {
  const c = len / 2, x0 = c - gap / 2, x1 = c + gap / 2;
  return <g transform={transform(at)}>
    <path d={`${seg(0, 0, x0, 0)}${seg(x1, 0, len, 0)}`} fill="none" stroke={stroke} {...line(width)} />
    <path d={`${seg(x0, -plate / 2, x0, plate / 2)}${seg(x1, -plate / 2, x1, plate / 2)}`} fill="none" stroke={stroke} {...line(plateWidth)} />
  </g>;
}

export function CPE({ at, len = 14, gap = 4, plate = 14, kind = 'chevron', stroke = tone.outline, width = 1.4, plateWidth = 2 }) {
  const c = len / 2, x0 = c - gap / 2, x1 = c + gap / 2, bend = plate * 0.28;
  const plates = kind === 'slanted'
    ? `${seg(x0, -plate / 2, x0, plate / 2)}${seg(x1 + bend * 0.7, -plate / 2, x1 - bend * 0.7, plate / 2)}`
    : `${poly([[x0 - bend, -plate / 2], [x0, 0], [x0 - bend, plate / 2]])}${poly([[x1 - bend, -plate / 2], [x1, 0], [x1 - bend, plate / 2]])}`;
  return <g transform={transform(at)}>
    <path d={`${seg(0, 0, kind === 'slanted' ? x0 : x0, 0)}${seg(x1, 0, len, 0)}`} fill="none" stroke={stroke} {...line(width)} />
    <path d={plates} fill="none" stroke={stroke} {...line(plateWidth)} />
  </g>;
}

export function Switch({ at, len = 20, closed = false, angle = 26, stroke = tone.outline, fill = 'none', width = 1.4 }) {
  const r = 1.3, a = (closed ? 0 : angle) * Math.PI / 180, L = len - 2 * r;
  return <g transform={transform(at)}>
    <path d={seg(r, 0, r + L * Math.cos(a), -L * Math.sin(a))} fill="none" stroke={stroke} {...line(width + 0.4)} />
    <path d={`${ring(0, 0, r)}${ring(len, 0, r)}`} fill={fill} stroke={stroke} {...line(width)} />
  </g>;
}

/** The body of one MOS transistor between x0 and x1 (pins on the wire at y = 0). */
function mosBody(x0, x1, type, chan = 3) {
  const lx0 = x0 + 4, lx1 = x1 - 4, gx = (x0 + x1) / 2, gy = -chan - 3;
  return {
    leads: `${poly([[x0, 0], [lx0, 0], [lx0, -chan]])}${poly([[x1, 0], [lx1, 0], [lx1, -chan]])}`,
    channel: seg(lx0 - 1.2, -chan, lx1 + 1.2, -chan),
    gate: `${seg(lx0, gy, lx1, gy)}${type === 'p' ? `${ring(gx, gy - 1.3, 1.3)}${seg(gx, gy - 2.6, gx, -11)}` : seg(gx, gy, gx, -11)}`,
  };
}

export function MOS({ at, len = 20, type = 'n', stroke = tone.outline, width = 1.4, gateLead = true }) {
  const b = mosBody(0, len, type);
  return <g transform={transform(at)}>
    <path d={b.leads} fill="none" stroke={stroke} {...line(width)} />
    <path d={b.channel} fill="none" stroke={stroke} {...line(width + 0.9)} />
    <path d={gateLead ? b.gate : b.gate.replace(/M[^M]*$/, '')} fill="none" stroke={stroke} {...line(width)} />
  </g>;
}

export function PseudoResistor({ at, len = 36, stroke = tone.outline, width = 1.3 }) {
  const m = len / 2, b1 = mosBody(0, m, 'p'), b2 = mosBody(m, len, 'p');
  return <g transform={transform(at)}>
    <path d={`${b1.leads}${b2.leads}`} fill="none" stroke={stroke} {...line(width)} />
    <path d={`${b1.channel}${b2.channel}`} fill="none" stroke={stroke} {...line(width + 0.9)} />
    <path d={`${b1.gate}${b2.gate}`} fill="none" stroke={stroke} {...line(width)} />
    {/* both gates tied to the node between the two transistors */}
    <path d={`${poly([[m / 2, -11], [m + m / 2, -11]])}${seg(m, -11, m, 0)}`} fill="none" stroke={stroke} {...line(width)} />
    <path d={`${ring(m, 0, 0.9)}${ring(m, -11, 0.9)}`} fill={stroke} stroke="none" />
  </g>;
}

/* ------------------------------------------------------------------ other symbols */

export function Ground({ at, kind = 'earth', w = 14, lead = 4, stroke = tone.outline, width = 1.4 }) {
  let d = seg(0, 0, 0, lead);
  if (kind === 'signal') d += poly([[-w / 2, lead], [w / 2, lead], [0, lead + w * 0.55]], true);
  else if (kind === 'chassis') d += seg(-w / 2, lead, w / 2, lead) + [-w / 2, 0, w / 2].map(x => seg(x, lead, x - w * 0.22, lead + w * 0.3)).join('');
  else d += [1, 0.62, 0.26].map((k, i) => seg(-w / 2 * k, lead + i * 3, w / 2 * k, lead + i * 3)).join('');
  return <g transform={transform(at)}><path d={d} fill="none" stroke={stroke} {...line(width)} /></g>;
}

export function Dot({ at, r = 1.4, colour = tone.outline }) {
  return <g transform={transform(at)}><path d={ring(0, 0, r)} fill={colour} stroke="none" /></g>;
}

export function OpAmp({ at, w = 30, h = 32, kind = 'opamp', plusTop = false, stroke = tone.outline, fill = 'none', width = 1.5, signColour }) {
  const s = plusTop ? -1 : 1, sx = w * 0.17, k = Math.min(w, h) * 0.075, sc = signColour ?? stroke;
  const minus = seg(sx - k, -s * h / 4, sx + k, -s * h / 4);
  const plus = `${seg(sx - k, s * h / 4, sx + k, s * h / 4)}${seg(sx, s * h / 4 - k, sx, s * h / 4 + k)}`;
  // the comparator's mark: a step, low then high, in the body of the triangle
  const cx = w * 0.42, cw = w * 0.16, ch = h * 0.13;
  const step = poly([[cx - cw, ch], [cx, ch], [cx, -ch], [cx + cw, -ch]]);
  return <g transform={transform(at)}>
    <path d={poly([[0, -h / 2], [w, 0], [0, h / 2]], true)} fill={fill} stroke={stroke} {...line(width)} />
    {kind !== 'buffer' && <path d={`${minus}${plus}`} fill="none" stroke={sc} {...line(width - 0.2)} />}
    {kind === 'comparator' && <path d={step} fill="none" stroke={sc} {...line(width - 0.2)} />}
    {kind === 'inamp' && <path d={`${seg(0, -h * 0.42, -3, -h * 0.42)}${seg(0, h * 0.42, -3, h * 0.42)}${seg(w / 2, h / 4, w / 2, h / 4 + 4)}`} fill="none" stroke={stroke} {...line(width - 0.2)} />}
  </g>;
}

export function ADC({ at, w = 36, h = 26, bus = false, busLength = 10, stroke = tone.outline, fill = 'none', width = 1.5, glyph = tone.faint }) {
  const sine = Array.from({ length: 17 }, (_, i) => [w * 0.1 + w * 0.3 * i / 16, -h * 0.22 - h * 0.12 * Math.sin(2 * Math.PI * i / 16)]);
  const sx = w * 0.56, sy = h * 0.34, st = w * 0.08, sh = h * 0.08;
  const stairs = poly([[sx, sy], [sx + st, sy], [sx + st, sy - sh], [sx + 2 * st, sy - sh], [sx + 2 * st, sy - 2 * sh], [sx + 3 * st, sy - 2 * sh], [sx + 3 * st, sy - 3 * sh], [sx + 4 * st, sy - 3 * sh]]);
  return <g transform={transform(at)}>
    <rect x={0} y={f(-h / 2)} width={f(w)} height={f(h)} rx={0.6} fill={fill} stroke={stroke} {...line(width)} />
    <path d={seg(0, h / 2, w, -h / 2)} fill="none" stroke={stroke} {...line(width - 0.4)} />
    <path d={`${poly(sine)}${stairs}`} fill="none" stroke={glyph} {...line(width - 0.3)} />
    {bus && <g>
      <path d={seg(w, 0, w + busLength, 0)} fill="none" stroke={stroke} {...line(width + 1.2)} />
      <path d={seg(w + busLength * 0.38, 3, w + busLength * 0.62, -3)} fill="none" stroke={stroke} {...line(width)} />
    </g>}
  </g>;
}

export function SelectorSwitch({ at, len = 22, throws = [-12, -4, 4, 12], selected = 0, stroke = tone.outline, blade, fill = 'none', width = 1.4 }) {
  const r = 1.3, ty = throws[selected] ?? 0, d = Math.hypot(len, ty), ux = -len / d, uy = ty / d;
  return <g transform={transform(at)}>
    <path d={seg(len, 0, len + ux * (d - 2 * r), uy * (d - 2 * r))} fill="none" stroke={blade ?? stroke} {...line(width + 0.5)} />
    <path d={throws.map(y => ring(0, y, r)).join('')} fill={fill} stroke={stroke} {...line(width)} />
    <path d={ring(len, 0, r)} fill={blade ?? stroke} stroke="none" />
  </g>;
}
