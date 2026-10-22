import { mixtureProjection } from '../../data/variational-inference-models.js';
import { NIG, batches, hierarchyProposal, sleepRows, nigLogPdf, normalPdf, normalCdf, range, sleepMarginalPdf, sleepUpdates, logSigmaOptimum, igPdf, finiteImportance } from '../../data/variational-reading-models.js';
import { VScene, VResponsive, VPlot, VLabel, VArrow, VTable, VBars, SvgSub, vf, vc } from './VariationalReadingPrimitives.jsx';
import { GaussianPlane, DensityShapes } from './VariationalFoundationDrawings.jsx';
import { MixtureShape } from './VariationalGradientDrawings.jsx';

const SUB = '₁₂₃₄';
export function HierarchyShape({ result }) {
  return <><p className="vi-axis-label">Global prior μ~N(0,1). Inside the plate, each local z<sub>i</sub>~N(μ,1) generates its own observation y<sub>i</sub>~N(z<sub>i</sub>,1).</p>
    <VResponsive maximum={420}>{width=>{
      const local=84,observed=width-60,global=width/2,plateLeft=local-36,plateTop=103;
      return <VScene label="One global μ, a plate of four local latent variables and their observed measurements" width={width} height={520}>
        <rect x={plateLeft} y={plateTop} width={width-12-plateLeft} height={402} rx={10} fill="none" stroke="#888" strokeDasharray="6 4"/>
        <VLabel x={width-22} y={494} anchor="end">plate i = 1…4</VLabel>
        <circle cx={global} cy={48} r={26} fill="none" stroke={vc[0]} strokeWidth={2}/><VLabel x={global} y={53} anchor="middle">μ</VLabel>
        {result.observations.map((value,i)=>{const y=145+i*105;return <g key={i}>
          <path d={`M${global} 76 H18 V${y} H${local-24}`} fill="none" stroke="#888"/>
          <VArrow x1={local-30} y1={y} x2={local-24} y2={y}/>
          <circle cx={local} cy={y} r={22} fill="none" stroke={vc[1]} strokeWidth={2} strokeDasharray="5 3"/><VLabel x={local} y={y+5} anchor="middle">z{SUB[i]}</VLabel>
          <VArrow x1={local+24} y1={y} x2={observed-34} y2={y}/>
          <rect x={observed-32} y={y-16} width={64} height={32} fill="#333" stroke="#aaa"/><VLabel x={observed} y={y+5} anchor="middle">y{SUB[i]}={value}</VLabel>
        </g>;})}
      </VScene>;
    }}</VResponsive>
    <p className="vi-axis-label">Approximation: q(μ) q₁(z₁) q₂(z₂) q₃(z₃) q₄(z₄), one factor for μ and one for each local z<sub>i</sub>.</p>
    <VTable label="Each complete local factor uses the current global mean" columns={['Branch','Observed y','E μ','Local mean','Local variance']} rows={result.locals.map((m,i)=>[i+1,result.observations[i],vf(result.mean),vf(m),.5])}/></>;
}
// Per-case fits versus one shared rule f_φ. The case colours match the density curves.
const CASES=[-2,0,2],CASE_COLOURS=[vc[2],vc[1],vc[0]];
function CasePanel({ shared=false, restricted=false }) {
  return <VResponsive maximum={360}>{width=>{
    const rows=[60,150,240],boxLeft=width*.3,boxRight=shared ? width*.58 : width*.56,out=width*.64;
    return <VScene label={shared ? (restricted ? 'One shared rule restricted to mean zero' : 'One shared rule maps every case to its posterior') : 'A separate variational setting fitted for each case'} width={width} height={300}>
      {CASES.map((x,i)=>{const y=rows[i],c=CASE_COLOURS[i],dash=i===1 ? '5 3' : undefined,mean=restricted ? 0 : x/2,inY=150+(i-1)*34;return <g key={x}>
        <VLabel x={6} y={y+5} colour={c}>x={vf(x)}</VLabel>
        {shared ? <>
          <line x1={58} y1={y} x2={boxLeft-6} y2={inY} stroke={c} strokeWidth={2} strokeDasharray={dash}/>
          <line x1={boxRight} y1={inY} x2={out-8} y2={y} stroke={c} strokeWidth={2} strokeDasharray={dash}/>
        </> : <>
          <VArrow x1={58} y1={y} x2={boxLeft-4} y2={y} colour={c}/>
          <rect x={boxLeft} y={y-20} width={boxRight-boxLeft} height={40} rx={6} fill="none" stroke={c} strokeWidth={2} strokeDasharray={dash}/>
          <VLabel x={(boxLeft+boxRight)/2} y={y+5} anchor="middle">λ<SvgSub>{i+1}</SvgSub> ↻</VLabel>
          <VArrow x1={boxRight+2} y1={y} x2={out-8} y2={y} colour={c}/>
        </>}
        <VLabel x={out} y={y+5} colour={c}>N({vf(mean)}, .5)</VLabel>
        {restricted && <VLabel x={out} y={y+27} colour={c}>gap {vf(x*x/4/(2*.5))}</VLabel>}
      </g>;})}
      {shared && <><rect x={boxLeft} y={90} width={boxRight-boxLeft} height={120} rx={8} fill="#222" stroke={restricted ? vc[2] : '#ddd'} strokeWidth={2}/>
        <VLabel x={(boxLeft+boxRight)/2} y={124} anchor="middle">f<SvgSub>φ</SvgSub></VLabel>
        <VLabel x={(boxLeft+boxRight)/2} y={156} anchor="middle">m={restricted ? '0' : 'x/2'}</VLabel>
        <VLabel x={(boxLeft+boxRight)/2} y={184} anchor="middle">v=.5</VLabel></>}
    </VScene>;
  }}</VResponsive>;
}
export function AmortizedPanels() {
  return <div className="vi-pair">
    <div><p className="vi-panel-title">Per-case VI: a separate λ<sub>i</sub>, fitted by its own loop (↻)</p><CasePanel/></div>
    <div><p className="vi-panel-title">Amortized: one shared rule f<sub>φ</sub> for every case</p><CasePanel shared/></div>
  </div>;
}
export function ProposalShape({ result, controls = null }) {
  return <><VPlot label="Weighted natural step in h/J coordinates, precision stays positive" xDomain={[-12,24]} yDomain={[0,7]} xLabel="h, mean numerator" yLabel="J, precision" series={[{name:'current to selected proposal',points:[[result.h,5],[result.selectedH,5]],dots:true},{name:'selected weighted step',points:[[result.steppedH,5]],connect:false,dots:true,colour:vc[2]}]} />{controls}<VBars signed label="All six batch natural proposals; current h and selected step remain separate" columns={['Zero-based batch indices','Proposed h']} rows={result.proposals.map((h,i)=>['['+batches[i].join(',')+']',h])}/><VTable label="Selected proposal and full-data reference are distinct" columns={['Quantity','h','J','Mean h/J']} rows={[[ 'current',vf(result.h),5,vf(result.mean)],['selected batch proposal',vf(result.selectedH),5,vf(result.selectedH/5)],['selected weighted step',vf(result.steppedH),5,vf(result.steppedMean)],['full-data proposal',vf(result.referenceH),5,vf(result.referenceH/5)],['full-data weighted reference',vf((1-result.rho)*result.h+result.rho*result.referenceH),5,vf(result.referenceSteppedMean)]]}/></>;
}
export function JointDensity({ label, logDensity, muDomain=[-1,4], vDomain=[.1,5], conditional=false }) {
  const nx=32,ny=32,cells=[];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const mu=muDomain[0]+(i+.5)*(muDomain[1]-muDomain[0])/nx,v=vDomain[0]+(j+.5)*(vDomain[1]-vDomain[0])/ny;
    cells.push({mu,v,log:logDensity(mu,v)});
  }
  const peak=Math.max(...cells.map(c=>c.log));
  const series=conditional ? [-1,0,1].map((sign,i)=>({name:['conditional centre − one SD','conditional centre','conditional centre + one SD'][i],points:range(...vDomain).map(v=>[NIG.mean+sign*Math.sqrt(v/NIG.kappa),v]),colour:vc[i]})) : [];
  return <><p className="vi-axis-label">{label}</p><VPlot label={label} xDomain={muDomain} yDomain={vDomain} width={680} height={560} xLabel="μ, mean difference in hours" yLabel="v=σ², squared-hour variance" series={series} background=
    {({x,y})=><g>{cells.map((cell,i)=>{
      const dx=(muDomain[1]-muDomain[0])/nx,dy=(vDomain[1]-vDomain[0])/ny;
      return <rect key={i} x={x(cell.mu-dx/2)} y={y(cell.v+dy/2)} width={x(cell.mu+dx/2)-x(cell.mu-dx/2)} height={y(cell.v-dy/2)-y(cell.v+dy/2)} fill={vc[1]} opacity={Math.exp(cell.log-peak)*.7}/>;
    })}</g>}/><p className="vi-axis-label">Cyan cell opacity = 0.7 × exp(log density − this plot’s sampled peak log density). Each 32 × 32 cell-centre grid uses its own peak: equal opacity across plots does not mean equal absolute density. Only the stated finite window is drawn; its probability mass is not renormalized.</p></>;
}
export function SleepShape({ result, controls = null }) {
  const r=result.current;
  return <><JointDensity label="Current product Normal/IG density; all v>0 remains the mathematical support" logDensity={(mu,v)=>Math.log(normalPdf(mu,r.mean,r.variance))+Math.log(igPdf(v,r.shape,r.scale))}/>{controls}<DensityShapes coordinate="μ" label="Current μ factor versus exact posterior mean" curves={[{name:'current product μ factor',mean:r.mean,variance:r.variance},{name:'exact centre, optimum factor width',mean:NIG.mean,variance:result.optimum.variance}]} xDomain={[-3,4]} yDomain={[0,1.3]}/><VTable tall label="Every complete ordered product-factor sweep" columns={['Sweep','Mean μ','Var μ','IG shape','IG scale','E(1/v)','E log v','KL']} rows={result.rows.map(row=>[row.sweep,...['mean','variance','shape','scale','eprecision','elogv','kl'].map(k=>vf(row[k]))])}/></>;
}
export function ImportanceShape({ result, controls = null }) {
  return <><VBars label="Target and proposal masses on all actual states" columns={['State','q','p']} rows={result.p.map((p,i)=>['ABC'[i],result.q[i],p])} max={1} controls={controls}/><VBars label="Actual importance ratios p/q" columns={['State','Ratio']} rows={result.ratios.map((r,i)=>['ABC'[i],r])}/><VTable label="Every exact enumeration contribution" columns={['State','p','q','f','p/q','p f','p²f²/q','p²(f−I)²/q']} rows={result.p.map((p,i)=>['ABC'[i],vf(p),vf(result.q[i]),result.values[i],vf(result.ratios[i]),vf(p*result.values[i]),result.q[i] ? vf(p*p*result.values[i]**2/result.q[i]) : 'support missing',result.q[i] ? vf(p*p*(result.values[i]-result.integral)**2/result.q[i]) : 'support missing'])}/><VTable open label="Two precision quantities; exact enumeration has no MC error" columns={['Quantity','Value']} rows={[[ 'exact target expectation I',vf(result.integral)],['raw-IS single-draw variance',result.valid ? vf(result.rawVariance) : 'invalid full-target support'],['SN asymptotic variance coefficient',result.valid ? vf(result.snCoefficient) : 'invalid full-target support'],['ratio second moment',result.valid ? vf(result.ratioSecondMoment) : 'invalid full-target support']]}/></>;
}
export default function StructuredDrawing({ id }) {
  const proposal=hierarchyProposal(),sleep=sleepUpdates(20),working=logSigmaOptimum();
  if(id==='V40')return <HierarchyShape result={proposal}/>;
  if(id==='V41')return <><HierarchyShape result={proposal}/><div className="vi-local-updates">{proposal.locals.map((mean,i)=><p key={i}>z{SUB[i]}: ({proposal.mean}+{proposal.observations[i]})/2 → mean {vf(mean)}, variance .5</p>)}</div></>;
  if(id==='V43')return <><DensityShapes coordinate="μ" label="True coupled global marginal versus mean-field factor" curves={[{name:'true μ~N(2,1/3)',mean:2,variance:1/3},{name:'mean-field μ~N(2,1/5)',mean:2,variance:1/5}]} xDomain={[-1,5]} yDomain={[0,1]}/><VTable label="Global precision versus coupling correction" columns={['Quantity','Value']} rows={[[ 'precision conditional on all locals',5],['Schur-complement marginal precision',3],['mean of both distributions',2],['best product-family KL',vf(.5*Math.log(5/3))]]}/></>;
  if(id==='V44')return <><ProposalShape result={proposal}/><VTable label="Natural coordinates versus usual moments" columns={['State','h','J','η₁=h','η₂=−J/2','Mean']} rows={[[ 'current',5,5,5,-2.5,1],['selected weighted update',5.5,5,5.5,-2.5,1.1]]}/></>;
  if(id==='V45')return <><AmortizedPanels/><VPlot label="Three independent observations use one shared posterior rule" xDomain={[-4,4]} yDomain={[0,.7]} xLabel="θ; same coordinate and density scale for every observation" yLabel="posterior density" series={CASES.map((x,i)=>({name:'case x='+vf(x)+' → posterior N('+vf(x/2)+', .5)',points:range(-4,4,81).map(v=>[v,normalPdf(v,x/2,.5)]),colour:CASE_COLOURS[i]}))}/><VTable label="Each case is separate; no sequential data accumulation" columns={['Observation x','Posterior mean','Posterior variance']} rows={[-2,0,2].map(x=>[x,x/2,.5])}/></>;
  if(id==='V46')return <><VBars label="Independent predictive variance contributions add" columns={['Model','Latent variance','Measurement variance','Predictive total']} rows={[[ 'noise variance 1',.5,1,1.5],['noise variance 4',.8,4,4.8]]} max={5}/><DensityShapes coordinate="new reading" label="Posterior predictive distribution for x=2, noise variance 1" curves={[{name:'full predictive',mean:1,variance:1.5},{name:'plug-in latent mean only',mean:1,variance:1}]} xDomain={[-4,6]} yDomain={[0,.5]}/></>;
  if(id==='V47')return <><p className="vi-panel-title">The shared rule restricted to mean zero; gap = amortization gap, the KL to the exact posterior</p><CasePanel shared restricted/><DensityShapes label="Restricted mean-zero encoder loses the correct mean for x=2" curves={[{name:'correct N(1,.5)',mean:1,variance:.5},{name:'restricted N(0,.5)',mean:0,variance:.5}]} yDomain={[0,.7]}/><VTable label="Case-specific amortization restriction" columns={['x','Correct mean','Restricted mean','KL']} rows={[[-2,-1,0,1],[0,0,0,0],[2,1,0,1]]}/></>;
  if(id==='V48')return <><VPlot label="Physical variance is an exponential image of log standard deviation" xDomain={[-1,1]} yDomain={[0,8]} xLabel="τ=log σ" yLabel="v=exp(2τ)" series={[{points:range(-1,1).map(t=>[t,Math.exp(2*t)])}]} /><VTable label="The same interval's density measure includes the full Jacobian" columns={['τ','v','dv/dτ=2exp(2τ)']} rows={[-1,0,1].map(t=>[t,vf(Math.exp(2*t)),vf(2*Math.exp(2*t))])}/><DensityShapes coordinate="τ" label="Original τ density and shaded interval [−.5,.5]" curves={[{name:'τ~N(0,.25)',mean:0,variance:.25}]} xDomain={[-2,2]} yDomain={[0,.9]} interval={[-.5,.5]}/><VPlot label="Physical v density; Jacobian preserves the matched interval area" xDomain={[.02,8]} yDomain={[0,.8]} xLabel="v=exp(2τ), positive" yLabel="density per squared-σ unit" series={[{name:'lognormal physical variance density',points:range(.02,8,401).map(v=>[v,normalPdf(Math.log(v)/2,0,.25)/(2*v)]),colour:vc[1]},{name:'matched interval exp(−1)…exp(1)',points:range(Math.exp(-1),Math.exp(1),161).map(v=>[v,normalPdf(Math.log(v)/2,0,.25)/(2*v)]),colour:vc[1],area:true}]}/><VTable label="Matched intervals under τ~N(0,.25)" columns={['Coordinate','Interval','Probability']} rows={[[ 'τ','[−.5,.5]',vf(normalCdf(1)-normalCdf(-1))],['v','[exp(−1),exp(1)]',vf(normalCdf(1)-normalCdf(-1))]]}/></>;
  if(id==='V49')return <><JointDensity label="Physical product Normal/IG family" logDensity={(mu,v)=>Math.log(normalPdf(mu,sleep.optimum.mean,sleep.optimum.variance))+Math.log(igPdf(v,sleep.optimum.shape,sleep.optimum.scale))}/><JointDensity label="Physical product Normal/lognormal-variance family" logDensity={(mu,v)=>Math.log(normalPdf(mu,working.mean,working.variance))+Math.log(normalPdf(Math.log(v)/2,working.tauMean,working.tauVariance))-Math.log(2*v)}/><VTable label="A componentwise transform preserves independence; it changes the physical factor family" columns={['μ factor','Variance factor','Dependence μ,v']} rows={[[ 'Normal','Inverse Gamma','independent'],['Normal','lognormal from Normal τ','independent']]}/></>;
  if(id==='V50')return <><p className="vi-axis-label">○ Drug 1; ◆ Drug 2. The same colour and subject row connect a pair. When both values coincide, the diamond remains inside the open circle.</p><VPlot label="All ten genuine paired measurements retain subject identity" xDomain={[-2,6]} yDomain={[0,11]} xLabel="extra sleep, hours" yLabel="subject ID" series={sleepRows.map((r,i)=>({points:[[r.first,r.id],[r.second,r.id]],colour:vc[i%4]}))}>{({x,y})=>sleepRows.map((r,i)=><g key={r.id}><circle cx={x(r.first)} cy={y(r.id)} r={6} fill="none" stroke={vc[i%4]} strokeWidth={2}/><polygon points={[[x(r.second),y(r.id)-4],[x(r.second)+4,y(r.id)],[x(r.second),y(r.id)+4],[x(r.second)-4,y(r.id)]].map(p=>p.join(',')).join(' ')} fill={vc[i%4]}/></g>)}</VPlot><VTable label="Complete ten pairs and all signed differences" columns={['ID','Drug 1 extra hours','Drug 2 extra hours','Drug 2 − Drug 1 hours']} rows={sleepRows.map(r=>[r.id,r.first,r.second,r.difference])}/></>;
  if(id==='V51')return <><JointDensity label="Exact normalized Normal–Inverse Gamma joint; finite display window" logDensity={nigLogPdf} conditional/><VPlot label="Exact Student-t₁₄ marginal of μ; no product-factor substitution" xDomain={[-1,4]} yDomain={[0,1.3]} xLabel="μ, mean difference hours" yLabel="probability density" series={[{points:range(-1,4,241).map(mu=>[mu,sleepMarginalPdf(mu)]),colour:vc[1]}]}/><VTable label="Exact posterior parameters" columns={['κ','m','α','β','Conditional μ variance']} rows={[[11,'79/55',7,'10937/1100','v/11']]}/></>;
  if(id==='V53')return <><JointDensity label="Optimal product Normal/Normal-in-τ family mapped to physical variance" logDensity={(mu,v)=>Math.log(normalPdf(mu,working.mean,working.variance))+Math.log(normalPdf(Math.log(v)/2,working.tauMean,working.tauVariance))-Math.log(2*v)}/><VPlot label="Strictly concave τ-variance profile has its unique maximum at 1/30" xDomain={[.002,.16]} yDomain={[-4.7,-2]} xLabel="w=Var τ, positive" yLabel="profile .5 log w − 15w; additive constant omitted" series={[{points:range(.002,.16).map(w=>[w,.5*Math.log(w)-15*w])}]} references={[{axis:'x',value:1/30,colour:vc[1]}]}/><VTable label="Analytic global family optimum, not a finite fit" columns={['Mean μ','Var μ','Mean τ','Var τ','KL']} rows={[[vf(working.mean),vf(working.variance),vf(working.tauMean),vf(working.tauVariance),vf(working.kl)]]}/></>;
  if(id==='V54'){
    const variance=sleep.optimum.variance;
    return <><VPlot label="The consequential μ>2 tail on the same density axis" xDomain={[-1,4]} yDomain={[0,1.3]} xLabel="μ" yLabel="exact cyan / product-family amber density" series={[{name:'exact Student-t marginal',points:range(-1,4,241).map(mu=>[mu,sleepMarginalPdf(mu)]),colour:vc[1]},{name:'product Normal factor',points:range(-1,4,241).map(mu=>[mu,normalPdf(mu,NIG.mean,variance)]),colour:vc[0]},{name:'exact tail displayed area',points:range(2,4,121).map(mu=>[mu,sleepMarginalPdf(mu)]),colour:vc[1],area:true},{name:'product tail displayed area',points:range(2,4,121).map(mu=>[mu,normalPdf(mu,NIG.mean,variance)]),colour:vc[0],area:true}]} references={[{axis:'x',value:2}]}/><VBars label="Complete-law tail values; shaded chart ends at 4 without renormalization" columns={['Distribution','Pr(μ>2)']} rows={[[ 'exact t₁₄',.069539013187],['either product μ factor',1-normalCdf((2-NIG.mean)/Math.sqrt(variance))]]} max={.1}/></>;
  }
  if(id==='V56')return <><MixtureShape result={mixtureProjection(-3,1)}/><VPlot label="Declared selected q-centred points miss the separate positive target mode" xDomain={[-8,8]} yDomain={[0,.5]} xLabel="θ" yLabel="target density; selected points are illustrative" series={[{name:'selected illustrative q-centred points',points:[-4,-3.5,-3,-2.5,-2].map(x=>[x,.5*normalPdf(x,-3,1)+.5*normalPdf(x,3,1)]),connect:false,dots:true},{name:'full two-mode target',points:range(-8,8).map(x=>[x,.5*normalPdf(x,-3,1)+.5*normalPdf(x,3,1)]),colour:vc[1]}]}/></>;
  if(id==='V57')return <><VResponsive maximum={420}>{width=><VScene label="One exact generative calibration trace; not an invented histogram" width={width} height={480}>{['θ=1','x=2','posterior N(1,.5)','rank .5'].map((label,i)=><g key={label}>{i<2 ? <circle cx={width/2} cy={55+i*110} r={28} fill="none" stroke={vc[i]}/> : <ellipse cx={width/2} cy={55+i*110} rx={Math.min(100,(width-24)/2)} ry={28} fill="none" stroke={vc[i%4]}/>}<VLabel x={width/2} y={60+i*110} anchor="middle">{label}</VLabel>{i<3 && <VArrow x1={width/2} y1={85+i*110} x2={width/2} y2={130+i*110}/>}</g>)}</VScene>}</VResponsive><p className="vi-axis-label">θ~N(0,1); x|θ~N(θ,1); rank=Φ((θ−x/2)/√.5)</p><DensityShapes label="This case's exact posterior; true latent and fitted median coincide" curves={[{name:'exact conditional posterior',mean:1,variance:.5}]} yDomain={[0,.7]}/><VTable label="Calibration is repeated-generative; symmetry alone does not certify spread" columns={['Condition','Meaning']} rows={[[ 'exact conditional posterior CDF','rank uniform under the declared generative experiment'],['one fixed observed dataset','uniform-rank claim does not certify this approximation'],['symmetry of a broader check','not sufficient for correct posterior spread']]}/></>;
  if(id==='V58')return <><GaussianPlane label="Recorded PyMC ρ=.8 fitted state versus true target" targetMean={[1,-1]} mean={[.9865,-.9703]} covariance={[[.3666,0],[0,.36]]}/><GaussianPlane label="Recorded PyMC ρ=0 fitted state versus true target" target={[[1,0],[0,1]]} targetMean={[1,-1]} mean={[1.0026,-.9687]} covariance={[[1.0063,0],[0,.9869]]}/><VTable label="All actual recorded achieved/family/optimization gaps" columns={['ρ','Achieved KL','Family KL','Optimization gap']} rows={[[.8,.513277,.510826,.002451],[0,.000547,0,.000547]]}/></>;
  if(id==='V59')return <><VBars label="Three actual decision-specific discrepancies need their own check" columns={['Quantity','q answer','target answer']} rows={[[ 'Var sum',.72,3.6],['Pr sign>0, q near the positive mode',normalCdf(3),.5],['Pr sleep μ>2',.058379263447,.069539013187]]} max={4}/><VTable label="The target, family and achieved calculation behind each answer" columns={['Question','Target','Approximation','Precision check']} rows={[[ 'sum/difference','correlated Gaussian','best diagonal reverse-KL','exact covariance'],['sign','two-mode mixture','one fitted Gaussian','quadrature plus Normal CDF'],['sleep tail','declared paired NIG','two analytic product families','Student/Normal survival probabilities']]}/></>;
  if(id==='V60')return <><GaussianPlane label="A full covariance Gaussian can represent this exact Gaussian target" covariance={[[1,.8],[.8,1]]}/><MixtureShape result={mixtureProjection(0,3)}/><VPlot label="A two-density mixture can preserve both actual modes" xDomain={[-8,8]} yDomain={[0,.5]} xLabel="θ" yLabel="equal mixture density" series={[{points:range(-8,8).map(x=>[x,.5*normalPdf(x,-3,1)+.5*normalPdf(x,3,1)]),colour:vc[1]}]}/></>;
  throw new Error('No structured drawing for '+id);
}
