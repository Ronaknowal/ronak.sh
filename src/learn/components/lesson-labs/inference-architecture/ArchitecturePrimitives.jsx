import { useId, useLayoutEffect, useRef, useState } from 'react';

// Drawings are laid out in real CSS pixels from the column width and the reader's
// text size, so labels keep a readable size instead of shrinking with a viewBox.

export const HUE = {
  edge: '#78b5ff', // blue: network and edge
  gateway: '#ffc36b', // amber: gateway checks
  router: '#be9bff', // violet: router, pool balancer and its queue
  worker: '#fb93b3', // rose: inference workers
  output: '#72d2df', // cyan: output check and stream relay
  client: '#e8e8e8',
  cold: '#9a9aa3',
  line: '#8a8a92',
  text: '#ececef',
  muted: '#b9b9c0',
  bad: '#ff8a7a',
};

export function useFrame() {
  const ref = useRef(null);
  const [box, setBox] = useState({ width: 640, em: 16 });
  useLayoutEffect(() => {
    const measure = () => {
      const node = ref.current;
      if (!node) return;
      const width = Math.max(200, Math.floor(node.clientWidth));
      const em = parseFloat(getComputedStyle(node).fontSize) || 16;
      setBox(old => (old.width === width && old.em === em ? old : { width, em }));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(ref.current);
    return () => observer?.disconnect();
  }, []);
  // Label size: follows the reader's text size, never below 12 px, capped so a large
  // default font does not crowd a narrow column.
  const fs = Math.max(12.5, Math.min(box.em * 0.8, 15));
  return { ref, width: box.width, em: box.em, fs, cw: fs * 0.58 };
}

// Split a label into lines of at most `max` characters, breaking only at spaces.
export function wrap(text, max) {
  const words = String(text).split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? current + ' ' + word : word;
    if (next.length > max && current) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines;
}

// SVG text with a dark halo so it stays readable over strokes and fills.
export function Label({ x, y, children, size, anchor = 'start', fill = HUE.text, weight = 400, lines, lineGap = 1.2 }) {
  const items = lines || [children];
  return <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={weight}
    className="ia-label">
    {items.map((line, i) => <tspan key={i} x={x} dy={i === 0 ? 0 : size * lineGap}>{line}</tspan>)}
  </text>;
}

export function Arrowheads({ id, colors }) {
  return <defs>
    {Object.entries(colors).map(([key, color]) => <marker key={key} id={`${id}-${key}`} viewBox="0 0 10 10"
      refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={color} />
    </marker>)}
    <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="transparent" />
      <line x1="0" y1="0" x2="0" y2="6" stroke={HUE.router} strokeWidth="2.4" />
    </pattern>
    <pattern id={`${id}-cold`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="transparent" />
      <line x1="0" y1="0" x2="0" y2="6" stroke={HUE.worker} strokeWidth="2.4" />
    </pattern>
  </defs>;
}

export function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9]/g, '');
}

export const fmtMs = ms => {
  if (ms >= 10000) return `${(ms / 1000).toFixed(1)} s`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  return `${Math.round(ms)} ms`;
};

export const fmtInt = n => Math.round(n).toLocaleString('en-US');

// One slider with its value; the label is a single span so flex layouts keep it whole.
export function Slider({ name, value, min, max, step, onChange, format = v => String(v) }) {
  const id = useId();
  return <label htmlFor={id} className="ia-slider">
    <span className="ia-slider-head"><span>{name}</span> <output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

export function Choice({ label, options, value, onChange }) {
  return <div className="ia-choice" role="group" aria-label={label}>
    <span className="ia-choice-label">{label}</span>
    {options.map(([key, text]) => <button key={key} type="button" aria-pressed={value === key}
      onClick={() => onChange(key)}>{text}</button>)}
  </div>;
}
