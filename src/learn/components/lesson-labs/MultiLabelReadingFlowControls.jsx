import { Children, cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { FlowControls, FlowReadout as SharedFlowReadout } from './LessonFlow.jsx';
import './multilabel-reading-flow.css';

export { FlowControls };

/*
 * Notation. Lesson strings write a subscript as x_j, x_ij or x_{…}. The walker below renders
 * it as a real subscript: <sub> in HTML text and a shifted <tspan> inside SVG text. Code,
 * options and titles are left untouched. A lowercase word joined to another lowercase word
 * (zero_division, max_depth) is an identifier, not notation, and stays as written.
 */
const SUBSCRIPT = /_/;

function closingBrace(text, open) {
  let depth = 0;
  for (let index = open; index < text.length; index += 1) {
    if (text[index] === '{') depth += 1;
    else if (text[index] === '}') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function notateString(text, svg, keyPrefix = 'n') {
  const out = [];
  let buffer = '';
  let index = 0;
  let count = 0;
  while (index < text.length) {
    const character = text[index];
    if (character === '_' && index > 0 && /\S/.test(text[index - 1])) {
      const before = /([A-Za-z]+)$/.exec(text.slice(0, index))?.[1] || '';
      let sub = null;
      let end = index + 1;
      let braced = false;
      if (text[index + 1] === '{') {
        const close = closingBrace(text, index + 1);
        if (close > 0) {
          sub = text.slice(index + 2, close);
          end = close + 1;
          braced = true;
        }
      } else {
        const match = /^(?:[A-Za-z0-9]+|[α-ωΑ-Ω]+)/.exec(text.slice(index + 1));
        if (match) {
          sub = match[0];
          end = index + 1 + match[0].length;
        }
      }
      const identifier = !braced && before.length >= 2 && /^[a-z]+$/.test(before) && /^[a-z]{2,}/.test(sub || '');
      if (sub !== null && !identifier) {
        if (buffer) out.push(buffer);
        buffer = '';
        const key = `${keyPrefix}-${count += 1}`;
        const inner = notateString(sub, svg, key);
        out.push(svg
          ? <tspan key={key} className="mlf-sub" baselineShift="sub">{inner}</tspan>
          : <sub key={key}>{inner}</sub>);
        index = end;
        continue;
      }
    }
    buffer += character;
    index += 1;
  }
  if (buffer) out.push(buffer);
  return out.length === 1 ? out[0] : out;
}

const untouched = new Set(['code', 'pre', 'option', 'title', 'select', 'textarea', 'input', 'style', 'script']);

export function notateTree(node, svg = false) {
  if (typeof node === 'string') return SUBSCRIPT.test(node) ? notateString(node, svg) : node;
  if (Array.isArray(node)) return Children.map(node, child => notateTree(child, svg));
  if (!isValidElement(node)) return node;
  if (typeof node.type === 'string' && untouched.has(node.type)) return node;
  if (node.type?.mlfNotated) return node;
  const children = node.props?.children;
  if (children === undefined || children === null || typeof children === 'function') return node;
  const inner = svg || node.type === 'svg' || node.type === 'text';
  const next = Children.map(children, child => notateTree(child, inner));
  return cloneElement(node, undefined, ...(Array.isArray(next) ? next : [next]));
}

export function Notation({ children }) {
  return <>{notateTree(children)}</>;
}

export function FlowReadout({ children, ...attributes }) {
  return <SharedFlowReadout {...attributes}>{notateTree(children)}</SharedFlowReadout>;
}

/** A recorded value printed in full (a long float or a JSON setting list) for a table cell. Long
 * decimals are grouped in threes with thin spaces and a list may break after each comma or JSON key, so a
 * narrow stacked cell wraps between groups or settings instead of splitting a digit run or a word. */
export function longValue(value) {
  const text = String(value).replace(/\.(\d{7,})/g, (match, digits) => '.' + digits.replace(/(\d{3})(?=\d)/g, '$1\u2009'));
  if (!text.includes(',')) return text;
  return text.split(/(?<=,)|(?<=":)/).flatMap((part, i) => (i ? [<wbr key={i} />, part] : [part]));
}

export function multilabelNumber(value, digits = 6) {
  if (value === null || value === undefined) return 'unsupported';
  if (!Number.isFinite(value)) return String(value);
  if (value !== 0 && (Math.abs(value) < 1e-5 || Math.abs(value) >= 1e7)) return value.toExponential(3).replace(/-/g, '−');
  return Number(value.toFixed(digits)).toString().replace(/-/g, '−');
}

export function MultiLabelFigure({ job, description, children }) {
  return <figure className="mlf-figure" data-multilabel-job={job} aria-label={description}>
    {notateTree(children)}
  </figure>;
}

export function MultiLabelScroll({ title, kind = 'drawing', children }) {
  const region = useRef(null);
  const instruction = useId();
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const element = region.current;
    const measure = () => setOverflow(element.scrollWidth > element.clientWidth + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [children]);
  return <div className="mlf-scroll-object">
    <div ref={region} className={kind === 'table' ? 'mlf-table-scroll' : 'mlf-canvas-scroll'}
      tabIndex={overflow ? 0 : undefined} role="region" aria-label={title} aria-describedby={overflow ? instruction : undefined}>
      {children}
    </div>
    {overflow && <p className="mlf-pan-cue" id={instruction}>Pan horizontally to read the complete {kind}. Keyboard: focus this region, then use the left and right arrow keys.</p>}
  </div>;
}

/*
 * Drawings fit the reading column. Every label must render at 12 CSS px or larger, so a
 * drawing that would shrink below that is cut into stacked bands at empty columns of the
 * drawing (never through a label, node or box) and read top to bottom. The cut points come
 * from the drawing's own measured marks, so lab states that move labels are re-measured.
 */
const MIN_LABEL_PX = 12.15;
const shapeSelector = 'text, circle, ellipse, rect, path, line, polyline, polygon';

function textSegments(node, out = []) {
  node.childNodes.forEach(child => {
    if (child.nodeType === 3) out.push({ text: child.textContent });
    else if (child.classList?.contains('mlf-sub')) out.push({ text: child.textContent, sub: true });
    else textSegments(child, out);
  });
  return out;
}

function measureDrawing(svg) {
  const items = [];
  let minFont = Infinity;
  const texts = [...svg.querySelectorAll('text')];
  svg.querySelectorAll(shapeSelector).forEach(element => {
    if (element.closest('defs, pattern, marker, clipPath')) return;
    let box;
    try { box = element.getBBox(); } catch { return; }
    if (!box || (box.width === 0 && box.height === 0)) return;
    const matrix = element.getCTM();
    const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]
      .map(([x, y]) => matrix ? [matrix.a * x + matrix.c * y + matrix.e, matrix.b * x + matrix.d * y + matrix.f] : [x, y]);
    const xs = corners.map(point => point[0]);
    const ys = corners.map(point => point[1]);
    const tag = element.tagName.toLowerCase();
    const item = { tag, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    if (tag === 'text') {
      item.textIndex = texts.indexOf(element);
      item.segments = textSegments(element);
      const fill = getComputedStyle(element).fill;
      item.color = fill && fill !== 'rgb(236, 232, 239)' ? fill : undefined;
    }
    items.push(item);
  });
  svg.querySelectorAll('text, tspan').forEach(element => {
    if (!element.textContent.trim()) return;
    const size = parseFloat(getComputedStyle(element).fontSize);
    if (Number.isFinite(size)) minFont = Math.min(minFont, size);
  });
  return { items, minFont: Number.isFinite(minFont) ? minFont : 18 };
}

function solid(item, width) {
  if (item.tag === 'text') return 6;
  if (item.tag === 'circle' || item.tag === 'ellipse' || item.tag === 'polygon') return 3;
  if (item.tag === 'rect' && item.x1 - item.x0 < width * .45) return -.5;
  return null;
}

function planLayout(measure, width, height, columnPx, rootPx, hints = [], bands = null) {
  const { minFont } = measure;
  let { items } = measure;
  if (!items.length || !columnPx) return null;
  const natural = rootPx / 16;
  const limit = columnPx * minFont / MIN_LABEL_PX;
  // Sentences are read as HTML notes rather than drawn: a long line set from the left margin,
  // or any text too wide to fit one band of the current column.
  const long = items.filter(item => item.tag === 'text' &&
    ((item.x0 < 40 && item.x1 - item.x0 > 380) || item.x1 - item.x0 > Math.min(560, limit * .92)));
  items = items.filter(item => !long.includes(item));
  if (!items.length) return null;
  const left = Math.min(0, ...items.map(item => item.x0)) - 2;
  const right = Math.max(width, ...items.map(item => item.x1)) + 2;
  const top = Math.min(...items.map(item => item.y0)) - 6;
  const bottom = Math.max(...items.map(item => item.y1)) + 6;
  const moved = long.map(item => item.textIndex);
  const notes = long.map(item => ({ segments: item.segments, color: item.color, before: item.y1 <= top + 8 }));
  const fullWidth = right - left;
  const fullScale = Math.min(columnPx / fullWidth, natural);
  if (minFont * fullScale >= MIN_LABEL_PX) return { panels: [{ x: left, y: top, w: fullWidth, h: bottom - top }], moved, notes };
  if (bands) return withScale({ panels: bands.map(([x, y, w, h]) => ({ x, y, w, h })), moved, notes }, columnPx, natural);
  const mergedBlocks = scale => {
    const blocks = items.map(item => {
      const pad = solid(item, width);
      return pad === null ? null : [item.x0 - pad * scale, item.x1 + pad * scale];
    }).filter(Boolean).sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const block of blocks) {
      const last = merged[merged.length - 1];
      if (last && block[0] < last[1]) last[1] = Math.max(last[1], block[1]);
      else merged.push([...block]);
    }
    return merged;
  };
  // Prefer a roomy gap; if marks are dense, any gap between whole labels and boxes will do.
  const passes = [mergedBlocks(1), mergedBlocks(.25)];
  const findCut = (merged, low, high, ideal) => {
    const gaps = [[left, merged.length ? merged[0][0] : right]];
    merged.forEach((block, index) => gaps.push([block[1], index + 1 < merged.length ? merged[index + 1][0] : right]));
    const candidates = [];
    for (const [g0, g1] of gaps) {
      const a = Math.max(g0, low);
      const b = Math.min(g1, high);
      if (a <= b) candidates.push(Math.min(Math.max(ideal, a), b));
    }
    return candidates.sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))[0];
  };
  const cuts = [];
  let position = left;
  while (right - position > limit) {
    const remaining = Math.ceil((right - position) / limit);
    const ideal = position + (right - position) / remaining;
    const high = position + limit;
    // A hinted cut is skipped when the current text (a live readout can grow) runs across it.
    const hinted = hints.filter(hint => hint > position + 24 && hint <= high &&
      !items.some(item => item.tag === 'text' && item.x0 - 2 < hint && item.x1 + 2 > hint));
    let cut = hinted.length ? Math.max(...hinted) : undefined;
    for (const merged of cut === undefined ? passes : []) {
      cut = findCut(merged, position + limit * .2, high, ideal) ?? findCut(merged, position + 24, high, ideal);
      if (cut !== undefined) break;
    }
    if (cut === undefined) cut = high;
    cuts.push(cut);
    position = cut;
  }
  const edges = [left, ...cuts, right];
  const panels = [];
  for (let index = 0; index + 1 < edges.length; index += 1) {
    const a = edges[index];
    const b = edges[index + 1];
    const touching = items.filter(item => item.x1 > a + .5 && item.x0 < b - .5);
    const y0 = Math.max(top, Math.min(...touching.map(item => item.y0)) - 8);
    const y1 = Math.min(bottom, Math.max(...touching.map(item => item.y1)) + 8);
    if (!touching.length) continue;
    panels.push({ x: a, y: y0, w: b - a, h: y1 - y0 });
  }
  return withScale({ panels, moved, notes }, columnPx, natural);
}

// Stacked bands share one scale so a label has the same size in every band.
function withScale(layout, columnPx, natural) {
  const scale = Math.min(natural, ...layout.panels.map(panel => columnPx / panel.w));
  return { ...layout, scale };
}

function sameLayout(a, b) {
  if (!a || !b || a.panels.length !== b.panels.length) return false;
  if (JSON.stringify([a.moved, a.notes, a.scale]) !== JSON.stringify([b.moved, b.notes, b.scale])) return false;
  return a.panels.every((panel, index) => ['x', 'y', 'w', 'h'].every(key => Math.abs(panel[key] - b.panels[index][key]) < .5));
}

export function MultiLabelCanvas({ width = 600, height = 240, title, cuts = [], bands = null, children }) {
  const id = useId();
  const host = useRef(null);
  const probe = useRef(null);
  const [layout, setLayout] = useState(null);
  const [columnPx, setColumnPx] = useState(0);
  const [fontsReady, setFontsReady] = useState(0);
  const drawing = notateTree(children, true);

  useEffect(() => {
    const element = host.current;
    const observer = new ResizeObserver(() => setColumnPx(element.clientWidth));
    observer.observe(element);
    setColumnPx(element.clientWidth);
    let live = true;
    document.fonts?.ready.then(() => { if (live) setFontsReady(value => value + 1); });
    const loaded = () => setFontsReady(value => value + 1);
    document.fonts?.addEventListener?.('loadingdone', loaded);
    return () => {
      live = false;
      observer.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', loaded);
    };
  }, []);

  useLayoutEffect(() => {
    if (!probe.current || !columnPx) return;
    const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const next = planLayout(measureDrawing(probe.current), width, height, columnPx, rootPx, cuts, bands);
    if (next && !sameLayout(next, layout)) setLayout(next);
    const moved = new Set(layout?.moved || []);
    host.current.querySelectorAll(':scope > svg').forEach(svg => {
      svg.querySelectorAll('text').forEach((text, index) => { text.style.display = moved.has(index) ? 'none' : ''; });
    });
  });

  const panels = layout?.panels || [{ x: 0, y: 0, w: width, h: height }];
  const stacked = panels.length > 1;
  const note = (item, index) => <p key={index} className="mlf-canvas-note" style={item.color ? { color: item.color } : undefined}>
    {item.segments.map((segment, part) => segment.sub ? <sub key={part}>{segment.text}</sub> : <span key={part}>{segment.text}</span>)}
  </p>;
  return <div ref={host} className="mlf-canvas-flow" data-mlf-panels={panels.length} data-fonts={fontsReady}>
    {(layout?.notes || []).filter(item => item.before).map(note)}
    {panels.map((panel, index) => <svg key={index} className="mlf-canvas" data-mlf-panel={index}
      role={index === 0 ? 'img' : undefined} aria-hidden={index === 0 ? undefined : 'true'}
      aria-labelledby={index === 0 ? id : undefined}
      viewBox={`${panel.x} ${panel.y} ${panel.w} ${panel.h}`}
      style={{ width: layout?.scale ? `${panel.w * layout.scale}px` : `${panel.w / 16}rem` }}>
      {index === 0 && <title id={id}>{stacked ? `${title} (drawn in ${panels.length} stacked bands, read top to bottom)` : title}</title>}
      {drawing}
    </svg>)}
    {(layout?.notes || []).filter(item => !item.before).map(note)}
    <div className="mlf-canvas-probe" aria-hidden="true">
      <svg ref={probe} className="mlf-canvas" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {drawing}
      </svg>
    </div>
  </div>;
}

MultiLabelCanvas.mlfNotated = true;
FlowReadout.mlfNotated = true;

function quantityLabel(label) {
  return typeof label === 'string' ? notateTree(label) : label;
}

function plainLabel(label) {
  return typeof label === 'string' ? label.replace(/_\{([^}]*)\}|_([A-Za-z0-9]+)/g, ' $1$2') : 'value';
}

export function MultiLabelQuantity({ label, value, onChange, min, max, step = .1, integer = false, revision = 0 }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');
  const previous = useRef({ value, revision });
  const spoken = plainLabel(label);
  useEffect(() => {
    if (value !== previous.current.value || revision !== previous.current.revision) {
      setDraft(String(value));
      setError('');
    }
    previous.current = { value, revision };
  }, [value, revision]);
  const change = next => {
    setDraft(String(next));
    setError('');
    onChange(next);
  };
  const edit = text => {
    setDraft(text);
    const complete = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text.trim());
    const next = Number(text);
    if (!complete || !Number.isFinite(next) || next < min || next > max || (integer && !Number.isInteger(next))) {
      setError(`Enter ${integer ? 'an integer' : 'a finite number'} from ${min} to ${max}. The drawing is labelled by the last valid value.`);
      return;
    }
    setError('');
    onChange(next);
  };
  return <fieldset className="mlf-quantity">
    <legend>{quantityLabel(label)} <output>{multilabelNumber(value)}</output></legend>
    <input type="range" aria-label={`${spoken}: slider`} min={min} max={max}
      step={integer ? 1 : 'any'} value={value} onChange={event => change(Number(event.target.value))}
      onKeyDown={event => {
        if (integer || !['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const direction = ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 1;
        const next = event.key === 'Home' ? min : event.key === 'End' ? max : Math.min(max, Math.max(min, value + direction * step));
        change(Number(next.toFixed(10)));
      }} />
    <div className="mlf-exact">
      <label htmlFor={id}>Exact value</label>
      <input id={id} type="text" inputMode="decimal" value={draft} aria-label={`${spoken}: exact value`}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        onChange={event => edit(event.target.value)} />
    </div>
    {error && <span className="mlf-error" id={`${id}-error`} role="alert">{error}</span>}
  </fieldset>;
}

export function MultiLabelVector({ label, values, onChange, min, max, revision = 0, integer = false }) {
  const id = useId();
  const serialized = values.join(', ');
  const [draft, setDraft] = useState(serialized);
  const [error, setError] = useState('');
  const previous = useRef({ serialized, revision });
  useEffect(() => {
    if (serialized !== previous.current.serialized || revision !== previous.current.revision) {
      setDraft(serialized);
      setError('');
    }
    previous.current = { serialized, revision };
  }, [serialized, revision]);
  return <fieldset className="mlf-quantity">
    <legend>{quantityLabel(label)}</legend>
    <label htmlFor={id}>Exactly {values.length} comma-separated values, from {min} to {max}</label>
    <input id={id} type="text" value={draft} aria-label={plainLabel(label)} aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined} onChange={event => {
        const text = event.target.value;
        setDraft(text);
        const fields = text.split(',').map(field => field.trim());
        const numbers = fields.map(Number);
        const complete = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
        if (fields.length !== values.length || fields.some(field => !complete.test(field)) ||
          numbers.some(number => !Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number)))) {
          setError(`Use ${values.length} ${integer ? 'integer' : 'finite'} values from ${min} to ${max}. The displayed vector is the last valid entry.`);
          return;
        }
        setError('');
        onChange(numbers);
      }} />
    {error && <span className="mlf-error" role="alert" id={`${id}-error`}>{error}</span>}
  </fieldset>;
}

/*
 * Tables never scroll sideways. Cells wrap first; if the natural table is still wider than the
 * column, every row is read as a labelled card ("header: value"). A long record table shows a
 * bounded excerpt with its full row count and a button that reveals every row.
 */
const EXCERPT_ROWS = 6;
const LONG_TABLE_ROWS = 10;

function labelTableCells(table) {
  const headerRow = table.querySelector('thead tr:last-child');
  if (!headerRow) return;
  const names = [];
  [...headerRow.children].forEach(cell => {
    for (let index = 0; index < (cell.colSpan || 1); index += 1) names.push(cell.textContent.trim());
  });
  table.querySelectorAll('tbody tr').forEach(row => {
    let column = 0;
    [...row.children].forEach(cell => {
      cell.dataset.label = names[column] || '';
      column += cell.colSpan || 1;
    });
  });
}

export function useFittedTable(box) {
  const fit = useRef(() => {});
  fit.current = () => {
    const element = box.current;
    const table = element?.querySelector('table');
    if (!table) return;
    labelTableCells(table);
    table.classList.remove('is-stacked');
    table.classList.toggle('is-stacked', table.scrollWidth > element.clientWidth + 1);
  };
  useLayoutEffect(() => fit.current());
  useEffect(() => {
    const element = box.current;
    if (!element || !('ResizeObserver' in window)) return undefined;
    let width = -1;
    const observer = new ResizeObserver(entries => {
      const next = Math.round(entries[0].contentRect.width);
      if (next === width) return;
      width = next;
      fit.current();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [box]);
}

// A live caption announces changes, for tables whose caption carries the lab's readout.
// A long table's excerpt also keeps the row marked aria-current (the inspected row).
export function MultiLabelTable({ caption, live = false, children }) {
  const box = useRef(null);
  const [rowCount, setRowCount] = useState(0);
  const [currentRow, setCurrentRow] = useState(-1);
  const [expanded, setExpanded] = useState(false);
  useFittedTable(box);
  useLayoutEffect(() => {
    const rows = [...(box.current?.querySelectorAll('table > tbody > tr') || [])];
    if (rows.length !== rowCount) setRowCount(rows.length);
    const current = rows.findIndex(row => row.getAttribute('aria-current') === 'true');
    if (current !== currentRow) setCurrentRow(current);
  });
  const long = rowCount > LONG_TABLE_ROWS;
  const excerpt = long && !expanded;
  const extra = excerpt && currentRow >= EXCERPT_ROWS;
  return <div className="mlf-table-object">
    <div ref={box} className={`mlf-table-fit${excerpt ? ' is-excerpt' : ''}`}>
      <table><caption aria-live={live ? 'polite' : undefined}>{notateTree(caption)}</caption>{notateTree(children)}</table>
    </div>
    {long && <p className="mlf-table-count">
      {excerpt ? `Showing the first ${EXCERPT_ROWS} of ${rowCount} rows${extra ? ' and the inspected row' : ''}. ` : `Showing all ${rowCount} rows. `}
      <button type="button" className="mlf-table-toggle" aria-expanded={!excerpt} onClick={() => setExpanded(value => !value)}>
        {excerpt ? `Show all ${rowCount} rows` : `Show only the first ${EXCERPT_ROWS} rows`}
      </button>
    </p>}
  </div>;
}
MultiLabelTable.mlfNotated = true;

export function MultiLabelFitTable({ children }) {
  const box = useRef(null);
  useFittedTable(box);
  return <div ref={box} className="mlf-table-fit">{children}</div>;
}
