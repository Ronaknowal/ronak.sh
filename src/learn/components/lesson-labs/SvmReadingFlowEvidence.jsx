import { useState } from 'react';
import { FlowLab, FlowSlider } from './LessonFlow.jsx';
import moons from '../../data/svm-validation-fixtures.js';
import observations from '../../data/svm-reading-flow-observations.js';
import { dot, sum, svrTubeState, targetUnits, epsilonStep } from '../../data/svm-reading-flow-models.js';
import { Scene, Text, Wire, Port, Plane, Curve, Grid, Fit, number as n, vectorText as v, colors as c, FlowControls, FlowReadout, ExactInput, Select, Reset, ExactTable } from './SvmReadingFlowDrawing.jsx';
import { Stack } from './SvmReadingFlowStack.jsx';
import { PullbackFlow } from './SvmReadingFlowGeometry.jsx';

function IdBlock({ group, perRow }) {
  const width = 20 + perRow * 56, rows = Math.ceil(group.rows.length / perRow);
  return <Scene label={`Actual ${group.rows.length} ${group.name} original row addresses`} width={width} height={60 + rows * 38}>
    <Text x={20} y={26} hue={group.hue}>{group.name} · {group.rows.length} row IDs</Text>{group.rows.map((id, i) => <g key={id}><rect x={20 + (i % perRow) * 56} y={44 + Math.floor(i / perRow) * 38} width="50" height="31" fill="none" stroke={group.hue}/><Text x={45 + (i % perRow) * 56} y={66 + Math.floor(i / perRow) * 38} anchor="middle" hue={group.hue}>{id}</Text></g>)}
  </Scene>;
}
export function DataRoles() {
  const known = new Set([...moons.train, ...moons.validation].map(row => row.id));
  const groups = [{ name: 'training: fits mean, scale and SVM', rows: moons.train.map(r => r.id), hue: c.first }, { name: 'validation: selects a saved fit', rows: moons.validation.map(r => r.id), hue: c.second }, { name: 'test: assessed once after locking', rows: Array.from({ length: 200 }, (_, i) => i).filter(i => !known.has(i)), hue: c.query }];
  const row = moons.validation[0], standardized = row.x.map((x, i) => (x - moons.scaler.mean[i]) / moons.scaler.scale[i]);
  const wide = <Scene label="A held-out row uses only the stored training mean and standard deviation" width={760} height={240}>
    {[0, 1].map(i => <g key={i}><Port x={20} y={45 + 115 * i} label={`validation ID ${row.id}: x${i ? '₂' : '₁'}`} value={n(row.x[i])} hue={i ? c.second : c.first} width={190}/><Wire x1={210} y1={65 + 115 * i} x2={243} y2={65 + 115 * i} arrow/><Port x={245} y={45 + 115 * i} label="subtract training mean" value={`${n(row.x[i])} − ${n(moons.scaler.mean[i])}`} width={240}/><Wire x1={485} y1={65 + 115 * i} x2={518} y2={65 + 115 * i} arrow/><Port x={520} y={45 + 115 * i} label={`÷ training SD ${n(moons.scaler.scale[i])}`} value={n(standardized[i])} hue={i ? c.second : c.first} width={220}/></g>)}
  </Scene>;
  const narrow = <Stack label="A held-out row uses only the stored training mean and standard deviation, stacked" rows={[
    [0, 1].map(i => ({ label: `ID ${row.id}: x${i ? '₂' : '₁'}`, value: n(row.x[i]), hue: i ? c.second : c.first })),
    [0, 1].map(i => ({ label: `− mean ${n(moons.scaler.mean[i])}`, value: n(row.x[i] - moons.scaler.mean[i]) })),
    [0, 1].map(i => ({ label: `÷ SD ${n(moons.scaler.scale[i])}`, value: n(standardized[i]), hue: i ? c.second : c.first }))]}/>;
  return <>{groups.map(group => <Fit key={group.name} wideWidth={692} wide={<IdBlock group={group} perRow={12}/>} narrow={<IdBlock group={group} perRow={7}/>}/>)}
    <Fit wideWidth={760} wide={wide} narrow={narrow}/><p className="svm-flow-key">The mean and standard deviation were fitted on the 120 training addresses. Validation row {row.id} contributes neither to those statistics nor to any candidate's training fit.</p></>;
}
export function MoonsSelection() {
  const [index, setIndex] = useState(4), [showTrain, setShowTrain] = useState(false), model = moons.models[index];
  const score = point => { const standardized = point.map((value, i) => (value - moons.scaler.mean[i]) / moons.scaler.scale[i]); return model.bias + sum(model.support.map((row, i) => model.coefficients[i] * Math.exp(-model.gamma * sum(row.map((value, j) => (value - standardized[j]) ** 2))))); };
  const support = point => { const z = point.x.map((value, i) => (value - moons.scaler.mean[i]) / moons.scaler.scale[i]); return model.support.some(row => Math.hypot(...row.map((value, i) => value - z[i])) < 1e-8); };
  const points = [...moons.validation, ...(showTrain ? moons.train : [])].map(row => ({ x: row.x, y: row.y ? 1 : -1, support: showTrain && support(row) }));
  return <FlowLab label="Compare nine saved validation outcomes and their frozen predictors">
    <Plane points={points} w={[0, 0]} range={3} size={420} field={score} label="Validation observations and the sampled score field of the selected saved model"/><FlowControls><Select name="Saved model" value={index} onChange={value => setIndex(Number(value))} options={moons.models.map((m, i) => [i, `C=${n(m.c)}, γ=${n(m.gamma)}`])}/><label><input type="checkbox" checked={showTrain} onChange={e => setShowTrain(e.target.checked)}/> Also show the 120 training observations and support rings</label><Reset onClick={() => { setIndex(4); setShowTrain(false); }}/></FlowControls>
    <FlowReadout>C={n(model.c)}, γ={n(model.gamma)}: training {Math.round(model.training * 120)}/120, validation {Math.round(model.validation * 40)}/40, {model.supportCount} support rows. Every map is sampled from that model's saved coefficients. The locked index-4 model's single test result was 40/40.</FlowReadout>
    <Scene label="Nine observed validation counts on the C by gamma grid" width={440} height={210}><Grid x={90} y={45} cell={110} matrix={[0, 1, 2].map(i => moons.models.slice(3 * i, 3 * i + 3).map((m, j) => `${Math.round(m.validation * 40)}/40${3 * i + j === index ? ' ◉' : ''}`))} rows={['C=.1', 'C=1', 'C=10']} columns={['γ=.1', 'γ=1', 'γ=10']}/><Text x={20} y={200}>◉ marks the selected saved model</Text></Scene>
    <ExactTable caption="All nine recorded outcomes" columns={['Index', 'C', 'γ', 'Training', 'Validation', 'Support rows']} rows={moons.models.map((m, i) => [i, m.c, m.gamma, `${Math.round(m.training * 120)}/120`, `${Math.round(m.validation * 40)}/40`, m.supportCount])} limit={9}/>
    <ExactTable caption="Saved training and validation coordinates with their original row identities" columns={['Original ID', 'Role', 'x', 'class 0/1']} rows={[...moons.train.map(row => [row.id, 'training', v(row.x), row.y]), ...moons.validation.map(row => [row.id, 'validation', v(row.x), row.y])]}/>
  </FlowLab>;
}
function Confusion({ title, matrix, label }) {
  return <Scene label={label} width={330} height={230}><Text x={20} y={24}>{title}</Text><Grid x={100} y={70} cell={70} rows={['true 0', 'true 1', 'true 2']} columns={['pred 0', 'pred 1', 'pred 2']} matrix={matrix} rowHues={[c.first, c.second, c.query]}/></Scene>;
}
export function WineStudy() {
  const w = observations.wine, test = w.test;
  const wide = <Scene label="106 training rows feed twelve candidates; 36 validation rows choose index 6; the locked state alone reaches the test" width={760} height={250}>
    <Port x={20} y={50} label="training only" value="106 rows [35, 43, 28]" hue={c.first} width={210}/><Wire x1={230} y1={70} x2={278} y2={70} arrow/><Port x={280} y={50} label="twelve candidate fits" value="train scaler + SVC" width={210}/>
    <Port x={20} y={180} label="validation only" value="36 rows [12, 14, 10]" hue={c.second} width={210}/><Wire x1={230} y1={200} x2={518} y2={200} arrow/><Wire x1={385} y1={90} x2={518} y2={188} arrow/><Port x={520} y={180} label="first winner on validation" value="lock index 6" hue={c.query} width={220}/>
  </Scene>;
  const narrow = <Stack label="Training fits the candidates, validation chooses one, the locked state alone reaches the test, stacked" rows={[
    [{ label: 'training only', value: '106 rows [35, 43, 28]', hue: c.first }], [{ label: 'twelve candidate fits', value: 'train scaler + SVC' }],
    [{ label: 'validation only', value: '36 rows choose', hue: c.second }], [{ label: 'first winner', value: 'lock index 6', hue: c.query }], [{ label: 'test, once', value: '36 rows' }]]}/>;
  return <><Fit wideWidth={760} wide={wide} narrow={narrow}/><p className="svm-flow-key">The locked training-only state is assessed once on the 36 test rows; it is not refitted on training plus validation.</p>
    <div className="svm-flow-paired svm-flow-figure"><Confusion title={`selected index ${w.selected_index}: 36/36`} matrix={test.selected.confusion_true_rows_predicted_columns} label="Observed held-out confusion matrix of the selected model, true-class rows and predicted-class columns"/><Confusion title="most-frequent baseline: 14/36" matrix={test.baseline.confusion_true_rows_predicted_columns} label="Observed held-out confusion matrix of the most-frequent baseline"/></div>
    <p className="svm-flow-key">Balanced accuracy is 1 for the selected model and ⅓ for the baseline. All twelve candidates converged under the declared 100,000-iteration cap. The first winner, index 6, tied indices 7 and 10 in balanced accuracy; the first-entry rule settles the tie. Selected state hash <code>{w.selected_state_sha256.slice(0, 16)}…</code> records the training-only fit before test assessment.</p>
    <ExactTable caption="Observed test rows and predictions, after the choice was locked" columns={['Original row ID', 'True class', 'Selected prediction', 'Baseline prediction']} rows={test.row_ids.map((id, i) => [id, test.targets[i], test.selected_predictions[i], test.baseline_predictions[i]])}/>
  </>;
}
export function CalibrationFolds() {
  const hues = [c.first, c.second, c.query];
  const wide = <Scene label="Each fold's whole scaler and SVC exclude that fold before its scores enter the sigmoid fit" width={760} height={330}>
    {[0, 1, 2].map(i => { const y = 50 + i * 100; return <g key={i}>{[0, 1, 2].map(j => <rect key={j} x={20 + j * 46} y={y + 8} width="36" height="24" fill="none" stroke={hues[j]} strokeDasharray={j === i ? '3 3' : undefined}/>)}<Text x={20} y={y - 6} hue={hues[i]}>fold {i + 1} held out</Text>
      <Wire x1={160} y1={y + 20} x2={198} y2={y + 20} arrow/><Port x={200} y={y} label="other folds only" value="fit scaler + SVC" width={170}/><Wire x1={370} y1={y + 20} x2={408} y2={y + 20} arrow/><Port x={410} y={y} label={`fold ${i + 1} scores`} value="out-of-fold f" hue={hues[i]} width={160}/><Wire x1={570} y1={y + 20} x2={592} y2={170} hue={hues[i]} arrow/></g>; })}
    <Port x={594} y={150} label="OOF scores, labels" value="fit sigmoid A, B" width={156}/>
  </Scene>;
  const narrow = <Stack label="Each fold's whole pipeline excludes that fold before its scores enter the sigmoid fit, stacked" rows={[
    hues.map((hue, i) => ({ label: `hold out ${i + 1}`, value: 'fit on rest', hue })), hues.map((hue, i) => ({ label: `scores ${i + 1}`, value: 'out of fold', hue })),
    [{ label: 'OOF scores + labels', value: 'fit sigmoid A, B' }]]}/>;
  const query = <Scene label="A separate all-training base fit supplies a new query score to the learned sigmoid and named class columns" width={760} height={120}>
    <Port x={20} y={50} label="all training" value="fresh scaler + SVC" width={170}/><Wire x1={190} y1={70} x2={208} y2={70} arrow/><Port x={210} y={50} label="new query" value="score f" width={150}/><Wire x1={360} y1={70} x2={378} y2={70} arrow/><Port x={380} y={50} label="learned sigmoid" value="p = 1/(1+exp(Af+B))" width={210}/><Wire x1={590} y1={70} x2={608} y2={70} arrow/><Port x={610} y={50} label="classes [0, 1]" value="[1−p, p]" width={140}/>
  </Scene>;
  const queryNarrow = <Stack label="A separate all-training base fit supplies a new query score to the learned sigmoid, stacked" rows={[[{ label: 'all training', value: 'fresh scaler + SVC' }], [{ label: 'new query', value: 'score f' }], [{ label: 'learned sigmoid', value: 'p = 1/(1+exp(Af+B))' }], [{ label: 'classes [0, 1]', value: '[1−p, p]' }]]}/>;
  return <><Fit wideWidth={760} wide={wide} narrow={narrow}/><p className="svm-flow-key">A fold's own labels enter the calibration only after its scores are produced; they never fit that fold's base pipeline.</p><Fit wideWidth={760} wide={query} narrow={queryNarrow}/>
    <p className="svm-flow-key">These lanes depict the procedure without inventing fold-specific fitted numbers. The program below prints the first three positive probabilities [.0944, .0914, .1411] and a held-out Brier score of .0742, compared with .2500 for the prior. Choosing hyperparameters from these same excluded folds would need the nested selection boundary explained in the text.</p></>;
}
export function WeightsAndPairs() {
  const [classWeight, setClassWeight] = useState(19), [sampleWeight, setSampleWeight] = useState(.5), [revision, setRevision] = useState(0), price = classWeight * sampleWeight;
  const wide = <Scene label="Three price factors join one multiplication to obtain the row's coefficient box" width={760} height={310}>
    {[['base C', 1], ['class weight', classWeight], ['sample weight', sampleWeight]].map(([name, value], i) => <g key={name}><Port x={20} y={40 + i * 95} label={name} value={n(value)} hue={c.query} width={200}/><Wire x1={220} y1={60 + i * 95} x2={418} y2={155} hue={c.query} arrow/></g>)}<Port x={420} y={135} label="multiply: row price Cᵢ" value={`1 × ${n(classWeight)} × ${n(sampleWeight)} = ${n(price)}`} hue={c.query} width={320}/>
  </Scene>;
  const narrow = <Stack label="Three price factors join one multiplication to obtain the row's coefficient box, stacked" rows={[[{ label: 'base C', value: '1', hue: c.query }, { label: 'class weight', value: n(classWeight), hue: c.query }, { label: 'sample weight', value: n(sampleWeight), hue: c.query }], [{ label: 'row price Cᵢ', value: `= ${n(price)}`, hue: c.query }]]}/>;
  const nodes = [[80, 70], [330, 70], [330, 290], [80, 290]], pairs = [[0, 1, 1], [0, 2, 2], [0, 3, 0], [1, 2, 2], [1, 3, 1], [2, 3, 2]], votes = [1, 2, 3, 0], nodeHues = [c.first, c.second, c.query, c.positive];
  return <><FlowLab label="Class and sample weights change one row's coefficient box"><Fit wideWidth={760} wide={wide} narrow={narrow}/>
    <FlowControls><ExactInput name="Class weight (.01–100)" value={classWeight} min={.01} max={100} onChange={setClassWeight} revision={revision}/><ExactInput name="Sample weight (.01–100)" value={sampleWeight} min={.01} max={100} onChange={setSampleWeight} revision={revision}/><Reset onClick={() => { setClassWeight(19); setSampleWeight(.5); setRevision(r => r + 1); }}/></FlowControls><FlowReadout>Cᵢ={n(price)}, so the box is 0 ≤ αᵢ ≤ {n(price)}; the bias stays unpenalized. The class weight 19 corresponds to inverse class counts 95:5; the sample weight is a separate factor.</FlowReadout></FlowLab>
    <div className="svm-flow-paired svm-flow-figure"><Scene label="Four class nodes and six binary pairs; each arrow points to the class that wins that pair's illustrative vote" width={410} height={360}>
      {pairs.map(([i, j, winner], k) => { const loser = winner === i ? j : i, a = nodes[loser], b = nodes[winner], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; return <Wire key={k} x1={a[0] + ux * 26} y1={a[1] + uy * 26} x2={b[0] - ux * 28} y2={b[1] - uy * 28} hue={nodeHues[winner]} arrow strokeWidth={1.8}/>; })}
      {nodes.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="22" fill="#17191d" stroke={nodeHues[i]} strokeWidth="2"/><Text x={x} y={y + 6} anchor="middle" hue={nodeHues[i]}>{i}</Text></g>)}
      <Text x={205} y={350} anchor="middle">6 pairs; arrow → pair winner</Text>
    </Scene><Scene label="Illustrative vote counts per class" width={330} height={250}><Grid x={120} y={40} cell={90} matrix={votes.map(count => [count])} rows={['class 0', 'class 1', 'class 2', 'class 3']} columns={['votes']} rowHues={nodeHues}/><Text x={20} y={240} hue={c.query}>most votes: class 2</Text></Scene></div>
    <p className="svm-flow-key">The votes are illustrative. Pairwise (OvO) output has 6 score columns; the one-versus-rest-shaped display has 4. Changing the presentation retrains neither the six pair models nor their votes.</p></>;
}
export function RectangularState() {
  const [mode, setMode] = useState('original'), original = [[-.4, .4], [.7, -.7], [-1.2, 1.2]], gram = mode === 'original' ? original : original.map(row => [...row].reverse()), signed = mode === 'together' ? [.5, -.5] : [-.5, .5], scores = gram.map(row => dot(row, signed));
  const columns = mode === 'original' ? ['A (−1, 0)', 'B (1, 0)'] : ['B (1, 0)', 'A (−1, 0)'], rows = ['q₀ (.4, .2)', 'q₁ (−.7, 1)', 'q₂ (1.2, −.3)'];
  const term = row => `${n(row[0])}×${n(signed[0])} + ${n(row[1])}×${n(signed[1])}`;
  const wide = <Scene label="Three query rows multiply two named training columns and signed coefficients" width={720} height={230}>
    <Grid x={130} y={50} cell={110} rows={rows} columns={columns} matrix={gram}/><Text x={130} y={210}>coefficients by column: {v(signed)}, b = 0</Text>
    {gram.map((row, i) => <g key={i}><Wire x1={352} y1={72 + 44 * i} x2={380} y2={72 + 44 * i} arrow/><Text x={388} y={78 + 44 * i}>{term(row)}</Text><Wire x1={600} y1={72 + 44 * i} x2={626} y2={72 + 44 * i} arrow/><Text x={634} y={78 + 44 * i} hue={c.computed}>{n(scores[i])}</Text></g>)}
  </Scene>;
  const narrow = <Scene label="Three query rows multiply two named training columns and signed coefficients, stacked" width={420} height={330}>
    <Grid x={150} y={50} cell={120} rows={rows} columns={columns} matrix={gram}/><Text x={20} y={214}>coefficients by column: {v(signed)}</Text>
    {gram.map((row, i) => <Text key={i} x={20} y={250 + 32 * i}>q{['₀', '₁', '₂'][i]}: {term(row)} = <tspan fill={c.computed}>{n(scores[i])}</tspan></Text>)}
  </Scene>;
  return <FlowLab label="Column identity matters as much as rectangular matrix shape"><Fit wideWidth={720} wide={wide} narrow={narrow}/>
    <FlowControls><Select name="Column correspondence" value={mode} onChange={setMode} options={[['original', 'A, B with saved coefficients'], ['wrong', 'Swap only the Gram columns'], ['together', 'Swap columns and coefficients together']]}/><Reset onClick={() => setMode('original')}/></FlowControls><FlowReadout>Scores {v(scores)}. {mode === 'wrong' ? 'Only the columns were swapped: all three scores change sign.' : mode === 'together' ? 'Columns and coefficients were reordered together: every score is preserved.' : 'A and B line up with their saved signed coefficients.'} The 3 × 2 shape alone cannot catch a wrong column order; the names can.</FlowReadout></FlowLab>;
}
export function TubeScene({ state, units = 'target units' }) {
  const width = 440, height = 370, x = value => 65 + (value + 1.25) / 2.5 * 300;
  const rows = state.rows.map(row => ({ ...row, plottedTarget: row.centeredTarget ?? row.target - state.bias, plottedPrediction: row.centeredPrediction ?? row.prediction - state.bias }));
  const values = [...rows.flatMap(row => [row.plottedTarget, row.plottedPrediction]), 1.25 * state.slope + state.epsilon, -1.25 * state.slope - state.epsilon];
  const lower = Math.min(...values), upper = Math.max(...values), span = Math.max(Number.MIN_VALUE, upper - lower), y = value => 280 - (value - lower) / span * 230;
  const ends = (state.epsilon > 0 ? [-state.epsilon, 0, state.epsilon] : [0]).map(offset => ({ offset, y: y(1.25 * state.slope + offset) }));
  // Right-end line labels keep at least 20 units apart.
  const placed = [...ends].sort((a, b) => a.y - b.y); for (let i = 1; i < placed.length; i++) placed[i].ly = Math.max(placed[i].y, (placed[i - 1].ly ?? placed[i - 1].y) + 24); placed[0].ly = placed[0].y;
  return <Scene label={`Regression residuals are vertical, in ${units}`} width={width} height={height} maxEm={18}>
    <Wire x1={50} y1={300} x2={380} y2={300} arrow/><Wire x1={50} y1={300} x2={50} y2={30} arrow/><Text x={60} y={30}>{units}</Text>
    {ends.map(({ offset }, i) => <Wire key={i} x1={x(-1.25)} y1={y(-1.25 * state.slope + offset)} x2={x(1.25)} y2={y(1.25 * state.slope + offset)} dash={offset === 0 ? undefined : '5 4'} hue={offset === 0 ? c.query : c.neutral} strokeWidth={offset === 0 ? 2.2 : 1.5}/>)}
    {placed.map(({ offset, ly }) => <Text key={offset === 0 ? 'f' : offset > 0 ? 'p' : 'm'} x={x(1.25) + 8} y={ly + 6} hue={offset === 0 ? c.query : c.neutral}>{offset === 0 ? 'f' : offset > 0 ? '+ε' : '−ε'}</Text>)}
    {rows.map((row, i) => <g key={i}><path d={`M${x(row.x)},${y(row.plottedTarget) - 8}l8,8l-8,8l-8,-8Z`} fill={c.query}/>{Math.abs(row.residual) > 1e-12 && <Wire x1={x(row.x) - 12} y1={y(row.plottedPrediction)} x2={x(row.x) - 12} y2={y(row.plottedTarget)} hue={c.first} arrow/>}{row.excess > 0 && <Wire x1={x(row.x) + 12} y1={y(row.plottedPrediction + Math.sign(row.residual) * state.epsilon)} x2={x(row.x) + 12} y2={y(row.plottedTarget)} hue={c.second} strokeWidth={3}/>}
      <Text x={x(row.x)} y={326} anchor="middle">x={row.x}</Text><Text x={x(row.x)} y={350} anchor="middle" hue={c.query}>y={n(row.target)}</Text></g>)}
  </Scene>;
}
export function Tube({ state, setState, revision, reset }) {
  const s = svrTubeState(state.amplitude, state.epsilon, state.c);
  return <FlowLab label="A numeric target uses a vertical tolerance, not a class margin distance"><TubeScene state={s}/><FlowControls><FlowSlider name="Target amplitude a" value={state.amplitude} onChange={amplitude => setState({ ...state, amplitude })} min={1} max={3} step={.25}/><FlowSlider name="Vertical tolerance ε" value={state.epsilon} onChange={epsilon => setState({ ...state, epsilon })} min={0} max={2} step={.25}/><ExactInput name="C (.05–4)" value={state.c} onChange={value => setState({ ...state, c: value })} min={.05} max={4} revision={revision}/><Reset onClick={reset}/></FlowControls><FlowReadout>w = min(2C, max(a−ε, 0)) = {n(s.slope)}, b = 0. Residuals {v(s.rows.map(r => r.residual))}, excess {v(s.rows.map(r => r.excess))}, objective {n(s.objective)}. Amber diamonds are targets, the amber line is the prediction f and the dashed lines f ± ε; cyan arrows are full residuals and violet bars the paid excess outside the tube.</FlowReadout></FlowLab>;
}
export function UnitConversion({ state }) {
  const [offset, setOffset] = useState(0), [scale, setScale] = useState(10), [revision, setRevision] = useState(0), original = svrTubeState(state.amplitude, state.epsilon, state.c);
  let transformed, error; try { transformed = targetUnits(original, offset, scale); } catch (e) { error = e.message; }
  const apply = (key, value) => { targetUnits(original, key === 'offset' ? value : offset, key === 'scale' ? value : scale); if (key === 'offset') setOffset(value); else setScale(value); };
  const quantities = transformed ? [['target y at x=1', original.rows[2].target, transformed.rows[2].target, '(value − μ)/s'], ['prediction f at x=1', original.rows[2].prediction, transformed.rows[2].prediction, '(value − μ)/s'], ['bias b', original.bias, transformed.bias, '(value − μ)/s'], ['weight w', original.slope, transformed.slope, 'value/s'], ['tolerance ε', original.epsilon, transformed.epsilon, 'value/s'], ['price C', original.c, transformed.c, 'value/s']] : [];
  return <FlowLab label="Convert target units and all corresponding prices"><div className="svm-flow-paired svm-flow-figure"><TubeScene state={original} units="original units"/>{transformed && <TubeScene state={transformed} units="converted units"/>}</div>
    <FlowControls><ExactInput name="Target offset μ (−1000 to 1000)" value={offset} min={-1000} max={1000} onChange={value => apply('offset', value)} revision={revision}/><ExactInput name="Positive scale s (.001–1000)" value={scale} min={.001} max={1000} onChange={value => apply('scale', value)} revision={revision}/><Reset onClick={() => { setOffset(0); setScale(10); setRevision(r => r + 1); }}/></FlowControls>
    <FlowReadout>{transformed ? `C′=${n(transformed.c)}, ε′=${n(transformed.epsilon)}; the converted objective ${n(transformed.objective)} equals P/s². The converted panel draws differences from b′=${n(transformed.bias)} so its residual scale stays visible. Converting back with μ + s·f′ gives ${v(transformed.inversePredictions)}; largest recovery error ${n(transformed.inverseError)}.` : error}</FlowReadout>
    {transformed && <ExactTable caption="Target, prediction and bias shift and divide; slope, tolerance and price only divide" columns={['Quantity', 'Original', 'Rule', 'Converted']} rows={quantities.map(([name, before, after, rule]) => [name, n(before), rule, n(after)])}/>}
  </FlowLab>;
}
export function EpsilonPullback() {
  const s = epsilonStep();
  const matrix = s.x.map((row, i) => [row[0], s.seeds[i] * row[0], row[1], s.seeds[i] * row[1], s.residuals[i], s.seeds[i]]);
  return <><Curve xmin={-1} xmax={1} ymax={.8} gutter={60} ticks={[-1, -.2, .2, 1]} xLabel="residual r = y − f" yLabel="ε-insensitive loss, ε = .2" curves={[{ hue: c.query, fn: r => Math.max(0, Math.abs(r) - .2) }]} dots={s.residuals.map(r => ({ x: r, y: Math.max(0, Math.abs(r) - .2), hue: c.first }))}>
    {({ px, py }) => <g><Wire x1={px(-.2)} x2={px(.2)} y1={py(0)} y2={py(0)} hue={c.query} strokeWidth={4}/><Text x={px(0)} y={py(0) + 46} anchor="middle" hue={c.query}>flat for |r| ≤ .2</Text></g>}
  </Curve>
    <PullbackFlow label="Four residual seeds multiply both named coordinates; sums and the penalty precede the simultaneous update" rowNames={['ID 0', 'ID 1', 'ID 2', 'ID 3']} matrix={matrix} gw={s.gw} gb={s.gb} after={s.after} afterB={s.afterB}/>
    <p className="svm-flow-key">Seed = −C·sign(r) for rows outside the tube and 0 inside, with C=.7. Each weight derivative sums its seed·coordinate column and adds the old weight [.35, −.12]; the bias derivative sums the seeds. Both new values use the same saved old state w=[.35, −.12], b=.08 and η=.02. Only rows 1 and 2 lie outside the tube here, and the intercept stays unpenalized.</p></>;
}
