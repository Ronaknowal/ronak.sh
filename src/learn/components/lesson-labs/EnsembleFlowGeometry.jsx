import { useState } from 'react';
import { ensembleNumber } from '../../data/ensemble-methods-models.js';
import { constructedBiasVarianceLaw, equicorrelationCalculation, fixedCombinerStep, simplexProjectionTrace } from '../../data/ensemble-geometry-flow-models.js';
import { EnsembleVectorEntry } from './EnsembleFlowControls.jsx';
import { EnsembleFitTable, EnsembleFlowCanvas, EnsembleFlowFigure } from './EnsembleFlowCombination.jsx';
import './ensemble-flow-geometry.css';

const hues = ['#7fc9ba', '#b2b7e1', '#db96af', '#80b3e8'];
const amber = '#e8bb60';
const number = value => ensembleNumber(value, 7);
const tuple = values => `[${values.map(number).join(', ')}]`;

function CoordinatePlane({ trace, unitDetail = false }) {
  const origin = [0, 0, 0];
  const units = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const corners = [[1, 1, 0], [1, 0, 1], [0, 1, 1]];
  // Two orthonormal camera directions. This is a labelled orthographic view,
  // with numerical triples retaining the third-dimensional information.
  const view = point => [
    (3 * point[0] - 2 * point[1]) / Math.sqrt(13),
    (8 * point[0] + 12 * point[1] - 13 * point[2]) / Math.sqrt(377)
  ];
  const includedCandidate = !unitDetail || trace.candidate.every(value => value >= -1 && value <= 2);
  const points = [origin, ...units, ...corners, trace.weights, ...(includedCandidate ? [trace.candidate] : [])].map(view);
  const minimum = [0, 1].map(axis => Math.min(...points.map(point => point[axis])));
  const maximum = [0, 1].map(axis => Math.max(...points.map(point => point[axis])));
  const scale = Math.min(270 / (maximum[0] - minimum[0] || 1), 250 / (maximum[1] - minimum[1] || 1));
  const compressed = !unitDetail && scale < 50;
  const point = value => {
    const coordinates = view(value);
    return [70 + (coordinates[0] - minimum[0]) * scale, 70 + (coordinates[1] - minimum[1]) * scale];
  };
  const polygon = values => values.map(value => point(value).join(',')).join(' ');
  const projected = point(trace.weights);
  const candidate = point(trace.candidate);
  const zero = point(origin);
  const labels = ['A=1', 'B=1', 'C=1'];
  const side = x => x > 300 ? { anchor: 'end', dx: -10 } : { anchor: 'start', dx: 10 };
  return <EnsembleFlowCanvas title={unitDetail ? 'Unit simplex detail with all three coordinate planes' : 'Orthographic coordinate planes and the closest sum-one nonnegative point'} width={420} height={420}>
    <text x={16} y={26}>{unitDetail ? 'Unit-coordinate detail' : 'Overview with the candidate'}</text>
    {[[origin, units[0], corners[0], units[1]], [origin, units[0], corners[1], units[2]], [origin, units[1], corners[2], units[2]]].map((plane, index) => {
      const facePoint = point(corners[index].map(value => value * .65));
      return <g key={index}>
        <polygon points={polygon(plane)} fill="#91919b" fillOpacity={.055} stroke="#555560" strokeDasharray="3 5" />
        {!compressed && <text x={facePoint[0]} y={facePoint[1] + 22} textAnchor="middle" fill="#c6c6ce">{['C=0', 'B=0', 'A=0'][index]}</text>}
      </g>;
    })}
    <polygon points={polygon(units)} fill={amber} fillOpacity={.12} stroke={amber} />
    {units.map((value, index) => {
      const endpoint = point(value);
      const placement = side(endpoint[0]);
      return <g key={index}>
        <path d={`M${zero[0]},${zero[1]} L${endpoint[0]},${endpoint[1]}`} stroke={hues[index]} />
        <circle cx={endpoint[0]} cy={endpoint[1]} r={4} fill={hues[index]} />
        {!compressed && (() => { const dx = endpoint[0] - zero[0], dy = endpoint[1] - zero[1], length = Math.hypot(dx, dy) || 1;
          return <text x={endpoint[0] + 26 * dx / length} y={endpoint[1] + 26 * dy / length + 6} textAnchor="middle" fill={hues[index]}>{labels[index]}</text>; })()}
      </g>;
    })}
    <circle cx={zero[0]} cy={zero[1]} r={3} fill="#ededf0" />
    {includedCandidate && <>
      <path d={`M${candidate[0]},${candidate[1]} L${projected[0]},${projected[1]}`} stroke="#ededf0" strokeDasharray="4 4" />
      <circle cx={candidate[0]} cy={candidate[1]} r={6} fill="none" stroke="#ededf0" />
    </>}
    <circle cx={projected[0]} cy={projected[1]} r={5} fill={amber} />
    <circle cx={22} cy={372} r={5} fill={amber} /><text x={34} y={378} fill={amber}>projection</text>
    {includedCandidate && <><circle cx={160} cy={372} r={6} fill="none" stroke="#ededf0" /><text x={172} y={378}>candidate v</text></>}
    <text x={16} y={404}>Triangle: A+B+C = 1 and A, B, C ≥ 0</text>
  </EnsembleFlowCanvas>;
}

function ProjectionOperands({ trace }) {
  return <div className="ensemble-geometry-operands">
    <p>Candidate v = {tuple(trace.candidate)}. <span style={{ color: amber }}>Projection = {tuple(trace.weights)}</span>; the dashed segment is the displacement {tuple(trace.displacement)}.</p>
    <p>Squared Euclidean distance = {number(trace.squaredDistance)}. Clipping and renormalizing gives {trace.renormalized === null ? 'no result, because the positive-coordinate total is zero' : `${tuple(trace.renormalized)}, at squared distance ${number(trace.renormalizedDistance)}`}.</p>
  </div>;
}

export function SimplexProjectionFigure() {
  const trace = simplexProjectionTrace([.8, .3, -.1]);
  return <EnsembleFlowFigure job="D10" title="The closest permitted point lies on this triangular simplex">
    <CoordinatePlane trace={trace} />
    <ProjectionOperands trace={trace} />
  </EnsembleFlowFigure>;
}

export function SimplexStepFigure() {
  const worked = fixedCombinerStep();
  const [candidate, setCandidate] = useState([.8, .3, -.1]);
  const [revision, setRevision] = useState(0);
  const trace = simplexProjectionTrace(candidate);
  const blockTop = member => 36 + member * 112;
  return <EnsembleFlowFigure job="D10-step" title="Row residuals generate a step; projection returns a permitted vector">
    <EnsembleFitTable label="Fixed combining-step operands">
      <table>
        <caption>Rows 1–3 of P with equal starting weights 1/3; columns are the members' forecasts</caption>
        <thead><tr><th>Row</th><th>A</th><th>B</th><th>C</th><th>Pw</th><th>y</th><th>Pw−y</th></tr></thead>
        <tbody>{worked.rows.map(row => <tr key={row.id}><th scope="row">{row.id}</th>{row.values.map((value, index) => <td key={index} style={{ color: hues[index] }}>{number(value)}</td>)}<td>{number(row.forecast)}</td><td>{row.target}</td><td>{number(row.residual)}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <EnsembleFlowCanvas title="The transpose sends each row residual back into the three gradient sums, then one step" width={420} height={466}>
      {worked.weights.map((weight, member) => {
        const top = blockTop(member);
        const id = ['A', 'B', 'C'][member];
        return <g key={member}>
          <text x={16} y={top} fill={hues[member]}>Member {id}: column × residuals</text>
          <text x={32} y={top + 26}>{worked.rows.map(row => `${row.values[member]}×(${number(row.residual)})`).join(' + ')}</text>
          <path d={`M22,${top + 34} V${top + 52} H30`} stroke={hues[member]} fill="none" />
          <text x={36} y={top + 56}>÷ 3 + .2 × 1/3 = g = {number(worked.gradient[member])}</text>
          <path d={`M22,${top + 62} V${top + 80} H30`} stroke={hues[member]} fill="none" />
          <text x={36} y={top + 84} fill={hues[member]}>1/3 − .02 × g = {number(worked.candidate[member])}</text>
        </g>;
      })}
      <text x={16} y={364}>Step candidate v:</text>
      <text x={32} y={390}>{tuple(worked.candidate)}</text>
      <text x={16} y={424} fill={amber}>Projected onto the simplex:</text>
      <text x={32} y={450} fill={amber}>{tuple(worked.projection.weights)}</text>
    </EnsembleFlowCanvas>
    <CoordinatePlane trace={trace} />
    {candidate.some(value => value < -1 || value > 2) && <CoordinatePlane trace={trace} unitDetail />}
    <div className="ensemble-flow-controls">
      <EnsembleVectorEntry label="Candidate A, B, C" values={candidate} revision={revision} onChange={setCandidate} />
      <button type="button" onClick={() => setCandidate([...worked.candidate])}>Use the step candidate</button>
      <button type="button" onClick={() => { setCandidate([.8, .3, -.1]); setRevision(previous => previous + 1); }}>Reset</button>
    </div>
    <ProjectionOperands trace={trace} />
    <EnsembleFitTable label="Sorted coordinates and projection threshold">
      <table>
        <caption>Sorted prefixes; each coordinate keeps its member name through the sort</caption>
        <thead><tr><th>Prefix j</th><th>Coordinate</th><th>Prefix sum</th><th>τⱼ = (sum − 1)/j</th><th>uⱼ &gt; τⱼ?</th></tr></thead>
        <tbody>{trace.prefixes.map((row, index) => <tr key={row.length}><th scope="row">{row.length}</th><td style={{ color: hues[trace.sortedMembers[index].index] }}>{trace.sortedMembers[index].id}: {number(trace.sortedMembers[index].value)}</td><td>{number(row.sum)}</td><td>{number(row.tau)}</td><td>{row.eligible ? 'yes' : 'no'}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <p aria-live="polite">The last eligible prefix is j = {trace.active}, so τ = {number(trace.threshold)}. Each returned coordinate is max(v − τ, 0), giving {tuple(trace.weights)} with sum {number(trace.weights.reduce((sum, value) => sum + value, 0))}.</p>
  </EnsembleFlowFigure>;
}

export function PredictionCovarianceFigure() {
  const four = equicorrelationCalculation(4, 4, .25);
  const twenty = equicorrelationCalculation(20, 4, .25);
  return <EnsembleFlowFigure job="D11" title="Hold the request fixed and vary the training samples">
    <EnsembleFlowCanvas title="Three imagined training samples each fit all four members, which then forecast the same query" width={980} height={440}
      stack={[[0, 0, 336, 440], [340, 40, 320, 400], [660, 40, 320, 400]]}>
      <text x={16} y={26}>One query x · imagined repeated fits</text>
      {[0, 1, 2].map(index => <g key={index}>
        <text x={35 + index * 320} y={66}>Experiment {index + 1}: sample D{['₁', '₂', '₃'][index]}</text>
        {[0, 1, 2].map(row => <g key={row}>
          <rect x={35 + index * 320} y={84 + row * 28} width={26} height={20} fill="none" stroke="#92929d" />
          <path d={`M${75 + index * 320},${94 + row * 28} h100`} stroke="#92929d" strokeDasharray="3 4" />
        </g>)}
        <text x={35 + index * 320} y={187}>rows of (X, Y)</text>
        <path d={`M${130 + index * 320},199 V224`} stroke="#92929d" />
        <text x={35 + index * 320} y={253}>fit A, B, C, D on it</text>
        <path d={`M${130 + index * 320},266 V285`} stroke="#92929d" />
        {hues.map((hue, member) => <text key={member} x={35 + index * 320} y={312 + member * 32} fill={hue}>
          {['A', 'B', 'C', 'D'][member]}'s forecast at x
        </text>)}
      </g>)}
    </EnsembleFlowCanvas>
    <p>Each block is one imagined training sample. The four forecasts at the same query change from sample to sample; their covariance across these repetitions is Σ.</p>
    <EnsembleFitTable label="Four-member covariance matrix">
      <table>
        <caption>Assumed Σ in hours²: each entry compares its row member with its column member</caption>
        <thead><tr><th>Row / column</th>{hues.map((hue, index) => <th key={index} style={{ color: hue }}>{['A', 'B', 'C', 'D'][index]}</th>)}</tr></thead>
        <tbody>{hues.map((hue, row) => <tr key={row}><th scope="row" style={{ color: hue }}>{['A', 'B', 'C', 'D'][row]}</th>{hues.map((columnHue, column) => <td key={column}>{row === column ? 4 : 1}</td>)}</tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <EnsembleFlowCanvas title="The four diagonal and twelve cross contributions sum to the equal-weight variance" width={420} height={330}>
      <text x={16} y={26}>Variance 4 h², correlation .25</text>
      <text x={16} y={56}>Σ: diagonal 4; off-diagonal .25 × 4 = 1</text>
      <text x={16} y={86}>Each term carries (1/4)(1/4) = 1/16</text>
      <text x={16} y={132}>4 diagonal × 4/16</text>
      <path d="M172,127 H204" stroke={amber} />
      <text x={212} y={132}>1 h²</text>
      <text x={16} y={176}>12 cross × 1/16</text>
      <path d="M172,171 H204" stroke={amber} />
      <text x={212} y={176}>.75 h²</text>
      <path d="M270,127 H290 V200 M270,171 H290" stroke={amber} fill="none" />
      <path d="M290,200 V214 M286,208 L290,214 L294,208" stroke={amber} fill="none" />
      <text x={130} y={238} fill={amber}>wᵀΣw = 1 + .75 = {number(four.combinedVariance)} h²</text>
      <text x={16} y={282}>Eigenvalues: 7 shared, 3 for each contrast</text>
      <text x={16} y={316}>20 members: 20×4/400 + 380×1/400 = {number(twenty.combinedVariance)} h²</text>
    </EnsembleFlowCanvas>
    <p>This covariance describes training randomness at one x, a different object from the four fixed-row residuals. The shared part leaves the limit 4 × .25 = 1 h²; copies at correlation 1 would keep variance 4 h².</p>
  </EnsembleFlowFigure>;
}

export function BiasVarianceNoiseFigure() {
  const law = constructedBiasVarianceLaw();
  const position = value => 50 + (value - 8) * 50;
  return <EnsembleFlowFigure job="D12" title="A procedure's random forecast and a future outcome have different variation">
    <EnsembleFlowCanvas title="An invented independent two-point law separates bias, fitting variation and target noise" width={420} height={420}>
      <text x={16} y={26}>Invented law, in hours</text>
      <path d={`M${position(8)},350 H${position(15)}`} stroke="#74747f" />
      {[8, 9, 10, 11, 12, 13, 14, 15].map(value => <g key={value}><path d={`M${position(value)},350 v7`} stroke="#92929d" /><text x={position(value)} y={378} textAnchor="middle">{value}</text></g>)}
      <text x={16} y={60}>forecast F</text>
      <path d={`M${position(8)},127 H${position(15)}`} stroke="#74747f" />
      {law.predictions.map(value => <g key={value}><circle cx={position(value)} cy={127} r={6} fill={hues[0]} /><text x={position(value)} y={104} textAnchor="middle" fill={hues[0]}>F={value}; p=.5</text></g>)}
      <circle cx={position(law.predictionMean)} cy={127} r={6} fill={amber} />
      <text x={position(law.predictionMean)} y={156} textAnchor="middle" fill={amber}>E[F]=12</text>
      <path d={`M${position(10)},182 H${position(12)}`} stroke={amber} />
      <path d={`M${position(10)},173 V191 M${position(12)},173 V191`} stroke={amber} />
      <text x={position(12) + 10} y={188} fill={amber}>bias 12−10 = 2</text>
      <text x={16} y={240}>outcome Y</text>
      {law.noises.map(noise => <g key={noise}><circle cx={position(10 + noise)} cy={290} r={6} fill="none" stroke="#ededf0" /><text x={position(10 + noise)} y={268} textAnchor="middle">Y={10 + noise}</text></g>)}
      <path d={`M${position(8)},290 H${position(15)}`} stroke="#74747f" />
      <path d={`M${position(10)},276 V304`} stroke="#ededf0" strokeWidth={3} />
      <text x={position(10)} y={328} textAnchor="middle">m(x)=10</text>
      <text x={16} y={408}>each outcome has p = .5; E[ε] = 0</text>
    </EnsembleFlowCanvas>
    <EnsembleFitTable label="Four independent forecast and outcome cases">
      <table><caption>All four joint cases, each with probability 1/4</caption><thead><tr><th>F</th><th>ε</th><th>Y = 10 + ε</th><th>(F − Y)²</th></tr></thead><tbody>{law.paths.map((row, index) => <tr key={index}><td style={{ color: hues[0] }}>{row.prediction}</td><td>{row.noise}</td><td>{row.outcome}</td><td>{row.squaredError}</td></tr>)}</tbody></table>
    </EnsembleFitTable>
    <p>Forecast and noise are independent in this invented law. Squared bias = {law.bias}² = 4 h². Fitting variance = ((10 − 12)² + (14 − 12)²)/2 = 4 h². Noise variance = ((−1)² + 1²)/2 = 1 h². Expected squared error = (1 + 1 + 25 + 9)/4 = {law.expectedSquaredError} h² = 4 + 4 + 1.</p>
    <p>Teal marks this procedure's random forecast, amber its expectation and white the independent target. Averaging can lower the fitting variance under suitable covariance; it does not remove the shared bias or the target noise.</p>
  </EnsembleFlowFigure>;
}
