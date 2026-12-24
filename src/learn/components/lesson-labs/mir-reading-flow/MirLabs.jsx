import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, Pick, R, T, ink, num } from './MirShared.jsx';
import { Arcs, Hits, Ring } from './MirFigures.jsx';
import { bestPath, chordName, closeness, curves, fold, list, names, stepCost } from '../../../data/mir-model.js';

/* Labs of the music information retrieval lesson. Both compute in the page (mir-model.js). */

/* One sound at a time on the whole page: starting a lab sound pauses the song, starting the song stops a lab sound. */
let playing = null;
const songs = new Set();
const stopSound = () => { const last = playing; playing = null; last?.close()?.catch?.(() => {}); };
const REFUSED = 'This browser did not play the sound. Everything on this page can be read without it.';
/** Plays samples made by `make(rate)` at the device's own rate. `note` appears if the sound did not start. */
function usePlayer() {
  const [refused, setRefused] = useState(false);
  useEffect(() => stopSound, []);
  const fail = () => { stopSound(); setRefused(true); };
  const play = make => {
    stopSound(); songs.forEach(song => song.pause()); setRefused(false);
    try {
      const audio = new AudioContext(); playing = audio;
      const data = make(audio.sampleRate), buffer = audio.createBuffer(1, data.length, audio.sampleRate), source = audio.createBufferSource();
      buffer.copyToChannel(data, 0);
      source.buffer = buffer; source.connect(audio.destination); source.onended = () => { if (playing === audio) stopSound(); }; source.start();
      audio.resume().catch(() => {});
      setTimeout(() => { if (playing === audio && audio.state !== 'running') fail(); }, 900);
    } catch { fail(); }
  };
  return { play, halt: () => { stopSound(); setRefused(false); }, note: <span className="mir-note" role="status">{refused && REFUSED}</span> };
}

/** The song as a file, with the same plain line if it cannot be played. */
export function Song({ src, title, children }) {
  const [refused, setRefused] = useState(false), player = useRef(null);
  useEffect(() => { const song = player.current; songs.add(song); return () => { song.pause(); songs.delete(song); }; }, []);
  return <ul className="mir-sounds"><li><span><strong>{title}</strong> {children}</span>
    <audio ref={player} onPlay={stopSound} controls preload="none" src={src} aria-label={title} onError={() => setRefused(true)} onPlaying={() => setRefused(false)} /><span className="mir-note" role="status">{refused && REFUSED}</span></li></ul>;
}

/* ------------------------------------------------------------ the beat path */

const FRAME = 0.14, weights = [0, 1, 2, 3, 6, 20, 100];
/** A short tone per hit, louder for a stronger hit, and a higher one per beat. Frame 0 starts after 0.1 s. */
export function ticks(curve, beats, rate) {
  const data = new Float32Array(Math.ceil((curve.length * FRAME + 0.3) * rate));
  const tone = (at, f, level) => { const start = Math.round(at * rate), n = Math.round(0.07 * rate); for (let i = 0; i < n; i++) data[start + i] += level * Math.sin(2 * Math.PI * f * i / rate) * Math.min(1, i / (0.004 * rate), (n - i) / (0.03 * rate)); };
  curve.forEach((v, m) => { if (v) tone(0.1 + m * FRAME, 330, 0.02 * v); });
  beats.forEach(m => tone(0.1 + m * FRAME, 990, 0.05));
  return data;
}
const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => { const q = window.matchMedia('(prefers-reduced-motion: reduce)'), set = () => setReduced(q.matches); set(); q.addEventListener('change', set); return () => q.removeEventListener('change', set); }, []);
  return reduced;
};

export function BeatLab() {
  const [which, setWhich] = useState('traced'), [index, setIndex] = useState(4), [period, setPeriod] = useState(4);
  const [at, setAt] = useState(null), timer = useRef(null), reduced = useReducedMotion(), { play, halt, note } = usePlayer();
  const curve = curves[which][1], w = weights[index], { beats } = useMemo(() => bestPath(curve, period, w), [curve, period, w]);
  const onsets = beats.reduce((s, m) => s + curve[m], 0), cost = beats.slice(1).reduce((s, m, i) => s + stepCost(m - beats[i], period, w), 0);
  const steps = beats.slice(1).map((m, i) => m - beats[i]), silent = beats.filter(m => !curve[m]).length, missed = curve.filter((v, m) => v && !beats.includes(m)).length;
  const rest = () => { clearInterval(timer.current); setAt(null); };
  useEffect(() => () => clearInterval(timer.current), []);
  const change = set => value => { rest(); halt(); set(value); };
  const run = () => {
    clearInterval(timer.current);
    if (reduced) { setAt(now => beats[(beats.indexOf(now) + 1) % beats.length]); return; }
    const start = performance.now(); setAt(0);
    timer.current = setInterval(() => { const m = Math.floor((performance.now() - start - 100) / 1000 / FRAME); if (m >= curve.length) rest(); else setAt(Math.max(0, m)); }, 30);
  };
  return <FlowLab id="mir-beat-lab" label="When does the path skip a loud moment, or mark a silent one?">
    <Canvas label={`Onset curve ${curve.join(', ')}. With beats expected every ${period} frames and a steadiness weight of ${w}, the best path marks frames ${beats.join(', ')}.`} height={104} max={340}>
      {E => { const step = E / curve.length; return <g>{at !== null && <R x={at * step} y={2} w={step} h={98} r={0} sw={beats.includes(at) ? 2 : 1} c={beats.includes(at) ? ink.good : ink.axis} fill={beats.includes(at) ? ink.good : ink.muted} o={0.3} />}
        <Arcs x={0} y={34} w={E} count={curve.length} beats={beats} period={period} c={ink.good} /><Hits x={0} y={84} w={E} h={38} values={curve} most={5} marked={beats} numbers={curve.length > 13 ? 'some' : true} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Steadiness weight w" value={index} min={0} max={6} step={1} onChange={change(setIndex)} format={i => num(weights[i])} />
      <FlowSlider name="Expected step, frames" value={period} min={3} max={6} step={1} onChange={change(setPeriod)} format={v => num(v)} />
      <Pick label="Curve" value={which} options={Object.entries(curves).map(([k, [name]]) => [k, name])} onChange={change(setWhich)} />
      <button type="button" onClick={() => { halt(); run(); }}>{reduced ? 'Show the next beat' : 'Run the marker'}</button>
      <button type="button" onClick={() => { play(rate => ticks(curve, beats, rate)); if (!reduced) run(); }}>Play as ticks</button>
      <button type="button" onClick={() => { halt(); rest(); }}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>Beats at frames <strong>{beats.join(', ')}</strong>. Steps: {steps.join(', ')}. Onsets add {num(onsets)}, uneven steps cost {num(cost, 2)}, total <strong>{num(onsets - cost, 2)}</strong>. {silent ? `${silent} of the beats ${silent === 1 ? 'falls' : 'fall'} on silence. ` : ''}{missed ? `${missed} ${missed === 1 ? 'hit is' : 'hits are'} not a beat.` : 'Every hit is a beat.'}</FlowReadout>
    <Key items={[{ name: 'beat, and a step of the expected length', line: true, c: ink.good }, { name: 'a longer or shorter step', line: true, dash: '4 3', c: ink.good }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ chords */

const strengths = { none: { fall: 1, count: 1 }, weak: { fall: 2, count: 8 }, strong: { fall: 1, count: 8 } };
/** The chosen notes with their overtones for 1.2 seconds, peak at most 0.15. */
export function tones(pitches, options, cents, rate) {
  const n = Math.round(1.2 * rate), data = new Float32Array(n);
  for (const p of pitches) for (let h = 1; h <= options.count; h++) { const f = h * 440 * 2 ** ((p - 69 + cents / 100) / 12); if (f < 0.45 * rate) for (let i = 0; i < n; i++) data[i] += Math.sin(2 * Math.PI * f * i / rate) / h ** options.fall; }
  const peak = data.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  for (let i = 0; i < n; i++) data[i] *= 0.15 / peak * Math.min(1, i / (0.02 * rate), (n - 1 - i) / (0.05 * rate));
  return data;
}
export function ChordLab() {
  const [chosen, setChosen] = useState([0, 4, 7]), [strength, setStrength] = useState('strong'), [cents, setCents] = useState(0), [up, setUp] = useState(false);
  const { play, halt, note } = usePlayer(), full = chosen.length === 3;
  const pitches = [...chosen].sort((a, b) => a - b).map((c, i) => 48 + c + (up && i === 0 ? 12 : 0));
  const v = fold(pitches, { ...strengths[strength], cents }), most = Math.max(...v, 1e-9), near = closeness(v);
  const order = list(24, c => c).sort((a, b) => (Math.abs(near[b] - near[a]) > 1e-9 ? near[b] - near[a] : a - b)), first = order.filter(c => near[order[0]] - near[c] < 1e-9);
  const shown = order.slice(0, 4), toggle = c => { halt(); setChosen(s => (s.includes(c) ? s.filter(q => q !== c) : [...s, c])); };
  return <FlowLab id="mir-chord-lab" label="What does the name of a chord rest on?">
    <Canvas label={`Notes ${pitches.map(p => `${names[p % 12]} ${p}`).join(', ') || 'none'}. Twelve folded values: ${v.map((s, c) => `${names[c]} ${num(s, 2)}`).join(', ')}.`} height={186} max={330}>
      {E => { const r = 54, cx = 76; return <g><Ring cx={cx} cy={94} r={r} value={c => v[c] / most} colour={c => (chosen.includes(c) ? ink.window : ink.muted)} />
        <T x={166} y={40} a="start" c={ink.text}>closest</T>
        {chosen.length ? shown.map((c, i) => <g key={c}><T x={166} y={62 + i * 25} a="start" c={i < first.length ? ink.good : ink.neutral} b={i < first.length}>{chordName(c)}</T><T x={E > 246 ? 200 : 196} y={62 + i * 25} a="start" c={ink.neutral}>{near[c].toFixed(2)}</T><R x={166} y={66 + i * 25} w={(E - 168) * near[c]} h={4} r={0} sw={0} c="none" fill={i < first.length ? ink.good : ink.axis} /></g>) : <T x={166} y={62} a="start" c={ink.neutral}>no chord</T>}</g>; }}
    </Canvas>
    <FlowControls>
      <div className="flow-choice mir-keys" role="group" aria-label="Notes, up to three"><span className="flow-choice-label">Notes, up to three</span>
        {names.map((n, c) => <button key={n} type="button" aria-pressed={chosen.includes(c)} disabled={full && !chosen.includes(c)} onClick={() => toggle(c)}>{n} {48 + c}</button>)}</div>
      <FlowChoice label="Overtones" options={[['none', 'none'], ['weak', 'weak'], ['strong', 'strong']]} value={strength} onChange={s => { halt(); setStrength(s); }} />
      <FlowSlider name="Too high by, cents" value={cents} min={0} max={50} step={5} onChange={s => { halt(); setCents(s); }} format={s => num(s)} />
      <button type="button" aria-pressed={up} onClick={() => { halt(); setUp(!up); }}>Lowest note up an octave</button>
      <button type="button" disabled={!chosen.length} onClick={() => play(rate => tones(pitches, strengths[strength], cents, rate))}>Play</button>
      <button type="button" onClick={halt}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>{!chosen.length ? <>Nothing sounds, so every closeness is 0 and there is <strong>no chord</strong> to name.</> : <>Pitches {pitches.join(', ')}. {first.length > 1 ? <>A tie between <strong>{first.map(chordName).join(' and ')}</strong></> : <>Closest: <strong>{chordName(order[0])}</strong></>}, {near[order[0]].toFixed(2)}{first.length === 1 && <>, ahead of {chordName(order[1])} by {num(near[order[0]] - near[order[1]], 2)}</>}. {up ? 'With the lowest note an octave higher, all twelve values are the same as before.' : ''}</>}</FlowReadout>
    <Key items={[{ name: 'class of a chosen note', shape: 'circle', c: ink.window }, { name: 'class that only gets overtones or spill', shape: 'circle', c: ink.muted }]} />
  </FlowLab>;
}
