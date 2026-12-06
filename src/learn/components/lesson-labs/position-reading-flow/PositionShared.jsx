import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './position-reader.css';

/* Drawing and table primitives for the positional-encoding lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (never below 13 px) and nothing scrolls sideways. Colour roles:
 *   inputs                cyan
 *   learned parameters    amber
 *   computed values       violet
 *   position signal       the marked entry point (amber outline when learned, violet when computed)
 *   gradients             orange
 * In number grids a warm fill is positive and a blue fill is negative.
 * Every colour also has a printed label. */

export const ink = {
  input: '#7dd5e9',
  param: '#e4b752',
  computed: '#c7a5ee',
  frozen: '#a59c8c',
  frozenFill: '#2a2824',
  backward: '#eba36f',
  blue: '#83b4e8',
  text: '#e6e1d6',
  neutral: '#cfc9bd',
  muted: '#a9a397',
  axis: '#6e675c',
  box: '#7a7368',
  fill: '#141311',
  ground: '#0a0a0a',
};

const sign = text => text.replace(/-/g, '−');
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const round = (value, digits = 4) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 10 ** -(digits + 1)) return '0';
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : sign(text);
};
/** Fixed decimals with a typographic minus (for tables of saved values). */
export const fixed = (value, digits = 6) => sign(value.toFixed(digits));
export const vec = (values, digits = 4) => `(${values.map(value => round(value, digits)).join(', ')})`;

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

/** Label size in CSS pixels: never below 13 px, at most three quarters of the reader's text size. */
export const labelSize = (width, rem, divisor = 24) => Math.max(13, Math.min(0.75 * rem, width / divisor));
/** Advance of a monospace label (slightly generous so boxes never clip their text). */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns geometry including `height`. */
export function Canvas({ label, layout, children, maxWidth = Infinity, divisor = 24, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const h = Math.max(1, Math.ceil(geometry.height));
  return <div ref={ref} className={`pe-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ ...geometry, width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="pe-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** A straight arrow from (x1, y1) to (x2, y2) with a filled head. */
export function Arrow({ x1, y1, x2, y2, colour = ink.muted, dash, width = 1.6, head = 7 }) {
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

/** A cut mark (×) drawn as two strokes, centred on (x, y). */
export function Cut({ x, y, size = 6, colour = ink.text }) {
  return <g><line x1={x - size} y1={y - size} x2={x + size} y2={y + size} stroke={colour} strokeWidth="2.4" />
    <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} stroke={colour} strokeWidth="2.4" /></g>;
}

/** A rectangle with centred (or left-aligned) text lines. A line may be [text, colour]. */
export function Box({ x, y, w, h, lines = [], fs, stroke = ink.box, fill = ink.fill, colour = ink.neutral, dash, strokeWidth = 1.5, weight, align = 'middle' }) {
  const lineH = 1.3 * fs;
  const first = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.35 * fs;
  const tx = align === 'start' ? x + 0.55 * fs : x + w / 2;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
    {lines.map((line, index) => <Label key={index} x={tx} y={first + index * lineH} anchor={align}
      fill={Array.isArray(line) ? line[1] : colour} weight={index === 0 ? weight : undefined}>{Array.isArray(line) ? line[0] : line}</Label>)}
  </g>;
}
/** Width and height a Box needs for its lines. */
export const boxSize = (lines, fs, padX = 0.55, padY = 0.4) => ({
  w: Math.max(...lines.map(line => textWidth(Array.isArray(line) ? line[0] : line, fs))) + 2 * padX * fs,
  h: lines.length * 1.3 * fs + 2 * padY * fs,
});

/** A drawing in the reading flow: no frame, no fill, no heading. */
export function Figure({ children, caption, id, label }) {
  return <figure className="pe-figure" data-figure={id} aria-label={label}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** A coloured key in HTML beside a drawing. */
export function Key({ items }) {
  return <p className="pe-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.mark === 'line' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'box' && <rect x="3" y="1.5" width="24" height="11" fill={item.fill || '#141311'} stroke={item.colour} strokeWidth="2" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.fill || item.colour} stroke={item.colour} strokeWidth="2" />}
    </svg>{item.name}</span>)}</p>;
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
  return <div ref={ref} className="pe-table-wrap">
    {mode === 'table'
      ? <table className="pe-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="pe-cards"><p className="pe-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="pe-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
  </div>;
}


/* ------------------------------------------------------------ text */

/** Break a label into lines that fit `limit` pixels. */
export function wrapText(text, limit, px) {
  const lines = [];
  for (const word of String(text).split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && textWidth(`${lines[last]} ${word}`, px) <= limit) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

export function Lines({ x, y, lines, fs, fill, anchor, weight }) {
  return lines.map((line, index) => <Label key={index} x={x} y={y + index * 1.3 * fs} anchor={anchor} fill={fill} weight={weight}>{line}</Label>);
}

/* ------------------------------------------------------------ number grids joined by arrows */

const roleInk = { input: ink.input, param: ink.param, computed: ink.computed, backward: ink.backward, neutral: ink.box };
const cellText = (value, digits) => (typeof value === 'number' ? round(value, digits) : String(value));
export const tint = value => (typeof value !== 'number' || Math.abs(value) < 1e-9 ? ink.fill : value > 0 ? '#3a2f17' : '#17293a');

export function measureGrid(block, width, fs) {
  const { values, rows, cols, digits = 3, title = '' } = block;
  const texts = values.map(row => row.map(value => cellText(value, digits)));
  const count = texts[0].length;
  const natural = Array.from({ length: count }, (_, c) => Math.max(...texts.map(row => textWidth(row[c], fs)), cols ? textWidth(cols[c], fs) : 0));
  const rowLabel = rows ? Math.max(...rows.map(text => textWidth(text, fs))) + 0.4 * fs : 0;
  const free = width - rowLabel - natural.reduce((a, b) => a + b, 0);
  const pad = Math.max(0.1 * fs, Math.min(1.1 * fs, free / count));
  const widths = natural.map(value => value + pad);
  const gridW = rowLabel + widths.reduce((a, b) => a + b, 0);
  const lines = title ? wrapText(title, Math.max(gridW, Math.min(width, 19 * fs)), fs) : [];
  const cellH = 1.85 * fs, colH = cols ? 1.5 * fs : 0;
  return { ...block, texts, widths, rowLabel, gridW, lines, cellH, colH,
    titleH: lines.length ? lines.length * 1.3 * fs + 0.5 * fs : 0,
    gridH: colH + texts.length * cellH,
    w: Math.max(gridW, ...lines.map(line => textWidth(line, fs)), 0) };
}

export function GridMarks({ x, y, block, fs }) {
  const { texts, values, widths, rowLabel, cellH, colH, rows, cols, role = 'computed', mark, plain } = block;
  const stroke = roleInk[role];
  const left = widths.map((_, c) => x + rowLabel + widths.slice(0, c).reduce((a, b) => a + b, 0));
  return <g>
    {cols && cols.map((text, c) => <Label key={c} x={left[c] + widths[c] / 2} y={y + fs} anchor="middle" fill={ink.muted}>{text}</Label>)}
    {texts.map((row, r) => <g key={r}>
      {rows && <Label x={x} y={y + colH + (r + 0.5) * cellH + 0.35 * fs} fill={ink.muted}>{rows[r]}</Label>}
      {row.map((text, c) => {
        const off = text === '×' || text === '';
        return <g key={c}>
          <rect x={left[c]} y={y + colH + r * cellH} width={widths[c]} height={cellH} stroke={stroke} strokeWidth="1.2"
            fill={plain ? ink.fill : tint(values[r][c])} strokeDasharray={off ? '3 3' : undefined} />
          <Label x={left[c] + widths[c] / 2} y={y + colH + (r + 0.5) * cellH + 0.35 * fs} anchor="middle" fill={off ? ink.muted : ink.text}>{text}</Label>
        </g>;
      })}
    </g>)}
    {(mark || []).map(([r, c]) => <rect key={`${r}-${c}`} x={left[c] + 1} y={y + colH + r * cellH + 1} width={widths[c] - 2} height={cellH - 2} fill="none" stroke="#fff" strokeWidth="2.6" />)}
  </g>;
}

/** Groups of number grids. A group sits in one row when it fits and stacks otherwise; the
 * `link` of a grid is the operation that produces it, written on the arrow that leads to it;
 * `join` writes a plain sign (+, ×, =) there instead, and `link: null` leaves a gap. */
export function Chain({ label, groups }) {
  const layout = (width, fs) => {
    const marks = [];
    let y = 0, first = true;
    for (const group of groups) {
      const blocks = group.map(block => measureGrid(block, width, fs));
      const gap = block => (block.link === null ? 2 * fs : block.join ? 2.6 * fs : Math.max(2.8 * fs, textWidth(block.link || '', fs) + 1.4 * fs));
      const total = blocks.reduce((sum, block, i) => sum + block.w + (i ? gap(block) : 0), 0);
      const down = block => {
        if (block.link === null) { y += 1.2 * fs; return; }
        if (block.join) { marks.push({ type: 'join', x: 1.2 * fs, y: y + 1.5 * fs, text: block.join }); y += 2.1 * fs; return; }
        const lines = block.link ? wrapText(block.link, width - 3 * fs, fs) : [];
        const h = Math.max(2.1 * fs, lines.length * 1.3 * fs + 0.6 * fs);
        marks.push({ type: 'down', y: y + 0.5 * fs, h, lines });
        y += h + 1.1 * fs;
      };
      if (total <= width) {
        if (!first) down(blocks[0]);
        const titleH = Math.max(...blocks.map(block => block.titleH));
        const gridH = Math.max(...blocks.map(block => block.gridH));
        let x = 0;
        blocks.forEach((block, i) => {
          if (i) {
            const start = x;
            x += gap(block);
            if (block.join) marks.push({ type: 'join', x: (start + x) / 2, y: y + titleH + gridH / 2 + 0.35 * fs, text: block.join });
            else if (block.link !== null) marks.push({ type: 'right', x1: blocks[i - 1].right + 0.4 * fs, x2: x - 0.4 * fs, mid: (start + x) / 2, y: y + titleH + gridH / 2, text: block.link });
          }
          marks.push({ type: 'grid', x, y: y + titleH + (gridH - block.gridH) / 2, titleY: y + titleH - block.titleH, block });
          block.right = x + block.gridW;
          x += block.w;
        });
        y += titleH + gridH;
      } else {
        blocks.forEach((block, i) => {
          if (i || !first) down(block);
          marks.push({ type: 'grid', x: 0, y: y + block.titleH, titleY: y, block });
          y += block.titleH + block.gridH;
        });
      }
      first = false;
    }
    return { marks, height: y + 0.5 * fs };
  };
  return <Canvas label={label} layout={layout}>{({ marks, fs }) => marks.map((mark, i) => {
    if (mark.type === 'join') return <Label key={i} x={mark.x} y={mark.y} anchor="middle" fill={ink.text} weight={700}>{mark.text}</Label>;
    if (mark.type === 'down') return <g key={i}><Arrow x1={1.2 * fs} y1={mark.y} x2={1.2 * fs} y2={mark.y + mark.h} />
      <Lines x={2.4 * fs} y={mark.y + mark.h / 2 + 0.35 * fs - (mark.lines.length - 1) * 0.65 * fs} lines={mark.lines} fs={fs} /></g>;
    if (mark.type === 'right') return <g key={i}><Arrow x1={mark.x1} y1={mark.y} x2={mark.x2} y2={mark.y} />
      {mark.text && <Label x={mark.mid} y={mark.y - 0.65 * fs} anchor="middle">{mark.text}</Label>}</g>;
    return <g key={i}><Lines x={mark.x} y={mark.titleY + fs} lines={mark.block.lines} fs={fs} fill={roleInk[mark.block.role || 'computed']} />
      <GridMarks x={mark.x} y={mark.y} block={mark.block} fs={fs} /></g>;
  })}</Canvas>;
}

/* ------------------------------------------------------------ arrows on one dial */

/** Vectors on equal axes. Names sit on a ring outside every arrow, spread apart where two
 * arrows point the same way, so no arrow can cross a name. */
export function Dial({ cx, cy, r, unit, vectors, fs, ring = true }) {
  const shown = vectors.map((vector, index) => ({ ...vector, index, length: Math.hypot(...vector.v), at: Math.atan2(vector.v[1], vector.v[0]) }))
    .filter(vector => vector.length > 1e-9);
  const reach = r + 1.05 * fs;
  const placed = shown.map(vector => ({ ...vector, name: vector.name || '', spot: vector.at })).filter(vector => vector.name).sort((a, b) => a.spot - b.spot);
  for (let pass = 0; pass < 200 && placed.length > 1; pass += 1) {
    placed.forEach((item, i) => {
      const next = placed[(i + 1) % placed.length];
      const wrap = i + 1 === placed.length ? 2 * Math.PI : 0;
      const need = (Math.max(textWidth(item.name, fs) + textWidth(next.name, fs), 2.6 * fs) / 2 + 3) / reach;
      const short = need - (next.spot + wrap - item.spot);
      if (short > 1e-6) { item.spot -= short / 2; next.spot += short / 2; }
    });
  }
  return <g>
    {ring && <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink.axis} strokeWidth="1" />}
    <line x1={cx - r} x2={cx + r} y1={cy} y2={cy} stroke={ink.axis} /><line x1={cx} x2={cx} y1={cy - r} y2={cy + r} stroke={ink.axis} />
    {shown.map(vector => {
      const x = cx + vector.v[0] * unit, y = cy - vector.v[1] * unit;
      return <g key={vector.index}>
        {vector.name && <line x1={x} y1={y} x2={cx + r * Math.cos(vector.at)} y2={cy - r * Math.sin(vector.at)} stroke={vector.colour} strokeWidth="1" strokeDasharray="1 4" />}
        <Arrow x1={cx} y1={cy} x2={x} y2={y} colour={vector.colour} dash={vector.dash} width={vector.width || 2.2} />
      </g>;
    })}
    {placed.map(item => <Label key={item.index} x={cx + (reach + Math.max(0, textWidth(item.name, fs) / 2 - 0.6 * fs) * Math.abs(Math.cos(item.spot))) * Math.cos(item.spot)} y={cy - reach * Math.sin(item.spot) + 0.35 * fs} anchor="middle" fill={item.colour}>{item.name}</Label>)}
  </g>;
}

/** Spread label heights apart inside [top, bottom], keeping their order. */
export function spread(wanted, gap, top, bottom) {
  const order = wanted.map((y, index) => ({ y: Math.min(bottom, Math.max(top, y)), index })).sort((a, b) => a.y - b.y);
  order.forEach((item, i) => { if (i) item.y = Math.max(item.y, order[i - 1].y + gap); });
  for (let i = order.length - 1; i >= 0; i -= 1) {
    const limit = i === order.length - 1 ? bottom : order[i + 1].y - gap;
    order[i].y = Math.min(order[i].y, limit);
  }
  const result = [];
  order.forEach(item => { result[item.index] = item.y; });
  return result;
}
