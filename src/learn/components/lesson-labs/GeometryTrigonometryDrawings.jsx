import { useId } from 'react';
import { arcState, bearingState, circleComponents, dissectionState, formatGeometry as f, frameState, originDisplacementState, similarityState, ssaState, twoLinkState } from '../../data/geometry-trigonometry-models.js';
import './lesson-flow.css';
import './geometry-trigonometry-labs.css';

// Readouts print a true minus sign rather than a hyphen.
export const signed = v => f(v).replace(/^-/, '−');
export const pointText = p => `(${p.map(signed).join(', ')})`;
export function GeoFigure({children, caption, controls, live=false}) {
  return <figure className={`geometry-flow ${live?'geometry-live':''}`}>{children}{controls}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
export function Scene({label, children, width=340, height=340}) {
  const id=useId().replaceAll(':','');
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="geo-scene"><title>{label}</title><defs><marker id={`geo-arrow-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>{typeof children==='function'?children(`url(#geo-arrow-${id})`):children}</svg>;
}
export function Label({x,y,children,anchor='middle',rotate=0}) { return <text x={x} y={y} textAnchor={anchor} transform={rotate?`rotate(${rotate} ${x} ${y})`:undefined} className="geo-label">{children}</text>; }
export function Plane({label,extent=[-1,7,-1,7],children,unit='m',ticks=true,axes=true,axisNames=true,yTickRight=false,width=340}) {
  const [xmin,xmax,ymin,ymax]=extent, scale=Math.min((width-98)/(xmax-xmin),242/(ymax-ymin));
  const cx=width/2,cy=162,X=x=>cx+(x-(xmin+xmax)/2)*scale,Y=y=>cy-(y-(ymin+ymax)/2)*scale;
  const map={X,Y,scale}, labelledTick=Math.max(1,Math.ceil(30/scale));
  return <Scene label={label} width={width}>{arrow=><>
    {Array.from({length:Math.floor(xmax)-Math.ceil(xmin)+1},(_,i)=>Math.ceil(xmin)+i).map(x=><line key={`x${x}`} x1={X(x)} x2={X(x)} y1={Y(ymin)} y2={Y(ymax)} className="geo-grid"/>)}
    {Array.from({length:Math.floor(ymax)-Math.ceil(ymin)+1},(_,i)=>Math.ceil(ymin)+i).map(y=><line key={`y${y}`} x1={X(xmin)} x2={X(xmax)} y1={Y(y)} y2={Y(y)} className="geo-grid"/>)}
    {axes && <><line x1={X(xmin)} x2={X(xmax)} y1={Y(0)} y2={Y(0)} className="geo-axis" markerEnd={arrow}/><line x1={X(0)} x2={X(0)} y1={Y(ymin)} y2={Y(ymax)} className="geo-axis" markerEnd={arrow}/>
    {axisNames&&<><Label x={width-34} y={Y(0)-12}>x</Label><Label x={X(0)-13} y={30}>y</Label></>}</>}
    {axes && ticks && <><Label x={X(0)-15} y={Y(0)+22}>0</Label><Label x={X(labelledTick)} y={Y(0)+22}>{labelledTick}</Label><Label x={yTickRight?X(0)+18:X(0)-22} y={Y(labelledTick)+6}>{labelledTick}</Label></>}
    {children({...map,arrow})}<Label x={width/2} y={328}>One grid step = 1 {unit}</Label>
  </>}</Scene>;
}
export function Dot({map,p,name,tone='gold',dx=14,dy=-14,leader=false}) {const x=map.X(p[0]),y=map.Y(p[1]);return <>{leader&&name&&<line x1={x} y1={y} x2={x+dx} y2={y+dy-8} className="geo-axis"/>}<circle cx={x} cy={y} r="5" className={`geo-dot ${tone}`}/>{name && <Label x={x+dx} y={y+dy}>{name}</Label>}</>;}
export function Segment({map,a,b,tone='gold',arrow=false,dash=false}) {const x1=map.X(a[0]),y1=map.Y(a[1]),x2=map.X(b[0]),y2=map.Y(b[1]),dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy),trim=arrow&&length>0?Math.min(10,length/3):0;return <line x1={x1} y1={y1} x2={length>0?x2-trim*dx/length:x2} y2={length>0?y2-trim*dy/length:y2} className={`geo-line ${tone} ${dash?'geo-dash':''}`} markerEnd={arrow&&length>0?map.arrow:undefined}/>;}
export function Polygon({map,points,tone='gold'}) {return <polygon points={points.map(p=>`${map.X(p[0])},${map.Y(p[1])}`).join(' ')} className={`geo-area ${tone}`}/>;}
export function Angle({map,origin,start,end,radius=.7,tone='gold',directed=false,dash=false}) {
  const count=Math.max(8,Math.ceil(Math.abs(end-start)/.08));
  const pts=Array.from({length:count+1},(_,i)=>{const t=start+(end-start)*i/count;return[origin[0]+radius*Math.cos(t),origin[1]+radius*Math.sin(t)]});
  return <polyline points={pts.map(p=>`${map.X(p[0])},${map.Y(p[1])}`).join(' ')} className={`geo-line ${tone} ${dash?'geo-dash':''}`} markerEnd={directed?map.arrow:undefined}/>;
}
export function RightAngle({map,p,dx=.3,dy=.3}) {return <polyline points={[[p[0]+dx,p[1]],[p[0]+dx,p[1]+dy],[p[0],p[1]+dy]].map(q=>`${map.X(q[0])},${map.Y(q[1])}`).join(' ')} className="geo-axis"/>;}
export function CoordinatesDrawing({midpoint=false,slope=false,reverse=false}) {
  return <Plane label="Points P and Q, signed coordinate projections and their connecting segment">{m=><>
    <Segment map={m} a={[1,2]} b={[4,2]} dash tone="neutral"/><Segment map={m} a={[4,2]} b={[4,6]} dash tone="neutral"/>
    <Segment map={m} a={reverse?[4,6]:[1,2]} b={reverse?[1,2]:[4,6]} arrow/>
    <Dot map={m} p={[1,2]} name="P"/><Dot map={m} p={[4,6]} name="Q" tone="blue" dx={midpoint?32:14} dy={midpoint?14:-14} leader={midpoint}/>
    {midpoint && <><Dot map={m} p={[2.5,4]} name="M" tone="rose"/><Segment map={m} a={[-.125,.5]} b={[1,2]} dash tone="neutral"/><Segment map={m} a={[4,6]} b={[4.75,7]} dash tone="neutral"/></>}
    {slope && <><Segment map={m} a={[6,-.5]} b={[6,7]} tone="blue"/><Label x={m.X(6)-8} y={m.Y(1)+7} anchor="end">vertical</Label></>}
  </>}</Plane>;
}
export function SectorDrawing({radius=2,degrees=60,chord=true,labelled=false}) {
  const state=arcState(radius,degrees),r=state.radius,t=state.radians,p=[r*Math.cos(t),r*Math.sin(t)];
  return <Plane label="Circle with actual radius, directed sweep, curved arc and straight chord" extent={[-3.5,3.5,-3.5,3.5]} ticks={false}>{m=><>
    <circle cx={m.X(0)} cy={m.Y(0)} r={r*m.scale} className="geo-axis"/>
    <Polygon map={m} points={[[0,0],...[...Array(61)].map((_,i)=>[r*Math.cos(t*i/60),r*Math.sin(t*i/60)])]}/>
    <Segment map={m} a={[0,0]} b={[r,0]}/><Segment map={m} a={[0,0]} b={p}/><Angle map={m} origin={[0,0]} start={0} end={t} radius={r} directed/>
    {chord && <Segment map={m} a={[r,0]} b={p} tone="blue" dash/>}<Dot map={m} p={p} name="B" tone="blue" dx={20*Math.cos(t)} dy={-20*Math.sin(t)+7}/><Dot map={m} p={[r,0]} name="A" dx={16} dy={labelled?-6:t>Math.PI?-10:24}/>
    {labelled && (()=>{const cx=(r+p[0])/2,cy=p[1]/2;return <>
      <Label x={m.X(r*1.18*Math.cos(t/2))+6} y={m.Y(r*1.18*Math.sin(t/2))} anchor="start">arc s</Label>
      <line x1={m.X(r*.45*Math.cos(t/2))} y1={m.Y(r*.45*Math.sin(t/2))} x2={m.X(-.35)} y2={m.Y(1.15)} className="geo-axis"/><Label x={m.X(-.42)} y={m.Y(1.15)+7} anchor="end">sector</Label>
      <line x1={m.X(cx)} y1={m.Y(cy)} x2={m.X(r+.5)} y2={m.Y(-.75)} className="geo-axis"/><Label x={m.X(r+.55)} y={m.Y(-.75)+16} anchor="start">chord</Label>
      <Label x={m.X(r/2)} y={m.Y(0)+24}>r = {f(r)} m</Label></>;})()}
  </>}</Plane>;
}
export function SimilarityDrawing({shape='3-4-5',scale=2}) {
  const s=similarityState(shape,scale),pixels=Math.min(180/(3*s.adjacent),200/(3*s.opposite)),baseY=76+3*s.opposite*pixels;
  const X=x=>54+x*pixels,Y=y=>baseY-y*pixels;
  return <div className="geo-comparison">{[1,scale].map((k,i)=><div key={i}><Scene label={`${i?'Scaled':'Original'} right triangle; corresponding side roles use one fixed common unit scale`} height={baseY+108}>{arrow=>{const m={X,Y,scale:pixels,arrow},a=k*s.adjacent,b=k*s.opposite,h=k*s.hypotenuse;return <>
    {Array.from({length:3*s.adjacent+1},(_,j)=>j).map(x=><line key={`x${x}`} x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(3*s.opposite)} className="geo-grid"/>)}
    {Array.from({length:3*s.opposite+1},(_,j)=>j).map(y=><line key={`y${y}`} x1={X(0)} x2={X(3*s.adjacent)} y1={Y(y)} y2={Y(y)} className="geo-grid"/>)}
    <Polygon map={m} points={[[0,0],[a,0],[a,b]]} tone={i?'blue':'gold'}/><RightAngle map={m} p={[a,0]} dx={-.25*k} dy={.25*k}/><Angle map={m} origin={[0,0]} start={0} end={s.angle} radius={.7*k}/><Label x={X(1.45*k)} y={Y(.32*k)+4}>θ</Label>
    <Label x={X((h*pixels<70?1.08:.5)*a)-9*b/h} y={Y((h*pixels<70?1.08:.5)*b)-9*a/h} anchor="start" rotate={-Math.atan2(b,a)*180/Math.PI}>hypotenuse {f(h)}</Label>
    <line x1={X(a/2)} y1={Y(0)} x2={X(a/2)} y2={baseY+12} className="geo-axis"/><Label x={X(a/2)} y={baseY+35}>adjacent {f(a)}</Label>
    {X(a)+124<336?<><line x1={X(a)} y1={Y(b/2)} x2={X(a)+10} y2={Y(b/2)} className="geo-axis"/><Label x={X(a)+14} y={Y(b/2)+7} anchor="start">opposite {f(b)}</Label></>:<><line x1={X(a)} y1={Y(b/2)} x2={X(a)+10} y2={Y(b/2)} className="geo-axis"/><Label x={X(a)+14} y={Y(b/2)-6} anchor="start">opposite</Label><Label x={X(a)+14} y={Y(b/2)+22} anchor="start">{f(b)}</Label></>}
    <Label x="170" y={baseY+67}>Shaded area {f(k*k*s.originalArea)} units²</Label><Label x="170" y={baseY+99}>One grid step = 1 unit</Label>
  </>;}}</Scene><p>{i?'Scaled':'Original'} triangle. Corresponding lengths use the same fixed scale for all k=0.5…3; its shaded area belongs to this triangle.</p></div>)}</div>;
}
export function CircleDrawing({degrees=45}) {
  const s=circleComponents(degrees),p=[s.cosine,s.sine];
  return <><Plane label="Signed unit-circle endpoint and its two perpendicular components" extent={[-1.4,1.4,-1.4,1.4]} unit="unit">{m=><><circle cx={m.X(0)} cy={m.Y(0)} r={m.scale} className="geo-axis"/><Segment map={m} a={[0,0]} b={p} arrow/><Segment map={m} a={[0,0]} b={[p[0],0]} tone="blue"/><Segment map={m} a={[p[0],0]} b={p} tone="rose" dash/><Dot map={m} p={p} name="P" dx={p[0]>0?12:-12} dy={p[1]>0?-18:25}/></>}</Plane><TrigTrace degrees={degrees}/></>;
}
export function TrigTrace({degrees=45,inverse=false,solutions=false}) {
  const xmin=inverse?-180:-360,xmax=inverse?180:360,X=t=>40+(t-xmin)/(xmax-xmin)*264,Y=v=>120-v*70;
  return <Scene label={solutions?'Sine trace and both half-height crossings in each displayed period':inverse?'Principal inverse branch restrictions on actual sine and cosine traces':'Cosine and sine traces with the same angle marker'} height={268}>{arrow=><>
    <Label x="170" y="28">Value (dimensionless)</Label><line x1="40" x2="40" y1="40" y2="200" className="geo-axis"/>{[-1,0,1].map(v=><g key={v}><line x1="36" x2="44" y1={Y(v)} y2={Y(v)} className="geo-axis"/><Label x="22" y={Y(v)+5}>{signed(v)}</Label></g>)}
    <line x1="40" x2="310" y1="120" y2="120" className="geo-axis" markerEnd={arrow}/><line x1={X(0)} x2={X(0)} y1="40" y2="200" className="geo-axis"/>
    {(solutions?['sin']:['cos','sin']).map(name=><polyline key={name} points={Array.from({length:181},(_,i)=>{const d=xmin+(xmax-xmin)*i/180;return`${X(d)},${Y(Math[name](d*Math.PI/180))}`}).join(' ')} className={`geo-line ${name==='sin'?'rose':'blue'}`}/>)}
    {!inverse&&!solutions && <><line x1={X(degrees)} x2={X(degrees)} y1="35" y2="205" className="geo-axis geo-dash"/><circle cx={X(degrees)} cy={Y(Math.cos(degrees*Math.PI/180))} r="5" className="geo-dot blue"/><circle cx={X(degrees)} cy={Y(Math.sin(degrees*Math.PI/180))} r="5" className="geo-dot rose"/></>}
    {solutions&&<><line x1="40" x2="304" y1={Y(.5)} y2={Y(.5)} className="geo-axis geo-dash"/>{[-330,-210,30,150].map(d=><circle key={d} cx={X(d)} cy={Y(.5)} r="5" className="geo-dot gold"/>)}<line x1="36" x2="44" y1={Y(.5)} y2={Y(.5)} className="geo-axis"/><Label x="20" y={Y(.5)+5}>1/2</Label></>}
    <Label x={40} y="224">{signed(xmin)}°</Label><Label x={X(0)} y="224">0°</Label><Label x="304" y="224">{xmax}°</Label><Label x="170" y="258">Angle θ, degrees</Label>
  </>}</Scene>;
}
export function BearingDrawing({x=-3,y=4}) {
  const s=bearingState(x,y);return <Plane label="Signed point bearing, with correct quadrant and naive quotient comparison" extent={[-7,7,-7,7]} yTickRight={x<0&&y>0}>{m=><>
    <Segment map={m} a={[0,0]} b={[x,y]} arrow/><Segment map={m} a={[0,0]} b={[x,0]} tone="blue" dash/><Segment map={m} a={[x,0]} b={[x,y]} tone="blue" dash/>
    {s.naive!==null&&s.radius>0 && <Segment map={m} a={[0,0]} b={[s.radius*Math.cos(s.naive),s.radius*Math.sin(s.naive)]} tone="rose" arrow dash/>}
    <Dot map={m} p={[x,y]} name={s.radius?'P':'P = O'} dx={x>4?-22:18}/>
  </>}</Plane>;
}
export function SsaDrawing({a=7,radiusLabel=true}) {
  const s=ssaState(a);return <Plane label="Fixed thirty-degree side, opposite-side circle and positive-x ray intersections" extent={[-5,25,-10,20]} unit="unit" ticks={false}>{m=><>
    <circle cx={m.X(s.C[0])} cy={m.Y(s.C[1])} r={a*m.scale} className="geo-line blue"/>{radiusLabel&&<><Segment map={m} a={s.C} b={[s.C[0]-a*Math.SQRT1_2,s.C[1]+a*Math.SQRT1_2]} tone="blue" dash/><Label x={m.X(s.C[0]-a*Math.SQRT1_2)-6} y={m.Y(s.C[1]+a*Math.SQRT1_2)-4} anchor="end">a = {a}</Label></>}<Segment map={m} a={[0,0]} b={[21,0]} tone="neutral" arrow/>
    <Segment map={m} a={s.C} b={[s.C[0],0]} tone="neutral" dash/><Label x={m.X(s.C[0])+8} y={m.Y(3.2)} anchor="start">5</Label>
    <Segment map={m} a={[0,0]} b={s.C}/><Angle map={m} origin={[0,0]} start={0} end={Math.PI/6} radius={4}/><Dot map={m} p={[0,0]} name="A" dx={-28} dy={48} leader/><Dot map={m} p={s.C} name="C"/>
    {s.candidates.map((p,i)=><g key={i}><Polygon map={m} points={[[0,0],[p.c,0],s.C]} tone={i?'rose':'gold'}/><Dot map={m} p={[p.c,0]} name={`B${i+1}`} tone={i?'rose':'gold'} dx={0} dy={76} leader/></g>)}
    {s.collapsed.length>0 && <circle cx={m.X(0)} cy={m.Y(0)} r="9" className="geo-axis"/>}
  </>}</Plane>;
}
// Clip a segment to a rectangle [xmin,xmax,ymin,ymax] (Liang–Barsky); null when it misses.
function clipSegment(a,b,[x0,x1,y0,y1]) {
  let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];
  for (const [p,q] of [[-dx,a[0]-x0],[dx,x1-a[0]],[-dy,a[1]-y0],[dy,y1-a[1]]]) {
    if (p===0) { if (q<0) return null; continue; }
    const r=q/p;
    if (p<0) { if (r>t1) return null; if (r>t0) t0=r; } else { if (r<t0) return null; if (r<t1) t1=r; }
  }
  return [[a[0]+t0*dx,a[1]+t0*dy],[a[0]+t1*dx,a[1]+t1*dy]];
}
const coordinateText=(name,v)=>{const r=Math.round(v*100)/100,exact=Math.abs(v-r)<1e-9,t=(Math.abs(r)<.005?0:r).toFixed(exact&&Number.isInteger(r)?0:2).replace('-','−');return `${name} ${exact?'=':'≈'} ${t}`;};
export function FrameDrawing({state=frameState(4,2,1,-1,30,'passive'),extent=[-7,7,-7,7]}) {
  const s=state,O=s.origin,c=s.cosine,sn=s.sine,e1=[c,sn],e2=[-sn,c],[u,v]=s.local,P=s.point;
  const box2=e=>[e[0]+.25,e[1]-.25,e[2]+.25,e[3]-.25],along=(d,t)=>[O[0]+d[0]*t,O[1]+d[1]*t];
  const passive=s.mode==='passive',target=passive?P:s.rotated,moved=!passive&&s.radius>0;
  const hasU=passive&&Math.abs(u)>1e-9,hasV=passive&&Math.abs(v)>1e-9,f1=along(e1,u),f2=along(e2,v);
  const start=Math.atan2(s.displacement[1],s.displacement[0]),end=start+s.degrees*Math.PI/180;
  return <Plane label={passive?'Fixed world point, rotated local axes and the perpendicular projections that give its local coordinates':'Active point rotation around its fixed pivot'} extent={extent} ticks={false} axisNames={false}>{m=>{
    const sx=p=>m.X(p[0]),sy=p=>m.Y(p[1]),seg=(a,b)=>[sx(a),sy(a),sx(b),sy(b)];
    const axes=passive?[[e1,'x′'],[e2,'y′']].map(([dir,name])=>{const g=clipSegment(along(dir,-30),along(dir,30),box2(extent));return g&&{dir,name,seg:g};}).filter(Boolean):[];
    // Every label box must miss these lines (screen units): the local axes, the O→P arrow, the dotted perpendiculars,
    // and in the active view the O→P′ arrow and its arc. The world axes are avoided too whenever any candidate allows it.
    const hard=[...axes.map(a=>seg(a.seg[0],a.seg[1])),...(s.radius>0?[seg(O,P)]:[]),...(hasU&&hasV?[seg(P,f1),seg(P,f2)]:[]),...(moved?[seg(O,target)]:[])];
    if(moved){const n=Math.max(8,Math.ceil(Math.abs(end-start)/.08));for(let i=0;i<n;i++){const t0=start+(end-start)*i/n,t1=start+(end-start)*(i+1)/n;hard.push(seg([O[0]+s.radius*Math.cos(t0),O[1]+s.radius*Math.sin(t0)],[O[0]+s.radius*Math.cos(t1),O[1]+s.radius*Math.sin(t1)]));}}
    const soft=[[m.X(extent[0]),m.Y(0),m.X(extent[1]),m.Y(0)],[m.X(0),m.Y(extent[2]),m.X(0),m.Y(extent[3])]];
    const dots=[O,...(s.radius>0?[P]:[]),...(hasU?[f1]:[]),...(hasV?[f2]:[]),...(moved?[target]:[])].map(p=>[sx(p)-7,sy(p)-7,sx(p)+7,sy(p)+7]);
    // Label boxes [left, top, right, bottom], sized for the largest label font (22 units at 200% text).
    const fs=22,glyph=ch=>/[0-9]/.test(ch)?.56:ch===' '?.28:ch==='.'?.27:ch==='′'?.26:.68;
    const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],crosses=(b,list)=>{const r=[b[0]-3,b[2]+3,b[1]-3,b[3]+3];return list.some(l=>clipSegment([l[0],l[1]],[l[2],l[3]],r));};
    const note='One grid step = 1 m',taken=[[170-[...note].reduce((a,ch)=>a+glyph(ch),0)*fs/2-2,328-1.1*fs,170+[...note].reduce((a,ch)=>a+glyph(ch),0)*fs/2+2,328+.3*fs]];
    // put tries the candidate centres [cost, x, y] in cost order: first those up to strictCost, which must also clear the world axes,
    // then all of them clear of the drawn lines only (the label halo covers a thin world axis); null when nothing fits.
    const put=(text,centres,strictCost=Infinity,accept=()=>true)=>{const w=[...text].reduce((a,ch)=>a+glyph(ch),0)*fs+4,h=1.4*fs,list=centres(w/2,h/2).sort((x,y)=>x[0]-y[0]);
      for(const strict of [true,false])for(const [cost,cx,cy] of list){if(strict&&cost>strictCost)continue;const b=[cx-w/2,cy-h/2,cx+w/2,cy+h/2];
        if(b[0]<2||b[2]>338||b[1]<2||b[3]>318||crosses(b,hard)||(strict&&crosses(b,soft))||dots.some(d=>hit(d,b))||taken.some(k=>hit(k,b))||!accept(b))continue;
        taken.push(b);return [cx,cy+.4*fs];}
      return null;};
    // Centres around a point, nearest the preferred screen direction first, each pushed out until the box clears the point.
    const ring=(p,pref)=>(hw,hh)=>{const a0=Math.atan2(pref[1],pref[0]),list=[];for(let k=0;k<16;k++)for(const [j,extra] of [0,8,18,30,46].entries()){const a=a0+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/8,ux=Math.cos(a),uy=Math.sin(a),r=10+hw*Math.abs(ux)+hh*Math.abs(uy)+extra;list.push([Math.ceil(k/2)*1.3+j,p[0]+ux*r,p[1]+uy*r]);}return list;};
    // Centres beside a segment a→b on the given screen side, nearest the chosen point first (t0 in units along a→b).
    const beside=(a,b,side,t0,reach=0)=>(hw,hh)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return [];const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],base=6+hw*Math.abs(side[0])+hh*Math.abs(side[1]),list=[];
      for(let t=0;t<=L+reach;t+=5)for(const extra of [0,8,18,30,46])list.push([Math.abs(t-t0)+extra*1.5,a[0]+d[0]*t+side[0]*(base+extra),a[1]+d[1]*t+side[1]*(base+extra)]);return list;};
    const any=(text,centres,p,strictCost=4)=>put(text,centres,strictCost)||put(text,ring(p,[1,-1]),strictCost);
    const labels=[];
    const xt=[m.X(extent[1]),m.Y(0)],yt=[m.X(0),m.Y(extent[3])];
    labels.push(['x',any('x',ring(xt,[1,-1.6]),xt)],['y',any('y',ring(yt,[-1.6,-1]),yt)]);
    const pn=s.radius||1;
    if(s.radius>0)labels.push(['P',any('P',ring([sx(P),sy(P)],[s.displacement[0]/pn,-s.displacement[1]/pn]),[sx(P),sy(P)])]);
    if(moved){const r=[target[0]-O[0],target[1]-O[1]];labels.push(['P′',any('P′',ring([sx(target),sy(target)],[r[0],-r[1]]),[sx(target),sy(target)])]);}
    // u and v sit beside their own solid segment O→foot, centred on its midpoint, on the side away from P (so away from the arrow
    // and the perpendiculars) and far enough out to clear the axis. They slide along the segment (or up to 30 units past the foot)
    // when that spot is taken, and only then try the side toward P, where the box must still miss every line.
    const near=(a,b,n)=>(hw,hh)=>{const mid=Math.hypot(b[0]-a[0],b[1]-a[1])/2;return [...beside(a,b,n,mid,30)(hw,hh),...beside(a,b,[-n[0],-n[1]],mid,30)(hw,hh).map(c=>[c[0]+500,c[1],c[2]])];};
    // Association: a u or v box (sized for 22-unit text, so the real box at 20 units sits a few units further out) must lie within
    // 22 units of its own solid segment and at least 6 units nearer to it than to the
    // other local axis or the O→P arrow (the dotted perpendicular meets the segment at the foot, so it only needs to be no nearer).
    const segBox=(l,b)=>{if(clipSegment([l[0],l[1]],[l[2],l[3]],[b[0],b[2],b[1],b[3]]))return 0;const pr=(x,y)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-y,0,y-b[3]));
      const ps=(x,y)=>{const dx=l[2]-l[0],dy=l[3]-l[1],q=Math.max(0,Math.min(1,((x-l[0])*dx+(y-l[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-l[0]-q*dx,y-l[1]-q*dy);};
      return Math.min(pr(l[0],l[1]),pr(l[2],l[3]),ps(b[0],b[1]),ps(b[2],b[1]),ps(b[0],b[3]),ps(b[2],b[3]));};
    const axisLine=i=>{const a=axes.find(x=>x.name===(i?'y′':'x′'));return a?seg(a.seg[0],a.seg[1]):null;};
    const owns=(own,other,perp)=>b=>{const d=segBox(own,b);if(d>22)return false;const rivals=[other,...(s.radius>0?[seg(O,P)]:[])].filter(Boolean);
      return rivals.every(l=>d+6<=segBox(l,b))&&(!perp||d<=segBox(perp,b)+4);};
    // When no such spot exists (a segment too short for its label, or a narrow wedge between the axes), the label moves further out
    // on the side away from P and a thin leader joins it to its own segment. The leader must cross no drawn line, label or dot, and
    // the nearest clear spot wins. Leaders that run along a world axis read as a coloured axis piece, so passes go from strict to loose:
    // 1. start at the segment's midpoint, 1/3 or 2/3, with at most 16 units of leader within 8 units of a world axis (what a
    //    square crossing costs), so no leader runs along or close beside an axis;
    // 2. more start points (1/10 to 9/10), with the same limit, then with 20 units (a leader crossing an axis at a slant);
    // 3. only for |coordinate| > 1.225 m: any of those starts, with less than half the leader within 8 units of an axis.
    // A label that passes none is dropped (the readout still gives the value).
    const meets=(p,q,l)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),A=[l[0],l[1]],B=[l[2],l[3]];return d(p,q,A)*d(p,q,B)<=0&&d(A,B,p)*d(A,B,q)<=0;};
    const wx=m.X(0),wy=m.Y(0),nearAxis=(u,v)=>{const L=Math.hypot(v[0]-u[0],v[1]-u[1]),n=Math.max(1,Math.ceil(L));let k=0;for(let i=0;i<n;i++){const t=(i+.5)/n,px=u[0]+(v[0]-u[0])*t,py=u[1]+(v[1]-u[1])*t;if(Math.abs(px-wx)<8||Math.abs(py-wy)<8)k++;}return k*L/n;};
    const withLeader=(text,a,b,n,value)=>{const w=[...text].reduce((x,ch)=>x+glyph(ch),0)*fs+4,h=1.4*fs,hw=w/2,hh=h/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return null;
      const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],M=[(a[0]+b[0])/2,(a[1]+b[1])/2],base=6+hw*Math.abs(n[0])+hh*Math.abs(n[1]),list=[];
      for(let t=-20;t<=L+60;t+=6)for(let ext=12;ext<=110;ext+=8){const cx=a[0]+d[0]*t+n[0]*(base+ext),cy=a[1]+d[1]*t+n[1]*(base+ext);list.push([Math.hypot(cx-M[0],cy-M[1]),cx,cy]);}
      list.sort((x,y)=>x[0]-y[0]);
      const at=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],few=[.5,1/3,2/3].map(at),many=[.5,1/3,2/3,.2,.8,.1,.9,.4,.6].map(at);
      const passes=[[few,()=>16],[many,()=>16],[many,()=>20],...(Math.abs(value)>1.225?[[many,len=>len/2]]:[])];
      for(const [starts,limit] of passes)for(const [,cx,cy] of list){const bx=[cx-hw,cy-hh,cx+hw,cy+hh];if(bx[0]<2||bx[2]>338||bx[1]<2||bx[3]>318||crosses(bx,hard)||dots.some(k=>hit(k,bx))||taken.some(k=>hit(k,bx)))continue;
        for(const S of starts){
          // The text is anchored on the side facing the start, and the leader runs to the smallest box the text can have
          // (20-unit text), less 2 units; at 22 units the text simply reaches a little over the leader's end, under its halo.
          const anchor=S[0]<=bx[0]?'start':S[0]>=bx[2]?'end':'middle',x=anchor==='start'?bx[0]+2:anchor==='end'?bx[2]-2:cx,y=cy+.4*fs,rw=(w-4)*20/22;
          const rb=anchor==='start'?[x,y-20.5,x+rw,y+5.5]:anchor==='end'?[x-rw,y-20.5,x,y+5.5]:[x-rw/2,y-20.5,x+rw/2,y+5.5];
          const q=[Math.max(rb[0],Math.min(rb[2],S[0])),Math.max(rb[1],Math.min(rb[3],S[1]))],len=Math.hypot(q[0]-S[0],q[1]-S[1]);if(len<10)continue;
          const ux=(q[0]-S[0])/len,uy=(q[1]-S[1])/len,p0=[S[0]+ux*3,S[1]+uy*3],p1=[q[0]-ux*2,q[1]-uy*2];
          if(nearAxis(S,p1)>limit(len))continue;
          if(hard.some(l=>meets(p0,p1,l))||taken.some(k=>clipSegment(p0,p1,[k[0],k[2],k[1],k[3]]))||dots.some(k=>clipSegment(p0,p1,[k[0],k[2],k[1],k[3]])))continue;
          taken.push(bx);return {at:[x,y],anchor,leader:[S,p1]};}}
      return null;};
    const placeUV=(t,a,b,n,other,perp,value)=>{const at=put(t,near(a,b,n),Infinity,owns([...a,...b],other,perp));return at?{at}:withLeader(t,a,b,n,value);};
    const uvs=[];
    if(hasU){const sg=Math.sign(v||1),n=[-sg*e2[0],sg*e2[1]],a=[sx(O),sy(O)],b=[sx(f1),sy(f1)],t=coordinateText('u',u);uvs.push([t,placeUV(t,a,b,n,axisLine(1),hasV?seg(P,f1):null,u)]);}
    if(hasV){const sg=Math.sign(u||1),n=[-sg*e1[0],sg*e1[1]],a=[sx(O),sy(O)],b=[sx(f2),sy(f2)],t=coordinateText('v',v);uvs.push([t,placeUV(t,a,b,n,axisLine(0),hasU?seg(P,f2):null,v)]);}
    // Axis names sit near the positive end of each local axis, beyond its arrow or beside it.
    const names=axes.map(a=>{const e=[sx(a.seg[1]),sy(a.seg[1])],st=[sx(a.seg[0]),sy(a.seg[0])],d=[a.dir[0],-a.dir[1]];
      const at=any(a.name,(hw,hh)=>{const r=8+hw*Math.abs(d[0])+hh*Math.abs(d[1]);return [[0,e[0]+d[0]*r,e[1]+d[1]*r],...beside(e,st,[-d[1],d[0]],20)(hw,hh),...beside(e,st,[d[1],-d[0]],20)(hw,hh)];},e,60);return {...a,at:at||e};});
    // The pivot label goes opposite the displacement(s), clear of the arrows and of the local axes.
    const dd=[s.displacement[0]+(passive?0:s.rotated[0]-O[0]),s.displacement[1]+(passive?0:s.rotated[1]-O[1])];
    const away=passive&&s.radius>0?[-(Math.sign(u)*e1[0]+Math.sign(v)*e2[0]),(Math.sign(u)*e1[1]+Math.sign(v)*e2[1])]:Math.hypot(...dd)>0?[-dd[0],dd[1]]:[-1,1];
    labels.push(['O',any('O',ring([sx(O),sy(O)],away),[sx(O),sy(O)])]);
    if(s.radius===0)labels.push(['P = O',any('P = O',ring([sx(O),sy(O)],[1,-1]),[sx(O),sy(O)])]);
    const fallback=p=>p||[-100,-100];
    return <>
    {passive&&<>{names.map(a=><g key={a.name}><Segment map={m} a={a.seg[0]} b={a.seg[1]} tone="blue" dash arrow/></g>)}
      {hasU&&<Segment map={m} a={O} b={f1} tone="blue"/>}{hasV&&<Segment map={m} a={O} b={f2} tone="blue"/>}
      {hasU&&hasV&&<><line x1={sx(P)} y1={sy(P)} x2={sx(f1)} y2={sy(f1)} className="geo-axis geo-dot-line"/><line x1={sx(P)} y1={sy(P)} x2={sx(f2)} y2={sy(f2)} className="geo-axis geo-dot-line"/></>}
      {hasU&&<circle cx={sx(f1)} cy={sy(f1)} r="3.5" className="geo-dot blue"/>}{hasV&&<circle cx={sx(f2)} cy={sy(f2)} r="3.5" className="geo-dot blue"/>}
    </>}
    {s.radius>0&&<Segment map={m} a={O} b={P} tone={passive?'neutral':'gold'} arrow/>}
    {moved&&<><Segment map={m} a={O} b={target} tone="blue" arrow/><Angle map={m} origin={O} start={start} end={end} radius={s.radius} tone="blue"/><circle cx={sx(target)} cy={sy(target)} r="5" className="geo-dot blue"/></>}
    <Dot map={m} p={O} tone="neutral"/>{s.radius>0&&<Dot map={m} p={P}/>}
    {names.map(a=><Label key={a.name} x={a.at[0]} y={a.at[1]}>{a.name}</Label>)}
    {uvs.map(([t,r])=>r&&<g key={t}>{r.leader&&<line x1={r.leader[0][0]} y1={r.leader[0][1]} x2={r.leader[1][0]} y2={r.leader[1][1]} className="geo-leader blue"/>}<Label x={r.at[0]} y={r.at[1]} anchor={r.anchor||'middle'}>{t}</Label></g>)}
    {labels.map(([t,at])=>{const [x,y]=fallback(at);return <Label key={t} x={x} y={y}>{t}</Label>;})}
  </>;}}</Plane>;
}
// P's label offset: the first candidate whose box misses the O, x′ and y′ labels and every line of the origin drawing.
function originPLabel(m,O,ox,oy){
  const c=Math.sqrt(3)/2,pts=[[O,[ox+4*c,oy+2]],[O,[ox-2,oy+4*c]],[O,[1,2]],[O,[4,6]],[[1,2],[4,6]],[[-2,0],[1,4]]];
  const lines=pts.map(([a,b])=>[[m.X(a[0]),m.Y(a[1])],[m.X(b[0]),m.Y(b[1])]]),px=m.X(1),py=m.Y(2),lb=(x,y)=>[x-13,y-24,x+13,y+7],boxes=[lb(m.X(O[0])-16,m.Y(O[1])+22),lb(m.X(ox+4*c)+14,m.Y(oy+2)),lb(m.X(ox-2),m.Y(oy+4*c)-16)];
  const cands=[[-17,6],[18,8],[-18,-12],[20,26],[-22,28],[0,30],[-30,6],[26,8]];
  for(const [dx,dy] of cands){const b=[px+dx-10,py+dy-24,px+dx+10,py+dy+7],r=[b[0]-2,b[2]+2,b[1]-2,b[3]+2];
    const overO=boxes.some(ob=>b[0]<ob[2]&&ob[0]<b[2]&&b[1]<ob[3]&&ob[1]<b[3]),dot=b[0]<px+6&&px-6<b[2]&&b[1]<py+6&&py-6<b[3];
    if(!overO&&!dot&&!lines.some(([a,e])=>clipSegment(a,e,r)))return [dx,dy];}
  return cands[0];
}
export function OriginDrawing({ox=1,oy=-1}) {
  const s=originDisplacementState(ox,oy),c=Math.sqrt(3)/2,sin=.5;
  return <><p className="geo-compact-note">Local axes: 30° from world axes.</p><Plane label="Two world points, translated local origin, and the same free displacement drawn at two positions" extent={[-3,8,-3,8]} ticks={false}>{m=><>
    <Segment map={m} a={s.origin} b={[ox+4*c,oy+4*sin]} tone="neutral" arrow/><Segment map={m} a={s.origin} b={[ox-4*sin,oy+4*c]} tone="neutral" arrow/><Label x={m.X(ox+4*c)+14} y={m.Y(oy+4*sin)}>x′</Label><Label x={m.X(ox-4*sin)} y={m.Y(oy+4*c)-16}>y′</Label>
    <Segment map={m} a={s.origin} b={[1,2]} tone="gold" arrow/><Segment map={m} a={s.origin} b={[4,6]} tone="blue" arrow/>
    <Segment map={m} a={[1,2]} b={[4,6]} tone="rose" arrow/><Segment map={m} a={[-2,0]} b={[1,4]} tone="rose" arrow dash/>
    <Dot map={m} p={s.origin} name="O" tone="neutral" dx={-16} dy={22}/>{(()=>{const [dx,dy]=originPLabel(m,s.origin,ox,oy);return <Dot map={m} p={[1,2]} name="P" dx={dx} dy={dy}/>;})()}<Dot map={m} p={[4,6]} name="Q" tone="blue"/>
  </>}</Plane></>;
}
export function LinkDrawing({theta=30,phi=60,reach=true,extent=[-3.5,3.5,-3.5,3.5],named=false}) {
  const s=twoLinkState(theta,phi),t=theta*Math.PI/180,w=(theta+phi)*Math.PI/180;
  return <Plane label="Two joined rigid links with shoulder and relative elbow angles" extent={extent} ticks={false}>{m=>{
    const k=1/m.scale,thetaR=.65,phiR=.4,at=(o,a,r)=>[o[0]+r*Math.cos(a),o[1]+r*Math.sin(a)];
    const tl=at([0,0],t/2,thetaR+26*k),pl=Math.abs(phi)>=60?at(s.elbow,(t+w)/2,phiR+20*k):at(s.elbow,t-Math.sign(phi)*Math.PI/5,phiR+18*k),sg=Math.sign(phi||1);
    return <>
    {reach&&<><circle cx={m.X(0)} cy={m.Y(0)} r={3*m.scale} className="geo-axis geo-dash"/><circle cx={m.X(0)} cy={m.Y(0)} r={m.scale} className="geo-axis geo-dash"/></>}
    <Segment map={m} a={[0,0]} b={s.elbow} arrow/><Segment map={m} a={s.elbow} b={s.endpoint} tone="blue" arrow/>
    <Segment map={m} a={s.elbow} b={at(s.elbow,t,1)} tone="neutral" dash/>
    {theta!==0&&<Angle map={m} origin={[0,0]} start={0} end={t} radius={thetaR} directed/>}{phi!==0&&<Angle map={m} origin={s.elbow} start={t} end={w} radius={phiR} tone="blue" directed/>}
    {named?<><Label x={m.X(.93)} y={m.Y(.2)} anchor="start">θ = {theta}°</Label><Label x={m.X(s.elbow[0]+.12)} y={m.Y(s.elbow[1]+.75)} anchor="start">φ = {phi}°</Label>
      <Label x={m.X(.85)} y={m.Y(.76)} anchor="end">L₁ = 2</Label><Label x={m.X(s.elbow[0]-.13)} y={m.Y(1.5)+7} anchor="end">L₂ = 1</Label></>
      :<>{theta!==0&&<Label x={m.X(tl[0])} y={m.Y(tl[1])+7}>θ</Label>}{phi!==0&&<Label x={m.X(pl[0])} y={m.Y(pl[1])+7}>φ</Label>}</>}
    <Dot map={m} p={[0,0]} name="O" tone="neutral" dx={-16} dy={22}/><Dot map={m} p={s.elbow} name="E" dx={sg*Math.sin(t)*20} dy={sg*Math.cos(t)*20+7}/><Dot map={m} p={s.endpoint} name="P" tone="blue" dx={Math.cos(w)*20} dy={-Math.sin(w)*20+7}/>
  </>;}}</Plane>;
}
