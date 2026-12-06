import {diagnosticsStudy as study} from '../../data/training-diagnostics-study.js';
import {diagnosticFirstObservable} from '../../data/training-diagnostics-models.js';
import {groupTrace,meanVariance} from '../../data/diagnostics-reading-models.js';
import {DiagnosticScene as Scene,DiagnosticText as Text,DiagnosticWire as Wire,DiagnosticCells as Cells,DiagnosticOp as Op,DiagnosticBinary as Binary,DiagnosticPlot as Plot,DiagnosticTable as Table,DIAGNOSTIC_PAINT as paint,diagnosticFormat as f} from './DiagnosticsFlowFigures.jsx';

/* ---------------------------------------------------------------- section 7 */

export function DiagnosticPairDrawing({trace:t,unit}) {
  const extent=Math.max(.01,...t.details.map(r=>Math.abs(r.difference)))*1.15,center=290,half=145,x=v=>center+half*v/extent,top=95,step=100,n=t.details.length;
  return <Scene height={top+n*step+60} title="Every paired observation keeps its corresponding A and B" description={`Differences are B − A in ${unit}; ${t.direction} is better. Mean ${f(t.mean)}; ${t.wins} improvements, ${t.losses} worsenings, ${t.ties} exact ties.`}>
    <Text x={25} y={24}>B − A in {unit}</Text><Text x={25} y={50}>{t.direction} is better</Text>
    <Text x={143} y={84} anchor="middle" role="input">B</Text><Text x={278} y={84} anchor="middle" role="input">A</Text><Text x={400} y={84} anchor="middle">B − A</Text>
    {t.details.map((r,i)=>{const y=top+i*step,verdict=r.difference===0?'tie':r.difference*(t.direction==='larger'?1:-1)>0?'B better':'B worse';return <g key={r.id}>
      <Text x={25} y={y+25}>{typeof r.id==='number'?`pair ${r.id}`:r.id}</Text>
      <Cells values={[r.b]} x={100} y={y} width={90} role="input"/><Op x={210} y={y+18} symbol="−" radius={14}/><Cells values={[r.a]} x={233} y={y} width={90} role="input"/><Text x={334} y={y+25}>=</Text><Cells values={[r.difference]} x={352} y={y} width={98}/>
      <Text x={25} y={y+74}>{verdict}</Text>
      <path d={`M${center} ${y+54}V${y+82}`} stroke="#aaa" strokeDasharray="3 3"/><path d={`M${center} ${y+68}H${x(r.difference)}`} stroke={r.difference===0?'#eee':paint.computed} strokeWidth="4"/><circle cx={x(r.difference)} cy={y+68} r={5} fill={paint.computed}/>
    </g>;})}
    <Text x={25} y={top+n*step+22}>bar axis: {f(-extent)} ← 0 → {f(extent)}</Text>
    <Text x={25} y={top+n*step+48}>mean B − A {f(t.mean)}</Text>
  </Scene>;
}
export function DiagnosticSpreadDrawing({trace:t}) {
  const n=t.details.length,columns=n<=4?n:3,width=n<=4?104:138,rows=Math.ceil(n/columns);
  const stages=[['every B − A difference',t.details.map(r=>r.difference),null],['difference − mean, each pair',t.deviations,`− mean ${f(t.mean)}`],['squared deviations',t.squares,'square each'],['sum of squared deviations',[t.squaredSum],'sum'],['sample variance',[t.variance],`÷ (n − 1) = ÷ ${n-1}`],['sample standard deviation',[t.sd],'√']];
  let y=6;const parts=stages.map(([label,values,op],k)=>{const grid=values.length>1,r=grid?rows:1,top=y;y+=32+40*r;const arrow=k<stages.length-1?y:null;if(arrow!==null)y+=44;return {label,values,op:stages[k+1]?.[2],top,arrow,grid};});
  const height=y+40;
  return <Scene height={height} title="Sample spread uses the paired differences and their mean" description={`Differences ${t.details.map(r=>f(r.difference)).join(', ')}; mean ${f(t.mean)}; squared deviations sum to ${f(t.squaredSum)}; divided by ${n-1}; standard deviation ${f(t.sd)}.`}>
    {parts.map(p=><g key={p.label}><Cells values={p.values} x={25} y={p.top+32} width={p.grid?width:220} columns={p.grid?columns:1} label={p.label}/>
      {p.arrow!==null&&<><Wire path={`M45 ${p.arrow+2}V${p.arrow+40}`}/><Text x={60} y={p.arrow+28}>{p.op}</Text></>}</g>)}
    <Text x={25} y={height-12}>{n===1?'One pair: no sample variance or SD (—).':'Descriptive spread, not a significance test.'}</Text>
  </Scene>;
}
export function DiagnosticVarianceScene({common}) {
  return <Scene height={420} title="A shared offset reaches every score before averaging" description={`Constructed model: score i = U + ε i, with independent zero-mean parts. Var(U) = ${f(common)} reaches every score; each private ε has variance 0.6. The average keeps U, while the private variance is divided by the repeat count.`}>
    <Cells values={['shared U']} x={25} y={50} width={160} label={`Var(U) = ${f(common)}`} role="input"/>
    {[0,1,2].map(i=><g key={i}><Wire path={`M181 68H450V${126+i*90}H220V${133+i*90}`}/><Cells values={[`private ε${'₁₂₃'[i]}`]} x={25} y={135+i*90} width={160} label="Var(ε) = 0.6" role="input"/><Wire path={`M181 ${153+i*90}H200`}/><Op x={220} y={153+i*90} symbol="+"/><Wire path={`M240 ${153+i*90}H260`}/><Cells values={[`score${'₁₂₃'[i]} = U + ε${'₁₂₃'[i]}`]} x={260} y={135+i*90} width={180}/></g>)}
    <Text x={25} y={380}>The same U appears in every term of the</Text><Text x={25} y={406}>average; averaging cannot divide it away.</Text>
  </Scene>;
}
export function DiagnosticVariancePlot({common,count}) {
  const values=Array.from({length:100},(_,i)=>[i+1,meanVariance(common,i+1)]),value=meanVariance(common,count);
  return <Plot title="Calculated variance of the average and its shared floor" description={`Shared variance ${f(common)} plus private 0.6 divided by the repeat count. At ${count} repeats the variance is ${f(value)}. Analytic curve, not a Wine measurement.`} series={[{label:'Var(mean) = Var(U) + 0.6/k',color:paint.computed,values},{label:`shared floor Var(U) = ${f(common)}`,color:paint.input,dashed:true,values:[[1,common],[100,common]]}]} xDomain={[1,100]} yDomain={[0,1.6]} yTicks={[0,.8,1.6]} xLabel="repeat count k" yLabel="constructed variance" points={[{x:count,y:value,label:`${count} repeats: ${f(value)}`}]} />;
}

/* ---------------------------------------------------------------- section 8 */

const momentumLines=row=>[
  ['w',row.weight,'parameter',null],['g',row.gradient,'gradient',null],['v',row.velocity,'state',null],
  ['μv',row.carried,'computed','× μ'],['v′',row.nextVelocity,'computed','+ g'],['ηv′',row.movement,'computed','× η'],['w′',row.nextWeight,'parameter','w − ηv′']];
function MomentumColumn({row,x,top,heading,width=205}) {
  return <g><Text x={x} y={top}>{heading}</Text>
    {momentumLines(row).map(([name,value,role,op],k)=>{const y=top+20+k*62;return <g key={name}>
      {op&&<><Wire path={`M${x+30} ${y-26}V${y-2}`}/><Text x={x+42} y={y-8} role="operation">{op}</Text></>}
      <rect x={x} y={y} width={width} height={36} fill="#1b1b1d" stroke={paint[role]}/><Text x={x+10} y={y+24} role={role}>{name} = {f(value)}</Text></g>;})}
  </g>;
}
export function DiagnosticSavedDrawing({state,trace}) {
  const row=trace.prefix[trace.prefix.length-1];
  return <Scene height={540} title="The first update writes two separate saved slots" description={`Step ${row.index}: w ${f(row.weight)}, v ${f(row.velocity)}, g ${f(row.gradient)}, μ ${f(state.momentum)}, η ${f(state.rate)}; next v ${f(row.nextVelocity)}, next w ${f(row.nextWeight)}. Saved: w ${f(trace.saved.weight)}, v ${f(trace.saved.velocity)}, after ${trace.saved.completed} completed update.`}>
    <MomentumColumn row={row} x={20} top={24} heading={`update ${row.index}: μ ${f(state.momentum)}, η ${f(state.rate)}`} width={230}/>
    <Wire path="M250 310H300"/><Wire path="M250 434H300"/>
    <Cells values={[trace.saved.completed]} x={300} y={168} width={150} label="completed updates" role="state"/>
    <Cells values={[trace.saved.velocity]} x={300} y={292} width={150} label="saved v" role="state"/>
    <Cells values={[trace.saved.weight]} x={300} y={416} width={150} label="saved w" role="parameter"/>
    <Text x={25} y={520}>Weight and velocity are different saved slots.</Text>
  </Scene>;
}
export function DiagnosticResumeDrawing({state,trace}) {
  const prefix=state.cursor<state.save,selected=prefix?state.cursor:state.cursor-state.save,a=prefix?trace.prefix[selected]:trace.full[selected],b=prefix?trace.prefix[selected]:trace.reset[selected];
  return <Scene height={520} title="Full-state and velocity-reset continuations, one operation each" description={`Inspected update ${a.index}${prefix?' (before the save; both branches share it)':''}. Full state: v ${f(a.velocity)}, next v ${f(a.nextVelocity)}, next w ${f(a.nextWeight)}. Velocity reset: v ${f(b.velocity)}, next v ${f(b.nextVelocity)}, next w ${f(b.nextWeight)}.`}>
    <MomentumColumn row={a} x={10} top={24} heading="full state" width={215}/>
    <MomentumColumn row={b} x={240} top={24} heading={prefix?'same prefix':'velocity reset'} width={215}/>
    <Text x={10} y={508}>update {a.index}{prefix?', before the save':`, ${a.index-state.save} after the save`}</Text>
  </Scene>;
}
export function DiagnosticResumeTable({trace}) {
  return <Table caption="Every prefix and resumed update; the reset branch sets velocity to 0 at the save" headers={['Update','Full g','Full v′','Full w′','Reset g','Reset v′','Reset w′']} rows={[...trace.prefix.map(row=>[row.index,...[row.gradient,row.nextVelocity,row.nextWeight,row.gradient,row.nextVelocity,row.nextWeight].map(f)]),...trace.full.map((row,i)=>[row.index,...[row.gradient,row.nextVelocity,row.nextWeight,trace.reset[i].gradient,trace.reset[i].nextVelocity,trace.reset[i].nextWeight].map(f)])]}/>;
}
export function DiagnosticCpuDrawing() {
  const next=study.checkpoint.uninterrupted_continuation[0];
  return <Scene height={720} title="CPU checkpoint boundary after 5 updates, gradients cleared" description="Model 13 → 8 tanh → dropout 0.25 → 3; batches of 12; SGD momentum 0.9; StepLR from rate 0.03. The global Torch generator supplies dropout draws; the ordering generator plus the active order and cursor give the next 12 positions. Generator bytes are not decoded here.">
    <Text x={25} y={22}>Saved after step → scheduler → clear:</Text><Text x={25} y={46}>5 updates completed, cursor 60 of 72</Text>
    {[[13,35,'inputs: 13','input',25],[8,175,'tanh: 8','computed',160],[3,350,'logits: 3','computed',318]].map(([n,x0,label,role,lx])=><g key={label}><Text x={lx} y={84} role={role}>{label}</Text>{Array.from({length:n},(_,i)=><circle key={i} cx={n===3?x0:x0+(i%4)*22} cy={n===3?108+i*28:108+Math.floor(i/4)*22} r={8} stroke={paint[role]} fill="#18181b"/>)}</g>)}
    <Wire path="M109 108H165"/><Wire path="M249 108H268V160"/><Op x={268} y={192} symbol="mask" radius={30}/><Wire path="M298 192H320V108H340"/>
    <Cells values={['global RNG state']} x={25} y={250} width={190} label="dropout draw source" role="state"/><Wire path="M215 268H268V224"/>
    <Text x={25} y={330}>Dropout 0.25 uses a draw for this</Text><Text x={25} y={354}>forward pass.</Text>
    <Cells values={['active order','cursor 60']} x={25} y={400} width={150} label="sampling state" role="state"/><Wire path="M321 418H354"/><Op x={390} y={418} symbol="take 12" radius={36}/><Wire path="M390 454V496"/>
    <Text x={25} y={488}>next 12 training-array positions</Text>
    <Cells values={next.training_positions} x={25} y={500} width={70} columns={6} role="input"/>
    <Text x={25} y={620}>SGD momentum 0.9 and the scheduler phase</Text><Text x={25} y={644}>shape the next update.</Text>
    <Text x={25} y={680}>Generator bytes are opaque; no dropout</Text><Text x={25} y={704}>mask is invented here.</Text>
  </Scene>;
}
export const diagnosticOmissions=[['none','Complete restore'],['optimizer_buffers','Clear momentum only'],['torch_rng','Global RNG at start'],['active_order_cursor','New order, cursor 0'],['scheduler','Scheduler at start']];
const omissionName=Object.fromEntries(diagnosticOmissions);
export function DiagnosticOmissionDrawing({omission,index}) {
  const record=study.checkpoint,comparison=record.comparisons.find(c=>c.omission===omission),a=record.uninterrupted_continuation[index],b=comparison.trace[index],first=diagnosticFirstObservable(record.uninterrupted_continuation,comparison.trace),block=225;
  return <Scene height={2*block+90} title={`Continued update ${a.update}: first recorded change and final distance`} description={`Treatment: ${omissionName[omission]}. First recorded discrepancy: ${first?`update ${first.update}, ${first.quantity}`:'none'}. Final maximum parameter difference ${f(comparison.maximum_parameter_difference)} (PyTorch 2.14 record).`}>
    {[[a,0,'uninterrupted'],[b,block,omissionName[omission].toLowerCase()]].map(([r,y,label])=>{const same=r.training_positions.every((v,j)=>v===a.training_positions[j]);return <g key={y}><Text x={25} y={y+24}>{label}: update {r.update}</Text>
      <Text x={25} y={y+52} role="input">12 training-array positions{y>0&&!same?' (changed)':''}</Text><Cells values={r.training_positions} x={25} y={y+64} width={70} columns={6} role="input"/>
      <Cells values={[r.learning_rate_used]} x={25} y={y+180} width={150} label="rate used" role="input"/><Wire path={`M298 ${y+140}V${y+158}`}/><Op x={298} y={y+182} symbol="fwd" radius={22}/><Wire path={`M298 ${y+204}V${y+212}H330`} arrow={false}/>
      <Cells values={[r.pre_update_loss]} x={330} y={y+180} width={120} label="loss"/></g>;})}
    <Text x={25} y={2*block+24}>First recorded discrepancy: {first?`update ${first.update},`:'none'}</Text>
    <Text x={25} y={2*block+50}>{first?first.quantity:'exact replay'}; final max |Δθ| {f(comparison.maximum_parameter_difference)}</Text>
  </Scene>;
}
export function DiagnosticOmissionPositions({omission,index}) {
  const record=study.checkpoint,comparison=record.comparisons.find(c=>c.omission===omission),a=record.uninterrupted_continuation[index],b=comparison.trace[index];
  return <Table caption={`All 12 positions and CSV row IDs at update ${a.update}`} headers={['Branch','Positions','CSV IDs','Loss before update','Rate used']} rows={[['Uninterrupted',a],[omissionName[omission],b]].map(([label,r])=>[label,r.training_positions.join(', '),r.training_positions.map(i=>record.training_row_ids[i]).join(', '),f(r.pre_update_loss),f(r.learning_rate_used)])}/>;
}
export function DiagnosticOmissionTrace({omission}) {
  const record=study.checkpoint,comparison=record.comparisons.find(c=>c.omission===omission);
  return <Table caption={`All seven recorded continuation updates: ${omissionName[omission].toLowerCase()}`} headers={['Update','Reference loss','Restored loss','Reference rate','Restored rate','Same batch?']} rows={comparison.trace.map((r,i)=>{const original=record.uninterrupted_continuation[i];return[r.update,f(original.pre_update_loss),f(r.pre_update_loss),f(original.learning_rate_used),f(r.learning_rate_used),r.training_positions.every((x,j)=>x===original.training_positions[j])?'yes':'no'];})}/>;
}
export function DiagnosticOmissionSummary() {
  const record=study.checkpoint;
  return <Table caption="Every recorded treatment and its first recorded symptom (PyTorch 2.14.0+cpu record; per-update parameter arrays were not kept)" headers={['Restoration','First recorded discrepancy','Final max |Δθ|']} rows={record.comparisons.map(r=>{const first=diagnosticFirstObservable(record.uninterrupted_continuation,r.trace);return[omissionName[r.omission],first?`update ${first.update}, ${first.quantity}`:'none',f(r.maximum_parameter_difference)];})}/>;
}

/* ---------------------------------------------------------------- section 9 */

export function DiagnosticRngDrawing() {
  const positions=study.checkpoint.uninterrupted_continuation[0].training_positions;
  return <Scene height={470} title="Starting seed, current generator position and active order are different state" description="Constructed stream 0.2, 0.8, 0.3, 0.1 shows two consumed draws and the next draw. The CPU record's active order continues from cursor 60 with the next 12 positions. A seed restarts the stream; a saved position continues it; neither alone restores a partly consumed permutation.">
    <Text x={25} y={22}>Constructed stream: a seed fixes the start.</Text><Cells values={[.2,.8,.3,.1]} x={25} y={70} width={100} label="consumed 2 | next draw 0.3" role="input" selected={2}/>
    <Wire path="M273 106V145H352"/><Op x={380} y={145} symbol="draw" radius={28}/>
    <Text x={25} y={200}>A saved position continues at 0.3;</Text><Text x={25} y={224}>reseeding restarts at 0.2.</Text>
    <Text x={25} y={272}>Active-order suffix, cursor 60 of 72:</Text><Cells values={positions} x={25} y={290} width={70} columns={6} role="input"/>
    <Text x={25} y={410}>The current permutation and cursor survive</Text><Text x={25} y={434}>even before another shuffle draw.</Text>
  </Scene>;
}
export function DiagnosticGroupDrawing() {
  const trace=groupTrace([{id:1,x:1,y:2},{id:2,x:2,y:0},{id:3,x:3,y:1}],0,.1,2),names={restore:'restore prefix','lost prefix':'drop prefix','double prefix':'replay prefix twice'};
  return <><Scene height={760} title="An unfinished group keeps its raw prefix, next row and total denominator" description="At w = 0 the first two raw contributions −2 and 0 are saved; cursor 2, total rows 3, remaining −3. Restoring gives −5/3, dropping the prefix −1, replaying it −7/3; next weights 1/6, 0.1 and 7/30.">
    <Cells values={trace.contributions.slice(0,2)} x={25} y={55} width={130} label="raw rows already consumed" role="gradient"/><Wire path="M281 73H310"/><Op x={330} y={73} symbol="Σ"/><Wire path="M330 93V155H185"/><Cells values={[trace.prefix]} x={25} y={137} width={160} label="copied raw accumulator" role="state"/>
    <Binary y={280} a={trace.prefix} b={trace.suffix} result={trace.prefix+trace.suffix} symbol="+" leftLabel="saved raw prefix" rightLabel="remaining raw suffix" resultLabel="complete raw sum" leftRole="state" rightRole="gradient"/>
    <Binary y={525} a={trace.prefix+trace.suffix} b={3} result={-5/3} symbol="÷" leftLabel="complete raw sum" rightLabel="total N" resultLabel="optimizer gradient" gradient/>
  </Scene><Table caption="Continuation policies at the same boundary: w = 0, rate 0.1" headers={['Policy','Raw total','Gradient after ÷ 3','Next weight']} rows={trace.policies.map(r=>[names[r.policy],f(r.total),f(r.gradient),f(r.after)])}/>
    <p>In the Torch bridge each micro-objective is already divided by the total 3: the cloned unfinished .grad is −2/3, and the last backward adds −1. Do not divide that accumulated tensor again.</p></>;
}
export function DiagnosticFloatingDrawing() {
  const huge=1e16,branches=[{a:huge,b:1,first:huge+1,c:-huge,final:(huge+1)-huge,name:'Grouping 1: the small unit is lost first'},{a:1,b:-huge,first:1-huge,c:huge,final:huge+(1-huge),name:'Grouping 2: the unit is also lost first'},{a:huge,b:-huge,first:huge-huge,c:1,final:(huge-huge)+1,name:'Cancelling first keeps the unit'}];
  return <>{branches.map(row=><Scene key={row.name} height={530} title={row.name} description={`JavaScript binary64: ${f(row.a)} + ${f(row.b)} = ${f(row.first)}; then + ${f(row.c)} = ${f(row.final)}.`}>
    <Text x={25} y={25}>{row.name}</Text><Binary y={65} a={row.a} b={row.b} result={row.first} symbol="+" leftLabel="first operand" rightLabel="second operand" resultLabel="represented first sum" leftRole="input"/>
    <Binary y={310} a={row.first} b={row.c} result={row.final} symbol="+" leftLabel="represented first sum" rightLabel="remaining operand" resultLabel="represented final sum"/>
  </Scene>)}</>;
}
export function DiagnosticStateDrawing() {
  const rows=[['params + buffers','forward'],['optimizer buffers','next velocity'],['scheduler + counters','next used rate'],['generator states','next random draws'],['active order + cursor','next selected batch'],['module modes','forward branch'],['fitted preprocessing','input transform'],['unfinished .grad + N','next accumulation']];
  return <Scene height={800} title="Each saved process field connects to its next consumer" description="Construct the model, optimizer and scheduler before loading; load model, then optimizer and scheduler, into those objects; restore the used generators after constructors; restore order, cursor, modes, preprocessing and any unfinished accumulators the boundary requires. A plain state container does not rebuild objects by itself.">
    <Text x={25} y={22} role="state">saved snapshot field</Text><Text x={272} y={22}>next consumer</Text>
    {rows.map(([state,consumer],i)=>{const y=40+i*70;return <g key={state}><Cells values={[state]} x={25} y={y} width={204} role="state"/><Wire path={`M225 ${y+18}H265`}/><Text x={272} y={y+24}>{consumer}</Text></g>;})}
    <Text x={25} y={622}>Construct objects → load owned states →</Text><Text x={25} y={648}>restore generators after constructors.</Text>
    <Text x={25} y={700}>At a cleared update boundary .grad is absent;</Text><Text x={25} y={726}>mid-group, keep .grad, N and the cursor.</Text>
  </Scene>;
}
