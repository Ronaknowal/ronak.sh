import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { MISSING, localLikelihood, trellis, trellisEdges } from '../../data/hmm-models.js';
import './hmm-labs.css';

/* Shared drawing, control and table primitives for the hidden Markov models lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size at every width and text size instead of shrinking with the SVG.
 * Colour meanings, used the same way in every view of the lesson:
 *   hidden state identity   Rainy blue, Sunny peach; A blue, B rose, C cyan
 *   filtered belief         cyan bar
 *   smoothed belief         violet bar
 *   backward message β      violet dashed arrow, pointing back in time
 *   chosen path / focus     amber outline
 *   pointwise modes         rose dashed
 *   forbidden transition    grey dotted hairline
 * Every colour also has a printed name, a shape or a line pattern. */

export const ink = {
  blue: '#83abe0',
  peach: '#e3a983',
  rose: '#d398b5',
  cyan: '#7cc4d0',
  violet: '#b0a0df',
  focus: '#e0b16c',
  truth: '#ece6da',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  edge: '#9aa0a6',
  axis: '#666b70',
  grid: '#33373b',
  track: '#16181b',
  node: '#0f1113',
  ground: '#050505',
};
export const weatherInk = [ink.blue, ink.peach];
export const constrainedInk = [ink.blue, ink.rose, ink.cyan];

/** Every printed number uses a typographic minus sign, matching the prose. */
const sign = text => String(text).replace('-', '−');
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  if (value !== 0 && Math.abs(value) < 1e-4) {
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
/** An exact zero is said in words, and a tiny value is never printed as 0. */
export const exactly = (value, digits = 6) => (value === 0 ? 'exactly 0' : round(value, digits));

export const observationLabel = (model, value) => (value === MISSING ? 'missing' : model.symbolNames[value]);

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
export const labelSize = (width, rem) => Math.max(13, Math.min(0.75 * rem, width / 24));
/** Approximate advance of a monospace label. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;
export const clampX = (x, w, width, anchor = 'middle') => {
  if (anchor === 'start') return Math.max(1, Math.min(width - w - 1, x));
  if (anchor === 'end') return Math.min(width - 1, Math.max(w + 1, x));
  return Math.min(width - w / 2 - 1, Math.max(w / 2 + 1, x));
};

/** A drawing at its measured width. `height(width, fs)` and `children({width,
 * height, fs})` lay out in CSS pixels; nothing is scaled. */
export function Canvas({ label, height, children, maxWidth = 680, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`hmm-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, weight, children }) {
  return <text className="hmm-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

/** A key in HTML beside a drawing: line pattern or mark, colour and name. */
export function Key({ items }) {
  return <p className="hmm-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.mark === 'line' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth={item.width || 2.4} strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="4.5" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="7" r="5" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'square' && <rect x="10" y="2" width="10" height="10" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'box' && <rect x="3" y="2" width="24" height="10" rx="2" fill={ink.node} stroke={item.colour} strokeWidth={item.width || 1.6} strokeDasharray={item.dash || undefined} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Tables longer than `limit + 2` rows show the first
 * `limit` rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12, rowClass = () => undefined }) {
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
  return <div ref={ref} className="hmm-table-wrap">
    {mode === 'table'
      ? <table className="hmm-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="hmm-cards"><p className="hmm-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="hmm-excerpt-note">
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
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9) setError(`Use at most ${decimals} decimal places.`);
    else { setError(''); onChange(Number(parsed.toFixed(decimals))); }
  };
  return <label className="hmm-field" htmlFor={id}>
    <span>{label}</span>
    <span className="hmm-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="hmm-field-error" role="alert">{error}</span>}
  </label>;
}

export function SelectField({ label, value, onChange, options }) {
  const id = useId();
  return <label className="hmm-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

/* ------------------------------------------------------------ the trellis */

/** Lay out a trellis for a measured width. Time runs across when every column
 * holds its widest node with room for the edges; otherwise time runs down the
 * page and the states sit side by side, so a narrow column never scrolls. */
function trellisLayout(W, fs, spec) {
  const { names, lines, cards, orientation } = spec;
  const N = names.length;
  const T = cards.length;
  const lineH = 1.25 * fs;
  const maxLines = Math.max(...lines.flat().map(entry => entry.length));
  const nodeTextW = Math.max(...lines.flat(2).map(text => textWidth(text, fs)));
  const nodeW = nodeTextW + 0.9 * fs;
  const nodeH = maxLines * lineH + 0.55 * fs;
  const cardW = Math.max(...cards.map(text => textWidth(text, fs))) + 0.8 * fs;
  const cardH = 1.6 * fs;
  const nameW = Math.max(...names.map(name => textWidth(name, fs)));
  const across = { gutter: nameW + 0.7 * fs };
  across.colW = (W - across.gutter) / T;
  const acrossFits = across.colW >= Math.max(nodeW, cardW) + 1.8 * fs;
  if (orientation !== 'vertical' && (orientation === 'horizontal' || acrossFits)) {
    const top = 0.5 * fs;
    const rowGap = 1.3 * fs;
    const cy = state => top + nodeH / 2 + state * (nodeH + rowGap);
    const busY = cy(N - 1) + nodeH / 2 + 0.75 * fs;
    const cardY = busY + 0.85 * fs;
    const timeY = cardY + cardH + 1.25 * fs;
    return {
      orientation: 'horizontal', nodeW, nodeH, cardW, cardH, lineH,
      node: (time, state) => ({ x: across.gutter + across.colW * (time + 0.5), y: cy(state) }),
      nameAt: state => ({ x: 2, y: cy(state) + 0.35 * fs, anchor: 'start' }),
      card: time => ({ x: across.gutter + across.colW * (time + 0.5) - cardW / 2, y: cardY }),
      timeAt: time => ({ x: across.gutter + across.colW * (time + 0.5), y: timeY, anchor: 'middle' }),
      emission: time => {
        const x = across.gutter + across.colW * (time + 0.5);
        const half = Math.min(nodeW, across.colW - 1.4 * fs) / 2;
        return [[x - half, busY, x + half, busY], [x, busY, x, cardY]];
      },
      height: timeY + 0.5 * fs,
    };
  }
  const gutter = Math.max(cardW, textWidth('t = 00', fs)) + 0.9 * fs;
  const colW = (W - gutter) / N;
  const headerH = 1.6 * fs;
  const rowH = Math.max(nodeH, cardH + 1.3 * fs);
  const rowGap = 1.6 * fs;
  const ry = time => headerH + rowH / 2 + time * (rowH + rowGap);
  return {
    orientation: 'vertical', nodeW: Math.min(nodeW, colW - 0.6 * fs), nodeH, cardW, cardH, lineH,
    node: (time, state) => ({ x: gutter + colW * (state + 0.5), y: ry(time) }),
    nameAt: state => ({ x: gutter + colW * (state + 0.5), y: fs, anchor: 'middle' }),
    card: time => ({ x: 2, y: ry(time) + rowH / 2 - cardH }),
    timeAt: time => ({ x: 2, y: ry(time) + rowH / 2 - cardH - 0.35 * fs, anchor: 'start' }),
    emission: time => {
      const y = ry(time) + rowH / 2 - cardH / 2;
      return [[2 + cardW, y, gutter - 0.2 * fs, y]];
    },
    band: time => ({ x: gutter - 0.2 * fs, y: ry(time) - nodeH / 2 - 0.25 * fs, w: W - gutter + 0.2 * fs - 1, h: nodeH + 0.5 * fs }),
    height: ry(T - 1) + rowH / 2 + 0.4 * fs,
  };
}

/** The trellis: one node per state and time, incoming edges whose width encodes
 * the share of the destination's incoming total they carry, and the report
 * observed at each time beneath (or beside) its column.
 *
 * `cellLines(column, cell)` returns the text lines printed inside a node.
 * `path` outlines a decoded path in amber; `altPath` marks a second decision in
 * rose dashes; `edgeKind="backward"` draws every edge as a violet message
 * travelling back in time. */
export function Trellis({
  model, observations, mode = 'sum', path = null, altPath = null, focusTime = null, focusColumn = null, showForbidden = false,
  colours = weatherInk, cellLines, cardText, highlightCard = null, edgeKind = 'share', label, orientation, maxWidth = 680,
}) {
  const marker = useId().replace(/:/g, '');
  const built = trellis(model, observations, mode);
  const edgeRows = trellisEdges(model, observations, mode);
  const lines = built.columns.map(column => column.cells.map(cell => (cellLines ? cellLines(column, cell) : [round(cell.value, 8)])));
  const cards = observations.map((value, time) => (cardText ? cardText(time) : observationLabel(model, value)));
  const spec = { names: model.stateNames, lines, cards, orientation };
  const onPath = (time, state) => (Boolean(path) && path[time] === state) || focusColumn === time;
  const onAlt = (time, state) => Boolean(altPath) && altPath[time] === state;
  return <Canvas label={label} maxWidth={maxWidth} height={(W, fs) => trellisLayout(W, fs, spec).height}>{({ width: W, fs }) => {
    const L = trellisLayout(W, fs, spec);
    const ends = (edge, from, to) => {
      if (L.orientation === 'horizontal') return [from.x + L.nodeW / 2, from.y, to.x - L.nodeW / 2, to.y];
      return [from.x, from.y + L.nodeH / 2, to.x, to.y - L.nodeH / 2];
    };
    return <>
      <defs>
        <marker id={`${marker}-back`} viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={ink.violet} />
        </marker>
      </defs>
      {L.band && observations.map((unused, time) => {
        const band = L.band(time);
        return <rect key={`band${time}`} x={band.x} y={band.y} width={band.w} height={band.h} fill="#0b0c0e" />;
      })}
      {model.stateNames.map((name, state) => {
        const at = L.nameAt(state);
        return <Label key={name} x={at.x} y={at.y} anchor={at.anchor} fill={colours[state]} weight="600">{name}</Label>;
      })}
      {edgeRows.map(row => row.edges.map(edge => {
        const [x1, y1, x2, y2] = ends(edge, L.node(edge.time - 1, edge.from), L.node(edge.time, edge.to));
        const key = `${edge.time}-${edge.from}-${edge.to}`;
        const dimmed = focusTime !== null && focusTime !== edge.time;
        if (edge.forbidden) {
          return showForbidden
            ? <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5d6166" strokeWidth="1" strokeDasharray="1.5 4" data-edge="forbidden" />
            : null;
        }
        if (edgeKind === 'backward') {
          return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.violet} strokeWidth="2"
            strokeDasharray="6 4" markerStart={`url(#${marker}-back)`} opacity={dimmed ? 0.55 : 1} data-edge="backward" />;
        }
        if (edge.carriesNothing) {
          return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.muted} strokeWidth="0.8" strokeDasharray="5 4" data-edge="empty" />;
        }
        if (mode === 'max') {
          return edge.chosen
            ? <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.focus} strokeWidth={edge.width} opacity={dimmed ? 0.4 : 1} data-edge="chosen" />
            : <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.muted} strokeWidth="1.1" strokeDasharray="2 4" opacity={dimmed ? 0.4 : 1} data-edge="rejected" />;
        }
        return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.edge} strokeWidth={edge.width} opacity={dimmed ? 0.4 : 1} data-edge="carrying" />;
      }))}
      {altPath && altPath.slice(1).map((state, index) => {
        const [x1, y1, x2, y2] = ends(null, L.node(index, altPath[index]), L.node(index + 1, state));
        const shift = L.orientation === 'horizontal' ? [0, 0.22 * fs] : [0.22 * fs, 0];
        return <line key={`alt${index}`} x1={x1 + shift[0]} y1={y1 + shift[1]} x2={x2 + shift[0]} y2={y2 + shift[1]}
          stroke={ink.rose} strokeWidth="2" strokeDasharray="7 4" data-edge="alternative" />;
      })}
      {observations.map((value, time) => {
        const card = L.card(time);
        const at = L.timeAt(time);
        return <g key={`card${time}`}>
          {L.emission(time).map(([x1, y1, x2, y2], index) => <line key={index} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={ink.muted} strokeWidth="1.1" strokeDasharray="3 3" />)}
          <rect x={card.x} y={card.y} width={L.cardW} height={L.cardH} rx="3" fill={ink.ground}
            stroke={highlightCard === time ? ink.focus : ink.neutral} strokeWidth={highlightCard === time ? 2 : 1}
            strokeDasharray={value === MISSING ? '4 3' : undefined} />
          <Label x={card.x + L.cardW / 2} y={card.y + L.cardH / 2 + 0.35 * fs} anchor="middle" fill={ink.truth}>{cards[time]}</Label>
          <Label x={at.x} y={at.y} anchor={at.anchor} fill={ink.muted}>t = {time}</Label>
        </g>;
      })}
      {built.columns.map(column => column.cells.map(cell => {
        const centre = L.node(column.time, cell.state);
        const x = centre.x - L.nodeW / 2;
        const y = centre.y - L.nodeH / 2;
        const text = lines[column.time][cell.state];
        const first = centre.y - (text.length - 1) * L.lineH / 2 + 0.35 * fs;
        return <g key={`${column.time}-${cell.state}`}>
          {onAlt(column.time, cell.state) && <rect x={x - 6} y={y - 6} width={L.nodeW + 12} height={L.nodeH + 12} rx="6"
            fill="none" stroke={ink.rose} strokeWidth="1.8" strokeDasharray="5 3" />}
          {onPath(column.time, cell.state) && <rect x={x - 3} y={y - 3} width={L.nodeW + 6} height={L.nodeH + 6} rx="5"
            fill="none" stroke={ink.focus} strokeWidth="2.4" />}
          <rect x={x} y={y} width={L.nodeW} height={L.nodeH} rx="4" fill={ink.node} stroke={colours[cell.state]} strokeWidth="1.4" />
          {text.map((entry, index) => <Label key={index} x={centre.x} y={first + index * L.lineH} anchor="middle" fill={ink.truth}>{entry}</Label>)}
        </g>;
      }))}
    </>;
  }}</Canvas>;
}

/** The arithmetic of one trellis step, in reflowing HTML beneath the drawing. */
export function TrellisStep({ model, observations, mode, time }) {
  if (time < 1 || time >= observations.length) return null;
  const built = trellis(model, observations, mode);
  const row = trellisEdges(model, observations, mode)[time - 1];
  const local = localLikelihood(model, observations[time]);
  return <div className="hmm-step">
    <p>
      Step t = {time}, report <b>{observationLabel(model, observations[time])}</b>. Each destination{' '}
      {mode === 'sum' ? 'adds' : 'keeps the largest of'} its incoming contributions, then multiplies by its own
      emission probability for that report.
    </p>
    <ul>
      {built.columns[time].cells.map(cell => {
        const incoming = row.edges.filter(edge => edge.to === cell.state);
        const chosen = incoming.find(edge => edge.chosen);
        const contributions = incoming.map(edge => (
          `${model.stateNames[edge.from]} ${round(edge.previousValue, 6)} × ${round(edge.transition, 6)} = ${round(edge.carried, 6)}`
        )).join('; ');
        const combined = mode === 'sum'
          ? `Their sum is ${round(cell.aggregate, 6)}`
          : `The largest is ${round(cell.aggregate, 6)}, from ${model.stateNames[chosen.from]}`;
        return <li key={cell.state}>
          <b>{model.stateNames[cell.state]}:</b> {contributions}. {combined} × emission{' '}
          {round(local[cell.state], 6)} = <b>{round(cell.value, 6)}</b>.
        </li>;
      })}
    </ul>
  </div>;
}

/** The exact trellis as a table, which works at every sequence length. */
export function TrellisTable({ model, observations, mode, caption }) {
  const built = trellis(model, observations, mode);
  const valueHeadings = model.stateNames.map(name => `${mode === 'sum' ? 'forward' : 'best prefix'}, ${name}`);
  const trailingHeadings = mode === 'max' ? model.stateNames.map(name => `${name} predecessor`) : ['column total'];
  return <Table caption={caption}
    headings={['time and report', ...valueHeadings, ...trailingHeadings]}
    rows={built.columns.map(column => [
      `${column.time} ${observationLabel(model, column.observation)}`,
      ...column.cells.map(cell => fixed(cell.value, 8)),
      ...(mode === 'max'
        ? column.cells.map(cell => (cell.chosen === null ? '—' : model.stateNames[cell.chosen]))
        : [fixed(built.columnTotals[column.time], 8)]),
    ])} />;
}

/* ------------------------------------------------------------ horizontal bars */

/** Lay out labelled horizontal bars. A label sits in a gutter beside its bar when
 * the track keeps at least five label-widths of length, and above it otherwise. */
function barsLayout(W, fs, rows) {
  const bars = rows.filter(row => !row.heading);
  const gutter = Math.max(...bars.map(row => textWidth(row.label, fs))) + 0.7 * fs;
  const valueW = Math.max(...bars.map(row => textWidth(row.text, fs))) + 0.7 * fs;
  const inline = W - gutter - valueW >= 6 * fs;
  const trackX = inline ? gutter : 2;
  const trackW = W - trackX - valueW;
  const barH = 0.95 * fs;
  let y = 0.4 * fs;
  const placed = rows.map(row => {
    if (row.heading) {
      const at = { ...row, y: y + fs };
      y += 1.7 * fs;
      return at;
    }
    const at = { ...row, labelY: y + (inline ? 0.85 * fs : fs), barY: inline ? y + 0.15 * fs : y + 1.5 * fs };
    y += inline ? 1.6 * fs : 2.85 * fs;
    return at;
  });
  return { inline, trackX, trackW, valueX: trackX + trackW + 0.5 * fs, barH, placed, height: y + 0.4 * fs };
}

/** Horizontal bars on one declared scale. Each row is `{ label, value, text,
 * colour, baseline? }`; a `{ heading }` row prints a group heading. */
export function Bars({ rows, axisMax, label, maxWidth = 680 }) {
  return <Canvas label={label} maxWidth={maxWidth} height={(W, fs) => barsLayout(W, fs, rows).height}>{({ width: W, fs }) => {
    const L = barsLayout(W, fs, rows);
    const length = value => L.trackW * Math.max(0, Math.min(1, value / axisMax));
    return L.placed.map((row, index) => (row.heading
      ? <Label key={index} x={2} y={row.y} fill={ink.truth} weight="600">{row.heading}</Label>
      : <g key={index}>
        <Label x={L.inline ? 2 : L.trackX} y={row.labelY} fill={row.labelColour || ink.neutral}>{row.label}</Label>
        <rect x={L.trackX} y={row.barY} width={L.trackW} height={L.barH} fill={ink.track} />
        <rect x={L.trackX} y={row.barY} width={length(row.value)} height={L.barH} fill={row.colour} />
        {row.baseline !== undefined && row.baseline !== null && <line x1={L.trackX + length(row.baseline)} x2={L.trackX + length(row.baseline)}
          y1={row.barY - 0.12 * fs} y2={row.barY + L.barH + 0.12 * fs} stroke={ink.truth} strokeWidth="2" data-mark="baseline" />}
        <Label x={L.valueX} y={row.barY + 0.75 * fs} fill={ink.truth}>{row.text}</Label>
      </g>));
  }}</Canvas>;
}
