import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './self-supervised-vision-reader.css';

/* Drawing and table primitives for the self-supervised vision overview.
 *
 * Drawings are laid out in tenths of the label size ("units": a label is 10 units tall)
 * and painted in CSS pixels, so labels keep a readable size at every column width.
 * A drawing that fits in 236 units fits every column.
 *
 * Colour roles: ripeness violet, kind cyan, side coral, targets amber; everything else is grey.
 * Every colour also has a printed name. Ripe fruit are purple and carry a dot wherever unripe (yellow) fruit stand beside them.
 */

export const ink = {
  ripe: '#c7a5ee', kind: '#7dd5e9', side: '#f08a7a', target: '#e4b752',
  text: '#f1ede4', neutral: '#cfc9bd', muted: '#a9a397',
  line: '#8b857a', axis: '#6e675c', fill: '#141311', ground: '#0a0a0a',
};

export const fixed = (value, digits) => value.toFixed(digits).replace('-', '−');
/* ---------------------------------------------------------------- canvas */

const Scale = createContext(1.4);

/** `height(E)` and `children(E)` work in units; E is the available width, at most `max`. */
export function Canvas({ label, max = 300, height, children }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 350, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = ref.current.clientWidth || 350;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    update();
    return () => observer.disconnect();
  }, []);
  const font = Math.max(12.1, Math.min(0.9 * size.rem, size.width / 23.7));
  const s = font / 10;
  const E = Math.max(236, Math.min(max, size.width / s));
  const h = typeof height === 'function' ? height(E) : height;
  const px = value => Math.round(value * 100) / 100;
  return <div ref={ref} className="ssvo-canvas">
    <svg width={px(E * s)} height={px(h * s)} viewBox={`0 0 ${px(E * s)} ${px(h * s)}`} role="img" aria-label={label} style={{ fontSize: `${px(font)}px` }}>
      <Scale.Provider value={s}>{children(E)}</Scale.Provider>
    </svg>
  </div>;
}

const useScale = () => {
  const s = useContext(Scale);
  return value => Math.round(value * s * 100) / 100;
};

/** A label; `y` is its baseline. */
export function T({ x, y, a = 'middle', c = ink.neutral, b = false, children }) {
  const k = useScale();
  return <text x={k(x)} y={k(y)} textAnchor={a} style={{ fill: c, fontWeight: b ? 700 : undefined }}>{children}</text>;
}
export function R({ x, y, w, h, c = ink.line, fill = 'none', dash, sw = 1.4, r = 2, o }) {
  const k = useScale();
  return <rect x={k(x)} y={k(y)} width={Math.max(0, k(w))} height={Math.max(0, k(h))} rx={k(r)} stroke={c} fill={fill} fillOpacity={o} strokeWidth={sw} strokeDasharray={dash} />;
}
/** The mark of a ripe fruit, for readers who cannot tell the colours apart. */
export function Dot({ x, y, r = 2.6 }) {
  const k = useScale();
  return <circle cx={k(x)} cy={k(y)} r={k(r)} fill="#ffffff" stroke="#1d1b18" strokeWidth={1} />;
}
/** A polyline through points, with an arrowhead at its end unless `plain`. */
export function L({ p, c = ink.line, sw = 1.5, dash, plain = false, close = false, fill = 'none', o, head: size }) {
  const k = useScale();
  const path = rows => rows.map(([x, y], i) => `${i ? 'L' : 'M'}${k(x)} ${k(y)}`).join('') + (close ? 'Z' : '');
  if (plain) return <path d={path(p)} fill={fill} fillOpacity={o} stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />;
  const [x1, y1] = p[p.length - 2], [x2, y2] = p[p.length - 1];
  const t = Math.atan2(y2 - y1, x2 - x1), n = size ?? 5.5, back = [x2 - n * Math.cos(t), y2 - n * Math.sin(t)];
  const head = [[x2, y2], [back[0] - 0.53 * n * Math.sin(t), back[1] + 0.53 * n * Math.cos(t)], [back[0] + 0.53 * n * Math.sin(t), back[1] - 0.53 * n * Math.cos(t)]];
  return <g><path d={path([...p.slice(0, -1), back])} fill="none" stroke={c} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
    <path d={`${head.map(([x, y], i) => `${i ? 'L' : 'M'}${k(x)} ${k(y)}`).join('')}Z`} fill={c} /></g>;
}
/** A picture file or data address in the rectangle (x, y, w, h). `sharp` keeps its pixels square-edged;
 *  `view` ([x, y, w, h] in picture pixels) with `size` ([W, H]) shows only a part of it;
 *  `M` (3 x 3, picture coordinates, applied before placing) turns or moves it. */
export function Img({ x, y, w, h, href, size, view, M, sharp = false, c = ink.line }) {
  const k = useScale(), id = useId().replace(/:/g, '');
  const [W, H] = size ?? [w, h], [vx, vy, vw, vh] = view ?? [0, 0, W, H];
  const sx = k(w) / vw, sy = k(h) / vh, m = M ?? [[1, 0, 0], [0, 1, 0]];
  const t = v => Number(v.toFixed(5));
  return <g><clipPath id={`ssvo-img-${id}`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} /></clipPath>
    <g clipPath={`url(#ssvo-img-${id})`}><rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} fill="#1d1b18" />
      <g transform={`matrix(${t(sx)} 0 0 ${t(sy)} ${t(k(x) - vx * sx)} ${t(k(y) - vy * sy)}) matrix(${[m[0][0], m[1][0], m[0][1], m[1][1], m[0][2], m[1][2]].map(t).join(' ')})`}>
        <image href={href} width={W} height={H} preserveAspectRatio="none" style={sharp ? { imageRendering: 'pixelated' } : undefined} /></g></g>
    {c && <rect x={k(x)} y={k(y)} width={k(w)} height={k(h)} fill="none" stroke={c} strokeWidth={1.2} />}</g>;
}
/* ---------------------------------------------------------------- HTML parts */

export function Figure({ id, children }) {
  return <figure className="ssvo-figure" data-figure={id}>{children}</figure>;
}

/** Cells wrap first; if the table still does not fit, every row becomes a labelled card. */
export function Table({ caption, headings, rows, limit = 12 }) {
  const ref = useRef(null);
  const [cards, setCards] = useState(false), [width, setWidth] = useState(0), [open, setOpen] = useState(false);
  const long = rows.length > limit + 2, shown = long && !open ? rows.slice(0, limit) : rows;
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setCards(false); }, [width, open]);
  useLayoutEffect(() => {
    const table = ref.current.querySelector('table');
    if (!cards && table && table.scrollWidth > ref.current.clientWidth + 1) setCards(true);
  }, [cards, width, open]);
  return <div ref={ref} className="ssvo-table">
    {cards ? <><p className="ssvo-caption">{caption}</p><ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headings[j]}</dt><dd>{cell}</dd></div>)}</dl></li>)}</ul></>
      : <table><caption className="ssvo-caption">{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => (j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>))}</tr>)}</tbody></table>}
    {long && <p className="ssvo-more">{open ? `All ${rows.length} rows shown.` : `${limit} of ${rows.length} rows shown.`} <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer' : 'Show all'}</button></p>}
  </div>;
}

/* ---------------------------------------------------------------- the drawn fruit */

const oval = (cx, cy, rx, ry, turn = 0) => Array.from({ length: 48 }, (_, i) => { const t = i * Math.PI / 24, u = rx * Math.cos(t), v = ry * Math.sin(t);
  return [cx + u * Math.cos(turn) - v * Math.sin(turn), cy + u * Math.sin(turn) + v * Math.cos(turn)]; });

/** The running example in a square tile of side `w`, in the proportions of fruit.py (20 x 20 pixels).
 *  leaf: 'left', 'right', 'both' (the average of the two) or 'none'. `mark` puts a dot on a ripe fruit. */
export function Fruit({ x, y, w, ripe = true, long = false, leaf = 'right', paper = '#ded9cf', dx = 0, dy = 0, body, mark = false, c = ink.line, children }) {
  const q = w / 20, a = long ? 1.42 : 1, r = 5.1, cx = 10 + dx, cy = 11.4 + dy, top = cy - r * a ** 0.5, t = 38 * Math.PI / 180;
  const put = points => points.map(([u, v]) => [x + u * q, y + v * q]);
  const one = (s, o) => <L plain close c="none" fill="#3d3b38" o={o} p={put(oval(cx + s * 2.6 * Math.cos(t), top - 2.6 * Math.sin(t), 2.8, 1.2, -s * t))} />;
  return <g><R x={x} y={y} w={w} h={w} r={0} c={c} fill={paper} />
    <L plain close c="none" fill={body ?? (ripe ? '#6a3da8' : '#e3a02c')} p={put(oval(cx, cy, r / a ** 0.5, r * a ** 0.5))} />
    {(leaf === 'left' || leaf === 'both') && one(-1, leaf === 'both' ? 0.5 : 1)}
    {(leaf === 'right' || leaf === 'both') && one(1, leaf === 'both' ? 0.5 : 1)}
    {mark && ripe && <Dot x={x + cx * q} y={y + cy * q} />}{children}</g>;
}
