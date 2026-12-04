import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { ensembleServingEvidence, servingCandidateNames } from '../../data/ensemble-serving-flow-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity, EnsembleVectorEntry } from './EnsembleFlowControls.jsx';
import { useEnsembleServing } from './EnsembleFlowServingControls.jsx';
import './ensemble-flow-serving.css';

const hues = ['#7fc9ba', '#b2b7e1', '#db96af'], amber = '#e8bb60';
const n = value => Number.isFinite(value) && value !== 0 && (Math.abs(value) >= 1e6 || Math.abs(value) < 1e-7)
  ? value.toExponential(4) : ensembleNumber(value, 6);
const baseNames = ['Logistic line', 'Gaussian Bayes', 'Nine-neighbour'];
const metaShort = name => name.replace(':P(class=1)', ' P(1)');

function Head({ x, y, direction }) {
  if (direction === 'down') return `M${x - 4},${y - 6} L${x},${y} L${x + 4},${y - 6}`;
  if (direction === 'left') return `M${x + 6},${y - 4} L${x},${y} L${x + 6},${y + 4}`;
  if (direction === 'up') return `M${x - 4},${y + 6} L${x},${y} L${x + 4},${y + 6}`;
  return `M${x - 6},${y - 4} L${x},${y} L${x - 6},${y + 4}`;
}
function Wire({ d, end, colour = '#aaaab2' }) {
  return <g stroke={colour} fill="none"><path d={d} /><path d={Head(end)} /></g>;
}
function Scalar({ x, y, value, label, colour = '#ededf0', width = 124 }) {
  return <g><text x={x} y={y - 26} fill={colour}>{label}</text><rect x={x} y={y - 19} width={width} height={38} fill="#17171b" stroke={colour} />
    <text x={x + 9} y={y + 6}>{typeof value === 'string' ? value : n(value)}</text></g>;
}
function Op({ x, y, symbol, colour = amber }) {
  return <g><circle cx={x} cy={y} r={18} fill="#17171b" stroke={colour} /><text x={x} y={y + 6} textAnchor="middle" fill={colour}>{symbol}</text></g>;
}
function InvalidServing({ state }) {
  return state.pending ? <p role="status">Checking the saved state before computing this query…</p> : <p role="alert">Saved state rejected: {state.error} No forecast is computed for this bundle.</p>;
}

function LineDrawing({ state }) {
  const t = state.trace, j = state.feature, line = t.group[0], raw = state.query[j];
  const rest = line.base.intercept + line.products.reduce((total, value, i) => total + (i === j ? 0 : value), 0);
  const c = hues[0];
  return <EnsembleFlowCanvas width={420} height={472} title={`Logistic line on feature ${j}: subtract the saved mean, divide by the saved scale, multiply by the slope, add the rest of the score, apply the sigmoid`}>
    <text x={16} y={24} fill={c}>Logistic line · feature {j}</text>
    <Scalar x={16} y={84} value={raw} label="raw xⱼ" colour={c} />
    <Wire d="M140,84 H160" end={{ x: 160, y: 84 }} colour={c} />
    <Op x={180} y={84} symbol="−" colour={c} />
    <text x={180} y={126} textAnchor="middle">μⱼ {n(line.base.scaler.mean[j])}</text>
    <Wire d="M198,84 H280" end={{ x: 280, y: 84 }} colour={c} />
    <Op x={300} y={84} symbol="÷" colour={c} />
    <text x={300} y={126} textAnchor="middle">sⱼ {n(line.base.scaler.scale[j])}</text>
    <Wire d="M318,84 H390 V178" end={{ x: 390, y: 178, direction: 'down' }} colour={c} />
    <Scalar x={280} y={198} value={line.coordinates[j]} label="zⱼ" colour={c} />
    <Wire d="M280,198 H238" end={{ x: 238, y: 198, direction: 'left' }} colour={c} />
    <Op x={220} y={198} symbol="×" colour={c} />
    <text x={220} y={240} textAnchor="middle">βⱼ {n(line.base.coefficients[j])}</text>
    <Wire d="M202,198 H140" end={{ x: 140, y: 198, direction: 'left' }} colour={c} />
    <Scalar x={16} y={198} value={line.products[j]} label="zⱼβⱼ" colour={c} />
    <Wire d="M78,217 V300" end={{ x: 78, y: 300, direction: 'down' }} colour={c} />
    <Op x={78} y={318} symbol="Σ" colour={c} />
    <Scalar x={16} y={414} value={rest} label="" colour={c} />
    <text x={16} y={460} fill={c}>rest of score</text>
    <Wire d="M78,395 V336" end={{ x: 78, y: 336, direction: 'up' }} colour={c} />
    <Wire d="M96,318 H202" end={{ x: 202, y: 318 }} colour={c} />
    <Op x={220} y={318} symbol="σ" colour={c} />
    <text x={220} y={360} textAnchor="middle">score {n(line.score)}</text>
    <Wire d="M238,318 H280" end={{ x: 280, y: 318 }} colour={c} />
    <Scalar x={280} y={318} value={line.probability} label="P(1)" colour={c} />
  </EnsembleFlowCanvas>;
}

function GaussianDrawing({ state }) {
  const t = state.trace, j = state.feature, bayes = t.group[1];
  const c = hues[1];
  return <EnsembleFlowCanvas width={420} height={60 + bayes.classes.length * 210} title={`Gaussian Bayes on feature ${j}: each class squares the difference from its saved mean, divides by its variance, adds the log term, halves and negates, then sums all 30 with the log prior`}>
    <text x={16} y={24} fill={c}>Gaussian Bayes · feature {j}</text>
    {bayes.classes.map((klass, index) => {
      const top = 84 + index * 210, term = klass.terms[j];
      return <g key={klass.id} data-gaussian-class={klass.id}>
        <Scalar x={16} y={top} value={term.delta} label={`class ${klass.id}: xⱼ − μ`} colour={c} />
        <Wire d={`M140,${top} H160`} end={{ x: 160, y: top }} colour={c} />
        <Op x={180} y={top} symbol="²" colour={c} />
        <Wire d={`M198,${top} H222`} end={{ x: 222, y: top }} colour={c} />
        <Op x={240} y={top} symbol="÷" colour={c} />
        <Wire d={`M258,${top} H282`} end={{ x: 282, y: top }} colour={c} />
        <Op x={300} y={top} symbol="+" colour={c} />
        <Wire d={`M318,${top} H342`} end={{ x: 342, y: top }} colour={c} />
        <Op x={360} y={top} symbol="×" colour={c} />
        <text x={16} y={top + 46}>÷ var {n(bayes.base.variance[index][j])} · + log {n(term.logNormalization)}</text>
        <text x={360} y={top - 28} textAnchor="middle">−½</text>
        <Wire d={`M378,${top} H404 V${top + 92}`} end={{ x: 404, y: top + 92, direction: 'down' }} colour={c} />
        <Scalar x={280} y={top + 112} value={term.contribution} label="term" colour={c} width={124} />
        <Wire d={`M280,${top + 112} H238`} end={{ x: 238, y: top + 112, direction: 'left' }} colour={c} />
        <Op x={220} y={top + 112} symbol="Σ" colour={c} />
        <text x={220} y={top + 154} textAnchor="middle">+ 29 terms + log prior</text>
        <Wire d={`M202,${top + 112} H140`} end={{ x: 140, y: top + 112, direction: 'left' }} colour={c} />
        <Scalar x={16} y={top + 112} value={klass.joint} label="joint log score" colour={c} />
      </g>;
    })}
  </EnsembleFlowCanvas>;
}

function NormalizationDrawing({ state }) {
  const b = state.trace.group[1], c = hues[1];
  return <EnsembleFlowCanvas width={420} height={380} title="Both Gaussian class scores are exponentiated after subtracting the larger one, then the class 1 term is divided by their sum">
    <text x={16} y={24} fill={c}>subtract the larger score {n(b.maximum)}</text>
    {[0, 1].map(i => <g key={i}>
      <Scalar x={16} y={84 + i * 90} value={b.classes[i].joint} label={`class ${i} joint`} colour={c} />
      <Wire d={`M140,${84 + i * 90} H160`} end={{ x: 160, y: 84 + i * 90 }} colour={c} />
      <Op x={180} y={84 + i * 90} symbol="e" colour={c} />
      <Wire d={`M198,${84 + i * 90} H222`} end={{ x: 222, y: 84 + i * 90 }} colour={c} />
      <Scalar x={224} y={84 + i * 90} value={b.exponentials[i]} label={`exp, class ${i}`} colour={c} width={124} />
    </g>)}
    <path d="M348,84 H370 V174 H348" stroke={c} fill="none" />
    <Wire d="M370,174 V202" end={{ x: 370, y: 202, direction: 'down' }} colour={c} />
    <Op x={370} y={220} symbol="Σ" colour={c} />
    <text x={346} y={226} textAnchor="end">sum {n(b.normalizer)}</text>
    <Wire d="M370,238 V262" end={{ x: 370, y: 262, direction: 'down' }} colour={c} />
    <Wire d="M240,193 V280 H352" end={{ x: 352, y: 280 }} colour={c} />
    <Op x={370} y={280} symbol="÷" colour={c} />
    <Wire d="M370,298 V320" end={{ x: 370, y: 320, direction: 'down' }} colour={c} />
    <Scalar x={280} y={340} value={b.probability} label="P(1)" colour={c} />
  </EnsembleFlowCanvas>;
}

function NeighbourDrawing({ state }) {
  const t = state.trace, j = state.feature, neighbour = t.group[2], first = neighbour.neighbors[0], c = hues[2];
  return <EnsembleFlowCanvas width={420} height={330} title={`Nine-neighbour on feature ${j}: the standardized query coordinate minus a stored row's coordinate, squared, summed over all 30 features`}>
    <text x={16} y={24} fill={c}>Nine-neighbour · nearest row {first.id}</text>
    <Scalar x={16} y={84} value={neighbour.coordinates[j]} label="query zⱼ" colour={c} />
    <Wire d="M140,84 H160" end={{ x: 160, y: 84 }} colour={c} />
    <Op x={180} y={84} symbol="−" colour={c} />
    <text x={180} y={126} textAnchor="middle">row {first.id}: {n(neighbour.coordinates[j] + first.deltas[j])}</text>
    <Wire d="M198,84 H262" end={{ x: 262, y: 84 }} colour={c} />
    <Op x={280} y={84} symbol="²" colour={c} />
    <Wire d="M298,84 H390 V178" end={{ x: 390, y: 178, direction: 'down' }} colour={c} />
    <Scalar x={280} y={198} value={first.squares[j]} label="square" colour={c} />
    <Wire d="M280,198 H238" end={{ x: 238, y: 198, direction: 'left' }} colour={c} />
    <Op x={220} y={198} symbol="Σ" colour={c} />
    <text x={220} y={240} textAnchor="middle">all 30 squares</text>
    <Wire d="M202,198 H140" end={{ x: 140, y: 198, direction: 'left' }} colour={c} />
    <Scalar x={16} y={198} value={first.squaredDistance} label="distance²" colour={c} />
    <text x={16} y={290}>rank all rows; the 9 nearest</text>
    <text x={16} y={316}>have {neighbour.positiveCount} malignant: P(1) = {n(neighbour.probability)}</text>
  </EnsembleFlowCanvas>;
}

function CombinationDrawing({ state }) {
  const t = state.trace, c = t.combination;
  if (!c.products) {
    return <EnsembleFlowCanvas width={420} height={120} title={`${servingCandidateNames[t.selected]} passes one saved probability through unchanged`}>
      <Scalar x={16} y={64} value={t.probability} label={c.kind === 'prior' ? 'training prior' : `${baseNames[c.selected]} P(1)`} width={150} />
      <Wire d="M166,64 H216" end={{ x: 216, y: 64 }} />
      <text x={226} y={70}>output unchanged</text>
    </EnsembleFlowCanvas>;
  }
  const rowY = i => 74 + i * 84;
  const sumY = rowY(c.products.length) + 20;
  return <EnsembleFlowCanvas width={420} height={sumY + 60} title={`${servingCandidateNames[t.selected]}: each base probability times its saved coefficient, summed with the intercept, then the output link`}>
    <text x={16} y={24}>{servingCandidateNames[t.selected]}</text>
    {c.products.map((product, i) => <g key={i}>
      <Scalar x={16} y={rowY(i)} value={c.inputs[i]} label={`${['line', 'bayes', 'neighbour'][i]} P(1)`} colour={hues[i]} />
      <Wire d={`M140,${rowY(i)} H160`} end={{ x: 160, y: rowY(i) }} colour={hues[i]} />
      <Op x={180} y={rowY(i)} symbol="×" colour={hues[i]} />
      <Wire d={`M198,${rowY(i)} H262`} end={{ x: 262, y: rowY(i) }} colour={hues[i]} />
      <Scalar x={264} y={rowY(i)} value={product} label={`w ${n(c.weights[i])}`} colour={hues[i]} width={124} />
      <path d={`M388,${rowY(i)} H408`} stroke={hues[i]} fill="none" />
    </g>)}
    <Wire d={`M408,${rowY(0)} V${sumY} H378`} end={{ x: 378, y: sumY, direction: 'left' }} />
    <Op x={360} y={sumY} symbol="Σ" />
    <text x={396} y={sumY - 28} textAnchor="end">+ intercept {n(c.intercept)}</text>
    <Wire d={`M342,${sumY} H268`} end={{ x: 268, y: sumY, direction: 'left' }} />
    <Op x={250} y={sumY} symbol={c.link === 'sigmoid' ? 'σ' : '='} />
    <text x={250} y={sumY + 42} textAnchor="middle">{c.kind === 'score-link' ? `score ${n(c.total)}` : 'identity'}</text>
    <Wire d={`M232,${sumY} H140`} end={{ x: 140, y: sumY, direction: 'left' }} />
    <Scalar x={16} y={sumY} value={t.probability} label="P(malignant)" />
  </EnsembleFlowCanvas>;
}

export function SavedWDBCForwardFigure() {
  const state = useEnsembleServing(), t = state.trace;
  return <EnsembleFlowFigure job="D41" title="Apply every saved preprocessing, base and combination array to the same thirty-feature query">
    {t ? <><LineDrawing state={state} /><GaussianDrawing state={state} /><NormalizationDrawing state={state} /><NeighbourDrawing state={state} /></> : <InvalidServing state={state} />}
    <div className="ensemble-flow-controls">
      <label>Focused feature<select value={state.feature} onChange={e => state.setFeature(Number(e.target.value))}>
        {state.bundle.feature_order.map((name, j) => <option value={j} key={name}>{j}: {name}</option>)}</select></label>
      <EnsembleQuantity key={`feature-${state.feature}`} entry="text" label={`Value of feature ${state.feature}`} value={state.query[state.feature]} onChange={state.editFeature} min={-1e6} max={1e6} revision={state.revision} />
      <EnsembleVectorEntry label="All thirty query features in saved order" values={state.query} onChange={state.setQuery} revision={state.revision} />
    </div>
    {t && <CombinationDrawing state={state} />}
    <div className="ensemble-flow-controls">
      <label>Saved candidate<select value={state.selected} onChange={e => state.setSelected(e.target.value)}>
        {Object.entries(servingCandidateNames).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    {t && <p aria-live="polite">Changing the focused feature keeps the other 29 coordinates fixed; any value from −10⁶ to 10⁶ is computed, which does not make it a plausible specimen. {servingCandidateNames[t.selected]} gives P(malignant) = {n(t.probability)}. The rule frozen by validation is still the line at threshold {t.selectedThreshold.toFixed(6)}, whose action for this query is {t.selectedRuleAction ? 'positive' : 'negative'}; looking at another candidate does not change that choice.</p>}
    {t && <>
      <EnsembleFitTable label="The focused feature's saved operands">
        <table><caption>Feature {state.feature}: {state.bundle.feature_order[state.feature]}</caption>
          <thead><tr><th>Raw query</th><th>Line mean</th><th>Line scale</th><th>Line z</th><th>Line β</th><th>Line product</th><th>Bayes class 0 term</th><th>Bayes class 1 term</th><th>Neighbour z</th></tr></thead>
          <tbody><tr><td>{n(state.query[state.feature])}</td><td>{n(t.group[0].base.scaler.mean[state.feature])}</td><td>{n(t.group[0].base.scaler.scale[state.feature])}</td><td>{n(t.group[0].coordinates[state.feature])}</td><td>{n(t.group[0].base.coefficients[state.feature])}</td><td>{n(t.group[0].products[state.feature])}</td><td>{n(t.group[1].classes[0].terms[state.feature].contribution)}</td><td>{n(t.group[1].classes[1].terms[state.feature].contribution)}</td><td>{n(t.group[2].coordinates[state.feature])}</td></tr></tbody>
        </table>
      </EnsembleFitTable>
      <details><summary>All thirty features</summary>
        <EnsembleFitTable label="All thirty feature coordinates and contributions">
          <table><caption>Every feature in saved order</caption>
            <thead><tr><th>Feature</th><th>Raw query</th><th>Line z</th><th>Line product</th><th>Bayes class 0 term</th><th>Bayes class 1 term</th><th>Neighbour z</th></tr></thead>
            <tbody>{state.bundle.feature_order.map((name, j) => <tr key={name} aria-current={j === state.feature ? 'true' : undefined}><th scope="row">{j}: {name}</th><td>{n(state.query[j])}</td><td>{n(t.group[0].coordinates[j])}</td><td>{n(t.group[0].products[j])}</td><td>{n(t.group[1].classes[0].terms[j].contribution)}</td><td>{n(t.group[1].classes[1].terms[j].contribution)}</td><td>{n(t.group[2].coordinates[j])}</td></tr>)}</tbody>
          </table>
        </EnsembleFitTable>
      </details>
      <EnsembleFitTable label="The nine selected neighbours">
        <table><caption>Nearest stored rows by squared distance, ties broken by original row ID</caption>
          <thead><tr><th>Rank</th><th>Row ID</th><th>Squared distance</th><th>Stored class</th></tr></thead>
          <tbody>{t.group[2].neighbors.map((row, i) => <tr key={row.id}><th scope="row">{i + 1}</th><td>{row.id}</td><td>{n(row.squaredDistance)}</td><td>{row.label} ({row.label ? 'malignant' : 'benign'})</td></tr>)}</tbody>
        </table>
      </EnsembleFitTable>
      <p>An exact distance tie goes to the lower row ID in this portable reader, which can differ from the library's search backend; it does not replace the measured test arrays.</p>
      <EnsembleFitTable label="Eight saved rules at this query beside their fixed measured scores">
        <table><caption>This query's output and each rule's fixed validation and test scores</caption><thead><tr><th>Candidate</th><th>P(malignant) here</th><th>Validation log loss</th><th>Test log loss</th><th>Test Brier</th><th>Test accuracy at .5</th></tr></thead>
          <tbody>{Object.keys(servingCandidateNames).map(id => <tr key={id}><th scope="row">{servingCandidateNames[id]}{id === 'line' ? ' (chosen)' : ''}</th><td>{n(t.predictions[id])}</td><td>{n(ensembleServingEvidence.validation[id].log_loss)}</td><td>{n(ensembleServingEvidence.test[id].log_loss)}</td><td>{n(ensembleServingEvidence.test[id].Brier)}</td><td>{n(ensembleServingEvidence.test[id].accuracy_at_half)}</td></tr>)}</tbody>
        </table>
      </EnsembleFitTable>
    </>}
  </EnsembleFlowFigure>;
}

export function WholeSavedBundleFigure() {
  const state = useEnsembleServing(), t = state.trace, b = state.bundle;
  const top = i => 40 + i * 110;
  return <EnsembleFlowFigure job="D44" title="Keep named schemas and every fitted array in one validated saved rule">
    {t ? <EnsembleFlowCanvas width={420} height={480} title="Three saved bases feed ordered meta columns, which the saved combination turns into the output probability">
      <text x={16} y={24}>30 named features → three saved bases</text>
      {[0, 1, 2].map(i => {
        const used = t.combination.products || t.combination.selected === i;
        return <g key={i}>
          <rect x={16} y={top(i)} width={250} height={96} fill="#17171b" stroke={hues[i]} />
          <text x={28} y={top(i) + 26} fill={hues[i]}>{baseNames[i]}</text>
          <text x={28} y={top(i) + 52}>{i === 1 ? '2×30 means, variances' : '30 means and scales'}</text>
          <text x={28} y={top(i) + 78}>{i === 0 ? '30 slopes + intercept' : i === 1 ? '2 class priors' : 'stored rows, labels, k=9'}</text>
          <path d={`M266,${top(i) + 48} H278`} stroke={hues[i]} fill="none" />
          <text x={284} y={top(i) + 40} fill={hues[i]}>{metaShort(b.meta_column_order[i])}</text>
          <text x={284} y={top(i) + 66}>{n(t.group[i].probability)}</text>
          {used && <path d={`M384,${top(i) + 48} H408`} stroke={hues[i]} fill="none" />}
        </g>;
      })}
      <Wire d={`M408,${top(0) + 48} V402 H378`} end={{ x: 378, y: 402, direction: 'left' }} />
      <Op x={360} y={402} symbol={t.combination.products ? 'Σ' : '='} />
      <Wire d="M342,402 H274" end={{ x: 274, y: 402, direction: 'left' }} />
      <rect x={16} y={380} width={258} height={44} fill="#17171b" stroke={amber} />
      <text x={28} y={408} fill={amber}>P(malignant) {n(t.probability)}</text>
      <text x={16} y={460}>{servingCandidateNames[t.selected]}</text>
    </EnsembleFlowCanvas> : <InvalidServing state={state} />}
    <div className="ensemble-flow-controls"><label>Saved bundle<select value={state.fault} onChange={e => state.setFault(e.target.value)}>
      <option value="valid">Valid saved state</option><option value="feature-order">Swap two feature names; keep parameters</option><option value="meta-order">Reverse the meta columns</option><option value="class-order">Reverse the class order</option><option value="zero-scale">Replace a saved scale with zero</option><option value="changed-coefficient">Change a meta slope; keep checksum</option>
    </select></label><button type="button" onClick={() => state.setFault('valid')}>Reload valid state</button></div>
    {t && <ul className="ensemble-serving-facts">
      <li>Schema version {b.schema_version}; class 0 benign, class 1 malignant; the query has 30 named coordinates in the fitted order.</li>
      <li>Full-refit bases fit 341 rows; the holdout blend keeps its 204-row bases.</li>
      <li>A score combiner uses its saved sigmoid; a probability mean uses the identity.</li>
      <li>Frozen validation choice: the line, with threshold {b.threshold.toFixed(6)} (stored to full precision) and p ≥ t positive.</li>
      <li>Versions: Python {b.versions.python}, NumPy {b.versions.numpy}, scikit-learn {b.versions.sklearn}.</li>
    </ul>}
    {state.identity && <p className="ensemble-serving-identity">Last valid whole-state identity: <code>{state.identity.nativePayloadSHA256}</code>.
      {state.error ? ' The current bundle is invalid; that identity belongs to the earlier valid state and supplies no forecast.' : ' The saved state matches it exactly.'}</p>}
    {t && <EnsembleFitTable label="Saved feature, class, source and data identities"><table><caption>Schema, source and data values stored with the complete rule</caption><thead><tr><th>Saved field</th><th>Value</th></tr></thead>
      <tbody>{[
        ['Schema version', String(b.schema_version)], ['Feature schema SHA-256', b.feature_schema_sha256],
        ['Class order', '0 benign, 1 malignant'], ['Meta columns', b.meta_column_order.join(' → ')],
        ['Program SHA-256', b.source.program_sha256], ['CSV SHA-256', b.source.csv_sha256],
        ['Whole-state checksum', b.checksum], ['Array source SHA-256', state.identity.artifactSHA256],
        ['Library versions', `Python ${b.versions.python}; NumPy ${b.versions.numpy}; SciPy ${b.versions.scipy}; scikit-learn ${b.versions.sklearn}`]
      ].map(([field, value]) => <tr key={field}><th scope="row">{field}</th><td className="ensemble-serving-identity"><code>{value}</code></td></tr>)}</tbody>
    </table></EnsembleFitTable>}
    <p>Choosing a bundle fault or reloading the valid state keeps the same query in the forward drawings above.</p>
  </EnsembleFlowFigure>;
}
