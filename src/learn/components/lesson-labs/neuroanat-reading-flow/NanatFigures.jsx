import { C, Canvas, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './NanatShared.jsx';
import { Arm, armHandPoints, brainPoint, Hand, HeadLateral, LEVELS, padGap, pinchAt, smooth, SpinalColumn, spinePoint, tone } from '../anatomy/index.js';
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

/** The catch: a ruler hanging with its zero at the fingers, and the same ruler caught.  Your hand
 *  pinches the ruler between the thumb and the index finger; a friend's hand holds it at the top. */
export function CatchFigure() {
  const mm = choice.exampleMm, t = fallMs(mm), k = 0.3, len = 300 * k;
  return <Figure id="nanat-catch">
    <Canvas label={`The ruler catch, schematic. Left: a friend's hand holds a ruler at its top; it hangs between the thumb and index finger of your open hand, drawn from the thumb side, with its zero mark at your fingers. Right: the friend's fingers open, the ruler falls a distance d, and your thumb and index finger pinch it. The example catch stops it at ${mm} millimetres, which by d = one half g t squared is ${t.toFixed(1)} milliseconds.`} height={262} max={236}>
      {E => {
        const out = [], fingers = 132, top = fingers - len, w = 12, a = 56, b = 166, s = 1.5, f = 0.8;
        const ruler = (cx, y0, key) => {
          out.push(<R key={`${key}r`} x={cx - w / 2} y={y0} w={w} h={len} c={ink.neutral} fill={ink.fill} sw={1.3} r={1} />);
          for (let v = 0; v <= 300; v += 50) out.push(<L key={`${key}k${v}`} plain c={ink.axis} sw={1.1} p={[[cx - w / 2, y0 + len - v * k], [cx, y0 + len - v * k]]} />);
        };
        const open = padGap(0) * s > w + 5 ? padGap(0) : (w + 5) / s;
        out.push(<T key="h1" x={a} y={10} c={ink.muted}>held</T>);
        out.push(<Tc key="h2" x={b} y={10} c={ink.muted} lo={1} hi={E - 1}>let go, caught</Tc>);
        // left: held at the top by the friend, hanging between your open thumb and index finger
        ruler(a, top, 'a');
        out.push(<Units key="ha"><Hand at={pinchAt([a, top + 4], { scale: f, gap: w / f, turn: 180 })} gap={w / f} />
          <Hand at={pinchAt([a, fingers], { scale: s, gap: open })} gap={open} /></Units>);
        // right: the friend has let go; the ruler has fallen d and your fingers have closed on it
        ruler(b, top + mm * k, 'b');
        out.push(<Units key="hb"><Hand at={pinchAt([b, top + 4], { scale: f, grip: 0, turn: 180 })} grip={0} />
          <Hand at={pinchAt([b, fingers], { scale: s, gap: w / s })} gap={w / s} /></Units>);
        out.push(<Mark key="m" x={b} y={fingers} shape="diamond" size={3.4} c={ink.shared} />);
        out.push(<L key="d" c={ink.adapted} sw={1.8} p={[[b - 34, top], [b - 34, top + mm * k]]} />);
        out.push(<T key="dl" x={b - 40} y={top + mm * k / 2 + 4} a="end" c={ink.adapted}>falls d</T>);
        out.push(<T key="z" x={a} y={214} c={ink.neutral}>zero at</T>);
        out.push(<T key="z2" x={a} y={227} c={ink.neutral}>the fingers</T>);
        out.push(<T key="c1" x={b} y={214} c={ink.neutral}>caught at</T>);
        out.push(<T key="c2" x={b} y={227} c={ink.shared}>{`${mm} mm`}</T>);
        out.push(<T key="f" x={E / 2} y={253} c={ink.text}>{`d = ½·g·t²: ${mm} mm is ${t.toFixed(1)} ms`}</T>);
        return out;
      }}
    </Canvas>
    <p className="nanat-caption-note">Schematic, not to scale; hands drawn from the thumb side. The ruler starts from rest the moment it is let go; how far it falls before the pinch is the clock.</p>
  </Figure>;
}

/* ------------------------------------------------ the body the route is drawn on
 * A head and neck seen from the right, cut open to show the brain; the vertebral column with
 * the spinal cord, cut down the middle; the brachial plexus; and the right arm hanging from the
 * shoulder with the forearm forwards; the route's hand pinches (thumb and index finger closed),
 * the small bodies of the two timing drawings have the hand at rest.  All positions in units of the
 * canvas; the parts come from the anatomy kit (../anatomy). */
const COLUMN_LEVELS = LEVELS.slice(0, 13), PLEXUS_ROOTS = ['C5', 'C6', 'C7', 'C8', 'T1'];  // the spinal nerves that form the brachial plexus
function bodyGeometry({ cordX, top, sh, cs, shoulder, elbow, wrist, hand: handPose = { pose: 'relaxed' } }) {
  const headAt = { x: cordX + 75 * sh, y: top + 8.6 * sh, scale: sh, flip: true };
  const columnAt = { x: cordX, y: headAt.y + 103.5 * sh, scale: cs, flip: true }, opt = { levels: COLUMN_LEVELS, bend: 2.5 };
  const arm = { shoulder, elbow, wrist }, hand = armHandPoints(arm, handPose);
  // parts of a root ('out', 'nerve') are named by spinal nerve, the rest by vertebral level
  const cord = (level, part = 'cord') => spinePoint(level, part, columnAt, { ...opt, nerve: part === 'out' || part === 'nerve' });
  return {
    headAt, columnAt, arm, hand, handPose, cord, opt,
    sensory: brainPoint('sensory', headAt), motor: brainPoint('motor', headAt),
    sensoryTop: brainPoint('sensoryTop', headAt), motorTop: brainPoint('motorTop', headAt),
    stem: brainPoint('stemBottom', headAt), deep: brainPoint('stemBottom', { ...headAt, y: headAt.y - 52 * sh }),
  };
}
/** The body itself: brain and cord shaded (the central nervous system), nerves as thin lines. */
function BodyDrawing({ g, roots = PLEXUS_ROOTS, plexus = [], nerve = [], trunk = 300 }) {
  const strips = { motor: ink.text, sensory: ink.text };
  return <Units>
    <HeadLateral at={g.headAt} strips={strips} stripOpacity={0.32} trunk={trunk} />
    <SpinalColumn at={g.columnAt} levels={COLUMN_LEVELS} bend={g.opt.bend} roots={roots} rootColour={tone.outline} fade={4} />
    {plexus.map((p, i) => <path key={i} d={smooth(p)} fill="none" stroke={tone.outline} strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
    <Arm {...g.arm} front={-1} hand={{ ...g.handPose, fill: tone.skinNear }} fill={tone.skinNear} />
    {nerve.length > 0 && <path d={smooth(nerve)} fill="none" stroke={tone.outline} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />}
  </Units>;
}
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** The route of the catch drawn on a body: the way in and the way out, stations as clock marks. */
export function RouteFigure() {
  const P = legs();
  const label = `The route of the catch on a schematic body seen from the right, not to scale: a head cut open to show the brain, with its lobes, the central sulcus, the cerebellum and the brainstem; the vertebral column with the spinal cord in the neck; the brachial plexus; and the right arm with the forearm forwards and the thumb and index finger pinching. Brain and spinal cord, the central nervous system, are shaded; the nerves of the arm, the peripheral nervous system, are not. `
    + `The way in runs from the fingertip up the median nerve of the arm, through the brachial plexus near the shoulder and a dorsal root into the back of the spinal cord in the neck, up the cord and the lower brain to the sensory cortex, the strip behind the central sulcus. Its stations are timed after a stimulus on the median nerve: ${wayIn.plexus} milliseconds at the plexus, ${wayIn.cord} at the neck cord and ${wayIn.cortex} at the sensory cortex. `
    + `The stretch from the fingertip to the stimulus is not timed, and the source does not say where on the arm the stimulus was given. `
    + `The way out runs from the motor cortex, the strip in front of the central sulcus, down the front of the cord, out through a ventral root at the base of the neck, and down the nerve to a muscle at the base of the thumb: ${ms2(P.cortexToRoots)} milliseconds from motor cortex to the roots and ${ms2(P.rootsToMuscle)} from the roots to the muscle. `
    + `Not timed: the step across the brain from sensory to motor cortex, and the muscle leg from the muscle's electrical signal to its pull.`;
  const g = bodyGeometry({ cordX: 110, top: 48, sh: 0.58, cs: 0.72, shoulder: [119, 182], elbow: [114, 270], wrist: [182, 268], hand: { grip: 1 } });
  const H = g.hand, root = g.cord('C7', 'out'), plex = [131, 190], axilla = [126, 198], elbowFront = [128, 262];
  // the median nerve: plexus, down the front of the upper arm, across the elbow, along the forearm, into the hand
  const nerve = [plex, axilla, [125, 230], elbowFront, [146, 267], [170, 266.6], H.wrist, lerp2(H.wrist, H.thenar, 0.6)];
  const plexus = PLEXUS_ROOTS.map(l => [g.cord(l, 'out'), lerp2(g.cord(l, 'out'), plex, 0.55), plex]);
  return <Figure id="nanat-route">
    <Canvas label={label} height={320} max={236}>
      {E => {
        const out = [<BodyDrawing key="body" g={g} plexus={plexus} nerve={nerve} trunk={286} />];
        const back = (p, d) => [p[0] - d, p[1]], front = (p, d) => [p[0] + d, p[1]];
        const neckIn = back(g.cord('C4'), 2.8), neckOut = front(g.cord('C6'), 2.8), plexIn = [133, 188];
        // the way in: fingertip to the wrist (not timed: the stimulus was somewhere on the forearm), then timed
        const w0 = [H.wrist[0], H.wrist[1] - 3];
        out.push(<L key="in0" plain c={ink.warn} sw={1.8} dash="3 3" p={[H.indexPad, lerp2(H.indexPad, H.knuckle, 0.5), H.knuckle, w0]} />);
        const inArm = [w0, [170, 263.8], [146, 264], [126, 258], [122, 230], [122, 204], plexIn];
        const inCord = [g.cord('C7', 'nerve'), back(g.cord('C7'), 2.8), back(g.cord('C4'), 2.8), back(g.cord('C1'), 2.8), [g.stem[0] - 2, g.stem[1] - 6], g.deep, [g.sensory[0], g.sensory[1] + 4]];
        out.push(<L key="in1" c={ink.shared} sw={2} p={[...inArm, ...inCord]} />);
        // where the stimulus may have been: a stretch of the forearm, not a point
        out.push(<L key="br" plain c={ink.text} sw={1.3} p={[[138, 249], [138, 245], [178, 245], [178, 249]]} />);
        out.push(<T key="bl" x={163} y={238} c={ink.text}>stimulus?</T>);
        // across the brain: not timed
        out.push(<L key="x" plain c={ink.warn} sw={1.6} dash="3 3" p={[[g.sensory[0] + 1.6, g.sensory[1] + 2], [(g.sensory[0] + g.motor[0]) / 2, Math.min(g.sensory[1], g.motor[1]) - 1.5], [g.motor[0] - 0.6, g.motor[1] + 2.6]]} />);
        // the way out: motor cortex, down the front of the cord, out at the roots, down the arm to the muscle
        const outPath = [[g.motor[0], g.motor[1] + 4], [g.deep[0] + 4, g.deep[1] + 2], [g.stem[0] + 2, g.stem[1] - 6], front(g.cord('C1'), 2.8), neckOut, front(g.cord('C7'), 2.6), root, [134, 194], [130, 204], [129, 230], [132, 258], [146, 270], [170, 269.6], H.wrist, lerp2(H.wrist, H.thenar, 0.75)];
        out.push(<L key="out" c={ink.shared} sw={2} p={outPath} />);
        out.push(<L key="pull" c={ink.warn} sw={1.6} dash="3 3" p={[H.thenar, lerp2(H.thenar, H.thumbTip, 0.45)]} />);
        const mid = (a, b, key) => out.push(<L key={key} c={ink.shared} sw={2.4} head={6} p={[lerp2(a, b, 0.4), lerp2(a, b, 0.62)]} />);
        mid([170, 263.8], [146, 264], 'mi1'); mid([122, 244], [122, 210], 'mi2'); mid(back(g.cord('C7'), 2.8), back(g.cord('C4'), 2.8), 'mi3');
        mid(front(g.cord('C1'), 2.8), neckOut, 'mo1'); mid([129, 230], [132, 258], 'mo2'); mid([146, 270], [170, 269.6], 'mo3');
        // stations: clock marks
        [plexIn, neckIn, [g.sensory[0], g.sensory[1] + 4]].forEach(([x, y], i) => out.push(<C key={`si${i}`} x={x} y={y} r={2.6} c={ink.shared} fill={ink.ground} sw={1.6} />));
        out.push(<C key="so" x={root[0]} y={root[1]} r={2.6} c={ink.shared} fill={ink.ground} sw={1.6} />);
        // names and times, with leader lines where the name stands away from its part
        const lead = (p, q, key) => out.push(<L key={key} plain c={ink.axis} sw={1} p={[p, q]} />);
        out.push(<T key="sn" x={2} y={12} a="start" c={ink.neutral}>sensory cortex</T>);
        out.push(<T key="st" x={2} y={26} a="start" c={ink.shared}>{`in ${wayIn.cortex} ms`}</T>);
        lead([90, 13], [g.sensoryTop[0] - 0.5, g.sensoryTop[1] - 1.5], 'snl');
        out.push(<T key="mn" x={E - 2} y={12} a="end" c={ink.neutral}>motor cortex</T>);
        lead([E - 72, 15], [g.motorTop[0] + 1, g.motorTop[1] - 1.5], 'mnl');
        out.push(<T key="lb" x={72} y={114} a="end" c={ink.neutral}>lower brain</T>);
        lead([74, 111], [g.stem[0] - 4, g.stem[1] - 4], 'lbl');
        out.push(<T key="ic" x={72} y={150} a="end" c={ink.shared}>{`in ${wayIn.cord} ms`}</T>);
        lead([74, 147], [neckIn[0] - 3, neckIn[1]], 'icl');
        out.push(<T key="oc" x={82} y={198} a="end" c={ink.shared}>{`out ${ms2(P.cortexToRoots)} ms`}</T>);
        out.push(<T key="sc" x={72} y={132} a="end" c={ink.neutral}>spinal cord</T>);
        lead([74, 129], [g.cord('C3')[0] - 4.2, g.cord('C3')[1] - 2], 'scl');
        out.push(<T key="rt" x={140} y={154} a="start" c={ink.neutral}>roots</T>);
        lead([138, 151], [root[0] + 3, root[1] - 2], 'rtl');
        out.push(<T key="pl" x={140} y={170} a="start" c={ink.neutral}>brachial plexus</T>);
        out.push(<T key="ip" x={146} y={184} a="start" c={ink.shared}>{`in ${wayIn.plexus} ms`}</T>);
        lead([144, 181], [plexIn[0] + 3, plexIn[1]], 'pll');
        out.push(<T key="oa" x={E - 2} y={212} a="end" c={ink.shared}>{`out ${ms2(P.rootsToMuscle)} ms`}</T>);
        out.push(<T key="hm" x={150} y={302} a="middle" c={ink.neutral}>hand muscle</T>);
        lead([162, 292], [H.thenar[0], H.thenar[1] + 2], 'hml');
        out.push(<T key="ft" x={E - 2} y={314} a="end" c={ink.neutral}>fingertip</T>);
        lead([E - 20, 304], [H.indexPad[0], H.indexPad[1] + 2], 'ftl');
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a leg a source timed; arrowheads give the direction, in up the arm and cord, out down them', line: true, c: ink.shared },
      { name: 'not timed by any source used here', line: true, c: ink.warn, dash: '4 3' },
      { name: 'brain and spinal cord: central nervous system', shape: 'square', c: ink.neutral },
    ]} />
    <p className="nanat-caption-note">Schematic, not to scale; the body is seen from the right, the head cut open to show the brain and the column cut down the middle. The way in starts at the fingertip and ends at the sensory cortex, the strip behind the central sulcus; its times are arrivals after a stimulus on the median nerve [source]. It enters the cord at the back, through a dorsal root, and the way out leaves at the front, through a ventral root. The way out starts at the motor cortex, the strip in front of the sulcus; its two times are the legs of the person of the table below [ours, from the source’s formulas]. The source does not say where on the arm the stimulus was given, so the bracket marks a stretch, not a place. Not timed: fingertip to stimulus, the step across the brain, and the muscle’s pull. The roots of the plexus, C5 to T1, are drawn in the plane of the cut; in the body they leave the cord sideways.</p>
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
/** The body of the two timing drawings: the same parts as the route's, smaller, the arm hanging. */
const small = () => bodyGeometry({ cordX: 44, top: 14, sh: 0.36, cs: 0.46, shoulder: [51, 116], elbow: [49, 154], wrist: [64, 186] });
const smallPlexus = g => { const plex = [56, 120]; return { plex, plexus: PLEXUS_ROOTS.map(l => [g.cord(l, 'out'), plex]), nerve: [plex, [55, 128], [56, 150], [60, 168], g.hand.wrist] }; };
/** A point on the scalp straight above a point of the brain (the scalp lies about 9 brain units out). */
const onScalp = (g, p, lift = 9) => [p[0], p[1] - lift * g.headAt.scale];

/** How the way in is timed: a stimulus on the median nerve, three recording sites, three arrivals. */
export function WayInTimingFigure() {
  const rows = [['sensory cortex', wayIn.cortex, 36], ['neck cord', wayIn.cord, 80], ['brachial plexus', wayIn.plexus, 124]];
  const g = small(), { plex, plexus, nerve } = smallPlexus(g);
  return <Figure id="nanat-wayin">
    <Canvas label={`How the way in is timed, schematic. On a small body seen from the right, with the brain, the spinal cord and the right arm hanging, a small electrical stimulus is given on the median nerve of the forearm, at a place the source does not state. Recording sites over the brachial plexus at the base of the neck, over the spinal cord at the back of the neck and on the scalp over the sensory cortex each show a deflection when the signal arrives: ${rows.slice().reverse().map(([n, t]) => `${n} after ${t} milliseconds`).join(', ')}. These are averages of ${wayIn.controls} healthy people.`} height={214} max={236}>
      {E => {
        const out = [<BodyDrawing key="body" g={g} plexus={plexus} nerve={nerve} trunk={290} />], x = t => 96 + 132 * t / 25;
        const sens = onScalp(g, g.sensoryTop), neck = [g.cord('C4', 'spine')[0] - 3, g.cord('C4', 'spine')[1]], erb = [60, 112];
        out.push(<L key="sig" c={ink.shared} sw={1.8} p={[[60, 172], [56, 150], [55, 128], plex, g.cord('C6', 'nerve'), [g.cord('C6')[0] - 1.6, g.cord('C6')[1]], [g.cord('C1')[0] - 1.6, g.cord('C1')[1]], [g.stem[0] - 1, g.stem[1] - 4], g.deep, [g.sensory[0], g.sensory[1] + 2]]} />);
        const sites = [sens, neck, erb];
        sites.forEach(([sx, sy], i) => {
          out.push(<L key={`w${i}`} plain c={ink.axis} sw={1} dash="1 3" p={[[sx + 3, sy], [x(0) - 2, rows[i][2]]]} />);
          out.push(<C key={`e${i}`} x={sx} y={sy} r={3} c={ink.adapted} fill={ink.ground} sw={1.6} />);
        });
        out.push(<L key="br" plain c={ink.text} sw={1.3} p={[[44, 158], [40, 160], [47, 182], [51, 181]]} />);
        out.push(<T key="bl" x={2} y={200} a="start" c={ink.text}>stimulus</T>);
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
    <p className="nanat-caption-note">Schematic body and waveforms; only the three arrival times are from the source. Blue rings are recording sites; the amber arrow is the signal travelling in, up the arm, into the back of the cord and up to the sensory cortex; the white bracket is where the stimulus may have been, since the source does not state the place.</p>
  </Figure>;
}

/** How the way out is timed: a magnetic pulse over the motor cortex, a second over the neck, one recording at a hand muscle. */
export function WayOutTimingFigure() {
  const P = legs(), whole = P.cortexToRoots + P.rootsToMuscle;
  const g = bodyGeometry({ cordX: 44, top: 30, sh: 0.36, cs: 0.46, shoulder: [51, 132], elbow: [49, 170], wrist: [64, 202] });
  const plex = [56, 136], plexus = PLEXUS_ROOTS.map(l => [g.cord(l, 'out'), plex]), nerve = [plex, [55, 144], [56, 166], [60, 184], g.hand.wrist];
  return <Figure id="nanat-wayout">
    <Canvas label={`How the way out is timed, schematic. On a small body seen from the right, a magnetic coil, two loops side by side, lies on the scalp over the motor cortex and gives a pulse; a recording at a muscle at the base of the thumb shows the twitch after ${ms2(whole)} milliseconds. A coil over the seventh vertebra of the neck, where the roots leave, gives a twitch after ${ms2(P.rootsToMuscle)} milliseconds. The difference, ${ms2(P.cortexToRoots)} milliseconds, is the time from motor cortex to the roots. Times for the person of the table below, from the source's fitted formulas.`} height={246} max={236}>
      {E => {
        const out = [<BodyDrawing key="body" g={g} plexus={plexus} nerve={nerve} trunk={290} />], x = t => 96 + 132 * t / 25, r1 = 48, r2 = 110;
        // a figure-of-eight coil lies flat on the scalp over the motor strip; the second over the spine at C7
        const m = onScalp(g, g.motorTop, 15), c7 = g.cord('C7', 'spine');
        out.push(<C key="c1" x={m[0] - 5.5} y={m[1]} r={5.5} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<C key="c2" x={m[0] + 5.5} y={m[1]} r={5.5} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<T key="cl" x={m[0] + 14} y={14} a="start" c={ink.neutral}>coil</T>);
        out.push(<C key="c3" x={c7[0] - 7} y={c7[1] - 5} r={4.5} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<C key="c4" x={c7[0] - 7} y={c7[1] + 4} r={4.5} c={ink.shared} fill={ink.ground} sw={1.6} />);
        out.push(<T key="cl2" x={2} y={c7[1] + 24} a="start" c={ink.neutral}>coil</T>);
        out.push(<L key="sig" c={ink.shared} sw={1.8} p={[[g.motor[0], g.motor[1] + 2], [g.deep[0] + 2, g.deep[1] + 2], [g.stem[0] + 1, g.stem[1] - 4], [g.cord('C1')[0] + 1.6, g.cord('C1')[1]], [g.cord('C6')[0] + 1.6, g.cord('C6')[1]], g.cord('C7', 'out'), plex, [56.5, 144], [57.5, 166], [61, 184], lerp2(g.hand.wrist, g.hand.thenar, 0.8)]} />);
        const th = g.hand.thenar;
        // the recording electrode lies on the ball of the thumb, over the muscle
        out.push(<R key="emg" x={th[0] - 3.2} y={th[1] - 2.2} w={6.4} h={4.4} c={ink.adapted} fill={ink.ground} sw={1.6} r={1} />);
        out.push(<T key="hl" x={4} y={238} a="start" c={ink.neutral}>hand muscle</T>);
        out.push(<L key="hll" plain c={ink.axis} sw={1} p={[[52, 229], [th[0] - 1, th[1] + 2.4]]} />);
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
    <p className="nanat-caption-note">Schematic body and waveforms. The coil over the head is a figure-of-eight coil lying on the scalp above the motor strip. Both twitches are recorded at the same muscle at the base of the thumb (blue); the amber arrow is the command travelling out, down the front of the cord and out through the roots. The two times are for the person of the table below [ours, from the source’s formulas].</p>
  </Figure>;
}

/** The cortex cut across a fold: a gyrus crown where the ribbon is thick, a sulcus fundus where it
 *  is thin, white matter beneath.  Thicknesses and depths are drawn to one scale (k units per mm). */
export function FoldFigure() {
  const depth = 1.25, k = 12, crown = 62, fundus = 168, D = 104, top = 36;
  const u = x => (1 - Math.cos(2 * Math.PI * (x - crown) / (2 * (fundus - crown)))) / 2;  // 0 on the crown, 1 in the fundus
  const surf = x => top + D * u(x);
  const mm = x => choice.ribbon + 1 - 2 * u(x);                                          // 3.5 mm on the crown, 1.5 mm in the fundus
  // Depth into the ribbon is counted straight down.  On the crown and in the fundus the surface is
  // level, so there it is the true thickness; on the walls the ribbon is widened a little so that it
  // keeps a natural width across the slope.
  const slope = x => (surf(x + 0.01) - surf(x - 0.01)) / 0.02;
  const deep = x => k * mm(x) * (1 + slope(x) ** 2) ** 0.4;
  const at = (x, f) => [x, surf(x) + deep(x) * (typeof f === 'function' ? f(x) / mm(x) : f / mm(x))];
  const xs = Array.from({ length: 241 }, (_, i) => -2 + i);
  const sites = [{ x: crown }, { x: fundus }];
  sites.forEach(s => { s.t = mm(s.x); s.in = depth > s.t / 3 && depth < 2 * s.t / 3; });
  const path = (pts, close) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('') + (close ? 'Z' : '');
  return <Figure id="nanat-fold">
    <Canvas label={`A slice through a fold of the cortex, drawn to scale in depth: the pial surface on top, the grey ribbon of the cortex below it with faint cell bodies, and the white matter beneath. The fold has a crown, the top of a gyrus, where the ribbon is ${sites[0].t.toFixed(1)} millimetres thick, and a fundus, the bottom of a sulcus, where it is ${sites[1].t.toFixed(1)} millimetres thick; its middle third is shaded. Two probes go in straight down, at right angles to the level surface, one on the crown and one down the sulcus to the fundus, each to a common depth of ${depth} millimetres. ${sites.map(s => `Where the ribbon is ${s.t.toFixed(1)} millimetres thick the tip is ${s.in ? 'inside' : 'outside'} the middle third`).join('. ')}. A bar shows 1 millimetre. The thicknesses are this page's choices.`} height={206} max={236}>
      {E => {
        const out = [], outer = xs.map(x => [x, surf(x)]), bottom = 184;
        const inner = xs.map(x => at(x, mm));
        const cells = [], fibres = [];
        // faint cell bodies through the depth of the ribbon, and fibres leaving it into the white matter
        for (let x = 2; x < E - 2; x += 5.3) for (const f of [0.18, 0.42, 0.66, 0.86]) {
          const jitter = ((x * 7.13 + f * 31) % 1) - 0.5, q = at(x + jitter * 3, y => f * mm(y));
          cells.push(q);
        }
        for (let x = 6; x < E - 4; x += 9) { const a = at(x, mm), b = [a[0], a[1] + 11]; if (b[1] < bottom - 30) fibres.push([a, b]); }
        out.push(<Units key="tissue">
          <path d={path([...outer, [E + 2, bottom], [-2, bottom]], true)} fill={tone.white} stroke="none" />
          <path d={path([...outer, ...inner.slice().reverse()], true)} fill={tone.grey} stroke="none" />
          <path d={cells.map(([x, y]) => `M${(x - 0.7).toFixed(2)} ${y.toFixed(2)}a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0`).join('')} fill={tone.faint} stroke="none" />
          <path d={fibres.map(([a, b]) => `M${a[0].toFixed(2)} ${a[1].toFixed(2)}L${b[0].toFixed(2)} ${b[1].toFixed(2)}`).join('')} fill="none" stroke={tone.faint} strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
        </Units>);
        out.push(<L key="mid" plain close c="none" sw={0} fill={ink.shared} o={0.42} p={[...xs.map(x => at(x, y => mm(y) / 3)), ...xs.map(x => at(x, y => 2 * mm(y) / 3)).reverse()]} />);
        out.push(<L key="mid1" plain c={ink.shared} sw={1} p={xs.map(x => at(x, y => mm(y) / 3))} />);
        out.push(<L key="mid2" plain c={ink.shared} sw={1} p={xs.map(x => at(x, y => 2 * mm(y) / 3))} />);
        out.push(<L key="o" plain c={ink.neutral} sw={1.6} p={outer} />);
        out.push(<L key="i" plain c={ink.line} sw={1.2} p={inner} />);
        sites.forEach((s, i) => {
          const tip = at(s.x, depth), start = [s.x, 18];
          out.push(<L key={`p${i}`} plain c={ink.text} sw={1.5} p={[start, tip]} />);
          out.push(<Mark key={`m${i}`} x={tip[0]} y={tip[1]} shape="circle" size={2.8} c={s.in ? ink.adapted : ink.warn} hollow={!s.in} />);
          out.push(<Tc key={`l${i}`} x={start[0]} y={12} c={ink.neutral} lo={1} hi={E - 1}>{`${s.t.toFixed(1)} mm thick`}</Tc>);
        });
        out.push(<T key="s" x={178} y={48} a="start" c={ink.muted}>surface</T>);
        out.push(<T key="cr" x={crown - 6} y={30} a="end" c={ink.muted}>crown</T>);
        out.push(<T key="fu" x={fundus + 8} y={176} a="start" c={ink.muted}>fundus</T>);
        out.push(<T key="w" x={crown} y={150} c={ink.muted}>white matter</T>);
        out.push(<L key="bar" plain c={ink.text} sw={2} p={[[10, 174], [10 + k, 174]]} />);
        out.push(<T key="bl" x={10 + k + 4} y={178} a="start" c={ink.text}>1 mm</T>);
        out.push(<T key="d" x={E / 2} y={199} c={ink.neutral}>{`both tips ${depth} mm deep`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'grey ribbon: the cortex', shape: 'square', c: ink.neutral },
      { name: 'its middle third', shape: 'square', c: ink.shared },
      { name: 'tip inside the middle third', shape: 'circle', c: ink.adapted },
      { name: 'tip outside it', shape: 'circle', c: ink.warn, hollow: true },
    ]} />
    <p className="nanat-caption-note">The fold’s outline is schematic; thicknesses and depths are drawn to the scale bar, and depth is counted straight down, which on the crown and in the fundus is at right angles to the surface. The ribbon is drawn thick on the crown and thin in the fundus, where cortex is usually thinner; the thicknesses are this page’s choices [choice]. One common depth lands inside the middle third where the ribbon is thick and below it where the ribbon is thin. The dots are a texture standing for cell bodies, not a count.</p>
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
