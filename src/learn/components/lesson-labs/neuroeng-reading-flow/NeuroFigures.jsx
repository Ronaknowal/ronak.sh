import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './NeuroShared.jsx';
import { choices, constants, decades, ladder } from '../../../data/neuroeng-scales.js';
import { arms, sweep, world } from '../../../data/neuroeng-results.js';

/* Drawings for Neural Engineering: From Biological Questions to Engineered Systems.
 * Colours mean the same thing in every drawing: amber for the chart of past cases,
 * blue for a rule that walks the chain, salmon for a faked reply, neutral for the chain
 * itself, for the fitted line and for anything measured.
 *
 * Every label has a line of its own or is clamped inside the drawing. No line, bar or
 * axis is drawn at the height of a label. */

export const LINKS = ['muscle', 'junction', 'forearm', 'upper arm', 'root'];
/** A non-negative number to `digits` places, rounded as Python's format rounds it: from the exact
 *  value of the double, and to the even digit when that value lies exactly half-way. The programs
 *  print with Python, so the page and their saved outputs agree in the last digit. */
export const rounded = (v, digits = 3) => {
  const exact = Math.abs(v).toFixed(40), cut = exact.indexOf('.') + 1 + digits;
  if (!/^50*$/.test(exact.slice(cut))) return Math.abs(v).toFixed(digits);
  const kept = exact.slice(0, cut), even = Number(kept[kept.length - 1]) % 2 === 0;
  return even ? kept : (Number(kept) + 10 ** -digits).toFixed(digits);
};
/** Accuracy as the page prints it: three places, no leading zero. */
export const acc = v => rounded(v).replace(/^0\./, '.');

/* ------------------------------------------------- 1. the chain and the two replies */

/** One shock at the forearm, two arrivals at the muscle, one clock. */
export function ChainFigure() {
  const want = world.baseLatency + world.stepLatency * 2;
  return <Figure id="chain">
    <Canvas label={`Five links in a row: 1 muscle, 2 junction, 3 forearm, 4 upper arm, 5 root. A shock at the forearm reaches the muscle twice: directly after ${world.directLatency} milliseconds, and along the chain after ${want.toFixed(1)} milliseconds. Only the later arrival shows that the chain carried the signal.`} height={166}>
      {E => {
        const left = 26, right = E - 26, step = (right - left) / 4;
        const x = j => left + (j - 1) * step;
        const chainY = 36, out = [];
        out.push(<L key="spine" plain c={ink.axis} sw={2} p={[[x(1), chainY], [x(5), chainY]]} />);
        LINKS.forEach((label, i) => {
          const j = i + 1;
          out.push(<C key={`n${j}`} x={x(j)} y={chainY} r={4.4} c={ink.neutral} fill={ink.fill} sw={2} />);
          // two lines of names: neighbours never share a line
          out.push(<Tc key={`l${j}`} x={x(j)} y={chainY - (j % 2 === 0 ? 23 : 11)} c={ink.muted} lo={1} hi={E - 1}>{`${j} ${label}`}</Tc>);
        });
        out.push(<L key="shock" c={ink.text} sw={2} p={[[x(3), chainY + 27], [x(3), chainY + 9]]} />);
        out.push(<Tc key="shocklabel" x={x(3)} y={chainY + 39} c={ink.text} b lo={1} hi={E - 1}>one shock, here</Tc>);

        const axisY = 130, tmax = 5.2, tx = t => left + (right - left) * (t / tmax);
        const w = world.window, markY = axisY - 26;
        out.push(<R key="win" x={tx(want - w)} y={axisY - 18} w={tx(want + w) - tx(want - w)} h={18}
          c={ink.adapted} fill={ink.adapted} o={0.16} dash="3 3" sw={1.1} r={1} />);
        out.push(<L key="axis" plain c={ink.axis} sw={1.6} p={[[left, axisY], [right, axisY]]} />);
        for (let t = 0; t <= 5; t += 1) {
          out.push(<L key={`tick${t}`} plain c={ink.axis} sw={1.2} p={[[tx(t), axisY], [tx(t), axisY + 3.4]]} />);
          out.push(<Tc key={`tl${t}`} x={tx(t)} y={axisY + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
        }
        out.push(<T key="unit" x={right} y={axisY + 27} a="end" c={ink.muted}>time at the muscle (ms)</T>);
        out.push(<L key="a1" plain c={ink.warn} sw={1.8} p={[[tx(world.directLatency), axisY], [tx(world.directLatency), markY]]} />);
        out.push(<Mark key="m1" x={tx(world.directLatency)} y={markY} shape="circle" c={ink.warn} size={4.2} hollow />);
        out.push(<L key="a2" plain c={ink.adapted} sw={1.8} p={[[tx(want), axisY], [tx(want), markY]]} />);
        out.push(<Mark key="m2" x={tx(want)} y={markY} shape="circle" c={ink.adapted} size={4.2} />);
        out.push(<Tc key="t1" x={tx(world.directLatency)} y={markY - 9} c={ink.warn} b lo={1} hi={E - 1}>{`${world.directLatency} ms`}</Tc>);
        out.push(<Tc key="t2" x={tx(want)} y={markY - 9} c={ink.adapted} b lo={1} hi={E - 1}>{`${want.toFixed(1)} ms`}</Tc>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a faked reply: the shock reached the muscle itself (open circle)', shape: 'circle', c: ink.warn, hollow: true },
      { name: 'a real reply: it travelled the chain (filled circle)', shape: 'circle', c: ink.adapted },
      { name: `the window around the predicted time, ${want.toFixed(1)} ± ${world.window} ms`, line: true, c: ink.adapted, dash: '3 3' },
    ]} />
  </Figure>;
}

/* ------------------------------------------------------------- 2. the scoreboards */

const BOARD = {
  seen: {
    label: 'Share of familiar cases located by each way of answering, with every one of the 20 worlds as a dot.',
    rows: [
      ['no_model', 'tap the muscle, then stop', ink.line],
      ['most_common', 'always the commonest answer (floor)', ink.line],
      ['chart_answered_400', 'look-up, yes/no', ink.shared],
      ['chart_times_400', 'look-up, times', ink.shared],
      ['walk_whether', 'walk the chain, yes/no *', ink.adapted],
      ['rival_cut', 'walk the chain, one learned cut', ink.adapted],
      ['rule_predicted', 'walk the chain, predicted times', ink.adapted],
      ['rival_line_400', 'line fitted to the records', ink.text],
    ],
  },
  unseen: {
    label: 'Share of cases located when the block is in the upper arm, a place the records do not hold, with every one of the 20 worlds as a dot.',
    rows: [
      ['chart_times_400', 'every look-up, tap, and the floor', ink.shared],
      ['walk_whether', 'walk the chain, yes/no *', ink.adapted],
      ['rival_cut', 'walk the chain, one learned cut', ink.adapted],
      ['rival_line_400', 'line fitted to the records', ink.text],
      ['rule_predicted', 'walk the chain, predicted times', ink.adapted],
    ],
  },
};

/** One row per way of answering: its name, then on the next line a bar to the mean with
 *  the 95% t interval across it, and under the bar one dot for each world. */
export function ScoreFigure({ kind }) {
  const board = BOARD[kind], rowH = 31;
  return <Figure id={`scores-${kind}`}>
    <Canvas label={board.label} height={8 + board.rows.length * rowH + 30}>
      {E => {
        const left = 4, right = E - 40, out = [];
        const px = v => left + (right - left) * v;
        board.rows.forEach(([key, name, c], i) => {
          const r = arms[kind][key], y = 12 + i * rowH, barY = y + 9, dotY = y + 16;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.muted}>{name}</T>);
          out.push(<L key={`t${i}`} plain c={ink.axis} sw={0.8} p={[[px(0), barY], [px(1), barY]]} />);
          if (r.mean > 0) out.push(<L key={`b${i}`} plain c={c} sw={4.4} p={[[px(0), barY], [px(r.mean), barY]]} />);
          if (r.half > 0) out.push(<L key={`e${i}`} plain c={c === ink.text ? ink.line : ink.text} sw={1.6}
            p={[[px(Math.max(0, r.mean - r.half)), barY], [px(Math.min(1, r.mean + r.half)), barY]]} />);
          r.worlds.forEach((v, n) => out.push(<C key={`d${i}-${n}`} x={px(v)} y={dotY} r={1.15} c={c} fill={c} sw={0.6} />));
          out.push(<T key={`v${i}`} x={right + 5} y={barY + 3.4} a="start" c={ink.text}>{acc(r.mean)}</T>);
        });
        const axisY = 12 + board.rows.length * rowH - 4;
        out.push(<L key="axis" plain c={ink.axis} sw={1.2} p={[[px(0), axisY], [px(1), axisY]]} />);
        [0, 0.25, 0.5, 0.75, 1].forEach(v => {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[px(v), axisY], [px(v), axisY + 3]]} />);
          out.push(<Tc key={`x${v}`} x={px(v)} y={axisY + 13} c={ink.axis} lo={1} hi={E - 1}>{v === 0 ? '0' : v === 1 ? '1' : String(v).slice(1)}</Tc>);
        });
        out.push(<T key="xl" x={left} y={axisY + 25} a="start" c={ink.muted}>share of cases located</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'look-up in the chart of past cases', line: true, c: ink.shared },
      { name: 'a rule that walks the chain', line: true, c: ink.adapted },
      { name: 'a line fitted to the records', line: true, c: ink.text },
      ...(kind === 'seen' ? [{ name: 'no measurement beyond the muscle, and the floor', line: true, c: ink.line }] : []),
    ]} />
    <p className="neuro-caption-note">The thin stroke across the end of a bar is the 95% t interval over the 20 worlds; the dots under a bar are those worlds, one each. A row marked * was scored after the finals had been read, on the same cases.</p>
  </Figure>;
}

/* ------------------------------------------------------------- 3. the decade chart */

const e = constants.charge.value, base = ladder();
const AXES = [
  { title: `charge: ${decades.charge.toFixed(2)} decades`, span: decades.charge, marks: [
    { at: 0, shape: 'circle', text: 'one ion: 1.6 × 10⁻¹⁹ C' },
    { at: Math.log10(base.perOpening / e), shape: 'square', text: 'one opening, heart-cell channel: 1 fC' },
    { at: decades.charge, shape: 'square', text: 'one spike: a floor, at least 0.9 pC' }] },
  { title: `voltage of one spike: ${decades.whereYouStand.toFixed(2)} decades`, span: decades.whereYouStand, marks: [
    { at: 0, shape: 'circle', text: `outside: ${Math.round(constants.outsideSpike.value * 1e6)} µV (${constants.outsideSpike.units} units, 2 mice)` },
    { at: decades.whereYouStand, shape: 'diamond', text: `inside: about ${Math.round(choices.swing.value * 1e3)} mV, from threshold` }] },
  { title: `time: ${decades.time.toFixed(2)} decades`, span: decades.time, marks: [
    { at: 0, shape: 'circle', text: 'one opening: 1 ms (heart cell)' },
    { at: decades.time, shape: 'circle', text: `a simple reaction: ${Math.round(constants.reaction.value * 1e3)} ms` }] },
  { title: `distance: ${decades.distance.toFixed(2)} decades`, span: decades.distance, marks: [
    { at: 0, shape: 'diamond', text: 'a pore: about 1 nm' },
    { at: decades.distance, shape: 'diamond', text: `shoulder to hand: ${choices.armLength.value} m` }] },
  { title: `across the membrane: ${decades.membraneVoltage.toFixed(2)} decades`, span: decades.membraneVoltage, grey: true, marks: [
    { at: 0, shape: 'diamond', text: `${Math.round(choices.drive.value * 1e3)} mV and ${Math.round(choices.swing.value * 1e3)} mV:` },
    { at: decades.membraneVoltage, shape: 'diamond', text: 'two choices of ours, not a measurement' }] },
];
const axisHeight = a => 24 + 12 * a.marks.length + 8;

/** Five bars that start at the same place. A bar's length is its number of decades, and
 *  every decade has the same length on all five. */
export function DecadeFigure() {
  const height = 6 + AXES.reduce((n, a) => n + axisHeight(a), 0);
  return <Figure id="decades">
    <Canvas label={`Five bars on one scale of decades. Charge, from one ion to one spike: ${decades.charge.toFixed(2)} decades. The voltage of one spike, from 116 microvolts outside the cell to about 80 millivolts inside it: ${decades.whereYouStand.toFixed(2)}. Time, from one channel opening to a simple reaction: ${decades.time.toFixed(2)}. Distance, from a pore to an arm: ${decades.distance.toFixed(2)}. Voltage across the membrane, 50 to 80 millivolts: ${decades.membraneVoltage.toFixed(2)}, two choices of this page and not a measurement.`} height={height}>
      {E => {
        const left = 8, right = E - 8, unit = (right - left) / 9, out = [];
        let y = 14;
        AXES.forEach((a, i) => {
          const c = a.grey ? ink.axis : ink.neutral, barY = y + 9;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={a.grey ? ink.muted : ink.text} b={!a.grey}>{a.title}</T>);
          out.push(<L key={`b${i}`} plain c={c} sw={2.4} dash={a.grey ? '3 3' : undefined} p={[[left, barY], [left + a.span * unit, barY]]} />);
          for (let d = 1; d < a.span; d += 1) out.push(<L key={`k${i}-${d}`} plain c={ink.axis} sw={1} p={[[left + d * unit, barY - 3], [left + d * unit, barY + 3]]} />);
          a.marks.forEach((m, n) => {
            const x = left + m.at * unit;
            out.push(<Mark key={`m${i}-${n}`} x={x} y={barY} shape={m.shape} c={c} size={3.2} />);
            out.push(<Tc key={`t${i}-${n}`} x={x} y={barY + 14 + 12 * n} a={n === 0 ? 'start' : 'end'} c={a.grey ? ink.muted : ink.neutral} lo={left} hi={E - 1}>{m.text}</Tc>);
          });
          y += axisHeight(a);
        });
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'read from a paper, with its conditions', shape: 'circle', c: ink.neutral },
      { name: 'arithmetic of ours on sourced and chosen numbers', shape: 'square', c: ink.neutral },
      { name: 'a number this page chose', shape: 'diamond', c: ink.neutral },
    ]} />
    <p className="neuro-caption-note">Each tick on a bar is one decade, a factor of ten. The labels under a bar name its marks from left to right.</p>
  </Figure>;
}

/* ------------------------------------------------------------------ 4. the sweeps */

const SERIES = [
  ['chart_answered_seen', 'look-up, yes/no', ink.shared, 'cross'],
  ['rule_cut_seen', 'walk the chain, one learned cut', ink.adapted, 'triangle'],
  ['rule_predicted_seen', 'walk the chain, predicted times', ink.adapted, 'square'],
  ['chart_times_seen', 'look-up, times', ink.shared, 'circle'],
];
const first = rows => rows[0], last = rows => rows[rows.length - 1], at = (r, key) => acc(r[key].mean);
const SWEEP = {
  share: { rows: sweep.share, xlabel: 'share of shocks that also twitch', fmt: v => (v === 0 ? '0' : v === 1 ? '1' : String(v).slice(1)),
    label: `As the share of shocks that also twitch the muscle directly rises from 0 to 1, look-up on yes or no falls from ${at(first(sweep.share), 'chart_answered_seen')} to ${at(last(sweep.share), 'chart_answered_seen')} and the walk with one learned cut falls to ${at(last(sweep.share), 'rule_cut_seen')}, while look-up on times and the walk with predicted times stay near .99.` },
  speed: { rows: sweep.speed, xlabel: 'spread of speed between people', fmt: v => `${Math.round(v * 100)}%`,
    label: `As the spread of conduction speed between people rises from 0 to 30 per cent, the walk with predicted times falls from ${at(first(sweep.speed), 'rule_predicted_seen')} to ${at(last(sweep.speed), 'rule_predicted_seen')}, while look-up on times stays near .99, look-up on yes or no near .90 and the walk with one learned cut near .85.` },
};

/** Means joined by lines, and every one of the five worlds as a small dot beside its mean. */
export function SweepFigure({ kind }) {
  const s = SWEEP[kind], xs = s.rows.map(r => r.setting);
  return <Figure id={`sweep-${kind}`}>
    <Canvas label={s.label} height={150}>
      {E => {
        const out = [], left = 30, right = E - 12, top = 10, bot = 108;
        // the first and last settings stand clear of the axis, so that no mark reaches a tick label
        const xpx = v => left + 10 + (right - left - 16) * ((v - xs[0]) / (xs[xs.length - 1] - xs[0]));
        const ypx = v => bot - (bot - top) * ((v - 0.5) / 0.5);
        [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} dash="2 4" p={[[left, ypx(v)], [right, ypx(v)]]} />);
          out.push(<T key={`yl${v}`} x={left - 4} y={ypx(v) + 3.4} a="end" c={ink.axis}>{v === 1 ? '1' : String(v).slice(1)}</T>);
        });
        out.push(<L key="y" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot]]} />);
        out.push(<L key="x" plain c={ink.axis} sw={1.2} p={[[left, bot], [right, bot]]} />);
        xs.forEach(v => {
          out.push(<L key={`xt${v}`} plain c={ink.axis} sw={1.2} p={[[xpx(v), bot], [xpx(v), bot + 3]]} />);
          out.push(<Tc key={`xl${v}`} x={xpx(v)} y={bot + 14} c={ink.axis} lo={1} hi={E - 1}>{s.fmt(v)}</Tc>);
        });
        out.push(<T key="xn" x={right} y={bot + 27} a="end" c={ink.muted}>{s.xlabel}</T>);
        out.push(<T key="yn" x={2} y={bot + 39} a="start" c={ink.muted}>upward: share of familiar cases located</T>);
        SERIES.forEach(([key, , c, shape], n) => {
          out.push(<L key={`l${key}`} plain c={c} sw={1.8} p={s.rows.map(r => [xpx(r.setting), ypx(r[key].mean)])} />);
          s.rows.forEach((r, i) => {
            r[key].worlds.forEach((v, w) => out.push(<C key={`d${key}${i}-${w}`} x={xpx(r.setting) + (n - 1.5) * 2.6} y={ypx(v)} r={1} c={c} fill={c} sw={0.5} />));
            out.push(<Mark key={`m${key}${i}`} x={xpx(r.setting)} y={ypx(r[key].mean)} shape={shape} c={c} size={3} hollow={shape === 'triangle'} />);
          });
        });
        return out;
      }}
    </Canvas>
    <Key items={SERIES.map(([, name, c, shape]) => ({ name, shape, c, hollow: shape === 'triangle' }))} />
    <p className="neuro-caption-note">Large marks are means over five worlds, small dots the five worlds. Where two lines lie on one another near .99, both are drawn.</p>
  </Figure>;
}
