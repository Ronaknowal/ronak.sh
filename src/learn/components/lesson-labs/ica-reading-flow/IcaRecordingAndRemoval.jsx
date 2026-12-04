import React, { useEffect, useRef, useState } from 'react';
import { Figure, Controls, Numeric, Select, Readout, Panels, Matrix, Plane, Trace, C, number, vector } from './IcaDrawingElements.jsx';
import { RankPlane } from './IcaFoundations.jsx';
import { add, leakage, calibrate } from './ica-models.mjs';

export const assetBase = '/learn-code/independent-component-analysis-ica/';
let recordRequest;
function getRecord() {
  if (!recordRequest) recordRequest = Promise.all(['ica_recording_results.json','r01-first20s.csv'].map(name=>fetch(assetBase+name).then(response=>{if(!response.ok)throw Error('Recording data unavailable');return name.endsWith('.json')?response.json():response.text();}))).then(([record,csv])=>({record,rows:csv.trim().split(/\r?\n/).slice(1).map(row=>row.split(',').map(Number))})).catch(error=>{recordRequest=null;throw error;});
  return recordRequest;
}
// Two abdominal channels over the training seconds, before and after a two-channel population whitening.
// The whitening here is computed in the browser for this picture only; it is not the four-channel fit.
function trainingScatter(rows) {
  const train=rows.slice(0,12000).map(row=>[calibrate(row[1]),calibrate(row[2])]);
  const n=train.length, mean=[0,1].map(j=>train.reduce((sum,row)=>sum+row[j],0)/n);
  const c=train.map(row=>[row[0]-mean[0],row[1]-mean[1]]);
  const a=c.reduce((s,r)=>s+r[0]*r[0],0)/n, b=c.reduce((s,r)=>s+r[0]*r[1],0)/n, d=c.reduce((s,r)=>s+r[1]*r[1],0)/n;
  const half=(a+d)/2, root=Math.sqrt(((a-d)/2)**2+b*b), l1=half+root, l2=half-root;
  const theta=.5*Math.atan2(2*b,a-d), v1=[Math.cos(theta),Math.sin(theta)], v2=[-Math.sin(theta),Math.cos(theta)];
  const white=c.map(r=>[(r[0]*v1[0]+r[1]*v1[1])/Math.sqrt(l1),(r[0]*v2[0]+r[1]*v2[1])/Math.sqrt(l2)]);
  const every=40, pick=list=>list.filter((_,i)=>i%every===0);
  return {raw:pick(c),white:pick(white),mean,cov:[[a,b],[b,d]],shown:Math.ceil(n/every)};
}
function Scatter({label,points,unit,limit}) {
  const x=v=>44+240*(v+limit)/(2*limit), y=v=>254-240*(v+limit)/(2*limit);
  return <div><p>{label}</p><svg viewBox="0 0 328 300" role="img" aria-label={`${label}; ${points.length} training rows; both axes from ${-limit} to ${limit} ${unit}.`}>
    <line x1="44" x2="284" y1={y(0)} y2={y(0)} stroke={C.dim}/><line x1={x(0)} x2={x(0)} y1="14" y2="254" stroke={C.dim}/>
    <rect x="44" y="14" width="240" height="240" fill="none" stroke="#333"/>
    {points.map(([a,b],i)=>Math.abs(a)<=limit&&Math.abs(b)<=limit&&<circle key={i} cx={x(a)} cy={y(b)} r="1.8" fill={C.neutral} opacity=".7"/>)}
    {[-limit,0,limit].map(v=><g key={v}><text x={x(v)} y="276" textAnchor="middle">{number(v,0)}</text><text x="37" y={y(v)+5} textAnchor="end">{number(v,0)}</text></g>)}
  </svg><p className="ica-axis">Horizontal: first coordinate; vertical: second coordinate; {unit}. Points outside the square are not drawn.</p></div>;
}
function MeasuredChannels({data}) {
  const {record,rows}=data;
  const start=16000,length=40,window=rows.slice(start,start+length);
  const domain=[Math.min(...window.flat()),Math.max(...window.flat())];
  const scatter=trainingScatter(rows);
  const outside=scatter.raw.filter(([a,b])=>Math.abs(a)>60||Math.abs(b)>60).length;
  return <Figure id="D29" equivalent={`Simultaneous r01 ADC samples 16000–16039 are drawn in five aligned lanes. The direct reference is used only for diagnosis; the four abdomen channels alone enter fitting. The first row is (−257,77,−272,41,−55) ADC counts. Below, abdomen channels 1 and 2 over the twelve training seconds (every 40th row) are drawn centered in microvolts, then whitened to unit covariance.`}>
    <div className="ica-aligned-traces">{record.channels.map((name,j)=><Trace key={name} label={`${name}: ADC counts${j===0?' — reference only':''}`} values={window.map(row=>row[j])} color={j===0?C.query:C.neutral} domain={domain} selected={0} xLabel={`sample ${start} to ${start+length-1}; at 1000 Hz`}/>)}</div>
    <Matrix name="all five synchronized channels; exact ADC counts" headers={record.channels} rows={[rows[0],rows[16000]]} rowLabels={['sample 0','sample 16000']}/>
    <p>r01: 20,000 rows at 1,000 Hz. <a href={assetBase+'r01-first20s.csv'}>Complete CSV</a> and <a href={assetBase+'data-provenance.md'}>ODC-By attribution/calibration</a>. Jezewski and colleagues, 2012; extract retrieved 12 September 2026.</p>
    <Panels><Scatter label="abdomen 1 vs abdomen 2, training rows, centered" points={scatter.raw} unit="microvolts" limit={60}/><Scatter label="the same rows after two-channel whitening" points={scatter.white} unit="white units" limit={6}/></Panels>
    <p className="ica-exact">{scatter.shown} of 12,000 training rows (every 40th). Training mean ({number(scatter.mean[0],2)}, {number(scatter.mean[1],2)}) µV; covariance [[{number(scatter.cov[0][0],1)}, {number(scatter.cov[0][1],1)}], [{number(scatter.cov[1][0],1)}, {number(scatter.cov[1][1],1)}]] µV². {outside} centered rows fall outside ±60 µV. This two-channel whitening is computed in your browser for the picture only; the lesson's comparison uses the four-channel fit in ica_recording.py.</p>
  </Figure>;
}
function RecordedSplit() {
  const t=v=>40+v*17;
  return <Figure id="D30" equivalent="ADC endpoints convert counts to microvolts. Training [0,12), development [12,16) and later evaluation [16,20) seconds stay distinct. The direct reference is used only in development and later evaluation. The fitted numeric arrays were not saved.">
    <svg className="ica-timeline" viewBox="0 0 340 420" role="img" aria-label="Vertical time axis from 0 to 20 seconds: training 0 to 12, development 12 to 16, later evaluation 16 to 20. The direct reference joins only the last two parts.">
      <line x1="70" x2="70" y1={t(0)} y2={t(20)} stroke={C.dim}/>
      {[[0,12,C.neutral],[12,16,C.source1],[16,20,C.source2]].map(([a,b,color])=><rect key={a} x="60" width="20" y={t(a)} height={(b-a)*17} fill={color}/>)}
      {[0,12,16,20].map(value=><g key={value}><line x1="52" x2="88" y1={t(value)} y2={t(value)} stroke={C.focus}/><text x="46" y={t(value)+5} textAnchor="end">{value} s</text></g>)}
      <text x="96" y={t(5)}>training rows 0–11999:</text><text x="96" y={t(5)+20}>four abdomen channels</text><text x="96" y={t(5)+40}>→ fit mean, scale, K, W</text>
      <text x="96" y={t(13.6)}>development</text><text x="96" y={t(13.6)+19}>12000–15999: choose</text>
      <text x="96" y={t(17.6)}>later 16000–19999:</text><text x="96" y={t(17.6)+19}>evaluate once</text>
      <line x1="300" x2="300" y1={t(12)} y2={t(20)} stroke={C.query} strokeWidth="2" strokeDasharray="5 4"/>
      {[14,18].map(v=><path key={v} d={`M300,${t(v)} L282,${t(v)}`} stroke={C.query} strokeDasharray="3 3"/>)}
      <text x="318" y={t(12)-12} textAnchor="end" fill={C.query}>direct reference</text>
    </svg>
    <Panels><Matrix name="header endpoint calibration" headers={['ADC counts','microvolts']} rows={[[-32768,-3276.8],[32767,3276.8],[-257,-25.650391]]} rowLabels={['minimum','maximum','sample 16000 reference']}/>
    <Matrix name="fitted shapes; numeric arrays not saved" headers={['shape','numeric values']} rows={[["4","not saved"],["4×4","not saved"],["4×4","not saved"],["4×4","not saved"],["4×4","not saved"]]} rowLabels={['channel mean / scaler','whitener K','white rows W','raw B','decoder']}/></Panels>
    <p>Microvolts = (count + 32768) × 6553.6 / 65535 − 3276.8. Running the fit again gives a fresh fit with its own arrays; it does not recover arrays that were never saved.</p>
  </Figure>;
}
// Three lanes of signed development correlations, one per representation; the inspected coordinate is amber.
function CandidateLanes({results,selected}) {
  const H=104, X=k=>120+k*58, unit=150;
  return <svg className="ica-lanes" viewBox={`0 0 340 ${results.length*H+30}`} role="img" aria-label={results.map((r,i)=>`${r.method}: ${r.development.map(v=>number(v,3)).join(', ')}; inspected coordinate ${selected[i]}`).join('. ')}>
    {results.map((result,i)=>{const top=i*H, axis=top+66;return <g key={result.method}>
      <text x="6" y={top+18}>{result.method}: development correlation</text>
      {[.2,-.2].map(v=><g key={v}><line x1="96" x2="310" y1={axis-v*unit} y2={axis-v*unit} stroke="#333" strokeDasharray="3 3"/><text x="88" y={axis-v*unit+5} textAnchor="end">{number(v,1)}</text></g>)}
      <line x1="96" x2="310" y1={axis} y2={axis} stroke={C.dim}/><text x="88" y={axis+5} textAnchor="end">0</text>
      {result.development.map((v,k)=>{const on=selected[i]===k+1;return <g key={k}><line x1={X(k)} x2={X(k)} y1={axis} y2={axis-v*unit} stroke={on?C.source1:C.neutral} strokeWidth="4"/><circle cx={X(k)} cy={axis-v*unit} r={on?6:4} fill={on?C.source1:C.neutral} stroke={on?C.focus:'none'} strokeWidth="2"/></g>;})}
    </g>;})}
    {[1,2,3,4].map(k=><text key={k} x={X(k-1)} y={results.length*H+18} textAnchor="middle">{k}</text>)}
    <text x="88" y={results.length*H+18} textAnchor="end">coord.</text>
  </svg>;
}
function CandidateEvidence({data}) {
  const {results}=data.record;
  const [selected,setSelected]=useState([3,4,2]);
  return <Figure id="D31" equivalent="All twelve development signed correlations are visible. The development choices raw 3, PCA 4 and ICA 2 have later absolute correlations .119806, .450178 and .343966. Other candidates have no saved later score.">
    <CandidateLanes results={results} selected={selected}/>
    <Controls id="L10" reset={()=>setSelected([3,4,2])}>{results.map((result,i)=><Select key={result.method} label={`${result.method} candidate`} value={selected[i]} options={[1,2,3,4].map(v=>[v,`coordinate ${v}`])} onChange={v=>setSelected(previous=>previous.map((old,j)=>j===i?Number(v):old))}/>)}</Controls>
    <ul className="ica-exact ica-inspected">{results.map((result,i)=><li key={result.method}>{result.method} coordinate {selected[i]}: development {number(result.development[selected[i]-1],6)}; later <strong>{selected[i]===result.chosen?number(result.testSigned,6):'unavailable — not saved'}</strong></li>)}</ul>
    <Readout>Later comparison for the development choices: raw <strong>.119806</strong>, PCA <strong>.450178</strong>, ICA <strong>.343966</strong>. PCA−ICA=.106212; ICA−raw=.224160. ICA used 14 iterations. Changing inspection never fills missing scores.</Readout>
    <Matrix name="development selections; one-record waveform diagnostic" headers={['selected coordinate','development signed','later signed / absolute']} rows={results.map(result=>[result.chosen,result.development[result.chosen-1],`${number(result.testSigned,6)} / ${number(result.testAbs,6)}`])} rowLabels={results.map(result=>result.method)}/>
  </Figure>;
}
function SavedEnvelopes({data}) {
  const {record}=data,{trace}=record;
  const all=Object.values(trace.series).flat(2), lo=Math.min(...all),hi=Math.max(...all);
  const names=['reference','channel','PCA','ICA'];
  const yy=v=>124-(v-lo)/(hi-lo)*104;
  return <Figure id="D32" equivalent="Four saved 500-bin min/max envelopes span 16–18 seconds, four samples per bin, using interval display z-scores and development-aligned polarity. The separate twenty-row window has reference/channel microvolts and PCA/ICA arbitrary units.">
    <div className="ica-aligned-traces">{names.map(name=><div key={name}><p>{name}: saved min/max, interval display z-score</p><svg viewBox="0 0 360 160" className="ica-envelope" role="img" aria-label={`${name}, 500 min/max segments from 16 to 18 seconds, common z-score domain ${number(lo,1)} to ${number(hi,1)}`}>
      <line x1="52" x2="352" y1={yy(0)} y2={yy(0)} stroke={C.dim}/>
      {trace.series[name].map(([minimum,maximum],i)=><line key={i} x1={52+(i+.5)*300/500} x2={52+(i+.5)*300/500} y1={yy(minimum)} y2={yy(maximum)} stroke={name==='reference'?C.query:C.neutral} strokeWidth=".8"/>)}
      {[lo,0,hi].map(value=><text key={value} x="44" y={yy(value)+5} textAnchor="end">{number(value,1)}</text>)}
      {[16,17,18].map(value=><text key={value} x={52+(value-16)*150} y="150" textAnchor={value===16?'start':value===18?'end':'middle'}>{value} s</text>)}
    </svg></div>)}</div>
    <Matrix name="exact saved window" headers={['seconds','reference µV','raw channel µV','PCA arbitrary','ICA arbitrary']} rows={record.window.map(row=>[row.second,row.reference,row.channel,row.PCA,row.ICA])} rowLabels={record.window.map(row=>`sample ${row.sample}`)}/>
    <p>Envelope normalization is local to the shown interval, separate from fitted model normalization. The twenty exact rows 16000–16019 keep their own units. The fitted operator arrays and other candidates' later scores were not saved.</p>
  </Figure>;
}
function ScoreColumn() {
  return <Figure id="D33" equivalent="Unmixing row reads one source score from channels; decoder column spreads that score across all channels. Scores 3 and −4 times column (3,1) give whole contributions (9,3) and (−12,−4). This outer product is query rows × channels.">
    <Panels><Plane label="unmixing row b₁=(.5,−.5) reads x=(5,−1)" domain={[-2,6]} points={[{id:'Q',value:[5,-1],color:C.query}]} vectors={[{end:[.5,-.5],label:'unmixing row; reading 3'}]}/>
    <Plane label="decoder column a₁=(3,1) spreads source score" domain={[-13,13]} vectors={[{end:[3,1],label:'decoder column a₁'},{end:[9,3],color:C.source1,label:'score 3 → whole contribution'},{end:[-12,-4],color:C.source2,label:'score −4 → whole contribution'}]}/>
    <Matrix name="outer product score[:,j] × decoder[:,j]ᵀ" headers={['source score','channel 1 contribution','channel 2 contribution']} rows={[[3,9,3],[-4,-12,-4]]} rowLabels={['query 1','query 2']}/></Panels>
  </Figure>;
}
function Cancellation() {
  return <Figure id="D34" equivalent="Whole channel contributions (9,3) + (−4,−4) = (5,−1). Removing the first leaves (−4,−4). Squared norms 90+32 include cross term −96, so observation squared norm is 26, not an additive percentage split.">
    <Panels><Plane label="head-to-tail addition; equal constructed channel units" domain={[-5,11]} vectors={[{end:[9,3],color:C.source1,label:'c₁ = 3(3,1)'},{end:[-4,-4],color:C.source2,label:'c₂ = −4(1,1)'},{start:[9,3],end:[5,-1],color:C.source2,label:'translated c₂'},{end:[5,-1],label:'observed x'}]}/>
      <Plane label="remove c₁: whole vector subtraction" domain={[-5,11]} vectors={[{end:[5,-1],label:'observed x'},{start:[5,-1],end:[-4,-4],color:C.residual,label:'subtract c₁'},{end:[-4,-4],color:C.source2,label:'remaining c₂'}]}/></Panels>
    <Matrix name="cancellation and compensated removal" headers={['value']} rows={[[90],[32],[-96],[26],["(−6) × (−1.5,−.5) = (9,3)"]]} rowLabels={['||c₁||²','||c₂||²','2 c₁ᵀc₂','||x||²','source 1 ×−2 / column ÷−2']}/>
  </Figure>;
}
function LeakageRemoval() {
  const [epsilon,setEpsilon]=useState(.2),model=leakage(epsilon);
  return <Figure id="D35" equivalent={`Constructed nuisance b=−3 and desired q=2 form b′=${number(model.mixed)} at leakage ε=${number(epsilon)}. Extra removed contribution ${vector(model.extra)}; cleaned error ${vector(model.error)}. Nuisance-only subtraction remains at ε=0.`}>
    <Plane label="whole removed channel contributions" domain={[-7,7]} vectors={[{end:model.nuisance,color:C.neutral,label:'nuisance b (2,−1)'},{end:model.extra,color:C.source1,label:'undesired εq (2,−1)'},{start:model.nuisance,end:add(model.nuisance,model.extra),color:C.source1,label:'extra appended to nuisance'}]}/>
    <Controls id="L11" reset={()=>setEpsilon(.2)}><Numeric label="Constructed leakage ε" value={epsilon} onChange={setEpsilon} min={0} max={.5}/></Controls>
    <Readout>Extra removed <strong>{vector(model.extra)}</strong>; remaining error <strong>{vector(model.error)}</strong>. {epsilon===0?'Desired-signal loss is exactly zero, while nuisance subtraction still occurs.':'Removing a mixed coordinate also removes desired signal.'} This is constructed leakage, with no known r01 source truth.</Readout>
    <Panels><Trace label="score pieces before spreading through decoder (2,−1)" values={[-3,2*epsilon,model.mixed]} ids={['b','εq','b′']} domain={[-3.5,1.5]} stems/>
      <Plane label="remaining error relative to nuisance-only removal" domain={[-3,3]} vectors={[{end:model.error,color:C.residual,label:'cleaned − ideal-cleaned'}]}/></Panels>
  </Figure>;
}
function ResidualPolicy() { return <RankPlane id="D36" query={[1,2,3]} restoration/>; }
const drawings={D29:MeasuredChannels,D30:RecordedSplit,D31:CandidateEvidence,D32:SavedEnvelopes,D33:ScoreColumn,D34:Cancellation,D35:LeakageRemoval,D36:ResidualPolicy};
export default function IcaRecordingAndRemoval({id}) {
  const ref=useRef(null),[data,setData]=useState(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
  const needsData=['D29','D31','D32'].includes(id);
  useEffect(()=>{
    if(!needsData)return;
    let active=true;
    const load=()=>getRecord().then(value=>{if(active){setData(value);setError('');}}).catch(()=>{if(active)setError('The recording could not load.');});
    if(!('IntersectionObserver' in window)){load();return()=>{active=false;};}
    const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){load();observer.disconnect();}},{rootMargin:'600px'});
    observer.observe(ref.current);
    return()=>{active=false;observer.disconnect();};
  },[needsData,attempt]);
  const Drawing=drawings[id];
  return <div ref={ref} className="ica-record-slot">{needsData&&!data?<div data-ica-pending={id}><p role={error?'alert':'status'}>{error||'The recording drawing loads automatically here as you read.'}</p>{error&&<button type="button" onClick={()=>setAttempt(v=>v+1)}>Retry loading the recording</button>}</div>:<Drawing data={data}/>}</div>;
}
