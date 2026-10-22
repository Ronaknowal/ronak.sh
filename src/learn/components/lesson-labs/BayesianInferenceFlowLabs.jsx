import { useState } from 'react';
import {
  betaPriors, betaPosteriorState, betaRegionState, batchPredictionState,
  freshEvidenceState, exposureState, categoryState, knownNormalState,
  normalInverseGammaState, sleepInferenceState, wordsState, modelEvidenceState,
  lossState, reporterGridState,
} from '../../data/bayesian-inference-flow-models.js';
import { Figure, Simplex, Choice, CountInput, Range, Controls, Compare, number } from './BayesianInferenceDrawings.jsx';
import { BetaDrawing, BatchDrawing } from './BayesianInferenceFigures.jsx';
import { GammaDrawing, CountMixtureDrawing, NormalPredictionDrawing, StudentPredictionDrawing } from './BayesianInferenceContinuousFigures.jsx';
import { PredictiveWordsDrawing, ModelIndicatorDrawing, LossDrawing, GridDensityDrawing } from './BayesianInferencePredictiveFigures.jsx';

const priorOptions = betaPriors.map(prior => [prior.id, `${prior.label ?? prior.name ?? prior.id}: Beta(${prior.a},${prior.b})`]);
function count(raw, label) {
  if (String(raw).trim() === '') throw new RangeError(`${label} needs a whole-number entry; a blank is not zero.`);
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new RangeError(`${label} must be a finite whole number.`);
  return value;
}
function derive(compute) {
  try { return { state: compute(), error: null }; }
  catch (error) { return { state: null, error: error.message }; }
}
function ErrorMessage({ error }) {
  return error ? <p className="bf-error" role="alert">{error} The computed drawing is cleared until the input is valid.</p> : null;
}
const interval = (low, high) => `[${number(low)}, ${number(high)}]`;

export function BetaUpdateLab() {
  const [prior,setPrior]=useState('moderate'),[successes,setSuccesses]=useState('8'),[failures,setFailures]=useState('2');
  const {state,error}=derive(()=>betaPosteriorState(prior,count(successes,'Successes'),count(failures,'Failures')));
  const reset=()=>{setPrior('moderate');setSuccesses('8');setFailures('2');};
  const mode = state && (state.mode===null?'flat, no unique mode':`${number(state.mode)} (${state.modeKind})`);
  return <Figure id="lab-beta-update"
    controls={<Controls onReset={reset}><Choice label="Proper Beta prior" value={prior} onChange={setPrior} options={priorOptions} /><CountInput label="Observed successes (0–40)" value={successes} onChange={setSuccesses} max={40} /><CountInput label="Observed failures (0–40)" value={failures} onChange={setFailures} max={40} /></Controls>}
    readout={state&&`Exponents ${state.prior.a-1}+${state.successes} and ${state.prior.b-1}+${state.failures} give Beta(${state.a},${state.b}). Mean and next-success probability ${number(state.mean)}; mode ${mode}; 95% central interval ${interval(state.low,state.high)}; P(θ>.70) = ${number(state.above)}.`}
    caption="The dashed cyan curve is the selected proper prior and the amber curve the posterior; the shaded band is the equal-tailed 95% region. Zero observations return the prior unchanged.">
    <ErrorMessage error={error} />{state&&<BetaDrawing state={state} compact />}</Figure>;
}
export function BetaRegionLab() {
  const [threshold,setThreshold]=useState(.7),[level,setLevel]=useState(.95);
  const state=betaRegionState(10,4,threshold,level);
  return <Figure id="lab-beta-region"
    controls={<Controls onReset={()=>{setThreshold(.7);setLevel(.95);}}><Range label="Threshold t for the event θ > t" value={threshold} onChange={setThreshold} min={0} max={1} step={.01} /><Choice label="Equal-tailed credible level" value={String(level)} onChange={value=>setLevel(Number(value))} options={[[`.9`,'90%'],[`.95`,'95%'],[`.99`,'99%']]} /></Controls>}
    readout={`Shaded area P(θ > ${number(threshold)} | D) = ${number(state.above)}. Cyan dashed endpoints: central ${number(100*level)}% interval ${interval(state.low,state.high)}.`}
    caption="The Beta(10,4) density and the 8/2 data stay fixed. The threshold selects the shaded event; the credible level moves only the two cyan dashed quantile endpoints. Mean 5/7 and mode 3/4 are marked on the θ axis: each is one coordinate with zero point probability.">
    <BetaDrawing state={state} region="threshold" prior={false} compact marks={[{ x: 5 / 7, text: 'mean 5/7', anchor: 'end' }, { x: .75, text: 'mode 3/4' }]} /></Figure>;
}
export function BatchPredictionLab() {
  const [size,setSize]=useState('10'),[cutoff,setCutoff]=useState('9');
  const {state,error}=derive(()=>batchPredictionState(10,4,count(size,'Future size'),count(cutoff,'Inclusive cutoff')));
  const editSize=raw=>{setSize(raw);const n=Number(raw),k=Number(cutoff);if(String(raw).trim()!==''&&Number.isInteger(n)&&n>=1&&n<=20&&Number.isInteger(k)&&k>n)setCutoff(String(n));};
  return <Figure id="lab-batch-prediction"
    controls={<Controls onReset={()=>{setSize('10');setCutoff('9');}}><CountInput label="Future visitor count m (1–20)" value={size} onChange={editSize} max={20} /><CountInput label="Inclusive success cutoff k (0–m)" value={cutoff} onChange={setCutoff} max={state?.m??20} /></Controls>}
    readout={state&&`Both expect ${number(state.mean)} successes. Variance: integrated ${number(state.variance)}, plug-in ${number(state.pluginVariance)}. P(K ≥ ${state.threshold}): integrated ${number(state.integratedTail)}, plug-in ${number(state.pluginTail)}.`}
    caption="Amber bars integrate over the Beta(10,4) posterior; cyan bars use the plug-in Binomial(m, 5/7) with the same mean. Outlined bars are the event K ≥ k. For m = 1 the two predictions agree; reducing m below the cutoff moves the cutoff down to m.">
    <ErrorMessage error={error} />{state&&<BatchDrawing state={state} compact />}</Figure>;
}
export function PriorSensitivityLab() {
  const [prior,setPrior]=useState('moderate'),state=betaPosteriorState(prior,8,2),weight=state.prior.a+state.prior.b;
  return <Figure id="lab-prior-sensitivity"
    controls={<Controls onReset={()=>setPrior('moderate')}><Choice label="Proper prior for the same 8/2 data" value={prior} onChange={setPrior} options={priorOptions} /></Controls>}
    readout={`Posterior Beta(${state.a},${state.b}): mean (${weight}×${number(state.prior.a/weight)} + 10×.8)/${weight+10} = ${number(state.mean)}; P(θ>.70) = ${number(state.above)}.`}
    caption="The same 8 successes and 2 failures stay fixed; only the dashed prior changes. Changing the prior adds no observed visitors; its mean weight α+β is not its kernel exponent sum.">
    <BetaDrawing state={state} compact /></Figure>;
}
export function FreshEvidenceLab() {
  const [successes,setSuccesses]=useState('3'),[failures,setFailures]=useState('2');
  const {state,error}=derive(()=>freshEvidenceState(count(successes,'Fresh successes'),count(failures,'Fresh failures')));
  return <Figure id="lab-fresh-evidence"
    controls={<Controls onReset={()=>{setSuccesses('3');setFailures('2');}}><CountInput label="Fresh D₂ successes (0–20)" value={successes} onChange={setSuccesses} max={20} /><CountInput label="Fresh D₂ failures (0–20)" value={failures} onChange={setFailures} max={20} /></Controls>}
    readout={state&&`Beta(10,4) then D₂ gives Beta(${state.a},${state.b}), mean ${number(state.mean)}; pooling D₁ and D₂ from Beta(2,2) gives the same Beta(${state.pooled.join(',')}). Repeating D₁ instead would give Beta(18,6).`}
    caption="D₂ stands for genuinely new visitors. With zero fresh outcomes the posterior stays Beta(10,4).">
    <ErrorMessage error={error} />{state&&<BetaDrawing state={state} prior={false} before={[10,4]} compact />}</Figure>;
}
export function ExposureLab() {
  const [hours,setHours]=useState(.5),[horizon,setHorizon]=useState(1),state=exposureState(hours,horizon);
  return <Figure id="lab-exposure"
    controls={<Controls onReset={()=>{setHours(.5);setHorizon(1);}}><Choice label="First exposure with 3 events (hours)" value={String(hours)} onChange={value=>setHours(Number(value))} options={[[`.5`,'0.5 h'],['1','1 h'],['2','2 h'],['4','4 h']]} /><Choice label="Future duration (hours)" value={String(horizon)} onChange={value=>setHorizon(Number(value))} options={[[`.5`,'0.5 h'],['1','1 h'],['2','2 h']]} /></Controls>}
    readout={`Rate posterior Gamma(${state.shape}, ${number(state.rate)} h), mean ${number(state.mean)} events/hour. Next ${number(state.horizon)} h: mean count ${number(state.futureMean)}, variance ${number(state.futureVariance)}, P(K=0) = ${number(state.masses[0].mass)}.`}
    caption="Left: the rate density, which only the observed exposure changes. Right: the integrated future count, which also depends on the future duration; its outlined bar is K = 0. The second exposure stays 2 hours with 6 events.">
    <Compare><GammaDrawing state={state} compact /><CountMixtureDrawing state={state} compact /></Compare></Figure>;
}
export function CategoryLab() {
  const [countC,setCountC]=useState('1');const {state,error}=derive(()=>categoryState(count(countC,'Category C count')));
  return <Figure id="lab-category"
    controls={<Controls onReset={()=>setCountC('1')}><CountInput label="Observed category C count (0–5)" value={countC} onChange={setCountC} max={5} /></Controls>}
    readout={state&&`Shapes (${state.shapes.join(', ')}), total ${state.shapes.reduce((s,v)=>s+v,0)}. Next-category probabilities A ${number(state.means[0])}, B ${number(state.means[1])}, C ${number(state.means[2])}.`}
    caption="Prior shapes 1,1,1 and counts A 6, B 3 stay fixed. The cyan point is the prior mean, the amber point the posterior mean; each line through it is one coordinate held at its value. Every C observation also changes the total, so all three coordinates move.">
    <ErrorMessage error={error} />{state&&<Simplex state={state} ledger={false} />}</Figure>;
}
export function KnownNormalLab() {
  const [n,setN]=useState(4),state=knownNormalState(n);
  return <Figure id="lab-known-normal"
    controls={<Controls onReset={()=>setN(4)}><Choice label="Hypothetical dataset size n (mean 4)" value={String(n)} onChange={value=>setN(Number(value))} options={[1,4,16,64].map(value=>[String(value),`${value} observations`])} /></Controls>}
    readout={`Mean variance ${number(state.variance)}, 95% interval ${interval(...state.meanInterval)}. Next-reading variance ${number(state.futureVariance)}, 95% interval ${interval(...state.futureInterval)}.`}
    caption="Each n is a different hypothetical dataset with observed mean 4 and known noise SD 2; prior N(0, 1) stays fixed. The amber mean density narrows with n, while the dashed next-reading density keeps the noise variance 4.">
    <NormalPredictionDrawing state={state} compact /></Figure>;
}
const kappaOptions=[['.25','0.25'],['1','1'],['4','4']];
export function UnknownNormalLab() {
  const [kappa,setKappa]=useState(1),state=normalInverseGammaState([2,3,4,7],kappa);
  return <Figure id="lab-unknown-normal"
    controls={<Controls onReset={()=>setKappa(1)}><Choice label="Prior mean weight κ₀" value={String(kappa)} onChange={value=>setKappa(Number(value))} options={kappaOptions} /></Controls>}
    readout={`κₙ = ${state.kappa}, βₙ = ${number(state.beta)}, centre ${number(state.mean)}. Mean scale ${number(state.meanScale)}, 95% ${interval(...state.meanInterval)}; next-reading scale ${number(state.futureScale)}, 95% ${interval(...state.futureInterval)}.`}
    caption="The sample 2,3,4,7 and prior m₀ = 0, α₀ = 2, β₀ = 2 stay fixed, so αₙ = 4 and the Student degrees of freedom stay 8. κ₀ changes the centre, the between-centre term in βₙ and both scales.">
    <StudentPredictionDrawing state={state} compact /></Figure>;
}
export function SleepInferenceLab() {
  const [kappa,setKappa]=useState(1),[contrast,setContrast]=useState('second-first'),state=sleepInferenceState(kappa,contrast);
  return <Figure id="lab-sleep-inference"
    controls={<Controls onReset={()=>{setKappa(1);setContrast('second-first');}}><Choice label="Prior mean weight κ₀" value={String(kappa)} onChange={value=>setKappa(Number(value))} options={kappaOptions} /><Choice label="Within-person paired contrast" value={contrast} onChange={setContrast} options={[[`second-first`,'Drug2 − Drug1'],['first-second','Drug1 − Drug2']]} /></Controls>}
    readout={`Centre ${number(state.mean)} h, βₙ = ${number(state.beta)} h². Mean 95% ${interval(...state.meanInterval)} h, P(μ>0) = ${number(state.meanAboveZero)}; next person 95% ${interval(...state.futureInterval)} h, P(difference>0) = ${number(state.futureAboveZero)}.`}
    caption="All ten recorded pairs stay in hours. Reversing the contrast negates the centre and swaps the interval endpoints; SSE, βₙ and the widths are unchanged. The zero-centred prior keeps α₀ = 2 and β₀ = 2 h², so the degrees of freedom stay 14. The amber mean density and the dashed next-person density share a centre but not a width. Converting the whole model to minutes preserves these probabilities; no causal or sampling-coverage claim follows.">
    <StudentPredictionDrawing state={state} hours compact /></Figure>;
}
export function PredictiveRunsLab() {
  const [pattern,setPattern]=useState('clustered'),[reference,setReference]=useState('posterior'),state=wordsState(pattern,reference);
  return <Figure id="lab-predictive-runs"
    controls={<Controls onReset={()=>{setPattern('clustered');setReference('posterior');}}><Choice label="Observed 8/2 word" value={pattern} onChange={setPattern} options={[[`clustered`,'Clustered: 2 runs'],['spread','Spread: 5 runs']]} /><Choice label="Replicated reference experiment" value={reference} onChange={setReference} options={[[`prior`,'Prior predictive, Beta(2,2)'],['posterior','Posterior predictive, Beta(10,4)'],['same-count','Same count: 8 successes']]} /></Controls>}
    readout={`${{ prior: 'Prior predictive', posterior: 'Posterior predictive', 'same-count': 'Same-count reference' }[reference]}: P(R ≤ ${state.observedRuns}) = ${number(state.lowerTail)} over ${state.words.length} words.`}
    caption="The bars collect exact word probabilities by run count; outlined bars are the event R at most the observed word's run count. Prior and posterior replication allow other totals among 1024 words; the same-count reference keeps only words with eight successes, equally weighted. Exact enumeration has no simulation noise and is not a classical p-value.">
    <PredictiveWordsDrawing state={state} compact /></Figure>;
}
export function ModelEvidenceLab() {
  const [prior,setPrior]=useState('uniform'),[modelPrior,setModelPrior]=useState(.5),state=modelEvidenceState(prior,modelPrior);
  return <Figure id="lab-model-evidence"
    controls={<Controls onReset={()=>{setPrior('uniform');setModelPrior(.5);}}><Choice label="Proper parameter prior within M₁" value={prior} onChange={setPrior} options={priorOptions.filter(([id])=>id!=='low')} /><Choice label="Prior model probability P(M₁)" value={String(modelPrior)} onChange={value=>setModelPrior(Number(value))} options={[[`.1`,'0.1'],[`.5`,'0.5'],[`.9`,'0.9']]} /></Controls>}
    readout={`Bayes factor M₁/M₀ = ${number(state.factor)}; P(M₁ | D) = ${number(state.posterior1)}.`}
    caption="Both branches explain the same ordered 8/2 word. The parameter prior inside M₁ changes its likelihood and so the Bayes factor; P(M₁) changes only the branch weights. M₀ is the fixed fair-rate model: it puts a point atom at θ = .5, while M₁’s parameter posterior is a continuous density that gives any single rate zero probability, so branch mass is never a density height.">
    <ModelIndicatorDrawing state={state} compact /></Figure>;
}
export function PosteriorLossLab() {
  const [cost,setCost]=useState(19),state=lossState(cost,'loss');
  return <Figure id="lab-posterior-loss"
    controls={<Controls onReset={()=>setCost(19)}><Range label="Synthetic wrong-launch cost" value={cost} onChange={setCost} min={1} max={25} step={1} /></Controls>}
    readout={`Launch loss ${number(state.launch)}, wait loss ${number(state.wait)}: ${state.action === 'indifferent' ? 'tied' : state.action}. The losses tie at cost q/(1−q) = ${number(state.cutoff)}.`}
    caption="The posterior, the .70 event and the missed-benefit cost 1 stay fixed; only the wrong-launch cost changes. Each branch weight is a posterior probability of one threshold region; each action’s expected loss weights the cost in the region where that action is wrong. The bars share one length scale, recomputed with the cost. These synthetic consequences demonstrate the calculation, not a real recommendation.">
    <LossDrawing state={state} compact /></Figure>;
}
export function ReporterGridLab() {
  const [cells,setCells]=useState(100),state=reporterGridState(cells);
  return <Figure id="lab-reporter-grid"
    controls={<Controls onReset={()=>setCells(100)}><Choice label="Midpoint grid cell count" value={String(cells)} onChange={value=>setCells(Number(value))} options={[[`100`,'100 cells'],['1000','1,000 cells'],['10000','10,000 cells']]} /></Controls>}
    readout={`Grid: mean ${number(state.mean)}, P(θ>.7) = ${number(state.above)}, evidence ${number(state.evidence,9)}. Exact mixture: ${number(state.reference.mean)}, ${number(state.reference.above)}, ${number(state.reference.evidence,9)}.`}
    caption="Detector true-positive .9 and false-positive .1, prior Beta(2,2) and 8 positive / 2 negative reports stay fixed. The pale dashed curve is the exact same-input mixture; refinement is a comparison, not a universal error certificate.">
    <GridDensityDrawing state={state} /></Figure>;
}
