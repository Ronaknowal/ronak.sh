import {
  sequencePatterns, wordsState, gridValues, betaDensity, logBeta,
  modelEvidenceState, lossState, reporterGridState, reporterComponents, reporterDensity,
} from '../../data/bayesian-inference-flow-models.js';
import { Figure, Compare, Scene, Label, Arrow, Ledger, Table, Plot, ProbabilityBars, Word, filledCurve, number } from './BayesianInferenceDrawings.jsx';

export function OrderedRunsFigure() {
  return <Figure id="ordered-runs" caption="Both complete words have 8 successes and 2 failures. Brackets delimit each maximal block of identical symbols, making the first word's 2 runs and the second's 5 runs directly countable.">{sequencePatterns.map(row=><Word key={row.id} values={row.values} label={row.label ?? row.id} />)}</Figure>;
}
export function PredictiveWordsDrawing({ state = wordsState(), compact = false }) {
  const selected = [state.words[0], state.words[Math.floor(state.words.length/2)], state.words.at(-1)];
  const bars = <ProbabilityBars label="All complete word masses collected by run count" rows={state.masses} xLabel="maximal run count R" selected={row=>row.runs<=state.observedRuns} />;
  if (compact) return <><Word values={state.pattern.values} label="Observed word" />{bars}</>;
  return <><Word values={state.pattern.values} label="Observed word" /><Compare>
    <div><p className="bf-group-label">Three of the replicated words</p>{selected.map(row=><Word key={row.mask} compact values={row.word} label={`#${row.mask}`} event={row.runs<=state.observedRuns} />)}<Scene label="A common theta generates a complete word, whose run membership feeds probability bins" height={175}><circle className="bf-simplex" cx="50" cy="50" r="23" /><Label x="50" y="55">θ</Label><Arrow a={[76,50]} b={[170,50]} /><rect className="bf-simplex" x="175" y="25" width="145" height="50" /><Label x="247" y="55">word of length 10</Label><Arrow a={[247,78]} b={[247,122]} /><Label x="180" y="158">count actual maximal runs</Label></Scene></div>
    {bars}
  </Compare><Ledger rows={[[`Reference experiment`,state.conditioning],['Complete membership count',state.words.length],['Observed runs / selected event',`${state.observedRuns} / R≤${state.observedRuns}`],['Exact event probability',number(state.lowerTail)],['Full word-mass sum',number(state.words.reduce((sum,row)=>sum+row.mass,0))]]} /></>;
}
export function PredictiveWordsFigure() {
  return <Figure id="predictive-words" caption="The three drawn words are a labelled subset. Every one of the 1024 exact words contributes its integrated mass to the run-count bars; the complete enumeration is in the program later in this section. The outlined bars collect R ≤ 2 under the posterior predictive reference."><PredictiveWordsDrawing /></Figure>;
}
export function ConditionalRunsFigure() {
  const state=wordsState('clustered','same-count');
  return <Figure id="conditional-runs" caption="This is the full set of 45 words having exactly 8 successes. They have equal probability 1/45 in this count-conditioned experiment. The two outlined words have R≤2, so the selected mass is 2/45; a five-run cutoff includes all 45.">{[2,3,4,5].map(runs=><div key={runs}><p className="bf-group-label">Exactly {runs} runs: {state.words.filter(row=>row.runs===runs).length} words</p><div className="bf-word-atlas">{state.words.filter(row=>row.runs===runs).map(row=><Word key={row.mask} compact values={row.word} label={`#${row.mask}`} event={runs<=2} />)}</div></div>)}<Ledger rows={[[`All displayed members`,state.words.length],['Selected R≤2',`${state.words.filter(row=>row.runs<=2).length}/45`],['Each conditional word mass','1/45'],['R≤5','45/45 = 1']]} /></Figure>;
}
export function EvidenceIntegralDrawing({ state = modelEvidenceState() }) {
  const prior=x=>betaDensity(x,state.prior.a,state.prior.b),likelihood=x=>x**8*(1-x)**2,joint=x=>prior(x)*likelihood(x);
  const peak=Math.max(...gridValues(joint,0,1).map(p=>p[1]));
  const ymax=Math.ceil(peak*1.1*10000)/10000;
  return <><Compare><Plot label={`Proper M₁ prior Beta(${state.prior.a},${state.prior.b})`} yRange={[0,Math.ceil(Math.max(...gridValues(prior,0,1).map(p=>p[1]))*1.1)]} lines={[{points:gridValues(prior,0,1),tone:'prior',dashed:true}]} /><Plot label="Same fixed likelihood times proper prior: evidence area" yRange={[0,ymax]} yLabel="prior density × word likelihood" lines={[{points:gridValues(joint,0,1),tone:'neutral'}]} regions={[filledCurve(joint,0,1,'prior')]} /></Compare><Ledger rows={[[`M₁ integrated word evidence`,number(state.evidence1,9)],['M₀ fair-word probability',number(state.evidence0,9)],['Bayes factor M₁ / M₀',number(state.factor)],['Vertical product range',`0–${number(ymax)}; absolute density scale`]]} /></>;
}
export function EvidenceIntegralFigure() {
  return <Figure id="evidence-integrals" caption="All three proper alternatives integrate the same ordered 8/2-word likelihood. Each prior/product pair declares its actual vertical scale; the evidence is the full absolute product area, not a normalized posterior area.">{['uniform','moderate','strong'].map(id=><EvidenceIntegralDrawing key={id} state={modelEvidenceState(id)} />)}</Figure>;
}
export function ModelIndicatorDrawing({ state = modelEvidenceState(), compact = false }) {
  const scene = <Scene label="Discrete model-prior branches multiplied by their data likelihoods and renormalized" height={390}>
    <circle className="bf-simplex" cx="45" cy="150" r="23" /><Label x="45" y="155">M</Label><Arrow a={[65,135]} b={[155,55]} tone="prior" /><Arrow a={[65,165]} b={[155,245]} />
    <circle className="bf-simplex" cx="180" cy="50" r="23" /><Label x="180" y="55">M₀</Label><circle className="bf-simplex" cx="180" cy="250" r="23" /><Label x="180" y="255">M₁</Label>
    <Label x="92" y="72">{number(1-state.modelPrior)}</Label><Label x="92" y="228">{number(state.modelPrior)}</Label><Arrow a={[205,50]} b={[310,50]} tone="prior" /><Arrow a={[205,250]} b={[310,250]} />
    <Label x="260" y="22">M₀ likelihood</Label><Label x="260" y="46">{number(state.evidence0,8)}</Label><Label x="260" y="80">M₀ joint</Label><Label x="260" y="104">{number(state.joint0,8)}</Label>
    <Label x="260" y="222">M₁ likelihood</Label><Label x="260" y="246">{number(state.evidence1,8)}</Label><Label x="260" y="280">M₁ joint</Label><Label x="260" y="304">{number(state.joint1,8)}</Label>
    <Label x="25" y="342" anchor="start">Normalize by both joint branches' sum</Label><Label x="25" y="372" anchor="start">P(M₁ | D) = {number(state.posterior1)}</Label>
  </Scene>;
  if (compact) return scene;
  return <>{scene}<Compare><Plot label="M₀ has a true parameter atom at θ = .5" yRange={[0,1]} yLabel="discrete point mass" lines={[]} markers={[{x:.5,y:1,tone:'prior'}]}>{({X,Y})=><line className="bf-arrow prior" x1={X(.5)} x2={X(.5)} y1={Y(0)} y2={Y(1)} />}</Plot><Plot label="M₁'s posterior parameter distribution is continuous" yRange={[0,Math.ceil(Math.max(...gridValues(x=>betaDensity(x,state.prior.a+8,state.prior.b+2),0,1).map(p=>p[1]))*1.1)]} lines={[{points:gridValues(x=>betaDensity(x,state.prior.a+8,state.prior.b+2),0,1)}]} /></Compare></>;
}
export function ModelIndicatorFigure() {
  return <Figure id="model-indicator" caption="The branch masses concern the separate discrete model indicator. M0 fixes a rate atom at .5, while M1's ordinary Beta parameter density assigns zero probability to any single rate point. Keeping both model and parameter uncertainty prevents replacing point mass with a density height."><ModelIndicatorDrawing /></Figure>;
}
export function LossDrawing({ state = lossState(), compact = false }) {
  const maxLoss=Math.max(state.launch,state.wait,1),scale=290/maxLoss;
  const scene = <Scene label="Two posterior event branches and their action-specific consequence weights" height={332}>
    <circle className="bf-simplex" cx="45" cy="105" r="23" /><Label x="45" y="110">θ</Label><Arrow a={[65,91]} b={[173,50]} tone="prior" /><Arrow a={[65,120]} b={[173,165]} />
    <Label x="255" y="35">θ≤.7: {number(1-state.q)}</Label><Label x="255" y="75">launch cost {state.cost}; wait 0</Label><Label x="255" y="150">θ&gt;.7: {number(state.q)}</Label><Label x="255" y="190">launch 0; wait cost 1</Label>
    <rect className="bf-bar prior" x="25" y="220" width={state.launch*scale} height="20" /><rect className="bf-bar posterior" x="25" y="280" width={state.wait*scale} height="20" /><Label x="25" y="264" anchor="start">launch loss {number(state.launch)}</Label><Label x="25" y="317" anchor="start">wait loss {number(state.wait)}</Label>
  </Scene>;
  if (compact) return scene;
  return <>{scene}<p>The loss bars share the visible maximum {number(maxLoss)}, recomputed with the declared cost. Their heights do not encode probability; their lengths encode expected synthetic loss.</p><Plot label="Separate linear utility 100θ−70" yRange={[-70,30]} yLabel="synthetic utility per visitor" lines={[{points:gridValues(x=>100*x-70,0,1),tone:'future'}]} markers={[{x:10/14,y:state.utility,tone:'future'}]} /><Ledger rows={[[`Wrong-launch cost`,state.cost],['Loss-view optimal action',state.launch<state.wait?'launch':state.launch>state.wait?'wait':'indifferent'],['Equal-loss cost cutoff q/(1−q)',number(state.cutoff)],['Expected linear utility',number(state.utility)],['Selected decision view / action',`${state.view} / ${state.action}`]]} /></>;
}
export function LossBranchesFigure() {
  return <Figure id="loss-branches" caption="Synthetic costs 19 and 1 weight the two posterior event branches, yielding launch loss 7.991507 versus wait loss .579394. The separate 100θ−70 utility axis averages to 1.428571 and answers a different decision question using exactly the same posterior."><LossDrawing /></Figure>;
}
export function ReporterTreeFigure() {
  return <Figure id="reporter-tree" caption="True adoption remains latent. Two paths lead to a reported success: a true adopter correctly reported positive, or a true nonadopter falsely reported positive. Their joint probabilities add to .9θ+.1(1−θ); the 8/2 observations below are reports rather than known truth."><Scene label="True adoption followed by a known imperfect reporter, all four joint paths" height={350}><circle className="bf-simplex" cx="35" cy="150" r="21" /><Label x="35" y="155">θ</Label><Arrow a={[56,139]} b={[122,80]} /><Arrow a={[56,164]} b={[122,230]} tone="prior" /><Label x="84" y="82">θ</Label><Label x="88" y="230">1−θ</Label><circle className="bf-simplex" cx="145" cy="65" r="20" /><Label x="145" y="70">true S</Label><circle className="bf-simplex" cx="145" cy="245" r="20" /><Label x="145" y="250">true F</Label>{[[[165,55],[245,25],'.9','R+: .9θ'],[[165,78],[245,115],'.1','R−: .1θ'],[[165,234],[245,205],'.1','R+: .1(1−θ)'],[[165,258],[245,300],'.9','R−: .9(1−θ)']].map(([a,b,p,joint],i)=><g key={i}><Arrow a={a} b={b} tone={i===0||i===2?'posterior':'prior'} /><Label x="207" y={b[1]+(i%2?-30:0)}>{p}</Label><Label x="250" y={b[1]+5} anchor="start">{joint}</Label></g>)}<Label x="25" y="345" anchor="start">Reported+: sum the two + joint paths.</Label></Scene></Figure>;
}
function localCells(state) {
  const start = Math.floor(.7 * state.cells) - 3, rows = state.rows.slice(start, start + 7);
  return { rows, low: rows[0].x - state.width / 2, high: rows.at(-1).x + state.width / 2, peak: Math.max(...rows.map(row => Math.exp(row.log))) * 1.15 };
}
export function GridCellsDrawing({ state = reporterGridState() }) {
  const { rows, low, high, peak } = localCells(state);
  return <><Plot label="Seven actual midpoint cells around the event boundary" xRange={[low,high]} xDigits={7} yRange={[0,peak]} xLabel="θ near .70, actual cell boundaries" yLabel="prior × report likelihood" lines={[]} notes={[{ x: .7, y: peak * .93, anchor: 'middle', text: 'θ = .70' }]}>{({X,Y})=><>{rows.map(row=><g key={row.x}><rect x={X(row.x-state.width/2)} y={Y(Math.exp(row.log))} width={X(row.x+state.width/2)-X(row.x-state.width/2)} height={Y(0)-Y(Math.exp(row.log))} className={`bf-area ${row.x>.7?'posterior':'prior'}`} /><line className="bf-reference" x1={X(row.x)} x2={X(row.x)} y1={Y(0)} y2={Y(Math.exp(row.log))} /></g>)}<line className="bf-arrow neutral" x1={X(.7)} x2={X(.7)} y1={Y(0)} y2={Y(peak*.88)} /></>}</Plot><Table label="The seven pictured cells; every grid cell participates in the full sums" headers={['Cell centre','Width','Product height','Unnormalized mass','Posterior mass','Density']} rows={rows.map(row=>[number(row.x,7),number(state.width,7),number(Math.exp(row.log),9),number(row.unnormalizedMass,9),number(row.mass,9),number(row.density)])} /><Ledger rows={[[`Complete cell count / width`,`${state.cells} / ${number(state.width,7)}`],['Maximum log height m',number(state.peak)],['Restored evidence exp(m) Σexp(log−m)Δ',number(state.evidence,9)],['Full-grid mean / P(θ>.7)',`${number(state.mean)} / ${number(state.above)}`]]} /></>;
}
export function GridDensityDrawing({ state = reporterGridState() }) {
  return <Plot label={`Midpoint posterior density from all ${state.cells} cells and the exact mixture reference`} yRange={[0,4]} lines={[{points:gridValues(reporterDensity,0,1),tone:'neutral',dashed:true},{points:state.rows.map(row=>[row.x,row.density])}]} legend={[{ text: `grid, ${state.cells} midpoint cells` }, { text: 'exact mixture, dashed', tone: 'neutral' }]} />;
}
export function GridCellFigure() {
  return <Figure id="grid-cells" caption="The .70 boundary lies between midpoint cells. The picture shows seven real cells around it, cyan below the boundary and amber above; each cell's area is its product height times its real width. The numerical readouts use all 100 cells. The restored log maximum preserves the absolute evidence, and does not certify convergence for every possible model."><GridCellsDrawing /></Figure>;
}
export function ReporterMixtureFigure() {
  const ref=reporterComponents;
  return <Figure id="reporter-mixture" caption="The 9×3 positive j/k combinations collect by n=j+k into 11 latent true-adopter counts. Each collected weight multiplies a normalized Beta(2+n,12−n) density. The analytic sum is the same posterior approached by the midpoint grid, retaining absolute evidence."><Scene label="Report-assignment contributions collect into true-count components and posterior density" height={145}><rect className="bf-simplex" x="20" y="25" width="85" height="45" /><Label x="62" y="53">27 terms</Label><Arrow a={[108,48]} b={[144,48]} /><rect className="bf-simplex" x="147" y="25" width="85" height="45" /><Label x="189" y="53">11 counts</Label><Arrow a={[235,48]} b={[274,48]} /><Label x="314" y="53">π(θ)</Label><Label x="180" y="115">n=j+k; each component's shapes sum 14</Label></Scene><ProbabilityBars label="Actual normalized mixture weights" rows={ref.components.map(row=>({...row,mass:row.weight}))} xLabel="latent true-adopter count n" /><Plot label="Weighted component densities and exact sum" yRange={[0,4]} lines={[...ref.components.map(row=>({points:gridValues(x=>row.weight*betaDensity(x,row.a,row.b),0,1),tone:'prior',dashed:true})),{points:gridValues(reporterDensity,0,1)}]} /><Ledger rows={[[`Exact evidence`,number(ref.evidence,9)],['Weight sum',number(ref.components.reduce((sum,row)=>sum+row.weight,0))],['Posterior mean / P(θ>.7)',`${number(ref.mean)} / ${number(ref.above)}`]]} /><Compare>
    <Plot label="Perfect reporter: q=θ, usual Beta(10,4) result" yRange={[0,4]} lines={[{points:gridValues(x=>betaDensity(x,10,4),0,1)}]} />
    <Plot label="Uninformative reporter: q is constant, posterior equals prior" yRange={[0,4]} lines={[{points:gridValues(x=>betaDensity(x,2,2),0,1),tone:'prior',dashed:true},{points:gridValues(x=>betaDensity(x,2,2),0,1)}]} />
  </Compare><p>Perfect reporting removes latent uncertainty about the reports. With equal true-positive and false-positive probabilities, reporting is independent of truth; the likelihood is constant in θ. Its component representation may contain several terms whose sum is exactly the unchanged prior.</p></Figure>;
}
