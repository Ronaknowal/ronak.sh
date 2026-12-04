import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { flowNumber } from '../LessonFlow.jsx';
export const hues = ['#f2b85b', '#72b9eb', '#e99ac7', '#b6a3ed', '#e58d79', '#90c9c1', '#d8d1b9', '#c5a578', '#959dcf', '#c1a8b8'];
export const number = (value, digits = 6) => Number.isFinite(value) ? flowNumber(value, digits) : value === Infinity ? '∞' : 'undefined';
// Keep a small nonzero quantity distinguishable from an exact zero.
export const adaptiveNumber = (value, digits = 6) => Number.isFinite(value) && value !== 0 && (Math.abs(value) < 10 ** -digits || Math.abs(value) >= 1e7) ? value.toExponential(5) : number(value, digits);
export function Drawing({
  children,
  caption,
  className = ''
}) {
  return <figure className={`manifold-drawing ${className}`}><div className="manifold-scenes">{children}</div>{caption && <figcaption>{caption}</figcaption>}</figure>;
}
// A table keeps its columns while their cells wrap. When even the wrapped layout is wider
// than the column, every row becomes one card whose cells carry their column heading.
// A table longer than twelve rows first shows an excerpt, its row count and a show-all button.
export function Table({
  caption,
  headers,
  rows,
  excerpt = 8
}) {
  const wrap = useRef(null), table = useRef(null);
  const [stacked, setStacked] = useState(false), [all, setAll] = useState(false);
  const long = rows.length > 12, shown = long && !all ? rows.slice(0, excerpt) : rows;
  const measure = useCallback(() => {
    const element = table.current, box = wrap.current;
    if (!element || !box) return;
    const was = element.classList.contains('manifold-table-stacked');
    if (was) element.classList.remove('manifold-table-stacked');
    const needed = element.scrollWidth;
    if (was) element.classList.add('manifold-table-stacked');
    const next = needed > box.clientWidth + 1;
    setStacked(prior => prior === next ? prior : next);
  }, []);
  useLayoutEffect(measure);
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(wrap.current);
    return () => observer.disconnect();
  }, [measure]);
  const label = j => <span className="manifold-cell-label">{headers[j]}: </span>;
  return <div ref={wrap} className="manifold-table">
    <table ref={table} className={stacked ? 'manifold-table-stacked' : undefined}>
      <caption>{caption}{long && <span className="manifold-table-count"> · {all ? `all ${rows.length} rows` : `first ${excerpt} of ${rows.length} rows`}</span>}</caption>
      <thead><tr>{headers.map((v, i) => <th key={i} scope="col">{v}</th>)}</tr></thead>
      <tbody>{shown.map((row, i) => <tr key={i}>{row.map((v, j) => j ? <td key={j}>{label(j)}{v}</td> : <th key={j} scope="row">{label(j)}{v}</th>)}</tr>)}</tbody>
    </table>
    {long && <button type="button" className="manifold-table-toggle" aria-expanded={all} onClick={() => setAll(value => !value)}>{all ? `Show only the first ${excerpt} rows` : `Show all ${rows.length} rows`}</button>}
  </div>;
}
export function Matrix({
  values,
  labels,
  columnLabels,
  caption,
  digits = 6
}) {
  const names = labels || values.map((_, i) => String(i));
  return <Table caption={caption} headers={['row / column', ...(columnLabels || names)]} rows={values.map((row, i) => [names[i], ...row.map(v => number(v, digits))])} />;
}
export function Plot({
  points,
  edges = [],
  path = [],
  caption,
  domain,
  arrows = [],
  circle,
  children,
  ticks,
  yTickLabelX = 32,
  foregroundRelations = false,
  relationPrefix,
  arrowHeadSize = 7,
  arrowHeadContext = false,
  fit = false
}) {
  const marker = useId().replaceAll(':', '');
  const all = [...points, ...arrows.flatMap(a => [{
    x: a[0],
    y: a[1]
  }, {
    x: a[2],
    y: a[3]
  }])];
  const xs = all.map(p => p.x),
    ys = all.map(p => p.y);
  let bounds = domain || [Math.min(...xs) - .5, Math.max(...xs) + .5, Math.min(...ys) - .5, Math.max(...ys) + .5];
  const span = Math.max(bounds[1] - bounds[0], bounds[3] - bounds[2], 1),
    cx = (bounds[0] + bounds[1]) / 2,
    cy = (bounds[2] + bounds[3]) / 2;
  // A label whose mark sits on (or within 4 px of) an earlier labelled mark drops one line per earlier mark, so names never stack.
  const stackIndex = i => points.slice(0, i).filter(q => q.label !== false && points[i].label !== false && Math.abs(q.x - points[i].x) * scaleOf() < 4 && Math.abs(q.y - points[i].y) * scaleOf() < 4 && (q.dx || 9) === (points[i].dx || 9) && (q.dy || -9) === (points[i].dy || -9)).length;
  // fit: fill the drawing box (equal axis scales kept) for dense saved maps.
  const scale = fit ? Math.min(290 / Math.max(bounds[1] - bounds[0], 1e-9), 300 / Math.max(bounds[3] - bounds[2], 1e-9)) : 220 / span,
    x = v => 180 + (v - cx) * scale,
    y = v => (fit ? 172 : 135) - (v - cy) * scale;
  function scaleOf() { return scale; }
  // fit mode uses a taller box: points span y 22-322, the axis sits at 338.
  const axisY = fit ? 338 : 258;
  return <div className="manifold-scene"><svg viewBox={fit ? "0 0 360 370" : "0 0 360 290"} role={foregroundRelations ? "group" : "img"} aria-label={caption}>
    <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth={arrowHeadSize} markerHeight={arrowHeadSize} orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={arrowHeadContext ? 'context-stroke' : 'currentColor'} /></marker></defs>
    <line x1={fit ? 35 : 45} x2={fit ? 325 : 315} y1={axisY} y2={axisY} className="manifold-axis" />
    {(ticks || (fit ? [bounds[0], cx, bounds[1]] : [cx - span / 2, cx, cx + span / 2])).map((v, i) => <g key={i}><line x1={x(v)} x2={x(v)} y1={axisY - 5} y2={axisY + 5} className="manifold-axis" /><text x={x(v)} y={axisY + 24} textAnchor="middle">{number(v, 2)}</text></g>)}
    {ticks && <><line x1="45" x2="45" y1={y(Math.min(...ticks))} y2={y(Math.max(...ticks))} className="manifold-axis" />{ticks.map(v => <g key={v}><line x1="40" x2="50" y1={y(v)} y2={y(v)} className="manifold-axis" /><text x={yTickLabelX} y={y(v) + 5} textAnchor="end">{v}</text></g>)}</>}
    {circle && <circle cx={x(circle[0])} cy={y(circle[1])} r={circle[2] * scale} fill="none" stroke="#838a94" strokeDasharray="4 4" />}
    {edges.map(([a, b,, kind], i) => <line key={i} x1={x(points[a].x)} y1={y(points[a].y)} x2={x(points[b].x)} y2={y(points[b].y)} stroke={kind === 'missing' ? hues[2] : kind === 'new' ? hues[1] : '#838a94'} strokeWidth="1.5" strokeDasharray={kind === 'missing' ? '5 3' : undefined} />)}
    {path.slice(1).map((b, i) => <line key={i} x1={x(points[path[i]].x)} y1={y(points[path[i]].y)} x2={x(points[b].x)} y2={y(points[b].y)} stroke={hues[0]} strokeWidth="4" />)}
    {arrows.map(([a, b, c, d, color = hues[0]], i) => <line key={i} x1={x(a)} y1={y(b)} x2={x(c)} y2={y(d)} stroke={color} color={color} strokeWidth="2" markerEnd={`url(#${marker})`} />)}
    {points.map((p, i) => <g key={p.id ?? i}><circle cx={x(p.x)} cy={y(p.y)} r={p.selected ? 7 : 4} fill={p.color || hues[i % hues.length]} stroke={p.selected ? '#fff3d4' : 'none'} strokeWidth="2" />{p.label !== false && !(foregroundRelations && p.selected) && <text x={x(p.x) + (p.dx || 9)} y={y(p.y) + (p.dy || -9) + 22 * stackIndex(i)} fill={p.color || hues[i % hues.length]}>{p.id ?? i}</text>}</g>)}
    {foregroundRelations && <g data-neighbor-foreground="true">
      {edges.map(([a,b,,kind], i)=><g key={i}><line x1={x(points[a].x)} y1={y(points[a].y)} x2={x(points[b].x)} y2={y(points[b].y)} stroke="#0b0b0b" strokeWidth="6"/><line x1={x(points[a].x)} y1={y(points[a].y)} x2={x(points[b].x)} y2={y(points[b].y)} stroke={kind==='missing'?hues[2]:kind==='new'?hues[1]:'#e0e2e7'} strokeWidth="2.5" strokeDasharray={kind==='missing'?'5 3':undefined}/></g>)}
      {points.filter(p=>p.relation).map(p=><a key={p.id} id={`${relationPrefix}-point-${p.id}`} href={`#${relationPrefix}-${p.relation==='new'?'map':'input'}-${p.id}`} aria-label={`Source ${p.id}: ${p.relation==='common'?'C common':p.relation==='missing'?'M missing from map':'N new in map'}; open ranked image`}>
        <title>{`ID ${p.id} · ${p.relation}`}</title>
        <circle cx={x(p.x)} cy={y(p.y)} r="9" fill="none" stroke="#0b0b0b" strokeWidth="5"/>
        {p.relation==='new'?<path d={`M${x(p.x)} ${y(p.y)-10}l10 10l-10 10l-10-10Z`} stroke={hues[1]} strokeWidth="3" fill="none"/>:<circle cx={x(p.x)} cy={y(p.y)} r="9" fill="none" stroke={p.relation==='missing'?hues[2]:'#e0e2e7'} strokeWidth="3" strokeDasharray={p.relation==='missing'?'4 3':undefined}/>}
      </a>)}
      {points.filter(p=>p.selected).map(p=><g key={p.id}><circle cx={x(p.x)} cy={y(p.y)} r="10" fill={hues[0]} stroke="#fff3d4" strokeWidth="2"/><text x={x(p.x)+12} y={y(p.y)-12} fill={hues[0]}>{p.id}</text></g>)}
    </g>}
    {children?.({
        x,
        y,
        scale
      })}
  </svg><p className="manifold-axis-label">{caption}{fit ? ' · equal axis scales, no pixel units' : ' · equal axis scales'}</p></div>;
}
export function Line({
  values,
  labels,
  caption,
  compared,
  bound,
  colors = hues.slice(0, 7),
  selected
}) {
  const extents = [...values, ...(compared || [])],
    min = bound ? -bound : Math.min(...extents) - .5,
    max = bound ? bound : Math.max(...extents) + .5;
  const x = value => 35 + (value - min) / (max - min) * 290;
  // Marks closer than 14 px on the same label tier hide their ruler labels; the key below keeps every ID.
  const coincident = values.some((v, i) => values.some((u, j) => j > i && (j - i) % 2 === 0 && Math.abs(x(u) - x(v)) < 14));
  return <div className="manifold-scene"><svg viewBox="0 0 360 150" role="img" aria-label={caption}>
    <line x1="35" x2="325" y1="72" y2="72" className="manifold-axis" />
    {[min, (min + max) / 2, max].map((v, i) => <g key={i}><line x1={x(v)} x2={x(v)} y1="65" y2="80" className="manifold-axis" /><text x={x(v)} y="140" textAnchor="middle">{number(v, 2)}</text></g>)}
    {compared?.map((v, i) => <g key={i}><circle cx={x(v)} cy="38" r="4" fill="none" stroke={colors[i % colors.length]} /><line x1={x(v)} y1="38" x2={x(values[i])} y2="72" stroke={colors[i % colors.length]} strokeDasharray="3 3" /></g>)}
    {selected !== undefined && <circle cx={x(values[selected])} cy="72" r="11" fill="none" stroke="#fff3d4" strokeWidth="2" />}
    {values.map((v, i) => <circle key={i} cx={x(v)} cy="72" r="5" fill={colors[i % colors.length]} />)}
    {!coincident && values.map((v, i) => <text key={i} x={x(v)} y={i % 2 ? 112 : 22} textAnchor="middle" fill={colors[i % colors.length]}>{labels?.[i] || String(i)}</text>)}
  </svg><p>{caption}{coincident ? ' · coincident marks retain the distinct IDs listed below.' : ''}</p><ul className="manifold-key">{values.map((v, i) => <li key={i} style={{
        color: colors[i % colors.length]
      }}>{labels?.[i] || i}: {number(v)}{compared ? ` (old ${number(compared[i])})` : ''}</li>)}</ul></div>;
}
export function Bars({
  values,
  labels,
  caption,
  max = 1,
  suffix = '',
  colors = hues.slice(0, 7),
  format = number
}) {
  return <div className="manifold-bars"><p>{caption} · common scale 0–{number(max)}{suffix}</p>{values.map((v, i) => <div key={i} className="manifold-bar-row"><span>{labels?.[i] || i}: {format(v)}{suffix}</span><div className="manifold-bar-axis"><span style={{
          width: `${100 * v / max}%`,
          background: colors[i % colors.length]
        }} /></div></div>)}</div>;
}
export function Curve({
  curves,
  caption,
  xmin = 0,
  xmax = 4,
  ymax = 1,
  marks = []
}) {
  const x = v => 35 + (v - xmin) / (xmax - xmin) * 285,
    y = v => 215 - v / ymax * 180;
  return <div className="manifold-scene"><svg viewBox="0 0 360 265" role="img" aria-label={caption}><path d="M35 25 V215 H330" className="manifold-axis" fill="none" />
    {[0, ymax / 2, ymax].map((v, i) => <text key={i} x="28" y={y(v) + 4} textAnchor="end">{number(v, 2)}</text>)}
    {[xmin, (xmin + xmax) / 2, xmax].map((v, i) => <text key={i} x={x(v)} y="245" textAnchor="middle">{number(v, 2)}</text>)}
    {curves.map((curve, i) => <path key={i} d={Array.from({
        length: 121
      }, (_, j) => {
        const v = xmin + j / 120 * (xmax - xmin);
        return `${j ? 'L' : 'M'}${x(v)} ${y(Math.min(ymax, curve.fn(v)))}`;
      }).join(' ')} stroke={curve.color || hues[i]} strokeWidth="2.5" fill="none" />)}
    {marks.map(([a, b, color = hues[0], label], i) => <circle key={i} cx={x(a)} cy={y(b)} r="5" fill={color}>{label && <title>{label}</title>}</circle>)}
  </svg><p>{caption}</p><ul className="manifold-key">{curves.map((curve, i) => <li key={i} style={{
        color: curve.color || hues[i]
      }}>{curve.label}</li>)}</ul>{marks.some(mark=>mark[3])&&<ul className="manifold-key">{marks.map(([a,b,color=hues[0], label], i)=>label&&<li key={i} style={{color}}>{label}: r={number(a)}, value={number(b, 9)}</li>)}</ul>}</div>;
}
export function Digit({
  row,
  title
}) {
  return <figure className="manifold-digit"><svg viewBox="0 0 80 80" role="img" aria-label={`${title || `Source ${row[0]}`}: 8 by 8 block counts`}>
    {row.slice(2).map((v, i) => <rect key={i} x={i % 8 * 10} y={Math.floor(i / 8) * 10} width="10" height="10" fill={`rgb(${Math.round(v / 16 * 235)},${Math.round(v / 16 * 235)},${Math.round(v / 16 * 235)})`} stroke="#282828" strokeWidth=".25" />)}
  </svg><figcaption>{title || `ID ${row[0]}`}<br />label {row[1]}</figcaption></figure>;
}
