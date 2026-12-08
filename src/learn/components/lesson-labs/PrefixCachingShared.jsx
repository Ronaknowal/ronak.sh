import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { color, colors } from '../../data/prefix-caching-models.js';
import './prefix-caching-flow.css';
export const fmt = n => n == null ? 'not applicable' : typeof n !== 'number' ? n : Number.isInteger(n) ? String(n) : n !== 0 && Math.abs(n) < .0001 ? n.toExponential(3) : Number(n.toFixed(5)).toString();
export const vec = xs => `[${xs.join(', ')}]`;
/** A 64-digit hex digest shown as its first 16 digits in two groups of eight. */
export const shortDigest = d => /^[0-9a-f]{16,}$/.test(d) ? `${d.slice(0, 8)}…` : d;

/** Width of an element and its font size in CSS pixels, kept current. */
export function useBox() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 0, font: 16 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const width = el.clientWidth, font = parseFloat(getComputedStyle(el).fontSize) || 16;
      setBox(b => b.width === width && b.font === font ? b : { width, font });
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
  return <figure className="pc-figure" data-pc-figure={id}>
    {children}
    <figcaption>{caption}</figcaption>
  </figure>;
}
export function Controls({ children, reset }) {
  return <div className="pc-controls">
    {children}
    {reset && <button type="button" onClick={reset}>Reset</button>}
  </div>;
}
export function Range({ label, value, min, max, step = 1, onChange, disabled = false, display = fmt }) {
  const id = useId();
  return <label htmlFor={id}>
    <span>{label}: <output>{display(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} disabled={disabled} />
  </label>;
}
export function Select({ label, value, options, onChange, disabled = false }) {
  const id = useId();
  return <label htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={e => onChange(e.target.value)} disabled={disabled}>
      {options.map(([v, t]) => <option value={v} key={v}>{t}</option>)}
    </select>
  </label>;
}
export function Check({ label, value, onChange, disabled = false }) {
  return <label className="pc-check">
    <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} disabled={disabled} />
    <span>{label}</span>
  </label>;
}
/**
 * A drawing scaled to its column. Labels are 14 drawing units. When the column is too
 * narrow for 14 units to stay at 12 CSS pixels or more, the drawing switches to its
 * `narrow` composition ({width, height}); `children` may be a function of that choice.
 */
export function Graph({ label, width = 720, height = 280, narrow, children }) {
  const [ref, box] = useBox();
  const shown = Math.min(box.width || width, width * box.font / 16);
  const small = Boolean(narrow) && box.width > 0 && 14 * shown / width < 12.2;
  const w = small ? narrow.width : width, h = small ? narrow.height : height;
  return <div ref={ref} className="pc-graph-box">
    <svg className="pc-graph" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}
export function Edge({ x1, y1, x2, y2, label, tone = '#aaaebd', dashed = false, lx, ly, anchor }) {
  const angle = Math.atan2(y2 - y1, x2 - x1), length = 8;
  const backx = x2 - length * Math.cos(angle), backy = y2 - length * Math.sin(angle);
  const vertical = Math.abs(x2 - x1) < 20;
  return <g>
    <line x1={x1} y1={y1} x2={backx} y2={backy} stroke={tone} strokeWidth="2" strokeDasharray={dashed ? '5 5' : undefined} />
    <path d={`M${backx + 4 * Math.sin(angle)} ${backy - 4 * Math.cos(angle)} L${x2} ${y2} L${backx - 4 * Math.sin(angle)} ${backy + 4 * Math.cos(angle)} Z`} stroke={tone} fill={tone} strokeWidth="1" />
    {label && <text x={lx ?? (x1 + x2) / 2 + (vertical ? 12 : 0)} y={ly ?? (y1 + y2) / 2 - 10} textAnchor={anchor ?? (vertical ? 'start' : 'middle')} fill={tone}>{label}</text>}
  </g>;
}
export function Node({ x, y, width = 130, height = 48, label, sub, tone = '#6daeff', dashed = false, selected = false }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} fill={`${tone}18`} stroke={selected ? 'white' : tone} strokeWidth={selected ? 3 : 1.5} strokeDasharray={dashed ? '5 4' : undefined} />
    <text x={x + width / 2} y={y + height / 2 + (sub ? -6 : 5)} textAnchor="middle" fill={tone}>{label}</text>
    {sub && <text x={x + width / 2} y={y + height / 2 + 17} textAnchor="middle">{sub}</text>}
  </g>;
}
export function Pair({ children }) {
  return <div className="pc-pair">{children}</div>;
}
export function Tokens({ items, label, offset = 0, selected = -1, mutedFrom = Infinity, compact = false }) {
  return <div>
    <p>{label}</p>
    <div className={`pc-tokens${compact ? ' pc-tokens--compact' : ''}`}>
      {items.map((t, i) => <span className={`${selected === i ? 'pc-selected' : ''} ${i >= mutedFrom ? 'pc-muted' : ''}`} style={{ '--pc-color': color(t) }} key={i}>
        <small>pos {i + offset}</small>
        <b>{t}</b>
      </span>)}
    </div>
  </div>;
}
function Value({ value }) {
  if (typeof value === 'number') return <span className="pc-number">{fmt(value)}</span>;
  if (typeof value === 'string' && /^[-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?$/i.test(value)) return <span className="pc-number">{value}</span>;
  return value ?? '—';
}
/** A table whose cells wrap; if it still does not fit, every row becomes a labelled card. */
export function Table({ label, caption, headers, rows }) {
  const [ref, box] = useBox();
  const [cards, setCards] = useState(false);
  const signature = rows.map(r => r.map(c => typeof c === 'object' ? '·' : String(c)).join('|')).join('/');
  useLayoutEffect(() => { setCards(false); }, [box.width, box.font, signature]);
  useLayoutEffect(() => {
    if (cards || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, box.width, box.font, signature]);
  const title = label || caption;
  return <div className="pc-table" ref={ref}>
    {title && <p>{title}</p>}
    {cards
      ? <ul className="pc-cards" aria-label={title}>
        {rows.map((r, i) => <li key={i}><dl>
          {r.map((v, j) => <div key={j}><dt>{headers[j]}</dt>{' '}<dd><Value value={v} /></dd></div>)}
        </dl></li>)}
      </ul>
      : <table aria-label={title}>
        <thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>
          {r.map((v, j) => j === 0 ? <th scope="row" key={j}><Value value={v} /></th> : <td key={j}><Value value={v} /></td>)}
        </tr>)}</tbody>
      </table>}
  </div>;
}
export function Pool({ state, label = 'Physical pages', size = 4, note = '' }) {
  return <div className="pc-pool">
    <p>{label}</p>
    <div className="pc-pool-rows" role="list" aria-label={label}>
      {state.pages.map(p => <div className="pc-page" role="listitem" key={p.id}>
        <span>p{p.id} · g{p.generation}<small>
          {p.owners.length ? p.owners.join('+') : state.free.includes(p.id) ? 'free' : 'inactive'}
          {' · '}{p.complete ? 'full' : p.reserved ? 'reserved' : p.tokens.length ? 'partial' : 'empty'}
        </small></span>
        <div className="pc-page-cells">
          {Array.from({ length: size }, (_, i) => <span className={!p.tokens.length ? 'pc-muted' : ''} style={{ '--pc-color': p.tokens[i] === undefined ? '#aaaebd' : color(p.tokens[i]) }} key={i}>{p.tokens[i] ?? '—'}</span>)}
        </div>
      </div>)}
    </div>
    <p className="pc-pool-summary">Free: {vec(state.free)}. Inactive LRU, oldest to newest: {vec(state.inactive_lru)}.{note ? ` ${note}` : ''}</p>
  </div>;
}
export function Stepper({ step, setStep, max, reset, label = 'Event' }) {
  return <Controls reset={reset ?? (() => setStep(0))}>
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
    <Range label={label} value={step} min={0} max={max} onChange={setStep} />
    <button type="button" disabled={step === max} onClick={() => setStep(step + 1)}>Next</button>
  </Controls>;
}
export function Bars({ label, names, values, max = Math.max(1, ...values) }) {
  return <div className="pc-bars">
    <p>{label}; scale 0–{fmt(max)}</p>
    {values.map((v, i) => <div className="pc-bar-row" key={i}>
      <span style={{ color: colors[i] }}>{names[i]}</span>
      <div className="pc-track"><i style={{ width: `${100 * v / max}%`, background: colors[i] }} /></div>
      <span className="pc-number">{fmt(v)}</span>
    </div>)}
  </div>;
}
let promise;
export function useObservations() {
  const [data, setData] = useState(null), [error, setError] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setError(false);
    if (!promise) promise = fetch('/learn-assets/prefix-caching-prompt-caching/observations.json').then(r => {
      if (!r.ok) throw Error('Unavailable');
      return r.json();
    }).catch(e => {
      promise = undefined;
      throw e;
    });
    promise.then(x => { if (live) setData(x); }).catch(() => { if (live) setError(true); });
    return () => { live = false; };
  }, [attempt]);
  return { data, error, retry: () => setAttempt(x => x + 1) };
}
export function Status({ error, retry }) {
  return error ? <p role="alert">Saved observations could not load. <button type="button" onClick={retry}>Retry</button></p> : <p role="status">Loading saved prefix-cache observations…</p>;
}
