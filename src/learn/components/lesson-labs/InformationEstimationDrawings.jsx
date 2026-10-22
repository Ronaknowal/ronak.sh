import {useMemo} from 'react';
import {useInvestigation,useSample} from './InformationReadingState.jsx';
import {countsInformation} from '../../data/information-reading-models.js';
import penguins from '../../data/information-penguin-records.json';
import {Figure,Panels,Table,Range,Select,Controls,Plot,ink,number} from './InformationReadingPrimitives.jsx';
import {Mosaic,Stacks,Graph,Key,yColors,short,useBox} from './InformationDrawingKit.jsx';

const PanelLabel=({children})=><p className="ir-panel-label">{children}</p>;
const Readout=({children})=><p className="ir-lab-readout" aria-live="polite">{children}</p>;
const countMosaic=(counts,label,extra={})=><Mosaic joint={counts} cellText={(i,j,mass)=>String(counts[i][j])} rowNames={counts.map((_,i)=>'X'+i)} colNames={counts[0].map((_,j)=>'Y'+j)} product label={label} {...extra}/>;

// Kraskov–Stögbauer–Grassberger counts for one point of a fixed 24-point
// standardized sample (correlation .8 population, seed 20261020; fixture and
// scikit-learn comparison in the topic folder's conformance-knn-figure.py).
const knnPoints=[[-1.683,-1.192],[-.114,-.267],[-1.847,-1.437],[1.341,1.925],[1.222,.436],[-.376,-.581],[.477,.106],[-.314,.618],[1.501,.917],[-1.114,-.214],[-1.818,-1.861],[-.123,1.634],[-.312,.268],[.155,-.293],[.346,.303],[.837,1.605],[.142,.461],[-.325,.185],[.419,.496],[.799,.418],[-1.882,-1.196],[-1.492,-1.473],[-.634,-1.285],[.145,-.28]];
const digammaInteger=n=>{let s=-.5772156649015329;for(let j=1;j<n;j++)s+=1/j;return s;};
function neighbourCounts(points,i,k){
  const sd=[0,1].map(c=>{const m=points.reduce((a,p)=>a+p[c],0)/points.length;return Math.sqrt(points.reduce((a,p)=>a+(p[c]-m)**2,0)/points.length);});
  const s=points.map(p=>[p[0]/sd[0],p[1]/sd[1]]),d=s.map((p,j)=>j===i?Infinity:Math.max(Math.abs(p[0]-s[i][0]),Math.abs(p[1]-s[i][1])));
  const order=d.map((v,j)=>j).sort((a,b)=>d[a]-d[b]),eps=d[order[k-1]];
  const inX=s.map((p,j)=>j!==i&&Math.abs(p[0]-s[i][0])<eps),inY=s.map((p,j)=>j!==i&&Math.abs(p[1]-s[i][1])<eps);
  const nx=inX.filter(Boolean).length,ny=inY.filter(Boolean).length,N=points.length;
  return {eps,radius:[eps*sd[0],eps*sd[1]],neighbours:order.slice(0,k),inX,inY,nx,ny,term:digammaInteger(N)+digammaInteger(k)-digammaInteger(nx+1)-digammaInteger(ny+1)};
}
export function NeighbourCounts(){const i=14,k=3,c=neighbourCounts(knnPoints,i,k),[px,py]=knnPoints[i],[rx,ry]=c.radius;
  return <Figure id="M57"><div style={{maxWidth:'34rem'}}><Plot domain={[-.6,1.4]} range={[-.5,.9]} equal xLabel="X, standardized (view around point i)" yLabel="Y, standardized" description={`The part of a 24-point sample around point i; the other points lie outside this view. The amber point at (${short(px)}, ${short(py)}) has its ${k} nearest neighbours inside an amber max-norm square of half-width ${short(c.eps)}; the blue vertical strip of the same half-width holds ${c.nx} other points in X and the lavender horizontal strip ${c.ny} in Y.`}>{({polygon,path,mark})=><>
    {polygon([[px-rx,-.5],[px+rx,-.5],[px+rx,.9],[px-rx,.9]],'blue',{fillOpacity:.16})}
    {polygon([[-.6,py-ry],[1.4,py-ry],[1.4,py+ry],[-.6,py+ry]],'lavender',{fillOpacity:.2})}
    {path([[px-rx,py-ry],[px+rx,py-ry],[px+rx,py+ry],[px-rx,py+ry],[px-rx,py-ry]],'amber',{strokeWidth:2})}
    {knnPoints.map((p,j)=>j===i||p[0]<-.6||p[0]>1.4||p[1]<-.5||p[1]>.9?null:<g key={j}>{mark(p,{color:c.neighbours.includes(j)?'amber':c.inX[j]?'blue':c.inY[j]?'lavender':'neutral',shape:c.neighbours.includes(j)?'diamond':c.inX[j]?'square':c.inY[j]?'triangle':'circle',hollow:!c.neighbours.includes(j)&&!c.inX[j]&&!c.inY[j]})}</g>)}
    {mark([px,py],{color:'amber',selected:true,label:'point i',dx:-.6,dy:1.5,anchor:'end'})}
  </>}</Plot></div>
  <Key items={[[ink.amber,`amber square: the ${k} nearest neighbours (diamonds) in the larger of the two coordinate distances; half-width ε = ${short(c.eps)}`],[ink.blue,`blue strip: ${c.nx} other points within ε in X alone (squares, and neighbours inside it)`],[ink.lavender,`lavender strip: ${c.ny} other points within ε in Y alone (triangles, and neighbours inside it)`]]}/></Figure>;}

export function SamplingInvestigation({id}){const [s,set,reset]=useInvestigation('sample'),m=useSample();
  if(id==='M45'){const donor=m.donors[s.permutation],counts=Array.from({length:s.categories},()=>Array(s.categories).fill(0));m.pairs.forEach(([x],i)=>counts[x][m.pairs[donor[i]][1]]++);const shuffled=countsInformation(counts),first=Array.from({length:Math.min(6,s.count)},(_,i)=>i);
    return <Figure id="M45"><Table caption={`Shuffle ${s.permutation+1}: the first six rows keep X and receive the Y of another row`} headers={['Row','X (kept)','Old Y','New Y, from row']} rows={first.map(i=>[i,`X${m.pairs[i][0]}`,<span style={{color:yColors[m.pairs[i][1]]}}>Y{m.pairs[i][1]}</span>,<span style={{color:yColors[m.pairs[donor[i]][1]]}}>Y{m.pairs[donor[i]][1]} (row {donor[i]})</span>])}/>
      <Panels><div><PanelLabel>{`Shuffled counts, N = ${s.count}`}</PanelLabel>{countMosaic(counts,'Shuffled count table: same row and column totals as the observed table',{showKey:false})}</div>
      <div><PanelLabel>Twenty shuffles of the same sample</PanelLabel><Plot domain={[1,20]} range={[0,Math.max(m.mi,...m.shuffled)*1.15+1e-9]} xLabel="shuffle number" yLabel="plug-in MI, bits" description="Twenty shuffled plug-in MI values with the observed sample's value as a dashed line">{({mark,line})=><>{line([1,m.mi],[20,m.mi],'amber',{strokeDasharray:'5 4'})}{m.shuffled.map((v,i)=><g key={i}>{mark([i+1,v],{color:'lavender',selected:i===s.permutation})}</g>)}</>}</Plot><Key items={[[ink.amber,'observed sample',true],[ink.lavender,'shuffles; ringed: the one drawn on the left']]}/></div></Panels>
      <Readout>Shuffle {s.permutation+1}: plug-in MI <strong>{short(shuffled.mi)}</strong> bits; observed sample {short(m.mi)}. Row and column totals are unchanged.</Readout>
      <Controls><Range label="Shuffle number" min={1} max={20} step={1} value={s.permutation+1} onChange={v=>set({permutation:v-1})}/></Controls></Figure>;}
  return <Figure id="M44"><PanelLabel>{`Counts from ${s.count} draws of an independent law, ${s.categories} categories each`}</PanelLabel>{countMosaic(m.counts,`Observed counts for ${s.count} independent draws; dashed lines show where every row would split if the sample were exactly independent`,{maxRem:28})}
    <Readout>Population MI is exactly 0. This sample's plug-in MI is <strong>{short(m.mi)}</strong> bits (sample {s.seed-830}).</Readout>
    <Controls><Select label="Categories per variable" value={s.categories} options={[2,4,8]} onChange={v=>set({categories:Number(v),permutation:0})}/><Select label="Observations N" value={s.count} options={[20,100,500,2000]} onChange={v=>set({count:Number(v),permutation:0})}/></Controls>
    <div className="ir-actions"><button onClick={()=>set({seed:s.seed+1,permutation:0})}>Draw a new sample</button><button onClick={reset}>Reset to sample 1</button></div></Figure>;}

// Simulated mean plug-in MI (nats) from mi_gtest.py against the large-sample approximation.
const biasRows=[['2×2, N=100',.005188,.005],['4×4, N=100',.047176,.045],['8×8, N=100',.294185,.245],['8×8, N=2000',.012344,.01225]];
export function BiasReference(){return <Figure id="M55"><Stacks max={1.3} unit="" ticks={[0,1,1.3]} refs={[{value:1,label:'ratio 1'}]} rows={biasRows.map(([n,sim,approx])=>({name:n,note:`simulated ${short(sim)} vs approximation ${short(approx)} nats`,segments:[{value:sim/approx,color:ink.lavender,label:'simulated ÷ approximation',text:`× ${(sim/approx).toFixed(2)}`}]}))} keyItems={[[ink.lavender,'simulated mean plug-in MI ÷ (A−1)(B−1)/2N'],[ink.neutral,'dashed line: ratio 1, where the approximation is exact',true]]} label="Ratio of the simulated mean plug-in MI to the approximation: 1.04, 1.05, 1.20 and 1.01 for 2×2 with N=100, 4×4 with N=100, 8×8 with N=100 and 8×8 with N=2000"/></Figure>;}

export function IdentifierGroups(){return <Figure id="M46"><Graph minColumnRem={6} label="Eight training IDs, each with one recorded label; new ID 9 has no training row" columns={[[...Array.from({length:8},(_,i)=>({id:'i'+i,label:`ID ${i+1}`})),{id:'new',label:'new ID 9',sub:'no training row'}],[{id:'Y0',label:'Y0',color:yColors[0]},{id:'Y1',label:'Y1',color:yColors[1]}]]} edges={Array.from({length:8},(_,i)=>({from:'i'+i,to:'Y'+(i%2),color:yColors[i%2]}))}/></Figure>;}

// On a narrow page the two routes are drawn as two separate chains that end in
// the same value, so neither route has to cross the other.
export function ApiCountRoute(){const zw=t=>t.replaceAll('_','_​');const [ref,probe,{w,f}]=useBox(),narrow=w<26*f;
  const result={label:'.130812 nats',sub:'÷ ln 2 = .188722 bits',color:ink.amber};
  const chain=(id,source,call,sub)=><Graph label={`From the ${source}, ${call} returns .130812 nats`} columns={[[{id:id+'s',label:source}],[{id:id+'c',label:zw(call),sub}],[{id:id+'n',...result}]]} edges={[{from:id+'s',to:id+'c'},{from:id+'c',to:id+'n'}]}/>;
  return <Figure id="M47"><PanelLabel>Integer counts, total 80</PanelLabel><Mosaic joint={[[30,10],[10,30]]} cellText={(i,j)=>String([[30,10],[10,30]][i][j])} rowNames={['X0','X1']} product label="Counts 30, 10, 10, 30 drawn as areas"/>
  <PanelLabel>Two library routes, one result</PanelLabel><div ref={ref}><span ref={probe} className="ir-rem-probe" aria-hidden="true"/>{narrow?<><p className="ir-panel-label">From the count table</p>{chain('a','count table','mutual_info_score')}<p className="ir-panel-label">From the 80 paired rows</p>{chain('b','80 paired rows','mutual_info_classif',zw('discrete_features=True'))}</>:<Graph minColumnRem={10} label="The contingency counts go to mutual_info_score; the expanded 80 rows go to mutual_info_classif with discrete_features=True; both return .130812 nats" columns={[[{id:'c',label:'count table'},{id:'r',label:'80 paired rows'}],[{id:'s',label:zw('mutual_info_score')},{id:'k',label:zw('mutual_info_classif'),sub:zw('discrete_features=True')}],[{id:'n',label:'.130812 nats',sub:'÷ ln 2 = .188722 bits',color:ink.amber}]]} edges={[{from:'c',to:'s'},{from:'r',to:'k'},{from:'s',to:'n'},{from:'k',to:'n'}]}/>}</div>
</Figure>;}

export function observedState(year){const records=penguins.records.filter(r=>year==='all'||r[2]===Number(year)),counts=Array.from({length:3},()=>[0,0,0]);for(const r of records)counts[r[0]][r[1]]++;return {full:countsInformation(counts),grouped:countsInformation(counts.map(r=>[r[0],r[1]+r[2]]))};}
export function ObservedInvestigation(){const [s,set,reset]=useInvestigation('observed'),m=useMemo(()=>observedState(s.year),[s.year]),years=useMemo(()=>[2007,2008,2009].map(y=>[y,observedState(String(y))]),[]),grouped=s.grouping==='grouped',shown=grouped?m.grouped:m.full;
  return <Figure id="M48"><PanelLabel>{`Species (rows) by island (columns), ${s.year==='all'?'all three years':s.year}, N = ${m.full.total}`}</PanelLabel>
    <Mosaic joint={shown.counts} cellText={(i,j)=>String(shown.counts[i][j])} rowNames={penguins.species} rowAxis="species" colAxis="island" colNames={grouped?['Biscoe','other (Dream + Torgersen)']:['Biscoe','Dream','Torgersen']} colors={grouped?[yColors[0],ink.neutral]:[yColors[0],yColors[1],yColors[2]]} label={`${grouped?'Grouped':'Full'} species by island counts`}/>
    <Readout>Empirical MI: three islands <strong>{short(m.full.mi)}</strong> bits; Biscoe / other {short(m.grouped.mi)} bits; coarsening loses {short(m.full.mi-m.grouped.mi)} bits on these same {m.full.total} records.</Readout>
    <Controls><Select label="Island representation" value={s.grouping} options={[['full','Three islands'],['grouped','Biscoe / other']]} onChange={grouping=>set({grouping})}/><Select label="Study year" value={s.year} options={[['all','All years'],'2007','2008','2009']} onChange={year=>set({year})}/></Controls>
    <button onClick={reset}>Reset to all years, three islands</button>
    <Table caption="Within-year MI weighted by the actual year frequencies" headers={['Year','N','MI within year (bits)','N/344 × MI']} rows={years.map(([y,v])=>[y,v.full.total,short(v.full.mi),short(v.full.total/344*v.full.mi)])}/></Figure>;}

const scores=[6,1,2,1];
export function ContrastiveCandidates(){const total=scores.reduce((a,b)=>a+b,0);return <Figure id="M49"><Graph minColumnRem={7} label="K=4 candidates: the positive comes from p(y|X); three negatives come independently from p(y)" columns={[[{id:'x',label:'X',sub:'context',color:ink.amber},{id:'m',label:'p(y)',sub:'marginal',color:ink.blue}],[{id:'c0',label:'Y⁺',sub:`f = ${scores[0]}`,color:ink.amber},{id:'c1',label:'Y₁',sub:`f = ${scores[1]}`,color:ink.blue},{id:'c2',label:'Y₂',sub:`f = ${scores[2]}`,color:ink.blue},{id:'c3',label:'Y₃',sub:`f = ${scores[3]}`,color:ink.blue}]]} edges={[{from:'x',to:'c0',color:ink.amber,label:'p(y|X)'},{from:'m',to:'c1',color:ink.blue,dashed:true},{from:'m',to:'c2',color:ink.blue,dashed:true},{from:'m',to:'c3',color:ink.blue,dashed:true}]}/>
  <Stacks max={1} unit="" rows={[{name:'normalized scores',segments:scores.map((v,i)=>({value:v/total,color:i?ink.blue:ink.amber,label:i?`Y${'₁₂₃'[i-1]}`:'Y⁺'}))}]} label="Normalized critic scores .6, .1, .2, .1"/></Figure>;}

export function BoundCeiling(){const loss=-Math.log2(.6),bound=2-loss;return <Figure id="M50"><Stacks max={3} rows={[{name:'lower bound log₂4 − L₄',segments:[{value:bound,color:ink.lavender,label:'bound'}]},{name:'ceiling log₂4',segments:[{value:2,color:ink.neutral,label:'log₂4',dashed:true}]},{name:'true MI',start:bound,segments:[{value:3-bound,color:ink.amber,label:'true MI: somewhere from the bound upward',text:'somewhere from here upward',dashed:true}]}]} label={`If the population loss L₄ were ${short(loss)} bits, the lower bound would be ${short(bound)} bits; it can never exceed 2 bits, while the true MI can lie anywhere from the bound upward, including above 2`}/></Figure>;}

export function RareCritic(){const rare=.01*Math.exp(5);return <Figure id="M51"><Stacks max={2.6} unit="" rows={[{name:'population E[exp T]',segments:[{value:.99,color:ink.neutral,label:'common .99×e⁰'},{value:rare,color:ink.coral,label:'rare .01×e⁵'}]},{name:'sample missing the rare region',segments:[{value:1,color:ink.neutral,label:'common only'}]}]} label={`Population expectation .99 + ${short(rare)} = ${short(.99+rare)}; a sample that misses the rare region averages exactly 1`}/></Figure>;}
