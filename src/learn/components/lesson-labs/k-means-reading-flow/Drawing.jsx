import React, { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';

// Group hues: blue, rose, violet, cyan, peach, mauve, grey, sand. No green/olive.
export const palette = ['#8ab6ee', '#efa0b4', '#c0a2ec', '#80c9d3', '#e9b391','#d9a6cf','#b7b7c1','#cfb68f'];

/* Label placement. Text boxes are estimated from the label length; each label
 * tries eight positions around its anchor and keeps the first that crosses no
 * drawn segment, mark or earlier label (otherwise the least-crowded one). */
export const textBox = (x, y, text, size, anchor) => {
  const w = String(text).length * size * .66, left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { left, right: left + w, top: y - size * .92, bottom: y + size * .3 };
};
const boxesHit = (a, b, pad = 1) => a.left < b.right + pad && b.left < a.right + pad && a.top < b.bottom + pad && b.top < a.bottom + pad;
export function segmentHitsBox([x1, y1], [x2, y2], r, pad = 1.5) {
  const box = { left: r.left - pad, right: r.right + pad, top: r.top - pad, bottom: r.bottom + pad };
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - box.left], [dx, box.right - x1], [-dy, y1 - box.top], [dy, box.bottom - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}
export function placeLabel({ x, y, text, size, offset, segments = [], boxes = [], bounds }) {
  const ring = o => [[o, -o * .55, 'start'], [-o, -o * .55, 'end'], [o, o * .55 + size * .75, 'start'], [-o, o * .55 + size * .75, 'end'],
    [0, -o - size * .25, 'middle'], [0, o + size * .85, 'middle'], [o * 1.25, size * .3, 'start'], [-o * 1.25, size * .3, 'end']];
  const candidates = [...ring(offset), ...ring(offset + size * .9), ...ring(offset + size * 1.8)];
  let best = null;
  for (const [dx, dy, anchor] of candidates) {
    const tx = x + dx, ty = y + dy, box = textBox(tx, ty, text, size, anchor);
    let score = 0;
    if (bounds && (box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom)) score += 100;
    for (const [a, b] of segments) if (segmentHitsBox(a, b, box)) score += 3;
    for (const other of boxes) if (boxesHit(box, other, 2)) score += 40;
    if (!best || score < best.score) best = { x: tx, y: ty, anchor, box, score };
    if (score === 0) break;
  }
  return best;
}
export const number = (value, digits = 6) => value === null || value === undefined ? 'unavailable'
  : !Number.isFinite(value) ? value === Infinity ? '∞' : 'undefined' : String(Number(value.toFixed(digits))).replace(/-/g, '−');
export const vector = values => values === null ? 'unavailable' : `[${values.map(value => number(value)).join(', ')}]`;

export function Scalar({ label, value, unit }) {
  return <div className="km-scalar"><span>{label}</span><strong>{typeof value === 'number'||value==null ? number(value) : value}</strong>{unit && <span>{unit}</span>}</div>;
}
export function ArrayRow({ label, values, selected, colors }) {
  return <div className="km-array"><strong>{label}</strong><div className="km-array-cells">{values.map((value, i) => <span key={i} data-selected={i === selected || undefined}
    style={{ borderColor: colors?.[i] }}>{Array.isArray(value) ? vector(value) : typeof value === 'number' ? number(value) : value}</span>)}</div></div>;
}
export function Arrow({ label }) {
  return <div className="km-arrow"><span>{label}</span><svg viewBox="0 0 100 24" aria-hidden="true"><path d="M4 12H94M84 3L94 12L84 21" fill="none" stroke="currentColor" strokeWidth="2" /></svg></div>;
}
/* Cells wrap. A table whose wrapped columns still exceed the column becomes
 * one labelled card per row (data-stacked), so no table pans sideways. */
export function Table({ inspect, ...props }) {
  return inspect ? <After><TableBody {...props}/></After> : <TableBody {...props}/>;
}
const EXCERPT = 8;
function TableBody({ caption, headers, rows, highlight,highlightCells=[] }) {
  const wrap = useRef(null), [all, setAll] = useState(false);
  const marked = new Set([...(Array.isArray(highlight) ? highlight : [highlight]), ...highlightCells.map(cell => cell[0])].filter(i => i !== undefined && i !== null));
  const long = rows.length > 12, shown = rows.map((row, i) => [row, i]).filter(([, i]) => all || !long || i < EXCERPT || marked.has(i));
  useLayoutEffect(() => {
    const element = wrap.current; if (!element) return undefined;
    let lastWidth = -1;
    const check = () => {
      const width = element.clientWidth; if (width === lastWidth) return; lastWidth = width;
      element.removeAttribute('data-stacked');
      const table = element.querySelector('table');
      if (table && (table.offsetWidth > width || element.scrollWidth > element.clientWidth + 1)) element.setAttribute('data-stacked', '');
    };
    check(); const observer = new ResizeObserver(check); observer.observe(element);
    let live = true; document.fonts?.ready.then(() => { if (live) { lastWidth = -1; check(); } });
    return () => { live = false; observer.disconnect(); };
  }, [rows, headers, all]);
  const label = j => typeof headers[j] === 'string' ? headers[j] : undefined;
  return <div className="km-scroll km-table-wrap" ref={wrap}>
    <table className="km-table"><caption>{caption}</caption><thead><tr>{headers.map((header,i) => <th key={i} scope="col">{header}</th>)}</tr></thead>
      <tbody>{shown.map(([row, i]) => <tr key={i} data-selected={highlight === i || Array.isArray(highlight)&&highlight.includes(i) || undefined}>{row.map((value,j) => j === 0 ? <th key={j} scope="row" data-label={label(j)}>{value}</th>
        : <td key={j} data-label={label(j)} data-selected={highlightCells.some(cell=>cell[0]===i&&cell[1]===j)||undefined}>{typeof value === 'number'||value==null ? number(value) : Array.isArray(value) ? vector(value) : value}</td>)}</tr>)}</tbody>
    </table>
    {long && <p className="km-excerpt">Showing {shown.length} of {rows.length} rows{all ? '' : ` (the first ${EXCERPT}${shown.length > EXCERPT ? ' and the selected row' : ''})`}. <button type="button" className="km-show-all" onClick={() => setAll(!all)} aria-expanded={all}>{all ? `Show the first ${EXCERPT}` : `Show all ${rows.length} rows`}</button></p>}
  </div>;
}
export function Numeric({ label, value, onChange, min, max, step = 1 }) {
  const id = useId(), [draft, setDraft] = useState(String(value)), [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  function edit(raw) {
    setDraft(raw);
    const next = Number(raw);
    if (!raw.trim() || !Number.isFinite(next) || next < min || next > max || (step === 1 && !Number.isInteger(next))) {
      setError(`Use ${step === 1 ? 'an integer' : 'a finite value'} from ${min} to ${max}. The drawing keeps its last valid input.`); return;
    }
    setError(''); onChange(next);
  }
  return <div className="km-numeric"><label htmlFor={id}>{label}</label><input id={id} type="number" min={min} max={max} step={step} value={draft}
    onChange={event => edit(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}/>
    {error && <span id={`${id}-error`} className="km-error" role="alert">{error}</span>}</div>;
}
export function Select({ label, value, onChange, options }) {
  const id = useId();
  return <label className="km-select" htmlFor={id}>{label}<select id={id} value={value} onChange={event => onChange(event.target.value)}>
    {options.map(option => { const [key, title] = Array.isArray(option) ? option : [option, option]; return <option key={key} value={key}>{title}</option>; })}
  </select></label>;
}
/* Inspection material (record tables, secondary arrays) renders after the
 * controls and readout, so every control sits directly below the drawing it
 * changes. Components opt in with <After> or Table's `inspect` flag. */
const InspectionSlot = createContext(null);
export function After({ children }) {
  const slot = useContext(InspectionSlot);
  return slot ? createPortal(children, slot) : children;
}
export function Local({ id, question, children, controls, readout, reset, caption }) {
  const [slot, setSlot] = useState(null), { ref, width, font } = useDrawingBox();
  // The figure keeps everything up to and including its first drawing (any
  // element that is not a plain array, arrow, scalar, table or member list);
  // the operands and records that follow it render after the controls.
  const items = React.Children.toArray(children);
  const first = items.findIndex(item => React.isValidElement(item) && typeof item.type !== 'string' && !inspectionParts.has(item.type) && !item.type.inspectionPart);
  const cut = (first < 0 ? 0 : first) + 1;
  let head = items.slice(0, cut), tail = items.slice(cut);
  // Side-by-side panels stack in a narrow column; then only the first panel
  // stays above the controls and the others follow them.
  if (width < font * 23.5) {
    const lanes = head.findIndex(item => React.isValidElement(item) && item.type === 'div' && /km-(lanes|paired)/.test(item.props.className || ''));
    if (lanes >= 0) {
      const item = head[lanes], panels = React.Children.toArray(item.props.children);
      if (panels.length > 1) {
        head = [...head.slice(0, lanes), React.cloneElement(item, {}, panels[0]), ...head.slice(lanes + 1)];
        tail = [<div key="other-panels" className={item.props.className}>{panels.slice(1)}</div>, ...tail];
      }
    }
  }
  return <FlowLab id={`mechanism-${id.toLowerCase()}`} label={question}>
    <InspectionSlot.Provider value={slot}>
      <figure className="km-picture" data-mechanism={id} ref={ref}>
        {head}{caption && <figcaption>{caption}</figcaption>}
      </figure>
      {controls && <FlowControls>{controls}<button type="button" onClick={reset}>Reset</button></FlowControls>}
      {readout && <FlowReadout data-current-result="">{readout}</FlowReadout>}
      {tail.length > 0 && <div className="km-picture km-inspection" data-inspection={id}>{tail}</div>}
    </InspectionSlot.Provider>
    <div className="km-picture km-inspection" data-inspection={id} ref={setSlot}/>
  </FlowLab>;
}
// Plain operand and record elements; Local moves them below the controls when they follow the drawing.
const inspectionParts = new Set([ArrayRow, Arrow, Scalar, Table, Members]);
export function Members({ groups, prefix = 'P', selected }) {
  return <div className="km-members">{groups.map((group,i) => <div className="km-member-group" key={i} style={{ '--group-color': palette[i % palette.length] }}>
    <strong>Group {i}</strong><div>{group.map(id => <span key={id} data-selected={selected === id || undefined}>{prefix}{id}</span>)}</div>
  </div>)}</div>;
}
export function useDrawingBox() {
  const ref = useRef(null), [width, setWidth] = useState(420), [font, setFont] = useState(16);
  useEffect(() => {
    const refresh = () => { setWidth(Math.max(260, ref.current.clientWidth)); setFont(parseFloat(getComputedStyle(document.documentElement).fontSize)); };
    refresh(); const observer = new ResizeObserver(refresh); observer.observe(ref.current);
    const rootObserver = new MutationObserver(refresh); rootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-enlarged'] });
    return () => { observer.disconnect(); rootObserver.disconnect(); };
  }, []);
  return { ref, width, font };
}
/** One physical unit has the same length on both axes. Data marks never move
 * merely to make room for prose; identities and exact coordinates live below. */
export function Plot({ points, centers = [], labels, selected, query, edges = [], box, boundary, title = 'Coordinate geometry', ids, showRows = true, units = ['x','y'], polygons = [], polygonLabels=[], circles = [], independentAxes = false, projectionLines=false,bisector=false,groupNames,pointOutlines,arcs=[],pointColors }) {
  const { ref, width, font } = useDrawingBox();
  const all = [...points, ...centers, ...(query ? [query] : []), ...polygons.flat()];
  const xs = all.map(row => row[0]), ys = all.map(row => row[1] || 0);
  const bounds = [...(box || [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)])];
  const span = Math.max(bounds[1]-bounds[0], bounds[3]-bounds[2], 1), margin = Math.max(32,font*1.7);
  if(!independentAxes){const middleX=(bounds[0]+bounds[1])/2,middleY=(bounds[2]+bounds[3])/2;bounds.splice(0,4,middleX-span/2,middleX+span/2,middleY-span/2,middleY+span/2);}
  const unit = (width-2*margin)/span;
  const xUnit=independentAxes?(width-2*margin)/Math.max(bounds[1]-bounds[0],1):unit;
  const yUnit=independentAxes?(width-2*margin)/Math.max(bounds[3]-bounds[2],1):unit;
  const x = value => width/2+(value-(bounds[0]+bounds[1])/2)*xUnit;
  const y = value => width/2-(value-(bounds[2]+bounds[3])/2)*yUnit;
  const glyph = Math.max(5,font*.24);
  const arrowID=useId().replaceAll(':','');
  const divide=[];
  if(bisector&&centers.length===2){const dx=centers[1][0]-centers[0][0],dy=(centers[1][1]||0)-(centers[0][1]||0),c=(centers[1][0]**2+(centers[1][1]||0)**2-centers[0][0]**2-(centers[0][1]||0)**2)/2;
   if(dy!==0)for(const a of bounds.slice(0,2)){const b=(c-dx*a)/dy;if(b>=bounds[2]&&b<=bounds[3])divide.push([a,b]);}
   if(dx!==0)for(const b of bounds.slice(2)){const a=(c-dy*b)/dx;if(a>=bounds[0]&&a<=bounds[1])divide.push([a,b]);}
  }
  const boundaryPoints=[...new Map(divide.map(row=>[row.join('/'),row])).values()];
  // ID labels beside the marks of small plots, placed clear of lines, marks and each other.
  const labelSize=Math.max(12,font*.8), drawnLabels=[];
  const labelCenters=centers.length>0&&centers.length<=8, labelPoints=points.length<=10;
  if(labelCenters||labelPoints){
    const segments=[[[margin,width-margin],[width-margin,width-margin]],[[margin,margin],[margin,width-margin]],
      ...edges.map(edge=>[[x(edge.a[0]),y(edge.a[1]||0)],[x(edge.b[0]),y(edge.b[1]||0)]]),
      ...polygons.flatMap(polygon=>polygon.map((corner,i)=>{const next=polygon[(i+1)%polygon.length];return [[x(corner[0]),y(corner[1])],[x(next[0]),y(next[1])]];})),
      ...(boundary!==undefined?[[[x(boundary),margin],[x(boundary),width-margin]]]:[]),
      ...(boundaryPoints.length>=2?[[[x(boundaryPoints[0][0]),y(boundaryPoints[0][1])],[x(boundaryPoints.at(-1)[0]),y(boundaryPoints.at(-1)[1])]]]:[]),
      ...circles.flatMap(radius=>Array.from({length:32},(_,k)=>{const a=k*Math.PI/16,b=(k+1)*Math.PI/16;return [[x(radius*Math.cos(a)),y(radius*Math.sin(a))],[x(radius*Math.cos(b)),y(radius*Math.sin(b))]];})),
      ...arcs.flatMap(arc=>{const r=arc.radius??1,from=arc.from*Math.PI/180,to=arc.to*Math.PI/180;return Array.from({length:16},(_,k)=>{const a=from+(to-from)*k/16,b=from+(to-from)*(k+1)/16;return [[x(r*Math.cos(a)),y(r*Math.sin(a))],[x(r*Math.cos(b)),y(r*Math.sin(b))]];});})];
    const occupied=[...points.map(row=>({left:x(row[0])-glyph*1.3-2,right:x(row[0])+glyph*1.3+2,top:y(row[1]||0)-glyph*1.3-2,bottom:y(row[1]||0)+glyph*1.3+2})),
      ...centers.map(row=>({left:x(row[0])-glyph-8,right:x(row[0])+glyph+8,top:y(row[1]||0)-glyph-8,bottom:y(row[1]||0)+glyph+8})),
      ...(query?[{left:x(query[0])-glyph-6,right:x(query[0])+glyph+6,top:y(query[1]||0)-glyph-6,bottom:y(query[1]||0)+glyph+6}]:[]),
      ...polygonLabels.filter(label=>label.area>0).map(label=>textBox(x(label.at[0]),y(label.at[1])+font*.35,number(label.area),font,'middle'))];
    const area={left:0,right:width,top:0,bottom:width};
    const add=(px,py,text,color,offset)=>{const spot=placeLabel({x:px,y:py,text,size:labelSize,offset,segments,boxes:occupied,bounds:area});occupied.push(spot.box);drawnLabels.push({...spot,text,color});};
    if(labelCenters) centers.forEach((row,i)=>add(x(row[0]),y(row[1]||0),String(groupNames?.[i]??`C${i}`).split(':')[0],palette[i%palette.length],glyph+10));
    if(labelPoints){
      // Points closer on screen than one label height share a single label (e.g. P0/P1).
      const sites=[];
      points.forEach((row,i)=>{const px=x(row[0]),py=y(row[1]||0),site=sites.find(s=>Math.hypot(s.px-px,s.py-py)<labelSize*1.1);if(site)site.members.push(i);else sites.push({px,py,members:[i]});});
      for(const {members} of sites){
        const names=members.map(i=>String(ids?.[i]??`P${i}`)),text=names.length<=3?names.join('/'):`${names[0]}–${names.at(-1)}`,first=members[0];
        if(text.length>9) continue;
        const color=pointColors?.[first]??(labels?labels[first]===null?'#aaa':palette[labels[first]%palette.length]:palette[0]);
        add(x(points[first][0]),y(points[first][1]||0),text,color,glyph*1.3+4);
      }
    }
  }
  return <div className="km-plot" ref={ref}>
    <p>{title} · axes: {units[0]} / {units[1]}{independentAxes?'; separate axis magnifications, so screen lengths are not the clustering ruler':''}.{groupNames&&labels?' Unselected rows are neutral circles.':''}{pointColors?' Point hues follow their P IDs.':''}</p>
    {(labels||centers.length>0)&&!labelCenters&&<div className="km-group-legend">{[...new Set([...(labels||[]).filter(id=>id!==null),...centers.map((_,i)=>i)])].sort((a,b)=>a-b).map(id=><span key={id} style={{color:palette[id%palette.length]}}>{groupNames?.[id]??`C${id}`}</span>)}</div>}
    <svg viewBox={`0 0 ${width} ${width}`} width={width} height={width} role="img" aria-label={`${title}; exact row and center coordinates follow`}>
      <defs><marker id={arrowID} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="context-stroke"/></marker></defs>
      <path d={`M${margin} ${width-margin}H${width-margin}M${margin} ${margin}V${width-margin}`} stroke="#777" fill="none"/>
      {projectionLines&&selected!==undefined&&<g fill="#ddd" fontSize={font}>
        <path d={`M${margin} ${y(points[selected][1])}H${x(points[selected][0])}V${width-margin}`} fill="none" stroke="#ddd" strokeDasharray="5 4"/>
        <text x={margin-font*.3} y={y(points[selected][1])+font*.35} textAnchor="end">{number(points[selected][1])}</text>
        <text x={x(points[selected][0])} y={width-margin+font*1.3} textAnchor="middle">{number(points[selected][0])}</text>
      </g>}
      {circles.map((radius,i)=><ellipse key={i} cx={x(0)} cy={y(0)} rx={radius*xUnit} ry={radius*yUnit} fill="none" stroke="#777" strokeDasharray="4 4"/>)}
      {arcs.map((arc,i)=>{const a=arc.from*Math.PI/180,b=arc.to*Math.PI/180,r=arc.radius??1;return <path key={i} d={`M${x(r*Math.cos(a))} ${y(r*Math.sin(a))}A${r*xUnit} ${r*yUnit} 0 ${Math.abs(arc.to-arc.from)>180?1:0} ${arc.to>arc.from?0:1} ${x(r*Math.cos(b))} ${y(r*Math.sin(b))}`} fill="none" stroke={arc.color||'#e2b55a'} strokeWidth="3"/>;})}
      {polygons.map((polygon,i) => <polygon key={i} points={polygon.map(([a,b])=>`${x(a)},${y(b)}`).join(' ')} fill="none" stroke="#ddd" strokeDasharray="5 4"/>)}
      {polygonLabels.filter(label=>label.area>0).map((label,i)=><text key={i} data-square-area={label.area} x={x(label.at[0])} y={y(label.at[1])} textAnchor="middle" dominantBaseline="middle" fontSize={font} fill={label.color} stroke="#080809" strokeWidth="3" paintOrder="stroke">{number(label.area)}</text>)}
      {boundary !== undefined && <line x1={x(boundary)} x2={x(boundary)} y1={margin} y2={width-margin} stroke="#999" strokeDasharray="4 4"/>}
      {boundaryPoints.length>=2&&<line x1={x(boundaryPoints[0][0])} y1={y(boundaryPoints[0][1])} x2={x(boundaryPoints.at(-1)[0])} y2={y(boundaryPoints.at(-1)[1])} stroke="#ddd" strokeDasharray="4 4"><title>Equal squared-distance boundary</title></line>}
      {edges.map((edge,i) => <line key={i} x1={x(edge.a[0])} y1={y(edge.a[1]||0)} x2={x(edge.b[0])} y2={y(edge.b[1]||0)} stroke={edge.color||'#a9a9b3'} strokeWidth={edge.strong?3:1} strokeDasharray={edge.residual?'5 4':undefined} markerEnd={edge.directed?`url(#${arrowID})`:undefined}/>)}
      {points.map((row,i) => {
        const color = pointColors?.[i] ?? (labels ? labels[i]===null?'#777':palette[labels[i]%palette.length] : palette[0]), cx=x(row[0]), cy=y(row[1]||0), group=labels?.[i];
        return <g key={i} data-point-index={i} data-group={group??undefined}>{group===1 ? <rect x={cx-glyph} y={cy-glyph} width={2*glyph} height={2*glyph} fill={color} stroke={pointOutlines?.[i]} strokeWidth="2"/>
          : group===2 ? <path d={`M${cx} ${cy-glyph*1.3}L${cx-glyph*1.3} ${cy+glyph}H${cx+glyph*1.3}Z`} fill={color} stroke={pointOutlines?.[i]} strokeWidth="2"/>
          : <circle cx={cx} cy={cy} r={glyph} fill={color} stroke={pointOutlines?.[i]} strokeWidth="2"/>} {(selected===i||Array.isArray(selected)&&selected.includes(i)) && <circle cx={cx} cy={cy} r={glyph+5} fill="none" stroke="white" strokeWidth="2"/>}</g>;
      })}
      {centers.map((row,i) => <g key={i} stroke={palette[i%palette.length]} fill="none" strokeWidth="2"><title>C{i} center: {vector(row)}</title><circle cx={x(row[0])} cy={y(row[1]||0)} r={glyph+3}/><path d={`M${x(row[0])-glyph-7} ${y(row[1]||0)}H${x(row[0])+glyph+7}M${x(row[0])} ${y(row[1]||0)-glyph-7}V${y(row[1]||0)+glyph+7}`}/></g>)}
      {query && <path d={`M${x(query[0])} ${y(query[1]||0)-glyph-4}L${x(query[0])+glyph+4} ${y(query[1]||0)}L${x(query[0])} ${y(query[1]||0)+glyph+4}L${x(query[0])-glyph-4} ${y(query[1]||0)}Z`} stroke="#e2b55a" fill="#171719" strokeWidth="2"/>}
      {drawnLabels.map((label,i)=><text key={`label-${i}`} className="km-mark-label" x={label.x} y={label.y} textAnchor={label.anchor} fontSize={labelSize} fill={label.color} stroke="#080809" strokeWidth="3" paintOrder="stroke">{label.text}</text>)}
    </svg>
    <div className="km-axis-range"><span>{units[0]}: {number(bounds[0])} … {number(bounds[1])}</span><span>{units[1]}: {number(bounds[2])} … {number(bounds[3])}</span></div>
    {showRows && <Table inspect caption="Coordinates and literal identities" headers={['Object', ...units, ...(labels?['Group']:[])]}
      rows={[...points.map((row,i)=>[ids?.[i]??`P${i}`,row[0],row[1]||0,...(labels?[labels[i]===null?'unselected operand':groupNames?.[labels[i]]??`C${labels[i]}`]:[])]),...centers.map((row,i)=>[`${groupNames?.[i]??`C${i}`} center`,row[0],row[1]||0]),...(query?[['query',query[0],query[1]||0]]:[])]} highlight={selected}/>} 
  </div>;
}
export function Axis({ values, centers = [], query, edges = [], domain, title, ids }) {
  const{ref,width,font}=useDrawingBox(),all=[...values,...centers,...(query===undefined?[]:[query])],low=domain?.[0]??Math.min(...all,0),rawHigh=domain?.[1]??Math.max(...all,0),high=rawHigh===low?low+1:rawHigh,span=high-low,margin=font*1.8,baseline=font*3.6;
  const position=value=>margin+(value-low)*(width-2*margin)/span,arrowID=useId().replaceAll(':','');
  const groupedCenters=[...new Map(centers.map(value=>[value,centers.flatMap((other,i)=>other===value?[i]:[])])).entries()];
  // Center names sit above the ruler; a name that would touch another moves below it.
  const upper=[],centerLabels=groupedCenters.map(([value,indices])=>{
    const text=indices.map(i=>`C${i}`).join('/'),px=position(value),anchor=px<margin+font*2?'start':px>width-margin-font*2?'end':'middle',box=textBox(px,font,text,font,anchor);
    const below=upper.some(other=>boxesHit(other,box,font*.3));if(!below)upper.push(box);
    return {value,indices,text,px,anchor,y:below?baseline+font*1.85:font};
  });
  const lowerLabels=centerLabels.some(label=>label.y>baseline),covered=query!==undefined&&centers.some(value=>Math.abs(position(value)-position(query))<font*1.2),queryY=!covered?baseline:lowerLabels?baseline-font*1.3:baseline+font*1.3;
  const height=font*(lowerLabels?8.4:covered?7.6:7),rounded=value=>number(Number(value.toPrecision(3)));
  return <div ref={ref} className="km-plot"><p>{title} · one coordinate ruler.</p>
   <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Literal one-dimensional row and representative coordinates">
    <defs><marker id={arrowID} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="context-stroke"/></marker></defs>
    <line x1={margin} x2={width-margin} y1={baseline} y2={baseline} stroke="#888"/>
    {edges.map((edge,i)=><g key={i}><line x1={position(edge.a[0])} x2={position(edge.b[0])} y1={font*(2.3-.15*i)} y2={font*(2.3-.15*i)} stroke={edge.color||'#ddd'} strokeWidth={edge.strong?3:1.5} strokeDasharray={edge.residual?'5 4':undefined} markerEnd={edge.directed?`url(#${arrowID})`:undefined}/><path d={`M${position(edge.a[0])} ${baseline}V${font*(2.3-.15*i)}M${position(edge.b[0])} ${baseline}V${font*(2.3-.15*i)}`} stroke="#666" fill="none"/></g>)}
    {values.map((value,i)=><circle key={i} cx={position(value)} cy={baseline} r={font*.25} fill={palette[0]}><title>{ids?.[i]??`row ${i}`}: {number(value)}</title></circle>)}
    {centerLabels.map(({value,indices,text,px,anchor,y})=><g key={value} stroke={palette[indices[0]%palette.length]} fill="none" strokeWidth="2"><circle cx={px} cy={baseline} r={font*.45}/><path d={`M${px-font*.65} ${baseline}H${px+font*.65}M${px} ${baseline-font*.65}V${baseline+font*.65}`}/><text x={px} y={y} fontSize={font} stroke="none" fill={palette[indices[0]%palette.length]} textAnchor={anchor}>{text}</text></g>)}
    {query!==undefined&&<g stroke="#e2b55a" strokeWidth="2">{covered&&<line x1={position(query)} x2={position(query)} y1={baseline} y2={queryY+(queryY>baseline?-1:1)*font*.55} strokeDasharray="3 3"/>}<path d={`M${position(query)} ${queryY-font*.55}L${position(query)+font*.55} ${queryY}L${position(query)} ${queryY+font*.55}L${position(query)-font*.55} ${queryY}Z`} fill="#171719"/></g>}
    {[low,high].map((value,i)=><text key={i} x={i?width-margin:margin} y={height-font} textAnchor={i?'end':'start'} fill="#ddd" fontSize={font}>{rounded(value)}</text>)}
   </svg><Table inspect caption="Literal coordinate values and identities" headers={['Object','coordinate']} rows={[...values.map((value,i)=>[ids?.[i]??`row ${i}`,value]),...centers.map((value,i)=>[`C${i} representative`,value]),...(query===undefined?[]:[['query',query]])]}/>
  </div>;
}
export function ThreeCoordinates({rows}) {
 const{ref,width,font}=useDrawingBox(),size=Math.max(12,font*.75),scale=(width-font*4.4)/5.8;
 const project=([a,b,c])=>[width/2+(a-2-(c-2)*.45)*scale,width/2-(b-2+(c-2)*.35)*scale],vertices=Array.from({length:8},(_,i)=>[(i&1)?4:0,(i&2)?4:0,(i&4)?4:0]);
 const edges=vertices.flatMap((row,i)=>[1,2,4].filter(bit=>!(i&bit)).map(bit=>({key:`${i}/${bit}`,axis:i===0,a:project(row),b:project(vertices[i|bit])})));
 // Axis names sit beyond the far end of each axis edge, along its direction.
 const origin=project([0,0,0]),axisLabels=['c0','c1','c2'].map((name,i)=>{const end=[0,0,0];end[i]=4;const [ex,ey]=project(end),dx=ex-origin[0],dy=ey-origin[1],length=Math.hypot(dx,dy),cx=ex+dx/length*font*.9,cy=ey+dy/length*font*.9;return {name,x:cx,y:cy+size*.35,box:textBox(cx,cy+size*.35,name,size,'middle')};});
 const points=rows.map(project),occupied=[...axisLabels.map(label=>label.box),...points.map(([x,y])=>({left:x-font*.35,right:x+font*.35,top:y-font*.35,bottom:y+font*.35}))];
 const rowLabels=points.map(([x,y],i)=>{const spot=placeLabel({x,y,text:String(i),size,offset:font*.45,segments:edges.map(edge=>[edge.a,edge.b]),boxes:occupied,bounds:{left:0,right:width,top:0,bottom:width}});occupied.push(spot.box);return spot;});
 return <div ref={ref} className="km-plot"><p>The three square-array rows become literal three-coordinate observations, each labelled with its row number. Axes c0, c1 and c2 are coordinates 0, 1 and 2; the oblique display preserves identities, and the length calculation uses all three coordinate differences.</p><svg width={width} height={width} viewBox={`0 0 ${width} ${width}`} role="img" aria-label="Three row vectors inside an oblique 0-to-4 coordinate cube">
 {edges.map(edge=><line key={edge.key} x1={edge.a[0]} y1={edge.a[1]} x2={edge.b[0]} y2={edge.b[1]} stroke={edge.axis?'#bbb':'#666'} strokeWidth={edge.axis?2:1}/>)}
 {axisLabels.map(label=><text key={label.name} x={label.x} y={label.y} textAnchor="middle" fill="#ddd" fontSize={size}>{label.name}</text>)}
 {points.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={font*.3} fill={palette[0]}/>)}
 {rowLabels.map((label,i)=><text key={i} x={label.x} y={label.y} textAnchor={label.anchor} fontSize={size} fill="#ddd" stroke="#080809" strokeWidth="3" paintOrder="stroke">{i}</text>)}
 </svg><ArrayRow label="Row 0 minus row 1, in all three coordinates" values={rows[0].map((v,j)=>v-rows[1][j])}/></div>;
}
export function Bars({ rows, maximum = 1, signed = false, title }) {
  return <div className="km-bars"><p>{title} · {signed?'scale −1 to 1':'common zero baseline; scale 0 to '+number(maximum)}</p>
    {rows.map((row,i)=><div key={i} className="km-bar-row"><span>{row.label}: <strong>{number(row.value)}</strong></span><div className="km-bar-track" data-signed={signed||undefined}>
      <i style={{left:signed?`${Math.min(.5,.5+row.value/2)*100}%`:'0',width:`${signed?Math.abs(row.value)*50:row.value/maximum*100}%`,background:row.color||palette[i%palette.length]}}/>
    </div></div>)}
  </div>;
}
/* A merge tree sized to its column. Leaves stand side by side when their labels
 * fit; otherwise the same tree is drawn sideways, one leaf per row, so no tree
 * pans. Leaf colours come from the caller's partition (neutral by default). */
export function Tree({ tree, prefix = tree.merges.length, selected, rotation = false, threshold, leafNames, leafColors }) {
  const count=tree.points.length, { ref,width,font }=useDrawingBox();
  const names=tree.points.map((_,id)=>leafNames?.[id]??`P${id}`), longest=Math.max(...names.map(name=>name.length),1);
  const labelWidth=longest*font*.62, pitch=Math.max(labelWidth+font*.6,font*1.5), upright=count*pitch<=width;
  const heights=tree.merges.map(row=>row.height), top=Math.max(...heights,0), scaleTop=Math.max(top*1.04,threshold??0)||1, positions=new Map(), order=[];
  function locate(id) {
    const node=tree.nodes[id];
    if (node.left===undefined) { order.push(id); return; }
    locate(rotation?node.right:node.left); locate(rotation?node.left:node.right);
  }
  locate(tree.root.id);
  let svgHeight, place, leafLabel, cutLine;
  if (upright) {
    svgHeight=Math.max(240,font*12); const base=svgHeight-font*2.2, crown=font*1.2, along=i=>pitch/2+i*(width-pitch)/Math.max(count-1,1), level=h=>base-(base-crown)*h/scaleTop;
    place=(i,h)=>({x:along(i),y:level(h)}); leafLabel=p=>({x:p.x,y:svgHeight-font*.6,anchor:'middle'});
    cutLine=t=>({x1:font*.3,x2:width-font*.3,y1:level(t),y2:level(t)});
  } else {
    const rowPitch=font*1.45, labelColumn=labelWidth+font*.7, reach=width-font*.8, level=h=>labelColumn+(reach-labelColumn)*h/scaleTop;
    svgHeight=count*rowPitch+font*.8; place=(i,h)=>({x:level(h),y:font*.4+rowPitch*(i+.5)}); leafLabel=p=>({x:labelColumn-font*.35,y:p.y+font*.35,anchor:'end'});
    cutLine=t=>({x1:level(t),x2:level(t),y1:font*.2,y2:svgHeight-font*.2});
  }
  order.forEach((id,i)=>positions.set(id,place(i,0)));
  tree.merges.forEach(node=>{const a=positions.get(node.left),b=positions.get(node.right),p=place(0,node.height);
    positions.set(node.id,upright?{x:(a.x+b.x)/2,y:p.y}:{x:p.x,y:(a.y+b.y)/2});});
  const branch=(a,b,c)=>upright?`M${a.x} ${a.y}V${c.y}H${b.x}V${b.y}`:`M${a.x} ${a.y}H${c.x}V${b.y}H${b.x}`;
  return <div ref={ref}>
    <p>Branch height is measured {upright?'upward':'rightward'} from the leaves{upright?'':', one leaf per row'}; the order of the leaves is layout.</p>
    <svg viewBox={`0 0 ${width} ${svgHeight}`} width={width} height={svgHeight} role="img" aria-label="Actual child branches, heights and persistent node IDs" style={{display:'block',maxWidth:'100%'}}>
      {tree.merges.slice(0,prefix).map(node=>{const a=positions.get(node.left),b=positions.get(node.right),c=positions.get(node.id),active=selected!==undefined&&node.members.includes(selected);
        return <g key={node.id}><path d={branch(a,b,c)} fill="none" stroke={active?'#e2b55a':'#b2b2bc'} strokeWidth={active?3:1.5}/><circle cx={c.x} cy={c.y} r="4" fill="#ddd"/></g>;})}
      {order.map(id=>{const spot=leafLabel(positions.get(id)),box=textBox(spot.x,spot.y,names[id],font,spot.anchor);
        return <g key={id}>{selected===id&&<line x1={box.left} x2={box.right} y1={spot.y+font*.42} y2={spot.y+font*.42} stroke="#fff" strokeWidth="2"/>}
          <text x={spot.x} y={spot.y} fill={selected===id?'#fff':leafColors?.[id]??'#ddd'} fontWeight={selected===id?700:undefined} textAnchor={spot.anchor} fontSize={font}>{names[id]}</text></g>;})}
      {threshold!==undefined&&<line {...cutLine(threshold)} stroke="#e2b55a" strokeDasharray="5 4"/>}
    </svg>
    <Table inspect caption="Persistent branch fields" headers={['Node','left','right','height','leaf count','members']}
      rows={tree.merges.slice(0,prefix).map(row=>[row.id,row.left,row.right,row.height,row.members.length,row.members.map(i=>leafNames?.[i]??`P${i}`).join(', ')])}/>
  </div>;
}
