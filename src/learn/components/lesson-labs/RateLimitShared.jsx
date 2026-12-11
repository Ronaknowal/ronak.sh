import { useLayoutEffect, useRef, useState } from 'react';
import './rate-limiting.css';

// Colour meanings in the Rate Limiting lesson (inference visual vocabulary):
// amber = tokens in a rate-limit bucket; cyan = quota spent from a ledger;
// blue / violet / rose = tenants A / B / C wherever tenants appear.
// Accepted, rejected and too-large are states: shown by outline, dash and a text label.
export const AMBER = '#ffc266';
export const CYAN = '#4fd1d9';
export const TENANT_HUE = { A: '#6daeff', B: '#b493ff', C: '#ff7fa8' };
export const INK = '#e4e7ef';
export const MUTED = '#aeb2c0';
export const RULE = '#5d6170';
export const GRID = '#30333c';
export const PAPER = '#121318';

export const fmt = (x, digits = 0) => {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  const v = Math.abs(x) < 0.5 * 10 ** -digits ? 0 : x;
  return v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');
};
export const pct = (x, digits = 1) => `${(100 * x).toFixed(digits)}%`;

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
  return <div ref={ref} className="rlq-drawing-box" data-mechanism={mechanism}>
    <svg className="rlq-drawing" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}

export function Figure({ id, children, caption }) {
  return <figure className="rlq-figure" data-rlq-figure={id}>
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

/** A plain table that turns each row into a labelled card when it cannot fit. */
export function Table({ label, headers, rows }) {
  const [ref, box] = useBox();
  const [cards, setCards] = useState(false);
  const signature = rows.map(r => r.map(String).join('|')).join('/');
  useLayoutEffect(() => { setCards(false); }, [box.width, box.font, signature]);
  useLayoutEffect(() => {
    if (cards || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, box.width, box.font, signature]);
  return <div className="rlq-table" ref={ref}>
    {cards
      ? <ul className="rlq-cards" aria-label={label}>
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
