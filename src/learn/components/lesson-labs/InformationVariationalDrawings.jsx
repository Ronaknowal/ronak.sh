import {variationalInformationBounds,gaussianNoiseInformation} from '../../data/mutual-information-models.js';
import {useInvestigation} from './InformationReadingState.jsx';
import {Figure,Panels,Table,Strip,Range,Select,Controls,Plot,ink} from './InformationReadingPrimitives.jsx';
import {Stacks,Graph,Key,Mosaic,yColors,codeColors,short} from './InformationDrawingKit.jsx';

const PanelLabel=({children})=><p className="ir-panel-label">{children}</p>;
const Readout=({children})=><p className="ir-lab-readout" aria-live="polite">{children}</p>;

// Lab: the true (R,T) point stays fixed while auxiliary choices move the bound point.
export function VariationalInvestigation(){const [s,set,reset]=useInvestigation('bounds'),m=variationalInformationBounds(s.reference,s.decoder,3);
  return <Figure id="M35"><Plot domain={[0,1.2]} range={[-.4,.4]} xLabel="Rate side (bits): true R, upper bound U" yLabel="Relevance side (bits): true T, lower bound L" description={`True point R=${short(m.rate)}, T=${short(m.relevance)}; bound point U=${short(m.rateUpper)}, L=${short(m.predictiveLower)}`}>{({line,mark})=><>
    {line([m.rate,m.relevance],[m.rateUpper,m.relevance],'lavender',{strokeDasharray:'5 4'})}{line([m.rateUpper,m.relevance],[m.rateUpper,m.predictiveLower],'coral',{strokeDasharray:'5 4'})}
    {mark([m.rate,m.relevance],{color:'neutral',label:'true (R, T)',dy:-.8})}{mark([m.rateUpper,m.predictiveLower],{color:'amber',hollow:true,label:'bounds (U, L)',dy:1.5})}</>}</Plot>
    <Key items={[[ink.lavender,`rate gap KL(p(z)‖r) = ${short(m.rateGap)}`,true],[ink.coral,`decoder gap = ${short(m.predictiveGap)}`,true]]}/>
    <Panels><Strip label="reference r(Z)" names={['Z0','Z1']} colors={[codeColors[0],codeColors[1]]} values={m.reference}/>{m.approximateDecoder.map((r,z)=><Strip key={z} codeword={z} label={`decoder s(Y|Z${z})`} values={r}/>)}</Panels>
    <Readout>U = {short(m.rate)} + {short(m.rateGap)} = <strong>{short(m.rateUpper)}</strong>; L = {short(m.relevance)} − {short(m.predictiveGap)} = <strong>{short(m.predictiveLower)}</strong> bits. The true point does not move.</Readout>
    <Controls><Range label="Reference P(Z=1)" min={.1} max={.9} value={s.reference} onChange={reference=>set({reference})}/><Range label="Decoder flip probability" min={.05} max={.6} value={s.decoder} onChange={decoder=>set({decoder})}/></Controls>
    <button onClick={reset}>Reset to matched auxiliaries</button></Figure>;}

export function ObjectiveGap(){const m=variationalInformationBounds(.8,.4,3),gs=3*m.predictiveGap;
  return <Figure id="M36"><Stacks low={-.5} max={.5} ticks={[-.5,0,.5]} rows={[{name:'true J = R − βT',total:`J = ${short(m.objective)}`,segments:[{value:m.objective,color:ink.neutral,label:'J'}]},{name:'upper U − βL',start:m.objective,total:`${short(m.objectiveUpper)}`,segments:[{value:m.rateGap,color:ink.lavender,label:'G_r'},{value:gs,color:ink.coral,label:'βG_s'}]}]} label={`At r=(.2,.8), decoder error .4 and β=3: true J ${short(m.objective)}; upper objective ${short(m.objectiveUpper)}; gap ${short(m.rateGap)} + ${short(gs)}`}/></Figure>;}

export function GaussianEncoder(){return <Figure id="M37"><PanelLabel>Sample the code: the encoder turns the input and fixed noise into z</PanelLabel><Graph minColumnRem={5} label="Encoder: S and N give the mean μ = aS + bN + c; d gives σ = exp(d); independent standard-normal noise ε joins them in z = μ + σε" columns={[
  [{id:'S',label:'S'},{id:'N',label:'N'},{id:'e',label:'ε',sub:'N(0, 1)',color:ink.coral},{id:'d',label:'d'}],
  [{id:'mu',label:'μ',sub:'aS + bN + c'},{id:'sd',label:'σ',sub:'exp(d)'}],
  [{id:'z',label:'z = μ + σε',color:ink.amber}]]} edges={[{from:'S',to:'mu'},{from:'N',to:'mu'},{from:'d',to:'sd'},{from:'mu',to:'z'},{from:'sd',to:'z'},{from:'e',to:'z',color:ink.coral}]}/>
  <PanelLabel>Score it: prediction loss plus the weighted KL penalty</PanelLabel><Graph minColumnRem={5} label="Objective: z feeds the logit ℓ = uz + v, whose cross-entropy with the observed label Y is the prediction term; μ and σ give the KL term to N(0, 1), multiplied by λ; the batch mean of CE + λ·KL is the objective" columns={[
  [{id:'z',label:'z',color:ink.amber},{id:'ms',label:'μ, σ'}],
  [{id:'l',label:'ℓ',sub:'uz + v'},{id:'kl',label:'KL term',sub:'to N(0, 1)',color:ink.lavender}],
  [{id:'ce',label:'CE(ℓ, Y)',sub:'observed Y'},{id:'lkl',label:'λ·KL',color:ink.lavender}],
  [{id:'obj',label:'mean of CE + λ·KL'}]]} edges={[{from:'z',to:'l'},{from:'ms',to:'kl',color:ink.lavender},{from:'l',to:'ce'},{from:'kl',to:'lkl',color:ink.lavender,label:'×λ'},{from:'ce',to:'obj'},{from:'lkl',to:'obj',color:ink.lavender}]}/></Figure>;}

const gradients=[['a',.082918239],['b',.296449485],['c',.254536438],['d',-.210060264],['u',-.086914002],['v',.204124035]];
export function GradientTrace(){return <Figure id="M38">
  <Table caption="The four-row comparison batch with fixed noise" headers={['S,N','Y','ε','μ','z']} rows={[["0,0",0,'−1','−.4','−1.1'],["0,1",0,'.5','−.1','.25'],["1,0",1,'.5','.4','.75'],["1,1",0,'−1','.7','0']]}/>
  <Graph minColumnRem={6} label="Backward paths for one row: the logit derivative g flows from CE to ℓ, z and then μ and d; the KL term sends its own derivatives to μ and d directly" columns={[[{id:'ce',label:'CE'}],[{id:'l',label:'ℓ'}],[{id:'z',label:'z',color:ink.amber}],[{id:'mu',label:'μ'},{id:'d',label:'d = log σ'}],[{id:'kl',label:'λ·KL',color:ink.lavender}]]} edges={[{from:'ce',to:'l',label:'g = sigmoid(ℓ) − y',color:ink.amber,dashed:true},{from:'l',to:'z',label:'× u',color:ink.amber,dashed:true},{from:'z',to:'mu',label:'× 1',color:ink.amber,dashed:true},{from:'z',to:'d',label:'× σε',color:ink.amber,dashed:true},{from:'kl',to:'mu',label:'λμ',color:ink.lavender,dashed:true},{from:'kl',to:'d',label:'λ(σ² − 1)',color:ink.lavender,dashed:true}]}/>
  <Stacks low={-.25} max={.35} unit="" rows={gradients.map(([n,v])=>({name:`∂/∂${n}`,segments:[{value:v,color:v<0?ink.coral:ink.lavender,label:n}]}))} label="Mean gradients over the four rows: a .083, b .296, c .255, d −.210, u −.087, v .204" keyItems={[[ink.lavender,'positive mean gradient'],[ink.coral,'negative mean gradient']]}/>
  <Readout>Objective on this fixed batch: .534994 → <strong>.532473</strong> nats after one step of size .01.</Readout></Figure>;}

export function PrivacyXor(){return <Figure id="M39"><Panels>
  <div><PanelLabel>Z alone: both rows split .5/.5, so I(Z;A) = 0</PanelLabel><Mosaic joint={[[.25,.25],[.25,.25]]} rowNames={['A0','A1']} rowAxis="A" colAxis="Z" colors={[codeColors[0],codeColors[1]]} colNames={['Z0','Z1']} product label="Z given A: identical rows"/></div>
  <div><PanelLabel>With B known: each (B, Z) row holds a single A, so I(Z;A|B) = 1 bit</PanelLabel><Mosaic joint={[[.25,0],[0,.25],[0,.25],[.25,0]]} rowNames={['B0 Z0','B0 Z1','B1 Z0','B1 Z1']} colNames={['A0','A1']} colAxis="A" rowAxis="(B,Z)" label="A given B and Z: every row is pure"/></div>
</Panels></Figure>;}

function GaussianContour({sigma=.5,scale=1}){const upper=Math.max(2,scale*(1+sigma)*1.2);return <Plot domain={[-2,2]} range={[-upper,upper]} equal={scale===1&&sigma<=1} xLabel="X" yLabel={scale===1?'Z':'Z′ = 10Z'} description={`Gaussian joint contour at Mahalanobis radius one; sigma ${sigma}, scale ${scale}; vertical segment shows mean ± one conditional standard deviation at X=1`}>{({path,line,mark})=><>{sigma>0?path(Array.from({length:181},(_,i)=>{const a=2*Math.PI*i/180,x=Math.cos(a);return [x,scale*(x+sigma*Math.sin(a))]}),'lavender'):line([-2,-2*scale],[2,2*scale],'lavender',{strokeWidth:3})}{sigma>0&&line([1,scale*(1-sigma)],[1,scale*(1+sigma)],'coral',{strokeWidth:3})}{mark([1,scale],{color:'coral'})}{mark([0,0],{color:'neutral'})}</>}</Plot>;}
export function ContinuousGeometry(){return <Figure id="M40"><GaussianContour/><Key items={[[ink.lavender,'contour of the joint density at Mahalanobis radius 1'],[ink.coral,'at X = 1: conditional mean 1 ± one conditional SD (.5)']]}/></Figure>;}

function Density({sigma,scale,event=false,shared=false}){
  if(sigma===0)return <p className="ir-lab-readout">Zero noise: given X = 1, {scale===1?'Z':'Z′'} equals {scale} exactly — a point mass, with no density curve.</p>;
  const sd=sigma*scale,height=1/(sd*Math.sqrt(2*Math.PI)),c=scale===1?'Z':'Z′',lo=scale-3.2*sd,hi=scale+3.2*sd;
  return <Plot domain={[Math.min(lo,-.2*scale),Math.max(hi,1.2*scale)]} range={[0,shared?1.15/(sigma*Math.sqrt(2*Math.PI)):height*1.15]} xLabel={`${c} given X = 1`} yLabel={`density per ${c} unit`} description={`Conditional normal density with mean ${scale} and standard deviation ${short(sd)}${event?`; shaded event 0 ≤ ${c} ≤ ${scale}`:''}`}>{({curve,polygon})=><>{event&&polygon([[0,0],...Array.from({length:61},(_,i)=>{const u=scale*i/60;return [u,height*Math.exp(-.5*((u-scale)/sd)**2)];}),[scale,0]],'amber',{fillOpacity:.3})}{curve(u=>height*Math.exp(-.5*((u-scale)/sd)**2),'blue')}</>}</Plot>;
}
export function GaussianInvestigation({id}){const [s,set,reset]=useInvestigation('gaussian'),mi=gaussianNoiseInformation(s.sigma);
  return <Figure id={id}>{id==='M41'?<>
    <Graph label="Signal X and independent noise σE are added to give Z" columns={[[{id:'x',label:'X',sub:'N(0, 1)'},{id:'e',label:'σE',sub:'E ~ N(0, 1)',color:ink.coral}],[{id:'z',label:'Z = X + σE'}]]} edges={[{from:'x',to:'z'},{from:'e',to:'z',color:ink.coral}]}/>
    <Panels><Density sigma={s.sigma} scale={1}/><Plot domain={[0,4]} range={[0,3.5]} xLabel="noise SD σ" yLabel="I(X;Z), bits" description="Exact information of the Gaussian channel against noise; infinite at σ = 0">{({path,mark})=><>{path(Array.from({length:161},(_,i)=>{const x=.1+i*3.9/160;return [x,gaussianNoiseInformation(x)]}),'lavender')}{s.sigma>0&&mi<=3.5&&mark([s.sigma,mi],{color:'amber',selected:true})}</>}</Plot></Panels>
    <Readout>σ = {short(s.sigma)}: I(X;Z) = ½ log₂(1 + 1/σ²) = <strong>{mi===Infinity?'∞':short(mi)}</strong> bits{mi>3.5&&mi<Infinity?' (above the plotted window)':''}.</Readout>
  </>:<>
    <Panels><div><PanelLabel>Original units Z</PanelLabel><GaussianContour sigma={s.sigma} scale={1}/><Density sigma={s.sigma} scale={1} event shared/></div><div><PanelLabel>{`Rescaled Z′ = ${s.scale}·Z`}</PanelLabel><GaussianContour sigma={s.sigma} scale={s.scale}/><Density sigma={s.sigma} scale={s.scale} event shared/></div></Panels>
    <Readout>Same event: [0, 1] in Z becomes [0, {s.scale}] in Z′; widths × {s.scale}, density ÷ {s.scale}. Both differential entropies shift by log₂{s.scale} = {short(Math.log2(s.scale))}; I(X;Z′) stays <strong>{mi===Infinity?'∞':short(mi)}</strong> bits.</Readout>
  </>}
  <Controls><Range label="Noise SD σ" value={s.sigma} max={4} step={.05} onChange={sigma=>set({sigma})}/>{id==='M42'&&<Select label="Unit scale for Z′" value={s.scale} options={[[1,'1 (unchanged)'],[10,'10']]} onChange={v=>set({scale:Number(v)})}/>}</Controls>
  <button onClick={reset}>{id==='M42'?'Reset to σ = .5, scale 10':'Reset to σ = .5'}</button></Figure>;}

export function SingularLaw(){return <Figure id="M43"><Panels>
  <div><PanelLabel>Joint law of Z = X: all mass on the diagonal</PanelLabel><Plot domain={[-2,2]} range={[-2,2]} equal xLabel="X" yLabel="Z = X" description="Joint probability one on the diagonal line">{({line})=>line([-2,-2],[2,2],'lavender',{strokeWidth:4})}</Plot></div>
  <div><PanelLabel>Product of the marginals: the diagonal gets probability 0</PanelLabel><Plot domain={[-2,2]} range={[-2,2]} equal xLabel="independent X" yLabel="independent Z" description="Independent normal marginals: circular contours fill the plane; the dashed diagonal has probability zero">{({path,line})=><>{[.5,1,1.5].map(r=><g key={r}>{path(Array.from({length:81},(_,i)=>[r*Math.cos(i*Math.PI/40),r*Math.sin(i*Math.PI/40)]),'blue',{strokeOpacity:.7})}</g>)}{line([-2,-2],[2,2],'lavender',{strokeDasharray:'4 4'})}</>}</Plot></div>
  <div><PanelLabel>A finite quantizer: keep only the sign</PanelLabel><Graph label="The sign of X: negative values go to sign 0, nonnegative values to sign 1, each with probability .5" columns={[[{id:'n',label:'X < 0',sub:'p = .5'},{id:'p',label:'X ≥ 0',sub:'p = .5'}],[{id:'s0',label:'sign 0',color:yColors[0]},{id:'s1',label:'sign 1',color:yColors[1]}]]} edges={[{from:'n',to:'s0',color:yColors[0]},{from:'p',to:'s1',color:yColors[1]}]}/></div>
</Panels></Figure>;}
