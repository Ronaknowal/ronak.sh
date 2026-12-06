import { useLayoutEffect, useRef, useState } from 'react';
import './state-space-flow.css';

const isEmpty = cell => cell === '' || cell === null || cell === undefined;
const signature = rows => rows.map(row => row.map(cell => typeof cell === 'object' ? '·' : String(cell)).join('|')).join('/');

// Cells wrap first. If the table still does not fit its column, every row becomes a
// labelled card, so no table scrolls sideways. Long tables start as a bounded excerpt.
export default function StateTable({
  caption,
  headers,
  rows,
  limit = 12
}) {
  const ref = useRef(null);
  const [mode, setMode] = useState('table'),
    [width, setWidth] = useState(0),
    [open, setOpen] = useState(false);
  const long = rows.length > limit + 2,
    shown = long && !open ? rows.slice(0, limit) : rows,
    key = signature(shown);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => setWidth(ref.current ? ref.current.clientWidth : 0));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    setMode('table');
  }, [width, key]);
  useLayoutEffect(() => {
    const table = mode === 'table' && ref.current?.querySelector('table');
    if (table && table.scrollWidth > ref.current.clientWidth + 1) setMode('cards');
  }, [mode, width, key]);
  const show = cell => isEmpty(cell) ? '—' : cell;
  return <div ref={ref} className="state-table">
    {long && <p className="state-table-more"><span>{open ? `All ${rows.length} rows shown.` : `Showing ${limit} of ${rows.length} rows.`}</span>{' '}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? `Show the first ${limit}` : `Show all ${rows.length}`}</button></p>}
    {mode === 'table' ? <table><caption>{caption}</caption>
      <thead><tr>{headers.map((header, i) => <th key={i} scope="col">{header}</th>)}</tr></thead>
      <tbody>{shown.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th key={j} scope="row">{show(cell)}</th> : <td key={j}>{show(cell)}</td>)}</tr>)}</tbody>
    </table> : <><p className="state-table-caption">{caption}</p>
      <ul>{shown.map((row, i) => <li key={i}><dl>{row.map((cell, j) => <div key={j}><dt>{headers[j]}</dt><dd>{show(cell)}</dd></div>)}</dl></li>)}</ul></>}
  </div>;
}
