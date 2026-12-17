import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowSlider, FlowChoice, FlowReadout } from './LessonFlow.jsx';
import { McFigure, McScene, McTable, McPlot, McLabel, McArrow, McCross, mcNumber as f, mcColours, mcRose } from './MonteCarloReadingPrimitives.jsx';
import { independentEstimate, finiteMetropolis, metropolisTrace, leapfrog, harmonicEnergy, exactHarmonic, stationaryMeanVariance, twoStateTrace } from '../../data/monte-carlo-mcmc-models.js';
import { completeHarmonicPath, nutsConstruction } from '../../data/monte-carlo-reading-flow-models.js';

export function ContributionDrawing({ result, paired = false }) {
  return <McPlot label={paired ? 'Independent paired groups and cumulative mean' : 'Squared contributions and cumulative mean'} xDomain={[1, result.rows.length]} yDomain={[0, 1]} xLabel={paired ? 'independent pair index' : 'contribution index'} yLabel={paired ? 'paired squares (cyan), running mean (amber)' : 'squares (cyan), running mean (amber)'} references={[{ value: 1 / 3 }]} series={[
    { points: result.rows.flatMap(row => row.contributions.map(value => [row.index + 1, value])), dots: true, connect: false, colour: mcColours[1] },
    { points: result.rows.map(row => [row.index + 1, row.mean]), colour: mcColours[0] },
  ]} />;
}
function ContributionTable({ result, paired = false }) {
  return <McTable label={paired ? 'Values: every pair; pair means are the independent units' : 'Values: every selected input, square and running mean'} columns={paired ? ['Pair', 'U', '1−U', 'U²', '(1−U)²', 'Pair mean', 'Evaluations', 'Running mean'] : ['Draw', 'U', 'U²', 'Count', 'Running mean']} rows={result.rows.map(row => paired ? [row.index + 1, ...row.inputs.map(value => f(value)), ...row.contributions.map(value => f(value)), f((row.contributions[0] + row.contributions[1]) / 2), row.evaluations, f(row.mean)] : [row.index + 1, f(row.inputs[0]), f(row.contributions[0]), row.evaluations, f(row.mean)])} />;
}
export function IndependentReadingLab() {
  const [count, setCount] = useState(40);
  const result = useMemo(() => independentEstimate({ evaluations: count }), [count]);
  return <FlowLab id="mc-M05" label="Fixed-prefix independent estimation"><McFigure id="M05"><ContributionDrawing result={result} /></McFigure><FlowControls><FlowSlider name="Contributions" value={count} min={2} max={400} step={1} onChange={setCount} /><button type="button" onClick={() => setCount(40)}>Reset</button></FlowControls><FlowReadout>The current mean is <strong>{f(result.estimate)}</strong>; sample MCSE is <strong>{f(result.mcse)}</strong>. The dashed reference is the exact expectation <strong>1/3</strong>.</FlowReadout><ContributionTable result={result} /></FlowLab>;
}
export function PairedReadingLab() {
  const [budget, setBudget] = useState(100);
  const iid = useMemo(() => independentEstimate({ evaluations: budget }), [budget]);
  const paired = useMemo(() => independentEstimate({ evaluations: budget, antithetic: true }), [budget]);
  return <FlowLab id="mc-M08" label="Equal-work antithetic comparison"><McFigure id="M08"><div className="mc-compare"><ContributionDrawing result={iid} /><ContributionDrawing result={paired} paired /></div></McFigure><FlowControls><FlowSlider name="Function evaluations" value={budget} min={20} max={400} step={2} onChange={setBudget} /><button type="button" onClick={() => setBudget(100)}>Reset</button></FlowControls><FlowReadout>At the same <strong>{budget}</strong> evaluations, iid mean/MCSE are <strong>{f(iid.estimate)} / {f(iid.mcse)}</strong>; paired mean/MCSE are <strong>{f(paired.estimate)} / {f(paired.mcse)}</strong>. There are <strong>{paired.independentGroups}</strong> independent pairs. The exact estimator-variance ratio is <strong>8</strong>.</FlowReadout><ContributionTable result={iid} /><ContributionTable result={paired} paired /></FlowLab>;
}
export function FlowDrawing({ result }) {
  return <McScene label="Directed stationary flow; row is source, column is destination; bar length is accepted probability flow" height={300} compactWidth={420}>{({ compact }) => {
    const column = compact ? 100 : 150, origin = compact ? 100 : 125, bar = compact ? 90 : 130;
    return <>{['A', 'B', 'C'].map((state, index) => <g key={state}><McLabel x={origin + column * index + bar / 2} y={30} anchor="middle">to {state}</McLabel><McLabel x={15} y={85 + 75 * index} colour={mcColours[index]}>from {state}</McLabel></g>)}
      {result.flow.map((row, i) => row.map((value, j) => <g key={`${i}-${j}`}><rect x={origin + column * j} y={60 + 75 * i} width={bar * value / .5} height={18} fill={mcColours[i]} />{i === j && <rect x={origin + column * j - 3} y={57 + 75 * i} width={bar + 6} height={24} fill="none" stroke="#777" strokeDasharray="3 3" />}<McLabel x={origin + column * j} y={101 + 75 * i}>{f(value, 4)}</McLabel></g>))}
      <McLabel x={15} y={290} colour="#aaa">dashed boxes: waiting mass on the diagonal</McLabel></>;
  }}</McScene>;
}
function FlowTables({ result }) {
  return <><McTable label="Values: transition matrix, including rejection returns" columns={['From', 'to A', 'to B', 'to C', 'Row sum']} rows={result.transition.map((row, index) => [['A', 'B', 'C'][index], ...row.map(value => f(value)), f(row.reduce((sum, value) => sum + value, 0))])} /><McTable label="Values: stationary-balance residual" columns={['State', 'π', '(πP)', '(πP)−π']} rows={result.target.map((value, index) => [['A', 'B', 'C'][index], f(value), f(result.afterOne[index]), f(result.afterOne[index] - value)])} /></>;
}
export function FlowReadingLab() {
  const [correct, setCorrect] = useState(true);
  const result = useMemo(() => finiteMetropolis([2, 5, 3], undefined, correct), [correct]);
  const residual = Math.max(...result.target.map((value, index) => Math.abs(result.afterOne[index] - value)));
  return <FlowLab id="mc-M17" label="Asymmetric proposal and Hastings correction"><McFigure id="M17"><FlowDrawing result={result} /></McFigure><FlowControls><FlowChoice label="Acceptance rule" value={correct} options={[[true, 'Hastings correction'], [false, 'Wrong symmetric rule']]} onChange={setCorrect} /><button type="button" onClick={() => setCorrect(true)}>Reset</button></FlowControls><FlowReadout>{correct ? <>The corrected directed flows balance at the stated target; the largest |πP−π| is <strong>{f(residual)}</strong>.</> : <>This deliberately wrong rule leaves a residual |πP−π| up to <strong>{f(residual)}</strong>; its invariant law is not the stated target.</>}</FlowReadout><FlowTables result={result} /></FlowLab>;
}
export function TraceDrawing({ result }) {
  const lower = Math.min(0, ...result.rows.map(row => row.proposal));
  const upper = Math.max(1, ...result.rows.map(row => row.proposal));
  return <McPlot label="All proposals and retained states; repeats remain" xDomain={[0, Math.max(1, result.rows.length)]} yDomain={[lower, upper]} xLabel="transition" yLabel="θ (retained amber, rejected rose ×)" yTicks={[0, 1, ...(lower < -.25 ? [lower] : []), ...(upper > 1.25 ? [upper] : [])].map(value => ({ value, label: f(value, 3) }))} references={[{ value: 0 }, { value: 1 }]} series={[{ points: [[0, result.rows[0].before], ...result.rows.map(row => [row.index + 1, row.state])], colour: mcColours[0], dots: true }]}>{({ x, y }) => result.rows.map(row => row.accept ? <McArrow key={row.index} x1={x(row.index + 1)} y1={y(row.before)} x2={x(row.index + 1)} y2={y(row.proposal)} colour={mcColours[1]} width={1.5} /> : <g key={row.index}><line x1={x(row.index + 1)} y1={y(row.before)} x2={x(row.index + 1)} y2={y(row.proposal)} stroke={mcRose} strokeDasharray="3 3" /><McCross x={x(row.index + 1)} y={y(row.proposal)} size={4} /></g>)}</McPlot>;
}
function TraceTable({ result }) {
  return <McTable label="Values: every transition, including support violations and rejected repeats" columns={['Step', 'Old θ', 'Proposed θ', 'log ratio', 'Uniform', 'Accepted?', 'Retained θ']} rows={result.rows.map(row => [row.index + 1, f(row.before), f(row.proposal), f(row.logRatio), f(row.uniform), row.accept ? 'yes' : 'no', f(row.state)])} />;
}
export function TraceReadingLab() {
  const [scale, setScale] = useState(.12);
  const [count, setCount] = useState(80);
  const result = useMemo(() => metropolisTrace({ scale, iterations: count }), [scale, count]);
  return <FlowLab id="mc-M21" label="Fixed-target complete Metropolis trace"><McFigure id="M21"><TraceDrawing result={result} /></McFigure><FlowControls><FlowChoice label="Proposal scale" value={scale} options={[[.01, '.01'], [.12, '.12'], [.5, '.50']]} onChange={setScale} /><FlowSlider name="Transition prefix" value={count} min={1} max={200} step={1} onChange={setCount} /><button type="button" onClick={() => { setScale(.12); setCount(80); }}>Reset</button></FlowControls><FlowReadout><strong>{result.accepted}</strong> of <strong>{count}</strong> proposals were accepted (<strong>{f(result.acceptanceRate)}</strong>). Amber is the retained trace; cyan arrows accept and rose crosses reject. High acceptance alone does not establish useful exploration.</FlowReadout><TraceTable result={result} /></FlowLab>;
}
export function OneStepDrawing({ step = .2 }) {
  const next = leapfrog(1, .7, step);
  const points = [[1, .7], [1, next.halfMomentum], [next.position, next.halfMomentum], [next.position, next.momentum]];
    return <McPlot label="Half-kick, drift, half-kick in phase space" xDomain={[.9, 1.3]} yDomain={[.1, .8]} xLabel="position q" yLabel="momentum r" series={[{ points, dots: true, colour: '#aaa', width: 1 }]}>{({ x, y }) => <>{points.slice(1).map((point, index) => <McArrow key={index} x1={x(points[index][0])} y1={y(points[index][1])} x2={x(point[0])} y2={y(point[1])} colour={mcColours[index]} width={3} />)}{step >= .2 && points.slice(1).map((point, index) => { const midX = (x(points[index][0]) + x(point[0])) / 2, midY = (y(points[index][1]) + y(point[1])) / 2; return <McLabel key={`l${index}`} x={midX + (index === 1 ? 0 : 12)} y={midY + (index === 1 ? -12 : 6)} anchor={index === 1 ? 'middle' : 'start'} colour={mcColours[index]}>{index + 1}</McLabel>; })}<McLabel x={x(1) + 10} y={y(.7) - 8} colour="#ddd">start</McLabel></>}</McPlot>;
}
function OneStepTable({ step }) {
  const next = leapfrog(1, .7, step);
  const points = [[1, .7], [1, next.halfMomentum], [next.position, next.halfMomentum], [next.position, next.momentum]];
  return <McTable label="Values: all substeps and energy" columns={['State', 'q', 'r', 'H']} rows={points.map((point, index) => [['start', 'half-kick', 'drift', 'half-kick'][index], f(point[0]), f(point[1]), f(harmonicEnergy(...point))])} />;
}
export function OneStepReadingLab() {
  const [step, setStep] = useState(.2);
  const next = leapfrog(1, .7, step);
  return <FlowLab id="mc-M28" label="One exposed leapfrog step"><McFigure id="M28" caption="Arrow 1 (amber) is the first half kick, arrow 2 (cyan) the drift and arrow 3 (pale) the final half kick; the grey dots are the four states they connect."><OneStepDrawing step={step} /></McFigure><FlowControls><FlowSlider name="Step ε" value={step} min={0} max={.5} step={.05} onChange={setStep} /><button type="button" onClick={() => setStep(.2)}>Reset</button></FlowControls><FlowReadout>The step reaches <strong>q={f(next.position)}, r={f(next.momentum)}</strong>; ΔH is <strong>{f(harmonicEnergy(next.position, next.momentum) - .745)}</strong>. At ε=0 every substep is the initial state.</FlowReadout><OneStepTable step={step} /></FlowLab>;
}
// Symmetric-log energy-error axis: linear within ±10⁻⁹, logarithmic beyond.
const symlog = value => Math.sign(value) * Math.log10(1 + Math.abs(value) / 1e-9);
const energyTicks = [0, 1e-3, -1e-3, 1e6, -1e6, 1e18, -1e18, 1e36, -1e36].map(value => ({ value, label: value === 0 ? '0' : `${value < 0 ? '−' : ''}10${String(Math.round(Math.log10(Math.abs(value)))).replace('-', '⁻').split('').map(digit => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit] || digit).join('')}` }));
export function PhaseDrawing({ path }) {
  const orbit = Array.from({ length: 129 }, (_, index) => { const point = exactHarmonic(1, .7, index * 2 * Math.PI / 128); return [point.position, point.momentum]; });
  return <><McPlot label="Fixed-scale phase path and exact energy contour" xDomain={[-2, 2]} yDomain={[-2, 2]} xLabel="q (fixed scale)" yLabel="r (fixed scale)" square series={[{ points: orbit, colour: '#999', dash: '4 4' }, { points: path.rows.map(row => [row.position, row.momentum]), dots: true, colour: mcColours[0] }]}>{({ x, y }) => path.rows.filter(row => Math.abs(row.position) > 2 || Math.abs(row.momentum) > 2).map(row => {
      const clampX = Math.max(-1.93, Math.min(1.93, row.position)), clampY = Math.max(-1.93, Math.min(1.93, row.momentum));
      const angle = Math.atan2(-(row.momentum - clampY), row.position - clampX);
      const cx = x(clampX), cy = y(clampY), size = 8;
      const tip = [cx + size * Math.cos(angle), cy + size * Math.sin(angle)];
      const base = [angle + 2.5, angle - 2.5].map(item => [cx + size * Math.cos(item), cy + size * Math.sin(item)]);
      return <polygon key={row.index} points={[tip, ...base].map(point => point.join(',')).join(' ')} fill="none" stroke={mcColours[0]} strokeWidth={1.5} />;
    })}</McPlot>
    <McPlot label="Energy error at every requested step on a symmetric-log axis" xDomain={[0, Math.max(1, path.rows.length - 1)]} yDomain={[-1e36, 1e36]} yTransform={symlog} height={400} yTicks={energyTicks} xLabel="requested step 0–L" yLabel="ΔH (symmetric log scale)" references={[{ value: 0 }]} series={[{ points: path.rows.map(row => [row.index, row.energyError]), dots: true }]} /></>;
}
function PhaseTable({ path }) {
  return <McTable label="Values: entire requested trajectory; no unstable rows removed" columns={['Step', 'q', 'r', 'H', 'ΔH']} rows={path.rows.map(row => [row.index, f(row.position), f(row.momentum), f(row.energy), f(row.energyError)])} />;
}
export function PhaseReadingLab() {
  const [step, setStep] = useState(.2);
  const [count, setCount] = useState(16);
  const path = useMemo(() => completeHarmonicPath(step, count), [step, count]);
  const outside = path.rows.filter(row => Math.abs(row.position) > 2 || Math.abs(row.momentum) > 2).length;
  return <FlowLab id="mc-M32" label="Fixed-axis complete Hamiltonian trajectory"><McFigure id="M32"><PhaseDrawing path={path} /></McFigure><FlowControls><FlowSlider name="Step ε" value={step} min={.05} max={2.5} step={.05} onChange={setStep} /><FlowSlider name="Steps L" value={count} min={1} max={32} step={1} onChange={setCount} /><button type="button" onClick={() => { setStep(.2); setCount(16); }}>Reset</button></FlowControls><FlowReadout>The <strong>{count}</strong>-step proposal has ΔH=<strong>{f(path.rows.at(-1).energyError)}</strong> and acceptance probability {path.acceptance === 0 ? <><strong>exp(−{f(path.rows.at(-1).energyError, 3)})</strong>, which underflows to 0</> : <strong>{f(path.acceptance)}</strong>}. States beyond the fixed ±2 phase view: <strong>{outside}</strong> of <strong>{path.rows.length}</strong>, each drawn as a hollow triangle on the border pointing toward it.</FlowReadout><PhaseTable path={path} /></FlowLab>;
}
export function NutsDrawing({ construction, round }) {
  const snapshot = construction.snapshots[round];
  const nodes = construction.nodes.filter(node => node.round <= round);
  const leaves = nodes.filter(node => node.depth === 0);
  const pool = new Set(snapshot.candidates.map(state => state.id));
  const ordered = [construction.initial, ...snapshot.explored].sort((a, b) => a.time - b.time);
  // Height follows the deepest call of the whole construction, so stepping rounds keeps one frame.
  const base = 60 + Math.max(1, ...construction.nodes.map(node => node.depth)) * 48;
  return <><McScene label="Recursive call tree; leaf IDs continue into the phase path" width={640} height={base + 115} compactWidth={420} compactHeight={base + 140}>{({ width, compact }) => {
    const spacing = Math.min(72, (width - 90) / Math.max(leaves.length, 1));
    const stagger = spacing < 32;
    const positions = new Map();
    leaves.forEach((node, index) => positions.set(node.id, { x: 50 + spacing / 2 + index * spacing, y: base }));
    const positionNode = node => {
      if (positions.has(node.id)) return positions.get(node.id);
      const children = node.children.map(id => positionNode(nodes.find(item => item.id === id)));
      const position = { x: children.reduce((sum, child) => sum + child.x, 0) / children.length, y: base - node.depth * 48 };
      positions.set(node.id, position);
      return position;
    };
    nodes.forEach(positionNode);
    // Call ids: the first spot above the node, on the side away from its parent edge, whose box meets no edge and no earlier id.
    const edges = nodes.flatMap(node => node.children.map(id => [positions.get(node.id), positions.get(id)]));
    const crosses = (box, [a, b]) => { let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y; for (const [p, q] of [[-dx, a.x - box.x0], [dx, box.x1 - a.x], [-dy, a.y - box.y0], [dy, box.y1 - a.y]]) { if (p === 0) { if (q < 0) return false; continue; } const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } return true; };
    const placed = [], idSpot = new Map();
    [...nodes].filter(node => node.depth > 0).sort((a, b) => b.depth - a.depth).forEach(node => {
      const position = positions.get(node.id), parent = nodes.find(item => item.children.includes(node.id)), side = parent ? Math.sign(position.x - positions.get(parent.id).x) || 1 : 0;
      const width = String(node.id).length * (compact ? 10 : 9.5) + 4;
      const boxAt = ([dx, dy, anchor]) => { const x = position.x + dx, left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x; return { x0: left - 1, x1: left + width + 1, y0: position.y + dy - 14, y1: position.y + dy + 4 }; };
      const anchor = side < 0 ? 'end' : side > 0 ? 'start' : 'middle';
      // Every spot touches its node: above it, beside it at its own height on the outer side, or higher above it; a raised id gets a short leader down to its node.
      const options = [[side * 4, -13, anchor], [side ? side * 12 : 12, 5, side ? anchor : 'start'], [side * 4, -32, anchor], [side ? side * 12 : -12, -6, side ? anchor : 'end'], [-side * 4, -32, side ? (side < 0 ? 'start' : 'end') : 'middle']];
      const spot = options.find(option => { const box = boxAt(option); return !placed.some(o => box.x0 < o.x1 && o.x0 < box.x1 && box.y0 < o.y1 && o.y0 < box.y1) && !edges.some(edge => crosses(box, edge)); }) || options[0];
      placed.push(boxAt(spot)); idSpot.set(node.id, spot);
    });
    return <>{round === 0 && <><circle cx={90} cy={base - 20} r={10} fill={mcColours[0]} /><McLabel x={90} y={base + 15} anchor="middle">s0</McLabel><McLabel x={120} y={base - 15}>start only; no call yet</McLabel></>}
      {/* Edges run node to node. A call's id sits above it on the side away from its parent edge; a leaf's id sits below it, above its state. */}
      {nodes.map(node => { const position = positions.get(node.id); return <g key={`e${node.id}`}>{node.children.map(id => { const child = positions.get(id); return <line key={id} x1={position.x} y1={position.y} x2={child.x} y2={child.y} stroke={node.keepBuilding ? '#aaa' : mcRose} strokeDasharray={node.keepBuilding ? undefined : '5 4'} />; })}</g>; })}
      {nodes.map(node => { const position = positions.get(node.id); const leafIndex = leaves.indexOf(node); return <g key={node.id}><circle cx={position.x} cy={position.y} r={7} fill={node.depth === 0 ? pool.has(node.state) ? mcColours[0] : mcRose : mcColours[1]} />{node.depth > 0 && idSpot.get(node.id)[1] < -20 && <line x1={position.x + (idSpot.get(node.id)[2] === 'end' ? -3 : idSpot.get(node.id)[2] === 'start' ? 3 : 0)} y1={position.y - 26} x2={position.x + (idSpot.get(node.id)[2] === 'end' ? -3 : idSpot.get(node.id)[2] === 'start' ? 3 : 0)} y2={position.y - 8} stroke="#8fa7b3" strokeWidth="1" />}{node.depth > 0 && <McLabel x={position.x + idSpot.get(node.id)[0]} y={position.y + idSpot.get(node.id)[1]} anchor={idSpot.get(node.id)[2]}>{node.id}</McLabel>}{node.depth === 0 && !stagger && <McLabel x={position.x} y={position.y + 27} anchor="middle">{node.id}</McLabel>}{node.state && <McLabel x={position.x} y={position.y + 27 + (stagger ? (leafIndex % 2 ? 18 : 0) : 20)} anchor="middle" colour={pool.has(node.state) ? mcColours[0] : mcRose}>{node.state}</McLabel>}</g>; })}
      <McLabel x={15} y={base + 95}>amber leaf: in final pool; rose: excluded</McLabel>{compact ? <McLabel x={15} y={base + 122}>cyan: recursive call</McLabel> : <McLabel x={440} y={base + 95}>cyan: recursive call</McLabel>}</>;
  }}</McScene><McPlot label="Ordered signed-time phase leaves from the same construction" xDomain={[-2, 2]} yDomain={[-2, 2]} xLabel="position q" yLabel="momentum r" square series={[{ points: ordered.map(state => [state.position, state.momentum]), dots: true, colour: '#aaa', width: 1 }]}>{({ x, y, left, right, top, bottom }) => {
      const points = ordered.map(state => ({ state, x: x(state.position), y: y(state.momentum) }));
      const placed = [];
      return points.map(point => {
        const labelWidth = point.state.id.length * 9 + 10;
        const candidates = [-18, 26, -44, 52].map(offset => ({ x: point.x, y: point.y + offset }));
        for (let laneY = top + 20; laneY <= bottom - 8; laneY += 22) {
          for (let laneX = left + 24; laneX <= right - 24; laneX += 30) candidates.push({ x: laneX, y: laneY });
        }
        candidates.sort((a, b) => (a.x - point.x) ** 2 + (a.y - 5 - point.y) ** 2 - ((b.x - point.x) ** 2 + (b.y - 5 - point.y) ** 2));
        const boxFor = candidate => ({ left: candidate.x - labelWidth / 2, right: candidate.x + labelWidth / 2, top: candidate.y - 16, bottom: candidate.y + 6 });
        const candidate = candidates.find(item => {
          const box = boxFor(item);
          return box.left >= left + 2 && box.right <= right - 2 && box.top >= top + 2 && box.bottom <= bottom - 2
            && !placed.some(other => box.left < other.right + 3 && box.right > other.left - 3 && box.top < other.bottom + 3 && box.bottom > other.top - 3)
            && !points.some(other => other.x > box.left - 4 && other.x < box.right + 4 && other.y > box.top - 4 && other.y < box.bottom + 4);
        }) || { x: point.x, y: point.y - 12 };
        placed.push(boxFor(candidate));
        const dx = candidate.x - point.x, dy = candidate.y - 5 - point.y;
        const inset = Math.min((labelWidth / 2) / Math.max(Math.abs(dx), 1e-9), 11 / Math.max(Math.abs(dy), 1e-9));
        const colour = pool.has(point.state.id) ? mcColours[0] : mcRose;
        return <g key={point.state.id}><circle cx={point.x} cy={point.y} r={4} fill={colour} /><line x1={point.x} y1={point.y} x2={candidate.x - inset * dx} y2={candidate.y - 5 - inset * dy} stroke={colour} strokeWidth={.8} /><McLabel x={candidate.x} y={candidate.y} anchor="middle" colour={colour}>{point.state.id}</McLabel></g>;
      });
    }}</McPlot></>;
}
export function NutsTables({ construction, round }) {
  const snapshot = construction.snapshots[round];
  const pool = new Set(snapshot.candidates.map(state => state.id));
  return <><McTable label="Values: every initial or attempted leaf and current pool membership" columns={['Leaf', 'Signed time', 'q', 'r', 'On slice?', 'Energy valid?', 'In pool?']} rows={[construction.initial, ...snapshot.explored].map(state => [state.id, state.time, f(state.position), f(state.momentum), state.id === 's0' || state.onSlice ? 'yes' : 'no', state.id === 's0' || state.validEnergy ? 'yes' : 'no', pool.has(state.id) ? 'yes' : 'no'])} /><McTable label="Values: every completed construction round" columns={['Round', 'Direction', 'Attempted new leaves', 'Pool count', 'Stop reason']} rows={construction.snapshots.slice(0, round + 1).map(state => [state.depth, state.depth ? state.direction : '—', state.newStates, state.candidates.length, state.stopReason])} /></>;
}
export function NutsReadingLab() {
  const construction = useMemo(() => nutsConstruction(), []);
  const initialRound = Math.min(3, construction.snapshots.length - 1);
  const [round, setRound] = useState(initialRound);
  const current = construction.snapshots[round];
  return <FlowLab id="mc-M43" label="Inspect the completed NUTS construction"><McFigure id="M43"><NutsDrawing construction={construction} round={round} /></McFigure><FlowControls><FlowSlider name="Completed round" value={round} min={0} max={construction.snapshots.length - 1} step={1} onChange={setRound} /><button type="button" onClick={() => setRound(initialRound)}>Reset</button></FlowControls><FlowReadout>Round <strong>{round}</strong> has attempted <strong>{current.explored.length}</strong> leaves and retains <strong>{current.candidates.length}</strong> eligible pool states. Status: <strong>{current.stopReason}</strong>.</FlowReadout><NutsTables construction={construction} round={round} /></FlowLab>;
}
export function CorrelationDrawing({ correlation = .8 }) {
  const states = twoStateTrace({ correlation });
  return <><McPlot label="One stationary-start two-state realization" xDomain={[1, 100]} yDomain={[0, 1]} xLabel="transition (100 fixed)" yLabel="h(state)" series={[{ points: states.map((state, index) => [index + 1, state]), dots: true }]} /><McPlot label="Exact function autocorrelation" xDomain={[0, 20]} yDomain={[-1, 1]} xLabel="lag k" yLabel="ρᵏ" references={[{ value: 0 }]} series={[{ points: Array.from({ length: 21 }, (_, lag) => [lag, correlation ** lag]), dots: true, colour: mcColours[1] }]} /></>;
}
function CorrelationTables({ correlation }) {
  const states = twoStateTrace({ correlation });
  const precision = stationaryMeanVariance(100, correlation);
  return <><McTable label="Values: all 100 retained state values" columns={['Transition', 'h(state)']} rows={states.map((state, index) => [index + 1, state])} /><McTable label="Values: exact finite precision, conditional on stationary initialization" columns={['N', 'ρ', 'Var(mean)', 'MCSE', 'Equivalent iid count']} rows={[[100, f(correlation), f(precision.variance), f(precision.mcse), f(precision.equivalentIID)]]} /></>;
}
export function CorrelationReadingLab() {
  const [correlation, setCorrelation] = useState(.8);
  const precision = stationaryMeanVariance(100, correlation);
  return <FlowLab id="mc-M48" label="Finite stationary precision and negative correlation"><McFigure id="M48"><CorrelationDrawing correlation={correlation} /></McFigure><FlowControls><FlowSlider name="Lag-one correlation ρ" value={correlation} min={-.9} max={.9} step={.1} onChange={setCorrelation} /><button type="button" onClick={() => setCorrelation(.8)}>Reset</button></FlowControls><FlowReadout>Exact finite MCSE is <strong>{f(precision.mcse)}</strong>, equivalent to <strong>{f(precision.equivalentIID)}</strong> iid contributions for this function. These are analytic quantities, not estimates from the displayed realization.</FlowReadout><CorrelationTables correlation={correlation} /></FlowLab>;
}
