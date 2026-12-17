import { irisReading } from '../../data/divergence-reading-models.js';
import { IRIS } from '../../data/divergences-iris-data.js';
import { Figure, LawKey, Svg, Dot, Plot, Bars, Table, Ops, Controls, Range, Choice, useStudy, COLORS, fmt, show } from './DivergenceReadingElements.jsx';

const NEUTRAL = COLORS.neutral;
const grid = (start, end, f, count = 121) => Array.from({ length: count }, (_, i) => { const t = start + i * (end - start) / (count - 1); return [t, f(t)]; });

export function ImportanceCorrection() {
  const p = [.9, .1];
  const proposals = [[.99, .01], [.999, .001]];
  return <Figure id="D49">
    <LawKey />
    <p>Target P = (.9, .1). Each proposal Q below has its own group of bars; bars are probabilities, weights and weighted second-moment terms, each on its own labelled scale.</p>
    <div className="fd-grid">{proposals.map(q => {
      const w = p.map((a, i) => a / q[i]);
      const terms = q.map((b, i) => b * (w[i] - 1) ** 2);
      const variance = terms[0] + terms[1];
      return <section key={q[1]}>
        <p>Proposal Q = ({q[0]}, {q[1]})</p>
        <Bars label="Probability of each outcome" minimum={0} maximum={1} unit="" rows={[
          { label: 'common outcome: P', value: p[0], role: 'P' }, { label: 'common outcome: Q', value: q[0], role: 'Q' },
          { label: 'rare outcome: P', value: p[1], role: 'P' }, { label: 'rare outcome: Q', value: q[1], role: 'Q' },
        ]} />
        <Bars label="Weight w = p/q" minimum={0} maximum={100} unit="" rows={[
          { label: 'common outcome', value: w[0], color: COLORS.difference }, { label: 'rare outcome', value: w[1], color: COLORS.difference },
        ]} />
        <Bars label="Variance term q(w − 1)²" minimum={0} maximum={10} unit="" rows={[
          { label: 'common outcome', value: terms[0], color: COLORS.difference }, { label: 'rare outcome', value: terms[1], color: COLORS.difference },
        ]} />
        <Ops steps={[
          { label: 'Mean weight Σ q·w', value: fmt(q[0] * w[0] + q[1] * w[1], 6) },
          { label: 'Variance Σ q(w − 1)² = χ²(P‖Q)', value: fmt(variance, 6) },
        ]} />
      </section>;
    })}</div>
  </Figure>;
}

export function LocalCurvature() {
  const q = [.5, .3, .2], delta = [1, -1, 0];
  const quadraticFactor = delta.reduce((s, d, i) => s + d * d / q[i], 0) / 2;
  const kl = e => q.reduce((s, m, i) => { const pm = m + e * delta[i]; return pm === 0 ? s : s + pm * Math.log(pm / m); }, 0);
  return <Figure id="D50" caption="The two curves are drawn on the same axis; they separate only slightly by ε = .02. The table gives their ratio exactly.">
    <Plot label="KL between Q plus epsilon delta and Q compared with its quadratic approximation for epsilon from 0 to 0.02" xDomain={[0, .02]} yDomain={[0, .0012]} xLabel="ε" yLabel="nats" series={[{ points: grid(0, .02, kl), color: COLORS.difference }, { points: grid(0, .02, e => quadraticFactor * e * e), color: '#f0dfc3', dashed: true }]} />
    <ul className="fd-legend">
      <li><b className="fd-swatch fd-swatch--violet" /> KL(Q + εδ ‖ Q).</li>
      <li><b className="fd-swatch fd-swatch--dashed" /> Quadratic approximation ½ ε² Σ δ²/q, that is half of χ².</li>
    </ul>
    <Table caption="Ratio of KL to its quadratic approximation" headers={['ε', 'KL (nats)', '½ ε² Σ δ²/q', 'Ratio']} rows={[['0', '0', '0', '1 (limit)'], ...[.02, .01, .001].map(e => [e, fmt(kl(e), 9), fmt(quadraticFactor * e * e, 9), fmt(kl(e) / (quadraticFactor * e * e), 6)])]} />
  </Figure>;
}

export function RareCostlyMiss() {
  const p = [.99, .01], q = [1, 0];
  return <Figure id="D51">
    <LawKey />
    <Bars label="Exact probabilities on one 0–1 scale" minimum={0} maximum={1} unit="" rows={[
      { label: 'success: P', value: p[0], role: 'P' }, { label: 'success: Q', value: q[0], role: 'Q' },
      { label: 'rare failure: P', value: p[1], role: 'P' }, { label: 'rare failure: Q', value: q[1], role: 'Q' },
    ]} />
    <Bars label="Magnified inset: the rare failure only, on a 0–.02 scale (fifty times the scale above)" minimum={0} maximum={.02} unit="" rows={[
      { label: 'rare failure: P', value: p[1], role: 'P' }, { label: 'rare failure: Q', value: q[1], role: 'Q' },
    ]} />
    <Bars label="Expected cost in cost units, with failure cost 100" minimum={0} maximum={1.2} unit="" rows={[
      { label: 'under P: .01 × 100', value: 1, role: 'P' }, { label: 'under Q: 0 × 100', value: 0, role: 'Q' },
    ]} />
    <Ops steps={[
      { label: 'TV = ½(|.99 − 1| + |.01 − 0|)', value: '.01' },
      { label: 'JS', value: '≈ .003478 nats' },
      { label: 'Forward KL: Q excludes an event P can produce', value: '∞' },
      { label: 'Loss range × TV = 100 × .01', value: '1' },
      { label: 'Twenty true-law draws with no failure: .99²⁰', value: fmt(.99 ** 20, 6) },
    ]} />
  </Figure>;
}

export function MarginalPairing() {
  const signs = [-1, 1];
  const cell = 100;
  const couplings = [
    ['Independent fair Y', [[.25, .25], [.25, .25]]],
    ['Y = X', [[.5, 0], [0, .5]]],
  ];
  return <Figure id="D52" caption="X is the source sign and Y its reconstruction; these are roles in one experiment, not the earlier laws P and Q.">
    <div className="fd-grid">{couplings.map(([name, joint]) => {
      const mse = joint.reduce((s, row, i) => s + row.reduce((t, m, j) => t + m * (signs[i] - signs[j]) ** 2, 0), 0);
      return <section key={name}>
        <p>{name}: mean squared error {fmt(mse)}</p>
        <Svg label={`${name}: joint table of X and Y with masses and squared errors; both margins are .5 and .5`} width={400} height={360}>
          {signs.map((s, j) => <text key={s} x={120 + j * (cell + 10) + cell / 2} y="38" textAnchor="middle">Y = {s > 0 ? '+1' : '−1'}</text>)}
          {joint.map((row, i) => row.map((m, j) => {
            const x = 120 + j * (cell + 10), y = 50 + i * (cell + 10);
            return <g key={`${i}${j}`}>
              <rect x={x} y={y} width={cell} height={cell} fill={COLORS.difference} fillOpacity={m * .9} stroke="#999" />
              <text x={x + cell / 2} y={y + 40} textAnchor="middle">{m}</text>
              <text x={x + cell / 2} y={y + 78} textAnchor="middle">err {(signs[i] - signs[j]) ** 2}</text>
            </g>;
          }))}
          {signs.map((s, i) => <text key={s} x="108" y={105 + i * (cell + 10)} textAnchor="end">X = {s > 0 ? '+1' : '−1'}</text>)}
          <text x="225" y="298" textAnchor="middle"><tspan x="225">Y margin: .5, .5</tspan><tspan x="225" dy="1.2em">X margin: .5, .5</tspan></text>
        </Svg>
      </section>;
    })}</div>
  </Figure>;
}

function multiplicities(points) {
  const counts = new Map();
  points.forEach(p => { const key = p.display.join(','); counts.set(key, (counts.get(key) ?? 0) + 1); });
  return counts;
}

export function IrisGeometry() {
  const [state, update, reset] = useStudy('iris');
  const s = irisReading(state);
  // The axes cover setosa and versicolor rows in every state, so the same-sample view keeps the scale.
  const offset = state.features === 'sepal' ? 0 : 2;
  const all = IRIS.slice(0, 100).map(row => row.values.slice(offset, offset + 2).map(v => v * s.factor));
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const pad = .3 * s.factor;
  const xDomain = [Math.floor((Math.min(...xs) - pad) / s.factor * 2) / 2 * s.factor, Math.ceil((Math.max(...xs) + pad) / s.factor * 2) / 2 * s.factor];
  const yDomain = [Math.floor((Math.min(...ys) - pad) / s.factor * 2) / 2 * s.factor, Math.ceil((Math.max(...ys) + pad) / s.factor * 2) / 2 * s.factor];
  const names = state.features === 'sepal' ? ['sepal length', 'sepal width'] : ['petal length', 'petal width'];
  const roleNames = state.same ? ['P: setosa rows 1–50', 'Q: the same setosa rows 1–50'] : ['P: setosa rows 1–50', 'Q: versicolor rows 51–100'];
  const counts = [multiplicities(s.points[0]), multiplicities(s.points[1])];
  const [a, b] = s.selected;
  return <Figure id="D53">
    <ul className="fd-key"><li><span style={{ color: COLORS.P }}>●</span> {roleNames[0]}</li><li><span style={{ color: COLORS.Q }}>■</span> {roleNames[1]}</li></ul>
    <Plot label={`Iris ${state.features} measurements, ${roleNames[0]} as circles and ${roleNames[1]} as squares, with the selected pair joined`} xDomain={xDomain} yDomain={yDomain} xLabel={`${names[0]} (${s.unit})`} yLabel={`${names[1]} (${s.unit})`} equalUnits>{({ xy }) => <>
      {s.points.map((group, g) => [...counts[g].entries()].map(([key, count]) => {
        const [x, y] = key.split(',').map(Number);
        const [px, py] = xy(x, y);
        const shift = state.same ? 0 : (g ? 2 : -2);
        return <g key={`${g}-${key}`}><Dot x={px + shift} y={py} role={g ? 'Q' : 'P'} size={state.same ? (g ? 2.5 : 5) : 4} />{count > 1 && <circle cx={px + shift} cy={py} r={7 + count} fill="none" stroke={g ? COLORS.Q : COLORS.P} strokeWidth="1.2" />}</g>;
      }))}
      <line x1={xy(...a.display)[0]} y1={xy(...a.display)[1]} x2={xy(...b.display)[0]} y2={xy(...b.display)[1]} stroke="#fff" strokeWidth="2" />
      <Dot x={xy(...a.display)[0]} y={xy(...a.display)[1]} role="P" size={6} selected />
      <Dot x={xy(...b.display)[0]} y={xy(...b.display)[1]} role="Q" size={6} selected />
      <line x1={xy(xDomain[0], 0)[0] + 12} x2={xy(xDomain[0] + s.displayedSigma, 0)[0] + 12} y1={xy(0, yDomain[1])[1] + 14} y2={xy(0, yDomain[1])[1] + 14} stroke="#f0dfc3" strokeWidth="3" />
      <text x={xy(xDomain[0], 0)[0] + 12} y={xy(0, yDomain[1])[1] + 14} dy="1.2em">σ = {fmt(s.displayedSigma, 3)} {s.unit}</text>
    </>}</Plot>
    <p>A ring around a mark means two or more rows share those coordinates; a larger ring means more rows. The row selectors below list every row.</p>
    <Ops steps={[
      { label: `Selected pair: row ${a.id} (P) and row ${b.id} (Q)`, value: `(${a.display.map(v => fmt(v, 2)).join(', ')}) and (${b.display.map(v => fmt(v, 2)).join(', ')}) ${s.unit}` },
      { label: 'Distance', value: `${fmt(s.distance, 10)} ${s.unit}` },
      { label: `Gaussian similarity exp(−distance² / (2σ²)), σ = ${fmt(s.displayedSigma, 3)} ${s.unit}`, value: fmt(s.similarity, 10) },
    ]} />
    <p aria-live="polite">Empirical squared MMD B = XX {fmt(s.xx, 6)} + YY {fmt(s.yy, 6)} − 2 × XY {fmt(s.xy, 6)} = {fmt(s.biasedSquared, 10)}.</p>
    <Controls reset={state.reset} onReset={reset}>
      <Choice label="Measurements" value={state.features} options={[['sepal', 'Sepal length and width'], ['petal', 'Petal length and width']]} onChange={features => update({ features })} />
      <Range label="Physical bandwidth σ in cm" value={state.sigma} min={.1} max={3} step={.1} onChange={sigma => update({ sigma })} />
      <Choice label="Display units" value={state.unit} options={[['cm', 'Centimetres'], ['mm', 'Millimetres']]} onChange={unit => update({ unit })} />
      <Choice label="Second sample" value={state.same ? 'same' : 'versicolor'} options={[['versicolor', 'Versicolor rows 51–100'], ['same', 'The same setosa rows 1–50']]} onChange={v => update({ same: v === 'same' })} />
      <Choice label="Selected P row" value={String(state.rowP)} options={s.points[0].map((p, i) => [String(i), `Row ${p.id}: (${p.display.map(v => fmt(v, 2)).join(', ')})`])} onChange={v => update({ rowP: Number(v) })} />
      <Choice label="Selected Q row" value={String(state.rowQ)} options={s.points[1].map((p, i) => [String(i), `Row ${p.id}: (${p.display.map(v => fmt(v, 2)).join(', ')})`])} onChange={v => update({ rowQ: Number(v) })} />
    </Controls>
  </Figure>;
}
