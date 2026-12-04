import { useEffect, useId, useMemo, useState } from 'react';
import { FlowLab, FlowSlider } from './LessonFlow.jsx';
import { spectrumCounts, dot, nystrom, rbfMatrix, rffTransform, browserFrequencies } from '../../data/svm-reading-flow-models.js';
import observations from '../../data/svm-reading-flow-observations.js';
import { Scene, Text, Wire, Port, Grid, Fit, number as n, vectorText as v, colors as c, FlowControls, FlowReadout, ExactInput, Select, Reset, ExactTable } from './SvmReadingFlowDrawing.jsx';
import { Stack, Cell } from './SvmReadingFlowStack.jsx';

const wordHue = word => ({ AA: c.first, AC: c.positive, CA: c.second, CC: c.query, A: c.first, C: c.second })[word] || (word[0] === 'A' ? c.first : c.second);
function SequenceEntry({ label, value, onChange, revision }) {
  const id = useId(), [draft, setDraft] = useState(value), [error, setError] = useState('');
  useEffect(() => { setDraft(value); setError(''); }, [value, revision]);
  const apply = () => { try { spectrumCounts(draft, 1); onChange(draft); setError(''); } catch (e) { setError(e.message); } };
  return <div className="svm-flow-exact"><label htmlFor={id}>{label}</label><span className="svm-flow-entry"><input id={id} aria-describedby={error ? `${id}-error` : undefined} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}/><button type="button" onClick={apply}>Apply</button></span>{error && <span id={`${id}-error`} role="alert">{error} The last valid sequence stays in use.</span>}</div>;
}
function WindowScene({ windows, words, counts, perRow, binsPerRow, arrows, label }) {
  const pitch = 62, rowsW = Math.max(1, Math.ceil(windows.length / perRow)), binTop = 30 + rowsW * 64 + (arrows ? 60 : 24), binW = (Math.min(binsPerRow, words.length) * 98);
  const width = Math.max(20 + Math.min(perRow, Math.max(1, windows.length)) * pitch + 20, 40 + binW, 420), binRows = Math.ceil(words.length / binsPerRow);
  const binAt = i => [20 + (i % binsPerRow) * 98, binTop + Math.floor(i / binsPerRow) * 80];
  return <Scene label={label} width={width} height={binTop + binRows * 80 + 4}>
    {windows.map((window, i) => { const x = 20 + (i % perRow) * pitch, y = 30 + Math.floor(i / perRow) * 64; const [bx] = binAt(words.indexOf(window.word)); return <g key={i}>
      <Text x={x} y={y} hue={wordHue(window.word)}>{window.word}</Text><Text x={x} y={y + 26}>at {window.index}</Text>
      {arrows && <Wire x1={x + 14} y1={y + 36} x2={bx + 44} y2={binTop - 2} hue={wordHue(window.word)} arrow/>}</g>; })}
    {!windows.length && <Text x={20} y={30}>no windows: the count vector is zero</Text>}
    {words.map((word, i) => { const [x, y] = binAt(i); return <Cell key={word} x={x} y={y} width={88} label={word} value={counts[i]} hue={wordHue(word)}/>; })}
  </Scene>;
}
export function SequenceWindows() {
  const [left, setLeft] = useState('ACACA'), [right, setRight] = useState('CACAC'), [k, setK] = useState(2), [revision, setRevision] = useState(0), strings = [left, right, 'AACCA'], rows = strings.map(text => spectrumCounts(text, k));
  const words = Array.from({ length: 2 ** k }, (_, i) => i.toString(2).padStart(k, '0').replaceAll('0', 'A').replaceAll('1', 'C'));
  const counts = rows.map(row => words.map(word => row.counts[word] || 0)), raw = dot(counts[0], counts[1]), norm = Math.sqrt(dot(counts[0], counts[0]) * dot(counts[1], counts[1]));
  const reset = () => { setLeft('ACACA'); setRight('CACAC'); setK(2); setRevision(r => r + 1); };
  const label = `The first sequence's overlapping pieces of length ${k} enter their identity bins`;
  const products = words.map((word, i) => ({ label: word, value: `${counts[0][i]}×${counts[1][i]} = ${counts[0][i] * counts[1][i]}`, hue: wordHue(word) }));
  const productRows = []; for (let i = 0; i < products.length; i += 4) productRows.push(products.slice(i, i + 4));
  return <FlowLab label="Overlapping sequence windows become named count coordinates">
    <Fit wideWidth={760} wide={<WindowScene windows={rows[0].windows} words={words} counts={counts[0]} perRow={12} binsPerRow={8} arrows label={label}/>} narrow={<WindowScene windows={rows[0].windows} words={words} counts={counts[0]} perRow={6} binsPerRow={4} arrows={false} label={label}/>}/>
    <p className="svm-flow-key">First sequence “{left || '(empty)'}”: {rows[0].windows.length} overlapping windows of {k} letters. Each window's colour matches its bin; the bin counts a piece wherever it occurs.</p>
    <FlowControls><SequenceEntry label="First A/C sequence (0–12 letters)" value={left} onChange={setLeft} revision={revision}/><SequenceEntry label="Second A/C sequence (0–12 letters)" value={right} onChange={setRight} revision={revision}/><FlowSlider name="Piece length k" value={k} onChange={setK} min={1} max={3} step={1}/><Reset onClick={reset}/></FlowControls>
    <FlowReadout>The unnormalized kernel between the two current strings is {raw}; the normalized similarity is {norm ? n(raw / norm) : 'not defined, because at least one count vector is zero'}.</FlowReadout>
    <Stack label="Count-coordinate products join the sequence kernel" rows={[...productRows, [{ label: 'sum of matching products', value: `= ${raw}`, hue: c.computed }]]}/>
    <ExactTable caption="Count vectors, including the fixed third sequence AACCA" columns={['String', ...words]} rows={strings.map((text, i) => [text === '' ? '(empty)' : text, ...counts[i]])}/>
  </FlowLab>;
}
export function StorageRoutes() {
  const [rows, setRows] = useState(10000), [supports, setSupports] = useState(200), [features, setFeatures] = useState(13), [revision, setRevision] = useState(0);
  return <FlowLab label="Count exact Gram storage separately from support and linear prediction routes"><div className="svm-flow-paired svm-flow-figure">
    <Scene label="A full n by n Gram matrix" width={300} height={250}>{Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => <rect key={`${i}-${j}`} x={20 + j * 21} y={40 + i * 21} width="21" height="21" stroke="#747e91" fill={i < 2 ? '#89baff20' : 'none'}/>))}<Text x={20} y={26}>full Gram, n × n</Text><Text x={200} y={70}>cached</Text><Text x={200} y={92}>rows</Text><Text x={20} y={240}>8n² = {n(8 * rows ** 2)} bytes</Text></Scene>
  </div>
    <FlowControls><ExactInput name="Training count n (1–1,000,000)" value={rows} min={1} max={1000000} integer revision={revision} onChange={value => { setRows(value); setSupports(Math.min(value, supports)); }}/><ExactInput name={`Support count nSV (0–${rows})`} value={supports} min={0} max={rows} integer revision={revision} onChange={setSupports}/><ExactInput name="Feature count d (1–20)" value={features} min={1} max={20} integer revision={revision} onChange={setFeatures}/><Reset onClick={() => { setRows(10000); setSupports(200); setFeatures(13); setRevision(r => r + 1); }}/></FlowControls><FlowReadout>At n={rows}, a dense float64 Gram alone occupies {n(8 * rows ** 2)} bytes ({n(8 * rows ** 2 / 1e6)} decimal MB). Query work depends on the {supports} saved support rows and {features} features; a linear score can use one collapsed weight vector.</FlowReadout>
    <div className="svm-flow-paired svm-flow-figure">    <Scene label="A query compared with the saved support rows" width={300} height={250}><Text x={20} y={26}>query → support rows</Text>{Array.from({ length: Math.min(4, supports) }, (_, i) => <g key={i}><circle cx={40} cy={64 + i * 42} r="6" fill={c.neutral}/><Wire x1={48} y1={64 + i * 42} x2={168} y2={124} arrow/></g>)}{supports === 0 && <Text x={20} y={70}>no support rows</Text>}<rect x={170} y={104} width={110} height={40} fill="none" stroke={c.query}/><Text x={225} y={130} anchor="middle" hue={c.query}>query</Text><Text x={20} y={240}>work ∝ nSV × d = {n(supports * features)}</Text></Scene>
    <Scene label="A linear model collapsed to one weight vector" width={300} height={250}><Text x={20} y={26}>linear: one weight w</Text>{Array.from({ length: Math.min(features, 10) }, (_, i) => <rect key={i} x={20 + i * 26} y={90} width="22" height="40" fill="none" stroke={c.first}/>)}<Text x={20} y={170}>w·x + b uses {features} products</Text></Scene>
</div><p className="svm-flow-key">The grid shows the shape of the stored matrix, not 64 observations; the circles show the route, not every support row. Training storage, saved support state and one-query work are different quantities, and no timing is inferred from them.</p></FlowLab>;
}
export function FourierFeatures({ state, setState, revision, reset }) {
  const [components, setComponents] = useState(12), [selected, setSelected] = useState(0), saved = observations['kernel-feature-mechanisms'];
  const dimensions = state.training[0].length, exactDraw = dimensions === 2 && components === 12;
  const frequencies = useMemo(() => exactDraw ? { omega: saved.rff.omega.map(row => row.map(x => x * Math.sqrt(state.gamma / .45))), phase: saved.rff.phase } : browserFrequencies(dimensions, components, state.gamma), [dimensions, components, state.gamma, exactDraw, saved]);
  const active = Math.min(selected, components - 1);
  const train = rffTransform(state.training, frequencies.omega, frequencies.phase), query = rffTransform(state.queries, frequencies.omega, frequencies.phase), z = train[0], projection = dot(state.training[0], frequencies.omega.map(row => row[active]));
  const finiteGram = train.map(row => train.map(other => dot(row, other))), exact = rbfMatrix(state.training, state.training, state.gamma), difference = Math.max(...finiteGram.flatMap((row, i) => row.map((x, j) => Math.abs(x - exact[i][j]))));
  const queryDot = dot(query[0], train[0]), exactQuery = rbfMatrix([state.queries[0]], [state.training[0]], state.gamma)[0][0];
  useEffect(() => setSelected(i => Math.min(i, components - 1)), [components]);
  const lanes = [{ omega: '[1, 0]', dot: .5, phase: 0, phaseText: '+ 0', feature: Math.cos(.5), hue: c.first }, { omega: '[0, 1]', dot: -.25, phase: Math.PI / 2, phaseText: '+ π/2', feature: Math.sin(.25), hue: c.second }];
  const handWide = <Scene label="Hand frequencies expose the dot, phase, cosine and scale operations without claiming a random draw" width={740} height={240}>
    {lanes.map((row, i) => { const y = 45 + i * 115; return <g key={i}><Port x={20} y={y} label={`hand ω${i ? '₂' : '₁'}`} value={row.omega} hue={row.hue} width={100}/><Wire x1={120} y1={y + 20} x2={148} y2={y + 20} arrow/><Port x={150} y={y} label="dot x=(.5, −.25)" value={n(row.dot)} hue={row.hue} width={170}/><Wire x1={320} y1={y + 20} x2={348} y2={y + 20} arrow/><Port x={350} y={y} label={`phase ${row.phaseText}`} value={n(row.dot + row.phase)} hue={row.hue} width={150}/><Wire x1={500} y1={y + 20} x2={528} y2={y + 20} arrow/><Port x={530} y={y} label="cos, then × √(2/2)" value={n(row.feature)} hue={row.hue} width={190}/></g>; })}
  </Scene>;
  const handNarrow = <Stack label="Hand frequencies expose the dot, phase, cosine and scale operations, stacked" rows={[lanes.map((row, i) => ({ label: `hand ω${i ? '₂' : '₁'}`, value: row.omega, hue: row.hue })), lanes.map(row => ({ label: 'dot x', value: n(row.dot), hue: row.hue })), lanes.map(row => ({ label: `phase ${row.phaseText}`, value: n(row.dot + row.phase), hue: row.hue })), lanes.map(row => ({ label: 'cos × √(2/2)', value: n(row.feature), hue: row.hue }))]}/>;
  const traceWide = <Scene label="One active frequency's coordinate construction from the first training row" width={740} height={110}>
    <Port x={20} y={45} label={`train-0 · ω${active}`} value={n(projection)} hue={c.first} width={180}/><Wire x1={200} y1={65} x2={233} y2={65} arrow/><Port x={235} y={45} label={`+ phase ${n(frequencies.phase[active])}`} value={n(projection + frequencies.phase[active])} hue={c.first} width={230}/><Wire x1={465} y1={65} x2={498} y2={65} arrow/><Port x={500} y={45} label={`cos × √(2/${components})`} value={n(z[active])} hue={c.first} width={220}/>
  </Scene>;
  const traceNarrow = <Stack label="One active frequency's coordinate construction from the first training row, stacked" rows={[[{ label: `train-0 · ω${active}`, value: n(projection), hue: c.first }], [{ label: `+ phase ${n(frequencies.phase[active])}`, value: n(projection + frequencies.phase[active]), hue: c.first }], [{ label: `cos × √(2/${components})`, value: n(z[active]), hue: c.first }]]}/>;
  return <><Fit wideWidth={740} wide={handWide} narrow={handNarrow}/>
    <p className="svm-flow-key">Then trace one coordinate of an actual random draw for the first saved training row:</p>
    <FlowLab label="Trace a random Fourier coordinate and compare the realized finite kernel">    <Fit wideWidth={740} wide={traceWide} narrow={traceNarrow}/>
    <FlowControls><Select name="Coordinate to trace" value={active} options={Array.from({ length: components }, (_, i) => [i, `feature ${i}`])} onChange={value => setSelected(Number(value))}/><ExactInput name="Gamma γ (.0001–10)" value={state.gamma} min={.0001} max={10} revision={revision} onChange={gamma => setState({ ...state, gamma })}/><ExactInput name="Number of features D (1–100)" value={components} min={1} max={100} integer revision={revision} onChange={setComponents}/><Reset onClick={() => { setComponents(12); setSelected(0); reset(); }}/></FlowControls>
    <FlowReadout>{exactDraw ? 'The 2 × 12 frequency and phase draw is the stored NumPy seed-17 state; γ rescales its fixed normal draws.' : 'This changed size uses a separately seeded browser generator, not the NumPy draw.'} Query-0 and train-0 feature dot product {n(queryDot)} versus exact RBF {n(exactQuery)}: difference {n(queryDot - exactQuery)}. Largest training-Gram error {n(difference)}. A finite feature Gram is a dot-product matrix and therefore PSD, while remaining an approximation to the RBF kernel.</FlowReadout>
    <ExactTable caption="Matching query-0 and train-0 Fourier coordinates multiply before their finite kernel sum" columns={['Feature', 'query-0 z', 'train-0 z', 'product']} rows={query[0].map((x, j) => [`feature ${j}`, n(x), n(train[0][j]), n(x * train[0][j])])}/>
  </FlowLab></>;
}
function LandmarkEntry({ state, onChange, revision }) {
  const id = useId(), joined = state.indices.join(', '), [draft, setDraft] = useState(joined), [error, setError] = useState('');
  useEffect(() => { setDraft(joined); setError(''); }, [joined, revision]);
  const apply = () => { try { if (!draft.trim() || draft.split(',').some(x => !/^\s*\d+\s*$/.test(x))) throw Error('Enter comma-separated unique training row IDs between 0 and 4.'); const indices = draft.split(',').map(Number); nystrom(state.training, indices, state.gamma, state.cutoff, state.queries); onChange(indices); setError(''); } catch (e) { setError(e.message); } };
  return <div className="svm-flow-exact"><label htmlFor={id}>Landmark training row IDs, in order</label><span className="svm-flow-entry"><input id={id} aria-describedby={error ? `${id}-error` : undefined} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}/><button type="button" onClick={apply}>Apply</button></span>{error && <span id={`${id}-error`} role="alert">{error} The last valid landmarks stay in use.</span>}</div>;
}
export function NystromHand() {
  const [similarity, setSimilarity] = useState(.39752398781664455), [revision, setRevision] = useState(0);
  const basisWide = <Scene label="Duplicate landmark rows act on the unit common and difference coefficient directions" width={700} height={330}>
    <Grid x={95} y={60} matrix={[[1, 1], [1, 1]]} rows={['ID 0', 'ID 1']} columns={['ID 0', 'ID 1']} cell={90}/>
    <Text x={320} y={50}>u₊ = (1, 1)/√2, u₋ = (1, −1)/√2</Text><Text x={320} y={84}>both of length 1; u₊ · u₋ = 0</Text><Text x={320} y={124} hue={c.first}>W u₊ = (√2, √2) = 2u₊</Text><Text x={320} y={160} hue={c.second}>W u₋ = (0, 0) = 0u₋</Text>
    <Wire x1={140} y1={280} x2={195} y2={225} hue={c.first} arrow strokeWidth={2}/><Wire x1={140} y1={280} x2={195} y2={320} hue={c.second} arrow strokeWidth={2}/><Text x={130} y={286} anchor="end">coefficients</Text><Text x={205} y={228} hue={c.first}>common u₊: λ₊ = 2, kept</Text><Text x={205} y={322} hue={c.second}>difference u₋: λ₋ = 0, discarded</Text>
  </Scene>;
  const basisNarrow = <Scene label="Duplicate landmark Gram and its unit common and difference directions, stacked" width={380} height={420}>
    <Grid x={110} y={50} cell={85} matrix={[[1, 1], [1, 1]]} rows={['ID 0', 'ID 1']} columns={['ID 0', 'ID 1']}/>
    <Text x={20} y={172}>u₊ = (1, 1)/√2, u₋ = (1, −1)/√2</Text><Text x={20} y={204}>lengths 1; u₊ · u₋ = 0</Text><Text x={20} y={240} hue={c.first}>W u₊ = 2u₊</Text><Text x={20} y={272} hue={c.second}>W u₋ = 0u₋</Text>
    <Wire x1={60} y1={350} x2={120} y2={300} hue={c.first} arrow strokeWidth={2}/><Wire x1={60} y1={350} x2={120} y2={400} hue={c.second} arrow strokeWidth={2}/><Text x={130} y={306} hue={c.first}>λ₊ = 2, kept</Text><Text x={130} y={406} hue={c.second}>λ₋ = 0, discarded</Text>
  </Scene>;
  const projWide = <Scene label="A query's duplicate similarities project and scale to one coordinate; the zero direction is discarded" width={760} height={250}>
    <Port x={20} y={50} label="B for IDs 0, 1" value={`[${n(similarity)}, ${n(similarity)}]`} width={200}/><Wire x1={220} y1={70} x2={248} y2={70} hue={c.first} arrow/><Port x={250} y={50} label="B · u₊ = k/√2 + k/√2" value={n(Math.SQRT2 * similarity)} hue={c.first} width={240}/><Wire x1={490} y1={70} x2={518} y2={70} hue={c.first} arrow/><Port x={520} y={50} label="÷ √λ₊ = √2" value={`feature ${n(similarity)}`} hue={c.first} width={220}/>
    <Wire x1={220} y1={80} x2={248} y2={175} hue={c.second} arrow/><Port x={250} y={160} label="B · u₋ = k/√2 − k/√2" value="0" hue={c.second} width={240}/><Text x={520} y={176}>λ₋ = 0 ≤ cutoff 2×10⁻¹²:</Text><Text x={520} y={206}>discard, never form 1/√0</Text>
  </Scene>;
  const projNarrow = <Stack label="A query's duplicate similarities project and scale to one coordinate, stacked" rows={[[{ label: 'B for IDs 0, 1', value: `[${n(similarity)}, ${n(similarity)}]` }], { cells: [{ label: 'B · u₊', value: n(Math.SQRT2 * similarity), hue: c.first }, { label: 'B · u₋', value: '0', hue: c.second }] }, { cells: [{ label: '÷ √λ₊ = √2', value: `feature ${n(similarity)}`, hue: c.first }, { label: 'λ₋ = 0: discard', value: 'no 1/√0', hue: c.second }], links: [[0, 0], [1, 1]] }]}/>;
  return <FlowLab label="Project similarities onto retained landmark directions before inverse-root scaling"><Fit wideWidth={700} wide={basisWide} narrow={basisNarrow}/><Fit wideWidth={760} wide={projWide} narrow={projNarrow}/>
    <FlowControls><ExactInput name="Similarity k to both copies (0–1)" value={similarity} min={0} max={1} revision={revision} onChange={setSimilarity}/><Reset onClick={() => { setSimilarity(.39752398781664455); setRevision(r => r + 1); }}/></FlowControls>
    <FlowReadout>At the duplicate location both features are 1; this row's feature is {n(similarity)}, its self dot product {n(similarity ** 2)} and its dot product with either duplicate row {n(similarity)}. The saved third row has k = exp(−.45 × 2.05) ≈ .39752.</FlowReadout></FlowLab>;
}
export function NystromFeatures({ state, setState, revision, reset }) {
  const result = useMemo(() => nystrom(state.training, state.indices, state.gamma, state.cutoff, state.queries), [state]);
  const m = state.indices.length, cell = Math.min(90, 300 / m), digits = m > 3 ? 3 : 5;
  return <FlowLab label="Build Nyström features from chosen landmark rows">
    <Scene label="Landmark Gram W with training identities on both axes" width={440} height={80 + m * 44}>
      <Grid x={130} y={45} cell={cell} matrix={result.W.map(row => row.map(x => n(x, digits)))} rows={state.indices.map(i => `train-${i}`)} columns={state.indices.map(i => `${i}`)} columnHues={[]}/>
    </Scene>
    <FlowControls><LandmarkEntry state={state} onChange={indices => setState({ ...state, indices })} revision={revision}/><ExactInput name="Gamma γ (.0001–10)" value={state.gamma} min={.0001} max={10} revision={revision} onChange={gamma => setState({ ...state, gamma })}/><Reset onClick={reset}/></FlowControls>
    <FlowReadout>W is {m} × {m} with rank {result.keep.length} above the cutoff {n(result.cutoff)}. B has shape {state.queries.length} × {m}; projection onto the {result.keep.length} retained directions and inverse-root scaling give {state.queries.length} × {result.keep.length} features. Eigenvector signs may differ between implementations while the feature dot products agree.</FlowReadout>
    <ExactTable caption="Every landmark eigenvalue and its retention decision" columns={['Direction', 'λ', 'Kept?']} rows={result.eigenvalues.map((e, i) => [i, n(e), result.keep.includes(i) ? 'yes' : 'no'])}/>
    <ExactTable caption="Query similarities B to the named landmark rows" columns={['Query', ...state.indices.map(i => `train-${i}`)]} rows={result.B.map((row, i) => [`query-${i}`, ...row.map(x => n(x))])}/>
    <ExactTable caption="Retained query feature matrix F = B Uᵣ Λᵣ⁻¹ᐟ²" columns={['Query', ...result.keep.map(k => `direction ${k}`)]} rows={result.features.map((row, i) => [`query-${i}`, ...row.map(x => n(x))])}/>
  </FlowLab>;
}
