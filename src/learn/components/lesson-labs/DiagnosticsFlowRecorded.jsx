import {useEffect,useRef,useState,useCallback} from 'react';
import {FlowLab,FlowControls,FlowReadout} from './LessonFlow.jsx';
import {DiagnosticScene as Scene,DiagnosticText as Text,DiagnosticWire as Wire,DiagnosticCells as Cells,DiagnosticOp as Op,DiagnosticPlot as Plot,DiagnosticTable as Table,DiagnosticSelect,DiagnosticNumber,DiagnosticCheck,DIAGNOSTIC_PAINT as paint,diagnosticFormat as f} from './DiagnosticsFlowFigures.jsx';
import {DiagnosticPairDrawing,DiagnosticSpreadDrawing} from './DiagnosticsFlowProcess.jsx';
import {diagnosticFeatureNames} from './DiagnosticsFlowMechanisms.jsx';
import {diagnosticsStudy as study} from '../../data/training-diagnostics-study.js';
import {recordedDiagnosticPairs} from '../../data/training-diagnostics-models.js';
import {pairTrace} from '../../data/diagnostics-reading-models.js';

/* Recorded Wine runs, loaded when a lab scrolls near. Each lab keeps its own selections. */
const base='/learn-assets/neural-training-diagnostics-reproducible-experiments/',completed=new Map();
function useRecordedFile(file) {
  const[visible,setVisible]=useState(false),[resource,setResource]=useState(null),[failure,setFailure]=useState(null),[attempt,setAttempt]=useState(0);
  useEffect(()=>{if(!visible)return;const controller=new AbortController();setFailure(null);setResource(null);if(completed.has(file)){setResource({file,value:completed.get(file)});return()=>controller.abort();}
    fetch(base+file,{signal:controller.signal}).then(response=>{if(!response.ok)throw Error(`HTTP ${response.status}`);return response.json();}).then(value=>{if(controller.signal.aborted)return;completed.set(file,value);setResource({file,value});}).catch(error=>{if(!controller.signal.aborted)setFailure({file,message:error.message});});return()=>controller.abort();
  },[file,visible,attempt]);
  const show=useCallback(()=>setVisible(true),[]);
  return {file,data:resource?.file===file?resource.value:null,failure:failure?.file===file?failure:null,show,retry:()=>setAttempt(v=>v+1)};
}
function useVisibleEvidence(resource) {const ref=useRef(null),show=resource.show;useEffect(()=>{const observer=new IntersectionObserver(entries=>{if(entries.some(row=>row.isIntersecting)){show();observer.disconnect();}},{rootMargin:'220px'});if(ref.current)observer.observe(ref.current);return()=>observer.disconnect();},[show]);return ref;}
function FileState({resource}) {return resource.failure?<p role="alert">Could not load {resource.file}. Your selections are kept. <button onClick={resource.retry}>Retry</button></p>:<p role="status">Loading the recorded file {resource.file}…</p>;}
const seedOptions=[3,7,19].map(v=>[v,`Seed ${v}`]);
const treatmentName={clean:'clean',shuffled_labels:'shuffled'};

/* ---------------------------------------------------------------- loss curves */

export function DiagnosticsWineLossView() {
  const[s,setS]=useState({seed:7,update:400,scale:'log'}),resource=useRecordedFile(`wine-seed-${s.seed}.json`),ref=useVisibleEvidence(resource),update=fields=>setS(old=>({...old,...fields}));
  const data=resource.data;
  const plot=(name,keyed)=>{const record=data[name],label=name==='clean'?'clean':'shuffled';return <Plot title={`${label} targets, seed ${s.seed}: all 401 measured loss checkpoints`} description={`Recorded file ${resource.file}; every update from 0 to 400, no smoothing; selected update ${s.update}.`} series={[{label:'training loss',color:paint.parameter,values:record.trace.map(v=>[v[0],v[1]])},{label:'validation loss',color:paint.computed,values:record.trace.map(v=>[v[0],v[4]])},{label:'ln 3 (uniform)',color:'#bbb',dashed:true,values:[[0,Math.log(3)],[400,Math.log(3)]]}]} xDomain={[0,400]} yDomain={s.scale==='log'?[.0005,4]:[0,4]} yTicks={s.scale==='log'?undefined:[0,1,2,3,4]} log={s.scale==='log'} xLabel="completed updates" yLabel={`${label} targets: loss, nats per row`} points={[{x:s.update,y:record.trace[s.update][4],color:'#fff',label:'validation loss at the selected update'}]} keyed={keyed}/>;};
  return <FlowLab id="diagnostics-d20" label="Read every measured Wine loss"><div ref={ref} data-drawing="D20">
    {data?plot('clean',true):<FileState resource={resource}/>}
    <FlowControls><DiagnosticSelect label="Loss axis" value={s.scale} onChange={scale=>update({scale})} options={[["log","Log, 0.0005 to 4"],["linear","Linear, 0 to 4"]]}/></FlowControls>
    <FlowControls><DiagnosticNumber label="Completed update" value={s.update} min={0} max={400} integer onChange={value=>update({update:value})}/></FlowControls>
    <FlowControls><DiagnosticSelect label="Initialization seed" value={s.seed} onChange={v=>update({seed:Number(v)})} options={seedOptions}/><button onClick={()=>setS({seed:7,update:400,scale:'log'})}>Reset</button></FlowControls>
    {data&&plot('shuffled_labels',false)}
    {data&&<FlowReadout>{['clean','shuffled_labels'].map(name=>{const r=data[name].trace[s.update];return <span key={name} style={{display:'block'}}>{name==='clean'?'Clean':'Shuffled'} targets, {resource.file} after update {s.update}: training loss {f(r[1])}, accuracy {f(r[2])} on the targets used; {f(r[6])}, {f(r[3])} on the true targets; validation loss {f(r[4])}, accuracy {f(r[5])}.</span>;})}</FlowReadout>}
  </div></FlowLab>;
}

/* ---------------------------------------------------------------- accuracy curves */

export function DiagnosticsWineAccuracyView() {
  const[s,setS]=useState({seed:7,overlay:false}),resource=useRecordedFile(`wine-seed-${s.seed}.json`),ref=useVisibleEvidence(resource),data=resource.data;
  return <FlowLab id="diagnostics-d21" label="Separate training-target and true-target scores"><div ref={ref} data-drawing="D21">
    {data?<Plot title={`Seed ${s.seed}: every measured accuracy and the targets it counts`} description={`Recorded file ${resource.file}: training accuracy against the targets used in training, validation accuracy against true targets, optional shuffled training accuracy against true targets; 401 updates; constant-class validation accuracy 1/3.`} series={['clean','shuffled_labels'].flatMap((name,i)=>[{label:`${i?'shuffled':'clean'} training, targets used`,color:i?paint.input:paint.parameter,values:data[name].trace.map(v=>[v[0],v[2]])},{label:`${i?'shuffled':'clean'} validation, true targets`,color:i?'#d9a6dc':paint.computed,dashed:true,values:data[name].trace.map(v=>[v[0],v[5]])}]).concat([{label:'constant class on validation: 1/3',color:'#bbb',dashed:true,values:[[0,1/3],[400,1/3]]}],s.overlay?[{label:'shuffled training, true targets',color:paint.gradient,dashed:true,values:data.shuffled_labels.trace.map(v=>[v[0],v[3]])}]:[])} xDomain={[0,400]} yDomain={[0,1]} yTicks={[0,.5,1]} xLabel="completed updates" yLabel="fraction correct"/>:<FileState resource={resource}/>}
    <FlowControls><DiagnosticSelect label="Initialization seed" value={s.seed} onChange={v=>setS(old=>({...old,seed:Number(v)}))} options={seedOptions}/><DiagnosticCheck label="Add shuffled-run training accuracy on the true targets" checked={s.overlay} onChange={overlay=>setS(old=>({...old,overlay}))}/></FlowControls>
    {data&&<FlowReadout>Seed {s.seed}, update 400: shuffled training {f(data.shuffled_labels.trace[400][2])} on the targets used, {f(data.shuffled_labels.trace[400][3])} on the true targets; shuffled validation {f(data.shuffled_labels.trace[400][5])}.</FlowReadout>}
  </div></FlowLab>;
}

/* ---------------------------------------------------------------- one final row */

function FinalRowDrawing({row,role,treatment,seed}) {
  const raw=study.rawRows.find(r=>r.id===row.row_id),loss=-Math.log(row.probabilities[row.supplied_target]),scale=130;
  return <Scene height={612} title={`Final row ${row.row_id}, seed ${seed}, ${treatmentName[treatment]} targets, ${role}`} description={`Measured after update 400: true target ${row.original_target}, training target ${row.supplied_target}, predicted ${row.predicted_class}; probabilities ${row.probabilities.map(f).join(', ')}; loss at the training target ${f(loss)}.`}>
    <Text x={25} y={22}>CSV row {row.row_id}, {role}, after update 400</Text>
    <Cells values={raw.features} x={25} y={70} width={104} columns={4} label="13 chemical features (ID, target excluded)" role="input"/>
    <Wire path="M441 88H452V250H408"/><Op x={385} y={250} symbol="f" radius={22}/><Text x={25} y={244}>scaler → 13 → tanh 32 → 3</Text><Text x={25} y={268}>logits → softmax</Text>
    <Wire path="M385 272V280H10V330H25"/>
    <Cells values={row.probabilities} x={25} y={312} width={140} label="probability of class 0 / 1 / 2" selected={row.supplied_target}/>
    {row.probabilities.map((v,i)=><path key={i} d={`M${25+i*140} 364H${25+i*140+scale*Math.min(1,v)}`} stroke={paint.computed} strokeWidth="7"/>)}
    <Cells values={[row.original_target,row.supplied_target,row.predicted_class]} x={25} y={432} width={140} label="true target / training target / predicted" role="input"/>
    <Wire path={`M${25+row.supplied_target*140+68} 348V354H452V532H312`}/><Op x={290} y={532} symbol="−ln" radius={22}/><Wire path="M268 532H185"/><Cells values={[loss]} x={25} y={514} width={160} label="loss at training target"/>
    <Text x={25} y={600}>Outline: training target; bars: probabilities.</Text>
  </Scene>;
}
const rowInitial={seed:7,treatment:'shuffled_labels',role:'training',selected:5,sort:'id'};
const treatmentOptions=[["clean","Clean targets"],["shuffled_labels","Shuffled targets"]],roleOptions=[["training","Training, 72 rows"],["validation","Validation, 36 rows"]];
export function DiagnosticsWineRowView() {
  const[s,setS]=useState(rowInitial),resource=useRecordedFile(`wine-seed-${s.seed}.json`),ref=useVisibleEvidence(resource),update=fields=>setS(old=>({...old,...fields}));
  const rows=resource.data?.[s.treatment].final_predictions[s.role]||[],selected=rows.find(row=>row.row_id===s.selected)||rows[0]||null;
  const choices=resource.data?['training','validation'].flatMap(role=>resource.data[s.treatment].final_predictions[role].map(r=>[`${role}:${r.row_id}`,`${role==='training'?'Training':'Validation'} row ${r.row_id}`])):[[`${s.role}:${s.selected}`,`Row ${s.selected}`]];
  return <FlowLab id="diagnostics-d22" label="Inspect one final row output"><div ref={ref} data-drawing="D22">
    {resource.data&&selected?<FinalRowDrawing row={selected} role={s.role} treatment={s.treatment} seed={s.seed}/>:<FileState resource={resource}/>}
    <FlowControls><DiagnosticSelect label="Training targets" value={s.treatment} onChange={treatment=>update({treatment})} options={treatmentOptions}/></FlowControls>
    <FlowControls><DiagnosticSelect label="Initialization seed" value={s.seed} onChange={v=>update({seed:Number(v)})} options={seedOptions}/></FlowControls>
    <FlowControls><DiagnosticSelect label="CSV row" value={`${s.role}:${selected?.row_id??s.selected}`} disabled={!resource.data} onChange={value=>{const[role,id]=value.split(':');update({role,selected:Number(id)});}} options={choices}/><button onClick={()=>setS(rowInitial)}>Reset</button></FlowControls>
    {selected&&<FlowReadout>Row {selected.row_id}: true {selected.original_target}, training target {selected.supplied_target}, predicted {selected.predicted_class} (p = {f(selected.probabilities[selected.predicted_class])}).</FlowReadout>}
    {resource.data&&selected&&<Table caption={`All 13 raw features of CSV row ${selected.row_id}`} headers={['Feature','Value']} rows={diagnosticFeatureNames.map((name,i)=>[name,f(study.rawRows.find(r=>r.id===selected.row_id).features[i])])}/>}
  </div></FlowLab>;
}
export function DiagnosticsWineTableView() {
  const[s,setS]=useState(rowInitial),resource=useRecordedFile(`wine-seed-${s.seed}.json`),ref=useVisibleEvidence(resource),update=fields=>setS(old=>({...old,...fields}));
  const rows=resource.data?.[s.treatment].final_predictions[s.role]||[];
  const sorted=[...rows].sort((a,b)=>s.sort==='error'?Number(b.predicted_class!==b.original_target)-Number(a.predicted_class!==a.original_target)||a.row_id-b.row_id:a.row_id-b.row_id);
  const errors=rows.filter(r=>r.predicted_class!==r.original_target).length;
  return <FlowLab id="diagnostics-d22-table" label="Table of every final row"><div ref={ref} data-drawing="D22-table">
    <FlowControls><DiagnosticSelect label="Table order" value={s.sort} onChange={sort=>update({sort})} options={[["id","By CSV row ID"],["error","True-target errors first"]]}/><DiagnosticSelect label="Training targets" value={s.treatment} onChange={treatment=>update({treatment})} options={treatmentOptions}/><DiagnosticSelect label="Data role" value={s.role} onChange={role=>update({role})} options={roleOptions}/><DiagnosticSelect label="Initialization seed" value={s.seed} onChange={v=>update({seed:Number(v)})} options={seedOptions}/></FlowControls>
    {resource.data?<><FlowReadout>{rows.length} {s.role} rows, {treatmentName[s.treatment]} targets, seed {s.seed}: {errors} wrong on the true targets.</FlowReadout><Table caption={`Every final ${s.role} row, ${treatmentName[s.treatment]} targets, seed ${s.seed}, after update 400`} headers={['CSV ID','True target','Training target','Predicted','P0','P1','P2','Loss, training target','Loss, true target']} rows={sorted.map(r=>[r.row_id,r.original_target,r.supplied_target,r.predicted_class,...r.probabilities.map(f),f(-Math.log(r.probabilities[r.supplied_target])),f(-Math.log(r.probabilities[r.original_target]))])}/></>:<FileState resource={resource}/>}
  </div></FlowLab>;
}

/* ---------------------------------------------------------------- recorded pairs */

export function DiagnosticsRecordedPairsView() {
  const initial={seeds:[3,19],update:73,metric:'validation_loss',same:false};
  const[s,setS]=useState(initial),resource=useRecordedFile('wine-pairs.json'),ref=useVisibleEvidence(resource),direction=s.metric==='validation_loss'?'smaller':'larger';
  const pairs=resource.data?recordedDiagnosticPairs(resource.data,s.seeds,s.update,s.metric,s.same):[],trace=pairs.length?pairTrace(pairs,direction):null;
  const toggle=seed=>setS(old=>{const included=old.seeds.includes(seed);return included&&old.seeds.length===1?old:{...old,seeds:included?old.seeds.filter(v=>v!==seed):[...old.seeds,seed].sort((a,b)=>a-b)};});
  return <FlowLab id="diagnostics-d23" label="Choose a paired recorded comparison"><div ref={ref} data-drawing="D23">
    {trace?<DiagnosticPairDrawing trace={trace} unit={s.metric==='validation_loss'?'nats per row':'fraction correct'}/>:<FileState resource={resource}/>}
    <FlowControls><DiagnosticNumber label="Completed update" value={s.update} min={0} max={400} integer onChange={update=>setS(old=>({...old,update}))}/></FlowControls>
    <FlowControls>{[3,7,19].map(seed=><DiagnosticCheck key={seed} label={`Include seed ${seed}`} checked={s.seeds.includes(seed)} disabled={s.seeds.length===1&&s.seeds.includes(seed)} onChange={()=>toggle(seed)}/>)}<DiagnosticCheck label="Compare the clean run with itself" checked={s.same} onChange={same=>setS(old=>({...old,same}))}/><button onClick={()=>setS(initial)}>Reset</button></FlowControls>
    <FlowControls><DiagnosticSelect label="Recorded metric" value={s.metric} onChange={metric=>setS(old=>({...old,metric}))} options={[["validation_loss","Validation loss"],["validation_accuracy","Validation accuracy"],["training_accuracy","Training accuracy"]]}/></FlowControls>
    {trace&&<FlowReadout>Mean B − A {f(trace.mean)}; sample SD {f(trace.sd)}.</FlowReadout>}
    {trace&&<DiagnosticSpreadDrawing trace={trace}/>}
  </div></FlowLab>;
}
