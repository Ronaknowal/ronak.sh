import { useState } from 'react';
import { diagonal, dot, formatNumber, originalRows, perpendicular, recordColors, recordNames } from "../../data/pca-geometry.js";
import { biplotFactors, coefficientCorrelation, labelledRectangle } from "../../data/pca-interpretation.js";
import { featureColors, wineState } from "../../data/pca-wine-state.js";
import { Arrow, Controls, Drawing, Figure, Matrix, NumberField, Point, cleanNumber, placeLabels, useNumericDrafts } from './PcaReadingFlowPrimitives.jsx';

const recordFactor = <>U S<sup>γ</sup></>;
const featureFactor = <>V S<sup>1−γ</sup></>;

export function CoefficientsAndScores() {
  const centeredA = [-2, -1];
  const products = centeredA.map((value, column) => value * diagonal[column]);
  const coefficients = wineState.wineFullFit.components[0];
  return <Figure job="D30" title="Feature coefficients make an observation score"
    description="The two feature coefficients multiply A's two centered measurements before the products join in an adder. Wine coefficients keep the same thirteen feature identities."
    caption="A coefficient belongs to a feature and an axis. A score belongs to an observation and that axis. The arrows identify those different addresses; coefficients are not an observation ranking.">
    <Drawing width={370} height={320} title="Coefficient column and one record product"
      description="A two-cell direction column feeds two separate multipliers with A's centered x and y. Their products join to form A's PC1 score.">
      {centeredA.map((value, column) => <g key={column}>
        <text x={15} y={30 + column * 115} fill={column ? '#AB83D8' : '#4EA3D8'}>{column ? 'y' : 'x'} coefficient</text>
        <rect x={15} y={43 + column * 115} width={110} height={32} fill="none" stroke={column ? '#AB83D8' : '#4EA3D8'} />
        <text x={70} y={65 + column * 115} textAnchor="middle">{formatNumber(diagonal[column])}</text>
        <Arrow x1={132} y1={58 + column * 115} x2={178} y2={58 + column * 115} />
        <text x={187} y={63 + column * 115}>× {formatNumber(value)} = {formatNumber(products[column])}</text>
        {column === 0 ? <>
          <path d="M245,78 H346 V220 H245" stroke={recordColors[0]} fill="none" strokeWidth={1.7} />
          <Arrow x1={245} y1={220} x2={245} y2={233} color={recordColors[0]} />
        </> : <Arrow x1={245} y1={193} x2={245} y2={233} color={recordColors[0]} />}
      </g>)}
      <circle cx={245} cy={254} r={19} fill="none" stroke="#ddd" />
      <text x={245} y={260} textAnchor="middle">+</text>
      <text x={15} y={302} fill={recordColors[0]}>A's score = {formatNumber(dot(centeredA, diagonal))}</text>
    </Drawing>
    <Drawing width={360} height={680} title="Thirteen signed Wine feature coefficients on one scale"
      description="Every named feature keeps its own hue and saved PC1 coefficient. Bars extend left for negative values and right for positive values from one shared zero; the scale is minus one to one.">
      <text x={15} y={24}>Saved standardized PC1 coefficients</text>
      {coefficients.map((value, index) => {
        const base = 56 + index * 46;
        return <g key={wineState.wineFeatures[index]}>
          <text x={15} y={base} fill={featureColors[index]}>{wineState.wineFeatures[index]} {formatNumber(value, 4)}</text>
          {[-1, -.5, 0, .5, 1].map(tick => <line key={tick} x1={180 + tick * 150} x2={180 + tick * 150}
            y1={base + 7} y2={base + 21} stroke={tick === 0 ? '#888' : '#444'} />)}
          <line x1={180} y1={base + 14} x2={180 + value * 150} y2={base + 14}
            stroke={featureColors[index]} strokeWidth={9} />
        </g>;
      })}
      {[-1, -.5, 0, .5, 1].map(tick => <text key={tick} x={180 + tick * 150} y={666}
        textAnchor={tick === -1 ? 'start' : tick === 1 ? 'end' : 'middle'}>{formatNumber(tick)}</text>)}
    </Drawing>
    <Matrix values={coefficients.map(value => [value])}
      rowLabels={wineState.wineFeatures} rowColors={featureColors} columnLabels={['Saved standardized PC1 coefficient']}
      label="Thirteen features supply one saved Wine direction; feature identity is retained" exactNumbers />
  </Figure>;
}

export function CoefficientVersusCorrelation() {
  const state = coefficientCorrelation();
  const x = value => 190 + value * 145;
  return <Figure job="D31" title="A coefficient and a fitted correlation have different scales"
    description="Covariance times the direction supplies the numerator. Feature and score standard deviations supply the denominator. Both final quantities use the same minus-one to one scale."
    caption={`Constructed four-record fit: coefficient ${formatNumber(state.coefficient)}; covariance product ${formatNumber(state.numerator)}; feature SD ${formatNumber(state.featureDeviation)}; score SD ${formatNumber(state.scoreDeviation)}; correlation ${formatNumber(state.correlation)}. A constant feature has zero SD, so its correlation has no value, rather than being zero.`}>
    <Drawing width={370} height={410} title="Covariance numerator and standard deviation denominator"
      description="Two covariance entries multiply the two coefficients. The summed numerator is divided by the product of two standard deviations; comparable bars follow on one fixed scale.">
      <text x={15} y={30}>Covariance row × direction</text>
      <text x={15} y={65}>10/3 × 1/√2 + 8/3 × 1/√2</text>
      <Arrow x1={188} y1={78} x2={188} y2={105} />
      <text x={188} y={132} textAnchor="middle">Numerator {formatNumber(state.numerator)}</text>
      <line x1={60} y1={145} x2={318} y2={145} stroke="#eee" />
      <text x={188} y={172} textAnchor="middle">Denominator √(10/3) × √6</text>
      <Arrow x1={188} y1={186} x2={188} y2={212} />
      <text x={188} y={239} textAnchor="middle">Correlation √0.9</text>
      {[['Coefficient', state.coefficient, '#4EA3D8'], ['Correlation', state.correlation, '#AB83D8']].map(([name, value, color], index) => <g key={name}>
        <text x={15} y={275 + 67 * index}>{name}: {formatNumber(value)}</text>
        <line x1={x(-1)} y1={295 + 67 * index} x2={x(1)} y2={295 + 67 * index} stroke="#777" />
        <line x1={x(0)} y1={295 + 67 * index} x2={x(value)} y2={295 + 67 * index} stroke={color} strokeWidth={9} />
        {[-1, 0, 1].map(tick => <text key={tick} x={x(tick)} y={318 + 67 * index} textAnchor="middle">{formatNumber(tick)}</text>)}
      </g>)}
    </Drawing>
  </Figure>;
}

function BiplotPlane({ records, features }) {
  const range = 3.5;
  const scale = 37;
  const x = value => 165 + scale * value;
  const y = value => 174 - scale * value;
  const frame = { x0: x(-range), y0: y(range), x1: x(range), y1: y(-range) };
  const segments = [
    [frame.x0, frame.y0, frame.x1, frame.y0], [frame.x1, frame.y0, frame.x1, frame.y1],
    [frame.x0, frame.y1, frame.x1, frame.y1], [frame.x0, frame.y0, frame.x0, frame.y1],
    ...features.map(row => [x(0), y(0), x(row[0]), y(row[1])])
  ];
  const points = [...records.map(row => [x(row[0]), y(row[1]), 8]), [x(0), y(0), 4]];
  const items = [
    ...records.map((row, index) => ({ x: x(row[0]), y: y(row[1]), text: recordNames[index] })),
    ...features.map((row, index) => ({ x: x(row[0]), y: y(row[1]), text: index ? 'Feature y' : 'Feature x' }))
  ];
  const placed = placeLabels(items, { segments, points },
    { x0: frame.x0 + 2, y0: frame.y0 + 2, x1: frame.x1 - 2, y1: frame.y1 - 2 });
  return <Drawing width={350} height={355} title="Two labelled biplot factors"
    description="Record marks use their row-factor coordinates; feature arrows use their column-factor coordinates. Both factors have explicitly labelled factor units, with the same displayed scale.">
    <rect x={frame.x0} y={frame.y0} width={2 * range * scale} height={2 * range * scale} stroke="#555" fill="none" />
    {[-3, 0, 3].map(tick => <g key={tick}>
      <line x1={x(tick)} x2={x(tick)} y1={frame.y1} y2={frame.y1 + 6} stroke="#777" />
      <line x1={frame.x0 - 6} x2={frame.x0} y1={y(tick)} y2={y(tick)} stroke="#777" />
      <text x={x(tick)} y={324} textAnchor="middle">{formatNumber(tick)}</text>
      <text x={30} y={y(tick) + 5} textAnchor="end">{formatNumber(tick)}</text>
    </g>)}
    {features.map((row, index) => <Arrow key={index} x1={x(0)} y1={y(0)} x2={x(row[0])} y2={y(row[1])} color={index ? '#AB83D8' : '#4EA3D8'} />)}
    {records.map((row, index) => <Point key={index} x={x(row[0])} y={y(row[1])}
      label="" shape={index} color={recordColors[index]} />)}
    {items.map((item, index) => {
      const color = index < records.length ? recordColors[index] : index === records.length ? '#4EA3D8' : '#AB83D8';
      return <text key={item.text} x={placed[index].x} y={placed[index].y} textAnchor={placed[index].anchor} fill={color}>{item.text}</text>;
    })}
    <text x={165} y={26} textAnchor="middle">Record factor / feature factor units</text>
    <text x={165} y={350} textAnchor="middle">First factor coordinate</text>
  </Drawing>;
}

export function BiplotScaling() {
  const [gamma, setGamma] = useState(1);
  const [reverse, setReverse] = useState(false);
  const state = biplotFactors(gamma, reverse);
  function reset() {
    setGamma(1);
    setReverse(false);
  }
  return <Figure job="D32" title="Move singular-value scale between paired factors"
    description="Row coordinates are U times S to gamma; feature arrows are V times S to one minus gamma. Reversing the first column reverses both factors, leaving every reconstructed entry unchanged."
    caption={<>γ = {gamma}. Record units: {recordFactor}; feature units: {featureFactor}. First-column sign {reverse ? 'reversed in both factors' : 'original in both factors'}. Full reconstruction squared residual {cleanNumber(state.loss)}. These feature arrows are not correlations.</>}>
    <BiplotPlane records={state.records} features={state.features} />
    <Controls onReset={reset}>
      <label className="pca-number-field">Singular-value scaling γ
        <select aria-label="Biplot scaling gamma" value={gamma} onChange={event => setGamma(Number(event.target.value))}>
          {[0, .5, 1].map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label className="pca-checkbox"><input type="checkbox" checked={reverse} onChange={event => setReverse(event.target.checked)} />{' '}Reverse first column in both factors</label>
    </Controls>
    <div className="pca-comparison">
      <Matrix values={state.records} rowLabels={recordNames} columnLabels={['Column 1', 'Column 2']} label={<>Record factor: {recordFactor}, 4 × 2</>} />
      <Matrix values={state.features} rowLabels={['x feature', 'y feature']} rowColors={['#4EA3D8', '#AB83D8']}
        columnLabels={['Column 1', 'Column 2']} label={<>Feature factor: {featureFactor}, 2 × 2</>} />
    </div>
    <Drawing width={350} height={135} title="Paired factor dimensions and multiplication"
      description="A four-by-two row factor multiplies a two-by-two transposed feature factor to restore the four-by-two centered table.">
      <rect x={15} y={15} width={75} height={80} fill="none" stroke="#4EA3D8" />
      <text x={53} y={60} textAnchor="middle">4 × 2</text>
      <text x={104} y={60}>×</text>
      <rect x={129} y={15} width={75} height={40} fill="none" stroke="#AB83D8" />
      <text x={167} y={42} textAnchor="middle">2 × 2</text>
      <text x={167} y={84} textAnchor="middle">Transpose</text>
      <Arrow x1={217} y1={47} x2={251} y2={47} />
      <rect x={265} y={15} width={75} height={80} fill="none" stroke="#ddd" />
      <text x={302} y={60} textAnchor="middle">4 × 2</text>
      <text x={15} y={122}>Paired column products rebuild each cell</text>
    </Drawing>
    <Matrix values={state.reconstructed} rowLabels={recordNames} columnLabels={['Centered x', 'Centered y']} label="Current factor product; compare with the original centered table" />
  </Figure>;
}

export function VarianceVersusLabels() {
  const input = useNumericDrafts([10], [[1, 20]]);
  const [axis, setAxis] = useState('PC1');
  const spread = input.values[0];
  const state = labelledRectangle(spread, axis);
  const x = value => 175 + 120 * value / spread;
  const y = value => 175 - 120 * value / spread;
  const colors = { positive: '#DD8C78', negative: '#4EA3D8' };
  function reset() {
    input.reset();
    setAxis('PC1');
  }
  const plane = (rows, centerY, top, bottom) => {
    const py = value => centerY - 120 * value / spread;
    const segments = [[55, centerY, 295, centerY], [175, top, 175, bottom]];
    const points = rows.map(row => [x(row[0]), py(row[1]), 8]);
    const placed = placeLabels(rows.map((row, index) => ({ x: x(row[0]), y: py(row[1]), text: recordNames[index] })),
      { segments, points }, { x0: 5, y0: top, x1: 345, y1: bottom });
    return { py, placed };
  };
  const original = plane(state.rows, 175, 50, 300);
  const both = axis === 'both' ? plane(state.coordinates, 160, 34, 286) : null;
  return <Figure job="D33" title="A high-variance score can lose every class distinction"
    description="Four fixed-labelled corners differ by the sign of y. The horizontal ruler drops y and places each opposite-label pair at one shared coordinate. The vertical ruler retains the separating measurement."
    caption={`${axis} retains variance fraction ${formatNumber(state.ratio)}. Labels come from the sign of y and do not affect the PCA calculation. At spread 1 the two variances tie: horizontal and vertical are chosen representatives, not uniquely preferred components. Circle A/square C are negative; triangle B/diamond D are positive. Colour now encodes label group, while letters/shapes keep record identity.`}>
    <Drawing width={350} height={395} title="Original labelled rectangle"
      description="Both axes use the same measurement unit and the same plus/minus spread extent. Actual corner y values remain plus/minus one, so a large horizontal spread makes a genuinely flat rectangle.">
      <line x1={x(-spread)} y1={175} x2={x(spread)} y2={175} stroke="#aaa" />
      <line x1={175} y1={50} x2={175} y2={300} stroke="#aaa" />
      {[-spread, 0, spread].map(value => <text key={value} x={x(value)} y={332} textAnchor="middle">{formatNumber(value)}</text>)}
      {[-spread, spread].map(value => <text key={value} x={160} y={y(value) + 5} textAnchor="end">{formatNumber(value)}</text>)}
      {state.rows.map((row, index) => <Point key={index} x={x(row[0])} y={y(row[1])}
        label="" shape={index} color={colors[state.labels[index]]} />)}
      {state.rows.map((row, index) => <text key={index} x={original.placed[index].x} y={original.placed[index].y}
        textAnchor={original.placed[index].anchor} fill={colors[state.labels[index]]}>{recordNames[index]}</text>)}
      <text x={15} y={383}>Corner y = ±1; equal x/y units</text>
      <text x={175} y={28} textAnchor="middle">Original y carries the label</text>
      <text x={175} y={355} textAnchor="middle">Original x measurement</text>
    </Drawing>
    <Drawing width={350} height={axis === 'both' ? 335 : 210} title="Current retained coordinates and collision pairs"
      description="Single-coordinate tracks mark coincident opposite-label records with paired labelled shapes. The two-coordinate view retains both rows of the rectangle.">
      {axis === 'both' ? <>
        <line x1={55} y1={160} x2={295} y2={160} stroke="#aaa" />
        <line x1={175} y1={34} x2={175} y2={286} stroke="#aaa" />
        {[-spread, 0, spread].map(value => <text key={value} x={x(value)} y={306} textAnchor="middle">{formatNumber(value)}</text>)}
        {[-spread, spread].map(value => <text key={value} x={160} y={both.py(value) + 5} textAnchor="end">{formatNumber(value)}</text>)}
        {state.coordinates.map((row, index) => <Point key={index} x={x(row[0])} y={both.py(row[1])}
          label="" shape={index} color={colors[state.labels[index]]} />)}
        {state.coordinates.map((row, index) => <text key={index} x={both.placed[index].x} y={both.placed[index].y}
          textAnchor={both.placed[index].anchor} fill={colors[state.labels[index]]}>{recordNames[index]}</text>)}
        <text x={175} y={327} textAnchor="middle">Both original coordinates remain</text>
      </> : <>
        <line x1={45} y1={90} x2={305} y2={90} stroke="#aaa" />
        {[-1, 1].map(sign => {
          const indices = state.coordinates.map((row, index) => [row[0], index])
            .filter(([value]) => Math.sign(value) === sign).map(([, index]) => index);
          const value = sign * (axis === 'PC1' ? spread : 1);
          const position = 175 + sign * 120;
          return <g key={sign}>
            <line x1={position} y1={64} x2={position} y2={149} stroke="#888" strokeDasharray="3 4" />
            {indices.map((index, slot) => <Point key={index} x={position} y={72 + slot * 46}
              label={recordNames[index]} shape={index} color={colors[state.labels[index]]}
              dx={sign < 0 ? 12 : -12} dy={5} anchor={sign < 0 ? 'start' : 'end'} />)}
            <text x={position} y={172} textAnchor="middle">{formatNumber(value)}</text>
          </g>;
        })}
        <text x={175} y={28} textAnchor="middle">{axis === 'PC1' ? 'Opposite labels share each x score' : 'Same labels share each y score'}</text>
        <text x={175} y={202} textAnchor="middle">Offset symbols share the dashed score</text>
      </>}
    </Drawing>
    <Controls onReset={reset}>
      <NumberField state={input} index={0} label="Horizontal spread" min={1} max={20} />
      <label className="pca-number-field">Retained axis
        <select aria-label="Label comparison axis" value={axis} onChange={event => setAxis(event.target.value)}>
          <option value="PC1">PC1: horizontal</option>
          <option value="PC2">PC2: vertical</option>
          <option value="both">Both coordinates</option>
        </select>
      </label>
    </Controls>
    <Matrix values={state.rows.map((row, index) => [...row, state.labels[index], ...state.coordinates[index]])}
      rowLabels={recordNames} rowColors={state.labels.map(label => colors[label])}
      columnLabels={['Original x', 'Original y', 'Group', 'Retained coordinate 1', 'Retained coordinate 2']}
      label="All labelled records and their current retained coordinates" />
  </Figure>;
}

export function DistanceDecomposition() {
  const difference = originalRows[0].map((value, index) => value - originalRows[1][index]);
  const scores = [dot(difference, diagonal), dot(difference, perpendicular)];
  return <Figure job="D34" title="Distance is the sum of squared score differences"
    description="A minus B gives the original displacement. Both orthogonal score differences contribute nonnegative squared lengths; dropping the second track removes its two-unit contribution."
    caption={`A−B = (${difference.map(value => formatNumber(value)).join(', ')}); original squared distance 2. PC1 difference ${cleanNumber(scores[0])} contributes ${cleanNumber(scores[0] ** 2)}; PC2 difference ${formatNumber(scores[1])} contributes ${formatNumber(scores[1] ** 2)}. Full rotation preserves 2, while the first-coordinate distance is 0. No clustering is fitted here.`}>
    <Drawing width={350} height={400} title="Original displacement and two orthogonal distance contributions"
      description="A one-by-one right triangle has squared length two. The first score track has zero length, the second has length square root of two and is visibly crossed out for the truncated comparison.">
      <Point x={65} y={92} label="A" color={recordColors[0]} dx={-19} dy={-10} />
      <Point x={115} y={142} label="B" color={recordColors[1]} dx={10} dy={18} />
      <line x1={65} y1={92} x2={115} y2={142} stroke="#ddd" strokeWidth={2} />
      <path d="M65,92 H115 V142" stroke="#999" fill="none" strokeDasharray="4 3" />
      <text x={122} y={99}>Δx = −1</text>
      <text x={122} y={139}>Δy = 1</text>
      <text x={15} y={180}>A − B = (−1, 1); y increases upward</text>
      <text x={15} y={30}>Original distance square = 1² + 1² = 2</text>
      {scores.map((score, index) => <g key={index}>
        <text x={15} y={204 + index * 92}>PC{index + 1}: Δscore {cleanNumber(score)}</text>
        <line x1={55} y1={227 + index * 92} x2={295} y2={227 + index * 92} stroke="#555" />
        <line x1={55} y1={227 + index * 92} x2={55 + 120 * Math.abs(score)} y2={227 + index * 92}
          stroke={index ? '#AB83D8' : '#4EA3D8'} strokeWidth={9} />
        <text x={15} y={255 + index * 92}>Squared contribution {cleanNumber(score ** 2)}</text>
        {index === 1 && <path d="M48,305 L240,333 M48,333 L240,305" stroke="#DD8C78" strokeWidth={2} />}
      </g>)}
      <text x={15} y={390}>Keeping only PC1 drops the second term</text>
    </Drawing>
  </Figure>;
}

export function FoldOwnedPrediction() {
  const results = wineState.prediction.results;
  const groups = [null, 2, 8];
  const stages = [['Scale', 90, 58], ['PCA?', 168, 52], ['Logistic', 242, 76]];
  return <Figure job="D35" title="Each prediction fold fits its own preprocessing"
    description="Five separate fold lanes send only training records into the scaler, optional PCA and classifier fit. The held-out records pass through fitted transforms into an accuracy calculation. All saved fold outcomes are shown on a common zero-to-one scale."
    caption="Measured five-fold Wine accuracies, StratifiedKFold with shuffle and seed 42, StandardScaler and logistic regression max_iter = 2000. Each lane is a fold, not a replicate or final test. No-PCA and PCA2/PCA8 use the same split recipe; these scores do not certify a final deployment choice.">
    <Drawing width={350} height={560} title="Five disjoint fitting and held-out evaluation lanes"
      description="Each fold has training and held-out branches. Training traverses scaler fit, optional PCA fit and logistic fit; held-out data uses those stored transformations before comparison with its truth.">
      <text x={15} y={22}>Training fits inside each fold;</text>
      <text x={15} y={44}>held-out rows only transform and score</text>
      {[0, 1, 2, 3, 4].map(fold => {
        const base = 70 + fold * 98;
        return <g key={fold}>
          <text x={15} y={base}>Fold {fold + 1}</text>
          <rect x={10} y={base + 10} width={58} height={30} fill="none" stroke="#4EA3D8" />
          <text x={39} y={base + 30} textAnchor="middle">Train</text>
          <Arrow x1={70} y1={base + 25} x2={88} y2={base + 25} color="#4EA3D8" />
          {stages.map(([name, left, width], stage) => <g key={name}>
            <rect x={left} y={base + 10} width={width} height={30} stroke="#4EA3D8" fill="none" />
            <text x={left + width / 2} y={base + 30} textAnchor="middle">{name}</text>
            {stage < 2 && <Arrow x1={left + width + 2} y1={base + 25} x2={stages[stage + 1][1] - 2} y2={base + 25} />}
            <line x1={left + width / 2} y1={base + 42} x2={left + width / 2} y2={base + 58} stroke="#999" strokeDasharray="3 3" />
          </g>)}
          <rect x={10} y={base + 58} width={70} height={26} fill="none" stroke="#AB83D8" />
          <text x={45} y={base + 76} textAnchor="middle">Held-out</text>
          <line x1={82} y1={base + 71} x2={250} y2={base + 71} stroke="#AB83D8" />
          <Arrow x1={250} y1={base + 71} x2={262} y2={base + 71} color="#AB83D8" />
          <text x={266} y={base + 76}>Accuracy</text>
        </g>;
      })}
    </Drawing>
    <Drawing width={370} height={340} title="All saved fold accuracies on one scale"
      description="Three series have fifteen actual saved marks. The vertical scale starts at zero and ends at one, with all five fold addresses labelled.">
      {[0, .25, .5, .75, 1].map(value => <g key={value}>
        <line x1={60} y1={285 - 240 * value} x2={320} y2={285 - 240 * value} stroke="#444" />
        <text x={48} y={290 - 240 * value} textAnchor="end">{formatNumber(value)}</text>
      </g>)}
      {groups.map((kept, series) => {
        const scores = results[kept === null ? 'None' : String(kept)];
        const color = ['#aaa', '#4EA3D8', '#AB83D8'][series];
        return <g key={String(kept)}>
          <path d={scores.map((value, fold) => `${fold ? 'L' : 'M'}${60 + fold * 65},${285 - value * 240}`).join(' ')} fill="none" stroke={color} strokeWidth={2} />
          {scores.map((value, fold) => <Point key={fold} x={60 + fold * 65} y={285 - value * 240} shape={series} color={color} />)}
        </g>;
      })}
      {[1, 2, 3, 4, 5].map((fold, index) => <text key={fold} x={60 + index * 65} y={311} textAnchor="middle">{fold}</text>)}
      <text x={190} y={335} textAnchor="middle">Fold; gray none, blue 2, violet 8</text>
    </Drawing>
    <Matrix values={groups.map(kept => {
      const scores = results[kept === null ? 'None' : String(kept)];
      return [...scores, scores.reduce((sum, value) => sum + value, 0) / 5];
    })} rowLabels={['No PCA', 'PCA2', 'PCA8']} rowColors={['#aaa', '#4EA3D8', '#AB83D8']}
      columnLabels={['Fold 1', 'Fold 2', 'Fold 3', 'Fold 4', 'Fold 5', 'Mean']}
      label="All fifteen measured accuracies and derived arithmetic means" exactNumbers />
  </Figure>;
}

export const interpretationDrawings = {
  D30: CoefficientsAndScores,
  D31: CoefficientVersusCorrelation,
  D32: BiplotScaling,
  D33: VarianceVersusLabels,
  D34: DistanceDecomposition,
  D35: FoldOwnedPrediction
};
