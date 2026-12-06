import { useEffect, useMemo, useState } from 'react';
import { FlowLab, FlowChoice, FlowControls, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import useLessonViewport from '../useLessonViewport.js';
import { Canvas, Key, L, Mark, Pick, Plot, R, T, ink, num, writes } from './XlstmShared.jsx';
import { Digit, modelName } from './XlstmModelFigures.jsx';
import { readerForward } from '../../../data/xlstm-memory-models.js';

const base = '/learn-code/xlstm-extended-lstm/', loaded = new Map();
/* Each saved file is fetched once, when the first lab that needs it comes near. */
function load(name) {
  if (!loaded.has(name)) loaded.set(name, fetch(base + name).then(r => { if (!r.ok) throw new Error('unavailable'); return r.json(); }).catch(error => { loaded.delete(name); throw error; }));
  return loaded.get(name);
}
/** Shows `children(data)` once the files have arrived. The last data stay on screen while another file loads. */
function Saved({ files, children }) {
  const [box, near] = useLessonViewport(), [data, setData] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0), key = files.join();
  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    setFailed(false);
    Promise.all(key.split(',').map(load)).then(d => live && setData(d), () => live && setFailed(true));
    return () => { live = false; };
  }, [near, key, attempt]);
  return <div ref={box}>{failed && <><p role="alert">The saved model did not load.</p><FlowControls><button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button></FlowControls></>}
    {data ? children(data) : !failed && <p role="status">Loading the saved model…</p>}</div>;
}
const models = ['slstm', 'mlstm', 'lstm'].flatMap(kind => [19, 43].map(seed => [`${kind}_seed${seed}`, `${modelName[kind]}, seed ${seed}`]));
const ModelPick = ({ value, onChange }) => <Pick label="Trained model" value={value} options={models} onChange={onChange} />;

/* ------------------------------------------------------------ how one reader was trained */

export function TrainingLab() {
  const [id, setId] = useState('slstm_seed19');
  return <FlowLab id="xlstm-training" label="When did each model stop improving on images it was not fitted to?">
    <Saved files={[`model-${id}.json`]}>{([m]) => { const curve = m.trainingCurve, best = curve.find(r => r.epoch === m.selectedEpoch).validation_loss_after_update; return <>
      <Plot label={`Loss over 150 epochs. The lowest validation loss is ${num(best)} at epoch ${m.selectedEpoch}`} h={130} left={28} x={[0, 50, 100, 150]} y={[0, 1, 2, 3]} xName="epoch" yName="cross-entropy">
        {({ X, Y }) => <g>{['fit_loss_before_update', 'validation_loss_after_update'].map((name, i) => <L key={name} plain c={writes[i]} sw={2} p={curve.map(r => [X(r.epoch), Y(r[name])])} />)}<Mark x={X(m.selectedEpoch)} y={Y(best)} c={ink.text} size={4.6} /></g>}
      </Plot>
      <Key items={[{ name: 'fitting images', line: true, c: writes[0] }, { name: 'validation images', line: true, c: writes[1] }, { name: `lowest validation loss: ${num(best)} at epoch ${m.selectedEpoch}`, shape: 'circle', c: ink.text }]} />
    </>; }}</Saved>
    <FlowControls><ModelPick value={id} onChange={setId} /></FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ edit an image, follow the scores */

function DigitPanel({ model, rows: bank, id, setId }) {
  const [image, setImage] = useState(142), [pixels, setPixels] = useState(null), [seen, setSeen] = useState(8), [at, setAt] = useState(43), row = at >> 3, column = at % 8;
  const source = bank[image], now = pixels || source.pixels, trace = useMemo(() => readerForward(now, model).trace, [now, model]), start = useMemo(() => readerForward(source.pixels, model).trace, [source, model]), r = trace[seen - 1];
  const paint = fn => setPixels(now.map((line, i) => line.map((v, j) => fn(v, i, j)))), sure = v => (v > 0.9995 ? 'more than 0.999' : num(v));
  /* Arrow keys move the chosen pixel and stop at the edges of the grid. */
  const step = event => {
    const move = { ArrowLeft: column > 0 ? -1 : 0, ArrowRight: column < 7 ? 1 : 0, ArrowUp: row > 0 ? -8 : 0, ArrowDown: row < 7 ? 8 : 0 }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const next = at + move;
    setAt(next);
    event.currentTarget.querySelector(`[data-pixel="${next}"]`).focus();
  };
  /* Pixels are at least 24 px wide. When the side-by-side layout would make them smaller, the probabilities move under the image. */
  const narrow = s => 13 * s < 24, size = s => (narrow(s) ? Math.ceil(50 / s) / 2 : 13);
  return <>
    <Canvas label={`Image ${image + 1} and the ten class probabilities after ${seen} rows. The chosen pixel is row ${row + 1}, column ${column + 1}. The model favours ${r.prediction}`} height={(E, s) => (narrow(s) ? 8 * size(s) + 114 : 164)}>
      {(E, s) => { const cell = size(s), stack = narrow(s), x = (E - 236) / 2, dx = stack ? (E - 8 * cell) / 2 : x + 4, d1 = 1.5 / s, d2 = 4.5 / s, d3 = 6.75 / s, bottom = 18 + 8 * cell; return <g>
        <T x={dx + 4 * cell} y={11} c="#ffcf5c">rows read</T><Digit x={dx} y={18} cell={cell} pixels={now} rows={[0, seen - 1]} />
        {[[d3, '#0a0a0a', 1.5], [d2, ink.input, 3], [d1, '#0a0a0a', 3]].map(([d, c, sw]) => <R key={d} x={dx + column * cell - d} y={18 + row * cell - d} w={cell + 2 * d} h={cell + 2 * d} r={0} c={c} sw={sw} />)}
        <g role="group" aria-label="Pixels" className="xr-pixels" onKeyDown={step}>{now.flat().map((v, i) => <g key={i} role="button" data-pixel={i} tabIndex={i === at ? 0 : -1} aria-pressed={i === at} aria-label={`Row ${(i >> 3) + 1}, column ${i % 8 + 1}, ink ${v}`} onClick={() => setAt(i)}><R x={dx + (i % 8) * cell} y={18 + (i >> 3) * cell} w={cell} h={cell} r={0} c="none" fill="transparent" /></g>)}</g>
        {stack ? <g>
          <T x={x + 118} y={bottom + 20} c={ink.computed}>probability</T>
          {r.probabilities.map((p, d) => { const cx = x + 11.8 + d * 23.6, top = bottom + 26; return <g key={d}><R x={cx - 8} y={top} w={16} h={50} r={0} c={ink.axis} sw={0.8} /><R x={cx - 8} y={top + 50 * (1 - p)} w={16} h={50 * p} r={0} c="none" fill={d === r.prediction ? ink.text : ink.computed} o={0.75} />
            <T x={cx} y={top + 64} c={d === r.prediction ? ink.text : ink.muted} b={d === r.prediction}>{d}</T></g>; })}
        </g> : <g>
          <T x={x + 176} y={11} c={ink.computed}>probability</T>
          {r.probabilities.map((p, d) => <g key={d}><T x={x + 122} y={28.6 + d * 14} c={d === r.prediction ? ink.text : ink.muted} b={d === r.prediction}>{d}</T><R x={x + 132} y={20 + d * 14} w={102} h={10} r={0} c={ink.axis} sw={0.8} /><R x={x + 132} y={20 + d * 14} w={102 * p} h={10} r={0} c="none" fill={d === r.prediction ? ink.text : ink.computed} o={0.75} /></g>)}
        </g>}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Rows read" value={seen} min={1} max={8} step={1} onChange={setSeen} />
      <FlowSlider name="Validation image" value={image + 1} min={1} max={300} step={1} onChange={v => { setImage(v - 1); setPixels(null); }} />
      <FlowSlider name={`Ink at row ${row + 1}, column ${column + 1}:`} value={now[row][column]} min={0} max={16} step={1} onChange={ink16 => paint((v, i, j) => (i === row && j === column ? ink16 : v))} />
      <button type="button" onClick={() => paint((v, i) => (i > 4 ? 0 : v))}>Erase rows 6–8</button>
      <button type="button" onClick={() => setPixels([...now].reverse())}>Reverse rows</button>
      <button type="button" onClick={() => paint(() => 0)}>Blank</button>
      <button type="button" onClick={() => setPixels(null)}>Restore</button>
      <ModelPick value={id} onChange={setId} />
    </FlowControls>
    <FlowReadout>After {seen} {seen === 1 ? 'row' : 'rows'} the model favours <strong>{r.prediction}</strong> with a probability of {sure(r.probabilities[r.prediction])}. With the unedited image it favours {start[seen - 1].prediction}. The label of validation image {image + 1} is {source.label}.</FlowReadout>
  </>;
}
export function DigitLab() {
  const [id, setId] = useState('slstm_seed19');
  return <FlowLab id="xlstm-digit" label="How does each row change the scores?"><Saved files={[`model-${id}.json`, 'digit-rows.json']}>{([model, bank]) => <DigitPanel model={model} rows={bank.rows} id={id} setId={setId} />}</Saved></FlowLab>;
}

/* ------------------------------------------------------------ what is stored after each row */

const warm = '#e0a23c', cold = '#5b94d6';
const layout = { lstm: ['h', 'c'], slstm: ['h', 'c′', 'n′', 'm'], mlstm: ['C′', 'n′', 'm'] };
function StatePanel({ model, rows: bank, id, setId }) {
  const [seen, setSeen] = useState(4), [split, setSplit] = useState('none'), source = bank[142];
  /* One pass over all eight rows, or two calls split after row 3 that either carry the state or start the second call empty. */
  const whole = useMemo(() => readerForward(source.pixels, model).trace, [source, model]);
  const trace = useMemo(() => {
    if (split === 'none') return whole;
    const first = readerForward(source.pixels.slice(0, 3), model), rest = readerForward(source.pixels.slice(3), model, split === 'carry' ? { initial: first.state } : {});
    return [...first.trace, ...rest.trace];
  }, [split, whole, source, model]);
  const end = trace[7], one = whole[7], gap = Math.max(...end.logits.map((v, i) => Math.abs(v - one.logits[i])));
  const parts = trace[seen - 1].state.map((part, i) => ({ name: layout[model.kind][i], grid: Array.isArray(part) ? (Array.isArray(part[0]) ? part : model.kind === 'mlstm' ? part.map(v => [v]) : [part]) : [[part]] }));
  const matrix = model.kind === 'mlstm', count = parts.reduce((s, p) => s + p.grid.flat().length, 0);
  return <>
    <Canvas label={`The ${count} stored numbers of the ${modelName[model.kind]} after ${seen} rows`} height={126}>
      {E => { const x = (E - 236) / 2, cell = matrix ? 7.2 : 8, at = matrix ? [[104, 18], [226, 18], [226, 96]] : parts.map((_, i) => [108, 18 + i * 26]); return <g>
        <T x={x + 36} y={11} c={ink.input}>rows read</T><Digit x={x + 1} y={18} pixels={source.pixels} cell={9} rows={[0, seen - 1]} />
        {parts.map((p, i) => { const [dx, y] = at[i], top = Math.max(1e-9, ...p.grid.flat().map(Math.abs)); return <g key={p.name}>
          {matrix ? <T x={x + dx + (i ? 3.6 : 57)} y={i === 2 ? y + 18 : y - 7} c={ink.text}>{p.name}</T> : <T x={x + 100} y={y + 8} a="end" c={ink.text}>{p.name}</T>}
          {p.grid.flatMap((line, a) => line.map((v, b) => <R key={`${a}:${b}`} x={x + dx + b * cell} y={y + a * (matrix ? 8.6 : 10)} w={cell - 0.8} h={matrix ? 7.8 : 10} r={0} c="#3a3631" sw={0.6} fill={v > 0 ? warm : cold} o={0.08 + 0.92 * Math.abs(v) / top} />))}
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'positive', shape: 'square', c: warm }, { name: 'negative', shape: 'square', c: cold }]} />
    <FlowControls>
      <FlowSlider name="Rows read" value={seen} min={1} max={8} step={1} onChange={setSeen} />
      <FlowChoice label="Split after row 3" options={[['none', 'no split'], ['carry', 'carry'], ['clear', 'clear']]} value={split} onChange={setSplit} />
      <ModelPick value={id} onChange={setId} />
    </FlowControls>
    <FlowReadout>The {modelName[model.kind]} carries <strong>{count}</strong> numbers to the next row, however many rows it has read. {split === 'none' ? `After row 8 it favours ${one.prediction}.` : <>After row 8 the split run favours <strong>{end.prediction}</strong>, one pass {one.prediction}. Largest score change: <strong>{num(gap)}</strong>.</>}</FlowReadout>
  </>;
}
export function StateLab() {
  const [id, setId] = useState('slstm_seed19');
  return <FlowLab id="xlstm-state" label="What does each model carry to the next row?"><Saved files={[`model-${id}.json`, 'digit-rows.json']}>{([model, bank]) => <StatePanel model={model} rows={bank.rows} id={id} setId={setId} />}</Saved></FlowLab>;
}
