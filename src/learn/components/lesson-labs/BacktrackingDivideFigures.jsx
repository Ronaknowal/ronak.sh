import './backtracking-divide-labs.css';

/* Drawings for Backtracking & Divide-and-Conquer.
   Vocabulary (docs/teaching/algorithms-data-structures/visual-vocabulary.md): array cells are charcoal boxes
   with a sand outline and bold values; tree nodes are circles. Identity hues follow one item across views:
   in the subset lab, input positions 0, 1, 2 are blue, rose and violet; in the permutation tree the two
   equal values are separate occurrences 1₀ (blue) and 1₁ (rose), and 2₂ is violet. The active step has an
   amber outline and tint; cells on the current search path (used cells) have a blue outline; finished or
   emitted cells are dashed and dimmed; a rejected move is a dim dashed line struck with ×.
   Every SVG is at most 340 viewBox units wide, so labels stay at 12 CSS px or more at 390 px with a
   32 px default font. Panels sit in a wrapping row and stack when narrow. No green or olive. */

const cellW = 40;

function Arrowheads({ id }) {
  return <defs>
    <marker id={`${id}-amber`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="bd-head-amber" /></marker>
    <marker id={`${id}-blue`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="bd-head-blue" /></marker>
    <marker id={`${id}-grey`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className="bd-head-grey" /></marker>
  </defs>;
}

function Cross({ x, y, size = 5 }) {
  return <path className="bd-cross" d={`M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`} />;
}

function Check({ x, y }) {
  return <path className="bd-check" d={`M${x - 6} ${y}L${x - 2} ${y + 4}L${x + 6} ${y - 5}`} />;
}

/** §1: alternatives versus pieces. */
export function BranchKindsFigure() {
  const leafX = [42.5, 127.5, 212.5, 297.5];
  const leaves = [[['red', 'rose'], ['blue', 'blue']], [['red', 'rose']], [['blue', 'blue']], [['none', 'dim']]];
  const edge = (x1, y1, x2, y2, label, side) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const offset = 6 + 5 * Math.abs((x2 - x1) / (y2 - y1));
    return <g key={`${x2}-${y2}`}>
      <line className="bd-edge" x1={x1} y1={y1} x2={x2} y2={y2} />
      <text className="t13 is-dim" x={side === 'take' ? mx - offset : mx + offset} y={my + 4} textAnchor={side === 'take' ? 'end' : 'start'}>{label}</text>
    </g>;
  };
  return <figure className="bd-figure" aria-label="Two small trees. In the first, a root asks whether to take red; each child asks whether to take blue; the four leaves are the four configurations red and blue, red only, blue only and none. In the second, the array 3, 1, 2, 1 splits into halves 3, 1 and 2, 1; each half returns one inversion and the parent adds two crossing inversions for a total of four.">
    <div className="bd-panels">
      <div>
        <p className="bd-panel-title">Backtracking: each child is a different candidate</p>
        <svg className="bd-svg" viewBox="0 0 340 196" role="img" aria-hidden="true">
          {edge(170, 38, 85, 88, 'take', 'take')}
          {edge(170, 38, 255, 88, 'skip', 'skip')}
          {[85, 255].map((x, k) => <g key={x}>
            {edge(x, 116, leafX[2 * k], 160, 'take', 'take')}
            {edge(x, 116, leafX[2 * k + 1], 160, 'skip', 'skip')}
          </g>)}
          <rect className="bd-node-box" x="138" y="10" width="64" height="28" rx="4" />
          <text className="t14 is-rose" x="170" y="29" textAnchor="middle">red?</text>
          {[85, 255].map(x => <g key={`n${x}`}><rect className="bd-node-box" x={x - 32} y="88" width="64" height="28" rx="4" /><text className="t14 is-blue" x={x} y="107" textAnchor="middle">blue?</text></g>)}
          {leaves.map((parts, k) => <g key={`leaf${k}`}>
            <rect className="bd-leaf-box" x={leafX[k] - 38} y="160" width="76" height="28" rx="4" />
            <text className="t14" x={leafX[k]} y="179" textAnchor="middle">{parts.map(([word, tone], index) => <tspan key={word} className={`is-${tone}`}>{index ? ' ' : ''}{word}</tspan>)}</text>
          </g>)}
        </svg>
        <p className="bd-panel-note">Four leaves, four complete answers.</p>
      </div>
      <div>
        <p className="bd-panel-title">Divide‑and‑conquer: each child is part of one input</p>
        <svg className="bd-svg" viewBox="0 0 340 196" role="img" aria-hidden="true">
          <Arrowheads id="kinds" />
          <line className="bd-edge" x1="140" y1="42" x2="92" y2="96" />
          <line className="bd-edge" x1="200" y1="42" x2="248" y2="96" />
          {[3, 1, 2, 1].map((value, k) => <g key={`r${k}`}><rect className="bd-cell" x={114 + 28 * k} y="12" width="28" height="30" /><text className="t15 is-bold" x={128 + 28 * k} y="33" textAnchor="middle">{value}</text></g>)}
          {[[3, 1], [2, 1]].map((half, h) => half.map((value, k) => <g key={`h${h}${k}`}><rect className="bd-cell" x={(h ? 227 : 57) + 28 * k} y="96" width="28" height="30" /><text className="t15 is-bold" x={(h ? 241 : 71) + 28 * k} y="117" textAnchor="middle">{value}</text></g>))}
          <text className="t13 is-dim" x="85" y="146" textAnchor="middle">returns 1</text>
          <text className="t13 is-dim" x="255" y="146" textAnchor="middle">returns 1</text>
          <text className="t14" x="170" y="178" textAnchor="middle">parent: 1 + 1 + <tspan className="is-amber">2 crossing</tspan> = 4</text>
        </svg>
        <p className="bd-panel-note">Both halves are needed; the parent combines them.</p>
      </div>
    </div>
    <figcaption>The same recursion machinery, two meanings. In the backtracking tree a child is one more decision toward a candidate answer, and every leaf is an answer. In the divide‑and‑conquer tree a child solves one half of the input, and the parent combines both returned counts with the pairs that cross the split.</figcaption>
  </figure>;
}

/** §4: position-based permutations of [1, 1, 2] spell duplicates; the frequency tree does not. */
export function PermutationTreesFigure() {
  const occ = [{ label: '1₀', value: 1, tone: 'blue' }, { label: '1₁', value: 1, tone: 'rose' }, { label: '2₂', value: 2, tone: 'violet' }];
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const seen = new Set();
  const leafX = k => 28.33 + 56.67 * k;
  const level1X = k => 56.67 + 113.33 * k;
  const ys = [16, 70, 124, 178];
  const fx = [40, 150, 260];
  const freq = [
    { id: 'f1', x: 95, y: ys[1], parent: 'root', value: '1', rest: '1 2' },
    { id: 'f2', x: 260, y: ys[1], parent: 'root', value: '2', rest: '1 1' },
    { id: 'f11', x: fx[0], y: ys[2], parent: 'f1', value: '1', rest: '2' },
    { id: 'f12', x: fx[1], y: ys[2], parent: 'f1', value: '2', rest: '1' },
    { id: 'f21', x: fx[2], y: ys[2], parent: 'f2', value: '1', rest: '1' },
    { id: 'f112', x: fx[0], y: ys[3], parent: 'f11', value: '2', rest: '' },
    { id: 'f121', x: fx[1], y: ys[3], parent: 'f12', value: '1', rest: '' },
    { id: 'f211', x: fx[2], y: ys[3], parent: 'f21', value: '1', rest: '' },
  ];
  const freqRoot = { id: 'root', x: 177.5, y: ys[0] };
  const find = id => id === 'root' ? freqRoot : freq.find(node => node.id === id);
  return <figure className="bd-figure" aria-label="Two permutation trees for the values 1, 1, 2. The position tree treats the two ones as occurrences 1 sub 0 and 1 sub 1; its six leaves spell 112, 121, 112, 121, 211, 211, so three leaves repeat an earlier sequence. The frequency tree branches once per distinct value with a positive remaining count; its three leaves are 112, 121 and 211.">
    <div className="bd-panels">
      <div>
        <p className="bd-panel-title">By input position: six leaves, three repeats</p>
        <svg className="bd-svg" viewBox="0 0 340 236" role="img" aria-hidden="true">
          <circle className="bd-root-dot" cx="170" cy={ys[0]} r="6" />
          {occ.map((item, a) => <g key={`l1${a}`}>
            <line className="bd-edge" x1="170" y1={ys[0] + 6} x2={level1X(a)} y2={ys[1] - 14} />
            <circle className={`bd-occ bd-occ--${item.tone}`} cx={level1X(a)} cy={ys[1]} r="14" />
            <text className={`t14 is-${item.tone}`} x={level1X(a)} y={ys[1] + 5} textAnchor="middle">{item.label}</text>
          </g>)}
          {orders.map((order, k) => {
            const spelled = order.map(index => occ[index].value).join('');
            const repeat = seen.has(spelled);
            seen.add(spelled);
            return <g key={`o${k}`} className={repeat ? 'bd-repeat' : ''}>
              <line className="bd-edge" x1={level1X(order[0])} y1={ys[1] + 14} x2={leafX(k)} y2={ys[2] - 14} />
              <line className="bd-edge" x1={leafX(k)} y1={ys[2] + 14} x2={leafX(k)} y2={ys[3] - 14} />
              {[1, 2].map(depth => <g key={depth}>
                <circle className={`bd-occ bd-occ--${occ[order[depth]].tone}`} cx={leafX(k)} cy={ys[depth + 1]} r="14" />
                <text className={`t14 is-${occ[order[depth]].tone}`} x={leafX(k)} y={ys[depth + 1] + 5} textAnchor="middle">{occ[order[depth]].label}</text>
              </g>)}
              <text className="t15 is-bold" x={leafX(k)} y="214" textAnchor="middle">{order.map((index, place) => <tspan key={place} className={`is-${occ[index].tone}`}>{occ[index].value}</tspan>)}</text>
              {repeat && <text className="t13 is-dim" x={leafX(k)} y="231" textAnchor="middle">repeat</text>}
            </g>;
          })}
        </svg>
      </div>
      <div>
        <p className="bd-panel-title">By remaining count: three leaves, no repeats</p>
        <svg className="bd-svg" viewBox="0 0 340 236" role="img" aria-hidden="true">
          {freq.map(node => { const parent = find(node.parent); return <line key={`e${node.id}`} className="bd-edge" x1={parent.x} y1={parent.y + (node.parent === 'root' ? 6 : 14)} x2={node.x} y2={node.y - 14} />; })}
          <circle className="bd-root-dot" cx={freqRoot.x} cy={ys[0]} r="6" />
          <text className="t13 is-dim" x={freqRoot.x + 14} y={ys[0] + 5}>still available: 1 1 2</text>
          {freq.map(node => <g key={node.id}>
            <circle className={node.value === '2' ? 'bd-occ bd-occ--violet' : 'bd-occ'} cx={node.x} cy={node.y} r="14" />
            <text className={node.value === '2' ? 't14 is-violet' : 't14'} x={node.x} y={node.y + 5} textAnchor="middle">{node.value}</text>
            {node.rest && <text className="t13 is-dim" x={node.x + 20} y={node.y + 5}>{node.rest}</text>}
          </g>)}
          {[['1', '1', '2'], ['1', '2', '1'], ['2', '1', '1']].map((word, k) => <text key={`w${k}`} className="t15 is-bold" x={fx[k]} y="214" textAnchor="middle">{word.map((digit, place) => <tspan key={place} className={digit === '2' ? 'is-violet' : ''}>{digit}</tspan>)}</text>)}
        </svg>
      </div>
    </div>
    <figcaption>Subscripts give input positions. The position tree has a branch for 1₀ and another for 1₁ at every depth, so its six leaves spell only three different sequences; the dimmed leaves marked “repeat” were already produced. The frequency tree chooses a value, not an occurrence: it branches once on 1 while a 1 remains, and the grey numbers beside each node are the values still available. It reaches each distinct sequence exactly once.</figcaption>
  </figure>;
}

function Board({ x0, y0, size, rows, used = [], dim = [], label = true }) {
  return <g>
    {rows.map((row, r) => row.split('').map((letter, c) => {
      const isUsed = used.some(([ur, uc]) => ur === r && uc === c);
      return <g key={`${r}${c}`}>
        <rect className={`bd-cell${isUsed ? ' bd-cell--path' : ''}${dim.some(([dr, dc]) => dr === r && dc === c) ? ' bd-cell--dim' : ''}`} x={x0 + c * size} y={y0 + r * size} width={size} height={size} />
        <text className="t18 is-bold" x={x0 + c * size + size / 2} y={y0 + r * size + size / 2 + 6} textAnchor="middle">{letter}</text>
      </g>;
    }))}
    {label && rows[0].split('').map((_, c) => <text key={`c${c}`} className="t13 is-dim" x={x0 + c * size + size / 2} y={y0 - 7} textAnchor="middle">{c}</text>)}
    {label && rows.map((_, r) => <text key={`r${r}`} className="t13 is-dim" x={x0 - 8} y={y0 + r * size + size / 2 + 5} textAnchor="end">{r}</text>)}
  </g>;
}

/** §5: the ABA witness on [[A, B], [C, A]] and the failed fourth step of ABAB. */
export function WordPathFigure() {
  return <figure className="bd-figure" aria-label="A two by two board with rows A B and C A. The witness for ABA starts at row 0 column 0, moves right to the B at row 0 column 1, then down to the A at row 1 column 1; those three cells are marked used. For ABAB the fourth letter would need a B next to row 1 column 1: the only B, at row 0 column 1, is already used, so that move is struck out, and row 1 column 0 holds C.">
    <svg className="bd-svg" viewBox="0 0 340 176" role="img" aria-hidden="true">
      <Arrowheads id="word" />
      <Board x0={30} y0={26} size={64} rows={['AB', 'CA']} used={[[0, 0], [0, 1], [1, 1]]} />
      <path className="bd-line-blue" d="M74 58H109" markerEnd="url(#word-blue)" />
      <path className="bd-line-blue" d="M118 74V102" markerEnd="url(#word-blue)" />
      <path className="bd-line-dim" d="M140 106V72" markerEnd="url(#word-grey)" />
      <Cross x={140} y={89} />
      <text className="t13 is-blue" x="84" y="50" textAnchor="middle">1</text>
      <text className="t13 is-blue" x="110" y="84" textAnchor="end">2</text>
      <text className="t14 is-bold" x="174" y="44">ABA witness</text>
      <text className="t13" x="174" y="64">blue cells are used</text>
      <text className="t14 is-bold" x="174" y="98">ABAB, 4th letter B</text>
      <text className="t13" x="174" y="118">(0,1) is already used</text>
      <text className="t13" x="174" y="138">(1,0) holds C</text>
      <text className="t13" x="174" y="158">so the search fails</text>
    </svg>
    <figcaption>The search keeps one path and one <em>used</em> set. Steps 1 and 2 extend the path through side‑adjacent cells, so <em>used</em> holds (0,0), (0,1) and (1,1) when ABA is complete. A fourth step back to (0,1) is struck out, because that cell is already on this path.</figcaption>
  </figure>;
}

/** §5: two ABA prefixes reach the same (cell, index) on rows [A, B, X], [B, A, Y]; only one can finish ABABX. */
export function MemoKeyFigure() {
  const size = 44;
  const boards = [
    { x0: 26, title: 'via (0,1)', used: [[0, 0], [0, 1], [1, 1]], prefix: ['M56 74H83', 'M92 83V109'], next: ['M83 118H57'], ok: false, lines: ['next B: (1,0)', 'no unused X next'] },
    { x0: 196, title: 'via (1,0)', used: [[0, 0], [1, 0], [1, 1]], prefix: ['M218 83V109', 'M227 118H253'], next: ['M262 109V83', 'M271 74H297'], ok: true, lines: ['next B: (0,1)', 'then X at (0,2)'] },
  ];
  return <figure className="bd-figure" aria-label="Two copies of a board with rows A B X and B A Y. In the first copy the ABA prefix goes through row 0 column 1; in the second it goes through row 1 column 0. Both end at row 1 column 1 with the next letter at word index 3. The first prefix can only continue to the B at row 1 column 0, which has no unused X beside it, so it fails. The second continues to the B at row 0 column 1 and then the X at row 0 column 2, so it finishes ABABX.">
    <svg className="bd-svg" viewBox="0 0 340 206" role="img" aria-hidden="true">
      <Arrowheads id="memo" />
      {boards.map(board => <g key={board.title}>
        <text className="t14 is-bold" x={board.x0} y="20">{board.title}</text>
        <Board x0={board.x0} y0={52} size={size} rows={['ABX', 'BAY']} used={board.used} />
        {board.prefix.map(d => <path key={d} className="bd-line-blue" d={d} markerEnd="url(#memo-blue)" />)}
        {board.next.map(d => <path key={d} className="bd-line-amber bd-dash" d={d} markerEnd="url(#memo-amber)" />)}
        {board.ok ? <Check x={board.x0 + 126} y={190} /> : <Cross x={board.x0 + 128} y={189} />}
        {board.lines.map((line, k) => <text key={line} className="t13" x={board.x0} y={176 + 18 * k}>{line}</text>)}
      </g>)}
    </svg>
    <figcaption>Both prefixes spell ABA and stop at cell (1,1) with word index 3, so a cache keyed by (cell, index) would treat them as one state. They are not: the first has used the B at (0,1) and must turn to (1,0), whose neighbours are already used; the second can take (0,1) and then the X at (0,2). Blue cells are each prefix’s <em>used</em> set; dashed amber arrows are the attempted continuation.</figcaption>
  </figure>;
}

/** §6: the recursion on [3, 1, 2, 1], each call returning (sorted, count = left + right + crossing). */
export function InversionSplitFigure() {
  const rows = [
    { depth: 0, input: [3, 1, 2, 1], sorted: [1, 1, 2, 3], parts: [1, 1, 2], count: 4 },
    { depth: 1, input: [3, 1], sorted: [1, 3], parts: [0, 0, 1], count: 1 },
    { depth: 2, input: [3], sorted: [3], count: 0 },
    { depth: 2, input: [1], sorted: [1], count: 0 },
    { depth: 1, input: [2, 1], sorted: [1, 2], parts: [0, 0, 1], count: 1 },
    { depth: 2, input: [2], sorted: [2], count: 0 },
    { depth: 2, input: [1], sorted: [1], count: 0 },
  ];
  const w = 22;
  const top = k => 30 + k * 32;
  const x0 = depth => 14 + depth * 22;
  const parentOf = k => { for (let p = k - 1; p >= 0; p--) if (rows[p].depth === rows[k].depth - 1) return p; return -1; };
  return <figure className="bd-figure" aria-label="The recursion on 3, 1, 2, 1 drawn as an indented tree. Leaves return their one value and count 0. The call on 3, 1 returns 1, 3 with count 0 plus 0 plus 1 crossing, which is 1. The call on 2, 1 returns 1, 2 with count 1. The root returns 1, 1, 2, 3 with count 1 plus 1 plus 2 crossing, which is 4.">
    <svg className="bd-svg" viewBox="0 0 340 254" role="img" aria-hidden="true">
      <Arrowheads id="split" />
      <text className="t13 is-dim" x="14" y="16">call on region</text>
      <text className="t13 is-dim" x="146" y="16">returns sorted</text>
      <text className="t13 is-dim" x="246" y="16">count</text>
      {rows.map((row, k) => {
        const parent = parentOf(k);
        const y = top(k);
        const end = x0(row.depth) + row.input.length * w;
        return <g key={k}>
          {parent >= 0 && <path className="bd-tree-link" d={`M${x0(rows[parent].depth) + 8} ${top(parent) + 24}V${y + 12}H${x0(row.depth)}`} />}
          {row.input.map((value, i) => <g key={`i${i}`}><rect className="bd-cell" x={x0(row.depth) + i * w} y={y} width={w} height="24" /><text className="t14 is-bold" x={x0(row.depth) + i * w + w / 2} y={y + 17} textAnchor="middle">{value}</text></g>)}
          <path className="bd-line-grey" d={`M${end + 5} ${y + 12}H140`} markerEnd="url(#split-grey)" />
          {row.sorted.map((value, i) => <g key={`s${i}`}><rect className="bd-cell bd-cell--out" x={146 + i * w} y={y} width={w} height="24" /><text className="t14 is-bold" x={146 + i * w + w / 2} y={y + 17} textAnchor="middle">{value}</text></g>)}
          <text className="t14" x="246" y={y + 17}>{row.parts ? <>{row.parts[0]} + {row.parts[1]} + <tspan className="is-amber">{row.parts[2]}</tspan> = {row.count}</> : row.count}</text>
        </g>;
      })}
    </svg>
    <figcaption>Each call returns its region sorted and its inversion count. A count is wholly‑left + wholly‑right + <span className="bd-amber-text">crossing</span>: the first two come back from the children, and only the amber crossing term is new work at that call. The root's crossing pairs are 3 with the later 1 and 3 with the 2.</figcaption>
  </figure>;
}

/** §6: one merge of [2, 6, 8] and [1, 5, 7]; each emitted right head settles middle − left pairs at once. */
export function CrossingMergeFigure() {
  const left = [2, 6, 8];
  const right = [1, 5, 7];
  const events = [
    { title: '1 is smaller than the left head 2', head: 0, i: 0, emittedLeft: 0, emittedRight: 0 },
    { title: '2 was emitted; now 5 < left head 6', head: 1, i: 1, emittedLeft: 1, emittedRight: 1 },
    { title: '6 was emitted; now 7 < left head 8', head: 2, i: 2, emittedLeft: 2, emittedRight: 2 },
  ];
  const cx = k => 64 + 46 * k;
  const block = 122;
  return <figure className="bd-figure" aria-label="Three moments in the merge of sorted halves 2, 6, 8 and 1, 5, 7. First, right head 1 is smaller than left head 2, so lines join 1 to 2, 6 and 8: add 3, which is middle minus left with left equal to 0. Second, after 2 is emitted, right head 5 is smaller than 6, so lines join 5 to 6 and 8: add 2. Third, after 6 is emitted, right head 7 is smaller than 8: add 1. The merged output is 1, 2, 5, 6, 7, 8 and the crossing count is 3 plus 2 plus 1, which is 6.">
    <svg className="bd-svg" viewBox="0 0 340 430" role="img" aria-hidden="true">
      {events.map((event, e) => {
        const y0 = e * block;
        return <g key={e}>
          <text className="t14 is-bold" x="8" y={y0 + 16}>{e + 1}. {event.title}</text>
          <text className="t13 is-dim" x="8" y={y0 + 48}>left</text>
          <text className="t13 is-dim" x="8" y={y0 + 104}>right</text>
          {left.map((value, k) => <g key={`l${k}`}>
            <rect className={`bd-cell${k < event.emittedLeft ? ' bd-cell--done' : k >= event.i ? ' bd-cell--partner' : ''}`} x={cx(k) - cellW / 2} y={y0 + 26} width={cellW} height="30" />
            <text className={`t15 is-bold${k < event.emittedLeft ? ' is-faint' : ''}`} x={cx(k)} y={y0 + 47} textAnchor="middle">{value}</text>
          </g>)}
          {left.slice(event.i).map((value, k) => <line key={`a${value}`} className="bd-line-amber" x1={cx(event.head)} y1={y0 + 82} x2={cx(event.i + k)} y2={y0 + 56} />)}
          {right.map((value, k) => <g key={`r${k}`}>
            <rect className={`bd-cell${k < event.emittedRight ? ' bd-cell--done' : k === event.head ? ' bd-cell--active' : ''}`} x={cx(k) - cellW / 2} y={y0 + 82} width={cellW} height="30" />
            <text className={`t15 is-bold${k < event.emittedRight ? ' is-faint' : k === event.head ? ' is-amber' : ''}`} x={cx(k)} y={y0 + 103} textAnchor="middle">{value}</text>
          </g>)}
          <text className="t14 is-amber" x="194" y={y0 + 76}>+{left.length - event.i} = middle − left</text>
          <text className="t13 is-dim" x="194" y={y0 + 96}>middle = 3, left = {event.i}</text>
        </g>;
      })}
      <text className="t13 is-dim" x="8" y="391">output</text>
      {[1, 2, 5, 6, 7, 8].map((value, k) => <g key={`o${k}`}><rect className="bd-cell bd-cell--out" x={76 + 34 * k - 16} y="372" width="32" height="28" /><text className="t14 is-bold" x={76 + 34 * k} y="391" textAnchor="middle">{value}</text></g>)}
      <text className="t14" x="8" y="424">crossing = 3 + 2 + 1 = <tspan className="is-amber is-bold">6</tspan></text>
    </svg>
    <figcaption>Each panel is one moment in the merge; dashed cells are already in the output. When the amber right head is smaller than the left head, the left half is sorted, so it is also smaller than every remaining left value: the amber lines are exactly the pairs it settles, counted at once as middle − left, where left is the index of the left head. When the left head is smaller or equal, it is emitted and adds nothing.</figcaption>
  </figure>;
}
