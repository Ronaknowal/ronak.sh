import {useId} from 'react';
import {Scene,Label,role,f} from './RandomMatrixDrawings.jsx';
import {useDrawingWidth} from './RandomMatrixResponsiveGeometry.jsx';
import {marchenkoPastur,randomMatrixBins} from '../../data/random-matrix-models.js';
import {mpDensity} from '../../data/random-matrix-flow-models.js';

// Geometry is in SVG logical units; sixteen units equal one rem, so labels grow
// with reader text. Small labels are 13 units of a monospace font.
const CHAR=7.9;
const textWidth=text=>String(text).length*CHAR+6;
const zeroed=v=>Math.abs(v)<1e-12?0:v;
function niceStep(span,slots){const steps=[.05,.1,.2,.25,.5,1,2,2.5,5,10,20,50,100];return steps.find(s=>span/s<=slots)??steps.at(-1);}
// Greedy rows keep edge and mark labels from stacking at any control value.
// Each label gets an explicit start x inside [left, right].
function labelRows(items,left,right){
 // Each mark's line runs from its label row down to the axis, so a label must
 // not sit in a deeper row over another mark's x, nor above one whose label covers it.
 const placed=[],clamp=(s,w)=>Math.max(left,Math.min(s,right-w));
 const fits=(row,start,end,x)=>placed.every(p=>p.row!==row||p.end<start-4||p.start>end+4)
  &&placed.every(p=>!(p.row<row&&p.x>=start-3&&p.x<=end+3))
  &&placed.every(p=>!(p.row>row&&x>=p.start-3&&x<=p.end+3));
 for(const item of [...items].sort((a,b)=>a.x-b.x)){
  const w=textWidth(item.text),rowCount=placed.reduce((m,p)=>Math.max(m,p.row+1),0);
  const sides=[clamp(item.x+w>right?item.x-w:item.x,w),clamp(item.x-w-2,w)];
  let choice=null;
  for(let row=0;row<=rowCount&&!choice;row++)for(const start of sides)if(!choice&&fits(row,start,start+w,item.x))choice={row,start};
  if(!choice){const start=sides[0];let row=0;while(!placed.every(p=>p.row!==row||p.end<start-4||p.start>start+w+4))row++;choice={row,start};}
  placed.push({...item,row:choice.row,start:choice.start,end:choice.start+w});
 }
 return {placed,count:Math.max(1,placed.reduce((m,p)=>Math.max(m,p.row+1),0))};
}

/**
 * Eigenvalue histogram (cyan, density = fraction of roots per unit λ) with the
 * Marchenko–Pastur density (amber), dashed edges a and b, a separate zero atom
 * and one tick per root below the axis. Bins are the exact randomMatrixBins
 * intervals, so the data table reports the same bars.
 */
export function SpectrumHistogram({values,gamma,title,marks=[],note}){
 const clip=useId(),[ref,width]=useDrawingWidth(640);
 const law=marchenkoPastur(gamma),bins=randomMatrixBins(values,gamma),p=values.length;
 const zeros=values.filter(v=>v===0).length/p,hasAtom=zeros>0||law.atom>0;
 const xmax=Math.max(bins.at(-1).upper,...marks.map(m=>m.value*1.04));
 const lo=law.lower,hi=law.upper,curve=[];
 for(let i=1;i<240;i++){const x=lo+(hi-lo)*i/240;curve.push([x,mpDensity(x,gamma)]);}
 const curveCap=Math.max(...curve.filter(([x])=>x>lo+.04*(hi-lo)).map(c=>c[1]));
 const heights=bins.map(b=>b.observed/(b.upper-b.lower));
 const ymax=Math.max(.05,...heights,curveCap)*1.12;
 const left=44,right=width-12,plotW=right-left,X=v=>left+v/xmax*plotW;
 const items=[{x:X(lo),text:'a '+f(lo),kind:'edge',key:'a'},{x:X(hi),text:'b '+f(hi),kind:'edge',key:'b'},...marks.map((m,i)=>({x:X(m.value),text:m.label,color:m.color,kind:'mark',key:'m'+i})),...(hasAtom?[{x:X(0)+8,text:'zero atom',color:role.lost,kind:'atom',key:'atom'}]:[])];
 const {placed,count}=labelRows(items,2,width-2),row=key=>placed.find(l=>l.key===key).row;
 const labelY=r=>16+r*17,top=labelY(count)+4,plotH=Math.min(230,Math.max(140,width*.42)),bottom=top+plotH,height=bottom+44;
 const Y=v=>bottom-Math.min(v,ymax)/ymax*plotH;
 const step=niceStep(xmax,Math.max(2,Math.floor(plotW/62))),ticks=[];for(let t=0;t<=xmax+1e-9;t+=step)ticks.push(t);
 const path=curve.map(([x,y],i)=>(i?'L':'M')+X(x).toFixed(1)+','+Y(y).toFixed(1)).join(' ');
 return <div ref={ref} className="rmt-core-object">
  {title&&<p className="rmt-table-title">{title}</p>}
  <Scene title={title??'Eigenvalue histogram with Marchenko–Pastur density'} description={`Histogram of ${p} roots on an eigenvalue axis from 0 to ${f(xmax,2)}, with the Marchenko–Pastur density for ratio ${f(gamma)} and edges ${f(lo)} and ${f(hi)}.`} width={width} height={height}>
   <defs><clipPath id={clip}><rect x={left} y={top-2} width={plotW} height={plotH+2}/></clipPath></defs>
   {bins.map((b,i)=>heights[i]>0&&<rect key={i} x={X(b.lower)+.75} y={Y(heights[i])} width={Math.max(1,X(b.upper)-X(b.lower)-1.5)} height={bottom-Y(heights[i])} fill={role.sample} opacity=".55" stroke={role.sample}/>)}
   <g clipPath={`url(#${clip})`}><path d={path} fill="none" stroke={role.reference} strokeWidth="2.5"/></g>
   {[['a',lo],['b',hi]].map(([k,v])=><path key={k} d={`M${X(v)},${labelY(row(k))+4} V${bottom}`} stroke={role.reference} strokeDasharray="5 4" strokeWidth="1.5"/>)}
   {hasAtom&&<g>{zeros>0&&<path d={`M${X(0)+2},${bottom} V${top+plotH*.25}`} stroke={role.sample} strokeWidth="4"/>}{law.atom>0&&<path d={`M${X(0)+6},${bottom} V${top+plotH*.25}`} stroke={role.reference} strokeWidth="2" strokeDasharray="4 3"/>}</g>}
   {marks.map((m,i)=><g key={i}><path d={`M${X(m.value)},${labelY(row('m'+i))+4} V${bottom}`} stroke={m.color} strokeWidth="2"/><circle cx={X(m.value)} cy={bottom-5} r="4.5" fill={m.color}/></g>)}
   <path d={`M${left},${bottom} H${right} M${left},${top} V${bottom}`} stroke={role.axis} fill="none"/>
   {values.map((v,i)=><path key={i} d={`M${X(v)},${bottom+3} v9`} stroke={role.sample} strokeWidth="1.5"/>)}
   {ticks.map(t=><g key={t}><path d={`M${X(t)},${bottom+12} v4`} stroke={role.axis}/><Label x={X(t)} y={bottom+30} anchor="middle" small>{f(t,2)}</Label></g>)}
   <Label x={left-6} y={bottom+4} anchor="end" small>0</Label>
   <Label x={left-6} y={top+10} anchor="end" small>{f(ymax,2)}</Label>
   {placed.map(l=><g key={l.key}><rect x={l.start} y={labelY(l.row)} width={textWidth(l.text)} height={16} fill="#090b0d"/><Label x={l.start+3} y={labelY(l.row)+12} color={l.kind==='edge'?role.reference:l.color} small>{l.text}</Label></g>)}
  </Scene>
  <ul className="rmt-mark-legend">
   <li><span style={{color:role.sample}}>●</span> Cyan bars: fraction of the {p} roots in each bin divided by the bin width. Cyan ticks under the axis: one per root.</li>
   <li><span style={{color:role.reference}}>●</span> Amber curve: Marchenko–Pastur density for γ = {f(gamma)}. Dashed amber lines: edges a = {f(lo)} and b = {f(hi)}.</li>
   {hasAtom&&<li><span style={{color:role.lost}}>●</span> Zero atom, drawn as stems at λ = 0 because a point mass has no density height: sample mass {f(zeros)} (solid cyan), limiting mass max(0, 1 − 1/γ) = {f(law.atom)} (dashed amber).</li>}
   {marks.map((m,i)=><li key={i}><span style={{color:m.color}}>●</span> {m.description}</li>)}
  </ul>
  <p className="rmt-object-guide">Horizontal: eigenvalue λ from 0 to {f(xmax,2)}. Vertical: fraction of roots per unit λ from 0 to {f(ymax,2)}.{note?' '+note:''}</p>
 </div>;
}

// A block of cells: values[i][j] drawn as an addressed grid with an optional amber selection outline.
function Cells({x,y,values,cw,ch=26,color,selected=()=>false,title,rowLabels,digits=3}){
 return <g>{title&&<Label x={x} y={y-9} small>{title}</Label>}{values.map((row,i)=>row.map((v,j)=>{const on=selected(i,j);return <g key={i+':'+j}><rect x={x+j*cw} y={y+i*ch} width={cw} height={ch} fill={on?'#2a2516':'#14181c'} stroke={on?role.reference:'#4a535b'} strokeWidth={on?2.5:1}/><Label x={x+j*cw+cw/2} y={y+i*ch+ch/2+5} anchor="middle" color={color} small>{typeof v==='number'?f(zeroed(v),digits):v}</Label></g>;}))}{rowLabels&&rowLabels.map((r,i)=><Label key={i} x={x-5} y={y+i*ch+ch/2+5} anchor="end" color={role.axis} small>{r}</Label>)}</g>;
}
const cellWidth=(values,digits)=>Math.max(20,Math.max(...values.flat().map(v=>textWidth(typeof v==='number'?f(zeroed(v),digits):v))));
function Op({x,y,children}){return <Label x={x} y={y} anchor="middle">{children}</Label>;}

/**
 * A matrix acting on a vector, drawn as cell grids: matrix · column = output column.
 * The selected row, its weights and its output cell share an amber outline.
 * Narrow readers get two-decimal cells, then the vector and output under the matrix.
 */
export function MatrixVectorDrawing({matrix,vector,title,matrixName='X',vectorName='q',outputName='Xq',selectedRow,description}){
 const [ref,width]=useDrawingWidth(520),rows=matrix.length,cols=matrix[0].length,output=matrix.map(r=>r.reduce((s,v,j)=>s+v*vector[j],0)),ch=26,top=34,xM=22;
 const layout=digits=>{const cw=cellWidth(matrix,digits),vw=cellWidth([vector],digits),ow=cellWidth([output],digits);return {digits,cw,vw,ow,total:xM+cols*cw+16+vw+20+ow+4};};
 let L=layout(3);if(L.total>width)L=layout(2);
 const stacked=L.total>width,xV=stacked?xM+16:xM+cols*L.cw+16,yV=stacked?top+rows*ch+40:top+(rows-vector.length)*ch/2,xO=xV+L.vw+20,yO=stacked?yV:top;
 const h=stacked?yV+Math.max(rows,vector.length)*ch+12:top+Math.max(rows,vector.length)*ch+12,opY=(stacked?yV+Math.max(rows,vector.length)*ch/2:top+rows*ch/2)+5;
 const sel=selectedRow;
 return <div ref={ref} className="rmt-core-object">{title&&<p className="rmt-table-title">{title}</p>}
  <Scene title={title??'Matrix times vector'} description={description} width={width} height={h}>
   <Cells x={xM} y={top} values={matrix} cw={L.cw} ch={ch} color={role.sample} title={`${matrixName} (${rows}×${cols})`} rowLabels={matrix.map((_,i)=>i+1)} selected={i=>i===sel} digits={L.digits}/>
   <Op x={xV-9} y={stacked?yV+vector.length*ch/2+5:opY}>·</Op>
   <Cells x={xV} y={yV} values={vector.map(v=>[v])} cw={L.vw} ch={ch} color="#ded5bf" title={vectorName} selected={()=>sel!=null} digits={L.digits}/>
   <Op x={xO-10} y={opY}>=</Op>
   <Cells x={xO} y={yO} values={output.map(v=>[v])} cw={L.ow} ch={ch} color={role.sample} title={outputName} selected={i=>i===sel} digits={L.digits}/>
  </Scene>
 </div>;
}

/** Xᵀ (p×n) acting on an n-cell column returns p cells; then divide by n. */
export function TransposeReturnDrawing({matrix,vector,selectedRow=0,denominator}){
 const [ref,width]=useDrawingWidth(640),n=matrix.length,p=matrix[0].length,T=matrix[0].map((_,j)=>matrix.map(r=>r[j])),back=T.map(r=>r.reduce((s,v,i)=>s+v*vector[i],0)),ch=26,top=34,xT=24;
 const layout=digits=>{const cw=Math.max(18,Math.min(cellWidth(T,digits),(width-xT-4)/n)),vw=cellWidth([vector],digits),ow=cellWidth([back],digits),sw=cellWidth([back.map(v=>v/denominator)],digits);return {digits,cw,vw,ow,sw,wide:xT+n*cw+16+vw+16+ow+34+sw+4,line:16+vw+16+ow+34+sw+4};};
 let L=layout(3);const wide=L.wide<=width;if(!wide&&L.line>width)L=layout(2);
 const xV=wide?xT+n*L.cw+16:16,yV=wide?top:top+p*ch+44,tY=wide?top+(n-p)*ch/2:top,xO=xV+L.vw+16,oY=wide?tY:yV+(n-p)*ch/2,xS=xO+L.ow+34;
 const h=wide?top+n*ch+12:yV+n*ch+12,opY=oY+p*ch/2+5;
 return <div ref={ref} className="rmt-core-object">
  <Scene title="Transpose return from observation space to feature space" description={`Xᵀ with ${p} rows and ${n} columns multiplies the ${n}-cell column, returning ${p} feature cells; each is then divided by ${denominator}.`} width={width} height={h}>
   <Cells x={xT} y={tY} values={T} cw={L.cw} ch={ch} color={role.sample} title={`Xᵀ (${p}×${n})`} rowLabels={T.map((_,i)=>'f'+(i+1))} selected={i=>i===selectedRow} digits={L.digits}/>
   <Op x={xV-9} y={wide?top+n*ch/2+5:yV+n*ch/2+5}>·</Op>
   <Cells x={xV} y={yV} values={vector.map(v=>[v])} cw={L.vw} ch={ch} color={role.sample} title="Xq₊" selected={()=>true} digits={L.digits}/>
   <Op x={xO-8} y={opY}>=</Op>
   <Cells x={xO} y={oY} values={back.map(v=>[v])} cw={L.ow} ch={ch} color={role.sample} title="XᵀXq₊" selected={i=>i===selectedRow} digits={L.digits}/>
   <Op x={xO+L.ow+17} y={opY}>÷{denominator}</Op>
   <Cells x={xS} y={oY} values={back.map(v=>[v/denominator])} cw={L.sw} ch={ch} color={role.reference} title="Sq₊" selected={i=>i===selectedRow} digits={L.digits}/>
  </Scene>
 </div>;
}

/**
 * One coordinate per slot, drawn as a signed bar from a zero line, with an
 * optional dashed reference level (for example a removed mean). When slots
 * are too narrow for their value labels, the bars turn horizontal, one row each.
 */
export function VectorBars({title,values,labels,color=role.sample,reference,maximum,digits=3,description}){
 const [ref,width]=useDrawingWidth(480),n=values.length,max=maximum??Math.max(1e-9,...values.map(Math.abs),reference?Math.abs(reference.value):0);
 const names=values.map((_,i)=>String(labels?.[i]??i+1)),text=values.map(v=>Math.abs(v)<1e-12?'0':f(v,digits)),slot=(width-24)/n,vertical=slot>=Math.max(...text.map(textWidth))+6;
 let body,h;
 if(vertical){
  const left=12,half=58,mid=34+half,Y=v=>mid-v/max*half;h=mid+half+44;
  body=<><path d={`M${left},${mid} H${width-12}`} stroke={role.axis}/>{values.map((v,i)=>{const cx=left+slot*(i+.5),bw=Math.min(30,slot*.55),y=Y(v),zero=Math.abs(v)<1e-12;return <g key={i}>{zero?<circle cx={cx} cy={mid} r="3.5" fill={color}/>:<rect x={cx-bw/2} y={Math.min(y,mid)} width={bw} height={Math.abs(mid-y)} fill={color} opacity=".75"/>}<Label x={cx} y={v<0?y+16:y-6} anchor="middle" small>{text[i]}</Label><Label x={cx} y={h-10} anchor="middle" color={role.axis} small>{names[i]}</Label></g>;})}{reference&&<path d={`M${left},${Y(reference.value)} H${width-12}`} stroke={reference.color??role.reference} strokeDasharray="6 4" strokeWidth="2"/>}</>;
 }else{
  const nameW=Math.max(...names.map(textWidth)),valueW=Math.max(...text.map(textWidth)),x0=nameW+4,x1=width-valueW-4,mid=(x0+x1)/2,half=(x1-x0)/2-4,X=v=>mid+v/max*half,rh=24;h=n*rh+16;
  body=<><path d={`M${mid},6 V${h-6}`} stroke={role.axis}/>{values.map((v,i)=>{const y=10+i*rh,zero=Math.abs(v)<1e-12;return <g key={i}><Label x={nameW} y={y+14} anchor="end" color={role.axis} small>{names[i]}</Label>{zero?<circle cx={mid} cy={y+9} r="3.5" fill={color}/>:<rect x={Math.min(mid,X(v))} y={y+2} width={Math.abs(X(v)-mid)} height="15" fill={color} opacity=".75"/>}<Label x={width-2} y={y+14} anchor="end" small>{text[i]}</Label></g>;})}{reference&&<path d={`M${X(reference.value)},6 V${h-6}`} stroke={reference.color??role.reference} strokeDasharray="6 4" strokeWidth="2"/>}</>;
 }
 return <div ref={ref} className="rmt-core-object">{title&&<p className="rmt-table-title">{title}</p>}
  <Scene title={title??'Vector coordinates'} description={description??(title+': '+text.join(', '))} width={width} height={h}>{body}</Scene>
  {reference&&<p className="rmt-object-guide"><span style={{color:reference.color??role.reference}}>●</span> Dashed line: {reference.label}.</p>}
 </div>;
}
