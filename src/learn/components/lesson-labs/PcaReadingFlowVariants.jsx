import { diagonal, dot, formatNumber, originalRows, recordColors, recordNames } from "../../data/pca-geometry.js";
import { kernelFeatures, kernelGrandMean, kernelMeans, kernelQuery, kernelTraining, pcpFirstStep, sparseServing, thresholdComparison } from "../../data/pca-variants.js";
import { Arrow, Controls, Drawing, Figure, Matrix, NumberField, Point, cleanNumber, useNumericDrafts } from './PcaReadingFlowPrimitives.jsx';

export function KernelCentering() {
  const raw = kernelFeatures.map(value => kernelFeatures.map(other => value * other));
  const centered = raw.map((row, index) => row.map((value, column) => value - kernelMeans[index] - kernelMeans[column] + kernelGrandMean));
  const inputX = value => 185 + value * 60;
  const featureX = value => 40 + value * 65;
  const centeredX = value => 85 + value * 65;
  const queryColor = '#efbd6d';
  return <Figure job="D50" title="Center the feature dot-product table, not the original input labels"
    description="Three scalar inputs and two later queries map to squared features; the queries −2 and 2 land on the same feature value 4. The shared training feature mean shifts the training values before their dot products are formed."
    caption="Inputs −1, 0, 1 → squared features 1, 0, 1 → centered 1/3, −2/3, 1/3. The later queries −2 and 2 both map to feature 4, so nothing computed from that feature can tell them apart. Selected corner 1 − 2/3 − 2/3 + 4/9 = 1/9. κ = 2/3; Q = (1,−2,1)/√6; scores Q√κ = (1,−2,1)/3.">
    <Drawing width={370} height={410} title="Original inputs, squared features and centered training features"
      description="Dashed lines carry each training input and each query from the input line to its squared feature. Rows 1 and 3 share feature 1; queries minus two and two share feature 4.">
      <text x={15} y={22}>Original input x</text>
      <line x1={30} y1={60} x2={340} y2={60} stroke="#777" />
      {kernelTraining.map((value, index) => <g key={value}>
        <line x1={inputX(value)} y1={68} x2={featureX(value ** 2)} y2={index === 2 ? 178 : 192}
          stroke={recordColors[index]} strokeDasharray="3 3" />
        <Point x={inputX(value)} y={60} color={recordColors[index]} shape={index} label="" />
        <text x={inputX(value)} y={44} textAnchor="middle" fill={recordColors[index]}>{formatNumber(value)}</text>
      </g>)}
      {[-2, 2].map(value => <g key={value}>
        <line x1={inputX(value)} y1={68} x2={featureX(4)} y2={192} stroke={queryColor} strokeDasharray="3 3" />
        <Point x={inputX(value)} y={60} color={queryColor} shape={3} hollow label="" />
        <text x={inputX(value)} y={44} textAnchor="middle" fill={queryColor}>{formatNumber(value)}</text>
      </g>)}
      <line x1={30} y1={200} x2={340} y2={200} stroke="#777" />
      {kernelTraining.map((value, index) => <Point key={value} x={featureX(value ** 2)} y={index === 2 ? 186 : 200}
        color={recordColors[index]} shape={index} label="" />)}
      <Point x={featureX(4)} y={200} color={queryColor} shape={3} hollow label="" />
      {[[0, '0'], [1, '1'], [4, '4']].map(([value, text]) => <text key={text} x={featureX(value)} y={226} textAnchor="middle">{text}</text>)}
      <text x={featureX(1)} y={248} textAnchor="middle">rows 1, 3</text>
      <text x={featureX(4)} y={248} textAnchor="middle" fill={queryColor}>queries −2, 2</text>
      <text x={15} y={274}>Feature φ(x) = x²</text>
      <Arrow x1={30} y1={286} x2={30} y2={322} />
      <text x={44} y={310}>subtract the training mean 2/3</text>
      <line x1={30} y1={340} x2={340} y2={340} stroke="#777" />
      {kernelTraining.map((value, index) => <Point key={value} x={centeredX(value ** 2 - 2 / 3)} y={index === 2 ? 326 : 340}
        color={recordColors[index]} shape={index} label="" />)}
      {[[-2 / 3, '−2/3'], [1 / 3, '1/3']].map(([value, text]) => <text key={text} x={centeredX(value)} y={366} textAnchor="middle">{text}</text>)}
      <text x={15} y={394}>Centered training feature φ(x) − 2/3</text>
    </Drawing>
    <div className="pca-comparison">
      <Matrix values={raw} rowLabels={['Input −1', 'Input 0', 'Input 1']} columnLabels={['Input −1', 'Input 0', 'Input 1']} label="K = φφᵀ; original training row/column identities" />
      <Matrix values={centered} rowLabels={['Input −1', 'Input 0', 'Input 1']} columnLabels={['Input −1', 'Input 0', 'Input 1']} label="HKH; subtract both training means and restore grand mean" />
    </div>
    <Drawing width={370} height={255} title="One centered corner and positive eigendirection"
      description="Four numeric terms feed the selected centered cell; a three-cell eigenvector times its square-root eigenvalue produces all three fitted coordinates.">
      <text x={15} y={31}>Selected K₁₁ cell: 1</text>
      <text x={15} y={70}>− row mean 2/3 − column mean 2/3</text>
      <text x={15} y={109}>+ grand mean 4/9</text>
      <Arrow x1={210} y1={104} x2={255} y2={104} />
      <text x={270} y={109}>1/9</text>
      <text x={15} y={163}>Q = (1,−2,1)/√6; κ = 2/3</text>
      <text x={15} y={210}>Q × √κ → (1,−2,1)/3</text>
      <text x={15} y={249}>Positive eigenspace only; no original-space inverse</text>
    </Drawing>
  </Figure>;
}

export function KernelFutureRow() {
  const input = useNumericDrafts([1], [[-2, 2]]);
  const state = kernelQuery(input.values[0]);
  const reversed = kernelQuery(-input.values[0]);
  return <Figure job="D51" title="A future kernel row keeps the training centering state"
    description="The live scalar supplies three kernel products in the original training order. Each subtracts its own row mean and the corresponding saved column mean, then adds the saved grand mean."
    caption={`x = ${formatNumber(state.value)}, feature x² = ${formatNumber(state.feature)}; query-row mean ${formatNumber(state.ownMean)}. Forward score ${formatNumber(state.score)}, equal to x² − 2/3 up to arithmetic. Query ${formatNumber(-state.value)} has the same score ${formatNumber(reversed.score)}; the original input cannot be uniquely recovered. Training means remain fixed when the query changes.`}>
    <Drawing width={370} height={255} title="Query centering and score adder"
      description="A selected first-column product follows the four centering terms and then the fitted normalized eigendirection coefficient. All three final products enter a sum.">
      <text x={15} y={29}>Column 1: {formatNumber(state.raw[0])} − {formatNumber(state.ownMean)}</text>
      <text x={15} y={67}>− 2/3 + 4/9 = {formatNumber(state.centered[0])}</text>
      <Arrow x1={181} y1={82} x2={181} y2={112} />
      <text x={15} y={142}>× .5 → {formatNumber(state.products[0])}</text>
      <text x={15} y={183}>All products {state.products.map(value => formatNumber(value)).join(', ')}</text>
      <text x={15} y={227}>Sum → {formatNumber(state.score)}</text>
    </Drawing>
    <Controls onReset={input.reset}><NumberField state={input} index={0} label="Future kernel query x" min={-2} max={2} /></Controls>
    <Matrix values={state.raw.map((value, index) => [kernelTraining[index], value, state.ownMean, kernelMeans[index], kernelGrandMean, state.centered[index], state.normalizedDirection[index], state.products[index]])}
      rowLabels={['Training −1', 'Training 0', 'Training 1']} columnLabels={['Input address', 'Kernel product', 'Own row mean', 'Saved column mean', 'Saved grand mean', 'Centered kernel value', 'Q/√κ', 'Score product']}
      label="All three query-column operands and their current products" />
  </Figure>;
}

export function SparseAtomsAndServing() {
  const input = useNumericDrafts([0], [[0, 1]]);
  const ridge = input.values[0];
  const state = sparseServing(ridge);
  const beforeObjective = .5 * (2 * ((1 - .5) ** 2 + 1)) + .1 / Math.sqrt(2);
  const next = Math.sqrt(2) - .1;
  const afterObjective = (1 - next / Math.sqrt(2)) ** 2 * 2 + .1 * (2 * next);
  return <Figure job="D52" title="Nonorthogonal atoms need a Gram solve at serving time"
    description="Two distinct atom arrows have nonzero dot product. Naive query dots decode to a wrong point; a ridge Gram solve supplies the actual fitted-atom coefficients. A separate sparse atom-update inset follows its own objective."
    caption={`Serving ridge ρ = ${ridge}; query (1, 1). Naive dots (1, √2) decode to (2, 1). Gram coefficients (${state.coefficients.map(value => cleanNumber(value)).join(', ')}) decode to (${state.decoded.map(value => cleanNumber(value)).join(', ')}). Fitted sparsity α and serving ridge ρ are different parameters. Dependent-atoms inset: ${state.dependentStatus}.`}>
    <Drawing width={350} height={345} title="Nonorthogonal atoms, query and naive reconstruction"
      description="Equal coordinate units show d₁ = (1, 0), d₂ = (1, 1)/√2, query (1, 1), and naive decode (2, 1); both atom arrows remain fixed when ridge changes.">
      <line x1={50} y1={270} x2={300} y2={270} stroke="#555" />
      <line x1={50} y1={270} x2={50} y2={45} stroke="#555" />
      {state.atoms.map((atom, index) => <g key={index}>
        <Arrow x1={50} y1={270} x2={50 + atom[0] * 110} y2={270 - atom[1] * 110} color={index ? '#AB83D8' : '#4EA3D8'} />
        <text x={55 + atom[0] * 110} y={292 - atom[1] * 110} fill={index ? '#AB83D8' : '#4EA3D8'}>{index ? 'd₂' : 'd₁'}</text>
      </g>)}
      <Point x={160} y={160} label="Query" color="#ddd" hollow dx={-45} dy={-17} />
      <Point x={270} y={160} label="Naive" color="#DD8C78" shape={1} dx={-19} dy={-17} />
      <Point x={50 + state.decoded[0] * 110} y={270 - state.decoded[1] * 110} label="Solved" color="#efbd6d" hollow shape={2} dx={8} dy={23} />
      <text x={15} y={27}>d₁·d₂ = 1/√2; orthogonality is absent</text>
      <text x={15} y={330}>Coordinate units 0, 1, 2; fixed atoms</text>
    </Drawing>
    <Controls onReset={input.reset}><NumberField state={input} index={0} label="Serving ridge rho" min={0} max={1} /></Controls>
    <Matrix values={state.gram} columnLabels={['Atom 1', 'Atom 2']} label="Actual D Dᵀ + ρI system; right-hand side (1, √2)" />
    <Matrix values={[state.naive, state.coefficients]} rowLabels={['Naive dots', 'Gram solution']}
      columnLabels={['Coefficient 1', 'Coefficient 2']} label="Different serving routes on the same atoms and query" />
    <Matrix values={state.dependentGram} columnLabels={['Duplicated atom 1', 'Duplicated atom 2']}
      label={`Separate duplicate-atom inset: ${state.dependentStatus}`} />
    <Drawing width={370} height={375} title="One sparse dictionary atom update"
      description="The fixed two-record score column and initial atom produce a gradient trial. Entrywise soft threshold with alpha .1 changes both atom coefficients; before and after objectives are labelled.">
      <text x={15} y={28}>A = [[1,1],[−1,−1]]; Z = (1,−1)/√2</text>
      <text x={15} y={68}>Initial D = (1/√2,0); α = .1</text>
      <MatrixSvgPair values={[Math.SQRT1_2, 0]} y={90} color="#4EA3D8" />
      <Arrow x1={183} y1={135} x2={183} y2={160} />
      <text x={15} y={187}>Unit-gradient trial (√2,√2)</text>
      <MatrixSvgPair values={[Math.sqrt(2), Math.sqrt(2)]} y={207} color="#AB83D8" />
      <text x={15} y={277}>Soft .1 → ({formatNumber(next)}, {formatNumber(next)})</text>
      <text x={15} y={318}>Objective {formatNumber(beforeObjective)} → {formatNumber(afterObjective)}</text>
      <text x={15} y={365}>One trace; no global-optimum assertion</text>
    </Drawing>
  </Figure>;
}

function MatrixSvgPair({ values, y, color }) {
  return <g>{values.map((value, column) => <g key={column}>
    <rect x={25 + column * 155} y={y} width={145} height={35} fill="none" stroke={color} />
    <text x={97 + column * 155} y={y + 24} textAnchor="middle">{formatNumber(value)}</text>
  </g>)}</g>;
}

function SignedCells({ values, title, range = 4 }) {
  const side = values.length === 3 ? 83 : 118;
  return <Drawing width={350} height={values.length === 3 ? 350 : 330} title={title}
    description={`All cells use the same signed minus-${range} to plus-${range} scale. Blue is negative, coral positive; each cell has a numeric value and row/column address.`}>
    <text x={15} y={27}>{title}</text>
    {values.map((row, index) => row.map((value, column) => <g key={`${index}-${column}`}>
      <rect x={34 + column * side} y={52 + index * side} width={side - 4} height={side - 4}
        stroke="#777" fill={value < 0 ? '#4EA3D8' : '#DD8C78'} fillOpacity={Math.min(1, Math.abs(value) / range)} />
      <text x={34 + (column + .5) * side} y={80 + index * side} textAnchor="middle">{index + 1},{column + 1}</text>
      <text x={34 + (column + .5) * side} y={108 + index * side} textAnchor="middle">{formatNumber(value, 5)}</text>
    </g>))}
    <text x={15} y={values.length === 3 ? 335 : 319}>Common signed cell scale −{range} to {range}</text>
  </Drawing>;
}

function ThresholdTriple({ operand, soft, svt }) {
  const grid = (values, left, top) => values.map((row, index) => row.map((value, column) => <g key={`${index}-${column}`}>
    <rect x={left + column * 72} y={top + index * 62} width={68} height={58} stroke="#777"
      fill={value < 0 ? '#4EA3D8' : '#DD8C78'} fillOpacity={Math.min(1, Math.abs(value) / 2)} />
    <text x={left + column * 72 + 34} y={top + index * 62 + 35} textAnchor="middle">{formatNumber(value, 5)}</text>
  </g>));
  return <Drawing width={360} height={400} title="One operand, two threshold outputs"
    description="The fixed operand B above; the entrywise soft-threshold output and the singular-value-threshold output below it, all on one signed scale from −2 to 2.">
    <text x={180} y={22} textAnchor="middle">Operand B (fixed)</text>
    {grid(operand, 108, 34)}
    <text x={88} y={190} textAnchor="middle">Entrywise soft</text>
    <text x={272} y={190} textAnchor="middle">Singular-value</text>
    {grid(soft, 16, 204)}
    {grid(svt, 200, 204)}
    <text x={15} y={356}>Cells: blue negative, coral positive;</text>
    <text x={15} y={378}>shade grows to full at |value| = 2</text>
  </Drawing>;
}

export function PcpAnatomy() {
  const step = pcpFirstStep();
  return <Figure job="D53" title="A matrix split into a low-rank part and a sparse part"
    description="Observed, low-rank and sparse three-by-three tables establish PCP anatomy; a single-pixel matrix is both rank one and sparse. The first ADMM update follows with its actual sequential operands."
    caption={`PCP with μ = 1, λ = .5 starts from S₀ = U₀ = 0 and uses the new L in the second operand; first-step primal norm ${formatNumber(step.primal)}, dual-change norm ${formatNumber(step.dualChange)}. This is one update, not convergence or identifiability evidence.`}>
    <div className="pca-comparison">
      <SignedCells values={[[4, 1, 1], [1, 1, 1], [1, 1, 1]]} title="Observed M = L + S" />
      <SignedCells values={Array.from({ length: 3 }, () => [1, 1, 1])} title="Illustrative low-rank L" />
      <SignedCells values={[[3, 0, 0], [0, 0, 0], [0, 0, 0]]} title="Illustrative sparse S" />
      <SignedCells values={[[1, 0, 0], [0, 0, 0], [0, 0, 0]]} title="Single pixel: rank 1 and sparse" />
    </div>
    <Matrix values={step.lowOperand} label={<>First actual PCP operand M − S + U with S<sub>0</sub> = U<sub>0</sub> = 0; threshold 1/μ = 1</>} />
    <Matrix values={step.low} label={<>L<sub>new</sub> after the first SVT</>} />
    <Matrix values={step.sparseOperand} label={<>Second actual operand M − L<sub>new</sub> + U; threshold λ/μ = .5</>} />
    <Matrix values={step.sparse} label={<>S<sub>new</sub> after the entrywise threshold</>} />
    <Matrix values={step.dual} label={<>U<sub>new</sub> = U + M − L<sub>new</sub> − S<sub>new</sub>; also the current primal residual</>} />
  </Figure>;
}

export function RobustAndThresholdOperators() {
  const input = useNumericDrafts([1], [[0, 3]]);
  const state = thresholdComparison(input.values[0]);
  return <Figure job="D53b" title="Entrywise and singular-value thresholds change different objects"
    description="Two threshold lanes use the same two-by-two operand and the same threshold control."
    caption={`τ = ${state.threshold}: the soft threshold acts on each cell; SVT shrinks the singular values 3 and 1 to ${state.shrunk.map(value => formatNumber(value)).join(' and ')}, then rebuilds each cell. Both outputs stay visible.`}>
    <ThresholdTriple operand={state.matrix} soft={state.soft} svt={state.svt} />
    <Controls onReset={input.reset}><NumberField state={input} index={0} label="Common comparison threshold tau" min={0} max={3} /></Controls>
    <Drawing width={370} height={260} title="Actual singular shrink and rebuilt corner"
      description="The eigenvectors are (1, 1) and (1, −1), each divided by √2. Shrunk singular values multiply their rank-one corner contributions; both terms are summed.">
      {[3, 1].map((value, index) => <g key={index}>
        <text x={15} y={29 + index * 64}>Singular {index + 1}: max({value} − τ, 0) = {formatNumber(state.shrunk[index])}</text>
        <rect x={15} y={40 + index * 64} width={300 * state.shrunk[index] / 3} height={12} fill={index ? '#AB83D8' : '#4EA3D8'} />
      </g>)}
      <text x={15} y={181}>Corner = {formatNumber(state.shrunk[0])} × .5 + {formatNumber(state.shrunk[1])} × .5</text>
      <text x={15} y={224}>= {formatNumber(state.svt[0][0])}; common singular scale 0–3</text>
    </Drawing>
  </Figure>;
}

export function WeightedGridMetric() {
  const times = [0, 1, 3];
  const weights = [.5, 1.5, 1];
  const residual = [1, 0, 1];
  return <Figure job="D54" title="Unequal grid spacing changes the squared-error metric"
    description="Three time locations carry trapezoidal weights. Each residual multiplies by its positive square-root weight; squared transformed lengths sum to 1.5 instead of the unweighted 2."
    caption="Times 0, 1, 3; trapezoidal weights .5, 1.5, 1. Residual (1, 0, 1): unweighted square sum 2, weighted square sum 1.5. Positive weights make inverse scaling possible. A zero weight deletes a coordinate and cannot be inverted by division.">
    <Drawing width={350} height={325} title="Unequal time intervals and coordinate scaling"
      description="A time ruler uses equal units, so the one-unit and two-unit intervals have different lengths. Weight lanes preserve the same time addresses through square-root multiplication and inverse division.">
      <line x1={45} y1={74} x2={300} y2={74} stroke="#aaa" />
      {times.map((time, index) => <g key={time}>
        <circle cx={45 + time * 85} cy={74} r={5} fill={recordColors[index]} />
        <text x={45 + time * 85} y={56} textAnchor="middle" fill={recordColors[index]}>t{time}</text>
      </g>)}
      <text x={15} y={117}>Interval widths 1 and 2 supply trapezoid weights</text>
      {weights.map((weight, index) => <g key={index}>
        <text x={15} y={161 + index * 56} fill={recordColors[index]}>t{times[index]}: {residual[index]} × √{weight}</text>
        <Arrow x1={169} y1={155 + index * 56} x2={205} y2={155 + index * 56} color={recordColors[index]} />
        <text x={215} y={161 + index * 56}>{formatNumber(residual[index] * Math.sqrt(weight))}</text>
        <text x={15} y={185 + index * 56}>Inverse divides by the same √{weight}</text>
      </g>)}
    </Drawing>
    <Matrix values={times.map((time, index) => [time, weights[index], residual[index], residual[index] ** 2, weights[index] * residual[index] ** 2])}
      columnLabels={['Time', 'Weight', 'Residual', 'Unweighted square', 'Weighted square']}
      label="Every coordinate contribution; common positive finite-grid metric" />
  </Figure>;
}

export function RepresentationContrasts() {
  return <Figure job="D55" title="Different purposes preserve different parts of the same records"
    description="Five small geometries show named-feature selection, an explicitly illustrative random linear map, offset-sensitive uncentered SVD, nonlinear collisions and response-versus-perpendicular regression residuals."
    caption="These are different objectives. Uncentered SVD on (10, ±1) retains the x offset while centered PCA retains y variation. OLS slope .8 has vertical SSE 3.6; PCA slope 1 has perpendicular SSE 2. The error totals have different meanings and cannot rank the methods as a common-loss contest.">
    <Drawing width={350} height={240} title="Feature selection retains one named column"
      description="Each original two-cell record row has its y cell crossed out while x retains its original name and value.">
      <text x={15} y={28}>Select original x, rather than rotate both features</text>
      {originalRows.map((row, index) => <g key={index}>
        <text x={15} y={69 + index * 43} fill={recordColors[index]}>{recordNames[index]}</text>
        <rect x={50} y={45 + index * 43} width={105} height={35} fill="none" stroke="#4EA3D8" />
        <text x={102} y={69 + index * 43} textAnchor="middle">x = {row[0]}</text>
        <rect x={178} y={45 + index * 43} width={105} height={35} fill="none" stroke="#777" />
        <text x={230} y={69 + index * 43} textAnchor="middle">y = {row[1]}</text>
        {/* The strike crosses the dropped cell but pauses around its text. */}
        <path d={`M178,${45 + index * 43} L202,${53 + index * 43} M259,${72 + index * 43} L283,${80 + index * 43}`} stroke="#DD8C78" />
      </g>)}
    </Drawing>
    <Drawing width={350} height={230} title="An illustrative random linear coordinate has no fitted variance objective"
      description="An explicitly illustrative fixed row (.6, −.8) multiplies the centered A row (−2, −1). Both products and their sum are visible.">
      <text x={15} y={28}>Illustrative map R = (.6,−.8)</text>
      <text x={15} y={74}>Centered A (−2, −1): −2 × .6 = −1.2</text>
      <text x={15} y={120}>−1 × −.8 = .8</text>
      <Arrow x1={175} y1={135} x2={175} y2={160} />
      <text x={15} y={188}>Coordinate −.4; not fitted maximum variance</text>
      <text x={15} y={224}>No distance guarantee is inferred from one map</text>
    </Drawing>
    <Drawing width={350} height={360} title="Centering removes a large unvarying offset"
      description="Two points with x = 10, y = ±1 have a long horizontal displacement from zero. An origin-based horizontal axis retains the offset; the centered vertical axis retains the only variation.">
      <line x1={35} y1={166} x2={300} y2={166} stroke="#aaa" />
      <line x1={35} y1={55} x2={35} y2={282} stroke="#555" />
      <Point x={285} y={141} color="#4EA3D8" label="(10,1)" dx={-75} dy={-18} />
      <Point x={285} y={191} color="#AB83D8" label="(10,−1)" shape={1} dx={-78} dy={26} />
      <Arrow x1={35} y1={166} x2={279} y2={166} color="#DD8C78" />
      <Arrow x1={285} y1={261} x2={285} y2={73} color="#efbd6d" />
      <text x={15} y={28}>Uncentered SVD versus centered PCA</text>
      <text x={35} y={305}>0</text><text x={285} y={305} textAnchor="middle">10</text>
      <text x={15} y={339}>Coral offset axis x; amber centered variation y</text>
    </Drawing>
    <Drawing width={350} height={315} title="A circle can collide under one linear coordinate"
      description="Opposite upper/lower circle points have equal horizontal coordinate zero. Their projected marks share one horizontal location, losing the original vertical distinction.">
      <circle cx={175} cy={165} r={95} stroke="#888" fill="none" />
      <line x1={50} y1={165} x2={300} y2={165} stroke="#777" />
      <Point x={175} y={70} color="#4EA3D8" label="(0, 1)" dx={10} dy={-6} />
      <Point x={175} y={260} color="#AB83D8" label="(0, −1)" shape={1} dx={10} dy={18} />
      <Arrow x1={175} y1={77} x2={175} y2={158} color="#4EA3D8" />
      <Arrow x1={175} y1={254} x2={175} y2={173} color="#AB83D8" />
      <text x={15} y={24}>One linear coordinate loses information</text>
      <text x={193} y={188}>Both x = 0</text>
      <text x={15} y={306}>A nonlinear map needs another route</text>
    </Drawing>
    <Drawing width={350} height={360} title="OLS vertical errors versus PCA perpendicular errors"
      description="The centered four records use equal coordinate units. A slope .8 response line has vertical residuals; the slope 1 PCA line has perpendicular residuals for the same A point.">
      <line x1={47} y1={181} x2={307} y2={181} stroke="#444" />
      <line x1={177} y1={51} x2={177} y2={311} stroke="#444" />
      <line x1={55} y1={303} x2={299} y2={59} stroke="#efbd6d" strokeWidth={2} />
      <line x1={55} y1={278.6} x2={299} y2={83.4} stroke="#AB83D8" strokeWidth={2} />
      {originalRows.map((row, index) => <Point key={index} x={177 + (row[0] - 3) * 50} y={181 - (row[1] - 2) * 50}
        label={recordNames[index]} color={recordColors[index]} />)}
      <line x1={77} y1={231} x2={77} y2={261} stroke="#AB83D8" strokeDasharray="4 3" />
      <line x1={77} y1={231} x2={102} y2={256} stroke="#efbd6d" strokeDasharray="4 3" />
      <text x={15} y={28}>Amber PCA y=x; violet OLS y=.8x</text>
      <text x={15} y={343}>Perpendicular SSE 2; vertical SSE 3.6</text>
    </Drawing>
  </Figure>;
}

export const variantDrawings = {
  D50: KernelCentering,
  D51: KernelFutureRow,
  D52: SparseAtomsAndServing,
  D53: PcpAnatomy,
  D53b: RobustAndThresholdOperators,
  D54: WeightedGridMetric,
  D55: RepresentationContrasts
};
