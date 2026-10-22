import { useState } from 'react';
import { intervalCoverageState, predictionWidths, pairedTailState, practicalEffectState, plannedPowerState, proportionIntervals, proportionCoverageState, optionalLooksState, signFlipState, t4Density, inferenceNumber as num } from '../../data/hypothesis-testing-models.js';
import data from '../../data/hypothesis-testing-reading-flow-data.json';
import { INK, SELECT, COMPARE, signed, scale, Drawing, Block, Table, Axis, Interval, Density, Mass } from './HypothesisTestingDrawings.jsx';
import { IntervalPlot, DatasetPlot, PowerPlot, BinomialIntervalsPlot, CountCoveragePlot, FamilyUnionPlot, OptionalPlot, OptionalTables, ObservedPairsPlot } from './HypothesisTestingFigures.jsx';
function Range({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = ''
}) {
  return <label>{label}: <strong>{num(value, 3)}{unit}</strong><input aria-label={label} type="range" value={value} min={min} max={max} step={step} onChange={e => onChange(Number(e.target.value))} /></label>;
}
function Choice({
  label,
  value,
  onChange,
  options
}) {
  return <label>{label}<select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
}
function Readout({
  rows
}) {
  return <dl className="hf-readout" aria-live="polite">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
const levels = [[90, '90%'], [95, '95%'], [99, '99%']];
function CoveragePlot({
  state
}) {
  const x = scale(60, 140);
  return <Drawing title={`All 40 ${state.varianceMode}-variance confidence intervals against the fixed truth 100 ms`} height={615}><path d={`M${x(100)},25V543`} stroke={COMPARE} strokeDasharray="5 4" />{state.intervals.map((r, i) => {
      const y = 35 + i * 13;
      return <g key={r.index}>{i % 5 === 0 && <text x="16" y={y + 5}>{r.index}</text>}<Interval x={x} low={r.low} high={r.high} mean={r.mean} y={y} domain={[60, 140]} color={r.covers ? SELECT : INK} dashed={!r.covers} />{!r.covers && <path d={`M${x(r.mean) - 3},${y - 3}l6,6m-6,0l6,-6`} stroke={INK} />}</g>;
    })}<Axis x={x} ticks={[60, 80, 100, 120, 140]} y={550} label="endpoints (ms); truth 100" /></Drawing>;
}
function CoverageTable({
  state
}) {
  return <Table title={`all 40 intervals in batch ${state.batch}`} headers={['Experiment', 'Mean (ms)', 'SD used (ms)', 'SE (ms)', 'Lower', 'Upper', 'Contains 100?']} rows={state.intervals.map(r => [r.index, num(r.mean, 4), num(r.sd, 4), num(r.se, 4), num(r.low, 4), num(r.high, 4), r.covers ? 'Yes' : 'No'])} />;
}
function CoverageLab({
  estimated = false
}) {
  const [n, setN] = useState(25),
    [level, setLevel] = useState(95),
    [batch, setBatch] = useState(0),
    [mode, setMode] = useState(estimated ? 'estimated' : 'known');
  const s = intervalCoverageState(n, level, batch, mode),
    reset = () => {
      setN(25);
      setLevel(95);
      setBatch(0);
      setMode(estimated ? 'estimated' : 'known');
    };
  return <Block lab id={estimated ? 'estimated-coverage' : 'confidence-coverage'} title={estimated ? 'Estimated and known denominators on the same stream of means' : 'Forty experiments vary while the generating mean stays fixed'} caption={estimated ? 'Estimated widths use an independent χ² variance factor for each experiment; switching to known σ keeps every mean and changes only the interval rule.' : 'σ = 10 ms is known and μ = 100 ms is the fixed generating mean. Solid amber intervals contain the truth; crossed dashed intervals miss it. One finite batch need not hit the procedure target exactly.'}><CoveragePlot state={s} /><div className="hf-controls"><Range label={estimated ? 'Estimated coverage sample size' : 'Coverage sample size'} value={n} onChange={setN} min={5} max={100} step={5} /><Choice label={estimated ? 'Estimated coverage confidence' : 'Coverage confidence'} value={level} onChange={v => setLevel(Number(v))} options={levels} />{estimated && <Choice label="Coverage variance rule" value={mode} onChange={setMode} options={[['estimated', 'Estimated SD / t interval'], ['known', 'Known σ / z interval']]} />}<button type="button" onClick={() => setBatch(b => Math.min(1000000, b + 1))} disabled={batch === 1000000}>New batch</button><button type="button" onClick={reset}>Reset {estimated ? 'estimated coverage' : 'coverage'}</button></div><Readout rows={[['This batch', `${s.covered}/40 contain 100 (${(s.covered * 2.5).toFixed(1)}%)`], ['Procedure target', `${level}% under the stated model`], ['Critical multiplier', `${num(s.critical, 6)}${mode === 'estimated' ? `; df = ${n - 1}` : ''}`], ['Batch', s.batch]]} /><CoverageTable state={s} /></Block>;
}
export function ConfidenceCoverageLab() {
  return <CoverageLab />;
}
export function EstimatedCoverageLab() {
  return <CoverageLab estimated />;
}
export function MeanPredictionLab() {
  const [n, setN] = useState(25),
    [level, setLevel] = useState(95),
    s = predictionWidths(n, level);
  return <Block lab id="mean-prediction" title="More observations narrow the mean interval while future noise remains" caption="Both intervals are centered on the observed mean 100 ms, with known population SD 10 ms, on one fixed axis. An arrow marks an endpoint beyond the drawn 75–125 ms range."><IntervalPlot rows={[{
      label: `${level}% confidence / mean`,
      mean: 100,
      low: 100 - s.meanHalfWidth,
      high: 100 + s.meanHalfWidth
    }, {
      label: `${level}% prediction / next reading`,
      mean: 100,
      low: 100 - s.predictionHalfWidth,
      high: 100 + s.predictionHalfWidth,
      color: COMPARE,
      dashed: true
    }]} domain={[75, 125]} ticks={[75, 85, 100, 115, 125]} references={[100]} label="interval endpoints (ms)" /><div className="hf-controls"><Range label="Prediction sample size" value={n} onChange={setN} min={5} max={100} /><Choice label="Prediction confidence" value={level} onChange={v => setLevel(Number(v))} options={levels} /><button type="button" onClick={() => {
        setN(25);
        setLevel(95);
      }}>Reset prediction</button></div><Readout rows={[['Mean half-width (ms)', num(s.meanHalfWidth, 6)], ['Next-reading half-width (ms)', num(s.predictionHalfWidth, 6)], ['Mean variance (ms²)', num(100 / n, 6)], ['Future-reading variance (ms²)', num(100 + 100 / n, 6)]]} /></Block>;
}
export function NullTailLab() {
  const [alternative, setAlternative] = useState('two-sided'),
    [reference, setReference] = useState(0);
  const s = pairedTailState({
      alternative,
      reference
    }),
    threshold = Math.abs(s.t);
  const regions = alternative === 'two-sided' ? [[-Infinity, -threshold, SELECT], [threshold, Infinity, SELECT]] : alternative === 'greater' ? [[s.t, Infinity, SELECT]] : [[-Infinity, s.t, SELECT]];
  return <Block lab id="null-tail" title="Move a declared null reference and inspect its tail event" caption="The density is Student t₄: its coordinate is dimensionless and shaded area is probability. The dashed amber line is the observed t for the chosen μ₀; the interval below it is the matching 95% confidence set in milliseconds, with μ₀ as the dashed cyan line."><Density fn={t4Density} domain={[-8, 8]} ticks={[-8, -4, 0, 4, 8]} regions={regions} reference={s.t} label="t under H₀ (Student t₄)" /><IntervalPlot rows={[{
      label: `Matching 95% ${alternative === 'two-sided' ? 'two-sided' : alternative === 'greater' ? 'lower-bound' : 'upper-bound'} set`,
      mean: s.mean,
      low: s.low,
      high: s.high
    }]} domain={[-8, 10]} ticks={[-8, -4, 0, 4, 8]} references={[reference]} /><div className="hf-controls"><Choice label="Test alternative" value={alternative} onChange={setAlternative} options={[['two-sided', 'Two-sided / μ≠μ₀'], ['greater', 'Upper tail / μ>μ₀'], ['less', 'Lower tail / μ<μ₀']]} /><Range label="Null reference μ₀" value={reference} onChange={setReference} min={-1} max={2} step={.25} unit=" ms" /><button type="button" onClick={() => {
        setAlternative('two-sided');
        setReference(0);
      }}>Reset null tail</button></div><Readout rows={[['Observed t (df 4)', signed(s.t, 6)], ['Shaded tail probability p', num(s.p, 6)], ['Matching 95% set (ms)', `[${signed(s.low, 6)}, ${signed(s.high, 6)}]`], ['Decision at α = .05', s.reject ? 'Reject this null' : 'Do not reject this null']]} /></Block>;
}
export function PracticalEffectLab() {
  const [preset, setPreset] = useState('original'),
    [tolerance, setTolerance] = useState(.5),
    s = practicalEffectState(preset, tolerance);
  return <Block lab id="practical-effect" title="One dataset's location and spread against three declared questions" caption="Dashed lines mark −Δ, 0 and +Δ. The amber 90% interval belongs to the two one-sided α = .05 tests: both endpoints must lie strictly inside the band. The dashed cyan 95% interval answers the separate two-sided zero question."><DatasetPlot values={s.values} /><IntervalPlot rows={[{
      label: '90% / equivalence',
      mean: s.mean,
      low: s.low90,
      high: s.high90,
      color: SELECT
    }, {
      label: '95% / two-sided zero test',
      mean: s.mean,
      low: s.low95,
      high: s.high95,
      dashed: true,
      color: COMPARE
    }]} domain={[-5, 7]} ticks={[-4, -2, 0, 2, 4, 6]} references={[-tolerance, 0, tolerance]} /><div className="hf-controls"><Choice label="Effect dataset" value={preset} onChange={setPreset} options={[['original', 'Original contrasts d'], ['shifted', 'Every saving +1 ms'], ['centered', 'd − 2: mean zero'], ['precise', '(d − 2)/4: quarter spread']]} /><Range label="Equivalence tolerance Δ" value={tolerance} onChange={setTolerance} min={.25} max={2} step={.25} unit=" ms" /><button type="button" onClick={() => {
        setPreset('original');
        setTolerance(.5);
      }}>Reset practical effect</button></div><Readout rows={[['Test against −Δ: p', num(s.lowerP, 6)], ['Test against +Δ: p', num(s.upperP, 6)], ['Equivalence established?', s.equivalent ? 'Yes: both one-sided tests reject' : 'No: at least one test does not reject'], ['Two-sided zero-effect p', num(s.pZero, 6)], ['Greater-than-1 ms p', num(s.pUseful, 6)]]} /></Block>;
}
export function PlannedPowerLab() {
  const [n, setN] = useState(25),
    [effect, setEffect] = useState(2),
    s = plannedPowerState(n, 4, effect, .05, 'greater');
  return <Block lab id="planned-power" title="Plan with a hypothetical effect before observing a study" caption="σ = 4 ms and the one-sided α = .05 rule stay fixed. The null and alternative drawings share their axes and density units per millisecond. Changing the plan changes a prospective sampling model; it does not estimate an observed effect's power."><PowerPlot state={s} /><div className="hf-controls"><Range label="Planned independent n" value={n} onChange={setN} min={5} max={200} /><Range label="Hypothetical saving δ" value={effect} onChange={setEffect} min={0} max={4} step={.25} unit=" ms" /><button type="button" onClick={() => {
        setN(25);
        setEffect(2);
      }}>Reset power plan</button></div><Readout rows={[['Mean SE (ms)', num(s.se, 6)], ['Cutoff (ms)', num(s.boundary, 6)], ['Power', num(s.power, 6)], ['β, failure to reject', num(s.beta, 6)]]} /></Block>;
}
export function ProportionIntervalLab() {
  const [n, setN] = useState(10),
    [k, setK] = useState(0),
    [level, setLevel] = useState(95),
    s = proportionIntervals(k, n, level);
  return <Block lab id="proportion-interval" title="The observed count determines each interval rule" caption="Filled S marks are observed successes; open F marks are failures. All three methods use the same count and confidence level. Wald endpoints outside [0, 1] stay visible as outputs of that rule instead of being clipped into valid probabilities."><BinomialIntervalsPlot n={n} k={k} level={level} /><div className="hf-controls"><Range label="Observed binomial successes" value={k} onChange={setK} min={0} max={n} /><Range label="Binomial sample size" value={n} onChange={v => {
        setN(v);
        setK(a => Math.min(a, v));
      }} min={5} max={20} /><Choice label="Binomial confidence" value={level} onChange={v => setLevel(Number(v))} options={levels} /><button type="button" onClick={() => {
        setN(10);
        setK(0);
        setLevel(95);
      }}>Reset binomial interval</button></div><Readout rows={[['Observed fraction', `${k}/${n} = ${num(k / n, 6)}`], ['Wald interval', `[${signed(s.wald[0], 6)}, ${num(s.wald[1], 6)}]`], ['Wilson interval', `[${num(s.wilson[0], 6)}, ${num(s.wilson[1], 6)}]`], ['Exact interval', `[${num(s.exact[0], 6)}, ${num(s.exact[1], 6)}]`]]} /></Block>;
}
export function ProportionCoverageLab() {
  const [n, setN] = useState(10),
    [truth, setTruth] = useState(.04),
    s = proportionCoverageState(n, 0, truth);
  return <Block lab id="proportion-coverage" title="The hypothetical truth determines each method's coverage" caption="The dashed cyan line is the hypothetical truth p. Every possible count keeps its mass bar and its interval; amber intervals contain p and grey ones miss it. Nominal confidence stays 95%; coverage adds probability masses, not the number of containing intervals."><CountCoveragePlot state={s} showObserved={false} /><div className="hf-controls"><Range label="Coverage binomial n" value={n} onChange={setN} min={5} max={20} /><Range label="Hypothetical success probability p" value={truth} onChange={setTruth} min={0} max={1} step={.01} /><button type="button" onClick={() => {
        setN(10);
        setTruth(.04);
      }}>Reset binomial coverage</button></div><Readout rows={[['Wald coverage', num(s.coverage.wald, 6)], ['Wilson coverage', num(s.coverage.wilson, 6)], ['Clopper–Pearson coverage', num(s.coverage.exact, 6)], ['Nominal level', '95%']]} /></Block>;
}
export function MultipleChancesLab() {
  const [count, setCount] = useState(20),
    risk = -Math.expm1(count * Math.log1p(-.05));
  return <Block lab id="multiple-chances" title="One fixed look at an independent all-null family" caption={`Each circle is one test's false-rejection event; ${count > 8 ? `the first 8 of ${count} are drawn and` : ''} all ${count} enter the product. The amber bar is the union's probability on a 0–1 scale. The single-test α stays .05.`}><FamilyUnionPlot count={count} /><div className="hf-controls"><Range label="Simultaneous independent tests" value={count} onChange={setCount} min={1} max={100} /><button type="button" onClick={() => setCount(20)}>Reset family</button></div><Readout rows={[['No false alarm', num(.95 ** count, 6)], ['At least one false alarm', num(risk, 6)], ['Bonferroni per-test level', num(.05 / count, 6)]]} /></Block>;
}
export function OptionalLookLab() {
  const [maximum, setMaximum] = useState(8),
    s = optionalLooksState(maximum);
  return <Block lab id="optional-looks" title="A stopping rule changes the event that is counted" caption={`Each complete fair-coin path of length ${maximum} has probability 1/${2 ** maximum}. The tree shows prefixes up to look ${Math.min(6, maximum)}; the strips count every complete path. Strict p < .05 is fixed.`}><OptionalPlot state={s} /><div className="hf-controls"><Range label="Maximum fair-coin looks" value={maximum} onChange={setMaximum} min={1} max={12} /><button type="button" onClick={() => setMaximum(8)}>Reset repeated looks</button></div><Readout rows={[['Complete equal-weight paths', 2 ** maximum], ['Stopped at a first rejection', `${Math.round(s.cumulativeError * 2 ** maximum)} paths, probability ${num(s.cumulativeError, 6)}`], ['Rejected at the final look', `${Math.round(s.fixedError * 2 ** maximum)} paths, probability ${num(s.fixedError, 6)}`]]} /><OptionalTables state={s} /></Block>;
}
export function SignFlipLab() {
  const [preset, setPreset] = useState('original'),
    [mask, setMask] = useState(0),
    s = signFlipState(preset, mask),
    x = scale(-4, 4, 70, 390);
  return <Block lab id="sign-flip" title="Select one sign assignment without moving the observed reference" caption="The assignment multiplies each contrast by +1 or −1. All 32 labels stay in the null histogram, even when zeros create repeated values; amber bars are at least as extreme as the observed mean, and the dashed cyan line marks the selected assignment's mean. Using this reference needs a justified symmetry or randomization null."><Drawing title="Five transformed contrasts with their source IDs" height={250}>{s.current.transformed.map((v, i) => <g key={i}><text x="24" y={43 + i * 29}>{'ABCDE'[i]}</text><path d={`M${x(0)},${39 + i * 29}H${x(v)}`} stroke={INK} /><circle cx={x(v)} cy={39 + i * 29} r="4" fill={SELECT} /><text x={x(v) + (v < 0 ? -8 : 8)} y={44 + i * 29} textAnchor={v < 0 ? 'end' : 'start'}>{signed(v)}</text></g>)}<Axis x={x} ticks={[-4, -2, 0, 2, 4]} y={185} low={70} label="transformed contrasts (ms)" labelX={230} /></Drawing><Mass rows={s.histogram.map(r => ({
      ...r,
      mass: r.count / 32
    }))} keyName="mean" title="sign-flip means (ms)" domain={[-2.5, 2.5]} ticks={[-2, -1, 0, 1, 2]} marker={s.current.mean} /><div className="hf-controls"><Range label="Selected sign assignment" value={mask} onChange={setMask} min={0} max={31} /><Choice label="Sign dataset" value={preset} onChange={setPreset} options={[['original', 'Original contrasts'], ['allPositive', 'Five positive ones'], ['centered', 'Centered contrasts, two zeros']]} /><button type="button" onClick={() => {
        setPreset('original');
        setMask(0);
      }}>Reset signs</button></div><Readout rows={[['Selected multipliers A–E', s.current.signs.map(v => v > 0 ? '+1' : '−1').join(', ')], ['Selected sum / mean', `${signed(s.current.sum)} / ${signed(s.current.mean)}`], ['Observed sum / mean', `${signed(s.observedSum)} / ${signed(s.observedMean)}`], ['Exact conditional p', `${s.extremeCount}/32 = ${num(s.p, 6)}`]]} /><Table title="all 32 assignments; repeats keep their multiplicity" headers={['Mask', 'Multipliers A–E', 'Transformed A–E', 'Sum', 'Tail membership']} rows={s.assignments.map(r => [r.mask, r.signs.join(', '), r.transformed.join(', '), r.sum, r.extreme ? 'At least as extreme' : 'Not in tail'])} /></Block>;
}
export function ObservedSleepPairsLab() {
  const [person, setPerson] = useState(5),
    s = data.paired,
    r = data.rows[person - 1];
  return <Block lab id="observed-sleep-pairs" title="Highlight one source ID while all ten matched records stay in the analysis" caption="Filled points are drug 1; open points are drug 2. Amber marks the highlighted person, not a selected subset: the summary always uses all ten pairs. The source documentation does not establish random drug order or representative sampling."><ObservedPairsPlot person={person} /><div className="hf-controls"><Range label="Highlighted sleep person" value={person} onChange={setPerson} min={1} max={10} /><button type="button" onClick={() => setPerson(5)}>Reset observed pairs</button></div><Readout rows={[['Highlighted contrast', `person ${r.id}: ${signed(r.drug2)} − ${r.drug1 < 0 ? `(${signed(r.drug1)})` : signed(r.drug1)} = ${signed(r.difference)} hours`], ['Records in the analysis', '10 matched people, df 9'], ['Mean / SE (hours)', `${num(s.mean, 6)} / ${num(s.se, 6)}`], ['Paired 95% interval (hours)', `[${num(s.low, 6)}, ${num(s.high, 6)}]`]]} /><Table title="all paired source records, hours" headers={['R source ID', 'Drug 1', 'Drug 2', 'Drug 2 − drug 1']} rows={data.rows.map(row => [row.id, signed(row.drug1), signed(row.drug2), signed(row.difference)])} /></Block>;
}
