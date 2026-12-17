import { coordinateAscent, covarianceEllipse, normalLogDensity, mixtureLogDensity, mixtureProjection, variationalGradients } from '../../data/variational-inference-models.js';
import { normalPdf, normalCdf, range } from '../../data/variational-reading-models.js';
import { VPlot, VScene, VResponsive, VLabel, VArrow, VTable, VBars, vf, vc } from './VariationalReadingPrimitives.jsx';
import { DensityShapes } from './VariationalFoundationDrawings.jsx';

// The part of segment p–q inside the plotted window m₁∈[−3,4], m₂∈[−3,3], so the line never runs past the axes.
function inPlane(p, q) {
  let lo=0, hi=1; const d=[q[0]-p[0], q[1]-p[1]];
  for (const [k, min, max] of [[0,-3,4],[1,-3,3]]) {
    if (Math.abs(d[k])<1e-12) { if (p[k]<min||p[k]>max) return []; continue; }
    const a=(min-p[k])/d[k], b=(max-p[k])/d[k];
    lo=Math.max(lo,Math.min(a,b)); hi=Math.min(hi,Math.max(a,b));
  }
  return lo<hi ? [lo,hi].map(t=>[p[0]+t*d[0], p[1]+t*d[1]]) : [];
}
export function CaviShape({ result, controls = null }) {
  const last=result.rows.at(-1);
  return <><VPlot label="Ordered individual factor updates on the mean-settings plane" xDomain={[-3,4]} yDomain={[-3,3]} xLabel="m₁, first variational mean" yLabel="m₂, second variational mean" equal height={620} series={[{name:'ordered update path',points:result.rows.map(r=>r.mean),dots:true},{name:'target mean (1,−1)',points:[result.targetMean],connect:false,dots:true,colour:vc[1]},{name:'target radius-one contour',points:covarianceEllipse(result.target,result.targetMean),colour:vc[1]}]}>{({x,y})=>{const rho=result.target[0][1];return <g>
      <polyline points={inPlane([1+rho*(-3+1),-3],[1+rho*(3+1),3]).map(([a,b])=>`${x(a)},${y(b)}`).join(' ')} fill="none" stroke={vc[2]} strokeWidth={1.5} strokeDasharray="2 4"/>
      <polyline points={inPlane([-3,-1+rho*(-3-1)],[4,-1+rho*(4-1)]).map(([a,b])=>`${x(a)},${y(b)}`).join(' ')} fill="none" stroke={vc[2]} strokeWidth={1.5} strokeDasharray="2 4"/>
    </g>;}}</VPlot><p className="vi-axis-label">Dotted pale lines: where factor one lands, m₁=1+ρ(m₂+1), and where factor two lands, m₂=−1+ρ(m₁−1).</p>{controls}
    <DensityShapes label="Current whole independent factors" curves={[{name:'q₁',mean:last.mean[0],variance:result.variance},{name:'q₂',mean:last.mean[1],variance:result.variance}]} xDomain={[-5,5]} yDomain={[0,1.3]}/>
    <VTable tall label="Every individual update, including initial state" columns={['Update','Changed factor','m₁','m₂','Total KL','Family KL','Optimization gap']} rows={result.rows.map(r=>[r.step,r.updated===null ? 'initial' : r.updated+1,...r.mean.map(value=>vf(value)),vf(r.kl),vf(r.familyGap),vf(r.optimizationGap)])} />
  </>;
}
export function MixtureShape({ result, controls = null }) {
  return <><VPlot label="Two target modes and the current single Gaussian" xDomain={[-8,8]} yDomain={[0,1.4]} xLabel="θ" yLabel="probability density; target cyan, q amber" series={[{name:'single Gaussian q',points:result.curves.map(r=>[r.value,r.approximation]),colour:vc[0]},{name:'two-mode target p',points:result.curves.map(r=>[r.value,r.target]),colour:vc[1]}]} />{controls}<VTable label="Current approximation and finite quadrature" columns={['Mean','SD','Mode separation','Approximate KL',<>Pr<sub>q</sub>(θ&gt;0)</>]} rows={[[vf(result.mean),vf(result.sd),vf(result.separation),vf(result.kl),vf(result.rightProbability)]]}/></>;
}
export function GradientShape({ result, selected=1, estimator='pathwise', controls=null }) {
  const row=result.rows[selected-1];
  const names=estimator==='pathwise' ? ['pathMean','pathLogSd'] : ['scoreMean','scoreLogSd'];
  const all=result.rows.flatMap(r=>names.map(name=>r[name]));
  const low=Math.min(0,result.exactMean,result.exactLogSd,...all),high=Math.max(0,result.exactMean,result.exactLogSd,...all);
  const margin=Math.max(1,(high-low)*.06);
  return <><VPlot label={estimator+' gradient contributions; every actual draw'} xDomain={[1,Math.max(2,result.count)]} yDomain={[low-margin,high+margin]} xLabel="actual independent draw index" yLabel="ELBO ascent contribution" series={names.map((name,i)=>({name:i===0 ? 'mean contributions' : 'log SD contributions',points:result.rows.map(r=>[r.index,r[name]]),connect:false,dots:true,colour:vc[i]}))} references={[{name:'analytic mean gradient',value:result.exactMean,colour:vc[0]},{name:'analytic log SD gradient',value:result.exactLogSd,colour:vc[1]}]} />{controls}
    <VTable open label="Selected complete transform and both estimators" columns={['Draw','ε','θ=m+sε','Target slope','log p−log q','Path m','Path log s','Score m','Score log s']} rows={[[row.index,...['noise','value','targetSlope','logRatio','pathMean','pathLogSd','scoreMean','scoreLogSd'].map(k=>vf(row[k]))]]} />
    <VTable label="Both computed means and their sample MCSE; analytic references" columns={['Estimator coordinate','Computed mean','Sample MCSE','Exact gradient']} rows={['pathMean','pathLogSd','scoreMean','scoreLogSd'].map(k=>[{pathMean:'pathwise, mean m',pathLogSd:'pathwise, log s',scoreMean:'score, mean m',scoreLogSd:'score, log s'}[k],vf(result.estimates[k].average),vf(result.estimates[k].mcse),vf(k.endsWith('Mean') ? result.exactMean : result.exactLogSd)])}/>
    <VTable tall label="All complete actual gradient rows" columns={['Draw','ε','θ','Path m','Path log s','Score m','Score log s']} rows={result.rows.map(r=>[r.index,...['noise','value','pathMean','pathLogSd','scoreMean','scoreLogSd'].map(k=>vf(r[k]))])}/>
  </>;
}
// One declared draw traced through θ=m+sε (pathwise) or held fixed while q moves (score).
function ReparamDrawing({ score=false }) {
  const m=0,s=1.2,e=1.5,theta=m+s*e,tm=1.5,ts=.7;
  const g=(tm-theta)/(ts*ts),ratio=normalLogDensity(theta,tm,ts)-normalLogDensity(theta,m,s);
  const scoreM=(theta-m)/(s*s),scoreS=(theta-m)**2/(s*s)-1;
  return <><VResponsive>{measured=>{
    const width=Math.max(measured,260),L=16,R=width-16,D=R-L,xe=v=>L+(v+3)/6*D,xt=v=>L+(v+4)/8*D,ye=120,yt=330,k=150;
    const curve=(xs,f,map,base)=>range(...xs,121).map(v=>`${map(v)},${base-k*f(v)}`).join(' ');
    return <VScene label={score ? 'Score estimator: the draw θ stays fixed while q moves' : 'Pathwise estimator: base noise ε mapped through θ=m+sε'} width={width} height={score ? 450 : 476}>
      <VLabel x={L} y={24}>base noise ε ~ N(0,1)</VLabel>
      <polyline points={curve([-3,3],v=>normalPdf(v),xe,ye)} fill="none" stroke={vc[2]} strokeWidth={2}/>
      <line x1={xe(-3)} x2={xe(3)} y1={ye} y2={ye} stroke="#888"/>
      {[-3,0,3].map(v=><VLabel key={v} x={xe(v)} y={ye+22} anchor={v<0 ? 'start' : v>0 ? 'end' : 'middle'}>{vf(v)}</VLabel>)}
      <circle cx={xe(e)} cy={ye} r={6} fill={vc[0]}/><VLabel x={xe(e)-10} y={ye-10} anchor="end" colour={vc[0]} halo>ε = 1.5</VLabel>
      <VArrow x1={xe(e)} y1={ye+8} x2={xt(theta)} y2={yt-8} colour={vc[0]}/>
      <VLabel x={Math.min(xe(e),xt(theta))-12} y={(ye+yt)/2-28} anchor="end" colour={vc[0]} halo>θ = m + sε</VLabel>
      <polyline points={curve([-4,4],v=>normalPdf(v,tm,ts*ts),xt,yt)} fill="none" stroke={vc[1]} strokeWidth={2} strokeDasharray="7 4"/>
      <polyline points={curve([-4,4],v=>normalPdf(v,m,s*s),xt,yt)} fill="none" stroke={vc[0]} strokeWidth={2}/>
      {score && <polyline points={curve([-4,4],v=>normalPdf(v,m+.6,s*s),xt,yt)} fill="none" stroke={vc[0]} strokeWidth={1.5} strokeDasharray="3 4" opacity={.8}/>}
      <VLabel x={xt(tm)} y={yt-k*normalPdf(tm,tm,ts*ts)-10} anchor="end" colour={vc[1]} halo>target N(1.5, .7²)</VLabel>
      <VLabel x={L} y={262} colour={vc[0]} halo>q = N(0, 1.2²)</VLabel>
      <line x1={xt(-4)} x2={xt(4)} y1={yt} y2={yt} stroke="#888"/>
      {[-4,4].map(v=><VLabel key={v} x={xt(v)} y={yt+22} anchor={v<0 ? 'start' : 'end'}>{vf(v)}</VLabel>)}
      <circle cx={xt(theta)} cy={yt} r={6} fill={vc[0]}/><VLabel x={xt(theta)} y={yt+44} anchor="middle" colour={vc[0]} halo>{score ? 'θ = 1.8, fixed' : 'θ = 1.8'}</VLabel>
      {score ? <>
        <line x1={xt(theta)} x2={xt(theta)} y1={yt-k*normalPdf(theta,m,s*s)} y2={yt-k*normalPdf(theta,m+.6,s*s)} stroke={vc[0]} strokeWidth={4}/>
        <VLabel x={xt(theta)-12} y={yt+22} anchor="end" colour={vc[0]} halo>q(θ) rises</VLabel>
        <VLabel x={L} y={yt+80}>∂ log q(θ)/∂m = 1.25</VLabel>
        <VLabel x={L} y={yt+108}>∂ log q(θ)/∂ log s = 1.25</VLabel>
      </> : <>
        <VArrow x1={xt(theta)} y1={yt+62} x2={xt(theta+1)} y2={yt+62} colour={vc[0]}/>
        <VLabel x={L} y={yt+86} colour={vc[0]} halo>∂θ/∂m = 1</VLabel>
        <VArrow x1={xt(theta)} y1={yt+102} x2={xt(theta+s*e)} y2={yt+102} colour={vc[0]}/>
        <VLabel x={L} y={yt+126} colour={vc[0]} halo>∂θ/∂ log s = sε = 1.8</VLabel>
        <VArrow x1={xt(theta)} y1={yt-14} x2={xt(theta)-42} y2={yt-14} colour={vc[1]}/>
        <VLabel x={xt(theta)-50} y={yt+22} anchor="end" colour={vc[1]} halo>g(θ) ≈ −.61</VLabel>
      </>}
    </VScene>;
  }}</VResponsive>
  <p className="vi-axis-label">{score
    ? <>θ stays at 1.8 while q moves; the dotted amber curve is q with m nudged from 0 to .6: ∂ log q(θ)/∂m = (θ−m)/s² = 1.25 and ∂ log q(θ)/∂ log s = (θ−m)²/s² − 1 = 1.25. Each rate multiplies the same log ratio log p − log q ≈ {vf(ratio)}, giving score contributions ≈ {vf(ratio*scoreM)} for m and ≈ {vf(ratio*scoreS)} for log s.</>
    : <>Pathwise contributions at this draw: m receives g(θ) ≈ {vf(g)}; log s receives 1 + sε·g(θ) ≈ {vf(1+s*e*g)}. The arrows below the θ axis have the lengths of the two derivatives, in θ units.</>}</p></>;
}
export default function GradientDrawing({ id }) {
  const cavi=coordinateAscent(.8,24),gradient=variationalGradients();
  if(id==='V21')return <><VPlot label="Expected log-joint quadratic selects the updated first factor" xDomain={[-2,6]} yDomain={[-42,1]} xLabel="θ₁" yLabel="expected log-joint kernel; additive constant omitted" series={[{points:range(-2,6).map(x=>[x,-((x-3.4)**2)/(2*.36)])}]} /><DensityShapes coordinate="θ₁" label="Exponentiate and normalize the complete updated factor" curves={[{name:'updated q₁=N(3.4,.36)',mean:3.4,variance:.36}]} xDomain={[-2,6]} yDomain={[0,.8]}/><VTable label="Square-completion parameters" columns={['Old m₂','Target μ₁','Target μ₂','ρ','New m₁','New variance']} rows={[[2,1,-1,.8,3.4,.36]]}/></>;
  if(id==='V23')return <><VPlot label="Total KL decreases toward the fixed family gap" xDomain={[0,24]} yDomain={[0,46]} xLabel="individual update count" yLabel="KL, nats" series={[{name:'total KL',points:cavi.rows.map(r=>[r.step,r.kl]),dots:true}]} references={[{name:'irreducible family KL',value:cavi.familyGap,colour:vc[1]}]}/><VTable tall label="All KL values and optimization gaps" columns={['Update','Total KL','Family gap','Optimization gap']} rows={cavi.rows.map(r=>[r.step,vf(r.kl),vf(r.familyGap),vf(r.optimizationGap)])}/></>;
  if(id==='V24')return <><VPlot label="Ordered and simultaneous operations use different second operands" xDomain={[-.5,2]} yDomain={[-2,.5]} equal height={570} xLabel="m₁" yLabel="m₂" series={[{name:'ordered factor updates',points:[[0,0],[1.5,0],[1.5,-.75]],dots:true},{name:'simultaneous old-operand updates',points:[[0,0],[1.5,-1.5]],dots:true,colour:vc[1]}]} /><VTable label="Operand values in the same declared target" columns={['Method','First new m₁','m₁ used in second update','New m₂']} rows={[[ 'ordered',1.5,1.5,-.75],['simultaneous',1.5,0,-1.5]]}/></>;
  if(id==='V26'){
    const candidates=[[0,3],[-3,1],[3,1]],n=1440,h=18/n;
    const rows=candidates.flatMap(([mean,sd])=>[0,240,480,720,960,1200,1440].map(i=>{
      const noise=-9+i*h,value=mean+sd*noise,coefficient=i===0||i===n ? 1 : i%2 ? 4 : 2;
      const weight=h*coefficient*normalPdf(noise)/3,ratio=normalLogDensity(value,mean,sd)-mixtureLogDensity(value);
      return [vf(mean),vf(sd),i,vf(noise),vf(value),vf(weight),vf(ratio),vf(weight*ratio)];
    }));
    return <><VPlot label="Actual quadrature noise nodes map to each candidate's θ axis" xDomain={[-12,12]} yDomain={[0,4]} xLabel="Common θ scale; plotted ε nodes −3…3 map to θ=m+sε" yLabel="candidate row" series={candidates.map(([m,s],i)=>({name:'N('+vf(m)+', '+s+'²)',unlisted:true,points:[-3,-2,-1,0,1,2,3].map(e=>[m+s*e,i+1]),connect:false,dots:true,colour:vc[i]}))}>{({x,y})=><g>{candidates.map(([m,s],i)=><VLabel key={i} x={x(m)} y={y(i+1)-12} anchor="middle" colour={vc[i]} halo>{'q=N('+vf(m)+', '+s+'²)'}</VLabel>)}</g>}</VPlot><VTable label="Selected actual Simpson nodes; full rule 1440 subintervals on ε∈[−9,9]" columns={['m','s','Node','ε','θ','Quadrature weight','log q−log p','Weighted contribution']} rows={rows}/></>;
  }
  if(id==='V27')return <><MixtureShape result={mixtureProjection(0,3)}/><VPlot label="Actual target density and positive event area" xDomain={[-8,8]} yDomain={[0,.5]} xLabel="θ" yLabel="probability density" series={[{name:'two-mode target p',points:range(-8,8).map(x=>[x,.5*normalPdf(x,-3,1)+.5*normalPdf(x,3,1)]),colour:vc[1]},{name:'target θ>0 area in displayed window',points:range(0,8,121).map(x=>[x,.5*normalPdf(x,-3,1)+.5*normalPdf(x,3,1)]),colour:vc[1],area:true}]}/>{[[-3,1],[0,9],[3,1]].map(([m,v])=><DensityShapes key={m} label={'Positive event under q=N('+m+','+v+')'} curves={[{name:'q',mean:m,variance:v}]} xDomain={[-8,8]} yDomain={[0,.5]} tail={0}/>)}<VBars label="Positive sign probability on the same event" columns={['Distribution','Pr(θ>0)']} rows={[[ 'true symmetric target',.5],['q=N(−3,1)',normalCdf(-3)],['q=N(0,9)',.5],['q=N(3,1)',normalCdf(3)]]} max={1}/></>;
  if(id==='V28')return <><VPlot label="Combining complete densities differs from averaging their means" xDomain={[-8,8]} yDomain={[0,.5]} xLabel="θ" yLabel="probability density" series={[{name:'equal target mixture',points:range(-8,8).map(x=>[x,.5*normalPdf(x,-3,1)+.5*normalPdf(x,3,1)]),colour:vc[1]},{name:'broad reference N(0,9)',points:range(-8,8).map(x=>[x,normalPdf(x,0,9)]),colour:vc[0]},{name:'moment-matched Normal N(0,10)',points:range(-8,8).map(x=>[x,normalPdf(x,0,10)]),colour:vc[2]}]} references={[{axis:'x',value:0,colour:vc[2]}]}/><VTable label="Mean does not determine distribution or variance" columns={['Representation','Mean','Variance']} rows={[[ 'equal mixture of two densities',0,10],['one broad reference Normal',0,9],['moment-matched Normal',0,10],['one mean point',0,0]]}/></>;
  if(id==='V29')return <ReparamDrawing/>;
  if(id==='V31')return <ReparamDrawing score/>;
  if(id==='V32')return <><VBars signed label="A fixed baseline multiplies a zero-expectation score" columns={['Operation','Value']} rows={[[ 'expected mean score',0],['fixed coefficient',1],['expected removed term',0]]}/><VTable label="First ten gradient draws; baseline 1 is fixed, not fitted on these draws" columns={['Draw','Log ratio','Score m','Original contribution','Adjusted contribution']} rows={gradient.rows.slice(0,10).map(r=>[r.index,vf(r.logRatio),vf(r.noise/gradient.sd),vf(r.scoreMean),vf((r.logRatio-1)*r.noise/gradient.sd)])}/><p className="vi-axis-label">A sampled pilot needs its own independent draw set.</p><VResponsive maximum={360}>{width=><VScene label="A separate pilot cannot reuse the gradient draw labels" width={width} height={220}><circle cx={width/2} cy={45} r={22} fill="none" stroke={vc[1]}/><VLabel x={width/2} y={50} anchor="middle">1</VLabel><VArrow x1={width/2} y1={70} x2={width/2} y2={125}/><circle cx={width/2} cy={155} r={22} fill="none" stroke={vc[0]}/><VLabel x={width/2} y={160} anchor="middle">ε</VLabel></VScene>}</VResponsive><p className="vi-series-key"><span style={{color:vc[1]}}>fixed coefficient 1</span><span style={{color:vc[0]}}>gradient draws, seed 7</span></p></>;
  if(id==='V33'){
    const result=variationalGradients({mean:2,sd:1,targetMean:2,targetSd:1,count:100});
    return <><GradientShape result={result}/><VTable label="At q=p, score log-ratio contributions are zero" columns={['Operation','Exact expectation','Exact single-draw variance']} rows={[[ 'score mean',0,0],['score log SD',0,0],['path log SD:1−ε²',0,2]]}/></>;
  }
  if(id==='V34')return <>{[1,2].map((a,i)=><VPlot key={a} label={'Uniform moving endpoint a='+a} xDomain={[0,2]} yDomain={[0,1.2]} xLabel="θ; same coordinate units for both intervals" yLabel="density 1/a" series={[{name:'a='+a+', density 1/a='+vf(1/a),points:[[0,1/a],[a,1/a]],area:true,colour:vc[i]}]} references={[{axis:'x',value:a,name:'moving boundary'}]}/>)}<VTable label="Differentiate the integral including its boundary" columns={['a','E θ=a/2','Interior derivative','Boundary derivative','Total derivative']} rows={[[1,.5,-.5,1,.5],[2,1,-.5,1,.5]]}/></>;
  if(id==='V35'){
    const sets=[gradient.rows.slice(0,10),variationalGradients({seed:13,count:10}).rows];
    const objective=(m,rows)=>rows.reduce((a,r)=>a+normalLogDensity(m+1.2*r.noise,1.5,.7)-normalLogDensity(m+1.2*r.noise,m,1.2),0)/rows.length;
    return <><VPlot label="Two fixed draw sets and the exact expected objective" xDomain={[-2,3]} yDomain={[-18,0]} xLabel="variational mean m; SD fixed at 1.2" yLabel="ELBO, nats" series={[...sets.map((rows,i)=>({name:i===0 ? 'fixed draw set A' : 'independent fixed draw set B',points:range(-2,3).map(m=>[m,objective(m,rows)]),colour:vc[i]})),{name:'exact expected objective',points:range(-2,3).map(m=>[m,Math.log(1.2/.7)+.5-(1.44+(m-1.5)**2)/.98]),colour:vc[2]}]}/><VTable label="Noise set identity; these are sampled surfaces" columns={['Set','Seed','Count','First ε']} rows={[[ 'fixed prefix A',7,10,vf(sets[0][0].noise)],['independent fixed set B',13,10,vf(sets[1][0].noise)],['exact expected objective','none','analytic','none']]}/></>;
  }
  if(id==='V36')return <><VPlot label="Only actual reported optimizer states; no invented intermediate path" xDomain={[0,2100]} yDomain={[0,.002]} xLabel="Adam update count" yLabel="exact Gaussian KL, nats" series={[{points:[[100,.000507],[500,.000500],[2000,.001462]],connect:false,dots:true}]} /><VTable label="Preserved complete reported stochastic optimizer states" columns={['Update','Mean','SD','Exact KL']} rows={[[100,1.4879,.7133,.000507],[500,1.514,.7122,.000500],[2000,1.468,.6858,.001462]]}/></>;
  if(id==='V37'){
    const rows=[0,1,-2].flatMap(m=>[.5,1,2].map(s=>[m,s,s*s-1,m*m*s*s+2*s**4,0]));
    return <><VBars signed label="Quadratic-target loss-scale expectation; Price and pathwise agree" columns={['m / s','Expected loss-scale gradient']} rows={rows.map(r=>[r[0]+' / '+r[1],r[2]])}/><VTable label="Exact quadratic moments; Price scale is constant, not every coordinate" columns={['m','s','Scale-gradient expectation','Pathwise single-draw variance','Price scale variance']} rows={rows}/><div className="vi-compare">{[['pathwise: noisy first derivative','sε','m+sε'],['Price: constant quadratic curvature','s²','curvature 1']].map(([name,first,second],i)=><div key={name}><p className="vi-axis-label">{name}</p><VResponsive maximum={360}>{width=><VScene label={name+'; multiply then subtract 1'} width={width} height={250}><VLabel x={width/2} y={30} anchor="middle">{first}</VLabel><VArrow x1={width/2} y1={40} x2={width/2} y2={75}/><VLabel x={width/2} y={105} anchor="middle">× {second}</VLabel><VArrow x1={width/2} y1={115} x2={width/2} y2={150}/><VLabel x={width/2} y={185} anchor="middle" colour={vc[i]}>− 1</VLabel></VScene>}</VResponsive></div>)}</div></>;
  }
  if(id==='V38')return <><VBars signed label="Full likelihood plus exactly one prior gradient" columns={['Contribution','Mean gradient']} rows={[[ 'x=1',0],['x=2',1],['x=4',3],['x=5',4],['prior',-1],['correct full total',7],['wrong prior×2',6]]}/><VTable label="Batch scaling applies to data only" columns={['Batch size','Likelihood multiplier','Prior multiplier']} rows={[[2,2,1],[1,4,1]]}/></>;
  if(id==='V39')return <><VBars label="All six equiprobable size-two batch gradients" columns={['Batch','Mean-gradient estimator']} rows={[[ 'indices 0, 1',1],['indices 0, 2',5],['indices 0, 3',7],['indices 1, 2',7],['indices 1, 3',9],['indices 2, 3',13]]}/><VTable label="Exact mean over the complete batch distribution" columns={['Quantity','Value']} rows={[[ 'sum of six estimators',42],['mean, not one selected estimator',7]]}/></>;
  throw new Error('No gradient drawing for '+id);
}
