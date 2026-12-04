import { useLayoutEffect, useRef, useState } from 'react';
import './dynamic-programming-labs.css';

/* Dynamic-programming drawings. Section vocabulary: docs/teaching/algorithms-data-structures/visual-vocabulary.md.
 * Topic mapping:
 * - a state or table cell is a charcoal box with a sand outline, its value in bold;
 * - the state being written has an amber outline and tint; the states it reads have dashed amber outlines,
 *   and the arrows carrying those reads are amber;
 * - calls still pending on the recursion stack, and a reconstructed witness or path, have blue outlines and arrows;
 * - a stored (already computed) answer has a light neutral fill; an unknown one is dashed and dimmed with "—";
 * - empty or base states are dashed; blocked cells are hatched and marked ×;
 * - identity hues (rose, violet, cream) are declared locally per section: repeated states F(2)/F(3) in the call tree,
 *   items 0/1 in the knapsack, matrices A0/A1/A2 in the chain.
 * SVGs keep a viewBox of at most about 330 units and grow with the reader's text size until the column limits them;
 * labels are 14 units, so they stay at 12 CSS px or more in a 294 px column. No green or olive. */

export const svgSize = width => ({ width: '100%', maxWidth: `${width / 16}em`, height: 'auto' });

export function useColumnWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    setWidth(element.clientWidth);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(entries => setWidth(entries[0].contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export function arrowHead(tip, from, size = 7) {
  const dx = tip[0] - from[0];
  const dy = tip[1] - from[1];
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const bx = tip[0] - ux * size;
  const by = tip[1] - uy * size;
  const px = -uy * size * 0.6;
  const py = ux * size * 0.6;
  return `M${bx + px},${by + py} L${tip[0]},${tip[1]} L${bx - px},${by - py}`;
}

function Curve({ from, control, to, className = '' }) {
  return <g className={`dpd-arrow ${className}`}>
    <path d={`M${from[0]},${from[1]} Q${control[0]},${control[1]} ${to[0]},${to[1]}`} />
    <path className="dpd-head" d={arrowHead(to, control)} />
  </g>;
}

function Straight({ from, to, className = '' }) {
  return <g className={`dpd-arrow ${className}`}>
    <path d={`M${from[0]},${from[1]} L${to[0]},${to[1]}`} />
    <path className="dpd-head" d={arrowHead(to, from)} />
  </g>;
}

function Lines({ x, y, lines, gap = 18, classes = [] }) {
  return lines.map((line, index) => line === '' ? null : <text key={index} x={x} y={y + index * gap} textAnchor="middle" className={classes[index] ?? 'dpd-t'}>{line}</text>);
}

/* The suffix dependency graph F(0) … F(n+1). Arrows point from a question to the answers it needs: the skip arc
 * reaches i+1, the take arc reaches i+2. Laid out in a row when the column is wide enough, otherwise in a column. */
export function SuffixDag({ count, nodeLines, nodeClass = () => '', edgeClass = () => '', label }) {
  const [ref, width] = useColumnWidth();
  const total = count + 2;
  const rowWidth = 60 + (total - 1) * 56;
  const horizontal = width === null || width >= 0.875 * rowWidth;
  const indices = Array.from({ length: total }, (_, index) => index);
  if (horizontal) {
    const y = 66;
    const x = index => 30 + index * 56;
    const height = 150;
    return <div ref={ref} className="dpd-measure">
      <svg className="dpd-svg" viewBox={`0 0 ${rowWidth} ${height}`} style={svgSize(rowWidth)} role="img" aria-label={label}>
        {indices.slice(0, count).map(index => <g key={`skip-${index}`} className={edgeClass(index, 1)}>
          <Curve from={[x(index) + 8, y - 29]} control={[x(index) + 28, y - 63]} to={[x(index + 1) - 8, y - 29]} />
          <text x={x(index) + 28} y={y - 51} textAnchor="middle" className="dpd-t dpd-arc-label">skip</text>
        </g>)}
        {indices.slice(0, count).map(index => <g key={`take-${index}`} className={edgeClass(index, 2)}>
          <Curve from={[x(index) + 10, y + 29]} control={[x(index + 1), y + 89]} to={[x(index + 2) - 10, y + 29]} />
          <text x={x(index + 1)} y={y + 76} textAnchor="middle" className="dpd-t dpd-arc-label">take</text>
        </g>)}
        {indices.map(index => <g key={index} className={`dpd-state ${nodeClass(index)}`}>
          <rect x={x(index) - 25} y={y - 30} width="50" height="60" rx="4" />
          <Lines x={x(index)} y={y - 15} gap={17} lines={nodeLines(index)} classes={['dpd-t', 'dpd-t dpd-v', 'dpd-t dpd-sub']} />
        </g>)}
      </svg>
    </div>;
  }
  const xc = 112;
  const y = index => 34 + index * 64;
  const columnWidth = 230;
  const height = y(total - 1) + 36;
  return <div ref={ref} className="dpd-measure">
    <svg className="dpd-svg" viewBox={`0 0 ${columnWidth} ${height}`} style={svgSize(columnWidth)} role="img" aria-label={label}>
      {indices.slice(0, count).map(index => <g key={`skip-${index}`} className={edgeClass(index, 1)}>
        <Curve from={[xc - 23, y(index) + 8]} control={[xc - 63, y(index) + 32]} to={[xc - 23, y(index + 1) - 8]} />
        <text x={xc - 49} y={y(index) + 37} textAnchor="end" className="dpd-t dpd-arc-label">skip</text>
      </g>)}
      {indices.slice(0, count).map(index => <g key={`take-${index}`} className={edgeClass(index, 2)}>
        <Curve from={[xc + 23, y(index) + 10]} control={[xc + 87, y(index + 1)]} to={[xc + 23, y(index + 2) - 10]} />
        <text x={xc + 61} y={y(index + 1) + 5} textAnchor="start" className="dpd-t dpd-arc-label">take</text>
      </g>)}
      {indices.map(index => <g key={index} className={`dpd-state ${nodeClass(index)}`}>
        <rect x={xc - 25} y={y(index) - 30} width="50" height="60" rx="4" />
        <Lines x={xc} y={y(index) - 15} gap={17} lines={nodeLines(index)} classes={['dpd-t', 'dpd-t dpd-v', 'dpd-t dpd-sub']} />
      </g>)}
    </svg>
  </div>;
}

const FIGURE_REWARDS = [4, 7, 2, 9];
function callTree() {
  const nodes = [];
  let leaves = 0;
  function visit(state, depth, parent) {
    const node = { state, depth, parent, id: nodes.length };
    nodes.push(node);
    if (state >= FIGURE_REWARDS.length) node.x = 24 + 40 * leaves++;
    else {
      const first = visit(state + 1, depth + 1, node.id);
      const second = visit(state + 2, depth + 1, node.id);
      node.x = (first.x + second.x) / 2;
    }
    return node;
  }
  visit(0, 0, null);
  return nodes;
}
const identityClass = state => state === 2 ? 'is-rose' : state === 3 ? 'is-violet' : state >= 4 ? 'is-base' : '';

/** Call tree versus dependency graph for rewards [4, 7, 2, 9]. */
export function CallTreeFigure() {
  const nodes = callTree();
  const y = depth => 20 + depth * 46;
  const calls = [0, 1, 2, 3, 4, 5].map(state => nodes.filter(node => node.state === state).length);
  return <figure className="dpd-figure" aria-label={`Plain recursion makes ${nodes.length} calls; the dependency graph has six states.`}>
    <div className="dpd-panels">
      <div className="dpd-panel">
        <p className="dpd-panel-label">Call tree · one box per call, {nodes.length} calls</p>
        <svg className="dpd-svg" viewBox="0 0 328 222" style={svgSize(328)} role="img" aria-label="Recursive call tree of F(0): F(2) appears twice, F(3) three times, F(4) five times and F(5) three times.">
          {nodes.filter(node => node.parent !== null).map(node => {
            const parent = nodes[node.parent];
            return <line key={node.id} className="dpd-tree-edge" x1={parent.x} y1={y(parent.depth) + 11} x2={node.x} y2={y(node.depth) - 11} />;
          })}
          {nodes.map(node => <g key={node.id} className={`dpd-state ${identityClass(node.state)}`}>
            <rect x={node.x - 17} y={y(node.depth) - 11} width="34" height="22" rx="3" />
            <text x={node.x} y={y(node.depth) + 5} textAnchor="middle" className="dpd-t">F({node.state})</text>
          </g>)}
        </svg>
      </div>
      <div className="dpd-panel">
        <p className="dpd-panel-label">Dependency graph · one box per state, 6 states</p>
        <SuffixDag count={FIGURE_REWARDS.length} label="Dependency graph: F(i) needs F(i+1) by skipping and F(i+2) by taking reward i. F(2) merges 2 calls, F(3) merges 3, F(4) merges 5 and F(5) merges 3." nodeLines={index => [`F(${index})`, `×${calls[index]}`, index < FIGURE_REWARDS.length ? `r ${FIGURE_REWARDS[index]}` : 'empty']} nodeClass={identityClass} />
      </div>
    </div>
  </figure>;
}

/* Knapsack table K(i, c) for items (2, 3) and (3, 4), capacities 0–6. */
const KNAPSACK = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 3, 3, 3, 3, 3], [0, 0, 3, 4, 4, 7, 7]];
export function KnapsackTableFigure() {
  const cellX = column => 78 + column * 32;
  const rowY = row => 34 + row * 66;
  const labels = [['K(0, c)', 'no items'], ['K(1, c)', 'item 0'], ['K(2, c)', 'items 0–1']];
  const cellClass = (row, column) => {
    const classes = [];
    if (row === 2 && column === 6) classes.push('is-active');
    if (row === 1 && (column === 6 || column === 3)) classes.push('is-read');
    return classes.join(' ');
  };
  const onPath = (row, column) => (row === 2 && column === 6) || (row === 1 && column === 3) || (row === 0 && column === 1);
  return <figure className="dpd-figure" aria-label="Full 0/1 knapsack table. K(2, 6) = 7 reads skip K(1, 6) = 3 and take 4 + K(1, 3) = 7. Reconstruction takes item 1, then item 0.">
    <svg className="dpd-svg" viewBox="0 0 310 208" style={svgSize(310)} role="img" aria-label="Three rows by seven capacities. K(2,6) = max(K(1,6) = 3, 4 + K(1,3) = 7) = 7; the blue path K(2,6), K(1,3), K(0,1) recovers items 1 and 0.">
      <text x="4" y="24" className="dpd-t dpd-sub">capacity c</text>
      {KNAPSACK[0].map((_, column) => <text key={column} x={cellX(column) + 16} y="24" textAnchor="middle" className="dpd-t dpd-sub">{column}</text>)}
      {labels.map(([name, items], row) => <g key={row}>
        <text x="4" y={rowY(row) + 11} className="dpd-t">{name}</text>
        <text x="4" y={rowY(row) + 29} className="dpd-t dpd-sub">{row === 0 ? items : row === 1 ? <><tspan>item </tspan><tspan className="dpd-rose-text">0</tspan></> : <><tspan>items </tspan><tspan className="dpd-rose-text">0</tspan><tspan>–</tspan><tspan className="dpd-violet-text">1</tspan></>}</text>
      </g>)}
      {KNAPSACK.map((values, row) => values.map((value, column) => <g key={`${row}-${column}`} className={`dpd-cell ${cellClass(row, column)}`}>
        <rect x={cellX(column)} y={rowY(row)} width="32" height="32" />
        {onPath(row, column) && <rect className="dpd-path-ring" x={cellX(column) + 3.5} y={rowY(row) + 3.5} width="25" height="25" />}
        <text x={cellX(column) + 16} y={rowY(row) + 21} textAnchor="middle" className="dpd-t dpd-v">{value}</text>
      </g>))}
      <Straight className="is-read" from={[286, 133]} to={[286, 164]} />
      <text x="279" y="146" textAnchor="end" className="dpd-t dpd-amber-text">skip</text>
      <Straight className="is-read" from={[190, 133]} to={[276, 164]} />
      <text x="212" y="161" textAnchor="end" className="dpd-t dpd-amber-text">take +4</text>
      <Straight className="is-path" from={[126, 67]} to={[180, 99]} />
      <text x="116" y="90" textAnchor="end" className="dpd-t dpd-blue-text">take +3</text>
    </svg>
  </figure>;
}

/* One-array updates for the single item (2, 3), capacities 0–4. */
function CompressionStrip({ order, values, reads }) {
  const center = capacity => 52 + capacity * 50;
  const arcs = [
    { from: 0, to: 2, above: true, shift: -10 },
    { from: 1, to: 3, above: false, shift: 0 },
    { from: 2, to: 4, above: true, shift: 10 },
  ];
  const marks = ['①', '②', '③'];
  return <svg className="dpd-svg" viewBox="0 0 290 150" style={svgSize(290)} role="img" aria-label={`Capacities 0 to 4 end as ${values.join(', ')}. Writes in order ${order.map(index => arcs[index].to).join(', ')}.`}>
    {arcs.map((arc, index) => {
      const step = order.indexOf(index);
      const fresh = reads[index] === 'new';
      const edge = arc.above ? 52 : 98;
      const control = arc.above ? edge - 44 : edge + 44;
      const middle = center(arc.from + 1);
      return <g key={index} className={fresh ? 'is-read' : ''}>
        <Curve from={[center(arc.from) + 6, edge]} control={[middle, control]} to={[center(arc.to) - 6, edge]} />
        <text x={middle + arc.shift} y={arc.above ? 18 : 142} textAnchor="middle" className={`dpd-t ${fresh ? 'dpd-amber-text' : 'dpd-sub'}`}>{marks[step]} {fresh ? 'reads new 3' : 'reads old 0'}</text>
      </g>;
    })}
    {values.map((value, capacity) => <g key={capacity} className={`dpd-cell ${reads[2] === 'new' && capacity === 4 ? 'is-active' : ''}`}>
      <rect x={center(capacity) - 22} y="52" width="44" height="46" />
      <text x={center(capacity)} y="70" textAnchor="middle" className="dpd-t dpd-sub">c {capacity}</text>
      <text x={center(capacity)} y="90" textAnchor="middle" className="dpd-t dpd-v">{value}</text>
    </g>)}
  </svg>;
}
export function CompressionFigure() {
  return <figure className="dpd-figure" aria-label="One array, item weight 2 value 3. Descending writes 4, 3, 2 and reads only old values: capacity 4 ends at 3. Ascending writes 2, 3, 4; capacity 4 reads the new 3 and ends at 6.">
    <div className="dpd-panels">
      <div className="dpd-panel">
        <p className="dpd-panel-label">Descending: write c = 4, then 3, then 2. Every read is still the old row.</p>
        <CompressionStrip order={[2, 1, 0]} values={[0, 0, 3, 3, 3]} reads={['old', 'old', 'old']} />
      </div>
      <div className="dpd-panel">
        <p className="dpd-panel-label">Ascending: write c = 2, then 3, then 4. Step 3 reads the 3 written in step 1.</p>
        <CompressionStrip order={[0, 1, 2]} values={[0, 0, 3, 3, 6]} reads={['old', 'old', 'new']} />
      </div>
    </div>
  </figure>;
}

/* Route graph for the subset-endpoint state: A (bit 0) is the start. */
export const ROUTE_POSITIONS = [[40, 206], [260, 206], [150, 146], [150, 44]];
const ROUTE_EDGES = [[0, 1, 1, [150, 224]], [0, 2, 1, [88, 166]], [1, 2, 1, [212, 166]], [0, 3, 8, [76, 120]], [1, 3, 9, [224, 120]], [2, 3, 1, [164, 100]]];
const BIT_LABELS = [[40, 246], [260, 246], [150, 182], [150, 18]];
function towards(from, to, gap) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  return [from[0] + dx * gap / length, from[1] + dy * gap / length];
}
export function RouteGraph({ mask, endpoint, path = [], candidates = [], label }) {
  const pathEdges = path.slice(1).map((vertex, index) => [path[index], vertex]);
  return <svg className="dpd-svg" viewBox="0 0 300 254" style={svgSize(300)} role="img" aria-label={label}>
    {ROUTE_EDGES.map(([first, second, weight, at]) => {
      const used = pathEdges.some(([a, b]) => (a === first && b === second) || (a === second && b === first));
      const next = candidates.some(target => (endpoint === first && target === second) || (endpoint === second && target === first));
      return <g key={`${first}-${second}`}>
        {!used && !next && (() => {
          const a = towards(ROUTE_POSITIONS[first], ROUTE_POSITIONS[second], 20);
          const b = towards(ROUTE_POSITIONS[second], ROUTE_POSITIONS[first], 20);
          return <line className="dpd-graph-edge" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })()}
        <text x={at[0]} y={at[1] + 5} textAnchor="middle" className={`dpd-t dpd-weight ${next ? 'dpd-amber-text' : used ? 'dpd-blue-text' : ''}`}>{weight}</text>
      </g>;
    })}
    {pathEdges.map(([from, to]) => <Straight key={`p-${from}-${to}`} className="is-path dpd-thick" from={towards(ROUTE_POSITIONS[from], ROUTE_POSITIONS[to], 22)} to={towards(ROUTE_POSITIONS[to], ROUTE_POSITIONS[from], 23)} />)}
    {candidates.map(target => <Straight key={`n-${target}`} className="is-read is-next dpd-thick" from={towards(ROUTE_POSITIONS[endpoint], ROUTE_POSITIONS[target], 22)} to={towards(ROUTE_POSITIONS[target], ROUTE_POSITIONS[endpoint], 23)} />)}
    {ROUTE_POSITIONS.map(([x, y], vertex) => {
      const inMask = Boolean(mask & 1 << vertex);
      return <g key={vertex} className={`dpd-vertex ${inMask ? 'is-in' : 'is-out'} ${vertex === endpoint ? 'is-end' : ''}`}>
        <circle cx={x} cy={y} r="20" />
        <text x={x} y={y + 6} textAnchor="middle" className="dpd-t dpd-v">{'ABCD'[vertex]}</text>
        <text x={BIT_LABELS[vertex][0]} y={BIT_LABELS[vertex][1]} textAnchor="middle" className="dpd-t dpd-sub">bit {vertex} = {inMask ? 1 : 0}</text>
      </g>;
    })}
  </svg>;
}

/** Two prefixes with the same visited set but different endpoints. */
export function RoutePrefixFigure() {
  const panels = [
    { path: [0, 2, 1], endpoint: 1, next: 9 },
    { path: [0, 1, 2], endpoint: 2, next: 1 },
  ];
  return <figure className="dpd-figure" aria-label="A to C to B and A to B to C both visit A, B and C at cost 2. Continuing to D costs 9 from B and 1 from C, totals 11 and 3.">
    <div className="dpd-panels">
      {panels.map(panel => <div key={panel.endpoint} className="dpd-panel">
        <p className="dpd-panel-label">{panel.path.map(vertex => 'ABCD'[vertex]).join(' → ')}: state (mask 0111, endpoint {'ABCD'[panel.endpoint]}), cost 2</p>
        <RouteGraph mask={7} endpoint={panel.endpoint} path={panel.path} candidates={[3]} label={`Prefix ${panel.path.map(vertex => 'ABCD'[vertex]).join(' to ')} in blue; dashed amber next edge to D costs ${panel.next}.`} />
        <p className="dpd-panel-label">Continue to D: 2 + {panel.next} = {2 + panel.next}</p>
      </div>)}
    </div>
  </figure>;
}

/* Edit distance CAT → CUT: the E(i, j) grid with the three moves into E(3, 3). */
const EDIT = [[0, 1, 2, 3], [1, 0, 1, 2], [2, 1, 1, 2], [3, 2, 2, 1]];
export function EditDistanceFigure() {
  const left = column => 30 + column * 60;
  const top = row => 30 + row * 60;
  const onPath = (row, column) => row === column;
  const cellClass = (row, column) => row === 3 && column === 3 ? 'is-active' : (row === 2 && column === 3) || (row === 3 && column === 2) || (row === 2 && column === 2) ? 'is-read' : '';
  return <figure className="dpd-figure" aria-label="Edit-distance grid for CAT to CUT. E(3,3) = 1 takes the keep move from E(2,2) = 1; delete from E(2,3) and insert from E(3,2) would give 3.">
    <svg className="dpd-svg" viewBox="0 0 330 278" style={svgSize(330)} role="img" aria-label="Rows are prefixes of CAT, columns prefixes of CUT. The blue diagonal path keeps C, replaces A by U and keeps T, total 1.">
      {['∅', 'C', 'U', 'T'].map((letter, column) => <text key={column} x={left(column) + 20} y="20" textAnchor="middle" className="dpd-t dpd-sub">{letter}</text>)}
      {['∅', 'C', 'A', 'T'].map((letter, row) => <text key={row} x="14" y={top(row) + 25} textAnchor="middle" className="dpd-t dpd-sub">{letter}</text>)}
      {EDIT.map((values, row) => values.map((value, column) => <g key={`${row}-${column}`} className={`dpd-cell ${cellClass(row, column)}`}>
        <rect x={left(column)} y={top(row)} width="40" height="40" />
        {onPath(row, column) && <rect className="dpd-path-ring" x={left(column) + 4} y={top(row) + 4} width="32" height="32" />}
        <text x={left(column) + 20} y={top(row) + 26} textAnchor="middle" className="dpd-t dpd-v">{value}</text>
      </g>))}
      <Straight className="is-path" from={[71, 71]} to={[89, 89]} />
      <text x="96" y="85" className="dpd-t dpd-blue-text">keep C</text>
      <Straight className="is-path" from={[131, 131]} to={[149, 149]} />
      <text x="156" y="145" className="dpd-t dpd-blue-text">replace A→U +1</text>
      <Straight className="is-read" from={[230, 191]} to={[230, 209]} />
      <text x="258" y="205" className="dpd-t dpd-amber-text">delete +1</text>
      <Straight className="is-read" from={[191, 230]} to={[209, 230]} />
      <text x="200" y="268" textAnchor="middle" className="dpd-t dpd-amber-text">insert +1</text>
      <Straight className="is-read" from={[191, 191]} to={[209, 209]} />
      <text x="184" y="205" textAnchor="end" className="dpd-t dpd-amber-text">keep T +0</text>
    </svg>
  </figure>;
}

/* Weighted intervals in finish order with compatible-prefix pointers p. */
export function WeightedPredecessorFigure() {
  const x = index => 43 + index * 86;
  const nodes = [['no jobs', '', 'W(0) = 0'], ['B [0,2)', 'value 4', 'W(1) = 4'], ['A [0,5)', 'value 10', 'W(2) = 10'], ['C [2,5)', 'value 4', 'W(3) = 10']];
  return <figure className="dpd-figure" aria-label="Finish-ordered jobs B, A, C. B and A point back to the empty prefix, C points back to the prefix ending with B. W values 0, 4, 10, 10.">
    <svg className="dpd-svg" viewBox="0 0 344 188" style={svgSize(344)} role="img" aria-label="Each job's arrow lands on its compatible prefix p: B to 0, A to 0, C to 1.">
      <Curve className="is-read" from={[x(2) - 8, 60]} control={[x(1), 10]} to={[x(0) + 8, 60]} />
      <text x={x(1)} y="28" textAnchor="middle" className="dpd-t dpd-amber-text">A: p = 0</text>
      <Curve className="is-read" from={[x(1) - 8, 124]} control={[(x(0) + x(1)) / 2, 160]} to={[x(0) + 8, 124]} />
      <text x={(x(0) + x(1)) / 2} y="168" textAnchor="middle" className="dpd-t dpd-amber-text">B: p = 0</text>
      <Curve className="is-read" from={[x(3) - 8, 124]} control={[x(2), 180]} to={[x(1) + 8, 124]} />
      <text x={x(2)} y="178" textAnchor="middle" className="dpd-t dpd-amber-text">C: p = 1</text>
      {nodes.map((lines, index) => <g key={index} className={`dpd-state ${index === 0 ? 'is-base' : ''} ${index === 2 ? 'is-chosen' : ''}`}>
        <rect x={x(index) - 41} y="60" width="82" height="64" rx="4" />
        <Lines x={x(index)} y={80} lines={lines} classes={['dpd-t', 'dpd-t dpd-sub', 'dpd-t dpd-v']} />
      </g>)}
    </svg>
  </figure>;
}

/* Coins [1, 3], amount 4: the last-coin tree (ordered) beside the kind-by-kind table (unordered). */
const COIN_TREE = [
  { id: 'r', amount: 4, x: 172, depth: 0 },
  { id: 'a', amount: 3, x: 105, depth: 1, parent: 'r', coin: 'last 1' },
  { id: 'b', amount: 1, x: 240, depth: 1, parent: 'r', coin: 'last 3' },
  { id: 'c', amount: 2, x: 60, depth: 2, parent: 'a', coin: '1' },
  { id: 'd', amount: 0, x: 150, depth: 2, parent: 'a', coin: '3', sequence: '3 → 1' },
  { id: 'e', amount: 0, x: 240, depth: 2, parent: 'b', coin: '1', sequence: '1 → 3' },
  { id: 'f', amount: 1, x: 60, depth: 3, parent: 'c', coin: '1' },
  { id: 'g', amount: 0, x: 60, depth: 4, parent: 'f', coin: '1', sequence: '1 → 1 → 1 → 1' },
];
const COIN_COUNTS = [[1, 0, 0, 0, 0], [1, 1, 1, 1, 1], [1, 1, 1, 2, 2]];
export function CoinCountFigure() {
  const y = depth => 26 + depth * 54;
  const byId = Object.fromEntries(COIN_TREE.map(node => [node.id, node]));
  const cellX = amount => 80 + amount * 40;
  const rowY = row => 30 + row * 66;
  return <figure className="dpd-figure" aria-label="Amount 4 with coins 1 and 3: the last-coin tree has three leaves, the sequences 3 then 1, 1 then 3, and four 1s. The kind-by-kind table counts two combinations.">
    <div className="dpd-panels">
      <div className="dpd-panel">
        <p className="dpd-panel-label">Ordered: branch on the last coin. Each leaf at 0 is one sequence, 3 in all.</p>
        <svg className="dpd-svg" viewBox="0 0 300 292" style={svgSize(300)} role="img" aria-label="Tree from amount 4: last coin 1 leads to 3, last coin 3 leads to 1; three leaves reach 0.">
          {COIN_TREE.filter(node => node.parent).map(node => {
            const parent = byId[node.parent];
            const from = towards([parent.x, y(parent.depth)], [node.x, y(node.depth)], 17);
            const to = towards([node.x, y(node.depth)], [parent.x, y(parent.depth)], 17);
            const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
            const side = node.x < parent.x ? -1 : node.x > parent.x ? 1 : 1;
            const anchor = side < 0 ? 'end' : 'start';
            return <g key={node.id}>
              <line className="dpd-tree-edge" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
              <text x={mid[0] + side * 9} y={mid[1] + (node.x === parent.x ? 5 : -2)} textAnchor={anchor} className="dpd-t dpd-sub">{node.coin}</text>
            </g>;
          })}
          {COIN_TREE.map(node => <g key={node.id} className={`dpd-vertex ${node.sequence ? 'is-in' : ''}`}>
            <circle cx={node.x} cy={y(node.depth)} r="17" />
            <text x={node.x} y={y(node.depth) + 5} textAnchor="middle" className="dpd-t dpd-v">{node.amount}</text>
            {node.sequence && <text x={node.x} y={y(node.depth) + 36} textAnchor="middle" className="dpd-t dpd-blue-text">{node.sequence}</text>}
          </g>)}
        </svg>
      </div>
      <div className="dpd-panel">
        <p className="dpd-panel-label">Unordered: add kinds one at a time. H(2, 4) = 2 combinations.</p>
        <svg className="dpd-svg" viewBox="0 0 300 246" style={svgSize(300)} role="img" aria-label="Rows: no kinds, coin 1, coins 1 and 3; columns amount 0 to 4. H(2,4) = H(1,4) + H(2,1) = 1 + 1 = 2.">
          <text x="4" y="20" className="dpd-t dpd-sub">amount t</text>
          {COIN_COUNTS[0].map((_, amount) => <text key={amount} x={cellX(amount) + 20} y="20" textAnchor="middle" className="dpd-t dpd-sub">{amount}</text>)}
          {[['H(0, t)', 'no kinds'], ['H(1, t)', 'coin 1'], ['H(2, t)', 'coins 1, 3']].map(([name, kinds], row) => <g key={row}>
            <text x="4" y={rowY(row) + 11} className="dpd-t">{name}</text>
            <text x="4" y={rowY(row) + 29} className="dpd-t dpd-sub">{kinds}</text>
          </g>)}
          {COIN_COUNTS.map((values, row) => values.map((value, amount) => <g key={`${row}-${amount}`} className={`dpd-cell ${row === 2 && amount === 4 ? 'is-active' : (row === 1 && amount === 4) || (row === 2 && amount === 1) ? 'is-read' : ''}`}>
            <rect x={cellX(amount)} y={rowY(row)} width="40" height="32" />
            <text x={cellX(amount) + 20} y={rowY(row) + 21} textAnchor="middle" className="dpd-t dpd-v">{value}</text>
          </g>))}
          <Straight className="is-read" from={[260, 129]} to={[260, 160]} />
          <text x="252" y="150" textAnchor="end" className="dpd-t dpd-amber-text">no 3</text>
          <Curve className="is-read" from={[140, 195]} control={[195, 240]} to={[250, 195]} />
          <text x="195" y="238" textAnchor="middle" className="dpd-t dpd-amber-text">add one 3</text>
        </svg>
      </div>
    </div>
  </figure>;
}

/* Optimal split tree for d = [8, 2, 12, 3, 6] with postorder execution numbers. */
const SPLIT_TREE = [
  { id: 'root', lines: ['[0,4)', '8×6', '③ 96'], x: 121, depth: 0 },
  { id: 'a0', lines: ['A0', '8×2'], x: 40, depth: 1, parent: 'root', leaf: 0 },
  { id: 'r14', lines: ['[1,4)', '2×6', '② 36'], x: 202, depth: 1, parent: 'root' },
  { id: 'r13', lines: ['[1,3)', '2×3', '① 72'], x: 148, depth: 2, parent: 'r14' },
  { id: 'a3', lines: ['A3', '3×6'], x: 256, depth: 2, parent: 'r14', leaf: 3 },
  { id: 'a1', lines: ['A1', '2×12'], x: 112, depth: 3, parent: 'r13', leaf: 1 },
  { id: 'a2', lines: ['A2', '12×3'], x: 184, depth: 3, parent: 'r13', leaf: 2 },
];
export function SplitTreeFigure() {
  const y = depth => 36 + depth * 76;
  const byId = Object.fromEntries(SPLIT_TREE.map(node => [node.id, node]));
  const half = node => node.leaf === undefined ? 31 : 22;
  return <figure className="dpd-figure" aria-label="Split tree for A0 ((A1 A2) A3): multiply A1 A2 first (72), then by A3 (36), then A0 by the result (96); total 204.">
    <svg className="dpd-svg" viewBox="0 0 300 294" style={svgSize(300)} role="img" aria-label="Leaves A0 to A3 in original order. Circled numbers give the postorder execution order and each internal node's multiplication cost.">
      {SPLIT_TREE.filter(node => node.parent).map(node => {
        const parent = byId[node.parent];
        return <line key={node.id} className="dpd-tree-edge" x1={parent.x} y1={y(parent.depth) + half(parent)} x2={node.x} y2={y(node.depth) - half(node)} />;
      })}
      {SPLIT_TREE.map(node => <g key={node.id} className={`dpd-state ${node.leaf === undefined ? '' : ['is-rose', 'is-violet', 'is-cream', ''][node.leaf]}`}>
        <rect x={node.x - 30} y={y(node.depth) - half(node)} width="60" height={half(node) * 2} rx="4" />
        <Lines x={node.x} y={y(node.depth) - half(node) + 18} lines={node.lines} classes={['dpd-t', 'dpd-t dpd-sub', 'dpd-t dpd-amber-text']} />
      </g>)}
    </svg>
  </figure>;
}

/* Matrix shapes drawn to scale (one unit = 7 viewBox units per row or column). */
function MatrixStep({ parts, cost, top }) {
  const unit = 7;
  const slots = parts.map(part => part.symbol ? 16 : Math.max(part.columns * unit, 58));
  const height = Math.max(...parts.filter(part => !part.symbol).map(part => part.rows * unit));
  let cursor = 8;
  return <g transform={`translate(0, ${top})`}>
    {parts.map((part, index) => {
      const slot = slots[index];
      const left = cursor;
      cursor += slot + 4;
      if (part.symbol) return <text key={index} x={left + slot / 2} y={height / 2 + 5} textAnchor="middle" className="dpd-t dpd-sub">{part.symbol}</text>;
      const width = part.columns * unit;
      const rectHeight = part.rows * unit;
      return <g key={index} className={`dpd-matrix ${part.identity ?? ''}`}>
        <rect x={left + (slot - width) / 2} y={(height - rectHeight) / 2} width={width} height={rectHeight} />
        <text x={left + slot / 2} y={height + 17} textAnchor="middle" className="dpd-t">{part.name} {part.rows}×{part.columns}</text>
      </g>;
    })}
    <text x="8" y={height + 37} className="dpd-t dpd-amber-text">{cost}</text>
  </g>;
}
export function MatrixShapeFigure() {
  const A0 = { name: 'A0', rows: 8, columns: 2, identity: 'is-rose' };
  const A1 = { name: 'A1', rows: 2, columns: 12, identity: 'is-violet' };
  const A2 = { name: 'A2', rows: 12, columns: 3, identity: 'is-cream' };
  const times = { symbol: '×' };
  const gives = { symbol: '=' };
  return <figure className="dpd-figure" aria-label="Matrix shapes drawn to scale. (A0 A1) A2 builds an 8 by 12 intermediate and costs 192 + 288 = 480. A0 (A1 A2) builds a 2 by 3 intermediate and costs 72 + 48 = 120.">
    <div className="dpd-panels">
      <div className="dpd-panel">
        <p className="dpd-panel-label">(A0 A1) A2: a wide 8×12 intermediate, total 480</p>
        <svg className="dpd-svg" viewBox="0 0 300 260" style={svgSize(300)} role="img" aria-label="A0 times A1 gives an 8 by 12 product, 192 multiplications; times A2 gives 8 by 3, 288 more.">
          <MatrixStep top={6} parts={[A0, times, A1, gives, { name: 'P', rows: 8, columns: 12 }]} cost="8·2·12 = 192" />
          <MatrixStep top={128} parts={[{ name: 'P', rows: 8, columns: 12 }, times, A2, gives, { name: 'R', rows: 8, columns: 3 }]} cost="8·12·3 = 288" />
        </svg>
      </div>
      <div className="dpd-panel">
        <p className="dpd-panel-label">A0 (A1 A2): a narrow 2×3 intermediate, total 120</p>
        <svg className="dpd-svg" viewBox="0 0 300 240" style={svgSize(300)} role="img" aria-label="A1 times A2 gives a 2 by 3 product, 72 multiplications; A0 times it gives 8 by 3, 48 more.">
          <MatrixStep top={6} parts={[A1, times, A2, gives, { name: 'Q', rows: 2, columns: 3 }]} cost="2·12·3 = 72" />
          <MatrixStep top={140} parts={[A0, times, { name: 'Q', rows: 2, columns: 3 }, gives, { name: 'R', rows: 8, columns: 3 }]} cost="8·2·3 = 48" />
        </svg>
      </div>
    </div>
  </figure>;
}
