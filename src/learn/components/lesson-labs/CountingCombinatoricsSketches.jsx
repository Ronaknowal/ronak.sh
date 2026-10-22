import {useId} from 'react';
import {choiceFibers,enumerateAllocations} from '../../data/counting-combinatorics-models.js';

// Colours follow the mathematics visual vocabulary: amber = selected object/result,
// pale neutral = fixed reference, cyan dashed = comparison. Person colours are the
// lesson's identity hues for A–G; residue/cycle hues are named in each caption.
export const K={amber:'#d7ad62',cyan:'#84becb',rose:'#d890a0',pale:'#ded5bf',grey:'#aaa69c',dim:'#77736b',lilac:'#baa4e8',bg:'#292826',text:'#ece8df',dark:'#1d1c1a'};
export const personColour={A:'#e2b66b',B:'#8bc4d0',C:'#eee0bb',D:'#e1a0af',E:'#bbb1d5',F:'#c2c3c6',G:'#cbb7a5'};
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',SUB='₀₁₂₃₄₅₆₇₈₉';
export const sup=n=>String(n).split('').map(d=>SUP[d]??d).join('');
export const sub=n=>String(n).split('').map(d=>SUB[d]??d).join('');
export const xPow=j=>j===0?'1':j===1?'x':`x${sup(j)}`;
const braces=letters=>'{'+[...letters].join(',')+'}';
const safeId=id=>id.replace(/[^a-zA-Z0-9]/g,'');

export function Svg({label,w,h,max,children}){return <svg className="cc-scene cc-sketch" viewBox={`0 0 ${w} ${h}`} style={max?{maxWidth:max}:undefined} role="img" aria-label={label}><title>{label}</title>{children}</svg>;}
export function T({x,y,children,size=17,fill=K.text,anchor='middle',weight}){return <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight} className="cc-svg-text">{children}</text>;}
export function Arrow({x1,y1,x2,y2,stroke=K.grey,dash,width=1.6,head=8}){const a=Math.atan2(y2-y1,x2-x1),p=s=>`${x2-head*Math.cos(a+s)},${y2-head*Math.sin(a+s)}`;return <g><line x1={x1} y1={y1} x2={x2-head*0.6*Math.cos(a)} y2={y2-head*0.6*Math.sin(a)} stroke={stroke} strokeWidth={width} strokeDasharray={dash}/><path d={`M${x2},${y2}L${p(0.42)}L${p(-0.42)}Z`} fill={stroke}/></g>;}

/* Descriptions → outcomes: each ordered two-cell chip is joined to the outcome it describes. */
export function FiberMap({labels=4,repeats=false,rememberOrder=false}){
  const s=choiceFibers(labels,2,repeats);
  const groups=rememberOrder?s.descriptions.map(d=>({key:d.join(''),members:[d]})):s.fibers;
  const maxSize=Math.max(...groups.map(g=>g.members.length));
  const row=34,top=46;let i=0;
  const placed=groups.map(g=>{const ys=g.members.map(()=>top+(i++)*row+row/2);return {...g,ys,cy:(ys[0]+ys[ys.length-1])/2};});
  const h=top+i*row+12;
  const label=`${s.descriptions.length} ordered descriptions joined to ${groups.length} outcomes; incoming counts ${groups.map(g=>g.members.length).join(', ')}`;
  return <Svg label={label} w={360} h={h} max="25rem">
    <T x={72} y={24} size={15} fill={K.grey}>{rememberOrder?'ordered words':repeats?'first · second':'lead · helper'}</T>
    <T x={262} y={24} size={15} fill={K.grey}>{rememberOrder?'kept words':'outcomes'}</T>
    <T x={330} y={24} size={15} fill={K.grey}>size</T>
    {placed.map(g=>{const odd=!s.uniform&&!rememberOrder&&g.members.length===maxSize,ry=Math.max(14,g.members.length*row/2-4);
      return <g key={g.key}>
        {g.members.map((m,j)=>{const y=g.ys[j],dy=(y-g.cy)*0.5,ex=262-48*Math.sqrt(Math.max(0,1-(dy/ry)**2));return <g key={j}>
          <rect x={38} y={y-13} width={32} height={26} rx={4} fill={K.bg} stroke={K.amber} strokeWidth={1.8}/>
          <rect x={72} y={y-13} width={32} height={26} rx={4} fill={K.bg} stroke={K.dim} strokeWidth={1.4}/>
          <T x={54} y={y+6} fill={personColour[m[0]]}>{m[0]}</T>
          <T x={88} y={y+6} fill={personColour[m[1]]}>{m[1]}</T>
          <line x1={106} y1={y} x2={ex} y2={g.cy+dy} stroke={K.grey} strokeWidth={1.5}/>
        </g>;})}
        <ellipse cx={262} cy={g.cy} rx={48} ry={ry} fill={odd?'rgba(215,173,98,.13)':'none'} stroke={odd?K.amber:K.pale} strokeWidth={odd?2.4:1.4}/>
        <T x={262} y={g.cy+6}>{rememberOrder?g.key:braces(g.key)}</T>
        <circle cx={330} cy={g.cy} r={13} fill={K.bg} stroke={odd?K.amber:K.grey} strokeWidth={1.5}/>
        <T x={330} y={g.cy+5} size={15}>{g.members.length}</T>
      </g>;})}
  </Svg>;
}

/* Stars and bars: station bins above, the slot word below, a bracket from each run of stars to its station. */
export function StarsBars({values,minimums=values.map(()=>0)}){
  const k=values.length,n=values.reduce((a,b)=>a+b,0)+k-1,slot=34,w=Math.max(360,n*slot+40),x0=(w-n*slot)/2;
  const slots=[],runs=[];
  values.forEach((v,i)=>{const start=slots.length;for(let j=0;j<v;j++)slots.push({kind:'star',reserved:j<minimums[i]});runs.push({start,len:v});if(i<k-1)slots.push({kind:'bar'});});
  const bars=slots.flatMap((s,i)=>s.kind==='bar'?[i+1]:[]);
  const binW=(w-40)/k,binTop=34,binH=74,slotY=166,perRow=Math.max(1,Math.floor((binW-28)/20));
  const label=`Stars and bars: ${values.map((v,i)=>`${'ABCDEF'[i]} gets ${v}`).join(', ')}; the word has ${n} slots and the bars sit in slots ${bars.join(' and ')}`;
  return <Svg label={label} w={w} h={236} max={`${Math.round(w/14.4)}rem`}>
    {values.map((v,i)=>{const bx=20+i*binW+6,bw=binW-12;return <g key={i}>
      <T x={bx+bw/2} y={24} size={16} fill={K.pale}>{`${'ABCDEF'[i]}: ${v}`}</T>
      <rect x={bx} y={binTop} width={bw} height={binH} rx={6} fill="none" stroke={K.dim} strokeWidth={1.5}/>
      {Array.from({length:v},(_,j)=>{const cx=bx+16+(j%perRow)*20,cy=binTop+16+Math.floor(j/perRow)*20,res=j<minimums[i];return <circle key={j} cx={cx} cy={cy} r={res?8:7} fill={K.pale} stroke={res?K.amber:'none'} strokeWidth={res?3:0}/>;})}
      {v===0&&<T x={bx+bw/2} y={binTop+binH/2+6} size={15} fill={K.grey}>empty</T>}
    </g>;})}
    {runs.map((r,i)=>{const bx=20+i*binW+6+(binW-12)/2,by=binTop+binH,yb=slotY-10;
      if(!r.len){const x=x0+r.start*slot;return <g key={i}><line x1={x} y1={yb-4} x2={x} y2={yb+8} stroke={K.grey} strokeWidth={2}/><line x1={x} y1={yb-4} x2={bx} y2={by} stroke={K.grey} strokeWidth={1.3} strokeDasharray="4 4"/></g>;}
      const a=x0+r.start*slot+5,b=x0+(r.start+r.len)*slot-5,m=(a+b)/2;
      return <g key={i}><path d={`M${a},${yb+7}V${yb}H${b}V${yb+7}`} fill="none" stroke={K.grey} strokeWidth={1.6}/><line x1={m} y1={yb} x2={bx} y2={by} stroke={K.grey} strokeWidth={1.3}/></g>;})}
    {slots.map((s,i)=>{const sx=x0+i*slot;return <g key={i}>
      <rect x={sx+2} y={slotY} width={slot-4} height={34} rx={4} fill={s.kind==='bar'?'rgba(215,173,98,.12)':K.bg} stroke={s.kind==='bar'?K.amber:K.dim} strokeWidth={s.kind==='bar'?2.2:1.2}/>
      <T x={sx+slot/2} y={slotY+24} size={19} fill={s.kind==='bar'?K.amber:K.pale}>{s.kind==='bar'?'|':'★'}</T>
      <T x={sx+slot/2} y={slotY+56} size={14} fill={K.grey}>{i+1}</T>
    </g>;})}
  </Svg>;
}

/* One small allocation: three bins, the reserved first token ringed. */
export function MiniAllocation({free}){
  const values=free.map(v=>v+1);
  return <Svg label={`Free tokens (${free.join(',')}) plus one reserved token each gives (${values.join(',')})`} w={180} h={92}>
    {values.map((v,i)=>{const bx=10+i*56;return <g key={i}>
      <rect x={bx} y={6} width={48} height={50} rx={5} fill="none" stroke={K.dim} strokeWidth={1.3}/>
      <T x={bx+24} y={52} size={13} fill={K.grey}>{'ABC'[i]}</T>
      {Array.from({length:v},(_,j)=><circle key={j} cx={bx+12+(j%3)*12} cy={18+Math.floor(j/3)*14} r={j===0?5.5:5} fill={K.pale} stroke={j===0?K.amber:'none'} strokeWidth={j===0?2.4:0}/>)}
    </g>;})}
    <T x={90} y={82} size={15}>{`(${free.join(',')}) → (${values.join(',')})`}</T>
  </Svg>;
}

/* All allocations of a total among three stations as a triangular lattice. */
export function CapSimplex({total=5,cap=3}){
  const A=[180,46],B=[42,284],Cc=[318,284];
  const pts=enumerateAllocations(total,[total,total,total]).map(t=>({t,x:(t[0]*A[0]+t[1]*B[0]+t[2]*Cc[0])/total,y:(t[0]*A[1]+t[1]*B[1]+t[2]*Cc[1])/total,bad:t.findIndex(v=>v>cap)}));
  const regions=[0,1,2].map(j=>{const g=pts.filter(p=>p.bad===j),cx=g.reduce((s,p)=>s+p.x,0)/g.length,cy=g.reduce((s,p)=>s+p.y,0)/g.length;return g.map(p=>`${cx+(p.x-cx)*1.9},${cy+(p.y-cy)*1.9}`).join(' ');});
  const legal=pts.filter(p=>p.bad<0).length;
  return <Svg label={`All ${pts.length} allocations of ${total} tokens to A, B, C as a triangle of dots; ${pts.length-legal} exceed capacity ${cap} in three corner groups of three, ${legal} legal`} w={360} h={330} max="24rem">
    <polygon points={[A,B,Cc].map(p=>p.join(',')).join(' ')} fill="none" stroke={K.dim} strokeWidth={1.2}/>
    {regions.map((r,j)=><polygon key={j} points={r} fill="rgba(216,144,160,.08)" stroke={K.rose} strokeWidth={1.6} strokeDasharray="5 4"/>)}
    {pts.map(p=><circle key={p.t.join('')} cx={p.x} cy={p.y} r={8} fill={p.bad<0?K.amber:K.bg} stroke={p.bad<0?K.amber:K.rose} strokeWidth={2}/>)}
    <T x={180} y={20} size={16}>A holds all 5: (5,0,0)</T>
    <T x={42} y={318} size={16} anchor="start">(0,5,0)</T>
    <T x={318} y={318} size={16} anchor="end">(0,0,5)</T>
    <T x={232} y={92} size={15} fill={K.rose} anchor="start">A ≥ 4</T>
    <T x={20} y={226} size={15} fill={K.rose} anchor="start">B ≥ 4</T>
    <T x={340} y={226} size={15} fill={K.rose} anchor="end">C ≥ 4</T>
  </Svg>;
}

const committees5=(()=>{const out=[],L='ABCDE';for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<5;c++)out.push(L[a]+L[b]+L[c]);return out;})();
/* Double counting: the same 30 chaired committees arranged by committee, then by chair. */
export function ChairGrids(){
  const sel=(com,ch)=>com==='ACE'&&ch==='C';
  return <div className="cc-comparison">
    <Svg label="Thirty chaired committees: ten committee rows, three possible chairs in each row; committee ACE with chair C is outlined" w={230} h={334} max="17rem">
      <T x={14} y={22} size={15} fill={K.grey} anchor="start">committee</T><T x={150} y={22} size={15} fill={K.grey}>chair</T>
      {committees5.map((com,i)=>{const y=38+i*29;return <g key={com}>
        <T x={14} y={y+18} size={16} anchor="start">{com}</T>
        {[...com].map((ch,j)=><g key={ch}><rect x={92+j*42} y={y} width={38} height={25} rx={3} fill={personColour[ch]} fillOpacity={0.24} stroke={sel(com,ch)?'#ffffff':K.dim} strokeWidth={sel(com,ch)?2.8:1}/><T x={111+j*42} y={y+18} size={15} fill={personColour[ch]}>{ch}</T></g>)}
      </g>;})}
    </Svg>
    <Svg label="The same thirty cells regrouped by chair: five chair columns of six companion pairs; chair C with companions A and E is outlined" w={340} h={232} max="23rem">
      <T x={14} y={22} size={15} fill={K.grey} anchor="start">chair, then its companion pair</T>
      {[...'ABCDE'].map((ch,i)=>{const others=[...'ABCDE'].filter(v=>v!==ch),pairs=[];for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)pairs.push(others[a]+others[b]);const x=14+i*64;return <g key={ch}>
        <T x={x+28} y={50} size={17} fill={personColour[ch]} weight={600}>{ch}</T>
        {pairs.map((p,j)=>{const on=ch==='C'&&p==='AE';return <g key={p}><rect x={x} y={60+j*28} width={56} height={24} rx={3} fill={personColour[ch]} fillOpacity={0.24} stroke={on?'#ffffff':K.dim} strokeWidth={on?2.8:1}/><T x={x+28} y={77+j*28} size={15}>{p}</T></g>;})}
      </g>;})}
    </Svg>
  </div>;
}

/* Pascal split: triples of A–F as six-dot strips, split by whether F is chosen. */
export function PascalStrips(){
  const L='ABCDEF',triples=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)triples.push(L[a]+L[b]+L[c]);
  const cols=[triples.filter(t=>!t.includes('F')),triples.filter(t=>t.includes('F'))];
  return <Svg label="Twenty three-person selections from A to F drawn as dot strips: ten without F, ten with F; erasing F from the second column leaves a pair from A to E" w={360} h={330} max="25rem">
    <T x={84} y={20} size={15} fill={K.grey}>F absent: 10</T><T x={274} y={20} size={15} fill={K.grey}>F present: 10</T>
    {cols.map((col,c)=>{const x0=24+c*190;return <g key={c}>
      {[...L].map((ch,j)=><T key={ch} x={x0+j*22} y={46} size={14} fill={personColour[ch]}>{ch}</T>)}
      {col.map((t,i)=>{const y=66+i*26;return <g key={t}>{[...L].map((ch,j)=>{const on=t.includes(ch),isF=ch==='F';return <circle key={ch} cx={x0+j*22} cy={y} r={8} fill={on?(isF?K.amber:K.pale):'none'} stroke={on?(isF?K.amber:K.pale):K.dim} strokeWidth={1.4} strokeDasharray={!on&&isF&&c===0?'3 3':undefined}/>;})}</g>;})}
    </g>;})}
  </Svg>;
}

/* A two-by-two grid route with its last step emphasised. */
export function GridPathMini({steps}){
  const pts=[[0,0]];for(const s of steps){const [x,y]=pts[pts.length-1];pts.push(s==='R'?[x+1,y]:[x,y+1]);}
  const X=x=>22+x*38,Y=y=>98-y*38,last=pts.slice(-2),body=pts.slice(0,-1);
  return <Svg label={`Route ${steps}; last step ${steps.at(-1)==='R'?'right':'up'}`} w={120} h={136}>
    {[0,1,2].map(j=><g key={j}><line x1={X(0)} x2={X(2)} y1={Y(j)} y2={Y(j)} stroke={K.dim} strokeOpacity={0.6}/><line x1={X(j)} x2={X(j)} y1={Y(0)} y2={Y(2)} stroke={K.dim} strokeOpacity={0.6}/></g>)}
    <polyline points={body.map(([x,y])=>`${X(x)},${Y(y)}`).join(' ')} fill="none" stroke={K.pale} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"/>
    <polyline points={last.map(([x,y])=>`${X(x)},${Y(y)}`).join(' ')} fill="none" stroke={K.amber} strokeWidth={5} strokeLinecap="round"/>
    <circle cx={X(0)} cy={Y(0)} r={4} fill={K.pale}/><circle cx={X(2)} cy={Y(2)} r={5} fill={K.amber}/>
    <T x={60} y={128} size={16}>{steps}</T>
  </Svg>;
}

/* (1+x)³ as a three-level choice tree whose eight leaves are grouped by their power of x. */
export function BinomialTree(){
  const leaves=Array.from({length:8},(_,m)=>[m&4?'x':'1',m&2?'x':'1',m&1?'x':'1']);
  const ly=i=>44+i*30,mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const lvl=[[{y:mean(leaves.map((_,i)=>ly(i))),t:''}],[0,1].map(j=>({y:mean([0,1,2,3].map(k=>ly(4*j+k))),t:j?'x':'1'})),[0,1,2,3].map(j=>({y:(ly(2*j)+ly(2*j+1))/2,t:j%2?'x':'1'})),leaves.map((l,i)=>({y:ly(i),t:l[2]}))];
  const xs=[24,86,148,210],powers=leaves.map(l=>l.filter(v=>v==='x').length);
  const bucketY=[0,1,2,3].map(k=>mean(powers.flatMap((p,i)=>p===k?[ly(i)]:[]))),bucketN=[0,1,2,3].map(k=>powers.filter(p=>p===k).length);
  return <Svg label="Choice tree for (1+x) cubed: each of factors A, B, C contributes 1 or x; the eight leaves group into x to the 0, 1, 2, 3 with sizes 1, 3, 3, 1" w={430} h={276} max="30rem">
    {['A','B','C'].map((f,i)=><T key={f} x={xs[i+1]} y={20} size={15} fill={K.grey}>{f}</T>)}
    <T x={254} y={20} size={15} fill={K.grey}>term</T><T x={350} y={20} size={15} fill={K.grey}>group</T>
    {lvl.slice(1).map((nodes,d)=>nodes.map((nd,i)=>{const parent=lvl[d][Math.floor(i/2)];return <line key={`${d}-${i}`} x1={xs[d]+12} y1={parent.y} x2={xs[d+1]-12} y2={nd.y} stroke={K.dim} strokeWidth={1.3}/>;}))}
    <circle cx={xs[0]} cy={lvl[0][0].y} r={6} fill={K.pale}/>
    {lvl.slice(1).map((nodes,d)=>nodes.map((nd,i)=><g key={`n${d}-${i}`}><circle cx={xs[d+1]} cy={nd.y} r={12} fill={K.bg} stroke={nd.t==='x'?K.amber:K.dim} strokeWidth={1.6}/><T x={xs[d+1]} y={nd.y+5} size={15} fill={nd.t==='x'?K.amber:K.text}>{nd.t}</T></g>))}
    {leaves.map((l,i)=><g key={i}><T x={232} y={ly(i)+5} size={15} anchor="start">{xPow(powers[i])}</T><line x1={262} y1={ly(i)} x2={312} y2={bucketY[powers[i]]} stroke={K.grey} strokeWidth={1.2}/></g>)}
    {bucketY.map((y,k)=><g key={k}><ellipse cx={350} cy={y} rx={36} ry={17} fill="none" stroke={K.pale} strokeWidth={1.5}/><T x={350} y={y+6}>{xPow(k)}</T><T x={402} y={y+6} size={16} fill={K.amber}>{`×${bucketN[k]}`}</T></g>)}
  </Svg>;
}

/* Hockey stick: triples grouped by their largest member, and the same sum in Pascal's triangle. */
export function LargestMemberStrips(){
  const binom=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);};
  return <Svg label="For largest member m from 3 to 7, the other two members are chosen from the numbers below m: 1, 3, 6, 10 and 15 ways" w={400} h={242} max="27rem">
    {[3,4,5,6,7].map((m,r)=>{const y=34+r*42,X=j=>34+(j-1)*36;return <g key={m}>
      <rect x={X(1)-17} y={y-17} width={X(m-1)-X(1)+34} height={34} rx={17} fill="rgba(132,190,203,.08)" stroke={K.cyan} strokeWidth={1.5} strokeDasharray="6 4"/>
      {[1,2,3,4,5,6,7].map(j=><g key={j}><circle cx={X(j)} cy={y} r={12} fill={j===m?K.amber:K.bg} stroke={j===m?K.amber:j<m?K.pale:K.dim} strokeWidth={1.4}/><T x={X(j)} y={y+5} size={14} fill={j===m?K.dark:j<m?K.text:K.dim}>{j}</T></g>)}
      <T x={292} y={y+6} size={16} anchor="start">{`C(${m-1},2) = ${binom(m-1,2)}`}</T>
    </g>;})}
  </Svg>;
}
export function PascalHockey(){
  const binom=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);};
  const X=(n,k)=>200+(k-n/2)*44,Y=n=>28+n*34,stick=[2,3,4,5,6].map(n=>[X(n,2),Y(n)]);
  return <Svg label="Pascal's triangle rows 0 to 7; the entries C(2,2) through C(6,2), 1, 3, 6, 10, 15, lie on a diagonal and sum to C(7,3) = 35 just below it" w={400} h={290} max="27rem">
    <polyline points={[...stick,[X(7,3),Y(7)]].map(p=>p.join(',')).join(' ')} fill="none" stroke={K.amber} strokeWidth={2} strokeOpacity={0.6}/>
    {Array.from({length:8},(_,n)=>Array.from({length:n+1},(_,k)=>{const on=k===2&&n>=2&&n<=6,res=n===7&&k===3;return <g key={`${n}-${k}`}>
      {(on||res)&&<circle cx={X(n,k)} cy={Y(n)-5} r={16} fill={res?K.amber:K.bg} stroke={K.amber} strokeWidth={1.8}/>}
      <T x={X(n,k)} y={Y(n)} size={15} fill={res?K.dark:on?K.text:K.grey}>{binom(n,k)}</T>
    </g>;}))}
  </Svg>;
}

/* Pigeonhole for compression: eight 3-bit inputs, seven shorter strings. */
export function CompressionMap(){
  const inputs=Array.from({length:8},(_,i)=>i.toString(2).padStart(3,'0')),outputs=['ε','0','1','00','01','10','11'],y=i=>50+i*29;
  return <Svg label="Eight three-bit inputs on the left, seven strings shorter than three bits on the right; seven inputs take distinct outputs and 111 has none left" w={360} h={286} max="24rem">
    <T x={62} y={22} size={15} fill={K.grey}>3-bit inputs: 8</T><T x={282} y={22} size={15} fill={K.grey}>shorter strings: 7</T>
    {inputs.map((v,i)=><g key={v}><rect x={36} y={y(i)-12} width={52} height={24} rx={4} fill={K.bg} stroke={i===7?K.rose:K.dim}/><T x={62} y={y(i)+6} size={16}>{v}</T>
      {i<7?<Arrow x1={92} y1={y(i)} x2={250} y2={y(i)} stroke={K.grey}/>:<g><Arrow x1={92} y1={y(i)} x2={196} y2={y(i)} stroke={K.rose} dash="5 4"/><T x={214} y={y(i)+6} size={16} fill={K.rose} anchor="start">no free output</T></g>}
    </g>)}
    {outputs.map((v,i)=><g key={v}><rect x={256} y={y(i)-12} width={52} height={24} rx={4} fill={K.bg} stroke={K.pale}/><T x={282} y={y(i)+6} size={16}>{v}</T></g>)}
  </Svg>;
}

/* Set partitions as blobs: each block is an oval around its member dots; D is amber. */
const dotR=10,dotGap=6;
const blockW=b=>b.length*2*dotR+(b.length-1)*dotGap+14;
const blocksW=blocks=>blocks.reduce((s,b)=>s+blockW(b),0)+(blocks.length-1)*8;
function Blocks({blocks,x,y,rooms}){let cx=x;return <g>{blocks.map((b,i)=>{const bw=blockW(b),bx=cx;cx+=bw+8+(rooms?18:0);return <g key={i}>
  {rooms&&<T x={bx-2} y={y+6} size={15} fill={K.grey} anchor="end">{rooms[i]}</T>}
  <rect x={bx} y={y-dotR-6} width={bw} height={2*dotR+12} rx={rooms?4:dotR+6} fill="none" stroke={rooms?K.grey:K.pale} strokeWidth={1.4}/>
  {b.map((m,j)=>{const mx=bx+7+dotR+j*(2*dotR+dotGap),isD=m==='D';return <g key={m}><circle cx={mx} cy={y} r={dotR} fill={isD?K.amber:K.bg} stroke={isD?K.amber:personColour[m]} strokeWidth={1.4}/><T x={mx} y={y+5} size={14} fill={isD?K.dark:personColour[m]}>{m}</T></g>;})}
</g>;})}</g>;}
export function PartitionInsertion(){
  const parents=[[['A','B'],['C']],[['A','C'],['B']],[['A'],['B','C']]];
  return <Svg label="The seven partitions of A, B, C, D into two blocks: one from parent ABC with D alone, and six from three two-block parents where D joins block 1 or block 2" w={400} h={420} max="27rem">
    <T x={14} y={24} size={16} fill={K.pale} anchor="start">D alone: 1 partition</T>
    <Blocks blocks={[['A','B','C']]} x={14} y={60}/><Arrow x1={14+blocksW([['A','B','C']])+10} y1={60} x2={200} y2={60}/><Blocks blocks={[['A','B','C'],['D']]} x={208} y={60}/>
    <T x={14} y={122} size={16} fill={K.pale} anchor="start">D joins block 1 or block 2: 3 × 2 = 6</T>
    {parents.map((p,i)=>{const cy=176+i*94;return <g key={i}>
      <Blocks blocks={p} x={14} y={cy}/>
      {[0,1].map(j=>{const yy=cy+(j?24:-24);return <g key={j}><Arrow x1={14+blocksW(p)+10} y1={cy} x2={200} y2={yy}/><Blocks blocks={p.map((b,k)=>k===j?[...b,'D']:b)} x={208} y={yy}/></g>;})}
    </g>;})}
  </Svg>;
}
export function RoomAssignments({rows}){
  return <Svg label={`Each unlabelled partition and its two assignments to rooms X and Y: ${rows.map(b=>b.map(x=>x.join('')).join('|')).join(', ')}`} w={380} h={rows.length*86+10} max="26rem">
    {rows.map((blocks,i)=>{const cy=46+i*86;return <g key={i}>
      <Blocks blocks={blocks} x={10} y={cy}/>
      {[blocks,[...blocks].reverse()].map((b,j)=>{const yy=cy+(j?20:-20);return <g key={j}><Arrow x1={10+blocksW(blocks)+8} y1={cy} x2={176} y2={yy} stroke={K.dim}/><Blocks blocks={b} x={202} y={yy} rooms={['X','Y']}/></g>;})}
    </g>;})}
  </Svg>;
}

/* Residue chains on a number line: one +4 hop chain per class mod 4, each starting at its base. */
export const residueStyles=[{c:K.cyan,d:undefined,name:'cyan solid'},{c:K.lilac,d:'7 4',name:'lilac dashed'},{c:K.rose,d:'2 4',name:'rose dotted'},{c:K.pale,d:'10 4 2 4',name:'pale dash-dot'}];
export function ResidueLine({from=18,to=30,step=4}){
  const sp=28,X=n=>30+(n-from)*sp,w=X(to)+30,y0=128;
  return <Svg label={`Number line ${from} to ${to}; four chains of +${step} hops start at bases ${from} to ${from+step-1}`} w={w} h={168} max={`${Math.round(w/14.4)}rem`}>
    <line x1={X(from)-12} x2={X(to)+12} y1={y0} y2={y0} stroke={K.grey} strokeWidth={1.4}/>
    {Array.from({length:to-from+1},(_,i)=>from+i).map(n=><g key={n}><line x1={X(n)} x2={X(n)} y1={y0-5} y2={y0+5} stroke={K.grey}/><T x={X(n)} y={y0+28} size={15} fill={n<from+step?K.amber:K.text}>{n}</T></g>)}
    {Array.from({length:step},(_,c)=>{const st=residueStyles[c],h=24+c*16,out=[];for(let n=from+c;n+step<=to;n+=step){const a=X(n),b=X(n+step),m=(a+b)/2;out.push(<g key={n}><path d={`M${a},${y0-6}Q${m},${y0-6-2*h} ${b-3},${y0-9}`} fill="none" stroke={st.c} strokeWidth={2} strokeDasharray={st.d}/><path d={`M${b},${y0-6}l-8,-5l1,9Z`} fill={st.c}/></g>);}
      return <g key={c}>{out}<circle cx={X(from+c)} cy={y0} r={8} fill={K.bg} stroke={K.amber} strokeWidth={2.4}/><circle cx={X(from+c)} cy={y0} r={3} fill={st.c}/></g>;})}
  </Svg>;
}

/* A ring of sites with an arrow from each site to site + shift; each cycle has its own hue. */
export const cycleHues=[K.cyan,K.lilac,K.rose,K.pale,'#cbb7a5','#c2c3c6'];
export function shiftCycles(length,shift){const seen=new Set(),cycles=[];for(let i=0;i<length;i++){if(seen.has(i))continue;const c=[];let j=i;while(!seen.has(j)){seen.add(j);c.push(j);j=(j+shift)%length;}cycles.push(c);}return cycles;}
export function CycleRing({length=6,shift=1}){
  const cycles=shiftCycles(length,shift),cyc=[];cycles.forEach((c,k)=>c.forEach(s=>{cyc[s]=k;}));
  const cx=110,cy=96,R=64,P=i=>{const a=-Math.PI/2+i*2*Math.PI/length;return [cx+R*Math.cos(a),cy+R*Math.sin(a)];};
  const arrows=shift%length?Array.from({length},(_,i)=>{const [x1,y1]=P(i),[x2,y2]=P((i+shift)%length),mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),qx=mx-dy/L*16,qy=my+dx/L*16,ex=x2-(x2-qx)/Math.hypot(x2-qx,y2-qy)*17,ey=y2-(y2-qy)/Math.hypot(x2-qx,y2-qy)*17,sx=x1+(qx-x1)/Math.hypot(qx-x1,qy-y1)*16,sy=y1+(qy-y1)/Math.hypot(qx-x1,qy-y1)*16,a=Math.atan2(ey-qy,ex-qx),col=cycleHues[cyc[i]%cycleHues.length];
    return <g key={i}><path d={`M${sx},${sy}Q${qx},${qy} ${ex},${ey}`} fill="none" stroke={col} strokeWidth={1.8}/><path d={`M${ex+3*Math.cos(a)},${ey+3*Math.sin(a)}L${ex-7*Math.cos(a-0.45)},${ey-7*Math.sin(a-0.45)}L${ex-7*Math.cos(a+0.45)},${ey-7*Math.sin(a+0.45)}Z`} fill={col}/></g>;}):null;
  const k=cycles.length;
  return <Svg label={`Shift ${shift} on ${length} sites: ${k} cycles ${cycles.map(c=>'('+c.join(',')+')').join(' ')}; 2 to the ${k} = ${2**k} fixed patterns`} w={220} h={214} max="15rem">
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={K.dim} strokeOpacity={0.5}/>
    {arrows}
    {Array.from({length},(_,i)=>{const [x,y]=P(i),col=cycleHues[cyc[i]%cycleHues.length];return <g key={i}><circle cx={x} cy={y} r={14} fill={K.bg} stroke={col} strokeWidth={2.4}/><T x={x} y={y+5} size={15} fill={col}>{i}</T></g>;})}
    <T x={cx} y={192} size={16}>{`shift ${shift}: ${k} cycle${k===1?'':'s'}`}</T>
    <T x={cx} y={211} size={16} fill={K.amber}>{`2${sup(k)} = ${2**k} fixed`}</T>
  </Svg>;
}

/* A binary word on a small ring, rotated by r; amber ring when the rotation fixes the word. */
export function MiniRing({word,shift,fixed}){
  const n=word.length,img=word.slice(shift)+word.slice(0,shift),cx=60,cy=54,R=34;
  return <Svg label={`Rotation r = ${shift} gives ${img}; ${fixed?'fixes':'moves'} the word`} w={120} h={140}>
    <circle cx={cx} cy={cy} r={R} fill="none" stroke={fixed?K.amber:K.dim} strokeWidth={fixed?2.4:1.2}/>
    <line x1={cx} x2={cx} y1={cy-R-16} y2={cy-R-8} stroke={K.grey}/>
    {[...img].map((b,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);return <g key={i}><circle cx={x} cy={y} r={10} fill={b==='1'?'#694f2a':K.bg} stroke={b==='1'?K.amber:K.grey} strokeWidth={1.4}/><T x={x} y={y+5} size={13}>{b}</T></g>;})}
    <T x={cx} y={118} size={15}>{`r = ${shift}`}</T>
    <T x={cx} y={136} size={14} fill={fixed?K.amber:K.grey}>{fixed?'fixed':'moved'}</T>
  </Svg>;
}

/* An assignment of items A–D to stations 1–4; item i's old station is i. */
export function AssignmentMini({perm}){
  const y=i=>22+i*30,fixedAny=perm.some((p,i)=>p===i+1);
  return <Svg label={`A to ${perm[0]}, B to ${perm[1]}, C to ${perm[2]}, D to ${perm[3]}${fixedAny?'; a horizontal arrow keeps an item at its old station':''}`} w={160} h={150}>
    {[...'ABCD'].map((it,i)=><g key={it}><circle cx={26} cy={y(i)} r={11} fill={K.bg} stroke={personColour[it]} strokeWidth={1.5}/><T x={26} y={y(i)+5} size={14} fill={personColour[it]}>{it}</T>
      <rect x={124} y={y(i)-11} width={22} height={22} rx={3} fill={K.bg} stroke={K.dim}/><T x={135} y={y(i)+5} size={14}>{i+1}</T></g>)}
    {perm.map((p,i)=>{const fixed=p===i+1;return <Arrow key={i} x1={38} y1={y(i)} x2={122} y2={y(p-1)} stroke={fixed?K.rose:K.pale} dash={fixed?'5 4':undefined} width={fixed?2:1.5}/>;})}
    <T x={80} y={142} size={15} fill={fixedAny?K.rose:K.grey}>{fixedAny?'A stays at 1':perm.join(' ')}</T>
  </Svg>;
}

/* Venn diagrams with a highlighted region (the inspected object's membership pattern). */
function Venn({circles,points,region,selected,w,h,label}){
  const id=safeId(useId());
  let inner=<rect x={0} y={0} width={w} height={h} fill="white"/>;
  if(region)region.forEach((on,i)=>{if(on)inner=<g clipPath={`url(#${id}c${i})`}>{inner}</g>;});
  return <Svg label={label} w={w} h={h} max={`${Math.round(w/14.4)}rem`}>
    <defs>{circles.map((c,i)=><clipPath key={i} id={`${id}c${i}`}><circle cx={c.cx} cy={c.cy} r={c.r}/></clipPath>)}
      {region&&<mask id={`${id}m`}><rect x={0} y={0} width={w} height={h} fill="black"/>{inner}{circles.map((c,i)=>!region[i]&&<circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill="black"/>)}</mask>}</defs>
    {region&&<rect x={0} y={0} width={w} height={h} fill="rgba(215,173,98,.22)" mask={`url(#${id}m)`}/>}
    <rect x={2} y={2} width={w-4} height={h-4} rx={8} fill="none" stroke={K.dim} strokeOpacity={0.6}/>
    {circles.map((c,i)=><g key={i}><circle cx={c.cx} cy={c.cy} r={c.r} fill="none" stroke={c.colour} strokeWidth={2} strokeDasharray={c.dash}/><T x={c.lx} y={c.ly} size={17} fill={c.colour} weight={600}>{c.name}</T></g>)}
    {points.map(p=>{const on=p.v===selected;return <g key={p.v}><circle cx={p.x} cy={p.y} r={on?15:13} fill={on?K.amber:K.bg} stroke={on?K.amber:K.dim} strokeWidth={1.4}/><T x={p.x} y={p.y+5} size={15} fill={on?K.dark:K.text}>{p.v}</T></g>;})}
  </Svg>;
}
const literalCircles=[{name:'A',cx:150,cy:150,r:112,colour:K.pale,lx:48,ly:62},{name:'B',cx:272,cy:148,r:96,colour:K.cyan,dash:'7 5',lx:352,ly:58},{name:'C',cx:192,cy:172,r:54,colour:K.lilac,dash:'2 4',lx:192,ly:250}];
const literalPoints=[[1,22,282],[5,372,282],[7,372,24],[11,22,24],[2,80,120],[10,95,200],[4,160,160],[8,170,200],[12,215,180],[6,225,90],[3,320,110],[9,320,190]].map(([v,x,y])=>({v,x,y}));
export function memberships12(v){return [v%2===0,v%3===0,v%4===0];}
export function LiteralVenn({selected=12}){
  return <Venn w={394} h={300} circles={literalCircles} points={literalPoints} selected={selected} region={memberships12(selected)} label={`Venn diagram of 1 to 12: A multiples of 2, B multiples of 3, C multiples of 4 inside A; ${selected} is highlighted with its region`}/>;
}
const genericCircles=[{name:'A',cx:150,cy:120,r:80,colour:K.pale,lx:70,ly:46},{name:'B',cx:230,cy:120,r:80,colour:K.cyan,dash:'7 5',lx:310,ly:46},{name:'C',cx:190,cy:190,r:80,colour:K.lilac,dash:'2 4',lx:286,ly:262}];
const genericSpots={'100':[95,100],'010':[285,100],'001':[190,245],'110':[190,90],'101':[140,180],'011':[240,180],'111':[190,145],'000':[34,262]};
export function GenericVenn({membership}){
  const key=membership.map(v=>v?'1':'0').join(''),[x,y]=genericSpots[key];
  return <Venn w={380} h={290} circles={genericCircles} points={[{v:'obj',x,y}]} selected="obj" region={membership} label={`Three-set Venn diagram; the generic object lies in ${membership.map((v,i)=>v?'ABC'[i]:'').filter(Boolean).join(', ')||'no set'}`}/>;
}

/* The signed weight one object receives from each inclusion–exclusion term. */
const ieTerms=[[0],[1],[2],[0,1],[0,2],[1,2],[0,1,2]];
export function WeightStrip({membership}){
  const vals=ieTerms.map(t=>t.every(i=>membership[i])?(t.length%2?1:-1):0),net=vals.reduce((a,b)=>a+b,0);
  const xs=[12,56,100,158,202,246,304];
  return <Svg label={`Signed weights ${vals.join(', ')}; net weight ${net}`} w={420} h={96} max="29rem">
    {[['singles',12,128],['pairs',158,128],['triple',304,40]].map(([t,x,wd])=><T key={t} x={x+wd/2} y={16} size={16} fill={K.grey}>{t}</T>)}
    {ieTerms.map((t,i)=>{const v=vals[i];return <g key={i}><T x={xs[i]+20} y={38} size={t.length===3?14:16} fill={K.grey}>{t.map(j=>'ABC'[j]).join('∩')}</T>
      <rect x={xs[i]} y={46} width={40} height={32} rx={4} fill={K.bg} stroke={v>0?K.pale:v<0?K.rose:K.dim} strokeWidth={v?1.8:1}/>
      <T x={xs[i]+20} y={68} size={16} fill={v>0?K.pale:v<0?K.rose:K.dim}>{v>0?'+1':v<0?'−1':'0'}</T></g>;})}
    <T x={354} y={68} size={18}>=</T>
    <rect x={368} y={46} width={44} height={32} rx={4} fill={net?'rgba(215,173,98,.18)':K.bg} stroke={K.amber} strokeWidth={2}/>
    <T x={390} y={68} size={17} fill={K.amber}>{String(net)}</T>
  </Svg>;
}

/* NOON with tagged repeated letters: four taggings erase to one word. */
function Tile({x,y,s,size=30}){const isN=s[0]==='N';return <g><rect x={x} y={y} width={size} height={size} rx={4} fill={K.bg} stroke={isN?K.cyan:K.pale} strokeWidth={1.4} strokeDasharray={isN?'5 3':undefined}/><T x={x+size/2} y={y+size/2+6} size={size>26?16:14} fill={isN?K.cyan:K.pale}>{s}</T></g>;}
export function TagErasure({values}){
  const tags=[['N₁','O₁','O₂','N₂'],['N₁','O₂','O₁','N₂'],['N₂','O₁','O₂','N₁'],['N₂','O₂','O₁','N₁']];
  return <Svg label="Four tagged arrangements N1 O1 O2 N2, N1 O2 O1 N2, N2 O1 O2 N1 and N2 O2 O1 N1 all erase to NOON; each of the six untagged strings has four taggings, 6 × 4 = 24" w={390} h={306} max="27rem">
    <T x={84} y={18} size={15} fill={K.grey}>tagged</T><T x={300} y={18} size={15} fill={K.grey}>tags erased</T>
    {tags.map((row,i)=>{const y=28+i*38;return <g key={i}>{row.map((s,j)=><Tile key={j} x={20+j*33} y={y} s={s}/>)}<line x1={156} y1={y+15} x2={232} y2={100} stroke={K.grey} strokeWidth={1.4}/></g>;})}
    {[...'NOON'].map((s,j)=><Tile key={j} x={236+j*33} y={85} s={s}/>)}
    <T x={20} y={202} size={15} fill={K.grey} anchor="start">every untagged string has 4 taggings: 6 × 4 = 24</T>
    {values.map((v,i)=>{const x=20+(i%3)*124,y=216+Math.floor(i/3)*42;return <g key={v}>{[...v].map((s,j)=><Tile key={j} x={x+j*23} y={y} s={s} size={22}/>)}<T x={x+106} y={y+17} size={15} fill={K.amber}>×4</T></g>;})}
  </Svg>;
}

/* BANANA read as group labels for six positioned people. */
export function MultinomialMap(){
  const word='BANANA',groupOf={B:0,A:1,N:2},hue=[K.lilac,K.cyan,K.rose],gx=[16,104,276],gw=[66,156,106];
  const members=[0,1,2].map(g=>[...word].flatMap((ch,i)=>groupOf[ch]===g?[i+1]:[]));
  const dotX=(g,j)=>gx[g]+22+j*40;
  return <Svg label="Positions 1 to 6 of BANANA: position 1 (B) goes to group 1, positions 2, 4, 6 (A) to group 2, positions 3 and 5 (N) to group 3" w={400} h={258} max="27rem">
    <T x={16} y={18} size={14} fill={K.grey} anchor="start">position</T>
    {[...word].map((ch,i)=>{const x=46+i*54,g=groupOf[ch],j=members[g].indexOf(i+1);return <g key={i}>
      <T x={x+20} y={38} size={14} fill={K.grey}>{i+1}</T>
      <rect x={x} y={46} width={40} height={36} rx={4} fill={K.bg} stroke={hue[g]} strokeWidth={1.6}/>
      <T x={x+20} y={71} size={19} fill={hue[g]}>{ch}</T>
      <line x1={x+20} y1={84} x2={dotX(g,j)} y2={168} stroke={hue[g]} strokeWidth={1.3} strokeOpacity={0.8}/>
    </g>;})}
    {[0,1,2].map(g=><g key={g}>
      <rect x={gx[g]} y={160} width={gw[g]} height={44} rx={8} fill="none" stroke={hue[g]} strokeWidth={1.6}/>
      {members[g].map((p,j)=><g key={p}><circle cx={dotX(g,j)} cy={182} r={14} fill={K.bg} stroke={K.pale}/><T x={dotX(g,j)} y={187} size={15}>{p}</T></g>)}
      <T x={gx[g]+gw[g]/2} y={226} size={15} fill={hue[g]}>{`group ${g+1}`}</T>
      <T x={gx[g]+gw[g]/2} y={246} size={14} fill={K.grey}>{`size ${members[g].length}`}</T>
    </g>)}
  </Svg>;
}

/* A subset of seven people and its complement, column by column. */
export function ComplementRows(){
  const L='ABCDEFG',chosen='ACF',x=i=>34+i*40;
  return <Svg label="Seven people A to G; the chosen set A, C, F and its complement B, D, E, G; taking the complement again returns A, C, F" w={420} h={168} max="29rem">
    {[...L].map((ch,i)=>{const on=chosen.includes(ch);return <g key={ch}>
      <line x1={x(i)} x2={x(i)} y1={58} y2={110} stroke={K.dim} strokeDasharray="2 4"/>
      <circle cx={x(i)} cy={44} r={14} fill={on?K.amber:K.bg} stroke={on?K.amber:K.dim} strokeWidth={1.5}/><T x={x(i)} y={49} size={15} fill={on?K.dark:K.grey}>{ch}</T>
      <circle cx={x(i)} cy={124} r={14} fill={on?K.bg:'rgba(132,190,203,.22)'} stroke={on?K.dim:K.cyan} strokeWidth={1.5} strokeDasharray={on?undefined:'4 3'}/><T x={x(i)} y={129} size={15} fill={on?K.grey:K.cyan}>{ch}</T>
    </g>;})}
    <T x={306} y={50} size={16} fill={K.amber} anchor="start">{braces(chosen)}</T>
    <T x={306} y={130} size={16} fill={K.cyan} anchor="start">{braces('BDEG')}</T>
    <T x={306} y={92} size={14} fill={K.grey} anchor="start">⇅ complement</T>
  </Svg>;
}

/* Induction as a row of dominoes: a base, an arbitrary m, and its successor. */
export function InductionDominoes(){
  const items=['2','3','4','…','m','m+1','…'],x=i=>26+i*50;
  return <Svg label="Dominoes 2, 3, 4, …, m, m+1: the base 2 is proved directly; the step shows that the claim at an arbitrary m ≥ 2 knocks over m+1" w={370} h={170} max="26rem">
    <path d={`M${x(4)+11},40Q${(x(4)+x(5))/2+11},2 ${x(5)+9},34`} fill="none" stroke={K.amber} strokeWidth={2}/><path d={`M${x(5)+11},38l-9,-3l4,-8Z`} fill={K.amber}/>
    <T x={(x(4)+x(5))/2+11} y={16} size={14} fill={K.amber}>Pascal step</T>
    {items.map((t,i)=>{if(t==='…')return <T key={i} x={x(i)+11} y={82} size={20} fill={K.grey}>…</T>;const base=i===0,m=i===4,succ=i===5;return <g key={i}>
      <rect x={x(i)} y={46} width={22} height={62} rx={3} fill={base?K.amber:m?'rgba(132,190,203,.18)':succ?'rgba(222,213,191,.12)':K.bg} stroke={base?K.amber:m?K.cyan:succ?K.pale:K.dim} strokeWidth={1.6} strokeDasharray={m?'5 3':undefined}/>
      <T x={x(i)+11} y={132} size={15}>{t}</T></g>;})}
    <T x={x(0)+11} y={156} size={14} fill={K.amber}>base</T>
    <T x={x(4)+11} y={156} size={14} fill={K.cyan}>assume</T>
    <T x={x(5)+11} y={156} size={14} fill={K.pale}>prove</T>
  </Svg>;
}

/* Pigeonhole placement: seven numbered objects stacked in three open boxes; a dashed cyan line marks a two-per-box limit. */
export function PigeonholeBoxes({boxes=[['A',[1,2,3]],['B',[4,5]],['C',[6,7]]],limit=2}){
  const slot=38,floor=134,half=36,cx=i=>58+i*98,cy=k=>floor-slot/2-k*slot,limitY=floor-limit*slot,most=Math.max(...boxes.map(([,o])=>o.length));
  const label=`Seven numbered objects in boxes ${boxes.map(([n])=>n).join(', ')} with loads ${boxes.map(([,o])=>o.length).join(', ')}; a dashed line marks a limit of ${limit} per box, and the objects above it are amber`;
  return <Svg label={label} w={380} h={190} max="24rem">
    {boxes.map(([name,objects],i)=>{const full=objects.length===most;return <g key={name}>
      <path d={`M${cx(i)-half},${floor-most*slot-10}V${floor}H${cx(i)+half}V${floor-most*slot-10}`} fill="none" stroke={full?K.amber:K.pale} strokeWidth={2}/>
      {objects.map((n,k)=>{const over=k>=limit;return <g key={n}><circle cx={cx(i)} cy={cy(k)} r={15} fill={K.bg} stroke={over?K.amber:K.grey} strokeWidth={over?2.2:1.5}/><T x={cx(i)} y={cy(k)+6} fill={over?K.amber:K.text}>{n}</T></g>;})}
      <T x={cx(i)} y={158} size={16}>box {name}</T>
      <T x={cx(i)} y={180} size={15} fill={full?K.amber:K.grey}>{objects.length} {objects.length===1?'object':'objects'}</T>
    </g>;})}
    <line x1={14} x2={cx(boxes.length-1)+half+6} y1={limitY} y2={limitY} stroke={K.cyan} strokeWidth={1.6} strokeDasharray="6 4"/>
    <T x={cx(boxes.length-1)+half+12} y={limitY+6} size={15} fill={K.cyan} anchor="start">limit {limit}</T>
  </Svg>;
}
