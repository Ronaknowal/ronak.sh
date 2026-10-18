// §1–§3 drawings: one noisy step, accumulation, information, surviving squares,
// tag choice, the Itô integral, curvature and shared noise.
import { createContext, useContext, useId, useMemo, useState } from 'react';
import { FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { C, DASH, fmt, plot, Axes, Svg, T, L, Arrow, Path, Mark, Figure, Key, lin, curvePts, series } from './ItoReadingPrimitives.jsx';
import { eulerTrace, ensembleFan, conditionalMidpoint, nestedQuadratic, normalDensity } from '../../data/ito-reading-models.js';
import { integralTrace } from '../../data/ito-sde-models.js';

// A number editor that keeps the last valid value and names the constraint.
export function NumberField({ label, value, onCommit, min, max, integer = false, width }) {
  const id = useId(), [draft, setDraft] = useState(null), [error, setError] = useState('');
  const shown = draft ?? String(value);
  const commit = text => {
    const ok = /^\s*[-+−]?(\d+\.?\d*|\.\d+)\s*$/.test(text), parsed = Number(text.replace('−', '-'));
    if (!ok || !Number.isFinite(parsed) || parsed < min || parsed > max || (integer && !Number.isInteger(parsed))) {
      setError(`${label} must be ${integer ? 'a whole number' : 'a number'} from ${fmt(min)} to ${fmt(max)}; the drawing keeps ${fmt(value)}.`);
      return;
    }
    setError('');
    onCommit(parsed);
  };
  return <span className="ito-number">
    <label htmlFor={id}>{label}</label>
    <input id={id} inputMode="decimal" value={shown} style={width ? { width } : undefined} aria-invalid={error ? 'true' : undefined}
      onChange={e => { setDraft(e.target.value); commit(e.target.value); }} onBlur={() => { if (!error) setDraft(null); }} />
    {error && <span className="ito-field-error" role="status">{error}</span>}
  </span>;
}
function Reset({ onClick }) { return <button type="button" onClick={onClick}>Reset</button>; }

/* ---------- §1 state family L1 (D01, D02) ---------- */
const L1 = createContext(null);
const L1_DEFAULT = { h: 0.25, a: 0.3, b: 0.8 };
export function L1State({ children }) {
  const [state, setState] = useState(L1_DEFAULT), [epoch, setEpoch] = useState(0);
  const value = useMemo(() => ({ ...state, set: patch => setState(s => ({ ...s, ...patch })), reset: () => { setState(L1_DEFAULT); setEpoch(e => e + 1); }, epoch }), [state, epoch]);
  return <L1.Provider value={value}>{children}</L1.Provider>;
}
const Z = -0.5;

export function D01() {
  const s = useContext(L1), drift = s.a * s.h, noise = s.b * Math.sqrt(s.h) * Z, end = 1 + drift + noise;
  const X = lin([0.4, 1.45], [40, 440]);
  const normal = plot({ x: 330, y: 150, w: 120, h: 34, xd: [-3, 3], yd: [0, 0.42] });
  return <Figure id="D01" label="One step of a noisy state: drift arrow, noise arrow and the new state on one ruler">
    <Svg label={`Starting at 1, drift adds ${fmt(drift)} and noise adds ${fmt(noise)}, ending at ${fmt(end)}`} w={480} h={214}>
      <L x1={40} y1={110} x2={440} y2={110} c={C.axis} />
      {[0.5, 0.75, 1, 1.25].map(v => <g key={v}><L x1={X(v)} y1={106} x2={X(v)} y2={114} /><T x={X(v)} y={130} a="middle" c={C.muted} s={0.85}>{fmt(v)}</T></g>)}
      <T x={40} y={146} c={C.muted} s={0.85}>state x</T>
      <Arrow x1={X(1)} y1={62} x2={X(1 + drift)} y2={62} c={C.drift} />
      <T x={X(1) - 4} y={48} c={C.drift}>drift a·h = {fmt(drift)}</T>
      <Arrow x1={X(1 + drift)} y1={86} x2={X(end)} y2={86} c={C.noise} d={DASH.noise} />
      <T x={Math.min(X(1 + drift), X(end)) - 6} y={78} a="end" c={C.noise}>noise b√h·z = {fmt(noise)}</T>
      <L x1={X(1)} y1={62} x2={X(1)} y2={110} c={C.grey} d="2 3" w={1} />
      <L x1={X(end)} y1={86} x2={X(end)} y2={110} c={C.grey} d="2 3" w={1} />
      <circle cx={X(1)} cy={110} r={6} fill="#141414" stroke={C.state} strokeWidth={2.5} />
      <T x={X(1) + 8} y={102} c={C.state}>start 1</T>
      <Mark x={X(end)} y={110} c={C.state} r={6} />
      <T x={X(end) - 8} y={102} a="end" c={C.state} w={600}>new state {fmt(end)}</T>
      <L x1={40} y1={175} x2={240} y2={175} c={C.axis} />
      <L x1={40} y1={168} x2={40} y2={182} /><L x1={40 + 200 * s.h} y1={168} x2={40 + 200 * s.h} y2={182} c={C.text} w={2} />
      <L x1={40} y1={175} x2={40 + 200 * s.h} y2={175} c={C.text} w={3} />
      <T x={40} y={198} c={C.muted} s={0.85}>clock: h = {fmt(s.h)} of 1 time unit</T>
      <Path pts={curvePts(normal, v => normalDensity(v, 0, 1), [-3, 3])} c={C.grey} w={1.5} />
      <L x1={normal.X(Z)} y1={normal.Y(0)} x2={normal.X(Z)} y2={normal.Y(normalDensity(Z, 0, 1))} c={C.noise} w={2} />
      <T x={normal.X(0)} y={202} a="middle" c={C.muted} s={0.85}>draw z = −0.5</T>
    </Svg>
    <FlowControls>
      <FlowSlider name="step h" value={s.h} min={0.0625} max={1} step={0.0625} onChange={h => s.set({ h })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <FlowReadout className="ito-readout">With h = <strong>{fmt(s.h)}</strong> the drift adds <strong>{fmt(drift)}</strong>, the same normal draw contributes <strong>{fmt(noise)}</strong>, and the variance of the noise part is b²h = <strong>{fmt(s.b * s.b * s.h)}</strong>.</FlowReadout>
  </Figure>;
}

export function D02() {
  const s = useContext(L1), rows = [1, 0.25, 0.0625];
  const panel = (h, i) => plot({ x: 60, y: 14 + i * 66, w: 380, h: 48, xd: [-2.6, 2.8], yd: [0, 2.1] });
  return <Figure id="D02" label="Increment distributions for three step sizes, and the variance of one time unit split into 1, 4 and 16 steps">
    <Svg label="Shorter steps give narrower increment distributions whose variances add back to b squared over one time unit" w={480} h={372}>
      {rows.map((h, i) => {
        const p = panel(h, i), mean = s.a * h, sd = s.b * Math.sqrt(h);
        return <g key={h}>
          <L x1={60} y1={p.Y(0)} x2={440} y2={p.Y(0)} />
          {sd > 0 ? <Path pts={curvePts(p, v => normalDensity(v, mean, sd * sd), [-2.6, 2.8], 220)} c={C.noise} />
            : <><L x1={p.X(mean)} y1={p.Y(0)} x2={p.X(mean)} y2={p.Y(2.1)} c={C.noise} w={3} /><T x={p.X(mean) + 6} y={p.Y(1.8)} c={C.noise}>point mass</T></>}
          <L x1={p.X(mean)} y1={p.Y(0) + 4} x2={p.X(mean)} y2={p.Y(0) - 46} c={C.drift} d="3 3" w={1.2} />
          {sd > 0 && <><L x1={p.X(mean - sd)} y1={p.Y(0) + 6} x2={p.X(mean + sd)} y2={p.Y(0) + 6} c={C.text} w={2} />
            <T x={p.X(mean + sd) + 6} y={p.Y(0) + 10} c={C.muted} s={0.85}>±b√h = ±{fmt(sd)}</T></>}
          <T x={4} y={p.Y(0) - 30} c={C.text}>h = {fmt(h)}</T>
          <T x={p.X(mean) + 4} y={p.Y(0) - 36} c={C.drift} s={0.85}>mean a·h = {fmt(mean)}</T>
        </g>;
      })}
      {[1, 4, 16].map((n, i) => {
        const y = 248 + i * 42, total = 380 * s.b * s.b / 1.44;
        return <g key={n}>
          {Array.from({ length: n }, (_, k) => <rect key={k} x={60 + k * total / n} y={y} width={Math.max(total / n - 1, 0.5)} height={16} fill={C.noise} opacity={0.75} />)}
          <T x={60} y={y - 5} c={C.muted} s={0.85}>{n} × b²/{n} = {fmt(s.b * s.b)}</T>
        </g>;
      })}
      <T x={4} y={226} c={C.text}>variance accumulated over one time unit</T>
    </Svg>
    <FlowControls>
      <FlowSlider name="drift a" value={s.a} min={-1} max={1} step={0.1} onChange={a => s.set({ a })} />
      <FlowSlider name="diffusion b" value={s.b} min={0} max={1.2} step={0.1} onChange={b => s.set({ b })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <FlowReadout className="ito-readout">Each split of one time unit still accumulates variance <strong>{fmt(s.b * s.b)}</strong>; the mean moves by <strong>{fmt(s.a)}</strong> per unit time.{s.b === 0 ? ' With b = 0 every increment is a point mass at its mean: the model is an ordinary differential equation.' : ''}</FlowReadout>
  </Figure>;
}

const TRACE = eulerTrace();
export function D03() {
  const p = plot({ x: 60, y: 18, w: 380, h: 170, xd: [0, 1], yd: [0.8, 2.2] }), inc = [0.5, -0.25, 0.75, -0.5];
  return <Figure id="D03" label="Four steps of the update, with each drift and noise contribution drawn and every intermediate state labelled">
    <Svg label="States 1, 1.475, 1.35, 2.025 and 1.7 after four steps" w={480} h={250}>
      <Axes p={p} xt={[0, 0.25, 0.5, 0.75, 1]} yt={[1, 1.5, 2]} xl="time t" yl="state x" />
      {inc.map((dw, k) => {
        const t = k * 0.25, x = TRACE.states[k], mid = x + 0.075;
        return <g key={k}>
          <Arrow x1={p.X(t)} y1={p.Y(x)} x2={p.X(t + 0.12)} y2={p.Y(mid)} c={C.drift} />
          <Arrow x1={p.X(t + 0.12)} y1={p.Y(mid)} x2={p.X(t + 0.25)} y2={p.Y(TRACE.states[k + 1])} c={C.noise} d={DASH.noise} />
          <T x={p.X(t + 0.125)} y={236} a="middle" c={C.noise} s={0.85}>ΔW={fmt(dw)}</T>
        </g>;
      })}
      {TRACE.states.map((x, k) => <g key={k}><Mark x={p.X(k * 0.25)} y={p.Y(x)} c={C.state} />
        <T x={p.X(k * 0.25) + (k === 4 ? 10 : 8)} y={p.Y(x) + (k === 4 ? 18 : -10)} a="start" c={C.state}>{fmt(x)}</T></g>)}
    </Svg>
  </Figure>;
}

const FAN = ensembleFan();
export function D59() {
  const p = plot({ x: 60, y: 18, w: 290, h: 190, xd: [0, 1], yd: FAN.window });
  const band = sign => curvePts(p, t => 1 + 0.3 * t + sign * 1.96 * 0.8 * Math.sqrt(t), [0, 1], 80);
  return <Figure id="D59" label="Twenty-four histories of the same equation, their mean line and the 1.96 standard-deviation band">
    <Svg label={`Twenty-four seeded paths fan out from 1; at time 1 the mean is 1.3 and the band runs from −0.268 to 2.868`} w={480} h={250}>
      <Axes p={p} xt={[0, 0.5, 1]} yt={[FAN.window[0], 0, 1, 2, 3].filter((v, i, a) => a.indexOf(v) === i && v >= FAN.window[0] && v <= FAN.window[1])} xl="time t" yl="state x" />
      {FAN.paths.map((path, i) => <Path key={i} pts={path.map((v, k) => [p.X(FAN.times[k]), p.Y(v)])} c={C.grey} w={1} o={0.45} />)}
      <Path pts={band(1)} c={C.noise} d={DASH.noise} /><Path pts={band(-1)} c={C.noise} d={DASH.noise} />
      <Path pts={curvePts(p, t => 1 + 0.3 * t, [0, 1], 2)} c={C.drift} d={DASH.mean} w={2.5} />
      <Path pts={TRACE.states.map((v, k) => [p.X(k * 0.25), p.Y(v)])} c={C.state} w={2.5} />
      {TRACE.states.map((v, k) => <Mark key={k} x={p.X(k * 0.25)} y={p.Y(v)} r={3.5} />)}
      <T x={356} y={p.Y(1.3) + 18} c={C.drift}>mean 1.3</T>
      <T x={356} y={p.Y(2.868) + 4} c={C.noise}>2.868</T>
      <T x={356} y={p.Y(-0.268) + 4} c={C.noise}>−0.268</T>
      <T x={356} y={p.Y(1.7) - 10} c={C.state}>traced path</T>
    </Svg>
  </Figure>;
}

export function D04() {
  const branch = (x0, title, values) => <g>
    <T x={x0} y={22} c={C.text} w={600}>{title}</T>
    <Mark x={x0 + 20} y={110} c={C.drift} r={6} />
    {[[-1, 60, '+1'], [1, 160, '−1']].map(([sign, y, label], i) => <g key={label}>
      <L x1={x0 + 20} y1={110} x2={x0 + 120} y2={y} c={C.noise} d={DASH.noise} w={2} />
      <T x={x0 + 4} y={sign < 0 ? 46 : 190} c={C.muted} s={0.85}>shock {label}, p = ½</T>
      <Mark x={x0 + 120} y={y} c={C.state} r={5} />
      <T x={x0 + 130} y={y + 5} c={C.state}>{values[i]}</T>
    </g>)}
  </g>;
  return <Figure id="D04" label="A fair ±1 shock: a coefficient fixed before the shock gives mean zero; one chosen after the shock gives mean one">
    <Svg panels={[[0, 240], [240, 480]]} label="Coefficient chosen before the shock: contributions plus and minus 0.5, mean 0. Chosen after: plus 1 on both branches, mean 1" w={480} h={226}>
      {branch(10, 'H = 0.5 fixed before', ['+0.5', '−0.5'])}
      {branch(250, 'H = sign(shock), after', ['+1', '+1'])}
      <T x={14} y={218} c={C.text} s={0.85}>average 0</T>
      <T x={254} y={218} c={C.text} s={0.85}>average 1</T>
    </Svg>
  </Figure>;
}

/* ---------- §2 state family L2 (D05, D07, D08, D10; D06 separate branch) ---------- */
const L2 = createContext(null);
const L2_DEFAULT = { increments: [0.5, -0.25, 0.75, -0.5], selected: 2, tag: 'left', seed: 5 };
export function L2State({ children }) {
  const [state, setState] = useState(L2_DEFAULT), [epoch, setEpoch] = useState(0);
  const trace = useMemo(() => integralTrace(state.increments, 1), [state.increments]);
  const value = useMemo(() => ({ ...state, trace, epoch, set: patch => setState(s => ({ ...s, ...patch })),
    setIncrement: (i, v) => setState(s => ({ ...s, increments: s.increments.map((x, k) => k === i ? v : x) })),
    reset: () => { setState(L2_DEFAULT); setEpoch(e => e + 1); } }), [state, trace, epoch]);
  return <L2.Provider value={value}>{children}</L2.Provider>;
}
function IntervalControls() {
  const s = useContext(L2);
  return <FlowControls>
    <FlowChoice label="interval" options={[[0, '1'], [1, '2'], [2, '3'], [3, '4']]} value={s.selected} onChange={selected => s.set({ selected })} />
    <NumberField key={`${s.epoch}-${s.selected}`} label={`ΔW of interval ${s.selected + 1}`} value={s.increments[s.selected]} min={-2} max={2} onCommit={v => s.setIncrement(s.selected, v)} />
    <Reset onClick={s.reset} />
  </FlowControls>;
}

export function D05() {
  const s = useContext(L2), t = s.trace, p = plot({ x: 60, y: 30, w: 380, h: 130, xd: [0, 1], yd: [-2.2, 2.2] });
  const side = v => Math.abs(v) * 60;
  return <Figure id="D05" label="Four signed increments as arrows, each with the square of its size drawn as an area">
    <Svg label={`Endpoint ${fmt(t.terminal)}; the squares add to ${fmt(t.quadratic)}`} w={480} h={250}>
      <L x1={60} y1={p.Y(0)} x2={440} y2={p.Y(0)} />
      <T x={56} y={p.Y(0) + 4} a="end" c={C.muted} s={0.85}>0</T>
      {t.rows.map((r, k) => {
        const x = p.X(k * 0.25 + 0.06), sel = k === s.selected;
        return <g key={k}>
          <Arrow x1={x} y1={p.Y(0)} x2={x} y2={p.Y(r.increment)} c={sel ? C.state : C.noise} d={sel ? undefined : DASH.noise} w={sel ? 3 : 2} />
          <T x={x - 6} y={p.Y(r.increment) + (r.increment >= 0 ? -6 : 16)} a="end" c={sel ? C.state : C.noise}>{fmt(r.increment)}</T>
          <rect x={x + 16} y={198 - side(r.increment)} width={side(r.increment)} height={side(r.increment)} fill={C.curve} opacity={0.7} stroke={sel ? C.state : 'none'} strokeWidth={2} />
          <T x={x + 16} y={214} c={C.curve} s={0.85}>{fmt(r.increment ** 2)}</T>
          <T x={x + 16} y={240} c={C.muted} s={0.85}>interval {k + 1}</T>
        </g>;
      })}
      <T x={60} y={20} c={C.text}>endpoint W = {fmt(t.terminal)}    sum of squares Q = {fmt(t.quadratic)}</T>
    </Svg>
    <IntervalControls />
    <FlowReadout className="ito-readout">The arrows cancel to an endpoint of <strong>{fmt(t.terminal)}</strong>, but the squares cannot cancel: Q = <strong>{fmt(t.quadratic)}</strong>.</FlowReadout>
  </Figure>;
}

// A seeded Brownian bridge between fixed node values: the path keeps moving between grid times,
// but passes exactly through each node. Display only; the sums use the node values.
const bridgePath = (nodes, times, sub = 40, seed = 11) => {
  let state = seed >>> 0;
  const uniform = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state + 0.5) / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
  const out = [[times[0], nodes[0]]];
  for (let i = 0; i + 1 < nodes.length; i += 1) {
    const h = times[i + 1] - times[i], steps = Array.from({ length: sub }, () => normal() * Math.sqrt(h / sub));
    let walk = 0;
    const raw = steps.map(v => (walk += v));
    raw.forEach((v, k) => { const f = (k + 1) / sub; out.push([times[i] + f * h, nodes[i] + v - f * raw.at(-1) + f * (nodes[i + 1] - nodes[i])]); });
  }
  return out;
};

export function D61() {
  const s = useContext(L2), rows = s.trace.rows, times = [0, 0.25, 0.5, 0.75, 1];
  const nodes = [rows[0].before, ...rows.map(r => r.after)];
  const path = useMemo(() => bridgePath(nodes, times), [nodes.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const lo = Math.min(...path.map(v => v[1])) - 0.15, hi = Math.max(...path.map(v => v[1])) + 0.2;
  const p = plot({ x: 56, y: 18, w: 380, h: 170, xd: [0, 1], yd: [lo, hi] });
  const sel = rows[s.selected], t0 = times[s.selected], t1 = times[s.selected + 1];
  const tagValue = s.tag === 'left' ? sel.before : s.tag === 'right' ? sel.after : (sel.before + sel.after) / 2;
  return <Figure id="D61" label="One Brownian path cut by the grid times 0, 0.25, 0.5, 0.75 and 1: its values at the nodes, the four rises ΔW, and the selected interval's coefficient">
    <Svg label={`Path through the node values ${nodes.map(v => fmt(v)).join(', ')}; selected interval ${s.selected + 1} rises by ${fmt(sel.increment)}`} w={480} h={240}>
      <Axes p={p} xt={times} yt={[0]} xl="time t" yl="W" digits={2} />
      {times.map(t => <L key={t} x1={p.X(t)} y1={p.Y(lo)} x2={p.X(t)} y2={p.Y(hi)} c={C.grey} d="2 4" w={1} o={0.6} />)}
      <rect x={p.X(t0)} y={p.Y(hi)} width={p.X(t1) - p.X(t0)} height={p.Y(lo) - p.Y(hi)} fill={C.state} opacity={0.07} />
      <Path pts={path.map(([t, v]) => [p.X(t), p.Y(v)])} c={C.grey} w={1.2} />
      {rows.map((r, k) => { const on = k === s.selected; return <g key={k}>
        <L x1={p.X(times[k])} y1={p.Y(r.before)} x2={p.X(times[k + 1])} y2={p.Y(r.before)} c={on ? C.state : C.noise} d="3 3" w={1} />
        <Arrow x1={p.X(times[k + 1])} y1={p.Y(r.before)} x2={p.X(times[k + 1])} y2={p.Y(r.after)} c={on ? C.state : C.noise} d={on ? undefined : DASH.noise} w={on ? 2.5 : 1.8} />
      </g>; })}
      <L x1={p.X(t0)} y1={p.Y(tagValue)} x2={p.X(t1)} y2={p.Y(tagValue)} c={C.state} w={3.5} />
      {rows.map((r, k) => <Mark key={'l' + k} x={p.X(times[k])} y={p.Y(r.before)} c={k === s.selected ? C.state : C.drift} r={4.5} />)}
      <Mark x={p.X(t1)} y={p.Y(sel.after)} shape="square" c={C.state} r={4.5} />
    </Svg>
    <Key items={[{ c: C.grey, label: 'one Brownian path; between grid times it keeps moving' }, { c: C.drift, shape: 'circle', label: 'left values Wᵢ = W(tᵢ)' },
      { c: C.state, shape: 'square', label: 'right value of the selected interval' }, { c: C.noise, d: DASH.noise, label: 'rises ΔWᵢ = W(tᵢ₊₁) − W(tᵢ)' },
      { c: C.state, label: `selected interval ${s.selected + 1}: rise ΔW${['₁', '₂', '₃', '₄'][s.selected]} = ${fmt(sel.increment)}; the coefficient its ${s.tag} tag uses, ${fmt(tagValue)}` }]} />
  </Figure>;
}

export function D06() {
  const s = useContext(L2), q = useMemo(() => nestedQuadratic(s.seed), [s.seed]);
  const top = Math.max(2.4, ...q.map(r => r.q * 1.25));
  const p = plot({ x: 70, y: 28, w: 360, h: 162, xd: [1.2, 8.8], yd: [0, top] }), pos = n => p.X(Math.log2(n));
  return <Figure id="D06" label="Realized sums of squared increments on nested grids of one path, against the model mean 1 and its standard-deviation ruler">
    <Svg label={`For seed ${s.seed} the realized sums are ${q.map(r => fmt(r.q, 3)).join(', ')} for 4, 16, 64 and 256 intervals`} w={480} h={240}>
      <Axes p={p} yt={[0, 1, 2]} yl="sum of squares Q" />
      {q.map(r => <T key={r.n} x={pos(r.n)} y={p.Y(0) + 18} a="middle" c={C.muted} s={0.85}>n = {r.n}</T>)}
      <L x1={70} y1={p.Y(1)} x2={430} y2={p.Y(1)} c={C.drift} d={DASH.mean} w={2} />
      {q.map(r => <g key={'sd' + r.n}><L x1={pos(r.n) - 10} y1={p.Y(1 - r.sd)} x2={pos(r.n) - 10} y2={p.Y(1 + r.sd)} c={C.noise} w={3} />
        <T x={pos(r.n) - 10} y={p.Y(1 + r.sd) - 6} a="middle" c={C.noise} s={0.8}>±{fmt(r.sd, 2)}</T></g>)}
      <Path pts={q.map(r => [pos(r.n) + 8, p.Y(r.q)])} c={C.grey} w={1} />
      {q.map(r => <g key={'q' + r.n}><Mark x={pos(r.n) + 8} y={p.Y(r.q)} r={5} /><T x={pos(r.n) + 14} y={p.Y(r.q) - 8} c={C.state} s={0.85}>{fmt(r.q, 3)}</T></g>)}
    </Svg>
    <Key items={[{ c: C.drift, d: DASH.mean, label: 'model mean T = 1' }, { c: C.noise, label: 'model ± one SD, √(2/n)' }, { c: C.state, shape: 'circle', label: 'realized Q of this path' }]} />
    <FlowControls>
      <NumberField key={`${s.epoch}-seed`} label="seed" value={s.seed} min={1} max={2147483647} integer onCommit={seed => s.set({ seed })} />
      <button type="button" onClick={() => s.set({ seed: s.seed % 2147483647 + 1 })}>Next path</button>
    </FlowControls>
    <FlowReadout className="ito-readout">One path refined: Q = <strong>{q.map(r => fmt(r.q, 3)).join(' → ')}</strong>. The model's standard deviation shrinks as √(2/n); a single path need not approach 1 monotonically.</FlowReadout>
  </Figure>;
}

export function D07() {
  const s = useContext(L2), t = s.trace, r = t.rows[s.selected], w = r.before, dw = r.increment;
  const lo = Math.min(w, w + dw, -0.5) - 0.3, hi = Math.max(w, w + dw, 1) + 0.3;
  const p = plot({ x: 56, y: 18, w: 200, h: 180, xd: [lo, hi], yd: [0, Math.max(hi * hi, lo * lo)] });
  const ladder = plot({ x: 300, y: 18, w: 160, h: 180, xd: [0, 4], yd: [-1.2, 1.6] });
  return <Figure id="D07" label="The square curve: the change in w squared over one interval splits into 2wΔw and the square of the increment">
    <Svg panels={[[0, 278], [278, 480]]} label={`For interval ${s.selected + 1}, 2wΔw = ${fmt(2 * w * dw)} and (ΔW)² = ${fmt(dw * dw)}`} w={480} h={250}>
      <Axes p={p} yl="w²" />
      <Path pts={curvePts(p, v => v * v, [lo, hi])} c={C.grey} w={1.5} />
      <Mark x={p.X(w)} y={p.Y(w * w)} c={C.drift} /><T x={p.X(w)} y={p.Y(0) + 16} a="middle" c={C.drift} s={0.85}>w={fmt(w)}</T>
      <Mark x={p.X(w + dw)} y={p.Y((w + dw) ** 2)} c={C.state} /><T x={p.X(w + dw)} y={p.Y(0) + 32} a="middle" c={C.state} s={0.85}>w+Δw={fmt(w + dw)}</T>
      <L x1={p.X(w + dw) + 10} y1={p.Y(w * w)} x2={p.X(w + dw) + 10} y2={p.Y(w * w + 2 * w * dw)} c={C.drift} w={4} />
      <L x1={p.X(w + dw) + 10} y1={p.Y(w * w + 2 * w * dw)} x2={p.X(w + dw) + 10} y2={p.Y((w + dw) ** 2)} c={C.curve} w={4} />
      <L x1={300} y1={ladder.Y(0)} x2={460} y2={ladder.Y(0)} />
      {t.rows.map((row, k) => <g key={k}>
        <rect x={ladder.X(k) + 6} width={14} y={Math.min(ladder.Y(0), ladder.Y(2 * row.before * row.increment))} height={Math.abs(ladder.Y(0) - ladder.Y(2 * row.before * row.increment))} fill={C.drift} stroke={k === s.selected ? C.state : 'none'} strokeWidth={2} />
        <rect x={ladder.X(k) + 22} width={14} y={ladder.Y(row.increment ** 2)} height={ladder.Y(0) - ladder.Y(row.increment ** 2)} fill={C.curve} stroke={k === s.selected ? C.state : 'none'} strokeWidth={2} />
        <T x={ladder.X(k) + 20} y={ladder.Y(-1.2) + 14} a="middle" c={C.muted} s={0.8}>{k + 1}</T>
      </g>)}
    </Svg>
    <Key items={[{ c: C.drift, fill: 1, label: '2wΔw, what the tangent predicts' }, { c: C.curve, fill: 1, label: '(ΔW)², what the curve adds' }, { plain: true, c: C.muted, label: 'right: both pieces for intervals 1–4' }]} />
    <FlowReadout className="ito-readout">Summing over the four intervals: Σ2wΔw = 2L = <strong>{fmt(2 * t.left)}</strong>, ΣΔW² = Q = <strong>{fmt(t.quadratic)}</strong>, and together W² = <strong>{fmt(t.terminal ** 2)}</strong>.</FlowReadout>
  </Figure>;
}

export function D08() {
  const s = useContext(L2), t = s.trace, r = t.rows[s.selected];
  const tags = [['left', 'left value', r.before, 'circle'], ['right', 'right value', r.after, 'square'], ['symmetric', 'endpoint average', (r.before + r.after) / 2, 'diamond']];
  const totals = { left: t.left, right: t.right, symmetric: t.symmetric };
  const k = lin([-1.2, 1.6], [200, 36]);
  return <Figure id="D08" label="Three copies of the same interval: the coefficient taken at the left value, the right value or their average, and the signed area it contributes">
    <Svg panels={[[0, 162], [162, 314], [314, 480]]} label={`Interval ${s.selected + 1}: left ${fmt(r.before * r.increment)}, right ${fmt(r.after * r.increment)}, symmetric ${fmt((r.before + r.after) / 2 * r.increment)}`} w={480} h={250}>
      {tags.map(([key, label, height, shape], i) => {
        const x0 = 16 + i * 152, width = Math.abs(r.increment) * 55 + 4, chosen = key === s.tag;
        return <g key={key}>
          <L x1={x0} y1={k(0)} x2={x0 + 120} y2={k(0)} />
          <rect x={x0 + 10} width={width} y={Math.min(k(0), k(height))} height={Math.abs(k(0) - k(height))} fill={C.noise} opacity={chosen ? 0.85 : 0.35} stroke={chosen ? C.state : 'none'} strokeWidth={2} />
          <Mark x={x0 + 10} y={k(height)} shape={shape} c={chosen ? C.state : C.drift} />
          <T x={x0} y={224} c={chosen ? C.state : C.text} s={0.8}>{label}</T>
          <T x={x0} y={244} c={C.muted} s={0.8}>{fmt(height)} × ΔW = {fmt(height * r.increment)}</T>
        </g>;
      })}
    </Svg>
    <Key items={[{ plain: true, c: C.muted, label: `Each rectangle: coefficient height × increment width = the contribution of interval ${s.selected + 1}.` }]} />
    <FlowControls>
      <FlowChoice label="sum to follow" options={[['left', 'left'], ['right', 'right'], ['symmetric', 'symmetric']]} value={s.tag} onChange={tag => s.set({ tag })} />
    </FlowControls>
    <FlowReadout className="ito-readout">Over all four intervals the {s.tag} sum is <strong>{fmt(totals[s.tag])}</strong>; left {fmt(t.left)}, right {fmt(t.right)}, symmetric {fmt(t.symmetric)}. Right minus left is always Q = <strong>{fmt(t.quadratic)}</strong>.</FlowReadout>
  </Figure>;
}

export function D09() {
  const [z, setZ] = useState(1), c = conditionalMidpoint(0, 0.5, 0.25, z);
  const p = plot({ x: 60, y: 20, w: 300, h: 180, xd: [0, 0.25], yd: [-0.6, 1.2] });
  const dens = v => normalDensity(v, c.mean, c.sd * c.sd) * 0.025;
  return <Figure id="D09" label="Two Brownian endpoints, the endpoint average, and the actual random value at the middle of the interval">
    <Svg label={`Endpoints 0 and 0.5; endpoint average 0.25; midpoint value ${fmt(c.value)} for z = ${fmt(z)}`} w={480} h={240}>
      <Axes p={p} xt={[0, 0.125, 0.25]} yt={[-0.5, 0, 0.5, 1]} xl="time within the step" yl="W" />
      <Path pts={curvePts({ X: v => p.X(0.125) + dens(v) * 300 / 0.25, Y: p.Y }, v => v, [-0.6, 1.1])} c={C.second} d={DASH.second} />
      <Mark x={p.X(0)} y={p.Y(0)} c={C.drift} /><Mark x={p.X(0.25)} y={p.Y(0.5)} c={C.drift} />
      <T x={p.X(0) + 8} y={p.Y(0) + 18} c={C.drift} s={0.85}>W(t)=0</T><T x={p.X(0.25) + 8} y={p.Y(0.5) + 20} c={C.drift} s={0.85}>W(t+h)=0.5</T>
      <Path pts={[[p.X(0), p.Y(0)], [p.X(0.125), p.Y(c.value)], [p.X(0.25), p.Y(0.5)]]} c={C.state} w={2} />
      <Mark x={p.X(0.125)} y={p.Y(0.25)} shape="diamond" c={C.grey} />
      <T x={p.X(0.125) + 12} y={p.Y(0.25) + 18} c={C.grey} s={0.85}>endpoint average 0.25</T>
      <Mark x={p.X(0.125)} y={p.Y(c.value)} c={C.state} />
      <T x={p.X(0.125) - 10} y={p.Y(c.value) - 10} a="end" c={C.state}>midpoint {fmt(c.value)}</T>
    </Svg>
    <Key items={[{ c: C.second, d: DASH.second, label: `conditional law of the midpoint: mean 0.25, SD ${fmt(c.sd)}` }, { c: C.grey, shape: 'diamond', label: 'endpoint average' }, { c: C.state, shape: 'circle', label: 'one actual midpoint value' }]} />
    <FlowControls><FlowSlider name="normal draw z" value={z} min={-3} max={3} step={0.25} onChange={setZ} /><Reset onClick={() => setZ(1)} /></FlowControls>
    <FlowReadout className="ito-readout">The midpoint is 0.25 + 0.25·z = <strong>{fmt(c.value)}</strong>; the two half-step increments are <strong>{fmt(c.first)}</strong> and <strong>{fmt(c.second)}</strong> and still add to 0.5. The endpoint average stays 0.25 whatever z is.</FlowReadout>
  </Figure>;
}

export function D10() {
  const s = useContext(L2), t = s.trace, half = t.terminal ** 2 / 2, finite = half - t.quadratic / 2, limit = half - 0.5;
  const values = [half, finite, limit], lo = Math.min(...values, -1) - 0.2, hi = Math.max(...values, 0.5) + 0.2, X = lin([lo, hi], [40, 440]);
  return <Figure id="D10" label="Number line: half the squared endpoint, minus half the finite sum of squares, versus minus half the elapsed time">
    <Svg label={`Half W squared ${fmt(half)}; finite left sum ${fmt(finite)}; Brownian limit expression ${fmt(limit)}`} w={480} h={150}>
      <L x1={40} y1={80} x2={440} y2={80} />
      {[lo, 0, hi].map(v => <T key={v} x={X(v)} y={100} a="middle" c={C.muted} s={0.85}>{fmt(v, 2)}</T>)}
      <Mark x={X(half)} y={80} c={C.drift} /><T x={X(half)} y={66} a="middle" c={C.drift} s={0.85}>½W² = {fmt(half)}</T>
      <Arrow x1={X(half)} y1={50} x2={X(finite)} y2={50} c={C.curve} />
      <T x={X(finite)} y={36} a="middle" c={C.curve} s={0.85}>− ½Q → left sum {fmt(finite)}</T>
      <Arrow x1={X(half)} y1={120} x2={X(limit)} y2={120} c={C.noise} d={DASH.noise} />
      <T x={X(limit)} y={142} a="middle" c={C.noise} s={0.85}>− ½T → {fmt(limit)}</T>
      <Mark x={X(finite)} y={80} c={C.state} /><Mark x={X(limit)} y={80} shape="square" c={C.noise} />
    </Svg>
  </Figure>;
}

export function D11() {
  const p = plot({ x: 60, y: 20, w: 320, h: 170, xd: [0, 1], yd: [-0.3, 2.1] }), up = 0.7 + Math.SQRT1_2, down = 0.7 - Math.SQRT1_2;
  return <Figure id="D11" label="Two half-length intervals: the second coefficient is built from the first increment, which is already known when the second increment begins">
    <Svg label="H0 = 1 on the first interval; H1 = 0.7 + ΔW0 on the second, shown for ΔW0 = plus or minus 0.7071" w={480} h={240}>
      <Axes p={p} xt={[0, 0.5, 1]} yt={[0, 0.7, 1]} xl="time" yl="coefficient H" />
      <rect x={p.X(0)} y={p.Y(1)} width={p.X(0.5) - p.X(0)} height={p.Y(0) - p.Y(1)} fill={C.drift} opacity={0.35} stroke={C.drift} />
      <T x={p.X(0.25)} y={p.Y(1) - 8} a="middle" c={C.drift}>H₀ = 1</T>
      {[[up, 'ΔW₀ = +0.7071'], [down, 'ΔW₀ = −0.7071']].map(([v, label]) => <g key={label}>
        <L x1={p.X(0.5)} y1={p.Y(v)} x2={p.X(1)} y2={p.Y(v)} c={C.state} w={2.5} d="6 3" />
        <T x={p.X(1) + 4} y={p.Y(v) + 4} c={C.state} s={0.85}>{fmt(v)}</T>
        <T x={p.X(0.75)} y={p.Y(v) + 18} a="middle" c={C.muted} s={0.8}>{label}</T>
      </g>)}
      <Arrow x1={p.X(0.36)} y1={p.Y(1.85)} x2={p.X(0.58)} y2={p.Y(1.85)} c={C.noise} d={DASH.noise} />
      <T x={p.X(0.02)} y={p.Y(1.85) + 4} c={C.noise} s={0.85}>ΔW₀ known</T><T x={p.X(0.6)} y={p.Y(1.85) + 4} c={C.noise} s={0.85}>sets H₁</T>
    </Svg>
  </Figure>;
}

export function D12() {
  const p = plot({ x: 56, y: 24, w: 200, h: 150, xd: [0, 1], yd: [0, 1.2] });
  const q = plot({ x: 300, y: 24, w: 160, h: 150, xd: [0, 1], yd: [-1.3, 1.3] });
  const path = [0, 0.18, 0.05, 0.32, 0.55, 0.41, 0.72, 0.95, 1.0, 1.0, 1.0].map((v, i) => [i / 10, v]);
  return <Figure id="D12" label="Expected squared coefficient times interval length gives the integral's variance; beside it, a path stopped when it first reaches a boundary">
    <Svg panels={[[0, 280], [280, 480]]} label="Areas 0.5 and 0.495 add to 0.995; an illustrative path stops at the boundary 1" w={480} h={252}>
      <Axes p={p} xt={[0, 0.5, 1]} yt={[0, 1]} xl="time" yl="E[H²]: 1, then 0.99" />
      <rect x={p.X(0)} y={p.Y(1)} width={p.X(0.5) - p.X(0)} height={p.Y(0) - p.Y(1)} fill={C.noise} opacity={0.5} />
      <rect x={p.X(0.5)} y={p.Y(0.99)} width={p.X(1) - p.X(0.5)} height={p.Y(0) - p.Y(0.99)} fill={C.noise} opacity={0.35} />
      <T x={p.X(0.25)} y={p.Y(0.5)} a="middle" c={C.text}>0.5</T><T x={p.X(0.75)} y={p.Y(0.5)} a="middle" c={C.text}>0.495</T>
      <Axes p={q} xt={[0, 1]} yl="illustrative path" />
      <L x1={300} y1={q.Y(1)} x2={460} y2={q.Y(1)} c={C.grey} d="5 3" />
      <L x1={300} y1={q.Y(-1)} x2={460} y2={q.Y(-1)} c={C.grey} d="5 3" />
      <T x={460} y={q.Y(1) - 6} a="end" c={C.muted} s={0.85}>boundary ±1</T>
      <Path pts={path.slice(0, 9).map(([t, v]) => [q.X(t), q.Y(v)])} c={C.state} />
      <Mark x={q.X(0.8)} y={q.Y(1)} shape="square" c={C.state} /><T x={q.X(0.8)} y={q.Y(1) + 20} a="middle" c={C.state} s={0.85}>stopped</T>
    </Svg>
    <Key items={[{ c: C.noise, fill: 0.5, label: 'area E[Hᵢ²]·hᵢ of each interval' }, { plain: true, c: C.state, label: 'E I² = 0.5 + 0.495 = 0.995' }, { c: C.grey, d: '5 3', label: 'stopping boundaries ±1' }]} />
  </Figure>;
}

/* ---------- §3 state family L4 (D13; D17–D19) ---------- */
const L4 = createContext(null);
const L4_DEFAULT = { x: 1, b: 0.8, rho: 0.6 };
export function L4State({ children }) {
  const [state, setState] = useState(L4_DEFAULT);
  const value = useMemo(() => ({ ...state, set: patch => setState(s => ({ ...s, ...patch })), reset: () => setState(L4_DEFAULT) }), [state]);
  return <L4.Provider value={value}>{children}</L4.Provider>;
}

export function D13() {
  const s = useContext(L4), d = s.b * 0.5, lo = s.x - d, hi = s.x + d, span = 0.75;
  const tangent = v => s.x * s.x + 2 * s.x * (v - s.x), ys = [s.x - span, s.x + span].flatMap(v => [v * v, tangent(v)]);
  const p = plot({ x: 56, y: 26, w: 360, h: 180, xd: [s.x - span, s.x + span], yd: [Math.min(...ys, lo * lo) - 0.05, Math.max(...ys, hi * hi) + 0.05] });
  const avg = (lo * lo + hi * hi) / 2;
  return <Figure id="D13" label="The parabola x squared: two equal and opposite input changes, their outputs, the tangent predictions and the average output">
    <Svg label={`Inputs ${fmt(lo)} and ${fmt(hi)} give outputs ${fmt(lo * lo)} and ${fmt(hi * hi)}; their average ${fmt(avg)} exceeds the tangent average ${fmt(s.x * s.x)} by ${fmt(d * d)}`} w={480} h={250}>
      <Axes p={p} xt={[lo, s.x, hi]} yl="f(x) = x²" />
      <Path pts={curvePts(p, v => v * v, p.box.xd)} c={C.grey} w={1.5} />
      <Path pts={curvePts(p, tangent, p.box.xd, 2)} c={C.drift} d="5 4" w={1.5} />
      {[lo, hi].map(v => <g key={v}>
        <L x1={p.X(v)} y1={p.Y(v * v)} x2={p.X(v)} y2={p.Y(tangent(v))} c={C.curve} w={4} />
        <Mark x={p.X(v)} y={p.Y(v * v)} c={C.noise} r={4.5} />
        <Mark x={p.X(v)} y={p.Y(tangent(v))} shape="square" c={C.drift} r={3.5} />
        <T x={p.X(v) + (v > s.x ? 8 : -8)} y={p.Y(v * v) - 8} a={v > s.x ? 'start' : 'end'} c={C.noise} s={0.85}>{fmt(v * v)}</T></g>)}
      <L x1={p.X(lo)} y1={p.Y(lo * lo)} x2={p.X(hi)} y2={p.Y(hi * hi)} c={C.noise} d="2 3" w={1} />
      <Mark x={p.X(s.x)} y={p.Y(s.x * s.x)} c={C.drift} />
      <Mark x={p.X(s.x)} y={p.Y(avg)} c={C.state} />
      <T x={p.X(s.x) - 10} y={p.Y(avg) - 8} a="end" c={C.state}>average output {fmt(avg)}</T>
      <T x={p.X(s.x) + 10} y={p.Y(s.x * s.x) + 18} c={C.drift}>f(x) = {fmt(s.x * s.x)}</T>
      <T x={440} y={24} a="end" c={C.curve}>curvature gap b²h = {fmt(d * d)}</T>
    </Svg>
    <FlowControls>
      <FlowSlider name="state x" value={s.x} min={-2} max={2} step={0.25} onChange={x => s.set({ x })} />
      <FlowSlider name="diffusion b" value={s.b} min={0} max={1.2} step={0.1} onChange={b => s.set({ b })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <FlowReadout className="ito-readout">With shocks ±b√h = ±<strong>{fmt(d)}</strong> the outputs average <strong>{fmt(avg)}</strong>; the tangent predicts {fmt(s.x * s.x)}. The gap <strong>{fmt(d * d)}</strong> does not depend on x: it is ½f″·b²h with f″ = 2.</FlowReadout>
  </Figure>;
}

export function D14() {
  const p = plot({ x: 70, y: 18, w: 330, h: 190, xd: [-4.2, 0.2], yd: [-8.6, 0.4] }), lg = Math.log2;
  const lines = [[0.5, '|ΔW| ∝ h^½', C.noise, DASH.noise], [1, '(ΔW)² ∝ h', C.curve, undefined], [1.5, 'h·ΔW ∝ h^1.5', C.second, DASH.second], [2, 'h² ', C.grey, undefined]];
  return <Figure id="D14" label="Log-log scaling of four small terms: the square root of h, h, h to the 1.5 and h squared">
    <Svg label="As h shrinks from 1 to 1/16, the square root falls slowest, then h, then h to the 1.5, then h squared" w={480} h={250}>
      <Axes p={p} xt={[-4, -2, 0]} yt={[-8, -4, 0]} xl="log₂ h (h = 1/16, 1/4, 1)" yl="log₂ size" digits={0} />
      {lines.map(([k, label, c, d]) => <g key={k}><Path pts={curvePts(p, v => k * v, [-4.2, 0.2], 2)} c={c} d={d} />
        {[1, 0.25, 0.0625].map(h => <Mark key={h} x={p.X(lg(h))} y={p.Y(k * lg(h))} c={c} r={3.5} />)}
        <T x={p.X(-4.2) + 4} y={p.Y(k * -4.2) + (k === 0.5 || k === 2 ? -8 : 14)} c={c} s={0.85}>{label}</T></g>)}
    </Svg>
  </Figure>;
}

export function D15() {
  const p = plot({ x: 50, y: 20, w: 180, h: 160, xd: [0.7, 1.3], yd: [-0.32, 0.26] });
  const q = plot({ x: 290, y: 20, w: 170, h: 160, xd: [-1, 1], yd: [-0.1, 1] });
  return <Figure id="D15" label="Left: the concave logarithm lies below its tangent, so symmetric shocks lower its average. Right: the absolute value has a kink at zero">
    <Svg panels={[[0, 262], [262, 480]]} label="Average of log 0.75 and log 1.25 is −0.0323, below log 1 = 0; the absolute value has slopes −1 and +1 meeting at zero" w={480} h={238}>
      <Axes p={p} xt={[0.75, 1, 1.25]} yl="log x" />
      <Path pts={curvePts(p, Math.log, [0.6, 1.4])} c={C.grey} w={1.5} />
      <Path pts={curvePts(p, v => v - 1, [0.6, 1.4], 2)} c={C.drift} d="5 4" w={1.5} />
      {[0.75, 1.25].map(v => <Mark key={v} x={p.X(v)} y={p.Y(Math.log(v))} c={C.noise} r={4.5} />)}
      <L x1={p.X(0.75)} y1={p.Y(Math.log(0.75))} x2={p.X(1.25)} y2={p.Y(Math.log(1.25))} c={C.noise} d="2 3" w={1.2} />
      <L x1={p.X(1)} y1={p.Y(0)} x2={p.X(1)} y2={p.Y(0.5 * Math.log(0.9375))} c={C.curve} w={3} />
      <Mark x={p.X(1)} y={p.Y(0)} c={C.drift} r={4} />
      <Mark x={p.X(1)} y={p.Y(0.5 * Math.log(0.9375))} c={C.state} />
      <T x={p.X(1) + 8} y={p.Y(0.5 * Math.log(0.9375)) + 18} c={C.state} s={0.85}>average −0.0323</T>
      <Axes p={q} xt={[-1, 0, 1]} yl="|x|" />
      <Path pts={[[q.X(-1), q.Y(1)], [q.X(0), q.Y(0)], [q.X(1), q.Y(1)]]} c={C.grey} w={2} />
      <T x={q.X(0)} y={q.Y(0.92)} a="middle" c={C.muted} s={0.85}>slopes −1, +1</T>
      <Mark x={q.X(0)} y={q.Y(0)} shape="diamond" c={C.curve} /><T x={q.X(0)} y={q.Y(-0.1) + 38} a="middle" c={C.curve} s={0.85}>no second derivative at 0</T>
    </Svg>
  </Figure>;
}

export function D16() {
  const Y = lin([-2.6, 2.6], [200, 20]);
  const bars = [['time slope f_t = −3x', -2.1, C.drift], ['curvature ½f_xx = 3x', 2.1, C.curve], ['drift total', 0, C.state], ['noise coeff. f_x = 3x²−3t', -0.03, C.noise]];
  return <Figure id="D16" label="At t = 0.5 and x = 0.7: the clock term and the curvature term cancel, leaving zero drift and a small noise coefficient">
    <Svg panels={[[0, 230], [230, 480]]} label="Time term −2.1 and curvature term +2.1 cancel; noise coefficient −0.03; value x³ − 3tx = −0.707" w={480} h={250}>
      <L x1={30} y1={Y(0)} x2={460} y2={Y(0)} />
      {bars.map(([label, v, c], i) => <g key={label}>
        <rect x={50 + i * 105} width={40} y={Math.min(Y(0), Y(v))} height={Math.max(Math.abs(Y(0) - Y(v)), v === 0 ? 2 : 0)} fill={c} opacity={0.85} />
        <T x={70 + i * 105} y={v >= 0 ? Y(v) - 6 : Y(v) + 16} a="middle" c={c}>{fmt(v)}</T>
        <T x={70 + i * 105} y={226} a="middle" c={C.muted} s={0.78}>{label.split(' ').slice(0, 2).join(' ')}</T>
        <T x={70 + i * 105} y={242} a="middle" c={C.muted} s={0.78}>{label.split(' ').slice(2).join(' ')}</T>
      </g>)}
      <T x={460} y={34} a="end" c={C.text}>value x³ − 3tx = −0.707</T>
    </Svg>
  </Figure>;
}

export function D17() {
  const s = useContext(L4), rho = s.rho, second = Math.sqrt(Math.max(0, 1 - rho * rho));
  const X = lin([-1.2, 1.2], [60, 300]), Y = lin([-1.2, 1.2], [210, 10]);
  return <Figure id="D17" label="Two independent driver axes, and the two coefficient rows that mix them into the states X and Y">
    <Svg label={`Row X = (1, 0); row Y = (${fmt(rho)}, ${fmt(second)}); covariance rate ${fmt(rho)}`} w={400} h={230}>
      <Arrow x1={X(0)} y1={Y(0)} x2={X(1.15)} y2={Y(0)} c={C.noise} d={DASH.noise} w={1.5} />
      <Arrow x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(1.15)} c={C.second} d={DASH.second} w={1.5} />
      <T x={X(1.15)} y={Y(0) + 18} a="end" c={C.noise}>driver W₁</T><T x={X(0) + 6} y={Y(1.15) + 4} c={C.second}>driver W₂</T>
      <Arrow x1={X(0)} y1={Y(0)} x2={X(1)} y2={Y(0)} c={C.state} w={3} />
      <T x={X(1)} y={Y(0) + 36} a="end" c={C.state}>X row (1, 0)</T>
      <Arrow x1={X(0)} y1={Y(0)} x2={X(rho)} y2={Y(second)} c={C.drift} w={3} />
      <T x={X(rho) + 6} y={Y(second) - 6} c={C.drift}>Y row ({fmt(rho, 2)}, {fmt(second, 2)})</T>
      <L x1={X(rho)} y1={Y(second)} x2={X(rho)} y2={Y(0)} c={C.grey} d="2 3" w={1} />
    </Svg>
    <Key items={[{ plain: true, c: C.text, label: `Var X rate = 1, Var Y rate = ${fmt(rho * rho + second * second)}` }, { plain: true, c: C.state, label: `Cov rate = 1·${fmt(rho, 2)} + 0·${fmt(second, 2)} = ${fmt(rho)}` }]} />
    <FlowControls><FlowSlider name="mixing ρ" value={rho} min={-1} max={1} step={0.1} onChange={r => s.set({ rho: r })} /><button type="button" onClick={() => s.set({ rho: 0.6 })}>Reset</button></FlowControls>
    <FlowReadout className="ito-readout">The coefficient rows' dot product is the covariance rate: <strong>{fmt(rho)}</strong>.{Math.abs(rho) === 1 ? ' At ρ = ±1 the second row lies on the first: both states move with W₁ alone (rank one).' : ''}</FlowReadout>
  </Figure>;
}

export function D18() {
  const s = useContext(L4), rho = s.rho;
  const grid = (x0, title, cells, color) => <g>
    <T x={x0} y={30} c={C.muted} s={0.85}>{title}</T>
    {cells.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}>
      <rect x={x0 + j * 52} y={40 + i * 44} width={50} height={42} fill="#1d1d20" stroke={color(i, j)} strokeWidth={1.5} />
      <T x={x0 + j * 52 + 25} y={66 + i * 44} a="middle" c={color(i, j)}>{fmt(v, 2)}</T></g>))}
  </g>;
  const off = (i, j) => i !== j;
  return <Figure id="D18" label="The covariance matrix C, the Hessian of f = xy, and their entry-by-entry products whose half-sum gives the correction">
    <Svg label={`C off-diagonal ${fmt(rho)}, Hessian off-diagonal 1; half the sum of products is ${fmt(rho)}`} w={480} h={170}>
      {grid(14, 'C = BBᵀ', [[1, rho], [rho, 1]], (i, j) => off(i, j) ? C.state : C.drift)}
      <T x={134} y={92} c={C.text}>×</T>
      {grid(160, 'Hessian of xy', [[0, 1], [1, 0]], (i, j) => off(i, j) ? C.curve : C.grey)}
      <T x={280} y={92} c={C.text}>→</T>
      {grid(304, 'products', [[0, rho], [rho, 0]], (i, j) => off(i, j) ? C.state : C.grey)}
      <T x={14} y={160} c={C.state}>½ × ({fmt(rho, 2)} + {fmt(rho, 2)}) = {fmt(rho)} added to the drift of XY</T>
    </Svg>
  </Figure>;
}

export function D19() {
  const s = useContext(L4), rho = s.rho, X = lin([-2.2, 2.2], [40, 260]), Y = lin([-2.2, 2.2], [215, 15]);
  const pts = Math.abs(rho) < 1 ? Array.from({ length: 121 }, (_, i) => {
    const a = 2 * Math.PI * i / 120, u = Math.sqrt(1 + rho) * Math.cos(a), v = Math.sqrt(1 - rho) * Math.sin(a);
    return [X((u + v) / Math.SQRT2), Y((u - v) / Math.SQRT2)];
  }) : null;
  return <Figure id="D19" label="The unit contour of the joint law of the two normalized increments, with its axes along the diagonals">
    <Svg label={Math.abs(rho) < 1 ? `Ellipse with semi-axes ${fmt(Math.sqrt(1 + rho))} and ${fmt(Math.sqrt(1 - rho))}` : 'Rank one: all increments lie on a line'} w={300} h={230}>
      <L x1={X(-2.2)} y1={Y(0)} x2={X(2.2)} y2={Y(0)} /><L x1={X(0)} y1={Y(-2.2)} x2={X(0)} y2={Y(2.2)} />
      <T x={X(2.2)} y={Y(0) + 16} a="end" c={C.muted} s={0.85}>ΔX/√h</T><T x={X(0) + 6} y={Y(2.2) + 12} c={C.muted} s={0.85}>ΔY/√h</T>
      {pts ? <Path pts={pts} c={C.state} close /> : <>
        <L x1={X(-1.6)} y1={Y(-1.6 * rho)} x2={X(1.6)} y2={Y(1.6 * rho)} c={C.state} w={3} />
        <T x={X(1.6)} y={Y(1.6 * rho) - 8} c={C.state} s={0.85}>support line continues →</T></>}
      <L x1={X(-2)} y1={Y(-2)} x2={X(2)} y2={Y(2)} c={C.grey} d="2 3" w={1} /><L x1={X(-2)} y1={Y(2)} x2={X(2)} y2={Y(-2)} c={C.grey} d="2 3" w={1} />
    </Svg>
    <Key items={[{ plain: true, c: C.text, label: `eigenvalue 1 + ρ = ${fmt(1 + rho)} along (1, 1)` }, { plain: true, c: C.text, label: `eigenvalue 1 − ρ = ${fmt(1 - rho)} along (1, −1)` }]} />
  </Figure>;
}
