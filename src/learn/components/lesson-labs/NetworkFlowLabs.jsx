import { useId, useMemo, useState } from 'react';
import { FLOW_EDGES, FLOW_LABELS, MATCHING_DEFAULT, MATCHING_DEFICIENT, PIXEL_BACKGROUND_COST, PIXEL_FOREGROUND_COST, PIXEL_NEIGHBORS, inspectFlow, solveFlow, cutCapacity, solveMatching, solvePixelCut, pixelEnergy } from '../../data/network-flow-models.js';
import { FlowDrawing, segment, useMarkers } from './NetworkFlowDrawings.jsx';
import './network-flow-labs.css';

/* Labs sit inline: the drawing first, one row of controls under it, one live sentence, and
   exact tables in a collapsed disclosure. The title is a visually hidden heading; the lesson's
   prose states each lab's question just before it. Colours follow NetworkFlowDrawings.jsx. */

export { ResidualPairFigure, NodeSplitFigure } from './NetworkFlowDrawings.jsx';

const pairName = edge => `${FLOW_LABELS[edge[0]]} → ${FLOW_LABELS[edge[1]]}`;
const copyMatrix = matrix => matrix.map(row => row.slice());
const leftNames = ['A', 'B', 'C'];
const rightNames = ['1', '2', '3'];
const names = (indices, labels) => indices.length ? indices.map(i => labels[i]).join(', ') : '∅';
const setText = (indices, labels) => `{${indices.length ? indices.map(i => labels[i]).join(', ') : ''}}`;

function Lab({ id, title, children }) {
  const uid = useId();
  return <section className="nf-lab" data-investigation={id} aria-labelledby={uid}><h3 id={uid} className="nf-sr-only">{title}</h3>{children}</section>;
}

function EdgeTable({ edges, flows }) {
  return <div className="nf-table-wrap"><table>
    <caption>Original edges and current flow</caption>
    <thead><tr><th>Edge</th><th>Direction</th><th>Flow</th><th>Capacity</th></tr></thead>
    <tbody>{edges.map((edge, i) => <tr key={i}><th>e{i}</th><td>{pairName(edge)}</td><td>{flows[i]}</td><td>{edge[2]}</td></tr>)}</tbody>
  </table></div>;
}

export function FlowConservationLab() {
  const [flows, setFlows] = useState(FLOW_EDGES.map(() => 0));
  const audit = inspectFlow(6, FLOW_EDGES, flows);
  const status = audit.feasible
    ? `Feasible flow. Net source outflow = sink inflow = ${audit.sourceValue}.`
    : `Infeasible proposal. ${audit.badEdges.length ? `Capacity exceeded on ${audit.badEdges.map(i => `e${i} (${pairName(FLOW_EDGES[i])})`).join(', ')}. ` : ''}${audit.badVertices.length ? `Conservation broken at ${names(audit.badVertices, FLOW_LABELS)}.` : ''}`;
  return <Lab id="flow-conservation" title="Every internal vertex must balance">
    <figure>
      <FlowDrawing edges={FLOW_EDGES} flows={flows} badEdges={audit.badEdges} badVertices={audit.badVertices} title="Directed six-vertex network. Edge labels show proposed flow over capacity; rose marks a broken rule." />
    </figure>
    <div className="nf-flow-fields">{FLOW_EDGES.map((edge, i) => <label key={i} className="nf-field">e{i} · {pairName(edge)}
      <select aria-label={`Proposed flow on ${pairName(edge)}`} value={flows[i]} onChange={event => setFlows(previous => previous.map((value, j) => j === i ? Number(event.target.value) : value))}>{[0, 1, 2].map(value => <option key={value} value={value}>{value}</option>)}</select>
    </label>)}</div>
    <div className="nf-row">
      <button type="button" onClick={() => setFlows([1, 0, 1, 0, 0, 1, 0])}>One balanced route</button>
      <button type="button" onClick={() => setFlows([1, 0, 0, 0, 0, 0, 0])}>Stranded at A</button>
      <button type="button" onClick={() => setFlows(FLOW_EDGES.map(() => 0))}>Reset</button>
    </div>
    <p className={audit.feasible ? 'nf-status' : 'nf-status is-error'} role="status">{status}</p>
    <p className="nf-legend">S is the source and T the sink. Each label is <strong>flow/capacity</strong>; every capacity is 1. A rose edge exceeds its capacity and a rose vertex does not balance. Crossing lines are separate edges, with no vertex at the crossing.</p>
    <details>
      <summary>Exact values: in and out at each vertex</summary>
      <div className="nf-table-wrap"><table>
        <caption>Internal vertices require in − out = 0</caption>
        <thead><tr><th>Vertex</th><th>In</th><th>Out</th><th>In − out</th></tr></thead>
        <tbody>{FLOW_LABELS.map((label, i) => <tr key={i}><th>{label}</th><td>{audit.incoming[i]}</td><td>{audit.outgoing[i]}</td><td>{audit.balance[i]}</td></tr>)}</tbody>
      </table></div>
    </details>
  </Lab>;
}

export function AugmentingFlowLab() {
  const [draft, setDraft] = useState(FLOW_EDGES.map(edge => String(edge[2])));
  const [edges, setEdges] = useState(FLOW_EDGES.map(edge => edge.slice()));
  const [step, setStep] = useState(0);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [side, setSide] = useState([0]);
  const result = useMemo(() => solveFlow(6, edges), [edges]);
  const flows = result.states[step];
  const next = result.steps[step];
  const finished = !next;
  const audit = inspectFlow(6, edges, flows);
  const cut = cutCapacity(6, edges, side);
  const sortedSide = side.slice().sort((a, b) => a - b);
  function apply() {
    if (draft.some(value => !/^[0-9]$/.test(value.trim()))) {
      setError('Use one whole number from 0 to 9 in every capacity field. The network is unchanged.');
      return;
    }
    setEdges(FLOW_EDGES.map(([u, v], i) => [u, v, Number(draft[i])]));
    setStep(0); setPreview(false); setSide([0]); setError('');
  }
  function reset() {
    setDraft(FLOW_EDGES.map(edge => String(edge[2])));
    setEdges(FLOW_EDGES.map(edge => edge.slice()));
    setStep(0); setPreview(false); setSide([0]); setError('');
  }
  const route = next ? next.path.map(arc => FLOW_LABELS[arc.from]).concat(FLOW_LABELS[5]).join(' → ') : '';
  const cutSentence = `Source side ${setText(sortedSide, FLOW_LABELS)}: cut capacity ${cut.capacity}${cut.capacity === result.value ? ' = flow, so both are optimal.' : ` > flow ${result.value}, a looser upper bound.`}`;
  const status = finished
    ? `No residual S–⁠T path remains. Maximum flow = ${result.value}. ${cutSentence}`
    : preview
      ? `Next residual route ${route}, bottleneck ${next.delta}. ${next.path.some(arc => arc.direction === -1) ? 'It cancels flow on ' + next.path.filter(arc => arc.direction === -1).map(arc => pairName(edges[arc.edgeId])).join(', ') + '.' : 'Every arc adds forward flow.'}`
      : `${step} augmentation${step === 1 ? '' : 's'} sent. Current feasible flow = ${audit.sourceValue}.`;
  return <Lab id="residual-augmentation" title="A reverse arc releases an earlier allocation">
    <figure>
      <FlowDrawing edges={edges} flows={flows} path={preview && next ? next.path : []} sourceSide={finished ? side : null} cutEdges={finished ? cut.outgoingIds : []} title="Current flow on the original edges, the previewed residual route in amber, and after completion the chosen source side with its cut edges." />
    </figure>
    <div className="nf-row">
      <button type="button" disabled={!next || preview} onClick={() => setPreview(true)}>Preview next route</button>
      <button type="button" disabled={!next || !preview} onClick={() => { setStep(step + 1); setPreview(false); }}>Send bottleneck</button>
      <button type="button" disabled={step === 0 && !preview} onClick={() => { if (preview) setPreview(false); else setStep(step - 1); }}>Back</button>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <p className="nf-status" role="status">{status}</p>
    <p className="nf-legend">Labels stay <strong>flow/capacity</strong> until you send. A previewed route is amber: solid arcs add flow, dashed arcs cancel it. When no route remains, the sand-tinted vertices are the source side and the amber bands are the original edges leaving it.</p>
    <details>
      <summary>Change capacities, or choose another cut</summary>
      <div className="nf-capacity-fields">{edges.map((edge, i) => <label key={i} className="nf-field">e{i} · {pairName(edge)}<input aria-label={`Capacity of ${pairName(edge)}`} type="text" inputMode="numeric" maxLength={8} value={draft[i]} onChange={event => setDraft(previous => previous.map((value, j) => j === i ? event.target.value : value))} /></label>)}</div>
      <div className="nf-row"><button type="button" onClick={apply}>Apply capacities</button></div>
      {error && <p role="alert" className="nf-status is-error">{error}</p>}
      {finished
        ? <><p>S stays on the source side and T outside. Toggle the internal vertices to inspect another cut of the same final flow.</p>
          <div className="nf-row">
            {[1, 2, 3, 4].map(vertex => <button type="button" key={vertex} aria-pressed={side.includes(vertex)} onClick={() => setSide(previous => previous.includes(vertex) ? previous.filter(v => v !== vertex) : [...previous, vertex])}>{FLOW_LABELS[vertex]} {side.includes(vertex) ? 'inside' : 'outside'}</button>)}
            <button type="button" onClick={() => setSide(result.reachable.slice())}>Residual source side</button>
          </div>
          <p>Counted edges out of the source side: {cut.outgoingIds.length ? cut.outgoingIds.map(i => `${pairName(edges[i])} (capacity ${edges[i][2]})`).join('; ') : 'none'}. Edges into it, not counted: {cut.incomingIds.length ? cut.incomingIds.map(i => pairName(edges[i])).join(', ') : 'none'}.</p></>
        : <p>Cut choices appear here once no residual route remains.</p>}
    </details>
    <details>
      <summary>Exact values: {preview && next ? 'the previewed route' : 'every original edge'}</summary>
      {preview && next ? <div className="nf-table-wrap"><table>
        <caption>Residual route {route}</caption>
        <thead><tr><th>Arc</th><th>Change</th><th>Available</th></tr></thead>
        <tbody>{next.path.map(arc => <tr key={`${arc.edgeId}-${arc.direction}`}><th>{FLOW_LABELS[arc.from]} → {FLOW_LABELS[arc.to]}</th><td>{arc.direction === 1 ? 'add on' : 'cancel on'} e{arc.edgeId}</td><td>{arc.residual}</td></tr>)}</tbody>
      </table></div> : <EdgeTable edges={edges} flows={flows} />}
    </details>
  </Lab>;
}

export function MatchingCoverLab() {
  const [defs, marker] = useMarkers();
  const [matrix, setMatrix] = useState(copyMatrix(MATCHING_DEFAULT));
  const [step, setStep] = useState(0);
  const result = useMemo(() => solveMatching(matrix), [matrix]);
  const current = result.flow.states[step];
  const matching = result.pairEdges.filter(pair => current[pair.edgeId] === 1);
  const complete = step === result.flow.steps.length;
  const last = step ? result.flow.steps[step - 1] : null;
  function load(next) { setMatrix(copyMatrix(next)); setStep(0); }
  const y = i => 60 + i * 85;
  const L = i => [55, y(i)], R = i => [245, y(i)];
  const pairs = matching.map(({ left, right }) => `${leftNames[left]}–⁠${rightNames[right]}`);
  const change = last ? last.path.filter(arc => result.pairEdges.some(pair => pair.edgeId === arc.edgeId)).map(arc => {
    const pair = result.pairEdges.find(value => value.edgeId === arc.edgeId);
    return `${arc.direction === 1 ? 'add' : 'remove'} ${leftNames[pair.left]}–⁠${rightNames[pair.right]}`;
  }).join('; ') : '';
  return <Lab id="matching-cover" title="Compatibility is not yet an assignment">
    <figure>
      <svg className="nf-svg nf-matching" viewBox="0 0 300 290" role="img" aria-label="Bipartite compatibility graph of workers and tasks. Amber edges are the current matching; when no augmenting path remains, dashed rings mark reached vertices and amber double rings mark the minimum cover.">
        {defs}
        <text x="55" y="22" textAnchor="middle" className="nf-partition-label">workers</text>
        <text x="245" y="22" textAnchor="middle" className="nf-partition-label">tasks</text>
        {complete && result.reachableLeft.map(i => <circle key={`l${i}`} cx={L(i)[0]} cy={L(i)[1]} r="29" className="nf-reached-ring" />)}
        {complete && result.reachableRight.map(i => <circle key={`r${i}`} cx={R(i)[0]} cy={R(i)[1]} r="29" className="nf-reached-ring" />)}
        {result.pairEdges.map(({ left, right, edgeId }) => {
          const matched = current[edgeId] === 1;
          if (!complete) return <line key={edgeId} {...segment(L(left), R(right), 21, 21, -1)} className={matched ? 'nf-edge is-path' : 'nf-edge'} />;
          return matched
            ? <line key={edgeId} {...segment(R(right), L(left), 21, 21)} className="nf-edge is-path" markerEnd={marker('a')} />
            : <line key={edgeId} {...segment(L(left), R(right), 21, 21)} className="nf-edge is-forward" markerEnd={marker('s')} />;
        })}
        {[0, 1, 2].map(i => <g key={i}>
          <g className={`nf-vertex ${complete && result.coverLeft.includes(i) ? 'is-cover' : ''}`} transform={`translate(${L(i).join(',')})`}><circle r="21" /><text className="nf-vertex-name" textAnchor="middle" y="7">{leftNames[i]}</text></g>
          <g className={`nf-vertex ${complete && result.coverRight.includes(i) ? 'is-cover' : ''}`} transform={`translate(${R(i).join(',')})`}><circle r="21" /><text className="nf-vertex-name" textAnchor="middle" y="7">{rightNames[i]}</text></g>
        </g>)}
        {complete && result.coverLeft.map(i => <circle key={`cl${i}`} cx={L(i)[0]} cy={L(i)[1]} r="25" className="nf-cover-ring" />)}
        {complete && result.coverRight.map(i => <circle key={`cr${i}`} cx={R(i)[0]} cy={R(i)[1]} r="25" className="nf-cover-ring" />)}
      </svg>
    </figure>
    <div className="nf-row">
      <button type="button" disabled={complete} onClick={() => setStep(step + 1)}>Augment matching</button>
      <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
      <button type="button" onClick={() => load(MATCHING_DEFICIENT)}>Load: three workers, two tasks</button>
      <button type="button" onClick={() => load(MATCHING_DEFAULT)}>Reset</button>
    </div>
    <p className="nf-status" role="status">{complete ? 'Maximum' : 'Current'} matching, size {matching.length}: {pairs.length ? pairs.join(', ') : '∅'}.{change ? ` Last change: ${change}.` : ''}{complete && ` Reached workers ${setText(result.reachableLeft, leftNames)}, reached tasks ${setText(result.reachableRight, rightNames)}. Cover = unreached workers ${setText(result.coverLeft, leftNames)} plus reached tasks ${setText(result.coverRight, rightNames)}, size ${result.coverLeft.length + result.coverRight.length} = matching size.`}{complete && (result.deficiency > 0 ? ` Shortage: ${result.reachableLeft.length} workers ${setText(result.reachableLeft, leftNames)} share only ${result.reachableRight.length} tasks ${setText(result.reachableRight, rightNames)}.` : ' Every worker is matched.')}</p>
    <p className="nf-legend">Amber lines are the current matching; each vertex touches at most one. {complete ? 'No augmenting path remains, so the certificate is shown: arrows give the alternating-search directions (unmatched edges worker → task, matched edges task → worker), dashed rings mark reached vertices, and amber double rings mark the minimum cover.' : 'Augment until no alternating path remains; the cover then appears.'}</p>
    <div className="nf-table-wrap"><table className="nf-matrix">
      <caption>Allowed pairs (row = worker, column = task); press to toggle</caption>
      <thead><tr><th><span className="nf-sr-only">Worker</span></th>{rightNames.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
      <tbody>{matrix.map((row, left) => <tr key={left}><th scope="row">{leftNames[left]}</th>{row.map((allowed, right) => <td key={right}><button type="button" aria-label={`${leftNames[left]} may do task ${rightNames[right]}`} aria-pressed={allowed} onClick={() => { const edited = copyMatrix(matrix); edited[left][right] = !allowed; load(edited); }}>{allowed ? '✓' : '—'}</button></td>)}</tr>)}</tbody>
    </table></div>
  </Lab>;
}

export function BinaryCutLab() {
  const [penalty, setPenalty] = useState(2);
  const [labels, setLabels] = useState([false, false, true, false, true, true]);
  const current = pixelEnergy(labels, penalty);
  const optimum = useMemo(() => solvePixelCut(penalty), [penalty]);
  const excess = current.total - optimum.flow.value;
  return <Lab id="binary-cut" title="Balance local preference and shared boundaries">
    <div className="nf-pixel-grid">{labels.map((foreground, vertex) => <button type="button" key={vertex} className={foreground ? 'nf-pixel is-fore' : 'nf-pixel'} aria-label={`Cell ${vertex}, ${foreground ? 'foreground' : 'background'}; switch label`} aria-pressed={foreground} onClick={() => setLabels(previous => previous.map((value, i) => i === vertex ? !value : value))}>
      <span>cell {vertex}</span>
      <strong>{foreground ? 'F' : 'B'}</strong>
      <span>B {PIXEL_BACKGROUND_COST[vertex]} · F {PIXEL_FOREGROUND_COST[vertex]}</span>
    </button>)}</div>
    <div className="nf-row">
      <label className="nf-field">Penalty λ per disagreeing pair<select value={penalty} onChange={event => setPenalty(Number(event.target.value))}>{[0, 1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
      <button type="button" onClick={() => setLabels(optimum.labels.slice())}>Apply a minimum cut</button>
      <button type="button" onClick={() => { setPenalty(2); setLabels([false, false, true, false, true, true]); }}>Reset</button>
    </div>
    <p className="nf-status" role="status">Energy = unary {current.unary} + {current.boundary.length} disagreeing pair{current.boundary.length === 1 ? '' : 's'} × λ {penalty} = <strong>{current.total}</strong>. Minimum cut = {optimum.flow.value}, so this labelling is {excess === 0 ? 'optimal (another labelling may tie).' : `${excess} above the optimum.`}</p>
    <details>
      <summary>Exact values: edge capacities and what each cell pays</summary>
      <div className="nf-table-wrap"><table>
        <caption>Cell costs become terminal-edge capacities</caption>
        <thead><tr><th>Cell</th><th>S → cell</th><th>cell → T</th><th>Pays</th></tr></thead>
        <tbody>{labels.map((foreground, vertex) => <tr key={vertex}><th>{vertex}</th><td>{PIXEL_BACKGROUND_COST[vertex]}</td><td>{PIXEL_FOREGROUND_COST[vertex]}</td><td>{foreground ? `F ${PIXEL_FOREGROUND_COST[vertex]}` : `B ${PIXEL_BACKGROUND_COST[vertex]}`}</td></tr>)}</tbody>
      </table></div>
      <p>Disagreeing pairs now: {current.boundary.length ? current.boundary.map(([u, v]) => `${u}–⁠${v}`).join(', ') : 'none'}. Each of the seven neighbour pairs {PIXEL_NEIGHBORS.map(([u, v]) => `${u}–⁠${v}`).join(', ')} is two opposite edges of capacity {penalty}; exactly one leaves the source side when the labels differ.</p>
    </details>
  </Lab>;
}
