import { Arrow, Bars, Bracket, Canvas, Compare, DistanceChain, Dot, Figure, Label, Line, Panel, Plot, Table, fmt, samples } from './RealAnalysisDrawings.jsx';
import { bernsteinApproximation, bernsteinWeights, dyadicBracket } from '../../data/real-analysis-models.js';
import './real-analysis-figures.css';

const integers = (n, start = 1) => Array.from({ length: n }, (_, i) => start + i);
const linePoints = (values, start = 1) => values.map((y, i) => ({ x: i + start, y }));
const triangle = (n, h) => [{ x: 0, y: 0 }, { x: 1 / n, y: h }, { x: 2 / n, y: 0 }, { x: 1, y: 0 }];
const squareTarget = x => x * x;
const bernsteinValue = (x, n, c) => bernsteinApproximation(n, x, c).approximation;
const POWER_TONES = ['gold', 'rose', 'blue'];
const SUP = { 4: '⁴', 8: '⁸', 16: '¹⁶', 64: '⁶⁴' };
const powerTags = ({ x, y }, h64 = .3) => <>
  <Label x={x(.66)} y={y(.3)} anchor="end" tone="gold">x<tspan dy="-0.45em" fontSize="0.72em">4</tspan></Label>
  <Label x={x(.92) - 3} y={y(.3)} anchor="end" tone="rose" size={12}>x<tspan dy="-0.45em" fontSize="0.72em">16</tspan></Label>
  <line className="ra-stroke leader" x1={x(1.012)} x2={x(h64 ** (1 / 64)) + 3} y1={y(h64)} y2={y(h64)} /><Label x={x(1.016)} y={y(h64) + 5} anchor="start" tone="blue">x<tspan dy="-0.45em" fontSize="0.72em">64</tspan></Label>
</>;

export function SequenceAnatomyFigure() {
  return <Figure job="A01" title="An index selects a value; a tail selects every later index" caption="a_9 = 3.1 sits exactly on the edge of the band, so N = 9 fails the strict test; from N = 10 every term is inside.">
    <Plot label="Terms a_n = 3 + 1/(n+1) with the band 3 ± 1/10 starting at N = 10" domain={[1, 22]} range={[2.9, 3.55]} xLabel="index n" yLabel="a_n = 3 + 1/(n+1)" xTicks={[1, 10, 22]} yTicks={[3, 3.1, 3.5]}
      background={({ x, y, top, bottom, right }) => <><rect className="ra-band" x={x(10)} y={y(3.1)} width={right - x(10)} height={y(2.9) - y(3.1)} /><line className="ra-stroke rose dashed" x1={x(10)} x2={x(10)} y1={top} y2={bottom} /><line className="ra-stroke blue dashed" x1={x(1)} x2={right} y1={y(3)} y2={y(3)} /></>}>
      {({ x, y, right, top, fit }) => <>{integers(20).map(n => <Dot key={n} x={x(n)} y={y(3 + 1 / (n + 1))} tone={n >= 10 ? 'blue' : 'gold'} />)}
        <Arrow x1={x(20)} y1={y(3 + 1 / 21)} x2={x(21.8)} y2={y(3 + 1 / 23)} tone="blue" />
        <Label x={x(10) + 6} y={top + 14} anchor="start" tone="rose">N = 10</Label>
        <Label x={right - 4} y={y(3) + 20} anchor="end" tone="blue">L = 3</Label>
        <Label x={right - 4} y={y(3.1) - 8} anchor="end" tone="blue">band 3 ± 1/10</Label>
        <Label x={x(9) + 4} y={y(3.1) + 24} anchor="end" fit={fit}>a_9 = 3.1</Label></>}
    </Plot>
  </Figure>;
}
export function NegatedTailFigure() {
  return <Figure job="A02" title="Every proposed tail has an odd witness outside the band" caption="Candidate L = 1 with ε_0 = 1/2: after each proposed start N, the next odd index lands at −1, at distance 2 from L.">
    <Plot label="a_n = (−1)^n with the band 1 ± 1/2 and witnesses after N = 4, 8, 12" domain={[1, 16]} range={[-1.5, 1.7]} xLabel="index n" yLabel="a_n = (−1)^n" xTicks={[1, 4, 8, 12, 16]} yTicks={[-1, 0, 1]}
      background={({ x, y, top, bottom }) => <><rect className="ra-band" x={x(1)} y={y(1.5)} width={x(16) - x(1)} height={y(.5) - y(1.5)} />{[4, 8, 12].map(n => <line key={n} className="ra-stroke rose dashed" x1={x(n)} x2={x(n)} y1={top} y2={y(1.55)} />)}</>}>
      {({ x, y, top, right }) => <>{integers(16).map(n => <Dot key={n} x={x(n)} y={y((-1) ** n)} tone={n % 2 ? 'gold' : 'blue'} />)}
        {[5, 9, 13].map(n => <circle key={n} cx={x(n)} cy={y(-1)} r={9} className="ra-stroke rose" fill="none" />)}
        {[4, 8, 12].map(n => <Label key={n} x={x(n) + 4} y={top + 14} anchor="start" tone="rose">{`N = ${n}`}</Label>)}
        <Label x={right - 4} y={y(.5) + 18} anchor="end" tone="blue">band 1 ± 1/2</Label>
        <Label x={x(13) + 12} y={y(-1) - 12} anchor="start" tone="rose">error 2</Label></>}
    </Plot>
  </Figure>;
}
export function RationalMeshFigure() {
  return <Figure job="A04" title="Refine a mesh, then choose an interior point" caption="With mesh step 1/100, the point 141/100 lies strictly inside the open interval (1.4, 1.5). A narrower interval needs a larger denominator.">
    <Canvas label="Hundredths mesh on the open interval from 1.4 to 1.5 with 141/100 highlighted" height={150}>
      {({ width }) => { const x = i => 20 + (width - 40) * i / 10; return <>
        <line className="ra-axis" x1={20} x2={width - 20} y1={60} y2={60} />
        {integers(11, 0).map(i => <g key={i}><line className="ra-axis" x1={x(i)} x2={x(i)} y1={54} y2={66} /><Dot x={x(i)} y={60} open={i === 0 || i === 10} tone={i === 1 ? 'blue' : 'gold'} r={i === 1 ? 5 : 3.5} /></g>)}
        <Label x={x(1)} y={30} tone="blue" anchor="start">141/100 = 1.41</Label><line className="ra-stroke thin blue" x1={x(1)} x2={x(1)} y1={35} y2={54} />
        <Label x={x(0)} y={88} anchor="start">1.4 (open)</Label><Label x={x(10)} y={88} anchor="end">1.5 (open)</Label>
        <Bracket x1={x(1)} y1={108} x2={x(2)} y2={108} tone="gold" /><Label x={x(2) + 8} y={113} anchor="start" tone="gold">step 1/100</Label>
      </>; }}
    </Canvas>
    <Table title="Values: a narrower interval needs a finer denominator" headers={['Open interval', 'q', 'p', 'Interior p/q']} rows={[['(1.4, 1.5)', 100, 141, '141/100'], ['(1.400, 1.401)', 10000, 14001, '14001/10000']]} />
  </Figure>;
}
export function SupremumCutFigure() {
  return <Figure job="A05" title="A real boundary separates rational squares below and above 2" caption="Exact squares place 7/5 and 141/100 below the cut and 71/50 above it. No rational number sits at the cut itself.">
    <Line label="Rationals with square below 2 and above 2, separated by the cut at √2" cut={Math.SQRT2} cutLabel="√2 ≈ 1.4142" domain={[1.38, 1.45]} ticks={[1.38, 1.45]}
      rows={[{ a: 1.38, b: Math.SQRT2, openRight: true, label: 'rational q with q² < 2', tone: 'blue', labelTone: 'blue' }, { a: Math.SQRT2, b: 1.45, openLeft: true, label: 'rational q with q² > 2', tone: 'rose', labelTone: 'rose' }]}
      points={[{ value: 1.4, label: '7/5', row: 0, tone: 'gold' }, { value: 1.41, label: '141/100', row: 0, tone: 'gold' }, { value: 1.42, label: '71/50', row: 1, tone: 'gold' }]} />
    <Table title="Values: exact squares" headers={['q', 'q²', 'Compare with 2']} rows={[['7/5', '49/25', '< 2'], ['141/100', '19881/10000', '< 2'], ['71/50', '5041/2500', '> 2']]} />
  </Figure>;
}
export function NestedIntervalsFigure() {
  const states = integers(5, 0).map(k => dyadicBracket(2, k));
  return <Figure job="A07" title="Closed intervals nest while their widths halve" caption="Every closed bracket contains √2 and sits inside the one above it. The open intervals (0, 1/n) also shrink, but no point lies in all of them.">
    <Line label="Five nested closed brackets around √2 on the scale 1 to 2" cut={Math.SQRT2} cutLabel="√2" domain={[1, 2]} rows={states.map(s => ({ a: s.left, b: s.right, label: `k = ${s.steps}: width 2^{−${s.steps}}` }))} />
    <Line label="Open intervals (0, 1/n) for n = 1, 2, 4, 8" domain={[0, 1]} rows={[1, 2, 4, 8].map(n => ({ a: 0, b: 1 / n, openLeft: true, openRight: true, label: `(0, 1/${n})`, tone: 'rose' }))} />
  </Figure>;
}
export function MonotoneBoundaryFigure() {
  return <Figure job="A09" title="A monotone tail stays above its first good point" caption="At ε = 1/5, a_6 = 5/6 is the first term above 1 − ε, and every later term stays between 1 − ε and 1.">
    <Plot label="a_n = 1 − 1/n increasing toward the unattained supremum 1" domain={[1, 20]} range={[0, 1.15]} xLabel="index n" yLabel="a_n = 1 − 1/n" xTicks={[1, 6, 20]} yTicks={[0, .8, 1]} lines={[{ points: linePoints(integers(20).map(n => 1 - 1 / n)) }]}
      background={({ x, y, right }) => <><line className="ra-stroke blue dashed" x1={x(1)} x2={right} y1={y(1)} y2={y(1)} /><line className="ra-stroke rose dashed" x1={x(1)} x2={right} y1={y(.8)} y2={y(.8)} /></>}>
      {({ x, y, right }) => <><Dot x={x(6)} y={y(5 / 6)} tone="blue" /><Label x={x(6) + 8} y={y(5 / 6) + 20} anchor="start" tone="blue">a_6 = 5/6</Label>
        <Label x={right - 4} y={y(1) - 8} anchor="end" tone="blue">sup = 1, never reached</Label><Label x={right - 4} y={y(.8) + 20} anchor="end" tone="rose">1 − ε = 0.8</Label></>}
    </Plot>
    <Table open title="Which hypothesis is missing?" headers={['Sequence', 'Monotone?', 'Bounded?', 'Conclusion']} rows={[['1 − 1/n', 'yes', 'yes', 'limit 1'], ['n', 'yes', 'no', 'no finite limit'], ['(−1)^n', 'no', 'yes', 'no limit']]} />
  </Figure>;
}
export function PairwiseTailFigure() {
  return <Figure job="A10" title="Adjacent small steps do not control every late pair" caption="From n = 16 the next step is about 0.12, but the pair n = 16, 4n = 64 is 4 apart. In general that gap is √n.">
    <Line label="Values √16, √17 and √64 on one scale" domain={[3.5, 8.5]} ticks={[4, 6, 8]} rows={[{ a: 4, b: 8, tone: 'muted', dots: false }]}
      points={[{ value: 4, label: '√16 = 4', tone: 'gold' }, { value: Math.sqrt(17), label: '√17 ≈ 4.123', tone: 'gold' }, { value: 8, label: '√64 = 8', tone: 'gold' }]}
      brackets={[{ a: 4, b: Math.sqrt(17), label: 'next step ≈ 0.12', tone: 'blue' }, { a: 4, b: 8, label: 'n to 4n: gap 4', tone: 'rose' }]} />
  </Figure>;
}
export function TelescopingTailFigure() {
  const pieces = [4, 5, 6];
  return <Figure job="A12" title="Each term is the length between two reciprocals" caption="1/(k(k+1)) is the length from 1/(k+1) to 1/k, so the pieces for k = 4, 5, 6 tile the interval from 1/7 to 1/4, and all pieces from k = 4 on tile (0, 1/4].">
    <Canvas label="Lengths 1/20, 1/30 and 1/42 tiling the interval from 1/7 to 1/4" height={212}>
      {({ width }) => { const left = 18, right = width - 18, x = v => left + (right - left) * v / .27, fit = [4, width - 4]; return <>
        <line className="ra-axis" x1={left} x2={right} y1={72} y2={72} />
        <line className="ra-stroke muted dashed thick" x1={x(0)} x2={x(1 / 7)} y1={72} y2={72} />
        {pieces.map((k, i) => <g key={k}><line className={`ra-stroke thick ${i % 2 ? 'blue' : 'gold'}`} x1={x(1 / (k + 1)) + 1.5} x2={x(1 / k) - 1.5} y1={72} y2={72} />
          <line className={`ra-stroke thin ${i % 2 ? 'blue' : 'gold'}`} x1={x((1 / k + 1 / (k + 1)) / 2)} x2={x((1 / k + 1 / (k + 1)) / 2)} y1={i % 2 ? 50 : 30} y2={66} />
          <Label x={x((1 / k + 1 / (k + 1)) / 2)} y={i % 2 ? 46 : 26} tone={i % 2 ? 'blue' : 'gold'} fit={fit}>{`1/${k * (k + 1)}`}</Label></g>)}
        {[[0, '0'], [1 / 7, '1/7'], [1 / 6, '1/6'], [1 / 5, '1/5'], [1 / 4, '1/4']].map(([v, s], i) => <g key={s}><line className="ra-axis" x1={x(v)} x2={x(v)} y1={66} y2={78} /><Label x={x(v)} y={i === 0 ? 96 : 96 + (i % 2 ? 0 : 20)} fit={fit}>{s}</Label></g>)}
        <Bracket x1={x(1 / 7)} y1={136} x2={x(1 / 4)} y2={136} tone="gold" /><Label x={(x(1 / 7) + x(1 / 4)) / 2} y={158} tone="gold" fit={fit}>k = 4, 5, 6: 1/4 − 1/7</Label>
        <Bracket x1={x(0)} y1={178} x2={x(1 / 4)} y2={178} tone="blue" /><Label x={x(.125)} y={200} tone="blue" fit={fit}>all k ≥ 4: 1/4</Label>
      </>; }}
    </Canvas>
  </Figure>;
}

/** Bolzano–Weierstrass: each row is the kept interval of the row above, magnified to full width. */
export function SubsequenceSelectionFigure() {
  const terms = integers(40).map(n => ({ n, v: (-1) ** n + 1 / n }));
  const stages = [];
  let lo = -1, hi = 2, previous = 0;
  for (let s = 0; s < 4; s += 1) {
    const mid = (lo + hi) / 2;
    const inLeft = terms.filter(t => t.v >= lo - 1e-12 && t.v <= mid + 1e-12), inRight = terms.filter(t => t.v >= mid - 1e-12 && t.v <= hi + 1e-12);
    const keepRight = inRight.length >= inLeft.length;
    const keptLo = keepRight ? mid : lo, keptHi = keepRight ? hi : mid;
    const chosen = terms.find(t => t.n > previous && t.v >= keptLo - 1e-12 && t.v <= keptHi + 1e-12);
    stages.push({ lo, hi, mid, left: inLeft.length, right: inRight.length, keepRight, chosen });
    previous = chosen.n;
    lo = keptLo; hi = keptHi;
  }
  const rowHeight = 118;
  return <Figure job="A13" title="Halve, keep a half with infinitely many terms, pick a later index" caption="Ticks are the first 40 terms of a_n = (−1)^n + 1/n. Each row magnifies the half kept in the row above; the closed halves share their midpoint, so a term exactly on it is counted in both; the circled term has a larger index than the one before, and the kept intervals close in on 1.">
    <Canvas label="Four bisection stages for a_n = (−1)^n + 1/n with term counts per half and chosen indices 2, 4, 6, 16" height={stages.length * rowHeight + 6}>
      {({ width }) => { const left = 18, right = width - 18, fit = [4, width - 4]; return stages.map((st, s) => {
        const y0 = s * rowHeight, axis = y0 + 58, x = v => left + (right - left) * (v - st.lo) / (st.hi - st.lo);
        const keptA = st.keepRight ? st.mid : st.lo, keptB = st.keepRight ? st.hi : st.mid, dropA = st.keepRight ? st.lo : st.mid, dropB = st.keepRight ? st.mid : st.hi;
        const inside = terms.filter(t => t.v >= st.lo - 1e-12 && t.v <= st.hi + 1e-12);
        const keptCount = st.keepRight ? st.right : st.left, dropCount = st.keepRight ? st.left : st.right;
        return <g key={s}>
          <Label x={left} y={y0 + 16} anchor="start">{`I_${s} = [${fmt(st.lo)}, ${fmt(st.hi)}]`}</Label>
          <line className="ra-stroke thick muted" x1={x(dropA)} x2={x(dropB)} y1={axis} y2={axis} />
          <line className="ra-stroke thick gold" x1={x(keptA)} x2={x(keptB)} y1={axis} y2={axis} />
          <line className="ra-axis" x1={x(st.mid)} x2={x(st.mid)} y1={axis - 10} y2={axis + 10} />
          {inside.map(t => { const kept = t.v >= keptA - 1e-12 && t.v <= keptB + 1e-12; return <line key={t.n} className={`ra-stroke thin ${kept ? 'gold' : 'muted'}`} x1={x(t.v)} x2={x(t.v)} y1={axis - 8} y2={axis + 8} />; })}
          <circle cx={x(st.chosen.v)} cy={axis} r={7} className="ra-stroke rose" fill="none" />
          <Label x={x(st.chosen.v)} y={axis - 16} tone="rose" fit={fit}>{`n_${s + 1} = ${st.chosen.n}`}</Label>
          <Label x={left} y={axis + 24} anchor="start">{fmt(st.lo)}</Label><Label x={right} y={axis + 24} anchor="end">{fmt(st.hi)}</Label>
          <Label x={(x(keptA) + x(keptB)) / 2} y={axis + 46} tone="gold" fit={fit}>{`keep: ${keptCount} terms`}</Label>
          <Label x={(x(dropA) + x(dropB)) / 2} y={axis + 46} tone="muted" fit={fit}>{`drop: ${dropCount}`}</Label>
        </g>;
      }); }}
    </Canvas>
  </Figure>;
}
export function TailEnvelopeFigure() {
  const points = integers(24).map(n => ({ x: n, y: (-1) ** n * (1 + 1 / n) }));
  const upper = integers(24).map(n => ({ x: n, y: 1 + 1 / (n % 2 ? n + 1 : n) }));
  const lower = integers(24).map(n => ({ x: n, y: -1 - 1 / (n % 2 ? n : n + 1) }));
  return <Figure job="A14" title="Every late value lies between its tail infimum and supremum" caption="The tail supremum comes from the first even index after N and the tail infimum from the first odd one. They tend to 1 and −1, so the sequence has no limit.">
    <Plot label="x_n = (−1)^n(1 + 1/n) with its tail supremum and infimum" domain={[1, 24]} range={[-2.2, 2.2]} xLabel="n, or tail start N" yLabel="x_n and tail bounds" xTicks={[1, 12, 24]} yTicks={[-2, -1, 0, 1, 2]}
      lines={[{ tag: 'sup of tail n ≥ N', tagAt: 15, points: upper, tone: 'blue' }, { tag: 'inf of tail n ≥ N', tagAt: 15, tagDy: 22, points: lower, tone: 'rose' }]}>
      {({ x, y }) => points.map(p => <Dot key={p.x} x={x(p.x)} y={y(p.y)} r={3} />)}
    </Plot>
  </Figure>;
}
export function CauchyCompletenessFigure() {
  return <Figure job="A15" title="One late subsequence term links every late term to the limit" caption="A late term is within ε/2 of the chosen subsequence term (Cauchy), and that term is within ε/2 of L, so the late term is within ε of L.">
    <DistanceChain label="a_n to a subsequence term to L: two half-tolerances add to ε" points={[.92, .98, 1]} names={['a_n', 'a_{nₖ}', 'L']} budgets={['< ε/2 Cauchy', '< ε/2 subsequence']} total="|a_n − L| < ε" />
  </Figure>;
}

export function PointContinuityFigure() {
  const epsilon = .3, delta = .1;
  return <Figure job="A16" title="An input window controls an output window at one point" caption="At x_0 = 1, the input window |x − 1| < 0.1 keeps x² inside the output band 1 ± 0.3.">
    <Plot label="Square function with the input window 1 ± 0.1 and the output band 1 ± 0.3" domain={[0, 2]} range={[0, 4]} xLabel="x" yLabel="x²" xTicks={[0, 1, 2]} yTicks={[0, 1, 4]} lines={[{ points: samples(squareTarget, 0, 2) }]}
      background={({ x, y, left, right, top, bottom }) => <><rect className="ra-band" x={left} y={y(1 + epsilon)} width={right - left} height={y(1 - epsilon) - y(1 + epsilon)} /><rect className="ra-band rose" x={x(1 - delta)} y={top} width={x(1 + delta) - x(1 - delta)} height={bottom - top} /></>}>
      {({ x, y, right, top }) => <><Dot x={x(1)} y={y(1)} tone="blue" />
        <Label x={x(0) + 4} y={y(1 + epsilon) - 6} anchor="start" tone="blue">band 1 ± 0.3</Label>
        <Label x={x(0) + 4} y={top + 14} anchor="start" tone="rose">input window 1 ± 0.1</Label>
        <Label x={x(1) + 10} y={y(1) + 18} anchor="start" tone="blue">x_0 = 1</Label></>}
    </Plot>
  </Figure>;
}
export function UniformContinuityWitnessFigure() {
  return <Figure job="A17" title="A tiny moving input gap keeps a large output gap" caption="Under x², the pair n and n + 1/n has input gap 1/n but output gap 2 + 1/n². The lower panel magnifies the pair at n = 16.">
    <Compare><Panel title="Whole domain up to 17"><Plot label="Square function up to 17 with the pair near 16" domain={[0, 17]} range={[0, 290]} xLabel="x" yLabel="x²" xTicks={[0, 16]} yTicks={[0, 256]} lines={[{ points: samples(squareTarget, 0, 17) }]}>{({ x, y }) => <><Dot x={x(16)} y={y(256)} tone="blue" /><Label x={x(16) - 10} y={y(256)} anchor="end" tone="blue">pair at 16</Label></>}</Plot></Panel>
      <Panel title="Magnified near x = 16"><Plot label="Magnified pair x = 16 and y = 16 + 1/16 with their output gap" domain={[15.98, 16.09]} range={[255, 259]} xLabel="x" yLabel="x²" xTicks={[[16, '16'], [16.0625, '16 + 1/16']]} yTicks={[256, 258]} lines={[{ points: samples(squareTarget, 15.98, 16.09) }]}>
        {({ x, y }) => <><Dot x={x(16)} y={y(256)} tone="blue" /><Dot x={x(16.0625)} y={y(258.00390625)} tone="rose" />
          <Bracket x1={x(16)} y1={y(255.3)} x2={x(16.0625)} y2={y(255.3)} tone="blue" /><Label x={x(16.03)} y={y(255.3) - 8} tone="blue">input gap 1/16</Label>
          <Bracket x1={x(16.075)} y1={y(256)} x2={x(16.075)} y2={y(258.0039)} tone="rose" /><Label x={x(15.985)} y={y(258.4)} anchor="start" tone="rose">output gap ≈ 2.004</Label></>}</Plot></Panel></Compare>
    <Table title="Values: input and output gaps" headers={['n', 'Input gap', 'Output gap']} rows={[4, 16, 64].map(n => [n, 1 / n, 2 + 1 / n ** 2])} />
  </Figure>;
}
export function CompactContinuityFigure() {
  const centers = [0, .2, .4, .6, .8, 1], radius = .21, focus = 2, px = .48, py = .56;
  const rowY = i => i < focus ? 30 + i * 50 : i === focus ? 30 + i * 50 + 40 : 30 + i * 50 + 150;
  return <Figure job="A18" title="Half-neighbourhoods cover the interval and leave a margin" caption="Each grey bar is a full neighbourhood of radius r = 0.21 chosen from continuity; the cyan halves of radius r/2 already cover [0, 1]. If x is in a half and |x − y| < r/2, then y is still inside the full neighbourhood.">
    <Canvas label="Six full neighbourhoods with their halves; x and y inside the neighbourhood of 0.4" height={rowY(5) + 30}>
      {({ width }) => { const x = v => 16 + (v + .3) / 1.6 * (width - 32), fit = [4, width - 4]; return <>
        {centers.map((c, i) => { const y = rowY(i); return <g key={c}>
          <line className="ra-axis" x1={x(-.3)} x2={x(1.3)} y1={y} y2={y} />
          <line className="ra-stroke thicker muted" x1={x(c - radius)} x2={x(c + radius)} y1={y} y2={y} />
          <line className="ra-stroke thick blue" x1={x(c - radius / 2)} x2={x(c + radius / 2)} y1={y} y2={y} />
          <Dot x={x(c)} y={y} /><Label x={x(c)} y={y + 22}>{fmt(c)}</Label>
          {i === focus && <>
            <Label x={x(c + radius)} y={y - 40} anchor="end" tone="muted" fit={fit}>full: radius r = 0.21</Label>
            <Label x={x(c)} y={y - 18} tone="blue" fit={fit}>half: radius r/2</Label>
            <Dot x={x(px)} y={y + 46} tone="rose" /><Dot x={x(py)} y={y + 46} tone="rose" />
            <line className="ra-stroke thin rose" x1={x(px)} x2={x(px)} y1={y + 6} y2={y + 42} /><line className="ra-stroke thin rose" x1={x(py)} x2={x(py)} y1={y + 6} y2={y + 42} />
            <Label x={x(px) - 6} y={y + 52} anchor="end" tone="rose">x</Label><Label x={x(py) + 6} y={y + 52} anchor="start" tone="rose">y</Label>
            <Bracket x1={x(px)} y1={y + 72} x2={x(py)} y2={y + 72} tone="rose" /><Label x={x(py) + 8} y={y + 77} anchor="start" tone="rose" fit={fit}>|x − y| &lt; r/2</Label>
            <Bracket x1={x(c)} y1={y + 102} x2={x(py)} y2={y + 102} tone="muted" /><Label x={x(py) + 8} y={y + 107} anchor="start" tone="muted" fit={fit}>|y − 0.4| &lt; r</Label>
          </>}
        </g>; })}
      </>; }}
    </Canvas>
  </Figure>;
}
export function IntervalTheoremsFigure() {
  return <Figure job="A19" title="Continuity crosses heights; compactness keeps extrema" caption="On closed bounded intervals, x² crosses height 2 and the sine arch attains its maximum and minimum. A jump skips height 1/2, and 1/x on [1, ∞) approaches 0 without reaching it.">
    <Compare><Panel title="Intermediate value: x² on [0, 2]"><Plot label="x squared crossing height 2 at √2" height={250} domain={[0, 2]} range={[0, 4]} yLabel="x²" xTicks={[0, 2]} yTicks={[0, 2, 4]} lines={[{ points: samples(squareTarget, 0, 2) }]} background={({ y, left, right }) => <line className="ra-stroke blue dashed" x1={left} x2={right} y1={y(2)} y2={y(2)} />}>{({ x, y }) => <><Dot x={x(Math.SQRT2)} y={y(2)} tone="blue" /><Label x={x(Math.SQRT2) - 8} y={y(2) - 10} anchor="end" tone="blue">x = √2</Label></>}</Plot></Panel>
      <Panel title="Attained extremes: sin(πx) on [0, 1]"><Plot label="Sine arch with its maximum at 1/2 and minima at the endpoints" height={250} domain={[0, 1]} range={[0, 1.15]} yLabel="sin(πx)" xTicks={[0, .5, 1]} yTicks={[0, 1]} lines={[{ points: samples(x => Math.sin(Math.PI * x), 0, 1) }]}>{({ x, y }) => <><Dot x={x(.5)} y={y(1)} tone="blue" /><Label x={x(.5)} y={y(1) - 10} tone="blue">max 1</Label><Dot x={x(0)} y={y(0)} /><Dot x={x(1)} y={y(0)} /><Label x={x(.5)} y={y(0) - 8}>min 0 at both ends</Label></>}</Plot></Panel>
      <Panel title="A jump skips a height"><Plot label="Step function that never takes the value 1/2" zeroAxes={false} height={250} domain={[-1, 1]} range={[0, 1.15]} xTicks={[-1, 0, 1]} yTicks={[0, .5, 1]} lines={[{ points: [{ x: -1, y: 0 }, { x: 0, y: 0 }] }, { points: [{ x: 0, y: 1 }, { x: 1, y: 1 }], tone: 'blue' }]} background={({ y, left, right }) => <line className="ra-stroke rose dashed" x1={left} x2={right} y1={y(.5)} y2={y(.5)} />}>{({ x, y, right }) => <><Dot x={x(0)} y={y(0)} open /><Dot x={x(0)} y={y(1)} tone="blue" /><Label x={right - 4} y={y(.5) - 8} anchor="end" tone="rose">1/2 never taken</Label></>}</Plot></Panel>
      <Panel title="Unbounded domain: 1/x on [1, ∞)"><Plot label="Reciprocal curve approaching 0 without reaching it" height={250} domain={[1, 8]} range={[0, 1.15]} yLabel="1/x" xTicks={[1, 8]} yTicks={[0, 1]} lines={[{ points: samples(x => 1 / x, 1, 8) }]}>{({ x, y }) => <><Arrow x1={x(7)} y1={y(1 / 7)} x2={x(8)} y2={y(1 / 8)} /><Label x={x(4.5)} y={y(.75)} anchor="start">inf 0, never reached</Label></>}</Plot></Panel></Compare>
  </Figure>;
}
export function SeriesAnatomyFigure() {
  const values = integers(5).map(k => 2 ** -k);
  return <Figure job="A20" title="Terms are increments; partial sums accumulate their lengths" caption="The terms 1/2, 1/4, …, 1/32 placed end to end reach S_5 = 31/32; the rose piece is the remaining tail 1/32.">
    <Bars label="First five terms 2^{−k}" values={values} labels={integers(5)} maximum={.5} yLabel="term a_k = 2^{−k}" xLabel="k" valueText={['1/2', '1/4', '1/8', '1/16', '1/32']} height={240} />
    <Canvas label="The five terms laid end to end with the tail 1/32 completing length 1" height={128}>
      {({ width }) => { const left = 16, right = width - 16, x = v => left + (right - left) * v; let start = 0; return <>
        <Label x={x(0)} y={18} anchor="start">0</Label><Label x={x(1)} y={18} anchor="end">1</Label>
        {values.map((v, i) => { const a = start; start += v; return <g key={i}><rect x={x(a)} y={28} width={(right - left) * v - 1} height={40} className={`ra-area solid ${i % 2 ? 'blue' : 'gold'}`} />{i < 3 && <Label x={x(a + v / 2)} y={54}>{['1/2', '1/4', '1/8'][i]}</Label>}</g>; })}
        <rect className="ra-area solid rose" x={x(31 / 32)} y={28} width={(right - left) / 32} height={40} />
        <line className="ra-stroke thin blue" x1={x(15 / 16 - 1 / 32)} x2={x(15 / 16 - 1 / 32)} y1={70} y2={82} /><Label x={x(15 / 16 - 1 / 32)} y={96} anchor="end">1/16</Label>
        <line className="ra-stroke thin rose" x1={x(63 / 64)} x2={x(63 / 64)} y1={70} y2={102} /><Label x={x(1)} y={118} anchor="end" tone="rose">tail 1/32</Label>
        <Label x={x(0)} y={118} anchor="start">S_5 = 31/32</Label>
      </>; }}
    </Canvas>
  </Figure>;
}
export function GeometricTailFigure() {
  const limit = 4 / 3, S = n => (1 - .25 ** (n + 1)) / .75;
  const steps = integers(7, 0).flatMap(n => [{ x: n, y: S(n) }, { x: n + 1, y: S(n) }]);
  const tails = ['1/3', '1/12', '1/48', '1/192'];
  return <Figure job="A21" title="Partial sums climb toward 4/3; the tail is the gap that remains" caption="Each step is a partial sum S_n of (1/4)^k from k = 0; the rose gaps to the dashed limit are the exact tails (1/4)^{n+1}/(1 − 1/4). The ruler below magnifies the region just under 4/3: after n = 4 the tail 1/768 is still larger than 1/1000, after n = 5 it is 1/3072.">
    <Plot label="Staircase of partial sums S_n with limit 4/3 and the tail gaps" domain={[0, 7]} range={[.95, 1.47]} xLabel="n" yLabel="partial sum S_n" xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[[1, '1'], [1.25, '1.25'], [limit, '4/3']]}
      lines={[{ points: steps }, { points: [{ x: 0, y: limit }, { x: 7, y: limit }], tone: 'blue', dashed: true, tag: 'limit 4/3', tagAt: 6.3, tagDy: -8 }]}>
      {({ x, y }) => tails.map((t, n) => <g key={n}><line className="ra-stroke rose" x1={x(n + .5)} x2={x(n + .5)} y1={y(S(n))} y2={y(limit)} /><Label x={x(n + .5)} y={y(limit) - (n % 2 ? 28 : 10)} tone="rose">{t}</Label></g>)}
    </Plot>
    <Line label="Tails after n = 4 and n = 5 magnified near 4/3, with the tolerance edge" domain={[limit - .0016, limit + .0002]} ticks={[[limit - .001, '4/3 − 1/1000'], [limit, '4/3']]} cut={limit - .001} cutLabel="tolerance edge"
      rows={[{ a: limit - 1 / 768, b: limit, label: 'after n = 4: tail 1/768 > 1/1000', tone: 'rose', labelTone: 'rose' }, { a: limit - 1 / 3072, b: limit, label: 'after n = 5: tail 1/3072 < 1/1000', tone: 'blue', labelTone: 'blue' }]} />
  </Figure>;
}
export function AlternatingEnclosureFigure() {
  const partial = n => integers(n).reduce((s, k) => s + (-1) ** (k + 1) / k, 0);
  return <Figure job="A22" title="Even and odd partial sums enclose the same limit" caption="Each row runs from an even partial sum up to the next odd one; the bracket width is the next term 1/(N + 1), and every bracket contains log 2.">
    <Line label="Brackets from S_N to S_{N+1} around log 2 for N = 4 to 12" domain={[.58, .84]} cut={Math.LN2} cutLabel="log 2 ≈ 0.6931" ticks={[.6, .7, .8]}
      rows={[4, 6, 8, 10, 12].map(n => ({ a: partial(n), b: partial(n + 1), label: `S_{${n}} to S_{${n + 1}}: width 1/${n + 1}` }))} />
  </Figure>;
}
export function SeriesIntegralBoundsFigure() {
  return <Figure job="A23" title="Rectangles bracket the omitted tail" caption="For the tail after N = 4: rectangles of height 1/k² on [k, k + 1] cover the curve 1/x², so the tail is at least the area from 5, which is 1/5; on [k − 1, k] they fit under it, so the tail is at most the area from 4, which is 1/4.">
    <Compare>{['lower', 'upper'].map(kind => <Panel key={kind} title={kind === 'lower' ? 'Rectangles on [k, k + 1]: tail ≥ 1/5' : 'Rectangles on [k − 1, k]: tail ≤ 1/4'}><Plot label={`${kind} bound for the tail of 1/k²`} height={240} domain={[4, 10]} range={[0, .07]} xLabel="x" yLabel="1/x²" xTicks={[4, 5, 10]} yTicks={[0, .04]} lines={[{ points: samples(x => 1 / x ** 2, 4, 10), tone: 'blue' }]}
      background={({ x, y }) => integers(5, 5).map(k => <rect key={k} className="ra-area" x={x(kind === 'lower' ? k : k - 1)} y={y(1 / k ** 2)} width={x(k + 1) - x(k) - 1} height={y(0) - y(1 / k ** 2)} />)}>
      {({ x, y }) => <Label x={x(kind === 'lower' ? 5.5 : 4.5)} y={kind === 'lower' ? y(1 / 25) - 8 : y(.012)} tone="gold">1/5²</Label>}</Plot></Panel>)}</Compare>
  </Figure>;
}
export function AbsoluteTailReorderingFigure() {
  return <Figure job="A24" title="An included finite prefix leaves a common absolute budget" caption="The first four terms sum to 5/16 and the absolute values of all later terms total 1/16, so any rearrangement that contains the prefix stays within 5/16 ± 1/16, which contains the limit 1/3.">
    <Bars label="The four signed prefix terms of the alternating geometric series" values={[.5, -.25, .125, -.0625]} labels={['k = 1', 'k = 2', 'k = 3', 'k = 4']} minimum={-.3} maximum={.5} yLabel="signed term" valueText={['+1/2', '−1/4', '+1/8', '−1/16']} height={240} />
    <Line label="Prefix sum 5/16 with the absolute tail budget 1/16 and the limit 1/3" domain={[.2, .42]} ticks={[[.25, '1/4'], [.375, '3/8']]} rows={[{ a: .25, b: .375, label: '5/16 ± absolute tail 1/16', tone: 'blue', labelTone: 'blue' }]} points={[{ value: 5 / 16, label: 'prefix 5/16', tone: 'gold' }, { value: 1 / 3, label: 'limit 1/3', tone: 'rose' }]} />
  </Figure>;
}
/** The canonical ε-tube: on [0, 3/4] the whole curve fits; on [0, 1) it leaves. */
export function UniformTubeFigure() {
  const eps = 1 / 8, exit = 2 ** (-3 / 8), witness = 2 ** (-1 / 8);
  const tubeTicks = [[-eps, '−ε'], [eps, 'ε = 1/8'], [.5, '1/2'], [1, '1']];
  const tube = end => ({ x, y }) => <><rect className="ra-band" x={x(0)} y={y(eps)} width={x(end) - x(0)} height={y(-eps) - y(eps)} /><line className="ra-stroke pale" x1={x(0)} x2={x(end)} y1={y(0)} y2={y(0)} /></>;
  return <Figure job="A26" title="Uniform convergence: the whole curve inside one tube" caption="The cyan tube is f ± ε around the limit f = 0 with ε = 1/8. On [0, 3/4] all of x⁸ lies inside; on [0, 1) the curve leaves the tube, and at the moving point 2^{−1/8} its error is 1/2.">
    <Compare>
      <Panel title="On [0, 3/4]: inside the tube"><Plot label="x to the eighth on 0 to 3/4 inside the tube of radius 1/8" height={270} domain={[0, 1]} range={[-.2, 1.05]} xLabel="x" yLabel="f_8(x) = x⁸" xTicks={[[0, '0'], [.75, '3/4'], [1, '1']]} yTicks={tubeTicks} background={tube(.75)} lines={[{ points: samples(x => x ** 8, 0, .75) }]}>
        {({ x, y }) => <><Bracket x1={x(.75) + 8} y1={y(0)} x2={x(.75) + 8} y2={y(.75 ** 8)} tone="gold" /><Label x={x(.75) - 6} y={y(.42)} anchor="end" tone="gold">sup error</Label><Label x={x(.75) - 6} y={y(.42) + 18} anchor="end" tone="gold">(3/4)⁸ ≈ 0.100 &lt; ε</Label></>}
      </Plot></Panel>
      <Panel title="On [0, 1): the curve escapes"><Plot label="x to the eighth on 0 to 1 leaving the tube, with the moving witness" height={270} domain={[0, 1]} range={[-.2, 1.05]} xLabel="x" yLabel="f_8(x) = x⁸" xTicks={[[0, '0'], [1, '1']]} yTicks={tubeTicks} background={tube(1)} lines={[{ points: samples(x => x ** 8, 0, .999) }]}>
        {({ x, y }) => <><Dot x={x(exit)} y={y(eps)} tone="blue" /><Label x={x(exit) - 8} y={y(.3)} anchor="end" tone="blue">leaves at 0.771</Label>
          <Bracket x1={x(witness)} y1={y(0)} x2={x(witness)} y2={y(.5)} tone="rose" /><Dot x={x(witness)} y={y(.5)} tone="rose" /><Label x={x(witness) - 10} y={y(.5) - 6} anchor="end" tone="rose">{'error 1/2 at 2^{−1/8}'}</Label><Dot x={x(1)} y={y(1)} open tone="gold" /></>}
      </Plot></Panel>
    </Compare>
  </Figure>;
}
export function ConvergenceQuantifiersFigure() {
  const fractions = [[1, 2], [3, 4], [9, 10], [99, 100]], thresholds = fractions.map(([p, q]) => { let n = 1; while (10n * BigInt(p) ** BigInt(n) >= BigInt(q) ** BigInt(n)) n++; return n; });
  return <Figure job="A25" title="Input columns require different starting indices" caption="At ε = 1/10 each fixed input x has its own first safe index N(x); the shaded part of each column is its safe tail. Inputs nearer 1 need ever later starts.">
    <Canvas label="Starting index N needed at ε = 1/10 for x = 1/2, 3/4, 9/10 and 99/100" height={340}>
      {({ width }) => { const left = 46, step = (width - left - 10) / 4, y = n => 46 + n; return <>
        <Label x={6} y={16} anchor="start" tone="axis-title">start index N needed</Label>
        {[1, 100, 200, 250].map(n => <g key={n}><line className="ra-axis" x1={left} x2={left + 5} y1={y(n)} y2={y(n)} /><Label x={left - 8} y={y(n) + 5} anchor="end">{n}</Label></g>)}
        <line className="ra-axis" x1={left} x2={left} y1={y(1)} y2={y(250)} />
        {thresholds.map((n, i) => <g key={i}><rect className="ra-area blue" x={left + step * (i + .15)} y={y(n)} width={step * .7} height={250 - n} /><Dot x={left + step * (i + .5)} y={y(n)} /><Label x={left + step * (i + .5)} y={y(n) - 8} tone="gold">{`N = ${n}`}</Label><Label x={left + step * (i + .5)} y={326}>{i === 0 ? 'x = 1/2' : fractions[i].join('/')}</Label></g>)}
      </>; }}
    </Canvas>
  </Figure>;
}
export function MovingPowerWitnessFigure() {
  const powers = [4, 16, 64];
  return <Figure job="A27" title="A fixed input improves while a chosen input moves toward the endpoint" caption="The moving points x_n = 2^{−1/n} all have value exactly 1/2, while the fixed input 1/2 gives 1/16, 1/65536 and 2^{−64}. The lower panel magnifies [0.8, 1].">
    <Compare><Panel title="Whole domain [0, 1]"><Plot label="Powers x^4, x^{16}, x^{64} with the fixed input 1/2 and moving points at value 1/2" height={260} domain={[0, 1.1]} range={[0, 1]} xLabel="x" yLabel="x^n" xTicks={[0, .5, 1]} yTicks={[0, .5, 1]} lines={powers.map((n, i) => ({ points: samples(x => x ** n, 0, 1), tone: POWER_TONES[i] }))}
      background={({ x, y, left }) => <line className="ra-stroke muted dashed" x1={left} x2={x(1)} y1={y(.5)} y2={y(.5)} />}>
      {({ x, y, top }) => <>{powerTags({ x, y })}{powers.map(n => <Dot key={n} x={x(2 ** (-1 / n))} y={y(.5)} tone="rose" />)}<line className="ra-stroke blue dashed" x1={x(.5)} x2={x(.5)} y1={y(0)} y2={y(1)} /><Label x={x(.5) - 6} y={y(.1)} anchor="end" tone="blue">x = 1/2</Label></>}</Plot></Panel>
      <Panel title="Magnified near 1"><Plot label="Moving points 2^{−1/n} magnified on 0.8 to 1" height={260} domain={[.8, 1.06]} range={[0, 1]} xLabel="x" yLabel="x^n" xTicks={[.8, .9, 1]} yTicks={[0, .5, 1]} lines={powers.map((n, i) => ({ points: samples(x => x ** n, .8, 1), tone: POWER_TONES[i] }))}>
        {({ x, y }) => powers.map((n, i) => <g key={n}><Dot x={x(2 ** (-1 / n))} y={y(.5)} tone="rose" />{i === 0 ? <Label x={x(.85)} y={y(.38)} anchor="start" tone="rose">x_4</Label> : i === 1 ? <Label x={x(.95)} y={y(.6)} anchor="end" tone="rose">{'x_{16}'}</Label> : <><line className="ra-stroke leader" x1={x(1.004)} x2={x(2 ** (-1 / 64)) + 5} y1={y(.5)} y2={y(.5)} /><Label x={x(1.008)} y={y(.5) + 5} anchor="start" tone="rose">{'x_{64}'}</Label></>}</g>)}</Plot></Panel></Compare>
  </Figure>;
}
export function UniformCauchyFigure() {
  return <Figure job="A28" title="A common difference band survives the limit" caption="f_{10} and f_{20} differ by exactly 1/20 at every x, and each lies within its own 1/n of the limit f(x) = x: one bound for the whole domain.">
    <Plot label="f_{10} = x + 1/10, f_{20} = x + 1/20 and the limit f = x" domain={[0, 1]} range={[0, 1.2]} xLabel="x" yLabel="value" xTicks={[0, 1]} yTicks={[0, 1]}
      background={({ x, y }) => <polygon className="ra-band" points={[...samples(t => t + .1, 0, 1, 20), ...samples(t => t, 0, 1, 20).reverse()].map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />}
      lines={[{ tag: 'f_{10} = x + 1/10', tagAt: .3, tagPos: [.02, .95], points: samples(x => x + .1, 0, 1) }, { label: 'middle line: f_{20} = x + 1/20', points: samples(x => x + .05, 0, 1), tone: 'rose' }, { tag: 'f(x) = x', tagAt: .8, tagDx: 8, tagDy: 30, tagAnchor: 'start', points: samples(x => x, 0, 1), tone: 'blue' }]} />
    <Table title="Values: common differences" headers={['Functions', 'Difference at every x', 'Role']} rows={[['f_{10} − f_{20}', '1/20', 'pairwise difference'], ['f_{10} − f', '1/10', 'distance to the limit']]} />
  </Figure>;
}
export function ContinuousLimitObstructionFigure() {
  return <Figure job="A29" title="Continuous powers approach a limit with a jump at the endpoint" caption="The pointwise limit on [0, 1] is 0 for x < 1 and 1 at x = 1. Section 8 proves that a uniform limit of continuous functions is continuous, so this convergence cannot be uniform.">
    <Plot label="Powers x^4, x^{16}, x^{64} and their discontinuous limit on 0 to 1" domain={[0, 1.1]} range={[0, 1.1]} xLabel="x" yLabel="x^n and the limit" xTicks={[0, 1]} yTicks={[0, 1]} lines={[4, 16, 64].map((n, i) => ({ points: samples(x => x ** n, 0, 1), tone: POWER_TONES[i] })).concat([{ tag: 'limit 0', tagAt: .15, tagDy: -8, tagAnchor: 'start', points: [{ x: 0, y: 0 }, { x: 1, y: 0 }], tone: 'muted', dashed: true }])}>
      {({ x, y }) => <>{powerTags({ x, y })}<Dot x={x(1)} y={y(0)} open tone="blue" /><Dot x={x(1)} y={y(1)} tone="blue" /><Label x={x(.9)} y={y(1) + 5} anchor="end" tone="blue">f(1) = 1</Label></>}</Plot>
  </Figure>;
}
export function TriangleNormsFigure() {
  const n = 8, h = 2;
  return <Figure job="A31" title="Peak, area and squared area measure different errors" caption="For n = 8 and height h = 2: the peak is h = 2, the area (L¹ error) is h/n = 1/4, and the squared area (squared L² error) is 2h²/(3n) = 1/3.">
    <Plot label="Triangle of height 2 on the support from 0 to 1/4" domain={[0, .3]} range={[0, 2.3]} xLabel="x" yLabel="h T_n(x)" xTicks={[[0, '0'], [1 / 8, '1/n = 1/8'], [1 / 4, '2/n']]} yTicks={[0, 2]} lines={[{ points: triangle(n, h) }]} background={({ x, y }) => <polygon className="ra-area blue" points={triangle(n, h).slice(0, 3).map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />}>
      {({ x, y }) => <><Dot x={x(1 / 8)} y={y(2)} tone="rose" /><Label x={x(1 / 8) + 10} y={y(2) + 4} anchor="start" tone="rose">peak h = 2</Label><Label x={x(1 / 8)} y={y(.45)} tone="blue">area h/n = 1/4</Label></>}
    </Plot>
    <Table title="Values: error measures for this triangle" headers={['Quantity', 'Formula', 'Value']} rows={[['supremum', 'h', h], ['L¹', 'h/n', h / n], ['squared L²', '2h²/(3n)', '1/3'], ['L²', 'h√(2/(3n))', h * Math.sqrt(2 / (3 * n))]]} />
  </Figure>;
}
export function MissedGridPeakFigure() {
  return <Figure job="A32" title="The narrow support fits between consecutive grid points" caption="At n = 64 the whole support [0, 1/32] lies before the first positive sample 1/20, so every sample j/20 reads 0 while the true height is 1 at 1/64.">
    <Compare><Panel title="Whole interval with the 21 samples"><Plot label="Unit-height triangle at n = 64 with the samples j/20" height={250} domain={[0, 1]} range={[0, 1.1]} xLabel="x" yLabel="T_{64}(x)" xTicks={[0, .5, 1]} yTicks={[0, 1]} lines={[{ points: triangle(64, 1) }]}>{({ x, y }) => <>{integers(21, 0).map(j => <Dot key={j} x={x(j / 20)} y={y(0)} tone="blue" r={3} />)}<Label x={x(.55)} y={y(.25)} tone="blue">every sample reads 0</Label><Label x={x(1 / 64) + 10} y={y(1) + 4} anchor="start" tone="rose">peak 1 at 1/64</Label></>}</Plot></Panel>
      <Panel title="First grid cell magnified"><Plot label="Peak and support inside the first grid cell" height={250} domain={[0, .05]} range={[0, 1.1]} xLabel="x" yLabel="T_{64}(x)" xTicks={[[0, '0'], [1 / 32, '1/32'], [.05, '1/20']]} yTicks={[0, 1]} lines={[{ points: triangle(64, 1) }]}>{({ x, y }) => <><Dot x={x(0)} y={y(0)} tone="blue" /><Dot x={x(.05)} y={y(0)} tone="blue" /><Label x={x(.05) - 4} y={y(0) - 12} anchor="end" tone="blue">next sample</Label><Dot x={x(1 / 64)} y={y(1)} tone="rose" /><Label x={x(1 / 64) + 10} y={y(1) + 4} anchor="start" tone="rose">peak 1</Label></>}</Plot></Panel></Compare>
  </Figure>;
}
export function JumpObstructionFigure() {
  return <Figure job="A33" title="One continuous value cannot match both sides of a jump" caption="A continuous g has a single value c at 0. Its distances to the one-sided target values −1 and 1 add to at least 2, so one of them is at least 1.">
    <Plot label="A continuous approximant across a target jump from −1 to 1" domain={[-1, 1]} range={[-1.3, 1.3]} xLabel="x" yLabel="value" xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} lines={[{ tag: 'continuous g', tagAt: .3, tagDx: 8, tagDy: 22, tagAnchor: 'start', points: samples(x => Math.tanh(6 * x), -1, 1) }, { tag: 'target −1', tagAt: -.6, tagDy: -10, points: [{ x: -1, y: -1 }, { x: 0, y: -1 }], tone: 'blue' }, { tag: 'target +1', tagAt: .6, tagDy: -10, points: [{ x: 0, y: 1 }, { x: 1, y: 1 }], tone: 'blue' }]}>{({ x, y }) => <><Dot x={x(0)} y={y(-1)} open tone="blue" /><Dot x={x(0)} y={y(1)} open tone="blue" /><Dot x={x(0)} y={y(0)} tone="rose" /><Label x={x(0) - 8} y={y(0) - 8} anchor="end" tone="rose">c = g(0)</Label></>}</Plot>
    <DistanceChain label="The value c at distance |c + 1| from −1 and |c − 1| from 1" points={[-1, 0, 1]} names={['left value −1', 'c = 0', 'right value 1']} tones={['blue', 'rose', 'blue']} budgets={['|c + 1| = 1', '|c − 1| = 1']} total="sum ≥ 2: one error ≥ 1" />
  </Figure>;
}

/** The ε/3 argument drawn on the curves: two uniform legs and one continuity leg. */
export function ThreeErrorSegmentsFigure() {
  const f = t => .2 + .4 * t, fN = t => f(t) + .08, xs = .3, x0 = .55, m = (xs + x0) / 2, delta = .3;
  return <Figure job="A34" title="Three errors connect f at two nearby inputs" caption="Choose N so f_N is within ε/3 of f everywhere (the two cyan legs), then choose δ from the continuity of that one f_N (the amber leg). Every x in the δ-window around x_0 has |f(x) − f(x_0)| < ε.">
    <Plot label="Limit f and approximant f_N with three error legs between x and x_0" domain={[0, 1]} range={[0, .95]} xLabel="input" yLabel="value" xTicks={[[xs, 'x'], [x0, 'x_0']]} yTicks={[]}
      background={({ x, bottom }) => <rect className="ra-band rose" x={x(x0 - delta)} y={bottom - 16} width={x(x0 + delta) - x(x0 - delta)} height={16} />}
      lines={[{ tag: 'f', tagAt: .03, tagDy: 22, tagAnchor: 'start', points: samples(f, 0, 1), tone: 'pale' }, { tag: 'f_N', tagAt: .97, tagDy: -10, tagAnchor: 'end', points: samples(fN, 0, 1) }]}>
      {({ x, y, bottom }) => <>
        <Label x={x(x0)} y={bottom - 22} tone="rose">δ-window around x_0</Label>
        <Bracket x1={x(xs)} y1={y(f(xs))} x2={x(xs)} y2={y(fN(xs))} tone="blue" /><Label x={x(xs) - 9} y={y(.62)} anchor="end" tone="blue">&lt; ε/3</Label><Label x={x(xs) - 9} y={y(.62) + 20} anchor="end" tone="blue">uniform</Label><line className="ra-stroke leader" x1={x(xs) - 6} y1={y(.62) + 25} x2={x(xs)} y2={y(fN(xs)) - 2} />
        <line className="ra-stroke muted dashed" x1={x(xs)} x2={x(m)} y1={y(fN(xs))} y2={y(fN(xs))} /><line className="ra-stroke muted dashed" x1={x(m)} x2={x(x0)} y1={y(fN(x0))} y2={y(fN(x0))} />
        <Bracket x1={x(m)} y1={y(fN(xs))} x2={x(m)} y2={y(fN(x0))} tone="gold" /><Label x={x(m)} y={y(fN(x0)) - 50} tone="gold">continuity of f_N</Label><Label x={x(m)} y={y(fN(x0)) - 22} tone="gold">&lt; ε/3</Label>
        <Bracket x1={x(x0)} y1={y(fN(x0))} x2={x(x0)} y2={y(f(x0))} tone="blue" /><Label x={x(x0) + 12} y={y(.34)} anchor="start" tone="blue">&lt; ε/3</Label><Label x={x(x0) + 12} y={y(.34) + 20} anchor="start" tone="blue">uniform</Label><line className="ra-stroke leader" x1={x(x0) + 10} y1={y(.34) - 14} x2={x(x0)} y2={y(f(x0)) + 2} />
        <Dot x={x(xs)} y={y(f(xs))} tone="pale" r={3} /><Dot x={x(x0)} y={y(f(x0))} tone="pale" r={3} />
      </>}
    </Plot>
  </Figure>;
}

export function DarbouxGapFigure() {
  const partition = [0, .5, 1, 1.5, 2], delta = .05;
  const rectangles = ({ x, y }) => partition.slice(0, -1).map((a, i) => <g key={i}><rect className="ra-area" x={x(a)} y={y(partition[i + 1])} width={x(partition[i + 1]) - x(a) - 1} height={y(0) - y(partition[i + 1])} /><rect className="ra-area blue" x={x(a)} y={y(a)} width={x(partition[i + 1]) - x(a) - 1} height={y(0) - y(a)} /></g>);
  return <Figure job="A35" title="Shifting the rectangles by the uniform error bounds the limit's sums" caption="With f_N(x) = x on [0, 2] and |f − f_N| ≤ 0.05, every upper rectangle rises by at most 0.05 and every lower one drops by at most 0.05, widening the upper-minus-lower gap by at most 2 × 2 × 0.05 = 0.2. Here the gap grows from 1 to at most 1.2.">
    <Compare><Panel title="Upper and lower sums for f_N(x) = x"><Plot label="Upper and lower rectangles of x on four cells" height={250} domain={[0, 2]} range={[-.1, 2.2]} xLabel="x" xTicks={[0, 1, 2]} yTicks={[0, 1, 2]} lines={[{ points: samples(x => x, 0, 2) }]} background={rectangles}>
      {({ x, y }) => <><Label x={x(1.75)} y={y(2) - 8} tone="gold">upper</Label><Label x={x(1.75)} y={y(.6)} tone="blue">lower</Label></>}</Plot></Panel>
      <Panel title="Shifted by 0.05 for the limit f"><Plot label="Upper rectangles raised and lower rectangles lowered by 0.05" height={250} domain={[0, 2]} range={[-.1, 2.2]} xLabel="x" xTicks={[0, 1, 2]} yTicks={[0, 1, 2]} lines={[{ points: samples(x => x, 0, 2), dashed: true }]} background={({ x, y }) => partition.slice(0, -1).map((a, i) => <g key={i}><rect className="ra-area rose" x={x(a)} y={y(partition[i + 1] + delta)} width={x(partition[i + 1]) - x(a) - 1} height={y(0) - y(partition[i + 1] + delta)} /><rect className="ra-area blue" x={x(a)} y={Math.min(y(a - delta), y(0))} width={x(partition[i + 1]) - x(a) - 1} height={Math.abs(y(0) - y(a - delta))} /></g>)}>
      {({ x, y }) => <><Label x={x(1.75)} y={y(2.05) - 8} tone="rose">upper + 0.05</Label><Label x={x(1.75)} y={y(.6)} tone="blue">lower − 0.05</Label></>}</Plot></Panel></Compare>
    <Table title="Values: the two independent choices" headers={['Contribution', 'This partition', 'How it becomes small']} rows={[['upper minus lower for f_N', 1, 'refine the partition after choosing N'], ['extra from the uniform error', .2, 'choose N first'], ['bound for the limit', 1.2, 'sum of both']]} />
  </Figure>;
}

export function FiniteIntervalErrorFigure() {
  const reference = x => .5 + .2 * x, error = x => .05 * Math.sin(Math.PI * x);
  return <Figure job="A36" title="Finite length turns a height bound into an area bound" caption="On [0, 2] the difference never exceeds 0.05 in height, so its area is at most 2 × 0.05 = 0.1. On an interval of length 4 the same height bound would allow 0.2.">
    <Plot label="Reference f, perturbed f_n and the band f ± 0.05" height={260} domain={[0, 2]} range={[0, 1.1]} xLabel="x" yLabel="value" xTicks={[0, 1, 2]} yTicks={[0, .5, 1]} lines={[{ tag: 'f', tagAt: 1.8, tagDy: 24, points: samples(reference, 0, 2), tone: 'blue' }, { tag: 'f_n', tagAt: .5, tagDy: -14, points: samples(x => reference(x) + error(x), 0, 2) }]}
      background={({ x, y }) => <polygon className="ra-area rose" points={[...samples(t => reference(t) + .05, 0, 2), ...samples(t => reference(t) - .05, 0, 2).reverse()].map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />}>
      {({ x, y }) => <Label x={x(1.35)} y={y(.93)} tone="rose">band f ± 0.05</Label>}</Plot>
    <Plot label="The difference |f_n − f| and its area on the same interval" height={230} domain={[0, 2]} range={[0, .065]} xLabel="x" yLabel="|f_n − f|" xTicks={[0, 1, 2]} yTicks={[0, .05]} lines={[{ points: samples(x => Math.abs(error(x)), 0, 2), tone: 'blue' }]} background={({ x, y }) => <><polygon className="ra-area blue" points={[{ x: 0, y: 0 }, ...samples(t => Math.abs(error(t)), 0, 2), { x: 2, y: 0 }].map(p => `${x(p.x)},${y(p.y)}`).join(' ')} /><line className="ra-stroke rose dashed" x1={x(0)} x2={x(2)} y1={y(.05)} y2={y(.05)} /></>}>
      {({ x, y }) => <><Label x={x(1.5)} y={y(.05) - 8} tone="rose">height bound 0.05</Label><Label x={x(.5)} y={y(.012)} tone="blue">area ≤ 0.1</Label></>}</Plot>
  </Figure>;
}

export function InfiniteEscapeFigure() {
  return <Figure job="A37" title="Support grows as the height shrinks" caption="g_n is 1/n on [0, n]: the height tends to 0 uniformly, but every rectangle has area 1.">
    <Plot label="Rectangles of height 1/n on 0 to n for n = 2, 4, 8" domain={[0, 9]} range={[0, .6]} xLabel="x" yLabel="g_n(x)" xTicks={[0, 2, 4, 8]} yTicks={[0, .125, .25, .5]} background={({ x, y }) => [2, 4, 8].map((n, i) => <rect key={n} className={`ra-area ${['gold', 'blue', 'rose'][i]}`} x={x(0)} y={y(1 / n)} width={x(n) - x(0)} height={y(0) - y(1 / n)}><title>{`n = ${n}: height 1/${n}, support [0, ${n}], area 1`}</title></rect>)}>
      {({ x, y }) => [2, 4, 8].map((n, i) => <g key={n}><Label x={x(n) + 6} y={y(1 / n) - 8} anchor="start" tone={['gold', 'blue', 'rose'][i]}>{`n = ${n}: area 1`}</Label><Dot x={x(n)} y={y(1 / n)} tone={['gold', 'blue', 'rose'][i]} /></g>)}
    </Plot>
    <Table title="Values: height and area" headers={['n', 'Uniform error', 'Support length', 'Integral']} rows={[2, 4, 8].map(n => [n, 1 / n, n, 1])} />
  </Figure>;
}

export function DerivativeOffsetFigure() {
  return <Figure job="A39" title="The same slope leaves the vertical offset undetermined" caption="Every x + n has slope 1, but the values at 0 run off to infinity. The repaired family x + 1/n keeps slope 1 and its values at 0 tend to 0.">
    <Compare><Panel title="Lost anchors: x + n"><Plot label="Parallel lines x + 1, x + 4, x + 8" height={250} domain={[0, 1]} range={[0, 9.5]} xLabel="x" yLabel="value" xTicks={[0, 1]} yTicks={[0, 4, 8]} lines={[1, 4, 8].map((n, i) => ({ tag: `x + ${n}`, tagAt: .55, tagDy: -10, points: samples(x => x + n, 0, 1), tone: ['gold', 'blue', 'rose'][i] }))}>{({ x, y }) => [1, 4, 8].map(n => <Dot key={n} x={x(0)} y={y(n)} />)}</Plot></Panel>
      <Panel title="Repaired anchors: x + 1/n"><Plot label="Parallel lines x + 1, x + 1/4, x + 1/8 approaching x" height={300} domain={[0, 1]} range={[0, 2.1]} xLabel="x" yLabel="value" xTicks={[0, 1]} yTicks={[0, 1, 2]} lines={[1, 4, 8].map((n, i) => ({ ...(i ? { label: `x + 1/${n}` } : { tag: 'x + 1', tagAt: .4, tagDy: -10 }), points: samples(x => x + 1 / n, 0, 1), tone: ['gold', 'blue', 'rose'][i] })).concat([{ label: 'limit x', points: samples(x => x, 0, 1), tone: 'muted', dashed: true }])}>{({ x, y }) => [1, 4, 8].map(n => <Dot key={n} x={x(0)} y={y(1 / n)} />)}</Plot></Panel></Compare>
  </Figure>;
}

export function DerivativeAnchorFigure() {
  return <Figure job="A40" title="An anchor plus derivative area reconstructs the function" caption="With derivative 2t and anchor f(0) = 1, the shaded area from 0 to 0.8 is 0.64, so f(0.8) = 1.64. On a bounded interval the area of a derivative error is at most the length times its supremum.">
    <Plot label="Derivative 2t with the area from 0 to 0.8 shaded" height={250} domain={[0, 1]} range={[0, 2.2]} yLabel="f′(t) = 2t" xLabel="t" xTicks={[0, .8, 1]} yTicks={[0, 1, 2]} lines={[{ points: samples(t => 2 * t, 0, 1) }]} background={({ x, y }) => <polygon className="ra-area blue" points={[{ x: 0, y: 0 }, ...samples(t => 2 * t, 0, .8), { x: .8, y: 0 }].map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />}>
      {({ x, y }) => <Label x={x(.58)} y={y(.35)} tone="blue">area 0.64</Label>}</Plot>
    <DistanceChain label="0 to the anchor 1, then the derivative area 0.64 to reach f(0.8) = 1.64" points={[0, 1, 1.64]} names={['0', 'anchor f(0) = 1', 'f(0.8) = 1.64']} tones={['muted', 'gold', 'blue']} budgets={['anchor 1', 'area 0.64']} />
  </Figure>;
}

export function SmoothCornerFigure() {
  const ns = [2, 4, 16];
  return <Figure job="A41" title="Smooth curves approach a corner while their slopes do not settle" caption="h_n(x) = √(x² + 1/n²) is at most 1/n above |x|, with the largest gap at 0. Its slope x/√(x² + 1/n²) is 0 at the origin for every n but tends to ±1 elsewhere, so the derivatives do not converge uniformly and the limit |x| has a corner.">
    <Compare><Panel title="Values on [−1, 1]"><Plot label="h_2, h_4, h_{16} above the corner |x|" zeroAxes={false} height={250} domain={[-1, 1]} range={[0, 1.2]} xLabel="x" yLabel="h_n(x)" xTicks={[-1, 0, 1]} yTicks={[0, .5, 1]} lines={ns.map((n, i) => ({ label: `h_{${n}}`, points: samples(x => Math.sqrt(x * x + 1 / n ** 2), -1, 1), tone: POWER_TONES[i] })).concat([{ label: '|x|', points: [{ x: -1, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 1 }], tone: 'muted', dashed: true }])}>{({ x, y }) => ns.map(n => <Dot key={n} x={x(0)} y={y(1 / n)} r={3} />)}</Plot></Panel>
      <Panel title="Slopes on [−1, 1]"><Plot label="Derivatives of h_2, h_4, h_{16}, all zero at the origin" zeroAxes={false} height={250} domain={[-1, 1]} range={[-1.2, 1.2]} xLabel="x" yLabel="h_n′(x)" xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} lines={ns.map((n, i) => ({ label: `h_{${n}}′`, points: samples(x => x / Math.sqrt(x * x + 1 / n ** 2), -1, 1), tone: POWER_TONES[i] }))}>{({ x, y }) => <Dot x={x(0)} y={y(0)} />}</Plot></Panel></Compare>
    <Table title="Values: value error and slope at 0" headers={['n', 'Largest value error', 'Slope at 0']} rows={ns.map(n => [n, 1 / n, 0])} />
  </Figure>;
}

export function FunctionSeriesMajorantFigure() {
  const ks = integers(8);
  return <Figure job="A42" title="Every function term fits under the same numeric majorant" caption="For |x| ≤ 1, |x^k/k²| ≤ 1/k². The filled bars are the terms at x = 1/2; the dashed outlines are the majorants, and the majorants after k = 8 add up to at most 1/8 for every x at once.">
    <Canvas label="Terms (1/2)^k/k² drawn inside the majorants 1/k² for k = 1 to 8" height={260}>
      {({ width }) => { const left = 40, right = width - 12, top = 34, bottom = 210, y = v => bottom - v * (bottom - top), step = (right - left) / 8; return <>
        <Label x={6} y={16} anchor="start" tone="axis-title">term size</Label>
        {[0, .5, 1].map(t => <g key={t}><line className="ra-axis" x1={left} x2={left + 5} y1={y(t)} y2={y(t)} /><Label x={left - 8} y={y(t) + 5} anchor="end">{fmt(t)}</Label></g>)}
        {ks.map((k, i) => <g key={k}><rect className="ra-area outline" x={left + step * (i + .12)} y={y(1 / k ** 2)} width={step * .76} height={y(0) - y(1 / k ** 2)} /><rect className="ra-area solid" x={left + step * (i + .22)} y={y(.5 ** k / k ** 2)} width={step * .56} height={Math.max(.5, y(0) - y(.5 ** k / k ** 2))} /><Label x={left + step * (i + .5)} y={bottom + 20}>{k}</Label></g>)}
        <line className="ra-axis" x1={left} x2={right} y1={y(0)} y2={y(0)} />
        <Label x={left + step * 1.2} y={y(1) + 16} anchor="start" tone="muted">outline: 1/k²</Label>
        <Label x={left + step * 1.2} y={y(.62)} anchor="start" tone="gold">filled: (1/2)^k/k²</Label>
        <Label x={right} y={252} anchor="end" tone="axis-title">k</Label>
      </>; }}
    </Canvas>
    <Line label="The whole tail after k = 8 bounded by 1/8" domain={[0, .15]} ticks={[[0, '0'], [1 / 8, '1/8']]} rows={[{ a: 0, b: 1 / 8, label: 'all k > 8: at most 1/8, every x', tone: 'blue', labelTone: 'blue' }]} />
  </Figure>;
}

export function InteriorRadiusFigure() {
  return <Figure job="A43" title="An interior radius leaves geometric room for derivative factors" caption="Inside r = 1/2 the ratio r/s = 2/3 makes k(2/3)^k summable, which absorbs the extra factor k from differentiation. The endpoints ±R are separate questions.">
    <Canvas label="Nested radii r = 1/2, s = 3/4 and R = 1 around the centre" height={290}>
      {({ width }) => { const cx = width / 2, cy = 150, unit = Math.min(118, (width - 90) / 2); return <>
        <line className="ra-axis" x1={cx - unit - 12} x2={cx + unit + 12} y1={cy} y2={cy} />
        {[1, .75, .5].map((r, i) => <g key={r}><circle cx={cx} cy={cy} r={unit * r} className={`ra-stroke ${['rose', 'gold', 'blue'][i]}`} fill="none" /><Label x={cx} y={cy - unit * r - 6} tone={['rose', 'gold', 'blue'][i]}>{['R = 1', 's = 3/4', 'r = 1/2'][i]}</Label></g>)}
        <Dot x={cx - unit} y={cy} tone="rose" open /><Dot x={cx + unit} y={cy} tone="rose" open /><Label x={cx - unit - 8} y={cy - 8} anchor="end" tone="rose">−R</Label><Label x={cx + unit + 8} y={cy - 8} anchor="start" tone="rose">+R</Label><Dot x={cx} y={cy} /><Label x={cx} y={cy + 24}>a</Label>
      </>; }}
    </Canvas>
    <Bars label="k(2/3)^k for k = 1 to 10" values={integers(10).map(k => k * (2 / 3) ** k)} labels={integers(10)} maximum={1} yLabel="k(2/3)^k" xLabel="k" height={240} />
  </Figure>;
}

export function SmoothNonanalyticFigure() {
  const f = x => x === 0 ? 0 : Math.exp(-1 / x ** 2);
  return <Figure job="A45" title="Positive away from zero while every Taylor coefficient is zero" caption="exp(−1/x²) is positive for x ≠ 0, yet its Taylor polynomial at 0 is identically 0. The lower panel magnifies the output near 0, where the value at ±0.25 is about 1.125 × 10⁻⁷.">
    <Compare><Panel title="Whole interval [−1, 1]"><Plot label="exp(−1/x²) and its zero Taylor polynomial" zeroAxes={false} height={250} domain={[-1, 1]} range={[0, .4]} xLabel="x" yLabel="value" xTicks={[-1, 0, 1]} yTicks={[0, .2, .4]} lines={[{ tag: 'exp(−1/x²)', tagAt: .72, tagDx: -6, tagDy: -10, tagAnchor: 'end', points: samples(f, -1, 1, 256) }, { label: 'Taylor polynomial: 0', points: [{ x: -1, y: 0 }, { x: 1, y: 0 }], tone: 'blue', dashed: true }]} /></Panel>
      <Panel title="Output magnified near 0"><Plot label="Tiny positive values near zero" zeroAxes={false} height={250} domain={[-.275, .275]} range={[0, .000002]} xLabel="x" yLabel="value" xTicks={[-.25, 0, .25]} yTicks={[0, .000001, .000002]} lines={[{ points: samples(f, -.275, .275, 256) }, { points: [{ x: -.275, y: 0 }, { x: .275, y: 0 }], tone: 'blue', dashed: true }]}>{({ x, y }) => <><Dot x={x(-.25)} y={y(f(-.25))} /><Dot x={x(.25)} y={y(f(.25))} /><Label x={x(0)} y={y(.000001)}>≈ 1.125 × 10⁻⁷ at ±0.25</Label></>}</Plot></Panel></Compare>
  </Figure>;
}

/** Bernstein at n = 4, x = 1/2: node values on the target, weights under them, products summed. */
export function BernsteinMultiplyAddFigure() {
  const nodes = [0, .25, .5, .75, 1], values = ['3/10', '1/20', '1/5', '9/20', '7/10'], weights = ['1/16', '4/16', '6/16', '4/16', '1/16'], products = ['3/160', '1/80', '3/40', '9/80', '7/160'], w = [1, 4, 6, 4, 1].map(v => v / 16);
  return <Figure job="A47" title="Five weight–value products accumulate the polynomial" caption="At n = 4 and x = 1/2 every node value f(k/4) is multiplied by its weight and the five products add to 21/80 = 0.2625, while the target there is 0.2.">
    <Canvas label="Node values of |x − 0.3|, Bernstein weights at x = 1/2 and their products" height={430}>
      {({ width }) => { const left = 34, right = width - 34, x = v => left + (right - left) * v, Y1 = v => 140 - v / .75 * 100, Y2 = v => 322 - v / .375 * 90, fit = [4, width - 4]; return <>
        <Label x={4} y={18} anchor="start" tone="blue">target |x − 0.3|</Label>
        <line className="ra-axis" x1={left} x2={right} y1={140} y2={140} />
        <polyline className="ra-stroke blue" fill="none" points={[[0, .3], [.3, 0], [1, .7]].map(([a, b]) => `${x(a)},${Y1(b)}`).join(' ')} />
        {nodes.map((v, k) => <g key={k}><Dot x={x(v)} y={Y1(Math.abs(v - .3))} /><line className="ra-axis" x1={x(v)} x2={x(v)} y1={142} y2={148} /><Label x={x(v)} y={168} tone="gold" fit={fit}>{values[k]}</Label></g>)}
        <line className="ra-stroke rose" x1={x(.5)} x2={x(.5)} y1={322} y2={330} />
        <Label x={4} y={202} anchor="start">weights at x = 1/2</Label>
        <line className="ra-axis" x1={left} x2={right} y1={322} y2={322} />
        {nodes.map((v, k) => <g key={k}><rect className="ra-area solid" x={x(v) - 11} y={Y2(w[k])} width={22} height={322 - Y2(w[k])} /><Label x={x(v)} y={Y2(w[k]) - 6} fit={fit}>{weights[k]}</Label><Label x={x(v)} y={346} fit={fit}>{['0', '1/4', '1/2', '3/4', '1'][k]}</Label><Label x={x(v)} y={370} tone="gold" fit={fit}>{products[k]}</Label></g>)}
        <Label x={4} y={400} anchor="start" tone="gold">products add to 21/80 = 0.2625</Label>
        <Label x={4} y={422} anchor="start" tone="blue">target at x = 1/2: 0.2</Label>
      </>; }}
    </Canvas>
  </Figure>;
}

export function BernsteinMomentsFigure() {
  const weights = bernsteinWeights(4, .5), nodes = integers(5, 0).map(k => k / 4), text = ['1/16', '4/16', '6/16', '4/16', '1/16'];
  return <Figure job="A48" title="Positive node mass is centred at the evaluation input" caption="At n = 4 and x = 1/2 the weights have mean node 1/2 and squared spread x(1 − x)/n = 1/16, a spread of 1/4. At x = 0 or 1 all mass sits on that endpoint.">
    <Plot label="Bernstein weights at x = 1/2 with their mean and spread" zeroAxes={false} domain={[-.12, 1.12]} range={[0, .6]} xLabel="node k/4" yLabel="weight" xTicks={[[0, '0'], [.25, '1/4'], [.5, '1/2'], [.75, '3/4'], [1, '1']]} yTicks={[0, .25, .5]}
      background={({ x, y }) => nodes.map((v, k) => <rect key={k} className="ra-area solid" x={x(v) - 10} y={y(weights[k])} width={20} height={y(0) - y(weights[k])} />)}>
      {({ x, y, top }) => <>{nodes.map((v, k) => <Label key={k} x={x(v)} y={y(weights[k]) - 6} size={12}>{text[k]}</Label>)}
        <line className="ra-stroke rose dashed" x1={x(.5)} x2={x(.5)} y1={top} y2={y(weights[2]) - 24} /><Label x={x(.5) + 6} y={top + 12} anchor="start" tone="rose">mean = x = 1/2</Label>
        <Bracket x1={x(.25)} y1={y(.46)} x2={x(.75)} y2={y(.46)} tone="blue" /><Label x={x(.75) + 8} y={y(.46) + 5} anchor="start" tone="blue" fit={[x(-.1), x(1.1)]}>± 1/4</Label></>}
    </Plot>
    <Table title="Values: weighted moments" headers={['x', 'Total mass', 'Mean node', 'Squared spread']} rows={[[0, 1, 0, 0], ['1/2', 1, '1/2', '1/16'], [1, 1, 1, 0]]} />
  </Figure>;
}

export function LipschitzCertificateFigure() {
  const n = 100, c = .3, bound = .05, error = x => Math.abs(bernsteinValue(x, n, c) - Math.abs(x - c));
  return <Figure job="A49" title="One proved bound sits above the whole error curve" caption="For |x − 0.3| (L = 1) at degree 100, the proof gives the bound 1/(2√100) = 0.05 at every x. The cyan curve is the actual error, largest near the corner.">
    <Plot label="Bernstein error at degree 100 under the proved bound 0.05" domain={[0, 1]} range={[0, .06]} xLabel="x" yLabel="|B_{100}f(x) − f(x)|" xTicks={[0, .3, 1]} yTicks={[0, .05]} lines={[{ tag: 'actual error', tagAt: .36, tagDx: 8, tagDy: 0, tagAnchor: 'start', points: samples(error, 0, 1, 200), tone: 'blue' }]} background={({ x, y }) => <rect className="ra-area rose" x={x(0)} y={y(bound)} width={x(1) - x(0)} height={y(0) - y(bound)} />}>
      {({ x, y }) => <Label x={x(.65)} y={y(bound) - 8} tone="rose">proved bound 0.05</Label>}</Plot>
  </Figure>;
}

export function BernsteinNearFarFigure() {
  const n = 16, x0 = .5, delta = .2, weights = bernsteinWeights(n, x0), nodes = integers(n + 1, 0).map(k => k / n), far = weights.reduce((s, w, k) => s + (Math.abs(nodes[k] - x0) >= delta ? w : 0), 0);
  return <Figure job="A50" title="Near nodes and a small far mass divide the proof" caption="At n = 16, x = 1/2 and δ = 0.2, cyan nodes are within δ of x and rose nodes are not. The spread bound limits the far mass to 1/(4nδ²) ≈ 0.39; its actual value here is about 0.10.">
    <Plot label="All seventeen Bernstein weights at x = 1/2 split into near and far nodes" domain={[0, 1]} range={[0, .25]} xLabel="node k/16" yLabel="weight" xTicks={[0, .3, .5, .7, 1]} yTicks={[0, .1, .2]} background={({ x, top, bottom }) => <rect className="ra-band" x={x(x0 - delta)} y={top} width={x(x0 + delta) - x(x0 - delta)} height={bottom - top} />}>
      {({ x, y, top }) => <>{weights.map((w, k) => { const near = Math.abs(nodes[k] - x0) < delta; return <g key={k}><line className={`ra-stroke ${near ? 'blue' : 'rose'}`} x1={x(nodes[k])} x2={x(nodes[k])} y1={y(0)} y2={y(w)} /><Dot x={x(nodes[k])} y={y(w)} tone={near ? 'blue' : 'rose'} r={3} /></g>; })}
        <Label x={x(.5)} y={top + 14} tone="blue">near: within δ = 0.2</Label><Label x={x(.12)} y={y(.06)} tone="rose">far</Label><Label x={x(.88)} y={y(.06)} tone="rose">far</Label></>}
    </Plot>
    <Table title="Values: near and far mass" headers={['Piece', 'Mass or bound', 'Difference control']} rows={[['near mass', 1 - far, 'below ε/2 once δ is chosen'], ['far mass', far, 'at most 2M per node'], ['far-mass bound 1/(4nδ²)', .25 / (n * delta * delta), '2M times this mass']]} />
  </Figure>;
}

export function PolynomialQuestionsFigure() {
  const f = x => Math.abs(x - .3), b = x => bernsteinValue(x, 4, .3), interpolate = x => [.3, .05, .2, .45, .7].reduce((sum, v, k) => sum + v * [0, .25, .5, .75, 1].reduce((product, t, j) => j === k ? product : product * (x - t) / (k / 4 - t), 1), 0);
  return <Figure job="A51" title="Averaging, interpolation and Taylor expansion ask different questions" caption="The amber Bernstein average misses the interior nodes; the rose interpolant passes through all five but has no automatic uniform bound. A Taylor expansion at the corner 0.3 does not exist.">
    <Plot label="Target |x − 0.3|, its degree-4 Bernstein average and its degree-4 interpolant" domain={[0, 1]} range={[-.05, .8]} xLabel="x" yLabel="value" xTicks={[0, .25, .5, .75, 1]} yTicks={[0, .4, .8]} lines={[{ label: 'target |x − 0.3|', points: samples(f, 0, 1), tone: 'blue' }, { label: 'Bernstein average', points: samples(b, 0, 1) }, { label: 'interpolant through the nodes', points: samples(interpolate, 0, 1), tone: 'rose' }]}>{({ x, y }) => integers(5, 0).map(k => <Dot key={k} x={x(k / 4)} y={y(f(k / 4))} tone="blue" />)}</Plot>
    <Table title="Values: what each route uses" headers={['Route', 'Inputs', 'Promise here']} rows={[['Bernstein degree ≤ 4', 'five target values', 'positive weighted approximation'], ['interpolation', 'five node values', 'matches these nodes'], ['Taylor at 0.3', 'local derivatives', 'first derivative does not exist']]} />
  </Figure>;
}

/** One sample space: four outcome cells with X and Y read under the same cells. */
export function ProbabilityMapsFigure() {
  const u = [0, 0, 1, 1], v = [0, 1, 0, 1];
  return <Figure job="A52" title="Two maps on one sample space; their laws forget the pairing" caption="Each outcome ω has probability 1/4. X and Y each take 0 and 1 with probability 1/2, so their laws are identical, yet they disagree on ω₂ and ω₃: the pairing lives in the sample space, not in the laws.">
    <Canvas label="Four outcomes with the values of X and Y under each" height={178}>
      {({ width }) => { const left = 34, step = (width - left - 8) / 4, cx = i => left + step * (i + .5); return <>
        <Label x={4} y={16} anchor="start">outcomes, probability 1/4 each</Label>
        {u.map((_, i) => <g key={i}>
          <rect className={`ra-cell ${u[i] !== v[i] ? 'differ' : ''}`} x={left + step * i + 2} y={28} width={step - 4} height={118} rx={3} />
          <Label x={cx(i)} y={52}>{`ω_${i + 1}`}</Label><Label x={cx(i)} y={70} size={12} tone="muted">1/4</Label>
          <Label x={cx(i)} y={100} tone="blue">{String(u[i])}</Label><Label x={cx(i)} y={130} tone="rose">{String(v[i])}</Label>
        </g>)}
        <Label x={left - 8} y={100} anchor="end" tone="blue">X</Label><Label x={left - 8} y={130} anchor="end" tone="rose">Y</Label>
        <Label x={4} y={170} anchor="start" tone="rose">X ≠ Y on ω_2 and ω_3</Label>
      </>; }}
    </Canvas>
    <Compare><Panel title="Law of X"><Bars label="Law of X: probability 1/2 at 0 and at 1" values={[.5, .5]} labels={['0', '1']} maximum={1} yLabel="probability" valueText={['1/2', '1/2']} tone="blue" height={200} /></Panel><Panel title="Law of Y"><Bars label="Law of Y: the same 1/2 at 0 and at 1" values={[.5, .5]} labels={['0', '1']} maximum={1} yLabel="probability" valueText={['1/2', '1/2']} tone="rose" height={200} /></Panel></Compare>
  </Figure>;
}

export function SameLawCouplingFigure() {
  return <Figure job="A53" title="The same two-atom law hides alternating paired values" caption="With Z = ±1 equally likely and X_n = (−1)^n Z, every X_n has the law of Z. On odd n the distance |X_n − Z| is 2 on both outcomes, so X_n does not converge to Z in probability.">
    <Plot label="Paths of X_n on the two outcomes Z = 1 and Z = −1" domain={[1, 8]} range={[-1.4, 1.4]} xLabel="index n" yLabel="X_n on one outcome" xTicks={[1, 4, 8]} yTicks={[-1, 0, 1]} lines={[-1, 1].map((z, i) => ({ tag: `outcome Z = ${z}`, tagAt: 1, tagDx: 10, tagDy: i ? 22 : -10, tagAnchor: 'start', points: integers(8).map(n => ({ x: n, y: (-1) ** n * z })), tone: i ? 'blue' : 'gold' }))}>{({ x, y }) => [-1, 1].flatMap((z, i) => integers(8).map(n => <Dot key={`${z}-${n}`} x={x(n)} y={y((-1) ** n * z)} tone={i ? 'blue' : 'gold'} />))}</Plot>
    <Compare><Panel title="Law at any even n"><Bars label="Even index law: 1/2 at −1 and at +1" values={[.5, .5]} labels={['−1', '+1']} maximum={1} yLabel="probability" valueText={['1/2', '1/2']} height={200} /></Panel><Panel title="Law at any odd n"><Bars label="Odd index law: the same two atoms" values={[.5, .5]} labels={['−1', '+1']} maximum={1} yLabel="probability" valueText={['1/2', '1/2']} height={200} /></Panel></Compare>
  </Figure>;
}

export function SummableBadEventsFigure() {
  const ks = integers(6);
  return <Figure job="A55" title="Selected indices carry a summable bad-event budget" caption="Choose nₖ so that P(|X_{nₖ} − X| > 2^{−k}) ≤ 2^{−k}. After K = 4 the whole remaining budget is at most 1/16, and it tends to 0 as K grows, with no independence needed.">
    <Bars label="Budgets 2^{−k} for k = 1 to 6" values={ks.map(k => 2 ** -k)} labels={ks.map(k => `n_${k}`)} maximum={.5} yLabel="allowed bad probability 2^{−k}" valueText={['1/2', '1/4', '1/8', '1/16', '1/32', '1/64']} height={240} />
    <Line label="All bad events after K = 4 together have probability at most 1/16" domain={[0, .1]} ticks={[[0, '0'], [1 / 16, '1/16']]} rows={[{ a: 0, b: 1 / 16, label: 'all k > 4: at most 1/16', tone: 'blue', labelTone: 'blue' }]} />
  </Figure>;
}

export function EscapingExpectationFigure() {
  const tones = ['gold', 'blue', 'rose'];
  return <Figure job="A56" title="Shrinking probability hides an expectation that does not shrink" caption="X_n is n on (0, 1/n) and 0 elsewhere, so every rectangle has area (expectation) 1. For n > K the whole area lies above the cutoff K, so no single cutoff makes every tail small.">
    <Compare><Panel title="Whole outcome space (0, 1)"><Plot label="Spikes of height n on 0 to 1/n for n = 2, 4, 8 with cutoff K = 3" height={250} domain={[0, 1]} range={[0, 9]} xLabel="outcome u" yLabel="X_n(u)" xTicks={[0, .5, 1]} yTicks={[0, 3, 8]} background={({ x, y }) => [2, 4, 8].map((n, i) => <rect key={n} className={`ra-area ${tones[i]}`} x={x(0)} y={y(n)} width={x(1 / n) - x(0)} height={y(0) - y(n)} />)}>
      {({ x, y }) => <><line className="ra-stroke muted dashed" x1={x(0)} x2={x(1)} y1={y(3)} y2={y(3)} /><Label x={x(.95)} y={y(3) - 8} anchor="end" tone="muted">cutoff K = 3</Label>{[2, 4, 8].map((n, i) => <Label key={n} x={x(1 / n) + 5} y={y(n) + 15} anchor="start" tone={tones[i]}>{`n = ${n}`}</Label>)}</>}</Plot></Panel>
      <Panel title="Width magnified"><Plot label="The n = 8 spike magnified horizontally" height={250} domain={[0, .15]} range={[0, 9]} xLabel="outcome u" yLabel="X_8(u)" xTicks={[[0, '0'], [1 / 8, '1/8']]} yTicks={[0, 3, 8]} background={({ x, y }) => <rect className="ra-area rose" x={x(0)} y={y(8)} width={x(1 / 8) - x(0)} height={y(0) - y(8)} />}>{({ x, y }) => <><line className="ra-stroke muted dashed" x1={x(0)} x2={x(.15)} y1={y(3)} y2={y(3)} /><Label x={x(1 / 16)} y={y(5.5)} tone="rose">area 1</Label></>}</Plot></Panel></Compare>
    <Table title="Values: the tail test" headers={['n', 'Height', 'Probability', 'Mean', 'Tail mean at K = 3']} rows={[2, 4, 8].map(n => [n, n, 1 / n, 1, n > 3 ? 1 : 0])} />
  </Figure>;
}

export function ExtraMomentFigure() {
  const tones = ['gold', 'blue', 'rose'];
  return <Figure job="A57" title="A common extra moment gives a uniform tail allowance" caption="The repaired spikes are √n on (0, 1/n): the mean is 1/√n and the second moment is exactly 1 for every n, so every tail above K is at most 1/K.">
    <Plot label="Spikes of height √n on 0 to 1/n for n = 4, 16, 64" domain={[0, .3]} range={[0, 9]} xLabel="outcome u" yLabel="√n on (0, 1/n)" xTicks={[[0, '0'], [1 / 4, '1/4']]} yTicks={[0, 2, 4, 8]} background={({ x, y }) => [4, 16, 64].map((n, i) => <rect key={n} className={`ra-area ${tones[i]}`} x={x(0)} y={y(Math.sqrt(n))} width={x(1 / n) - x(0)} height={y(0) - y(Math.sqrt(n))} />)}>
      {({ x, y }) => [4, 16, 64].map((n, i) => <Label key={n} x={x(1 / n) + 6} y={y(Math.sqrt(n)) + 15} anchor="start" tone={tones[i]}>{`n = ${n}`}</Label>)}</Plot>
    <Bars label="Tail bounds 1/K for K = 2, 4, 8, 16" values={[1 / 2, 1 / 4, 1 / 8, 1 / 16]} labels={['K = 2', 'K = 4', 'K = 8', 'K = 16']} maximum={.5} yLabel="tail bound 1/K" valueText={['1/2', '1/4', '1/8', '1/16']} height={220} />
    <Table title="Values: means and second moments" headers={['n', 'Mean', 'Second moment', 'Tail bound at K = 4']} rows={[4, 16, 64].map(n => [n, 1 / Math.sqrt(n), 1, .25])} />
  </Figure>;
}

export function TruncatedErrorFigure() {
  const parts = [{ a: 0, b: .02, tone: 'rose', name: 'X_n tail', value: '0.02' }, { a: .02, b: .045, tone: 'blue', name: 'core', value: '0.025' }, { a: .045, b: .065, tone: 'rose', name: 'X tail', value: '0.02' }];
  return <Figure job="A58" title="Two tails and one bounded core divide the L¹ error" caption="Clipping at ±K splits |X_n − X| into the part of X_n beyond K, the bounded difference of the clipped values, and the part of X beyond K. With ε = 0.09, contributions 0.02 + 0.025 + 0.02 each stay below ε/3.">
    <Line label="Clipping to the interval from −K to K with K = 2" domain={[-3, 3]} ticks={[-3, 0, 3]} rows={[{ a: -2, b: 2, label: 'clip to [−K, K], K = 2', tone: 'blue', labelTone: 'blue' }]} points={[{ value: -2, label: '−K', tone: 'rose' }, { value: 2, label: '+K', tone: 'rose' }]} />
    <Canvas label="The error budget 0.09 split into two tails and a core" height={130}>
      {({ width }) => { const left = 16, right = width - 16, x = v => left + (right - left) * v / .09; return <>
        {parts.map((p, i) => <g key={i}><rect className={`ra-area solid ${p.tone}`} x={x(p.a)} y={24} width={x(p.b) - x(p.a) - 1} height={36} /><Label x={x((p.a + p.b) / 2)} y={18} tone={p.tone}>{p.name}</Label><Label x={x((p.a + p.b) / 2)} y={84}>{p.value}</Label></g>)}
        <line className="ra-axis" x1={x(0)} x2={x(.09)} y1={64} y2={64} />
        <Label x={x(0)} y={112} anchor="start">0</Label><Label x={x(.09)} y={112} anchor="end">ε = 0.09</Label>
      </>; }}
    </Canvas>
  </Figure>;
}

export function DominatingEnvelopeFigure() {
  const envelope = u => 1 / Math.sqrt(u), fn = (u, n) => envelope(u) / (n + 1);
  return <Figure job="A59" title="One integrable envelope controls every function and its tails" caption="Y(u) = u^{−1/2} on (0, 1) has expectation 2 and lies above every Y/(n + 1); its tail above K ≥ 1 is 2/K. The curves start at u = 0.01; the envelope area left of that point is 0.2.">
    <Plot label="Envelope u^{−1/2} above Y/2, Y/4 and Y/8" domain={[0, 1]} range={[0, 11]} xLabel="outcome u" yLabel="value" xTicks={[0, .5, 1]} yTicks={[0, 5, 10]} lines={[{ tag: 'Y(u) = u^{−1/2}', tagAt: .1, tagDx: 8, tagDy: -6, tagAnchor: 'start', points: samples(envelope, .01, 1, 256), tone: 'rose' }, ...[1, 3, 7].map((n, i) => ({ label: `Y/${n + 1}`, points: samples(u => fn(u, n), .01, 1, 256), tone: ['gold', 'blue', 'muted'][i] }))]}>{({ x, y }) => <Label x={x(.03)} y={y(10.4)} anchor="start" tone="rose">omitted (0, 0.01): area 0.2</Label>}</Plot>
    <Table title="Values: the common tail" headers={['Cutoff K', 'Envelope tail', 'Bound for every n']} rows={[2, 4, 8, 16].map(k => [k, 2 / k, 2 / k])} />
  </Figure>;
}

export function ApproximationReportFigure() {
  const n = 100, c = .3, weights = bernsteinWeights(n, .4), exactArea = integers(n + 1, 0).reduce((s, k) => s + Math.abs(k / n - c), 0) / (n + 1);
  const grid = integers(101, 0).map(i => i / 100), gridError = Math.max(...grid.map(x => Math.abs(bernsteinValue(x, n, c) - Math.abs(x - c))));
  return <Figure job="A60" title="Attach each reported quantity to what it measures" caption="The rose band is the proved uniform allowance ±0.05 around |x − 0.3|; the amber curve is the degree-100 polynomial. The table keeps the certificate, the two exact areas and the sampled grid error apart.">
    <Plot label="Target and degree 100 Bernstein polynomial with the band ±0.05" domain={[0, 1]} range={[-.06, .8]} xLabel="x" yLabel="value" xTicks={[0, .3, 1]} yTicks={[0, .4, .8]} lines={[{ tag: 'target |x − 0.3|', tagAt: .8, tagDx: -8, tagDy: -16, tagAnchor: 'end', points: samples(x => Math.abs(x - c), 0, 1), tone: 'blue' }, { tag: 'B_{100}f', tagAt: .3, tagDy: -14, points: samples(x => bernsteinValue(x, n, c), 0, 1) }]} background={({ x, y }) => <polygon className="ra-area rose" points={[...samples(t => Math.abs(t - c) + .05, 0, 1), ...samples(t => Math.abs(t - c) - .05, 0, 1).reverse()].map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />} />
    <Table open title="The report's separate quantities" headers={['Quantity', 'Value', 'Reason']} rows={[['uniform certificate', .05, 'L/(2√n), L = 1'], ['target area', .29, 'two triangular areas'], ['polynomial area', exactArea, 'average of all 101 coefficients'], ['101-point grid error', gridError, 'observed on this grid only'], ['weight mass at x = 0.4', weights.reduce((a, b) => a + b, 0), 'all 101 weights included']]} />
  </Figure>;
}

export function BPolyConstructionFigure() {
  const values = ['0.3', '0.05', '0.2', '0.45', '0.7'];
  return <Figure job="A61" title="The node values become the coefficient column of BPoly" caption="For n = 4 and c = 0.3 the five values f(k/4) fill a (5, 1) coefficient array for the single interval [0, 1]. BPoly evaluates the same weighted sum: 0.2625 at x = 1/2, with integral 0.34.">
    <Canvas label="Five node values copied into the cells of a five-by-one coefficient array" height={330}>
      {({ width }) => { const cellX = Math.min(width - 150, 170), cellW = 92, rowY = k => 52 + k * 44; return <>
        <Label x={8} y={20} anchor="start" tone="blue">node values</Label><Label x={cellX + cellW / 2} y={20} tone="gold">c, shape (5, 1)</Label>
        {values.map((v, k) => <g key={k}>
          <Label x={8} y={rowY(k) + 26} anchor="start" tone="blue">{`f(${['0', '1/4', '1/2', '3/4', '1'][k]}) = ${v}`}</Label>
          <Arrow x1={cellX - 30} y1={rowY(k) + 21} x2={cellX - 6} y2={rowY(k) + 21} tone="gold" />
          <rect className="ra-cell" x={cellX} y={rowY(k)} width={cellW} height={42} />
          <Label x={cellX + cellW / 2} y={rowY(k) + 26}>{v}</Label>
          <Label x={cellX + cellW + 8} y={rowY(k) + 26} anchor="start" tone="muted" size={12}>{`[${k}, 0]`}</Label>
        </g>)}
        <Label x={8} y={302} anchor="start" tone="gold">BPoly(c, [0, 1]) at 1/2: 0.2625</Label>
        <Label x={8} y={324} anchor="start" tone="gold">integral over [0, 1]: 0.34</Label>
      </>; }}
    </Canvas>
  </Figure>;
}

export function EvidenceKindsFigure() {
  return <Figure job="A62" title="A proof, a grid observation and a witness support different decisions" caption="Upper panel: a proved allowance for every x. Lower panel: a grid that reads 0 everywhere, contradicted by an explicit witness of error 1 at x = 1/64.">
    <Compare><Panel title="Proved allowance for every x"><Plot label="Corner target with the proved degree 100 allowance" height={250} domain={[0, 1]} range={[0, .8]} xLabel="x" yLabel="value" xTicks={[0, .3, 1]} yTicks={[0, .4, .8]} lines={[{ points: samples(x => Math.abs(x - .3), 0, 1), tone: 'blue' }, { points: samples(x => bernsteinValue(x, 100, .3), 0, 1) }]} background={({ x, y }) => <polygon className="ra-area rose" points={[...samples(t => Math.abs(t - .3) + .05, 0, 1), ...samples(t => Math.abs(t - .3) - .05, 0, 1).reverse()].map(p => `${x(p.x)},${y(p.y)}`).join(' ')} />}>{({ x, y }) => <Label x={x(.7)} y={y(.62)} anchor="end" tone="rose">proved ± 0.05</Label>}</Plot></Panel>
      <Panel title="Grid reads 0; a witness says 1"><Plot label="Off-grid triangle peak between two zero samples" height={250} domain={[0, .05]} range={[0, 1.1]} xLabel="x" yLabel="T_{64}(x)" xTicks={[[0, '0'], [.05, '1/20']]} yTicks={[0, 1]} lines={[{ points: triangle(64, 1) }]}>{({ x, y }) => <><Dot x={x(0)} y={y(0)} tone="blue" /><Dot x={x(.05)} y={y(0)} tone="blue" /><Label x={x(.05) - 4} y={y(0) - 12} anchor="end" tone="blue">reads 0</Label><Dot x={x(1 / 64)} y={y(1)} tone="rose" /><Label x={x(1 / 64) + 10} y={y(1) + 4} anchor="start" tone="rose">error 1 at 1/64</Label></>}</Plot></Panel></Compare>
  </Figure>;
}

