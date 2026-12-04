/* Drawings for Greedy Algorithms & Exchange Arguments.
   Vocabulary (docs/teaching/algorithms-data-structures/visual-vocabulary.md):
   - A request is a bar on a time axis, charcoal with a sand outline, its letter inside. Letters carry
     request identity (A–F) across the selection lab, the exchange figure and the room lanes.
   - Kept (emitted) requests get a light neutral fill; rejected ones are dashed and dimmed; the request
     being examined has an amber outline and tint. A witness or boundary time is a dashed amber line.
   - Jobs in the deadline lab carry identity hues (A blue, B violet, C cream). Lateness is drawn as a
     bracket from deadline to completion: solid rose when late, dashed sand when early.
   - Capacity items are a different kind of object, so they get no identity hue: their fill is the
     charcoal-to-amber sequential scale of value per unit weight, written beside each item.
   - Huffman: a symbol leaf is a square holding its letter and frequency; a merged tree is a circle
     holding its subtree frequency. The two roots about to merge are outlined amber; edges written by
     the latest merge are dashed amber. Bits 0/1 sit on the edges of the finished tree.
   - Reach: the certified prefix is a sand band; the inspected index is an amber dot.
   No green or olive. SVG viewBoxes are at most 340 units wide and scale with the column; text sizes
   are explicit classes (12.5 px or more in viewBox units). */
import { assignRooms, huffmanTree, intervalPresets, parseIntervals, reachablePrefix } from '../../data/greedy-exchange-models.js';
import './greedy-exchange-labs.css';

const W = 340;
/** An SVG grows with the reader's text size until the column limits it. */
export const fit = width => ({ maxWidth: `${(width / 15).toFixed(2)}em` });
const textWidth = (text, size = 12.5) => String(text).length * size * 0.56;

function presetText(name) {
  return intervalPresets[name].map(row => row.join(' ')).join('; ');
}

/** Rows of requests on one shared time axis. Each row is { key, label, items:[{ id, start, finish, className, text }] }. */
export function TimeRows({ maxTime, rows, labelWidth = 30, marks = [], label, overlay = null, rowLabelClass = 'gx-t13' }) {
  const right = 12, top = 24, rowH = 34;
  const span = Math.max(1, maxTime);
  const scale = (W - labelWidth - right) / span;
  const x = time => labelWidth + time * scale;
  const step = [1, 2, 5, 10].find(candidate => candidate * scale >= 20) || 10;
  const rowsBottom = top + rows.length * rowH;
  const height = rowsBottom + (marks.length ? 24 : 6);
  const ticks = [];
  for (let time = 0; time <= span; time += step) ticks.push(time);
  const rowY = index => top + index * rowH + 4;
  return <svg className="gx-svg" viewBox={`0 0 ${W} ${height}`} style={fit(W)} role="img" aria-label={label}>
      {ticks.map(time => <g key={time}>
          <line x1={x(time)} x2={x(time)} y1={top - 4} y2={rowsBottom} className="gx-grid" />
          <text x={x(time)} y="14" className="gx-t12-5 gx-dim gx-mid">{time}</text>
        </g>)}
      {rows.map((row, index) => <g key={row.key ?? index}>
          {row.label && <text x="0" y={rowY(index) + 18} className={`${rowLabelClass} gx-label`}>{row.label}</text>}
          {row.items.map(item => {
          const width = (item.finish - item.start) * scale;
          return <g key={item.id} className={`gx-bar ${item.className || ''}`}>
                <rect x={x(item.start)} y={rowY(index)} width={width} height="26" rx="2" />
                {width >= 12 && <text x={x(item.start) + width / 2} y={rowY(index) + 18} className="gx-t14 gx-mid">{item.text ?? item.id}</text>}
              </g>;
        })}
        </g>)}
      {overlay && overlay({ x, rowY })}
      {marks.map(mark => {
      const position = x(mark.time);
      const width = textWidth(mark.text);
      const anchor = position + 4 + width <= W ? ['start', position + 4] : position - 4 - width >= 0 ? ['end', position - 4] : ['middle', Math.min(W - width / 2, Math.max(width / 2, position))];
      return <g key={mark.time}>
            <line x1={position} x2={position} y1={top - 4} y2={rowsBottom + 4} className="gx-mark" />
            <text x={anchor[1]} y={rowsBottom + 18} textAnchor={anchor[0]} className="gx-t12-5 gx-amber">{mark.text}</text>
          </g>;
    })}
    </svg>;
}

export function CoinFailureFigure() {
  return <figure className="gx-figure gx-coins-figure" aria-label="Two ways to pay 6 with coins 1, 3 and 4">
      <div className="gx-coins"><strong>Largest first</strong><span>4</span><span>1</span><span>1</span><b>3 coins</b></div>
      <div className="gx-coins"><strong>Fewest coins</strong><span>3</span><span>3</span><b>2 coins</b></div>
    </figure>;
}

/** Half-open endpoints: [1, 3) and [3, 5) touch at 3 without sharing it. */
export function HalfOpenFigure() {
  const left = 20, scale = 50;
  const x = time => left + time * scale;
  return <figure className="gx-figure">
      <svg className="gx-svg" viewBox={`0 0 ${W} 110`} style={fit(W)} role="img" aria-label="Request [1, 3) drawn above request [3, 5). Time 3 is a hollow end of the first and a filled start of the second.">
        <line x1={x(1)} x2={x(3)} y1="30" y2="30" className="gx-seg" />
        <circle cx={x(1)} cy="30" r="5" className="gx-dot-in" />
        <circle cx={x(3)} cy="30" r="5" className="gx-dot-out" />
        <text x={x(2)} y="18" className="gx-t13 gx-mid gx-mono">[1, 3)</text>
        <line x1={x(3)} x2={x(5)} y1="54" y2="54" className="gx-seg" />
        <circle cx={x(3)} cy="54" r="5" className="gx-dot-in" />
        <circle cx={x(5)} cy="54" r="5" className="gx-dot-out" />
        <text x={x(4)} y="76" className="gx-t13 gx-mid gx-mono">[3, 5)</text>
        <line x1={x(0)} x2={x(6)} y1="88" y2="88" className="gx-axis" />
        {[0, 1, 2, 3, 4, 5, 6].map(time => <g key={time}><line x1={x(time)} x2={x(time)} y1="85" y2="91" className="gx-axis" /><text x={x(time)} y="103" className="gx-t12-5 gx-dim gx-mid">{time}</text></g>)}
      </svg>
      <figcaption>A filled dot belongs to the request and a hollow dot does not, so time 3 belongs only to the second request.</figcaption>
    </figure>;
}

export function IntervalExchangeFigure() {
  const rows = [{
    key: 'optimum',
    label: 'optimum',
    items: [{ id: 'O', start: 1, finish: 4 }, { id: 'P', start: 4, finish: 6 }, { id: 'Q', start: 6, finish: 8 }]
  }, {
    key: 'exchanged',
    label: 'exchanged',
    items: [{ id: 'G', start: 0, finish: 3, className: 'is-current' }, { id: 'P', start: 4, finish: 6 }, { id: 'Q', start: 6, finish: 8 }]
  }];
  return <figure className="gx-figure">
      <TimeRows maxTime={8} rows={rows} labelWidth={78} marks={[{ time: 3, text: 'G ends at 3 ≤ 4' }]} label="Optimum row: O from 1 to 4, P from 4 to 6, Q from 6 to 8. Exchanged row: G from 0 to 3, then the same P and Q. G ends at 3, no later than O at 4." />
    </figure>;
}

export function StaysAheadFigure() {
  const greedy = [[0, 2], [2, 4], [4, 6], [6, 8]].map(([start, finish], index) => ({ id: `G${'₁₂₃₄'[index]}`, start, finish, className: 'is-kept' }));
  const other = [[1, 3], [3, 6], [6, 9]].map(([start, finish], index) => ({ id: `O${'₁₂₃'[index]}`, start, finish }));
  const rows = [{ key: 'greedy', label: 'greedy', items: greedy }, { key: 'gap', label: '', items: [] }, { key: 'other', label: 'other', items: other }];
  return <figure className="gx-figure">
      <TimeRows maxTime={9} rows={rows} labelWidth={56} label="Greedy row G1 to G4 finishing at 2, 4, 6 and 8. Other row O1 to O3 finishing at 3, 6 and 9. A dotted line joins each greedy finish to the other schedule's finish at the same position; every line runs right or straight down." overlay={({ x, rowY }) => other.map((item, index) => <line key={item.id} x1={x(greedy[index].finish)} y1={rowY(0) + 26} x2={x(item.finish)} y2={rowY(2)} className="gx-link" />)} />
      <figcaption>Each dotted line joins the j‑th greedy finish to the j‑th finish of the other schedule: 2 ≤ 3, 4 ≤ 6, 6 ≤ 9. The other schedule has no fourth request.</figcaption>
    </figure>;
}

export function RoomsLowerBoundFigure() {
  const intervals = parseIntervals(presetText('appointments'));
  const model = assignRooms(intervals);
  const maxTime = Math.max(...intervals.map(item => item.finish));
  const rows = model.rooms.map((room, index) => ({
    key: index,
    label: `room ${index + 1}`,
    items: room.map(item => ({ ...item, className: model.witness.ids.includes(item.id) ? 'is-current' : '' }))
  }));
  const ids = model.witness.ids;
  const together = ids.length > 2 ? `${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}` : ids.join(' and ');
  return <figure className="gx-figure">
      <TimeRows maxTime={maxTime} rows={rows} labelWidth={58} marks={[{ time: model.witness.time, text: `t = ${model.witness.time}: ${together} overlap` }]} label={`Room assignments: ${rows.map(row => `${row.label} holds ${row.items.map(item => item.id).join(', ')}`).join('; ')}. A dashed line at time ${model.witness.time} crosses ${together}.`} />
      <figcaption>Each row is one reusable room. At time {model.witness.time}, {together} are both active, so every assignment needs at least {ids.length} rooms. A request ending at a time frees its room for a request starting then.</figcaption>
    </figure>;
}

/* ---------- Huffman ---------- */

function huffmanLayout(model) {
  const info = new Map();
  const leaves = [];
  const count = model.codes.length;
  const spacing = count > 1 ? (W - 80) / (count - 1) : 0;
  function walk(node, depth, parent) {
    if (node.symbol !== null) {
      const record = { node, x: 40 + leaves.length * spacing, depth, height: 0, parent };
      leaves.push(record);
      info.set(node.id, record);
      return record;
    }
    const record = { node, depth, parent };
    const left = walk(node.left, depth + 1, node.id);
    const right = walk(node.right, depth + 1, node.id);
    Object.assign(record, { x: (left.x + right.x) / 2, height: 1 + Math.max(left.height, right.height), left: left.node.id, right: right.node.id });
    info.set(node.id, record);
    return record;
  }
  if (model.root) walk(model.root, 0, null);
  return { info, leaves, count };
}

function HuffmanNode({ record, className = '' }) {
  const { node } = record;
  if (node.symbol !== null) {
    return <g className={`gx-hleaf ${className}`}>
        <rect x={record.x - 17} y={record.y - 17} width="34" height="34" rx="4" />
        <text x={record.x} y={record.y - 2} className="gx-t13 gx-mid gx-strong">{node.symbol}</text>
        <text x={record.x} y={record.y + 13} className="gx-t13 gx-mid">{node.frequency}</text>
      </g>;
  }
  return <g className={`gx-hjoin ${className}`}>
      <circle cx={record.x} cy={record.y} r="15" />
      <text x={record.x} y={record.y + 5} className="gx-t14 gx-mid">{node.frequency}</text>
    </g>;
}
const nodeBottom = record => record.y + (record.node.symbol !== null ? 17 : 15);
const nodeTop = record => record.y - (record.node.symbol !== null ? 17 : 15);

/** One forest state, drawn bottom-up: leaves on one line, each merged tree's circle above its children. */
function ForestRow({ layout, present, next, fresh, label }) {
  const nodes = [...layout.info.values()].filter(record => present.has(record.node.id));
  const maxHeight = Math.max(0, ...nodes.map(record => record.height));
  const step = 46;
  const placed = new Map(nodes.map(record => [record.node.id, { ...record, y: 20 + (maxHeight - record.height) * step }]));
  const height = 20 + maxHeight * step + 17 + 4;
  return <svg className="gx-svg" viewBox={`0 0 ${W} ${height}`} style={fit(W)} role="img" aria-label={label}>
      {[...placed.values()].filter(record => record.left !== undefined).flatMap(record => [record.left, record.right].map(child => {
      const target = placed.get(child);
      return <line key={`${record.node.id}-${child}`} x1={record.x} y1={nodeBottom(record)} x2={target.x} y2={nodeTop(target)} className={record.node.id === fresh ? 'gx-hedge is-new' : 'gx-hedge'} />;
    }))}
      {[...placed.values()].map(record => <HuffmanNode key={record.node.id} record={record} className={next.includes(record.node.id) ? 'is-next' : ''} />)}
    </svg>;
}

function FinalTree({ layout, label }) {
  const step = 56;
  const placed = new Map([...layout.info.values()].map(record => [record.node.id, { ...record, y: 22 + record.depth * step }]));
  const leaves = layout.leaves.map(record => placed.get(record.node.id));
  const lowest = Math.max(...leaves.map(record => record.y));
  const totalY = lowest + 17 + 52;
  const products = leaves.map(record => record.node.frequency * record.depth);
  const edges = [...placed.values()].filter(record => record.left !== undefined).flatMap(record => [[record.left, '0', -1], [record.right, '1', 1]].map(([child, bit, side]) => {
    const target = placed.get(child);
    const x1 = record.x, y1 = nodeBottom(record), x2 = target.x, y2 = nodeTop(target);
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
    const normal = side < 0 ? [-dy / length, dx / length] : [dy / length, -dx / length];
    return { key: `${record.node.id}-${child}`, x1, y1, x2, y2, bit, lx: (x1 + x2) / 2 + normal[0] * 10, ly: (y1 + y2) / 2 + normal[1] * 10 + 4.5 };
  }));
  return <svg className="gx-svg" viewBox={`0 0 ${W} ${totalY + 8}`} style={fit(W)} role="img" aria-label={label}>
      {edges.map(edge => <g key={edge.key}><line x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} className="gx-hedge" /><text x={edge.lx} y={edge.ly} className="gx-t13 gx-mid gx-bit">{edge.bit}</text></g>)}
      {[...placed.values()].map(record => <HuffmanNode key={record.node.id} record={record} />)}
      {leaves.map(record => <g key={`code-${record.node.id}`}>
          <text x={record.x} y={record.y + 33} className="gx-t13 gx-mid gx-mono gx-amber">{layout.codes[record.node.symbol]}</text>
          <text x={record.x} y={record.y + 49} className="gx-t12-5 gx-mid">{record.node.frequency} × {record.depth} = {record.node.frequency * record.depth}</text>
        </g>)}
      <text x={W / 2} y={totalY} className="gx-t13 gx-mid gx-strong">total {products.join(' + ')} = {products.reduce((sum, value) => sum + value, 0)}</text>
    </svg>;
}

export function HuffmanMergeFigure() {
  const model = huffmanTree();
  const layout = huffmanLayout(model);
  layout.codes = Object.fromEntries(model.codes.map(item => [item.symbol, item.code]));
  const count = layout.count;
  const states = [];
  for (let merged = 0; merged < count; merged++) {
    const present = new Set([...layout.info.keys()].filter(id => id < count + merged));
    const roots = [...present].filter(id => {
      const parent = layout.info.get(id).parent;
      return parent === null || !present.has(parent);
    }).map(id => layout.info.get(id));
    const merging = merged < count - 1 ? layout.info.get(count + merged) : null;
    states.push({ merged, present, roots, merging, fresh: merged > 0 ? count + merged - 1 : null });
  }
  const sortedRoots = state => state.roots.map(record => record.node.frequency).sort((a, b) => a - b);
  return <figure className="gx-figure gx-huffman" data-gx-figure="huffman">
      <ol className="gx-forest">
        {states.slice(0, -1).map(state => {
        const left = layout.info.get(state.merging.left).node.frequency;
        const right = layout.info.get(state.merging.right).node.frequency;
        return <li key={state.merged}>
              <p>{state.merged === 0 ? 'Start' : `After merge ${state.merged}`}: roots {sortedRoots(state).join(', ')}. The two smallest, outlined, merge: {left} + {right} = {left + right}.</p>
              <ForestRow layout={layout} present={state.present} next={[state.merging.left, state.merging.right]} fresh={state.fresh} label={`Forest with roots ${sortedRoots(state).join(', ')}; roots ${left} and ${right} are outlined for the next merge.`} />
            </li>;
      })}
        <li>
          <p>After merge {count - 1}: one tree of weight {model.root.frequency}. A left edge reads 0 and a right edge 1; under each leaf are its code and frequency × depth.</p>
          <FinalTree layout={layout} label={`Finished tree. Codes: ${model.codes.map(item => `${item.symbol} ${item.code}`).join(', ')}. Frequency times depth: ${model.codes.map(item => `${item.frequency} × ${item.depth}`).join(', ')}; total ${model.cost}.`} />
        </li>
      </ol>
    </figure>;
}

/* Small fixed-shape trees for the sibling exchange and the contraction. Slots 0–3 are leaf positions. */
const SLOT_X = [18, 58, 98, 138];
const DEPTH_Y = [40, 88, 136, 184];
function MiniTree({ ox, title, contracted = false, leaves, marked = [], markJoin = false }) {
  const X = value => ox + value;
  const root = { x: X(63), y: DEPTH_Y[0] };
  const upper = { x: X(108), y: DEPTH_Y[1] };
  const lower = { x: X(78), y: DEPTH_Y[2] };
  const leafAt = slot => contracted && slot === 'pair' ? { x: lower.x, y: lower.y } : { x: X(SLOT_X[slot]), y: DEPTH_Y[[1, 3, 3, 2][slot]] };
  // [from, to, to is a leaf]
  const edges = [[root, leafAt(0), true], [root, upper, false], [upper, contracted ? leafAt('pair') : lower, contracted], [upper, leafAt(3), true], ...(contracted ? [] : [[lower, leafAt(1), true], [lower, leafAt(2), true]])];
  return <g>
      <text x={ox} y="14" className="gx-t12-5">{title}</text>
      {edges.map(([from, to, leaf], index) => <line key={index} x1={from.x} y1={from.y + 5} x2={to.x} y2={to.y - (leaf ? 16 : 5)} className="gx-hedge" />)}
      {[root, upper, ...(contracted ? [] : [lower])].map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="5" className={`gx-mini-join${markJoin && point === lower ? ' is-next' : ''}`} />)}
      {leaves.map(leaf => {
      const point = leafAt(leaf.slot);
      return <g key={leaf.symbol} className={`gx-hleaf${marked.includes(leaf.symbol) ? ' is-next' : ''}`}>
            <rect x={point.x - 15} y={point.y - 16} width="30" height="32" rx="4" />
            <text x={point.x} y={point.y - 2} className="gx-t12-5 gx-mid gx-strong">{leaf.symbol}</text>
            <text x={point.x} y={point.y + 12} className="gx-t12-5 gx-mid">{leaf.frequency}</text>
            <text x={point.x} y={point.y + 30} className="gx-t12-5 gx-mid gx-dim">{leaf.frequency} × {leaf.depth}</text>
          </g>;
    })}
    </g>;
}
const cost = leaves => leaves.reduce((sum, leaf) => sum + leaf.frequency * leaf.depth, 0);

export function SiblingExchangeFigure() {
  const before = [{ slot: 0, symbol: 'A', frequency: 2, depth: 1 }, { slot: 1, symbol: 'D', frequency: 9, depth: 3 }, { slot: 2, symbol: 'B', frequency: 3, depth: 3 }, { slot: 3, symbol: 'C', frequency: 7, depth: 2 }];
  const after = [{ slot: 0, symbol: 'D', frequency: 9, depth: 1 }, { slot: 1, symbol: 'A', frequency: 2, depth: 3 }, { slot: 2, symbol: 'B', frequency: 3, depth: 3 }, { slot: 3, symbol: 'C', frequency: 7, depth: 2 }];
  return <figure className="gx-figure">
      <svg className="gx-svg" viewBox={`0 0 ${W} 222`} style={fit(W)} role="img" aria-label={`Two trees with the same shape. Before: A frequency 2 at depth 1 and D frequency 9 at depth 3, cost ${cost(before)}. After swapping A and D: cost ${cost(after)}.`}>
        <MiniTree ox={0} title={`before · cost ${cost(before)}`} leaves={before} marked={['A', 'D']} />
        <text x="170" y="112" className="gx-t16 gx-mid gx-dim">→</text>
        <MiniTree ox={182} title={`after swap · cost ${cost(after)}`} leaves={after} marked={['A', 'D']} />
      </svg>
      <figcaption>Same shape, two labels swapped. Under each leaf: frequency × depth. The cost changes by (2 − 9) × (3 − 1) = −14.</figcaption>
    </figure>;
}

export function ContractionFigure() {
  const full = [{ slot: 0, symbol: 'D', frequency: 9, depth: 1 }, { slot: 1, symbol: 'A', frequency: 2, depth: 3 }, { slot: 2, symbol: 'B', frequency: 3, depth: 3 }, { slot: 3, symbol: 'C', frequency: 7, depth: 2 }];
  const reduced = [{ slot: 0, symbol: 'D', frequency: 9, depth: 1 }, { slot: 'pair', symbol: 'AB', frequency: 5, depth: 2 }, { slot: 3, symbol: 'C', frequency: 7, depth: 2 }];
  return <figure className="gx-figure">
      <svg className="gx-svg" viewBox={`0 0 ${W} 222`} style={fit(W)} role="img" aria-label={`Tree T with sibling leaves A and B, cost ${cost(full)}. Tree T prime with the pair replaced by one leaf AB of frequency 5, cost ${cost(reduced)}.`}>
        <MiniTree ox={0} title={`T · cost ${cost(full)}`} leaves={full} marked={['A', 'B']} markJoin />
        <text x="170" y="112" className="gx-t16 gx-mid gx-dim">→</text>
        <MiniTree ox={182} title={`T′ · cost ${cost(reduced)}`} contracted leaves={reduced} marked={['AB']} />
      </svg>
      <figcaption>Contract the sibling pair A, B into one leaf AB of frequency 2 + 3 = 5: cost(T) = cost(T′) + 5, that is {cost(full)} = {cost(reduced)} + 5.</figcaption>
    </figure>;
}

export function ReachablePrefixFigure() {
  const model = reachablePrefix([2, 3, 0, 0, 1, 0]);
  const stages = model.frames.filter(frame => [0, 1, 4].includes(frame.index));
  const column = index => 27 + index * 45;
  return <figure className="gx-figure" data-gx-figure="reach">
      <svg className="gx-svg" viewBox="0 0 280 315" style={fit(280)} role="img" aria-label="Jump limits 2, 3, 0, 0, 1, 0. After inspecting index 0, the reachable prefix ends at 2; after index 1, at 4; after index 4, at 5. The amber dot is the inspected index, not a committed landing choice.">
        <text x="0" y="14" className="gx-t13 gx-label">index → maximum jump length</text>
        {model.values.map((value, index) => <g key={index}>
          <text x={column(index)} y="37" className="gx-t12-5 gx-mid gx-dim">{index}</text>
          <text x={column(index)} y="59" className="gx-t18 gx-mid gx-amber">{value}</text>
        </g>)}
        {stages.map((stage, row) => {
        const y = 88 + row * 80;
        return <g key={stage.index} data-reach={stage.reach} data-inspected={stage.index}>
            <text x="0" y={y} className="gx-t13 gx-label">inspect {stage.index}: certify indices 0–{stage.reach}</text>
            <rect x="11" y={y + 10} width={stage.reach * 45 + 32} height="30" rx="3" className="gx-reach-band" />
            <line x1={column(0)} x2={column(5)} y1={y + 25} y2={y + 25} className="gx-grid" />
            {model.values.map((_, index) => <g key={index}>
              <circle cx={column(index)} cy={y + 25} r="5" className={index === stage.index ? 'gx-reach-inspected' : index <= stage.reach ? 'gx-reach-known' : 'gx-reach-unknown'} />
              <text x={column(index)} y={y + 53} className="gx-t12-5 gx-mid gx-dim">{index}</text>
            </g>)}
          </g>;
      })}
      </svg>
      <figcaption>The shaded band covers every index certified reachable; the amber dot is the index being inspected; hollow dots are not yet certified. Inspecting 0 moves reach from 0 to 2. Inspecting 1 moves it to 4: using index 1 beats committing directly to the zero at index 2. Inspecting 4 moves it to 5, the last index.</figcaption>
    </figure>;
}
