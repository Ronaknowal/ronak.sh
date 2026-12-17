import { C, Figure, Panels, Plot, Facts, Equation, Table, number } from './NumericalDrawingPrimitives.jsx';
import { pumpRate, pumpVolume } from '../../data/numerical-methods-models.js';
export function PumpSlope() {
  const a = 3,
    b = 3.2,
    fa = pumpRate(a),
    fb = pumpRate(b);
  return <Figure id="NM01" caption="The cyan circle is time t=3; the amber square is t+h=3.2 in both views. The second view magnifies the local difference with its own rate scale."><Panels><Plot domain={[0, 4]} range={[0, .4]} xLabel="time (min)" yLabel="rate (L/min)">{p => <>{p.curve(pumpRate)}{p.mark([a, fa], 'a')}{p.mark([b, fb], 'b')}</>}</Plot><Plot domain={[2.9, 3.3]} range={[.12, .17]} xLabel="time (min), local view" yLabel="rate (L/min)">{p => <>{p.curve(pumpRate)}{p.line([a, fa], [b, fa], C.neutral)}{p.line([b, fa], [b, fb], C.b)}{p.line([a, fa], [b, fb], C.a)}{p.mark([a, fa], 'a')}{p.mark([b, fb], 'b')}</>}</Plot></Panels><Facts rows={[["r(3)", number(fa), 'a'], ['r(3.2)', number(fb), 'b'], ['rise / run', `${number(fb - fa)} / 0.2 = ${number((fb - fa) / .2)} L/min²`]]} /></Figure>;
}
export function PumpArea() {
  return <Figure id="NM02" caption="The cyan shaded area under the rate curve becomes the volume at the same time. Cream dashed line: target 0.8 L. White guide: candidate 3 min."><Panels><Plot domain={[0, 4]} range={[0, .4]} xLabel="time (min)" yLabel="rate (L/min)">{p => <>{p.area(pumpRate, 0, 3)}{p.curve(pumpRate)}{p.line([3, 0], [3, .4], C.selection, {
            strokeDasharray: '4 4'
          })}</>}</Plot><Plot domain={[0, 4]} range={[0, 1]} xLabel="time (min)" yLabel="volume (L)">{p => <>{p.curve(pumpVolume)}{p.line([0, .8], [4, .8], C.reference, {
            strokeDasharray: '6 4'
          })}{p.line([3, 0], [3, 1], C.selection, {
            strokeDasharray: '4 4'
          })}{p.mark([3, pumpVolume(3)], 'a')}{p.mark([2.994308347, .8], 'reference')}</>}</Plot></Panels><Facts rows={[["V(3)", `${number(pumpVolume(3))} L`, 'a'], ['target crossing', '2.994308347 min', 'reference']]} /></Figure>;
}
export function AccuracyObjects() {
  const ref = Math.sqrt(2),
    a = 1.4150390625,
    r = 1 / 1024;
  return <Figure id="NM03" caption="One local number line carries four different objects, each on its own named lane: the two numbers, the actual error between them, the requested tolerance, and the conditional radius E around the approximation."><Plot domain={[1.4135, 1.4162]} range={[-.5, 3.5]} xLabel="answer, local scale" lanes={[[3, "numbers"], [2, "tolerance"], [1, "error"], [0, "radius E"]]}>{p => <>{p.line([a - r, 0], [a + r, 0], C.c, {
          strokeWidth: 5
        })}{p.mark([a - r, 0], 'c')}{p.mark([a + r, 0], 'c')}{p.line([ref, 1], [a, 1], C.b, {
          strokeWidth: 5
        })}{p.mark([ref, 1], 'reference')}{p.mark([a, 1], 'b')}{p.line([ref, 2], [ref + .001, 2], C.neutral, {
          strokeDasharray: '4 4'
        })}{p.mark([ref, 3], 'reference', 'q')}{p.mark([a, 3], 'b', 'q̂')}</>}</Plot><Facts rows={[["reference q", number(ref), 'reference'], ['approximation q̂', number(a), 'b'], ['actual absolute error', number(a - ref), 'b'], ['requested tolerance', '.001'], ['conditional radius', number(r), 'c'], ['conditional interval', `[${number(a - r)}, ${number(a + r)}]`]]} /></Figure>;
}
export function ErrorOperations() {
  // One interior trapezoid sample (t=1, h=.5, weight 1); each label points at the part of the drawing where that uncertainty enters.
  const t = 1,
    h = .5,
    value = pumpRate(t);
  return <Figure id="NM04" caption="One sample's contribution, drawn on the rate curve. Each of the four labels points at the place where its uncertainty enters: the curve itself, the sampled height, the flat strip that replaces the curve, and the arithmetic that multiplies and sums."><Plot domain={[0, 1.6]} range={[0, .5]} xLabel="time (min)" yLabel="rate (L/min)" description="Rate curve with one sampled strip and four labelled uncertainty sources">{p => <>{p.polygon([[t - h / 2, 0], [t - h / 2, value], [t + h / 2, value], [t + h / 2, 0]], C.a)}{p.polygon([[t - h / 2, value], [t + h / 2, value], ...Array.from({
          length: 41
        }, (_, i) => {
          const x = t + h / 2 - h * i / 40;
          return [x, pumpRate(x)];
        })], C.invalid, {
          fill: p.hatch,
          fillOpacity: 1
        })}{p.curve(pumpRate)}{p.line([t - h / 2, value], [t + h / 2, value], C.a)}{p.mark([t, value], 'a')}<g fill="#ddd">
          <text x={p.x(.03)} y={p.y(.46)}>model</text>{p.line([.15, .43], [.3, pumpRate(.3) + .01], C.reference)}
          <text x={p.x(1)} y={p.y(.46)} textAnchor="middle">data</text>{p.line([t, .44], [t, value + .015], C.a)}
          <text x={p.x(1.58)} y={p.y(.05)} textAnchor="end">interpolation</text><line x1={p.x(1.45)} y1={p.y(.05) - 1.05 * p.f} x2={p.x(1.22)} y2={p.y(value - .004)} stroke={C.invalid} strokeWidth="2" />
          <text x={p.x(t)} y={p.y(.2)} textAnchor="middle">rounding</text>
        </g></>}</Plot><Equation>At t=1 the model gives r(1)≈0.367879 L/min; the supplied sample is rᵢ=0.368. With h=0.5 and interior weight wᵢ=1 the strip contributes h·wᵢ·rᵢ = 0.184 L to the sum.</Equation></Figure>;
}
export function ResidualScaling() {
  return <Figure id="NM05" caption="The two vertical axes use different units. A million-fold smaller residual does not change the one-unit horizontal error."><Panels>{[1, 1e-6].map((scale, i) => <div key={scale}><Plot domain={[0, 1.5]} range={[-1.2, 1]} xLabel="input x" yLabel={i ? 'f₂ / 10⁻⁶' : 'f₁'}>{p => <>{p.curve(x => x - 1)}{p.line([0, 0], [0, -1], C.b, {
              strokeWidth: 4
            })}{p.line([0, 0], [1, 0], C.a, {
              strokeWidth: 4
            })}{p.mark([0, -1], 'b')}{p.mark([1, 0], 'reference', 'root')}</>}</Plot><Facts rows={[["candidate residual", number(-scale), 'b'], ['input error', '1', 'a'], ['actual slope', number(scale)]]} /></div>)}</Panels></Figure>;
}
export function BracketPremise() {
  return <Figure id="NM06" caption="Endpoint evaluations lie on the curve; bracket endpoints lie on the x axis. First check for an endpoint zero, then require continuity and opposite signs."><Plot domain={[0, 2]} range={[-2.5, 2.5]} xLabel="x" yLabel="x² − 2">{p => <>{p.curve(x => x * x - 2)}{p.line([0, 0], [2, 0], C.neutral, {
          strokeWidth: 5
        })}{p.line([0, 0], [0, -2], C.a, {
          strokeDasharray: '4 4'
        })}{p.line([2, 0], [2, 2], C.c, {
          strokeDasharray: '4 4'
        })}{p.mark([0, -2], 'a', 'a₀')}{p.mark([2, 2], 'c', 'b₀')}</>}</Plot><Equation>f(0)=−2; f(2)=2. Neither equals zero. Their signs differ, and the polynomial is continuous.</Equation></Figure>;
}
export function BracketReplacements() {
  const rows = [[0, 2, 1, -1], [1, 2, 1.5, .25], [1, 1.5, 1.25, -.4375], [1.25, 1.5, 1.375, -.109375]],
    role = x => x === 1 ? 'a' : x === 1.5 ? 'b' : x === 1.25 ? 'c' : 'neutral';
  return <Figure id="NM07" caption="All four retained intervals use the same x scale. Each lane is the bracket after k completed halvings. Follow sample 1 (cyan circle), 1.5 (amber square) and 1.25 (violet diamond) from midpoint evaluation into the next endpoint."><Plot domain={[0, 2]} range={[-.5, 3.5]} xLabel="x" lanes={[[3, "k=0"], [2, "k=1"], [1, "k=2"], [0, "k=3"]]}>{p => <>{rows.map(([a, b, m], i) => <g key={i}>{p.line([a, 3 - i], [b, 3 - i], C.neutral, {
            strokeWidth: 4
          })}{p.mark([a, 3 - i], role(a))}{p.mark([b, 3 - i], role(b))}{i < 3 && p.mark([m, 3 - i], role(m), '', true)}{i < 3 && p.arrow([m, 3 - i - .15], [m, 2 - i + .15], C[role(m)])}</g>)}</>}</Plot><Table caption="One endpoint replacement per evaluated midpoint" headers={['k', 'midpoint', 'value', 'sign comparison → next bracket']} rows={rows.slice(0, 3).map(([a, b, m, v], i) => [i, number(m), number(v), v < 0 ? `same sign as left: replace left → [${m}, ${b}]` : `opposite to left: replace right → [${a}, ${m}]`])} /></Figure>;
}
export function BracketWidths() {
  return <Figure id="NM08" caption="Each lane is the bracket after k completed halvings, on one common x scale. The k=10 bracket is too narrow to see there, so the second drawing magnifies it."><Plot domain={[0, 2]} range={[-.5, 3.5]} xLabel="x, common scale" lanes={[[3, "k=0"], [2, "k=1"], [1, "k=3"], [0, "k=10"]]}>{p => <>{[[0, 0, 2], [1, 1, 2], [3, 1.25, 1.5], [10, 1.4140625, 1.416015625]].map(([k, a, b], i) => <g key={k}>{p.line([a, 3 - i], [b, 3 - i], C.c, {
            strokeWidth: 4
          })}{p.mark([(a + b) / 2, 3 - i], 'b')}</g>)}</>}</Plot><Plot domain={[1.4140625, 1.416015625]} range={[0, 1]} xLabel="x, magnified k=10 bracket" lanes={[[.5, "k=10"]]}>{p => <>{p.line([1.4140625, .5], [1.416015625, .5], C.c, {
          strokeWidth: 4
        })}{p.mark([1.4150390625, .5], 'b', 'midpoint')}</>}</Plot><Table caption="Width and half-width" headers={['completed k', 'width 2/2ᵏ', 'radius']} rows={[0, 1, 3, 10].map(k => [k, number(2 / 2 ** k), number(1 / 2 ** k)])} /></Figure>;
}
export function BracketFailures() {
  return <Figure id="NM09" caption="Left: opposite signs across a pole do not establish a root. Right: equal endpoint signs do not exclude a touching root."><Panels><Plot domain={[-1, 1]} range={[-5, 5]} xLabel="x" yLabel="1/x (no value at x=0)">{p => <>{p.curve(x => 1 / x, C.reference, -1, -.02)}{p.curve(x => 1 / x, C.reference, .02, 1)}{p.line([0, -5], [0, 5], C.invalid, {
            strokeDasharray: '4 4'
          })}{p.mark([0, 0], 'invalid')}</>}</Plot><Plot domain={[0, 2]} range={[-.2, 1.2]} xLabel="x" yLabel="(x−1)²">{p => <>{p.curve(x => (x - 1) ** 2)}{p.mark([0, 1], 'a')}{p.mark([2, 1], 'c')}{p.mark([1, 0], 'reference', 'root')}</>}</Plot></Panels></Figure>;
}
export function Tangent({
  x = 1.5,
  fn = v => v * v - 2,
  derivative = v => 2 * v,
  domain = [1.2, 1.7],
  range = [-.3, .9],
  role = 'a',
  nextRole = 'b'
}) {
  const value = fn(x),
    slope = derivative(x),
    next = x - value / slope;
  return <><Plot domain={domain} range={range} xLabel="input x" yLabel="function and tangent">{p => <>{p.curve(fn)}{p.curve(v => value + slope * (v - x), C[role])}{p.mark([x, value], role)}{p.mark([next, 0], nextRole)}{p.line([x, 0], [x, value], C[role], {
          strokeDasharray: '4 4'
        })}{p.arrow([x, 0], [next, 0], C[nextRole])}</>}</Plot><Facts rows={[["sample x", number(x), role], ['original f(x)', number(value), role], ['tangent slope', number(slope)], ['axis intercept x−f/f′', number(next), nextRole]]} /></>;
}
export function FirstNewton() {
  return <Figure id="NM11" caption="Follow the cyan sample down by f=0.25 and horizontally by f/f′=1/12 to the amber axis intercept. The tangent approximates the curve locally."><Tangent /><Equation>1.5 − 0.25/3 = 17/12 = {number(17 / 12)}.</Equation></Figure>;
}
export function ReevaluateNewton() {
  const x = 17 / 12;
  return <Figure id="NM12" caption="The amber 17/12 intercept is first reevaluated on the original curve, then its new tangent proposes the violet 577/408 input. The local axes are enlarged and labelled."><Plot domain={[1.412, 1.42]} range={[-.008, .018]} xLabel="x, local scale" yLabel="x²−2, local scale">{p => <>{p.curve(v => v * v - 2)}{p.arrow([x, 0], [x, 1 / 144], C.b)}{p.mark([x, 0], 'b')}{p.mark([x, 1 / 144], 'b')}{p.curve(v => 1 / 144 + 17 / 6 * (v - x), C.b)}{p.mark([577 / 408, 0], 'c')}</>}</Plot><Equation>f(17/12)=1/144 → slope 17/6 → 17/12 − (1/144)/(17/6) = 577/408.</Equation></Figure>;
}
export function NewtonCycle() {
  return <Figure id="NM13" caption="Two tangent operations return to the same cyan input 0. Arrows encode iteration, while the cream curve is the cubic."><Panels><Tangent x={0} fn={x => x ** 3 - 2 * x + 2} derivative={x => 3 * x * x - 2} domain={[-.5, 1.5]} range={[-1, 3]} /><Tangent x={1} fn={x => x ** 3 - 2 * x + 2} derivative={x => 3 * x * x - 2} domain={[-.5, 1.5]} range={[-1, 3]} role="b" nextRole="a" /></Panels><Equation>0 − 2/(−2) = 1; then 1 − 1/1 = 0.</Equation></Figure>;
}
export function RepeatedRoot() {
  return <Figure id="NM14" caption="At a repeated root the derivative also vanishes. The two actual tangent steps halve location error instead of squaring it."><Panels><Tangent x={3} fn={x => (x - 1) ** 2} derivative={x => 2 * (x - 1)} domain={[.5, 3.5]} range={[-1, 6]} /><Tangent x={2} fn={x => (x - 1) ** 2} derivative={x => 2 * (x - 1)} domain={[.5, 3.5]} range={[-1, 6]} role="b" nextRole="c" /></Panels><Equation>e=2 → 1 → 0.5, since x−(x−1)²/[2(x−1)] = 1+(x−1)/2.</Equation><Equation>For a simple root in a suitable neighborhood with |f′|≥m&gt;0 and |f″|≤M: |next error| ≤ M|error|²/(2m). That hypothesis fails at this repeated root.</Equation></Figure>;
}
export function Safeguard() {
  return <Figure id="NM15" caption="The acceptance span constrains a proposal; it is separate from the root bracket. Proposal 1 is rejected, and midpoint −1 is actually evaluated before a sign update."><Plot domain={[-2.2, 1.2]} range={[-.5, 3.5]} xLabel="input x" lanes={[[3, "bracket"], [2, "80% span"], [1, "visit"], [0, "kept"]]}>{p => <>{p.line([-2, 3], [0, 3], C.c, {
          strokeWidth: 5
        })}{p.line([-1.8, 2], [-.2, 2], C.reference, {
          strokeWidth: 5,
          strokeDasharray: '4 3'
        })}{p.mark([1, 2], 'invalid', '1')}{p.arrow([0, 2], [1, 2], C.invalid)}{p.mark([-1, 1], 'b', '−1')}{p.line([-2, 0], [-1, 0], C.c, {
          strokeWidth: 5
        })}{p.arrow([-1, .8], [-1, .2], C.b)}</>}</Plot><Facts rows={[["old bracket", '[-2,0]'], ['acceptable proposal', '[−1.8,−0.2]', 'reference'], ['full proposal', '1: outside central 80%', 'invalid'], ['fallback f(−1)', '3', 'b'], ['retained after sign comparison', '[−2,−1]']]} /></Figure>;
}
export function Secant() {
  return <Figure id="NM16" caption="The cyan and violet sampled values define a chord, not a tangent. The amber axis intercept must be reevaluated on the original curve."><Plot domain={[.8, 2.1]} range={[-1.5, 2.5]} xLabel="input x" yLabel="x²−2 and secant">{p => <>{p.curve(x => x * x - 2)}{p.curve(x => 3 * x - 4, C.a)}{p.mark([1, -1], 'a', 'x₀')}{p.mark([2, 2], 'c', 'x₁')}{p.mark([4 / 3, 0], 'b')}{p.arrow([4 / 3, 0], [4 / 3, -2 / 9], C.b)}{p.mark([4 / 3, -2 / 9], 'b')}</>}</Plot><Equation>Chord slope = (2−(−1))/(2−1) = 3; intercept = 2−2/3 = 4/3; f(4/3)=−2/9. No unrestricted-secant bracket guarantee follows.</Equation></Figure>;
}
export function ConvergenceRates() {
  // log10 of the distance to the root after k steps; all three sequences are computed, not sketched.
  const root = Math.SQRT2,
    newton = [],
    repeated = [],
    bisection = [];
  for (let k = 0, x = 1.5; k < 4; k++, x = x - (x * x - 2) / (2 * x)) newton.push([k, Math.log10(Math.abs(x - root))]);
  for (let k = 0, x = 2; k <= 12; k++, x = x - (x - 1) ** 2 / (2 * (x - 1))) repeated.push([k, Math.log10(Math.abs(x - 1))]);
  for (let k = 0; k <= 12; k++) bisection.push([k, Math.log10(1 / 2 ** k)]);
  return <Figure id="NM54" caption="Distance to the root on a log scale, one point per step. Bisection's radius on [0,2] (cyan circles) falls by the same factor ½ every step, a straight line. Newton on x²−2 from 1.5 (amber squares) roughly doubles its number of correct digits each step and reaches 1.6×10⁻¹² after three. Newton on the repeated root of (x−1)² from 2 (violet dashed line, diamonds at odd steps) only halves its error, so it lies on the bisection line."><Plot domain={[0, 12]} range={[-13, .5]} xLabel="step k" yLabel="log₁₀ distance to the root">{p => <>{p.path(bisection, C.a)}{p.path(repeated, C.c, {
          strokeDasharray: '6 4'
        })}{p.path(newton, C.b)}{repeated.filter(([k]) => k % 2).map(([k, v]) => <g key={'r' + k}>{p.mark([k, v], 'c')}</g>)}{bisection.map(([k, v]) => <g key={'b' + k}>{p.mark([k, v], 'a')}</g>)}{newton.map(([k, v]) => <g key={'n' + k}>{p.mark([k, v], 'b')}</g>)}<text x={p.x(12)} y={p.y(-6)} fill={C.a} textAnchor="end">bisection</text><text x={p.x(12)} y={p.y(-8.2)} fill={C.c} textAnchor="end">repeated root</text><text x={p.x(3.4)} y={p.y(-11.6)} fill={C.b}>Newton</text></>}</Plot><Facts rows={[["Newton errors, k=0…3", '0.0858, 0.00245, 2.1×10⁻⁶, 1.6×10⁻¹²', 'b'], ['bisection radius', '1, 0.5, 0.25, … (×½ per step)', 'a'], ['repeated-root Newton errors', '1, 0.5, 0.25, … (×½ per step)', 'c']]} /></Figure>;
}
