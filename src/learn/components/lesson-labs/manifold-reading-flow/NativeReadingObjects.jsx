import React, {useId} from 'react';
import {Plot, Line, Table, hues, number} from './ManifoldDrawing.jsx';
import {DimensionedArray} from './ManifoldObjects.jsx';

function Head({id}) {return <defs><marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>;}

export function SupportLanes({values}) {
  const id=useId().replaceAll(':',''), x=v=>35+290*v/11.3;
  return <div className="manifold-scene"><svg viewBox="0 0 360 330" role="img" aria-label="Source 0 support IDs 1, 2, 3 on unchanged measured x ruler; vertical lanes separate edge annotations">
    <Head id={id}/><line x1="35" x2="325" y1="245" y2="245" className="manifold-axis"/>
    {[1, 2, 3].map((target,i)=>{const lane=55+60*i,mid=(x(0)+x(values[target]))/2;return <g key={target}>
      <path d={`M${x(0)} 245V${lane}H${x(values[target])}V245`} fill="none" stroke={hues[target]} strokeWidth="2"/>
      <line x1={x(0)} x2={x(values[target])} y1={lane} y2={lane} stroke={hues[target]} strokeWidth="2" markerEnd={`url(#${id})`}/>
      <path d={`M${mid} ${lane}L165 ${lane-15}`} stroke={hues[target]} fill="none"/>
      <text x="180" y={lane-22} textAnchor="middle" fill={hues[target]}>0→{target} · distance {number(values[target])}</text>
    </g>;})}
    {values.map((value,i)=><g key={i}><circle cx={x(value)} cy="245" r="4" fill={hues[i]}/><text x={x(value)} y={i%2?292:270} textAnchor="middle">ID {i}</text></g>)}
    {[0, 5.65, 11.3].map(v=><text key={v} x={x(v)} y="323" textAnchor="middle">{v}</text>)}
  </svg><p>The x ruler is measured distance. Vertical support lanes and stems are graph annotations, not another measured coordinate or a path length.</p></div>;
}

export function ForceLanes({contributions,net}) {
  const id=useId().replaceAll(':',''), multiplier=20, x=v=>40+280*(v+.5)/2.5;
  const rows=contributions.map((v,i)=>({value:v,label:['AB','AC','AD'][i], color:hues[i+1]})).concat([{value:net,label:'A net',color:hues[0]}]);
  return <div className="manifold-scene"><svg viewBox="0 0 360 390" role="img" aria-label="Four signed negative-gradient annotation lanes on one common zero and multiplier 20">
    <Head id={id}/>
    {rows.map((row,i)=><g key={row.label}><text x="20" y={30+80*i} fill={row.color}>{row.label} {row.value>=0?'+':''}{number(row.value, 9)}</text><line x1={x(0)} x2={x(0)} y1={48+80*i} y2={72+80*i} stroke="#858b95" strokeDasharray="3 3"/><line x1={x(0)} x2={x(multiplier*row.value)} y1={60+80*i} y2={60+80*i} stroke={row.color} strokeWidth="2.5" markerEnd={`url(#${id})`}/><circle cx={x(0)} cy={60+80*i} r="3" fill="none" stroke={row.color}/></g>)}
    <line x1="40" x2="320" y1="345" y2="345" className="manifold-axis"/>
    {[-.5, 0, .5, 1, 1.5, 2].map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1="340" y2="350" className="manifold-axis"/><text x={x(v)} y="375" textAnchor="middle">{v}</text></g>)}
  </svg><p>Horizontal distance is 20 × signed force. All arrows share zero and one multiplier. Vertical lanes separate annotations and are not map coordinates.</p></div>;
}

export function EventDisplacement({old,current,operation}) {
  const multiplier=100, deltas=current.map((row,i)=>row.map((v,j)=>v-old[i][j])), fixed=deltas.flatMap((d,i)=>d.every(v=>v===0)?[i]:[]);
  return <div><Plot points={deltas.map(([dx,dy], i)=>({x:multiplier*dx,y:multiplier*dy,id:i,label:dx!==0||dy!==0, color:hues[i]}))} arrows={deltas.flatMap(([dx,dy], i)=>dx!==0||dy!==0?[[0, 0, multiplier*dx,multiplier*dy,hues[i]]]:[])} domain={[-1, 1, -1, 1]} ticks={[-1, 0, 1]} arrowHeadSize={3} arrowHeadContext caption={`${operation}: separate displacement inset, both axes 100 × actual coordinate change`}/><p>Every vector starts at the common displacement origin. Fixed IDs [{fixed.join(', ')}] coincide at their genuine zero markers. This 100× inset is a magnified change ruler, not a new map, rate or optimizer step.</p><Table caption={`${operation}: actual delta, before amplification`} headers={['ID','Δx','Δy','status']} rows={deltas.map((d,i)=>[i,number(d[0], 9), number(d[1], 9), fixed.includes(i)?'fixed, Δ=(0, 0)':'moved'])}/></div>;
}

export function ReturnVectors({grid}) {
  const multiplier=160, rows=grid.fields.map((field,i)=>({label:`T${i} × ${number(grid.interpolation[i], 2)}`,vector:field.map(v=>v*grid.interpolation[i]), color:hues[i+5]})).concat([{label:'Returned sum',vector:grid.returned,color:hues[0]}]);
  return <div className="manifold-fit-flow"><p>Each panel below identifies one actual return vector. The same zero, equal-axis domain±1.5 and multiplier 160 apply to all five panels. Translation to the displacement origin does not change a vector; these are field-component rulers, not changed query positions.</p><div className="manifold-fit-row">{rows.map(row=><Plot key={row.label} points={[{x: 0, y: 0, id:'0',color:'#a0a6af',dx: 14, dy:-28},{x:multiplier*row.vector[0], y:multiplier*row.vector[1], id:row.label,color:row.color,dx:-18, dy:-15}]} arrows={[[0, 0, multiplier*row.vector[0], multiplier*row.vector[1], row.color]]} domain={[-1.5, 1.5, -1.5, 1.5]} ticks={[-1.5, 0, 1.5]} yTickLabelX={35} arrowHeadSize={3} arrowHeadContext caption={`${row.label}: (${row.vector.map(v=>number(v, 9)).join(', ')}) before amplification`}/>)}</div></div>;
}

export function NullSignals() {
  return <>{[[1, 1, 0, 0],[0, 0, 1, 1]].map((signal,n)=><Plot key={n} points={signal.map((value,i)=>({x:[0, 1, 3, 4][i], y: 0, id:`${['A','B','D','E'][i]}: ${value}`,color:value?hues[n]:'#9a9fa8'}))} edges={[[0, 1],[2, 3]]} domain={[-.8, 4.8, -2.8, 2.8]} caption={`f${'₁₂'[n]} = (${signal.join(', ')}) in A/B/D/E order; every present edge has difference 0, so Lf${'₁₂'[n]} = 0`}/>)}<p>These two signals are linearly independent component constants. Any combination stays constant within each component; relative component levels remain free. Graph y positions are schematic, not signal heights or fitted embedding coordinates.</p></>;
}

export function HeightStencil() {
  const points=[[-1, .1],[0, 0],[1, .1]], x=v=>55+(v+1)*125, y=v=>200-v*1000;
  return <div className="manifold-scene"><svg viewBox="0 0 360 355" role="img" aria-label="Constructed height graph h=.1x squared at x minus 1, 0, 1; secant slopes minus .1 and plus .1">
    <path d="M45 35V200H325" className="manifold-axis" fill="none"/>
    <text x="30" y="38">h</text><text x="335" y="207">x</text>
    <text x="38" y="105" textAnchor="end">.1</text><text x="38" y="205" textAnchor="end">0</text>
    <path d={Array.from({length: 81},(_,i)=>{const v=-1+i/40;return `${i?'L':'M'}${x(v)} ${y(.1*v*v)}`;}).join(' ')} fill="none" stroke="#a0a6af"/>
    <path d={`M${x(-1)} ${y(.1)}L${x(0)} ${y(0)}L${x(1)} ${y(.1)}`} fill="none" stroke={hues[1]} strokeWidth="2"/>
    {points.map(([a,b], i)=><g key={a}><circle cx={x(a)} cy={y(b)} r="5" fill={hues[i]}/>{i===0&&<path d={`M${x(a)} ${y(b)-7}L80 84`} fill="none" stroke={hues[i]}/>}<text x={i===0?80:x(a)} y={i===1?235:77} textAnchor="middle">({a},{b})</text><text x={x(a)} y="264" textAnchor="middle">{a}</text></g>)}
    <text x="117" y="175" textAnchor="middle" fill={hues[1]}>slope −.1</text><text x="243" y="175" textAnchor="middle" fill={hues[1]}>slope +.1</text>
    {[[-1, 0],[0, 1]].map(([a,b])=><g key={a}><path d={`M${x(a)} 285V294H${x(b)}V285`} fill="none" stroke={hues[2]}/><text x={(x(a)+x(b))/2} y="322" textAnchor="middle">Δx=1</text></g>)}
  </svg><p>Horizontal x and vertical height h use their labelled rulers. Secants are slopes, not unit tangent vectors. Slope change (+.1−(−.1))/1=.2 equals (.1−2·0+.1)/1². This constructed one-dimensional stencil is separate from the five-point uv patch.</p></div>;
}

function Dependency({label}) {
  // Detail panels below are a reading order, not additional graph edges.
  return <p className="manifold-fit-detail">{label}</p>;
}

// A subscripted array name inside SVG text: X with "train" lowered, e.g. X_train.
function Sub({base, sub, after=''}) {
  return <>{base}<tspan dy="4" fontSize="15">{sub}</tspan><tspan dy="-4">{after}</tspan></>;
}

// Two compositions of the same dependency graph: a wide one for wide columns and a
// vertical stack for narrow columns. CSS container queries show exactly one of them.
function FixedStateTopology() {
  const reducer=useId().replaceAll(':',''), classifier=useId().replaceAll(':',''), reducerTall=useId().replaceAll(':',''), classifierTall=useId().replaceAll(':','');
  const train=hues[1], held=hues[2], state=hues[0];
  const array=(x,y,name,shape,color)=> <g transform={`translate(${x},${y})`}>
    <path d="M-62 -21H-68V21H-62M62 -21H68V21H62" fill="none" stroke={color} strokeWidth="2"/>
    <path d="M-60 -4H60M-20 -18V18M20 -18V18" stroke="currentColor" opacity=".5"/>
    <text y="-33" textAnchor="middle" fill={color}>{name}</text><text y="45" textAnchor="middle">{shape}</text>
  </g>;
  const reducerLabel='Split X once. Only training X fits the PCA mean and operator. That one fixed state transforms both training and validation features. Validation has no arrow into fitting.';
  const classifierLabel='Z train and the training labels fit one five-neighbor classifier. Z valid is sent to that stored classifier to produce held-out predictions. Held-out labels enter evaluation only.';
  const xTrain=<Sub base="X" sub="train"/>, xValid=<Sub base="X" sub="valid"/>, zTrain=<Sub base="Z" sub="train"/>, zValid=<Sub base="Z" sub="valid"/>;
  return <>
    <div className="manifold-fit-topology">
      <svg className="manifold-topology-wide" viewBox="0 0 832 500" role="img" aria-label={reducerLabel}>
        <Head id={reducer}/>
        {array(416, 52,'All measured X','300 × 64',state)}
        <g fill="none" stroke={state} strokeWidth="2" markerEnd={`url(#${reducer})`}><path d="M416 104V110H160V125"/><path d="M416 110H672V125"/></g>
        <text x="416" y="129" textAnchor="middle">split before fitting</text>
        {array(160, 170,xTrain,'225 × 64',train)}{array(672, 170,xValid,'75 × 64',held)}
        <path d="M160 218V249" fill="none" stroke={train} strokeWidth="2" markerEnd={`url(#${reducer})`}/>
        <text x="175" y="240" fill={train}>fit on training rows only</text>
        <text x="160" y="275" textAnchor="middle" fill={state}>One fitted PCA state</text>
        <text x="160" y="299" textAnchor="middle"><Sub base="μ" sub="train" after=": 1 × 64; "/><Sub base="V" sub="train" after=": 64 × 10"/></text>
        <g fill="none" strokeWidth="2" markerEnd={`url(#${reducer})`}>
          <path d="M160 310V349" stroke={state}/><path d="M320 288H520V349H630" stroke={state}/>
          <path d="M672 218V349" stroke={held}/><path d="M88 170H40V349H105" stroke={train}/>
        </g>
        <text x="458" y="274" textAnchor="middle" fill={state}>reuse exactly the same mean and operator</text>
        <text x="160" y="372" textAnchor="middle">(<Sub base="X" sub="train" after=" − "/><Sub base="μ" sub="train" after=")"/><Sub base="V" sub="train"/></text>
        <text x="672" y="372" textAnchor="middle">(<Sub base="X" sub="valid" after=" − "/><Sub base="μ" sub="train" after=")"/><Sub base="V" sub="train"/></text>
        <g fill="none" strokeWidth="2" markerEnd={`url(#${reducer})`}><path d="M160 383V398" stroke={train}/><path d="M672 383V398" stroke={held}/></g>
        {array(160, 440,zTrain,'225 × 10',train)}{array(672, 440,zValid,'75 × 10',held)}
      </svg>
      <svg className="manifold-topology-tall" viewBox="0 0 360 640" role="img" aria-label={reducerLabel}>
        <Head id={reducerTall}/>
        {array(180, 58,'All measured X','300 × 64',state)}
        <g fill="none" stroke={state} strokeWidth="2" markerEnd={`url(#${reducerTall})`}><path d="M180 112V128H90V166"/><path d="M180 128H270V166"/></g>
        <text x="180" y="152" textAnchor="middle">split before fitting</text>
        {array(90, 226,xTrain,'225 × 64',train)}{array(270, 226,xValid,'75 × 64',held)}
        <path d="M90 280V318" fill="none" stroke={train} strokeWidth="2" markerEnd={`url(#${reducerTall})`}/>
        <text x="100" y="304" fill={train}>fit (training only)</text>
        <text x="90" y="334" textAnchor="middle" fill={state}>One fitted PCA state</text>
        <text x="90" y="358" textAnchor="middle"><Sub base="μ" sub="train" after=": 1 × 64"/></text>
        <text x="90" y="388" textAnchor="middle"><Sub base="V" sub="train" after=": 64 × 10"/></text>
        <g fill="none" strokeWidth="2" markerEnd={`url(#${reducerTall})`}>
          <path d="M90 400V440" stroke={state}/><path d="M90 420H240V440" stroke={state}/>
          <path d="M270 280V440" stroke={held}/>
        </g>
        <text x="175" y="413" textAnchor="middle" fill={state}>same mean, operator</text>
        <text x="90" y="458" textAnchor="middle">(<Sub base="X" sub="train" after=" − "/><Sub base="μ" sub="train" after=")"/></text>
        <text x="90" y="488" textAnchor="middle">× <Sub base="V" sub="train"/></text>
        <text x="270" y="458" textAnchor="middle">(<Sub base="X" sub="valid" after=" − "/><Sub base="μ" sub="train" after=")"/></text>
        <text x="270" y="488" textAnchor="middle">× <Sub base="V" sub="train"/></text>
        <g fill="none" strokeWidth="2" markerEnd={`url(#${reducerTall})`}><path d="M90 498V522" stroke={train}/><path d="M270 498V522" stroke={held}/></g>
        {array(90, 574,zTrain,'225 × 10',train)}{array(270, 574,zValid,'75 × 10',held)}
      </svg>
    </div>
    <p>Blue paths carry training features; pink paths carry held-out features. Amber paths carry the split instruction or the one fitted state. The pink route bypasses fitting entirely. Both transforms subtract the same training mean and multiply by the same training operator, so the two output arrays share a coordinate system. Brackets stand for arrays whose exact dimensions are printed; their individual values are not shown.</p>
    <div className="manifold-fit-topology">
      <svg className="manifold-topology-wide" viewBox="0 0 832 360" role="img" aria-label={classifierLabel}>
        <Head id={classifier}/>
        {array(112, 60,zTrain,'225 × 10',train)}{array(320, 60,'Training labels','225 × 1',train)}{array(672, 60,zValid,'75 × 10',held)}
        <g fill="none" strokeWidth="2" markerEnd={`url(#${classifier})`}><path d="M112 108V140H200V165" stroke={train}/><path d="M320 108V140H232V165" stroke={train}/></g>
        <text x="216" y="187" textAnchor="middle" fill={state}>Fit one 5-NN classifier</text>
        {[0, 1, 2, 3, 4].map(i=><g key={i}><circle cx={116+50*i} cy="213" r="6" fill={train}/><text x={116+50*i} y="237" textAnchor="middle">{`T${'₁₂₃₄₅'[i]}, y${'₁₂₃₄₅'[i]}`}</text></g>)}
        <g fill="none" strokeWidth="2" markerEnd={`url(#${classifier})`}><path d="M354 213H610" stroke={state}/><path d="M672 108V205" stroke={held}/><path d="M672 242V269" stroke={held}/></g>
        <text x="480" y="194" textAnchor="middle" fill={state}>reuse the stored training support and labels</text>
        <text x="672" y="230" textAnchor="middle">predict; do not fit</text>
        <text x="672" y="292" textAnchor="middle" fill={held}>75 held-out predictions</text>
        <text x="672" y="318" textAnchor="middle">compare with 75 held-out labels</text>
      </svg>
      <svg className="manifold-topology-tall" viewBox="0 0 360 510" role="img" aria-label={classifierLabel}>
        <Head id={classifierTall}/>
        {array(90, 58,zTrain,'225 × 10',train)}{array(270, 58,'Training labels','225 × 1',train)}
        <g fill="none" strokeWidth="2" markerEnd={`url(#${classifierTall})`}><path d="M90 112V140H165V160" stroke={train}/><path d="M270 112V140H195V160" stroke={train}/></g>
        <text x="180" y="182" textAnchor="middle" fill={state}>Fit one 5-NN classifier</text>
        {[0, 1, 2, 3, 4].map(i=><g key={i}><circle cx={60+56*i} cy="212" r="6" fill={train}/><text x={60+56*i} y="238" textAnchor="middle">{`T${'₁₂₃₄₅'[i]}, y${'₁₂₃₄₅'[i]}`}</text></g>)}
        {array(180, 304,zValid,'75 × 10',held)}
        <g fill="none" strokeWidth="2" markerEnd={`url(#${classifierTall})`}><path d="M338 212V410H262" stroke={state}/><path d="M180 358V392" stroke={held}/><path d="M180 424V450" stroke={held}/></g>
        <text x="180" y="414" textAnchor="middle">predict; do not fit</text>
        <text x="180" y="472" textAnchor="middle" fill={held}>75 held-out predictions</text>
        <text x="180" y="496" textAnchor="middle">compare with 75 held-out labels</text>
      </svg>
    </div>
    <p>The same colour roles continue here. Only blue training coordinates and their joined training labels enter classifier fitting; the training neighbors and labels are symbolic. The amber path carries the stored support and labels to the pink validation coordinates. Validation labels are used after prediction, to count correct results; they never fit the reducer or the classifier.</p>
  </>;
}

export function TrainingStateFlow() {
  const classifierId='fixed-classifier-'+useId().replaceAll(':','');
  const array=(name,rows,columns,entries,caption)=><DimensionedArray name={name} rows={rows} columns={columns} entries={entries} caption={caption} schematicNote={false}/>;
  const X=s=><>X<sub>{s}</sub></>, Z=s=><>Z<sub>{s}</sub></>, mu=<>μ<sub>train</sub></>, V=<>V<sub>train</sub></>;
  return <div className="manifold-fit-flow">
    <FixedStateTopology/>
    <p>All matrix extents below are schematic; dimensions and dependency roles are exact. The fitted values, the split IDs and the individual predictions are not shown, so indexed entries stay symbolic.</p>
    {array('All input X',300, 64,[['x₁₁','x₁₂','…'],['x₂₁','x₂₂','…']],'The 300 measured rows; IDs and labels stay joined outside the fitting columns.')}
    <Dependency label="Split once before fitting: 225 training rows and 75 validation rows. Validation cannot fit the reducer."/>
    <div className="manifold-fit-row">{array('X_train',225, 64,[['x₁₁','x₁₂','…']],'Training features → fit the reducer.')}{array('X_valid',75, 64,[['xᵥ₁₁','xᵥ₁₂','…']],'Validation features → fixed transform only.')}</div>
    <Dependency label={<>Only {X('train')} fits one PCA state: a mean and a projection operator. Reuse that same state for both splits.</>}/>
    <div className="manifold-fit-row">{array('μ_train',1, 64,[['μ₁','μ₂','…']],'One training-fitted mean.')}{array('V_train',64, 10,[['v₁₁','v₁₂','…'],['v₂₁','v₂₂','…']],'One training-fitted operator.')}</div>
    <Dependency label={<>The same {mu} and {V}: {Z('train')} = ({X('train')} − {mu}){V} and {Z('valid')} = ({X('valid')} − {mu}){V}.</>}/>
    <div className="manifold-fit-row">{array('Z_train',225, 10,[['z₁₁','z₁₂','…']],'Training coordinate system.')}{array('Z_valid',75, 10,[['zᵥ₁₁','zᵥ₁₂','…']],'Same coordinate system; no validation reducer.')}</div>
    <Dependency label={<>{Z('train')} and the training labels fit one 5-NN classifier. Validation labels enter evaluation only.</>}/>
    {array('Training labels',225, 1,[['y₁'],['y₂']],'Joined training labels are classifier inputs, never reducer inputs.')}
    <Dependency label={<>Fit with {Z('train')} and these joined training labels; keep that classifier for validation.</>}/>
    <div className="manifold-scene" id={classifierId}><svg viewBox="0 0 360 160" role="img" aria-label="Fitted five-neighbor classifier reads five symbolic training neighbors and their training labels"><text x="180" y="22" textAnchor="middle">One fitted 5-NN classifier</text>{[0, 1, 2, 3, 4].map(i=><g key={i}><circle cx={45+67*i} cy="70" r="7" fill={hues[i+1]}/><text x={45+67*i} y="103" textAnchor="middle">{`T${'₁₂₃₄₅'[i]}`}</text><text x={45+67*i} y="135" textAnchor="middle">{`y(T${'₁₂₃₄₅'[i]})`}</text></g>)}</svg><p>The training neighbors and labels are symbolic. Their majority defines a prediction.</p></div>
    <Dependency label={<>Feed the already transformed {Z('valid')} to that same fitted classifier → 75 held-out predictions → compare with the held-out labels.</>}/>
    {array('Validation predictions',75, 1,[['ŷᵥ₁'],['ŷᵥ₂']],'Raw pixels, ten PCA coordinates and ten UMAP coordinates each have their own train-fitted classifier; their correct counts are 73/75, 73/75 and 71/75.')}
    <Dependency label="Trace one symbolic held-out row through this same fixed PCA state and classifier; fit neither again."/>
    {array('One x_valid,r',1, 64,[['xᵣ₁','xᵣ₂','…']],'Input row in the stored feature order.')}
    <Dependency label={<>Subtract {mu} and multiply by {V}. The result has ten coordinates.</>}/>
    {array('One z_valid,r',1, 10,[['zᵣ₁','zᵣ₂','…']],'The 1 × 10 row goes to the same fitted 5-NN classifier above.')}
    <p><a href={`#${classifierId}`}>Send this 1 × 10 row to the same fitted 5-NN classifier above.</a> Reuse its training support and labels; do not fit on the validation row.</p>
    <p>The UMAP branch differs: its fixed 225 × 64 training inputs and 225 × 10 training reference define where future rows go; it does not use the PCA mean-and-operator formula.</p>
    <div className="manifold-fit-row">{array('UMAP training inputs',225, 64,[['x₁₁','x₁₂','…']],'Fixed training search records.')}{array('UMAP training reference',225, 10,[['y₁₁','y₁₂','…']],'Fixed reference coordinates.')}</div>
    <Dependency label="The fixed UMAP reference places the held-out inputs into a 75 × 10 array; its own train-fitted 5-NN classifier then predicts them. Raw 64-pixel rows → 5-NN is a separate baseline."/>
    {array('UMAP validation',75, 10,[['yᵥ₁₁','yᵥ₁₂','…']],'Held-out placement in the fixed training reference; its train-fitted 5-NN classifier gets 71 of 75 right.')}
    <p>Two-coordinate inspection is separate from ten-coordinate prediction. These are validation results, separate from an untouched final test.</p>
  </div>;
}
