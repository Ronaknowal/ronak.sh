import { useId } from 'react';
import { buildGraph, graphTraversalTrace } from '../../data/graph-traversal-models.js';
import { GraphPicture, useMeasure } from './GraphTraversalLabs.jsx';
import './graph-traversal-labs.css';

/* Static drawings for the graph lesson, using the same vocabulary as GraphTraversalLabs.jsx:
   amber = the step happening now, blue outline = waiting in the queue or active on the stack,
   dashed and dimmed = finished, neutral lines = edges. Sizes are CSS pixels computed from the
   measured column and the reader's text size, never below 12 px for labels. */

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const sizes = base => { const key = clamp(base * 1.15, 18, 24), small = clamp(base * 0.8, 12, 16); return { key, small, r: Math.round(key * 0.9 + 5) }; };
const DIAMOND_E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']];
const trim = (a, b, start, end) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0] + dx / l * start, a[1] + dy / l * start, b[0] - dx / l * end, b[1] - dy / l * end]; };

/* §3: the BFS layers of the diamond-plus-E region, with the queue after B's list is scanned. */
export function BfsLayersFigure() {
  const marker = useId(), [ref, { width, base }] = useMeasure();
  const W = width || 520, { key, small, r } = sizes(base);
  const labelWidth = small * 0.62 * 5 + 12;
  const dx = Math.max(r + 8, Math.min(2.4 * r, (W - labelWidth) / 2 - r - 6));
  const cx = labelWidth + Math.min((W - labelWidth) / 2, dx + r + 60);
  const gap = 2 * r + 24, y = [r + 8, r + 8 + gap, r + 8 + 2 * gap, r + 8 + 3 * gap];
  const at = { A: [cx, y[0]], B: [cx - dx, y[1]], C: [cx + dx, y[1]], D: [cx, y[2]], E: [cx, y[3]] };
  const role = { A: 'done', B: 'current', C: 'pending', D: 'pending' };
  const edges = [['A', 'B', 'tree'], ['A', 'C', 'tree'], ['B', 'D', 'tree'], ['C', 'D', 'dashed'], ['D', 'E', 'later']];
  const slotW = Math.max(small * 0.62 * 7 + 14, key * 2.2), slotH = Math.round(key + small + 16);
  const tagY = y[3] + r + small + 22, slotY = tagY + 8, slotX = cx - slotW;
  const height = Math.round(slotY + slotH + 6);
  const queue = [['C', 1], ['D', 2]];
  return <figure className="graph-figure" ref={ref}>
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} style={{ '--graph-key': `${key}px`, '--graph-small': `${small}px` }} role="img" aria-label="BFS layers from A. Layer d = 0: A. Layer d = 1: B and C. Layer d = 2: D. Layer d = 3: E. Recorded parent edges A–B, A–C and B–D are solid; C–D is a dashed non-tree edge; D–E is a thin plain line because it is not recorded until D's list is scanned. After B's list is scanned, A's list is finished, B is the vertex just scanned, and the queue holds C with d = 1 at the front, then D with d = 2. E is not discovered yet.">
      <defs><marker id={marker} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className="graph-arrowhead is-plain" /></marker></defs>
      {y.map((rowY, index) => <text key={index} className="graph-vertex-state" x={0} y={rowY + small * 0.35}>d = {index}</text>)}
      {edges.map(([from, to, kind]) => { const [x1, y1, x2, y2] = trim(at[from], at[to], r + 1, r + 1); return <line key={from + to} className={`graph-edge is-${kind}`} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
      {Object.entries(at).map(([vertex, [x, vy]]) => <g key={vertex} className={`graph-vertex${role[vertex] ? ' is-' + role[vertex] : ' is-later'}`}><circle cx={x} cy={vy} r={r} /><text className="graph-vertex-name" x={x} y={vy + key * 0.36} textAnchor="middle">{vertex}</text></g>)}
      <text className="graph-vertex-state is-strong" x={slotX + slotW / 2} y={tagY} textAnchor="middle">front</text>
      <text className="graph-vertex-state" x={slotX + slotW * 1.5} y={tagY} textAnchor="middle">back</text>
      {queue.map(([vertex, d], index) => <g key={vertex} className="graph-slot"><rect x={slotX + index * slotW} y={slotY} width={slotW} height={slotH} /><text className="graph-vertex-name" x={slotX + (index + 0.5) * slotW} y={slotY + key * 0.95 + 4} textAnchor="middle">{vertex}</text><text className="graph-vertex-state" x={slotX + (index + 0.5) * slotW} y={slotY + key + small + 7} textAnchor="middle">d = {d}</text></g>)}
    </svg>
    <figcaption className="graph-caption">Rows are distance layers from A. Solid lines are the parent edges BFS has recorded so far; the dashed C–D edge will be inspected but never used, because D already has a parent. Amber: B, whose list was just scanned. Blue outline: C and D, waiting in the queue below. Dashed and dimmed: A, whose list is finished. E (unmarked) is discovered later, from D; the thin D–E line becomes its parent edge only then.</figcaption>
  </figure>;
}

function dfsFixture() {
  const graph = buildGraph(DIAMOND_E, false, ['A', 'B', 'C', 'D', 'E']);
  const trace = graphTraversalTrace(graph, 'A', 'dfs');
  return { graph, trace, entered: trace.find(state => state.phase === 'Enter one child frame' && state.activeVertex === 'D'), done: trace.at(-1) };
}

function FrameStack({ state, graph }) {
  const [ref, { width, base }] = useMeasure();
  const { small } = sizes(base);
  const frames = [...state.frames].reverse();
  const text = frame => `${frame.vertex} · next ${graph.adjacency[frame.vertex][frame.nextNeighborIndex] ?? 'none'}`;
  const boxW = Math.min((width || 260) - 16, Math.max(...frames.map(frame => text(frame).length)) * small * 0.62 + 24), boxH = Math.round(small * 1.3 + 14);
  const x = 8, tagY = small + 4, top = tagY + 12, height = top + frames.length * (boxH + 5) + 10;
  return <div className="graph-diagram" ref={ref}>
    <svg width="100%" height={height} viewBox={`0 0 ${width || 260} ${height}`} style={{ '--graph-small': `${small}px` }} role="img" aria-label={`Frame stack, top first: ${frames.map(text).join('; ')}.`}>
      <text className="graph-vertex-state is-strong" x={x + boxW / 2} y={tagY} textAnchor="middle">TOP</text>
      <path className="graph-stack-wall" d={`M ${x - 4} ${top - 4} V ${height - 4} H ${x + boxW + 4} V ${top - 4}`} />
      {frames.map((frame, index) => <g key={frame.vertex} className={`graph-frame${index === 0 ? ' is-current' : ' is-pending'}`}><rect x={x} y={top + index * (boxH + 5)} width={boxW} height={boxH} /><text className="graph-vertex-state" x={x + 12} y={top + index * (boxH + 5) + boxH / 2 + small * 0.35}>{text(frame)}</text></g>)}
    </svg>
  </div>;
}

/* §4, before the walkthrough: the moment D is entered, with the suspended frames. */
export function DfsFramesFigure() {
  const { graph, entered } = dfsFixture();
  return <figure className="graph-figure">
    <div className="graph-panels">
      <div><p className="graph-panel-label">The graph when D is entered</p><GraphPicture graph={graph} state={entered} label="DFS from A at the moment D is entered" /></div>
      <div><p className="graph-panel-label">The frames at that moment</p><FrameStack state={entered} graph={graph} /></div>
    </div>
    <figcaption className="graph-caption">Amber: D, the top frame, just entered through B–D. Blue outline: A and B, suspended below it. Labels are entry times; “…” means not finished yet. Each frame keeps the next neighbor it will inspect when control returns to it.</figcaption>
  </figure>;
}

function IntervalBars({ state }) {
  const [ref, { width, base }] = useMeasure();
  const { key, small } = sizes(base);
  const W = width || 420, order = state.entryOrder, last = Math.max(...order.map(vertex => state.finishTime[vertex]));
  const left = key * 1.4, right = small, axisY = small + 4, rowH = Math.round(small * 1.3 + 12), top = axisY + 10;
  const x = time => left + (time - 1) * (W - left - right) / (last - 1);
  const height = top + order.length * rowH + 4;
  return <div className="graph-diagram" ref={ref}>
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} style={{ '--graph-key': `${key}px`, '--graph-small': `${small}px` }} role="img" aria-label={`Entry-to-finish intervals on a time axis from 1 to ${last}: ${order.map(vertex => `${vertex} from ${state.entryTime[vertex]} to ${state.finishTime[vertex]}`).join('; ')}. Each interval lies inside its parent's interval.`}>
      {Array.from({ length: last }, (_, index) => index + 1).map(time => <g key={time}><line className="graph-tick" x1={x(time)} y1={top - 4} x2={x(time)} y2={height - 2} /><text className="graph-vertex-state" x={x(time)} y={axisY} textAnchor="middle">{time}</text></g>)}
      {order.map((vertex, index) => { const y0 = top + index * rowH + 4; return <g key={vertex}><text className="graph-vertex-state is-strong" x={0} y={y0 + (rowH - 8) / 2 + small * 0.35}>{vertex}</text><rect className="graph-interval" x={x(state.entryTime[vertex])} y={y0} width={x(state.finishTime[vertex]) - x(state.entryTime[vertex])} height={rowH - 8} rx="3" /></g>; })}
    </svg>
  </div>;
}

/* §4, after the walkthrough: the completed DFS with entry/finish pairs and nested intervals. */
export function DfsIntervalsFigure() {
  const { graph, done } = dfsFixture();
  const labels = Object.fromEntries(graph.vertices.map(vertex => [vertex, `${done.entryTime[vertex]}/${done.finishTime[vertex]}`]));
  return <figure className="graph-figure">
    <div className="graph-panels">
      <div><p className="graph-panel-label">Entry/finish times after the search</p><GraphPicture graph={graph} labels={labels} roles={{}} edgeKinds={{ 'A-C': 'dashed' }} label="Completed DFS from A. Tree edges A–B, B–D, D–C and D–E are solid; A–C is dashed because it was inspected but not used" /></div>
      <div><p className="graph-panel-label">The same times as intervals</p><IntervalBars state={done} /></div>
    </div>
    <figcaption className="graph-caption">Solid lines are DFS tree edges; the dashed A–C edge was inspected but led to a vertex already entered. Each bar runs from a vertex's entry time to its finish time. C's and E's bars sit inside D's, D's inside B's and B's inside A's, so the finish order reads off the bar ends: C, E, D, B, A.</figcaption>
  </figure>;
}

/* §6 deeper: one coordinate, two search states. */
export function KeyStateFigure() {
  const marker = useId(), [ref, { width, base }] = useMeasure();
  const W = width || 420, { key, small } = sizes(base);
  const cell = Math.min((W - 8) / 5, key * 2.8), gridW = cell * 5, x0 = (W - gridW) / 2;
  const labelH = small + 10, upperTop = labelH, lowerTop = upperTop + 2 * cell + cell * 0.7, height = Math.round(lowerTop + 2 * cell + labelH + 2);
  const layout = [['S', '', '', 'D', 'G'], ['#', 'K', '#', '#', '#']];
  const center = (top, row, column) => [x0 + column * cell + cell / 2, top + row * cell + cell / 2];
  const route = { true: ['1,1', '0,1', '0,2', '0,3', '0,4'], false: ['0,0', '0,1'] };
  const crossX = x0 + cell * 1.5;
  const grid = (top, hasKey) => layout.flatMap((row, rowIndex) => row.map((glyph, column) => {
    const wall = glyph === '#', locked = glyph === 'D' && !hasKey, [x, y] = [x0 + column * cell, top + rowIndex * cell], onRoute = route[hasKey].includes(`${rowIndex},${column}`);
    return <g key={`${hasKey}-${rowIndex}-${column}`} className={`graph-key-cell${wall ? ' is-wall' : ''}${locked ? ' is-locked' : ''}${onRoute ? ' is-route' : ''}${rowIndex === 0 && column === 1 ? ' is-repeated' : ''}`}><rect x={x + 2} y={y + 2} width={cell - 4} height={cell - 4} style={wall ? { fill: `url(#${marker}-hatch)` } : undefined} />{glyph && !wall && <text className="graph-vertex-name" x={x + cell / 2} y={y + cell / 2 + key * 0.36} textAnchor="middle">{glyph}</text>}</g>;
  }));
  return <figure className="graph-figure" ref={ref}>
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} style={{ '--graph-key': `${key}px`, '--graph-small': `${small}px` }} role="img" aria-label="Two copies of the same 2 by 5 grid. Lower copy: has_key = 0, the door D is locked. Upper copy: has_key = 1, the door is open. The route starts at S in the lower copy, moves right to row 0 column 1, then steps down into the key cell K, which lands in the upper copy. In the upper copy it returns to row 0 column 1, then goes right through the open door to G: six moves. Row 0 column 1 is used once in each copy.">
      <defs><marker id={marker} markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" className="graph-arrowhead is-current" /></marker><pattern id={`${marker}-hatch`} patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(45)"><rect width="10" height="10" fill="#24211c" /><line x1="0" y1="0" x2="0" y2="10" stroke="#4f493f" strokeWidth="4" /></pattern></defs>
      <text className="graph-vertex-state is-code" x={x0} y={small}>has_key = 1 (door open)</text>
      {grid(upperTop, true)}{grid(lowerTop, false)}
      <line className="graph-edge is-current" x1={crossX} y1={lowerTop + 1} x2={crossX} y2={upperTop + 2 * cell + 3} markerEnd={`url(#${marker})`} />
      <text className="graph-vertex-state is-code" x={x0} y={height - 4}>has_key = 0 (door locked)</text>
    </svg>
    <figcaption className="graph-caption">The same 2 × 5 grid drawn once for each value of the key flag; hatched cells are walls. The route (light cells) leaves S and steps toward K; the amber arrow is the move into K, and because it picks up the key it lands in the upper copy. It then returns through row 0, column 1 and passes the open door D to G, six moves in all. Row 0, column 1 (outlined blue) is visited twice, once in each copy, as two different states. Marking only the coordinate would block the second visit, and G would be reported unreachable.</figcaption>
  </figure>;
}

/* §7 deeper: two-group colouring of the programme's square and triangle. */
export function BipartitionFigure() {
  const square = buildGraph([['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']], false, ['A', 'B', 'C', 'D']);
  const triangle = buildGraph([['A', 'B'], ['B', 'C'], ['C', 'A']], false, ['A', 'B', 'C']);
  const squareSlots = { A: [0, -1], B: [1, -1], C: [1, 1], D: [0, 1] }, triangleSlots = { A: [1, -1], B: [0, 1], C: [2, 1] };
  return <figure className="graph-figure">
    <div className="graph-panels">
      <div><p className="graph-panel-label">Four-cycle: groups alternate</p><GraphPicture graph={square} slots={squareSlots} roles={{ A: 'group0', B: 'group1', C: 'group0', D: 'group1' }} labels={{ A: 'group 0', B: 'group 1', C: 'group 0', D: 'group 1' }} label="Square A–B–C–D–A: A and C in group 0, B and D in group 1; every edge crosses groups" /></div>
      <div><p className="graph-panel-label">Triangle: B–C joins one group</p><GraphPicture graph={triangle} slots={triangleSlots} roles={{ A: 'group0', B: 'group1', C: 'group1' }} labels={{ A: 'group 0', B: 'group 1', C: 'group 1' }} edgeKinds={{ 'B-C': 'current' }} label="Triangle A–B–C: A in group 0, B and C both in group 1, so edge B–C joins the same group" /></div>
    </div>
    <figcaption className="graph-caption">Blue: group 0. Rose: group 1. In the four-cycle every edge joins blue to rose. In the triangle, A's neighbors B and C both receive group 1; when B's list is scanned, the amber edge B–C joins two vertices of the same group, and the programme returns None.</figcaption>
  </figure>;
}
