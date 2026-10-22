import { useMemo, useState } from 'react';
import { bernsteinApproximation, cauchyBlock, derivativeFamily, dyadicBracket, inverseSquareSeries, powerFamily, triangleFamily, sequenceTail, typewriterInterval } from '../../data/real-analysis-models.js';
import './real-analysis-labs.css';
import './real-analysis-figures.css';
import { Bars, Bracket, Canvas, Dot, Label, Line, Plot as GeometryPlot, Rich, Table, fmt } from './RealAnalysisDrawings.jsx';

const number = (value, digits = 5) => fmt(value, digits);
function Select({ label, value, onChange, options }) {
  return <label className="analysis-field"><span>{label}</span>
    <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}
function Range({ label, value, onChange, min, max, step = 1 }) {
  return <label className="analysis-field"><span>{label}: <strong>{number(value)}</strong></span>
    <input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} />
  </label>;
}
/** A lab is a figure that responds: drawing, controls under it, readouts, one live sentence. */
function Investigation({ title, children, ledger }) {
  return <section data-live-exploration className="analysis-lab" aria-label={title}>{children}{ledger}</section>;
}
function Controls({ onReset, children }) {
  return <div className="analysis-controls">{children}<button type="button" onClick={onReset}>Reset</button></div>;
}
function Plot({ label, xRange, yRange, xLabel, yLabel, series = [], background, markers, children, xTicks, yTicks, height, zeroAxes = true }) {
  return <GeometryPlot label={label} domain={xRange} range={yRange} xLabel={xLabel} yLabel={yLabel} xTicks={xTicks} yTicks={yTicks} height={height} zeroAxes={zeroAxes} lines={series.map(line => ({ ...line, tone: line.className || 'gold' }))} background={background}>
    {geometry => <>{children?.(geometry)}{markers?.(geometry)}</>}
  </GeometryPlot>;
}
function Readout({ label, children }) {
  return <div className="analysis-readout"><span><Rich>{label}</Rich></span><strong>{typeof children === 'string' ? <Rich>{children}</Rich> : children}</strong></div>;
}

export function SequenceTailLab() {
  const [denominator, setDenominator] = useState(10);
  const [index, setIndex] = useState(9);
  const state = sequenceTail(1, denominator, index);
  return <Investigation title="Choose where the entire safe tail starts">
    <Plot label="Forty terms of 3 + (−1)^n/(n+1) with the tolerance band and the proposed tail start" xRange={[1, 40]} yRange={[2.4, 3.6]} xLabel="index n" yLabel="a_n = 3 + (−1)^n/(n+1)" xTicks={[1, 20, 40]} yTicks={[2.5, 3, 3.5]}
      background={({ x, y, top, bottom, right }) => <><rect className="band" x={x(1)} y={y(3 + state.tolerance)} width={right - x(1)} height={y(3 - state.tolerance) - y(3 + state.tolerance)} /><line className="rose dashed" x1={x(index)} x2={x(index)} y1={top} y2={bottom} /></>}
      markers={({ x, y, top }) => <>{state.values.map(point => <circle key={point.n} className={point.n < index ? 'muted-point' : point.error < state.tolerance ? 'blue-fill' : 'gold-fill'} cx={x(point.n)} cy={y(point.value)} r="3" />)}<Label x={x(index) + 6} y={top + 14} anchor="start" tone="rose">{`N = ${index}`}</Label></>} />
    <Controls onReset={() => { setDenominator(10); setIndex(9); }}><Select label="Tolerance ε" value={denominator} onChange={value => setDenominator(Number(value))} options={[2, 5, 10, 20].map(value => [value, `1/${value}`])} /><Range label="Proposed start N" value={index} onChange={setIndex} min={1} max={25} /></Controls>
    <div className="analysis-readouts"><Readout label="First tail error">{`1/${index + 1}`}</Readout><Readout label="Smallest valid N">{String(state.minimumIndex)}</Readout></div>
    <p className="analysis-result" aria-live="polite">{state.certifiesTail ? `Every later error is at most 1/${index + 1}, strictly below 1/${denominator}: this N works.` : state.boundaryEquality ? 'The first tail term sits exactly on the edge of the band, and equality fails a strict bound.' : 'The first tail term is outside the band, so this N fails.'}</p>
  </Investigation>;
}
export function CompletenessBracketLab() {
  const [target, setTarget] = useState(2);
  const [steps, setSteps] = useState(3);
  const state = dyadicBracket(target, steps);
  const base = Math.floor(Math.sqrt(target));
  return <Investigation title="Keep a shrinking bracket around an unknown real number" ledger={<Table title="Values: endpoint squares and width" headers={['Left²', 'Target', 'Right²', 'Width', 'Midpoint error at most']} rows={[[state.leftSquared, target, state.rightSquared, `2^{−${steps}}`, `2^{−${steps + 1}}`]]} />}>
    <Line label="Current bracket on its starting unit interval" domain={[base, base + 1]} ticks={[base, base + .5, base + 1]} rows={[{ a: state.left, b: state.right, label: `bracket after ${steps} bisections` }]} cut={Math.sqrt(target)} cutLabel={`√${target}`} />
    <Line label="The current bracket magnified to full width" domain={[state.left, state.right]} rows={[{ a: state.left, b: state.right, label: `magnified: width 2^{−${steps}}` }]} points={[{ value: (state.left + state.right) / 2, label: 'midpoint', tone: 'blue' }]} ticks={[state.left, state.right].map(v => [v, v.toFixed(Math.min(steps, 8))])} />
    <Controls onReset={() => { setTarget(2); setSteps(3); }}><Select label="Target" value={target} onChange={value => setTarget(Number(value))} options={[2, 3, 5].map(value => [value, `√${value}`])} /><Range label="Bisections" value={steps} onChange={setSteps} min={0} max={16} /></Controls>
    <div className="analysis-step-controls"><button type="button" disabled={steps === 0} onClick={() => setSteps(value => value - 1)}>Previous bracket</button><button type="button" disabled={steps === 16} onClick={() => setSteps(value => value + 1)}>Bisect once</button></div>
    <div className="analysis-readouts"><Readout label="Left endpoint">{state.left.toFixed(steps)}</Readout><Readout label="Right endpoint">{state.right.toFixed(steps)}</Readout><Readout label="Width">{`2^{−${steps}}`}</Readout><Readout label="Midpoint error at most">{`2^{−${steps + 1}}`}</Readout></div>
    <p className="analysis-result">Endpoint squares {number(state.leftSquared, 9)} ≤ {target} ≤ {number(state.rightSquared, 9)} keep √{target} inside the bracket.</p>
  </Investigation>;
}
export function CauchyBlockLab() {
  const [n, setN] = useState(8);
  const [family, setFamily] = useState('harmonic');
  const state = cauchyBlock(n, family);
  return <Investigation title="Look beyond the next small step" ledger={<Table title="Values: every increment in the block" headers={['k', 'Increment', 'Harmonic lower bound 1/(2N)']} rows={state.terms.map(t => [t.k, t.value, family === 'harmonic' ? 1 / (2 * n) : null])} />}>
    <Bars label="Increments from N+1 to 2N on the fixed scale 0 to 1/2" values={state.terms.map(t => t.value)} labels={state.terms.map(t => t.k)} maximum={.5} yLabel={family === 'harmonic' ? 'increment 1/k' : 'increment 1/(k(k+1))'} xLabel="k" baseline={family === 'harmonic' ? 1 / (2 * n) : 0} baselineLabel={family === 'harmonic' ? '1/(2N)' : undefined} showValues={family !== 'harmonic'} />
    <Controls onReset={() => { setN(8); setFamily('harmonic'); }}><Select label="Increments" value={family} onChange={setFamily} options={[['harmonic', 'Harmonic: 1/k'], ['telescoping', 'Telescoping: 1/[k(k+1)]']]} /><Select label="Block after N" value={n} onChange={value => setN(Number(value))} options={[2, 4, 8, 16, 32].map(value => [value, value])} /></Controls>
    <div className="analysis-readouts"><Readout label="Next increment">{number(state.singleIncrement)}</Readout><Readout label="Whole block">{number(state.blockTotal)}</Readout></div>
    <p className="analysis-result">{family === 'harmonic' ? `${n} bars, each at least 1/(2N) = 1/${2 * n}: the block is at least 1/2 however small the next step is.` : `The block is exactly 1/${n + 1} − 1/${2 * n + 1}, and the whole remaining tail 1/${n + 1} tends to 0.`}</p>
  </Investigation>;
}
export function PowerConvergenceLab() {
  const [n, setN] = useState(8);
  const [domain, setDomain] = useState('closed-unit');
  const [fixedPoint, setFixedPoint] = useState(0.5);
  const end = domain === 'compact-subinterval' ? 0.75 : 1;
  const state = powerFamily(n, domain, 0.75, Math.min(fixedPoint, end));
  const eps = 1 / 8, inside = state.supremumError < eps;
  return <Investigation title="Fix one point, then let the difficult point move">
    <Plot label="x^n with the tube of radius 1/8 around the limit, the fixed input and the moving witness" zeroAxes={false} xRange={[0, 1]} yRange={[-.15, 1.1]} xLabel="x" yLabel={`f_n(x) = x^{${n}}`} xTicks={domain === 'compact-subinterval' ? [[0, '0'], [.75, '3/4'], [1, '1']] : [0, .5, 1]} yTicks={[[eps, 'ε = 1/8'], [.5, '1/2'], [1, '1']]}
      background={({ x, y }) => <rect className="band" x={x(0)} y={y(eps)} width={x(end) - x(0)} height={y(-eps) - y(eps)} />}
      series={[{ points: state.points }]}
      markers={({ x, y, left, right }) => <>
        {state.fixedError > 0 && <Bracket x1={x(state.fixedPoint)} y1={y(0)} x2={x(state.fixedPoint)} y2={y(state.fixedValue)} tone="blue" />}
        <circle className="blue-fill" cx={x(state.fixedPoint)} cy={y(state.fixedValue)} r="4" />
        <Label x={x(state.fixedPoint) + 6} y={y(-.12)} anchor="start" tone="blue" fit={[left + 2, right]}>fixed x</Label>
        {state.witnessInDomain && <><Bracket x1={x(state.witness)} y1={y(0)} x2={x(state.witness)} y2={y(.5)} tone="rose" /><circle className="rose-fill" cx={x(state.witness)} cy={y(0.5)} r="4" />{state.witness < .7 ? <Label x={x(state.witness) + 10} y={y(.5) + 20} anchor="start" tone="rose" fit={[left + 2, right]}>error 1/2</Label> : <Label x={x(state.witness) - 10} y={y(.5) - 8} anchor="end" tone="rose" fit={[left + 2, right]}>error 1/2</Label>}</>}
        <circle className={domain === 'open-unit' ? 'open-point' : 'gold-fill'} cx={x(end)} cy={y(end ** n)} r="3.4" />
        {domain === 'closed-unit' && <Dot x={x(1)} y={y(1)} tone="blue" />}
      </>} />
    <Controls onReset={() => { setN(8); setDomain('closed-unit'); setFixedPoint(0.5); }}><Select label="Domain" value={domain} onChange={value => { setDomain(value); setFixedPoint(point => Math.min(point, value === 'compact-subinterval' ? 0.75 : value === 'open-unit' ? 0.99 : 1)); }} options={[['closed-unit', '[0, 1]'], ['open-unit', '[0, 1)'], ['compact-subinterval', '[0, 3/4]']]} /><Range label="Power n" value={n} onChange={setN} min={1} max={64} /><Range label="Fixed input x" value={Math.min(fixedPoint, end)} onChange={setFixedPoint} min={0} max={domain === 'open-unit' ? 0.99 : end} step={0.01} /></Controls>
    <div className="analysis-readouts"><Readout label="Error at the fixed x">{number(state.fixedError)}</Readout><Readout label="Supremum error">{number(state.supremumError)}</Readout><Readout label="Whole curve inside the tube?">{inside ? 'yes' : 'no'}</Readout></div>
    <p className="analysis-result">{domain === 'compact-subinterval' ? <>Every error is at most (3/4)<sup>{n}</sup> = {number(state.supremumError)}{inside ? ', below ε = 1/8, so the whole curve is in the tube.' : ', not yet below ε = 1/8.'}</> : <>The witness 2<sup>−1/{n}</sup> ≈ {number(state.witness)} always has error 1/2, so no n puts the whole curve in the tube.</>}</p>
  </Investigation>;
}
export function MovingTriangleLab() {
  const [n, setN] = useState(64);
  const [scaling, setScaling] = useState('unit-height');
  const [grid, setGrid] = useState(20);
  const state = triangleFamily(n, scaling, grid);
  const height = state.height, top = 1.1 * height;
  const scaleText = `0 to ${number(top, 4)}`;
  return <Investigation title="Find the error that a coarse grid misses">
    <div className="analysis-pair">
      <Plot label="The triangle on the whole interval with the coarse sample points" height={260} xRange={[0, 1]} yRange={[0, top]} xLabel="x" yLabel={`value, scale ${scaleText}`} xTicks={[0, .5, 1]} yTicks={[[0, '0'], [height, number(height, 4)]]} series={[{ points: state.corners }]}
        markers={({ x, y }) => <>{state.samples.map((point, index) => <circle key={index} className="blue-fill" cx={x(point.x)} cy={y(point.y)} r="2.6" />)}<circle className="rose-fill" cx={x(1 / n)} cy={y(height)} r="3.5" /></>} />
      <Plot label="The same triangle in the local coordinate u = nx" height={260} xRange={[0, 2]} yRange={[0, top]} xLabel="u = nx" yLabel={`value, scale ${scaleText}`} xTicks={[0, 1, 2]} yTicks={[[0, '0'], [height, number(height, 4)]]} series={[{ points: [{ x: 0, y: 0 }, { x: 1, y: height }, { x: 2, y: 0 }] }]}
        markers={({ x, y }) => <><circle className="rose-fill" cx={x(1)} cy={y(height)} r="3.5" /><Label x={x(1)} y={y(height) - 10} tone="rose">{`peak at x = 1/${n}`}</Label></>} />
    </div>
    <Controls onReset={() => { setN(64); setScaling('unit-height'); setGrid(20); }}><Select label="Index n" value={n} onChange={value => setN(Number(value))} options={[4, 16, 64, 256].map(value => [value, value])} /><Select label="Height rule" value={scaling} onChange={setScaling} options={[['unit-height', 'height 1'], ['unit-area', 'height n (area 1)'], ['shrinking-height', 'height 1/n']]} /><Select label="Grid intervals" value={grid} onChange={value => setGrid(Number(value))} options={[10, 20, 80].map(value => [value, value])} /></Controls>
    <div className="analysis-readouts"><Readout label="Sampled maximum">{number(state.sampledMaximum)}</Readout><Readout label="True supremum error">{number(height)}</Readout><Readout label="L^1 error (area)">{number(state.integral)}</Readout><Readout label="Squared L^2 error">{number(state.squaredL2Error)}</Readout></div>
    <p className="analysis-result">{state.sampledMaximum === 0 ? `The support ends at 2/${n}, before the first positive sample 1/${grid}: every sample reads 0 while the peak is ${number(height)}.` : `This grid lands on the triangle, but its largest sample is still only a lower bound for the true peak.`}</p>
  </Investigation>;
}
export function DerivativeConvergenceLab() {
  const [n, setN] = useState(4);
  const [power, setPower] = useState(1);
  const [point, setPoint] = useState(0);
  const state = derivativeFamily(n, power, point);
  const curves = useMemo(() => Array.from({ length: 385 }, (_, index) => { const x = -Math.PI + 2 * Math.PI * index / 384; return { x, ...derivativeFamily(n, power, x) }; }), [n, power]);
  const piTicks = [[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π']];
  return <Investigation title="A small curve can keep a large slope">
    <div className="analysis-pair">
      <Plot label="Function values on a fixed vertical scale" height={250} xRange={[-Math.PI, Math.PI]} yRange={[-1, 1]} xLabel="x (radians)" yLabel={power === 1 ? 'f_n(x) = sin(nx)/n' : 'f_n(x) = sin(nx)/n²'} xTicks={piTicks} yTicks={[-1, 0, 1]} series={[{ points: curves.map(value => ({ x: value.x, y: value.value })) }]}
        background={({ x, y, right }) => <rect className="band" x={x(-Math.PI)} y={y(state.functionBound)} width={right - x(-Math.PI)} height={y(-state.functionBound) - y(state.functionBound)} />}
        markers={({ x, y }) => <circle className="blue-fill" cx={x(point)} cy={y(state.value)} r="3.5" />} />
      <Plot label="Derivative values on the same scale" height={250} xRange={[-Math.PI, Math.PI]} yRange={[-1, 1]} xLabel="x (radians)" yLabel={power === 1 ? 'f_n′(x) = cos(nx)' : 'f_n′(x) = cos(nx)/n'} xTicks={piTicks} yTicks={[-1, 0, 1]} series={[{ className: 'rose', points: curves.map(value => ({ x: value.x, y: value.derivative })) }]}
        background={({ x, y, right }) => <rect className="band" x={x(-Math.PI)} y={y(state.derivativeBound)} width={right - x(-Math.PI)} height={y(-state.derivativeBound) - y(state.derivativeBound)} />}
        markers={({ x, y }) => <circle className="blue-fill" cx={x(point)} cy={y(state.derivative)} r="3.5" />} />
    </div>
    <Controls onReset={() => { setN(4); setPower(1); setPoint(0); }}><Select label="Index n" value={n} onChange={value => setN(Number(value))} options={[1, 4, 8, 16].map(value => [value, value])} /><Select label="Amplitude" value={power} onChange={value => setPower(Number(value))} options={[[1, 'sin(nx)/n'], [2, 'sin(nx)/n²']]} /><Range label="Inspect x" value={point} onChange={setPoint} min={-3} max={3} step={0.1} /></Controls>
    <div className="analysis-readouts"><Readout label="Function bound">{number(state.functionBound)}</Readout><Readout label="Derivative bound">{number(state.derivativeBound)}</Readout><Readout label="Derivative at x">{number(state.derivative)}</Readout></div>
    <p className="analysis-result">{power === 1 ? 'The values shrink to 0 uniformly, but the slope at x = 0 stays 1 for every n.' : 'Both bounds shrink to 0 and the value at x = 0 is fixed at 0, so the derivative theorem applies.'}</p>
  </Investigation>;
}
export function SeriesEndpointLab() {
  const [n, setN] = useState(32);
  const [x, setX] = useState(1);
  const state = inverseSquareSeries(n, x);
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  return <Investigation title="A function-series bound does not control its derivative" ledger={<Table title="Values: every term and its derivative" headers={['k', 'x^k/k²', 'x^{k−1}/k']} rows={ks.map(k => [k, x ** k / k ** 2, x ** (k - 1) / k])} />}>
    <div className="analysis-pair">
      <Bars label="Function terms x^k/k²" values={ks.map(k => x ** k / k ** 2)} labels={ks} minimum={-1} maximum={1} yLabel="x^k/k²" xLabel="k" height={240} />
      <Bars label="Derivative terms x^{k−1}/k on the same scale" values={ks.map(k => x ** (k - 1) / k)} labels={ks} minimum={-1} maximum={1} yLabel="x^{k−1}/k" xLabel="k" tone="rose" height={240} />
    </div>
    <Controls onReset={() => { setN(32); setX(1); }}><Select label="Terms" value={n} onChange={value => setN(Number(value))} options={[8, 32, 128, 512].map(value => [value, value])} /><Select label="Point x" value={x} onChange={value => setX(Number(value))} options={[[-1, '−1 (endpoint)'], [-0.5, '−1/2'], [0, '0'], [0.5, '1/2'], [1, '1 (endpoint)']]} /></Controls>
    <div className="analysis-readouts"><Readout label="Function sum">{number(state.sum, 8)}</Readout><Readout label="Derivative sum">{number(state.derivativeSum, 8)}</Readout><Readout label="Function tail bound">{`1/${n}`}</Readout></div>
    <p className="analysis-result">{x === 1 ? 'At x = 1 the derivative terms are harmonic and their sums grow without bound, although the function series converges uniformly on [−1, 1].' : Math.abs(x) < 1 ? 'Inside the radius the derivative terms decay geometrically, so the derivative series converges here too.' : 'At x = −1 the derivative terms alternate and converge, by a separate endpoint argument.'}</p>
  </Investigation>;
}
export function BernsteinApproximationLab() {
  const [n, setN] = useState(16);
  const [corner, setCorner] = useState(0.3);
  const [point, setPoint] = useState(0.4);
  const state = bernsteinApproximation(n, point, corner);
  const curve = useMemo(() => Array.from({ length: 101 }, (_, index) => ({ x: index / 100, y: bernsteinApproximation(n, index / 100, corner).approximation })), [n, corner]);
  const b = state.uniformBound;
  return <Investigation title="Build an approximation from weighted node values" ledger={<><Bars label="All Bernstein weights at the current x" values={state.nodes.map(node => node.weight)} labels={state.nodes.map(node => node.k)} maximum={1} yLabel={`weights b_{n,k}(${number(point, 2)})`} xLabel="k" height={220} />
    <Table title="Values: every node, weight and product" headers={['k', 'k/n', 'Weight', 'Target value', 'Product']} rows={state.nodes.map(node => [node.k, node.location, node.weight, node.value, node.weight * node.value])} /></>}>
    <Plot label="Corner target, Bernstein polynomial and the proved error band" xRange={[0, 1]} yRange={[-0.3, 1.1]} xLabel="x" yLabel="value" xTicks={[0, .5, 1]} yTicks={[0, .5, 1]}
      series={[{ tag: '|x − c|', tagAt: .9, tagDx: -6, tagDy: -14, tagAnchor: 'end', className: 'blue', points: [{ x: 0, y: corner }, { x: corner, y: 0 }, { x: 1, y: 1 - corner }] }, { tag: `B_{${n}}f`, tagAt: corner, tagDy: -16, points: curve }]}
      background={({ x, y }) => <polygon className="band" points={[[0, corner + b], [corner, b], [1, 1 - corner + b], [1, 1 - corner - b], [corner, -b], [0, corner - b]].map(([u, v]) => `${x(u)},${y(v)}`).join(' ')} />}
      markers={({ x, y }) => <circle className="rose-fill" cx={x(point)} cy={y(state.approximation)} r="4" />} />
    <Controls onReset={() => { setN(16); setCorner(0.3); setPoint(0.4); }}><Select label="Degree n" value={n} onChange={value => setN(Number(value))} options={[4, 16, 64, 100].map(value => [value, value])} /><Select label="Corner c" value={corner} onChange={value => setCorner(Number(value))} options={[0.3, 0.5, 0.7].map(value => [value, value])} /><Range label="Input x" value={point} onChange={setPoint} min={0} max={1} step={0.01} /></Controls>
    <div className="analysis-readouts"><Readout label="Target at x">{number(state.target)}</Readout><Readout label="Polynomial at x">{number(state.approximation)}</Readout><Readout label="Error at x">{number(state.error)}</Readout><Readout label="Proved bound 1/(2√n)">{number(b)}</Readout></div>
    <p className="analysis-result">The weights sum to {number(state.weightSum)} with mean node {number(state.weightedMean)}; the cyan band ±{number(b)} holds at every x.</p>
  </Investigation>;
}
export function TypewriterConvergenceLab() {
  const [block, setBlock] = useState(2);
  const [position, setPosition] = useState(0);
  const [observer, setObserver] = useState(0.5);
  const state = typewriterInterval(block, position, observer);
  return <Investigation title="A shrinking chance can keep revisiting one observer" ledger={<Canvas bounded label="Every interval of the current block, with the observer marked on each row" height={70 + state.intervals * 36}>
    {({ width }) => { const left = 42, right = width - 30, x = v => left + (right - left) * v; return <>
      <Label x={left - 8} y={22} anchor="end" tone="axis-title">j</Label><Label x={right + 8} y={22} anchor="start" tone="axis-title">X</Label>
      {Array.from({ length: state.intervals }, (_, j) => { const y = 50 + j * 36; return <g key={j}><line className="ra-axis" x1={left} x2={right} y1={y} y2={y} /><line className={`ra-stroke thick ${j === position ? 'gold' : 'blue'}`} x1={x(j / state.intervals)} x2={x((j + 1) / state.intervals)} y1={y} y2={y} /><Dot x={x(j / state.intervals)} y={y} /><Dot x={x((j + 1) / state.intervals)} y={y} open /><Dot x={x(observer)} y={y} tone="rose" /><Label x={left - 8} y={y + 5} anchor="end">{j}</Label><Label x={right + 8} y={y + 5} anchor="start" tone={j === state.observerVisitPosition ? 'rose' : ''}>{j === state.observerVisitPosition ? '1' : '0'}</Label></g>; })}
    </>; }}
  </Canvas>}>
    <Line label="The selected half-open interval and the fixed observer U" domain={[0, 1]} ticks={[0, .25, .5, .75, 1]} rows={[{ a: state.left, b: state.right, openRight: true, label: `interval j = ${position} of 2^{${block}}` }]} points={[{ value: observer, label: 'U', tone: 'rose' }]} />
    <Controls onReset={() => { setBlock(2); setPosition(0); setObserver(0.5); }}><Select label="Block k" value={block} onChange={value => { setBlock(Number(value)); setPosition(0); }} options={[1, 2, 3, 4, 5].map(value => [value, value])} /><Range label="Interval j" value={position} onChange={setPosition} min={0} max={2 ** block - 1} /><Select label="Observer U" value={observer} onChange={value => setObserver(Number(value))} options={[[0, '0'], [0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4']]} /></Controls>
    <div className="analysis-readouts"><Readout label="Global index n = 2^k + j">{String(state.n)}</Readout><Readout label="P(X_n = 1)">{`1/${state.intervals}`}</Readout><Readout label="X_n at U">{String(state.observed)}</Readout><Readout label="Interval containing U">{`j = ${state.observerVisitPosition}`}</Readout></div>
    <p className="analysis-result">Interval [{number(state.left)}, {number(state.right)}) {state.observed ? 'contains' : 'misses'} U. In every block exactly one interval contains U, so U is hit infinitely often while P(X<sub>n</sub> = 1) → 0.</p>
  </Investigation>;
}
