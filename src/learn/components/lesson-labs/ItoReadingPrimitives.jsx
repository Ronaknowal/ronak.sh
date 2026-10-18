// Drawing primitives for the Itô reading-flow lesson. Figures sit in the text: no frame,
// banner or visible title. Labels keep the reader's text size; a drawing scrolls
// horizontally only when that size cannot fit (the figure then prints one hint).
import { useEffect, useId, useRef, useState } from 'react';

// Colour roles (declared in the lesson where first used; see design-r3 §7 and r4 m3).
export const C = {
  state: '#edc267',     // tracked state, result, selected item
  drift: '#ded5bf',     // systematic drift contribution; exact/reference objects
  noise: '#97bfca',     // noise from driver W1 (dashed); EM in solver figures; Itô reading
  second: '#bea0e6',    // independent driver W2 / residual (dotted); Milstein, Heun, Stratonovich
  curve: '#e69a8d',     // curvature (Itô) correction
  grey: '#96969e',      // neutral increments, supports, faint ensemble members
  axis: '#77777e',
  text: '#e4e4e7',
  muted: '#b4b4bb',
};
export const DASH = { noise: '6 4', second: '2 4', dashdot: '8 3 2 3', mean: '2 4' };

export const fmt = (value, digits = 4) => {
  if (value === Infinity) return '∞';
  if (!Number.isFinite(value)) return '—';
  const text = Number(value.toFixed(digits)).toString();
  return text.replace(/^-/, '−');
};

// Linear map from a domain to a range.
export const lin = ([d0, d1], [r0, r1]) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);

export function Figure({ id, label, children, caption }) {
  return <figure className="ito-figure" data-mechanism={id} aria-label={label}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

// A key below a drawing, in page text so it wraps at any width. Each item draws its own swatch:
// a line (with the figure's dash pattern) or a mark shape, so identity never relies on colour alone.
export function Key({ items }) {
  return <ul className="ito-key">
    {items.map(({ c = C.text, label, d, shape, fill, plain }, i) => <li key={i}>
      {!plain && <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true">
        {fill ? <rect x="2" y="2" width="22" height="10" fill={c} opacity={fill} />
          : shape ? <Mark x={13} y={7} shape={shape} c={c} r={4.5} />
            : <line x1="1" y1="7" x2="25" y2="7" stroke={c} strokeWidth="2.5" strokeDasharray={d} />}
      </svg>}
      <span style={plain ? { color: c } : undefined}>{label}</span>
    </li>)}
  </ul>;
}

// Room above y = 0 for axis titles, whose ascent grows with the reader's text size.
const TOP = 16;

// The narrowest width (px at 100% text) for a 480-unit drawing; narrower drawings scale it down, so
// every drawing keeps the same ratio of label size to geometry.
const MIN_480 = 330;

// One canvas: an SVG whose text stays at the reader's size regardless of the drawing's scale.
// x0 and w select the part of the drawing's coordinates this canvas shows.
function Canvas({ label, x0 = 0, w, h, crop = false, children }) {
  const ref = useRef(null), [scale, setScale] = useState(1), [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      setScale(element.getBoundingClientRect().width / w || 1);
      const box = element.parentElement;
      setScrolls(box.scrollWidth > box.clientWidth + 1);
    });
    observer.observe(element);
    observer.observe(element.parentElement);
    return () => observer.disconnect();
  }, [w]);
  return <>
    <div className="ito-canvas" tabIndex={scrolls ? 0 : undefined} role={scrolls ? 'region' : undefined}
      aria-label={scrolls ? `${label}; scroll horizontally to see all of it` : undefined}>
      <svg ref={ref} viewBox={`${x0} ${-TOP} ${w} ${h + TOP}`} role="img" aria-label={label}
        style={{ minWidth: `${(MIN_480 * w / 480) / 16}rem`, maxWidth: crop ? `${(MIN_480 * w / 480 * 1.4) / 16}rem` : `${(w * 1.6) / 16}rem`, fontSize: `calc(0.8125rem / ${scale || 1})`, overflow: crop ? 'hidden' : undefined }}>{children}</svg>
    </div>
    {scrolls && <p className="ito-scroll-hint">This drawing scrolls sideways at this text size; its labels keep the size you chose.</p>}
  </>;
}

// A drawing. `panels` lists the x-ranges of side-by-side parts (a comparison). When the whole drawing
// would have to scroll, those parts are shown as separate canvases one above the other, so both
// sides of a comparison stay visible together.
export function Svg({ label, w = 480, h = 240, panels, children }) {
  const wrap = useRef(null), [stack, setStack] = useState(false), shape = JSON.stringify(panels || null);
  useEffect(() => {
    const element = wrap.current;
    if (!panels || !element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setStack(element.clientWidth + 1 < (MIN_480 * w / 480) / 16 * rem);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [shape, w]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={wrap} className={stack ? 'ito-stack' : undefined}>
    {stack ? panels.map(([a, b], i) => <Canvas key={i} label={`${label} (part ${i + 1} of ${panels.length})`} x0={a} w={b - a} h={h} crop>{children}</Canvas>)
      : <Canvas label={label} w={w} h={h}>{children}</Canvas>}
  </div>;
}

export function T({ x, y, children, a = 'start', c = C.text, s = 1, w, b = 'auto' }) {
  return <text x={x} y={y} textAnchor={a} fill={c} fontSize={`${s}em`} fontWeight={w} dominantBaseline={b}>{children}</text>;
}

export function L({ x1, y1, x2, y2, c = C.axis, d, w = 1.5, o }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={d} opacity={o} />;
}

export function Arrow({ x1, y1, x2, y2, c = C.text, d, w = 2 }) {
  const id = useId().replace(/:/g, '');
  return <g>
    <defs><marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth={8 + 2 * w} markerHeight={8 + 2 * w} orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10Z" fill={c} /></marker></defs>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeDasharray={d} markerEnd={`url(#${id})`} />
  </g>;
}

export function Path({ pts, c = C.state, d, w = 2, fill = 'none', o, close = false }) {
  if (!pts.length) return null;
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join('') + (close ? 'Z' : '');
  return <path d={path} stroke={fill === 'none' ? c : 'none'} strokeWidth={w} strokeDasharray={d} fill={fill} opacity={o}
    strokeLinejoin="round" strokeLinecap="round" />;
}

// Marks with shapes so identity never relies on colour alone.
export function Mark({ x, y, shape = 'circle', c = C.state, r = 5, ring }) {
  const common = { fill: c, stroke: ring || '#141414', strokeWidth: ring ? 2.5 : 1.5 };
  if (shape === 'square') return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} {...common} />;
  if (shape === 'triangle') return <path d={`M${x},${y - r * 1.25}l${r * 1.15},${r * 2.1}h${-r * 2.3}Z`} {...common} />;
  if (shape === 'diamond') return <path d={`M${x},${y - r * 1.3}l${r * 1.3},${r * 1.3}l${-r * 1.3},${r * 1.3}l${-r * 1.3},${-r * 1.3}Z`} {...common} />;
  return <circle cx={x} cy={y} r={r} {...common} />;
}

// A plot frame: returns scale functions and draws axes with a few labelled ticks.
export function plot({ x = 56, y = 18, w = 400, h = 170, xd, yd }) {
  return { X: lin(xd, [x, x + w]), Y: lin(yd, [y + h, y]), box: { x, y, w, h, xd, yd } };
}
export function Axes({ p, xt = [], yt = [], xl, yl, digits = 3 }) {
  const { x, y, w, h } = p.box;
  return <g>
    <L x1={x} y1={y} x2={x} y2={y + h} />
    <L x1={x} y1={y + h} x2={x + w} y2={y + h} />
    {xt.map(v => <g key={'x' + v}><L x1={p.X(v)} y1={y + h} x2={p.X(v)} y2={y + h + 5} />
      <T x={p.X(v)} y={y + h + 18} a="middle" c={C.muted} s={0.85}>{fmt(v, digits)}</T></g>)}
    {yt.map(v => <g key={'y' + v}><L x1={x - 5} y1={p.Y(v)} x2={x} y2={p.Y(v)} />
      <T x={x - 8} y={p.Y(v) + 4} a="end" c={C.muted} s={0.85}>{fmt(v, digits)}</T></g>)}
    {xl && <T x={x + w} y={y + h + 34} a="end" c={C.muted} s={0.85}>{xl}</T>}
    {yl && <T x={x} y={y - 6} a="start" c={C.muted} s={0.85}>{yl}</T>}
  </g>;
}

export const series = (p, rows, xf, yf) => rows.map(r => [p.X(xf(r)), p.Y(yf(r))]);
export const curvePts = (p, f, [a, b], n = 160) => Array.from({ length: n + 1 }, (_, i) => {
  const v = a + (b - a) * i / n;
  return [p.X(v), p.Y(f(v))];
});
