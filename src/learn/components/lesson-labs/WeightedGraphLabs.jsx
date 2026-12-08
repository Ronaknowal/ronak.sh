/* Drawings and labs for Shortest Paths, Spanning Trees & Topological Ordering.
   Vocabulary (docs/teaching/algorithms-data-structures/visual-vocabulary.md):
   - A vertex is a charcoal circle with a sand outline and its ID; when a lab tracks a value for it
     (distance, budgeted cost, remaining indegree) the value sits inside the circle under the ID.
   - An edge carries its weight in a small box on its own stroke; a directed edge has an arrowhead.
     Weight boxes are placed along their own edge so that no box covers a vertex or another box.
   - Active step: the vertex being removed or the edge being relaxed/inspected has an amber outline
     (amber dashed stroke for an edge).
   - Pending work (a queued tentative distance, a ready job) has a blue outline.
   - Finalized or settled vertices are dashed and dimmed. Emitted jobs and vertices already inside
     Prim's tree get a light neutral fill.
   - A chosen route, accepted forest edges and a returned cycle witness are a thick amber band
     under the stroke. A removed edge is dim, dashed and struck with ×.
   - Unbounded below (−∞) is a double ring plus the −∞ value; colour is never the only cue.
   No green or olive. Drawings are SVG at most 340 units wide; their size follows the reader's text
   size up to the column width, and text sizes are explicit classes (13 units or more). */
import { useId, useMemo, useState } from 'react';
import { GRAPH_LABELS, ROUTE_TEXT, NEGATIVE_TEXT, FOREST_TEXT, DEPENDENCY_TEXT, DEPENDENCY_CYCLE_TEXT, JOB_DURATIONS, formatCost, parseWeightedEdges, dijkstraTrace, bellmanFordTrace, recoverRoute, spanningForestTrace, dependencyState, criticalSchedule } from '../../data/weighted-graph-models.js';
import { DRAW_WIDTH, LAB_HEIGHT, LAB_POSITIONS, VERTEX_RADIUS as R, edgeGeometry, placeWeightLabels, quad } from './weighted-graph-geometry.js';
import './weighted-graph-labs.css';

const label = vertex => GRAPH_LABELS[vertex];
const cost = formatCost;
const W = DRAW_WIDTH;
/** The drawing grows with the reader's text size until the column limits it (340 units ≈ 25em). */
const fit = (width = W) => ({ maxWidth: `${(width / 13.6).toFixed(2)}em` });

/**
 * A weighted graph drawing.
 * band: edge IDs under a thick amber band; current: edge IDs drawn amber dashed; struck: dim dashed ×;
 * dim: thin dim edges; strong: edges drawn as solid thick sand strokes.
 */
export function GraphDrawing({
  edges, positions = LAB_POSITIONS, count = 6, width = W, height = LAB_HEIGHT, directed = true, weighted = true,
  band = [], current = [], struck = [], dim = [], strong = [], vertexClass = [], values = [], labelText,
  tags = [], under = null, over = null, obstacles = [], title,
}) {
  const marker = useId().replace(/:/g, '');
  const currentIds = Array.isArray(current) ? current : current == null ? [] : [current];
  const geometry = useMemo(() => edgeGeometry(edges, positions, directed), [edges, positions, directed]);
  const texts = geometry.map(({ edge }) => labelText ? labelText(edge) : cost(edge.weight));
  const textKey = texts.join('|');
  // Placement depends only on the graph and its label texts, never on the trace state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const labels = useMemo(() => weighted ? placeWeightLabels(geometry, texts, positions, count, { width, height, obstacles }) : [], [geometry, textKey, weighted, count, width, height]);
  const kind = id => currentIds.includes(id) ? 'is-current' : struck.includes(id) ? 'is-struck' : strong.includes(id) ? 'is-strong' : dim.includes(id) ? 'is-dim' : '';
  return <svg className="wg-svg" viewBox={`0 0 ${width} ${height}`} style={fit(width)} role="img" aria-label={title}>
    <defs>
      <marker id={`${marker}-n`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" className="wg-head" /></marker>
      <marker id={`${marker}-a`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" className="wg-head is-amber" /></marker>
      <marker id={`${marker}-d`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" className="wg-head is-dim" /></marker>
    </defs>
    {under}
    {geometry.map(({ edge, a, b, c }) => band.includes(edge.id) && <path key={`band-${edge.id}`} className="wg-band" d={`M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`} />)}
    {geometry.map(({ edge, a, b, c, point }, index) => {
      const style = kind(edge.id);
      const head = style === 'is-current' ? 'a' : style === 'is-struck' || style === 'is-dim' ? 'd' : 'n';
      const crossAt = labels[index] && labels[index].t <= 0.5 ? Math.min(0.85, labels[index].t + 0.32) : Math.max(0.15, (labels[index]?.t ?? 0.62) - 0.32);
      const [mx, my] = point(crossAt);
      return <g key={edge.id} className={`wg-edge ${style}`}>
        <path d={`M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`} markerEnd={directed ? `url(#${marker}-${head})` : undefined} />
        {style === 'is-struck' && <path className="wg-cross" d={`M${mx - 6},${my - 6}L${mx + 6},${my + 6}M${mx + 6},${my - 6}L${mx - 6},${my + 6}`} />}
      </g>;
    })}
    {labels.map((place, index) => {
      const id = geometry[index].edge.id;
      const nearX = Math.min(place.box.x1, Math.max(place.box.x0, place.anchor[0]));
      const nearY = Math.min(place.box.y1, Math.max(place.box.y0, place.anchor[1]));
      return <g key={`w-${id}`} className={`wg-weight ${kind(id)}`}>
        {place.offset !== 0 && <line className="wg-leader" x1={place.anchor[0]} y1={place.anchor[1]} x2={nearX} y2={nearY} />}
        <rect x={place.x - place.w / 2} y={place.y - place.h / 2} width={place.w} height={place.h} rx="3" />
        <text x={place.x} y={place.y + 4.6} className="wg-t13 wg-mono wg-mid">{texts[index]}</text>
      </g>;
    })}
    {positions.slice(0, count).map(([x, y], vertex) => {
      const value = values[vertex];
      const state = vertexClass[vertex] || '';
      return <g key={vertex} className={`wg-vertex ${state}`}>
        {state.includes('is-unbounded') && <circle className="wg-ring" cx={x} cy={y} r={R + 4.5} />}
        <circle cx={x} cy={y} r={R} />
        {value == null || value === ''
          ? <text x={x} y={y + 5.5} className="wg-t16 wg-mid wg-id">{label(vertex) ?? vertex}</text>
          : <><text x={x} y={y - 2} className="wg-t14 wg-mid wg-id">{label(vertex) ?? vertex}</text><text x={x} y={y + 13} className="wg-t13 wg-mid wg-mono wg-value">{value}</text></>}
      </g>;
    })}
    {tags.map(tag => <text key={`${tag.x},${tag.y},${tag.text}`} x={tag.x} y={tag.y} className={`wg-t13 wg-tag ${tag.anchor === 'start' ? '' : tag.anchor === 'end' ? 'wg-end' : 'wg-mid'} ${tag.className || ''}`}>{tag.text}</text>)}
    {over}
  </svg>;
}

function EdgeList({ edges, directed = true, weighted = true }) {
  return <div className="wg-scroll" tabIndex="0" role="region" aria-label="Edge list"><table className="wg-table"><thead><tr><th>Edge ID</th><th>Connection</th>{weighted && <th>Weight</th>}</tr></thead><tbody>{edges.map(edge => <tr key={edge.id}><td>{edge.id}</td><td>{label(edge.u)} {directed ? '→' : '—'} {label(edge.v)}</td>{weighted && <td>{cost(edge.weight)}</td>}</tr>)}</tbody></table>{!edges.length && <p>No edges. All six vertices still exist.</p>}</div>;
}
function Steps({ step, length, onChange }) {
  return <div className="wg-steps"><button type="button" onClick={() => onChange(step - 1)} disabled={step === 0}>Previous</button><span className="wg-count">State {step + 1} of {length}</span><button type="button" onClick={() => onChange(step + 1)} disabled={step === length - 1}>Next step</button><button type="button" onClick={() => onChange(0)} disabled={step === 0}>Restart</button></div>;
}
function VertexSelect({ title, value, onChange }) {
  return <label className="wg-select">{title}<select value={value} onChange={event => onChange(Number(event.target.value))}>{GRAPH_LABELS.map((name, vertex) => <option key={name} value={vertex}>{name}</option>)}</select></label>;
}
function EdgeEditor({ draft, setDraft, onApply, error, weighted = true, nonnegative = false, directed = true, onReset }) {
  return <details className="wg-details"><summary>Edit the graph</summary>
    <p>A–F always exist. One {weighted ? 'source, destination and integer weight' : 'prerequisite and dependent'} per line, at most 12 edges{weighted ? `, weights ${nonnegative ? '0' : '−25'} to 25` : ''}. No self-loops and no repeated {directed ? 'ordered' : 'unordered'} pair. {directed ? 'Opposite directions may both appear.' : 'Each line is one undirected edge.'} Applying a draft restarts the trace.</p>
    <form onSubmit={event => {
      event.preventDefault();
      onApply();
    }}><label className="wg-select">Edge draft<textarea rows="7" value={draft} onChange={event => setDraft(event.target.value)} spellCheck="false" maxLength={1000} /></label>
      <div className="wg-controls"><button type="submit">Apply graph</button><button type="button" onClick={onReset}>Reset example</button></div>
      {error && <p className="wg-error" role="alert">{error} The applied graph is unchanged.</p>}
    </form>
  </details>;
}
function useGraphEditor(initial, options) {
  const [draft, setDraft] = useState(initial);
  const [edges, setEdges] = useState(() => parseWeightedEdges(initial, options));
  const [error, setError] = useState('');
  const apply = (text = draft) => {
    try {
      setEdges(parseWeightedEdges(text, options));
      setError('');
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    }
  };
  const reset = () => {
    setDraft(initial);
    apply(initial);
  };
  return { draft, setDraft, edges, error, apply, reset };
}
function LabSection({ title, children }) {
  const id = useId();
  return <section className="wg-lab" aria-labelledby={id} data-live-exploration=""><h3 id={id} className="wg-hidden">{title}</h3>{children}</section>;
}

export function DijkstraFrontierLab() {
  const editor = useGraphEditor(ROUTE_TEXT, { nonnegative: true });
  const [source, setSource] = useState(0);
  const [target, setTarget] = useState(4);
  const [step, setStep] = useState(0);
  const trace = useMemo(() => dijkstraTrace(6, editor.edges, source), [editor.edges, source]);
  const state = trace[Math.min(step, trace.length - 1)];
  const route = state.settled[target] ? recoverRoute(state.parents, source, target) : null;
  const vertexClass = GRAPH_LABELS.map((_, vertex) => vertex === state.current ? 'is-active' : state.settled[vertex] ? 'is-done' : state.distances[vertex] < Infinity ? 'is-pending' : '');
  return <LabSection title="Dijkstra: one best distance, several physical queue entries">
    <GraphDrawing edges={editor.edges} current={state.edgeId} band={route?.edgeIds || []} vertexClass={vertexClass} values={state.distances.map(cost)}
      title={`Directed weighted graph from source ${label(source)}. Each vertex shows its current best distance.`} />
    <div className="wg-controls">
      <VertexSelect title="Source" value={source} onChange={value => {
        setSource(value);
        setStep(0);
      }} />
      <VertexSelect title="Route target" value={target} onChange={setTarget} />
      <Steps step={step} length={trace.length} onChange={setStep} />
    </div>
    <p className="wg-live" role="status">{state.message}</p>
    <p className="wg-readout">Queue, cheapest first:{' '}
      {state.queue.length ? <span className="wg-chips">{state.queue.map(entry => {
        const stale = entry.distance !== state.distances[entry.vertex];
        return <span key={entry.ticket} className={stale ? 'is-stale' : ''}>{label(entry.vertex)} {entry.distance}{stale ? ' stale' : ''}</span>;
      })}</span> : 'empty.'}
    </p>
    <p className="wg-readout">Route to {label(target)}: {route ? `${route.vertices.map(label).join(' → ')}, cost ${cost(state.distances[target])}.` : state.kind === 'done' ? 'none; it is unreachable from this source.' : 'not final yet.'}</p>
    <details className="wg-details"><summary>Exact values</summary>
      <div className="wg-scroll" tabIndex="0" role="region" aria-label="Distances, parents and status"><table className="wg-table"><thead><tr><th>Vertex</th><th>Best</th><th>Parent</th><th>Status</th></tr></thead><tbody>{GRAPH_LABELS.map((name, vertex) => <tr key={name}><th>{name}</th><td>{cost(state.distances[vertex])}</td><td>{state.parents[vertex] ? label(state.parents[vertex].vertex) : '—'}</td><td>{state.settled[vertex] ? 'final' : state.distances[vertex] < Infinity ? 'tentative' : 'unknown'}</td></tr>)}</tbody></table></div>
      <EdgeList edges={editor.edges} />
    </details>
    <EdgeEditor {...editor} nonnegative onApply={() => {
      if (editor.apply()) setStep(0);
    }} onReset={() => {
      editor.reset();
      setStep(0);
      setSource(0);
      setTarget(4);
    }} />
  </LabSection>;
}

export function BellmanFordPassLab() {
  const editor = useGraphEditor(NEGATIVE_TEXT, {});
  const [source, setSource] = useState(0);
  const [step, setStep] = useState(0);
  const trace = useMemo(() => bellmanFordTrace(6, editor.edges, source), [editor.edges, source]);
  const state = trace[Math.min(step, trace.length - 1)];
  const detect = state.pass === 6;
  const writers = state.previous && !detect ? state.candidates.filter(candidate => {
    const edge = editor.edges[candidate.edgeId];
    return state.changed.includes(edge.v) && candidate.cost === state.distances[edge.v];
  }).map(candidate => candidate.edgeId) : [];
  const vertexClass = state.distances.map((value, vertex) => value === -Infinity ? 'is-unbounded' : (detect ? state.seeds.includes(vertex) : state.changed.includes(vertex)) ? 'is-active' : '');
  const changes = state.previous && !detect ? state.changed.map(vertex => `${label(vertex)} ${cost(state.previous[vertex])} → ${cost(state.distances[vertex])}`) : [];
  return <LabSection title="Bellman–Ford: only the previous row may supply a candidate">
    <GraphDrawing edges={editor.edges} current={writers} vertexClass={vertexClass} values={state.distances.map(cost)}
      title={`Directed signed graph from source ${label(source)}. Each vertex shows its value in the current row.`} />
    <div className="wg-controls">
      <VertexSelect title="Source" value={source} onChange={value => {
        setSource(value);
        setStep(0);
      }} />
      <Steps step={step} length={trace.length} onChange={setStep} />
    </div>
    <p className="wg-live" role="status">{state.message}{changes.length ? ` Changed: ${changes.join('; ')}.` : state.pass > 0 && !detect ? ' Nothing changed in this row.' : ''}{detect ? ` Detection seeds: ${state.seeds.map(label).join(', ') || 'none'}. Unbounded below: ${state.affected.map(label).join(', ') || 'none'}.` : ''}</p>
    <div className="wg-scroll" tabIndex="0" role="region" aria-label="Distance rows by edge budget"><table className="wg-table wg-rows"><thead><tr><th>≤k</th>{GRAPH_LABELS.map(name => <th key={name}>{name}</th>)}</tr></thead><tbody>{trace.slice(0, step + 1).map(row => <tr key={row.pass} className={row.pass === state.pass ? 'is-current-row' : ''}><th>{row.pass === 6 ? 'all' : `≤${row.pass}`}</th>{row.distances.map((value, vertex) => <td key={vertex}>{cost(value)}</td>)}</tr>)}</tbody></table></div>
    <details className="wg-details"><summary>Exact values</summary>
      {state.previous ? <div className="wg-scroll" tabIndex="0" role="region" aria-label="This row's edge candidates"><table className="wg-table"><thead><tr><th>Edge</th><th>Previous row + weight</th><th>Candidate</th></tr></thead><tbody>{state.candidates.map(candidate => {
        const edge = editor.edges[candidate.edgeId];
        return <tr key={edge.id}><td>{label(edge.u)}→{label(edge.v)}</td><td>{cost(candidate.fromCost)} + ({cost(edge.weight)})</td><td>{cost(candidate.cost)}</td></tr>;
      })}</tbody></table></div> : <p>Row ≤0 has no candidates: only the source is 0.</p>}
      <EdgeList edges={editor.edges} />
    </details>
    <EdgeEditor {...editor} onApply={() => {
      if (editor.apply()) setStep(0);
    }} onReset={() => {
      editor.reset();
      setSource(0);
      setStep(0);
    }} />
  </LabSection>;
}

export function SpanningForestLab() {
  const editor = useGraphEditor(FOREST_TEXT, { directed: false });
  const [method, setMethod] = useState('kruskal');
  const [step, setStep] = useState(0);
  const trace = useMemo(() => spanningForestTrace(6, editor.edges, method), [editor.edges, method]);
  const state = trace[Math.min(step, trace.length - 1)];
  const groups = [...new Set(state.components)].map(root => GRAPH_LABELS.filter((_, vertex) => state.components[vertex] === root).join(' '));
  const vertexClass = method === 'prim' ? state.visited.map(value => value ? 'is-emitted' : '') : [];
  return <LabSection title="Minimum spanning forest: a global edge order or one growing boundary">
    <GraphDrawing edges={editor.edges} directed={false} band={state.accepted} current={state.edgeId} vertexClass={vertexClass}
      title="Undirected weighted graph. Accepted edges carry an amber band; the inspected edge is amber dashed." />
    <div className="wg-controls">
      <label className="wg-select">Growth rule<select value={method} onChange={event => {
        setMethod(event.target.value);
        setStep(0);
      }}><option value="kruskal">Kruskal, global order</option><option value="prim">Prim, crossing frontier</option></select></label>
      <Steps step={step} length={trace.length} onChange={setStep} />
    </div>
    <p className="wg-live" role="status">{state.message}</p>
    <p className="wg-readout">Total {cost(state.total)} from {state.accepted.length} accepted {state.accepted.length === 1 ? 'edge' : 'edges'}. Components: <span className="wg-chips">{groups.map(group => <span key={group}>{group}</span>)}</span></p>
    <p className="wg-readout">{method === 'kruskal' ? 'Remaining edges, lightest first:' : 'Queued crossing edges, lightest first:'}{' '}
      {state.queue.length ? <span className="wg-chips">{state.queue.map((id, index) => {
        const edge = editor.edges.find(item => item.id === id);
        return <span key={`${id}-${index}`}>{label(edge.u)}—{label(edge.v)} {cost(edge.weight)}</span>;
      })}</span> : 'none.'}
    </p>
    <details className="wg-details"><summary>Exact values</summary><EdgeList edges={editor.edges} directed={false} /></details>
    <EdgeEditor {...editor} directed={false} onApply={() => {
      if (editor.apply()) setStep(0);
    }} onReset={() => {
      editor.reset();
      setMethod('kruskal');
      setStep(0);
    }} />
  </LabSection>;
}

/** Jobs on a line in a given order. Forward dependencies arc above; a dependency that points
 * backward is drawn below, amber dashed. Only edges between drawn jobs appear. */
export function OrderLine({ order, edges, title, slots = 6 }) {
  const marker = useId().replace(/:/g, '');
  const gap = (W - 56) / Math.max(1, slots - 1);
  const x = index => 28 + index * gap;
  const position = new Map(order.map((vertex, index) => [vertex, index]));
  const shown = edges.filter(edge => position.has(edge.u) && position.has(edge.v));
  const span = edge => Math.abs(position.get(edge.v) - position.get(edge.u));
  const back = shown.filter(edge => position.get(edge.v) < position.get(edge.u));
  const up = Math.max(1, ...shown.filter(edge => !back.includes(edge)).map(span));
  const y = 30 + 10 * up;
  const height = y + 24 + (back.length ? 18 + 10 * Math.max(...back.map(span)) : 4);
  const r = 17;
  return <svg className="wg-svg" viewBox={`0 0 ${W} ${height}`} style={fit()} role="img" aria-label={title}>
    <defs>
      <marker id={`${marker}-n`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" className="wg-head" /></marker>
      <marker id={`${marker}-a`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L8 4L0 8Z" className="wg-head is-amber" /></marker>
    </defs>
    {shown.map(edge => {
      const x1 = x(position.get(edge.u)), x2 = x(position.get(edge.v));
      const backward = x2 < x1;
      const lift = 20 * span(edge) + 6;
      const angle = Math.min(72, 8 + 24 * span(edge)) * Math.PI / 180;
      const sign = backward ? 1 : -1;
      const dx = r * Math.sin(angle), dy = r * Math.cos(angle);
      const start = [x1 + (backward ? -dx : dx), y + sign * dy];
      const end = [x2 + (backward ? dx + 3 : -dx - 3), y + sign * (dy + 4)];
      const cy = y + sign * (r + lift);
      return <path key={edge.id} className={`wg-order-arc ${backward ? 'is-current' : ''}`} d={`M${start.join(',')} Q${(start[0] + end[0]) / 2},${cy} ${end.join(',')}`} markerEnd={`url(#${marker}-${backward ? 'a' : 'n'})`} />;
    })}
    {order.map((vertex, index) => <g key={vertex} className="wg-vertex is-emitted"><circle cx={x(index)} cy={y} r={r} /><text x={x(index)} y={y + 5.5} className="wg-t16 wg-mid wg-id">{label(vertex)}</text></g>)}
  </svg>;
}

export function TopologicalDependencyLab() {
  const editor = useGraphEditor(DEPENDENCY_TEXT, { weighted: false });
  const [order, setOrder] = useState([]);
  const state = dependencyState(6, editor.edges, order);
  const cycleEdges = state.cycle ? state.cycle.slice(1).map((vertex, index) => editor.edges.find(edge => edge.u === state.cycle[index] && edge.v === vertex).id) : [];
  const hasBackEdge = editor.edges.some(edge => edge.u === 4 && edge.v === 2);
  const status = vertex => order.includes(vertex) ? 'emitted' : state.ready.includes(vertex) ? 'ready' : 'waiting';
  const vertexClass = GRAPH_LABELS.map((_, vertex) => ({ emitted: 'is-emitted', ready: 'is-pending', waiting: '' })[status(vertex)]);
  return <LabSection title="Topological order: choose among jobs whose prerequisites are done">
    <GraphDrawing edges={editor.edges} weighted={false} band={cycleEdges} vertexClass={vertexClass} values={GRAPH_LABELS.map((_, vertex) => order.includes(vertex) ? '' : String(state.indegrees[vertex]))}
      title="Dependency graph: an arrow means finish the source before the destination. Each waiting job shows its remaining prerequisites." />
    <div className="wg-controls">
      {state.ready.map(vertex => <button key={vertex} type="button" onClick={() => setOrder([...order, vertex])}>Emit {label(vertex)}</button>)}
      <button type="button" disabled={!order.length} onClick={() => setOrder(order.slice(0, -1))}>Undo</button>
      <button type="button" disabled={!order.length} onClick={() => setOrder([])}>Restart</button>
      <button type="button" onClick={() => {
        const text = hasBackEdge ? editor.edges.filter(edge => !(edge.u === 4 && edge.v === 2)).map(edge => `${label(edge.u)} ${label(edge.v)}`).join('\n') : DEPENDENCY_CYCLE_TEXT;
        editor.setDraft(text);
        editor.apply(text);
        setOrder([]);
      }}>{hasBackEdge ? 'Remove E→C' : 'Add E→C'}</button>
    </div>
    <p className="wg-live" role="status">{state.complete ? 'Complete: every dependency points forward in the output.' : state.cycle ? `No job is ready. Cycle witness: ${state.cycle.map(label).join(' → ')}. Still waiting: ${state.remaining.map(label).join(', ')}; waiting does not mean on the cycle.` : `Ready now: ${state.ready.map(label).join(', ')}. Each has no remaining prerequisite.`}</p>
    <p className="wg-readout">Output so far{order.length ? ':' : ': empty.'}</p>
    {order.length > 0 && <OrderLine order={order} edges={editor.edges} title={`Output order ${order.map(label).join(', ')} with its dependencies, all pointing right`} />}
    <details className="wg-details"><summary>Exact values</summary>
      <div className="wg-scroll" tabIndex="0" role="region" aria-label="Remaining prerequisites"><table className="wg-table"><thead><tr><th>Job</th><th>Remaining prerequisites</th><th>Status</th></tr></thead><tbody>{GRAPH_LABELS.map((name, vertex) => <tr key={name}><th>{name}</th><td>{state.indegrees[vertex]}</td><td>{status(vertex)}</td></tr>)}</tbody></table></div>
      <EdgeList edges={editor.edges} weighted={false} />
    </details>
    <EdgeEditor {...editor} weighted={false} onApply={() => {
      if (editor.apply()) setOrder([]);
    }} onReset={() => {
      editor.reset();
      setOrder([]);
    }} />
  </LabSection>;
}

/** Static figure: the default jobs on a line, then the same line with E→C added. */
export function TopologicalLineFigure() {
  const edges = parseWeightedEdges(DEPENDENCY_TEXT, { weighted: false });
  const cycle = parseWeightedEdges(DEPENDENCY_CYCLE_TEXT, { weighted: false });
  const order = dependencyState(6, edges, [0, 1, 2, 3, 4, 5]).order;
  return <figure className="wg-figure">
    <div className="wg-panels">
      <div className="wg-panel"><OrderLine order={order} edges={edges} title="Jobs A to F on a line in the order A, B, C, D, E, F; all six dependency arrows point right" /><p className="wg-panel-note">A, B, C, D, E, F: all six arrows point right.</p></div>
      <div className="wg-panel"><OrderLine order={order} edges={cycle} title="The same line after adding E→C; that arrow has to point left" /><p className="wg-panel-note">Add E→C and it points left. Moving C after E makes C→E point left instead.</p></div>
    </div>
  </figure>;
}

const TRIANGLE = Object.freeze([[40, 98], [150, 30], [260, 98]]);
export function RouteVersusNetworkFigure() {
  const edges = [{ id: 0, u: 0, v: 1, weight: 2 }, { id: 1, u: 1, v: 2, weight: 2 }, { id: 2, u: 0, v: 2, weight: 3 }];
  const mst = spanningForestTrace(3, edges).at(-1);
  const routes = dijkstraTrace(3, [...edges, ...edges.map(edge => ({ ...edge, id: edge.id + 3, u: edge.v, v: edge.u }))], 0).at(-1);
  const routeTree = routes.parents.flatMap(parent => parent ? [parent.edgeId % 3] : []);
  const routeTotal = routeTree.reduce((sum, id) => sum + edges[id].weight, 0);
  return <figure className="wg-figure">
    <div className="wg-panels">
      <div className="wg-panel"><GraphDrawing edges={edges} directed={false} positions={TRIANGLE} count={3} width={300} height={124} band={mst.accepted} dim={[2]}
        title="Minimum spanning tree: A⁠—⁠B 2 and B⁠—⁠C 2 carry the band; A⁠—⁠C 3 is unused" />
        <p className="wg-panel-note">Cheapest network: install A⁠—⁠B and B⁠—⁠C, total {mst.total}. The route A→C inside it costs 4.</p></div>
      <div className="wg-panel"><GraphDrawing edges={edges} directed={false} positions={TRIANGLE} count={3} width={300} height={124} band={routeTree} dim={[1]}
        title="Shortest routes from A: A⁠—⁠B 2 and A⁠—⁠C 3 carry the band; B⁠—⁠C 2 is unused" />
        <p className="wg-panel-note">Cheapest routes from A: keep A⁠—⁠B and A⁠—⁠C, total {routeTotal}. The route A→C costs {routes.distances[2]}.</p></div>
    </div>
    <figcaption>One graph, two questions. Tree weight and source-to-target distance are different quantities, so the two answers keep different edges.</figcaption>
  </figure>;
}

/** The proof picture for Dijkstra on the default lab graph, at the moment B 2 is about to be removed. */
const SAFETY = Object.freeze([[45, 135], [270, 55], [140, 135], [270, 205]]);
export function DijkstraSafetyFigure() {
  const edges = [{ id: 0, u: 0, v: 1, weight: 10 }, { id: 1, u: 0, v: 2, weight: 1 }, { id: 2, u: 2, v: 1, weight: 1 }, { id: 3, u: 2, v: 3, weight: 8 }];
  const marker = useId().replace(/:/g, '');
  const suffix = [[287, 192], [322, 130], [289, 68]];
  const suffixPoints = Array.from({ length: 17 }, (_, index) => quad(suffix[0], suffix[1], suffix[2], index / 16));
  return <figure className="wg-figure">
    <GraphDrawing edges={edges} positions={SAFETY} count={4} height={252} band={[1, 2]} dim={[0]} strong={[3]}
      vertexClass={['is-done', 'is-active', 'is-done', 'is-pending']} values={['0', '2', '1', '9']}
      obstacles={[suffixPoints]}
      title="Finalized set S holds A and C. B, at 2, is the cheapest queued candidate. A route to B that leaves S along C→D reaches D at 9 and can only grow afterwards."
      under={<><ellipse className="wg-cloud" cx="92" cy="135" rx="86" ry="46" /><text x="92" y="200" className="wg-t13 wg-mid wg-tag">S, finalized</text></>}
      tags={[{ x: 45, y: 172, text: 's' }, { x: 140, y: 172, text: 'x' }, { x: 270, y: 24, text: 'u', className: 'wg-amber' }, { x: 270, y: 245, text: 'y', className: 'wg-blue' }]}
      over={<g>
        <defs><marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L8 4L0 8Z" className="wg-head" /></marker></defs>
        <path className="wg-hypothetical" d={`M${suffix[0].join(',')} Q${suffix[1].join(',')} ${suffix[2].join(',')}`} markerEnd={`url(#${marker})`} />
        <text x="310" y="135" className="wg-t13 wg-tag">≥ 0</text>
      </g>} />
    <figcaption>The default lab graph just before B is finalized. A and C are finalized; B's current best is 2 through A→C→B (banded), and its older entry 10 through A→B is still queued. D is queued at 9 through C→D. The dashed curve stands for any rest of a route from D to B.</figcaption>
  </figure>;
}

/** Cut exchange on the lab's forest graph: a completion that crosses with f, then with e instead. */
export function CutExchangeFigure() {
  const edges = parseWeightedEdges(FOREST_TEXT, { directed: false });
  const forest = [2, 1, 6, 8];
  const e = 3, f = 4;
  const cutCurve = [[160, 2], [160, 96], [198, 120], [198, 222]];
  const cutPoints = Array.from({ length: 25 }, (_, index) => {
    const t = index / 24, s = 1 - t;
    return [0, 1].map(k => s * s * s * cutCurve[0][k] + 3 * s * s * t * cutCurve[1][k] + 3 * s * t * t * cutCurve[2][k] + t * t * t * cutCurve[3][k]);
  });
  const labelText = edge => edge.id === e ? `e ${edge.weight}` : edge.id === f ? `f ${edge.weight}` : cost(edge.weight);
  const totalOf = ids => ids.reduce((sum, id) => sum + edges[id].weight, 0);
  const cut = <><path className="wg-cut" d={`M${cutCurve[0].join(',')} C${cutCurve.slice(1).map(point => point.join(',')).join(' ')}`} /><text x="204" y="219" className="wg-t13 wg-tag">cut</text></>;
  const cycle = <polygon className="wg-cycle" points={[LAB_POSITIONS[1], LAB_POSITIONS[3], LAB_POSITIONS[2]].map(point => point.join(',')).join(' ')} />;
  return <figure className="wg-figure">
    <div className="wg-panels">
      <div className="wg-panel"><GraphDrawing edges={edges} directed={false} band={forest} strong={[f]} current={[e]} dim={[0, 5, 7]} labelText={labelText} obstacles={[cutPoints]}
        under={<>{cycle}{cut}</>} title={`A spanning tree T made of the accepted forest plus f = C⁠—⁠D, total ${totalOf([...forest, f])}. Adding e = B⁠—⁠D closes the cycle B, D, C.`} />
        <p className="wg-panel-note">Before: T is the accepted forest plus f = C⁠—⁠D, total {totalOf([...forest, f])}. Adding e = B⁠—⁠D closes the tinted cycle B, D, C.</p></div>
      <div className="wg-panel"><GraphDrawing edges={edges} directed={false} band={[...forest, e]} struck={[f]} dim={[0, 5, 7]} labelText={labelText} obstacles={[cutPoints]}
        under={cut} title={`After the exchange: the forest plus e = B⁠—⁠D, total ${totalOf([...forest, e])}; f is removed.`} />
        <p className="wg-panel-note">After: remove f and keep e. Still a spanning tree, total {totalOf([...forest, e])}.</p></div>
    </div>
    <figcaption>The cut separates A, B, C from D, E, F. The banded edges were accepted earlier and none crosses the cut. Its crossing edges are B⁠—⁠D 5, C⁠—⁠D 8 and C⁠—⁠E 10, so e = B⁠—⁠D is a lightest one.</figcaption>
  </figure>;
}

export function CriticalPathFigure() {
  const edges = parseWeightedEdges(DEPENDENCY_TEXT, { weighted: false });
  const schedule = criticalSchedule(6, edges, JOB_DURATIONS);
  const marker = useId().replace(/:/g, '');
  const left = 30, right = 326, top = 30, rowH = 30, barH = 18;
  const scale = (right - left) / schedule.makespan;
  const x = time => left + time * scale;
  const rowY = vertex => top + vertex * rowH;
  const height = top + 6 * rowH;
  const critical = new Set(schedule.chain);
  const binding = edges.filter(edge => schedule.starts[edge.v] === schedule.finishes[edge.u])
    .filter((edge, index, list) => list.findIndex(other => other.v === edge.v) === index);
  return <figure className="wg-figure">
    <svg className="wg-svg" viewBox={`0 0 ${W} ${height}`} style={fit()} role="img" aria-label={`Earliest schedule on a 0 to ${schedule.makespan} time axis. ${GRAPH_LABELS.map((name, vertex) => `${name} runs ${schedule.starts[vertex]} to ${schedule.finishes[vertex]}`).join('; ')}. Critical chain ${schedule.chain.map(label).join(', ')}.`}>
      <defs>
        <marker id={`${marker}-n`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" className="wg-head" /></marker>
        <marker id={`${marker}-a`} viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8Z" className="wg-head is-amber" /></marker>
      </defs>
      {Array.from({ length: schedule.makespan + 1 }, (_, time) => <g key={time}>
        {GRAPH_LABELS.map((_, vertex) => schedule.starts[vertex] < time && time < schedule.finishes[vertex] ? null
          : <line key={vertex} className="wg-grid" x1={x(time)} x2={x(time)} y1={rowY(vertex) - 6} y2={rowY(vertex) + barH + 6} />)}
        <text x={x(time)} y={top - 11} className="wg-t13 wg-mid wg-tag">{time}</text>
      </g>)}
      {GRAPH_LABELS.map((name, vertex) => <g key={name} className={`wg-bar ${critical.has(vertex) ? 'is-critical' : ''}`}>
        <text x="6" y={rowY(vertex) + barH / 2 + 5} className="wg-t14 wg-id">{name}</text>
        <rect x={x(schedule.starts[vertex])} y={rowY(vertex)} width={JOB_DURATIONS[vertex] * scale} height={barH} rx="2" />
        <text x={x(schedule.starts[vertex]) + JOB_DURATIONS[vertex] * scale / 2} y={rowY(vertex) + barH / 2 + 4.6} className="wg-t13 wg-mid wg-mono wg-bar-text">{JOB_DURATIONS[vertex]}</text>
      </g>)}
      {binding.map(edge => {
        const onChain = critical.has(edge.u) && critical.has(edge.v);
        const time = x(schedule.finishes[edge.u]);
        const down = edge.v > edge.u;
        const y1 = down ? rowY(edge.u) + barH + 1 : rowY(edge.u) - 1;
        const y2 = down ? rowY(edge.v) - 2 : rowY(edge.v) + barH + 2;
        return <line key={edge.id} className={`wg-dep ${onChain ? 'is-amber' : ''}`} x1={time} x2={time} y1={y1} y2={y2} markerEnd={`url(#${marker}-${onChain ? 'a' : 'n'})`} />;
      })}
    </svg>
    <figcaption>Each bar starts when its last prerequisite finishes; the number inside is the job's duration. Arrows join that last prerequisite's finish to the job's start. Amber bars and arrows form the critical chain {schedule.chain.map(label).join(' → ')}, total {schedule.makespan}.</figcaption>
  </figure>;
}
