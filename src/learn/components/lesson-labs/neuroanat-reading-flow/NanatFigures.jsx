import { C, Canvas, Figure, ink, Key, L, Mark, R, T, Tc } from './NanatShared.jsx';
import { choice, fallMm, fallMs, hand, legs, rates, wayIn } from '../../../data/neuroanat-ladder.js';
import { curve, leg, ribbon, total } from '../../../data/neuroanat-results.js';

/* Drawings of the lesson Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways.
 * Every plotted value is read from the two data modules; nothing is typed in here. */

export const pct = (v, digits = 1) => (100 * v).toFixed(digits);
export const ms1 = v => v.toFixed(1);

/** Names of the arms of question 2, and which of them use the map. */
export const ARMS = [
  ['names', 'named parts, no sizes', ink.neutral],
  ['order', 'the map’s order, no reading', ink.shared],
  ['one_random', 'one reading, a random leg', ink.shared],
  ['one_afferent', 'one reading, the way in', ink.shared],
  ['one_map_pick', 'one reading, where the map says', ink.shared],
  ['two', 'two readings: muscle, way in', ink.shared],
  ['four_raw', 'four readings, no map', ink.adapted],
  ['four_blended', 'four readings, with the map', ink.shared],
];
export const TOTAL_ARMS = [
  ['average', 'the average for everybody', ink.neutral],
  ['map', 'the map', ink.shared],
  ['catch', 'one catch, as read', ink.adapted],
  ['catch_to_avg', 'catch pulled to the average', ink.adapted],
  ['catch_to_map', 'catch pulled to the map', ink.shared],
];
export const DEPTH_ARMS = [
  ['fixed_125', 'one depth, 1.25 mm', ink.shared],
  ['best_fixed', 'the best single depth', ink.shared],
  ['half_reading', 'half the reading here', ink.adapted],
  ['half_pulled', 'half the pulled reading', ink.adapted],
];

/** Horizontal bars, each with its name on a line of its own above it. rows: {name, value, seeds, c, text}. */
export function Bars({ rows, max, ticks, axis, label, fit = false }) {
  const pitch = 26, top = 4;
  return <Canvas label={label} height={top + rows.length * pitch + 40} fit={fit} max={320}>
    {E => {
      const left = 6, right = E - 50, x = v => left + (right - left) * Math.min(1, v / max), out = [];
      rows.forEach((row, i) => {
        const y = top + i * pitch;
        out.push(<T key={`n${i}`} x={left} y={y + 10} a="start" c={ink.neutral}>{row.name}</T>);
        out.push(<R key={`b${i}`} x={left} y={y + 14} w={x(row.value) - left} h={8} c={row.c} fill={row.c} o={0.55} sw={1} r={1} />);
        (row.seeds || []).forEach((s, n) => out.push(<L key={`s${i}-${n}`} plain c={ink.text} sw={1.4} p={[[x(s), y + 13], [x(s), y + 23]]} />));
        const end = Math.max(x(row.value), ...(row.seeds || []).map(x));
        out.push(<T key={`v${i}`} x={end + 5} y={y + 22} a="start" c={ink.text}>{row.text}</T>);
      });
      const ay = top + rows.length * pitch + 4;
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      ticks.forEach(t => {
        out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
        out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
      });
      out.push(<T key="al" x={E - 2} y={ay + 30} a="end" c={ink.muted}>{axis}</T>);
      return out;
    }}
  </Canvas>;
}

export const legRows = key => ARMS.map(([arm, name, c]) => ({ name, c, value: leg[key][arm].mean, seeds: leg[key][arm].seeds, text: `${pct(leg[key][arm].mean)}%` }));
export const legLabel = (key, intro) => `${intro} ${ARMS.map(([arm, name]) => `${name}: ${pct(leg[key][arm].mean)} percent`).join('; ')}.`;

/* ------------------------------------------------------------------ the ruler */

export function RulerFigure() {
  const times = [100, 150, 200];
  return <Figure id="nanat-ruler">
    <Canvas label={`A ruler read as a clock. After ${times.map(t => `${t} milliseconds it has fallen ${fallMm(t).toFixed(0)} millimetres`).join(', after ')}. The example catch of ${choice.exampleMm} millimetres is ${fallMs(choice.exampleMm).toFixed(1)} milliseconds.`} height={82} max={320}>
      {E => {
        const left = 12, right = E - 16, x = mm => left + (right - left) * mm / 300, out = [];
        out.push(<T key="h" x={left} y={10} a="start" c={ink.muted}>time since it was let go</T>);
        times.forEach(t => {
          const mm = fallMm(t);
          out.push(<Tc key={`t${t}`} x={x(mm)} y={24} c={ink.adapted} lo={1} hi={E - 1}>{`${t} ms`}</Tc>);
          out.push(<L key={`l${t}`} plain c={ink.adapted} sw={1.6} p={[[x(mm), 28], [x(mm), 40]]} />);
        });
        out.push(<R key="r" x={left} y={34} w={right - left} h={6} c={ink.line} fill={ink.fill} sw={1.2} r={1} />);
        out.push(<Mark key="e" x={x(choice.exampleMm)} y={37} shape="diamond" size={3.6} c={ink.shared} />);
        for (let mm = 0; mm <= 300; mm += 50) {
          out.push(<L key={`k${mm}`} plain c={ink.axis} sw={1.2} p={[[x(mm), 40], [x(mm), 44]]} />);
          out.push(<Tc key={`m${mm}`} x={x(mm)} y={56} c={ink.axis} lo={1} hi={E - 1}>{String(mm)}</Tc>);
        }
        out.push(<T key="xl" x={right} y={73} a="end" c={ink.muted}>mm that slipped past</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `the example catch, ${choice.exampleMm} mm = ${fallMs(choice.exampleMm).toFixed(1)} ms`, shape: 'diamond', c: ink.shared }]} />
  </Figure>;
}

/* ------------------------------------------------------------------ the ladder */

/** The ladder on a time axis. `range` = [low, high] of the chosen muscle leg, or null to draw only what the catch leaves. */
export function LadderCanvas({ person, catchMs, range, fit = false, axisMax = 200 }) {
  const rest = catchMs - person.three;
  const rows = [
    ['way in: stimulus to sensory cortex', 0, person.wayIn, ink.shared, false],
    ['motor cortex to the roots', person.wayIn, person.cortexToRoots, ink.shared, false],
    ['roots to the hand muscle', person.wayIn + person.cortexToRoots, person.rootsToMuscle, ink.shared, false],
  ];
  if (range) {
    rows.push([`muscle leg: not timed (${range[0]} to ${range[1]} ms)`, person.three, range[1], ink.warn, true]);
    rows.push(['unaccounted: the rest of the catch', person.three + range[0], rest - range[0], ink.warn, true]);
  } else rows.push(['muscle leg and unaccounted part', person.three, rest, ink.warn, true]);
  const pitch = 25, top = 2;
  const label = `The ladder of one felt catch of ${ms1(catchMs)} milliseconds. Way in ${ms1(person.wayIn)} milliseconds, motor cortex to the roots ${ms1(person.cortexToRoots)}, roots to the hand muscle ${ms1(person.rootsToMuscle)}; three timed legs together ${ms1(person.three)}. `
    + (range ? `The muscle leg is not timed by any source used here; a range of ${range[0]} to ${range[1]} milliseconds is chosen. What remains of the catch is unaccounted.` : `The muscle leg and the unaccounted part together are ${ms1(rest)} milliseconds.`);
  return <Canvas label={label} height={top + rows.length * pitch + 40} fit={fit} max={320}>
    {E => {
      const left = 6, right = E - 8, x = t => left + (right - left) * Math.min(1, t / axisMax), out = [];
      rows.forEach(([name, start, length, c, open], i) => {
        const y = top + i * pitch;
        out.push(<T key={`n${i}`} x={left} y={y + 10} a="start" c={ink.neutral}>{name}</T>);
        out.push(<R key={`b${i}`} x={x(start)} y={y + 14} w={Math.max(1.5, x(start + length) - x(start))} h={8} c={c} fill={open ? 'none' : c} o={0.6} dash={open ? '3 3' : undefined} sw={1.4} r={1} />);
      });
      const ay = top + rows.length * pitch + 4;
      // the catch: a short mark on the axis, below every bar, so that it crosses no label
      out.push(<L key="c" plain c={ink.adapted} sw={2.4} p={[[x(catchMs), ay - 5], [x(catchMs), ay + 3]]} />);
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      for (let t = 0; t <= axisMax; t += 50) {
        out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
        out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
      }
      out.push(<T key="al" x={right} y={ay + 30} a="end" c={ink.muted}>ms after the ruler moves</T>);
      return out;
    }}
  </Canvas>;
}

export function LadderFigure({ range }) {
  const t = fallMs(choice.exampleMm);
  return <Figure id="nanat-ladder">
    <LadderCanvas person={legs()} catchMs={t} range={range} />
    <Key items={[
      { name: 'a leg that a source timed', shape: 'square', c: ink.shared },
      { name: 'not timed by any source used here', shape: 'square', c: ink.warn, hollow: true },
      { name: `the example catch, ${ms1(t)} ms: the mark on the axis`, line: true, c: ink.adapted },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------------ question 1 */

export function TotalFigure({ setting = '100|1.25' }) {
  const rows = TOTAL_ARMS.map(([arm, name, c]) => ({ name, c, value: total[setting][arm].err.mean, seeds: total[setting][arm].err.seeds, text: `${ms1(total[setting][arm].err.mean)} ms` }));
  return <Figure id="nanat-total">
    <Bars rows={rows} max={20} ticks={[0, 5, 10, 15, 20]} axis="mean error (ms); shorter is better"
      label={`Mean error of five ways to say one person’s total, at the main setting. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`} />
    <p className="nanat-caption-note">Each bar is the mean of three seeds; the short white lines are the seeds.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ question 2 */

export function PickFigure({ cell = '10|60|2|0' }) {
  return <Figure id="nanat-pick">
    <Bars rows={legRows(cell)} max={1} ticks={[0, 0.25, 0.5, 0.75, 1].map(v => v)} axis="share of cases right (0 to 1)"
      label={legLabel(cell, 'Share of cases in which the longest leg is named, main setting.')} />
    <Key items={[{ name: 'uses the map', shape: 'square', c: ink.shared }, { name: 'uses no map', shape: 'square', c: ink.adapted }, { name: 'names only', shape: 'square', c: ink.neutral }]} />
    <p className="nanat-caption-note">Each bar is the mean of three seeds; the short white lines are the seeds.</p>
  </Figure>;
}

const CURVE_ARMS = [['one_map_pick', 'one reading, where the map says', ink.shared, undefined, 'circle'], ['two', 'two readings: muscle and way in', ink.neutral, '4 3', 'square'], ['four_raw', 'four readings, no map', ink.adapted, undefined, 'triangle']];

export function CurveFigure() {
  const shifts = Object.keys(curve).map(Number).sort((a, b) => a - b), lo = 0.86, hi = 0.98;
  const at = (s, arm) => curve[String(s)][arm];
  return <Figure id="nanat-curve">
    <Canvas label={`How three ways of reading score as the map’s value for the way in becomes wrong. ${shifts.map(s => `Way in ${s < 0 ? `${-s} milliseconds shorter` : `${s} milliseconds longer`} than the map says: ${CURVE_ARMS.map(([arm, name]) => `${name} ${pct(at(s, arm))} percent`).join(', ')}`).join('. ')}.`} height={166} max={320}>
      {E => {
        const left = 30, right = E - 10, topY = 8, bottom = 112, out = [];
        const x = s => left + (right - left) * (s - shifts[0]) / (shifts[shifts.length - 1] - shifts[0]);
        const y = v => bottom - (bottom - topY) * (Math.max(lo, v) - lo) / (hi - lo);
        [0.86, 0.90, 0.94, 0.98].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 3.4} a="end" c={ink.axis}>{pct(v, 0)}</T>);
        });
        out.push(<L key="zero" plain c={ink.axis} sw={1} p={[[x(0), topY], [x(0), bottom]]} />);
        CURVE_ARMS.forEach(([arm, , c, dash, shape]) => {
          out.push(<L key={`l${arm}`} plain c={c} sw={1.8} dash={dash} p={shifts.map(s => [x(s), y(at(s, arm))])} />);
          shifts.forEach(s => out.push(<Mark key={`m${arm}${s}`} x={x(s)} y={y(at(s, arm))} shape={shape} size={2.6} c={c} />));
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        [-3, 0, 2, 4, 6].forEach(s => {
          out.push(<L key={`k${s}`} plain c={ink.axis} sw={1.2} p={[[x(s), bottom], [x(s), bottom + 3]]} />);
          out.push(<Tc key={`t${s}`} x={x(s)} y={bottom + 17} c={ink.axis} lo={1} hi={E - 1}>{String(s).replace('-', '−')}</Tc>);
        });
        out.push(<T key="xl" x={right} y={bottom + 33} a="end" c={ink.muted}>way in longer than the map says (ms)</T>);
        out.push(<T key="yl" x={2} y={bottom + 49} a="start" c={ink.muted}>upright scale: % of cases right</T>);
        return out;
      }}
    </Canvas>
    <Key items={CURVE_ARMS.map(([, name, c, dash, shape]) => ({ name, c, shape }))} />
  </Figure>;
}

/* ------------------------------------------------------------------ the ribbon */

export function RibbonFigure() {
  const sites = [1.5, 2.5, 3.5], depth = 1.25;
  const inside = t => depth > t / 3 && depth < 2 * t / 3;
  return <Figure id="nanat-ribbon">
    <Canvas label={`Three sites where the ribbon is ${sites.join(', ')} millimetres thick, drawn to scale, each with its middle third shaded, and one common depth of ${depth} millimetres drawn across all three. ${sites.map(t => `At ${t} millimetres the middle third runs from ${(t / 3).toFixed(2)} to ${(2 * t / 3).toFixed(2)} millimetres, so the point is ${inside(t) ? 'inside' : 'outside'} it`).join('. ')}.`} height={156} max={320}>
      {E => {
        const left = 34, right = E - 8, topY = 26, scale = 30, out = [];
        const y = mm => topY + scale * mm, w = (right - left) / sites.length;
        out.push(<T key="s" x={left} y={10} a="start" c={ink.muted}>thickness at three sites</T>);
        sites.forEach((t, i) => {
          const x0 = left + i * w + 6, bw = w - 12;
          out.push(<Tc key={`n${i}`} x={x0 + bw / 2} y={22} c={ink.neutral} lo={1} hi={E - 1}>{`${t} mm`}</Tc>);
          out.push(<R key={`r${i}`} x={x0} y={y(0)} w={bw} h={scale * t} c={ink.line} sw={1.2} r={1} />);
          out.push(<R key={`m${i}`} x={x0} y={y(t / 3)} w={bw} h={scale * t / 3} c={ink.shared} fill={ink.shared} o={0.3} sw={1} r={0} />);
          out.push(<Mark key={`p${i}`} x={x0 + bw / 2} y={y(depth)} shape="circle" size={3} c={inside(t) ? ink.adapted : ink.warn} hollow={!inside(t)} />);
        });
        [0, 1, 2, 3].forEach(mm => {
          out.push(<L key={`k${mm}`} plain c={ink.axis} sw={1.2} p={[[left - 4, y(mm)], [left, y(mm)]]} />);
          out.push(<T key={`d${mm}`} x={left - 7} y={y(mm) + 3.4} a="end" c={ink.axis}>{String(mm)}</T>);
        });
        out.push(<T key="dl" x={2} y={149} a="start" c={ink.muted}>depth below the surface (mm)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the middle third of the ribbon at that site', shape: 'square', c: ink.shared },
      { name: `a point ${depth} mm deep, inside the middle third`, shape: 'circle', c: ink.adapted },
      { name: 'the same depth, outside it', shape: 'circle', c: ink.warn, hollow: true },
    ]} />
  </Figure>;
}

export const depthRows = key => DEPTH_ARMS.map(([arm, name, c]) => ({ name, c, value: ribbon[key][arm].mean, seeds: ribbon[key][arm].seeds, text: `${pct(ribbon[key][arm].mean)}%` }));

/* ------------------------------------------------------------------ drawings of the objects
 * Schematic anatomy, not to scale.  The colours keep the page's meanings: amber for a leg a
 * source timed, the dashed warn colour for what no source of ours times, blue for what is read
 * at one site.  Times are read from the data module; nothing is typed in here. */

/** Points of an elliptical arc; angles in degrees, y downwards. */
const arc = (cx, cy, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});
/** A polyline moved sideways by d (positive: to the right of the direction of travel, y downwards). */
const offset = (p, d) => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
  const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
  return [q[0] - d * dy / n, q[1] + d * dx / n];
});
const ms2 = v => v.toFixed(2);

/** The catch: a ruler hanging with its zero at the fingers, and the same ruler caught. */
export function CatchFigure() {
  const mm = choice.exampleMm, t = fallMs(mm), k = 0.3, len = 300 * k;
  return <Figure id="nanat-catch">
    <Canvas label={`The ruler catch, schematic. Left: a friend holds a ruler from its top; it hangs between your thumb and index finger with its zero mark at your fingers. Right: the friend lets go, the ruler falls a distance d, and you pinch it. The example catch stops it at ${mm} millimetres, which by d = one half g t squared is ${t.toFixed(1)} milliseconds.`} height={204} max={236}>
      {E => {
        const out = [], fingers = 120, w = 12, a = 56, b = 168;
        const ruler = (cx, top, key) => {
          out.push(<R key={`${key}r`} x={cx - w / 2} y={top} w={w} h={len} c={ink.neutral} fill={ink.fill} sw={1.3} r={1} />);
          for (let v = 0; v <= 300; v += 50) out.push(<L key={`${key}k${v}`} plain c={ink.axis} sw={1.1} p={[[cx - w / 2, top + len - v * k], [cx, top + len - v * k]]} />);
        };
        const pinch = (cx, key) => {
          out.push(<R key={`${key}f`} x={cx - w / 2 - 15} y={fingers - 5} w={14} h={10} c={ink.line} fill={ink.ground} sw={1.3} r={5} />);
          out.push(<R key={`${key}t`} x={cx + w / 2 + 1} y={fingers - 5} w={14} h={10} c={ink.line} fill={ink.ground} sw={1.3} r={5} />);
        };
        out.push(<T key="h1" x={a} y={10} c={ink.muted}>held</T>);
        out.push(<R key="fr" x={a - 10} y={22} w={20} h={8} c={ink.line} fill={ink.ground} sw={1.3} r={4} />);
        ruler(a, fingers - len, 'a');
        pinch(a, 'a');
        out.push(<T key="z" x={a} y={140} c={ink.neutral}>zero at</T>);
        out.push(<T key="z2" x={a} y={153} c={ink.neutral}>the fingers</T>);
        out.push(<Tc key="h2" x={b} y={10} c={ink.muted} lo={1} hi={E - 1}>let go, caught</Tc>);
        out.push(<R key="o1" x={b - 22} y={22} w={8} h={8} c={ink.line} fill={ink.ground} sw={1.3} r={4} />);
        out.push(<R key="o2" x={b + 14} y={22} w={8} h={8} c={ink.line} fill={ink.ground} sw={1.3} r={4} />);
        ruler(b, fingers - len + mm * k, 'b');
        out.push(<Mark key="m" x={b} y={fingers} shape="diamond" size={3.4} c={ink.shared} />);
        pinch(b, 'b');
        out.push(<L key="d" c={ink.adapted} sw={1.8} p={[[b - 30, fingers - len], [b - 30, fingers - len + mm * k]]} />);
        out.push(<T key="dl" x={b - 36} y={fingers - len + mm * k / 2 + 4} a="end" c={ink.adapted}>falls d</T>);
        out.push(<T key="c1" x={b - 12} y={140} a="end" c={ink.neutral}>caught at</T>);
        out.push(<T key="c2" x={b - 12} y={153} a="end" c={ink.shared}>{`${mm} mm`}</T>);
        out.push(<T key="f" x={E / 2} y={194} c={ink.text}>{`d = ½·g·t²: ${mm} mm is ${t.toFixed(1)} ms`}</T>);
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Schematic, not to scale. The ruler starts from rest the moment it is let go; how far it falls before the pinch is the clock.</p>
  </Figure>;
}

/** The route of the catch drawn on a body: the way in and the way out, stations as clock marks. */
export function RouteFigure() {
  const P = legs();
  const label = `The route of the catch on a schematic head, spinal cord, arm and hand, not to scale. Brain and spinal cord, the central nervous system, are shaded; the nerves of the arm, the peripheral nervous system, are not. `
    + `The way in runs from the fingertip up a nerve of the arm, through the brachial plexus near the shoulder and the roots into the spinal cord in the neck, up the cord and the lower brain to the sensory cortex. Its stations are timed after a stimulus on the median nerve: ${wayIn.plexus} milliseconds at the plexus, ${wayIn.cord} at the neck cord and ${wayIn.cortex} at the sensory cortex. `
    + `The stretch from the fingertip to the stimulus is not timed, and the source does not say where on the arm the stimulus was given. `
    + `The way out runs from the motor cortex down the cord, out through the roots at the base of the neck, and down a nerve to a hand muscle: ${ms2(P.cortexToRoots)} milliseconds from motor cortex to the roots and ${ms2(P.rootsToMuscle)} from the roots to the muscle. `
    + `Not timed: the step across the brain from sensory to motor cortex, and the muscle leg from the muscle's electrical signal to its pull.`;
  return <Figure id="nanat-route">
    <Canvas label={label} height={320} max={236}>
      {E => {
        const out = [], cx = 78, cy = 80, rx = 56, ry = 38;
        const on = (a, inset = 3) => { const r = a * Math.PI / 180; return [cx + (rx - inset) * Math.cos(r), cy + (ry - inset) * Math.sin(r)]; };
        // the central nervous system: brain and cord, shaded
        out.push(<L key="brain" plain close c={ink.line} sw={1.3} fill={ink.neutral} o={0.12} p={arc(cx, cy, rx, ry, 0, 360, 60)} />);
        out.push(<L key="cord" plain close c={ink.line} sw={1.3} fill={ink.neutral} o={0.12} p={[[77, 116], [89, 116], [89, 262], ...arc(83, 262, 6, 6, 0, 180, 8), [77, 262]]} />);
        // the two strips of cortex
        out.push(<L key="mstrip" plain c={ink.text} sw={4} p={arc(cx, cy, rx - 3, ry - 3, -113, -97, 8)} />);
        out.push(<L key="sstrip" plain c={ink.text} sw={4} p={arc(cx, cy, rx - 3, ry - 3, -85, -69, 8)} />);
        out.push(<Tc key="mn" x={64} y={12} c={ink.neutral} lo={1} hi={78}>motor cortex</Tc>);
        out.push(<T key="sn" x={84} y={12} a="start" c={ink.neutral}>sensory cortex</T>);
        out.push(<T key="st" x={84} y={26} a="start" c={ink.shared}>{`in ${wayIn.cortex} ms`}</T>);
        // arm and hand
        const arm = [[98, 166], [168, 186], [196, 246], [204, 260]];
        out.push(<L key="arm" plain close c={ink.axis} sw={1} fill={ink.neutral} o={0.05} p={[...offset(arm, 9), ...offset(arm, -9).reverse()]} />);
        out.push(<L key="palm" plain close c={ink.axis} sw={1.1} fill={ink.neutral} o={0.05} p={[[195, 254], [213, 252], [218, 272], [214, 282], [200, 284], [194, 270]]} />);
        out.push(<L key="finger" plain c={ink.axis} sw={5} p={[[214, 280], [220, 300]]} />);
        out.push(<L key="thumb" plain c={ink.axis} sw={5} p={[[197, 278], [192, 294]]} />);
        out.push(<C key="muscle" x={203} y={268} r={4} c={ink.neutral} fill={ink.ground} sw={1.4} />);
        // the way in: fingertip to the stimulus (not timed), then the timed stations
        const inArm = offset([[196, 246], [168, 186], [98, 166]], 4);
        out.push(<L key="in0" plain c={ink.warn} sw={1.8} dash="3 3" p={[[220, 298], [210, 268], [200, 250], inArm[0]]} />);
        out.push(<L key="in1" c={ink.shared} sw={2} p={[...inArm, [110, 160], [89, 160], [86, 160], [86, 112], [87, 70], on(-78, 6)]} />);
        // where the stimulus may have been: a stretch, not a point
        const br = offset([[196, 246], [168, 186]], 15);
        out.push(<L key="br" plain c={ink.text} sw={1.3} p={[offset([[196, 246], [168, 186]], 11)[0], br[0], br[1], offset([[196, 246], [168, 186]], 11)[1]]} />);
        out.push(<Tc key="bl" x={198} y={172} c={ink.text} lo={1} hi={E - 1}>stimulus?</Tc>);
        // across the brain: not timed
        out.push(<L key="x" plain c={ink.warn} sw={1.6} dash="3 3" p={[on(-80, 10), [77, 66], on(-104, 10)]} />);
        // the way out
        const outArm = offset([[98, 166], [168, 186], [196, 246]], 4);
        out.push(<L key="out" c={ink.shared} sw={2} p={[on(-105, 6), [72, 70], [80, 114], [80, 170], [96, 170], [108, 172], ...outArm.slice(1), [200, 262]]} />);
        out.push(<L key="pull" c={ink.warn} sw={1.6} dash="3 3" p={[[207, 271], [214, 286]]} />);
        const mid = (a, b, key) => out.push(<L key={key} c={ink.shared} sw={2.4} head={6} p={[[a[0] + 0.42 * (b[0] - a[0]), a[1] + 0.42 * (b[1] - a[1])], [a[0] + 0.62 * (b[0] - a[0]), a[1] + 0.62 * (b[1] - a[1])]]} />);
        mid(inArm[0], inArm[1], 'mi1'); mid(inArm[1], inArm[2], 'mi2'); mid([86, 160], [86, 112], 'mi3');
        mid([80, 114], [80, 170], 'mo1'); mid(outArm[0], outArm[1], 'mo2'); mid(outArm[1], outArm[2], 'mo3');
        // stations: clock marks
        [[110, 160], [89, 160], on(-78, 6)].forEach(([x, y], i) => out.push(<C key={`si${i}`} x={x} y={y} r={2.6} c={ink.shared} fill={ink.ground} sw={1.6} />));
        out.push(<C key="so" x={89} y={170} r={2.6} c={ink.shared} fill={ink.ground} sw={1.6} />);
        // names and times
        out.push(<T key="lb" x={72} y={130} a="end" c={ink.neutral}>lower brain</T>);
        out.push(<T key="ic" x={72} y={164} a="end" c={ink.shared}>{`in ${wayIn.cord} ms`}</T>);
        out.push(<T key="oc" x={72} y={200} a="end" c={ink.shared}>{`out ${ms2(P.cortexToRoots)} ms`}</T>);
        out.push(<T key="sc" x={72} y={240} a="end" c={ink.neutral}>spinal cord</T>);
        out.push(<T key="pl" x={100} y={136} a="start" c={ink.neutral}>brachial plexus</T>);
        out.push(<T key="ip" x={100} y={150} a="start" c={ink.shared}>{`in ${wayIn.plexus} ms`}</T>);
        out.push(<T key="rt" x={96} y={196} a="start" c={ink.neutral}>roots</T>);
        out.push(<T key="oa" x={96} y={222} a="start" c={ink.shared}>{`out ${ms2(P.rootsToMuscle)} ms`}</T>);
        out.push(<T key="hm" x={188} y={272} a="end" c={ink.neutral}>hand muscle</T>);
        out.push(<T key="ft" x={212} y={312} a="end" c={ink.neutral}>fingertip</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a leg a source timed; arrowheads give the direction, in up the arm and cord, out down them', line: true, c: ink.shared },
      { name: 'not timed by any source used here', line: true, c: ink.warn, dash: '4 3' },
      { name: 'brain and spinal cord: central nervous system', shape: 'square', c: ink.neutral },
    ]} />
    <p className="nanat-caption-note">Schematic, not to scale. The way in starts at the fingertip and ends at the sensory cortex; its times are arrivals after a stimulus on the median nerve [source]. The way out starts at the motor cortex; its two times are the legs of the person of the table below [ours, from the source’s formulas]. The source does not say where on the arm the stimulus was given, so the bracket marks a stretch, not a place. Not timed: fingertip to stimulus, the step across the brain, and the muscle’s pull.</p>
  </Figure>;
}

/** A schematic recording: flat, then a deflection starting at time t. */
const trace = (x0, x1, y, x, c, key) => [
  <L key={`${key}a`} plain c={ink.line} sw={1.3} p={[[x0, y], [x, y]]} />,
  <L key={`${key}b`} plain c={c} sw={1.8} p={[[x, y], [x + 2, y - 8], [x + 4.5, y + 4], [x + 7, y - 2], [x + 9, y]]} />,
  <L key={`${key}c`} plain c={ink.line} sw={1.3} p={[[x + 9, y], [x1, y]]} />,
];
const timeAxis = (out, x, y, E, title) => {
  out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[x(0), y], [x(25), y]]} />);
  [0, 10, 20].forEach(v => {
    out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[x(v), y], [x(v), y + 3]]} />);
    out.push(<Tc key={`t${v}`} x={x(v)} y={y + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v)}</Tc>);
  });
  out.push(<T key="at" x={E - 4} y={y + 30} a="end" c={ink.muted}>{title}</T>);
};
/** A side view of head, neck, shoulder and arm, for the two timing drawings. */
const body = (out, top) => {
  out.push(<C key="head" x={40} y={top + 22} r={20} c={ink.line} fill={ink.fill} sw={1.3} />);
  out.push(<L key="n1" plain c={ink.line} sw={1.3} p={[[33, top + 41], [33, top + 82]]} />);
  out.push(<L key="n2" plain c={ink.line} sw={1.3} p={[[47, top + 41], [47, top + 74], [72, top + 82], [80, top + 160]]} />);
  out.push(<L key="n3" plain c={ink.line} sw={1.3} p={[[33, top + 82], [62, top + 92], [68, top + 162]]} />);
};

/** How the way in is timed: a stimulus on the median nerve, three recording sites, three arrivals. */
export function WayInTimingFigure() {
  const rows = [['sensory cortex', wayIn.cortex, 36], ['neck cord', wayIn.cord, 80], ['brachial plexus', wayIn.plexus, 124]];
  return <Figure id="nanat-wayin">
    <Canvas label={`How the way in is timed, schematic. A small electrical stimulus is given on the median nerve of the arm, at a place the source does not state. Recording sites over the brachial plexus, the spinal cord in the neck and the sensory cortex each show a deflection when the signal arrives: ${rows.slice().reverse().map(([n, t]) => `${n} after ${t} milliseconds`).join(', ')}. These are averages of ${wayIn.controls} healthy people.`} height={190} max={236}>
      {E => {
        const out = [], x = t => 96 + 132 * t / 25;
        body(out, 18);
        out.push(<L key="sig" c={ink.shared} sw={1.8} p={[[74, 168], [70, 124], [62, 110], [44, 98], [41, 80], [43, 42]]} />);
        const sites = [[56, 36], [47, 80], [70, 124]];
        sites.forEach(([sx, sy], i) => {
          out.push(<L key={`w${i}`} plain c={ink.axis} sw={1} dash="1 3" p={[[sx + 4, sy], [x(0) - 2, rows[i][2]]]} />);
          out.push(<C key={`e${i}`} x={sx} y={sy} r={3} c={ink.adapted} fill={ink.ground} sw={1.6} />);
        });
        out.push(<L key="br" plain c={ink.text} sw={1.3} p={[[61, 148], [57, 148], [58, 176], [62, 176]]} />);
        out.push(<Tc key="bl" x={53} y={166} a="end" c={ink.text} lo={1} hi={54}>stimulus</Tc>);
        out.push(<L key="zero" plain c={ink.axis} sw={1} dash="2 3" p={[[x(0), 30], [x(0), 140]]} />);
        rows.forEach(([name, t, y], i) => {
          out.push(<T key={`n${i}`} x={x(0) + 4} y={y - 14} a="start" c={ink.neutral}>{name}</T>);
          out.push(...trace(x(0), x(25), y, x(t), ink.shared, `r${i}`));
          out.push(<Tc key={`l${i}`} x={x(t)} y={y + 16} c={ink.shared} lo={x(0) + 2} hi={E - 1}>{`${t} ms`}</Tc>);
        });
        timeAxis(out, x, 150, E, 'ms after the stimulus');
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Schematic body and waveforms; only the three arrival times are from the source. Blue rings are recording sites; the amber arrow is the signal travelling in; the white bracket is where the stimulus may have been, since the source does not state the place.</p>
  </Figure>;
}

/** How the way out is timed: a magnetic pulse over the motor cortex, a second over the neck, one recording at a hand muscle. */
export function WayOutTimingFigure() {
  const P = legs(), whole = P.cortexToRoots + P.rootsToMuscle;
  return <Figure id="nanat-wayout">
    <Canvas label={`How the way out is timed, schematic. A magnetic coil over the motor cortex gives a pulse, and a recording at a hand muscle shows the twitch after ${ms2(whole)} milliseconds. A coil over the seventh vertebra of the neck, where the roots leave, gives a twitch after ${ms2(P.rootsToMuscle)} milliseconds. The difference, ${ms2(P.cortexToRoots)} milliseconds, is the time from motor cortex to the roots. Times for the person of the table below, from the source's fitted formulas.`} height={232} max={236}>
      {E => {
        const out = [], x = t => 96 + 132 * t / 25, r1 = 48, r2 = 110;
        body(out, 30);
        out.push(<C key="c1" x={34} y={24} r={6} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<C key="c2" x={46} y={24} r={6} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<T key="cl" x={56} y={14} a="start" c={ink.neutral}>coil</T>);
        out.push(<C key="c3" x={24} y={94} r={5} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<C key="c4" x={24} y={106} r={5} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<T key="cl2" x={2} y={128} a="start" c={ink.neutral}>coil</T>);
        out.push(<L key="sig" c={ink.shared} sw={1.8} p={[[42, 40], [40, 100], [58, 116], [72, 190]]} />);
        out.push(<R key="emg" x={68} y={196} w={10} h={6} c={ink.adapted} fill={ink.ground} sw={1.6} r={1} />);
        out.push(<T key="hl" x={4} y={214} a="start" c={ink.neutral}>hand muscle</T>);
        out.push(<T key="t1" x={x(0) + 4} y={r1 - 14} a="start" c={ink.neutral}>pulse at motor cortex</T>);
        out.push(<T key="t2" x={x(0) + 4} y={r2 - 14} a="start" c={ink.neutral}>pulse at the neck</T>);
        out.push(<L key="zero" plain c={ink.axis} sw={1} dash="2 3" p={[[x(0), r1 - 8], [x(0), r2 + 34]]} />);
        out.push(...trace(x(0), x(25), r1, x(whole), ink.shared, 'a'));
        out.push(...trace(x(0), x(25), r2, x(P.rootsToMuscle), ink.shared, 'b'));
        out.push(<Tc key="l1" x={x(whole)} y={r1 + 16} c={ink.shared} lo={x(0) + 2} hi={E - 1}>{`${ms2(whole)} ms`}</Tc>);
        out.push(<Tc key="l2" x={x(P.rootsToMuscle)} y={r2 + 16} c={ink.shared} lo={x(0) + 2} hi={E - 1}>{`${ms2(P.rootsToMuscle)} ms`}</Tc>);
        const by = r2 + 30;
        out.push(<L key="g1" plain c={ink.axis} sw={1} dash="2 3" p={[[x(whole), r1 + 20], [x(whole), r2 - 26]]} />,
        <L key="g1b" plain c={ink.axis} sw={1} dash="2 3" p={[[x(whole), r2 + 6], [x(whole), by]]} />);
        out.push(<L key="g2" plain c={ink.axis} sw={1} dash="2 3" p={[[x(P.rootsToMuscle), r2 + 20], [x(P.rootsToMuscle), by]]} />);
        out.push(<L key="d" plain c={ink.text} sw={1.6} p={[[x(P.rootsToMuscle), by], [x(whole), by]]} />);
        out.push(<Tc key="dl" x={(x(whole) + x(P.rootsToMuscle)) / 2} y={by + 16} c={ink.text} lo={x(0)} hi={E - 1}>{`difference ${ms2(P.cortexToRoots)} ms`}</Tc>);
        out.push(<Tc key="dl2" x={(x(whole) + x(P.rootsToMuscle)) / 2} y={by + 30} c={ink.text} lo={x(0)} hi={E - 1}>= cortex to roots</Tc>);
        timeAxis(out, x, by + 44, E, 'ms after the pulse');
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Schematic body and waveforms. Both twitches are recorded at the same hand muscle (blue); the amber arrow is the command travelling out. The two times are for the person of the table below [ours, from the source’s formulas].</p>
  </Figure>;
}

/** The cortex as a folded ribbon, with one common depth at a thick and at a thin site. */
export function FoldFigure() {
  const depth = 1.25, k = 12, sites = [{ x: 65 }, { x: 171 }];
  const th = x => 2 * Math.PI * (x - 12) / 212;
  const surf = x => 34 + 20 * (1 - Math.cos(th(x)));
  const mm = x => choice.ribbon + Math.sin(th(x));
  const nrm = x => { const d = 0.593 * Math.sin(th(x)), n = Math.hypot(d, 1); return [-d / n, 1 / n]; };
  const at = (x, f) => { const [nx, ny] = nrm(x), dd = typeof f === 'function' ? f(x) : f; return [x + k * dd * nx, surf(x) + k * dd * ny]; };
  const xs = Array.from({ length: 107 }, (_, i) => 12 + 2 * i);
  sites.forEach(s => { s.t = mm(s.x); s.in = depth > s.t / 3 && depth < 2 * s.t / 3; });
  return <Figure id="nanat-fold">
    <Canvas label={`A slice through a fold of the cortex, schematic and not to scale. The grey ribbon lies between the surface and the white matter beneath it and changes thickness along the fold; its middle third is shaded. Two probes go in at right angles to the surface, each to a common depth of ${depth} millimetres. ${sites.map(s => `Where the ribbon is ${s.t.toFixed(1)} millimetres thick the tip is ${s.in ? 'inside' : 'outside'} the middle third`).join('. ')}. The thicknesses are this page's choices.`} height={150} max={236}>
      {E => {
        const out = [];
        const outer = xs.map(x => [x, surf(x)]), inner = xs.map(x => at(x, mm));
        out.push(<L key="rib" plain close c="none" sw={0} fill={ink.neutral} o={0.16} p={[...outer, ...inner.slice().reverse()]} />);
        out.push(<L key="mid" plain close c="none" sw={0} fill={ink.shared} o={0.32} p={[...xs.map(x => at(x, y => mm(y) / 3)), ...xs.map(x => at(x, y => 2 * mm(y) / 3)).reverse()]} />);
        out.push(<L key="o" plain c={ink.neutral} sw={1.6} p={outer} />);
        out.push(<L key="i" plain c={ink.line} sw={1.3} p={inner} />);
        sites.forEach((s, i) => {
          const [nx, ny] = nrm(s.x), top = [s.x - 20 * nx, surf(s.x) - 20 * ny], tip = at(s.x, depth);
          out.push(<L key={`p${i}`} plain c={ink.text} sw={1.5} p={[top, tip]} />);
          out.push(<Mark key={`m${i}`} x={tip[0]} y={tip[1]} shape="circle" size={2.8} c={s.in ? ink.adapted : ink.warn} hollow={!s.in} />);
          out.push(<Tc key={`l${i}`} x={top[0]} y={top[1] - 6} c={ink.neutral} lo={1} hi={E - 1}>{`${s.t.toFixed(1)} mm thick`}</Tc>);
        });
        out.push(<T key="s" x={118} y={58} c={ink.muted}>surface</T>);
        out.push(<T key="w" x={118} y={124} c={ink.muted}>white matter</T>);
        out.push(<T key="d" x={E / 2} y={143} c={ink.neutral}>{`both tips ${depth} mm deep`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'grey ribbon: the cortex', shape: 'square', c: ink.neutral },
      { name: 'its middle third', shape: 'square', c: ink.shared },
      { name: 'tip inside the middle third', shape: 'circle', c: ink.adapted },
      { name: 'tip outside it', shape: 'circle', c: ink.warn, hollow: true },
    ]} />
    <p className="nanat-caption-note">Schematic, not to scale; the thicknesses are this page’s choices [choice]. One common depth lands inside the middle third where the ribbon is thick and below it where the ribbon is thin.</p>
  </Figure>;
}

/** Pulling one catch towards the group's average: the reading keeps a share of its distance from the average. */
export function PullFigure({ setting = '100|1.25' }) {
  const k = total[setting].pull;
  return <Figure id="nanat-pull">
    <Canvas label={`Pulling one catch towards the average, schematic. On a time line, the past group's average catch and one slow catch of this person. The pulled reading lies between them: it keeps ${k.toFixed(2)} of the catch's distance from the average, the slope of the past group's second catch on their first, at the main setting.`} height={96} max={236}>
      {E => {
        const left = 20, right = E - 20, avg = left + 30, raw = right - 20, pulled = avg + k * (raw - avg), y = 52, out = [];
        out.push(<L key="ax" c={ink.axis} sw={1.2} p={[[left, y], [right + 8, y]]} />);
        out.push(<T key="xl" x={right + 8} y={y + 30} a="end" c={ink.muted}>slower →</T>);
        out.push(<L key="tick" plain c={ink.neutral} sw={2} p={[[avg, y - 8], [avg, y + 8]]} />);
        out.push(<T key="al" x={avg} y={y - 14} c={ink.neutral}>average</T>);
        out.push(<Mark key="r" x={raw} y={y} shape="triangle" size={4} c={ink.adapted} hollow />);
        out.push(<T key="rl" x={raw} y={y - 14} c={ink.adapted}>catch</T>);
        out.push(<Mark key="p" x={pulled} y={y} shape="triangle" size={4} c={ink.adapted} />);
        out.push(<Tc key="pl" x={pulled} y={y + 22} c={ink.adapted} lo={1} hi={E - 1}>pulled</Tc>);
        out.push(<L key="g" c={ink.text} sw={1.4} p={[[raw - 6, y - 26], [pulled + 4, y - 26]]} />);
        out.push(<L key="b1" plain c={ink.axis} sw={1} p={[[avg, 12], [avg, 18]]} />);
        out.push(<L key="b2" plain c={ink.axis} sw={1} p={[[avg, 15], [pulled, 15]]} />);
        out.push(<L key="b3" plain c={ink.axis} sw={1} p={[[pulled, 12], [pulled, 18]]} />);
        out.push(<Tc key="kl" x={(avg + pulled) / 2} y={10} c={ink.text} lo={1} hi={E - 1}>{`${k.toFixed(2)} of the gap kept`}</Tc>);
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Schematic. A very slow catch is probably a somewhat slow person on a bad day, so the reading is moved part of the way back towards the past group’s average; how far is learned from the past group [ours].</p>
  </Figure>;
}

/** What the map knows about each leg: three short whiskers and one long range. */
export function MapKnowledgeFigure() {
  const P = legs();
  const rows = [
    ['way in', wayIn.cortex, wayIn.cortexSd],
    ['motor cortex to the roots', P.cortexToRoots, hand.cortexToRoots[4]],
    ['roots to the hand muscle', P.rootsToMuscle, hand.rootsToMuscle[4]],
  ];
  return <Figure id="nanat-mapknows">
    <Canvas label={`What the map knows about each of the four legs. ${rows.map(([n, v, s]) => `${n}: ${v.toFixed(2)} milliseconds, give or take ${s} between people`).join('; ')}. The muscle leg: only a range, ${10} to ${60} milliseconds in the main setting. One reading goes where the map knows least: the muscle leg.`} height={150} max={236}>
      {E => {
        const left = 6, right = E - 8, x = t => left + (right - left) * t / 70, pitch = 26, out = [];
        rows.forEach(([name, v, s], i) => {
          const y = 4 + i * pitch;
          out.push(<T key={`n${i}`} x={left} y={y + 10} a="start" c={ink.neutral}>{name}</T>);
          out.push(<L key={`w${i}`} plain c={ink.shared} sw={2} p={[[x(v - s), y + 13], [x(v - s), y + 23], [x(v - s), y + 18], [x(v + s), y + 18], [x(v + s), y + 13], [x(v + s), y + 23]]} />);
          out.push(<Mark key={`m${i}`} x={x(v)} y={y + 18} shape="circle" size={1.8} c={ink.shared} />);
        });
        const y = 4 + 3 * pitch;
        out.push(<T key="nm" x={left} y={y + 10} a="start" c={ink.neutral}>muscle leg: only a range</T>);
        out.push(<R key="rm" x={x(10)} y={y + 14} w={x(60) - x(10)} h={8} c={ink.warn} dash="3 3" sw={1.4} r={1} />);
        out.push(<L key="arr" c={ink.adapted} sw={1.8} p={[[x(62), y + 2], [x(48), y + 12]]} />);
        out.push(<T key="rd" x={right} y={y - 2} a="end" c={ink.adapted}>read here</T>);
        const ay = y + 32;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
        [0, 20, 40, 60].forEach(t => {
          out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
          out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
        });
        out.push(<T key="al" x={right} y={ay + 30} a="end" c={ink.muted}>ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a leg the map knows: its value, give or take one SD between people', shape: 'circle', c: ink.shared },
      { name: 'the muscle leg: the map has only a range [choice]', shape: 'square', c: ink.warn, hollow: true },
    ]} />
    <p className="nanat-caption-note">The three nerve legs come with short whiskers; the muscle leg is a long dashed range. A reading tells the map most where it knows least, which is why the single reading goes to the muscle leg and not to the longest well-known leg.</p>
  </Figure>;
}

/** The muscle leg: the muscle's electrical signal comes first, its pull later; the gap is untimed here. */
export function MuscleLegFigure() {
  return <Figure id="nanat-muscleleg">
    <Canvas label="The muscle leg, schematic. On one time line: first the hand muscle's electrical signal, a short burst; later its pull, a force that rises slowly. The gap between the start of the electrical signal and the start of the pull is the muscle leg. No source used on this page times it for a hand muscle." height={132} max={236}>
      {E => {
        const out = [], left = 6, right = E - 6, x = u => left + (right - left) * u;
        const emg = Array.from({ length: 81 }, (_, k) => { const u = 0.1 + 0.2 * k / 80; return [x(u), 34 - 14 * Math.sin(70 * u) * Math.exp(-(((u - 0.18) / 0.05) ** 2))]; });
        out.push(<T key="e" x={left} y={12} a="start" c={ink.shared}>electrical signal of the muscle</T>);
        out.push(<L key="eb" plain c={ink.axis} sw={0.8} dash="2 3" p={[[left, 34], [right, 34]]} />);
        out.push(<L key="emg" plain c={ink.shared} sw={1.6} p={emg} />);
        out.push(<T key="f" x={right} y={62} a="end" c={ink.neutral}>its pull (force)</T>);
        out.push(<L key="fb" plain c={ink.axis} sw={0.8} dash="2 3" p={[[left, 96], [right, 96]]} />);
        out.push(<L key="force" plain c={ink.neutral} sw={1.8} p={Array.from({ length: 81 }, (_, k) => { const u = k / 80; const v = u < 0.45 ? 0 : 1 - Math.exp(-((u - 0.45) / 0.15)); return [x(u), 96 - 26 * v]; })} />);
        out.push(<L key="g1" plain c={ink.warn} sw={1} dash="2 3" p={[[x(0.12), 40], [x(0.12), 112]]} />);
        out.push(<L key="g2" plain c={ink.warn} sw={1} dash="2 3" p={[[x(0.45), 100], [x(0.45), 112]]} />);
        out.push(<L key="gap" plain c={ink.warn} sw={1.6} p={[[x(0.12), 108], [x(0.45), 108]]} />);
        out.push(<T key="gl" x={x(0.47)} y={112} a="start" c={ink.warn}>muscle leg: untimed</T>);
        out.push(<T key="t" x={right} y={128} a="end" c={ink.muted}>time →</T>);
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Schematic, no times: the muscle shows its electrical signal first and pulls only afterwards. That gap is the fourth leg of the ladder, and no source this page may use gives it for a hand muscle.</p>
  </Figure>;
}

/** One millisecond in two currencies: millimetres of falling ruler against millimetres of body height. */
export function RatesFigure() {
  const rt = rates();
  return <Figure id="nanat-rates">
    <Canvas label={`One millisecond in two exchange rates, drawn to one scale. On the ruler at the example catch, one millisecond is ${rt.rulerMmPerMs.toFixed(2)} millimetres. In body height, one millisecond of the cortex-to-hand time is ${rt.heightMmPerMs.toFixed(0)} millimetres. The two differ by a factor of ${rt.ratio.toFixed(0)}.`} height={92} max={236}>
      {E => {
        const out = [], left = 6, right = E - 6, k = (right - left) / rt.heightMmPerMs;
        out.push(<T key="h" x={left} y={12} a="start" c={ink.text}>one millisecond is</T>);
        out.push(<R key="rb" x={left} y={22} w={Math.max(1.6, k * rt.rulerMmPerMs)} h={10} c={ink.adapted} fill={ink.adapted} o={0.8} sw={1} r={0} />);
        out.push(<T key="rl" x={left + 8} y={31} a="start" c={ink.adapted}>{`${rt.rulerMmPerMs.toFixed(2)} mm of falling ruler`}</T>);
        out.push(<R key="hb" x={left} y={46} w={k * rt.heightMmPerMs} h={10} c={ink.shared} fill={ink.shared} o={0.5} sw={1} r={0} />);
        out.push(<T key="hl" x={left} y={72} a="start" c={ink.shared}>{`${rt.heightMmPerMs.toFixed(0)} mm of body height`}</T>);
        out.push(<T key="x" x={right} y={88} a="end" c={ink.muted}>{`same scale: ${rt.ratio.toFixed(0)} times apart`}</T>);
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Drawn to one scale. The ruler’s millimetre is a sliver beside the body’s: a ruler reading moves with every millisecond of the catch, while body height has to change by a hand’s width to move the nerve legs by one.</p>
  </Figure>;
}

/** The room each question leaves, on one logarithmic scale of millimetres. */
export function ToleranceFigure() {
  const rt = rates(), lo = -1, hi = 3;
  return <Figure id="nanat-tolerance">
    <Canvas label={`The room each question leaves, on one logarithmic scale of millimetres from 0.1 to 1000. Timing: an error of ${rt.timingToleranceMm.toFixed(0)} millimetres of body height fills the room. Depth in the ribbon: ${rt.ribbonTolerance.toFixed(2)} millimetres fills it. Both rooms are the page's choices, so the gap shows a difference of kind, not a measured ratio.`} height={100} max={236}>
      {E => {
        const out = [], left = 8, right = E - 8, x = mm => left + (right - left) * (Math.log10(mm) - lo) / (hi - lo);
        const bar = (y, mm, c, text, key) => {
          out.push(<R key={`${key}b`} x={left} y={y} w={x(mm) - left} h={9} c={c} fill={c} o={0.5} sw={1} r={0} />);
          out.push(<T key={`${key}t`} x={left} y={y - 4} a="start" c={c}>{text}</T>);
        };
        bar(18, rt.timingToleranceMm, ink.shared, `timing: ${rt.timingToleranceMm.toFixed(0)} mm of body height`, 'a');
        bar(48, rt.ribbonTolerance, ink.adapted, `depth: ${rt.ribbonTolerance.toFixed(2)} mm`, 'b');
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, 66], [right, 66]]} />);
        [0.1, 1, 10, 100, 1000].forEach(mm => {
          out.push(<L key={`k${mm}`} plain c={ink.axis} sw={1.2} p={[[x(mm), 66], [x(mm), 69]]} />);
          out.push(<Tc key={`t${mm}`} x={x(mm)} y={80} c={ink.axis} lo={1} hi={E - 1}>{String(mm)}</Tc>);
        });
        out.push(<T key="u" x={right} y={94} a="end" c={ink.muted}>mm, each tick ten times</T>);
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Logarithmic scale. Both rooms are this page’s choices [ours], so the gap between the bars shows a difference of kind: timing forgives centimetres, depth forgives less than half a millimetre.</p>
  </Figure>;
}
