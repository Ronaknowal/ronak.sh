import { useEffect, useRef, useState } from 'react';
import './context-extension.css';

/* Drawing primitives for the context-extension lesson.
 *
 * Drawings are laid out in CSS pixels at their measured width, with labels never
 * below 13 px, so nothing scrolls sideways and text stays readable when the reader
 * enlarges the default font. Colour meanings (every colour also has a printed label):
 *   pair regime, by turns r made during the trained length (YaRN's thresholds)
 *     many turns  (r above 32)     cyan
 *     ramp        (1 to 32 turns)  violet
 *     under one turn (r below 1)   rose
 *   extension rules
 *     trained frequencies   light neutral
 *     PI                    amber
 *     base change (NTK)     blue
 *     YaRN                  white (paper ramp solid, library ramp dashed)
 *     llama3 rule           orange
 */

export const ink = {
  fast: '#7dd5e9',
  ramp: '#c7a5ee',
  slow: '#ef9fbc',
  pi: '#e4b752',
  base: '#83b4e8',
  yarn: '#f4f1ea',
  llama3: '#eba36f',
  text: '#e6e1d6',
  neutral: '#cfc9bd',
  muted: '#a9a397',
  axis: '#6e675c',
  grid: '#2f2c28',
  fill: '#141311',
  ground: '#0a0a0a',
};

export const regimeInk = { fast: ink.fast, ramp: ink.ramp, slow: ink.slow };

const minus = text => text.replace(/-/g, '−');
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const round = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Math.abs(value) < 10 ** -(digits + 1)) return '0';
  const text = Number(value.toFixed(digits)).toString();
  return text === '-0' ? '0' : minus(text);
};
/** Whole numbers with thin grouping commas: 32768 -> 32,768. */
export const whole = value => Math.round(value).toLocaleString('en-US');

export function useGeometry() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(200, ref.current.clientWidth);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize(previous => (previous.width === width && previous.rem === rem ? previous : { width, rem }));
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, []);
  return { ref, ...size };
}

/** Label size in CSS pixels: at least 13 px, at most three quarters of the reader's text size. */
export const labelSize = (width, rem, divisor = 26) => Math.max(13, Math.min(0.75 * rem, width / divisor));
/** Generous advance of a monospace label, so boxes and spacing never clip their text. */
export const textWidth = (text, px) => String(text).length * 0.62 * px + 2;

/** A drawing at its measured width. `layout(width, fs)` returns geometry including `height`. */
export function Canvas({ label, layout, children, divisor = 26 }) {
  const { ref, width, rem } = useGeometry();
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const height = Math.max(1, Math.ceil(geometry.height));
  return <div ref={ref} className="cwe-canvas">
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ fontSize: `${fs}px` }}>
      {children({ ...geometry, width, height, fs })}
    </svg>
  </div>;
}

/** A label with a dark halo. */
export function Label({ x, y, anchor = 'start', fill = ink.neutral, weight, children }) {
  return <text className="cwe-label" x={x} y={y} textAnchor={anchor} style={{ fill, fontWeight: weight }}>{children}</text>;
}

export function Lines({ x, y, lines, fs, fill, anchor, weight }) {
  return lines.map((line, index) => <Label key={index} x={x} y={y + index * 1.3 * fs} anchor={anchor} fill={fill} weight={weight}>{line}</Label>);
}

/** Break text into lines that fit `limit` pixels. */
export function wrapText(text, limit, px) {
  const lines = [];
  for (const word of String(text).split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && textWidth(`${lines[last]} ${word}`, px) <= limit) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** A straight arrow from (x1, y1) to (x2, y2) with a filled head. */
export function Arrow({ x1, y1, x2, y2, colour = ink.muted, dash, width = 1.8, head = 8 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const spread = head * 0.55;
  const bx = x2 - head * Math.cos(angle), by = y2 - head * Math.sin(angle);
  const points = `${x2},${y2} ${bx - spread * Math.sin(angle)},${by + spread * Math.cos(angle)} ${bx + spread * Math.sin(angle)},${by - spread * Math.cos(angle)}`;
  return <g>
    <line x1={x1} y1={y1} x2={x2 - (head - 1) * Math.cos(angle)} y2={y2 - (head - 1) * Math.sin(angle)} stroke={colour} strokeWidth={width} strokeDasharray={dash} />
    <polygon points={points} fill={colour} />
  </g>;
}

/** A sector from angle 0 counter-clockwise to `to` (radians), on a circle of radius r. */
export function sectorPath(cx, cy, r, to) {
  if (to >= 2 * Math.PI - 1e-9) return `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
  const x = cx + r * Math.cos(to), y = cy - r * Math.sin(to);
  return `M${cx},${cy} L${cx + r},${cy} A${r},${r} 0 ${to > Math.PI ? 1 : 0},0 ${x},${y} Z`;
}

/** An arc (no fill) from angle a to angle b, counter-clockwise. */
export function arcPath(cx, cy, r, a, b) {
  const sweep = Math.min(b - a, 2 * Math.PI - 1e-6);
  const x1 = cx + r * Math.cos(a), y1 = cy - r * Math.sin(a);
  const x2 = cx + r * Math.cos(a + sweep), y2 = cy - r * Math.sin(a + sweep);
  return `M${x1},${y1} A${r},${r} 0 ${sweep > Math.PI ? 1 : 0},0 ${x2},${y2}`;
}

/** A drawing in the reading flow: no frame, no fill, no heading. */
export function Figure({ children, caption, id, label }) {
  return <figure className="cwe-figure" data-figure={id} aria-label={label}>
    {children}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

/** A coloured key in HTML below a drawing. */
export function Key({ items }) {
  return <p className="cwe-key">{items.map((item, index) => <span key={index}>
    <svg viewBox="0 0 30 14" width="30" height="14" aria-hidden="true">
      {item.mark === 'line' && <line x1="1" x2="29" y1="7" y2="7" stroke={item.colour} strokeWidth="2.6" strokeDasharray={item.dash || undefined} />}
      {item.mark === 'block' && <rect x="2" y="2" width="26" height="10" fill={item.colour} />}
      {item.mark === 'dot' && <circle cx="15" cy="7" r="5" fill={item.colour} />}
    </svg>{item.name}</span>)}</p>;
}
