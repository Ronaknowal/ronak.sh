import { useLayoutEffect, useRef, useState } from 'react';
import './autoscaling.css';

// Identity hues follow the LLM module vocabulary: each entity keeps its hue in every drawing.
export const HUE = {
  demand: '#d9d4c7',     // demand / requests arriving (neutral, so the policies stand out)
  reactive: '#7fb0ff',   // reactive policy, ready capacity
  predictive: '#c7a2ff', // forecast-led policy
  short: '#f08a9c',      // demand left unserved, waiting or moved requests
  compute: '#e4b752',    // GPU kernel time, rented GPU time
  kv: '#5fd3e0',         // KV-cache blocks
  line: '#8d8a83',       // axes and structure
  text: '#ece8df',
  muted: '#b9b4a9',
};

/* Drawings are laid out in user units with 16-unit text. When the column is too narrow to
   show that text at 13 CSS px, the drawing switches to a narrower coordinate width (and,
   where needed, a stacked layout) instead of shrinking its labels. */
const MIN_SCALE = 13 / 16;
export const CHAR = 9;

export function useFrame(base = 680) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const update = () => setWidth(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const W = width && width < base * MIN_SCALE ? Math.max(300, Math.floor(width / MIN_SCALE)) : base;
  return { ref, W, narrow: W < base };
}

export const textWidth = (text, size = 16) => String(text).length * CHAR * (size / 16);

/** A label with a dark halo so it stays readable over marks. */
export function Label({ x, y, children, anchor = 'start', fill = HUE.text, size, weight, className }) {
  return <text x={x} y={y} textAnchor={anchor} fill={fill} className={`as-label ${className || ''}`.trim()}
    style={size ? { fontSize: size } : undefined} fontWeight={weight}>{children}</text>;
}

/** Split text into lines no wider than `width` user units. */
export function wrap(text, width, size = 16) {
  const limit = Math.max(4, Math.floor(width / (CHAR * size / 16)));
  const lines = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    if (line && (line + ' ' + word).length > limit) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

export function Arrow({ x1, y1, x2, y2, color = HUE.line, dashed, width = 2 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 9;
  const bx = x2 - head * Math.cos(angle);
  const by = y2 - head * Math.sin(angle);
  const left = [bx + 5 * Math.sin(angle), by - 5 * Math.cos(angle)];
  const right = [bx - 5 * Math.sin(angle), by + 5 * Math.cos(angle)];
  return <g>
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeDasharray={dashed ? '6 5' : undefined} />
    <polygon points={`${x2},${y2} ${left[0]},${left[1]} ${right[0]},${right[1]}`} fill={color} />
  </g>;
}

export function Figure({ frame, id, label, height, children, className = '' }) {
  return <figure ref={frame.ref} className={`as-figure ${className}`.trim()} data-mechanism={id}>
    <svg viewBox={`0 0 ${frame.W} ${height}`} role="img" aria-label={label} className="as-svg">{children}</svg>
  </figure>;
}

/** Ticks at "nice" steps for a linear axis. */
export function ticks(max, target = 5) {
  const raw = max / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(f => f * power).find(s => s >= raw);
  const out = [];
  for (let v = 0; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

export const fmt = (value, digits = 2) => Number(value).toLocaleString('en-US', {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
});
