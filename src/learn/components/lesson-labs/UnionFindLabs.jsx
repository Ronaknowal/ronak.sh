import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BALANCED_UNIONS, CHAIN_UNIONS, activateIslandCell, activeIslandGroups, buildUnionFind, createIslandGrid, createUnionFind, parentPath, representative, traceFind, traceUnion, unionFindGroups } from '../../data/union-find-models.js';
import './union-find-labs.css';

/* Drawing vocabulary for this lesson (Algorithms section conventions):
   element = circle holding its ID; parent pointer = arrow from child to parent; a root has a
   double outline (it points to itself) and a small "root" tag; an input link of the network is
   a plain line with no arrowhead. Active step = amber outline and tint; a newly written pointer
   = dashed amber arrow; a replaced pointer = dim dashed line struck with ×; nodes on a traced
   find path = blue outline; a tracked element (x, a cell under test) = blue or rose identity ring.
   Islands carry identity hues blue, rose, violet and cream (light tints, dark text) from the grid
   into the membership list; further islands are light neutral. Closed cells are charcoal.
   No green. Geometry is computed in CSS pixels from the measured column width and the reader's
   text size, so labels stay at 12 px or more and forests wrap into rows instead of scrolling. */

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

function useMeasure() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, base: 16 });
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

function sizing(base) {
  const key = clamp(base * 0.85, 18, 22);
  const small = clamp(base * 0.62, 12, 15);
  const r = Math.round(key * 0.7 + 7);
  return { key, small, r, gap: Math.max(10, Math.round(r * 0.55)), ystep: 2 * r + Math.round(small * 1.6 + 10), tag: Math.round(small * 1.2 + 8) };
}

/* Shared renderer: nodes in px, edges between node ids, free text labels. */
function NodeSvg({ width, height, g, nodes, edges = [], texts = [], label }) {
  const uid = useId().replace(/:/g, '');
  const at = Object.fromEntries(nodes.map(node => [node.id, node]));
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ '--uf-key': `${g.key}px`, '--uf-small': `${g.small}px` }}>
    <defs>{['plain', 'active', 'new', 'dim'].map(kind => <marker key={kind} id={`${uid}-${kind}`} markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" className={`uf-head is-${kind}`} /></marker>)}</defs>
    {edges.map(edge => {
      const a = at[edge.from], b = at[edge.to];
      if (!a || !b) return null;
      const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy) || 1, ux = dx / length, uy = dy / length;
      const arrow = edge.kind !== 'input' && edge.kind !== 'virtual';
      const x1 = a.x + ux * (g.r + 1), y1 = a.y + uy * (g.r + 1), x2 = b.x - ux * (g.r + (arrow ? 3 : 1)), y2 = b.y - uy * (g.r + (arrow ? 3 : 1));
      const marker = { pointer: 'plain', active: 'active', new: 'new', struck: 'dim' }[edge.kind];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, s = 6;
      return <g key={`${edge.from}-${edge.to}-${edge.kind}`}>
        <line className={`uf-edge is-${edge.kind}`} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={arrow ? `url(#${uid}-${marker})` : undefined} />
        {edge.kind === 'struck' && <path className="uf-cross" d={`M${mx - s} ${my - s} L${mx + s} ${my + s} M${mx + s} ${my - s} L${mx - s} ${my + s}`} />}
      </g>;
    })}
    {nodes.map(node => <g key={node.id} className={`uf-node${node.cls ? ` ${node.cls}` : ''}`}>
      {node.track && <circle className={`uf-track is-${node.track}`} cx={node.x} cy={node.y} r={g.r + 5} />}
      <circle cx={node.x} cy={node.y} r={g.r} />
      {node.root && <circle className="uf-root-ring" cx={node.x} cy={node.y} r={g.r - 4} />}
      {node.label !== '' && <text className="uf-key" x={node.x} y={node.y + g.key * 0.36} textAnchor="middle">{node.label ?? node.id}</text>}
      {node.root && node.tag !== false && <text className="uf-small" x={node.x} y={node.y - g.r - 6} textAnchor="middle">root</text>}
    </g>)}
    {texts.map(text => <text key={text.text} className={`uf-small${text.cls ? ` ${text.cls}` : ''}`} x={text.x} y={text.y} textAnchor={text.anchor || 'middle'}>{text.text}</text>)}
  </svg>;
}

/* Forest layout from the measured width: each tree is laid out by leaf order, trees flow
   into rows, and a tree too wide for the row tightens its own spacing. */
function forestFlow(parent, width, g, { tags = true } = {}) {
  const children = parent.map(() => []);
  const roots = [];
  parent.forEach((p, node) => { if (p === node) roots.push(node); else children[p].push(node); });
  const slot = 2 * g.r + g.gap;
  const top = tags ? g.tag : 6;
  const trees = roots.map(root => {
    const local = {};
    let leaves = 0, depth = 0;
    (function place(node, d) {
      depth = Math.max(depth, d);
      const xs = children[node].map(child => place(child, d + 1));
      const x = xs.length ? (xs[0] + xs.at(-1)) / 2 : leaves++;
      local[node] = { x, d };
      return x;
    })(root, 0);
    return { local, leaves, depth };
  });
  const usable = Math.max(slot, width);
  const nodes = [];
  let cursor = 0, rowTop = 0, rowDepth = 0, rowItems = 0;
  const rowHeight = d => top + 2 * g.r + d * g.ystep + 10;
  trees.forEach(tree => {
    const step = Math.max(2 * g.r + 2, Math.min(slot, usable / tree.leaves));
    const w = tree.leaves * step;
    if (rowItems && cursor + w > usable + 0.5) { rowTop += rowHeight(rowDepth); cursor = 0; rowDepth = 0; rowItems = 0; }
    Object.entries(tree.local).forEach(([id, p]) => nodes.push({ id: Number(id), x: cursor + p.x * step + step / 2, y: rowTop + top + g.r + p.d * g.ystep }));
    cursor += w; rowDepth = Math.max(rowDepth, tree.depth); rowItems++;
  });
  return { nodes, height: rowTop + rowHeight(rowDepth) };
}

function Forest({ state, previous = null, active = [], path = [], activeEdge = null, track = null, labels = null, tags = true, label = 'Parent forest' }) {
  const [ref, { width, base }] = useMeasure();
  const g = sizing(base);
  const w = width || 320;
  const flow = forestFlow(state.parent, w, g, { tags });
  const activeSet = new Set(active), pathSet = new Set(path);
  const nodes = flow.nodes.map(node => ({
    ...node,
    root: state.parent[node.id] === node.id,
    tag: tags,
    label: labels ? labels(node.id) : undefined,
    track: track === node.id ? 'blue' : null,
    cls: activeSet.has(node.id) ? 'is-active' : pathSet.has(node.id) ? 'is-path' : '',
  }));
  const edges = state.parent.flatMap((p, node) => {
    if (p === node) return [];
    const changed = previous && previous.parent[node] !== p;
    const kind = changed ? 'new' : activeEdge && activeEdge[0] === node && activeEdge[1] === p ? 'active' : 'pointer';
    return [{ from: node, to: p, kind }];
  });
  const groups = unionFindGroups(state).map(group => `{${group.members.join(', ')}} with root ${group.root}`).join('; ');
  return <div className="uf-drawing" ref={ref}>
    <NodeSvg width={w} height={flow.height} g={g} nodes={nodes} edges={edges} label={`${label}. Arrows point from each element to its parent; roots point to themselves. Groups: ${groups}.`} />
  </div>;
}

/* Positioned drawing on a column/row grid scaled to the measured width. */
function GridDrawing({ columns, rows, place, label, maxStep = 96 }) {
  const [ref, { width, base }] = useMeasure();
  const g = sizing(base);
  const w = width || 320;
  const margin = g.r + 6;
  const step = columns > 1 ? Math.min(maxStep, (w - 2 * margin) / (columns - 1)) : 0;
  const x = c => margin + c * step;
  const y = row => g.tag + g.r + row * g.ystep;
  const { nodes, edges, texts } = place({ x, y, g, step, width: w });
  return <div className="uf-drawing" ref={ref}>
    <NodeSvg width={w} height={y(rows - 1) + g.r + 10} g={g} nodes={nodes} edges={edges} texts={texts || []} label={label} />
  </div>;
}

function Panel({ title, children, note }) {
  return <div className="uf-panel"><p className="uf-panel-label">{title}</p>{children}{note && <p className="uf-panel-note">{note}</p>}</div>;
}

function Lab({ name, title, children }) {
  const uid = useId();
  return <section className="uf-lab" data-live-exploration="" data-union-find-lab={name} aria-labelledby={uid}><h3 id={uid} className="uf-sr-only">{title}</h3>{children}</section>;
}

function ParentTable({ state }) {
  return <details className="uf-details"><summary>Exact parent table</summary>
    <table className="uf-table"><caption>Size is authoritative only at a root; a dash marks a stale non-root entry.</caption>
      <thead><tr><th scope="col">Element</th><th scope="col">Parent</th><th scope="col">Root</th><th scope="col">Size at root</th></tr></thead>
      <tbody>{state.parent.map((parent, node) => <tr key={node}><th scope="row" data-label="Element">{node}</th><td data-label="Parent">{parent}</td><td data-label="Root">{representative(state, node)}</td><td data-label="Size at root">{parent === node ? state.size[node] : '—'}</td></tr>)}</tbody>
    </table>
  </details>;
}

function Stepper({ count, step, setStep }) {
  return <div className="uf-row uf-stepper">
    <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0}>Back</button>
    <span>Step {step + 1} of {count}</span>
    <button type="button" onClick={() => setStep(step + 1)} disabled={step === count - 1}>Next</button>
    <button type="button" onClick={() => setStep(count - 1)} disabled={step === count - 1}>Show result</button>
  </div>;
}

/* Frame display: during a find, the newest node on the path is amber and the rest blue. */
function frameMarks(frame) {
  const focus = frame.focus || [];
  if (frame.phase === 'follow') return { active: [focus.at(-1)], path: focus.slice(0, -1), activeEdge: focus.length > 1 ? [focus.at(-2), focus.at(-1)] : null };
  if (frame.phase === 'start') return { active: focus, path: [], activeEdge: null };
  if (frame.phase === 'root' || frame.phase === 'done') return { active: [focus.at(-1)], path: frame.path || [], activeEdge: null };
  return { active: focus, path: frame.path || [], activeEdge: null };
}

/* §2 figure: the input network and two forests that both represent {0, 1, 2, 3}. Every vertex
   keeps its column in all three panels. */
export function UnionFindEquivalenceFigure() {
  const label = 'not input edges';
  return <figure className="uf-figure">
    <Panel title="Input network: links 0—1, 1—2 and 2—3">
      <GridDrawing columns={4} rows={1} label="Input network: vertices 0, 1, 2 and 3 in a path joined by plain undirected links." place={({ x, y }) => ({
        nodes: [0, 1, 2, 3].map(id => ({ id, x: x(id), y: y(0) })),
        edges: [[0, 1], [1, 2], [2, 3]].map(([from, to]) => ({ from, to, kind: 'input' })),
      })} />
    </Panel>
    <Panel title="Forest built by size weighting: root 0">
      <GridDrawing columns={4} rows={2} label="Size-weighted forest: 1, 2 and 3 each point directly to root 0. The pointers 2 to 0 and 3 to 0 are amber because the network has no such links." place={({ x, y, g }) => ({
        nodes: [{ id: 0, x: x(0), y: y(0), root: true }, ...[1, 2, 3].map(id => ({ id, x: x(id), y: y(1) }))],
        edges: [{ from: 1, to: 0, kind: 'pointer' }, { from: 2, to: 0, kind: 'active' }, { from: 3, to: 0, kind: 'active' }],
        texts: [{ text: label, x: x(3) + g.r, y: y(0) + g.small * 0.35, anchor: 'end', cls: 'is-amber' }],
      })} />
    </Panel>
    <Panel title="Forest built by linking the first root under the second: root 3">
      <GridDrawing columns={4} rows={4} label="Chain forest: 0 points to 1, 1 to 2 and 2 to root 3; each pointer happens to match an input link." place={({ x, y }) => ({
        nodes: [0, 1, 2, 3].map(id => ({ id, x: x(id), y: y(3 - id), root: id === 3 })),
        edges: [[0, 1], [1, 2], [2, 3]].map(([from, to]) => ({ from, to, kind: 'pointer' })),
      })} />
    </Panel>
    <figcaption>Every vertex keeps its column in all three drawings. Plain lines are input links; arrows are parent pointers. Both forests represent the single group {'{0, 1, 2, 3}'}, and root 0 and root 3 are equally valid names for it.</figcaption>
  </figure>;
}

/* §2 figure: link roots, not endpoints. Tree 4 ← 5 ← 6 and singleton 7, three states. */
export function LinkRootsFigure() {
  const base = ({ x, y }) => [{ id: 4, x: x(0), y: y(0) }, { id: 5, x: x(0), y: y(1) }, { id: 6, x: x(0), y: y(2) }, { id: 7, x: x(1), y: y(0) }];
  const draw = (rootsOf, edges, label) => <GridDrawing columns={2} rows={3} maxStep={130} label={label} place={geometry => ({
    nodes: base(geometry).map(node => ({ ...node, root: rootsOf.includes(node.id) })),
    edges,
  })} />;
  return <figure className="uf-figure">
    <Panel title="Before: one group {4, 5, 6} and a singleton 7">
      {draw([4, 7], [{ from: 6, to: 5, kind: 'pointer' }, { from: 5, to: 4, kind: 'pointer' }], 'Before: 6 points to 5, 5 points to root 4; 7 is a separate root.')}
    </Panel>
    <Panel title="Wrong: parent[5] = 7" note="Only 5 and 6 move. Root 4 is left alone, so 4 and 6 no longer share a root.">
      {draw([4, 7], [{ from: 6, to: 5, kind: 'pointer' }, { from: 5, to: 4, kind: 'struck' }, { from: 5, to: 7, kind: 'new' }], 'Wrong link: the pointer from 5 to 4 is struck out and 5 now points to 7. Roots are 4 and 7.')}
    </Panel>
    <Panel title="Right: parent[find(5)] = 7, that is parent[4] = 7" note="The root moves, so the whole old group follows it: 4, 5 and 6 all reach root 7.">
      {draw([7], [{ from: 6, to: 5, kind: 'pointer' }, { from: 5, to: 4, kind: 'pointer' }, { from: 4, to: 7, kind: 'new' }], 'Right link: root 4 now points to 7; 6 to 5 to 4 to 7 is one tree with root 7.')}
    </Panel>
  </figure>;
}

/* §4 figure: each depth increase of x at least doubles its component. */
export function DoublingFigure() {
  const stages = [
    { parent: [0], size: 1, depth: 0 },
    { parent: [1, 1], size: 2, depth: 1 },
    { parent: [1, 3, 3, 3], size: 4, depth: 2 },
    { parent: [1, 3, 3, 7, 5, 7, 7, 7], size: 8, depth: 3 },
  ];
  return <figure className="uf-figure">
    <div className="uf-stages">
      {stages.map(stage => <Panel key={stage.size} title={`Size ${stage.size}: x at depth ${stage.depth}`}>
        <Forest state={{ parent: stage.parent, size: [], count: 1 }} labels={id => (id === 0 ? 'x' : '')} track={0} tags={false} label={`A component of ${stage.size} element${stage.size === 1 ? '' : 's'} with x at depth ${stage.depth}`} />
      </Panel>)}
    </div>
    <figcaption>x (blue ring) moves one level deeper only when its whole component goes under a root whose component is at least as large, so each depth increase at least doubles x's component: 1, 2, 4, 8.</figcaption>
  </figure>;
}

/* §6 checkpoint figure: virtual top and bottom nodes cause backwash. */
const PERCOLATION_OPEN = [1, 5, 6, 9, 13, 15];
function PercolationDrawing({ bottom, label }) {
  const [ref, { width, base }] = useMeasure();
  const g = sizing(base);
  const w = width || 320;
  const cell = Math.min(52, (w - 2 * g.r - 30) / 4);
  const left = (w - 4 * cell) / 2;
  const topY = 2 * g.r + 30;
  const T = { x: w / 2, y: g.r + 4 }, B = { x: w / 2, y: topY + 4 * cell + 26 + g.r };
  const centre = index => ({ x: left + (index % 4 + 0.5) * cell, y: topY + (Math.floor(index / 4) + 0.5) * cell });
  const full = new Set([1, 5, 6, 9, 13, ...(bottom ? [15] : [])]);
  const height = bottom ? B.y + g.r + 6 : topY + 4 * cell + 8;
  const tops = PERCOLATION_OPEN.filter(i => i < 4), bottoms = PERCOLATION_OPEN.filter(i => i >= 12);
  return <div className="uf-drawing" ref={ref} style={{ '--uf-key': `${g.key}px`, '--uf-small': `${g.small}px` }}>
    <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label}>
      {tops.map(i => <line key={`t${i}`} className="uf-edge is-virtual" x1={T.x} y1={T.y + g.r} x2={centre(i).x} y2={topY} />)}
      {bottom && bottoms.map(i => <line key={`b${i}`} className="uf-edge is-virtual" x1={B.x} y1={B.y - g.r} x2={centre(i).x} y2={topY + 4 * cell} />)}
      {Array.from({ length: 16 }, (_, i) => {
        const open = PERCOLATION_OPEN.includes(i), c = centre(i);
        return <rect key={i} className={`uf-pcell${open ? ' is-open' : ''}${open && full.has(i) && i !== 15 ? ' is-full' : ''}${i === 15 ? ' is-tracked' : ''}`} x={c.x - cell / 2 + 2} y={c.y - cell / 2 + 2} width={cell - 4} height={cell - 4} rx="2" />;
      })}
      <g className="uf-node"><circle cx={T.x} cy={T.y} r={g.r} /><text className="uf-key" x={T.x} y={T.y + g.key * 0.36} textAnchor="middle">T</text></g>
      {bottom && <g className="uf-node"><circle cx={B.x} cy={B.y} r={g.r} /><text className="uf-key" x={B.x} y={B.y + g.key * 0.36} textAnchor="middle">B</text></g>}
    </svg>
  </div>;
}
export function BackwashFigure() {
  return <figure className="uf-figure">
    <Panel title="One structure with virtual top T and virtual bottom B" note="The blue-outlined column connects T to B. The rose cell in the bottom-right corner has no open neighbour, yet it reaches T through B, so it looks full.">
      <PercolationDrawing bottom label="Four by four grid. Open cells form a column from the top row to the bottom row, plus one isolated open cell in the bottom-right corner. Dashed virtual links join T to the open top cell and B to both open bottom cells." />
    </Panel>
    <Panel title="Second structure with T only" note="Without B, the corner cell's root differs from T's root, so the fullness query is answered correctly.">
      <PercolationDrawing bottom={false} label="The same grid with only the virtual top node. The isolated bottom-right cell is not connected to T." />
    </Panel>
  </figure>;
}

/* Deeper §7 figure: a change log beside the forest, before and after rollback to depth 1. */
function LogStack({ records, undone, checkpoint }) {
  const [ref, { width, base }] = useMeasure();
  const g = sizing(base);
  const w = width || 320;
  const boxH = Math.round(g.small * 2.4), boxW = Math.min(w - 4, Math.round(g.small * 15)), left = 2;
  const topTag = Math.round(g.small * 1.6);
  const all = [...records].reverse();
  const height = topTag + all.length * (boxH + 6) + 4;
  return <div className="uf-drawing" ref={ref} style={{ '--uf-key': `${g.key}px`, '--uf-small': `${g.small}px` }}>
    <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={`Change log, top record first: ${all.map(r => `${r.text}${r.undone ? ' (undone)' : ''}`).join('; ')}. Checkpoint at depth ${checkpoint}.`}>
      <text className="uf-small is-amber" x={left} y={g.small} textAnchor="start">top of log</text>
      {all.map((record, index) => {
        const y = topTag + index * (boxH + 6);
        const dead = undone && index === 0;
        return <g key={record.text} className={dead ? 'uf-record is-undone' : 'uf-record'}>
          <rect x={left} y={y} width={boxW} height={boxH} rx="2" />
          <text className="uf-small" x={left + 10} y={y + boxH / 2 + g.small * 0.35} textAnchor="start">{record.text}{dead ? ' — undone' : ''}</text>
        </g>;
      })}
    </svg>
  </div>;
}
export function RollbackFigure() {
  const records = [{ text: 'child 1 → 0, old size 1' }, { text: 'child 2 → 0, old size 2' }];
  return <figure className="uf-figure">
    <Panel title="After union(0, 1), snapshot, then union(1, 2)" note="The snapshot is depth 1: one record lies below it. union(0, 2) found one root and logged nothing.">
      <GridDrawing columns={4} rows={2} label="Forest with 1 and 2 pointing to root 0, and singleton 3." place={({ x, y }) => ({
        nodes: [{ id: 0, x: x(0), y: y(0), root: true }, { id: 1, x: x(0), y: y(1) }, { id: 2, x: x(1), y: y(1) }, { id: 3, x: x(3), y: y(0), root: true }],
        edges: [{ from: 1, to: 0, kind: 'pointer' }, { from: 2, to: 0, kind: 'new' }],
      })} />
      <LogStack records={records} checkpoint={1} />
    </Panel>
    <Panel title="After rollback(1)" note="Popping the top record resets parent[2] to 2 and size[0] to its old value 2. The record below it, from union(0, 1), is kept.">
      <GridDrawing columns={4} rows={2} label="Restored forest: 1 points to root 0; the pointer from 2 to 0 is struck out and 2 is a root again; 3 is a singleton." place={({ x, y }) => ({
        nodes: [{ id: 0, x: x(0), y: y(0), root: true }, { id: 1, x: x(0), y: y(1) }, { id: 2, x: x(1), y: y(1), root: true }, { id: 3, x: x(3), y: y(0), root: true }],
        edges: [{ from: 1, to: 0, kind: 'pointer' }, { from: 2, to: 0, kind: 'struck' }],
      })} />
      <LogStack records={records} undone checkpoint={1} />
    </Panel>
  </figure>;
}

/* §2 lab: links become groups. The state is the link list replayed under the chosen policy. */
const LINK_STARTS = {
  opening: { label: 'Opening links', links: [[0, 1], [2, 3], [1, 2]] },
  empty: { label: 'Eight singletons', links: [] },
  chain: { label: 'Consecutive links', links: CHAIN_UNIONS },
  pairs: { label: 'Pairwise links', links: BALANCED_UNIONS },
};
function replay(links, policy) {
  if (!links.length) return { frames: [{ state: createUnionFind(), focus: [], message: 'Eight singleton components: every element is its own root.' }], previous: null };
  const before = buildUnionFind(links.slice(0, -1), policy);
  const [a, b] = links.at(-1);
  return { frames: traceUnion(before, a, b, policy).frames, previous: before };
}
export function UnionFindLab() {
  const [start, setStart] = useState('opening');
  const [links, setLinks] = useState(LINK_STARTS.opening.links);
  const [policy, setPolicy] = useState('size');
  const [left, setLeft] = useState('3');
  const [right, setRight] = useState('5');
  const [error, setError] = useState('');
  const run = useMemo(() => replay(links, policy), [links, policy]);
  const [step, setStep] = useState(() => replay(LINK_STARTS.opening.links, 'size').frames.length - 1);
  const frame = run.frames[Math.min(step, run.frames.length - 1)];
  const marks = frameMarks(frame);
  const depth = Math.max(0, ...frame.state.parent.map((_, node) => parentPath(frame.state, node).length - 1));
  const last = links.at(-1);
  function apply(event) {
    event.preventDefault();
    if (!/^\d+$/.test(left.trim()) || !/^\d+$/.test(right.trim())) { setError('Enter whole-number element IDs from 0 through 7. The forest was kept.'); return; }
    const pair = [Number(left), Number(right)];
    try {
      traceUnion(buildUnionFind(links, policy), pair[0], pair[1], policy);
    } catch (issue) { setError(`${issue.message} The forest was kept.`); return; }
    setLinks([...links, pair]);
    setStep(0);
    setError('');
  }
  function choose(key) {
    setStart(key);
    setLinks(LINK_STARTS[key].links);
    setStep(replay(LINK_STARTS[key].links, policy).frames.length - 1);
    setError('');
  }
  function changePolicy(value) {
    setPolicy(value);
    setStep(replay(links, value).frames.length - 1);
  }
  return <Lab name="unions" title="Which links merge two groups, and which find one root?">
    <Forest state={frame.state} previous={frame === run.frames.at(-1) ? run.previous : null} active={marks.active} path={marks.path} activeEdge={marks.activeEdge} label="Parent forest for elements 0 to 7" />
    <form onSubmit={apply} className="uf-row">
      <label className="uf-field">Link<span className="uf-pair"><input aria-label="First element" value={left} onChange={event => setLeft(event.target.value)} inputMode="numeric" maxLength={3} size={3} /><input aria-label="Second element" value={right} onChange={event => setRight(event.target.value)} inputMode="numeric" maxLength={3} size={3} /></span></label>
      <button type="submit">Union</button>
      <label className="uf-field">Attach<select value={policy} onChange={event => changePolicy(event.target.value)}><option value="size">By size</option><option value="unweighted">First under second</option></select></label>
      <label className="uf-field">Start from<select value={start} onChange={event => choose(event.target.value)}>{Object.entries(LINK_STARTS).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label>
    </form>
    <Stepper count={run.frames.length} step={Math.min(step, run.frames.length - 1)} setStep={setStep} />
    {error && <p role="alert" className="uf-error">{error}</p>}
    <p className="uf-status" aria-live="polite">{last ? `union(${last[0]}, ${last[1]}): ` : ''}{frame.message} Deepest route: {depth} edge{depth === 1 ? '' : 's'}.</p>
    <ParentTable state={frame.state} />
  </Lab>;
}

/* §4 lab: one find on the balanced seed, then the same find on its result. */
export function PathCompressionLab() {
  const seed = useMemo(() => buildUnionFind(), []);
  const [base, setBase] = useState(seed);
  const [node, setNode] = useState(7);
  const [repeats, setRepeats] = useState(0);
  const trace = useMemo(() => traceFind(base, node), [base, node]);
  const [step, setStep] = useState(0);
  const frame = trace.frames[Math.min(step, trace.frames.length - 1)];
  const marks = frameMarks(frame);
  const hopsNow = parentPath(frame.state, node).length - 1;
  return <Lab name="compression" title="Which pointers does one find rewrite?">
    <Forest state={frame.state} previous={base} active={marks.active} path={marks.path} activeEdge={marks.activeEdge} label="Path compression forest" />
    <div className="uf-row">
      <label className="uf-field">Find<select value={node} onChange={event => { setNode(Number(event.target.value)); setStep(0); setRepeats(0); }}>{seed.parent.map((_, index) => <option key={index} value={index}>{index}</option>)}</select></label>
      <button type="button" disabled={step !== trace.frames.length - 1} onClick={() => { setBase(trace.state); setStep(0); setRepeats(repeats + 1); }}>Find again on the result</button>
      <button type="button" onClick={() => { setBase(seed); setNode(7); setStep(0); setRepeats(0); }}>Reset the seed</button>
    </div>
    <Stepper count={trace.frames.length} step={Math.min(step, trace.frames.length - 1)} setStep={setStep} />
    <p className="uf-status" aria-live="polite">{frame.message} Route before this find: {trace.path.join(' → ')} ({trace.hops} hop{trace.hops === 1 ? '' : 's'}); from {node} now: {hopsNow} hop{hopsNow === 1 ? '' : 's'}.{repeats ? ` Repeat ${repeats} on the compressed forest.` : ''}</p>
    <ParentTable state={frame.state} />
  </Lab>;
}

/* §6 lab: open cells, join side neighbours, count islands. */
const HUE_COUNT = 4;
const HUE_NAMES = ['blue', 'rose', 'violet', 'cream'];
function assignHues(state, previous) {
  const hues = new Map();
  const used = new Set();
  const groups = activeIslandGroups(state);
  const pending = [];
  groups.forEach(group => {
    const tally = new Map();
    group.members.forEach(cell => { const hue = previous.get(cell); if (hue !== undefined) tally.set(hue, (tally.get(hue) || 0) + 1); });
    const best = [...tally].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    if (best && !used.has(best[0])) { used.add(best[0]); group.members.forEach(cell => hues.set(cell, best[0])); } else pending.push(group);
  });
  pending.forEach(group => {
    const free = [...Array(HUE_COUNT).keys()].find(hue => !used.has(hue));
    if (free !== undefined) { used.add(free); group.members.forEach(cell => hues.set(cell, free)); }
  });
  return hues;
}
function openCell(current, index) {
  const result = activateIslandCell(current.state, index);
  return { state: result.state, hues: assignHues(result.state, current.hues), message: result.message };
}
const RING = [6, 7, 8, 11, 13, 16, 17, 18];
const freshIslands = () => ({ state: createIslandGrid(), hues: new Map(), message: 'All cells are closed. Select a cell to open it.' });
export function IslandUnionLab() {
  const [lab, setLab] = useState(freshIslands);
  const { state, hues } = lab;
  const groups = activeIslandGroups(state);
  const labelOf = new Map();
  groups.forEach(group => group.members.forEach(cell => labelOf.set(cell, Math.min(...group.members))));
  const coords = cell => `(${Math.floor(cell / 5)}, ${cell % 5})`;
  const ring = () => {
    let next = freshIslands();
    for (const index of RING) next = openCell(next, index);
    setLab({ ...next, message: 'Ring loaded: one island of eight cells surrounds the closed centre (2, 2).' });
  };
  return <Lab name="islands" title="How many unions succeed when a cell opens?">
    <div className="uf-grid" role="group" aria-label="Five by five grid; rows and columns numbered 0 to 4">
      <span aria-hidden="true" />
      {[0, 1, 2, 3, 4].map(column => <span key={`c${column}`} className="uf-axis" aria-hidden="true">{column}</span>)}
      {state.active.flatMap((active, index) => {
        const cells = [];
        if (index % 5 === 0) cells.push(<span key={`r${index}`} className="uf-axis" aria-hidden="true">{index / 5}</span>);
        const hue = hues.get(index);
        cells.push(<button type="button" key={index} className={`uf-cell${active ? ` is-open uf-hue-${hue === undefined ? 'none' : HUE_NAMES[hue]}` : ''}`} onClick={() => setLab(openCell(lab, index))} aria-pressed={active} aria-label={`Cell ${coords(index)}: ${active ? `open, island ${labelOf.get(index)}` : 'closed; select to open'}`}>{active ? labelOf.get(index) : ''}</button>);
        return cells;
      })}
    </div>
    <div className="uf-row">
      <button type="button" onClick={ring}>Load the ring</button>
      <button type="button" onClick={() => setLab(freshIslands())}>Close all cells</button>
    </div>
    <p className="uf-status" aria-live="polite">{lab.message} <strong>{state.count} {state.count === 1 ? 'island' : 'islands'}</strong> from {state.active.filter(Boolean).length} open cells.</p>
    {groups.length > 0 && <ul className="uf-islands" aria-label="Islands">{groups.map(group => {
      const hue = hues.get(group.members[0]);
      return <li key={group.root}><span className={`uf-swatch uf-hue-${hue === undefined ? 'none' : HUE_NAMES[hue]}`} aria-hidden="true" />Island {Math.min(...group.members)} (DSU root {group.root}): {group.members.map(coords).join(', ')}</li>;
    })}</ul>}
  </Lab>;
}
