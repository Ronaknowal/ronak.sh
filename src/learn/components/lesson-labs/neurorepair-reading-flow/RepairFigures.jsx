import { Canvas, Figure, ink, Key, L, Mark, R, T, Tc } from './RepairShared.jsx';
import { calendar, calendarAxis } from '../../../data/neurorepair-sources.js';

/* Drawings for Neural Development, Injury and Repair as Engineering Constraints.
 * Colours mean the same thing in every drawing: amber for regrowth, blue for take-over by
 * surviving motor units, salmon for compensation, neutral for the muscle, the nerve and every
 * figure from a paper. Each colour is also named in words.
 * Every label has a line of its own or is clamped inside the drawing; no line or bar is drawn
 * at the height of a label. */

/** A share as the page prints it: three places, no leading zero. */
export const acc = v => (v === null || v === undefined || Number.isNaN(v) ? '—' : Math.abs(v) < 0.0005 ? '.000' : v.toFixed(3).replace(/^(-?)0\./, '$1.').replace('-', '−'));

/* ------------------------------------------------- 1. three routes back */

export function RoutesFigure() {
  const label = 'A nerve from the spinal cord to a muscle, cut at one place. Four axons: a regrown axon in amber '
    + 'crosses the cut with closely spaced nodes and reaches its own muscle fibres; a surviving axon in blue sprouts '
    + 'and adopts orphaned fibres; a misdirected regrown axon in grey leaves into a wrong branch; an orphaned group of '
    + 'fibres waits. Below, compensation in salmon: the task done another way, which adds score and no force.';
  return <Figure id="routes">
    <Canvas label={label} max={330} height={244}>
      {E => {
        const x0 = 8, cutX = Math.max(0.42 * E, 132), mx = Math.max(0.72 * E, cutX + 40), mw = E - mx - 6;
        const rows = [44, 82, 120, 158];
        const out = [];
        out.push(<R key="cord" x={x0} y={30} w={30} h={146} c={ink.line} />);
        out.push(<T key="cord1" x={x0} y={20} a="start" c={ink.text}>motor neurons</T>);
        out.push(<R key="muscle" x={mx} y={30} w={mw} h={146} c={ink.line} />);
        out.push(<T key="mus" x={mx + mw} y={20} a="end" c={ink.text}>muscle</T>);
        // fibres inside the muscle
        rows.forEach((y, i) => [-7, 0, 7].forEach(dy => out.push(<L key={`f${i}${dy}`} plain c={ink.axis} sw={1} p={[[mx + 4, y + dy], [mx + mw - 4, y + dy]]} />)));
        // the cut
        // the cut: two strokes, broken where the surviving axon passes, which the cut did not reach
        const gap = [rows[1] - 7, rows[1] + 7], at = (x1, y) => [x1 + 6 * (y - 34) / 142, y];
        [[-4, 'cut1'], [3, 'cut2']].forEach(([dx, k]) => {
          out.push(<L key={`${k}a`} plain c={ink.warn} sw={2} p={[at(cutX + dx, 34), at(cutX + dx, gap[0])]} />);
          out.push(<L key={`${k}b`} plain c={ink.warn} sw={2} p={[at(cutX + dx, gap[1]), at(cutX + dx, 176)]} />);
        });
        out.push(<T key="cutl" x={cutX + 3} y={20} c={ink.text}>the injury</T>);
        // row 0: regrown axon, amber, dense node ticks past the cut
        const y0 = rows[0];
        out.push(<L key="a0" plain c={ink.regrowth} sw={2} p={[[x0 + 30, y0], [mx, y0]]} />);
        for (let x = cutX + 14; x < mx - 2; x += 7) out.push(<L key={`n${x}`} plain c={ink.regrowth} sw={1.4} p={[[x, y0 - 3], [x, y0 + 3]]} />);
        for (let x = x0 + 42; x < cutX - 8; x += 18) out.push(<L key={`m${x}`} plain c={ink.regrowth} sw={1.4} p={[[x, y0 - 3], [x, y0 + 3]]} />);
        out.push(<T key="l0" x={x0 + 34} y={y0 - 9} a="start" c={ink.regrowth}>regrowth</T>);
        // row 1: surviving axon, blue, sprouting into row 2's fibres
        const y1 = rows[1], y2 = rows[2];
        out.push(<L key="b1" plain c={ink.takeover} sw={2} p={[[x0 + 30, y1], [mx, y1]]} />);
        out.push(<L key="sprout" c={ink.takeover} sw={1.6} p={[[mx + 0.35 * mw, y1 + 2], [mx + 0.35 * mw, y2 - 8]]} />);
        out.push(<T key="l1" x={x0 + 34} y={y1 - 9} a="start" c={ink.takeover}>take-over</T>);
        // row 2: cut axon that did not come back; its fibres are adopted by the sprout
        out.push(<L key="c2" plain c={ink.axis} sw={1.6} dash="4 4" p={[[x0 + 30, y2], [cutX - 6, y2]]} />);
        out.push(<T key="l2" x={x0 + 34} y={y2 - 9} a="start" c={ink.muted}>cut, not back</T>);
        // row 3: misdirected regrown axon leaving into a wrong branch
        const y3 = rows[3];
        out.push(<L key="d3" c={ink.neutral} sw={1.6} p={[[x0 + 30, y3], [cutX + 18, y3], [cutX + 40, y3 + 26]]} />);
        out.push(<T key="l3" x={x0 + 34} y={y3 - 9} a="start" c={ink.neutral}>misdirected</T>);
        out.push(<Tc key="l3b" x={cutX + 14} y={y3 + 44} a="start" lo={cutX + 10} hi={E - 2} c={ink.muted}>wrong branch</Tc>);
        // compensation: a separate line, no fibre
        out.push(<R key="comp" x={x0} y={222} w={10} h={10} c={ink.comp} fill={ink.comp} o={0.7} />);
        out.push(<T key="lc" x={x0 + 16} y={231} a="start" c={ink.comp}>compensation: score, no force</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 2. built by overproducing, then pruning */

export function PruneFigure() {
  const label = 'One muscle fibre drawn three times. At birth several axons end on it; by day 6 to 7 about half of '
    + 'the fibres have one; by day 15 every fibre has one. Newborn mice and rats.';
  const panels = [['at birth', 3], ['day 6 to 7', 2], ['day 15', 1]];
  return <Figure id="prune">
    <Canvas label={label} max={330} height={118}>
      {E => {
        const out = [], w = (E - 8) / 3;
        panels.forEach(([name, n], i) => {
          const x = 4 + i * w, fx = x + 8, fw = w - 16, fy = 72;
          out.push(<R key={`fib${i}`} x={fx} y={fy} w={fw} h={10} c={ink.line} fill={ink.fill} />);
          for (let k = 0; k < n; k += 1) {
            const ax = fx + fw * (k + 1) / (n + 1);
            out.push(<L key={`ax${i}${k}`} plain c={ink.neutral} sw={1.8} p={[[ax + (k - (n - 1) / 2) * 6, 14], [ax, fy - 1]]} />);
            out.push(<Mark key={`t${i}${k}`} x={ax} y={fy - 3} shape="circle" size={2.6} c={ink.neutral} />);
          }
          out.push(<Tc key={`n${i}`} x={x + w / 2} y={100} lo={x + 1} hi={x + w - 1} c={ink.text}>{name}</Tc>);
          out.push(<Tc key={`k${i}`} x={x + w / 2} y={113} lo={x + 1} hi={x + w - 1} c={ink.muted}>{`${n === 2 ? 'fewer' : n === 1 ? 'one axon' : 'several'}`}</Tc>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 3. the injury calendar */

const calPx = E => {
  const left = 8, right = E - 14, span = Math.log10(calendarAxis.hi / calendarAxis.lo);
  return v => left + (right - left) * Math.log10(Math.max(calendarAxis.lo, v) / calendarAxis.lo) / span;
};

export function CalendarFigure() {
  const pitch = 38, axisY = 12 + calendar.length * pitch + 4;
  const label = `Five times on one logarithmic axis from one hour to fifty years, each with its kind of time and setting: ${calendar.map(b => b.long).join('; ')}.`;
  return <Figure id="calendar">
    <Canvas label={label} height={axisY + 30} max={330}>
      {E => {
        const px = calPx(E), out = [];
        calendar.forEach((row, i) => {
          const y = 12 + i * pitch;
          out.push(<T key={`a${row.id}`} x={4} y={y} a="start" c={ink.text}>{row.what}</T>);
          out.push(<T key={`b${row.id}`} x={4} y={y + 13} a="start" c={ink.muted}>{`${row.kind} · ${row.setting}`}</T>);
          row.spans.forEach(([lo, hi], n) => {
            const x1 = px(lo), x2 = px(hi);
            if (x2 - x1 < 3) out.push(<Mark key={`m${row.id}${n}`} x={x1} y={y + 23} shape="diamond" size={3.2} c={ink.neutral} />);
            else out.push(<R key={`r${row.id}${n}`} x={x1} y={y + 20.5} w={x2 - x1} h={5} c={ink.neutral} fill={ink.neutral} o={0.55} sw={1} r={1} />);
          });
        });
        out.push(<L key="axis" plain c={ink.axis} sw={1.4} p={[[px(calendarAxis.lo), axisY], [px(calendarAxis.hi), axisY]]} />);
        calendarAxis.ticks.forEach(([v, name]) => {
          out.push(<L key={`k${name}`} plain c={ink.axis} sw={1.2} p={[[px(v), axisY], [px(v), axisY + 3.4]]} />);
          out.push(<Tc key={`t${name}`} x={px(v)} y={axisY + 14} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
        });
        out.push(<T key="xl" x={E - 4} y={axisY + 27} a="end" c={ink.muted}>time, each step ten times longer</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------- 4. the readings, day by day */

const DAYS = ['30', '60', '120', '240'];
export const READING_STYLE = [
  ['score gain', 'score gain', 'square'],
  ['constrained score gain', 'constrained score gain', 'diamond'],
  ['amplitude ratio', 'amplitude', 'triangle'],
  ['motor-unit count ratio', 'motor-unit count', 'cross'],
  ['late motor units', 'late motor units (of 20 sampled)', 'circle'],
];

/** detect: { day: { arm: {mean} } } for one setting. */
export function ReadingsCanvas({ detect, label, fit = false }) {
  return <Canvas label={label} max={330} height={170} fit={fit}>
    {E => {
      const left = 34, right = E - 14, top = 10, bottom = 140;
      const x = i => left + (right - left) * i / (DAYS.length - 1);
      const y = v => bottom - (bottom - top) * (v - 0.45) / 0.5;
      const out = [];
      [0.5, 0.6, 0.7, 0.8, 0.9].forEach(v => {
        out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(v)], [right, y(v)]]} />);
        out.push(<T key={`gy${v}`} x={left - 5} y={y(v) + 4} a="end" c={ink.axis}>{acc(v).slice(0, 2)}</T>);
      });
      out.push(<L key="xa" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
      DAYS.forEach((d, i) => out.push(<Tc key={`d${d}`} x={x(i)} y={bottom + 14} lo={1} hi={E - 1} c={ink.axis}>{d}</Tc>));
      out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>days after the injury</T>);
      READING_STYLE.forEach(([key, , shape]) => {
        const pts = DAYS.map((d, i) => [x(i), y(detect[d][key].mean)]);
        const c = ink.neutral;
        out.push(<L key={`l${key}`} plain c={c} sw={1.6} p={pts} />);
        pts.forEach(([px, py], i) => out.push(<Mark key={`p${key}${i}`} x={px} y={py} shape={shape} size={3.4} c={c} />));
      });
      return out;
    }}
  </Canvas>;
}

export const readingsKey = READING_STYLE.map(([key, name, shape]) => ({ name, shape, c: ink.neutral }));

export function ReadingsKey() {
  return <Key items={readingsKey} />;
}
