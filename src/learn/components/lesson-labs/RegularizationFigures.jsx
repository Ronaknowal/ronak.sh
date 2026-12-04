import { useId, useState } from 'react';
import {
  criteria, duplicateAnalysis, earlyStoppingFilter, encodeSixteenBits, factorOptimum, fixtures,
  penaltyBoundary, ridgeFilter, scalarObjective, smoothnessComparison, twoCoordinateSolution,
} from '../../data/regularization-models';
import {
  baselineMeanMse, baselines, candidates, coefficientPaths, featureNames, olsMeanMse, provenance, strengths,
} from '../../data/regularization-data';
import { Choice, Table, coefficientText, curve, fixed, round, signed } from './RegularizationShared.jsx';
import './regularization-labs.css';

const familyLabels = { ridge: 'ridge', lasso: 'lasso', elastic_net: 'elastic net' };
const familyStroke = { ridge: 'var(--rg-blue)', lasso: 'var(--rg-rose)', elastic_net: 'var(--rg-violet)' };
const familyDash = { ridge: '', lasso: '6 4', elastic_net: '2 4' };
const familyRatio = { ridge: 0, lasso: 1, elastic_net: 0.5 };
const useClip = () => `rgfig${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

function Key({ items }) {
  return <p className="rg-key" aria-hidden="true">{items.map(([label, colour, style]) => (
    <span key={label}><i className={style ? `is-${style}` : undefined} style={{ borderColor: colour }} />{label}</span>
  ))}</p>;
}
function Arrow({ x1, y1, x2, y2 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = [[0, 0], [-8, -4], [-8, 4]].map(([dx, dy]) => [
    x2 + dx * Math.cos(angle) - dy * Math.sin(angle), y2 + dx * Math.sin(angle) + dy * Math.cos(angle),
  ]);
  return <g><line className="rg-arrow" x1={x1} y1={y1} x2={head[1][0] / 2 + head[2][0] / 2} y2={head[1][1] / 2 + head[2][1] / 2} />
    <polygon className="rg-arrow-head" points={head.map(point => point.map(value => value.toFixed(1)).join(',')).join(' ')} /></g>;
}

/* ------------------------------------------------------- §1 */

/** Two quantities make one objective. */
export function ObjectiveSumFigure() {
  const span = [-1, 5];
  const height = 244;
  const place = value => 46 + 262 * (value - span[0]) / (span[1] - span[0]);
  const lift = value => height - 58 - (height - 74) * value / 15;
  const parts = w => scalarObjective(w, 3, 1, 0);
  const marked = [3, 1.5].map(w => ({ w, ...parts(w) }));
  const clip = useClip();
  return <figure className="rg-figure">
    <Key items={[['total', 'var(--rg-amber)'], ['data cost (w − 3)²/2', 'var(--rg-blue)', 'dashed'], ['ridge penalty w²/2', 'var(--rg-rose)', 'dotted']]} />
    <svg className="rg-svg" viewBox={`0 0 330 ${height}`} role="img" aria-label="Three curves against the coefficient w from −1 to 5: the data cost (w − 3)²/2, the ridge penalty w²/2 and their sum. At w = 3 the data cost is 0, the penalty 4.5 and the total 4.5. At w = 1.5 the data cost is 1.125, the penalty 1.125 and the total 2.25, the smallest total.">
      <defs><clipPath id={clip}><rect x="46" y="16" width="262" height={lift(0) - 16} /></clipPath></defs>
      {[0, 5, 10, 15].map(value => <g key={value}>
        <line className="rg-grid" x1="46" x2="308" y1={lift(value)} y2={lift(value)} />
        <text x="40" y={lift(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>
      </g>)}
      <line className="rg-axis" x1="46" x2="308" y1={lift(0)} y2={lift(0)} />
      <line className="rg-axis" x1="46" x2="46" y1="16" y2={lift(0)} />
      {[-1, 0, 1, 2, 3, 4, 5].map(value => <text key={value} x={place(value)} y={lift(0) + 21} textAnchor="middle">{String(value).replace('-', '−')}</text>)}
      <g clipPath={`url(#${clip})`}>
        <polyline className="rg-curve is-data" points={curve(place, lift, span, w => parts(w).data)} />
        <polyline className="rg-curve is-penalty" points={curve(place, lift, span, w => parts(w).penalty)} />
        <polyline className="rg-curve is-total" points={curve(place, lift, span, w => parts(w).total)} />
        {marked.map(point => <g key={point.w}>
          <line className="rg-grid" style={{ stroke: '#555b61' }} x1={place(point.w)} x2={place(point.w)} y1={lift(0)} y2={lift(point.total)} />
          <circle className="rg-mark" cx={place(point.w)} cy={lift(point.total)} r="4.5" />
        </g>)}
      </g>
      <text x={place(5)} y={height - 8} textAnchor="end">coefficient w</text>
    </svg>
    <figcaption>At w = 3 the data cost is 0 and the total is 4.5. At w = 1.5 the data cost rises to 1.125, the penalty falls to 1.125 and the total is 2.25, the smallest on the curve. These are exact curves at λ = 1 and ρ = 0, not a measured generalization curve.</figcaption>
    <Table caption="Both decompositions, exactly" headings={['coefficient w', 'data cost (w − 3)²/2', 'penalty w²/2', 'total']}
      rows={marked.map(point => [round(point.w, 2), fixed(point.data, 3), fixed(point.penalty, 3), fixed(point.total, 3)])} />
  </figure>;
}

export function UnitsTable() {
  return <Table caption="The same measurement in metres and in centimetres, with the coefficient divided by 100" headings={['quantity', 'metres', 'centimetres', 'ratio']}
    rows={[
      ['feature value x', '2', '200', '× 100'],
      ['coefficient w', '3', '0.03', '÷ 100'],
      ['contribution xw', '6', '6', 'the same'],
      ['L1 cost |w|', '3', '0.03', '÷ 100'],
      ['squared L2 cost w²', '9', '0.0009', '÷ 10,000'],
    ]} />;
}

/* ------------------------------------------------------- §2 */

const geometryCases = [1, 0.1].flatMap(strength => ['ridge', 'lasso', 'elastic_net'].map(family => ({
  family, strength, solution: twoCoordinateSolution(fixtures.preferences, strength, familyRatio[family]),
})));

function GeometryPanel({ entry }) {
  const low = -3.7;
  const high = 3.7;
  const box = { x: 36, y: 26, size: 206 };
  const place = value => box.x + box.size * (value - low) / (high - low);
  const lift = value => box.y + box.size - box.size * (value - low) / (high - low);
  const { solution } = entry;
  const [z1, z2] = fixtures.preferences;
  const clip = useClip();
  const boundary = penaltyBoundary(solution.ratio, solution.budget).map(([x, y]) => `${place(x).toFixed(2)},${lift(y).toFixed(2)}`).join(' ');
  const contour = (radius, className, key) => <circle key={key} className={className} cx={place(z1)} cy={lift(z2)} r={(box.size * radius / (high - low)).toFixed(2)} />;
  return <div className="rg-geometry">
    <p className="rg-caption">{familyLabels[entry.family]}, λ = {entry.strength}: solution ({round(solution.weights[0], 4)}, {round(solution.weights[1], 4)}){solution.zeroCoordinates[1] ? ', second coordinate exactly 0' : ', both coordinates survive'}.</p>
    <svg className="rg-svg" viewBox="0 0 280 270" role="img"
      aria-label={`${familyLabels[entry.family]} at λ = ${entry.strength}. The data preference z is at (3, 0.4). The penalised solution is (${solution.weights.map(value => round(value, 6)).join(', ')}). The region is where the penalty measure equals the value ${round(solution.budget, 6)} that this solution attained; the solid contour is the data loss through the solution, radius ${round(solution.contactRadius, 6)}. Both axes share one scale from −3.7 to 3.7.`}>
      <defs><clipPath id={clip}><rect x={box.x} y={box.y} width={box.size} height={box.size} /></clipPath></defs>
      <rect x={box.x} y={box.y} width={box.size} height={box.size} fill="none" stroke="var(--rg-grid)" />
      {[-2, 0, 2].map(value => <g key={value}>
        <text x={place(value)} y={box.y + box.size + 16} textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>
        <text x={box.x - 6} y={lift(value) + 4} textAnchor="end" className="is-small">{String(value).replace('-', '−')}</text>
      </g>)}
      <text x={box.x + box.size} y={264} textAnchor="end" className="is-small">w₁</text>
      <g clipPath={`url(#${clip})`}>
        <line className="rg-axis" x1={place(low)} x2={place(high)} y1={lift(0)} y2={lift(0)} />
        <line className="rg-axis" x1={place(0)} x2={place(0)} y1={lift(low)} y2={lift(high)} />
        {contour(solution.contactRadius * 1.6, 'rg-curve is-faint', 'outer')}
        {contour(solution.contactRadius, 'rg-curve is-data', 'contact')}
        <polyline className="rg-region" points={boundary} />
        <circle className="rg-observation" cx={place(z1)} cy={lift(z2)} r="3.5" />
        <rect className="rg-mark" x={place(solution.weights[0]) - 4} y={lift(solution.weights[1]) - 4} width="8" height="8" />
      </g>
      <line style={{ stroke: '#8d9399' }} strokeDasharray="2 3" x1={place(z1)} x2={place(z1)} y1={lift(z2) - 4} y2={box.y - 2} />
      <text x={place(z1)} y={box.y - 6} textAnchor="middle">z</text>
      <text x={box.x + box.size + 9} y={box.y + 12} className="is-small">w₂</text>
    </svg>
  </div>;
}

/** Actual contact, including a non-sparse case. */
export function ConstraintGeometryFigure() {
  return <figure className="rg-figure">
    <Key items={[['region: the attained penalty', 'var(--rg-amber)'], ['data-loss contour through the solution', 'var(--rg-blue)', 'dashed'], ['■ solution, ● z', '#e9ecef']]} />
    <div className="rg-geometry-grid">{geometryCases.map(entry => <GeometryPanel key={`${entry.family}-${entry.strength}`} entry={entry} />)}</div>
    <figcaption>Each region is the set where that family&rsquo;s penalty measure equals the value its own solution attained, and the dashed contour is the data loss through that same solution. The touching point is the arithmetic&rsquo;s answer. At λ = 0.1 the lasso answer (2.9, 0.3) sits on a diamond edge, not on an axis; at λ = 1 the same problem gives (2, 0). A budget is the penalty value a solution attained, so the same numerical λ is not the same budget across families.</figcaption>
    <Table caption="The six two-coordinate problems with z = (3, 0.4)" headings={['family', 'λ', 'coefficients', 'attained penalty measure', 'data loss', 'objective']}
      rows={geometryCases.map(entry => [
        familyLabels[entry.family], entry.strength,
        `(${coefficientText(entry.solution.weights[0], 6)}, ${coefficientText(entry.solution.weights[1], 6)})`,
        fixed(entry.solution.budget, 6), fixed(entry.solution.data, 6), fixed(entry.solution.objective, 6),
      ])} />
  </figure>;
}

/* ------------------------------------------------------- §3 */

const correlatedRaw = [[3, 2, 13.4], [3, 1, 11], [1, 1, 9], [1, 0, 6.6]];

/** Raw rows, their training means, and the centred arrays the slopes are fitted on. */
export function CentringFigure() {
  const means = [0, 1, 2].map(column => correlatedRaw.reduce((sum, row) => sum + row[column], 0) / correlatedRaw.length);
  const centred = correlatedRaw.map(row => row.map((value, column) => value - means[column]));
  const width = 38;
  const gap = 4;
  const leftX = index => 40 + index * (width + gap);
  const rightX = index => 202 + index * (width + gap);
  const top = 30;
  const rowHeight = 24;
  const heads = [['x₁', 'x₂', 'y'], ['Z₁', 'Z₂', 't']];
  const value = number => round(number, 2);
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 340 196" role="img" aria-label={`Four raw rows with columns x₁, x₂ and y: ${correlatedRaw.map(row => `(${row.join(', ')})`).join(', ')}. Their training means are ${means.join(', ')}. Subtracting the means gives the centred arrays Z₁, Z₂ and t: ${centred.map(row => `(${row.map(value).join(', ')})`).join(', ')}.`}>
      {[0, 1].map(side => heads[side].map((head, index) => <text key={head} x={(side ? rightX : leftX)(index) + width / 2} y={20} textAnchor="middle" className="is-strong">{head}</text>))}
      {[0, 1, 2, 3].map(row => <g key={row}>
        <text x={4} y={top + row * rowHeight + 16} className="is-muted is-small">{row}</text>
        {[0, 1, 2].map(column => <g key={column}>
          <rect className="rg-cell" x={leftX(column)} y={top + row * rowHeight} width={width} height={rowHeight - 3} />
          <text x={leftX(column) + width - 4} y={top + row * rowHeight + 16} textAnchor="end">{value(correlatedRaw[row][column])}</text>
          <rect className="rg-cell is-changed" x={rightX(column)} y={top + row * rowHeight} width={width} height={rowHeight - 3} />
          <text x={rightX(column) + width - 4} y={top + row * rowHeight + 16} textAnchor="end">{value(centred[row][column])}</text>
        </g>)}
      </g>)}
      <text x={4} y={top + 4 * rowHeight + 18} className="is-muted is-small">mean</text>
      {[0, 1, 2].map(column => <g key={column}>
        <rect className="rg-cell is-selected" x={leftX(column)} y={top + 4 * rowHeight + 2} width={width} height={rowHeight - 3} />
        <text x={leftX(column) + width - 4} y={top + 4 * rowHeight + 18} textAnchor="end">{value(means[column])}</text>
      </g>)}
      <Arrow x1={166} y1={78} x2={198} y2={78} />
      <text x={182} y={98} textAnchor="middle" className="is-small">−mean</text>
      <text x={202} y={top + 4 * rowHeight + 18} className="is-small is-muted">column means 0</text>
      <text x={4} y={186} className="is-small">afterwards b = ȳ − x̄ᵀw = 10 − 2w₁ − w₂</text>
    </svg>
    <figcaption>Each training column loses its own mean: x₁ by 2, x₂ by 1 and y by 10. The slopes are fitted on the centred arrays, where the intercept has nothing left to explain; it is recovered afterwards from the means.</figcaption>
  </figure>;
}

/** Why the old contribution is added back. */
export function PartialResidualFigure() {
  const x = value => 132 + 19.5 * value;
  const rows = [
    { label: 'target y', y: 26, segments: [[0, 10, 'none', '10']] },
    { label: 'prediction', y: 66, segments: [[0, 5, 'var(--rg-blue)', 'others 5'], [5, 8, 'var(--rg-amber)', 'j: 3']] },
    { label: 'residual', y: 106, segments: [[8, 10, '#8d9399', '2']] },
    { label: 'partial rⱼ', y: 146, segments: [[5, 10, 'none', '10 − 8 + 3 = 5']] },
  ];
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 340 196" role="img" aria-label="One row on a ruler from 0 to 10. The target is 10. The prediction of 8 is made of 5 from the other features and 3 from feature j. The ordinary residual is 2. The partial residual for feature j is 10 − 8 + 3 = 5: the part of the target that the other features leave for feature j.">
      {rows.map(row => <g key={row.label}>
        <text x={4} y={row.y + 4} className="is-muted">{row.label}</text>
        {row.segments.map(([from, to, fill, text]) => <g key={text}>
          <rect x={x(from)} y={row.y - 14} width={x(to) - x(from)} height={10} fill={fill === 'none' ? 'none' : fill} stroke={fill === 'none' ? (row.label === 'partial rⱼ' ? 'var(--rg-amber)' : '#e9ecef') : 'none'} strokeWidth="1.6" />
          <text x={(x(from) + x(to)) / 2} y={row.y + 13} textAnchor="middle" className="is-small">{text}</text>
        </g>)}
      </g>)}
      <line className="rg-axis" x1={x(0)} x2={x(10)} y1={172} y2={172} />
      {[0, 2, 4, 6, 8, 10].map(value => <g key={value}>
        <line className="rg-axis" x1={x(value)} x2={x(value)} y1={172} y2={177} />
        <text x={x(value)} y={192} textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>
      </g>)}
    </svg>
    <figcaption>The other features already supply 5 of the target 10, so feature j is asked to explain the remaining 5, not the ordinary residual 2. Adding its old contribution 3 back to the residual gives exactly that.</figcaption>
  </figure>;
}

/* ------------------------------------------------------- §4 */

/** One prediction, many coefficient allocations. */
export function DuplicateFigure() {
  const lasso = duplicateAnalysis(1, 1);
  const ridge = duplicateAnalysis(1, 0);
  const elastic = duplicateAnalysis(1, 0.5);
  const low = -0.3;
  const high = 1.4;
  const box = { x: 40, y: 12, size: 190 };
  const place = value => box.x + box.size * (value - low) / (high - low);
  const lift = value => box.y + box.size - box.size * (value - low) / (high - low);
  const clip = useClip();
  const sumLine = s => { const a = Math.max(low, s - high); const b = Math.min(high, s - low); return `${place(a).toFixed(2)},${lift(s - a).toFixed(2)} ${place(b).toFixed(2)},${lift(s - b).toFixed(2)}`; };
  const solutions = [
    { name: 'lasso (1, 0)', point: [1, 0], analysis: lasso },
    { name: 'lasso (0.5, 0.5)', point: [0.5, 0.5], analysis: lasso },
    { name: 'lasso (0, 1)', point: [0, 1], analysis: lasso },
    { name: 'ridge (2/3, 2/3)', point: ridge.balanced, analysis: ridge },
    { name: 'elastic net (0.6, 0.6)', point: elastic.balanced, analysis: elastic },
  ];
  const diamond = ([a, b]) => `${place(a)},${lift(b) - 6} ${place(a) + 6},${lift(b)} ${place(a)},${lift(b) + 6} ${place(a) - 6},${lift(b)}`;
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 340 244" role="img" aria-label={`The plane of the two duplicate coefficients on one equal scale. Thin dashed lines are constant sums. The lasso minimizers form the segment from (1, 0) to (0, 1), objective ${round(lasso.objective([1, 0]).total, 6)}, including (0.5, 0.5). Ridge gives (2/3, 2/3), objective ${round(ridge.objective(ridge.balanced).total, 6)}; elastic net with ρ = 0.5 gives (0.6, 0.6), objective ${round(elastic.objective(elastic.balanced).total, 6)}.`}>
      <defs><clipPath id={clip}><rect x={box.x} y={box.y} width={box.size} height={box.size} /></clipPath></defs>
      <rect x={box.x} y={box.y} width={box.size} height={box.size} fill="none" stroke="var(--rg-grid)" />
      {[0, 0.5, 1].map(value => <g key={value}>
        <text x={place(value)} y={box.y + box.size + 16} textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>
        <text x={box.x - 6} y={lift(value) + 4} textAnchor="end" className="is-small">{String(value).replace('-', '−')}</text>
      </g>)}
      <text x={box.x + box.size} y={234} textAnchor="end" className="is-small">w₁</text>
      <text x={box.x - 6} y={box.y + 10} textAnchor="end" className="is-small">w₂</text>
      <g clipPath={`url(#${clip})`}>
        <line className="rg-axis" x1={place(low)} x2={place(high)} y1={lift(0)} y2={lift(0)} />
        <line className="rg-axis" x1={place(0)} x2={place(0)} y1={lift(low)} y2={lift(high)} />
        {[0.4, 0.8, 1.2, 1.6].map(s => <polyline key={s} className="rg-curve is-faint" points={sumLine(s)} />)}
        <polyline className="rg-region" style={{ strokeWidth: 4 }} points={`${place(1)},${lift(0)} ${place(0)},${lift(1)}`} />
        {[[1, 0], [0.5, 0.5], [0, 1]].map(point => <circle key={point.join()} className="rg-mark" cx={place(point[0])} cy={lift(point[1])} r="4.5" />)}
        <rect fill="none" style={{ stroke: 'var(--rg-blue)', strokeWidth: 2 }} x={place(ridge.balanced[0]) - 5} y={lift(ridge.balanced[1]) - 5} width="10" height="10" />
        <polygon fill="none" style={{ stroke: 'var(--rg-violet)', strokeWidth: 2 }} points={diamond(elastic.balanced)} />
      </g>
      <line style={{ stroke: '#8d9399' }} strokeDasharray="2 3" x1={place(ridge.balanced[0]) + 6} y1={lift(ridge.balanced[1])} x2={box.x + box.size + 8} y2={lift(0.95)} />
      <line style={{ stroke: '#8d9399' }} strokeDasharray="2 3" x1={place(elastic.balanced[0]) + 7} y1={lift(elastic.balanced[1])} x2={box.x + box.size + 8} y2={lift(0.45)} />
      <line style={{ stroke: '#8d9399' }} strokeDasharray="2 3" x1={place(0.5) + 5} y1={lift(0.5) + 3} x2={box.x + box.size + 8} y2={lift(0.1)} />
      <text x={box.x + box.size + 11} y={lift(0.95) + 4} style={{ fill: 'var(--rg-blue)' }}>□ ridge</text>
      <text x={box.x + box.size + 11} y={lift(0.45) + 4} style={{ fill: 'var(--rg-violet)' }}>◇ elastic</text>
      <text x={box.x + box.size + 11} y={lift(0.1) + 4} className="is-strong">● lasso</text>
    </svg>
    <figcaption>The thick amber segment holds every lasso minimizer; the dots mark (1, 0), (0.5, 0.5) and (0, 1). The square is ridge at (2/3, 2/3) and the diamond elastic net at (0.6, 0.6): both sit off the segment, at a different sum. Every point on one thin dashed line has the same sum w₁ + w₂, so it makes the same prediction at every observed row.</figcaption>
    <Table caption="Five coefficient vectors at λ = 1, each scored by its own objective"
      headings={['coefficients', 'w₁ + w₂', 'data cost', 'penalty', 'objective']}
      rows={solutions.map(entry => {
        const parts = entry.analysis.objective(entry.point);
        return [entry.name, round(entry.point[0] + entry.point[1], 6), fixed(parts.data, 6), fixed(parts.penalty, 6), fixed(parts.total, 6)];
      })} />
  </figure>;
}

/* ------------------------------------------------------- §5 */

/** Which rows fit what, and which rows are scored. */
export function AirfoilPipelineFigure() {
  const left = 10;
  const total = 310;
  const devWidth = total * provenance.developmentRows / provenance.rows;
  const third = devWidth / 3;
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 340 404" role="img" aria-label={`${provenance.rows} measured rows split once into ${provenance.developmentRows} development rows and ${provenance.reservedRows} reserved rows. The development rows form three folds; in each fold ${provenance.foldTrainRows} rows fit the scaler and then the model, and the other ${provenance.foldValidationRows} rows are transformed with that fitted state, predicted and scored. After selection the scaler and model are refitted on all ${provenance.developmentRows} development rows. The reserved rows are never predicted or scored.`}>
      <defs><pattern id="rg-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" style={{ stroke: '#6a7178' }} strokeWidth="2" /></pattern></defs>
      <text x={left} y={16}>{provenance.rows.toLocaleString('en-US')} measured rows</text>
      <rect x={left} y={24} width={devWidth} height={20} fill="var(--rg-blue)" />
      <rect x={left + devWidth} y={24} width={total - devWidth} height={20} fill="url(#rg-hatch)" stroke="#6a7178" />
      <text x={left} y={62} className="is-small">{provenance.developmentRows.toLocaleString('en-US')} development</text>
      <text x={left + total} y={62} textAnchor="end" className="is-small">{provenance.reservedRows} reserved</text>
      <text x={left + total} y={78} textAnchor="end" className="is-small is-muted">never scored</text>
      {[0, 1, 2].map(fold => {
        const y = 100 + fold * 34;
        return <g key={fold}>
          {[0, 1, 2].map(part => <rect key={part} x={left + part * third} y={y} width={third - 2} height={18}
            fill={part === fold ? 'var(--rg-rose)' : 'var(--rg-blue)'} />)}
          <text x={left + devWidth + 8} y={y + 14} className="is-small">fold {fold + 1}</text>
        </g>;
      })}
      <text x={left} y={212} className="is-small is-muted">each fold: blue fits, rose validates</text>
      <rect x={left} y={226} width={130} height={22} fill="var(--rg-blue)" />
      <text x={left + 65} y={242} textAnchor="middle" className="is-small" style={{ stroke: 'none', fill: '#0b0b0b' }}>800 fit rows</text>
      <rect x={180} y={226} width={130} height={22} fill="var(--rg-rose)" />
      <text x={245} y={242} textAnchor="middle" className="is-small" style={{ stroke: 'none', fill: '#0b0b0b' }}>400 validation rows</text>
      <Arrow x1={left + 65} y1={250} x2={left + 65} y2={276} />
      <rect className="rg-cell is-selected" x={left} y={280} width={150} height={46} />
      <text x={left + 8} y={299} className="is-small">scaler: mean, scale</text>
      <text x={left + 8} y={317} className="is-small">model: b, w</text>
      <Arrow x1={162} y1={303} x2={240} y2={303} />
      <Arrow x1={245} y1={296} x2={245} y2={252} />
      <text x={250} y={278} className="is-small">transform,</text>
      <text x={250} y={294} className="is-small">predict,</text>
      <text x={250} y={310} className="is-small">score MSE</text>
      <rect x={left} y={354} width={devWidth} height={20} fill="var(--rg-blue)" />
      <rect className="rg-cell is-selected" style={{ fill: 'none' }} x={left} y={354} width={devWidth} height={20} />
      <text x={left} y={346} className="is-small">after selection: refit on all {provenance.developmentRows.toLocaleString('en-US')}</text>
      <text x={left} y={394} className="is-small is-muted">→ the final scaler and model travel together</text>
    </svg>
    <figcaption>Each fold fits its own scaler and model on its {provenance.foldTrainRows} fitting rows only; the {provenance.foldValidationRows} validation rows are transformed with that fitted state, predicted and scored. The arrows carry fitted state, never validation rows, into fitting. The {provenance.reservedRows} reserved rows receive no prediction and no score in this lesson.</figcaption>
  </figure>;
}

const logPlace = (value, low, high, left, width) => left + width * (Math.log10(value) - Math.log10(low)) / (Math.log10(high) - Math.log10(low));

/** The development results, including the unhelpful end. */
export function PathFigure() {
  const place = value => logPlace(value, 0.001, 100, 52, 230);
  const liftFull = value => 132 - 112 * (value - 15) / 32;
  const zoomPlace = value => logPlace(value, 0.001, 0.1, 62, 210);
  const liftZoom = value => 132 - 112 * (value - 17.25) / 0.55;
  return <figure className="rg-figure">
    <Key items={Object.keys(familyLabels).map(key => [`${familyLabels[key]} mean`, familyStroke[key], familyDash[key] ? (key === 'lasso' ? 'dashed' : 'dotted') : undefined])} />
    <svg className="rg-svg" viewBox="0 0 300 172" role="img" aria-label={`Mean validation MSE against λ on a logarithmic axis for the three families, from 15 to 47 squared decibels. ${Object.keys(familyLabels).map(key => `${familyLabels[key]}: ${candidates.filter(entry => entry[0] === key).map(entry => `λ ${entry[1]} gives ${entry[2]}`).join(', ')}`).join('. ')}. The training-mean baseline is ${baselineMeanMse} and unpenalized OLS is ${olsMeanMse}.`}>
      <line className="rg-axis" x1="52" x2="290" y1="132" y2="132" />
      <line className="rg-axis" x1="52" x2="52" y1="16" y2="132" />
      {[20, 30, 40].map(value => <text key={value} x="46" y={liftFull(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>)}
      {strengths.map(value => <text key={value} x={place(value)} y="150" textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>)}
      <text x="290" y="168" textAnchor="end" className="is-small">λ</text>
      <line className="rg-grid" style={{ stroke: '#5b6168' }} strokeDasharray="4 3" x1="52" x2="290" y1={liftFull(baselineMeanMse)} y2={liftFull(baselineMeanMse)} />
      <line className="rg-grid" style={{ stroke: '#5b6168' }} strokeDasharray="4 3" x1="52" x2="290" y1={liftFull(olsMeanMse)} y2={liftFull(olsMeanMse)} />
      <text x="58" y={liftFull(baselineMeanMse) - 6} className="is-small">mean baseline {baselineMeanMse.toFixed(2)}</text>
      <text x="288" y={liftFull(olsMeanMse) - 6} textAnchor="end" className="is-small">OLS {olsMeanMse.toFixed(2)}</text>
      {Object.keys(familyLabels).map(key => <polyline key={key} className="rg-curve" style={{ stroke: familyStroke[key] }} strokeDasharray={familyDash[key]}
        points={candidates.filter(entry => entry[0] === key).map(entry => `${place(entry[1])},${liftFull(entry[2])}`).join(' ')} />)}
      {candidates.map(entry => <circle key={`${entry[0]}-${entry[1]}`} cx={place(entry[1])} cy={liftFull(entry[2])} r="3" style={{ fill: familyStroke[entry[0]] }} />)}
    </svg>
    <p className="rg-caption">Mean validation MSE in squared decibels over three folds. The vertical axis runs 15 to 47.</p>
    <svg className="rg-svg" viewBox="0 0 300 172" role="img" aria-label={`The same three means for the three smallest strengths on a changed vertical axis from 17.25 to 17.80. Ridge reads ${candidates.filter(e => e[0] === 'ridge' && e[1] <= 0.1).map(e => e[2]).join(', ')}; lasso ${candidates.filter(e => e[0] === 'lasso' && e[1] <= 0.1).map(e => e[2]).join(', ')}; elastic net ${candidates.filter(e => e[0] === 'elastic_net' && e[1] <= 0.1).map(e => e[2]).join(', ')}.`}>
      <line className="rg-axis" x1="52" x2="290" y1="132" y2="132" />
      <line className="rg-axis" x1="52" x2="52" y1="16" y2="132" />
      {[17.3, 17.5, 17.7].map(value => <text key={value} x="46" y={liftZoom(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>)}
      {[0.001, 0.01, 0.1].map(value => <text key={value} x={zoomPlace(value)} y="150" textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>)}
      <text x="290" y="168" textAnchor="end" className="is-small">λ</text>
      <line className="rg-grid" style={{ stroke: '#5b6168' }} strokeDasharray="4 3" x1="52" x2="290" y1={liftZoom(olsMeanMse)} y2={liftZoom(olsMeanMse)} />
      <text x="288" y={liftZoom(olsMeanMse) + 13} textAnchor="end" className="is-small">OLS {olsMeanMse.toFixed(3)}</text>
      {Object.keys(familyLabels).map(key => <polyline key={key} className="rg-curve" style={{ stroke: familyStroke[key] }} strokeDasharray={familyDash[key]}
        points={candidates.filter(entry => entry[0] === key && entry[1] <= 0.1).map(entry => `${zoomPlace(entry[1])},${liftZoom(entry[2])}`).join(' ')} />)}
      {candidates.filter(entry => entry[1] <= 0.1).map(entry => <circle key={`${entry[0]}-${entry[1]}`} cx={zoomPlace(entry[1])} cy={liftZoom(entry[2])} r="3.2" style={{ fill: familyStroke[entry[0]] }} />)}
    </svg>
    <figcaption>The second drawing changes the vertical axis to 17.25–17.80, so only the three smallest strengths fit; it is not comparable with the first. The dots are the six fitted strengths; the lines joining them only show their order, and nothing was fitted between them. There is no confidence band. All three families select λ = 0.001, and their separations are small.</figcaption>
    <Table caption="Development results for all eighteen candidates, rounded to six decimals"
      headings={['family', 'λ', 'fold 1', 'fold 2', 'fold 3', 'mean MSE', 'nonzero per fold']}
      rows={candidates.map(entry => [familyLabels[entry[0]], entry[1], fixed(entry[3][0], 6), fixed(entry[3][1], 6), fixed(entry[3][2], 6), fixed(entry[2], 6), entry[4].join(', ')])} />
    <Table caption="The two comparators, on the same folds"
      headings={['fold', 'training mean prediction (dB)', 'mean-baseline MSE', 'unpenalized OLS MSE']}
      rows={baselines.map((entry, index) => [`fold ${index + 1}`, fixed(entry.meanPrediction, 6), fixed(entry.meanMse, 6), fixed(entry.olsMse, 6)])} />
  </figure>;
}

/** Twenty signed coefficients across the six strengths, one fold at a time. */
export function CoefficientPathFigure() {
  const [family, setFamily] = useState('lasso');
  const [fold, setFold] = useState(0);
  const [selected, setSelected] = useState('0.1');
  const strength = Number(selected);
  const row = candidates.find(entry => entry[0] === family && entry[1] === strength);
  const coefficients = coefficientPaths.find(entry => entry.family === family && entry.strength === strength).folds[fold];
  const extent = Math.max(...coefficientPaths.filter(entry => entry.family === family).flatMap(entry => entry.folds[fold].map(Math.abs)));
  const place = value => logPlace(value, 0.001, 100, 64, 236);
  const lift = value => 84 - 66 * value / (extent * 1.05);
  const clip = useClip();
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 320 182" role="img" aria-label={`Twenty signed standardized coefficients for ${familyLabels[family]} on fold ${fold + 1} against λ on a logarithmic axis. At the selected λ = ${strength}, ${row[4][fold]} of the twenty are nonzero; exact zeros are crosses on the zero line.`}>
      <defs><clipPath id={clip}><rect x="58" y="12" width="252" height="146" /></clipPath></defs>
      <line className="rg-axis" x1="58" x2="58" y1="12" y2="158" />
      {[extent, 0, -extent].map(value => <text key={value} x="52" y={lift(value) + 4} textAnchor="end" className="is-small">{round(value, 1)}</text>)}
      {strengths.map(value => <text key={value} x={place(value)} y="174" textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>)}
      <g clipPath={`url(#${clip})`}>
        <line className="rg-axis" x1="58" x2="310" y1={lift(0)} y2={lift(0)} />
        <line style={{ stroke: 'var(--rg-amber)' }} strokeDasharray="3 3" x1={place(strength)} x2={place(strength)} y1="12" y2="158" />
        {featureNames.map((name, index) => <polyline key={name} className="rg-curve" style={{ stroke: '#9fb0c4', strokeWidth: 1.1 }}
          points={coefficientPaths.filter(entry => entry.family === family).map(entry => `${place(entry.strength)},${lift(entry.folds[fold][index])}`).join(' ')} />)}
        {coefficientPaths.filter(entry => entry.family === family).flatMap(entry => entry.folds[fold].map((value, term) => (value === 0
          ? <path key={`${entry.strength}-${term}`} className="rg-zero-mark" d={`M${place(entry.strength) - 3.5},${lift(0) - 3.5}l7,7M${place(entry.strength) - 3.5},${lift(0) + 3.5}l7,-7`} />
          : null)))}
        {coefficients.map((value, term) => <circle key={term} cx={place(strength)} cy={lift(value)} r="2.8" style={{ fill: value === 0 ? 'none' : 'var(--rg-amber)' }} />)}
      </g>
    </svg>
    <div className="rg-controls">
      <Choice label="Family" value={family} options={Object.entries(familyLabels)} onChange={setFamily} />
      <Choice label="Fold" value={String(fold)} options={[['0', 'fold 1'], ['1', 'fold 2'], ['2', 'fold 3']]} onChange={value => setFold(Number(value))} />
      <Choice label="λ" value={selected} options={strengths.map(value => [String(value), String(value)])} onChange={setSelected} />
    </div>
    <p className="rg-readout" aria-live="polite">
      {familyLabels[family]} at λ = {strength}: fold MSEs {row[3].map(value => fixed(value, 3)).join(', ')}, mean {fixed(row[2], 3)};
      nonzero coefficients {row[4].join(', ')} of twenty across the three folds. Fold {fold + 1} keeps {row[4][fold]}.
    </p>
    <figcaption>Each line is one of the twenty terms, in this fold&rsquo;s own standardized coordinates, across the six fitted strengths; the vertical axis is labelled at ±{round(extent, 1)}. Amber dots are the coefficients at the chosen λ, and a rose cross on the zero line is an exact zero, not a small value rounded for display. One fold&rsquo;s scaler and coefficients belong to that fold alone.</figcaption>
    <Table caption={`Every term at ${familyLabels[family]}, λ = ${strength}, fold ${fold + 1}`} headings={['term', 'standardized coefficient']}
      rows={featureNames.map((name, index) => [name.replace(/_/g, ' ').replace('^2', '²'), coefficientText(coefficients[index], 6)])}
      rowClass={index => (coefficients[index] === 0 ? 'is-zero' : undefined)} />
  </figure>;
}

/* ------------------------------------------------------- §7 */

/** Strong and weak directions, and two different filters. */
export function DirectionsFigure() {
  const [first, second] = fixtures.singularValues;
  const cases = [1, 4].flatMap(a => fixtures.singularValues.map(sigma => ({ a, sigma, ...ridgeFilter(sigma, a) })));
  const low = 0.1;
  const high = 100;
  const place = value => logPlace(value, low, high, 52, 230);
  const lift = value => 132 - 112 * value;
  const sweep = (evaluate, from = low, to = high) => Array.from({ length: 121 }, (_, index) => {
    const a = from * (to / from) ** (index / 120);
    return `${place(a).toFixed(2)},${lift(evaluate(a)).toFixed(2)}`;
  }).join(' ');
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 300 196" role="img" aria-label={`Two orthogonal unit directions v₁ and v₂ in coefficient space, drawn at the same length. Beside them, the data sensitivity of each on one shared scale: moving one unit along v₁ changes the fitted observations by ${first}, along v₂ by ${second}.`}>
      <line className="rg-grid" x1="18" x2="130" y1="112" y2="112" />
      <line className="rg-grid" x1="74" x2="74" y1="52" y2="150" />
      <line className="rg-edge" style={{ stroke: 'var(--rg-blue)' }} x1="74" y1="112" x2="120" y2="112" />
      <line className="rg-edge" style={{ stroke: 'var(--rg-rose)' }} x1="74" y1="112" x2="74" y2="66" />
      <circle className="rg-observation" cx="74" cy="112" r="3" />
      <text x="82" y="62">v₂</text>
      <text x="108" y="132">v₁</text>
      <text x="8" y="170" className="is-small">unit directions,</text>
      <text x="8" y="186" className="is-small">equal length</text>
      <rect x="160" y="62" width={(28 * first).toFixed(1)} height="16" style={{ fill: 'var(--rg-blue)' }} />
      <text x="160" y="54" className="is-small">‖Zv₁‖ = {first}</text>
      <rect x="160" y="110" width={(28 * second).toFixed(1)} height="16" style={{ fill: 'var(--rg-rose)' }} />
      <text x="160" y="102" className="is-small">‖Zv₂‖ = {second}</text>
      <text x="160" y="170" className="is-small">data sensitivity,</text>
      <text x="160" y="186" className="is-small">one shared scale</text>
    </svg>
    <p className="rg-caption">Both directions are unit vectors, so their stems have the same length. What differs is how much moving along each changes the fitted observations: the bar lengths are the singular values {first} and {second}.</p>
    <Key items={[[`σ = ${first}`, 'var(--rg-blue)'], [`σ = ${second}`, 'var(--rg-rose)', 'dotted']]} />
    <svg className="rg-svg" viewBox="0 0 300 172" role="img" aria-label={`Fitted-data multipliers σ²/(σ² + nλ) against nλ on a logarithmic axis. At nλ = 1 they are ${round(ridgeFilter(first, 1).dataMultiplier, 4)} for σ = ${first} and ${round(ridgeFilter(second, 1).dataMultiplier, 4)} for σ = ${second}; at nλ = 4 they are ${round(ridgeFilter(first, 4).dataMultiplier, 4)} and ${round(ridgeFilter(second, 4).dataMultiplier, 4)}.`}>
      <line className="rg-axis" x1="52" x2="290" y1="132" y2="132" />
      <line className="rg-axis" x1="52" x2="52" y1="16" y2="132" />
      {[0, 0.5, 1].map(value => <text key={value} x="46" y={lift(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>)}
      {[0.1, 1, 10, 100].map(value => <text key={value} x={place(value)} y="150" textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>)}
      <text x="290" y="168" textAnchor="end" className="is-small">nλ</text>
      <polyline className="rg-curve" style={{ stroke: 'var(--rg-blue)' }} points={sweep(a => ridgeFilter(first, a).dataMultiplier)} />
      <polyline className="rg-curve is-penalty" points={sweep(a => ridgeFilter(second, a).dataMultiplier)} />
      {cases.map(entry => <circle key={`${entry.a}-${entry.sigma}`} className="rg-mark" cx={place(entry.a)} cy={lift(entry.dataMultiplier)} r="3.5" />)}
    </svg>
    <figcaption>The fitted-data multiplier σ²/(σ² + nλ) for the two directions. The weakly identified direction loses most of its unpenalized fit at nλ = 1 or 4, while the strong direction keeps nearly all of it. The amber dots are the four multipliers in the table.</figcaption>
    <Table caption="The four multipliers, from σ²/(σ² + nλ)"
      headings={['nλ', 'σ', 'fitted-data multiplier', 'coefficient multiplier σ/(σ² + nλ)']}
      rows={cases.map(entry => [entry.a, entry.sigma, fixed(entry.dataMultiplier, 6), fixed(entry.coefficientMultiplier, 6)])} />
  </figure>;
}

/** One gradient step and two ridge filters against the Gram eigenvalue. */
export function EarlyStoppingFigure() {
  const early = [1, 4].map(eigenvalue => earlyStoppingFilter(eigenvalue, 0.1, 1));
  const place = value => logPlace(value, 0.1, 10, 52, 230);
  const lift = value => 132 - 112 * value;
  const sweep = evaluate => Array.from({ length: 121 }, (_, index) => {
    const a = 0.1 * 100 ** (index / 120);
    return `${place(a).toFixed(2)},${lift(evaluate(a)).toFixed(2)}`;
  }).join(' ');
  return <figure className="rg-figure">
    <Key items={[['one gradient step, η = 0.1', 'var(--rg-amber)'], ['ridge, λ = 9', 'var(--rg-blue)', 'dashed'], ['ridge, λ = 6', 'var(--rg-violet)', 'dotted']]} />
    <svg className="rg-svg" viewBox="0 0 300 172" role="img" aria-label="Fit factors against the Gram eigenvalue a on a logarithmic axis from 0.1 to 10. One gradient step with η = 0.1 gives the straight factor 0.1a. Ridge with λ = 9 gives a/(a + 9), which meets it only at a = 1, factor 0.1. Ridge with λ = 6 gives a/(a + 6), which meets it only at a = 4, factor 0.4.">
      <line className="rg-axis" x1="52" x2="290" y1="132" y2="132" />
      <line className="rg-axis" x1="52" x2="52" y1="16" y2="132" />
      {[0, 0.5, 1].map(value => <text key={value} x="46" y={lift(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>)}
      {[0.1, 1, 10].map(value => <text key={value} x={place(value)} y="150" textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>)}
      <text x="290" y="168" textAnchor="end" className="is-small">eigenvalue a</text>
      <polyline className="rg-curve is-total" points={sweep(a => 1 - (1 - 0.1 * a))} />
      <polyline className="rg-curve is-data" points={sweep(a => a / (a + 9))} />
      <polyline className="rg-curve" style={{ stroke: 'var(--rg-violet)', strokeDasharray: '2 4', strokeWidth: 2.2 }} points={sweep(a => a / (a + 6))} />
      {early.map(entry => <circle key={entry.eigenvalue} className="rg-mark is-hollow" cx={place(entry.eigenvalue)} cy={lift(entry.factor)} r="6" />)}
    </svg>
    <figcaption>A gradient step from zero scales each direction&rsquo;s fit by 1 − (1 − ηa)ᵗ, here 0.1a; ridge scales it by a/(a + λ). The rings mark the only places where one ridge curve agrees with the gradient step: λ = 9 at a = 1 and λ = 6 at a = 4. No single λ follows the straight line everywhere.</figcaption>
    <Table caption="One step with η = 0.1, and the ridge strength that would match each factor separately"
      headings={['Gram eigenvalue a', 'fit factor 1 − (1 − ηa)ᵗ', 'matching ridge λ = a(1 − f)/f']}
      rows={early.map(entry => [entry.eigenvalue, fixed(entry.factor, 6), fixed(entry.matchingStrength, 6)])} />
  </figure>;
}

/* ------------------------------------------------------- §8 */

/** The same-prediction curve and the actual optimum. */
export function FactorFigure() {
  const strength = 0.25;
  const optimum = factorOptimum(strength);
  const span = 2.6;
  const box = { x: 38, y: 10, size: 184 };
  const place = value => box.x + box.size / 2 + (box.size / 2) * value / span;
  const lift = value => box.y + box.size / 2 - (box.size / 2) * value / span;
  const clip = useClip();
  const branch = sign => Array.from({ length: 81 }, (_, index) => {
    const a = sign * (0.36 + 2.3 * index / 80);
    return `${place(a).toFixed(2)},${lift(1 / a).toFixed(2)}`;
  }).join(' ');
  const pSpan = [-0.6, 2];
  const pPlace = value => 46 + 238 * (value - pSpan[0]) / (pSpan[1] - pSpan[0]);
  const pLift = value => 128 - 100 * value / 1.4;
  const scalarCost = p => 0.5 * (p - 1) ** 2 + 2 * strength * Math.abs(p);
  const pClip = useClip();
  return <figure className="rg-figure">
    <svg className="rg-svg" viewBox="0 0 260 236" role="img" aria-label={`The factor plane at λ = ${strength}, one equal scale. The dashed curve is ab = 1, where every pair makes the same prediction. The point (1, 1) costs ${round(optimum.balancedZeroLoss.total, 6)} in total; (2, 0.5) has penalty ${round(strength * 4.25, 6)}. The full optimum has product ${round(optimum.product, 6)}, both factors of magnitude ${round(optimum.magnitude, 6)}, total ${round(optimum.total, 6)}, together with the equal negative pair.`}>
      <defs><clipPath id={clip}><rect x={box.x} y={box.y} width={box.size} height={box.size} /></clipPath></defs>
      <rect x={box.x} y={box.y} width={box.size} height={box.size} fill="none" stroke="var(--rg-grid)" />
      {[-2, 0, 2].map(value => <g key={value}>
        <text x={place(value)} y={box.y + box.size + 16} textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>
        <text x={box.x - 6} y={lift(value) + 4} textAnchor="end" className="is-small">{String(value).replace('-', '−')}</text>
      </g>)}
      <text x={box.x + box.size} y={232} textAnchor="end" className="is-small">a</text>
      <text x={box.x + box.size + 6} y={box.y + 12} className="is-small">b</text>
      <g clipPath={`url(#${clip})`}>
        <line className="rg-axis" x1={place(-span)} x2={place(span)} y1={lift(0)} y2={lift(0)} />
        <line className="rg-axis" x1={place(0)} x2={place(0)} y1={lift(-span)} y2={lift(span)} />
        <polyline className="rg-curve is-data" points={branch(1)} />
        <polyline className="rg-curve is-data" points={branch(-1)} />
        <circle className="rg-observation" cx={place(1)} cy={lift(1)} r="4" />
        <circle className="rg-observation" cx={place(2)} cy={lift(0.5)} r="4" />
        <circle className="rg-mark" cx={place(optimum.magnitude)} cy={lift(optimum.magnitude)} r="5" />
        <circle className="rg-mark" cx={place(-optimum.magnitude)} cy={lift(-optimum.magnitude)} r="5" />
        <line style={{ stroke: '#8d9399' }} strokeDasharray="2 3" x1={place(2)} y1={lift(0.5) + 5} x2={place(1.6)} y2={lift(-0.75)} />
        <line style={{ stroke: '#8d9399' }} strokeDasharray="2 3" x1={place(optimum.magnitude) - 5} y1={lift(optimum.magnitude) - 3} x2={place(-0.6)} y2={lift(1.35)} />
      </g>
      <text x={place(1) + 8} y={lift(1) - 8}>(1, 1)</text>
      <text x={place(1.55)} y={lift(-0.75) + 14} textAnchor="middle">(2, 0.5)</text>
      <text x={place(-0.6)} y={lift(1.35) - 6} textAnchor="end" className="is-strong">optimum</text>
      <text x={place(0.25)} y={lift(-1.9)} className="is-small" style={{ fill: 'var(--rg-blue)' }}>ab = 1</text>
    </svg>
    <figcaption>Both pale points lie on the dashed curve ab = 1 and make the same prediction, yet (1, 1) costs {round(2 * strength, 6)} in penalty and (2, 0.5) costs {round(strength * 4.25, 6)}. Balancing the factors minimises the penalty among zero-data-loss pairs. The full problem prefers some data loss: its optimum is the amber pair ±({round(optimum.magnitude, 4)}, {round(optimum.magnitude, 4)}), off the curve.</figcaption>
    <svg className="rg-svg" viewBox="0 0 300 166" role="img" aria-label={`The reduced objective ½(p − 1)² + 2λ|p| at λ = ${strength}. Its minimum is at p = ${round(optimum.product, 6)} with value ${round(optimum.total, 6)}. The absolute value gives a corner at p = 0.`}>
      <defs><clipPath id={pClip}><rect x="46" y="12" width="238" height="116" /></clipPath></defs>
      <line className="rg-axis" x1="46" x2="284" y1={pLift(0)} y2={pLift(0)} />
      <line className="rg-axis" x1="46" x2="46" y1="12" y2={pLift(0)} />
      {[0, 0.5, 1].map(value => <text key={value} x="40" y={pLift(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>)}
      {[-0.5, 0, 0.5, 1, 1.5, 2].map(value => <text key={value} x={pPlace(value)} y={pLift(0) + 17} textAnchor="middle" className="is-small">{String(value).replace('-', '−')}</text>)}
      <text x="284" y="162" textAnchor="end" className="is-small">p = ab</text>
      <g clipPath={`url(#${pClip})`}>
        <polyline className="rg-curve is-total" points={curve(pPlace, pLift, pSpan, scalarCost)} />
        <circle className="rg-mark" cx={pPlace(optimum.product)} cy={pLift(optimum.total)} r="4.5" />
      </g>
      <text x={pPlace(optimum.product)} y={pLift(optimum.total) + 22} textAnchor="middle">p* = {round(optimum.product, 6)}</text>
    </svg>
    <figcaption>Because a² + b² ≥ 2|ab|, with equality at equal magnitudes, the whole problem reduces to this one-dimensional soft-threshold in the product p.</figcaption>
    <Table caption="Three strengths under the same reduction, with p* = max(1 − 2λ, 0)"
      headings={['λ', 'optimal product p*', 'balanced factor magnitude', 'data cost', 'penalty', 'total']}
      rows={[0, 0.25, 0.5].map(value => {
        const entry = factorOptimum(value);
        return [value, fixed(entry.product, 6), fixed(entry.magnitude, 6), fixed(entry.data, 6), fixed(entry.penalty, 6), fixed(entry.total, 6)];
      })} />
    <p>At λ = 0 there is no penalty and every ab = 1 pair minimises, so the listed pair is one representative. At λ ≥ 0.5 both factors are zero.</p>
  </figure>;
}

/** Penalize magnitude or neighbouring change? */
export function SmoothnessFigure() {
  const base = smoothnessComparison(fixtures.denoising, 1);
  const place = index => 76 + 92 * index;
  const lift = value => 104 - 34 * value;
  const series = [
    { name: 'observed y', values: base.signal, colour: '#e9ecef', shape: 'dot' },
    { name: 'identity penalty', values: base.identity, colour: 'var(--rg-blue)', shape: 'square' },
    { name: 'difference penalty', values: base.difference, colour: 'var(--rg-amber)', shape: 'dot' },
  ];
  return <figure className="rg-figure">
    <Key items={series.map(entry => [entry.name, entry.colour])} />
    <svg className="rg-svg" viewBox="0 0 320 146" role="img" aria-label={`Three positions. The observed signal is (0, 2, 0). The identity-penalty solution is (0, 1, 0). The difference-penalty solution is (0.5, 1, 0.5). Neighbouring differences are ${base.signalEdges.join(' and ')} for the observation, ${base.identityEdges.join(' and ')} under the identity penalty and ${base.differenceEdges.join(' and ')} under the difference penalty.`}>
      {[0, 1, 2].map(value => <g key={`v${value}`}>
        <line className="rg-grid" x1="44" x2="310" y1={lift(value)} y2={lift(value)} />
        <text x="36" y={lift(value) + 4} textAnchor="end">{String(value).replace('-', '−')}</text>
      </g>)}
      <line className="rg-axis" x1="44" x2="310" y1={lift(0)} y2={lift(0)} />
      {[0, 1, 2].map(index => <text key={index} x={place(index)} y={lift(0) + 20} textAnchor="middle" className="is-small">position {index + 1}</text>)}
      {series.map((entry, order) => <g key={entry.name}>
        {entry.values.map((value, index) => {
          const x = place(index) + (order - 1) * 10;
          return <g key={index}>
            <line style={{ stroke: entry.colour }} strokeWidth="2" x1={x} x2={x} y1={lift(0)} y2={lift(value)} />
            {entry.shape === 'square'
              ? <rect fill="none" style={{ stroke: entry.colour }} strokeWidth="2" x={x - 4} y={lift(value) - 4} width="8" height="8" />
              : <circle style={{ fill: entry.colour }} cx={x} cy={lift(value)} r="4" />}
          </g>;
        })}
      </g>)}
    </svg>
    <figcaption>Three positions, λ = 1, under the unaveraged objective ½‖y − w‖² + (λ/2)‖Lw‖². Both preferences lower the middle spike; only the difference penalty spreads it into its neighbours. The three stems at each position are offset only so all three stay visible.</figcaption>
    <p className="rg-caption">The system solved is (I + LᵀL)w = y with L = [−1, 1, 0; 0, −1, 1].</p>
    <Table caption="I + LᵀL at λ = 1, with the observed right-hand side" headings={['row', 'w₁', 'w₂', 'w₃', '= y']}
      rows={base.system.map((row, index) => [index + 1, ...row.map(value => round(value, 6)), round(base.signal[index], 6)])} />
    <Table caption="Values and neighbouring differences under each preference" headings={['quantity', 'values', 'edges']}
      rows={[
        ['observed y', base.signal.map(value => round(value, 6)).join(', '), base.signalEdges.map(value => signed(value, 6)).join(', ')],
        ['identity penalty', base.identity.map(value => round(value, 6)).join(', '), base.identityEdges.map(value => signed(value, 6)).join(', ')],
        ['difference penalty', base.difference.map(value => round(value, 6)).join(', '), base.differenceEdges.map(value => signed(value, 6)).join(', ')],
      ]} />
  </figure>;
}

/* ------------------------------------------------------- §9 */

/** AIC and BIC as stacked charges. */
export function ComplexityFigure() {
  const records = fixtures.criteriaRecords.map(record => ({ ...record, ...criteria(record.logLikelihood, record.parameters, 100) }));
  const scale = 0.34;
  const bar = (record, kind, x) => {
    const penalty = kind === 'aic' ? record.aicPenalty : record.bicPenalty;
    const fitHeight = record.fit * scale;
    const penaltyHeight = penalty * scale;
    return <g key={`${record.model}-${kind}`}>
      <rect x={x} y={140 - fitHeight} width="46" height={fitHeight} fill="#5d636a" />
      <rect x={x} y={140 - fitHeight - penaltyHeight} width="46" height={penaltyHeight} style={{ fill: 'var(--rg-violet)' }} />
      <text x={x + 23} y={156} textAnchor="middle" className="is-small">{record.model}</text>
      <text x={x + 23} y={140 - fitHeight - penaltyHeight - 6} textAnchor="middle" className="is-small">{round(kind === 'aic' ? record.aic : record.bic, 2)}</text>
    </g>;
  };
  return <figure className="rg-figure">
    <Key items={[['−2ℓ, the fit term', '#5d636a'], ['complexity charge', 'var(--rg-violet)']]} />
    <div className="rg-geometry-grid">
      {['aic', 'bic'].map(kind => <div key={kind}>
        <p className="rg-caption">{kind.toUpperCase()} = −2ℓ + {kind === 'aic' ? '2k' : 'k log n'}; lower is preferred.</p>
        <svg className="rg-svg" viewBox="0 0 240 164" role="img" aria-label={`${kind.toUpperCase()} components. ${records.map(record => `${record.model}: −2ℓ ${record.fit}, complexity charge ${round(kind === 'aic' ? record.aicPenalty : record.bicPenalty, 4)}, total ${round(kind === 'aic' ? record.aic : record.bic, 4)}`).join('. ')}.`}>
          <line className="rg-axis" x1="46" x2="230" y1="140" y2="140" />
          <line className="rg-axis" x1="46" x2="46" y1="22" y2="140" />
          {[0, 100, 200, 300].map(value => <text key={value} x="40" y={140 - value * scale + 4} textAnchor="end" className="is-small">{String(value).replace('-', '−')}</text>)}
          {bar(records[0], kind, 80)}
          {bar(records[1], kind, 160)}
        </svg>
      </div>)}
    </div>
    <figcaption>Two constructed fitted models on n = 100, natural logarithms. The larger model improves −2ℓ by eight. AIC charges 4 for its two extra parameters, so the improvement pays for them; BIC charges about {round(records[1].bicPenalty - records[0].bicPenalty, 4)}, which the same eight units do not cover.</figcaption>
    <Table caption="The two constructed models, from the same maximized log-likelihoods"
      headings={['model', 'maximized log likelihood', 'k', '−2ℓ', 'AIC', 'BIC']}
      rows={records.map(record => [record.model, round(record.logLikelihood, 0), record.parameters, round(record.fit, 0), fixed(record.aic, 4), fixed(record.bic, 4)])} />
  </figure>;
}

/** The sixteen-bit code drawn as bit cells. */
export function BitCodeFigure() {
  const codes = fixtures.messages.slice(0, 2).map(message => encodeSixteenBits(message));
  const cell = 18;
  const left = 8;
  const block = 112;
  return <figure className="rg-figure">
    <Key items={[['mode flag', 'var(--rg-amber)'], ['payload', 'var(--rg-blue)']]} />
    <svg className="rg-svg is-wide" viewBox={`0 0 340 ${2 * block + 4}`} role="img" aria-label={codes.map(code => `Message ${code.message} is sent as flag ${code.mode} followed by ${code.payload.length} payload bits ${code.payload}, ${code.totalBits} bits in total.`).join(' ')}>
      {codes.map((code, index) => {
        const y = index * block;
        const bits = [code.mode, ...code.payload];
        return <g key={code.message}>
          <text x={left} y={y + 14} className="is-small is-muted">message, 16 bits</text>
          {[...code.message].map((bit, position) => <g key={position}>
            <rect className="rg-cell" x={left + position * cell + (code.repeats ? Math.floor(position / 4) * 4 : 0)} y={y + 22} width={cell - 2} height={22} />
            <text x={left + position * cell + (code.repeats ? Math.floor(position / 4) * 4 : 0) + 8} y={y + 38} textAnchor="middle" className="is-small">{bit}</text>
          </g>)}
          <text x={left} y={y + 64} className="is-small">{code.repeats ? 'sent: flag 1 + one 4-bit pattern' : 'sent: flag 0 + all 16 bits'} = {code.totalBits} bits</text>
          {bits.map((bit, position) => <g key={position}>
            <rect x={left + position * cell} y={y + 72} width={cell - 2} height={22} style={{ fill: position === 0 ? 'var(--rg-amber)' : 'var(--rg-blue)' }} />
            <text x={left + position * cell + 8} y={y + 88} textAnchor="middle" className="is-small" style={{ fill: '#0b0b0b', stroke: 'none' }}>{bit}</text>
          </g>)}
        </g>;
      })}
    </svg>
    <figcaption>The first message is four copies of 0101, drawn in groups of four, so the code sends the flag 1 and the pattern: five bits, and decoding repeats the pattern back to {codes[0].decoded}. The second message has no four-bit pattern that repeats four times, so the code sends the flag 0 and all sixteen bits. Both parties know the message length and the repeat rule; the pattern was chosen from the data, so its four bits are paid for.</figcaption>
  </figure>;
}

/** Normalized maximum likelihood on the four Bernoulli strings of length two. */
export function NmlFigure() {
  const strings = ['00', '01', '10', '11'];
  const best = strings.map(text => {
    const ones = [...text].filter(bit => bit === '1').length;
    const theta = ones / 2;
    return theta ** ones * (1 - theta) ** (2 - ones);
  });
  const normalizer = best.reduce((sum, value) => sum + value, 0);
  const nml = best.map(value => value / normalizer);
  const lift = value => 132 - 108 * value;
  const x = index => 64 + index * 60;
  return <figure className="rg-figure">
    <Key items={[['best-fit probability P(D | θ̂)', 'var(--rg-blue)'], ['NML probability', 'var(--rg-violet)']]} />
    <svg className="rg-svg" viewBox="0 0 300 174" role="img" aria-label={`For each of the four strings 00, 01, 10 and 11, the best-fitting Bernoulli probability is ${best.join(', ')}. These sum to ${normalizer}. Dividing by that sum gives the NML probabilities ${nml.map(value => round(value, 4)).join(', ')}.`}>
      <line className="rg-axis" x1="40" x2="296" y1="132" y2="132" />
      <line className="rg-axis" x1="40" x2="40" y1="20" y2="132" />
      {[0, 0.5, 1].map(value => <text key={value} x="34" y={lift(value) + 4} textAnchor="end" className="is-small">{String(value).replace('-', '−')}</text>)}
      {strings.map((text, index) => <g key={text}>
        <rect x={x(index) - 22} y={lift(best[index])} width="20" height={132 - lift(best[index])} style={{ fill: 'var(--rg-blue)' }} />
        <rect x={x(index) + 2} y={lift(nml[index])} width="20" height={132 - lift(nml[index])} style={{ fill: 'var(--rg-violet)' }} />
        <text x={x(index) - 12} y={lift(best[index]) - 5} textAnchor="middle" className="is-small">{round(best[index], 2)}</text>
        <text x={x(index) + 12} y={lift(nml[index]) - 5 - (Math.abs(best[index] - nml[index]) < 0.12 ? 14 : 0)} textAnchor="middle" className="is-small">{round(nml[index], 2)}</text>
        <text x={x(index)} y={150} textAnchor="middle">{text}</text>
      </g>)}
      <text x="296" y="166" textAnchor="end" className="is-small">string D</text>
    </svg>
    <figcaption>Each string gets the probability of its own best-fitting θ: 1 for 00 and 11 (θ̂ = 0 or 1), 0.25 for 01 and 10 (θ̂ = 0.5). Those values sum to {round(normalizer, 4)}, not 1, because each string chose its own θ. Dividing by that sum turns them into a real distribution, 0.4, 0.1, 0.1 and 0.4, with code lengths −log₂ 0.4 ≈ 1.32 bits and −log₂ 0.1 ≈ 3.32 bits. The extra log₂ {round(normalizer, 4)} ≈ {round(Math.log2(normalizer), 4)} bits on every string is the price of letting the model fit each string.</figcaption>
  </figure>;
}
