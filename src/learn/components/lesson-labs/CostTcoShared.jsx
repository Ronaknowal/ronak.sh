import { useLayoutEffect, useRef, useState } from 'react';
import './cost-tco.css';

// Colour meanings for this lesson. A pricing option keeps one hue in every drawing:
// API (blue), rent on demand (orange), spot (pink), capacity block (pale amber),
// 3-year commitment (amber), bought servers (cyan; power and cooling is hatched cyan).
// Engineering staff is violet; demand is a neutral sand colour.
export const HUE = {
  api: '#6daeff',
  on_demand: '#ff9f6b',
  spot: '#ff7fa8',
  capacity_block: '#f3d48f',
  committed_3y: '#e4b752',
  buy: '#4fd1d9',
  staff: '#b493ff',
  demand: '#d9d4c7',
};
export const INK = '#e4e7ef';
export const MUTED = '#aeb2c0';
export const RULE = '#5d6170';
export const GRID = '#30333c';
export const BG = '#121318';

export const money = (v, digits = 0) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${v < 0 ? '−\u2060' : ''}$${s}`;
};
export const kilo = v => {
  if (Math.abs(v) < 1e-9) return '$0';
  if (Math.abs(v) >= 1e6) return `${v < 0 ? '−' : ''}$${Number((Math.abs(v) / 1e6).toFixed(2))}M`;
  return `${v < 0 ? '−' : ''}$${Number((Math.abs(v) / 1e3).toFixed(0))}k`;
};
export const count = (v, digits = 0) => (v === null || v === undefined || Number.isNaN(v)
  ? '—'
  : Number(v.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits }));
export const pct = v => `${Math.round(100 * v)}%`;

/** Width and font size of an element, kept current. */
export function useBox() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 0, font: 16 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const width = el.clientWidth, font = parseFloat(getComputedStyle(el).fontSize) || 16;
      setBox(b => (b.width === width && b.font === font ? b : { width, font }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(document.documentElement);
    measure();
    return () => observer.disconnect();
  }, []);
  return [ref, box];
}

/**
 * A drawing scaled to its column. Labels are 14 drawing units. When the column is too
 * narrow for 14 units to render at 12 CSS px or more, the drawing switches to its
 * `narrow` composition; `children` is then called with `true`.
 */
export function Drawing({ label, width = 720, height = 300, narrow, children, mechanism }) {
  const [ref, box] = useBox();
  const shown = Math.min(box.width || width, width * box.font / 16);
  const small = Boolean(narrow) && box.width > 0 && 14 * shown / width < 12.2;
  const w = small ? narrow.width : width;
  const h = small ? (narrow.height ?? height) : height;
  return <div ref={ref} className="tco-drawing-box" data-mechanism={mechanism}>
    <svg className="tco-drawing" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      <defs>
        <pattern id="tco-hatch-buy" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={`${HUE.buy}33`} />
          <line x1="0" y1="0" x2="0" y2="7" stroke={HUE.buy} strokeWidth="2.5" />
        </pattern>
        <pattern id="tco-hatch-sand" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={HUE.demand} strokeWidth="1.6" />
        </pattern>
        <pattern id="tco-hatch-idle" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={HUE.committed_3y} strokeWidth="1.6" />
        </pattern>
      </defs>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}

export function Figure({ id, children, caption }) {
  return <figure className="tco-figure" data-tco-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** A compact key in HTML, below a drawing. items: [[swatch style or class, text], ...] */
export function Key({ items }) {
  return <p className="tco-key">
    {items.map(([swatch, text]) => <span key={text}>
      <i className={typeof swatch === 'string' ? swatch : undefined} style={typeof swatch === 'object' ? swatch : undefined} />
      {text}
    </span>)}
  </p>;
}

/** A number or money value is never split across lines. */
const cell = v => (typeof v === 'string' && /^[−\u2060$\d,.%]+$/.test(v) ? <span className="tco-num">{v}</span> : v);

/** An exact companion table whose rows become labelled cards when it cannot fit. */
export function Table({ label, headers, rows }) {
  const [ref, box] = useBox();
  const [cards, setCards] = useState(false);
  const signature = rows.map(r => r.join('|')).join('/');
  useLayoutEffect(() => { setCards(false); }, [box.width, box.font, signature]);
  useLayoutEffect(() => {
    if (cards || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, box.width, box.font, signature]);
  return <div className="tco-table" ref={ref}>
    {cards
      ? <ul className="tco-cards" aria-label={label}>
        {rows.map((r, i) => <li key={i}><dl>
          {r.map((v, j) => <div key={j}><dt>{headers[j]}</dt>{' '}<dd>{cell(v)}</dd></div>)}
        </dl></li>)}
      </ul>
      : <table aria-label={label}>
        <thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>
          {r.map((v, j) => (j === 0 ? <th scope="row" key={j}>{v}</th> : <td key={j}>{cell(v)}</td>))}
        </tr>)}</tbody>
      </table>}
  </div>;
}

/** Nice tick values from 0 to max. */
export function ticks(max, target = 4) {
  if (!(max > 0)) return [0];
  const raw = max / target, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(v => v >= raw);
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => i * step);
}
