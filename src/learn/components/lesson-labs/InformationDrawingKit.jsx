// Drawing kit for Mutual Information & Information Bottleneck.
// Every drawing measures its container width and the root font size, so SVG
// labels keep the reader's chosen text size and the geometry recomposes
// instead of shrinking at narrow widths or with enlarged text.
import {useLayoutEffect,useRef,useState} from 'react';
import {ink,number,Shape} from './InformationGeometry.jsx';

const PAGE='#050505';
export const labelInk={Y0:ink.amber,Y1:ink.blue,Y2:ink.lavender};
export const yColors=[ink.amber,ink.blue,ink.lavender,ink.coral,ink.neutral,'#eda579','#939deb','#ddc1d8'];
// Codewords are identities, not gaps: light and dark warm greys, always paired with
// their shapes (circle for even, diamond for odd index) and their written names.
export const codeColors=['#e2dccd','#9c968a','#c4bfb2','#78746c'];
const short=v=>{if(v===Infinity)return '∞';if(!Number.isFinite(v))return 'unavailable';const s=String(Number(v.toFixed(6)));return s.startsWith('0.')?s.slice(1):s.startsWith('-0.')?'−'+s.slice(2):s.replace('-','−');};
export {short};
const cellNumber=v=>{const t=String(Number(v.toFixed(3)));return t.startsWith('0.')?t.slice(1):t.startsWith('-0.')?'−'+t.slice(2):t.replace('-','−');};

export function useBox(){
  const ref=useRef(null),probe=useRef(null),[box,setBox]=useState({w:640,f:16});
  useLayoutEffect(()=>{
    const measure=()=>{const w=ref.current.getBoundingClientRect().width,f=parseFloat(getComputedStyle(document.documentElement).fontSize);setBox(old=>Math.abs(old.w-w)<.5&&old.f===f?old:{w,f});};
    const observer=new ResizeObserver(measure);observer.observe(ref.current);observer.observe(probe.current);measure();
    return()=>observer.disconnect();
  },[]);
  return [ref,probe,box];
}
const Probe=({probe})=><span ref={probe} className="ir-rem-probe" aria-hidden="true"/>;

// A key printed in reflowing HTML: colour swatch plus the written name.
export function Key({items}){return <div className="ir-key">{items.map(([color,text,dashed],i)=><span key={i}><i className={'ir-swatch'+(dashed?' ir-swatch-dashed':'')} style={{background:dashed?(/^#[0-9a-f]{6}$/i.test(color)?color+'40':'transparent'):color,borderColor:color}}/>{text}</span>)}</div>;}

// The joint law as an area. Rows have height p(row); a row is split by the
// conditional law of the column variable; cell area is the joint mass.
export function Mosaic({joint,rowNames,colNames,colors=yColors,cellColor,cellText,selectedRow=null,product=false,groups=null,maxRem=24,label,rowAxis='X',colAxis='Y',showKey=true,profile=null,profileMax=1,reference=null}){
  const [ref,probe,{w,f}]=useBox();
  const total=joint.flat().reduce((a,b)=>a+b,0),pRow=joint.map(r=>r.reduce((a,b)=>a+b,0)/total);
  const pCol=joint[0].map((_,j)=>joint.reduce((s,r)=>s+r[j],0)/total);
  const longest=Math.max(2,...(rowNames||joint.map((_,i)=>`${rowAxis}${i}`)).map(n=>String(n).length)),left=Math.max(3*f,longest*.5*f+1.1*f),top=profile?2.2*f:.4*f,avail=Math.max(0,w-left-.5*f),gapP=1.6*f,side=!profile||avail-gapP>=13*f,W=Math.max(Math.min(7*f,avail),Math.min(profile&&side?(avail-gapP)*.55:avail,maxRem*f)),P=!profile?0:side?Math.max(5*f,avail-gapP-W):Math.max(5*f,Math.min(avail,18*f)),H=Math.max(6*f,Math.min((profile?Math.max(W,12*f):W)*.72,15*f)),bottom=profile?2.4*f:.8*f;
  const px0=side?left+W+gapP:left,pdy=side?0:H+3.6*f,pScale=P/profileMax;
  let y=top;const rows=joint.map((r,i)=>{const h=pRow[i]*H,row={i,y,h,cells:[]};let x=left;r.forEach((v,j)=>{const cw=pRow[i]>0?(v/total)/pRow[i]*W:0;row.cells.push({j,x,cw,mass:v/total});x+=cw;});y+=h;return row;});
  const fill=(i,j)=>cellColor?cellColor(i,j):colors[j%colors.length];
  const textFor=(i,j,mass)=>cellText?cellText(i,j,mass):short(mass);
  // A row name is drawn only where it clears the name above it; thin rows between named ones stay unlabelled.
  let nameBottom=-Infinity;const showName=rows.map(r=>{if(r.h<=0)return false;const fz=r.h<1.1*f?.66*f:.82*f,y=r.y+r.h/2-(r.h>2*f?.15*f:-.3*f);if(y-.9*fz<nameBottom)return false;nameBottom=y+.35*fz;return true;});
  let cut=0;const cuts=pCol.slice(0,-1).map(p=>(cut+=p,left+cut*W));
  return <div ref={ref} className="ir-mosaic"><Probe probe={probe}/>
    <svg width={left+Math.max(W,profile&&!side?P:0)+(profile&&side?gapP+P:0)+.5*f} height={top+H+bottom+pdy} role="img" aria-label={label||`Joint law of ${rowAxis} and ${colAxis} drawn as areas`} style={{fontSize:.82*f}}>
      {profile&&<g>
        <text x={side?left:.2*f} y={1.2*f} fill="#aaa" fontSize={.74*f}>joint law: area = p(x,y)</text>
        <text x={px0} y={1.2*f+pdy} fill="#aaa" fontSize={.74*f}>{`width = H(${colAxis}|${rowAxis}=x)`}</text>
        {reference!==null&&<g><rect x={px0} y={top+pdy} width={reference*pScale} height={H} fill="none" stroke={ink.lavender} strokeWidth="1.6" strokeDasharray="5 4"/><text x={px0+reference*pScale} y={top+H+1.5*f+pdy} textAnchor="end" fill={ink.lavender} fontSize={.74*f}>{`H(${colAxis}) = ${short(reference)}`}</text></g>}
        {reference!==null&&rows.map(r=>r.h>0&&profile[r.i]!==null&&<rect key={'d'+r.i} x={px0+Math.min(profile[r.i],reference)*pScale} y={r.y+pdy} width={Math.abs(reference-profile[r.i])*pScale} height={r.h} fill={profile[r.i]<reference?ink.lavender:ink.coral} fillOpacity={profile[r.i]<reference?.45:.55}/>)}
        {rows.map(r=>r.h>0&&profile[r.i]!==null&&<g key={r.i}><rect x={px0} y={r.y+pdy} width={profile[r.i]*pScale} height={r.h} fill={ink.neutral} fillOpacity=".3" stroke={selectedRow===r.i?ink.amber:ink.neutral} strokeWidth={selectedRow===r.i?2.5:1.2}/>
          {r.h>1.35*f&&<text x={px0+.35*f} y={r.y+r.h/2+.3*f+pdy} fill={ink.neutral} fontSize={.74*f}>{short(profile[r.i])}</text>}</g>)}
        <line x1={px0} x2={px0+P} y1={top+H+.3*f+pdy} y2={top+H+.3*f+pdy} stroke="#777"/>{(reference===null||reference*pScale>(`H(${colAxis}) = ${short(reference)}`.length*.42+1.4)*f)&&<text x={px0} y={top+H+1.5*f+pdy} fill="#aaa" fontSize={.72*f}>0</text>}
      </g>}
      {rows.map(r=>r.h<=0?<g key={r.i}><line x1={left} x2={left+W} y1={r.y} y2={r.y} stroke="#777" strokeDasharray="2 3"/></g>:<g key={r.i}>
        {r.cells.map(c=>c.cw>0&&<g key={c.j}><rect x={c.x} y={r.y} width={c.cw} height={r.h} fill={fill(r.i,c.j)} fillOpacity=".86" stroke={PAGE} strokeWidth="1.5"/>
          </g>)}
        {showName[r.i]&&<text x={left-.5*f} y={r.y+r.h/2-(r.h>2*f?.15*f:-.3*f)} textAnchor="end" fill={ink.neutral} fontSize={r.h<1.1*f?.66*f:undefined}>{rowNames?.[r.i]??`${rowAxis}${r.i}`}</text>}
        {r.h>2*f&&<text x={left-.5*f} y={r.y+r.h/2+.95*f} textAnchor="end" fill="#aaa" fontSize={.72*f}>{short(pRow[r.i])}</text>}
      </g>)}
      {groups&&groups.map((g,k)=><rect key={k} x={g.x0*W+left} y={top+g.y0*H} width={(g.x1-g.x0)*W} height={(g.y1-g.y0)*H} fill="none" stroke={g.color||ink.neutral} strokeWidth="3" strokeDasharray={g.dashed?'6 4':undefined}/>)}
      {selectedRow!==null&&rows[selectedRow]?.h>0&&<rect x={left} y={rows[selectedRow].y} width={W} height={rows[selectedRow].h} fill="none" stroke={ink.amber} strokeWidth="3"/>}
      {/* Independence cuts pause around any cell value they would cross. */}
      {product&&cuts.map((x,k)=>{const stops=rows.flatMap(r=>r.h>1.35*f?r.cells.filter(c=>c.cw>2.6*f).map(c=>[c.x+.3*f,c.x+.6*f+String(textFor(r.i,c.j,c.mass)).length*.5*f,r.y+.25*f,r.y+1.55*f]):[]).filter(([p,q])=>x>p&&x<q).sort((p,q)=>p[2]-q[2]);let d='',at=top-.2*f;for(const [,,a,b] of stops){if(a>at)d+=`M${x} ${at}V${a}`;at=Math.max(at,b);}if(top+H+.4*f>at)d+=`M${x} ${at}V${top+H+.4*f}`;return <g key={k}><path d={d} fill="none" stroke={ink.neutral} strokeWidth="1.6" strokeDasharray="5 4"/></g>;})}
      {rows.map(r=>r.h>1.35*f&&r.cells.map(c=>c.cw>2.6*f&&<text key={`t${r.i}-${c.j}`} x={product?c.x+.45*f:c.x+c.cw/2} y={r.y+(product?1.25*f:r.h/2+.3*f)} textAnchor={product?'start':'middle'} fill="#111" fontWeight="600" stroke={fill(r.i,c.j)} strokeWidth={.3*f} paintOrder="stroke">{textFor(r.i,c.j,c.mass)}</text>))}
    </svg>
    {showKey&&<Key items={[...(colNames||joint[0].map((_,j)=>`${colAxis}${j}`)).map((n,j)=>[cellColor?yColors[j]:colors[j%colors.length],n]),...(product?[[ink.neutral,`dashed: where every row would split if ${rowAxis} and ${colAxis} were independent`,true]]:[])]}/>}
  </div>;
}

// Two-variable information diagram: H(X) from the left, H(Y) from the right,
// H(X,Y) spanning both; the overlap is I(X;Y).
export function InfoBars({hx,hy,hxy,x='X',y='Y',unit='bits',maxValue}){
  const [ref,probe,{w,f}]=useBox(),left=.2*f,W=Math.max(10*f,w-left-.4*f),scale=W/(maxValue||hxy),X=v=>left+v*scale,row=2.1*f,h=1.35*f;
  const mi=hx+hy-hxy,parts=[[0,hxy-hy,ink.neutral,`H(${x}|${y})`],[hxy-hy,hx,ink.lavender,`I(${x};${y})`],[hx,hxy,ink.neutral,`H(${y}|${x})`]];
  const fits=(a,b,text)=>(b-a)*scale>text.length*.5*f+.6*f;
  const bar=(r,a,b,color,text,dash)=><g><rect x={X(a)} y={.5*f+r*row} width={(b-a)*scale} height={h} fill={dash?'none':color} fillOpacity={dash?0:.28} stroke={color} strokeWidth="1.8" strokeDasharray={dash?'5 4':undefined}/>{fits(a,b,text)&&<text x={X(a)+.4*f} y={.5*f+r*row+.95*f} fill={ink.neutral}>{text}</text>}</g>;
  return <div ref={ref} className="ir-infobars"><Probe probe={probe}/><svg width="100%" height={.5*f+5*row} role="img" aria-label={`Information diagram: H(${x})=${short(hx)}, H(${y})=${short(hy)}, H(${x},${y})=${short(hxy)}, I(${x};${y})=${short(mi)} ${unit}`} style={{fontSize:.8*f}}>
    {bar(0,0,hxy,ink.neutral,`H(${x},${y}) = ${short(hxy)}`,true)}
    {bar(1,0,hx,'#d8d8d2',`H(${x}) = ${short(hx)}`)}
    {bar(2,hxy-hy,hxy,'#9a9a94',`H(${y}) = ${short(hy)}`)}
    {parts.map(([a,b,c,t],k)=><g key={k}><rect x={X(a)} y={.5*f+3*row} width={Math.max(0,(b-a)*scale)} height={h} fill={c} fillOpacity={k===1?.75:.16} stroke={c} strokeWidth="1.4"/>{fits(a,b,t)&&<text x={X(a)+.4*f} y={.5*f+3*row+.95*f} fill={k===1?'#111':ink.neutral} fontWeight={k===1?600:400}>{t}</text>}</g>)}
    {/* The overlap guides pause where a bar label sits on their line. */}
    {[hxy-hy,hx].map((v,k)=>{const x0=X(v),hit=(r,a,t)=>fits(a,r===1?hx:hxy,t)&&x0>X(a)+.2*f&&x0<X(a)+.6*f+t.length*.5*f;let d='',at=.3*f+row;[[1,0,`H(${x}) = ${short(hx)}`],[2,hxy-hy,`H(${y}) = ${short(hy)}`]].forEach(([r,a,t])=>{if(hit(r,a,t)){const y0=.5*f+r*row;if(y0>at)d+=`M${x0} ${at}V${y0}`;at=y0+h;}});d+=`M${x0} ${at}V${.5*f+3*row+h}`;return <path key={k} d={d} fill="none" stroke={ink.lavender} strokeDasharray="3 3"/>;})}
    <text x={X(0)} y={.5*f+4*row+.9*f} fill="#aaa" fontSize={.72*f}>0</text><text x={X(maxValue||hxy)} y={.5*f+4*row+.9*f} textAnchor="end" fill="#aaa" fontSize={.72*f}>{short(maxValue||hxy)} {unit}</text>
  </svg><Key items={parts.map(([a,b,c,t])=>[c,`${t} = ${short(b-a)} ${unit}`])}/></div>;
}

// Horizontal stacked bars on one declared scale.
// rows: [{name, start?, total?, note?, segments:[{value,color,label,text?,dashed?}]}]
// refs: [{value,label}] draws dashed reference lines across every row.
// A label that has no room beside its bar, and every zero value, is written on
// a note line under that row, so nothing is clipped or printed over a name.
export function Stacks({rows,max,unit='bits',low=0,label,keyItems,refs=[],ticks}){
  const [ref,probe,{w,f}]=useBox(),needed=Math.max(...rows.map(r=>r.name.length))*.5*f+.8*f,stacked=w<30*f||needed>11*f,left=stacked?.2*f:needed,W=Math.max(8*f,w-left-.6*f),scale=W/(max-low),X=v=>left+(v-low)*scale,h=1.3*f;
  const tw=t=>(String(t).length+1)*.48*f,right=left+W+.5*f;
  const plan=rows.map(r=>{let at=r.start??0;const notes=[],last=r.segments.length-1,segs=r.segments.map((s,k)=>{const a=at,b=at+s.value;at=b;
      if(s.value===0){notes.push({text:`${s.label} = 0`,color:ink.neutral});return {s,a,b,zero:true};}
      const wd=Math.abs(b-a)*scale,txt=s.text??`${s.label} ${short(s.value)}`,fits=wd>tw(txt);
      if(fits||k!==last||r.total)return {s,a,b,txt,fits};
      const ox=b>=a?X(b)+.35*f:X(b)-.35*f,ok=b>=a?ox+tw(txt)<=right:ox-tw(txt)>=left;
      if(!ok)notes.push({text:txt,color:ink.neutral});return {s,a,b,txt,fits,out:ok?{x:ox,anchor:b>=a?'start':'end'}:null};});
    if(r.note)notes.push({text:r.note,color:ink.neutral});
    const start=r.start??0;let total=null;
    if(r.total){const fwd=at>=start,ox=fwd?X(at)+.35*f:X(at)-.35*f,ok=fwd?ox+tw(r.total)<=right:ox-tw(r.total)>=left;if(ok)total={x:ox,anchor:fwd?'start':'end'};else notes.push({text:r.total,color:ink.amber,bold:true});}
    // Wrap the note items into lines that fit the drawing width.
    const lines=[[]];let used=0;const cw=.44*f,room=Math.max(8*f,w-left-.4*f);
    notes.forEach((n,k)=>{(k?['·',...n.text.split(' ')]:n.text.split(' ')).forEach(word=>{const need=(word.length+1)*cw;if(used+need>room&&lines[lines.length-1].length){lines.push([]);used=0;}lines[lines.length-1].push({...n,text:word});used+=need;});});
    return {segs,notes,lines:notes.length?lines:[],total};});
  // A stacked row name longer than the drawing wraps onto several lines above its bar.
  const nameLines=rows.map(r=>{if(!stacked)return [r.name];const room=Math.max(6,Math.floor((w-left-.4*f)/(.5*f))),out=[''];r.name.split(' ').forEach(word=>{const k=out.length-1;if(out[k]&&out[k].length+1+word.length>room)out.push(word);else out[k]+=(out[k]?' ':'')+word;});return out;});
  let cursor=0;const layout=rows.map((r,i)=>{const top=cursor,y0=top+(stacked?(.2+1.15*nameLines[i].length)*f:.4*f),ny=y0+h+.95*f;cursor=y0+h+plan[i].lines.length*1.15*f+(plan[i].lines.length?.1*f:0)+(stacked?.75*f:.6*f);return {top,y0,ny};});
  const tickY=cursor+(refs.length?1.5:1.1)*f,height=tickY+.5*f,tickValues=[];
  (ticks||[low,max]).forEach(v=>{const prev=tickValues[tickValues.length-1];if(prev===undefined||X(v)-X(prev)>=2.4*f)tickValues.push(v);});
  // The last tick carries the unit and is end-anchored; drop middle ticks it would cover.
  const tickW=t=>String(t).length*.42*f,lastText=v=>`${short(v)}${unit?` ${unit}`:''}`;
  while(tickValues.length>2){const v=tickValues[tickValues.length-1],p=tickValues[tickValues.length-2];if(X(v)-tickW(lastText(v))>=X(p)+tickW(short(p))/2+.4*f)break;tickValues.splice(tickValues.length-2,1);}
  // Zero and reference guides pause wherever they would cross a row name, a value, a total or a note line.
  const textBoxes=layout.flatMap(({y0,ny},i)=>{const {segs,lines,total}=plan[i],row=[y0+.1*f,y0+h-.05*f],out=[];
    out.push(stacked?[left,left+Math.max(...nameLines[i].map(tw)),y0-.2*f-1.15*f*nameLines[i].length,y0-.15*f]:[left-.5*f-tw(rows[i].name),left-.5*f,y0+.1*f,y0+h]);
    segs.forEach(g=>{if(g.fits){const x0=X(Math.min(g.a,g.b))+.35*f;out.push([x0,x0+tw(g.txt),...row]);}if(g.out)out.push(g.out.anchor==='start'?[g.out.x,g.out.x+tw(g.txt),...row]:[g.out.x-tw(g.txt),g.out.x,...row]);});
    if(total)out.push(total.anchor==='start'?[total.x,total.x+tw(rows[i].total),...row]:[total.x-tw(rows[i].total),total.x,...row]);
    lines.forEach((line,j)=>out.push([left,left+line.reduce((t,n)=>t+(n.text.length+1)*.44*f,0),ny+j*1.15*f-.8*f,ny+j*1.15*f+.25*f]));
    return out;});
  const guide=x=>{let d='',at=0;for(const [,,a,b] of textBoxes.filter(([p,q])=>x>p-3&&x<q+3).sort((p,q)=>p[2]-q[2])){if(a>at)d+=`M${x} ${at}V${a}`;at=Math.max(at,b);}if(cursor>at)d+=`M${x} ${at}V${cursor}`;return d;};
  return <div ref={ref} className="ir-stacks"><Probe probe={probe}/><svg width="100%" height={height} role="img" aria-label={label||rows.map(r=>`${r.name}: ${r.segments.map(s=>`${s.label} ${short(s.value)}`).join(', ')}`).join('; ')} style={{fontSize:.8*f}}>
    {low<0&&<path d={guide(X(0))} fill="none" stroke="#777" strokeDasharray="2 3"/>}
    {refs.map((r,k)=><g key={'r'+k}><path d={guide(X(r.value))} fill="none" stroke={ink.neutral} strokeDasharray="5 4"/><text x={X(r.value)+.3*f} y={cursor+.2*f} fill={ink.neutral} fontSize={.72*f}>{r.label}</text></g>)}
    {rows.map((r,i)=>{const {y0,ny}=layout[i],{segs,lines,total}=plan[i];return <g key={i}>
      <text x={stacked?left:left-.5*f} y={stacked?y0-.4*f-(nameLines[i].length-1)*1.15*f:y0+.95*f} textAnchor={stacked?'start':'end'} fill={ink.neutral}>{nameLines[i].map((line,j)=><tspan key={j} x={stacked?left:left-.5*f} dy={j?1.15*f:0}>{line}</tspan>)}</text>
      {segs.map(({s,a,b,txt,fits,out,zero},k)=>{
        if(zero)return <line key={k} x1={X(a)} x2={X(a)} y1={y0-.15*f} y2={y0+h+.15*f} stroke={s.color} strokeWidth="2"/>;
        const x0=X(Math.min(a,b)),wd=Math.abs(b-a)*scale;
        return <g key={k}><rect x={x0} y={y0} width={wd} height={h} fill={s.dashed?'none':s.color} fillOpacity={s.dashed?0:.55} stroke={s.color} strokeWidth="1.6" strokeDasharray={s.dashed?'5 4':undefined}/>
          {fits&&<text x={x0+.35*f} y={y0+.95*f} fill={s.dashed?ink.neutral:'#111'} fontWeight="600">{txt}</text>}
          {out&&<text x={out.x} y={y0+.95*f} textAnchor={out.anchor} fill={ink.neutral}>{txt}</text>}</g>;})}
      {total&&<text x={total.x} y={y0+.95*f} textAnchor={total.anchor} fill={ink.amber} fontWeight="600">{r.total}</text>}
      {lines.map((line,j)=><text key={'n'+j} x={left} y={ny+j*1.15*f} fontSize={.74*f}>{line.map((n,k)=><tspan key={k} fill={n.color} fontWeight={n.bold?600:400}>{(k?' ':'')+n.text}</tspan>)}</text>)}
    </g>;})}
    {tickValues.map((v,k)=><text key={k} x={X(v)} y={tickY} textAnchor={k===tickValues.length-1?'end':k===0?'start':'middle'} fill="#aaa" fontSize={.72*f}>{short(v)}{k===tickValues.length-1&&unit?` ${unit}`:''}</text>)}
  </svg><Key items={keyItems||[...new Map(rows.flatMap(r=>r.segments.map(s=>[s.label,[s.color,s.label,s.dashed]]))).values()]}/></div>;
}

// Route one edge in flow coordinates (u runs along the flow, v across it).
// The usual S-curve is kept unless it would pass through another node; then
// the edge leaves its node into the gap beyond it, runs along a free channel
// between the blocking nodes and enters its target from the gap before it.
// Rectangles are {u0,u1,v0,v1,vc}; lanes spreads edges that share a channel.
function routeEdge(a,b,others,forward,f,span,lanes){
  const s=forward?1:-1,gap=.35*f,u1=forward?a.u1+gap:a.u0-gap,u2=forward?b.u0-gap:b.u1+gap,m=(u1+u2)/2;
  const pad=.25*f,inside=(u,v)=>others.some(o=>u>o.u0-pad&&u<o.u1+pad&&v>o.v0-pad&&v<o.v1+pad);
  const bez=t=>{const k=1-t;return [k*k*k*u1+3*k*k*t*m+3*k*t*t*m+t*t*t*u2,k*k*k*a.vc+3*k*k*t*a.vc+3*k*t*t*b.vc+t*t*t*b.vc];};
  const clear=Array.from({length:41},(_,i)=>bez(i/40)).every(([u,v])=>!inside(u,v));
  const uExit=(forward?a.u1:a.u0)+s*.7*f,uEnter=(forward?b.u0:b.u1)-s*.7*f;
  if(clear||(uEnter-uExit)*s<=0)return {pts:null,d:`M${u1} ${a.vc}C${m} ${a.vc} ${m} ${b.vc} ${u2} ${b.vc}`,end:[u2,b.vc],mid:[(u1+u2)/2,(a.vc+b.vc)/2]};
  const bMid=(b.u0+b.u1)/2,lo=Math.min(uExit,bMid),hi=Math.max(uExit,bMid),block=others.filter(o=>o.u1>lo&&o.u0<hi).map(o=>[o.v0-.45*f,o.v1+.45*f]).sort((p,q)=>p[0]-q[0]);
  const free=[];let at=0;for(const [p,q] of block){if(p>at)free.push([at,p]);at=Math.max(at,q);}if(at<span)free.push([at,span]);
  const target=(a.vc+b.vc)/2,best=free.filter(([p,q])=>q-p>.3*f).map(([p,q])=>[p,q,Math.min(Math.max(target,p+.3*f),q-.3*f)]).sort((x,y)=>Math.abs(x[2]-a.vc)+Math.abs(x[2]-b.vc)-Math.abs(y[2]-a.vc)-Math.abs(y[2]-b.vc))[0];
  if(!best)return {pts:null,d:`M${u1} ${a.vc}C${m} ${a.vc} ${m} ${b.vc} ${u2} ${b.vc}`,end:[u2,b.vc],mid:[(u1+u2)/2,(a.vc+b.vc)/2]};
  const key=Math.round(best[0]),n=lanes[key]=(lanes[key]??-1)+1,dir=best[2]-best[0]>best[1]-best[2]?-1:1,v=Math.min(Math.max(best[2]+dir*n*.3*f,best[0]+.2*f),best[1]-.2*f);
  // Arrive from the side at mid-height, so the edge visibly comes from its
  // channel rather than from the node just before the target; a channel that
  // runs over the target enters from the front as usual.
  if(v>b.v0-gap&&v<b.v1+gap){const pts=[[u1,a.vc],[uExit,a.vc],[uExit,v],[u2,v]];return {pts,end:[u2,v],dir:[s,0],mid:[(uExit+u2)/2,v]};}
  const side=v<b.vc?b.v0-gap:b.v1+gap,lo2=Math.min(v,side),hi2=Math.max(v,side);
  if(!others.some(o=>bMid>o.u0-pad&&bMid<o.u1+pad&&o.v1>lo2&&o.v0<hi2)){const pts=[[u1,a.vc],[uExit,a.vc],[uExit,v],[bMid,v],[bMid,side]];return {pts,end:[bMid,side],dir:[0,v<b.vc?1:-1],mid:[(uExit+bMid)/2,v]};}
  // A sibling stands between the channel and the target: enter from the front through the gap before it.
  const pts=[[u1,a.vc],[uExit,a.vc],[uExit,v],[uEnter,v],[uEnter,b.vc],[u2,b.vc]];
  return {pts,end:[u2,b.vc],dir:[s,0],mid:[(uExit+uEnter)/2,v]};
}

// Named nodes in reflowing HTML, joined by measured SVG curves. columns:
// [[{id,label,color,shape,sub}]]; edges: [{from,to,label,color,dashed,t}].
// sub is a string or an array of lines; each line stays unbroken.
// The graph is drawn left to right when its columns fit. Otherwise it is drawn
// top to bottom, and a layer too wide for one line wraps onto several rows;
// edges are routed around nodes. Only a single node wider than the page
// scrolls. Labels never shrink.
const subLines=n=>n.sub===undefined?[]:Array.isArray(n.sub)?n.sub:[n.sub];
export function Graph({columns,edges,label,minColumnRem=8.5,arrows=true}){
  const outer=useRef(null),ref=useRef(null),probe=useRef(null),nodes=useRef({}),[layout,setLayout]=useState({avail:640,w:640,f:16,h:0,anchors:{},squeezed:null,tooWide:null});
  const {f,anchors}=layout,availRem=layout.avail/f;
  const chars=t=>String(t).replace(/\u200b/g,'').length,est=n=>Math.max(chars(n.label)*.53,...subLines(n).map(s=>Math.min(chars(s)*.45,Array.isArray(n.sub)?12:8)))+(n.shape?2:1.4);
  const horizNeed=Math.max(columns.length*minColumnRem,columns.reduce((sum,c)=>sum+Math.max(...c.map(est)),0))+(columns.length-1)*3.6;
  // A horizontal layout whose measured width exceeds the box falls back to vertical at that width.
  const vertical=availRem<horizNeed||layout.squeezed===layout.avail;
  // Only a vertical layout whose measured width still exceeds the box scrolls.
  const overflow=vertical&&layout.tooWide===layout.avail;
  useLayoutEffect(()=>{
    const measure=()=>{const box=ref.current.getBoundingClientRect(),avail=outer.current.clientWidth,ff=parseFloat(getComputedStyle(document.documentElement).fontSize),next={};
      for(const [id,node] of Object.entries(nodes.current)){if(!node)continue;const r=node.getBoundingClientRect();next[id]={l:r.left-box.left,r:r.right-box.left,t:r.top-box.top,b:r.bottom-box.top,cx:(r.left+r.right)/2-box.left,cy:(r.top+r.bottom)/2-box.top};}
      const wide=ref.current.scrollWidth>avail+1,squeezed=!vertical&&wide?avail:null,tooWide=vertical&&wide?avail:null;
      setLayout(old=>{const keep=old.squeezed===avail?avail:squeezed,keepWide=old.tooWide===avail?avail:tooWide;return JSON.stringify(old.anchors)===JSON.stringify(next)&&old.w===box.width&&old.avail===avail&&old.f===ff&&old.h===box.height&&old.squeezed===keep&&old.tooWide===keepWide?old:{avail,w:box.width,f:ff,h:box.height,anchors:next,squeezed:keep,tooWide:keepWide};});};
    const observer=new ResizeObserver(measure);observer.observe(outer.current);observer.observe(ref.current);observer.observe(probe.current);Object.values(nodes.current).forEach(n=>n&&observer.observe(n));measure();
    return()=>observer.disconnect();
  },[columns.length,vertical,JSON.stringify(columns.map(c=>c.map(n=>n.label+subLines(n).join('|'))))]);
  const column={};columns.forEach((c,k)=>c.forEach(n=>{column[n.id]=k;}));
  // Flow coordinates: u = y and v = x when vertical, u = x and v = y otherwise.
  const flow=r=>vertical?{u0:r.t,u1:r.b,v0:r.l,v1:r.r,vc:r.cx}:{u0:r.l,u1:r.r,v0:r.t,v1:r.b,vc:r.cy};
  const toXY=([u,v])=>vertical?[v,u]:[u,v],lanes={};
  const path=e=>{const a=anchors[e.from],b=anchors[e.to];if(!a||!b)return null;
    const forward=column[e.to]>column[e.from],others=Object.entries(anchors).filter(([id])=>id!==e.from&&id!==e.to).map(([,r])=>flow(r));
    const r=routeEdge(flow(a),flow(b),others,forward,f,vertical?layout.w:layout.h,lanes),s=forward?1:-1;
    let d=r.d;if(r.pts){d='M'+r.pts.map(p=>toXY(p).join(' ')).join('L');}
    else if(vertical){const [[x1,y1],[x2,y2]]=[toXY([forward?a.b+.35*f:a.t-.35*f,a.cx]),toXY(r.end)],mm=(y1+y2)/2;d=`M${x1} ${y1}C${x1} ${mm} ${x2} ${mm} ${x2} ${y2}`;}
    const p0=r.pts?null:toXY([forward?(vertical?a.b:a.r)+.35*f:(vertical?a.t:a.l)-.35*f,flow(a).vc]),p1=r.pts?null:toXY(r.end);
    const at=t=>r.pts?toXY(r.mid):[p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t];
    return {d,end:toXY(r.end),dir:r.dir?toXY(r.dir):vertical?[0,s]:[s,0],mid:at(e.t??.5),at,fixed:!!r.pts||e.t!==undefined};};
  // Edge labels sit beside their own edge, never on a stroke: try points along the
  // edge (midpoint first), on either side, and keep the first box that clears every
  // drawn edge, node and label already placed. If none clears, the label falls back
  // to the edge itself, masked by its page-coloured halo.
  // A label that still finds no clear place sits on its own edge, and every edge is drawn with a gap under it.
  const paths=edges.map(path),labelAt=[],labelBoxes=[],inline=[];
  const sample=d=>{const n=(d.match(/-?[\d.]+(?:e-?\d+)?/g)||[]).map(Number),pts=[];for(let k=0;k+1<n.length;k+=2)pts.push([n[k],n[k+1]]);
    if(d.includes('C')&&pts.length===4){const [a,b,c,e]=pts;return Array.from({length:61},(_,j)=>{const t=j/60,k=1-t;return [k*k*k*a[0]+3*k*k*t*b[0]+3*k*t*t*c[0]+t*t*t*e[0],k*k*k*a[1]+3*k*k*t*b[1]+3*k*t*t*c[1]+t*t*t*e[1]];});}
    return pts.slice(1).flatMap((q,j)=>{const a=pts[j],len=Math.hypot(q[0]-a[0],q[1]-a[1]),m=Math.max(2,Math.ceil(len/3));return Array.from({length:m+1},(_,k)=>[a[0]+(q[0]-a[0])*k/m,a[1]+(q[1]-a[1])*k/m]);});};
  const strokes=paths.flatMap(p=>p?sample(p.d):[]),nodeBoxes=Object.values(anchors).map(r=>({x0:r.l,x1:r.r,y0:r.t,y1:r.b}));
  const hits=(box,list)=>list.some(b=>b.x0<box.x1&&box.x0<b.x1&&b.y0<box.y1&&box.y0<b.y1);
  const gapped=(pts,list)=>{let d='',pen=false;for(const [x,y] of pts){const inside=list.some(b=>x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1);if(inside){pen=false;continue;}d+=(pen?'L':'M')+x+' '+y;pen=true;}return d;};
  edges.forEach((e,i)=>{const p=paths[i];if(!p||e.label===undefined)return;const w=chars(e.label)*.45*f+.3*f,h=.9*f;
    const ts=[.5,.32,.68,.2,.8,.4,.6,.12,.88],own=sample(p.d),along=t=>p.fixed?own[Math.round(t*(own.length-1))]:p.at(t);
    const near=q=>own.reduce((b,s,j)=>Math.hypot(s[0]-q[0],s[1]-q[1])<Math.hypot(own[b][0]-q[0],own[b][1]-q[1])?j:b,0);
    const candidates=ts.flatMap(t=>{const q=along(t),j=near(q),a=own[Math.max(0,j-2)],b=own[Math.min(own.length-1,j+2)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,s=own[j];
      // Offset so the nearest box edge clears the stroke by .3 of the label size.
      const off=Math.abs(nx)*(w/2)+Math.abs(ny)*(h/2)+.3*f;return [0,.6*f,1.3*f].flatMap(more=>[[s[0]+nx*(off+more),s[1]+ny*(off+more)],[s[0]-nx*(off+more),s[1]-ny*(off+more)]]);});
    const fits=q=>{const box={x0:q[0]-w/2,x1:q[0]+w/2,y0:q[1]-h/2,y1:q[1]+h/2};return box.x0>=0&&box.x1<=layout.w&&box.y0>=0&&box.y1<=layout.h&&!hits(box,labelBoxes)&&!hits(box,nodeBoxes)&&!strokes.some(([x,y])=>x>box.x0-2&&x<box.x1+2&&y>box.y0-2&&y<box.y1+2);};
    let best=candidates.find(fits);
    if(!best){const inside=q=>[Math.min(Math.max(q[0],w/2),layout.w-w/2),Math.min(Math.max(q[1],h/2),layout.h-h/2)],options=ts.map(t=>inside(along(t)));best=options.find(q=>!hits({x0:q[0]-w/2,x1:q[0]+w/2,y0:q[1]-h/2,y1:q[1]+h/2},labelBoxes))||options[0];inline[i]={x0:best[0]-w/2-.15*f,x1:best[0]+w/2+.15*f,y0:best[1]-h/2-.1*f,y1:best[1]+h/2+.1*f};}
    labelBoxes.push({x0:best[0]-w/2,x1:best[0]+w/2,y0:best[1]-h/2,y1:best[1]+h/2});labelAt[i]=best;});
  return <div ref={outer} className={'ir-graph-scroll'+(overflow?' ir-graph-overflow':'')} role={overflow?'region':undefined} tabIndex={overflow?0:undefined} aria-label={overflow?`${label}; scroll horizontally to see the whole graph`:undefined}>
    {overflow&&<p className="ir-scroll-cue">Scroll sideways to see the whole graph.</p>}
    <div ref={ref} className={'ir-graph'+(vertical?' ir-graph-vertical':'')} style={{'--ir-columns':columns.length,minWidth:overflow?'max-content':undefined}} role="group" aria-label={label}>
    <Probe probe={probe}/>
    <svg className="ir-graph-edges" width={layout.w} height={layout.h} aria-hidden="true" style={{fontSize:.78*f}}>
      {edges.map((e,i)=>{const p=paths[i];if(!p)return null;const c=e.color||ink.neutral,[x,y]=p.end,[dx,dy]=p.dir,s=.38*f;return <g key={i}>
        <path d={(()=>{const list=inline.filter(Boolean),pts=sample(p.d);return list.length&&pts.some(([x,y])=>list.some(b=>x>b.x0&&x<b.x1&&y>b.y0&&y<b.y1))?gapped(pts,list):p.d;})()} data-from={e.from} data-to={e.to} fill="none" stroke={c} strokeWidth={e.weight?1.2+3*e.weight:2} strokeDasharray={e.dashed?'5 4':undefined} strokeOpacity=".9"/>
        {arrows&&<path d={`M${x-dx*s-dy*s*.6} ${y-dy*s-dx*s*.6}L${x} ${y}L${x-dx*s+dy*s*.6} ${y-dy*s+dx*s*.6}`} fill="none" stroke={c} strokeWidth="1.8"/>}
        {e.label!==undefined&&<text x={labelAt[i][0]} y={labelAt[i][1]+.3*f} textAnchor="middle" fill={c} stroke={PAGE} strokeWidth={.35*f} paintOrder="stroke" fontWeight="600">{e.label}</text>}
      </g>;})}
    </svg>
    {columns.map((c,k)=><div key={k} className="ir-graph-column">{c.map(n=><div key={n.id} data-node={n.id} ref={el=>{nodes.current[n.id]=el;}} className={'ir-node'+(n.selected?' ir-node-selected':'')} style={{borderColor:n.color||'#666'}}>
      <span className="ir-node-head">{n.shape&&<svg width={.9*f} height={.9*f} aria-hidden="true"><Shape x={.45*f} y={.45*f} radius={.24*f} color={n.color||ink.neutral} shape={n.shape}/></svg>}<span style={{color:n.color||ink.neutral}}>{n.label}</span></span>{subLines(n).map((s,k)=><small key={k} className={Array.isArray(n.sub)?'ir-sub-line':undefined}>{s}</small>)}</div>)}</div>)}
  </div></div>;
}

// Arrays drawn as cell grids with named axes. grids: [{name, rows, cols, values?, rowAxis, colAxis, highlight}]
export function CellGrid({name,rows,cols,values,rowAxis,colAxis,highlight=[],colorRows}){
  const [ref,probe,{w,f}]=useBox(),cell=Math.min(2.7*f,Math.max(1.6*f,(w-3.5*f)/Math.max(cols,1))),left=2.4*f,top=1.4*f;
  return <div ref={ref} className="ir-cellgrid"><Probe probe={probe}/><p className="ir-grid-title">{name} [{rows}×{cols}]</p><svg width={left+cols*cell+.5*f} height={top+rows*cell+.6*f} role="img" aria-label={`${name}: ${rows} by ${cols} array, rows ${rowAxis}, columns ${colAxis}`} style={{fontSize:.74*f}}>
    <text x={left} y={.9*f} fill="#aaa">{colAxis} →</text>
    <text x={.2*f} y={top+.9*f} fill="#aaa">{rowAxis}</text><text x={.2*f} y={top+1.9*f} fill="#aaa">↓</text>
    {Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>{const hl=highlight.some(([a,b])=>a===i&&b===j),v=values?.[i]?.[j];return <g key={`${i}-${j}`}><rect x={left+j*cell} y={top+i*cell} width={cell} height={cell} fill={colorRows?colorRows[i]:'#1a1a1a'} fillOpacity={colorRows?.25:1} stroke={hl?ink.amber:'#666'} strokeWidth={hl?2.5:1}/>{v!==undefined&&cell>2.2*f&&<text x={left+j*cell+cell/2} y={top+i*cell+cell/2+.28*f} textAnchor="middle" fill={ink.neutral}>{typeof v==='number'?cellNumber(v):v}</text>}</g>;}))}
  </svg></div>;
}

// A three-axis array drawn as stacked slabs: each slab is a rows×cols grid,
// and successive slabs along the third axis are offset up and to the right.
export function SlabStack({name,rows,cols,slabs,values,rowAxis,colAxis,slabAxis,slabNames}){
  const [ref,probe,{w,f}]=useBox(),cell=Math.min(2.5*f,Math.max(1.7*f,(w-6*f)/Math.max(cols,1))),dx=1.3*f,dy=1.1*f,left=2.4*f,top=.6*f+dy*(slabs-1);
  const width=left+cols*cell+dx*(slabs-1)+.6*f,height=top+rows*cell+1.6*f;
  const slabBox=k=>({x0:left+k*dx,x1:left+k*dx+cols*cell,y0:top-k*dy,y1:top-k*dy+rows*cell});
  const visibleEdges=(x,y,k)=>{const cover=Array.from({length:k},(_,n)=>slabBox(n)),run=(fixed,a,b,horizontal)=>{let parts=[[a,b]];for(const c of cover){const inside=horizontal?fixed>c.y0&&fixed<c.y1:fixed>c.x0&&fixed<c.x1;if(!inside)continue;const [lo,hi]=horizontal?[c.x0,c.x1]:[c.y0,c.y1];parts=parts.flatMap(([p,q])=>[[p,Math.min(q,lo)],[Math.max(p,hi),q]]).filter(([p,q])=>q-p>.5);}return parts.map(([p,q])=>horizontal?`M${p} ${fixed}H${q}`:`M${fixed} ${p}V${q}`).join('');};return run(y,x,x+cell,true)+run(y+cell,x,x+cell,true)+run(x,y,y+cell,false)+run(x+cell,y,y+cell,false);};
  return <div ref={ref} className="ir-cellgrid"><Probe probe={probe}/><p className="ir-grid-title">{name} [{rows}×{cols}×{slabs}]<br/><span>front: {slabNames?.[0]??`${slabAxis}0`} · behind: {slabNames?.slice(1).join(', ')??''}</span></p><svg width={width} height={height} role="img" aria-label={`${name}: ${rows} by ${cols} by ${slabs} array; axes ${rowAxis}, ${colAxis}, ${slabAxis}`} style={{fontSize:.74*f}}>
    <text x={.2*f} y={top+.9*f} fill="#aaa">{rowAxis}</text><text x={.2*f} y={top+1.9*f} fill="#aaa">↓</text>
    <text x={left} y={top+rows*cell+.0*f+.7*f} fill="#aaa" dy={.2*f}>{colAxis} →</text>
    {/* A slab behind draws only the edges no nearer slab covers, so no hidden edge runs under a front value. */}
    {Array.from({length:slabs},(_,k)=>slabs-1-k).map(k=>{const ox=left+k*dx,oy=top-k*dy,front=k===0;return <g key={k}>
      {Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>{const v=values?.[k]?.[i]?.[j];return <g key={`${i}-${j}`}>{front?<rect x={ox+j*cell} y={oy+i*cell} width={cell} height={cell} fill="#1c1c1c" stroke="#8a8a85"/>:<><rect x={ox+j*cell} y={oy+i*cell} width={cell} height={cell} fill="#141414"/><path d={visibleEdges(ox+j*cell,oy+i*cell,k)} fill="none" stroke="#5a5a56"/></>}{front&&v!==undefined&&<text x={ox+j*cell+cell/2} y={oy+i*cell+cell/2+.28*f} textAnchor="middle" fill={ink.neutral}>{typeof v==='number'?cellNumber(v):v}</text>}</g>;}))}
      </g>;})}
  </svg></div>;
}
