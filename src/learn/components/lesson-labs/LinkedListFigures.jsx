import { useId } from 'react';
import './linked-list-figures.css';

/* Shared drawing vocabulary for Linked Lists, Stacks & Queues: see linked-list-figures.css. */
export const NODE_HUE = { A: 'blue', B: 'rose', C: 'violet', X: 'cream' };
const MARK = { sand: '#b8a988', amber: '#eec06a', blue: '#8dbcf0', faint: '#6f6552' };

export function Markers({ id }) {
  return <defs>{Object.entries(MARK).map(([name, fill]) => <marker key={name} id={`${id}-${name}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L8,4 L0,8 Z" fill={fill} /></marker>)}</defs>;
}

/** A reference arrow. kind: '' (sand), 'new' (dashed amber), 'amber', 'blue', 'old' (dim dashed), 'order', 'faint'. */
export function Ref({ id, d, kind = '' }) {
  const marker = kind === 'new' || kind === 'amber' ? 'amber' : kind === 'blue' ? 'blue' : kind === 'old' || kind === 'faint' || kind === 'order' ? 'faint' : 'sand';
  return <path d={d} className={`ll-ref${kind ? ` is-${kind}` : ''}`} markerEnd={`url(#${id}-${marker})`} />;
}

/** ⊥ drawn as strokes, centred on (cx, cy). */
export function NoneMark({ cx, cy, size = 8 }) {
  return <path d={`M${cx} ${cy - size} V${cy + size * .75} M${cx - size} ${cy + size * .75} H${cx + size}`} className="ll-none" />;
}

/** × drawn as strokes, centred on (cx, cy): a replaced reference. */
export function Strike({ cx, cy, size = 6 }) {
  return <path d={`M${cx - size} ${cy - size} L${cx + size} ${cy + size} M${cx + size} ${cy - size} L${cx - size} ${cy + size}`} className="ll-strike" />;
}

/** A node: [value | next]. next is 'dot' (a reference leaves here), 'none' (⊥) or 'blank'. */
export function NodeBox({ x, y, w = 80, h = 34, value, next = 'dot', hue = 'sand', active = false, lost = false, valueSize = 't17' }) {
  const half = w / 2;
  return <g className={lost ? 'is-lost' : undefined}>
    <rect x={x} y={y} width={w} height={h} rx="3" className={`ll-node hue-${hue}${active ? ' is-active' : ''}`} />
    <path d={`M${x + half} ${y + 4} V${y + h - 4}`} className="ll-divider" />
    <text x={x + half / 2} y={y + h / 2 + 6} textAnchor="middle" className={`${valueSize} is-bold`}>{value}</text>
    {next === 'dot' && <circle cx={x + half * 1.5} cy={y + h / 2} r="4" className="ll-dot" />}
    {next === 'none' && <NoneMark cx={x + half * 1.5} cy={y + h / 2 - 1} size={Math.min(8, h / 4)} />}
  </g>;
}

export const tagWidth = text => text.length * 8.4 + 14;
/** A pointer-name tag centred at cx with its top at y; an optional line runs down to toY. */
export function Tag({ cx, y, text, hue = 'amber', toY = null, h = 22 }) {
  const w = tagWidth(text);
  return <g className={`ll-tag${hue === 'blue' ? ' is-blue' : ''}`}>
    {toY !== null && <line x1={cx} y1={y + h} x2={cx} y2={toY} />}
    <rect x={cx - w / 2} y={y} width={w} height={h} rx="3" />
    <text x={cx} y={y + h / 2 + 5} textAnchor="middle" className="t14 is-bold">{text}</text>
  </g>;
}

/* Three-node row used by the §2 and §3 drawings: A, B and C at fixed places. */
const G = { y: 44, w: 80, h: 34, x: { A: 10, B: 140, C: 270, X: 100 } };
const dot = name => [G.x[name] + 60, G.y + 17];
const letter = (name, y = G.y + G.h + 18, x = G.x[name] + 20, extra = '') => <text x={x} y={y} textAnchor="middle" className={`t15 is-bold is-${NODE_HUE[name]}${extra}`}>{name}</text>;

/** §2: the list itself. head → A [4|●] → B [7|●] → C [9|⊥], placed anywhere; x is a second name for B. */
export function NodeAnatomyFigure() {
  const id = useId();
  return <figure className="ll-figure">
    <svg className="ll-svg" viewBox="0 0 360 218" role="img" aria-label="A singly linked list. The name head points to node A, which holds value 4 and a next reference to node B. B holds 7 and points to C. C holds 9 and its next field is None, drawn as an upside-down T. The three nodes sit at different heights. A second name, x, also points to node B.">
      <Markers id={id} />
      <Tag cx={33} y={46} text="head" />
      <Ref id={id} d="M61 57 H78" kind="amber" />
      <text x="100" y="32" textAnchor="middle" className="t13 is-dim">value</text>
      <text x="140" y="32" textAnchor="middle" className="t13 is-dim">next</text>
      <NodeBox x={80} y={40} value={4} hue="blue" />
      <NodeBox x={170} y={118} value={7} hue="rose" />
      <NodeBox x={268} y={50} value={9} next="none" hue="violet" />
      <Ref id={id} d="M140 57 C168 57 146 135 168 135" />
      <Ref id={id} d="M230 135 C262 135 244 67 266 67" />
      <text x="100" y="92" textAnchor="middle" className="t15 is-bold is-blue">A</text>
      <text x="190" y="170" textAnchor="middle" className="t15 is-bold is-rose">B</text>
      <text x="288" y="102" textAnchor="middle" className="t15 is-bold is-violet">C</text>
      <text x="328" y="102" textAnchor="middle" className="t13 is-dim">None</text>
      <Tag cx={230} y={190} text="x" />
      <Ref id={id} d="M230 190 V155" kind="amber" />
    </svg>
    <figcaption>Each node has two fields: its <strong>value</strong> and its <strong>next</strong> reference, the arrow that leaves the dot. <strong>head</strong> is a name for the first node, not a node. C's next field holds None, drawn ⊥, so the walk stops there. The boxes sit at different heights on purpose: nodes need not be adjacent in memory, and only the arrows give the order A, B, C. The name x is a second reference to B; changing B through x is visible through A.next as well.</figcaption>
  </figure>;
}

function Panel({ title, children }) {
  return <div><p className="ll-panel-title">{title}</p>{children}</div>;
}

/** The A → B → C row with letters under the value cells. */
function Row({ id, hues = NODE_HUE, lost = [], skip = [], arrows = true, nextOf = {} }) {
  return <>
    {['A', 'B', 'C'].filter(n => !skip.includes(n)).map(name => <g key={name}>
      <NodeBox x={G.x[name]} y={G.y} value={{ A: 4, B: 7, C: 9 }[name]} hue={hues[name]} lost={lost.includes(name)} next={nextOf[name] ?? (name === 'C' ? 'none' : 'dot')} />
      {letter(name, undefined, undefined, lost.includes(name) ? ' is-faint' : '')}
    </g>)}
    {arrows && <>
      {!skip.includes('AB') && <Ref id={id} d={`M${dot('A')[0]} ${dot('A')[1]} H${G.x.B - 1}`} kind={lost.includes('A') ? 'faint' : ''} />}
      <Ref id={id} d={`M${dot('B')[0]} ${dot('B')[1]} H${G.x.C - 1}`} kind={lost.includes('B') ? 'faint' : ''} />
    </>}
  </>;
}

/** §2: insert X after A, as before/after pointer pictures, plus the order that loses B. */
export function InsertAfterFigure() {
  const id = useId();
  const X = { x: G.x.X, y: 116 };
  const xLetter = <text x={X.x - 10} y={X.y + 23} textAnchor="end" className="t15 is-bold is-cream">X</text>;
  const aToX = `M${dot('A')[0]} ${dot('A')[1]} C70 100 112 92 118 ${X.y - 1}`;
  const xToB = `M160 ${X.y + 17} C182 ${X.y + 17} 182 108 182 ${G.y + G.h + 1}`;
  return <figure className="ll-figure">
    <div className="ll-panels">
      <Panel title="Before: X is a new node; A → B → C">
        <svg className="ll-svg" viewBox="0 30 360 124" role="img" aria-label="Before: A points to B and B points to C. A new node X with value 5 has next None.">
          <Markers id={id} /><Row id={id} />
          <NodeBox x={X.x} y={X.y} value={5} next="none" hue="cream" />{xLetter}
        </svg>
      </Panel>
      <Panel title="Step 1 · X.next = A.next">
        <svg className="ll-svg" viewBox="0 30 360 124" role="img" aria-label="Step 1: X's next reference is set to A's successor, B. A still points to B as well.">
          <Markers id={id} /><Row id={id} />
          <NodeBox x={X.x} y={X.y} value={5} hue="cream" />{xLetter}
          <Ref id={id} d={xToB} kind="new" />
        </svg>
      </Panel>
      <Panel title="Step 2 · A.next = X">
        <svg className="ll-svg" viewBox="0 30 360 124" role="img" aria-label="Step 2: A's next reference is redrawn from B to X; the old arrow from A to B is struck through. The order is now A, X, B, C.">
          <Markers id={id} /><Row id={id} skip={['AB']} />
          <Ref id={id} d={`M${dot('A')[0]} ${dot('A')[1]} H${G.x.B - 1}`} kind="old" /><Strike cx={105} cy={dot('A')[1]} />
          <NodeBox x={X.x} y={X.y} value={5} hue="cream" />{xLetter}
          <Ref id={id} d={xToB} /><Ref id={id} d={aToX} kind="new" />
        </svg>
      </Panel>
      <Panel title="Wrong order · A.next = X first">
        <svg className="ll-svg" viewBox="0 30 360 124" role="img" aria-label="Wrong order: A's next is set to X before X.next was saved. X's next is still None, so B and C can no longer be reached from A; they are drawn dimmed.">
          <Markers id={id} /><Row id={id} skip={['AB']} lost={['B', 'C']} />
          <NodeBox x={X.x} y={X.y} value={5} next="none" hue="cream" />{xLetter}
          <Ref id={id} d={aToX} kind="new" />
          <text x="270" y={X.y + 23} textAnchor="middle" className="t14 is-rose">B and C lost</text>
        </svg>
      </Panel>
    </div>
    <figcaption>Two assignments insert X. Step 1 copies A's reference into X, so B is still reachable twice; step 2 then moves A's arrow to X, giving A, X, B, C. Nothing moves in memory and B and C are untouched. Done in the other order, A's only route to B is overwritten before anything has saved it, and the rest of the list is lost.</figcaption>
  </figure>;
}

/** §2: remove after A (A.next = A.next.next) and remove the first node (head moves). */
export function RemoveAfterFigure() {
  const id = useId();
  const bypass = `M${dot('A')[0]} ${dot('A')[1]} V92 Q70 104 82 104 H298 Q310 104 310 92 V${G.y + G.h + 1}`;
  return <figure className="ll-figure">
    <div className="ll-panels">
      <Panel title="Before: head → A → B → C, and x → B">
        <svg className="ll-svg" viewBox="0 0 360 132" role="img" aria-label="Before: head points to A, A to B, B to C. A second name x also points to B.">
          <Markers id={id} /><Row id={id} />
          <Tag cx={50} y={4} text="head" toY={G.y - 1} /><Tag cx={180} y={4} text="x" toY={G.y - 1} />
        </svg>
      </Panel>
      <Panel title="Remove after A · A.next = A.next.next">
        <svg className="ll-svg" viewBox="0 0 360 132" role="img" aria-label="Remove after A: A's next reference now bypasses B and points to C. The old arrow from A to B is struck through. B is dimmed: it is no longer in the list, but x still reaches it, and B's own next still points to C.">
          <Markers id={id} /><Row id={id} skip={['AB']} lost={['B']} />
          <Ref id={id} d={`M${dot('A')[0]} ${dot('A')[1]} H${G.x.B - 1}`} kind="old" /><Strike cx={105} cy={dot('A')[1]} />
          <Ref id={id} d={bypass} kind="new" />
          <Tag cx={50} y={4} text="head" toY={G.y - 1} /><Tag cx={180} y={4} text="x" toY={G.y - 1} />
          <text x="190" y="126" textAnchor="middle" className="t14 is-dim">B unlinked; x still reaches it</text>
        </svg>
      </Panel>
      <Panel title="Remove the first node · head = head.next">
        <svg className="ll-svg" viewBox="0 0 360 132" role="img" aria-label="Remove the first node: the head name moves from A to B. A is dimmed; it still points to B but is no longer reachable from head.">
          <Markers id={id} /><Row id={id} lost={['A']} />
          <Tag cx={180} y={4} text="head" toY={G.y - 1} />
          <text x="50" y="126" textAnchor="middle" className="t14 is-dim">A unlinked</text>
        </svg>
      </Panel>
    </div>
    <figcaption>Removing after A rewrites one field: A's arrow skips B and lands on C. B itself is unchanged, its next still points to C, and the name x still reaches it; it has only left the list. Removing the first node changes no node at all. Only the name head moves on.</figcaption>
  </figure>;
}

/** §3: one loop iteration of in-place reversal. */
export function ReversalStepFigure() {
  const id = useId();
  const back = `M${dot('B')[0]} ${dot('B')[1]} V98 Q200 110 188 110 H82 Q70 110 70 98 V${G.y + G.h + 1}`;
  return <figure className="ll-figure">
    <div className="ll-panels">
      <Panel title="At the loop boundary: prefix A, suffix B → C">
        <svg className="ll-svg" viewBox="0 0 360 120" role="img" aria-label="At the loop boundary: previous names A, whose next is already None, the reversed prefix. current names B, which still points to C, the untouched suffix.">
          <Markers id={id} /><Row id={id} skip={['AB']} nextOf={{ A: 'none' }} />
          <Tag cx={50} y={4} text="previous" toY={G.y - 1} /><Tag cx={180} y={4} text="current" toY={G.y - 1} />
        </svg>
      </Panel>
      <Panel title="1 · following = current.next, then 2 · current.next = previous">
        <svg className="ll-svg" viewBox="0 0 360 120" role="img" aria-label="Steps 1 and 2: following saves C. Then B's next is redrawn from C back to A; the old arrow from B to C is struck through. C is still reachable through following.">
          <Markers id={id} /><Row id={id} skip={['AB']} nextOf={{ A: 'none' }} arrows={false} />
          <Ref id={id} d={`M${dot('B')[0]} ${dot('B')[1]} H${G.x.C - 1}`} kind="old" /><Strike cx={235} cy={dot('B')[1]} />
          <Ref id={id} d={back} kind="new" />
          <Tag cx={50} y={4} text="previous" toY={G.y - 1} /><Tag cx={180} y={4} text="current" toY={G.y - 1} /><Tag cx={310} y={4} text="following" hue="blue" toY={G.y - 1} />
        </svg>
      </Panel>
      <Panel title="3 · previous = current, current = following">
        <svg className="ll-svg" viewBox="0 0 360 120" role="img" aria-label="Step 3: previous moves to B, whose prefix is B then A. current moves to C, the remaining suffix.">
          <Markers id={id} /><Row id={id} skip={['AB']} nextOf={{ A: 'none' }} arrows={false} />
          <Ref id={id} d={back} />
          <Tag cx={180} y={4} text="previous" toY={G.y - 1} /><Tag cx={310} y={4} text="current" toY={G.y - 1} />
        </svg>
      </Panel>
    </div>
  </figure>;
}

/** §6: an LRU cache of capacity 2 as a key map plus a doubly linked recency list (requests a, b, a, c). */
const KEY_HUE = { a: 'blue', b: 'rose', c: 'violet' };
function LruState({ id, map, list, gone = null, title, label }) {
  const nodeX = i => 116 + i * 86, nodeY = 124, w = 60, h = 34;
  const keyY = i => 24 + i * 34;
  const all = gone ? [gone, ...list] : list;
  return <Panel title={title}>
    <svg className="ll-svg" viewBox="0 0 360 182" role="img" aria-label={label}>
      <Markers id={id} />
      <text x="33" y="16" textAnchor="middle" className="t13 is-dim">map</text>
      <text x={nodeX(0) + 30} y="16" textAnchor="start" className="t13 is-dim">recency list</text>
      {map.map((key, i) => <g key={key}>
        <rect x="10" y={keyY(i)} width="46" height="28" rx="2" className={`ll-node hue-${KEY_HUE[key]}`} />
        <text x="33" y={keyY(i) + 19} textAnchor="middle" className={`t15 is-bold is-${KEY_HUE[key]}`}>{key}</text>
        {key === gone && <Strike cx={33} cy={keyY(i) + 14} size={9} />}
      </g>)}
      {all.map((key, i) => <g key={key} className={key === gone ? 'is-lost' : undefined}>
        <rect x={nodeX(i)} y={nodeY} width={w} height={h} rx="3" className={`ll-node hue-${KEY_HUE[key]}`} />
        <text x={nodeX(i) + w / 2} y={nodeY + 22} textAnchor="middle" className={`t15 is-bold is-${KEY_HUE[key]}`}>{key}</text>
      </g>)}
      {gone && <Strike cx={nodeX(0) + w / 2} cy={nodeY + h / 2} size={10} />}
      {list.slice(0, -1).map((key, i) => {
        const a = nodeX(all.indexOf(key)) + w, b = nodeX(all.indexOf(key) + 1);
        return <g key={key}><Ref id={id} d={`M${a + 1} ${nodeY + 11} H${b - 1}`} /><Ref id={id} d={`M${b - 1} ${nodeY + 24} H${a + 1}`} /></g>;
      })}
      {map.filter(key => key !== gone).map(key => {
        const i = map.indexOf(key), target = nodeX(all.indexOf(key)) + w / 2;
        return <Ref key={key} id={id} d={`M56 ${keyY(i) + 14} C${target - 20} ${keyY(i) + 14} ${target} ${nodeY - 30} ${target} ${nodeY - 1}`} />;
      })}
      <text x={nodeX(all.indexOf(list[0])) + w / 2} y="176" textAnchor="middle" className="t13 is-dim">oldest</text>
      <text x={nodeX(all.length - 1) + w / 2} y="176" textAnchor="middle" className="t13 is-dim">{list.length > 1 ? 'newest' : ''}</text>
    </svg>
  </Panel>;
}
export function LruFigure() {
  const id = useId();
  return <figure className="ll-figure">
    <div className="ll-panels">
      <LruState id={id} title="After a, b" map={['a', 'b']} list={['a', 'b']} label="After requests a and b: the map holds keys a and b, each pointing to its node in the recency list. The list runs from a, the oldest, to b, the newest, with links in both directions." />
      <LruState id={id} title="Hit on a: unlink a, relink it at the newest end" map={['a', 'b']} list={['b', 'a']} label="After the second request for a: the map still finds a in one step. a's node was unlinked and relinked at the newest end, so the list now runs from b, oldest, to a, newest." />
      <LruState id={id} title="Miss on c: evict the oldest, b, from both views" map={['a', 'b', 'c']} list={['a', 'c']} gone="b" label="Request c misses with the cache full. b, the oldest, is struck out of the list and out of the map. c is added to the map and at the newest end, so the list runs from a to c." />
    </div>
    <figcaption>The map answers “where is key a?” in one step; the list keeps recency order. On a hit, the map leads straight to a's node, and the links in both directions let it be unlinked without searching for its predecessor. On a miss with a full cache, the node at the oldest end is removed from the list <em>and</em> its key from the map: two strikes for one eviction.</figcaption>
  </figure>;
}

/** §8 solution: the width-3 window over [2, 4, 8, 10] before and after 10 arrives. */
export function WindowFigure() {
  const values = [2, 4, 8, 10];
  const cx = i => 40 + i * 70;
  const row = (y, start, total, label, leaving, entering) => <g>
    <text x="8" y={y - 10} className="t14 is-dim">{label}</text>
    {values.map((v, i) => {
      const inside = i >= start && i < start + 3 && i < (entering === null ? 3 : 4);
      return <g key={i}>
        <rect x={cx(i) - 28} y={y} width="56" height="36" rx="2" className={inside ? 'll-cell' : 'll-cell is-done'} />
        <text x={cx(i)} y={y + 24} textAnchor="middle" className={`t17 is-bold${inside ? '' : ' is-faint'}${i === entering ? ' is-amber' : ''}${i === leaving ? ' is-rose' : ''}`}>{v}</text>
      </g>;
    })}
    <rect x={cx(start) - 34} y={y - 4} width={3 * 70 - 2} height="44" rx="4" className="ll-column" />
    <text x="352" y={y + 24} textAnchor="end" className="t15 is-bold is-amber">total {total}</text>
  </g>;
  return <figure className="ll-figure">
    <svg className="ll-svg" viewBox="0 0 360 160" role="img" aria-label="Upper row: the window of width 3 covers 2, 4 and 8, total 14, and 10 has not arrived. Lower row: 10 arrives; 2 leaves at the left, 10 enters at the right, and the window 4, 8, 10 has total 22.">
      {row(28, 0, '14', 'before 10 arrives', null, null)}
      {row(112, 1, '22', '10 arrives, 2 leaves', 0, 3)}
    </svg>
    <figcaption>The deque holds exactly the outlined readings. When 10 arrives at width 3, the oldest reading 2 leaves at the left and 10 enters at the right, so the total changes once each way: 14 − 2 + 10 = 22, and the mean is 22/3.</figcaption>
  </figure>;
}

/* Ring buffer: slots on a ring, dotted order arrows, head and next tags outside the slots. */
const RING = {
  4: { view: [380, 372], slots: [[190, 92], [282, 186], [190, 280], [98, 186]], out: [[0, -1], [1, 0], [0, 1], [-1, 0]] },
  3: { view: [380, 330], slots: [[190, 92], [282, 236], [98, 236]], out: [[0, -1], [0, 1], [0, 1]] },
};
export function RingFigure({ state, capacity }) {
  const id = useId();
  const { view, slots, out } = RING[capacity];
  const W = 76, H = 56;
  return <svg className="ll-svg" viewBox={`0 0 ${view[0]} ${view[1]}`} role="img" aria-label={`Circular storage, capacity ${capacity}, head ${state.head}, size ${state.size}. ${state.cells.map((v, i) => `Slot ${i}: ${v ?? 'empty'}`).join('; ')}. Slot indices increase around the ring and wrap from ${capacity - 1} to 0.`}>
    <Markers id={id} />
    {slots.map(([x, y], i) => {
      const [nx, ny] = slots[(i + 1) % capacity], dx = nx - x, dy = ny - y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const edge = Math.min(W / 2 / Math.max(1e-9, Math.abs(ux)), H / 2 / Math.max(1e-9, Math.abs(uy))) + 6;
      return <Ref key={i} id={id} kind="order" d={`M${x + ux * edge} ${y + uy * edge} L${nx - ux * (edge + 2)} ${ny - uy * (edge + 2)}`} />;
    })}
    {slots.map(([x, y], i) => {
      const tags = [i === state.head ? 'head' : null, i === state.tail ? 'next' : null].filter(Boolean);
      const [ox, oy] = out[i];
      return <g key={i}>
        <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx="4" className={`ll-cell${i === state.changed ? ' is-active' : ''}${state.cells[i] === null ? ' is-empty' : ''}`} />
        <text x={x} y={y - 9} textAnchor="middle" className="t14 is-dim">slot {i}</text>
        <text x={x} y={y + 17} textAnchor="middle" className="t18 is-bold">{state.cells[i] ?? '—'}</text>
        {tags.map((text, k) => {
          const hue = text === 'head' ? 'amber' : 'blue';
          if (oy !== 0) {
            const cx = x + (tags.length === 2 ? (k ? 28 : -28) : 0), ty = oy < 0 ? y - H / 2 - 40 : y + H / 2 + 18;
            return <Tag key={text} cx={cx} y={ty} text={text} hue={hue} toY={oy < 0 ? y - H / 2 - 1 : null} />;
          }
          const w = tagWidth(text), cx = ox > 0 ? x + W / 2 + 10 + w / 2 : x - W / 2 - 10 - w / 2, ty = y - 11 + (tags.length === 2 ? (k ? 15 : -15) : 0);
          return <Tag key={text} cx={cx} y={ty} text={text} hue={hue} />;
        })}
        {tags.length > 0 && oy > 0 && <path d={`M${x} ${y + H / 2 + 1} V${y + H / 2 + 17}`} className="ll-ref is-faint" />}
      </g>;
    })}
    <text x="190" y={capacity === 4 ? 182 : 200} textAnchor="middle" className="t16 is-bold">{state.size} / {capacity}</text>
    <text x="190" y={capacity === 4 ? 202 : 220} textAnchor="middle" className="t14 is-dim">{state.size === capacity ? 'full' : state.size === 0 ? 'empty' : 'occupied'}</text>
  </svg>;
}

/* Traversal chains n0, n1, ...: rows of five, a wrap connector between rows, the tail's back
   reference routed down the right margin and into the target from below. */
const PER_ROW = 5, PITCH = 68, BW = 52, BH = 30, ROW_H = 126;
const cX = i => 14 + (i % PER_ROW) * PITCH;
const rowTop = i => Math.floor(i / PER_ROW) * ROW_H;
const boxY = i => rowTop(i) + 50;
export function ChainFigure({ next, tags = {}, label, value = () => 7 }) {
  const id = useId();
  const n = next.length;
  const rows = Math.ceil(n / PER_ROW);
  const height = rows * ROW_H - 8;
  const paths = [];
  next.forEach((target, i) => {
    if (target === null) return;
    const sx = cX(i) + 39, sy = boxY(i) + BH / 2;
    if (target === i + 1 && i % PER_ROW < PER_ROW - 1) paths.push(<Ref key={i} id={id} d={`M${sx} ${sy} H${cX(target) - 1}`} />);
    else if (target === i + 1) {
      const cy = rowTop(i) + 116, ty = boxY(target) + BH / 2;
      paths.push(<Ref key={i} id={id} d={`M${sx} ${sy} H${cX(i) + 56} Q${cX(i) + 62} ${sy} ${cX(i) + 62} ${sy + 6} V${cy - 6} Q${cX(i) + 62} ${cy} ${cX(i) + 56} ${cy} H12 Q6 ${cy} 6 ${cy + 6} V${ty - 6} Q6 ${ty} 12 ${ty} H${cX(target) - 1}`} />);
    } else {
      const by = rowTop(target) + 106, tx = cX(target) + 39;
      paths.push(<Ref key={i} id={id} kind="amber" d={`M${sx} ${sy} H350 Q356 ${sy} 356 ${sy + 6} V${by - 6} Q356 ${by} 350 ${by} H${tx + 6} Q${tx} ${by} ${tx} ${by - 6} V${boxY(target) + BH + 1}`} />);
    }
  });
  return <svg className="ll-svg" viewBox={`0 0 362 ${height}`} role="img" aria-label={label}>
    <Markers id={id} />
    {paths}
    {next.map((target, i) => {
      const t = tags[i] ?? [];
      return <g key={i}>
        <NodeBox x={cX(i)} y={boxY(i)} w={BW} h={BH} value={value(i)} next={target === null ? 'none' : 'dot'} valueSize="t15" active={t.length > 0} />
        <text x={cX(i) + 13} y={boxY(i) + BH + 17} textAnchor="middle" className="t14">n{i}</text>
        {t.map(([text, hue, slot]) => <Tag key={text} cx={cX(i) + 26} y={rowTop(i) + 2 + slot * 24} h={20} text={text} hue={hue} toY={t.some(other => other[2] > slot) ? null : boxY(i) - 1} />)}
      </g>;
    })}
  </svg>;
}

/** A stack as a vertical column, open at the top. entries: [{ key, text, hue }] bottom to top. */
export function StackColumn({ entries, depth, label, cellH = 30, width = 112, title = 'stack' }) {
  const top = 30, bottom = top + depth * cellH;
  const x0 = 12;
  return <svg className="ll-svg is-narrow" viewBox={`0 0 ${width + 70} ${bottom + 30}`} role="img" aria-label={label}>
    <path d={`M${x0} ${top - 6} V${bottom} H${x0 + width} V${top - 6}`} className="ll-column" />
    {entries.map((entry, k) => {
      const y = bottom - (k + 1) * cellH;
      return <g key={entry.key}>
        <rect x={x0 + 4} y={y + 3} width={width - 8} height={cellH - 6} rx="2" className={`ll-node${entry.hue ? ` hue-${entry.hue}` : ''}`} />
        <text x={x0 + width / 2} y={y + cellH / 2 + 5} textAnchor="middle" className={`t14 is-bold${entry.hue ? ` is-${entry.hue}` : ''}`}>{entry.text}</text>
      </g>;
    })}
    {entries.length > 0 && <Tag cx={x0 + width + 34} y={bottom - entries.length * cellH + cellH / 2 - 11} text="top" />}
    {!entries.length && <text x={x0 + width / 2} y={bottom - 10} textAnchor="middle" className="t14 is-dim">empty</text>}
    <text x={x0 + width / 2} y={bottom + 22} textAnchor="middle" className="t13 is-dim">{title}</text>
  </svg>;
}
