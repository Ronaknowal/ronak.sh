import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, L, R, T, down, hues, ink, names, num, right, vec } from './XaShared.jsx';
import { CreditDrawing } from './XaReadFigures.jsx';
import { attention, crossBlock, exactFixture, pullback } from '../../../data/cross-attention-flow-models.js';
import examples from '../../../data/cross-attention-examples.json';

const start = exactFixture();
const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));

export function MatchLab() {
  const [query, setQuery] = useState([1.4, 0]);
  const r = attention([query], start.key, start.value), shares = r.weights[0];
  return <FlowLab id="xa-match" label="Which rows does the question read when it asks for something else?">
    <Canvas label={`Shares of A, B and C: ${shares.map(v => num(v)).join(', ')}. Returned row ${vec(r.output[0], 2)}`} height={106}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 48} y={12}>key</T><T x={x + 140} y={12} c={ink.computed}>share</T>
        {shares.map((v, i) => { const y = 20 + i * 22; return <g key={i}><T x={x + 4} y={y + 12.6} c={hues[i]}>{names[i]}</T>
          <T x={x + 14} y={y + 12.6} a="start">{vec(start.key[i], 2)}</T><R x={x + 92} y={y + 2} w={Math.max(0.6, 104 * v)} h={14} r={0} c={hues[i]} fill={hues[i]} o={0.55} /><T x={x + 236} y={y + 12.6} a="end" c={ink.text}>{v.toFixed(2)}</T></g>; })}
        <T x={x + 14} y={100} a="start" c={ink.computed}>returned</T><T x={x + 92} y={100} a="start" c={ink.text} b>{vec(r.output[0], 1)}</T>
      </g>; }}
    </Canvas>
    <FlowControls>{[0, 1].map(i => <FlowSlider key={i} name={`Query, coordinate ${i}`} value={query[i]} min={-5} max={5} step={0.2} format={v => num(v, 1)} onChange={v => setQuery(replace(query, i, v))} />)}</FlowControls>
    <FlowReadout>{Math.max(...shares) - Math.min(...shares) < 0.005 ? 'All three rows count equally.' : <>Row <strong>{names[shares.indexOf(Math.max(...shares))]}</strong> has the largest share, <strong>{Math.max(...shares).toFixed(2)}</strong>.</>} The three values did not change; only their mixture did.</FlowReadout>
  </FlowLab>;
}

export function PermissionLab() {
  const [open, setOpen] = useState(false), [carried, setCarried] = useState([2, 2]);
  const value = [...start.value.slice(0, 2), carried], r = attention(start.query, start.key, value, [[true, true, open], [true, true, true]]);
  return <FlowLab id="xa-permission" label="Can a forbidden row still change an answer?">
    <Canvas label={`Question 0 returns ${vec(r.output[0], 2)} and question 1 returns ${vec(r.output[1], 2)}`} height={146}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x} y={42} a="start">value</T>{value.map((v, j) => <g key={j}><T x={x + 73 + j * 34} y={12} c={hues[j]}>{names[j]}</T><Cells x={x + 58 + j * 34} y={20} w={31} h={17} rows={v.map(n => [num(n)])} c={hues[j]} /></g>)}
        <T x={x + 199} y={74} c={ink.computed}>returned</T>
        {[0, 1].map(i => { const y = 82 + i * 34; return <g key={i}><T x={x} y={y + 15} a="start" c={ink.input}>reader {i}</T>
          {r.weights[i].map((v, j) => { const ok = j < 2 || i || open; return <Cells key={j} x={x + 58 + j * 34} y={y} w={31} h={24} rows={[[ok ? v.toFixed(2) : '×']]} c={ok ? hues[j] : ink.axis} text={ok ? ink.text : ink.muted} dash={ok ? undefined : '3 3'} />; })}
          <T x={x + 236} y={y + 15} a="end" c={ink.text} b>{r.output[i].map(v => num(v, 1)).join(', ')}</T></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Reader 0 may read C" options={[[false, 'no'], [true, 'yes']]} value={open} onChange={setOpen} />
      {[0, 1].map(i => <FlowSlider key={i} name={`Value of C, coordinate ${i}`} value={carried[i]} min={-10} max={10} step={1} onChange={v => setCarried(replace(carried, i, v))} />)}
    </FlowControls>
    <FlowReadout>Reader 0 gets <strong>{vec(r.output[0], 3)}</strong>. {open ? 'It reads C, so the sliders change this answer.' : 'It may not read C, so the sliders cannot change this answer.'} Reader 1 gets {vec(r.output[1], 3)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 2 */

export function ShapesLab() {
  const [size, setSize] = useState({ T: 4, S: 7, k: 5, v: 3 }), u = 6, { T: t, S: s, k, v } = size;
  const rows = [[['Q', t, k, ink.input], ['K, flipped', k, s, ink.computed], ['shares', t, s, ink.computed]], [['shares', t, s, ink.computed], ['V', s, v, ink.computed], ['result', t, v, ink.text]]];
  return <FlowLab id="xa-shapes" label="Which size does each count decide?">
    <Canvas label={`Shares are ${t} by ${s} and the result is ${t} by ${v}`} height={186}>
      {E => { const x = (E - 236) / 2; return <g>{rows.map((row, r) => row.map(([name, h, w, c], i) => { const cx = x + 36 + i * 82, cy = 60 + r * 94; return <g key={name + r}>
        <T x={cx} y={r * 94 + 12} c={c}>{name}</T><T x={cx} y={r * 94 + 25} c={ink.text}>{h} × {w}</T>
        {Array.from({ length: h * w }, (_, n) => <R key={n} x={cx - w * u / 2 + (n % w) * u} y={cy - h * u / 2 + Math.floor(n / w) * u} w={u} h={u} r={0} c={c} sw={1} fill={ink.fill} />)}
        {i < 2 && <T x={cx + 41} y={cy + 3.6}>{i ? '=' : '×'}</T>}</g>; }))}</g>; }}
    </Canvas>
    <FlowControls>{[['T', 'Question rows, T'], ['S', 'Memory rows, S'], ['k', 'Matching width'], ['v', 'Carried width']].map(([key, name]) => <FlowSlider key={key} name={name} value={size[key]} min={1} max={9} step={1} onChange={n => setSize({ ...size, [key]: n })} />)}</FlowControls>
    <FlowReadout>The result has <strong>{t}</strong> {t === 1 ? 'row' : 'rows'}, one per question row, and width <strong>{v}</strong>. The {s} memory {s === 1 ? 'row is' : 'rows are'} used up inside the sum.</FlowReadout>
  </FlowLab>;
}

export function PairingLab() {
  const [mode, setMode] = useState('stored'), back = [2, 1, 0], asIs = [0, 1, 2];
  const kOrder = mode === 'pairs' ? back : asIs, values = mode === 'stored' ? asIs : back;
  const r = attention([start.query[0]], kOrder.map(i => start.key[i]), values.map(i => start.value[i])), same = Math.abs(r.output[0][0] - 1.5) + Math.abs(r.output[0][1] - 1.5) < 1e-9;
  return <FlowLab id="xa-pairing" label="Does the order of the stored rows matter?">
    <Canvas label={`Keys in the order ${kOrder.map(i => names[i]).join(', ')}, values in the order ${values.map(i => names[i]).join(', ')}. Returned ${vec(r.output[0], 2)}`} height={110}>
      {E => { const x = (E - 224) / 2; return <g>
        <T x={x + 48} y={12}>key of</T><T x={x + 112} y={12} c={ink.computed}>share</T><T x={x + 186} y={12}>value of</T>
        {kOrder.map((k, i) => { const y = 20 + i * 22; return <g key={i}><T x={x + 4} y={y + 12.6} c={ink.muted}>{i}</T>
          <Cells x={x + 32} y={y} w={32} rows={[[names[k]]]} c={hues[k]} />{right(x + 66, x + 86, y + 9)}<T x={x + 112} y={y + 12.6} c={ink.text}>× {r.weights[0][i].toFixed(2)}</T>
          <Cells x={x + 148} y={y} w={76} rows={[[`${names[values[i]]} ${vec(start.value[values[i]])}`]]} c={hues[values[i]]} /></g>; })}
        <T x={x + 136} y={102} a="end" c={ink.computed}>returned</T><T x={x + 148} y={102} a="start" c={ink.text} b>{vec(r.output[0], 2)}</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Order" options={[['stored', 'as stored'], ['pairs', 'reverse pairs'], ['values', 'reverse values only']]} value={mode} onChange={setMode} /></FlowControls>
    <FlowReadout>{same ? <>The answer is <strong>[1.5, 1.5]</strong>: every key still has its own value.</> : <>The answer changes to <strong>{vec(r.output[0], 2)}</strong>: key A now fetches the value of C.</>}</FlowReadout>
  </FlowLab>;
}

const raw = examples.cache.state, native = { qWeight: raw.in_proj_weight.slice(0, 8), qBias: raw.in_proj_bias.slice(0, 8), kWeight: raw.in_proj_weight.slice(8, 16), kBias: raw.in_proj_bias.slice(8, 16), vWeight: raw.in_proj_weight.slice(16), vBias: raw.in_proj_bias.slice(16), oWeight: raw['out_proj.weight'], oBias: raw['out_proj.bias'] };
/** The random two-head layer of section 7: three questions, five memory rows, width 8. */
export const layerRead = (memory = examples.cache.memory, allowed = examples.cache.allowed) => crossBlock(examples.cache.query, memory, native, 2, allowed);
const everyone = examples.cache.allowed.map(row => row.map(() => true));

export function HeadsLab() {
  const [reader, setReader] = useState(2), r = layerRead(undefined, everyone);
  const best = r.reads.map(h => h.weights[reader].indexOf(Math.max(...h.weights[reader])));
  return <FlowLab id="xa-heads" label="How do two heads build one answer?">
    <Canvas label={`Two heads read the same five memory rows with different shares. Their four numbers each are joined and mapped to eight`} height={212}>
      {E => { const x = (E - 236) / 2; return <g>
        {r.reads.map((h, i) => { const x0 = x + i * 124; return <g key={i}><T x={x0 + 56} y={12} c={ink.text}>head {i}</T>
          {h.weights[reader].map((v, j) => { const y = 18 + j * 19; return <g key={j}><T x={x0 + 4} y={y + 12} c={hues[j]}>{names[j]}</T><R x={x0 + 12} y={y + 2} w={Math.max(0.6, 70 * v)} h={12} r={0} c={hues[j]} fill={hues[j]} o={0.55} /><T x={x0 + 112} y={y + 12} a="end">{v.toFixed(2)}</T></g>; })}
          {down(x0 + 56, 114, 123)}<Cells x={x0} y={125} w={28} rows={[h.output[reader].map(v => num(v, 1))]} />
          <L plain p={[[x0 + 56, 144], [x0 + 56, 151], [x + 118, 151]]} /></g>; })}
        {down(x + 118, 151, 163)}<T x={x + 126} y={166} a="start" c={ink.param}>output map</T><T x={x + 60} y={166} c={ink.computed}>answer</T>
        <Cells x={x + 2} y={174} w={29} rows={[r.output[reader].map(v => num(v, 1))]} sw={2.4} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Question" options={[[0, '1'], [1, '2'], [2, '3']]} value={reader} onChange={setReader} /></FlowControls>
    <FlowReadout>Head 0 reads row <strong>{names[best[0]]}</strong> most; head 1 reads row <strong>{names[best[1]]}</strong> most.</FlowReadout>
  </FlowLab>;
}

export function CreditLab() {
  const [carried, setCarried] = useState([2, 2]), value = [...start.value.slice(0, 2), carried];
  const tape = attention([start.query[0]], start.key, value), error = [tape.output[0][0] - 0.5, tape.output[0][1] - 2.5], back = pullback(tape, [error]);
  const agree = back.dWeights[0], mean = agree.reduce((a, v, i) => a + v * tape.weights[0][i], 0);
  return <FlowLab id="xa-credit" label="When does a row learn through its key, and when through its value?">
    <CreditDrawing parts={agree.map((v, i) => ({ value: back.dValue[i], agree: v, centred: v - mean, key: back.dKey[i][0] }))} />
    <FlowControls>{[0, 1].map(i => <FlowSlider key={i} name={`Value of C, coordinate ${i}`} value={carried[i]} min={-4} max={4} step={1} onChange={v => setCarried(replace(carried, i, v))} />)}</FlowControls>
    <FlowReadout>The error G is <strong>{vec(error, 2)}</strong>. The key of C has gradient <strong>{vec(back.dKey[2], 3)}</strong>; its value has gradient <strong>{vec(back.dValue[2], 3)}</strong>.</FlowReadout>
  </FlowLab>;
}
