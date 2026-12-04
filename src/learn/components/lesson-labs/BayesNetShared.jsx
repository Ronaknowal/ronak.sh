import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './bayesnet-labs.css';

/* Shared drawing, table and control primitives for the Bayesian-networks lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 *
 * Colour roles, used the same way in every drawing of the lesson:
 *   variable node              neutral outline
 *   observed variable          blue fill and outline, value printed in the node
 *   queried / focused variable amber outline
 *   fixed by an intervention   amber outline, and its cut arrow amber dashed with a cross
 *   open (active) path         rose trail along the arrows
 *   blocked path               grey dashed trail along the arrows
 *   Markov blanket member      violet
 *   unobserved cause           dashed outline and dashed arrows
 * Cultivars 0, 1, 2 are cyan, rose and violet; low and high load are blue and peach.
 * Every colour also has a printed word, a value or a line pattern. */

export const ink = {
  text: '#ddd8ce',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  faint: '#4a4f55',
  edge: '#a3a8ae',
  ground: '#050505',
  node: '#121314',
  observed: '#83abe0',
  observedFill: '#142030',
  focus: '#e0b16c',
  focusFill: '#211b10',
  open: '#d398b5',
  blocked: '#8d9196',
  blanket: '#b0a0df',
  blanketFill: '#1c1928',
  cyan: '#7cc4d0',
  rose: '#d398b5',
  violet: '#b0a0df',
  blue: '#83abe0',
  peach: '#e3a983',
};
export const cultivarInk = [ink.cyan, ink.rose, ink.violet];
export const loadInk = [ink.blue, ink.peach];

/* ------------------------------------------------------------ numbers */

const sign = text => String(text).replace('-', '−');

export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  if (Math.abs(value) < 1e-13) return '0';
  if (Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const superscript = [...exponent.replace('+', '')].map(character => marks[character] ?? character).join('');
    return `${sign(mantissa)} × 10${superscript}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};

/** Keep every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) => (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));

/** A probability without a leading zero, as the tables print it: .94, .001. */
export const short = value => {
  const text = round(value, 4);
  return text.startsWith('0.') ? text.slice(1) : text;
};

/* ------------------------------------------------------------ geometry */

export function useGeometry(maxWidth = Infinity) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, Math.min(maxWidth, ref.current.clientWidth));
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, [maxWidth]);
  return { ref, ...size };
}

/** Label size in CSS pixels: never below 13 px, up to three quarters of the
 * reader's text size when the drawing is wide enough to hold it. */
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 22));
/** Approximate advance of a monospace label. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`bn-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label}
      style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight, size }) {
  return <text className="bn-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/* ------------------------------------------------------------ graphs */

/** Pill sizes and positions for a graph whose nodes give a column fraction
 * (0 = left edge, 1 = right edge) and an integer row. */
export function layoutGraph(nodes, width, fs, { rowGap = 2.6 } = {}) {
  const lineH = 1.25 * fs;
  const sized = nodes.map(node => {
    const lines = node.lines;
    const w = Math.max(2.4 * fs, ...lines.map(line => textWidth(line, fs))) + 1.1 * fs;
    const h = lines.length * lineH + 0.75 * fs;
    return { ...node, w, h };
  });
  const widest = Math.max(...sized.map(node => node.w));
  const tallest = Math.max(...sized.map(node => node.h));
  const margin = widest / 2 + 6;
  const rows = Math.max(...sized.map(node => node.row)) + 1;
  const pitch = tallest + rowGap * fs;
  const top = 6;
  const place = {};
  sized.forEach(node => {
    const usable = Math.max(0, width - 2 * margin);
    place[node.id] = { ...node, x: margin + node.col * usable, y: top + node.row * pitch + tallest / 2 };
  });
  const overlaps = sized.some((a, i) => sized.some((b, j) => j > i && a.row === b.row
    && Math.abs(place[a.id].x - place[b.id].x) < (a.w + b.w) / 2 + 1.2 * fs));
  return { place, height: top + (rows - 1) * pitch + tallest + 8, lineH, fs, fits: width >= 2 * margin && !overlaps };
}

/** The largest legible layout that fits: the full labels at the drawing's label
 * size, then at 13 px, then each node's `short` labels. */
export function fitGraph(nodes, width, fs, options) {
  const full = layoutGraph(nodes, width, fs, options);
  if (full.fits) return full;
  const small = layoutGraph(nodes, width, 13, options);
  if (small.fits) return small;
  const shortNodes = nodes.map(node => ({ ...node, lines: node.short ?? node.lines }));
  const compact = layoutGraph(shortNodes, width, fs, options);
  return compact.fits ? compact : layoutGraph(shortNodes, width, 13, options);
}

/** Where a ray from a rectangle's centre leaves the rectangle, enlarged by `gap`. */
const leaveRect = (node, dx, dy, gap) => {
  const hw = node.w / 2 + gap;
  const hh = node.h / 2 + gap;
  const tx = Math.abs(dx) > 1e-9 ? hw / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 1e-9 ? hh / Math.abs(dy) : Infinity;
  return Math.min(tx, ty);
};
const inside = (node, x, y, gap) => Math.abs(x - node.x) <= node.w / 2 + gap && Math.abs(y - node.y) <= node.h / 2 + gap;

/** One edge as sampled points from the first node's boundary to the second's,
 * optionally bowed sideways by `bow` pixels. */
export function edgeGeometry(from, to, { bow = 0, gap = 4, samples = 48 } = {}) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const nx = -(to.y - from.y) / length;
  const ny = (to.x - from.x) / length;
  const cx = mx + nx * bow * 2;
  const cy = my + ny * bow * 2;
  const at = t => [(1 - t) ** 2 * from.x + 2 * (1 - t) * t * cx + t * t * to.x,
    (1 - t) ** 2 * from.y + 2 * (1 - t) * t * cy + t * t * to.y];
  let t0 = 0;
  let t1 = 1;
  if (bow === 0) {
    const dx = (to.x - from.x) / length;
    const dy = (to.y - from.y) / length;
    t0 = leaveRect(from, dx, dy, gap) / length;
    t1 = 1 - leaveRect(to, dx, dy, gap) / length;
  } else {
    for (let index = 0; index <= 400; index += 1) {
      const t = index / 400;
      const [x, y] = at(t);
      if (!inside(from, x, y, gap)) { t0 = t; break; }
    }
    for (let index = 400; index >= 0; index -= 1) {
      const t = index / 400;
      const [x, y] = at(t);
      if (!inside(to, x, y, gap)) { t1 = t; break; }
    }
  }
  const points = Array.from({ length: samples + 1 }, (unused, index) => at(t0 + (t1 - t0) * index / samples));
  return { points, at, t0, t1 };
}

const offsetPoints = (points, offset) => points.map(([x, y], index) => {
  const [ax, ay] = points[Math.max(0, index - 1)];
  const [bx, by] = points[Math.min(points.length - 1, index + 1)];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  return [x - (by - ay) / length * offset, y + (bx - ax) / length * offset];
});
const asPoints = points => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** Shaft plus arrowhead, the shaft stopping where the head begins. */
function Arrow({ points, fs, colour, dash, width = 1.6 }) {
  const head = Math.max(8, 0.6 * fs);
  const [tx, ty] = points[points.length - 1];
  let index = points.length - 1;
  while (index > 0 && Math.hypot(points[index][0] - tx, points[index][1] - ty) < head) index -= 1;
  const [bx, by] = points[index];
  const length = Math.hypot(tx - bx, ty - by) || 1;
  const ux = (tx - bx) / length;
  const uy = (ty - by) / length;
  const baseX = tx - ux * head;
  const baseY = ty - uy * head;
  const half = head * 0.42;
  return <g>
    <polyline points={asPoints([...points.slice(0, index + 1), [baseX, baseY]])} fill="none" stroke={colour}
      strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
    <polygon points={`${tx.toFixed(1)},${ty.toFixed(1)} ${(baseX - uy * half).toFixed(1)},${(baseY + ux * half).toFixed(1)} ${(baseX + uy * half).toFixed(1)},${(baseY - ux * half).toFixed(1)}`}
      fill={colour} />
  </g>;
}

const NODE_STYLE = {
  plain: { fill: ink.node, stroke: ink.neutral, width: 1.4, text: ink.text },
  observed: { fill: ink.observedFill, stroke: ink.observed, width: 2.2, text: '#dbe7f6' },
  focus: { fill: ink.focusFill, stroke: ink.focus, width: 2.6, text: '#f3e2c0' },
  blanket: { fill: ink.blanketFill, stroke: ink.blanket, width: 2.2, text: '#e2dcf5' },
  dim: { fill: ink.ground, stroke: ink.faint, width: 1.2, text: ink.muted, dash: '4 3' },
  latent: { fill: ink.ground, stroke: ink.muted, width: 1.4, text: ink.neutral, dash: '5 4' },
};

/**
 * A directed graph drawn at its measured width.
 *
 *   nodes   [{ id, lines: ['Burglary'], col: 0..1, row: 0.. , style?: 'observed' | 'focus' | ... }]
 *   edges   [[from, to]] with optional `bows` { 'from>to': pixels } and `edgeStyle` { 'from>to': 'cut' | 'latent' | 'dim' }
 *   trails  [{ path: [...ids], open: boolean }] drawn as thick strokes along the arrows,
 *           so a highlighted route never crosses a node's name.
 */
export function GraphDrawing({
  label, nodes, edges, trails = [], bows = {}, edgeStyle = {}, maxWidth = 760, rowGap = 2.6,
}) {
  return <Canvas label={label} maxWidth={maxWidth}
    height={(width, fs) => fitGraph(nodes, width, fs, { rowGap }).height}>
    {({ width, fs: drawingFs }) => {
      const { place, lineH, fs } = fitGraph(nodes, width, drawingFs, { rowGap });
      const geometry = {};
      edges.forEach(([from, to]) => {
        const key = `${from}>${to}`;
        geometry[key] = edgeGeometry(place[from], place[to], { bow: bows[key] ?? 0, gap: 0.3 * fs });
      });
      const trailWidth = Math.max(5, 0.42 * fs);
      const segmentUse = {};
      trails.forEach((trail, which) => trail.path.slice(1).forEach((node, index) => {
        const a = trail.path[index];
        const key = geometry[`${a}>${node}`] ? `${a}>${node}` : `${node}>${a}`;
        (segmentUse[key] ??= []).push(which);
      }));
      const order = trails.map((trail, which) => which).sort((a, b) => Number(trails[a].open) - Number(trails[b].open));
      return <>
        {order.map(which => {
          const trail = trails[which];
          return <g key={`trail${which}`} className={trail.open ? 'bn-trail is-open' : 'bn-trail is-blocked'}>
            {trail.path.slice(1).map((node, index) => {
              const a = trail.path[index];
              const key = geometry[`${a}>${node}`] ? `${a}>${node}` : `${node}>${a}`;
              const edge = geometry[key];
              if (!edge) return null;
              const sharers = segmentUse[key];
              const slot = sharers.indexOf(which);
              const offset = (slot - (sharers.length - 1) / 2) * (trailWidth + 2);
              const clear = trailWidth / 2 + 4;
              const kept = offsetPoints(edge.points, offset)
                .filter(([x, y]) => !inside(place[a], x, y, clear) && !inside(place[node], x, y, clear));
              if (kept.length < 2) return null;
              return <polyline key={key} points={asPoints(kept)} fill="none"
                stroke={trail.open ? ink.open : ink.blocked} strokeOpacity={trail.open ? 0.55 : 0.5}
                strokeWidth={trailWidth} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={trail.open ? undefined : `${trailWidth * 1.4} ${trailWidth * 1.1}`} />;
            })}
          </g>;
        })}
        {edges.map(([from, to]) => {
          const key = `${from}>${to}`;
          const style = edgeStyle[key];
          const colour = style === 'cut' ? ink.focus : style === 'latent' || style === 'dim' ? ink.muted : ink.edge;
          const { points, at, t0, t1 } = geometry[key];
          const mid = at((t0 + t1) / 2);
          const cross = 0.45 * fs;
          return <g key={key} className="bn-edge">
            <Arrow points={points} fs={fs} colour={colour}
              dash={style === 'cut' ? '6 4' : style === 'latent' ? '5 4' : style === 'dim' ? '3 4' : undefined} />
            {style === 'cut' && <g stroke={ink.focus} strokeWidth="2.2" strokeLinecap="round">
              <line x1={mid[0] - cross} y1={mid[1] - cross} x2={mid[0] + cross} y2={mid[1] + cross} />
              <line x1={mid[0] - cross} y1={mid[1] + cross} x2={mid[0] + cross} y2={mid[1] - cross} />
            </g>}
          </g>;
        })}
        {nodes.map(node => {
          const p = place[node.id];
          const style = NODE_STYLE[node.style ?? 'plain'];
          const firstBaseline = p.y - (p.lines.length - 1) * lineH / 2 + 0.35 * fs;
          return <g key={node.id} className="bn-node" data-node={node.id}>
            <rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} rx={Math.min(p.h / 2, 0.9 * fs)}
              fill={style.fill} stroke={style.stroke} strokeWidth={style.width} strokeDasharray={style.dash} />
            {p.lines.map((line, index) => <text key={index} className="bn-node-text" x={p.x}
              y={firstBaseline + index * lineH} textAnchor="middle"
              style={{ fill: style.text, fontWeight: index === 0 ? 600 : 400, fontSize: `${fs}px` }}>{line}</text>)}
          </g>;
        })}
      </>;
    }}
  </Canvas>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Tables longer than `limit + 2` rows show the first
 * `limit` rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12, rowClass = () => undefined, footnote }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return <div ref={ref} className="bn-table-wrap">
    {mode === 'table'
      ? <table className="bn-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="bn-cards"><p className="bn-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="bn-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
    {footnote && <p className="bn-table-note">{footnote}</p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** One choice among a few, as a row of pressed/unpressed buttons. */
export function Segmented({ label, value, options, onChange }) {
  const id = useId();
  return <div className="bn-segmented" role="group" aria-labelledby={id}>
    <span id={id} className="bn-control-label">{label}</span>
    <span className="bn-segments">{options.map(([key, text]) => <button key={key} type="button"
      aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
}

export function Select({ label, value, onChange, options }) {
  const id = useId();
  return <label className="bn-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

/** A row of checkboxes that toggle membership of a set. */
export function Toggles({ legend, items, chosen, onChange }) {
  return <fieldset className="bn-toggles">
    <legend>{legend}</legend>
    {items.map(([key, text, disabled]) => <label key={key} className={disabled ? 'is-disabled' : undefined}>
      <input type="checkbox" checked={chosen.includes(key)} disabled={disabled}
        onChange={event => onChange(event.target.checked ? [...chosen, key] : chosen.filter(item => item !== key))} />
      <span>{text}</span>
    </label>)}
  </fieldset>;
}

/** A slider with a typed twin. Only valid values reach the drawing. */
export function NumberSlider({ label, value, onChange, min, max, step, decimals = 2 }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  useEffect(() => { setDraft(String(value)); setError(''); }, [value]);
  const apply = raw => {
    setDraft(raw);
    const text = raw.trim().replace('−', '-');
    const parsed = text === '' ? NaN : Number(text);
    const scaled = parsed * 10 ** decimals;
    if (!Number.isFinite(parsed)) setError(`Type a number from ${round(min)} to ${round(max)}.`);
    else if (parsed < min || parsed > max) setError(`Keep it from ${round(min)} to ${round(max)}.`);
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9) setError(`Use at most ${decimals} decimal places.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  return <label className="bn-field bn-slider" htmlFor={id}>
    <span>{label}</span>
    <span className="bn-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="bn-field-error" role="alert">{error}</span>}
  </label>;
}
