import {
  betaPosteriorState, betaRegionState, betaDensity, betaTail, betaQuantile,
  betaPriors, logBeta, batchPredictionState, freshEvidenceState, exposureState,
  categoryState, knownNormalState, normalDensity, normalInverseGammaState,
  sleepInferenceState, sleepPairs, summarize, mergeSummaries, gridValues,
  studentLocationDensity, inverseGammaDensity, wordsState, allWords,
  sequencePatterns, modelEvidenceState, lossState, reporterGridState,
  reporterComponents, reporterDensity, gammaDensity,
} from '../../data/bayesian-inference-flow-models.js';
import { Figure, Compare, Scene, Label, Arrow, Ledger, Table, Plot, ProbabilityBars, TokenRows, Word, Simplex, filledCurve, number } from './BayesianInferenceDrawings.jsx';
export {
  ExposureTimelineFigure, GammaKernelFigure, RateUnitFigure, CountMixtureFigure,
  CategorySimplexFigure, CategoryDependenceFigure, DeclaredCategoryFigure,
  NormalQuadraticFigure, PrecisionWeightFigure, NoiseFloorFigure,
  NormalVarianceForkFigure, CompleteSquareFigure,
  StudentMixFigure, StudentScaleFigure, SummaryMergeFigure,
  SleepPairsFigure, SleepSummaryFigure, SleepPredictionFigure,
} from './BayesianInferenceContinuousFigures.jsx';
export {
  OrderedRunsFigure, PredictiveWordsFigure, ConditionalRunsFigure,
  EvidenceIntegralFigure, ModelIndicatorFigure, LossBranchesFigure,
  ReporterTreeFigure, GridCellFigure, ReporterMixtureFigure,
} from './BayesianInferencePredictiveFigures.jsx';

export function BetaDrawing({ state = betaPosteriorState(), region = 'interval', prior = true, compact = false, before = null, marks = [] }) {
  const density = x => betaDensity(x, state.a, state.b);
  const low = region === 'threshold' ? state.threshold : state.low;
  const high = region === 'threshold' ? 1 : state.high;
  const lines = [{ points: state.curve }];
  const legend = [{ text: `posterior Beta(${number(state.a)},${number(state.b)})` }];
  if (prior && state.priorCurve) { lines.unshift({ points: state.priorCurve, tone: 'prior', dashed: true }); legend.push({ text: `prior Beta(${state.prior.a},${state.prior.b}), dashed`, tone: 'prior' }); }
  if (before) { lines.unshift({ points: gridValues(x => betaDensity(x, before[0], before[1]), 0, 1), tone: 'prior', dashed: true }); legend.push({ text: `before: Beta(${before[0]},${before[1]}), dashed`, tone: 'prior' }); }
  const ymax = Math.ceil(1.1 * Math.max(...lines.flatMap(line => line.points.map(p => p[1]))));
  // Point marks (mean, mode) are named in a row just above the plot frame, clear of curves, fills and
  // the moving interval markers; a dotted line carries each mark down to the axis. markRow is the plot
  // height in drawing units (Plot: top 40 + 22 per legend row, bottom 222).
  const headroom = marks.length ? 16 : 0, markRow = 222 - (40 + 22 * legend.length + headroom);
  const plot = <Plot label={`Beta(${state.a},${state.b}) posterior${prior && state.priorCurve ? ' and dashed prior' : ''}`} yRange={[0, ymax]} lines={lines} legend={legend} headroom={headroom} regions={[filledCurve(density, low, high)]} markers={region === 'threshold' ? [{ x: state.threshold }, { x: state.low, tone: 'prior' }, { x: state.high, tone: 'prior' }] : [{ x: low }, { x: high }]} notes={marks.map(mark => ({ x: mark.x + (mark.anchor === 'end' ? -.012 : .012), y: ymax * (markRow + 6) / markRow, anchor: mark.anchor ?? 'start', text: mark.text, tone: 'neutral' }))}>{({ X, Y }) => marks.map(mark => <g key={mark.text}><line className="bf-reference neutral" x1={X(mark.x)} x2={X(mark.x)} y1={Y(ymax)} y2={Y(0)} /><line className="bf-axis" x1={X(mark.x)} x2={X(mark.x)} y1={Y(0)} y2={Y(0) - 14} /></g>)}</Plot>;
  if (compact) return plot;
  return <>{plot}<p>The two curves share the labelled vertical range 0–{ymax}; this range is recomputed when the shapes change. The fill is {region === 'threshold' ? `P(θ>${number(state.threshold)})` : `${number(100 * state.level)}% equal-tailed probability`}, not density height.</p><Ledger rows={[[`central ${number(100 * state.level)}% endpoints`, `[${number(state.low)}, ${number(state.high)}]`], [`P(θ>${number(state.threshold)})`, number(state.above)]]} /></>;
}
export function VisitorModelFigure() {
  return <Figure id="visitor-model" caption="One shared parameter conditionally generates ten separately identified synthetic outcomes. The future visitor remains unobserved; the arrows specify the model rather than a causal conclusion."><Scene label="One theta node feeding ten observed visitors and one future visitor" height={300}><circle cx="180" cy="38" r="24" className="bf-simplex" /><Label x="180" y="43">θ</Label>{Array.from({ length: 10 }, (_, i) => <g key={i}><Arrow a={[180, 64]} b={[25 + 34 * i, 126]} tone={i < 8 ? 'posterior' : 'prior'} />{i < 8 ? <circle cx={25 + 34 * i} cy="145" r="13" className="bf-outcome success" /> : <path d={`M${25 + 34 * i},132L${38 + 34 * i},156H${12 + 34 * i}Z`} className="bf-outcome failure" />}<Label x={25 + 34 * i} y="150">{i < 8 ? 'S' : 'F'}</Label><Label x={25 + 34 * i} y="182">{i + 1}</Label></g>)}<Arrow a={[180, 65]} b={[180, 229]} dashed /><circle cx="180" cy="249" r="17" className="bf-simplex" /><Label x="180" y="254">?</Label><Label x="180" y="291">Future visitor 11</Label></Scene></Figure>;
}
export function LikelihoodSliceFigure() {
  const likelihood = x => x ** 8 * (1 - x) ** 2;
  return <Figure id="likelihood-slice" caption="The same ordered word is held fixed while the parameter changes. The two marked heights are data probabilities at their stated θ, not probabilities assigned to those parameter points."><Word label="D fixed" values={sequencePatterns[0].values} /><Plot label="Fixed-data likelihood slice" yRange={[0, .008]} yLabel="P(this ordered word | θ)" lines={[{ points: gridValues(likelihood, 0, 1), tone: 'neutral' }]} markers={[.5, .8].map(x => ({ x, y: likelihood(x), line: 'below' }))} notes={[{ x: .03, y: .0022, anchor: 'start', text: `L(.5) = ${number(likelihood(.5), 6)}` }, { x: .77, y: .0074, anchor: 'end', text: `L(.8) = ${number(likelihood(.8), 6)}` }]} /></Figure>;
}
export function NormalizationFigure() {
  const likelihood = x => x ** 8 * (1 - x) ** 2, prior = x => 6 * x * (1 - x), joint = x => prior(x) * likelihood(x), posterior = x => betaDensity(x, 10, 4);
  return <Figure id="normalization" caption="All panels use the same horizontal θ coordinate. The first density has unit area, the likelihood need not, and the product's area is evidence. Dividing every product height by that area produces the normalized posterior."><Compare><Plot label="1. Prior" yRange={[0, 1.6]} lines={[{ points: gridValues(prior, 0, 1), tone: 'prior', dashed: true }]} legend={[{ text: 'prior Beta(2,2) = 6θ(1−θ)', tone: 'prior' }]} markers={[{ x: .7, y: prior(.7) }]} /><Plot label="2. Likelihood of the fixed word" yRange={[0, .008]} yLabel="word probability at θ" lines={[{ points: gridValues(likelihood, 0, 1), tone: 'neutral' }]} legend={[{ text: 'likelihood θ⁸(1−θ)²', tone: 'neutral' }]} markers={[{ x: .7, y: likelihood(.7) }]} /><Plot label="3. Pointwise product; its area is Z" yRange={[0, .008]} yLabel="prior × likelihood" lines={[{ points: gridValues(joint, 0, 1), tone: 'neutral' }]} legend={[{ text: 'product 6θ⁹(1−θ)³', tone: 'neutral' }]} regions={[filledCurve(joint, 0, 1, 'neutral')]} markers={[{ x: .7, y: joint(.7) }]} /><Plot label="4. Product divided by Z" yRange={[0, 4]} lines={[{ points: gridValues(posterior, 0, 1) }]} legend={[{ text: 'posterior Beta(10,4)' }]} regions={[filledCurve(posterior, 0, 1)]} markers={[{ x: .7, y: posterior(.7) }]} /></Compare><Ledger rows={[[`Prior at θ=.7`, number(prior(.7))], ['Likelihood at θ=.7', number(likelihood(.7), 8)], ['Product at θ=.7', number(joint(.7), 8)], ['Z: full product area', '3/1430'], ['Product / Z at θ=.7', number(posterior(.7))], ['Posterior full area', '1']]} /></Figure>;
}
export function PowerDrawing({ prior = { a: 2, b: 2 }, successes = 8, failures = 2 }) {
  const maximum = Math.max(prior.a - 1 + successes, prior.b - 1 + failures, 1);
  const scale = 240 / maximum;
  return <Scene label="Prior powers plus outcome powers; shape equals exponent plus one" height={220}>{[[prior.a - 1, successes, 'θ exponent', 'posterior'], [prior.b - 1, failures, '(1−θ) exponent', 'prior']].map(([before, added, label, tone], i) => <g key={label}><Label x="25" y={30 + 95 * i} anchor="start">{label}: {before} + {added} = {before + added}</Label><rect x="25" y={43 + i * 95} width={before * scale} height="23" className="bf-bar neutral" /><rect x={25 + before * scale} y={43 + i * 95} width={added * scale} height="23" className={`bf-bar ${tone}`} /><Label x="25" y={88 + 95 * i} anchor="start">shape {before + added + 1} = exponent + 1</Label></g>)}</Scene>;
}
export function BetaPowerFigure() {
  return <Figure id="beta-powers" caption="The neutral segments are prior exponents; the outcome segments add eight success and two failure powers. Exponent 9 means shape 10, and exponent 3 means shape 4."><TokenRows successes={8} failures={2} /><PowerDrawing /></Figure>;
}
export function BetaShapeFigure() {
  const u = x => 1 / (Math.PI * Math.sqrt(x * (1 - x)));
  return <Figure id="beta-shapes" caption="Same θ axis: flat Beta(1,1) in pale neutral, interior-peaked Beta(2,2) in cyan dashed, and proper U-shaped Beta(½,½) in amber. The U-shaped trace shows only its finite interior. Dashed endpoint arrows indicate divergent limits; no clipped probability area is claimed."><Plot label="Three proper Beta shapes" yRange={[0, 5]} lines={[{ points: gridValues(() => 1, 0, 1), tone: 'neutral' }, { points: gridValues(x => betaDensity(x, 2, 2), 0, 1), tone: 'prior', dashed: true }, { points: gridValues(u, .005, .995) }]} legend={[{ text: 'Beta(2,2), dashed', tone: 'prior' }, { text: 'Beta(1,1), flat', tone: 'neutral' }, { text: 'Beta(½,½)', tone: 'posterior' }]} notes={[{ x: .06, y: 4.1, anchor: 'start', text: '→ ∞ at both ends', tone: 'posterior' }]}>{({ X, Y }) => <><Arrow a={[X(.005), Y(u(.005))]} b={[X(.005), Y(5)]} /><Arrow a={[X(.995), Y(u(.995))]} b={[X(.995), Y(5)]} /></>}</Plot></Figure>;
}
export function CredibleAreaFigure() {
  const state = betaRegionState(), density = x => betaDensity(x, 10, 4);
  return <Figure id="credible-area" caption="Equal-tail endpoints come from cumulative area. Both tails contain .025, while the interval contains .95; the endpoint heights are not those probabilities."><Compare><Plot label="Two tails and central posterior region" yRange={[0, 4]} lines={[{ points: state.curve }]} regions={[filledCurve(density, 0, state.low, 'neutral'), filledCurve(density, state.low, state.high), filledCurve(density, state.high, 1, 'neutral')]} markers={[{ x: state.low }, { x: state.high }]} notes={[{ x: .3, y: .35, anchor: 'middle', text: '.025', tone: 'neutral' }, { x: .69, y: 1.2, anchor: 'middle', text: '.95' }, { x: .92, y: 1.05, anchor: 'start', text: '.025', tone: 'neutral' }]} /><Plot label="Cumulative posterior area F(θ)" yRange={[0, 1]} yLabel="F(θ): probability" lines={[{ points: gridValues(x => betaTail(x, 10, 4), 0, 1) }]} markers={[{ x: state.low, y: .025 }, { x: state.high, y: .975 }]} notes={[{ x: .03, y: .07, text: 'F = .025' }, { x: .03, y: .9, text: 'F = .975' }]}>{({ X, Y }) => <><path className="bf-reference" d={`M62,${Y(.025)}H${X(state.low)}V222M62,${Y(.975)}H${X(state.high)}V222`} /></>}</Plot></Compare><Ledger rows={[[`Lower quantile F=.025`, number(state.low)], ['Upper quantile F=.975', number(state.high)], ['Outside probability', '.025 + .025'], ['Inside probability', '.95']]} /></Figure>;
}
export function SharedFutureFigure() {
  return <Figure id="shared-future" caption="Left: both future outcomes have the same latent parent θ. Right: each outcome has its own newly drawn independent rate. Conditional independence in the left model does not make its marginal outcomes independent."><Scene label="Left, one shared theta for two future trials; right, an independent new theta for each trial" height={200}><line className="bf-grid" x1="180" x2="180" y1="10" y2="190" /><circle cx="90" cy="38" r="22" className="bf-simplex" /><Label x="90" y="43">θ</Label><Arrow a={[80, 60]} b={[45, 118]} /><Arrow a={[100, 60]} b={[135, 118]} />{[[230, 'θ₁'], [310, 'θ₂']].map(([x, name]) => <g key={name}><circle cx={x} cy="38" r="22" className="bf-simplex" /><Label x={x} y="43">{name}</Label><Arrow a={[x, 60]} b={[x, 116]} /></g>)}{[[40, 'Y₁'], [140, 'Y₂'], [230, 'Y₁'], [310, 'Y₂']].map(([x, name]) => <g key={x}><circle cx={x} cy="138" r="19" className="bf-simplex" /><Label x={x} y="143">{name}</Label></g>)}<Label x="90" y="186">one shared rate</Label><Label x="270" y="186">independent rates</Label></Scene></Figure>;
}
export function FutureJointFigure() {
  return <Figure id="future-joint" caption="The complete shared-rate table sums to one and keeps success marginal 5/7. Its SS cell 11/21 exceeds the product 25/49 of the marginals, so P(second S | first S) = 11/15 and the covariance is 2/147: integrating a shared parent creates positive dependence."><Compare><Table label="Shared Beta(10,4) joint" headers={['Y₁ / Y₂', 'S', 'F']} rows={[[`S`, '11/21', '4/21'], ['F', '4/21', '2/21']]} /><Table label="Independent same-mean comparison" headers={['Y₁ / Y₂', 'S', 'F']} rows={[[`S`, '25/49', '10/49'], ['F', '10/49', '4/49']]} /></Compare></Figure>;
}
export function BatchDrawing({ state = batchPredictionState(), compact = false }) {
  const bars = <ProbabilityBars label="Integrated versus same-mean plug-in future counts" rows={state.points} series={[['integrated', 'posterior'], ['plugin', 'prior']]} names={['integrated, shared θ', 'plug-in Binomial']} selected={row => row.k >= state.threshold} xLabel="future success count K" />;
  if (compact) return bars;
  return <>{bars}<Ledger rows={[[`Future size / inclusive cutoff`, `${state.m} / ${state.threshold}`], ['Common mean count', number(state.mean)], ['Integrated / plug-in variance', `${number(state.variance)} / ${number(state.pluginVariance)}`], ['P(K ≥ cutoff), integrated / plug-in', `${number(state.integratedTail)} / ${number(state.pluginTail)}`]]} /></>;
}
export function BatchVarianceFigure() {
  const state = batchPredictionState(), total = state.variance, within = 10 * (5 / 7 - 11 / 21), between = 100 * 2 / 147;
  return <Figure id="batch-variance" caption="A shared θ mixes conditional count distributions. The decomposition below is within-θ noise plus between-θ uncertainty: E Var(K|θ)=40/21 and Var E(K|θ)=200/147. Their sum 160/49 differs from plug-in variance 100/49."><Scene label="Posterior parameter feeds a conditional ten-visitor count, then integrated count masses" height={150}><circle cx="55" cy="52" r="24" className="bf-simplex" /><Label x="55" y="57">θ</Label><Arrow a={[81, 52]} b={[173, 52]} /><Label x="124" y="30">shared rate</Label><circle cx="198" cy="52" r="24" className="bf-simplex" /><Label x="198" y="57">K</Label><Arrow a={[224, 52]} b={[318, 52]} /><Label x="25" y="110" anchor="start">θ ~ Beta(10,4)</Label><Label x="25" y="140" anchor="start">K | θ ~ Binomial(10,θ)</Label></Scene><Scene label="Actual within and between conditional variance contributions" height={125}><rect x="25" y="25" width={310 * within / total} height="28" className="bf-bar neutral" /><rect x={25 + 310 * within / total} y="25" width={310 * between / total} height="28" className="bf-bar posterior" /><Label x="25" y="83" anchor="start" tone="note neutral">within-θ noise: {number(within)} counts²</Label><Label x="25" y="114" anchor="start" tone="note posterior">between θ: {number(between)} counts²</Label></Scene></Figure>;
}
export function MeanWeightFigure() {
  return <Figure id="mean-weights" caption="Four units of prior mean weight plus ten observed outcomes compose the posterior mean. Kernel exponents 1,1 are a different pair of quantities; the prior is not four historical visitors."><Scene label="Prior and observed mean locations and distinct weighted segments" height={245}><line x1="30" x2="330" y1="50" y2="50" className="bf-axis" /><circle cx="180" cy="50" r="5" className="bf-point prior" /><circle cx="270" cy="50" r="5" className="bf-point neutral" /><circle cx={30 + 300 * 5 / 7} cy="50" r="6" className="bf-point posterior" /><Label x="180" y="26">prior .5</Label><Label x="298" y="84">data .8</Label><path className="bf-reference" d={`M${30 + 300 * 5 / 7},50V110H150`} /><Label x="144" y="115" anchor="end">posterior 5/7</Label><rect x="30" y="145" width={300 * 4 / 14} height="25" className="bf-bar prior" /><rect x={30 + 300 * 4 / 14} y="145" width={300 * 10 / 14} height="25" className="bf-bar neutral" /><Label x="30" y="198" anchor="start">mean weights: 4 + 10 = 14</Label><Label x="30" y="231" anchor="start">prior kernel exponents: 1, 1</Label></Scene></Figure>;
}
export function FreshDrawing({ state = freshEvidenceState() }) {
  return <><TokenRows successes={8} failures={2} label="D1, fixed original rows" /><TokenRows successes={state.freshSuccesses} failures={state.freshFailures} label="D2, genuinely fresh rows" /><Scene label="Sequential and pooled unique-row updates agree; duplicate D1 is crossed out" height={220}><Label x="20" y="25" anchor="start">start (2,2) → D1 → (10,4)</Label><Arrow a={[65, 55]} b={[280, 55]} /><Label x="20" y="90" anchor="start">then D2 → ({state.a},{state.b})</Label><Label x="20" y="130" anchor="start">pool D1 ∪ D2 → ({state.pooled.join(',')})</Label><Label x="20" y="178" anchor="start">duplicate D1 → (18,6)</Label><path className="bf-reference" d="M15,158L320,190M15,190L320,158" /></Scene><Ledger rows={[[`Unique posterior mean`, number(state.mean)], ['Actual fresh row count', state.freshSuccesses + state.freshFailures]]} /></>;
}
export function FreshFactorFigure() {
  return <Figure id="fresh-factors" caption="D1 and D2 are disjoint dataset identities. Sequential factors and their pooled unique counts agree. The crossed route deliberately repeats D1 and is not new evidence."><FreshDrawing /></Figure>;
}
export function SurprisingVarianceFigure() {
  const prior = x => betaDensity(x, 100, 1), posterior = x => betaDensity(x, 100, 2);
  return <Figure id="surprising-variance" caption="One failure moves uncertainty away from the boundary. Both distributions share the fixed zoom. Their displayed variances show that this realized update widens the posterior."><Plot label="Beta(100,1) versus Beta(100,2), fixed endpoint zoom" xRange={[.9, 1]} yRange={[0, 105]} lines={[{ points: gridValues(prior, .9, 1), tone: 'prior', dashed: true }, { points: gridValues(posterior, .9, 1) }]} legend={[{ text: 'before: Beta(100,1), dashed', tone: 'prior' }, { text: 'after one failure: Beta(100,2)' }]} /><Ledger rows={[[`Prior variance`, number(100 / (101 ** 2 * 102), 9)], ['Posterior variance', number(200 / (102 ** 2 * 103), 9)]]} /></Figure>;
}
export function ExcludedSupportFigure() {
  const candidates = [.2, .5, .7], weights = [.2, .5, .3], joint = candidates.map((x, i) => weights[i] * x ** 8 * (1 - x) ** 2), z = joint.reduce((s, x) => s + x, 0);
  return <Figure id="excluded-support" caption="A different discrete model has three existing parameter atoms and none at .8. Multiplying its masses by a positive likelihood reweights those atoms; it creates no new atom."><Compare>{[['Prior atom masses', weights], ['Posterior atom masses', joint.map(x => x / z)]].map(([label, masses]) => <Plot key={label} label={label} yRange={[0, 1]} yLabel="discrete atom mass" lines={[]} markers={candidates.map((x, i) => ({ x, y: masses[i], line: false }))} notes={[...candidates.map((x, i) => ({ x, y: masses[i] + .05, anchor: 'middle', text: number(masses[i], 3) })), { x: .73, y: .1, anchor: 'start', text: 'no atom', tone: 'neutral' }]}>{({ X, Y }) => <>{candidates.map((x, i) => <line key={x} x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(masses[i])} className="bf-arrow posterior" />)}<path d={`M${X(.8) - 7},${Y(0) - 7}L${X(.8) + 7},${Y(0) + 7}M${X(.8) - 7},${Y(0) + 7}L${X(.8) + 7},${Y(0) - 7}`} className="bf-reference" /></>}</Plot>)}</Compare></Figure>;
}
const binomialMass = (k, n, p) => { let c = 1; for (let i = 1; i <= k; i += 1) c *= (n - i + 1) / i; return c * p ** k * (1 - p) ** (n - k); };
export const coverageRows = (theta = .75) => Array.from({ length: 11 }, (_, s) => {
  const low = betaQuantile(.025, 2 + s, 12 - s), high = betaQuantile(.975, 2 + s, 12 - s);
  return { s, low, high, mass: binomialMass(s, 10, theta), covers: low <= theta && theta <= high };
});
export function CredibleCoverageFigure() {
  const state = betaRegionState(), density = x => betaDensity(x, 10, 4), theta = .75, rows = coverageRows(theta);
  const coverage = rows.filter(row => row.covers).reduce((sum, row) => sum + row.mass, 0);
  const X = x => 52 + 236 * x, Yrow = s => 302 - 22 * s;
  const mass = p => p < .001 ? '<.001' : p.toFixed(3).replace(/^0/, '');
  return <Figure id="credible-coverage" caption={`Left: the data D are fixed and θ is uncertain; the shaded band holds .95 of posterior probability. Right: θ is held at the hypothetical value .75 and the data are what vary. Each row is one possible ten-visitor dataset with s successes, its Beta(2+s, 12−s) equal-tailed 95% interval and the probability of that dataset at θ = .75. Amber rows contain .75; cyan dashed rows miss it. The covering rows carry probability ${number(coverage).replace(/^0/, '')}, so this credible procedure covers θ = .75 in about ${Math.round(100 * coverage)}% of repeats, not exactly 95%.`}><Compare>
    <Plot label="Credible probability: D fixed, θ uncertain" yRange={[0, 4]} lines={[{ points: state.curve }]} regions={[filledCurve(density, state.low, state.high)]} markers={[{ x: state.low }, { x: state.high }]} legend={[{ text: 'P(θ ∈ [.462, .909] | D) = .95' }]} />
    <div><p className="bf-group-label">Coverage: θ fixed at .75, data vary</p><Scene label={`Coverage at fixed theta .75: eleven possible datasets and their 95 percent intervals; covering probability ${number(coverage)}`} height={350}>
      <Label x={4} y={16} anchor="start" tone="axis-name">dataset s</Label><Label x={356} y={16} anchor="end" tone="axis-name">P(s | θ=.75)</Label>
      <line className="bf-reference" x1={X(theta)} x2={X(theta)} y1="50" y2="318" /><Label x={X(theta)} y="42">θ = .75</Label>
      {rows.map(row => <g key={row.s}><Label x={4} y={Yrow(row.s) + 5} anchor="start">s={row.s}</Label><line className={`bf-arrow ${row.covers ? 'posterior' : 'prior dashed'}`} x1={X(row.low)} x2={X(row.high)} y1={Yrow(row.s)} y2={Yrow(row.s)} style={{ strokeWidth: 3 }} /><Label x={356} y={Yrow(row.s) + 5} anchor="end" tone={`note ${row.covers ? 'posterior' : 'prior'}`}>{mass(row.mass)}</Label></g>)}
      <line className="bf-axis" x1={X(0)} x2={X(1)} y1="322" y2="322" />{[0, .5, 1].map(x => <Label key={x} x={X(x)} y="340">{x}</Label>)}
    </Scene></div>
  </Compare></Figure>;
}
const conjugateRows = [
  ['Beta–Binomial: a + s, b + f', [['a', 2, 8], ['b', 2, 2]]],
  ['Gamma–Poisson: a + Σx, b + Σt', [['shape', 2, 9], ['rate (h)', 1, 2.5]]],
  ['Dirichlet–Categorical: αⱼ + cⱼ', [['A', 1, 6], ['B', 1, 3], ['C', 1, 1]]],
  ['Normal–Normal, known σ²: τ₀ + n/σ²', [['precision', 1, 1]]],
  ['Normal–Inverse-Gamma: κ, α, β', [['κ', 1, 4], ['α', 2, 2], ['β', 2, 13.4]]],
];
export function ConjugateMapFigure() {
  return <Figure id="conjugate-map" caption="Each row is one conjugate pair from this lesson with its worked example. In every bar the pale neutral part is what the prior contributed and the amber part is what the observations added; the posterior parameter is the whole bar. Bars in different slots use their own units, so compare the split within a bar, not lengths across slots."><Scene label="Five conjugate updates; each parameter bar splits into prior part and data part" height={5 * 72 + 10}>{conjugateRows.map(([title, params], row) => {
    const y = 20 + 72 * row, slot = 352 / params.length;
    return <g key={title}><Label x={4} y={y} anchor="start">{title}</Label>{params.map(([name, prior, data], i) => {
      const x = 4 + slot * i, width = slot - 12, total = prior + data;
      return <g key={name}><rect className="bf-bar neutral" x={x} y={y + 10} width={width * prior / total} height="16" /><rect className="bf-bar posterior" x={x + width * prior / total} y={y + 10} width={width * data / total} height="16" /><Label x={x} y={y + 46} anchor="start">{name} {number(prior)}+{number(data)}{params.length < 3 ? `=${number(total)}` : ''}</Label></g>;
    })}</g>;
  })}</Scene></Figure>;
}
