import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { FlowControls, FlowReadout } from './LessonFlow.jsx';
import { MinibatchNumber, MinibatchSelect } from './MinibatchLoopFlowLabs.jsx';
import { MbLab, MinibatchDrawing, MbOperand, MbOperation, MbWire, MbArray, MinibatchTable, mbColors } from './MinibatchLoopFlowFigures.jsx';
import { minibatchNumber as f } from '../../data/minibatch-loop-flow-models.js';
import { irisGroupAccumulation } from '../../data/minibatch-loop-models.js';
import { minibatchStudy as data } from '../../data/minibatch-loop-study.js';
const base = '/learn-assets/mini-batches-training-loops-gradient-accumulation/';
const IrisContext = createContext(null), names = ['Sepal length', 'Sepal width', 'Petal length', 'Petal width'], species = ['setosa', 'versicolor', 'virginica'];

// The provider only loads the two saved classifier states; every lab keeps its own edits.
export function MinibatchIrisProvider({ children }) {
  const [snapshots, setSnapshots] = useState({}), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0), [visible, setVisible] = useState(false), anchor = useRef(null);
  // The two saved states are small (under 5 kB), so they load with the page rather than on scroll.
  useEffect(() => { setVisible(true); }, []);
  useEffect(() => {
    if (!visible) return; const controller = new AbortController(); setFailed(false);
    Promise.all(['initial', 'trained20'].map(kind => fetch(`${base}iris-${kind}.json`, { signal: controller.signal }).then(response => { if (!response.ok) throw Error('Saved model unavailable'); return response.json(); }).then(value => [kind, value])))
      .then(entries => { if (!controller.signal.aborted) setSnapshots(Object.fromEntries(entries)); }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt, visible]);
  return <IrisContext.Provider value={{ snapshots, failed, retry: () => setAttempt(old => old + 1), anchor }}>{children}</IrisContext.Provider>;
}
export function MinibatchIrisStatus() { const c = useContext(IrisContext); return <div ref={c.anchor}>{c.failed ? <p role="alert">The saved classifier states could not be loaded. <button type="button" onClick={c.retry}>Retry</button></p> : !c.snapshots.initial ? <p role="status">Loading the saved parameters and momentum…</p> : <p role="status">The saved initial and epoch-20 parameters and momentum are loaded. Each calculation below is one hypothetical update from a saved state.</p>}</div>; }

function useIrisCase() {
  const { snapshots } = useContext(IrisContext);
  const [kind, setKind] = useState('initial'), [count, setCount] = useState(32), [physical, setPhysical] = useState(12), [edited, setEdited] = useState(() => structuredClone(data.records)), [selected, setSelected] = useState(0), [feature, setFeature] = useState(2), [classIndex, setClass] = useState(0), [hiddenIndex, setHidden] = useState(0), [revision, setRevision] = useState(0);
  const rows = useMemo(() => edited.slice(0, count), [edited, count]), index = Math.min(selected, count - 1), snapshot = snapshots[kind] ?? null;
  const result = useMemo(() => snapshot ? irisGroupAccumulation(snapshot, rows, physical) : null, [snapshot, rows, physical]);
  return { kind, setKind, count, setCount, physical, setPhysical, rows, index, setSelected, feature, setFeature, classIndex, setClass, hiddenIndex, setHidden, revision, snapshot, result,
    change: (key, value) => setEdited(old => old.map((row, i) => i === index ? { ...row, [key]: value } : row)),
    reset: () => { setKind('initial'); setCount(32); setPhysical(12); setEdited(structuredClone(data.records)); setSelected(0); setFeature(2); setClass(0); setHidden(0); setRevision(old => old + 1); } };
}
function FlowerSelect({ c }) { return <MinibatchSelect name="Flower" value={c.index} onChange={v => c.setSelected(Number(v))} options={c.rows.map((row, i) => [i, `Row ${row.id}`])} />; }

export function MinibatchIrisInvestigation({ question }) {
  const c = useIrisCase(), row = c.rows[c.index]; let controls, drawing = null, readout = null, table = null;
  if (!c.result) return <MbLab label="Saved classifier calculation"><p role="status">The drawing appears when the saved classifier state has loaded.</p></MbLab>;
  const r = c.result.rows[c.index];
  if (question === 'measurement') {
    controls = <><FlowerSelect c={c} /><MinibatchSelect name="Measurement" value={c.feature} onChange={v => c.setFeature(Number(v))} options={names.map((name, i) => [i, name])} /><MinibatchNumber name="Value (cm)" value={row.features[c.feature]} min={0} max={10} resetToken={`${c.revision}:${c.index}:${c.feature}`} onChange={value => c.change('features', row.features.map((v, i) => i === c.feature ? value : v))} /><MinibatchSelect name="Hidden unit" value={c.hiddenIndex} onChange={v => c.setHidden(Number(v))} options={Array.from({ length: 8 }, (_, i) => [i, `Hidden ${i}`])} /><button type="button" onClick={c.reset}>Reset flowers</button></>;
    drawing = <MinibatchMeasurementDrawing c={c} r={r} />;
    readout = <>Row {row.id} measures [{row.features.map(v => f(v)).join(', ')}] cm. Its scaled {names[c.feature].toLowerCase()} is <strong>{f(r.x[c.feature])}</strong>, and hidden unit {c.hiddenIndex} outputs <strong>{f(r.hidden[c.hiddenIndex])}</strong>.</>;
  } else if (question === 'target') {
    controls = <><FlowerSelect c={c} /><MinibatchSelect name="Target class" value={row.target} onChange={v => c.change('target', Number(v))} options={species.map((name, i) => [i, `${i} ${name}`])} /><button type="button" onClick={c.reset}>Reset flowers</button></>;
    drawing = <MinibatchSoftmaxDrawing r={r} target={row.target} />;
    readout = <>The same probabilities p = [{r.probabilities.map(v => f(v, 4)).join(', ')}] are judged against class {row.target} ({species[row.target]}): the row loss is <strong>{f(r.loss)}</strong>.</>;
  } else if (question === 'coordinate') {
    controls = <><FlowerSelect c={c} /><MinibatchSelect name="Output class k" value={c.classIndex} onChange={v => c.setClass(Number(v))} options={[0, 1, 2].map(i => [i, `Class ${i}`])} /><MinibatchSelect name="Hidden unit j" value={c.hiddenIndex} onChange={v => c.setHidden(Number(v))} options={Array.from({ length: 8 }, (_, i) => [i, `Hidden ${i}`])} /></>;
    drawing = <MinibatchReverseDrawing r={r} snapshot={c.snapshot} k={c.classIndex} j={c.hiddenIndex} />;
    readout = <>Selected W₂[{c.classIndex}, {c.hiddenIndex}] credit: ({f(r.probabilities[c.classIndex])} − {Number(c.classIndex === row.target)}) × {f(r.hidden[c.hiddenIndex])} = <strong>{f(r.gradient['2.weight'][c.classIndex][c.hiddenIndex], 10)}</strong>. In the group update every row's 67 credits are divided by D = {c.count}.</>;
  } else if (question === 'group') {
    const res = c.result, old = c.snapshot.parameters['2.weight'][0][0], v = c.snapshot.momentum?.['2.weight'][0][0] ?? 0;
    controls = <><MinibatchSelect name="Saved state" value={c.kind} onChange={c.setKind} options={[['initial', 'Initial'], ['trained20', 'Epoch 20']]} /><MinibatchSelect name="Group size D" value={c.count} onChange={v2 => c.setCount(Number(v2))} options={[8, 24, 32].map(n => [n, `${n} rows`])} /><MinibatchSelect name="Chunk capacity" value={c.physical} onChange={v2 => c.setPhysical(Number(v2))} options={[4, 7, 12, 32].map(n => [n, `${n} rows`])} /></>;
    drawing = <MinibatchFlowerGroupDrawing res={res} count={c.count} />;
    readout = <>{res.chunks.length} backward calls fill one buffer for all 67 coordinates; the largest gap between the full-group and chunked derivatives is <strong>{res.gap.toExponential(3)}</strong>.</>;
    table = <MinibatchTable caption="One hypothetical update from the saved parameters and momentum" headers={['Quantity', 'Value']} rows={[
      ['Mean class loss', res.loss], ['Largest full/chunked gap, all 67 derivatives', res.gap.toExponential(8)], ['Old W₂[0, 0]', old], ['Old momentum', v], ['Accumulated credit g', res.accumulated['2.weight'][0][0]], ['New momentum 0.9v + g', res.buffer['2.weight'][0][0]], ['New weight w − 0.05v', res.parameters['2.weight'][0][0]], ['Backward calls / updates', `${res.chunks.length} / 1`],
    ]} />;
  } else throw Error(`Unknown Iris question ${question}`);
  return <MbLab label={`Saved flower classifier: ${question}`}>{drawing}<FlowControls>{controls}</FlowControls><FlowReadout>{readout}</FlowReadout>{question === 'coordinate' && <MinibatchTable caption="Exact values behind the selected W₂ column" headers={['Class', 'p', 'One-hot target', 'δ₂', 'Selected h', 'W₂ credit']} rows={r.probabilities.map((v, i) => [i, v, Number(i === row.target), r.gradient['2.bias'][i], r.hidden[c.hiddenIndex], r.gradient['2.weight'][i][c.hiddenIndex]])} />}{table}</MbLab>;
}

function MinibatchMeasurementDrawing({ c, r }) {
  const cols = [['i', 8, 24], ['cm', 38, 88], ['mean', 132, 88], ['std', 226, 88], ['x', 320, 88]], row = c.rows[c.index];
  const p = c.snapshot.parameters, j = c.hiddenIndex, products = r.x.map((x, i) => x * p['0.weight'][j][i]), pre = products.reduce((a, b) => a + b, 0) + p['0.bias'][j], o = 300;
  return <MinibatchDrawing label="One flower's measurements are scaled, weighted and summed into one hidden unit" width={410} height={o + 440} caption="Upper table: x = (cm − mean) / std with the training rows' statistics (i: 0 sepal length, 1 sepal width, 2 petal length, 3 petal width). Lower part: x[i] × W₁[j, i], plus the bias, then tanh. Outlined cells follow your edit.">{marker => <>
    <text x="8" y="24" className="mb-small">x = (cm − mean) / std, row {row.id}</text>
    {cols.map(([name, x, width]) => <text key={name} x={x + width / 2} y="56" textAnchor="middle" className="mb-small" style={{ fill: name === 'cm' ? mbColors.input : name === 'x' ? mbColors.value : '#ddd' }}>{name}</text>)}
    {[0, 1, 2, 3].map(i => { const values = [i, row.features[i], c.snapshot.center[i], c.snapshot.scale[i], r.x[i]], roles = ['neutral', 'input', 'neutral', 'neutral', 'value']; return <g key={i}>{cols.map(([name, x, width], k) => <g key={name}><rect x={x} y={66 + i * 48} width={width} height="40" fill="#090909" stroke={i === c.feature && (k === 1 || k === 4) ? mbColors.parameter : mbColors[roles[k]]} strokeWidth={i === c.feature && (k === 1 || k === 4) ? 3 : 1} /><text x={x + width / 2} y={92 + i * 48} textAnchor="middle" className="mb-small">{f(values[k], 4)}</text></g>)}</g>; })}
    <MbArray x={8} y={o + 35} label={`W₁[${j}, i] × x[i] for i = 0…3`} values={products} cellWidth={98} small places={4} selected={c.feature} />
    <MbWire marker={marker} d={`M150 ${o + 75} V${o + 128}`} /><MbOperation x={150} y={o + 130} label="Σ + b₁" width={120} />
    <MbOperand x={262} y={o + 130} label={`b₁[${j}]`} value={p['0.bias'][j]} role="parameter" width={130} small places={4} /><MbWire marker={marker} d={`M262 ${o + 150} H212`} />
    <MbWire marker={marker} d={`M150 ${o + 170} V${o + 218}`} /><MbOperand x={60} y={o + 220} label="" value={pre} width={180} places={5} /><text x="250" y={o + 246} className="mb-small">preactivation</text>
    <MbWire marker={marker} d={`M150 ${o + 260} V${o + 298}`} /><MbOperation x={150} y={o + 300} label="tanh" width={90} />
    <MbWire marker={marker} d={`M150 ${o + 340} V${o + 378}`} /><MbOperand x={60} y={o + 380} label="" value={r.hidden[j]} width={180} places={5} /><text x="250" y={o + 406} className="mb-small">h[{j}]</text>
  </>}</MinibatchDrawing>;
}
function MinibatchSoftmaxDrawing({ r, target }) {
  const maximum = Math.max(...r.logits), shifted = r.logits.map(z => z - maximum), exponentials = shifted.map(z => Math.exp(z)), total = exponentials.reduce((a, b) => a + b, 0), cx = 8 + target * 128 + 62;
  return <MinibatchDrawing label="Stable softmax turns three logits into probabilities; the target selects one" width={400} height={850} caption="Subtracting the common maximum leaves every probability unchanged. The supplied class y only chooses which probability the loss reads.">{marker => <>
    <MbArray x={8} y={35} label="Logits z for classes 0, 1, 2" values={r.logits} cellWidth={128} places={4} />
    <MbWire marker={marker} d="M200 75 V128" /><MbOperation x={200} y={130} label="z − max z" width={150} /><text x="284" y="156" className="mb-small">max {f(maximum, 4)}</text>
    <MbWire marker={marker} d="M200 170 V228" /><MbArray x={8} y={230} label="Shifted logits" values={shifted} cellWidth={128} places={4} />
    <MbWire marker={marker} d="M200 270 V318" /><MbOperation x={200} y={320} label="exp" width={80} />
    <MbWire marker={marker} d="M200 360 V418" /><MbArray x={8} y={420} label="Exponentials" values={exponentials} cellWidth={128} places={4} />
    <MbWire marker={marker} d="M200 460 V508" /><MbOperation x={200} y={510} label="÷ sum" width={90} /><text x="254" y="536" className="mb-small">sum {f(total, 4)}</text>
    <MbWire marker={marker} d="M200 550 V608" /><MbArray x={8} y={610} label="Probabilities p" values={r.probabilities} cellWidth={128} places={4} selected={target} />
    <MbWire marker={marker} d={`M${cx} 650 V672 H200 V698`} /><MbOperation x={200} y={700} label={`−log p[${target}]`} width={160} />
    <MbWire marker={marker} d="M200 740 V788" /><MbOperand x={110} y={790} label="" value={r.loss} width={180} /><text x="298" y="816" className="mb-small">row loss</text>
  </>}</MinibatchDrawing>;
}
function MinibatchReverseDrawing({ r, snapshot, k, j }) {
  const p = snapshot.parameters, delta = r.gradient['2.bias'], d1 = r.gradient['0.bias'];
  const projected = r.hidden.map((_, hidden) => delta.reduce((sum, value, output) => sum + value * p['2.weight'][output][hidden], 0)), tanhFactors = r.hidden.map(h => 1 - h * h);
  const cell = (x, y, w, value, role, on, key) => <g key={key}><rect x={x} y={y} width={w} height="38" fill="#090909" stroke={on ? mbColors.parameter : mbColors[role]} strokeWidth={on ? 3 : 1} /><text x={x + w / 2} y={y + 25} textAnchor="middle" className="mb-small">{f(value, 4)}</text></g>;
  const head = (x, y, w, text, role = 'neutral') => <text key={`${x}-${text}`} x={x + w / 2} y={y} textAnchor="middle" className="mb-small" style={{ fill: mbColors[role] }}>{text}</text>;
  const rowsY = top => Array.from({ length: 8 }, (_, h) => top + h * 42);
  return <MinibatchDrawing label="Reverse outer products land on all sixty-seven parameter coordinates" width={432} height={1430} caption="Bias credits need no extra product: b₂ receives δ₂ (3 values) and b₁ receives δ₁ (8 values). With the 24 W₂ and 32 W₁ credits, one row supplies 24 + 3 + 32 + 8 = 67 derivatives.">{marker => <>
    <MbArray x={40} y={35} label="Class credit δ₂ = p − onehot(y)" values={delta} cellWidth={128} role="credit" small places={4} selected={k} />
    <MbWire marker={marker} reverse d="M20 80 V128" />
    <text x="40" y="118" className="mb-small" style={{ fill: mbColors.credit }}>W₂ credit[k, j] = δ₂[k] × h[j]</text>
    {head(8, 150, 24, 'j')}{head(36, 150, 90, 'h', 'value')}{[0, 1, 2].map(i => head(136 + i * 100, 150, 90, `k=${i}`, 'credit'))}
    {rowsY(160).map((y, h) => <g key={h}><text x="20" y={y + 25} textAnchor="middle" className="mb-small">{h}</text>{cell(36, y, 90, r.hidden[h], 'value', false, 'h')}{[0, 1, 2].map(i => cell(136 + i * 100, y, 90, r.gradient['2.weight'][i][h], 'credit', i === k && h === j, i))}</g>)}
    <MbWire marker={marker} reverse d="M20 500 V548" />
    <text x="40" y="538" className="mb-small" style={{ fill: mbColors.credit }}>δ₁ = (W₂ᵀδ₂) × (1 − h²)</text>
    {head(8, 570, 24, 'j')}{head(36, 570, 120, 'W₂ᵀδ₂', 'credit')}{head(166, 570, 120, '1 − h²', 'value')}{head(296, 570, 120, 'δ₁', 'credit')}
    {rowsY(580).map((y, h) => <g key={h}><text x="20" y={y + 25} textAnchor="middle" className="mb-small">{h}</text>{cell(36, y, 120, projected[h], 'credit', false, 'a')}{cell(166, y, 120, tanhFactors[h], 'value', false, 'b')}{cell(296, y, 120, d1[h], 'credit', h === j, 'c')}</g>)}
    <MbWire marker={marker} reverse d="M20 920 V968" />
    <text x="40" y="958" className="mb-small" style={{ fill: mbColors.credit }}>W₁ credit[j, i] = δ₁[j] × x[i]</text>
    {head(8, 990, 24, 'x')}{r.x.map((v, i) => cell(40 + i * 98, 1000, 94, v, 'value', false, `x${i}`))}
    {head(8, 1066, 24, 'j')}{[0, 1, 2, 3].map(i => head(40 + i * 98, 1066, 94, `i=${i}`))}
    {rowsY(1076).map((y, h) => <g key={h}><text x="20" y={y + 25} textAnchor="middle" className="mb-small">{h}</text>{[0, 1, 2, 3].map(i => cell(40 + i * 98, y, 94, r.gradient['0.weight'][h][i], 'credit', h === j, i))}</g>)}
  </>}</MinibatchDrawing>;
}
function MinibatchFlowerGroupDrawing({ res, count }) {
  const n = res.chunks.length, end = 40 + n * 70;
  return <MinibatchDrawing label="Flower chunks add into one buffer for every coordinate" width={400} height={end + 80} caption="Shown for one coordinate, W₂[0, 0]; the other 66 coordinates are added the same way.">{marker => <>
    {res.chunks.map((chunk, i) => <g key={i}><text x="8" y={30 + i * 70} className="mb-small">Chunk {i + 1}: {chunk.size} rows, ÷ {count}</text><MbOperand x={8} y={38 + i * 70} label="" value={chunk.gradient['2.weight'][0][0]} role="credit" width={170} small places={8} /><MbWire marker={marker} reverse d={`M178 ${58 + i * 70} H300 V${end - 2}`} /></g>)}
    <MbOperand x={210} y={end} label="" value={res.accumulated['2.weight'][0][0]} role="credit" width={180} small places={8} /><text x="210" y={end + 62} className="mb-small" style={{ fill: mbColors.credit }}>One buffer G</text>
  </>}</MinibatchDrawing>;
}

export function MinibatchFlowerAnatomy() {
  return <><MinibatchDrawing label="Four measured flower coordinates and a stratified train and validation split" width={400} height={610}>{marker => <>
    <g stroke={mbColors.input} fill="none"><ellipse cx="60" cy="90" rx="22" ry="54" /><ellipse cx="60" cy="90" rx="54" ry="22" /><circle cx="60" cy="90" r="14" /><path d="M60 144 V250 M60 200 Q100 150 100 200 Q100 228 60 228" /></g>
    <MbArray x={140} y={45} label="Measurements (cm)" values={[5.4, 3.4, 1.7, .2]} columns={2} role="input" cellWidth={128} />
    {names.map((name, i) => <text x="140" y={170 + i * 28} key={name} className="mb-small">{i}: {name}</text>)}
    <text x="8" y="290" className="mb-small">Flower row 21; class 0</text>
    <MbOperand x={8} y={350} label="150 observations" value="3 species × 50" role="input" width={300} />
    <MbOperand x={8} y={450} label="Training-only fit" value="120 rows, 40 per species" role="neutral" width={300} />
    <MbOperand x={8} y={550} label="Held-out validation" value="30 rows, 10 per species" role="neutral" width={300} />
    <MbWire marker={marker} d="M308 370 H340 V470 H310" /><MbWire marker={marker} d="M340 470 V570 H310" />
  </>}</MinibatchDrawing><MinibatchNetworkDrawing /></>;
}
export function MinibatchNetworkDrawing() {
  const inputs = [110, 230, 350, 470], hidden = Array.from({ length: 8 }, (_, i) => 80 + i * 60), outputs = [140, 290, 440];
  return <MinibatchDrawing label="Every input, hidden unit and output unit in the four-eight-three network" width={400} height={580} caption="Each hidden unit receives four weighted inputs plus a bias; each logit receives eight hidden values plus a bias.">{() => <>
    <text x="8" y="30">Scaled x</text><text x="160" y="30">Tanh h</text><text x="310" y="30">Logits z</text>
    {inputs.map((a, i) => hidden.map((b, j) => <line key={`${i}-${j}`} x1="72" y1={a} x2="178" y2={b} stroke={mbColors.parameter} strokeOpacity=".25" />))}
    {hidden.map((a, i) => outputs.map((b, j) => <line key={`${i}-${j}`} x1="222" y1={a} x2="328" y2={b} stroke={mbColors.parameter} strokeOpacity=".25" />))}
    {[[inputs, 50, 'x', mbColors.input], [hidden, 200, 'h', mbColors.value], [outputs, 350, 'z', mbColors.value]].map(([ys, x, prefix, color]) => ys.map((y, i) => <g key={`${prefix}${i}`}><circle cx={x} cy={y} r="22" fill="#090909" stroke={color} /><text x={x} y={y + 6} textAnchor="middle" className="mb-small">{prefix}{i}</text></g>))}
    <text x="8" y="560" className="mb-small" style={{ fill: mbColors.parameter }}>W₁: 8×4, b₁: 8</text><text x="220" y="560" className="mb-small" style={{ fill: mbColors.parameter }}>W₂: 3×8, b₂: 3</text>
  </>}</MinibatchDrawing>;
}

function HistoryPlot({ accuracy = false }) {
  const history = data.iris.history, X = e => 56 + e * 15, Y = v => 300 - v * (accuracy ? 240 : 230);
  const series = accuracy ? [['Train (of 120)', history.map(r => r[3] / 120), mbColors.input], ['Validation (of 30)', history.map(r => r[5] / 30), mbColors.value], ['Constant species, 10/30', history.map(() => 1 / 3), '#bbb']] : [['Train loss', history.map(r => r[2]), mbColors.input], ['Validation loss', history.map(r => r[4]), mbColors.value], ['Uniform guess, log 3', history.map(() => Math.log(3)), '#bbb']];
  return <MinibatchDrawing label={accuracy ? 'All twenty-one measured train and validation accuracies' : 'All twenty-one measured train and validation losses'} width={400} height={470} caption={accuracy ? 'Validation accuracy is not monotone: 28/30 at epoch 3, 27/30 at epoch 5.' : 'Lines join the saved epoch points; nothing between them was measured.'}>{() => <>
    <path d="M56 40 V300 H360" fill="none" stroke="#aaa" /><text x="8" y="24" className="mb-small">{accuracy ? 'Correct fraction' : 'Mean cross-entropy'}</text>
    {[0, 1, 5, 10, 20].map(e => <g key={e}><path d={`M${X(e)} 300 v7`} stroke="#aaa" /><text x={X(e)} y="328" textAnchor="middle" className="mb-small">{e}</text></g>)}<text x="360" y="354" textAnchor="end" className="mb-small">Epoch</text>
    {[0, .5, 1].map(v => <g key={v}><path d={`M56 ${Y(v)} h-6`} stroke="#aaa" /><text x="44" y={Y(v) + 5} textAnchor="end" className="mb-small">{f(v)}</text></g>)}
    {series.map(([label, values, color], s) => <g key={label}><path d={values.map((v, e) => `${e ? 'L' : 'M'}${X(e)} ${Y(v)}`).join(' ')} fill="none" stroke={color} strokeWidth="2.5" strokeDasharray={s ? '7 4' : undefined} />{values.map((v, e) => s === 1 ? <rect key={e} x={X(e) - 4} y={Y(v) - 4} width="8" height="8" fill="none" stroke={color} /> : <circle key={e} cx={X(e)} cy={Y(v)} r={s === 0 ? 3 : 1.5} fill={color} />)}<path d={`M8 ${384 + s * 30} H44`} stroke={color} strokeWidth="2.5" strokeDasharray={s ? '7 4' : undefined} /><text x="54" y={390 + s * 30} className="mb-small">{label}</text></g>)}
  </>}</MinibatchDrawing>;
}
export function MinibatchMeasuredHistory() { return <><div className="mb-scenes"><HistoryPlot /><HistoryPlot accuracy /></div><MinibatchTable caption="The complete fixed twenty-epoch run, including initialization" headers={['Epoch', 'Updates', 'Train loss', 'Train correct /120', 'Validation loss', 'Validation correct /30']} rows={data.iris.history} excerpt={8} /><MinibatchTable caption="Paired-state agreement is a separate check from prediction quality" headers={['Chunk capacity', 'Backward calls', 'Updates', 'Largest parameter gap', 'Largest momentum gap']} rows={[[32, 80, 80, 'reference', 'reference'], [12, 220, 80, data.iris.parameter_gap.toExponential(3), data.iris.momentum_gap.toExponential(3)]]} /></>; }
export function MinibatchFlowProgram({ file }) { return <RemoteCodeBlock source={base + file} language="python" filename={file} />; }
export function MinibatchFlowFiles() { return <nav className="mb-files" aria-label="Complete programs and observations">{['manual-gradient-accumulation.py', 'trace_update.py', 'train_iris.py', 'iris.csv', 'data-provenance.md', 'iris-run-results.json'].map(file => <a key={file} href={base + file}>{file}</a>)}</nav>; }
