import { useRef } from 'react';
import { useLabelClearance } from './labelClearance.js';
import { flowNumber } from './LessonFlow.jsx';
import { sumCurves, differenceMeasures, minKernelMode, minKernelEigenvalue, identityPartialSum, identityPartialMeasures, gramOperatorBridge, kernelRidgeState, kernelValidityState } from '../../data/functional-analysis-models.js';
import './functional-analysis-labs.css';

// Drawings for Functional Analysis & RKHS. Colour roles follow the mathematics visual
// vocabulary: amber = selected/result object, pale neutral = fixed reference, cyan dashed =
// comparison operand, dotted = residual. Lavender and rose identify the two readings in F09.
export const fmt = (value, digits = 6) => flowNumber(value, digits);

export function scales({ width = 360, height = 220, left = 46, right = 14, top = 14, bottom = 44, x = [0, 1], y = [0, 1] }) {
  const sx = value => left + (value - x[0]) * (width - left - right) / (x[1] - x[0]);
  const sy = value => height - bottom - (value - y[0]) * (height - top - bottom) / (y[1] - y[0]);
  return { sx, sy, width, height, left, right, top, bottom, x, y };
}

export function curvePath(fn, s, steps = 240, knots = [], domain = s.x) {
  const points = [...new Set([...Array.from({ length: steps + 1 }, (_, i) => domain[0] + (domain[1] - domain[0]) * i / steps), ...knots.filter(k => k >= domain[0] && k <= domain[1])])].sort((a, b) => a - b);
  return points.map((t, i) => `${i ? 'L' : 'M'}${s.sx(t).toFixed(2)},${s.sy(fn(t)).toFixed(2)}`).join(' ');
}

export function areaPath(fn, s, steps = 240, knots = []) {
  return `${curvePath(fn, s, steps, knots)} L${s.sx(s.x[1]).toFixed(2)},${s.sy(0).toFixed(2)} L${s.sx(s.x[0]).toFixed(2)},${s.sy(0).toFixed(2)} Z`;
}

// Axes with a few labelled ticks; the zero line is drawn when it lies inside the range.
export function Axes({ s, xTicks = [s.x[0], s.x[1]], yTicks = [s.y[0], s.y[1]], xLabel = 't', yLabel }) {
  return <g className="fa-axes">
    {s.y[0] < 0 && s.y[1] > 0 && <line className="fa-zero" x1={s.left} x2={s.width - s.right} y1={s.sy(0)} y2={s.sy(0)} />}
    <line x1={s.left} x2={s.width - s.right} y1={s.height - s.bottom} y2={s.height - s.bottom} />
    <line x1={s.left} x2={s.left} y1={s.top} y2={s.height - s.bottom} />
    {xTicks.map(t => <g key={`x${t}`}><line x1={s.sx(t)} x2={s.sx(t)} y1={s.height - s.bottom - 4} y2={s.height - s.bottom} /><text x={s.sx(t)} y={s.height - s.bottom + 17} textAnchor="middle">{fmt(t, 3)}</text></g>)}
    {yTicks.map(t => <g key={`y${t}`}>{/* A tick on the horizontal axis itself would only touch the corner label. */}{Math.abs(s.sy(t) - (s.height - s.bottom)) > .5 && <line x1={s.left} x2={s.left + 4} y1={s.sy(t)} y2={s.sy(t)} />}<text x={s.left - 7} y={s.sy(t) + 4} textAnchor="end">{fmt(t, 3)}</text></g>)}
    {xLabel && <text className="fa-axis-name" x={(s.left + s.width - s.right) / 2} y={s.height - 6} textAnchor="middle">{xLabel}</text>}
    {yLabel && <text className="fa-axis-name" x={s.left - 2} y={s.top - 8} textAnchor="start">{yLabel}</text>}
  </g>;
}

// One drawing in the reading flow: no title or frame; the lead sentence names what to look at.
export function Drawing({ id, label, children, caption, wide = false }) {
  return <figure className={`fa-figure${wide ? ' fa-figure--wide' : ''}`} data-mechanism={id} aria-label={label}>
    <div className="fa-panels">{children}</div>
    {caption && <figcaption className="fa-caption">{caption}</figcaption>}
  </figure>;
}

export function Panel({ s, label, children, small = false, grid = false }) {
  const ref = useRef(null);
  useLabelClearance(ref, 'text.fa-label:not(.fa-fixed)');
  return <svg ref={ref} className={`fa-svg${small ? ' fa-svg--small' : ''}${grid ? ' fa-svg--grid' : ''}`} viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={label}><title>{label}</title>{children}</svg>;
}

// F01: two curves and their sum, with the heights added at three marked inputs.
export function CurveSumDrawing() {
  const s = scales({ y: [0, 1.6], height: 230 });
  const { f, g, marks } = sumCurves;
  const sum = t => f(t) + g(t);
  return <Drawing id="FA-F01" label="Two curves f and g and their pointwise sum" caption="At each marked input the sum's height (amber) is the height of f (pale) stacked on the height of g (dashed). Nothing else is needed to add two functions.">
    <Panel s={s} label="f(t)=t, g(t)=sin(πt)/2 and f+g on [0,1]">
      <Axes s={s} xTicks={[0, .25, .5, .75, 1]} yTicks={[0, .5, 1, 1.5]} />
      <path className="fa-line fa-ref" d={curvePath(f, s)} />
      <path className="fa-line fa-cmp" d={curvePath(g, s)} />
      <path className="fa-line fa-result" d={curvePath(sum, s)} />
      {marks.map(t => <g key={t}>
        <line className="fa-stack fa-ref" x1={s.sx(t) - 3} x2={s.sx(t) - 3} y1={s.sy(0)} y2={s.sy(f(t))} />
        <line className="fa-stack fa-cmp" x1={s.sx(t) + 3} x2={s.sx(t) + 3} y1={s.sy(f(t))} y2={s.sy(sum(t))} />
        <circle className="fa-dot fa-result" cx={s.sx(t)} cy={s.sy(sum(t))} r={3.5} />
      </g>)}
      <text className="fa-label fa-ref" x={s.sx(.93)} y={s.sy(f(.93)) + 16}>f</text>
      <text className="fa-label fa-cmp" x={s.sx(.9)} y={s.sy(g(.9)) + 18} textAnchor="middle">g</text>
      <text className="fa-label fa-result" x={s.sx(.6)} y={s.sy(sum(.6)) - 8}>f + g</text>
    </Panel>
  </Drawing>;
}

// F02: one anchored difference d=f−g measured by its largest height, squared area and squared slope area.
export function ThreeNormsDrawing() {
  const { difference, slope, supremum, squaredL2, slopeEnergy } = differenceMeasures;
  const a = scales({ y: [-0.25, 1.1], height: 212, top: 26 });
  const b = scales({ y: [0, 1.1], height: 212, top: 26 });
  const c = scales({ y: [0, 7], height: 212, top: 26 });
  return <Drawing id="FA-F02" label="The difference f−g measured three ways" caption={<>First panel: the largest height, sup|d| = {fmt(supremum)}, at t = 1. Second: the shaded area under d² is ∫d² = 1/3 − 1/π + 1/8 ≈ {fmt(squaredL2)}. Third: the shaded area under (d′)² is ∫(d′)² = 1 + π²/8 ≈ {fmt(slopeEnergy)}; it counts as a norm here only because d(0) = 0.</>}>
    <Panel s={a} label="d(t) with its largest height marked">
      <Axes s={a} xTicks={[0, .5, 1]} yTicks={[0, 1]} yLabel="d" />
      <path className="fa-line fa-result" d={curvePath(difference, a)} />
      <line className="fa-resid" x1={a.sx(1)} x2={a.sx(1)} y1={a.sy(0)} y2={a.sy(1)} />
      <text className="fa-label" x={a.sx(.8)} y={a.sy(.86)} textAnchor="end">largest |d|</text>
    </Panel>
    <Panel s={b} label="d squared with its area shaded">
      <Axes s={b} xTicks={[0, .5, 1]} yTicks={[0, 1]} yLabel="d²" />
      <path className="fa-area" d={areaPath(t => difference(t) ** 2, b)} />
      <path className="fa-line fa-result" d={curvePath(t => difference(t) ** 2, b)} />
      <text className="fa-label" x={b.sx(.45)} y={b.sy(.55)}>area ∫d²</text>
    </Panel>
    <Panel s={c} label="slope of d squared with its area shaded">
      <Axes s={c} xTicks={[0, .5, 1]} yTicks={[0, 3, 6]} yLabel="(d′)²" />
      <path className="fa-area" d={areaPath(t => slope(t) ** 2, c)} />
      <path className="fa-line fa-result" d={curvePath(t => slope(t) ** 2, c)} />
      <text className="fa-label" x={c.sx(.32)} y={c.sy(4.2)} textAnchor="middle">area ∫(d′)²</text>
    </Panel>
  </Drawing>;
}

// F02a: the ℓ¹ and ℓ² unit balls with u, v and the diagonals u ± v, drawn at equal scale.
export function UnitBallsDrawing() {
  const s = scales({ x: [-1.45, 1.45], y: [-1.45, 1.45], width: 230, height: 230, left: 10, right: 10, top: 10, bottom: 10 });
  const P = ([a, b]) => [s.sx(a), s.sy(b)];
  const origin = P([0, 0]);
  const panel = (kind, title, length) => <Panel s={s} grid label={`The ${title} with u, v, u + v and u − v`} key={kind}>
    <ArrowMarker />
    <line className="fa-level" x1={s.sx(-1.45)} x2={s.sx(1.45)} y1={origin[1]} y2={origin[1]} />
    <line className="fa-level" x1={origin[0]} x2={origin[0]} y1={s.sy(-1.45)} y2={s.sy(1.45)} />
    {kind === 'l1'
      ? <path className="fa-line fa-ref fa-thin" d={`M${P([1, 0])} L${P([0, 1])} L${P([-1, 0])} L${P([0, -1])} Z`} />
      : <circle className="fa-line fa-ref fa-thin" cx={origin[0]} cy={origin[1]} r={s.sx(1) - s.sx(0)} />}
    <text className="fa-label fa-muted" x={s.sx(-1.4)} y={s.sy(1.2)}>{title}</text>
    <Arrow from={origin} to={P([1, 0])} className="fa-ref" />
    <Arrow from={origin} to={P([0, 1])} className="fa-cmp" />
    <Arrow from={origin} to={P([1, 1])} className="fa-result" />
    <Arrow from={origin} to={P([1, -1])} className="fa-result" />
    <text className="fa-label fa-ref" x={s.sx(1.04)} y={s.sy(0.1)}>u</text>
    <text className="fa-label fa-cmp" x={s.sx(0.1)} y={s.sy(1.1)}>v</text>
    <text className="fa-label fa-result" x={s.sx(0.98)} y={s.sy(1.18)} textAnchor="end">u + v</text>
    <text className="fa-label fa-result" x={s.sx(0.98)} y={s.sy(-1.3)} textAnchor="end">u − v</text>
    <text className="fa-label fa-result" x={s.sx(0.5)} y={s.sy(0.18)}>{length}</text>
    <text className="fa-label fa-result" x={s.sx(0.5)} y={s.sy(-0.32)}>{length}</text>
  </Panel>;
  return <Drawing id="FA-F02a" label="Unit balls of the ℓ¹ and ℓ² norms with the parallelogram test" caption={<>First panel: the ℓ¹ unit ball |a| + |b| ≤ 1 is a diamond. u = (1, 0) (pale) and v = (0, 1) (dashed) lie on it, and both diagonals u + v and u − v (amber) have ℓ¹ length 2, so ‖u + v‖₁² + ‖u − v‖₁² = 4 + 4 = 8, against 2‖u‖₁² + 2‖v‖₁² = 4. Second panel: the Euclidean unit ball is a circle; the same diagonals have length √2, so the squared diagonals add to 2 + 2 = 4, equal to 2‖u‖² + 2‖v‖² = 4, as the parallelogram identity requires. Both panels use equal horizontal and vertical scales.</>}>
    {panel('l1', 'ℓ¹ ball', '2')}
    {panel('l2', 'ℓ² ball', '√2')}
  </Drawing>;
}

// F03: truncations of (1, 1/2, 1/4, ...) as bars; the missing tail is drawn faint.
export function CompletionDrawing() {
  const s = scales({ x: [0, 8], y: [0, 1.1], height: 230, left: 64 });
  const rows = [1, 2, 4];
  const rowHeight = 0.26;
  const bar = (k, row, kept) => {
    const base = 1.02 - row * rowHeight - rowHeight * 0.85;
    const h = 2 ** -k * rowHeight * 0.8;
    return <rect key={`${row}-${k}`} className={kept ? 'fa-bar fa-result' : 'fa-bar fa-missing'} x={s.sx(k + 0.12)} width={s.sx(0.76) - s.sx(0)} y={s.sy(base + h)} height={s.sy(base) - s.sy(base + h)} />;
  };
  return <Drawing id="FA-F03" label="Finite truncations of the sequence 1, 1/2, 1/4 and its infinite limit" caption="Each row is one sequence; bar k has height 2⁻ᵏ. Rows n = 1, 2, 4 keep their first n entries (amber) and are zero afterwards. The bottom row is the limit: every entry is nonzero, so it is not finitely supported. After n entries the missing squared tail is (4/3)·4⁻ⁿ: 1/3, 1/12 and 1/192 for the three rows.">
    <Panel s={s} label="Bars for truncations n=1,2,4 and the limit">
      {rows.map((n, row) => <g key={n}>
        <text className="fa-label" x={s.left - 8} y={s.sy(1.02 - row * rowHeight - rowHeight * 0.6)} textAnchor="end">n = {n}</text>
        {Array.from({ length: 8 }, (_, k) => bar(k, row, k < n))}
      </g>)}
      <text className="fa-label" x={s.left - 8} y={s.sy(1.02 - 3 * rowHeight - rowHeight * 0.6)} textAnchor="end">limit</text>
      {Array.from({ length: 8 }, (_, k) => bar(k, 3, true))}
      <text className="fa-label fa-muted" x={s.sx(7.9)} y={s.height - 6} textAnchor="end">entries continue …</text>
    </Panel>
  </Drawing>;
}

function Arrow({ from, to, className = '' }) {
  return <line className={`fa-vector ${className}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} markerEnd="url(#fa-arrow)" />;
}
function ArrowMarker() {
  return <defs><marker id="fa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke" /></marker></defs>;
}

// F04: projection of f(t)=t onto the constants in L2[0,1], an exact two-dimensional slice.
export function ProjectionDrawing() {
  // Orthonormal coordinates: e1 = 1, e2 = sqrt(12)(t − 1/2). Then f = (1/2) e1 + (1/sqrt 12) e2.
  const s = scales({ x: [-0.1, 0.75], y: [-0.08, 0.38], width: 360, height: 220, left: 18, bottom: 22 });
  const origin = [s.sx(0), s.sy(0)];
  const f = [s.sx(0.5), s.sy(1 / Math.sqrt(12))];
  const p = [s.sx(0.5), s.sy(0)];
  return <Drawing id="FA-F04" label="Projection of f(t)=t onto the constant functions" caption={<>The horizontal line is W, the constant functions, drawn along the unit vector 1. The closest point to f is p = 1/2 (amber). The residual f − p = t − 1/2 (dotted) meets W at a right angle. Squared lengths: ‖f‖² = 1/3, ‖p‖² = 1/4, ‖f − p‖² = 1/12, and 1/4 + 1/12 = 1/3. The drawing uses equal horizontal and vertical scales, so its lengths and angle are exact.</>}>
    <Panel s={s} label="Vector f, its projection p on the line of constants, and the perpendicular residual">
      <ArrowMarker />
      <line className="fa-subspace" x1={s.sx(-0.1)} x2={s.sx(0.75)} y1={s.sy(0)} y2={s.sy(0)} />
      <text className="fa-label fa-muted" x={s.sx(0.75) - 2} y={s.sy(0) + 18} textAnchor="end">W</text>
      <Arrow from={origin} to={f} className="fa-ref" />
      <Arrow from={origin} to={p} className="fa-result" />
      <line className="fa-resid" x1={p[0]} y1={p[1]} x2={f[0]} y2={f[1]} />
      <path className="fa-right-angle" d={`M${p[0] - 9},${p[1]} L${p[0] - 9},${p[1] - 9} L${p[0]},${p[1] - 9}`} />
      <text className="fa-label fa-ref" x={f[0] + 6} y={f[1] - 4}>f(t) = t</text>
      <text className="fa-label fa-result" x={(origin[0] + p[0]) / 2} y={p[1] + 16} textAnchor="middle">p = 1/2</text>
      <text className="fa-label" x={p[0] + 6} y={(p[1] + f[1]) / 2 + 4}>f − p</text>
      <text className="fa-label fa-muted" x={origin[0] - 4} y={origin[1] + 16} textAnchor="middle">0</text>
    </Panel>
  </Drawing>;
}

// F05: a functional's level lines and its representer, in an exact two-dimensional space.
export function RieszDrawing() {
  // ℓ(v) = v₁ + v₂/2 = ⟨v, r⟩ with r = (1, 1/2); z = r/‖r‖² = (0.8, 0.4); u = (1, 0).
  const s = scales({ x: [-1.25, 1.5], y: [-0.5, 1.25], width: 360, height: 12 + 22 + 1.75 * (360 - 12 - 12) / 2.75, left: 12, right: 12, bottom: 12, top: 22 });
  // Level set v₁ + v₂/2 = c, drawn for v₂ from −0.5 to 1.2.
  const line = c => [[c + 0.25, -0.5], [c - 0.6, 1.2]];
  const P = v => [s.sx(v[0]), s.sy(v[1])];
  const origin = P([0, 0]);
  return <Drawing id="FA-F05" label="Level lines of a bounded functional and its representer" caption={<>The functional ℓ(v) = v₁ + v₂/2 is constant along each slanted line: ℓ = 0 (its nullspace), ℓ = 1 and ℓ = −1/2. Start from u = (1, 0), which has ℓ(u) = 1, and remove its projection onto the nullspace: z = (0.8, 0.4) (amber) is perpendicular to the nullspace and still has ℓ(z) = 1. Scaling it to r = z/‖z‖² = (1, 0.5) gives ℓ(v) = ⟨v, r⟩ for every v.</>}>
    <Panel s={s} label="Parallel level lines, the vector u, its corrected version z and the representer r">
      <ArrowMarker />
      {[-0.5, 0, 1].map(c => { const [a, b] = line(c); return <g key={c}><line className={c === 0 ? 'fa-subspace' : 'fa-level'} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} />{c === -0.5 ? <text className="fa-label fa-muted" x={P(a)[0] - 12} y={P(a)[1] - 2} textAnchor="end">ℓ = −1/2</text> : <text className="fa-label fa-muted" x={P(b)[0] + 10} y={P(b)[1] + 14}>ℓ = {c}</text>}</g>; })}
      <path className="fa-right-angle" d={`M${P([-0.045, 0.09])[0]},${P([-0.045, 0.09])[1]} L${P([0.0444, 0.1347])[0]},${P([0.0444, 0.1347])[1]} L${P([0.0894, 0.0447])[0]},${P([0.0894, 0.0447])[1]}`} />
      <Arrow from={origin} to={P([1, 0])} className="fa-ref" />
      <Arrow from={origin} to={P([0.8, 0.4])} className="fa-result" />
      <Arrow from={origin} to={P([1, 0.5])} className="fa-cmp" />
      <line className="fa-resid" x1={P([1, 0])[0]} y1={P([1, 0])[1]} x2={P([0.8, 0.4])[0]} y2={P([0.8, 0.4])[1]} />
      <text className="fa-label fa-ref" x={P([1, 0])[0] + 4} y={P([1, 0])[1] + 16}>u</text>
      <text className="fa-label fa-result" x={P([0.8, 0.4])[0] - 16} y={P([0.8, 0.4])[1] - 6}>z</text>
      <text className="fa-label fa-cmp" x={P([1, 0.5])[0] + 6} y={P([1, 0.5])[1] - 2}>r</text>
    </Panel>
  </Drawing>;
}

// F06: three sine modes and the partial expansions of f(t)=t.
export function ModeExpansionDrawing() {
  const a = scales({ y: [-1.6, 1.6], height: 200 });
  const b = scales({ y: [-0.1, 1.1], height: 200 });
  const hues = ['fa-lav', 'fa-rose', 'fa-cmp'];
  return <Drawing id="FA-F06" label="Orthonormal sine modes and partial expansions of f(t)=t" caption={<>First panel: e₁ (lavender), e₂ (rose) and e₃ (cyan, dashed), with eⱼ(t) = √2 sin((j − ½)πt). Second panel: the target t (pale) and its expansions with 1, 3 and 10 modes (amber gets brighter as terms are added). The L² squared lengths of those expansions are {fmt(identityPartialMeasures(1).squaredL2)}, {fmt(identityPartialMeasures(3).squaredL2)} and {fmt(identityPartialMeasures(10).squaredL2)}, approaching ‖t‖² = 1/3.</>}>
    <Panel s={a} label="First three sine modes">
      <Axes s={a} xTicks={[0, .5, 1]} yTicks={[-1, 0, 1]} />
      {[1, 2, 3].map((j, i) => <g key={j}><path className={`fa-line ${hues[i]}`} d={curvePath(t => minKernelMode(j, t), a)} />{/* e₂ and e₃ sit below their own falling branches, clear of the other modes. */}<text className={`fa-label ${hues[i]}`} x={[a.sx(0.18), a.sx(0.84), a.sx(0.46)][i]} y={[a.sy(minKernelMode(1, 0.18)) - 6, a.sy(-1.4), a.sy(-1.25)][i]} textAnchor={[undefined, 'middle', 'end'][i]}>e{['₁', '₂', '₃'][i]}</text></g>)}
    </Panel>
    <Panel s={b} label="f(t)=t and its expansions with 1, 3 and 10 modes">
      <Axes s={b} xTicks={[0, .5, 1]} yTicks={[0, .5, 1]} />
      <path className="fa-line fa-ref fa-thick" d={curvePath(t => t, b)} />
      {[1, 3, 10].map((n, i) => <path key={n} className={`fa-line fa-result fa-step-${i}`} d={curvePath(t => identityPartialSum(n, t), b)} />)}
      <text className="fa-label fa-result fa-step-0" x={b.sx(0.42)} y={b.sy(identityPartialSum(1, 0.42)) - 7} textAnchor="end">1 mode</text>
      <text className="fa-label" x={b.sx(0.97)} y={b.sy(1.04)} textAnchor="end">t, 3 and 10 modes</text>
    </Panel>
  </Drawing>;
}

// F07: slopes on four quarters above the accumulated anchored function.
export function SlopeAccumulationDrawing() {
  const slopes = [2, -1, 1, 0];
  const value = t => slopes.reduce((sum, g, i) => sum + g * Math.max(0, Math.min(t, (i + 1) / 4) - i / 4), 0);
  const a = scales({ y: [-1.5, 3], height: 216, top: 40 });
  const b = scales({ y: [-0.1, 0.8], height: 206, top: 26 });
  return <Drawing id="FA-F07" label="Slopes on four intervals and the curve they accumulate" caption="First panel: the slope g on each quarter, 2, −1, 1, 0. Second panel: f(t) = ∫₀ᵗ g, starting at f(0) = 0. Each quarter adds slope × width: +0.5, −0.25, +0.25, 0. The curve rises, falls and rises again, then stays flat where the slope is 0.">
    <Panel s={a} label="Slope bars on the four quarters">
      <Axes s={a} xTicks={[0, .25, .5, .75, 1]} yTicks={[-1, 0, 2]} yLabel="g = f′" />
      {slopes.map((g, i) => <g key={i}><rect className="fa-bar fa-ref" x={a.sx(i / 4) + 2} width={a.sx(.25) - a.sx(0) - 4} y={a.sy(Math.max(0, g))} height={Math.abs(a.sy(g) - a.sy(0))} /><text className="fa-label" x={a.sx(i / 4 + .125)} y={a.sy(Math.max(0, g)) - 5} textAnchor="middle">{fmt(g)}</text></g>)}
    </Panel>
    <Panel s={b} label="Accumulated function f">
      <Axes s={b} xTicks={[0, .25, .5, .75, 1]} yTicks={[0, .25, .5, .75]} yLabel="f" />
      <path className="fa-line fa-result" d={curvePath(value, b, 240, [.25, .5, .75])} />
      {[.25, .5, .75, 1].map(t => <circle key={t} className="fa-dot fa-result" cx={b.sx(t)} cy={b.sy(value(t))} r={3} />)}
    </Panel>
  </Drawing>;
}

// Diagonal hatching marks a negative cell; hue is not used for sign.
// Diagonal hatching; an optional clear rectangle (cell coordinates) keeps the printed value free of lines.
function Hatch({ x, y, size, width = size, clear }) {
  const lines = [];
  for (let k = 6; k < width + size; k += 6) lines.push([Math.max(0, k - size), Math.min(k, size), Math.min(k, width), Math.max(0, k - width)]);
  const parts = ([x1, y1, x2, y2]) => {
    if (!clear) return [[x1, y1, x2, y2]];
    let lo = 0, hi = 1;
    for (const [p, d, min, max] of [[x1, x2 - x1, clear[0], clear[2]], [y1, y2 - y1, clear[1], clear[3]]]) {
      if (Math.abs(d) < 1e-9) { if (p < min || p > max) return [[x1, y1, x2, y2]]; continue; }
      const a = (min - p) / d, b = (max - p) / d;
      lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b));
    }
    if (lo >= hi) return [[x1, y1, x2, y2]];
    const at = t => [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
    return [[0, lo], [hi, 1]].filter(([u, v]) => v - u > .01).map(([u, v]) => [...at(u), ...at(v)]);
  };
  return <g className="fa-hatch-lines">{lines.flatMap(parts).map(([x1, y1, x2, y2], i) => <line key={i} x1={x + x1} y1={y + y1} x2={x + x2} y2={y + y2} />)}</g>;
}

// Signed cell grid. Sign is carried by hatching and the printed value, magnitude by opacity.
export function SignedGrid({ s, matrix, labels, maxAbs, x0, y0, cell, title }) {
  return <g>
    {title && <text className="fa-label fa-fixed" x={x0} y={y0 - 34}>{title}</text>}
    {labels.map((label, j) => <text key={`c${j}`} className="fa-label fa-muted fa-fixed" x={x0 + cell * (j + .5)} y={y0 - 8} textAnchor="middle">{label}</text>)}
    {matrix.map((row, i) => <g key={i}>
      <text className="fa-label fa-muted fa-fixed" x={x0 - 6} y={y0 + cell * (i + .5) + 4} textAnchor="end">{labels[i]}</text>
      {row.map((value, j) => <g key={j}>
        <rect className="fa-cell" x={x0 + cell * j} y={y0 + cell * i} width={cell - 2} height={cell - 2} style={{ fillOpacity: 0.08 + 0.45 * Math.min(1, Math.abs(value) / maxAbs) }} />
        {value < -1e-12 && <Hatch x={x0 + cell * j} y={y0 + cell * i} size={cell - 2} clear={[cell * .04, cell * .24, cell * .94, cell * .76]} />}
        <text className="fa-cell-text" x={x0 + cell * (j + .5) - 1} y={y0 + cell * (i + .5) + 4} textAnchor="middle">{fmt(Math.abs(value) < 1e-12 ? 0 : value, 2)}</text>
      </g>)}
    </g>)}
  </g>;
}

export function SignKey({ x, y }) {
  return <g className="fa-key">
    <rect className="fa-cell" x={x} y={y} width={18} height={14} style={{ fillOpacity: .5 }} />
    <Hatch x={x} y={y} size={14} width={18} />
    <text className="fa-label fa-muted" x={x + 24} y={y + 12}>hatched: negative</text>
    <rect className="fa-cell" x={x} y={y + 24} width={18} height={14} style={{ fillOpacity: .5 }} />
    <text className="fa-label fa-muted" x={x + 24} y={y + 36}>solid: positive</text>
  </g>;
}

// F08: polynomial feature lift (constant coordinate omitted) and the Gram grid of the same inputs.
export function FeatureLiftDrawing() {
  const inputs = [-1, -0.5, 0, 0.5, 1];
  const a = scales({ x: [-1.6, 1.6], y: [-0.55, 1.25], width: 360, height: 250, left: 16, bottom: 16 });
  const lineV = u => 0.35 + 0.2 * u;
  const state = kernelValidityState('polynomial');
  const g = scales({ width: 360, height: 200 });
  return <Drawing id="FA-F08" label="Inputs lifted to polynomial features, and the Gram grid of three inputs" caption={<>First panel: each input x on the bottom line moves to the point (√2x, x²) on a parabola; the constant coordinate 1 of φ(x) = (1, √2x, x²) is omitted from the picture. A straight line in feature space, v = 0.35 + 0.2u (dashed), meets the parabola where the quadratic x² − 0.2√2x − 0.35 is zero: a linear rule in features is a quadratic rule in x. Second panel: for inputs −1, 0, 1 every Gram entry is the feature dot product ⟨φ(x), φ(z)⟩ = (1 + xz)².</>}>
    <Panel s={a} label="Inputs on a line and their lifted points on a parabola">
      <ArrowMarker />
      <line className="fa-subspace" x1={a.sx(-1.5)} x2={a.sx(1.5)} y1={a.sy(-0.4)} y2={a.sy(-0.4)} />
      <text className="fa-label fa-muted" x={a.sx(1.55)} y={a.sy(-0.4) + 4} textAnchor="end">x</text>
      <path className="fa-line fa-ref" d={curvePath(u => u * u / 2, a, 200, [], [-1.5, 1.5])} />
      <path className="fa-line fa-cmp" d={curvePath(lineV, a, 2, [], [-1.5, 1.5])} />
      {inputs.map(x => { const from = [a.sx(x), a.sy(-0.4)]; const to = [a.sx(Math.SQRT2 * x), a.sy(x * x)]; return <g key={x}>
        <circle className="fa-dot fa-ref" cx={from[0]} cy={from[1]} r={3.5} />
        <line className="fa-lift" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1] + 4} />
        <circle className="fa-dot fa-result" cx={to[0]} cy={to[1]} r={4} />
        <text className="fa-label fa-muted" x={from[0]} y={from[1] + 22} textAnchor="middle">{fmt(x)}</text>
      </g>; })}
      <text className="fa-label fa-muted" x={a.sx(-1.5)} y={a.sy(1.15)}>feature plane (√2x, x²)</text>
    </Panel>
    <Panel s={g} label="Gram matrix of inputs −1, 0, 1 under (1+xz)²">
      <SignedGrid s={g} matrix={state.gram} labels={state.labels} maxAbs={4} x0={120} y0={54} cell={44} title="K = ⟨φ(xᵢ), φ(xⱼ)⟩" />
    </Panel>
  </Drawing>;
}

// F09: the original two-point fit drawn as its two signed sections and their sum.
export function SectionSumDrawing() {
  const state = kernelRidgeState(1, 0.05, 0.5, 'original');
  const s = scales({ x: [-0.25, 1.25], y: [-0.5, 1.2], height: 240 });
  const section = i => t => state.alpha[i] * Math.exp(-((t - state.xs[i]) ** 2));
  const hues = ['fa-lav', 'fa-rose'];
  return <Drawing id="FA-F09" label="A kernel fit as the sum of two weighted kernel sections" caption={<>Reading x₁ = 0 (lavender) and its section α₁k(x₁, ·) with α₁ = {fmt(state.alpha[0], 3)}; reading x₂ = 1 (rose) and α₂k(x₂, ·) with α₂ = {fmt(state.alpha[1], 3)}. Their sum (amber) is the fitted function. At t = 0.5 the two sections contribute {fmt(state.contributions[0], 3)} and {fmt(state.contributions[1], 3)}, so the prediction is {fmt(state.prediction, 3)}.</>}>
    <Panel s={s} label="Two signed Gaussian sections and their sum">
      <Axes s={s} xTicks={[0, .5, 1]} yTicks={[-.5, 0, .5, 1]} />
      {[0, 1].map(i => <g key={i}><path className={`fa-line ${hues[i]}`} d={curvePath(section(i), s)} /><circle className={`fa-dot ${hues[i]}`} cx={s.sx(state.xs[i])} cy={s.sy(state.ys[i])} r={4.5} /></g>)}
      <path className="fa-line fa-result fa-thick" d={curvePath(state.predict, s)} />
      <line className="fa-resid" x1={s.sx(.5)} x2={s.sx(.5)} y1={s.sy(0)} y2={s.sy(state.prediction)} />
      <text className="fa-label fa-lav" x={s.sx(1.22)} y={s.sy(section(0)(1.22)) + 18} textAnchor="end">α₁k(0, ·)</text>
      <text className="fa-label fa-rose" x={s.sx(1.22)} y={s.sy(section(1)(1)) - 12} textAnchor="end">α₂k(1, ·)</text>
      <text className="fa-label fa-result" x={s.sx(.5) + 6} y={s.sy(state.prediction) + 22}>sum: {fmt(state.prediction, 3)}</text>
    </Panel>
  </Drawing>;
}

// F10: duplicate readings at 0.5 with conflicting targets; one function, many coefficient lists.
export function DuplicateReadingsDrawing() {
  const state = kernelRidgeState(4, 0.05, 0.3, 'duplicates');
  const s = scales({ x: [-0.1, 1.1], y: [-0.2, 1.7], height: 230 });
  return <Drawing id="FA-F10" label="Two conflicting targets at the same input and the single fitted value there" caption={<>Inputs 0, 0.5, 0.5, 1 with targets 0, 0.5, 1.5, 0; RBF γ = 4, average-loss λ = 0.05. Both readings at 0.5 receive the same fitted value {fmt(state.predict(0.5))}, between their targets. Their coefficients are {fmt(state.alpha[1], 3)} and {fmt(state.alpha[2], 3)}; only their sum {fmt(state.alpha[1] + state.alpha[2], 3)} affects the function, so adding (0, t, −t, 0) to α leaves the curve unchanged.</>}>
    <Panel s={s} label="Fitted curve through four readings, two of them at the same input">
      <Axes s={s} xTicks={[0, .5, 1]} yTicks={[0, .5, 1, 1.5]} />
      <path className="fa-line fa-result" d={curvePath(state.predict, s)} />
      {state.xs.map((x, i) => <g key={i}><circle className="fa-dot fa-ref" cx={s.sx(x)} cy={s.sy(state.ys[i])} r={4.5} /><line className="fa-resid" x1={s.sx(x)} x2={s.sx(x)} y1={s.sy(state.ys[i])} y2={s.sy(state.predict(x))} /></g>)}
      <text className="fa-label" x={s.sx(.5) + 8} y={s.sy(1.5) + 4}>target 1.5</text>
      <text className="fa-label" x={s.sx(.5)} y={s.sy(.5) + 24} textAnchor="middle">target 0.5</text>
    </Panel>
  </Drawing>;
}

// F11: Gram eigenvalues approach operator eigenvalues; n=50 eigenvectors sample the modes.
// Scientific notation with a true minus sign and superscript exponent, e.g. 8.34×10⁻⁴.
const SUPERSCRIPT = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export function sci(value, digits = 2) {
  const [mantissa, exponent] = value.toExponential(digits).split('e');
  return `${mantissa}×10${String(Number(exponent)).split('').map(c => SUPERSCRIPT[c]).join('')}`;
}

export function OperatorModesDrawing() {
  const sizes = [10, 50, 200];
  const tau = [1, 2, 3].map(minKernelEigenvalue);
  // n=200 exceeds the browser Jacobi bound; its eigenvalues are computed in NumPy (check-numbers-r2.py).
  const values = { 10: gramOperatorBridge(10).values, 50: gramOperatorBridge(50).values, 200: [0.4052868179, 0.0450337206, 0.0162134729] };
  const gaps = sizes.map(n => values[n].map((value, j) => value - tau[j]));
  const bridge = gramOperatorBridge(50);
  // Log-log axes: x = log10 n, y = log10 gap.
  const a = scales({ x: [0.9, 2.4], y: [-6.2, -2.8], height: 220, left: 50 });
  const b = scales({ y: [-1.6, 1.6], height: 236, top: 30 });
  const hues = ['fa-lav', 'fa-rose', 'fa-cmp'];
  const shift = [-0.025, 0, 0.025];
  return <Drawing id="FA-F11" label="The gap between Gram-matrix and operator eigenvalues shrinks like 1/(12n²), and Gram eigenvectors trace the operator's modes" caption={<>First panel, both axes logarithmic: the gap between each of the three largest eigenvalues of K/n and its operator limit τⱼ, for n = 10, 50 and 200 readings at the midpoints (i − ½)/n. Lavender, rose and cyan mark j = 1, 2, 3, as in the second panel; the three gaps nearly coincide and follow the pale reference line 1/(12n²). For j = 1 the gaps are {sci(gaps[0][0])}, {sci(gaps[1][0])} and {sci(gaps[2][0])}. Second panel: the modes e₁ (lavender), e₂ (rose) and e₃ (cyan, dashed) as curves, and √50 times the n = 50 eigenvectors as dots at their reading locations. On this midpoint grid the sampled sines are exact eigenvectors, so the dots sit on the curves up to rounding error.</>}>
    <Panel s={a} label="Log-log plot of eigenvalue gaps against the number of readings">
      <g className="fa-axes">
        <line x1={a.left} x2={a.width - a.right} y1={a.height - a.bottom} y2={a.height - a.bottom} />
        <line x1={a.left} x2={a.left} y1={a.top} y2={a.height - a.bottom} />
        {sizes.map(n => <g key={n}><line x1={a.sx(Math.log10(n))} x2={a.sx(Math.log10(n))} y1={a.height - a.bottom - 4} y2={a.height - a.bottom} /><text x={a.sx(Math.log10(n))} y={a.height - a.bottom + 17} textAnchor="middle">{n}</text></g>)}
        {[-6, -5, -4, -3].map(e => <g key={e}><line x1={a.left} x2={a.left + 4} y1={a.sy(e)} y2={a.sy(e)} /><text x={a.left - 7} y={a.sy(e) + 4} textAnchor="end">10{['⁻⁶', '⁻⁵', '⁻⁴', '⁻³'][e + 6]}</text></g>)}
        <text className="fa-axis-name" x={(a.left + a.width - a.right) / 2} y={a.height - 6} textAnchor="middle">readings n</text>
        <text className="fa-axis-name" x={a.left + 4} y={a.top + 2} textAnchor="start">gap: eigenvalue of K/n − τⱼ</text>
      </g>
      <path className="fa-line fa-ref fa-thin" d={`M${a.sx(0.95)},${a.sy(-Math.log10(12 * 10 ** 1.9))} L${a.sx(2.38)},${a.sy(-Math.log10(12 * 10 ** 4.76))}`} />
      <text className="fa-label fa-ref" x={a.sx(2.05)} y={a.sy(-Math.log10(12 * 10 ** 4.1)) - 12}>1/(12n²)</text>
      {[0, 1, 2].map(j => sizes.map((n, k) => <circle key={`${j}-${n}`} className={`fa-dot ${hues[j]}`} cx={a.sx(Math.log10(n) + shift[j])} cy={a.sy(Math.log10(gaps[k][j]))} r={3.6} />))}
      {[0, 1, 2].map(j => <text key={j} className={`fa-label ${hues[j]}`} x={a.sx(0.98 + j * 0.3)} y={a.sy(-5.85)}>j = {j + 1}</text>)}
    </Panel>
    <Panel s={b} label="Modes with sampled Gram eigenvectors">
      <Axes s={b} xTicks={[0, .5, 1]} yTicks={[-1, 0, 1]} />
      {[0, 1, 2].map(j => <g key={j}>
        <path className={`fa-line ${hues[j]}`} d={curvePath(t => minKernelMode(j + 1, t), b)} />
        <text className={`fa-label ${hues[j]}`} x={b.sx([0.18, 0.3, 0.17][j])} y={b.sy(minKernelMode(j + 1, [0.18, 0.3, 0.17][j])) - 8}>e{['₁', '₂', '₃'][j]}</text>
        {bridge.vectors[j].map((value, i) => i % 2 === 0 && <circle key={i} className={`fa-dot ${hues[j]}`} cx={b.sx(bridge.grid[i])} cy={b.sy(value)} r={2.2} />)}
      </g>)}
    </Panel>
  </Drawing>;
}
