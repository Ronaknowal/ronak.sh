import { useId, useLayoutEffect, useRef, useState } from 'react';

/* Drawing vocabulary for this lesson (Algorithms section conventions):
   page = a charcoal box of key cells with a sand outline; a child pointer = an arrow leaving a dot on the
   page edge at the gap between two keys (k keys give k+1 dots); every leaf sits on one common leaf row;
   a B+ next‑leaf link = an arrow from one leaf to the next, ending in ⊥ after the last leaf.
   Amber outline and tint = the page or key changed in this step; a dashed amber arrow = a key that moves.
   Blue outline and blue pointers = the search path. Light neutral fill = records returned.
   Dashed and dimmed = a removed page; dashed outline = a page not yet durable. No green.
   Geometry is laid out in CSS pixels from the measured column width and the reader's text size. When the
   top-down tree does not fit at a 12 px label, the same tree is drawn turned sideways: depth runs left to
   right and the leaves form one common column, so no label ever drops below 12 px and nothing scrolls. */

export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const textWidth = (text, size, mono = false) => String(text).length * size * (mono ? 0.62 : 0.58);
/* Keep a short key list such as [5, 10, 20] on one line; long lists may still wrap. */
export const keepLists = text => String(text).replace(/\[[^\]]{0,14}\]/g, list => list.replace(/ /g, '\u00a0'));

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

export function Markers({ uid }) {
  return <defs>{['plain', 'path', 'active', 'dim'].map(kind => <marker key={kind} id={`${uid}-${kind}`} markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 Z" className={`xm-head is-${kind}`} /></marker>)}</defs>;
}

/* A curved arrow for a moving key or a drawn reference. */
export function Arrow({ uid, from, to, bend = 0, kind = 'active', dashed = true, className = '' }) {
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
  const cx = mx - dy / length * bend, cy = my + dx / length * bend;
  return <path className={`xm-arrow is-${kind}${dashed ? ' is-dashed' : ''} ${className}`} d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} markerEnd={`url(#${uid}-${kind})`} />;
}

function walk(root) {
  const list = [], leaves = [];
  (function visit(node, depth) {
    list.push({ node, depth });
    if (!node.children.length) leaves.push(node);
    node.children.forEach(child => visit(child, depth + 1));
  })(root, 0);
  return { list, leaves, depth: Math.max(...list.map(item => item.depth)) };
}

/* Lay out a page tree. Returns null if it cannot fit in this mode at this font. */
function layoutTree(root, width, font, small, mode, { plus, under, levelTag }) {
  const { list, leaves, depth } = walk(root);
  const digits = Math.max(1, ...list.flatMap(({ node }) => node.keys.map(key => String(key).length)));
  const down = mode === 'down';
  const cw = Math.ceil(digits * font * 0.62 + font * 0.8), ch = Math.round(font * 1.8), pad = Math.max(4, Math.round(font * 0.32));
  const cellAlong = down ? cw : ch, thick = down ? ch : cw;
  const gap = plus ? Math.round(font * 1.9) : Math.round(font * 0.9);
  const conn = Math.round(font * (down ? 2.7 : 2.4));
  const stub = plus ? Math.round(font * 1.7) : 0;
  const ownAlong = node => Math.max(1, node.keys.length) * cellAlong + 2 * pad;
  const underText = node => (under && under(node)) || '';
  const sub = new Map();
  const measure = node => {
    let value;
    if (!node.children.length) {
      const note = underText(node);
      value = Math.max(ownAlong(node), down && note ? textWidth(note, small) + 6 : 0);
    } else value = Math.max(ownAlong(node), node.children.reduce((sum, child) => sum + measure(child), 0) + (node.children.length - 1) * gap);
    sub.set(node, value);
    return value;
  };
  const along = measure(root) + stub;
  const notes = leaves.map(underText).filter(Boolean);
  const header = !down && levelTag ? Math.round(small * 1.9) : 0;
  const levelLabel = levelTag ? (depth ? `leaf level · depth ${depth}` : 'root is a leaf') : '';
  let used;
  if (down) used = along;
  else {
    const noteRoom = notes.length ? Math.max(...notes.map(note => textWidth(note, small))) + 8 : 0;
    used = (depth + 1) * cw + depth * conn + noteRoom;
    if (levelTag) used = Math.max(used, depth * (cw + conn) + textWidth(depth ? 'leaves · depth ' + depth : levelLabel, small));
  }
  if (used > width) return null;
  const start = new Map();
  const place = (node, offset) => {
    const span = sub.get(node), own = ownAlong(node);
    if (!node.children.length) { start.set(node, offset + (span - own) / 2); return; }
    const childSpan = node.children.reduce((sum, child) => sum + sub.get(child), 0) + (node.children.length - 1) * gap;
    let cursor = offset + (span - childSpan) / 2;
    node.children.forEach(child => { place(child, cursor); cursor += sub.get(child) + gap; });
    const first = node.children[0], last = node.children.at(-1);
    const middle = (start.get(first) + ownAlong(first) / 2 + start.get(last) + ownAlong(last) / 2) / 2;
    start.set(node, clamp(middle - own / 2, offset, offset + span - own));
  };
  const origin = down ? Math.max(0, (width - along) / 2) : header + 2;
  place(root, origin);
  const levelStart = down ? 2 : Math.max(0, Math.floor((width - used) / 2));
  const pages = new Map();
  for (const { node, depth: d } of list) {
    const a = start.get(node), l = levelStart + d * (thick + conn), own = ownAlong(node);
    const box = down ? { x: a, y: l, w: own, h: ch } : { x: l, y: a, w: cw, h: own };
    const count = Math.max(1, node.keys.length);
    box.cells = Array.from({ length: count }, (_, index) => down
      ? { x: box.x + pad + index * cw, y: box.y, w: cw, h: ch, key: node.keys[index] }
      : { x: box.x, y: box.y + pad + index * ch, w: cw, h: ch, key: node.keys[index] });
    box.slots = node.children.length ? Array.from({ length: node.keys.length + 1 }, (_, index) => down
      ? { x: box.x + pad + index * cw, y: box.y + box.h }
      : { x: box.x + box.w, y: box.y + pad + index * ch }) : [];
    box.node = node;
    box.depth = d;
    pages.set(node.id, box);
  }
  const leafEnd = levelStart + depth * (thick + conn) + thick;
  let height;
  if (down) height = leafEnd + (notes.length ? Math.round(small * 1.6) : 0) + (levelTag ? Math.round(small * 1.8) : 0) + 4;
  else height = Math.max(...[...pages.values()].map(box => box.y + box.h)) + stub + 6;
  return { mode, font, small, cw, ch, pad, conn, gap, pages, leaves, depth, height, levelStart, leafEnd, levelLabel, header };
}

export function treeGeometry(root, width, base, options = {}) {
  const small = clamp(base * 0.8, 12, 16);
  const top = clamp(base * 0.95, 13, 20);
  if (!options.forceSide) for (let font = top; font >= 12; font -= 0.5) { const g = layoutTree(root, width, font, small, 'down', options); if (g) return g; }
  for (let font = Math.min(top, 16); font >= 12; font -= 0.5) { const g = layoutTree(root, width, font, Math.min(small, 14), 'side', options); if (g) return g; }
  return layoutTree(root, 1e6, 12, 12, 'side', options);
}

export function describeTree(root) {
  const { list } = walk(root);
  const levels = [];
  for (const { node, depth } of list) (levels[depth] ||= []).push(node.keys.length ? `[${node.keys.join(', ')}]` : 'an empty page');
  return levels.map((pages, depth) => `depth ${depth}: ${pages.join(', ')}`).join('; ');
}

/* The page tree itself. pageClass/cellClass/edgeClass/linkClass return state class names; under(node)
   returns a short note drawn below (or beside, when sideways) a leaf; overlay(g, uid) adds marks. */
export function PageTree({ root, label, plus = false, pageClass, cellClass, edgeClass, linkClass, under, overlay, levelTag = true, forceSide = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const [ref, { width, base }] = useMeasure();
  const g = treeGeometry(root, width || 640, base, { plus, under, levelTag, forceSide });
  const boxes = [...g.pages.values()];
  const down = g.mode === 'down';
  const edges = boxes.flatMap(box => box.node.children.map((child, index) => ({ box, child: g.pages.get(child.id), index })));
  const leafBoxes = g.leaves.map(leaf => g.pages.get(leaf.id));
  const svgWidth = width || 640;
  return <div className={`xm-diagram ${className}`} ref={ref}>
    <svg width="100%" height={g.height} viewBox={`0 0 ${svgWidth} ${g.height}`} role="img" aria-label={`${label}. ${down ? '' : 'Drawn sideways: depth increases to the right. '}${describeTree(root)}.`} style={{ '--xm-key': `${g.font}px`, '--xm-small': `${g.small}px` }}>
      <Markers uid={uid} />
      {!down && g.header > 0 && <>
        <text className="xm-small" x={g.levelStart} y={g.small * 1.1}>{g.depth ? 'root' : g.levelLabel}</text>
        {g.depth > 0 && <text className="xm-small" x={g.levelStart + g.depth * (g.cw + g.conn)} y={g.small * 1.1}>{`leaves · depth ${g.depth}`}</text>}
      </>}
      {edges.map(({ box, child, index }) => {
        const slot = box.slots[index];
        const kind = (edgeClass && edgeClass(box.node, index)) || '';
        const end = down ? [child.x + child.w / 2, child.y - 1] : [child.x - 1, child.y + child.h / 2];
        const marker = kind.includes('is-active') ? 'active' : kind.includes('is-path') ? 'path' : kind.includes('is-dim') ? 'dim' : 'plain';
        return <g key={`${box.node.id}-${index}`}>
          <line className={`xm-edge ${kind}`} x1={slot.x} y1={slot.y} x2={end[0]} y2={end[1]} markerEnd={`url(#${uid}-${marker})`} />
        </g>;
      })}
      {plus && leafBoxes.map((box, index) => {
        const next = leafBoxes[index + 1];
        const kind = (linkClass && linkClass(box.node)) || '';
        const marker = kind.includes('is-active') ? 'active' : 'plain';
        if (!next) {
          const [x, y] = down ? [box.x + box.w, box.y + box.h / 2] : [box.x + box.w / 2, box.y + box.h];
          const reach = Math.round(g.font * 1.2);
          return <g key={`link-${box.node.id}`} className="xm-link-end"><path className="xm-link" d={down ? `M${x} ${y} H${x + reach} M${x + reach} ${y - 6} V${y + 6}` : `M${x} ${y} V${y + reach} M${x - 6} ${y + reach} H${x + 6}`} /></g>;
        }
        const from = down ? [box.x + box.w, box.y + box.h / 2] : [box.x + box.w / 2, box.y + box.h];
        const to = down ? [next.x - 1, next.y + next.h / 2] : [next.x + next.w / 2, next.y - 1];
        return <line key={`link-${box.node.id}`} className={`xm-link ${kind}`} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} markerEnd={`url(#${uid}-${marker})`} />;
      })}
      {boxes.map(box => {
        const kind = (pageClass && pageClass(box.node)) || '';
        return <g key={box.node.id} className={`xm-page ${kind}`}>
          <rect className="xm-page-box" x={box.x} y={box.y} width={box.w} height={box.h} rx="2" />
          {box.cells.map((cell, index) => {
            const cellKind = cell.key === undefined ? 'is-empty' : (cellClass && cellClass(box.node, index, cell.key)) || '';
            return <g key={index} className={`xm-cell ${cellKind}`}>
              <rect className="xm-cell-box" x={cell.x} y={cell.y} width={cell.w} height={cell.h} />
              <text className="xm-key" x={cell.x + cell.w / 2} y={cell.y + cell.h / 2 + g.font * 0.36} textAnchor="middle">{cell.key === undefined ? '—' : cell.key}</text>
            </g>;
          })}
          {box.slots.map((slot, index) => <circle key={index} className="xm-slot" cx={slot.x} cy={slot.y} r={Math.max(2.5, g.font * 0.17)} />)}
        </g>;
      })}
      {under && leafBoxes.map(box => {
        const note = under(box.node);
        if (!note) return null;
        return down
          ? <text key={`under-${box.node.id}`} className="xm-small xm-note" x={box.x + box.w / 2} y={g.leafEnd + g.small * 1.25} textAnchor="middle">{note}</text>
          : <text key={`under-${box.node.id}`} className="xm-small xm-note" x={box.x + box.w + 8} y={box.y + box.h / 2 + g.small * 0.36}>{note}</text>;
      })}
      {down && levelTag && <text className="xm-small" x={svgWidth / 2} y={g.height - Math.round(g.small * 0.55)} textAnchor="middle">{g.levelLabel}</text>}
      {overlay && overlay(g, uid)}
    </svg>
  </div>;
}

/* ---------- Static figures ---------- */

const page = (id, keys, children = []) => ({ id, keys, children });

/* §2: the sparsest legal tree for t = 3 and height 2. */
export function HeightFigure() {
  const leaves = [[1, 2], [4, 5], [7, 8], [10, 11], [13, 14], [16, 17]].map((keys, index) => page(`l${index}`, keys));
  const root = page('r', [9], [page('a', [3, 6], leaves.slice(0, 3)), page('b', [12, 15], leaves.slice(3))]);
  return <figure className="xm-figure">
    <PageTree root={root} label="Sparsest B-tree with minimum degree 3 and height 2: a one-key root, two internal pages with two keys each, and six leaves with two keys each, 17 keys in all" pageClass={node => node.id === 'r' ? 'is-active' : ''} />
    <ul className="xm-levels">
      <li><strong>Depth 0:</strong> the root alone may hold a single key (amber), fewer than t − 1 = 2. That is the root exception.</li>
      <li><strong>Depth 1:</strong> the root's 2 children each hold t − 1 = 2 keys: 2(t − 1) = 4 keys.</li>
      <li><strong>Depth 2:</strong> each of those has t = 3 children, so 2t = 6 leaves of 2 keys: 2t(t − 1) = 12 keys.</li>
      <li><strong>Sum:</strong> 1 + 4 + 12 = 17 = 2·3<sup>2</sup> − 1 keys. No tree of height 2 with t = 3 holds fewer.</li>
    </ul>
  </figure>;
}

function Panels({ children, className = '' }) {
  return <div className={`xm-panels ${className}`}>{children}</div>;
}
function Panel({ heading, children }) {
  return <div className="xm-panel"><p className="xm-panel-label">{keepLists(heading)}</p>{children}</div>;
}

const cellCenterTop = (g, id, index) => { const cell = g.pages.get(id).cells[index]; return g.mode === 'down' ? [cell.x + cell.w / 2, cell.y - 2] : [cell.x - 2, cell.y + cell.h / 2]; };
const cellCenterBottom = (g, id, index) => { const cell = g.pages.get(id).cells[index]; return g.mode === 'down' ? [cell.x + cell.w / 2, cell.y + cell.h + 2] : [cell.x + cell.w + 2, cell.y + cell.h / 2]; };

/* §3: one top-down split of a full child, then the insertion that needed it. */
export function SplitFigure() {
  const before = page('p', [30], [page('c', [5, 10, 20]), page('s', [40])]);
  const after = page('p', [10, 30], [page('c', [5]), page('n', [20]), page('s', [40])]);
  const inserted = page('p', [10, 30], [page('c', [5, 6]), page('n', [20]), page('s', [40])]);
  const intervals = { c: '< 10', n: '10 to 30', s: '> 30' };
  return <figure className="xm-figure">
    <Panels>
      <Panel heading="1 · The child [5, 10, 20] holds 2t − 1 = 3 keys: it is full">
        <PageTree root={before} levelTag={false} label="Before the split: parent [30] points to the full child [5, 10, 20] and to [40]. The middle key 10 will move up into the parent, before 30"
          pageClass={node => node.id === 'c' ? 'is-active' : ''} cellClass={(node, index) => node.id === 'c' && index === 1 ? 'is-moved' : ''}
          overlay={(g, uid) => { const p = g.pages.get('p'); const to = g.mode === 'down' ? [p.x - 3, p.y + p.h / 2] : [p.x + p.w / 2, p.y - 3]; const [sx, sy] = cellCenterTop(g, 'c', 1); return <Arrow uid={uid} from={g.mode === 'down' ? [sx - g.cw * 0.22, sy] : [sx, sy - g.ch * 0.22]} to={to} bend={g.mode === 'down' ? -g.font * 1.6 : g.font * 1.6} />; }} />
      </Panel>
      <Panel heading="2 · After the split: 10 moves up and separates [5] from [20]">
        <PageTree root={after} levelTag={false} label="After the split: parent [10, 30] has three child pointers, to [5] for keys below 10, to [20] for keys between 10 and 30, and to [40] for keys above 30"
          pageClass={node => ['p', 'n', 'c'].includes(node.id) ? 'is-active' : ''} cellClass={(node, index) => node.id === 'p' && index === 0 ? 'is-moved' : ''} under={node => intervals[node.id]} />
      </Panel>
      <Panel heading="3 · Now 6 < 10 follows the first pointer: [5] becomes [5, 6]">
        <PageTree root={inserted} levelTag={false} label="Insertion of 6 after the split: from parent [10, 30], 6 is below 10, so it follows the first pointer to leaf [5, 6]"
          pageClass={node => node.id === 'p' ? 'is-path' : node.id === 'c' ? 'is-active' : ''} edgeClass={(node, index) => node.id === 'p' && index === 0 ? 'is-path' : ''} cellClass={(node, index) => node.id === 'c' && index === 1 ? 'is-moved' : ''} />
      </Panel>
    </Panels>
  </figure>;
}

/* §3: borrowing through the parent, the wrong direct move, and a merge with root promotion. */
export function BorrowFigure() {
  const before = page('p', [20], [page('a', [10]), page('b', [30, 40])]);
  const after = page('p', [30], [page('a', [10, 20]), page('b', [40])]);
  const wrong = page('p', [20], [page('a', [10, 30]), page('b', [40])]);
  return <figure className="xm-figure">
    <Panels>
      <Panel heading="1 · Delete 10: [10] is minimal, but its sibling [30, 40] can lend">
        <PageTree root={before} levelTag={false} label="Before borrowing: root [20] with children [10] and [30, 40]. Separator 20 moves down into the left child and 30 moves up into the root"
          pageClass={node => node.id === 'a' ? 'is-active' : ''} cellClass={(node, index) => (node.id === 'p' && index === 0) || (node.id === 'b' && index === 0) ? 'is-moved' : ''}
          overlay={(g, uid) => { const a = g.pages.get('a'); const down = g.mode === 'down'; return <>
            <Arrow uid={uid} from={cellCenterBottom(g, 'p', 0)} to={down ? [a.x + a.w + 3, a.y + a.h * 0.3] : [a.x + a.w * 0.7, a.y - 3]} bend={down ? g.font * 1.2 : -g.font * 1.2} />
            <Arrow uid={uid} from={cellCenterTop(g, 'b', 0)} to={(() => { const p = g.pages.get('p'); return down ? [p.x + p.w + 3, p.y + p.h / 2] : [p.x + p.w / 2, p.y + p.h + 3]; })()} bend={down ? g.font * 1.4 : -g.font * 1.4} />
          </>; }} />
      </Panel>
      <Panel heading="2 · Borrowed through the parent: 20 came down, 30 went up">
        <PageTree root={after} levelTag={false} label="After borrowing: root [30] with children [10, 20] and [40]. Every key left of 30 is smaller and every key right of it is larger. Deleting 10 now leaves [20]"
          pageClass={node => node.id !== 'b' ? 'is-active' : ''} cellClass={(node, index) => (node.id === 'p' && index === 0) || (node.id === 'a' && index === 1) ? 'is-moved' : ''} under={node => node.id === 'a' ? '< 30' : '> 30'} />
      </Panel>
      <Panel heading="✗ Wrong: moving 30 straight across into [10]">
        <PageTree root={wrong} levelTag={false} label="Wrong repair: 30 copied directly into the left child gives root [20] over [10, 30]; 30 is not below 20, so a search for 30 would go right and miss it"
          pageClass={node => node.id === 'a' ? 'is-invalid' : ''} cellClass={(node, index) => node.id === 'a' && index === 1 ? 'is-invalid' : ''} under={node => node.id === 'a' ? 'must be < 20' : '> 20'} />
      </Panel>
    </Panels>
  </figure>;
}

export function MergeFigure() {
  const before = page('p', [30], [page('a', [10]), page('b', [40])]);
  const merged = page('p', [], [page('a', [10, 30, 40])]);
  const final = page('a', [30, 40]);
  return <figure className="xm-figure">
    <Panels>
      <Panel heading="1 · Delete 10: [10] and its only sibling [40] are both minimal">
        <PageTree root={before} levelTag={false} label="Before merging: root [30] with minimal children [10] and [40]" pageClass={node => node.id !== 'p' ? 'is-active' : ''} cellClass={(node) => node.id === 'p' ? 'is-moved' : ''} />
      </Panel>
      <Panel heading="2 · Merge [10], separator 30 and [40]: the root loses a key and a pointer">
        <PageTree root={merged} levelTag={false} label="After merging: the root is empty, drawn dashed, with a single pointer to the merged page [10, 30, 40]. The page that held 40 is freed"
          pageClass={node => node.id === 'p' ? 'is-removed' : 'is-active'} cellClass={(node, index) => node.id === 'a' && index > 0 ? 'is-moved' : ''} />
      </Panel>
      <Panel heading="3 · Delete 10 in the leaf, then promote it: [30, 40] is the root">
        <PageTree root={final} levelTag={false} label="After deleting 10 and promoting the only child: a single leaf root [30, 40]; every leaf moved up one level" pageClass={() => 'is-active'} />
      </Panel>
    </Panels>
  </figure>;
}

/* §4: where record 20 lives in a textbook B-tree and in a B+ tree. */
export function BPlusContrastFigure() {
  const btree = page('p', [20], [page('a', [5, 10]), page('b', [25, 30])]);
  const bplus = page('p', [20], [page('a', [5, 10]), page('b', [20, 25, 30])]);
  return <figure className="xm-figure">
    <Panels>
      <Panel heading="Textbook B-tree: record 20 is stored in the parent">
        <PageTree root={btree} levelTag={false} label="Textbook B-tree: parent [20] holds record 20; children [5, 10] and [25, 30] do not repeat it" cellClass={(node) => node.id === 'p' ? 'is-out' : ''} />
      </Panel>
      <Panel heading="B+ tree: the guide copies 20; the record is in the right leaf">
        <PageTree root={bplus} plus levelTag={false} label="B+ tree: internal guide [20] is a copy; leaf [5, 10] links to leaf [20, 25, 30], which holds record 20. Equality at 20 follows the right pointer"
          cellClass={(node, index) => node.id === 'p' ? 'is-copy' : node.id === 'b' && index === 0 ? 'is-out' : ''} edgeClass={(node, index) => index === 1 ? 'is-path' : ''} />
      </Panel>
    </Panels>
    <figcaption>Both trees store the same five records (light fill marks where 20 is stored). In the B+ tree the dashed 20 is a routing copy, a search for 20 follows the right pointer (blue), and the arrow between the leaves is the next‑leaf link; the bar after the last leaf ends the chain.</figcaption>
  </figure>;
}

/* §5: the k-way merge frontier for k = 3 runs, B = 2, just after 5 was emitted. Wide columns place the
   buffers, heap and output side by side; narrow columns put the heap and output under the buffers. */
export function MergeFrontierFigure() {
  const uid = useId().replace(/:/g, '');
  const [ref, { width, base }] = useMeasure();
  const W = width || 640;
  const runs = [{ name: 'run 1', cells: [2, 6], used: 1 }, { name: 'run 2', cells: [7, 12], used: 0, fresh: true }, { name: 'run 3', cells: [3, 9], used: 1 }];
  const top = clamp(base * 0.95, 13, 20);
  const sizes = f => {
    const s = clamp(base * 0.8, 12, Math.min(16, f));
    const cw = Math.ceil(2 * f * 0.62 + f * 0.8), ch = Math.round(f * 1.8), pad = 4, r = Math.round(f * 0.95 + 3);
    const pageW = 2 * cw + 2 * pad;
    return { f, s, cw, ch, pad, r, pageW, labelW: textWidth('run 3', s) + 8, heapW: 4 * r + Math.round(f * 1.6), outW: Math.max(pageW, textWidth('written', s)), gapA: Math.round(f * 1.6), gapB: Math.round(f * 2.2) };
  };
  let geo = null;
  for (let f = top; f >= 12 && !geo; f -= 0.5) {
    const z = sizes(f);
    const total = z.labelW + z.pageW + z.gapA + z.heapW + z.gapB + Math.max(z.outW, textWidth('output', z.s));
    const headers = textWidth('run buffers', z.s) <= z.labelW + z.pageW + z.gapA - 8 && textWidth('min-heap', z.s) <= z.heapW + z.gapA - 8;
    if (total <= W && headers) geo = { ...z, mode: 'wide', total };
  }
  for (let f = top; !geo; f -= 0.5) {
    const z = sizes(f);
    const total = Math.max(z.labelW + z.pageW, textWidth('run buffers', z.s), z.heapW + z.gapB + Math.max(z.outW, textWidth('output', z.s)));
    if (total <= W || f <= 12) geo = { ...z, mode: 'stack', total };
  }
  const { f, s, cw, ch, pad, r, pageW, labelW, heapW, outW, gapA, gapB, mode } = geo;
  const x0 = Math.max(0, (W - geo.total) / 2);
  const head = Math.round(s * 1.9);
  const rowH = ch + Math.round(f * 0.9);
  const rows = runs.map((run, index) => ({ ...run, y: head + index * rowH }));
  const pageX = x0 + labelW;
  let hx, heapTop, outX, secondHeader;
  if (mode === 'wide') {
    hx = pageX + pageW + gapA + heapW / 2;
    heapTop = head;
    outX = hx + heapW / 2 + gapB;
    secondHeader = s * 1.1;
  } else {
    const bTop = rows.at(-1).y + ch + Math.round(s * 1.4);
    secondHeader = bTop + s * 1.1;
    heapTop = bTop + head;
    hx = x0 + heapW / 2;
    outX = x0 + heapW + gapB;
  }
  const outY = heapTop + 2;
  const rootY = heapTop + r + 2, childY = rootY + r * 2.9;
  const heap = [{ key: 6, run: 'r1', x: hx, y: rootY, min: true }, { key: 7, run: 'r2', x: hx - r * 1.6, y: childY }, { key: 9, run: 'r3', x: hx + r * 1.6, y: childY }];
  const writtenY = outY + ch + Math.round(s * 1.9);
  const height = Math.max(rows.at(-1).y + ch, childY + r + s * 1.5, writtenY + ch) + 8;
  return <figure className="xm-figure">
    <div className="xm-diagram" ref={ref}>
      <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} role="img" style={{ '--xm-key': `${f}px`, '--xm-small': `${s}px` }} aria-label="Merge frontier with three runs and page size 2, just after 5 was emitted. Run 1's buffer holds 6 (2 already consumed); run 2's buffer was empty and has just been refilled with its next page, 7 and 12; run 3's buffer holds 9 (3 consumed). The min-heap holds the three heads 6, 7 and 9, with 6 at the top. The output page 4, 5 was full and has been written; 6 moves into the new output buffer">
        <Markers uid={uid} />
        <text className="xm-small" x={x0} y={s * 1.1}>run buffers</text>
        <text className="xm-small" x={hx} y={secondHeader} textAnchor="middle">min-heap</text>
        <text className="xm-small" x={outX} y={secondHeader}>output</text>
        {rows.map(run => <g key={run.name}>
          <text className="xm-small" x={x0} y={run.y + ch / 2 + s * 0.36}>{run.name}</text>
          <rect className={`xm-page-box${run.fresh ? ' is-fresh' : ''}`} x={pageX} y={run.y} width={pageW} height={ch} rx="2" />
          {run.cells.map((key, index) => { const consumed = index < run.used, isHead = index === run.used; return <g key={index} className={`xm-cell${consumed ? ' is-consumed' : ''}${isHead ? (key === 6 ? ' is-head-min' : ' is-head') : ''}`}>
            <rect className="xm-cell-box" x={pageX + pad + index * cw} y={run.y} width={cw} height={ch} />
            <text className="xm-key" x={pageX + pad + index * cw + cw / 2} y={run.y + ch / 2 + f * 0.36} textAnchor="middle">{key}</text>
          </g>; })}
        </g>)}
        <line className="xm-edge" x1={heap[0].x - r * 0.5} y1={heap[0].y + r * 0.87} x2={heap[1].x + r * 0.5} y2={heap[1].y - r * 0.87} />
        <line className="xm-edge" x1={heap[0].x + r * 0.5} y1={heap[0].y + r * 0.87} x2={heap[2].x - r * 0.5} y2={heap[2].y - r * 0.87} />
        {heap.map(item => <g key={item.key} className={`xm-heap${item.min ? ' is-min' : ''}`}>
          <circle cx={item.x} cy={item.y} r={r} />
          <text className="xm-key" x={item.x} y={item.y + f * 0.36} textAnchor="middle">{item.key}</text>
          {item.min
            ? <text className="xm-small" x={item.x - r - 5} y={item.y + s * 0.36} textAnchor="end">{item.run}</text>
            : <text className="xm-small" x={item.x} y={item.y + r + s * 1.15} textAnchor="middle">{item.run}</text>}
        </g>)}
        <rect className="xm-page-box is-active" x={outX} y={outY} width={pageW} height={ch} rx="2" />
        {[0, 1].map(index => <g key={index} className={`xm-cell${index === 0 ? ' is-moved' : ' is-empty'}`}><rect className="xm-cell-box" x={outX + pad + index * cw} y={outY} width={cw} height={ch} /><text className="xm-key" x={outX + pad + index * cw + cw / 2} y={outY + ch / 2 + f * 0.36} textAnchor="middle">{index === 0 ? 6 : '—'}</text></g>)}
        <Arrow uid={uid} from={[heap[0].x + r + 2, heap[0].y]} to={[outX - 3, outY + ch / 2]} bend={-f * 0.3} />
        <text className="xm-small" x={outX} y={writtenY - Math.round(s * 0.45)}>written</text>
        <rect className="xm-page-box is-written" x={outX} y={writtenY} width={pageW} height={ch} rx="2" />
        {[4, 5].map((key, index) => <g key={key} className="xm-cell is-out"><rect className="xm-cell-box" x={outX + pad + index * cw} y={writtenY} width={cw} height={ch} /><text className="xm-key" x={outX + pad + index * cw + cw / 2} y={writtenY + ch / 2 + f * 0.36} textAnchor="middle">{key}</text></g>)}
      </svg>
    </div>
    <figcaption>Just after 5 was emitted. Dashed, dimmed cells (2 and 3) are consumed. Run 2's buffer ran out at 5, so its next page [7, 12] was read (dashed amber outline). The heap holds one head per run, tagged r1, r2 and r3. Its minimum, 6 (amber), moves into the fresh output buffer, because the full page [4, 5] has already been written.</figcaption>
  </figure>;
}
