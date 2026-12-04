import { useId } from 'react';
import { FLOW_EDGES, FLOW_LABELS } from '../../data/network-flow-models.js';
import './network-flow-labs.css';

/* Drawing vocabulary for this lesson (Algorithms & data structures section conventions):
   vertex = circle holding its name; an original edge = neutral line with an arrowhead;
   a forward residual arc (unused capacity) = solid sand arrow; a cancellation arc (undo flow)
   = dashed rose arrow; the residual path being used now = amber; edges counted by a cut =
   a translucent amber band under the edge; a cut's source side = a sand-tinted region with a
   dashed boundary; a minimum cover vertex = amber double ring; reached by the alternating
   search = dashed outer ring. Binary labels: B = blue outline, F = violet outline.
   No green or olive. All drawings are at most 360 viewBox units wide; label classes set
   explicit sizes so labels stay at 12 CSS px or more at 390 px with a 32 px default font. */

export const FLOW_POSITIONS = [[180, 50], [80, 125], [280, 125], [80, 250], [280, 250], [180, 325]];
/* Edge labels (flow/capacity, or a residual amount) sit beside the edge, never on it:
   [x, y, text-anchor] per original edge. */
const EDGE_LABELS = [[118, 76, 'end'], [242, 76, 'start'], [68, 192, 'end'], [137, 144, 'start'], [137, 237, 'start'], [118, 310, 'end'], [242, 310, 'start']];
const RESIDUAL_LABELS = EDGE_LABELS;

function unit(from, to) {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
}
/** A straight segment between two circles, shortened so the arrowhead touches the rim. */
export function segment(from, to, r1 = 21, r2 = 21, gap = 3) {
  const [ux, uy] = unit(from, to);
  return { x1: from[0] + ux * (r1 + 1), y1: from[1] + uy * (r1 + 1), x2: to[0] - ux * (r2 + gap), y2: to[1] - uy * (r2 + gap) };
}
/** A quadratic curve between two circles through a control point. */
export function curve(from, to, control, r1 = 20, r2 = 20, gap = 3) {
  const [ax, ay] = unit(from, control);
  const [bx, by] = unit(to, control);
  return `M${(from[0] + ax * (r1 + 1)).toFixed(1)},${(from[1] + ay * (r1 + 1)).toFixed(1)} Q${control[0]},${control[1]} ${(to[0] + bx * (r2 + gap)).toFixed(1)},${(to[1] + by * (r2 + gap)).toFixed(1)}`;
}

/** Arrowhead markers, one per stroke colour, in user units so thick lines keep small heads. */
export function useMarkers() {
  const base = `nf${useId().replaceAll(':', '')}`;
  const ids = { n: `${base}n`, s: `${base}s`, r: `${base}r`, a: `${base}a`, d: `${base}d` };
  const defs = <defs>{[['n', '#8f8676'], ['s', '#d8cfbf'], ['r', '#d995a8'], ['a', '#efc469'], ['d', '#9b9384']].map(([key, fill]) =>
    <marker key={key} id={ids[key]} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={fill} /></marker>)}</defs>;
  return [defs, key => `url(#${ids[key]})`];
}

function Vertex({ at, name, className = '', r = 21 }) {
  return <g className={`nf-vertex ${className}`} transform={`translate(${at[0]},${at[1]})`}>
    <circle r={r} />
    <text className="nf-vertex-name" textAnchor="middle" y="7">{name}</text>
  </g>;
}

/** The six-vertex lesson network with flow/capacity chips (used by both §1 and §2 labs). */
export function FlowDrawing({ edges, flows, path = [], badEdges = [], badVertices = [], sourceSide = null, cutEdges = [], title }) {
  const [defs, marker] = useMarkers();
  const at = FLOW_POSITIONS;
  return <svg className="nf-svg nf-network" viewBox="0 0 360 360" role="img" aria-label={title}>
    {defs}
    {sourceSide && sourceSide.map(v => <circle key={`side-${v}`} cx={at[v][0]} cy={at[v][1]} r="33" className="nf-side-halo" />)}
    {cutEdges.map(i => <line key={`cut-${i}`} {...segment(at[edges[i][0]], at[edges[i][1]], 21, 21, 0)} className="nf-cut-band" />)}
    {edges.map(([from, to], i) => <line key={i} {...segment(at[from], at[to])} className={`nf-edge ${badEdges.includes(i) ? 'is-invalid' : ''}`} markerEnd={marker(badEdges.includes(i) ? 'r' : 'n')} />)}
    {path.map(arc => <line key={`${arc.edgeId}-${arc.direction}`} {...segment(at[arc.from], at[arc.to])} className={`nf-edge is-path ${arc.direction === -1 ? 'is-dashed' : ''}`} markerEnd={marker('a')} />)}
    {edges.map((edge, i) => {
      const [x, y, anchor] = EDGE_LABELS[i];
      return <text key={`flow-${i}`} x={x} y={y} textAnchor={anchor} className={`nf-label ${badEdges.includes(i) ? 'is-invalid' : ''}`}>{flows[i]}/{edge[2]}</text>;
    })}
    {at.map((p, v) => <Vertex key={v} at={p} name={FLOW_LABELS[v]} className={`${badVertices.includes(v) ? 'is-invalid' : ''} ${sourceSide?.includes(v) ? 'is-side' : ''}`} />)}
  </svg>;
}

/** §2 and §3: the residual network of the default graph after the first or the last augmentation. */
const RESIDUAL_STATES = {
  first: { flows: [1, 0, 1, 0, 0, 1, 0], path: [[1, 1], [4, 1], [2, -1], [3, 1], [6, 1]], side: null },
  final: { flows: [1, 1, 0, 1, 1, 1, 1], path: [], side: [0] },
};
export function ResidualNetworkFigure({ state = 'first' }) {
  const [defs, marker] = useMarkers();
  const { flows, path, side } = RESIDUAL_STATES[state];
  const at = FLOW_POSITIONS;
  const onPath = (edgeId, direction) => path.some(([e, d]) => e === edgeId && d === direction);
  const arcs = FLOW_EDGES.flatMap(([from, to, capacity], edgeId) => [
    capacity - flows[edgeId] > 0 && { edgeId, direction: 1, from, to, amount: capacity - flows[edgeId] },
    flows[edgeId] > 0 && { edgeId, direction: -1, from: to, to: from, amount: flows[edgeId] },
  ].filter(Boolean));
  const cut = side ? FLOW_EDGES.flatMap(([from, to], i) => side.includes(from) && !side.includes(to) ? [i] : []) : [];
  const caption = state === 'first'
    ? <>Residual network after the first unit went along S → A → C → T. Each original edge now offers one arc: solid sand arrows add unused capacity, dashed rose arrows undo flow already sent. The amber route S → B → C → A → D → T uses five arcs, and every one has amount 1, so its bottleneck is 1. Its third arc, C → A, undoes the unit on A → C.</>
    : <>Residual network after both units are sent. Starting at S, no positive arc leaves: both arcs at S point back into it. The reachable set U = {'{S}'} is the shaded region. The two original edges leaving it, S → A and S → B (amber bands), are saturated and each counts its capacity 1, so the cut has capacity 2. No original edge enters U, so no incoming flow has to be checked for 0.</>;
  return <figure className="nf-figure" data-visual={`residual-network-${state}`}>
    <svg className="nf-svg nf-network" viewBox="0 0 360 360" role="img" aria-label={state === 'first' ? 'Residual network after the first augmentation, with the five-arc augmenting path highlighted' : 'Residual network after the last augmentation, with the reachable source side U containing only S'}>
      {defs}
      {side && <ellipse cx="180" cy="56" rx="58" ry="40" className="nf-region" />}
      {side && <text x="222" y="40" className="nf-label is-region" textAnchor="middle">U</text>}
      {cut.map(i => <line key={`cut-${i}`} {...segment(at[FLOW_EDGES[i][0]], at[FLOW_EDGES[i][1]], 21, 21, 0)} className="nf-cut-band" />)}
      {arcs.map(arc => {
        const used = onPath(arc.edgeId, arc.direction);
        const cls = `nf-edge ${arc.direction === 1 ? 'is-forward' : 'is-cancel'} ${used ? 'is-path' : ''}`;
        return <line key={`${arc.edgeId}${arc.direction}`} {...segment(at[arc.from], at[arc.to])} className={cls} markerEnd={marker(used ? 'a' : arc.direction === 1 ? 's' : 'r')} />;
      })}
      {arcs.map(arc => {
        const [x, y, anchor] = RESIDUAL_LABELS[arc.edgeId];
        return <text key={`l${arc.edgeId}${arc.direction}`} x={x} y={y} textAnchor={anchor} className={`nf-label ${arc.direction === 1 ? 'is-forward' : 'is-cancel'}`}>{arc.direction === 1 ? `+${arc.amount}` : `undo ${arc.amount}`}</text>;
      })}
      {at.map((p, v) => <Vertex key={v} at={p} name={FLOW_LABELS[v]} className={side?.includes(v) ? 'is-side' : ''} />)}
    </svg>
    <figcaption>{caption}</figcaption>
  </figure>;
}

/** §2: one original edge and an opposite original edge, and the four residual arcs they own. */
function PairPanel({ heading, top, bottom }) {
  const [defs, marker] = useMarkers();
  const A = [40, 85], C = [200, 85];
  const style = kind => kind === 'original' ? ['nf-edge', 'n', 'nf-label'] : kind === 'add' ? ['nf-edge is-forward', 's', 'nf-label is-forward'] : ['nf-edge is-cancel', 'r', 'nf-label is-cancel'];
  const [topLine, topMarker, topText] = style(top.kind);
  const [bottomLine, bottomMarker, bottomText] = style(bottom.kind);
  return <div className="nf-panel">
    <p className="nf-panel-label">{heading}</p>
    <svg className="nf-svg nf-pair" viewBox="0 0 240 170" role="img" aria-label={`${heading}: ${top.text} from A to C above, ${bottom.text} from C to A below`}>
      {defs}
      <path d={curve(A, C, [120, 15])} className={topLine} markerEnd={marker(topMarker)} />
      <path d={curve(C, A, [120, 155])} className={bottomLine} markerEnd={marker(bottomMarker)} />
      <text x="120" y="30" textAnchor="middle" className={topText}>{top.text}</text>
      <text x="120" y="154" textAnchor="middle" className={bottomText}>{bottom.text}</text>
      <Vertex at={A} name="A" r={20} />
      <Vertex at={C} name="C" r={20} />
    </svg>
  </div>;
}
export function ResidualPairFigure() {
  return <figure className="nf-figure" data-visual="residual-pair">
    <div className="nf-panels">
      <PairPanel heading="Original edges (flow/capacity)" top={{ kind: 'original', text: 'e0: 3/5' }} bottom={{ kind: 'original', text: 'e1: 1/4' }} />
      <PairPanel heading="Residual arcs owned by e0" top={{ kind: 'add', text: 'e0 +2' }} bottom={{ kind: 'undo', text: 'e0 undo 3' }} />
      <PairPanel heading="Residual arcs owned by e1" top={{ kind: 'undo', text: 'e1 undo 1' }} bottom={{ kind: 'add', text: 'e1 +3' }} />
    </div>
    <figcaption>Two original edges between A and C give four residual arcs. Solid sand arrows add unused capacity (capacity − flow); dashed rose arrows undo flow already sent. Two different arcs run C → A: “undo 3 on e0” and “add 3 on e1”. Keep the owner when you update flow. This is a local accounting example, not a complete network.</figcaption>
  </figure>;
}

/** §6: a vertex capacity becomes one middle edge. */
export function NodeSplitFigure() {
  const [defs, marker] = useMarkers();
  const [defs2, marker2] = useMarkers();
  const us = [[28, 30], [28, 85], [28, 140]], ws = [[272, 50], [272, 120]];
  const v = [150, 85], vin = [118, 85], vout = [200, 85];
  const r = 17;
  return <figure className="nf-figure" data-visual="node-split">
    <div className="nf-panels">
      <div className="nf-panel">
        <p className="nf-panel-label">Before: vertex v may carry 2 in total</p>
        <svg className="nf-svg nf-split" viewBox="0 0 300 170" role="img" aria-label="Vertex v with three incoming edges of capacity 2 and two outgoing edges of capacity 2">
          {defs}
          {us.map((u, i) => <line key={i} {...segment(u, v, r, 22)} className="nf-edge" markerEnd={marker('n')} />)}
          {ws.map((w, i) => <line key={i} {...segment(v, w, 22, r)} className="nf-edge" markerEnd={marker('n')} />)}
          <text x="88" y="46" textAnchor="middle" className="nf-label">2</text>
          <text x="88" y="103" textAnchor="middle" className="nf-label">2</text>
          <text x="88" y="136" textAnchor="middle" className="nf-label">2</text>
          <text x="214" y="56" textAnchor="middle" className="nf-label">2</text>
          <text x="214" y="128" textAnchor="middle" className="nf-label">2</text>
          {us.map((u, i) => <Vertex key={i} at={u} name={`u${i + 1}`} r={r} className="is-small" />)}
          {ws.map((w, i) => <Vertex key={i} at={w} name={`w${i + 1}`} r={r} className="is-small" />)}
          <Vertex at={v} name="v" r={22} className="is-current" />
        </svg>
      </div>
      <div className="nf-panel">
        <p className="nf-panel-label">After: v-⁠in → v-⁠out carries the limit</p>
        <svg className="nf-svg nf-split" viewBox="0 0 300 170" role="img" aria-label="The same edges now enter v-⁠in and leave v-⁠out; one middle edge v-⁠in to v-⁠out has capacity 2">
          {defs2}
          {us.map((u, i) => <line key={i} {...segment(u, vin, r, 22)} className="nf-edge" markerEnd={marker2('n')} />)}
          <line {...segment(vin, vout, 22, 22)} className="nf-edge is-path" markerEnd={marker2('a')} />
          {ws.map((w, i) => <line key={i} {...segment(vout, w, 22, r)} className="nf-edge" markerEnd={marker2('n')} />)}
          <text x="70" y="44" textAnchor="middle" className="nf-label">2</text>
          <text x="70" y="103" textAnchor="middle" className="nf-label">2</text>
          <text x="70" y="137" textAnchor="middle" className="nf-label">2</text>
          <text x="159" y="70" textAnchor="middle" className="nf-label is-amber">2</text>
          <text x="232" y="56" textAnchor="middle" className="nf-label">2</text>
          <text x="232" y="130" textAnchor="middle" className="nf-label">2</text>
          {us.map((u, i) => <Vertex key={i} at={u} name={`u${i + 1}`} r={r} className="is-small" />)}
          {ws.map((w, i) => <Vertex key={i} at={w} name={`w${i + 1}`} r={r} className="is-small" />)}
          <Vertex at={vin} name="in" r={22} className="is-small" />
          <Vertex at={vout} name="out" r={22} className="is-small" />
        </svg>
      </div>
    </div>
    <figcaption>Up to 3 × 2 = 6 units could arrive at v, but only 2 can cross the amber middle edge v-⁠in → v-⁠out. Every unit through the original vertex must use that one edge, so it enforces the shared total. Putting capacity 2 on each incoming edge instead would still let 6 arrive.</figcaption>
  </figure>;
}

/** §5: the alternating search on the deficient example (A: 1 or 2, B: 1, C: 2). */
export function KonigCoverFigure() {
  const [defs, marker] = useMarkers();
  const L = { A: [90, 70], B: [90, 150], C: [90, 230] };
  const R = { 1: [255, 70], 2: [255, 150], 3: [255, 230] };
  const reached = [L.A, L.B, L.C, R[1], R[2]];
  return <figure className="nf-figure" data-visual="konig-cover">
    <svg className="nf-svg nf-konig" viewBox="0 0 300 280" role="img" aria-label="Alternating search from unmatched worker B. Reached workers A, B, C and tasks 1, 2; minimum cover tasks 1 and 2.">
      {defs}
      <text x="90" y="24" textAnchor="middle" className="nf-label is-heading">workers</text>
      <text x="255" y="24" textAnchor="middle" className="nf-label is-heading">tasks</text>
      {reached.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="29" className="nf-reached-ring" />)}
      <line {...segment(L.A, R[2], 21, 21)} className="nf-edge is-forward" markerEnd={marker('s')} />
      <line {...segment(L.B, R[1], 21, 21)} className="nf-edge is-forward" markerEnd={marker('s')} />
      <line {...segment(R[1], L.A, 21, 21)} className="nf-edge is-path" markerEnd={marker('a')} />
      <line {...segment(R[2], L.C, 21, 21)} className="nf-edge is-path" markerEnd={marker('a')} />
      {Object.entries(L).map(([name, p]) => <Vertex key={name} at={p} name={name} />)}
      {Object.entries(R).map(([name, p]) => <Vertex key={name} at={p} name={name} className={name !== '3' ? 'is-cover' : ''} />)}
      {[R[1], R[2]].map((p, i) => <circle key={`c${i}`} cx={p[0]} cy={p[1]} r="25" className="nf-cover-ring" />)}
      <text x="56" y="156" textAnchor="end" className="nf-label is-region">start</text>
    </svg>
    <figcaption>A–⁠1 and C–⁠2 form a maximum matching (amber). The search starts at unmatched B, follows unmatched edges from a worker to a task (sand arrows) and matched edges back from a task to its worker (amber arrows). Dashed rings mark what it reaches: Z<sub>L</sub> = {'{A, B, C}'} and Z<sub>R</sub> = {'{1, 2}'}. The cover (L ∖ Z<sub>L</sub>) ∪ Z<sub>R</sub> is tasks 1 and 2 (amber double rings). Task 3 has no allowed worker.</figcaption>
  </figure>;
}

/** §6: lower bounds on a three-edge cycle and the auxiliary repair edges. */
export function LowerBoundFigure() {
  const [defs, marker] = useMarkers();
  const A = [80, 80], B = [260, 80], C = [170, 200], s = [310, 200], t = [30, 210];
  return <figure className="nf-figure" data-visual="lower-bound-circulation">
    <svg className="nf-svg nf-lower" viewBox="0 0 340 270" role="img" aria-label="Cycle A to B to C to A with intervals, balance b at each vertex, and dashed auxiliary edges from a super-⁠source to B and C and from A to a super-⁠sink">
      {defs}
      <line {...segment(A, B)} className="nf-edge" markerEnd={marker('n')} />
      <line {...segment(B, C)} className="nf-edge" markerEnd={marker('n')} />
      <line {...segment(C, A)} className="nf-edge" markerEnd={marker('n')} />
      <line {...segment(s, B)} className="nf-edge is-aux" markerEnd={marker('d')} />
      <line {...segment(s, C)} className="nf-edge is-aux" markerEnd={marker('d')} />
      <line {...segment(A, t)} className="nf-edge is-aux" markerEnd={marker('d')} />
      <text x="170" y="68" textAnchor="middle" className="nf-label">[2, 4]</text>
      <text x="229" y="151" className="nf-label">[1, 3]</text>
      <text x="111" y="151" textAnchor="end" className="nf-label">[0, 3]</text>
      <text x="80" y="44" textAnchor="middle" className="nf-label is-amber">b = −2</text>
      <text x="260" y="44" textAnchor="middle" className="nf-label is-amber">b = +1</text>
      <text x="170" y="252" textAnchor="middle" className="nf-label is-amber">b = +1</text>
      <text x="302" y="136" className="nf-label is-aux">1</text>
      <text x="240" y="219" textAnchor="middle" className="nf-label is-aux">1</text>
      <text x="44" y="140" textAnchor="end" className="nf-label is-aux">2</text>
      {[[A, 'A'], [B, 'B'], [C, 'C']].map(([p, n]) => <Vertex key={n} at={p} name={n} />)}
      <Vertex at={s} name="s*" r={20} className="is-aux" />
      <Vertex at={t} name="t*" r={20} className="is-aux" />
    </svg>
    <figcaption>Each original edge carries its interval [ℓ, u]. Sending only the lower amounts leaves A short by 2 and B and C each with 1 extra, which is b = incoming lower − outgoing lower. Dashed edges are auxiliary: the super-⁠source s* feeds B and C by 1 each, and A drains 2 into the super-⁠sink t*.</figcaption>
  </figure>;
}

/** §8: contracting A–⁠B keeps multiplicity and drops the self-⁠loop. */
export function ContractionFigure() {
  const [defs, marker] = useMarkers();
  return <figure className="nf-figure" data-visual="karger-contraction">
    <div className="nf-panels">
      <div className="nf-panel">
        <p className="nf-panel-label">Before merging A and B</p>
        <svg className="nf-svg nf-contract" viewBox="0 0 220 190" role="img" aria-label="Vertices A, B and C with one A–⁠B edge, two A–⁠C edges and one B–⁠C edge">
          {defs}
          <line {...segment([50, 50], [170, 50], 21, 21, -1)} className="nf-edge" />
          <path d="M57,71 Q 62,128 92,150" className="nf-edge" />
          <path d="M70,62 Q 102,100 104,142" className="nf-edge" />
          <line {...segment([170, 50], [110, 160], 21, 21, -1)} className="nf-edge" />
          <Vertex at={[50, 50]} name="A" />
          <Vertex at={[170, 50]} name="B" />
          <Vertex at={[110, 160]} name="C" />
        </svg>
      </div>
      <div className="nf-panel">
        <p className="nf-panel-label">After: group AB</p>
        <svg className="nf-svg nf-contract" viewBox="0 0 220 190" role="img" aria-label="Group AB joined to C by three parallel edges; the former A–⁠B edge is a discarded self-⁠loop">
          {defs}
          <path d="M96,48 C 84,4 136,4 124,48" className="nf-edge is-dim" />
          <line x1="104" y1="10" x2="116" y2="22" className="nf-strike" />
          <line x1="116" y1="10" x2="104" y2="22" className="nf-strike" />
          <text x="140" y="24" className="nf-label is-dim">dropped</text>
          <path d="M88,96 Q 86,130 98,141" className="nf-edge" />
          <line x1="110" y1="98" x2="110" y2="139" className="nf-edge" />
          <path d="M132,96 Q 134,130 122,141" className="nf-edge" />
          <ellipse cx="110" cy="70" rx="62" ry="27" className="nf-group" />
          <text x="110" y="77" textAnchor="middle" className="nf-vertex-name">A B</text>
          <Vertex at={[110, 160]} name="C" />
        </svg>
      </div>
    </div>
    <figcaption>Merging A and B turns the A–⁠B edge into a self-⁠loop, which is discarded. The two A–⁠C edges and the B–⁠C edge all survive as three parallel AB–⁠C edges, so the cut {'{A, B}'} | {'{C}'} still has capacity 3, and each of the three can be picked next.</figcaption>
  </figure>;
}

/** §7: the s–⁠t graph of the six-cell labelling problem at λ = 2, with its minimum cut. */
export function LabelCutFigure() {
  const [defs, marker] = useMarkers();
  const cell = [[95, 95], [180, 95], [265, 95], [95, 265], [180, 265], [265, 265]];
  const S = [340, 180], T = [20, 180];
  const F = [2, 4, 5];
  const pairs = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]];
  const cutPairs = { '1-2': [2, 1], '3-4': [4, 3], '1-4': [4, 1] };
  const pairLabels = { '0-1': [137, 70, 'middle'], '1-2': [232, 84, 'middle'], '3-4': [127, 290, 'middle'], '4-5': [222, 290, 'middle'], '0-3': [105, 185, 'start'], '1-4': [190, 185, 'start'], '2-5': [276, 185, 'start'] };
  const terminal = [
    { from: S, to: cell[1], cap: 1, label: [240, 150, 'middle'], cut: true },
    { from: S, to: cell[2], cap: 6, label: [312, 128, 'start'] },
    { from: S, to: cell[4], cap: 5, label: [240, 196, 'middle'] },
    { from: S, to: cell[5], cap: 6, label: [312, 240, 'start'] },
    { from: cell[0], to: T, cap: 6, label: [48, 128, 'end'] },
    { from: cell[1], to: T, cap: 4, label: [120, 150, 'middle'] },
    { from: cell[3], to: T, cap: 5, label: [48, 240, 'end'] },
    { from: cell[4], to: T, cap: 1, label: [150, 237, 'middle'], cut: true },
  ];
  return <figure className="nf-figure" data-visual="label-cut-graph">
    <svg className="nf-svg nf-labelcut" viewBox="0 0 360 340" role="img" aria-label="Six cells between S on the right and T on the left. Shaded source side holds S and foreground cells 2, 4 and 5; cut edges are S to 1, 4 to T, and the pairs 1–⁠2, 1–⁠4 and 3–⁠4.">
      {defs}
      <path d="M222,60 H358 V325 H140 V222 H222 Z" className="nf-region" />
      {terminal.filter(e => e.cut).map((e, i) => <line key={`b${i}`} {...segment(e.from, e.to, 20, 20, 0)} className="nf-cut-band" />)}
      {Object.values(cutPairs).map(([u, v], i) => <line key={`p${i}`} {...segment(cell[u], cell[v], 20, 20, 0)} className="nf-cut-band" />)}
      {terminal.map((e, i) => <line key={i} {...segment(e.from, e.to, 20, 20)} className="nf-edge" markerEnd={marker('n')} />)}
      {pairs.map(([u, v]) => {
        const key = `${u}-${v}`;
        const counted = cutPairs[key];
        if (counted) return <line key={key} {...segment(cell[counted[0]], cell[counted[1]], 20, 20)} className="nf-edge" markerEnd={marker('n')} markerStart={marker('n')} />;
        return <line key={key} {...segment(cell[u], cell[v], 20, 20)} className="nf-edge" markerEnd={marker('n')} markerStart={marker('n')} />;
      })}
      {terminal.map((e, i) => <text key={`t${i}`} x={e.label[0]} y={e.label[1]} textAnchor={e.label[2]} className="nf-label">{e.cap}</text>)}
      {Object.entries(pairLabels).map(([key, [x, y, anchor]]) => <text key={key} x={x} y={y} textAnchor={anchor} className="nf-label is-dim">λ</text>)}
      <text x="352" y="318" textAnchor="end" className="nf-label is-region">source side: F</text>
      <text x="8" y="318" className="nf-label is-region">sink side: B</text>
      {cell.map((p, v) => <Vertex key={v} at={p} name={String(v)} r={20} className={F.includes(v) ? 'is-fore' : 'is-back'} />)}
      <Vertex at={S} name="S" r={20} />
      <Vertex at={T} name="T" r={20} />
    </svg>
    <figcaption>
      Each cell is a vertex. An edge S → cell has capacity equal to that cell’s B cost, an edge cell → T its F cost, and each grey line between grid neighbours is a pair of opposite edges of capacity λ. Edges of capacity 0 (S → 0, S → 3, 2 → T, 5 → T) are not drawn. At λ = 2 the minimum cut puts S with cells 2, 4 and 5 (violet, label F) and leaves 0, 1 and 3 (blue, label B) with T. The edges it counts have amber bands:
      S → 1 (cell 1 pays its B cost 1), 4 → T (cell 4 pays its F cost 1), and the pairs 1–⁠2, 1–⁠4 and 3–⁠4 (λ each). Capacity 1 + 1 + 3 × 2 = 8, the energy of this labelling.
    </figcaption>
  </figure>;
}
