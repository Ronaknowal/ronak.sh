import { useId, useState } from 'react';
import { candidateColors as colors, clippedReward, ordinalTrace, reportSamples, scores,
  simplexPoint, stickProbability } from '../../data/typed-decision-models.js';
import { Bars, Check, Controls, EvidenceState, Figure, fmt, Matrix, Pair, Plot, Range, sci,
  Select, SvgTable, useObservations, vector } from './TypedDecisionShared.jsx';
import { ProbabilityTriangle } from './TypedDecisionFoundations.jsx';

function ArrowHead({ x, y, angle = 90, color = '#ccc' }) {
  return <path d="M0 0L-9 -5L-9 5Z" fill={color} transform={`translate(${x} ${y}) rotate(${angle})`} />;
}

// Brier contour circle, drawn only where it lies inside the simplex triangle.
function contour([cx, cy], r) {
  const inside = (x, y) => y <= 294.8076 + 1e-9 && (y - 35) >= -1e-9 + (294.8076 - 35) * Math.abs(x - 185) / 150;
  let d = '', open = false;
  for (let k = 0; k <= 720; k++) {
    const t = 2 * Math.PI * k / 720, x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
    if (inside(x, y)) { d += `${open ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`; open = true; } else open = false;
  }
  return d;
}

export function DecisionProperScore() {
  const [a, setA] = useState(.2);
  const [share, setShare] = useState(.375);
  const id = useId().replaceAll(':', '');
  const truth = [.6, .3, .1];
  const q = stickProbability(a, share);
  const result = scores(truth, q);
  const center = simplexPoint(truth);
  const regretText = value => Math.abs(value) < 1e-12 ? 'numerically zero (roundoff below 10⁻¹²)' : fmt(value);
  return <Figure id="D13" caption="True population p stays fixed. White filled point = p; hollow point = report q. Circles are equal Brier regret contours, clipped to the feasible simplex; dashed displacement joins p to q.">
    <ProbabilityTriangle p={q} truth={truth} extra={<><defs><clipPath id={id}><path d="M35 294.8076L335 294.8076L185 35Z" /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{[.02, .08, .18, .32, .5].map(regret => <path key={regret} d={contour(center, 300 * Math.sqrt(regret / 2))} fill="none" stroke="#56525e" />)}</g></>} />
    <Controls reset={() => { setA(.2); setShare(.375); }}><Range label="Report mass on A" value={a} onChange={setA} /><Range label="B share of remaining report" value={share} step={.025} onChange={setShare} />
      <button type="button" onClick={() => { setA(.6); setShare(.75); }}>Report the true p</button></Controls>
    <Bars title="Report q" values={q} /><p>Population p = {vector(truth)}</p>
    <p>Brier regret ‖p − q‖² = {regretText(result.brierRegret)}.</p>
    <p>Log-score regret KL(p ∥ q) = {regretText(result.kl)} nats.</p>
  </Figure>;
}

const PX0 = 96, PX1 = 486;
function RewardPanels({ truth, q }) {
  const grid = Array.from({ length: 101 }, (_, i) => .001 + i * .998 / 100);
  const panels = [['log', 'expected log reward'], ['brier', 'expected negative Brier reward'], ['spherical', 'expected spherical reward']];
  const px = x => PX0 + (PX1 - PX0) * x;
  const current = scores([1 - truth, truth], [1 - q, q]);
  return <svg viewBox="0 0 520 476" className="typed-drawing typed-svg-19" style={{ maxWidth: 'min(34em, 600px)' }} role="img" aria-label="Three expected reward curves against the reported probability, each with its own vertical scale">
    {panels.map(([key, title], i) => {
      const top = 42 + i * 135, bottom = top + 92;
      const values = grid.map(x => [x, scores([1 - truth, truth], [1 - x, x])[key]]);
      const ys = values.map(v => v[1]);
      const lo = Math.min(...ys), hi = Math.max(...ys);
      const py = y => bottom - (bottom - top) * (y - lo) / (hi - lo || 1);
      return <g key={key}>
        <text x={PX0} y={top - 12} style={{ fill: colors[i] }}>{title}</text>
        <path d={`M${PX0} ${top}V${bottom}H${PX1}`} stroke="#9c9fa6" fill="none" />
        <path d={`M${PX0} ${top}H${PX1}`} stroke="#424650" />
        <text x={PX0 - 10} y={top + 6} textAnchor="end">{fmt(hi, 3)}</text>
        <text x={PX0 - 10} y={bottom + 6} textAnchor="end">{fmt(lo, 3)}</text>
        <path d={`M${px(truth)} ${top}V${bottom}`} stroke="#ddd" strokeDasharray="4 4" />
        <path d={values.map(([x, y], j) => `${j ? 'L' : 'M'}${px(x)} ${py(y)}`).join(' ')} stroke={colors[i]} strokeWidth="2.5" fill="none" />
        <circle cx={px(q)} cy={py(current[key])} r="6" fill="#fff" stroke="#17181c" strokeWidth="2" />
      </g>;
    })}
    {[0, .5, 1].map(t => <text key={t} x={px(t)} y="444" textAnchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}>{fmt(t)}</text>)}
    <text x={(PX0 + PX1) / 2} y="470" textAnchor="middle">reported probability of true</text>
  </svg>;
}

export function DecisionRewardCurves() {
  const [truth, setTruth] = useState(.7);
  const [q, setQ] = useState(.4);
  const result = scores([1 - truth, truth], [1 - q, q]);
  return <Figure id="D14" caption="Three rewards share the report coordinate, but each panel has its own vertical scale. Each expected reward is uniquely maximized at the true probability; heights across different scores are not comparable.">
    <RewardPanels truth={truth} q={q} />
    <div className="typed-key"><span>white dot = report q</span><span>dashed line = true p</span></div>
    <Controls reset={() => { setTruth(.7); setQ(.4); }}><Range label="True probability" value={truth} min={.1} max={.9} onChange={setTruth} /><Range label="Inspect reported probability" value={q} min={.01} max={.99} step={.01} onChange={setQ} /></Controls>
    <p>At report q = {fmt(q)}: log {fmt(result.log)}, negative Brier {fmt(result.brier)}, spherical {fmt(result.spherical)}. True p = {fmt(truth)}.</p>
  </Figure>;
}

export function DecisionRankedScore() {
  const [actual, setActual] = useState(1);
  const [swap, setSwap] = useState(false);
  const base = [.1, .2, .3, .4];
  const order = swap ? [0, 2, 1, 3] : [0, 1, 2, 3];
  const p = order.map(i => base[i]);
  const index = order.indexOf(actual);
  const result = ordinalTrace(p, index);
  return <Figure id="D15" caption="Each ordered boundary creates a binary event. Squares below have side length |forecast − observed| on a common unit scale, so their areas are the three RPS terms. Reordering middle meanings changes the distance being scored.">
    <Bars title="Mass in current category order" values={p} names={order.map(i => `level ${i}`)} colors={order.map(i => colors[i])} />
    <Controls reset={() => { setActual(1); setSwap(false); }}><Select label="Observed level" value={actual} options={[0, 1, 2, 3].map(i => [i, `level ${i}`])} onChange={x => setActual(Number(x))} /><Check label="Swap middle category meanings" checked={swap} onChange={setSwap} /></Controls>
    <Matrix label="Cumulative binary events at the three boundaries" values={[result.cumulative, result.observed, result.terms]} rowNames={['forecast F', 'observed 1[y ≤ k]', 'squared error']} colNames={['k0', 'k1', 'k2']} />
    <svg viewBox="0 0 420 150" className="typed-drawing typed-svg-17" style={{ maxWidth: 'min(26em, 480px)' }} role="img" aria-label={`Squared errors ${vector(result.terms)}`}>
      {result.terms.map((area, i) => <g key={i}><rect x={15 + i * 140} y="10" width="100" height="100" fill="none" stroke="#555" />
        <rect x={15 + i * 140} y={110 - 100 * Math.sqrt(area)} width={100 * Math.sqrt(area)} height={100 * Math.sqrt(area)} fill={colors[i]} opacity=".7" />
        <text x={65 + i * 140} y="138" textAnchor="middle">{fmt(area)}</text></g>)}
    </svg>
    <p>RPS = ({result.terms.map(x => fmt(x)).join(' + ')}) / 3 = {fmt(result.rps)}.</p>
  </Figure>;
}

export function DecisionReportPolicy() {
  const [sigma, setSigma] = useState(.3);
  const [selected, setSelected] = useState(0);
  const samples = reportSamples(sigma);
  const item = samples[selected];
  const project = x => [x[0] / Math.sqrt(2) - x[1] / Math.sqrt(2), (x[0] + x[1] - 2 * x[2]) / Math.sqrt(6)];
  const center = project([.4, -.1, -.3]);
  const px = x => 190 + x * 55;
  const py = y => 150 - y * 55;
  return <Figure id="D16" caption="Five fixed constructed centered-noise vectors trace the operation; they are not an empirical Gaussian sample cloud. The plane uses an orthonormal basis for sum(logits) = 0. Circles show radii σ and 2σ around θ, not probability bounds. Each noise vector produces a whole probability report; no class is sampled. In the matrix, coral cells are negative and blue cells nonnegative.">
    <svg viewBox="0 0 380 300" className="typed-drawing" style={{ maxWidth: 'min(24em, 440px)' }} role="img" aria-label="Noise perturbs centered logits before softmax">
      <path d="M20 150H365M190 10V268" stroke="#777" />
      {[1, 2].map(k => <circle key={k} cx={px(center[0])} cy={py(center[1])} r={sigma * k * 55} stroke="#666" fill="none" />)}
      {samples.map((s, i) => { const xy = project(s.logits); return <g key={i}><path d={`M${px(center[0])} ${py(center[1])}L${px(xy[0])} ${py(xy[1])}`} stroke={colors[i]} />
        <circle cx={px(xy[0])} cy={py(xy[1])} r={i === selected ? 6 : 3} fill={colors[i]} stroke={i === selected ? '#fff' : 'none'} /></g>; })}
      <circle cx={px(center[0])} cy={py(center[1])} r="4" fill="#fff" /><text x="20" y="292">coordinates along orthonormal e₁, e₂</text>
    </svg>
    <Controls reset={() => { setSigma(.3); setSelected(0); }}><Range label="Noise scale σ" value={sigma} min={.05} max={1} step={.05} onChange={setSigma} /><Select label="Noise vector" value={selected} options={samples.map((_, i) => [i, `vector ${i + 1}`])} onChange={x => setSelected(Number(x))} /></Controls>
    <p>Expected unclipped log + 0.5 spherical reward = {fmt(item.reward)}.</p>
    <Matrix label="Selected vector from logits to report-policy score" values={[item.noise, item.logits, item.p, item.score]} rowNames={['centered ε', 'θ + σε', 'softmax', 'ε / σ']} colNames={['A', 'B', 'C']} signed legend={false} />
    <ProbabilityTriangle p={item.p} />
  </Figure>;
}

const estimatorNames = { independent: 'independent', leave_one_out: 'leave-one-out', self_mean: 'self mean', self_mean_std: 'self mean ÷ SD', pathwise: 'pathwise' };
export function DecisionEstimatorEvidence() {
  const state = useObservations();
  const [g, setG] = useState(2);
  const [method, setMethod] = useState('leave_one_out');
  const [coordinate, setCoordinate] = useState(0);
  const [constant, setConstant] = useState(false);
  if (!state.data) return <Figure id="D17" caption="Saved finite report-policy experiment"><EvidenceState state={state} /></Figure>;
  const data = state.data.policy;
  const group = data.groups.find(x => x.group_size === g);
  const names = Object.keys(group.estimators);
  const actualMethod = names.includes(method) ? method : names[0];
  const values = group.first_twelve_group_estimates[actualMethod].map((row, i) => [i + 1, row[coordinate]]);
  const reference = data.reference_smoothed_gradient.mean[coordinate];
  const label = name => estimatorNames[name] || name.replaceAll('_', ' ');
  return <Figure id="D17" caption="Actual finite study: 4,096 computed group estimates, aggregate summaries and the first twelve stored; 131,072 independent pathwise-reference vectors. The constant-reward switch is a separate constructed leave-one-out null case, not another run of the study.">
    {constant ? <Plot series={[{ name: 'constant reward: leave-one-out = 0', values: values.map(([x]) => [x, 0]), color: colors[4] }]} points xLabel="constructed group index" yLabel="Leave-one-out gradient coordinate" xDomain={[1, 12]} yDomain={[-1, 1]} />
      : <Plot series={[{ name: `${label(actualMethod)}, first 12`, values }]} points xLabel="stored group estimate index" yLabel={`Gradient coordinate ${coordinate}`} xDomain={[1, 12]}
        yDomain={[Math.min(...values.map(x => x[1]), reference) - .1, Math.max(...values.map(x => x[1]), reference) + .1]}
        reference={[[1, reference], [12, reference]]} />}
    <Controls><Check label="Constant-reward null case" checked={constant} onChange={setConstant} />
      <Select label="Estimator" disabled={constant} value={actualMethod} options={names.map(x => [x, label(x)])} onChange={setMethod} />
      <Select label="Gradient coordinate" disabled={constant} value={coordinate} options={[0, 1, 2].map(x => [x, String(x)])} onChange={x => setCoordinate(Number(x))} /></Controls>
    {constant ? <p>Every reward equals its leave-one-out baseline, so every score multiplier is exactly zero. The study controls are inactive for this constructed null case.</p>
      : <p>Dashed smoothed reference = {fmt(reference, 6)}; deterministic unsmoothed gradient = {fmt(data.deterministic_gradient[coordinate], 6)}.</p>}
    <Controls reset={() => { setG(2); setMethod('leave_one_out'); setCoordinate(0); setConstant(false); }}><Select label="Group size" disabled={constant} value={g} options={[2, 4, 8, 16].map(x => [x, `G = ${x}`])} onChange={x => setG(Number(x))} /></Controls>
    <SvgTable caption={`All computed estimates for G = ${g}, coordinate ${coordinate} (${group.estimators[names[0]].replicates.toLocaleString('en-US')} replicates each)`}
      header={[['estimator', 6], ['mean', 236, 'end'], ['SD', 294, 'end'], ['SE', 354, 'end']]}
      rows={names.map(name => { const row = group.estimators[name]; return { lines: [[[label(name), 6], [fmt(row.mean[coordinate], 4), 236, 'end'], [fmt(row.standard_deviation[coordinate], 4), 294, 'end'], [fmt(row.standard_error[coordinate], 4), 354, 'end']]] }; })} />
    <p className="typed-hash">Noise identity for G = {g}: {group.noise_sha256}</p>
  </Figure>;
}

export function DecisionRecipeGraph() {
  const box = (y, h = 36) => <rect x="185" y={y} width="230" height={h} fill="#21232a" stroke="#6b6f7a" />;
  const down = (y1, y2, x = 300) => <g><path d={`M${x} ${y1}V${y2 - 7}`} stroke="#ccc" /><ArrowHead x={x} y={y2} /></g>;
  return <Figure id="D18" caption="Pinned training-notebook graph: the policy samples a probability report; the reward path is detached for the likelihood-ratio term. The purple live-θ branch differentiates the report density log πθ(u) at the detached sample. Direct soft cross-entropy keeps its own gradient. This is the source recipe, with no PPO ratio or PPO clipping operation.">
    <svg viewBox="0 0 440 650" className="typed-drawing typed-svg-17" style={{ maxWidth: 'min(28em, 520px)' }} role="img" aria-label="Logits branch into direct cross entropy and a detached Gaussian report policy; both return gradients">
      <rect x="125" y="16" width="190" height="38" fill="#25212c" stroke={colors[2]} /><text x="220" y="41" textAnchor="middle">trainable logits θ</text>
      <path d="M315 35H430V428H422" stroke={colors[2]} fill="none" strokeWidth="2" /><ArrowHead x={416} y={428} angle={180} color={colors[2]} />
      <text x="372" y="24" textAnchor="middle" style={{ fill: colors[2] }}>live θ</text>
      <rect x="20" y="70" width="90" height="32" fill="#21232a" stroke="#6b6f7a" /><text x="65" y="92" textAnchor="middle">target t</text>
      <path d="M65 102V117" stroke="#ccc" /><ArrowHead x={65} y={124} />
      <path d="M150 54L134 117" stroke="#ccc" /><ArrowHead x={132} y={124} angle={104} />
      <rect x="20" y="124" width="150" height="36" fill="#21232a" stroke="#6b6f7a" /><text x="95" y="148" textAnchor="middle">direct soft CE</text>
      <text x="95" y="184" textAnchor="middle">coefficient 1</text>
      <path d="M95 194V575H189" stroke="#ccc" fill="none" /><ArrowHead x={196} y={575} angle={0} />
      <path d="M290 54L299 85" stroke="#ccc" /><ArrowHead x={300} y={92} angle={74} />
      {box(92)}<text x="300" y="116" textAnchor="middle">detach θ for sampling</text>
      {down(128, 152)}
      {box(152)}<text x="300" y="176" textAnchor="middle">u = θ.detach + σε</text>
      {down(188, 212)}
      {box(212)}<text x="300" y="236" textAnchor="middle">q = softmax(u)</text>
      {down(248, 272)}
      {box(272)}<text x="300" y="296" textAnchor="middle">detached reward R(q, t)</text>
      {down(308, 332)}
      {box(332, 54)}<text x="300" y="355" textAnchor="middle">group self-baseline</text><text x="300" y="377" textAnchor="middle">÷ random SD</text>
      {down(386, 410)}
      {box(410)}<text x="300" y="434" textAnchor="middle">− A.detach × log πθ(u)</text>
      <path d="M300 446V575H251" stroke="#ccc" fill="none" /><ArrowHead x={244} y={575} angle={180} />
      <circle cx="220" cy="575" r="24" fill="#17181c" stroke="#ddd" /><text x="220" y="582" textAnchor="middle">+</text>
      <path d="M220 599V609" stroke="#ccc" /><ArrowHead x={220} y={616} />
      <text x="220" y="640" textAnchor="middle">backpropagate both branches</text>
    </svg>
    <p>Choice reward: clipped log floor −9.21 + 0.75 spherical in the notebook. Function default: 0.5. Ordered CDF discrepancy coefficient: 1.</p>
  </Figure>;
}

export function DecisionRareEvent() {
  const [weight, setWeight] = useState(.75);
  const [rare, setRare] = useState(.5);
  const truth = [1 - 1e-6, 1e-6];
  const base = clippedReward(truth, truth, weight);
  const values = Array.from({ length: 101 }, (_, i) => .01 + 1.99 * i / 100);
  const clipped = values.map(x => [x, (clippedReward(truth, [1 - x * 1e-6, x * 1e-6], weight) - base) * 1e6]);
  const unclipped = values.map(x => [x, -scores(truth, [1 - x * 1e-6, x * 1e-6]).kl * 1e6]);
  const ys = [...clipped, ...unclipped].map(x => x[1]);
  const report = [1 - rare * 1e-6, rare * 1e-6];
  return <Figure id="D19" caption="Double-precision constructed rare-event example. Horizontal units are millionths of probability; vertical units are millionths of expected reward. The clipped recipe can prefer underreporting to truth, while ordinary log reward cannot.">
    <Plot series={[{ name: `clipped log + ${weight} spherical`, values: clipped }, { name: 'ordinary log reward', values: unclipped }]} xLabel="reported rare mass × 10⁶" yLabel="Reward(q) − reward(truth), × 10⁶" xDomain={[0, 2]} yDomain={[Math.min(...ys) - .1, Math.max(...ys) + .1]} vertical={1} />
    <Controls reset={() => { setWeight(.75); setRare(.5); }}><Range label="Reported rare mass, millionths" value={rare} min={.01} max={2} step={.01} onChange={setRare} /><Select label="Spherical coefficient" value={weight} options={[[.5, '0.5 (default)'], [.75, '0.75 (notebook)']]} onChange={x => setWeight(Number(x))} /></Controls>
    <p>True rare mass = 0.000001; report = {fmt(report[1], 8)}. Clipped reward change = {sci(clippedReward(truth, report, weight) - base, 6)}; ordinary log change = {sci(-scores(truth, report).kl, 6)}.</p>
  </Figure>;
}
