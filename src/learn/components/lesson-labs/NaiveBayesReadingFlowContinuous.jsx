import { MergeGeometry } from './NaiveBayesReadingFlowAnatomy.jsx';
import { gaussianObservationState, gaussianGeometryState, gaussianLogDensity, copiedAlarmState } from '../../data/naive-bayes-models.js';
import { classColors, sum, finite, vector, moments, mergeMoments } from '../../data/naive-bayes-reading-flow-models.js';
import observations from '../../data/naive-bayes-reading-flow-observations.js';
import { Figure, Svg, Text, Lines, Arrow, Mark, ClassLegend, Axis, Table, Result, Probability, Field, Choice, Controls, useDraft, num, f, pathFor } from './NaiveBayesReadingFlowElements.jsx';
const precise = x => x === 0 ? '0' : Math.abs(x) < 1e-3 || Math.abs(x) >= 1e6 ? x.toExponential(3) : String(Number(x.toPrecision(6)));
const superscript = n => String(n).replace('-', '⁻').replace(/[0-9]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
export function Density() {
  const m = useDraft({
      x: '0',
      width: '.4'
    }, d => gaussianObservationState(num(d.x), num(d.width))),
    v = m.value;
  const yScale = 200 / .458333333333;
  const x = t => 60 + (t + 6) * 340 / 12,
    y = t => 270 - t * yScale;
  const curves = [1, 4].map(variance => Array.from({
    length: 241
  }, (_, j) => {
    const t = -6 + j * .05;
    return [t, Math.exp(gaussianLogDensity(t, 0, variance))];
  }));
  return <Figure title="Density height scores a point; probability is interval area" caption="Both readings use mV; the vertical unit is inverse mV. The dashed white line is the query reading. Widening the shaded interval changes its mass, while the point-density class probabilities stay fixed.">
    <Svg height={330} label="Two Gaussian density curves and shaded observed intervals">
      <Text x={12} y={22} color={classColors[0]}>class 0: σ = 1 mV</Text>
      <Text x={230} y={22} color={classColors[1]}>class 1: σ = 2 mV</Text>
      <Axis x={60} y={270} width={340} height={200} xmin={-6} xmax={6} ymin={0} ymax={.458333333333} xTicks={[-6, -3, 0, 3, 6]} yTicks={[0, .1, .2, .3, .4]} xlabel="reading (mV)" ylabel="density (1/mV)" />
      {curves.map((curve, c) => {
        const selected = curve.filter(([t]) => t >= v.reading - v.width / 2 && t <= v.reading + v.width / 2);
        const area = selected.length ? `M${x(selected[0][0])},270 ${pathFor(selected, x, y).replace(/^M/, 'L')} L${x(selected.at(-1)[0])},270Z` : '';
        return <g key={c}>
          <path d={area} fill={classColors[c]} opacity={.3} />
          <path d={pathFor(curve, x, y)} fill="none" stroke={classColors[c]} strokeWidth={2.5} />
        </g>;
      })}
      <line x1={x(v.reading)} y1={80} x2={x(v.reading)} y2={270} stroke="white" strokeDasharray="4 4" />
      <Text x={x(v.reading)} y={76} anchor="middle">query</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Reading (mV)" value={m.draft.x} onChange={x => m.edit('x', x)} help="−5 to 5" />
      <Field label="Interval width (mV)" value={m.draft.width} onChange={x => m.edit('width', x)} help=".1–1" />
    </Controls>
    <Table caption="Point densities and interval masses" headers={['class', 'variance (mV²)', 'density at query', 'interval mass']} rows={[0, 1].map(c => [c, c ? 4 : 1, f(v.densities[c]), f(v.masses[c])])} />
    <Probability values={v.probabilities} />
  </Figure>;
}
export function Residuals() {
  const m = useDraft({
      x: '1, 2, 3'
    }, d => {
      const values = vector(d.x);
      return {
        values,
        ...moments(values)
      };
    }),
    v = m.value;
  const span = Math.max(1, ...v.values.map(x => Math.abs(x - v.mean))),
    scale = 86 / span,
    axisY = 40 + v.values.length * 40;
  return <Figure title="Centre each reading, then add squared residuals" caption="Mean and variance are maximum-likelihood estimates: divide the centred M2 by n (ddof=0). Arrows run from the mean to each reading on the axis below; squares share one area scale.">
    <Svg height={axisY + 52} label="Readings relative to their mean, residual arrows and squared-residual areas">
      <Text x={186} y={18} anchor="middle">mean {f(v.mean)}</Text>
      <line x1={186} y1={26} x2={186} y2={axisY} stroke="white" />
      {v.values.map((reading, i) => {
        const residual = reading - v.mean,
          y = 50 + i * 40,
          side = Math.abs(residual) * 24 / span;
        return <g key={i}>
          <Text x={12} y={y + 5}>
            {f(reading)}
          </Text>
          {Math.abs(residual * scale) > 6 && <Arrow x1={186} y1={y} x2={186 + residual * scale} y2={y} />}
          <circle cx={186 + residual * scale} cy={y} r={4} fill="#b79cff" />
          <rect x={284} y={y - 12} width={side} height={side} fill="#b79cff" opacity={.6} />
          <Text x={316} y={y + 5}>r² = {f(residual ** 2)}</Text>
        </g>;
      })}
      <line x1={100} y1={axisY} x2={272} y2={axisY} stroke="#bbb" />
      {[-1, 0, 1].map(k => <g key={k}>
        <line x1={186 + k * 86} y1={axisY} x2={186 + k * 86} y2={axisY + 5} stroke="#bbb" />
        <Text x={186 + k * 86} y={axisY + 23} anchor="middle">{f(v.mean + k * span)}</Text>
      </g>)}
      <Text x={186} y={axisY + 46} anchor="middle">reading (mV)</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Readings" value={m.draft.x} onChange={x => m.edit('x', x)} vector help="1–100 readings within ±1,000,000" />
    </Controls>
    <Result>
      <p>n={v.n}; mean={f(v.mean)}; M2={f(v.M2)}; M2/n={f(v.variance)}.</p>
    </Result>
  </Figure>;
}
export function Floor() {
  const m = useDraft({
      floor: '1e-9'
    }, d => finite(num(d.floor), 1e-12, 1e12, 'Variance floor')),
    v = m.value,
    sigma = Math.sqrt(v),
    position = 30 + (Math.log10(v) + 12) * 380 / 24;
  const curve = Array.from({
    length: 121
  }, (_, j) => {
    const z = -3 + j * .05;
    return [z, Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI)];
  });
  return <Figure title="A constant class has zero raw spread" caption="Coincident raw readings have zero spread, so no positive-variance density exists. The positive floor gives a Gaussian spread; the magnified curve uses z = (reading − 2)/σ and σ × density so even a tiny spread can be inspected.">
    <Svg height={444} label="Raw coincident observations, magnified positive Gaussian spread and logarithmic variance ruler">
      <Text x={12} y={22}>readings 2, 2, 2 → mean 2; M2 = 0</Text>
      <line x1={210} y1={60} x2={210} y2={230} stroke="white" strokeDasharray="5 4" />
      <path d={pathFor(curve, z => 30 + (z + 3) * 60, density => 230 - 330 * density)} fill="none" stroke="#b79cff" strokeWidth={3} />
      <line x1={30} y1={230} x2={390} y2={230} stroke="#aaa" />
      {[-3, 0, 3].map(z => <Text key={z} x={30 + (z + 3) * 60} y={252} anchor="middle">z = {z}</Text>)}
      <Lines x={12} y={284} lines={['vertical: σ × density; peak ≈ .39894', `σ = ${precise(sigma)} mV`, `z = ±3 spans 2 ± ${precise(3 * sigma)} mV`]} />
      <line x1={30} y1={372} x2={410} y2={372} stroke="#aaa" />
      {[-12, -6, 0, 6, 12].map(t => <g key={t}>
        <line x1={30 + (t + 12) * 380 / 24} y1={372} x2={30 + (t + 12) * 380 / 24} y2={378} stroke="#aaa" />
        <Text x={Math.min(410, 30 + (t + 12) * 380 / 24)} y={400} anchor={t === 12 ? 'end' : t === -12 ? 'start' : 'middle'}>10{superscript(t)}</Text>
      </g>)}
      <circle cx={position} cy={372} r={7} fill="#b79cff" stroke="white" />
      <Text x={12} y={432}>variance in mV², logarithmic; zero is off scale</Text>
    </Svg>
    <Controls model={m}>
      <Field label="Absolute variance floor (mV²)" value={m.draft.floor} onChange={x => m.edit('floor', x)} help="1e-12–1e12; stored separately from M2" />
    </Controls>
    <Result>
      <p>Derived variance = M2/n + floor = {f(v)}. Physical peak density = {f(1 / Math.sqrt(2 * Math.PI * v))} per mV. The raw M2 remains zero: changing the floor does not add observed variation.</p>
    </Result>
  </Figure>;
}
export function Covariance() {
  const m = useDraft({
      rho: '.6'
    }, d => finite(num(d.rho), -.8, .8, 'Correlation')),
    rho = m.value;
  const points = Array.from({
    length: 121
  }, (_, i) => {
    const t = i * 2 * Math.PI / 120;
    return [Math.cos(t) * Math.sqrt(1 + rho) / Math.sqrt(2) - Math.sin(t) * Math.sqrt(1 - rho) / Math.sqrt(2), Math.cos(t) * Math.sqrt(1 + rho) / Math.sqrt(2) + Math.sin(t) * Math.sqrt(1 - rho) / Math.sqrt(2)];
  });
  return <Figure title="Diagonal likelihoods cannot rotate with correlation" caption="Both axes have equal physical scale, and both contours keep the same marginal variances.">
    <Svg height={500} label="Full correlated ellipse versus diagonal circle">
      <Axis x={60} y={300} width={260} height={260} xmin={-2} xmax={2} ymin={-2} ymax={2} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-2, -1, 0, 1, 2]} xlabel="feature 1" ylabel="feature 2" />
      <circle cx={190} cy={170} r={65} fill="none" stroke="white" strokeWidth={2} />
      <path d={pathFor(points, x => 190 + 65 * x, y => 170 - 65 * y)} fill="none" stroke="#b79cff" strokeWidth={3} />
      <Text x={12} y={382}>white circle: diagonal Σ = I</Text>
      <Text x={12} y={406} color="#b79cff">violet: full Σ = [1, ρ; ρ, 1]</Text>
      <Lines x={12} y={430} lines={[`det Σ = ${f(1 - rho * rho)}`, 'Q = (x₁² − 2ρx₁x₂ + x₂²)/(1 − ρ²)', 'at ρ = 0 the two contours agree']} />
    </Svg>
    <Controls model={m}>
      <Field label="Correlation rho" value={m.draft.rho} onChange={x => m.edit('rho', x)} help="−.8 to .8" />
    </Controls>
  </Figure>;
}
export function Boundary() {
  const m = useDraft({
      mode: 'unequal',
      x: '0',
      y: '0'
    }, d => gaussianGeometryState(d.mode, [num(d.x), num(d.y)])),
    v = m.value;
  const s = 300 / 14,
    xy = x => 50 + (x + 8) * s,
    yy = y => 350 - (y + 8) * s;
  return <Figure title="Spread terms and distance terms determine the boundary" caption="Cell-centre class regions sit behind the exact equal-score boundary. Both axes use the same distance scale; the white cross is the probe.">
    <Svg height={520} label="Equal-axis Gaussian boundary and query">
      <Axis x={50} y={350} width={300} height={300} xmin={-8} xmax={6} ymin={-8} ymax={6} xTicks={[-8, -4, 0, 4, 6]} yTicks={[-8, -4, 0, 4, 6]} xlabel="x" ylabel="y" />
      {v.grid.map((p, i) => <rect key={i} x={xy(p.x) - 5.5} y={yy(p.y) - 5.5} width={11} height={11} fill={classColors[p.label]} opacity={.17} />)}
      {v.mode === 'equal' ? <line x1={xy(-6)} y1={yy(6)} x2={xy(6)} y2={yy(-6)} stroke="white" strokeWidth={2} /> : <circle cx={xy(v.center[0])} cy={yy(v.center[1])} r={v.radius * s} fill="none" stroke="white" strokeWidth={2} />}
      {v.means.map((mean, c) => <Mark key={c} x={xy(mean[0])} y={yy(mean[1])} c={c} size={8} />)}
      <path d={`M${xy(v.point[0]) - 7},${yy(v.point[1])}h14 M${xy(v.point[0])},${yy(v.point[1]) - 7}v14`} stroke="white" strokeWidth={3} />
      <Text x={12} y={430}>white line: equal class scores</Text>
      <Text x={12} y={454} color={classColors[0]}>● class 0 mean (−2, −2)</Text>
      <Text x={12} y={478} color={classColors[1]}>▲ class 1 mean (2, 2)</Text>
      <Text x={12} y={502}>equal priors ½; variances {v.variances.join(', ')}</Text>
    </Svg>
    <Controls model={m}>
      <Choice label="Variance comparison" value={m.draft.mode} onChange={x => m.edit('mode', x)} options={[['equal', 'equal variances'], ['unequal', 'unequal variances']]} />
      <Field label="Probe x" value={m.draft.x} onChange={x => m.edit('x', x)} help="−8 to 6" />
      <Field label="Probe y" value={m.draft.y} onChange={x => m.edit('y', x)} help="−8 to 6" />
    </Controls>
    <Table caption="Query score operands" headers={['class', 'log prior', '−log variance', '−squared distance / (2v)', 'score']} rows={v.means.map((mean, c) => [c, f(Math.log(.5)), f(-Math.log(v.variances[c])), f(-sum(mean.map((x, j) => (v.point[j] - x) ** 2)) / (2 * v.variances[c])), f(v.scores[c])])} />
    <Probability values={v.probabilities} />
    <ClassLegend />
  </Figure>;
}
export function Copies() {
  const m = useDraft({
      copies: '3',
      sign: 'on',
      prior: '.2'
    }, d => copiedAlarmState(num(d.copies), d.sign === 'on', num(d.prior))),
    v = m.value;
  return <Figure title="Copied fields share one actual alarm" caption="The upper route is the actual data flow: one alarm measured once, then copied. The lower route is what a factor-per-column model assumes: separate, independent alarms.">
    <Svg height={320} label="One actual class-alarm-copy fan versus independent class children">
      <Text x={12} y={22}>actual: class → one alarm → copied fields</Text>
      <ellipse cx={44} cy={100} rx={32} ry={22} fill="none" stroke="#aaa" />
      <Text x={44} y={106} anchor="middle">class</Text>
      <Arrow x1={76} y1={100} x2={94} y2={100} />
      <ellipse cx={130} cy={100} rx={34} ry={24} fill="none" stroke="#78d3ea" />
      <Text x={130} y={106} anchor="middle">alarm</Text>
      {Array.from({
        length: v.copies
      }, (_, i) => <g key={i}>
        <Arrow x1={164} y1={100} x2={205 + i * 48} y2={88} />
        <rect x={184 + i * 48} y={56} width={42} height={30} fill="none" stroke="#78d3ea" strokeDasharray="4 3" />
        <Text x={205 + i * 48} y={77} anchor="middle">{i + 1}</Text>
      </g>)}
      <Text x={184} y={48}>copied fields</Text>
      <Text x={12} y={172}>assumed: class → independent alarms</Text>
      <ellipse cx={44} cy={240} rx={32} ry={22} fill="none" stroke="#aaa" />
      <Text x={44} y={246} anchor="middle">class</Text>
      {Array.from({
        length: v.copies
      }, (_, i) => <g key={i}>
        <Arrow x1={76} y1={240} x2={205 + i * 48 - 14} y2={268} color="#78d3ea" />
        <circle cx={205 + i * 48} cy={284} r={20} fill="none" stroke="#78d3ea" />
        <Text x={205 + i * 48} y={290} anchor="middle">
          {i + 1}
        </Text>
      </g>)}
    </Svg>
    <Controls model={m}>
      <Field label="Number of copies" value={m.draft.copies} onChange={x => m.edit('copies', x)} help="integer 1–5" />
      <Choice label="Alarm value" value={m.draft.sign} onChange={x => m.edit('sign', x)} options={[['on', 'positive alarm'], ['off', 'negative alarm']]} />
      <Field label="Fault prior" value={m.draft.prior} onChange={x => m.edit('prior', x)} help=".05–.5" />
    </Controls>
    <p>Actual one-alarm posterior</p>
    <Probability values={v.truth.probabilities} />
    <p>Repeated-factor model posterior</p>
    <Probability values={v.naive.probabilities} />
    <Table caption="Actual population law, scored by the repeated-factor model" headers={['observation', 'class masses', 'actual P(fault)', 'reported', 'decision']} rows={v.rows.map(row => [row.positive ? 'on' : 'off', row.masses.map(x => f(x)).join(', '), f(row.actual), f(row.reported), row.prediction])} />
    <Result>
      <p>Actual-law accuracy {f(v.accuracy)}; Brier {f(v.brier)}. A strict tie chooses class 0.</p>
    </Result>
  </Figure>;
}
export function Xor() {
  return <Figure title="Equal one-feature marginals hide a parity rule" caption="00 and 11 have class 0; 01 and 10 have class 1. Within each class either value of each feature is equally frequent, so the marginals cannot see the parity relation.">
    <Svg height={290} label="Four XOR corners with equal class-conditional feature marginals">
      <line x1={60} y1={230} x2={220} y2={70} stroke={classColors[0]} opacity={.4} />
      <line x1={60} y1={70} x2={220} y2={230} stroke={classColors[1]} opacity={.4} />
      {[[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]].map(([a, b, c]) => <g key={`${a}${b}`}>
        <Mark x={60 + 160 * a} y={230 - 160 * b} c={c} size={12} />
        <Text x={60 + 160 * a} y={b ? 44 : 270} anchor="middle">{a}{b} → class {c}</Text>
      </g>)}
      <Lines x={270} y={96} lines={['P(X₁=1 | c) = ½', 'P(X₂=1 | c) = ½', 'in both classes', '', 'naive posterior ½', 'at every corner']} gap={26} />
    </Svg>
    <ClassLegend />
  </Figure>;
}
export function Merging() {
  const m = useDraft({ left: '1, 2', right: '3' }, draft => {
    const a = vector(draft.left, { empty: true });
    const b = vector(draft.right, { empty: true });
    if (a.length + b.length > 100) throw Error('Combined groups must contain at most 100 readings.');
    const left = moments(a);
    const right = moments(b);
    return { a, b, left, right, merged: mergeMoments(left, right) };
  });
  const v = m.value;
  return <Figure title="Merge centred state with its between-group correction" caption="Empty groups are identities. Raw M2 and mass merge first; a variance floor is derived separately. The squares show aggregate squared deviations on one area scale, not probability or density.">
    <MergeGeometry value={v} />
    <Controls model={m}>
      <Field label="Group A readings" value={m.draft.left} onChange={left => m.edit('left', left)} vector help="empty or finite readings within ±1,000,000" />
      <Field label="Group B readings" value={m.draft.right} onChange={right => m.edit('right', right)} vector help="combined ≤100 readings" />
    </Controls>
    <Table caption="Every reading's centered square and recentering square" headers={['group / row', 'reading', 'x − group mean', 'centered square', 'group mean − merged mean', 'offset square']}
      rows={[['A', v.a, v.left], ['B', v.b, v.right]].flatMap(([name, readings, group]) => readings.map((reading, index) => {
        const centered = reading - group.mean;
        const offset = group.mean - v.merged.mean;
        return [name + index, f(reading), f(centered), f(centered * centered), f(offset), f(offset * offset)];
      }))} />
    <Table caption="Merge all raw sufficient statistics" headers={['group', 'n', 'mean', 'M2', 'M2/n']}
      rows={[['A', 'left'], ['B', 'right'], ['merged', 'merged']].map(([name, key]) => {
        const group = v[key];
        return [name, group.n, f(group.mean), f(group.M2), f(group.variance)];
      })} />
    <Result><p>In the recorded library run, GaussianNB's epsilon is {f(observations.nb_gaussian_online.library_epsilon_batch)} for one batch versus [{observations.nb_gaussian_online.library_epsilon_chunks.map(value => f(value)).join(', ')}] across chunks. These are recorded library values, not fits made in the browser.</p></Result>
  </Figure>;
}
