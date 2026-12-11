import { useId, useLayoutEffect, useRef, useState } from 'react';
import { hybridSearchData as data } from '../../data/hybrid-search-data.js';
import './hybrid-search-flow.css';

export { data };

// Identity hues (inference vocabulary): sparse/BM25 amber, dense blue, fused violet,
// reranker rose, relevant documents marked by a white outline plus a text mark.
export const hue = { sparse: '#ffc266', dense: '#6daeff', fused: '#c79bff', rerank: '#ff8fb0', muted: '#9a9fb0', text: '#e4e7ef' };
export const familyHue = { firmware: '#6daeff', 'error codes': '#ffc266', safety: '#ff8fb0', 'IT and HR': '#c79bff', operations: '#5fd3e0' };
export const termHue = ['#ffc266', '#6daeff', '#ff8fb0', '#c79bff', '#5fd3e0'];

export const docById = Object.fromEntries(data.docs.map(d => [d.id, d]));
export const queryById = Object.fromEntries(data.queries.map(q => [q.id, q]));

/** Display text with non-breaking hyphens inside identifiers such as E-1402 or TX-4891-C. */
export const nb = text => String(text).replace(/(?<=[A-Za-z0-9])-(?=[A-Za-z0-9])/g, '‑');

/** Number with a true minus sign and fixed decimals. */
export const num = (value, digits = 3) => (Object.is(value, -0) ? 0 : value).toFixed(digits).replace(/^-/, '−');

/** Width of an element and its font size in CSS pixels, kept current. */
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
 * An SVG drawing scaled to its column. Text is 14 drawing units. When the column is
 * too narrow for that text to stay at 12 CSS px or more, `narrow` ({width, height})
 * replaces the wide composition; children may be a function of the choice.
 */
export function Drawing({ label, width, height, narrow, children }) {
  const [ref, box] = useBox();
  const shown = Math.min(box.width || width, width * box.font / 16);
  const small = Boolean(narrow) && box.width > 0 && 14 * shown / width < 12.2;
  const w = small ? narrow.width : width, h = small ? narrow.height : height;
  return <div ref={ref} className="hs-drawing">
    <svg viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}

export function Arrow({ x1, y1, x2, y2, tone = hue.muted, dashed = false, width = 2 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), len = 8;
  const bx = x2 - len * Math.cos(angle), by = y2 - len * Math.sin(angle);
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={tone} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} />
    <path d={`M${bx + 4 * Math.sin(angle)} ${by - 4 * Math.cos(angle)} L${x2} ${y2} L${bx - 4 * Math.sin(angle)} ${by + 4 * Math.cos(angle)} Z`} fill={tone} />
  </g>;
}

export function Figure({ id, children, caption }) {
  return <figure className="hs-figure" data-hs-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

export function Range({ label, value, min, max, step = 1, onChange, display = v => String(v) }) {
  const id = useId();
  return <label htmlFor={id} className="hs-range">
    <span><span>{label}</span> <output htmlFor={id}>{display(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
  </label>;
}

export function Choice({ label, options, value, onChange }) {
  return <div className="hs-choice" role="group" aria-label={label}>
    <span className="hs-choice-label">{label}</span>
    {options.map(([key, text]) => <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}
  </div>;
}

export function Select({ label, value, options, onChange }) {
  const id = useId();
  return <label htmlFor={id} className="hs-select">
    <span>{label}</span>
    <select id={id} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(([v, t]) => <option value={v} key={v}>{t}</option>)}
    </select>
  </label>;
}

/** A table whose cells wrap; when it still does not fit, every row becomes a labelled card. */
export function Table({ label, headers, rows, note }) {
  const [ref, box] = useBox();
  const [cards, setCards] = useState(false);
  const signature = rows.map(r => r.map(c => (typeof c === 'object' ? '·' : String(c))).join('|')).join('/');
  useLayoutEffect(() => { setCards(false); }, [box.width, box.font, signature]);
  useLayoutEffect(() => {
    if (cards || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, box.width, box.font, signature]);
  return <div className="hs-table" ref={ref}>
    {note && <p className="hs-table-note">{note}</p>}
    {cards
      ? <ul className="hs-cards" aria-label={label}>
        {rows.map((r, i) => <li key={i}><dl>
          {r.map((v, j) => <div key={j}><dt>{headers[j]}</dt>{' '}<dd>{v}</dd></div>)}
        </dl></li>)}
      </ul>
      : <table aria-label={label}>
        <thead><tr>{headers.map((h, i) => <th scope="col" key={i}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => j === 0
          ? <th scope="row" key={j}>{v}</th> : <td key={j}>{v}</td>)}</tr>)}</tbody>
      </table>}
  </div>;
}

// ---- retrieval arithmetic shared by the labs (same definitions as the programmes) ----

export function rrf(lists, k) {
  const fused = new Map();
  for (const list of lists) list.forEach(([doc], i) => fused.set(doc, (fused.get(doc) || 0) + 1 / (k + i + 1)));
  return sortScores(fused);
}

function minMax(list) {
  const values = list.map(([, s]) => s);
  const low = Math.min(...values), high = Math.max(...values), span = high - low || 1;
  return new Map(list.map(([d, s]) => [d, (s - low) / span]));
}

export function convex(sparse, dense, alpha) {
  const s = minMax(sparse), d = minMax(dense), fused = new Map();
  for (const doc of new Set([...s.keys(), ...d.keys()])) fused.set(doc, alpha * (d.get(doc) || 0) + (1 - alpha) * (s.get(doc) || 0));
  return sortScores(fused);
}

export function sortScores(map) {
  return [...map.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}

export function metrics(ranked, relevant) {
  const rel = Object.keys(relevant);
  const recall = ranked.slice(0, 5).filter(d => d in relevant).length / rel.length;
  const first = ranked.slice(0, 10).findIndex(d => d in relevant);
  const dcg = gains => gains.reduce((sum, g, i) => sum + g / Math.log2(i + 2), 0);
  const ndcg = dcg(ranked.slice(0, 10).map(d => relevant[d] || 0)) / dcg(Object.values(relevant).sort((a, b) => b - a).slice(0, 10));
  return { recall, mrr: first < 0 ? 0 : 1 / (first + 1), ndcg };
}
