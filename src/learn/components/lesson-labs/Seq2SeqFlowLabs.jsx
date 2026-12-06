import { useEffect, useMemo, useState, createContext, useContext } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowReadout, flowNumber as n } from './LessonFlow.jsx';
import useLessonViewport from './useLessonViewport.js';
import { shiftedTracks, scalarBridge, probabilityTree, lengthScore, encodeSequence, generatedTrace, sequenceBeam } from '../../data/seq2seq-models.js';
import { SeqShiftFigure, SeqMaskFigure, SeqScalarFigure, SeqProbabilityTreeFigure, SeqFrontierFigure, SeqLengthFigure, SeqFittedStateFigure, SeqContextFigure, SeqBeamOwnershipFigure, SeqUpdateFigure, SeqPrefixFigure, SeqTable, tokenText } from './Seq2SeqDrawings.jsx';
import './seq2seq-flow.css';

// Each lab owns its state: a control changes only the drawing, readout and table of its own lab.
const asset='/learn-code/sequence-to-sequence-encoder-decoder/';
const pathLabel=path=>[...path].map(token=>token==='!'?'EOS':token).join(', ');
const fixed6=value=>(Math.abs(value)<5e-7?0:value).toFixed(6).replace('-','−');
const probability6=value=>value===0?'0':value<5e-7?'< 0.000001':value.toFixed(6);
export function SeqText({ name, value, onChange, min=1, max=12 }) {
  const [draft,setDraft]=useState(null);
  useEffect(()=>setDraft(null),[value]);
  return <label className="seq-flow-text"><span>{name}</span><input aria-label={name} aria-invalid={draft!==null} value={draft??value} onChange={event=>{const text=event.target.value;if(new RegExp(`^[a-z]{${min},${max}}$`).test(text)){setDraft(null);onChange(text);}else setDraft(text);}} onBlur={()=>setDraft(null)}/>{draft!==null&&<small role="status">Use {min}–{max} lowercase letters a–z. The calculation keeps using “{value}”.</small>}</label>;
}
function SeqSelect({ name, value, onChange, options }) {
  return <label className="seq-flow-text"><span>{name}</span><select aria-label={name} value={value} onChange={e=>onChange(e.target.value)}>{options.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>;
}
function Reset({ children, onClick }) {return <div className="seq-flow-actions"><button type="button" aria-label={children} onClick={onClick}>Reset</button></div>;}
function Tokens({ tokens, computed=false }) {return <div className="seq-flow-token-row">{tokens.map((item,i)=><span key={i} className={`seq-flow-token ${computed?'computed':''}`}>{tokenText(item)}</span>)}</div>;}

/* ------------------------------------------------------------ section 2 */

export function SeqShiftLab() {
  const [target,setTarget]=useState('cared'),[position,setPosition]=useState(3);
  const track=shiftedTracks(target),selected=Math.min(position,track.targets.length-1);
  const show=token=>token.replace(/[<>]/g,'').replace(/^(eos|bos)$/,s=>s.toUpperCase());
  return <FlowLab id="seq2seq-alignment" label="Previous-token input and target-only loss">
    <SeqShiftFigure target={target} position={selected}/>
    <FlowControls><FlowSlider name="Inspect target position" value={selected+1} min={1} max={track.targets.length} step={1} onChange={value=>setPosition(value-1)}/><SeqText name="Reference target" value={target} onChange={setTarget} max={10}/><Reset onClick={()=>{setTarget('cared');setPosition(3);}}>Reset target shift</Reset></FlowControls>
    <FlowReadout>Position {selected+1}: input <strong>{show(track.inputs[selected])}</strong>, target <strong>{show(track.targets[selected])}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

export function SeqForwardLab() {
  const [inputs,setInputs]=useState([.2,.8]),[weight,setWeight]=useState(.7),result=scalarBridge(inputs,weight);
  return <FlowLab id="seq2seq-forward" label="Constructed encoder-decoder forward calculation"><SeqScalarFigure part="encoder" result={result} inputs={inputs} weight={weight}/><FlowControls><Reset onClick={()=>{setInputs([.2,.8]);setWeight(.7);}}>Reset scalar forward calculation</Reset>{inputs.map((value,i)=><FlowSlider key={i} name={<span>Source scalar x<sub>{i+1}</sub></span>} value={value} min={-1} max={1} step={.01} onChange={next=>setInputs(old=>old.map((v,j)=>i===j?next:v))}/>)}<FlowSlider name="Shared weight w" value={weight} min={-1.5} max={1.5} step={.01} onChange={setWeight}/></FlowControls><SeqScalarFigure part="decoder" result={result} inputs={inputs} weight={weight}/><FlowReadout>Context <strong>{n(result.context)}</strong>; second-step P(EOS) <strong>{n(1-result.probabilityA[1])}</strong>.</FlowReadout></FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export function SeqMaskLab() {
  const [padding,setPadding]=useState(0),[probability,setProbability]=useState(.8),cost=-Math.log(probability);
  return <FlowLab id="seq2seq-mask" label="Valid target mask and denominator"><SeqMaskFigure padding={padding} probability={probability}/><FlowControls><Reset onClick={()=>{setPadding(0);setProbability(.8);}}>Reset loss mask</Reset><FlowSlider name="Extra PAD cells per answer" value={padding} min={0} max={3} step={1} onChange={setPadding}/><FlowSlider name="Constructed correct-token probability" value={probability} min={.05} max={.99} step={.01} onChange={setProbability}/></FlowControls><FlowReadout>Mean over 12 valid targets <strong>{n(cost)}</strong>; over all {12+2*padding} cells <strong>{n(12*cost/(12+2*padding))}</strong>.</FlowReadout></FlowLab>;
}
export function SeqCreditLab() {
  const [rate,setRate]=useState(.1),[detached,setDetached]=useState(false),result=scalarBridge([.2,.8],.7,rate,detached);
  return <FlowLab id="seq2seq-bridge" label="Joint loss credit through the context"><SeqUpdateFigure result={result} weight={.7} rate={rate} detached={detached}/><FlowControls><Reset onClick={()=>{setRate(.1);setDetached(false);}}>Reset gradient intervention</Reset><FlowSlider name="Encoder update rate" value={rate} min={0} max={.2} step={.01} onChange={setRate}/><label className="seq-flow-checkbox"><input type="checkbox" checked={detached} onChange={e=>setDetached(e.target.checked)}/>Detach context gradient</label></FlowControls><FlowReadout>{detached?'Detached: no credit reaches w.':rate===0?'Zero rate: w does not move.':'w moves against its derivative.'} New NLL <strong>{n(result.nextLoss,8)}</strong>.</FlowReadout></FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function SeqTreeLab() {
  const [a,setA]=useState(.6),[afterA,setAfterA]=useState(.51),[afterB,setAfterB]=useState(.9),greedy=probabilityTree(a,afterA,afterB,1),beam=probabilityTree(a,afterA,afterB,2);
  return <FlowLab id="seq2seq-tree" label="Conditional probabilities and complete answer probabilities"><SeqProbabilityTreeFigure a={a} afterA={afterA} afterB={afterB}/><FlowControls><Reset onClick={()=>{setA(.6);setAfterA(.51);setAfterB(.9);}}>Reset conditional tree</Reset><FlowSlider name="P(A) at root" value={a} min={.01} max={.99} step={.01} onChange={setA}/><FlowSlider name="P(EOS | A)" value={afterA} min={.01} max={.99} step={.01} onChange={setAfterA}/><FlowSlider name="P(EOS | B)" value={afterB} min={.01} max={.99} step={.01} onChange={setAfterB}/></FlowControls><FlowReadout>Greedy <strong>{pathLabel(greedy.winner.path)}</strong> ({n(greedy.winner.probability)}); best <strong>{pathLabel(beam.winner.path)}</strong> ({n(beam.winner.probability)}).</FlowReadout></FlowLab>;
}
export function SeqFrontierLab() {
  const [width,setWidth]=useState(2),[step,setStep]=useState(1),tree=probabilityTree(.6,.51,.9,width),frontier=tree.history[step-1];
  return <FlowLab id="seq2seq-frontier" label="Candidate ownership and pruning by search step"><SeqFrontierFigure tree={tree} step={step} width={width}/><FlowControls><Reset onClick={()=>{setWidth(2);setStep(1);}}>Reset frontier inspection</Reset><FlowSlider name="Beam width" value={width} min={1} max={2} step={1} onChange={setWidth}/><FlowSlider name="Search step shown" value={step} min={1} max={3} step={1} onChange={setStep}/></FlowControls><FlowReadout>Step {step} keeps <strong>{frontier.candidates.map(c=>pathLabel(c.path)).join('; ')}</strong>; winner <strong>{pathLabel(tree.winner.path)}</strong>.</FlowReadout></FlowLab>;
}
export function SeqLengthLab() {
  const [alpha,setAlpha]=useState(0),scores=[lengthScore(-1.5,3,alpha),lengthScore(-1.8,6,alpha)];
  return <FlowLab id="seq2seq-length" label="Length policy changes ranking"><SeqLengthFigure alpha={alpha}/><FlowControls><Reset onClick={()=>setAlpha(0)}>Reset length policy</Reset><FlowSlider name="Length exponent α" value={alpha} min={0} max={2} step={.05} onChange={setAlpha}/></FlowControls><FlowReadout>The <strong>{scores[0]>=scores[1]?'shorter':'longer'}</strong> answer ranks first.</FlowReadout></FlowLab>;
}

/* ------------------------------------------------------------ section 8: fixed saved model */

let resourcePromise=null;
function loadWeights() {
  if(!resourcePromise) resourcePromise=fetch(asset+'seed-one-inference.json').then(response=>{if(!response.ok)throw new Error('Saved model could not be loaded.');return response.json();}).then(data=>data.weights).catch(error=>{resourcePromise=null;throw error;});
  return resourcePromise;
}
const FittedContext=createContext(null);
export function SeqFittedProvider({children}) {
  const [weights,setWeights]=useState(null),[error,setError]=useState(null),[attempt,setAttempt]=useState(0),[requested,setRequested]=useState(false);
  useEffect(()=>{if(!requested)return;let active=true;setError(null);loadWeights().then(data=>{if(active)setWeights(data);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[requested,attempt]);
  const value=useMemo(()=>({weights,error,retry:()=>setAttempt(a=>a+1),request:()=>setRequested(true)}),[weights,error]);
  return <FittedContext.Provider value={value}>{children}</FittedContext.Provider>;
}
function FittedGate({id,children}) {
  const [ref,near]=useLessonViewport(),state=useContext(FittedContext);
  useEffect(()=>{if(near)state.request();},[near]);
  return <div ref={ref} data-seq-load={id}>{state.weights?children(state.weights):state.error?<p role="alert">{state.error}<span className="seq-flow-actions"><button onClick={state.retry}>Retry saved model</button></span></p>:<p role="status">Loading the fixed inflection model…</p>}</div>;
}
const features=['past','participle','third_person'].map(v=>[v,v.replace('_',' ')]);
const referenceNote=(lemma,feature)=>lemma==='emmove'&&feature==='past'?'Development source; reference emmoved.':lemma==='lactate'&&feature==='past'?'Training source; reference lactated.':'Edited query: no reference or correctness claim.';

function QueryLab({weights}) {
  const [lemma,setLemma]=useState('emmove'),[feature,setFeature]=useState('past'),[cap,setCap]=useState(16);
  const trace=useMemo(()=>generatedTrace(weights,lemma,feature,{cap}),[weights,lemma,feature,cap]);
  return <FlowLab id="seq2seq-fitted" label="Fresh source-only generation"><p>Encoder inputs:</p><Tokens tokens={trace.ids}/><p>Generated outputs, including EOS when chosen:</p><Tokens tokens={trace.tokens} computed/><FlowControls><Reset onClick={()=>{setLemma('emmove');setFeature('past');setCap(16);}}>Reset query</Reset><SeqText name="Source lemma" value={lemma} onChange={setLemma}/><SeqSelect name="Grammatical request" value={feature} onChange={setFeature} options={features}/><FlowSlider name="Generated-token cap, including EOS" value={cap} min={1} max={16} step={1} onChange={setCap}/></FlowControls><FlowReadout>Generates <strong>{trace.word||'(empty string)'}</strong>; <strong>{trace.ended?'EOS ended it':'capped without EOS'}</strong>; raw log P <strong>{n(trace.logProbability)}</strong>. {referenceNote(lemma,feature)}</FlowReadout></FlowLab>;
}
export function SeqFittedQueryLab() {return <FittedGate id="seq2seq-fitted">{weights=><QueryLab weights={weights}/>}</FittedGate>;}

function StateLab({weights}) {
  const trace=useMemo(()=>generatedTrace(weights,'emmove','past',{cap:16}),[weights]);
  const [step,setStep]=useState(0),[coordinate,setCoordinate]=useState(0),current=trace.steps[step];
  const ranked=current.probabilities.map((p,i)=>[i,p]).sort((x,y)=>y[1]-x[1]||x[0]-y[0]);
  return <FlowLab id="seq2seq-state" label="Actual state and next-token distribution"><SeqFittedStateFigure trace={trace} step={step} coordinate={coordinate}/><FlowControls><FlowSlider name="Hidden coordinate" value={coordinate} min={0} max={63} step={1} onChange={setCoordinate}/><FlowSlider name="Decoder step" value={step+1} min={1} max={trace.steps.length} step={1} onChange={v=>setStep(v-1)}/></FlowControls><FlowReadout>Step <strong>{step+1}</strong> receives <strong>{tokenText(current.previous)}</strong> and selects <strong>{tokenText(current.selected)}</strong>. Coordinate {coordinate} is <strong>{fixed6(current.state[coordinate])}</strong>.</FlowReadout><SeqTable caption={`Next-token probabilities at step ${step+1}, largest first`} headers={['Token','Probability']} rows={ranked.map(([i,p])=>[tokenText(i),probability6(p)])} limit={4} cards={14}/></FlowLab>;
}
export function SeqFittedStateLab() {return <FittedGate id="seq2seq-state">{weights=><StateLab weights={weights}/>}</FittedGate>;}

function PrefixLab({weights}) {
  const [prefix,setPrefix]=useState('');
  const base=useMemo(()=>generatedTrace(weights,'emmove','past',{cap:16}),[weights]);
  const edited=useMemo(()=>prefix?generatedTrace(weights,'emmove','past',{cap:16,prefix}):base,[weights,prefix,base]);
  return <FlowLab id="seq2seq-prefix" label="Forced previous tokens change only subsequent distributions"><SeqPrefixFigure baseline={base} edited={edited}/><p>Forced-prefix route:</p><Tokens tokens={edited.tokens} computed/><FlowControls><Reset onClick={()=>setPrefix('')}>Clear forced prefix</Reset><SeqText name="Forced prefix; empty means greedy" value={prefix} onChange={setPrefix} min={0} max={6}/></FlowControls><FlowReadout>Forced prefix <strong>{prefix||'(none)'}</strong> produces <strong>{edited.word}</strong>; greedy gives <strong>{base.word}</strong>. {edited.ended?'EOS ended this route.':'This route is capped.'}</FlowReadout></FlowLab>;
}
export function SeqPrefixLab() {return <FittedGate id="seq2seq-prefix">{weights=><PrefixLab weights={weights}/>}</FittedGate>;}

function ContextLab({weights}) {
  const [gain,setGain]=useState(1),[mix,setMix]=useState(0);
  const base=useMemo(()=>generatedTrace(weights,'emmove','past',{cap:16}),[weights]);
  const other=useMemo(()=>encodeSequence(weights,'lactate','past').context,[weights]);
  const coordinate=useMemo(()=>base.context.reduce((best,v,i)=>Math.abs(v-other[i])>Math.abs(base.context[best]-other[best])?i:best,0),[base,other]);
  const context=useMemo(()=>base.context.map((v,i)=>gain*((1-mix)*v+mix*other[i])),[base,other,gain,mix]);
  const edited=useMemo(()=>gain===1&&mix===0?base:generatedTrace(weights,'emmove','past',{cap:16,context}),[weights,context,gain,mix,base]);
  return <FlowLab id="seq2seq-context" label="Intervene on the full decoder initialization"><SeqContextFigure source={base.context} other={other} used={context} coordinate={coordinate}/><FlowControls><Reset onClick={()=>{setGain(1);setMix(0);}}>Restore the source context</Reset><FlowSlider name="Context gain" value={gain} min={0} max={1.5} step={.05} onChange={setGain}/><FlowSlider name="Mix toward lactate + past context" value={mix} min={0} max={1} step={.05} onChange={setMix}/></FlowControls><FlowReadout>Generates <strong>{edited.word||'(empty string)'}</strong>{edited.ended?'':' (capped)'}; own context gives <strong>{base.word}</strong>. {gain===1&&mix===0?'Gain 1 with mix 0 leaves the context exactly as it is.':gain===0?'All 64 initial coordinates are zero.':''}</FlowReadout></FlowLab>;
}
export function SeqContextLab() {return <FittedGate id="seq2seq-context">{weights=><ContextLab weights={weights}/>}</FittedGate>;}
function ContextTable({weights}) {
  const source=useMemo(()=>encodeSequence(weights,'emmove','past').context,[weights]);
  const other=useMemo(()=>encodeSequence(weights,'lactate','past').context,[weights]);
  return <SeqTable caption="Both incoming contexts, all 64 coordinates" headers={['Coordinate','emmove + past','lactate + past']} rows={source.map((value,i)=>[i,fixed6(value),fixed6(other[i])])} limit={6} cards={30}/>;
}
export function SeqContextTable() {return <FittedGate id="seq2seq-context-table">{weights=><ContextTable weights={weights}/>}</FittedGate>;}

function BeamLab({weights}) {
  const [lemma,setLemma]=useState('emmove'),[feature,setFeature]=useState('past'),[width,setWidth]=useState(1),[cap,setCap]=useState(16);
  const beam=useMemo(()=>sequenceBeam(weights,lemma,feature,width,cap),[weights,lemma,feature,width,cap]);
  return <FlowLab id="seq2seq-fitted-beam" label="Actual candidate-owned beam search"><SeqBeamOwnershipFigure candidates={beam.candidates} coordinate={0}/><FlowControls><Reset onClick={()=>{setLemma('emmove');setFeature('past');setWidth(1);setCap(16);}}>Reset fitted beam</Reset><SeqText name="Beam source lemma" value={lemma} onChange={setLemma}/><SeqSelect name="Beam request" value={feature} onChange={setFeature} options={features}/><FlowSlider name="Beam width" value={width} min={1} max={3} step={1} onChange={setWidth}/><FlowSlider name="Beam token cap, including EOS" value={cap} min={1} max={16} step={1} onChange={setCap}/></FlowControls><FlowReadout>First-ranked: <strong>{beam.candidates[0].tokens.map(tokenText).join(' ')}</strong>, log P <strong>{n(beam.candidates[0].logProbability)}</strong>, <strong>{beam.candidates[0].tokens.at(-1)===2?'ended':'not ended'}</strong>.</FlowReadout></FlowLab>;
}
export function SeqFittedBeamLab() {return <FittedGate id="seq2seq-fitted-beam">{weights=><BeamLab weights={weights}/>}</FittedGate>;}
