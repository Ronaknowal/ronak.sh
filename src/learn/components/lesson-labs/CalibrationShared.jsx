import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './calibration-labs.css';
import { quantityKinds } from '../../data/calibration-models.js';

/* Shared drawing, control and table primitives for the calibration lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (13 px or more, growing with the reader's text size) instead of
 * shrinking with a scaled viewBox. Colour roles, used the same way in every view:
 *   class 1 / outcome 1 / covered        blue
 *   class 0 / outcome 0 / missed         rose
 *   calibration scores, calibration rows violet
 *   conformal-calibration role           cyan
 *   assessment role                      peach
 *   the threshold q, a reference line    light neutral
 *   the unseen example, a control focus  amber
 * Every colour also has a shape, a fill pattern or a printed label. */

export const ink = {
  light: '#ece6da',
  blue: '#83abe0',
  blueFill: '#2a3a52',
  rose: '#d398b5',
  roseFill: '#4a2a3a',
  violet: '#b0a0df',
  violetFill: '#352f4c',
  cyan: '#7cc4d0',
  cyanFill: '#1f3e44',
  peach: '#e3a983',
  peachFill: '#4a3424',
  focus: '#e0b16c',
  neutral: '#b0b4b8',
  muted: '#8d9196',
  axis: '#666b70',
  grid: '#33373b',
  ground: '#050505',
};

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
/** A probability printed the way the prose prints it: .25 rather than 0.25. */
export const short = (value, digits = 3) => {
  const text = round(value, digits);
  return text.replace(/^0\./, '.').replace(/^−0\./, '−.');
};
/** An exact zero carries no direction, so it is printed as 0. */
export const signed = (value, digits = 6) => {
  if (Math.abs(value) < 1e-12) return '0';
  return value > 0 ? `+${short(value, digits)}` : short(value, digits);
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
export function Canvas({ label, height, children, maxWidth = Infinity, className = '' }) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem);
  const h = Math.max(1, Math.round(typeof height === 'function' ? height(width, fs) : height));
  return <div ref={ref} className={`cal-canvas ${className}`}>
    <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ width, height: h, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo, so a nearby line never runs through its glyphs. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, children, weight, size }) {
  return <text className="cal-label" x={x} y={y} textAnchor={anchor}
    style={{ fill, fontWeight: weight, fontSize: size ? `${size}px` : undefined }}>{children}</text>;
}

/** Merge labels whose boxes would touch into one label per cluster, centred
 * on the cluster: coincident marks are labelled once rather than stacked. */
export function clusterLabels(items, fs, gap = 6) {
  const sorted = [...items].sort((a, b) => a.x - b.x);
  const clusters = [];
  sorted.forEach(item => {
    const last = clusters[clusters.length - 1];
    const width = textWidth(item.text, fs);
    if (last && item.x - width / 2 < last.right + gap) {
      last.items.push(item);
      last.text = last.items.map(entry => entry.text).join(' ');
      last.x = (last.items[0].x + item.x) / 2;
      last.right = last.x + textWidth(last.text, fs) / 2;
    } else {
      clusters.push({ items: [item], text: item.text, x: item.x, right: item.x + width / 2 });
    }
  });
  return clusters;
}

/** Linear scale. */
export const linear = (domain, range) => value =>
  range[0] + (range[1] - range[0]) * (value - domain[0]) / (domain[1] - domain[0]);

/** A horizontal axis with ticks and labels below it. */
export function XAxis({ x, y, ticks, fs, width, format = value => short(value, 3), from, to }) {
  return <g>
    <line className="cal-axis" x1={from ?? x(ticks[0])} x2={to ?? x(ticks[ticks.length - 1])} y1={y} y2={y} />
    {ticks.map(value => {
      const text = format(value);
      return <g key={value}>
        <line className="cal-axis" x1={x(value)} x2={x(value)} y1={y} y2={y + 5} />
        <text className="cal-tick" x={clampX(x(value), textWidth(text, fs), width)} y={y + 8 + fs} textAnchor="middle">{text}</text>
      </g>;
    })}
  </g>;
}

/** A vertical axis with ticks and labels to its left. */
export function YAxis({ x, y, ticks, fs, format = value => short(value, 3) }) {
  return <g>
    <line className="cal-axis" x1={x} x2={x} y1={y(ticks[0])} y2={y(ticks[ticks.length - 1])} />
    {ticks.map(value => <g key={value}>
      <line className="cal-axis" x1={x - 5} x2={x} y1={y(value)} y2={y(value)} />
      <text className="cal-tick" x={x - 8} y={y(value) + 0.35 * fs} textAnchor="end">{format(value)}</text>
    </g>)}
  </g>;
}

/* ------------------------------------------------------------ tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const isEmpty = cell => cell === '' || cell === null || cell === undefined;

/** Topic table: cells wrap first; if the table still does not fit, every row
 * becomes a labelled card. Tables longer than `limit + 2` rows show the first
 * `limit` rows, a row count and a show-all button. */
export function Table({ caption, headings, rows, limit = 12, rowClass = () => undefined, kind, footnote }) {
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
  return <div ref={ref} className="cal-table-wrap">
    {mode === 'table'
      ? <table className="cal-table"><caption>{caption}</caption>
        <thead><tr>{headings.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={rowClass(index)}>
          {row.map((cell, column) => (column === 0
            ? <th key={column} scope="row">{isEmpty(cell) ? '—' : cell}</th>
            : <td key={column}>{isEmpty(cell) ? '—' : cell}</td>))}
        </tr>)}</tbody></table>
      : <div className="cal-cards"><p className="cal-table-caption">{caption}</p>
        <ul>{shown.map((row, index) => <li key={index} className={rowClass(index)}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headings[column]}</dt><dd>{isEmpty(cell) ? '—' : cell}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="cal-excerpt">
      <span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button>
    </p>}
    {kind && <KindTag kind={kind} />}
    {footnote && <p className="cal-note">{footnote}</p>}
  </div>;
}

/**
 * Which of the three kinds of number this is: printed, not implied. A coverage
 * count read as a guarantee is the failure this lesson exists to prevent.
 */
export function KindTag({ kind, extra }) {
  const entry = quantityKinds[kind];
  if (!entry) return null;
  return <p className={`cal-kind is-${entry.key}`}>
    <span className="cal-kind-label">{entry.label}.</span>{' '}
    <span>{extra ?? entry.note}</span>
  </p>;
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
  return <label className="cal-field" htmlFor={id}>
    <span>{label}</span>
    <span className="cal-field-pair">
      <input aria-label={`${label} slider`} type="range" min={min} max={max} step={step} value={value}
        onChange={event => apply(event.target.value)} />
      <input id={id} type="number" inputMode="decimal" min={min} max={max} step={step} value={draft}
        aria-invalid={Boolean(error)} onChange={event => apply(event.target.value)} />
    </span>
    {error && <span className="cal-field-error" role="alert">{error}</span>}
  </label>;
}

/** A labelled select whose options are short enough to show whole. */
export function SelectField({ label, value, onChange, options }) {
  const id = useId();
  return <label className="cal-field" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

/** A coloured key in HTML beside a drawing: line pattern, mark and name. */
export function Key({ items }) {
  return <p className="cal-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 12" width="30" height="12" aria-hidden="true">
      {item.line !== false && <line x1="1" x2="29" y1="6" y2="6" stroke={item.colour} strokeWidth="2.4" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'dot' && <circle cx="15" cy="6" r="4" fill={item.colour} />}
      {item.mark === 'ring' && <circle cx="15" cy="6" r="4.2" fill="none" stroke={item.colour} strokeWidth="1.8" />}
      {item.mark === 'block' && <rect x="2" y="1" width="26" height="10" fill={item.colour} />}
      {item.mark === 'square' && <rect x="11" y="2" width="8" height="8" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}

/* ------------------------------------------------------------ reliability plot */

/** A square reliability diagram: the dashed diagonal is "forecast = observed
 * rate". Each point's vertical gap to the diagonal is drawn (cyan when the
 * observed rate is higher, rose when lower) and labelled on the side away from
 * the diagonal, so the label never sits on that line. `counts` adds a row of
 * per-bin denominators under the axis. */
export function ReliabilityPlot({ label, points, counts, xTitle, yTitle, maxWidth = 440, pointLabels = true }) {
  const layout = (W, fs) => {
    const left = textWidth('.5', fs) + 14;
    const side = Math.max(120, Math.min(W - left - 12, 340));
    const top = 2.7 * fs + 10;
    const bottom = top + side;
    const titleY = bottom + 2.3 * fs + 16;
    const rowsY = titleY + 1.4 * fs + 6;
    const countY = rowsY + 1.4 * fs + 4;
    const height = (counts ? countY + 0.6 * fs : titleY + 0.5 * fs);
    return { left, side, top, bottom, titleY, rowsY, countY, height };
  };
  return <Canvas label={label} maxWidth={maxWidth} height={(W, fs) => layout(W, fs).height}>{({ width: W, fs }) => {
    const L = layout(W, fs);
    const x = linear([0, 1], [L.left, L.left + L.side]);
    const y = linear([0, 1], [L.bottom, L.top]);
    const right = L.left + L.side;
    return <>
      <line className="cal-diagonal" x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} />
      <XAxis x={x} y={L.bottom} ticks={[0, 0.5, 1]} fs={fs} width={W} />
      <YAxis x={L.left} y={y} ticks={[0, 0.5, 1]} fs={fs} />
      <Label x={2} y={fs}>{yTitle}</Label>
      <Label x={right} y={L.titleY} anchor="end">{xTitle}</Label>
      {(() => {
        /* Place each point's label at the first candidate position whose box
           misses the diagonal, every point, every gap segment and every label
           already placed. Candidates start on the side away from the diagonal. */
        const marks = points.map(point => {
          const gap = point.y - point.x;
          return { px: x(point.x), py: y(point.y), dy: y(point.x), gap, flat: Math.abs(gap) < 1e-9 };
        });
        const boxes = [
          { l: 0, r: 2 + textWidth(yTitle, fs), t: 0, b: 1.35 * fs },
          ...[0, 0.5, 1].map(value => ({ l: 0, r: L.left - 4, t: y(value) - 0.7 * fs, b: y(value) + 0.5 * fs })),
        ];
        const hitsDiagonal = box => {
          // the diagonal in pixels runs from (x(0), y(0)) to (x(1), y(1)); test the box corners' sides
          const side = (px, py) => Math.sign((px - L.left) / L.side - (L.bottom - py) / L.side);
          const corners = [[box.l, box.t], [box.r, box.t], [box.l, box.b], [box.r, box.b]].map(([cx, cy]) => side(cx, cy));
          return corners.some(value => value > 0) && corners.some(value => value < 0);
        };
        const overlaps = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
        /* Penalty for a candidate box; 0 means it touches nothing. */
        const cost = box => (box.l >= 1 && box.r <= W - 1 && box.t >= 0 && box.b <= L.bottom - 3 ? 0 : 1000)
          + (hitsDiagonal(box) ? 500 : 0) + (box.l < L.left + 3 && box.r > L.left - 3 ? 500 : 0)
          + 100 * boxes.filter(other => overlaps(box, other)).length
          + 20 * marks.filter(mark => overlaps(box, { l: mark.px - 7, r: mark.px + 7, t: mark.py - 7, b: mark.py + 7 })).length
          + 20 * marks.filter(mark => !mark.flat && overlaps(box, { l: mark.px - 2, r: mark.px + 2, t: Math.min(mark.py, mark.dy), b: Math.max(mark.py, mark.dy) })).length;
        return marks.map((mark, index) => {
          const point = points[index];
          const colour = mark.flat ? ink.light : mark.gap > 0 ? ink.cyan : ink.rose;
          const text = point.text ?? (mark.flat ? '0' : signed(mark.gap, 3));
          const w = textWidth(text, fs);
          const up = 0.95 * fs; const down = 0.3 * fs;
          const box = (lx, ly, anchor) => {
            const l = anchor === 'start' ? lx : anchor === 'end' ? lx - w : lx - w / 2;
            return { l, r: l + w, t: ly - up, b: ly + down, lx, ly, anchor };
          };
          /* Preferred spots first (away from the diagonal), then the same spots
             one and two lines further out, on all three anchors. */
          const lifts = mark.gap > 0 || mark.flat ? [-11, -11 - 1.3 * fs, fs + 9, -11 - 2.6 * fs, fs + 9 + 1.3 * fs]
            : [fs + 9, fs + 9 + 1.3 * fs, -11, fs + 9 + 2.6 * fs, -11 - 1.3 * fs];
          const sides = mark.gap > 0 ? [['middle', 0], ['end', -11], ['start', 11]] : [['middle', 0], ['start', 11], ['end', -11]];
          const candidates = [];
          lifts.forEach(dy => sides.forEach(([anchor, dx]) => candidates.push(box(mark.px + dx, mark.py + dy, anchor))));
          [0.35 * fs].forEach(dy => sides.slice(1).forEach(([anchor, dx]) => candidates.splice(3, 0, box(mark.px + dx, mark.py + dy, anchor))));
          /* Last resort: beside the far end of its own gap segment, on the side away from the diagonal. */
          candidates.push(mark.gap < 0 ? box(mark.px - 6, mark.dy - 6, 'end') : box(mark.px + 6, mark.dy + fs + 4, 'start'));
          const chosen = candidates.reduce((best, candidate, order) => (cost(candidate) + order * 0.01 < cost(best.box) + best.order * 0.01 ? { box: candidate, order } : best), { box: candidates[0], order: 0 }).box;
          boxes.push(chosen);
          return <g key={index}>
            {!mark.flat && <line stroke={colour} strokeWidth="2.4" x1={mark.px} x2={mark.px} y1={mark.dy} y2={mark.py} />}
            <circle cx={mark.px} cy={mark.py} r="5.5" fill={ink.light} stroke={ink.ground} strokeWidth="1.5" />
            {pointLabels && <Label x={chosen.lx} y={chosen.ly} anchor={chosen.anchor} fill={colour}>{text}</Label>}
          </g>;
        });
      })()}
      {counts && <>
        <Label x={2} y={L.rowsY}>rows per bin</Label>
        {counts.map((entry, index) => <Label key={index} x={clampX(x((entry.lower + entry.upper) / 2), textWidth(entry.count, fs), W)}
          y={L.countY} anchor="middle" fill={entry.count ? ink.light : ink.muted}>{String(entry.count)}</Label>)}
        {counts.slice(1).map((entry, index) => <line key={`b${index}`} className="cal-guide" x1={x(entry.lower)} x2={x(entry.lower)} y1={L.countY - fs} y2={L.countY + 4} />)}
      </>}
    </>;
  }}</Canvas>;
}
