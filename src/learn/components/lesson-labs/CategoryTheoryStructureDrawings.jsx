import { Arrow, CtFigure, Dot, ObjectBox, Tag, ink, useMarkers } from './CategoryTheoryDrawingKit.jsx';

// Static drawings for the Category Theory lesson, added for the coproduct (§5), stochastic composition (§7),
// the fan-out rule of reverse mode (§8), the Yoneda family (§10) and the failing migration square (§11).
// Colour roles follow CategoryTheoryDrawingKit.jsx: amber is the traced route or result, cyan dashed the
// comparison route or second contribution, pale the fixed structure, faint everything not traced.

// C23: A = B = {x}. The ordinary union merges the two x's; the tagged coproduct keeps them apart.
function CoproductVersusUnion() {
  const m = useMarkers();
  return <CtFigure id="C23" viewBox="0 -6 290 350" maxWidth={380}
    label="Top: A and B each contain one element x, and both land on the single element x of the union. Arrow a sends it to 0 and arrow b to 1, so the union element is asked for 0 or 1. Bottom: the tagged coproduct has two elements, left x and right x; left x goes to 0 by a and right x goes to 1 by b."
    caption="A = {x} and B = {x}, with a: x ↦ 0 (amber) and b: x ↦ 1 (cyan, dashed). Top: in the union both x's are the same element, so a function out of it would have to send that one element to 0 and to 1; no function restricts to both. Bottom: the tagged coproduct A + B keeps (left, x) and (right, x) apart, so a and b combine into exactly one map to {0, 1}.">
    {m.defs}
    <Tag x={160} y={20} tone="muted" size="small">union A ∪ B = {'{x}'}</Tag>
    <Tag x={28} y={36} tone="muted" size="small">A</Tag>
    <Tag x={28} y={142} tone="muted" size="small">B</Tag>
    <Arrow from={[28, 56]} to={[112, 84]} r1={13} r2={30} markers={m} />
    <Arrow from={[28, 112]} to={[112, 84]} r1={13} r2={30} markers={m} />
    <Dot x={28} y={56} r={13} label="x" />
    <Dot x={28} y={112} r={13} label="x" />
    <circle cx={112} cy={84} r={27} fill="none" stroke={ink.pale} strokeWidth="1.3" strokeDasharray="4 4" />
    <Dot x={112} y={84} r={14} label="x" />
    <Tag x={112} y={134}>0 or 1?</Tag>
    <Arrow from={[112, 84]} to={[250, 50]} r1={29} r2={15} tone="amber" label="a" markers={m} />
    <Arrow from={[112, 84]} to={[250, 118]} r1={29} r2={15} tone="cyan" style="dashed" label="b" labelOffset={14} markers={m} />
    <Dot x={250} y={50} r={15} label="0" />
    <Dot x={250} y={118} r={15} label="1" />
    <Tag x={150} y={190} tone="muted" size="small">tagged coproduct A + B</Tag>
    <Tag x={28} y={214} tone="muted" size="small">A</Tag>
    <Tag x={28} y={334} tone="muted" size="small">B</Tag>
    <rect x={62} y={204} width={112} height={122} rx="10" fill="none" stroke={ink.faint} strokeWidth="1.2" />
    <Arrow from={[28, 236]} to={[70, 236]} r1={13} markers={m} />
    <Arrow from={[28, 300]} to={[70, 300]} r1={13} markers={m} />
    <Dot x={28} y={236} r={13} label="x" />
    <Dot x={28} y={300} r={13} label="x" />
    <ObjectBox x={118} y={236} width={96} height={30} label="(left, x)" />
    <ObjectBox x={118} y={300} width={96} height={30} label="(right, x)" />
    <Arrow from={[166, 236]} to={[250, 236]} r2={15} tone="amber" label="a" markers={m} />
    <Arrow from={[166, 300]} to={[250, 300]} r2={15} tone="cyan" style="dashed" label="b" markers={m} />
    <Dot x={250} y={236} r={15} label="0" />
    <Dot x={250} y={300} r={15} label="1" />
  </CtFigure>;
}

// C21: composing the keep-3/4 bit channel with itself. Two routes reach z = 0 from x = 0.
function StochGraph({ cols, rows, m }) {
  const [cx, cy, cz] = cols;
  const [r0, r1] = rows;
  const faint = [[cx, r1, cy, r0], [cx, r1, cy, r1], [cy, r0, cz, r1], [cy, r1, cz, r1]];
  return <g>
    {['X', 'Y', 'Z'].map((name, i) => <Tag key={name} x={cols[i]} y={26} tone="muted">{name}</Tag>)}
    <Tag x={(cx + cy) / 2} y={26} tone="muted" size="small">κ</Tag>
    <Tag x={(cy + cz) / 2} y={26} tone="muted" size="small">λ = κ</Tag>
    {faint.map(([x1, y1, x2, y2]) => <Arrow key={`${x1}${y1}${x2}${y2}`} from={[x1, y1]} to={[x2, y2]} r1={15} r2={16}
      tone="faint" width={1.2} markers={m} />)}
    <Arrow from={[cx, r0]} to={[cy, r0]} r1={15} r2={16} tone="amber" width={2.4} label="3/4" markers={m} />
    <Arrow from={[cy, r0]} to={[cz, r0]} r1={15} r2={16} tone="amber" width={2.4} label="3/4" markers={m} />
    <Arrow from={[cx, r0]} to={[cy, r1]} r1={15} r2={16} tone="cyan" style="dashed" width={1.6} label="1/4"
      labelAt={0.25} labelOffset={14} anchor="end" markers={m} />
    <Arrow from={[cy, r1]} to={[cz, r0]} r1={15} r2={16} tone="cyan" style="dashed" width={1.6} label="1/4"
      labelAt={0.75} labelOffset={14} anchor="start" markers={m} />
    {cols.map((x, i) => [0, 1].map(v => <Dot key={`${i}${v}`} x={x} y={rows[v]} r={15} label={String(v)}
      tone={v === 0 && i !== 1 ? 'amber' : 'pale'} />))}
  </g>;
}
function StochMatrix({ x, y }) {
  const cell = 44;
  const values = [['5/8', '3/8'], ['3/8', '5/8']];
  return <g>
    <Tag x={x - 26} y={y - 8} tone="muted">κλ</Tag>
    {['z = 0', 'z = 1'].map((name, j) => <Tag key={name} x={x + j * cell + cell / 2} y={y - 8} tone="muted" size="small">{name}</Tag>)}
    {['x = 0', 'x = 1'].map((name, i) => <Tag key={name} x={x - 6} y={y + i * cell + 27} tone="muted" size="small" anchor="end">{name}</Tag>)}
    {values.map((row, i) => row.map((v, j) => <g key={`${i}${j}`}>
      <rect x={x + j * cell + 2} y={y + i * cell + 2} width={cell - 4} height={cell - 4} rx="4" fill="#171717"
        stroke={i === 0 && j === 0 ? ink.amber : ink.faint} strokeWidth={i === 0 && j === 0 ? 2 : 1.2} />
      <Tag x={x + j * cell + cell / 2} y={y + i * cell + 27} tone={i === 0 && j === 0 ? 'amber' : 'text'}>{v}</Tag>
    </g>))}
  </g>;
}
function StochasticComposition() {
  const m = useMarkers();
  const n = useMarkers();
  const narrow = { viewBox: '0 0 290 360', maxWidth: '18em', children: <>
    {n.defs}
    <StochGraph cols={[30, 135, 240]} rows={[74, 170]} m={n} />
    <Tag x={145} y={222} tone="amber">9/16 + 1/16 = 5/8</Tag>
    <StochMatrix x={130} y={266} />
  </> };
  return <CtFigure id="C21" viewBox="0 0 440 236" maxWidth={560} narrow={narrow}
    label="Three columns of bit states X, Y and Z, each with 0 and 1. Every state keeps its value with probability 3/4 and flips with probability 1/4 at each stage. From x = 0 the amber route keeps twice, 3/4 times 3/4, and the cyan dashed route flips twice, 1/4 times 1/4; both end at z = 0, summing to 9/16 plus 1/16, which is 5/8. Beside it, the composed matrix with rows 5/8, 3/8 and 3/8, 5/8."
    caption="κ keeps a bit with probability 3/4 and flips it with probability 1/4; λ is the same channel again. From x = 0 two routes end at z = 0: keep twice (amber, 3/4 · 3/4 = 9/16) or flip twice (cyan dashed, 1/4 · 1/4 = 1/16). Composition adds the routes through every middle state y, so (λ ∘ κ)(0 | 0) = 10/16 = 5/8, the outlined cell. Each cell of κλ is row x of κ times column z of λ.">
    {m.defs}
    <StochGraph cols={[40, 150, 260]} rows={[74, 170]} m={m} />
    <Tag x={284} y={79} tone="amber" anchor="start">9/16 + 1/16 = 5/8</Tag>
    <StochMatrix x={334} y={136} />
  </CtFigure>;
}

// C24: prediction = w(wx + b) at w = 2, x = 3, b = 1, loss ½(prediction − 10)². w is used twice.
function FanOutGradient() {
  const m = useMarkers();
  return <CtFigure id="C24" viewBox="0 -8 320 408" maxWidth={400}
    label="Computation graph. w = 2 and x = 3 feed wx = 6; wx and b = 1 feed wx + b = 7; w and wx + b feed the prediction p = 14; p feeds the loss L = 8. Backward values: 4 into p, 28 on the outer use of w, 8 into wx + b, 8 to b and to wx, 24 on the inner use of w. At w the two uses add: 28 + 24 = 52."
    caption="Forward values are in the boxes. Backward, the output cotangent 4 = 14 − 10 reaches the outer use of w (amber) as 4 · 7 = 28 and the sum wx + b as 4 · 2 = 8. The sum passes 8 unchanged to b and to wx, and the inner use of w (cyan, dashed) receives 8 · 3 = 24. Because w was copied to two places, its two backward values add: dL/dw = 52.">
    {m.defs}
    <Tag x={8} y={16} tone="amber" anchor="start">dL/dw = 28 + 24 = 52</Tag>
    <Tag x={316} y={104} tone="muted" size="small" anchor="end">dL/db = 8</Tag>
    <Arrow from={[44, 56]} to={[88, 286]} bend={44} tone="amber" width={2.2} label="28" labelOffset={8} anchor="end" markers={m} />
    <Arrow from={[64, 56]} to={[116, 114]} tone="cyan" style="dashed" width={1.8} label="24" labelOffset={12} anchor="end" markers={m} />
    <Arrow from={[176, 56]} to={[144, 114]} markers={m} />
    <Arrow from={[140, 146]} to={[188, 204]} label="8" labelOffset={12} anchor="end" markers={m} />
    <Arrow from={[282, 146]} to={[222, 204]} label="8" labelOffset={-12} anchor="start" markers={m} />
    <Arrow from={[188, 236]} to={[124, 284]} label="8" labelOffset={-12} anchor="start" markers={m} />
    <Arrow from={[110, 316]} to={[110, 360]} label="4" labelOffset={-12} anchor="start" markers={m} />
    <ObjectBox x={60} y={40} width={68} height={30} label="w = 2" tone="amber" />
    <ObjectBox x={176} y={40} width={68} height={30} label="x = 3" />
    <ObjectBox x={282} y={130} width={68} height={30} label="b = 1" />
    <ObjectBox x={130} y={130} width={80} height={30} label="wx = 6" />
    <ObjectBox x={200} y={220} width={108} height={30} label="wx + b = 7" />
    <ObjectBox x={110} y={300} width={80} height={30} label="p = 14" />
    <ObjectBox x={110} y={376} width={68} height={30} label="L = 8" />
  </CtFigure>;
}

// C22: the Yoneda family for A = B = {0, 1}: every probe v goes to k ∘ v, with k = θ_A(id_A) the swap.
const swap = [1, 0];
function Probe({ x, y, map, tone = 'faint', style = 'solid' }) {
  const domain = map.length === 2 ? [y - 11, y + 11] : map.length === 1 ? [y] : [];
  return <g>
    <rect x={x - 24} y={y - 22} width={48} height={44} rx="5" fill="#171717" stroke={ink[tone]}
      strokeWidth={tone === 'faint' ? 1.2 : 1.8} strokeDasharray={style === 'dashed' ? '5 4' : undefined} />
    {map.map((target, i) => <line key={i} x1={x - 9} y1={domain[i]} x2={x + 8} y2={y + (target ? 11 : -11)}
      stroke={tone === 'faint' ? ink.pale : ink[tone]} strokeWidth="1.4" />)}
    {domain.map(dy => <circle key={dy} cx={x - 12} cy={dy} r={3.4} fill={ink.pale} />)}
    {!map.length && <text x={x - 12} y={y + 5} textAnchor="middle" className="ct-label ct-label--small" fill={ink.muted}>∅</text>}
    {[y - 11, y + 11].map(cy => <circle key={cy} cx={x + 12} cy={cy} r={3.4} fill={ink.pale} />)}
  </g>;
}
function YonedaFamily() {
  const m = useMarkers();
  const xL = 96;
  const xR = 244;
  const groups = [
    { name: 'X = A = {0, 1}', top: 40, probes: [[0, 1], [1, 0], [0, 0], [1, 1]] },
    { name: 'X = {•}', top: 272, probes: [[0], [1]] },
    { name: 'X = ∅', top: 402, probes: [[]] }
  ];
  const rows = groups.flatMap(g => g.probes.map((probe, i) => ({ probe, y: g.top + 36 + i * 50 })));
  const tones = { 0: ['pale', 'amber'], 4: ['cyan', 'amber'] };
  return <CtFigure id="C22" viewBox="0 0 340 466" maxWidth={420}
    label="Two columns of small function pictures: probes of A on the left and probes of B on the right, grouped by their source X, the two-element set, the one-element set and the empty set. Horizontal arrows theta send each probe v to k after v, where k is the swap. The amber arrow sends the identity of A to the swap k. A cyan dashed arrow precomposes the identity with u, the probe picking 0, and theta at the one-element set sends u to the probe picking 1; the amber route precomposes k with u and reaches the same probe."
    caption="Each small picture is one probe, a function from X (left dots) to {0, 1} (right dots, 0 on top). θ is one map per X, drawn as the horizontal arrows. Choose θ_A(id_A) = k, the swap (amber). Naturality for the probe u: {•} → A that picks 0 compares two routes from id_A: precompose with u and then apply θ_• (cyan, dashed), or apply θ_A and then precompose (amber). They must agree, so θ_•(u) = k ∘ u, the probe that picks 1. The same square fixes every other row: θ_X(v) = k ∘ v. Of the 1 · 4 · 256 = 1,024 families of maps, only 4 are natural, one for each choice of k.">
    {m.defs}
    <Tag x={xL} y={18} tone="muted" size="small">Hom(X, A)</Tag>
    <Tag x={xR} y={18} tone="muted" size="small">Hom(X, B)</Tag>
    {groups.map(g => <Tag key={g.name} x={170} y={g.top} tone="muted" size="small">{g.name}</Tag>)}
    {rows.map(({ probe, y }, i) => {
      const [left, right] = tones[i] || ['faint', 'faint'];
      const image = probe.map(v => swap[v]);
      return <g key={i}>
        <Arrow from={[xL + 28, y]} to={[xR - 28, y]} tone={i === 4 ? 'cyan' : i === 0 ? 'amber' : 'faint'}
          style={i === 4 ? 'dashed' : 'solid'} width={i === 0 || i === 4 ? 2 : 1.2} markers={m} />
        <Probe x={xL} y={y} map={probe} tone={left} style={i === 4 ? 'dashed' : 'solid'} />
        <Probe x={xR} y={y} map={image} tone={right} />
      </g>;
    })}
    {[[rows[0].y, 'id_A', 'k', 'θ_A', 'text'], [rows[4].y, 'u', 'k ∘ u', 'θ_•', 'cyan']].map(([y, from, to, name, tone]) => <g key={name}>
      <Tag x={128} y={y - 7} anchor="start" size="small" tone={tone}>{from}</Tag>
      <Tag x={212} y={y - 7} anchor="end" size="small" tone="amber">{to}</Tag>
      <Tag x={170} y={y + 20} size="small" tone={tone === 'text' ? 'amber' : tone}>{name}</Tag>
    </g>)}
    <Arrow from={[68, rows[0].y + 10]} to={[68, rows[4].y - 10]} bend={34} tone="cyan" style="dashed" label="− ∘ u" labelOffset={10} anchor="end" markers={m} />
    <Arrow from={[272, rows[0].y + 10]} to={[272, rows[4].y - 10]} bend={-34} tone="amber" label="− ∘ u" labelOffset={-10} anchor="start" markers={m} />
  </CtFigure>;
}

// C25: the sensor square of the §11 migration at s1, before the repair. The two routes disagree.
function FailingMigrationSquare() {
  const m = useMarkers();
  return <CtFigure id="C25" viewBox="0 0 340 292" maxWidth={420}
    label="A square. Top left the old sensor s1, top right its new identifier S1, bottom left its old site South. Amber route: rename s1 to S1, then look up the new site, Wrong. Cyan dashed route: look up the old site South, then merge it into Region. Wrong is not Region."
    caption="The sensor square of the migration at s1, before the repair. Amber: rename s1 to S1, then look up the new record's site, Wrong. Cyan dashed: look up the old site, South, then merge it into Region. The routes end at different sites, so this square fails at s1; the audit programme below reports the same failure. At s0 both routes give Region, and once S1's site is corrected to Region every square commutes.">
    {m.defs}
    <Tag x={70} y={26} tone="muted" size="small">old sensor</Tag>
    <Tag x={270} y={26} tone="muted" size="small">new sensor</Tag>
    <Tag x={70} y={282} tone="muted" size="small">old site</Tag>
    <Tag x={270} y={282} tone="muted" size="small">new site</Tag>
    <Arrow from={[102, 56]} to={[236, 56]} tone="amber" label="rename" markers={m} />
    <Arrow from={[270, 74]} to={[270, 168]} tone="amber" label="new siteOf" labelOffset={12} anchor="end" markers={m} />
    <Arrow from={[70, 74]} to={[70, 218]} tone="cyan" style="dashed" label="old siteOf" labelOffset={-12} anchor="start" markers={m} />
    <Arrow from={[112, 236]} to={[228, 236]} tone="cyan" style="dashed" label="merge" markers={m} />
    <ObjectBox x={70} y={56} width={60} height={30} label="s1" />
    <ObjectBox x={270} y={56} width={64} height={30} label="S1" tone="amber" />
    <ObjectBox x={70} y={236} width={82} height={30} label="South" style="dashed" tone="cyan" />
    <ObjectBox x={270} y={186} width={82} height={30} label="Wrong" tone="amber" />
    <ObjectBox x={270} y={236} width={82} height={30} label="Region" tone="cyan" style="dashed" />
    <Tag x={270} y={216} tone="text">≠</Tag>
  </CtFigure>;
}

export const structureDrawings = {
  C21: StochasticComposition,
  C22: YonedaFamily,
  C23: CoproductVersusUnion,
  C24: FanOutGradient,
  C25: FailingMigrationSquare
};
