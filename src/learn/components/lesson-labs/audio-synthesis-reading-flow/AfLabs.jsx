import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { FramePair, Outline } from './AfFigures.jsx';
import { Axis, Canvas, Cells, Img, Key, L, Mark, R, T, ink, num } from './AfShared.jsx';
import { picture, scaled } from '../../../data/audio-sampling-model.js';
import { FS, clip, codec, copy, joinedTone, levelDb, list, midway, peak, powers, siSdr, sizes, snr, sound, spectralDifference, tinyGap, tinyRun, tinyTable, tinyTarget } from '../../../data/audio-synthesis-model.js';

/* Labs of the audio synthesis lesson. Everything is computed in the page; nothing plays by itself. */

const big = v => Math.round(v).toLocaleString('en-US');
const one = v => (Math.abs(v) < 0.05 ? '0.0' : v.toFixed(1).replace('-', '−'));

/* ------------------------------------------------------------ playing: one sound at a time on the whole page */

const LOUDEST = 0.15;
let playing = null;
const notes = new Set();
const stop = () => { playing?.close().catch(() => {}); playing = null; };
/** One player for the page. Returns [play, note]: `play(make)` takes a function of the browser's rate that returns { data, rate }
 * and adds 20 ms fades; `note` is one line beside the buttons when no sound starts. The next sound that does start clears it. */
function usePlayer() {
  const [refused, setRefused] = useState(false);
  useEffect(() => { notes.add(setRefused); return () => { notes.delete(setRefused); stop(); }; }, []);
  const play = make => {
    stop();
    let audio = null;
    const refuse = () => { if (playing === audio) { stop(); setRefused(true); } };
    try {
      audio = new AudioContext(); playing = audio;
      const { data, rate } = make(audio.sampleRate), buffer = audio.createBuffer(1, data.length, rate), ramp = 0.02 * rate, last = data.length - 1;
      buffer.copyToChannel(Float32Array.from(data, (v, n) => v * Math.min(1, n / ramp, (last - n) / ramp)), 0);
      const source = audio.createBufferSource();
      source.buffer = buffer; source.connect(audio.destination); source.onended = () => { if (playing === audio) stop(); }; source.start();
      audio.resume().then(() => { if (playing === audio && audio.state === 'running') notes.forEach(set => set(false)); }, refuse);
      setTimeout(() => { if (playing === audio && audio.state !== 'running') refuse(); }, 1500);
    } catch { stop(); setRefused(true); }
  };
  return [play, <p className="afun-note" role="status">{refused && 'This browser did not play the sound. The drawing and the numbers show the same result.'}</p>];
}
/** Two buttons for a pair of sounds, both scaled by one shared factor, with their measured peaks and levels. */
function Pair({ a, b, names }) {
  const [play, note] = usePlayer(), g = LOUDEST / Math.max(peak(a), peak(b)), at = x => () => play(() => ({ data: x.map(v => v * g), rate: FS }));
  return <><button type="button" onClick={at(a)}>{`Play ${names[0]}`}</button><button type="button" onClick={at(b)}>{`Play ${names[1]}`}</button><button type="button" onClick={stop}>Stop</button>{note}</>;
}
const levels = (a, b) => { const g = LOUDEST / Math.max(peak(a), peak(b)), row = x => `peak ${num(peak(x) * g, 3)}, mean power ${one(levelDb(x) + 20 * Math.log10(g))} dB`; return [row(a), row(b)]; };

/* ------------------------------------------------------------ section 2 */

export function JoinLab() {
  const [tone, setTone] = useState(1050), [mode, setMode] = useState('reset'), reset = mode === 'reset', half = reset ? midway(tone) : 1, [play, note] = usePlayer();
  const long = useMemo(() => joinedTone(tone, reset, FS, 0.1).slice(320, 1280), [tone, reset]);
  return <FlowLab id="afun-join-lab" label="At which pitches do frames that start again cancel each other?">
    <Canvas label={`Two frames of a ${tone} hertz tone, ${reset ? 'each started again at its own centre' : 'carried on without a restart'}, and their sum. Halfway between the centres the joined tone has ${num(100 * half, 0)} percent of its height. Below, 60 milliseconds of the joined tone.`} height={186} max={340}>
      {E => <g><FramePair y={20} E={E} f={tone} reset={reset} /><Axis x={0.01} y={86} w={E - 0.02} from={0} to={10} ticks={[2.5, 5, 7.5]} name="ms" />
        <T x={0} y={128} a="start" c={ink.made}>six hops of the joined tone</T><Outline x={0} y={134} w={E} h={34} data={long} c={ink.made} top={1.05} steps={240} /><T x={E} y={182} a="end" c={ink.muted}>60 ms</T></g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Tone, Hz" value={tone} min={1000} max={1100} step={5} onChange={setTone} format={big} />
      <FlowChoice label="Every frame" options={[['reset', 'starts again'], ['on', 'carries on']]} value={mode} onChange={setMode} />
      <button type="button" onClick={() => play(rate => ({ data: joinedTone(tone, reset, rate).map(v => v * LOUDEST), rate }))}>Play the joined tone</button>
      <button type="button" onClick={stop}>Stop</button>
      {note}
    </FlowControls>
    <FlowReadout>{big(tone)} Hz makes <strong>{num(tone / 100, 2)} turns</strong> per hop. {reset ? <>Halfway between two centres the joined tone has <strong>{num(100 * half, 0)}%</strong> of its height{half > 0.995 ? ', so nothing is lost.' : ', a hundred times per second.'}</> : <>Each frame continues where the tone would be, so the height is <strong>100%</strong> everywhere.</>}</FlowReadout>
    <Key items={[{ name: 'first frame', line: true, c: ink.code }, { name: 'second frame', line: true, c: ink.second }, { name: 'joined', line: true, c: ink.made }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const starts = { a: [0, 1, 0, 0], b: [1, 0, 1, 0], c: [0, -1, 0, 0] };
const short = v => num(v, 2);
export function RoundsLab() {
  const [start, setStart] = useState('a'), [round, setRound] = useState(1);
  const run = useMemo(() => tinyRun(starts[start], 8), [start]), x = run[round], now = sizes(tinyTable(x)), gaps = run.map(tinyGap), most = 16;
  return <FlowLab id="afun-rounds-lab" label="Where does the loop end from this start?">
    <Canvas label={`Round ${round}: the guess is ${x.map(short).join(', ')}. Its sizes in frame 0 are ${now[0].map(short).join(', ')} against targets 3, 1, 1, 1, in frame 1 ${now[1].map(short).join(', ')} against 2, 0, 2, 0. The gap is ${num(gaps[round], 3)}.`} height={250} max={320}>
      {E => { const w = Math.min(50, (E - 54) / 4), x0 = 34, pw = E - x0 - 8, px = r => x0 + r / 8 * pw, py = v => 226 - v / most * 66;
        return <g><T x={0} y={15} a="start" c={ink.made}>guess</T><Cells x={52} y={2} w={w} rows={[x.map(short)]} c={ink.made} text={ink.made} />
          {[0, 1].map(m => <g key={m}><T x={0} y={47 + 48 * m} a="start" c={ink.muted}>{`frame ${m}`}</T><Cells x={52} y={34 + 48 * m} w={w} rows={[now[m].map(short), tinyTarget[m].map(short)]} c={ink.line} text={ink.text} /><T x={0} y={65 + 48 * m} a="start" c={ink.code}>target</T></g>)}
          <T x={0} y={148} a="start" c={ink.bad}>gap</T>{[0, 8, 16].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} sw={1} p={[[x0, py(v)], [x0 + pw, py(v)]]} /><T x={x0 - 9} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
          <L plain c={ink.bad} sw={2} p={gaps.map((g, r) => [px(r), py(g)])} />{gaps.map((g, r) => <Mark key={r} x={px(r)} y={py(g)} c={ink.bad} size={r === round ? 5 : 2.6} hollow={r === round} />)}
          {[0, 2, 4, 6, 8].map(r => <T key={r} x={px(r)} y={243} c={ink.muted}>{r}</T>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Start" options={[['a', '0, 1, 0, 0'], ['b', '1, 0, 1, 0'], ['c', '0, −1, 0, 0']]} value={start} onChange={setStart} />
      <FlowSlider name="Round" value={round} min={0} max={8} step={1} onChange={setRound} format={v => num(v)} />
    </FlowControls>
    <FlowReadout>After {round} {round === 1 ? 'round' : 'rounds'} the gap is <strong>{gaps[round] < 0.0005 ? 'below 0.001' : num(gaps[round], 3)}</strong>. {start === 'a' ? 'This start heads for 0, 2, 1, 2, the wave behind the targets.' : start === 'b' ? (round ? 'The loop has stopped: the next round changes nothing, although the sizes are wrong.' : 'One round will change this wave, and later rounds nothing more.') : 'This start heads for 0, −2, −1, −2: the same sizes, upside down.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const names = { first: 'see-two', second: 'second clip' }, windows = { first: 7600, second: 8000 };
export function CodecLab() {
  const [count, setCount] = useState(4), [name, setName] = useState('first'), { x, y, bands, snr: score } = useMemo(() => codec(name, count), [name, count]);
  const from = windows[name], part = x.slice(from, from + 320), made = y.slice(from, from + 320), top = 1.15 * peak(part), [a, b] = levels(x, y);
  return <FlowLab id="afun-codec-lab" label="What does each further codebook repair?">
    <Canvas label={`Twenty milliseconds of ${names[name]} and of its version rebuilt from ${count} codebooks, with the difference below. Signal over error is ${one(bands[0])} decibels below 1 kilohertz, ${one(bands[1])} from 1 to 4 and ${one(bands[2])} above 4 kilohertz.`} height={236} max={340}>
      {E => { const curve = (d, mid, c, sw = 1.8) => <L plain c={c} sw={sw} p={list(320, i => [i / 319 * E, mid - 26 * d[i] / top])} />, x0 = 70, w = E - x0 - 34;
        return <g><T x={0} y={10} a="start" c={ink.want}>original</T><T x={E} y={10} a="end" c={ink.made}>rebuilt</T><L plain c={ink.axis} sw={1} p={[[0, 42], [E, 42]]} />{curve(part, 42, ink.want)}{curve(made, 42, ink.made)}
          <T x={0} y={82} a="start" c={ink.bad}>left over</T><L plain c={ink.axis} sw={1} p={[[0, 112], [E, 112]]} />{curve(part.map((v, i) => v - made[i]), 112, ink.bad)}<T x={E} y={150} a="end" c={ink.muted}>20 ms</T>
          <T x={0} y={168} a="start" c={ink.text}>signal over error, dB</T>
          {['0 to 1 kHz', '1 to 4', '4 to 8'].map((label, i) => { const v = bands[i]; return <g key={label}><T x={x0 - 4} y={186 + 18 * i} a="end" c={ink.neutral}>{label}</T><R x={x0} y={176 + 18 * i} w={Math.max(0.8, v / 24 * w)} h={13} r={0} sw={0} c="none" fill={ink.made} /><T x={x0 + Math.max(0, v / 24 * w) + 5} y={186 + 18 * i} a="start" c={ink.made}>{one(v)}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Codebooks" value={count} min={1} max={8} step={1} onChange={setCount} format={v => num(v)} />
      <FlowChoice label="Sound" options={[['first', 'see-two'], ['second', 'second clip']]} value={name} onChange={setName} />
      <Pair a={x} b={y} names={['the original', 'the rebuilt sound']} />
    </FlowControls>
    <FlowReadout>200 code frames per second × {count} {count === 1 ? 'codebook' : 'codebooks'} × 6 bits = <strong>{big(1200 * count)} bits per second</strong>, {num(256000 / (1200 * count), 0)} times fewer than 16-bit samples. Over the whole clip the signal is <strong>{one(score)} dB</strong> above the error.</FlowReadout>
    <p className="afun-caption-note">As played: original {a}; rebuilt {b} (0 dB: a constant at full scale). This codec has a fixed transform, rows chosen for the smallest squared error, and no judge. A trained codec makes other errors.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

const changes = { later: { name: 'Samples later', min: 1, max: 16, start: 1 }, quieter: { name: 'dB quieter', min: 1, max: 20, start: 6 }, noise: { name: 'Noise, dB below the clip', min: 5, max: 40, start: 20 } };
const base = (() => { let p; return () => (p ??= powers(clip)); })();
export function ScoreLab() {
  const [change, setChange] = useState('later'), [amounts, setAmounts] = useState({ later: 1, quieter: 6, noise: 20 }), amount = amounts[change] ?? 0, setting = changes[change];
  const { y, table, wave, best, spectral } = useMemo(() => { const y = copy(change, amount), table = powers(y); return { y, table, wave: snr(clip, y), best: siSdr(clip, y), spectral: spectralDifference(base(), table) }; }, [change, amount]);
  const images = useMemo(() => { let top = 0; for (const c of base()) for (const v of c) top = Math.max(top, v); return [base(), table].map(t => picture(scaled(t, 60, top))); }, [table]);
  const part = [clip, y].map(v => v.slice(7600, 7760)), [a, b] = levels(clip, y), score = v => (v > 200 ? 'no error' : `${one(v)} dB`);
  return <FlowLab id="afun-score-lab" label="Which score notices which change?">
    <Canvas label={`Ten milliseconds of the clip and of the changed copy, and both spectrograms. Signal over error ${score(wave)}, SI-SDR ${score(best)}, spectral difference ${num(spectral, 2)} decibels with a floor at minus 40.`} height={222} max={340}>
      {E => <g><T x={0} y={10} a="start" c={ink.want}>clip</T><T x={E} y={10} a="end" c={ink.made}>copy</T><L plain c={ink.axis} sw={1} p={[[0, 46], [E, 46]]} />
        {part.map((d, i) => <L key={i} plain c={i ? ink.made : ink.want} sw={1.8} p={list(160, n => [n / 159 * E, 46 - 60 * d[n]])} />)}<T x={E} y={88} a="end" c={ink.muted}>10 ms</T>
        {['clip', 'copy'].map((name, i) => <g key={name}><T x={0} y={104 + 60 * i} a="start" c={i ? ink.made : ink.want}>{`spectrogram of the ${name}`}</T><Img x={0} y={109 + 60 * i} w={E} h={40} href={images[i]} /></g>)}
        <T x={E / 2} y={219} c={ink.muted}>1.2 s, 0 to 8 kHz</T></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Copy" options={[['later', 'later'], ['flip', 'upside down'], ['quieter', 'quieter'], ['noise', 'with noise'], ['rebuilt', 'Griffin-Lim']]} value={change} onChange={setChange} />
      {setting && <FlowSlider name={setting.name} value={amount} min={setting.min} max={setting.max} step={1} onChange={v => setAmounts({ ...amounts, [change]: v })} format={v => num(v)} />}
      <Pair a={clip} b={y} names={['the clip', 'the copy']} />
    </FlowControls>
    <FlowReadout>Signal over error: <strong>{score(wave)}</strong>. SI-SDR: <strong>{score(best)}</strong>. Spectral difference: <strong>{num(spectral, 2)} dB</strong> (floor −40 dB).</FlowReadout>
    <p className="afun-caption-note">As played: clip {a}; copy {b} (0 dB: a constant at full scale). Noise is one fixed draw.</p>
  </FlowLab>;
}
