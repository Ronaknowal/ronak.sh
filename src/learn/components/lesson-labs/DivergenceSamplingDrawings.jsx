import { kernelReading, permutationReading, numeric } from '../../data/divergence-reading-models.js';
import { Figure, Svg, Dot, Arrow, Plot, Bars, Table, Ops, Controls, Range, Choice, useStudy, COLORS, fmt, CompactEdits, show } from './DivergenceReadingElements.jsx';
import { GramPicture, SamplePositions, SampleEditors, PairSelectors, Bandwidth, kernelOptions } from './DivergenceKernelDrawings.jsx';

export function EmpiricalLaws() {
  return <Figure id="D36"><div className="fd-grid">{[['X', 'P', [-2, -2, 2, 2]], ['Y', 'Q', [-1, -1, 1, 1]]].map(([name, role, values]) => <section key={name}><p>{name}: four indexed observations, each weight ¼.</p><Svg label={`${name} observation indices merge into two empirical mass locations`} height={300}>{values.map((v, i) => <g key={i}><Dot x={60 + 120 * i} y={30} role={role} /><text x={60 + 120 * i} y="73" textAnchor="middle">{name}{i}</text><Arrow x1={60 + 120 * i} y1={95} x2={i < 2 ? 120 : 360} y2={190} color={COLORS[role]} /></g>)}{[values[0], values[3]].map((v, i) => <g key={i}><Dot x={120 + i * 240} y={205} role={role} size={9} /><text x={120 + i * 240} y="250" textAnchor="middle">{v}</text></g>)}</Svg><Table caption={`${name} empirical mass after merging equal locations`} headers={['Location', 'Contributing IDs', 'Mass']} rows={[[values[0], `${name}0,${name}1`, .5], [values[3], `${name}2,${name}3`, .5]]} /></section>)}</div><p>Arrow widths express membership only. Equal coordinates merge mass in the law, but the observations retain their different indices.</p></Figure>;
}

export function BiasedPairAnatomy() {
  const [state] = useStudy('kernel');
  const s = kernelReading(state);
  return <Figure id="D37"><p>The same current empirical lists from section 6 are used here. Diagonal entries reuse a sample index; off-diagonal pairs use two different indices, even at equal coordinates.</p><GramPicture s={s} table={false} markDiagonal /><p>Dashed violet outlines mark the eight reused-index cells: the diagonals of the XX and YY blocks.</p><Table caption="Included ordered pairs in the empirical norm" headers={['Block', 'All pairs', 'Self-index pairs', 'Off-diagonal pairs']} rows={[[ 'XX', s.x.length ** 2, s.x.length, s.x.length * (s.x.length - 1)], ['YY', s.y.length ** 2, s.y.length, s.y.length * (s.y.length - 1)], ['XY', s.x.length * s.y.length, 'none excluded', 'all cross pairs']]} /><Ops steps={[{ label: 'One reused index', value: 'k(xᵢ,xᵢ)' }, { label: 'A distinct-index pair, kept even if xᵢ=xⱼ', value: 'k(xᵢ,xⱼ), i≠j' }, { label: 'Both orders are included', value: '(i,j) and (j,i)' }]} /></Figure>;
}

export function UnbiasedEstimator() {
  const [state, update, reset] = useStudy('estimator');
  const s = kernelReading(state);
  const bound = Math.max(1, Math.abs(s.unbiasedSquared), s.biasedSquared) * 1.1;
  return <Figure id="D38"><p>This later estimator experiment has independent samples and reset. It starts with the same two-point list on both sides.</p><SamplePositions s={s} /><GramPicture s={s} exclude onCell={pair => update({ pair })} /><Table caption="Only within-group index diagonals are removed" headers={['Block', 'Kept count', 'Divisor']} rows={[[ 'XX without i=j', s.x.length * (s.x.length - 1), `${s.x.length}×${s.x.length - 1}`], ['YY without i=j', s.y.length * (s.y.length - 1), `${s.y.length}×${s.y.length - 1}`], ['All XY', s.x.length * s.y.length, `${s.x.length}×${s.y.length}`]]} /><Bars minimum={-bound} maximum={bound} label="Two different sample quantities" rows={[{ label: 'Empirical squared norm B', value: s.biasedSquared, color: '#f0dfc3' }, { label: 'Signed unbiased estimate U', value: s.unbiasedSquared, color: COLORS.difference }]} /><p aria-live="polite">B={fmt(s.biasedSquared, 9)}; U={fmt(s.unbiasedSquared, 9)}. U retains its sign; no square root or absolute value is applied.</p><Controls reset={state.reset} onReset={reset}><SampleEditors state={state} update={update} /><Choice label="Estimator kernel" value={state.kind} options={kernelOptions} onChange={kind => update({ kind })} /><Bandwidth state={state} update={update} label="Estimator bandwidth σ" /><PairSelectors s={s} update={update} /></Controls></Figure>;
}

export function ExpectationBias() {
  return <Figure id="D39"><div className="fd-grid"><section><p>Diagonal: use the same random observation twice.</p><Svg label="One random observation X is reused in both arguments of a self-pair" height={220}><Dot x={240} y={30} role="P" /><text x="240" y="75" textAnchor="middle">Xᵢ</text><Arrow x1={215} y1={90} x2={110} y2={150} color={COLORS.P} /><Arrow x1={265} y1={90} x2={370} y2={150} color={COLORS.P} /><text x="110" y="195" textAnchor="middle">φ(Xᵢ)</text><text x="370" y="195" textAnchor="middle">φ(Xᵢ)</text></Svg><p>Expected product E‖φ(X)‖²; there are n diagonal terms.</p></section><section><p>Off diagonal: two independent observations feed the pair.</p><Svg label="Two independent replicas X and X-prime supply their separate features" height={220}>{[110, 370].map((x, i) => <g key={x}><Dot x={x} y={30} role="P" /><text x={x} y="75" textAnchor="middle">{i ? 'Xⱼ' : 'Xᵢ'}</text><Arrow x1={x} y1={90} x2={x} y2={150} color={COLORS.P} /><text x={x} y="195" textAnchor="middle">{i ? 'φ(Xⱼ)' : 'φ(Xᵢ)'}</text></g>)}</Svg><p>Expected product ‖μP‖² for i≠j; there are n(n−1) terms.</p></section></div><Ops steps={[{ label: 'Divide the n diagonal and n(n−1) off-diagonal terms by n²', value: 'E within-X mean = ‖μP‖² + [E‖φ(X)‖²−‖μP‖²]/n' }, { label: 'The bracket is Hilbert variance', value: 'VarH φ(X) = E‖φ(X)−μP‖² ≥ 0' }, { label: 'Add the analogous Y contribution; cross pairs are independent', value: 'E B = MMD² + VarHφ(X)/n + VarHφ(Y)/m' }]} /><p>The finite-second-moment assumption justifies these expectations. A negative realization of U is compatible with its nonnegative population expectation.</p></Figure>;
}

function PoolPicture({ state, s }) {
  const allocation = s.rows[state.inspected];
  const used = new Map();
  const points = state.pool.map((x, id) => {
    const stack = used.get(x) ?? 0;
    used.set(x, stack + 1);
    return { x, id, stack, role: allocation.indices.includes(id) ? 'P' : 'Q' };
  });
  return <><p>Here colour and shape denote the current assigned group: amber circle=X, cyan square=Y. Fixed IDs survive reassignment; a white outline marks the original observed X IDs 0–3.</p><Svg label="Eight fixed observation IDs at their actual coordinates, with current allocation colours and original-group outlines" height={230}><line x1="50" x2="430" y1="175" y2="175" stroke="#aaa" />{points.map(point => <Dot key={point.id} x={50 + (point.x + 3) / 6 * 380} y={160 - point.stack * 17} role={point.role} selected={point.id < 4} size={6} />)}<text x="50" y="218">−3</text><text x="430" y="218" textAnchor="end">3</text></Svg><Table caption={`Inspected allocation ${state.inspected}; observed assignment is still IDs 0–3`} headers={['Fixed ID', 'Coordinate', 'Current group', 'Observed group']} rows={points.map(p => [p.id, p.x, p.role === 'P' ? 'X' : 'Y', p.id < 4 ? 'X' : 'Y'])} /></>;
}

function InspectionControls({ state, update }) {
  return <><Range label="Inspected allocation" value={state.inspected} min={0} max={69} step={1} onChange={inspected => update({ inspected })} /><div className="fd-actions"><button disabled={state.inspected === 0} onClick={() => update({ inspected: state.inspected - 1 })}>Previous allocation</button><button disabled={state.inspected === 69} onClick={() => update({ inspected: state.inspected + 1 })}>Next allocation</button></div></>;
}

export function PermutationAllocations() {
  const [state, update, reset] = useStudy('permutation');
  const s = permutationReading(state.pool, state.sigma, state.mode);
  return <Figure id="D40"><PoolPicture state={state} s={s} /><p>There are 70 distinct index subsets of size 4; every complement is included. Inspection does not redefine the observed group.</p><CompactEdits title="Coordinates of IDs 0–7 (IDs 0–3 are the observed X group)" items={state.pool.map((x, i) => ({ label: `Pool ID ${i} coordinate`, short: `ID ${i}`, value: x, parse: t => numeric(t, -3, 3, 'Coordinate'), onValid: value => update({ pool: state.pool.map((old, j) => i === j ? value : old) }) }))} /><Controls reset={state.reset} onReset={reset}>{state.mode === 'fixed' ? <Choice label="Prespecified bandwidth" value={String(state.sigma)} options={[.3, 1, 3].map(v => [String(v), String(v)])} onChange={v => update({ sigma: Number(v), inspected: 0 })} /> : <p>The complete maximum-over-three rule is active. There is no single fixed bandwidth control in this mode.</p>}<InspectionControls state={state} update={update} /><button onClick={() => update({ pool: Array(8).fill(0), inspected: 0 })}>Set every observed coordinate to zero</button></Controls></Figure>;
}

export function ExactTail() {
  const [state, update, reset] = useStudy('permutation');
  const s = permutationReading(state.pool, state.sigma, state.mode);
  const sorted = [...s.rows].sort((a, b) => a.statistic - b.statistic || a.index - b.index);
  const ymax = Math.max(.05, ...sorted.map(r => r.statistic)) * 1.15;
  return <Figure id="D41"><Plot label="All 70 allocation statistics in sorted order; the inclusive upper tail is counted without histogram bins" xDomain={[0, 69]} yDomain={[0, ymax]} xLabel="sorted rank, retaining multiplicity" yLabel="current full statistic" >{({ xy }) => <><line x1="50" x2="430" y1={xy(0, s.observed)[1]} y2={xy(0, s.observed)[1]} stroke="#ddd" strokeDasharray="5 4" />{sorted.map((row, rank) => <circle key={row.index} cx={xy(rank, row.statistic)[0]} cy={xy(rank, row.statistic)[1]} r={row.index === state.inspected ? 5 : 2.5} fill={row.statistic >= s.observed - 1e-12 ? COLORS.difference : '#aaa'} stroke={row.index === state.inspected ? '#fff' : 'none'} strokeWidth="2" />)}{[[0, 'observed (IDs 0–3)', -14], [69, 'complement (IDs 4–7)', 34]].map(([index, text, dy]) => {
        // Name the observed allocation and its label-swap complement where they are drawn.
        const rank = sorted.findIndex(row => row.index === index);
        const [x, y] = xy(rank, sorted[rank].statistic);
        const right = x > 240;
        return <text key={index} x={x + (right ? -12 : 12)} y={y + dy} textAnchor={right ? 'end' : 'start'}>{text}</text>;
      })}</>}</Plot><p>Violet dots satisfy the inclusive upper-tail rule; grey dots do not. Dashed horizontal line=observed statistic. White outline=current inspected allocation.</p><p aria-live="polite">Observed={fmt(s.observed, 9)}; tail={s.tailCount}/70; p={fmt(s.pValue, 9)}. Inspected allocation {state.inspected} statistic={fmt(s.rows[state.inspected].statistic, 9)}.</p><Table collapsed caption="All reference statistics with fixed allocation IDs and conservative numerical ties" headers={['Allocation', 'X IDs', 'Statistic', 'In observed upper tail']} rows={s.rows.map(r => [r.index, r.indices.join(', '), fmt(r.statistic, 9), r.statistic >= s.observed - 1e-12 ? 'yes' : 'no'])} /><Controls reset={state.reset} onReset={reset}><InspectionControls state={state} update={update} /></Controls></Figure>;
}

export function CompleteSelection() {
  const [state, update, reset] = useStudy('permutation');
  const reference = permutationReading(state.pool, state.sigma, 'selection');
  const current = permutationReading(state.pool, state.sigma, state.mode);
  return <Figure id="D42"><p>Compute three candidate scores for every allocation. The selected statistic is their maximum, not a bandwidth chosen only on the observed data.</p><div className="fd-grid">{[0, state.inspected === 0 ? 1 : state.inspected].map(index => {
    const row = reference.rows[index];
    return <section key={index}><p>{index === 0 ? 'Observed allocation 0' : `Reference allocation ${index}`}</p><Bars maximum={Math.max(.1, ...row.scores) * 1.1} label="Candidate bandwidth scores" rows={row.scores.map((value, i) => ({ label: `σ=${reference.bandwidths[i]}`, value, color: COLORS.difference }))} /><Ops steps={[{ label: 'Take the same maximum operation', value: fmt(row.statistic, 9) }, { label: 'Winning bandwidth (first in a tie)', value: row.winningBandwidth }]} /></section>;
  })}</div><p aria-live="polite">Active rule={state.mode === 'fixed' ? `fixed σ=${state.sigma}` : 'maximum over .3,1,3'}; observed={fmt(current.observed, 9)}; inclusive tail={current.tailCount}/70; p={fmt(current.pValue, 9)}.</p><p>The candidate illustration above is separate from a fixed-mode reference. Switching to complete selection repeats the maximum for every one of its 70 allocations.</p><Controls reset={state.reset} onReset={reset}><Choice label="Complete test statistic" value={state.mode} options={[[ 'fixed', 'Prespecified single bandwidth'], ['selection', 'Maximum over .3,1,3 for every allocation']]} onChange={mode => update({ mode, inspected: 0 })} /><InspectionControls state={state} update={update} /></Controls></Figure>;
}

export function StreamingBlocks() {
  const s = kernelReading({ x: [0, .2, .4], y: [1.2, 1.4, 1.6], sigma: .5, kind: 'rbf', query: 0, pair: ['X0', 'X0'] });
  const size = 60;
  return <Figure id="D43"><div id="divergences-code-route" /><p>Visit this actual 6×6 Gram matrix in 2×2 tiles, left-to-right within a tile row. The outlined first tile contains rows 0–1 and columns 0–1.</p><Svg label="Six-by-six Gaussian Gram matrix divided into nine two-by-two computational tiles" height={455}>{s.gram.flatMap((row, i) => row.map((v, j) => <rect key={`${i}:${j}`} x={60 + j * size} y={40 + i * size} width={size} height={size} fill={`rgba(230,220,204,${.08 + .8 * v})`} stroke="#151515" />))}{[0, 2, 4, 6].map(i => <path key={i} d={`M${60 + i * size} 40V400M60 ${40 + i * size}H420`} stroke="#888" fill="none" />)}<rect x="60" y="40" width="120" height="120" stroke="#fff" strokeWidth="3" fill="none" /><text x="60" y="442">0</text><text x="420" y="442" textAnchor="end">5</text></Svg><Table caption="Actual ordered means and code parameters" headers={['Quantity', 'Value']} rows={[[ 'Input arrays', '(3,1) and (3,1)'], ['σ', .5], ['gamma=1/(2σ²)', 2], ['XX mean', fmt(s.withinX, 9)], ['YY mean', fmt(s.withinY, 9)], ['XY mean', fmt(s.cross, 9)], ['B', fmt(s.biasedSquared, 9)], ['U', fmt(s.unbiasedSquared, 9)]]} /><Ops steps={[{ label: 'Read at most one block of similarities', value: '2×2 kernel cells here' }, { label: 'Feed within/cross accumulators; discard that block', value: 'ΣXX, ΣYY, ΣXY; subtract actual diagonals only for U' }, { label: 'Divide using the original group sizes', value: 'n², m², nm or n(n−1), m(m−1)' }]} /><p>Quadratic pair arithmetic remains. Extra kernel memory is O(block-size²), beside retained input memory. The trace describes computation order, not measured running time.</p></Figure>;
}
