import { useState } from 'react';
import { FlowLab, FlowSlider } from './LessonFlow.jsx';
import { xorKernelState, xorScore, SVM_XOR_POINTS, SVM_XOR_LABELS, svmPairStep, svmPairFixture, dot } from '../../data/svm-reading-flow-models.js';
import observations from '../../data/svm-reading-flow-observations.js';
import { Scene, Text, Wire, Port, Mark, Plane, segmentHitsBox, textBox, Curve, Grid, Fit, number as n, vectorText as v, colors as c, FlowControls, FlowReadout, ExactInput, Select, Reset, ExactTable } from './SvmReadingFlowDrawing.jsx';
import { Stack, Cell } from './SvmReadingFlowStack.jsx';

const hueOf = label => label < 0 ? c.negative : c.positive;
// Input corners on the left (or top) and their images on the √2·x₁x₂ axis.
function LiftPanels({ narrow }) {
  const s = 70, center = narrow ? [210, 180] : [190, 200];
  const corner = ([x, y]) => [center[0] + x * s, center[1] - y * s];
  const axisY = narrow ? 560 : 300, mid = narrow ? 220 : 590, scale = narrow ? 90 : 62;
  const image = label => [mid + label * Math.SQRT2 * scale, narrow ? axisY : 150];
  const shade = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => <rect key={`${sx}${sy}`} x={sx > 0 ? center[0] : center[0] - 2 * s} y={sy > 0 ? center[1] - 2 * s : center[1]} width={2 * s} height={2 * s} fill={sx * sy > 0 ? c.positive : c.negative} opacity=".1"/>);
  return <g>
    {shade}
    <Wire x1={center[0] - 2 * s} y1={center[1]} x2={center[0] + 2 * s + 6} y2={center[1]} hue={c.query} strokeWidth={2.5} arrow/><Wire x1={center[0]} y1={center[1] + 2 * s} x2={center[0]} y2={center[1] - 2 * s - 6} hue={c.query} strokeWidth={2.5} arrow/>
    <Text x={center[0] + 2 * s - 2} y={center[1] + 24} anchor="end">x₁</Text><Text x={center[0] - 10} y={center[1] - 2 * s + 8} anchor="end">x₂</Text>
    <Text x={center[0] + 2 * s - 2} y={center[1] - 2 * s + 18} anchor="end" hue={c.query}>x₁x₂ = 0</Text>
    {!narrow && <><Text x={center[0] - 2 * s} y={26}>input space</Text><Text x={mid - 150} y={26}>feature space (φ₁ = φ₃ = 1 here)</Text></>}
    {SVM_XOR_POINTS.map((point, i) => { const [x, y] = corner(point), label = SVM_XOR_LABELS[i], [ix, iy] = image(label), up = point[1] > 0;
      const [cx, cy] = narrow ? [ix, (y + iy) / 2] : [[360, 360], [300, 50], [400, 280], [470, 50]][i];
      return <g key={i}><path d={`M${x},${y} Q${cx},${cy} ${ix + (narrow ? 0 : -8)},${iy + (narrow ? -8 : 0)}`} fill="none" stroke={hueOf(label)} strokeWidth="1.2" opacity=".75"/>
        <Mark x={x} y={y} kind={label} label={String(i)} labelDx={point[0] > 0 ? 12 : -12} labelDy={up ? -10 : 22} anchor={point[0] > 0 ? 'start' : 'end'}/></g>; })}
    {narrow ? <g>
      <Wire x1={30} y1={axisY} x2={410} y2={axisY} arrow/><Wire x1={mid} y1={axisY - 60} x2={mid} y2={axisY + 50} dash="6 5" hue={c.query} strokeWidth={2}/>
      <Text x={mid + 8} y={axisY - 44} hue={c.query}>φ₂ = 0</Text><Text x={mid} y={axisY + 84} anchor="middle">φ₂ = √2·x₁x₂</Text>
      {[-1, 1].map(label => { const [ix] = image(label); return <g key={label}><Mark x={ix} y={axisY} kind={label} label={label > 0 ? '0, 3' : '1, 2'} labelDx={label > 0 ? 14 : -14} labelDy={-16} anchor={label > 0 ? 'start' : 'end'}/><Text x={ix} y={axisY + 30} anchor="middle">{label > 0 ? '+√2' : '−√2'}</Text></g>; })}
    </g> : <g>
      <Wire x1={mid - 160} y1={axisY} x2={mid + 160} y2={axisY} arrow/><Wire x1={mid - 150} y1={axisY + 10} x2={mid - 150} y2={70} arrow/>
      <Text x={mid - 158} y={156} anchor="end">1</Text><Wire x1={mid - 154} x2={mid - 146} y1={150} y2={150}/><Text x={mid - 142} y={84}>φ₁ = x₁²</Text>
      <Wire x1={mid} y1={90} x2={mid} y2={axisY + 10} dash="6 5" hue={c.query} strokeWidth={2}/><Text x={mid + 8} y={250} hue={c.query}>φ₂ = 0</Text>
      <Text x={mid} y={axisY + 50} anchor="middle">φ₂ = √2·x₁x₂</Text>
      {[-1, 1].map(label => { const [ix, iy] = image(label); return <g key={label}><Wire x1={ix} x2={ix} y1={iy + 8} y2={axisY} dash="2 4" hue={c.faint}/><Mark x={ix} y={iy} kind={label} label={label > 0 ? '0, 3' : '1, 2'} labelDx={14} labelDy={6}/><Text x={ix} y={axisY + 24} anchor="middle">{label > 0 ? '+√2' : '−√2'}</Text></g>; })}
    </g>}
  </g>;
}
export function XorLift() {
  return <><Fit wideWidth={760} wide={<Scene label="XOR corners in the input plane map to two points on the √2·x₁x₂ axis, separated by the flat plane φ₂=0" width={760} height={370}><LiftPanels/></Scene>}
    narrow={<Scene label="XOR corners in the input plane, above, map to two points on the √2·x₁x₂ axis, below" width={420} height={660}><LiftPanels narrow/></Scene>}/>
    <p className="svm-flow-key">Corners 0 and 3 (blue, signs agree) both land at φ₂ = +√2; corners 1 and 2 (rose) both land at −√2. In feature space the flat plane φ₂ = 0 separates them; seen in the input plane, the same rule is the curved boundary x₁x₂ = 0, which here is the pair of axes.</p></>;
}
export function FeatureChain() {
  const wide = <Scene label="Selected row (1,−1) constructs three polynomial features and one score" width={760} height={290}>
    <Port x={20} y={110} label="input (x₁, x₂)" value="(1, −1)" width={130}/>
    {[{ label: 'square x₁', value: '1² = 1', hue: c.first }, { label: '√2 × x₁ × x₂', value: '−√2', hue: c.second }, { label: 'square x₂', value: '(−1)² = 1', hue: c.first }].map((row, i) => <g key={i}><Wire x1={150} y1={130} x2={205} y2={60 + i * 90} hue={row.hue} arrow/><Port x={205} y={40 + i * 90} label={row.label} value={row.value} hue={row.hue} width={160}/><Wire x1={365} y1={60 + i * 90} x2={430} y2={130} hue={row.hue} arrow/></g>)}
    <Port x={430} y={110} label="feature φ" value="[1, −√2, 1]" width={150}/><Wire x1={580} y1={130} x2={620} y2={130} arrow/><Port x={620} y={110} label="· [0, 1/√2, 0]" value="score −1" hue={c.negative} width={130}/>
  </Scene>;
  const narrow = <Stack label="Selected row (1,−1) constructs three polynomial features and one score, stacked" rows={[
    [{ label: 'input (x₁, x₂)', value: '(1, −1)' }],
    [{ label: 'x₁²', value: '1', hue: c.first }, { label: '√2·x₁·x₂', value: '−√2', hue: c.second }, { label: 'x₂²', value: '1', hue: c.first }],
    [{ label: 'feature φ', value: '[1, −√2, 1]' }],
    [{ label: 'φ · [0, 1/√2, 0]', value: 'score −1', hue: c.negative }]]}/>;
  return <Fit wideWidth={760} wide={wide} narrow={narrow}/>;
}
export function GramAssembly() {
  const state = xorKernelState('poly');
  return <><Scene label="Complete polynomial Gram with training identities on both axes" width={440} height={300}>
    <Grid x={120} y={50} cell={76} matrix={state.gram} rows={['0 (−1,−1)', '1 (−1,+1)', '2 (+1,−1)', '3 (+1,+1)']} columns={['0', '1', '2', '3']} rowHues={[c.positive, c.negative, c.negative, c.positive]}/>
    <rect x={120 + 3 * 76} y={50} width={76} height={44} fill="none" stroke={c.query} strokeWidth="2.5"/><Text x={120 + 3.5 * 76} y={252} anchor="middle" hue={c.query}>column 3</Text><Text x={120 + 3.5 * 76} y={276} anchor="middle" hue={c.query}>cell (0, 3)</Text>
  </Scene>
    <Stack label="Three matching-coordinate products join the Gram entry for corners 0 and 3" rows={[[{ label: 'φ₁ × φ₁', value: '1 × 1 = 1', hue: c.first }, { label: 'φ₂ × φ₂', value: '√2 × √2 = 2', hue: c.second }, { label: 'φ₃ × φ₃', value: '1 × 1 = 1', hue: c.first }], [{ label: 'K(0, 3) = sum', value: '1 + 2 + 1 = 4', hue: c.query }]]}/>
    <p className="svm-flow-key">For the opposite corners 0 and 3, the feature products sum to 4; squaring the input dot product gives (−2)² = 4 directly.</p></>;
}
function SpectralLane({ matrix, input, label }) {
  const output = matrix.map(row => dot(row, input)), quadratic = dot(input, output), eigenvalue = input[0] ? output[0] / input[0] : 0;
  const wide = <Scene label={`${label}: matrix rows multiply the coefficient vector`} width={700} height={220}>
    <Grid x={95} y={50} matrix={matrix} rows={['row 0', 'row 1']} columns={['ID 0', 'ID 1']} cell={90}/>
    <Port x={330} y={45} label="coefficient vector v" value={v(input)} hue={c.query} width={155}/><Wire x1={280} y1={70} x2={322} y2={70} arrow/>
    {matrix.map((row, i) => <g key={i}><Text x={325} y={142 + i * 36}>{n(row[0])}×{n(input[0])} + {n(row[1])}×{n(input[1])} = {n(output[i])}</Text><Text x={560} y={142 + i * 36}>row {i}</Text></g>)}
    <Text x={25} y={212}>Mv = {v(output)} = {n(eigenvalue)}·v, eigenvalue {n(eigenvalue)}; vᵀMv = {n(quadratic)}</Text>
  </Scene>;
  const narrow = <Scene label={`${label}: matrix, coefficient vector and row operations stacked`} width={360} height={380}>
    <Grid x={110} y={45} matrix={matrix} rows={['row 0', 'row 1']} columns={['ID 0', 'ID 1']} cell={85}/><Port x={75} y={170} label="coefficient vector v" value={v(input)} hue={c.query} width={205}/>
    {matrix.map((row, i) => <Text key={i} x={20} y={262 + i * 34}>row {i}: {n(row[0])}×{n(input[0])} + {n(row[1])}×{n(input[1])} = {n(output[i])}</Text>)}<Text x={20} y={338}>Mv = {v(output)} = {n(eigenvalue)}·v</Text><Text x={20} y={370}>eigenvalue {n(eigenvalue)}; vᵀMv = {n(quadratic)}</Text>
  </Scene>;
  return <><Fit wideWidth={700} wide={wide} narrow={narrow}/><Scene label={`${label}: v and Mv in coefficient space`} width={360} height={230}>
    <Wire x1={35} y1={120} x2={315} y2={120} arrow/><Wire x1={170} y1={215} x2={170} y2={20} arrow/><Wire x1={170} y1={120} x2={170 + input[0] * 50} y2={120 - input[1] * 50} hue={c.query} arrow strokeWidth={2.5}/>{output.some(x => x !== 0) && <Wire x1={170} y1={120} x2={170 + output[0] * 50} y2={120 - output[1] * 50} hue={c.second} arrow/>}
    <Text x={180} y={30}>ID 1</Text><Text x={312} y={144} anchor="end">ID 0</Text>
    {(() => { const len = Math.hypot(...input), px = -input[1] / len, py = input[0] / len; return <Text x={170 + input[0] * 25 + px * 18} y={120 - input[1] * 25 - py * 18 + 6} anchor="middle" hue={c.query}>v</Text>; })()}
    {output.every(x => x === 0) ? <Text x={20} y={222} hue={c.second}>Mv = zero vector</Text> : (() => { const len = Math.hypot(...output), px = -output[1] / len, py = output[0] / len; return <Text x={170 + output[0] * 40 - px * 20} y={120 - output[1] * 40 + py * 20 + 6} anchor="middle" hue={c.second}>Mv</Text>; })()}
  </Scene></>;
}
export function SpectralWitness() {
  return <><Scene label="Two weighted duplicate feature vectors sum head to tail to zero, whose squared length is zero" width={420} height={150}><Wire x1={70} y1={50} x2={330} y2={50} hue={c.first} arrow strokeWidth={2.5}/><Text x={200} y={36} anchor="middle" hue={c.first}>+φ₀</Text><Wire x1={330} y1={80} x2={70} y2={80} hue={c.second} arrow strokeWidth={2.5}/><Text x={200} y={106} anchor="middle" hue={c.second}>−φ₁</Text><Text x={20} y={140}>sum = 0, so the squared length is 0</Text></Scene>
    <p className="svm-flow-key">Duplicate features φ₀ = φ₁ = (1) with weights v = (1, −1). A squared length can reach zero, never a negative value.</p>
    <SpectralLane label="Valid singular duplicate W" matrix={[[1, 1], [1, 1]]} input={[1, -1]}/><SpectralLane label="Duplicate common direction" matrix={[[1, 1], [1, 1]]} input={[1, 1]}/><SpectralLane label="Invalid proposed matrix" matrix={[[2, 3], [3, 2]]} input={[1, -1]}/>
  </>;
}
export function RbfLength({ fit, setFit }) {
  const gamma = fit.gamma, [dx, setDx] = useState(1), dy = 1, squared = dx * dx + dy * dy;
  const wide = <Scene label="Two displacement coordinates square and sum before gamma and the exponential" width={760} height={250}>
    {[{ title: 'Δx₁', value: dx, hue: c.first }, { title: 'Δx₂', value: dy, hue: c.second }].map((row, i) => <g key={i}><Port x={20} y={45 + i * 125} label={row.title} value={n(row.value)} hue={row.hue} width={105}/><Wire x1={125} y1={65 + i * 125} x2={160} y2={65 + i * 125} arrow/><Port x={160} y={45 + i * 125} label="square" value={n(row.value ** 2)} hue={row.hue} width={100}/><Wire x1={260} y1={65 + i * 125} x2={300} y2={125} arrow/></g>)}
    <Port x={300} y={105} label="sum d²" value={n(squared)} width={105}/><Wire x1={405} y1={125} x2={440} y2={125} arrow/><Port x={440} y={105} label="× (−γ)" value={n(-gamma * squared)} width={115}/><Wire x1={555} y1={125} x2={590} y2={125} arrow/><Port x={590} y={105} label="exp" value={n(Math.exp(-gamma * squared))} width={145}/>
  </Scene>;
  const narrow = <Stack label="Two displacement coordinates square and sum before gamma and the exponential, stacked" rows={[
    [{ label: 'Δx₁', value: n(dx), hue: c.first }, { label: 'Δx₂', value: n(dy), hue: c.second }],
    [{ label: 'square', value: n(dx * dx), hue: c.first }, { label: 'square', value: n(dy * dy), hue: c.second }],
    [{ label: 'sum d²', value: n(squared) }], [{ label: '× (−γ)', value: n(-gamma * squared) }], [{ label: 'exp', value: n(Math.exp(-gamma * squared)), hue: c.query }]]}/>;
  return <FlowLab label="Squared displacement determines Gaussian similarity"><Fit wideWidth={760} wide={wide} narrow={narrow}/>
    <FlowControls><FlowSlider name="Gamma γ (shared with the kernel fit below)" value={gamma} onChange={gamma => setFit({ ...fit, gamma })} min={.05} max={4} step={.05}/><FlowSlider name="First displacement coordinate Δx₁" value={dx} onChange={setDx} min={-3} max={3} step={.1}/><Reset onClick={() => { setDx(1); setFit({ ...fit, gamma: .5 }); }}/></FlowControls><FlowReadout>d² = {n(squared)} gives similarity {n(Math.exp(-gamma * squared))}; similarity falls to e⁻¹ at distance {n(1 / Math.sqrt(gamma))}.</FlowReadout>
    <Scene label="Distances zero, one and two RBF length scales" width={420} height={130}><Wire x1={20} y1={65} x2={410} y2={65} arrow/>{[0, 1, 2].map(multiple => { const x = 40 + multiple * 170, anchor = multiple === 0 ? 'start' : multiple === 2 ? 'end' : 'middle', tx = multiple === 0 ? 30 : multiple === 2 ? 400 : x; return <g key={multiple}><circle cx={x} cy="65" r="5" fill={c.query}/><Text x={tx} y={40} anchor={anchor}>d={n(multiple / Math.sqrt(gamma))}</Text><Text x={tx} y={100} anchor={anchor}>K={['1', 'e⁻¹≈.36788', 'e⁻⁴≈.01832'][multiple]}</Text></g>; })}</Scene>
  </FlowLab>;
}
export function KernelPrediction({ fit, setFit, query, setQuery, revision, reset }) {
  const s = xorKernelState(fit.kind, fit.c, fit.gamma, query);
  const wide = <Scene label="Query kernels multiply signed coefficients and join one score" width={790} height={380}>
    <Port x={20} y={150} label="query x" value={v(query)} hue={c.query} width={140}/>
    {s.contributions.map((row, i) => <g key={i}><Wire x1={160} y1={170} x2={188} y2={65 + i * 85} arrow/><Port x={190} y={45 + i * 85} label={`K(row ${i}, x), y=${row.label > 0 ? '+1' : '−1'}`} value={n(row.kernel)} hue={hueOf(row.label)} width={175}/><Wire x1={365} y1={65 + i * 85} x2={400} y2={65 + i * 85} arrow/><Port x={400} y={45 + i * 85} label={`× αy = ${n(row.alpha * row.label)}`} value={n(row.value)} hue={hueOf(row.label)} width={200}/><Wire x1={600} y1={65 + i * 85} x2={640} y2={170} arrow/></g>)}<Port x={640} y={150} label="sum + b=0" value={n(s.score)} width={130}/><Text x={705} y={222} anchor="middle" hue={hueOf(s.prediction)}>class {s.prediction === 1 ? '+1' : '−1'}</Text>
  </Scene>;
  const narrow = <Stack label="Query kernels multiply signed coefficients and join one score, stacked" rows={[
    [{ label: 'query x', value: v(query), hue: c.query }],
    s.contributions.map((row, i) => ({ label: `K(${i}, x)`, value: n(row.kernel), hue: hueOf(row.label) })),
    s.contributions.map(row => ({ label: `× ${n(row.alpha * row.label)}`, value: n(row.value), hue: hueOf(row.label) })),
    [{ label: 'sum + b=0', value: `${n(s.score)} → class ${s.prediction === 1 ? '+1' : '−1'}`, hue: hueOf(s.prediction) }]]}/>;
  return <FlowLab label="Fit symmetric XOR coefficients, then trace a separate query through all four supports">
    <Plane points={SVM_XOR_POINTS.map((x, i) => ({ x, y: SVM_XOR_LABELS[i], id: String(i), support: true }))} w={[0, 0]} range={2} size={400} query={query} field={point => xorScore(point, fit.kind, fit.c, fit.gamma)} label="The four XOR corners, the query diamond and the sampled score field of the current fit"/>
    <FlowControls><Select name="Kernel" value={fit.kind} onChange={kind => setFit({ ...fit, kind })} options={[['linear', 'Linear'], ['poly', 'Polynomial degree 2'], ['rbf', 'Gaussian RBF']]}/><ExactInput name="C (.05–4)" value={fit.c} min={.05} max={4} onChange={value => setFit({ ...fit, c: value })} revision={revision}/><FlowSlider name="Gamma γ (RBF only)" value={fit.gamma} onChange={gamma => setFit({ ...fit, gamma })} min={.05} max={4} step={.05}/><Reset onClick={reset}/></FlowControls>
    <FlowReadout>Current fit: {fit.kind}, C={n(fit.c)}, γ={n(fit.gamma)}; Gram eigenvalue {n(s.eigenvalue)}, every α={n(s.alpha)}, b=0, P={n(s.primal)}, D={n(s.dual)}. Shading opacity is score magnitude, not probability.</FlowReadout>
    <Fit wideWidth={790} wide={wide} narrow={narrow}/>
    <FlowControls><FlowSlider name="Query x₁" value={query[0]} onChange={x => setQuery([x, query[1]])} min={-2} max={2} step={.1}/><FlowSlider name="Query x₂" value={query[1]} onChange={y => setQuery([query[0], y])} min={-2} max={2} step={.1}/><Reset onClick={() => setQuery([.5, .5])}/></FlowControls><FlowReadout>Query {v(query)} under the same fit has score {n(s.score)}. An exact zero is assigned to +1 by the scratch tie rule.</FlowReadout>
    <ExactTable caption="Complete current XOR Gram" columns={['Row', '0', '1', '2', '3']} rows={s.gram.map((row, i) => [String(i), ...row.map(value => n(value))])}/>
  </FlowLab>;
}
export function PairInvestigation({ model, setModel, pair, setPair, commits, setCommits, reset, gainOnly = false }) {
  const s = svmPairStep(model.points, model.labels, model.alpha, model.c, pair[0], pair[1]);
  const px = a => 70 + 290 * a / model.c, py = a => 340 - 290 * a / model.c;
  const candidateI = model.alpha[pair[0]] - s.sign * s.bestDelta, candidateJ = model.alpha[pair[1]] + s.bestDelta;
  const commit = () => { if (commits < 16) { setModel({ ...model, alpha: s.after }); setCommits(x => x + 1); } };
  const duplicate = model.points.length === 2;
  const oldX = px(model.alpha[pair[0]]), oldY = py(model.alpha[pair[1]]);
  // The old-pair label takes the first spot beside its mark that meets no stroke: the box frame, the
  // balance segment, the step arrow or the candidate ring.
  const segment = [px(model.alpha[pair[0]] - s.sign * s.lower), py(model.alpha[pair[1]] + s.lower), px(model.alpha[pair[0]] - s.sign * s.upper), py(model.alpha[pair[1]] + s.upper)];
  const ring = [px(candidateI), py(candidateJ)], frame = [[70, 50, 360, 50], [360, 50, 360, 340], [360, 340, 70, 340], [70, 340, 70, 50]];
  const oldStrokes = [...frame, segment, ...(s.bestDelta !== 0 ? [[oldX, oldY, ring[0], ring[1]]] : [])];
  const oldSpot = [[14, 5, 'start'], [-14, 5, 'end'], [14, -14, 'start'], [-14, -14, 'end'], [14, 24, 'start'], [-14, 24, 'end'], [0, -18, 'middle'], [0, 30, 'middle']].find(([dx, dy, anchor]) => { const box = textBox(oldX + dx, oldY + dy, 'old', anchor); return !oldStrokes.some(seg => segmentHitsBox(seg, box)) && !(ring[0] + 9 > box.x0 && ring[0] - 9 < box.x1 && ring[1] + 9 > box.y0 && ring[1] - 9 < box.y1); }) || [14, 5, 'start'];
  return <FlowLab label={gainOnly ? 'Maximize the legal one-dimensional pair gain' : 'A pair can move only along its balance segment'}>
    {!gainOnly ? <Scene label="Coefficient box and balance segment with the old and proposed pair positions" width={420} height={400}>
      <rect x="70" y="50" width="290" height="290" fill="none" stroke={c.neutral}/><Text x={70} y={30}>box 0 ≤ αᵢ, αⱼ ≤ C={n(model.c)}</Text><Text x={215} y={372} anchor="middle">αᵢ (row {pair[0]})</Text><Text x={62} y={196} anchor="end">αⱼ</Text>
      <Text x={70} y={392} anchor="middle">0</Text><Text x={360} y={392} anchor="middle">C</Text>
      <Wire x1={px(model.alpha[pair[0]] - s.sign * s.lower)} y1={py(model.alpha[pair[1]] + s.lower)} x2={px(model.alpha[pair[0]] - s.sign * s.upper)} y2={py(model.alpha[pair[1]] + s.upper)} hue={c.query} strokeWidth={2.5}/>
      <Mark x={oldX} y={oldY} kind={0} label="old" labelDx={oldSpot[0]} labelDy={oldSpot[1]} anchor={oldSpot[2]}/><circle cx={px(candidateI)} cy={py(candidateJ)} r="7" fill="none" stroke={c.query} strokeWidth="2"/>{s.bestDelta !== 0 && <Wire x1={oldX} y1={oldY} x2={px(candidateI)} y2={py(candidateJ)} hue={c.query} arrow/>}
    </Scene> : <><Curve xmin={s.lower === s.upper ? s.lower - .1 : s.lower} xmax={s.lower === s.upper ? s.upper + .1 : s.upper} ymin={Math.min(0, ...s.curve.map(r => r.gain)) - .05} ymax={Math.max(.1, ...s.curve.map(r => r.gain)) + .05} xLabel="legal step δ" yLabel="dual gain gδ − ½qδ²" gutter={60} mark={s.bestDelta} markLabel={`chosen δ=${n(s.bestDelta)}`} curves={[{ hue: c.query, fn: delta => s.g * delta - .5 * s.q * delta ** 2 }]} dots={[{ x: s.bestDelta, y: s.improvement }]}/>
</>}
    {!gainOnly && <FlowControls><Select name="Fixture" value={duplicate ? 'duplicate' : 'rows'} options={[['rows', 'Three rows, C=1.2'], ['duplicate', 'Opposite labels at one input, C=1.2']]} onChange={value => { setModel(svmPairFixture(value === 'duplicate')); setPair([0, 1]); setCommits(0); }}/>{!duplicate && <Select name="Pair (i, j)" value={pair.join(',')} options={[[0, 1], [0, 2], [1, 2]].map(([i, j]) => [`${i},${j}`, `Rows ${i} and ${j}`])} onChange={value => setPair(value.split(',').map(Number))}/>}</FlowControls>}
    <FlowControls><button type="button" onClick={commit} disabled={commits >= 16}>Commit both coefficients · {commits}/16</button><Reset onClick={reset}/></FlowControls>
    <FlowReadout>Rows {pair[0]} and {pair[1]} have {s.sign === 1 ? 'the same label, so αᵢ falls as αⱼ grows' : 'opposite labels, so both grow together'}. Legal δ ∈ [{n(s.lower)}, {n(s.upper)}], g={n(s.g)}, q={n(s.q)}; chosen δ={n(s.bestDelta)}. Proposed α {v(s.after)}, balance {n(s.balance)}, dual gain {n(s.improvement)}.</FlowReadout>
    {gainOnly && <div className="svm-flow-paired svm-flow-figure">
        <Scene label="Zero curvature with positive slope: the gain rises linearly to the upper endpoint" width={260} height={130}><Wire x1={20} y1={100} x2={240} y2={100} hue={c.faint}/><Wire x1={30} y1={100} x2={220} y2={40} hue={c.query} strokeWidth={2.5}/><circle cx={220} cy={40} r="5" fill={c.query}/><Text x={20} y={22}>q = 0, g &gt; 0</Text><Text x={240} y={124} anchor="end">choose upper end H</Text></Scene>
        <Scene label="Zero curvature and zero slope: every step ties, keep the old state" width={260} height={130}><Wire x1={20} y1={100} x2={240} y2={100} hue={c.faint}/><Wire x1={30} y1={70} x2={220} y2={70} hue={c.second} strokeWidth={2.5}/><circle cx={125} cy={70} r="5" fill={c.second}/><Text x={20} y={22}>q = 0, g = 0</Text><Text x={240} y={124} anchor="end">every δ ties: keep δ = 0</Text></Scene>
      </div>}
    {!gainOnly && <ExactTable caption="Committed rows: coordinates, labels and coefficients" columns={['Row', 'x', 'label', 'α']} rows={model.points.map((point, i) => [String(i), v(point), model.labels[i] > 0 ? '+1' : '−1', n(model.alpha[i])])}/>}
  </FlowLab>;
}
// The whole pair-coordinate loop, with the gap checkpoints of the saved RBF run.
export function SolverLoop() {
  const trace = observations['svm-mechanisms'].fits[1].trace;
  const steps = [['1 pick a pair', 'largest legal gain'], ['2 clip δ', 'to [L, H]'], ['3 update', 'both α and G'], ['4 check the gap', 'stop when small']];
  const at = [[10, 10], [230, 10], [230, 300], [10, 300]];
  return <><Scene label="The pair-coordinate loop: pick a pair, clip the step, update both coefficients and the gradient, check the primal–dual gap" width={420} height={372}>
    {steps.map(([label, value], i) => <Cell key={i} x={at[i][0]} y={at[i][1]} width={180} label={label} value={value} hue={i === 3 ? c.query : c.neutral}/>)}
    <Wire x1={190} y1={41} x2={228} y2={41} arrow/><Wire x1={320} y1={72} x2={320} y2={298} arrow/><Wire x1={230} y1={331} x2={192} y2={331} arrow/><Wire x1={100} y1={300} x2={100} y2={74} arrow/>
    <Text x={210} y={112} anchor="middle" hue={c.query}>saved RBF run</Text>
    {trace.map((row, i) => <Text key={row.step} x={210} y={146 + i * 34} anchor="middle">step {row.step}: gap {n(row.gap)}</Text>)}
  </Scene><p className="svm-flow-key">Each pass commits one pair step and maintains G. The gap column is the recorded primal–dual gap of the six-row RBF fit at its saved checkpoints; the steps between them are not drawn.</p></>;
}
export function MaintainedGradient() {
  const p = observations['svm-mechanisms'].changed_pair, hues = [c.first, c.second, c.positive];
  const line = i => `${n(p.G_before[i])} − ${n(p.Q[i][0])}δ − ${n(p.Q[i][2])}δ`;
  const wide = <Scene label="Both changed Q columns feed every gradient entry" width={740} height={200}>
    <Grid x={90} y={45} matrix={p.Q} rows={['ID 0', 'ID 1', 'ID 2']} columns={['ID 0', 'ID 1', 'ID 2']} rowHues={hues} columnHues={hues} selectedColumns={[0, 2]} cell={80}/>
    {p.G_before.map((value, i) => <g key={i}><Wire x1={340} y1={67 + i * 44} x2={372} y2={67 + i * 44} arrow/><Text x={380} y={73 + i * 44} hue={hues[i]}>{line(i)}</Text><Wire x1={612} y1={67 + i * 44} x2={644} y2={67 + i * 44} arrow/><Text x={652} y={73 + i * 44} hue={hues[i]}>{n(p.G_after[i])}</Text></g>)}
  </Scene>;
  const narrow = <Scene label="Both changed Q columns feed every gradient entry, stacked" width={420} height={320}>
    <Grid x={110} y={45} matrix={p.Q} rows={['ID 0', 'ID 1', 'ID 2']} columns={['ID 0', 'ID 1', 'ID 2']} rowHues={hues} columnHues={hues} selectedColumns={[0, 2]} cell={100}/>
    {p.G_before.map((value, i) => <Text key={i} x={20} y={226 + i * 34} hue={hues[i]}>ID {i}: {line(i)} = {n(p.G_after[i])}</Text>)}
  </Scene>;
  return <><Fit wideWidth={740} wide={wide} narrow={narrow}/><p className="svm-flow-key">Pair IDs 0 and 2 (amber columns), δ={n(p.delta)}. Old α={v(p.alpha_before)}; the simultaneous new α={v(p.alpha_after)}; G new = G old − Q[:,0]δ − Q[:,2]δ.</p>
    <ExactTable caption="Saved changed-pair arithmetic, to twelve significant digits" columns={['ID', 'G old', 'Q[:,0]δ', 'Q[:,2]δ', 'G new']} rows={p.G_before.map((g, i) => [i, String(g), String(+(p.Q[i][0] * p.delta).toPrecision(12)), String(+(p.Q[i][2] * p.delta).toPrecision(12)), String(+p.G_after[i].toPrecision(12))])}/></>;
}
export function SavedSolver() {
  const [index, setIndex] = useState(0), record = observations['svm-mechanisms'], fit = record.fits[index];
  const px = step => 70 + step / fit.steps * 320, py = value => 250 - value / 5 * 200, last = fit.trace.at(-1);
  return <FlowLab label="Inspect saved solver certificates without running a fit"><Scene label="Saved primal and dual values at the recorded iteration steps" width={440} height={320}>
    <Wire x1={50} y1={250} x2={420} y2={250} arrow/><Wire x1={50} y1={250} x2={50} y2={30} arrow/><Text x={58} y={34}>objective</Text><Text x={235} y={310} anchor="middle">saved iteration step</Text>
    {fit.trace.map((row, i) => <g key={i}>{[['primal', c.query], ['dual', c.first]].map(([field, hue]) => <circle key={field} cx={px(row.step)} cy={py(row[field])} r={field === 'primal' ? 6 : 4} fill={field === 'primal' ? 'none' : hue} stroke={hue} strokeWidth="2"/>)}<Text x={px(row.step)} y={274} anchor="middle">{row.step}</Text></g>)}
    <Text x={px(0) + 12} y={py(fit.trace[0].primal) + 6} hue={c.query}>P={n(fit.trace[0].primal)}</Text><Text x={px(0) + 12} y={py(0) - 10} hue={c.first}>D=0</Text>
    <Text x={px(last.step)} y={py(last.primal) - 16} anchor="end" hue={c.computed}>P≈D={n(last.primal)}</Text>
  </Scene><FlowControls><Select name="Recorded kernel fit" value={index} options={[[0, 'Linear, ten updates'], [1, 'RBF, twenty-two updates']]} onChange={value => setIndex(Number(value))}/><Reset onClick={() => setIndex(0)}/></FlowControls><FlowReadout>{fit.kernel}: {fit.status}; final P={n(fit.primal)}, D={n(fit.dual)}, gap={n(fit.gap)}. Amber rings are primal values and cyan dots dual values at recorded checkpoints only; the steps between them are not drawn.</FlowReadout>
    <ExactTable caption="Six-row training state; feature order coordinate_a, coordinate_b; classes −1, +1" columns={['Row', 'x', 'y', 'α', 'signed αy']} rows={record.fit_inputs.x.map((row, i) => [`row ${i}`, v(row), record.fit_inputs.y[i] > 0 ? '+1' : '−1', n(fit.alpha[i]), n(fit.alpha[i] * record.fit_inputs.y[i])])}/><p>Stored bias {n(fit.bias)}, C=.8, γ=.7. The largest query-score difference from ordinary SVC is {n(fit.max_score_difference)}; score agreement does not turn the stop status into a passed certificate.</p>
  </FlowLab>;
}
