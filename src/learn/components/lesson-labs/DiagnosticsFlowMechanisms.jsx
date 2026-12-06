import { diagnosticsStudy as study } from '../../data/training-diagnostics-study.js';
import { DiagnosticScene as Scene, DiagnosticText as Text, DiagnosticWire as Wire, DiagnosticCells as Cells, DiagnosticOp as Op, DiagnosticBinary as Binary, DiagnosticPlot as Plot, DiagnosticTable as Table, DIAGNOSTIC_PAINT as paint, diagnosticFormat as f } from './DiagnosticsFlowFigures.jsx';
import { modeTrace } from '../../data/diagnostics-reading-models.js';

export const diagnosticFeatureNames = ['alcohol','malic acid','ash','alcalinity of ash','magnesium','total phenols','flavanoids','nonflavanoid phenols','proanthocyanins','color intensity','hue','OD280/OD315','proline'];
const trainingRows = study.split.train.map(id => study.rawRows.find(row => row.id === id));
export const diagnosticScaler = diagnosticFeatureNames.map((name, j) => {
  const mean = trainingRows.reduce((sum, row) => sum + row.features[j], 0) / trainingRows.length;
  return { name, mean, sd: Math.sqrt(trainingRows.reduce((sum, row) => sum + (row.features[j] - mean) ** 2, 0) / trainingRows.length) };
});

/* ---------------------------------------------------------------- section 2 */

export function DiagnosticSplitDrawing() {
  const roles = [['train','training (fits scaler and model)',paint.parameter],['validation','validation (held-out scores)',paint.computed],['test','test (sealed in this lesson)','#a5a5ab']];
  return <Scene height={656} title="Every CSV row has one split role; only training rows fit the scaler" description="178 row IDs: 72 training, 36 validation and 70 sealed test rows. Cell position is the row ID; colour names the role, not the class. The training-fitted 13 means and 13 standard deviations transform both training and validation rows; test rows stay sealed.">
    <Text x={25} y={22}>178 CSV rows, one cell per row ID</Text>
    {Array.from({length:178},(_,id)=>{const index=roles.findIndex(([role])=>study.split[role].includes(id)),x=25+(id%18)*23,y=40+Math.floor(id/18)*21;return <rect key={id} x={x} y={y} width={20} height={17} fill={roles[index][2]}><title>CSV row {id}, {roles[index][0]}</title></rect>;})}
    <Text x={25} y={270}>Reads left to right: IDs 0–17, then 18–35, …</Text>
    {roles.map(([role,label,color],i)=><g key={role}><rect x={25} y={288+i*30} width={20} height={18} fill={color}/><Text x={55} y={303+i*30}>{label}: {study.split[role].length}</Text></g>)}
    <Cells values={[72]} x={25} y={420} width={110} label="training rows" role="input"/><Wire path="M131 438H160"/><Op x={185} y={438} symbol="fit" radius={24}/>
    <Wire path="M209 438H235"/><Cells values={['13 μ','13 s']} x={235} y={420} width={105} label="training-fit constants"/>
    <Wire path="M337 456V480H230V500" arrow={false}/><Wire path="M230 480H120V504"/><Wire path="M230 480H340V504"/>
    <Cells values={['training rows']} x={25} y={510} width={200}/><Cells values={['validation rows']} x={245} y={510} width={200}/>
    <Text x={25} y={574}>The same transform is applied to both.</Text>
    <Text x={25} y={606}>Per class: training 24/24/24, validation 12/12/12,</Text>
    <Text x={25} y={632}>test 23/35/12.</Text>
  </Scene>;
}
export function DiagnosticScalerDrawing() {
  const row = study.rawRows.find(row => row.id === 5), scaler = diagnosticScaler[0];
  return <><Scene height={525} title="Row 5 alcohol uses the training-fit mean and population SD" description={`Raw 14.2 minus ${f(scaler.mean)}, divided by ${f(scaler.sd)}, gives ${f((row.features[0]-scaler.mean)/scaler.sd)}. Each feature has its own constants.`}>
    <Binary y={50} a={row.features[0]} b={scaler.mean} result={row.features[0]-scaler.mean} symbol="−" leftLabel="raw alcohol" rightLabel="training-fit μ" resultLabel="centered alcohol" leftRole="input" rightRole="computed"/>
    <Binary y={290} a={row.features[0]-scaler.mean} b={scaler.sd} result={(row.features[0]-scaler.mean)/scaler.sd} symbol="÷" leftLabel="centered alcohol" rightLabel="training-fit s" resultLabel="transformed feature" rightRole="computed"/>
  </Scene><Table caption="All thirteen coordinates of CSV row 5; constants fitted on the same 72 training IDs" headers={['Feature','Raw input','Training μ','Population s','Transformed']} rows={diagnosticScaler.map((v,j)=>[v.name,f(row.features[j]),f(v.mean),f(v.sd),f((row.features[j]-v.mean)/v.sd)])}/></>;
}
export function DiagnosticNetworkDrawing() {
  const layers = [{x:35,count:13,columns:4,label:'13 features',labelX:25,role:'input'},{x:175,count:32,columns:4,label:'32 tanh units',labelX:160,role:'computed'},{x:350,count:3,columns:1,label:'3 logits',labelX:320,role:'computed',spacing:50}];
  return <><Scene height={420} title="Known 13 → 32 → 3 architecture" description="Glyph counts are the real widths. Two representative connection fans are drawn; every hidden unit receives all 13 features and every logit receives all 32 activations. Softmax turns the 3 logits into 3 probabilities.">
    {[0,1,2,3].map(i=><Wire key={`in${i}`} path={`M109 60C135 60 145 ${60+i*22} 165 ${60+i*22}`}/>)}
    {[0,1,2].map(i=><Wire key={`out${i}`} path={`M249 60C290 60 300 ${60+i*50} 340 ${60+i*50}`}/>)}
    {layers.map(layer=><g key={layer.x}><Text x={layer.labelX} y={30} role={layer.role}>{layer.label}</Text>{Array.from({length:layer.count},(_,i)=><circle key={i} cx={layer.x+(i%layer.columns)*22} cy={60+Math.floor(i/layer.columns)*(layer.spacing||22)} r={8} fill="#202024" stroke={paint[layer.role]}/>)}</g>)}
    {[60,110,160].map(y=><Wire key={`logit${y}`} path={`M358 ${y}H420`} arrow={false}/>)}<Wire path="M420 60V200H400V218"/><Op x={400} y={256} symbol="softmax" radius={36}/><Wire path="M400 292V312H308V346"/><Cells values={['P0','P1','P2']} x={280} y={350} width={56}/><Text x={25} y={374}>3 probabilities</Text>
    <Text x={25} y={262}>Representative wires only;</Text><Text x={25} y={288}>all 13×32 and 32×3</Text><Text x={25} y={314}>weights are learned.</Text>
  </Scene>
  <Scene height={1150} title="One complete constructed neuron" description="Constructed inputs 1 and 2 times weights 0.5 and −1 give products 0.5 and −2, sum −1.5; adding bias 0.25 gives preactivation −1.25; tanh gives about −0.848284. These are not recorded Wine activations.">
    <Text x={25} y={25}>Constructed neuron: these values are not</Text><Text x={25} y={50}>recorded Wine activations.</Text>
    <Binary y={100} a={1} b={.5} result={.5} symbol="×" leftLabel="input x₁" rightLabel="weight w₁" resultLabel="first product" leftRole="input" rightRole="parameter"/>
    <Binary y={335} a={2} b={-1} result={-2} symbol="×" leftLabel="input x₂" rightLabel="weight w₂" resultLabel="second product" leftRole="input" rightRole="parameter"/>
    <Cells values={[.5,-2]} x={25} y={580} width={100} label="two products"/><Wire path="M221 598H235"/><Op x={255} y={598} symbol="Σ"/>
    <Wire path="M275 598H300"/><Cells values={[-1.5]} x={300} y={580} width={130} label="weighted sum"/>
    <Cells values={[.25]} x={25} y={700} width={130} label="learned bias" role="parameter"/><Wire path="M151 718H200"/><Wire path="M363 616V718H240"/><Op x={220} y={718} symbol="+"/>
    <Wire path="M220 738V770H10V838H25"/><Cells values={[-1.25]} x={25} y={820} width={130} label="preactivation"/>
    <Wire path="M151 838H192"/><Op x={220} y={838} symbol="tanh" radius={28}/><Wire path="M248 838H275"/><Cells values={[Math.tanh(-1.25)]} x={275} y={820} width={160} label="activation"/>
    <Text x={25} y={930}>Each of the 32 hidden units repeats this</Text><Text x={25} y={956}>with 13 inputs and its own weights.</Text>
  </Scene></>;
}
export function DiagnosticInterpolationDrawing() {
  const values=Array.from({length:81},(_,i)=>{const x=-2+i/16;return[x,2*Math.max(0,x+1)-7*Math.max(0,x-1)];});
  return <><Plot title="Two ReLU ramps form a function through the observed targets" description="Constructed thresholds −1 and +1 with coefficients 2 and −7. Distinct observed inputs 0 and 2 have targets 2 and −1." series={[{label:'r₁ = max(0, t + 1)',color:paint.input,values:values.map(([x])=>[x,Math.max(0,x+1)])},{label:'r₂ = max(0, t − 1)',color:paint.computed,values:values.map(([x])=>[x,Math.max(0,x-1)])},{label:'f = 2r₁ − 7r₂',color:paint.parameter,values}]}
    xDomain={[-2,3]} yDomain={[-6,6]} xLabel="constructed input t" yLabel="response" points={[{x:0,y:2,label:'observed target 2 at t = 0'},{x:2,y:-1,color:paint.gradient,label:'observed target −1 at t = 2'}]}/>
    <Scene height={1030} title="Triangular response matrix and coefficient products" description="At input 0 the responses are 1 and 0; at input 2 they are 3 and 1. Two row contractions give 2 and −1. A duplicate input 0 repeats the first row, so contradictory targets cannot both be met.">
      <Text x={25} y={25}>Columns: threshold −1, threshold +1</Text><Cells values={[1,0,3,1]} x={140} y={70} width={100} height={55} columns={2} label="response rows: t = 0, t = 2"/>
      <Cells values={[2,-7]} x={140} y={230} width={100} label="learned coefficients c₁, c₂" role="parameter"/>
      {[[1,0],[3,1]].map((response,i)=>{const y=355+i*335,products=response.map((v,j)=>v*[2,-7][j]);return <g key={i}>
        <Cells values={response} x={25} y={y} width={125} label={`response at t = ${i*2}`}/><Cells values={[2,-7]} x={25} y={y+105} width={125} label="same coefficients" role="parameter"/>
        <Wire path={`M271 ${y+18}H285V${y+73}H300`}/><Wire path={`M271 ${y+123}H320V${y+93}`}/><Op x={320} y={y+73} symbol="×"/>
        <Wire path={`M340 ${y+73}H445V${y+167}H10V${y+213}H25`}/><Cells values={products} x={25} y={y+195} width={125} label="coordinate products"/><Wire path={`M271 ${y+213}H300`}/><Op x={320} y={y+213} symbol="Σ"/><Wire path={`M340 ${y+213}H355`}/><Cells values={[products[0]+products[1]]} x={355} y={y+195} width={95} label={`f(${i*2})`}/>
      </g>;})}
      <Text x={25} y={995}>A duplicate t = 0 repeats [1, 0]; it cannot</Text><Text x={25} y={1021}>output both 2 and −1.</Text>
    </Scene></>;
}

/* ---------------------------------------------------------------- section 4 */

export function DiagnosticDependencyDrawing() {
  const slots=[['absent slot',null,'None: the step skips it'],['computed zero',0,'momentum can still move it'],['computed nonzero',-.75,'the step uses this value']];
  return <Scene height={1150} title="Executed dependency, gradient slot and optimizer identity" description="A parameter's forward dependency reaches the loss; backward accumulates into that same object's gradient slot; SGD must own that same object. Separate rows show a detached cut, an unused parameter and an optimizer that owns a different object. Absent and zero slots differ.">
    <Cells values={['parameter θ #A']} x={25} y={60} width={160} label="learned leaf" role="parameter"/><Wire path="M181 78H210"/><Op x={230} y={78} symbol="×"/>
    <Cells values={['input x']} x={180} y={140} width={100} role="input"/><Wire path="M230 140V98"/>
    <Wire path="M250 78H300"/>{['activation','logits','objective L'].map((value,i)=><g key={value}><Cells values={[value]} x={300} y={60+i*70} width={150} label={i===0?'forward path':undefined}/>{i<2&&<Wire path={`M375 ${96+i*70}V${130+i*70}`}/>}</g>)}
    <Wire path="M375 236V275H260" gradient/><Op x={240} y={275} symbol="Σ"/><Wire path="M220 275H185" gradient/><Cells values={['θ #A .grad']} x={25} y={257} width={160} label="gradient slot" role="gradient"/>
    <Wire path="M103 293V345H215" gradient/><Op x={245} y={345} symbol="SGD" radius={30}/><Wire path="M275 345H300"/><Cells values={['θ #A stepped']} x={300} y={327} width={150} label="same owned leaf" role="parameter"/>
    <Text x={25} y={430}>Three different gradient slots:</Text>
    {slots.map(([name,value,meaning],i)=><g key={name}><Cells values={[value===null?'None':value]} x={25} y={480+i*80} width={120} label={name} role="gradient"/><Text x={160} y={505+i*80}>{meaning}</Text></g>)}
    <Text x={25} y={740}>Detached intermediate: the reverse</Text><Text x={25} y={765}>dependency ends at this cut.</Text>
    <Cells values={['computed tensor']} x={25} y={790} width={150}/><Wire path="M171 808H215" arrow={false}/><path d="M220 790L245 826M245 790L220 826" stroke={paint.gradient} strokeWidth={3}/><Wire path="M250 808H300"/><Cells values={['objective L']} x={300} y={790} width={150}/>
    <Text x={25} y={880}>Unused leaf: #B has no executed</Text><Text x={25} y={905}>connection to this objective.</Text>
    <Cells values={['parameter #B']} x={25} y={925} width={150} role="parameter"/><Cells values={['L uses #A']} x={300} y={925} width={150}/>
    <Text x={25} y={1005}>Wrong owner: a gradient on #A cannot</Text><Text x={25} y={1030}>make SGD own #A.</Text>
    <Cells values={['#A .grad']} x={25} y={1050} width={120} role="gradient"/><Cells values={['group: #B']} x={25} y={1100} width={120} role="state"/><Wire path="M141 1118H200"/><Op x={230} y={1118} symbol="SGD" radius={28}/><Wire path="M258 1118H300"/><Cells values={['#B stepped']} x={300} y={1100} width={150} role="parameter"/>
  </Scene>;
}
export function DiagnosticActivationDrawing() {
  const values=Array.from({length:121},(_,i)=>{const z=-6+i/10,a=Math.tanh(z);return[z,a,1-a*a];});
  return <><Plot title="Tanh and its local derivative share the same input axis" description="Analytic tanh(z) and slope 1 − tanh²(z) for z from −6 to 6. At zero the slope is 1; towards both ends it approaches zero." series={[{label:'activation tanh(z)',color:paint.computed,values:values.map(([z,a])=>[z,a])},{label:'local slope 1 − tanh²(z)',color:paint.gradient,dashed:true,values:values.map(([z,,s])=>[z,s])}]} xDomain={[-6,6]} yDomain={[-1,1]} xLabel="preactivation z" yLabel="activation and local slope"/>
    <Scene height={290} title="One incoming reverse contribution multiplies the local slope" description="Constructed z = 2 gives tanh about 0.964028 and local slope about 0.070651. An incoming derivative 3 times this slope is about 0.211952."><Binary y={50} a={3} b={1-Math.tanh(2)**2} result={3*(1-Math.tanh(2)**2)} symbol="×" leftLabel="incoming derivative" rightLabel="slope at z = 2" resultLabel="outgoing derivative" leftRole="gradient" rightRole="gradient" gradient/></Scene></>;
}
export function DiagnosticQuantileDrawing() {
  const left=60,right=430,x=v=>left+(right-left)*v,block=200;
  return <Scene height={2*block+10} title="Recorded absolute-tanh quantiles on shared 0 to 1 lanes" description="Seed 7 first layer: 10th, 50th and 90th percentiles of the absolute activation for inputs multiplied by 1 and by 100. Each percentile has its own lane, so coincident values near 1 stay separate. These are quantiles, not a histogram.">
    {study.activation.map((row,i)=>{const top=i*block;return <g key={i}>
      <Text x={25} y={top+24}>Input multiplier {row.input_multiplier}</Text>
      <Text x={25} y={top+50}>mean local slope {f(row.mean_tanh_derivative)}</Text>
      {[0,.5,1].map(v=><Text key={v} x={x(v)} y={top+78} anchor="middle">{v}</Text>)}
      {row.absolute_activation_quantiles_10_50_90.map((v,j)=>{const lane=top+110+j*32,right=x(v)>245;return <g key={j}>
        <path d={`M${left} ${lane}H${right?x(1):x(1)}`} stroke="#555"/><circle cx={x(v)} cy={lane} r={5} fill={paint.computed}/>
        <Text x={right?x(v)-11:x(v)+11} y={lane-7} anchor={right?'end':'start'}>{[10,50,90][j]}th: {Number(v.toFixed(9))}</Text></g>;})}
    </g>;})}
  </Scene>;
}

/* ---------------------------------------------------------------- section 5 */

export function DiagnosticBatchDrawing({trace:t}) {
  return <Scene height={1805} title="Two-input BatchNorm: population variance feeds the training forward path" description={`Inputs ${t.values.map(f).join(' and ')}; mean ${f(t.batchMean)}; deviations ${t.deviations.map(f).join(' and ')}; squares ${t.squares.map(f).join(' and ')}; population variance ${f(t.populationVariance)}; denominator ${f(t.denominator)}. Scale γ = 1, shift β = 0.`}>
    <Cells values={t.values} x={25} y={60} width={160} label="given inputs" role="input"/><Wire path="M341 78H390"/><Op x={410} y={78} symbol="Σ"/><Wire path="M410 98V125H10V183H25"/>
    <Cells values={[(t.values[0]+t.values[1])]} x={25} y={165} width={160} label="sum"/><Cells values={[2]} x={275} y={165} width={160} label="count" role="input"/>
    <Wire path="M103 201V245H200"/><Wire path="M353 201V245H240"/><Op x={220} y={245} symbol="÷"/><Wire path="M220 265V310H185"/><Cells values={[t.batchMean]} x={25} y={292} width={160} label="batch mean"/>
    <Wire path="M341 78H365V115H448V350H340"/><Wire path="M103 328V350H300"/><Op x={320} y={350} symbol="−"/><Wire path="M320 370V384H10V433H25"/>
    <Cells values={t.deviations} x={25} y={415} width={160} label="each input − batch mean"/><Wire path="M341 433H390"/><Op x={410} y={433} symbol="²"/><Wire path="M410 453V510H341"/>
    <Cells values={t.squares} x={25} y={492} width={160} label="squared deviations"/><Wire path="M341 510H390V607H340"/><Op x={320} y={607} symbol="Σ"/><Wire path="M300 607H185"/><Cells values={[t.squares[0]+t.squares[1]]} x={25} y={589} width={160} label="sum of squares"/>
    <Binary y={725} a={t.squares[0]+t.squares[1]} b={2} result={t.populationVariance} symbol="÷" leftLabel="sum of squares" rightLabel="population count" resultLabel="population variance"/>
    <Cells values={[t.usedVariance,1e-5]} x={25} y={975} width={130} label="variance used + ε"/><Wire path="M281 993H310"/><Op x={330} y={993} symbol="+"/><Wire path="M330 1013V1060H310"/><Op x={290} y={1060} symbol="√"/><Wire path="M270 1060H185"/><Cells values={[t.denominator]} x={25} y={1042} width={160} label="forward denominator"/>
    <Cells values={t.values.map(x=>x-t.usedMean)} x={25} y={1150} width={160} label="each input − mean used"/><Wire path="M341 1168H390"/><Op x={410} y={1168} symbol="÷"/><Wire path="M103 1078V1118H448V1168H430"/>
    <Wire path="M410 1188V1268H341"/><Cells values={t.output} x={25} y={1250} width={160} label="normalized, before affine"/>
    <Cells values={[1]} x={275} y={1350} width={160} label="learned scale γ" role="parameter"/><Wire path="M353 1386V1395H220V1410"/><Wire path="M341 1268H448V1430H240"/><Op x={220} y={1430} symbol="×"/>
    <Wire path="M220 1450V1466H10V1518H25"/><Cells values={t.output} x={25} y={1500} width={160} label="normalized × γ"/>
    <Cells values={[0]} x={275} y={1590} width={160} label="learned shift β" role="parameter"/><Wire path="M353 1626V1635H220V1650"/><Wire path="M341 1518H448V1670H240"/><Op x={220} y={1670} symbol="+"/>
    <Wire path="M220 1690V1706H10V1758H25"/><Cells values={t.output} x={25} y={1740} width={160} label="affine output"/>
  </Scene>;
}
export function DiagnosticBufferDrawing({trace:t}) {
  return <Scene height={1060} title="Sample variance updates saved state; evaluation reads saved state" description={`Sample variance ${f(t.sampleVariance)}; saved mean ${f(t.savedMean)} and variance ${f(t.savedVariance)}; returned mean ${f(t.nextMean)} and variance ${f(t.nextVariance)}. Evaluation uses the saved mean and variance.`}>
    <Binary y={50} a={t.squares[0]+t.squares[1]} b={1} result={t.sampleVariance} symbol="÷" leftLabel="sum of squares" rightLabel="sample N − 1" resultLabel="sample variance"/>
    <Cells values={[.9*t.savedMean,.1*t.batchMean]} x={25} y={310} width={130} label=".9 saved mean, .1 batch mean"/><Wire path="M281 328H310"/><Op x={330} y={328} symbol="+"/><Wire path="M350 328H360"/><Cells values={[.9*t.savedMean+.1*t.batchMean]} x={360} y={310} width={95} label="μ′"/>
    <Cells values={[.9*t.savedVariance,.1*t.sampleVariance]} x={25} y={425} width={130} label=".9 saved var., .1 sample var."/><Wire path="M281 443H310"/><Op x={330} y={443} symbol="+"/><Wire path="M350 443H360"/><Cells values={[.9*t.savedVariance+.1*t.sampleVariance]} x={360} y={425} width={95} label="v′"/>
    <Text x={360} y={500}>training</Text><Text x={360} y={524}>update</Text>
    <Cells values={[t.savedMean,t.savedVariance]} x={25} y={565} width={160} label="evaluation reads saved μ, v" role="state"/><Wire path="M103 601V700H160"/><Wire path="M263 601V650H190V670"/><Op x={190} y={700} symbol="eval" radius={30}/>
    <Cells values={t.values} x={25} y={825} width={160} label="same given inputs" role="input"/><Wire path="M341 843H430V700H220"/>
    <Wire path="M190 730V790H448V900H10V953H25"/><Cells values={t.values.map(x=>(x-t.savedMean)/Math.sqrt(t.savedVariance+1e-5))} x={25} y={935} width={160} label="evaluation output; buffers unchanged"/>
    <Text x={25} y={1030}>Returned saved μ {f(t.nextMean)}, v {f(t.nextVariance)}</Text>
  </Scene>;
}
export function DiagnosticGraphDrawing({trace:t}) {
  const block=180;
  return <Scene height={4*block+80} title="All four independent module-mode and recording paths" description={`Same inputs ${t.values.map(f).join(' and ')}, saved mean ${f(t.savedMean)}, variance ${f(t.savedVariance)}; all four mode and graph combinations. Current: ${t.training?'training':'evaluation'} mode, graph ${t.graph?'on':'off'}. No optimizer step.`}>
    {[[true,true],[true,false],[false,true],[false,false]].map(([training,graph],i)=>{const r=modeTrace({values:t.values,mean:t.savedMean,variance:t.savedVariance,training,graph,module:'batchnorm'}),y=i*block,selected=training===t.training&&graph===t.graph;return <g key={i}>
      <Text x={25} y={y+24} role={selected?'#ffffff':'operation'}>{training?'Training / batch':'Evaluation / saved'} + {graph?'graph on':'no_grad'}{selected?'  ← current':''}</Text>
      <Cells values={t.values} x={25} y={y+58} width={60} label="inputs" role="input"/><Wire path={`M141 ${y+76}H158`}/><Op x={180} y={y+76} symbol="BN" radius={22}/><Wire path={`M202 ${y+76}H225`}/>
      <Cells values={r.output} x={225} y={y+58} width={110} label="outputs" selected={selected?0:null}/>
      <Wire path={`M188 ${y+98}V${y+150}H221`}/><Cells values={[r.nextMean,r.nextVariance]} x={225} y={y+132} width={110} role="state"/>
      {graph&&<Wire path={`M172 ${y+98}V${y+150}H155`} gradient/>}<Cells values={[graph?'recorded':'none']} x={25} y={y+132} width={126} role="gradient"/>
      <Text x={25} y={y+122} role="gradient">autograd</Text><Text x={225} y={y+122} role="state">next saved μ, v</Text>
    </g>;})}
    <Text x={25} y={4*block+30}>Forward rule, buffer update and graph</Text><Text x={25} y={4*block+56}>recording differ; none of these calls SGD.</Text>
  </Scene>;
}
export function DiagnosticLinearDrawing({values,training}) {
  const bn=modeTrace({values,mean:0,variance:1,training,graph:true,module:'batchnorm'});
  return <Scene height={500} title="A mode-insensitive linear map is a genuine numerical null" description={`Inputs ${values.map(f).join(' and ')}; 2x + 1 gives ${values.map(x=>f(2*x+1)).join(' and ')} in either module mode. BatchNorm in ${training?'training':'evaluation'} mode gives ${bn.output.map(f).join(' and ')}.`}>
    <Cells values={values} x={25} y={50} width={100} label="same inputs" role="input"/><Wire path="M221 68H250"/><Op x={270} y={68} symbol="×"/><Wire path="M290 68H310"/><Cells values={[2]} x={310} y={50} width={120} label="fixed weight" role="parameter"/>
    <Wire path="M270 88V110H10V158H25"/><Cells values={values.map(x=>2*x)} x={25} y={140} width={100} label="products"/><Wire path="M221 158H250"/><Op x={270} y={158} symbol="+"/><Wire path="M290 158H310"/><Cells values={[1]} x={310} y={140} width={120} label="fixed bias" role="parameter"/>
    <Wire path="M270 178V200H10V248H25"/><Cells values={values.map(x=>2*x+1)} x={25} y={230} width={100} label={`linear output, ${training?'training':'evaluation'} mode`}/>
    <Cells values={bn.output} x={25} y={340} width={120} label={`BatchNorm output, ${training?'training':'evaluation'} mode`}/>
    <Text x={25} y={420}>Switching the mode changes the BatchNorm</Text><Text x={25} y={446}>row and leaves the linear row unchanged.</Text>
    <Text x={25} y={480}>BatchNorm here starts from saved μ 0, v 1.</Text>
  </Scene>;
}

/* ---------------------------------------------------------------- section 6 */

export function DiagnosticAggregationDrawing() {
  return <><Scene height={645} title="Unequal groups require the total row count in the denominator" description="Constructed per-row cross-entropies 1, 3 and 8 sum to 12; divided by 3 rows that gives 4. Averaging the two group means 2 and 8 gives 5, a different weighting.">
    <Cells values={[1,3]} x={25} y={55} width={130} label="group 1: 2 rows"/><Cells values={[8]} x={330} y={55} width={100} label="group 2: 1 row"/>
    <Wire path="M281 73H310V145H240"/><Wire path="M378 91V145H240"/><Op x={220} y={145} symbol="Σ"/><Wire path="M220 165V205H185"/><Cells values={[12]} x={25} y={187} width={160} label="all-row sum"/>
    <Binary y={295} a={12} b={3} result={4} symbol="÷" leftLabel="all-row sum" rightLabel="all-row count" resultLabel="correct row mean"/>
    <Cells values={[2,8]} x={25} y={540} width={110} label="group means, equal weights"/><Wire path="M241 558H262"/><Op x={290} y={558} symbol="mean" radius={28}/><Wire path="M318 558H340"/><Cells values={[5]} x={340} y={540} width={90} label="other mean"/>
    <Text x={25} y={630}>The denominator sets each row's influence.</Text>
  </Scene><Scene height={620} title="Incoming optimization loss and fixed-set evaluation occur at different times" description="A batch forward at the parameters before the step gives the incoming optimization loss. Backward then SGD produce the parameters after the step. A fixed-set evaluation at those parameters gives another loss. Copied parameter values surround the step.">
    <Cells values={['θ before']} x={25} y={60} width={130} label="copied θ" role="parameter"/><Wire path="M151 78H185"/><Op x={225} y={78} symbol="forward" radius={40}/><Wire path="M265 78H300"/><Cells values={['incoming L']} x={300} y={60} width={150} label="batch objective"/>
    <Wire path="M375 96V160H225V178" gradient/><Op x={225} y={218} symbol="backward" radius={40}/><Wire path="M265 218H300" gradient/><Cells values={['g']} x={300} y={200} width={150} label="gradient buffer" role="gradient"/>
    <Wire path="M375 236V300H225V318"/><Wire path="M90 96V358H185"/><Op x={225} y={358} symbol="SGD" radius={40}/><Wire path="M265 358H300"/><Cells values={['θ after']} x={300} y={340} width={150} label="copied θ after" role="parameter"/>
    <Wire path="M375 376V440H225V458"/><Cells values={['fixed set']} x={25} y={480} width={150} label="fixed eval set" role="input"/><Wire path="M171 498H185"/><Op x={225} y={498} symbol="eval" radius={40}/><Wire path="M265 498H300"/><Cells values={['fixed L']} x={300} y={480} width={150} label="after-update score"/>
    <Text x={25} y={580}>Different rows, stochastic layers or parameter</Text><Text x={25} y={606}>times change the comparison.</Text>
  </Scene></>;
}
