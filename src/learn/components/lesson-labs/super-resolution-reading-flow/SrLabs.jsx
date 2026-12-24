import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Img, L, Mark, R, T, fixed, ink, num } from './SrShared.jsx';
import { CASE, Digit } from './SrFigures.jsx';
import { SIDE, TRUE_WIDTH, address, blurredLabel, centred, deblur, digitOf, draw, inputError, look, nearest, normals, pictures, } from '../../../data/super-resolution-model.js';

/* Labs of the super-resolution lesson. All three compute in the page (super-resolution-model.js). */

const pct = v => (v > 0 && v < 0.005 ? 'under 1%' : v < 1 && v > 0.995 ? 'over 99%' : `${Math.round(100 * v)}%`);
const tiny = (v, digits = 3) => (v > 0 && v < 0.5 * 10 ** -digits ? `under ${10 ** -digits}` : fixed(v, digits));

const an = d => `${d === 8 ? 'an' : 'a'} ${d}`;

/** Four digit pictures in a row, each with its name above. */
function Row({ E, y, items }) {
  const w = (E - 27) / 4;
  return <g>{items.map(([name, p, c], i) => <g key={i}><T x={i * (w + 9) + (name.length > 8 ? w : w / 2)} y={y + 10} a={name.length > 8 ? 'end' : 'middle'} c={c}>{name}</T><Digit x={i * (w + 9)} y={y + 16} w={w} p={p} c={c} /></g>)}</g>;
}
const rowHeight = E => (E - 27) / 3 + 16;

/* ------------------------------------------------------------ section 6 */

export function ChancesLab() {
  const [digit, setDigit] = useState(CASE.digit), [sigma, setSigma] = useState(CASE.sigma), [seed, setSeed] = useState(CASE.seed);
  const { seen, average, digits, top } = useMemo(() => look(centred(digit), sigma, seed), [digit, sigma, seed]);
  const order = digits.map((v, d) => [d, v]).sort((a, b) => b[1] - a[1]), best = order[0];
  return <FlowLab id="sres-chances" label="How sure can anyone be which digit it was?">
    <Canvas label={`The true ${digit}, its noisy small picture, the average of all pictures weighted by their chances, and the likeliest single picture, ${an(digitOf[top])}. Chances of the ten digits: ${digits.map((v, d) => `${d} ${pct(v)}`).join(', ')}.`} height={E => rowHeight(E) + 96} max={300}>
      {E => { const y = rowHeight(E) + 14, w = E / 10;
        return <g>
          <Row E={E} y={0} items={[['true', pictures[centred(digit)], ink.exact], ['given', seen, ink.source], ['average', average, ink.computed], ['likeliest', pictures[top], ink.output]]} />
          <L plain c={ink.axis} p={[[0, y + 62], [E, y + 62]]} />
          {digits.map((v, d) => <g key={d}>{v > 0.004 && <R x={d * w + 3} y={y + 62 - 46 * v} w={w - 6} h={46 * v} r={0} sw={1} c={d === digit ? ink.exact : ink.output} fill={d === digit ? '#8d8a83' : '#2b5a66'} />}
            {v >= 0.095 && <T x={(d + 0.5) * w} y={y + 57 - 46 * v} c={ink.text}>{Math.round(100 * v)}</T>}
            <T x={(d + 0.5) * w} y={y + 76} c={d === digit ? ink.exact : ink.muted} b={d === digit}>{d}</T></g>)}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="True digit" value={digit} min={0} max={9} step={1} onChange={setDigit} format={v => num(v)} />
      <FlowSlider name="Noise, as a standard deviation" value={sigma} min={0.05} max={0.3} step={0.05} onChange={setSigma} format={v => num(v, 2)} />
      <button type="button" onClick={() => setSeed(seed + 1)}>New noise</button>
    </FlowControls>
    <FlowReadout>Each bar adds up the nine places of a digit, in percent. The likeliest digit is <strong>{best[0]}</strong> with {pct(best[1])}, then {order[1][0]} with {pct(order[1][1])}. {digitOf[top] !== best[0] && `The likeliest single picture shows ${an(digitOf[top])}, but the nine places of the ${best[0]} add up to more. `}{best[0] === digit ? 'That is the digit that was there.' : `The digit that was there, ${digit}, has ${pct(digits[digit])}.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function BlendLab() {
  const [b, setB] = useState(0.5), [sigma, setSigma] = useState(CASE.sigma), [turn, setTurn] = useState(1), truth = centred(CASE.digit);
  const { seen, chance, average, digits, cost } = useMemo(() => look(truth, sigma, CASE.seed), [truth, sigma]);
  const k = useMemo(() => draw(chance, normals(turn).uniform()), [chance, turn]);
  const answer = average.map((v, i) => v + b * (pictures[k][i] - v)), least = cost, now = cost * (1 + b * b), far = nearest(answer);
  const sure = Math.max(...digits) > 0.995;
  return <FlowLab id="sres-blend" label="What does an answer that looks real cost?">
    <Canvas label={`The given small picture, the average answer, one fair draw, which is ${an(digitOf[k])}, and the answer at blend ${num(b, 1)}. Averaged over what may be true, the answer has squared error ${tiny(now, 4)}; the least possible is ${tiny(least, 4)}.`} height={E => rowHeight(E) + 112} max={300}>
      {E => { const y = rowHeight(E) + 24, x0 = 34, x1 = E - 8, X = v => x0 + v * (x1 - x0), Y = v => y + 62 - (v - 1) * 54;
        return <g>
          <Row E={E} y={0} items={[['given', seen, ink.source], ['average', average, ink.computed], [`draw: ${digitOf[k]}`, pictures[k], ink.neutral], ['answer', answer, ink.output]]} />
          <T x={0} y={y - 2} a="start" c={ink.muted}>error, in units of the least</T>
          <L plain c={ink.axis} p={[[x0, y + 6], [x0, y + 62], [x1, y + 62]]} />
          {[1, 1.5, 2].map(v => <T key={v} x={x0 - 9} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T>)}
          <L plain c={ink.output} sw={2} p={Array.from({ length: 21 }, (_, i) => [X(i / 20), Y(1 + (i / 20) ** 2)])} />
          <Mark x={X(b)} y={Y(1 + b * b)} c={ink.output} size={4.4} />
          <T x={X(0)} y={y + 78} a="start" c={ink.computed}>b = 0</T><T x={x1} y={y + 78} a="end" c={ink.neutral}>b = 1</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Blend b, from average to draw" value={b} min={0} max={1} step={0.1} onChange={setB} format={v => num(v, 1)} />
      <FlowSlider name="Noise, as a standard deviation" value={sigma} min={0.05} max={0.3} step={0.05} onChange={setSigma} format={v => num(v, 2)} />
      <button type="button" onClick={() => setTurn(turn + 1)}>Another fair draw</button>
    </FlowControls>
    <FlowReadout>For this input the least squared error is {tiny(least, 4)}, and at b = {num(b, 1)} it is <strong>{tiny(now, 4)}</strong>, {b ? `which is ${num(1 + b * b, 2)} times as much` : 'the least itself'}. The answer is <strong>{tiny(far)}</strong> away from the nearest picture of the world. {sure ? 'At this noise one digit is almost certain, so the draws hardly differ.' : `The draw shows ${an(digitOf[k])}; an 8 was there.`}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10 */

export function BlurLab() {
  const [width, setWidth] = useState(1.5), [penalty, setPenalty] = useState(0.001);
  const { answer, residual, error } = useMemo(() => deblur(width, penalty), [width, penalty]);
  const shown = useMemo(() => address(answer, SIDE), [answer]);
  const words = residual > 0.0135 ? 'more than the noise explains, which means that this blur and penalty do not fit' : residual < 0.006 ? 'less than the noise, a sign that the answer copies noise from the input' : 'about as large as the noise, which makes the answer consistent with the input';
  return <FlowLab id="sres-blur" label="What does a wrong guess of the blur look like?">
    <Canvas label={`The blurred label, and the label after undoing a blur of width ${num(width, 2)}. ${Math.abs(width - TRUE_WIDTH) < 0.01 ? 'This is the width that was used.' : width > TRUE_WIDTH ? 'The assumed blur is too wide, and ripples grow beside the strokes.' : 'The assumed blur is too narrow, and the digits stay soft.'}`} height={E => (E - 8) / 2 + 20} max={320}>
      {E => { const w = (E - 8) / 2; return <g><T x={w / 2} y={10} c={ink.source}>given</T><T x={w + 8 + w / 2} y={10} c={ink.output}>restored</T>
        <Img x={0} y={16} w={w} h={w} href={GIVEN} size={[SIDE, SIDE]} c={ink.source} /><Img x={w + 8} y={16} w={w} h={w} href={shown} size={[SIDE, SIDE]} c={ink.output} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Assumed width of the blur, in pixels" value={width} min={0} max={4} step={0.25} onChange={setWidth} format={v => num(v, 2)} />
      <FlowChoice label="Penalty on changes between neighbours" options={[[0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1']]} value={penalty} onChange={setPenalty} />
    </FlowControls>
    <FlowReadout>Blurred again with the assumed width, the answer is <strong>{tiny(residual, 4)}</strong> away from the input. The noise is 0.01, and this is {words}. The true label is {fixed(error, 3)} away from the answer; it was {fixed(inputError, 3)} away from the input.</FlowReadout>
  </FlowLab>;
}
const GIVEN = address(blurredLabel, SIDE);
