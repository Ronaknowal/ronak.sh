import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Axis, C, Canvas, Key, L, Mark, R, T, ink, num } from './SeShared.jsx';
import { LAGS, RATE, compare, list, pulses, search, semitones, tone, voice } from '../../../data/speech-emotion-model.js';
import { neighbours, scores } from '../../../data/speech-emotion-results.js';

/* Labs and players of the speech emotion lesson. Nothing plays by itself. */

/* One sound at a time on the whole page. */
let playing = null;
const stop = () => { const last = playing; playing = null; last?.close()?.catch?.(() => {}); };
/** `make(rate, audio)` returns samples, or a promise of an AudioBuffer. `note` explains a sound that did not start. */
function usePlayer() {
  const [refused, setRefused] = useState(false);
  useEffect(() => stop, []);
  const play = async make => {
    stop(); setRefused(false);
    let audio;
    const fail = () => { if (playing === audio || !audio) { stop(); setRefused(true); } };
    try {
      audio = new AudioContext(); playing = audio;
      audio.resume().catch(() => {});
      setTimeout(() => { if (playing === audio && audio.state !== 'running') fail(); }, 1500);
      let buffer = await make(audio.sampleRate, audio);
      if (playing !== audio) return;
      if (!(buffer instanceof AudioBuffer)) { const data = buffer; buffer = audio.createBuffer(1, data.length, audio.sampleRate); buffer.copyToChannel(data, 0); }
      const source = audio.createBufferSource();
      source.buffer = buffer; source.connect(audio.destination);
      source.onended = () => { if (playing === audio) stop(); };
      source.start();
    } catch { fail(); }
  };
  return { play, halt: () => { stop(); setRefused(false); }, note: <span className="semo-note" role="status">{refused && 'This browser did not play the sound. Every result on this page can be read without it.'}</span> };
}

/* Read as data, not as .wav: download managers take .wav requests away from the page and leave it an empty file. */
const voice7 = name => async (_, audio) => {
  const answer = await fetch('/learn-code/speech-emotion/voice-7.json');
  if (!answer.ok) throw new Error('no file');
  const data = await answer.json(), raw = atob(data[name]), n = raw.length / 2, buffer = audio.createBuffer(1, n, data.rate), x = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = ((raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8) << 16 >> 16) / 32768;
  return buffer;
};
export function VoiceButtons() {
  const { play, halt, note } = usePlayer();
  return <div className="semo-players" id="semo-voices"><FlowControls>
    <button type="button" onClick={() => play(voice7('usual'))}>Play voice 7, usual</button>
    <button type="button" onClick={() => play(voice7('raised'))}>Play voice 7, raised</button>
    <button type="button" onClick={halt}>Stop</button>{note}
  </FlowControls></div>;
}

/* ------------------------------------------------------------ section 4 */

export function ShiftLab() {
  const [lag, setLag] = useState(80), [rule, setRule] = useState('sum'), [uneven, setUneven] = useState(true), { play, halt, note } = usePlayer();
  const x = useMemo(() => pulses(uneven, 0.04), [uneven]), found = useMemo(() => search(x, rule), [x, rule]), here = compare(x, lag)[rule] / found.zero;
  const ms = v => num(v / 16, 2), right = found.lag === 160;
  return <FlowLab id="semo-shift-lab" label="Which shift makes this voice match itself?">
    <Canvas label={`40 milliseconds of a generated voice and its copy shifted by ${lag} samples. Below, the match at every shift from ${LAGS.from} to ${LAGS.to} samples, judged by the ${rule}. The chosen shift is ${found.lag} samples, ${num(RATE / found.lag, 0)} hertz. The match at the shown shift is ${num(here, 2)}.`} height={236} max={340}>
      {E => { const w = E, px = n => n / 640 * w, wave = (d, y, c, sw, from) => <L plain c={c} sw={sw} p={list(Math.floor((640 - from) / 2), i => [px(from + 2 * i), y - 24 * d[2 * i]])} />, gx = l => 8 + (l - LAGS.from) / (LAGS.to - LAGS.from) * (w - 16), gy = v => 160 - 34 * v;
        return <g><T x={0} y={10} a="start" c={ink.usual}>voice</T>{wave(x, 40, ink.usual, 1.5, 0)}<T x={0} y={72} a="start" c={ink.raised}>shifted copy</T>{wave(x, 101, ink.raised, 1.5, lag)}
          <L plain c={ink.axis} sw={1} p={[[4, gy(0)], [w - 4, gy(0)]]} /><L plain c={ink.signal} sw={1.7} p={found.rows.map(r => [gx(r.lag), gy(r.value / found.zero)])} />
          <Mark x={gx(lag)} y={gy(here)} c={ink.raised} size={5} hollow /><Mark x={gx(found.lag)} y={gy(found.rows[found.lag - LAGS.from].value / found.zero)} shape="square" c={right ? ink.good : ink.bad} size={3.4} />
          <Axis x={8} y={202} w={w - 16} from={LAGS.from} to={LAGS.to} ticks={[80, 160, 240, 320]} name="shift in samples" digits={0} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Shift, samples" value={lag} min={LAGS.from} max={LAGS.to} step={1} onChange={setLag} format={v => num(v)} />
      <FlowChoice label="Judge by" options={[['sum', 'sum'], ['mean', 'mean']]} value={rule} onChange={setRule} />
      <FlowChoice label="Between two strong pulses" options={[[true, 'a weaker one'], [false, 'nothing']]} value={uneven} onChange={setUneven} />
      <button type="button" onClick={() => play(rate => voice(rate, uneven))}>Play this voice</button><button type="button" onClick={halt}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>At {num(lag)} samples, {ms(lag)} ms, the match is {num(here, 2)}. The {rule} picks <strong>{found.lag} samples, {num(RATE / found.lag, 0)} Hz</strong>. {right ? 'That is right: this voice repeats 100 times a second.' : 'That is an octave too high: this voice repeats 100 times a second.'}</FlowReadout>
    <Key items={[{ name: 'your shift', shape: 'circle', hollow: true, c: ink.raised }, { name: 'the shift the rule picks', shape: 'square', c: right ? ink.good : ink.bad }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function LadderLab() {
  const [pitch, setPitch] = useState(165), [own, setOwn] = useState(110), { play, halt, note } = usePlayer(), d = semitones(pitch, own), near = Math.abs(d) < 0.05;
  return <FlowLab id="semo-ladder-lab" label="High or low for whom?">
    <Canvas label={`Pitch now ${pitch} hertz, own usual pitch ${own} hertz: ${num(Math.abs(d), 1)} semitones ${d < 0 ? 'below' : 'above'} it.`} height={104} max={320}>
      {E => { const lo = semitones(80, 110), hi = semitones(330, 110), px = f => 10 + (semitones(f, 110) - lo) / (hi - lo) * (E - 20); return <g>
        <T x={Math.max(38, Math.min(E - 38, px(own)))} y={11} c={ink.usual}>{`own ${own} Hz`}</T><L plain c={ink.usual} sw={2.4} p={[[px(own), 16], [px(own), 62]]} />
        {list(25, i => own * 2 ** ((i - 12) / 12)).filter(f => f >= 80 && f <= 330).map(f => <L key={f} plain c={ink.axis} sw={1} p={[[px(f), 56], [px(f), 62]]} />)}
        {!near && <L c={ink.raised} sw={2.2} p={[[px(own), 36], [px(pitch), 36]]} head={Math.min(5.5, Math.abs(px(pitch) - px(own)))} />}<Mark x={px(pitch)} y={48} c={ink.raised} size={4.5} />
        <Axis x={10} y={62} w={E - 20} from={lo} to={hi} ticks={[]} />
        {[80, 110, 165, 220, 330].map(f => <g key={f}><L plain c={ink.axis} sw={1} p={[[px(f), 62], [px(f), 67]]} /><T x={px(f)} y={79} c={ink.muted}>{f}</T></g>)}<T x={E / 2} y={95} c={ink.muted}>pitch, Hz</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pitch now, Hz" value={pitch} min={80} max={330} step={5} onChange={setPitch} format={v => num(v)} />
      <FlowChoice label="Own usual pitch, Hz" options={[[110, '110'], [165, '165'], [220, '220']]} value={own} onChange={setOwn} />
      <button type="button" onClick={() => play(rate => tone(rate, own))}>Play the own pitch</button><button type="button" onClick={() => play(rate => tone(rate, pitch))}>Play the pitch now</button><button type="button" onClick={halt}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>{near ? <>{pitch} Hz is this speaker’s own usual pitch: <strong>0 semitones</strong> away.</> : <>For a speaker who usually speaks at {own} Hz, {pitch} Hz is <strong>{num(Math.abs(d), 1)} semitones {d > 0 ? 'above' : 'below'}</strong> the usual.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const splits = { clip: 'random clips', speaker: 'new speakers', sentence: 'new sentences', room: 'new rooms' };
const causes = { nothing: 'nothing', speaker: 'the speaker', sentence: 'the sentence', room: 'the room' };
export function SplitLab() {
  const [cause, setCause] = useState('sentence'), [split, setSplit] = useState('clip'), [pick, setPick] = useState(1);
  const values = scores[cause][split].model, mean = values.reduce((a, b) => a + b, 0) / 10, { test, near, answer } = neighbours[cause][split][pick], rule = cause === 'nothing' ? null : scores[cause][split].name;
  const same = near.filter(r => cause !== 'nothing' && r[{ speaker: 0, sentence: 1, room: 2 }[cause]] === test[{ speaker: 0, sentence: 1, room: 2 }[cause]]).length, setting = v => (v ? 'raised' : 'usual');
  return <FlowLab id="semo-split-lab" label="What does each split hide?">
    <Canvas label={`In this world the setting goes with ${causes[cause]}. Split: ${splits[split]}. Average recall of the five nearest clips in ten worlds: ${num(mean, 2)} on average, from ${num(Math.min(...values), 2)} to ${num(Math.max(...values), 2)}. ${rule === null ? '' : `The rule that knows only the name scores ${rule.toFixed(2)}.`} One test clip: speaker ${test[0] + 1}, sentence ${test[1] + 1}, room ${test[2] + 1}, ${setting(test[3])}. Its five nearest training clips: ${near.map(r => `speaker ${r[0] + 1}, sentence ${r[1] + 1}, room ${r[2] + 1}, ${setting(r[3])}`).join('; ')}.`} height={256} max={320}>
      {E => { const px = v => 12 + (v - 0.3) / 0.7 * (E - 24), cols = [E * 0.24, E * 0.46, E * 0.66, E * 0.87], line = (r, y, head) => <g key={y}><T x={0} y={y} a="start" c={ink.muted}>{head}</T>
            {[0, 1, 2].map(j => { const hit = head !== 'test' && r[j] === test[j]; return <g key={j}>{hit && <R x={cols[j] - 12} y={y - 11} w={24} h={15} c={ink.bad} sw={1.6} />}<T x={cols[j]} y={y} c={hit || head === 'test' ? ink.text : ink.muted} b={hit}>{r[j] + 1}</T></g>; })}
            <T x={cols[3]} y={y} c={r[3] ? ink.raised : ink.usual}>{setting(r[3])}</T></g>;
        return <g><T x={0} y={11} a="start" c={ink.text}>score, ten worlds</T>
          {values.map((v, i) => <C key={i} x={px(v)} y={30} r={3.2} c={ink.usual} fill={ink.ground} sw={1.5} />)}<L plain c={ink.usual} sw={3} p={[[px(mean), 20], [px(mean), 40]]} />
          {rule !== null && <Mark x={px(rule)} y={52} shape="diamond" c={ink.bad} size={4} />}
          <Axis x={12} y={62} w={E - 24} from={0.3} to={1} ticks={[0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]} />
          {['speaker', 'sentence', 'room', 'setting'].map((name, j) => <T key={name} x={cols[j]} y={104} c={ink.muted}>{name}</T>)}
          {line(test, 126, 'test')}<L plain c={ink.axis} sw={1} p={[[0, 134], [E, 134]]} />{near.map((r, i) => line(r, 153 + i * 21, String(i + 1)))}</g>; }}
    </Canvas>
    <Key items={[{ name: 'one world', shape: 'circle', hollow: true, c: ink.usual }, { name: 'average of ten worlds', line: true, c: ink.usual }, ...(rule === null ? [] : [{ name: 'rule that sees only the name', shape: 'diamond', c: ink.bad }]), { name: 'framed: same as the test clip', shape: 'square', hollow: true, c: ink.bad }]} />
    <FlowControls>
      <FlowChoice label="The setting goes with" options={Object.entries(causes)} value={cause} onChange={setCause} />
      <FlowChoice label="Test on" options={Object.entries(splits)} value={split} onChange={setSplit} />
      <button type="button" onClick={() => setPick((pick + 1) % neighbours[cause][split].length)}>Another test clip</button>
    </FlowControls>
    <FlowReadout>Average score <strong>{mean.toFixed(2)}</strong>. {cause === 'nothing' ? 'No name gives the setting away here.' : <>For this test clip, <strong>{same} of its 5</strong> nearest training clips share {causes[cause]}.</>} The model answers “{setting(answer)}”, which is {answer === test[3] ? 'right' : 'wrong'}.{rule !== null && ` The rule that sees only the name scores ${rule.toFixed(2)}${rule < 0.5 ? '. All names in the test are new to it, so it gives the commonest training setting, and that tends to be the rarer one among the clips left out.' : ', without hearing anything.'}`}</FlowReadout>
  </FlowLab>;
}
