import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { drawnThreshold, waterfall as waterfallModel } from '../../data/selection-models';
import './lesson-flow.css';
import './selection-labs.css';

/* Colour roles for this lesson. Each is declared beside the drawing that uses it.
 * blue / rose: the two target classes, or a positive / negative contribution;
 * violet: uncertainty about the target; cyan: reference rows; amber: the part that
 * moves, the learner's focus or the route taken; grey: what stays fixed. */
export const C = {
  blue: '#83abe0', rose: '#d398b5', violet: '#b0a0df', cyan: '#7cc7cf', peach: '#e3a983',
  focus: '#e0b16c', line: '#6b7279', faint: '#3d4349', neutral: '#b0b4b8', text: '#e4e6e8',
  muted: '#aeb3b8', paper: '#111111',
};

/** Every printed number uses a typographic minus sign, matching the prose. */
const sign = text => text.replace('-', '−');
export const round = (value, digits = 6) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '−∞';
  if (Number.isInteger(value)) return sign(String(value));
  if (value !== 0 && Math.abs(value) < 1e-4) {
    const [mantissa, exponent] = value.toExponential(3).split('e');
    const marks = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const superscript = [...exponent.replace('+', '')].map(character => marks[character] ?? character).join('');
    return `${sign(mantissa)} × 10${superscript}`;
  }
  const text = value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
  return text === '-0' ? '0' : sign(text);
};
/** Keep every decimal place, for a column whose rows must line up. */
export const fixed = (value, digits = 6) => (Number.isFinite(value) ? sign(value.toFixed(digits)) : round(value));
export const signed = (value, digits = 6) => (value > 0 ? `+${round(value, digits)}` : round(value, digits));
/** Floating-point dust from an exact-arithmetic identity displays as the zero it
 * represents; the residual is always printed separately beside it. */
export const settled = (value, tolerance = 1e-10) => (Math.abs(value) <= tolerance ? 0 : value);

/* ------------------------------------------------------------ geometry */

/** Width of the drawing box in CSS pixels and the root font size. Drawings are
 * laid out in real pixels, so a label's font size is its rendered size. */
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
    window.addEventListener('resize', update);
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', update); };
  }, []);
  return { ref, ...size };
}

/** Label size: three quarters of the reading size, never below 12px, and small
 * enough that a narrow column still holds about 22 characters per line. */
export const labelSize = (width, rem) => Math.max(12, Math.min(0.75 * rem, width / 22));
/** Monospace advance: every label uses the monospace family, so its width is known. */
export const textWidth = (text, size) => String(text).length * 0.61 * size;

/** An SVG drawn at the width of its column. `draw` receives the width and label
 * size and returns { height, content }. */
export function Canvas({ label, draw, maxWidth }) {
  const { ref, width, rem } = useGeometry();
  const usable = maxWidth ? Math.min(width, maxWidth(labelSize(width, rem))) : width;
  const fs = labelSize(width, rem);
  const { height, content } = draw({ width: usable, fs, rem });
  return <div ref={ref} className="fs-canvas">
    <svg width={usable} height={height} viewBox={`0 0 ${usable} ${height}`} role="img" aria-label={label}
      style={{ fontSize: `${fs}px` }}>{content}</svg>
  </div>;
}

/** A drawing label with a dark halo, so a nearby mark never reduces its contrast. */
export function T({ x, y, children, anchor = 'start', fill = C.text, size, weight }) {
  return <text x={x} y={y} textAnchor={anchor} fill={fill} className="fs-label"
    style={size ? { fontSize: `${size}px`, fontWeight: weight } : (weight ? { fontWeight: weight } : undefined)}>{children}</text>;
}
/** A lowered subscript inside a drawing label, never smaller than 12px. */
export function Sub({ children, fs }) {
  const size = Math.max(12, 0.78 * fs);
  return <><tspan dy={0.28 * fs} style={{ fontSize: `${size}px` }}>{children}</tspan><tspan dy={-0.28 * fs}>{' '}</tspan></>;
}

export function Arrow({ x1, y1, x2, y2, color = C.neutral, dashed = false, width = 1.6, curve = 0 }) {
  const id = useId().replaceAll(':', '');
  const mx = (x1 + x2) / 2 + curve * (y2 - y1);
  const my = (y1 + y2) / 2 - curve * (x2 - x1);
  return <g>
    <defs><marker id={id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M0,0L8,4L0,8Z" fill={color} /></marker></defs>
    <path d={curve ? `M${x1},${y1} Q${mx},${my} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`} fill="none" stroke={color}
      strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${id})`} />
  </g>;
}

/* ------------------------------------------------------------- framing */

/** A static drawing in the reading flow: no frame, caption as prose below it. */
export function Figure({ name, caption, children, after }) {
  return <>
    <figure className="fs-figure" aria-label={name}>
      {children}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
    {after && <div className="fs-after">{after}</div>}
  </>;
}

/** A live investigation: drawing, then its controls, then the live readout, then
 * any tables. Its question is the lead sentence in the prose just before it. */
export function Lab({ name, children }) {
  return <section className="flow-lab fs-lab" aria-label={name}>{children}</section>;
}

export function Controls({ children }) {
  return <div className="flow-controls fs-controls">{children}</div>;
}

export function Readout({ children }) {
  return <p className="flow-readout fs-readout" aria-live="polite">{children}</p>;
}

export function Choice({ label, value, options, onChange }) {
  const id = useId();
  return <label className="fs-field" htmlFor={id}><span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  </label>;
}

export function Slider({ label, value, min, max, step, onChange, format = v => round(v, 4) }) {
  const id = useId();
  return <label className="fs-field fs-slider" htmlFor={id}>
    <span>{label}<output htmlFor={id}>{format(value)}</output></span>
    <input id={id} type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
  </label>;
}

/** A whole-number field that publishes only a valid value; an invalid draft
 * stays on screen with its reason and the drawing keeps its last valid state. */
export function CountField({ label, value, min, max, onChange }) {
  const id = useId();
  const [draft, setDraft] = useState(null);
  useEffect(() => { setDraft(null); }, [value]);
  const shown = draft === null ? String(value) : draft;
  const problem = (() => {
    if (draft === null) return null;
    const trimmed = draft.trim();
    if (trimmed === '') return 'Type a whole number; a blank field is not zero.';
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed)) return 'Use a whole number.';
    if (parsed < min || parsed > max) return `Keep it between ${min} and ${max.toLocaleString('en-US')}.`;
    return null;
  })();
  return <label className={`fs-field fs-count${problem ? ' is-invalid' : ''}`} htmlFor={id}>
    <span>{label}</span>
    <input id={id} type="number" inputMode="numeric" min={min} max={max} step="1" value={shown}
      aria-invalid={Boolean(problem)} aria-describedby={problem ? `${id}-e` : undefined}
      onChange={event => {
        const text = event.target.value;
        setDraft(text);
        const parsed = Number(text.trim());
        if (text.trim() !== '' && Number.isInteger(parsed) && parsed >= min && parsed <= max) onChange(parsed);
      }}
      onBlur={() => setDraft(null)} />
    {problem && <span className="fs-error" id={`${id}-e`} role="alert">{problem}</span>}
  </label>;
}

export function Reset({ onClick }) {
  return <button type="button" className="fs-reset" onClick={onClick}>Reset</button>;
}

/* -------------------------------------------------------------- tables */

const signature = rows => rows.map(row => row.map(cell => (typeof cell === 'object' ? '·' : String(cell))).join('|')).join('/');
const shownCell = value => (value === '' || value === null || value === undefined ? '—' : value);

/** Topic table: cells wrap first; when the table still does not fit, each row
 * becomes a labelled card. A table longer than `limit + 2` rows shows the first
 * `limit` rows, a row count and a show-all button. */
export function Table({ caption, headers, rows, limit = 12, highlight = () => false }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table');
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  const long = rows.length > limit + 2;
  const shown = long && !open ? rows.slice(0, limit) : rows;
  const key = signature(shown);
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setMode('table'); }, [width, key]);
  useLayoutEffect(() => {
    if (mode !== 'table' || !ref.current) return;
    const table = ref.current.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  return <div ref={ref} className="fs-table-wrap">
    {mode === 'table'
      ? <table className="fs-table"><caption>{caption}</caption>
        <thead><tr>{headers.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{shown.map((row, index) => <tr key={index} className={highlight(index) ? 'is-selected' : undefined}>
          {row.map((cell, column) => <td key={column}>{shownCell(cell)}</td>)}</tr>)}</tbody></table>
      : <div className="fs-cards"><p className="fs-table-caption">{caption}</p><ul>
        {shown.map((row, index) => <li key={index} className={highlight(index) ? 'is-selected' : undefined}><dl>
          {row.map((cell, column) => <div key={column}><dt>{headers[column]}</dt><dd>{shownCell(cell)}</dd></div>)}
        </dl></li>)}</ul></div>}
    {long && <p className="fs-excerpt"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
  </div>;
}

/* --------------------------------------------------------- bar drawings */

/** Horizontal bars on one named scale from zero. Each row has a name, a bar
 * and its value; in a narrow column the name and value share a line above the
 * bar. `dots` draws individual repeats on the bar. An exact zero is said in words. */
export function Bars({ label, rows, color, unit = '', digits = 6, extent }) {
  return <Canvas label={label} draw={({ width, fs }) => {
    const nameW = Math.max(...rows.map(row => textWidth(row.name, fs))) + 0.6 * fs;
    const valueW = Math.max(...rows.map(row => textWidth(row.value === 0 ? 'exactly 0' : round(row.value, digits) + unit, fs))) + 0.5 * fs;
    const wide = width - nameW - valueW >= 9 * fs;
    const top = 0.4 * fs;
    const rowH = wide ? 2 * fs : 2.9 * fs;
    const left = wide ? nameW : 1;
    const right = wide ? width - valueW : width - 1;
    const max = extent ?? Math.max(1e-12, ...rows.flatMap(row => [Math.abs(row.value), ...(row.dots ?? []).map(Math.abs)]));
    const place = value => left + (right - left) * Math.max(0, value) / max;
    const content = rows.map((row, index) => {
      const y = top + index * rowH;
      const barY = wide ? y + 0.45 * fs : y + 1.45 * fs;
      const barH = 0.95 * fs;
      const textY = wide ? barY + 0.73 * fs : y + 1.05 * fs;
      const value = row.value === 0 ? 'exactly 0' : `${round(row.value, digits)}${unit}`;
      return <g key={row.name}>
        <T x={0} y={textY}>{row.name}</T>
        <line x1={left} x2={left} y1={barY - 0.15 * fs} y2={barY + barH + 0.15 * fs} stroke={C.line} strokeWidth="1.2" />
        {row.value > 0 && <rect x={left} y={barY} width={Math.max(1, place(row.value) - left)} height={barH} fill={color} />}
        {(row.dots ?? []).map((dot, position) => <circle key={position} cx={place(dot)} cy={barY + barH / 2}
          r={Math.max(2, 0.14 * fs)} fill={C.text} opacity="0.85" />)}
        <T x={width - 1} y={textY} anchor="end" fill={row.value === 0 ? C.rose : C.text}>{value}</T>
      </g>;
    });
    return { height: top + rows.length * rowH + 0.2 * fs, content };
  }} />;
}

/** A waterfall from a baseline through signed contributions to the output.
 * The first and last rows are levels drawn from zero in grey; each contribution
 * floats from where the previous one finished, blue when it raises the output and
 * rose when it lowers it. `names` may hold [base, subscript] pairs. */
export function Waterfall({ baseline, contributions, names, baselineLabel = 'baseline', totalLabel = 'output', digits = 6, label }) {
  const chart = waterfallModel(baseline, contributions);
  const rows = [
    { name: baselineLabel, low: Math.min(0, chart.baseline), high: Math.max(0, chart.baseline), kind: 'level', value: chart.baseline },
    ...chart.segments.map((segment, index) => ({ name: names[index], low: segment.low, high: segment.high, kind: segment.sign > 0 ? 'up' : segment.sign < 0 ? 'down' : 'zero', value: segment.value })),
    { name: totalLabel, low: Math.min(0, settled(chart.reconstruction)), high: Math.max(0, settled(chart.reconstruction)), kind: 'level', value: settled(chart.reconstruction) },
  ];
  const plain = name => (Array.isArray(name) ? `${name[0]}${name[1]}` : name);
  const shown = name => (Array.isArray(name) ? null : name);
  const printed = row => (row.kind === 'level' ? round(row.value, digits) : row.value === 0 ? 'exactly 0' : signed(row.value, digits));
  return <Canvas label={label} draw={({ width, fs }) => {
    const nameW = Math.max(...rows.map(row => textWidth(plain(row.name), fs))) + 0.8 * fs;
    const valueW = Math.max(...rows.map(row => textWidth(printed(row), fs))) + 0.6 * fs;
    const wide = width - nameW - valueW >= 10 * fs;
    const low = Math.min(0, chart.minimum);
    const high = Math.max(0, chart.maximum);
    const span = (high - low) || 1;
    // Pad by the zero ring's radius so a ring at either end of the axis stays inside the drawing.
    const pad = 0.22 * fs + 2;
    const left = (wide ? nameW : 0) + pad;
    const right = (wide ? width - valueW : width) - pad;
    const place = value => left + (right - left) * (value - low) / span;
    const top = 0.3 * fs;
    const rowH = wide ? 2 * fs : 2.9 * fs;
    const content = rows.map((row, index) => {
      const y = top + index * rowH;
      const barY = wide ? y + 0.45 * fs : y + 1.45 * fs;
      const barH = 0.95 * fs;
      const textY = wide ? barY + 0.73 * fs : y + 1.05 * fs;
      const fill = row.kind === 'level' ? C.neutral : row.kind === 'up' ? C.blue : C.rose;
      return <g key={index}>
        <T x={0} y={textY}>{shown(row.name) ?? <>{row.name[0]}<Sub fs={fs}>{row.name[1]}</Sub></>}</T>
        <line x1={place(0)} x2={place(0)} y1={barY - 0.2 * fs} y2={barY + barH + 0.2 * fs} stroke={C.line} strokeWidth="1.2" />
        {row.kind === 'zero'
          ? <circle cx={place(row.low)} cy={barY + barH / 2} r={0.22 * fs} fill="none" stroke={C.rose} strokeWidth="1.6" />
          : <rect x={place(row.low)} y={barY} width={Math.max(1.5, place(row.high) - place(row.low))} height={barH} fill={fill}
            opacity={row.kind === 'level' ? 0.7 : 1} />}
        <T x={width - 1} y={textY} anchor="end">{printed(row)}</T>
      </g>;
    });
    return { height: top + rows.length * rowH + 0.2 * fs, content };
  }} />;
}

/* ------------------------------------------------------------ the tree */

/** The label for a split: the largest value on the control's own grid that the
 * tree still sends left, so the drawn rule and the applied rule agree at every
 * value a learner can enter. Without a control the stored double is shown. */
export function thresholdLabel(threshold, control) {
  if (!control) return String(threshold);
  const drawn = drawnThreshold(threshold, control);
  if (drawn === null) return String(threshold);
  return drawn.value.toFixed(drawn.decimals);
}

/** The saved four-field tree, compact: one line per split, a square per leaf with
 * only what differs between leaves (its class-1 proportion and fitted rows), and
 * the route of one sample in amber. Leaves take equal columns; an internal node
 * sits above the mean of its children. */
export function TreeDrawing({ tree, shortLabels, controls, decision, classIndex = 0, label, focusField = -1 }) {
  const onPath = new Set(decision ? [...decision.path.map(step => step.node), decision.leaf] : []);
  const taken = new Set(decision ? decision.path.map(step => `${step.node}-${step.next}`) : []);
  return <Canvas label={label} draw={({ width, fs }) => {
    const depth = [];
    const leaves = [];
    const walk = (node, level) => {
      depth[node] = level;
      if (tree.childrenLeft[node] === -1) { leaves.push(node); return; }
      walk(tree.childrenLeft[node], level + 1);
      walk(tree.childrenRight[node], level + 1);
    };
    walk(0, 0);
    const column = Math.min(width / leaves.length, 7 * fs);
    const offset = (width - column * leaves.length) / 2;
    const x = [];
    leaves.forEach((node, index) => { x[node] = offset + column * (index + 0.5); });
    const settle = node => {
      if (tree.childrenLeft[node] === -1) return x[node];
      x[node] = (settle(tree.childrenLeft[node]) + settle(tree.childrenRight[node])) / 2;
      return x[node];
    };
    settle(0);
    const level = 4.7 * fs;
    const top = 1.1 * fs;
    const nodeY = node => top + 1.5 * fs + depth[node] * level; // centre of the node glyph
    const radius = 0.42 * fs;
    const splitText = node => `${shortLabels[tree.feature[node]]} ≤ ${thresholdLabel(tree.threshold[node], controls && controls[tree.feature[node]])}`;
    const textBox = node => {
      const w = textWidth(splitText(node), fs);
      const cx = Math.min(Math.max(x[node], w / 2 + 1), width - w / 2 - 1);
      return { cx, w };
    };
    const parts = [];
    tree.childrenLeft.forEach((left, node) => {
      if (left === -1) return;
      [left, tree.childrenRight[node]].forEach((child, side) => {
        const isTaken = taken.has(`${node}-${child}`);
        const x1 = x[node]; const y1 = nodeY(node) + radius;
        const x2 = x[child];
        const y2 = tree.childrenLeft[child] === -1 ? nodeY(child) - 0.6 * fs : nodeY(child) - 2.1 * fs;
        parts.push(<line key={`e${node}-${child}`} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={isTaken ? C.focus : C.line} strokeWidth={isTaken ? 2.6 : 1.4} />);
        // The branch sign sits beside its edge, outside it, at 45% of the way down.
        const t = 0.45;
        const px = x1 + t * (x2 - x1); const py = y1 + t * (y2 - y1);
        const slope = Math.abs((x2 - x1) / Math.max(1, y2 - y1));
        const gap = 0.45 * fs + slope * 0.45 * fs;
        parts.push(<T key={`s${node}-${child}`} x={side === 0 ? px - gap : px + gap} y={py + 0.35 * fs}
          anchor={side === 0 ? 'end' : 'start'} fill={isTaken ? C.focus : C.muted}>{side === 0 ? '≤' : '>'}</T>);
      });
    });
    tree.childrenLeft.forEach((left, node) => {
      const highlighted = onPath.has(node);
      const stroke = highlighted ? C.focus : C.neutral;
      if (left !== -1) {
        const { cx } = textBox(node);
        parts.push(<g key={`n${node}`}>
          <T x={cx} y={nodeY(node) - 0.95 * fs} anchor="middle" fill={highlighted ? C.focus : C.text}>{splitText(node)}</T>
          <circle cx={x[node]} cy={nodeY(node)} r={radius} fill={C.paper} stroke={stroke} strokeWidth={highlighted ? 2.4 : 1.4} />
          {tree.feature[node] === focusField && <circle cx={x[node]} cy={nodeY(node)} r={radius + 0.3 * fs} fill="none" stroke={C.cyan} strokeWidth="1.6" strokeDasharray="3 2" />}
        </g>);
      } else {
        const probability = tree.value[node][classIndex];
        const s = 0.9 * fs;
        parts.push(<g key={`n${node}`}>
          <rect x={x[node] - s / 2} y={nodeY(node) - 0.5 * fs} width={s} height={s} fill={highlighted ? C.focus : C.paper}
            stroke={stroke} strokeWidth={highlighted ? 2.4 : 1.4} />
          <T x={x[node]} y={nodeY(node) + 1.55 * fs} anchor="middle" fill={highlighted ? C.focus : C.text}>
            P<Sub fs={fs}>1</Sub> {round(probability, 2)}</T>
          <T x={x[node]} y={nodeY(node) + 3.05 * fs} anchor="middle" fill={C.muted}>n {tree.samples[node]}</T>
        </g>);
      }
    });
    const deepest = Math.max(...depth);
    return { height: nodeY(leaves.find(node => depth[node] === deepest)) + 3.5 * fs, content: parts };
  }} />;
}
