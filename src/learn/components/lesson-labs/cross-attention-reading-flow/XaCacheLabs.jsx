import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Box, Canvas, Cells, Figure, Key, L, R, T, down, hues, ink, names, num, right, vec } from './XaShared.jsx';
import { layerRead } from './XaReadLabs.jsx';
import { attention } from '../../../data/cross-attention-flow-models.js';
import examples from '../../../data/cross-attention-examples.json';

/* Section 7: counting pairs, counting stored numbers, and reusing a projected memory. */

export function PairsLab() {
  const [t, setT] = useState(3), [s, setS] = useState(2), n = t + s, k = 12;
  const grid = (x, y, rows, cols, ok) => Array.from({ length: rows * cols }, (_, i) => { const r = Math.floor(i / cols), c = i % cols, on = ok(r, c), tint = c < s ? ink.input : ink.computed; return <R key={i} x={x + c * k} y={y + r * k} w={k - 1} h={k - 1} r={0} sw={1} c={on ? tint : ink.axis} fill={on ? tint : ink.fill} o={on ? 0.5 : 1} />; });
  return <FlowLab id="xa-pairs" label="How many pairs does each design compare?">
    <Canvas label={`One stream compares ${n * n} pairs. Text self-attention plus a visual read compares ${t * n}`} height={118}>
      {E => { const x = (E - 236) / 2; return <g><T x={x + 52} y={12} c={ink.text}>one stream</T><T x={x + 184} y={12} c={ink.text}>separate memory</T>
        {grid(x + 52 - n * k / 2, 20, n, n, (r, c) => c <= r)}{grid(x + 184 - n * k / 2, 20, t, n, (r, c) => c < s || c - s <= r)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'an image row is read', shape: 'square', c: ink.input }, { name: 'a text row is read', shape: 'square', c: ink.computed }, { name: 'blocked', shape: 'square', c: ink.axis, hollow: true }]} />
    <FlowControls><FlowSlider name="Text rows, T" value={t} min={1} max={4} step={1} onChange={setT} /><FlowSlider name="Image rows, S" value={s} min={1} max={4} step={1} onChange={setS} /></FlowControls>
    <FlowReadout>One stream: <strong>{n * n}</strong> pairs, of which {n * (n + 1) / 2} are allowed. Separate memory: <strong>{t * n}</strong> pairs, of which {t * (t + 1) / 2 + t * s} are allowed.</FlowReadout>
  </FlowLab>;
}

const mib = v => `${num(v, 2)} MiB`;
export function PayloadLab() {
  const [entries, setEntries] = useState(64), [layers, setLayers] = useState(8), a = 32 * 576 / 256, b = layers * entries / 256;
  return <FlowLab id="xa-payload" label="What makes the separate memory smaller: fewer layers or fewer rows?">
    <Canvas label={`Prefix: 32 layers of 576 rows, ${mib(a)}. Separate memory: ${layers} layers of ${entries} rows, ${mib(b)}`} height={160}>
      {E => { const x = (E - 226) / 2, u = 2.9, v = 0.2; return <g>{[[32, 576, ink.input, a, 'prefix'], [layers, entries, ink.computed, b, 'separate']].map(([w, h, c, size, name], i) => { const x0 = x + 4 + i * 124; return <g key={name}>
        <T x={x0} y={12} a="start" c={c}>{name}</T><R x={x0} y={20} w={w * u} h={h * v} r={0} c={c} fill={c} o={0.4} /><T x={x0} y={153} a="start" c={ink.text} b>{mib(size)}</T></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Layers that read the memory" value={layers} min={1} max={32} step={1} onChange={setLayers} /><FlowSlider name="Image rows kept" value={entries} min={64} max={576} step={64} onChange={setEntries} /></FlowControls>
    <FlowReadout>The separate memory needs <strong>{mib(b)}</strong>; the prefix needs {mib(a)}. In the drawing, width stands for layers and height for image rows.</FlowReadout>
  </FlowLab>;
}

/** One projected memory, many questions. */
export function ReuseFigure() {
  return <Figure id="memory-reuse"><Canvas label="The image memory is projected once into stored keys and values. Three questions are each projected anew and read the same stored rows" height={182}>
    {E => { const x = (E - 236) / 2; return <g>
      <Box x={x} y={2} w={100} c={ink.input}>image memory</Box>{right(x + 102, x + 122, 11)}<Box x={x + 124} y={2} w={112} c={ink.param}>K and V maps</Box>{down(x + 134, 21, 37)}
      <R x={x + 112} y={39} w={44} h={136} c={ink.computed} fill={ink.computed} o={0.2} sw={2.8} /><T x={x + 134} y={58} c={ink.computed}>K, V</T><T x={x + 164} y={50} a="start" c={ink.computed}>stored once</T>
      {[0, 1, 2].map(i => <g key={i}><Box x={x} y={74 + i * 34} w={84} c={ink.input}>question {i + 1}</Box>{right(x + 86, x + 110, 83 + i * 34)}{right(x + 158, x + 174, 83 + i * 34)}<Cells x={x + 176} y={74 + i * 34} w={60} rows={[[`answer ${i + 1}`]]} c={ink.text} /></g>)}
    </g>; }}
  </Canvas></Figure>;
}

const { memory, allowed } = examples.cache, old = layerRead();
export function StaleLab() {
  const [row, setRow] = useState(4), [amount, setAmount] = useState(2);
  const now = layerRead(memory.map((m, i) => (i === row ? m.map(v => v + amount) : m))), gap = now.output.map((o, i) => Math.max(...o.map((v, j) => Math.abs(v - old.output[i][j])))), wrong = gap.map((g, i) => (g > 1e-9 ? i + 1 : 0)).filter(Boolean);
  return <FlowLab id="xa-stale" label="What goes wrong when the image changes but the stored rows do not?">
    <Canvas label={`Row ${names[row]} changed. Errors of the three questions: ${gap.map(v => num(v, 2)).join(', ')}`} height={98}>
      {E => { const x = (E - 236) / 2; return <g>{names.map((n, j) => <T key={n} x={x + 88 + j * 20} y={12} c={j === row ? ink.text : hues[j]} b={j === row}>{n}</T>)}<T x={x + 236} y={12} a="end" c={ink.backward}>error</T>
        {gap.map((g, i) => <g key={i}><T x={x} y={33 + i * 25} a="start" c={ink.input}>question {i + 1}</T>
          {allowed[i].map((ok, j) => <R key={j} x={x + 79 + j * 20} y={20 + i * 25} w={18} h={19} r={0} c={ok ? hues[j] : ink.axis} dash={ok ? undefined : '3 3'} fill={ok ? hues[j] : ink.fill} o={ok ? (j === row ? 0.8 : 0.25) : 1} />)}
          <T x={x + 236} y={33 + i * 25} a="end" c={g > 1e-9 ? ink.backward : ink.muted} b={g > 1e-9}>{num(g, 2)}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="Changed row" options={names.map((n, i) => [i, n])} value={row} onChange={setRow} /><FlowSlider name="Added to its numbers" value={amount} min={-3} max={3} step={0.5} format={v => num(v, 1)} onChange={setAmount} /></FlowControls>
    <FlowReadout>{!amount ? 'Nothing changed, so the stored rows are still right.' : <>{wrong.length === 1 ? 'Question' : 'Questions'} <strong>{wrong.length > 1 ? `${wrong.slice(0, -1).join(', ')} and ${wrong[wrong.length - 1]}` : wrong[0]}</strong> {wrong.length === 1 ? 'gets a wrong answer' : 'get wrong answers'} from the stored rows. Project the memory again.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ one stored memory for all cross layers */

export function YocoFigure() {
  return <Figure id="yoco"><Canvas label="YOCO: the first half of the layers builds one normalized memory. Its keys and values are stored once, and every layer of the second half reads them with its own queries" height={154}>
    {E => { const x = (E - 236) / 2; return <g>
      <Box x={x} y={2} w={94} c={ink.text}>layers 1, 2</Box>{down(x + 47, 21, 33)}<Box x={x} y={35} w={94} c={ink.text}>normalize</Box>{down(x + 47, 54, 66)}
      <R x={x} y={68} w={94} h={52} c={ink.computed} sw={2.8} /><T x={x + 47} y={91} c={ink.computed}>one stored</T><T x={x + 47} y={106} c={ink.computed}>K and V</T>
      {[3, 4].map((n, i) => <Box key={n} x={x + 142} y={60 + i * 48} w={94} c={ink.param}>layer {n}, own Q</Box>)}
      <L p={[[x + 95, 11], [x + 189, 11], [x + 189, 58]]} />{down(x + 189, 79, 106)}
      <L plain c={ink.computed} p={[[x + 96, 94], [x + 120, 94]]} /><L c={ink.computed} p={[[x + 120, 94], [x + 120, 69], [x + 140, 69]]} /><L c={ink.computed} p={[[x + 120, 94], [x + 120, 117], [x + 140, 117]]} />
      {down(x + 189, 127, 148)}
    </g>; }}
  </Canvas></Figure>;
}

export function YocoLab() {
  const [position, setPosition] = useState(3), [later, setLater] = useState(0), states = [[1, 0], [0, 1], [1, 1], [-1, later]];
  const scaled = states.map(r => r.map(v => v / Math.sqrt((r[0] ** 2 + r[1] ** 2) / 2 + 1e-5))), open = states.map((_, j) => j < position), r = attention([[1, 0], [0, 1]], scaled, scaled, [open, open]);
  return <FlowLab id="xa-yoco" label="When can a later token change what a layer reads?">
    <Canvas label={`Reader at token ${position} of 4. The two layers return ${vec(r.output[0], 2)} and ${vec(r.output[1], 2)}`} height={122}>
      {E => { const x = (E - 236) / 2; return <g><T x={x + 15} y={12}>token</T><T x={x + 96} y={12} c={ink.param}>layer 3</T><T x={x + 190} y={12} c={ink.param}>layer 4</T>
        {states.map((_, j) => <g key={j}><Cells x={x + 3} y={20 + j * 20} w={24} rows={[[String(j + 1)]]} c={open[j] ? hues[j] : ink.axis} text={open[j] ? ink.text : ink.muted} dash={open[j] ? undefined : '3 3'} />
          {[0, 1].map(l => <g key={l}>{open[j] ? <R x={x + 52 + l * 94} y={23 + j * 20} w={Math.max(0.6, 56 * r.weights[l][j])} h={12} r={0} c={hues[j]} fill={hues[j]} o={0.55} /> : null}<T x={x + 142 + l * 94} y={32.6 + j * 20} a="end" c={open[j] ? ink.text : ink.muted}>{open[j] ? r.weights[l][j].toFixed(2) : '×'}</T></g>)}</g>)}
        <T x={x} y={116} a="start" c={ink.computed}>reads</T>{[0, 1].map(l => <T key={l} x={x + 142 + l * 94} y={116} a="end" c={ink.text} b>{r.output[l].map(v => num(v, 2)).join(', ')}</T>)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="The reader stands at token" value={position} min={1} max={4} step={1} onChange={setPosition} /><FlowSlider name="Token 4, second number" value={later} min={-3} max={3} step={0.5} format={v => num(v, 1)} onChange={setLater} /></FlowControls>
    <FlowReadout>{position < 4 ? <>Token 4 comes later, so changing it <strong>changes nothing</strong> here.</> : <>Token 4 may be read now, so changing it <strong>changes the answers</strong>.</>}</FlowReadout>
  </FlowLab>;
}
