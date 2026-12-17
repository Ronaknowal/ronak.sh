import { useState } from 'react';
import { finiteDifference, fitDefaults, lineFit, sharedSquare } from '../../data/backprop-models.js';
import { Box, Canvas, Label, Markers, ink, numberText as f, textWidth } from './BackpropShared.jsx';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';

// Investigation A: the gradient is fixed by the current line; only the step length changes.
export function BackpropFitLab() {
  const [rate, setRate] = useState(fitDefaults.rate);
  const inputs = { ...fitDefaults, rate };
  const model = lineFit(inputs);
  const domainValues = [0, ...model.rows.flatMap(row => [row.target, row.prediction, row.nextPrediction])];
  const low = Math.min(...domainValues) - 1;
  const high = Math.max(...domainValues) + 1;
  const px = x => 60 + (x - 0.75) * 170;
  const py = y => 228 - (y - low) / (high - low) * 200;
  // Each residual label sits right of the middle of its segment. "after one step" stays at
  // the end of its own dashed line unless that would put it on the residual label; then it
  // moves a line height away from it, staying inside the plot.
  const residualLabelY = row => (py(row.target) + py(row.prediction)) / 2 + 5;
  const afterLabelY = (() => {
    const natural = py(model.rows[1].nextPrediction) + 5;
    const residual = model.rows[1].residual !== 0 ? residualLabelY(model.rows[1]) : null;
    if (residual === null || Math.abs(natural - residual) >= 18) return natural;
    const below = residual + 18, above = residual - 18;
    const preferBelow = natural >= residual;
    const first = preferBelow ? below : above, second = preferBelow ? above : below;
    return first >= 30 && first <= 226 ? first : second;
  })();
  const verdict = rate === 0
    ? 'a zero step leaves the line where it is'
    : model.change === 'increased' ? 'this step overshoots: the loss rises even though the direction came from a correct derivative'
      : model.change === 'decreased' ? 'this step lowers the loss' : 'the loss stays the same';
  return <FlowLab id="investigation-a" label="Investigation A: one gradient-descent step on a two-point line fit">
    <svg className="backprop-svg backprop-fit-svg" viewBox="0 0 400 278" role="img" aria-label={`Targets at x = 1 and 2, the current line and the line after one step with learning rate ${rate}`} data-fit-result data-rate={rate} data-old-loss={model.loss} data-new-loss={model.nextLoss}>
      <line x1="60" x2={px(2) + 4} y1="228" y2="228" className="bp-axis" />
      <line x1="60" x2="60" y1="28" y2="228" className="bp-axis" />
      {[low, (low + high) / 2, high].map(value => <g key={value}><line x1="60" x2={px(2) - 4} y1={py(value)} y2={py(value)} className="bp-grid" /><text x="54" y={py(value) + 4} textAnchor="end">{f(Number(value.toPrecision(3)))}</text></g>)}
      <text x="60" y="16">target or prediction q</text>
      <line x1={px(1)} y1={py(model.rows[0].prediction)} x2={px(2)} y2={py(model.rows[1].prediction)} className="bp-current" />
      <text x={px(1) + 12} y={py(model.rows[0].prediction) + 20} className="bp-label-current">current line</text>
      <line x1={px(1)} y1={py(model.rows[0].nextPrediction)} x2={px(2)} y2={py(model.rows[1].nextPrediction)} className="bp-proposed" />
      <text x={px(2) + 10} y={afterLabelY}>after one step</text>
      {model.rows.map(row => <g key={row.x}><line x1={px(row.x)} x2={px(row.x)} y1={py(row.target)} y2={py(row.prediction)} className="bp-residual" /><circle cx={px(row.x)} cy={py(row.target)} r="5" className="bp-target" /><text x={px(row.x)} y="250" textAnchor="middle">x = {row.x}</text>{row.residual !== 0 && <text x={px(row.x) + 8} y={residualLabelY(row)} className="bp-label-residual">r = {f(row.residual)}</text>}</g>)}
    </svg>
    <FlowControls><FlowSlider name="Learning rate η" value={rate} min={0} max={1} step={0.05} onChange={setRate} format={value => f(Number(value.toFixed(2)))} /></FlowControls>
    <FlowReadout>Gradients at the current line: g<sub>w</sub> = {model.rows.map(row => `(${f(row.residual)})(${row.x})`).join(' + ')} = <strong>{f(model.weightGradient)}</strong> and g<sub>b</sub> = <strong>{f(model.biasGradient)}</strong>. The step moves w to {f(model.nextWeight)} and b to {f(model.nextBias)}, and the mean squared error goes from <strong>{f(model.loss)}</strong> to <strong>{f(model.nextLoss)}</strong>: {verdict}.</FlowReadout>
  </FlowLab>;
}

// Shared reuse in u = x × x, L = u + c·u, read top to bottom like the §1 neuron circuit.
// Values are boxes (cyan x supplied, violet computed u and L) holding the forward value and,
// in orange, the loss sensitivity; operations are white-outlined boxes. Orange dashed arrows
// run backward beside the grey forward wires, each labelled with the contribution it carries.
function sharedLayout(W, fs) {
  const u = fs;
  const boxW = textWidth('∂L/⁠∂x = −9.625', fs) + 1.2 * u, boxH = 3.2 * u, opW = 3.0 * u, opWc = textWidth('× −2.75', fs) + 1.0 * u, opH = 1.7 * u;
  const cxM = 6.6 * u + 4, cxR = cxM + boxW / 2 + 2.6 * u + opWc / 2;
  const width = cxR + opWc / 2 + 1.0 * u;
  const off = Math.max(0, (W - width) / 2);
  return {
    u, boxW, boxH, opW, opWc, opH, height: 24.1 * u,
    xM: cxM + off, xR: cxR + off,
    y: { x: 2.0 * u, mul1: 6.45 * u, u: 10.5 * u, scale: 14.6 * u, plus: 18.0 * u, L: 22.05 * u },
  };
}

function SharedGraphDiagram({ x, c }) {
  const model = sharedSquare(x, c);
  const describe = `x = ${f(x)} feeds both slots of a multiplication that gives u = ${f(model.square)}. u feeds the addition directly and through a multiply-by-c operation with c = ${f(c)}; the addition gives L = ${f(model.loss)}. Backward: L receives 1; u receives 1 from the direct route and ${f(c)} from the scaled route, total ${f(model.uGradient)}; each multiplication slot passes ${f(model.slotContribution)} to x, total ${f(model.gradient)}.`;
  return <Canvas label={describe} maxWidth={480} size={(width, rem) => Math.max(13, Math.min(17, 0.75 * rem, width / 21))} height={(W, fs) => sharedLayout(W, fs).height}>{({ width: W, fs }) => {
    const G = sharedLayout(W, fs);
    const { u, boxW, boxH, opW, opWc, opH, xM, xR, y } = G;
    const top = key => y[key] - (key === 'x' || key === 'u' || key === 'L' ? boxH : opH) / 2;
    const bottom = key => y[key] + (key === 'x' || key === 'u' || key === 'L' ? boxH : opH) / 2;
    const value = (key, name, valueText, sensText, role) => {
      const left = xM - boxW / 2;
      return <g key={key}>
        <rect x={left} y={top(key)} width={boxW} height={boxH} rx="6" fill={role === 'data' ? ink.dataFill : ink.computedFill} stroke={ink[role]} strokeWidth="1.8" />
        <Label x={xM} y={y[key] - 0.3 * boxH + 0.35 * fs} anchor="middle" fill={ink[role]}>{`${name} = ${valueText}`}</Label>
        <Label x={xM} y={y[key] + 0.25 * boxH + 0.35 * fs} anchor="middle" fill={ink.grad} weight={600}>{`∂L/⁠∂${name} = ${sensText}`}</Label>
      </g>;
    };
    // Forward wires (grey) and their backward partners (orange, dashed, offset to one side).
    const scaleLeft = xR - opWc / 2;
    const wires = [
      [xM - 0.9 * u, bottom('x'), xM - 0.9 * u, top('mul1')], [xM + 0.9 * u, bottom('x'), xM + 0.9 * u, top('mul1')],
      [xM, bottom('mul1'), xM, top('u')],
      [xM, bottom('u'), xM, top('plus')],
      [xM + boxW / 2, y.u + 0.9 * u, scaleLeft + 0.2 * u, top('scale')],
      [scaleLeft + 0.4 * u, bottom('scale'), xM + opW / 2, y.plus - 0.1 * u],
      [xM, bottom('plus'), xM, top('L')],
    ];
    const parallel = ([x1, y1, x2, y2], shift) => {
      const length = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / length, ny = (x2 - x1) / length;
      return [x2 + shift * nx, y2 + shift * ny, x1 + shift * nx, y1 + shift * ny];
    };
    const backward = [
      { line: [xM - 1.4 * u, top('mul1'), xM - 1.4 * u, bottom('x')], text: f(model.slotContribution), at: [xM - 1.8 * u - 4, (bottom('x') + top('mul1')) / 2 + 0.35 * fs], anchor: 'end' },
      { line: [xM + 1.4 * u, top('mul1'), xM + 1.4 * u, bottom('x')], text: f(model.slotContribution), at: [xM + 1.8 * u + 4, (bottom('x') + top('mul1')) / 2 + 0.35 * fs], anchor: 'start' },
      { line: [xM - 0.5 * u, top('plus'), xM - 0.5 * u, bottom('u')], text: '1', at: [xM - 0.9 * u, (bottom('u') + top('plus')) / 2 + 0.35 * fs], anchor: 'end' },
      { line: parallel(wires[4], -0.5 * u), text: f(c), at: [(xM + boxW / 2 + scaleLeft) / 2 + 0.5 * u, (y.u + 0.9 * u + top('scale')) / 2 - 0.9 * u], anchor: 'start' },
      { line: parallel(wires[5], 0.5 * u), text: '1', at: [(scaleLeft + xM + opW / 2) / 2 + 0.9 * u, (bottom('scale') + y.plus) / 2 + 1.2 * u], anchor: 'start' },
    ];
    return <g>
      <Markers id="bp-shared" />
      {wires.map(([x1, y1, x2, y2], i) => <line key={`w${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.axis} strokeWidth="1.8" markerEnd="url(#bp-shared-fwd)" />)}
      {backward.map(({ line: [x1, y1, x2, y2] }, i) => <line key={`b${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.grad} strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#bp-shared-grad)" />)}
      {backward.map(({ text, at: [lx, ly], anchor }, i) => <Label key={`l${i}`} x={lx} y={ly} anchor={anchor} fill={ink.grad} weight={600}>{text}</Label>)}
      <Box x={xM - opW / 2} y={top('mul1')} w={opW} h={opH} lines={['×']} fs={fs} />
      <Box x={scaleLeft} y={top('scale')} w={opWc} h={opH} lines={[`× ${f(c)}`]} fs={fs} />
      <Box x={xM - opW / 2} y={top('plus')} w={opW} h={opH} lines={['+']} fs={fs} />
      {value('x', 'x', f(x), f(model.gradient), 'data')}
      {value('u', 'u', f(model.square), f(model.uGradient), 'computed')}
      {value('L', 'L', f(model.loss), '1', 'computed')}
    </g>;
  }}</Canvas>;
}

// Investigation B: change the shared input and the reused branch's coefficient.
export function BackpropSharedLab() {
  const [point, setPoint] = useState(3);
  const [coefficient, setCoefficient] = useState(2);
  const model = sharedSquare(point, coefficient);
  const note = coefficient === -1
    ? 'The two routes cancel for every x: L = 0 and its derivative is 0.'
    : point === 0 ? 'At x = 0 each multiplication slot contributes 0 whatever c is, so the derivative is 0 although u still has two consumers.'
      : coefficient < -1 ? 'With c below −1 the scaled route outweighs the direct one, so the derivative takes the opposite sign to 2x.'
        : 'Multiply along each route, then add across routes and across the two multiplication slots: 2x(1 + c).';
  return <FlowLab id="investigation-b" label="Investigation B: shared input and reused branch">
    <SharedGraphDiagram x={point} c={coefficient} />
    <FlowControls>
      <FlowSlider name="Shared input x" value={point} min={-3} max={3} step={0.25} onChange={setPoint} format={f} />
      <FlowSlider name="Branch coefficient c" value={coefficient} min={-3} max={3} step={0.25} onChange={setCoefficient} format={f} />
    </FlowControls>
    <FlowReadout><span data-shared-result data-x={point} data-coefficient={coefficient} data-loss={model.loss} data-gradient={model.gradient}>L = <strong>{f(model.loss)}</strong> and dL/dx = <strong>{f(model.gradient)}</strong>: the direct route contributes 2x = {f(model.firstPath)} and the scaled route 2cx = {f(model.secondPath)}. {note}</span></FlowReadout>
  </FlowLab>;
}

function LocalFunction({ result }) {
  const { point, step, kind, offset } = result;
  const fn = kind === 'linear' ? x => offset + x : kind === 'square' ? x => x * x : Math.sin;
  const samples = Array.from({ length: 41 }, (_, i) => {
    const x = point + (i / 40 * 2 - 1) * step;
    return { x, y: fn(x) };
  });
  const minX = samples[0].x;
  const maxX = samples.at(-1).x;
  const minY = Math.min(...samples.map(p => p.y));
  const maxY = Math.max(...samples.map(p => p.y));
  const px = x => maxX === minX ? 160 : 28 + 264 * ((x - minX) / (maxX - minX));
  const py = y => maxY === minY ? 77 : 127 - 100 * ((y - minY) / (maxY - minY));
  return <svg className="backprop-svg" viewBox="0 0 320 168" role="img" aria-label="The computed function magnified over the interval from x minus h to x plus h, with the secant line between the two evaluated points">
    <polyline points={samples.map(p => `${px(p.x)},${py(p.y)}`).join(' ')} className="bp-current" />
    <line x1={px(result.left)} x2={px(result.right)} y1={py(result.lower)} y2={py(result.upper)} className="bp-proposed" />
    <circle cx={px(result.left)} cy={py(result.lower)} r="5" className="bp-target" /><circle cx={px(result.right)} cy={py(result.upper)} r="5" className="bp-target" />
    <text x="28" y="158" className="bp-label-target">f(x − h)</text><text x="292" y="158" textAnchor="end" className="bp-label-target">f(x + h)</text>
    <text x="160" y="16" textAnchor="middle"><tspan className="bp-label-current">function</tspan> · secant (dashed)</text>
  </svg>;
}

const superscript = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
// Full-precision readouts keep every digit; thin spaces group the digits in threes (integer part
// from the point leftward, decimals rightward) so a narrow column wraps between groups, never
// inside a digit run.
const groupDecimals = s => s
  .replace(/^(-?)(\d{5,})/, (m, sign, d) => sign + d.replace(/\B(?=(\d{3})+$)/g, ' '))
  .replace(/\.(\d+)/, (m, d) => '.' + d.replace(/(\d{3})(?=\d)/g, '$1 '));
const checkCases = {
  sine: { kind: 'sine', point: 1, offset: 0, label: 'sin x at x = 1' },
  linear: { kind: 'linear', point: 1, offset: 1e12, label: '10¹² + x at x = 1' },
  square: { kind: 'square', point: 0, offset: 0, label: 'x² at x = 0' },
};

// Investigation C: one central-difference check; choose the function and the step size.
export function BackpropDifferenceLab() {
  const [kind, setKind] = useState('sine');
  const [exponent, setExponent] = useState(-1);
  const setup = checkCases[kind];
  const result = finiteDifference({ ...setup, exponent });
  const reading = result.evaluationsCoalesce
    ? (result.analytic === 0
      ? 'Both evaluations are equal and the exact derivative is 0, so the estimate is right; with a zero derivative only absolute error is meaningful.'
      : 'The two evaluations are identical numbers, so their difference is exactly 0 and the nonzero derivative is lost to rounding. The derivative rule is not wrong; this check cannot see it.')
    : kind === 'sine' ? (exponent === -1
      ? 'The curve visibly bends between the two points, so the dashed secant tilts less than the curve does at x: truncation error dominates.'
      : exponent >= -4 ? 'At this magnification the curve already looks straight, yet truncation still dominates: each 10× smaller h makes the error about 100× smaller.'
        : exponent === -5 ? 'This is near the best step: truncation and rounding errors are about the same size.'
          : 'Here the two evaluations agree in most of their digits, so rounding error dominates and grows as h shrinks.')
      : kind === 'linear' ? 'The constant 10¹² already uses 13 of the roughly 16 significant digits, so the subtraction keeps only the last few: even a straight line with slope 1 gets a visibly wrong estimate.'
        : 'The estimate matches the exact derivative here.';
  return <FlowLab id="investigation-c" label="Investigation C: one central-difference check">
    <LocalFunction result={result} />
    <FlowControls>
      <FlowChoice label="Function" options={Object.entries(checkCases).map(([key, value]) => [key, value.label])} value={kind} onChange={setKind} />
      <FlowSlider name="Step h" value={exponent} min={-15} max={-1} step={1} onChange={setExponent} format={e => `10${superscript(e)}`} />
    </FlowControls>
    <dl className="backprop-exact" data-difference-case="A" data-error={result.absoluteError} data-estimate={result.estimate}>{[
      ['f(x − h)', String(result.lower)], ['f(x + h)', String(result.upper)], ['Central difference', String(result.estimate)], ['Exact derivative', String(result.analytic)], ['Absolute error', String(result.absoluteError)],
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{groupDecimals(value)}</dd></div>)}</dl>
    <FlowReadout>For {setup.label} with h = 10{superscript(exponent)}, the absolute error is <strong>{f(result.absoluteError)}</strong>. {reading}</FlowReadout>
  </FlowLab>;
}
