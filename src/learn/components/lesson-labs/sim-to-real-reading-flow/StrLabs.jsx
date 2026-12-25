import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Clip, Key, L, Mark, Pick, R, T, XAxis, YAxis, Zone, box, ink, num } from './StrShared.jsx';
import { DRAWING, G_STRENGTH, LADDER, SHARES, STORED_NOISE, TWINS, apart, bestEach, chooseShare, fromParts, goodShare, isGood, largestStable, meanDistance, playTray, record, sortingRun, stepRule } from '../../../data/sim-to-real-models.js';
import { alarmAt } from '../../../data/sim-to-real-results.js';

const cm = (v, d = 1) => `${num(v, d)} cm`;
const steps = n => (n === 0 ? 'none' : n === 1 ? '1 step' : `${n} steps`);
const over = (path, b) => path.map((d, t) => [b.X(t / 10), b.Y(d)]);
function ListSlider({ name, list, index, onChange, format = String }) {
  return <FlowSlider name={name} value={index} min={0} max={list.length - 1} step={1} onChange={onChange} format={i => format(list[i])} />;
}
/** Two paths of a tray over 4 s, cut off at the frame. */
function Paths({ label, rows, low = -21 }) {
  return <Canvas label={label} max={460} height={194}>
    {E => { const b = box(0, 4, low, 21, 30, E - 8, 22, 154);
      return <g><Zone b={b} /><L plain c={ink.axis} sw={1} dash="3 3" p={[[b.left, b.Y(0)], [b.right, b.Y(0)]]} />
        <Clip x={b.left} y={b.top} w={b.right - b.left} h={b.bottom - b.top}>{rows.map(r => <L key={r.name} plain c={r.c} sw={r.sw ?? 2} dash={r.dash} p={over(r.path, b)} />)}</Clip>
        <YAxis b={b} ticks={[-20, -10, 0, 10, 20].filter(t => t >= low)} label="distance d, cm" /><XAxis b={b} ticks={[0, 1, 2, 3, 4]} label="time, s" /></g>; }}
  </Canvas>;
}

/* ------------------------------------------------------------ section 3: change one thing */

const RULES = [0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1];
const PARTS = {
  delay: ['delay', [0, 1, 2, 3, 4], 'Pushes arrive late by', steps, v => ({ delay: v })],
  strength: ['motor strength', [0.25, 0.5, 0.75, 1, 1.5, 2, 3], 'Motor strength', v => `× ${num(v, 2)}`, v => ({ strength: v })],
  mass: ['mass', [0.5, 1, 2, 3, 4, 6], 'Mass', v => `× ${num(v, 1)}`, v => ({ lag: 0.05 * v })],
  stick: ['sticking', [0, 0.02, 0.05, 0.1], 'Sticking, share of full force', v => `${num(100 * v)}%`, v => ({ stick: v })],
};
const START = { delay: 1, strength: 1, mass: 2, stick: 2 };
export function LeanLab() {
  const [rule, setRule] = useState(7), [part, setPart] = useState('delay'), [at, setAt] = useState(START);
  const [, list, name, format, change] = PARTS[part], value = list[at[part]], share = RULES[rule];
  const machine = useMemo(() => ({ ...DRAWING, ...change(value) }), [part, value]);
  const base = playTray(stepRule(share), DRAWING, 20).path, path = playTray(stepRule(share), machine, 20).path;
  const good = useMemo(() => goodShare(share, machine), [share, machine]), top = useMemo(() => (machine.stick ? null : largestStable(machine)), [machine]);
  const same = value === list[part === 'stick' || part === 'delay' ? 0 : list.indexOf(1)];
  const verdict = same ? 'Nothing is changed: both machines are the same.' : good === 1 ? 'This rule does not notice the change enough to fail.' : good === 0 ? 'This rule leans on the value that was changed.' : 'Some starts still work, others fail.';
  return <FlowLab id="str-lean-lab" label="What does this rule lean on?">
    <Paths label={`Step share ${num(share, 2)}, ${name} ${format(value)}. Two trays from 20 centimetres: on the drawing's machine the last distance is ${cm(base[40], 2)}, on the changed machine ${cm(path[40], 2)}. ${num(100 * good, 0)}% good trays.`} rows={[{ name: 'a', path: base, c: ink.drawing, dash: '6 3', sw: 1.7 }, { name: 'b', path, c: ink.hidden }]} />
    <Key items={[{ name: 'the drawing’s machine', line: true, dash: '6 3', c: ink.drawing }, { name: 'the changed machine', line: true, c: ink.hidden }]} />
    <FlowControls>
      <ListSlider name="Step share of the rule" list={RULES} index={rule} onChange={setRule} format={v => num(v, 2)} />
      <Pick label="What is changed" value={part} options={Object.entries(PARTS).map(([k, v]) => [k, v[0]])} onChange={setPart} />
      <ListSlider name={name} list={list} index={at[part]} onChange={i => setAt({ ...at, [part]: i })} format={format} />
    </FlowControls>
    <FlowReadout><strong>{num(100 * good, 0)}% good trays</strong> of 100 starts. {verdict}{top !== null && ` The largest stable step share here is ${num(top, 2)}${share >= top ? ': the swings do not die out' : good < 0.005 && !same && path.slice(1).some(d => d < -1) ? ': stable, but not in place in time' : ''}.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: twins */

const LOADS = [0, 1, 2, 3, 4, 5, 6, 7, 8], LARGEST = [0.25, 0.5, 0.75, 1];
export function TwinsLab() {
  const [pair, setPair] = useState('parts'), [recordLoad, setRecordLoad] = useState(0), [workLoad, setWorkLoad] = useState(8), [big, setBig] = useState(1);
  const parts = pair === 'parts', largest = LARGEST[big];
  const machine = (i, load) => fromParts(TWINS[parts ? i : 0], load), limit = i => (!parts && i === 1 ? 0.5 : 1);
  const ra = record(machine(0, parts ? recordLoad : 0), largest, limit(0)), rb = record(machine(1, parts ? recordLoad : 0), largest, limit(1)), gap = apart(ra, rb);
  const wa = playTray(stepRule(0.8), machine(0, parts ? workLoad : 0), 20, { pushLimit: limit(0) }).path, wb = playTray(stepRule(0.8), machine(1, parts ? workLoad : 0), 20, { pushLimit: limit(1) }).path, later = apart(wa, wb);
  const top = Math.max(10, Math.ceil(Math.max(...ra, ...rb, ...ra.map(x => -x), ...rb.map(x => -x)) / 10) * 10);
  const Panel = ({ title, p, q, low, high, ticks }) => <Canvas label={`${title}. Largest difference ${cm(apart(p, q), 2)}.`} max={460} height={140}>
    {E => { const b = box(0, 4, low, high, 30, E - 8, 20, 106); return <g><T x={0} y={10} a="start" c={ink.text}>{title}</T><L plain c={ink.axis} sw={1} dash="3 3" p={[[b.left, b.Y(0)], [b.right, b.Y(0)]]} />
      <L plain c={ink.hidden} sw={3.4} p={over(p, b)} /><L plain c={ink.tray} sw={1.8} dash="7 4" p={over(q, b)} /><YAxis b={b} ticks={ticks} /><XAxis b={b} ticks={[0, 1, 2, 3, 4]} label="time, s" /></g>; }}
  </Canvas>;
  return <FlowLab id="str-twins-lab" label="Which recording tells the two machines apart?">
    <Key items={parts ? [{ name: 'machine A', line: true, c: ink.hidden }, { name: 'machine B: three times the force, grease and mass', line: true, dash: '7 4', c: ink.tray }] : [{ name: 'motor obeys every push', line: true, c: ink.hidden }, { name: 'motor with a push limit at one half', line: true, dash: '7 4', c: ink.tray }]} />
    <Panel title="Recording: cm moved" p={ra.map(x => -x)} q={rb.map(x => -x)} low={-top} high={top} ticks={[-top, 0, top]} />
    <FlowReadout>The recordings differ by at most <strong>{cm(gap, 2)}</strong>{gap < 0.005 ? ': no fit can choose.' : gap < 0.3 ? ', close to what a sensor error of 0.1 cm hides.' : ', far more than a sensor error of 0.1 cm.'}</FlowReadout>
    <FlowControls>
      <FlowChoice label="Pair" options={[['parts', 'force, grease, mass'], ['limit', 'push limit']]} value={pair} onChange={setPair} />
      <ListSlider name="Largest push while recording" list={LARGEST} index={big} onChange={setBig} format={v => num(v, 2)} />
      {parts && <ListSlider name="Load while recording" list={LOADS} index={recordLoad} onChange={setRecordLoad} format={v => `${v} kg`} />}
    </FlowControls>
    <Panel title="At work: distance, cm" p={wa} q={wb} low={-10} high={21} ticks={[-10, 0, 10, 20]} />
    <FlowReadout>At work the trays are up to <strong>{cm(later, 2)}</strong> apart{later < 0.005 ? '.' : `: ${isGood(wa) ? 'good' : 'not good'} on the first machine, ${isGood(wb) ? 'good' : 'not good'} on the second.`}</FlowReadout>
    {parts && <FlowControls><ListSlider name="Load at work" list={LOADS} index={workLoad} onChange={setWorkLoad} format={v => `${v} kg`} /></FlowControls>}
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: how wide? */

const WIDTHS = [[4, 4], [3, 5], [2, 6], [1, 7], [0, 8]];
export function RangeLab() {
  const [width, setWidth] = useState(1), [longest, setLongest] = useState(1), [rule, setRule] = useState('average');
  const [low, high] = WIDTHS[width], pick = chooseShare(low, high, longest, rule), best = bestEach();
  const inside = (i, n) => i >= low && i <= high && n <= longest;
  const range = low === high ? 'only 1' : `${num(LADDER[low], 2)} to ${num(LADDER[high], 2)}`;
  return <FlowLab id="str-range-lab" label="What does a wider range cost, and what does it buy?">
    <Canvas label={`Mean distance on 36 machines for step share ${num(pick.share, 2)}, chosen for the ${rule} of strengths ${range} and delays up to ${longest}. Drawing's machine ${cm(pick.drawing, 2)}, average ${cm(pick.average, 2)}, worst ${cm(pick.worst, 2)}.`} max={460} height={122}>
      {E => { const x0 = 44, w = (E - x0 - 2) / 9;
        return <g><T x={0} y={11} a="start" c={ink.muted}>delay</T>{[3, 2, 1, 0].map((n, r) => <g key={n}><T x={10} y={31 + 21 * r} c={ink.muted}>{n}</T>
          {LADDER.map((s, i) => { const v = pick.costs[i][n], o = Math.min(1, v / 17); return <g key={i}><R x={x0 + i * w} y={17 + 21 * r} w={w - 2} h={19} r={0} c={inside(i, n) ? ink.tray : '#2a2723'} sw={inside(i, n) ? 2 : 1} fill={ink.warn} o={0.75 * o} /><T x={x0 + i * w + w / 2 - 1} y={30.5 + 21 * r} c={ink.text}>{num(v, 0)}</T></g>; })}</g>)}
          {[0, 4, 8].map(i => <T key={i} x={x0 + i * w + w / 2 - 1} y={113} c={ink.muted}>{num(LADDER[i], 1)}</T>)}<T x={0} y={113} a="start" c={ink.muted}>motor</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'in the range that the rule was chosen for', shape: 'square', c: ink.tray, hollow: true }, { name: 'number: mean distance in cm; stronger colour: larger', shape: 'square', c: ink.warn }]} />
    <FlowControls>
      <FlowSlider name="Range of motor strength" value={width} min={0} max={4} step={1} onChange={setWidth} format={i => (i === 0 ? 'only 1' : `${num(LADDER[WIDTHS[i][0]], 2)} to ${num(LADDER[WIDTHS[i][1]], 2)}`)} />
      <FlowSlider name="Longest delay" value={longest} min={0} max={3} step={1} onChange={setLongest} format={steps} />
      <FlowChoice label="Chosen for the" options={[['average', 'average'], ['worst', 'worst']]} value={rule} onChange={setRule} />
    </FlowControls>
    <FlowReadout>Best step share for this range: <strong>{num(pick.share, 2)}</strong>. On the drawing’s machine it costs <strong>{cm(pick.drawing, 2)}</strong> (best possible {cm(best[4][0], 2)}); over all 36 machines {cm(pick.average, 2)} on average and <strong>{cm(pick.worst, 2)}</strong> in the worst case.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: find out while acting */

const STRENGTHS = [0.4, 0.6, 0.8, 1, 1.3, 1.7, 2.1, 2.5, 3, 3.5, 4], STICKS = [0, 0.02, 0.05, 0.1];
export function SortingLab() {
  const [s, setS] = useState(5), [delay, setDelay] = useState(2), [stick, setStick] = useState(0), [looks, setLooks] = useState(4);
  const strength = STRENGTHS[s], run = useMemo(() => sortingRun({ strength, delay, lag: 0.08, stick: STICKS[stick] }, 20, STORED_NOISE), [strength, delay, stick]);
  const now = run.beliefs[looks - 1], most = Math.max(...now.map.flat()), last = run.beliefs[39], alarm = last.misfit > alarmAt;
  const byDelay = [0, 1, 2, 3].map(n => now.map.reduce((sum, r) => sum + r[n], 0)), likely = [0, 1, 2, 3].filter(n => byDelay[n] > 0.9 * Math.max(...byDelay));
  const delays = likely.length === 4 ? 'cannot tell the delays apart yet' : likely.length > 1 ? `finds delays ${likely.slice(0, -1).join(', ')} and ${likely[likely.length - 1]} about equally likely` : `finds delay ${likely[0]} likeliest`;
  const outside = strength > 2.5 || delay > 3 || stick > 0, off = 100 * (now.strength / strength - 1);
  return <FlowLab id="str-sorting-lab" label="How many looks does it take to know the machine?">
    <Key items={[{ name: 'the look just taken', shape: 'circle', c: ink.tray }, { name: 'belief: brighter is likelier', shape: 'square', c: ink.hidden }]} />
    <Canvas label={`Path of the tray; ${looks} looks taken; ${isGood(run.path) ? 'a good tray' : 'not a good tray'}.`} max={460} height={150}>
      {E => { const low = Math.min(-5, ...run.path) < -5 ? -25 : -5, b = box(0, 4, low, 21, 30, E - 8, 20, 112); return <g><Zone b={b} />
        <Clip x={b.left} y={b.top} w={b.right - b.left} h={b.bottom - b.top}><L plain c={ink.hidden} sw={1.2} dash="2 3" p={over(run.path, b)} /><L plain c={ink.hidden} sw={2.4} p={over(run.path.slice(0, Math.max(2, looks)), b)} /></Clip>
        <Mark x={b.X((looks - 1) / 10)} y={b.Y(Math.max(low, run.path[looks - 1]))} c={ink.tray} size={4} /><YAxis b={b} ticks={low < -5 ? [-20, 0, 20] : [0, 10, 20]} label="distance d, cm" /><XAxis b={b} ticks={[0, 1, 2, 3, 4]} label="time, s" /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Looks taken" value={looks} min={1} max={40} step={1} onChange={setLooks} format={String} />
    </FlowControls>
    <Canvas label={`Belief after ${looks} looks: guessed strength ${num(now.strength, 2)}; it ${delays}.`} max={460} height={96}>
      {E => { const x0 = 44, w = (E - x0 - 4) / 15; return <g><T x={0} y={11} a="start" c={ink.muted}>delay</T>
        {[3, 2, 1, 0].map((n, r) => <g key={n}><T x={10} y={28 + 16 * r} c={ink.muted}>{n}</T>{G_STRENGTH.map((g, i) => <R key={i} x={x0 + i * w} y={17 + 16 * r} w={w} h={15} r={0} c="#2a2723" sw={0.8} fill={ink.hidden} o={now.map[i][n] / most} />)}</g>)}
        {[0, 7, 14].map(i => <T key={i} x={i === 14 ? x0 + 15 * w : i ? x0 + (i + 0.5) * w : x0} a={i === 14 ? 'end' : i ? 'middle' : 'start'} y={93} c={ink.muted}>{num(G_STRENGTH[i], 1)}</T>)}<T x={0} y={93} a="start" c={ink.muted}>motor</T></g>; }}
    </Canvas>
    <FlowControls>
      <ListSlider name="True strength" list={STRENGTHS} index={s} onChange={setS} format={v => num(v, 1)} />
      <FlowSlider name="True delay" value={delay} min={0} max={6} step={1} onChange={setDelay} format={steps} />
      <ListSlider name="Sticking" list={STICKS} index={stick} onChange={setStick} format={v => `${num(100 * v)}%`} />
    </FlowControls>
    <FlowReadout>After {looks === 1 ? '1 look' : `${looks} looks`} the rule guesses strength <strong>{num(now.strength, 2)}</strong> ({Math.abs(off) < 0.5 ? 'right to within half a percent' : `${num(Math.abs(off), 0)}% too ${off > 0 ? 'high' : 'low'}`}) and {delays}. In the end: <strong>{isGood(run.path) ? 'a good tray' : 'not a good tray'}</strong>, mean distance {cm(meanDistance(run.path), 1)}, and the alarm {alarm ? 'goes off' : 'stays silent'}{outside ? (alarm ? ': none of the 300 machines fits.' : ', although this machine is not among the 300.') : '.'}</FlowReadout>
  </FlowLab>;
}
