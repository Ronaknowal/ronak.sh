import { McFigure, McScene, McTable, McPlot, McLabel, McArrow, mcNumber as f, mcColours as colours, mcDashes } from './MonteCarloReadingPrimitives.jsx';
import { NutsDrawing, NutsTables } from './MonteCarloReadingLabs.jsx';
import { leapfrog, harmonicEnergy } from '../../data/monte-carlo-mcmc-models.js';
import { nutsConstruction } from '../../data/monte-carlo-reading-flow-models.js';

export function FirstTurnIllustration() {
  const points = [{ position: 1, momentum: .7 }];
  for (let index = 0; index < 24; index += 1) points.push(leapfrog(points.at(-1).position, points.at(-1).momentum, .25));
  const from = start => { let end = start + 1; while (end < 24 && (points[end].position - points[start].position) * points[end].momentum >= 0) end += 1; return end; };
  const ends = [from(0), from(3)];
  const count = Math.max(...ends) + 1;
  return <McFigure id="M40" caption={`One leapfrog orbit (ε=.25), followed from leaf 0 (amber) and from leaf 3 (cyan dashed). A naive one-sided first-turn rule stops at leaf ${ends[0]} from the first start and at leaf ${ends[1]} from the second, so the two starts produce different endpoints. Below, the leaves each run covers; the pale bar marks leaves 0–7, one shared candidate interval. This illustrates the problem; it is not an invariance proof or an implemented sampler.`}><McPlot label="Two starting leaves and different naive first-turn endpoints" xDomain={[-1.5, 1.5]} yDomain={[-1.5, 1.5]} xLabel="q" yLabel="r" square series={[{ points: points.map(point => [point.position, point.momentum]), colour: '#777' }, ...[0, 3].map((start, index) => ({ points: points.slice(start, ends[index] + 1).map(point => [point.position, point.momentum]), colour: colours[index], dash: mcDashes[index], dots: true }))]} />
    <McScene label="Leaves covered from each start, and a shared candidate interval" width={640} height={230} compactWidth={420} compactHeight={340}>{({ compact }) => {
      const perRow = compact ? 8 : count, spacing = compact ? 38 : 30, start = compact ? 120 : 130, rowHeight = compact ? 150 : 70;
      const leafX = leaf => start + (leaf % perRow) * spacing;
      const leafY = (leaf, index) => 40 + index * (compact ? 62 : rowHeight) + Math.floor(leaf / perRow) * (compact ? 150 : 0);
      return <>{[0, 3].map((origin, index) => <g key={origin}>{Array.from({ length: compact ? 2 : 1 }, (_, block) => <McLabel key={block} x={15} y={40 + index * (compact ? 62 : rowHeight) + block * 150 + 5} colour={colours[index]}>from {origin}</McLabel>)}{points.slice(0, count).map((point, leaf) => <g key={leaf}><circle cx={leafX(leaf)} cy={leafY(leaf, index)} r={7} fill={leaf >= origin && leaf <= ends[index] ? colours[index] : '#555'} /><McLabel x={leafX(leaf)} y={leafY(leaf, index) + 28} anchor="middle">{leaf}</McLabel></g>)}</g>)}
        {compact ? <><line x1={leafX(0) - 8} x2={leafX(7) + 8} y1={150} y2={150} stroke={colours[2]} strokeWidth={5} /><McLabel x={15} y={325}>pale bar: shared interval 0–7</McLabel></> : <><line x1={leafX(0) - 8} x2={leafX(7) + 8} y1={180} y2={180} stroke={colours[2]} strokeWidth={5} /><McLabel x={15} y={215}>pale bar: one shared candidate interval, leaves 0–7</McLabel></>}</>;
    }}</McScene><McTable label="Values: naive stopping endpoints" columns={['Starting leaf', 'First-turn leaf', 'Endpoint q', 'Endpoint r']} rows={[0, 3].map((start, index) => [start, ends[index], f(points[ends[index]].position), f(points[ends[index]].momentum)])} /></McFigure>;
}
export function SliceEligibility() {
  const construction = nutsConstruction();
  const snapshot = construction.snapshots.at(-1);
  const states = [construction.initial, ...snapshot.explored];
  const threshold = -construction.logSlice;
  return <McFigure id="M41" caption="The seed-7 slice is log u=−H₀+log U. A phase leaf is eligible only when its energy lies below −log u (cyan dashed line) and the energy guard is valid; the original state stays available."><McPlot label="Phase-state energies and slice threshold" xDomain={[0, states.length - 1]} yDomain={[0, Math.max(2, threshold * 1.1)]} xLabel="attempted leaf order (s0 first)" yLabel="energy H" references={[{ value: threshold, colour: colours[1] }]} series={[{ points: states.map((state, index) => [index, harmonicEnergy(state.position, state.momentum)]), dots: true, connect: false }]} /><McTable label="Values: slice and final pool eligibility" columns={['Leaf', 'H', 'log u', 'On slice?', 'Final pool?']} rows={states.map(state => [state.id, f(harmonicEnergy(state.position, state.momentum)), f(construction.logSlice), state.id === 's0' || state.onSlice ? 'yes' : 'no', snapshot.candidates.some(candidate => candidate.id === state.id) ? 'yes' : 'no'])} /></McFigure>;
}
export function DoublingTree() {
  const construction = nutsConstruction();
  const round = Math.min(3, construction.snapshots.length - 1);
  return <McFigure id="M42" caption="One-, two- and four-step expansions with their signed directions. Parent edges are recursive calls, not a balanced tree inferred from a state list."><NutsDrawing construction={construction} round={round} /><NutsTables construction={construction} round={round} /></McFigure>;
}
export function EndpointProjections() {
  const construction = nutsConstruction({ seed: 1 });
  const snapshot = construction.snapshots.at(-1);
  const delta = snapshot.right.position - snapshot.left.position;
  const rows = [['left time endpoint', snapshot.left], ['right time endpoint', snapshot.right]];
  return <McFigure id="M44" caption="Left/right refer to signed integration-time endpoints, regardless of their coordinate order. Both endpoint momenta must have nonnegative projection on q⁺−q⁻ to keep growing. Here Δq is tiny and negative, so the left endpoint’s positive momentum points against it."><McScene label="Endpoint displacement and both momentum projections" height={300} compactWidth={420} compactHeight={360}>{({ compact }) => {
    const origin = compact ? 210 : 420;
    return <><line x1={origin} x2={origin} y1={30} y2={compact ? 340 : 280} stroke="#555" strokeDasharray="3 3" /><McArrow x1={origin} y1={55} x2={origin + delta * 150 - (delta < 0 ? 4 : -4)} y2={55} colour={colours[2]} width={4} /><McLabel x={15} y={compact ? 95 : 60}>Δq={f(delta, 4)}</McLabel>
      {rows.map(([label, state], index) => { const y = compact ? 170 + 95 * index : 140 + 80 * index; return <g key={label}>{/* Narrow drawing: the name takes two lines, left of the dotted origin line. */}{compact ? <><McLabel x={8} y={y - 44}>{label}:</McLabel><McLabel x={8} y={y - 25}>{state.id}</McLabel></> : <McLabel x={15} y={y + 5}>{label}: {state.id}</McLabel>}<McArrow x1={origin} y1={y} x2={origin + state.momentum * 130} y2={y} colour={colours[index]} /><McLabel x={origin + (state.momentum > 0 ? 8 : -8)} y={y + 28} anchor={state.momentum > 0 ? 'start' : 'end'}>r={f(state.momentum, 4)}; Δq·r={f(delta * state.momentum, 3)}</McLabel></g>; })}</>;
  }}</McScene><McTable label="Values: signed dot products from the completed construction" columns={['Endpoint', 'Leaf', 'q', 'r', '(q⁺−q⁻)r']} rows={rows.map(([label, state]) => [label, state.id, f(state.position), f(state.momentum), f(delta * state.momentum)])} /></McFigure>;
}
export function SubtreeExclusion() {
  const internal = nutsConstruction({ seed: 2, step: .25 });
  const whole = nutsConstruction({ seed: 1, step: .25 });
  return <McFigure id="M45" caption="Same target, start and step; seeds 2 and 1 give different stop histories. Top (seed 2): the newest subtree turns internally, so its leaves are rose and contribute no pool states. Bottom (seed 1): a valid attachment triggers a whole-tree turn and its leaves stay amber in the pool."><div className="mc-compare"><div><p className="mc-panel-label">Seed 2: {internal.snapshots.at(-1).stopReason.toLowerCase()}</p><NutsDrawing construction={internal} round={internal.snapshots.length - 1} /></div><div><p className="mc-panel-label">Seed 1: {whole.snapshots.at(-1).stopReason.toLowerCase()}</p><NutsDrawing construction={whole} round={whole.snapshots.length - 1} /></div></div><McTable label="Values: construction histories (not a tuning benchmark)" columns={['Seed', 'Final status', 'Attempted leaves', 'Final pool']} rows={[internal, whole].map((tree, index) => [index ? 1 : 2, tree.snapshots.at(-1).stopReason, tree.snapshots.at(-1).explored.length, tree.snapshots.at(-1).candidates.length])} /></McFigure>;
}
export function CandidateSelection() {
  const construction = nutsConstruction();
  const pool = construction.snapshots.at(-1).candidates;
  const groups = construction.snapshots.map((snapshot, index) => index ? snapshot.candidates.length - construction.snapshots[index - 1].candidates.length : 1);
  return <McFigure id="M46" caption={`Algorithm 2 stores the full slice pool and selects uniformly: every stored leaf has probability 1/${pool.length}, and the white outline marks the selected leaf. Below, outlined groups show which round added each leaf; count-weighted subtree selection by these groups is the separate original Algorithm 3, and modern multinomial energy weighting is another named variant.`}><McScene label="Uniform stored leaves and pool groups by round" width={640} height={330} compactWidth={420} compactHeight={330}>{({ width }) => {
    const spacing = Math.min(62, (width - 40) / pool.length), box = spacing - 12;
    let cumulative = 0;
    return <>{pool.map((state, index) => <g key={state.id}><rect x={20 + index * spacing} y={40} width={box} height={55} fill="none" stroke={state.id === construction.selected.id ? '#fff' : colours[0]} strokeWidth={state.id === construction.selected.id ? 3.5 : 2} /><McLabel x={20 + index * spacing + box / 2} y={73} anchor="middle" colour={colours[0]}>{state.id}</McLabel><McLabel x={20 + index * spacing + box / 2} y={122} anchor="middle">1/{pool.length}</McLabel></g>)}
      {groups.map((count, index) => {
        const left = 20 + cumulative * spacing;
        cumulative += count;
        const y = 150 + index * 42;
        return count ? <g key={index}><rect x={left} y={y} width={count * spacing - 12} height={26} fill="none" stroke={colours[index % 4]} strokeWidth={2.5} strokeDasharray={mcDashes[index % 4]} />{left + count * spacing + 112 > width ? <McLabel x={left - 6} y={y + 19} anchor="end" colour={colours[index % 4]}>round {index}: {count}/{pool.length}</McLabel> : <McLabel x={left + count * spacing + 2} y={y + 19} colour={colours[index % 4]}>round {index}: {count}/{pool.length}</McLabel>}</g> : null;
      })}</>;
  }}</McScene><McTable label="Values: stored pool and chosen state" columns={['Leaf', 'Signed time', 'Selection probability', 'Selected?']} rows={pool.map(state => [state.id, state.time, `1/${pool.length}`, construction.selected.id === state.id ? 'yes' : 'no'])} /></McFigure>;
}
