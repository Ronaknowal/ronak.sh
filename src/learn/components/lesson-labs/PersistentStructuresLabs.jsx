import { useId, useState } from 'react';
import { DEFAULT_PERSISTENT_VALUES, HISTORY_WRITES, assignPersistent, createPersistentStore, historyLookup, persistentQuery, prefixRankModel, reachablePersistentNodes } from '../../data/persistent-structures-models.js';
import './persistent-structures-labs.css';

/* Drawings and labs for Persistent Data Structures. Section vocabulary:
   docs/teaching/algorithms-data-structures/visual-vocabulary.md.
   Identity mapping for this topic: a version and every node it allocated share one hue —
   v0 sand, v1 rose, v2 violet, v3 cream, v4 blue. Stack roots: A rose, B violet.
   Roles: a node whose stored total a query or descent reads now is amber (outline and tint);
   nodes on a query's partial-cover path have a blue outline; nodes no retained root reaches
   are dimmed and dashed; a dashed outline in the rank drawing marks one physical node reached
   from both prefix roots. Version names are outlined tags with a drop line. No green or olive. */

const MARK = { sand: '#b8a988', amber: '#eec06a', blue: '#8dbcf0', rose: '#ee9f8d', violet: '#c6b0f0', cream: '#e8dcc0', faint: '#6f6552' };
const VERSION_HUE = ['sand', 'rose', 'violet', 'cream', 'blue'];
const MAX_LAB_VERSIONS = 5;
const sub = number => String(number).split('').map(digit => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)]).join('');
const signed = value => (value < 0 ? `−${-value}` : String(value));

function Markers({ id }) {
  return <defs>{Object.entries(MARK).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}</defs>;
}
/** A reference arrow from (x1,y1) to (x2,y2); hue names a stroke class and its arrowhead. */
function Arrow({ id, x1, y1, x2, y2, hue = 'sand', dashed = false }) {
  return <path d={`M${x1} ${y1} L${x2} ${y2}`} className={`ps-ref is-${hue}${dashed ? ' is-dashed' : ''}`} markerEnd={`url(#${id}-${hue})`} />;
}
/** ⊥ drawn as strokes, centred on (cx, cy). */
function NoneMark({ cx, cy, size = 8 }) {
  return <path d={`M${cx} ${cy - size} V${cy + size * .75} M${cx - size} ${cy + size * .75} H${cx + size}`} className="ps-none" />;
}
const tagWidth = text => text.length * 8.6 + 14;
/** An outlined version tag centred at cx, top at y, with an optional drop line to toY. */
function Tag({ cx, y, text, hue = 'sand', toY = null, dim = false }) {
  const w = tagWidth(text);
  return <g className={`ps-tag is-${hue}${dim ? ' is-dim' : ''}`}>
    {toY !== null && <line x1={cx} y1={y + 22} x2={cx} y2={toY} />}
    <rect x={cx - w / 2} y={y} width={w} height="22" rx="3" />
    <text x={cx} y={y + 16} textAnchor="middle" className="t14 is-bold">{text}</text>
  </g>;
}
/** An interval-tree node box centred at (x, y). lines: [small text, bold text, small text]. */
function NodeBox({ x, y, w, h, lines, hue = 'sand', role = '', dashed = false, dim = false }) {
  const [top, middle, bottom] = lines;
  const offsets = bottom === undefined ? [-5, 14] : [-10, 7, 22];
  return <g className={`ps-node is-${hue}${role ? ` is-${role}` : ''}${dashed ? ' is-dashed' : ''}${dim ? ' is-lost' : ''}`}>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" />
    <text x={x} y={y + offsets[0]} textAnchor="middle" className="t14 is-soft">{top}</text>
    <text x={x} y={y + offsets[1]} textAnchor="middle" className="t16 is-bold">{middle}</text>
    {bottom !== undefined && <text x={x} y={y + offsets[2]} textAnchor="middle" className="t14 is-soft">{bottom}</text>}
  </g>;
}
/** End an arrow on the top edge of a box, nudged toward the side it comes from so heads do not stack. */
function topEntry(from, to, h) {
  const nudge = Math.max(-12, Math.min(12, (from.x - to.x) * .18));
  return { x: to.x + nudge, y: to.y - h / 2 - 1 };
}
const intervalText = node => `[${node.low},${node.high})`;

/** The version (creation) that allocated each node: the first version whose root reaches it. */
function creators(store) {
  const owner = new Map();
  store.versions.forEach((_, version) => {
    for (const id of reachablePersistentNodes(store, [version])) if (!owner.has(id)) owner.set(id, version);
  });
  return owner;
}

/* ------------------------------------------------------------------ §2 shared stack */
export function StackSharingFigure() {
  const id = useId().replace(/:/g, '');
  const node = (x, y, value, hue, next = 'dot') => <g className={`ps-node is-${hue}`}>
    <rect x={x} y={y} width="80" height="36" rx="3" />
    <path d={`M${x + 40} ${y + 5} V${y + 31}`} className="ps-divider" />
    <text x={x + 20} y={y + 24} textAnchor="middle" className="t17 is-bold">{value}</text>
    {next === 'dot' ? <circle cx={x + 60} cy={y + 18} r="4" className="ps-dot" /> : <NoneMark cx={x + 60} cy={y + 17} size={8} />}
  </g>;
  return <figure className="ps-figure">
    <svg className="ps-svg" viewBox="0 0 360 244" role="img" aria-label="Root A points to node n3, which holds 9 and references n2. Root B points to node n4, which holds 7 and also references n2. Node n2 holds 3 and references n1, which holds 1 and whose next field is empty, drawn as an upside-down T. n2 and n1 are one shared tail.">
      <Markers id={id} />
      <Tag cx={60} y={4} text="root A" hue="rose" toY={56} />
      <Tag cx={300} y={4} text="root B" hue="violet" toY={56} />
      {node(20, 56, 9, 'rose')}
      {node(260, 56, 7, 'violet')}
      {node(70, 150, 3, 'sand')}
      {node(220, 150, 1, 'sand', 'none')}
      <Arrow id={id} x1={80} y1={74} x2={98} y2={148} />
      <Arrow id={id} x1={320} y1={74} x2={136} y2={148} />
      <Arrow id={id} x1={130} y1={168} x2={218} y2={168} />
      <text x={60} y={110} textAnchor="middle" className="t14 is-soft">n3</text>
      <text x={300} y={110} textAnchor="middle" className="t14 is-soft">n4</text>
      <text x={110} y={204} textAnchor="middle" className="t14 is-soft">n2</text>
      <text x={260} y={204} textAnchor="middle" className="t14 is-soft">n1</text>
      <path d="M70 214 V222 H300 V214" className="ps-bracket" />
      <text x={185} y={234} textAnchor="middle" className="t14">shared tail, stored once</text>
    </svg>
    <figcaption>Four physical nodes represent two stacks of three elements each. Each node is a [value | next] pair; an arrow leaves the next field it is stored in. Root A's own node n3 and root B's own node n4 both reference the <em>same</em> n2 object, and n1's empty next field (⊥) ends both stacks. Popping either head returns n2; no tail node is copied or changed.</figcaption>
  </figure>;
}

/* ------------------------------------------------------------------ §3 path-copy diff */
function initialStore() {
  return assignPersistent(createPersistentStore(), 0, 2, 9).store;
}
/** Walk the source and new roots together along the assigned index until they meet. */
function branchRows(store, source, fresh, index) {
  const rows = [];
  let old = store.versions[source].root;
  let made = store.versions[fresh].root;
  while (old !== made && old !== null) {
    const oldNode = store.nodes[old];
    const madeNode = store.nodes[made];
    if (oldNode.high - oldNode.low === 1) {
      rows.push({ old, made, sibling: null });
      break;
    }
    const middle = Math.floor((oldNode.low + oldNode.high) / 2);
    const left = index < middle;
    rows.push({ old, made, sibling: left ? oldNode.right : oldNode.left });
    old = left ? oldNode.left : oldNode.right;
    made = left ? madeNode.left : madeNode.right;
  }
  return rows;
}
const DIFF = { oldX: 62, newX: 298, sharedX: 180, top: 62, pitch: 116, w: 104, h: 48 };
/** Source path (first column), new path (last column) and the shared children between them. */
function BranchDiff({ store, source, fresh, index, owner }) {
  const id = useId().replace(/:/g, '');
  const rows = branchRows(store, source, fresh, index);
  const sourceHue = VERSION_HUE[source];
  const freshHue = VERSION_HUE[fresh];
  if (!rows.length) {
    const root = store.versions[source].root;
    const node = store.nodes[root];
    return <svg className="ps-svg" viewBox="0 0 360 120" role="img" aria-label={`v${fresh} reuses root n${root} of v${source}; no node was allocated.`}>
      <Tag cx={120} y={4} text={`v${source}`} hue={sourceHue} toY={DIFF.top - DIFF.h / 2} />
      <Tag cx={240} y={4} text={`v${fresh}`} hue={freshHue} toY={DIFF.top - DIFF.h / 2} />
      <NodeBox x={180} y={DIFF.top + 8} w={200} h={DIFF.h} hue={VERSION_HUE[owner.get(root)]} lines={[`n${root} ${intervalText(node)}`, `Σ ${signed(node.sum)}`]} />
      <text x={180} y={112} textAnchor="middle" className="t14 is-soft">both handles name the same root</text>
    </svg>;
  }
  const height = DIFF.top + (rows.length - 1) * DIFF.pitch + DIFF.h / 2 + 12;
  const label = rows.map(row => `n${row.old} becomes n${row.made}${row.sibling === null ? '' : `, sharing n${row.sibling}`}`).join('; ');
  return <svg className="ps-svg" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Branch v${fresh} from v${source}: ${label}.`}>
    <Markers id={id} />
    <Tag cx={DIFF.oldX} y={4} text={`v${source} root`} hue={sourceHue} toY={DIFF.top - DIFF.h / 2} />
    <Tag cx={DIFF.newX} y={4} text={`v${fresh} root`} hue={freshHue} toY={DIFF.top - DIFF.h / 2} />
    {rows.map((row, i) => {
      const y = DIFF.top + i * DIFF.pitch;
      const nextY = y + DIFF.pitch;
      const sibY = y + DIFF.pitch / 2;
      return <g key={i}>
        {i + 1 < rows.length && <>
          <Arrow id={id} x1={DIFF.oldX} y1={y + DIFF.h / 2} x2={DIFF.oldX} y2={nextY - DIFF.h / 2 - 1} />
          <Arrow id={id} x1={DIFF.newX} y1={y + DIFF.h / 2} x2={DIFF.newX} y2={nextY - DIFF.h / 2 - 1} />
        </>}
        {row.sibling !== null && <>
          <Arrow id={id} x1={DIFF.oldX + 40} y1={y + DIFF.h / 2} x2={DIFF.sharedX - DIFF.w / 2 - 2} y2={sibY} />
          <Arrow id={id} x1={DIFF.newX - 40} y1={y + DIFF.h / 2} x2={DIFF.sharedX + DIFF.w / 2 + 2} y2={sibY} />
        </>}
      </g>;
    })}
    {rows.map((row, i) => {
      const y = DIFF.top + i * DIFF.pitch;
      const old = store.nodes[row.old];
      const made = store.nodes[row.made];
      return <g key={`n${i}`}>
        <NodeBox x={DIFF.oldX} y={y} w={DIFF.w} h={DIFF.h} hue={VERSION_HUE[owner.get(row.old)]} lines={[`n${row.old} ${intervalText(old)}`, `Σ ${signed(old.sum)}`]} />
        <NodeBox x={DIFF.newX} y={y} w={DIFF.w} h={DIFF.h} hue={freshHue} lines={[`n${row.made} ${intervalText(made)}`, `Σ ${signed(made.sum)}`]} />
        {row.sibling !== null && (() => {
          const sibling = store.nodes[row.sibling];
          return <g>
            <NodeBox x={DIFF.sharedX} y={y + DIFF.pitch / 2} w={DIFF.w} h={DIFF.h} hue={VERSION_HUE[owner.get(row.sibling)]} lines={[`n${row.sibling} ${intervalText(sibling)}`, `Σ ${signed(sibling.sum)}`]} />
            <text x={DIFF.sharedX} y={y + DIFF.pitch / 2 + DIFF.h / 2 + 16} textAnchor="middle" className="t14 is-soft">shared</text>
          </g>;
        })()}
      </g>;
    })}
  </svg>;
}

export function PathCopyFigure() {
  const store = initialStore();
  return <figure className="ps-figure">
    <BranchDiff store={store} source={0} fresh={1} index={2} owner={creators(store)} />
    <figcaption>Each box gives the object's ID, its interval and its stored sum Σ. The first column is v0's path to index 2; the last column is v1's newly allocated copy of that path, outlined in v1's rose. The middle column holds the child each update did not enter. Both parents reference it, so it is one shared subtree, drawn collapsed: n2 owns indices 0 and 1, and n6 owns indices 3 and 4.</figcaption>
  </figure>;
}

/** Version ancestry drawn as a small tree: depth runs across, siblings run down. */
function VersionTree({ store, source, fresh }) {
  const id = useId().replace(/:/g, '');
  const children = store.versions.map(() => []);
  store.versions.forEach((version, i) => { if (version.parent !== null) children[version.parent].push(i); });
  const place = new Map();
  let row = 0;
  (function visit(version, depth) {
    const first = row;
    if (!children[version].length) row += 1;
    children[version].forEach(child => visit(child, depth + 1));
    place.set(version, { x: 30 + depth * 74, y: 22 + first * 38 });
  })(0, 0);
  const height = 22 + (row - 1) * 38 + 22;
  return <svg className="ps-svg is-short" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Version tree: ${store.versions.map((version, i) => (version.parent === null ? 'v0 is initial' : `v${i} starts from v${version.parent}`)).join('; ')}.`}>
    <Markers id={id} />
    {store.versions.map((version, i) => {
      if (version.parent === null) return null;
      const from = place.get(version.parent);
      const to = place.get(i);
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy);
      return <Arrow key={i} id={id} x1={from.x + dx / length * 16} y1={from.y + dy / length * 16} x2={to.x - dx / length * 18} y2={to.y - dy / length * 18} />;
    })}
    {store.versions.map((_, i) => {
      const { x, y } = place.get(i);
      return <g key={i} className={`ps-version is-${VERSION_HUE[i]}${i === source ? ' is-source' : ''}${i === fresh ? ' is-fresh' : ''}`}>
        <circle cx={x} cy={y} r="15" />
        <text x={x} y={y + 5} textAnchor="middle" className="t14 is-bold">v{i}</text>
      </g>;
    })}
  </svg>;
}

export function PathCopyLab() {
  const [store, setStore] = useState(initialStore);
  const [shown, setShown] = useState({ source: 0, fresh: 1, index: 2 });
  const [source, setSource] = useState('0');
  const [index, setIndex] = useState('0');
  const [value, setValue] = useState('7');
  const [notice, setNotice] = useState('v1 started from v0 and assigned 9 at index 2: three new nodes, and v0 is unchanged.');
  const [error, setError] = useState('');
  const owner = creators(store);
  const full = store.versions.length >= MAX_LAB_VERSIONS;
  function create() {
    try {
      const number = Number(value);
      if (!value.trim() || !Number.isInteger(number)) throw new RangeError('Enter a whole-number value from −99 through 99.');
      const result = assignPersistent(store, Number(source), Number(index), number);
      const fresh = result.store.versions.length - 1;
      setStore(result.store);
      setShown({ source: Number(source), fresh, index: Number(index) });
      const leaf = persistentQuery(store, Number(source), Number(index), Number(index) + 1).sum;
      setNotice(result.copied.length
        ? `v${fresh} started from v${source} and assigned ${signed(number)} at index ${index} (it was ${signed(leaf)}): ${result.copied.length} new nodes, n${result.copied.map(pair => pair[1]).join(', n')}. v${source} still sums to ${signed(store.nodes[store.versions[Number(source)].root].sum)}.`
        : `Index ${index} of v${source} already holds ${signed(number)}, so v${fresh} reuses root n${store.versions[Number(source)].root}: no node was allocated.`);
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }
  function reset() {
    setStore(initialStore());
    setShown({ source: 0, fresh: 1, index: 2 });
    setSource('0');
    setIndex('0');
    setValue('7');
    setNotice('v1 started from v0 and assigned 9 at index 2: three new nodes, and v0 is unchanged.');
    setError('');
  }
  return <section className="ps-lab" aria-label="Branch from any version and see what is allocated">
    <p className="ps-panel-title">Version tree</p>
    <VersionTree store={store} source={Number(source)} fresh={shown.fresh} />
    <p className="ps-panel-title">The newest branch beside its source</p>
    <BranchDiff store={store} source={shown.source} fresh={shown.fresh} index={shown.index} owner={owner} />
    <div className="ps-controls">
      <label>Start from<select value={source} onChange={event => setSource(event.target.value)}>{store.versions.map((_, i) => <option key={i} value={i}>v{i}</option>)}</select></label>
      <label>Index<select value={index} onChange={event => setIndex(event.target.value)}>{Array.from({ length: store.size }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>
      <label>New value<input type="number" inputMode="numeric" min={-99} max={99} step="1" value={value} onChange={event => setValue(event.target.value)} /></label>
      <button type="button" disabled={full} onClick={create}>Create branch</button>
      <button type="button" onClick={reset}>Reset</button>
    </div>
    <p className="ps-readout" role="status">{full ? `${notice} This lab keeps at most five versions; reset to branch again.` : notice}</p>
    {error && <p className="ps-alert" role="alert">{error} No version was created.</p>}
  </section>;
}

/* ------------------------------------------------------------------ §3 historical query */
const TREE = { x0: 40, dx: 70, top: 64, pitch: 84, w: 60, h: 56 };
const leafX = i => TREE.x0 + i * TREE.dx;
const boundaryX = b => TREE.x0 - TREE.dx / 2 + b * TREE.dx;
function versionNodes(store, version) {
  const out = [];
  (function visit(id, depth) {
    if (id === null) return;
    const node = store.nodes[id];
    out.push({ id, node, depth, x: (leafX(node.low) + leafX(node.high - 1)) / 2, y: TREE.top + depth * TREE.pitch });
    visit(node.left, depth + 1);
    visit(node.right, depth + 1);
  })(store.versions[version].root, 0);
  return out;
}
function partialPath(store, version, low, high) {
  const visited = new Set();
  (function visit(id) {
    if (id === null || low === high) return;
    const node = store.nodes[id];
    if (node.high <= low || high <= node.low) return;
    if (low <= node.low && node.high <= high) return;
    visited.add(id);
    visit(node.left);
    visit(node.right);
  })(store.versions[version].root);
  return visited;
}
export function HistoricalQueryLab() {
  const [store] = useState(initialStore);
  const [version, setVersion] = useState('1');
  const [low, setLow] = useState('1');
  const [high, setHigh] = useState('4');
  const id = useId().replace(/:/g, '');
  const v = Number(version);
  const l = Number(low);
  const r = Number(high);
  const result = persistentQuery(store, v, l, r);
  const cover = new Set(result.cover);
  const path = partialPath(store, v, l, r);
  const nodes = versionNodes(store, v);
  const at = new Map(nodes.map(item => [item.id, item]));
  const owner = creators(store);
  const maxDepth = Math.max(...nodes.map(item => item.depth));
  const axisY = TREE.top + maxDepth * TREE.pitch + TREE.h / 2 + 22;
  const height = axisY + 56;
  const root = nodes[0];
  return <section className="ps-lab" aria-label="Historical range query on a chosen version">
    <svg className="ps-svg" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Version v${v}, range [${l},${r}): ${result.cover.length ? `the sum ${result.sum} adds stored totals of ${result.cover.map(item => `n${item}`).join(', ')}` : 'empty range, sum 0'}.`}>
      <Markers id={id} />
      <Tag cx={root.x} y={4} text={`v${v} root`} hue={VERSION_HUE[v]} toY={TREE.top - TREE.h / 2} />
      {nodes.map(item => [item.node.left, item.node.right].filter(child => child !== null).map(child => {
        const to = at.get(child);
        const entry = topEntry(item, to, TREE.h);
        const hot = path.has(item.id) && (path.has(child) || cover.has(child));
        return <Arrow key={`${item.id}-${child}`} id={id} x1={item.x} y1={item.y + TREE.h / 2} x2={entry.x} y2={entry.y} hue={hot ? 'blue' : 'sand'} />;
      }))}
      {nodes.map(item => <NodeBox key={item.id} x={item.x} y={item.y} w={TREE.w} h={TREE.h} hue={VERSION_HUE[owner.get(item.id)]} role={cover.has(item.id) ? 'read' : path.has(item.id) ? 'path' : ''} lines={[`n${item.id}`, `Σ ${signed(item.node.sum)}`, intervalText(item.node)]} />)}
      <line x1={boundaryX(0)} y1={axisY} x2={boundaryX(store.size)} y2={axisY} className="ps-axis" />
      {Array.from({ length: store.size + 1 }, (_, b) => <line key={b} x1={boundaryX(b)} y1={axisY - 5} x2={boundaryX(b)} y2={axisY + 5} className="ps-axis" />)}
      {Array.from({ length: store.size }, (_, i) => <text key={i} x={leafX(i)} y={axisY + 18} textAnchor="middle" className="t14 is-soft">{i}</text>)}
      {l < r
        ? <><path d={`M${boundaryX(l) + 3} ${axisY + 26} V${axisY + 32} H${boundaryX(r) - 3} V${axisY + 26}`} className="ps-bracket is-amber" />
          <text x={(boundaryX(l) + boundaryX(r)) / 2} y={axisY + 50} textAnchor="middle" className="t15 is-amber is-bold">[{l},{r})</text></>
        : <text x={180} y={axisY + 50} textAnchor="middle" className="t15 is-amber is-bold">[{l},{r}) is empty</text>}
    </svg>
    <div className="ps-controls">
      <label>Version<select value={version} onChange={event => setVersion(event.target.value)}>{store.versions.map((_, i) => <option key={i} value={i}>v{i}</option>)}</select></label>
      <label>Start l<select value={low} onChange={event => { setLow(event.target.value); if (Number(event.target.value) > r) setHigh(event.target.value); }}>{Array.from({ length: store.size + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>
      <label>End r<select value={high} onChange={event => setHigh(event.target.value)}>{Array.from({ length: store.size + 1 - l }, (_, i) => <option key={i} value={i + l}>{i + l}</option>)}</select></label>
    </div>
    <p className="ps-readout" role="status">{result.cover.length
      ? `sum(v${v}, ${l}, ${r}) = ${result.cover.map(item => signed(store.nodes[item].sum)).join(' + ')} = ${signed(result.sum)}. The amber nodes are fully inside [${l},${r}) and contribute their stored sums; the blue nodes straddle a boundary and ask their children.`
      : `sum(v${v}, ${l}, ${r}) = 0: an empty range returns 0 without reading the tree.`}</p>
  </section>;
}

/* ------------------------------------------------------------------ §3–§4 three versions */
function threeVersionStore() {
  const first = initialStore();
  return assignPersistent(first, 0, 0, -2).store;
}
// Fixed places for the 15 objects of v0, v1 (a[2] = 9) and v2 (a[0] = −2), by node ID.
const DAG_AT = {
  14: [80, 0], 8: [180, 0], 11: [280, 0],
  13: [40, 1], 2: [125, 1], 7: [225, 1], 10: [315, 1],
  12: [26, 2], 0: [82, 2], 1: [138, 2], 3: [194, 2], 9: [250, 2], 6: [306, 2],
  4: [278, 3], 5: [334, 3],
};
const DAG = { top: 72, pitch: 88, w: 50, h: 56 };
function ThreeVersionDag({ store, retained = [0, 1, 2], label }) {
  const id = useId().replace(/:/g, '');
  const owner = creators(store);
  const reached = reachablePersistentNodes(store, retained);
  const at = id_ => ({ x: DAG_AT[id_][0], y: DAG.top + DAG_AT[id_][1] * DAG.pitch });
  const roots = [[2, 14], [0, 8], [1, 11]];
  return <svg className="ps-svg" viewBox="0 0 360 372" role="img" aria-label={label}>
    <Markers id={id} />
    {roots.map(([version, root]) => <Tag key={version} cx={at(root).x} y={4} text={`v${version} root`} hue={VERSION_HUE[version]} toY={DAG.top - DAG.h / 2} dim={!retained.includes(version)} />)}
    {store.nodes.map(node => [node.left, node.right].filter(child => child !== null).map(child => {
      const from = at(node.id);
      const entry = topEntry(from, at(child), DAG.h);
      const live = reached.has(node.id);
      return <Arrow key={`${node.id}-${child}`} id={id} x1={from.x} y1={from.y + DAG.h / 2} x2={entry.x} y2={entry.y} hue={live ? 'sand' : 'faint'} dashed={!live} />;
    }))}
    {store.nodes.map(node => {
      const { x, y } = at(node.id);
      return <NodeBox key={node.id} x={x} y={y} w={DAG.w} h={DAG.h} hue={VERSION_HUE[owner.get(node.id)]} dim={!reached.has(node.id)} lines={[`n${node.id}`, signed(node.sum), intervalText(node)]} />;
    })}
  </svg>;
}
export function VersionGraphsFigure() {
  const id = useId().replace(/:/g, '');
  const store = threeVersionStore();
  return <figure className="ps-figure">
    <p className="ps-panel-title">Version tree: which version each update started from</p>
    <svg className="ps-svg is-short" viewBox="0 0 360 122" role="img" aria-label="Version tree. v0 is the initial version. An arrow labelled a[0] = −2 goes from v0 to v2, and an arrow labelled a[2] = 9 goes from v0 to v1. v1 and v2 are siblings.">
      <Markers id={id} />
      <Arrow id={id} x1={166} y1={40} x2={96} y2={88} />
      <Arrow id={id} x1={194} y1={40} x2={264} y2={88} />
      {[[180, 26, 0], [80, 100, 2], [280, 100, 1]].map(([x, y, version]) => <g key={version} className={`ps-version is-${VERSION_HUE[version]}`}>
        <circle cx={x} cy={y} r="18" />
        <text x={x} y={y + 5} textAnchor="middle" className="t15 is-bold">v{version}</text>
      </g>)}
      <text x={120} y={52} textAnchor="end" className="t14">a[0] = −2</text>
      <text x={240} y={52} textAnchor="start" className="t14">a[2] = 9</text>
    </svg>
    <p className="ps-panel-title">Physical node graph: which stored objects reference which</p>
    <ThreeVersionDag store={store} label="Physical node graph of 15 objects. v0's root n8 references n2 for [0,2) and n7 for [2,5). v1's root n11 references the same n2 and its own n10, which references its own leaf n9 and v0's n6. v2's root n14 references its own n13 and v0's n7; n13 references its own leaf n12 and v0's n1. Every other object belongs to v0 and is reached by more than one root." />
    <figcaption>Both graphs hold the same three versions. In the upper graph, arrows record ancestry: v1 and v2 each started from v0, so they are siblings and neither contains the other's write. In the lower graph, arrows are references between stored objects; each box gives an object's ID, stored sum and interval. Rose boxes were allocated by v1 and violet boxes by v2; every sand box is a v0 object, and all of them except v0's root n8 are reached by at least two roots. Node IDs order creation, not ancestry: n12 to n14 come after n9 to n11, yet v2 has no path to v1's objects.</figcaption>
  </figure>;
}
export function OwnershipLab() {
  const [store] = useState(threeVersionStore);
  const [retained, setRetained] = useState([0, 1, 2]);
  const reached = reachablePersistentNodes(store, retained);
  const free = store.nodes.length - reached.size;
  const toggle = version => setRetained(retained.includes(version) ? retained.filter(item => item !== version) : [...retained, version].sort());
  return <section className="ps-lab" aria-label="Release root handles and count what stays reachable">
    <ThreeVersionDag store={store} retained={retained} label={`Physical node graph with ${retained.length ? retained.map(item => `v${item}`).join(', ') : 'no version'} retained: ${reached.size} of ${store.nodes.length} objects reachable. Unreachable objects are dimmed and dashed.`} />
    <div className="ps-controls">
      {[0, 1, 2].map(version => <label key={version} className="is-inline"><input type="checkbox" checked={retained.includes(version)} onChange={() => toggle(version)} />Keep v{version}</label>)}
    </div>
    <p className="ps-readout" role="status">{retained.length
      ? `Keeping ${retained.map(item => `v${item}`).join(retained.length > 2 ? ', ' : ' and ').replace(/, (v\d)$/, ' and $1')}:${reached.size} of ${store.nodes.length} objects are reachable. ${free ? `${free} dimmed object${free === 1 ? ' is' : 's are'} reachable from no kept root and could be reclaimed if nothing else references ${free === 1 ? 'it' : 'them'}.` : 'Every object is still needed.'}`
      : `No root is kept: all ${store.nodes.length} objects are unreachable from version handles.`}</p>
  </section>;
}

/* ------------------------------------------------------------------ §5 snapshot timeline */
const LANE = { x0: 74, w: 56, top: 50, pitch: 50, h: 30 };
const SNAPSHOTS = 5;
export function HistoryLookupLab() {
  const [index, setIndex] = useState('0');
  const [snapshot, setSnapshot] = useState('2');
  const s = Number(snapshot);
  const chosenLane = Number(index);
  const history = HISTORY_WRITES[chosenLane];
  const result = historyLookup(history, s);
  const probes = new Map(result.trace.map((step, order) => [step.middle, order + 1]));
  const height = LANE.top + HISTORY_WRITES.length * LANE.pitch - 6;
  const cursorX = LANE.x0 + (s + .5) * LANE.w;
  // Vertical guides run only in the gaps between lanes, so no value label ever sits on one.
  const gaps = x => [[30, LANE.top - 3], ...HISTORY_WRITES.map((_, lane) => [LANE.top + lane * LANE.pitch + LANE.h + 3, Math.min(height - 4, LANE.top + (lane + 1) * LANE.pitch - 3)])].map(([y1, y2]) => `M${x} ${y1} V${y2}`).join(" ");
  return <section className="ps-lab" aria-label="Find the last write no later than a saved snapshot">
    <svg className="ps-svg" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Write histories on a snapshot axis from 0 to 4. Index ${index} at snapshot ${snapshot}: the latest record no later than ${snapshot} is (${history[result.position][0]}, ${history[result.position][1]}), so the answer is ${result.value}.`}>
      <text x={8} y={22} className="t14 is-soft">snapshot</text>
      {Array.from({ length: SNAPSHOTS }, (_, t) => <text key={t} x={LANE.x0 + (t + .5) * LANE.w} y={22} textAnchor="middle" className={`t15${t === s ? ' is-amber is-bold' : ''}`}>{t}</text>)}
      {Array.from({ length: SNAPSHOTS + 1 }, (_, t) => <path key={t} d={gaps(LANE.x0 + t * LANE.w)} className="ps-rule" />)}
      <path d={gaps(cursorX)} className="ps-cursor" />
      {HISTORY_WRITES.map((records, lane) => {
        const y = LANE.top + lane * LANE.pitch;
        const active = lane === chosenLane;
        return <g key={lane}>
          <text x={8} y={y + LANE.h / 2 + 5} className={`t15${active ? ' is-amber is-bold' : ''}`}>index {lane}</text>
          {records.map(([time, value], position) => {
            const end = position + 1 < records.length ? records[position + 1][0] : SNAPSHOTS;
            const x = LANE.x0 + time * LANE.w + 3;
            const w = (end - time) * LANE.w - 6;
            const role = !active ? '' : position === result.position ? 'is-read' : time > s ? 'is-late' : probes.has(position) ? 'is-path' : '';
            return <g key={time}>
              <rect x={x} y={y} width={w} height={LANE.h} rx="3" className={`ps-step ${role}`} />
              <text x={active && probes.has(position) ? x + 22 + (w - 22) / 2 : x + w / 2} y={y + LANE.h / 2 + 6} textAnchor="middle" className="t16 is-bold">{value}</text>
              {active && probes.has(position) && <g className="ps-probe">
                <circle cx={x + 11} cy={y + LANE.h / 2} r="9" />
                <text x={x + 11} y={y + LANE.h / 2 + 5} textAnchor="middle" className="t13 is-bold">{probes.get(position)}</text>
              </g>}
            </g>;
          })}
        </g>;
      })}
    </svg>
    <div className="ps-controls">
      <label>Index<select value={index} onChange={event => setIndex(event.target.value)}>{[0, 1, 2].map(i => <option key={i} value={i}>{i}</option>)}</select></label>
      <label>Saved snapshot<select value={snapshot} onChange={event => setSnapshot(event.target.value)}>{Array.from({ length: SNAPSHOTS }, (_, i) => <option key={i} value={i}>{i}</option>)}</select></label>
    </div>
    <p className="ps-readout" role="status">get({index}, {snapshot}) = {result.value}. {result.trace.map((step, order) => `Probe ${order + 1} reads the record starting at snapshot ${history[step.middle][0]}: ${step.eligible ? `no later than ${snapshot}, so search after it` : `after ${snapshot}, so discard it and everything later`}.`).join(' ')} The amber step, starting at snapshot {history[result.position][0]}, is the latest write the cursor has passed.</p>
  </section>;
}

/* ------------------------------------------------------------------ §6 prefix roots and rank */
const RANK_VALUES = Object.freeze([5, 1, 4, 1, 3, 5]);
function prefixStore(values) {
  const alphabet = [...new Set(values)].sort((a, b) => a - b);
  const coordinate = new Map(alphabet.map((value, i) => [value, i]));
  let store = createPersistentStore(alphabet.map(() => 0));
  values.forEach((value, i) => {
    const bucket = coordinate.get(value);
    const count = persistentQuery(store, i, bucket, bucket + 1).sum;
    store = assignPersistent(store, i, bucket, count + 1).store;
  });
  return { store, alphabet };
}
/** Nodes of one prefix root keyed by interval, so two roots can be compared position by position. */
function byInterval(store, version) {
  const out = new Map();
  (function visit(id) {
    if (id === null) return;
    const node = store.nodes[id];
    out.set(`${node.low}:${node.high}`, node);
    visit(node.left);
    visit(node.right);
  })(store.versions[version].root);
  return out;
}
const FOUR = [['0:4', 0, 1.5], ['0:2', 1, .5], ['2:4', 1, 2.5], ['0:1', 2, 0], ['1:2', 2, 1], ['2:3', 2, 2], ['3:4', 2, 3]];
const EDGES = [['0:4', '0:2'], ['0:4', '2:4'], ['0:2', '0:1'], ['0:2', '1:2'], ['2:4', '2:3'], ['2:4', '3:4']];
function SmallPrefixTree({ ox, nodes, shared, title, alphabet, id }) {
  const at = key => {
    const [, depth, column] = FOUR.find(item => item[0] === key);
    return { x: ox + 21 + column * 42, y: 48 + depth * 48 };
  };
  return <g>
    <text x={ox + 84} y={18} textAnchor="middle" className="t15 is-bold">{title}</text>
    {EDGES.map(([from, to]) => {
      const a = at(from);
      const b = at(to);
      return <Arrow key={to} id={id} x1={a.x} y1={a.y + 14} x2={b.x + (a.x - b.x) * .1} y2={b.y - 15} />;
    })}
    {FOUR.map(([key]) => {
      const { x, y } = at(key);
      const node = nodes.get(key);
      return <g key={key} className={`ps-node is-sand${shared.has(node.id) ? ' is-dashed' : ''}`}>
        <rect x={x - 17} y={y - 14} width="34" height="28" rx="3" />
        <text x={x} y={y + 6} textAnchor="middle" className="t15 is-bold">{node.sum}</text>
      </g>;
    })}
    {alphabet.map((value, i) => <text key={value} x={ox + 21 + i * 42} y={174} textAnchor="middle" className="t14 is-soft">{value}</text>)}
  </g>;
}
export function PrefixRankLab() {
  const [low, setLow] = useState('1');
  const [high, setHigh] = useState('5');
  const [rank, setRank] = useState('3');
  const [step, setStep] = useState(0);
  const id = useId().replace(/:/g, '');
  const l = Number(low);
  const r = Number(high);
  const k = Math.min(Number(rank), Number(high) - Number(low));
  const { store, alphabet } = prefixStore(RANK_VALUES);
  const later = byInterval(store, r);
  const earlier = byInterval(store, l);
  const shared = new Set([...later.values()].filter(node => [...earlier.values()].some(other => other.id === node.id)).map(node => node.id));
  const model = prefixRankModel([...RANK_VALUES], l, r, k);
  const current = model.steps[Math.min(step, model.steps.length - 1)];
  const visited = model.steps.slice(0, step + 1).map(item => `${item.begin}:${item.end}`);
  const diffAt = key => {
    const [, depth, column] = FOUR.find(item => item[0] === key);
    return { x: 45 + column * 90, y: 240 + depth * 78 };
  };
  const choose = (setter, nextLow, nextHigh, nextRank) => {
    setter();
    const span = nextHigh - nextLow;
    if (nextRank > span) setRank(String(span));
    setStep(0);
  };
  const sentence = current.direction === 'answer'
    ? `One bucket remains: value ${current.value} is occurrence ${k} of [${RANK_VALUES.slice(l, r).join(', ')}] in sorted order.`
    : `Values ${alphabet.slice(current.begin, current.end).join(', ')} hold rank ${current.k}. The left half (values ${alphabet.slice(current.begin, current.middle).join(', ')}) has ${later.get(`${current.begin}:${current.middle}`).sum} − ${earlier.get(`${current.begin}:${current.middle}`).sum} = ${current.leftCount} occurrence${current.leftCount === 1 ? '' : 's'}, so ${current.direction === 'left' ? `rank ${current.k} is among them: go left with rank ${current.k}` : `skip them: go right with rank ${current.k} − ${current.leftCount} = ${current.k - current.leftCount}`}.`;
  return <section className="ps-lab" aria-label="Subtract two prefix roots and follow the rank">
    <svg className="ps-svg" viewBox="0 0 360 470" role="img" aria-label={`Prefix count trees P${r} and P${l} over value buckets ${alphabet.join(', ')}, and their difference tree for subarray [${l},${r}). ${sentence}`}>
      <Markers id={id} />
      <SmallPrefixTree ox={4} nodes={later} shared={shared} title={`P${sub(r)}: prefix [0,${r})`} alphabet={alphabet} id={id} />
      <SmallPrefixTree ox={188} nodes={earlier} shared={shared} title={`P${sub(l)}: prefix [0,${l})`} alphabet={alphabet} id={id} />
      <text x={180} y={210} textAnchor="middle" className="t15 is-bold">P{sub(r)} − P{sub(l)}: counts in [{l},{r})</text>
      {EDGES.map(([from, to]) => {
        const a = diffAt(from);
        const b = diffAt(to);
        const taken = visited.includes(from) && visited.includes(to);
        return <Arrow key={to} id={id} x1={a.x} y1={a.y + 22} x2={b.x + (a.x - b.x) * .08} y2={b.y - 23} hue={taken ? 'amber' : 'sand'} />;
      })}
      {FOUR.map(([key]) => {
        const { x, y } = diffAt(key);
        const a = later.get(key).sum;
        const b = earlier.get(key).sum;
        const isCurrent = key === `${current.begin}:${current.end}`;
        return <g key={key} className={`ps-node is-sand${isCurrent ? ' is-read' : visited.includes(key) ? ' is-path-amber' : ''}`}>
          <rect x={x - 38} y={y - 22} width="76" height="44" rx="4" />
          <text x={x} y={y - 4} textAnchor="middle" className="t14 is-soft">{a} − {b}</text>
          <text x={x} y={y + 15} textAnchor="middle" className="t16 is-bold">= {a - b}</text>
        </g>;
      })}
      {(() => {
        const { x, y } = diffAt(`${current.begin}:${current.end}`);
        return current.direction === 'answer'
          ? null
          : <text x={x + 44} y={y + 5} className="t14 is-amber is-bold">k = {current.k}</text>;
      })()}
      {alphabet.map((value, i) => <text key={value} x={45 + i * 90} y={438} textAnchor="middle" className={`t14${current.direction === 'answer' && i === current.begin ? ' is-amber is-bold' : ' is-soft'}`}>value {value}</text>)}
      {current.direction === 'answer' && <text x={45 + current.begin * 90} y={460} textAnchor="middle" className="t14 is-amber is-bold">answer</text>}
    </svg>
    <div className="ps-controls">
      <label>Start l<select value={low} onChange={event => { const next = Number(event.target.value); choose(() => { setLow(event.target.value); if (r <= next) setHigh(String(next + 1)); }, next, Math.max(r, next + 1), k); }}>{[0, 1, 2, 3, 4, 5].map(i => <option key={i} value={i}>{i}</option>)}</select></label>
      <label>End r<select value={high} onChange={event => { const next = Number(event.target.value); choose(() => setHigh(event.target.value), l, next, k); }}>{Array.from({ length: RANK_VALUES.length - l }, (_, i) => <option key={i} value={l + i + 1}>{l + i + 1}</option>)}</select></label>
      <label>Rank k<select value={Math.min(k, r - l)} onChange={event => { setRank(event.target.value); setStep(0); }}>{Array.from({ length: r - l }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>
    </div>
    <div className="ps-controls">
      <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
      <span className="ps-step-count">Step {step + 1} of {model.steps.length}</span>
      <button type="button" disabled={step >= model.steps.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      <button type="button" onClick={() => setStep(0)}>Reset</button>
    </div>
    <p className="ps-readout" role="status">{sentence}</p>
  </section>;
}

/* ------------------------------------------------------------------ §7 lazy carry */
export function LazyCarryFigure() {
  const id = useId().replace(/:/g, '');
  return <figure className="ps-figure">
    <svg className="ps-svg" viewBox="0 0 360 346" role="img" aria-label="v1's root over [0,5) stores total 65 with add +10. v0's root over [0,5) stores total 15 with add 0. Both roots reference the same two children, which are v0 objects with add 0: [0,2) with total 3 and [2,5) with total 12. A query for index 1 in v1 goes from v1's root to [0,2) carrying +10, then to the leaf [1,2) carrying +10. The leaf stores 1 and is reported as 11.">
      <Markers id={id} />
      <Tag cx={90} y={4} text="v1 root" hue="rose" toY={40} />
      <Tag cx={270} y={4} text="v0 root" hue="sand" toY={40} />
      <Arrow id={id} x1={70} y1={88} x2={80} y2={149} hue="amber" />
      <Arrow id={id} x1={110} y1={88} x2={250} y2={149} />
      <Arrow id={id} x1={250} y1={88} x2={104} y2={149} />
      <Arrow id={id} x1={290} y1={88} x2={276} y2={149} />
      <Arrow id={id} x1={64} y1={209} x2={44} y2={258} />
      <Arrow id={id} x1={110} y1={209} x2={172} y2={258} hue="amber" />
      <NodeBox x={90} y={64} w={150} h={48} hue="rose" lines={['[0,5)  add +10', 'total 65']} />
      <NodeBox x={270} y={64} w={150} h={48} lines={['[0,5)  add 0', 'total 15']} />
      <NodeBox x={90} y={180} w={130} h={58} lines={['[0,2)  add 0', 'total 3', 'v0 object']} />
      <NodeBox x={270} y={180} w={130} h={58} lines={['[2,5)  add 0', 'total 12', 'v0 object']} />
      <text x={66} y={120} textAnchor="end" className="t14 is-amber is-bold">carry</text>
      <text x={66} y={136} textAnchor="end" className="t14 is-amber is-bold">+10</text>
      <text x={138} y={252} textAnchor="end" className="t14 is-amber is-bold">carry +10</text>
      <NodeBox x={40} y={284} w={66} h={48} lines={['[0,1)', '2']} />
      <NodeBox x={208} y={284} w={210} h={48} role="read" lines={['[1,2)  stored 1', 'reported 1 + 10 = 11']} />
      <text x={208} y={334} textAnchor="middle" className="t14 is-soft">index 1 in v1</text>
    </svg>
    <figcaption>The +10 tag lives only on v1's new root; both children are v0's objects and still store their old totals. The amber edges are the query for index 1 in v1. Each edge passes down the carry: the root hands +10 to [0,2), whose own tag is 0, so it hands +10 on to the leaf. The leaf's stored 1 is reported as 11. Through v0's root the same leaf is reported as 1. The children of [2,5) are omitted.</figcaption>
  </figure>;
}
