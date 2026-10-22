import { poissonProblem, poissonRefinement, finiteElement1D } from '../../data/numerical-pde-models.js';
import { colors, fraction, Ledger, Matrix, Mesh, number, Plot, Scene, Stencil, tiny } from './NumericalPdeReadingPrimitives.jsx';
import { CancellationTerms, LogErrorPlot } from './NumericalPdeDrawings.jsx';
import { Squares, WorkTimeline } from './NumericalPdeGeometry.jsx';

const quadratic = x => x * (1 - x);
const quartic = x => x - 2 * x ** 3 + x ** 4;
const sample = (fn, a = 0, b = 1, count = 128) => Array.from({ length: count + 1 }, (_, j) => [a + (b - a) * j / count, fn(a + (b - a) * j / count)]);
const nodes = [0, .25, .5, .75, 1];
const values = nodes.map(quadratic);
const field = (label, exact = quadratic, computed = values, mesh = nodes) => <Plot label={label} series={[{ label: 'Continuous field', color: colors.field, points: sample(exact) }, { label: 'Stored values joined linearly', color: colors.computed, points: mesh.map((x, j) => [x, computed[j]]) }]} markers={mesh.map((x, j) => [x, computed[j]])} />;

export function BudgetBars({ amounts, names, label }) {
  const total = amounts.reduce((a, b) => a + b, 0);
  const palette = [colors.defect, colors.computed, colors.reference];
  return <div className="npde-reading-object"><p>{label}</p><Scene label={label} height={85}>{width => {
    let accumulated = 0;
    return <>{amounts.map((value, j) => {
      const start = accumulated;
      accumulated += value;
      return <rect key={j} x={12 + (width - 24) * start / (total || 1)} y="25" width={(width - 24) * value / (total || 1)} height="35" fill={palette[j % palette.length]} />;
    })}</>;
  }}</Scene><Ledger label="Components on the same additive budget scale" headers={['Component', 'Bound']} rows={amounts.map((value, j) => [names[j], value]).concat([['Total', total]])} /></div>;
}

export function FoundationFigure({ id }) {
  const N = 4;
  switch (id) {
    case 'N01': return <>{field('The continuous quadratic, its five samples and their straight-line reconstruction')}<Mesh nodes={nodes} values={values} label="Four physical cells and five nodal addresses; each stem is a stored value" /></>;
    case 'N02': return <Plot label="Same nodal restriction, different between-node fields" series={[{ label: 'u=x(1−x)', color: colors.field, points: sample(quadratic) }, { label: 'u + .05 sin(4πx)', color: colors.defect, points: sample(x => quadratic(x) + .05 * Math.sin(4 * Math.PI * x)) }]} markers={nodes.map((x, j) => [x, values[j]])} />;
    case 'N03': return <Mesh nodes={nodes} values={values} selected={1} label="Restriction links spatial samples to addressed vector slots; endpoints remain known" />;
    case 'N04': return <><Stencil label="The centred row at j=1: weights −1/h², 2/h², −1/h² with h=1/4 act on three samples of u=x(1−x)" operands={values.slice(0, 3)} positions={nodes.slice(0, 3)} addresses={[0, 1, 2]} coefficients={[-16, 32, -16]} coefficientLabels={['−1/h² = −16', '2/h² = 32', '−1/h² = −16']} outputLabel="(AₕU)₁" curve={quadratic} /><Matrix label="The same weights form row 1 of the physical matrix (interior addresses 1, 2, 3); the outlined row is the stencil above" values={[[32, -16, 0], [-16, 32, -16], [0, -16, 32]]} rowNames={[1, 2, 3]} columnNames={[1, 2, 3]} active={0} /><p>Row 1 has no column for address 0: the known endpoint value U₀ is multiplied by −16 and moved to the right-hand side.</p></>;
    case 'N05': return <CancellationTerms />;
    case 'N06': return <div className="npde-pair">{[4, 8].map(n => <div key={n}><Stencil label={`Quartic u=x−2x³+x⁴ at x=1/2 with N=${n}: forcing 3, defect ${fraction(2 / n ** 2)}`} operands={[.5 - 1 / n, .5, .5 + 1 / n].map(quartic)} positions={[.5 - 1 / n, .5, .5 + 1 / n]} addresses={[n / 2 - 1, n / 2, n / 2 + 1]} coefficients={[-n * n, 2 * n * n, -n * n]} outputLabel="−Dₕ²u" curve={quartic} /></div>)}</div>;
    case 'N07': return <><Mesh nodes={nodes} values={nodes.map(x => quadratic(x) + 2 - 3 * x)} selected={1} label="Endpoint values 2 and −1 are known; the three interior values are unknowns" /><Matrix label="Scaled interior matrix T with its load column: h²f = 1/8 plus the known endpoint value in rows 1 and 3" values={[[2, -1, 0, 17 / 8], [-1, 2, -1, 1 / 8], [0, -1, 2, -7 / 8]]} rowNames={[1, 2, 3]} columnNames={['U₁', 'U₂', 'U₃', 'load']} cells={[[0, 3], [2, 3]]} /></>;
    case 'N08': return <div className="npde-pair"><Matrix label="Physical operator A, units 1/length²" values={[[32, -16, 0], [-16, 32, -16], [0, -16, 32]]} rowNames={[1, 2, 3]} columnNames={[1, 2, 3]} /><Matrix label="Scaled operator T = h²A with h² = 1/16" values={[[2, -1, 0], [-1, 2, -1], [0, -1, 2]]} rowNames={[1, 2, 3]} columnNames={[1, 2, 3]} /></div>;
    case 'N09': return <div className="npde-pair"><Matrix label="Unit lower factor L: the multipliers −1/2 and −2/3 sit below the diagonal" values={[[1, 0, 0], [-.5, 1, 0], [0, -2 / 3, 1]]} rowNames={[1, 2, 3]} columnNames={[1, 2, 3]} cells={[[1, 0], [2, 1]]} /><Matrix label="Diagonal factor D: the positive pivots 2, 3/2, 4/3" values={[[2, 0, 0], [0, 1.5, 0], [0, 0, 4 / 3]]} rowNames={[1, 2, 3]} columnNames={[1, 2, 3]} cells={[[0, 0], [1, 1], [2, 2]]} /></div>;
    case 'N10': return field('Whole changed-boundary solution, including both prescribed ends', x => quadratic(x) + 2 - 3 * x, nodes.map(x => quadratic(x) + 2 - 3 * x));
    case 'N11': return <><Plot label="One cell: two nodal weights give a chord below the quadratic" xDomain={[0, .25]} series={[{ label: 'Continuous quadratic', color: colors.field, points: sample(quadratic, 0, .25) }, { label: 'Chord', color: colors.computed, points: [[0, 0], [.25, 3 / 16]] }]} markers={[[.125, 3 / 32], [.125, 7 / 64]]} /><Stencil label="Half of each endpoint forms the selected interpolated value" operands={[0, 3 / 16]} positions={[0, .25]} coefficients={[.5, .5]} /><p>At x=1/8 the chord gives 3/32, exact field 7/64, gap 1/64.</p></>;
    case 'N12': {
      const a = 0, b = .25, x = .125;
      const line = t => quartic(a) + (quartic(b) - quartic(a)) * (t - a) / (b - a);
      const coefficient = (quartic(x) - line(x)) / ((x - a) * (x - b));
      return <><Plot label="Rolle construction: subtract a chord and a quadratic to obtain three zero positions" xDomain={[a, b]} series={[{ label: 'w(t)=u(t)−chord(t)−c(t−a)(t−b)', color: colors.defect, points: sample(t => quartic(t) - line(t) - coefficient * (t - a) * (t - b), a, b) }]} markers={[[a, 0], [x, 0], [b, 0]]} /><p>Here c={number(coefficient)}. The curve w has the three zeros a, x and b.</p></>;
    }
    case 'N13': return <><Plot label="Piecewise-constant derivative on open cells; jumps at nodes" yLabel="Slope of reconstruction" series={[{ label: 'Cell slopes', color: colors.computed, points: nodes.slice(0, -1).flatMap((x, j) => [[x, (values[j + 1] - values[j]) * N], [nodes[j + 1], (values[j + 1] - values[j]) * N]]) }]} /><Ledger label="Every open-cell slope" headers={['Cell', 'Slope']} rows={nodes.slice(0, -1).map((_, j) => [j, (values[j + 1] - values[j]) * N])} /><p>The vertical segments mark jumps at the nodes, where the reconstruction has no classical derivative.</p></>;
    case 'N14': {
      const r = finiteElement1D({ nodes: Array.from({ length: 9 }, (_, j) => j / 8) });
      return <><Plot label="Same quadratic: zero nodal error and nonzero reconstructed discrepancy" yLabel="Field discrepancy" series={[{ label: 'Exact minus reconstructed', color: colors.defect, points: r.curve.map(p => [p.x, p.exact - p.numerical]) }]} markers={r.nodes.map(x => [x, 0])} /><Ledger label="Different requested error objects on N=8" headers={['Object', 'Exact discretization error']} rows={[["Nodal", 0], ['Continuous maximum', r.fieldError], ['Continuous L2', r.l2Error], ['Energy', r.energyError]]} /></>;
    }
    case 'N15': return <><Mesh nodes={nodes} values={nodes.map(quartic)} selected={2} label="Same rows compare exact restriction and computed vector" /><Ledger label="Subtract complete operator equations with the same boundary load" headers={['Operand', 'Equation']} rows={[["Exact samples", 'A Rₕu = fₕ − τ'], ['Computed vector', 'A Û = fₕ − r'], ['Computed minus exact', 'A(Û − Rₕu) = τ − r']]} /></>;
    case 'N16': return <><Plot label="Positive quadratic barrier g=x(1−x)/2 on the connected chain" series={[{ label: 'Barrier', color: colors.reference, points: sample(x => x * (1 - x) / 2) }]} markers={nodes.map(x => [x, x * (1 - x) / 2])} /><Stencil label="Barrier at the central row returns one" operands={[.25, .5, .75].map(x => x * (1 - x) / 2)} positions={[.25, .5, .75]} addresses={[1, 2, 3]} coefficients={[-16, 32, -16]} /><p>The barrier is zero at both ends, nonnegative inside and at most 1/8.</p></>;
    case 'N17': return <BudgetBars label="Unit quartic N=8: distinct contributions to a whole-field bound" amounts={[0, 1 / 256, 3 / 512]} names={['Algebraic allowance shown here as zero', 'Nodal mesh contribution', 'Interpolation contribution']} />;
    case 'N19': return <><LogErrorPlot label="Quartic nodal error h²/4 on nested grids; each halving of h drops the error by a factor of four" xLabel="Intervals N (each step doubles N)" yLabel="Maximum nodal error (log scale)" series={[{ label: 'Exact nodal error h²/4', color: colors.field, points: [8, 16, 32, 64].map(n => [n, 1 / (4 * n ** 2)]) }]} markerText={n => `1/${4 * n * n}`} slopes={[{ from: [16, 1 / 1024], order: 2, offset: 1.6 }]} /><Ledger label="Computed direct-solve errors beside the exact relation" headers={['N', 'Computed error', 'Exact mesh error', 'Observed order']} rows={poissonRefinement().map(r => [r.intervals, r.error, r.exactNodalDiscretizationError, r.observedOrder])} /></>;
    case 'N21': return <div className="npde-pair"><Plot label="Manufactured quartic and its known endpoints" series={[{ label: 'u=x−2x³+x⁴', color: colors.field, points: sample(quartic) }]} /><Plot label="Derived forcing, not an independent fixture" yLabel="f=−u″" series={[{ label: 'f=12x(1−x)', color: colors.defect, points: sample(x => 12 * x * (1 - x)) }]} /></div>;
    case 'N22': {
      const r = poissonProblem({ intervals: 8 });
      return <><Stencil label="Physical row 4 on N=8, applied to the stored floating-point values" outputLabel="(AÛ)₄" positions={r.nodes.slice(3, 6)} addresses={[3, 4, 5]} operands={r.values.slice(3, 6)} coefficients={[-64, 128, -64]} /><Ledger label="Floating-point residual versus the exact bound on the stored vector" headers={['Quantity', 'Value']} rows={[["Floating-point physical residual, maximum", tiny(Math.max(...r.residuals.map(Math.abs)))], ['Exact residual of the stored vector, upper bound', r.certificate.residualUpper < 1e-12 ? 'below 10⁻¹²' : number(r.certificate.residualUpper)], ['Whole-field bound', `≈${(Number(r.certificate.exactFieldBound.split('/')[0]) / Number(r.certificate.exactFieldBound.split('/')[1])).toPrecision(5)}`]]} /><p>The whole-field bound adds the exact residual bound to the mesh and interpolation terms; it is evaluated as an exact fraction and shown here rounded.</p></>;
    }
    case 'N23': return <><WorkTimeline reports={[{ budget: 25, used: 25, success: false }, { budget: 4000, used: 1450, success: true }]} /><Ledger label="Unit quartic on N=32: the two Jacobi runs" headers={['Allowed updates', 'Updates used', 'Status', 'Whole-field bound']} rows={[[25, 25, 'not certified', .338996619], [4000, 1450, 'certified', .000963614]]} /></>;
    default: throw new Error(`No foundation drawing for ${id}`);
  }
}
