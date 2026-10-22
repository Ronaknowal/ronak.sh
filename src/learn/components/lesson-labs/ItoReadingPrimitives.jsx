// Drawing primitives for the Itô reading-flow lesson. Figures sit in the text: no frame,
// banner or visible title. Labels keep the reader's text size; a drawing that cannot fit the column at
// that size is recomposed (a narrow layout or stacked panels) rather than scrolled.
import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { FlowReadout } from './LessonFlow.jsx';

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

// Notation: "^(…)" or "^token" is a superscript and "_{…}" or "_word" a subscript, so learner text
// shows real raised and lowered characters instead of source notation. Only text passed through
// these helpers (lesson prose, keys, readouts and drawing labels) is converted.
const closing = (text, i, open, close) => {
  let depth = 0;
  for (let k = i; k < text.length; k += 1) {
    if (text[k] === open) depth += 1;
    else if (text[k] === close && (depth -= 1) === 0) return k;
  }
  return -1;
};
export function scripts(text) {
  const out = [], push = (k, v) => { if (!v) return; const last = out.at(-1); if (last && last.k === k) last.v += v; else out.push({ k, v }); };
  let i = 0;
  while (i < text.length) {
    const ch = text[i], next = text[i + 1];
    if ((ch === '^' || ch === '_') && next !== undefined && next !== ' ') {
      const kind = ch === '^' ? 'sup' : 'sub';
      const open = next === '(' && ch === '^' ? '(' : next === '{' ? '{' : null;
      if (open) {
        const end = closing(text, i + 1, open, open === '(' ? ')' : '}');
        if (end > 0) { push(kind, text.slice(i + 2, end)); i = end + 1; continue; }
      }
      const match = (ch === '^' ? /^[^\s,;:()\]]+/ : /^[A-Za-z0-9]+/).exec(text.slice(i + 1));
      if (match) {
        const token = ch === '^' ? match[0].replace(/\.$/, '') : match[0];
        push(kind, token); i += 1 + token.length; continue;
      }
    }
    push('t', ch); i += 1;
  }
  return out;
}
const hasScripts = text => /[\^_]\S/.test(text);
// HTML: strings become text with <sup>/<sub>; elements and other values pass through unchanged.
export function rich(node) {
  if (Array.isArray(node)) return node.map((child, i) => <Fragment key={i}>{rich(child)}</Fragment>);
  if (typeof node !== 'string' || !hasScripts(node)) return node;
  return scripts(node).map((part, i) => part.k === 'sup' ? <sup key={i}>{part.v}</sup> : part.k === 'sub' ? <sub key={i}>{part.v}</sub> : part.v);
}
// SVG: the same parts as tspans, raised or lowered relative to the label's baseline.
function svgScripts(text) {
  let base = 0;
  return scripts(text).map((part, i) => {
    const target = part.k === 'sup' ? -0.38 : part.k === 'sub' ? 0.22 : 0, size = part.k === 't' ? 1 : 0.72;
    const dy = (target - base) / size; base = target;
    return <tspan key={i} dy={dy ? `${dy.toFixed(3)}em` : undefined} fontSize={size === 1 ? undefined : `${size}em`}>{part.v}</tspan>;
  });
}

// A lab's live result sentence, with the same notation conversion as the prose.
export const Readout = ({ children }) => <FlowReadout className="ito-readout">{rich(children)}</FlowReadout>;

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
      <span style={plain ? { color: c } : undefined}>{rich(label)}</span>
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
  return <div className="ito-canvas" tabIndex={scrolls ? 0 : undefined} role={scrolls ? 'region' : undefined}
    aria-label={scrolls ? `${label}; scroll horizontally to see all of it` : undefined}>
    <svg ref={ref} viewBox={`${x0} ${-TOP} ${w} ${h + TOP}`} role="img" aria-label={label}
      style={{ minWidth: `${(MIN_480 * w / 480) / 16}rem`, maxWidth: crop ? `${(MIN_480 * w / 480 * 1.4) / 16}rem` : `${(w * 1.6) / 16}rem`, fontSize: `calc(0.8125rem / ${scale || 1})`, overflow: crop ? 'hidden' : undefined }}>{children}</svg>
  </div>;
}

// Width of the narrow composition: at 768 px with 200% text the reading column is about 411 px,
// and a 290-unit drawing needs 399 px there with labels at the reader's size.
export const NARROW = 290;

// A drawing. Its wide composition is used whenever it fits the column with labels at the reader's
// size. Otherwise, in order of preference:
// - `narrow` ({ w, h }) gives a second composition of the same drawing, recomposed for the narrow
//   column (children is then a function of { narrow, W, H } that lays the drawing out for that width);
// - `panels` lists the x-ranges of side-by-side parts, shown as separate canvases one above the other,
//   so both sides of a comparison stay visible together.
export function Svg({ label, w = 480, h = 240, panels, narrow, children }) {
  const wrap = useRef(null), [mode, setMode] = useState('wide'), shape = JSON.stringify([panels || null, narrow || null]);
  useEffect(() => {
    const element = wrap.current;
    if ((!panels && !narrow) || !element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const fits = element.clientWidth + 1 >= (MIN_480 * w / 480) / 16 * rem;
      setMode(fits ? 'wide' : narrow ? 'narrow' : 'stack');
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [shape, w]); // eslint-disable-line react-hooks/exhaustive-deps
  const small = mode === 'narrow', W = small ? narrow.w || NARROW : w, H = small ? narrow.h || h : h;
  const body = typeof children === 'function' ? children({ narrow: small, W, H }) : children;
  return <div ref={wrap} className={mode === 'stack' ? 'ito-stack' : undefined} data-composition={mode}>
    {mode === 'stack' ? panels.map(([a, b], i) => <Canvas key={i} label={`${label} (part ${i + 1} of ${panels.length})`} x0={a} w={b - a} h={h} crop>{body}</Canvas>)
      : <Canvas label={label} w={W} h={H}>{body}</Canvas>}
  </div>;
}

// Estimated width of a label in drawing units at the largest label scale a drawing uses (its
// narrowest width with 200% text): about 18.9 units per em, at most 0.6 em per character.
export const textWidth = (text, s = 1) => String(text).replace(/[\^_{}]/g, '').length * 0.6 * 18.9 * s;

// A label. `fit` (the drawing's width, or [left, right]) shifts it sideways so it stays inside.
export function T({ x, y, children, a = 'start', c = C.text, s = 1, w, b = 'auto', fit }) {
  const parts = [children].flat(), plain = parts.every(v => typeof v === 'string' || typeof v === 'number');
  const text = plain ? parts.join('') : null;
  let px = x;
  if (fit !== undefined && text !== null) {
    const [lo, hi] = Array.isArray(fit) ? fit : [0, fit], width = textWidth(text, s);
    const left = a === 'start' ? px : a === 'end' ? px - width : px - width / 2;
    if (left < lo + 2) px += lo + 2 - left;
    else if (left + width > hi - 2) px -= left + width - (hi - 2);
  }
  return <text x={px} y={y} textAnchor={a} fill={c} fontSize={`${s}em`} fontWeight={w} dominantBaseline={b}>{text !== null && hasScripts(text) ? svgScripts(text) : children}</text>;
}

// A few round tick values covering [lo, hi].
export function niceTicks(lo, hi, count = 4) {
  const raw = (hi - lo) / Math.max(count, 1), mag = 10 ** Math.floor(Math.log10(raw)), unit = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw) || 10 * mag;
  const out = [];
  for (let v = Math.ceil(lo / unit - 1e-9) * unit; v <= hi + 1e-9; v += unit) out.push(Number(v.toFixed(10)));
  return out;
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
    {[...new Set(xt)].map(v => <g key={'x' + v}><L x1={p.X(v)} y1={y + h} x2={p.X(v)} y2={y + h + 5} />
      <T x={p.X(v)} y={y + h + 18} a="middle" c={C.muted} s={0.85} fit={[x - 48, x + w + 14]}>{fmt(v, digits)}</T></g>)}
    {[...new Set(yt)].map(v => <g key={'y' + v}><L x1={x - 5} y1={p.Y(v)} x2={x} y2={p.Y(v)} />
      <T x={x - 8} y={p.Y(v) + 4} a="end" c={C.muted} s={0.85}>{fmt(v, digits)}</T></g>)}
    {xl && <T x={x + w} y={y + h + 40} a="end" c={C.muted} s={0.85}>{xl}</T>}
    {yl && <T x={x} y={y - 6} a="start" c={C.muted} s={0.85}>{yl}</T>}
  </g>;
}

export const series = (p, rows, xf, yf) => rows.map(r => [p.X(xf(r)), p.Y(yf(r))]);
export const curvePts = (p, f, [a, b], n = 160) => Array.from({ length: n + 1 }, (_, i) => {
  const v = a + (b - a) * i / n;
  return [p.X(v), p.Y(f(v))];
});
