import { createContext, useContext, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

// A staged investigation shared by several figures in reading order. Each family owns its
// values, drafts and reset; one family never changes another family's model.
const families = new Set();
export function createFamily(defaults) {
  let state = { ...defaults, drafts: {} };
  const listeners = new Set();
  const emit = () => listeners.forEach(listener => listener());
  const family = {
    get: () => state,
    set: patch => { state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }; emit(); },
    draft: (name, text) => { state = { ...state, drafts: { ...state.drafts, [name]: text } }; emit(); },
    reset: () => { state = { ...defaults, drafts: {} }; emit(); },
    subscribe: listener => { listeners.add(listener); return () => listeners.delete(listener); },
  };
  families.add(family);
  return family;
}
export function useFamily(family) {
  return useSyncExternalStore(family.subscribe, family.get, family.get);
}
// Called when the lesson mounts so a revisit starts every investigation from its defaults.
export function resetAllFamilies() { families.forEach(family => family.reset()); }
import './dynamical-systems-reading.css';
import { MathBlock as SharedMathBlock } from '../content/Math.jsx';

// Colour roles for every Dynamical Systems drawing. A role keeps its meaning across the lesson:
// q / first coordinate / reference = amber, p / second coordinate / comparison = blue,
// derived radius or tangent quantity = violet, forward-Euler or correction = coral,
// exact reference curve = pale neutral (dashed), guides and axes = muted grey.
export const dynColours = {
  first: '#efb95f',
  second: '#76b9ed',
  derived: '#bb9be8',
  correction: '#ec8f82',
  exact: '#e4e1db',
  guide: '#9aa1ab',
  text: '#e4e1db',
  faint: '#5d6168',
};

// True minus signs, finite precision only at display, and explicit infinities.
export function dynNumber(value, digits = 6) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value < 0 ? '−∞' : '∞';
  if (value === 0) return '0';
  if (Math.abs(value) < 1e-4 || Math.abs(value) >= 1e6) {
    const [mantissa, exponent] = value.toExponential(Math.max(digits - 4, 2)).split('e');
    const superscript = String(Number(exponent)).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    return `${String(Number(mantissa)).replace('-', '−')} × 10${superscript}`;
  }
  return String(Number(value.toFixed(digits))).replaceAll('-', '−');
}

// Rotation formulas leave rounding residue such as 1e-16 where the exact value is 0.
export const dynClean = value => (Math.abs(value) < 1e-12 ? 0 : value);

// Equations and tables keep their own region. A wide equation first shrinks a little; only if it
// still does not fit does the region scroll (it is then focusable for the arrow keys).
function ReadingRegion({ label, children, kind = 'drawing' }) {
  const ref = useRef(null);
  const [fit, setFit] = useState('fits');
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const fits = () => element.scrollWidth <= element.clientWidth + 2;
      for (const stage of ['fits', 'tight', 'tighter']) {
        element.dataset.fit = stage;
        if (fits()) { setFit(stage); return; }
      }
      setFit('scroll');
    };
    measure();
    // The region's own box does not change when the root text grows; its content does.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [children]);
  return <div className="dyn-region">
    <div ref={ref} className={`dyn-scroll dyn-scroll--${kind}`} data-fit={fit} role="region" aria-label={label}
      tabIndex={fit === 'scroll' ? 0 : undefined}>
      {children}
    </div>
  </div>;
}

export function DynMath({ children }) {
  return <ReadingRegion label="Complete displayed equation" kind="equation">
    <div className="dyn-equation"><SharedMathBlock>{children}</SharedMathBlock></div>
  </ReadingRegion>;
}

// A figure sits in the reading flow: drawing first, then a caption that reads as prose.
export function DynFigure({ id, label, children, caption }) {
  return <figure className="dyn-figure" data-mechanism={id} data-dynamics-drawing={id} aria-label={label}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// One SVG drawing. It scales to the reading column and never scrolls. SVG text drawn in
// viewBox units shrinks with the drawing, so when enlarged root text makes the labels small
// relative to the prose, the labels are enlarged (at most 1.2 times) to stay legible. `children`
// may be a function of that factor so a plot can widen its margins to match.
const LabelScale = createContext(1);
/** The current label enlargement factor, for labels placed against a curve. */
export const useDynLabelScale = () => useContext(LabelScale);
export function DynScene({ label, width = 440, height = 300, children }) {
  const titleId = useId();
  const ref = useRef(null);
  const probe = useRef(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return undefined;
    const measure = () => {
      const shown = svg.getBoundingClientRect().width;
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      if (!shown) return;
      const rendered = 16 * shown / width;
      const next = Math.min(1.2, Math.max(1, 0.62 * root / rendered));
      setScale(previous => (Math.abs(previous - next) < 0.02 ? previous : Math.round(next * 100) / 100));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    if (probe.current) observer.observe(probe.current);
    return () => observer.disconnect();
  }, [width]);
  return <div className="dyn-drawing">
    <span ref={probe} className="dyn-rem-probe" aria-hidden="true" />
    <svg ref={ref} className="dyn-scene" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={titleId}
      style={{ maxWidth: `${width * 1.15 / 16}rem` }} data-label-scale={scale}>
      <title id={titleId}>{label}</title>
      <LabelScale.Provider value={scale}>{typeof children === 'function' ? children(scale) : children}</LabelScale.Provider>
    </svg>
  </div>;
}

export function DynText({ x, y, anchor = 'start', colour = dynColours.text, size = 16, weight, children }) {
  const scale = useContext(LabelScale);
  return <text x={x} y={y} textAnchor={anchor} fill={colour} fontSize={size * scale} fontWeight={weight}
    className="dyn-label">{children}</text>;
}

export function DynArrow({ x1, y1, x2, y2, colour = dynColours.text, dashed = false, width = 2, head = 8 }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 0.5) return null;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = Math.min(head, 0.45 * length);
  const tip = [x2, y2];
  const left = [x2 - size * Math.cos(angle - 0.45), y2 - size * Math.sin(angle - 0.45)];
  const right = [x2 - size * Math.cos(angle + 0.45), y2 - size * Math.sin(angle + 0.45)];
  return <g aria-hidden="true">
    <line x1={x1} y1={y1} x2={x2 - 0.6 * size * Math.cos(angle)} y2={y2 - 0.6 * size * Math.sin(angle)}
      stroke={colour} strokeWidth={width} strokeDasharray={dashed ? '6 4' : undefined} />
    <polygon points={[tip, left, right].map(point => point.join(',')).join(' ')} fill={colour} />
  </g>;
}

// Equilibrium markers: filled = attracting, open = repelling, half = attracting from one side,
// neutral (ring with a centre dot) = neither: a centre, or a boundary case the linear test cannot decide,
// saddle (cross in a ring) = some directions attract and at least one repels.
export function DynPoint({ x, y, kind = 'filled', colour = dynColours.text, r = 6, side = 'left' }) {
  if (kind === 'open') return <circle cx={x} cy={y} r={r} fill="#141414" stroke={colour} strokeWidth={2} />;
  if (kind === 'half') {
    const sweep = side === 'left' ? 0 : 1;
    return <g>
      <circle cx={x} cy={y} r={r} fill="#141414" stroke={colour} strokeWidth={2} />
      <path d={`M ${x} ${y - r} A ${r} ${r} 0 0 ${sweep} ${x} ${y + r} Z`} fill={colour} />
    </g>;
  }
  if (kind === 'neutral') return <g>
    <circle cx={x} cy={y} r={r} fill="#141414" stroke={colour} strokeWidth={2} strokeDasharray="3 2" />
    <circle cx={x} cy={y} r={2} fill={colour} />
  </g>;
  if (kind === 'saddle') return <g>
    <circle cx={x} cy={y} r={r} fill="#141414" stroke={colour} strokeWidth={2} />
    <path d={`M ${x - r * 0.6} ${y - r * 0.6} L ${x + r * 0.6} ${y + r * 0.6} M ${x - r * 0.6} ${y + r * 0.6} L ${x + r * 0.6} ${y - r * 0.6}`} stroke={colour} strokeWidth={1.8} />
  </g>;
  if (kind === 'ring') return <circle cx={x} cy={y} r={r + 3} fill="none" stroke={colour} strokeWidth={2} />;
  if (kind === 'square') return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill={colour} />;
  return <circle cx={x} cy={y} r={r} fill={colour} />;
}

const defaultTicks = domain => [...new Set([domain[0], ...(domain[0] < 0 && domain[1] > 0 ? [0] : []), domain[1]])];

// A screen-space polyline cut to the plot rectangle [left, top, right, bottom]: the parts a clip path
// would hide are not drawn at all, so a curve leaving the window never runs under an outside label.
function clipRuns(points, [l, t, r, b]) {
  const runs = []; let run = null;
  for (let k = 1; k < points.length; k++) {
    const [x1, y1] = points[k - 1], [x2, y2] = points[k];
    let lo = 0, hi = 1, ok = true;
    const dx = x2 - x1, dy = y2 - y1;
    for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]]) {
      if (Math.abs(p) < 1e-12) { if (q < 0) ok = false; continue; }
      const u = q / p;
      if (p < 0) { if (u > hi) ok = false; else if (u > lo) lo = u; } else if (u < lo) ok = false; else if (u < hi) hi = u;
    }
    if (!ok || lo > hi) { run = null; continue; }
    const a = [x1 + lo * dx, y1 + lo * dy], z = [x1 + hi * dx, y1 + hi * dy];
    if (!run || lo > 0) { run = [a]; runs.push(run); }
    run.push(z);
    if (hi < 1) run = null;
  }
  return runs.filter(points => points.length > 1);
}

// A coordinate plot. `equal` keeps one physical unit equal on both axes, as geometry requires.
// children may be a function receiving the scales, so marks are placed in model coordinates.
export function DynPlot({
  label, xDomain, yDomain, xLabel, yLabel, width = 440, height = 300, equal = false,
  xTicks, yTicks, series = [], references = [], clip = true, margin = {}, children,
}) {
  const clipId = useId();
  return <DynScene label={label} width={width} height={height}>{m => {
  const left = (margin.left ?? 62) * m;
  const right = width - (margin.right ?? 22) * (m > 1 ? 1.4 : 1);
  const top = (margin.top ?? 30) * m;
  let bottom = height - (margin.bottom ?? 52) * m;
  let plotRight = right;
  if (equal) {
    const xSpan = xDomain[1] - xDomain[0];
    const ySpan = yDomain[1] - yDomain[0];
    const unit = Math.min((right - left) / xSpan, (bottom - top) / ySpan);
    plotRight = left + unit * xSpan;
    bottom = top + unit * ySpan;
  }
  const x = value => left + (value - xDomain[0]) / (xDomain[1] - xDomain[0]) * (plotRight - left);
  const y = value => bottom - (value - yDomain[0]) / (yDomain[1] - yDomain[0]) * (bottom - top);
  const axisY = yDomain[0] <= 0 && yDomain[1] >= 0 ? y(0) : bottom;
  const axisX = xDomain[0] <= 0 && xDomain[1] >= 0 ? x(0) : left;
  const xs = xTicks ?? defaultTicks(xDomain);
  const ys = yTicks ?? defaultTicks(yDomain);
  const scales = { x, y, left, right: plotRight, top, bottom };
  return <>
    <defs><clipPath id={clipId}><rect x={left - 1} y={top - 1} width={plotRight - left + 2} height={bottom - top + 2} /></clipPath></defs>
    <line x1={left} y1={axisY} x2={plotRight} y2={axisY} stroke={dynColours.guide} />
    <line x1={axisX} y1={top} x2={axisX} y2={bottom} stroke={dynColours.guide} />
    {xs.map(value => <g key={`x${value}`}>
      <line x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 5} stroke={dynColours.guide} />
      <DynText x={value === xDomain[0] && value !== 0 ? x(value) - 2 : x(value)} y={bottom + 21 * m}
        anchor={value === xDomain[0] && value !== 0 ? 'start' : 'middle'} colour="#c8c5bf">{dynNumber(value, 3)}</DynText>
    </g>)}
    {ys.filter(value => !(value !== 0 && value === yDomain[0] && xDomain[0] !== 0 && xs.includes(xDomain[0]))).map(value => <g key={`y${value}`}>
      <line x1={left - 5} x2={left} y1={y(value)} y2={y(value)} stroke={dynColours.guide} />
      <DynText x={left - 9} y={y(value) + 5 * m} anchor="end" colour="#c8c5bf">{dynNumber(value, 3)}</DynText>
    </g>)}
    {xLabel && <DynText x={(left + plotRight) / 2} y={bottom + 45 * m} anchor="middle" colour="#c8c5bf">{xLabel}</DynText>}
    {yLabel && <DynText x={left} y={top - 12 * m} colour="#c8c5bf">{yLabel}</DynText>}
    <g clipPath={clip ? `url(#${clipId})` : undefined}>
      {references.map((reference, index) => reference.axis === 'x'
        ? <line key={index} x1={x(reference.value)} x2={x(reference.value)} y1={top} y2={bottom}
          stroke={reference.colour ?? dynColours.guide} strokeDasharray="5 4" />
        : <line key={index} x1={left} x2={plotRight} y1={y(reference.value)} y2={y(reference.value)}
          stroke={reference.colour ?? dynColours.guide} strokeDasharray="5 4" />)}
      {series.map((line, index) => <g key={index}>
        {line.connect !== false && line.points.length > 1 && (clip ? clipRuns(line.points.map(point => [x(point[0]), y(point[1])]), [left - 1, top - 1, plotRight + 1, bottom + 1]) : [line.points.map(point => [x(point[0]), y(point[1])])]).map((run, part) => <polyline key={part}
          points={run.map(point => `${point[0]},${point[1]}`).join(' ')}
          fill="none" stroke={line.colour ?? dynColours.first} strokeWidth={line.width ?? 2.2}
          strokeDasharray={line.dashed ? '7 5' : line.dotted ? '2 4' : undefined} />)}
        {line.marks && line.points.map((point, mark) => <DynPoint key={mark} x={x(point[0])} y={y(point[1])}
          kind={line.marks} r={line.markSize ?? 4} colour={line.colour ?? dynColours.first} />)}
      </g>)}
    </g>
    {typeof children === 'function' ? children(scales) : children}
  </>;
  }}</DynScene>;
}

export function dynSamples(start, end, fn, intervals = 120) {
  const rows = [];
  for (let index = 0; index <= intervals; index += 1) {
    const t = start + (end - start) * index / intervals;
    const value = fn(t);
    if (Number.isFinite(value)) rows.push([t, value]);
  }
  return rows;
}

// A key that names each mark by shape and colour; colour is never the only cue.
// A key item either names a line style (shape) or reuses the exact equilibrium marker (marker).
export function DynKey({ items }) {
  return <ul className="dyn-key">{items.map(([swatch, text], index) => <li key={index}>
    {swatch.marker
      ? <svg className="dyn-key-marker" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
        <DynPoint x={9} y={9} kind={swatch.marker} colour={swatch.colour} r={swatch.marker === 'ring' ? 4.5 : 6} />
      </svg>
      : <span className={`dyn-swatch dyn-swatch--${swatch.shape ?? 'line'}`}
        style={{ '--dyn-swatch': swatch.colour }} aria-hidden="true" />}<span>{text}</span>
  </li>)}</ul>;
}

export function DynTable({ label, columns, rows }) {
  return <div className="dyn-table">
    <ReadingRegion label={label} kind="table">
      <table><caption>{label}</caption>
        <thead><tr>{columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, column) => column === 0
          ? <th key={column} scope="row">{value}</th> : <td key={column}>{value}</td>)}</tr>)}</tbody>
      </table>
    </ReadingRegion>
  </div>;
}

// A numeric editor that commits only complete, valid values and otherwise keeps the
// last valid computation visible with a local explanation.
export function DynNumberEditor({ name, value, draft, onDraft, onCommit, validate, hint }) {
  const id = useId();
  const errorId = useId();
  const text = draft ?? String(value);
  const error = draft === undefined ? null : validate(draft);
  return <label htmlFor={id} className="dyn-editor">
    <span>{name}</span>
    <input id={id} inputMode="decimal" value={text} aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
      onChange={event => {
        const next = event.target.value;
        const problem = validate(next);
        onDraft(problem ? next : undefined);
        if (!problem) onCommit(Number(next.replace(/−/g, '-')));
      }} />
    {error ? <small id={errorId} role="alert">{error} The drawing keeps the last valid value.</small>
      : hint ? <small>{hint}</small> : null}
  </label>;
}

export function numberValidator(minimum, maximum, extra) {
  return text => {
    if (!/^\s*[-−+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?\s*$/i.test(text)) return 'Enter a complete number.';
    const value = Number(text.replace(/−/g, '-'));
    if (!Number.isFinite(value)) return 'Enter a finite number.';
    if (value < minimum || value > maximum) return `Use a value from ${dynNumber(minimum, 4)} to ${dynNumber(maximum, 4)}.`;
    return extra ? extra(value) : null;
  };
}
