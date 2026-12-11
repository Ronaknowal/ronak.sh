import { useId, useLayoutEffect, useRef, useState } from 'react';
import './graphrag-flow.css';

export const fmt = (n, digits = 3) => (typeof n !== 'number' ? n : Number.isInteger(n) ? String(n)
  : Math.abs(n) < 5e-13 ? '0' : Number(n.toFixed(digits)).toString());

/** Width and font size of an element in CSS pixels, kept current. */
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

export function Figure({ id, children, caption }) {
  return <figure className="gr-figure" data-gr-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

export function Controls({ children, reset }) {
  return <div className="gr-controls">
    {children}
    {reset && <button type="button" onClick={reset}>Reset</button>}
  </div>;
}

export function Range({ label, value, min, max, step = 1, onChange, display = fmt }) {
  const id = useId();
  return <label htmlFor={id}>
    <span>{label}: <output>{display(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
  </label>;
}

export function Select({ label, value, options, onChange }) {
  const id = useId();
  return <label htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(([v, t]) => <option value={v} key={v}>{t}</option>)}
    </select>
  </label>;
}

/**
 * A drawing scaled to its column. Labels are 14 drawing units. When the column is too
 * narrow for 14 units to stay at 12 CSS pixels or more, the drawing switches to its
 * `narrow` composition; `children` is a function of that choice.
 */
export function Graph({ label, width, height, narrow, children }) {
  const [ref, box] = useBox();
  const shown = Math.min(box.width || width, width * box.font / 16);
  const small = Boolean(narrow) && box.width > 0 && 14 * shown / width < 12.2;
  const w = small ? narrow.width : width, h = small ? narrow.height : height;
  return <div ref={ref} className="gr-graph-box">
    <svg className="gr-graph" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {children(small)}
    </svg>
  </div>;
}

/** An arrow from (x1, y1) to (x2, y2) whose head ends exactly at the second point. */
export function Arrow({ x1, y1, x2, y2, tone = '#aaaebd', width = 2, dashed = false, head = 8 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - head * Math.cos(a), by = y2 - head * Math.sin(a);
  const s = head * 0.5;
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={tone} strokeWidth={width} strokeDasharray={dashed ? '5 5' : undefined} />
    <path d={`M${bx + s * Math.sin(a)} ${by - s * Math.cos(a)} L${x2} ${y2} L${bx - s * Math.sin(a)} ${by + s * Math.cos(a)} Z`} fill={tone} stroke={tone} strokeWidth="1" />
  </g>;
}

/** A table whose cells wrap; if it still does not fit, every row becomes a labelled card. */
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
          {r.map((v, j) => <div key={j}><dt>{headers[j]}</dt>{' '}<dd>{v ?? '—'}</dd></div>)}
        </dl></li>)}
      </ul>
      : <table aria-label={label}>
        <thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>
          {r.map((v, j) => (j === 0 ? <th scope="row" key={j}>{v ?? '—'}</th> : <td key={j}>{v ?? '—'}</td>))}
        </tr>)}</tbody>
      </table>}
  </div>;
}
