import { useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { EFigure, ETable, ef } from './ExponentialReadingPrimitives.jsx';
import { EstimatorDistributions, ModelRecords, SUMMARY_RECORDS } from './ExponentialFoundationDrawings.jsx';
import { FiniteWorkflow } from './ExponentialFamilyDrawings.jsx';
import { FitDrawing } from './ExponentialInferenceDrawings.jsx';
import { MergeDrawing } from './ExponentialGaussianDrawings.jsx';
import { CoordinateDrawing } from './ExponentialStructuredDrawings.jsx';
import { conditionalAveraging } from '../../data/exponential-reading-models.js';

export function ConditionalLab() {
  const [p,setP]=useState(.2),a=conditionalAveraging(p);
  return <FlowLab id="ef-E07" label="Exact conditional averaging under the common Bernoulli model"><EFigure id="E07"><EstimatorDistributions p={p} controls={<><FlowControls><FlowSlider name="Common success probability p" value={p} onChange={setP} min={.05} max={.95} step={.05} /><button type="button" onClick={()=>setP(.2)}>Reset</button></FlowControls><FlowReadout>Both estimator means are <strong>{ef(a.firstMean)}</strong>. Var(X₁)=<strong>{ef(a.firstVariance)}</strong>; Var(S/4)=<strong>{ef(a.averagedVariance)}</strong>; residual variance=<strong>{ef(a.residual)}</strong>. All 16 records are enumerated exactly; there is no Monte Carlo noise.</FlowReadout></>} /><ETable label="Every raw record and residual contribution" columns={['Record','S','X₁','S/4','Mass','Mass × (X₁−S/4)²']} rows={a.rows.map(r=>[r.bits.join(''),r.count,r.first,r.count/4,ef(r.mass),ef(r.mass*(r.first-r.count/4)**2)])} /></EFigure></FlowLab>;
}
export function SummaryLab() {
  const [record,setRecord]=useState(SUMMARY_RECORDS[1][0]),[model,setModel]=useState('common'),[pA,setPA]=useState(.8),[pB,setPB]=useState(.3);
  const bits=[...record].map(Number);
  return <FlowLab id="ef-E14" label="Summary sufficiency depends on the sampling model"><EFigure id="E14"><ModelRecords bits={bits} grouped={model==='grouped'} pA={pA} pB={pB} controls={<FlowControls><FlowChoice label="Current record" value={record} onChange={setRecord} options={SUMMARY_RECORDS}/><FlowChoice label="Sampling model" value={model} onChange={setModel} options={[[ 'common','One common p'],['grouped','Separate group probabilities']]}/><FlowSlider name={model==='common' ? 'Common success probability p' : 'Group A success probability'} value={pA} onChange={setPA} min={.05} max={.95} step={.05} />{model==='grouped'&&<FlowSlider name="Group B success probability" value={pB} onChange={setPB} min={.05} max={.95} step={.05}/>}<button type="button" onClick={()=>{setRecord(SUMMARY_RECORDS[1][0]);setModel('common');setPA(.8);setPB(.3);}}>Reset</button></FlowControls>} /></EFigure></FlowLab>;
}
export function NormalizerLab() {
  const [eta,setEta]=useState(0);
  return <FlowLab id="ef-E26" label="Finite weights, normalizer and moments"><EFigure id="E26"><FiniteWorkflow eta={eta} controls={<FlowControls><FlowSlider name="Natural parameter η" value={eta} onChange={setEta} min={-5} max={5} step={.1}/><button type="button" onClick={()=>setEta(0)}>Reset</button></FlowControls>} /></EFigure></FlowLab>;
}
const COUNT_CASES=[['interior','Counts 2, 5, 3'],['edge','2, 0, 3: edge'],['vertex','0, 8, 0: vertex'],['empty','0, 0, 0: empty']];
const COUNTS={interior:[2,5,3],edge:[2,0,3],vertex:[0,8,0],empty:[0,0,0]};
const STATUS={interior:'interior: every count is positive, so a finite natural fit exists',edge:'edge: the middle count is zero, so no finite natural parameter matches it',vertex:'vertex: every observation is x=0, so no finite natural parameter matches it',empty:'empty: no observations, so there is nothing to match'};
export function CountFitLab() {
  const [choice,setChoice]=useState('interior');
  return <FlowLab id="ef-E32" label="Mean triangle, finite count fit and boundary cases"><EFigure id="E32"><FitDrawing counts={COUNTS[choice]} statusText={STATUS[choice]} controls={<FlowControls><FlowChoice label="Observed counts at x=−1, 0, 1" value={choice} onChange={setChoice} options={COUNT_CASES}/><button type="button" onClick={()=>setChoice('interior')}>Reset</button></FlowControls>} /></EFigure></FlowLab>;
}
export function MergeLab() {
  const [shift,setShift]=useState(0);
  return <FlowLab id="ef-E41" label="Centered Gaussian block merge with actual shifted observations"><EFigure id="E41"><MergeDrawing shift={shift} controls={<FlowControls><FlowSlider name="Shift every right-block observation" value={shift} onChange={setShift} min={-5} max={5} step={.5}/><button type="button" onClick={()=>setShift(0)}>Reset</button></FlowControls>} /></EFigure></FlowLab>;
}
export function CoordinatesLab() {
  const [alpha,setAlpha]=useState(2),[beta,setBeta]=useState(3);
  return <FlowLab id="ef-E55" label="The same prior in probability and log-odds coordinates"><EFigure id="E55"><CoordinateDrawing alpha={alpha} beta={beta} controls={<FlowControls><FlowSlider name="Beta shape α" value={alpha} onChange={setAlpha} min={1} max={8} step={1}/><FlowSlider name="Beta shape β" value={beta} onChange={setBeta} min={1} max={8} step={1}/><button type="button" onClick={()=>{setAlpha(2);setBeta(3);}}>Reset</button></FlowControls>} /></EFigure></FlowLab>;
}
