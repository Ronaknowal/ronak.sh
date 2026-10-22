import { Arrow, CtFigure, Dot, ObjectBox, Region, Tag, ink, useMarkers } from './CategoryTheoryDrawingKit.jsx';
import { structureDrawings } from './CategoryTheoryStructureDrawings.jsx';

// Static drawings for the Category Theory lesson. Interactive drawings live in CategoryTheoryLabs.jsx.

function loopPath(cx, cy, radius, angle, size) {
  // A loop leaving and re-entering a circle around direction `angle` (radians).
  const a1 = angle - 0.42;
  const a2 = angle + 0.42;
  const sx = cx + radius * Math.cos(a1);
  const sy = cy + radius * Math.sin(a1);
  const ex = cx + radius * Math.cos(a2);
  const ey = cy + radius * Math.sin(a2);
  const c1x = cx + (radius + size) * Math.cos(a1 - 0.35);
  const c1y = cy + (radius + size) * Math.sin(a1 - 0.35);
  const c2x = cx + (radius + size) * Math.cos(a2 + 0.35);
  const c2y = cy + (radius + size) * Math.sin(a2 + 0.35);
  return `M${sx} ${sy}C${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`;
}

// C02: divisors of 12 ordered by divisibility, as a category with at most one arrow per pair.
function PreorderCategory() {
  const m = useMarkers();
  const at = { 1: [210, 262], 2: [130, 186], 3: [290, 186], 4: [90, 104], 6: [250, 104], 12: [170, 30] };
  const covers = [[1, 2], [1, 3], [2, 4], [2, 6], [3, 6], [4, 12], [6, 12]];
  const composites = [[1, 4, -90], [1, 6, 0], [1, 12, 0], [2, 12, 0], [3, 12, 90]];
  return <CtFigure id="C02" viewBox="0 0 400 296" maxWidth={460}
    label="Divisors 1, 2, 3, 4, 6 and 12 as objects. Seven solid arrows join a divisor to the next one it divides; five faint arrows are their composites, such as 1 to 12."
    caption="Objects are the divisors of 12; there is one arrow a → b exactly when a divides b. The seven solid arrows are the direct steps; the five faint arrows (1 → 4, 1 → 6, 1 → 12, 2 → 12, 3 → 12) are the composites the definition forces. The six identity arrows a → a, one per object, are not drawn: 6 + 7 + 5 = 18 arrows.">
    {m.defs}
    {composites.map(([a, b, bend]) => <Arrow key={`${a}-${b}`} from={at[a]} to={at[b]} r1={16} r2={18} bend={bend} tone="faint" width={1.2} markers={m} />)}
    {covers.map(([a, b]) => <Arrow key={`${a}-${b}`} from={at[a]} to={at[b]} r1={16} r2={18} markers={m} />)}
    {Object.entries(at).map(([n, [x, y]]) => <Dot key={n} x={x} y={y} r={15} label={n} />)}
  </CtFigure>;
}

// C02b: the four cyclic shifts as one object with loops.
function CyclicGroupCategory() {
  const m = useMarkers();
  const cx = 200;
  const cy = 132;
  return <CtFigure id="C02b" viewBox="0 0 400 262" maxWidth={440}
    label="One object, drawn as a circle labelled signals. Three loops labelled r, r squared and r cubed leave and return to it."
    caption="A monoid as a one-object category: every arrow is a loop. Here the loops are the cyclic shifts of a length-4 signal: r moves every entry one place right (wrapping), r² two places, r³ three, and r⁰ = id does nothing (not drawn). Composing loops adds the shifts modulo 4, so r³ ∘ r² = r¹. Each loop has an inverse loop (r¹ and r³ undo each other), which makes this monoid a group.">
    {m.defs}
    <path d={loopPath(cx, cy, 30, -Math.PI / 2, 120)} fill="none" stroke={ink.amber} strokeWidth="2" markerEnd={m.url('amber')} />
    <path d={loopPath(cx, cy, 30, Math.PI * 0.86, 120)} fill="none" stroke={ink.pale} strokeWidth="1.8" markerEnd={m.url('pale')} />
    <path d={loopPath(cx, cy, 30, Math.PI * 0.14, 120)} fill="none" stroke={ink.pale} strokeWidth="1.8" markerEnd={m.url('pale')} />
    <circle cx={cx} cy={cy} r="30" fill="#171717" stroke={ink.pale} strokeWidth="1.8" />
    <Tag x={cx} y={cy + 5}>signals</Tag>
    <Tag x={cx + 50} y={34} tone="amber" anchor="start">r (generator)</Tag>
    <Tag x={100} y={170} anchor="end">r²</Tag>
    <Tag x={300} y={170} anchor="start">r³</Tag>
    <Tag x={cx} y={248} tone="muted" size="small">composite: r³ ∘ r² = r¹ (shifts add mod 4)</Tag>
  </CtFigure>;
}

// C03: matrices as arrows between dimensions.
function MatrixCategory() {
  const m = useMarkers();
  const xs = [36, 148, 260, 372];
  const labels = ['2', '3', '2', '4'];
  const shapes = ['M₁: 3×2', 'M₂: 2×3', 'M₃: 4×2'];
  return <CtFigure id="C03" viewBox="0 0 408 150" maxWidth={520}
    label="A path of dimensions 2, 3, 2, 4 joined by matrices M1 (3 by 2), M2 (2 by 3) and M3 (4 by 2), and below it one composite arrow from 2 to 4 labelled M3 M2 M1, 4 by 2."
    caption="Objects are dimensions; an arrow n → m is an m×n matrix, so the shapes decide which arrows compose. The path 2 → 3 → 2 → 4 composes to the single arrow M₃M₂M₁, a 4×2 matrix. Grouping (M₃M₂)M₁ or M₃(M₂M₁) gives the same matrix, because matrix multiplication is associative.">
    {m.defs}
    {xs.slice(0, 3).map((x, i) => <Arrow key={i} from={[x, 92]} to={[xs[i + 1], 92]} r1={18} r2={18} label={shapes[i]} labelOffset={24} markers={m} />)}
    <Arrow from={[xs[0], 92]} to={[xs[3], 92]} bend={-90} r1={18} r2={18} tone="amber" label="M₃M₂M₁: 4×2" labelOffset={-10} markers={m} />
    {xs.map((x, i) => <Dot key={i} x={x} y={92} r={17} label={labels[i]} />)}
  </CtFigure>;
}

// C04: a graph with arrows both ways has a path of every length.
function FreeCategory() {
  const m = useMarkers();
  const walk = [40, 112, 184, 256, 328];
  return <CtFigure id="C04" viewBox="0 0 384 196" maxWidth={480}
    label="Top: objects A and B with an arrow f from A to B and an arrow g back. Bottom: the walk A, B, A, B, A using f, g, f, g, which keeps getting longer."
    caption="Above, the graph: f: A → B and g: B → A. Below, one of its paths unrolled. Each composable path is an arrow of the free category, and the path can always be extended by one more step, so there are two paths of every length (one starting at A, one at B) and infinitely many arrows. Only equations we impose, such as g ∘ f = id_A, would identify any of them.">
    {m.defs}
    <Arrow from={[150, 48]} to={[234, 48]} bend={-18} r1={16} r2={16} label="f" markers={m} />
    <Arrow from={[234, 48]} to={[150, 48]} bend={-18} r1={16} r2={16} label="g" labelOffset={-10} markers={m} />
    <Dot x={150} y={48} r={16} label="A" />
    <Dot x={234} y={48} r={16} label="B" />
    {walk.slice(0, 4).map((x, i) => <Arrow key={i} from={[x, 150]} to={[walk[i + 1], 150]} r1={15} r2={15}
      tone="amber" label={i % 2 ? 'g' : 'f'} markers={m} />)}
    {walk.map((x, i) => <Dot key={i} x={x} y={150} r={15} label={i % 2 ? 'B' : 'A'} />)}
    <Tag x={192} y={188} tone="muted" size="small">g ∘ f ∘ g ∘ f : A → A, a path of length 4</Tag>
  </CtFigure>;
}

// C05: a section and a retraction that are not inverse to each other.
function OneSidedInverse() {
  const m = useMarkers();
  return <CtFigure id="C05" viewBox="0 0 420 196" maxWidth={520}
    label="Left: element 0 of the one-element set goes by i to 0 and back by rho to 0. Right: element 1 of the two-element set goes by rho to 0 and then by i to 0, not back to 1."
    caption="i includes {0} into {0, 1}; ρ sends both elements of {0, 1} to 0. Left: ρ ∘ i returns every element of {0} to itself, so ρ ∘ i = id. Right: i ∘ ρ sends 1 to 0, so i ∘ ρ ≠ id. One inverse equation is not enough for an isomorphism; both are needed.">
    {m.defs}
    <Tag x={100} y={22} tone="muted" size="small">ρ ∘ i on {'{0}'}</Tag>
    <Arrow from={[40, 100]} to={[100, 70]} r1={13} r2={13} tone="amber" label="i" markers={m} />
    <Arrow from={[100, 70]} to={[160, 100]} r1={13} r2={13} tone="amber" label="ρ" markers={m} />
    <Arrow from={[100, 130]} to={[160, 100]} r1={13} r2={13} tone="faint" markers={m} />
    <Dot x={40} y={100} label="0" />
    <Dot x={100} y={70} label="0" />
    <Dot x={100} y={130} label="1" />
    <Dot x={160} y={100} label="0" />
    <Tag x={100} y={176} tone="amber">0 ↦ 0: identity</Tag>
    <Tag x={318} y={22} tone="muted" size="small">i ∘ ρ on {'{0, 1}'}</Tag>
    <Arrow from={[258, 130]} to={[318, 100]} r1={13} r2={13} tone="amber" label="ρ" markers={m} />
    <Arrow from={[258, 70]} to={[318, 100]} r1={13} r2={13} markers={m} />
    <Arrow from={[318, 100]} to={[378, 70]} r1={13} r2={13} tone="amber" label="i" markers={m} />
    <Dot x={258} y={70} label="0" />
    <Dot x={258} y={130} label="1" textTone="amber" />
    <Dot x={318} y={100} label="0" />
    <Dot x={378} y={70} label="0" />
    <Dot x={378} y={130} label="1" />
    <Tag x={318} y={176} tone="amber">1 ↦ 0: not the identity</Tag>
  </CtFigure>;
}

// C07: homology of the edge triangle and the filled triangle, with the commuting chain square.
function HomologyFunctor() {
  const m = useMarkers();
  const tri = (ox, filled) => {
    const pts = [[ox + 60, 26], [ox + 14, 104], [ox + 106, 104]];
    return <g>
      <polygon points={pts.map(p => p.join(',')).join(' ')} fill={filled ? '#3a3326' : 'none'} stroke={ink.amber} strokeWidth="2.4" />
      {pts.map(([x, y], i) => <Dot key={i} x={x} y={y} r={9} label={String(i)} />)}
    </g>;
  };
  return <CtFigure id="C07" viewBox="0 0 420 330" maxWidth={520}
    label="Top: a triangle with only its three edges, labelled K, included into the same triangle with its face filled, labelled L. Bottom: a square with C1 of K to C1 of L across the top, boundary maps down both sides, and C0 of K to C0 of L across the bottom."
    caption="Top: the inclusion K → L of the edge triangle into the filled triangle. The amber edge cycle is a nonzero class in H₁(K) but is the boundary of the face in L, so it becomes 0 in H₁(L). Bottom: the inclusion acts on chains in every dimension, and the square commutes, ∂ ∘ c₁ = c₀ ∘ ∂. That equation is what lets the inclusion act on cycles-modulo-boundaries.">
    {m.defs}
    {tri(40, false)}
    {tri(260, true)}
    <Tag x={100} y={130}>K: edges only</Tag>
    <Tag x={320} y={130}>L: face added</Tag>
    <Arrow from={[160, 70]} to={[258, 70]} label="inclusion" markers={m} />
    <ObjectBox x={100} y={196} width={100} label="C₁(K)" />
    <ObjectBox x={320} y={196} width={100} label="C₁(L)" />
    <ObjectBox x={100} y={296} width={100} label="C₀(K)" />
    <ObjectBox x={320} y={296} width={100} label="C₀(L)" />
    <Arrow from={[152, 196]} to={[268, 196]} label="c₁" markers={m} />
    <Arrow from={[152, 296]} to={[268, 296]} label="c₀" markers={m} />
    <Arrow from={[100, 214]} to={[100, 278]} label="∂" labelOffset={12} markers={m} />
    <Arrow from={[320, 214]} to={[320, 278]} label="∂" labelOffset={12} markers={m} />
  </CtFigure>;
}

// C09: a natural transformation is one arrow per object, compatible with every arrow.
function ComponentFamily() {
  const m = useMarkers();
  const rows = [['A', 46], ['B', 146], ['C', 246]];
  return <CtFigure id="C09" viewBox="0 0 400 290" maxWidth={460}
    label="Two columns, F of A, F of B, F of C on the left and G of A, G of B, G of C on the right. Amber arrows eta A, eta B, eta C go across; pale arrows F of f, F of g go down the left and G of f, G of g down the right."
    caption="A natural transformation η: F ⇒ G chooses one component for every object: η_A, η_B, η_C in amber. Each arrow of the source category produces one square (here for f: A → B and g: B → C), and every such square must commute. Checking the top square does not check the bottom one.">
    {m.defs}
    <Tag x={86} y={18} tone="muted" size="small">translate with F</Tag>
    <Tag x={314} y={18} tone="muted" size="small">translate with G</Tag>
    {rows.map(([name, y]) => <g key={name}>
      <ObjectBox x={86} y={y} label={`F(${name})`} />
      <ObjectBox x={314} y={y} label={`G(${name})`} />
      <Arrow from={[134, y]} to={[266, y]} tone="amber" label={`η_${name}`} markers={m} />
    </g>)}
    <Arrow from={[86, 64]} to={[86, 128]} label="F(f)" labelOffset={26} markers={m} />
    <Arrow from={[86, 164]} to={[86, 228]} label="F(g)" labelOffset={26} markers={m} />
    <Arrow from={[314, 64]} to={[314, 128]} label="G(f)" labelOffset={-26} markers={m} />
    <Arrow from={[314, 164]} to={[314, 228]} label="G(g)" labelOffset={-26} markers={m} />
  </CtFigure>;
}

// C10: circular correlation commutes with the cyclic shift; position weighting does not.
function Signal({ x, y, values, tone = 'pale', label, below = false }) {
  const w = 30;
  return <g>
    {values.map((v, i) => <g key={i}>
      <rect x={x + i * w} y={y - 15} width={w} height={30} fill="#171717" stroke={ink[tone]} strokeWidth="1.4" />
      <text x={x + i * w + w / 2} y={y + 5} textAnchor="middle" className="ct-label" fill={ink.text}>{String(v).replace('-', '−')}</text>
    </g>)}
    {label && <Tag x={x + 2 * w} y={below ? y + 34 : y - 22} tone="muted" size="small">{label}</Tag>}
  </g>;
}
function EquivarianceSquare() {
  const m = useMarkers();
  return <CtFigure id="C10" viewBox="0 0 420 262" maxWidth={520}
    label="A square of four signals. Top left x equals 1, 0, 2, minus 1. Top right r x equals minus 1, 1, 0, 2. Bottom left the correlation 1, minus 1, 5, minus 1. Bottom right minus 1, 1, minus 1, 5, reached by both routes."
    caption="The naturality square for the generator r. Cyan dashed: shift first (r x = (−1, 1, 0, 2)), then correlate with kernel (1, 2, −1). Amber: correlate first ((1, −1, 5, −1)), then shift. Both routes end at (−1, 1, −1, 5), so the square commutes. The functor laws then give the squares for r², r³ and r⁰ without further checks.">
    {m.defs}
    <Signal x={14} y={48} values={[1, 0, 2, -1]} label="x" />
    <Signal x={286} y={48} values={[-1, 1, 0, 2]} label="r x" tone="cyan" />
    <Signal x={14} y={214} values={[1, -1, 5, -1]} label="correlate(x)" tone="amber" below />
    <Signal x={286} y={214} values={[-1, 1, -1, 5]} label="both routes" below />
    <Arrow from={[138, 48]} to={[282, 48]} tone="cyan" style="dashed" label="r" markers={m} />
    <Arrow from={[346, 66]} to={[346, 192]} tone="cyan" style="dashed" label="correlate" labelOffset={12} anchor="end" markers={m} />
    <Arrow from={[74, 66]} to={[74, 192]} tone="amber" label="correlate" labelOffset={-12} anchor="start" markers={m} />
    <Arrow from={[138, 214]} to={[282, 214]} tone="amber" label="r" markers={m} />
  </CtFigure>;
}

// C12: the pullback of sensors and technicians over their sites.
function PullbackSquare() {
  const m = useMarkers();
  return <CtFigure id="C12" viewBox="0 0 430 262" maxWidth={540}
    label="A square. Top left the pullback P with four compatible pairs. Top right technicians t0, t1, t2. Bottom left sensors s0, s1, s2. Bottom right sites N and S. P projects to sensors and to technicians, and both map to sites."
    caption="The pullback P of a: Sensors → Sites and b: Technicians → Sites contains exactly the pairs that agree on site: 4 of the 9 sensor–technician pairs. Its projections make the square commute, a ∘ π_A = b ∘ π_B. In database terms it is the join on the site key.">
    {m.defs}
    <rect x={14} y={14} width={160} height={92} rx="6" fill="#171717" stroke={ink.amber} strokeWidth="1.6" />
    <Tag x={94} y={34} tone="amber">P</Tag>
    <Tag x={94} y={58} size="small">(s0, t0)  (s1, t0)</Tag>
    <Tag x={94} y={82} size="small">(s2, t1)  (s2, t2)</Tag>
    <ObjectBox x={340} y={60} width={140} label="t0:N  t1:S  t2:S" />
    <ObjectBox x={94} y={212} width={150} label="s0:N  s1:N  s2:S" />
    <ObjectBox x={340} y={212} width={110} label="N   S" />
    <Tag x={340} y={34} tone="muted" size="small">Technicians</Tag>
    <Tag x={94} y={246} tone="muted" size="small">Sensors</Tag>
    <Tag x={340} y={246} tone="muted" size="small">Sites</Tag>
    <Arrow from={[176, 60]} to={[268, 60]} label="π_B" markers={m} />
    <Arrow from={[94, 108]} to={[94, 192]} label="π_A" labelOffset={20} markers={m} />
    <Arrow from={[340, 78]} to={[340, 192]} label="b" labelOffset={-14} markers={m} />
    <Arrow from={[171, 212]} to={[283, 212]} label="a" markers={m} />
  </CtFigure>;
}

// C13: from node-and-edge drawings to string diagrams, then the interchange law.
function Lane({ x, y, wires, boxes, tone = 'pale' }) {
  // wires: labels of the len(boxes)+1 wire segments; boxes: box labels. Each wire label sits at the
  // middle of its own visible segment, clear of the boxes and of any grouping outline drawn around them.
  const step = LANE_STEP;
  const boxLeft = i => x + 40 + i * step;
  const segment = i => [i === 0 ? x : boxLeft(i - 1) + 30, i < boxes.length ? boxLeft(i) : boxLeft(i - 1) + 30 + 46];
  return <g>
    {wires.map((w, i) => {
      const [from, to] = segment(i);
      return <g key={i}>
        <line x1={from} y1={y} x2={to} y2={y} stroke={ink[tone]} strokeWidth="1.8" />
        <text x={(from + to) / 2} y={y - 7} textAnchor="middle" className="ct-label ct-label--small" fill={ink.muted}>{w}</text>
      </g>;
    })}
    {boxes.map((b, i) => <g key={b}>
      <rect x={boxLeft(i)} y={y - 15} width={30} height={30} rx="4" fill="#171717" stroke={ink[tone]} strokeWidth="1.6" />
      <text x={boxLeft(i) + 15} y={y + 5} textAnchor="middle" className="ct-label" fill={ink.text}>{b}</text>
    </g>)}
  </g>;
}
const LANE_STEP = 84;
// The grouped parallel lanes of C13: lanes A → B → C and X → Y → Z at y1 and y2, outlined by layers or by lanes.
function GroupedLanes({ ox, y1, kind }) {
  const y2 = y1 + 70;
  return <g>
    <Lane x={ox} y={y1} wires={['A', 'B', 'C']} boxes={['f', 'h']} />
    <Lane x={ox} y={y2} wires={['X', 'Y', 'Z']} boxes={['g', 'k']} />
    {kind === 'layers'
      ? [0, 1].map(i => <rect key={i} x={ox + 40 + i * LANE_STEP - 8} y={y1 - 24} width={46} height={118} rx="6" fill="none" stroke={ink.amber} strokeWidth="1.3" strokeDasharray="2 5" />)
      : [y1, y2].map(y => <rect key={y} x={ox + 30} y={y - 30} width={LANE_STEP + 78} height={50} rx="6" fill="none" stroke={ink.amber} strokeWidth="1.3" strokeDasharray="2 5" />)}
    <Tag x={ox + 40 + (LANE_STEP + 30) / 2} y={y1 + 130} size="small" tone="amber">{kind === 'layers' ? '(h ⊗ k) ∘ (f ⊗ g)' : '(h ∘ f) ⊗ (k ∘ g)'}</Tag>
  </g>;
}
function StringDiagrams() {
  const m = useMarkers();
  const n = useMarkers();
  // Narrow composition: the four pictures stacked in one column, each about half the wide drawing's width.
  const narrow = { viewBox: '0 0 236 566', maxWidth: '16em', children: <>
    {n.defs}
    <Arrow from={[26, 34]} to={[106, 34]} r1={13} r2={13} label="f" markers={n} />
    <Arrow from={[106, 34]} to={[186, 34]} r1={13} r2={13} label="g" markers={n} />
    <Dot x={26} y={34} label="A" />
    <Dot x={106} y={34} label="B" />
    <Dot x={186} y={34} label="C" />
    <Tag x={118} y={76} tone="muted">=</Tag>
    <Lane x={18} y={110} wires={['A', 'B', 'C']} boxes={['f', 'g']} />
    <Tag x={118} y={160} tone="muted" size="small">two parallel lanes</Tag>
    <GroupedLanes ox={18} y1={206} kind="layers" />
    <Tag x={118} y={372} tone="muted">=</Tag>
    <GroupedLanes ox={18} y1={418} kind="lanes" />
  </> };
  return <CtFigure id="C13" viewBox="0 0 440 330" maxWidth={560} narrow={narrow}
    label="Top: g after f drawn twice, once as dots A, B, C joined by arrows f and g, once as a string diagram with wires A, B, C and boxes f and g. Bottom: two lanes, f then h above and g then k below, grouped once by vertical layers and once by horizontal lanes, with an equals sign between."
    caption="Top: the same composite g ∘ f in the two conventions. In the earlier drawings objects are dots and arrows are edges; in a string diagram objects are wires and arrows are boxes, read left to right. Then parallel lanes, drawn twice. Grouped by layers (the dotted columns) the picture reads (h ⊗ k) ∘ (f ⊗ g); grouped by lanes (the dotted rows) it reads (h ∘ f) ⊗ (k ∘ g). It is one picture, so the interchange law holds by sliding boxes along their wires.">
    {m.defs}
    <Arrow from={[26, 40]} to={[96, 40]} r1={13} r2={13} label="f" markers={m} />
    <Arrow from={[96, 40]} to={[166, 40]} r1={13} r2={13} label="g" markers={m} />
    <Dot x={26} y={40} label="A" />
    <Dot x={96} y={40} label="B" />
    <Dot x={166} y={40} label="C" />
    <Tag x={204} y={45} tone="muted">=</Tag>
    <Lane x={226} y={40} wires={['A', 'B', 'C']} boxes={['f', 'g']} />
    <Tag x={220} y={106} tone="muted" size="small">parallel work: lanes A → B → C and X → Y → Z</Tag>
    <GroupedLanes ox={14} y1={160} kind="layers" />
    <GroupedLanes ox={234} y1={160} kind="lanes" />
    <Tag x={224} y={200} tone="muted">=</Tag>
  </CtFigure>;
}

// C14: Kleisli composition for Option, drawn as one typed wire through two boxes.
function OptionPipeline() {
  return <CtFigure id="C14" viewBox="0 0 420 96" maxWidth={540}
    label="A wire labelled A enters box f, a wire labelled Option of B leaves it and enters box g star, and a wire labelled Option of C leaves."
    caption="f: A → Option(B) and g: B → Option(C) cannot be joined directly: g expects a B, not an Option(B). The Kleisli composite inserts g★, which accepts an Option(B) and handles both cases as in the table. The wire stays one wire; nothing is copied, and only one case happens on each run."
    after={<table className="ct-case-table"><caption>What g★ does with its input</caption><thead><tr><th scope="col">Input on the Option(B) wire</th><th scope="col">Output on the Option(C) wire</th></tr></thead>
      <tbody><tr><td>None (f failed)</td><td>None, without calling g</td></tr><tr><td>Some(b)</td><td>g(b), which may itself be None</td></tr></tbody></table>}>
    <line x1={20} y1={48} x2={400} y2={48} stroke={ink.pale} strokeWidth="1.8" />
    <rect x={92} y={30} width={40} height={36} rx="4" fill="#171717" stroke={ink.pale} strokeWidth="1.6" />
    <Tag x={112} y={53}>f</Tag>
    <rect x={262} y={30} width={44} height={36} rx="4" fill="#171717" stroke={ink.amber} strokeWidth="1.6" />
    <Tag x={284} y={53} tone="amber">g★</Tag>
    <Tag x={52} y={38} tone="muted" size="small">A</Tag>
    <Tag x={196} y={38} tone="muted" size="small">Option(B)</Tag>
    <Tag x={356} y={38} tone="muted" size="small">Option(C)</Tag>
  </CtFigure>;
}

// C16: the cotangent travels backward through the saved forward points (f = x + 1, g = y², x = 1).
function CotangentLane() {
  const m = useMarkers();
  const n = useMarkers();
  const xs = [50, 210, 370];
  const rows = [64, 170, 276];
  const stations = ['x', 'f(x)', 'g(f(x))'];
  // Narrow composition: the stations run top to bottom, points on the left and cotangents on the right.
  const narrow = { viewBox: '0 0 270 312', maxWidth: '17em', children: <>
    {n.defs}
    <Tag x={50} y={22} tone="muted" size="small">points</Tag>
    <Tag x={150} y={22} tone="muted" size="small">cotangents</Tag>
    {stations.map((name, i) => <Tag key={name} x={100} y={rows[i] - 8} tone="muted" size="small">{name}</Tag>)}
    {rows.slice(0, 2).map(y => <line key={y} x1={68} y1={y} x2={132} y2={y} stroke={ink.faint} strokeDasharray="2 5" strokeWidth="1.3" />)}
    <Arrow from={[50, rows[0]]} to={[50, rows[1]]} r1={16} r2={16} label="f" labelOffset={14} anchor="end" markers={n} />
    <Arrow from={[50, rows[1]]} to={[50, rows[2]]} r1={16} r2={16} label="g" labelOffset={14} anchor="end" markers={n} />
    {[1, 2, 4].map((v, i) => <Dot key={i} x={50} y={rows[i]} r={16} label={String(v)} />)}
    <Arrow from={[150, rows[2]]} to={[150, rows[1]]} r1={16} r2={16} tone="amber" label="× g′(2) = 4" labelOffset={12} anchor="start" markers={n} />
    <Arrow from={[150, rows[1]]} to={[150, rows[0]]} r1={16} r2={16} tone="amber" label="× f′(1) = 1" labelOffset={12} anchor="start" markers={n} />
    {[4, 4, 1].map((v, i) => <Dot key={i} x={150} y={rows[i]} r={16} label={String(v)} tone="amber" />)}
  </> };
  return <CtFigure id="C16" viewBox="0 0 420 176" maxWidth={540} narrow={narrow}
    label="Upper row: points 1, 2, 4 joined left to right by f and g. Lower row: cotangent values 4, 4, 1 joined right to left, multiplying by f prime at 1, which is 1, and g prime at 2, which is 4."
    caption="Forward (pale): the points 1 → 2 → 4 for f(x) = x + 1 then g(y) = y². Backward (amber): an output cotangent q = 1 is multiplied by g′ at the saved point 2, giving 4, then by f′ at 1, giving 4. Each backward step reads the forward point at the same station; without the saved 2, g′ cannot be evaluated.">
    {m.defs}
    {stations.map((name, i) => <Tag key={name} x={xs[i]} y={22} tone="muted" size="small">{name}</Tag>)}
    <Arrow from={[xs[0], 56]} to={[xs[1], 56]} r1={16} r2={16} label="f" markers={m} />
    <Arrow from={[xs[1], 56]} to={[xs[2], 56]} r1={16} r2={16} label="g" markers={m} />
    {[1, 2, 4].map((v, i) => <Dot key={i} x={xs[i]} y={56} r={16} label={String(v)} />)}
    <Arrow from={[xs[2], 130]} to={[xs[1], 130]} r1={16} r2={16} tone="amber" label="× g′(2) = 4" labelOffset={-28} markers={m} />
    <Arrow from={[xs[1], 130]} to={[xs[0], 130]} r1={16} r2={16} tone="amber" label="× f′(1) = 1" labelOffset={-28} markers={m} />
    {[4, 4, 1].map((v, i) => <Dot key={i} x={xs[i]} y={130} r={16} label={String(v)} tone="amber" />)}
    {xs.slice(0, 2).map(x => <line key={x} x1={x} y1={74} x2={x} y2={112} stroke={ink.faint} strokeDasharray="2 5" strokeWidth="1.3" />)}
  </CtFigure>;
}

// C17: two lenses composed; each backward box reads its saved forward input.
function LensComposition() {
  const m = useMarkers();
  const n = useMarkers();
  const box = (x, name, back) => <g>
    <rect x={x} y={34} width={104} height={112} rx="8" fill="none" stroke={ink.faint} strokeWidth="1.3" />
    <Tag x={x + 52} y={26} tone="muted" size="small">{name}</Tag>
    <rect x={x + 30} y={46} width={44} height={28} rx="4" fill="#171717" stroke={ink.pale} strokeWidth="1.5" />
    <Tag x={x + 52} y={65} size="small">fwd</Tag>
    <rect x={x + 30} y={106} width={44} height={28} rx="4" fill="#171717" stroke={ink.amber} strokeWidth="1.5" />
    <Tag x={x + 52} y={125} size="small" tone="amber">{back}</Tag>
    <line x1={x + 18} y1={60} x2={x + 18} y2={120} stroke={ink.faint} strokeDasharray="2 5" strokeWidth="1.3" />
    <line x1={x + 18} y1={120} x2={x + 30} y2={120} stroke={ink.faint} strokeDasharray="2 5" strokeWidth="1.3" />
  </g>;
  // Narrow composition: lens f above lens g; values run down the left column and cotangents up the right.
  const lens = (y, name, back) => <g>
    <rect x={30} y={y} width={200} height={100} rx="8" fill="none" stroke={ink.faint} strokeWidth="1.3" />
    <rect x={66} y={y + 18} width={48} height={30} rx="4" fill="#171717" stroke={ink.pale} strokeWidth="1.5" />
    <Tag x={90} y={y + 38} size="small">fwd</Tag>
    <rect x={146} y={y + 18} width={48} height={30} rx="4" fill="#171717" stroke={ink.amber} strokeWidth="1.5" />
    <Tag x={170} y={y + 38} size="small" tone="amber">{back}</Tag>
    <path d={`M90 ${y + 8}H130V${y + 33}H146`} fill="none" stroke={ink.faint} strokeDasharray="2 5" strokeWidth="1.3" />
    <Tag x={130} y={y + 86} tone="muted" size="small">{name}</Tag>
  </g>;
  const narrow = { viewBox: '0 0 260 376', maxWidth: '17em', children: <>
    {n.defs}
    {lens(60, 'f = x²', '×2x')}
    {lens(214, 'g = y³', '×3y²')}
    <Arrow from={[90, 8]} to={[90, 78]} label="1" labelOffset={12} anchor="end" markers={n} />
    <Arrow from={[90, 108]} to={[90, 232]} label="1" labelAt={0.66} labelOffset={12} anchor="end" markers={n} />
    <Arrow from={[90, 262]} to={[90, 368]} label="1" labelAt={0.72} labelOffset={12} anchor="end" markers={n} />
    <Arrow from={[170, 368]} to={[170, 262]} tone="amber" label="q = 1" labelAt={0.28} labelOffset={12} anchor="start" markers={n} />
    <Arrow from={[170, 232]} to={[170, 108]} tone="amber" label="3" labelAt={0.34} labelOffset={12} anchor="start" markers={n} />
    <Arrow from={[170, 78]} to={[170, 8]} tone="amber" label="6" labelOffset={12} anchor="start" markers={n} />
  </> };
  return <CtFigure id="C17" viewBox="0 0 420 176" maxWidth={540} narrow={narrow}
    label="Two boxes side by side, f equals x squared and g equals y cubed. Upper wires run left to right carrying 1, then 1, then 1. Lower wires run right to left carrying 1, then 3, then 6. A dotted line in each box joins the forward input to the backward step."
    caption="Reverse mode as lens composition, for f(x) = x² then g(y) = y³ at x = 1. Upper wires carry values forward: 1 → 1 → 1. Lower wires carry cotangents back: q = 1 becomes 3 after g's backward step (g′(1) = 3) and 6 after f's (f′(1) = 2). The dotted line inside each lens is the forward value its backward step reads. The composite backward value 6 equals the derivative of x⁶ at 1.">
    {m.defs}
    {box(92, 'lens for f = x²', '×2x')}
    {box(232, 'lens for g = y³', '×3y²')}
    <Arrow from={[30, 60]} to={[120, 60]} label="1" markers={m} />
    <Arrow from={[168, 60]} to={[260, 60]} label="1" markers={m} />
    <Arrow from={[308, 60]} to={[400, 60]} label="1" markers={m} />
    <Arrow from={[400, 120]} to={[308, 120]} tone="amber" label="q = 1" labelAt={0.25} labelOffset={12} markers={m} />
    <Arrow from={[260, 120]} to={[168, 120]} tone="amber" label="3" labelOffset={12} markers={m} />
    <Arrow from={[120, 120]} to={[30, 120]} tone="amber" label="6" labelOffset={12} markers={m} />
  </CtFigure>;
}

// C19: probes into A, changed by precomposition.
function YonedaProbes() {
  const m = useMarkers();
  return <CtFigure id="C19" viewBox="0 0 420 212" maxWidth={520}
    label="Objects Y, X and A from left to right. An arrow e goes from Y to X, an amber probe u goes from X to A, and a dotted amber arrow u after e goes from Y to A."
    caption="An arrow u from X into A, and an arrow e from Y into X. Following e and then u gives the dotted arrow u ∘ e from Y into A.">
    {m.defs}
    <Arrow from={[60, 150]} to={[210, 150]} r1={20} r2={20} label="e" markers={m} />
    <Arrow from={[210, 150]} to={[360, 70]} r1={20} r2={20} tone="amber" label="u" markers={m} />
    <Arrow from={[60, 150]} to={[360, 70]} r1={20} r2={20} bend={-52} tone="amber" style="dotted" label="u ∘ e" labelOffset={-14} markers={m} />
    <Dot x={60} y={150} r={20} label="Y" />
    <Dot x={210} y={150} r={20} label="X" />
    <Dot x={360} y={70} r={20} label="A" />
  </CtFigure>;
}

// C20: the capstone migration, old compatible pairs into new compatible pairs.
function MigrationPairs() {
  const m = useMarkers();
  const cell = 46;
  // filled: compatible pair; reached: image of an old pair (null for the old grid).
  const grid = (ox, rows, cols, filled, reached, title) => <g>
    <Tag x={reached ? 414 : ox + cell} y={22} tone="muted" size="small" anchor={reached ? 'end' : 'middle'}>{title}</Tag>
    {cols.map((c, j) => <Tag key={c} x={ox + j * cell + cell / 2} y={186} size="small">{c}</Tag>)}
    {rows.map((r, i) => <g key={r}>
      <Tag x={ox - 14} y={88 + i * cell} size="small">{r}</Tag>
      {cols.map((c, j) => {
        const unreached = reached && filled[i][j] && !reached[i][j];
        return <rect key={c} x={ox + j * cell + 4} y={64 + i * cell + 4} width={cell - 8} height={cell - 8} rx="4"
          fill={filled[i][j] ? '#3a3326' : '#171717'} stroke={unreached ? ink.pale : filled[i][j] ? ink.amber : ink.faint}
          strokeWidth="1.5" strokeDasharray={unreached ? '4 4' : undefined} />;
      })}
    </g>)}
  </g>;
  return <CtFigure id="C20" viewBox="0 0 420 216" maxWidth={520}
    label="Left grid of old pairs: sensors s0, s1 by technicians t0, t1, with the diagonal compatible. Right grid of new pairs: S0, S1 by T0, T1, all four compatible. Arrows send the two old pairs to the two diagonal new pairs; the two off-diagonal new pairs, outlined with dashes, receive nothing."
    caption="Filled cells are compatible pairs. Before the merge only same-site pairs are compatible: (s0, t0) and (s1, t1). After merging North and South into Region all four new pairs are compatible. The commuting migration sends the two old pairs to (S0, T0) and (S1, T1); the dashed cells (S0, T1) and (S1, T0) are reached by no old pair. The induced map exists but is not surjective.">
    {m.defs}
    {grid(52, ['s0', 's1'], ['t0', 't1'], [[true, false], [false, true]], null, 'old compatible pairs')}
    {grid(292, ['S0', 'S1'], ['T0', 'T1'], [[true, true], [true, true]], [[true, false], [false, true]], 'new compatible pairs')}
    <Arrow from={[75, 66]} to={[315, 66]} bend={-40} tone="amber" markers={m} />
    <Arrow from={[121, 152]} to={[361, 152]} bend={40} tone="amber" markers={m} />
  </CtFigure>;
}

const drawings = {
  C02: PreorderCategory,
  C02b: CyclicGroupCategory,
  C03: MatrixCategory,
  C04: FreeCategory,
  C05: OneSidedInverse,
  C07: HomologyFunctor,
  C09: ComponentFamily,
  C10: EquivarianceSquare,
  C12: PullbackSquare,
  C13: StringDiagrams,
  C14: OptionPipeline,
  C16: CotangentLane,
  C17: LensComposition,
  C19: YonedaProbes,
  C20: MigrationPairs,
  ...structureDrawings
};

export default function Drawing({ id }) {
  const Component = drawings[id];
  if (!Component) throw new Error(`Unknown Category Theory drawing ${id}`);
  return <Component />;
}
