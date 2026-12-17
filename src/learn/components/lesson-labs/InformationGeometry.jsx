import {useId,useLayoutEffect,useRef,useState} from 'react';
export const ink={amber:'#E6AD55',blue:'#79B8E8',lavender:'#B8A6DA',coral:'#E6A1B0',neutral:'#DEDED9',surface:'#101010',cyan:'#79B8E8',violet:'#B8A6DA'};
export const number=(v,p=7)=>v===null?'unavailable':v===Infinity?'∞':!Number.isFinite(v)?'unavailable':Math.abs(v)<1e-12?'0':Math.abs(v)<1e-5? v.toExponential(3):String(Number(v.toPrecision(p)));
export function Shape({x, y, radius: r, color, shape = 'circle', hollow = false}) {
  const common = {fill: hollow ? ink.surface : color, stroke: color, strokeWidth: 1.8};
  if (shape === 'square') return <rect x={x-r} y={y-r} width={2*r} height={2*r} {...common}/>;
  if (shape === 'diamond') return <path d={`M${x} ${y-r*1.4}L${x+r*1.4} ${y}L${x} ${y+r*1.4}L${x-r*1.4} ${y}Z`} {...common}/>;
  if (shape === 'triangle') return <path d={`M${x} ${y-r*1.4}L${x+r*1.3} ${y+r}L${x-r*1.3} ${y+r}Z`} {...common}/>;
  if (shape === 'cross') return <path d={`M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}`} fill="none" stroke={color} strokeWidth="2.3"/>;
  return <circle cx={x} cy={y} r={r} {...common}/>;
}

// Actual container pixels and a rem probe determine every mounted drawing.
// Coordinate geometry and label sizes therefore respond to root-text changes.
export function Plot({domain = [-1, 3], range = [-1, 3], equal = false, xLabel = 'x₁', yLabel = 'x₂', description, htmlAxes=false, xTickFormat=number, yTickFormat=number, children}) {
  const ref = useRef(null), probe = useRef(null);
  const [size, setSize] = useState({width: 520, font: 16});
  const uid = useId().replace(/:/g, '');
  useLayoutEffect(() => {
    const measure = () => {
      const width = ref.current.getBoundingClientRect().width;
      const font = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setSize(previous => Math.abs(previous.width-width)<.1 && Math.abs(previous.font-font)<.01 ? previous : {width, font});
    };
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    observer.observe(probe.current);
    measure();
    return () => observer.disconnect();
  }, []);
  const f = size.font, width = Math.max(160, size.width);
  // The left margin holds the widest vertical tick label, which ends .65 rem left of the axis to clear point rings.
  const left = Math.max(3.1*f, Math.max(...[range[0],0,range[1]].map(v=>String(yTickFormat(v,3)).length))*.47*f+.8*f), right = 1.2*f;
  const wrap = text => {
    const capacity=Math.max(12,Math.floor((width-left-right)/(.5*f))), lines=[''];
    for(const word of text.split(' ')){const i=lines.length-1;if(lines[i] && lines[i].length+1+word.length>capacity)lines.push(word);else lines[i]+=(lines[i]?' ':'')+word;}
    return lines;
  };
  const yLines=wrap(yLabel),xLines=wrap(xLabel),top=(1.3+yLines.length)*f,bottom=(2.3+xLines.length)*f;
  const pw = Math.max(50, width-left-right);
  const ph = equal ? pw*(range[1]-range[0])/(domain[1]-domain[0]) : Math.max(7*f, Math.min(12*f,pw*.65));
  const height = top+ph+bottom;
  const x = value => left+(value-domain[0])/(domain[1]-domain[0])*pw;
  const y = value => top+(range[1]-value)/(range[1]-range[0])*ph;
  const color = value => ink[value] || value;
  // Every drawn stroke is sampled so point labels can avoid lines, curves and axes, not only marks.
  const strokes = [];
  const trace = (x1,y1,x2,y2) => {const n=Math.max(2,Math.ceil(Math.hypot(x2-x1,y2-y1)/3));for(let k=0;k<=n;k++)strokes.push([x1+(x2-x1)*k/n,y1+(y2-y1)*k/n]);};
  const line = (a,b,c='neutral',props={}) => (trace(x(a[0]),y(a[1]),x(b[0]),y(b[1])), <line x1={x(a[0])} y1={y(a[1])} x2={x(b[0])} y2={y(b[1])} stroke={color(c)} strokeWidth="2" {...props}/>);
  const arrow = (a,b,c='neutral',props={}) => {
    const length=Math.hypot(x(b[0])-x(a[0]),y(b[1])-y(a[1]));
    if(length<.05) return null;
    return line(a,b,c,{...(length>.6*f?{markerEnd:`url(#ir-arrow-${uid})`}:{}),...props});
  };
  const path = (points,c='cyan',props={}) => (points.slice(1).forEach((p,i)=>trace(x(points[i][0]),y(points[i][1]),x(p[0]),y(p[1]))), <path d={points.map((p,i)=>`${i?'L':'M'}${x(p[0])},${y(p[1])}`).join(' ')} fill="none" stroke={color(c)} strokeWidth="2.4" {...props}/>);
  const curve = (fn,c='cyan',lo=domain[0],hi=domain[1],props={}) => path(Array.from({length:161},(_,i)=>{const xx=lo+(hi-lo)*i/160;return [xx,fn(xx)];}),c,props);
  const polygon = (points,c='cyan',props={}) => <polygon points={points.map(p=>`${x(p[0])},${y(p[1])}`).join(' ')} fill={color(c)} fillOpacity=".12" {...props}/>;
  // Point labels are collected here and placed after all marks are known, so
  // they can avoid each other, the marks and the tick/axis-title columns.
  const labels = [], points = [];
  const mark = (p,{color:c='cyan',shape='circle',hollow=false,selected=false,label='',dx=0,dy=-.65,anchor='middle'}={}) => {
    points.push([x(p[0]),y(p[1])]);
    if(selected)for(let k=0;k<32;k++)strokes.push([x(p[0])+.48*f*Math.cos(k*Math.PI/16),y(p[1])+.48*f*Math.sin(k*Math.PI/16)]);
    if(label) labels.push({px:x(p[0]),py:y(p[1]),label,dx,dy,anchor,color:color(c),shape,hollow});
    return <g><Shape x={x(p[0])} y={y(p[1])} radius={.23*f} color={color(c)} shape={shape} hollow={hollow}/>{selected && <circle cx={x(p[0])} cy={y(p[1])} r={.48*f} fill="none" stroke={ink.neutral} strokeWidth="1.6"/>}</g>;
  };
  const ticks = values => {
    const axisLength=values===domain?pw:ph, span=values[1]-values[0];
    const zeroFits=values[0]<0 && values[1]>0 && Math.min(-values[0],values[1])/span*axisLength>2.4*f;
    return [...new Set([values[0],...(zeroFits?[0]:[]),values[1]])];
  };
  const drawn = children({x,y,f,line,arrow,path,curve,polygon,mark,color});
  trace(left,top,left,top+ph);trace(left,top+ph,left+pw,top+ph);
  if(domain[0]<0&&domain[1]>0)trace(x(0),y(range[0]),x(0),y(range[1]));
  if(range[0]<0&&range[1]>0)trace(x(domain[0]),y(0),x(domain[1]),y(0));
  const {placed, keyed} = placeLabels(labels, points, strokes, {left:left+.15*f, right:left+pw+1*f, top:top-.15*f, bottom:top+ph-.1*f}, f);
  return <div ref={ref} className="ir-plot"><span ref={probe} className="ir-rem-probe"/><svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={description || `${yLabel} against ${xLabel}`} style={{fontSize:.875*f}}><defs><marker id={`ir-arrow-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker><clipPath id={`ir-clip-${uid}`}><rect x={left-.6*f} y={top-.7*f} width={pw+1.2*f} height={ph+1.2*f}/></clipPath></defs><path d={`M${left} ${top}V${top+ph}H${left+pw}`} fill="none" stroke="#666"/>{domain[0]<0 && domain[1]>0 && line([0,range[0]],[0,range[1]],'#494949')}{range[0]<0 && range[1]>0 && line([domain[0],0],[domain[1],0],'#494949')}{ticks(domain).map(v=><text key={v} x={x(v)} y={top+ph+1.3*f} textAnchor={v===domain[0]?'start':v===domain[1]?'end':'middle'}>{xTickFormat(v,3)}</text>)}{ticks(range).map(v=><text key={v} x={left-.65*f} y={y(v)+.3*f} textAnchor="end">{yTickFormat(v,3)}</text>)}{!htmlAxes && <><text x={left} y={1.15*f}>{yLines.map((label,i)=><tspan key={i} x={left} dy={i?f:0}>{label}</tspan>)}</text><text x={left+pw/2} y={top+ph+2.8*f} textAnchor="middle">{xLines.map((label,i)=><tspan key={i} x={left+pw/2} dy={i?f:0}>{label}</tspan>)}</text></>}<g clipPath={`url(#ir-clip-${uid})`}>{drawn}</g>{placed.map((l,i)=><text key={'l'+i} x={l.x} y={l.y} textAnchor={l.anchor} fill={l.color} data-ir-label="">{l.label}</text>)}</svg>{htmlAxes && <><div className="ir-html-axis" style={{left,top:.1*f,width:pw}}>{yLines.map((label,i)=><div key={i}>{label}</div>)}</div><div className="ir-html-axis" style={{left,top:top+ph+2.05*f,width:pw,textAlign:"center"}}>{xLines.map((label,i)=><div key={i}>{label}</div>)}</div></>}{keyed.length>0 && <div className="ir-key ir-plot-key">{keyed.map((l,i)=><span key={i} style={{color:l.color}}><svg width={f} height={f} viewBox={`0 0 ${f} ${f}`} aria-hidden="true" style={{display:'inline-block',verticalAlign:'-.2em',marginRight:'.35em'}}><Shape x={f/2} y={f/2} radius={.23*f} color={l.color} shape={l.shape} hollow={l.hollow}/></svg>{l.label}</span>)}</div>}</div>;
}


// Greedy label placement: try the requested offset, then eight neighbours; a label that fits nowhere inside the plot area without
// touching another label, a mark or a drawn stroke is listed in a key under the drawing,
// beside its marker shape.
function placeLabels(labels, points, strokes, area, f){
  const charWidth=.56*f, placed=[], keyed=[], boxes=points.map(([px,py])=>({x0:px-.3*f,x1:px+.3*f,y0:py-.3*f,y1:py+.3*f}));
  const hit=(a,b)=>a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1;
  for(const l of labels){
    const w=[...l.label].length*charWidth;
    const tries=[[l.dx,l.dy,l.anchor],[0,-.75,'middle'],[0,1.45,'middle'],[.5,.3,'start'],[-.5,.3,'end'],[.35,-.75,'start'],[-.35,-.75,'end'],[.35,1.45,'start'],[-.35,1.45,'end']];
    let done=null;
    for(const [dx,dy,anchor] of tries){
      const tx=l.px+dx*f, ty=l.py+dy*f, x0=anchor==='start'?tx:anchor==='end'?tx-w:tx-w/2;
      const box={x0,x1:x0+w,y0:ty-.75*f,y1:ty+.22*f};
      if(box.x0<area.left||box.x1>area.right||box.y0<area.top||box.y1>area.bottom)continue;
      if(boxes.some(b=>hit(b,box)))continue;
      if(strokes.some(([sx,sy])=>sx>box.x0-1&&sx<box.x1+1&&sy>box.y0-1&&sy<box.y1+1))continue;
      // the nearest mark to the label must be its own, or the label reads as another point's
      const near=([qx,qy])=>Math.max(0,box.x0-qx,qx-box.x1)**2+Math.max(0,box.y0-qy,qy-box.y1)**2,own=near([l.px,l.py]);
      if(own>.64*f*f||points.some(q=>(q[0]!==l.px||q[1]!==l.py)&&near(q)<=own+.36*f*f))continue;
      done={...l,x:tx,y:ty,anchor};boxes.push(box);break;
    }
    if(done)placed.push(done);else keyed.push(l);
  }
  return {placed,keyed};
}
