import {useId,useLayoutEffect,useRef,useState} from 'react';
import {ink,number,Plot,Shape} from './RateDistortionGeometry.jsx';
import {binaryEntropy,gaussianDensity} from '../../data/rate-distortion-reading-models.js';

// Canonical constructions drawn as objects: the XOR and adder backward test channels,
// two-input binary channels with branch probabilities, the conditional-mean message
// and the Jensen chord. All lengths are in root-text units so labels scale with text.
function useBox(){
 const ref=useRef(null),[size,setSize]=useState({w:520,f:16});
 useLayoutEffect(()=>{const n=ref.current,check=()=>{const w=n.getBoundingClientRect().width,f=parseFloat(getComputedStyle(document.documentElement).fontSize);setSize(old=>Math.abs(old.w-w)<.5&&old.f===f?old:{w,f});},o=new ResizeObserver(check);o.observe(n);o.observe(document.documentElement);check();return()=>o.disconnect();},[]);
 return [ref,Math.max(240,size.w),size.f];
}
function Marker({id,color}){return <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={color}/></marker>;}
const lines=(x,y,f,items,props={})=><text x={x} y={y} {...props}>{items.map((v,i)=><tspan key={i} x={x} dy={i?1.1*f:0}>{v}</tspan>)}</text>;

// X̂ and an error variable enter one operator node; the operator's output is the source X.
export function Combine({op,left,below,out,description,errorColor=ink.lavender}){
 const [ref,w,f]=useBox(),uid=useId().replaceAll(':',''),cx=w/2,cy=3.2*f,r=.95*f,xl=1.4*f,xr=w-1.4*f,ey=7.6*f,h=9.7*f,longest=items=>Math.max(...items.map(v=>String(v).length))*.62,
  // Labels shrink (never below 12 px) only when the column is too narrow for the side labels to stay apart.
  fs=Math.max(12,Math.min(.85*f,(w-2.4*f)/(longest(left)+longest(out)),(cx-1.1*f)/longest(below)));
 return <div ref={ref} className="rd-plot"><svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={description} style={{fontSize:fs}}>
  <defs><Marker id={`rdc-n-${uid}`} color={ink.neutral}/><Marker id={`rdc-e-${uid}`} color={errorColor}/></defs>
  <line x1={xl+.6*f} y1={cy} x2={cx-r-.15*f} y2={cy} stroke={ink.neutral} strokeWidth="2" markerEnd={`url(#rdc-n-${uid})`}/>
  <line x1={cx+r} y1={cy} x2={xr-.75*f} y2={cy} stroke={ink.neutral} strokeWidth="2" markerEnd={`url(#rdc-n-${uid})`}/>
  <line x1={cx} y1={ey-.6*f} x2={cx} y2={cy+r+.15*f} stroke={errorColor} strokeWidth="2" strokeDasharray="5 4" markerEnd={`url(#rdc-e-${uid})`}/>
  <circle cx={xl} cy={cy} r={.5*f} fill={ink.neutral}/>
  <circle cx={xr} cy={cy} r={.5*f} fill={ink.neutral}/>
  <circle cx={cx} cy={ey} r={.5*f} fill={errorColor}/>
  <circle cx={cx} cy={cy} r={r} fill={ink.surface} stroke={ink.neutral} strokeWidth="2"/>
  <text x={cx} y={cy+.42*f} textAnchor="middle" fill={ink.neutral} style={{fontSize:1.25*f}}>{op}</text>
  {lines(xl-.5*f,1.05*f,fs/.85,left,{fill:ink.neutral})}
  {lines(xr+.5*f,1.05*f,fs/.85,out,{fill:ink.neutral,textAnchor:'end'})}
  {lines(cx-.9*f,ey-.05*f,fs/.85,below,{fill:errorColor,textAnchor:'end'})}
 </svg></div>;
}

// Two source/destination values joined by four branches. Straight branches keep the value;
// dashed crossed branches flip it. Each branch carries its probability and joint mass.
// Below 22 root-text units the branch labels shorten and the joint masses move to a reflowing key.
export function BinaryChannel({title,leftName,rightName,leftMass,rightMass,branch,short,joint,description,cross='⊕'}){
 const [ref,w,f]=useBox(),uid=useId().replaceAll(':',''),narrow=w<22*f,fs=.82*f,xl=1.9*f,xr=w-1.9*f,shift=narrow?1.1*f:0,y0=4.4*f+shift,y1=12.6*f+shift,ys=[y0,y1],h=15.4*f+shift,r=.5*f,colors=[ink.amber,ink.blue],mid=w/2;
 const edge=(a,b)=>{const color=colors[a],dashed=a!==b,x1=xl+r+.1*f,x2=xr-r-.35*f;return <line key={`${a}${b}`} x1={x1} y1={ys[a]} x2={x2} y2={ys[b]+(a===b?0:(a<b?-1:1)*.2*f)} stroke={color} strokeWidth={dashed?2:2.4} strokeDasharray={dashed?'6 4':undefined} markerEnd={`url(#rdc-${a}-${uid})`}/>;};
 const label=(a,b)=>{const p=narrow?(short||branch)[a][b]:branch[a][b],text=narrow?[p]:[p,`joint ${number(joint[a][b])}`];if(a===b)return <text key={'l'+a} x={mid} y={a?y1-.45*f:y0-.45*f} textAnchor="middle" fill={colors[a]}>{text.join(' · ')}</text>;return <g key={'l'+a+b}>{lines(xl-.6*f,a?(narrow?y1-2.6*f:y1-3.35*f):(narrow?y0+3*f:y0+2.2*f),f,text,{fill:colors[a]})}</g>;};
 return <div ref={ref} className="rd-plot"><svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={description} style={{fontSize:fs}}>
  <defs>{colors.map((c,i)=><Marker key={i} id={`rdc-${i}-${uid}`} color={c}/>)}</defs>
  <text x={xl-.6*f} y={1.1*f} fill={ink.neutral}>{title[0]}</text><text x={xr+.6*f} y={1.1*f+shift} fill={ink.neutral} textAnchor="end">{title[1]}</text>
  {[0,1].map(a=>[0,1].map(b=>edge(a,b)))}
  {cross&&<><circle cx={mid} cy={(y0+y1)/2} r={.62*f} fill={ink.surface} stroke={ink.lavender} strokeWidth="1.6"/><text x={mid} y={(y0+y1)/2+.33*f} textAnchor="middle" fill={ink.lavender}>{cross}</text></>}
  {[0,1].map(a=>[0,1].map(b=>label(a,b)))}
  {[0,1].map(v=><g key={'n'+v}><Shape x={xl} y={ys[v]} radius={r} color={colors[v]} shape={v?'diamond':'circle'}/><Shape x={xr} y={ys[v]} radius={r} color={colors[v]} shape={v?'diamond':'circle'}/>
   <text x={xl-.6*f} y={v?y1+1.75*f:y0-1.55*f} fill={colors[v]}>{`${leftName}=${v} · ${number(leftMass[v])}`}</text>
   <text x={xr+.6*f} y={v?y1+1.75*f:y0-1.55*f} fill={colors[v]} textAnchor="end">{`${rightName}=${v} · ${number(rightMass[v])}`}</text></g>)}
 </svg>{narrow&&<div className="rd-key">{[0,1].flatMap(a=>[0,1].map(b=><span key={`${a}${b}`} style={{color:colors[a]}}>{`${leftName}=${a} → ${rightName}=${b} (${a===b?'solid':'dashed'}): ${branch[a][b]}, joint ${number(joint[a][b])}`}</span>))}</div>}</div>;
}

// Gaussian adder: independent X̂ and E densities enter "+" and the source density leaves it.
// All three panels share the horizontal scale [-12, 12] and the vertical scale [0, .3].
export function GaussianAdder({parts,description}){
 const [ref,w,f]=useBox(),uid=useId().replaceAll(':',''),narrow=w<22*f,gap=1.6*f,pw=Math.min(15*f,(w-gap-.4*f)/2),fs=narrow?Math.max(12,Math.min(.82*f,pw/6.2)):.82*f,ph=4.2*f,top=(narrow?3.6:2.5)*f,lx=[w/2-gap/2-pw,w/2+gap/2],ox=w/2-pw/2,plusY=top+ph+(narrow?3.6:4.6)*f,r=.9*f,outTop=plusY+r+(narrow?6.1:5)*f,h=outTop+ph+2.1*f;
 const panel=(x0,y0,{variance,color,name})=>{const X=v=>x0+(v+12)/24*pw,Y=v=>y0+ph-v/.3*ph,sd=Math.sqrt(variance),pts=Array.from({length:121},(_,i)=>{const v=-12+24*i/120;return `${i?'L':'M'}${X(v).toFixed(2)},${Y(gaussianDensity(v,0,variance)).toFixed(2)}`;}).join('');
  // A narrow column puts the distribution on its own line so each name stays inside the drawing.
  const nameLines=narrow?name.split(/ (?=N\()/):[name];
  return <g key={name}><text x={x0} y={y0-1.25*f-(nameLines.length-1)*1.05*f} fill={color}>{nameLines.map((part,i)=><tspan key={i} x={x0} dy={i?1.05*f:0}>{part}</tspan>)}</text><text x={x0} y={y0-.2*f} fill={ink.neutral}>{`sd ${number(sd,4)}`}</text><path d={`M${x0} ${y0+ph}H${x0+pw}`} stroke="#777"/><path d={pts} fill="none" stroke={color} strokeWidth="2.2"/><line x1={X(-sd)} y1={y0+ph} x2={X(sd)} y2={y0+ph} stroke={color} strokeWidth="5"/>{[-12,0,12].map(v=><g key={v}><line x1={X(v)} y1={y0+ph} x2={X(v)} y2={y0+ph+.3*f} stroke="#777"/><text x={X(v)} y={y0+ph+1.25*f} textAnchor={v<0?'start':v>0?'end':'middle'} fill="#bbb">{v===0?'0':v<0?'−12':'12'}</text></g>)}</g>;};
 const [a,b,c]=parts,from=i=>[lx[i]+pw/2,top+ph+1.6*f];
 return <div ref={ref} className="rd-plot"><svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={description} style={{fontSize:fs}}>
  <defs>{parts.map((p,i)=><Marker key={i} id={`rdg-${i}-${uid}`} color={p.color}/>)}</defs>
  {panel(lx[0],top,a)}{panel(lx[1],top,b)}
  {[a,b].map((p,i)=>{const [x1,y1]=from(i),dx=w/2-x1,dy=plusY-y1,len=Math.hypot(dx,dy),x2=w/2-dx/len*(r+.15*f),y2=plusY-dy/len*(r+.15*f);return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.color} strokeWidth="2" strokeDasharray={i?'6 4':undefined} markerEnd={`url(#rdg-${i}-${uid})`}/>{!narrow&&<text x={i?x1+.5*f:x1-.5*f} y={y1+1.1*f} textAnchor={i?'start':'end'} fill={p.color}>{`variance ${number(p.variance)}`}</text>}</g>;})}
  <circle cx={w/2} cy={plusY} r={r} fill={ink.surface} stroke={ink.neutral} strokeWidth="2"/><text x={w/2} y={plusY+.45*f} textAnchor="middle" fill={ink.neutral} style={{fontSize:1.3*f}}>+</text>
  <line x1={w/2} y1={plusY+r} x2={w/2} y2={outTop-(narrow?3.25:2.2)*f} stroke={c.color} strokeWidth="2.4" markerEnd={`url(#rdg-2-${uid})`}/>
  {lines(w/2+.8*f,plusY+r+1.3*f,f,narrow?[`${number(a.variance)} + ${number(b.variance)}`,`= ${number(c.variance)}`]:['variances add:',`${number(a.variance)} + ${number(b.variance)} = ${number(c.variance)}`],{fill:c.color})}
  {panel(ox,outTop,c)}
 </svg></div>;
}

// Two equally likely signs send one shared message Z; the decoder returns their mean 0.
export function SharedMessage({description}){
 const [ref,w,f]=useBox(),uid=useId().replaceAll(':',''),narrow=w<22*f,fs=.85*f,boxW=Math.min(13*f,w-2*f),boxY=1.2*f,boxH=(narrow?3.4:2.4)*f,lineY=boxY+boxH+6.4*f,X=v=>w/2+v*(w/2-1.8*f)/2,h=lineY+(narrow?5.4:4.4)*f;
 const up=(v,color)=><line x1={X(v)} y1={lineY-.65*f} x2={w/2+v*boxW*.32} y2={boxY+boxH+.25*f} stroke={color} strokeWidth="2.2" markerEnd={`url(#rds-${v>0?'b':'a'}-${uid})`}/>;
 return <div ref={ref} className="rd-plot"><svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={description} style={{fontSize:fs}}>
  <defs><Marker id={`rds-a-${uid}`} color={ink.amber}/><Marker id={`rds-b-${uid}`} color={ink.blue}/><Marker id={`rds-n-${uid}`} color={ink.neutral}/></defs>
  <rect x={w/2-boxW/2} y={boxY} width={boxW} height={boxH} fill={ink.surface} stroke={ink.neutral} strokeWidth="1.6"/>
  {lines(w/2,boxY+1.55*f,f,narrow?['message Z','(same for both)']:['message Z (same for both)'],{fill:ink.neutral,textAnchor:'middle'})}
  {up(-1,ink.amber)}{up(1,ink.blue)}
  <line x1={w/2} y1={boxY+boxH} x2={w/2} y2={lineY-.75*f} stroke={ink.neutral} strokeWidth="2" strokeDasharray="3 4" markerEnd={`url(#rds-n-${uid})`}/>
  <line x1={X(-2)} y1={lineY} x2={X(2)} y2={lineY} stroke="#888"/>
  {[-2,-1,0,1,2].map(v=><line key={v} x1={X(v)} y1={lineY-.25*f} x2={X(v)} y2={lineY+.25*f} stroke="#888"/>)}
  <Shape x={X(-1)} y={lineY} radius={.42*f} color={ink.amber}/><Shape x={X(1)} y={lineY} radius={.42*f} color={ink.blue}/><Shape x={X(0)} y={lineY} radius={.42*f} color={ink.neutral} shape="diamond"/>
  {lines(X(-1),lineY+1.6*f,f,['X = −1','prob .5'],{fill:ink.amber,textAnchor:'middle'})}
  {lines(X(0),lineY+(narrow?4.2:1.6)*f,f,narrow?['x̂ = 0 = E[X | Z]']:['x̂ = 0','= E[X | Z]'],{fill:ink.neutral,textAnchor:'middle'})}
  {lines(X(1),lineY+1.6*f,f,['X = +1','prob .5'],{fill:ink.blue,textAnchor:'middle'})}
 </svg></div>;
}

// Jensen's step on the convex fair binary frontier: the chord lies above the curve.
export const jensenFixture={low:.02,high:.3};
export function JensenChord(){
 const R=d=>1-binaryEntropy(d),{low,high}=jensenFixture,mean=(low+high)/2,chord=(R(low)+R(high))/2;
 return <><Plot domain={[0,.5]} range={[0,1]} xLabel="Coordinate distortion Dᵢ · wrong-bit fraction" yLabel="Rate R(D) · bits/source bit (fair bits)" description="Two coordinate budgets on the convex fair binary frontier, the chord between them and the frontier at their mean">{({x,y,f,curve,line,mark})=><>{curve(R,'amber',0,.5)}{line([low,R(low)],[high,R(high)],'blue',{strokeDasharray:'6 4'})}{line([mean,R(mean)],[mean,chord],'lavender',{strokeDasharray:'2 3'})}{mark([low,R(low)],{color:'blue',label:'D₁',dx:.5,dy:.2,anchor:'start'})}{mark([high,R(high)],{color:'blue',label:'D₂',dx:0,dy:-.7})}{/* Beside the diamond when it fits; otherwise on two right-aligned lines above the chord, which falls away to the right, joined to the diamond by a short blue leader that runs above the chord and stops before the word. */ x(mean)+(.5+13*.5*.875)*f<=x(.5)+.4*f?mark([mean,chord],{color:'blue',shape:'diamond',label:'mean of rates',dx:.5,dy:-.4,anchor:'start'}):<>{mark([mean,chord],{color:'blue',shape:'diamond'})}<line x1={x(mean)+.5*f} y1={y(chord)-.4*f} x2={x(.5)+.4*f-3*f} y2={y(chord)-.85*f} stroke={ink.blue} strokeWidth="1.5"/><text x={x(.5)+.4*f} y={y(chord)-1.8*f} textAnchor="end" fill={ink.blue}>mean of</text><text x={x(.5)+.4*f} y={y(chord)-.6*f} textAnchor="end" fill={ink.blue}>rates</text></>}{mark([mean,R(mean)],{color:'amber',selected:true,label:'R(D̄)',dx:-.3,dy:1.6})}</>}</Plot>
 <p>Amber curve: the fair binary frontier 1−H₂(D). Two coordinates have expected distortions D₁={low} and D₂={high}, at rates {number(R(low),4)} and {number(R(high),4)}. The dashed blue chord joins them; its midpoint, the blue diamond, is their average rate {number(chord,4)}. Directly below it, the ringed amber point is the frontier at the average distortion D̄={number(mean)}, rate {number(R(mean),4)}. The dotted lavender gap is what convexity guarantees: the average of the rates is at least the rate at the average distortion.</p></>;
}
