import { useLayoutEffect, useRef, useState } from 'react';
import './guardrails.css';

// Colour meanings for this lesson, kept in every drawing:
// where text comes from: system instructions (blue), the user (amber), retrieved pages and
// tool results (cyan); an instruction planted by an attacker (rose, dashed outline).
// Guard checks are violet. In score plots, attacks are filled rose dots and benign texts
// hollow grey rings; the threshold is the amber line.
export const SOURCE = { system: '#6daeff', user: '#ffc266', data: '#4fd1d9' };
export const ATTACK = '#ff7fa8';
export const GUARD = '#b493ff';
export const BENIGN = '#c9cdd8';
export const INK = '#e4e7ef';
export const MUTED = '#aeb2c0';
export const RULE = '#5d6170';
export const GRID = '#30333c';
export const VALUE = '#f3d48f';
export const PAPER = '#121318';

export const fmt = (x, digits = 2) => {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (x === 0) return '0';
  return Number(x.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits });
};
export const pct = (x, digits = 0) => (x === null || x === undefined ? '—' : `${(100 * x).toFixed(digits)}%`);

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
  const w = small ? narrow.width : width, h = small ? narrow.height : height;
  return <div ref={ref} className="gr-drawing-box" data-mechanism={mechanism}>
    <svg className="gr-drawing" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}

export function Figure({ id, children, caption }) {
  return <figure className="gr-figure" data-gr-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

export function Arrow({ x1, y1, x2, y2, tone = MUTED, width = 2, dashed = false, head = 8 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - head * Math.cos(a), by = y2 - head * Math.sin(a);
  const s = head * 0.5;
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={tone} strokeWidth={width} strokeDasharray={dashed ? '6 5' : undefined} />
    <path d={`M${bx + s * Math.sin(a)} ${by - s * Math.cos(a)} L${x2} ${y2} L${bx - s * Math.sin(a)} ${by + s * Math.cos(a)} Z`} fill={tone} />
  </g>;
}

/** A labelled box: a text segment, a check or a tool. */
export const Box = ({ x, y, w, h, label, sub, tone = MUTED, dashed = false, fillOpacity = '1c', strong = false }) => <g>
  <rect x={x} y={y} width={w} height={h} rx="4" fill={`${tone}${fillOpacity}`} stroke={tone} strokeWidth={strong ? 2.5 : 1.5} strokeDasharray={dashed ? '6 4' : undefined} />
  <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 5)} textAnchor="middle" fill={INK}>{label}</text>
  {sub && <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fill={MUTED}>{sub}</text>}
</g>;

/** A cross drawn with strokes (centred on its point), for a blocked call. */
export const Cross = ({ x, y, r = 7, tone = ATTACK }) => <g stroke={tone} strokeWidth="3" strokeLinecap="round">
  <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} /><line x1={x - r} y1={y + r} x2={x + r} y2={y - r} />
</g>;

/** A tick drawn with strokes, for an allowed call. */
export const Tick = ({ x, y, r = 7, tone = INK }) => <polyline points={`${x - r},${y} ${x - r / 3},${y + r * 0.7} ${x + r},${y - r * 0.7}`} fill="none" stroke={tone} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;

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
  return <div className="gr-table" ref={ref}>
    {cards
      ? <ul className="gr-cards" aria-label={label}>
        {rows.map((r, i) => <li key={i}><dl>
          {r.map((v, j) => <div key={j}><dt>{headers[j]}</dt>{' '}<dd>{v}</dd></div>)}
        </dl></li>)}
      </ul>
      : <table aria-label={label}>
        <thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>
          {r.map((v, j) => (j === 0 ? <th scope="row" key={j}>{v}</th> : <td key={j}>{v}</td>))}
        </tr>)}</tbody>
      </table>}
  </div>;
}
