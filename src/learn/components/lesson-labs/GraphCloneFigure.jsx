import { useId } from 'react';
import { useMeasure } from './GraphTraversalLabs.jsx';
import './graph-traversal-labs.css';

/* Mid-copy state of clone_graph on A → B, A → C, B → C, C → A. Identity hues follow one node
   object and its copy (A blue, B rose, C violet); dotted lines are copy-map entries, not edges.
   Amber marks the step happening now: B is being processed and its edge to C is being copied. */
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export default function GraphCloneFigure() {
  const uid = useId(), [ref, { width, base }] = useMeasure();
  const W = width || 520, key = clamp(base * 1.15, 18, 24), small = clamp(base * 0.8, 12, 16), r = Math.round(key * 0.9 + 5);
  const margin = r + 10, step = Math.min((W - 2 * margin) / 2, 4.6 * r), x0 = (W - 2 * step) / 2;
  const lift = r + 14, lift2 = lift + small + 8, y1 = lift2 + 20, y2 = y1 + 2 * r + small * 2 + 40, height = Math.round(y2 + lift + 12);
  const xs = [x0, x0 + step, x0 + 2 * step];
  const names = ['A', 'B', 'C'], hues = ['is-blue', 'is-rose', 'is-violet'];
  const line = (xa, xb, y, end) => `M ${xa + r + 1} ${y} L ${xb - r - end} ${y}`;
  const arc = (xa, xb, y, rise, end) => {
    const cx = (xa + xb) / 2, cy = y + 2 * rise;
    const angle = Math.atan2(cy - y, cx - xa), back = Math.atan2(cy - y, cx - xb);
    return `M ${xa + Math.cos(angle) * (r + 1)} ${y + Math.sin(angle) * (r + 1)} Q ${cx} ${cy} ${xb + Math.cos(back) * (r + end)} ${y + Math.sin(back) * (r + end)}`;
  };
  const marks = ['plain', 'current'];
  return <figure className="graph-figure" ref={ref}>
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} style={{ '--graph-key': `${key}px`, '--graph-small': `${small}px` }} role="img" aria-label="Copying a graph in progress. Top row, the original nodes A, B and C with edges A to B, B to C, A to C and C to A. Bottom row, copies A′, B′ and C′, each joined to its original by a dotted copy-map line. A′ already points to B′ and C′. B is being processed: its edge to C is copied as B′ to the existing C′, drawn as a dashed amber arrow. C′ does not point to A′ yet.">
      <defs>{marks.map(kind => <marker key={kind} id={`${uid}-${kind}`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className={`graph-arrowhead is-${kind}`} /></marker>)}</defs>
      <path className="graph-edge is-plain" d={line(xs[0], xs[1], y1, 3)} markerEnd={`url(#${uid}-plain)`} />
      <path className="graph-edge is-plain" d={line(xs[1], xs[2], y1, 3)} markerEnd={`url(#${uid}-plain)`} />
      <path className="graph-edge is-plain" d={arc(xs[0], xs[2], y1, -lift, 3)} markerEnd={`url(#${uid}-plain)`} />
      <path className="graph-edge is-plain" d={arc(xs[2], xs[0], y1, -lift2, 3)} markerEnd={`url(#${uid}-plain)`} />
      <path className="graph-edge is-plain" d={line(xs[0], xs[1], y2, 3)} markerEnd={`url(#${uid}-plain)`} />
      <path className="graph-edge is-current is-written" d={line(xs[1], xs[2], y2, 3)} markerEnd={`url(#${uid}-current)`} />
      <path className="graph-edge is-plain" d={arc(xs[0], xs[2], y2, lift, 3)} markerEnd={`url(#${uid}-plain)`} />
      {xs.map((x, index) => <line key={'map' + index} className={`graph-map-line ${hues[index]}`} x1={x} y1={y1 + r + 3} x2={x} y2={y2 - r - 3} />)}
      <text className="graph-vertex-state" x={xs[0] + 8} y={(y1 + y2) / 2 + small * 0.35}>copies</text>
      {xs.map((x, index) => <g key={names[index]}>
        {index === 1 && <circle className="graph-active-ring" cx={x} cy={y1} r={r + 5} />}
        <g className={`graph-identity ${hues[index]}`}><circle cx={x} cy={y1} r={r} /><text className="graph-vertex-name" x={x} y={y1 + key * 0.36} textAnchor="middle">{names[index]}</text></g>
        <g className={`graph-identity ${hues[index]}`}><circle cx={x} cy={y2} r={r} /><text className="graph-vertex-name" x={x} y={y2 + key * 0.36} textAnchor="middle">{names[index]}′</text></g>
      </g>)}
    </svg>
    <figcaption className="graph-caption">Top row: the original objects. Bottom row: their copies, in the same color as the object each one copies; dotted lines are copy-map entries, not graph edges. A has been processed, so A′ already points to B′ and C′. Now B (amber ring) is processed: C is already in the map, so the new reference (dashed amber) goes to the existing C′ instead of a second copy. The queue still holds C; when C's edge to A is copied, it will likewise find A′.</figcaption>
  </figure>;
}
