import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './gaussian-table-readability.css';

// A table keeps its columns while their cells can wrap inside the column. When even
// the narrowest wrapped layout is wider than the column, every row becomes one card
// whose cells carry their column heading. A table longer than twelve rows first shows
// an excerpt with its row count and a button that reveals every row.
export function GaussianTable({ caption, headers, rows, rowHeader = true, excerpt = 8, footer, className = '' }) {
  const wrap = useRef(null), table = useRef(null);
  const [stacked, setStacked] = useState(false), [all, setAll] = useState(false);
  const long = rows.length > 12, shown = long && !all ? rows.slice(0, excerpt) : rows;
  const measure = useCallback(() => {
    const element = table.current, box = wrap.current;
    if (!element || !box) return;
    const was = element.classList.contains('gmm-table-stacked');
    if (was) element.classList.remove('gmm-table-stacked');
    const needed = element.scrollWidth;
    if (was) element.classList.add('gmm-table-stacked');
    const next = needed > box.clientWidth + 1;
    setStacked(prior => prior === next ? prior : next);
  }, []);
  useLayoutEffect(measure);
  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(wrap.current);
    return () => observer.disconnect();
  }, [measure]);
  const label = index => headers && headers[index] !== undefined && headers[index] !== ''
    ? <span className="gmm-cell-label">{headers[index]}: </span> : null;
  const cell = (value, index) => rowHeader && index === 0
    ? <th scope="row" key={index}>{label(index)}{value}</th>
    : <td key={index}>{label(index)}{value}</td>;
  return <div ref={wrap} className={`gmm-table ${className}`.trim()}>
    <table ref={table} className={stacked ? 'gmm-table-stacked' : undefined}>
      <caption>{caption}{long && <span className="gmm-table-count"> · {all ? `all ${rows.length} rows` : `first ${excerpt} of ${rows.length} rows`}</span>}</caption>
      {headers && <thead><tr>{headers.map((heading, index) => <th scope="col" key={index}>{heading}</th>)}</tr></thead>}
      <tbody>{shown.map((row, index) => <tr key={index}>{row.map(cell)}</tr>)}</tbody>
      {footer && <tfoot><tr>{footer.map(cell)}</tr></tfoot>}
    </table>
    {long && <button type="button" className="gmm-table-toggle" aria-expanded={all} onClick={() => setAll(value => !value)}>
      {all ? `Show only the first ${excerpt} rows` : `Show all ${rows.length} rows`}</button>}
  </div>;
}

// Small labelled matrices keep their cells; they never need more than the column.
export function GaussianTableRegion({ children }) {
  return <div className="gmm-table gmm-table-compact">{children}</div>;
}
