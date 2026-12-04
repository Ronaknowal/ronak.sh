import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
export const hues = ['#83abe0', '#d398b5', '#b0a0df', '#d4a76a'];
export const neutral = '#b0b4b8',
  focus = '#e0b16c',
  line = '#626970';
export const number = (x, digits = 3) => Number.isFinite(x) ? Number(x.toFixed(digits)).toString().replace('-', '−') : x === Infinity ? '∞' : x === -Infinity ? '−∞' : '—';

// Accessible names: each drawing is named by what it shows.
const NAMES = {
  D01: 'Closed radius-1 disk around P with the five two-feature rows',
  D02: 'Two rings: links along each ring versus assignment to the nearest centre',
  D03: 'Trail roles at radius 1 and minimum 4',
  D04: 'Neighbourhood counts against the minimum m',
  D05: 'Step through the DBSCAN queue on the trail',
  D06: 'Why I cannot pass expansion from D to E',
  D07: 'The shared border row I and the order of seeds',
  D08: 'A stored pair cache versus one query at a time',
  D09: 'Step through on-demand DBSCAN on five rows',
  D10: 'Sorted distances from D and from I, and the m-th rank',
  D11: 'Sorted fourth-neighbour radii and a radius cut',
  D12: 'Trail roles as the radius changes',
  D13: 'Scaling one feature turns the disk into an ellipse',
  D14: 'Scaling every coordinate and the radius together',
  D15: 'Great-circle arc across the date line',
  D16: 'One Iris row: four features through the standardizer',
  D17: 'Roles of all 150 Iris rows at four saved radii',
  D18: 'All-row versus assigned-only populations',
  D19: 'Iris roles in a chosen display plane',
  D20: 'No common radius for the dense and diffuse regions',
  D21: 'Rings: density membership versus KMeans centres',
  D22: 'Directed reachability proposals between D and I',
  D23: 'Indexed heap: decrease a key, then extract the minimum',
  D24: 'OPTICS ordering of the trail, step by step',
  D25: 'A construction cap removes a long edge',
  D26: 'Extract groups at a radius cut',
  D27: 'Why an earlier border stays noise in radius extraction',
  D28: 'Relative steepness at ξ = .2',
  D29: 'Steep regions and active down areas in the eleven-row graph',
  D30: 'Endpoint adjustment and the minimum cluster size',
  D31: 'Predecessor correction for a point reached from outside',
  D32: 'ξ intervals and the flat partition',
  D33: 'Mutual-reachability weight between D and I',
  D34: 'Raw versus mutual-reachability bridges at two cuts',
  D35: 'Complete graph and spanning tree give the same components',
  D36: 'Why an omitted edge cannot have a smaller bottleneck',
  D37: "Prim's algorithm with maintained keys",
  D38: 'Equal-weight edges merge in one event',
  D39: "Condensation keeps a shrinking branch's identity",
  D40: 'A true split creates two branches',
  D41: 'Condensed-tree records: branch births and point exits',
  D42: 'Stability as the area under the live count',
  D43: 'Parent versus children stability as the child exit level changes',
  D44: 'Excess-of-mass selection, bottom up then top down',
  D45: 'Membership strength in a selected branch',
  D46: 'GLOSH-style outlier score against a branch reference',
  D47: 'All-points core distance for one point',
  D48: 'Internal vertices and density sparseness',
  D49: 'Density separation between internal vertices',
  D50: 'Global DBCV with the noise row in the denominator',
  D51: 'Tied minimum spanning trees with different internal vertices',
  D52: 'Group shapes that DBCV cannot score',
  D53: 'Translating the right group changes DBCV',
  D54: 'Stored neighbourhood output in the dense case',
  D55: 'Duplicate rows as weighted representatives',
  D56: 'Sparse distance graph: a stored zero versus an absent edge',
  D57: 'Halo reconciliation across two owners',
  D58: 'Frozen-reference query along the line',
  D59: 'Inserting a new row changes older roles',
  D60: 'Choosing a density method by question',
  D61: 'Training-only standardization and a held-out row',
  D62: 'Development protocol, frozen run and held-out queries',
  D63: 'Closed interval around a selected trail row',
  D64: 'Sorted fifth-neighbour distances for standardized Iris',
  D65: 'Extending a steep down region with a non-steep budget'
};
export function Figure({
  id,
  children,
  sentence,
  after,
  name
}) {
  return <><figure className="db-figure" data-drawing={id} aria-label={name ?? NAMES[id] ?? 'Density-clustering drawing'}><div className="db-paint">{children}</div>{sentence && <figcaption aria-live="polite">{sentence}</figcaption>}</figure>{after && <div className="db-after">{after}</div>}</>;
}
export function useGeometry() {
  const ref = useRef(null),
    [size, setSize] = useState({
      width: 600,
      rem: 16
    });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(160, ref.current.clientWidth);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => previous.width === width && previous.rem === rem ? previous : {width, rem});
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);
  return {
    ref,
    ...size
  };
}
export function Canvas({
  height = 280,
  label,
  children
}) {
  const {
      ref,
      width,
      rem
    } = useGeometry(),
    h = Math.max(1, typeof height === 'function' ? height(width, rem) : height * rem / 16);
  return <div ref={ref} className="db-canvas"><svg width="100%" height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label}>{children({
        width,
        height: h,
        rem
      })}</svg></div>;
}
// Approximate rendered width of a label at a given font size; used to keep labels apart.
export const textWidth = (text, px) => String(text).length * .66 * px + 2;
export const nonNegative = value => Math.max(0, value);
/** Greedy rows: each label keeps its x when possible and drops to the first row where it does not overlap. */
export function placeRows(items, width, gap = 6) {
  const rows = [];
  const placed = items.map((item, index) => ({...item, index})).sort((a, b) => a.x - b.x).map(item => {
    const half = item.w / 2,
      cx = Math.min(width - half, Math.max(half, item.x));
    let row = 0;
    while ((rows[row] || []).some(([a, b]) => cx - half < b + gap && cx + half > a - gap)) row++;
    (rows[row] = rows[row] || []).push([cx - half, cx + half]);
    return {...item, cx, row};
  });
  return {placed: placed.sort((a, b) => a.index - b.index), rows: Math.max(1, rows.length)};
}
export function Point({
  x,
  y,
  id,
  role = 'context',
  group = -1,
  selected = false,
  labelX,
  labelY,
  anchor = 'start',
  showLabel = true,
  title
}) {
  const hue = group >= 0 ? hues[group % hues.length] : neutral;
  let mark;
  if (role === 'noise') {
    mark = <path d={`M${x-5},${y-5}l10,10 M${x-5},${y+5}l10,-10`} stroke={hue} strokeWidth="2"/>;
  } else if (role === 'query') {
    mark = <path d={`M${x},${y-7}l7,7l-7,7l-7,-7Z`} stroke={hue} fill="none" strokeWidth="2"/>;
  } else if (role === 'centre') {
    mark = <g><rect x={x-7} y={y-7} width="14" height="14" fill="#111" stroke={hue} strokeWidth="2"/><path d={`M${x-5},${y}h10 M${x},${y-5}v10`} stroke={hue} strokeWidth="2"/></g>;
  } else {
    mark = <circle cx={x} cy={y} r={5} fill={role === 'core' ? hue : '#111'} stroke={hue} strokeWidth="2"/>;
  }
  return <g>
    {title && <title>{title}</title>}
    {selected&&<circle cx={x} cy={y} r={11} fill="none" stroke={focus} strokeWidth="2"/>}
    {mark}
    {showLabel && <text className="db-point-label" x={labelX??x+9} y={labelY??y-9} textAnchor={anchor}>{id}</text>}
  </g>;
}
export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = neutral,
  label
}) {
  const id = useId().replaceAll(':', '');
  return <g><defs><marker id={id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0L8,4L0,8Z" fill={color} /></marker></defs><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.5" markerEnd={`url(#${id})`} />{label && <text className="db-point-label" x={(x1 + x2) / 2} y={Math.min(y1, y2) - 8} textAnchor="middle">{label}</text>}</g>;
}
export function NumericControl({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  onReset,
  resetValue,
  log = false
}) {
  const id = useId(),
    [draft, setDraft] = useState(String(value)),
    [error, setError] = useState('');
  useEffect(() => {
    setDraft(String(value));
    setError('');
  }, [value]);
  const apply = raw => {
    setDraft(raw);
    const n = raw.trim() === '' ? NaN : Number(raw),
      valid = Number.isFinite(n) && n >= min && n <= max && (step !== 1 || Number.isInteger(n));
    if (valid) {
      onChange(n);
      setError('');
    } else setError(`Enter ${step === 1 ? 'an integer' : 'a value'} from ${min} to ${max}; the last valid drawing stays visible.`);
  };
  return <div className="db-controls"><label className="db-field" htmlFor={id}>{label}<input aria-label={`${label} slider`} type="range" value={log ? Math.log10(value) : value} min={log ? Math.log10(min) : min} max={log ? Math.log10(max) : max} step={log ? .005 : step} onChange={e => apply(String(log ? Number((10 ** Number(e.target.value)).toPrecision(6)) : Number(e.target.value)))} /><input id={id} type="number" value={draft} min={min} max={max} step={step} aria-invalid={Boolean(error)} onChange={e => apply(e.target.value)} />{error && <span role="alert">{error}</span>}</label><button type="button" onClick={() => {
      onReset();
      setError('');
      setDraft(String(resetValue));
    }}>Reset</button></div>;
}
export function Steps({
  step,
  setStep,
  last,
  initial = 0,
  what = 'State'
}) {
  return <div className="db-controls"><button type="button" disabled={step >= last} onClick={() => setStep(s => s + 1)}>Step</button><button type="button" disabled={step <= 0} onClick={() => setStep(s => s - 1)}>Back</button><button type="button" onClick={() => setStep(initial)}>Reset</button><output>{what} {step + 1} of {last + 1}</output></div>;
}
export function Choice({
  label,
  value,
  onChange,
  options,
  onReset
}) {
  const id = useId();
  return <div className="db-controls"><label className="db-field" htmlFor={id}>{label}<select id={id} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label><button type="button" onClick={onReset}>Reset</button></div>;
}
const signature = rows => rows.map(row => row.map(cell => typeof cell === 'object' ? '·' : String(cell)).join('|')).join('/');
/**
 * Topic table: cells wrap first; if the table still does not fit, each row becomes a labelled card.
 * Tables longer than `limit + 2` rows show the first `limit` rows, a row count and a show-all button.
 */
export function Table({
  caption,
  headers,
  rows,
  limit = 12
}) {
  const ref = useRef(null),
    [mode, setMode] = useState('table'),
    [width, setWidth] = useState(0),
    [open, setOpen] = useState(false),
    long = rows.length > limit + 2,
    shown = long && !open ? rows.slice(0, limit) : rows,
    key = signature(shown);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    setMode('table');
  }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return <div ref={ref} className="db-table-wrap">
    {mode === 'table' ? <table className="db-table"><caption>{caption}</caption><thead><tr>{headers.map((x, i) => <th key={i} scope="col">{x}</th>)}</tr></thead><tbody>{shown.map((row, i) => <tr key={i}>{row.map((x, j) => <td key={j}>{x === '' || x === null || x === undefined ? '—' : x}</td>)}</tr>)}</tbody></table>
      : <div className="db-cards"><p className="db-table-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((x, j) => <div key={j}><dt>{headers[j]}</dt><dd>{x === '' || x === null || x === undefined ? '—' : x}</dd></div>)}</dl></li>)}</ul></div>}
    {long && <p className="db-excerpt"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span> <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
  </div>;
}
export function CellStrip({
  label,
  values,
  selected = -1,
  limit = 24
}) {
  const [open, setOpen] = useState(false),
    long = values.length > limit + 4,
    shown = long && !open ? values.slice(0, limit) : values;
  return <div className="db-array"><p>{label}{long && <> <span className="db-count">({values.length} values)</span></>}</p><ol>{shown.map((x, i) => <li key={i} className={i === selected ? 'is-selected' : ''}>{x}</li>)}</ol>{long && <button type="button" className="db-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${values.length}`}</button>}</div>;
}
export function RoleKey() {
  return <p className="db-key"><span>● core: expands</span><span>○ border: attaches</span><span>× noise: no core support</span><span>amber ring: selected; hue: group</span></p>;
}
/**
 * Spread label centres along one row, keeping their order, so no two overlap;
 * each stays as close to its point as the neighbours allow.
 */
export function spreadRow(items, width, gap) {
  const order = items.map((item, i) => i).sort((a, b) => items[a].x - items[b].x || a - b),
    cx = items.map(item => item.x);
  for (let pass = 0; pass < 6; pass++) {
    for (let k = 1; k < order.length; k++) {
      const a = order[k - 1], b = order[k], need = (items[a].w + items[b].w) / 2 + gap;
      if (cx[b] - cx[a] < need) {
        const mid = (cx[a] + cx[b]) / 2;
        cx[a] = mid - need / 2;
        cx[b] = mid + need / 2;
      }
    }
    order.forEach(i => { cx[i] = Math.min(width - items[i].w / 2, Math.max(items[i].w / 2, cx[i])); });
  }
  for (let k = 1; k < order.length; k++) {
    const a = order[k - 1], b = order[k];
    cx[b] = Math.max(cx[b], cx[a] + (items[a].w + items[b].w) / 2 + gap);
  }
  for (let k = order.length - 2; k >= 0; k--) {
    const a = order[k], b = order[k + 1];
    cx[b] = Math.min(cx[b], width - items[b].w / 2);
    cx[a] = Math.min(cx[a], cx[b] - (items[a].w + items[b].w) / 2 - gap);
  }
  const fits = order.every((i, k) => cx[i] - items[i].w / 2 >= -.5 && cx[i] + items[i].w / 2 <= width + .5 && (k === 0 || cx[i] - cx[order[k - 1]] >= (items[i].w + items[order[k - 1]].w) / 2 + gap - .5));
  return {cx, fits};
}
/**
 * One horizontal ruler. Items sharing a coordinate stack upward and share one label.
 * Labels sit in one row under the axis, spread apart and joined to their points by
 * slanted leaders; an optional second line (for example a count) sits under each label.
 */
export function lineLayout(items, width, rem, {
  domain,
  interval = null,
  edges = [],
  cuts = []
} = {}) {
  const px = .75 * rem,
    xs = items.map(item => item.x),
    extra = [...(interval ? [interval.lo, interval.hi] : []), ...cuts.map(cut => cut.x)],
    lo0 = domain ? domain[0] : Math.min(...xs, ...extra),
    hi0 = domain ? domain[1] : Math.max(...xs, ...extra),
    span = hi0 - lo0 || 1,
    lo = domain ? lo0 : lo0 - span * .03,
    hi = domain ? hi0 : hi0 + span * .03,
    margin = 1.1 * rem,
    X = value => margin + (value - lo) / (hi - lo) * (width - 2 * margin);
  const groups = new Map();
  items.forEach((item, i) => {
    const key = String(item.x);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  });
  const stack = items.map((item, i) => groups.get(String(item.x)).indexOf(i)),
    maxStack = Math.max(0, ...stack),
    topText = interval || cuts.some(cut => cut.text) ? 1.3 * rem : 0,
    barY = topText + (interval ? .6 * rem : 0),
    arcSpace = edges.length ? 2 * rem : 0,
    axisY = barY + (interval ? .9 * rem : .6 * rem) + arcSpace + maxStack * .9 * rem + .4 * rem;
  const labels = [...groups.values()].map(indices => {
    const text = indices.map(i => items[i].text).filter(Boolean).join(', '),
      sub = indices.some(i => items[i].sub !== undefined) ? indices.map(i => items[i].sub ?? '').join(', ') : '';
    return {x: X(items[indices[0]].x), text, sub, w: Math.max(textWidth(text, px), sub ? textWidth(sub, px) : 0), indices};
  }).filter(label => label.text);
  const hasSub = labels.some(label => label.sub);
  let rowsUsed = 1;
  let placed;
  const one = spreadRow(labels, width, .35 * rem);
  if (one.fits) placed = labels.map((label, i) => ({...label, cx: one.cx[i], row: 0}));
  else {
    // Two rows: alternate labels in x order, each row spread on its own.
    const order = labels.map((label, i) => i).sort((a, b) => labels[a].x - labels[b].x);
    placed = labels.map(label => ({...label}));
    [0, 1].forEach(r => {
      const members = order.filter((_, k) => k % 2 === r),
        spread = spreadRow(members.map(i => labels[i]), width, .35 * rem);
      members.forEach((i, k) => { placed[i].cx = spread.cx[k]; placed[i].row = r; });
    });
    rowsUsed = 2;
  }
  const lineStep = (hasSub ? 2.1 : 1.1) * rem,
    rowY = row => axisY + 1.9 * rem + row * lineStep,
    labelBottom = labels.length ? rowY(rowsUsed - 1) + (hasSub ? 1.3 : .3) * rem : axisY + .4 * rem;
  const tickChars = Math.max(...[lo, hi].map(v => number(v, 2).length), 3),
    room = textWidth('0'.repeat(tickChars), px) + .8 * rem,
    steps = [.05, .1, .125, .25, .5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000],
    stepSize = steps.find(s => s / (hi - lo) * (width - 2 * margin) >= room) ?? (hi - lo),
    ticks = [];
  for (let v = Math.ceil(lo / stepSize - 1e-9) * stepSize; v <= hi + 1e-9; v += stepSize) ticks.push(Number(v.toFixed(6)));
  const tickY = labelBottom + 1.3 * rem;
  return {X, axisY, barY, stack, placed, rowY, ticks, tickY, height: tickY + .45 * rem, px, lo, hi, hasSub};
}
export function LineDots({
  items,
  domain,
  interval = null,
  edges = [],
  cuts = [],
  label,
  note
}) {
  return <><Canvas height={(width, rem) => lineLayout(items, width, rem, {domain, interval, edges, cuts}).height} label={label}>{({width, rem}) => {
    const L = lineLayout(items, width, rem, {domain, interval, edges, cuts}),
      y = i => L.axisY - L.stack[i] * .9 * rem;
    return <g>
      {interval && <g><line x1={L.X(interval.lo)} x2={L.X(interval.hi)} y1={L.barY} y2={L.barY} stroke={focus} strokeWidth="3" /><line x1={L.X(interval.lo)} x2={L.X(interval.lo)} y1={L.barY - .3 * rem} y2={L.barY + .3 * rem} stroke={focus} strokeWidth="2" /><line x1={L.X(interval.hi)} x2={L.X(interval.hi)} y1={L.barY - .3 * rem} y2={L.barY + .3 * rem} stroke={focus} strokeWidth="2" />{interval.text && (() => {const w = textWidth(interval.text, L.px), cx = Math.min(width - w / 2, Math.max(w / 2, (L.X(interval.lo) + L.X(interval.hi)) / 2));return <text className="db-point-label" x={cx} y={L.barY - .5 * rem} textAnchor="middle">{interval.text}</text>;})()}</g>}
      {cuts.map((cut, i) => <g key={i}><line x1={L.X(cut.x)} x2={L.X(cut.x)} y1={L.barY + .2 * rem} y2={L.axisY + .5 * rem} stroke={cut.color ?? focus} strokeDasharray="4 3" strokeWidth="2" />{cut.text && (() => {const w = textWidth(cut.text, L.px), cx = Math.min(width - w / 2, Math.max(w / 2, L.X(cut.x)));return <text className="db-point-label" x={cx} y={L.barY - .1 * rem} textAnchor="middle">{cut.text}</text>;})()}</g>)}
      <line x1={L.X(L.lo)} x2={L.X(L.hi)} y1={L.axisY} y2={L.axisY} stroke={line} />
      {edges.map((edge, i) => {
        const a = L.X(items[edge.a].x),
          b = L.X(items[edge.b].x),
          h = Math.min(1.8 * rem, .3 * Math.abs(b - a) + .5 * rem),
          ya = y(edge.a),
          yb = y(edge.b);
        return <path key={i} d={`M${a},${ya}Q${(a + b) / 2},${Math.min(ya, yb) - 2 * h} ${b},${yb}`} fill="none" stroke={edge.color ?? focus} strokeWidth="2.5" strokeDasharray={edge.dashed ? '5 4' : undefined} />;
      })}
      {L.ticks.map(t => <g key={t}><line x1={L.X(t)} x2={L.X(t)} y1={L.axisY + 2} y2={L.axisY + 6} stroke={line} /><text className="db-axis-label" x={Math.min(width - textWidth(number(t, 2), .75 * rem) / 2, Math.max(textWidth(number(t, 2), .75 * rem) / 2, L.X(t)))} y={L.tickY} textAnchor="middle">{number(t, 2)}</text></g>)}
      {L.placed.map(p => {
        const x0 = L.X(items[p.indices[0]].x),
          ly = L.rowY(p.row),
          top = ly - .85 * L.px,
          selected = p.indices.some(i => items[i].selected);
        let leader = null;
        if (p.row === 0) leader = Math.abs(p.cx - x0) > 1.5 ? <path d={`M${x0},${L.axisY + 7}L${x0},${L.axisY + .5 * rem}L${p.cx},${top - 3}`} fill="none" stroke={line} strokeDasharray="2 3" /> : <line x1={x0} y1={L.axisY + 7} x2={x0} y2={top - 3} stroke={line} strokeDasharray="2 3" />;
        else {
          // second row: run beside the first-row labels, through the gap nearest the point
          const firstRow = L.placed.filter(q => q.row === 0).map(q => [q.cx - q.w / 2, q.cx + q.w / 2]).sort((a, b) => a[0] - b[0]);
          let gx = p.cx;
          const blocked = x => firstRow.some(([a, b]) => x > a - 2 && x < b + 2);
          if (blocked(gx)) {
            const gaps = firstRow.flatMap(([a, b], k) => [[k ? firstRow[k - 1][1] : 0, a], k === firstRow.length - 1 ? [b, width] : null]).filter(Boolean).filter(([a, b]) => b - a > 4).map(([a, b]) => (a + b) / 2);
            gx = gaps.sort((u, v) => Math.abs(u - p.cx) - Math.abs(v - p.cx))[0] ?? p.cx;
          }
          leader = <path d={`M${x0},${L.axisY + 7}L${x0},${L.axisY + .5 * rem}L${gx},${L.rowY(0) - .85 * L.px - 3}L${gx},${top - 3 - .1 * rem}L${p.cx},${top - 3}`} fill="none" stroke={line} strokeDasharray="2 3" />;
        }
        return <g key={p.indices.join('-')}>{leader}<text className="db-point-label" x={p.cx} y={ly} textAnchor="middle" style={selected ? {fill: focus} : undefined}>{p.text}</text>{p.sub && <text className="db-axis-label" x={p.cx} y={ly + 1 * rem} textAnchor="middle">{p.sub}</text>}</g>;
      })}
      {items.map((item, i) => <Point key={i} x={L.X(item.x)} y={y(i)} id={item.text} role={item.role} group={item.group ?? -1} selected={item.selected} showLabel={false} title={item.title} />)}
    </g>;
  }}</Canvas>{note && <p className="db-axis-note">{note}</p>}</>;
}
export function Trail({
  rows,
  eps = 1,
  selected = null,
  interval = true,
  counts = false,
  edges = [],
  unit = 'length units',
  note,
  domain
}) {
  const positions = rows.map(row => row.coordinates[0]),
    center = selected === null ? null : positions[selected],
    span = center !== null && interval ? {lo: center - eps, hi: center + eps, text: `[${number(center - eps)}, ${number(center + eps)}]`} : null,
    items = rows.map((row, i) => ({
      x: positions[i],
      text: row.id,
      sub: counts && row.count !== undefined ? String(row.count) : undefined,
      role: row.role,
      group: row.label ?? -1,
      selected: i === selected,
      title: `${row.id} at ${number(positions[i])}${row.count !== undefined ? `, count ${row.count}` : ''}`
    }));
  return <LineDots items={items} domain={domain} interval={span} edges={edges.map(([a, b, color]) => ({a, b, color}))} label={`Coordinate ruler in ${unit}${note ? ` (${note[0].toLowerCase() + note.slice(1).replace(/\.$/, '')})` : ''}; ${selected === null ? 'all rows' : `selected ${rows[selected]?.id}`}${span ? `, closed interval ${span.text}` : ''}${counts ? '; the number under each ID is its count' : ''}`} note={note} />;
}
const segmentHitsBox = (s, b) => {
  const n = Math.max(8, Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) / 2));
  for (let k = 0; k <= n; k++) {
    const x = s[0] + (s[2] - s[0]) * k / n,
      y = s[1] + (s[3] - s[1]) * k / n;
    if (x > b.x0 - 2 && x < b.x1 + 2 && y > b.y0 - 2 && y < b.y1 + 2) return true;
  }
  return false;
};
/** Place point labels so they avoid each other, the points, the drawn lines and the drawing edge. */
function placePlaneLabels(rows, X, Y, width, height, px, fixed = [], strokes = [], extra = []) {
  const boxes = [...fixed],
    pointBoxes = rows.map(row => ({x0: X(row.coordinates[0]) - 7, x1: X(row.coordinates[0]) + 7, y0: Y(row.coordinates[1]) - 7, y1: Y(row.coordinates[1]) + 7})),
    overlaps = (a, b) => a.x0 < b.x1 + 2 && a.x1 > b.x0 - 2 && a.y0 < b.y1 + 1 && a.y1 > b.y0 - 1,
    box = (x, y, w, anchor) => {
      const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
      return {x0, x1: x0 + w, y0: y - .95 * px, y1: y + .32 * px};
    },
    items = [...rows.map((row, i) => ({...row, index: i})), ...extra.map(item => ({...item, index: -1}))],
    order = items.map((row, i) => i).sort((a, b) => (items[b].selected ? 2 : 0) + (items[b].priority ?? 0) - (items[a].selected ? 2 : 0) - (items[a].priority ?? 0) || a - b);
  const result = items.map(() => null);
  for (const k of order) {
    const row = items[k];
    if (row.hideLabel) continue;
    const x = X(row.coordinates[0]),
      y = Y(row.coordinates[1]),
      w = textWidth(row.id, px),
      candidates = row.labelCoordinates ? [[X(row.labelCoordinates[0]), Y(row.labelCoordinates[1]), row.anchor ?? 'start']] : [];
    if (!row.labelCoordinates || row.optional) {
      const dx = row.dx ?? 9,
        dy = row.dy ?? -9,
        far = 1.6 * px;
      candidates.push([x + dx, y + dy, row.anchor ?? (dx < 0 ? 'end' : dx === 0 ? 'middle' : 'start')], [x + 9, y - 9, 'start'], [x + 9, y + px + 4, 'start'], [x - 9, y - 9, 'end'], [x - 9, y + px + 4, 'end'], [x, y - 12, 'middle'], [x, y + px + 10, 'middle'], [x + 12, y + .35 * px, 'start'], [x - 12, y + .35 * px, 'end'], [x + far, y - far, 'start'], [x - far, y - far, 'end'], [x + far, y + far + px, 'start'], [x - far, y + far + px, 'end'], [x, y - far - 6, 'middle'], [x, y + far + px + 6, 'middle'], ...(row.optional ? [] : [[x + 2 * far, y - 2 * far, 'start'], [x - 2 * far, y - 2 * far, 'end'], [x + 2 * far, y + 2 * far + px, 'start'], [x - 2 * far, y + 2 * far + px, 'end'], [x, y - 2 * far - 6, 'middle'], [x, y + 2 * far + px + 6, 'middle']]));
    }
    let chosen = null;
    for (const [cx, cy, anchor] of candidates) {
      const b = box(cx, cy, w, anchor);
      if (b.x0 < 0 || b.x1 > width || b.y0 < 0 || b.y1 > height) continue;
      if (boxes.some(other => overlaps(b, other)) || pointBoxes.some((p, j) => j !== row.index && overlaps(b, p)) || strokes.some(s => segmentHitsBox(s, b))) continue;
      chosen = [cx, cy, anchor, b];
      break;
    }
    if (!chosen && !row.optional) {
      for (const [cx, cy, anchor] of candidates) {
        const b = box(cx, cy, w, anchor);
        if (b.x0 < 0 || b.x1 > width || b.y0 < 0 || b.y1 > height) continue;
        if (boxes.some(other => overlaps(b, other)) || pointBoxes.some((p, j) => j !== row.index && overlaps(b, p))) continue;
        chosen = [cx, cy, anchor, b];
        break;
      }
    }
    if (!chosen && !row.optional) {
      const [cx, cy, anchor] = candidates[0],
        w2 = Math.min(w, width),
        b = box(Math.min(width - (anchor === 'start' ? w2 : 0), Math.max(anchor === 'end' ? w2 : 0, cx)), cy, w2, anchor);
      chosen = [b.x0 + (anchor === 'start' ? 0 : anchor === 'end' ? w2 : w2 / 2), cy, anchor, b];
    }
    if (chosen) {
      boxes.push(chosen[3]);
      result[k] = chosen;
    }
  }
  return {rows: result.slice(0, rows.length), extra: result.slice(rows.length)};
}
export function Plane({
  rows,
  domain = [-2, 2, -2, 2],
  disk,
  ellipse,
  links = [],
  label = 'Equal-scale feature coordinates',
  height = (width) => Math.min(width * .8, 330),
  segments = []
}) {
  return <Canvas height={height} label={label}>{({
      width,
      height,
      rem
    }) => {
      const [xmin, xmax, ymin, ymax] = domain,
        pad = 1.2 * rem,
        px = .75 * rem,
        s = Math.max(1, Math.min((width - 2 * pad) / (xmax - xmin), (height - 2 * pad) / (ymax - ymin))),
        ox = (width - (xmax - xmin) * s) / 2,
        oy = (height - (ymax - ymin) * s) / 2,
        X = x => ox + (x - xmin) * s,
        Y = y => height - oy - (y - ymin) * s,
        strokes = [];
      const hasX = ymin <= 0 && ymax >= 0,
        hasY = xmin <= 0 && xmax >= 0;
      if (hasX) strokes.push([X(xmin), Y(0), X(xmax), Y(0)]);
      if (hasY) strokes.push([X(0), Y(ymin), X(0), Y(ymax)]);
      links.forEach(l => strokes.push([X(rows[l.a].coordinates[0]), Y(rows[l.a].coordinates[1]), X(rows[l.b].coordinates[0]), Y(rows[l.b].coordinates[1])]));
      segments.forEach(seg => strokes.push([X(seg.a[0]), Y(seg.a[1]), X(seg.b[0]), Y(seg.b[1])]));
      if (disk) strokes.push([X(disk.x), Y(disk.y), X(disk.x + disk.radius), Y(disk.y)]);
      const extra = [];
      if (disk) extra.push({id: `r ${number(disk.radius)}`, coordinates: [disk.x + disk.radius / 2, disk.y], dx: 0, dy: px + 6, anchor: 'middle', priority: 1});
      segments.forEach(seg => { if (seg.label) extra.push({id: seg.label, coordinates: [(seg.a[0] + seg.b[0]) / 2, (seg.a[1] + seg.b[1]) / 2], dx: seg.dx ?? 0, dy: seg.dy ?? -10, anchor: seg.anchor ?? 'middle', priority: 1}); });
      const placed = placePlaneLabels(rows, X, Y, width, height, px, [], strokes, extra);
      // Axis letters last, only where they fit.
      const used = [...placed.rows, ...placed.extra].filter(Boolean).map(p => p[3]),
        axisText = [];
      const tryAxis = (x, y, text, anchor) => {
        const w = textWidth(text, px), x0 = anchor === 'end' ? x - w : x, b = {x0, x1: x0 + w, y0: y - .78 * px, y1: y + .2 * px};
        if (b.x0 < 0 || b.x1 > width || b.y0 < 0 || b.y1 > height) return;
        if (used.some(o => o.x0 < b.x1 + 2 && o.x1 > b.x0 - 2 && o.y0 < b.y1 + 1 && o.y1 > b.y0 - 1)) return;
        if (rows.some(row => Math.abs(X(row.coordinates[0]) - (b.x0 + b.x1) / 2) < w / 2 + 8 && Math.abs(Y(row.coordinates[1]) - (b.y0 + b.y1) / 2) < px)) return;
        used.push(b);
        axisText.push(<text key={text} className="db-axis-label" x={x} y={y} textAnchor={anchor}>{text}</text>);
      };
      return <g>{hasX && <line x1={X(xmin)} x2={X(xmax)} y1={Y(0)} y2={Y(0)} stroke={line} />}{hasY && <line x1={X(0)} x2={X(0)} y1={Y(ymin)} y2={Y(ymax)} stroke={line} />}{disk && <><circle cx={X(disk.x)} cy={Y(disk.y)} r={disk.radius * s} fill={focus} fillOpacity=".08" stroke={focus} /><line x1={X(disk.x)} y1={Y(disk.y)} x2={X(disk.x + disk.radius)} y2={Y(disk.y)} stroke={focus} /></>}{ellipse && <ellipse cx={X(0)} cy={Y(0)} rx={ellipse[0] * s} ry={ellipse[1] * s} fill={focus} fillOpacity=".08" stroke={focus} />}{links.map((l, i) => {
          const a = rows[l.a],
            b = rows[l.b];
          return <line key={i} x1={X(a.coordinates[0])} y1={Y(a.coordinates[1])} x2={X(b.coordinates[0])} y2={Y(b.coordinates[1])} stroke={l.color ?? line} strokeWidth="1.5" strokeDasharray={l.dashed ? '4 3' : undefined} />;
        })}{segments.map((segment,i)=><line key={i} x1={X(segment.a[0])} y1={Y(segment.a[1])} x2={X(segment.b[0])} y2={Y(segment.b[1])} stroke={segment.color??focus} strokeWidth={segment.width??2} strokeDasharray={segment.dashed?'5 4':undefined}/>)}{axisText}{placed.extra.map((p, i) => p && <text key={`x${i}`} className="db-axis-label" x={p[0]} y={p[1]} textAnchor={p[2]}>{extra[i].id}</text>)}{rows.map((row, i) => {
          const at = placed.rows[i],
            x = X(row.coordinates[0]),
            y = Y(row.coordinates[1]);
          return <g key={row.id}>{at && row.labelCoordinates && !row.optional && (Math.hypot(at[0] - x, at[1] - y) > 3.2 * rem) && <line x1={x} y1={y} x2={at[0]} y2={at[1] > y ? at[3].y0 - 3 : at[3].y1 + 3} stroke={line} strokeDasharray="2 3" />}<Point x={x} y={y} id={row.id} group={row.label ?? -1} role={row.role} selected={row.selected} showLabel={Boolean(at)} anchor={at?.[2]} labelX={at?.[0]} labelY={at?.[1]} title={`${row.id} (${row.coordinates.map(v => number(v)).join(', ')})`} /></g>;
        })}</g>;
    }}</Canvas>;
}
