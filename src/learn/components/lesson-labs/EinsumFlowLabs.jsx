import { useMemo, useState } from 'react';
import { attentionFixtures, attentionRow, basisChange, basisPresets, basisVectors, contractionOrders, contractionPresets, inspectContraction } from '../../data/einsum-models.js';
import { Figure, Panels, Panel, Scene, Arrow, Matrix, TensorSlabs, TensorBlock, ContractionDrawing, ProductJoin, NumericTable, Plane, SignedAreas, ScaleOrder, OrderTree, ValueSpace, placeTags, around, segmentBoxes, HARD, X, f, pair, dot, mm, transpose, sum } from './EinsumDrawings';
function Lab({
  id,
  label,
  children
}) {
  return <section className="ef-lab flow-lab" data-lab={id} aria-label={label}>{children}</section>;
}
function Select({
  label,
  value,
  onChange,
  options
}) {
  return <label>{label}<select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>{options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>;
}
function Reset({
  onClick,
  name
}) {
  return <button type="button" onClick={onClick}>Reset {name}</button>;
}
export function safeInspect(expression, operands) {
  const state = inspectContraction(expression, operands);
  if (state.cells.some(cell => !Number.isFinite(cell.value) || cell.terms.some(t => !Number.isFinite(t.product)))) throw new Error('Products or sums overflowed; use smaller finite entries.');
  return state;
}
export function TensorAddressLab() {
  const [address, setAddress] = useState([1, 0, 2]);
  return <Lab id="tensor-address" label="Select a three-axis tensor address"><Figure name="tensor-address-live" caption={`The current address X${pair(address)} reads ${X[address[0]][address[1]][address[2]]}. The white cell keeps the same address through the full slice and feature fiber.`}><TensorSlabs selected={address} /><Matrix values={X[address[0]][address[1]]} label={`Fiber X[${address[0]},${address[1]},:]`} kind={address[0] ? 'right' : 'left'} selected={[[0, address[2]]]} /></Figure><div className="ef-controls">{['Experiment b', 'Observation n', 'Feature d'].map((name, axis) => <Select key={name} label={name} value={address[axis]} onChange={v => setAddress(address.map((x, i) => i === axis ? Number(v) : x))} options={Array.from({
        length: [2, 3, 4][axis]
      }, (_, i) => [i, String(i)])} />)}<Reset name="address" onClick={() => setAddress([1, 0, 2])} /></div></Lab>;
}
export function CoreContractionLab() {
  const [preset, setPreset] = useState('product'),
    [cell, setCell] = useState(1);
  const unit = contractionPresets[preset],
    state = safeInspect(unit.expression, unit.operands);
  return <Lab id="core-contraction" label="Trace one taught contraction"><Figure name="core-contraction-live" caption={`${unit.expression}; the selected output is ${pair(state.cells[cell].coordinates)}. Input colours retain operand identity; white grid outlines select the source addresses.`}><ContractionDrawing state={state} operands={unit.operands} cellIndex={cell} /></Figure><div className="ef-controls"><Select label="Taught operation" value={preset} onChange={v => {
        setPreset(v);
        setCell(0);
      }} options={[['product', 'Matrix product'], ['outer', 'Outer product'], ['elementwise', 'Matching-cell product']]} /><Select label="Output address" value={cell} onChange={v => setCell(Number(v))} options={state.cells.map((c, i) => [i, pair(c.coordinates)])} /><Reset name="contraction" onClick={() => {
        setPreset('product');
        setCell(1);
      }} /></div></Lab>;
}
export function RulesInspectorLab() {
  const defaultUnit = contractionPresets.product;
  const [preset, setPreset] = useState('product'),
    [expression, setExpression] = useState(defaultUnit.expression),
    [draft, setDraft] = useState(JSON.stringify(defaultUnit.operands)),
    [cell, setCell] = useState(1);
  const current = useMemo(() => {
    try {
      const operands = JSON.parse(draft);
      return {
        operands,
        state: safeInspect(expression, operands)
      };
    } catch (error) {
      return {
        error: error.message
      };
    }
  }, [draft, expression]);
  const active = current.state ? Math.min(cell, current.state.cells.length - 1) : 0;
  function choose(v) {
    const next = contractionPresets[v];
    setPreset(v);
    setExpression(next.expression);
    setDraft(JSON.stringify(next.operands));
    setCell(0);
  }
  return <Lab id="rules-inspector" label="Inspect an explicit finite sum">{current.error ? <p className="ef-error" role="alert">Current draft has no computed output: {current.error}</p> : <Figure name="rules-inspector-live" caption="Change the expression or JSON arrays below. Every valid edit immediately recomputes the addressed products; invalid drafts clear this result."><ContractionDrawing state={current.state} operands={current.operands} cellIndex={active} /></Figure>}<div className="ef-controls"><Select label="Inspector starting example" value={preset} onChange={choose} options={Object.entries(contractionPresets).map(([key, value]) => [key, value.name])} /><label className="ef-editor">Explicit expression<input aria-label="Explicit expression" value={expression} onChange={e => setExpression(e.target.value)} spellCheck={false} /></label><label className="ef-editor">Operand list as JSON<textarea aria-label="Operand list as JSON" value={draft} onChange={e => setDraft(e.target.value)} spellCheck={false} /></label>{current.state && <Select label="Inspector output address" value={active} onChange={v => setCell(Number(v))} options={current.state.cells.map((c, i) => [i, pair(c.coordinates)])} />}<Reset name="inspector" onClick={() => {
        choose('product');
        setCell(1);
      }} /></div></Lab>;
}
export function BatchPairLab() {
  const [operation, setOperation] = useState('paired'),
    [order, setOrder] = useState('original');
  const X = [[1, 0], [0, 1]],
    originalY = [[2, 5], [7, 11]],
    Y = order === 'original' ? originalY : [...originalY].reverse(),
    results = operation === 'paired' ? X.map((row, b) => dot(row, Y[b])) : mm(X, transpose(Y));
  return <Lab id="batch-pairing" label="Compare aligned versus all-pairs batches"><Figure name="batch-pairing-live" caption={`Y's current row identities are ${order === 'original' ? 'case 0, case 1' : 'case 1, case 0'}. Matching the label b pairs row positions; it cannot restore a swapped case identity.`}><Panels><Matrix values={X} label="X rows; case 0,case 1" rowLabels={['case 0', 'case 1']} /><Matrix values={Y} label="Y rows; current case order" kind="right" rowLabels={order === 'original' ? ['case 0', 'case 1'] : ['case 1', 'case 0']} /><Matrix values={results} label={operation === 'paired' ? 'bi,bi→b; paired result' : 'bi,ci→bc; all-pairs result'} /></Panels><Scene label="Current row-position pairing edges" width={400} height={270}>{[0, 1].map(b => <g key={b}><circle className="ef-node left" cx={50} cy={70 + 120 * b} r={26} /><text x={50} y={75 + 120 * b} textAnchor="middle">X{b}</text>{(operation === 'paired' ? [b] : [0, 1]).map(c => <Arrow key={c} from={[78, 70 + 120 * b]} to={[322, 70 + 120 * c]} kind={b === c ? 'left' : 'right'} dashed={b !== c} />)}<circle className="ef-node right" cx={350} cy={70 + 120 * b} r={26} /><text x={350} y={75 + 120 * b} textAnchor="middle">Y{order === 'original' ? b : 1 - b}</text></g>)}<text x={18} y={253}>Letters name axes; case identity comes from data.</text></Scene></Figure><div className="ef-controls"><Select label="Batch comparison" value={operation} onChange={setOperation} options={[['paired', 'Matching rows'], ['all', 'All row pairs']]} /><Select label="Y case order" value={order} onChange={setOrder} options={[['original', 'Original'], ['swapped', 'Swapped']]} /><Reset name="batch pairing" onClick={() => {
        setOperation('paired');
        setOrder('original');
      }} /></div></Lab>;
}
export function covarianceState(shift = 0, operation = 'centered') {
  const rows = [[1, 2 + shift], [3, shift], [5, 4 + shift]],
    mean = [3, 2 + shift],
    centered = rows.map(row => row.map((x, d) => x - mean[d])),
    source = operation === 'centered' ? centered : rows,
    divisor = operation === 'centered' ? 2 : 1;
  return {
    rows,
    mean,
    centered,
    source,
    divisor,
    result: mm(transpose(source), source).map(row => row.map(x => x / divisor))
  };
}
export function CovarianceCenterLab() {
  const [operation, setOperation] = useState('centered'),
    [shift, setShift] = useState(0),
    state = covarianceState(shift, operation);
  return <Lab id="covariance-centering" label="Center observations before a covariance sum"><Figure name="covariance-centering-live" caption={operation === 'centered' ? 'Mean subtraction moves these same three observations to offsets. Products use the centered entries and divisor N−1=2.' : 'This is an uncentered Gram sum with divisor 1. The translated raw frame still spans eight units; the full values remain visible.'}><Panels><Panel title={`Raw observations; y translation ${shift}`}><Plane label="Three original observations and their mean" domain={[[-1, 7], [shift - 1, shift + 7]]} points={[...state.rows.map((value, i) => ({
            value,
            label: `row ${i}`,
            slot: [322, 45 + 24 * i]
          })), {
            value: state.mean,
            selected: true,
            label: 'mean',
            slot: [322, 124]
          }]} xLabel="feature 0" yLabel={`feature 1; raw offset ${shift}`} /></Panel><Panel title="Centered observation offsets"><Plane label="Three mean-centered observations" domain={[-4, 4]} points={state.centered.map((value, i) => ({
            value,
            label: `row ${i}`,
            slot: [322, 45 + 24 * i]
          }))} vectors={state.centered.map(value => ({
            to: value,
            kind: 'left'
          }))} xLabel="feature 0 offset" yLabel="feature 1 offset" /></Panel></Panels><Matrix values={state.source} label={operation === 'centered' ? 'Centered entries used in products' : 'Raw entries used in products'} /><ProductJoin label="Selected feature 0 × feature 1 contributions" terms={state.source.map((row, n) => ({
        a: row[0],
        b: row[1],
        product: row[0] * row[1],
        name: `row ${n}`
      }))} sumLabel={`Product-sum numerator (before division by ${state.divisor})`} />{operation === 'centered' && <SignedAreas terms={state.centered.map(row => row)} label="Centered signed cross-products" />}<Matrix values={state.result} label={operation === 'centered' ? 'Sample covariance; divisor 2' : 'Uncentered Gram; divisor 1'} selected={[[0, 1]]} /><NumericTable label="Raw mean and the operation's normalization" headers={['Raw mean', 'Divisor', 'Selected result']} rows={[[pair(state.mean), state.divisor, state.result[0][1]]]} /></Figure><div className="ef-controls"><Select label="Feature relationship operation" value={operation} onChange={setOperation} options={[['centered', 'Centered sample covariance'], ['raw', 'Uncentered Gram sum']]} /><Select label="Feature 1 translation" value={shift} onChange={v => setShift(Number(v))} options={[[0, '0'], [100, '+100']]} /><Reset name="covariance" onClick={() => {
        setOperation('centered');
        setShift(0);
      }} /></div></Lab>;
}
function WeightBars({
  rows,
  allowed
}) {
  return <Scene label="Attention weights on a fixed 0-to-1 scale" width={400} height={225}>{rows.map((row, s) => <g key={s}><text x={12} y={45 + 62 * s}>key {s}</text><line className="ef-reference" x1={80} x2={330} y1={40 + 62 * s} y2={40 + 62 * s} /><rect className="ef-area left" x={80} y={26 + 62 * s} width={250 * row.weight} height={28} /><text x={340} y={45 + 62 * s}>{allowed[s] ? f(Number(row.weight.toFixed(3))) : 'blocked'}</text></g>)}<text x={80} y={221} textAnchor="middle">0</text><text x={330} y={221} textAnchor="middle">1</text></Scene>;
}
const three = x => f(Number(x.toFixed(3)));
export function AttentionContractionLab() {
  const [allowed, setAllowed] = useState([true, false, true]),
    [scaled, setScaled] = useState(true);
  let state, error;
  try {
    state = attentionRow(0, 0, allowed, scaled);
  } catch (e) {
    error = e.message;
  }
  const controls = <div className="ef-controls">{allowed.map((yes, key) => <label className="ef-checkbox" key={key}><input type="checkbox" aria-label={`Allow key ${key}`} checked={yes} onChange={e => setAllowed(allowed.map((x, i) => i === key ? e.target.checked : x))} />Allow key {key}</label>)}<label className="ef-checkbox"><input type="checkbox" aria-label="Divide attention scores by square root D" checked={scaled} onChange={e => setScaled(e.target.checked)} />Divide by √D</label><Reset name="attention" onClick={() => {
        setAllowed([true, false, true]);
        setScaled(true);
      }} /></div>;
  return <Lab id="attention-contraction" label="Masked query-to-value retrieval"><Figure name="attention-contraction-live" caption="Query q = [1, 0] against keys [1, 0], [0, 1], [1, 1] with values v₀ = [2, 0], v₁ = [0, 4], v₂ = [2, 2]. The bars show the current weights on a fixed 0-to-1 scale; the plane shows the same weights scaling the value vectors, which join head to tail at the context.">{error ? <>{controls}<p className="ef-error" role="alert">Current mask has no normalized output: {error}</p></> : <><WeightBars rows={state.rows} allowed={allowed} /><ValueSpace rows={state.rows.map(row => ({
        key: row.key,
        value: row.value,
        weight: row.weight,
        allowed: allowed[row.key]
      }))} context={state.context} />{controls}<p className="ef-readout">Scores {state.rows.map(row => three(row.score)).join(', ')}{scaled ? ' after dividing by √2' : ' without scaling'}. Allowed maximum {three(state.maximum)}; mass total {three(state.denominator)}; weights {state.rows.map(row => three(row.weight)).join(', ')}. Context {pair(state.context.map(x => Number(x.toFixed(3))))}.</p></>}</Figure></Lab>;
}
export function ContractionOrderLab() {
  const [drafts, setDrafts] = useState(['5', '40', '2', '30']);
  const dimensions = drafts.map(Number);
  let counts, error;
  try {
    counts = contractionOrders(dimensions);
  } catch (e) {
    error = e.message;
  }
  return <Lab id="contraction-order" label="Choose which matched axis to eliminate first">{error ? <p role="alert" className="ef-error">Current dimensions have no plan output: {error}</p> : <Figure name="contraction-order-live" caption="Every rectangle above uses the same cell size, so its area is its number of entries. The two first temporaries, AB and BC, sit side by side. Below, the two elimination trees reach the same final shape, with exact dense multiplication counts beside each tree."><ScaleOrder dimensions={dimensions} counts={counts} /><Panels><OrderTree dimensions={dimensions} counts={counts.left} /><OrderTree dimensions={dimensions} first="right" counts={counts.right} /></Panels><p className="ef-readout">{counts.left.total === counts.right.total ? 'The counts tie.' : `${counts.left.total < counts.right.total ? 'Left' : 'Right'} first uses fewer scalar multiplications.`} Final output {dimensions[0]}×{dimensions[3]}. These counts do not measure hardware time or peak resident memory.</p></Figure>}<div className="ef-controls">{['a', 'b', 'c', 'd'].map((name, i) => <label key={name}>Axis length {name}<input aria-label={`Axis length ${name}`} type="number" min={1} max={100} step={1} value={drafts[i]} onChange={e => setDrafts(drafts.map((x, j) => j === i ? e.target.value : x))} /></label>)}<Reset name="order" onClick={() => setDrafts(['5', '40', '2', '30'])} /></div></Lab>;
}
export function levelLines(domain = [-4.5, 4.5], tip = null) {
  // Integer level lines of l(v) = 2v0 - v1: each stripe crossed changes the measurement by 1.
  const [lo, hi] = domain, span = hi - lo, lines = [];
  for (let c = -13; c <= 13; c++) {
    const points = [[lo, 2 * lo - c], [hi, 2 * hi - c], [(lo + c) / 2, lo], [(hi + c) / 2, hi]].filter(([x, y]) => x >= lo && x <= hi && y >= lo && y <= hi).filter((p, i, a) => a.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i);
    if (points.length < 2) continue;
    const named = c === 0 || c === tip, upper = points.reduce((best, p) => p[1] > best[1] || p[1] === best[1] && p[0] > best[0] ? p : best);
    lines.push({
      points: points.slice(0, 2),
      kind: c === tip ? 'selected' : c === 0 ? '' : 'faint',
      label: named ? `ℓ = ${c}` : undefined,
      at: upper,
      c,
      span
    });
  }
  return lines;
}
function arrowTag(from, to, text, className, place = 'tip') {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy);
  if (len < 1e-9) return null;
  const ux = dx / len, uy = -dy / len; // screen direction (y down)
  const side = (x, y) => [x, y + 5, x < -4 ? 'end' : x > 4 ? 'start' : 'middle'];
  if (place === 'tip') return { at: to, text, className, candidates: [side(ux * 14, uy * 14), ...around] };
  const nx = -uy, ny = ux, mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  return { at: mid, text, className, candidates: [side(nx * 14, ny * 14), side(-nx * 14, -ny * 14), side(nx * 14 + ux * 24, ny * 14 + uy * 24), side(-nx * 14 - ux * 24, -ny * 14 - uy * 24), side(nx * 14 - ux * 24, ny * 14 - uy * 24), side(-nx * 14 + ux * 24, -ny * 14 + uy * 24), ...around] };
}
const coefficient = c => (Number.isInteger(c) ? String(c) : String(Number(c.toFixed(3)))).replace('-', '−');
function CoordinatePicture({
  state,
  vector,
  functional = false
}) {
  const first = state.S.map(row => row[0] * state.coordinates[0]);
  const e0 = state.S.map(row => row[0]), e1 = state.S.map(row => row[1]);
  const tip = vector[0] * 2 - vector[1];
  const levels = functional ? levelLines([-4.5, 4.5], tip) : [];
  const tags = [arrowTag([0, 0], vector, 'v', 'result'), arrowTag([0, 0], e0, 'e′₀', 'left'), arrowTag([0, 0], e1, 'e′₁', 'right'), ...(functional ? [] : [arrowTag([0, 0], first, `${coefficient(state.coordinates[0])}·e′₀`, 'left', 'middle'), arrowTag(first, vector, `${coefficient(state.coordinates[1])}·e′₁`, 'right', 'middle')])].filter(Boolean);
  // With level lines the drawing is crowded, so the two dashed component steps are named in a key below it.
  const key = functional && <div className="ef-vector-legend"><p className="ef-vector-key left dashed">Amber dashed step: {coefficient(state.coordinates[0])}·e′₀</p><p className="ef-vector-key right dashed">Cyan dashed step: {coefficient(state.coordinates[1])}·e′₁</p></div>;
  return <><Plane label={functional ? 'Same physical vector with integer level lines of the functional' : 'Same physical vector assembled along the selected basis'} domain={[-4.5, 4.5]} legend={false} lines={[...levels.map(l => ({
    points: l.points,
    kind: l.kind
  })), ...(functional ? [{
    points: [[0, 0], [vector[0], 0], vector],
    kind: 'auxiliary'
  }] : [])]} vectors={[{
    to: e0,
    kind: 'left'
  }, {
    to: e1,
    kind: 'right'
  }, {
    to: first,
    kind: 'left',
    dashed: true
  }, {
    from: first,
    to: vector,
    kind: 'right',
    dashed: true
  }, {
    to: vector,
    kind: 'result'
  }]} overlay={(px, py, bounds) => {
    const levelTags = levels.filter(l => l.label).map(l => ({ text: l.label, at: l.at, className: l.kind === 'selected' ? 'left' : 'reference', candidates: l.at[1] >= 4.5 ? [[0, -6, 'middle'], [-14, -6, 'middle'], [14, -6, 'middle']] : [[6, 5, 'start'], [6, -8, 'start'], [6, 18, 'start']] }));
    const placed = placeTags([...levelTags, ...tags], px, py, { ...bounds, reach: functional ? 40 : undefined, reserved: [...bounds.reserved, [px(0) - 6, py(0) - 6, px(0) + 6, py(0) + 6], ...[[[0, 0], e0], [[0, 0], e1], [[0, 0], first], [first, vector], [[0, 0], vector]].flatMap(([from, to]) => segmentBoxes(from, to, px, py, 3, HARD)),
      // axes, level lines and the auxiliary path are strokes too: labels avoid them where they can
      ...segmentBoxes([-4.5, 0], [4.5, 0], px, py, 2, HARD), ...segmentBoxes([0, -4.5], [0, 4.5], px, py, 2, HARD), ...levels.flatMap(l => l.kind === 'faint' ? segmentBoxes(l.points[0], l.points[1], px, py, 2, 1) : segmentBoxes(l.points[0], l.points[1], px, py, 10, HARD)), ...(functional ? [[[0, 0], [vector[0], 0]], [[vector[0], 0], vector]].flatMap(([from, to]) => segmentBoxes(from, to, px, py, 2, HARD)) : [])] });
    return <g>{placed.map((t, i) => <text key={i} className={'ef-tag ' + t.className} x={t.x} y={t.y} textAnchor={t.anchor}>{t.text}</text>)}</g>;
  }} />{key}</>;
}
function BasisLab({
  mode
}) {
  const [basis, setBasis] = useState('shear'),
    [index, setIndex] = useState(0),
    vector = basisVectors[index],
    state = basisChange(basis, vector);
  const names = {
    vector: 'vector coordinates',
    functional: 'functional coordinates',
    metric: 'metric coordinates'
  };
  const terms = state.metric.flatMap((row, i) => row.map((value, j) => state.coordinates[i] * value * state.coordinates[j]));
  const [c0, c1] = state.coordinates, e0 = state.S.map(row => row[0]), e1 = state.S.map(row => row[1]);
  const [g0, g1] = state.newFunctional, tip = 2 * vector[0] - vector[1], n = coefficient;
  const controls = <div className="ef-controls"><Select label={`${mode} basis`} value={basis} onChange={setBasis} options={Object.keys(basisPresets).map(key => [key, key])} /><Select label={`${mode} physical vector`} value={index} onChange={v => setIndex(Number(v))} options={basisVectors.map((v, i) => [i, pair(v)])} /><Reset name={names[mode]} onClick={() => {
      setBasis('shear');
      setIndex(0);
    }} /></div>;
  return <Lab id={'basis-' + mode} label={names[mode]}><Figure name={'basis-' + mode + '-live'} caption={mode === 'vector' ? 'The physical white vector v stays fixed. Its new coordinates weight the amber basis arrow e′₀ and the cyan basis arrow e′₁; the dashed steps assemble the same endpoint.' : mode === 'functional' ? `Faint lines are the integer levels of ℓ, so each stripe crossed changes the measurement by 1. The amber dashed line ℓ = ${tip} passes through the tip of v. The dotted path takes the old steps along the grid axes; the dashed path takes the new steps along e′₀ and e′₁. Both paths end on the same level.` : 'The arrows show v and the new basis. Each coordinate pair below passes through its own metric entry; the signed terms restore the physical squared length even when a naive coordinate-square sum changes.'}><CoordinatePicture state={state} vector={vector} functional={mode === 'functional'} />{controls}<p className="ef-readout">e′₀ = {pair(e0)}, e′₁ = {pair(e1)}; v = {n(c0)}·e′₀ + {n(c1)}·e′₁ = {pair(vector)}.{mode === 'functional' && ` Old steps: ${n(vector[0])} along e₀ change ℓ by ${n(2 * vector[0])}, then ${n(vector[1])} along e₁ change it by ${n(-vector[1])}. New steps: ${n(c0)} along e′₀ change ℓ by ${n(c0 * g0)}, then ${n(c1)} along e′₁ change it by ${n(c1 * g1)}. Both reach ℓ = ${n(tip)}.`}</p></Figure><div className="ef-lab-detail"><Panels><Matrix values={state.S} label="S; new basis columns in old coordinates" /><Matrix values={state.coordinates} label="New coordinates v′" kind="right" /></Panels>{mode === 'functional' && <><Matrix values={state.newFunctional} label="New functional coefficients f′ = Sᵀ[2, −1]" /><ProductJoin label="Functional pairing in new coordinates" terms={state.coordinates.map((a, i) => ({
          a,
          b: state.newFunctional[i],
          product: a * state.newFunctional[i],
          name: `coordinate ${i}`
        }))} /><p className="ef-readout">Old measurement 2v₀ − v₁ = {f(state.measurement)}; new pairing = {f(state.newMeasurement)}.</p></>}{mode === 'metric' && <><Matrix values={state.metric} label="G′ = SᵀS; one entry per coordinate pair" /><NumericTable label="Every metric pair contribution" headers={['i, j', 'v′ᵢ', 'G′ᵢⱼ', 'v′ⱼ', 'Product']} rows={state.metric.flatMap((row, i) => row.map((value, j) => [pair([i, j]), state.coordinates[i], value, state.coordinates[j], terms[2 * i + j]]))} /><ProductJoin label="Four metric pair contributions join" terms={terms.map((product, t) => ({
          a: state.coordinates[Math.floor(t / 2)] * state.metric[Math.floor(t / 2)][t % 2],
          b: state.coordinates[t % 2],
          product,
          name: `pair ${pair([Math.floor(t / 2), t % 2])}`
        }))} /><p className="ef-readout">Naive new-coordinate squares = {f(state.coordinateSquares)}. Metric result = {f(state.metricNormSquared)}. Old physical squared length = {f(state.normSquared)}.</p></>}</div></Lab>;
}
export function VectorCoordinatesLab() {
  return <BasisLab mode="vector" />;
}
export function FunctionalCoordinatesLab() {
  return <BasisLab mode="functional" />;
}
export function MetricBasisLab() {
  return <BasisLab mode="metric" />;
}
