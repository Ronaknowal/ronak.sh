import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Pick, R, T, experts, ink, num, vec } from './MoeReaderShared.jsx';
import { CreditDrawing } from './MoeRoutingFigures.jsx';
import { BankDrawing } from './MoeSystemFigures.jsx';
import { balance, biasedSelection, choice, costs, dispatch, route, softmax, top } from '../../../data/moe-models.js';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const upTo = n => Array.from({ length: n }, (_, i) => [i, String(i)]);
const whole = value => value.toLocaleString('en-US');
const list = ids => (ids.length < 2 ? ids.join('') : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`);
const four = [1, 3, 2, 4].map(Math.log), returned = [[2, -1], [1, 2], [-1, 4], [3, 0]];

/* ------------------------------------------------------------ section 2 */

/** Which experts run, and how the two gate rules differ. */
export function ScoreLab() {
  const [scores, setScores] = useState(four), [expert, setExpert] = useState(2), [k, setK] = useState(2), [shift, setShift] = useState(0);
  const now = scores.map(s => s + shift), shares = softmax(now), on = top(now, k), gates = softmax(on.map(e => now[e])), n = scores.length;
  const resize = size => { setScores(Array.from({ length: size }, (_, i) => scores[i] ?? 0)); setExpert(Math.min(expert, size - 1)); setK(Math.min(k, size)); };
  return <FlowLab id="moe-score" label="Which experts run when a score changes?">
    <Canvas label={`Scores ${now.map(v => num(v, 2)).join(', ')}; experts ${on.join(', ')} run`} height={22 + n * 24}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 40} y={12} c={ink.computed}>score</T><T x={x + 108} y={12} c={ink.computed}>share</T><T x={x + 236} y={12} a="end" c={ink.text}>gate</T>
        {now.map((s, e) => { const y = 20 + e * 24, slot = on.indexOf(e), run = slot >= 0; return <g key={e}>
          <T x={x} y={y + 13} a="start" c={e === expert ? ink.text : experts[e]} b={e === expert}>E{e}</T><T x={x + 56} y={y + 13} a="end">{num(s, 2)}</T>
          <R x={x + 68} y={y + 2} w={Math.max(0.6, 86 * shares[e])} h={14} r={0} c={run ? experts[e] : ink.axis} fill={run ? experts[e] : ink.fill} o={0.6} dash={run ? undefined : '3 3'} />
          <T x={x + 160} y={y + 13} a="start" c={ink.computed}>{shares[e].toFixed(3)}</T><T x={x + 236} y={y + 13} a="end" c={run ? ink.text : ink.muted} b={run}>{run ? gates[slot].toFixed(3) : '—'}</T>
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Expert" options={upTo(n)} value={expert} onChange={setExpert} />
      <FlowSlider name={`Score of expert ${expert}`} value={scores[expert]} min={-3} max={3} step={0.05} format={v => num(v, 2)} onChange={v => setScores(replace(scores, expert, v))} />
      <FlowSlider name="Added to every score" value={shift} min={-3} max={3} step={0.5} format={v => num(v, 1)} onChange={setShift} />
      <FlowSlider name="Experts run per token, k" value={k} min={1} max={n} step={1} onChange={setK} />
      <FlowSlider name="Stored experts, E" value={n} min={2} max={6} step={1} onChange={resize} />
    </FlowControls>
    <FlowReadout>{k === 1 ? 'Expert' : 'Experts'} <strong>{list(on)}</strong> {k === 1 ? 'runs' : 'run'}. Their shares add up to {num(on.reduce((a, e) => a + shares[e], 0))}; their gates add up to 1.</FlowReadout>
  </FlowLab>;
}

const shapes = ['circle', 'square', 'triangle', 'diamond'];
/** The mixture point in the plane of the two output coordinates. */
export function AnswerLab() {
  const [answers, setAnswers] = useState(returned), [expert, setExpert] = useState(3);
  const a = route(four, answers, 2, true), b = route(four, answers, 2, false);
  return <FlowLab id="moe-answer" label="How does an expert's answer move the mixture?">
    <Canvas label={`The mixture with gates that add up to 1 is ${vec(a.output)}; with shares it is ${vec(b.output)}`} height={222}>
      {E => { const S = 190, x0 = (E - S) / 2 + 6, px = v => x0 + (v + 4.4) / 8.8 * S, py = v => 8 + (4.4 - v) / 8.8 * S; return <g>
        {[-4, -2, 0, 2, 4].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), py(-4.4)], [px(v), py(4.4)]]} /><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(-4.4), py(v)], [px(4.4), py(v)]]} />
          <T x={px(v)} y={212} c={ink.muted}>{num(v)}</T><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        <L plain c={ink.line} sw={2} p={[answers[3], answers[1]].map(([u, v]) => [px(u), py(v)])} /><L plain c={ink.computed} dash="4 3" p={[[px(0), py(0)], [px(a.output[0]), py(a.output[1])]]} />
        {answers.map(([u, v], e) => <Mark key={e} x={px(u)} y={py(v)} shape={shapes[e]} c={experts[e]} size={e === expert ? 7 : 5} hollow={!a.selected.includes(e)} />)}
        <Mark x={px(a.output[0])} y={py(a.output[1])} shape="cross" c={ink.text} size={4.5} /><Mark x={px(b.output[0])} y={py(b.output[1])} shape="cross" c={ink.computed} size={4.5} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Expert" options={upTo(4)} value={expert} onChange={setExpert} />
      {['0', '1'].map((name, axis) => <FlowSlider key={name} name={`Answer, coordinate ${name}`} value={answers[expert][axis]} min={-4} max={4} step={0.25} onChange={v => setAnswers(replace(answers, expert, replace(answers[expert], axis, v)))} />)}
    </FlowControls>
    <Key items={[...answers.map((v, e) => ({ name: `expert ${e}${a.selected.includes(e) ? '' : ' (idle)'}: ${vec(v, 2)}`, shape: shapes[e], c: experts[e], hollow: !a.selected.includes(e) })),
      { name: `gates add up to 1: ${vec(a.output)}`, shape: 'cross', c: ink.text }, { name: `full shares: ${vec(b.output)}`, shape: 'cross', c: ink.computed }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

export function DirectionLab() {
  const [kind, setKind] = useState(0), [full, setFull] = useState(false);
  const direction = [[1, 0], [0, 1], [1, 1]][kind], r = route(four, returned, 2, !full, direction);
  const best = r.gradient.map((g, e) => [g, e]).sort((p, q) => q[0] - p[0])[0];
  return <FlowLab id="moe-direction" label="Which scores gain when the loss looks at another output coordinate?">
    <CreditDrawing scores={four} outputs={returned} direction={direction} full={full} />
    <FlowControls>
      <FlowChoice label="J is" options={[[0, 'coordinate 0'], [1, 'coordinate 1'], [2, 'their sum']]} value={kind} onChange={setKind} />
      <FlowChoice label="Gates" options={[[false, 'add up to 1'], [true, 'full shares']]} value={full} onChange={setFull} />
    </FlowControls>
    <FlowReadout>{best[0] > 1e-9 ? <>Raising the score of expert <strong>{best[1]}</strong> raises J fastest: {num(best[0])} per unit of score.</> : 'No score changes J here.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

const pairs = [0, 1, 2].flatMap(a => [1, 2, 3].filter(b => b > a).map(b => [`${a},${b}`, `experts ${a} and ${b}`]));
export function CapacityLab() {
  const [routes, setRoutes] = useState([[0, 1], [0, 2], [0, 3], [1, 2], [0, 1]]), [order, setOrder] = useState([0, 1, 2, 3, 4]), [capacity, setCapacity] = useState(2), [token, setToken] = useState(0);
  const r = dispatch(routes, capacity, { order }), at = order.indexOf(token);
  const move = d => { const next = [...order]; [next[at], next[at + d]] = [next[at + d], next[at]]; setOrder(next); };
  return <FlowLab id="moe-capacity" label="Which requests fit when every expert has limited places?">
    <Canvas label={`Tokens arrive in the order ${order.join(', ')}. ${r.dropped.length} of 10 requests are turned away`} height={170}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x} y={12} a="start" c={ink.muted}>arrival order</T>
        {order.map((t, i) => { const c = x + i * 48; return <g key={t}><Cells x={c + 10} y={19} rows={[[`T${t}`]]} c={t === token ? ink.text : ink.input} sw={t === token ? 2.8 : 1.4} />
          {routes[t].map((e, s) => <Cells key={s} x={c + s * 22} y={39} w={22} rows={[[`E${e}`]]} c={experts[e]} />)}</g>; })}
        {[0, 1, 2, 3].map(e => { const y = 70 + e * 26, kept = r.retained.filter(q => q.expert === e), away = r.dropped.filter(q => q.expert === e); return <g key={e}>
          <T x={x} y={y + 13} a="start" c={experts[e]}>E{e}</T>
          {Array.from({ length: capacity }, (_, i) => <Cells key={i} x={x + 18 + i * 25} y={y} w={22} rows={[[kept[i] ? `T${kept[i].token}` : '']]} c={kept[i] && kept[i].token === token ? ink.text : experts[e]} sw={kept[i] ? 2.2 : 1} />)}
          {away.map((q, i) => <Cells key={i} x={x + 28 + (capacity + i) * 25} y={y} w={22} rows={[[`T${q.token}`]]} c={ink.muted} text={ink.muted} dash="3 3" />)}
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'a place at the expert', shape: 'square', c: ink.neutral, hollow: true }, { name: 'turned away', line: true, dash: '4 3', c: ink.muted }]} />
    <FlowControls>
      <FlowSlider name="Places per expert" value={capacity} min={1} max={5} step={1} onChange={setCapacity} />
      <FlowChoice label="Token" options={upTo(5)} value={token} onChange={setToken} />
      <Pick label={`Token ${token} asks for`} value={routes[token].join()} options={pairs} onChange={v => setRoutes(replace(routes, token, v.split(',').map(Number)))} />
      <button type="button" disabled={at === 0} onClick={() => move(-1)}>Earlier</button>
      <button type="button" disabled={at === 4} onClick={() => move(1)}>Later</button>
    </FlowControls>
    <FlowReadout><strong>{r.dropped.length}</strong> of 10 requests {r.dropped.length === 1 ? 'is' : 'are'} turned away. {r.fullyDropped.length ? <>{r.fullyDropped.length === 1 ? 'Token' : 'Tokens'} <strong>{list(r.fullyDropped)}</strong> {r.fullyDropped.length === 1 ? 'gets' : 'get'} no expert at all.</> : 'Every token reaches at least one expert.'}</FlowReadout>
  </FlowLab>;
}

export function LostRouteLab() {
  const [gate, setGate] = useState(0.5), [values, setValues] = useState([1, 3]), [lost, setLost] = useState(1);
  const gates = [gate, 1 - gate], left = 1 - lost, both = gates[0] * values[0] + gates[1] * values[1], kept = gates[left] * values[left], mass = gates[left], again = mass > 1e-9 ? values[left] : 0;
  return <FlowLab id="moe-lost-route" label="What does a token get when one of its two experts turns it away?">
    <Canvas label={`Both experts: ${num(both)}. One turned away, gate kept: ${num(kept)}. Gate rescaled: ${num(again)}`} max={420} height={128}>
      {E => { const X = v => 12 + (v + 4) / 8 * (E - 24); return <g>
        {[[both, 'both experts run', 'circle', ink.text], [kept, 'one lost, gate kept', 'diamond', ink.computed], [again, 'one lost, gate rescaled', 'square', ink.param]].map(([v, name, shape, c], i) => { const y = 25 + i * 38; return <g key={name}>
          <T x={0} y={y - 13} a="start" c={c}>{name}</T><T x={E} y={y - 13} a="end" c={c} b>{num(v)}</T><L plain c={ink.axis} sw={1} p={[[X(-4), y], [X(4), y]]} /><L plain c={ink.axis} sw={1} p={[[X(0), y - 5], [X(0), y + 5]]} /><Mark x={X(v)} y={y} shape={shape} c={c} size={4.6} /></g>; })}
        {[-4, -2, 0, 2, 4].map(v => <T key={v} x={X(v)} y={123} c={ink.muted}>{num(v)}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Turned away by" options={[[0, 'expert A'], [1, 'expert B']]} value={lost} onChange={setLost} />
      <FlowSlider name="Gate of expert A" value={gate} min={0} max={1} step={0.05} format={v => num(v, 2)} onChange={setGate} />
      {['A', 'B'].map((name, i) => <FlowSlider key={name} name={`Answer of expert ${name}`} value={values[i]} min={-4} max={4} step={0.5} onChange={v => setValues(replace(values, i, v))} />)}
    </FlowControls>
    <FlowReadout>Expert {left ? 'B' : 'A'} is left with gate {num(mass, 2)}. {mass > 1e-9 ? <>Dividing the gate by itself makes it 1, so the token receives that expert’s whole answer, <strong>{num(again)}</strong>.</> : 'A gate of 0 cannot be rescaled, so the token receives 0 from this layer.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function BalanceLab() {
  const [scores, setScores] = useState([[0.6, 0.3, 0.1], [0.5, 0.4, 0.1], [0.2, 0.7, 0.1], [0.1, 0.2, 0.7]].map(r => r.map(Math.log))), [token, setToken] = useState(0), [expert, setExpert] = useState(0), [k, setK] = useState(1);
  const b = balance(scores, k);
  return <FlowLab id="moe-balance" label="What goes into the balance loss?">
    <Canvas label={`Four tokens by three experts. Work fractions ${b.fractions.map(v => num(v)).join(', ')}; mean shares ${b.mean.map(v => num(v)).join(', ')}; balance loss ${num(b.value, 4)}`} height={152}>
      {E => { const x = (E - 214) / 2; return <g>
        {[0, 1, 2].map(e => <T key={e} x={x + 89 + e * 50} y={12} c={experts[e]}>E{e}</T>)}
        {b.probabilities.map((row, t) => { const on = top(scores[t], k); return <g key={t}><T x={x} y={32 + t * 20} a="start" c={t === token ? ink.text : ink.input} b={t === token}>token {t}</T>
          {row.map((p, e) => <Cells key={e} x={x + 65 + e * 50} y={19 + t * 20} w={48} rows={[[p.toFixed(3)]]} c={on.includes(e) ? experts[e] : ink.axis} text={on.includes(e) ? ink.text : ink.muted} sw={on.includes(e) ? 2.6 : 1} />)}</g>; })}
        <T x={x} y={120} a="start" c={ink.text}>work q</T><T x={x} y={142} a="start" c={ink.computed}>mean P</T>
        {[0, 1, 2].map(e => <g key={e}><Cells x={x + 65 + e * 50} y={107} w={48} rows={[[b.fractions[e].toFixed(3)]]} c={ink.text} /><Cells x={x + 65 + e * 50} y={129} w={48} rows={[[b.mean[e].toFixed(3)]]} /></g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Token" options={upTo(4)} value={token} onChange={setToken} />
      <FlowChoice label="Expert" options={upTo(3)} value={expert} onChange={setExpert} />
      <FlowSlider name={`Token ${token}’s score for expert ${expert}`} value={scores[token][expert]} min={-4} max={4} step={0.05} format={v => num(v, 2)} onChange={v => setScores(replace(scores, token, replace(scores[token], expert, v)))} />
      <FlowChoice label="Experts per token, k" options={[[1, '1'], [2, '2']]} value={k} onChange={setK} />
    </FlowControls>
    <FlowReadout>Balance loss: 3 × ({b.fractions.map((q, e) => `${e ? ' + ' : ''}${num(q)} × ${num(b.mean[e])}`).join('')}) = <strong>{num(b.value, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ScaleLab() {
  const [shift, setShift] = useState(1);
  const p = [0.6, 0.3, 0.1], scores = p.map(v => Math.log(v) + shift);
  return <FlowLab id="moe-scale" label="What changes when every score moves by the same amount?">
    <Canvas label={`Three scores moved by ${num(shift, 1)}; their log-sum is ${num(shift, 1)} and their shares stay 0.6, 0.3 and 0.1`} max={420} height={92}>
      {E => { const X = v => 10 + (v + 7) / 11.5 * (E - 20); return <g>
        <L plain c={ink.axis} p={[[X(-7), 34], [X(4.5), 34]]} />{[-6, -4, -2, 0, 2, 4].map(v => <g key={v}><L plain c={ink.axis} p={[[X(v), 30], [X(v), 38]]} /><T x={X(v)} y={52} c={ink.muted}>{num(v)}</T></g>)}
        {Math.abs(shift) > 0.3 && <L plain c={ink.param} sw={2.4} p={[[X(0), 14], [X(shift), 14]]} />}
        {scores.map((s, e) => <Mark key={e} x={X(s)} y={34} c={experts[e]} size={4.2} shape={shapes[e]} />)}<Mark x={X(shift)} y={14} shape="diamond" c={ink.param} size={4.2} />
        {p.map((v, e) => <g key={e}><R x={10 + (E - 20) * [0, 0.6, 0.9][e]} y={64} w={(E - 20) * v} h={22} r={0} c={experts[e]} fill={experts[e]} o={0.2} /><T x={10 + (E - 20) * [0.3, 0.75, 0.95][e]} y={79} c={ink.text}>{v}</T></g>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Added to every score" value={shift} min={-4} max={4} step={0.5} format={v => num(v, 1)} onChange={setShift} /></FlowControls>
    <Key items={[{ name: 'log of the summed exponentials', shape: 'diamond', c: ink.param }, ...[0, 1, 2].map(e => ({ name: `score of expert ${e}: ${num(scores[e], 2)}`, shape: shapes[e], c: experts[e] }))]} />
    <FlowReadout>The z-loss of this token is ({num(shift, 1)})² = <strong>{num(shift * shift, 2)}</strong>. The shares in the bar stay 0.6, 0.3 and 0.1.</FlowReadout>
  </FlowLab>;
}

const upper = z => { // upper tail of a standard normal (Abramowitz and Stegun 26.2.17)
  const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const tail = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? tail : 1 - tail;
};
export function NoiseLab() {
  const [clean, setClean] = useState(0), [sigma, setSigma] = useState(0.5);
  const chance = upper((0.5 - clean) / sigma);
  return <FlowLab id="moe-noise" label="How likely is this expert to be chosen after noise is added?">
    <Canvas label={`Noisy scores spread around ${num(clean)} with scale ${num(sigma)}; ${num(chance * 100, 1)} percent lie above the threshold 0.5`} max={420} height={132}>
      {E => { const X = v => 6 + (v + 4) / 8 * (E - 12), f = v => 100 - 72 * Math.exp(-(((v - clean) / sigma) ** 2) / 2), xs = Array.from({ length: 161 }, (_, i) => -4 + i / 20), right = [0.5, ...xs.filter(v => v > 0.5)]; return <g>
        <L plain close c="none" fill={ink.computed} o={0.5} p={[[X(0.5), 100], ...right.map(v => [X(v), f(v)]), [X(4), 100]]} />
        <L plain c={ink.computed} sw={2} p={xs.map(v => [X(v), f(v)])} /><L plain c={ink.text} dash="4 3" p={[[X(0.5), 17], [X(0.5), 100]]} /><T x={X(0.5)} y={12} c={ink.text}>threshold 0.5</T>
        <L plain c={ink.axis} p={[[X(-4), 100], [X(4), 100]]} />{[-4, -2, 0, 2, 4].map(v => <T key={v} x={Math.max(8, Math.min(E - 8, X(v)))} y={114} c={ink.muted}>{num(v)}</T>)}
        <T x={E / 2} y={129} c={ink.neutral}>noisy score</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Score before noise, h" value={clean} min={-2} max={2} step={0.05} format={v => num(v, 2)} onChange={setClean} />
      <FlowSlider name="Noise scale, σ" value={sigma} min={0.1} max={2} step={0.05} format={v => num(v, 2)} onChange={setSigma} />
    </FlowControls>
    <FlowReadout>This expert is chosen with probability <strong>{num(chance, 4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function BudgetLab() {
  const [s, set] = useState({ d: 48, m: 80, n: 10, k: 2, shared: 0 });
  const c = costs(s), change = key => value => set({ ...s, [key]: value });
  return <FlowLab id="moe-budget" label="Which numbers change storage, and which change work?">
    <BankDrawing {...s} dMax={128} mMax={256} />
    <Key items={[{ name: 'run for one token', shape: 'square', c: ink.param }, { name: 'stored only', shape: 'square', hollow: true, c: ink.axis }]} />
    <FlowControls>
      <FlowSlider name="Feature width, d" value={s.d} min={16} max={128} step={16} onChange={change('d')} />
      <FlowSlider name="Hidden width, m" value={s.m} min={16} max={256} step={16} onChange={change('m')} />
      <FlowSlider name="Stored experts, E" value={s.n} min={4} max={24} step={1} onChange={change('n')} />
      <FlowSlider name="Experts run, k" value={s.k} min={1} max={4} step={1} onChange={change('k')} />
      <FlowSlider name="Shared experts" value={s.shared} min={0} max={4} step={1} onChange={change('shared')} />
    </FlowControls>
    <FlowReadout>Stored expert weights: <strong>{whole(c.stored)}</strong>. Expert multiply-adds per token: <strong>{whole(c.active)}</strong>. The router adds {whole(c.router)} of each.</FlowReadout>
  </FlowLab>;
}

export function TrafficLab() {
  const [s, set] = useState({ tokens: 24, k: 2, d: 48, bytes: 4, remote: 1 });
  const change = key => value => set({ ...s, [key]: value }), routes = s.tokens * s.k, away = routes * s.remote;
  return <FlowLab id="moe-traffic" label="How many bytes cross between devices?">
    <Canvas label={`${away} of ${routes} routes go to another device and come back`} max={420} height={104}>
      {E => { const X = v => 1 + v / 256 * (E - 2), mid = X(routes - away); return <g>
        <T x={0} y={12} a="start">routes: {routes}</T><T x={E} y={12} a="end" c={ink.computed}>leave: {away}</T>
        <R x={1} y={18} w={mid - 1} h={14} r={0} c={ink.muted} fill={ink.muted} o={0.4} sw={1} /><R x={mid} y={18} w={X(routes) - mid} h={14} r={0} c={ink.computed} fill={ink.computed} o={0.65} sw={1} />
        {[['inputs sent', 50, ink.input], ['answers back', 82, ink.computed]].map(([name, y, c]) => <g key={name}><T x={0} y={y} a="start" c={c}>{name}</T><R x={1} y={y + 5} w={X(away) - 1} h={8} r={0} c={c} fill={c} o={0.5} sw={1} /></g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Tokens, T" value={s.tokens} min={8} max={64} step={8} onChange={change('tokens')} />
      <FlowSlider name="Experts per token, k" value={s.k} min={1} max={4} step={1} onChange={change('k')} />
      <FlowSlider name="Feature width, d" value={s.d} min={16} max={128} step={16} onChange={change('d')} />
      <FlowSlider name="Share of routes that leave" value={s.remote} min={0} max={1} step={0.25} onChange={change('remote')} />
      <FlowChoice label="Bytes per number" options={[1, 2, 4].map(v => [v, String(v)])} value={s.bytes} onChange={change('bytes')} />
    </FlowControls>
    <FlowReadout>2 × {away} × {s.d} × {s.bytes} = <strong>{whole(2 * away * s.d * s.bytes)} bytes</strong> cross in one forward pass.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

const wishes = [[0.7, 0.2, 0.1], [0.6, 0.3, 0.1], [0.2, 0.2, 0.6], [0.1, 0.8, 0.1]];
export function ChoiceLab() {
  const [k, setK] = useState(1), [places, setPlaces] = useState(1);
  const r = choice(wishes, k, places), none = wishes.map((_, t) => t).filter(t => !r.expert.some(col => col.includes(t)));
  return <FlowLab id="moe-choice" label="What if experts choose tokens?">
    <Canvas label={`The same scores twice. Tokens choose ${k} per row; experts choose ${places} per column`} height={116}>
      {E => { const x = (E - 236) / 2; return ['tokens choose', 'experts choose'].map((name, i) => { const c = x + i * 124; return <g key={name}>
        <T x={c + 16} y={12} a="start" b c={ink.text}>{name}</T>{[0, 1, 2].map(e => <T key={e} x={c + 31 + e * 32} y={28} c={experts[e]}>E{e}</T>)}
        {wishes.map((row, t) => <g key={t}><T x={c} y={46 + t * 20} a="start" c={ink.input}>{t}</T>{row.map((v, e) => { const on = i ? r.expert[e].includes(t) : r.token[t].includes(e); return <Cells key={e} x={c + 16 + e * 32} y={33 + t * 20} w={30} rows={[[String(v)]]} c={on ? experts[e] : ink.axis} text={on ? ink.text : ink.muted} sw={on ? 2.8 : 1} />; })}</g>)}
      </g>; }); }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Experts chosen by each token" value={k} min={1} max={3} step={1} onChange={setK} />
      <FlowSlider name="Tokens chosen by each expert" value={places} min={1} max={4} step={1} onChange={setPlaces} />
    </FlowControls>
    <FlowReadout>When tokens choose, experts 0, 1 and 2 receive {list([0, 1, 2].map(e => r.token.filter(row => row.includes(e)).length))} tokens. When experts choose, each receives {places}; {none.length ? <>{none.length === 1 ? 'token' : 'tokens'} <strong>{list(none)}</strong> {none.length === 1 ? 'gets' : 'get'} no expert.</> : 'every token gets at least one expert.'}</FlowReadout>
  </FlowLab>;
}

export function BiasLab() {
  const s = [0.8, 0.7, 0.6, 0.1], [target, setTarget] = useState(2), [bias, setBias] = useState([0, 0, 0.3, 0]);
  const r = biasedSelection(s, bias), total = r.selected.reduce((a, e) => a + s[e], 0);
  return <FlowLab id="moe-bias" label="Does a bias that changes the choice also change the gates?">
    <Canvas label={`Scores 0.8, 0.7, 0.6, 0.1 with biases ${bias.map(v => num(v, 2)).join(', ')}; experts ${r.selected.join(' and ')} run`} height={124}>
      {E => { const x = (E - 236) / 2, u = 80, z = x + 48; return <g>
        <T x={x + 48} y={12} a="start">score</T><T x={x + 192} y={12} a="end" c={ink.text}>total</T><T x={x + 236} y={12} a="end" c={ink.computed}>gate</T>
        {s.map((v, e) => { const y = 20 + e * 26, b = bias[e], on = r.selected.includes(e); return <g key={e}>
          <T x={x} y={y + 13} a="start" c={e === target ? ink.text : experts[e]} b={e === target}>E{e}</T>
          <R x={z} y={y + 1} w={v * u} h={12} r={0} c={on ? experts[e] : ink.axis} fill={on ? experts[e] : ink.fill} o={0.6} />
          {Math.abs(b) > 0.001 && <L c={ink.param} sw={3} p={[[z + v * u, y + 17], [z + (v + b) * u, y + 17]]} plain />}
          <T x={x + 192} y={y + 13} a="end" c={on ? ink.text : ink.muted} b={on}>{num(v + b, 2)}</T><T x={x + 236} y={y + 13} a="end" c={on ? ink.computed : ink.muted}>{on ? r.weights[e].toFixed(3) : '—'}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'bias added to the score', line: true, c: ink.param }]} />
    <FlowControls>
      <FlowChoice label="Expert" options={upTo(4)} value={target} onChange={setTarget} />
      <FlowSlider name={`Bias of expert ${target}`} value={bias[target]} min={-0.5} max={0.5} step={0.05} format={v => num(v, 2)} onChange={v => setBias(replace(bias, target, v))} />
    </FlowControls>
    <FlowReadout>The two largest totals choose experts <strong>{list(r.selected)}</strong>. Their gates use the scores without the biases: {r.selected.map(e => `${s[e]} ÷ ${num(total, 2)}`).join(' and ')}.</FlowReadout>
  </FlowLab>;
}
