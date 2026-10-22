import { Inline, Panels, Svg, Text, Arrow, Key, Plot, Table, Rod, SpaceTime, SquareField, SignedBars, tones, samples, f, snap } from './PdeReadingDrawings.jsx';
import { controlVolume, transportState, heatCoefficient, boundaryMode, heatKernel, standingWave, pointSourceState, harmonicValue, periodicDepth, forcedRod, waveState, compactBump, heatBoundaryState } from '../../data/pde-models.js';
import { PdeReadingLab } from './PdeReadingLabs.jsx';

const live = { P18:'transport', P26:'heat', P38:'wave', P43:'poisson', P45:'harmonic', P53:'burgers', P58:'inverse', P63:'rod' };
const poly=(x,t=.25)=>1+x+2*x*x+t*(3-x);
const curve=(label,fn,a=0,b=1,tone='gold',n=120)=>({label,points:samples(fn,a,b,n),tone});
const tent=(x,a=1/3)=>x<a?x*(1-a):a*(1-x);

function FluxRectangle() {
  return <Svg label="Unit square with flux j=(x,2y). Outward normals and integrated face transfers: left (−1,0) gives 0, right (1,0) gives 1, bottom (0,−1) gives 0, top (0,1) gives 2; total outflow 3." square>{({width,r})=>{
    const a=.22*width,b=.78*width,mid=width/2,top=.22*width,bottom=.78*width;
    return <><rect x={a} y={top} width={b-a} height={bottom-top} fill={tones.blue} fillOpacity=".06" stroke={tones.muted}/>
      <Arrow x1={b} y1={mid} x2={width-.3*r} y2={mid} tone="rose"/><Arrow x1={a} y1={mid} x2={.3*r} y2={mid} tone="blue"/><Arrow x1={mid} y1={top} x2={mid} y2={.3*r} tone="gold"/><Arrow x1={mid} y1={bottom} x2={mid} y2={width-.3*r} tone="violet"/>
      <Text x={width-.3*r} y={mid-.6*r} anchor="end" tone="rose">out 1</Text><Text x={.3*r} y={mid-.6*r} anchor="start" tone="blue">out 0</Text>
      <Text x={mid+.6*r} y={.4*top+.4*r} anchor="start" tone="gold">out 2</Text><Text x={mid+.6*r} y={bottom+.6*top+.4*r} anchor="start" tone="violet">out 0</Text>
      <Text x={mid} y={mid-.3*r}>j=(x,2y)</Text><Text x={mid} y={mid+1.2*r}>total out 3</Text><Text x={mid} y={width+1.7*r}>Arrows: outward normals</Text>
    </>;
  }}</Svg>;
}
function GradientProbe() {
  return <><Svg label="Independent coordinate probes and resulting gradient at (.5,.25)" square>{({width,r})=>{
    const left=2*r,side=width-left-r,x=v=>left+v*side,y=v=>r+(1-v)*side;
    return <><line className="pde-reading-axis-line" x1={x(0)} x2={x(1)} y1={y(0)} y2={y(0)}/><line className="pde-reading-axis-line" x1={x(0)} x2={x(0)} y1={y(0)} y2={y(1)}/>
      <Arrow x1={x(.5)} y1={y(.25)} x2={x(.75)} y2={y(.25)} tone="rose"/><Arrow x1={x(.5)} y1={y(.25)} x2={x(.5)} y2={y(.5)} tone="violet"/>
      <Arrow x1={x(.5)} y1={y(.25)} x2={x(.25)} y2={y(0)} tone="gold"/>
      <circle cx={x(.5)} cy={y(.25)} r="4" fill={tones.ink}/><Text x={x(0)+.4*r} y={y(1)+.65*r} anchor="start">y</Text><Text x={x(1)} y={y(0)+1.5*r}>x</Text>
    </>;
  }}</Svg><Key items={[{label:'Horizontal slope probe: uₓ=−0.5',tone:'rose'},{label:'Vertical slope probe: uᵧ=−0.5',tone:'violet'},{label:'Gradient (−0.5,−0.5); flux points oppositely',tone:'gold'}]}/></>;
}
function BoundaryNormals({ bath=false }) {
  if(bath)return <Panels><Rod label="Hot rod, bath coefficient h=3: both endpoints are 4 above the bath, and each outward transfer is +12, leaving the rod" points={[0,1]} selected={-1} leftFlux={12} rightFlux={12} leftText="out +12" rightText="out +12" note={["u − bath = +4 at each end","h = 3"]}/><Rod label="Cold rod, bath coefficient h=3: both endpoints are 4 below the bath, and each outward transfer is −12, so heat enters" points={[0,1]} selected={-1} leftFlux={-12} rightFlux={-12} leftText="in 12" rightText="in 12" note={["u − bath = −4 at each end","h = 3"]}/></Panels>;
  return <Svg label="Rod with conductivity 2. Near the left end the temperature rises with slope u sub x = +6; the outward normal there is n = −1 and the axial flux j = −12 points left, so 12 leaves. Near the right end the slope is −6; the outward normal is n = +1 and j = +12 points right, so 12 leaves." height={(width,r)=>(width<24*r?17.4:16)*r}>{({width,r})=>{
    const narrow=width<24*r,x0=Math.min(4.2*r,.22*width),x1=width-x0,mid=width/2,rodY=11*r,base=9*r,apex=3*r;
    const line=x=>x<=mid?base-(base-apex)*(x-x0)/(mid-x0):base-(base-apex)*(x1-x)/(x1-mid);
    const t0=x0+.6*r,t1=x0+2.6*r,s0=x1-.6*r,s1=x1-2.6*r;
    return <><path d={`M${x0} ${base}L${mid} ${apex}L${x1} ${base}`} fill="none" stroke={tones.gold} strokeWidth="2.2"/>
      <Text x={mid} y={1.6*r}>Profile, k = 2</Text>
      <path d={`M${t0} ${line(t0)}H${t1}V${line(t1)}`} fill="none" stroke={tones.ink} strokeDasharray="3 3"/><Text x={narrow?.3*r:t1+.35*r} y={narrow?4.5*r:base+.9*r} anchor="start">uₓ = +6</Text>
      <path d={`M${s0} ${line(s0)}H${s1}V${line(s1)}`} fill="none" stroke={tones.ink} strokeDasharray="3 3"/><Text x={narrow?width-.3*r:s1-.35*r} y={narrow?4.5*r:base+.9*r} anchor="end">uₓ = −6</Text>
      <line x1={x0} x2={x1} y1={rodY} y2={rodY} stroke={tones.muted} strokeWidth="10"/>
      <Text x={x0+.2*r} y={rodY-1*r} anchor="start">x=0</Text><Text x={x1-.2*r} y={rodY-1*r} anchor="end">x=L</Text>
      <Arrow x1={x0} y1={rodY} x2={x0-3.4*r>.3*r?x0-3.4*r:.3*r} y2={rodY} tone="blue" dashed/><Text x={x0-.4*r} y={rodY-1*r} anchor="end" tone="blue">n=−1</Text>
      <Arrow x1={x1} y1={rodY} x2={x1+3.4*r<width-.3*r?x1+3.4*r:width-.3*r} y2={rodY} tone="blue" dashed/><Text x={x1+.4*r} y={rodY-1*r} anchor="start" tone="blue">n=+1</Text>
      <Arrow x1={x0+2.4*r} y1={13.1*r} x2={.4*r} y2={13.1*r} tone="rose"/><Text x={.4*r} y={14.9*r} anchor="start" tone="rose">j = −12: 12 out</Text>
      <Arrow x1={x1-2.4*r} y1={13.1*r} x2={width-.4*r} y2={13.1*r} tone="rose"/><Text x={width-.4*r} y={(narrow?16.4:14.9)*r} anchor="end" tone="rose">j = +12: 12 out</Text>
    </>;
  }}</Svg>;
}
function Characteristic({ inflow=false }) {
  const state=transportState(.35,inflow?.2:.6,2);
  return <><SpaceTime label="Backward constant-speed characteristic meets supplied data" point={[state.x,.35]} foot={[state.dataPosition,state.dataTime]} edges={[{points:[[0,1],[0,0],[1,0]]}]} trajectories={[[[0,0],[1,1]],[[.25,0],[1,.75]]]}/><Table label="The selected path reads one datum" headers={['Observed (x,t)','Data edge','Datum coordinate','Value']} rows={[[`(${f(state.x)},0.35)`,state.fromInitial?'Initial t=0':'Inflow x=0',state.fromInitial?f(state.dataPosition):f(state.dataTime),f(state.value)]]}/></>;
}
// Level sets of the principal quadratic forms: replace ∂ₓ by ξ and the second variable's derivative by η.
function Classification() {
  const panels=[
    {title:'Laplace: ξ²+η²=1',lines:['diag(1,1)','same signs'],kind:'circle'},
    {title:'Wave: η²−ξ²=±1',lines:['diag(−1,1), c=1','opposite signs'],kind:'hyperbola'},
    {title:'Heat: ξ²=1',lines:['diag(1,0)','one zero direction'],kind:'lines'}];
  const layout=(width,r)=>{const cols=width>=36*r?3:1,side=cols===3?(width-2*r)/3:Math.min(width,15*r);return {cols,side,cell:side+6*r};};
  return <Svg label="Three principal quadratic forms drawn as level sets in direction coordinates xi and eta. Laplace, diag(1,1): the circle xi squared plus eta squared equals 1, both signs the same. Wave with c=1, diag(−1,1): the hyperbola pair eta squared minus xi squared equals plus or minus 1, with dashed asymptotes eta equals plus or minus xi, opposite signs. Heat, diag(1,0): the two parallel lines xi equals plus or minus 1, with no eta term, one zero direction." height={(width,r)=>{const l=layout(width,r);return l.cols===3?l.cell:3*l.cell;}}>{({width,r})=>{
    const {cols,side,cell}=layout(width,r);
    return <>{panels.map((p,i)=>{
      const ox=cols===3?i*(side+r):(width-side)/2,oy=cols===3?0:i*cell,top=oy+2.2*r,cx=ox+side/2,cy=top+side/2,unit=(side-1.6*r)/4;
      const X=v=>cx+v*unit,Y=v=>cy-v*unit,hyp=fn=>samples(s=>s,-1.3,1.3,40).map(([s],j)=>{const [a,b]=fn(s);return `${j?'L':'M'}${X(a)} ${Y(b)}`;}).join(' ');
      return <g key={p.title}>
        <Text x={cx} y={oy+1.4*r}>{p.title}</Text>
        <line className="pde-reading-axis-line" x1={X(-2)} x2={X(2)} y1={cy} y2={cy}/><line className="pde-reading-axis-line" x1={cx} x2={cx} y1={Y(2)} y2={Y(-2)}/>
        <Text x={X(2)-.2*r} y={cy-.4*r} anchor="end" tone="muted">ξ</Text><Text x={cx+.4*r} y={Y(2)+.9*r} anchor="start" tone="muted">η</Text>
        {p.kind==='circle'&&<circle cx={cx} cy={cy} r={unit} fill="none" stroke={tones.gold} strokeWidth="2.4"/>}
        {p.kind==='hyperbola'&&<><path d={`M${X(-2)} ${Y(-2)}L${X(2)} ${Y(2)}M${X(-2)} ${Y(2)}L${X(2)} ${Y(-2)}`} stroke={tones.muted} strokeDasharray="4 4" fill="none"/>{[1,-1].map(sg=><path key={`t${sg}`} d={hyp(s=>[Math.sinh(s),sg*Math.cosh(s)])} fill="none" stroke={tones.gold} strokeWidth="2.4"/>)}{[1,-1].map(sg=><path key={`x${sg}`} d={hyp(s=>[sg*Math.cosh(s),Math.sinh(s)])} fill="none" stroke={tones.blue} strokeWidth="2.4" strokeDasharray="6 4"/>)}<Text x={X(-.15)} y={Y(1.35)} anchor="end" tone="gold">+1</Text><Text x={X(1.35)} y={Y(-.68)} anchor="start" tone="blue">−1</Text></>}
        {p.kind==='lines'&&[-1,1].map(v=><line key={v} x1={X(v)} x2={X(v)} y1={Y(1.9)} y2={Y(-1.9)} stroke={tones.gold} strokeWidth="2.4"/>)}
        <Text x={cx} y={top+side+1.5*r}>{p.lines[0]}</Text><Text x={cx} y={top+side+2.9*r}>{p.lines[1]}</Text>
      </g>;
    })}</>;
  }}</Svg>;
}
// u(x,t)=e^(−π²t) sin(πx) as a space–time map, with one fixed-time slice and one fixed-position slice.
function ProductField() {
  const cols=24,rows=16,maxT=.5,slice=.1,probe=.5;
  return <div><p className="pde-reading-axis">Time t</p><Svg label="The product field u(x,t)=e^(−π² t) sin(πx) for x from 0 to 1 and t from 0 to 0.5, shaded amber with strength proportional to u. The solid line at t=0.1 is the shape X(x) scaled by T(0.1)=0.373. The dashed cyan line at x=0.5 reads the time factor T(t), because X(0.5)=1." height={15}>{({width,height,r})=>{
    const left=Math.min(3*r,width*.3),right=width-r,top=r,bottom=height-3*r,x=v=>left+v*(right-left),y=v=>bottom-v/maxT*(bottom-top);
    return <>{Array.from({length:cols*rows},(_,i)=>{const row=Math.floor(i/cols),col=i%cols,v=Math.exp(-(Math.PI**2)*(row+.5)/rows*maxT)*Math.sin(Math.PI*(col+.5)/cols);return <rect key={i} x={x(col/cols)} y={y((row+1)/rows*maxT)} width={(right-left)/cols+.2} height={(bottom-top)/rows+.2} fill={tones.gold} opacity={.04+.8*v}/>;})}
      <rect x={left} y={top} width={right-left} height={bottom-top} className="pde-reading-outline"/>
      <line x1={left} x2={right} y1={y(slice)} y2={y(slice)} stroke={tones.ink} strokeWidth="2"/><Text x={right-.3*r} y={y(slice)-.45*r} anchor="end">t=0.1</Text>
      <line x1={x(probe)} x2={x(probe)} y1={top} y2={bottom} stroke={tones.blue} strokeWidth="2.4" strokeDasharray="6 4"/><Text x={x(probe)+.4*r} y={top+1.3*r} anchor="start" tone="blue">x=0.5</Text>
      <Text x={left-.35*r} y={top+.3*r} anchor="end">0.5</Text><Text x={left-.35*r} y={bottom+.3*r} anchor="end">0</Text>
      <Text x={left} y={bottom+1.5*r} anchor="start">0</Text><Text x={x(.5)} y={bottom+1.5*r}>0.5</Text><Text x={right} y={bottom+1.5*r} anchor="end">1</Text>
    </>;
  }}</Svg><p className="pde-reading-axis">Position x</p><div className="pde-reading-gradient-key" aria-hidden="true"><span>u = 0</span><i/><span>u = 1</span></div><p className="pde-reading-axis">Shading: u=X(x)T(t) from 0 (dark) to 1 (full amber).</p></div>;
}
// Characteristics of Burgers data on either side of the candidate jump x=t (speed s=1).
function JumpCharacteristics({ descending=false }) {
  const starts=[-1,-.75,-.5,-.25],rights=[.25,.5,.75,1,1.25,1.5,1.75];
  const leftLines=descending?starts.map(a=>[[a,0],[a-a*2,-a]]):starts.map(a=>[[a,0],[a,1]]);
  const rightLines=descending?rights.map(a=>[[a,0],[a,Math.min(1,a)]]):rights.map(a=>{const t=Math.min(1,(2-a)/2);return [[a,0],[a+2*t,t]];});
  return <div><p className="pde-reading-axis">{descending?'Left 2, right 0: characteristics enter the jump':'Left 0, right 2: characteristics leave a gap'}</p><SpaceTime label={descending?'Burgers data 2 to 0. Left characteristics have speed 2, right characteristics are vertical with speed 0; both run into the jump line x=t from either side.':'Burgers data 0 to 2. Left characteristics are vertical with speed 0, right characteristics have speed 2; they move away from the jump line x=t and leave the wedge 0<x<2t empty.'} domain={[-1,2]} edges={[]}>{({x,y,r})=><>
    {!descending&&<path d={`M${x(0)} ${y(0)}L${x(0)} ${y(1)}L${x(2)} ${y(1)}Z`} fill={tones.rose} opacity=".12"/>}
    {leftLines.map((l,i)=><line key={`l${i}`} x1={x(l[0][0])} y1={y(l[0][1])} x2={x(l[1][0])} y2={y(l[1][1])} stroke={tones.blue} strokeWidth="1.6"/>)}
    {rightLines.map((l,i)=><line key={`r${i}`} x1={x(l[0][0])} y1={y(l[0][1])} x2={x(l[1][0])} y2={y(l[1][1])} stroke={tones.rose} strokeWidth="1.6" strokeDasharray="5 4"/>)}
    <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={tones.gold} strokeWidth="3"/>
    {!descending&&<Text x={x(.12)} y={y(.86)} anchor="start" tone="rose">gap</Text>}
  </>}</SpaceTime><Key items={[{label:descending?'Cyan: left state u=2, speed 2':'Cyan: left state u=0, speed 0',tone:'blue'},{label:descending?'Rose dashed: right state u=0, speed 0':'Rose dashed: right state u=2, speed 2',tone:'rose',dashed:true},{label:'Amber: candidate jump x=t, speed 1',tone:'gold'}]}/></div>;
}
function Orthogonality() {
  return <Panels><Plot label="Signed products of distinct and identical sine modes" lines={[curve('sin(πx) sin(2πx)',x=>Math.sin(Math.PI*x)*Math.sin(2*Math.PI*x)),curve('sin²(πx)',x=>Math.sin(Math.PI*x)**2,0,1,'blue')]} range={[-1.1,1.1]} yLabel="Product value"/><SignedBars label="Signed areas, not curve heights" maximum={.5} rows={[{label:'Cross product integral',value:0},{label:'Self product integral',value:.5}]}/></Panels>;
}
function FirstStages({ id }) {
  if(id==='P01')return <Rod label="Positions in the rod carry assigned temperatures" points={[0,.25,.5,.75,1]} values={[0,.25,.5,.75,1].map(x=>poly(x))} caption="The amber sensor at x=0.5 has u=2.625 at t=0.25; the field also assigns values between sensors."/>;
  if(id==='P02')return <Panels><Plot label="Spatial slice at fixed time .25" lines={[curve('t=0.25',x=>poly(x))]} point={[.5,2.625]} yLabel="Temperature departure u"/><Plot label="Sensor trace at fixed position .5" lines={[curve('x=0.5',t=>poly(.5,t))]} point={[.25,2.625]} xLabel="Time t" yLabel="Temperature departure u"/></Panels>;
  if(id==='P03'){const s=controlVolume();return <><Plot label="Stored field in the actual control volume" lines={[curve('u(x,0.25)',x=>poly(x))]} background={({x,top,bottom})=><rect x={x(.25)} y={top} width={x(.75)-x(.25)} height={bottom-top} fill={tones.gold} opacity=".1"/>}/><Rod label="Slice from 0.25 to 0.75. Both axial fluxes point left: 35/16 leaves through the left face and 105/16 enters through the right face, a net inflow of 35/8; the source removes 25/8, leaving storage rate 5/4" points={[.25,.75]} domain={[.25,.75]} selected={-1} leftFlux={-s.leftFlux} rightFlux={s.rightFlux} leftText="out 35/16" rightText="in 105/16" source="source −25/8" sourceAmount={-25/8} note={["net in 35/8, source −25/8","storage 5/4"]}/></>;}
  if(id==='P04')return <><Plot label="Temperature slope and its opposite conduction direction" lines={[curve('u=x',x=>x)]} range={[-.1,1.1]} extra={({x,y})=><Arrow x1={x(.75)} y1={y(.5)} x2={x(.25)} y2={y(.5)} tone="blue"/>}/><Key items={[{label:'Amber: temperature rises to the right',tone:'gold'},{label:'Cyan arrow: k=2 gives leftward axial flux j=−2',tone:'blue'}]}/></>;
  if(id==='P05')return <><Plot label="Opposite curvatures at one local extremum" lines={[curve('Valley +(x−0.5)²',x=>(x-.5)**2),curve('Peak −(x−0.5)²',x=>-((x-.5)**2),0,1,'blue')]} range={[-.3,.3]}/><SignedBars label="Rates for α=0.25" maximum={1} rows={[{label:'Valley diffusion',value:.5},{label:'Peak diffusion',value:-.5},{label:'Added source',value:1},{label:'Peak total',value:.5}]}/></>;
  if(id==='P06')return <Plot label="Two contributions to differentiating conductivity times slope" lines={[curve('k uₓₓ=4+2x',x=>4+2*x),curve('kₓ uₓ=2x',x=>2*x,0,1,'blue'),curve('Full derivative=4+4x',x=>4+4*x,0,1,'rose')]} range={[-.2,8.5]} yLabel="Contribution to (k uₓ)ₓ"/>;
  if(id==='P07')return <FluxRectangle/>;
  if(id==='P08')return <GradientProbe/>;
  if(id==='P09')return <><Panels><Plot label="Horizontal curvature at y=.25" lines={[curve('u(x,.25)',x=>-x*x/2-.25**2)]} yLabel="Field u"/><Plot label="Vertical curvature at x=.5" lines={[curve('u(.5,y)',y=>-(.5**2)/2-y*y,0,1,'blue')]} xLabel="Vertical position y"/></Panels><SignedBars label="Coordinate curvatures add" maximum={3} rows={[{label:'uₓₓ',value:-1},{label:'uᵧᵧ',value:-2},{label:'Laplacian',value:-3},{label:'Flux divergence',value:3}]}/></>;
  if(id==='P10')return <Classification/>;
  if(id==='P11')return <><SpaceTime label="Domain crossed with time; initial and endpoint data are distinct" edges={[{points:[[0,1],[0,0]],tone:'blue'},{points:[[0,0],[1,0]],tone:'gold'},{points:[[1,0],[1,1]],tone:'rose'}]}/><Key items={[{label:'Amber bottom: initial spatial profile f(x)',tone:'gold'},{label:'Cyan left / rose right: endpoint histories',tone:'blue'}]}/></>;
  if(id==='P12')return <BoundaryNormals/>;
  if(id==='P13')return <BoundaryNormals bath/>;
  if(id==='P14')return <Svg label="A ring of length L with one seam where x=0 and x=L meet. Cutting the ring at the seam and unrolling it gives the interval from 0 to L. Its two cut ends have opposing outward normals, n=−1 at x=0 and n=+1 at x=L, and the periodic conditions match the value and the axial flux across them: u(0)=u(L) and j(0)=j(L). No external bath is involved." height={18}>{({width,r})=>{
    const cx=width/2,cy=4.6*r,radius=3.3*r,x0=Math.min(4.2*r,.22*width),x1=width-x0,lineY=12.6*r;
    return <><circle cx={cx} cy={cy} r={radius} fill="none" stroke={tones.gold} strokeWidth="3"/>
      <circle cx={cx+radius} cy={cy} r="6" fill={tones.rose}/><Text x={cx+radius+.6*r} y={cy-.5*r} anchor="start" tone="rose">seam</Text><Text x={cx+radius+.6*r} y={cy+1*r} anchor="start" tone="rose">0 ≡ L</Text>
      <Arrow x1={cx} y1={cy+radius+.6*r} x2={cx} y2={lineY-2*r} tone="muted"/><Text x={cx+.5*r} y={cy+radius+1.9*r} anchor="start">cut, unroll</Text>
      <line x1={x0} x2={x1} y1={lineY} y2={lineY} stroke={tones.gold} strokeWidth="3"/>
      <circle cx={x0} cy={lineY} r="5" fill={tones.rose}/><circle cx={x1} cy={lineY} r="5" fill={tones.rose}/>
      <Text x={x0+.3*r} y={lineY+1.6*r} anchor="start">x=0</Text><Text x={x1-.3*r} y={lineY+1.6*r} anchor="end">x=L</Text>
      <Arrow x1={x0} y1={lineY} x2={Math.max(.3*r,x0-3.4*r)} y2={lineY} tone="blue" dashed/><Text x={x0-.4*r} y={lineY-.8*r} anchor="end" tone="blue">n=−1</Text>
      <Arrow x1={x1} y1={lineY} x2={Math.min(width-.3*r,x1+3.4*r)} y2={lineY} tone="blue" dashed/><Text x={x1+.4*r} y={lineY-.8*r} anchor="start" tone="blue">n=+1</Text>
      <path d={`M${x0} ${lineY+2.2*r}Q${cx} ${lineY+4.4*r} ${x1} ${lineY+2.2*r}`} fill="none" stroke={tones.rose} strokeDasharray="5 4"/>
      <Text x={cx} y={lineY+4.9*r} tone="rose">u(0)=u(L) and j(0)=j(L)</Text>
    </>;
  }}</Svg>;
  if(id==='P15')return <><Plot label="Compatible zero-end initial shape and its nonzero endpoint curvature" lines={[curve('f=sin²(πx)',x=>Math.sin(Math.PI*x)**2)]} range={[-.1,1.1]} dots={[[0,0],[1,0]]}/><Table label="Corner derivatives carry a stronger requirement" headers={['Boundary trace','Initial value','Initial second derivative']} rows={[[ 'u(0,t)=0',0,'f″(0)=2π²'],['u(1,t)=0',0,'f″(1)=2π²']]}/></>;
  if(id==='P16')return <Characteristic/>;
  if(id==='P17')return <Characteristic inflow/>;
  if(id==='P19'){const s=transportState();return <><Rod label="Incoming and outgoing boundary transfer at t=.35" leftFlux={-s.incoming} rightFlux={s.outgoing}/><SignedBars label="Rate of total amount" maximum={2} rows={[{label:'Incoming',value:s.incoming},{label:'Outgoing',value:-s.outgoing},{label:'Total derivative',value:s.massDerivative}]}/><Plot label="Integral mass changes on the open interval" lines={[curve('M(t)=1.5−t+2t³/3',t=>1.5-t+2*t**3/3)]} xLabel="Time t" yLabel="Total amount M"/></>;}
  if(id==='P20')return <><SpaceTime label="Material trajectories spread under v(x)=x" domain={[0,3]} trajectories={[.25,.5,1].map(x=>samples(t=>x*Math.exp(t)).map(([t,value])=>[value,t]))}/><Plot label="Density on a trajectory decreases while its volume expands" lines={[curve('Jacobian eᵗ',t=>Math.exp(t)),curve('Density factor e⁻ᵗ',t=>Math.exp(-t),0,1,'blue')]} xLabel="Time t" yLabel="Dimensionless factor"/></>;
  if(id==='P21')return <><Panels><Plot label="The spatial eigenfunction remains one shape" lines={[curve('X=sin(πx)',x=>Math.sin(Math.PI*x))]} range={[-.1,1.1]}/><Plot label="Its time multiplier decays" lines={[curve('T=e⁻π²t',t=>Math.exp(-(Math.PI**2)*t),0,.5,'blue')]} domain={[0,.5]} range={[-.1,1.1]} xLabel="Time t" yLabel="Amplitude multiplier T"/></Panels><ProductField/></>;
  if(id==='P22')return <Panels><Plot label="Fixed endpoints select sine modes" lines={[curve('n=1',x=>Math.sin(Math.PI*x)),curve('n=2',x=>Math.sin(2*Math.PI*x),0,1,'blue')]} range={[-1.1,1.1]} dots={[[0,0],[1,0]]}/><Plot label="Insulation admits the constant mode" lines={[curve('n=0: constant',()=>1),curve('n=1: cosine',x=>Math.cos(Math.PI*x),0,1,'blue')]} range={[-1.1,1.1]}/></Panels>;
  if(id==='P23')return <><Plot label="Mixed-end eigenfunctions satisfy one value and one slope constraint" lines={[curve('First sin(πx/2)',x=>Math.sin(Math.PI*x/2)),curve('Next sin(3πx/2)',x=>Math.sin(3*Math.PI*x/2),0,1,'blue')]} range={[-1.1,1.1]}/><Key items={[{label:'At x=0: both values vanish',tone:'gold'},{label:'At x=1: both slopes vanish',tone:'blue'}]}/></>;
  if(id==='P24')return <Orthogonality/>;
  if(id==='P25'){const modes=[1,3,5,7];return <><Plot label="Signed coefficients reconstruct the same nonnegative initial field" lines={[curve('Exact sin²(πx)',x=>Math.sin(Math.PI*x)**2),curve('Four retained odd sine modes',x=>modes.reduce((sum,n)=>sum+heatCoefficient(n)*Math.sin(n*Math.PI*x),0),0,1,'blue'),curve('Exact 1/2−cos(2πx)/2',x=>.5-.5*Math.cos(2*Math.PI*x),0,1,'rose')]} range={[-.1,1.1]}/><SignedBars label="Signed sine coefficients" rows={modes.map(n=>({label:`n=${n}`,value:heatCoefficient(n)}))}/></>;}
  if(id==='P27'){const theta=.002,bound=36/(5*Math.PI*63**2)*Math.exp(-(64**2)*Math.PI**2*theta);return <><Table label="Retained and omitted mode addresses" headers={['Family','Last retained','First possible omitted','Uniform allowance']} rows={[[ 'Odd modes',63,65,f(bound)]]}/><Plot label="Analytic allowance falls with positive normalized time" lines={[curve('ln bound',t=>Math.log(36/(5*Math.PI*63**2))-64**2*Math.PI**2*t,.002,.05)]} domain={[.002,.05]} xLabel="Normalized time θ" yLabel="Natural log of analytic uniform bound"/><p>The bound starts its exponent at 64; the first omitted nonzero coefficient is at odd index 65.</p></>;}
  if(id==='P28')return <Plot label="Exponential damping overtakes a derivative's mode powers" lines={[curve('ln(n⁴e⁻n²π²ε), ε=.01',n=>4*Math.log(n)-n*n*Math.PI**2*.01,1,32),curve('ln(n⁴)',n=>4*Math.log(n),1,32,'blue')]} domain={[1,32]} xLabel="Analytic extension of mode index n; physical modes are positive integers" yLabel="Log magnitude; illustrative derivative order 4"/>;
  if(id==='P29')return <><p>The pictured rod has constant coefficients p=1, q=0 and weight w=1, with X(0)=X(1)=0. Its two modes are X=sin(πx), with eigenvalue λ=π², and Y=sin(2πx), with eigenvalue μ=4π². Here λ and μ name the two mode eigenvalues, and ∫wXY means their weighted overlap on 0≤x≤1.</p><Orthogonality/><Table label="Weighted self-adjoint cancellation; pictured λ=π², μ=4π², w=1" headers={['Operation','Actual quantity']} rows={[[ 'Multiply first mode equation by second','λ∫wXY'],['Subtract reverse product','(λ−μ)∫wXY'],['Separated endpoint terms','0 under the stated common domain'],['Distinct eigenvalues','Weighted overlap 0']]}/></>;
  throw new Error(`Missing early PDE mechanism ${id}`);
}

function HeatAndWaves({ id }) {
  if(id==='P30'){const s=heatBoundaryState(.05);return <><Plot label="Boundary choices change signed area and squared norm differently" lines={[{label:'Fixed ends',points:s.profile.map(p=>[p.x,p.dirichlet])},{label:'Insulated',tone:'blue',points:s.profile.map(p=>[p.x,p.neumann])}]} range={[-.05,1.05]}/><Table label="Different integral quantities at θ=.05" headers={['Boundary','Mean ∫u','Squared norm ∫u²']} rows={[[ 'Fixed',f(s.dirichlet.mean),f(s.dirichlet.squaredNorm)],['Insulated',f(s.neumann.mean),f(s.neumann.squaredNorm)]]}/></>;}
  if(id==='P31')return <><Panels><Plot label="One homogeneous heat mode shrinks" lines={[curve('u(x,0)=sin πx',x=>Math.sin(Math.PI*x)),curve('u(x,.1)',x=>Math.exp(-(Math.PI**2)*.1)*Math.sin(Math.PI*x),0,1,'blue')]} range={[-.1,1.1]}/><Plot label="Its energy decays at the derived dissipation rate" lines={[curve('E(t)=e⁻²π²t/4, C=k=1',t=>Math.exp(-2*Math.PI**2*t)/4,0,.2)]} domain={[0,.2]} xLabel="Time t" yLabel="Half squared norm E"/></Panels><p>Zero endpoint values remove the boundary term; ∫uₓ² = (π²/2)e⁻²π²t, so E′=−∫uₓ².</p></>;
  if(id==='P32')return <Plot label="A source-free heat solution stays below its initial maximum" lines={[curve('Initial sin(πx)',x=>Math.sin(Math.PI*x)),curve('At t=.1',x=>Math.exp(-(Math.PI**2)*.1)*Math.sin(Math.PI*x),0,1,'blue'),curve('Initial maximum envelope 1',()=>1,0,1,'rose')]} range={[-.1,1.1]} yLabel="Field u; α=1, zero endpoint values"/>;
  if(id==='P33')return <><Plot label="Gaussian unit mass spreads without a finite propagation boundary" lines={[curve('t=.25, variance .5',x=>heatKernel(x,.25,1),-5,5),curve('t=1, variance 2',x=>heatKernel(x,1,1),-5,5,'blue')]} domain={[-5,5]} range={[-.02,.6]} yLabel="Kernel density G; α=1"/></>;
  if(id==='P34'){const t=.25,x=1.5;return <><Plot label="Each initial location contributes a kernel-weighted amount to x=1.5" lines={[curve('G(1.5−y,.25) × 1[0,1](y)',y=>heatKernel(x-y,t,1))]} xLabel="Initial location y" yLabel="Integrand per y-unit" dots={[.25,.5,.75].map(y=>[y,heatKernel(x-y,t,1)])}/><Table label="Illustrative initial field f=1 on [0,1], zero elsewhere" headers={['Initial y','Distance x−y','Kernel contribution']} rows={[.25,.5,.75].map(y=>[y,x-y,f(heatKernel(x-y,t,1))])}/></>;}
  if(id==='P35')return <><Svg label="A string peak has downward transverse components of two outward tension forces" height={14}>{({width,r})=>{
    const l=r,m=width/2,right=width-r,y=7*r,peak=4*r;
    return <><path d={`M${l} ${y}L${m} ${peak}L${right} ${y}`} stroke={tones.ink} strokeWidth="2" fill="none"/><path d={`M${l} ${y}H${m}V${peak}M${m} ${peak}V${y}H${right}`} stroke={tones.muted} strokeDasharray="4 4" fill="none"/>
      <Arrow x1={m} y1={peak} x2={m-.25*width} y2={peak+1.5*r} tone="blue"/><Arrow x1={m} y1={peak} x2={m+.25*width} y2={peak+1.5*r} tone="rose"/><circle cx={m} cy={peak} r="5" fill={tones.gold}/><Text x={m} y={2*r}>Tension on a small piece</Text><Text x={m} y={11*r}>Transverse forces add</Text>
    </>;
  }}</Svg><p>Arrow directions follow the string; their lengths are schematic.</p></>;
  if(id==='P36'){const s=waveState();return <><Plot label="Initial displacement feet and complete initial-velocity interval" lines={[curve('f(y)=(1−y²)³ on |y|<1',compactBump,-2,2),curve('g(y)=f(y)/2',y=>.5*compactBump(y),-2,2,'blue')]} domain={[-2,2]} range={[-.1,1.1]} dots={[s.leftFoot,s.rightFoot].map(y=>[y,compactBump(y)])} background={({x,top,bottom})=><rect x={x(s.leftFoot)} y={top} width={x(s.rightFoot)-x(s.leftFoot)} height={bottom-top} fill={tones.gold} opacity=".1"/>}/><Table label="The three actual contributions at x=.4,t=.6,c=1" headers={['Term','Contribution']} rows={[[ 'f(x−t)/2',f(s.rightMoving)],['f(x+t)/2',f(s.leftMoving)],['Velocity integral /2',f(s.velocityContribution)],['Total',f(s.total)]]}/></>;}
  if(id==='P37')return <><SpaceTime label="Both wave feet bound the complete initial dependence interval" domain={[-1,2]} point={[.4,.6]} cone={[-.2,1]} trajectories={[[[-.2,0],[.4,.6]],[[1,0],[.4,.6]]]}/><Key items={[{label:'Cyan cone: all initial positions from −0.2 to 1 can contribute',tone:'blue'},{label:'Rose observation: (0.4, 0.6)',tone:'rose'}]}/></>;
  if(id==='P39')return <Plot label="Two standing modes keep both endpoints fixed" lines={[0,.25,.5].map((t,i)=>({label:`t=${t}`,tone:['gold','blue','rose'][i],points:standingWave(t).profile.map(p=>[p.x,p.value])}))} range={[-1.2,1.2]} yLabel="Displacement u"/>;
  if(id==='P40')return <><Plot label="Kinetic and strain energy exchange while their sum stays fixed" lines={[curve('Kinetic',t=>standingWave(t).kinetic),curve('Strain',t=>standingWave(t).strain,0,1,'blue'),curve('Total 5π²/16',()=>5*Math.PI**2/16,0,1,'rose')]} range={[-.1,3.3]} xLabel="Time t" yLabel="Energy"/><Table label="Separately integrated energy contributions" headers={['t','Kinetic','Strain','Total']} rows={[0,.25,.5].map(t=>{const s=standingWave(t);return [t,f(snap(s.kinetic,s.total)),f(snap(s.strain,s.total)),f(s.total)];})}/></>;
  throw new Error(`Missing heat/wave mechanism ${id}`);
}

function SteadyAndWeak({ id }) {
  if(id==='P41')return <><Plot label="Boundary values fix the two integration constants" lines={[curve('u=x(1−x)',x=>x*(1-x)),curve('u+2−3x; endpoints 2 and −1',x=>x*(1-x)+2-3*x,0,1,'blue')]} range={[-1.2,2.2]} yLabel="Potential u"/><Table label="Same curvature, different boundary values" headers={['Source −u″','u(0)','u(1)']} rows={[[2,0,0],[2,2,-1]]}/></>;
  if(id==='P42')return <><Rod label="A uniform source of integrated size 2 balances outward transfers 1 at each end" leftFlux={1} rightFlux={1} leftText="out 1" rightText="out 1" source="integrated source 2"/><Plot label="Constant offsets change potential but leave every flux unchanged" lines={[-1,0,1].map((m,i)=>curve(`Mean ${m}`,x=>m-1/6+x-x*x,0,1,['gold','blue','rose'][i]))} range={[-1.3,1.3]}/></>;
  if(id==='P44')return <Panels><SquareField label="Harmonic square with one nonzero top boundary" evaluate={(x,y)=>harmonicValue(x,y,1)}/><Plot label="Top boundary and half-depth slice" lines={[curve('Top sin πx',x=>harmonicValue(x,1,1)),curve('At y=.5',x=>harmonicValue(x,.5,1),0,1,'blue')]} range={[-.1,1.1]}/></Panels>;
  if(id==='P46')return <><Plot label="A smooth zero-end test function meets a point source" lines={[curve('Probe v=x(1−x)',x=>x*(1-x),0,1,'blue')]} range={[-.03,.3]} point={[1/3,2/9]}/></>;
  if(id==='P47')return <Panels><Plot label="The Green function is a continuous tent with a kink" lines={[{label:'G(x,1/3)',points:[[0,0],[1/3,2/9],[1,0]]}]} range={[-.03,.3]} point={[1/3,2/9]}/><Plot label="One-sided slopes have a true jump" lines={[{label:'G′ away from source',points:[[0,2/3],[1/3,2/3],[1/3,-1/3],[1,-1/3]],tone:'blue'}]} range={[-.5,.8]} yLabel="Slope G′"/></Panels>;
  if(id==='P48')return <><Plot label="Split the test integral at the point-source slope jump" lines={[{label:'G′v′, v=x(1−x)',points:[...samples(x=>(2/3)*(1-2*x),0,1/3,40),...samples(x=>(-1/3)*(1-2*x),1/3,1,80)]}]} range={[-.2,.8]} background={({x,top,bottom})=><rect x={x(1/3)} y={top} width={x(1)-x(1/3)} height={bottom-top} fill={tones.blue} opacity=".06"/>}/><Table label="Piecewise integration retains the source functional" headers={['Piece','Integral']} rows={[[ 'Left','4/27'],['Right','2/27'],['Total v(1/3)','2/9']]}/></>;
  if(id==='P49')return <><Plot label="Trial amplitude changes the actual tent and its energy" lines={[curve('J(cG)=a(1−a)(c²/2−c), a=1/3',c=>(2/9)*(c*c/2-c),0,2)]} domain={[0,2]} range={[-.13,.03]} xLabel="Trial multiplier c" yLabel="Gradient energy minus source work J" point={[1,-1/9]}/></>;
  if(id==='P50')return <Plot label="A nonzero endpoint lift plus a zero-trace perturbation" lines={[curve('Lift ℓ=2−3x',x=>2-3*x),curve('Zero-end tent G',x=>tent(x),0,1,'blue'),curve('Admissible trial ℓ+G',x=>2-3*x+tent(x),0,1,'rose')]} range={[-1.3,2.3]} yLabel="Trial field and lift"/>;
  throw new Error(`Missing steady/weak mechanism ${id}`);
}

function ShockAndApplications({ id }) {
  if(id==='P51')return <><SpaceTime label="Nonlinear characteristics crowd and first lose invertibility at t=1" domain={[-3.5,3.5]} maxTime={1.2} trajectories={[-2,-1,-.5,0,.5,1,2].map(x=>[[x,0],[x-1.2*Math.sin(x),1.2]])}/><Plot label="The characteristic-origin derivative reaches zero" lines={[curve('1−.5cos ξ',x=>1-.5*Math.cos(x),-Math.PI,Math.PI),curve('1−cos ξ',x=>1-Math.cos(x),-Math.PI,Math.PI,'blue'),curve('1−1.2cos ξ',x=>1-1.2*Math.cos(x),-Math.PI,Math.PI,'rose')]} domain={[-Math.PI,Math.PI]} range={[-.3,2.3]} xLabel="Initial coordinate ξ" yLabel="∂x/∂ξ; t=.5,1,1.2"/></>;
  if(id==='P52')return <><Panels><JumpCharacteristics descending/><JumpCharacteristics/></Panels><Table label="Right-minus-left jump balance" headers={['States','[u]','[u²/2]','Speed s','−s[u]+[f]']} rows={[[ '2→0',-2,-2,1,0],['0→2',2,2,1,0]]}/></>;
  if(id==='P54')return <Panels><SpaceTime label="Every intermediate characteristic speed fills the rarefaction fan" domain={[-1,3]} trajectories={[0,.25,.5,1,1.5,2].map(v=>[[0,0],[v,1]])}/><Plot label="Ascending Riemann data create a continuous fan at t=.5" lines={[curve('0, x/t, 2',x=>x<=0?0:x>=1?2:2*x,-1,2)]} domain={[-1,2]} range={[-.2,2.2]} point={[.25,.5]}/></Panels>;
  if(id==='P55')return <><SignedBars label="Concentrated quadratic entropy production [q]−s[η]" maximum={2/3} rows={[{label:'Compressive 2→0',value:-2/3},{label:'Expansion 0→2',value:2/3}]}/><SpaceTime label="Compressive characteristics enter the shock from both sides" domain={[-1,2]} trajectories={[[[-.5,0],[.5,.5]],[[1,0],[1,1]],[[0,0],[1,1]]]}/></>;
  if(id==='P56')return <><Svg label="A compact test function occupies a space-time patch and leaves an initial boundary term" height={15}>{({width,r})=>{
    const l=3*r,right=width-r,b=11*r,t=r,c=(l+right)/2;
    return <><line className="pde-reading-axis-line" x1={l} x2={right} y1={b} y2={b}/><line className="pde-reading-axis-line" x1={l} x2={l} y1={t} y2={b}/><path d={`M${c-(right-l)*.35} ${b}C${c-(right-l)*.35} ${3*r},${c+(right-l)*.35} ${3*r},${c+(right-l)*.35} ${b}Z`} fill={tones.blue} fillOpacity=".12" stroke={tones.blue}/><line x1={c-(right-l)*.35} x2={c+(right-l)*.35} y1={b} y2={b} stroke={tones.gold} strokeWidth="4"/><Text x={c} y={4.3*r}>Test support φ</Text><Text x={c} y={13*r}>Initial trace φ(x,0)</Text><Text x={l-.4*r} y={2*r} anchor="end">t</Text></>;
  }}</Svg></>;
  if(id==='P57')return <><Plot label="Every initial sine has unit supremum" lines={[1,4,8].map((n,i)=>curve(`n=${n}`,x=>Math.sin(n*Math.PI*x),0,1,['gold','blue','rose'][i]))} range={[-1.1,1.1]}/><p>Sine modes have integer indices n=1, 2, …: the cyan dots below. The amber curve joins them as a continuous envelope; a value such as n=6.5 is not a mode.</p><Plot label="Fixed positive time attenuates integer modes; continuous analytic envelope" lines={[curve('Analytic envelope ln attenuation=−n²π²T, T=.03',n=>-n*n*Math.PI**2*.03,1,12)]} dots={Array.from({length:12},(_,i)=>{const n=i+1;return [n,-n*n*Math.PI**2*.03];})} domain={[1,12]} xLabel="Index n; cyan integer modes, amber continuous envelope" yLabel="Natural log of later / initial amplitude"/></>;
  if(id==='P59')return <><Plot label="Depth changes the amplitude and phase of a periodic surface signal" lines={[...[0,Math.PI/2,Math.PI].map((phase,i)=>curve(`Surface phase ${f(phase)}rad`,z=>periodicDepth(z,phase).value,0,4,['gold','blue','rose'][i])),curve('Positive amplitude envelope e⁻z',z=>Math.exp(-z),0,4,'violet')]} domain={[0,4]} range={[-1.1,1.1]} xLabel="Normalized depth z=x/δ" yLabel="u / surface amplitude"/><Table label="Physical depth held fixed while frequency changes" headers={['Change','δ','Phase lag x/δ','Time lag x/(δω)']} rows={[[ 'ω→4ω','δ/2','×2','÷2']]}/></>;
  if(id==='P60')return <Plot label="A periodic regime leaves a separate initial mismatch to evolve" lines={[curve('Periodic profile at phase0',x=>periodicDepth(x,0).value,0,4),curve('Example given initial field0',()=>0,0,4,'blue'),curve('Required startup transient at t=0',x=>-periodicDepth(x,0).value,0,4,'rose')]} domain={[0,4]} range={[-1.1,1.1]} xLabel="Depth x/δ" yLabel="Normalized temperature"/>;
  if(id==='P61'){const s=forcedRod();return <><Rod label="Physical forced rod with zero endpoint departures" points={[0,.25,.5,.75,1]} values={[0,.25,.5,.75,1].map(x=>x===0||x===1?0:x*(1-x)+.2*Math.sin(Math.PI*x))} source="s=1 W/m³"/><Table label="Declared physical teaching constants" headers={['Quantity','Value']} rows={[[ 'Capacity C',2],['Conductivity k',.5],['Length L (m)',1],['Initial excess A (K)',.2],['Tolerance ε (K)',.05]]}/></>;}
  if(id==='P62')return <Panels><Plot label="The source creates a steady parabola" lines={[curve('L=1 steady',x=>x*(1-x)),curve('L=2 steady',x=>x*(2-x),0,2,'blue')]} domain={[0,2]} range={[-.1,1.1]} xLabel="Position x (m)" yLabel="Steady departure (K)"/><Plot label="Length also changes transient decay" lines={[curve('L=1; A=.2',t=>.2*Math.exp(-(Math.PI**2)*t/4),0,3),curve('L=2; A=.2',t=>.2*Math.exp(-(Math.PI**2)*t/16),0,3,'blue')]} domain={[0,3]} range={[-.01,.22]} xLabel="Time t (s)" yLabel="Uniform excess (K)"/></Panels>;
  if(id==='P64'){const s=forcedRod();return <><SignedBars label="At t=0, L=1: source minus both outward fluxes" maximum={2} rows={[{label:'Source',value:s.totalSource},{label:'Left outward (subtract)',value:-s.eachOutflow},{label:'Right outward (subtract)',value:-s.eachOutflow},{label:'Stored-heat rate',value:s.accumulation}]}/><Plot label="The exact uniform excess meets the requested tolerance" lines={[curve('A e⁻rt',t=>.2*Math.exp(-(Math.PI**2)*t/4),0,2),curve('Tolerance .05K',()=>.05,0,2,'blue')]} domain={[0,2]} range={[-.01,.22]} point={[s.settlingTime,.05]} xLabel="Time t (s)" yLabel="Whole-field excess (K)"/></>;}
  if(id==='P65'){const s=forcedRod();return <><Panels><Rod label="Actual rod geometry, data and source" points={[0,1]} selected={-1} source="C=2; k=.5; s=1"/><Plot label="The resulting field decomposes into steady and transient" lines={[curve('Total at t=0',x=>x*(1-x)+.2*Math.sin(Math.PI*x)),curve('Steady',x=>x*(1-x),0,1,'blue'),curve('Excess',x=>.2*Math.sin(Math.PI*x),0,1,'rose')]} range={[-.03,.5]}/></Panels><Table label="The model's actual checks lead to the decision" headers={['Check','Result']} rows={[[ 'Endpoints at every t','0'],['PDE residual','0 by the derived formulas'],['Initial field','Steady + .2 sin πx'],['Uniform excess criterion',`t≥${f(s.settlingTime)}s`]]}/></>;}
  if(id==='P66')return <Plot label="The same five samples permit different between-node fields" lines={[curve('Exact rod initial field',x=>x*(1-x)+.2*Math.sin(Math.PI*x)),curve('Same nodes, plus .05sin(4πx)',x=>x*(1-x)+.2*Math.sin(Math.PI*x)+.05*Math.sin(4*Math.PI*x),0,1,'blue')]} range={[-.03,.5]} dots={[0,.25,.5,.75,1].map(x=>[x,x*(1-x)+.2*Math.sin(Math.PI*x)])} yLabel="Temperature departure (K)"/>;
  throw new Error(`Missing shock/application mechanism ${id}`);
}

export function PdeReadingFigure({ id }) {
  if(live[id]) return <PdeReadingLab id={id} kind={live[id]}/>;
  const n=Number(id.slice(1));
  if(!Number.isInteger(n)||n<1||n>66)throw new Error(`Unknown PDE reading mechanism ${id}`);
  return <Inline id={id} label={`PDE mechanism ${id}`}>{n<=29?<FirstStages id={id}/>:n<=40?<HeatAndWaves id={id}/>:n<=50?<SteadyAndWeak id={id}/>:<ShockAndApplications id={id}/>}</Inline>;
}
