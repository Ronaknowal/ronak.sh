import { fibonacciCallTree } from '../../data/complexity-recursion-models.js';
import './complexity-recursion-labs.css';

/* Drawings for Complexity Analysis & Recursion.
 * Vocabulary: neutral charcoal boxes for calls and cells, amber for the quantity being followed
 * (new writes, returned values, the cost being bounded), blue as the second identity hue
 * (copies, the comparison bound, F(2)). Outlines mark state (deepest path, current cell), never identity. */

function Arrowheads({ id }) {
  return <defs>
    <marker id={`${id}-amber`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="cr-head-amber" /></marker>
    <marker id={`${id}-grey`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="cr-head-grey" /></marker>
    <marker id={`${id}-blue`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="cr-head-blue" /></marker>
  </defs>;
}

/** §1: halving 8 reaches 1 in three steps; doubling 1 reaches at least 6 in three steps. */
export function HalvingStepsFigure() {
  const cell = 15;
  const rows = [8, 4, 2, 1];
  const rowY = index => 26 + index * 34;
  const left = 34;
  const right = 222;
  return <figure className="cr-figure" aria-label="Halving 8 cells gives 4, 2 and 1 after three steps, so log base 2 of 8 is 3. Doubling 1 cell gives 2, 4 and 8; 8 is the first to reach 6, so the ceiling of log base 2 of 6 is 3.">
    <svg className="cr-svg" viewBox="0 0 370 212" role="img" aria-hidden="true">
      <Arrowheads id="halve" />
      {rows.map((count, index) => <g key={`h${count}`}>
        {Array.from({ length: count }, (_, k) => <rect key={k} className="cr-cell" x={left + k * cell} y={rowY(index)} width={cell} height="20" />)}
        <text x={left + count * cell + 6} y={rowY(index) + 15}>{count}</text>
        {index < 3 && <><path className="cr-line-grey" d={`M14 ${rowY(index) + 22}V${rowY(index + 1) - 2}`} markerEnd="url(#halve-grey)" /><text className="cr-small" x="18" y={rowY(index) + 32}>÷2</text></>}
      </g>)}
      <text x="4" y="180">3 halvings reach 1:</text>
      <text x="4" y="200" className="cr-strong">log₂ 8 = 3</text>
      {[1, 2, 4, 8].map((count, index) => <g key={`d${count}`}>
        {Array.from({ length: count }, (_, k) => <rect key={k} className={k < 6 ? 'cr-cell' : 'cr-cell cr-cell--beyond'} x={right + k * cell} y={rowY(index)} width={cell} height="20" />)}
        <text x={right - 6} y={rowY(index) + 15} textAnchor="end">{count}</text>
        {index < 3 && <><path className="cr-line-grey" d={`M${right - 22} ${rowY(index) + 22}V${rowY(index + 1) - 2}`} markerEnd="url(#halve-grey)" /><text className="cr-small" x={right - 42} y={rowY(index) + 32}>×2</text></>}
      </g>)}
      <path className="cr-line-amber cr-dash" d={`M${right + 6 * cell} 20V${rowY(3) + 26}`} />
      <text className="cr-amber-text" x={right + 6 * cell} y="14" textAnchor="middle">target 6</text>
      <text x="190" y="180">3 doublings reach 8 ≥ 6:</text>
      <text x="190" y="200" className="cr-strong">⌈log₂ 6⌉ = 3</text>
    </svg>
  </figure>;
}

function plotScale(x0, x1, y0, y1, nMax, vMax) {
  return { x: n => x0 + (n / nMax) * (x1 - x0), y: v => y1 - (v / vMax) * (y1 - y0) };
}

/** §2: 3n + 7 sits between 3n and 10n from n₀ = 1 onward; n² eventually passes 10n. */
export function EventualBoundFigure() {
  const a = plotScale(40, 340, 18, 190, 12, 60);
  const shade = [[1, 3], [1, 10], [6, 60], [12, 60], [12, 36]].map(([n, v]) => `${a.x(n)},${a.y(v)}`).join(' ') + ` ${a.x(1)},${a.y(3)}`;
  const b = plotScale(40, 340, 18, 190, 14, 200);
  const square = Array.from({ length: 57 }, (_, k) => k / 4).map(n => `${b.x(n)},${b.y(n * n)}`).join(' ');
  return <figure className="cr-figure" aria-label="Upper plot: T of n equals 3n plus 7 stays between 3n and 10n for every n from 1 to 12. Lower plot: n squared is at most 10n until n equals 10 and above it afterwards.">
    <p className="cr-panel-title">An eventual sandwich: 3n ≤ 3n + 7 ≤ 10n for every n ≥ 1</p>
    <svg className="cr-svg" viewBox="0 0 360 234" role="img" aria-hidden="true">
      <polygon className="cr-shade" points={shade} />
      <path className="cr-axis" d={`M${a.x(0)} ${a.y(0)}H${a.x(12) + 6}M${a.x(0)} ${a.y(0)}V${a.y(60) - 4}`} />
      {[0, 2, 4, 6, 8, 10, 12].map(n => <text key={n} className="cr-tick" x={a.x(n)} y="208" textAnchor="middle">{n}</text>)}
      {[0, 20, 40, 60].map(v => <text key={v} className="cr-tick" x="33" y={a.y(v) + 5} textAnchor="end">{v}</text>)}
      <text className="cr-tick" x={a.x(6)} y="226" textAnchor="middle">n</text>
      <path className="cr-line-blue" d={`M${a.x(0)} ${a.y(0)}L${a.x(6)} ${a.y(60)}`} />
      <path className="cr-line-blue cr-dash" d={`M${a.x(0)} ${a.y(0)}L${a.x(12)} ${a.y(36)}`} />
      <path className="cr-line-amber cr-thick" d={`M${a.x(0)} ${a.y(7)}L${a.x(12)} ${a.y(43)}`} />
      <path className="cr-line-grey cr-dash" d={`M${a.x(1)} ${a.y(0)}V${a.y(60)}`} />
      <text className="cr-blue-text" x={a.x(4.8) + 6} y={a.y(42)}>10n</text>
      <text className="cr-amber-text" x={a.x(12) - 2} y={a.y(43) - 8} textAnchor="end">T(n) = 3n + 7</text>
      <text className="cr-blue-text" x={a.x(12) - 2} y={a.y(36) + 18} textAnchor="end">3n</text>
      <text x={a.x(1) + 5} y={a.y(54)}>n₀ = 1</text>
      <text className="cr-small" x={a.x(2.6)} y={a.y(0) - 6}>every n ≥ n₀ →</text>
    </svg>
    <p className="cr-panel-title">No fixed c works for n² against c·n: here c = 10</p>
    <svg className="cr-svg" viewBox="0 0 360 234" role="img" aria-hidden="true">
      <path className="cr-axis" d={`M${b.x(0)} ${b.y(0)}H${b.x(14) + 6}M${b.x(0)} ${b.y(0)}V${b.y(200) - 4}`} />
      {[0, 2, 4, 6, 8, 10, 12, 14].map(n => <text key={n} className="cr-tick" x={b.x(n)} y="208" textAnchor="middle">{n}</text>)}
      {[0, 100, 200].map(v => <text key={v} className="cr-tick" x="33" y={b.y(v) + 5} textAnchor="end">{v}</text>)}
      <text className="cr-tick" x={b.x(7)} y="226" textAnchor="middle">n</text>
      <path className="cr-line-blue" d={`M${b.x(0)} ${b.y(0)}L${b.x(14)} ${b.y(140)}`} />
      <polyline className="cr-line-amber cr-thick" points={square} />
      <circle className="cr-dot" cx={b.x(10)} cy={b.y(100)} r="4" />
      <text x={b.x(10) + 8} y={b.y(100) + 22}>n = 10</text>
      <text className="cr-amber-text" x={b.x(12.9) - 8} y={b.y(180)} textAnchor="end">n²</text>
      <text className="cr-blue-text" x={b.x(14)} y={b.y(140) + 22} textAnchor="end">10n</text>
    </svg>
  </figure>;
}

/** §3: per-append cost under capacity doubling, with the running total under the 3m budget. */
export function AppendCostFigure() {
  const costs = [1, 2, 3, 1, 5, 1, 1, 1, 9];
  const x0 = 34;
  const step = 29.5;
  const center = m => x0 + (m - 0.5) * step;
  const y = v => 200 - v * (180 / 27);
  let running = 0;
  const totals = costs.map(cost => (running += cost));
  return <figure className="cr-figure" aria-label="Nine bars of cost 1, 2, 3, 1, 5, 1, 1, 1 and 9. Each bar is one write plus copies of the old items. The running total 1, 3, 6, 7, 12, 13, 14, 15, 24 stays below the budget 3m, which reaches 27 at the ninth append.">
    <svg className="cr-svg" viewBox="0 0 370 240" role="img" aria-hidden="true">
      <path className="cr-axis" d={`M${x0} ${y(0)}H${x0 + 9 * step}M${x0} ${y(0)}V${y(27) - 4}`} />
      {[0, 9, 18, 27].map(v => <text key={v} className="cr-tick" x={x0 - 6} y={y(v) + 5} textAnchor="end">{v}</text>)}
      {costs.map((cost, index) => <g key={index}>
        <rect className="cr-bar-write" x={center(index + 1) - 10} y={y(1)} width="20" height={y(0) - y(1)} />
        {cost > 1 && <rect className="cr-bar-copy" x={center(index + 1) - 10} y={y(cost)} width="20" height={y(1) - y(cost)} />}
        <text className="cr-tick" x={center(index + 1)} y="218" textAnchor="middle">{index + 1}</text>
      </g>)}
      <polyline className="cr-line-grey cr-dash" points={costs.map((_, index) => `${center(index + 1)},${y(3 * (index + 1))}`).join(' ')} />
      <polyline className="cr-line-ink" points={totals.map((total, index) => `${center(index + 1)},${y(total)}`).join(' ')} />
      {totals.map((total, index) => <circle key={index} className="cr-dot cr-dot--ink" cx={center(index + 1)} cy={y(total)} r="3" />)}
      <text className="cr-amber-text" x={center(9) + 10} y={y(9) - 8} textAnchor="end">1 + 8 copies</text>
      <text className="cr-amber-text" x={center(5)} y={y(5) - 8} textAnchor="middle">1 + 4</text>
      <text x={center(9) + 16} y={y(27) + 5}>3m = 27</text>
      <text x={center(9) + 16} y={y(24) + 8}>total 24</text>
      <text className="cr-tick" x={x0 + 4.5 * step} y="236" textAnchor="middle">append number m</text>
    </svg>
  </figure>;
}

/** §4: the suffix-sum calls on [3, 1, 4] as a staircase of frames; calls go down, values come back up. */
export function ReturnLadderFigure() {
  const frames = [['suffix(0)', '3 + suffix(1)', 8], ['suffix(1)', '1 + suffix(2)', 5], ['suffix(2)', '4 + suffix(3)', 4], ['suffix(3)', 'no values: 0', 0]];
  const top = 66;
  const gap = 52;
  const boxX = k => 8 + k * 30;
  const boxY = k => top + k * gap;
  const width = 190;
  return <figure className="cr-figure" aria-label="One shared list 3, 1, 4. suffix of 0 calls suffix of 1, which calls suffix of 2, which calls suffix of 3. suffix of 3 returns 0, then 4, 5 and finally 8 come back up to the caller.">
    <svg className="cr-svg" viewBox="0 0 360 270" role="img" aria-hidden="true">
      <Arrowheads id="ladder" />
      <text className="cr-small" x="8" y="14">one shared list</text>
      {[3, 1, 4].map((value, index) => <g key={index}>
        <rect className="cr-cell" x={8 + index * 34} y="22" width="34" height="26" />
        <text className="cr-strong" x={25 + index * 34} y="40" textAnchor="middle">{value}</text>
        <text className="cr-tick" x={25 + index * 34} y="62" textAnchor="middle">{index}</text>
      </g>)}
      <rect className="cr-cell cr-cell--end" x={8 + 3 * 34} y="22" width="34" height="26" />
      <text className="cr-tick" x={25 + 3 * 34} y="40" textAnchor="middle">end</text>
      <text className="cr-tick" x={25 + 3 * 34} y="62" textAnchor="middle">3</text>
      {frames.map(([name, pending, result], k) => <g key={name}>
        <rect className="cr-frame-box" x={boxX(k)} y={boxY(k) + 10} width={width} height="28" />
        <text className="cr-strong" x={boxX(k) + 8} y={boxY(k) + 29}>{name}</text>
        <text x={boxX(k) + 84} y={boxY(k) + 29}>{pending}</text>
        {k < 3 && <path className="cr-line-grey" d={`M${boxX(k) + 12} ${boxY(k) + 38}V${boxY(k + 1) + 24}H${boxX(k + 1) - 2}`} markerEnd="url(#ladder-grey)" />}
        <path className="cr-line-amber" d={k === 0 ? `M${boxX(0) + width - 8} ${boxY(0) + 10}V${boxY(0) - 14}` : `M${boxX(k) + width - 8} ${boxY(k) + 10}V${boxY(k - 1) + 24}H${boxX(k - 1) + width + 2}`} markerEnd="url(#ladder-amber)" />
        <text className="cr-amber-text" x={boxX(k) + width} y={k === 0 ? boxY(0) - 2 : boxY(k - 1) + 29}>returns {result}</text>
      </g>)}
      <text className="cr-small" x="26" y={boxY(0) + 54}>call</text>
    </svg>
  </figure>;
}

/** §6: suffix copies retained at the deepest call of the slicing chain for a four-item list. */
export function SliceStorageFigure() {
  const rows = [4, 3, 2, 1, 0];
  return <figure className="cr-figure" aria-label="At the deepest call the input has 4 reference slots and the retained copies have 3, 2, 1 and 0 slots: 6 additional slots.">
    <svg className="cr-svg" viewBox="0 0 360 196" role="img" aria-hidden="true">
      {rows.map((length, index) => <g key={length}>
        <text x="4" y={22 + index * 36}>{index === 0 ? 'input' : `copy ${index}`}</text>
        {Array.from({ length }, (_, slot) => <rect key={slot} className={index === 0 ? 'cr-cell' : 'cr-cell cr-cell--copy'} x={84 + slot * 30} y={6 + index * 36} width="26" height="24" />)}
        {length === 0 && <rect className="cr-cell cr-cell--end" x="84" y={6 + index * 36} width="26" height="24" />}
        <text className={index === 0 ? '' : 'cr-blue-text'} x="232" y={22 + index * 36}>{length === 1 ? '1 slot' : `${length} slots`}</text>
      </g>)}
    </svg>
  </figure>;
}

const fibonacciHue = { 5: 'cr-node--top', 4: 'cr-node--top', 3: 'cr-node--amber', 2: 'cr-node--blue', 1: 'cr-node--base', 0: 'cr-node--zero' };

/** §7: the naive F(5) call tree (identity hue per index) and the memoized dependency graph. */
export function FibonacciTreeFigure() {
  const tree = fibonacciCallTree(5);
  const column = 21.8;
  const nodeX = node => 26 + node.column * column;
  const nodeY = node => 10 + node.depth * 50;
  const deepest = new Set();
  for (let node = tree.nodes[0]; node; node = node.children.length ? tree.nodes[node.children[0]] : null) deepest.add(node.id);
  const memo = [5, 4, 3, 2, 1, 0];
  const values = { 5: '5 = 3 + 2', 4: '3 = 2 + 1', 3: '2 = 1 + 1', 2: '1 = 1 + 0', 1: '1, base value', 0: '0, base value' };
  const memoY = index => 12 + (5 - index) * 44;
  const memoX = 80;
  return <figure className="cr-figure" aria-label="Naive call tree for F of 5 with 15 calls: F of 3 appears twice, F of 2 three times. The deepest path F5, F4, F3, F2, F1 holds 5 live frames. With memoization only six indices F0 to F5 exist; each non-base index is computed once from its two cached inputs.">
    <p className="cr-panel-title">Naive F(5): 15 calls; repeated F(3) and F(2) subtrees</p>
    <svg className="cr-svg" viewBox="0 0 360 252" role="img" aria-hidden="true">
      {tree.nodes.filter(node => node.parent !== null).map(node => {
        const parent = tree.nodes[node.parent];
        return <path key={node.id} className={deepest.has(node.id) && deepest.has(parent.id) ? 'cr-edge cr-edge--path' : 'cr-edge'} d={`M${nodeX(parent)} ${nodeY(parent) + 24}L${nodeX(node)} ${nodeY(node)}`} />;
      })}
      {tree.nodes.map(node => <g key={node.id} className={`cr-node ${fibonacciHue[node.index]}${deepest.has(node.id) ? ' is-path' : ''}`}>
        {deepest.has(node.id) && <rect className="cr-path-ring" x={nodeX(node) - 23} y={nodeY(node) - 3} width="46" height="30" />}
        <rect x={nodeX(node) - 19} y={nodeY(node)} width="38" height="24" />
        <text x={nodeX(node)} y={nodeY(node) + 17} textAnchor="middle">F({node.index})</text>
      </g>)}
      <text className="cr-small" x="356" y="224" textAnchor="end">outlined: deepest path,</text>
      <text className="cr-small" x="356" y="244" textAnchor="end">5 live frames at most</text>
    </svg>
    <p className="cr-panel-title">Memoized: 6 indices, each non-base one computed once</p>
    <svg className="cr-svg cr-svg--narrow" viewBox="0 0 360 262" role="img" aria-hidden="true">
      <Arrowheads id="memo" />
      {memo.slice(0, 4).map(index => {
        const y = memoY(index);
        const side = index % 2 ? -1 : 1;
        const edge = memoX + side * 30;
        return <g key={index}>
          <path className="cr-line-grey" d={`M${memoX} ${y + 26}V${memoY(index - 1) - 2}`} markerEnd="url(#memo-grey)" />
          <path className="cr-line-grey" d={`M${edge} ${y + 13}C${edge + side * 34} ${y + 13} ${edge + side * 34} ${memoY(index - 2) + 13} ${edge + side * 2} ${memoY(index - 2) + 13}`} markerEnd="url(#memo-grey)" />
        </g>;
      })}
      {memo.map(index => <g key={index} className={`cr-node ${fibonacciHue[index]}`}>
        <rect x={memoX - 30} y={memoY(index)} width="60" height="26" />
        <text x={memoX} y={memoY(index) + 18} textAnchor="middle">F({index})</text>
        <text className="cr-label-plain" x="162" y={memoY(index) + 18}>{values[index]}</text>
      </g>)}
    </svg>
  </figure>;
}
