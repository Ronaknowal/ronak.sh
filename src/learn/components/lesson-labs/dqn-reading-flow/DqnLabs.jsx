import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, T, ink, num } from './DqnShared.jsx';
import { REWARDS, copyEnding, learnPair, learnSurprises, legsEnding, pairGrowth, pathTargets } from '../../../data/dqn-models.js';

const cellLine = '#3a3631';
/** 5400000000000 -> "5.4 × 10¹²"; ordinary sizes stay ordinary numbers. */
const UP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const power = e => `10${String(e).split('').map(d => UP[d]).join('')}`;
const whole = v => Math.round(v).toLocaleString('en-US').replace('-', '−');
export const big = v => {
  const size = Math.abs(v);
  if (size === 0) return '0';
  if (size >= 999.5 && size < 9999.5) return whole(v);
  if (size >= 0.001 && size < 9999.5) return num(v, size < 0.1 ? 4 : size < 10 ? 2 : 0);
  let e = Math.floor(Math.log10(size)), m = v / 10 ** e;
  if (Math.abs(m) >= 9.95) { e += 1; m = v / 10 ** e; }
  return `${num(m, 1)} × ${power(e)}`;
};

/** |value| on a logarithmic axis; everything under 10⁻⁶ lies on the bottom line. */
function GrowthPlot({ E, history, updates, name }) {
  const left = 38, right = E - 10, top = 26, bottom = 142, log = v => Math.max(-6, Math.log10(Math.max(Math.abs(v), 1e-300)));
  const peak = Math.max(2, ...history.map(log)), step = [2, 4, 10, 20, 50].find(s => (peak + 6) / s <= 6.5), high = Math.ceil(peak / step) * step;
  const X = t => left + t / updates * (right - left), Y = e => bottom - (e + 6) / (high + 6) * (bottom - top);
  const ticks = []; for (let e = 0; e <= high; e += step) ticks.push(e); for (let e = -step; e > -6; e -= step) ticks.push(e); ticks.push(-6);
  const every = Math.max(1, Math.floor(updates / 500)), points = history.map((v, t) => [X(t), Y(log(v))]).filter((_, t) => t % every === 0);
  return <g><T x={4} y={11} a="start" c={ink.online}>{name}</T>
    {ticks.map(e => <g key={e}><L plain c={e === 0 ? ink.line : '#3a3631'} sw={0.8} p={[[left, Y(e)], [right, Y(e)]]} />{(e === -6 || Y(-6) - Y(e) > 11) && <T x={left - 5} y={Y(e) + 3.5} a="end" c={ink.muted}>{e === 0 ? '1' : power(e)}</T>}</g>)}
    <L plain c={ink.online} sw={2.4} p={points} />
    {[0, updates / 2, updates].map((t, i) => <T key={t} x={X(t)} y={bottom + 15} a={i === 2 ? 'end' : 'middle'} c={ink.muted}>{whole(t)}</T>)}
    <T x={(left + right) / 2} y={bottom + 29} c={ink.muted}>updates</T>
  </g>;
}

/* ------------------------------------------------------------ section 2 */

export function LegsLab() {
  const [store, setStore] = useState('one'), [bootstrap, setBootstrap] = useState(true), [f, setF] = useState(0.5);
  const history = useMemo(() => learnPair({ store, bootstrap, f }).map(v => v[1]), [store, bootstrap, f]), end = history[500];
  const growth = pairGrowth({ store, bootstrap, f });
  return <FlowLab id="dqn-legs-lab" label="Which change stops the runaway?">
    <Canvas label={`Size of the learned value of s2 over 500 updates, on a logarithmic axis. It starts at 2 and ends at ${big(end)}.`} max={420} height={174}>
      {E => <GrowthPlot E={E} history={history} updates={500} name="size of the value of s2" />}
    </Canvas>
    <FlowReadout>The value of s2 started at 2 and is now <strong>{big(end)}</strong>. It {legsEnding(Math.abs(end), growth)}.</FlowReadout>
    <FlowControls>
      <FlowChoice label="Stored as" options={[['one', 'one weight'], ['table', 'a table']]} value={store} onChange={setStore} />
      <FlowChoice label="Target uses" options={[[true, 'the next guess'], [false, 'the real return']]} value={bootstrap} onChange={setBootstrap} />
      <FlowSlider name="Share of updates at s1" value={f} min={0.05} max={0.95} step={0.05} onChange={setF} format={v => num(v, 2)} />
    </FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export const COPIES = [1, 2, 5, 10, 20, 30, 40, 50, 75, 100, 150, 200];
export function CopyLab() {
  const [store, setStore] = useState('one'), [c, setC] = useState(3), [f, setF] = useState(0.8), copyEvery = COPIES[c];
  const history = useMemo(() => learnPair({ store, f, copyEvery, updates: 2000 }).map(v => Math.max(Math.abs(v[0]), Math.abs(v[1]))), [store, f, copyEvery]);
  const end = history[2000], growth = pairGrowth({ store, f, copyEvery });
  return <FlowLab id="dqn-copy-lab" label="How long should the copy wait?">
    <Canvas label={`Larger of the two learned values over 2,000 updates, on a logarithmic axis. It starts at 2 and ends at ${big(end)}.`} max={420} height={174}>
      {E => <GrowthPlot E={E} history={history} updates={2000} name="size of the larger value" />}
    </Canvas>
    <FlowReadout>The larger value started at 2 and is now <strong>{big(end)}</strong>: {copyEnding(end, growth)}.</FlowReadout>
    <FlowControls>
      <FlowSlider name="Updates between copies, C" value={c} min={0} max={COPIES.length - 1} step={1} onChange={setC} format={i => String(COPIES[i])} />
      <FlowChoice label="Stored as" options={[['one', 'one weight'], ['two', 'two weights']]} value={store} onChange={setStore} />
      <FlowSlider name="Share of updates at s1" value={f} min={0.05} max={0.95} step={0.05} onChange={setF} format={v => num(v, 2)} />
    </FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

const STORES = { noisy: [0, 0, 0, 0, 0, 0, 0, 0, 0, 10], sure: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] };
export function SurpriseLab() {
  const [kind, setKind] = useState('noisy'), [eta, setEta] = useState(0.6), [zeta, setZeta] = useState(0), rewards = STORES[kind];
  const { history, chance, v } = useMemo(() => learnSurprises({ rewards, eta, zeta }), [rewards, eta, zeta]);
  const near = history.findIndex(x => Math.abs(x - v) < 0.05 * v);
  return <FlowLab id="dqn-surprise-lab" label="What do the two exponents do to the answer and to the speed?">
    <Canvas label={`Ten stored rewards with their chance of being drawn, from ${num(Math.min(...chance) * 100, 1)} to ${num(Math.max(...chance) * 100, 1)} percent. Below, the learned value over 2,000 updates; it ends at ${num(v, 2)}. The true mean is 1.`} max={400} height={236}>
      {E => { const w = (E - 12) / 10, X = t => 26 + t / 2000 * (E - 36), Y = y => 204 - y / 3 * 90;
        return <g><T x={6} y={11} a="start" c={ink.muted}>bars: chance of a draw</T><T x={6} y={96} a="start" c={ink.online}>line: learned value</T>
          {rewards.map((r, i) => <g key={i}><R x={8 + i * w} y={62 - chance[i] * 76} w={w - 4} h={Math.max(0.8, chance[i] * 76)} r={0} c={r > 1 ? ink.bad : ink.target} fill={r > 1 ? ink.bad : ink.target} o={0.5} /><T x={8 + i * w + (w - 4) / 2} y={75} c={r > 1 ? ink.bad : ink.neutral}>{r}</T></g>)}
          <T x={E - 6} y={62 - chance[9] * 76 - 4} a="end" c={ink.text}>{`${num(chance[9] * 100, 0)}%`}</T>
          {[0, 1, 2, 3].map(y => <g key={y}><L plain c={y === 1 ? ink.text : '#3a3631'} dash={y === 1 ? '5 4' : undefined} sw={y === 1 ? 1.3 : 0.8} p={[[26, Y(y)], [E - 10, Y(y)]]} /><T x={20} y={Y(y) + 3.5} a="end" c={ink.muted}>{y}</T></g>)}
          <L plain c={ink.online} sw={2.4} p={history.filter((_, t) => t % 5 === 0).map((y, i) => [X(5 * i), Y(y)])} />
          {[0, 1000, 2000].map((t, i) => <T key={t} x={X(t)} y={218} a={i === 2 ? 'end' : 'middle'} c={ink.muted}>{whole(t)}</T>)}<T x={(26 + E - 10) / 2} y={230} c={ink.muted}>updates</T></g>; }}
    </Canvas>
    <FlowReadout>The value ends at <strong>{num(v, 2)}</strong> (truth: 1). It is within 5% of its end after <strong>{near}</strong> updates.</FlowReadout>
    <FlowControls>
      <FlowSlider name="Priority exponent η" value={eta} min={0} max={1} step={0.1} onChange={setEta} format={x => num(x, 1)} />
      <FlowSlider name="Correction exponent ζ" value={zeta} min={0} max={1} step={0.1} onChange={setZeta} format={x => num(x, 1)} />
      <FlowChoice label="Stored rewards" options={[['noisy', 'nine 0, one 10'], ['sure', 'ten times 1']]} value={kind} onChange={setKind} />
    </FlowControls>
    <Key items={[{ name: 'learned value', line: true, c: ink.online }, { name: 'true mean, 1', line: true, dash: '5 4', c: ink.text }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

const NAMES = ['left', 'right', 'stay'], SHORT = ['L', 'R', 'S'];
export function TargetLab() {
  const [n, setN] = useState(1), [copied, setCopied] = useState(false), [ending, setEnding] = useState('on');
  const { sum, discount, online, target, plain, double } = pathTargets({ n, copied, ending }), lost = discount === 0;
  const words = values => values.map((v, i) => `${NAMES[i]} ${num(v, 1)}`).join(', ');
  return <FlowLab id="dqn-target-lab" label="Where do DQN, double DQN and n steps part?">
    <Canvas max={360} height={196} label={`A stored path with rewards 1, 0 and 2. The target uses the first ${n}. In the picture reached, the online network says ${words(online)}; the target network says ${words(target)}.`}>
      {E => { const X = i => 16 + i * (E - 34) / 3, y = 40, w = (E - 74) / 3, cx = i => 70 + (i + 0.5) * w;
        return <g>{[0, 1, 2].map(i => { const on = i < n; return <g key={i}><L c={on ? ink.text : ink.axis} dash={on ? undefined : '3 3'} sw={on ? 2 : 1.2} p={[[X(i) + 9, y], [X(i + 1) - 10, y]]} /><T x={(X(i) + X(i + 1)) / 2} y={y - 8} c={on ? ink.text : ink.muted}>{REWARDS[i]}</T></g>; })}
          {[0, 1, 2, 3].map(i => { const end = i === 3 && ending !== 'on'; return end ? <R key={i} x={X(i) - 8} y={y - 8} w={16} h={16} r={0} c={i === n ? ink.point : ink.axis} fill={ink.fill} sw={i === n ? 2.4 : 1.4} dash={ending === 'cut' ? '3 2' : undefined} /> : <C key={i} x={X(i)} y={y} r={8} c={i === n ? ink.point : ink.axis} sw={i === n ? 2.4 : 1.4} />; })}
          <T x={X(0) - 8} y={y + 24} a="start" c={ink.muted}>start</T><T x={E - 2} y={13} a="end" c={ink.muted}>{ending === 'on' ? 'goes on' : ending === 'end' ? 'terminated' : 'truncated'}</T>
          <L c={ink.point} sw={1.4} p={[[X(n), y + 10], [X(n), 84]]} />
          {NAMES.map((name, i) => <T key={name} x={cx(i)} y={98} c={ink.neutral}>{name}</T>)}
          {[['w', online, ink.online, double.choice, 106], ['w⁻', target, ink.target, plain.choice, 140]].map(([name, values, c, choice, top]) => <g key={name}><T x={4} y={top + 17} a="start" c={c}>{name === 'w' ? 'online w' : 'target w⁻'}</T>
            {values.map((v, i) => <g key={i}><R x={cx(i) - w / 2 + 3} y={top} w={w - 6} h={26} r={0} c={i === choice ? c : cellLine} sw={i === choice ? 2.4 : 1} fill={ink.fill} dash={lost ? '3 3' : undefined} /><T x={cx(i)} y={top + 17} c={lost ? ink.muted : ink.text} b={i === choice}>{num(v, 1)}</T></g>)}</g>)}
          <T x={E / 2} y={188} c={ink.muted}>{lost ? 'not read: the task has ended' : 'thick frame: the largest of its row'}</T></g>; }}
    </Canvas>
    <FlowReadout>{lost ? <>The rewards add up to {num(sum, 2)}. The task has ended, so nothing is added: both targets are <strong>{num(sum, 2)}</strong>.</> : <>Rewards {num(sum, 2)}. DQN adds {num(discount, 3)} × {num(plain.value, 1)}: target <strong>{num(sum + discount * plain.value, 2)}</strong>. Double DQN adds {num(discount, 3)} × {num(double.value, 1)}: target <strong>{num(sum + discount * double.value, 2)}</strong>.</>}</FlowReadout>
    <FlowControls>
      <FlowChoice label="Steps n" options={[[1, '1'], [2, '2'], [3, '3']]} value={n} onChange={setN} />
      <FlowChoice label="Networks" options={[[false, 'apart'], [true, 'just copied']]} value={copied} onChange={setCopied} />
      <FlowChoice label="After step 3" options={[['on', 'goes on'], ['end', 'terminated'], ['cut', 'truncated']]} value={ending} onChange={setEnding} />
    </FlowControls>
  </FlowLab>;
}
