import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Dot, Key, L, Mark, Pick, Pixels, R, T, Waiting, fixed, ink, num, useSaved } from './DaShared.jsx';
import { bumps, gradientEstimates, mixture, normals, pairLoss, rewardWeights, step, tilted } from '../../../data/diffusion-alignment-models.js';

/* Labs of the diffusion alignment lesson. Four compute live; the method and checkpoint labs read the
 * saved results of two_bumps.py and finetune_digits.py. */

const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const grid = range(-1.8, 1.8, 360);
/** A number line under a plot. */
const Axis = ({ y, px, marks, label, x }) => <g>
  <L plain c={ink.axis} sw={1} p={[[px(marks[0]), y], [px(marks[marks.length - 1]), y]]} />
  {marks.map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), y], [px(v), y + 4]]} /><T x={px(v)} y={y + 15} c={ink.muted}>{num(v)}</T></g>)}
  {label && <T x={x} y={y + 30} c={ink.muted}>{label}</T>}
</g>;

/* ------------------------------------------------------------ section 1 */

const prices = [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.25, 1.5, 2, 3, 5, 10, 20];
export function TiltLab() {
  const [at, setAt] = useState(7), lam = prices[at], best = tilted(lam);
  return <FlowLab id="da-tilt" label="How far does the best model move for a given price of change?">
    <Canvas label={`Density of the reference, two bumps near −1 and 0.8, and of the best model at price ${num(lam)}: ${num(100 * best.weights[0], 1)} percent of its samples are left of zero.`} max={340} height={194}>
      {E => { const px = v => 12 + (v + 1.8) / 3.6 * (E - 24), py = v => 150 - v * 40;
        return <g>
          <L plain close c={ink.fake} fill={ink.fake} o={0.14} sw={2} p={[[px(-1.8), py(0)], ...grid.map(v => [px(v), py(mixture(best, v))]), [px(1.8), py(0)]]} />
          <L plain c={ink.real} sw={2} dash="6 4" p={grid.map(v => [px(v), py(mixture(bumps, v))])} />
          <Axis y={150} px={px} marks={[-1.8, -1, 0, 1, 1.8]} label="generated number x" x={E / 2} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'reference', c: ink.real, line: true, dash: '6 4' }, { name: 'best model at this price', c: ink.fake, line: true }]} />
    <FlowControls><FlowSlider name="Price λ of one nat of change" value={at} min={0} max={prices.length - 1} step={1} onChange={setAt} format={i => num(prices[i], 2)} /></FlowControls>
    <FlowReadout>Mean reward <strong>{fixed(best.reward, 3)}</strong> (the reference has −0.170), bought with a KL divergence of <strong>{fixed(best.kl, 3)}</strong> nats. Share of samples left of zero: <strong>{num(100 * best.weights[0], 1)}%</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const zs = normals(80, 11);
const crowd = Array.from({ length: 40 }, (_, i) => (i < 14 ? -1 + 0.12 * zs[i] : 0.8 + 0.2 * zs[i])).sort((a, b) => a - b);
const lams = [0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 4, 8];
export function WeightLab() {
  const [at, setAt] = useState(6), lam = lams[at];
  const { weights, effective } = rewardWeights(crowd.map(v => -v), lam), top = Math.max(...weights);
  const left = weights.reduce((sum, w, i) => sum + (crowd[i] < 0 ? w : 0), 0);
  const share = crowd.filter(v => v < 0).length / crowd.length;
  return <FlowLab id="da-weights" label="How many samples still count once they are weighted?">
    <Canvas label={`Forty samples of the reference on a line, each with a bar as tall as its weight. At price ${num(lam)} the largest weight is ${num(100 * top, 1)} percent and the samples are worth ${num(effective, 1)} equal ones.`} max={340} height={190}>
      {E => { const px = v => 46 + (v + 1.5) / 3 * (E - 60), py = w => 146 - w / 0.36 * 126;
        return <g>
          {[0, 0.1, 0.2, 0.3].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[30, py(v)], [E - 12, py(v)]]} /><T x={26} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {crowd.map((v, i) => <g key={i}><L plain c={ink.score} sw={2.2} p={[[px(v), py(0)], [px(v), py(weights[i])]]} /><Dot x={px(v)} y={py(weights[i])} r={2} c={ink.score} o={1} /></g>)}
          <Axis y={146} px={px} marks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]} label="sample x (reward −x)" x={E / 2} />
        </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Price λ" value={at} min={0} max={lams.length - 1} step={1} onChange={setAt} format={i => num(lams[i], 2)} /></FlowControls>
    <FlowReadout>The 40 samples are worth <strong>{num(effective, 1)}</strong> equally weighted ones, and the largest single weight is <strong>{num(100 * top, 1)}%</strong>. The samples left of zero carry <strong>{num(100 * left, 1)}%</strong> of the weight; they are {num(100 * share, 1)}% of the crowd.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const stream = normals(12800, 3), kinds = [['plain', 'reward × push'], ['baseline', 'minus the others’ mean'], ['slope', 'slope of the reward']];
const sizes = [4, 8, 16, 32, 64], lo = -4, hi = 7, bins = 44;
export function GradientLab() {
  const [kind, setKind] = useState('plain'), [at, setAt] = useState(1), size = sizes[at];
  const { estimates, mean, spread } = useMemo(() => gradientEstimates(kind, size, stream.slice(0, 200 * size)), [kind, size]);
  const width = (hi - lo) / bins, counts = Array(bins).fill(0);
  let below = 0, above = 0;
  estimates.forEach(v => { if (v < lo) below += 1; else if (v >= hi) above += 1; else counts[Math.floor((v - lo) / width)] += 1; });
  const wrong = estimates.filter(v => v < 0).length, tall = Math.max(...counts), outside = below + above;
  return <FlowLab id="da-gradient" label="What makes the gradient estimate less noisy?">
    <Canvas label={`Histogram of 200 gradient estimates from batches of ${size} draws. Mean ${num(mean, 2)}, spread ${num(spread, 2)}; the exact gradient is 1.4.`} max={340} height={188}>
      {E => { const px = v => 14 + (v - lo) / (hi - lo) * (E - 28), h = v => v / tall * 112;
        return <g>
          {counts.map((v, i) => <R key={i} x={px(lo + i * width)} y={146 - h(v)} w={(E - 28) / bins} h={h(v)} r={0} c={ink.ground} sw={0.8} fill={ink.backward} />)}
          <L plain c={ink.probe} dash="5 4" sw={1.6} p={[[px(step.exact), 20], [px(step.exact), 146]]} />
          <T x={px(step.exact)} y={13} c={ink.text}>exact 1.4</T>
          <Axis y={146} px={px} marks={[-4, -2, 0, 2, 4, 6]} label="estimated gradient" x={E / 2} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Estimate" options={kinds} value={kind} onChange={setKind} />
      <FlowSlider name="Draws per estimate" value={at} min={0} max={sizes.length - 1} step={1} onChange={setAt} format={i => String(sizes[i])} />
    </FlowControls>
    <FlowReadout>200 estimates average <strong>{fixed(mean, 2)}</strong> with a spread of <strong>{fixed(spread, 2)}</strong>. {wrong ? <>Pointing the wrong way, below zero: <strong>{wrong}</strong>.</> : 'None points the wrong way.'}{outside ? ` Outside the drawn range: ${outside}.` : ''}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

const refWinner = 9, refLoser = 11;
export function PairLab() {
  const [winner, setWinner] = useState(9), [loser, setLoser] = useState(13), [strength, setStrength] = useState(1);
  const p = pairLoss({ winner, winnerRef: refWinner, loser, loserRef: refLoser, strength });
  const change = (v, ref) => (v === ref ? 'the same as the reference' : `${num(Math.abs(v - ref), 1)} ${v < ref ? 'smaller' : 'larger'} than the reference`);
  return <FlowLab id="da-pair" label="Can the loss fall while the preferred image is modeled worse?">
    <Canvas label={`Noise-prediction errors. Preferred image: reference ${refWinner}, tuned ${num(winner, 1)}. Rejected image: reference ${refLoser}, tuned ${num(loser, 1)}. Loss ${fixed(p.loss, 3)}.`} max={340} height={150}>
      {E => { const px = v => 14 + v / 20 * (E - 28), row = (y, name, ref, v) => <g key={name}>
          <T x={14} y={y - 13} a="start" c={ink.text}>{name}</T>
          <R x={px(0)} y={y - 7} w={px(v) - px(0)} h={18} r={0} c={ink.fake} fill={ink.fake} o={0.35} />
          <L plain c={ink.real} sw={2.6} dash="5 3" p={[[px(ref), y - 10], [px(ref), y + 14]]} />
        </g>;
        return <g>{row(28, 'preferred image', refWinner, winner)}{row(80, 'rejected image', refLoser, loser)}
          <Axis y={104} px={px} marks={[0, 5, 10, 15, 20]} label="squared error of the noise prediction" x={E / 2} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'tuned model', c: ink.fake, shape: 'square' }, { name: 'reference', c: ink.real, line: true, dash: '5 3' }]} />
    <FlowControls>
      <FlowSlider name="Tuned error, preferred image" value={winner} min={2} max={18} step={0.5} onChange={setWinner} format={v => num(v, 1)} />
      <FlowSlider name="Tuned error, rejected image" value={loser} min={2} max={18} step={0.5} onChange={setLoser} format={v => num(v, 1)} />
      <FlowSlider name="Strength κ" value={strength} min={0.1} max={3} step={0.1} onChange={setStrength} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>Error on the preferred image: {change(winner, refWinner)}. On the rejected image: {change(loser, refLoser)}. The margin is <strong>{num(p.margin, 2)}</strong> and the loss <strong>{fixed(p.loss, 3)}</strong>; two identical models give 0.693.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

const curves = [['reward', 'reward model', ink.score, 'circle'], ['judge', 'person', ink.fake, 'square'], ['coverage', 'coverage', ink.real, 'diamond']];
const settings = { DDPO: [[0, 'none'], [0.3, '0.3'], [1, '1'], [3, '3']], backprop: [[1, 'K = 1'], [24, 'K = 24']], weighted: [[0.3, '0.3'], [1, '1']], DPO: [[3, '3'], [10, '10'], [30, '30']] };
const settingName = { DDPO: 'Price λ', backprop: 'Decisions K', weighted: 'Price λ', DPO: 'Strength κ' };
const unpack = hex => Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(2 * i, 2 * i + 2), 16) / 255);
const nice = (a, b) => { const raw = (b - a) / 3, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 5, 10].find(v => v * p >= raw) * p; const out = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) out.push(Number(v.toFixed(6))); return out; };

export function CheckpointLab() {
  const { data, error } = useSaved('digits-runs.json');
  const [method, setMethod] = useState('DDPO'), [chosen, setChosen] = useState({ DDPO: 0, backprop: 1, weighted: 1, DPO: 10 }), [at, setAt] = useState(2);
  if (!data) return <Waiting error={error} what="saved checkpoints" />;
  const setting = chosen[method], runs = data.runs.filter(r => r.method === method && r.setting === setting), rows = runs[0].rows, row = rows[at], start = rows[0];
  const last = rows[rows.length - 1].step;
  return <FlowLab id="da-checkpoints" label="When does a rising reward stop meaning better samples?">
    <Canvas label={`Three curves over training for ${method}, setting ${setting}: the reward model's average, the simulated person's average and coverage. At update ${row.step} they are ${num(row.reward, 2)}, ${num(row.judge, 2)} and ${num(row.coverage, 3)}. Eight generated images are shown.`} max={400} height={E => (E >= 330 ? 308 : 362)}>
      {E => { const x = 40, w = E - x - 10, px = s => x + s / last * w;
        const cell = E >= 330 ? 4.4 : 5.4, per = E >= 330 ? 8 : 4, tile = 8 * cell + 4, left = (E - per * tile + 4) / 2;
        return <g>
          {curves.map(([key, name, c, shape], k) => { const top = 18 + k * 78, h = 50, all = runs.flatMap(r => r.rows.map(q => q[key])).concat(data.real[key]);
            const lo = key === 'coverage' ? 0 : Math.min(...all), hi = key === 'coverage' ? 1 : Math.max(...all), py = v => top + h - (v - lo) / (hi - lo || 1) * h;
            return <g key={key}>
              <T x={x} y={top - 6} a="start" c={c}>{name}</T>
              {nice(lo, hi).map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[x, py(v)], [x + w, py(v)]]} /><T x={x - 7} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 2)}</T></g>)}
              <L plain c={ink.probe} sw={1.2} dash="5 4" p={[[x, py(data.real[key])], [x + w, py(data.real[key])]]} />
              {runs.slice(1).map(r => <L key={r.seed} plain c={c} sw={1} p={r.rows.map(q => [px(q.step), py(q[key])])} />)}
              <L plain c={c} sw={2.4} p={rows.map(q => [px(q.step), py(q[key])])} />
              <Mark x={px(row.step)} y={py(row[key])} c={c} shape={shape} size={4} />
            </g>; })}
          <T x={x} y={252} a="start" c={ink.muted}>0</T><T x={x + w} y={252} a="end" c={ink.muted}>{String(last)}</T><T x={x + w / 2} y={252} c={ink.muted}>updates</T>
          {row.images.map((im, i) => <Pixels key={i} x={left + (i % per) * tile} y={264 + Math.floor(i / per) * (tile + 2)} values={unpack(im)} cell={cell} c={ink.fake} />)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'run shown (other seeds thin)', c: ink.text, line: true }, { name: 'real held-out digits', c: ink.probe, line: true, dash: '5 4' }]} />
    <FlowControls>
      <FlowChoice label="Method" options={[['DDPO', 'DDPO'], ['backprop', 'backprop'], ['weighted', 'weighted'], ['DPO', 'DPO']]} value={method} onChange={setMethod} />
      <FlowChoice label={settingName[method]} options={settings[method]} value={setting} onChange={v => setChosen({ ...chosen, [method]: v })} />
      <FlowSlider name="Updates" value={at} min={0} max={rows.length - 1} step={1} onChange={setAt} format={i => String(rows[i].step)} />
    </FlowControls>
    <FlowReadout>Reward model <strong>{fixed(row.reward, 2)}</strong> (start {fixed(start.reward, 2)}); person <strong>{fixed(row.judge, 2)}</strong> (start {fixed(start.judge, 2)}), who prefers these images to the reference’s <strong>{num(100 * row.preferred, 1)}%</strong> of the time. Coverage <strong>{fixed(row.coverage, 3)}</strong>; the commonest digit fills {Math.max(...row.digits)} of 540 images; path KL {num(row.kl, row.kl < 10 ? 1 : 0)} nats.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7, comparison */

export function MethodLab() {
  const { data, error } = useSaved('two-bumps.json');
  const [at, setAt] = useState('4');
  if (!data) return <Waiting error={error} what="saved comparison" />;
  const model = data.models[Number(at)], best = tilted(model.price), { edges } = data, width = edges[1] - edges[0], total = 20000;
  const net = model.reward - model.price * model.kl, bestNet = best.reward - model.price * best.kl;
  const lo = edges[0], hi = edges[edges.length - 1], heights = model.counts.map(v => v / total / width), top = Math.max(3.4, ...heights);
  return <FlowLab id="da-methods" label="Which method lands on the target, and which one overshoots?">
    <Canvas label={`Histogram of 20,000 samples of ${model.name}, with the best answer at price ${num(model.price)} as a dashed curve. Mean reward ${num(model.reward)}, share left of zero ${num(model.left)}, path KL ${num(model.kl)}.`} max={360} height={196}>
      {E => { const px = v => 12 + (v - lo) / (hi - lo) * (E - 24), h = v => v / top * 136;
        return <g>
          {heights.map((v, i) => v > 0 && <R key={i} x={px(edges[i])} y={152 - h(v)} w={(E - 24) / heights.length} h={h(v)} r={0} c="none" sw={0} fill={ink.fake} o={0.75} />)}
          <L plain c={ink.probe} sw={1.8} dash="5 4" p={range(lo, hi, 450).map(v => [px(v), 152 - h(mixture(best, v))])} />
          <Axis y={152} px={px} marks={[-2, -1, 0, 1, 2]} label="generated number x" x={E / 2} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'tuned model', c: ink.fake, shape: 'square' }, { name: `best answer at price ${num(model.price)}`, c: ink.probe, line: true, dash: '5 4' }]} />
    <FlowControls><Pick label="Model" value={at} options={data.models.map((m, i) => [String(i), m.name])} onChange={setAt} /></FlowControls>
    <FlowReadout>Mean reward <strong>{fixed(model.reward, 3)}</strong> against {fixed(best.reward, 3)} for the best answer; <strong>{num(100 * model.left, 1)}%</strong> of the samples lie left of zero against {num(100 * best.weights[0], 1)}%. Path KL <strong>{model.kl > 1000 ? num(model.kl, 0) : num(model.kl, 2)}</strong> nats. Reward minus price × KL: <strong>{Math.abs(net) > 1000 ? num(net, 0) : fixed(net, 3)}</strong> along the path, against {fixed(bestNet, 3)} for the best answer, which is the best trade and not the highest reward.{model.outside ? ` ${model.outside} samples lie outside the drawn range.` : ''}</FlowReadout>
  </FlowLab>;
}
