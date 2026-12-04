import { Scene, Text, Wire, colors as c } from './SvmReadingFlowDrawing.jsx';

// A labelled box with its name on the first line and its value on the second,
// so arrows can meet any edge without crossing a label.
export function Cell({ x, y, width, label, value, hue = c.neutral, height = 62 }) {
  return <g><rect x={x} y={y} width={width} height={height} rx="2" fill="none" stroke={hue}/>
    <Text x={x + width / 2} y={y + 24} anchor="middle" hue={hue}>{label}</Text>
    {value !== undefined && <Text x={x + width / 2} y={y + 49} anchor="middle" hue={hue}>{value}</Text>}</g>;
}
// Narrow-column dataflow: rows of one to three cells, top to bottom. Equal
// neighbouring counts connect straight down; otherwise every cell feeds every
// cell of the next row. `links` overrides that with [fromIndex, toIndex] pairs.
export function Stack({ label, rows, width = 420, gap = 42, height: cellHeight = 62, top = 12 }) {
  const placed = rows.map((row, r) => {
    const cells = row.cells || row, n = cells.length, w = (width - 20 - (n - 1) * 12) / n;
    return { links: row.links, cells: cells.map((cell, i) => ({ ...cell, x: 10 + i * (w + 12), y: top + r * (cellHeight + gap), w })) };
  });
  const height = top + rows.length * (cellHeight + gap) - gap + 12;
  return <Scene label={label} width={width} height={height}>
    {placed.slice(1).map((row, r) => { const prev = placed[r], links = row.links || (prev.cells.length === row.cells.length ? row.cells.map((_, i) => [i, i]) : prev.cells.flatMap((_, i) => row.cells.map((__, j) => [i, j])));
      return links.map(([i, j]) => { const a = prev.cells[i], b = row.cells[j]; return <Wire key={`${r}-${i}-${j}`} x1={a.x + a.w / 2} y1={a.y + cellHeight} x2={b.x + b.w / 2 + (a.x + a.w / 2 < b.x + b.w / 2 - 4 ? -12 : a.x + a.w / 2 > b.x + b.w / 2 + 4 ? 12 : 0)} y2={b.y - 2} hue={a.hue || c.neutral} arrow/>; }); })}
    {placed.flatMap((row, r) => row.cells.map((cell, i) => <Cell key={`${r}-${i}`} x={cell.x} y={cell.y} width={cell.w} label={cell.label} value={cell.value} hue={cell.hue} height={cellHeight}/>))}
  </Scene>;
}
