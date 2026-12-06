import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { C, Canvas, Grid, Key, L, Mark, Pick, Planes, Plot, T, between, ink, num, vec } from './SpectralShared.jsx';
import { Shapes, Windows, ring, shapeKey, tapKey } from './SpectralFigures.jsx';
import { convolution, dot, kinkValue, libraryAccess, linearMargin, linearPenalty, matvec, norm, normalizationGradient, normalizeMatrix, powerTrace, probePenalty, scale, singular2 } from '../../../data/spectral-regularization-models.js';

const two = value => num(value, 2), degrees = value => `${value}°`;
const steps = (low, high, n) => Array.from({ length: n + 1 }, (_, i) => low + (high - low) * i / n);
const firstAbove = (value, sizes) => sizes.find(size => size >= value) ?? sizes.at(-1);
const turn = angle => [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)].map(v => (Math.abs(v) < 1e-12 ? 0 : v));
const wide = [[2, 1], [0, 1]];
const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));

/* ------------------------------------------------------------ sections 1 and 2 */

export function TransportLab() {
  const [place, setPlace] = useState(2), cost = Math.abs(place);
  return <FlowLab id="spectral-transport" label="How far does the mass have to move?">
    <Canvas label={`Recorded mass at 0 and generated mass at ${two(place)}`} height={76}>
      {E => { const at = v => E / 2 + v * 34; return <g>
        <L plain c={ink.param} sw={2.6} p={[[at(0), 12], [at(place), 12]]} />{[0, place].map((v, i) => <L key={i} plain c={ink.param} sw={2} p={[[at(v), 7], [at(v), 17]]} />)}
        <L plain c={ink.axis} p={[[at(-3.2), 34], [at(3.2), 34]]} /><Mark x={at(0)} y={34} size={6.4} c={ink.input} hollow /><Mark x={at(place)} y={34} shape="square" size={3.6} c={ink.computed} />
        {[-3, -2, -1, 0, 1, 2, 3].map(v => <T key={v} x={at(v)} y={56} c={ink.muted}>{num(v)}</T>)}<T x={E / 2} y={72} c={ink.muted}>position</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Place of the generated mass" value={place} min={-3} max={3} step={0.05} format={two} onChange={setPlace} /></FlowControls>
    <Key items={[{ name: 'recorded mass 1, at 0', shape: 'circle', hollow: true, c: ink.input }, { name: `generated mass 1, at ${two(place)}`, shape: 'square', c: ink.computed }, { name: `distance ${two(cost)}, so the cost is 1 × ${two(cost)} = ${two(cost)}`, line: true, c: ink.param }]} />
  </FlowLab>;
}

export function EnvelopeLab() {
  const [a, setA] = useState(-0.5), [b, setB] = useState(1.5), [limit, setLimit] = useState(1);
  const f = x => kinkValue(x, 1, 1), moved = Math.abs(f(b) - f(a)), allowed = limit * Math.abs(b - a), low = -4, high = 8, cut = v => Math.max(low, Math.min(high, v));
  const edge = sign => between(steps(-3, 4, 70).concat(a).sort((p, q) => p - q).map(x => [x, f(a) + sign * limit * Math.abs(x - a)]), low, high);
  return <FlowLab id="spectral-envelope" label="Can one pair of inputs disprove a claimed limit?">
    <Plot label="A graph with a corner and the zone that the claimed limit allows" x={[-3, 4]} y={[low, high]} xTicks={[-2, 0, 2, 4]} yTicks={[-4, 0, 4, 8]} xName="input x" yName="output f(x)" h={140} max={380}>
      {(px, py) => <g>
        <L plain c={ink.text} sw={5} o={0} p={[[px(b), py(cut(f(a) - allowed))], [px(b), py(cut(f(a) + allowed))]]} />
        {[1, -1].flatMap(sign => edge(sign).map((part, i) => <L key={`${sign}${i}`} plain c={ink.neutral} dash="4 3" p={part.map(([x, y]) => [px(x), py(y)])} />))}
        <L plain c={ink.computed} sw={2.4} p={[-3, 1, 4].map(x => [px(x), py(f(x))])} />
        <Mark x={px(a)} y={py(f(a))} c={ink.input} /><Mark x={px(b)} y={py(f(b))} shape="diamond" c={ink.param} />
      </g>}
    </Plot>
    <FlowControls>
      <FlowSlider name="First input, a" value={a} min={-3} max={4} step={0.05} format={two} onChange={setA} />
      <FlowSlider name="Second input, b" value={b} min={-3} max={4} step={0.05} format={two} onChange={setB} />
      <FlowSlider name="Claimed limit, L" value={limit} min={0} max={4} step={0.05} format={two} onChange={setLimit} />
    </FlowControls>
    <Key items={[{ name: 'f', line: true, c: ink.computed }, { name: 'edges of the allowed zone', line: true, dash: '4 3', c: ink.neutral }, { name: 'outputs allowed at b', line: true, c: ink.text }, { name: 'a', shape: 'circle', c: ink.input }, { name: 'b', shape: 'diamond', c: ink.param }]} />
    <FlowReadout>The input moves {two(Math.abs(b - a))}. The output moves <strong>{two(moved)}</strong>; the limit allows {num(allowed, 3)}. {moved > allowed + 1e-9 ? 'This pair disproves the claim.' : limit >= 2 ? 'No pair can break this limit, because the steepest slope is 2.' : 'This pair fits the claim, but another pair breaks it.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

export function DirectionLab() {
  const [angle, setAngle] = useState(90), [bias, setBias] = useState(0), v = turn(angle), out = matvec(wide, v), length = norm(out), longest = singular2(wide).values[0];
  return <FlowLab id="spectral-direction" label="Which input direction is stretched most?">
    <Plot label="The unit circle, the ellipse of its outputs, one input arrow and its output arrow" x={[-3.6, 3.6]} y={[-2.4, 2.4]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-2, -1, 0, 1, 2]} xName="first coordinate" yName="second coordinate" equal size={340} max={380}>
      {(px, py) => <g><Shapes px={px} py={py} map={wide} shift={[bias, 0]} />
        <L c={ink.computed} sw={2.6} p={[[px(bias), py(0)], [px(out[0] + bias), py(out[1])]]} /><L c={ink.input} sw={2.6} p={[[px(0), py(0)], [px(v[0]), py(v[1])]]} />
        <Mark x={px(bias)} y={py(0)} size={2.6} c={ink.param} /></g>}
    </Plot>
    <FlowControls>
      <FlowSlider name="Direction of the input" value={angle} min={0} max={180} step={1} format={degrees} onChange={setAngle} />
      <FlowSlider name="Bias added to the first output" value={bias} min={-1} max={1} step={0.05} format={two} onChange={setBias} />
    </FlowControls>
    <Key items={[...shapeKey, { name: 'centre of the outputs', shape: 'circle', c: ink.param }]} />
    <FlowReadout>The input has length 1. Its output arrow has length <strong>{num(length)}</strong>; the longest one possible is {num(longest)}.</FlowReadout>
  </FlowLab>;
}

const recipes = [['exact', 'spectral'], ['cap', 'cap only'], ['frobenius', 'Frobenius'], ['entry', 'entry clip'], ['singular-cap', 'singular clip']];
export function RecipesLab() {
  const [size, setSize] = useState(1), [target, setTarget] = useState(1), w = scale(wide, size);
  const items = [['W itself', w], ...recipes.map(([key, name]) => [name, normalizeMatrix(w, key, target).effective])];
  return <FlowLab id="spectral-recipes" label="What do five ways of limiting one matrix do to its ellipse?">
    <Planes label="The outputs of W and of five limited versions of it, on one scale" reach={3.1} ticks={[-2, 0, 2]} xName="first output" yName="second output" columns={E => (E > 330 ? 3 : 2)} size={120} max={420}
      items={items.map(([title, map]) => ({ title, note: `stretch ${singular2(map).values[0].toFixed(2)}`, draw: (px, py) => <Shapes px={px} py={py} map={map} /> }))} />
    <FlowControls>
      <FlowSlider name="Size of W" value={size} min={0.1} max={1.3} step={0.05} format={v => `× ${two(v)}`} onChange={setSize} />
      <FlowSlider name="Target or threshold" value={target} min={0.1} max={2.5} step={0.05} format={two} onChange={setTarget} />
    </FlowControls>
    <Key items={shapeKey} />
  </FlowLab>;
}

const slow = [[3, 0], [0, 2]], tips = [[-12, -5], [4, -2], [6, 2], [6, 2], [6, 5]];
export function TurningLab() {
  const [rounds, setRounds] = useState(3), trace = powerTrace(slow, turn(80), 5).records.slice(0, rounds), start = turn(80);
  return <FlowLab id="spectral-turning" label="How does power iteration turn towards the longest axis?">
    <Plot label="The ellipse of diag(3, 2), its longest axis, and one arrow per round turning towards that axis" x={[-3.3, 4.1]} y={[-2.2, 2.7]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-2, -1, 0, 1, 2]} xName="first output" yName="second output" equal size={380} max={420} grid={false}>
      {(px, py) => <g>
        <L plain c={ink.computed} sw={1.6} p={ring.map(v => matvec(slow, v)).map(([a, b]) => [px(a), py(b)])} /><L plain c={ink.param} sw={2.6} dash="6 4" p={[[px(-3), py(0)], [px(3), py(0)]]} />
        <L c={ink.input} sw={2.4} p={[[px(0), py(0)], [px(start[0]), py(start[1])]]} />
        {trace.map((r, i) => { const last = i === trace.length - 1, [a, b] = r.wV; return <g key={i}><L c={last ? ink.text : ink.computed} sw={last ? 2.8 : 1.8} p={[[px(0), py(0)], [px(a), py(b)]]} />
          <T x={px(a) + tips[i][0]} y={py(b) + tips[i][1]} a="start" c={last ? ink.text : ink.computed}>{r.estimate.toFixed(2)}</T></g>; })}
      </g>}
    </Plot>
    <FlowControls><FlowSlider name="Rounds" value={rounds} min={0} max={5} step={1} onChange={setRounds} /></FlowControls>
    <Key items={[{ name: 'starting direction', line: true, c: ink.input }, { name: 'Wv after each round, with its length', line: true, c: ink.computed }, { name: 'latest round', line: true, c: ink.text }, { name: 'longest axis, length 3', line: true, dash: '6 4', c: ink.param }]} />
  </FlowLab>;
}

export function SearchLab() {
  const [angle, setAngle] = useState(45), [second, setSecond] = useState(1), map = [[3, 0], [0, second]], { records } = powerTrace(map, turn(angle), 8);
  return <FlowLab id="spectral-search" label="When is the search slow, and when does it fail?">
    <Plot label="Estimated stretch after one to eight rounds, with the true value 3" x={[0.5, 8.5]} y={[0, 3.3]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 1, 2, 3]} xName="round" yName="estimated stretch" h={110} max={380}>
      {(px, py) => <g><L plain c={ink.param} dash="6 4" sw={2} p={[[px(0.5), py(3)], [px(8.5), py(3)]]} />
        {records.length > 1 && <L plain c={ink.computed} p={records.map(r => [px(r.step), py(r.estimate)])} />}{records.map(r => <Mark key={r.step} x={px(r.step)} y={py(r.estimate)} size={3.6} c={ink.computed} />)}</g>}
    </Plot>
    <FlowControls>
      <FlowSlider name="Direction of the first u" value={angle} min={0} max={90} step={1} format={degrees} onChange={setAngle} />
      <FlowSlider name="Second stretch" value={second} min={0} max={2.8} step={0.05} format={two} onChange={setSecond} />
    </FlowControls>
    <Key items={[{ name: 'estimate', shape: 'circle', c: ink.computed }, { name: 'true largest stretch, 3', line: true, dash: '6 4', c: ink.param }]} />
    <FlowReadout>{records.length ? <>Round 1 estimates <strong>{num(records[0].estimate)}</strong>; dividing by it leaves a true stretch of {num(records[0].trueNorm)}. Round 8 estimates <strong>{num(records[7].estimate)}</strong>.</> : 'There is no estimate: Wᵀu is zero, and a zero vector has no direction. The search has to stop.'}</FlowReadout>
  </FlowLab>;
}

const corner = ['top left', 'top right', 'bottom left', 'bottom right'], numbers = ['W', 'H'].flatMap(name => corner.map((text, i) => [`${name}${i}`, `${name}, ${text}`]));
/** Five characters at most, so that every number fits its cell. */
const short = value => {
  const size = Math.abs(value);
  if (value === null || size < 1e-9) return value === null ? '—' : '0';
  return size < 0.0005 ? '≈ 0' : size < 0.005 ? num(value, 3).replace('0.', '.') : num(value, size >= 99.95 ? 0 : size >= 9.995 ? 1 : 2);
};
export function QuotientLab() {
  const [all, setAll] = useState({ W: wide, H: [[1, -0.3], [0.2, 0.7]] }), [part, setPart] = useState('W0');
  const { W, H } = all, name = part[0], r = part[1] >> 1, c = part[1] % 2, g = normalizationGradient(W, H), sigma = singular2(W).values[0];
  const cache = powerTrace(W, [1, 1], 1).records[0], inner = cache && dot(H.flat(), scale(W, 1 / cache.estimate).flat()), none = [[null, null], [null, null]];
  const results = [['σ₁ ignored', sigma > 1e-9 ? scale(H, 1 / sigma) : none], ['full', g ? g.gradient : none], ['one round', cache ? H.map((row, i) => row.map((h, j) => (h - inner * cache.u[i] * cache.v[j]) / cache.estimate)) : none]];
  const along = map => dot(map.flat(), W.flat());
  return <FlowLab id="spectral-quotient" label="What does the second derivative route change?">
    <Canvas label="The weights W and the arriving derivative H, and three versions of the derivative for W" height={130}>
      {E => { const x = (E - 232) / 2; return <g>
        {[['W', W, 34, ink.param], ['H', H, 130, ink.backward]].map(([title, rows, dx, colour]) => <g key={title}><T x={x + dx + 34} y={10} c={colour}>{title}</T><Grid x={x + dx} y={16} rows={rows} c={colour} show={short} marked={name === title ? [r, c] : null} /></g>)}
        {results.map(([title, rows], i) => <g key={title}><T x={x + 34 + i * 82} y={82} c={ink.backward}>{title}</T><Grid x={x + i * 82} y={88} rows={rows} c={ink.backward} show={short} /></g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Number to change" value={part} options={numbers} onChange={setPart} />
      <FlowSlider name="Its value" value={all[name][r][c]} min={-2} max={2} step={0.05} format={two} onChange={v => setAll({ ...all, [name]: replace(all[name], r, replace(all[name][r], c, v)) })} />
    </FlowControls>
    <FlowReadout>{g ? <>Make W slightly larger without changing its shape. The full derivative says that the loss changes by <strong>{num(along(g.gradient))}</strong> times the change in size; ignoring σ₁ says {num(along(results[0][1]))}.</> : 'The full formula needs one direction that is stretched more than all others. This W has none.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

const norms = r => <>The kernel’s own length is {num(r.kernelNorm)}. The whole map stretches by at most {num(r.operatorNorm)}. After division by the kernel’s length, <strong>{num(r.normalizedNorm)}</strong> remains.</>;
export function KernelLab() {
  const [taps, setTaps] = useState([1, 1]), [middle, setMiddle] = useState(-1), input = [1, middle, 2], r = convolution(taps, 'valid', input, 1);
  return <FlowLab id="spectral-kernel" label="How strongly does one reused kernel act?">
    <Windows input={input} result={r} marked={1} />
    <FlowControls>
      {['First', 'Second'].map((name, i) => <FlowSlider key={name} name={`${name} kernel number`} value={taps[i]} min={-2} max={2} step={0.1} format={two} onChange={v => setTaps(replace(taps, i, v))} />)}
      <FlowSlider name="Middle input" value={middle} min={-3} max={3} step={0.1} format={two} onChange={setMiddle} />
    </FlowControls>
    <Key items={tapKey} /><FlowReadout>{r.zero ? 'With both kernel numbers at zero there is no length to divide by.' : norms(r)}</FlowReadout>
  </FlowLab>;
}

export function WindowsLab() {
  const [count, setCount] = useState(4), [mode, setMode] = useState('valid'), [stride, setStride] = useState(1), r = convolution([1, 1], mode, Array(count).fill(1), stride);
  return <FlowLab id="spectral-windows" label="Which settings make the windows act together?">
    <Windows input={Array(count).fill(1)} result={r} />
    <FlowControls>
      <FlowSlider name="Number of inputs" value={count} min={3} max={6} step={1} onChange={setCount} />
      <FlowChoice label="At the edge" value={mode} onChange={setMode} options={[['valid', 'stop'], ['circular', 'wrap around']]} />
      <FlowChoice label="Stride" value={stride} onChange={setStride} options={[[1, '1'], [2, '2']]} />
    </FlowControls>
    <Key items={tapKey} /><FlowReadout>{norms(r)}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function PenaltyStepLab() {
  const [w, setW] = useState([3, 4]), [rate, setRate] = useState(0.1), r = linearPenalty(w, 2, rate), to = r.updated;
  return <FlowLab id="spectral-step" label="Where does one step on the penalty move the weights?">
    <Plot label="The weight pair w, the circle of length 1 and the pair after one step" x={[-5.5, 5.5]} y={[-5.5, 5.5]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2, 4]} xName="weight w₁" yName="weight w₂" equal size={210}>
      {(px, py) => <g><L plain c={ink.neutral} dash="4 3" p={ring.map(([a, b]) => [px(a), py(b)])} />
        {norm(w) > 0.05 && <L c={ink.param} sw={2.6} p={[[px(0), py(0)], [px(w[0]), py(w[1])]]} />}{to && <Mark x={px(to[0])} y={py(to[1])} shape="diamond" size={4} c={ink.computed} />}</g>}
    </Plot>
    <FlowControls>
      {['w₁', 'w₂'].map((name, i) => <FlowSlider key={name} name={`Weight ${name}`} value={w[i]} min={-5} max={5} step={0.1} format={two} onChange={v => setW(replace(w, i, v))} />)}
      <FlowSlider name="Step size" value={rate} min={0} max={0.5} step={0.01} format={two} onChange={setRate} />
      <button type="button" disabled={!to} onClick={() => setW(to)}>Take the step</button>
    </FlowControls>
    <Key items={[{ name: `w, length ${num(r.norm)}, penalty ${num(r.penalty)}`, line: true, c: ink.param }, { name: to ? `after the step: ${vec(to)}, length ${num(r.updatedNorm)}, penalty ${num(r.updatedPenalty)}` : 'at w = [0, 0] the penalty has no single direction', shape: 'diamond', c: ink.computed }, { name: 'length 1, the target', line: true, dash: '4 3', c: ink.neutral }]} />
  </FlowLab>;
}

export function LocationsLab() {
  const [mix, setMix] = useState(0.5), at = 3 * (1 - mix), row = probePenalty(2, 4, [at], 'target-one', 1).rows[0], f = x => kinkValue(x, 2, 4);
  return <FlowLab id="spectral-places" label="Where does each penalty measure?">
    <Plot label="The critic graph with a corner at 2, the recorded input at 0, the generated input at 3 and the probe between them" x={[-0.3, 3.3]} y={[-1, 9]} xTicks={[0, 1, 2, 3]} yTicks={[0, 3, 6, 9]} xName="input x" yName="critic score" h={110} max={380}>
      {(px, py) => <g><L plain c={ink.text} sw={2} p={[-0.3, 2, 3.3].map(x => [px(x), py(f(x))])} />
        <Mark x={px(0)} y={py(0)} c={ink.input} /><Mark x={px(3)} y={py(7)} shape="square" size={4.4} c={ink.computed} /><Mark x={px(at)} y={py(f(at))} shape="diamond" size={5.6} c={ink.param} hollow /></g>}
    </Plot>
    <FlowControls><FlowSlider name="Share of the recorded input, ε" value={mix} min={0} max={1} step={0.01} format={two} onChange={setMix} /></FlowControls>
    <Key items={[{ name: `gradient penalty, at ${two(at)}: slope ${num(row.slope)}, (slope − 1)² = ${num(row.contribution)}`, shape: 'diamond', hollow: true, c: ink.param }, { name: 'R1, at the recorded input: slope 1, slope² = 1', shape: 'circle', c: ink.input }, { name: 'R2, at the generated input: slope 5, slope² = 25', shape: 'square', c: ink.computed }]} />
  </FlowLab>;
}

export function ProbesLab() {
  const [kink, setKink] = useState(2), [extra, setExtra] = useState(4), [last, setLast] = useState(1.5), probes = [-0.5, 0.5, last], r = probePenalty(kink, extra, probes, 'target-one', 1), f = x => kinkValue(x, kink, extra), high = firstAbove(f(4), [8, 12, 20]);
  return <FlowLab id="spectral-probes" label="Can three probes miss a steep region?">
    <Plot label="A critic that becomes steeper after its corner, with three probes on it" x={[-1, 4]} y={[-high / 5, high]} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={[0, high / 2, high]} xName="input x" yName="critic score" h={120} max={380}>
      {(px, py) => <g><L plain c={ink.text} sw={2} p={[-1, kink, 4].map(x => [px(x), py(f(x))])} />{probes.map((x, i) => <Mark key={i} x={px(x)} y={py(f(x))} shape={i === 2 ? 'diamond' : 'circle'} size={i === 2 ? 5 : 4} c={i === 2 ? ink.param : ink.input} />)}</g>}
    </Plot>
    <FlowControls>
      <FlowSlider name="Third probe" value={last} min={-1} max={4} step={0.05} format={two} onChange={setLast} />
      <FlowSlider name="Place of the corner" value={kink} min={1} max={3} step={0.05} format={two} onChange={setKink} />
      <FlowSlider name="Extra slope after it" value={extra} min={0} max={4} step={0.05} format={two} onChange={setExtra} />
    </FlowControls>
    <Key items={[{ name: 'fixed probes', shape: 'circle', c: ink.input }, { name: 'third probe', shape: 'diamond', c: ink.param }]} />
    <FlowReadout>{r.penalty === null ? 'The third probe sits exactly on the corner, where the slope is not defined.' : <>The mean of (slope − 1)² over the three probes is <strong>{num(r.penalty)}</strong>. The steepest slope anywhere is {num(r.globalBound)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const history = training => { let state = { u: turn(80), v: turn(80) }; const rows = [{ ...state, sigma: dot(state.u, matvec(slow, state.v)) }]; for (let i = 0; i < 8; i++) { state = libraryAccess(slow, state, training); rows.push(state); } return rows; };
const modes = [['evaluation', history(false), ink.input, 'square'], ['training', history(true), ink.computed, 'circle']];
export function AccessLab() {
  const [access, setAccess] = useState(1);
  return <FlowLab id="spectral-access" label="What does reading the weight do in each mode?">
    <Plot label="Divisor used in training mode and in evaluation mode after each read of the weight; the true stretch is 3" x={[-0.3, 8.3]} y={[1.8, 3.1]} xTicks={[0, 2, 4, 6, 8]} yTicks={[2, 2.5, 3]} xName="reads of the weight" yName="divisor" h={110} max={380}>
      {(px, py) => <g><L plain c={ink.param} dash="6 4" sw={2} p={[[px(-0.3), py(3)], [px(8.3), py(3)]]} />
        {modes.map(([name, rows, c, shape]) => <g key={name}><L plain c={c} sw={1.2} p={rows.map((r, i) => [px(i), py(r.sigma)])} />{rows.slice(0, access + 1).map((r, i) => <Mark key={i} x={px(i)} y={py(r.sigma)} shape={shape} size={i === access ? (shape === 'circle' ? 4 : 6.4) : 2} hollow={i === access && shape === 'square'} c={c} />)}</g>)}</g>}
    </Plot>
    <FlowControls><FlowSlider name="Reads of the weight" value={access} min={0} max={8} step={1} onChange={setAccess} /></FlowControls>
    <Key items={[...modes.map(([name, rows, c, shape]) => ({ name: `${name}: divisor ${num(rows[access].sigma)}, true stretch left ${num(3 / rows[access].sigma)}`, shape, c })), { name: 'largest stretch of W, 3', line: true, dash: '6 4', c: ink.param }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

export function MarginLab() {
  const [x, setX] = useState([2, 0]), [bias, setBias] = useState(0), r = linearMargin([[1, 0], [0, 1]], [bias, 0], x), win = r.gap > 1e-9;
  return <FlowLab id="spectral-margin" label="How far can the input move before the decision can change?">
    <Plot label="An input, the line where both classes tie, and the circle of safe moves" x={[-6, 6]} y={[-6, 6]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2, 4]} xName="first input" yName="second input" equal size={210}>
      {(px, py) => <g><L plain c={ink.text} p={[[px(Math.max(-6, -6 - bias)), py(Math.max(-6, -6 - bias) + bias)], [px(Math.min(6, 6 - bias)), py(Math.min(6, 6 - bias) + bias)]]} />
        {win && <><C x={px(x[0])} y={py(x[1])} r={px(r.radius) - px(0)} c={ink.computed} fill="none" /><L plain c={ink.backward} sw={2} dash="3 3" p={[[px(x[0]), py(x[1])], [px(r.boundary[0]), py(r.boundary[1])]]} /></>}
        <Mark x={px(x[0])} y={py(x[1])} size={4} c={ink.input} /></g>}
    </Plot>
    <FlowControls>
      {['First', 'Second'].map((name, i) => <FlowSlider key={name} name={`${name} input`} value={x[i]} min={-2} max={2} step={0.1} format={two} onChange={v => setX(replace(x, i, v))} />)}
      <FlowSlider name="Bias of class 0" value={bias} min={-1} max={1} step={0.1} format={two} onChange={setBias} />
    </FlowControls>
    <Key items={[{ name: 'input', shape: 'circle', c: ink.input }, { name: 'both classes tie', line: true, c: ink.text }, { name: 'shortest way to the tie', line: true, dash: '3 3', c: ink.backward }, { name: 'class 0 wins inside', line: true, c: ink.computed }]} />
    <FlowReadout>The scores are {vec(r.logits, 2)}. {win ? <>Class 0 leads by {two(r.gap)}, and every move shorter than <strong>{num(r.radius)}</strong> keeps it ahead.</> : 'Class 0 does not lead, so there is no safe distance for it.'}</FlowReadout>
  </FlowLab>;
}

export function SortLab() {
  const [pair, setPair] = useState([-0.6, 0.9]), sorted = [...pair].sort((a, b) => a - b), relu = pair.map(v => Math.max(0, v)), swap = pair[0] > pair[1];
  return <FlowLab id="spectral-sort" label="What do ReLU and GroupSort keep of two numbers?">
    <Canvas label={`Input ${vec(pair, 2)}, after ReLU ${vec(relu, 2)}, after GroupSort ${vec(sorted, 2)}`} height={142}>
      {E => { const m = E / 2, X = [m - 84, m, m + 84], Y = [42, 92], all = [['ReLU', relu, ink.neutral], ['input', pair, ink.input], ['GroupSort', sorted, ink.computed]]; return <g>
        {[0, 1].map(i => <g key={i}><L p={[[X[1] - 20, Y[i]], [X[0] + 20, Y[i]]]} /><L p={[[X[1] + 19, Y[i] + (swap ? (i ? -6 : 6) : 0)], [X[2] - 19, Y[swap ? 1 - i : i] + (swap ? (i ? 6 : -6) : 0)]]} /></g>)}
        {all.map(([name, values, c], k) => <g key={name}><T x={X[k]} y={12} c={c}>{name}</T>{values.map((v, i) => <g key={i}><C x={X[k]} y={Y[i]} r={18.5} c={c} /><T x={X[k]} y={Y[i] + 3.6} c={ink.text}>{num(v, 2)}</T></g>)}<T x={X[k]} y={136}>length {norm(values).toFixed(2)}</T></g>)}
      </g>; }}
    </Canvas>
    <FlowControls>{['First', 'Second'].map((name, i) => <FlowSlider key={name} name={`${name} number`} value={pair[i]} min={-2} max={2} step={0.05} format={two} onChange={v => setPair(replace(pair, i, v))} />)}</FlowControls>
  </FlowLab>;
}

export function FlowRateLab() {
  const [rate, setRate] = useState(0.5), times = steps(0, 3, 60), top = firstAbove(1.1 * Math.exp(3 * Math.max(0, rate)), [1.5, 4, 10, 24]), gap = firstAbove(0.1 * Math.exp(3 * Math.abs(rate)), [0.2, 0.5, 1, 2.4]);
  const line = (px, py, a, r) => times.map(t => [px(t), py(a * Math.exp(r * t))]);
  return <FlowLab id="spectral-rate" label="Do two nearby states move apart or together?">
    <Plot label="Two states that start at 1 and 1.1" x={[0, 3]} y={[0, top]} xTicks={[0, 1, 2, 3]} yTicks={[0, top / 2, top]} xName="time" yName="state h" h={74} max={380}>{(px, py) => <g><L plain c={ink.input} sw={2} p={line(px, py, 1, rate)} /><L plain c={ink.param} sw={2} p={line(px, py, 1.1, rate)} /></g>}</Plot>
    <Plot label="Distance between the two states, and the growth limit" x={[0, 3]} y={[0, gap]} xTicks={[0, 1, 2, 3]} yTicks={[0, gap / 2, gap]} xName="time" yName="distance between them" h={74} max={380}>{(px, py) => <g><L plain c={ink.text} sw={3} dash="5 4" p={line(px, py, 0.1, Math.abs(rate))} /><L plain c={ink.computed} sw={2} p={line(px, py, 0.1, rate)} /></g>}</Plot>
    <FlowControls><FlowSlider name="Rate a" value={rate} min={-1} max={1} step={0.05} format={two} onChange={setRate} /></FlowControls>
    <Key items={[{ name: 'starts at 1', line: true, c: ink.input }, { name: 'starts at 1.1', line: true, c: ink.param }, { name: `distance, ${num(0.1 * Math.exp(3 * rate))} at time 3`, line: true, c: ink.computed }, { name: `growth limit, ${num(0.1 * Math.exp(3 * Math.abs(rate)))} at time 3`, line: true, dash: '5 4', c: ink.text }]} />
  </FlowLab>;
}
