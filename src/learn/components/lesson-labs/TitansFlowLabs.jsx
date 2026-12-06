import { useLayoutEffect, useRef, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { scalar as f, projectionCase, outerScalar, nonlinearCase, titansStudy } from '../../data/titans-reading-flow-models.js';
import { linearMemoryWrite, associativeMemoryTrace, gatedMemorySequence, chunkMemoryTrace, neuralOuterRate } from '../../data/titans-memory-models.js';
import { Drawing, T, Box, Cell, Grid, Wire, Route, Line, Op, ink, num, vec, sub, UpdateLedger } from './TitansDrawings.jsx';

/* Labs of the Titans lesson. Each lab owns its state; no control changes another lab's drawing. */

export function TitansFlowProvider({ children }) { return <div className="lesson-flow titans-flow">{children}</div>; }

const dot = (a, b) => a.reduce((s, value, i) => s + value * b[i], 0);
const fit = value => num(value, Math.abs(value) >= 100 ? 1 : 3);
const sci = value => (value !== 0 && Math.abs(value) < .001 ? value.toExponential(2).replace('e-', 'e−').replace(/^-/, '−') : num(value, 4));
export const Slider = ({ format = v => num(v, 3), ...props }) => <FlowSlider format={format} {...props} />;
export function Pick({ label, value, options, onChange }) {
  return <label className="titans-pick"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
}
export const Button = ({ children, ...props }) => <button type="button" {...props}>{children}</button>;

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headings, rows }) {
  const ref = useRef(null), [cards, setCards] = useState(false), [width, setWidth] = useState(0);
  useLayoutEffect(() => { const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0)); observer.observe(ref.current); return () => observer.disconnect(); }, []);
  useLayoutEffect(() => { setCards(false); }, [width, rows]);
  useLayoutEffect(() => { const table = ref.current.querySelector('table'); if (!cards && table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true); }, [cards, width, rows]);
  return <div ref={ref} className="titans-table">{cards
    ? <><p className="titans-caption">{caption}</p><ul>{rows.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt className={typeof headings[j] === 'string' && /[?:]$/.test(headings[j]) ? 'titans-no-colon' : undefined}>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
    : <table><caption>{caption}</caption><thead><tr>{headings.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table>}</div>;
}

/* ------------------------------------------------------------------ §2 first write */

function WriteCircuit({ target, rate }) {
  const key = [1, 0], weight = [0, 0], read = dot(key, weight), r = read - target, g = key.map(k => r * k), after = weight.map((w, i) => w - rate * g[i]), cx = [105, 315];
  return <Drawing title={`Read and write for key (1, 0): read 0, residual ${num(r)}, gradient ${vec(g)}, new weights ${vec(after)}`} height={476}>
    {cx.map((x, i) => <g key={x}>
      <T x={x} y={16} anchor="middle" role="muted">coordinate {i + 1}</T>
      <Cell x={x - 76} y={28} w={60} h={28} role="data" text={`k${sub(i + 1)} = ${key[i]}`} textRole="data" />
      <Cell x={x + 16} y={28} w={60} h={28} role="parameter" text={`w${sub(i + 1)} = 0`} textRole="parameter" />
      <Wire x1={x - 46} y1={57} x2={x - 9} y2={72} role="data" /><Wire x1={x + 46} y1={57} x2={x + 9} y2={72} role="parameter" />
      <Op x={x} y={80} w={24} h={22} label="×" />
      <Line points={[[x, 92], [x, 102]]} />
      <T x={x} y={118} anchor="middle" role="computed">k{sub(i + 1)}w{sub(i + 1)} = 0</T>
      <Route points={[[i ? x - 10 : x + 10, 124], i ? [222, 144] : [198, 144]]} role="computed" />
      <Op x={x} y={310} w={64} label={`× k${sub(i + 1)}`} />
      <Wire x1={x} y1={324} x2={x} y2={334} role="gradient" />
      <T x={x} y={350} anchor="middle" role="gradient">g{sub(i + 1)} = r·k{sub(i + 1)} = {num(g[i])}</T>
      <Wire x1={x} y1={356} x2={x} y2={405} role="gradient" />
      <Op x={x} y={420} w={84} label="w − θg" role="parameter" />
      <Wire x1={x} y1={434} x2={x} y2={446} role="parameter" />
      <T x={x} y={464} anchor="middle" role="parameter" bold>w{sub(i + 1)}′ = {num(after[i])}</T>
    </g>)}
    <Op x={210} y={152} w={24} h={22} label="+" />
    <Wire x1={210} y1={163} x2={210} y2={176} role="computed" />
    <T x={210} y={192} anchor="middle" role="computed">M(k) = 0</T>
    <Cell x={300} y={178} w={80} h={28} role="data" text={`v = ${num(target)}`} textRole="data" />
    <Wire x1={210} y1={198} x2={210} y2={218} role="computed" /><Wire x1={300} y1={198} x2={221} y2={226} role="data" />
    <Op x={210} y={230} w={24} h={22} label="−" />
    <Line points={[[210, 241], [210, 248]]} />
    <T x={210} y={264} anchor="middle" role="gradient">r = M(k) − v = {num(r)}</T>
    <Route points={[[134, 258], [105, 258], [105, 296]]} role="gradient" /><Route points={[[286, 258], [315, 258], [315, 296]]} role="gradient" />
    <Cell x={170} y={366} w={80} h={28} role="parameter" text={`θ = ${num(rate)}`} textRole="parameter" />
    <Wire x1={170} y1={386} x2={148} y2={408} role="parameter" /><Wire x1={250} y1={386} x2={272} y2={408} role="parameter" />
  </Drawing>;
}
export function FirstWriteLab() {
  const [target, setTarget] = useState(2), [rate, setRate] = useState(.5), after = rate * target;
  return <FlowLab id="titans-first-write" label="How do two weights store an association?">
    <WriteCircuit target={target} rate={rate} />
    <FlowControls>
      <Slider name="Target v" value={target} min={-5} max={5} step={.5} onChange={setTarget} />
      <Slider name="Write rate θ" value={rate} min={0} max={.5} step={.05} onChange={setRate} />
      <Button onClick={() => { setTarget(2); setRate(.5); }}>Reset</Button>
    </FlowControls>
    <FlowReadout>After the write, the query (1, 0) returns <strong>{num(after)}</strong> instead of 0; the target is {num(target)}, so the remaining residual is {num(after - target)}. The second weight stays <strong>0</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §2 interference */

function KeyQueryDrawing({ k, q }) {
  const ox = 115, oy = 125, s = 45, tip = v => [ox + v[0] * s, oy - v[1] * s];
  const zero = v => v[0] === 0 && v[1] === 0, same = k[0] === q[0] && k[1] === q[1];
  const label = (v, side, text) => { const [x, y] = tip(v), len = Math.hypot(...v), d = [v[0] / len, -v[1] / len], n = [-d[1], d[0]], half = text.length * 4.6 + 2; return [Math.min(226 - half, Math.max(half, x + d[0] * 14 + n[0] * side * 15)), Math.min(244, Math.max(16, y + d[1] * 14 + n[1] * side * 15 + 5))]; };
  const zeroAt = other => { const o = zero(other) ? [1, 1] : [other[0], -other[1]]; const c = [[-1, -1], [1, -1], [-1, 1], [1, 1]].sort((a, b) => (a[0] * o[0] + a[1] * o[1]) - (b[0] * o[0] + b[1] * o[1]))[0]; return [ox + c[0] * 34, oy + c[1] * 22 + 5]; };
  const mark = (v, text, side, dashed) => { const [lx, ly] = label(v, side, text), [x, y] = tip(v); return <g><Wire x1={ox} y1={oy} x2={x} y2={y} role="data" dashed={dashed} width={dashed ? 1.8 : 2.6} />{text && <T x={lx} y={ly} anchor="middle" role="data">{text}</T>}</g>; };
  return <g>
    <Line points={[[ox - 2.2 * s, oy], [ox + 2.2 * s, oy]]} role="muted" width={1} /><Line points={[[ox, oy - 2.2 * s], [ox, oy + 2.2 * s]]} role="muted" width={1} />
    {[-2, -1, 1, 2].map(t => <g key={t}><Line points={[[ox + t * s, oy - 3], [ox + t * s, oy + 3]]} role="muted" width={1} /><Line points={[[ox - 3, oy - t * s], [ox + 3, oy - t * s]]} role="muted" width={1} /></g>)}
    {zero(k) && zero(q) ? <><circle cx={ox} cy={oy} r={5} fill={ink.paper} stroke={ink.data} strokeWidth="2" /><T x={ox - 40} y={oy - 14} anchor="middle" role="data">k = q = 0</T></>
      : same ? mark(k, '', 1, false)
        : <>{zero(k) ? <><circle cx={ox} cy={oy} r={5} fill={ink.paper} stroke={ink.data} strokeWidth="2" /><T x={zeroAt(q)[0]} y={zeroAt(q)[1]} anchor="middle" role="data">k = 0</T></> : mark(k, 'k', 1, false)}
          {zero(q) ? <><rect x={ox - 4} y={oy - 4} width={8} height={8} fill={ink.paper} stroke={ink.data} strokeWidth="2" /><T x={zeroAt(k)[0]} y={zeroAt(k)[1]} anchor="middle" role="data">q = 0</T></> : mark(q, 'q', -1, true)}</>}
    <T x={250} y={60} role="data">key k = {vec(k)}</T>
    <T x={250} y={88} role="data">query q = {vec(q)}</T>
    <T x={250} y={124} role="computed" bold>k·q = {num(dot(k, q))}</T>
    {same ? <T x={250} y={160} role="muted">k and q coincide</T> : <><T x={250} y={160} role="muted">solid arrow: k</T><T x={250} y={184} role="muted">dashed arrow: q</T></>}
  </g>;
}
function ReadChangeDrawing({ weight, k, v, q, rate }) {
  const r = dot(weight, k) - v, g = k.map(x => r * x), after = weight.map((w, i) => w - rate * g[i]), before = dot(weight, q), now = dot(after, q);
  return <g transform="translate(0 256)">
    <T x={10} y={16} role="muted">before the second write</T>
    <Grid x={10} y={24} rows={[weight]} w={64} role="parameter" textRole="parameter" />
    <Wire x1={140} y1={38} x2={168} y2={38} /><T x={176} y={44} role="computed">M(q) = {num(before)}</T>
    <T x={10} y={84} role="gradient">r = M(k) − v = {num(dot(weight, k))} − {num(v)} = {num(r)}</T>
    <T x={10} y={108} role="gradient">g = r k = {vec(g)}</T>
    <T x={10} y={138} role="muted">after: w′ = w − {num(rate)} g</T>
    <Grid x={10} y={146} rows={[after]} w={64} role="parameter" textRole="parameter" />
    <Wire x1={140} y1={160} x2={168} y2={160} /><T x={176} y={166} role="computed">M(q) = {num(now)}</T>
    <T x={10} y={212} role="computed" bold>change in M(q) = {num(now - before)}</T>
  </g>;
}
export function InterferenceLab() {
  const start = { k: [0, 1], v: 4, q: [1, 0] }, [state, setState] = useState(start), set = patch => setState(old => ({ ...old, ...patch }));
  const weight = [1, 0], rate = .5, { k, v, q } = state, r = dot(weight, k) - v, change = -rate * r * dot(k, q);
  const coordinate = (name, vector, j) => <Slider key={`${name}${j}`} name={`${name === 'k' ? 'Key' : 'Query'} ${name}${sub(j + 1)}`} value={vector[j]} min={-2} max={2} step={1} onChange={value => set({ [name]: vector.map((x, i) => (i === j ? value : x)) })} />;
  return <FlowLab id="titans-interference" label="Which old answer does a second write disturb?">
    <Drawing title={`Key ${vec(k)} and query ${vec(q)} with overlap ${num(dot(k, q))}; after the second write the read at the query changes by ${num(change)}`} height={482}>
      <KeyQueryDrawing k={k} q={q} />
      <ReadChangeDrawing weight={weight} k={k} v={v} q={q} rate={rate} />
    </Drawing>
    <FlowControls>
      {coordinate('k', k, 0)}{coordinate('k', k, 1)}
      <Slider name="Second target v" value={v} min={-5} max={5} step={.5} onChange={value => set({ v: value })} />
      {coordinate('q', q, 0)}{coordinate('q', q, 1)}
      <Button onClick={() => setState(start)}>Reset</Button>
    </FlowControls>
    <FlowReadout>Overlap k·q = <strong>{num(dot(k, q))}</strong>, residual {num(r)}: the read at q changes by −θ r (k·q) = <strong>{num(change)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §3 update history */

export function UpdateHistoryLab() {
  const start = { target: 4, retention: 0, decay: 0, events: [0], next: 1 }, [c, setC] = useState(start), set = patch => setC(old => ({ ...old, ...patch }));
  const settings = { rate: .5, retention: c.retention, decay: c.decay }, cards = [{ key: [1, 0], value: 2 }, { key: [0, 1], value: c.target }];
  const trace = associativeMemoryTrace(cards, c.events, [1, 0], settings), card = cards[c.next], preview = linearMemoryWrite(trace.weight, trace.momentum, card.key, [card.value], settings);
  return <FlowLab id="titans-update-history" label="What survives from the previous write?">
    <UpdateLedger weight={trace.weight[0]} momentum={trace.momentum[0]} gradient={preview.gradient[0]} rate={.5} retention={c.retention} decay={c.decay} title={`Next write of association ${c.next + 1}: retained momentum, fresh step and shrinkage for each weight`} />
    <FlowControls>
      <Slider name="Momentum retention η" value={c.retention} min={0} max={.8} step={.05} onChange={retention => set({ retention })} />
      <Slider name="Weight decay α" value={c.decay} min={0} max={1} step={.05} onChange={decay => set({ decay })} />
      <Slider name="Association 2 target" value={c.target} min={-5} max={5} step={.5} onChange={target => set({ target })} />
      <FlowChoice label="Next write" value={c.next} onChange={next => set({ next })} options={[[0, '1: (1, 0) → 2'], [1, `2: (0, 1) → ${num(c.target)}`]]} />
      <Button disabled={c.events.length >= 12} onClick={() => set({ events: [...c.events, c.next] })}>Write</Button>
      <Button disabled={c.events.length === 0} onClick={() => set({ events: c.events.slice(0, -1) })}>Undo</Button>
      <Button onClick={() => setC(start)}>Reset</Button>
    </FlowControls>
    <FlowReadout>{c.events.length} {c.events.length === 1 ? 'write' : 'writes'} so far; writing association {c.next + 1} next gives w′ = <strong>{vec(preview.weight[0])}</strong>, S′ = {vec(preview.momentum[0])}.</FlowReadout>
    {c.events.length > 0 && <Table caption="Every write so far, replayed from zero with the current η and α" headings={['Write', 'Association', 'Residual', 'Gradient', 'w after', 'S after']} rows={trace.records.map((r, i) => [String(i + 1), String(r.cardIndex + 1), num(r.residual[0]), vec(r.gradient[0]), vec(r.weight[0]), vec(r.momentum[0])])} />}
  </FlowLab>;
}

/* ------------------------------------------------------------------ §3 stability */

export function StabilityLab() {
  const [rate, setRate] = useState(.5), [steps, setSteps] = useState(6), factor = 1 - rate, values = Array.from({ length: steps + 1 }, (_, i) => factor ** i);
  const largest = Math.max(...values.map(Math.abs)), extent = [1, 1.5, 2, 3, 5, 8, 12].find(e => e >= largest - 1e-9) ?? 12;
  const x = i => 60 + i * 55, y = value => 140 - value / extent * 108;
  return <FlowLab id="titans-stability" label="When does a repeated write diverge?">
    <Drawing title={`Residuals for rate ${num(rate)}: factor ${num(factor)} per step`} height={280}>
      <Line points={[[60, 140], [410, 140]]} role="muted" width={1} /><Line points={[[60, 28], [60, 252]]} role="muted" width={1} />
      {[extent, extent / 2, 0, -extent / 2, -extent].map(n => <g key={n}><Line points={[[56, y(n)], [60, y(n)]]} role="muted" width={1} /><T x={52} y={y(n) + 5} anchor="end" role="muted">{num(n)}</T></g>)}
      <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} stroke={ink.computed} strokeWidth="2" fill="none" />
      {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={4.5} fill={ink.computed} />)}
      <T x={60} y={272} role="muted">steps 0 to {steps}; axis fits the largest |r|: ±{num(extent)}</T>
    </Drawing>
    <FlowControls>
      <Slider name="Write rate θ (key length 1)" value={rate} min={0} max={2.5} step={.05} onChange={setRate} />
      <Slider name="Steps shown" value={steps} min={1} max={6} step={1} onChange={setSteps} />
    </FlowControls>
    <FlowReadout>Factor 1 − θ = <strong>{num(factor)}</strong>. Residuals: {values.map((v, i) => `r${sub(i)} = ${num(v)}`).join(', ')}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §4 nonlinear write */

function NonlinearBackwardDrawing({ model }) {
  const { initial: r0, write, read, parameters: p } = model, [gW1, gb1, gW2, gb2] = write.gradient, [nW1, nb1, nW2, nb2] = write.parameters;
  const derivative = r0.pre.map(z => { const s = 1 / (1 + Math.exp(-z)); return s * (1 + z * (1 - s)); });
  return <Drawing title={`Backward pass with residual ${num(write.residual)}: gradients for every parameter and the arrays after the write`} height={458}>
    <T x={10} y={22} role="gradient">r = M(k) − v = {num(write.residual)}</T>
    <T x={10} y={50} role="gradient">∂W₂ = r hᵀ</T><T x={300} y={50} role="gradient">∂b₂ = r</T>
    <Grid x={10} y={58} rows={gW2} w={56} role="gradient" textRole="gradient" />
    <Grid x={300} y={58} rows={[gb2]} w={56} role="gradient" textRole="gradient" />
    <T x={10} y={116} role="gradient">∂h = W₂ᵀ r</T><T x={150} y={116}>SiLU′(z)</T><T x={290} y={116} role="gradient">∂z = ∂b₁</T>
    <Grid x={10} y={124} rows={p[2][0].map(w => [w * write.residual])} w={56} role="gradient" textRole="gradient" />
    <T x={110} y={171} anchor="middle">⊙</T>
    <Grid x={150} y={124} rows={derivative.map(d => [d])} w={56} role="computed" />
    <T x={250} y={171} anchor="middle">=</T>
    <Grid x={290} y={124} rows={gb1.map(g => [g])} w={56} role="gradient" textRole="gradient" />
    <T x={10} y={240} role="gradient">∂W₁ = ∂z kᵀ</T><T x={170} y={240} role="parameter">after the write</T>
    <Grid x={10} y={248} rows={gW1} w={56} role="gradient" textRole="gradient" />
    <Grid x={170} y={248} rows={nW1} w={56} role="parameter" textRole="parameter" /><T x={226} y={350} anchor="middle" role="parameter">W₁′</T>
    <Grid x={296} y={248} rows={nb1.map(b => [b])} w={56} role="parameter" textRole="parameter" /><T x={324} y={350} anchor="middle" role="parameter">b₁′</T>
    <T x={10} y={380} role="parameter">W₂′</T><T x={300} y={380} role="parameter">b₂′</T>
    <Grid x={10} y={388} rows={nW2} w={56} role="parameter" textRole="parameter" />
    <Grid x={300} y={388} rows={[nb2]} w={56} role="parameter" textRole="parameter" />
    <T x={10} y={446} role="computed" bold>read at k after the write: {num(read.output, 6)}</T>
  </Drawing>;
}
export function NonlinearLab() {
  const [target, setTarget] = useState(1), [rate, setRate] = useState(.1), model = nonlinearCase(target, rate);
  return <FlowLab id="titans-nonlinear" label="Which parameters does one nonlinear write change?">
    <NonlinearBackwardDrawing model={model} />
    <FlowControls>
      <Slider name="Target v" value={target} min={-2} max={2} step={.1} onChange={setTarget} />
      <Slider name="Write rate θ" value={rate} min={0} max={.25} step={.01} onChange={setRate} />
      <Button onClick={() => { setTarget(1); setRate(.1); }}>Reset</Button>
    </FlowControls>
    <FlowReadout>The read at (1, 1) moves from 0 to <strong>{f(model.read.output)}</strong>. The other query (1, −1) reads {f(model.otherBefore.output)} before and <strong>{f(model.otherAfter.output)}</strong> after the same write.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §5 projections */

function ProjectionDrawing({ index }) {
  const p = projectionCase(), b = p.branches[index], name = ['q', 'k', 'v'][index], normalize = index < 2;
  const products = b.rows.map((row, t) => row.map((value, c) => value * p.kernel[t][c]));
  return <Drawing title={`${name} branch: project the history, multiply each row by its tap, sum over time${normalize ? ', then divide by the length' : ''}`} height={normalize ? 392 : 340}>
    <T x={54} y={22} anchor="middle" role="data">X</T>
    <text x={176} y={36} textAnchor="middle" fill={ink.parameter}>W<tspan dy="5">{name}</tspan><tspan dy="-5">ᵀ</tspan></text>
    <Grid x={10} y={30} rows={p.history} w={44} role="data" textRole="data" />
    <T x={115} y={77} anchor="middle">×</T>
    <Grid x={132} y={44} rows={b.matrix[0].map((_, j) => b.matrix.map(row => row[j]))} w={44} role="parameter" textRole="parameter" />
    <T x={238} y={77} anchor="middle">=</T>
    <Grid x={256} y={30} rows={b.rows} w={44} role="computed" />
    <T x={352} y={77} role="computed">XWᵀ</T>
    <Wire x1={300} y1={116} x2={300} y2={148} />
    <T x={176} y={142} anchor="middle" role="parameter">kernel taps</T>
    <Grid x={132} y={150} rows={p.kernel} w={44} role="parameter" textRole="parameter" />
    <T x={238} y={197} anchor="middle">⊙</T>
    <Grid x={256} y={150} rows={products} w={44} role="computed" />
    <T x={352} y={197} role="computed">× taps</T>
    <Wire x1={300} y1={236} x2={300} y2={268} /><T x={290} y={258} anchor="end" role="muted">sum over time</T>
    <Grid x={256} y={270} rows={[b.convolved]} w={44} role="computed" />
    <T x={352} y={289} role="computed">filtered</T>
    {normalize ? <><Wire x1={300} y1={300} x2={300} y2={340} /><T x={290} y={326} anchor="end" role="muted">÷ length {num(b.norm)}</T>
      <Grid x={256} y={342} rows={[b.unit]} w={44} role="computed" /><T x={352} y={361} role="computed" bold>unit {name}</T></>
      : <T x={10} y={326} role="muted">values keep their length</T>}
  </Drawing>;
}
export function ProjectionLab() {
  const [index, setIndex] = useState(1), b = projectionCase().branches[index], name = ['q', 'k', 'v'][index];
  return <FlowLab id="titans-projection" label="Which features does each branch receive, and in what order?">
    <ProjectionDrawing index={index} />
    <FlowControls><FlowChoice label="Branch" value={index} onChange={setIndex} options={[[0, 'query q'], [1, 'key k'], [2, 'value v']]} /></FlowControls>
    <FlowReadout>The newest {name} row after filtering is <strong>{vec(b.convolved)}</strong>{index < 2 ? <>; dividing by its length {num(b.norm)} gives <strong>{vec(b.unit)}</strong>.</> : '; values are not normalized.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §5 gated block */

const gatedStart = () => ({ tokens: [[1, 0], [0, 1], [1, 1], [1, -1]], selected: 1, prefix: true, writes: true });
function GatedPositionDrawing({ record: r, position, prefix }) {
  const names = r.context.map((_, i) => (prefix && i === 0 ? 'prefix' : i === r.context.length - 1 ? 'current' : 'previous'));
  return <Drawing title={`Position ${position}: attention result ${vec(r.short)}, memory read ${vec(r.long)}, output ${vec(r.output)}`} height={362}>
    <T x={10} y={18} bold>position {position}: x = {vec(r.input)}</T>
    <T x={54} y={42} anchor="middle" role="muted">row</T><T x={150} y={42} anchor="middle" role="muted">score</T><T x={240} y={42} anchor="middle" role="muted">weight p</T>
    {r.context.map((row, i) => { const y = 50 + i * 28, role = names[i] === 'prefix' ? 'parameter' : 'data'; return <g key={i}>
      <Grid x={10} y={y} rows={[row]} w={44} role={role} textRole={role} />
      <Cell x={110} y={y} w={80} h={28} role="computed" text={num(r.scores[i])} />
      <Cell x={200} y={y} w={80} h={28} role="computed" text={num(r.attention[i])} />
      <T x={292} y={y + 20} role="muted">{names[i]}</T>
    </g>; })}
    <T x={10} y={160} role="computed">a = Σ pᵢ rowᵢ = {vec(r.short)}</T>
    <T x={10} y={190} role="parameter">memory W after this write</T>
    <Grid x={10} y={198} rows={r.weight.map(row => row.map(fit))} w={70} role="parameter" textRole="parameter" />
    <T x={166} y={232} anchor="middle">×</T>
    <Grid x={182} y={198} rows={r.input.map(v => [v])} role="data" textRole="data" />
    <T x={250} y={232} anchor="middle">=</T>
    <Grid x={266} y={198} rows={r.long.map(v => [fit(v)])} w={70} role="computed" />
    <T x={344} y={232} role="computed">m</T>
    <T x={65} y={280} anchor="middle" role="computed">a</T><T x={175} y={280} anchor="middle" role="computed">tanh(m)</T><T x={285} y={280} anchor="middle" role="computed" bold>y</T>
    <Grid x={30} y={290} rows={r.short.map(v => [v])} w={70} role="computed" />
    <T x={120} y={324} anchor="middle">⊙</T>
    <Grid x={140} y={290} rows={r.gate.map(v => [v])} w={70} role="computed" />
    <T x={230} y={324} anchor="middle">=</T>
    <Grid x={250} y={290} rows={r.output.map(v => [v])} w={70} role="computed" />
  </Drawing>;
}
export function GatedPositionLab() {
  const [c, setC] = useState(gatedStart), set = patch => setC(old => ({ ...old, ...patch }));
  const run = gatedMemorySequence(c.tokens, { prefix: c.prefix, rate: c.writes ? .5 : 0 }), record = run.records[c.selected];
  const edit = (j, value) => set({ tokens: c.tokens.map((token, i) => (i === c.selected ? token.map((x, k) => (k === j ? value : x)) : token)) });
  return <FlowLab id="titans-gated-position" label="How do attention and memory meet at one output?">
    <GatedPositionDrawing record={record} position={c.selected + 1} prefix={c.prefix} />
    <FlowControls>
      <FlowChoice label="Position" value={c.selected} onChange={selected => set({ selected })} options={c.tokens.map((_, i) => [i, String(i + 1)])} />
      {[0, 1].map(j => <Slider key={j} name={`x${sub(j + 1)} at position ${c.selected + 1}`} value={c.tokens[c.selected][j]} min={-2} max={2} step={1} onChange={value => edit(j, value)} />)}
      <FlowChoice label="Prefix p" value={c.prefix} onChange={prefix => set({ prefix })} options={[[true, 'present'], [false, 'absent']]} />
      <FlowChoice label="Memory writes" value={c.writes} onChange={writes => set({ writes })} options={[[true, 'rate 0.5'], [false, 'rate 0']]} />
      <Button onClick={() => setC(gatedStart())}>Reset</Button>
    </FlowControls>
    <FlowReadout>Outputs at positions 1–4: {run.outputs.map(o => vec(o)).join('; ')}.</FlowReadout>
  </FlowLab>;
}

function ContinuationDrawing({ n, split, carry, matches }) {
  const x = i => 20 + i * 46;
  return <Drawing title={`Boundary after position ${split}; ${carry ? 'carried state' : 'fresh state'}; ${matches.filter(Boolean).length} of ${n} outputs match the whole call`} height={250}>
    <T x={20} y={16} role="muted">positions; boundary after {split}</T>
    {Array.from({ length: n }, (_, i) => <g key={i}>
      <Cell x={x(i)} y={24} w={46} h={28} role="data" text={String(i + 1)} textRole="data" />
      {matches[i] ? <circle cx={x(i) + 23} cy={78} r={8} fill={ink.computed} /> : <circle cx={x(i) + 23} cy={78} r={8} fill={ink.paper} stroke={ink.gradient} strokeWidth="2.5" />}
    </g>)}
    <Line points={[[x(split), 18], [x(split), 94]]} role="gradient" dash="4 3" width={2.5} />
    <T x={20} y={118} role="muted">filled: same as one whole call; ring: differs</T>
    <T x={20} y={146}>state at the boundary</T>
    {[['W', 'parameter'], ['S', 'computed'], ['rows', 'data']].map(([name, role], i) => <Cell key={name} x={20 + i * 130} y={154} w={120} h={32} role={carry ? role : 'muted'} dash={carry ? undefined : '4 4'} textRole={carry ? role : 'muted'} text={carry ? `${name} carried` : name === 'rows' ? 'no rows' : `${name} = 0`} />)}
    <Box x={20} y={206} w={380} h={32} role="muted" dash="4 4" /><T x={210} y={228} anchor="middle" role="muted">request B: its own W, S and rows</T>
  </Drawing>;
}
export function ContinuationLab() {
  const start = { tokens: gatedStart().tokens, split: 2, carry: true }, [c, setC] = useState(start), set = patch => setC(old => ({ ...old, ...patch }));
  const options = { prefix: true, rate: .5 }, full = gatedMemorySequence(c.tokens, options), past = gatedMemorySequence(c.tokens.slice(0, c.split), options);
  const suffix = gatedMemorySequence(c.tokens.slice(c.split), { ...options, state: c.carry ? past.state : null }), outputs = [...past.outputs, ...suffix.outputs];
  const matches = outputs.map((o, i) => o.every((v, j) => Math.abs(v - full.outputs[i][j]) < 1e-12)), largest = Math.max(...outputs.flatMap((o, i) => o.map((v, j) => Math.abs(v - full.outputs[i][j]))));
  const requestB = gatedMemorySequence([[0, 1], [1, 0]], options);
  return <FlowLab id="titans-continuation" label="What must cross a saved boundary?">
    <ContinuationDrawing n={c.tokens.length} split={c.split} carry={c.carry} matches={matches} />
    <FlowControls>
      <Slider name="Boundary after position" value={c.split} min={1} max={c.tokens.length - 1} step={1} onChange={split => set({ split })} />
      <FlowChoice label="Suffix starts from" value={c.carry} onChange={carry => set({ carry })} options={[[true, 'carried state'], [false, 'fresh state']]} />
      <Button disabled={c.tokens.length >= 8} onClick={() => set({ tokens: [...c.tokens, [.5, -.5]] })}>Append token (0.5, −0.5)</Button>
      <Button disabled={c.tokens.length <= 4} onClick={() => set({ tokens: c.tokens.slice(0, -1), split: Math.min(c.split, c.tokens.length - 2) })}>Remove last token</Button>
      <Button onClick={() => set({ tokens: c.tokens.map((token, i) => (i === c.tokens.length - 1 ? token.map(v => -v) : token)) })}>Reverse final token</Button>
      <Button onClick={() => setC(start)}>Reset</Button>
    </FlowControls>
    <FlowReadout>Largest difference from the whole call: <strong>{num(largest, 6)}</strong>. Request B, run separately, returns {requestB.outputs.map(o => vec(o)).join(' then ')}.</FlowReadout>
    <Table caption="Outputs per position" headings={['Position', 'Token', 'Whole call', 'Split run']} rows={outputs.map((o, i) => [String(i + 1), vec(c.tokens[i]), vec(full.outputs[i]), vec(o)])} />
  </FlowLab>;
}

/* ------------------------------------------------------------------ §6 outer loop */

function OuterScalarDrawing({ rate, keep, result: m }) {
  const dPred = m.prediction - 2, dWeight = 3 * dPred;
  return <Drawing title={`Rate ${num(rate)}: new weight ${num(m.weight)}, prediction ${num(m.prediction)}, outer loss ${num(m.loss)}; ${keep ? `rate derivative ${num(m.derivative)}` : 'no rate derivative after detaching'}`} height={392}>
    <Cell x={10} y={20} w={90} h={28} role="parameter" text="w₀ = 0" textRole="parameter" />
    <Cell x={110} y={20} w={120} h={28} role="data" text="k = 2, v = 1" textRole="data" />
    <Wire x1={55} y1={50} x2={98} y2={70} role="parameter" /><Wire x1={170} y1={50} x2={142} y2={70} role="data" />
    <Op x={120} y={82} w={90} label="inner ∇" />
    <Wire x1={120} y1={96} x2={120} y2={108} role="gradient" />
    <T x={120} y={124} anchor="middle" role="gradient">g = −2</T>
    <Cell x={10} y={138} w={90} h={28} role="parameter" text={`θ = ${num(rate)}`} textRole="parameter" />
    <Wire x1={130} y1={130} x2={150} y2={174} role="gradient" /><Wire x1={100} y1={154} x2={114} y2={176} role="parameter" />
    <Op x={150} y={188} w={90} label="w₀ − θg" role="parameter" />
    <Wire x1={150} y1={202} x2={150} y2={214} role="parameter" />
    <T x={150} y={230} anchor="middle" role="parameter">w′ = 2θ = {num(m.weight)}</T>
    <Cell x={10} y={246} w={80} h={28} role="data" text="q = 3" textRole="data" />
    <Wire x1={150} y1={236} x2={150} y2={276} role="parameter" /><Wire x1={90} y1={260} x2={134} y2={286} role="data" />
    <Op x={150} y={290} w={28} label="×" />
    <Wire x1={150} y1={304} x2={150} y2={316} role="computed" />
    <T x={150} y={332} anchor="middle" role="computed">ŷ = {num(m.prediction)}</T>
    <T x={150} y={372} anchor="middle" role="computed">L = ½(ŷ − 2)² = {num(m.loss)}</T>
    <Wire x1={150} y1={338} x2={150} y2={356} role="computed" />
    <T x={330} y={332} anchor="middle" role="gradient">∂L/∂ŷ = {num(dPred)}</T>
    <Wire x1={242} y1={366} x2={290} y2={340} role="gradient" />
    <Wire x1={330} y1={316} x2={330} y2={242} role="gradient" /><T x={340} y={284} role="gradient">× q</T>
    <T x={330} y={230} anchor="middle" role="gradient">∂L/∂w′ = {num(dWeight)}</T>
    {keep ? <><Wire x1={330} y1={214} x2={330} y2={136} role="gradient" /><T x={340} y={180} role="gradient">× (−g)</T>
      <T x={330} y={124} anchor="middle" role="gradient" bold>∂L/∂θ = {num(m.derivative)}</T>
      <Wire x1={330} y1={108} x2={330} y2={56} role="gradient" /><T x={340} y={86} role="gradient">step 0.01</T>
      <T x={330} y={44} anchor="middle" role="parameter" bold>θ′ = {num(m.nextRate)}</T></>
      : <><Line points={[[330, 214], [330, 194]]} role="muted" dash="2 4" /><Line points={[[330, 166], [330, 140]]} role="muted" dash="2 4" /><T x={330} y={186} anchor="middle" role="muted">✕</T><T x={344} y={186} role="muted">detached</T>
        <T x={330} y={124} anchor="middle" role="muted">∂L/∂θ: no path</T></>}
  </Drawing>;
}
export function OuterScalarLab() {
  const [rate, setRate] = useState(.25), [keep, setKeep] = useState(true), m = outerScalar(rate);
  return <FlowLab id="titans-outer-scalar" label="Can the final task teach the model how strongly to write?">
    <OuterScalarDrawing rate={rate} keep={keep} result={m} />
    <FlowControls>
      <Slider name="Write rate θ" value={rate} min={0} max={.5} step={.01} onChange={setRate} />
      <FlowChoice label="Write" value={keep} onChange={setKeep} options={[[true, 'differentiable'], [false, 'detached']]} />
    </FlowControls>
    <FlowReadout>Prediction <strong>{num(m.prediction)}</strong>, outer loss {num(m.loss)}. {keep ? <>The rate derivative is <strong>{num(m.derivative)}</strong>; one step of size 0.01 gives θ′ = {num(m.nextRate)} and loss {num(m.nextLoss, 4)}.</> : <>The forward numbers are unchanged, but the graph no longer connects the loss to θ.</>}</FlowReadout>
  </FlowLab>;
}

const tupleNames = [...[0, 1, 2].flatMap(i => [0, 1].map(j => `W₁[${i + 1},${j + 1}]`)), ...[0, 1, 2].map(i => `b₁[${i + 1}]`), ...[0, 1, 2].map(i => `W₂[${i + 1}]`), 'b₂'];
function TupleDrawing({ blocks }) {
  return <Drawing title="Starting tuple φ, its write gradient g and the written tuple φ′ = φ − θg, rounded to 3 decimals" height={314}>
    <T x={70} y={18} anchor="middle" role="parameter">W₁</T><T x={175} y={18} anchor="middle" role="parameter">b₁</T><T x={250} y={18} anchor="middle" role="parameter">W₂ᵀ</T><T x={325} y={18} anchor="middle" role="parameter">b₂</T>
    {blocks.map(([name, [W1, b1, W2, b2], role], i) => { const y = 28 + i * 96; return <g key={name}>
      <Grid x={10} y={y} rows={W1} w={60} h={26} role={role} textRole={role} />
      <Grid x={145} y={y} rows={b1.map(v => [v])} w={60} h={26} role={role} textRole={role} />
      <Grid x={220} y={y} rows={W2[0].map(v => [v])} w={60} h={26} role={role} textRole={role} />
      <Grid x={295} y={y} rows={[b2]} w={60} h={26} role={role} textRole={role} />
      <T x={370} y={y + 46} role={role} bold>{name}</T>
    </g>; })}
  </Drawing>;
}
function ContractionDrawing({ m, rate, keep, credits }) {
  const scale = Math.max(...credits.map(Math.abs), 1e-12), zero = 215, residual = m.read.output + .3;
  return <Drawing title={`Later read ${num(m.read.output, 4)}; the thirteen credit-times-sensitivity terms sum to ${sci(m.derivative)}`} height={410}>
    <T x={10} y={20} role="computed">later query (−0.25, 0.75): ŷ = {num(m.read.output, 4)}</T>
    <T x={10} y={44} role="gradient">r = ŷ + 0.3 = {num(residual, 4)}, L = {sci(m.loss)}</T>
    <Line points={[[zero, 54], [zero, 350]]} role="muted" width={1} />
    {credits.map((c, i) => { const y = 64 + i * 22, len = c / scale * 100; return <g key={i}>
      <T x={10} y={y + 11}>{tupleNames[i]}</T>
      <rect x={Math.min(zero, zero + len)} y={y} width={Math.max(Math.abs(len), .5)} height={13} fill={ink.gradient} fillOpacity={keep ? .7 : .3} />
      <T x={412} y={y + 11} anchor="end" role="gradient">{sci(c)}</T>
    </g>; })}
    {keep ? <><T x={10} y={376} role="gradient" bold>∂L/∂θ = sum = {sci(m.derivative)}</T><T x={10} y={400} role="parameter">θ′ = θ − 0.01 ∂L/∂θ = {num(rate - .01 * m.derivative, 6)}</T></>
      : <><T x={10} y={376} role="muted">detached: no graph path to θ (None)</T><T x={10} y={400} role="muted">the sum is still the function's sensitivity</T></>}
  </Drawing>;
}
export function NonlinearOuterLab() {
  const [rate, setRate] = useState(.1), [keep, setKeep] = useState(true), start = titansStudy.outerInitial;
  const m = neuralOuterRate(start, [1, -.5], .8, [-.25, .75], -.3, rate);
  const residual = m.read.output + .3, credits = m.read.jacobian.flat(Infinity).map((j, i) => residual * j * -m.write.gradient.flat(Infinity)[i]);
  return <FlowLab id="titans-outer-nonlinear" label="How does the outer loss reach the rate of a nonlinear write?">
    <TupleDrawing blocks={[['φ', start, 'parameter'], ['g', m.write.gradient, 'gradient'], ['φ′', m.write.parameters, 'parameter']]} />
    <FlowControls>
      <Slider name="Write rate θ" value={rate} min={0} max={.5} step={.01} onChange={setRate} />
      <FlowChoice label="Write" value={keep} onChange={setKeep} options={[[true, 'differentiable'], [false, 'detached']]} />
    </FlowControls>
    <ContractionDrawing m={m} rate={rate} keep={keep} credits={credits} />
    <FlowReadout>Inner read {num(m.write.prediction, 6)} against target 0.8; later read <strong>{num(m.read.output, 6)}</strong>. {keep ? <>Outer rate derivative <strong>{sci(m.derivative)}</strong>.</> : 'The detached write leaves no rate derivative.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §8 chunks */

function ChunkDrawing({ value: c, model }) {
  const panel = (name, rows, y0) => { const anchor = name === 'anchor', source = rows[1].evaluation === rows[1].before ? 1 : 0, at = ['w₀', 'w₁'];
    return <g key={name}>
      <T x={10} y={y0 + 18} bold>{anchor ? (c.size === 1 ? 'anchor refreshed at every arrival' : 'both gradients at the anchor w₀') : 'gradients at the current weight'}</T>
      {[c.initial, rows[0].weight, rows[1].weight].map((w, i) => <Cell key={i} x={10 + i * 150} y={y0 + 30} w={100} h={30} role="parameter" textRole="parameter" text={`w${sub(i)} = ${num(w)}`} thick={i === source && anchor} />)}
      <Wire x1={112} y1={y0 + 45} x2={158} y2={y0 + 45} role="parameter" /><Wire x1={262} y1={y0 + 45} x2={308} y2={y0 + 45} role="parameter" />
      {rows.map((r, i) => <T key={i} x={10} y={y0 + 90 + i * 26} role="gradient">g{sub(i + 1)} at {i === 0 ? 'w₀' : at[source]}: {num(r.evaluation)} − ({num(r.target)}) = {num(r.gradient)}</T>)}
    </g>; };
  return <Drawing title={`Final weight ${num(model.sequential[1].weight)} with current-state gradients and ${num(model.anchor[1].weight)} with the anchor`} height={292}>
    {panel('sequential', model.sequential, 0)}{panel('anchor', model.anchor, 150)}
  </Drawing>;
}
export function ChunkLab() {
  const start = { targets: [1, 2], initial: 0, rate: .5, size: 2 }, [c, setC] = useState(start), set = patch => setC(old => ({ ...old, ...patch }));
  const model = { sequential: chunkMemoryTrace(c.targets, c.initial, c.rate, c.size, false), anchor: chunkMemoryTrace(c.targets, c.initial, c.rate, c.size, true) };
  return <FlowLab id="titans-chunk" label="Which weight creates each gradient when two writes are evaluated together?">
    <ChunkDrawing value={c} model={model} />
    <FlowControls>
      <Slider name="Starting weight w₀" value={c.initial} min={-3} max={3} step={.5} onChange={initial => set({ initial })} />
      {[0, 1].map(i => <Slider key={i} name={`Target ${i + 1}`} value={c.targets[i]} min={-5} max={5} step={.5} onChange={value => set({ targets: c.targets.map((x, j) => (j === i ? value : x)) })} />)}
      <Slider name="Rate θ" value={c.rate} min={0} max={1} step={.05} onChange={rate => set({ rate })} />
      <FlowChoice label="Chunk length" value={c.size} onChange={size => set({ size })} options={[[1, '1 arrival'], [2, '2 arrivals']]} />
      <Button onClick={() => setC(start)}>Reset</Button>
    </FlowControls>
    <FlowReadout>Final weight: <strong>{num(model.sequential[1].weight)}</strong> with current-state gradients, <strong>{num(model.anchor[1].weight)}</strong> with the anchor rule.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ §10 objective */

function ObjectiveDrawing({ target }) {
  const r = -target, huber = Math.max(-1, Math.min(1, r)), x = v => 210 + v * 42.5, y = v => 235 - v * 15;
  return <Drawing title={`Residual ${num(r)}: half-square gradient ${num(r)} gives w′ = ${num(-.1 * r)}; Huber gradient ${num(huber)} gives w′ = ${num(-.1 * huber)}`} height={312}>
    <T x={10} y={22} role="data">w = 0, key 1, target v = {num(target)}, rate 0.1</T>
    <T x={210} y={52} anchor="middle" role="gradient">r = 0 − v = {num(r)}</T>
    <Wire x1={190} y1={58} x2={130} y2={74} role="gradient" /><Wire x1={230} y1={58} x2={290} y2={74} role="gradient" />
    <T x={110} y={92} anchor="middle">half-square: g = r</T><T x={310} y={92} anchor="middle">Huber δ = 1: g = clip(r)</T>
    <T x={110} y={118} anchor="middle" role="gradient">g = {num(r)}</T><T x={310} y={118} anchor="middle" role="gradient">g = {num(huber)}</T>
    <T x={110} y={144} anchor="middle" role="parameter" bold>w′ = {num(-.1 * r)}</T><T x={310} y={144} anchor="middle" role="parameter" bold>w′ = {num(-.1 * huber)}</T>
    <Line points={[[x(-4), y(0)], [x(4), y(0)]]} role="muted" width={1} /><Line points={[[x(0), y(4)], [x(0), y(-4)]]} role="muted" width={1} />
    <Line points={[[x(-4), y(-4)], [x(4), y(4)]]} role="computed" width={2} />
    <Line points={[[x(-4), y(-1)], [x(-1), y(-1)], [x(1), y(1)], [x(4), y(1)]]} role="parameter" width={2.5} dash="6 4" />
    <T x={300} y={180} anchor="end" role="computed">half-square</T><T x={372} y={212} anchor="end" role="parameter">Huber</T>
    <T x={x(4)} y={y(0) + 22} anchor="end" role="muted">r</T>
    <circle cx={x(r)} cy={y(r)} r={5} fill={ink.computed} /><circle cx={x(r)} cy={y(huber)} r={5} fill={ink.paper} stroke={ink.parameter} strokeWidth="2.5" />
  </Drawing>;
}
export function ObjectiveLab() {
  const [target, setTarget] = useState(4);
  return <FlowLab id="titans-objective" label="How does the objective change the write?">
    <ObjectiveDrawing target={target} />
    <FlowControls><Slider name="Target v" value={target} min={-4} max={4} step={.5} onChange={setTarget} /></FlowControls>
    <FlowReadout>Half-square writes <strong>{num(.1 * target)}</strong>; Huber writes <strong>{num(.1 * Math.max(-1, Math.min(1, target)))}</strong>. {Math.abs(target) <= 1 ? 'Inside the threshold the two agree.' : 'Outside the threshold Huber caps the step.'}</FlowReadout>
  </FlowLab>;
}
