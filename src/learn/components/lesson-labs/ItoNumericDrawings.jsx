// §7–§8 drawings: one Euler–Maruyama step, the Milstein correction, common-noise
// grouping, method paths, positivity, the library array shape, error targets and stability.
import { useMemo, useState } from 'react';
import { FlowControls, FlowSlider, FlowChoice } from './LessonFlow.jsx';
import { C, DASH, fmt, Readout, niceTicks, plot, Axes, Svg, T, L, Arrow, Path, Mark, Figure, Key, lin, curvePts } from './ItoReadingPrimitives.jsx';
import { NumberField } from './ItoFoundationDrawings.jsx';
import { growthPath, brownianIncrements, groupIncrements, gbmErrorMoments, sampledErrors } from '../../data/ito-sde-models.js';
import { emMeanSquareFactor } from '../../data/ito-reading-models.js';

const Reset = ({ onClick }) => <button type="button" onClick={onClick}>Reset</button>;

/* ---------- L9 early step family (D34, D35) ---------- */
export function useStepFamily() {
  const [s, setS] = useState({ h: 0.25, dw: -0.2, sigma: 0.3 });
  return { ...s, set: p => setS(v => ({ ...v, ...p })), reset: () => setS({ h: 0.25, dw: -0.2, sigma: 0.3 }) };
}
function StepRuler({ s, milstein, n = false, W = 480 }) {
  const y = 1, mu = 0.4, drift = mu * y * s.h, noise = s.sigma * y * s.dw, corr = 0.5 * s.sigma * s.sigma * y * (s.dw * s.dw - s.h);
  const em = y + drift + noise, mil = em + corr;
  // The ruler always holds the start, both tips and both new states, over the full ranges of h, σ and ΔW.
  const ends = [1, 1 + drift, em, ...(milstein ? [mil] : [])], lo = Math.min(0.2, ...ends.map(v => v - 0.15)), hi = Math.max(1.8, ...ends.map(v => v + 0.15));
  const m = n ? 20 : 40, X = lin([lo, hi], [m, W - m]), ticks = niceTicks(lo, hi, 4);
  return <>
    <L x1={m} y1={140} x2={W - m} y2={140} />
    {ticks.map(v => <T key={v} x={X(v)} y={162} a="middle" c={C.muted} s={0.85}>{fmt(v)}</T>)}
    <Arrow x1={X(1)} y1={50} x2={X(1 + drift)} y2={50} c={C.drift} /><T x={X(1)} y={38} c={C.drift} s={0.9} fit={W}>μyh = {fmt(drift)}</T>
    <Arrow x1={X(1 + drift)} y1={82} x2={X(em)} y2={82} c={C.noise} d={DASH.noise} /><T x={X(em) + (noise < 0 ? -6 : 6)} y={74} a={noise < 0 ? 'end' : 'start'} c={C.noise} s={0.9} fit={W}>σyΔW = {fmt(noise)}</T>
    {milstein && <><Arrow x1={X(em)} y1={114} x2={X(mil)} y2={114} c={C.curve} w={3} />
      <T x={X(mil) + (corr < 0 ? -6 : 6)} y={106} a={corr < 0 ? 'end' : 'start'} c={C.curve} s={n ? 0.8 : 0.9} fit={W}>½σ²y(ΔW² − h) = {fmt(corr, 5)}</T></>}
    <circle cx={X(1)} cy={140} r={6} fill="#141414" stroke={C.state} strokeWidth={2.5} />
    <Mark x={X(em)} y={140} shape="square" c={C.noise} /><T x={X(em)} y={186} a="middle" c={C.noise} fit={W}>EM {fmt(em, 5)}</T>
    {milstein && <><Mark x={X(mil)} y={140} shape="triangle" c={C.second} /><T x={X(mil)} y={210} a="middle" c={C.second} fit={W}>Milstein {fmt(mil, 5)}</T></>}
  </>;
}
export function D34({ family }) {
  const s = family;
  return <Figure id="D34" label="One Euler–Maruyama step: coefficients frozen at the start, a drift arrow and a noise arrow, and the new state">
    <Svg label={`From 1, drift ${fmt(0.4 * s.h)} and noise ${fmt(0.3 * s.dw)} give ${fmt(1 + 0.4 * s.h + 0.3 * s.dw, 5)}`} w={480} h={262} narrow={{ h: 262 }}>{({ narrow: n, W }) => <>
      <StepRuler s={{ ...s, sigma: 0.3 }} n={n} W={W} />
      <L x1={n ? 20 : 40} y1={236} x2={(n ? 20 : 40) + 200} y2={236} /><L x1={n ? 20 : 40} y1={229} x2={n ? 20 : 40} y2={243} c={C.state} w={3} /><L x1={(n ? 20 : 40) + 200} y1={229} x2={(n ? 20 : 40) + 200} y2={243} />
      <T x={n ? 20 : 40} y={258} c={C.state} s={0.85}>{n ? 'coefficients read at the start' : 'coefficients read here (start of step)'}</T>
    </>}</Svg>
    <FlowControls>
      <FlowSlider name="step h" value={s.h} min={0.0625} max={1} step={0.0625} onChange={h => s.set({ h })} />
      <FlowSlider name="increment ΔW" value={s.dw} min={-2.5} max={2.5} step={0.05} onChange={dw => s.set({ dw })} />
      <Reset onClick={s.reset} />
    </FlowControls>
  </Figure>;
}
export function D35({ family }) {
  const s = family, corr = 0.5 * s.sigma * s.sigma * (s.dw * s.dw - s.h);
  return <Figure id="D35" label="The same step with the Milstein correction added: half sigma squared y times the squared increment minus h">
    <Svg label={`Milstein correction ${fmt(corr, 5)}; endpoint ${fmt(1 + 0.4 * s.h + s.sigma * s.dw + corr, 5)}`} w={480} h={222} narrow={{ h: 222 }}>{({ narrow: n, W }) =>
      <StepRuler s={s} milstein n={n} W={W} />}</Svg>
    <FlowControls>
      <FlowSlider name="volatility σ" value={s.sigma} min={0} max={1.2} step={0.05} onChange={sigma => s.set({ sigma })} />
      <FlowSlider name="increment ΔW" value={s.dw} min={-2.5} max={2.5} step={0.05} onChange={dw => s.set({ dw })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <Readout>The correction is <strong>{fmt(corr, 5)}</strong>.{s.dw === 0 ? ' Even with ΔW = 0 it is −½σ²yh: the expected square of the shock is still h.' : ''}</Readout>
  </Figure>;
}

export function D36() {
  const fine = [0.3, -0.1, 0.2, -0.4], coarse = [0.2, -0.2], Y = lin([-0.5, 0.5], [150, 40]);
  return <Figure id="D36" label="Four fine increments summed in pairs into two coarse increments of the same path">
    <Svg label="0.3 and −0.1 sum to 0.2; 0.2 and −0.4 sum to −0.2; the total stays 0" w={480} h={230} narrow={{ h: 230 }}>{({ narrow: n, W }) => {
      const fx = k => (n ? 30 : 60) + k * (n ? 38 : 50), cx = k => (n ? 196 : 300) + k * (n ? 64 : 90);
      return <>
        <L x1={n ? 10 : 40} y1={Y(0)} x2={W - (n ? 10 : 40)} y2={Y(0)} />
        {fine.map((v, k) => <g key={k}><Arrow x1={fx(k)} y1={Y(0)} x2={fx(k)} y2={Y(v)} c={C.grey} w={2.5} />
          <T x={fx(k)} y={v >= 0 ? Y(v) - 6 : Y(v) + 16} a="middle" c={C.grey} s={0.85}>{fmt(v)}</T>
          <L x1={fx(k)} y1={176} x2={cx(Math.floor(k / 2))} y2={196} c={C.grey} d="2 3" w={1} /></g>)}
        <T x={fx(0)} y={30} c={C.muted} s={0.85}>{n ? 'fine, h = 0.25' : 'fine h = 0.25'}</T>
        {coarse.map((v, k) => <g key={k}><Arrow x1={cx(k)} y1={Y(0)} x2={cx(k)} y2={Y(v)} c={C.state} w={3.5} />
          <T x={cx(k) + 8} y={v >= 0 ? Y(v) : Y(v) + 10} c={C.state} s={n ? 0.85 : 1} fit={W}>{fmt(v)}</T></g>)}
        <T x={n ? W - 6 : 300} y={n ? 8 : 30} a={n ? 'end' : 'start'} c={C.muted} s={0.85}>{n ? 'coarse, h = 0.5' : 'coarse h = 0.5'}</T>
        <T x={n ? W - 6 : 300} y={214} a={n ? 'end' : 'start'} c={C.text} s={0.85}>totals: 0 = 0</T>
      </>;
    }}</Svg>
    <Key items={[{ c: C.grey, d: '2 3', label: 'each dotted pair joins two fine increments into one coarse increment' }]} />
  </Figure>;
}

export function D37() {
  const mu = 0.4, sigma = 0.3, [n, setN] = useState(16), [seed, setSeed] = useState(5), [cursor, setCursor] = useState(8);
  const fine = useMemo(() => brownianIncrements({ seed, steps: 256, horizon: 1 }), [seed]);
  const path = useMemo(() => growthPath({ mu, sigma, initial: 1, horizon: 1, increments: groupIncrements(fine, 256 / n) }), [mu, sigma, n, fine]);
  const exactFine = useMemo(() => growthPath({ mu, sigma, initial: 1, horizon: 1, increments: fine }), [mu, sigma, fine]);
  const c = Math.min(cursor, n), row = path.rows[c], all = path.rows.flatMap(r => [r.exact, r.euler, r.milstein]);
  return <Figure id="D37" label="Exact, Euler–Maruyama and Milstein paths on the same Brownian path; one selected step shows its increment">
    <Svg label={`With ${n} steps the endpoints are exact ${fmt(path.rows.at(-1).exact)}, EM ${fmt(path.rows.at(-1).euler)}, Milstein ${fmt(path.rows.at(-1).milstein)}`} w={480} h={240} narrow={{ h: 240 }}>{({ narrow: nn, W }) => {
      const p = plot({ x: nn ? 46 : 56, y: 18, w: nn ? W - 60 : 380, h: 170, xd: [0, 1], yd: [Math.min(...all, 0.5) - 0.05, Math.max(...all) + 0.05] });
      return <>
        <Axes p={p} xt={[0, 0.5, 1]} xl="time" yl="y" />
        <Path pts={exactFine.rows.map(r => [p.X(r.time), p.Y(r.exact)])} c={C.drift} w={1.5} />
        <Path pts={path.rows.map(r => [p.X(r.time), p.Y(r.euler)])} c={C.noise} d={DASH.noise} />
        <Path pts={path.rows.map(r => [p.X(r.time), p.Y(r.milstein)])} c={C.second} d={DASH.dashdot} />
        {path.rows.map(r => <g key={r.index}><Mark x={p.X(r.time)} y={p.Y(r.exact)} r={n > 64 ? 1.5 : 3} c={C.drift} />
          {n <= 64 && <><Mark x={p.X(r.time)} y={p.Y(r.euler)} shape="square" r={3} c={C.noise} /><Mark x={p.X(r.time)} y={p.Y(r.milstein)} shape="triangle" r={3} c={C.second} /></>}</g>)}
        <L x1={p.X(row.time)} y1={18} x2={p.X(row.time)} y2={188} c={C.state} d="2 3" w={1} />
      </>;
    }}</Svg>
    <Key items={[{ c: C.drift, label: 'exact GBM path' }, { c: C.noise, d: DASH.noise, label: 'Euler–Maruyama (squares)' }, { c: C.second, d: DASH.dashdot, label: 'Milstein (triangles)' }, { c: C.state, d: '2 3', label: 'selected step' }]} />
    <FlowControls>
      <FlowChoice label="steps n" options={[4, 16, 64, 256].map(v => [v, String(v)])} value={n} onChange={v => { setN(v); setCursor(k => Math.min(k, v)); }} />
      <FlowSlider name="selected step" value={c} min={1} max={n} step={1} format={v => String(v)} onChange={setCursor} />
      <button type="button" onClick={() => setSeed(v => v % 2147483647 + 1)}>New path (seed {seed})</button>
      <Reset onClick={() => { setN(16); setSeed(5); setCursor(8); }} />
    </FlowControls>
    <Readout>Step {c}: ΔW = <strong>{fmt(row.increment)}</strong> (the sum of {256 / n} fine increments); EM multiplier 1 + μh + σΔW = <strong>{fmt(1 + mu / n + sigma * row.increment)}</strong>. Endpoints: exact <strong>{fmt(path.rows.at(-1).exact)}</strong>, EM <strong>{fmt(path.rows.at(-1).euler)}</strong>, Milstein <strong>{fmt(path.rows.at(-1).milstein)}</strong>.</Readout>
  </Figure>;
}

export function D38() {
  const em = 1 + 0.4 - 0.8 * 2.5, exact = Math.exp(0.08 - 2);
  return <Figure id="D38" label="One coarse step from 1 with a large negative shock: Euler–Maruyama goes negative while the exact step stays positive">
    <Svg label={`EM gives ${fmt(em)}; exact gives exp(−1.92) = ${fmt(exact)}`} w={480} h={150} narrow={{ h: 150 }}>{({ narrow: n, W }) => {
      const X = lin([-1, 1.6], n ? [20, W - 20] : [40, 440]);
      return <>
        <L x1={X(-1)} y1={80} x2={X(1.6)} y2={80} />
        {[-1, -0.5, 0, 0.5, 1, 1.5].map(v => <T key={v} x={X(v)} y={100} a="middle" c={C.muted} s={0.85}>{fmt(v)}</T>)}
        <L x1={X(0)} y1={60} x2={X(0)} y2={90} c={C.grey} w={2} d="3 3" /><T x={X(0)} y={52} a="middle" c={C.muted} s={0.85}>0</T>
        <circle cx={X(1)} cy={80} r={6} fill="#141414" stroke={C.state} strokeWidth={2.5} /><T x={X(1)} y={60} a="middle" c={C.state} s={0.85}>start 1</T>
        <Mark x={X(em)} y={80} shape="square" c={C.noise} /><T x={X(em)} y={124} a="middle" c={C.noise} s={n ? 0.85 : 1} fit={W}>EM {fmt(em)}</T>
        <Mark x={X(exact)} y={80} c={C.drift} /><T x={X(exact)} y={144} a="middle" c={C.drift} s={n ? 0.85 : 1} fit={W}>exact {fmt(exact)}</T>
      </>;
    }}</Svg>
  </Figure>;
}

export function D39() {
  const B = [[1, 0.3], [-0.2, 0.7]], dw = [0.2, -0.1], out = B.map(r => r[0] * dw[0] + r[1] * dw[1]);
  const cell = (x, y, v, c) => <g><rect x={x} y={y} width={56} height={40} fill="#1d1d20" stroke={c} strokeWidth={1.5} /><T x={x + 28} y={y + 25} a="middle" c={c}>{fmt(v)}</T></g>;
  return <Figure id="D39" label="The state-by-driver diffusion matrix times the driver increment column gives the state increment">
    <Svg label="B = [[1, 0.3], [−0.2, 0.7]] times ΔW = (0.2, −0.1) gives (0.17, −0.11)" w={480} h={200} narrow={{ h: 226 }}>{({ narrow: n }) => {
      const bx = n ? 4 : 40, wx = n ? 140 : 196, ox = n ? 228 : 296;
      return <>
        <T x={bx} y={n ? 6 : 28} c={C.muted} s={0.85}>B [state, driver]</T>
        {B.map((r, i) => r.map((v, j) => <g key={`${i}${j}`}>{cell(bx + j * 58, 40 + i * 42, v, j === 0 ? C.noise : C.second)}</g>))}
        <T x={n ? 122 : 170} y={88} c={C.text}>×</T>
        <T x={wx + 4} y={28} c={C.muted} s={0.85}>ΔW</T>
        {dw.map((v, j) => <g key={j}>{cell(wx, 40 + j * 42, v, j === 0 ? C.noise : C.second)}</g>)}
        <T x={n ? 204 : 270} y={88} c={C.text}>=</T>
        {out.map((v, i) => <g key={i}>{cell(ox, 40 + i * 42, v, C.state)}</g>)}
        <T x={ox + 4} y={28} c={C.muted} s={0.85}>ΔX</T>
        <T x={bx} y={156} c={C.noise} s={0.85}>{n ? '' : 'row 1: '}1·0.2 + 0.3·(−0.1) = 0.17</T>
        <T x={bx} y={178} c={C.second} s={0.85}>{n ? '' : 'row 2: '}−0.2·0.2 + 0.7·(−0.1) = −0.11</T>
        <T x={bx} y={n ? 214 : 196} c={C.muted} s={0.85}>{n ? 'increments: [steps, drivers]' : 'increment array shape: [steps, drivers]'}</T>
      </>;
    }}</Svg>
  </Figure>;
}

export function D40() {
  const X = [1, 2, 3, 4], Yv = [1.1, 1.8, 3.1, 4];
  return <Figure id="D40" label="Four paired endpoints: exact on one ruler, approximate on another, joined by their errors; signed errors cancel but squared errors do not">
    <Svg label="Errors 0.1, −0.2, 0.1, 0: mean bias 0, mean squared error 0.015, RMS 0.1225" w={480} h={166} narrow={{ h: 166 }}>{({ narrow: n, W }) => {
      const x0 = n ? 92 : 124, R = lin([0.5, 4.5], [x0, W - (n ? 8 : 16)]);
      return <>
        <L x1={x0} y1={50} x2={R(4.5)} y2={50} /><L x1={x0} y1={130} x2={R(4.5)} y2={130} />
        <T x={x0 - 8} y={54} a="end" c={C.drift} s={0.85}>exact X</T><T x={x0 - 8} y={134} a="end" c={C.noise} s={0.85}>{n ? 'approx Y' : 'approx. Y'}</T>
        {X.map((x, i) => <g key={i}><Mark x={R(x)} y={50} c={C.drift} /><Mark x={R(Yv[i])} y={130} shape="square" c={C.noise} />
          <L x1={R(x)} y1={50} x2={R(Yv[i])} y2={130} c={C.grey} d="2 3" w={1} />
          <T x={R(Yv[i])} y={156} a="middle" c={C.state} s={0.85}>{fmt(Yv[i] - x)}</T></g>)}
      </>;
    }}</Svg>
    <Key items={[{ plain: true, c: C.text, label: 'mean error 0 · mean squared error 0.015 · RMS 0.1225 · second-moment bias 0.015' }]} />
  </Figure>;
}

export function D41() {
  const mu = 0.4, sigma = 0.6, h = 0.25, EA = 1 + mu * h, EB = Math.exp(mu * h), EA2 = EA * EA + sigma * sigma * h, EB2 = Math.exp((2 * mu + sigma * sigma) * h), EAB = EB * (EA + sigma * sigma * h);
  const rows = [['mean', EA, EB], ['second moment', EA2, EB2], ['cross E[AB]', EAB, null]], Y = lin([0, 1.5], [180, 34]);
  return <Figure id="D41" label="One step's numerical multiplier A and exact multiplier B share the same increment; their means, second moments and cross moment">
    <Svg label={`E A = ${fmt(EA)}, E B = ${fmt(EB)}, E A² = ${fmt(EA2)}, E B² = ${fmt(EB2)}, E AB = ${fmt(EAB)}`} w={480} h={214} narrow={{ h: 232 }}>{({ narrow: n, W }) => {
      const gx = i => (n ? 24 : 60) + i * (n ? 92 : 140);
      return <>
        {[0, 1, 2, 3].map(k => <g key={k}><rect x={(n ? 10 : 40) + k * 30} y={6} width={26} height={20} fill="none" stroke={C.grey} /><T x={(n ? 23 : 53) + k * 30} y={21} a="middle" c={C.muted} s={0.75}>{k + 1}</T></g>)}
        <L x1={n ? 10 : 40} y1={Y(0)} x2={W - (n ? 10 : 20)} y2={Y(0)} />
        {rows.map(([label, a, b], i) => <g key={label}>
          <rect x={gx(i)} width={26} y={Y(a)} height={Y(0) - Y(a)} fill={C.noise} opacity={0.8} />
          <T x={gx(i) + 13} y={Y(a) - 6} a="middle" c={C.noise} s={0.8}>{fmt(a)}</T>
          {b !== null && <><rect x={gx(i) + 30} width={26} y={Y(b)} height={Y(0) - Y(b)} fill={C.drift} opacity={0.8} />
            <T x={gx(i) + 43} y={Y(b) - 22} a="middle" c={C.drift} s={0.8}>{fmt(b)}</T></>}
          {n ? label.split(' ').map((part, k) => <T key={k} x={gx(i)} y={202 + k * 20} c={C.muted} s={0.8}>{part}</T>)
            : <T x={gx(i)} y={204} c={C.muted} s={0.8}>{label}</T>}
        </g>)}
      </>;
    }}</Svg>
    <Key items={[{ c: C.noise, fill: 0.8, label: 'numerical multiplier A = 1 + μh + σΔW' }, { c: C.drift, fill: 0.8, label: 'exact multiplier B = e^((μ−σ²/2)h + σΔW), same ΔW' },
      { plain: true, c: C.text, label: 'The boxes 1–4 are four steps, each with its own independent ΔW; over n such steps every moment of the product is the n-th power.' }]} />
  </Figure>;
}

export function D42() {
  const [mu, setMu] = useState(0.4), [sigma, setSigma] = useState(0.6), [n, setN] = useState(16);
  const ns = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
  const data = useMemo(() => ns.map(k => ({ n: k, em: gbmErrorMoments({ mu, sigma, steps: k, method: 'euler' }), mil: gbmErrorMoments({ mu, sigma, steps: k, method: 'milstein' }) })), [mu, sigma]);
  const lg = v => Math.log10(v), vals = data.flatMap(d => [d.em.rms, d.mil.rms, Math.abs(d.em.meanBias)]).filter(v => v > 0);
  const sel = data.find(d => d.n === n), zeros = data.filter(r => r.em.meanBias === 0), rmsZero = data.filter(r => r.em.rms === 0);
  return <Figure id="D42" label="Exact terminal RMS errors of Euler–Maruyama and Milstein and the magnitude of the first-moment bias, against step size on log axes">
    <Svg label={`At n = ${n}: EM RMS ${fmt(sel.em.rms, 6)}, Milstein RMS ${fmt(sel.mil.rms, 6)}, signed bias ${fmt(sel.em.meanBias, 8)}`} w={480} h={250} narrow={{ h: 250 }}>{({ narrow: nn, W }) => {
      // With μ = σ = 0 every error is exactly 0: nothing has a log coordinate, so keep a fixed empty range and use the zero strip.
      const p = plot({ x: nn ? 56 : 70, y: 18, w: nn ? W - 70 : 360, h: 160, xd: [lg(1 / 512) - 0.1, 0.1], yd: vals.length ? [Math.floor(lg(Math.min(...vals))), Math.ceil(lg(Math.max(...vals)))] : [-3, 0] });
      const line = (f, c, d, shape) => <g>
        <Path pts={data.filter(r => f(r) > 0).map(r => [p.X(lg(1 / r.n)), p.Y(lg(f(r)))])} c={c} d={d} />
        {data.map(r => f(r) > 0 ? <Mark key={r.n} x={p.X(lg(1 / r.n))} y={p.Y(lg(f(r)))} shape={shape} r={r.n === n ? 5 : 3} c={c} ring={r.n === n ? C.state : undefined} /> : null)}
      </g>;
      return <>
        <Axes p={p} xt={[lg(1 / 256), lg(1 / 16), 0]} yt={vals.length ? [p.box.yd[0], p.box.yd[1]] : []} xl="log₁₀ h" yl="log₁₀ error" digits={2} />
        {line(r => r.em.rms, C.noise, DASH.noise, 'square')}
        {line(r => r.mil.rms, C.second, DASH.dashdot, 'triangle')}
        {line(r => Math.abs(r.em.meanBias), C.state, undefined, 'circle')}
        {zeros.length > 0 && <g>
          <L x1={p.X(lg(1 / 512) - 0.1)} y1={238} x2={p.X(0.1)} y2={238} c={C.state} d="2 3" w={1} />
          <T x={p.box.x - 4} y={242} a="end" c={C.state} s={0.8}>bias 0</T>
          {zeros.map(r => <Mark key={r.n} x={p.X(lg(1 / r.n))} y={238} r={r.n === n ? 5 : 3} c={C.state} ring={r.n === n ? '#fff' : undefined} />)}
          {rmsZero.map(r => <g key={'z' + r.n}><Mark x={p.X(lg(1 / r.n)) - 7} y={238} shape="square" r={2.5} c={C.noise} /><Mark x={p.X(lg(1 / r.n)) + 7} y={238} shape="triangle" r={2.5} c={C.second} /></g>)}
        </g>}
      </>;
    }}</Svg>
    <Key items={[{ c: C.noise, d: DASH.noise, label: 'EM RMS error (slope ½)' }, { c: C.second, d: DASH.dashdot, label: 'Milstein RMS error (slope 1)' }, { c: C.state, label: '|E Y − E X|, the first-moment bias (slope 1)' },
      ...(zeros.length > 0 ? [{ plain: true, c: C.state, label: rmsZero.length ? 'Every error is exactly 0 at every h, which has no log coordinate: the bias and both RMS errors sit on the zero strip at the bottom.' : 'The first-moment bias is exactly 0 at every h, which has no log coordinate: its points sit on the zero strip at the bottom.' }] : [])]} />
    <FlowControls>
      <FlowSlider name="drift μ" value={mu} min={-0.5} max={1} step={0.05} onChange={setMu} />
      <FlowSlider name="volatility σ" value={sigma} min={0} max={1.2} step={0.05} onChange={setSigma} />
      <FlowChoice label="steps n" options={ns.map(v => [v, String(v)])} value={n} onChange={setN} />
      <Reset onClick={() => { setMu(0.4); setSigma(0.6); setN(16); }} />
    </FlowControls>
    <Readout>At n = <strong>{n}</strong>: signed bias E Y − E X = <strong>{fmt(sel.em.meanBias, 8)}</strong> ({sel.em.meanBias < 0 ? 'EM underestimates the mean' : sel.em.meanBias > 0 ? 'EM overestimates the mean' : 'no first-moment error'}); its plotted magnitude is <strong>{fmt(Math.abs(sel.em.meanBias), 8)}</strong>. RMS: EM <strong>{fmt(sel.em.rms, 6)}</strong>, Milstein <strong>{fmt(sel.mil.rms, 6)}</strong>.{sigma === 0 ? (mu === 0 ? ' With μ = σ = 0 every error is exactly 0, so no curve has a log coordinate; the bias points sit on the zero strip.' : ' With σ = 0 the problem is an ODE: EM equals Milstein and every path has the same error, so all three curves coincide and only the amber one shows.') : ''}</Readout>
  </Figure>;
}

export function D43() {
  const [m, setM] = useState(256), [done, setDone] = useState(() => sampledErrors({ steps: 16, samples: 256 }));
  const a = done.analytic;
  return <Figure id="D43" label="Sampled paired errors from a finite run: the estimated bias and mean squared error with two standard errors, beside their exact values">
    <Svg label={`${done.samples} paths: bias ${fmt(done.bias, 5)} ± ${fmt(2 * done.biasStandardError, 5)}; MSE ${fmt(done.mse, 5)} ± ${fmt(2 * done.mseStandardError, 5)}`} w={480} h={200} narrow={{ h: 200 }}>{({ narrow: n, W }) => {
      const x0 = n ? 20 : 70, x1 = n ? W - 20 : 430, B = lin([-0.06, 0.06], [x0, x1]), S = lin([0, 0.09], [x0, x1]);
      return <>
        <T x={x0} y={26} c={C.muted} s={0.85}>bias (state units)</T>
        <L x1={x0} y1={56} x2={x1} y2={56} />
        <L x1={B(done.bias - 2 * done.biasStandardError)} y1={56} x2={B(done.bias + 2 * done.biasStandardError)} y2={56} c={C.state} w={4} />
        <Mark x={B(done.bias)} y={56} c={C.state} /><Mark x={B(a.meanBias)} y={56} shape="diamond" c={C.drift} />
        <T x={B(a.meanBias)} y={80} a="middle" c={C.drift} s={0.8} fit={W}>exact {fmt(a.meanBias, 5)}</T>
        <T x={x0} y={116} c={C.muted} s={0.85}>{n ? 'MSE (squared state units)' : 'mean squared error (squared state units)'}</T>
        <L x1={x0} y1={146} x2={x1} y2={146} />
        <L x1={S(Math.max(0, done.mse - 2 * done.mseStandardError))} y1={146} x2={S(done.mse + 2 * done.mseStandardError)} y2={146} c={C.state} w={4} />
        <Mark x={S(done.mse)} y={146} c={C.state} /><Mark x={S(a.mse)} y={146} shape="diamond" c={C.drift} />
        <T x={S(a.mse)} y={170} a="middle" c={C.drift} s={0.8} fit={W}>exact {fmt(a.mse, 5)}</T>
      </>;
    }}</Svg>
    <FlowControls>
      <FlowChoice label="paths M" options={[16, 64, 256, 1024].map(v => [v, String(v)])} value={m} onChange={setM} />
      <button type="button" onClick={() => setDone(sampledErrors({ steps: 16, samples: m }))}>Run {m} paths</button>
    </FlowControls>
    <Readout>Shown: the completed run with <strong>{done.samples}</strong> paths, 16 steps, μ = 0.4, σ = 0.6, seed 13.{done.samples !== m ? ` Press Run to use ${m} paths.` : ''} RMS estimate √MSE = <strong>{fmt(done.rms, 5)}</strong>; the MSE's standard error is in squared units and cannot be attached to the RMS directly.</Readout>
  </Figure>;
}

export function D44() {
  const [h, setH] = useState(0.5), factor = emMeanSquareFactor(1, 1, h);
  return <Figure id="D44" label="The mean-square stability plane: horizontal u = λh, vertical v = σ²h; the exact boundary v = 2u, the Euler–Maruyama boundary v = 2u − u², and the step-size ray for λ = σ = 1">
    <Svg label={`At h = ${fmt(h)} the point is (${fmt(h)}, ${fmt(h)}); Euler–Maruyama multiplies the second moment by ${fmt(factor)}`} w={480} h={244} narrow={{ h: 244 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 46 : 60, y: 18, w: n ? W - 66 : 340, h: 180, xd: [0, 2.2], yd: [0, 2.2] });
      const region = [...curvePts(p, u => 2 * u - u * u, [0, 2]), [p.X(2), p.Y(0)]];
      return <>
        <Axes p={p} xt={[0, 1, 2]} yt={[0, 1, 2]} xl="u = λh" yl="v = σ²h" digits={2} />
        <Path pts={region} fill={C.noise} o={0.18} close />
        <Path pts={curvePts(p, u => 2 * u - u * u, [0, 2])} c={C.noise} d={DASH.noise} />
        <Path pts={curvePts(p, u => Math.min(2 * u, 2.2), [0, 1.1], 2)} c={C.drift} w={2} />
        <Path pts={curvePts(p, u => u, [0, 2.2], 2)} c={C.state} d="2 4" w={1.5} />
        <Mark x={p.X(h)} y={p.Y(h)} c={C.state} ring="#fff" />
      </>;
    }}</Svg>
    <Key items={[{ c: C.drift, label: 'exact equation stable below v = 2u' }, { c: C.noise, d: DASH.noise, label: 'EM stable inside v = 2u − u² (shaded)' }, { c: C.state, d: '2 4', label: 'step-size ray (h, h) for λ = σ = 1' }]} />
    <FlowControls><FlowSlider name="step h" value={h} min={0.05} max={2} step={0.05} onChange={setH} /><Reset onClick={() => setH(0.5)} /></FlowControls>
    <Readout>EM's second-moment factor (1 − λh)² + σ²h = <strong>{fmt(factor)}</strong>: {factor < 1 ? 'the second moment decays' : factor === 1 ? 'exactly critical' : 'the second moment grows'} at h = {fmt(h)}, although the exact equation (σ² = 1 &lt; 2λ = 2) is mean-square stable for every h.</Readout>
  </Figure>;
}

export function D45() {
  return <Figure id="D45" label="For λ = 0.25 and σ = 1: the mean-square rate is positive while the almost-sure path rate is negative">
    <Svg label="Mean-square rate −2λ + σ² = 0.5; almost-sure rate −λ − σ²/2 = −0.75" w={480} h={142} narrow={{ h: 142 }}>{({ narrow: n, W }) => {
      const m = n ? 20 : 60, R = lin([-1.2, 1.2], [m, W - (n ? 20 : 40)]);
      return [[50, 'mean-square rate −2λ + σ²', 0.5, C.noise], [110, 'almost-sure rate −λ − σ²/2', -0.75, C.state]].map(([y, label, v, c]) => <g key={label}>
        <L x1={m} y1={y} x2={R(1.2)} y2={y} /><L x1={R(0)} y1={y - 8} x2={R(0)} y2={y + 8} c={C.text} />
        <Mark x={R(v)} y={y} c={c} /><T x={R(v)} y={y - 12} a="middle" c={c}>{fmt(v)}</T>
        <T x={m} y={y + 24} c={C.muted} s={0.85}>{label}</T>
      </g>);
    }}</Svg>
    <Key items={[{ plain: true, c: C.muted, label: 'The tick marks rate 0: rates to its right grow, rates to its left decay.' }]} />
  </Figure>;
}
