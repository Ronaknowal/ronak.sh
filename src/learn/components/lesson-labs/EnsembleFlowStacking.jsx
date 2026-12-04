import { ensembleNumber, oofOwnershipState } from '../../data/ensemble-methods-models.js';
import { ensembleProductNumber } from '../../data/ensemble-combination-flow-models.js';
import { EnsembleFitTable, EnsembleFlowFigure, EnsembleFlowCanvas } from './EnsembleFlowCombination.jsx';
import { EnsembleQuantity } from './EnsembleFlowControls.jsx';
import { CombinerMatrixEntry, useStackingOwnership, useEditedCombiner } from './EnsembleFlowStackingControls.jsx';
import './ensemble-flow-stacking.css';

// §7 members: the saved line keeps its teal from §1; the neighbour is rose.
const lineHue = '#7fc9ba';
const neighbourHue = '#db96af';
const memberHues = ['#7fc9ba', '#b2b7e1', '#db96af', '#80b3e8', '#d8aece'];
const mix = '#e8bb60';
const fitGrey = '#4a4a53';
const id = index => String.fromCharCode(65 + index);
const names = indices => indices.map(id).join(', ');
const number = value => Number.isFinite(value) && Math.abs(value) >= 1e7 ? value.toExponential(5) : ensembleNumber(value, 8);
const completeHonest = oofOwnershipState('honest', 3, 2.5);
const minus = text => text.replace(/(^|[\s[(,=])-(?=\d|\.)/g, '$1−');

function Box({ x, y, width, title, lines = [], color = '#bdbdc5', dashed = false }) {
  return <g>
    <rect x={x} y={y} width={width} height={34 + lines.length * 24} fill="#17171b" stroke={color} strokeDasharray={dashed ? '5 4' : undefined} />
    <text x={x + 10} y={y + 23} fill={color}>{title}</text>
    {lines.map((line, index) => <text key={index} x={x + 10} y={y + 47 + index * 24}>{line}</text>)}
  </g>;
}

function Arrow({ d, color = '#92929b', dashed = false, end }) {
  const [x, y, direction] = end;
  const head = direction === 'down' ? `M${x - 4},${y - 6} L${x},${y} L${x + 4},${y - 6}`
    : direction === 'left' ? `M${x + 6},${y - 4} L${x},${y} L${x + 6},${y + 4}`
      : `M${x - 6},${y - 4} L${x},${y} L${x - 6},${y + 4}`;
  return <g stroke={color} fill="none">
    <path d={d} strokeDasharray={dashed ? '5 4' : undefined} />
    <path d={head} />
  </g>;
}

const foldX = fold => 46 + fold * 42;
const rowY = row => 96 + row * 40;

export function OwnershipGridFigure() {
  const state = useStackingOwnership();
  const trace = state.trace;
  const completed = state.completed;
  const pX = [226, 296];
  const done = completed === 3;
  const bottom = rowY(5) + 22;
  return <EnsembleFlowFigure job="D24" title="Each row is held in exactly one fold; that fold's fresh fits write the row's cells of P">
    <EnsembleFlowCanvas title={`Six rows by three folds; ${completed} of 3 folds have written their held rows into P`} width={420} height={done ? bottom + 140 : bottom + 96}>
      <text x={106} y={34} textAnchor="middle">folds</text>
      {[0, 1, 2].map(fold => <text key={fold} x={foldX(fold) + 18} y={62} textAnchor="middle">{fold + 1}</text>)}
      <text x={291} y={34} textAnchor="middle">P, out of fold</text>
      <text x={256} y={62} textAnchor="middle" fill={neighbourHue}>neighbour</text>
      <text x={326} y={62} textAnchor="middle" fill={lineHue}>line</text>
      <text x={388} y={62} textAnchor="middle">y</text>
      {trace.stages.map((stage, fold) => stage.held.map(row => fold < completed ? <path key={row}
        d={`M${foldX(fold) + 36},${rowY(row)} H${foldX(fold) + 39} V${rowY(row) + 20} H214 V${rowY(row)} H222`} stroke={mix} fill="none" /> : null))}
      {trace.stages.map((stage, fold) => stage.held.map(row => fold < completed ? <path key={`head-${row}`}
        d={`M216,${rowY(row) - 4} L222,${rowY(row)} L216,${rowY(row) + 4}`} stroke={mix} fill="none" /> : null))}
      {state.rows.map((source, row) => <g key={source.id}>
        <text x={16} y={rowY(row) + 6}>{source.id}</text>
        {trace.stages.map((stage, fold) => {
          const held = stage.held.includes(row);
          const pending = fold >= completed;
          return <rect key={fold} x={foldX(fold)} y={rowY(row) - 14} width={36} height={28}
            fill={held ? 'none' : fitGrey} fillOpacity={pending ? .45 : 1}
            stroke={held ? mix : '#6a6a73'} strokeWidth={held ? 2 : 1} strokeDasharray={held && pending ? '4 3' : undefined} />;
        })}
        {[0, 1].map(member => {
          const value = trace.matrix[row][member];
          return <g key={member}>
            <rect x={pX[member]} y={rowY(row) - 14} width={60} height={28} fill="#17171b"
              stroke={value === null ? '#55555e' : member ? lineHue : neighbourHue} strokeDasharray={value === null ? '3 3' : undefined} />
            <text x={pX[member] + 30} y={rowY(row) + 6} textAnchor="middle" fill={value === null ? '#92929b' : '#ededf0'}>{value === null ? '—' : minus(number(value))}</text>
          </g>;
        })}
        <text x={388} y={rowY(row) + 6} textAnchor="middle">{source.y}</text>
      </g>)}
      <rect x={366} y={rowY(0) - 20} width={44} height={rowY(5) - rowY(0) + 40} fill="none" stroke="#a5a5ae" strokeDasharray="5 4" />
      <text x={16} y={bottom + 28}>grey: fit rows · amber: held rows</text>
      <text x={404} y={bottom + 56} textAnchor="end">y teaches only the combiner</text>
      {done && <>
        <path d={`M320,${bottom + 64} V${bottom + 80}`} stroke={mix} fill="none" />
        <path d={`M316,${bottom + 74} L320,${bottom + 80} L324,${bottom + 74}`} stroke={mix} fill="none" />
        <rect x={16} y={bottom + 82} width={394} height={52} fill="#17171b" stroke={mix} />
        <text x={28} y={bottom + 114} fill={mix}>fit on P and y: w = {number(trace.weightNearest)} neighbour</text>
      </>}
      {!done && <text x={16} y={bottom + 84} fill="#a5a5ae">the combiner waits for every row</text>}
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <button type="button" disabled={completed === 0} onClick={() => state.setCompleted(completed - 1)}>Back one fold</button>
      <button type="button" disabled={completed === 3} onClick={() => state.setCompleted(completed + 1)}>Fill the next fold</button>
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">{completed === 0 ? 'No fold has run yet, so every cell of P is unavailable (—), not zero.' : (() => {
      const fold = trace.stages[completed - 1];
      return minus(`Fold ${completed} fits fresh copies of both bases on ${names(fold.train)} only: the line is ${number(fold.line.intercept)} + ${number(fold.line.slope)}x. It then reads the held features: ${fold.held.map((row, position) => `${id(row)} at x=${row} gives [${fold.predictions[position].map(number).join(', ')}]`).join('; ')}. ${completed * 2} of 6 rows are filled.`);
    })()}</p>
  </EnsembleFlowFigure>;
}

export function StackingSystemFigure() {
  const node = (x, y, title, line, color) => <Box x={x} y={y} width={186} title={title} lines={line ? [line] : []} color={color} />;
  return <EnsembleFlowFigure job="D24-system" title="Fitting a stack uses targets in two places; serving it uses none">
    <EnsembleFlowCanvas title="Training lane: rows, fold fits, out-of-fold matrix, meta fit, saved weight. Serving lane: query, full-refit bases, outputs, weighted sum, forecast" width={420} height={524}>
      <text x={109} y={24} textAnchor="middle">fit</text>
      <text x={311} y={24} textAnchor="middle">serve</text>
      {node(16, 40, 'training rows', 'x and y, A–F')}
      {node(16, 136, 'fold fits, K = 3', 'each omits its y', '#a5a5ae')}
      {node(16, 232, 'OOF matrix P', '6 rows × 2 bases', mix)}
      {node(16, 328, 'meta fit', 'on P and y', mix)}
      {node(16, 424, 'saved weight w', null, mix)}
      {node(218, 40, 'query x', 'no target')}
      {node(218, 136, 'full-refit bases', 'fit on A–F')}
      {node(218, 232, 'base outputs', 'neighbour, line')}
      {node(218, 328, '× saved w, add', null, mix)}
      {node(218, 424, 'forecast', null, mix)}
      <Arrow d="M109,98 V134" dashed color={mix} end={[109, 134, 'down']} />
      <Arrow d="M109,194 V230" end={[109, 230, 'down']} />
      <Arrow d="M109,290 V326" end={[109, 326, 'down']} />
      <Arrow d="M109,362 V422" end={[109, 422, 'down']} />
      <Arrow d="M16,70 H8 V345 H14" dashed color={mix} end={[14, 345, 'right']} />
      <Arrow d="M202,70 H210 V160 H216" dashed color={mix} end={[216, 160, 'right']} />
      <Arrow d="M311,98 V134" end={[311, 134, 'down']} />
      <Arrow d="M311,194 V230" end={[311, 230, 'down']} />
      <Arrow d="M311,290 V326" end={[311, 326, 'down']} />
      <Arrow d="M311,362 V422" end={[311, 422, 'down']} />
      <Arrow d="M202,441 H210 V345 H216" color={mix} end={[216, 345, 'right']} />
      <text x={16} y={492}>dashed amber: carries targets y</text>
      <text x={16} y={516}>w crosses over; the fold fits stay behind</text>
    </EnsembleFlowCanvas>
  </EnsembleFlowFigure>;
}

export function MemorizationContrastFigure() {
  const state = useStackingOwnership();
  const leaked = oofOwnershipState('leaky', 3, state.query).weightNearest;
  const honest = state.honest.weightNearest;
  const px = weight => 40 + weight * 340;
  return <EnsembleFlowFigure job="D26" title="The same target-copying neighbour needs a different provenance interpretation">
    <EnsembleFitTable label="Out-of-fold neighbour forecasts beside in-sample target-copy forecasts">
      <table><caption>The six rows stay fixed; only the provenance of the neighbour column changes</caption>
        <thead><tr><th>Row / target</th><th>Out-of-fold neighbour</th><th>In-sample neighbour</th><th>Current residual</th></tr></thead>
        <tbody>{state.rows.map((source, index) => <tr key={source.id}>
          <th scope="row">{source.id} / {source.y}</th><td>{state.honest.matrix[index][0]}</td><td>{source.y}</td>
          <td>{number(state.full.matrix[index][0] - source.y)}</td>
        </tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <EnsembleFlowCanvas title="The neighbour weight learned from out-of-fold predictions and from in-sample predictions on one 0 to 1 scale" width={420} height={156}>
      <text x={16} y={24}>neighbour weight learned from P</text>
      <line x1={40} x2={380} y1={96} y2={96} stroke="#92929b" />
      {[0, .5, 1].map(tick => <g key={tick}><line x1={px(tick)} x2={px(tick)} y1={96} y2={104} stroke="#92929b" /><text x={px(tick)} y={126} textAnchor="middle">{tick}</text></g>)}
      {[['out of fold', honest, 'honest'], ['in-sample', leaked, 'leaky']].map(([label, weight, mode]) => {
        const active = state.mode === mode;
        return <g key={mode}>
          <path d={`M${px(weight) - 8},${active ? 72 : 76} L${px(weight) + 8},${active ? 72 : 76} L${px(weight)},90 Z`} fill={active ? mix : '#6a6a73'} />
          <text x={px(weight)} y={60} textAnchor={weight > .8 ? 'end' : 'start'} dx={weight > .8 ? 8 : -8} fill={active ? mix : '#a5a5ae'}>{label} {number(weight)}</text>
        </g>;
      })}
      <text x={16} y={150}>amber: the mode used below</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Neighbour column<select value={state.mode} onChange={event => state.setMode(event.target.value)}>
        <option value="honest">Out-of-fold predictions</option><option value="leaky">In-sample predictions (wrong)</option>
      </select></label>
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">The current matrix learns neighbour weight {number(state.full.weightNearest)} with meta-training MSE {number(state.full.trainMse)}.
      {state.mode === 'leaky' ? ' Its in-sample neighbour column copies the targets, so zero error and weight 1 say nothing about unseen rows.' : ' Every cell came from a fit that excluded that row’s target.'}{' '}
      The saved rule below uses this weight.</p>
  </EnsembleFlowFigure>;
}

export function FullRefitInferenceFigure() {
  const state = useStackingOwnership();
  const current = state.full;
  const weight = current.weightNearest;
  const selected = state.rows.reduce((best, source, index) => Math.abs(source.x - state.query) < Math.abs(state.rows[best].x - state.query) ? index : best, 0);
  return <EnsembleFlowFigure job="D27" title="Read full-training saved bases and the already learned combining weight">
    <EnsembleFlowCanvas title="Full six-row neighbour and line read a new query, are multiplied by the saved weights and added" width={420} height={430}>
      <Box x={126} y={16} width={168} title={`query x = ${number(state.query)}`} />
      <Arrow d="M180,50 V70 H110 V96" end={[110, 96, 'down']} />
      <Arrow d="M240,50 V70 H310 V96" end={[310, 96, 'down']} />
      <Box x={16} y={98} width={188} title="full neighbour" color={neighbourHue} lines={[`nearest: row ${id(selected)}`, `distance ${number(Math.abs(selected - state.query))}`, `reads y = ${number(current.nearest)}`]} />
      <Box x={216} y={98} width={188} title="full line" color={lineHue} lines={[`${number(current.fullLine.slope)} × ${number(state.query)}`, `+ ${number(current.fullLine.intercept)}`, `= ${number(current.linear)}`]} />
      <Arrow d="M110,204 V236" color={neighbourHue} end={[110, 236, 'down']} />
      <Arrow d="M310,204 V236" color={lineHue} end={[310, 236, 'down']} />
      <Box x={16} y={238} width={188} title={`× w ${number(weight)}`} color={neighbourHue} lines={[`= ${number(weight * current.nearest)}`]} />
      <Box x={216} y={238} width={188} title={`× (1 − w) ${number(1 - weight)}`} color={lineHue} lines={[`= ${number((1 - weight) * current.linear)}`]} />
      <Arrow d="M110,296 V318 H200 V340" color={neighbourHue} end={[200, 340, 'down']} />
      <Arrow d="M310,296 V318 H220 V340" color={lineHue} end={[220, 340, 'down']} />
      <Box x={86} y={342} width={248} title="add" color={mix} lines={[`forecast ${number(current.ensemble)}`]} />
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <EnsembleQuantity label="Query x" value={state.query} onChange={state.setQuery} min={0} max={5} step={.1} revision={state.revision} />
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">Neighbour {number(current.nearest)} and line {number(current.linear)} combine to {number(current.ensemble)} under the saved {state.mode === 'honest' ? 'out-of-fold' : 'in-sample'} weight.
      Equally near rows go to the earlier row. Neither the query's later target nor the fold trace above is an input.</p>
  </EnsembleFlowFigure>;
}

export function GeneralCombinerFitFigure() {
  const state = useEditedCombiner();
  const count = state.weights.length;
  const first = state.rows[0];
  const gradientProducts = state.rows.map(row => row.forecasts.map(value => value * row.residual));
  const sums = state.weights.map((_, member) => gradientProducts.reduce((sum, row) => sum + row[member], 0));
  const lineY = member => 56 + member * 32;
  const busBottom = lineY(count - 1) + 20;
  return <EnsembleFlowFigure job="D28" title="Each row sends a weighted prediction forward and derivative products back">
    <EnsembleFlowCanvas title="Row 1: each forecast times its coefficient, the sum, and the residual" width={420} height={busBottom + 112}>
      <text x={16} y={24}>Row {first.id} forward · {state.status === 'converged' ? 'fitted w' : 'current w'}</text>
      {first.forecasts.map((value, member) => <g key={member}>
        <text x={16} y={lineY(member)} fill={memberHues[member]}>{id(member)}: {number(value)} × {number(state.weights[member])}</text>
        <path d={`M300,${lineY(member) - 5} H330`} stroke={memberHues[member]} fill="none" />
      </g>)}
      <path d={`M330,${lineY(0) - 5} V${busBottom}`} stroke={mix} fill="none" />
      <circle cx={330} cy={busBottom + 14} r={13} fill="#17171b" stroke={mix} />
      <text x={330} y={busBottom + 20} textAnchor="middle" fill={mix}>Σ</text>
      <text x={16} y={busBottom + 56}>Pw = {number(first.prediction)}</text>
      <text x={16} y={busBottom + 86} fill={mix}>r = Pw − y = {number(first.residual)}</text>
    </EnsembleFlowCanvas>
    <div className="ensemble-flow-controls">
      <label>Constraint<select value={state.constraint} onChange={event => state.setConstraint(event.target.value)}>
        <option value="simplex">Simplex: nonnegative, sum 1</option><option value="nonnegative">Nonnegative only</option><option value="unrestricted">Unrestricted ridge</option>
      </select></label>
      <EnsembleQuantity label="Ridge strength λ" value={state.strength} onChange={state.setStrength} min={0} max={10} step={.1} revision={state.revision} />
      <CombinerMatrixEntry problem={state.problem} onChange={state.setProblem} revision={state.revision} />
      <button type="button" onClick={state.reset}>Reset</button>
    </div>
    <p aria-live="polite">Status: {state.status}. {state.message} Coefficients [{state.weights.map(number).join(', ')}] sum to {number(state.weights.reduce((a, b) => a + b, 0))};
      objective {number(state.objective)}; projected-gradient residual {number(state.mapping)}, stationarity {number(state.stationarity)},
      feasibility {number(state.feasibility)}; {state.iteration} steps. {state.uniqueness}.
      {state.residualScale !== 0 && state.scaledResidualSquares !== 0 && state.objective === 0 && <>
        {' '}The positive residual objective {ensembleProductNumber([state.residualScale, state.residualScale, state.scaledResidualSquares], 6)} is below the smallest floating-point product.
      </>}{' '}
      Editing P, y or the constraint refits only this combiner; no base model is refitted. Each matrix line holds 2–5 member forecasts separated by commas, then =&gt; and the target; 1–20 lines, values within ±10⁶.</p>
    <p>{state.constraint === 'simplex' ? 'At a simplex optimum the active coefficients share one gradient value. Moving mass between them keeps the sum fixed, so projection removes that common value; the raw gradient need not be zero.' :
      state.constraint === 'nonnegative' ? 'A positive coefficient needs gradient zero. At a zero coefficient a nonnegative gradient asks for a forbidden negative step, which satisfies the boundary condition.' :
      'Without constraints every gradient coordinate must approach zero.'}</p>
    <EnsembleFitTable label="Current prediction matrix and target vector">
      <table><caption>P has {state.rows.length} rows and {count} member columns; y is separate</caption>
        <thead><tr><th>Row</th>{Array.from({ length: count }, (_, member) => <th key={member} style={{ color: memberHues[member] }}>{id(member)}</th>)}<th>y</th></tr></thead>
        <tbody>{state.rows.map(row => <tr key={row.id}><th scope="row">{row.id}</th>
          {row.forecasts.map((value, member) => <td key={member}>{number(value)}</td>)}<td>{number(row.target)}</td></tr>)}</tbody>
      </table>
    </EnsembleFitTable>
    <EnsembleFitTable label="Each residual times every prediction column feeds its coefficient derivative">
      <table><caption>The transpose step: each row's residual times its forecasts, summed per coefficient</caption>
        <thead><tr><th>Row / residual</th>{Array.from({ length: count }, (_, member) => <th key={member} style={{ color: memberHues[member] }}>to {id(member)}</th>)}</tr></thead>
        <tbody>{state.rows.map(row => <tr key={row.id}><th scope="row">{row.id} / {number(row.residual)}</th>
          {row.forecasts.map((value, member) => <td key={member}>{ensembleProductNumber([value, row.residual], 6)}</td>)}
        </tr>)}</tbody>
        <tfoot>
          <tr><th scope="row">Sum of rows</th>{sums.map((sum, member) => <td key={member}>{number(sum)}</td>)}</tr>
          <tr><th scope="row">÷ {state.rows.length} + λw</th>{state.weights.map((weight, member) => <td key={member}>{`${number(sums[member] / state.rows.length)} + ${number(state.strength * weight)}`}</td>)}</tr>
          <tr><th scope="row">Gradient g</th>{state.gradient.map((value, member) => <td key={member}>{number(value)}</td>)}</tr>
        </tfoot>
      </table>
    </EnsembleFitTable>
  </EnsembleFlowFigure>;
}
