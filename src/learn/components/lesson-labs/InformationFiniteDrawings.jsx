import {finiteInformation,binaryEntropy,entropyBits} from '../../data/mutual-information-models.js';
import {rowLaw} from '../../data/information-reading-models.js';
import {useInvestigation} from './InformationReadingState.jsx';
import {Figure,Panels,Strip,Range,Select,Controls,Plot,ink} from './InformationReadingPrimitives.jsx';
import {Mosaic,InfoBars,Stacks,Graph,Key,yColors,codeColors,short} from './InformationDrawingKit.jsx';

const fair=[[.4,.1],[.1,.4]];
const Y=['Y0','Y1','Y2'];
const yNode=(y,extra={})=>({id:'Y'+y,label:'Y'+y,color:yColors[y],shape:'circle',...extra});
const PanelLabel=({children})=><p className="ir-panel-label">{children}</p>;
const Readout=({children})=><p className="ir-lab-readout" aria-live="polite">{children}</p>;

export function JointAnatomy(){return <Figure id="M01"><Mosaic joint={fair} rowNames={['X0','X1']} colNames={['Y0','Y1']} label="Joint law of the 80%-agreement experiment: rows X0 and X1 each have height .5; X0 splits into Y0 .4 and Y1 .1, X1 into Y0 .1 and Y1 .4"/></Figure>;}

export function ConditionRow(){return <Figure id="M02"><Panels>
  <div><PanelLabel>Observe X0: keep only that row</PanelLabel><Mosaic joint={fair} rowNames={['X0','X1']} colNames={['Y0','Y1']} selectedRow={0} showKey={false} label="Joint law with the X0 row outlined: masses .4 and .1, row total .5"/></div>
  <div><PanelLabel>Stretch the kept row to total 1: divide by .5</PanelLabel><Mosaic joint={[[.8,.2]]} rowNames={['Y given X0']} colNames={['Y0','Y1']} cellText={(i,j,m)=>`${['Y0','Y1'][j]} ${short(m)}`} label="Conditional law of Y given X0: Y0 .8, Y1 .2"/></div>
</Panels></Figure>;}

// Lab: the joint law, each row's remaining label entropy, and the gap to H(Y).
export function JointInvestigation(){
  const [s,set,reset]=useInvestigation('joint'),m=rowLaw(s.p1,s.a0,s.a1);
  const rowH=m.conditional.map(r=>r?entropyBits(r):null),terms=rowH.map((h,i)=>h===null?0:m.pX[i]*h);
  return <Figure id="M03" caption="The joint law as areas, and beside it each row's remaining label entropy drawn with that row's height, so its area is the row's weighted contribution. The dashed rectangle has width H(Y) and the full height. Lavender: the part of the rectangle a row leaves uncovered. Coral: the part of a row that sticks out past it.">
    <Mosaic joint={m.joint} rowNames={['X0','X1']} colNames={['Y0','Y1']} profile={rowH} profileMax={1} reference={m.hy} label={`Joint law with row probabilities ${short(m.pX[0])} and ${short(m.pX[1])}; row entropies ${rowH.map(h=>h===null?'unavailable':short(h)).join(' and ')} bits`}/>
    <Stacks max={1} rows={[{name:'H(Y)',segments:[{value:m.conditionalEntropy,color:ink.neutral,label:'H(Y|X)'},{value:m.mi,color:ink.lavender,label:'I(X;Y)'}]}]}/>
    <Readout>H(Y|X) = {rowH.map((h,i)=>h===null?`${short(m.pX[i])}×(no row)`:`${short(m.pX[i])}×${short(h)}`).join(' + ')} = <strong>{short(m.conditionalEntropy)}</strong> bits. I(X;Y) = {short(m.hy)} − {short(m.conditionalEntropy)} = <strong>{short(m.mi)}</strong> bits.</Readout>
    <Controls><Range label="P(X=1), height of row X1" value={s.p1} onChange={p1=>set({p1})}/><Range label="P(Y=1 | X=0)" value={s.a0} onChange={a0=>set({a0})}/><Range label="P(Y=1 | X=1)" value={s.a1} onChange={a1=>set({a1})}/></Controls>
    <button onClick={reset}>Reset to the 80%-agreement law</button>
  </Figure>;
}

const channel=(cross,label)=><Graph label={label} columns={[[{id:'X0',label:'X0'},{id:'X1',label:'X1'}],[yNode(0),yNode(1)]]} edges={cross?[{from:'X0',to:'Y1',label:'1',color:yColors[1],t:.22},{from:'X1',to:'Y0',label:'1',color:yColors[0],t:.22}]:[{from:'X0',to:'Y0',label:'1',color:yColors[0]},{from:'X1',to:'Y1',label:'1',color:yColors[1]}]}/>;
export function InvertedChannel(){return <Figure id="M05"><Panels>
  <div><PanelLabel>Channel at error 1: every edge crosses</PanelLabel>{channel(true,'Inverted channel: X0 always produces Y1 and X1 always produces Y0')}</div>
  <div><PanelLabel>Copy decoder: guess Y = X (always wrong)</PanelLabel><Graph label="Copy decoder maps X0 to guess Y0 and X1 to guess Y1" columns={[[{id:'X0',label:'X0'},{id:'X1',label:'X1'}],[{id:'g0',label:'guess Y0',color:yColors[0]},{id:'g1',label:'guess Y1',color:yColors[1]}]]} edges={[{from:'X0',to:'g0',color:ink.coral,dashed:true,label:'wrong'},{from:'X1',to:'g1',color:ink.coral,dashed:true,label:'wrong'}]}/></div>
  <div><PanelLabel>Inverting decoder: guess the other label (always right)</PanelLabel><Graph label="Inverting decoder maps X0 to guess Y1 and X1 to guess Y0" columns={[[{id:'X0',label:'X0'},{id:'X1',label:'X1'}],[{id:'g0',label:'guess Y0',color:yColors[0]},{id:'g1',label:'guess Y1',color:yColors[1]}]]} edges={[{from:'X0',to:'g1',label:'right',t:.22},{from:'X1',to:'g0',label:'right',t:.22}]}/></div>
</Panels></Figure>;}

export function ProductReference(){return <Figure id="M06"><Panels>
  <div><PanelLabel>Actual joint law</PanelLabel><Mosaic joint={fair} rowNames={['X0','X1']} colNames={['Y0','Y1']} product label="Actual joint law: the rows split at .8 and .2, away from the dashed independence split at .5"/></div>
  <div><PanelLabel>Product of the same marginals</PanelLabel><Mosaic joint={[[.25,.25],[.25,.25]]} rowNames={['X0','X1']} colNames={['Y0','Y1']} product showKey={false} label="Product law: every row splits at .5, exactly on the dashed line; every cell is .25"/></div>
</Panels></Figure>;}

export function PointwiseRatios(){const m=finiteInformation(fair);return <Figure id="M07">
  <Stacks low={-1.5} max={1} rows={m.cells.flat().map(c=>({name:`X${c.i} Y${c.j}: ${short(c.mass)} vs ${short(c.independent)}`,segments:[{value:c.information,color:yColors[c.j],label:`Y${c.j} cell`,text:`${c.information>0?'+':'−'}${Math.abs(c.information).toFixed(3).replace(/^0/,'')}`}]}))} label="Pointwise information for each cell: +.678 bits for the two agreement cells, −1.322 bits for the two disagreement cells"/>
  <Readout>Weighted by the joint masses: 2×.4×.678072 + 2×.1×(−1.321928) = <strong>.278072</strong> bits.</Readout>
</Figure>;}

export function InformationDiagram(){const m=finiteInformation(fair);return <Figure id="M53"><InfoBars hx={m.hx} hy={m.hy} hxy={m.hxy}/></Figure>;}

export function Relabel(){const transposeColor=(i)=>yColors[i];return <Figure id="M09"><Panels>
  <div><PanelLabel>Original: rows X, columns Y</PanelLabel><Mosaic joint={fair} rowNames={['X0','X1']} showKey={false} label="Original table"/></div>
  <div><PanelLabel>Transposed: rows Y, columns X</PanelLabel><Mosaic joint={[[.4,.1],[.1,.4]]} rowNames={['Y0','Y1']} rowAxis="Y" colAxis="X" cellColor={(i)=>transposeColor(i)} cellText={(i,j,v)=>`X${j} ${short(v)}`} showKey={false} label="Transposed table: rows are Y0 and Y1; colours still follow Y"/></div>
  <div><PanelLabel>Exact copy: Y = X</PanelLabel><Mosaic joint={[[.5,0],[0,.5]]} rowNames={['X0','X1']} showKey={false} label="Self-copy: each row is a single cell; remaining uncertainty zero"/></div>
</Panels><Key items={[[yColors[0],'Y0'],[yColors[1],'Y1']]}/></Figure>;}

export function CapacityCurve(){const e=.2,mi=p=>finiteInformation([[(1-p)*(1-e),(1-p)*e],[p*e,p*(1-e)]]).mi;return <Figure id="M54"><Plot domain={[0,1]} range={[0,.3]} xLabel="Input law P(X=1), flip probability fixed at .2" yLabel="I(X;Y), bits" description="Mutual information of the binary symmetric channel with flip probability .2 as the input probability varies; maximum .278 bits at P(X=1)=.5">{({curve,mark,line})=><>{curve(mi,'lavender',0,1)}{line([.5,0],[.5,mi(.5)],'neutral',{strokeDasharray:'4 4'})}{mark([.1,mi(.1)],{color:'neutral',label:'.104818',dy:-.8,dx:.3,anchor:'start'})}{mark([.3,mi(.3)],{color:'neutral',label:'.236114',dy:-.8})}{mark([.5,mi(.5)],{color:'amber',label:'capacity .278072',dy:-.8})}</>}</Plot></Figure>;}

export function NonlinearPoints(){return <Figure id="M10"><Plot domain={[-1.5,1.5]} range={[-.5,1.5]} equal xLabel="Sensor X" yLabel="Label Y = X²" description="Three equal-mass points at (−1,1), (0,0), (1,1)">{({mark})=>[-1,0,1].map(x=><g key={x}>{mark([x,x*x],{color:x===0?'amber':'blue',label:`(${x===-1?'−1':x}, ${x*x})`,dy:-.8})}</g>)}</Plot></Figure>;}

const groupColumns=(rightA,rightB)=>[[{id:'m1',label:'X=−1',sub:'Y1',color:yColors[1]},{id:'z',label:'X=0',sub:'Y0',color:yColors[0]},{id:'p1',label:'X=1',sub:'Y1',color:yColors[1]}],[{id:'g0',label:rightA},{id:'g1',label:rightB}]];
export function Grouping({id='M11',reconstruction=false}){
  const magnitude=<div><PanelLabel>Magnitude map Z₁ = |X|</PanelLabel><Graph label="Magnitude groups: X=0 goes alone to |X|=0; X=−1 and X=1 merge into |X|=1" columns={groupColumns('|X|=0','|X|=1')} edges={[{from:'z',to:'g0'},{from:'m1',to:'g1'},{from:'p1',to:'g1'}]}/><Strip label="Label law in group |X|=1 (mass 2/3)" values={[0,1]}/></div>;
  if(reconstruction)return <Figure id={id}><Panels>{magnitude}<div><PanelLabel>Reconstruct the signed input from group |X|=1</PanelLabel><Graph label="From the single codeword |X|=1 a decoder must choose one reconstruction, but the inputs −1 and 1 both reached it" columns={[[{id:'c',label:'codeword |X|=1'}],[{id:'r1',label:'x̂ = −1',sub:['wrong when','X = 1']},{id:'r2',label:'x̂ = 1',sub:['wrong when','X = −1']}]]} edges={[{from:'c',to:'r1',dashed:true},{from:'c',to:'r2',dashed:true}]}/></div></Panels></Figure>;
  return <Figure id={id}><Panels>{magnitude}
    <div><PanelLabel>Sign threshold Z₂ = 1[X&gt;0]</PanelLabel><Graph label="Threshold groups: X=−1 and X=0 merge into X≤0; X=1 goes alone to X>0" columns={groupColumns('X≤0','X>0')} edges={[{from:'m1',to:'g0'},{from:'z',to:'g0'},{from:'p1',to:'g1'}]}/><Strip label="Label law in group X≤0 (mass 2/3)" values={[.5,.5]}/></div>
  </Panels></Figure>;
}

const xorCells=(bias)=>[[.5*(1-bias),.5*bias],[.5*(1-bias),.5*bias]];
const xorGroups={a:[{x0:0,x1:1,y0:0,y1:.5},{x0:0,x1:1,y0:.5,y1:1}],b:[{x0:0,x1:.5,y0:0,y1:1},{x0:.5,x1:1,y0:0,y1:1}],both:[0,1].flatMap(a=>[0,1].map(b=>({x0:b*.5,x1:b*.5+.5,y0:a*.5,y1:a*.5+.5})))};
export function xorLaw(bias,reveal){const rows=[0,1].flatMap(a=>[0,1].map(b=>({a,b,y:a^b,mass:.5*(b?bias:1-bias)}))),joint=Array.from({length:reveal==='both'?4:2},()=>[0,0]);for(const r of rows)joint[reveal==='both'?r.a*2+r.b:r[reveal]][r.y]+=r.mass;return {...finiteInformation(joint),rows};}
export function XorInvestigation(){const [s,set,reset]=useInvestigation('xor'),m=xorLaw(.5,s.reveal),names=s.reveal==='both'?['A0 B0','A0 B1','A1 B0','A1 B1']:[0,1].map(i=>`${s.reveal.toUpperCase()}${i}`);
  return <Figure id="M12">
    <Mosaic joint={xorCells(.5)} rowNames={['A0','A1']} rowAxis="A" colAxis="B" cellColor={(a,b)=>yColors[a^b]} cellText={(a,b)=>`B${b}: Y${a^b}`} groups={xorGroups[s.reveal]} showKey={false} label={`XOR law: four equally likely pairs; label Y1 when A and B differ. Outlined groups: what is known after revealing ${s.reveal==='both'?'both A and B':s.reveal.toUpperCase()}`}/>
    <Key items={[[yColors[0],'Y0 (A = B)'],[yColors[1],'Y1 (A ≠ B)'],[ink.neutral,'white outline: one group of the revealed feature']]}/>
    <Panels>{m.conditional.map((r,i)=><Strip key={i} label={`Group ${names[i]}, mass ${short(m.pX[i])}`} values={r}/>)}</Panels>
    <Readout>Revealing {s.reveal==='both'?'both':s.reveal.toUpperCase()}: remaining H(Y|·) = {short(m.conditionalEntropy)} bits, information <strong>{short(m.mi)}</strong> bits.</Readout>
    <Controls><Select label="Revealed feature" value={s.reveal} options={[['a','A only'],['b','B only'],['both','Both A and B']]} onChange={reveal=>set({reveal})}/></Controls>
    <button onClick={reset}>Reset to revealing A</button>
  </Figure>;}
export function XorSlices(){return <Figure id="M13"><Panels>{[0,1].map(b=><div key={b}><PanelLabel>Inside B{b} (slice weight .5), normalized</PanelLabel><Mosaic joint={b?[[0,.5],[.5,0]]:[[.5,0],[0,.5]]} rowNames={['A0','A1']} rowAxis="A" product showKey={b===1} label={`Within B${b}: Y is ${b?'the inverted':'a copy of'} A; one bit of information`}/></div>)}</Panels>
  <Stacks max={1.2} ticks={[0,1,1.2]} rows={[{name:'reveal B, then A',total:'total 1',segments:[{value:0,color:ink.neutral,label:'I(B;Y)'},{value:1,color:ink.lavender,label:'I(A;Y|B)'}]},{name:'reveal the pair at once',total:'1',segments:[{value:1,color:ink.lavender,label:'I((A,B);Y)',dashed:true}]},{name:'A alone',segments:[{value:0,color:ink.neutral,label:'I(A;Y)'}]}]}/>
</Figure>;}

export function CommonBit(){return <Figure id="M14"><Panels>
  <div><PanelLabel>Unsliced: X = Y = C</PanelLabel><Mosaic joint={[[.5,0],[0,.5]]} rowNames={['X0','X1']} showKey={false} label="Unsliced common-bit law: one bit shared"/></div>
  <div><PanelLabel>Given C0 (weight .5)</PanelLabel><Mosaic joint={[[1,0],[0,0]]} rowNames={['X0','X1']} showKey={false} label="Given C0 only X0,Y0 remains; nothing left to share"/></div>
  <div><PanelLabel>Given C1 (weight .5)</PanelLabel><Mosaic joint={[[0,0],[0,1]]} rowNames={['X0','X1']} showKey={false} label="Given C1 only X1,Y1 remains; nothing left to share"/></div>
</Panels><Key items={[[yColors[0],'Y0'],[yColors[1],'Y1'],['#777','dotted line: a row with zero probability',true]]}/></Figure>;}

const chainColumns=(names=['X0','X1'])=>[[yNode(0),yNode(1)],names.map(n=>({id:n,label:n})),[{id:'Z0',label:'Z0',shape:'circle'},{id:'Z1',label:'Z1',shape:'diamond'}]];
const chainEdges=(label,encoder)=>[
  {from:'X0',to:'Y0',label:short(1-label),color:yColors[0],t:.3},{from:'X0',to:'Y1',label:short(label),color:yColors[1],t:.3},{from:'X1',to:'Y0',label:short(label),color:yColors[0],t:.3},{from:'X1',to:'Y1',label:short(1-label),color:yColors[1],t:.3},
  {from:'X0',to:'Z0',label:short(1-encoder),t:.3},{from:'X0',to:'Z1',label:short(encoder),dashed:true,t:.3},{from:'X1',to:'Z0',label:short(encoder),dashed:true,t:.3},{from:'X1',to:'Z1',label:short(1-encoder),t:.3}];
export function EncoderBranches(){return <Figure id="M15"><Graph label="Markov chain Y–X–Z: from each fair input X, the label Y branches with p(y|x) and, separately, the codeword Z branches with q(z|x)" columns={chainColumns()} edges={chainEdges(.1,.2)}/><Key items={[[yColors[0],'left: label law p(y|x)'],[ink.neutral,'right: encoder q(z|x), dashed where it flips; Z does not consult Y']]}/></Figure>;}

export function ProcessingInvestigation(){const [s,set,reset]=useInvestigation('processing'),e=s.label*(1-s.encoder)+(1-s.label)*s.encoder,before=1-binaryEntropy(s.label),after=1-binaryEntropy(e);
  return <Figure id="M16">
    <Graph label={`Label flips X with probability ${short(s.label)}; encoder flips X with probability ${short(s.encoder)}`} columns={chainColumns()} edges={chainEdges(s.label,s.encoder)}/>
    <Stacks max={1} rows={[{name:'I(Y;X)',segments:[{value:before,color:ink.neutral,label:'I(Y;X)'}]},{name:'I(Y;Z)',segments:[{value:after,color:ink.lavender,label:'kept'},{value:before-after,color:ink.coral,label:'lost',dashed:true}]}]}/>
    <Readout>Y and Z disagree when exactly one flip happens: {short(s.label)}×{short(1-s.encoder)} + {short(1-s.label)}×{short(s.encoder)} = {short(e)}. Kept <strong>{short(after)}</strong> of {short(before)} bits; lost {short(before-after)}.</Readout>
    <Controls><Range label="Label flip probability" value={s.label} max={.5} onChange={label=>set({label})}/><Range label="Encoder flip probability" value={s.encoder} max={.5} onChange={encoder=>set({encoder})}/></Controls>
    <button onClick={reset}>Reset to flips .1 and .2</button>
  </Figure>;}
export function ProcessingOrders(){const before=1-binaryEntropy(.1),after=1-binaryEntropy(.26);return <Figure id="M17"><Stacks max={1} rows={[{name:'reveal X, then Z',segments:[{value:before,color:ink.neutral,label:'I(Y;X)'},{value:0,color:ink.coral,label:'I(Y;Z|X)'}]},{name:'reveal Z, then X',segments:[{value:after,color:ink.lavender,label:'I(Y;Z)'},{value:before-after,color:ink.coral,label:'I(Y;X|Z)'}]}]} label={`Both orders reach ${short(before)} bits: X then Z adds zero; Z then X adds ${short(before-after)}`}/></Figure>;}

export function Leakage(){const cols=(leak)=>[[{id:'X',label:'X'}],[yNode(0,{id:'Y',label:'Y'}),{id:'e',label:'encoder noise'}],[{id:'Z',label:leak?'Z = (encoding, Y)':'Z',color:leak?ink.coral:codeColors[0]}]];return <Figure id="M19"><Panels>
  <div><PanelLabel>Valid: Z is computed from X and independent noise</PanelLabel><Graph label="Valid encoder: arrows X to Y, X to Z and noise to Z" columns={cols(false)} edges={[{from:'X',to:'Y'},{from:'X',to:'Z'},{from:'e',to:'Z'}]}/></div>
  <div><PanelLabel>Changed: the true label is appended</PanelLabel><Graph label="Leaking encoder: an extra arrow from Y to Z" columns={cols(true)} edges={[{from:'X',to:'Y'},{from:'X',to:'Z'},{from:'e',to:'Z'},{from:'Y',to:'Z',color:ink.coral,dashed:true,label:'new edge'}]}/></div>
</Panels></Figure>;}

const guessGroups=joint=>{let y0=0;return joint.map(r=>{const t=r.reduce((a,b)=>a+b,0),best=r.indexOf(Math.max(...r));let x0=0;for(let j=0;j<best;j++)x0+=r[j]/t;const g={x0,x1:x0+r[best]/t,y0,y1:y0+t,color:'#ffffff'};y0+=t;return g;});};
export function BayesPartition(){const three=[[.3,.1,.1],[.05,.25,.2]];return <Figure id="M20"><Panels>
  <div><PanelLabel>Binary law: guess the larger cell in each Z row</PanelLabel><Mosaic joint={fair} rowNames={['Z0','Z1']} rowAxis="Z" groups={guessGroups(fair)} showKey={false} label="Binary law with rows Z0 and Z1; the guessed cells .4 and .4 are outlined; error mass .2"/></div>
  <div><PanelLabel>Three labels: correct .55, error .45</PanelLabel><Mosaic joint={three} rowNames={['Z0','Z1']} rowAxis="Z" groups={guessGroups(three)} showKey={false} label="Three-label law; guessed cells .30 in Z0 and .25 in Z1 are outlined; the other cells sum to error .45"/></div>
</Panels><Key items={[[yColors[0],'Y0'],[yColors[1],'Y1'],[yColors[2],'Y2'],['#ffffff','white outline: the decoder’s guess; every other cell is error mass',true]]}/></Figure>;}

export function FanoBranches(){const three=[[.3,.1,.1],[.05,.25,.2]],h=finiteInformation(three).conditionalEntropy,flag=binaryEntropy(.45);
  const tree=(z,correct,guess,others)=><Graph label={`Within Z${z}: correct with probability ${short(correct)} fixes Y${guess}; otherwise Y is one of the two other labels`} columns={[[{id:'z',label:`Z${z}`}],[{id:'e0',label:'E=0',sub:'correct'},{id:'e1',label:'E=1',sub:'wrong'}],[0,1,2].map(y=>yNode(y))]} edges={[{from:'z',to:'e0',label:short(correct)},{from:'z',to:'e1',label:short(1-correct),color:ink.coral},{from:'e0',to:'Y'+guess,label:'1',color:yColors[guess],t:.3},...others.map(([y,p])=>({from:'e1',to:'Y'+y,label:short(p),color:yColors[y],t:.75}))]}/>;
  return <Figure id="M21"><Panels>
    <div><PanelLabel>Row Z0 (mass .5)</PanelLabel>{tree(0,.6,0,[[1,.5],[2,.5]])}</div>
    <div><PanelLabel>Row Z1 (mass .5)</PanelLabel>{tree(1,.5,1,[[0,.2],[2,.8]])}</div>
  </Panels>
  <Stacks max={1.6} rows={[{name:'actual H(Y|Z)',segments:[{value:h,color:ink.neutral,label:'H(Y|Z)'}]},{name:'Fano bound',segments:[{value:flag,color:ink.neutral,label:'H₂(Pₑ)',dashed:true},{value:.45,color:ink.neutral,label:'Pₑ log₂(K−1)',dashed:true}]}]}/>
  </Figure>;}
