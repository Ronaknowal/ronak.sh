import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './NeuroShared.jsx';
import { Arm, BrainCoronal, Cochlea, cochleaPoint, contactPoint, coronalPoint, coronalShape, fascicleLayout, LEVELS, MembranePatch, membranePoint, MuscleBelly, MuscleCross, NerveTerminal, Neuron, neuronPoint, SkinLayers, smooth, SpinalColumn, spinePoint, StriatedFibre, tone } from '../anatomy/index.js';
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

/** One ion to one hand, as three nested views: the arm with the spinal cord, one motor neuron whose
 *  cell body sits in the cord, and a patch of that cell's membrane with one open channel. */
export function ZoomFigure() {
  const arm = Math.round(choices.armLength.value * 10) / 10, um = Math.round(choices.diameter.value * 1e6), nm = Math.round(choices.pore.value * 1e9);
  const col = { x: 16, y: 12, scale: 0.6, flip: true }, levels = LEVELS.slice(2, 10), opt = { levels, bend: 0 };
  const soma = spinePoint('T1', 'front', col, opt), root = spinePoint('T1', 'out', col, { ...opt, nerve: true });
  const cell = { x: 46, y: 142, scale: 1 }, shape = { axon: 0, length: 60 }, edge = neuronPoint('edge', cell, { ...shape, angle: 82 });
  const patch = { x: 8, y: 230, scale: 1.35 }, proteins = [{ x: 50, kind: 'channel', state: 'open' }];
  const pore = membranePoint('protein', patch, { proteins });
  const B = [4, 100, 232, 184], Cb = [4, 194, 232, 264];
  return <Figure id="zoom">
    <Canvas max={236} height={270} label={`One ion to one hand, in three nested views, schematic and not to one scale. Top: an arm held forwards, about ${arm} metres from shoulder to hand, with the spinal cord cut down the middle at the left; a motor neuron's cell body sits in the cord at the level of the first thoracic root, and its axon runs out through the root and down the arm in a nerve to a muscle of the forearm. Middle: that one motor neuron, enlarged: its cell body, taken on this page as a sphere ${um} micrometres across, a round choice smaller than a real motor neuron's, its branching dendrites, and its axon leaving to the right towards the muscle. Bottom: a patch of the cell body's membrane, enlarged again: the lipid bilayer with one open ion channel, a pore about ${nm} nanometre wide, and one ion passing through it from outside to inside.`}>
      {E => {
        const out = [];
        // the arm, with the cord and one motor neuron in it
        out.push(<Units key="body">
          <SpinalColumn at={col} levels={levels} roots={['C5', 'C7', 'T1']} rootColour={tone.outline} />
          <Arm shoulder={[36, 32]} elbow={[104, 33]} wrist={[168, 35]} front={-1} hand={{ pose: 'relaxed', flipY: true }} />
          <MuscleBelly from={[106, 34]} to={[170, 36.4]} width={10} highlight={ink.neutral} highlightOpacity={0.22} />
          <path d={smooth([soma, root, [30, 40], [50, 33.6], [90, 33.4], [120, 34.6], [140, 35.6]])} fill="none" stroke={ink.neutral} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
        </Units>);
        out.push(<C key="soma" x={soma[0]} y={soma[1]} r={2.4} c={ink.text} fill={ink.text} sw={1} />);
        out.push(<C key="ring1" x={soma[0]} y={soma[1]} r={6} c={ink.text} fill="none" sw={1.6} />);
        out.push(<L key="dim" plain c={ink.axis} sw={1.1} p={[[36, 16], [210, 16]]} />);
        out.push(<L key="dimA" plain c={ink.axis} sw={1.1} p={[[36, 12], [36, 20]]} />);
        out.push(<L key="dimB" plain c={ink.axis} sw={1.1} p={[[210, 12], [210, 20]]} />);
        out.push(<T key="dimT" x={123} y={10} c={ink.neutral}>{`shoulder to hand: ${arm} m`}</T>);
        out.push(<T key="mus" x={150} y={58} c={ink.muted}>muscle</T>);
        out.push(<L key="musl" plain c={ink.axis} sw={1} p={[[150, 48], [150, 39]]} />);
        out.push(<T key="cord" x={14} y={92} a="start" c={ink.muted}>spinal cord</T>);
        out.push(<L key="cordl" plain c={ink.axis} sw={1} p={[[16, 82], [14, 75]]} />);
        // zoom guides to the neuron
        out.push(<L key="zA1" plain c={ink.axis} sw={1} dash="2 3" p={[[soma[0] - 4.4, soma[1] + 4.2], [B[0], B[1]]]} />);
        out.push(<L key="zA2" plain c={ink.axis} sw={1} dash="2 3" p={[[soma[0] + 4.4, soma[1] + 4.2], [B[2], B[1]]]} />);
        out.push(<L key="pB" plain close c={ink.axis} sw={1} p={[[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]]} />);
        out.push(<Units key="cell"><Neuron at={cell} {...shape} /></Units>);
        out.push(<T key="mn" x={140} y={116} a="start" c={ink.text}>motor neuron</T>);
        out.push(<T key="cb" x={140} y={132} a="start" c={ink.neutral}>cell body:</T>);
        out.push(<T key="cb2" x={140} y={146} a="start" c={ink.neutral}>{`${um} µm [choice]`}</T>);
        out.push(<T key="ax" x={92} y={134} c={ink.muted}>axon</T>);
        out.push(<C key="ring2" x={edge[0]} y={edge[1]} r={3.4} c={ink.text} fill="none" sw={1.2} />);
        // zoom guides to the membrane
        out.push(<L key="zB1" plain c={ink.axis} sw={1} dash="2 3" p={[[edge[0] - 2.6, edge[1] + 2.2], [Cb[0], Cb[1]]]} />);
        out.push(<L key="zB2" plain c={ink.axis} sw={1} dash="2 3" p={[[edge[0] + 2.6, edge[1] + 2.2], [Cb[2], Cb[1]]]} />);
        out.push(<L key="pC" plain close c={ink.axis} sw={1} p={[[Cb[0], Cb[1]], [Cb[2], Cb[1]], [Cb[2], Cb[3]], [Cb[0], Cb[3]]]} />);
        out.push(<Units key="patch"><MembranePatch at={patch} proteins={proteins} ions={[{ x: 50, y: 0, kind: 'a' }]} ionColour={{ a: ink.adapted, b: ink.adapted }} /></Units>);
        out.push(<L key="ion0" plain c={ink.adapted} sw={1.8} p={[[pore[0], 203], [pore[0], pore[1] - 5]]} />);
        out.push(<L key="ion" c={ink.adapted} sw={1.8} p={[[pore[0], pore[1] + 5], [pore[0], 257]]} />);
        out.push(<T key="o" x={152} y={214} a="start" c={ink.muted}>outside</T>);
        out.push(<T key="ch" x={152} y={230} a="start" c={ink.neutral}>open channel,</T>);
        out.push(<T key="pw" x={152} y={243} a="start" c={ink.neutral}>{`pore ≈ ${nm} nm`}</T>);
        out.push(<T key="i" x={152} y={258} a="start" c={ink.muted}>inside</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: `one ion, carrying ${constants.charge.value.toExponential(3).replace('e-19', ' × 10⁻¹⁹')} C, in the pore`, shape: 'circle', c: ink.adapted },
      { name: 'its way: from outside to inside', line: true, c: ink.adapted },
    ]} />
    <p className="neuro-caption-note">Schematic. Each panel enlarges the ringed part of the one above, and no two panels share a scale: the sizes are written on them, and all three are this page’s choices [choice]. The cord is drawn cut down the middle; the cell bodies of the motor neurons for the hand lie in its front horn at the lowest neck and first chest segments, drawn here at the first thoracic root. The route is schematic as well: the arm leaves the column near its top while the axon is drawn climbing from the first thoracic root. The 20 µm cell body is a round choice for the arithmetic; real motor neurons are larger, as the text says.</p>
  </Figure>;
}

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
  const nodes = [[158, 63], [140, 61], [122, 56.5], [66, 54], [28, 55]];
  const col = { x: 16, y: 12, scale: 0.75, flip: true }, levels = LEVELS.slice(2, 10), opt = { levels, bend: 0 };
  const root = spinePoint('C7', 'out', col, { ...opt, nerve: true });
  return <Figure id="arm">
    <Canvas label="A schematic arm, not to scale, held straight forwards and seen from the side, with the vertebral column and spinal cord, cut down the middle, at the left. A nerve leaves the cord at a root, link 5, runs through the upper arm, link 4, and the forearm, link 3, and ends on a muscle of the forearm at the junction, link 2; the muscle itself, a spindle-shaped belly with a tendon to the wrist, is link 1. A stimulating electrode gives one shock at link 3 and a recording electrode sits over the muscle. The real reply runs along the nerve from link 3 through link 2 to link 1. The faked reply is current that spreads through the tissue of the forearm straight to the muscle. A block at link 4, marked with a cross, lies behind the shock, so this shock cannot reveal it. An enlarged view of link 2 shows the nerve ending: the axon loses its myelin and branches, each branch ending in a swelling pressed onto a striated muscle fibre." height={194} max={236}>
      {E => {
        const out = [];
        out.push(<Units key="body">
          <SpinalColumn at={col} levels={levels} roots={['C5', 'C6', 'C7']} rootColour={tone.outline} />
          <Arm shoulder={[40, 56]} elbow={[112, 58]} wrist={[176, 61]} front={-1} hand={{ pose: 'relaxed', flipY: true }} />
          <MuscleBelly from={[114, 59]} to={[178, 61.6]} width={13} highlight={ink.neutral} highlightOpacity={0.22} />
          <path d={smooth([root, [34, 54], [66, 54], [104, 55], [122, 56.5], [134, 58.6], [140, 61]])} fill="none" stroke={ink.neutral} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </Units>);
        out.push(<L key="x1" plain c={ink.text} sw={2} p={[[62, 49], [70, 59]]} />);
        out.push(<L key="x2" plain c={ink.text} sw={2} p={[[62, 59], [70, 49]]} />);
        out.push(<L key="shock" c={ink.text} sw={2} p={[[122, 18], [122, 45]]} />);
        out.push(<T key="sl" x={122} y={12} c={ink.text}>shock</T>);
        out.push(<L key="real" c={ink.adapted} sw={2.2} p={[[125, 58.4], [138, 60.4], [144, 62], [154, 63.4]]} />);
        out.push(<L key="fake" c={ink.warn} sw={1.8} dash="4 3" p={[[124, 47], [130, 68], [146, 75], [158, 74], [160, 68]]} />);
        nodes.forEach(([x, y], i) => { if (i !== 3) out.push(<C key={`n${i}`} x={x} y={y} r={2.8} c={ink.neutral} fill={ink.fill} sw={1.6} />); });
        out.push(<L key="rec" plain c={ink.neutral} sw={1.4} p={[[166, 70], [166, 84]]} />);
        out.push(<R key="recp" x={162} y={84} w={8} h={5} c={ink.neutral} fill={ink.ground} sw={1.4} r={1} />);
        out.push(<T key="rl" x={166} y={104} c={ink.neutral}>record</T>);
        const tag = (text, tx, ty, nx, ny, key, a = 'middle') => {
          out.push(<L key={`${key}l`} plain c={ink.axis} sw={1} p={[[nx, ny], [tx, ty > ny ? ty - 11 : ty + 3]]} />);
          out.push(<Tc key={key} x={tx} y={ty} a={a} c={ink.muted} lo={1} hi={E - 1}>{text}</Tc>);
        };
        tag('5 root', 48, 100, 30, 57, 'l5');
        tag('4 upper arm', 66, 14, 66, 47, 'l4');
        tag('3 forearm', 104, 100, 120, 59, 'l3');
        tag('2 junction', 172, 28, 141, 58, 'l2');
        tag('1 muscle', 210, 92, 161, 65, 'l1');
        out.push(<T key="cl" x={2} y={120} a="start" c={ink.muted}>spinal cord</T>);
        out.push(<L key="cll" plain c={ink.axis} sw={1} p={[[14, 110], [16, 92]]} />);
        out.push(<L key="lead" plain c={ink.axis} sw={1} dash="2 3" p={[[140, 64], [140, 108]]} />);
        out.push(<T key="it" x={112} y={120} a="start" c={ink.muted}>link 2, enlarged</T>);
        out.push(<Units key="nmj">
          <StriatedFibre x0={118} x1={234} y={161} r={8} pitch={3} />
          <NerveTerminal from={[226, 128]} bare={[204, 142]} surface={153} x0={172} x1={214} boutons={6} />
        </Units>);
        out.push(<T key="ne" x={166} y={142} a="end" c={ink.neutral}>nerve ending</T>);
        out.push(<T key="mfl" x={176} y={185} c={ink.neutral}>muscle fibre</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'real reply: along the nerve, links 3 → 2 → 1', line: true, c: ink.adapted },
      { name: 'faked reply: current spreads through the forearm to the muscle', line: true, c: ink.warn, dash: '4 3' },
      { name: 'cross: a block at link 4, behind the shock', shape: 'cross', c: ink.text },
    ]} />
    <p className="neuro-caption-note">Schematic, not to scale; the column is drawn cut down the middle, with the roots of three spinal nerves, C5 to C7. A shock at link 3 tests only links 3, 2 and 1; a block further up the arm cannot stop this reply, so finding it needs a shock above it.</p>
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
    <Canvas label={`Left: a cell body drawn as a bare sphere ${um} micrometres across. Its membrane is a thin shell that holds ${pF} picofarads; swinging it by ${mVs} millivolts takes Q = C times delta V = ${pC} picocoulombs, a floor. Right: one open channel, a pore through the membrane, conducting ${pS} picosiemens for about ${open} millisecond; at a driving force of ${drive} millivolts it passes ${pA} picoamperes and one opening moves ${fC} femtocoulombs, about ${ions} ions. Dividing the floor by one opening gives about ${Math.round(L0.openings)} openings, a count that depends on the driving force and is not a floor. Below, for comparison, a real cell drawn small, with a body, branching dendrites and an axon: the sphere is the model of its body alone.`} height={262} max={236}>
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
        // a real cell beside the model
        out.push(<Units key="real"><Neuron at={{ x: 46, y: 230, scale: 0.62 }} axon={8} length={70} /></Units>);
        out.push(<T key="rc" x={128} y={226} a="start" c={ink.neutral}>real cell</T>);
        out.push(<T key="rm" x={128} y={240} a="start" c={ink.muted}>the model: the</T>);
        out.push(<T key="rm2" x={128} y={254} a="start" c={ink.muted}>sphere above</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale; the bare sphere is an idealisation of the cell body, drawn beside a real cell, which has far more membrane in its dendrites and axon. The shell is the capacitor: the charge to swing it is a floor [ours, on the measured capacitance per area and our chosen size and swing]. The channel figures are a heart cell’s [source: <a href="#ref-kunze">Kunze and colleagues 1985</a>] at our chosen drive [choice], so the count of openings moves with the drive.</p>
  </Figure>;
}

/** A cochlear implant: the cochlea coiled as it is in the ear, the array threaded in from the base;
 *  below, the same cochlea unrolled, base to apex, with the field of one active contact. */
export function CochleaFigure() {
  const at = { x: 64, y: 76, scale: 1.04 }, n = 9, reach = 0.6, on = 4;
  return <Figure id="cochlea">
    <Canvas label="A cochlear implant, schematic and not to scale. Top: the cochlea seen down its axis, a tube coiled about two and a half turns in bone, wide at its base, which responds to high frequencies, and narrowing to its apex at the centre, which responds to low ones. An electrode array enters at the base through the round window and is threaded along the outer side of the tube, about one and a half turns, with contacts along it; one contact is active. Below: the same cochlea unrolled as a tapering strip from base to apex, with the array along it. Current from the active contact spreads in a cloud that overlaps the clouds of its neighbours, so one electrode does not act on one band alone. The number of contacts drawn is not a device's." height={214} max={236}>
      {E => {
        const out = [], active = contactPoint(on, n, reach, at), base = cochleaPoint(0, at, -0.2), apex = cochleaPoint(1, at);
        out.push(<Units key="coil"><Cochlea at={at} array={reach} contacts={n} active={on} activeColour={ink.text} arrayColour={ink.neutral} /></Units>);
        out.push(<L key="cloud" plain close c={ink.text} sw={1} fill={ink.adapted} o={0.2} p={ellipse(active[0], active[1], 9, 6, 0, 360, 28)} />);
        const lead = (p, q, key) => out.push(<L key={key} plain c={ink.axis} sw={1} p={[p, q]} />);
        out.push(<T key="b" x={138} y={66} a="start" c={ink.muted}>base</T>);
        lead([136, 63], [base[0] + 3, base[1] + 2], 'bl');
        out.push(<T key="hf" x={138} y={80} a="start" c={ink.muted}>high frequency</T>);
        out.push(<T key="ap" x={138} y={110} a="start" c={ink.muted}>apex</T>);
        lead([136, 107], [apex[0] + 2, apex[1] + 1], 'al');
        out.push(<T key="lf" x={138} y={124} a="start" c={ink.muted}>low frequency</T>);
        out.push(<T key="on" x={138} y={20} a="start" c={ink.text}>contact on</T>);
        const entry = cochleaPoint(0, at, 0.5);
        out.push(<T key="rw" x={138} y={42} a="start" c={ink.muted}>round window</T>);
        lead([136, 39], [entry[0] + 2.5, entry[1] - 3], 'rwl');
        lead([136, 18], [active[0] + 6, active[1] - 3], 'onl');
        // the same cochlea unrolled: a strip tapering from base to apex, the array along it
        const y = 160, x0 = 20, step = 130 / (n - 1);
        for (let i = 0; i < 10; i += 1) {
          const a = 10 + 21.6 * i, b = a + 21.6, h = v => 9 - 5 * (v - 10) / 216;
          out.push(<L key={`g${i}`} plain close c="none" sw={0} fill={ink.neutral} o={0.06 + 0.025 * (9 - i)} p={[[a, y - h(a)], [b, y - h(b)], [b, y + h(b)], [a, y + h(a)]]} />);
        }
        out.push(<L key="edge" plain close c={ink.line} sw={1.2} p={[[10, y - 9], [226, y - 4], [226, y + 4], [10, y + 9]]} />);
        out.push(<T key="ub" x={10} y={142} a="start" c={ink.muted}>unrolled: base</T>);
        out.push(<T key="ua" x={226} y={142} a="end" c={ink.muted}>apex</T>);
        out.push(<L key="arr" plain c={ink.neutral} sw={1.6} p={[[x0 - 8, y], [x0 + step * (n - 1), y]]} />);
        for (let i = 0; i < n; i += 1) {
          const cx = x0 + step * i, lit = i === on;
          out.push(<L key={`f${i}`} plain close c={lit ? ink.text : ink.axis} sw={lit ? 1.4 : 0.9} dash={lit ? undefined : '2 3'} fill={ink.adapted} o={lit ? 0.22 : 0.06} p={ellipse(cx, y, lit ? 22 : 13, lit ? 9 : 7)} />);
          out.push(<R key={`c${i}`} x={cx - 2.2} y={y - 2.2} w={4.4} h={4.4} c={lit ? ink.text : ink.neutral} fill={lit ? ink.text : ink.fill} sw={1.2} r={1} />);
        }
        out.push(<T key="o" x={E / 2} y={192} c={ink.text}>one contact on: its field</T>);
        out.push(<T key="o2" x={E / 2} y={205} c={ink.text}>reaches its neighbours</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale: the cochlea is drawn with two and a half turns and the array reaching about one and a half of them; the number of contacts drawn is not a device’s. The assumption is one band per contact. Berg and colleagues (2019) report that the interaction between channels spans a third or more of the array: the clouds overlap.</p>
  </Figure>;
}

/** Stimulating a muscle through the skin: one pad, units of two sizes, an order nobody has settled. */
export function SkinStimFigure() {
  const x0 = 50, x1 = 228, y0 = 58, y1 = 104, layout = fascicleLayout({ x0, x1, y0, y1, count: 5, r: 1.45 });
  const units = [[66, 'small'], [102, 'large'], [138, 'small'], [174, 'large'], [210, 'small']];
  // each unit drives fibres spread over its part of the muscle: three small ones, or five large ones
  const spots = { small: [[-6, 66], [6, 81], [-3, 96]], large: [[-9, 65], [7, 71], [-4, 82], [9, 90], [-8, 97]] };
  const fibresOf = ([ux, kind]) => {
    const used = new Set();
    return spots[kind].map(([dx, y]) => {
      const best = layout.fibres.map((f, i) => [i, Math.hypot(f[0] - ux - dx, f[1] - y)]).filter(([i]) => !used.has(i)).sort((p, q) => p[1] - q[1])[0][0];
      used.add(best);
      return layout.fibres[best];
    });
  };
  const somaY = i => 113 + 11 * i, bundleY = i => 118.5 + 2 * i;
  const short = [[-150, 9, 1.6, 0], [-95, 10, 1.7, 0], [-40, 8, 1.5, 0], [150, 8, 1.5, 0], [95, 10, 1.7, 0], [40, 8, 1.5, 0]];
  return <Figure id="skinstim">
    <Canvas label="Stimulating a muscle through the skin, schematic and not to scale. An electrode pad lies on the skin; below it are the skin and a layer of fat, and below them the muscle, cut across to show its fibres packed in bundles called fascicles. Current from the pad spreads down into the muscle. Five motor neurons in the spinal cord, at the left, three small and two large, each send an axon along the nerve; each axon leaves the nerve at its own unit and branches to the fibres it drives, and an axon with its fibres is a motor unit. Small units have a few small fibres on a thin axon, large units more and larger fibres on a thicker axon. Which units the current calls up first is still uncertain." height={198} max={236}>
      {E => {
        const out = [], skin = 31;
        out.push(<T key="pl" x={E / 2} y={12} c={ink.neutral}>electrode on the skin</T>);
        out.push(<Units key="layers">
          <SkinLayers x0={34} x1={E - 4} top={skin} epidermis={1.8} dermis={6} fat={13} />
          <MuscleCross layout={layout} r={1.45} x0={x0} x1={x1} y0={y0} y1={y1} />
        </Units>);
        out.push(<R key="pad" x={E / 2 - 26} y={skin - 9} w={52} h={8} c={ink.text} fill={ink.fill} sw={1.6} r={2} />);
        out.push(<T key="skl" x={2} y={39} a="start" c={ink.muted}>skin</T>);
        out.push(<T key="fal" x={2} y={53} a="start" c={ink.muted}>fat</T>);
        out.push(<T key="musl" x={4} y={86} a="start" c={ink.neutral}>muscle</T>);
        [16, 30].forEach((r, i) => out.push(<L key={`fld${i}`} plain c={ink.adapted} sw={1} dash="2 3" p={ellipse(E / 2, skin, r * 2.2, r * 1.3, 10, 170, 20)} />));
        // the spinal cord side: five motor neurons, one for each unit, small or large as their units
        out.push(<L key="cord" plain close c={ink.line} sw={1.2} fill={ink.neutral} o={0.12} p={[[5, 106], [21, 106], [23, 136], [21, 166], [5, 166], [3, 136]]} />);
        out.push(<Units key="mn">{units.map(([, kind], i) => <Neuron key={i} at={{ x: 11, y: somaY(i), scale: kind === 'large' ? 0.27 : 0.2 }} axon={0} length={4} myelin={false} terminals={false} dendrites={short} />)}</Units>);
        out.push(<T key="sc" x={26} y={182} a="start" c={ink.muted}>spinal cord</T>);
        units.forEach((u, i) => {
          const [x, kind] = u, big = kind === 'large', fib = fibresOf(u), r = big ? 2.7 : 1.8, w = big ? 1.7 : 0.9;
          // the axon: out of the cord, along the nerve with the others, then up to its own fibres
          out.push(<L key={`ax${i}`} plain c={ink.neutral} sw={w} p={[[14.5, somaY(i)], [24, bundleY(i)], [x, bundleY(i)], [x, 101]]} />);
          fib.forEach(([fx, fy], k) => {
            out.push(<L key={`br${i}-${k}`} plain c={ink.neutral} sw={0.9} p={[[x, 101], [fx, fy]]} />);
            out.push(<C key={`u${i}-${k}`} x={fx} y={fy} r={r} c={ink.neutral} fill={ink.neutral} sw={1} />);
          });
        });
        out.push(<T key="nv" x={28} y={114.5} a="start" c={ink.muted}>nerve</T>);
        out.push(<T key="s" x={66} y={140} c={ink.muted}>small</T>);
        out.push(<L key="sl" plain c={ink.axis} sw={1} p={[[66, 131], [66, 121]]} />);
        out.push(<T key="l" x={104} y={154} c={ink.muted}>large</T>);
        out.push(<L key="ll" plain c={ink.axis} sw={1} p={[[104, 144], [102.5, 129]]} />);
        out.push(<R key="mu" x={158} y={56} w={32} h={72} c={ink.text} dash="3 3" sw={1} r={2} />);
        out.push(<T key="mul" x={174} y={142} c={ink.text}>motor unit</T>);
        out.push(<T key="q" x={E / 2} y={194} c={ink.text}>which first? still uncertain</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale; the muscle is cut across, so its fibres are seen end-on, and each unit’s fibres are drawn near its own branch although in a real muscle they lie scattered among other units’. A motor unit (dashed box) is one motor neuron’s axon and the muscle fibres it drives. A voluntary effort calls up small units first; under stimulation the order is “still uncertain” (Arpin and colleagues, 2019), with two readings on the table: no selective order, or large units first.</p>
  </Figure>;
}

/** Deep brain stimulation: a lead in a nucleus, inputs in and outputs out, and the proposal that the two are cut apart. */
export function DbsFigure() {
  const at = { x: 118, y: 48, scale: 1.04 }, burr = 15;
  return <Figure id="dbs">
    <Canvas label="Deep brain stimulation, schematic and not to scale. The head is cut across from ear to ear: scalp and skull, the folded cortex over the white matter, the two hemispheres, the lateral and third ventricles, the thalamus and the deep nuclei around them. A lead enters through a small hole in the skull at the top and runs down to a chosen small nucleus deep below the cortex, beneath the thalamus, with contacts at its tip that deliver a train of pulses at high frequency. Signals arrive at the nucleus as input, from above in the same hemisphere, and leave it as output. The proposal of Chiken and Nambu is that stimulation dissociates inputs and outputs, so that signals no longer pass through the nucleus; the older reading was that it inhibits the cells near the electrode." height={224} max={236}>
      {E => {
        const out = [], nuc = coronalPoint('stn', at), top = [at.x + burr * at.scale, 2], cx = nuc[0], cy = nuc[1], rim = coronalShape('stn', at);
        out.push(<Units key="head"><BrainCoronal at={at} target={ink.neutral} targetOpacity={0.45} burr={burr} /></Units>);
        out.push(<L key="lead" plain c={ink.text} sw={2.4} p={[top, [cx, cy + 0.5]]} />);
        // contacts about as wide as the lead, at its tip; the nucleus's rim is drawn again over them
        [-4.4, -1.6, 1.2].forEach((d, i) => { const t = (cy + d - top[1]) / (cy + 0.5 - top[1]), x = top[0] + (cx - top[0]) * t; out.push(<R key={`ct${i}`} x={x - 1.3} y={cy + d - 0.9} w={2.6} h={1.8} c={ink.text} fill={ink.text} sw={0.8} r={0.5} />); });
        out.push(<L key="rim" plain close c={ink.text} sw={1.2} p={rim} />);
        out.push(<T key="ll" x={top[0] + 8} y={12} a="start" c={ink.neutral}>lead</T>,
        <T key="ll2" x={top[0] + 8} y={26} a="start" c={ink.neutral}>pulses</T>);
        // signals come in from the cortex of the same hemisphere and leave towards other nuclei
        out.push(<L key="in" c={ink.adapted} sw={1.8} p={[[214, 52], [cx + 12, cy - 9]]} />);
        out.push(<T key="il" x={E - 2} y={44} a="end" c={ink.adapted}>input</T>);
        out.push(<L key="pass" plain c={ink.adapted} sw={1.4} dash="2 4" p={[[cx + 10, cy - 8], [cx + 2, cy - 2]]} />);
        out.push(<L key="pass2" plain c={ink.adapted} sw={1.4} dash="2 4" p={[[cx + 3, cy + 2], [cx + 12, cy + 5]]} />);
        out.push(<L key="out" c={ink.adapted} sw={1.8} p={[[cx + 14, cy + 6], [228, 150]]} />);
        out.push(<T key="ol" x={230} y={166} a="end" c={ink.adapted}>output</T>);
        out.push(<T key="nl" x={4} y={170} a="start" c={ink.neutral}>nucleus</T>);
        const edge = rim.reduce((p, q) => (q[0] < p[0] ? q : p));
        out.push(<L key="nll" plain c={ink.axis} sw={1} p={[[46, 162], [edge[0] - 0.8, edge[1] + 0.6]]} />);
        out.push(<T key="p1" x={E / 2} y={203} c={ink.text}>proposed: it “dissociates</T>);
        out.push(<T key="p2" x={E / 2} y={216} c={ink.text}>inputs and outputs”</T>);
        return out;
      }}
    </Canvas>
    <p className="neuro-caption-note">Schematic, not to scale: the section is simplified from an atlas, and the lead and its contacts are drawn thicker than they are. The nucleus is drawn where the subthalamic nucleus lies, one small nucleus below the thalamus; the argument does not depend on which. The dotted path through the nucleus is the passage the proposal says the stimulation breaks. What remains after the pulses stop is not drawn, because it is the open question.</p>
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
  const cell = { x: 46, y: 98, scale: 1.25 }, shape = { axon: 62, length: 40 };
  return <Figure id="insideout">
    <Canvas max={236} height={180} label={`The same spike recorded in two places, schematic. A neuron is drawn with its cell body, several branching dendrites, the axon hillock and a myelinated axon. A glass micropipette, the inside electrode, has its tip in the cell body and sees a swing of about ${inside} millivolts; a fine metal electrode outside, with its tip just beyond the cell's membrane, sees about ${outside} microvolts from peak to peak. The two traces are drawn on their own scales, marked by scale bars: drawn on one scale, the outside trace would be a flat line.`}>
      {E => {
        const out = [], soma = neuronPoint('soma', cell, shape), edge = [soma[0] + 13.5, soma[1] - 12];
        out.push(<Units key="cell"><Neuron at={cell} {...shape} /></Units>);
        // the glass micropipette: a long taper whose fine tip has gone through the membrane
        const top = [16, 30], dx = soma[0] - top[0], dy = soma[1] - top[1], n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n;
        out.push(<L key="pin" plain close c={ink.adapted} sw={1.3} fill={ink.ground} p={[[top[0] + 3 * nx, top[1] + 3 * ny], [soma[0] + 0.5 * nx, soma[1] + 0.5 * ny], [soma[0] - 0.5 * nx, soma[1] - 0.5 * ny], [top[0] - 3 * nx, top[1] - 3 * ny]]} />);
        out.push(<L key="pinl" plain c={ink.adapted} sw={1} p={[top, [soma[0] - 0.08 * dx, soma[1] - 0.08 * dy]]} />);
        out.push(<T key="pil" x={4} y={24} a="start" c={ink.adapted}>inside</T>);
        // the outside electrode: a fine tapered wire with its tip just outside the membrane
        out.push(<L key="pout" plain close c={ink.shared} sw={1.2} fill={ink.ground} p={[[84, 30], [88, 31], [edge[0] + 0.4, edge[1] + 0.3], [edge[0] - 0.4, edge[1] - 0.3]]} />);
        out.push(<T key="pol" x={72} y={24} a="start" c={ink.shared}>outside</T>);
        out.push(<T key="cell" x={4} y={172} a="start" c={ink.muted}>a cell</T>);
        out.push(<L key="celll" plain c={ink.axis} sw={1} p={[[22, 162], [36, 128]]} />);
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
    <p className="neuro-caption-note">Schematic, not to scale; each trace has its own scale bar. Inside, the swing chosen on this page [choice]; outside, the measured peak-to-peak size [source: <a href="#ref-okun">Okun and colleagues 2016</a>]. The event is the same; only where the electrode stands has changed.</p>
  </Figure>;
}
