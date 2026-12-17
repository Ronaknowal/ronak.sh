import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { spikeState, integralSpaceState, kernelValidityState, representerState, representerSlice, kernelRidgeState, bandwidthState, distributionEmbeddingState, kernelQuadratureState } from '../../data/functional-analysis-models.js';
import { fmt, scales, curvePath, areaPath, Axes, Panel, SignedGrid, SignKey } from './FunctionalAnalysisDrawings.jsx';
import './functional-analysis-labs.css';

function Reset({ onClick }) {
  return <button type="button" className="fa-reset" onClick={onClick}>Reset</button>;
}

// L1: a narrowing spike keeps its point value while its L² size shrinks.
export function FunctionSpikeLab() {
  const [eta, setEta] = useState(0.125);
  const state = spikeState(eta);
  const s = scales({ y: [0, 1.15], height: 220 });
  const knots = [0.5 - eta, 0.5, 0.5 + eta];
  return <FlowLab id="fa-lab-spike" label="Spike: point value against L² size">
    <div className="fa-panels" data-mechanism="FA-L1">
      <Panel s={s} label="A triangular spike f and the shaded area of f squared">
        <Axes s={s} xTicks={[0, .5, 1]} yTicks={[0, .5, 1]} />
        <path className="fa-area" d={areaPath(t => state.value(t) ** 2, s, 240, knots)} />
        <path className="fa-line fa-result" d={curvePath(state.value, s, 240, knots)} />
        <circle className="fa-dot fa-result" cx={s.sx(.5)} cy={s.sy(1)} r={4} />
        <text className="fa-label fa-result" x={s.sx(.5) - 8} y={s.sy(1) - 6} textAnchor="end">f(0.5) = 1</text>
        <text className="fa-label fa-muted" x={s.sx(.97)} y={s.sy(.85)} textAnchor="end">shaded: f²</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Half-width η" value={eta} onChange={setEta} min={0.005} max={0.45} step={0.005} />
      <Reset onClick={() => setEta(0.125)} />
    </FlowControls>
    <FlowReadout>The reading stays <strong>f(0.5) = 1</strong> while the squared L² size is <strong>2η/3 = {fmt(state.squaredSize)}</strong>.</FlowReadout>
  </FlowLab>;
}

// L2: the evaluation section min(x,·) reads f(x) through the slope overlap.
export function EvaluationKernelLab() {
  const [x, setX] = useState(0.6);
  const state = integralSpaceState([2, -1, 1, 0], x);
  const norm = Math.sqrt(state.squaredNorm);
  const ghostScale = x === 0 ? 0 : norm / Math.sqrt(x);
  const a = scales({ y: [-1.5, 2.5], height: 200, top: 42 });
  const b = scales({ y: [-0.2, 1.1], height: 214 });
  return <FlowLab id="fa-lab-evaluation" label="Reading f(x) with the kernel section min(x, ·)">
    <div className="fa-panels fa-panels--stack" data-mechanism="FA-L2">
      <Panel s={a} label="Slopes of f with the part before x shaded, and the slope of the kernel section">
        <Axes s={a} xTicks={[0, .25, .5, .75, 1]} yTicks={[-1, 0, 1, 2]} yLabel="slopes" />
        {state.intervals.map(item => <g key={item.left}>
          <rect className="fa-bar fa-ref" x={a.sx(item.left) + 2} width={a.sx(.25) - a.sx(0) - 4} y={a.sy(Math.max(0, item.slope))} height={Math.abs(a.sy(item.slope) - a.sy(0))} />
          {item.overlap > 0 && <rect className="fa-bar fa-result fa-overlap" x={a.sx(item.left) + 2} width={Math.max(0, a.sx(item.left + item.overlap) - a.sx(item.left) - 2)} y={a.sy(Math.max(0, item.slope))} height={Math.abs(a.sy(item.slope) - a.sy(0))} />}
        </g>)}
        <path className="fa-line fa-cmp" d={`M${a.sx(0)},${a.sy(1)} L${a.sx(x)},${a.sy(1)} L${a.sx(x)},${a.sy(0)} L${a.sx(1)},${a.sy(0)}`} />
        <text className="fa-label fa-cmp" x={a.sx(1)} y={a.sy(-1.25)} textAnchor="end">dashed: kₓ′</text>
      </Panel>
      <Panel s={b} label="The function f, the section kₓ and the reading f(x)">
        <Axes s={b} xTicks={[0, .25, .5, .75, 1]} yTicks={[0, .5, 1]} />
        {x > 0 && <path className="fa-line fa-ghost" d={curvePath(t => ghostScale * Math.min(x, t), b, 240, [x])} />}
        <path className="fa-line fa-cmp" d={curvePath(t => Math.min(x, t), b, 240, [x])} />
        <path className="fa-line fa-result" d={curvePath(state.valueAt, b, 240, [.25, .5, .75])} />
        <line className="fa-query" x1={b.sx(x)} x2={b.sx(x)} y1={b.top} y2={b.height - b.bottom} />
        <circle className="fa-dot fa-result" cx={b.sx(x)} cy={b.sy(state.evaluation)} r={4} />
        <text className="fa-label fa-cmp" x={b.sx(.98)} y={b.sy(Math.min(x, .98)) - 6} textAnchor="end">kₓ</text>
        <text className="fa-label fa-result" x={b.sx(.06)} y={b.sy(state.valueAt(.06)) - 8} textAnchor="middle">f</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Reading location x" value={x} onChange={setX} min={0} max={1} step={0.025} />
      <Reset onClick={() => setX(0.6)} />
    </FlowControls>
    <FlowReadout>Kernel section kₓ = min(x, ·). Shaded slope area <strong>f(x) = ⟨f, kₓ⟩ = {fmt(state.evaluation)}</strong>; with ‖f‖² = {fmt(state.squaredNorm)}, the bound is √x‖f‖ = <strong>{fmt(state.bound)}</strong>. {x > 0 ? 'The faint curve is the function of the same norm that attains the bound at this x.' : 'At the anchor every function in the space reads 0, so both the reading and the bound are 0.'}</FlowReadout>
  </FlowLab>;
}

// L3: the whole quadratic form cᵀKc with c = (1, −1, 1).
export function KernelValidityLab() {
  const [kind, setKind] = useState('polynomial');
  const state = kernelValidityState(kind);
  const maxAbs = Math.max(...state.contributions.flat().map(Math.abs), 1);
  const sk = scales({ width: 230, height: 210 });
  const sc = scales({ width: 230, height: 262 });
  return <FlowLab id="fa-lab-validity" label="Checking every coefficient direction of a Gram matrix">
    <div className="fa-panels" data-mechanism="FA-L3">
      <Panel s={sk} grid label="Gram matrix K">
        <SignedGrid s={sk} matrix={state.gram} labels={state.labels} maxAbs={Math.max(...state.gram.flat().map(Math.abs))} x0={72} y0={58} cell={48} title="K" />
      </Panel>
      <Panel s={sc} grid label="The nine signed products with coefficients 1, −1, 1">
        <SignedGrid s={sc} matrix={state.contributions} labels={state.labels} maxAbs={maxAbs} x0={72} y0={58} cell={48} title="cᵢKᵢⱼcⱼ" />
        <SignKey x={22} y={214} />
      </Panel>
    </div>
    <FlowControls>
      <FlowChoice label="Similarity" value={kind} onChange={setKind} options={[['polynomial', 'Polynomial features'], ['bigrams', 'String bigrams'], ['invalid', 'Three-object score']]} />
    </FlowControls>
    <FlowReadout>Adding the nine products gives <strong>cᵀKc = {fmt(state.quadratic)}</strong>. {state.valid ? 'This kernel is built from features, so every such sum is a squared length and cannot be negative.' : 'A squared length cannot be negative, so this score is not a kernel, even though every pair looks reasonable.'}</FlowReadout>
  </FlowLab>;
}

// L4: an invisible wiggle changes the norm but none of the readings.
export function RepresenterGeometryLab() {
  const [amplitude, setAmplitude] = useState(0.5);
  const [extra, setExtra] = useState(false);
  const state = representerState(amplitude, extra);
  const slice = representerSlice(amplitude);
  const s = scales({ y: [-1.6, 2.2], height: 246 });
  const v = scales({ x: [-0.3, 2.9], y: [-4.4, 4.4], width: 240, height: 250, left: 12, right: 12, bottom: 30, top: 30 });
  const P = point => [v.sx(point[0]), v.sy(point[1])];
  return <FlowLab id="fa-lab-representer" label="A component the readings cannot see">
    <div className="fa-panels" data-mechanism="FA-L4">
      <Panel s={s} label="Minimal-energy tent, the wiggle and their sum">
        <Axes s={s} xTicks={[0, .25, .5, 1]} yTicks={[-1, 0, 1, 2]} />
        <path className="fa-line fa-cmp" d={curvePath(state.wiggle, s, 240, [.25, .5])} />
        <path className="fa-line fa-ref" d={curvePath(state.total, s, 240, [.25, .5])} />
        <path className="fa-line fa-result" d={curvePath(state.baseline, s, 240, [.5])} />
        {state.observations.map(x => <circle key={x} className="fa-dot fa-ref" cx={s.sx(x)} cy={s.sy(x === 0.25 ? 0.5 : state.baseline(x))} r={4.5} />)}
        <text className="fa-label fa-result" x={s.sx(.62)} y={s.sy(state.baseline(.62)) - 8}>tent p</text>
        <text className="fa-label fa-cmp" x={s.sx(.75)} y={s.sy(0) + 20} textAnchor="middle">wiggle</text>
      </Panel>
      <Panel s={v} small label="Exact two-dimensional slice: p along W and the wiggle perpendicular to it">
        <ArrowDefs />
        <line className="fa-subspace" x1={v.sx(-0.3)} x2={v.sx(2.9)} y1={v.sy(0)} y2={v.sy(0)} />
        <text className="fa-label fa-muted" x={v.sx(-0.28)} y={v.sy(0) + (amplitude >= 0 ? 18 : -6)}>W</text>
        <line className="fa-vector fa-result" x1={P([0, 0])[0]} y1={P([0, 0])[1]} x2={P(slice.p)[0]} y2={P(slice.p)[1]} markerEnd="url(#fa-lab-arrow)" />
        {amplitude !== 0 && <path className="fa-right-angle" d={`M${P(slice.p)[0] - 9},${P(slice.p)[1]} L${P(slice.p)[0] - 9},${P(slice.p)[1] + (amplitude > 0 ? -9 : 9)} L${P(slice.p)[0]},${P(slice.p)[1] + (amplitude > 0 ? -9 : 9)}`} />}
        {amplitude !== 0 && <line className="fa-vector fa-cmp" x1={P(slice.p)[0]} y1={P(slice.p)[1]} x2={P(slice.total)[0]} y2={P(slice.total)[1]} />}
        {amplitude !== 0 && <text className="fa-label fa-cmp" x={P(slice.p)[0] + 6} y={(P(slice.p)[1] + P(slice.total)[1]) / 2 + 4}>wiggle</text>}
        <line className="fa-vector fa-ref" x1={P([0, 0])[0]} y1={P([0, 0])[1]} x2={P(slice.total)[0]} y2={P(slice.total)[1]} markerEnd="url(#fa-lab-arrow)" />
        <text className="fa-label fa-result" x={P([1, 0])[0]} y={P([1, 0])[1] + (amplitude >= 0 ? 16 : -8)} textAnchor="middle">p</text>
        {amplitude !== 0 && <text className="fa-label fa-ref" x={P(slice.total)[0] - 12} y={P(slice.total)[1] + (amplitude > 0 ? -8 : 20)} textAnchor="end">p + wiggle</text>}
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Wiggle height A" value={amplitude} onChange={setAmplitude} min={-1.5} max={1.5} step={0.05} />
      <FlowChoice label="Readings" value={extra} onChange={setExtra} options={[[false, 'At 0.5 and 1'], [true, 'Add 0.25']]} />
      <Reset onClick={() => { setAmplitude(0.5); setExtra(false); }} />
    </FlowControls>
    <FlowReadout>{extra
      ? <>With a reading at 0.25 the wiggle is no longer invisible: the curve misses the new target by <strong>{fmt(Math.abs(state.extraResidual))}</strong>.</>
      : <>The readings at 0.5 and 1 are still <strong>1 and 0</strong>, but the energy is 4 + 8A² = <strong>{fmt(state.totalEnergy)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

function ArrowDefs() {
  return <defs><marker id="fa-lab-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke" /></marker></defs>;
}

// L5: λ trades training error against function norm on five readings, γ fixed at 10.
export function KernelRidgeLab() {
  const [lambda, setLambda] = useState(0.01);
  const state = kernelRidgeState(10, lambda, 0.5, 'curve');
  const s = scales({ x: [-0.1, 1.1], y: [-1.45, 1.6], height: 284 });
  return <FlowLab id="fa-lab-ridge" label="Kernel ridge regression: changing the penalty">
    <div className="fa-panels" data-mechanism="FA-L5">
      <Panel s={s} label="Five weighted kernel sections, their sum and the residuals">
        <Axes s={s} xTicks={[0, .25, .5, .75, 1]} yTicks={[-.5, 0, .5, 1, 1.5]} />
        {state.xs.map((x0, i) => <g key={i}>
          <path className="fa-line fa-section" d={curvePath(t => state.alpha[i] * Math.exp(-10 * (t - x0) ** 2), s)} />
          <text className="fa-label fa-muted" x={s.sx(x0)} y={s.sy(-0.98) + (i % 2 ? 21 : 0)} textAnchor="middle">x{'₁₂₃₄₅'[i]} {state.alpha[i] >= 0 ? '+' : '−'}{fmt(Math.abs(state.alpha[i]), 2)}</text>
        </g>)}
        <path className="fa-line fa-result fa-thick" d={curvePath(state.predict, s)} />
        {state.xs.map((x0, i) => <g key={`p${i}`}><line className="fa-resid" x1={s.sx(x0)} x2={s.sx(x0)} y1={s.sy(state.ys[i])} y2={s.sy(state.predict(x0))} /><circle className="fa-dot fa-ref" cx={s.sx(x0)} cy={s.sy(state.ys[i])} r={4} /></g>)}
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Penalty λ" value={lambda} onChange={setLambda} min={0.0005} max={0.5} step={0.0005} />
      <Reset onClick={() => setLambda(0.01)} />
    </FlowControls>
    <FlowReadout>Training MSE <strong>{fmt(state.trainMse)}</strong>, squared function norm <strong>{fmt(state.squaredNorm)}</strong>, objective {fmt(state.objective)} (diagonal shift nλ = {fmt(state.shift)}).</FlowReadout>
  </FlowLab>;
}

// L6: bandwidth on the capstone's own data with λ fixed at .001.
export function BandwidthLab() {
  const [logGamma, setLogGamma] = useState(1);
  const gamma = 10 ** logGamma;
  const state = bandwidthState(gamma);
  const s = scales({ x: [-1.9, 1.9], y: [-1.6, 1.6], height: 240 });
  return <FlowLab id="fa-lab-bandwidth" label="Changing the RBF bandwidth on the validation experiment">
    <div className="fa-panels" data-mechanism="FA-L6">
      <Panel s={s} label="Training points, validation points and the fitted function">
        <Axes s={s} xTicks={[-1.5, 0, 1.5]} yTicks={[-1, 0, 1]} xLabel="standardized x" />
        <path className="fa-line fa-result" d={curvePath(state.predict, s, 400)} />
        {state.train.map(([x, y], i) => <circle key={`t${i}`} className="fa-dot fa-ref" cx={s.sx(x)} cy={s.sy(y)} r={3} />)}
        {state.validation.map(([x, y], i) => <rect key={`v${i}`} className="fa-dot fa-cmp-fill" x={s.sx(x) - 3} y={s.sy(y) - 3} width={6} height={6} />)}
        <text className="fa-label fa-muted" x={s.sx(-1.85)} y={s.sy(1.45)}>● training · ■ validation</text>
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Bandwidth γ" value={logGamma} onChange={setLogGamma} min={-1} max={1.6} step={0.05} format={value => fmt(10 ** value, 3)} />
      <Reset onClick={() => setLogGamma(1)} />
    </FlowControls>
    <FlowReadout>Similarity falls to e⁻¹ at distance <strong>{fmt(state.reach, 3)}</strong>. Training MSE {fmt(state.trainMse)}, validation MSE <strong>{fmt(state.validationMse)}</strong> (λ = 0.001).</FlowReadout>
  </FlowLab>;
}

// L7: equal low moments, zero polynomial difference, nonzero Gaussian witness.
export function KernelMeanLab() {
  const [gamma, setGamma] = useState(1);
  const state = distributionEmbeddingState(gamma, false);
  const s = scales({ x: [-3, 3], y: [-0.75, 1.15], height: 270 });
  return <FlowLab id="fa-lab-means" label="Two laws with equal low moments compared by two kernels">
    <div className="fa-panels" data-mechanism="FA-L7">
      <Panel s={s} label="Atoms of P and Q, the Gaussian witness and the zero polynomial difference">
        <Axes s={s} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-.5, 0, .5]} xLabel="x" />
        {state.support.map((x, i) => <g key={x}>
          {state.p[i] > 0 && <line className="fa-stem fa-ref" x1={s.sx(x) - 3} x2={s.sx(x) - 3} y1={s.sy(0)} y2={s.sy(state.p[i])} />}
          {state.q[i] > 0 && <line className="fa-stem fa-cmp" x1={s.sx(x) + 3} x2={s.sx(x) + 3} y1={s.sy(0)} y2={s.sy(state.q[i])} />}
        </g>)}
        <line className="fa-line fa-zero-witness" x1={s.sx(-3)} x2={s.sx(3)} y1={s.sy(0)} y2={s.sy(0)} />
        <path className="fa-line fa-result fa-thick" d={curvePath(state.witness, s, 300)} />
        <text className="fa-label fa-ref" x={s.sx(-1)} y={s.sy(.5) - 8} textAnchor="middle">P: ½ at ±1</text>
        <text className="fa-label fa-cmp" x={s.width - s.right} y={s.sy(.75) - 10} textAnchor="end">Q: ¾ at 0, ⅛ at ±2</text>
        <text className="fa-label fa-result" x={s.sx(-2.95)} y={s.sy(1.08)}>Gaussian μ<tspan className="fa-sub" baselineShift="sub">P</tspan> − μ<tspan className="fa-sub" baselineShift="sub">Q</tspan></text>
      </Panel>
    </div>
    <p className="fa-moments">Means 0 / 0 · second moments 1 / 1 · fourth moments 1 / 4. The pale line at 0 is the polynomial kernel (1+xz)²'s difference, zero everywhere.</p>
    <FlowControls>
      <FlowSlider name="Gaussian γ" value={gamma} onChange={setGamma} min={0.05} max={8} step={0.05} />
      <Reset onClick={() => setGamma(1)} />
    </FlowControls>
    <FlowReadout>Gaussian MMD² = <strong>{fmt(state.squaredMmd)}</strong>, so the unit witness separates the laws by <strong>{fmt(state.mmd)}</strong>; the polynomial kernel gives 0.</FlowReadout>
  </FlowLab>;
}

// L8: one reading's optimal weight, the projected representer and its residual.
export function KernelQuadratureLab() {
  const [node, setNode] = useState(0.5);
  const state = kernelQuadratureState(node);
  const s = scales({ y: [-0.15, 0.6], height: 230, right: 86 });
  // Short labels at the right-hand ends of the three curves, pushed apart when their ends meet.
  const ends = [
    { key: 'mean', value: state.mean(1), className: 'fa-ref', text: <>μ<tspan className="fa-sub" baselineShift="sub">U</tspan></> },
    { key: 'projection', value: state.weight * node, className: 'fa-cmp', text: 'w·kₓ' },
    { key: 'residual', value: state.residual(1), className: '', text: 'residual' }
  ].sort((a, b) => b.value - a.value);
  const gap = 30;
  let previous = -Infinity;
  ends.forEach(item => { item.y = Math.max(s.sy(item.value) + 5, previous + gap); previous = item.y; });
  const overflow = previous - (s.height - s.bottom + 4);
  if (overflow > 0) ends.forEach(item => { item.y -= overflow; });
  return <FlowLab id="fa-lab-quadrature" label="Integrating with one reading">
    <div className="fa-panels" data-mechanism="FA-L8">
      <Panel s={s} label="Integration representer, its projection on the section at x and the residual">
        <Axes s={s} xTicks={[0, .5, 1]} yTicks={[0, .25, .5]} />
        <path className="fa-line fa-ref" d={curvePath(state.mean, s)} />
        <path className="fa-line fa-cmp" d={curvePath(t => state.weight * Math.min(node, t), s, 240, [node])} />
        <path className="fa-line fa-resid" d={curvePath(state.residual, s, 240, [node])} />
        <line className="fa-query" x1={s.sx(node)} x2={s.sx(node)} y1={s.top} y2={s.height - s.bottom} />
        {ends.map(item => <text key={item.key} className={`fa-label ${item.className}`} x={s.sx(1) + 7} y={item.y}>{item.text}</text>)}
      </Panel>
    </div>
    <FlowControls>
      <FlowSlider name="Reading location x" value={node} onChange={setNode} min={0} max={1} step={0.01} />
      <Reset onClick={() => setNode(0.5)} />
    </FlowControls>
    <FlowReadout>{state.endpointNote ?? <>Best weight <strong>w = {fmt(state.weight)}</strong>; worst-case error over ‖f‖ ≤ 1 is <strong>{fmt(state.error)}</strong>. For f(t) = t the estimate is {fmt(state.estimateLinear)} against the integral 0.5.</>}</FlowReadout>
  </FlowLab>;
}
