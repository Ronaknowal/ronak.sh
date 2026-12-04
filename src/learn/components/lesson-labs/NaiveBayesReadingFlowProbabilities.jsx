import { CalibrationRolePorts } from './NaiveBayesReadingFlowAnatomy.jsx';
import { reliabilityState } from '../../data/naive-bayes-models.js';
import { gaussianLogDensity } from '../../data/naive-bayes-models.js';
import { finite, vector, expectedLoss, action, integrated, betaCdf, logGamma, mixed, sum, classColors } from '../../data/naive-bayes-reading-flow-models.js';
import { Figure, Svg, Text, Lines, Sub, Arrow, Mark, Axis, Table, Result, Probability, Field, Choice, Controls, useDraft, num, f, pathFor } from './NaiveBayesReadingFlowElements.jsx';
function logOddsTicks(limit) {
  const step = [.5, 1, 2, 5, 10, 20, 50, 100].find(s => limit / s <= 2.5) || 200;
  const ticks = [];
  for (let k = -Math.floor(limit / step); k <= Math.floor(limit / step); k++) ticks.push(k * step);
  return ticks;
}
export function Reliability() {
  const m = useDraft({
      bins: '4',
      compression: 'false',
      selected: '0'
    }, d => {
      const result = reliabilityState(num(d.bins), d.compression === 'true');
      const selected = num(d.selected);
      if (!Number.isInteger(selected) || selected < 0 || selected > 5) throw Error('Use bin selector 0–5.');
      return {
        ...result,
        selected
      };
    }),
    v = m.value;
  return <Figure title="Case identities join bins before reliability points appear" caption="Every nonempty bin plots its mean prediction against its observed positive fraction; the dashed diagonal is equality and point size grows with the bin's case count. Empty bins have no point. Changing bins preserves individual predictions and proper losses.">
    <Svg height={624} label="Case to bin memberships and equal-axis reliability plot">
      <Axis x={60} y={340} width={300} height={300} xlabel="mean predicted p" ylabel="observed positive fraction" />
      <line x1={60} y1={340} x2={360} y2={40} stroke="#aaa" strokeDasharray="5 5" />
      {v.bins.filter(bin => bin.count > 0).map(bin => <g key={bin.index}>
        <circle cx={60 + 300 * bin.meanPrediction} cy={340 - 300 * bin.observedFraction} r={5 + bin.count} fill="#b79cff" fillOpacity={.8} stroke={bin.index === v.selected ? 'white' : '#b79cff'} strokeWidth={2} />
      </g>)}
      <Text x={12} y={424}>cases; white = in the selected bin</Text>
      {v.cases.map((item, j) => <Text key={item.id} x={12 + j % 2 * 214} y={452 + Math.floor(j / 2) * 26} color={v.bins[v.selected]?.cases.some(c => c.id === item.id) ? '#fff' : '#999'}>#{item.id}: p {f(item.probability, 2)} / y {item.outcome}</Text>)}
      <Text x={12} y={612}>
        {v.bins[v.selected] ? `selected bin ${v.selected}: n = ${v.bins[v.selected].count}` : 'no current bin selected'}
      </Text>
    </Svg>
    <Controls model={m}>
      <Choice label="Number of bins" value={m.draft.bins} onChange={x => m.edit('bins', x)} options={[2, 3, 4, 5, 6].map(x => [x, String(x)])} />
      <Choice label="Prediction route" value={m.draft.compression} onChange={x => m.edit('compression', x)} options={[['false', 'raw predictions'], ['true', 'compressed: .15 + .7p']]} />
      <Choice label="Selected bin index" value={m.draft.selected} onChange={x => m.edit('selected', x)} options={[0, 1, 2, 3, 4, 5].map(x => [x, String(x)])} />
    </Controls>
    <Table caption="Every bin membership, including empty bins" headers={['bin interval', 'case IDs', 'mean p', 'fraction y=1', 'count']} rows={v.bins.map(bin => [<><span className="nb-nowrap">{f(bin.lower, 3)}–{f(bin.upper, 3)}</span>{bin.index === v.binCount - 1 ? ' (closed at 1)' : ''}</>, bin.cases.map(x => x.id).join(', ') || 'empty', f(bin.meanPrediction), f(bin.observedFraction), bin.count])} />
    <Result>
      <p>Brier {f(v.brier)}; log loss {f(v.logLoss)}. Selecting an index beyond the current bin count highlights no bin.</p>
    </Result>
  </Figure>;
}
export function ProperLoss({
  staticOnly = false
}) {
  const m = useDraft({
      p: '.6666666666666666',
      q: '.3'
    }, d => ({
      p: finite(num(d.p), 0, 1, 'Reported probability'),
      q: finite(num(d.q), 0, 1, 'True frequency'),
      ...expectedLoss(num(d.p), num(d.q))
    })),
    v = m.value;
  const curves = Array.from({
    length: 101
  }, (_, j) => [j / 100, expectedLoss(j / 100, v.q).brier]);
  if (staticOnly) return <Figure title="One outcome produces a squared probability error" caption="The square's side is the prediction error p − y; its area is the realized Brier loss.">
    <Svg height={200} label="Common-unit realized error squares for p = 2/3">
      {[0, 1].map(y => <g key={y}>
        <Text x={12 + y * 228} y={26}>outcome y = {y}</Text>
        <rect x={12 + y * 228} y={44} width={150 * Math.abs(2 / 3 - y)} height={150 * Math.abs(2 / 3 - y)} fill={classColors[y]} opacity={.55} />
        <Text x={12 + y * 228} y={176}>side {y ? '1/3' : '2/3'}; area {y ? '1/9' : '4/9'}</Text>
      </g>)}
    </Svg>
  </Figure>;
  return <Figure title="Expected probability loss is minimized at the true frequency" caption="The Brier parabola includes the irreducible q(1−q). The white ring is the reported p; the gold dot is the minimum at the true q. Endpoint log losses use mathematical limits.">
    <Svg height={500} label="Expected Brier curve and realized outcome squares">
      <Axis x={60} y={280} width={300} height={230} xlabel="reported p" ylabel="expected Brier" />
      <path d={pathFor(curves, x => 60 + 300 * x, y => 280 - 230 * y)} fill="none" stroke="#b79cff" strokeWidth={3} />
      <circle cx={60 + 300 * v.p} cy={280 - 230 * v.brier} r={6} fill="none" stroke="white" strokeWidth={3} />
      <circle cx={60 + 300 * v.q} cy={280 - 230 * v.irreducible} r={5} fill="#e7c37d" />
      <Text x={12} y={360}>realized squares, one per possible outcome</Text>
      {[0, 1].map(y => <g key={y}>
        <rect x={60 + y * 180} y={374} width={100 * Math.abs(v.p - y)} height={100 * Math.abs(v.p - y)} fill={classColors[y]} opacity={.5} />
        <Text x={60 + y * 180} y={494}>y = {y}: area {f((v.p - y) ** 2)}</Text>
      </g>)}
    </Svg>
    <Controls model={m}>
      <Field label="Reported p" value={m.draft.p} onChange={x => m.edit('p', x)} help="0–1" />
      <Field label="True positive frequency q" value={m.draft.q} onChange={x => m.edit('q', x)} help="0–1" />
    </Controls>
    <Result>
      <p>Expected Brier {f(v.brier)} = excess {f(v.excess)} + irreducible {f(v.irreducible)}. Expected log loss {f(v.logLoss)}.</p>
      <p>Both realized squares use one side scale, so their areas compare directly.</p>
    </Result>
  </Figure>;
}
export function CalibrationPorts() {
  return <Figure title="A calibrator learns from new predictions and their targets" caption="The seed-2026 experiment uses separate 800 / 800 / 1,200 case roles.">
    <CalibrationRolePorts />
    <Result><p>The fitted sigmoid changes 63 decisions at .5, with Brier .147984→.131472. Its [.8,1] bin is empty, so the separately fixed .8 action rule flags no test cases.</p></Result>
  </Figure>;
}
export function Mapping() {
  const m = useDraft({
      score: 'probability',
      method: 'sigmoid'
    }, d => d),
    v = m.value;
  const lower = v.score === 'probability' ? 0 : -3,
    upper = v.score === 'probability' ? 1 : 3;
  const sigmoid = s => 1 / (1 + Math.exp(-(v.score === 'probability' ? 4 * (s - .5) : s)));
  const points = Array.from({
    length: 101
  }, (_, j) => {
    const s = lower + (upper - lower) * j / 100;
    return [s, v.method === 'sigmoid' ? sigmoid(s) : .3];
  });
  return <Figure title="Name the supplied score before fitting a probability map" caption={<>These mapping shapes are illustrative, with fixed toy parameters. GaussianNB supplies probabilities; a model with <code>decision_function</code> can supply margins.</>}>
    <Svg height={520} label="Score interface to mapped probability and adjacent-block pooling">
      <Axis x={60} y={270} width={340} height={220} xmin={lower} xmax={upper} xTicks={v.score === 'probability' ? [0, .25, .5, .75, 1] : [-3, -1.5, 0, 1.5, 3]} xlabel={v.score === 'probability' ? 'base probability score' : 'base decision margin'} ylabel="mapped probability" />
      <path d={pathFor(points, s => 60 + 340 * (s - lower) / (upper - lower), p => 270 - 220 * p)} fill="none" stroke="#b79cff" strokeWidth={3} />
      <Text x={12} y={352}>two equal-size adjacent blocks</Text>
      <rect x={60} y={364} width={120} height={60} fill="none" stroke="#78d3ea" />
      <rect x={180} y={364} width={120} height={60} fill="none" stroke="#78d3ea" />
      <Text x={120} y={400} anchor="middle">rate .4</Text>
      <Text x={240} y={400} anchor="middle">rate .2</Text>
      <Text x={12} y={454}>decreasing → pool both</Text>
      <rect x={60} y={466} width={240} height={44} fill="none" stroke="#78d3ea" />
      <Text x={180} y={494} anchor="middle">pooled rate .3</Text>
    </Svg>
    <Controls model={m}>
      <Choice label="Score interface" value={m.draft.score} onChange={x => m.edit('score', x)} options={[['probability', 'GaussianNB probability'], ['margin', 'SVM decision margin']]} />
      <Choice label="Mapping mechanism" value={m.draft.method} onChange={x => m.edit('method', x)} options={[['sigmoid', 'sigmoid shape'], ['isotonic', 'isotonic adjacent-pool shape']]} />
    </Controls>
    <Result>
      <p>{v.method === 'sigmoid' ? `Toy map: sigmoid(${v.score === 'probability' ? '4(s−.5)' : 's'}).` : 'Two equally sized adjacent groups become one constant .3 step.'} The fitted sigmoid's empty high bin is a separate measured observation.</p>
    </Result>
  </Figure>;
}
export function Costs() {
  const m = useDraft({
      p: '.75',
      fp: '4',
      fn: '1'
    }, d => {
      finite(num(d.fp), 1, 20, 'False-positive cost');
      finite(num(d.fn), 1, 20, 'False-negative cost');
      return action(num(d.p), num(d.fp), num(d.fn));
    }),
    v = m.value,
    maximum = Math.max(v.fp, v.fn),
    px = p => 60 + 340 * p,
    py = c => 270 - 220 * c / maximum;
  return <Figure title="An action compares expected costs, not class marks" caption="Positive costs set the line heights and their crossing. At equality the policy chooses allow. A preferred positive class can still have an allow action.">
    <Svg height={436} label="Expected flag and allow cost lines with current probability and crossing">
      <Axis x={60} y={270} width={340} height={220} ymin={0} ymax={maximum} yTicks={[0, maximum / 4, maximum / 2, maximum * 3 / 4, maximum]} xlabel="spam probability p" ylabel="expected cost per case" />
      <line x1={px(0)} y1={py(v.fp)} x2={px(1)} y2={py(0)} stroke="#b79cff" strokeWidth={3} />
      <line x1={px(0)} y1={py(0)} x2={px(1)} y2={py(v.fn)} stroke="#78d3ea" strokeWidth={3} />
      <line x1={px(v.p)} y1={50} x2={px(v.p)} y2={270} stroke="white" strokeDasharray="5 4" />
      <circle cx={px(v.threshold)} cy={py(v.fn * v.threshold)} r={6} fill="white" />
      <Text x={12} y={346} color="#b79cff">violet: flag costs C<Sub>FP</Sub> × (1 − p)</Text>
      <Text x={12} y={372} color="#78d3ea">cyan: allow costs C<Sub>FN</Sub> × p</Text>
      <Text x={12} y={398}>white dot: crossing p = {f(v.threshold)}</Text>
      <Text x={12} y={422}>dashed: current p = {f(v.p)}</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Spam probability p" value={m.draft.p} onChange={x => m.edit('p', x)} help="0–1" />
      <Field label="False-positive cost" value={m.draft.fp} onChange={x => m.edit('fp', x)} help="1–20" />
      <Field label="False-negative cost" value={m.draft.fn} onChange={x => m.edit('fn', x)} help="1–20" />
    </Controls>
    <Result>
      <p>Flag cost {f(v.flag)}; allow cost {f(v.allow)}. Preferred class {v.preferred}; action {v.action}. Threshold {f(v.threshold)}.</p>
    </Result>
  </Figure>;
}
export function LinearOdds() {
  const m = useDraft({
      counts: '1, 1'
    }, d => {
      const counts = vector(d.counts, {
        minLength: 2,
        maxLength: 2,
        low: 0,
        high: 20,
        integer: true
      });
      return {
        counts,
        terms: [Math.log(2), counts[0] * Math.log(28 / 11), counts[1] * Math.log(7 / 22)]
      };
    }),
    v = m.value;
  const [free, meeting] = v.counts,
    odds = sum(v.terms),
    limit = Math.max(1, ...v.terms.map(Math.abs)),
    scale = 180 / limit,
    colors = ['#ccc', '#b79cff', '#93b5f5'];
  return <Figure title="The count-plane point and odds contributions use the same named inputs" caption="The white line is the zero-odds boundary and the violet dot is the current counts. Fixed-table linear log odds do not say whether fitting maximized joint likelihood, conditional likelihood or a margin objective.">
    <Svg height={628} label="Count plane exact linear zero odds boundary and signed contribution bars">
      <Axis x={60} y={330} width={300} height={300} xmin={0} xmax={20} ymin={0} ymax={20} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 5, 10, 15, 20]} xlabel="free count" ylabel="meeting count" />
      <path d={pathFor(Array.from({
        length: 101
      }, (_, i) => i * .2).map(x => [x, -(Math.log(2) + x * Math.log(28 / 11)) / Math.log(7 / 22)]).filter(([_, y]) => y <= 20), x => 60 + 15 * x, y => 330 - 15 * y)} stroke="white" strokeWidth={2} fill="none" />
      <circle cx={60 + 15 * free} cy={330 - 15 * meeting} r={7} fill="#b79cff" stroke="white" />
      {v.terms.map((term, j) => {
        const y = 420 + j * 52;
        return <g key={j}>
          <Text x={12} y={y}>{['prior', 'free', 'meeting'][j]}: {f(term)}</Text>
          <rect x={Math.min(220, 220 + term * scale)} y={y + 8} width={Math.abs(term * scale)} height={20} fill={colors[j]} />
        </g>;
      })}
      <line x1={220} y1={404} x2={220} y2={576} stroke="white" />
      <line x1={40} y1={576} x2={400} y2={576} stroke="#bbb" />
      {logOddsTicks(limit).map(t => <g key={t}>
        <line x1={220 + t * scale} y1={576} x2={220 + t * scale} y2={581} stroke="#bbb" />
        <Text x={220 + t * scale} y={598} anchor="middle">{f(t, 2)}</Text>
      </g>)}
      <Text x={220} y={622} anchor="middle">log-odds contribution</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Free and meeting counts" value={m.draft.counts} onChange={x => m.edit('counts', x)} vector help="two integers 0–20" />
    </Controls>
    <Result>
      <p>log 2 + {free} log(28/11) + {meeting} log(7/22) = {f(odds)}. Model spam probability {f(1 / (1 + Math.exp(-odds)))}.</p>
    </Result>
  </Figure>;
}
export function Integration() {
  const m = useDraft({
      shapes: '4, 1',
      counts: '2, 0'
    }, d => {
      const shapes = vector(d.shapes, {
          minLength: 2,
          maxLength: 2,
          low: .01,
          high: 100
        }),
        counts = vector(d.counts, {
          minLength: 2,
          maxLength: 2,
          low: 0,
          high: 2,
          integer: true
        });
      if (sum(counts) > 2) throw Error('Trace at most two future positions: counts must total 0–2.');
      return integrated(shapes, counts);
    }),
    v = m.value;
  const slots = v.counts.flatMap((n, j) => Array(n).fill(j)),
    first = slots[0],
    second = slots[1],
    letter = j => j === 0 ? 'A' : 'B',
    tint = j => j === 0 ? '#b79cff' : '#78d3ea';
  const [a, b] = v.shapes;
  const curve = Array.from({
    length: 199
  }, (_, j) => {
    const x = (j + 1) / 200;
    const log = (a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x) - logGamma(a) - logGamma(b) + logGamma(a + b);
    return [x, Math.exp(log)];
  });
  const peak = Math.max(...curve.map(p => p[1]));
  const branch = (top, name, color, factor, formula) => <g>
    <ellipse cx={220} cy={top} rx={150} ry={24} fill="none" stroke={color} />
    <Text x={220} y={top + 6} anchor="middle">{name}</Text>
    {v.n === 0 ? <Text x={12} y={top + 60}>empty future event: no draw; mass 1</Text> : [first, second].map((j, i) => j !== undefined && <g key={i}>
      <Arrow x1={190 + i * 60} y1={top + 24} x2={110 + i * 220} y2={top + 44} />
      <Text x={110 + i * 220} y={top + 66} anchor="middle" color={tint(j)}>{letter(j)}: {f(factor(j, i))}</Text>
      <Text x={110 + i * 220} y={top + 90} anchor="middle">{formula(j, i)}</Text>
    </g>)}
  </g>;
  const sequential = (j, i) => i ? (v.shapes[j] + (j === first ? 1 : 0)) / (v.total + 1) : v.shapes[j] / v.total;
  return <Figure title="Both future positions share one uncertain composition" caption="At fixed θ the draws are conditionally independent. Integrating their complete event over the shared θ induces dependence.">
    <Svg height={second !== undefined ? 676 : 620} label="Beta density and explicit fixed-mean versus shared sequential predictive factors">
      <Axis x={70} y={260} width={330} height={200} ymin={0} ymax={peak} yTicks={[0, peak / 2, peak]} xlabel="θ(A); θ(B) = 1 − θ(A)" ylabel="density per θ unit" />
      <path d={pathFor(curve, x => 70 + 330 * x, y => 260 - 200 * y / peak)} stroke="#b79cff" fill="none" strokeWidth={3} />
      <line x1={70 + 330 * v.mean[0]} y1={60} x2={70 + 330 * v.mean[0]} y2={260} stroke="white" strokeDasharray="5 4" />
      <Text x={12} y={340}>dashed: mean θ(A) = {f(v.mean[0])}</Text>
      {branch(384, 'fixed mean composition', '#aaa', j => v.mean[j], j => `${f(v.shapes[j])}/${f(v.total)}`)}
      {branch(514, 'shared uncertain θ', '#b79cff', sequential, (j, i) => i ? `(${f(v.shapes[j])}+${j === first ? 1 : 0})/(${f(v.total)}+1)` : `${f(v.shapes[j])}/${f(v.total)}`)}
      {second !== undefined && <>
        <Arrow x1={130} y1={616} x2={310} y2={616} dashed />
        <Lines x={220} y={644} lines={['the first draw updates the next factor']} anchor="middle" />
      </>}
    </Svg>
    <Controls model={m}>
      <Field label="Posterior shapes for A, B" value={m.draft.shapes} onChange={x => m.edit('shapes', x)} vector help="two positive shapes, .01–100" />
      <Field label="Future counts of A, B" value={m.draft.counts} onChange={x => m.edit('counts', x)} vector help="two integers with total 0–2" />
    </Controls>
    <p>{v.shapes[0] < 1 ? 'Left endpoint density is +∞. ' : ''}{v.shapes[1] < 1 ? 'Right endpoint density is +∞. ' : ''}The plotted peak is the maximum of the labelled interior samples (.005–.995); the interval masses include the endpoints.</p>
    <Table caption="Shapes and mean composition" headers={['identity', 'shape', 'mean', 'future count']} rows={v.shapes.map((shape, j) => [<span style={{
      color: tint(j)
    }}>
        {letter(j)}
      </span>, f(shape), f(v.mean[j]), v.counts[j]])} />
    <Table caption="Probability intervals under the shared Beta composition" headers={['interval', 'mass']} rows={[0, .25, .5, .75].map(left => [<span className="nb-nowrap">{left}–{left + .25}</span>, f(betaCdf(left + .25, ...v.shapes) - betaCdf(left, ...v.shapes))])} />
    {v.n === 2 && <Table caption="Ordered events merge into one count event" headers={['order', 'plug-in ordered mass', 'integrated ordered mass']} rows={v.counts[0] === 1 ? [['AB', f(v.plugin / 2), f(v.integrated / 2)], ['BA', f(v.plugin / 2), f(v.integrated / 2)]] : [[v.counts[0] === 2 ? 'AA' : 'BB', f(v.plugin), f(v.integrated)]]} />}
    <Result>
      <p>The drawing traces the future positions in one representative order; the counts and their multiplicity determine the event. For the default AA, fixed factors 4/5 × 4/5 give 16/25; shared sequential factors 4/5 × 5/6 give 2/3.</p>
      <p>Count multiplicity {f(Math.exp(v.logCoefficient))}. Plug-in mass {f(v.plugin)}; integrated mass {f(v.integrated)}. Zero future length gives mass one.</p>
    </Result>
  </Figure>;
}
export function Mixed() {
  const m = useDraft({
      record: '0, 1, .5',
      mask: '1, 1, 1'
    }, d => {
      const record = vector(d.record, {
          minLength: 3,
          maxLength: 3,
          low: -5,
          high: 5
        }),
        mask = vector(d.mask, {
          minLength: 3,
          maxLength: 3,
          low: 0,
          high: 1,
          integer: true
        }).map(Boolean);
      return {
        record,
        ...mixed(...record, mask)
      };
    }),
    v = m.value,
    colors = ['#b79cff', '#78d3ea', '#f49c91'];
  const logLines = (j, y) => <>
    {[0, 1].map(c => <Text key={c} x={12} y={y + c * 24} color={classColors[c]}>class {c}: {v.mask[j] ? `log L = ${f(v.terms[c][j])}` : 'missing → log factor 0'}</Text>)}
    <Arrow x1={330} y1={y + 6} x2={422} y2={y + 6} color={colors[j]} dashed={!v.mask[j]} />
  </>;
  const density = x => 40 + (x + 5) * 34;
  return <Figure title="Three measurement families feed one class prior" caption="Status, alarm and the mV reading keep their identities when a measurement is missing; a dashed branch is a missing family. Each family's prior-free class log likelihood runs down the right-hand line to one class sum.">
    <Svg height={974} label="Categorical cells, binary on-off branches and Gaussian density curves feed one prior and class sums">
      <Text x={12} y={22} color={colors[0]}>status {v.record[0]}: category lookup</Text>
      <Text x={170} y={50} anchor="middle">status 0</Text>
      <Text x={270} y={50} anchor="middle">status 1</Text>
      {[0, 1].map(c => <g key={c}>
        <Text x={12} y={82 + c * 40} color={classColors[c]}>class {c}</Text>
        {[0, 1].map(k => <g key={k}>
          <rect x={130 + k * 100} y={60 + c * 40} width={80} height={32} fill="none" stroke={v.mask[0] && v.record[0] === k ? 'white' : colors[0]} strokeDasharray={v.mask[0] ? undefined : '5 4'} />
          <Text x={170 + k * 100} y={82 + c * 40} anchor="middle">
            {f(k === c ? 2 / 3 : 1 / 3)}
          </Text>
        </g>)}
      </g>)}
      {logLines(0, 158)}
      <Text x={12} y={222} color={colors[1]}>alarm {v.record[1]}: measured on / off</Text>
      {[0, 1].map(c => <g key={c}>
        <Mark x={20} y={264 + c * 80} c={c} />
        <Text x={36} y={270 + c * 80} color={classColors[c]}>class {c}</Text>
        {[0, 1].map(b => <g key={b}>
          <Arrow x1={100} y1={264 + c * 80} x2={160} y2={248 + c * 80 + b * 34} color={colors[1]} dashed={!v.mask[1] || v.record[1] !== b} />
          <Text x={166} y={254 + c * 80 + b * 34} color={v.mask[1] && v.record[1] === b ? 'white' : colors[1]}>{b ? 'on' : 'off'}: {f(b === 1 ? c ? 1 / 3 : 2 / 3 : c ? 2 / 3 : 1 / 3)}</Text>
        </g>)}
      </g>)}
      {logLines(1, 430)}
      <Text x={12} y={492} color={colors[2]}>reading {v.record[2]} mV: point density</Text>
      <Text x={12} y={516}>density 1/mV; variance 1.25 + 1e−9</Text>
      {[0, 1].map(c => <path key={c} d={pathFor(Array.from({
        length: 201
      }, (_, j) => {
        const x = -5 + j * .05;
        return [x, Math.exp(gaussianLogDensity(x, c ? 1.5 : .5, 1.25 + 1e-9))];
      }), density, p => 670 - 260 * p)} fill="none" stroke={classColors[c]} strokeWidth={2.5} strokeDasharray={v.mask[2] ? undefined : '5 4'} />)}
      <line x1={40} y1={670} x2={380} y2={670} stroke="#aaa" />
      {[-5, 0, 5].map(x => <Text key={x} x={density(x)} y={692} anchor={x === -5 ? 'start' : x === 5 ? 'end' : 'middle'}>{x} mV</Text>)}
      {v.mask[2] && <line x1={density(v.record[2])} y1={560} x2={density(v.record[2])} y2={670} stroke="white" strokeDasharray="4 4" />}
      {logLines(2, 722)}
      <line x1={424} y1={164} x2={424} y2={800} stroke="#93939c" strokeWidth={1.6} />
      <Arrow x1={424} y1={800} x2={382} y2={818} />
      <Text x={12} y={836} color="#e7c37d">one log(.5) per class</Text>
      <Arrow x1={190} y1={830} x2={238} y2={830} color="#e7c37d" />
      <ellipse cx={330} cy={830} rx={90} ry={28} fill="none" stroke="#aaa" />
      <Text x={330} y={836} anchor="middle">class sums</Text>
      {v.values.map((score, c) => <Text key={c} x={12} y={890 + c * 24} color={classColors[c]}>score {c}: {f(score)}</Text>)}
      <Arrow x1={330} y1={858} x2={330} y2={930} />
      <Text x={330} y={956} anchor="middle">normalize once</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Status, alarm, reading (mV)" value={m.draft.record} onChange={x => m.edit('record', x)} vector help="status/alarm 0 or 1; reading −5 to 5" />
      <Field label="Measured mask, same family order" value={m.draft.mask} onChange={x => m.edit('mask', x)} vector help="1 measured; 0 missing" />
    </Controls>
    <p>Eight-row fit: means .5 / 1.5 mV; raw variance 1.25 mV²; absolute floor 1e−9. Dashed missing branches keep their family; they contribute log factor zero under the declared ignorable measurement process.</p>
    <Table caption="Class-aligned prior-free logs and selected sum" headers={['class', 'status log', 'alarm log', 'reading log', '+ one log prior = score']} rows={v.terms.map((row, c) => [c, ...row.map((x, j) => v.mask[j] ? f(x) : 'omitted → 0'), f(v.values[c])])} />
    <Probability values={v.probabilities} />
  </Figure>;
}
