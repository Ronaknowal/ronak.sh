import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Op, Plot, T, ink, num, ticksTo, vec, writes } from './XlstmShared.jsx';
import { addressed, ledger, records } from './XlstmMemoryFigures.jsx';
import { chunkMatrixRead, matrixScan, recurrentStorage, scalarScan, sigmoid } from '../../../data/xlstm-memory-models.js';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const two = v => num(v, 2);

/* ------------------------------------------------------------ section 2: a weighted average */

export function LedgerLab() {
  const [rows, setRows] = useState(ledger), [at, setAt] = useState(2), [keep, setKeep] = useState(0.5);
  const now = scalarScan(rows.map(r => ({ ...r, retention: keep })), 1, false)[2], set = (name, v) => setRows(replace(rows, at, { ...rows[at], [name]: v }));
  return <FlowLab id="xlstm-ledger" label="How far does one write pull the estimate?">
    <Canvas label={`Candidates ${rows.map(r => two(r.value)).join(', ')} with surviving weights ${now.weights.map(two).join(', ')}. The estimate is ${num(now.estimate)}`} height={158}>
      {E => { const x = (E - 236) / 2, X = v => x + 118 + v * 55; return <g>
        <T x={x + 118} y={11} c={ink.input}>candidate</T><T x={x + 236} y={11} a="end" c={ink.computed}>weight</T>
        <L plain c={ink.text} dash="4 3" p={[[X(now.estimate), 18], [X(now.estimate), 126]]} />
        {rows.map((r, j) => { const y = 33 + j * 30; return <g key={j}>
          <T x={x} y={y + 3.6} a="start" c={writes[j]} b={j === at}>write {j + 1}</T><L plain c={ink.axis} sw={1} p={[[X(-1), y], [X(1), y]]} />
          <Mark x={X(r.value)} y={y} c={writes[j]} size={Math.max(1.2, 13 * Math.sqrt(now.weights[j] / now.normalizer))} /><T x={x + 236} y={y + 3.6} a="end" c={j === at ? ink.text : ink.neutral}>{two(now.weights[j])}</T>
        </g>; })}
        <L plain c={ink.axis} p={[[X(-1), 126], [X(1), 126]]} /><Mark x={X(now.estimate)} y={126} c={ink.text} shape="triangle" size={5} />
        {[-1, 0, 1].map(v => <T key={v} x={X(v)} y={147} c={ink.muted}>{num(v)}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Write" options={[[0, '1'], [1, '2'], [2, '3']]} value={at} onChange={setAt} />
      <FlowSlider name={`Candidate ${at + 1}`} value={rows[at].value} min={-1} max={1} step={0.05} format={two} onChange={v => set('value', v)} />
      <FlowSlider name={`Write weight ${at + 1}`} value={Number(Math.exp(rows[at].writeLog).toFixed(6))} min={0.5} max={12} step={0.5} format={two} onChange={v => set('writeLog', Math.log(v))} />
      <FlowSlider name="Old totals kept at each step" value={keep} min={0.05} max={1} step={0.05} format={two} onChange={setKeep} />
    </FlowControls>
    <FlowReadout>The estimate is <strong>{num(now.estimate)}</strong>. Write {at + 1} supplies {num(100 * now.weights[at] / now.normalizer, 1)}% of the weight.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3: huge write weights */

export function ScaleLab() {
  const [shift, setShift] = useState(40), r = scalarScan(ledger, 0.75, true, shift)[2], log = Math.log(r.normalizer) + r.log_scale, digits = log / Math.LN10;
  return <FlowLab id="xlstm-scale" label="What happens to the raw total when every write weight grows?">
    <Canvas label={`The raw mass is about ten to the power ${num(digits, 1)}. The stored mass is ${num(r.normalizer)}`} max={420} height={118}>
      {E => { const X = v => 10 + v / 450 * (E - 24); return <g>
        <T x={X(38.5) + 4} y={11} a="start" c={ink.muted}>float32 limit</T><T x={X(308) - 4} y={27} a="end" c={ink.muted}>float64 limit</T>
        <L plain c={ink.line} dash="3 3" p={[[X(38.5), 3], [X(38.5), 92]]} /><L plain c={ink.line} dash="3 3" p={[[X(308), 18], [X(308), 92]]} />
        {[48, 76].map(y => <L key={y} plain c={ink.axis} p={[[X(0), y], [X(450), y]]} />)}
        <Mark x={X(digits)} y={48} c={ink.backward} size={5} /><Mark x={X(0)} y={76} c={ink.computed} shape="square" size={4.4} />
        {[0, 100, 200, 300, 400].map(v => <T key={v} x={X(v)} y={113} a={v ? 'middle' : 'start'} c={ink.muted}>{v}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Added to every log-weight" value={shift} min={0} max={1000} step={10} onChange={setShift} /></FlowControls>
    <Key items={[{ name: 'raw n', shape: 'circle', c: ink.backward }, { name: `stored n′ = ${num(r.normalizer)}, m = ${num(r.log_scale)}`, shape: 'square', c: ink.computed }]} />
    <FlowReadout>The axis counts powers of ten. The raw total is about ten to the power {Math.round(digits)}{digits > 308 ? ', more than any ordinary number can hold' : digits > 38.5 ? ', too many for float32' : ''}. The output is still <strong>{num(r.hidden)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: write under one key, ask with another */

export function ReadLab() {
  const [key, setKey] = useState([1, 0]), [query, setQuery] = useState([1, 0]);
  const r = matrixScan(replace(addressed, 2, { ...addressed[2], key, query }), { stabilized: false })[2];
  return <FlowLab id="xlstm-read" label="What does a query get back from the matrix?">
    <Canvas label={`Query ${vec(query)} reads ${vec(r.read)} from the matrix`} height={166}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 20} y={11} c={ink.input}>q</T><T x={x + 112} y={11} c={ink.computed}>C</T><T x={x + 210} y={11} c={ink.computed}>n</T>
        <Cells x={x} y={18} w={40} rows={query.map(v => [two(v)])} c={ink.input} /><T x={x + 49} y={39.6}>×</T>
        <Cells x={x + 58} y={18} w={54} rows={r.cell.map(row => row.map(two))} /><Cells x={x + 184} y={18} w={52} rows={r.normalizer.map(v => [two(v)])} />
        {[85, 139, 210].map(v => <L key={v} p={[[x + v, 54], [x + v, 71]]} />)}
        <T x={x} y={85.6} a="start" c={ink.text}>totals</T><Cells x={x + 58} y={72} w={54} rows={[r.numerator.map(two)]} /><Cells x={x + 184} y={72} w={52} rows={[[two(r.mass)]]} />
        <L p={[[x + 85, 90], [x + 85, 139]]} /><L p={[[x + 139, 90], [x + 139, 139]]} /><L p={[[x + 210, 90], [x + 210, 101]]} plain />
        <Cells x={x + 184} y={102} w={52} rows={[[two(r.denominator)]]} c={ink.text} />
        <L plain p={[[x + 184, 111], [x + 146, 111]]} /><L plain p={[[x + 132, 111], [x + 92, 111]]} /><Op x={x + 85} y={111} sign="÷" /><Op x={x + 139} y={111} sign="÷" />
        <T x={x} y={153.6} a="start" c={ink.text}>read</T><Cells x={x + 58} y={140} w={54} rows={[r.read.map(two)]} sw={2.6} />
        <T x={x + 236} y={135} a="end">at least 1</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      {[0, 1].map(i => <FlowSlider key={`k${i}`} name={`Third key, number ${i + 1}`} value={key[i]} min={-2} max={2} step={0.25} format={two} onChange={v => setKey(replace(key, i, v))} />)}
      {[0, 1].map(i => <FlowSlider key={`q${i}`} name={`Query, number ${i + 1}`} value={query[i]} min={-2} max={2} step={0.25} format={two} onChange={v => setQuery(replace(query, i, v))} />)}
    </FlowControls>
    <FlowReadout>The read is <strong>{vec(r.read)}</strong>. {Math.abs(r.mass) < 1 ? 'The match is smaller than 1, so the floor of 1 divides.' : 'The size of the match divides.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: chunks */

export function ChunkLab() {
  const [size, setSize] = useState(3), [reset, setReset] = useState(false);
  const whole = matrixScan(records, { stabilized: false }).map(r => r.read[0]), parts = chunkMatrixRead(records, size, null, reset).outputs.map(r => r.read[0]);
  const gap = Math.max(...parts.map((v, i) => Math.abs(v - whole[i]))), first = parts.findIndex((v, i) => Math.abs(v - whole[i]) > 1e-9);
  return <FlowLab id="xlstm-chunks" label="Does cutting the sequence into chunks change the answers?">
    <Canvas label={`Seven records in chunks of ${size}. The memory ${reset ? 'is cleared' : 'is passed on'} between chunks`} height={58}>
      {E => { const x = (E - 236) / 2; return <g>{records.map((_, i) => { const c = x + i * 34.4, cut = i && i % size === 0; return <g key={i}>
        <Cells x={c} y={4} w={24} rows={[[String(i + 1)]]} c={ink.input} />
        {i > 0 && (cut ? (reset ? <><L plain c={ink.backward} sw={2.2} p={[[c - 8.4, 10], [c - 2, 16]]} /><L plain c={ink.backward} sw={2.2} p={[[c - 8.4, 16], [c - 2, 10]]} /></> : <L sw={2.4} c={ink.computed} p={[[c - 10, 13], [c - 1, 13]]} />) : <L plain c={ink.axis} p={[[c - 10, 13], [c, 13]]} />)}
        {i % size === 0 && <L plain c={ink.neutral} sw={2} p={[[c, 27], [c, 32], [x + (Math.min(i + size, 7) - 1) * 34.4 + 24, 32], [x + (Math.min(i + size, 7) - 1) * 34.4 + 24, 27]]} />}
      </g>; })}<T x={x + 118} y={51}>{size >= 7 ? 'one chunk' : `chunks of ${size}`}</T></g>; }}
    </Canvas>
    <Plot label="The first number of the read at each of seven records, in one pass and in chunks" h={110} left={28} pad={10} x={[1, 2, 3, 4, 5, 6, 7]} y={[-4, -2, 0, 2, 4, 6]} xName="record" yName="read, first number">
      {({ X, Y }) => <g><L plain c={writes[0]} sw={2} p={whole.map((v, i) => [X(i + 1), Y(v)])} />{whole.map((v, i) => <Mark key={i} x={X(i + 1)} y={Y(v)} c={writes[0]} size={6.5} hollow />)}{parts.map((v, i) => <Mark key={i} x={X(i + 1)} y={Y(v)} c={writes[1]} size={3.6} shape="cross" />)}</g>}
    </Plot>
    <FlowControls>
      <FlowSlider name="Records per chunk" value={size} min={1} max={7} step={1} onChange={setSize} />
      <FlowChoice label="Between chunks" options={[[false, 'pass memory on'], [true, 'clear memory']]} value={reset} onChange={setReset} />
    </FlowControls>
    <Key items={[{ name: 'one pass', shape: 'circle', c: writes[0], hollow: true }, { name: 'in chunks', shape: 'cross', c: writes[1] }]} />
    <FlowReadout>{first < 0 ? 'Every answer is the same as in one pass.' : <>The answers first differ at record <strong>{first + 1}</strong>. The largest difference is {num(gap, 2)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: variants and state size */

export function WriteCurveLab() {
  const [a, setA] = useState(-3), values = [Math.exp(a), sigmoid(a)], normal = w => [1, 2].map(v => w * v / Math.sqrt(2.5 * w * w + 1e-6));
  return <FlowLab id="xlstm-write-curves" label="When do the exponential and the sigmoid write agree?">
    <Plot label={`At preactivation ${num(a, 1)} the exponential write is ${num(values[0])} and the sigmoid write is ${num(values[1])}`} h={110} left={28} pad={8} x={[-6, -4, -2, 0, 1]} y={[0, 1, 2, 3]} xName="write preactivation a" yName="write weight">
      {({ X, Y }) => <g>{[Math.exp, sigmoid].map((fn, i) => <g key={i}><L plain c={writes[i]} sw={2.2} p={Array.from({ length: 71 }, (_, j) => [X(-6 + j / 10), Y(fn(-6 + j / 10))])} /><Mark x={X(a)} y={Y(values[i])} c={writes[i]} shape={i ? 'diamond' : 'circle'} size={4.6} /></g>)}</g>}
    </Plot>
    <FlowControls><FlowSlider name="Write preactivation a" value={a} min={-6} max={1} step={0.1} format={v => num(v, 1)} onChange={setA} /></FlowControls>
    <Key items={[{ name: `exponential: ${num(values[0], 4)}`, shape: 'circle', c: writes[0] }, { name: `sigmoid: ${num(values[1], 4)}`, shape: 'diamond', c: writes[1] }]} />
    <FlowReadout>After RMS normalization, the signal [1, 2] written with either weight is {vec(normal(values[0]), 4)} and {vec(normal(values[1]), 4)}.</FlowReadout>
  </FlowLab>;
}

export function StateSizeLab() {
  const [heads, setHeads] = useState(8), [kd, setKd] = useState(256), [vd, setVd] = useState(512), [tokens, setTokens] = useState(1024);
  const mib = 1048576, state = Number(recurrentStorage(32, heads, kd, vd).totalBytes) / mib, cache = 32 * 8 * 128 * 2 * 4 / mib, top = Math.max(state, cache * 2048) * 1.15, y = ticksTo(top);
  return <FlowLab id="xlstm-state-size" label="When is the fixed state smaller than a growing cache?">
    <Plot label={`The matrix state takes ${num(state, 1)} MiB at every length. The attention cache takes ${num(cache * tokens, 1)} MiB after ${tokens} tokens`} h={120} left={42} pad={8} x={[0, 512, 1024, 1536, 2048]} y={y} xName="tokens read" yName="MiB per sequence">
      {({ X, Y }) => <g><L plain c={ink.computed} sw={2.4} p={[[X(0), Y(state)], [X(2048), Y(state)]]} /><L plain c={writes[0]} sw={2.4} p={[[X(0), Y(0)], [X(2048), Y(cache * 2048)]]} />
        <Mark x={X(tokens)} y={Y(state)} c={ink.computed} shape="square" size={4.2} /><Mark x={X(tokens)} y={Y(cache * tokens)} c={writes[0]} size={4.6} /></g>}
    </Plot>
    <FlowControls>
      <FlowSlider name="Tokens read" value={tokens} min={0} max={2048} step={32} format={v => v.toLocaleString('en-US')} onChange={setTokens} />
      <FlowSlider name="Matrix heads" value={heads} min={1} max={16} step={1} onChange={setHeads} />
      <FlowSlider name="Key width" value={kd} min={64} max={512} step={64} onChange={setKd} />
      <FlowSlider name="Value width" value={vd} min={64} max={1024} step={64} onChange={setVd} />
    </FlowControls>
    <Key items={[{ name: `matrix state: ${num(state, 2)} MiB`, shape: 'square', c: ink.computed }, { name: `attention cache: ${num(cache * tokens, 2)} MiB`, shape: 'circle', c: writes[0] }]} />
  </FlowLab>;
}
