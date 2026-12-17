import {Figure, Panels, Plot, Facts, Table, Bars, Glyph, Operation, identity, number} from './ConstrainedReadingPrimitives.jsx';
import {CandidateRows} from './ConstrainedProjectionDrawings.jsx';
import {deploymentCandidates, dominatesMetrics, continuousTradeoffState} from '../../data/constrained-reading-models.js';

export function CandidateScatter({rows=deploymentCandidates,frontier=[],selection=null,limit,rectangle,price,score,duplicate=false}) {
  const labels={S:{dy:1.3},C:{dy:-.8,dx:-.35},M:{dy:1.4},L:{dy:-.8},G:{dy:-.8,dx:-.5,anchor:'end'}};
  // With a price contour through the points, labels sit beside their marks, clear of the sloping lines.
  const priced={...labels,C:{dy:.6,dx:-.6,anchor:'end'},M:{dy:0,dx:.6,anchor:'start'}};
  return <Plot domain={[0,80]} range={[4,16]} xLabel="Latency (ms)" yLabel="Error (%)" description="Hypothetical deployment choices in measured objective space; lower and left improve the objectives">{({polygon,line,mark,arrow})=><>{rectangle && polygon([[0,4],[rectangle[0],4],rectangle,[0,rectangle[1]]],'slate')}{limit!==undefined && line([limit,4],[limit,16],'neutral',{strokeDasharray:'5 4'})}{price!==undefined && [score,score+4].map((q,i)=>line([0,q],[Math.min(80,(q-4)/price),Math.max(4,q-80*price)],'amber',{strokeDasharray:i?'3 4':undefined}))}{rows.map(row=><g key={row.id}>{mark([row.latencyMs,row.error*100],{color:identity[row.id][0],shape:identity[row.id][1],label:row.id,selected:frontier.includes(row.id)||selection===row.id,...(price===undefined?labels:priced)[row.id]})}</g>)}{duplicate && mark([18,8],{color:'violet',shape:'square',hollow:true,selected:true,label:'M-copy',dy:-1,dx:1.2,anchor:'start'})}{price===undefined && arrow([67,14],[57,12],'neutral')}</>}</Plot>;
}
export function ObjectiveMap() {
  return <Figure id="C37" caption="The same named decisions occupy objective coordinates. Moving southwest means lower latency and lower error; points between models are not new catalogue decisions."><CandidateRows/><CandidateScatter/><Operation>S ↔ (8,12); C ↔ (15,11); M ↔ (18,8); L ↔ (70,7); G ↔ (22,13), in (ms, error %).</Operation></Figure>;
}
export function DominanceGeometry() {
  return <Figure id="C38" caption="G's southwest rectangle contains better alternatives. An equal coordinate pair alone does not give strict dominance."><CandidateScatter rectangle={[22,13]} duplicate/><Facts rows={[["M versus G",'18<22 ms and 8<13%'],['S versus M','S is faster; M has lower error'],['M versus M-copy','Both values equal; neither is strictly better']]}/></Figure>;
}
export function FrontierGeometry() {
  return <Figure id="C39" caption="Neutral outlines identify the nondominated catalogue points; their own colours and shapes persist. No interpolating frontier line invents intermediate models."><CandidateScatter frontier={['S','C','M','L']} duplicate/><Operation>S, C, M and L survive. G is dominated. A separate M-copy at the same measurements also survives.</Operation></Figure>;
}
export function DominanceMatrix() {
  const candidates=[...deploymentCandidates,{...deploymentCandidates.find(row=>row.id==='M'),id:'M-copy'}];
  const dominates=(a,b)=>dominatesMetrics([a.error,a.latencyMs],[b.error,b.latencyMs]);
  return <Figure id="C41" caption="Rows are possible dominators; columns are targets. Strictness makes every self-comparison and both equal-copy comparisons false."><Operation>M → G: all(8≤13,18≤22) and any(8&lt;13,18&lt;22) = true.</Operation><Table caption="Exact dominance matrix — 1 means row dominates column" headers={['Row ↓ / target →',...candidates.map(row=>row.id)]} rows={candidates.map(a=>[a.id,...candidates.map(b=>dominates(a,b)?'1':'·')])}/><Operation>Reduce across possible dominator rows for each target column, then retain columns with no true cell.</Operation></Figure>;
}
export function WeightedScore() {
  return <Figure id="C42" caption="The lowest attainable E+.2L contour touches M. The coefficient is measured in percentage points of error per millisecond."><CandidateScatter price={.2} score={11.6}/><Bars high={22} label="Weighted score E+.2L" rows={deploymentCandidates.map(row=>({label:row.id,value:row.error*100+.2*row.latencyMs,color:identity[row.id][0]}))}/></Figure>;
}
export function UnsupportedPoint() {
  return <Figure id="C43" caption="The price conditions needed for C to beat S and M have no common nonnegative price."><Panels>{[1/7,1].map(price=><div key={price}><CandidateScatter rows={deploymentCandidates.filter(row=>['S','C','M'].includes(row.id))} price={price} score={11+15*price}/><Operation>Contour through C at p = {price===1?'1':'1/7'}.</Operation></div>)}</Panels><Plot domain={[0,1.4]} range={[-.5,1.5]} xLabel="Nonnegative price p" yLabel="Required price regions">{({line,arrow,mark})=><>{line([0,0],[1/7,0],'cyan',{strokeWidth:4})}{mark([1/7,0],{color:'cyan',label:'1/7',dy:1.3})}{arrow([1,1],[1.35,1],'violet')}{mark([1,1],{color:'violet',shape:'square',label:'1'})}</>}</Plot><Facts rows={[["C beats or ties S",'p≤1/7'],['C beats or ties M','p≥1'],['Overlap','None: unsupported by this weighted family']]}/></Figure>;
}
export function UnitConversion() {
  const rows=deploymentCandidates.filter(row=>['S','M','L'].includes(row.id));
  const views=[{name:'Milliseconds',factor:1,price:.2,winner:'M'},{name:'Seconds, unchanged price',factor:1/1000,price:.2,winner:'L'},{name:'Seconds, converted price',factor:1/1000,price:200,winner:'M'}];
  return <Figure id="C44" caption="Unit conversion preserves the preference only when the coefficient changes with it. These views deliberately use the original three candidates.">{views.map(view=><div key={view.name}><Plot domain={[0,80*view.factor]} range={[4,16]} xLabel={view.factor===1?'Latency (ms)':'Latency (seconds)'} yLabel="Error (%)">{({mark})=>rows.map(row=>mark([row.latencyMs*view.factor,row.error*100],{color:identity[row.id][0],shape:identity[row.id][1],label:row.id,selected:row.id===view.winner}))}</Plot><Operation>{view.name}: p = {view.price}; selected {view.winner}.</Operation><Table caption="Both score terms and their sum" headers={['Model','Error','Price × latency','Score']} rows={rows.map(row=>[row.id,number(100*row.error),`${view.price} × ${number(row.latencyMs*view.factor)}`,number(100*row.error+view.price*row.latencyMs*view.factor)])}/></div>)}</Figure>;
}
export function HardBoundAndLexicographic() {
  const sorted=[...deploymentCandidates].sort((a,b)=>a.error-b.error||a.latencyMs-b.latencyMs||a.id.localeCompare(b.id));
  return <Figure id="C45" caption="A hard latency bound filters first. Lexicographic comparison orders the complete declared tuple instead."><CandidateScatter rows={deploymentCandidates.filter(row=>row.latencyMs<=15)} limit={15} selection="C"/><Operation>S=(12%,8 ms) and C=(11%,15 ms) fit; lower error selects C.</Operation><Table caption="Lexicographic error → latency → identity" headers={['Position','Identity','Error (%)','Latency (ms)']} rows={sorted.map((row,i)=>[i+1,row.id,number(row.error*100),row.latencyMs])}/></Figure>;
}
export function PositiveWeightProof() {
  return <Figure id="C46" caption="In the exact illustrative pair A=(1,1), B=(2,1), A improves one objective and ties the other. Ignoring the improved objective can tie their scores."><Panels><Plot domain={[0,3]} range={[0,3]} equal xLabel="First objective" yLabel="Second objective">{({line,mark,arrow})=><>{line([0,2],[2,0],'amber')}{line([0,3],[3,0],'amber',{strokeDasharray:'4 4'})}{mark([1,1],{color:'cyan',label:'A',dy:1.3})}{mark([2,1],{color:'violet',shape:'square',label:'B'})}{arrow([1,1],[1.6,1.6],'neutral')}</>}</Plot><Plot domain={[0,3]} range={[0,3]} equal xLabel="First objective (weight 0)" yLabel="Second objective (weight 1)">{({line,mark})=><>{line([0,1],[3,1],'amber')}{mark([1,1],{color:'cyan',label:'A'})}{mark([2,1],{color:'violet',shape:'square',label:'B'})}</>}</Plot></Panels><Facts rows={[["Weights (1,1)",'Scores: A=2, B=3'],['Weights (0,1)','Scores: A=1, B=1; first objective ignored']]}/></Figure>;
}

// The chosen label tries several sides of its point and keeps the first one that stays inside the
// plot and clear of the fixed x=0, x=1, x=2 (and midpoint) labels and of the curve's local direction.
function placeChosen(point,selected,upper,{x,y,em},lines=[]){
  const font=.875*em,hi=upper?6:4.5;
  const box=(text,px,py,anchor)=>{const w=text.length*.6*font,l=anchor==='end'?px-w:anchor==='start'?px:px-w/2;return [l-2,py-font,l+w+2,py+.25*font];};
  const fixed=[[0,4,'x=0',.7,'middle'],[1,1,'x=1',0,'middle'],(upper?[4,0,'x=2',.45,'start']:[4,0,'x=2',-.3,'end'])].filter((_,i)=>Math.abs(selected-i)>=.06).map(([a,b,t,dx,anchor])=>box(t,x(a)+dx*em,y(b)-.8*em,anchor));
  if(upper) fixed.push(box('midpoint',x(2)+.6*em,y(2)-.65*em,'start'));
  const marks=[[0,4],[1,1],[4,0]].map(([a,b])=>[x(a)-.4*em,y(b)-.4*em,x(a)+.4*em,y(b)+.4*em]);
  const inside=b=>b[0]>=x(-.35) && b[2]<=x(hi) && b[1]>=y(hi) && b[3]<=y(-.35);
  // Drawn lines (the curve, chord, bound or score line) are sampled densely; no sample may fall in the box.
  const samples=lines.flatMap(l=>l.slice(1).flatMap((q,i)=>{const a=l[i],n=Math.max(1,Math.ceil(Math.hypot(x(q[0])-x(a[0]),y(q[1])-y(a[1]))/3));return Array.from({length:n+1},(_,k)=>[x(a[0]+(q[0]-a[0])*k/n),y(a[1]+(q[1]-a[1])*k/n)]);}));
  const clear=b=>[...fixed,...marks].every(o=>b[2]<=o[0]||o[2]<=b[0]||b[3]<=o[1]||o[3]<=b[1])&&samples.every(([px,py])=>px<=b[0]-2||px>=b[2]+2||py<=b[1]-2||py>=b[3]+2);
  const options=[[.6,1.35,'start'],[-.6,1.35,'end'],[.6,-.8,'start'],[-.6,-.8,'end'],[0,1.6,'middle'],[0,-1,'middle'],[.7,.35,'start'],[-.7,.35,'end']];
  for(const [dx,dy,anchor] of options){const b=box('chosen',x(point[0])+dx*em,y(point[1])+dy*em,anchor);if(inside(b)&&clear(b))return {dx,dy,anchor};}
  return null;
}
export function ContinuousPlane({selected=1,method,alpha=.5,epsilon=1,upper=false}) {
  const curvePoints=Array.from({length:121},(_,i)=>{const x=2*i/120;return [x*x,(x-2)**2];});
  const f=[selected*selected,(selected-2)**2];
  const score=alpha*f[0]+(1-alpha)*f[1];
  return <Plot domain={[-.35,upper?6:4.5]} range={[-.35,upper?6:4.5]} equal xLabel="f₁=x²" yLabel="f₂=(x−2)²">{({polygon,path,line,mark,x,y,f:em})=>{const scoreLine=method==='weighted'?(alpha===1?[[f[0],0],[f[0],4.5]]:[[0,score/(1-alpha)],[4.5,(score-alpha*4.5)/(1-alpha)]]):null;const chosen=placeChosen(f,selected,upper,{x,y,em},[curvePoints,...(scoreLine?[scoreLine]:[]),...(method==='epsilon'?[[[0,epsilon],[4.5,epsilon]]]:[]),...(upper?[[[0,4],[4,0]],[[2,2],[2,(Math.sqrt(2)-2)**2]]]:[]),[[0,-.35],[0,upper?6:4.5]],[[-.35,0],[upper?6:4.5,0]]]);return <>{upper && polygon([...curvePoints,[6,0],[6,6],[0,6]],'slate')}{path(curvePoints,'neutral')}{upper && <>{line([0,4],[4,0],'amber',{strokeDasharray:'5 4'})}{line([2,2],[2,(Math.sqrt(2)-2)**2],'neutral',{strokeDasharray:'3 3'})}{mark([2,2],{color:'neutral',hollow:true,label:'midpoint',dx:.6,anchor:'start'})}</>}{method==='weighted' && (alpha===1?line([f[0],0],[f[0],4.5],'amber'):line([0,score/(1-alpha)],[4.5,(score-alpha*4.5)/(1-alpha)],'amber'))}{method==='epsilon' && line([0,epsilon],[4.5,epsilon],'violet',{strokeDasharray:'5 4'})}{[[0,4],[1,1],[4,0]].map((p,i)=>mark(p,{color:'neutral',hollow:true,label:Math.abs(selected-i)<.06?'':['x=0','x=1','x=2'][i],dy:i===2&&!upper?1.1:-.8,dx:i===0||(i===2&&upper)?.45:0,anchor:i===0||(i===2&&upper)?'start':'middle'}))}{mark(f,{color:'rose',shape:'square',selected:true,label:chosen?'chosen':'',...(chosen?{...chosen,fixed:true}:{})})}</>;}}</Plot>;
}
export function ContinuousObjectives() {
  return <Figure id="C47" caption="The interval of decisions maps to a curved objective image. The values retain their function identities."><Plot domain={[-.2,2.2]} range={[-.5,.8]} xLabel="Decision x in [0,2]" yLabel="Feasible decisions">{({line,mark})=><>{line([0,0],[2,0],'neutral',{strokeWidth:4})}{[0,1,2].map(x=>mark([x,0],{color:'rose',shape:'square',label:String(x),...(x===0?{dx:-.4,dy:-.6,anchor:'end'}:{})}))}</>}</Plot><ContinuousPlane/><Table caption="Decision-to-objective correspondence" headers={['x','f₁=x²','f₂=(x−2)²']} rows={[[0,0,4],[1,1,1],[2,4,0]]}/></Figure>;
}
export function ContinuousDecisionRuler({selected,method,epsilon}) {
  const lower=method==='epsilon'?Math.max(0,2-Math.sqrt(epsilon)):0;
  return <><Plot domain={[-.2,2.2]} range={[-.6,.8]} xLabel="Decision x (fixed interval 0 to 2)" yLabel={method==='epsilon'?'Allowed by the current bound':'All available decisions'} description={`Decision interval [0,2]; current allowed interval [${number(lower)},2]; selected x=${number(selected)}`}>{({line,mark})=><>{line([0,0],[2,0],'slate',{strokeWidth:2,strokeDasharray:'3 4'})}{line([lower,0],[2,0],method==='epsilon'?'violet':'neutral',{strokeWidth:5})}{mark([0,0],{color:'slate',hollow:lower>0,label:'0',dy:1.4})}{mark([2,0],{color:'neutral',label:'2',dy:1.4})}{method==='epsilon' && lower>0 && lower<2 && mark([lower,0],{color:'violet',shape:'square',hollow:true})}{mark([selected,0],{color:'rose',shape:'square',selected:true,label:'chosen',dy:-1.2,dx:selected<.25?.5:selected>1.75?-.5:0,anchor:selected<.25?'start':selected>1.75?'end':'middle'})}</>}</Plot><Operation>{method==='epsilon'?`Solid violet interval: x∈[${number(lower)},2], since (x−2)²≤${number(epsilon)}. Its left endpoint minimizes x².`:'The weighted problem allows every x∈[0,2]; the rose point minimizes the current weighted score.'} The same rose identity maps to the chosen objective point below.</Operation></>;
}
export function ConvexUpperImage() {
  return <Figure id="C49" caption="The shaded region is the upper/right closure of the exact curve. The dashed chord belongs to that closure, while its interior is not on the raw curve."><ContinuousPlane upper selected={Math.sqrt(2)}/><Operation>Chord midpoint (2,2) is dominated by the attainable point (2,(√2−2)²)≈(2,.343146). The raw image therefore does not contain the chord midpoint.</Operation></Figure>;
}
export function PreferenceRoutes() {
  return <Figure id="C50" caption="The same catalogue supports different declared questions. Their answers reflect the stated preference, not a ranking of algorithms."><Panels><div><Bars high={25} label="Latency under the 15 ms requirement" rows={[{label:'S',value:8,color:'cyan',marker:15},{label:'C',value:15,color:'amber',marker:15}]}/><Operation>Then compare error: C 11% &lt; S 12%. Choose C.</Operation></div><div><Bars high={22} label="E+.2L" rows={deploymentCandidates.map(row=>({label:row.id,value:row.error*100+.2*row.latencyMs,color:identity[row.id][0]}))}/><Operation>Lowest score: M, 11.6.</Operation></div></Panels><Table caption="Lexicographic first entries (error, latency)" headers={['First','Second','Third','Fourth','Fifth']} rows={[["L (7,70)","M (8,18)","C (11,15)","S (12,8)","G (13,22)"]]}/><Operation>Error-first lexicographic choice: L. A separate hard 25 ms requirement would exclude it.</Operation></Figure>;
}
