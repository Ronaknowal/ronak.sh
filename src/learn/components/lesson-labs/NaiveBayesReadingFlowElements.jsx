import { useId, useLayoutEffect, useRef, useState } from 'react';
import { formatNaiveBayesNumber } from '../../data/naive-bayes-models.js';
import { classColors } from '../../data/naive-bayes-reading-flow-models.js';
// A missing numerical result is shown as an em dash, never as the word "undefined".
export const f = (x, d = 5) => x === null || x === undefined ? '—' : formatNaiveBayesNumber(x, d);
export const num = text => text.trim() === '' ? NaN : Number(text);
export function useDraft(defaults, derive) {
  const [draft, setDraft] = useState(defaults),
    [value, setValue] = useState(() => derive(defaults)),
    [error, setError] = useState('');
  const edit = (key, next) => {
    const candidate = {
      ...draft,
      [key]: next
    };
    setDraft(candidate);
    try {
      const result = derive(candidate);
      setValue(result);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  const reset = () => {
    setDraft({
      ...defaults
    });
    setValue(derive(defaults));
    setError('');
  };
  return {
    draft,
    value,
    error,
    edit,
    reset
  };
}
export function Field({
  label,
  value,
  onChange,
  help,
  vector = false
}) {
  const id = useId();
  return <label className="nb-field" htmlFor={id}>
    <span>
      {label}
    </span>
    <input id={id} aria-label={label} type="text" inputMode={vector ? 'text' : 'decimal'} value={value} onChange={e => onChange(e.target.value)} autoComplete="off" spellCheck="false" aria-describedby={help ? id + '-help' : undefined} />
    {help && <small id={id + '-help'}>
      {help}
    </small>}
  </label>;
}
export function Choice({
  label,
  value,
  onChange,
  options
}) {
  const id = useId();
  return <label className="nb-field" htmlFor={id}>
    <span>
      {label}
    </span>
    <select id={id} aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(([v, name]) => <option key={v} value={v}>
        {name}
      </option>)}
    </select>
  </label>;
}
export function Controls({
  model,
  children
}) {
  return <>
    <div className="nb-controls">
      {children}
      <button type="button" onClick={model.reset}>Reset</button>
    </div>
    <p className={'nb-validation' + (model.error ? ' nb-validation--error' : '')} role="status">
      {model.error ? 'Draft rejected; drawing retains the last valid inputs. ' + model.error : 'Drawing uses the current valid inputs.'}
    </p>
  </>;
}
// Figures sit in the reading flow: no visible title banner. The title remains the
// figure's accessible name; the short caption follows the drawing.
export function Figure({
  title,
  caption,
  children
}) {
  return <figure className="nb-figure" aria-label={title}>
    {children}
    {caption && <figcaption>
      {caption}
    </figcaption>}
  </figure>;
}
// Every drawing is composed for the reading column (at most 440 user units wide)
// and scales to fit it; nothing scrolls sideways.
export function Svg({
  width = 440,
  height = 340,
  label,
  children
}) {
  return <svg className="nb-drawing" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{
    maxWidth: width * 1.25 / 16 + 'rem'
  }}>
    {children}
  </svg>;
}
export function Text({
  x,
  y,
  children,
  color = 'currentColor',
  anchor = 'start',
  size = 16,
  ...rest
}) {
  return <text x={x} y={y} fill={color} fontSize={size} style={{
    fontSize: size
  }} textAnchor={anchor} {...rest}>
    {children}
  </text>;
}
// Several lines of drawing text, one baseline every `gap` units.
export function Lines({
  x,
  y,
  lines,
  gap = 22,
  ...rest
}) {
  return <>
    {lines.map((line, index) => <Text key={index} x={x} y={y + index * gap} {...rest}>{line}</Text>)}
  </>;
}
// A subscript inside drawing text, kept at full size so it stays legible.
export function Sub({
  children
}) {
  return <>
    <tspan dy={5}>{children}</tspan>
    <tspan dy={-5}>{' '}</tspan>
  </>;
}
export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = '#93939c',
  dashed = false
}) {
  const id = useId().replaceAll(':', '');
  return <>
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
      </marker>
    </defs>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.6" strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${id})`} />
  </>;
}
export function Mark({
  x,
  y,
  c = 0,
  size = 7,
  selected = false
}) {
  const fill = classColors[c];
  // The triangle is centred on its centroid so it sits on its coordinate.
  return c === 1 ? <path d={`M${x},${y - size * 1.2}L${x + size * 1.1},${y + size * .7}L${x - size * 1.1},${y + size * .7}Z`} fill={fill} stroke={selected ? 'white' : fill} strokeWidth={selected ? 3 : 1} /> : c === 2 ? <rect x={x - size} y={y - size} width={2 * size} height={2 * size} fill={fill} stroke={selected ? 'white' : fill} strokeWidth={selected ? 3 : 1} /> : <circle cx={x} cy={y} r={size} fill={fill} stroke={selected ? 'white' : fill} strokeWidth={selected ? 3 : 1} />;
}
export function ClassLegend({
  three = false
}) {
  return <p className="nb-key">
    <span style={{
      color: classColors[0]
    }}>● class 0</span>
    <span style={{
      color: classColors[1]
    }}>▲ class 1</span>
    {three && <span style={{
      color: classColors[2]
    }}>■ class 2</span>}
    <span>White outline: selected operation</span>
  </p>;
}
// Short teaching tables stack each row as labelled values when the natural table is
// wider than the column; only record tables marked `scroll` keep a scrolling region.
function useStackWhenWide(box, enabled) {
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || !enabled) return undefined;
    let width = -1;
    const check = () => {
      const table = element.querySelector('table');
      if (!table) return;
      table.classList.remove('is-stacked');
      table.classList.toggle('is-stacked', table.scrollWidth > element.clientWidth + 1);
    };
    check();
    if (!('ResizeObserver' in window)) return undefined;
    const observer = new ResizeObserver(entries => {
      const next = Math.round(entries[0].contentRect.width);
      if (next === width) return;
      width = next;
      check();
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
}
export function Table({
  caption,
  headers,
  rows,
  scroll = false
}) {
  const box = useRef(null);
  useStackWhenWide(box, !scroll);
  const captionId = useId();
  return <>
  {scroll && <p className="nb-table-caption" id={captionId}>{caption}</p>}
  <div ref={box} className={'nb-table-pan' + (scroll ? ' nb-table-pan--scroll' : '')} tabIndex={scroll ? 0 : undefined} role={scroll ? 'region' : undefined} aria-labelledby={scroll ? captionId : undefined}>
    <table aria-labelledby={scroll ? captionId : undefined}>
      {!scroll && <caption>
        {caption}
      </caption>}
      <thead>
        <tr>
          {headers.map((x, j) => <th scope="col" key={j}>
            {x}
          </th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => <tr key={i}>
          {row.map((x, j) => j === 0 ? <th scope="row" key={j}>
            <span className="nb-cell-label" aria-hidden="true">{headers[0]}: </span>{x}
          </th> : <td key={j}>
            <span className="nb-cell-label" aria-hidden="true">{headers[j]}: </span>{x}
          </td>)}
        </tr>)}
      </tbody>
    </table>
  </div>
  </>;
}
export function Result({
  children
}) {
  return <div className="nb-result" aria-live="polite">
    {children}
  </div>;
}
export function Probability({
  values,
  labels
}) {
  if (!values) return <p>No posterior exists: every class gives this known event zero likelihood.</p>;
  return <div className="nb-probabilities">
    {values.map((p, c) => <div key={c}>
      <span style={{
        color: classColors[c]
      }}>{labels?.[c] || `class ${c}`}: {f(p)}</span>
      <div className="nb-probability-track">
        <span style={{
          width: `${100 * p}%`,
          background: classColors[c]
        }} />
      </div>
    </div>)}
  </div>;
}
export function Axis({
  x = 60,
  y = 270,
  width = 340,
  height = 210,
  xlabel,
  ylabel,
  xTicks = [0, .25, .5, .75, 1],
  yTicks = [0, .25, .5, .75, 1],
  xmin = 0,
  xmax = 1,
  ymin = 0,
  ymax = 1
}) {
  return <>
    <line x1={x} y1={y} x2={x + width} y2={y} stroke="#bbb" />
    <line x1={x} y1={y} x2={x} y2={y - height} stroke="#bbb" />
    {xTicks.map(t => <g key={t}>
      <line x1={x + width * (t - xmin) / (xmax - xmin)} y1={y} x2={x + width * (t - xmin) / (xmax - xmin)} y2={y + 5} stroke="#bbb" />
      <Text x={x + width * (t - xmin) / (xmax - xmin)} y={y + 23} anchor="middle">
        {f(t, 3)}
      </Text>
    </g>)}
    {yTicks.map(t => <Text key={t} x={x - 10} y={y - height * (t - ymin) / (ymax - ymin) + 5} anchor="end">
      {f(t, 3)}
    </Text>)}
    {xlabel && <Text x={x + width / 2} y={y + 49} anchor="middle">
      {xlabel}
    </Text>}
    {ylabel && <Text x={x} y={y - height - 12}>
      {ylabel}
    </Text>}
  </>;
}
export const pathFor = (points, x, y) => points.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])},${y(p[1])}`).join(' ');

// Explicit input/output objects for this lesson's fitting and inference circuits.
export function Port({ x, y, width = 180, lines, color = '#93939c', textColor, dashed = false }) {
  const height = 18 + lines.length * 24;
  return <g data-nb-port="true">
    <rect x={x} y={y} width={width} height={height} fill="none" stroke={color}
      strokeDasharray={dashed ? '5 4' : undefined} />
    {lines.map((line, index) => <Text key={index} x={x + 10} y={y + 27 + index * 24} color={textColor || color}>{line}</Text>)}
  </g>;
}
export const portHeight = lines => 18 + lines * 24;

// A stack of record rows: an ID cell, feature cells and a separate target cell.
export function RecordStack({ x, y, rows, label, headers = ['ID', 'free', 'money', 'target'], colors = ['currentColor', '#b79cff', '#78d3ea'] }) {
  const cell = [64, 72, 72],
    gap = 18,
    target = 96,
    left = [x, x + cell[0], x + cell[0] + cell[1]],
    targetX = x + cell[0] + cell[1] + cell[2] + gap;
  return <g data-nb-record-stack="true">
    {label && <Text x={x} y={y - 12}>{label}</Text>}
    {headers.slice(0, 3).map((title, index) => <Text key={title} x={left[index] + 8} y={y + 18}>{title}</Text>)}
    <Text x={targetX + 8} y={y + 18}>{headers[3]}</Text>
    {rows.map((row, index) => <g key={row[0] + index}>
      {row.slice(0, 3).map((value, column) => <g key={column}>
        <rect x={left[column]} y={y + 28 + index * 36} width={cell[column]} height={36} fill="none" stroke="#757580" />
        <Text x={left[column] + 8} y={y + 52 + index * 36} color={colors[column]}>{value}</Text>
      </g>)}
      <rect x={targetX} y={y + 28 + index * 36} width={target} height={36} fill="none" stroke={row[3] === '?' ? 'white' : '#757580'} />
      <Text x={targetX + 8} y={y + 52 + index * 36} color={row[3] === '?' ? 'white' : 'currentColor'}>{row[3]}</Text>
    </g>)}
  </g>;
}
export const recordStackGeometry = (x, y, rows) => ({
  featureCentre: x + 104,
  targetCentre: x + 64 + 72 + 72 + 18 + 48,
  bottom: y + 28 + rows * 36,
  right: x + 64 + 72 + 72 + 18 + 96
});

// Plain-text mathematical notation with real subscripts and superscripts.
// "θ_cj" → θ<sub>cj</sub>; "10^−9" → 10<sup>−9</sup>; "e^{z_j}" nests.
function parseSymbol(text, start = 0, stop = null) {
  const out = [];
  let i = start,
    plain = '';
  const flush = () => {
    if (plain) out.push(plain);
    plain = '';
  };
  const group = j => {
    let depth = 0;
    for (let k = j; k < text.length; k++) {
      if (text[k] === '{') depth++;
      else if (text[k] === '}' && --depth === 0) return k;
    }
    return text.length - 1;
  };
  while (i < text.length && text[i] !== stop) {
    const ch = text[i];
    if ((ch === '_' || ch === '^') && i + 1 < text.length) {
      let inner, next;
      if (text[i + 1] === '{') {
        const end = group(i + 1);
        inner = parseSymbol(text.slice(i + 2, end));
        next = end + 1;
      } else {
        const pattern = ch === '_' ? /^[A-Za-z0-9]+/ : /^[−+]?[\p{L}\p{N}]*/u;
        const match = text.slice(i + 1).match(pattern);
        const token = match ? match[0] : '';
        if (!token) {
          plain += ch;
          i++;
          continue;
        }
        let rest = i + 1 + token.length;
        inner = [token];
        // A subscript directly inside a superscript (θ_j^x_j) stays nested.
        if (ch === '^' && text[rest] === '_') {
          const m2 = text.slice(rest + 1).match(/^[A-Za-z0-9]+/);
          if (m2) {
            inner = [token, <sub key="n">{m2[0]}</sub>];
            rest += 1 + m2[0].length;
          }
        }
        next = rest;
      }
      flush();
      out.push(ch === '_' ? <sub key={out.length}>{inner}</sub> : <sup key={out.length}>{inner}</sup>);
      i = next;
      continue;
    }
    plain += ch;
    i++;
    if ((ch === '=' || ch === '+') && i > 1 && i < text.length) {
      flush();
      out.push(<wbr key={'w' + out.length} />);
    }
  }
  flush();
  return out;
}
export function Sym({ children }) {
  return <span className="nb-sym">{parseSymbol(String(children))}</span>;
}
