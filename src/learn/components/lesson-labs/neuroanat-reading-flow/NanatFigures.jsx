import { Canvas, Figure, ink, Key, L, Mark, R, T, Tc } from './NanatShared.jsx';
import { choice, fallMm, fallMs, legs } from '../../../data/neuroanat-ladder.js';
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
