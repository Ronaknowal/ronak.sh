import { useId, useLayoutEffect, useRef, useState } from 'react';
import './model-merging-flow.css';

/** Identity hues for this lesson (LLM training vocabulary): base cyan, fine-tune A and its
 * rotated domain blue, fine-tune B and its inverted domain rose, merged models violet. */
export const hue = {
  base: '#62d7e2', A: '#6daeff', B: '#ff91b4', merge: '#bb96ff', select: '#ffffff',
  axis: '#aaaebd', muted: '#7d8294', pos: '#f3b18b', neg: '#a8b4ff',
};
export const domainHue = { upright: hue.base, rotated: hue.A, inverted: hue.B, mean: hue.merge };

export const fix = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
export const signed = (x, d = 3) => (x > 0 ? '+' : x < 0 ? '−' : '') + fix(Math.abs(x), d);
export const pct = x => `${(100 * x).toFixed(1)}%`;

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
  return <figure className="mm-figure" data-mm-figure={id}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/**
 * A drawing scaled to its column. Labels are 14 drawing units. When the column is too narrow
 * for 14 units to stay at 12 CSS pixels or more, the drawing switches to its `narrow`
 * composition ({width, height}); `children` may be a function of that choice.
 */
export function Graph({ label, width = 720, height = 300, narrow, children }) {
  const [ref, box] = useBox();
  const shown = Math.min(box.width || width, (width * box.font) / 16);
  const small = Boolean(narrow) && box.width > 0 && (14 * shown) / width < 12.2;
  const w = small ? narrow.width : width, h = small ? narrow.height : height;
  return <div ref={ref} className="mm-graph-box">
    <svg className="mm-graph" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img"
      aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}

export function Arrow({ x1, y1, x2, y2, tone = hue.axis, width = 2, dashed = false, head = 9 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - head * Math.cos(a), by = y2 - head * Math.sin(a);
  const s = head * 0.45;
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={tone} strokeWidth={width} strokeDasharray={dashed ? '6 5' : undefined} />
    <path d={`M${bx + s * Math.sin(a)} ${by - s * Math.cos(a)} L${x2} ${y2} L${bx - s * Math.sin(a)} ${by + s * Math.cos(a)} Z`} fill={tone} />
  </g>;
}

export function Controls({ children, reset }) {
  return <div className="mm-controls">
    {children}
    {reset && <button type="button" onClick={reset}>Reset</button>}
  </div>;
}

export function Range({ label, value, min, max, step = 1, onChange, display }) {
  const id = useId();
  return <label htmlFor={id} className="mm-range">
    <span><span>{label}</span>: <output htmlFor={id}>{display ? display(value) : value}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
  </label>;
}

export function Choice({ legend, value, options, onChange }) {
  const name = useId();
  return <fieldset className="mm-choice">
    <legend>{legend}</legend>
    {options.map(([v, text]) => <label key={v}>
      <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
      <span>{text}</span>
    </label>)}
  </fieldset>;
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
  return <div className="mm-table" ref={ref}>
    {cards
      ? <ul className="mm-cards" aria-label={label}>
        {rows.map((r, i) => <li key={i}><dl>
          {r.map((v, j) => <div key={j}><dt>{headers[j]}</dt>{' '}<dd>{v === '' || v == null ? '—' : v}</dd></div>)}
        </dl></li>)}
      </ul>
      : <table aria-label={label}>
        <thead><tr>{headers.map((x, i) => <th scope="col" key={i}>{x}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>
          {r.map((v, j) => (j === 0
            ? <th scope="row" key={j}>{v}</th>
            : <td key={j}>{v === '' || v == null ? '—' : v}</td>))}
        </tr>)}</tbody>
      </table>}
  </div>;
}
