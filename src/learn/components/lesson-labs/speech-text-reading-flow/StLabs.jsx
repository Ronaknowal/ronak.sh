import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Outline } from './StFigures.jsx';
import { Canvas, Img, L, R, T, ink, num } from './StShared.jsx';
import { align, list, melPicture, pitchAt, say, smallLetters, wav, words } from '../../../data/speech-text-model.js';
import { linePairs, waitClips, waitRates } from '../../../data/speech-text-results.js';

/* Labs of the speech recognition and text-to-speech lesson. */

const names = ['quiet', 'ee', 'oo', 'ah', 'eh', 's', 'sh', 't', 'k', 'm'];
const ms = v => num(v, 1);

/* ------------------------------------------------------------ section 3 */

export function WaitLab() {
  const [which, setWhich] = useState(0), [ahead, setAhead] = useState(20), [hold, setHold] = useState(2);
  const clip = waitClips[which], said = clip.said[`${ahead}-${hold}`], wait = 12.5 + ahead + 10 * (hold - 1), delay = 0.0125 + ahead / 1000;
  const { wrong, words: count } = align(clip.truth.map(t => names[t[2]]), said.map(([k]) => names[k])), end = clip.seconds + 0.26;
  const text = said.map(([k]) => names[k]).join(' ') || 'nothing';
  return <FlowLab id="spt-wait-lab" label="What does waiting longer buy, and what does it cost?">
    <Canvas label={`Clip ${which + 1}. True sounds: ${clip.truth.map(t => names[t[2]]).join(' ')}. Written: ${text}. Every name is written ${ms(wait)} milliseconds after the first frame that supports it was said.`} height={130} max={340}>
      {E => { const px = s => s / end * E, rows = [0, 0, 0]; let level = -1;
        return <g><T x={0} y={10} a="start" c={ink.sound}>what was said</T><L plain c={ink.axis} sw={1} p={[[0, 41], [px(clip.seconds), 41]]} />
          {clip.truth.map(([a, b, k], i) => <g key={i}><R x={px(a)} y={18} w={px(b - a)} h={22} c={ink.sound} fill={ink.fill} r={0} /><T x={px((a + b) / 2)} y={32.6} c={ink.sound} b>{names[k]}</T></g>)}
          {said.map(([k, m], i) => { const x = px(m / 100 + delay), first = m / 100 - (hold - 1) / 100; level = list(3, r => (level + 1 + r) % 3).find(r => x > rows[r]) ?? (level + 1) % 3; rows[level] = x + 17; const y = 72 + level * 15;
            return <g key={i}><L plain c={ink.axis} dash="2 3" sw={1} p={[[px(first), 41], [x, 50]]} /><L plain c={ink.letter} sw={1.4} p={[[x, 50], [x, y - 10]]} /><T x={Math.min(x, E - 8)} y={y} c={ink.letter} b>{names[k]}</T></g>; })}
          <T x={0} y={124} a="start" c={ink.letter}>when it was written</T><T x={E} y={124} a="end" c={ink.muted}>{`${end.toFixed(1)} s`}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Clip" options={waitClips.map((_, i) => [i, `${i + 1}`])} value={which} onChange={setWhich} />
      <FlowChoice label="Look-ahead, ms" options={[0, 20, 40, 80, 160].map(v => [v, `${v}`])} value={ahead} onChange={setAhead} />
      <FlowSlider name="Hold time, frames" value={hold} min={1} max={8} step={1} onChange={setHold} />
    </FlowControls>
    <FlowReadout>Wait before computing: half a window 12.5 + look-ahead {ahead} + hold {10 * (hold - 1)} = <strong>{ms(wait)} ms</strong>. In this clip: <strong>{wrong} of {count}</strong> {count === 1 ? 'sound' : 'sounds'} wrong, missing or extra. In all 800 test clips together: <strong>{waitRates[`${ahead}-${hold}`].toFixed(1)}%</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const ways = { typed: ['as typed', t => words(t).join(' ')], small: ['small letters, no signs', smallLetters], published: ['published normaliser', null] };
export function CountLab() {
  const [pick, setPick] = useState(0), [way, setWay] = useState('typed'), line = linePairs[pick];
  const [a, b] = way === 'published' ? line.published : [ways[way][1](line.true), ways[way][1](line.said)], { rows, wrong, words: count } = align(words(a), words(b));
  return <FlowLab id="spt-count-lab" label="Is this a hearing error or a writing difference?">
    <div className="spt-pair"><p><span>True</span> {line.true}</p><p><span>Output</span> {line.said}</p></div>
    <ol className="spt-align" aria-label="Words side by side: true word above, output word below">
      {rows.map(([x, y], i) => <li key={i} className={x === y ? '' : 'is-wrong'}><span>{x || '·'}</span><span>{y || '·'}</span><em>{x === y ? 'same' : !x ? 'extra' : !y ? 'missing' : 'wrong'}</em></li>)}
    </ol>
    <FlowControls>
      <FlowChoice label="Line" options={linePairs.map((_, i) => [i, `${i + 1}`])} value={pick} onChange={setPick} />
      <FlowChoice label="Rewrite both" options={Object.entries(ways).map(([k, v]) => [k, v[0]])} value={way} onChange={setWay} />
    </FlowControls>
    <FlowReadout>{wrong} of {count} words: <strong>word error rate {num(100 * wrong / count, 1)}%</strong>. Would a passenger be misled? <strong>{line.fact}</strong></FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

const refused = 'This browser did not play the sound. The drawing shows everything the lab is about.';
/** One audio element for the lab. A new sound replaces the one before. */
function usePlayer() {
  const audio = useRef(null), [note, setNote] = useState('');
  const stop = () => { const a = audio.current; audio.current = null; if (a) { a.pause(); URL.revokeObjectURL(a.src); } };
  useEffect(() => stop, []);
  const play = blob => {
    stop();
    try {
      const a = new Audio(URL.createObjectURL(blob)); audio.current = a; a.volume = 0.4;
      a.onended = () => { if (audio.current === a) stop(); };
      const fail = () => { if (audio.current === a) { stop(); setNote(refused); } };
      a.onerror = fail;
      const started = a.play();
      setTimeout(() => { if (audio.current === a && a.currentTime === 0) fail(); }, 1500);
      if (started) started.then(() => { if (audio.current === a) setNote(''); }, fail);
    } catch { stop(); setNote(refused); }
  };
  return [play, stop, <p className="spt-note" role="status">{note}</p>];
}

const melodies = { falls: 'falls', rises: 'rises', mean: 'the mean of both' };
export function SayLab() {
  const [speed, setSpeed] = useState(1), [last, setLast] = useState(27), [melody, setMelody] = useState('falls'), [play, stop, note] = usePlayer();
  const { sounds, total, x } = useMemo(() => say(speed, last, melody), [speed, last, melody]), image = useMemo(() => melPicture(x), [x]);
  const starts = sounds.map((_, i) => sounds.slice(0, i).reduce((s, [, n]) => s + n, 0)), most = 145, s0 = starts[1], voiced = total - s0;
  const line = (from, n) => list(n + 1, i => [from + i, pitchAt(melody, (from + i - s0) / voiced)]);
  return <FlowLab id="spt-say-lab" label="What must be decided before a line can be said?">
    <Canvas label={`See two in ${total} frames, ${(total / 100).toFixed(2)} seconds: ${sounds.map(([name, n]) => `${name} ${n}`).join(', ')}. The pitch ${melody === 'mean' ? 'stays at 125 hertz' : `${melody} from ${pitchAt(melody, 0)} to ${pitchAt(melody, 1)} hertz`}.`} height={208} max={340}>
      {E => { const px = f => f / most * E, py = hz => 104 - (hz - 90) / 70 * 48;
        return <g><T x={0} y={10} a="start" c={ink.sound}>lengths, in frames</T>
          {sounds.map(([name, n], i) => <g key={name}><R x={px(starts[i])} y={16} w={px(n)} h={20} c={ink.sound} fill={ink.fill} r={0} />{px(n) > 15 && <T x={px(starts[i] + n / 2)} y={29.6} c={ink.sound} b>{name}</T>}</g>)}
          <T x={0} y={54} a="start" c={ink.melody}>melody, between 100 and 150 Hz</T>{[100, 150].map(v => <L key={v} plain c={ink.faint} sw={1} p={[[0, py(v)], [E, py(v)]]} />)}
          <L plain c={ink.melody} sw={2.4} p={line(starts[1], sounds[1][1]).map(([f, v]) => [px(f), py(v)])} /><L plain c={ink.melody} sw={2.4} p={line(starts[3], sounds[3][1]).map(([f, v]) => [px(f), py(v)])} />
          <T x={0} y={120} a="start" c={ink.wave}>sound picture</T><Img x={0} y={125} w={px(total)} h={44} href={image} /><Outline x={0} y={174} w={px(total)} h={30} data={x} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Speed" value={speed} min={0.7} max={1.3} step={0.1} onChange={v => setSpeed(Math.round(v * 10) / 10)} format={v => `× ${v.toFixed(1)}`} />
      <FlowSlider name="Length of oo at normal speed, frames" value={last} min={14} max={46} step={1} onChange={setLast} />
      <FlowChoice label="Melody" options={Object.entries(melodies)} value={melody} onChange={setMelody} />
      <button type="button" onClick={() => play(wav(x))}>Play</button><button type="button" onClick={stop}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>{sounds.map(([name, n]) => `${name} ${n}`).join(' + ')} = <strong>{total} frames</strong>, {(total / 100).toFixed(2)} s, {(160 * total).toLocaleString('en-US')} samples. {melody === 'mean' ? <>The pitch stays at <strong>125 Hz</strong>, although both lines it was made from move by 50 Hz.</> : <>The pitch {melody} from {pitchAt(melody, 0)} to {pitchAt(melody, 1)} Hz.</>} The text is “see two” in every case.</FlowReadout>
  </FlowLab>;
}
