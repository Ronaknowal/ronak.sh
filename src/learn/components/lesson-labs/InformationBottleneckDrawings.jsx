import {Fragment} from 'react';
import {bottleneckRepresentation,bottleneckIterations,bottleneckCurve,bottleneckConverged} from '../../data/mutual-information-models.js';
import {klNats} from '../../data/information-reading-models.js';
import {useInvestigation,useIteration} from './InformationReadingState.jsx';
import {Figure,Panels,Table,Strip,Range,Select,Controls,Plot,ink,number} from './InformationReadingPrimitives.jsx';
import {Stacks,Graph,Key,CellGrid,SlabStack,yColors,codeColors,short,useBox} from './InformationDrawingKit.jsx';

const names=['00','01','10','11'],modes=['constant','signal','nuisance','both','noisy'];
const modeNames={constant:'constant',signal:'keep S',nuisance:'keep N',both:'keep both',noisy:'noisy S'};
const candidates={constant:['neutral','circle'],signal:['amber','triangle'],nuisance:['blue','square'],both:['lavender','diamond'],noisy:['coral','cross']};
const initial=()=>bottleneckIterations(3,0,'signal',.1).current;
const PanelLabel=({children})=><p className="ir-panel-label">{children}</p>;
const Readout=({children})=><p className="ir-lab-readout" aria-live="polite">{children}</p>;
const inputNodes=()=>names.map((n,x)=>({id:'x'+x,label:`X=${n}`,sub:`S=${n[0]}, N=${n[1]}`}));
const codeNodes=(m)=>m.pZ.map((p,z)=>({id:'z'+z,label:`Z${z}`,sub:`mass ${short(p)}`,color:codeColors[z%codeColors.length],shape:z%2?'diamond':'circle'}));

export function SignalRecords(){return <Figure id="M22"><div className="ir-input-grid" role="img" aria-label="Four equally likely inputs arranged by signal bit S (rows) and nuisance bit N (columns); the label law depends only on S: (.9,.1) when S=0 and (.1,.9) when S=1">
  <span className="ir-axis-corner">S ↓ · N →</span><span className="ir-axis-head">N=0</span><span className="ir-axis-head">N=1</span>
  {[0,1].map(sv=><Fragment key={sv}><span className="ir-axis-head">S={sv}</span>{[0,1].map(nv=><div key={`${sv}${nv}`} className="ir-input-cell"><strong>X={sv}{nv}</strong><span>p = .25</span><Strip label="label law" values={sv?[.1,.9]:[.9,.1]}/></div>)}</Fragment>)}
</div></Figure>;}

// Where a panel is narrower than the graph needs (phone, large text), each
// input's encoder row is drawn as a codeword strip instead, so the four inputs
// stay in one column and no edge runs behind a node.
function EncoderMap({mode,m}){const [ref,probe,{w,f}]=useBox(),narrow=w<17*f;
  return <div ref={ref}><span ref={probe} className="ir-rem-probe" aria-hidden="true"/>{narrow?m.encoder.map((r,x)=><Strip key={x} label={`X=${names[x]} sends to`} values={r} names={r.map((_,z)=>'Z'+z)} colors={r.map((_,z)=>codeColors[z%codeColors.length])}/>):<Graph minColumnRem={6} label={`${modeNames[mode]} encoder from the four inputs to ${m.pZ.length} codeword${m.pZ.length>1?'s':''}`} columns={[inputNodes().map((n,x)=>({...n,sub:mode==='noisy'?m.encoder[x].map((v,z)=>`Z${z} ${short(v)}`).join(' · '):undefined})),codeNodes(m)]} edges={m.encoder.flatMap((r,x)=>r.flatMap((v,z)=>v?[{from:'x'+x,to:'z'+z,color:codeColors[z%codeColors.length],dashed:v<.5}]:[]))}/>}</div>;}
export function RepresentationMaps(){return <Figure id="M23"><Panels>{modes.map(mode=>{const m=bottleneckRepresentation(mode);return <div key={mode}><PanelLabel>{modeNames[mode]}</PanelLabel>
  <EncoderMap mode={mode} m={m}/>
  {m.decoder.map((r,z)=><Strip key={z} codeword={z} label={`labels inside Z${z}`} values={r}/>)}</div>;})}</Panels></Figure>;}

export function RateRelevance(){return <Figure id="M24"><Stacks max={2} rows={modes.flatMap(mode=>{const m=bottleneckRepresentation(mode),c=ink[candidates[mode][0]];return [{name:`${modeNames[mode]}: R`,segments:[{value:m.rate,color:c,label:'R'}]},{name:`${modeNames[mode]}: T`,segments:[{value:m.relevance,color:c,label:'T',dashed:true}]}];})} label="Rate R and relevance T for the five encoders on one 0 to 2 bit scale" keyItems={[[ink.neutral,'solid bar: rate R = I(X;Z)'],[ink.neutral,'dashed bar: relevance T = I(Y;Z)',true]]}/></Figure>;}

export function RepresentationPlane(){const [s,set,reset]=useInvestigation('plane'),m=bottleneckRepresentation(s.mode,s.noise,.1,s.beta),points=modes.map(mode=>({mode,...bottleneckRepresentation(mode,s.noise,.1,s.beta)})),curve=bottleneckCurve(.1,s.beta);
  return <Figure id="M25"><Plot domain={[0,2.2]} range={[0,1]} xLabel="Rate R (bits)" yLabel="Relevance T (bits)" description="Five encoders as points; the dashed coral curve is the noisy-signal family; the dashed grey line has constant objective through the selected encoder">{({line,path,mark})=><>{path(curve.map(v=>[v.rate,v.relevance]),'coral',{strokeDasharray:'6 4'})}{s.beta===0?line([m.rate,0],[m.rate,1],'neutral',{strokeDasharray:'4 4'}):line([Math.max(0,m.objective),Math.max(0,-m.objective/s.beta)],[Math.min(2.2,s.beta+m.objective),Math.min(1,(2.2-m.objective)/s.beta)],'neutral',{strokeDasharray:'4 4'})}{points.map(p=><g key={p.mode}>{mark([p.rate,p.relevance],{color:candidates[p.mode][0],shape:candidates[p.mode][1],selected:p.mode===s.mode,label:modeNames[p.mode],dy:p.mode==='noisy'?1.5:-.9,dx:p.mode==='constant'?.4:p.mode==='both'?-.4:p.mode==='noisy'?.9:0,anchor:p.mode==='constant'?'start':p.mode==='both'?'end':'middle'})}</g>)}</>}</Plot>
    <Table caption="Encoder, marker, coordinates and objective" headers={['Encoder','R','T','J = R − βT']} rows={points.map(p=>[<span style={{color:ink[candidates[p.mode][0]]}}>{modeNames[p.mode]} ({candidates[p.mode][1]})</span>,short(p.rate),short(p.relevance),short(p.objective)])}/>
    <Readout>{s.beta===0?'β = 0: J = R, so lines of equal objective are vertical.':<>Equal-J line through {modeNames[s.mode]} has slope 1/β = {short(1/s.beta)}; its J = <strong>{short(m.objective)}</strong>.</>}</Readout>
    <Controls><Select label="Encoder" value={s.mode} options={modes.map(v=>[v,modeNames[v]])} onChange={mode=>set({mode})}/><Range label="Relevance weight β" value={s.beta} max={12} step={.25} onChange={beta=>set({beta})}/>{s.mode==='noisy'&&<Range label="Noisy-S flip probability" max={.5} value={s.noise} onChange={noise=>set({noise})}/>}</Controls>
    <button onClick={reset}>Reset to keep S at β = 3</button></Figure>;}

export function TrivialRegime(){return <Figure id="M26"><Plot domain={[0,2]} range={[0,2]} equal xLabel="R (bits)" yLabel="T (bits)" description="Shaded region 0 ≤ T ≤ R allowed by data processing; four deterministic encoders plotted inside it">{({polygon,line,mark})=><>{polygon([[0,0],[2,0],[2,2]],'lavender')}{line([0,0],[2,2],'neutral')}{modes.slice(0,4).map(mode=>{const m=bottleneckRepresentation(mode);return <g key={mode}>{mark([m.rate,m.relevance],{color:candidates[mode][0],shape:candidates[mode][1],label:modeNames[mode],dy:-.8,dx:mode==='constant'?.4:mode==='both'?-.4:0,anchor:mode==='constant'?'start':mode==='both'?'end':'middle'})}</g>;})}</>}</Plot><Key items={[[ink.lavender,'shaded: T ≤ R, required by data processing'],[ink.neutral,'line T = R']]}/></Figure>;}

// Where there is room this is a graph whose edge widths carry the masses. On a
// narrow page the same masses are drawn as bars on one scale, so the two
// codeword totals stay in view instead of sliding off to the side.
export function AssignedMass(){const m=initial(),[ref,probe,{w,f}]=useBox(),narrow=w<22*f;
  const graph=<Graph label="Each input's probability .25 times its encoder row gives the mass sent to each codeword; Z0 collects .475 and Z1 .525" columns={[inputNodes().map((n,x)=>({...n,sub:[`.25 × (${m.encoder[x].map(v=>short(v)).join(', ')})`,`= (${m.pXZ[x].map(v=>short(v)).join(', ')})`]})),codeNodes(m)]} edges={m.pXZ.flatMap((r,x)=>r.map((mass,z)=>({from:'x'+x,to:'z'+z,color:codeColors[z],weight:mass*4})))}/>;
  const bars=<Stacks max={.55} unit="probability mass" label="Each input's mass .25 splits between the codewords; summing the light parts gives Z0 .475 and the dark parts Z1 .525" rows={[...m.pXZ.map((r,x)=>({name:`X=${names[x]}: .25 × (${m.encoder[x].map(v=>short(v)).join(', ')})`,segments:r.map((mass,z)=>({value:mass,color:codeColors[z],label:`to Z${z}`,text:short(mass)}))})),...m.pZ.map((p,z)=>({name:`Z${z} collects`,segments:[{value:p,color:codeColors[z],label:`Z${z}`,text:short(p)}]}))]} ticks={[0,.25,.5]} keyItems={[[codeColors[0],'mass sent to Z0'],[codeColors[1],'mass sent to Z1']]}/>;
  return <Figure id="M27"><div ref={ref}><span ref={probe} className="ir-rem-probe" aria-hidden="true"/>{narrow?bars:<>{graph}<Key items={[[codeColors[0],'edges into Z0'],[codeColors[1],'edges into Z1'],[ink.neutral,'line width grows with the mass carried']]}/></>}</div></Figure>;}

export function DecoderMixture(){const m=initial();return <Figure id="M28">{[0,1].map(z=><div key={z}><PanelLabel>Codeword Z{z}: collect, regroup by label, then divide by {short(m.pZ[z])}</PanelLabel>
  <Stacks max={.55} rows={[{name:'by source',segments:m.pXZ.map((r,x)=>({value:r[z],color:['#d8d8d2','#aeaea8','#86867f','#626260'][x],label:names[x]}))},{name:'each split by label',segments:m.pXZ.flatMap((r,x)=>m.pYGivenX[x].map((p,y)=>({value:r[z]*p,color:yColors[y],label:'Y'+y,text:''})))},{name:'regrouped by label',segments:m.pZY[z].map((v,y)=>({value:v,color:yColors[y],label:'Y'+y}))}]} unit="probability mass"/>
  <Stacks max={1} rows={[{name:`p(Y|Z${z})`,segments:m.decoder[z].map((v,y)=>({value:v,color:yColors[y],label:'Y'+y}))}]} unit=""/>
</div>)}</Figure>;}

export function PredictiveDistortion(){const m=initial(),d=m.decoder.map(q=>klNats(m.pYGivenX[0],q));return <Figure id="M29"><Panels>
  <Strip label="Input X=00: its label law" values={m.pYGivenX[0]}/>{m.decoder.map((r,z)=><Strip key={z} codeword={z} label={`Codeword Z${z}: current label law`} values={r}/>)}
</Panels><Stacks max={.8} unit="nats" rows={d.map((v,z)=>({name:`d(00, Z${z})`,segments:[{value:v,color:codeColors[z],label:'KL'}]}))}/>
<Table caption="Predictive distortion d(x, z) for every input and codeword, in nats" headers={['X','Z0','Z1']} rows={m.pYGivenX.map((p,x)=>[names[x],...m.decoder.map(q=>short(klNats(p,q)))])}/></Figure>;}

export function RowUpdate(){return <Figure id="M30"><Stacks max={1} unit="" rows={[{name:'reference r',segments:[{value:.25,color:codeColors[0],label:'Z0'},{value:.75,color:codeColors[1],label:'Z1'}]},{name:'r × exp(−2d)',segments:[{value:.25,color:codeColors[0],label:'Z0'},{value:.1875,color:codeColors[1],label:'Z1'}]},{name:'÷ .4375',segments:[{value:4/7,color:codeColors[0],label:'Z0'},{value:3/7,color:codeColors[1],label:'Z1'}]}]} label="Gibbs row update: reference (.25, .75); multiplied by exp(−2d) with d = (0, ln 2) gives (.25, .1875); dividing by .4375 gives (4/7, 3/7)"/></Figure>;}

function EncoderState({m,title}){return <div><PanelLabel>{title}</PanelLabel>{m.encoder.map((r,x)=><Strip key={x} label={`q(Z | X=${names[x]})`} values={r} names={['Z0','Z1']} colors={[codeColors[0],codeColors[1]]}/>)}{m.decoder.map((r,z)=><Strip key={'d'+z} codeword={z} label={`decoder p(Y|Z${z}), mass ${short(m.pZ[z])}`} values={r}/>)}<p className="ir-lab-readout">R {short(m.rate)} · T {short(m.relevance)} · J <strong>{short(m.objective)}</strong> bits</p></div>;}
export function FiniteUpdate(){const [s,set,reset]=useInvestigation('iteration'),traces=useIteration(),m=traces.chosen.rows[s.step],next=s.step<40?traces.chosen.rows[s.step+1]:null;
  return <Figure id="M31"><Panels><EncoderState m={m} title={`State t = ${s.step}`}/>{next?<EncoderState m={next} title={`After one complete update, t = ${s.step+1}`}/>:<div><PanelLabel>t = 40 is the last stored update.</PanelLabel></div>}</Panels>
    <Table caption={`Distortions priced with the decoder at t = ${s.step} (nats)`} headers={['X','Z0','Z1']} rows={m.pYGivenX.map((v,x)=>[names[x],...m.decoder.map(q=>short(klNats(v,q)))])}/>
    <Controls><Range label="Update index t" value={s.step} max={40} step={1} onChange={step=>set({step})}/><Range label="Relevance weight β" value={s.beta} max={12} step={.25} onChange={beta=>set({beta,step:0})}/></Controls>
    <button onClick={reset}>Reset to t = 0, β = 3</button></Figure>;}

export function FreeEnergy(){const m=initial(),r=[.2,.8],w=[[.6,.4],[.4,.6]],gr=klNats(m.pZ,r)/Math.LN2,gs=3*m.pZ.reduce((s,p,z)=>s+p*klNats(m.decoder[z],w[z])/Math.LN2,0),constant=3*m.inputRelevance;
  return <Figure id="M32"><Stacks low={-.5} max={2.5} ticks={[-.5,0,1,2,2.5]} rows={[{name:'J',total:`J = ${short(m.objective)}`,segments:[{value:m.objective,color:ink.neutral,label:'J'}]},{name:'F(q, r, w)',start:m.objective,total:`F = ${short(m.objective+constant+gr+gs)}`,segments:[{value:constant,color:ink.neutral,label:'βI(X;Y)',dashed:true},{value:gr,color:ink.lavender,label:'KL(p(z)‖r)'},{value:gs,color:ink.coral,label:'β·decoder KL'}]}]} label={`Free energy at β=3 with r=(.2,.8) and decoder error .4: J ${short(m.objective)} plus fixed ${short(constant)} plus mismatches ${short(gr)} and ${short(gs)} bits`}/></Figure>;}

export function UpdateHistories(){const t={informative:bottleneckIterations(3,40,'signal',.1),symmetric:bottleneckIterations(3,40,'symmetric',.1)},all=[...t.informative.rows,...t.symmetric.rows].map(r=>r.objective);
  return <Figure id="M33"><Plot domain={[0,40]} range={[Math.min(...all)-.08,Math.max(...all)+.15]} xLabel="Complete update index" yLabel="Objective J (bits), β = 3" description="Objective after each update: the informative start descends to −.601; the symmetric start stays at 0">{({path,mark})=><>{path(t.informative.rows.map(r=>[r.step,r.objective]),'amber')}{path(t.symmetric.rows.map(r=>[r.step,r.objective]),'lavender',{strokeDasharray:'5 4'})}{mark([40,t.informative.current.objective],{color:'amber',label:'informative start',dy:1.3,anchor:'end'})}{mark([40,0],{color:'lavender',label:'symmetric start',dy:-.8,anchor:'end'})}</>}</Plot>
  <Panels>{['informative','symmetric'].map(k=><EncoderState key={k} m={t[k].current} title={`${k} start after 40 updates`}/>)}</Panels></Figure>;}

// Converged two-codeword bottleneck from the informative start, one run per β.
// Below β = 1/(1 − 2·.1)² = 1.5625 every run collapses to the constant encoder.
const curveBetas=[1.6,1.65,1.7,1.8,1.9,2,2.2,2.4,2.6,2.8,3,3.5,4,5,6,8,10,12];
let curveCache=null;
const informationCurve=()=>curveCache||(curveCache=curveBetas.map(b=>bottleneckConverged(b)));
export function InformationCurve(){const runs=informationCurve(),three=runs.find(r=>r.beta===3),points=modes.map(mode=>({mode,...bottleneckRepresentation(mode,.2,.1,3)}));
  return <Figure id="M56"><Plot domain={[0,2.2]} range={[0,1]} xLabel="Rate R (bits)" yLabel="Relevance T (bits)" description={`Solid amber curve: rate and relevance reached by the converged two-codeword update from the informative start, for β from 1.6 to 12 (every β up to 1.5625 gives the constant encoder at the origin). The β = 3 run is outlined at R ${short(three.rate)}, T ${short(three.relevance)}. The five encoders of section 5 lie on or below the curve.`}>{({path,mark})=><>
    {path([[0,0],...runs.map(r=>[r.rate,r.relevance])],'amber',{strokeWidth:3})}
    {path([[1,.531004],[2.2,.531004]],'amber',{strokeDasharray:'2 5',strokeWidth:2})}
    {points.map(p=><g key={p.mode}>{mark([p.rate,p.relevance],{color:candidates[p.mode][0],shape:candidates[p.mode][1],label:modeNames[p.mode],dy:p.mode==='noisy'?1.5:-.9,dx:p.mode==='constant'?.4:p.mode==='both'?-.4:p.mode==='noisy'?.9:0,anchor:p.mode==='constant'?'start':p.mode==='both'?'end':'middle'})}</g>)}
    {mark([three.rate,three.relevance],{color:'amber',hollow:true,selected:true,label:'β = 3',dx:-.6,dy:-.8,anchor:'end'})}
  </>}</Plot>
  <Key items={[[ink.amber,'solid: converged update, β from 1.6 to 12'],[ink.amber,'dotted: relevance stays at .531004 beyond R = 1',true]]}/></Figure>;}

export function ArrayAxes(){const m=initial(),terms=[0,1].map(y=>m.pYGivenX.map(p=>m.decoder.map(q=>p[y]*Math.log(p[y]/q[y]))));return <Figure id="M34"><Panels>
  <CellGrid name="p(x)" rows={4} cols={1} values={m.pX.map(v=>[v])} rowAxis="A" colAxis="1" highlight={[[0,0]]}/>
  <CellGrid name="q(z|x)" rows={4} cols={2} values={m.encoder} rowAxis="A" colAxis="K" highlight={[[0,0]]}/>
  <CellGrid name="assigned mass" rows={4} cols={2} values={m.pXZ} rowAxis="A" colAxis="K" highlight={[[0,0]]}/>
  <CellGrid name="p(y|x)" rows={4} cols={2} values={m.pYGivenX} rowAxis="A" colAxis="B" highlight={[[0,0]]}/>
  <CellGrid name="p(z,y) = massᵀ · p(y|x)" rows={2} cols={2} values={m.pZY} rowAxis="K" colAxis="B" highlight={[[0,0]]}/>
</Panels><Panels>
  <SlabStack name="input laws" rows={4} cols={1} slabs={2} values={[0,1].map(y=>m.pYGivenX.map(p=>[p[y]]))} rowAxis="A" colAxis="1" slabAxis="B" slabNames={['Y0','Y1']}/>
  <SlabStack name="decoder laws" rows={1} cols={2} slabs={2} values={[0,1].map(y=>[m.decoder.map(q=>q[y])])} rowAxis="1" colAxis="K" slabAxis="B" slabNames={['Y0','Y1']}/>
  <SlabStack name="KL terms" rows={4} cols={2} slabs={2} values={terms} rowAxis="A" colAxis="K" slabAxis="B" slabNames={['Y0 terms','Y1 terms']}/>
  <CellGrid name="sum over B: d(x,z)" rows={4} cols={2} values={m.pYGivenX.map(p=>m.decoder.map(q=>klNats(p,q)))} rowAxis="A" colAxis="K" highlight={[[0,0]]}/>
</Panels><Key items={[[ink.amber,'amber outline: the traced entry, input 00 with codeword Z0 or label Y0']]}/></Figure>;}

export {modes};
