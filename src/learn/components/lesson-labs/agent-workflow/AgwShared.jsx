import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './agw-reader.css';

/* Shared drawing, control and table primitives for the Agent & Workflow Frameworks lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour roles, used the same way in every drawing and lab of the lesson:
 *   workflow state and the checkpoint store            cyan
 *   the path a run takes; the current step             amber
 *   the effect store: counter and receipts             violet
 *   failures, crashes, rejection, duplicated effects    rose, dashed
 *   transitions not taken, steps not run                grey
 * Every colour also has a printed label. */

export const ink = {
  state: '#7cc4d0',
  stateFill: '#0f2226',
  path: '#e0b16c',
  pathFill: '#261d0f',
  effect: '#b0a0df',
  effectFill: '#1c1830',
  fail: '#e58a9b',
  failFill: '#2c1419',
  idle: '#6a6f75',
  idleFill: '#151515',
  text: '#d6d6d6',
  muted: '#9a9ea3',
  axis: '#8a8f94',
};

/* ------------------------------------------------------------ geometry */

export function useGeometry() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, ref.current.clientWidth);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, []);
  return { ref, ...size };
}

/** Advance of a monospace label (generous, so boxes never undershoot). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns `{ need, height }`,
 * where `need` is the width the drawing requires at label size `fs`. The label size
 * starts at `cap` times the reader's text size (never below 13 px) and shrinks,
 * not below 13 px, until the drawing fits the column. */
export function Canvas({ label, layout, children, cap = 2 / 3 }) {
  const { ref, width, rem } = useGeometry();
  let fs = Math.max(13, Math.min(cap * rem, 22));
  let L = layout(width, fs);
  // Widths are nearly proportional to fs (a few fixed pixels are not), so shrink in a few passes.
  for (let pass = 0; pass < 6 && L.need > width && fs > 13; pass += 1) {
    fs = Math.max(13, fs * (width / L.need) - 0.05);
    L = layout(width, fs);
  }
  const h = Math.max(1, Math.ceil(L.height));
  const w = Math.max(1, Math.ceil(Math.min(width, Math.max(L.need, L.width || 0))));
  return <div ref={ref} className="agw-canvas">
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px`, maxWidth: `${w}px` }}>
      {children({ width: w, height: h, fs, L })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.text, children, weight }) {
  return <text className="agw-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

/** Arrowhead markers, one per colour role. */
export function Markers({ id }) {
  const head = (name, colour) => <marker key={name} id={`${id}-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 Z" fill={colour} />
  </marker>;
  return <defs>{[head('idle', ink.idle), head('path', ink.path), head('fail', ink.fail), head('axis', ink.axis)]}</defs>;
}

/** A box with lines of text, the first line as its name. `tone` picks the colour role. */
export const tones = {
  path: { stroke: ink.path, fill: ink.pathFill, text: ink.text, title: '#f6e3bd' },
  state: { stroke: ink.state, fill: ink.stateFill, text: ink.text, title: '#bfe7ee' },
  effect: { stroke: ink.effect, fill: ink.effectFill, text: ink.text, title: '#ddd3fa' },
  fail: { stroke: ink.fail, fill: ink.failFill, text: ink.text, title: '#f4c3cc', dash: '6 4' },
  idle: { stroke: ink.idle, fill: ink.idleFill, text: ink.muted, title: ink.muted, dash: '4 4' },
  plain: { stroke: ink.axis, fill: ink.idleFill, text: ink.text, title: ink.text },
};

/** Height of a box holding `lines` lines of text. */
export const boxHeight = (lines, fs) => lines * 1.35 * fs + 0.75 * fs;

export function Box({ x, y, w, h: height, lines, fs, tone = 'plain', end = false, align = 'start', icon, strokeWidth = 1.6 }) {
  const t = tones[tone];
  const h = height ?? boxHeight(lines.length, fs);
  const pad = 0.6 * fs;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={end ? 0.6 * fs : 2} fill={t.fill} stroke={t.stroke} strokeWidth={strokeWidth} strokeDasharray={t.dash} />
    {end && <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={0.5 * fs} fill="none" stroke={t.stroke} strokeWidth="1" strokeDasharray={t.dash} />}
    {lines.map((line, index) => {
      const lineIcon = icon && icon.line === index;
      const tx = align === 'middle' ? x + w / 2 : x + pad + (lineIcon ? 0.9 * fs : 0);
      return <g key={index}>
        {lineIcon && <g>
          <rect x={x + pad} y={y + 0.375 * fs + index * 1.35 * fs + 0.25 * fs} width={0.22 * fs} height={0.8 * fs} fill={t.title} />
          <rect x={x + pad + 0.42 * fs} y={y + 0.375 * fs + index * 1.35 * fs + 0.25 * fs} width={0.22 * fs} height={0.8 * fs} fill={t.title} />
        </g>}
        <Label x={tx} y={y + 0.375 * fs + index * 1.35 * fs + 1.0 * fs} anchor={align} fill={index === 0 ? t.title : t.text} weight={index === 0 ? 600 : undefined}>{line}</Label>
      </g>;
    })}
  </g>;
}

/** Width of a box that holds these lines (with room for a pause icon on one line). */
export const boxWidth = (lines, fs, iconLine) => Math.max(...lines.map((line, index) => textWidth(line, fs) + (index === iconLine ? 0.9 * fs : 0))) + 1.2 * fs;

/* ------------------------------------------------------------ controls */

/** A small group of buttons for a few named choices. */
export function Choice({ label, value, onChange, options }) {
  const id = useId();
  return <div className="agw-field" role="group" aria-labelledby={id}>
    <span id={id}>{label}</span>
    <span className="agw-choice-buttons">{options.map(([key, text]) => <button key={String(key)} type="button"
      aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}</span>
  </div>;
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
  return <div ref={ref} className="agw-table-wrap">
    {mode === 'table'
      ? <table className="agw-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="agw-cards"><p className="agw-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="agw-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}
