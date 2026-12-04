import { useId, useLayoutEffect, useRef, useState } from 'react';
import { GRAPH_VERTICES, GRAPH_EDGES, GRID_DEFAULT_WALLS, GRID_DEFAULT_SOURCES, GRID_DEFAULT_TARGET, parseGraphEdges, buildGraph, graphTraversalTrace, graphPath, directedCycleExamples, gridWavefrontTrace } from '../../data/graph-traversal-models.js';
import './graph-traversal-labs.css';

/* Drawing vocabulary for this lesson (Algorithms & data structures section conventions):
   vertex = circle holding its ID; edge = neutral line, with an arrowhead when directed;
   the vertex or edge being handled now = amber outline/stroke and tint; vertices waiting in the
   queue or active on the DFS frame stack = blue outline; finished vertices = dashed and dimmed;
   a reported parent route = translucent amber band under its edges; emitted route cells in the
   grid = light neutral fill. No green or olive.
   Geometry is laid out in CSS pixels from the measured column width and the reader's text
   size, so vertex names stay at 18 px or more and state labels at 12 px or more without
   sideways scrolling. */

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const edgeText = edges => edges.map(edge => edge.join('-')).join(', ');
const cellKey = cell => cell.join(',');
const cellText = cell => `(${cell.join(', ')})`;

export function useMeasure() {
  const ref = useRef(null), [size, setSize] = useState({ width: 0, base: 16 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => setSize({ width: element.clientWidth, base: parseFloat(getComputedStyle(element).fontSize) || 16 });
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/* Column/row slots. Row −1 is the top of the diamond, row 0 its middle, row 1 its bottom and
   row 2 the separate F–G and H region below it. */
export const GRAPH_SLOTS = {
  full: { A: [0, 0], B: [1, -1], C: [1, 1], D: [2, 0], E: [3, 0], F: [0, 2], G: [1, 2], H: [3, 2] },
  diamond: { A: [0, 0], B: [1, -1], C: [1, 1], D: [2, 0] },
};

export function graphGeometry(graph, width, base, { slots = GRAPH_SLOTS.full, labels = false, labelChars = 4 } = {}) {
  const used = graph.vertices.map(vertex => slots[vertex] || [0, 0]);
  const columns = Math.max(...used.map(([column]) => column)) + 1;
  const rows = new Set(used.map(([, row]) => row));
  let key = clamp(base * 1.15, 18, 24), small = clamp(base * 0.8, 12, 16), r, half, margin, step;
  for (;;) {
    r = Math.round(key * 0.9 + 5);
    half = labels ? labelChars * 0.62 * small / 2 : 0;
    margin = Math.max(r, half) + 4;
    step = columns > 1 ? Math.min((width - 2 * margin) / (columns - 1), Math.max(4.4 * r, 125)) : 0;
    if (columns < 2 || step >= 2 * r + 14 || (key <= 18 && small <= 12)) break;
    if (small > 12) small -= 1; else key -= 1;
  }
  // A label under a middle-row vertex must clear the diagonal edges leaving it: at depth r + 3 the
  // diagonal is step·(r + 3)/rise to the side, which must exceed half the label width.
  const rise = Math.max(2 * r + 6, Math.min(step * 0.85, labels ? step * (r + 3) / (half + 5) : step * 0.85));
  const loopPad = Math.round(r * 1.35);
  const labelRoom = labels ? Math.round(small * 1.25 + 6) : 0;
  const top = Math.max(rows.has(-1) ? labelRoom : 0, loopPad) + 4;
  const rowY = {};
  rowY[-1] = top + r;
  rowY[0] = rows.has(-1) ? rowY[-1] + rise : top + r;
  rowY[1] = rowY[0] + rise;
  rowY[2] = (rows.has(1) ? rowY[1] : rowY[0]) + r + Math.max(labelRoom, loopPad) + 14 + r;
  const lowest = Math.max(...used.map(([, row]) => rowY[row]));
  const height = Math.round(lowest + r + Math.max(labelRoom, loopPad) + 6);
  const totalWidth = step * (columns - 1);
  const x0 = Math.max(margin, (width - totalWidth) / 2);
  const nodes = graph.vertices.map((vertex, index) => ({ vertex, row: used[index][1], x: x0 + used[index][0] * step, y: rowY[used[index][1]] }));
  return { nodes, positions: Object.fromEntries(nodes.map(node => [node.vertex, node])), r, key, small, height };
}

function pointToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / length, 0, 1);
  return { distance: Math.hypot(px - ax - t * dx, py - ay - t * dy), side: Math.sign(dx * (py - ay) - dy * (px - ax)) || 1 };
}

export function edgePath(from, to, r, { directed = false, reciprocal = false, nodes = [] } = {}) {
  if (from.vertex === to.vertex) {
    const down = from.row >= 1 ? 1 : -1, spread = 0.62;
    const at = (angle, distance) => [from.x + Math.sin(angle) * distance, from.y + down * Math.cos(angle) * distance];
    const [x1, y1] = at(-spread, r), [x2, y2] = at(spread, r + (directed ? 2 : 0)), [c1x, c1y] = at(-0.75, r * 2.35), [c2x, c2y] = at(0.75, r * 2.35);
    return { d: `M ${x1} ${y1} C ${c1x} ${c1y} ${c2x} ${c2y} ${x2} ${y2}` };
  }
  const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy) || 1, nx = -dy / length, ny = dx / length;
  let bend = reciprocal ? r * 1.1 : 0;
  if (!reciprocal) for (const node of nodes) {
    if (node.vertex === from.vertex || node.vertex === to.vertex) continue;
    const hit = pointToSegment(node.x, node.y, from.x, from.y, to.x, to.y);
    if (hit.distance < r + 5) bend = -hit.side * 2 * (r + 12);
  }
  const end = r + (directed ? 3 : 1);
  if (!bend) return { d: `M ${from.x + dx / length * (r + 1)} ${from.y + dy / length * (r + 1)} L ${to.x - dx / length * end} ${to.y - dy / length * end}` };
  const cx = (from.x + to.x) / 2 + nx * bend, cy = (from.y + to.y) / 2 + ny * bend;
  const toward = (p, q, distance) => { const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1; return [p[0] + ex / l * distance, p[1] + ey / l * distance]; };
  const [sx, sy] = toward([from.x, from.y], [cx, cy], r + 1), [tx, ty] = toward([to.x, to.y], [cx, cy], end);
  return { d: `M ${sx} ${sy} Q ${cx} ${cy} ${tx} ${ty}` };
}

/* Visual state of each vertex for a BFS or DFS trace snapshot. */
function traversalRoles(state) {
  if (!state?.method) return {};
  const roles = {};
  if (state.method === 'bfs') {
    for (const vertex of state.queue) roles[vertex] = 'pending';
    for (const vertex of state.finished) roles[vertex] = 'done';
    const scanning = state.result === 'complete' ? null : state.edge ? state.edge[0] : state.activeVertex;
    if (scanning && !state.finished.includes(scanning)) roles[scanning] = 'current';
    else if (scanning && state.phase === 'Finish this adjacency list') roles[scanning] = 'done';
  } else {
    for (const frame of state.frames) roles[frame.vertex] = 'pending';
    for (const vertex of state.finished) roles[vertex] = 'done';
    const top = state.frames.at(-1)?.vertex;
    if (top) roles[top] = 'current';
  }
  return roles;
}

export function stateLabel(state, vertex) {
  if (!state?.method) return null;
  if (state.method === 'bfs') return state.distance[vertex] === null ? null : `d=${state.distance[vertex]}`;
  return state.entryTime[vertex] === null ? null : `${state.entryTime[vertex]}/${state.finishTime[vertex] ?? '…'}`;
}

export function GraphPicture({ graph, state = null, roles = null, labels = null, selected = null, path = null, slots = GRAPH_SLOTS.full, edgeKinds = {}, label = 'Graph' }) {
  const marker = useId(), [ref, { width, base }] = useMeasure();
  const vertexLabels = labels || (state?.method ? Object.fromEntries(graph.vertices.map(vertex => [vertex, stateLabel(state, vertex)])) : null);
  const hasLabels = Boolean(vertexLabels && Object.values(vertexLabels).some(Boolean));
  const labelChars = Math.max(4, ...Object.values(vertexLabels || {}).map(text => (text || '').length));
  const g = graphGeometry(graph, width || 560, base, { slots, labels: Boolean(vertexLabels), labelChars });
  const { positions, r } = g;
  const vertexRoles = roles || traversalRoles(state);
  const same = (pair, from, to) => pair && (pair[0] === from && pair[1] === to || !graph.directed && pair[0] === to && pair[1] === from);
  const pathPairs = path?.slice(1).map((to, index) => [path[index], to]) || [];
  const edges = graph.edges.map(([from, to]) => {
    const reciprocal = graph.directed && from !== to && graph.adjacency[to].includes(from);
    const geometry = edgePath(positions[from], positions[to], r, { directed: graph.directed, reciprocal, nodes: g.nodes });
    const kind = state?.edge && same(state.edge, from, to) ? 'current' : selected && (from === selected || !graph.directed && to === selected) ? 'current' : edgeKinds[`${from}-${to}`] || edgeKinds[`${to}-${from}`] || 'plain';
    return { from, to, d: geometry.d, kind, route: pathPairs.some(pair => same(pair, from, to)) };
  });
  const describe = vertex => {
    const role = vertexRoles[vertex], text = vertexLabels?.[vertex];
    return `${vertex}${role === 'current' ? ' (current)' : role === 'pending' ? (state?.method === 'dfs' ? ' (active frame)' : ' (queued)') : role === 'done' ? ' (finished)' : ''}${text ? ' ' + text : ''}`;
  };
  const aria = `${label}. ${graph.directed ? 'Directed' : 'Undirected'} graph with vertices ${graph.vertices.map(describe).join(', ')}. Edges ${graph.edges.map(edge => edge.join(graph.directed ? ' to ' : ' with ')).join('; ') || 'none'}.${path ? ` Route ${path.join(', ')}.` : ''}`;
  const style = { '--graph-key': `${g.key}px`, '--graph-small': `${g.small}px` };
  return <div className="graph-diagram" ref={ref}>
    <svg width="100%" height={g.height} viewBox={`0 0 ${width || 560} ${g.height}`} style={style} role="img" aria-label={aria}>
      <defs>{['plain', 'current', 'dashed'].map(kind => <marker key={kind} id={`${marker}-${kind}`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className={`graph-arrowhead is-${kind}`} /></marker>)}</defs>
      {edges.filter(edge => edge.route).map(edge => <path key={'band' + edge.from + edge.to} className="graph-route-band" d={edge.d} />)}
      {edges.map(edge => <path key={edge.from + '-' + edge.to} className={`graph-edge is-${edge.kind}`} d={edge.d} markerEnd={graph.directed ? `url(#${marker}-${edge.kind})` : undefined} />)}
      {g.nodes.map(node => {
        const role = vertexRoles[node.vertex], text = vertexLabels?.[node.vertex];
        const above = node.row === -1;
        return <g key={node.vertex} className={`graph-vertex${role ? ' is-' + role : ''}${selected === node.vertex ? ' is-current' : ''}`}>
          <circle cx={node.x} cy={node.y} r={r} />
          <text className="graph-vertex-name" x={node.x} y={node.y + g.key * 0.36} textAnchor="middle">{node.vertex}</text>
          {hasLabels && text && <text className="graph-vertex-state" x={node.x} y={above ? node.y - r - 6 : node.y + r + g.small * 0.95 + 3} textAnchor="middle">{text}</text>}
        </g>;
      })}
    </svg>
  </div>;
}

function GraphLab({ name, title, children }) {
  const id = useId();
  return <section className="graph-lab" data-live-exploration="" data-lab={name} aria-labelledby={id}><h3 id={id} className="graph-sr-only">{title}</h3>{children}</section>;
}

function Steps({ step, count, setStep, restart }) {
  return <>
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
    <span className="graph-step-count" aria-live="polite">Step {step + 1} of {count}</span>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next step</button>
    {restart && <button type="button" onClick={restart}>Restart</button>}
  </>;
}

const Status = ({ state }) => <p className="graph-status" role="status"><strong>{state.phase}.</strong> {state.note}</p>;

export function GraphRepresentationLab() {
  const [draft, setDraft] = useState(edgeText(GRAPH_EDGES)),
    [direction, setDirection] = useState('undirected'),
    [graph, setGraph] = useState(() => buildGraph()),
    [selected, setSelected] = useState('A'),
    [error, setError] = useState('');
  const apply = (text, nextDirection) => {
    const parsed = parseGraphEdges(text);
    if (!parsed.valid) { setError(parsed.error); return; }
    setGraph(buildGraph(parsed.edges, nextDirection === 'directed'));
    setError('');
  };
  const reset = () => { setDraft(edgeText(GRAPH_EDGES)); setDirection('undirected'); setGraph(buildGraph()); setSelected('A'); setError(''); };
  return <GraphLab name="graph-representation" title="Where does one edge appear?">
    <GraphPicture graph={graph} selected={selected} label={`Graph with ${selected} selected; its outgoing edges are amber`} />
    <form className="graph-row" onSubmit={event => { event.preventDefault(); apply(draft, direction); }}>
      <label className="graph-field is-wide">Edges<input value={draft} onChange={event => setDraft(event.target.value)} aria-describedby={error ? 'graph-edge-error' : undefined} /></label>
      <label className="graph-field">Direction<select value={direction} onChange={event => { setDirection(event.target.value); apply(draft, event.target.value); }}><option value="undirected">Undirected</option><option value="directed">Directed</option></select></label>
      <button type="submit">Apply edges</button>
      <button type="button" onClick={reset}>Reset</button>
    </form>
    {error && <p className="graph-error" id="graph-edge-error" role="alert">{error} The drawn graph is unchanged.</p>}
    <p className="graph-status" role="status">From <strong>{selected}</strong>, one step may go to <strong>{graph.adjacency[selected].join(', ') || 'no vertex'}</strong>. {graph.directed ? 'Directed' : 'Undirected'}: {graph.vertices.length} vertices, {graph.edges.length} distinct edge{graph.edges.length === 1 ? '' : 's'}.</p>
    <div className="graph-representations">
      <div><p className="graph-strip-label">Adjacency lists · choose a vertex</p><ul className="graph-adjacency-list">{graph.vertices.map(vertex => <li key={vertex}><button type="button" aria-pressed={selected === vertex} onClick={() => setSelected(vertex)} aria-label={`Select ${vertex}: outgoing neighbors ${graph.adjacency[vertex].join(', ') || 'none'}`}><strong>{vertex}</strong><span>→ {graph.adjacency[vertex].join(', ') || '∅'}</span></button></li>)}</ul></div>
      <div><p className="graph-strip-label">Adjacency matrix · row = from, column = to</p><div className="graph-table-scroll"><table className="graph-adjacency-matrix"><thead><tr><th scope="col"><span className="graph-sr-only">from \ to</span></th>{graph.vertices.map(vertex => <th key={vertex} scope="col">{vertex}</th>)}</tr></thead><tbody>{graph.vertices.map((vertex, index) => <tr key={vertex} className={selected === vertex ? 'is-selected' : ''}><th scope="row">{vertex}</th>{graph.matrix[index].map((value, column) => <td key={column} className={value ? 'has-edge' : ''}>{value}</td>)}</tr>)}</tbody></table></div></div>
    </div>
  </GraphLab>;
}

export function GraphSearchLab() {
  const [method, setMethod] = useState('bfs'),
    [source, setSource] = useState('A'),
    [direction, setDirection] = useState('undirected'),
    [target, setTarget] = useState('E'),
    [step, setStep] = useState(0);
  const [trace, setTrace] = useState(() => graphTraversalTrace());
  const rebuild = (nextMethod, nextSource, nextDirection) => {
    setMethod(nextMethod); setSource(nextSource); setDirection(nextDirection);
    setTrace(graphTraversalTrace(buildGraph(GRAPH_EDGES, nextDirection === 'directed'), nextSource, nextMethod));
    setStep(0);
  };
  const state = trace[step], path = graphPath(state, target), dfs = state.method === 'dfs';
  const pending = dfs ? [...state.frames].reverse() : state.queue;
  const legend = dfs
    ? 'Amber: the top frame, working now, and the edge it inspects. Blue outline: suspended frames on the stack. Dashed and dimmed: finished. Each label is entry time / finish time (… = not finished yet).'
    : 'Amber: the vertex whose list is being scanned, and the edge it inspects. Blue outline: discovered and waiting in the queue. Dashed and dimmed: list finished. d = edges from the start.';
  return <GraphLab name="graph-search" title="What work does the frontier remember?">
    <GraphPicture graph={state.graph} state={state} path={path} label={`${dfs ? 'DFS' : 'BFS'} from ${state.source}, step ${step + 1}`} />
    <div className="graph-row">
      <Steps step={step} count={trace.length} setStep={setStep} restart={() => setStep(0)} />
      <label className="graph-field">Search<select value={method} onChange={event => rebuild(event.target.value, source, direction)}><option value="bfs">BFS (queue)</option><option value="dfs">DFS (frames)</option></select></label>
      <label className="graph-field">Start<select value={source} onChange={event => rebuild(method, event.target.value, direction)}>{GRAPH_VERTICES.map(vertex => <option key={vertex}>{vertex}</option>)}</select></label>
      <label className="graph-field">Edges<select value={direction} onChange={event => rebuild(method, source, event.target.value)}><option value="undirected">Undirected</option><option value="directed">Directed as listed</option></select></label>
    </div>
    <p className="graph-legend">{legend}</p>
    <Status state={state} />
    <div className="graph-strips">
      <div><p className="graph-strip-label">{dfs ? 'Frame stack, top first' : 'Queue, front first'}</p>
        {pending.length ? (dfs
          ? <ol className="graph-frames">{pending.map((frame, index) => { const next = state.graph.adjacency[frame.vertex][frame.nextNeighborIndex]; return <li key={frame.vertex} className={index === 0 ? 'is-top' : ''}><strong>{frame.vertex}</strong><span>{index === 0 ? 'top · ' : ''}next: {next ?? 'none, return'}</span></li>; })}</ol>
          : <ol className="graph-queue">{pending.map((vertex, index) => <li key={vertex}><strong>{vertex}</strong><span>{index === 0 ? 'front · ' : ''}d={state.distance[vertex]}</span></li>)}</ol>)
          : <p className="graph-empty">No pending {dfs ? 'frames' : 'vertices'}.</p>}</div>
      <div><p className="graph-strip-label">{dfs ? 'Entry order' : 'Discovery order'}</p><p className="graph-order">{state.entryOrder.join(' → ')}</p>
        <p className="graph-strip-label">{dfs ? 'Finish order' : 'Lists finished'}</p><p className="graph-order">{state.finishOrder.join(' → ') || 'none yet'}</p></div>
    </div>
    <div className="graph-row">
      <label className="graph-field">Parent route to<select value={target} onChange={event => setTarget(event.target.value)}>{GRAPH_VERTICES.map(vertex => <option key={vertex}>{vertex}</option>)}</select></label>
      <p className="graph-route-result">{path ? `${path.join(' → ')}: ${path.length - 1} edge${path.length === 2 ? '' : 's'}${dfs ? ', a DFS parent route (not promised shortest).' : ', a route with the fewest edges.'}` : state.result === 'complete' ? `${target} is unreachable from ${state.source}.` : `${target} is not discovered yet.`}</p>
    </div>
    <details className="graph-details"><summary>Exact parents{dfs ? ', depths and entry/finish times' : ' and distances'}</summary>
      <div className="graph-table-scroll"><table className="graph-search-table"><thead><tr><th scope="col">Vertex</th><th scope="col">Parent</th><th scope="col">{dfs ? 'Depth' : 'Distance'}</th>{dfs && <th scope="col">Times</th>}</tr></thead><tbody>{state.graph.vertices.map(vertex => <tr key={vertex}><th scope="row">{vertex}</th><td>{state.parent[vertex] ?? (vertex === state.source ? 'start' : '—')}</td><td>{(dfs ? state.depth[vertex] : state.distance[vertex]) ?? '—'}</td>{dfs && <td>{state.entryTime[vertex] === null ? '—' : `${state.entryTime[vertex]}/${state.finishTime[vertex] ?? '…'}`}</td>}</tr>)}</tbody></table></div>
    </details>
  </GraphLab>;
}

/* Grid lab: the trace's layer snapshots. Index k shows every cell with distance ≤ k. */
function layerStates(trace) {
  const layers = trace.filter(state => state.phase === 'Seed every source at distance zero' || state.phase === 'Discover the next layer');
  return [...layers.slice(0, -1), { ...layers.at(-1), path: trace.at(-1).path, result: 'complete' }];
}

export function GridWavefrontLab() {
  const [walls, setWalls] = useState(GRID_DEFAULT_WALLS),
    [target, setTarget] = useState(GRID_DEFAULT_TARGET),
    [sourceMode, setSourceMode] = useState('single'),
    [editing, setEditing] = useState('walls'),
    [layers, setLayers] = useState(() => layerStates(gridWavefrontTrace())),
    [shown, setShown] = useState(null),
    [error, setError] = useState('');
  const last = layers.length - 1, index = shown === null ? last : Math.min(shown, last), state = layers[index];
  const blocked = new Set(state.walls.map(cellKey)), roots = new Set(state.sources.map(cellKey)), frontier = new Set(state.frontier.map(cellKey));
  const path = new Set(index === last && state.path ? state.path.map(cellKey) : []);
  const apply = (nextWalls, nextTarget, nextMode) => {
    const sources = nextMode === 'single' ? [GRID_DEFAULT_SOURCES[0]] : GRID_DEFAULT_SOURCES;
    setLayers(layerStates(gridWavefrontTrace({ walls: nextWalls, target: nextTarget, sources })));
    setShown(null); setWalls(nextWalls); setTarget(nextTarget); setSourceMode(nextMode); setError('');
  };
  const chooseCell = (row, column) => {
    const cell = [row, column], key = cellKey(cell);
    if (editing === 'target') {
      if (blocked.has(key)) { setError('Choose an open cell for the target, or remove its wall first.'); return; }
      apply(walls, cell, sourceMode);
    } else {
      if (roots.has(key) || key === cellKey(target)) { setError('Sources and the target stay open; move the target before walling its cell.'); return; }
      apply(blocked.has(key) ? walls.filter(item => cellKey(item) !== key) : [...walls, cell], target, sourceMode);
    }
  };
  const chooseMode = mode => {
    const newRoots = mode === 'single' ? [GRID_DEFAULT_SOURCES[0]] : GRID_DEFAULT_SOURCES;
    apply(walls.filter(cell => !newRoots.some(root => cellKey(root) === cellKey(cell))), target, mode);
  };
  const targetDistance = state.distance[state.target[0]][state.target[1]];
  const layerWord = index === last ? 'every layer' : `layers up to d = ${index}`;
  return <GraphLab name="grid-wavefront" title="How does equal-cost distance spread through a grid?">
    <div className="grid-board" role="group" aria-label={`Five by five grid showing ${layerWord}. Each cell is a button that ${editing === 'walls' ? 'toggles a wall' : 'chooses the target'}.`}>
      <span className="grid-corner" aria-hidden="true" />
      {[0, 1, 2, 3, 4].map(column => <span key={'c' + column} className="grid-head" aria-hidden="true">{column}</span>)}
      {state.distance.flatMap((row, rowIndex) => [<span key={'r' + rowIndex} className="grid-head" aria-hidden="true">{rowIndex}</span>, ...row.map((distance, columnIndex) => {
        const key = cellKey([rowIndex, columnIndex]), wall = blocked.has(key), source = roots.has(key), isTarget = key === cellKey(state.target);
        const status = wall ? 'wall' : distance === null ? (index === last ? 'not reachable' : 'not reached yet') : `distance ${distance}`;
        return <button type="button" key={key} className={`grid-cell${wall ? ' is-wall' : ''}${distance !== null && !wall ? ' is-reached' : ''}${frontier.has(key) && index !== last ? ' is-frontier' : ''}${path.has(key) ? ' is-route' : ''}${isTarget ? ' is-target' : ''}`} onClick={() => chooseCell(rowIndex, columnIndex)} aria-label={`Row ${rowIndex}, column ${columnIndex}: ${status}${source ? ', source' : ''}${isTarget ? ', target' : ''}${path.has(key) ? ', on the route' : ''}`} aria-pressed={editing === 'walls' ? wall : isTarget}>
          <strong>{wall ? '' : source ? 'S' : distance ?? '·'}</strong>
        </button>;
      })])}
    </div>
    <div className="graph-row">
      <label className="graph-field is-wide">Show layers up to d = {index === last ? `${index} (all)` : index}<input type="range" min="0" max={last} value={index} onChange={event => setShown(Number(event.target.value))} /></label>
    </div>
    <div className="graph-row">
      <label className="graph-field">Click a cell to<select value={editing} onChange={event => setEditing(event.target.value)}><option value="walls">toggle a wall</option><option value="target">move the target</option></select></label>
      <label className="graph-field">Sources<select value={sourceMode} onChange={event => chooseMode(event.target.value)}><option value="single">One: (0, 0)</option><option value="multiple">Two: (0, 0) and (4, 4)</option></select></label>
      <button type="button" onClick={() => apply([], target, sourceMode)}>Clear walls</button>
      <button type="button" onClick={() => { setEditing('walls'); apply(GRID_DEFAULT_WALLS, GRID_DEFAULT_TARGET, 'single'); }}>Reset</button>
    </div>
    {error && <p className="graph-error" role="alert">{error}</p>}
    <p className="graph-status" role="status">Target {cellText(state.target)}: <strong>{targetDistance === null ? (index === last ? 'unreachable' : 'not reached in these layers') : `${targetDistance} moves`}</strong>{index === last && state.path ? `, route ${state.path.map(cellText).join(' → ')}.` : '.'}</p>
    <p className="graph-legend">Numbers count moves from the nearest source; · is open but not reached; hatched cells are walls; S is a source (distance 0). Amber ring: the target. Blue outline: the newest layer, waiting in the queue. Light fill: the reported parent route, shown once every layer is drawn.</p>
  </GraphLab>;
}

export function DirectedCycleFigure() {
  const { dag, cycle, dagRevisit, backEdge } = directedCycleExamples();
  const dagState = graphTraversalTrace(dag, 'A', 'dfs').find(state => state.phase === 'Do not enter a discovered vertex again' && state.edge?.join('') === dagRevisit.join(''));
  const cycleState = graphTraversalTrace(cycle, 'A', 'dfs').find(state => state.phase === 'Do not enter a discovered vertex again' && state.edge?.join('') === backEdge.join(''));
  return <figure className="graph-figure">
    <div className="graph-panels">
      <div><p className="graph-panel-label">The diamond: C → D reaches finished D</p>
        <GraphPicture graph={dag} state={dagState} slots={GRAPH_SLOTS.diamond} label="Directed diamond during DFS from A: C examines D, which is already finished" /></div>
      <div><p className="graph-panel-label">The diamond plus D → A: D → A reaches active A</p>
        <GraphPicture graph={cycle} state={cycleState} slots={GRAPH_SLOTS.diamond} label="Directed diamond plus D to A during DFS from A: D examines A, which is still an active frame" /></div>
    </div>
    <figcaption className="graph-caption">Amber: the frame working now and the edge it inspects. Blue outline: active frames below it. Dashed and dimmed: finished. Labels are entry/finish times (… = not finished yet).</figcaption>
  </figure>;
}
