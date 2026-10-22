import { Fragment, createContext, useContext, useEffect, useId, useRef, useState } from 'react';

const WidthContext = createContext(null);

const SUPERSCRIPT = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const toSuperscript = value => String(value).split('').map(c => SUPERSCRIPT[c] ?? c).join('');

/** Readable numbers: never "NaN", "Infinity" or "1e-7"; small values keep significant digits. */
export const fmt = (value, digits = 5) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const size = Math.abs(value);
  if (size < 1e-5 || size >= 1e5 || Number(value.toFixed(digits)) === 0) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    return `${Number(mantissa).toString().replace('-', '−')} × 10${toSuperscript(Number(exponent))}`;
  }
  return Number(value.toFixed(digits)).toString().replace('-', '−');
};
export const samples = (fn, a, b, count = 160) => Array.from({ length: count + 1 }, (_, i) => ({ x: a + (b - a) * i / count, y: fn(a + (b - a) * i / count) }));

/** Mini notation: x_n, x_{n+1}, x^2, 2^{−1/n} become real sub/superscripts. */
export function parseRich(text) {
  const parts = [];
  let buffer = '', i = 0;
  while (i < text.length) {
    const c = text[i];
    if ((c === '_' || c === '^') && i + 1 < text.length) {
      let body;
      if (text[i + 1] === '{') {
        const close = text.indexOf('}', i + 2);
        body = text.slice(i + 2, close < 0 ? text.length : close);
        i = close < 0 ? text.length : close + 1;
      } else {
        body = text[i + 1];
        i += 2;
      }
      if (buffer) parts.push({ kind: 'text', text: buffer });
      buffer = '';
      parts.push({ kind: c === '_' ? 'sub' : 'sup', text: body });
    } else {
      buffer += c;
      i += 1;
    }
  }
  if (buffer) parts.push({ kind: 'text', text: buffer });
  return parts;
}
const SUB_CHARS = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', x: 'ₓ', '+': '₊', '-': '₋', '−': '₋', '(': '₍', ')': '₎', '=': '₌' };
const SUP_CHARS = { ...SUPERSCRIPT, '−': '⁻', '+': '⁺', n: 'ⁿ', k: 'ᵏ', i: 'ⁱ', p: 'ᵖ', '(': '⁽', ')': '⁾', '/': 'ᐟ' };
/** Plain-text form for titles and aria-labels: Unicode scripts where they exist, otherwise the bare characters. */
export function plain(text) {
  if (typeof text !== 'string') return text;
  return parseRich(text).map(part => {
    if (part.kind === 'text') return part.text;
    const table = part.kind === 'sub' ? SUB_CHARS : SUP_CHARS;
    return [...part.text].every(c => table[c]) ? [...part.text].map(c => table[c]).join('') : part.text;
  }).join('');
}
export function Rich({ children }) {
  if (typeof children !== 'string') return children ?? null;
  return <>{parseRich(children).map((part, i) => part.kind === 'text' ? <Fragment key={i}>{part.text}</Fragment> : part.kind === 'sub' ? <sub key={i}>{part.text}</sub> : <sup key={i}>{part.text}</sup>)}</>;
}
function svgRich(text) {
  const parts = parseRich(text);
  if (parts.length === 1 && parts[0].kind === 'text') return text;
  let shift = 0;
  const nodes = parts.map((part, i) => {
    const target = part.kind === 'sub' ? 4 : part.kind === 'sup' ? -6 : 0;
    const dy = target - shift;
    shift = target;
    return <tspan key={i} dy={dy || undefined} fontSize={part.kind === 'text' ? undefined : '0.74em'}>{part.text}</tspan>;
  });
  if (shift) nodes.push(<tspan key="reset" dy={-shift}>{'​'}</tspan>);
  return nodes;
}
/** Approximate painted width of a 14-unit monospace label. */
export function textWidth(text, size = 14) {
  if (typeof text !== 'string') return String(text ?? '').length * size * .6;
  return parseRich(text).reduce((sum, part) => sum + part.text.length * (part.kind === 'text' ? 1 : .74), 0) * size * .6;
}

/** Root-relative logical width so labels keep their size at 200% text; height may depend on width. */
export function Canvas({ label, width = 520, height = 320, bounded = false, children }) {
  const ref = useRef(null);
  const [available, setAvailable] = useState(width);
  const [overflows, setOverflows] = useState(false);
  useEffect(() => {
    const host = ref.current;
    const measure = () => {
      const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
      setAvailable(Math.min(width, host.clientWidth * 16 / rootSize));
      setOverflows(host.scrollHeight > host.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    for (const child of host.children) observer.observe(child);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [width]);
  const logicalWidth = Math.max(300, available);
  const adaptive = typeof children === 'function';
  const actualWidth = adaptive ? logicalWidth : width;
  const actualHeight = typeof height === 'function' ? height(actualWidth) : height;
  return <div className="ra-canvas">
    <div className={`ra-scroll ${bounded ? 'ra-reading-bounded' : ''}`} ref={ref}
      tabIndex={bounded ? 0 : undefined} role={bounded ? 'region' : undefined}
      aria-label={bounded ? `${plain(label)}; vertically scrollable complete diagram` : undefined}>
      <svg className="ra-svg" role="img" aria-label={plain(label)}
        viewBox={`0 0 ${actualWidth} ${actualHeight}`}
        style={adaptive ? { width: '100%', maxWidth: `${actualWidth / 16}rem`, height: 'auto', margin: '0 auto' } : { width: '100%', height: 'auto' }}>
        <WidthContext.Provider value={actualWidth}>{adaptive ? children({ width: logicalWidth, height: actualHeight }) : children}</WidthContext.Provider>
      </svg>
    </div>
    {bounded && overflows && <p className="ra-scroll-hint">The full sweep continues below. Focus this region and use Up or Down to inspect every row.</p>}
  </div>;
}

/** fit=[left,right] keeps the label inside that span by switching its anchor. */
export function Label({ x, y, children, anchor = 'middle', tone = '', fit: givenFit, size, ...props }) {
  const width = useContext(WidthContext);
  const fit = givenFit || (width ? [3, width - 3] : null);
  let ax = x, an = anchor;
  if (fit && typeof children === 'string') {
    const w = textWidth(children, size || 14);
    const start = an === 'start' ? ax : an === 'end' ? ax - w : ax - w / 2;
    if (start < fit[0]) { an = 'start'; ax = fit[0]; } else if (start + w > fit[1]) { an = 'end'; ax = fit[1]; }
  }
  return <text x={ax} y={y} textAnchor={an} className={`ra-label ${tone}`} style={size ? { fontSize: size } : undefined} {...props}>{typeof children === 'string' ? svgRich(children) : children}</text>;
}
export function Dot({ x, y, tone = 'gold', open = false, r = 4 }) {
  return <circle cx={x} cy={y} r={r} className={`ra-dot ${tone} ${open ? 'open' : ''}`} />;
}
export function Arrow({ x1, y1, x2, y2, tone = 'gold', dashed = false }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), size = 7;
  const head = [-0.48, 0.48].map(offset => [x2 - size * Math.cos(angle + offset), y2 - size * Math.sin(angle + offset)]);
  return <g className={`ra-stroke ${tone} ${dashed ? 'dashed' : ''}`}><line x1={x1} y1={y1} x2={x2} y2={y2} /><path d={`M${head[0]}L${x2},${y2}L${head[1]}`} fill="none" /></g>;
}
/** A measured vertical or horizontal bracket with end caps. */
export function Bracket({ x1, y1, x2, y2, tone = 'blue', cap = 5 }) {
  const vertical = Math.abs(x1 - x2) < 1e-9;
  const caps = vertical ? `M${x1 - cap},${y1}H${x1 + cap}M${x2 - cap},${y2}H${x2 + cap}` : `M${x1},${y1 - cap}V${y1 + cap}M${x2},${y2 - cap}V${y2 + cap}`;
  return <path className={`ra-stroke ${tone} ra-bracket`} d={`M${x1},${y1}L${x2},${y2}${caps}`} fill="none" />;
}

export function ticks(a, b) {
  const result = [a, (a + b) / 2, b];
  if (a < 0 && b > 0 && !result.includes(0)) {
    if (Math.abs(result[1]) / (b - a) < 0.1) result.splice(1, 1);
    result.push(0);
  }
  return [...new Set(result)].sort((x, y) => x - y);
}
const tickPair = t => Array.isArray(t) ? t : [t, fmt(t, 4)];

/**
 * Axes, clipped curves and labels in one drawing. Axis titles sit inside the SVG.
 * A line with `tag` is labelled on the curve at x=tagAt; untagged labelled lines fall back to a key.
 */
export function Plot({ label, domain = [0, 1], range = [0, 1], xLabel = 'x', yLabel = '', lines = [], background, children, xTicks, yTicks, height = 300, zeroAxes = true }) {
  const id = useId().replaceAll(':', '');
  const yt = (yTicks || ticks(...range)).map(tickPair), xt = (xTicks || ticks(...domain)).map(tickPair);
  const keyed = lines.filter(line => line.label && !line.tag);
  return <><Canvas label={label} height={height}>
    {({ width }) => {
      const left = Math.min(96, Math.max(36, Math.max(...yt.map(([, s]) => textWidth(s))) + 16)), right = width - 14, top = 34, bottom = height - 64;
      const x = v => left + (v - domain[0]) / (domain[1] - domain[0]) * (right - left);
      const y = v => bottom - (v - range[0]) / (range[1] - range[0]) * (bottom - top);
      const g = { x, y, left, right, top, bottom, fit: [4, width - 4], width };
      const spans = xt.map(([t, s]) => { const w = textWidth(s), p = x(t); return t === domain[0] ? [p, p + w] : t === domain[1] ? [p - w, p] : [p - w / 2, p + w / 2]; });
      const stagger = spans.some((p, i) => i > 0 && spans[i - 1][1] + 6 > p[0]);
      return <>
        <defs><clipPath id={id}><rect x={left} y={top - 2} width={right - left} height={bottom - top + 4} /></clipPath></defs>
        {yt.map(([t, s]) => <g key={t}><line className="ra-axis" x1={left} x2={left + 5} y1={y(t)} y2={y(t)} /><Label x={left - 8} y={y(t) + 5} anchor="end">{s}</Label></g>)}
        <g clipPath={`url(#${id})`}>
          {background?.(g)}
          {lines.map((line, i) => <polyline key={i} className={`ra-stroke ${line.tone || 'gold'} ${line.dashed ? 'dashed' : ''}`} fill="none" points={line.points.map(p => `${x(p.x)},${y(p.y)}`).join(' ')}><title>{plain(line.label || line.tag || label)}</title></polyline>)}
        </g>
        <path className="ra-axis" d={`M${left},${top}V${bottom}H${right}`} />
        {zeroAxes && domain[0] < 0 && domain[1] > 0 && <line className="ra-axis dashed" x1={x(0)} x2={x(0)} y1={top} y2={bottom} />}
        {zeroAxes && range[0] < 0 && range[1] > 0 && <line className="ra-axis dashed" x1={left} x2={right} y1={y(0)} y2={y(0)} />}
        {xt.map(([t, s], i) => <Label key={t} x={x(t)} y={bottom + 22 + (stagger && i % 2 ? 20 : 0)} anchor={t === domain[0] ? 'start' : t === domain[1] ? 'end' : 'middle'}>{s}</Label>)}
        {yLabel && <Label x={6} y={16} anchor="start" tone="axis-title">{yLabel}</Label>}
        {xLabel && <Label x={right} y={height - 6} anchor="end" tone="axis-title">{xLabel}</Label>}
        {lines.filter(line => line.tag).map((line, i) => {
          const at = line.tagAt ?? (domain[0] + .8 * (domain[1] - domain[0]));
          const p = line.points.reduce((best, q) => Math.abs(q.x - at) < Math.abs(best.x - at) ? q : best, line.points[0]);
          if (line.tagPos) { const lx = x(line.tagPos[0]), ly = y(line.tagPos[1]), w = textWidth(line.tag); return <g key={`tag${i}`}><Label x={lx} y={ly} anchor="start" tone={line.tone || 'gold'}>{line.tag}</Label><line className="ra-stroke leader" x1={lx + w + 4} y1={ly - 5} x2={x(p.x)} y2={y(p.y)} /></g>; }
          return <Label key={`tag${i}`} x={x(p.x) + (line.tagDx || 0)} y={Math.max(top + 4, Math.min(bottom - 4, y(p.y))) + (line.tagDy ?? -10)} anchor={line.tagAnchor || 'middle'} tone={line.tone || 'gold'} fit={[left + 2, right]}>{line.tag}</Label>;
        })}
        {children?.(g)}
      </>;
    }}
  </Canvas>
    {keyed.length > 0 && lines.length > 1 && <ul className="ra-line-key" aria-label={`${plain(label)}; curve identities`}>{keyed.map((line, i) => <li key={i}><svg aria-hidden="true" viewBox="0 0 40 10" className="ra-key-swatch"><line x1="0" x2="40" y1="5" y2="5" className={`ra-stroke ${line.tone || 'gold'} ${line.dashed ? 'dashed' : ''}`} /></svg><span><Rich>{line.label}</Rich></span></li>)}</ul>}
  </>;
}

export function Panel({ title, children }) { return <section className="ra-panel">{title && <p className="ra-panel-title"><Rich>{title}</Rich></p>}{children}</section>; }
export function Compare({ children }) { return <div className="ra-compare">{children}</div>; }
/** No visible title: the lead sentence before the figure names it; aria-label keeps it for assistive technology. */
export function Figure({ job, title, caption, children }) { return <figure className="ra-figure" data-real-mechanism={job} aria-label={plain(title)}>{children}{caption && <figcaption><Rich>{caption}</Rich></figcaption>}</figure>; }

/** Assign label lanes so labels in one lane never overlap. */
function lanesFor(items, minGap = 8) {
  const lanes = [];
  return items.map(item => {
    let lane = lanes.findIndex(end => end + minGap <= item.start);
    if (lane < 0) { lane = lanes.length; lanes.push(item.end); } else lanes[lane] = item.end;
    return lane;
  });
}

/**
 * Number lines on one common scale, drawn in one SVG. Rows carry their own label, points carry
 * their value labels on the mark, the cut is labelled on the drawing, ticks sit under the last row.
 */
export function Line({ label, domain = [0, 1], rows, points = [], ticks: markedTicks, cut, cutLabel, brackets = [] }) {
  const actualRows = rows || [{ a: domain[0], b: domain[1] }];
  const tickList = (markedTicks || ticks(...domain)).map(tickPair);
  const layout = width => {
    const left = 18, right = width - 18, x = v => left + (right - left) * (v - domain[0]) / (domain[1] - domain[0]);
    const fit = [4, width - 4];
    let cursor = 8;
    const parts = [];
    if (cut != null && cutLabel) { parts.push({ kind: 'cutLabel', y: cursor + 14 }); cursor += 26; }
    const firstAxis = [];
    actualRows.forEach((row, i) => {
      if (row.label) { parts.push({ kind: 'rowLabel', i, y: cursor + 14 }); cursor += 24; }
      const selected = points.map((p, k) => ({ ...p, key: k })).filter(p => (p.row || 0) === i && p.label);
      const placed = selected.map(p => { const w = textWidth(p.label), px = x(p.value); let start = px - w / 2; start = Math.max(fit[0], Math.min(fit[1] - w, start)); return { ...p, w, start, end: start + w, px }; }).sort((a, b) => a.px - b.px);
      // Push labels apart in one row (slanted leaders reach their points); fall back to lanes only if they cannot fit.
      const total = placed.reduce((t, p) => t + p.w + 10, -10);
      let lanes;
      if (total <= fit[1] - fit[0]) {
        placed.forEach((p, k) => { if (k) { const prev = placed[k - 1]; if (p.start < prev.end + 10) { p.start = prev.end + 10; p.end = p.start + p.w; } } });
        for (let k = placed.length - 1; k >= 0; k -= 1) { const limit = k === placed.length - 1 ? fit[1] : placed[k + 1].start - 10; if (placed[k].end > limit) { placed[k].end = limit; placed[k].start = limit - placed[k].w; } }
        lanes = placed.map(() => 0);
      } else lanes = lanesFor(placed);
      const laneCount = lanes.length ? Math.max(...lanes) + 1 : 0;
      placed.forEach((p, k) => parts.push({ kind: 'pointLabel', p, y: cursor + 14 + lanes[k] * 20 }));
      cursor += laneCount * 20 + (laneCount ? 10 : 4);
      const axisY = cursor + 8;
      firstAxis.push(axisY);
      parts.push({ kind: 'row', i, y: axisY });
      cursor = axisY + 14;
      const rowBrackets = brackets.filter(b => (b.row || 0) === i);
      if (rowBrackets.length) {
        const placedB = rowBrackets.map(b => { const w = textWidth(b.label || ''), c = (x(b.a) + x(b.b)) / 2; let start = Math.max(fit[0], Math.min(fit[1] - w, c - w / 2)); return { ...b, start, end: start + w }; }).sort((a, b) => a.start - b.start);
        const bl = lanesFor(placedB);
        placedB.forEach((b, k) => parts.push({ kind: 'bracket', b, y: cursor + 4 + bl[k] * 40, ly: cursor + 26 + bl[k] * 40 }));
        cursor += (Math.max(...bl) + 1) * 40 + 4;
      }
    });
    const tickY = cursor + 16;
    const spans = tickList.map(([t, s]) => { const w = textWidth(s), p = x(t); return [p - w / 2, p + w / 2]; });
    const stagger = spans.some((p, i) => i > 0 && spans[i - 1][1] + 6 > p[0]);
    cursor = tickY + (stagger ? 22 : 0) + 10;
    return { left, right, x, fit, parts, tickY, stagger, height: cursor, firstAxis };
  };
  return <div className="ra-number-lines"><Canvas label={label} height={width => layout(width).height}>
    {({ width }) => {
      const { left, right, x, fit, parts, tickY, stagger, firstAxis } = layout(width);
      const lastAxis = firstAxis.at(-1);
      return <>
        {cut != null && firstAxis.map((ay, i) => <line key={`cut${i}`} className="ra-stroke rose cut" x1={x(cut)} x2={x(cut)} y1={ay - 10} y2={ay + 10} />)}
        {parts.map((part, k) => {
          if (part.kind === 'cutLabel') return <Label key={k} x={x(cut)} y={part.y} tone="rose" fit={fit}>{cutLabel}</Label>;
          if (part.kind === 'rowLabel') { const row = actualRows[part.i]; return <Label key={k} x={left} y={part.y} anchor="start" tone={row.labelTone || ''}>{row.label}</Label>; }
          if (part.kind === 'pointLabel') { const p = part.p, tone = p.tone || 'blue'; const axisY = firstAxis[p.row || 0]; return <g key={k}><line className={`ra-stroke thin ${tone}`} x1={(p.start + p.end) / 2} x2={p.px} y1={part.y + 6} y2={axisY - 5} /><Label x={(p.start + p.end) / 2} y={part.y} tone={tone}>{p.label}</Label></g>; }
          if (part.kind === 'bracket') { const b = part.b, tone = b.tone || 'blue'; return <g key={k}><Bracket x1={x(b.a)} y1={part.y} x2={x(b.b)} y2={part.y} tone={tone} /><Label x={(b.start + b.end) / 2} y={part.ly} tone={tone}>{b.label}</Label></g>; }
          const row = actualRows[part.i], tone = row.tone || 'gold';
          const rowPoints = points.filter(p => (p.row || 0) === part.i);
          return <g key={k}>
            <line x1={left} x2={right} y1={part.y} y2={part.y} className="ra-axis" />
            {tickList.map(([t]) => <line key={t} className="ra-axis" x1={x(t)} x2={x(t)} y1={part.y - 3} y2={part.y + 3} />)}
            <line x1={x(row.a)} x2={x(row.b)} y1={part.y} y2={part.y} className={`ra-stroke thick ${tone}`} />
            {row.dots !== false && <><Dot x={x(row.a)} y={part.y} open={row.openLeft} tone={tone} /><Dot x={x(row.b)} y={part.y} open={row.openRight} tone={tone} /></>}
            {rowPoints.map((p, j) => <Dot key={j} x={x(p.value)} y={part.y} tone={p.tone || 'blue'} open={p.open} />)}
          </g>;
        })}
        {tickList.map(([t, s], i) => <Label key={t} x={x(t)} y={tickY + (stagger && i % 2 ? 22 : 0)} fit={fit}>{s}</Label>)}
      </>;
    }}
  </Canvas></div>;
}

/** Value table. Collapsed by default because the drawing already shows these values. */
export function Table({ title, headers, rows, open = false }) {
  const ref = useRef(null), [overflows, setOverflows] = useState(false);
  useEffect(() => { const host = ref.current, measure = () => setOverflows(host.scrollWidth > host.clientWidth + 1 || host.scrollHeight > host.clientHeight + 1); measure(); const observer = new ResizeObserver(measure); observer.observe(host); observer.observe(host.firstElementChild); document.fonts?.ready.then(measure); return () => observer.disconnect(); }, [rows.length]);
  const cell = v => v == null || v === '' ? '—' : typeof v === 'number' ? fmt(v, 8) : <Rich>{String(v)}</Rich>;
  const body = <><div className={`ra-table-scroll ${rows.length > 8 ? 'ra-reading-bounded' : ''}`} ref={ref} tabIndex={0} role="region" aria-label={`${plain(title)}; scrollable complete table`}><table><thead><tr>{headers.map(h => <th key={h}><Rich>{h}</Rich></th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j}>{cell(v)}</td>)}</tr>)}</tbody></table></div>{overflows && <p className="ra-scroll-hint">Table continues within this region. Focus it and use the arrow keys.</p>}</>;
  if (open) return <div className="ra-table-block"><p><Rich>{title}</Rich></p>{body}</div>;
  return <details className="ra-table-block ra-values"><summary><Rich>{title}</Rich></summary>{body}</details>;
}

/** Bars with values written on them when they fit; every value is also in each bar's title. */
export function Bars({ label, values, labels, maximum, minimum, yLabel = '', baseline = 0, baselineLabel, tone = 'gold', valueText, height = 280, xLabel, showValues: allowValues = true }) {
  const min = minimum ?? Math.min(0, baseline, ...values), max = maximum ?? Math.max(1e-9, baseline, ...values);
  const yt = ticks(min, max).map(t => [t, fmt(t, 4)]);
  return <Canvas label={label} height={height}>
    {({ width }) => {
      const top = 46, bottom = height - (xLabel ? 62 : 44), left = Math.min(90, Math.max(36, Math.max(...yt.map(([, s]) => textWidth(s))) + 16)), right = width - 12;
      const y = v => bottom - (v - min) / (max - min) * (bottom - top), step = (right - left) / values.length;
      const xNames = values.map((_, i) => String(labels?.[i] ?? i));
      const showAll = xNames.every(s => textWidth(s) + 6 < step);
      const texts = values.map((v, i) => valueText ? valueText[i] : fmt(v, 3));
      const showValues = allowValues && values.length <= 12 && texts.every(s => textWidth(s, 12) + 4 < step);
      return <>{yt.map(([t, s]) => <g key={t}><line className="ra-axis" x1={left} x2={left + 5} y1={y(t)} y2={y(t)} /><Label x={left - 8} y={y(t) + 5} anchor="end">{s}</Label></g>)}
        {values.map((v, i) => <g key={i}><rect x={left + step * i + step * .12} y={Math.min(y(v), y(0))} width={step * .76} height={Math.max(.5, Math.abs(y(v) - y(0)))} className={`ra-area solid ${Array.isArray(tone) ? tone[i] : tone}`}><title>{plain(`${xNames[i]}: ${texts[i]}`)}</title></rect>
          {showValues && <Label x={left + step * (i + .5)} y={(v >= 0 ? Math.min(y(v), y(0)) : Math.max(y(v), y(0)) + 16) - 5} size={12}>{texts[i]}</Label>}</g>)}
        <line className="ra-axis" x1={left} x2={right} y1={y(0)} y2={y(0)} /><line className="ra-axis" x1={left} x2={left} y1={top} y2={bottom} />
        {baseline !== 0 && <><line className="ra-stroke rose dashed" x1={left} x2={right} y1={y(baseline)} y2={y(baseline)} />{baselineLabel && <Label x={right} y={y(baseline) - 8} anchor="end" tone="rose">{baselineLabel}</Label>}</>}
        {showAll ? xNames.map((s, i) => <Label key={i} x={left + step * (i + .5)} y={bottom + 22}>{s}</Label>) : <><Label x={left} y={bottom + 22} anchor="start">{xNames[0]}</Label><Label x={right} y={bottom + 22} anchor="end">{xNames.at(-1)}</Label></>}
        {yLabel && <Label x={6} y={16} anchor="start" tone="axis-title">{yLabel}</Label>}
        {xLabel && <Label x={right} y={height - 8} anchor="end" tone="axis-title">{xLabel}</Label>}
      </>;
    }}
  </Canvas>;
}

/**
 * Points on one value line, each labelled by its name on the mark; consecutive distances are brackets
 * labelled with their budget; an optional total bracket spans the whole chain.
 */
export function DistanceChain({ label, points, names, budgets, total, tones }) {
  const layout = width => {
    const pad = 24, min = Math.min(...points), max = Math.max(...points), span = max - min || 1;
    const x = v => pad + (width - 2 * pad) * (v - min) / span, fit = [4, width - 4];
    const pl = points.map((p, i) => { const w = textWidth(names[i]); const s = Math.max(fit[0], Math.min(fit[1] - w, x(p) - w / 2)); return { i, start: s, end: s + w }; }).sort((a, b) => a.start - b.start);
    const pLanes = lanesFor(pl);
    const pLaneCount = Math.max(...pLanes) + 1;
    const axisY = 14 + pLaneCount * 22 + 8;
    const bl = budgets.map((b, i) => { const w = textWidth(b), c = (x(points[i]) + x(points[i + 1])) / 2; const s = Math.max(fit[0], Math.min(fit[1] - w, c - w / 2)); return { i, start: s, end: s + w }; });
    const bLanes = lanesFor(bl.slice().sort((a, b) => a.start - b.start));
    const order = bl.slice().sort((a, b) => a.start - b.start).map(b => b.i);
    const laneOf = {}; order.forEach((i, k) => { laneOf[i] = bLanes[k]; });
    const bLaneCount = budgets.length ? Math.max(...bLanes) + 1 : 0;
    const totalY = axisY + 24 + bLaneCount * 44;
    return { x, fit, pl, pLanes, axisY, laneOf, bl, totalY, height: totalY + (total ? 50 : 4) };
  };
  return <Canvas label={label} height={width => layout(width).height}>
    {({ width }) => {
      const { x, fit, pl, pLanes, axisY, laneOf, bl, totalY } = layout(width);
      return <>
        <line className="ra-axis" x1={8} x2={width - 8} y1={axisY} y2={axisY} />
        {pl.map((p, k) => { const tone = tones?.[p.i] || (p.i % 2 ? 'gold' : 'blue'), ly = 14 + pLanes[k] * 22; return <g key={p.i}><line className="ra-axis" x1={x(points[p.i])} x2={x(points[p.i])} y1={ly + 5} y2={axisY - 4} /><Dot x={x(points[p.i])} y={axisY} tone={tone} /><Label x={(p.start + p.end) / 2} y={ly} tone={tone}>{names[p.i]}</Label></g>; })}
        {bl.map(b => { const tone = b.i === 1 ? 'rose' : 'blue', by = axisY + 20 + laneOf[b.i] * 44; return <g key={b.i}><Bracket x1={x(points[b.i])} y1={by} x2={x(points[b.i + 1])} y2={by} tone={tone} /><Label x={(b.start + b.end) / 2} y={by + 22} tone={tone}>{budgets[b.i]}</Label></g>; })}
        {total && <><Bracket x1={x(points[0])} y1={totalY} x2={x(points.at(-1))} y2={totalY} tone="gold" /><Label x={(x(points[0]) + x(points.at(-1))) / 2} y={totalY + 22} fit={fit} tone="gold">{total}</Label></>}
      </>;
    }}
  </Canvas>;
}
