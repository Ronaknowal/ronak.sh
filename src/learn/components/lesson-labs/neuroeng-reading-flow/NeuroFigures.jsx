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

/* ------------------------------------------------- drawings of the objects themselves
 * Schematic, not to scale.  Colours keep the page's meanings: blue for what travels the
 * chain (a real reply, a rule that walks it), salmon for a faked reply, neutral for the
 * body and for measured quantities.  Every number is read from the data modules. */

const ellipse = (cx, cy, rx, ry, a0 = 0, a1 = 360, n = 36) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});

/** The arm with its five links, one shock at the forearm, and the two ways a reply can reach the muscle. */
export function ArmFigure() {
  const nodes = [[204, 66], [160, 61], [110, 56], [58, 54], [30, 52]];
  return <Figure id="arm">
    <Canvas label="A schematic arm, not to scale, with the spinal cord at the left. A nerve leaves the cord at the root, link 5, runs through the upper arm, link 4, and the forearm, link 3, and ends on the muscle at the junction, link 2; the muscle itself is link 1. A stimulating electrode gives one shock at link 3 and a recording electrode sits on the muscle. The real reply runs along the nerve from link 3 through link 2 to link 1. The faked reply is current that spreads through the tissue of the forearm straight to the muscle. A block at link 4, marked with a cross, lies behind the shock, so this shock cannot reveal it. An enlarged view of link 2 shows a nerve ending on a muscle fibre." height={198} max={236}>
      {E => {
        const out = [];
        out.push(<L key="cord" plain close c={ink.line} sw={1.3} fill={ink.neutral} o={0.12} p={[[8, 6], [20, 6], [20, 118], ...ellipse(14, 118, 6, 5, 0, 180, 8), [8, 118]]} />);
        out.push(<L key="arm" plain close c={ink.axis} sw={1.1} fill={ink.neutral} o={0.05} p={[[22, 38], [80, 40], [206, 46], [228, 44], [233, 58], [228, 70], [206, 76], [80, 78], [22, 76]]} />);
        out.push(<L key="muscle" plain close c={ink.neutral} sw={1.3} fill={ink.neutral} o={0.18} p={[[150, 67], [168, 62], [214, 62], [226, 67], [214, 72], [168, 72]]} />);
        out.push(<L key="nerve" plain c={ink.neutral} sw={2} p={[[20, 52], [30, 52], [58, 54], [110, 56], [150, 57], [160, 61]]} />);
        out.push(<L key="x1" plain c={ink.text} sw={2} p={[[54, 49], [62, 59]]} />);
        out.push(<L key="x2" plain c={ink.text} sw={2} p={[[54, 59], [62, 49]]} />);
        out.push(<L key="shock" c={ink.text} sw={2} p={[[110, 18], [110, 45]]} />);
        out.push(<T key="sl" x={110} y={12} c={ink.text}>shock</T>);
        out.push(<L key="real" c={ink.adapted} sw={2.2} p={[[113, 58], [150, 59], [160, 63], [198, 66]]} />);
        out.push(<L key="fake" c={ink.warn} sw={1.8} dash="4 3" p={[[112, 47], [124, 64], [150, 75], [180, 76], [200, 71]]} />);
        nodes.forEach(([x, y], i) => { if (i !== 3) out.push(<C key={`n${i}`} x={x} y={y} r={2.8} c={ink.neutral} fill={ink.fill} sw={1.6} />); });
        out.push(<L key="rec" plain c={ink.neutral} sw={1.4} p={[[218, 72], [218, 82]]} />);
        out.push(<R key="recp" x={214} y={82} w={8} h={5} c={ink.neutral} fill={ink.ground} sw={1.4} r={1} />);
        out.push(<T key="rl" x={232} y={100} a="end" c={ink.neutral}>record</T>);
        const tag = (text, tx, ty, nx, ny, key, a = 'middle') => {
          out.push(<L key={`${key}l`} plain c={ink.axis} sw={1} p={[[nx, ny], [tx, ty > ny ? ty - 11 : ty + 3]]} />);
          out.push(<Tc key={key} x={tx} y={ty} a={a} c={ink.muted} lo={1} hi={E - 1}>{text}</Tc>);
        };
        tag('5 root', 42, 96, 30, 55, 'l5');
        tag('4 upper arm', 58, 14, 58, 47, 'l4');
        tag('3 forearm', 96, 96, 108, 59, 'l3');
        tag('2 junction', 168, 28, 160, 58, 'l2');
        tag('1 muscle', 206, 14, 204, 62, 'l1');
        out.push(<T key="cl" x={2} y={136} a="start" c={ink.muted}>spinal cord</T>);
        out.push(<L key="lead" plain c={ink.axis} sw={1} dash="2 3" p={[[160, 64], [160, 120]]} />);
        out.push(<T key="it" x={116} y={130} a="start" c={ink.muted}>link 2, enlarged</T>);
        out.push(<L key="fib" plain c={ink.neutral} sw={2} p={[[176, 136], [176, 146]]} />);
        [158, 176, 194].forEach((x, i) => {
          out.push(<L key={`br${i}`} plain c={ink.neutral} sw={1.6} p={[[176, 146], [x, 152]]} />);
          out.push(<C key={`b${i}`} x={x} y={155} r={3.4} c={ink.neutral} fill={ink.fill} sw={1.6} />);
        });
        out.push(<R key="mf" x={140} y={160} w={92} h={16} c={ink.neutral} fill={ink.neutral} o={0.12} sw={1.3} r={3} />);
        for (let x = 148; x < 230; x += 8) out.push(<L key={`s${x}`} plain c={ink.axis} sw={1} p={[[x, 162], [x, 174]]} />);
        out.push(<T key="ne" x={152} y={150} a="end" c={ink.neutral}>nerve ending</T>);
        out.push(<T key="mfl" x={186} y={192} c={ink.neutral}>muscle fibre</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'real reply: along the nerve, links 3 → 2 → 1', line: true, c: ink.adapted },
      { name: 'faked reply: current spreads through the forearm to the muscle', line: true, c: ink.warn, dash: '4 3' },
      { name: 'cross: a block at link 4, behind the shock', shape: 'cross', c: ink.text },
    ]} />
    <p className="neuro-caption-note">Schematic, not to scale. A shock at link 3 tests only links 3, 2 and 1; a block further up the arm cannot stop this reply, so finding it needs a shock above it.</p>
  </Figure>;
}

/** One arm, block at the root, read by the two walks: the window of each link, and the replies. */
export function WalkFigure() {
  const t = j => world.baseLatency + world.stepLatency * (j - 1), w = world.window, d = world.directLatency;
  return <Figure id="walk">
    <Canvas label={`One arm with its block at the root, read by the two rules, with the random error left out. Shocks at links 1 to 4 each give a real reply inside the window around the predicted time: ${[1, 2, 3, 4].map(j => `${t(j).toFixed(1)} milliseconds`).join(', ')}. The shock at the root, link 5, gives no real reply; its window around ${t(5).toFixed(1)} milliseconds is empty, but the shock also twitches the muscle directly, a faked reply at ${d} milliseconds. The walk on predicted times passes links 1 to 4 and names the root. The walk on yes or no sees a reply after every shock and says nothing is blocked.`} height={188} max={236}>
      {E => {
        const left = 76, right = E - 6, x = v => left + (right - left) * v / 6.5, out = [];
        LINKS.forEach((name, i) => {
          const j = i + 1, y = 12 + 20 * i;
          out.push(<T key={`n${j}`} x={left - 6} y={y + 4} a="end" c={ink.muted}>{`${j} ${name}`}</T>);
          out.push(<L key={`b${j}`} plain c={ink.axis} sw={1} p={[[left, y], [right, y]]} />);
          out.push(<R key={`w${j}`} x={x(t(j) - w)} y={y - 7} w={x(t(j) + w) - x(t(j) - w)} h={14} c={ink.adapted} fill={ink.adapted} o={0.14} dash="3 3" sw={1} r={1} />);
          if (j < 5) out.push(<Mark key={`r${j}`} x={x(t(j))} y={y} shape="circle" size={3.2} c={ink.adapted} />);
          else out.push(<Mark key="f5" x={x(d)} y={y} shape="circle" size={3.2} c={ink.warn} hollow />);
        });
        const ay = 102;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
        [0, 2, 4, 6].forEach(v => {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[x(v), ay], [x(v), ay + 3]]} />);
          out.push(<Tc key={`t${v}`} x={x(v)} y={ay + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v)}</Tc>);
        });
        out.push(<T key="at" x={right} y={ay + 28} a="end" c={ink.muted}>reply time at the muscle (ms)</T>);
        out.push(<T key="v1" x={2} y={ay + 50} a="start" c={ink.adapted}>predicted times: root window empty</T>);
        out.push(<T key="v1b" x={2} y={ay + 63} a="start" c={ink.adapted}>→ the root is blocked</T>);
        out.push(<T key="v2" x={2} y={ay + 78} a="start" c={ink.neutral}>yes/no: all replied → nothing blocked</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'window around the predicted time', shape: 'square', c: ink.adapted, hollow: true },
      { name: 'real reply', shape: 'circle', c: ink.adapted },
      { name: 'faked reply', shape: 'circle', c: ink.warn, hollow: true },
    ]} />
    <p className="neuro-caption-note">Each row is one shock, at the link named on the left; random error is left out so the windows are easy to see. Both rules walk out from the muscle. Only the walk on predicted times notices that the reply after the shock at the root came far too early to have travelled the chain.</p>
  </Figure>;
}

/** The bare sphere as a capacitor, and one open channel. */
export function SphereFigure() {
  const L0 = ladder(), um = Math.round(choices.diameter.value * 1e6), mVs = Math.round(choices.swing.value * 1e3), drive = Math.round(choices.drive.value * 1e3);
  const pF = (L0.capacitance * 1e12).toFixed(1), pC = (L0.spikeCharge * 1e12).toFixed(3), pA = (L0.current * 1e12).toFixed(2), fC = (L0.perOpening * 1e15).toFixed(2);
  const pS = Math.round(constants.conductance.value * 1e12), open = (constants.openTime.value * 1e3).toFixed(1), ions = Math.round(L0.ionsPerOpening).toLocaleString('en-US');
  return <Figure id="sphere">
    <Canvas label={`Left: a cell body drawn as a bare sphere ${um} micrometres across. Its membrane is a thin shell that holds ${pF} picofarads; swinging it by ${mVs} millivolts takes Q = C times delta V = ${pC} picocoulombs, a floor. Right: one open channel, a pore through the membrane, conducting ${pS} picosiemens for about ${open} millisecond; at a driving force of ${drive} millivolts it passes ${pA} picoamperes and one opening moves ${fC} femtocoulombs, about ${ions} ions. Dividing the floor by one opening gives about ${Math.round(L0.openings)} openings, a count that depends on the driving force and is not a floor.`} height={200} max={236}>
      {E => {
        const out = [], cx = 56, cy = 82;
        out.push(<L key="o" plain close c={ink.neutral} sw={1.6} fill={ink.neutral} o={0.18} p={ellipse(cx, cy, 46, 46, 0, 360, 48)} />);
        out.push(<L key="i" plain close c={ink.line} sw={1.2} fill={ink.ground} o={1} p={ellipse(cx, cy, 40, 40, 0, 360, 48)} />);
        out.push(<L key="d1" c={ink.muted} sw={1.2} p={[[cx, 78], [cx + 44, 78]]} />);
        out.push(<L key="d2" c={ink.muted} sw={1.2} p={[[cx, 78], [cx - 44, 78]]} />);
        out.push(<T key="dl" x={cx} y={70} c={ink.muted}>{`${um} µm`}</T>);
        out.push(<T key="cl" x={cx} y={96} c={ink.neutral}>{`C ${pF} pF`}</T>);
        out.push(<T key="vl" x={cx} y={110} c={ink.neutral}>{`ΔV ${mVs} mV`}</T>);
        out.push(<T key="mb" x={cx} y={18} c={ink.muted}>membrane</T>);
        out.push(<L key="mbl" plain c={ink.axis} sw={1} p={[[cx, 22], [cx, 36]]} />);
        out.push(<Tc key="q" x={cx} y={146} c={ink.text} lo={1} hi={124}>{`Q = C·ΔV = ${pC} pC`}</Tc>);
        out.push(<T key="qf" x={cx} y={160} c={ink.text} b>a floor</T>);
        // one open channel
        const px = 182, top = 40, bot = 56;
        out.push(<T key="ct" x={128} y={14} a="start" c={ink.muted}>one open channel</T>);
        out.push(<T key="out" x={128} y={28} a="start" c={ink.muted}>outside</T>);
        out.push(<T key="in" x={128} y={74} a="start" c={ink.muted}>inside</T>);
        out.push(<L key="m1" plain close c={ink.line} sw={1} fill={ink.neutral} o={0.18} p={[[128, top], [168, top], [168, bot], [128, bot]]} />);
        out.push(<L key="m2" plain close c={ink.line} sw={1} fill={ink.neutral} o={0.18} p={[[196, top], [234, top], [234, bot], [196, bot]]} />);
        out.push(<L key="w1" plain close c={ink.neutral} sw={1.3} fill={ink.fill} p={[[166, top - 6], [175, top - 6], [176, bot + 6], [166, bot + 6]]} />);
        out.push(<L key="w2" plain close c={ink.neutral} sw={1.3} fill={ink.fill} p={[[189, top - 6], [198, top - 6], [198, bot + 6], [188, bot + 6]]} />);
        out.push(<L key="ion" c={ink.adapted} sw={2} p={[[px, top - 16], [px, bot + 16]]} />);
        out.push(<T key="c1" x={124} y={92} a="start" c={ink.neutral}>{`${pS} pS for ${open} ms`}</T>);
        out.push(<T key="c2" x={124} y={106} a="start" c={ink.neutral}>{`drive ${drive} mV`}</T>);
        out.push(<T key="c3" x={124} y={120} a="start" c={ink.neutral}>{`${pA} pA, ${fC} fC`}</T>);
        out.push(<T key="c4" x={124} y={134} a="start" c={ink.neutral}>{`≈ ${ions} ions`}</T>);
        out.push(<Tc key="n" x={E / 2} y={182} c={ink.text} lo={1} hi={E - 1}>{`openings = Q ÷ ${fC} fC ≈ ${Math.round(L0.openings)}`}</Tc>);
        out.push(<T key="nf" x={E / 2} y={196} c={ink.muted}>a count, not a floor</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale. The shell is the capacitor: the charge to swing it is a floor [ours, on the measured capacitance per area and our chosen size and swing]. The channel figures are a heart cell’s [source] at our chosen drive [choice], so the count of openings moves with the drive.</p>
  </Figure>;
}

/** A cochlear implant: the cochlea unrolled, base to apex, an array of contacts whose fields overlap. */
export function CochleaFigure() {
  return <Figure id="cochlea">
    <Canvas label="A cochlear implant, schematic and not to scale. The cochlea is drawn unrolled as a tapering strip from its base, which responds to high frequencies, to its apex, which responds to low ones. An array of contacts lies along it. Current from one contact spreads in a cloud that overlaps the clouds of its neighbours, so one electrode does not act on one band alone. The number of contacts drawn is not a device's." height={124} max={236}>
      {E => {
        const out = [], n = 9, x0 = 22, step = 20, y = 56;
        for (let i = 0; i < 10; i += 1) {
          const a = 10 + 21.6 * i, b = a + 21.6, h = v => 16 - 9 * (v - 10) / 216;
          out.push(<L key={`g${i}`} plain close c="none" sw={0} fill={ink.neutral} o={0.06 + 0.025 * (9 - i)} p={[[a, y - h(a)], [b, y - h(b)], [b, y + h(b)], [a, y + h(a)]]} />);
        }
        out.push(<L key="edge" plain close c={ink.line} sw={1.2} p={[[10, y - 16], [226, y - 7], [226, y + 7], [10, y + 16]]} />);
        out.push(<T key="hf" x={10} y={16} a="start" c={ink.muted}>high frequency</T>);
        out.push(<T key="lf" x={226} y={30} a="end" c={ink.muted}>low frequency</T>);
        out.push(<T key="b" x={10} y={88} a="start" c={ink.muted}>base</T>);
        out.push(<T key="ap" x={226} y={88} a="end" c={ink.muted}>apex</T>);
        out.push(<L key="arr" plain c={ink.neutral} sw={1.6} p={[[x0 - 8, y], [x0 + step * (n - 1), y]]} />);
        for (let i = 0; i < n; i += 1) {
          const cx = x0 + step * i, on = i === 4;
          out.push(<L key={`f${i}`} plain close c={on ? ink.text : ink.axis} sw={on ? 1.4 : 0.9} dash={on ? undefined : '2 3'} fill={ink.adapted} o={on ? 0.22 : 0.06} p={ellipse(cx, y, on ? 26 : 16, on ? 12 : 9)} />);
          out.push(<R key={`c${i}`} x={cx - 2.5} y={y - 2.5} w={5} h={5} c={on ? ink.text : ink.neutral} fill={on ? ink.text : ink.fill} sw={1.2} r={1} />);
        }
        out.push(<T key="o" x={E / 2} y={104} c={ink.text}>one contact on: its field</T>);
        out.push(<T key="o2" x={E / 2} y={117} c={ink.text}>reaches its neighbours</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale; the number of contacts drawn is not a device’s. The assumption is one band per contact. Berg and colleagues (2019) report that the interaction between channels spans a third or more of the array: the clouds overlap.</p>
  </Figure>;
}

/** Stimulating a muscle through the skin: one pad, units of two sizes, an order nobody has settled. */
export function SkinStimFigure() {
  return <Figure id="skinstim">
    <Canvas label="Stimulating a muscle through the skin, schematic and not to scale. An electrode pad on the skin sends current into the muscle below. The muscle holds motor units of two sizes; a motor unit is one branch of the nerve with the fibres it drives. Small units have a few small fibres on a thin branch, large units more and larger fibres on a thicker branch. Which units the current calls up first is still uncertain." height={162} max={236}>
      {E => {
        const out = [], skin = 32;
        out.push(<T key="pl" x={E / 2} y={12} c={ink.neutral}>electrode on the skin</T>);
        out.push(<R key="pad" x={E / 2 - 26} y={skin - 9} w={52} h={8} c={ink.text} fill={ink.fill} sw={1.6} r={2} />);
        out.push(<L key="skin" plain c={ink.line} sw={1.4} p={[[4, skin], [E - 4, skin]]} />);
        out.push(<L key="mus" plain close c={ink.line} sw={1.1} fill={ink.neutral} o={0.08} p={[[10, 64], [E - 10, 64], [E - 10, 104], [10, 104]]} />);
        out.push(<T key="musl" x={6} y={58} a="start" c={ink.neutral}>muscle</T>);
        [16, 30].forEach((r, i) => out.push(<L key={`fld${i}`} plain c={ink.adapted} sw={1} dash="2 3" p={ellipse(E / 2, skin, r * 2.2, r * 1.3, 10, 170, 20)} />));
        out.push(<L key="trunk" plain c={ink.neutral} sw={2} p={[[4, 118], [E - 4, 118]]} />);
        const units = [[34, 'small'], [80, 'large'], [124, 'small'], [168, 'large'], [210, 'small']];
        units.forEach(([x, kind], i) => {
          const big = kind === 'large', r = big ? 4.2 : 2.4, gap = big ? 9 : 6;
          out.push(<L key={`br${i}`} plain c={ink.neutral} sw={big ? 1.8 : 1} p={[[x, 118], [x, 98]]} />);
          [[-1, 0], [1, 0], [0, -1], [-1, -2], [1, -2]].slice(0, big ? 5 : 3).forEach(([a, b], k) => {
            out.push(<L key={`ax${i}-${k}`} plain c={ink.axis} sw={0.9} p={[[x, 98], [x + a * gap, 90 + b * gap]]} />);
            out.push(<C key={`u${i}-${k}`} x={x + a * gap} y={90 + b * gap} r={r} c={ink.neutral} fill={ink.fill} sw={1.3} />);
          });
        });
        out.push(<T key="s" x={34} y={134} c={ink.muted}>small</T>);
        out.push(<T key="l" x={80} y={134} c={ink.muted}>large</T>);
        out.push(<T key="nv" x={E - 4} y={134} a="end" c={ink.muted}>nerve</T>);
        out.push(<R key="mu" x={154} y={64} w={28} h={58} c={ink.text} dash="3 3" sw={1} r={2} />);
        out.push(<T key="mul" x={168} y={136} c={ink.text}>motor unit</T>);
        out.push(<T key="q" x={E / 2} y={156} c={ink.text}>which first? still uncertain</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale. A motor unit (dashed box) is one nerve branch and the muscle fibres it drives. A voluntary effort calls up small units first; under stimulation the order is “still uncertain” (Arpin and colleagues, 2019), with two readings on the table: no selective order, or large units first.</p>
  </Figure>;
}

/** Deep brain stimulation: a lead in a nucleus, inputs in and outputs out, and the proposal that the two are cut apart. */
export function DbsFigure() {
  return <Figure id="dbs">
    <Canvas label="Deep brain stimulation, schematic and not to scale. A lead enters the brain from above and ends in a chosen nucleus, with contacts at its tip that deliver a train of pulses at high frequency. Signals arrive at the nucleus as input and leave it as output. The proposal of Chiken and Nambu is that stimulation dissociates inputs and outputs, so that signals no longer pass through the nucleus; the older reading was that it inhibits the cells near the electrode." height={172} max={236}>
      {E => {
        const out = [], cx = 118, cy = 86;
        out.push(<L key="brain" plain c={ink.line} sw={1.3} p={ellipse(cx, 130, 112, 112, 215, 325, 40)} />);
        out.push(<L key="nuc" plain close c={ink.neutral} sw={1.4} fill={ink.neutral} o={0.14} p={ellipse(cx, cy, 38, 20)} />);
        out.push(<L key="lead" plain c={ink.text} sw={2.6} p={[[cx, 4], [cx, cy + 8]]} />);
        [72, 80, 88].forEach((y, i) => out.push(<R key={`ct${i}`} x={cx - 3} y={y} w={6} h={4} c={ink.text} fill={ink.text} sw={1} r={1} />));
        out.push(<T key="ll" x={cx + 8} y={40} a="start" c={ink.neutral}>lead</T>,
        <T key="ll2" x={cx + 8} y={54} a="start" c={ink.neutral}>pulses</T>);
        out.push(<L key="in" c={ink.adapted} sw={1.8} p={[[8, 58], [82, 82]]} />);
        out.push(<T key="il" x={8} y={50} a="start" c={ink.adapted}>input</T>);
        out.push(<L key="pass" plain c={ink.adapted} sw={1.4} dash="2 4" p={[[84, 84], [108, 86]]} />);
        out.push(<L key="pass2" plain c={ink.adapted} sw={1.4} dash="2 4" p={[[128, 88], [152, 90]]} />);
        out.push(<L key="out" c={ink.adapted} sw={1.8} p={[[154, 92], [228, 116]]} />);
        out.push(<T key="ol" x={230} y={132} a="end" c={ink.adapted}>output</T>);
        out.push(<T key="nl" x={60} y={122} c={ink.neutral}>nucleus</T>);
        out.push(<T key="p1" x={E / 2} y={152} c={ink.text}>proposed: it “dissociates</T>);
        out.push(<T key="p2" x={E / 2} y={165} c={ink.text}>inputs and outputs”</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale. The dotted path through the nucleus is the passage the proposal says the stimulation breaks. What remains after the pulses stop is not drawn, because it is the open question.</p>
  </Figure>;
}

const chip = (x, y, w, text, c, key, dash) => [
  <L key={`${key}b`} plain close c={c} sw={1.4} dash={dash} p={[[x, y], [x + w, y], [x + w, y + 16], [x, y + 16]]} />,
  <T key={`${key}t`} x={x + w / 2} y={y + 12} c={c}>{text}</T>,
];

/** Look-up can only return a kind written in its records; a line told that the links lie in order reaches the missing one. */
export function LookupFigure() {
  return <Figure id="lookup">
    <Canvas max={236} height={202} label="Top: the kinds of arm in the records, nothing blocked and blocks at links 1, 2, 3 and 5; no record holds a block at link 4. Look-up can only give back one of those kinds, so for a new arm blocked at link 4 it has nothing to give. Bottom: a straight line fitted to the same records, from the number of links answering late, 0 to 5, to the number of the blocked link, with nothing blocked written as 6. Each record kind sits at its count and its link. A new arm with three links answering late lands on the line at link 4, where no record is.">
      {E => {
        const out = [];
        out.push(<T key="t1" x={4} y={12} a="start" c={ink.shared}>look-up: only kinds in its records</T>);
        [['none', 8], ['1', 46], ['2', 84], ['3', 122], ['5', 198]].forEach(([t, x], i) => out.push(...chip(x, 22, 30, t, ink.shared, `c${i}`)));
        out.push(...chip(160, 22, 30, '4', ink.warn, 'c4', '3 3'));
        out.push(<T key="n1" x={4} y={58} a="start" c={ink.warn}>new arm, block at 4:</T>);
        out.push(<T key="n2" x={4} y={71} a="start" c={ink.warn}>look-up has no 4 to give</T>);
        out.push(<T key="t2" x={4} y={96} a="start" c={ink.text}>fitted line: links lie in order</T>);
        out.push(<T key="t3" x={30} y={110} a="start" c={ink.muted}>up: links answering late</T>);
        const x = j => 40 + (j - 1) * 36, y = c => 158 - 9 * c;
        out.push(<L key="ay" plain c={ink.axis} sw={1.2} p={[[24, y(5) - 4], [24, 166]]} />);
        [0, 5].forEach(c => out.push(<T key={`yc${c}`} x={20} y={y(c) + 3.5} a="end" c={ink.axis}>{String(c)}</T>));
        out.push(<L key="ln" plain c={ink.text} sw={1.6} p={[[x(0.7), y(-0.3)], [x(6.2), y(5.2)]]} />);
        [1, 2, 3, 5, 6].forEach(j => out.push(<Mark key={`d${j}`} x={x(j)} y={y(j - 1)} shape="circle" size={3} c={ink.shared} />));
        out.push(<Mark key="d4" x={x(4)} y={y(3)} shape="circle" size={3.4} c={ink.warn} hollow />);
        out.push(<T key="d4l" x={x(4) - 8} y={y(3) - 8} a="end" c={ink.warn}>3 late → link 4</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[24, 166], [232, 166]]} />);
        [1, 2, 3, 4, 5, 6].forEach(j => out.push(<T key={`k${j}`} x={x(j)} y={180} c={ink.axis}>{String(j)}</T>));
        out.push(<T key="al" x={232} y={194} a="end" c={ink.muted}>blocked link (6: nothing blocked)</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic. The records hold five kinds and none of them is a block at link 4. Look-up returns a kind from its records; the line, fed the number of links answering late and told only the order of the links, gives a number, and 4 lies between numbers it has seen.</p>
  </Figure>;
}

/** One cut for all links: the muscle's real reply at 1.0 ms and a faked one at 0.8 ms overlap once each carries 0.15 ms of error. */
export function CutFigure() {
  const d = world.directLatency, r = world.baseLatency, sd = world.latencyNoise, cut = (d + r) / 2;
  return <Figure id="cut">
    <Canvas max={236} height={150} label={`One cut for all five links, on the muscle's own replies. A faked reply arrives at about ${d} milliseconds and the muscle's real reply at about ${r} milliseconds, each with ${sd} milliseconds of random error, so the two spreads overlap. Wherever the cut is put, it drops some real replies or keeps some faked ones; a cut at ${cut.toFixed(1)} milliseconds does both.`}>
      {E => {
        const out = [], left = 8, right = E - 8, x = t => left + (right - left) * (t - 0.3) / 1.2, base = 100, h = 56;
        const bell = (m, c, key, fill) => {
          const pts = Array.from({ length: 121 }, (_, k) => { const t = 0.3 + 1.2 * k / 120; return [x(t), base - h * Math.exp(-0.5 * ((t - m) / sd) ** 2)]; });
          out.push(<L key={key} plain c={c} sw={1.8} p={pts} />);
          const side = fill === 'right' ? pts.filter(([px]) => px >= x(cut)) : pts.filter(([px]) => px <= x(cut));
          out.push(<L key={`${key}f`} plain close c="none" sw={0} fill={c} o={0.3} p={[...side, [side[side.length - 1][0], base], [side[0][0], base]]} />);
        };
        bell(d, ink.warn, 'fk', 'right');
        bell(r, ink.adapted, 'rl', 'left');
        out.push(<L key="cut" plain c={ink.text} sw={1.4} dash="4 3" p={[[x(cut), 24], [x(cut), base]]} />);
        out.push(<T key="cl" x={x(cut)} y={16} c={ink.text}>one cut</T>);
        out.push(<T key="fl" x={x(d) - 18} y={36} a="end" c={ink.warn}>faked</T>);
        out.push(<T key="rlb" x={x(r) + 18} y={36} a="start" c={ink.adapted}>real</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, base], [right, base]]} />);
        [0.4, 0.8, 1.2].forEach(t => out.push(<T key={`k${t}`} x={x(t)} y={base + 14} c={ink.axis}>{t.toFixed(1)}</T>));
        out.push(<T key="al" x={right} y={base + 28} a="end" c={ink.muted}>reply time at the muscle (ms)</T>);
        out.push(<T key="sh" x={left} y={base + 44} a="start" c={ink.muted}>shaded: kept faked, or dropped real</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">{`The two spreads come from the page’s clinic [choice]: replies at ${d} and ${r.toFixed(1)} ms, ${sd} ms of error on each. Move the cut left and more faked replies are kept; move it right and more real ones are dropped.`}</p>
  </Figure>;
}

/** The chart that may refuse: a new arm further from every record than 95 % of records are from their nearest neighbour. */
export function RefuseFigure() {
  const recs = [[30, 40], [42, 52], [36, 66], [54, 44], [62, 60], [48, 76], [120, 34], [132, 48], [116, 58], [140, 62], [126, 72], [74, 96], [88, 104], [64, 110]];
  return <Figure id="refuse">
    <Canvas max={236} height={168} label="The rule for refusing, drawn in two dimensions although the records have more. Each record has a nearest neighbour; the distance r is chosen so that 95 percent of records are closer than r to their own nearest neighbour. A familiar new arm has a record within r of it, so the chart answers. A new arm of an unseen kind has no record within r, so the chart refuses, without ever having seen an example of that kind.">
      {E => {
        const out = [], rr = 19;
        recs.forEach(([x, y], i) => out.push(<Mark key={`r${i}`} x={x} y={y} shape="circle" size={2.6} c={ink.shared} />));
        out.push(<L key="nn" plain c={ink.shared} sw={1.2} p={[[120, 34], [132, 48]]} />);
        const ring = (x, y, c, key) => out.push(<L key={key} plain close c={c} sw={1.3} dash="3 3" p={ellipse(x, y, rr, rr, 0, 360, 32)} />);
        out.push(<Mark key="f" x={108} y={62} shape="square" size={3} c={ink.adapted} />);
        ring(108, 62, ink.adapted, 'fr');
        out.push(<Mark key="u" x={196} y={112} shape="square" size={3} c={ink.warn} hollow />);
        ring(196, 112, ink.warn, 'ur');
        out.push(<L key="rad" plain c={ink.warn} sw={1.2} p={[[196, 112], [196 + rr, 112]]} />);
        out.push(<T key="rl" x={220} y={100} a="start" c={ink.warn}>r</T>);
        out.push(<T key="t0" x={160} y={14} a="start" c={ink.shared}>records</T>);
        out.push(<T key="t1" x={4} y={148} a="start" c={ink.adapted}>familiar: a record within r → answer</T>);
        out.push(<T key="t2" x={4} y={162} a="start" c={ink.warn}>new kind: none within r → refuse</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic; the records really have more than two dimensions. The radius r is set so that 95 % of records lie closer than r to their own nearest neighbour (one such pair is joined). The rule needs no example of a new kind of arm.</p>
  </Figure>;
}

/** The same spike, inside the cell and outside it. */
export function InsideOutsideFigure() {
  const inside = Math.round(choices.swing.value * 1e3), outside = Math.round(constants.outsideSpike.value * 1e6);
  return <Figure id="insideout">
    <Canvas max={236} height={176} label={`The same spike recorded in two places, schematic. An electrode inside the cell body sees a swing of about ${inside} millivolts; an electrode outside, near the cell, sees about ${outside} microvolts from peak to peak. The two traces are drawn on their own scales, marked by scale bars: drawn on one scale, the outside trace would be a flat line.`}>
      {E => {
        const out = [];
        out.push(<L key="soma" plain close c={ink.neutral} sw={1.5} fill={ink.neutral} o={0.12} p={ellipse(40, 92, 22, 18, 0, 360, 32)} />);
        out.push(<L key="ax" plain c={ink.neutral} sw={1.5} p={[[62, 96], [92, 104]]} />);
        out.push(<L key="pin" plain c={ink.adapted} sw={1.8} p={[[30, 30], [38, 88]]} />);
        out.push(<T key="pil" x={4} y={24} a="start" c={ink.adapted}>inside</T>);
        out.push(<L key="pout" plain c={ink.shared} sw={1.8} p={[[78, 30], [70, 76]]} />);
        out.push(<T key="pol" x={70} y={24} a="start" c={ink.shared}>outside</T>);
        out.push(<T key="cell" x={40} y={126} c={ink.muted}>a cell</T>);
        const tin = Array.from({ length: 81 }, (_, k) => { const t = k / 80; return [120 + 108 * t, 70 - 46 * Math.exp(-(((t - 0.35) / 0.06) ** 2)) + 6 * Math.exp(-(((t - 0.5) / 0.1) ** 2))]; });
        out.push(<L key="tin" plain c={ink.adapted} sw={1.8} p={tin} />);
        out.push(<L key="sbi" plain c={ink.adapted} sw={2} p={[[230, 70], [230, 24]]} />);
        out.push(<T key="sbil" x={226} y={88} a="end" c={ink.adapted}>{`about ${inside} mV`}</T>);
        const tout = Array.from({ length: 81 }, (_, k) => { const t = k / 80; return [120 + 108 * t, 132 + 16 * Math.exp(-(((t - 0.35) / 0.05) ** 2)) - 8 * Math.exp(-(((t - 0.48) / 0.08) ** 2))]; });
        out.push(<L key="tout" plain c={ink.shared} sw={1.8} p={tout} />);
        out.push(<L key="sbo" plain c={ink.shared} sw={2} p={[[230, 148], [230, 124]]} />);
        out.push(<T key="sbol" x={226} y={168} a="end" c={ink.shared}>{`about ${outside} µV`}</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic; each trace has its own scale bar. Inside, the swing chosen on this page [choice]; outside, the measured peak-to-peak size [source]. The event is the same; only where the electrode stands has changed.</p>
  </Figure>;
}
