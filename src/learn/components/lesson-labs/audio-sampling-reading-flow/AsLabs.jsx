import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Img, Key, L, Mark, R, T, ink, num } from './AsShared.jsx';
import { Axis, Kilohertz, PowerKey, Strip, Wave } from './AsFigures.jsx';
import { applyBands, clip, db, dft, labelAt, melEdges, melFilters, parts, picture, scaled, spectrogram, table } from '../../../data/audio-sampling-model.js';

/* Labs of the audio sampling lesson. All four compute in the page (audio-sampling-model.js). */

const files = '/learn-code/audio-sampling/';
const big = v => v.toLocaleString('en-US');
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** Only one sound at a time: starting a file or a tone stops whatever else is playing. */
let stopTone = () => {};
const pauseFiles = except => document.querySelectorAll('.asmp-sounds audio').forEach(a => { if (a !== except) a.pause(); });

/** Sound files with a description of what the file holds. Nothing plays by itself. */
export function Sounds({ items }) {
  return <ul className="asmp-sounds">{items.map(item => <Sound key={item[0]} item={item} />)}</ul>;
}
function Sound({ item: [file, title, content] }) {
  const [refused, setRefused] = useState(false);
  return <li><span><strong>{title}</strong> {content}</span>
    <audio controls preload="none" src={files + file} aria-label={title} onPlay={event => { stopTone(); pauseFiles(event.currentTarget); }} onError={() => setRefused(true)} onPlaying={() => setRefused(false)} />
    <span className="asmp-note" role="status">{refused && 'This browser did not play the sound. Nothing in the lesson depends on hearing it.'}</span></li>;
}

/** One second of a pure tone, computed at the device's own rate so that the browser converts nothing, at a low level. */
function usePlayer() {
  const [refused, setRefused] = useState(false), context = useRef(null);
  const stop = () => { context.current?.close().catch(() => {}); context.current = null; };
  useEffect(() => stop, []);
  const play = frequency => {
    stopTone(); pauseFiles(); setRefused(false);
    try {
      const audio = new AudioContext(), rate = audio.sampleRate, buffer = audio.createBuffer(1, rate, rate), data = buffer.getChannelData(0), ramp = rate / 50;
      context.current = audio; stopTone = stop;
      for (let n = 0; n < rate; n++) data[n] = 0.15 * Math.cos(2 * Math.PI * frequency * n / rate) * Math.min(1, n / ramp, (rate - 1 - n) / ramp);
      const source = audio.createBufferSource();
      source.buffer = buffer; source.connect(audio.destination); source.start();
      setTimeout(() => { if (context.current === audio && audio.state !== 'running') { stop(); setRefused(true); } }, 1500);
    } catch { stop(); setRefused(true); }
  };
  return [play, <p className="asmp-note" role="status">{refused && 'This browser did not play the sound. The drawing above and the text below show the same result.'}</p>];
}

/* ------------------------------------------------------------ section 3 */

export function FoldLab() {
  const [tone, setTone] = useState(5000), [rate, setRate] = useState(8000), [play, note] = usePlayer();
  const found = useMemo(() => { const n = rate / 10, [re, im] = dft(list(n, i => Math.cos(2 * Math.PI * tone * i / rate))); let best = 0; re.forEach((v, k) => { if (Math.hypot(v, im[k]) > Math.hypot(re[best], im[best]) + 1e-6) best = k; }); return 10 * best; }, [tone, rate]);
  const count = rate * 0.002, same = found === tone, limit = rate / 2;
  return <FlowLab id="asmp-fold-lab" label="Where is this tone found at this sample rate?">
    <Canvas label={`A tone of ${tone} hertz over 2 milliseconds with ${count + 1} samples at ${rate} per second. The strongest frequency in the samples is ${found} hertz.`} height={160} max={340}>
      {E => { const x0 = 8, w = E - 16, y = v => 42 - 32 * v, curve = f => list(481, i => [x0 + i / 480 * w, y(Math.cos(2 * Math.PI * f * i / 240000))]), px = f => x0 + f / 8000 * w;
        return <g><L plain c={ink.axis} sw={1} p={[[0, 42], [E, 42]]} /><L plain c={ink.muted} sw={1.3} p={curve(tone)} />
          {!same && <L plain c={ink.bad} sw={2} p={curve(found)} />}
          {list(count + 1, n => <C key={n} x={x0 + n / count * w} y={y(Math.cos(2 * Math.PI * tone * n / rate))} r={rate > 8000 ? 2 : 2.6} c="#0a0a0a" fill={ink.text} sw={1} />)}
          <R x={px(limit)} y={92} w={Math.max(0, px(8000) - px(limit))} h={26} r={0} sw={0} c="none" fill={ink.faint} />
          <L plain c={ink.text} sw={1.3} dash="3 3" p={[[px(limit), 88], [px(limit), 122]]} />
          <Mark x={px(tone)} y={105} size={5} c={ink.muted} hollow /><Mark x={px(found)} y={105} size={3.4} shape="square" c={same ? ink.good : ink.bad} />
          <Axis x={x0} y={122} w={w} from={0} to={8} ticks={[0, 2, 4, 6, 8]} name="kHz" digits={0} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Tone, Hz" value={tone} min={200} max={7800} step={100} onChange={setTone} format={big} />
      <FlowChoice label="Samples per second" options={[[8000, '8,000'], [16000, '16,000']]} value={rate} onChange={setRate} />
      <button type="button" onClick={() => play(tone)}>Play the tone</button>
      <button type="button" onClick={() => play(found)}>Play the samples</button>
    </FlowControls>
    {note}
    <FlowReadout>{tone === limit ? <>The tone sits exactly on the limit of <strong>{big(limit)}</strong> Hz. Here the samples happen to hit its peaks; shifted by a quarter of a cycle they would all be 0. So the samples do not fix how loud this tone is, and both buttons simply play {big(limit)} Hz.</> : same ? <>The tone of {big(tone)} Hz is below {big(limit)} Hz and is found where it belongs, at <strong>{big(found)}</strong> Hz.</> : <>The tone of {big(tone)} Hz is above {big(limit)} Hz. The samples are those of a tone at |{big(tone)} − {big(rate)}| = <strong>{big(found)}</strong> Hz.</>}</FlowReadout>
    <Key items={[{ name: 'true tone', shape: 'circle', hollow: true, c: ink.muted }, { name: 'found in the samples', shape: 'square', c: same ? ink.good : ink.bad }, { name: 'limit f_s / 2'.replace('f_s', 'fₛ'), line: true, dash: '3 3', c: ink.text }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const names = { quiet: 'quiet', s: 's', ee: 'ee', t: 't', oo: 'oo' };
export function ColumnLab() {
  const [m, setM] = useState(48), [ms, setMs] = useState(25), W = ms * 16, half = ms / 2000, t = m / 100;
  const columns = useMemo(() => spectrogram(clip, { size: 1024, W }), [W]);
  const most = useMemo(() => Math.max(...columns.map(c => Math.max(...c))), [columns]);
  const href = useMemo(() => picture(scaled(columns, 70, most)), [columns, most]);
  const values = columns[m], low = Math.max(0, t - half), high = Math.min(1.2, t + half);
  const covered = [...new Set(parts.filter(([a, b]) => a / 100 < high - 1e-9 && b / 100 > low + 1e-9).map(p => p[2]))];
  const best = values.reduce((top, v, k) => (v > values[top] ? k : top), 0);
  return <FlowLab id="asmp-column-lab" label="Which stretch of sound and which frequencies made this column?">
    <Canvas label={`The clip with a window of ${ms} milliseconds around ${num(t, 2)} seconds, the spectrogram with column ${m} marked, and the powers of that column from 0 to 8 kilohertz. The window covers ${covered.join(' and ')}.`} height={262} max={340}>
      {E => { const x0 = 14, w = E - x0 - 10, px = v => x0 + v / 1.2 * w, h = 104;
        return <g><Strip x={x0} y={0} w={w} /><Wave x={x0} y={17} w={w} h={36} />
          <R x={px(low)} y={16} w={Math.max(1.5, px(high) - px(low))} h={38} r={0} c={ink.window} sw={2} />
          <Img x={x0} y={58} w={w} h={h} href={href} /><Kilohertz x={x0} y={58} h={h} most={8} ticks={[0, 4, 8]} />
          <R x={px(t) - w / 242 - 1} y={56} w={w / 121 + 2} h={h + 4} r={0} c={ink.text} sw={1.4} />
          <Axis x={x0} y={58 + h} w={w} from={0} to={1.2} ticks={[0, 0.4, 0.8, 1.2]} />
          <T x={px(0.6)} y={176} c={ink.muted}>s</T>
          <T x={x0} y={194} a="start" c={ink.text}>{`column ${m}`}</T>
          <L plain close c={ink[labelAt(m, 1)]} fill={ink[labelAt(m, 1)]} o={0.35} sw={1.2} p={[[x0, 240], ...Array.from(values, (v, k) => [x0 + k / 512 * w, 240 - Math.max(0, db(v / most, 1e-30) + 70) * 0.58]), [x0 + w, 240]]} />
          <Axis x={x0} y={240} w={w} from={0} to={8} ticks={[0, 2, 4, 6, 8]} digits={0} /><T x={x0 + 0.875 * w} y={254} c={ink.muted}>kHz</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Column m" value={m} min={0} max={120} step={1} onChange={setM} format={v => num(v)} />
      <FlowSlider name="Window, ms" value={ms} min={5} max={64} step={1} onChange={setMs} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>Column {m} stands at <strong>{num(t, 2)} s</strong>. Its window reads the clip from {num(low, 4)} to {num(high, 4)} s, inside {covered.length > 1 ? <>the labels <strong>{covered.map(c => names[c]).join(', ')}</strong></> : <>one label, <strong>{names[covered[0]]}</strong></>}. Its strongest frequency is {num(best * 15.625, 0)} Hz.{ms < 10 && <> The windows are shorter than the hop of 10 ms, so {num(100 - 10 * ms, 0)}% of the samples are never read.</>}</FlowReadout>
    <PowerKey />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

const moments = { s: 28, ee: 48, oo: 88 };
export function MelLab() {
  const [formula, setFormula] = useState('htk'), [height, setHeight] = useState('area'), [sound, setSound] = useState('ee');
  const mine = useMemo(() => melFilters(), []), theirs = useMemo(() => melFilters({ formula, height }), [formula, height]);
  const gap = useMemo(() => { const column = table()[moments[sound]], a = applyBands(mine, column), b = applyBands(theirs, column); return a.map((v, i) => db(v, 1e-30) - db(b[i], 1e-30)); }, [mine, theirs, sound]);
  const lowest = Math.min(...gap), highest = Math.max(...gap), show = [10, 30, 50, 70], none = Math.abs(lowest) < 1e-9 && Math.abs(highest) < 1e-9;
  return <FlowLab id="asmp-mel-lab" label="Which setting makes two libraries disagree, and by how much in each band?">
    <Canvas label={`Four of the 80 filters of library A, HTK formula with peak 1, and of library B, ${formula === 'htk' ? 'HTK' : 'Slaney'} formula with ${height === 'peak' ? 'peak 1' : 'equal area'}. Below, A minus B in decibels for all 80 bands: from ${num(lowest, 1)} to ${num(highest, 1)}.`} height={250} max={340}>
      {E => { const x0 = 24, w = E - x0 - 4, px = f => x0 + f / 8000 * w, py = v => 178 - v * 0.75;
        return <g>{[['A: HTK, peak 1', 'htk', 'peak', ink.good, 44], [`B: ${formula === 'htk' ? 'HTK' : 'Slaney'}, ${height === 'peak' ? 'peak 1' : 'equal area'}`, formula, height, ink.window, 92]].map(([name, f, tall, c, base]) => { const e = melEdges(80, f), top = b => (tall === 'area' ? (e[show[0] + 2] - e[show[0]]) / (e[b + 2] - e[b]) : 1);
            return <g key={base}><T x={x0} y={base - 34} a="start" c={c}>{name}</T>{show.map(b => <L key={b} plain close c={c} fill={c} o={0.3} sw={1.5} p={[[px(e[b]), base], [px(e[b + 1]), base - 28 * top(b)], [px(e[b + 2]), base]]} />)}<L plain c={ink.axis} sw={1} p={[[x0, base], [x0 + w, base]]} /></g>; })}
          <T x={x0} y={106} a="start" c={ink.muted}>0</T><T x={x0 + w} y={106} a="end" c={ink.muted}>8 kHz</T>
          <T x={x0} y={128} a="start" c={ink.text}>A minus B, dB</T>
          {[-40, -20, 0, 20, 40].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><T x={x0 - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          {gap.map((v, b) => <R key={b} x={x0 + b / 80 * w + 0.4} y={py(Math.max(0, v))} w={w / 80 - 0.8} h={Math.max(0.6, Math.abs(v) * 0.75)} r={0} sw={0} c="none" fill={Math.abs(v) < 1e-9 ? ink.muted : ink.bad} />)}
          {[0, 20, 40, 60, 79].map(b => <T key={b} x={x0 + (b + 0.5) / 80 * w} y={224} a={b === 79 ? 'end' : 'middle'} c={ink.muted}>{b}</T>)}<T x={x0 + w / 2} y={238} c={ink.muted}>band b</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Formula of B" options={[['htk', 'HTK'], ['slaney', 'Slaney']]} value={formula} onChange={setFormula} />
      <FlowChoice label="Filter height of B" options={[['peak', 'peak 1'], ['area', 'equal area']]} value={height} onChange={setHeight} />
      <FlowChoice label="Sound" options={[['s', 's'], ['ee', 'ee'], ['oo', 'oo']]} value={sound} onChange={setSound} />
    </FlowControls>
    <FlowReadout>{none ? <>Both libraries use the same settings, and the gap is <strong>0 dB</strong> in every band.</> : <>The gap runs from <strong>{num(lowest, 1)}</strong> to <strong>{num(highest, 1)} dB</strong>. {formula === 'htk' ? 'It is the same for every sound: change the sound and nothing moves.' : 'It changes with the sound, because the bands listen at different places.'}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10 */

/* Each clock gives frame m its true time and the time written in the notes, as fractions of a hundredth of a second. */
const clocks = {
  right: { rate: 16000, hop: 160, offset: 0, true: m => [m, 1], noted: m => [m, 1] },
  centre: { rate: 16000, hop: 160, offset: 200, true: m => [4 * m + 5, 4], noted: m => [m, 1] },
  hop: { rate: 22050, hop: 220, offset: 0, true: m => [m * 22000, 22050], noted: m => [m, 1] },
};
export function LabelLab() {
  const [clock, setClock] = useState('hop'), [repeats, setRepeats] = useState(10), c = clocks[clock], seconds = repeats * 1.2;
  const frames = useMemo(() => {
    const total = Math.round(seconds * c.rate), T0 = c.offset ? 1 + Math.floor((total - 400) / c.hop) : Math.floor(total / c.hop) + (total % c.hop ? 1 : 0);
    return list(T0, m => { const real = c.true(m), noted = c.noted(m); return { t: real[0] / real[1], is: labelAt(...real), says: labelAt(...noted), late: noted[0] / noted[1] - real[0] / real[1] }; });
  }, [clock, seconds, c]);
  const wrong = frames.filter(f => f.is !== f.says).length, start = (repeats - 1) * 120, last = frames.filter(f => f.t >= start), late = 10 * frames.at(-1).late;
  return <FlowLab id="asmp-label-lab" label="What happens to the labels when the clock is slightly wrong?">
    <Canvas label={`The last 1.2 seconds of a sound of ${num(seconds, 1)} seconds. First strip: what is heard at each frame. Second strip: the label each frame was given. ${wrong} of ${frames.length} frames have a wrong label.`} height={112} max={340}>
      {E => { const w = E, cell = (f, i) => { const next = last[i + 1]?.t ?? start + 120; return [(f.t - start) / 120 * w, Math.max(0.5, (next - f.t) / 120 * w)]; };
        return <g>{[['heard', 'is', 14], ['label given', 'says', 48]].map(([name, key, y]) => <g key={key}><T x={0} y={y - 4} a="start" c={ink.text}>{name}</T>{last.map((f, i) => { const [x, cw] = cell(f, i); return <R key={i} x={x} y={y} w={cw + 0.6} h={16} r={0} sw={0} c="none" fill={ink[f[key]]} />; })}</g>)}
          {last.map((f, i) => { const [x, cw] = cell(f, i); return f.is === f.says ? null : <R key={i} x={x} y={67} w={cw + 0.15} h={7} r={0} sw={0} c="none" fill={ink.text} />; })}
          <Axis x={0.01} y={80} w={w - 0.02} from={start / 100} to={start / 100 + 1.2} ticks={[start / 100 + 0.3, start / 100 + 0.6, start / 100 + 0.9]} name="seconds" /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Clock" options={[['right', 'correct'], ['centre', 'uncentred, read as centred'], ['hop', 'hop of 9.977 ms, noted as 10 ms']]} value={clock} onChange={setClock} />
      <FlowChoice label="Length of the sound" options={[[1, '1.2 s'], [10, '12 s'], [50, '60 s']]} value={repeats} onChange={setRepeats} />
    </FlowControls>
    <FlowReadout><strong>{big(wrong)}</strong> of {big(frames.length)} frames ({num(100 * wrong / frames.length, 1)}%) carry a wrong label. At the end, the noted time is {Math.abs(late) < 0.005 ? 'exactly right' : <><strong>{num(Math.abs(late), 1)} ms</strong> too {late > 0 ? 'large' : 'small'}</>}.</FlowReadout>
    <Key items={[...['s', 'ee', 't', 'oo', 'quiet'].map(name => ({ name, shape: 'square', c: ink[name] })), { name: 'wrong label', shape: 'square', c: ink.text }]} />
  </FlowLab>;
}
