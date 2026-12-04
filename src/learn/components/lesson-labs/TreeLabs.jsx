import { useId, useLayoutEffect, useRef, useState } from 'react';
import { TREE_SAMPLE, buildTree, treeMetrics, validateBST, inorderKeys, parseTreeKeys, parseTreeTarget, searchTrace, insertionTrace, traversalTrace, deletionTrace, invalidBoundsExample, rotationExample } from '../../data/tree-models.js';
import './tree-labs.css';

/* Drawing vocabulary for this lesson (Algorithms section conventions):
   node = circle holding its key; reference = arrow from parent to child, drawn down-left for
   the left link and down-right for the right link; an empty link = ⊥ stub labelled None;
   active comparison or action = amber outline; nodes on the current path or pending on the
   call stack/queue = blue outline; emitted output = light neutral fill; a tracked node
   identity (deletion) = blue identity tag. No green.
   Geometry is computed in CSS pixels from the measured column width and the reader's text
   size, so labels never shrink below 12 px: nodes at the same depth are always at least two
   inorder ranks apart, which lets the horizontal step stay small on narrow columns. */

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

function useMeasure() {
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

function treeGeometry(tree, width, base, { annotate = false, stubs = false, top = false, band = false, labelRoom = false } = {}) {
  const byId = Object.fromEntries(tree.nodes.map(node => [node.id, node]));
  const placed = [];
  let deepest = 0;
  (function visit(id, depth) {
    if (id === null || !byId[id]) return;
    visit(byId[id].leftId, depth + 1);
    placed.push({ ...byId[id], rank: placed.length, depth });
    deepest = Math.max(deepest, depth);
    visit(byId[id].rightId, depth + 1);
  })(tree.rootId, 0);
  const n = placed.length;
  let small = clamp(base * 0.8, 12, 18), key = clamp(base * 1.1, 13, 24), r, margin, step;
  for (;;) {
    r = Math.round(key * 0.95 + 4);
    margin = stubs ? Math.round(r * 1.25 + 10) : r + 8;
    step = n > 1 ? Math.min(r * 2.7, (width - 2 * margin) / (n - 1)) : 0;
    if (n < 2 || step >= r + 5 || key <= 12) break;
    key -= 1;
  }
  // A label under a node sits midway down to the next level, where its own child links are at least half a
  // step away. Its width is about 0.8 of the font size per side for three characters; a shaded path takes 5 px more.
  if (annotate && n > 1) small = Math.min(small, Math.max(12, (step / 2 - 4 - (band ? 5 : 0)) / 0.8));
  const gap = annotate ? Math.round(small * 1.35 + 14) : 26;
  const ystep = 2 * r + gap, topPad = top ? Math.round(small * 1.5 + 8) : 6;
  const used = n > 1 ? step * (n - 1) : 0, x0 = Math.max(margin, (width - used) / 2);
  const nodes = placed.map(node => ({ ...node, x: x0 + node.rank * step, y: topPad + r + node.depth * ystep }));
  const bottom = annotate ? gap : stubs ? Math.round(labelRoom ? small * 4 + 12 : small + 14) : 8;
  return { nodes, positions: Object.fromEntries(nodes.map(node => [node.id, node])), key, small, r, step: n > 1 ? step : r * 2.7, ystep, gap,
    height: n ? topPad + 2 * r + deepest * ystep + bottom : Math.round(small * 3 + 20) };
}

const describeNode = (node, positions, rootId) => `key ${node.key}, depth ${node.depth}, left ${node.leftId === null ? 'None' : positions[node.leftId]?.key}, right ${node.rightId === null ? 'None' : positions[node.rightId]?.key}${node.id === rootId ? ', root' : ''}`;

export function TreeDiagram({ tree, state = {}, label, stubRoom = false, identity = false, trackId = null, annotations = null, band = null, dashed = null, stubs = false, stubLabel = null, edgeWords = false, rootTag = false, legend = null }) {
  const uid = useId(), [ref, { width, base }] = useMeasure();
  const g = treeGeometry(tree, width || 640, base, { annotate: identity || Boolean(annotations), stubs: stubs || stubRoom, top: rootTag, band: Boolean(band), labelRoom: Boolean(stubLabel) });
  const { nodes, positions, r, step, ystep } = g;
  const pathIds = new Set([...(state.visitedIds || []), ...(state.frontier || []).map(frame => frame.nodeId)]);
  const emitted = new Set(state.outputIds || []);
  const bandEdges = new Set((band || []).slice(1).map((id, index) => [band[index], id].sort().join('|')));
  const dashedEdges = new Set((dashed || []).slice(1).map((id, index) => [dashed[index], id].sort().join('|')));
  const edges = nodes.flatMap(node => ['leftId', 'rightId'].filter(side => node[side] !== null && positions[node[side]]).map(side => ({ from: node, to: positions[node[side]], side: side === 'leftId' ? 'left' : 'right' })));
  const trim = (from, to, start, end) => { const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy) || 1; return [from.x + dx / length * start, from.y + dy / length * start, to.x - dx / length * end, to.y - dy / length * end]; };
  const stubEnd = (node, side) => ({ x: node.x + (side === 'left' ? -1 : 1) * Math.min(step, 2.7 * r) * 0.42, y: node.y + r + Math.round(g.small + 6) });
  const stubList = nodes.flatMap(node => ['left', 'right'].filter(side => node[side + 'Id'] === null && (stubs || (state.emptyLink && state.emptyLink.parentId === node.id && state.emptyLink.side === side))).map(side => ({ node, side, end: stubEnd(node, side) })));
  const svgLabel = `${label}. ${nodes.length ? nodes.map(node => describeNode(node, positions, tree.rootId)).join('; ') : 'The root reference is None: no nodes'}.`;
  const style = { '--tree-key': `${g.key}px`, '--tree-small': `${g.small}px` };
  return <div className="tree-diagram" ref={ref}>
    <svg width="100%" height={g.height} viewBox={`0 0 ${width || 640} ${g.height}`} style={style} role="img" aria-label={svgLabel}>
      <defs>{['plain', 'active', 'dashed'].map(kind => <marker key={kind} id={`${uid}-${kind}`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className={`tree-arrowhead is-${kind}`} /></marker>)}</defs>
      {edges.filter(edge => bandEdges.has([edge.from.id, edge.to.id].sort().join('|'))).map(edge => { const [x1, y1, x2, y2] = trim(edge.from, edge.to, 0, 0); return <line key={'band' + edge.to.id} className="tree-band" x1={x1} y1={y1} x2={x2} y2={y2} />; })}
      {edges.map(edge => {
        const active = state.edge?.fromId === edge.from.id && state.edge?.toId === edge.to.id;
        const dash = dashedEdges.has([edge.from.id, edge.to.id].sort().join('|'));
        const [x1, y1, x2, y2] = trim(edge.from, edge.to, r + 1, r + 2);
        return <line key={edge.to.id} className={`tree-edge${active ? ' is-active' : ''}${dash ? ' is-dashed' : ''}`} x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={`url(#${uid}-${active ? 'active' : dash ? 'dashed' : 'plain'})`} />;
      })}
      {edgeWords && edges.filter(edge => edge.from.id === tree.rootId).map(edge => {
        const mx = (edge.from.x + edge.to.x) / 2, my = (edge.from.y + edge.to.y) / 2;
        return <text key={'word' + edge.side} className="tree-small-label" x={mx + (edge.side === 'left' ? -8 : 8)} y={my - 8} textAnchor={edge.side === 'left' ? 'end' : 'start'}>{edge.side}</text>;
      })}
      {stubList.map(({ node, side, end }) => {
        const [x1, y1] = trim(node, end, r + 1, 0);
        const active = state.emptyLink && state.emptyLink.parentId === node.id && state.emptyLink.side === side;
        return <path key={node.id + side} className={`tree-stub${active ? ' is-active' : ''}`} d={`M${x1} ${y1} L${end.x} ${end.y} M${end.x - 7} ${end.y} H${end.x + 7}`} />;
      })}
      {stubLabel && stubList.filter(stub => stub.node.key === stubLabel.key && stub.side === stubLabel.side).map(({ end }) => <text key="stub-label" className="tree-small-label" x={end.x} y={end.y + g.small * 1.25} textAnchor="middle">{stubLabel.lines.map((line, index) => <tspan key={line} x={end.x} dy={index ? g.small * 1.2 : 0}>{line}</tspan>)}</text>)}
      {nodes.map(node => {
        const classes = ['tree-node'];
        if (pathIds.has(node.id)) classes.push('is-path');
        if (emitted.has(node.id)) classes.push('is-emitted');
        if (state.successorId === node.id) classes.push('is-successor');
        if (state.activeId === node.id) classes.push('is-active');
        const tracked = trackId !== null && node.id === trackId;
        const below = node.y + r + g.gap / 2 + g.small * 0.36;
        return <g key={node.id} className={classes.join(' ')}>
          {tracked && <circle className="tree-track-ring" cx={node.x} cy={node.y} r={r + 4} />}
          <circle cx={node.x} cy={node.y} r={r} />
          <text className="tree-node-key" x={node.x} y={node.y + g.key * 0.36} textAnchor="middle">{node.key}</text>
          {identity && <text className={`tree-node-id${tracked ? ' is-tracked' : ''}`} x={node.x} y={below} textAnchor="middle">{node.id}</text>}
          {annotations && annotations[node.id] && <text className="tree-annotation" x={node.x} y={below} textAnchor="middle">{annotations[node.id]}</text>}
        </g>;
      })}
      {rootTag && nodes.length > 0 && <text className="tree-small-label is-strong" x={positions[tree.rootId].x} y={positions[tree.rootId].y - r - 8} textAnchor="middle">root</text>}
      {!nodes.length && <text className="tree-small-label is-strong" x={(width || 640) / 2} y={g.small * 2} textAnchor="middle">root → ⊥ None (empty tree)</text>}
    </svg>
    {legend && <p className="tree-legend">{legend}</p>}
  </div>;
}

function LinksTable({ tree }) {
  const keyOf = id => tree.nodes.find(node => node.id === id)?.key;
  const rows = [];
  (function visit(id, depth) { if (id === null) return; const node = tree.nodes.find(item => item.id === id); visit(node.leftId, depth + 1); rows.push({ ...node, depth }); visit(node.rightId, depth + 1); })(tree.rootId, 0);
  const [open, setOpen] = useState(false);
  return <details className="tree-links" onToggle={event => setOpen(event.currentTarget.open)}><summary>Exact links as a table</summary>
    {open && <div className="tree-table-scroll" tabIndex={0} role="region" aria-label="Tree links table"><table><caption>root → {tree.rootId === null ? 'None' : `${tree.rootId} (key ${keyOf(tree.rootId)})`}</caption>
      <thead><tr>{['Node', 'Key', 'Left', 'Right', 'Depth'].map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
      <tbody>{rows.length ? rows.map(node => <tr key={node.id}><th scope="row">{node.id}</th><td>{node.key}</td><td>{node.leftId === null ? 'None' : keyOf(node.leftId)}</td><td>{node.rightId === null ? 'None' : keyOf(node.rightId)}</td><td>{node.depth}</td></tr>) : <tr><td colSpan={5}>—</td></tr>}</tbody></table></div>}
  </details>;
}

function Steps({ step, count, setStep, restart }) {
  return <>
    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
    <span className="tree-step-count" aria-live="polite">Step {step + 1} of {count}</span>
    <button type="button" disabled={step === count - 1} onClick={() => setStep(step + 1)}>Next step</button>
    {restart && <button type="button" onClick={restart}>Restart</button>}
  </>;
}

function Lab({ name, title, children }) {
  const uid = useId();
  return <section className="tree-lab" data-live-exploration="" data-lab={name} aria-labelledby={uid}><h3 id={uid} className="tree-sr-only">{title}</h3>{children}</section>;
}

const Status = ({ state }) => <p className={`tree-status${state.transient ? ' is-transient' : ''}`} role="status"><strong>{state.phase}.</strong> {state.note}</p>;

export function TreeSearchLab() {
  const [tree, setTree] = useState(() => buildTree()), [draftKeys, setDraftKeys] = useState(TREE_SAMPLE.join(', '));
  const [target, setTarget] = useState('7'), [trace, setTrace] = useState(() => searchTrace(buildTree(), 7)), [step, setStep] = useState(0), [error, setError] = useState('');
  const state = trace[step], metrics = treeMetrics(state.tree), inserting = ['inserted', 'duplicate', 'limit'].includes(trace.at(-1).result);
  const run = (operation, activeTree = tree, text = target) => {
    const parsed = parseTreeTarget(text);
    if (!parsed.valid) { setError(parsed.error); return; }
    setError(''); setStep(0); setTrace(operation === 'insert' ? insertionTrace(activeTree, parsed.key) : searchTrace(activeTree, parsed.key));
  };
  const rebuild = values => { const next = buildTree(values); setTree(next); setDraftKeys(values.join(', ')); setError(''); setStep(0); const parsed = parseTreeTarget(target); setTrace(searchTrace(next, parsed.valid ? parsed.key : 7)); if (!parsed.valid) setTarget('7'); };
  const apply = event => { event.preventDefault(); const parsed = parseTreeKeys(draftKeys); if (!parsed.valid) { setError(parsed.error); return; } rebuild(parsed.values); };
  return <Lab name="tree-search" title="Where can this key still be?">
    <TreeDiagram tree={state.tree} state={state} stubRoom label={`Ordered search tree during ${inserting ? 'insertion' : 'search'} of ${state.key}`} legend="Blue outline: compared on this path. Amber: the current comparison or the empty link (⊥) where the search stops." />
    <form className="tree-row" onSubmit={event => { event.preventDefault(); run('search'); }}>
      <label className="tree-field">Key <input inputMode="numeric" size={4} value={target} onChange={event => setTarget(event.target.value)} /></label>
      <button type="submit">Search</button>
      <button type="button" onClick={() => run('insert')}>Insert</button>
      <Steps step={step} count={trace.length} setStep={setStep} />
    </form>
    {error && <p className="tree-error" role="alert">{error} The displayed tree and trace were kept.</p>}
    <Status state={state} />
    <p className="tree-readout"><span>Allowed here: <strong>{state.lower ?? '−∞'} &lt; key &lt; {state.upper ?? '+∞'}</strong></span><span>{state.comparisonCount} comparison{state.comparisonCount === 1 ? '' : 's'}</span><span>{metrics.size} node{metrics.size === 1 ? '' : 's'}, height {metrics.height}</span></p>
    <details className="tree-links"><summary>Change the insertion order</summary>
      <form className="tree-row" onSubmit={apply}><label className="tree-field is-wide">Keys, inserted left to right (up to 12 whole numbers from −99 to 99) <input value={draftKeys} onChange={event => setDraftKeys(event.target.value)} /></label><button type="submit">Build</button></form>
      <div className="tree-row"><button type="button" onClick={() => rebuild(TREE_SAMPLE)}>Sample order</button><button type="button" onClick={() => rebuild([...TREE_SAMPLE].sort((a, b) => a - b))}>Same keys ascending</button><button type="button" onClick={() => rebuild([])}>Empty tree</button></div>
    </details>
    <LinksTable tree={state.tree} />
  </Lab>;
}

export function TreeTraversalLab() {
  const tree = buildTree(), [order, setOrder] = useState('inorder'), [step, setStep] = useState(0);
  const trace = traversalTrace(tree, order), state = trace[step], queue = order === 'level-order';
  const frontier = queue ? state.frontier : [...state.frontier].reverse();
  const keyOf = id => tree.nodes.find(node => node.id === id).key;
  return <Lab name="tree-traversal" title="When does a visited node enter the answer?">
    <TreeDiagram tree={tree} state={state} label={`Sample tree during ${order} traversal`} legend={`Blue outline: ${queue ? 'waiting in the queue' : 'an unfinished call on the stack'}. Amber: the node being handled now. Light fill: already emitted to the output.`} />
    <div className="tree-row">
      <label className="tree-field">Order <select value={order} onChange={event => { setOrder(event.target.value); setStep(0); }}><option value="preorder">Preorder</option><option value="inorder">Inorder</option><option value="postorder">Postorder</option><option value="level-order">Level order</option></select></label>
      <Steps step={step} count={trace.length} setStep={setStep} restart={() => setStep(0)} />
    </div>
    <Status state={state} />
    <div className="tree-strips">
      <div><p className="tree-strip-label">{queue ? 'Queue, front first' : 'Call stack, top first'}</p>
        {frontier.length ? <ol className="tree-frontier">{frontier.map((frame, index) => <li key={frame.nodeId}><strong>{keyOf(frame.nodeId)}</strong><span>{index === 0 ? (queue ? 'front' : 'top') : ''}{index === 0 && !queue ? ' · ' : ''}{queue ? '' : frame.phase}</span></li>)}</ol> : <p className="tree-empty">No pending {queue ? 'nodes' : 'calls'}.</p>}</div>
      <div><p className="tree-strip-label">Output, emitted keys only</p>
        {state.output.length ? <ol className="tree-output">{state.output.map((key, index) => <li key={state.outputIds[index]}>{key}</li>)}</ol> : <p className="tree-empty">Nothing emitted yet.</p>}</div>
    </div>
  </Lab>;
}

const deletionPresets = {
  sample: { values: TREE_SAMPLE, key: 8, label: 'Sample tree' },
  successor: { values: [20, 10, 40, 30, 50, 35], key: 20, label: 'Deeper successor' },
  single: { values: [8], key: 8, label: 'One node: 8' },
  one: { values: [8, 3], key: 8, label: 'Root 8 with one child' },
  empty: { values: [], key: 8, label: 'Empty tree' },
};

export function TreeDeletionLab() {
  const [preset, setPreset] = useState('sample'), [target, setTarget] = useState('8'), [trace, setTrace] = useState(() => deletionTrace(buildTree(), 8)), [step, setStep] = useState(0), [error, setError] = useState('');
  const state = trace[step], validation = validateBST(state.tree);
  const trackId = state.targetId ?? null;
  const choose = name => { const item = deletionPresets[name]; setPreset(name); setTarget(String(item.key)); setTrace(deletionTrace(buildTree(item.values), item.key)); setStep(0); setError(''); };
  const run = event => { event.preventDefault(); const parsed = parseTreeTarget(target); if (!parsed.valid) { setError(parsed.error); return; } setTrace(deletionTrace(buildTree(deletionPresets[preset].values), parsed.key)); setStep(0); setError(''); };
  const validity = validation.valid ? 'Strict BST ordering holds in this snapshot.' : state.transient ? 'Intermediate write: the copied key appears twice until the successor node is unlinked.' : validation.errors.join(' ');
  return <Lab name="tree-deletion" title="Which node disappears when you delete a key?">
    <TreeDiagram tree={state.tree} state={{ ...state, emptyLink: null }} identity trackId={trackId} label={`Deletion of ${state.key}: node identities, keys and links`} legend="n1, n2 … name node objects; the number inside is the key the object holds now. Blue ring and tag: the node object that held the deleted key. Amber: the current step; dashed: the successor." />
    <form className="tree-row" onSubmit={run}>
      <label className="tree-field">Tree <select value={preset} onChange={event => choose(event.target.value)}>{Object.entries(deletionPresets).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
      <label className="tree-field">Delete <input inputMode="numeric" size={4} value={target} onChange={event => setTarget(event.target.value)} /></label>
      <button type="submit">Trace</button>
      <Steps step={step} count={trace.length} setStep={setStep} />
    </form>
    {error && <p className="tree-error" role="alert">{error} The active trace was kept.</p>}
    <Status state={state} />
    <p className="tree-readout"><span>Deleted key's node: <strong>{state.targetId ?? (state.result === 'absent' ? 'none' : 'searching')}</strong></span><span>Successor: <strong>{state.successorId ?? '—'}</strong></span><span>Removed object: <strong>{state.removedId ?? '—'}</strong></span></p>
    <p className={state.transient ? 'tree-transient-note' : 'tree-validity'}>{validity}</p>
    <LinksTable tree={state.tree} />
  </Lab>;
}

export function TreeAnatomyFigure() {
  return <figure className="tree-figure"><TreeDiagram tree={buildTree()} rootTag edgeWords stubs stubLabel={{ key: 7, side: 'right', lines: ['None', 'height −1'] }} label="Sample tree from inserting 8, 3, 10, 1, 6, 14, 4, 7, 13. Every empty child link is drawn as a short stub ending in ⊥, meaning None" /></figure>;
}

export function TreeBoundsFigure() {
  const tree = invalidBoundsExample();
  return <figure className="tree-figure"><TreeDiagram tree={tree} state={{ activeId: 'n3', visitedIds: ['n1', 'n2', 'n3'] }} label="Invalid binary search tree: key 12 lies in the left subtree of 10" />
    <div className="tree-bounds-chain"><span>Left from 10<br /><strong>key &lt; 10</strong></span><span aria-hidden="true">→</span><span>Right from 5<br /><strong>5 &lt; key &lt; 10</strong></span><span aria-hidden="true">→</span><span className="is-invalid">Key 12<br /><strong>12 &lt; 10 is false</strong></span></div></figure>;
}

export function TreeFloorFigure() {
  const tree = buildTree(), id = key => tree.nodes.find(node => node.key === key).id;
  return <figure className="tree-figure"><TreeDiagram tree={tree} state={{ visitedIds: [id(8), id(3), id(6)], activeId: id(4) }} band={[id(8), id(3), id(6), id(4)]} label="Floor query for 5 on the sample tree: path 8, 3, 6, 4; the candidate is 3 after visiting 3 and 4 after visiting 4" />
    <ol className="tree-walk"><li><strong>8</strong> is above 5: go left, no candidate yet.</li><li><strong>3</strong> is at most 5: candidate 3, go right.</li><li><strong>6</strong> is above 5: go left.</li><li><strong>4</strong> is at most 5: candidate 4, go right.</li><li>The right link of 4 is None: return <strong>4</strong>.</li></ol></figure>;
}

export function TreeShapeContrastFigure() {
  const keys = [1, 2, 3, 4, 5, 6, 7], chain = buildTree(keys), rebuilt = buildTree([4, 2, 6, 1, 3, 5, 7]);
  return <figure className="tree-figure tree-panels">
    <div><p className="tree-panel-label">Inserted in increasing order · height {treeMetrics(chain).height}</p><TreeDiagram tree={chain} label="Keys 1 to 7 inserted in increasing order form a chain of right links" /></div>
    <div><p className="tree-panel-label">Rebuilt from the middle key · height {treeMetrics(rebuilt).height}</p><TreeDiagram tree={rebuilt} label="Keys 1 to 7 rebuilt by choosing middle keys: root 4, children 2 and 6, leaves 1, 3, 5 and 7" /></div>
    <p className="tree-panel-note">Both trees hold the same keys and both give inorder {inorderKeys(chain).join(', ')}. Finding 7 takes {keys.length} comparisons in the chain and {treeMetrics(rebuilt).height + 1} in the rebuilt tree.</p>
  </figure>;
}

function heightLabels(tree) {
  const labels = {}, byId = Object.fromEntries(tree.nodes.map(node => [node.id, node]));
  (function height(id) { if (id === null) return -1; const node = byId[id], value = 1 + Math.max(height(node.leftId), height(node.rightId)); labels[id] = `h ${value}`; return value; })(tree.rootId);
  return labels;
}

export function TreeDiameterFigure() {
  const sample = buildTree(), small = buildTree([9, 4, 2, 6, 1, 7]);
  const idIn = (tree, key) => tree.nodes.find(node => node.key === key).id;
  const samplePath = [4, 6, 3, 8, 10, 14, 13].map(key => idIn(sample, key));
  const smallPath = [1, 2, 4, 6, 7].map(key => idIn(small, key)), rootPath = [9, 4, 2, 1].map(key => idIn(small, key));
  return <figure className="tree-figure tree-panels">
    <div><p className="tree-panel-label">Sample tree: the longest path joins at the root</p>
      <TreeDiagram tree={sample} state={{ activeId: idIn(sample, 8) }} annotations={heightLabels(sample)} band={samplePath} label="Sample tree with each node's edge height. The longest path 4, 6, 3, 8, 10, 14, 13 has 6 edges and joins at 8" />
      <p className="tree-panel-note">At 8: left height 2 + right height 2 + 2 = <strong>6</strong> edges, the path 4 → 6 → 3 → 8 → 10 → 14 → 13.</p></div>
    <div><p className="tree-panel-label">Another tree: the longest path stays below the root</p>
      <TreeDiagram tree={small} state={{ activeId: idIn(small, 4) }} annotations={heightLabels(small)} band={smallPath} dashed={rootPath} label="Tree 9, 4, 2, 6, 1, 7 with edge heights. The longest path 1, 2, 4, 6, 7 has 4 edges and joins at 4; the best path through the root 9 has only 3 edges" />
      <p className="tree-panel-note">At 4: 1 + 1 + 2 = <strong>4</strong> edges, 1 → 2 → 4 → 6 → 7. Through root 9 the right side is empty (height −1): 2 + (−1) + 2 = 3 edges, the dashed path 9 → 4 → 2 → 1.</p></div>
  </figure>;
}

export function TreeRotationFigure() {
  const { before, after, transferredId } = rotationExample();
  return <figure className="tree-figure tree-panels">
    <div><p className="tree-panel-label">Before: root 30</p><TreeDiagram tree={before} state={{ activeId: transferredId }} label="Before right rotation: root 30 with left child 20 and right child 40; 20 has children 10 and 25" /></div>
    <div><p className="tree-panel-label">After: root 20</p><TreeDiagram tree={after} state={{ activeId: transferredId }} label="After right rotation: root 20 with left child 10 and right child 30; 30 has children 25 and 40" /></div>
    <p className="tree-panel-note">Amber: the subtree rooted at 25 changes parent. Inorder before: {inorderKeys(before).join(' → ')}. After: {inorderKeys(after).join(' → ')}.</p>
  </figure>;
}
