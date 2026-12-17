import { finiteElbo, restrictedFiniteOptimum, covarianceEllipse, gaussianProjection } from '../../data/variational-inference-models.js';
import { normalPdf, range, normalCdf } from '../../data/variational-reading-models.js';
import { useId } from 'react';
import { VScene, VResponsive, VPlot, VLabel, VArrow, VTable, VBars, vf, vc } from './VariationalReadingPrimitives.jsx';

export function DensityShapes({ curves, label, xDomain=[-5,5], yDomain=[0,.8], tail=null, interval=null, coordinate='θ' }) {
  const series=curves.map((curve,i)=>({name:curve.name,points:range(...xDomain,241).map(x=>[x,normalPdf(x,curve.mean,curve.variance)]),colour:curve.colour || vc[i%4]}));
  if(tail!==null){const c=curves[0];series.push({name:c.name+'; shaded θ>'+vf(tail),points:range(tail,xDomain[1],121).map(x=>[x,normalPdf(x,c.mean,c.variance)]),colour:c.colour || vc[0],area:true});}
  if(interval){const c=curves[0];series.push({name:c.name+'; shaded interval',points:range(...interval,121).map(x=>[x,normalPdf(x,c.mean,c.variance)]),colour:c.colour || vc[0],area:true});}
  return <><VPlot label={label} xDomain={xDomain} yDomain={yDomain} xLabel={coordinate+', possible unknown'} yLabel="probability density" series={series} references={[{axis:'x',value:curves[0].mean,name:'first curve mean'},...(tail===null ? [] : [{axis:'x',value:tail,name:'tail threshold'}])]} />
    <VTable label={label+'; distribution parameters'} columns={['Curve','Mean','Variance','Density units']} rows={curves.map(c=>[c.name,vf(c.mean),vf(c.variance),'inverse '+coordinate+' units'])} /></>;
}
export function GaussianPlane({ target=[[1,.8],[.8,1]], covariance=[[.36,0],[0,.36]], targetMean=[0,0], mean=[0,0], label='Target and approximation covariance contours', radius=1, directions=false, controls=null }) {
  return <><VPlot label={label} xDomain={[-3,3]} yDomain={[-3,3]} xLabel="θ₁" yLabel="θ₂" equal width={680} height={630} series={[
    {name:`target p, radius ${radius}`,points:covarianceEllipse(target,targetMean,radius),colour:vc[1]},
    {name:`approximation q, radius ${radius}`,points:covarianceEllipse(covariance,mean,radius),colour:vc[0]},
  ]}>{({x,y})=>directions ? <g><VArrow x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} colour={vc[2]}/><VArrow x1={x(0)} y1={y(0)} x2={x(1)} y2={y(-1)} colour={vc[3]}/></g> : null}</VPlot>
  {controls}{directions && <p className="vi-series-key"><span style={{color:vc[2]}}>sum direction w=(1,1)</span><span style={{color:vc[3]}}>difference direction w=(1,−1)</span></p>}
  <VTable label="Full covariance entries; same coordinate units" columns={['Distribution','Mean₁','Mean₂','C₁₁','C₁₂','C₂₂']} rows={[[ 'target p',...targetMean.map(value=>vf(value)),vf(target[0][0]),vf(target[0][1]),vf(target[1][1])],['approximation q',...mean.map(value=>vf(value)),vf(covariance[0][0]),vf(covariance[0][1]),vf(covariance[1][1])]]} /></>;
}
export function FiniteRows({ result, label='All state contributions' }) {
  return <VTable label={label} columns={['State','Joint','p','q','q log joint','−q log q','q log(q/p)']} rows={result.rows.map((r,i)=>['ABC'[i],vf(r.joint),vf(r.posterior),vf(r.probability),vf(r.expectedLogJoint),vf(r.entropy),vf(r.kl)])} />;
}
export function FiniteShape({ result, controls = null }) {
  return <><VBars label="State probability masses; cyan target p, amber q" columns={['State','q','p']} rows={result.rows.map((r,i)=>['ABC'[i],r.probability,r.posterior])} max={1} controls={controls} /><FiniteRows result={result}/></>;
}
function Simplex() {
  const vertices=[[1,0,0],[0,1,0],[0,0,1]],p=[.2,.5,.3],best=restrictedFiniteOptimum(),q=best.q,current=[.2,.4,.4];
  const gap=finiteElbo(current).kl-best.kl;
  return <><VResponsive>{width=>{
      const base=Math.min(300,(width-64)*.7),bottom=base+48;
      const point=a=>[32+(width-64)*(a[1]+a[2]/2),bottom-base*a[2]];
      const pxy=point(p),qxy=point(q),cxy=point(current);
      return <VScene label="Probability simplex, the B=C family, and the reverse-KL projection of p onto it" width={width} height={bottom+48}>
        <polygon points={vertices.map(v=>point(v).join(',')).join(' ')} fill="none" stroke="#888" />
        <line x1={point([1,0,0])[0]} y1={point([1,0,0])[1]} x2={point([0,.5,.5])[0]} y2={point([0,.5,.5])[1]} stroke={vc[0]} strokeWidth={3} />
        <VLabel x={point([0,.5,.5])[0]+8} y={point([0,.5,.5])[1]+5} colour={vc[0]} halo>B=C</VLabel>
        {vertices.map((v,i)=><VLabel key={i} x={point(v)[0]} y={point(v)[1]+(i===2 ? -22 : 28)} anchor="middle">{'ABC'[i]}=1</VLabel>)}
        <line x1={pxy[0]} y1={pxy[1]} x2={qxy[0]} y2={qxy[1]} stroke={vc[1]} strokeWidth={2} strokeDasharray="5 4" />
        <circle cx={cxy[0]} cy={cxy[1]} r={9} fill="none" stroke={vc[2]} strokeWidth={2} />
        <circle cx={pxy[0]} cy={pxy[1]} r={5} fill={vc[1]} /><circle cx={qxy[0]} cy={qxy[1]} r={5} fill={vc[0]} />
        <VLabel x={pxy[0]+12} y={pxy[1]+5} colour={vc[1]} halo>p</VLabel>
        <VLabel x={pxy[0]-12} y={pxy[1]+25} anchor="end" colour={vc[1]} halo>KL .026</VLabel>
        <VLabel x={qxy[0]-14} y={qxy[1]-8} anchor="end" colour={vc[0]} halo>q*</VLabel>
      </VScene>;
    }}</VResponsive>
    <p className="vi-axis-label">Amber line: the B=C family. Dashed cyan: family error KL(q*‖p)={vf(best.kl)}. Ring: current a=.2, whose extra KL over q* is the optimization error {(gap/1e-5).toFixed(1)}×10⁻⁵ nats.</p>
    <VTable label="All simplex coordinates" columns={['Point','A','B','C']} rows={[['p',...p.map(value=>vf(value))],['q* optimum',...q.map(value=>vf(value))],['current, a=.2',...current.map(value=>vf(value))]]} /></>;
}
export function EvidenceBars({ rows, live = false }) {
  const pattern=useId();
  // The live lab keeps one fixed axis covering every reachable q (largest loss .916+log 5 at q_A=1).
  const extent=live ? 2.6 : 1;
  const span=(a,b)=>{const w=b-a;return Math.abs(w)<1e-9 ? 0 : Math.max(0,w);};
  const short=v=>vf(v,3).replace(/^0\./,'.');
  return <VResponsive>{measured=>{
    const width=Math.max(measured,260),left=14,right=width-14,x=v=>left+(right-left)*v/extent,rowHeight=84,head=34,height=head+rows.length*rowHeight+36;
    const fixed=-rows[0][1].logEvidence;
    return <VScene label="Loss −ELBO split into the fixed −log evidence and the KL gap" width={width} height={height}>
      <defs><pattern id={pattern} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={6} height={6} fill="#171717"/><line x1={0} y1={0} x2={0} y2={6} stroke={vc[1]} strokeWidth={3}/></pattern></defs>
      {/* The fixed level is drawn across each bar only, so it never runs through the value lines below them. */}
      {rows.map((_,i)=><line key={i} x1={x(fixed)} x2={x(fixed)} y1={i===0 ? head-6 : head+i*rowHeight+14} y2={head+i*rowHeight+52} stroke={vc[2]} strokeDasharray="5 4"/>)}
      <VLabel x={x(fixed)>200 ? Math.min(x(fixed),right-4) : x(fixed)+6} y={head-12} anchor={x(fixed)>200 ? 'end' : 'start'} colour={vc[2]} halo>−log p(D) = {short(fixed)}{live ? '' : ', fixed'}</VLabel>
      {rows.map(([name,r],i)=>{const y0=head+i*rowHeight,loss=-r.elbo;return <g key={name}>
        <VLabel x={left} y={y0+16}>{name}</VLabel>
        <rect x={x(0)} y={y0+24} width={span(x(0),x(fixed))} height={20} fill={vc[2]} opacity={.35}/>
        {r.kl>1e-12 && Number.isFinite(r.kl) && <rect x={x(fixed)} y={y0+24} width={span(x(fixed),x(loss))} height={20} fill={`url(#${pattern})`} stroke={vc[1]}/>}
        <line x1={x(loss)} x2={x(loss)} y1={y0+19} y2={y0+49} stroke={vc[0]} strokeWidth={3}/>
        <VLabel x={left} y={y0+68} colour={vc[0]}>−ELBO {short(loss)}, <tspan fill={vc[1]}>KL {short(r.kl)}</tspan></VLabel>
      </g>;})}
      <line x1={x(0)} x2={x(extent)} y1={height-30} y2={height-30} stroke="#888"/>
      {[0,extent/2,extent].map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1={height-30} y2={height-24} stroke="#888"/><VLabel x={x(v)} y={height-8} anchor={v===0 ? 'start' : v===extent ? 'end' : 'middle'}>{vf(v,3)}</VLabel></g>)}
    </VScene>;
  }}</VResponsive>;
}
export function EvidenceAxisNote() {
  return <p className="vi-axis-label">Horizontal axis: loss −ELBO in nats. Plain part: −log p(D). Hatched cyan: KL(q‖p). Amber tick: −ELBO.</p>;
}
function ProductGrid({mu=[-2,2],label='Initial product q₁q₂'}) {
  const variance=.36;
  const densities=[];
  for(let i=0;i<36;i++)for(let j=0;j<36;j++){
    const x=-5+(i+.5)*10/36,y=-5+(j+.5)*10/36;
    densities.push({x,y,value:normalPdf(x,mu[0],variance)*normalPdf(y,mu[1],variance)});
  }
  const maximum=Math.max(...densities.map(d=>d.value));
  return <><p className="vi-axis-label">Opacity = density / {vf(maximum)}.</p><VPlot label={label+'; actual density sampled at cell centres'} xDomain={[-5,5]} yDomain={[-5,5]} equal width={680} height={630} xLabel="θ₁" yLabel="θ₂">
    {({x,y})=><g>{densities.map((d,i)=><rect key={i} x={x(d.x-5/36)} y={y(d.y+5/36)} width={x(d.x+5/36)-x(d.x-5/36)} height={y(d.y-5/36)-y(d.y+5/36)} fill={vc[0]} opacity={d.value/maximum} />)}</g>}
  </VPlot><DensityShapes label="The two complete factors being multiplied" curves={[{name:'q₁',mean:mu[0],variance:.36},{name:'q₂',mean:mu[1],variance:.36}]} yDomain={[0,1]} /></>;
}
export default function FoundationDrawing({ id }) {
  const uniform=finiteElbo([1/3,1/3,1/3]),restricted=restrictedFiniteOptimum(),exact=finiteElbo([.2,.5,.3]);
  if(id==='V01')return <><DensityShapes label="A possible correction, its mean and its right tail" curves={[{name:'N(0,1)',mean:0,variance:1}]} tail={1} yDomain={[0,.5]}/><VTable label="Point versus interval event" columns={['Quantity','Value']} rows={[[ 'mean θ',0],['Pr(θ>1)',vf(1-normalCdf(1))],['Probability of exact point 0',0]]}/></>;
  if(id==='V02')return <><VPlot label="Approximation settings select complete distributions" xDomain={[-1,2]} yDomain={[-1,1.2]} xLabel="m, variational mean" yLabel="log s, variational log SD" equal height={570} series={[{name:'m=0, log s=0',unlisted:true,points:[[0,0]],connect:false,dots:true,colour:vc[0]},{name:'m=1, log s=log 2',unlisted:true,points:[[1,Math.log(2)]],connect:false,dots:true,colour:vc[1]}]}>{({x,y})=><g><VLabel x={x(0)+10} y={y(0)+22} colour={vc[0]} halo>N(0,1)</VLabel><VLabel x={x(1)-10} y={y(Math.log(2))+22} anchor="end" colour={vc[1]} halo>N(1,4)</VLabel></g>}</VPlot><DensityShapes label="Two selected settings on a common unknown axis" curves={[{name:'m=0, log s=0: N(0,1)',mean:0,variance:1},{name:'m=1, log s=log 2: N(1,4)',mean:1,variance:4}]} /></>;
  if(id==='V03')return <><VBars label="Actual multiplication and normalization on each state" columns={['State','Likelihood','Joint','Posterior']} rows={[[ 'A',.24,.08,.2],['B',.6,.2,.5],['C',.36,.12,.3]]} max={1} /><VTable label="Prior multiplication and total evidence" columns={['State','Prior','Likelihood','Prior×likelihood','Joint/.40']} rows={'ABC'.split('').map((s,i)=>[s,'1/3',[.24,.6,.36][i],[.08,.2,.12][i],[.2,.5,.3][i]])} /></>;
  if(id==='V04')return <><DensityShapes label="Original density, θ in 0…1" curves={[{name:'θ~N(0,1)',mean:0,variance:1}]} xDomain={[-4,4]} yDomain={[0,.5]} interval={[0,1]} /><DensityShapes coordinate="θ′" label="Transformed density, θ′=2θ in 0…2" curves={[{name:'θ′~N(0,4)',mean:0,variance:4}]} xDomain={[-8,8]} yDomain={[0,.5]} interval={[0,2]} /><VTable label="Matched intervals conserve probability" columns={['Coordinate','Interval','Probability','Peak density']} rows={[[ 'θ','[0,1]',vf(normalCdf(1)-.5),vf(normalPdf(0))],['θ′','[0,2]',vf(normalCdf(1)-.5),vf(normalPdf(0,0,4))]]} /></>;
  if(id==='V05')return <>{[[.5,.5,0],[.4,.5,.1],[1,0,0]].map((q,i)=>{const r=finiteElbo(q,[.4,.6,0]);return <div key={i}><FiniteShape result={r} /><p>Candidate {i+1}, q=({q.map(v=>vf(v)).join(', ')}): reverse KL {vf(r.kl)}.</p></div>;})}</>;
  if(id==='V07')return <><VBars signed label="Signed weighted log ratios; uniform q" columns={['State','q log(q/p)']} rows={uniform.rows.map((r,i)=>['ABC'[i],r.kl])} /><FiniteRows result={uniform}/><FiniteRows result={exact} label="Exact q=p gives zero in every contribution" /></>;
  if(id==='V08')return <><EvidenceBars rows={[['uniform q',uniform],['best restricted q*',restricted],['exact q=p',exact]]} /><EvidenceAxisNote/><VTable label="All actual objective/gap sums" columns={['q','ELBO','KL','ELBO+KL']} rows={[uniform,restricted,exact].map((r,i)=>[['uniform','restricted optimum','exact'][i],vf(r.elbo),vf(r.kl),vf(r.elbo+r.kl)])}/></>;
  if(id==='V09')return <><VPlot label="Concave log function and Jensen chord" xDomain={[.2,1.8]} yDomain={[-1.7,.7]} xLabel="positive ratio" yLabel="log ratio" series={[{name:'log curve',unlisted:true,points:range(.2,1.8).map(x=>[x,Math.log(x)]),colour:vc[1]},{name:'chord',unlisted:true,points:[[.5,Math.log(.5)],[1.5,Math.log(1.5)]],dots:true,colour:vc[0]},{name:'comparison',unlisted:true,points:[[1,.5*(Math.log(.5)+Math.log(1.5))],[1,0]],dots:true,colour:vc[2]}]}>{({x,y})=><g>
    <VLabel x={x(.3)+10} y={y(Math.log(.3))+5} colour={vc[1]} halo>log</VLabel>
    <VLabel x={x(.5)+8} y={y(Math.log(.5))+24} colour={vc[0]} halo>r=.5</VLabel>
    <VLabel x={x(1.5)+10} y={y(Math.log(1.5))+16} colour={vc[0]} halo>r=1.5</VLabel>
    <VLabel x={x(1)-8} y={y(0)-24} anchor="end" colour={vc[2]} halo>log E = 0</VLabel>
    <line x1={x(1)+3} x2={x(1.2)} y1={y(.5*(Math.log(.5)+Math.log(1.5)))+6} y2={y(-1)} stroke={vc[0]} strokeWidth={1} strokeDasharray="1 3"/>
    <VLabel x={x(1.8)} y={y(-1)+20} anchor="end" colour={vc[0]} halo>E log = −.144</VLabel>
  </g>}</VPlot><p className="vi-axis-label">Dashed cyan curve: log r. Amber chord joins the two equally weighted ratios r=.5 and r=1.5. At their mean ratio 1, the pale point is log E r = 0 and the amber point on the chord is E log r ≈ −.143841.</p><VTable label="Jensen uses the same two positive ratios" columns={['Operation','Value']} rows={[[ 'E log ratio',vf(.5*(Math.log(.5)+Math.log(1.5)))],['log E ratio',0]]} /></>;
  if(id==='V10')return <><VBars label="Uniform entropy contributions" columns={['State','−q log q']} rows={uniform.rows.map((r,i)=>['ABC'[i],r.entropy])} max={.4}/><VBars label="Concentrated entropy uses limiting zero terms; same axis" columns={['State','−q log q']} rows={finiteElbo([1,0,0]).rows.map((r,i)=>['ABC'[i],r.entropy])} max={.4}/></>;
  if(id==='V11')return <Simplex/>;
  if(id==='V12')return <><VPlot label="Restricted-family objective, exact optimum and current q" xDomain={[0,1]} yDomain={[-2.6,-.8]} xLabel={<>q<sub>A</sub>, with q<sub>B</sub>=q<sub>C</sub></>} yLabel="ELBO, nats" series={[{name:'restricted-family ELBO',points:range(0,1,201).map(a=>[a,finiteElbo([a,(1-a)/2,(1-a)/2]).elbo]),colour:vc[2]},{name:'current a=.2 (ring)',points:[[.2,finiteElbo([.2,.4,.4]).elbo]],connect:false,colour:vc[2]},{name:'restricted optimum a*',points:[[restricted.q[0],restricted.elbo]],connect:false,dots:true,colour:vc[0]}]}>{({x,y})=><g><circle cx={x(.2)} cy={y(finiteElbo([.2,.4,.4]).elbo)} r={8} fill="none" stroke={vc[2]} strokeWidth={2}/><line x1={x(0)} x2={x(1)} y1={y(Math.log(.4))} y2={y(Math.log(.4))} stroke={vc[2]} strokeDasharray="2 4"/><line x1={x(.08)} x2={x(.08)} y1={y(Math.log(.4))+4} y2={y(-2.2)} stroke={vc[2]} strokeWidth={1} strokeDasharray="1 3"/><VLabel x={x(.03)} y={y(-2.2)+20} colour={vc[2]} halo>log p(D) = −.916</VLabel></g>}</VPlot><VTable label="Family restriction and remaining optimization" columns={['Quantity','Value']} rows={[[ 'current a',.2],['optimal a*',vf(restricted.q[0])],['irreducible family KL',vf(restricted.kl)],['current excess KL',vf(finiteElbo([.2,.4,.4]).kl-restricted.kl)]]}/></>;
  if(id==='V13')return <><VBars signed label="Likelihood and prior-ratio ELBO terms" columns={['State','q log likelihood','−q log(q/prior)']} rows={uniform.rows.map((r,i)=>['ABC'[i],r.probability*Math.log([.24,.6,.36][i]),-r.probability*Math.log(3*r.probability)])}/><FiniteRows result={uniform}/></>;
  if(id==='V14')return <><VBars signed label="Original and half-likelihood event objectives; same q candidates" columns={['Candidate','Original ELBO','Half ELBO']} rows={[uniform,restricted,exact].map((r,i)=>[['uniform','restricted','exact'][i],r.elbo,r.elbo-Math.log(2)])}/><VTable label="Two valid binary event models; constants shift both objectives" columns={['Candidate','Original ELBO','Half-likelihood ELBO','KL unchanged','Original log Z','Half log Z']} rows={[uniform,restricted,exact].map((r,i)=>[['uniform','restricted','exact'][i],vf(r.elbo),vf(r.elbo-Math.log(2)),vf(r.kl),vf(r.logEvidence),vf(r.logEvidence-Math.log(2))])}/></>;
  if(id==='V16')return <><GaussianPlane/><DensityShapes coordinate="θ₁" label="Fix θ₂=1: target conditional θ₁ versus target marginal" curves={[{name:'conditional N(.8,.36)',mean:.8,variance:.36},{name:'marginal N(0,1)',mean:0,variance:1}]} yDomain={[0,.8]}/></>;
  if(id==='V17')return <><GaussianPlane label="Reverse-KL optimum keeps diagonal variance .36"/><GaussianPlane label="Forward-KL optimum is the product of target marginals" covariance={[[1,0],[0,1]]}/><VTable label="Projection directions cannot be substituted" columns={['Family','Variance each','Reverse KL']} rows={[[ 'reverse optimum',.36,vf(gaussianProjection().kl)],['forward optimum',1,vf(gaussianProjection(.8,'marginals').kl)]]}/></>;
  if(id==='V18')return <><GaussianPlane directions/><DensityShapes coordinate="θ₁+θ₂" label="Actual sum projection θ₁+θ₂" curves={[{name:'q sum N(0,.72)',mean:0,variance:.72},{name:'p sum N(0,3.6)',mean:0,variance:3.6}]} xDomain={[-6,6]} yDomain={[0,.8]}/><DensityShapes coordinate="θ₁−θ₂" label="Actual difference projection θ₁−θ₂" curves={[{name:'q difference N(0,.72)',mean:0,variance:.72},{name:'p difference N(0,.4)',mean:0,variance:.4}]} xDomain={[-6,6]} yDomain={[0,.8]}/><VBars label="Variance of actual sum and difference; cyan target, amber q" columns={['Quantity','q variance','p variance']} rows={[[ 'θ₁+θ₂',.72,3.6],['θ₁−θ₂',.72,.4]]} max={4}/></>;
  if(id==='V19')return <><GaussianPlane/><VPlot label="Orthogonal coordinates diagonalize Gaussian covariance" xDomain={[-3,3]} yDomain={[-3,3]} equal height={610} xLabel="(θ₁+θ₂)/√2" yLabel="(θ₁−θ₂)/√2" series={[{points:covarianceEllipse([[1.8,0],[0,.2]]),colour:vc[1]}]} /><VTable label="Transformed covariance and probability measure" columns={['Entry','Value']} rows={[[ 'sum-axis variance',1.8],['difference-axis variance',.2],['off diagonal covariance',0],['absolute Jacobian',1]]}/></>;
  if(id==='V20')return <><ProductGrid/><ProductGrid mu={[3.4,2]} label="After replacing complete q₁; q₂ unchanged"/><VTable label="Whole factors before and after the ordered replacement" columns={['State','q₁ mean','q₁ variance','q₂ mean','q₂ variance']} rows={[[ 'before',-2,.36,2,.36],['after',3.4,.36,2,.36]]}/></>;
  throw new Error(`No foundational drawing for ${id}`);
}
