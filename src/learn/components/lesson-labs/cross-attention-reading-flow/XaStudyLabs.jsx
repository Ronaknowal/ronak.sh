import { useEffect, useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import useLessonViewport from '../useLessonViewport.js';
import { Canvas, Digit, Key, L, Mark, Pick, R, T, Table, hues, ink, num } from './XaShared.jsx';
import { Classes, Values, classNames } from './XaStudyFigures.jsx';
import { savedCrossForward, validateSavedState } from '../../../data/cross-attention-saved-forward.js';
import examples from '../../../data/cross-attention-examples.json';

const folder = '/learn-assets/interleaved-cross-attention-architectures/';
const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const ask = [[0, 'digit?'], [1, 'even?']];
const answer = i => (i < 10 ? `digit ${i}` : classNames[i]);
const sure = p => (p > 0.9995 ? 'above 0.999' : p.toFixed(3));
const runName = r => `${r.mode}, seed ${r.seed}`;

/* Both files are fetched once, when the first lab that needs them comes near. */
let loading = null;
const getJson = name => fetch(folder + name).then(r => { if (!r.ok) throw new Error('unavailable'); return r.json(); });
const getStudy = () => {
  loading ??= Promise.all([getJson('observed-reads.json'), getJson('cross-11-state.json')])
    .then(([reads, state]) => ({ images: Array.from({ length: 10 }, (_, d) => reads.images.find(r => r.digit === d)), runs: reads.additional, state: validateSavedState(state) }))
    .catch(error => { loading = null; throw error; });
  return loading;
};
function StudyLab({ id, label, children }) {
  const [box, near] = useLessonViewport(), [data, setData] = useState(null), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!near) return undefined;
    let live = true;
    setFailed(false);
    getStudy().then(d => live && setData(d), () => live && setFailed(true));
    return () => { live = false; };
  }, [near, attempt]);
  return <FlowLab id={id} label={label}><div ref={box}>{data ? children(data)
    : failed ? <><p role="alert">The saved model did not load.</p><FlowControls><button type="button" onClick={() => setAttempt(attempt + 1)}>Try again</button></FlowControls></>
      : <p role="status">Loading the saved model…</p>}</div></FlowLab>;
}

/* ------------------------------------------------------------ nine recorded runs */

export function LossLab() {
  const [run, setRun] = useState('3'), now = examples.summary[run], all = now.history, series = [['fit_ce', 'training images', ink.input, 'circle'], ['development_ce', 'checking images', ink.param, 'diamond']];
  return <FlowLab id="xa-loss" label="Did one model learn its training images too closely?">
    <Canvas label={`Losses of ${runName(now)} after ${all.map(p => p.epoch).join(', ')} epochs`} max={420} height={198}>
      {E => { const X = i => 46 + i * (E - 70) / 4, Y = v => 162 - v / 2.2 * 140; return <g>
        <T x={0} y={11} a="start">loss</T>{[0, 1, 2].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[26, Y(v)], [E - 4, Y(v)]]} /><T x={19} y={Y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {series.map(([k, , c]) => <L key={k} plain c={c} sw={1.6} p={all.map((p, i) => [X(i), Y(p[k])])} />)}
        {series.map(([k, , c, s]) => all.map((p, i) => <Mark key={k + i} x={X(i)} y={Y(p[k])} c={c} shape={s} size={3.6} />))}
        {all.map((p, i) => <T key={i} x={X(i)} y={179} c={ink.muted}>{p.epoch}</T>)}<T x={E / 2} y={195}>epoch</T>
      </g>; }}
    </Canvas>
    <Key items={series.map(([, name, c, shape]) => ({ name, c, shape }))} />
    <FlowControls><Pick label="Model" value={run} options={examples.summary.map((r, i) => [String(i), runName(r)])} onChange={setRun} /></FlowControls>
    <FlowReadout>After 160 epochs the training loss is <strong>{all[4].fit_ce.toFixed(3)}</strong> and the checking loss is <strong>{all[4].development_ce.toFixed(3)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function ResultsTable() {
  return <Table caption="Correct answers on the test images" headings={['Model', 'All, of 160', 'Digit, of 80', 'Even or odd, of 80']} rows={examples.summary.map(r => [runName(r), r.assessment.correct, r.assessment.digit_correct, r.assessment.parity_correct])} />;
}

const pairings = { own: ['', [80, 80]], next: ['cyclic_image_correct', [70, 70]], mixed: ['mismatched_image_correct', [9, 40]] };
export function MismatchLab() {
  const [kind, setKind] = useState('mixed'), [field, kept] = pairings[kind], count = r => (field ? r[field] : r.assessment.correct);
  return <FlowLab id="xa-mismatch" label="How well do the models answer when they get the wrong image?">
    <Canvas label={`Correct answers of 160: ${examples.summary.map(r => `${runName(r)} ${count(r)}`).join('; ')}`} max={420} height={132}>
      {E => { const X = v => 46 + v / 160 * (E - 60); return <g>
        <T x={X(48)} y={12} c={ink.text}>question only</T><L plain c={ink.text} dash="4 3" p={[[X(48), 17], [X(48), 102]]} />
        {['flat', 'cross', 'gated'].map((mode, m) => <g key={mode}><T x={0} y={36 + m * 28} a="start" c={hues[m]}>{mode}</T><L plain c="#34312c" sw={1} p={[[X(0), 32 + m * 28], [X(160), 32 + m * 28]]} />
          {examples.summary.filter(r => r.mode === mode).map((r, i) => <Mark key={i} x={X(count(r))} y={32 + m * 28 + (i - 1) * 7} c={hues[m]} size={3} />)}</g>)}
        {[0, 80, 160].map(v => <T key={v} x={X(v)} y={114} c={ink.muted}>{v}</T>)}<T x={X(80)} y={129}>correct answers</T>
      </g>; }}
    </Canvas>
    <FlowControls><FlowChoice label="The model gets" options={[['own', 'the right image'], ['next', 'the next image'], ['mixed', 'a shuffled image']]} value={kind} onChange={setKind} /></FlowControls>
    <FlowReadout>{['flat', 'cross', 'gated'].map((mode, m) => `${m ? ', ' : ''}${mode} ${examples.summary.filter(r => r.mode === mode).map(count).join(' / ')}`).join('')} correct. The image still has the right digit in <strong>{kept[0]}</strong> of 80 cases, and the right parity in <strong>{kept[1]}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ what the heads read */

function ReadsPanel({ data }) {
  const [run, setRun] = useState('0'), [digit, setDigit] = useState(3), [question, setQuestion] = useState(0);
  const model = data.runs[run], image = data.images[digit], record = model.examples.find(r => r.source_id === image.source_id && r.question === question), tops = record.head_weights.map(w => Math.max(...w).toFixed(2)).join(', ');
  return <>
    <Canvas label={`Image of digit ${digit}. Largest shares in the three heads: ${tops}`} height={184}>
      {E => { const x = (E - 232) / 2; return <g><Digit x={x + 76} y={2} pixels={image.pixels} />
        {record.head_weights.map((w, h) => <g key={h}><T x={x + 36 + h * 80} y={101} c={ink.text}>head {h}</T>
          {w.map((v, p) => <R key={p} x={x + h * 80 + (p % 4) * 18} y={107 + (p >> 2) * 18} w={18} h={18} r={0} c={ink.axis} sw={1} fill={ink.computed} o={Math.sqrt(v)} />)}</g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Ask" options={ask} value={question} onChange={setQuestion} />
      <FlowSlider name="Image of digit" value={digit} min={0} max={9} step={1} onChange={setDigit} />
      <Pick label="Model" value={run} options={data.runs.map((r, i) => [String(i), runName(r)])} onChange={setRun} />
    </FlowControls>
    <FlowReadout>Answer: <strong>{answer(record.prediction)}</strong> ({record.prediction === record.target ? 'right' : 'wrong'}), with probability {sure(record.probabilities[record.prediction])}. The largest shares in heads 0, 1 and 2 are {tops}.</FlowReadout>
  </>;
}
export const ReadsLab = () => <StudyLab id="xa-reads" label="Do the heads read other patches for another question?">{data => <ReadsPanel data={data} />}</StudyLab>;

/* ------------------------------------------------------------ the values between the steps */

const steps = [['query', 'question row'], ['read', 'returned by heads'], ['update', 'after output map'], ['hidden', 'question + update'], ['final', 'after the network']];
function StepsPanel({ data }) {
  const [step, setStep] = useState('read'), [question, setQuestion] = useState(0);
  const values = useMemo(() => savedCrossForward(data.images[0].pixels, question, data.state), [data, question])[step].flat(), sizes = values.map(Math.abs), top = sizes.indexOf(Math.max(...sizes));
  return <>
    <Canvas label={`Twenty-four numbers: ${steps.find(s => s[0] === step)[1]}`} height={66}>
      {E => <Values x={(E - 232) / 2} y={2} values={values} h={20} max={Math.max(2, sizes[top])} />}
    </Canvas>
    <FlowControls><Pick label="Step" value={step} options={steps} onChange={setStep} /><FlowChoice label="Ask" options={ask} value={question} onChange={setQuestion} /></FlowControls>
    <FlowReadout>{step === 'read' ? 'Each line holds the eight numbers of one head.' : 'The 24 numbers belong to one row.'} The one furthest from 0 is <strong>{num(values[top], 3)}</strong>.</FlowReadout>
  </>;
}
export const StepsLab = () => <StudyLab id="xa-steps" label="What does the model hold between its steps?">{data => <StepsPanel data={data} />}</StudyLab>;

/* ------------------------------------------------------------ edit the image */

function EditPanel({ data }) {
  const [digit, setDigit] = useState(0), [pixels, setPixels] = useState(data.images[0].pixels), [question, setQuestion] = useState(0), [at, setAt] = useState(27);
  const r = useMemo(() => savedCrossForward(pixels, question, data.state), [pixels, question, data]), before = useMemo(() => savedCrossForward(data.images[digit].pixels, question, data.state), [digit, question, data]);
  return <>
    <Canvas label={`The edited image and twelve class probabilities. Answer: ${answer(r.prediction)}`} height={222}>
      {E => { const x = (E - 236) / 2, k = 13; return <g><Digit x={x + 66} y={2} pixels={pixels} cell={k} /><R x={x + 66 + (at % 8) * k} y={2 + (at >> 3) * k} w={k} h={k} r={0} c="#ffcf5c" sw={2.6} /><Classes x={x} y={118} probabilities={r.probabilities} marked={r.prediction} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pixel, of 64" value={at + 1} min={1} max={64} step={1} onChange={v => setAt(v - 1)} />
      <FlowSlider name="Ink in this pixel" value={pixels[at]} min={0} max={16} step={1} onChange={v => setPixels(replace(pixels, at, v))} />
      <FlowChoice label="Ask" options={ask} value={question} onChange={setQuestion} />
      <FlowSlider name="Image of digit" value={digit} min={0} max={9} step={1} onChange={d => { setDigit(d); setPixels(data.images[d].pixels); }} />
      <button type="button" onClick={() => setPixels(pixels.map((v, i) => (i >= 32 ? 0 : v)))}>Erase half</button>
      <button type="button" onClick={() => setPixels(data.images[digit].pixels)}>Restore</button>
    </FlowControls>
    <FlowReadout>Answer: <strong>{answer(r.prediction)}</strong>, with probability {sure(r.probabilities[r.prediction])}. For the image without edits it is {answer(before.prediction)}, with {sure(before.probabilities[before.prediction])}.</FlowReadout>
  </>;
}
export const EditLab = () => <StudyLab id="xa-edit" label="Which edits change the answer?">{data => <EditPanel data={data} />}</StudyLab>;
