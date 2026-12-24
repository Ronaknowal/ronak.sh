import { useEffect, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Axis, WAYS } from './VcFigures.jsx';
import { Canvas, Key, L, R, T, fixed, ink, num } from './VcShared.jsx';
import data from '../../../data/voice-copies-data.json';

/* The two labs. Everything they show was computed by the lesson's programs. Nothing plays by itself. */

/* ------------------------------------------------------------ sounds: one at a time on the whole page */

let playing = null;
const stop = () => { const last = playing; playing = null; if (last) { clearTimeout(last.timer); last.audio.pause(); last.audio.removeAttribute('src'); last.done(); } };
function Sounds({ label, sounds }) {
  const [now, setNow] = useState(null), [refused, setRefused] = useState(false), files = sounds.map(s => s[0]).join();
  useEffect(() => { setRefused(false); return stop; }, [files]);
  const play = file => {
    stop(); setRefused(false);
    let mine;
    const fail = () => { if (playing === mine) { stop(); setRefused(true); } };
    try {
      const audio = new Audio(`/learn-code/voice-copies/sounds/${file}`);
      mine = { audio, done: () => setNow(null), timer: 0 }; playing = mine; setNow(file);
      mine.timer = setTimeout(() => { if (playing === mine && !(audio.currentTime > 0)) fail(); }, 2500);
      audio.addEventListener('ended', () => { if (playing === mine) stop(); });
      audio.addEventListener('error', fail);
      audio.play()?.catch(fail);
    } catch { playing = null; setNow(null); setRefused(true); }
  };
  return <div className="vcln-sounds" role="group" aria-label={label}><FlowControls>
    {sounds.map(([file, name]) => <button key={file} type="button" aria-pressed={now === file} onClick={() => play(file)}>{name}</button>)}
    <button type="button" onClick={() => { stop(); setRefused(false); }}>Stop</button>
    <span className="vcln-note" role="status">{refused && 'This browser did not play the sound. Nothing on this page depends on hearing it.'}</span>
  </FlowControls></div>;
}

/* ------------------------------------------------------------ section 4: how much sample does each way need? */

const LENGTHS = [1, 3, 10, 60], vowels = ['ee', 'oo', 'ah', 'eh', 'aw', 'ae'];
/** Everything the first lab prints for one state. */
export function sampleState(way, seconds, who) {
  const voice = data.lab.voices[who], sample = voice.samples[seconds], copy = sample.tables[way];
  return { voice, copy, miss: sample.miss[way], heard: sample.heard, rows: sample.rows[way] };
}
const COPY_DASH = '10 3 2 3';
/** A choice from a list on one line: the controls stay close to the drawing at very large text. */
const Pick = ({ label, value, options, onChange }) => <label className="vcln-pick"><span>{label}</span>
  <select value={value} onChange={event => onChange(event.target.value)}>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
export function SampleLab() {
  const [way, setWay] = useState('vector'), [seconds, setSeconds] = useState(3), [who, setWho] = useState(1);
  const { voice, copy, miss, heard, rows } = sampleState(way, seconds, who), name = WAYS.find(w => w[0] === way)[1];
  const unheard = vowels.filter((_, i) => !heard[i]), worst = rows.indexOf(Math.max(...rows)), reach = voice.reach;
  return <FlowLab id="vcln-sample-lab" label="How much sample does each way need?">
    <Canvas label={`Six vowels of generated voice ${who + 1}. ${name}, sample of ${seconds} seconds: the copy misses the true table by ${fixed(miss, 2)} decibels. ${unheard.length ? `Not heard: ${unheard.join(', ')}.` : 'All six vowels were heard.'}`} height={278} max={360}>
      {E => { const w = (E - 10) / 2, h = 64;
        return <g>{vowels.map((v, i) => { const x = (i % 2) * (w + 10), y = 16 + Math.floor(i / 2) * 82, px = j => x + j / 39 * w, py = d => y + h / 2 - d / reach * h / 2;
          const path = table => table[i].map((d, j) => [px(j), py(d - data.lab.average[i][j])]);
          return <g key={v}><T x={x} y={y - 5} a="start" b c={ink.text}>{v}</T><T x={x + w} y={y - 5} a="end" c={heard[i] ? ink.muted : ink.bad}>{heard[i] ? `heard ${heard[i]}×` : 'not heard'}</T>
            <L plain c={ink.axis} sw={1} p={[[x, y + h], [x + w, y + h]]} />
            <L plain dash="3 3" c={ink.average} sw={1.4} p={[[x, y + h / 2], [x + w, y + h / 2]]} /><L plain c={ink.voice} sw={2.4} p={path(voice.truth)} /><L plain dash={COPY_DASH} c={ink.copy} sw={2} p={path(copy)} /></g>; })}
          <T x={0} y={268} a="start" c={ink.muted}>150 Hz</T><T x={E / 2} y={268} c={ink.muted}>{`±${reach} dB`}</T><T x={E} y={268} a="end" c={ink.muted}>7,500 Hz</T></g>; }}
    </Canvas>
    <FlowControls>
      <Pick label="Way" options={WAYS} value={way} onChange={setWay} />
      <Pick label="Sample" options={LENGTHS.map(s => [s, `${s} s`])} value={seconds} onChange={v => setSeconds(Number(v))} />
      <Pick label="Voice" options={data.lab.voices.map((v, i) => [i, v.name])} value={who} onChange={v => setWho(Number(v))} />
    </FlowControls>
    <FlowReadout>{name}, {seconds} s: the copy misses the true table by <strong>{fixed(miss, 2)} dB</strong>; the average voice misses this voice by {fixed(voice.average, 2)} dB. Largest miss: {vowels[worst]}, {fixed(rows[worst], 2)} dB{heard[worst] ? '' : ', which the sample did not hold'}. {unheard.length === 0 ? 'The sample held all six vowels.' : `The sample held ${6 - unheard.length} of six vowels.`}</FlowReadout>
    <Sounds label="Generated sounds: the same row of vowels three times" sounds={[[`voice-${who + 1}.wav`, 'Play the voice'], ['average.wav', 'Play the average voice'], [`voice-${who + 1}-${way}-${seconds}.wav`, 'Play the copy']]} />
    <Key items={[{ name: 'true voice', line: true, c: ink.voice }, { name: 'copy', line: true, dash: COPY_DASH, c: ink.copy }, { name: 'average voice', line: true, dash: '3 3', c: ink.average }]} />
    <p className="vcln-caption-note">Up: louder than in the average voice at this height. Down: quieter. The number under the boxes says how far each box reaches up and down.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the door */

/** Counts at a threshold, computed by export_data.py for every step of the slider. */
export const doorState = (threshold, seconds) => {
  const d = data.door, i = Math.round((threshold - d.from) * 100);
  return { owner: d.owner[i], other: d.other[i], copies: d[`copies${seconds}`][i], started: Math.round((d.threshold - d.from) * 100) };
};
const percent = (n, of) => (n === 0 ? '0%' : n === of ? '100%' : n / of < .001 ? 'under 0.1%' : `${fixed(100 * n / of, 1)}%`);
export function DoorLab() {
  const d = data.door, [threshold, setThreshold] = useState(d.threshold), [seconds, setSeconds] = useState(3), now = doorState(threshold, seconds), first = d.owner[now.started];
  const groups = [['owner', d.bars.owner, now.owner, d.owners, ink.voice], ['others', d.bars.other, now.other, d.others, ink.average], [`copies, ${seconds} s`, d.bars[`copies${seconds}`], now.copies, d.copies, ink.copy]];
  return <FlowLab id="vcln-door-lab" label="Can a threshold keep copies out and let the owner in?">
    <Canvas label={`Scores against the card, for 60 generated voices. At threshold ${fixed(threshold, 2)}: owners let in ${percent(now.owner, d.owners)}, other voices ${percent(now.other, d.others)}, copies from ${seconds} seconds ${percent(now.copies, d.copies)}.`} height={238} max={340}>
      {E => { const px = v => 4 + (v - d.from) / (1 - d.from) * (E - 8);
        return <g>{groups.map(([name, bars, inside, of, c], g) => { const y = 66 + g * 66, top = Math.max(...bars), n = bars.length, step = (1 - d.from) / n;
          return <g key={name}><T x={0} y={y - 46} a="start" c={c} b>{name}</T>
            {bars.map((b, i) => { const v = d.from + i * step, open = v + 1e-9 < threshold; return b > 0 && <R key={i} x={px(v) + .3} y={y - 38 * b / top} w={px(v + step) - px(v) - .6} h={Math.max(.8, 38 * b / top)} r={0} sw={1} c={c} fill={open ? 'none' : c} o={.75} />; })}
            <L plain c={ink.axis} sw={1} p={[[4, y], [E - 4, y]]} /><T x={E} y={y - 46} a="end" c={ink.text}>{`${percent(inside, of)} let in`}</T></g>; })}
          {[0, 1, 2].map(g => <L key={g} plain c={ink.text} sw={2} p={[[px(threshold), 26 + g * 66], [px(threshold), 67 + g * 66]]} />)}
          <Axis x={4} y={202} w={E - 8} from={d.from} to={1} ticks={[-.5, 0, .5, 1]} name="cosine with the card" /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Threshold" value={threshold} min={d.from} max={1} step={0.01} onChange={v => setThreshold(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} />
      <FlowChoice label="Copies made from" options={[[3, '3 s'], [10, '10 s']]} value={seconds} onChange={setSeconds} />
    </FlowControls>
    <FlowReadout>Let in: <strong>{now.owner} of {d.owners}</strong> clips of the owners, <strong>{now.other.toLocaleString('en-US')} of {d.others.toLocaleString('en-US')}</strong> claims of other voices, <strong>{now.copies} of {d.copies}</strong> copies. {now.owner < first ? 'Moving the threshold also turns the owner away.' : ''} {threshold === d.threshold ? `This threshold was chosen on other voices, where at most 1% of ordinary strangers got in.` : `The threshold chosen beforehand is ${fixed(d.threshold, 2)}.`}</FlowReadout>
    <Key items={[{ name: 'threshold', line: true, c: ink.text }, { name: 'filled bars are let in, hollow bars refused', shape: 'square', c: ink.neutral }]} />
  </FlowLab>;
}
