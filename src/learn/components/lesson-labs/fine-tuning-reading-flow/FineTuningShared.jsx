import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './fine-tuning-reader.css';

/* Shared drawing and table primitives for the fine-tuning lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles, used the same way in every view of the lesson:
 *   tokens and fixed values          light neutral
 *   supervised target                amber
 *   ignored label (−100)             grey, hatched
 *   attention / visible context      cyan
 *   frozen base weight               grey outline
 *   adapter factor A                 blue
 *   adapter factor B                 peach
 *   gradient                         violet
 *   attention across examples        rose
 * Every colour also has a printed label. */

export const ink = {
  data: '#ece6da',
  target: '#e0b16c',
  ignored: '#7d8186',
  context: '#7cc4d0',
  frozen: '#b0b4b8',
  a: '#83abe0',
  b: '#e3a983',
  gradient: '#b0a0df',
  leak: '#d398b5',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  box: '#5a5f65',
  fill: '#16181b',
  ground: '#050505',
};

/** Printed numbers use a typographic minus sign; tiny values use scientific notation. */
const sign = text => text.replace('-', '−');
export const round = (value, digits = 4) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 1e-12) return '0';
  if (Number.isInteger(value)) return sign(String(value));
  if (Math.abs(value) < 1e-3) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const superscript = [...exponent.replace('+', '')].map(character => marks[character] ?? character).join('');
    return `${sign(mantissa)} × 10${superscript}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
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
export const labelSize = (width, rem, divisor = 24) => Math.max(13, Math.min(0.75 * rem, width / divisor));
/** Advance of a monospace label (a little generous, so boxes never clip text). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns the drawing's
 * geometry including `height`; `children(geometry)` draws it in CSS pixels. */
export function Canvas({ label, layout, children, maxWidth = Infinity, divisor = 24, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const h = Math.max(1, Math.ceil(geometry.height));
  return <div ref={ref} className={`ft-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ ...geometry, width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size, decoration }) {
  return <text className="ft-label" x={x} y={y} textAnchor={anchor} textDecoration={decoration}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A straight arrow from (x1, y1) to (x2, y2) with a filled head. */
export function Arrow({ x1, y1, x2, y2, colour = ink.neutral, dash, width = 1.6, head = 7 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const back = (dx, dy) => [x2 - head * Math.cos(angle) + dx, y2 - head * Math.sin(angle) + dy];
  const spread = head * 0.55;
  const [ax, ay] = back(-spread * Math.sin(angle), spread * Math.cos(angle));
  const [bx, by] = back(spread * Math.sin(angle), -spread * Math.cos(angle));
  const lx = x2 - (head - 1) * Math.cos(angle);
  const ly = y2 - (head - 1) * Math.sin(angle);
  return <g>
    <line x1={x1} y1={y1} x2={lx} y2={ly} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <path d={`M${x2},${y2} L${ax},${ay} L${bx},${by} Z`} fill={colour} />
  </g>;
}

/** A rectangle with one or more centred text lines. */
export function Box({ x, y, w, h, lines, fs, stroke = ink.box, fill = ink.fill, colour = ink.neutral, dash, strokeWidth = 1.4, weight, align = 'middle' }) {
  const lineH = 1.3 * fs;
  const first = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.35 * fs;
  const tx = align === 'start' ? x + 0.6 * fs : x + w / 2;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, index) => <Label key={index} x={tx} y={first + index * lineH} anchor={align}
      fill={Array.isArray(line) ? line[1] : colour} weight={weight}>{Array.isArray(line) ? line[0] : line}</Label>)}
  </g>;
}
/** Width and height a Box needs for its lines. */
export const boxSize = (lines, fs, padX = 0.7, padY = 0.45) => ({
  w: Math.max(...lines.map(line => textWidth(Array.isArray(line) ? line[0] : line, fs))) + 2 * padX * fs,
  h: lines.length * 1.3 * fs + 2 * padY * fs,
});

/** A row or column of numbered cells (a vector or a matrix) with its top-left corner at (x, y). */
export function Cells({ x, y, rows, cell, h, fs, colour = ink.data, stroke = ink.box, fill = ink.fill, dash }) {
  return <g>{rows.map((row, r) => row.map((value, c) => <g key={`${r}-${c}`}>
    <rect x={x + c * cell} y={y + r * h} width={cell} height={h} fill={fill} stroke={stroke} strokeWidth="1.3" strokeDasharray={dash} />
    <Label x={x + c * cell + cell / 2} y={y + r * h + h / 2 + 0.35 * fs} anchor="middle" fill={colour}>{value}</Label>
  </g>))}</g>;
}

/* ------------------------------------------------------------ figures */

/** A drawing in the reading flow: no frame, no fill, no heading. */
export function Figure({ children, caption, id }) {
  return <figure className="ft-figure" data-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Tables longer than `limit + 2` rows show the first
 * `limit` rows, a row count and a show-all button. */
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
  return <div ref={ref} className="ft-table-wrap">
    {mode === 'table'
      ? <table className="ft-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="ft-cards"><p className="ft-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="ft-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}

/* ------------------------------------------------------------ controls */

/** A slider with a typed twin. Only valid values reach the drawing; an invalid
 * draft stays visible with its reason and the last valid drawing remains. */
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
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9) setError(decimals === 0 ? 'Use a whole number.' : `Use at most ${decimals} decimal places.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  return <label className="ft-field" htmlFor={id}>
    <span>{label}</span>
    <span className="ft-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="ft-field-error" role="alert">{error}</span>}
  </label>;
}

/** Two or more mutually exclusive choices shown as buttons, so no option text is clipped. */
export function ButtonChoice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="ft-field ft-choice" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="ft-choice-buttons">{options.map(([optionValue, text]) => <button key={optionValue} type="button"
      aria-pressed={value === optionValue} onClick={() => onChange(optionValue)}>{text}</button>)}</span>
  </div>;
}

/** A coloured key in HTML beside a drawing: line pattern or mark, then name. */
export function Key({ items }) {
  return <p className="ft-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.mark === 'line' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'box' && <rect x="3" y="1.5" width="24" height="11" fill="#16181b" stroke={item.colour} strokeWidth="2" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'hatch' && <g><rect x="3" y="1.5" width="24" height="11" fill="#16181b" stroke={item.colour} strokeWidth="1.5" />
        {[6, 12, 18, 24].map(offset => <line key={offset} x1={offset - 3} y1="12" x2={offset + 3} y2="2" stroke={item.colour} strokeWidth="1.2" />)}</g>}
    </svg>{item.name}</span>)}</p>;
}
