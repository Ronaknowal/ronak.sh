import { Mechanism, Plane, Mark, Line, Arrow, VectorView, Matrix, Readout, DataTable, Key, ink, fmt } from './SecondOrderReadingPrimitives.jsx';

export function S62() {
  return <Mechanism id="S62" label="Dense storage and retained pairs occupy different actual areas"><p>At d = 10,000 and m = 10, a dense inverse uses d² entries; ten pairs use 2md.</p><div className="so-storage-area" role="img" aria-label="The highlighted strip occupies one five-hundredth of the dense area; each background grid band groups ten such strips"><span /></div><Key items={[["Dense: 100,000,000 entries", ink.muted, '□'], ['Ten pairs: 200,000 entries, exactly 1/500 of dense', ink.cyan, '━']]} /><p className="so-operation">Highlighted strip → 50× vertical magnification below</p><div className="so-storage-detail" role="img" aria-label="The highlighted pair-storage strip enlarged fifty times vertically" /><Readout rows={[["Dense float64 bytes", '800,000,000 = 800 decimal MB'], ['Pair float64 bytes', '1,600,000 = 1.6 decimal MB']]} /><figcaption>The diagram compares entry counts. The expanded strip changes only drawing scale; auxiliary vectors and implementation overhead are excluded from these two counts.</figcaption></Mechanism>;
}
function CountGrid({ name, rows, columns, selectedRow, selectedColumn, selectedCell, contraction, products }) {
  const colours = [ink.cyan, ink.amber, ink.violet], shapes = ['●', '■', '▲'];
  return <div className="so-count-object"><p className="so-object-label">{name} · {rows} × {columns}</p><div className="so-count-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} role="img" aria-label={`${name}: ${rows} rows, ${columns} columns; ${rows * columns} addresses${products ? `, ${products} scalar multiplications at each output address` : ''}`}>
    {Array.from({ length: rows }, (_, i) => Array.from({ length: columns }, (_, j) => {
      const selected = selectedRow === i || selectedColumn === j || (selectedCell?.[0] === i && selectedCell?.[1] === j);
      const k = contraction === 'row' ? j : i;
      return <span key={`${i}-${j}`} data-address={`${i + 1},${j + 1}`} className={selected ? 'so-count-selected' : undefined} style={{ color: selected && contraction ? colours[k] : ink.neutral }}><span>{contraction && selected ? shapes[k] : '·'}</span><span>{products ? `${products} ×` : `${i + 1},${j + 1}`}</span></span>;
    }))}
  </div></div>;
}
function ContractTerms({ side }) {
  const left = side === 'left', indices = left ? [1, 2, 3] : [1, 2];
  const colours = [ink.cyan, ink.amber, ink.violet], shapes = ['●', '■', '▲'];
  return <div className="so-contract-terms" aria-label={left ? 'U row 2 column 1 is A21 times G11 plus A22 times G21 plus A23 times G31' : 'D row 2 column 2 is U21 times B12 plus U22 times B22'}>{indices.map((k, i) => <div key={k} className="so-contract-term"><span style={{ color: colours[i] }}>{shapes[i]} {left ? `A₂${['₁', '₂', '₃'][i]}` : `U₂${['₁', '₂'][i]}`}</span><span>×</span><span style={{ color: colours[i] }}>{shapes[i]} {left ? `G${['₁', '₂', '₃'][i]}₁` : `B${['₁', '₂'][i]}₂`}</span><span>{i < indices.length - 1 ? '+' : left ? '= U₂₁' : '= D₂₂'}</span></div>)}</div>;
}
export function S63() {
  return <Mechanism id="S63" label="Contracted coordinates explain factor storage and two-sided multiplication work">
    <p>For a 3 × 2 parameter array W and gradient G, the row statistic L stores 3 × 3 entries and the column statistic R stores 2 × 2. Each cell below is one address, not a zero curvature value.</p>
    <div className="so-columns"><CountGrid name="W and G each" rows={3} columns={2} /><CountGrid name="Stored L" rows={3} columns={3} /><CountGrid name="Stored R" rows={2} columns={2} /><CountGrid name="Dense flattened statistic" rows={6} columns={6} /></div>
    <p className="so-operation">Stored factors: 9 + 4 = 13 entries · dense: 6 × 6 = 36 entries</p>
    <p>Call the already formed left and right operators A and B. Their entries need not equal L and R. First form U = AG, then D = UB. Follow one output address of each multiplication.</p>
    <div className="so-columns"><CountGrid name="A: selected row 2" rows={3} columns={3} selectedRow={1} contraction="row" /><CountGrid name="G: selected column 1" rows={3} columns={2} selectedColumn={0} contraction="column" /></div>
    <Key items={[["contracted coordinate k=1", ink.cyan, '●'], ['k=2', ink.amber, '■'], ['k=3', ink.violet, '▲'], ['Selected row / column: pale outline', ink.neutral, '□']]} />
    <ContractTerms side="left" />
    <div className="so-columns"><CountGrid name="U = AG: six output addresses" rows={3} columns={2} selectedCell={[1, 0]} products={3} /><div><p>Each row of A meets each column of G. Three products make each output entry.</p><p className="so-operation">3 contracted entries × 6 outputs = 18 multiplications</p><p>In general: m × (mn) = m²n.</p></div></div>
    <div className="so-columns"><CountGrid name="U: selected row 2" rows={3} columns={2} selectedRow={1} contraction="row" /><CountGrid name="B: selected column 2" rows={2} columns={2} selectedColumn={1} contraction="column" /></div>
    <ContractTerms side="right" />
    <div className="so-columns"><CountGrid name="D = UB: six output addresses" rows={3} columns={2} selectedCell={[1, 1]} products={2} /><div><p>Each row of U meets each column of B. Two products make each output entry.</p><p className="so-operation">2 contracted entries × 6 outputs = 12 multiplications</p><p>In general: n × (mn) = mn².</p></div></div>
    <Readout rows={[["Factored statistic entries", '3² + 2² = 13'], ['Dense flattened statistic entries', '(3 × 2)² = 36'], ['Two product multiplication count', '18 + 12 = 30']]} /><DataTable label="Symbolic size comparison" columns={['Operation', 'Declared leading size']} rows={[["Dense statistic storage", 'm²n²'], ['Two statistic storage', 'm²+n²'], ['Dense eigendecomposition', 'O((mn)³)'], ['Two eigendecompositions', 'O(m³+n³)'], ['Two-sided multiplication', 'O(m²n+mn²)']]} /><figcaption>Contracted-coordinate colour and shape connect matching factors; the pale outline selects an address without changing its identity. Storage counts exclude intermediate arrays, and multiplication counts exclude additions and factor construction. These are symbolic operation counts, not elapsed-time measurements.</figcaption>
  </Mechanism>;
}
export function S64() {
  return <Mechanism id="S64" label="An HVP maps an input vector into gradient change without requiring a stored Hessian"><div className="so-columns"><VectorView label="Input v, in parameter coordinates" domain={[-3.5, 3.5]} vectors={[{ end: [1, -1], colour: ink.cyan, shape: 'circle', label: 'v' }]} /><VectorView label="Output Hv, in gradient coordinates" domain={[-3.5, 3.5]} vectors={[{ end: [3, -1], colour: ink.amber, shape: 'square', label: 'Hv' }]} /></div><p className="so-operation">v → directional derivative of ∇f → Hv</p><Matrix label="Small visible oracle H; a large HVP need not store this array" values={[[4, 1], [1, 2]]} /><DataTable label="Quadratic gradient difference" columns={['Input', 'Exact result']} rows={[["∇f(x+h v)−∇f(x)", 'h(3, −1)'], ['Divide by nonzero h', '(3, −1)'], ['H(1, −1)', '(3, −1)']]} /><figcaption>For this quadratic the difference is exact in arithmetic. A general smooth objective uses the directional-derivative limit; finite differences also have numerical error.</figcaption></Mechanism>;
}
export function S65() {
  const d = [[0, 0], [-15 / 22, -5 / 22], [-5 / 7, -1 / 7]];
  return <Mechanism id="S65" label="Two conjugate searches solve a two dimensional SPD system"><div className="so-columns"><Plane label="Solution iterates d, parameter units" domain={[-.8, .1]}>{map => <><Line points={d} map={map} colour={ink.cyan} />{d.map((point, i) => <Mark key={i} point={point} map={map} colour={ink.cyan} shape={i === 2 ? 'triangle' : 'circle'} hollow={i === 0} />)}</>}</Plane><VectorView label="Equation residuals; separate gradient units" domain={[-3.2, .3]} vectors={[{ end: [-3, -1], colour: ink.amber, shape: 'square', label: 'r₀' }, { end: [-1 / 22, 3 / 22], colour: ink.violet, shape: 'diamond', label: 'r₁' }, { end: [0, 0], colour: ink.neutral, shape: 'triangle', label: 'r₂' }]} /></div><p className="so-operation">Current p → HVP Hp → α → update d and r → β → next p</p><DataTable label="Exact operation ledger; fractions retain exact arithmetic" columns={['Quantity', 'Iteration 0', 'Iteration 1']} rows={[["r", '(−3, −1)', '(−1/22, 3/22)'], ['p', '(−3, −1)', '(−25/484, 65/484)'], ['Hp', '(−13, −5)', '(−35/484, 105/484)'], ['α = rᵀr/(pᵀHp)', '5/22', '22/35'], ['Next d', '(−15/22, −5/22)', '(−5/7, −1/7)'], ['Next r', '(−1/22, 3/22)', '(0, 0)'], ['β = (next r)ᵀ(next r)/(rᵀr)', '1/484', 'stop']]} /><Readout rows={[["Conjugacy p₀ᵀHp₁", '0'], ['H d₂', '(−3, −1) = b']]} /><figcaption>H=[[4,1],[1,2]], b=(−3,−1). The hollow initial point, intermediate circle and final triangle distinguish solution states. This exact two-dimensional example is separate from the programme's six-parameter run.</figcaption></Mechanism>;
}
export function S66() {
  return <Mechanism id="S66" label="Weak curvature makes residual small while parameter error remains large"><div className="so-columns"><VectorView label="Parameter error, parameter units" domain={[-1.2, 1.2]} vectors={[{ end: [0, 1], colour: ink.amber, shape: 'square', label: 'desired minus candidate' }]} /><VectorView label="Residual, equation units; overview" domain={[-1.2, 1.2]} vectors={[{ end: [0, .001], colour: ink.amber, shape: 'square', label: 'H times error' }]} /></div><p className="so-operation">Residual arrow → 1,000× coordinate magnification below</p><VectorView label="Residual detail; equation units, not parameter units" domain={[-.0012, .0012]} vectors={[{ end: [0, .001], colour: ink.amber, shape: 'square', label: 'same residual' }]} /><Matrix label="Weak vertical curvature" values={[[1, 0], [0, .001]]} /><Readout rows={[["Candidate / desired solution", '(0,0) / (0,1)'], ['Right side b', '(0,.001)'], ['Residual norm', '.001'], ['Parameter error norm', '1'], ['Condition number', '1,000']]} /><figcaption>The square and amber colour keep the weak vertical direction identifiable. Separate units and the stated magnification prevent equal screen lengths from implying equal numerical norms.</figcaption></Mechanism>;
}
function CallLane({ groups, finalCheck = true, label }) {
  const gap = 18, groupGap = 12, r = 5;
  let x = 10;
  const placed = groups.map(count => { const from = x; const dots = Array.from({ length: count }, (_, i) => from + 8 + i * gap); x = from + 16 + (count - 1) * gap + groupGap; return { from, to: x - groupGap, dots }; });
  const finalX = x + 8, width = Math.max(300, (finalCheck ? finalX + 18 : x) + 4);
  return <svg viewBox={`0 0 ${width} 42`} role="img" aria-label={label}>
    {placed.map((g, i) => <g key={i}><path d={`M${g.from},8V4H${g.to}V8`} fill="none" stroke="#94928d" strokeWidth="1.4" />{g.dots.map(cx => <circle key={cx} cx={cx} cy={22} r={r} fill={ink.cyan} />)}</g>)}
    {finalCheck && <circle cx={finalX} cy={22} r={r} fill="#121212" stroke={ink.amber} strokeWidth="2" />}
    <path d={`M4,36H${width - 4}`} stroke="#55534e" strokeWidth="1" strokeDasharray="3 4" />
  </svg>;
}
export function S67() {
  return <Mechanism id="S67" label="What one optimizer call and one gradient update each cost in evaluations">
    <div className="so-calls">
      <div><p className="so-object-label">L-BFGS: each bracket is one iteration inside a single optimizer.step(closure) call</p><CallLane groups={[2, 1, 3, 1, 2]} label="L-BFGS lane: five brackets holding 2, 1, 3, 1 and 2 closure evaluations, then one final check; trial counts are illustrative" /></div>
      <div><p className="so-object-label">Gradient descent: each bracket is one update, which needs exactly one evaluation</p><CallLane groups={[1, 1, 1, 1, 1, 1, 1, 1, 1]} label="Gradient descent lane: nine brackets of one evaluation each, then one final check" /></div>
    </div>
    <Key items={[['one objective/gradient evaluation (one closure call)', ink.cyan, '●'], ['independent final check, also counted', ink.amber, '○'], ['bracket: one iteration or update', ink.muted, '⌐']]} />
    <figcaption>The pattern of trials inside each L-BFGS bracket is illustrative: a line search tries as many points as it needs, so the real numbers come only from a counter inside the closure. The measurement is the number of dots in each lane, not the number of brackets, and neither is elapsed time.</figcaption>
  </Mechanism>;
}

const routeGlyphs = {
  newton: <>{Array.from({ length: 25 }, (_, k) => <rect key={k} x={24 + (k % 5) * 9.6} y={6 + Math.floor(k / 5) * 10} width="9.6" height="10" fill="#3a3733" stroke="#94928d" strokeWidth=".8" />)}</>,
  lbfgs: <>{[0, 1, 2].map(k => <g key={k}><rect x={6 + k * 30} y="8" width="26" height="30" fill="none" stroke="#94928d" strokeWidth="1" /><path d={`M${11 + k * 30},33L${21 + k * 30},15`} stroke={ink.neutral} strokeWidth="2" /><path d={`M${17 + k * 30},34L${29 + k * 30},24`} stroke={ink.neutral} strokeWidth="2" strokeDasharray="3 2" /></g>)}<path d="M84,50C70,62 26,62 12,50" fill="none" stroke={ink.muted} strokeWidth="1.6" /><path d="M12,50l7,1l-4,5z" fill={ink.muted} /></>,
  natural: <>{[0, 1, 2].map(k => <rect key={k} x={14 + k * 6} y={4 + k * 6} width="36" height="36" fill="#2a2926" stroke="#77716a" strokeWidth=".8" />)}<path d="M58,26H66" stroke={ink.neutral} strokeWidth="1.6" />{Array.from({ length: 16 }, (_, k) => <rect key={k} x={70 + (k % 4) * 6} y={14 + Math.floor(k / 4) * 6} width="6" height="6" fill="#3a3733" stroke="#94928d" strokeWidth=".6" />)}</>,
  kfac: <>{Array.from({ length: 9 }, (_, k) => <rect key={k} x={8 + (k % 3) * 10} y={14 + Math.floor(k / 3) * 10} width="10" height="10" fill="#3a3733" stroke="#94928d" strokeWidth=".8" />)}<circle cx="48" cy="29" r="6" fill="none" stroke={ink.neutral} strokeWidth="1.4" /><path d="M43.8,24.8L52.2,33.2M52.2,24.8L43.8,33.2" stroke={ink.neutral} strokeWidth="1.4" />{Array.from({ length: 4 }, (_, k) => <rect key={k} x={62 + (k % 2) * 10} y={19 + Math.floor(k / 2) * 10} width="10" height="10" fill="#3a3733" stroke="#94928d" strokeWidth=".8" />)}</>,
  shampoo: <>{Array.from({ length: 4 }, (_, k) => <rect key={`l${k}`} x={4 + (k % 2) * 9} y={20 + Math.floor(k / 2) * 9} width="9" height="9" fill="#3a3733" stroke="#94928d" strokeWidth=".8" />)}{Array.from({ length: 6 }, (_, k) => <rect key={`g${k}`} x={30 + (k % 3) * 9} y={20 + Math.floor(k / 3) * 9} width="9" height="9" fill="#20323a" stroke={ink.cyan} strokeWidth=".8" />)}{Array.from({ length: 9 }, (_, k) => <rect key={`r${k}`} x={64 + (k % 3) * 9} y={15 + Math.floor(k / 3) * 9} width="9" height="9" fill="#3a3733" stroke="#94928d" strokeWidth=".8" />)}</>,
  muon: <><ellipse cx="22" cy="30" rx="18" ry="7" fill="none" stroke={ink.muted} strokeWidth="1.6" strokeDasharray="4 3" /><path d="M44,30H56" stroke={ink.neutral} strokeWidth="1.6" /><path d="M56,30l-6,-4v8z" fill={ink.neutral} /><circle cx="76" cy="30" r="14" fill="none" stroke={ink.neutral} strokeWidth="1.8" /></>
};
const routes = [
  ['newton', 'Newton', 'solves H d = −g with the loss Hessian', 'stores H, a dense d × d grid: d² entries'],
  ['lbfgs', 'L-BFGS', 'runs the two-loop recursion over m recent (s, y) pairs', 'stores m pairs: 2md entries, no matrix'],
  ['natural', 'Natural gradient', 'solves F d = −g, with F the model average of score scoreᵀ', 'stores F, if formed: d² entries'],
  ['kfac', 'K-FAC', 'applies (A ⊗ S)⁻¹ to a layer as two small solves', 'stores A and S: n² + m² entries for an m × n layer'],
  ['shampoo', 'Shampoo', 'multiplies L⁻¹ᐟ⁴ G R⁻¹ᐟ⁴, a sandwich around the gradient matrix', 'stores L and R: m² + n² accumulated entries'],
  ['muon', 'Muon', 'replaces the stretches of the momentum matrix by about one, aiming at the polar factor UVᵀ', 'stores an m × n momentum buffer, no curvature matrix']
];
export function S61A() {
  return <Mechanism id="S61A" label="One gradient enters six methods; each applies different stored information and returns a direction">
    <p className="so-route-source"><svg width="40" height="16" viewBox="0 0 40 16" aria-hidden="true"><path d="M2,8H32" stroke={ink.cyan} strokeWidth="3" /><path d="M38,8l-8,-6v12z" fill={ink.cyan} /></svg>the same gradient g enters every lane</p>
    <ol className="so-route">{routes.map(([key, name, action, storage]) => <li key={key}><svg className="so-route-glyph" viewBox="0 0 96 64" role="img" aria-label={`${name}: ${storage}`}>{routeGlyphs[key]}</svg><p className="so-route-text"><strong>{name}</strong> {action}<span>{storage}</span></p><span className="so-route-out" aria-label="returns a direction d">→ d</span></li>)}</ol>
    <Key items={[['gradient g, shared input', ink.cyan, '━'], ['direction d returned by each lane', ink.amber, '→'], ['grids: stored matrices, drawn to show their shapes', ink.neutral, '▦']]} />
  </Mechanism>;
}
