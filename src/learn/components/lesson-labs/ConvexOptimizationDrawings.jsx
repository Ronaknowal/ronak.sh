import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import './convex-optimization-flow.css';

// Label scale k. A fitted drawing shrinks with the reading column; when its 15-unit labels
// would render below 12 CSS px, Scene enlarges every label by k (in viewBox units) and the
// label placement below reserves k-times larger boxes, so labels stay legible and apart.
const LabelScale = createContext(1);
export const useLabelScale = () => useContext(LabelScale);
// Renders children(k) at the enclosing Scene's label scale.
export function WithScale({children}){return children(useContext(LabelScale));}
const MIN_PX = 12.3, BASE = 15;
const scaleFor = (avail, rootPx, widthOf) => {
 if (!avail) return 1;
 for (let k = 1; k < 3; k += .05) { const W = widthOf(k), shown = Math.min(avail, W * rootPx / 16); if (BASE * k * shown / W >= MIN_PX) return Number(k.toFixed(2)); }
 return 3;
};
function useAvailableWidth() {
 const ref = useRef(null), [size, setSize] = useState([0, 16]);
 useLayoutEffect(() => {
  const el = ref.current; if (!el) return undefined;
  const read = () => setSize(prev => { const next = [el.clientWidth, parseFloat(getComputedStyle(document.documentElement).fontSize) || 16]; return prev[0] === next[0] && prev[1] === next[1] ? prev : next; });
  read();
  const observer = new ResizeObserver(read); observer.observe(el);
  return () => observer.disconnect();
 }, []);
 return [ref, size];
}

export const ink = ['#e5bb69', '#87c7e0', '#b7abd9', '#dc97ac'];
const minus = text => text.replace(/-/g, '−');
const SUP = {'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};
// Scientific notation as a×10ⁿ with true superscripts, never a raw "e-5".
const sci = value => { const [m, e] = value.toExponential(3).split('e'); return `${minus(String(Number(m)))}×10${String(Number(e)).replace(/./g, c => SUP[c] || c)}`; };
export const fmt = value => value === null || value === undefined ? 'undefined' : typeof value === 'string' ? value : !Number.isFinite(value) ? String(value) : Math.abs(value)<1e-12 ? '0' : Math.abs(value)>1e5 || Math.abs(value)<1e-4 ? sci(value) : minus(String(Number(value.toFixed(6))));
// Four significant digits for small solver deviations, with a true minus sign.
export const fmtSig = value => !Number.isFinite(value) ? String(value) : value === 0 ? '0' : Math.abs(value)<1e-3||Math.abs(value)>=1e5 ? sci(value) : minus(String(Number(value.toPrecision(4))));
export const sample = (fn,lo,hi,n=100) => Array.from({length:n+1},(_,i)=>{const x=lo+(hi-lo)*i/n;return [x,fn(x)];});
export function Figure({id,title,caption,children}){return <figure className="cvx-figure" data-cvx-mechanism={id} aria-label={title}><div className="cvx-title">{title}</div>{children}<figcaption>{caption}</figcaption></figure>;}
// Drawings scale to the reading column; wide grids (fit=false) keep their own scroller.
// width, height and children may be functions of the label scale k (see LabelScale above).
export function Scene({title,width=520,height=400,description,children,fit=true}){
 const id=useId(),[ref,[avail,rootPx]]=useAvailableWidth(),widthOf=typeof width==='function'?width:()=>width;
 const k=fit?scaleFor(avail,rootPx,widthOf):1,W=widthOf(k),H=typeof height==='function'?height(k):height;
 return <div ref={ref} className={fit?'cvx-scroll cvx-fit':'cvx-scroll'} role={fit?undefined:'region'} tabIndex={fit?undefined:0} aria-label={fit?undefined:`${title}: full drawing; arrow keys scroll`}><svg role="img" aria-labelledby={id} viewBox={`0 0 ${W} ${H}`} style={{'--cvx-width':`${W/16}rem`,'--cvx-k':k}}><title id={id}>{title}</title><desc>{description}</desc><LabelScale.Provider value={k}>{typeof children==='function'?children(k):children}</LabelScale.Provider></svg></div>;
}
export function Table({title,headers,rows,className=''}){return <div className={`cvx-scroll ${className}`.trim()} role="region" tabIndex={0} aria-label={`${title}: full table; arrow keys scroll`}><table className="cvx-table"><caption>{title}</caption><thead><tr>{headers.map((x,i)=><th key={i} scope="col">{x}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((x,j)=><td key={j}>{Array.isArray(x)?x.map(fmt).join(', '):fmt(x)}</td>)}</tr>)}</tbody></table></div>;}
export function Legend({items}){return <div className="cvx-legend">{items.map(([text,color,dash],i)=><span key={i} style={{'--cvx-ink':color||ink[i%4],'--cvx-dash':dash||'solid'}}>{text}</span>)}</div>;}
export function Arrow({from,to,color=ink[0],dashed=false}){const a=Math.atan2(to[1]-from[1],to[0]-from[0]),length=Math.hypot(to[0]-from[0],to[1]-from[1]);return <g><line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth="2" strokeDasharray={dashed?'5 4':undefined}/>{length>1&&!dashed&&<polygon points={[to,[to[0]-9*Math.cos(a-.35),to[1]-9*Math.sin(a-.35)],[to[0]-9*Math.cos(a+.35),to[1]-9*Math.sin(a+.35)]].map(p=>p.join(',')).join(' ')} fill={color}/>}</g>;}
export const pathData = (points,xy) => points.map((p,i)=>`${i?'L':'M'}${xy(p).join(' ')}`).join(' ');
// Axis ticks: both ends, zero when it is in range and the midpoint. Zero is always kept; an end
// closer to zero than about one label height is dropped instead, and so is a midpoint that close
// to another tick, so tick labels never print on top of each other.
const ticks=(lo,hi,gap=.09)=>{const span=hi-lo,zero=lo<=0&&hi>=0,out=[lo,hi].filter(t=>!(zero&&t!==0&&Math.abs(t)<gap*span));if(zero)out.push(0);const mid=(lo+hi)/2;if(!out.some(u=>Math.abs(u-mid)<gap*span))out.push(mid);return [...new Set(out)].sort((a,b)=>a-b);};

// Direct labels: each label sits beside its own marker. Candidate positions are tried in
// order and the first one inside the drawing that does not cover another label or marker wins.
const CHAR=8.4;
export const labelBox=(x,y,anchor,text,k=1)=>{const w=String(text).length*CHAR*k,x0=anchor==='start'?x:anchor==='end'?x-w:x-w/2;return {x0,x1:x0+w,y0:y-13*k,y1:y+4*k};};
const overlaps=(a,b)=>a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1;
const PLACES={ne:[9,-9,'start'],se:[9,21,'start'],nw:[-9,-9,'end'],sw:[-9,21,'end'],e:[11,5,'start'],w:[-11,5,'end'],n:[0,-13,'middle'],s:[0,26,'middle'],ne2:[12,-30,'start'],se2:[12,42,'start'],nw2:[-12,-30,'end'],sw2:[-12,42,'end'],n2:[0,-34,'middle'],s2:[0,47,'middle']};
// A farther ring, used only with a leader line when no position beside the marker is clear of strokes.
const RING3={ne3:[14,-54,'start'],nw3:[-14,-54,'end'],se3:[14,66,'start'],sw3:[-14,66,'end'],n3:[0,-58,'middle'],s3:[0,72,'middle'],e3:[46,5,'start'],w3:[-46,5,'end']};
// Offsets grow with the label scale: a below-marker label keeps its top clear of the marker.
const offset=([dx,dy,anchor],k)=>[dx*k,dy>8?dy+(dy-8)*(k-1):dy*k,anchor];
// Does the segment a→b pass through box b (Liang–Barsky)?
export const segHits=(b,[x1,y1],[x2,y2])=>{let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;for(const [p,q] of [[-dx,x1-b.x0],[dx,b.x1-x1],[-dy,y1-b.y0],[dy,b.y1-y1]]){if(p===0){if(q<0)return false;continue;}const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}}return true;};
// Clips a polyline to a rectangle (as an SVG clipPath would), returning the visible runs.
export const clipLine=(pts,r)=>{const out=[];let cur=[];for(let i=1;i<pts.length;i++){const [x1,y1]=pts[i-1],[x2,y2]=pts[i];let t0=0,t1=1,ok=true;const dx=x2-x1,dy=y2-y1;for(const [p,q] of [[-dx,x1-r.x0],[dx,r.x1-x1],[-dy,y1-r.y0],[dy,r.y1-y1]]){if(p===0){if(q<0){ok=false;break;}continue;}const t=q/p;if(p<0){if(t>t1){ok=false;break;}if(t>t0)t0=t;}else{if(t<t0){ok=false;break;}if(t<t1)t1=t;}}if(!ok){if(cur.length>1)out.push(cur);cur=[];continue;}const a=[x1+t0*dx,y1+t0*dy],b=[x1+t1*dx,y1+t1*dy];if(!cur.length)cur.push(a);cur.push(b);if(t1<1){out.push(cur);cur=[];}}if(cur.length>1)out.push(cur);return out;};
// Number of drawn line segments (strokes, with a halo margin) that pass through a label box.
const strokeHits=(box,lines,m=2.5)=>{if(!lines.length)return 0;const b={x0:box.x0-m,x1:box.x1+m,y0:box.y0-m,y1:box.y1+m};let n=0;for(const l of lines)for(let i=1;i<l.length;i++)if(segHits(b,l[i-1],l[i]))n++;return n;};
// Labels stay beside their own marker. A label tries its hand-chosen side first, then the other
// sides; a side whose box a drawn line (lines) passes through is skipped while a clear side exists.
// If no side next to the marker is clear, a clear spot one ring farther out is used with a leader
// line to the marker; failing that, the side crossing the fewest strokes. At k = 1 with no lines
// this is exactly the desktop placement. Enlarged labels that fit nowhere take the first-ring
// position beside their own marker that overlaps least.
// A thin leader from just outside the marker to the nearest point of the label box.
const leaderFor=(item,b)=>{const cx=Math.min(Math.max(item.x,b.x0),b.x1),cy=Math.min(Math.max(item.y,b.y0),b.y1+2),d=Math.hypot(cx-item.x,cy-item.y)||1;return [item.x+(cx-item.x)*8/d,item.y+(cy-item.y)*8/d,cx-(cx-item.x)*3/d,cy-(cy-item.y)*3/d];};
// If a label ends up crossing a stroke or another label, the placement is tried again with that
// label placed first, and the arrangement with fewer such labels is kept (in the original order).
export function placeLabels(items,width,height,obstacles=[],k=1,minX=2,lines=[]){
 const list=items.map((item,i)=>({...item,at:i})),run=l=>placeOnce(l,width,height,obstacles,k,minX,lines),score=r=>r.filter(l=>l.bad).length;
 let best=run(list),bad=score(best);
 for(const f of best.filter(l=>l.bad).map(l=>l.at)){if(!bad)break;const tried=run([list[f],...list.filter((_,i)=>i!==f)]),n=score(tried);if(n<bad){bad=n;best=tried;}}
 return best.slice().sort((a,b)=>a.at-b.at);
}
function placeOnce(items,width,height,obstacles,k,minX,lines){
 const taken=obstacles.slice(),drawn=[];
 return items.map(item=>{
  // item.places restricts the candidate sides (a line label only uses the sides its own line
  // cannot cross); item.bounds keeps the label inside a region such as the plot window.
  const order=(item.places||[item.place,'ne','se','nw','sw','e','w','n','s','ne2','se2','nw2','sw2','n2','s2']).filter((p,i,a)=>p&&PLACES[p]&&a.indexOf(p)===i);
  // item.pad keeps extra clearance from other labels and marks.
  const pad=b=>item.pad?{x0:b.x0-item.pad,x1:b.x1+item.pad,y0:b.y0-item.pad,y1:b.y1+item.pad}:b;
  const outside=b=>item.bounds&&(b.x0<item.bounds.x0||b.x1>item.bounds.x1||b.y0<item.bounds.y0||b.y1>item.bounds.y1);
  let choice=null;
  // A hand-chosen position for this figure (offset from the marker as a function of k).
  if(item.offset){const [dx,dy,anchor]=item.offset(k),x=item.x+dx,y=item.y+dy;choice={x,y,anchor,box:labelBox(x,y,anchor,item.text,k)};}
  // Optional alternative anchor points (for a line label, several points along the line).
  const anchors=[[item.x,item.y],...(item.anchors||[])];
  const fits=box=>!(box.x0<minX||box.x1>width-2||box.y0<2||box.y1>height-2||outside(box)||taken.some(t=>overlaps(t,pad(box))));
  const own=[...(item.lines||lines),...drawn];
  // A second-ring label (set apart from its marker, so it also gets a leader) must be nearer its own
  // marker than any other labelled marker, so it cannot be read as naming a neighbour.
  const gap=(b,[mx,my])=>Math.hypot(Math.max(b.x0-mx,0,mx-b.x1),Math.max(b.y0-my,0,my-b.y1)),others=items.filter(o=>o!==item&&Math.hypot(o.x-item.x,o.y-item.y)>1).map(o=>[o.x,o.y]),nearest=box=>others.every(m=>gap(box,m)>gap(box,[item.x,item.y]));
  if(!choice){let best=null;search: for(const [ax,ay] of anchors)for(const p of (item.fixed?[order[0]]:order)){const [dx,dy,anchor]=offset(PLACES[p],k),x=ax+dx,y=ay+dy,box=labelBox(x,y,anchor,item.text,k);if(!item.fixed&&(!fits(box)||(!item.line&&/2$/.test(p)&&!nearest(box))))continue;const hits=item.fixed?0:strokeHits(box,own);if(!best||hits<best.hits)best={x,y,anchor,box,hits,lead:/2$/.test(p)};if(!hits)break search;}
   // Farther out, with a leader: first the third ring, then the nearest clear spot around the
   // marker (growing circles), whose leader passes no other label.
   const leadOk=box=>{const [x1,y1,x2,y2]=leaderFor(item,box);return !taken.some(t=>segHits({x0:t.x0+1,x1:t.x1-1,y0:t.y0+1,y1:t.y1-1},[x1,y1],[x2,y2]));};
   // The far search first keeps to spots nearer this marker than any other labelled marker.
   if((!best||best.hits)&&!item.fixed&&!item.noLeader&&!item.line){let far=null;for(const strict of [true,false]){const ok=box=>fits(box)&&!strokeHits(box,own)&&leadOk(box)&&(!strict||nearest(box));for(const p of Object.keys(RING3)){const [dx,dy,anchor]=offset(RING3[p],k),x=item.x+dx,y=item.y+dy,box=labelBox(x,y,anchor,item.text,k);if(ok(box)){far={x,y,anchor,box,hits:0,lead:true};break;}}
    if(!far)ring: for(let r=60*k;r<=(item.reach||340)*k;r+=12*k)for(let i=0;i<24;i++){const a=Math.PI*2*i/24,c=Math.cos(a),anchor=c>.35?'start':c<-.35?'end':'middle',x=item.x+r*c,y=item.y+r*Math.sin(a)+5*k,box=labelBox(x,y,anchor,item.text,k);if(ok(box)){far={x,y,anchor,box,hits:0,lead:true};break ring;}}
    if(far)break;}
    if(far)best=far;}
   if(best)choice={...best,bad:best.hits>0};}
  if(!choice&&(k>1||item.places)&&!item.fixed){let best=null;for(const [ax,ay] of (item.line?anchors:[[item.x,item.y]]))for(const p of order.filter(p=>!/2$/.test(p))){const [dx,dy,anchor]=offset(PLACES[p],k);let x=ax+dx;const y=ay+dy,first=labelBox(x,y,anchor,item.text,k);x+=Math.max(0,minX-first.x0)-Math.max(0,first.x1-(width-2));const box=labelBox(x,y,anchor,item.text,k),cost=taken.reduce((c,t)=>c+Math.max(0,Math.min(t.x1,box.x1)-Math.max(t.x0,box.x0))*Math.max(0,Math.min(t.y1,box.y1)-Math.max(t.y0,box.y0)),0)+(box.y0<2||box.y1>height-2||outside(box)?1e6:0);if(!best||cost<best.cost)best={cost,x,y,anchor,box,bad:true};}if(best)choice=best;}
  if(!choice){const [dx,dy,anchor]=offset(PLACES[order[0]],k);let x=item.x+dx;const y=item.y+dy,first=labelBox(x,y,anchor,item.text,k);x+=Math.max(0,minX-first.x0)-Math.max(0,first.x1-(width-2));choice={x,y,anchor,box:labelBox(x,y,anchor,item.text,k),bad:true};}
  // A label set away from its marker gets a thin leader that ends at the marker.
  if(item.leader||choice.lead){choice.leaderLine=leaderFor(item,choice.box);drawn.push([[choice.leaderLine[0],choice.leaderLine[1]],[choice.leaderLine[2],choice.leaderLine[3]]]);}
  // Neighbouring labels keep a small gap, so two labels never read as one string.
  const b=choice.box;taken.push({x0:b.x0-5*k,x1:b.x1+5*k,y0:b.y0-1,y1:b.y1+1});return {...item,...choice,bad:!!choice.bad};
 });
}
const labelNodes=placed=><>{placed.filter(l=>l.leaderLine).map((l,i)=><line key={`leader-${i}`} className="cvx-leader" x1={l.leaderLine[0]} y1={l.leaderLine[1]} x2={l.leaderLine[2]} y2={l.leaderLine[3]} stroke="#9aa6b5" strokeWidth="1" strokeDasharray="2 2"/>)}{placed.map((l,i)=><text key={i} x={l.x} y={l.y} textAnchor={l.anchor} style={l.color?{fill:l.color}:undefined} data-cvx-label="">{l.text}</text>)}</>;
// Places and draws labels inside a Scene, at that Scene's label scale.
export function PlacedLabels({items,width,height,obstacles=[],minX=2,lines=[]}){const k=useLabelScale();return labelNodes(placeLabels(items,width,height,typeof obstacles==='function'?obstacles(k):obstacles,k,minX,typeof lines==='function'?lines(k):lines));}
// Markers drawn at the same place share one label instead of two stacked ones.
function mergeCoincident(items){const out=[];for(const item of items){const near=out.find(o=>Math.hypot(o.x-item.x,o.y-item.y)<10);if(near){if(item.text)near.text=near.text?`${near.text} and ${item.text}`:item.text;}else out.push({...item});}return out;}
const markerBox=([x,y])=>({x0:x-7,x1:x+7,y0:y-7,y1:y+7});
function PointLabels({markers,width,height,extra=[],lines=[]}){
 const k=useLabelScale(),merged=mergeCoincident(markers).filter(m=>m.text);
 return labelNodes(placeLabels(merged,width,height,[...markers.map(m=>markerBox([m.x,m.y])),...(typeof extra==='function'?extra(k):extra)],k,2,lines));
}

function FooterKeys({segments}){const k=useLabelScale();return segments.map((s,i)=><g key={`segment-label-${i}`}><line x1="90" y1={421+i*24*k} x2="122" y2={421+i*24*k} stroke={s.color||ink[3]} strokeWidth="3"/><text x="135" y={426+i*24*k}>{s.label}</text></g>);}
// Equal units in both directions whenever Euclidean geometry is being compared.
export function Plane({title,domain=[-1,5],curves=[],points=[],vectors=[],polygons=[],children,extraLines,xLabel='first coordinate',yLabel='second coordinate'}){
 const [lo,hi]=domain,scale=280/(hi-lo),xy=([x,y])=>[90+(x-lo)*scale,340-(y-lo)*scale],o=xy([0,0]);
 const markers=points.map(p=>{const q=xy(p.point||p);return {x:q[0],y:q[1],text:p.label,place:p.place,fixed:p.fixed,offset:p.offset,leader:p.leader,noLeader:p.noLeader};});
 // Every drawn stroke, so point labels sit beside their markers without a line through them.
 const lines=[[[90,o[1]],[370,o[1]]],[[o[0],60],[o[0],340]],...polygons.map(p=>[...p.points,p.points[0]].map(xy)),...curves.map(c=>c.points.map(xy)),...vectors.map(v=>[xy(v.from||[0,0]),xy(v.to)]),...(extraLines?extraLines(xy):[])];
 return <div className="cvx-object"><Scene title={title} height={420} description={`Equal coordinate scales: both axes ${lo} to ${hi}. All points, segments and allowed polygons have the declared coordinates.`}>
 {polygons.map((p,i)=><polygon key={i} points={p.points.map(q=>xy(q).join(',')).join(' ')} fill={p.fill||p.color||ink[1]} fillOpacity={p.opacity??.12} stroke={p.color||ink[1]} strokeDasharray={p.dashed?'4 4':undefined}/>)}
 <path className="cvx-axis" d={`M90 ${o[1]}H370 M${o[0]} 60V340`}/>
 <WithScale>{k=>ticks(lo,hi).map(t=><g key={t}><text x={xy([t,0])[0]} y={t===lo?385+12*(k-1):367} textAnchor="middle">{fmt(t)}</text><text x="78" y={xy([0,t])[1]+(t===lo?23:t===hi?-15:5)} textAnchor="end">{fmt(t)}</text></g>)}</WithScale>
 <text x="230" y="407" textAnchor="middle">{xLabel}</text><text x="90" y="32">{yLabel}</text>
 {curves.map((c,i)=><path key={i} d={pathData(c.points,xy)} fill="none" stroke={c.color||ink[i%4]} strokeWidth="2.2" strokeDasharray={c.dashed?'5 4':undefined}/>)}
 {vectors.map((v,i)=><Arrow key={i} from={xy(v.from||[0,0])} to={xy(v.to)} color={v.color||ink[i%4]} dashed={v.dashed}/>)}
 {children?.(xy)}
 {points.map((p,i)=>{const q=xy(p.point||p),color=p.color||'#edf0f6';return <g key={i}>{p.cross?<path d={`M${q[0]-5} ${q[1]-5}l10 10m-10 0l10-10`} stroke={color} strokeWidth="2.4"/>:<circle cx={q[0]} cy={q[1]} r="5" fill={p.filled?color:'#080808'} stroke={color} strokeWidth="2"/>}</g>;})}
 <PointLabels markers={markers} lines={lines} width={520} height={420} extra={k=>[{x0:0,x1:520,y0:352-12*(k-1),y1:420},{x0:0,x1:86,y0:0,y1:420},{...labelBox(86,32,'start',`${yLabel}mm`,k),x1:Math.max(300,labelBox(86,32,'start',`${yLabel}mm`,k).x1)}]}/>
 </Scene>{vectors.some(v=>v.label)&&<Table title={`${title}: actual displacement vectors`} headers={['Role','From','To']} rows={vectors.map(v=>[v.label,v.from||[0,0],v.to])}/>}</div>;
}
export function Curve({title,series,xDomain=[-2,2],yDomain=null,xLabel='input x',yLabel='cost',points=[],segments=[],polygons=[],children,extraLines,segmentLabelMode='beside'}){
 const values=series.flatMap(s=>s.points.map(p=>p[1])).concat(points.map(p=>(p.point||p)[1]),segments.flatMap(s=>[s.from[1],s.to[1]]));
 const rawlo=Math.min(...values),rawhi=Math.max(...values),pad=Math.max(.2,(rawhi-rawlo)*.1),[lo,hi]=yDomain||[rawlo-pad,rawhi+pad],xy=([x,y])=>[90+(x-xDomain[0])/(xDomain[1]-xDomain[0])*300,320-(y-lo)/(hi-lo)*250];
 const footer=segmentLabelMode==='footer',height=footer?450:410;
 const markers=points.map(p=>{const q=xy(p.point||p);return {x:q[0],y:q[1],text:p.label,place:p.place,fixed:p.fixed,offset:p.offset,leader:p.leader,noLeader:p.noLeader};});
 // Every drawn stroke (curves clipped to the plot window as drawn), so labels avoid them.
 const win={x0:88,x1:392,y0:66,y1:324},lines=[[[90,70],[90,320],[390,320]],...series.flatMap(s=>clipLine(s.points.map(xy),win)),...segments.map(s=>[xy(s.from),xy(s.to)]),...(extraLines?extraLines(xy):[])];
 const segmentMarkers=footer?[]:segments.filter(s=>s.label).map(s=>{const a=xy(s.from),b=xy(s.to);return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,text:s.label,place:s.place||'e'};});
 // Enlarged long y-tick labels move the whole plot right (by dx) so they start inside the drawing.
 const tickChars=Math.max(...ticks(lo,hi).map(t=>fmt(t).length)),clip=useId().replace(/:/g,'');
 return <Scene title={title} height={height} description={`Horizontal ${xLabel} ${xDomain.join(' to ')}; vertical ${yLabel} ${fmt(lo)} to ${fmt(hi)}. Shared scales for every displayed curve and connector.`}>
 <WithScale>{k=>{const dx=Math.max(0,4+tickChars*8.6*k-77);return <g transform={dx?`translate(${dx} 0)`:undefined}>
 {polygons.map((p,i)=><polygon key={i} points={p.points.map(q=>xy(q).join(',')).join(' ')} fill={p.color||ink[1]} fillOpacity=".1"/>)}
 <path className="cvx-axis" d="M90 70V320H390"/>
 {ticks(...xDomain).map(t=><text key={t} x={xy([t,lo])[0]} y={t===xDomain[0]?365+18*(k-1):347} textAnchor="middle">{fmt(t)}</text>)}
 {ticks(lo,hi).map(t=><g key={t}><path className="cvx-grid" d={`M90 ${xy([0,t])[1]}H390`}/><text x="77" y={xy([0,t])[1]+(t===lo?23:t===hi?-15:5)} textAnchor="end">{fmt(t)}</text></g>)}
 <text x="90" y="34">{yLabel}</text><text x="240" y="394" textAnchor="middle">{xLabel}</text>
 {/* Curves stay inside the plotted window, so nothing runs over the tick labels. */}
 <defs><clipPath id={clip}><rect x="88" y="66" width="304" height="258"/></clipPath></defs>
 <g clipPath={`url(#${clip})`}>{series.map((s,i)=><path key={i} d={pathData(s.points,xy)} fill="none" stroke={s.color||ink[i%4]} strokeWidth="2.2" strokeDasharray={s.dashed?'5 4':undefined}/>)}</g>
 {segments.map((s,i)=>{const a=xy(s.from),b=xy(s.to);return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={s.color||ink[3]} strokeWidth="3"/>;})}
 {points.map((p,i)=>{const q=xy(p.point||p);return <g key={i} data-original-id={p.id}>{p.id&&<title>{`Original recorded ID ${p.id}`}</title>}<circle cx={q[0]} cy={q[1]} r="5" fill={p.open?'#080808':p.color||'#edf0f6'} stroke={p.color||'#edf0f6'} strokeWidth="2"/></g>;})}
 {children?.(xy)}
 <PointLabels markers={[...markers,...segmentMarkers]} lines={lines} width={520-dx} height={height} extra={k=>[{x0:0,x1:520,y0:330,y1:height},{x0:0,x1:86,y0:0,y1:height},{...labelBox(86,34,'start',`${yLabel}mm`,k),x1:Math.max(300,labelBox(86,34,'start',`${yLabel}mm`,k).x1)}]}/>
 {footer&&<FooterKeys segments={segments.filter(s=>s.label)}/>}
 </g>;}}</WithScale>
 </Scene>;
}
export function Matrix({title,rows,columns,rowNames=[]}){
 // Each column is as wide as its own header and values, so one long header does not widen every cell.
 // At label scale k the columns widen with their text, so every value stays inside its cell. When a
 // wide matrix cannot keep 12 px labels in a narrow column, it is drawn transposed (columns as rows).
 const [ref,[avail,rootPx]]=useAvailableWidth();
 const names=rows.map((_,i)=>String(rowNames[i]||i+1));
 const normal={columns:columns.map(String),rowNames:names,cells:rows.map(r=>r.map(fmt))};
 const turned={columns:rows.map((_,i)=>rowNames[i]?String(rowNames[i]):`row ${i+1}`),rowNames:columns.map(String),cells:columns.map((_,j)=>rows.map(r=>fmt(r[j])))};
 const layout=(m,k)=>{const nameChars=Math.max(1,...m.rowNames.map(n=>n.length)),widths=m.columns.map((c,j)=>Math.max(75,Math.max(c.length,...m.cells.map(r=>r[j].length))*9*k+24)),left=Math.max(85,nameChars*CHAR*k+30),offsets=widths.map((_,j)=>left+widths.slice(0,j).reduce((a,b)=>a+b,0));return {widths,left,offsets,width:left+widths.reduce((a,b)=>a+b,0)+30};};
 const natural=layout(normal,1).width,fit=natural<=640,feasible=m=>scaleFor(avail,rootPx,k=>layout(m,k).width)<2.95;
 // A matrix that would scroll sideways, or cannot keep 12 px labels either way round, becomes
 // one labelled card per row in HTML: every value stays, at the reader's text size.
 const cards=avail>0&&(fit?!feasible(normal)&&!feasible(turned):avail<natural*rootPx/16);
 if(cards)return <div ref={ref} className="cvx-matrix-cards" role="group" aria-label={`${title}: ${rows.length} rows by ${columns.length} columns, one card per row`}>{rows.map((r,i)=><section key={i}><p className="cvx-matrix-name">{rowNames[i]?String(rowNames[i]):`Row ${i+1}`}</p><dl>{columns.map((c,j)=><div key={j}><dt>{c}</dt><dd>{fmt(r[j])}</dd></div>)}</dl></section>)}</div>;
 const m=!fit||!avail||feasible(normal)||!feasible(turned)?normal:turned,top=75,height=top+m.cells.length*48+40;
 return <div ref={ref}><Scene fit={fit} title={title} width={k=>layout(m,k).width} height={height} description={`${rows.length} rows by ${columns.length} columns${m===turned?', drawn transposed: each drawn row is one original column':''}; every numeric cell is retained.`}>{k=>{const {widths,left,offsets}=layout(m,k);return <>
 {m.columns.map((c,j)=><text key={j} x={offsets[j]+widths[j]/2} y="39" textAnchor="middle">{c}</text>)}
 {m.cells.map((r,i)=><g key={i}><text x={left-17} y={top+i*48+29} textAnchor="end">{m.rowNames[i]}</text>{r.map((v,j)=><g key={j}><rect x={offsets[j]} y={top+i*48} width={widths[j]} height="48" fill={i%2?'#ffffff05':'transparent'} stroke="#536071"/><text x={offsets[j]+widths[j]/2} y={top+i*48+29} textAnchor="middle">{v}</text></g>)}</g>)}
 </>;}}</Scene></div>;
}
// Sampled oblique graph; its true vertices and the selected minimum line stay visible.
export function Surface({title,fn,domain=[-2,2],heightScale=10,line=[]}){
 const [lo,hi]=domain,grid=Array.from({length:9},(_,i)=>lo+(hi-lo)*i/8),raw=([x,y,z])=>[240+38*x-31*y,-18*x-14*y-125*z/heightScale];
 const mesh=grid.flatMap(k=>[sample(x=>fn(x,k),lo,hi).map(([x,z])=>[x,k,z]),sample(y=>fn(k,y),lo,hi).map(([y,z])=>[k,y,z])]);
 const axes=[[[lo,0,0],[hi,0,0],'x'],[[0,lo,0],[0,hi,0],'y'],[[0,0,0],[0,0,heightScale],'height']];
 const bounds=[...mesh.flat(),...axes.flatMap(a=>a.slice(0,2)),...line].map(raw),top=Math.min(...bounds.map(p=>p[1])),bottom=Math.max(...bounds.map(p=>p[1])),height=Math.max(400,bottom-top+125),xy=p=>[raw(p)[0],raw(p)[1]-top+55];
 // Enlarged labels put the closing note on two lines so it stays inside the drawing.
 const split=k=>k>1.05;
 return <Scene title={title} width={570} height={k=>height+(split(k)?24*k:0)} description={`Oblique graph sampled over both inputs ${lo} to ${hi}; height unit scale ${heightScale}. Full actual signed heights determine canvas extent.`}>
 {k=><>
 {mesh.map((m,i)=><path key={i} d={pathData(m,xy)} fill="none" stroke={ink[2]} opacity=".55"/>)}
 {axes.map(([a,b],i)=><Arrow key={i} from={xy(a)} to={xy(b)} color={ink[i]}/>)}
 {line.length>0&&<path d={pathData(line,xy)} fill="none" stroke={ink[3]} strokeWidth="3"/>}
 {/* Axis names sit past their arrow tips; where the sampled mesh covers that spot, the name moves
     to the nearest clear spot with a leader to its arrow tip. */}
 <PlacedLabels width={570} height={height+(split(k)?24*k:0)} lines={[...mesh.map(m=>m.map(xy)),...axes.map(([a,b])=>[xy(a),xy(b)]),...(line.length?[line.map(xy)]:[])]} obstacles={[{x0:0,x1:570,y0:height-45,y1:height+60}]} items={axes.map(([a,b,label],i)=>{const p=xy(a),q=xy(b),d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,ux=(q[0]-p[0])/d,uy=(q[1]-p[1])/d;return {x:q[0],y:q[1],text:label,color:ink[i],place:Math.abs(ux)<.3?'n':ux>0?(uy<0?'ne':'se'):(uy<0?'nw':'sw'),reach:260};})}/>
 {split(k)?<><text x="40" y={height-25}>Oblique graph;</text><text x="40" y={height-25+24*k}>coordinates and cost remain distinct.</text></>:<text x="40" y={height-25}>Oblique graph; coordinates and cost remain distinct.</text>}
 </>}</Scene>;
}
