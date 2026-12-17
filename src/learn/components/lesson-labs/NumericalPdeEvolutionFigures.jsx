import { diffusionEvolution, materialInterface, neumannBalance, advectionEvolution, burgersGodunovFlux } from '../../data/numerical-pde-models.js';
import { colors, timeMethods, Ledger, Matrix, Mesh, Plot, Scene, Stencil, number, textWidth } from './NumericalPdeReadingPrimitives.jsx';
import { LogErrorPlot, SpaceTimeStencil } from './NumericalPdeDrawings.jsx';
import { CellBalance, CellBars, MaterialRod, Riemann } from './NumericalPdeGeometry.jsx';
import { BudgetBars } from './NumericalPdeFoundationFigures.jsx';

const nodes = Array.from({ length: 9 }, (_, j) => j / 8);
const sine = k => nodes.map(x => Math.sin(k * Math.PI * x));
const sampled = (fn, count = 160) => Array.from({ length: count + 1 }, (_, j) => fn(2 * Math.PI * j / count));

export function AmplificationPlane({ kind = 'regions', courant = .75, mu = null, ledgerOnly = false }) {
  if (ledgerOnly) return null;
  const unit = sampled(t => [Math.cos(t), Math.sin(t)]);
  const regions = kind === 'regions';
  const series = regions ? [
    { ...timeMethods.explicit, label: 'Explicit Euler boundary |1+z|=1; stable inside', points: sampled(t => [-1 + Math.cos(t), Math.sin(t)]) },
    { ...timeMethods.backward, label: 'Backward Euler boundary |1−z|=1; stable outside', points: sampled(t => [1 + Math.cos(t), Math.sin(t)]) },
  ] : [
    { label: 'Unit-magnitude circle', color: colors.muted, points: unit },
    { label: `Upwind multipliers, c=${courant}`, color: colors.computed, points: sampled(t => [1 - courant + courant * Math.cos(t), -courant * Math.sin(t)]) },
    { label: `Centred Euler multipliers, c=${courant}`, color: colors.defect, points: sampled(t => [1, -courant * Math.sin(t)]) },
  ];
  const low = -2.4;
  const inView = mu !== null && mu <= 2.25;
  const markers = mu === null ? [] : [{ x: inView ? -mu : low + .12, y: 0, color: colors.ink }];
  return <><Plot label={regions ? (mu === null ? 'Absolute-stability regions in the complex z plane: amber disk for explicit Euler, violet-shaded exterior for backward Euler' : 'Where this mode sits in the z plane') : 'Every Fourier multiplier on the same complex plane'} xLabel={regions ? 'Real part of z = Δtλ' : 'Real part of the multiplier'} yLabel="Imaginary part" equal xDomain={regions ? [-2.4, 2.4] : [-1.25, 1.25]} yDomain={regions ? [-1.5, 1.5] : [-1.25, 1.25]} xTicks={regions ? [-2, -1, 0, 1, 2] : [-1, 0, 1]} yTicks={[-1, 0, 1]} series={series} markers={markers} legend={mu === null}
    underlay={regions ? ({ x, y, left, top, plotWidth, plotHeight }) => {
      const r = x(1) - x(0);
      return <>
        <path d={`M${left},${top} h${plotWidth} v${plotHeight} h${-plotWidth} Z M${x(1) + r},${y(0)} a${r},${r} 0 1,0 ${-2 * r},0 a${r},${r} 0 1,0 ${2 * r},0 Z`} fill="rgba(198,182,240,.24)" fillRule="evenodd" />
        <circle cx={x(-1)} cy={y(0)} r={r} fill="rgba(232,180,74,.3)" />
      </>;
    } : undefined}
    overlay={regions ? ({ x, y }) => {
      const r = x(1) - x(0);
      const inner = 2 * r * Math.sqrt(1 - .45 ** 2) > textWidth('explicit') + 8;
      const outer = x(-2.33) + textWidth('backward') < x(-1.6);
      return <>
        {inner && <text className="npde-mark-label" x={x(-1)} y={y(.32)} textAnchor="middle" fill={colors.computed}>explicit</text>}
        {inner && <text className="npde-mark-label" x={x(-1)} y={y(-.32) + 10} textAnchor="middle" fill={colors.computed}>stable</text>}
        {outer && <text className="npde-mark-label" x={x(-2.33)} y={y(1.22)} textAnchor="start" fill={colors.reference}>backward</text>}
        {mu !== null && !inView && <path d={`M${x(low + .12) + 16},${y(0) - 12} h-14 m0,0 l5,-4 m-5,4 l5,4`} stroke={colors.ink} fill="none" />}
      </>;
    } : undefined} />
    {mu !== null && <p>{inView ? `This mode sits at z = −μ = −${number(mu, 3)}.` : `This mode sits at z = −μ = −${number(mu, 3)}, off the left edge of the view: deep in the backward-stable region, far outside the explicit disk.`}</p>}
    {mu === null && <p>{regions ? 'Explicit Euler is stable for z inside the amber disk |1+z|≤1. Backward Euler is stable everywhere outside the violet circle |1−z|=1, which includes the whole left half-plane. A diffusion mode sits at z=−μ on the negative real axis.' : 'The amber circle lies within the unit disk for 0≤c≤1. The pink vertical segment meets the circle only at multiplier 1; its other points have magnitude above 1.'}</p>}</>;
}

AmplificationPlane.npdeRole = 'core';

export function DependencyCone({ courant = .75, steps = 4 }) {
  return <div className="npde-reading-object"><p>One-cell-per-step dependency and the physical upstream origin</p><Scene label="Discrete backward dependency triangle versus the exact transport characteristic" height={210}>{width => {
    const span = width - 32;
    const x = a => 16 + span * a / 10;
    const y = t => 184 - 36 * t;
    const end = 7;
    return <>
      {[0, 1, 2, 3, 4].map(t => <g key={t}><line x1="16" x2={width - 16} y1={y(t)} y2={y(t)} stroke="#343a44" />{Array.from({ length: 11 }, (_, j) => <circle key={j} cx={x(j)} cy={y(t)} r="2" fill={colors.muted} />)}</g>)}
      <polygon points={`${x(end)},${y(steps)} ${x(end - steps)},${y(0)} ${x(end)},${y(0)}`} fill="rgba(232,180,74,.12)" stroke={colors.computed} />
      <line x1={x(end)} y1={y(steps)} x2={x(end - courant * steps)} y2={y(0)} stroke={colors.field} strokeWidth="3" />
      <circle cx={x(end - courant * steps)} cy={y(0)} r="4" fill={colors.field} />
      <circle cx={x(end)} cy={y(steps)} r="4" fill={colors.computed} />
    </>;
  }}</Scene><p>Horizontal: spatial cell address 0…10. Vertical: time levels 0…4 from bottom to top. Amber triangle: possible upstream cells in four numerical steps. Cyan line: exact characteristic, arriving from address {number(7 - courant * steps)}. At c={courant}, {courant <= 1 ? 'that origin lies within the dependency triangle' : 'it lies beyond the left boundary'}.</p></div>;
}

export function EvolutionFigure({ id }) {
  switch (id) {
    case 'N24': {
      const r = diffusionEvolution();
      return <><Mesh nodes={nodes} values={sine(1)} selected={4} label="The initial field sin(πx) restricted to the nine nodes of an eight-cell rod" /><Stencil label="Row 4 of −αA with α=1 and h=1/8 gives the rate of change at the centre" operands={sine(1).slice(3, 6)} positions={nodes.slice(3, 6)} addresses={[3, 4, 5]} coefficients={[64, -128, 64]} outputLabel="dU₄/dt" /><SpaceTimeStencil kind="explicit" /><Plot label={`One explicit step with Δt=${number(r.dt)} (r=${number(r.ratio)}) updates all seven interior entries at once`} series={[{ label: 'Initial vector', color: colors.field, marks: true, points: nodes.map((x, j) => [x, r.frames[0].explicit[j]]) }, { label: 'After one explicit step', color: colors.computed, marks: true, points: nodes.map((x, j) => [x, r.frames[1].explicit[j]]) }]} /></>;
    }
    case 'N25': {
      const k = 3, values = sine(k), lambda = 256 * Math.sin(k * Math.PI / 16) ** 2;
      return <><Plot label="A whole discrete sine mode and its spatial operator image" yLabel="Mode and operator value" series={[{ label: 'vⱼ=sin(3πj/8)', color: colors.field, marks: true, points: nodes.map((x, j) => [x, values[j]]) }, { label: 'Av=λ₃v', color: colors.computed, marks: true, points: nodes.map((x, j) => [x, lambda * values[j]]) }]} /><Plot label="Shape comparison after explicitly dividing the operator image by λ₃" yLabel="v and Av / λ₃" yDomain={[-1.1, 1.1]} series={[{ label: 'Original signed mode v', color: colors.field, marks: true, points: nodes.map((x, j) => [x, values[j]]) }, { label: 'Operator image Av / λ₃', color: colors.computed, dash: '5 4', points: nodes.map((x, j) => [x, lambda * values[j] / lambda]) }]} /><p>Dividing Av by λ₃={number(lambda)} makes every peak, trough and zero coincide with v.</p><Ledger label="All entries of the same eigenvector equation" headers={['j', 'vⱼ', '(Av)ⱼ', 'λ₃ vⱼ']} rows={values.slice(1, -1).map((v, j) => [j + 1, v, 64 * (2 * v - values[j] - values[j + 2]), lambda * v])} /></>;
    }
    case 'N26': return <><Stencil label="N=3, r=.6: the first entry of the update of the nonnegative input (1,0)" operands={[0, 1, 0]} addresses={[0, 1, 2]} coefficients={[.6, -.2, .6]} result={-.2} outputLabel="new U₁" /><Matrix label="The whole two-unknown update matrix" values={[[-.2, .6], [.6, -.2]]} rowNames={['U₁', 'U₂']} columnNames={['U₁', 'U₂']} /><CellBars values={[-.2, .6]} identities={['U₁ at x=1/3', 'U₂ at x=2/3']} label="The updated vector (−0.2, 0.6): its first entry is negative" /><Ledger label="Two different tests of the same matrix" headers={['Test', 'Result']} rows={[["Eigenvalues", '.4 and −.8'], ['Euclidean spectral radius', .8], ['Update of (1,0)', '−.2, .6'], ['Positivity', 'fails: negative diagonal']]} /></>;
    case 'N28': return <><Stencil label="Under r≤1/2, old error enters with nonnegative row weights" operands={[1, 1, 1]} coefficients={[.25, .5, .25]} result={1} /><BudgetBars label="The error bound adds a time part and a space part (example sizes .01 and .0025)" amounts={[.01, .0025]} names={['Time part TΔtMₜₜ/2', 'Space part Tαh²M₄/12']} /><p>The weights sum to 1, so each propagated entry is bounded by the old maximum; the per-step defects then add.</p></>;
    case 'N29': return <AmplificationPlane />;
    case 'N30': return <><SpaceTimeStencil kind="backward" /><Matrix label="The backward Euler matrix I + αΔtA for N=4 and r=1/4; the outlined row is the stencil above" values={[[1.5, -.25, 0], [-.25, 1.5, -.25], [0, -.25, 1.5]]} rowNames={[1, 2, 3]} columnNames={[1, 2, 3]} active={1} /><p>Factor this unchanged tridiagonal matrix once, then solve each new right-hand side with the same factors. For the old vector (0,1,0) the new vector is (2/17, 12/17, 2/17).</p></>;
    case 'N31': return <><CellBars label="One mode at μ=8: the four one-step factors on one signed scale" values={[Math.exp(-8), -7, 1 / 9, -.6]} identities={['exact spatial ODE', 'explicit Euler', 'backward Euler', 'Crank–Nicolson']} identityStyles={['semidiscrete', 'explicit', 'backward', 'crank'].map(key => timeMethods[key])} /></>;
    case 'N32': {
      const n = 16, time = .02, lambda = 4 * n * n * Math.sin(Math.PI / (2 * n)) ** 2;
      const spatialExact = Math.exp(-lambda * time), pdeExact = Math.exp(-(Math.PI ** 2) * time);
      const steps = [16, 32, 64, 128];
      const amplitude = (key, count) => {
        const mu = lambda * time / count;
        return key === 'explicit' ? (1 - mu) ** count : key === 'backward' ? (1 + mu) ** -count : ((1 - mu / 2) / (1 + mu / 2)) ** count;
      };
      return <><LogErrorPlot label="Halve only Δt (N=16, mode 1, T=.02): errors against the exact spatial ODE fall with slope 1 for both Euler methods and slope 2 for Crank–Nicolson" xLabel="Time steps to T (each doubling halves Δt)" yLabel="Amplitude error at T (log scale)" height={320} series={[
        ...['explicit', 'backward', 'crank'].map(key => ({ ...timeMethods[key], label: `${timeMethods[key].label} against the spatial ODE`, points: steps.map(count => [count, Math.abs(amplitude(key, count) - spatialExact)]) })),
        { label: 'Crank–Nicolson against the continuous PDE', color: colors.muted, dash: '12 4', points: steps.map(count => [count, Math.abs(amplitude('crank', count) - pdeExact)]) },
      ]} slopes={[{ from: [32, Math.abs(amplitude('explicit', 32) - spatialExact)], order: 1, offset: 1.5 }, { from: [32, Math.abs(amplitude('crank', 32) - spatialExact)], order: 2, offset: 1.3 }]} /><p>The two Euler lines lie almost on top of each other. Measured against the continuous PDE amplitude {number(pdeExact)} instead of the spatial ODE amplitude {number(spatialExact)}, the Crank–Nicolson error stops falling at about {number(Math.abs(amplitude('crank', 128) - pdeExact), 6)}: that floor is the spatial error, which halving Δt cannot remove.</p></>;
    }
    case 'N33': return <><CellBalance loads={[.5, .5, .5, .5]} left={0} right={0} /><p>Every amber shared face appears once with a minus sign in the left cell and once with a plus sign in the right cell. Summing removes internal terms; only the two outward boundaries and integrated source remain.</p></>;
    case 'N34': {
      const r = materialInterface();
      return <><MaterialRod position={.5} conductivity={10} flux={r.flux} temperature={r.interfaceTemperature} resistances={r.resistances} /><Plot label="The continuous two-material temperature profile: steep in k₁=1, nearly flat in k₂=10" yLabel="Temperature" series={[{ label: 'Temperature with one common flux 20/11', color: colors.field, points: r.curve.map(p => [p.x, p.y]) }]} markers={[{ x: 0, y: 1, text: 'u=1', place: 'upright' }, { x: .5, y: r.interfaceTemperature, text: 'u=1/11', place: 'upright', dy: -24 }, { x: 1, y: 0, text: 'u=0', place: 'upleft', dy: -15 }]} xTicks={[0, .25, .5, .75, 1]} yDomain={[-.05, 1.2]} /></>;
    }
    case 'N36': {
      const r = neumannBalance();
      return <><CellBalance loads={r.loads} values={r.values} fluxes={r.fluxes} /><SquaresOfNullspace /><p>The loads sum to 0, and adding any constant to all four temperatures changes no face difference.</p></>;
    }
    case 'N38': {
      const r = advectionEvolution({ steps: 1 });
      return <><CellBars label="All sixteen cells after one upwind step: computed averages (bars) and exactly translated averages (dashed tops)" values={r.frames[1].values} exact={r.frames[1].exact} /><Stencil label="Positive velocity, c=3/4: the new average of cell 5 blends cell 4 (upstream) and cell 5" operands={[r.frames[0].values[4], r.frames[0].values[5]]} positions={[4.5 / 16, 5.5 / 16]} addresses={[4, 5]} coefficients={[.75, .25]} outputLabel="new U₅" /></>;
    }
    case 'N40': return <AmplificationPlane kind="transport" />;
    case 'N41': return <><DependencyCone courant={.75} /><DependencyCone courant={1.25} /></>;
    case 'N42': return <>{[[-1, 2], [2, 0], [3, -3]].map(([left, right]) => <Riemann key={`${left},${right}`} left={left} right={right} result={burgersGodunovFlux(left, right)} />)}</>;
    default: throw new Error(`Unowned numerical evolution figure ${id}`);
  }
}

function SquaresOfNullspace() {
  return <Mesh nodes={[.125, .375, .625, .875]} values={[1, 1, 1, 1]} addresses={[0, 1, 2, 3]} ends={false} label="The constant vector (1, 1, 1, 1): every neighbour difference is zero" />;
}
