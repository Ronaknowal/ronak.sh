import { useMemo } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from './LessonFlow.jsx';
import {
  DynArrow, DynFigure, DynKey, DynNumberEditor, DynPlot, DynPoint, DynScene, DynText,
  createFamily, dynColours as c, dynNumber, dynSamples, numberValidator, useFamily,
} from './DynamicalSystemsReadingPrimitives.jsx';
import { bifurcationAtlas, logisticLyapunovEstimate, logisticSensitivity, logisticTrace } from '../../data/dynamical-systems-models.js';
import { logisticTwoCycle } from '../../data/dynamical-systems-reading-models.js';

const unitInterval = numberValidator(0, 1);

// A cobweb on [0,1]²: vertical leg evaluates F, horizontal leg feeds the output back.
function Cobweb({ label, r, values, cursor, marks = null }) {
  const F = x => r * x * (1 - x);
  // Vertical legs evaluate F (amber); horizontal legs feed the output back (blue).
  const legs = [{ from: [values[0], 0], to: [values[0], values[0]], kind: 'start' }];
  for (let n = 0; n < cursor; n += 1) {
    legs.push({ from: [values[n], values[n]], to: [values[n], values[n + 1]], kind: 'evaluate' },
      { from: [values[n], values[n + 1]], to: [values[n + 1], values[n + 1]], kind: 'feed' });
  }
  return <DynPlot label={label} xDomain={[0, 1]} yDomain={[0, 1]} equal width={360} height={360}
    xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xLabel="input xₙ" yLabel="output xₙ₊₁"
    series={[{ points: [[0, 0], [1, 1]], colour: c.guide, dashed: true }, { points: dynSamples(0, 1, F, 160), colour: c.derived }]}>
    {({ x, y }) => <g>
      {legs.map((leg, i) => <line key={i} x1={x(leg.from[0])} y1={y(leg.from[1])} x2={x(leg.to[0])} y2={y(leg.to[1])}
        stroke={leg.kind === 'feed' ? c.second : leg.kind === 'evaluate' ? c.first : c.guide} strokeWidth={1.8} strokeDasharray={leg.kind === 'start' ? '3 3' : undefined} />)}
      {cursor > 0 && <>
        <DynArrow x1={x(values[cursor - 1])} y1={y(values[cursor - 1])} x2={x(values[cursor - 1])} y2={y(values[cursor])} colour={c.first} />
        <DynArrow x1={x(values[cursor - 1])} y1={y(values[cursor])} x2={x(values[cursor])} y2={y(values[cursor])} colour={c.second} />
      </>}
      <DynPoint x={x(values[cursor])} y={y(values[cursor])} colour={c.text} r={5} />
      {marks?.({ x, y })}
      <DynText x={x(0.98)} y={y(0.92)} anchor="end" colour={c.guide}>y = x</DynText>
    </g>}
  </DynPlot>;
}

function Sequence({ label, values, cursor, extra = [] }) {
  return <DynPlot label={label} xDomain={[0, values.length - 1]} yDomain={[0, 1]} height={190}
    xTicks={[0, Math.round((values.length - 1) / 2), values.length - 1]} yTicks={[0, 0.5, 1]} xLabel="update n" yLabel="xₙ"
    series={[{ points: values.map((v, n) => [n, v]), colour: c.first, width: 1.2, marks: 'filled', markSize: 2.5 }, ...extra]}
    references={[{ axis: 'x', value: cursor, colour: c.text }]} />;
}

// ---------- L5 early family, D27 ----------
const feedback = createFamily({ x0: 0.2, cursor: 1 });

export function FeedbackCobweb() {
  const s = useFamily(feedback);
  const { values } = useMemo(() => logisticTrace({ growth: 2.5, initial: s.x0, steps: 40 }), [s.x0]);
  return <FlowLab id="D27" label="Cobweb for the logistic map at r = 2.5">
    <DynFigure id="D27" label="Cobweb of xₙ₊₁ = 2.5 xₙ(1 − xₙ) with the matching sequence">
      <Cobweb label={`Cobweb from x₀ = ${dynNumber(s.x0)} up to update ${s.cursor}`} r={2.5} values={values} cursor={s.cursor} />
      <Sequence label="Sequence xₙ for 40 updates; the cursor marks the current corner" values={values} cursor={s.cursor} />
      <DynKey items={[[{ colour: c.derived }, 'graph of F'], [{ colour: c.guide, shape: 'dashed' }, 'diagonal y = x'], [{ colour: c.first }, 'evaluate: up/down to F'], [{ colour: c.second }, 'feed back: across to the diagonal']]} />
    </DynFigure>
    <FlowControls>
      <button type="button" onClick={() => feedback.set({ cursor: Math.max(0, s.cursor - 1) })} disabled={s.cursor === 0}>Previous update</button>
      <button type="button" onClick={() => feedback.set({ cursor: Math.min(40, s.cursor + 1) })} disabled={s.cursor === 40}>Next update</button>
      <FlowSlider name="start x₀" value={s.x0} min={0} max={1} step={0.01} onChange={x0 => feedback.set({ x0 })} />
      <button type="button" onClick={feedback.reset}>Reset x₀ = 0.2, update 1</button>
    </FlowControls>
    <FlowReadout>Update <strong>{s.cursor}</strong>: x{toSubscript(s.cursor)} = <strong>{dynNumber(values[s.cursor], 6)}</strong>{s.cursor > 0 ? `, computed as 2.5 × ${dynNumber(values[s.cursor - 1], 6)} × (1 − ${dynNumber(values[s.cursor - 1], 6)})` : ''}.</FlowReadout>
  </FlowLab>;
}

const toSubscript = n => String(n).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');

// D28 — the fixed point 0.6 at r = 2.5 and its multiplier −0.5.
export function FixedPointMultiplier() {
  const F = x => 2.5 * x * (1 - x);
  return <DynFigure id="D28" label="Fixed point 0.6 of the logistic map at r = 2.5 and a magnified neighbourhood"
    caption="The graph meets the diagonal at 0 (slope F′(0) = 2.5, repelling) and at 0.6 (slope F′(0.6) = −0.5). In the magnified window [0.55, 0.65], a displacement +0.02 from 0.6 is mapped by the tangent to −0.01: it changes side and halves.">
    <div className="dyn-pair">
      <DynPlot label="Logistic graph and diagonal on [0,1] with the two fixed points" xDomain={[0, 1]} yDomain={[0, 1]} equal width={330} height={330}
        xTicks={[0, 0.6, 1]} yTicks={[0, 0.6, 1]} xLabel="xₙ" yLabel="xₙ₊₁"
        series={[{ points: [[0, 0], [1, 1]], colour: c.guide, dashed: true }, { points: dynSamples(0, 1, F, 160), colour: c.derived }]}>
        {({ x, y }) => <g>
          <DynPoint x={x(0)} y={y(0)} kind="open" colour={c.text} /><DynPoint x={x(0.6)} y={y(0.6)} colour={c.first} />
          <DynText x={x(0.04)} y={y(0.06)} colour={c.text}>slope 2.5</DynText>
          <rect x={x(0.55)} y={y(0.65)} width={x(0.65) - x(0.55)} height={y(0.55) - y(0.65)} fill="none" stroke={c.guide} />
          <DynText x={x(0.66)} y={y(0.66)} colour={c.guide}>zoom</DynText>
        </g>}
      </DynPlot>
      <DynPlot label="Magnified window around 0.6: tangent of slope −0.5 sends +0.02 to −0.01" xDomain={[0.55, 0.65]} yDomain={[0.55, 0.65]} equal width={330} height={330}
        xTicks={[0.55, 0.6, 0.62, 0.65]} yTicks={[0.55, 0.59, 0.6, 0.65]} xLabel="xₙ (zoom ×10)" yLabel="xₙ₊₁"
        series={[{ points: [[0.55, 0.55], [0.65, 0.65]], colour: c.guide, dashed: true }, { points: [[0.55, 0.625], [0.65, 0.575]], colour: c.exact, dashed: true }, { points: dynSamples(0.55, 0.65, F, 60), colour: c.derived }]}>
        {({ x, y }) => <g>
          <DynArrow x1={x(0.6)} y1={y(0.555)} x2={x(0.62)} y2={y(0.555)} colour={c.first} />
          <DynText x={x(0.61)} y={y(0.555) - 8} anchor="middle" colour={c.first}>+0.02</DynText>
          <DynArrow x1={x(0.555)} y1={y(0.6)} x2={x(0.555)} y2={y(0.59)} colour={c.second} />
          <DynText x={x(0.558)} y={y(0.585) + 4} colour={c.second}>−0.01</DynText>
          <DynPoint x={x(0.6)} y={y(0.6)} colour={c.first} />
        </g>}
      </DynPlot>
    </div>
  </DynFigure>;
}

// ---------- L5 later family, D29 ----------
const cycle = createFamily({ x0: 0.2, cursor: 20 });

export function TwoCycleDerivative() {
  const s = useFamily(cycle);
  const { values } = useMemo(() => logisticTrace({ growth: 3.2, initial: s.x0, steps: 40 }), [s.x0]);
  const { points, factors, multiplier } = logisticTwoCycle(3.2);
  return <FlowLab id="D29" label="A two-cycle and its full-return derivative at r = 3.2">
    <DynFigure id="D29" label="Cobweb at r = 3.2 with the two-cycle points and their derivative factors">
      <Cobweb label={`Cobweb at r = 3.2 from ${dynNumber(s.x0)} up to update ${s.cursor}`} r={3.2} values={values} cursor={s.cursor}
        marks={({ x, y }) => <g>
          <rect x={x(points[0])} y={y(points[1])} width={x(points[1]) - x(points[0])} height={y(points[0]) - y(points[1])} fill="none" stroke={c.derived} strokeDasharray="4 3" />
          {points.map(p => <DynPoint key={p} x={x(p)} y={y(p)} kind="square" colour={c.derived} r={4} />)}
        </g>} />
      <DynScene label="Two derivative factors multiplied around one return" width={440} height={120}>
        <DynText x={20} y={30} colour={c.derived}>x₋ = {dynNumber(points[0], 6)}</DynText>
        <DynText x={250} y={30} colour={c.derived}>x₊ = {dynNumber(points[1], 6)}</DynText>
        <DynArrow x1={150} y1={25} x2={240} y2={25} colour={c.first} /><DynArrow x1={240} y1={45} x2={150} y2={45} colour={c.second} />
        <DynText x={20} y={78} colour={c.first}>F′(x₋) = {dynNumber(factors[0], 6)}</DynText>
        <DynText x={250} y={78} colour={c.second}>F′(x₊) = {dynNumber(factors[1], 6)}</DynText>
        <DynText x={20} y={108} colour={c.text}>one full return multiplies them: {dynNumber(multiplier, 6)}</DynText>
      </DynScene>
    </DynFigure>
    <FlowControls>
      <FlowSlider name="update" value={s.cursor} min={0} max={40} step={1} format={v => String(v)} onChange={cursor => cycle.set({ cursor })} />
      <FlowSlider name="start x₀" value={s.x0} min={0} max={1} step={0.01} onChange={x0 => cycle.set({ x0 })} />
      <button type="button" onClick={cycle.reset}>Reset x₀ = 0.2, update 20</button>
    </FlowControls>
    <FlowReadout>At update {s.cursor} the state is <strong>{dynNumber(values[s.cursor], 6)}</strong>. Near the cycle, a small error is multiplied by {dynNumber(factors[0], 4)} then {dynNumber(factors[1], 4)}: <strong>{dynNumber(multiplier, 6)}</strong> per two-step return.</FlowReadout>
  </FlowLab>;
}

// ---------- L6 atlas, D30 ----------
const atlasFamily = createFamily({ column: 0 });
let atlasCache = null;
const getAtlas = () => (atlasCache ??= bifurcationAtlas());

export function ParameterAtlas() {
  const s = useFamily(atlasFamily);
  const atlas = getAtlas();
  const column = atlas.rows[s.column];
  return <FlowLab id="D30" label="A finite parameter atlas of the logistic map">
    <DynFigure id="D30" label="Logistic atlas: 151 parameter columns from 2.5 to 4, 48 retained states each">
      <DynPlot label={`Atlas of 7,248 sampled states; selected column r = ${dynNumber(column.growth, 4)}`} xDomain={[2.5, 4]} yDomain={[0, 1]} height={340}
        xTicks={[2.5, 3, 3.449, 3.83, 4]} yTicks={[0, 0.5, 1]} xLabel="growth parameter r (one rule per column)" yLabel="retained states">
        {({ x, y }) => <g>
          <path d={atlas.rows.map(row => row.values.map(v => `M${x(row.growth).toFixed(1)} ${y(v).toFixed(1)}h1.6`).join('')).join('')}
            stroke={c.exact} strokeWidth={1.6} strokeOpacity={0.55} />
          <line x1={x(column.growth)} x2={x(column.growth)} y1={y(0)} y2={y(1)} stroke={c.first} strokeOpacity={0.5} />
          {column.values.map((v, i) => <circle key={i} cx={x(column.growth)} cy={y(v)} r={2.6} fill={c.first} />)}
        </g>}
      </DynPlot>
      <Sequence label={`The 48 retained states of the selected column r = ${dynNumber(column.growth, 4)}`} values={column.values} cursor={0} />
    </DynFigure>
    <FlowControls>
      <FlowSlider name="parameter column r" value={s.column} min={0} max={150} step={1} format={i => dynNumber(atlas.rows[i].growth, 4)} onChange={value => atlasFamily.set({ column: value })} />
      <FlowChoice label="jump to" options={[[0, 'r = 2.5'], [70, 'r = 3.2'], [100, 'r = 3.5'], [133, 'r = 3.83'], [140, 'r = 3.9']]} value={s.column} onChange={value => atlasFamily.set({ column: value })} />
      <button type="button" onClick={atlasFamily.reset}>Reset r = 2.5</button>
    </FlowControls>
    <FlowReadout>Column r = <strong>{dynNumber(column.growth, 6)}</strong>: {(n => `${n} distinct ${n === 1 ? 'value' : 'values'}`)(new Set(column.values.map(v => v.toFixed(5))).size)} (to 5 decimals) among its 48 retained states, after 1,000 discarded updates from 0.217.</FlowReadout>
  </FlowLab>;
}

// D31 — a finite chain of tangent multipliers along the reference path .2 → .4 → .6 → .6.
export function TangentProduct() {
  const states = [0.2, 0.4, 0.6, 0.6];
  const factors = [1.5, 0.5, -0.5];
  const tangents = [0.001, 0.0015, 0.00075, -0.000375];
  return <DynFigure id="D31" label="Three derivative factors acting on a tangent displacement"
    caption="Reference states 0.2 → 0.4 → 0.6 → 0.6 at r = 2.5 have derivative factors 1.5, 0.5 and −0.5. A tangent displacement 0.001 becomes 0.0015, 0.00075 and −0.000375 (arrows drawn 100 times longer than the ruler scale). The signed total multiplier is −3/8; ln|−3/8| = ln 1.5 + ln 0.5 + ln 0.5 ≈ −0.980829.">
    <DynScene label="Four rows: reference state on a ruler and a magnified tangent arrow, linked by derivative factors" width={440} height={366}>
      {states.map((state, n) => {
        const yRow = 40 + n * 92;
        const x = v => 40 + v * 270;
        return <g key={n}>
          <line x1={x(0)} x2={x(1)} y1={yRow} y2={yRow} stroke={c.guide} />
          <DynText x={x(0)} y={yRow + 20} anchor="middle" colour="#c8c5bf">0</DynText><DynText x={x(1)} y={yRow + 20} anchor="middle" colour="#c8c5bf">1</DynText>
          <DynPoint x={x(state)} y={yRow} colour={c.first} r={5} />
          <DynText x={x(state)} y={yRow - 12} anchor="middle" colour={c.first}>x{toSubscript(n)} = {state}</DynText>
          <DynArrow x1={x(state)} y1={yRow + 8} x2={x(state) + tangents[n] * 100 * 270} y2={yRow + 8} colour={c.derived} width={2.4} />
          <DynText x={430} y={yRow + 4} anchor="end" colour={c.derived}>{dynNumber(tangents[n], 6)}</DynText>
          {n < 3 && <DynText x={12} y={yRow + 52} colour={c.text}>× F′(x{toSubscript(n)}) = {dynNumber(factors[n])}</DynText>}
        </g>;
      })}
    </DynScene>
  </DynFigure>;
}

// ---------- L7 ordinary family, D32 ----------
const sensitivity = createFamily({ r: 3.9, x0: 0.2, delta: 1e-6, cursor: 20 });

function pairValidator(s, field) {
  return text => {
    const base = field === 'x0' ? unitInterval(text) : numberValidator(-0.01, 0.01)(text);
    if (base) return base;
    const value = Number(text.replace(/−/g, '-'));
    const x0 = field === 'x0' ? value : s.x0;
    const delta = field === 'delta' ? value : s.delta;
    if (delta !== 0 && Math.abs(delta) < 1e-12) return 'A nonzero difference needs magnitude at least 10⁻¹².';
    if (x0 + delta < 0 || x0 + delta > 1) return 'The second start x₀ + δ must stay in [0, 1].';
    if (delta !== 0 && x0 + delta === x0) return 'This δ is too small to change x₀ in binary64 arithmetic.';
    return null;
  };
}

export function PairAndTangent() {
  const s = useFamily(sensitivity);
  const pair = useMemo(() => logisticSensitivity({ growth: s.r, initial: s.x0, difference: s.delta, steps: 70 }), [s.r, s.x0, s.delta]);
  const exponent = useMemo(() => logisticLyapunovEstimate({ growth: s.r, initial: s.x0, burn: 1000, samples: 2000 }), [s.r, s.x0]);
  const row = pair.rows[s.cursor];
  const logSeparation = pair.rows.filter(r => r.separation > 0).map(r => [r.iteration, Math.log10(r.separation)]);
  const zeros = pair.rows.filter(r => r.separation === 0).map(r => [r.iteration, -18]);
  return <FlowLab id="D32" label="A true nearby pair beside a tangent diagnostic">
    <DynFigure id="D32" label="Two logistic orbits from nearby starts and the base-10 logarithm of their separation">
      <DynPlot label={`Reference and partner orbits at r = ${s.r} over 70 updates`} xDomain={[0, 70]} yDomain={[0, 1]} height={220}
        xTicks={[0, 20, 40, 70]} yTicks={[0, 0.5, 1]} xLabel="update n" yLabel="state"
        series={[{ points: pair.rows.map(r => [r.iteration, r.reference]), colour: c.first, width: 1.6 }, { points: pair.rows.map(r => [r.iteration, r.other]), colour: c.second, dashed: true, width: 1.6 }]}
        references={[{ axis: 'x', value: s.cursor, colour: c.text }]} />
      <DynPlot label="log₁₀ of the separation over 70 updates; exact zeros marked on the floor" xDomain={[0, 70]} yDomain={[-18, 1]} height={220}
        xTicks={[0, 20, 40, 70]} yTicks={[-18, -12, -6, 0]} xLabel="update n" yLabel="log₁₀ |x′ₙ − xₙ|"
        series={[{ points: logSeparation, colour: c.correction, width: 1.6 }, ...(zeros.length ? [{ points: zeros, colour: c.guide, connect: false, marks: 'open', markSize: 3 }] : [])]}
        references={[{ axis: 'x', value: s.cursor, colour: c.text }]} />
      <DynKey items={[[{ colour: c.first }, 'reference xₙ'], [{ colour: c.second, shape: 'dashed' }, 'partner x′ₙ'], [{ colour: c.correction }, 'log₁₀ separation']]} />
    </DynFigure>
    <FlowControls>
      <FlowChoice label="growth r" options={[[3.9, '3.9'], [2.5, '2.5']]} value={s.r} onChange={r => sensitivity.set({ r })} />
      <DynNumberEditor name="difference δ" value={s.delta} draft={s.drafts.delta} validate={pairValidator(s, 'delta')} hint="0, or 10⁻¹² ≤ |δ| ≤ 0.01"
        onDraft={text => sensitivity.draft('delta', text)} onCommit={delta => sensitivity.set({ delta })} />
      <FlowSlider name="update" value={s.cursor} min={0} max={70} step={1} format={v => String(v)} onChange={cursor => sensitivity.set({ cursor })} />
      <button type="button" onClick={sensitivity.reset}>Reset r = 3.9, δ = 10⁻⁶, update 20</button>
    </FlowControls>
    <FlowReadout>Requested δ = {dynNumber(s.delta, 6)}; representable δ = <strong>{dynNumber(pair.actualInitialDifference, 16)}</strong>. At update {s.cursor} the separation is <strong>{row.separation === 0 ? 'exactly 0' : dynNumber(row.separation, 6)}</strong>. Finite tangent average from x₀ (natural log, 1,000 discarded, 2,000 averaged): <strong>{exponent.estimate === null ? '−∞ (an exact zero derivative occurred)' : dynNumber(exponent.estimate, 6)}</strong> per update.</FlowReadout>
  </FlowLab>;
}

// D33 — the critical state x = 0.5: zero tangent derivative but a nonzero finite difference.
export function CriticalState() {
  const r = 3.9, delta = 1e-6;
  const F = x => r * x * (1 - x);
  const actual = F(0.5 + delta) - F(0.5);
  return <DynFigure id="D33" label="Logistic graph near its peak x = 0.5 at r = 3.9"
    caption={`The graph is horizontal at x = 0.5, so the tangent sends any displacement to 0. The actual pair 0.5 and 0.5 + 10⁻⁶ differs after one update by −rδ² = −3.9 × 10⁻¹² (computed in binary64: ${dynNumber(actual, 6)}). Both statements are correct; they describe different quantities.`}>
    <DynPlot label="Peak of the logistic graph between 0.49 and 0.51 with a horizontal tangent, drawn as F(x) − 0.975 in units of 10⁻⁴" xDomain={[0.49, 0.51]} yDomain={[-4.5, 1]} height={260}
      xTicks={[0.49, 0.5, 0.51]} yTicks={[-4, -2, 0]} xLabel="x (window width 0.02)" yLabel="(F(x) − 0.975) × 10⁴"
      series={[{ points: dynSamples(0.49, 0.51, v => (F(v) - 0.975) * 1e4, 80), colour: c.derived }, { points: [[0.49, 0], [0.51, 0]], colour: c.exact, dashed: true }]}>
      {({ x, y }) => <g><DynPoint x={x(0.5)} y={y(0)} colour={c.first} /><DynText x={x(0.5)} y={y(0) - 12} anchor="middle" colour={c.exact}>tangent slope 0 at F(0.5) = 0.975</DynText></g>}
    </DynPlot>
    <ul className="dyn-values"><li>tangent displacement after one update: <strong>0</strong> (log = −∞)</li><li>actual pair difference: <strong>{dynNumber(actual, 6)}</strong></li></ul>
  </DynFigure>;
}

// D34 — a positive tangent rate on a fixed reference orbit.
export function UnstableFixedReference() {
  const pair = logisticSensitivity({ growth: 4, initial: 0.75, difference: 1e-6, steps: 22 });
  return <DynFigure id="D34" label="Fixed reference 0.75 at r = 4 with a nearby partner leaving it"
    caption="At r = 4, F(0.75) = 0.75, so the reference sequence never changes; yet |F′(0.75)| = 2 at every step, giving a finite exponent ln 2 ≈ 0.693147. The partner started 10⁻⁶ away; its separation alternates in sign and doubles until it reaches the size of the interval near update 20. A positive rate on a period-one orbit is not chaos.">
    <DynPlot label="Reference constant at 0.75 and the partner orbit leaving after about 20 updates" xDomain={[0, 22]} yDomain={[0, 1]} height={220}
      xTicks={[0, 10, 22]} yTicks={[0, 0.75, 1]} xLabel="update n" yLabel="state"
      series={[{ points: pair.rows.map(r => [r.iteration, r.reference]), colour: c.first, width: 2.4 }, { points: pair.rows.map(r => [r.iteration, r.other]), colour: c.second, dashed: true, width: 1.6, marks: 'square', markSize: 2.5 }]} />
    <DynPlot label="log₁₀ separation rising by log₁₀ 2 per update from −6" xDomain={[0, 22]} yDomain={[-7, 1]} height={200}
      xTicks={[0, 10, 22]} yTicks={[-6, -3, 0]} xLabel="update n" yLabel="log₁₀ separation"
      series={[{ points: pair.rows.filter(r => r.separation > 0).map(r => [r.iteration, Math.log10(r.separation)]), colour: c.correction }, { points: [[0, -6], [20, -6 + 20 * Math.log10(2)]], colour: c.exact, dashed: true }]} />
    <DynKey items={[[{ colour: c.first }, 'fixed reference 0.75'], [{ colour: c.second, shape: 'dashed' }, 'partner from 0.750001'], [{ colour: c.exact, shape: 'dashed' }, 'tangent prediction: ×2 per update']]} />
  </DynFigure>;
}

// D35 — a constructed growth budget, and renormalized tangent measurement.
export function GrowthBudget() {
  const crossing = Math.log(2000) / 0.4;
  return <DynFigure id="D35" label="Constructed error curve 10⁻⁵ exp(0.4n) crossing the tolerance 0.02"
    caption={<>Upper: a constructed growth model e(n) = 10⁻⁵e<sup>0.4n</sup> on a base-10 axis crosses the tolerance 0.02 at n = ln(2000)/0.4 ≈ {dynNumber(crossing, 4)}, between updates 19 and 20. It is an illustration, not a fit to a logistic run. Lower: tangent renormalization multiplies a tiny vector, records its gain, rescales it, and repeats along the same reference orbit.</>}>
    <DynPlot label="Straight rising line on a log axis crossing a dashed tolerance line near n = 19" xDomain={[0, 25]} yDomain={[-5, -1]} height={240}
      xTicks={[0, 10, 19, 25]} yTicks={[-5, -3, Math.log10(0.02), -1]} margin={{ left: 72 }} xLabel="update n" yLabel="log₁₀ e(n)"
      series={[{ points: dynSamples(0, 25, n => Math.log10(1e-5) + 0.4 * n / Math.LN10), colour: c.correction }]}
      references={[{ axis: 'y', value: Math.log10(0.02), colour: c.guide }, { axis: 'x', value: crossing, colour: c.text }]}>
      {({ x, y }) => <DynText x={x(24.5)} y={y(Math.log10(0.02)) + 18} anchor="end" colour={c.guide}>tolerance 0.02</DynText>}
    </DynPlot>
    <DynScene label="Renormalization: a short tangent vector is multiplied, its gain is recorded, and it is rescaled back to its starting length" width={440} height={110}>
      {[0, 1, 2].map(k => <g key={k}>
        <DynArrow x1={30 + k * 140} y1={60} x2={60 + k * 140} y2={60} colour={c.derived} />
        <DynArrow x1={70 + k * 140} y1={60} x2={140 + k * 140} y2={60} colour={c.correction} dashed />
        <DynText x={45 + k * 140} y={45} anchor="middle" colour={c.derived}>v</DynText>
        <DynText x={105 + k * 140} y={88} anchor="middle" colour={c.correction}>gain {k + 1}</DynText>
      </g>)}
      <DynText x={20} y={20} colour={c.text}>multiply, record the gain, rescale v, repeat</DynText>
    </DynScene>
  </DynFigure>;
}
