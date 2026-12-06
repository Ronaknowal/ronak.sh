import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './vit-reader.css';

/* Drawing, control and table primitives for the Vision Transformer lesson.
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (13 px or more) instead of shrinking with the SVG.
 * Colour roles: inputs cyan, learned parameters amber, computed values violet,
 * gradients orange and dashed. Four identity hues follow one patch or window through
 * a drawing; a signed value grid uses amber for positive and blue for negative. */

export const ink = {
  input: '#7dd5e9', param: '#e4b752', computed: '#c7a5ee', backward: '#eba36f',
  text: '#eae6dc', neutral: '#cfc9bd', muted: '#a9a397', axis: '#6e675c', box: '#7a7368', fill: '#141311', ground: '#0a0a0a',
};
/** Identity hues for four patches or four windows. */
export const hue = ['#6fb1ff', '#f291b6', '#ff8a5c', '#b79bff'];

const sign = text => text.replace(/-/g, '\u2212');
/** Printed numbers: typographic minus, trailing zeros trimmed, never a negative zero. */
export const round = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '\u2014';
  if (!Number.isFinite(value)) return value > 0 ? '\u221e' : '\u2212\u221e';
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : sign(text);
};
export const vec = (values, digits = 3) => `[${values.map(value => round(value, digits)).join(', ')}]`;
/** A probability or weight; a small one never prints as 0. */
export const prob = (value, digits = 3) => (value > 0 && value < 0.5 * 10 ** -digits ? `<${(10 ** -digits).toFixed(digits)}` : round(value, digits));
/** A share such as 1/16 when it is a simple fraction; three decimals otherwise. */
export const share = value => {
  if (Math.abs(value) < 1e-12) return '0';
  for (let d = 1; d <= 324; d += 1) { const n = Math.round(value * d); if (Math.abs(value - n / d) < 1e-10) return d === 1 ? String(n) : `${n}/${d}`; }
  return round(value, 3);
};
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
/** Signed value fill: amber positive, blue negative, near-black at zero. */
export const signed = (value, limit) => {
  const t = Math.min(1, Math.abs(value) / limit) * 0.85;
  return value >= 0 ? mix([22, 21, 19], [228, 183, 82], t) : mix([22, 21, 19], [99, 150, 226], t);
};
/** Single-hue violet scale from 0 to 1. */
export const violet = t => mix([22, 21, 19], [183, 140, 236], Math.max(0, Math.min(1, t)) * 0.9);
/** Image brightness from 0 (dark) to 1 (light). */
export const grey = t => mix([14, 14, 14], [240, 240, 236], Math.max(0, Math.min(1, t)));
/** Label colour that reads on a cell of the violet scale. */
export const onViolet = t => (t > 0.77 ? '#000' : '#fff');
/** Label colour that reads on a light or dark cell. */
export const onLight = t => (t > 0.5 ? '#0c0b0a' : '#f0ece2');

/* ------------------------------------------------------------ geometry */

export function useGeometry(maxWidth) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: Math.min(maxWidth, 350), rem: 16 });
  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const width = Math.max(150, Math.min(maxWidth * Math.max(1, rem / 16), ref.current.clientWidth));
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    update();
    return () => observer.disconnect();
  }, [maxWidth]);
  return { ref, ...size };
}
/** Advance of a monospace label, slightly generous. */
export const tw = (text, px) => String(text).length * 0.61 * px;

/** A drawing at its measured width. `layout(W, fs)` returns geometry including `height`. */
export function Canvas({ label, layout, children, maxWidth = 720, divisor = 26, min = 13 }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = Math.max(min, Math.min(0.8 * rem, width / divisor));
  const geometry = layout(width, fs);
  const h = Math.max(1, Math.ceil(geometry.height));
  return <div ref={ref} className="vt-canvas">
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ ...geometry, W: width, H: h, fs })}
    </svg>
  </div>;
}
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size, plain }) {
  return <text className={plain ? 'vt-label is-plain' : 'vt-label'} x={x} y={y} textAnchor={anchor} pointerEvents="none"
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}
/** One wire along its own points, with a single arrowhead at the last point. */
export function Wire({ points, colour = ink.muted, dash, width = 1.7, head = 7 }) {
  const [x2, y2] = points.at(-1), [x1, y1] = points.at(-2);
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a), k = head * 0.55;
  const path = [...points.slice(0, -1), [x2 - (head - 1) * c, y2 - (head - 1) * s]].map(p => p.join(',')).join(' ');
  return <g><polyline points={path} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />
    <path d={`M${x2},${y2} L${x2 - head * c - k * s},${y2 - head * s + k * c} L${x2 - head * c + k * s},${y2 - head * s - k * c} Z`} fill={colour} /></g>;
}
/** A rectangle with centred text lines; a line may be [text, colour]. */
export function Box({ x, y, w, h, lines = [], fs, stroke = ink.box, fill = ink.fill, colour = ink.text, dash, strokeWidth = 1.5 }) {
  const step = 1.3 * fs, first = y + h / 2 - ((lines.length - 1) * step) / 2 + 0.35 * fs;
  return <g><rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, i) => <Label key={i} x={x + w / 2} y={first + i * step} anchor="middle" fill={Array.isArray(line) ? line[1] : colour}>{Array.isArray(line) ? line[0] : line}</Label>)}</g>;
}
/** A circled plus where two wires are added. */
export function Plus({ x, y, r }) {
  return <g><circle cx={x} cy={y} r={r} fill={ink.fill} stroke={ink.text} strokeWidth="1.6" />
    <path d={`M${x - r * 0.5},${y} H${x + r * 0.5} M${x},${y - r * 0.5} V${y + r * 0.5}`} stroke={ink.text} strokeWidth="1.6" /></g>;
}
/** A grid of square cells. `fill`, `text`, `ink`, `stroke` are functions of the cell index. */
export function Grid({ x, y, cell, rows, cols, fill = () => ink.fill, text, textFill, fs, stroke = '#4b463f', onPick, names }) {
  return <g>{Array.from({ length: rows * cols }, (_, i) => {
    const cx = x + (i % cols) * cell, cy = y + Math.floor(i / cols) * cell, t = text?.(i);
    return <g key={i} className={onPick ? 'vt-hit' : undefined} onClick={onPick ? () => onPick(i) : undefined}>
      {onPick && <title>{names?.(i) ?? `cell ${i}`}</title>}
      <rect x={cx} y={cy} width={cell} height={cell} fill={fill(i)} stroke={stroke} strokeWidth="1" />
      {t !== undefined && t !== '' && <Label plain x={cx + cell / 2} y={cy + cell / 2 + 0.35 * fs} anchor="middle" fill={textFill?.(i) ?? ink.text}
        size={Math.max(12, Math.min(fs, (cell - 5) / (0.61 * String(t).length)))}>{t}</Label>}
    </g>;
  })}</g>;
}
/** An unfilled outline around a block of cells. */
export const Outline = ({ x, y, w, h = w, colour = '#fff', width = 3, dash }) => <rect x={x} y={y} width={w} height={h} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} pointerEvents="none" />;

const wrap = (text, limit) => {
  const lines = [''];
  for (const word of String(text).split(' ')) {
    if (lines.at(-1) && (lines.at(-1) + ' ' + word).length > limit) lines.push(word);
    else lines[lines.length - 1] = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
  }
  return lines;
};

/** A calculation laid out line by line with aligned columns.
 * rows: { title, cells, colour, op, mark, bars, hues, tail }
 *   op    a sign printed beside the row (×, +, =, ÷) or 'next' for an arrow from the row above
 *   mark  index of a white-outlined cell; bars  shares from 0 to 1 drawn under the cells
 * skips: [{ from, to }]  a saved row carried past the rows between, on its own track. */
export function Ledger({ label, rows, skips = [], maxWidth = 460 }) {
  const cols = Math.max(...rows.map(row => row.cells.length));
  const layout = (W, fs) => {
    const gutter = rows.some(row => row.op) ? 1.7 * fs : 1;
    const right = skips.length ? 2.2 * fs : 1;
    const content = Math.max(...rows.flatMap(row => row.cells.map(cell => tw(cell, fs) * (row.cells.length === cols ? 1 : row.cells.length / cols))));
    const cw = Math.min((W - gutter - right) / cols, Math.max(content + 1.1 * fs, 3.2 * fs));
    let y = 0.2 * fs;
    const placed = rows.map(row => {
      const title = row.title ? wrap(row.title, Math.floor((W - gutter - right) / (0.61 * fs))) : [];
      const top = y + title.length * 1.3 * fs + (row.title ? 0.25 * fs : 0);
      const tailW = row.tail ? tw(row.tail, fs) : 0;
      const w = row.cells.length === cols ? cw : Math.min((W - gutter - right) / row.cells.length, Math.max(cw, ...row.cells.map(cell => tw(cell, fs) + 1.1 * fs)));
      const beside = row.tail && gutter + w * row.cells.length + 0.7 * fs + tailW < W - right;
      const h = 1.85 * fs;
      const bottom = top + h + (row.bars ? 0.9 * fs : 0) + (row.tail && !beside ? 1.5 * fs : 0);
      y = bottom + (row.tight ? 0 : 0.75 * fs);
      return { ...row, titleLines: title, yTitle: top - title.length * 1.3 * fs - 0.25 * fs, top, h, w, beside, end: gutter + w * row.cells.length };
    });
    return { gutter, placed, height: y };
  };
  const need = (rows.some(row => row.op) ? 1.8 : 0.2) + (skips.length ? 2.3 : 0.2) + Math.max(...rows.map(row => row.cells.length * Math.max(3.2, ...row.cells.map(cell => 0.61 * String(cell).length + 1))));
  return <Canvas label={label} layout={layout} maxWidth={maxWidth} divisor={Math.max(18, Math.min(27, need))}>{({ gutter, placed, W, fs }) => <g>
    {placed.map((row, i) => <g key={i}>
      {row.titleLines.map((line, k) => <Label key={k} x={gutter} y={row.yTitle + (k + 1) * 1.3 * fs - 0.2 * fs} fill={row.colour ?? ink.neutral}>{line}</Label>)}
      {row.op && row.op !== 'next' && <Label x={gutter * 0.42} y={row.top + row.h / 2 + 0.4 * fs} anchor="middle" fill={ink.text} size={1.2 * fs}>{row.op}</Label>}
      {row.op === 'next' && <Wire points={[[gutter, placed[i - 1].top + placed[i - 1].h * 0.93], [gutter * 0.35, placed[i - 1].top + placed[i - 1].h * 0.93], [gutter * 0.35, row.top + row.h * 0.4], [gutter - 1, row.top + row.h * 0.4]]} head={6} />}
      {row.cells.map((cell, c) => <g key={c}>
        <rect x={gutter + c * row.w} y={row.top} width={row.w} height={row.h} fill={ink.fill} stroke={row.hues?.[c] ?? row.colour ?? ink.box} strokeWidth="1.4" />
        <Label plain x={gutter + (c + 0.5) * row.w} y={row.top + row.h / 2 + 0.35 * fs} anchor="middle" fill={row.hues?.[c] ?? ink.text}>{cell}</Label>
        {row.bars && <><rect x={gutter + c * row.w + 2} y={row.top + row.h + 0.3 * fs} width={row.w - 4} height={0.4 * fs} fill="#2a2824" />
          <rect x={gutter + c * row.w + 2} y={row.top + row.h + 0.3 * fs} width={Math.max(0, (row.w - 4) * row.bars[c])} height={0.4 * fs} fill={ink.computed} /></>}
      </g>)}
      {row.mark !== undefined && row.mark >= 0 && <Outline x={gutter + row.mark * row.w} y={row.top} w={row.w} h={row.h} />}
      {row.tail && <Label x={row.beside ? row.end + 0.7 * fs : gutter} y={row.beside ? row.top + row.h / 2 + 0.35 * fs : row.top + row.h + (row.bars ? 0.9 * fs : 0) + 1.15 * fs}>{row.tail}</Label>}
    </g>)}
    {skips.map(({ from, to }, i) => {
      const a = placed[from], b = placed[to], x = W - 0.7 * fs;
      return <Wire key={i} colour={ink.input} points={[[a.end, a.top + a.h / 2], [x, a.top + a.h / 2], [x, b.top + b.h / 2], [b.end + 1, b.top + b.h / 2]]} />;
    })}
  </g>}</Canvas>;
}

/** Horizontal bars with a printed name and value. rows: { name, value, text, colour, mark } */
export function Bars({ label, rows, limit = 1, maxWidth = 560, signedBars = false }) {
  const layout = (W, fs) => {
    const left = Math.max(...rows.map(row => tw(row.name, fs))) + 0.7 * fs, right = Math.max(...rows.map(row => tw(row.text, fs))) + 0.8 * fs;
    return { left, span: Math.max(0, W - left - right), step: 1.75 * fs, height: rows.length * 1.75 * fs + 0.2 * fs };
  };
  return <Canvas label={label} layout={layout} maxWidth={maxWidth}>{({ left, span, step, fs, W }) => {
    const zero = signedBars ? left + span / 2 : left, unit = (signedBars ? span / 2 : span) / limit;
    return <g>{rows.map((row, i) => {
      const y = i * step + 0.35 * fs, w = Math.max(1, Math.min(Math.abs(row.value), limit) * unit);
      return <g key={i}>
        <Label x={left - 0.6 * fs} y={y + 0.9 * fs} anchor="end" fill={row.mark ? '#fff' : ink.neutral} weight={row.mark ? 700 : undefined}>{row.name}</Label>
        <rect x={left} y={y} width={span} height={1.1 * fs} fill="#1c1a17" />
        <rect x={row.value < 0 ? zero - w : zero} y={y} width={w} height={1.1 * fs} fill={row.colour ?? ink.computed} />
        {row.mark && <Outline x={left} y={y} w={span} h={1.1 * fs} width={1.6} />}
        <Label x={W} y={y + 0.9 * fs} anchor="end" fill={row.mark ? '#fff' : ink.neutral}>{row.text}</Label>
      </g>;
    })}{signedBars && <line x1={zero} x2={zero} y1="0" y2={rows.length * step} stroke="#fff" strokeWidth="1" />}</g>;
  }}</Canvas>;
}

export function Figure({ children, caption, id }) {
  return <figure className="vt-figure" data-figure={id}>{children}{caption && <figcaption>{caption}</figcaption>}</figure>;
}
/** Panels that sit side by side when there is room and stack otherwise. */
export function Panels({ count, tight, children }) {
  return <div className={`vt-panels is-${count}${tight ? ' is-tight' : ''}`}><div>{children}</div></div>;
}
/** Two drawings and their controls: first, controls, second. */
export function Split({ first, second, children }) {
  return <div className="vt-split"><div>{first}<div className="vt-split-controls">{children}</div>{second}</div></div>;
}
export function Panel({ title, note, children }) {
  return <div>{title && <p className="vt-panel-title">{title}</p>}{children}{note && <p className="vt-panel-note">{note}</p>}</div>;
}
/** A labelled drop-down. options: [[value, text], ...] */
export function Select({ name, value, onChange, options, half, inline, accent }) {
  const id = useId();
  return <label className={`vt-select${inline ? ' is-inline' : ''}`} htmlFor={id} style={half ? { flex: '1 1 40%' } : undefined}><span>{name}</span>
    <select id={id} value={value} style={accent ? { borderColor: accent, borderWidth: 2 } : undefined} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={String(key)} value={key}>{text}</option>)}
    </select></label>;
}

/* ------------------------------------------------------------ the saved digit model */

const url = '/learn-assets/vision-transformers-vit-deit-swin-dinov2/plain-vit.json';
let pending = null;
const loadModel = () => {
  pending ??= fetch(url).then(response => {
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) throw new Error('unavailable');
    return response.json();
  }).catch(error => { pending = null; throw error; });
  return pending;
};
const ModelContext = createContext(null);
/** Loads the saved weights once, when the first drawing that needs them comes near. */
export function ModelProvider({ children }) {
  const [asset, setAsset] = useState(null);
  const [failed, setFailed] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const request = () => { setFailed(false); loadModel().then(value => alive.current && setAsset(value)).catch(() => alive.current && setFailed(true)); };
  return <ModelContext.Provider value={{ asset, failed, request }}>{children}</ModelContext.Provider>;
}
export function WithModel({ children, height = '18rem' }) {
  const { asset, failed, request } = useContext(ModelContext);
  const ref = useRef(null);
  useEffect(() => {
    if (asset || !ref.current) return undefined;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); request(); } }, { rootMargin: '900px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset]);
  if (asset) return children(asset);
  return <div ref={ref} style={{ minHeight: height }}>{failed
    ? <p role="alert">The trained digit model did not load. <button type="button" onClick={request}>Try again</button></p>
    : <p role="status">Loading the trained digit model…</p>}</div>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if it still does not fit, every row becomes a labelled
 * card. Tables longer than `limit + 2` rows show the first `limit` rows and a show-all button. */
export function Table({ caption, headings, rows, limit = 12 }) {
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
  return <div ref={ref} className="vt-table-wrap">
    {mode === 'table'
      ? <table className="vt-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="vt-cards"><p className="vt-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="vt-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
