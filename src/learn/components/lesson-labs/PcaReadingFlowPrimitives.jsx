import { useId, useLayoutEffect, useRef, useState } from 'react';
import { formatNumber, recordColors, recordNames } from "../../data/pca-geometry.js";
import { FileName } from '../content/FileName.jsx';
import './pca-reading-flow.css';

export function useNumericDrafts(initialValues, domains, onCommit, validate) {
  const [values, setValues] = useState(initialValues);
  const [drafts, setDrafts] = useState(initialValues.map(String));
  const [statuses, setStatuses] = useState(initialValues.map(() => ''));

  function edit(index, text) {
    setDrafts(previous => previous.map((value, i) => i === index ? text : value));
    const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
    const numeric = decimal.test(text.trim()) ? Number(text) : NaN;
    const domain = domains[index];
    const inDomain = Number.isFinite(numeric) && numeric >= domain[0] &&
      numeric <= domain[1] && (!domain[2] || Number.isInteger(numeric));
    const nextValues = values.map((value, i) => i === index ? numeric : value);
    const dependentError = inDomain ? validate?.(nextValues) : null;
    const valid = inDomain && !dependentError;
    setStatuses(previous => previous.map((value, i) => i === index ?
      (valid ? '' : dependentError ?? `Enter ${domain[2] ? 'an integer' : 'a number'} from ${domain[0]} to ${domain[1]}; the drawing keeps the last valid value.`) : value));
    if (valid) {
      setValues(previous => previous.map((value, i) => i === index ? numeric : value));
      onCommit?.(index, numeric);
    }
  }

  function reset() {
    setValues(initialValues);
    setDrafts(initialValues.map(String));
    setStatuses(initialValues.map(() => ''));
  }

  function restore(nextValues) {
    setValues(nextValues);
    setDrafts(nextValues.map(String));
    setStatuses(nextValues.map(() => ''));
  }

  return { values, drafts, statuses, edit, reset, restore };
}

// A real number input: the browser and assistive technology see the same bounds
// that the visible range note states.
export function NumberField({ state, index, label, min, max, step = 'any' }) {
  const id = useId();
  return <label className="pca-number-field" htmlFor={id}>
    <span id={`${id}-label`}>{label}</span>
    <input id={id} type="number" inputMode="decimal" value={state.drafts[index]}
      min={min} max={max} step={step}
      aria-labelledby={`${id}-label`}
      aria-invalid={Boolean(state.statuses[index])}
      aria-describedby={`${id}-range${state.statuses[index] ? ` ${id}-status` : ''}`}
      onChange={event => state.edit(index, event.target.value)} />
    <small id={`${id}-range`}>{formatNumber(min)} ≤ value ≤ {formatNumber(max)}{step === 1 ? '; whole numbers' : ''}</small>
    {state.statuses[index] && <span id={`${id}-status`} className="pca-status"
      role="status">{state.statuses[index]}</span>}
  </label>;
}

export function Controls({ children, onReset }) {
  return <div className="pca-controls">
    {children}
    <button type="button" onClick={onReset}>Reset</button>
  </div>;
}

export function Figure({ job, title, description, children, caption }) {
  const id = useId();
  return <figure className="pca-mechanism" data-pca-job={job}
    aria-labelledby={`${id}-caption`}>
    <span className="pca-sr-only">{title}. {description}</span>
    {children}
    <figcaption id={`${id}-caption`}>{caption}</figcaption>
  </figure>;
}

// Drawings scale down with the column (never wider than their natural size);
// every drawing is composed at most about 370 units wide so 14-unit labels stay
// legible in an eleven-em column.
export function Drawing({ title, description, height = 320, width = 360, children }) {
  const id = useId();
  return <div className="pca-drawing-frame">
    <svg className="pca-drawing" viewBox={`0 0 ${width} ${height}`}
      style={{ '--pca-drawing-width': `${width / 16}rem`,
        '--pca-drawing-cap': height <= 1.3 * width ? `${(55 * width / height).toFixed(2)}vh` : '9999px' }} role="img"
      aria-labelledby={`${id}-title ${id}-description`}>
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-description`}>{description}</desc>
      {children}
    </svg>
  </div>;
}

// Shared table: cells wrap first; when even wrapped columns cannot fit, each row
// becomes one labelled card. Long tables show a bounded excerpt and a count.
export function DataTable({ caption, columns, rows, rowHeading = 'Row', focusRow = null, excerpt = 6, prefixTitles = true }) {
  const wrapper = useRef(null);
  const table = useRef(null);
  const needed = useRef(0);
  const [cards, setCards] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const long = rows.length > 8;
  const visible = !long || expanded ? rows.map((row, index) => [row, index]) :
    rows.map((row, index) => [row, index]).filter(([, index]) => index < excerpt || index === focusRow);

  useLayoutEffect(() => {
    const element = wrapper.current;
    if (!element) return undefined;
    function check() {
      const available = element.clientWidth;
      if (!cards && table.current) {
        const width = table.current.offsetWidth;
        if (width > available + 1) {
          needed.current = width;
          setCards(true);
        }
      } else if (cards && available >= needed.current) {
        setCards(false);
      }
    }
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    if (table.current) observer.observe(table.current);
    return () => observer.disconnect();
  }, [cards, rows.length, columns.length, expanded]);

  return <div className="pca-table" ref={wrapper}>
    {cards ? <>
      <p className="pca-table-caption">{caption}</p>
      <ul className="pca-cards">
        {visible.map(([row, index]) => <li key={row.key ?? index}
          className={index === focusRow ? 'pca-card pca-card--focus' : 'pca-card'}>
          <p className="pca-card-title" style={row.color ? { color: row.color } : undefined}>
            {prefixTitles ? <>{rowHeading} </> : null}{typeof row.header === 'string' ? <FileName name={row.header} /> : row.header}</p>
          <dl>{columns.map((column, cell) => <div key={cell}>
            <dt>{column}</dt><dd>{row.cells[cell]}</dd>
          </div>)}</dl>
        </li>)}
      </ul>
    </> : <table ref={table}>
      <caption>{caption}</caption>
      <thead><tr><th scope="col">{rowHeading}</th>
        {columns.map((column, cell) => <th key={cell} scope="col">{column}</th>)}
      </tr></thead>
      <tbody>{visible.map(([row, index]) => <tr key={row.key ?? index}
        className={index === focusRow ? 'pca-row--focus' : undefined}>
        <th scope="row" style={row.color ? { color: row.color } : undefined}>{row.header}</th>
        {row.cells.map((value, cell) => <td key={cell} data-sign={row.signs?.[cell]}>{value}</td>)}
      </tr>)}</tbody>
    </table>}
    {long && <p className="pca-table-count">
      {expanded ? `Showing all ${rows.length} rows. ` :
        `Showing ${visible.length} of ${rows.length} rows. `}
      <button type="button" className="pca-table-toggle" aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}>
        {expanded ? 'Show fewer rows' : `Show all ${rows.length} rows`}</button>
    </p>}
  </div>;
}

export function Matrix({ values, label, rowLabels, rowColors, columnLabels, signed = false, exactNumbers = false, focusRow = null }) {
  const width = values[0]?.length ?? columnLabels?.length ?? 0;
  const columns = Array.from({ length: width }, (_, index) => columnLabels?.[index] ?? `Column ${index + 1}`);
  const recordRows = rowLabels?.every(name => recordNames.includes(name));
  const rows = values.map((row, index) => ({
    header: rowLabels?.[index] ?? index + 1,
    color: rowLabels ? rowColors?.[index] ?? recordColors[recordNames.indexOf(rowLabels[index])] : undefined,
    cells: row.map(value => typeof value === 'number' ? exactNumbers ? formatNumber(value, 6) : formatNumber(value) : value),
    signs: signed ? row.map(value => Math.sign(value)) : undefined
  }));
  return <DataTable caption={label} columns={columns} rows={rows}
    rowHeading={recordRows ? 'Record' : 'Row'} focusRow={focusRow} />;
}

export function Records({ records, columns, caption }) {
  const rows = records.map((record, index) => ({
    key: record.id ?? index,
    header: record.id ?? recordNames[index],
    color: recordColors[index % 4],
    cells: columns.map(column => column.read(record))
  }));
  return <DataTable caption={caption} columns={columns.map(column => column.label)} rows={rows} rowHeading="Record" />;
}

// Prose tables from the topic entry: same wrapping and card fallback.
export function TextTable({ caption, headers, rows }) {
  const records = headers[0] === 'Record';
  return <DataTable caption={caption} rowHeading={headers[0]} columns={headers.slice(1)} prefixTitles={records}
    rows={rows.map((row, index) => ({ key: index, header: row[0], cells: row.slice(1),
      color: records ? recordColors[index % 4] : undefined }))} />;
}

export function Arrow({ x1, y1, x2, y2, color = '#d6d6d6', dashed = false }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 7;
  return <g stroke={color} fill="none" strokeWidth="1.7">
    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '5 4' : undefined} />
    <path d={`M${x2 - head * Math.cos(angle - 0.5)},${y2 - head * Math.sin(angle - 0.5)} L${x2},${y2} L${x2 - head * Math.cos(angle + 0.5)},${y2 - head * Math.sin(angle + 0.5)}`} />
  </g>;
}

export function Point({ x, y, label, color, hollow = false, dx = 9, dy = -10, shape, anchor = 'start' }) {
  const identity = shape ?? recordNames.indexOf(label);
  const fill = hollow ? '#171717' : color;
  return <g>
    {identity === 1 ? <path d={`M${x},${y - 6} L${x + 6},${y + 5} L${x - 6},${y + 5} Z`}
      stroke={color} strokeWidth={2} fill={fill} /> :
      identity === 2 ? <rect x={x - 5} y={y - 5} width={10} height={10}
        stroke={color} strokeWidth={2} fill={fill} /> :
        identity === 3 ? <path d={`M${x},${y - 6} L${x + 6},${y} L${x},${y + 6} L${x - 6},${y} Z`}
          stroke={color} strokeWidth={2} fill={fill} /> :
          <circle cx={x} cy={y} r={5} stroke={color} strokeWidth={2} fill={fill} />}
    {label && <text x={x + dx} y={y + dy} fill={color} textAnchor={anchor}>{label}</text>}
  </g>;
}

export function Pair({ values }) {
  return <>({values.map(value => formatNumber(value)).join(', ')})</>;
}

// Readouts of quantities that are exactly zero in exact arithmetic but carry
// floating-point residue print as 0, instead of a misleading 3.9e−31.
export function cleanNumber(value, precision = 7) {
  return Math.abs(value) < 1e-12 ? '0' : formatNumber(value, precision);
}

// ---- Label placement: keep each label off every drawn line, mark and label ----

export function textBox(x, y, text, anchor = 'start', size = 14) {
  const width = String(text).length * size * 0.64;
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  return { x0: left, y0: y - size * 0.92, x1: left + width, y1: y + size * 0.3 };
}

function boxesOverlap(a, b, pad = 1) {
  return a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;
}

function segmentHitsBox([x1, y1, x2, y2], box, pad = 2) {
  const left = box.x0 - pad;
  const right = box.x1 + pad;
  const top = box.y0 - pad;
  const bottom = box.y1 + pad;
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const tests = [[-dx, x1 - left], [dx, right - x1], [-dy, y1 - top], [dy, bottom - y1]];
  for (const [p, q] of tests) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return true;
}

function candidates(x, y, width) {
  const out = [];
  [11, 19, 30, 44, 60].forEach((distance, ring) => {
    const d = distance;
    const diagonal = d * 0.75;
    [
      [x + d, y + 5, 'start'], [x - d, y + 5, 'end'],
      [x, y - d, 'middle'], [x, y + d + 10, 'middle'],
      [x + diagonal, y - diagonal, 'start'], [x - diagonal, y - diagonal, 'end'],
      [x + diagonal, y + diagonal + 9, 'start'], [x - diagonal, y + diagonal + 9, 'end']
    ].forEach(([cx, cy, anchor], order) => out.push({ x: cx, y: cy, anchor, cost: ring * 6 + order * 0.3 }));
  });
  out.push({ x: x - width / 2, y, anchor: 'start', cost: 1e5 });
  return out;
}

// items: [{ x, y, text }] anchors; obstacles: { segments, boxes, points };
// bounds: { x0, y0, x1, y1 }. Returns [{ x, y, anchor, far }].
export function placeLabels(items, obstacles, bounds) {
  const placed = [];
  const fixedBoxes = [...(obstacles.boxes ?? [])];
  const points = obstacles.points ?? [];
  const segments = [...(obstacles.segments ?? [])];
  return items.map(item => {
    const width = String(item.text).length * 14 * 0.64;
    let best = null;
    for (const option of candidates(item.x, item.y, width)) {
      const box = textBox(option.x, option.y, item.text, option.anchor);
      let cost = option.cost;
      if (box.x0 < bounds.x0 || box.x1 > bounds.x1 || box.y0 < bounds.y0 || box.y1 > bounds.y1) cost += 5000;
      for (const segment of segments) if (segmentHitsBox(segment, box)) cost += 400;
      for (const [px, py, radius = 7] of points) {
        if (px > box.x0 - radius && px < box.x1 + radius && py > box.y0 - radius && py < box.y1 + radius) cost += 600;
      }
      for (const other of [...fixedBoxes, ...placed]) if (boxesOverlap(box, other, 2)) cost += 900;
      if (Math.hypot(option.x - item.x, option.y - item.y) > 36) {
        const leader = [item.x, item.y, option.x, option.y - 5];
        for (const other of placed) if (segmentHitsBox(leader, other)) cost += 900;
      }
      if (!best || cost < best.cost) best = { ...option, cost, box };
    }
    placed.push(best.box);
    if (Math.hypot(best.x - item.x, best.y - item.y) > 36) segments.push([item.x, item.y, best.x, best.y - 5]);
    return { x: best.x, y: best.y, anchor: best.anchor, far: Math.hypot(best.x - item.x, best.y - item.y) > 36 };
  });
}
