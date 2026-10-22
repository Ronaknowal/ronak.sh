// §4–§6 drawings: exact growth, the Ornstein–Uhlenbeck law and its coupling,
// calculus conventions with the Wong–Zakai picture, and what a solution is.
import { createContext, useContext, useId, useMemo, useState } from 'react';
import { FlowControls, FlowSlider, FlowChoice } from './LessonFlow.jsx';
import { C, DASH, fmt, Readout, textWidth, plot, Axes, Svg, T, L, Arrow, Path, Mark, Figure, Key, lin, curvePts } from './ItoReadingPrimitives.jsx';
import { NumberField } from './ItoFoundationDrawings.jsx';
import { growthLaw, growthPath, brownianIncrements, ouLaw, ouNoiseMoments } from '../../data/ito-sde-models.js';
import { normalDensity, wongZakai, gridIncrements, cumulative } from '../../data/ito-reading-models.js';

const Reset = ({ onClick }) => <button type="button" onClick={onClick}>Reset</button>;
const lognormalDensity = (x, m, s2) => x <= 0 ? 0 : normalDensity(Math.log(x), m, s2) / x;

/* ---------- §4 GBM ---------- */
export function D20() {
  return <Figure id="D20" label="Exact growth through the log coordinate: start at log 1, add the corrected drift and the noise, then exponentiate">
    <Svg label="log x moves from 0 by −0.6 (drift) and 0 (noise) to −0.6; exp(−0.6) = 0.5488" w={480} h={210} narrow={{ h: 210 }}>{({ narrow: n, W }) => {
      const m = n ? 20 : 60, X = lin([-1.2, 0.4], [m, W - (n ? 20 : 40)]), G = v => X(Math.log(v));
      return <>
        <L x1={m} y1={70} x2={W - (n ? 20 : 40)} y2={70} />
        {[-1, -0.6, 0, 0.4].map(v => <g key={v}><L x1={X(v)} y1={66} x2={X(v)} y2={74} /><T x={X(v)} y={90} a="middle" c={C.muted} s={0.85}>{fmt(v)}</T></g>)}
        <T x={m} y={12} c={C.muted} s={0.85}>log-coordinate ruler: log x</T>
        <Arrow x1={X(0)} y1={50} x2={X(-0.6)} y2={50} c={C.drift} />
        <T x={X(-0.3)} y={44} a="middle" c={C.drift} s={n ? 0.85 : 1} fit={W}>(μ − σ²/2)T = −0.6</T>
        <T x={n ? X(0) : X(0) + 6} y={n ? 110 : 62} a={n ? 'middle' : 'start'} c={C.noise} s={0.85} fit={W}>σW_T = 0</T>
        <Mark x={X(0)} y={70} c={C.drift} /><Mark x={X(-0.6)} y={70} c={C.state} />
        <L x1={m} y1={160} x2={W - (n ? 20 : 40)} y2={160} />
        {[0.4, 0.5488, 1, 1.4].map(v => <g key={v}><L x1={G(v)} y1={156} x2={G(v)} y2={164} /><T x={G(v)} y={180} a={n && v === 0.4 ? 'end' : 'middle'} c={C.muted} s={0.85}>{fmt(v, 4)}</T></g>)}
        <T x={m} y={200} c={C.muted} s={0.85}>state x, log-spaced (never 0)</T>
        <Arrow x1={X(-0.6)} y1={76} x2={G(Math.exp(-0.6))} y2={152} c={C.state} d="4 3" />
        <T x={X(-0.6) + 8} y={n ? 134 : 120} c={C.state} s={n ? 0.85 : 1} fit={W}>exp(−0.6) = 0.5488116</T>
        <Mark x={G(1)} y={160} c={C.drift} /><Mark x={G(Math.exp(-0.6))} y={160} c={C.state} />
      </>;
    }}</Svg>
  </Figure>;
}

const L5 = createContext(null);
const L5_DEFAULT = { mu: 0.2, sigma: 1, horizon: 2, seed: 5, cursor: 0.5 };
export function L5State({ children }) {
  const [state, setState] = useState(L5_DEFAULT), [epoch, setEpoch] = useState(0);
  const value = useMemo(() => ({ ...state, epoch, set: p => setState(s => ({ ...s, ...p })), reset: () => { setState(L5_DEFAULT); setEpoch(e => e + 1); } }), [state, epoch]);
  return <L5.Provider value={value}>{children}</L5.Provider>;
}

export function D21() {
  const s = useContext(L5), law = growthLaw({ mu: s.mu, sigma: s.sigma, initial: 1, horizon: s.horizon });
  const sd = Math.sqrt(law.logVariance);
  const p = plot({ x: 50, y: 24, w: 170, h: 150, xd: [law.logMean - 3.5 * Math.max(sd, 0.2), law.logMean + 3.5 * Math.max(sd, 0.2)], yd: [0, sd > 0 ? 1.15 * normalDensity(0, 0, law.logVariance) : 1] });
  const top = Math.min(law.upper * 1.6, 12), q = plot({ x: 280, y: 24, w: 180, h: 150, xd: [0, Math.max(top, 1.5)], yd: [0, 1] });
  const peak = sd > 0 ? Math.max(...Array.from({ length: 300 }, (_, i) => lognormalDensity((i + 0.5) / 300 * q.box.xd[1], law.logMean, law.logVariance))) * 1.1 : 1;
  const qq = plot({ ...q.box, xd: q.box.xd, yd: [0, peak] });
  const marks = [['5th', law.lower, C.noise], ['median', law.median, C.drift], ['mean', law.mean, C.state], ['95th', law.upper, C.noise]];
  return <Figure id="D21" label="The law of growth at one time: a normal density for log x and the matching lognormal density for x, with median, mean and 5th and 95th percentiles">
    <Svg panels={[[0, 250], [250, 480]]} label={`Median ${fmt(law.median)}, mean ${fmt(law.mean)}, 5th percentile ${fmt(law.lower)}, 95th percentile ${fmt(law.upper)}`} w={480} h={240}>
      <Axes p={p} xl="log x" />
      <Axes p={qq} xl="x" />
      {law.atom ? <>
        <L x1={p.X(law.logMean)} y1={p.Y(0)} x2={p.X(law.logMean)} y2={p.Y(0.95)} c={C.state} w={3} />
        <L x1={qq.X(law.median)} y1={qq.Y(0)} x2={qq.X(law.median)} y2={qq.Y(peak * 0.95)} c={C.state} w={3} />
        {(() => { // two short lines on whichever side of the point mass has room
          const left = qq.X(law.median) + 8 + textWidth('point mass') > 478, x = qq.X(law.median) + (left ? -8 : 8), a = left ? 'end' : 'start';
          return <><T x={x} y={qq.Y(peak * 0.8)} a={a} c={C.state}>point mass</T><T x={x} y={qq.Y(peak * 0.8) + 22} a={a} c={C.state}>at {fmt(law.median)}</T></>; })()}
      </> : <>
        <Path pts={curvePts(p, v => normalDensity(v, law.logMean, law.logVariance), p.box.xd)} c={C.noise} />
        <Path pts={curvePts(qq, v => lognormalDensity(v, law.logMean, law.logVariance), [0.0001, qq.box.xd[1]], 300)} c={C.noise} />
        {marks.map(([label, v, c], i) => v <= qq.box.xd[1] && <g key={label}>
          <L x1={qq.X(v)} y1={qq.Y(0)} x2={qq.X(v)} y2={qq.Y(peak * (0.9 - 0.12 * i))} c={c} d={label === 'mean' ? undefined : '3 3'} w={1.5} />
          <T x={qq.X(v) + 3} y={qq.Y(peak * (0.9 - 0.12 * i)) - 3} c={c} s={0.8}>{label} {fmt(v, 3)}</T>
          <L x1={p.X(Math.log(v))} y1={p.Y(0)} x2={p.X(Math.log(v))} y2={p.Y(0) - 8} c={c} w={2} />
        </g>)}
      </>}
    </Svg>
    <FlowControls>
      <FlowSlider name="volatility σ" value={s.sigma} min={0} max={1.2} step={0.05} onChange={sigma => s.set({ sigma })} />
      <FlowSlider name="time T" value={s.horizon} min={0} max={4} step={0.0625} onChange={horizon => s.set({ horizon, cursor: Math.min(s.cursor, horizon) })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <Readout>At T = <strong>{fmt(s.horizon)}</strong>: median <strong>{fmt(law.median)}</strong>, mean <strong>{fmt(law.mean)}</strong>, middle 90% from <strong>{fmt(law.lower)}</strong> to <strong>{fmt(law.upper)}</strong>.{law.atom ? ' With σ = 0 or T = 0 the law is a single point.' : ''}</Readout>
  </Figure>;
}

export function D22() {
  const s = useContext(L5);
  const horizon = Math.max(s.horizon, 0.0625), path = useMemo(() => growthPath({ mu: s.mu, sigma: s.sigma, initial: 1, horizon, increments: brownianIncrements({ seed: s.seed, steps: 256, horizon }) }), [s.mu, s.sigma, horizon, s.seed]);
  const law = t => growthLaw({ mu: s.mu, sigma: s.sigma, initial: 1, horizon: t });
  const top = Math.min(Math.max(...path.rows.map(r => r.exact), law(horizon).upper) * 1.1, 30);
  const cursor = Math.min(s.cursor, horizon), row = path.rows[Math.round(cursor / horizon * 256)];
  const band = (p, key) => curvePts(p, t => Math.min(t === 0 ? 1 : law(Math.max(t, 0.0625))[key], top), [0, horizon], 64);
  return <Figure id="D22" label="One exact growth path under a fixed set of normal draws, with the pointwise mean and the 5th to 95th percentile curves">
    <Svg label={`At time ${fmt(cursor)} the path is at ${fmt(row.exact)}; the pointwise mean is ${fmt(law(Math.max(cursor, 0.0625)).mean)}`} w={480} h={244} narrow={{ h: 244 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 50 : 380, h: 180, xd: [0, horizon], yd: [0, top] }), R = p.box.x + p.box.w + 4;
      return <>
        <Axes p={p} xt={[0, horizon / 2, horizon]} yt={[0, ...(top > 12 ? [] : [1]), Math.round(top)].filter(v => v <= top)} xl="time t" yl="x" />
        <Path pts={band(p, 'upper')} c={C.noise} d={DASH.noise} /><Path pts={band(p, 'lower')} c={C.noise} d={DASH.noise} />
        <Path pts={band(p, 'mean')} c={C.drift} d={DASH.mean} w={2.5} /><Path pts={band(p, 'median')} c={C.drift} w={1.5} />
        {/* bands are clipped to the window by `band` */}
        <Path pts={path.rows.map(r => [p.X(r.time), p.Y(Math.min(r.exact, top))])} c={C.state} w={2} />
        <L x1={p.X(cursor)} y1={p.Y(0)} x2={p.X(cursor)} y2={p.Y(top)} c={C.grey} d="2 3" w={1} />
        <Mark x={p.X(cursor)} y={p.Y(Math.min(row.exact, top))} c={C.state} ring="#fff" />
        <T x={R} y={p.Y(Math.min(law(horizon).mean, top)) - 4} a="end" c={C.drift} s={0.85}>mean</T>
        <T x={R} y={Math.min(p.Y(law(horizon).median) + 14, p.Y(0) - 6)} a="end" c={C.drift} s={0.85}>median</T>
        {Math.abs(p.Y(Math.min(law(horizon).upper, top)) - p.Y(law(horizon).median)) > 34 && <T x={R} y={p.Y(Math.min(law(horizon).upper, top)) + 14} a="end" c={C.noise} s={0.85}>95th</T>}
      </>;
    }}</Svg>
    <FlowControls>
      <FlowSlider name="drift μ" value={s.mu} min={-0.5} max={1} step={0.05} onChange={mu => s.set({ mu })} />
      <FlowSlider name="time cursor" value={cursor} min={0} max={horizon} step={horizon / 64} onChange={c => s.set({ cursor: c })} />
      <NumberField key={`${s.epoch}-seed`} label="seed" value={s.seed} min={1} max={2147483647} integer onCommit={seed => s.set({ seed })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <Readout>The path's normal draws stay fixed while μ and σ change. At t = <strong>{fmt(cursor)}</strong> the path is <strong>{fmt(row.exact)}</strong>; the bands describe the law at each time separately, not a region that 90% of whole paths stay inside.</Readout>
  </Figure>;
}

export function D23() {
  const s = useContext(L5), typical = s.mu - s.sigma * s.sigma / 2;
  return <Figure id="D23" label="Two growth rates: the mean grows at μ while the typical path grows at μ − σ²/2; their curves over four time units">
    <Svg label={`Mean rate ${fmt(s.mu)}; typical (median) rate ${fmt(typical)}`} w={480} h={262} narrow={{ h: 262 }}>{({ narrow: n, W }) => {
      const R = lin([-1, 1], n ? [20, W - 20] : [60, 440]);
      const p = plot({ x: n ? 40 : 56, y: 98, w: n ? W - 50 : 380, h: 120, xd: [0, 4], yd: [0, Math.max(Math.exp(s.mu * 4), Math.exp(typical * 4), 1) * 1.05] }), right = p.box.x + p.box.w + 4;
      const clip = v => Math.max(-1, Math.min(1, v)), yMean = Math.max(p.Y(Math.exp(s.mu * 2)) - 22, p.box.y + 16);
      let yMedian = Math.min(p.Y(Math.exp(typical * 2)) + 30, p.box.y + p.box.h - 6);
      if (Math.abs(yMedian - yMean) < 22) yMedian = yMean + 22;
      return <>
        <L x1={R(-1)} y1={40} x2={R(1)} y2={40} />
        {[-1, 0, 1].map(v => <T key={v} x={R(v)} y={58} a="middle" c={C.muted} s={0.85}>{fmt(v)}</T>)}
        <Mark x={R(clip(s.mu))} y={40} c={C.drift} /><T x={R(clip(s.mu))} y={26} a="middle" c={C.drift} s={n ? 0.85 : 1} fit={W}>mean rate μ = {fmt(s.mu)}</T>
        <Mark x={R(clip(typical))} y={40} shape="square" c={C.state} /><T x={R(clip(typical))} y={82} a="middle" c={C.state} s={n ? 0.85 : 1} fit={W}>typical rate {fmt(typical)}</T>
        <Axes p={p} xt={[0, 2, 4]} xl="time" />
        <Path pts={curvePts(p, t => Math.exp(s.mu * t), [0, 4])} c={C.drift} d={DASH.mean} w={2.5} />
        <Path pts={curvePts(p, t => Math.exp(typical * t), [0, 4])} c={C.state} />
        <T x={p.X(2)} y={yMean} a="middle" c={C.drift} s={0.85}>mean e^(μt)</T>
        <T x={p.X(2)} y={yMedian} a="middle" c={C.state} s={0.85}>median e^((μ−σ²/2)t)</T>
      </>;
    }}</Svg>
  </Figure>;
}

/* ---------- §5 Ornstein–Uhlenbeck ---------- */
const L6 = createContext(null);
const L6_DEFAULT = { theta: 1, eta: 0.8, time: 1, m0: 1.5, v0: 0 };
export function L6State({ children }) {
  const [state, setState] = useState(L6_DEFAULT), [epoch, setEpoch] = useState(0);
  const value = useMemo(() => ({ ...state, epoch, set: p => setState(s => ({ ...s, ...p })), reset: () => { setState(L6_DEFAULT); setEpoch(e => e + 1); } }), [state, epoch]);
  return <L6.Provider value={value}>{children}</L6.Provider>;
}
const thetaEta = s => <>
  <FlowSlider name="restoring rate θ" value={s.theta} min={0} max={3} step={0.05} onChange={theta => s.set({ theta })} />
  <FlowSlider name="noise scale η" value={s.eta} min={0} max={1.2} step={0.05} onChange={eta => s.set({ eta })} />
</>;

export function D24() {
  const s = useContext(L6);
  return <Figure id="D24" label="Restoring drift arrows pointing toward the target 0 on a state ruler, and the exponential weight given to older noise">
    <Svg label={`Drift θ(m − x) at x = 1.5 is ${fmt(-s.theta * 1.5)}; a shock from time s is weighted by exp(−θ(1 − s))`} w={480} h={272} narrow={{ h: 272 }}>{({ narrow: n, W }) => {
      const X = lin([-2, 2], n ? [20, W - 20] : [40, 440]);
      const k = plot({ x: n ? 40 : 60, y: 136, w: n ? W - 56 : 380, h: 90, xd: [0, 1], yd: [0, 1.25] });
      return <>
        <L x1={X(-2)} y1={60} x2={X(2)} y2={60} />
        {[-2, -1, 0, 1, 2].map(v => <T key={v} x={X(v)} y={84} a="middle" c={C.muted} s={0.85}>{v}</T>)}
        <T x={X(0)} y={30} a="middle" c={C.drift}>target m = 0</T>
        {[-1.6, -0.8, 0.8, 1.5].map(x => <g key={x}>
          {s.theta > 0 && <Arrow x1={X(x)} y1={52} x2={X(x - s.theta * x * 0.25)} y2={52} c={C.drift} />}
          <Mark x={X(x)} y={60} r={x === 1.5 ? 6 : 3.5} c={x === 1.5 ? C.state : C.grey} />
        </g>)}
        <T x={X(1.5)} y={106} a="middle" c={C.state} s={0.85} fit={W}>current x = 1.5</T>
        <Axes p={k} xt={[0, 0.5, 1]} xl={n ? 'shock time s (now = 1)' : 'time s of a past shock (now = 1)'} />
        <Path pts={curvePts(k, v => s.eta === 0 ? 0 : Math.exp(-s.theta * (1 - v)), [0, 1])} c={C.noise} d={DASH.noise} />
        <T x={k.X(0)} y={k.Y(1.15)} c={C.noise} s={0.85}>{n ? 'weight e^(−θ(1−s))' : 'weight e^(−θ(1−s)) on the shock at s'}</T>
      </>;
    }}</Svg>
    <FlowControls>{thetaEta(s)}<Reset onClick={s.reset} /></FlowControls>
    <Readout>At x = 1.5 the drift is <strong>{fmt(-s.theta * 1.5)}</strong> per unit time; a shock from s = 0 keeps weight <strong>{fmt(s.eta === 0 ? 0 : Math.exp(-s.theta))}</strong> now.{s.theta === 0 ? ' With θ = 0 nothing pulls the state back: old shocks keep full weight.' : ''}{s.eta === 0 ? ' With η = 0 there is no noise, but the restoring pull remains.' : ''}</Readout>
  </Figure>;
}

export function D25() {
  const s = useContext(L6), law = ouLaw({ theta: s.theta, eta: s.eta, initial: s.m0, initialVariance: s.v0, time: s.time });
  const keep = s.v0 * Math.exp(-2 * s.theta * s.time), added = law.variance - keep;
  return <Figure id="D25" label="The OU law at one time: its density, its mean, and a variance budget split into retained initial variance and newly added noise variance">
    <Svg label={`Mean ${fmt(law.mean)}, variance ${fmt(law.variance)} = retained ${fmt(keep)} + added ${fmt(added)}`} w={480} h={238} narrow={{ h: 258 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 30 : 56, y: 20, w: n ? W - 50 : 380, h: 120, xd: [-3, 3], yd: [0, law.variance > 0 ? Math.min(1.2 * normalDensity(0, 0, law.variance), 4) : 1] });
      const b0 = n ? 20 : 56, B = lin([0, Math.max(law.variance, 0.5)], [b0, n ? W - 20 : 436]);
      return <>
        <Axes p={p} xt={[-3, 0, 3]} xl={n ? undefined : 'state x'} />
        {law.atom ? <><L x1={p.X(law.mean)} y1={p.Y(0)} x2={p.X(law.mean)} y2={p.Y(p.box.yd[1] * 0.9)} c={C.state} w={3} /><T x={p.X(law.mean) + 6} y={66} c={C.state} s={0.85} fit={W}>point mass</T></>
          : <Path pts={curvePts(p, v => normalDensity(v, law.mean, law.variance), [-3, 3], 240)} c={C.state} />}
        <L x1={p.X(law.mean)} y1={p.Y(0) + 4} x2={p.X(law.mean)} y2={p.Y(0) - 120} c={C.drift} d="3 3" w={1} />
        <T x={p.X(law.mean) + 4} y={30} c={C.drift} s={0.85} fit={W}>mean {fmt(law.mean)}</T>
        <rect x={b0} y={188} width={B(keep) - b0} height={18} fill={C.drift} opacity={0.8} />
        <rect x={B(keep)} y={188} width={B(law.variance) - B(keep)} height={18} fill={C.noise} opacity={0.8} />
        <T x={b0} y={182} c={C.muted} s={0.85}>variance {fmt(law.variance)} =</T>
        <T x={b0} y={228} c={C.drift} s={0.85}>retained v₀e^(−2θt) = {fmt(keep)}</T>
        <T x={n ? b0 : 436} y={n ? 250 : 228} a={n ? 'start' : 'end'} c={C.noise} s={0.85}>added noise {fmt(added)}</T>
      </>;
    }}</Svg>
    <FlowControls>
      <FlowSlider name="time t" value={s.time} min={0} max={4} step={0.125} onChange={time => s.set({ time })} />
      <FlowSlider name="initial mean m₀" value={s.m0} min={-2} max={2} step={0.25} onChange={m0 => s.set({ m0 })} />
      <FlowSlider name="initial variance v₀" value={s.v0} min={0} max={4} step={0.25} onChange={v0 => s.set({ v0 })} />
      <Reset onClick={s.reset} />
    </FlowControls>
  </Figure>;
}

export function D26() {
  const s = useContext(L6), times = [0, 1, 4];
  const laws = times.map(t => ouLaw({ theta: s.theta, eta: s.eta, initial: s.m0, initialVariance: s.v0, time: t }));
  const stationary = s.theta > 0 ? s.eta * s.eta / (2 * s.theta) : null;
  const spans = laws.map(l => [l.mean - 3 * Math.sqrt(l.variance), l.mean + 3 * Math.sqrt(l.variance)]);
  if (stationary !== null) spans.push([-3 * Math.sqrt(stationary), 3 * Math.sqrt(stationary)]);
  const lo = Math.min(...spans.map(x => x[0]), -1), hi = Math.max(...spans.map(x => x[1]), 1);
  const peak = Math.min(Math.max(...laws.filter(l => l.variance > 0).map(l => normalDensity(0, 0, l.variance)), stationary ? normalDensity(0, 0, stationary) : 0, 0.3) * 1.1, 3);
  const styles = [[C.grey, '3 3'], [C.drift, undefined], [C.state, undefined]];
  return <Figure id="D26" label="Three time slices of the OU law on one state axis beside the stationary law">
    <Svg label={stationary === null ? 'With θ = 0 there is no stationary probability law' : `Stationary law N(0, ${fmt(stationary)}); slices at t = 0, 1, 4`} w={480} h={234} narrow={{ h: 234 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 30 : 56, y: 18, w: n ? W - 50 : 380, h: 170, xd: [lo, hi], yd: [0, peak] });
      return <>
        <Axes p={p} xt={[Number(lo.toFixed(1)), 0, Number(hi.toFixed(1))]} xl="state x" />
        {laws.map((l, i) => l.atom
          ? <L key={i} x1={p.X(l.mean)} y1={p.Y(0)} x2={p.X(l.mean)} y2={p.Y(peak * 0.9)} c={styles[i][0]} w={3} d={styles[i][1]} />
          : <Path key={i} pts={curvePts(p, v => Math.min(normalDensity(v, l.mean, l.variance), peak), [lo, hi], 240)} c={styles[i][0]} d={styles[i][1]} />)}
        {stationary !== null && (stationary > 0
          ? <Path pts={curvePts(p, v => normalDensity(v, 0, stationary), [lo, hi], 240)} c={C.noise} d={DASH.noise} w={2.5} />
          : <L x1={p.X(0)} y1={p.Y(0)} x2={p.X(0)} y2={p.Y(peak * 0.95)} c={C.noise} d={DASH.noise} w={3} />)}
      </>;
    }}</Svg>
    <Key items={[...times.map((t, i) => ({ c: styles[i][0], d: styles[i][1], label: `t = ${t}${i === 0 && laws[0].atom ? ' (point mass)' : ''}` })),
      stationary === null ? { plain: true, c: C.muted, label: 'No stationary law is drawn: with θ = 0 none exists.' } : { c: C.noise, d: DASH.noise, label: `stationary N(0, ${fmt(stationary)})` },
      { plain: true, c: C.muted, label: 'Tails continue beyond the window.' }]} />
    <FlowControls>{thetaEta(s)}<Reset onClick={s.reset} /></FlowControls>
    <Readout>{stationary === null ? (s.eta === 0 ? 'With θ = η = 0 nothing changes: every initial law stays as it is, so no single equilibrium is selected.' : 'With θ = 0 and η > 0 the variance grows like η²t without limit: there is no stationary probability law.')
      : <>Noise injects variance at rate η² = <strong>{fmt(s.eta * s.eta)}</strong>; the pull removes it at rate 2θv. They balance at v = η²/(2θ) = <strong>{fmt(stationary)}</strong>.</>}</Readout>
  </Figure>;
}

const L7 = createContext(null);
const L7_DEFAULT = { theta: 1.2, h: 0.25, dw: 0.2, z2: -0.7 };
export function L7State({ children }) {
  const [state, setState] = useState(L7_DEFAULT);
  const value = useMemo(() => ({ ...state, set: p => setState(s => ({ ...s, ...p })), reset: () => setState(L7_DEFAULT) }), [state]);
  return <L7.Provider value={value}>{children}</L7.Provider>;
}
export function D27() {
  const s = useContext(L7), m = s.theta === 0 ? { variance: s.h, covariance: s.h } : ouNoiseMoments(s.theta, s.h);
  const kernel = u => Math.exp(-s.theta * (s.h - u));
  return <Figure id="D27" label="Two weighting kernels over one step: the constant 1 for the Brownian increment and the exponential weight for the OU noise">
    <Svg label={`Integrals: h = ${fmt(s.h)}, covariance c = ${fmt(m.covariance)}, weighted variance ${fmt(m.variance)}`} w={480} h={226} narrow={{ h: 226 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 56 : 380, h: 160, xd: [0, s.h], yd: [0, 1.1] });
      return <>
        <Axes p={p} xt={[0, s.h]} yt={[0, 1]} xl="time within the step" />
        <Path pts={[[p.X(0), p.Y(1)], [p.X(s.h), p.Y(1)]]} c={C.noise} d={DASH.noise} w={2.5} />
        <Path pts={[...curvePts(p, kernel, [0, s.h]), [p.X(s.h), p.Y(0)], [p.X(0), p.Y(0)]]} fill={C.second} o={0.25} close />
        <Path pts={curvePts(p, kernel, [0, s.h])} c={C.second} d={DASH.second} w={2.5} />
        <T x={p.X(0) + 4} y={p.Y(1) - 6} c={C.noise} s={0.85}>weight 1 (ΔW)</T>
        <T x={p.X(s.h) - 4} y={p.Y(kernel(0)) + 18} a="end" c={C.second} s={0.85} fit={W}>weight e^(−θ(h−s)) (J)</T>
      </>;
    }}</Svg>
    <Key items={[{ plain: true, c: C.text, label: `h = ${fmt(s.h)}, c = ∫e^(−θ(h−s))ds = ${fmt(m.covariance)}, v_J = ∫e^(−2θ(h−s))ds = ${fmt(m.variance)}` }]} />
    <FlowControls>
      <FlowSlider name="step h" value={s.h} min={0.0625} max={1} step={0.0625} onChange={h => s.set({ h })} />
      <FlowSlider name="restoring rate θ" value={s.theta} min={0} max={3} step={0.05} onChange={theta => s.set({ theta })} />
      <Reset onClick={s.reset} />
    </FlowControls>
  </Figure>;
}
export function D28() {
  const s = useContext(L7), m = s.theta === 0 ? { variance: s.h, covariance: s.h, residualVariance: 0 } : ouNoiseMoments(s.theta, s.h);
  const slope = m.covariance / s.h, naiveSlope = Math.sqrt(m.variance / s.h), J = slope * s.dw + Math.sqrt(m.residualVariance) * s.z2, naive = naiveSlope * s.dw;
  const X = lin([-1.6, 1.6], [40, 270]), Y = lin([-1.6, 1.6], [214, 14]), clipId = useId().replace(/:/g, '');
  // Magnified inset: an equal-scale window around the conditional mean, wide enough to show J and the shortcut.
  const mid = slope * s.dw, half = Math.max(Math.abs(J - mid), Math.abs(naive - mid), 1e-4) * 1.6;
  const box = { x: 44, y: 18, s: 92 }, IX = lin([s.dw - half, s.dw + half], [box.x, box.x + box.s]), IY = lin([mid - half, mid + half], [box.y + box.s, box.y]);
  const zoom = (box.s / (2 * half)) / ((X(1) - X(0)));
  const seg = k => [[IX(s.dw - half), IY(mid + k * -half)], [IX(s.dw + half), IY(mid + k * half)]];
  return <Figure id="D28" label="The Brownian increment on the horizontal axis and the weighted OU noise on the vertical axis: the conditional line, the small independent residual, the incorrect perfectly correlated line, and a magnified inset around the point">
    <Svg label={`ΔW ${fmt(s.dw)} gives J = ${fmt(J, 6)}; the perfectly correlated shortcut would give ${fmt(naive, 6)}; the inset magnifies about ${fmt(zoom, 0)} times`} w={290} h={232}>
      <defs><clipPath id={clipId}><rect x={box.x} y={box.y} width={box.s} height={box.s} /></clipPath></defs>
      <L x1={X(-1.6)} y1={Y(0)} x2={X(1.6)} y2={Y(0)} /><L x1={X(0)} y1={Y(-1.6)} x2={X(0)} y2={Y(1.6)} />
      <T x={X(1.6)} y={Y(0) + 16} a="end" c={C.noise} s={0.85}>ΔW</T><T x={X(0) + 6} y={Y(1.6) + 12} c={C.second} s={0.85}>J</T>
      <L x1={X(-1.5)} y1={Y(-1.5 * slope)} x2={X(1.5)} y2={Y(1.5 * slope)} c={C.drift} w={2} />
      <L x1={X(-1.5)} y1={Y(-1.5 * naiveSlope)} x2={X(1.5)} y2={Y(1.5 * naiveSlope)} c={C.grey} d="6 4" w={1.5} />
      <rect x={box.x - 2} y={box.y - 2} width={box.s + 4} height={box.s + 4} fill="#141414" stroke={C.muted} strokeWidth={1} />
      <g clipPath={`url(#${clipId})`}>
        <Path pts={seg(slope)} c={C.drift} w={2} />
        <Path pts={seg(naiveSlope)} c={C.grey} d="6 4" w={1.5} />
      </g>
      <L x1={IX(s.dw)} y1={IY(mid)} x2={IX(s.dw)} y2={IY(J)} c={C.second} d={DASH.second} w={2.5} />
      <Mark x={IX(s.dw)} y={IY(mid)} c={C.drift} r={3.5} />
      <Mark x={IX(s.dw)} y={IY(naive)} shape="square" c={C.grey} r={3.5} />
      <Mark x={IX(s.dw)} y={IY(J)} c={C.state} r={4.5} />
      <T x={box.x} y={box.y + box.s + 20} c={C.muted} s={0.8}>inset ×{fmt(zoom, 0)}</T>
      <Arrow x1={X(s.dw)} y1={Y(mid)} x2={X(s.dw)} y2={Y(J)} c={C.second} d={DASH.second} />
      <Mark x={X(s.dw)} y={Y(J)} c={C.state} />
    </Svg>
    <Key items={[{ c: C.drift, label: 'conditional mean of J: (c/h)ΔW' }, { c: C.second, d: DASH.second, label: `residual √(v_J − c²/h)·z₂, SD ${fmt(Math.sqrt(m.residualVariance), 6)}` },
      { c: C.state, shape: 'circle', label: `J = ${fmt(J, 6)}` }, { c: C.grey, d: '6 4', label: `shortcut √(v_J/h)ΔW (wrong): ${fmt(naive, 6)}; grey square in the inset` },
      { plain: true, c: C.muted, label: `Upper left: the neighbourhood of the point magnified about ${fmt(zoom, 0)} times, same scale on both axes.` }]} />
    <FlowControls>
      <FlowSlider name="increment ΔW" value={s.dw} min={-1.5} max={1.5} step={0.05} onChange={dw => s.set({ dw })} />
      <FlowSlider name="residual draw z₂" value={s.z2} min={-3} max={3} step={0.1} onChange={z2 => s.set({ z2 })} />
      <Reset onClick={s.reset} />
    </FlowControls>
    <Readout>Correlation between ΔW and J: <strong>{fmt(m.covariance / Math.sqrt(s.h * m.variance), 6)}</strong>, below 1 whenever θh &gt; 0. The residual is tiny here, which is why a careless subtraction loses it.</Readout>
  </Figure>;
}

/* ---------- §6 conventions, Wong–Zakai, solutions ---------- */
const PATH8 = brownianIncrements({ seed: 5, steps: 256, horizon: 2 });
export function D29() {
  const [a, setA] = useState(0.1), [sigma, setSigma] = useState(0.8), w = cumulative(PATH8), t = k => k * 2 / 256;
  const ito = w.map((v, k) => (a - sigma * sigma / 2) * t(k) + sigma * v), strat = w.map((v, k) => a * t(k) + sigma * v);
  const all = [...ito, ...strat];
  return <Figure id="D29" label="The same written drift read as Itô and as Stratonovich, on identical Brownian values, plus the converted Itô equation">
    <Svg label={`Written Itô ends ${fmt(ito.at(-1))}; Stratonovich and converted Itô both end ${fmt(strat.at(-1))}`} w={480} h={240} narrow={{ h: 240 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 46 : 56, y: 18, w: n ? W - 60 : 360, h: 170, xd: [0, 2], yd: [Math.min(...all) - 0.1, Math.max(...all) + 0.1] });
      return <>
        <Axes p={p} xt={[0, 1, 2]} yt={[Number(p.box.yd[0].toFixed(1)), 0].filter((v, i, arr) => arr.indexOf(v) === i)} xl="time" yl="log X" digits={1} />
        <Path pts={ito.map((v, k) => [p.X(t(k)), p.Y(v)])} c={C.noise} d={DASH.noise} />
        <Path pts={strat.map((v, k) => [p.X(t(k)), p.Y(v)])} c={C.drift} w={4} o={0.6} />
        <Path pts={strat.map((v, k) => [p.X(t(k)), p.Y(v)])} c={C.second} d={DASH.dashdot} />
      </>;
    }}</Svg>
    <Key items={[{ c: C.noise, d: DASH.noise, label: `drift ${fmt(a)} read as Itô` }, { c: C.second, d: DASH.dashdot, label: `drift ${fmt(a)} read as Stratonovich` },
      { c: C.drift, label: `Itô after conversion, drift ${fmt(a + sigma * sigma / 2)} (under the Stratonovich path)` }]} />
    <FlowControls>
      <FlowSlider name="written drift a" value={a} min={-0.5} max={1} step={0.05} onChange={setA} />
      <FlowSlider name="volatility σ" value={sigma} min={0} max={1.2} step={0.05} onChange={setSigma} />
      <button type="button" onClick={() => { setA(0.1); setSigma(0.8); }}>Reset</button>
    </FlowControls>
    <Readout>The written Itô path sits below by σ²t/2 = <strong>{fmt(sigma * sigma)}</strong> at t = 2. Converting the Stratonovich drift to Itô adds σ²/2: {fmt(a)} + {fmt(sigma * sigma / 2)} = <strong>{fmt(a + sigma * sigma / 2)}</strong>, and that path coincides with the Stratonovich one.</Readout>
  </Figure>;
}

const WZ_STATIC = wongZakai({ n: 16 });
const WZ_NS = [4, 16, 64, 256, 1024, 4096];
const WZ_EXACT = WZ_STATIC.fineRows.filter((_, k) => k % 8 === 0).map(({ t, w }) => ({ t, ito: Math.exp((0.1 - 0.32) * t + 0.8 * w), strat: Math.exp(0.1 * t + 0.8 * w) }));
const WZ_TOP = Math.max(...WZ_EXACT.map(r => r.strat), ...WZ_NS.flatMap(n => wongZakai({ n }).rows.map(r => Math.max(r.em, r.heun)))) * 1.08;
export function D58() {
  const [n, setN] = useState(16), run = useMemo(() => wongZakai({ n }), [n]);
  const fine = WZ_STATIC.fineRows.filter((_, k) => k % 8 === 0);
  const p = plot({ x: 56, y: 18, w: 170, h: 150, xd: [0, 2], yd: [-1.6, 1.6] });
  const coarseW = (count) => { const r = wongZakai({ n: count }); return r.rows.map(row => [p.X(row.t), p.Y(row.w)]); };
  const stratVals = WZ_STATIC.rows.map(r => r.strat);
  const q = plot({ x: 290, y: 18, w: 170, h: 150, xd: [0, 2], yd: [0, WZ_TOP] });
  const r = run.rows, end = r.at(-1);
  return <Figure id="D58" label="Left: a Brownian path and two straight-line approximations; the smooth-noise equation driven by them matches the Stratonovich solution at every node. Right: Euler–Maruyama and Heun on the same path">
    <Svg panels={[[0, 262], [262, 480]]} label={`At n = ${n}, Euler–Maruyama ends ${fmt(end.em)} (Itô exact ${fmt(end.ito)}); Heun ends ${fmt(end.heun)} (Stratonovich exact ${fmt(end.strat)})`} w={480} h={200}>
      <Axes p={p} xt={[0, 1, 2]} yl="W" />
      <Path pts={fine.map(row => [p.X(row.t), p.Y(row.w)])} c={C.grey} w={1} o={0.7} />
      <Path pts={coarseW(4)} c={C.text} w={1.2} d="4 3" /><Path pts={coarseW(16)} c={C.text} w={1.2} />
      {WZ_STATIC.rows.map((row, k) => <circle key={k} cx={p.X(row.t)} cy={p.Y(row.w)} r={2.2} fill={C.text} />)}
      <Axes p={q} xt={[0, 1, 2]} yl="x" />
      <Path pts={WZ_EXACT.map(row => [q.X(row.t), q.Y(row.ito)])} c={C.drift} w={1.5} />
      <Path pts={WZ_EXACT.map(row => [q.X(row.t), q.Y(row.strat)])} c={C.drift} d="10 4" w={1.5} />
      <Path pts={r.map(row => [q.X(row.t), q.Y(row.em)])} c={C.noise} d={DASH.noise} />
      <Path pts={r.map(row => [q.X(row.t), q.Y(row.heun)])} c={C.second} d={DASH.dashdot} />
      <Mark x={q.X(2)} y={q.Y(end.em)} shape="square" c={C.noise} r={4} /><Mark x={q.X(2)} y={q.Y(end.heun)} shape="triangle" c={C.second} r={4} />
      {WZ_STATIC.rows.map((row, k) => <circle key={'s' + k} cx={q.X(row.t)} cy={q.Y(row.strat)} r={2.4} fill={C.state} />)}
    </Svg>
    <Key items={[{ c: C.grey, label: 'Brownian path (left)' }, { c: C.text, d: '4 3', label: 'straight lines over 4 steps' }, { c: C.text, label: 'over 16 steps' },
      { c: C.noise, d: DASH.noise, label: 'Euler–Maruyama, the Itô reading' }, { c: C.second, d: DASH.dashdot, label: 'Heun, the symmetric reading' },
      { c: C.drift, label: 'exact Itô solution' }, { c: C.drift, d: '10 4', label: 'exact Stratonovich solution' },
      { c: C.state, shape: 'circle', label: 'smooth-noise ODE at the nodes, equal to Stratonovich' }]} />
    <FlowControls><FlowChoice label="steps n" options={[4, 16, 64, 256, 1024, 4096].map(v => [v, String(v)])} value={n} onChange={setN} /></FlowControls>
    <Readout>At n = <strong>{n}</strong>: Euler–Maruyama is <strong>{fmt(run.emError, 4)}</strong> from the Itô solution and Heun is <strong>{fmt(run.heunError, 4)}</strong> from the Stratonovich solution. The two exact solutions differ by a factor e^(σ²T/2) = 1.896 on every path.</Readout>
  </Figure>;
}

export function D30() {
  const X = lin([0, 3], [40, 200]), Y = lin([0, 3], [200, 20]), X2 = v => X(v) + 235;
  return <Figure id="D30" label="At the state (1, 2): a state-dependent noise column gives the Stratonovich correction (0.5, 1); a constant column gives none">
    <Svg panels={[[0, 255], [255, 480]]} label="Left: noise column B = (x, y) and correction ½(DB)B = (0.5, 1). Right: constant B = (1, 2), correction zero" w={480} h={230}>
      {[X, X2].map((f, i) => <g key={i}><L x1={f(0)} y1={Y(0)} x2={f(3)} y2={Y(0)} /><L x1={f(0)} y1={Y(0)} x2={f(0)} y2={Y(3)} />
        <T x={f(3)} y={Y(0) + 16} a="end" c={C.muted} s={0.85}>x</T><T x={f(0) + 6} y={Y(3) + 12} c={C.muted} s={0.85}>y</T>
        <Mark x={f(1)} y={Y(2)} c={C.state} /><Arrow x1={f(1)} y1={Y(2)} x2={f(1.6)} y2={Y(3.2) + 0} c={C.noise} d={DASH.noise} /></g>)}
      <T x={X(1.6) + 4} y={Y(2.9)} c={C.noise} s={0.85}>B = (x, y)</T>
      <Arrow x1={X(1)} y1={Y(2)} x2={X(1.5)} y2={Y(3)} c={C.curve} w={3} />
      <T x={X(1.1)} y={Y(1.25)} c={C.curve} s={0.85}>½(DB)B = (0.5, 1)</T>
      <T x={X2(1.6) + 4} y={Y(2.9)} c={C.noise} s={0.85}>B = (1, 2)</T>
      <T x={X2(1) + 6} y={Y(1.5)} c={C.curve} s={0.85}>correction 0</T>
    </Svg>
  </Figure>;
}

// The same equation dX = −X dt + 0.5 dW (Euler steps of 1/128) solved on two drivers.
const solveOn = increments => { const out = [1]; for (const dw of increments) out.push(out.at(-1) - out.at(-1) / 128 + 0.5 * dw); return out; };
const OTHER = gridIncrements(9, 128, 1);
export function D31() {
  const w = cumulative(PATH8.slice(0, 128)), t = k => k / 128, out = solveOn(PATH8.slice(0, 128));
  const w2 = cumulative(OTHER), out2 = solveOn(OTHER);
  const range = (...lists) => { const all = lists.flat(); return [Math.min(...all) - 0.05, Math.max(...all) + 0.05]; };
  const wd = range(w, w2), od = range(out, out2);
  const p = plot({ x: 56, y: 26, w: 160, h: 62, xd: [0, 1], yd: wd }), q = plot({ x: 56, y: 132, w: 160, h: 78, xd: [0, 1], yd: od });
  const p2 = plot({ x: 290, y: 26, w: 160, h: 62, xd: [0, 1], yd: wd }), q2 = plot({ x: 290, y: 132, w: 160, h: 78, xd: [0, 1], yd: od });
  return <Figure id="D31" label="Left: a strong solution takes a given driver and produces its output path. Right: a weak solution supplies a driver and an output together, specifying only their joint law">
    <Svg panels={[[0, 250], [250, 480]]} label="Given driver turned into an output path, versus a jointly constructed driver and output" w={480} h={222}>
      <T x={56} y={10} c={C.text} s={0.85}>strong solution</T>
      <Path pts={w.map((v, k) => [p.X(t(k)), p.Y(v)])} c={C.noise} d={DASH.noise} />
      <Arrow x1={136} y1={92} x2={136} y2={124} c={C.text} />
      <Path pts={out.map((v, k) => [q.X(t(k)), q.Y(v)])} c={C.state} />
      <T x={290} y={10} c={C.text} s={0.85}>weak solution</T>
      <Path pts={w2.map((v, k) => [p2.X(t(k)), p2.Y(v)])} c={C.noise} d={DASH.noise} />
      <Path pts={out2.map((v, k) => [q2.X(t(k)), q2.Y(v)])} c={C.state} />
      <L x1={370} y1={92} x2={370} y2={124} c={C.text} d="2 3" />
    </Svg>
    <Key items={[{ c: C.noise, d: DASH.noise, label: 'driver path (top)' }, { c: C.state, label: 'output path (bottom)' },
      { plain: true, c: C.muted, label: 'Strong: the driver is given, and the same driver and start give the same output.' },
      { plain: true, c: C.muted, label: 'Weak: driver and output are built together; only their joint law must solve the equation.' }]} />
  </Figure>;
}

export function D32() {
  const inc = PATH8.slice(0, 128), w = cumulative(inc), h = 1 / 128, iterates = [];
  let current = Array(129).fill(1);
  for (let k = 0; k < 5; k += 1) {
    iterates.push(current);
    const next = [1]; let integral = 0;
    for (let j = 0; j < 128; j += 1) { integral += -current[j] * h; next.push(1 + integral + 0.5 * w[j + 1]); }
    current = next;
  }
  const all = iterates.flat(), shades = [C.grey, C.grey, C.drift, C.muted, C.state];
  return <Figure id="D32" label="Picard iterates for dX = −X dt + 0.5 dW on one supplied Brownian path: each iterate feeds the previous one into the integral equation">
    <Svg label="Iterates 0 to 4 settle onto one path" w={480} h={240} narrow={{ h: 240 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 104 : 360, h: 170, xd: [0, 1], yd: [Math.min(...all) - 0.05, Math.max(...all) + 0.05] });
      return <>
        <Axes p={p} xt={[0, 0.5, 1]} yt={[0, 1]} xl="time" yl="iterate X⁽ᵏ⁾" />
        {iterates.map((it, k) => <Path key={k} pts={it.map((v, j) => [p.X(j * h), p.Y(v)])} c={shades[k]} w={k === 4 ? 2.5 : 1.3} d={k < 2 ? '3 3' : undefined} />)}
        {[0, 4].map(k => <T key={'l' + k} x={p.box.x + p.box.w + 6} y={p.Y(iterates[k].at(-1)) + 4} c={shades[k]} s={0.8}>k = {k}</T>)}
      </>;
    }}</Svg>
  </Figure>;
}

export function D33() {
  return <Figure id="D33" label="Recall of the blow-up x′ = x² from x(0) = 1: x = 1/(1 − t) reaches 10 at t = 0.9 and has no continuation through t = 1">
    <Svg label="1/(1 − t) climbs to 10 at t = 0.9 with a vertical asymptote at t = 1" w={480} h={240} narrow={{ h: 240 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 60 : 260, h: 170, xd: [0, 1.05], yd: [0, 11] });
      return <>
        <Axes p={p} xt={[0, 0.5, 0.9]} yt={[1, 10]} xl="time" yl="x" />
        <Path pts={curvePts(p, t => 1 / (1 - t), [0, 0.9])} c={C.state} />
        <L x1={p.X(1)} y1={p.Y(0)} x2={p.X(1)} y2={p.Y(11)} c={C.grey} d="5 3" />
        {n ? <><T x={p.X(0) + 8} y={p.Y(10)} c={C.muted} s={0.85}>t = 1:</T><T x={p.X(0) + 8} y={p.Y(10) + 22} c={C.muted} s={0.85}>no solution beyond</T></>
          : <><T x={p.X(1) + 6} y={p.Y(10)} c={C.muted} s={0.85}>t = 1:</T><T x={p.X(1) + 6} y={p.Y(10) + 22} c={C.muted} s={0.85}>no solution beyond</T></>}
        <Mark x={p.X(0.9)} y={p.Y(10)} c={C.state} />
      </>;
    }}</Svg>
  </Figure>;
}
