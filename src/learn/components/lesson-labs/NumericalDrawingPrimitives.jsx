import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useLabelClearance } from './labelClearance.js';
export const C = {
  a: '#97bfca',
  b: '#edc267',
  c: '#b8a6da',
  reference: '#ded5bf',
  invalid: '#e6a1b0',
  neutral: '#aaa',
  selection: '#fff'
};
export const number = (value, precision = 8) => !Number.isFinite(value) ? 'unavailable' : value === 0 ? '0' : Math.abs(value) < 1e-5 || Math.abs(value) >= 1e7 ? value.toExponential(5) : String(Number(value.toPrecision(precision)));
export function Figure({
  id,
  caption,
  children
}) {
  return <figure className="nm-mechanism" data-mechanism={id}>{children}<figcaption>{caption}</figcaption></figure>;
}
export function Panels({
  children
}) {
  return <div className="nm-panels">{children}</div>;
}
export function Facts({
  rows
}) {
  return <dl className="nm-facts">{rows.map(([label, value, role], i) => <div key={i}><dt>{role && <i className={'nm-key ' + role} style={{
          color: C[role]
        }} />}{label}</dt><dd>{value}</dd></div>)}</dl>;
}
export function Table({
  headers,
  rows,
  caption
}) {
  const ref = useRef(null),
    [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current;
    const update = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [rows, headers]);
  return <div className="nm-table"><p className="nm-table-caption">{caption}</p>{overflow && <p className="nm-scroll-cue">Scroll the table horizontally to read all columns; keyboard: focus it and use the arrow keys.</p>}<div ref={ref} className="nm-table-scroll" role="region" aria-label={caption + '; scroll horizontally when needed'} tabIndex={0}><table aria-label={caption}><thead><tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody></table></div></div>;
}
// Lesson-local label slot search for moving marks. The label is tried at a ring of
// offsets (in font units) around its point; the first slot whose estimated box stays inside
// the plotting area and is crossed by no drawn line, point or earlier box is returned in the
// object form mark() accepts, with fixed: true so the shared clearance pass leaves it alone.
export function freeOffset(p, point, text, {
  lines = [],
  points = [],
  boxes = [],
  domain,
  range,
  candidates = [[.7, -.7], [-.7, -.7], [.7, 1.35], [-.7, 1.35], [0, -.95], [0, 1.6], [1, .35], [-1, .35], [1.1, -1.5], [-1.1, -1.5], [1.1, 2.1], [-1.1, 2.1], [0, -1.8], [0, 2.45], [1.6, -.7], [-1.6, -.7], [1.6, 1.35], [-1.6, 1.35], [1.8, -2.2], [-1.8, -2.2], [1.8, 2.8], [-1.8, 2.8]],
  halo = false
} = {}) {
  candidates = [...candidates, ...[1.2, 1.8, 2.5, 3.2, 4.2, 5.2].flatMap(r => Array.from({ length: 16 }, (_, k) => [+(r * Math.cos(k * Math.PI / 8)).toFixed(2), +(r * Math.sin(k * Math.PI / 8) + .35).toFixed(2)]))];
  const f = p.f, xx = p.x(point[0]), yy = p.y(point[1]), w = String(text).length * .62 * f, pad = .2 * f;
  const L = p.x(domain[0]), R = p.x(domain[1]), T = p.y(range[1]) - .8 * f, B = p.y(range[0]);
  const segs = [];
  // The plot draws its own zero line whenever the value range spans zero.
  if (range[0] < 0 && range[1] > 0) lines = [...lines, [[domain[0], 0], [domain[1], 0]]];
  for (const line of lines) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    if (![a[0], a[1], b[0], b[1]].every(Number.isFinite)) continue;
    segs.push([p.x(a[0]), p.y(a[1]), p.x(b[0]), p.y(b[1])]);
  }
  const hits = box => {
    let n = 0;
    const [l, t, r, b] = [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad];
    const inBox = (px, py) => px > l && px < r && py > t && py < b;
    for (const [x1, y1, x2, y2] of segs) {
      const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (.15 * f)));
      for (let k = 0; k <= steps; k++) if (inBox(x1 + (x2 - x1) * k / steps, y1 + (y2 - y1) * k / steps)) { n++; break; }
    }
    for (const q of [point, ...points]) {
      const px = p.x(q[0]), py = p.y(q[1]), rr = .55 * f;
      if (px + rr > l && px - rr < r && py + rr > t && py - rr < b) n++;
    }
    for (const o of boxes) if (o[0] < r && o[2] > l && o[1] < b && o[3] > t) n += 10;
    if (box[0] < L || box[2] > R || box[1] < T || box[3] > B) n += 100;
    return n;
  };
  let best = null;
  for (const [dx, dy] of candidates) {
    const X = xx + dx * f, Y = yy + dy * f;
    const box = [dx > 0 ? X : dx < 0 ? X - w : X - w / 2, Y - .98 * f, dx > 0 ? X + w : dx < 0 ? X : X + w / 2, Y + .42 * f];
    const n = hits(box);
    if (!best || n < best.n) best = { n, dx, dy, box };
    if (n === 0) break;
  }
  return { dx: best.dx, dy: best.dy, halo, fixed: true, box: best.box, leader: Math.hypot(best.dx, best.dy - .35) > 2.6 };
}
export function Plot({
  domain = [0, 1],
  range = [0, 1],
  xLabel = 'x',
  yLabel = 'f(x)',
  description,
  equal = false,
  lanes,
  axes = true,
  children
}) {
  const ref = useRef(null),
    fontRef = useRef(null),
    [size, setSize] = useState({
      width: 500,
      font: 16
    });
  const uid = useId().replaceAll(':', '');
  useLabelClearance(ref);
  useLayoutEffect(() => {
    const update = () => {
      const width = ref.current.getBoundingClientRect().width;
      const font = Math.min(parseFloat(getComputedStyle(document.documentElement).fontSize), Math.max(14, width / 22)) /* a narrow column with a large default font keeps about 22 label widths across; labels stay at 12 CSS px or more */;
      setSize(old => Math.abs(old.width - width) < .1 && Math.abs(old.font - font) < .01 ? old : {
        width,
        font
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    observer.observe(fontRef.current);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  // Axis titles are reflowing HTML around the drawing; the SVG keeps only ticks and short labels.
  // Lane drawings replace meaningless numeric y ticks with named lanes.
  const laneWidth = lanes && lanes.length ? Math.max(...lanes.map(([, label]) => String(label).length)) * .56 * .875 + 1.1 : 0;
  const f = size.font,
    w = Math.max(200, size.width),
    left = !axes ? .6 * f : lanes ? Math.max(.8, laneWidth) * f : 4 * f,
    right = 1.3 * f,
    top = 1.3 * f,
    bottom = axes ? 2 * f : .8 * f;
  const plotWidth = Math.max(80, w - left - right);
  const plotHeight = equal ? plotWidth * (range[1] - range[0]) / (domain[1] - domain[0]) : lanes ? Math.max(3, lanes.length * 2.4) * f : Math.max(8 * f, Math.min(13 * f, .55 * w));
  const ticks = values => {
    const span = Math.abs(values[1] - values[0]);
    const digits = Math.min(14, Math.max(3, Math.ceil(-Math.log10(span)) + 3));
    const text = values.map(v => Math.abs(v) >= 1e4 || v !== 0 && Math.abs(v) < .001 ? v.toExponential(2).replace(/e\+?(-?)(\d+)$/, (_, sign, power) => '×10' + (sign ? '⁻' : '') + power.replace(/[0-9]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])) : String(Number(v.toPrecision(digits))));
    // Ends that are distinct binary64 numbers but round to the same label (steps near one ulp)
    // print in shortest round-trip form, which always tells two different doubles apart.
    return (text[0] === text[1] && values[0] !== values[1] ? values.map(String) : text).map(t => t.replace(/^-/, '−'));
  };
  // Two long end-tick labels on a narrow plot would touch: drop the right one a line lower.
  const tickWidth = label => String(label).length * .62 * .875 * f,
    xTickText = ticks(domain),
    // An end-tick label wider than the drawing (a step near one ulp) moves into the HTML axis title.
    xTicksInTitle = axes && Math.max(...xTickText.map(t => String(t).length)) * .62 * .875 * f > plotWidth + right - .3 * f,
    stagger = axes && !xTicksInTitle && tickWidth(xTickText[0]) + tickWidth(xTickText[1]) > plotWidth - .6 * f;
  // Long y tick labels would not fit the left margin: state the plotted range in the HTML axis title instead.
  const yTickText = ticks(range),
    yTicksInTitle = axes && !lanes && yTickText.some(t => String(t).length * .5 * .875 * f > left - .5 * f);
  const height = top + plotHeight + bottom + (stagger ? 1.1 * f : 0);
  const x = value => left + (value - domain[0]) / (domain[1] - domain[0]) * plotWidth;
  const y = value => top + (range[1] - value) / (range[1] - range[0]) * plotHeight;
  const line = (a, b, color = C.neutral, props = {}) => <line x1={x(a[0])} y1={y(a[1])} x2={x(b[0])} y2={y(b[1])} stroke={color} strokeWidth="2" {...props} />;
  const path = (points, color = C.reference, props = {}) => <path d={points.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])},${y(p[1])}`).join(' ')} fill="none" stroke={color} strokeWidth="2.5" {...props} />;
  const curve = (fn, color = C.reference, lo = domain[0], hi = domain[1], props = {}) => path(Array.from({
    length: 181
  }, (_, i) => {
    const xx = lo + (hi - lo) * i / 180;
    return [xx, fn(xx)];
  }), color, props);
  const polygon = (points, color = C.a, props = {}) => <polygon points={points.map(p => `${x(p[0])},${y(p[1])}`).join(' ')} fill={color} fillOpacity=".22" {...props} />;
  const area = (fn, lo, hi, color = C.a, baseline = 0) => polygon([[lo, baseline], ...Array.from({
    length: 81
  }, (_, i) => {
    const xx = lo + (hi - lo) * i / 80;
    return [xx, fn(xx)];
  }), [hi, baseline]], color);
  const mark = (point, role = 'a', label = '', selected = false, place = 'above') => {
    const xx = x(point[0]),
      yy = y(point[1]),
      r = .25 * f,
      color = C[role] || role;
    return <g>{role === 'b' ? <rect x={xx - r} y={yy - r} width={2 * r} height={2 * r} fill={color} /> : role === 'c' ? <path d={`M${xx} ${yy - r * 1.4}l${r * 1.4} ${r * 1.4}l${-r * 1.4} ${r * 1.4}l${-r * 1.4} ${-r * 1.4}Z`} fill={color} /> : role === 'invalid' ? <path d={`M${xx - r} ${yy - r}l${2 * r} ${2 * r}m0 ${-2 * r}l${-2 * r} ${2 * r}`} fill="none" stroke={color} strokeWidth="2.5" /> : <circle cx={xx} cy={yy} r={r} fill={role === 'reference' ? '#0d0d0d' : color} stroke={color} strokeWidth="2" />}{selected && <circle cx={xx} cy={yy} r={r * 2} fill="none" stroke={C.selection} strokeWidth="2" />}{label && (typeof place === 'object' ? <text {...place.fixed ? {} : { 'data-clear': '', 'data-ax': xx, 'data-ay': yy }} x={xx + place.dx * f} y={yy + place.dy * f} textAnchor={place.anchor || (place.dx > 0 ? "start" : place.dx < 0 ? "end" : "middle")} fill={color} {...place.halo ? { stroke: '#050505', strokeWidth: 4, paintOrder: 'stroke' } : {}}>{label}</text> : <text data-clear="" data-ax={xx} data-ay={yy} x={xx < left + 2 * f ? xx + .35 * f : xx > left + plotWidth - 2 * f ? xx - .35 * f : xx} y={place === 'below' ? yy + 1.35 * f : Math.max(top + .8 * f, yy - .6 * f)} textAnchor={xx < left + 2 * f ? "start" : xx > left + plotWidth - 2 * f ? "end" : "middle"} fill={color}>{label}</text>)}</g>;
  };
  const arrow = (a, b, color = C.neutral) => line(a, b, color, {
    markerEnd: `url(#nm-arrow-${uid})`
  });
  return <div ref={ref} className="nm-plot">{axes && !lanes && yLabel && <p className="nm-axis nm-axis-y">{yLabel}{yTicksInTitle ? `; plotted from ${yTickText[0]} to ${yTickText[1]}` : ''}</p>}<span ref={fontRef} aria-hidden="true" style={{
      position: 'absolute',
      width: '1rem',
      height: 0,
      visibility: 'hidden'
    }} /><svg width="100%" height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={description || (lanes ? `${lanes.map(([, label]) => label).join(', ')} along ${xLabel}` : `${yLabel} against ${xLabel}`)} style={{
      fontSize: .875 * f
    }}><defs><clipPath id={'nm-clip-' + uid}><rect x={left - .5 * f} y={top - .5 * f} width={plotWidth + f} height={plotHeight + f} /></clipPath><marker id={'nm-arrow-' + uid} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="context-stroke" /></marker><pattern id={'nm-hatch-' + uid} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke={C.invalid} strokeWidth="1" /></pattern></defs>{axes && <path d={lanes ? `M${left} ${top + plotHeight}H${left + plotWidth}` : `M${left} ${top}V${top + plotHeight}H${left + plotWidth}`} stroke="#666" fill="none" />}{axes && !lanes && range[0] < 0 && range[1] > 0 && line([domain[0], 0], [domain[1], 0], '#555')}{axes && !xTicksInTitle && domain.map((v, i) => <text key={i} x={x(v)} y={top + plotHeight + (stagger && i ? 2.35 : 1.5) * f} textAnchor={i === 0 ? "start" : "end"}>{ticks(domain)[i]}</text>)}{axes && !lanes && !yTicksInTitle && range.map((v, i) => <text key={i} x={left - .4 * f} y={y(v) + .3 * f} textAnchor="end">{ticks(range)[i]}</text>)}{lanes && lanes.map(([value, label]) => <text key={label} className="nm-lane" x={left - .5 * f} y={y(value) + .3 * f} textAnchor="end">{label}</text>)}<g clipPath={`url(#nm-clip-${uid})`}>{children({
          x,
          y,
          f,
          line,
          path,
          curve,
          polygon,
          area,
          mark,
          arrow,
          hatch: `url(#nm-hatch-${uid})`
        })}</g></svg>{axes && (xLabel || xTicksInTitle) && <p className="nm-axis nm-axis-x">{xLabel}{xTicksInTitle ? `${xLabel ? '; ' : ''}plotted from ${xTickText[0]} to ${xTickText[1]}` : ''}</p>}</div>;
}
export function Equation({
  children
}) {
  return <p className="nm-operation">{children}</p>;
}
export function Weighted({
  nodes,
  divisor = 1,
  label = 'Signed weighted contributions',
  available = true,
  unavailableReason = 'Distinct sample coordinates are required',
  precision = 8
}) {
  const products = nodes.map(n => n.value * n.weight),
    bound = Math.max(1e-15, ...products.map(Math.abs));
  return <><div className="nm-contributions">{nodes.map((n, i) => <div key={i}><span className={'nm-key ' + (n.role || 'neutral')} style={{
          color: C[n.role] || C.neutral
        }} />{n.label ?? `sample ${i}`}: {number(n.weight)} × {number(n.value, precision)}<div className="nm-signed-track"><i style={{
            left: products[i] < 0 ? `${50 + 50 * products[i] / bound}%` : '50%',
            width: `${50 * Math.abs(products[i]) / bound}%`,
            background: C[n.role] || C.neutral
          }} /></div><span>{number(products[i], precision)}</span></div>)}</div><Equation>{label}: ({products.map(value => number(value, precision)).join(' + ')}){available ? <>{precision > 8 && <> = stored numerator {number(products.reduce((a, b) => a + b, 0), 17)}</>} / {number(divisor)} = {number(products.reduce((a, b) => a + b, 0) / divisor)}.</> : <> = stored numerator {number(products.reduce((a, b) => a + b, 0))}. Division not performed: {unavailableReason}. No derivative value is assigned.</>} Signed bars share range ±{number(bound)}.</Equation></>;
}
