// §9–§10 drawings: generator, forward and backward equations, Langevin sampling and
// its step bias, probability tilts, applications, the continuity form and time reversal.
import { useMemo, useState } from 'react';
import { FlowControls, FlowSlider, FlowChoice } from './LessonFlow.jsx';
import { C, DASH, fmt, Readout, rich, plot, Axes, Svg, T, L, Arrow, Path, Mark, Figure, Key, lin, curvePts } from './ItoReadingPrimitives.jsx';
import { normalDensity, ulaVariance, doubleWellDensity, ouBackwardSquare, tiltWeight, VP, vpMarginal, flowVelocity, reverseTargets, reverseTrajectory, reverseSample } from '../../data/ito-reading-models.js';

const Reset = ({ onClick }) => <button type="button" onClick={onClick}>Reset</button>;

export function D46() {
  const x = 0.7, a = 1.2 * (0 - x), lin1 = 2 * x * a, curv = 0.64, Y = lin([-1.4, 1], [200, 30]);
  const p = plot({ x: 56, y: 24, w: 170, h: 160, xd: [-0.3, 1.5], yd: [0, 2.1] });
  return <Figure id="D46" label="The observable x squared at x = 0.7 under OU drift and noise: its expected rate of change splits into a slope term and a curvature term">
    <Svg panels={[[0, 245], [245, 480]]} label="Slope term 2x·θ(m − x) = −1.176; curvature term ½·2·η² = 0.64; total L(x²) = −0.536" w={480} h={230}>
      <Axes p={p} xt={[0, 0.7, 1.4]} yl="f(x) = x²" />
      <Path pts={curvePts(p, v => v * v, [-0.3, 1.45])} c={C.grey} w={1.5} />
      <Mark x={p.X(x)} y={p.Y(x * x)} c={C.state} />
      <Arrow x1={p.X(x)} y1={p.Y(x * x) - 14} x2={p.X(x + a * 0.25)} y2={p.Y(x * x) - 14} c={C.drift} />
      <T x={p.X(x) - 4} y={p.Y(x * x) - 22} a="end" c={C.drift} s={0.85}>drift −0.84</T>
      <L x1={260} y1={Y(0)} x2={460} y2={Y(0)} />
      {[['slope', lin1, C.drift], ['curvature', curv, C.curve], ['total', lin1 + curv, C.state]].map(([label, v, c], i) => <g key={label}>
        <rect x={280 + i * 62} width={34} y={Math.min(Y(0), Y(v))} height={Math.abs(Y(0) - Y(v))} fill={c} opacity={0.85} />
        <T x={297 + i * 62} y={v >= 0 ? Y(v) - 6 : Y(v) + 16} a="middle" c={c} s={0.85}>{fmt(v)}</T>
        <T x={297 + i * 62} y={222} a="middle" c={C.muted} s={0.75}>{label}</T>
      </g>)}
    </Svg>
    <Key items={[{ c: C.drift, fill: 0.85, label: 'slope term 2x·θ(m − x)' }, { c: C.curve, fill: 0.85, label: 'curvature term ½f″η²' }, { c: C.state, fill: 0.85, label: 'total L(x²)' }]} />
  </Figure>;
}

export function D47() {
  const dens = x => x <= 0 ? 0 : 4 * x * x * Math.exp(-2 * x); // illustrative Gamma(3, rate 2) density
  return <Figure id="D47" label="On one axis: an illustrative density p, the products a·p and ½b²·p that the forward equation differentiates, and the edges of the display window where flux terms live">
    <Svg label="Curves p(x), (1 − x)p(x) and ½x²p(x) on [0, 3]" w={480} h={240} narrow={{ h: 240 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 70 : 380, h: 170, xd: [0, 3], yd: [-0.35, 0.65] });
      return <>
        <Axes p={p} xt={[0, 1, 2, 3]} yt={[0]} xl="x" />
        <L x1={p.X(0)} y1={p.Y(0)} x2={p.X(3)} y2={p.Y(0)} />
        <Path pts={curvePts(p, dens, [0, 3])} c={C.state} />
        <Path pts={curvePts(p, x => (1 - x) * dens(x), [0, 3])} c={C.drift} d="5 3" />
        <Path pts={curvePts(p, x => 0.5 * x * x * dens(x), [0, 3])} c={C.curve} d={DASH.dashdot} />
        <Arrow x1={p.X(3) - 4} y1={p.Y(0.125)} x2={p.X(3) + 16} y2={p.Y(0.125)} c={C.grey} />
      </>;
    }}</Svg>
    <Key items={[{ c: C.state, label: 'p, an illustrative density' }, { c: C.drift, d: '5 3', label: 'a·p = (1 − x)p' }, { c: C.curve, d: DASH.dashdot, label: '½b²p = ½x²p' }, { c: C.grey, label: 'arrow: flux at the window edge' }]} />
  </Figure>;
}

export function D48() {
  const sd = Math.sqrt((1 - Math.exp(-2)) / 2), e = Math.exp(-1);
  return <Figure id="D48" label="The OU transition kernel over one time unit drawn in the plane of current state x and terminal state y: its mean line y = e⁻¹x and one- and two-SD bands">
    <Svg label={`Mean exp(−1)·x, standard deviation ${fmt(sd)}; slice at x = 1 shown`} w={480} h={256} narrow={{ h: 256 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 46 : 56, y: 18, w: n ? W - 66 : 260, h: 190, xd: [-2.2, 2.2], yd: [-2.6, 2.6] });
      return <>
        <Axes p={p} xt={[-2, 0, 2]} yt={[-2, 0, 2]} xl="current x" yl="terminal y" />
        {[2, 1].map(k => <Path key={k} pts={[[p.X(-2.2), p.Y(-2.2 * e + k * sd)], [p.X(2.2), p.Y(2.2 * e + k * sd)], [p.X(2.2), p.Y(2.2 * e - k * sd)], [p.X(-2.2), p.Y(-2.2 * e - k * sd)]]} fill={C.noise} o={k === 2 ? 0.12 : 0.22} close />)}
        <Path pts={[[p.X(-2.2), p.Y(-2.2 * e)], [p.X(2.2), p.Y(2.2 * e)]]} c={C.drift} w={2} />
        <L x1={p.X(1)} y1={p.Y(-2.6)} x2={p.X(1)} y2={p.Y(2.6)} c={C.state} d="3 3" w={1.2} />
        <Path pts={Array.from({ length: 81 }, (_, i) => { const y = -2.6 + 5.2 * i / 80; return [p.X(1) + 60 * normalDensity(y, e, sd * sd), p.Y(y)]; })} c={C.state} />
      </>;
    }}</Svg>
    <Key items={[{ c: C.state, label: `slice at x = 1: N(${fmt(e)}, ${fmt(sd * sd)})` }, { plain: true, c: C.text, label: "Forward: average over x, weighted by today's law." },
      { plain: true, c: C.text, label: 'Backward: average over y, weighted by the question g(y).' }]} />
  </Figure>;
}

export function D49() {
  const [x, setX] = useState(1), [tau, setTau] = useState(1), u = ouBackwardSquare(x, tau);
  return <Figure id="D49" label="The terminal question g(x) = x² and the backward answer u, the conditional expectation of the squared terminal state given the state x now, for the remaining time τ">
    <Svg label={`At x = ${fmt(x)} and τ = ${fmt(tau)}: conditional mean ${fmt(u.mean)}, variance ${fmt(u.variance)}, answer ${fmt(u.value)}`} w={480} h={244} narrow={{ h: 244 }}>{({ narrow: n }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? 230 : 380, h: 170, xd: [-2, 2], yd: [0, 4.2] }), R = p.box.x + p.box.w;
      return <>
        <Axes p={p} xt={[-2, 0, 2]} yt={[1, 2, 4]} xl="state now x" />
        <Path pts={curvePts(p, v => v * v, [-2, 2])} c={C.grey} d="5 3" />
        <Path pts={curvePts(p, v => ouBackwardSquare(v, tau).value, [-2, 2])} c={C.state} />
        <Mark x={p.X(x)} y={p.Y(u.value)} c={C.state} ring="#fff" />
        <T x={R} y={p.Y(4) + 4} a="end" c={C.grey} s={0.85}>{n ? 'g(x) = x²' : 'g(x) = x² (τ = 0)'}</T>
        {tau > 0 && <T x={R} y={p.Y(ouBackwardSquare(2, tau).value) + 18} a="end" c={C.state} s={0.85}>u at τ = {fmt(tau)}</T>}
      </>;
    }}</Svg>
    <FlowControls>
      <FlowSlider name="state x" value={x} min={-2} max={2} step={0.1} onChange={setX} />
      <FlowSlider name="remaining time τ" value={tau} min={0} max={2} step={0.05} onChange={setTau} />
      <Reset onClick={() => { setX(1); setTau(1); }} />
    </FlowControls>
    <Readout>u = (e^(−τ)x)² + (1 − e^(−2τ))/2 = <strong>{fmt(u.mean * u.mean)}</strong> + <strong>{fmt(u.variance)}</strong> = <strong>{fmt(u.value)}</strong>.{tau === 0 ? ' With no time left the answer is x² exactly.' : ''}</Readout>
  </Figure>;
}

export function D55() {
  const p = plot({ x: 50, y: 20, w: 175, h: 160, xd: [-2.5, 2.5], yd: [0, 3.2] }), q = plot({ x: 285, y: 20, w: 175, h: 160, xd: [-2, 2], yd: [0, 1.2] });
  const scale = 0.5;
  return <Figure id="D55" label="Two potentials U and their stationary densities exp(−U)/Z, with the score arrows −U′ pointing up the log-density">
    <Svg panels={[[0, 255], [255, 480]]} label="Left: U = x²/2 with density N(0, 1). Right: double well U = (x² − 1)² with density 0.186 at 0 and 0.507 at ±1" w={480} h={240}>
      <Axes p={p} xt={[-2, 0, 2]} xl="x" />
      <Path pts={curvePts(p, x => x * x / 2, [-2.5, 2.5])} c={C.grey} d="5 3" />
      <Path pts={curvePts(p, x => 4 * normalDensity(x, 0, 1), [-2.5, 2.5])} c={C.state} />
      {[-2, -1, 1, 2].map(x => <Arrow key={x} x1={p.X(x)} y1={p.Y(0.15)} x2={p.X(x - scale * x)} y2={p.Y(0.15)} c={C.noise} />)}
      <T x={p.X(0)} y={p.Y(3.0)} a="middle" c={C.grey} s={0.8}>U = x²/2</T><T x={p.X(0.35)} y={p.Y(1.75)} c={C.state} s={0.8}>e^(−U)/Z (×4)</T>
      <T x={p.X(-2.5)} y={232} c={C.noise} s={0.8}>score −U′(x) = −x</T>
      <Axes p={q} xt={[-1, 0, 1]} xl="x" />
      <Path pts={curvePts(q, x => (x * x - 1) ** 2, [-1.447, 1.447])} c={C.grey} d="5 3" />
      <Path pts={curvePts(q, x => 2 * doubleWellDensity(x), [-2, 2])} c={C.state} />
      {[-1.6, -0.5, 0.5, 1.6].map(x => { const s = -4 * x * (x * x - 1); return <Arrow key={x} x1={q.X(x)} y1={q.Y(0.08)} x2={q.X(x + 0.12 * Math.sign(s) * Math.min(Math.abs(s), 3))} y2={q.Y(0.08)} c={C.noise} />; })}
      <T x={q.X(0)} y={q.Y(1.1)} a="middle" c={C.grey} s={0.8}>U = (x²−1)²</T><T x={q.X(0.15)} y={q.Y(0.5)} c={C.state} s={0.8}>×2</T>
      <T x={q.X(-2)} y={232} c={C.noise} s={0.8}>score −4x(x²−1)</T>
    </Svg>
  </Figure>;
}

export function D56() {
  const [h, setH] = useState(0.5), v = ulaVariance(h);
  const p = plot({ x: 56, y: 18, w: 180, h: 170, xd: [0, 2], yd: [0, 6] }), q = plot({ x: 290, y: 18, w: 170, h: 170, xd: [-4, 4], yd: [0, 0.45] });
  return <Figure id="D56" label="The unadjusted Langevin algorithm's stationary variance 1/(1 − h/2) against step size, and the target and ULA densities at the chosen step">
    <Svg panels={[[0, 262], [262, 480]]} label={`At h = ${fmt(h)} the ULA stationary variance is ${fmt(v)} instead of 1`} w={480} h={240}>
      <Axes p={p} xt={[0, 1, 2]} yt={[1, 2, 4, 6]} xl="step h" yl="stationary variance" />
      <L x1={p.X(0)} y1={p.Y(1)} x2={p.X(2)} y2={p.Y(1)} c={C.drift} d={DASH.mean} w={2} />
      <Path pts={curvePts(p, x => Math.min(ulaVariance(x), 6), [0, 1.66])} c={C.noise} d={DASH.noise} /><Mark x={p.X(0)} y={p.Y(1)} r={3} c={C.noise} />
      <L x1={p.X(2)} y1={p.Y(0)} x2={p.X(2)} y2={p.Y(6)} c={C.grey} d="3 3" />
      <T x={p.X(1.95)} y={p.Y(0.35)} a="end" c={C.muted} s={0.8}>h = 2: no limit</T>
      <Mark x={p.X(h)} y={p.Y(Math.min(v, 6))} c={C.state} ring="#fff" />
      {v > 6 && <T x={p.X(0.1)} y={p.Y(5.6)} c={C.state} s={0.8}>{fmt(v, 1)}: off scale ↑</T>}
      <T x={p.X(1.95)} y={p.Y(1) - 8} a="end" c={C.drift} s={0.8}>target 1</T>
      <Axes p={q} xt={[-3, 0, 3]} xl="x" />
      <Path pts={curvePts(q, x => normalDensity(x, 0, 1), [-4, 4])} c={C.drift} w={2} />
      {Number.isFinite(v) && <Path pts={curvePts(q, x => normalDensity(x, 0, v), [-4, 4])} c={C.noise} d={DASH.noise} />}
    </Svg>
    <Key items={[{ c: C.drift, label: 'target N(0, 1)' }, { c: C.noise, d: DASH.noise, label: `ULA stationary law N(0, ${fmt(v, 3)})` }, { c: C.state, shape: 'circle', label: 'chosen step h' }]} />
    <FlowControls><FlowSlider name="step h" value={h} min={0.05} max={1.95} step={0.05} onChange={setH} /><Reset onClick={() => setH(0.5)} /></FlowControls>
    <Readout>ULA's variance recursion v′ = (1 − h)²v + 2h settles at <strong>{fmt(v)}</strong>, an excess of <strong>{fmt(v - 1)}</strong> over the target at h = {fmt(h)}.</Readout>
  </Figure>;
}

export function D50() {
  const [c, setC] = useState(0.4), [horizon, setT] = useState(0.7);
  const peak = normalDensity(0, 0, horizon);
  return <Figure id="D50" label="Reweighting Brownian endpoints by exp(cw − c²T/2): three marked endpoints receive weights, and the density of the endpoint shifts from mean 0 to mean cT">
    <Svg label={`Weights at −1, 0, 1: ${[-1, 0, 1].map(w => fmt(tiltWeight(w, c, horizon))).join(', ')}; new mean ${fmt(c * horizon)}`} w={480} h={218} narrow={{ h: 218 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 20 : 56, y: 18, w: n ? W - 40 : 380, h: 150, xd: [-3, 3], yd: [0, 1.6] });
      return <>
        <Axes p={p} xt={[-2, -1, 0, 1, 2]} xl="endpoint w = W_T" />
        <Path pts={curvePts(p, w => normalDensity(w, 0, horizon) / peak, [-3, 3])} c={C.drift} />
        <Path pts={curvePts(p, w => normalDensity(w, c * horizon, horizon) / peak, [-3, 3])} c={C.state} d="6 3" />
        {[-1, 0, 1].map(w => { const wt = tiltWeight(w, c, horizon); return <g key={w}>
          <L x1={p.X(w)} y1={p.Y(0)} x2={p.X(w)} y2={p.Y(Math.min(wt, 1.6))} c={C.noise} w={4} o={0.8} />
          <T x={p.X(w)} y={p.Y(Math.min(wt, 1.6)) - 6} a="middle" c={C.noise} s={0.85}>{fmt(wt, 3)}</T></g>; })}
      </>;
    }}</Svg>
    <Key items={[{ c: C.drift, label: `P, the original law N(0, ${fmt(horizon)})` }, { c: C.state, d: '6 3', label: `Q, the reweighted law N(${fmt(c * horizon)}, ${fmt(horizon)})` }, { c: C.noise, label: 'weight given to three illustrative endpoints (not a sample)' }]} />
    <FlowControls>
      <FlowSlider name="tilt c" value={c} min={-1} max={1} step={0.05} onChange={setC} />
      <FlowSlider name="horizon T" value={horizon} min={0.25} max={2} step={0.05} onChange={setT} />
      <Reset onClick={() => { setC(0.4); setT(0.7); }} />
    </FlowControls>
    <Readout>Under Q the endpoint has mean cT = <strong>{fmt(c * horizon)}</strong> and the same variance <strong>{fmt(horizon)}</strong>; the weights integrate to 1 against P exactly.{c === 0 ? ' With c = 0 every weight is 1: P and Q coincide.' : ''}</Readout>
  </Figure>;
}

export function D51() {
  const p = plot({ x: 50, y: 20, w: 175, h: 150, xd: [-1.6, 1.8], yd: [0, 0.9] }), q = plot({ x: 285, y: 20, w: 175, h: 150, xd: [-1.8, 2], yd: [0, 0.65] });
  const pair = (P, h, m, label) => <g>
    <Axes p={P} xt={[0]} xl={label} digits={2} />
    <Path pts={curvePts(P, x => normalDensity(x, 0, h), P.box.xd)} c={C.drift} />
    <Path pts={curvePts(P, x => normalDensity(x, m, h), P.box.xd)} c={C.state} d="6 3" />
    <T x={P.X(m) + 4} y={P.Y(normalDensity(0, 0, h)) - 4} c={C.state} s={0.8}>mean {fmt(m)}</T>
  </g>;
  return <Figure id="D51" label="Two independent increments before and after the tilt: each normal density shifts by c times its own duration">
    <Svg panels={[[0, 255], [255, 480]]} label="Increment over 0.25 shifts to mean 0.1; increment over 0.45 shifts to mean 0.18; total 0.28" w={480} h={218}>
      {pair(p, 0.25, 0.1, 'ΔW₁ (h = 0.25)')}{pair(q, 0.45, 0.18, 'ΔW₂ (h = 0.45)')}
    </Svg>
    <Key items={[{ c: C.drift, label: 'law before the tilt' }, { c: C.state, d: '6 3', label: 'law after the tilt' },
      { plain: true, c: C.text, label: 'Means add: 0.1 + 0.18 = 0.28 = c·T; weights multiply: e^(cΔW₁ − c²h₁/2)·e^(cΔW₂ − c²h₂/2).' }]} />
  </Figure>;
}

export function D52() {
  return <Figure id="D52" label="A membrane voltage ruler around −65 mV: restoring arrows, the unreset stationary spread of 0.2 mV, and a separate threshold-reset rule drawn as a grey dashed arrow">
    <Svg label="Mean −65 mV, stationary SD η√(τ/2) = 0.2 mV" w={480} h={170} narrow={{ h: 214 }}>{({ narrow: n, W }) => {
      const dy = n ? 22 : 0, X = lin([-66, -64], n ? [20, W - 20] : [60, 420]);
      return <>
        <L x1={X(-66)} y1={80 + dy} x2={X(-64)} y2={80 + dy} />
        {[-66, -65.5, -65, -64.5, -64].map(v => <T key={v} x={X(v)} y={100 + dy} a="middle" c={C.muted} s={0.85}>{v}</T>)}
        <T x={X(-64)} y={118 + dy} a="end" c={C.muted} s={0.8}>mV</T>
        <rect x={X(-65.2)} y={70 + dy} width={X(-64.8) - X(-65.2)} height={20} fill={C.noise} opacity={0.3} />
        <T x={X(-65)} y={60 + dy} a="middle" c={C.noise} s={0.85}>±1 SD = ±0.2 mV</T>
        {[-65.8, -64.2].map(v => <Arrow key={v} x1={X(v)} y1={80 + dy} x2={X(v + (v < -65 ? 0.35 : -0.35))} y2={80 + dy} c={C.drift} />)}
        <Mark x={X(-65)} y={80 + dy} c={C.drift} />
        {n ? <>
          <T x={X(-65)} y={146 + dy} a="middle" c={C.drift} s={0.85}>resting level m = −65 mV</T>
          <T x={X(-65)} y={168 + dy} a="middle" c={C.drift} s={0.85}>τ = 0.02 s, η = 2 mV/√s</T>
          <T x={W - 4} y={6} a="end" c={C.muted} s={0.8}>threshold → reset:</T>
          <T x={W - 4} y={26} a="end" c={C.muted} s={0.8}>a different process</T>
        </> : <>
          <T x={X(-65)} y={140} a="middle" c={C.drift} s={0.85}>resting level m = −65 mV, τ = 0.02 s, η = 2 mV/√s</T>
          <T x={X(-64.05)} y={24} a="end" c={C.muted} s={0.8}>threshold → reset: a different process</T>
        </>}
        <Arrow x1={X(-64.1)} y1={30 + dy} x2={X(-65)} y2={30 + dy} c={C.grey} d="5 3" />
      </>;
    }}</Svg>
  </Figure>;
}

export function D53() {
  const [t, setT] = useState(0.5), [beta, setBeta] = useState(2), [x0, setX0] = useState(2);
  const mean = x0 * Math.exp(-beta * t / 2), variance = 1 - Math.exp(-beta * t);
  return <Figure id="D53" label="Forward corruption from a known start: the conditional mean shrinks toward 0 while the added noise variance grows toward 1">
    <Svg label={`Conditional law N(${fmt(mean)}, ${fmt(variance)})`} w={480} h={224} narrow={{ h: 224 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 30 : 56, y: 18, w: n ? W - 50 : 380, h: 150, xd: [-3.5, 3.5], yd: [0, 1.6] });
      return <>
        <Axes p={p} xt={[-3, 0, x0 === 0 ? 3 : Math.round(x0 * 10) / 10].filter((v, i, a) => a.indexOf(v) === i)} xl="state x" />
        <L x1={p.X(x0)} y1={p.Y(0)} x2={p.X(x0)} y2={p.Y(1.5)} c={C.grey} d="3 3" />
        <T x={p.X(x0)} y={p.Y(1.52)} a="middle" c={C.grey} s={0.8} fit={W}>start x₀ = {fmt(x0)}</T>
        {variance > 0 ? <Path pts={curvePts(p, x => Math.min(normalDensity(x, mean, variance), 1.5), [-3.5, 3.5], 240)} c={C.state} />
          : <L x1={p.X(mean)} y1={p.Y(0)} x2={p.X(mean)} y2={p.Y(1.4)} c={C.state} w={3} />}
        <Arrow x1={p.X(x0)} y1={p.Y(0.1)} x2={p.X(mean)} y2={p.Y(0.1)} c={C.drift} />
      </>;
    }}</Svg>
    <FlowControls>
      <FlowSlider name="time t" value={t} min={0} max={2} step={0.05} onChange={setT} />
      <FlowSlider name="rate β" value={beta} min={0} max={4} step={0.1} onChange={setBeta} />
      <FlowSlider name="start x₀" value={x0} min={-3} max={3} step={0.25} onChange={setX0} />
      <Reset onClick={() => { setT(0.5); setBeta(2); setX0(2); }} />
    </FlowControls>
    <Readout>Mean x₀e^(−βt/2) = <strong>{fmt(mean)}</strong>; variance 1 − e^(−βt) = <strong>{fmt(variance)}</strong>.</Readout>
  </Figure>;
}

export function D54() {
  const bridge = [0, 0.3, 0.55, 0.62, 0.9, 1.12, 1.05, 0.8, 0.5, 0.35, 0.1, 0].map((v, i) => [i / 11, v]);
  return <Figure id="D54" label="Two recorded values at zero below a barrier at 1: the straight line between them never crosses, while a possible Brownian path between them does">
    <Svg label="Probability that a Brownian bridge from 0 to 0 over one time unit crosses 1 is exp(−2) = 0.1353" w={480} h={256} narrow={{ h: 276 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 30 : 56, y: 18, w: n ? W - 44 : 380, h: 170, xd: [0, 1], yd: [-0.8, 1.5] });
      return <>
        <Axes p={p} xt={[0, 1]} yt={[0, 1]} xl="time" />
        <L x1={p.X(0)} y1={p.Y(1)} x2={p.X(1)} y2={p.Y(1)} c={C.grey} d="5 3" /><T x={p.X(1)} y={p.Y(1) - 6} a="end" c={C.muted} s={0.85}>barrier 1</T>
        <L x1={p.X(0)} y1={p.Y(0)} x2={p.X(1)} y2={p.Y(0)} c={C.grey} d="6 4" />
        <Path pts={bridge.map(([t, v]) => [p.X(t), p.Y(v)])} c={C.state} />
        <Mark x={p.X(0)} y={p.Y(0)} c={C.drift} /><Mark x={p.X(1)} y={p.Y(0)} c={C.drift} />
        <T x={p.X(0.5)} y={p.Y(-0.25)} a="middle" c={C.grey} s={0.85} fit={W}>{n ? 'straight line: no crossing' : 'straight interpolant: no crossing'}</T>
        <T x={p.X(0.5)} y={p.Y(1.35)} a="middle" c={C.state} s={0.85} fit={W}>{n ? 'one possible path' : 'one possible path (illustration)'}</T>
        {n ? <><T x={4} y={248} c={C.text} s={0.85}>P(cross | both ends 0)</T><T x={4} y={270} c={C.text} s={0.85}>= e^(−2·1·1/1) = 0.1353</T></>
          : <T x={56} y={250} c={C.text} s={0.85}>P(cross | both ends 0) = e^(−2·1·1/1) = 0.1353</T>}
      </>;
    }}</Svg>
  </Figure>;
}

/* ---------- continuity form and time reversal ---------- */
const band = (p, k) => curvePts(p, t => { const m = vpMarginal(t); return m.mean + k * Math.sqrt(m.variance); }, [0, VP.horizon], 80);
export function D60() {
  return <Figure id="D60" label="The forward marginal band of the noising SDE with the velocity field f − ½g²·score drawn as arrows: probability is carried along these arrows without spreading">
    <Svg label="Arrows point along the transport velocity; the mean and ±2 SD curves follow them" w={480} h={254} narrow={{ h: 254 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 54 : 380, h: 190, xd: [0, 2], yd: [-2.5, 4] }), arrows = [];
      // Arrows sit inside the ±2 SD band, at fixed standardized positions, and have one screen length.
      for (let i = 0; i <= 8; i += 1) for (const z of [-1.6, -0.8, 0, 0.8, 1.6]) {
        const t = 0.1 + i * 0.225, m = vpMarginal(t), x = m.mean + z * Math.sqrt(m.variance), v = flowVelocity(x, t);
        const dx = p.X(t + 0.01) - p.X(t), dy = p.Y(x + 0.01 * v) - p.Y(x), k = (n ? 16 : 22) / Math.hypot(dx, dy);
        arrows.push(<Arrow key={`${i}${z}`} x1={p.X(t)} y1={p.Y(x)} x2={p.X(t) + k * dx} y2={p.Y(x) + k * dy} c={C.noise} w={1.3} />);
      }
      return <>
        <Axes p={p} xt={[0, 1, 2]} yt={[-2, 0, 2, 4]} xl={n ? 'forward time t' : 'forward time t (data → noise)'} yl="x" />
        <Path pts={[...band(p, 2), ...band(p, -2).reverse()]} fill={C.drift} o={0.12} close />
        {arrows}
        <Path pts={band(p, 0)} c={C.drift} d={DASH.mean} w={2} />
        <Path pts={band(p, 2)} c={C.drift} w={1} /><Path pts={band(p, -2)} c={C.drift} w={1} />
        <T x={p.X(0.02)} y={p.Y(3.55)} c={C.drift} s={0.8}>data N(2, 0.25)</T>
        <T x={p.X(2)} y={p.Y(-2.25)} a="end" c={C.drift} s={0.8}>p_T ≈ N(0.27, 0.99)</T>
      </>;
    }}</Svg>
  </Figure>;
}

const END = vpMarginal(VP.horizon);
// A probability-flow trajectory keeps its standardized coordinate z = (x − m_t)/√v_t.
const flowFrom = z => Array.from({ length: 81 }, (_, i) => { const t = VP.horizon * i / 80, m = vpMarginal(t); return [t, m.mean + Math.sqrt(m.variance) * z]; });
const sdeMeanPath = start => { // mean of the reverse SDE from a start mean, by small Euler steps of the linear mean equation
  const steps = 800, h = VP.horizon / steps, rows = [[VP.horizon, start]]; let mu = start;
  for (let k = 0; k < steps; k += 1) { const t = VP.horizon - k * h, m = vpMarginal(t); mu = mu + h * (VP.beta / 2 * mu - VP.beta * (mu - m.mean) / m.variance); rows.push([t - h, mu]); }
  return rows;
};
export function D57() {
  const [start, setStart] = useState('prior'), [process, setProcess] = useState('ode'), [run, setRun] = useState(null), ode = process === 'ode';
  const law = start === 'exact' ? END : { mean: 0, variance: 1 }, targets = reverseTargets(law);
  const sdePaths = useMemo(() => [3, 4, 5].map(seed => reverseTrajectory(END.mean + Math.sqrt(END.variance), 'sde', { seed })), []);
  const fromZero = flowFrom((0 - END.mean) / Math.sqrt(END.variance)), meanSde = useMemo(() => sdeMeanPath(0), []);
  const showRun = run && run.process === process && run.start === start;
  return <Figure id="D57" label="Generation runs from right (noise) to left (data). Smooth probability-flow trajectories keep their standardized position; a reverse-SDE path is rough. From a wrong start at 0 the flow keeps part of the error while the SDE mean removes almost all of it">
    <Svg label={`Targets from ${start === 'exact' ? 'the exact terminal law' : 'N(0, 1)'}: reverse SDE N(${fmt(targets.sde.mean, 6)}, ${fmt(targets.sde.variance, 6)}); probability flow N(${fmt(targets.ode.mean, 6)}, ${fmt(targets.ode.variance, 6)})`} w={480} h={274} narrow={{ h: 274 }}>{({ narrow: n, W }) => {
      const p = plot({ x: n ? 40 : 56, y: 18, w: n ? W - 54 : 380, h: 210, xd: [0, 2], yd: [-2.5, 5] });
      return <>
        <Axes p={p} xt={[0, 1, 2]} yt={[-2, 0, 2, 4]} xl={n ? 'time t; generation runs ←' : 'forward time t (generation runs right → left)'} yl="x" />
        <Path pts={[...band(p, 2), ...band(p, -2).reverse()]} fill={C.drift} o={0.1} close />
        {[-1.5, -0.75, 0, 1, 1.5].map(z => <Path key={z} pts={flowFrom(z).map(([t, x]) => [p.X(t), p.Y(x)])} c={C.state} w={z === 1 ? 2.8 : 1.3} o={ode ? 0.85 : 0.3} />)}
        {sdePaths.slice(0, ode ? 1 : 3).map((path, i) => <Path key={i} pts={path.map(r => [p.X(r.t), p.Y(r.x)])} c={C.second} w={1.2} o={ode ? 0.45 : 0.9} />)}
        <Mark x={p.X(VP.horizon)} y={p.Y(END.mean + Math.sqrt(END.variance))} c={C.text} r={4} />
        {start === 'prior' && <>
          <Path pts={fromZero.map(([t, x]) => [p.X(t), p.Y(x)])} c={C.state} d="6 3" w={2.5} o={ode ? 1 : 0.4} />
          <Path pts={meanSde.map(([t, x]) => [p.X(t), p.Y(x)])} c={C.second} d={DASH.dashdot} w={2.5} o={ode ? 0.4 : 1} />
          <Mark x={p.X(0)} y={p.Y(fromZero[0][1])} c={C.state} />
          <Mark x={p.X(0)} y={p.Y(meanSde.at(-1)[1])} shape="triangle" c={C.second} />
          <Mark x={p.X(2)} y={p.Y(0)} shape="square" c={C.text} r={4} />
        </>}
        {showRun && <g><L x1={p.X(0) + 10} y1={p.Y(run.result.mean - Math.sqrt(run.result.variance))} x2={p.X(0) + 10} y2={p.Y(run.result.mean + Math.sqrt(run.result.variance))} c={ode ? C.state : C.second} w={3} />
          <Mark x={p.X(0) + 10} y={p.Y(run.result.mean)} shape="diamond" c={ode ? C.state : C.second} /></g>}
      </>;
    }}</Svg>
    <Key items={[{ c: C.state, label: 'probability-flow ODE trajectories (smooth); the thick one starts one SD above the mean' }, { c: C.second, label: 'reverse-SDE path (rough)' },
      ...(start === 'prior' ? [{ c: C.state, d: '6 3', label: `flow from x_T = 0 lands at ${fmt(targets.ode.mean, 4)}` }, { c: C.second, d: DASH.dashdot, label: `SDE mean from 0 lands at ${fmt(targets.sde.mean, 4)}` }] : [])]} />
    <FlowControls>
      <FlowChoice label="start law at T" options={[['exact', rich('exact p_T')], ['prior', 'N(0, 1)']]} value={start} onChange={setStart} />
      <FlowChoice label="process" options={[['ode', 'probability flow'], ['sde', 'reverse SDE']]} value={process} onChange={setProcess} />
      <button type="button" onClick={() => setRun({ process, start, result: reverseSample({ process, start: start === 'exact' ? 'exact' : 'prior' }) })}>Run 2,000 samples</button>
      <Reset onClick={() => { setStart('prior'); setProcess('ode'); setRun(null); }} />
    </FlowControls>
    <Readout>Exact output from {start === 'exact' ? 'p_T' : 'N(0, 1)'}: {process === 'ode' ? 'probability flow' : 'reverse SDE'} gives N(<strong>{fmt(targets[process].mean, 6)}</strong>, <strong>{fmt(targets[process].variance, 6)}</strong>).
      {showRun ? <> Completed run (512 steps, seed 13): mean <strong>{fmt(run.result.mean, 4)}</strong> ± {fmt(run.result.meanSE, 4)}, variance <strong>{fmt(run.result.variance, 4)}</strong> ± {fmt(run.result.varianceSE, 4)}.</> : ' Press Run to draw a seeded sample for this pair.'}</Readout>
  </Figure>;
}
