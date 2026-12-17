/* Drawings for Reductions, P, NP & Computational Intractability.
   Vocabulary (docs/teaching/algorithms-data-structures/visual-vocabulary.md):
   - Problem instances are dots inside a rounded region for their problem; each region is split into a
     YES part and a NO part. A reduction f is a sand arrow from x to f(x). A mapping that breaks the answer
     is a dashed rose arrow ending in a stroked ×.
   - Graph vertices are circles holding their IDs. A selected vertex set (a clique, an independent set,
     your chosen cover) has an amber outline and tint. A second, different set in the same view (the cover
     C = V∖S, a matching) is blue. An edge left uncovered is dashed rose.
   - Search calls are rounded boxes: the call that accepts has an amber outline, rejected calls are dashed
     and dimmed, and a branch that was never run is a short dashed stub.
   - Assignment and table cells are charcoal boxes with a sand outline; a value fixed earlier gets the light
     neutral fill, the value fixed by the current step an amber outline, an unknown value a dashed cell.
   No green or olive. SVG viewBoxes are at most 340 units wide and scale with the column; every text size is
   an explicit class of 12.5 units or more, so labels stay at 12 CSS px or larger at 390 px. */
import { useState } from 'react';
import { encodingCounts, exactCover } from '../../data/intractability-models.js';
import './intractability-labs.css';

/** An SVG grows with the reader's text size until the column limits it. */
export const fit = width => ({ maxWidth: `${(width / 15).toFixed(2)}em` });
/* An edge stops at the rims of its two vertex shapes (circle radius r, or a half-width × half-height box),
   so no stroke runs under a vertex label. */
export function rimLine([x1, y1], [x2, y2], half) {
  const [hw, hh] = Array.isArray(half) ? half : [half, half], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const t = Array.isArray(half) ? Math.min(hw / (Math.abs(dx) || 1e-9), hh / (Math.abs(dy) || 1e-9)) : hw / len;
  return { x1: x1 + dx * t, y1: y1 + dy * t, x2: x2 - dx * t, y2: y2 - dy * t };
}
const vertexName = vertex => String.fromCharCode(65 + vertex);
const setName = vertices => vertices.length ? `{${vertices.map(vertexName).join(', ')}}` : '∅';

function Arrow({ from, to, className = 'it-arrow', head = true }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const length = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const left = [x2 - 9 * ux + 4.5 * uy, y2 - 9 * uy - 4.5 * ux];
  const right = [x2 - 9 * ux - 4.5 * uy, y2 - 9 * uy + 4.5 * ux];
  return <g className={className}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    {head && <polyline points={`${left.join(',')} ${x2},${y2} ${right.join(',')}`} fill="none" />}
  </g>;
}

function Cross({ x, y, size = 6 }) {
  return <g className="it-cross">
    <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
    <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} />
  </g>;
}

/* §3: two problem universes, each split into YES and NO, with f sending A-instances into B. */
export function ReductionMapFigure() {
  return <figure className="intract-figure" data-figure="reduction-map">
    <svg className="it-svg" viewBox="0 0 340 352" style={fit(340)} role="img" aria-label="A instances split into yes and no; f sends a yes input to a yes target and a no input to a no target; a faulty mapping sends a yes input into the no part; B has inputs that no conversion produces">
      <text x="12" y="16" className="it-t14 it-label">A instances: inputs x</text>
      <rect x="10" y="24" width="320" height="84" rx="14" className="it-region" />
      <line x1="170" y1="24" x2="170" y2="108" className="it-divider" />
      <text x="22" y="44" className="it-t13 it-strong">YES</text>
      <text x="182" y="44" className="it-t13 it-strong">NO</text>
      <circle cx="50" cy="82" r="5" className="it-dot" /><text x="58" y="76" className="it-t13">x₁</text>
      <circle cx="125" cy="82" r="5" className="it-dot" /><text x="133" y="76" className="it-t13">x₃</text>
      <circle cx="290" cy="82" r="5" className="it-dot" /><text x="298" y="76" className="it-t13">x₂</text>


      <rect x="10" y="186" width="320" height="140" rx="14" className="it-region" />
      <line x1="170" y1="186" x2="170" y2="326" className="it-divider" />
      <text x="22" y="204" className="it-t13 it-strong">YES</text>
      <text x="300" y="204" className="it-t13 it-strong">NO</text>
      <ellipse cx="170" cy="246" rx="140" ry="40" className="it-image" />
      <text x="120" y="232" className="it-t13 it-amber">f(A)</text>
      <circle cx="64" cy="246" r="5" className="it-dot" /><text x="74" y="251" className="it-t13">f(x₁)</text>
      <circle cx="272" cy="246" r="5" className="it-dot" /><text x="262" y="251" className="it-t13 it-end">f(x₂)</text>
      <circle cx="40" cy="306" r="5" className="it-dot is-hollow" />
      <circle cx="300" cy="306" r="5" className="it-dot is-hollow" />
      <text x="54" y="311" className="it-t12-5 it-dim">other B inputs</text>
      <text x="12" y="346" className="it-t14 it-label">B instances: f(x) and every other input</text>
      <Arrow from={[51, 88]} to={[63, 239]} />
      <text x="66" y="150" className="it-t12-5 it-label">yes → yes</text>
      <Arrow from={[290, 88]} to={[273, 239]} />
      <text x="276" y="170" className="it-t12-5 it-label it-end">no → no</text>
      <Arrow from={[127, 88]} to={[202, 256]} className="it-arrow it-bad" head={false} />
      <Cross x={205} y={262} />
      <text x="168" y="140" className="it-t12-5 it-rose">loses a</text>
      <text x="168" y="155" className="it-t12-5 it-rose">solution</text>
    </svg>
    <figcaption>Solid arrows are a sound f; the dashed arrow ending in × is a faulty one. The dashed oval f(A) holds the B inputs that conversion produces; the hollow dots are B inputs that no A input maps to.</figcaption>
  </figure>;
}

/* §4: one subset S = {0,1,2} as a clique, then independent in the complement, then its complement C covers. */
const panelPositions = [[35, 45], [135, 45], [35, 135], [135, 135]];
function GraphPanel({ title, note, edges, amber = [], blue = [], amberEdges = [], coveredBy = null }) {
  return <svg className="it-svg it-panel" viewBox="0 0 170 184" style={fit(170)} role="img" aria-label={`${title}: ${note}`}>
    <text x="85" y="15" className="it-t14 it-strong it-mid">{title}</text>
    {edges.map(([u, v]) => {
      const [x1, y1] = panelPositions[u];
      const [x2, y2] = panelPositions[v];
      const selected = amberEdges.some(([a, b]) => a === u && b === v);
      return <line key={`${u}-${v}`} {...rimLine([x1, y1], [x2, y2], 17)} className={selected ? 'it-edge is-amber' : 'it-edge'} />;
    })}
    {coveredBy !== null && edges.map(([u, v]) => {
      const other = u === coveredBy ? v : u;
      const [cx, cy] = panelPositions[coveredBy];
      const [ox, oy] = panelPositions[other];
      const length = Math.hypot(ox - cx, oy - cy);
      const start = 17 / length;
      const end = 42 / length;
      return <line key={`cover-${u}-${v}`} x1={cx + (ox - cx) * start} y1={cy + (oy - cy) * start} x2={cx + (ox - cx) * end} y2={cy + (oy - cy) * end} className="it-cover-mark" />;
    })}
    {panelPositions.map(([x, y], vertex) => <g key={vertex} className={amber.includes(vertex) ? 'it-vertex is-amber' : blue.includes(vertex) ? 'it-vertex is-blue' : 'it-vertex'}>
      <circle cx={x} cy={y} r="17" /><text x={x} y={y + 5} className="it-t15 it-mid">{vertex}</text>
    </g>)}
    <text x="85" y="176" className="it-t13 it-mid it-label">{note}</text>
  </svg>;
}
export function CliqueCoverFigure() {
  const graph = [[0, 1], [0, 2], [1, 2], [2, 3]];
  const complement = [[0, 3], [1, 3]];
  return <figure className="intract-figure" data-figure="clique-cover">
    <div className="it-panels">
      <GraphPanel title="G" note="clique S = {0, 1, 2}" edges={graph} amber={[0, 1, 2]} amberEdges={[[0, 1], [0, 2], [1, 2]]} />
      <GraphPanel title="complement of G" note="S is independent" edges={complement} amber={[0, 1, 2]} />
      <GraphPanel title="complement of G" note="cover C = V∖S = {3}" edges={complement} blue={[3]} coveredBy={3} />
    </div>
    <figcaption>Amber marks S and blue marks C. The thresholds move together: a clique of size k = 3 in G ⇔ an independent set of size 3 in the complement ⇔ a cover of size at most V − k = 4 − 3 = 1.</figcaption>
  </figure>;
}

/* §2: the digits of T grow by one per doubling; the table indexed 0…T doubles. Same cell size for both. */
const CELL = 24;
const PER_ROW = 14;
const TABLE_ROWS_SHOWN = 3;
const grouped = value => BigInt(value).toLocaleString('en-US');
export function EncodingFigure() {
  const [exponent, setExponent] = useState(10);
  const result = encodingCounts(exponent);
  const bitRows = Math.ceil(result.bits / PER_ROW);
  const slots = BigInt(result.slots);
  const tableRows = (slots + BigInt(PER_ROW - 1)) / BigInt(PER_ROW);
  const drawnCells = Number(slots < BigInt(TABLE_ROWS_SHOWN * PER_ROW) ? slots : BigInt(TABLE_ROWS_SHOWN * PER_ROW));
  const drawnRows = Math.ceil(drawnCells / PER_ROW);
  const bitTop = 24;
  const tableLabelY = bitTop + bitRows * (CELL + 6) + 22;
  const tableTop = tableLabelY + 10;
  const noteY = tableTop + drawnRows * (CELL + 6) + 18;
  const complete = drawnCells === Number(slots);
  const height = noteY + (complete ? 8 : 26);
  return <figure className="intract-figure" data-lab="encoding">
    <svg className="it-svg" viewBox={`0 0 340 ${height}`} style={fit(340)} role="img" aria-label={`T = 2 to the ${exponent}: ${result.bits} binary digits; the table indexed 0 to T has ${result.slots} cells`}>
      <text x="2" y="15" className="it-t13 it-label">T in binary: {result.bits} digit cells</text>
      {result.binary.split('').map((digit, index) => {
        const x = 2 + (index % PER_ROW) * CELL;
        const y = bitTop + Math.floor(index / PER_ROW) * (CELL + 6);
        return <g key={index} className="it-cell is-bit"><rect x={x} y={y} width={CELL - 2} height={CELL} rx="2" /><text x={x + (CELL - 2) / 2} y={y + 17} className="it-t14 it-mid it-mono">{digit}</text></g>;
      })}
      <text x="2" y={tableLabelY} className="it-t13 it-label">DP table, one cell per total 0…T, same cell size</text>
      {Array.from({ length: drawnCells }, (_, index) => {
        const x = 2 + (index % PER_ROW) * CELL;
        const y = tableTop + Math.floor(index / PER_ROW) * (CELL + 6);
        return <g key={index} className="it-cell is-slot"><rect x={x} y={y} width={CELL - 2} height={CELL} rx="2" /><text x={x + (CELL - 2) / 2} y={y + 16} className="it-t12-5 it-mid it-mono it-dim">{index}</text></g>;
      })}
      {complete
        ? <text x="2" y={noteY} className="it-t13 it-label">all {grouped(slots)} cells drawn</text>
        : <>
          <text x="2" y={noteY} className="it-t13 it-amber">{grouped(slots)} cells in all:</text>
          <text x="2" y={noteY + 17} className="it-t13 it-amber">{grouped(tableRows)} rows like these; {TABLE_ROWS_SHOWN} drawn</text>
        </>}
    </svg>
    <label className="it-inline-control">Target T = 2 to the power <select aria-label="Target exponent" value={exponent} onChange={event => setExponent(Number(event.target.value))}>{[4, 10, 20, 30, 40].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    <p className="intract-result" aria-live="polite">T = {grouped(result.target)} takes {result.bits} binary digits to write; a table indexed 0…T needs {grouped(slots)} cells.</p>
  </figure>;
}

/* §6: self-reduction keeps each fixed choice as a unit clause. Formula (x1∨x2)∧(¬x1∨x3)∧(¬x2∨¬x3). */
const selfSteps = [
  { query: 'F satisfiable?', answer: 'yes: search can start', fixed: [] },
  { query: 'F ∧ (¬x1) satisfiable?', answer: 'yes: keep x1 = F', fixed: [false] },
  { query: 'F ∧ (¬x1) ∧ (¬x2) satisfiable?', answer: 'no: so x2 = T', fixed: [false, true] },
  { query: 'F ∧ (¬x1) ∧ (x2) ∧ (¬x3) satisfiable?', answer: 'yes: keep x3 = F', fixed: [false, true, false] },
];
export function SelfReductionFigure() {
  const rowHeight = 66;
  return <figure className="intract-figure" data-figure="self-reduction">
    <svg className="it-svg" viewBox={`0 0 340 ${selfSteps.length * rowHeight + 4}`} style={fit(340)} role="img" aria-label="Four decision queries fix x1 false, x2 true and x3 false in turn, each query keeping all earlier choices">
      {selfSteps.map((step, row) => {
        const y = 6 + row * rowHeight;
        return <g key={row}>
          <text x="2" y={y + 12} className="it-t13 it-mono">{row}. {step.query}</text>
          {[0, 1, 2].map(variable => {
            const known = variable < step.fixed.length;
            const current = known && variable === step.fixed.length - 1 && row > 0;
            const x = 2 + variable * 44;
            return <g key={variable} className={current ? 'it-cell is-current' : known ? 'it-cell is-kept' : 'it-cell is-unknown'}>
              <rect x={x} y={y + 22} width="40" height="30" rx="3" />
              <text x={x + 20} y={y + 42} className="it-t13 it-mid it-mono">{known ? `${step.fixed[variable] ? 'T' : 'F'}` : '?'}</text>
            </g>;
          })}
          <text x="146" y={y + 42} className={step.answer.startsWith('no') ? 'it-t13 it-rose' : 'it-t13 it-label'}>{step.answer}</text>
        </g>;
      })}
    </svg>
    <figcaption>Each row is one yes/no question. The three cells are x1, x2, x3: dashed cells are still open, the amber cell was fixed by that row's answer, and filled cells are earlier choices that every later question repeats as unit clauses.</figcaption>
  </figure>;
}

/* §7: the exact budgeted edge-branching search, drawn as its tree of calls. Graph: triangle A–B–C plus tail C–D. */
const branchGraph = [[0, 1], [0, 2], [1, 2], [2, 3]];
const branchPositions = [[40, 22], [40, 82], [100, 52], [170, 52]];
function buildTree(events) {
  const root = { ...events[0], children: [], index: 0 };
  const stack = [root];
  for (let index = 1; index < events.length; index += 1) {
    const node = { ...events[index], children: [], index };
    while (stack.at(-1).depth >= node.depth) stack.pop();
    stack.at(-1).children.push(node);
    stack.push(node);
  }
  return root;
}
function layoutTree(node, left, right, top, levelGap, out) {
  const x = (left + right) / 2;
  const y = top + node.depth * levelGap;
  const placed = { node, x, y, children: [] };
  out.push(placed);
  if (node.children.length === 2) {
    placed.children.push(layoutTree(node.children[0], left, x, top, levelGap, out));
    placed.children.push(layoutTree(node.children[1], x, right, top, levelGap, out));
  } else if (node.children.length === 1) {
    placed.children.push(layoutTree(node.children[0], left, right, top, levelGap, out));
  }
  return placed;
}
export function BranchTreeLab() {
  const [budget, setBudget] = useState(2);
  const search = exactCover(branchGraph, budget);
  const root = buildTree(search.events);
  const placed = [];
  const top = 136;
  const levelGap = 82;
  layoutTree(root, 0, 340, top, levelGap, placed);
  const depth = Math.max(...placed.map(item => item.node.depth));
  const height = top + depth * levelGap + 32;
  const accepted = search.selected ?? [];
  const bound = 2 ** (Math.min(budget, 4) + 1) - 1;
  const boxWidth = 132;
  return <section className="intract-lab" aria-label="Budgeted vertex cover branch tree" data-lab="branch">
    <svg className="it-svg" viewBox={`0 0 340 ${height}`} style={fit(340)} role="img" aria-label={`Branch tree for budget ${budget}: ${search.events.length} calls, ${search.selected === null ? 'no cover found' : `cover ${setName(accepted)} found`}`}>
      {branchGraph.map(([u, v]) => <line key={`${u}-${v}`} {...rimLine(branchPositions[u], branchPositions[v], 14)} className="it-edge" />)}
      {branchPositions.map(([x, y], vertex) => <g key={vertex} className={accepted.includes(vertex) ? 'it-vertex is-amber' : 'it-vertex'}><circle cx={x} cy={y} r="14" /><text x={x} y={y + 5} className="it-t14 it-mid">{vertexName(vertex)}</text></g>)}
      <text x="204" y="34" className="it-t12-5 it-label">edges in scan order:</text>
      <text x="204" y="52" className="it-t12-5 it-mono">A–B, A–C,</text>
      <text x="204" y="69" className="it-t12-5 it-mono">B–C, C–D</text>
      <line x1="0" y1="104" x2="340" y2="104" className="it-rule" />
      {placed.map(item => item.children.map(child => {
        const chosen = child.node.selected.at(-1);
        const vertical = Math.abs(child.x - item.x) < 1;
        const midX = (item.x + child.x) / 2;
        const midY = (item.y + 22 + child.y - 22) / 2;
        return <g key={`${item.node.index}-${child.node.index}`}>
          <line x1={item.x} y1={item.y + 22} x2={child.x} y2={child.y - 22} className="it-tree-edge" />
          <text x={vertical ? item.x - 8 : child.x < item.x ? midX - 20 : midX + 20} y={midY + 4} className={`it-t12-5 it-label ${vertical || child.x < item.x ? 'it-end' : ''}`}>take {vertexName(chosen)}</text>
        </g>;
      }))}
      {placed.filter(item => item.node.remaining.length > 0 && item.node.left > 0 && item.children.length === 1).map(item => {
        const [, skipped] = item.node.remaining[0];
        return <g key={`stub-${item.node.index}`} className="it-stub">
          <line x1={item.x + 30} y1={item.y + 22} x2={item.x + 72} y2={item.y + 48} />
          <text x={item.x + 78} y={item.y + 52} className="it-t12-5 it-dim">take {vertexName(skipped)}:</text>
          <text x={item.x + 78} y={item.y + 68} className="it-t12-5 it-dim">not run</text>
        </g>;
      })}
      {placed.map(item => {
        const { node } = item;
        const done = node.remaining.length === 0;
        const rejected = !done && node.left === 0;
        const status = done ? 'accept' : rejected ? `reject: ${node.remaining.length} edge${node.remaining.length === 1 ? '' : 's'} left` : `branch on ${node.remaining[0].map(vertexName).join('–')}`;
        return <g key={node.index} className={done ? 'it-call is-accept' : rejected ? 'it-call is-reject' : 'it-call'}>
          <rect x={item.x - boxWidth / 2} y={item.y - 22} width={boxWidth} height="44" rx="6" />
          <text x={item.x} y={item.y - 4} className="it-t13 it-mid">{setName(node.selected)} · {node.left} left</text>
          <text x={item.x} y={item.y + 13} className="it-t12-5 it-mid it-label">{status}</text>
        </g>;
      })}
    </svg>
    <label className="it-inline-control">Budget k <select aria-label="Cover budget" value={budget} onChange={event => setBudget(Number(event.target.value))}>{[0, 1, 2, 3].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    <p className="intract-result" aria-live="polite">{search.selected === null ? `No cover of size at most ${budget}: every branch was rejected.` : `Cover ${setName(accepted)} found.`} The search made {search.events.length} call{search.events.length === 1 ? '' : 's'}; the bound <span className="it-nowrap">2<sup>k′+1</sup>−1</span> allows {bound}.</p>
  </section>;
}

/* §7: a path's only conflicts are between neighbours. Rewards from the path programme. */
export function PathRestrictionFigure() {
  const weights = [5, 1, 6, 8, 4];
  const chosen = [0, 2, 4];
  const x = index => 34 + index * 68;
  return <figure className="intract-figure" data-figure="path">
    <svg className="it-svg" viewBox="0 0 340 104" style={fit(340)} role="img" aria-label="Five positions in a path with rewards 5, 1, 6, 8, 4; only neighbouring positions are joined by conflict lines; positions 0, 2 and 4 are chosen">
      {weights.slice(1).map((_, index) => <line key={index} x1={x(index) + 22} y1="44" x2={x(index + 1) - 22} y2="44" className="it-edge is-conflict" />)}
      {weights.map((weight, index) => <g key={index} className={chosen.includes(index) ? 'it-vertex is-output' : 'it-vertex'}>
        <circle cx={x(index)} cy="44" r="22" /><text x={x(index)} y="50" className="it-t16 it-mid it-strong">{weight}</text>
        <text x={x(index)} y="88" className="it-t13 it-mid it-dim">{index}</text>
      </g>)}
    </svg>
    <figcaption>Circles hold rewards and the numbers beneath them are positions 0–4. Each line is a conflict, and lines join only neighbours. The filled circles, positions 0, 2 and 4, give 5 + 6 + 4 = 15.</figcaption>
  </figure>;
}
