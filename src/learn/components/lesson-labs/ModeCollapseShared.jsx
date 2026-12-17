import { useLayoutEffect, useRef, useState } from 'react';
import './modecollapse.css';

// Colour meanings in this lesson, the same in every drawing and lab (they extend the GAN
// fundamentals lesson's): real data points: light grey dots; the eight mode centres and their
// good-sample discs: white rings; generated samples: violet dots; the discriminator D(x): cyan
// (a cyan map, brighter where D says real); missed modes: rose ring; covered modes: amber ring;
// the R1 / remedy path in the Dirac game: amber; the plain path: rose; gradient (backward) paths:
// dashed amber. A selected item gets a white outline, never a different hue.
export const TRUTH = '#d9dce6';
export const MODEL = '#6daeff';
export const TRAIN = '#9aa0b0';
export const COVER = '#ffc266';
export const HELD = '#ffffff';
export const SAMPLE = '#b493ff';
export const DISC = '#4fd1d9';
export const NONSAT = '#ffc266';
export const MISS = '#ff7fa8';
export const REVERSE = '#ff9f5a';
export const INK = '#e4e7ef';
export const MUTED = '#aeb2c0';
export const RULE = '#5d6170';
export const GRID = '#30333c';
export const VALUE = '#f3d48f';

/** Plain number formatting with a true minus sign and no "-0". */
export const num = (x, digits = 3) => {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (!Number.isFinite(x)) return x > 0 ? 'very large' : 'minus infinity';
  const r = Number(x.toFixed(digits));
  return (Object.is(r, -0) ? 0 : r).toLocaleString('en-US', { maximumFractionDigits: digits }).replace(/-/g, '−');
};

/** A probability with fixed decimals that never rounds a positive value to 0. */
export const prob = (x, digits = 3) => (x > 0 && x < 0.5 * 10 ** -digits ? `<${(10 ** -digits).toFixed(digits)}` : num(x, digits));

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
 * A drawing scaled to its column. Labels are 14 drawing units. When the column is too narrow
 * for 14 units to render at 12 CSS px or more, the drawing switches to its `narrow`
 * composition and `children` is called with `true`.
 */
export function Drawing({ label, width = 720, height = 300, narrow, children, mechanism }) {
  const [ref, box] = useBox();
  const shown = Math.min(box.width || width, width * box.font / 16);
  const small = Boolean(narrow) && box.width > 0 && 14 * shown / width < 12.2;
  const w = small ? narrow.width : width, h = small ? narrow.height : height;
  return <div ref={ref} className="mc-drawing-box" data-mechanism={mechanism}>
    <svg className="mc-drawing" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w / 16}em` }} role="img" aria-label={label} data-narrow={small ? 'true' : undefined}>
      <title>{label}</title>
      {typeof children === 'function' ? children(small) : children}
    </svg>
  </div>;
}

export function Figure({ id, children, caption }) {
  return <figure className="mc-figure" data-mc-figure={id}>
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

/** A linear scale. */
export const scale = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);

/** SVG path through a sampled function. */
export function curvePath(f, x0, x1, X, Y, n = 240) {
  let d = '';
  for (let i = 0; i <= n; i += 1) {
    const v = x0 + (x1 - x0) * i / n;
    d += `${i ? 'L' : 'M'}${X(v).toFixed(2)} ${Y(f(v)).toFixed(2)}`;
  }
  return d;
}

/** The same path closed down to the baseline, for a filled density. */
export const areaPath = (f, x0, x1, X, Y, base, n = 240) =>
  `${curvePath(f, x0, x1, X, Y, n)}L${X(x1).toFixed(2)} ${base}L${X(x0).toFixed(2)} ${base}Z`;

/** An hours axis with ticks. */
export function HoursAxis({ X, y, ticks, label = 'visit duration (hours)', right }) {
  return <g>
    <line x1={X(ticks[0])} x2={X(ticks[ticks.length - 1])} y1={y} y2={y} stroke={RULE} />
    {ticks.map(t => <g key={t}>
      <line x1={X(t)} x2={X(t)} y1={y} y2={y + 5} stroke={RULE} />
      <text x={X(t)} y={y + 21} textAnchor="middle" fill={MUTED}>{num(t)}</text>
    </g>)}
    {label && <text x={right ?? X(ticks[ticks.length - 1])} y={y + 41} textAnchor="end" fill={MUTED}>{label}</text>}
  </g>;
}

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
  return <div className="mc-table" ref={ref}>
    {cards
      ? <ul className="mc-cards" aria-label={label}>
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
