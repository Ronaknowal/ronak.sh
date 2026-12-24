import { useEffect, useId, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Axis, ErrorKey, TenSeconds } from './SdFigures.jsx';
import { C, Canvas, Key, L, R, T, ink, num, voiceInk } from './SdShared.jsx';
import { TEN, countAt, cutTree, score, writeOut } from '../../../data/speaker-voices-model.js';
import data from '../../../data/speaker-voices-data.json';

/* Labs and sounds of the speaker lesson. Nothing plays by itself. */

const percent = (v, digits = 1) => `${num(100 * v, digits)}%`;

/* ------------------------------------------------------------ sounds: one at a time on the whole page */

let playing = null;
const stop = () => { const last = playing; playing = null; last?.pause?.(); };
export function Sounds({ label, sounds }) {
  const [refused, setRefused] = useState(false);
  useEffect(() => stop, []);
  const play = file => {
    stop(); setRefused(false);
    let audio = {};
    const fail = () => { if (playing === audio) { stop(); setRefused(true); } };
    playing = audio;
    try {
      audio = new Audio(`/learn-code/speaker-voices/${file}`); playing = audio;
      audio.onerror = fail; audio.onended = () => { if (playing === audio) stop(); };
      Promise.resolve(audio.play()).catch(fail);
      setTimeout(() => { if (audio.currentTime === 0) fail(); }, 3000);
    } catch { fail(); }
  };
  return <div className="spkv-sounds" role="group" aria-label={label}><FlowControls>
    {sounds.map(([file, name]) => <button key={file} type="button" onClick={() => play(file)}>{name}</button>)}
    <button type="button" onClick={() => { stop(); setRefused(false); }}>Stop</button>
    <span className="spkv-note" role="status">{refused && 'This browser did not play the sound. Nothing on this page depends on hearing it.'}</span>
  </FlowControls></div>;
}

/* ------------------------------------------------------------ section 5: move the threshold */

export function ThresholdLab() {
  const { own, other, equal, strict } = data.threshold, start = Math.round(equal * 100) / 100;
  const [threshold, setThreshold] = useState(start), [impostors, setImpostors] = useState(10);
  const got = useMemo(() => countAt(data.threshold, threshold), [threshold]), members = 1000 - impostors, worst = Math.max(...got.refused), hit = got.refused.filter(n => n === worst).length, low = -0.6;
  return <FlowLab id="spkv-threshold-lab" label="Who is refused, and who is let in?">
    <Key items={[{ name: 'the voice itself (hollow: refused)', shape: 'circle', c: ink.a }, { name: 'another voice, refused', line: true, c: ink.axis }, { name: 'another voice, let in', line: true, c: ink.bad }]} />
    <Canvas label={`Twelve generated test voices, numbered 0 to 11, one row each, scored by the network with seed 0. At threshold ${num(threshold, 2)}, ${got.refused.filter(n => n > 0).length} of the 12 voices are refused at least once, and ${got.accept === 0 ? 'nobody else is' : 'some others are'} let in.`} height={264} max={360}>
      {E => { const x0 = 20, x1 = E - 44, px = v => x0 + (v - low) / (1 - low) * (x1 - x0);
        return <g><T x={E} y={10} a="end" c={ink.muted}>refused</T>
          {own.map((row, v) => { const y = 24 + v * 17; return <g key={v}><T x={x0 - 6} y={y + 3.6} a="end" c={ink.muted}>{String(v)}</T>
            {other[v].map((s, i) => <L key={i} plain c={s >= threshold ? ink.bad : ink.axis} sw={1.2} p={[[px(Math.max(low, s)), y - 4], [px(Math.max(low, s)), y + 4]]} />)}
            {row.map((s, i) => <C key={i} x={px(s)} y={y} r={3} c={ink.a} fill={s < threshold ? ink.ground : ink.a} sw={1.6} />)}
            <T x={E} y={y + 3.6} a="end" c={got.refused[v] ? ink.a : ink.muted}>{`${got.refused[v]} of 7`}</T></g>; })}
          <L plain c={ink.good} sw={2} p={[[px(threshold), 12], [px(threshold), 224]]} /><Axis x={x0} y={226} w={x1 - x0} from={low} to={1} ticks={[-0.5, 0, 0.5, 1]} name="cosine with the voice’s card" /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Threshold" value={threshold} min={-0.2} max={1} step={0.01} onChange={v => setThreshold(Math.round(v * 100) / 100)} format={v => num(v, 2)} />
      <FlowChoice label="Impostors in 1,000 calls" options={[[1, '1'], [10, '10'], [100, '100']]} value={impostors} onChange={setImpostors} />
    </FlowControls>
    <FlowReadout>Refused by mistake: <strong>{percent(got.reject)}</strong> of the voices’ own clips. Let in by mistake: <strong>{percent(got.accept)}</strong> of the others’ claims. With these rates, 1,000 calls mean about <strong>{Math.round(members * got.reject)}</strong> of {members} members refused and <strong>{num(impostors * got.accept, 1)}</strong> of {impostors} impostor{impostors > 1 ? 's' : ''} let in. {worst === 0 ? 'No voice is refused.' : hit === 1 ? `The voice hit hardest, voice ${got.refused.indexOf(worst)}, is refused in ${worst} of 7 clips.` : `${hit} voices are hit hardest, refused in ${worst} of 7 clips each.`} Development chose {num(equal, 2)} for equal errors and {num(strict, 2)} for at most 1% false accepts.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: cut the tree */

const GRID = Array.from({ length: 47 }, (_, i) => Math.round((0.05 + 0.025 * i) * 1000) / 1000);
/** Everything the cut lab prints for one state; exported for the comparison with diarize.py. */
export function cutState(talk, cut) {
  const label = cutTree(talk.joins, talk.pieces.length, cut), output = writeOut(talk.spans, talk.pieces, label), result = score(talk.truth, output);
  const size = new Map(); output.forEach(([a, b, n]) => size.set(n, (size.get(n) ?? 0) + b - a));
  return { found: size.size, output, result, order: [...size].sort((a, b) => b[1] - a[1]).map(([n]) => n) };
}
export function CutLab() {
  const [which, setWhich] = useState(0), [cut, setCut] = useState(data.cut), talk = data.talks[which];
  const { found, output, result, order } = useMemo(() => cutState(talk, cut), [talk, cut]), shown = order.slice(0, 6);
  const name = new Map(result.pairs.map(([t, o]) => [o, Number(t)])), hidden = output.filter(([, , n]) => !shown.includes(n)).reduce((s, [a, b]) => s + b - a, 0);
  return <FlowLab id="spkv-cut-lab" label="How many people were there?">
    <Canvas label={`One minute of a generated conversation with ${talk.voices} voices. At cut ${num(cut, 3)} the tree gives ${found} group${found > 1 ? 's' : ''}.`} height={38 + 15 * (talk.voices + 6) + 58} max={360}>
      {E => { const x0 = 27, px = t => x0 + t / 60 * (E - x0 - 8), y1 = 34 + talk.voices * 15 + 12;
        return <g><T x={0} y={12} a="start" c={ink.muted}>true voices</T>
          {Array.from({ length: talk.voices }, (_, v) => <g key={v}><T x={0} y={29 + v * 15} a="start" c={voiceInk[v]}>{'ABCD'[v]}</T>{talk.truth.filter(r => r[2] === v).map(([a, b]) => <R key={a} x={px(a)} y={19 + v * 15} w={px(b) - px(a)} h={11} r={0} sw={0.6} c={voiceInk[v]} fill={voiceInk[v]} o={0.75} />)}</g>)}
          <T x={0} y={y1} a="start" c={ink.muted}>{found > 6 ? `the 6 largest of ${found} groups` : 'groups found'}</T>
          {shown.map((n, k) => { const c = name.has(String(n)) ? voiceInk[name.get(String(n))] : ink.bad; return <g key={n}><T x={0} y={y1 + 17 + k * 15} a="start" c={c}>{`${k + 1} ${name.has(String(n)) ? 'ABCD'[name.get(String(n))] : '–'}`}</T>{output.filter(r => r[2] === n).map(([a, b]) => <R key={a} x={px(a)} y={y1 + 7 + k * 15} w={px(b) - px(a)} h={11} r={0} sw={0.6} c={c} fill={c} o={0.75} />)}</g>; })}
          <Axis x={x0} y={y1 + 7 + 6 * 15 + 2} w={E - x0 - 8} from={0} to={60} ticks={[0, 20, 40, 60]} name="seconds" /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Cut" value={cut} min={GRID[0]} max={GRID[46]} step={0.025} onChange={v => setCut(Math.round(v * 1000) / 1000)} format={v => num(v, 3)} />
      <FlowChoice label="Conversation" options={data.talks.map((t, i) => [i, String(i)])} value={which} onChange={setWhich} />
    </FlowControls>
    <FlowReadout><strong>{found}</strong> group{found > 1 ? 's' : ''} for {talk.voices} true voices. {found > name.size ? 'Groups marked “–” match no voice of their own. ' : ''}{hidden > 0 ? `The groups not drawn hold ${num(hidden, 1)} s. ` : ''}Of {num(result.speech, 1)} s of speaker time, {num(result.confused, 1)} s carry the wrong voice, and {num(result.missed, 1)} s of a second voice are not marked at all. Development chose the cut {num(data.cut, 3)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: change the rules */

export function RulesLab() {
  const [end, setEnd] = useState(6), [tolerance, setTolerance] = useState(0), [overlap, setOverlap] = useState(true), id = useId().replace(/:/g, '');
  const output = TEN.output(end), r = score(TEN.truth, output, tolerance, overlap), hidden = tolerance > 0 || !overlap;
  return <FlowLab id="spkv-rules-lab" label="How much of the score is the rule?">
    <ErrorKey id={id} tolerance={hidden ? 1 : 0} />
    <Canvas label={`Truth, output and errors over ten and a half seconds. Output voice 2 ends at ${num(end, 2)} seconds. The error rate is ${percent(r.der)}.`} height={192} max={340}>
      {E => <TenSeconds E={E} result={r} output={output} tolerance={hidden ? 1 : 0} id={id} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Output voice 2 ends at" value={end} min={4} max={7} step={0.25} onChange={setEnd} format={v => `${num(v, 2)} s`} />
      <FlowChoice label="Tolerance" options={[[0, 'none'], [0.25, '0.25 s']]} value={tolerance} onChange={setTolerance} />
      <FlowChoice label="Overlap" options={[[true, 'counted'], [false, 'left out']]} value={overlap} onChange={setOverlap} />
    </FlowControls>
    <FlowReadout>({num(r.missed, 2)} missed + {num(r.false, 2)} false + {num(r.confused, 2)} confused) / {num(r.speech, 2)} s of speaker time = <strong>{percent(r.der)}</strong>.</FlowReadout>
  </FlowLab>;
}
