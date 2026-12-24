import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Axis } from './SaFigures.jsx';
import { Canvas, Head, Key, L, Mark, T, Table, arc, at, ink, num, side } from './SaShared.jsx';
import { SOUND, earTone, encode, falseDirections, filteredNoise, levelDifference, lobe, lobeWidth, measure, oneEar, pathDelay, rad, reflection, response, turnHead, withReflection, wrap } from '../../../data/spatial-audio-model.js';

/* Labs and sounds of the spatial audio lesson. Everything is computed in the page; nothing plays by itself. */

const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const big = v => v.toLocaleString('en-US');
const micro = s => `${Math.round(Math.abs(s) * 1e6)} µs`;
const minus = v => String(v).replace('-', '−');

/* ------------------------------------------------------------ playing */

/* One sound at a time on the whole page. */
let playing = null;
const stop = () => { const last = playing; playing = null; last?.close()?.catch?.(() => {}); };
/** Plays channels made by `make(rate)` at the device's own rate, so that the browser converts nothing. `note` explains a sound that did not start. */
function usePlayer() {
  const [refused, setRefused] = useState(false);
  useEffect(() => stop, []);
  const fail = () => { stop(); setRefused(true); };
  const play = make => {
    stop(); setRefused(false);
    try {
      const audio = new AudioContext(); playing = audio;
      const channels = make(audio.sampleRate), buffer = audio.createBuffer(channels.length, channels[0].length, audio.sampleRate), source = audio.createBufferSource();
      channels.forEach((c, i) => buffer.copyToChannel(Float32Array.from(c), i));
      source.buffer = buffer; source.connect(audio.destination); source.onended = () => { if (playing === audio) stop(); }; source.start();
      audio.resume().catch(() => {});
      setTimeout(() => { if (playing === audio && audio.state !== 'running') fail(); }, 1500);
    } catch { fail(); }
  };
  return { play, halt: () => { stop(); setRefused(false); }, note: <span className="spau-note" role="status">{refused && 'This browser did not play the sound. Every result on this page can be read without it.'}</span> };
}
/** The left ear's signal, a pause, then the right ear's signal, each in both channels. */
const oneAfterOther = ([left, right], rate) => { const gap = new Float32Array(Math.round(0.35 * rate)), row = Float32Array.from([...left, ...gap, ...right]); return [row, row]; };

function PlayButtons({ make }) {
  const { play, halt, note } = usePlayer();
  return <><button type="button" onClick={() => play(make)}>Play, headphones needed</button>
    <button type="button" onClick={() => play(rate => oneAfterOther(make(rate), rate))}>Left signal, then right, in both channels</button>
    <button type="button" onClick={halt}>Stop</button>{note}</>;
}

/** Both ears' signals over a few milliseconds from the middle of the sound. */
function EarWaves({ channels, rate, start, ms, y = 0, E, top = 0.15 }) {
  const first = Math.round(start * rate), count = Math.round(ms * rate / 1000);
  return <g>{[['left', channels[0], ink.left], ['right', channels[1], ink.right]].map(([name, data, c], i) => { const mid = y + 36 + i * 58;
    return <g key={name}><T x={0} y={mid - 24} a="start" c={c}>{`${name} ear`}</T><L plain c={ink.axis} sw={1} p={[[0, mid], [E, mid]]} />
      <L plain c={c} sw={1.7} p={list(count + 1, n => [n / count * E, mid - 20 * (data[first + n] ?? 0) / top])} /></g>; })}
    <Axis x={0} y={y + 118} w={E} from={0} to={ms} ticks={ms === 6 ? [2, 4] : [1, 2]} name="milliseconds" /></g>;
}

export function StereoCheck() {
  const { play, halt, note } = usePlayer();
  return <div className="spau-check"><FlowControls>
    <button type="button" onClick={() => play(rate => oneEar(rate, 0))}>Left only</button>
    <button type="button" onClick={() => play(rate => oneEar(rate, 1))}>Right only</button>
    <button type="button" onClick={halt}>Stop</button>{note}
  </FlowControls></div>;
}

/* ------------------------------------------------------------ section 3: two ears */

export function EarsLab() {
  const [slide, setSlide] = useState(-40), [pitch, setPitch] = useState(1000), azimuth = -slide;
  const delay = pathDelay(azimuth), level = levelDifference(pitch, azimuth), half = 1 / (2 * pitch), clear = Math.abs(delay) < half, ms = pitch < 1000 ? 6 : 3;
  const make = rate => earTone(rate, pitch, delay, level), drawn = useMemo(() => earTone(48000, pitch, pathDelay(azimuth), levelDifference(pitch, azimuth)), [pitch, azimuth]);
  const near = azimuth > 0 ? 'left' : 'right';
  return <FlowLab id="spau-ears-lab" label="Which cue can be used at this pitch?">
    <Canvas label={`Source ${side(azimuth)}, ${pitch} hertz. The delay between the ears is ${micro(delay)}, the level difference ${num(Math.abs(level), 1)} decibels.`} height={264} max={330}>
      {E => { const x = E / 2, y = 78, s = at(x, y, 60, azimuth);
        return <g><L plain c={ink.axis} dash="3 3" sw={1.1} p={arc(x, y, 60, -90, 90)} />
          <L plain c={ink.left} sw={1.5} p={[s, at(x, y, 15, 90)]} /><L plain c={ink.right} sw={1.5} p={[s, at(x, y, 15, -90)]} />
          <Head x={x} y={y} r={15} /><Mark x={s[0]} y={s[1]} c={ink.source} />
          <EarWaves channels={drawn} rate={48000} start={0.3} ms={ms} y={116} E={E} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Source" value={slide} min={-90} max={90} step={5} onChange={setSlide} format={v => side(-v)} />
      <FlowChoice label="Pitch, Hz" options={[250, 500, 1000, 1500, 2000, 3000, 4000].map(f => [f, big(f)])} value={pitch} onChange={setPitch} />
      <PlayButtons make={make} />
    </FlowControls>
    <FlowReadout>{azimuth === 0 ? <>Straight ahead: both ears get the same signal, <strong>0 µs</strong> and <strong>0 dB</strong> apart, at every pitch.</>
      : <>The {near} ear is reached <strong>{micro(delay)}</strong> earlier, {Math.abs(level) < 0.05 ? <>and the levels are almost equal</> : <>and the sound there is <strong>{num(Math.abs(level), 1)} dB</strong> stronger</>}. Half a cycle lasts {micro(half)}. {clear ? 'The delay is shorter, so the nearest matching peak is the true one.' : 'The delay is longer, so the nearest matching peak is a false one.'}</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: noise through the round head */

export function FilteredNoise() {
  const [azimuth, setAzimuth] = useState(45);
  const drawn = useMemo(() => filteredNoise(48000, azimuth), [azimuth]), got = useMemo(() => measure(drawn, 48000), [drawn]);
  return <FlowLab id="spau-noise" label="A burst of noise filtered for each ear">
    <Canvas label={`Two and a half milliseconds of filtered noise at each ear, for a source ${side(azimuth)}. The far ear's signal is later, weaker and smoother.`} height={148} max={330}>{E => <EarWaves channels={drawn} rate={48000} start={0.09} ms={2.5} E={E} top={0.12} />}</Canvas>
    <FlowControls>
      <FlowChoice label="Source" options={[[45, '45° left'], [0, 'ahead'], [-45, '45° right']]} value={azimuth} onChange={setAzimuth} />
      <PlayButtons make={rate => filteredNoise(rate, azimuth)} />
    </FlowControls>
    <FlowReadout>{azimuth === 0 ? <>Both filters are the same, so both signals are: <strong>0 µs</strong> and <strong>0 dB</strong> apart.</> : <>The two signals match best when the {azimuth > 0 ? 'right' : 'left'} one is moved by <strong>{micro(got.delay)}</strong>. The {azimuth > 0 ? 'left' : 'right'} one is <strong>{num(Math.abs(got.level), 1)} dB</strong> stronger over all pitches together. Measured at 48,000 samples per second.</>}</FlowReadout>
  </FlowLab>;
}

/** Position for a browser's panner: x right, y up, and the listener faces minus z. */
const browserPosition = azimuth => [-Math.sin(rad(azimuth)), 0, -Math.cos(rad(azimuth))];
const pitches = [500, 1000, 2000, 4000, 8000];
async function measureBrowser(azimuth) {
  const rate = 48000, audio = new OfflineAudioContext(2, 4096, rate), buffer = audio.createBuffer(1, 1, rate), source = audio.createBufferSource(), panner = audio.createPanner();
  buffer.getChannelData(0)[0] = 1; source.buffer = buffer; panner.panningModel = 'HRTF';
  if (panner.panningModel !== 'HRTF') throw new Error('no head filters');
  [panner.positionX.value, panner.positionY.value, panner.positionZ.value] = browserPosition(azimuth);
  source.connect(panner).connect(audio.destination); source.start();
  const out = await audio.startRendering(), ears = [0, 1].map(c => out.getChannelData(c)), power = x => x.reduce((s, v) => s + v * v, 0);
  if (!(power(ears[0]) > 0 && power(ears[1]) > 0)) throw new Error('silent result');
  return { gap: 10 * Math.log10(power(ears[0]) / power(ears[1])), left: pitches.map(f => { let re = 0, im = 0; ears[0].forEach((v, n) => { const t = 2 * Math.PI * f * n / rate; re += v * Math.cos(t); im -= v * Math.sin(t); }); return 20 * Math.log10(Math.hypot(re, im)); }) };
}
export function BrowserFilters() {
  const [state, setState] = useState({ step: 'idle' });
  const run = async () => { setState({ step: 'busy' }); try { setState({ step: 'done', rows: [await measureBrowser(30), await measureBrowser(150)] }); } catch { setState({ step: 'failed' }); } };
  return <FlowLab id="spau-browser" label="What do your browser's own head filters do with front and back?">
    <FlowControls><button type="button" onClick={run} disabled={state.step === 'busy'}>Measure my browser’s filters</button></FlowControls>
    {state.step === 'busy' && <FlowReadout>Measuring.</FlowReadout>}
    {state.step === 'failed' && <FlowReadout>This browser did not return usable head filters, so there is nothing to show here. Nothing later depends on it.</FlowReadout>}
    {state.step === 'done' && <><Table caption="Measured in your browser just now, from one click at 48,000 samples per second. Another browser may differ. All values in dB." headings={['Source', 'Left minus right', ...pitches.map(f => `Left ear, ${big(f)} Hz`)]} rows={state.rows.map((r, i) => [i ? '150°, behind' : '30°, in front', num(r.gap, 1), ...r.left.map(v => num(v, 1))])} />
      <FlowReadout>At the left ear, front and back differ by up to <strong>{num(Math.max(...state.rows[0].left.map((v, i) => Math.abs(v - state.rows[1].left[i]))), 1)} dB</strong> at these pitches. For the round head they do not differ at all.</FlowReadout></>}
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: one reflection */

export function RoomLab() {
  const [distance, setDistance] = useState(3), [height, setHeight] = useState(1.2), [keep, setKeep] = useState(0.8), r = reflection(distance, height, keep), { play, halt, note } = usePlayer();
  return <FlowLab id="spau-room-lab" label="When does the first reflection arrive, and how strong is it?">
    <Canvas label={`Source and listener ${num(distance, 1)} metres apart and ${num(height, 1)} metres above a floor. Direct path ${num(distance, 1)} metres, reflected path ${num(r.path, 2)} metres. Below, both arrivals on a time axis.`} height={214} max={330}>
      {E => { const k = Math.min((E - 60) / 8, 26), x = (E - distance * k) / 2, floor = 74, s = [x, floor - height * k], l = [x + distance * k, floor - height * k], b = [x + distance * k / 2, floor], x0 = 8, w = E - 16, px = t => x0 + t / 30 * w, base = 176;
        return <g><L plain c={ink.line} sw={2} p={[[0, floor], [E, floor]]} /><T x={0} y={floor + 14} a="start" c={ink.muted}>floor</T>
          <L plain c={ink.good} sw={2} p={[s, l]} /><L plain c={ink.bad} sw={2} p={[s, b, l]} /><Mark x={s[0]} y={s[1]} c={ink.source} /><Mark x={l[0]} y={l[1]} c={ink.good} shape="square" />
          <T x={0} y={106} a="start" c={ink.text}>pressure at the listener</T>
          <L plain c={ink.good} sw={3.4} p={[[px(1000 * r.direct), base], [px(1000 * r.direct), base - 56]]} />{r.gain > 0 && <L plain c={ink.bad} sw={3.4} p={[[px(1000 * r.bounced), base], [px(1000 * r.bounced), base - 56 * r.gain]]} />}
          <Axis x={x0} y={base} w={w} from={0} to={30} ticks={[0, 10, 20, 30]} name="ms after the sound was made" digits={0} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Distance, m" value={distance} min={0.5} max={8} step={0.5} onChange={setDistance} format={v => num(v, 1)} />
      <FlowSlider name="Height of both, m" value={height} min={0.4} max={2} step={0.2} onChange={setHeight} format={v => num(v, 1)} />
      <FlowSlider name="Pressure returned by the floor" value={keep} min={0} max={1} step={0.1} onChange={setKeep} format={v => num(v, 1)} />
      <button type="button" onClick={() => play(rate => withReflection(rate, r.late, 0))}>Play the direct sound</button>
      <button type="button" onClick={() => play(rate => withReflection(rate, r.late, r.gain))}>Play with the reflection</button>
      <button type="button" onClick={halt}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>{r.gain > 0 ? <>The reflection travels {num(r.path, 2)} m. It comes <strong>{num(1000 * r.late, 2)} ms</strong> after the direct sound and is {-r.level < 0.05 ? 'almost as strong' : <><strong>{num(-r.level, 1)} dB</strong> weaker</>}.</> : <>This floor returns nothing: only the direct sound arrives, after {num(1000 * r.direct, 2)} ms.</>}</FlowReadout>
    <Key items={[{ name: 'direct', line: true, c: ink.good }, { name: 'reflected', line: true, c: ink.bad }, { name: 'source', shape: 'circle', c: ink.source }, { name: 'listener', shape: 'square', c: ink.good }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: turn the field */

const two = v => minus((Math.abs(v) < 0.005 ? 0 : v).toFixed(2));
export function FieldLab() {
  const [slide, setSlide] = useState(-60), [turnSlide, setTurn] = useState(0), [order, setOrder] = useState(1), azimuth = -slide, turn = -turnSlide;
  const before = encode(azimuth), after = turnHead(before, turn), now = wrap(azimuth - turn), width = useMemo(() => lobeWidth(order), [order]);
  return <FlowLab id="spau-field-lab" label="What changes and what stays when the head turns?">
    <Canvas label={`The room seen from above. The source is ${side(azimuth)} in the room, the head is turned ${side(turn)}. The rebuilt field, of order ${order}, is strongest towards the source.`} height={212} max={280}>
      {E => { const x = E / 2, y = 106, s = at(x, y, 92, azimuth), curve = sign => list(361, i => { const v = lobe(i, order); return at(x, y, sign * v > 0 ? 78 * Math.abs(v) : 0, azimuth + i); });
        return <g><L plain c={ink.axis} dash="3 3" sw={1.1} p={arc(x, y, 92, 0, 360)} />
          <L plain close c={ink.good} fill={ink.good} o={0.15} sw={2} p={curve(1)} /><L plain close c={ink.bad} fill={ink.bad} o={0.2} sw={1.8} p={curve(-1)} />
          <L plain c={ink.muted} dash="2 3" sw={1.2} p={[at(x, y, 20, turn), at(x, y, 84, turn)]} />
          <Head x={x} y={y} r={14} turn={turn} /><Mark x={s[0]} y={s[1]} c={ink.source} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Source in the room" value={slide} min={-170} max={180} step={10} onChange={setSlide} format={v => (v === 180 ? 'behind' : side(-v))} />
      <FlowSlider name="Head turned" value={turnSlide} min={-90} max={90} step={10} onChange={setTurn} format={v => (v ? side(-v) : 'not turned')} />
      <FlowChoice label="Order (deeper)" options={[[1, '1'], [2, '2'], [3, '3']]} value={order} onChange={setOrder} />
    </FlowControls>
    <FlowReadout>Stored: W {two(before[0])}, Y {two(before[1])}, Z {two(before[2])}, X {two(before[3])}. After the turn: W {two(after[0])}, Y <strong>{two(after[1])}</strong>, Z {two(after[2])}, X <strong>{two(after[3])}</strong>. Seen from the head, the source is <strong>{Math.abs(now) === 180 ? 'straight behind' : side(now)}</strong>. The lobe is {num(width, 0)}° wide.</FlowReadout>
    <Key items={[{ name: 'source', shape: 'circle', c: ink.source }, { name: 'plus', line: true, c: ink.good }, { name: 'minus, upside down', line: true, c: ink.bad }, { name: 'where the nose points', line: true, dash: '2 3', c: ink.muted }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: where else does it listen? */

export function LineLab() {
  const [spacing, setSpacing] = useState(0.05), [pitch, setPitch] = useState(2000), [slide, setSlide] = useState(-30), steer = -slide;
  const wrong = falseDirections(steer, spacing, pitch), half = SOUND / pitch / 2;
  const width = useMemo(() => { let a = steer, b = steer; const over = v => response(v, steer, spacing, pitch, 4) > Math.SQRT1_2; while (a < 90 && over(a)) a += 0.05; while (b > -90 && over(b)) b -= 0.05; return a >= 90 || b <= -90 ? null : a - b; }, [spacing, pitch, steer]);
  /* The highest point outside the wanted beam, which ends where the curve turns up again. */
  const next = useMemo(() => { const at = v => response(v, steer, spacing, pitch, 4), end = d => { let a = steer; while (Math.abs(a + d) <= 90 && at(a + d) <= at(a)) a += d; return a; }, a = end(0.25), b = end(-0.25); let best = { v: 0, a: 0 };
    for (let k = -90; k <= 90; k += 0.25) if ((k > a || k < b) && at(k) > best.v) best = { v: at(k), a: k }; return best; }, [spacing, pitch, steer]);
  return <FlowLab id="spau-line-lab" label="Where else does this line of microphones listen?">
    <Canvas label={`Response of four microphones ${num(100 * spacing)} centimetres apart to a tone of ${pitch} hertz from every direction in front, when listening ${side(steer)}. ${wrong.length ? `Full strength also at ${wrong.map(v => side(v)).join(' and ')}.` : 'No other direction in front reaches full strength.'}`} height={160} max={340}>
      {E => { const x0 = 24, w = E - x0 - 10, px = a => x0 + (90 - a) / 180 * w, py = v => 112 - 86 * v;
        return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={v ? ink.faint : ink.axis} sw={1} p={[[x0, py(v)], [x0 + w, py(v)]]} /><T x={x0 - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v, 1)}</T></g>)}
          <L plain c={ink.good} sw={2} p={list(721, i => { const a = 90 - i / 4; return [px(a), py(response(a, steer, spacing, pitch, 4))]; })} />
          <Mark x={px(steer)} y={py(1) - 9} c={ink.source} size={4.6} />{wrong.map(a => <Mark key={a} x={px(a)} y={py(1) - 9} c={ink.bad} size={4.4} shape="cross" />)}
          <Axis x={x0} y={112} w={w} from={90} to={-90} ticks={[60, 0, -60]} digits={0} /><T x={x0} y={154} a="start" c={ink.muted}>left</T><T x={x0 + w} y={154} a="end" c={ink.muted}>right</T><T x={x0 + w / 2} y={141} c={ink.muted}>degrees</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Spacing" options={[[0.05, '5 cm'], [0.1, '10 cm'], [0.2, '20 cm']]} value={spacing} onChange={setSpacing} />
      <FlowSlider name="Pitch, Hz" value={pitch} min={1000} max={8000} step={1000} onChange={setPitch} format={big} />
      <FlowSlider name="Listen" value={slide} min={-60} max={60} step={5} onChange={setSlide} format={v => side(-v)} />
    </FlowControls>
    <FlowReadout>Half a wavelength is {num(100 * half, 1)} cm. {wrong.length ? <>The line also listens at full strength <strong>{wrong.slice(0, 3).map(v => side(v)).join(', ')}</strong>{wrong.length > 3 && ` and in ${wrong.length - 3} more ${wrong.length === 4 ? 'direction' : 'directions'}`}.</> : <>No other direction in front reaches full strength.{next.v >= 0.5 && <> The strongest one is {side(Math.round(next.a))}, at {(Math.floor(next.v * 100) / 100).toFixed(2)}.</>}</>} {width === null ? 'The wanted beam runs to the edge of the drawing.' : <>The wanted beam is <strong>{num(width, 0)}°</strong> wide.</>}</FlowReadout>
    <Key items={[{ name: 'wanted direction', shape: 'circle', c: ink.source }, { name: 'false direction', shape: 'cross', c: ink.bad }]} />
  </FlowLab>;
}
