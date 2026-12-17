import {Figure, Panels, Plot, Facts, Bars, Operation, ink, number, pair} from './ConstrainedReadingPrimitives.jsx';

const pale='#ded5bf';
import {FeasiblePlane} from './ConstrainedProjectionDrawings.jsx';
import {constraintPenaltyState, modifiedConstraintCost, originalConstraintCost, consensusAdmmState, paddedBounds, add, subtract} from '../../data/constrained-reading-models.js';

export function HardConstraint() {
  return <Figure id="C21" caption="The original parabola reaches zero at x=3, but the hard feasible ray ends at x=1."><Plot domain={[-1,3.5]} range={[-.7,9]} xLabel="Decision x" yLabel="Original cost f(x)">{({curve,line,arrow,mark})=><>{curve(originalConstraintCost,'cyan')}{arrow([1,-.4],[-.8,-.4],'neutral')}{line([1,0],[1,8.5],'violet',{strokeDasharray:'6 4'})}{mark([1,2],{color:'rose',shape:'square',label:'(1,2)',dx:-.45,dy:1,anchor:'end'})}{mark([3,0],{color:'cyan',hollow:true,label:'excluded',dy:-.7,anchor:'end'})}</>}</Plot></Figure>;
}
export function PenaltyPlot({mode='quadratic',strength=2}) {
  const state=constraintPenaltyState(mode,strength);
  const barrier=mode==='barrier';
  const slack=1-state.optimum;
  // Log-spaced positive slacks resolve the boundary without ever evaluating log(0).
  // Include the analytic minimizer itself, rather than hoping a uniform grid hits it.
  const nearSlack=barrier?Math.min(slack/100,.0001):1;
  const barrierXs=barrier?[...Array.from({length:201},(_,i)=>1-Math.exp(Math.log(2.2)+(Math.log(nearSlack)-Math.log(2.2))*i/200)),state.optimum].sort((a,b)=>a-b):[];
  const ymax=mode==='quadratic'?Math.max(12,modifiedConstraintCost(mode,strength,3.4)):12;
  const excess=q=>(2*slack*(q-1)+.5*slack*slack*(q*q-1))/strength-Math.log(q);
  const slackRatios=barrier?[...Array.from({length:161},(_,i)=>Math.exp(Math.log(.0001)+(Math.log(2.5)-Math.log(.0001))*i/160)),1].sort((a,b)=>a-b):[];
  const added=barrier?'barrier':'penalty';
  const addedAt=x=>modifiedConstraintCost(mode,strength,x)-originalConstraintCost(x);
  // Each curve is named on the drawing in its own colour; a surface-coloured halo keeps a
  // name legible where another curve passes behind it.
  const sumAt=x=>modifiedConstraintCost(mode,strength,x);
  // Curve names are placed by trying candidate anchors in order and keeping the first whose
  // estimated text box stays inside the plot and clear of the other names and of the x* label.
  const placeNames=({x,y,f})=>{
    const font=.875*f,box=(text,px,py,anchor)=>{const w=text.length*.6*font,l=anchor==='end'?px-w:anchor==='start'?px:px-w/2;return [l-2,py-font,l+w+2,py+.25*font];};
    const inside=b=>b[0]>=x(-1.2) && b[2]<=x(3.5) && b[1]>=y(ymax) && b[3]<=y(-4);
    const clear=(b,taken)=>taken.every(o=>b[2]<=o[0]||o[2]<=b[0]||b[3]<=o[1]||o[3]<=b[1]);
    const star=Math.abs(state.optimum-1)<.05?box('x*',x(state.optimum)+.45*f,y(state.modifiedCost)-.8*f,'start'):box('x*',x(state.optimum),y(state.modifiedCost)-.8*f,'middle');
    // Every drawn stroke a name must keep clear of: the three curves, both zero axes and the x=1 boundary.
    const curveXs=barrier?barrierXs:Array.from({length:471},(_,i)=>-1.2+i/100),pts=[];
    for(const fn of [sumAt,addedAt,originalConstraintCost])for(const v of (fn===originalConstraintCost?Array.from({length:471},(_,i)=>-1.2+i/100):curveXs)){const c=fn(v);if(Number.isFinite(c)&&c<=ymax&&c>=-4)pts.push([x(v),y(c)]);}
    const vertical=[x(0),x(1)],horizontal=[y(0)];
    const stroke=b=>pts.some(([px,py])=>px>b[0]&&px<b[2]&&py>b[1]&&py<b[3])||vertical.some(v=>v>b[0]&&v<b[2])||horizontal.some(h=>h>b[1]&&h<b[3]);
    const ok=v=>v!==null && Number.isFinite(v) && v<ymax && v>-4;
    const xs=barrier?[-.9,-.7,-.5,-.3,-.1,.1,.3,.5,.6,.7]:[3.4,3.25,3.1,2.95,2.8,2.65,2.5,2.35,2.2,2.05,1.9,1.75,1.6,1.45,1.3];
    const fx=[3.4,3.1,2.8,2.4,2,-.8];
    const specs=[
      {key:'sum',text:`f + ${added}`,c:'cyan',fn:sumAt,xs,offsets:[[-.4,-.45,'end'],[.4,1.1,'start'],[0,-.6,'middle'],[-.4,1.1,'end'],[.4,-.45,'start'],[0,1.4,'middle']]},
      {key:'added',text:added,c:'violet',fn:addedAt,xs:barrier?[-.9,-.7,-.5,-.3,-.1,.1,.3]:[2.2,2.5,1.9,2.8,1.6,3.1,2.35,2.05,2.65,1.75,2.95,3.25],offsets:[[.4,1.1,'start'],[-.4,1.1,'end'],[0,-.6,'middle'],[.4,-.45,'start'],[-.4,-.45,'end'],[0,1.4,'middle']]},
      {key:'f',text:'f',c:pale,fn:originalConstraintCost,xs:fx,offsets:[[0,-.6,'middle'],[0,1.2,'middle']]},
    ];
    const taken=[star],placed=[];
    for(const spec of specs){
      let chosen=null;
      for(const at of spec.xs){const v=spec.fn(at);if(!ok(v))continue;for(const [dx,dy,anchor] of spec.offsets){const px=x(at)+dx*f,py=y(v)+dy*f,b=box(spec.text,px,py,anchor);if(inside(b)&&clear(b,taken)&&!stroke([b[0]-2,b[1]-2,b[2]+2,b[3]+2])){chosen={px,py,anchor,b};break;}}if(chosen)break;}
      if(chosen){taken.push(chosen.b);placed.push({...spec,...chosen});}
    }
    return placed;
  };
  const names=p=>placeNames(p).map(n=><text key={n.key} x={n.px} y={n.py} textAnchor={n.anchor} fill={p.color(n.c)} stroke={ink.surface} strokeWidth={.3*p.f} strokeLinejoin="round" paintOrder="stroke" fontWeight="600">{n.text}</text>);
  return <><Plot domain={[-1.2,3.5]} range={[-4,ymax]} xLabel="Decision x" yLabel="Cost contribution and sum" description={`${mode} strength ${strength}: original cost f, added ${added} term, their sum f + ${added}, and the computed minimizer`}>{p=>{const {curve,path,line,mark}=p;return <>{curve(originalConstraintCost,pale)}{barrier?<>{path(barrierXs.map(x=>[x,addedAt(x)]),'violet',{strokeDasharray:'6 4'})}{path(barrierXs.map(x=>[x,modifiedConstraintCost(mode,strength,x)]),'cyan',{strokeWidth:3.6})}</>:<>{curve(addedAt,'violet',-1.2,3.4,{strokeDasharray:'6 4'})}{curve(x=>modifiedConstraintCost(mode,strength,x),'cyan',-1.2,3.4,{strokeWidth:3.6})}</>}{line([1,-4],[1,ymax],'neutral',{strokeDasharray:'3 4'})}{mark([state.optimum,state.modifiedCost],{color:'rose',shape:'square',label:'x*',dy:-.8,...(Math.abs(state.optimum-1)<.05?{dx:.45,anchor:'start'}:{})})}{names(p)}</>;}}</Plot>{/* A key under the plot names all three curves at every width, so no name is lost when the drawing has no free spot for it. */}<ul className="co-curve-key" aria-label="Curve key">{[['f',pale,'none',2],[added,ink.violet,'6 4',2],[`f + ${added}`,ink.cyan,'none',3.6]].map(([text,c,dash,w])=><li key={text}><svg width="30" height="10" viewBox="0 0 30 10" aria-hidden="true"><line x1="1" x2="29" y1="5" y2="5" stroke={c} strokeWidth={w} strokeDasharray={dash==='none'?undefined:dash}/></svg><span style={{color:c}}>{text}</span></li>)}</ul><Operation>Pale solid f: the original cost. Violet dashed: the added {added} term. Heavy cyan: their sum, the objective actually minimized. Dotted line: the boundary x=1; rose square: the modified minimum x*.{barrier?' The original f continues beyond 1; the barrier term and the sum do not.':''}</Operation>{barrier && <><Plot domain={[-.2,1.1]} range={[-.5,.65]} xLabel="Slack s=1−x (domain ruler)" yLabel="Barrier requires s>0" description="Open zero slack is excluded; positive slacks are allowed; the arrow continues to larger slack">{({arrow,mark})=><>{arrow([0,0],[1,0],'violet')}{mark([0,0],{color:'neutral',hollow:true,label:'excluded',dx:.6,dy:1.4,anchor:'start'})}</>}</Plot><Operation>Open s=0 means excluded x=1. The actual minimum has s* = {number(slack)} and x* = {number(state.optimum)}. The following detail uses q=s/s* and rescales excess cost by the positive τ = {number(strength)}.</Operation><Plot domain={[0,2.5]} range={[-.4,7.5]} xLabel="Slack ratio q=(1−x)/s*" yLabel="Excess total cost / τ" description={`Near-boundary detail: [H(1-q s*)-H(x*)]/tau, with optimum q=1. q=0 is excluded and is an asymptote. Positive slack at the minimum is ${number(slack)}.`}>{({path,line,mark,arrow})=><>{line([0,-.4],[0,7.5],'neutral',{strokeDasharray:'3 4'})}{path(slackRatios.map(q=>[q,excess(q)]),'cyan')}{mark([1,0],{color:'rose',shape:'square',selected:true,label:'minimum',dy:-.8})}{arrow([.04,5.7],[.008,7.1],'cyan')}</>}</Plot><Operation>Dashed q=0 is the vertical asymptote: total cost increases without bound as q→0⁺. The curve contains the exact q=1 minimum and samples only positive q; no point at the excluded boundary has a finite cost. A unit on this vertical axis is τ units of total cost.</Operation></>}</>;
}
export function QuadraticPenalty() {
  const x=5/3;
  return <Figure id="C22" caption="The same x=5/3 links a positive violation, its quadratic cost, and the summed objective."><Panels><Plot domain={[-1,3]} range={[-.2,2.5]} xLabel="Decision x" yLabel="Violation max(x−1,0)">{({curve,mark})=><>{curve(t=>Math.max(0,t-1),'rose')}{mark([x,2/3],{color:'rose',shape:'square',label:'2/3'})}</>}</Plot><Plot domain={[-1,3]} range={[-.2,4.5]} xLabel="Decision x" yLabel="Added cost: μ=2">{({curve,mark})=><>{curve(t=>Math.max(0,t-1)**2,'violet')}{mark([x,4/9],{color:'violet',shape:'square',label:'4/9'})}</>}</Plot></Panels><PenaltyPlot/><Operation>At x=5/3: original 8/9 + addition 4/9 = total 4/3. Violation remains 2/3.</Operation></Figure>;
}
export function HingePenalty() {
  return <Figure id="C23" caption="A corner permits a whole interval of subgradient slopes. At ρ=2 that interval contains zero."><PenaltyPlot mode="hinge" strength={2}/><Plot domain={[-2.5,1.5]} range={[-.5,1.5]} xLabel="One-sided slope / subgradient" yLabel="At x=1">{({line,mark})=><>{line([-2,0],[0,0],'rose',{strokeWidth:4})}{mark([-2,0],{color:'rose',label:'−2',dy:1.2})}{mark([0,0],{color:'rose',label:'0',dx:.45,dy:1.2,anchor:'start'})}{line([-2,1],[-1,1],'violet',{strokeWidth:4})}{mark([-1,1],{color:'violet',label:'−1'})}</>}</Plot><Facts rows={[["ρ=2",'Left −2, right 0; minimum at x=1'],['ρ=1','Left −2, right −1; minimum moves to x=2']]}/></Figure>;
}
export function LogBarrier() {
  return <Figure id="C24" caption="The barrier is evaluated only at x<1. Its vertical asymptote is not a finite value at the boundary."><PenaltyPlot mode="barrier" strength={1}/><Facts rows={[["Minimum",number(2-Math.sqrt(2))],['Positive slack',number(Math.sqrt(2)-1)],['Boundary x=1','Excluded from the logarithm domain']]}/></Figure>;
}
export function FamilyMinima() {
  const modes=['quadratic','hinge','barrier'];
  return <Figure id="C25" caption="Equal numeric strength 2 describes three different objective modifications.">{modes.map(mode=>{const s=constraintPenaltyState(mode,2);return <div key={mode}><Plot domain={[-1,3.4]} range={[-1,10]} xLabel="Decision x" yLabel={`${mode}, strength 2`}>{({curve,line,mark})=><>{curve(x=>modifiedConstraintCost(mode,2,x),'cyan',-1,mode==='barrier'?.985:3.4)}{line([1,-1],[1,10],'neutral',{strokeDasharray:'5 4'})}{mark([s.optimum,s.modifiedCost],{color:'rose',shape:'square',label:number(s.optimum,4),...(mode==='quadratic'?{}:{dx:-.2,dy:1.45,anchor:'start'})})}</>}</Plot><Facts rows={[["Original f(x*)",number(s.originalCost)],['Violation',number(s.violation)]]}/></div>;})}</Figure>;
}
export function PenaltyConditioning() {
  return <Figure id="C26" caption="Larger μ reduces violation while increasing the curvature of the violating branch. These are different quantities, not runtime measurements."><Panels><Plot domain={[0,40]} range={[0,2.2]} xLabel="Penalty μ" yLabel="Violation 2/(1+μ)">{({curve,line,mark})=><>{curve(x=>2/(1+x),'rose')}{line([0,.1],[40,.1],'neutral',{strokeDasharray:'4 4'})}{mark([19,.1],{color:'rose',hollow:true,label:'μ=19',dy:-.8})}</>}</Plot><Plot domain={[0,40]} range={[0,44]} xLabel="Penalty μ" yLabel="Outside curvature 1+μ">{({curve,mark})=><>{curve(x=>1+x,'violet')}{mark([19,20],{color:'violet',shape:'square',label:'20'})}</>}</Plot></Panels><Operation>Violation &lt;.1 requires μ&gt;19. At μ=19 it equals .1.</Operation></Figure>;
}

export function CopyPlane({variable='x',budget=1,bounds=[-1,3],points=[],segments=[]}) {
  const [lo,hi]=bounds;
  const lineStart=[Math.max(lo,budget-hi),Math.min(hi,budget-lo)];
  const lineEnd=[Math.min(hi,budget-lo),Math.max(lo,budget-hi)];
  return <Plot domain={bounds} range={bounds} equal xLabel={`${variable}₁`} yLabel={`${variable}₂ · ${variable==='x'?'nonnegative copy':'sum copy'}`}>{({polygon,line,mark,arrow})=><>{variable==='x'?polygon([[0,0],[hi,0],[hi,hi],[0,hi]],'cyan'):line(lineStart,lineEnd,'violet',{strokeDasharray:'6 5'})}{segments.map((s,i)=><g key={i}>{arrow(s.from,s.to,s.color,s.props)}</g>)}{points.map((p,i)=><g key={i}>{mark(p.point,p)}</g>)}</>}</Plot>;
}
export function DecisionCopies() {
  return <Figure id="C28" caption="One intended allocation has two mathematical copies; their coordinate values must ultimately agree."><div className="co-copy-correspondence"><p>One intended allocation<br/><strong>(.5,.5)</strong></p><svg width="100%" height="3rem" viewBox="0 0 200 50" aria-hidden="true"><path d="M100 0V15M100 15L45 43M100 15L155 43M45 33V43H55M145 43H155V33" fill="none" stroke="#deded9" strokeWidth="2"/></svg><div className="co-flow-inputs"><p style={{color:'#97BFCA'}}>x copy<br/>nonnegative coordinates</p><p style={{color:'#B8A6DA'}}>z copy<br/>sum equals 1</p></div>{[1,2].map(i=><div className="co-copy-link" key={i}><span style={{color:'#97BFCA'}}>x<sub>{i}</sub> = .5</span><svg width="4rem" height="1.4rem" viewBox="0 0 80 28" aria-hidden="true"><path d="M3 14H77M13 4L3 14L13 24M67 4L77 14L67 24" fill="none" stroke="#deded9" strokeWidth="2"/></svg><span style={{color:'#B8A6DA'}}>z<sub>{i}</sub> = .5</span></div>)}</div><Panels><CopyPlane points={[{point:[.5,.5],color:'cyan',label:'x'}]}/><CopyPlane variable="z" points={[{point:[.5,.5],color:'violet',shape:'square',label:'z'}]}/></Panels><Operation>The paired coordinates describe one allocation. Agreement means x=z; the copies do not create a second resource.</Operation></Figure>;
}
export function XSubproblem() {
  const centres=[[2,-.6],[.5,.5]],mean=[1.25,-.05],clipped=[1.25,0];
  return <Figure id="C29" caption="The original target and disagreement centre pull the unrestricted minimum to their weighted average; the orthant then clips its negative entry."><Plot domain={[-1.2,3.2]} range={[-1.2,3.2]} equal xLabel="x₁" yLabel="x₂ · x subproblem">{({polygon,path,mark,arrow,line,x,y,color})=><>{polygon([[0,0],[3.2,0],[3.2,3.2],[0,3.2]],'cyan')}{centres.map((c,i)=><g key={i}>{[.6,1].map(radius=>path(Array.from({length:101},(_,j)=>[c[0]+radius*Math.cos(j*Math.PI/50),c[1]+radius*Math.sin(j*Math.PI/50)]),i?'violet':'amber',{strokeWidth:1,strokeDasharray:i?'5 4':undefined}))}{mark(c,{color:i?'violet':'amber',shape:i?'square':'diamond',label:i?'z⁰−u⁰':'c',dy:i?-.8:1.3})}{arrow(c,mean,'neutral',{strokeDasharray:'3 4'})}</g>)}{mark(mean,{color:'cyan',hollow:true})}{/* The mean almost coincides with x¹, so its name sits in the free lower-left area with a leader. */}{line([.86,-.72],[mean[0]-.08,mean[1]-.08],'cyan',{strokeWidth:1})}<text x={x(.8)} y={y(-.86)} textAnchor="end" fill={color('cyan')}>mean</text>{mark(clipped,{color:'cyan',label:'x¹',dx:.4,dy:-.9,anchor:'start'})}</>}</Plot><Facts rows={[["c",'(2,−.6)'],['z⁰−u⁰','(.5,.5)'],['Mean at ρ=1','(1.25,−.05)'],['Nonnegative x¹','(1.25,0)']]}/></Figure>;
}
export function ZSubproblem() {
  return <Figure id="C30" caption="The new x¹ and old u⁰ supply the incoming point. Subtract .125 from each coordinate to reach the sum line."><CopyPlane variable="z" bounds={[-1,2]} points={[{point:[1.25,0],color:'cyan',label:'x¹+u⁰',dy:-.9},{point:[1.125,-.125],color:'violet',shape:'square',label:'z¹',dy:1.5}]} segments={[{from:[1.25,0],to:[1.125,-.125],color:'violet'}]}/><Operation>(1.25,0) − (.125,.125) = (1.125,−.125). The z copy satisfies the sum, despite a negative entry.</Operation></Figure>;
}
export function VectorPlane({vectors,bounds=[-.9,.9],label='Vector components'}) {
  return <Plot domain={bounds} range={bounds} equal xLabel="First component" yLabel={label}>{({arrow,mark})=><>{vectors.map((v,i)=><g key={i}>{arrow(v.start||[0,0],add(v.start||[0,0],v.value),v.color)}{mark(add(v.start||[0,0],v.value),{color:v.color,label:v.label,dy:v.dy ?? -.8,dx:v.dx ?? 0,anchor:v.anchor ?? 'middle',hollow:v.value.every(x=>x===0)})}</g>)}</>}</Plot>;
}
export function MultiplierUpdate() {
  return <Figure id="C31" caption="The multiplier accumulates the new disagreement; it is a vector in its own pane, not a third allocation."><VectorPlane bounds={[-.08,.22]} label="u update" vectors={[{value:[0,0],color:'amber',label:'u⁰=0',dy:1.4,dx:.5,anchor:'start'},{value:[.125,.125],color:'neutral',label:'r¹',dx:.7},{value:[.125,.125],color:'amber',label:'u¹',dy:1.4}]}/><Operation>u¹=u⁰+(x¹−z¹)=(.125,.125). The unscaled dual is y=ρu.</Operation></Figure>;
}
export function FirstConsensusStep() {
  // One plane, both copies: the four operations of the first iteration drawn in order and numbered.
  const c=[2,-.6],centre=[.5,.5],mean=[1.25,-.05],x1=[1.25,0],z1=[1.125,-.125],u1End=[1.375,.125];
  const tag=(text,point,c0,{dx=0,dy=0,anchor='middle'},{x,y,f,color})=><text data-clear="" data-ax={x(point[0])} data-ay={y(point[1])} x={x(point[0])+dx*f} y={y(point[1])+dy*f} textAnchor={anchor} fill={color(c0)} stroke={ink.surface} strokeWidth={.3*f} strokeLinejoin="round" paintOrder="stroke" fontWeight="600">{text}</text>;
  return <Figure id="C32" caption="The first ADMM iteration in order: 1 average, 2 clamp into C, 3 project onto D, 4 accumulate u. The second panel enlarges the dashed box. The cyan circle is the x copy and the violet square the z copy; the amber arrow is the multiplier vector u¹ drawn from x¹, a direction rather than an allocation."><Panels><Plot domain={[.3,2.2]} range={[-.75,.7]} equal xLabel="First coordinate" yLabel="Second coordinate · step 1" description="c=(2,−.6) and z⁰−u⁰=(.5,.5) average to the hollow point (1.25,−.05); the dashed box marks the enlarged region">{p=>{const {polygon,line,arrow,mark,path}=p;return <>{polygon([[.3,0],[2.2,0],[2.2,.7],[.3,.7]],'cyan',{fillOpacity:.2})}{line([.3,.7],[1.75,-.75],'violet',{strokeDasharray:'6 5'})}{path([[1,-.2],[1.5,-.2],[1.5,.2],[1,.2],[1,-.2]],'neutral',{strokeWidth:1,strokeDasharray:'3 3'})}{tag('C',[2.2,0],'cyan',{dx:-.4,dy:-.6,anchor:'end'},p)}{tag('D',[1.6,-.6],'violet',{dx:-.4,dy:1,anchor:'end'},p)}{arrow(c,mean,'neutral',{strokeDasharray:'2 4'})}{arrow(centre,mean,'neutral',{strokeDasharray:'2 4'})}{tag('1',[.875,.225],'neutral',{dx:.4,dy:-.4,anchor:'start'},p)}{mark(c,{color:'amber',shape:'diamond',label:'c',dx:-.7,dy:.35,anchor:'end'})}{mark(centre,{color:'violet',shape:'square',hollow:true,label:'z⁰−u⁰',dx:.4,dy:-.5,anchor:'start'})}{mark(mean,{color:'cyan',hollow:true})}</>;}}</Plot><Plot domain={[1,1.5]} range={[-.2,.2]} equal xLabel="First coordinate" yLabel="Second coordinate · steps 2–4" description="Enlarged: clamping (1.25,−.05) gives x¹=(1.25,0); projecting onto the sum line gives z¹=(1.125,−.125); u¹=x¹−z¹=(.125,.125) drawn from x¹">{p=>{const {polygon,line,arrow,mark}=p;return <>{polygon([[1,0],[1.5,0],[1.5,.2],[1,.2]],'cyan',{fillOpacity:.2})}{line([1,0],[1.2,-.2],'violet',{strokeDasharray:'6 5'})}{arrow(mean,x1,'cyan',{strokeWidth:3})}{arrow(x1,z1,'violet',{strokeWidth:3})}{arrow(x1,u1End,'amber',{strokeWidth:3})}{mark(mean,{color:'cyan',hollow:true})}{mark(x1,{color:'cyan'})}{mark(z1,{color:'violet',shape:'square'})}{tag('2: x¹',x1,'cyan',{dx:-.6,dy:-.35,anchor:'end'},p)}{tag('3: z¹',z1,'violet',{dx:.6,dy:.35,anchor:'start'},p)}{tag('4: u¹',u1End,'amber',{dx:-.5,dy:-.3,anchor:'end'},p)}{tag('D',[1.1,-.1],'violet',{dx:-.5,dy:-.2,anchor:'end'},p)}</>;}}</Plot></Panels><Facts rows={[["1 · average","c=(2,−.6) and z⁰−u⁰=(.5,.5) at ρ=1 give the hollow point (1.25,−.05)"],["2 · clamp into C","x¹=(1.25,0): nonnegative, but its sum is 1.25"],["3 · project x¹+u⁰ onto D","subtract (.125,.125): z¹=(1.125,−.125), correct sum, negative entry"],["4 · accumulate","u¹=u⁰+(x¹−z¹)=(.125,.125), a multiplier vector, not an allocation"]]}/></Figure>;
}
export function SignedResiduals() {
  return <Figure id="C33" caption="The primal residual is a connector between primal copies. The dual residual uses the change in z with a negative sign."><Panels><CopyPlane variable="z" bounds={[-.3,1.5]} points={[{point:[1.125,-.125],color:'violet',shape:'square',label:'z¹',dy:1.4},{point:[1.25,0],color:'cyan',label:'x¹',dx:-.4}]} segments={[{from:[1.125,-.125],to:[1.25,0],color:'neutral'}]}/><VectorPlane label="s¹ = −ρ(z¹−z⁰)" vectors={[{value:[-.625,.625],color:'rose',label:'s¹'}]}/></Panels><Facts rows={[["r¹",'(.125,.125); norm .176777'],['s¹','(−.625,.625); norm .883883']]}/></Figure>;
}
export function StoppingTests() {
  const frames=consensusAdmmState([2,-.6],1,1,1).frames;
  const row=frames[1];
  return <Figure id="C34" caption="Two independent norm tests are required. A missing dual residual at the initial state is not a passing zero."><Bars high={.2} label="Primal norm; marker is its tolerance" rows={[{label:'k=1',value:row.primalNorm,color:'slate',marker:row.primalTolerance},{label:'k=0',value:0,color:'slate',marker:frames[0].primalTolerance}]}/><Bars high={1} label="Dual norm; marker is its tolerance" rows={[{label:'k=1',value:row.dualNorm,color:'rose',marker:row.dualTolerance}]}/><Facts rows={[["k=0 dual",'Not available — no z update yet'],['Primal tolerance at k=1',number(row.primalTolerance)],['Dual tolerance at k=1',number(row.dualTolerance)],['Combined test at k=1','Not satisfied']]}/><Operation>ε<sub>pri</sub>=√2·10⁻⁴+10⁻³max(‖x‖,‖z‖); ε<sub>dual</sub>=√2·10⁻⁴+10⁻³‖ρu‖.</Operation></Figure>;
}
