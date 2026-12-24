import { useEffect, useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { TablePicture, cut } from './SpFigures.jsx';
import { Canvas, Key, L, T, ink, num } from './SpShared.jsx';
import { FS, clip, levelDb, list, noisy, overlap, peak, picture, scaled, secondPitch, subtract, twelve } from '../../../data/source-separation-model.js';

/* Labs of the source separation lesson. Everything is computed in the page; nothing plays by itself. */

const one = v => (Math.abs(v) < 0.05 ? '0.0' : v.toFixed(1).replace('-', '−'));
const whole = v => num(100 * v, 0);

/* ------------------------------------------------------------ playing: one sound at a time on the whole page */

const LOUDEST = 0.15;
/** A sound as it is sent out: times `g`, with 20 ms at both ends faded. */
const faded = (x, g) => { const ramp = 0.02 * FS, last = x.length - 1; return Float32Array.from(x, (v, n) => g * v * Math.min(1, n / ramp, (last - n) / ramp)); };
let playing = null;
const stop = () => { const last = playing; playing = null; last?.close?.()?.catch?.(() => {}); };
/** Buttons for sounds that belong together: one shared factor, so their levels can be compared. `note` explains a sound that did not start. */
function Sounds({ items }) {
  const [refused, setRefused] = useState(false);
  useEffect(() => stop, []);
  const g = LOUDEST / Math.max(...items.map(([, x]) => peak(x))), fail = () => { stop(); setRefused(true); };
  const play = x => {
    stop(); setRefused(false);
    try {
      const audio = new AudioContext(); playing = audio;
      const buffer = audio.createBuffer(1, x.length, FS), source = audio.createBufferSource();
      buffer.copyToChannel(faded(x, g), 0);
      source.buffer = buffer; source.connect(audio.destination); source.onended = () => { if (playing === audio) stop(); }; source.start();
      audio.resume().catch(() => {});
      setTimeout(() => { if (playing === audio && audio.state !== 'running') fail(); }, 1500);
    } catch { fail(); }
  };
  return <>{items.map(([name, x]) => <button key={name} type="button" aria-label={`Play ${name}`} onClick={() => play(x)}>{`▶ ${name}`}</button>)}
    <button type="button" onClick={() => { stop(); setRefused(false); }}>Stop</button>
    <span className="sepa-note" role="status">{refused && 'This browser did not play the sound. The drawing and the numbers show the same.'}</span></>;
}
/** Measured peak and level of each sound as played. */
const Levels = ({ items }) => { const g = LOUDEST / Math.max(...items.map(([, x]) => peak(x))); return <p className="sepa-caption-note sepa-levels">Peak and level as played. {items.map(([name, x]) => { const y = faded(x, g); return `${name}: ${num(peak(y), 2)}, ${one(levelDb(y))} dB`; }).join('; ')}.</p>; };

/* ------------------------------------------------------------ section 4 */

export function OverlapLab() {
  const [steps, setSteps] = useState(7), [N, setN] = useState(512), r = useMemo(() => overlap(steps, N), [steps, N]);
  const [P, Q] = r.columns, last = Math.round(1600 * N / FS), top = Math.max(...P, ...Q), level = v => Math.max(-40, 10 * Math.log10(v / top + 1e-9)), pitch = secondPitch(steps), items = [['mixture', r.x], ['sound 1', r.one], ['result', r.y]];
  return <FlowLab id="sepa-overlap-lab" label="When do two sounds share cells?">
    <Canvas label={`One frame of two sounds with pitches ${num(200, 0)} and ${num(pitch, 0)} hertz, window ${1000 * N / FS} milliseconds. ${num(r.shared, 1)} percent of the power is shared. The mask made from the true parts reaches ${one(r.score)} decibels.`} height={150} max={340}>
      {E => { const x = k => 24 + k / last * (E - 24), y = v => 16 - level(v) / 40 * 100, line = col => list(last + 1, k => [x(k), y(col[k])]), low = list(last + 1, k => Math.min(P[k], Q[k]));
        return <g>{[0, -20, -40].map(v => <g key={v}><L plain c={ink.faint} sw={1} p={[[24, 16 - v / 40 * 100], [E, 16 - v / 40 * 100]]} /><T x={20} y={19.6 - v / 40 * 100} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain close c="none" fill={ink.bad} o={0.55} p={[[x(0), 116], ...line(low), [x(last), 116]]} /><L plain c={ink.one} sw={2} p={line(P)} /><L plain c={ink.two} sw={2} p={line(Q)} />
          {[400, 800, 1200].map(f => <T key={f} x={24 + f / 1600 * (E - 24)} y={131} c={ink.muted}>{num(f)}</T>)}<T x={E} y={146} a="end" c={ink.muted}>Hz</T><T x={0} y={146} a="start" c={ink.muted}>power, dB</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'sound 1, 200 Hz', line: true, c: ink.one }, { name: `sound 2, ${num(pitch, 0)} Hz`, line: true, c: ink.two }, { name: 'power of the weaker sound', shape: 'square', c: ink.bad }]} />
    <FlowControls>
      <FlowSlider name="Sound 2, semitones above" value={steps} min={0} max={12} step={1} onChange={setSteps} format={v => num(v)} />
      <FlowChoice label="Window, ms" options={[128, 256, 512, 1024, 2048].map(n => [n, num(1000 * n / FS)])} value={N} onChange={setN} />
    </FlowControls>
    <FlowReadout><strong>{num(r.shared, 1)}%</strong> of the power is shared. SI-SDR of sound 1: mixture <strong>{one(r.before)} dB</strong>, after the ratio mask from the true parts <strong>{one(r.score)} dB</strong>.{steps === 0 ? ' Every line of one sound lies on a line of the other. No window takes them apart.' : steps === 12 ? ' Every line of sound 2 lies on every second line of sound 1.' : ''}</FlowReadout>
    <Levels items={items} />
    <FlowControls><Sounds items={items} /></FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function SubtractLab() {
  const [kind, setKind] = useState('white'), [alpha, setAlpha] = useState(2), [floor, setFloor] = useState(0), r = useMemo(() => subtract(kind, alpha, floor), [kind, alpha, floor]);
  const images = useMemo(() => { const { P, S } = noisy(kind); let top = 0; for (const c of S) for (const v of c) top = Math.max(top, v); return [S, P, r.R].map(t => picture(scaled(cut(t), 60, top))); }, [kind, r]), items = [['mixture', r.x], ['result', r.y], ['clean voice', clip]];
  return <FlowLab id="sepa-subtract-lab" label="What goes with the noise?">
    <Canvas label={`Tables of the clean voice, the mixture and the result. Alpha ${alpha}, ${floor ? 'with' : 'without'} a floor. ${r.left} of ${r.cells} cells are left in the quiet end, ${whole(r.kept)} percent of the voice power above 3,000 hertz is kept, and SDR is ${one(r.score)} decibels against ${one(r.before)} for the mixture.`} height={226} max={340}>
      {E => <g>{[['clean voice', ink.one], ['mixture', ink.mix], ['result', ink.out]].map(([name, c], i) => <TablePicture key={name} x={0} y={14 + 70 * i} w={E} h={50} href={images[i]} name={name} c={c} />)}
        <T x={0} y={218} a="start" c={ink.muted}>0 to 1.2 s across</T><T x={E} y={218} a="end" c={ink.muted}>0 to 8 kHz up</T></g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Noise" options={[['white', 'white'], ['low', 'low-heavy']]} value={kind} onChange={setKind} />
      <FlowSlider name="α" value={alpha} min={0} max={8} step={1} onChange={setAlpha} format={v => num(v)} />
      <FlowChoice label="Floor" options={[[0, 'none'], [0.05, '5%']]} value={floor} onChange={setFloor} />
    </FlowControls>
    <FlowReadout>SDR <strong>{one(r.score)} dB</strong>, mixture {one(r.before)} dB. In the quiet end <strong>{r.left.toLocaleString('en-US')}</strong> of {r.cells.toLocaleString('en-US')} cells stay above {floor ? 'the floor' : '0'}. Of the voice’s power above 3,000 Hz <strong>{whole(r.kept)}%</strong> is kept.</FlowReadout>
    <Levels items={items} />
    <FlowControls><Sounds items={items} /></FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const states = [['whole', 'whole voice'], ['missing', 'quiet part lost'], ['silent', 'nobody speaks']];
const score = v => (v === null ? 'no meaning' : v === Infinity ? 'no error' : `${one(v)} dB`);
export function ScoreLab() {
  const [share, setShare] = useState(0.5), [level, setLevel] = useState(1), [state, setState] = useState('whole'), r = twelve(share, level, state), silent = state === 'silent';
  return <FlowLab id="sepa-score-lab" label="What does the score see?">
    <Canvas label={`Twelve samples of the target, the mixture and the output. SDR ${score(r.sdr)}, SI-SDR ${score(r.si)}, SDR of the last four samples ${score(r.quiet)}.`} height={198} max={320}>
      {E => { const w = E / 12, row = (data, y, c, name, up = 26) => <g key={name}><T x={0} y={y - up} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[0, y], [E, y]]} />{data.map((v, i) => <L key={i} plain c={c} sw={5} p={[[(i + 0.5) * w, y + (Math.abs(v) < 0.02 ? 0.8 : 0)], [(i + 0.5) * w, y - v * 5.4]]} />)}</g>;
        return <g>{row(r.s, 36, ink.one, 'target')}{row(r.x, 94, ink.mix, 'mixture')}{row(r.y, 164, ink.out, 'output', 37)}<L plain c={ink.muted} dash="3 3" sw={1.2} p={[[8 * w, 14], [8 * w, 196]]} /><T x={E} y={12} a="end" c={ink.muted}>quiet part</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Case" options={states} value={state} onChange={setState} />
      <FlowSlider name="Other sound left" value={share} min={0} max={1} step={0.1} onChange={setShare} format={v => `${whole(v)}%`} />
      <FlowSlider name="Output level" value={level} min={0.25} max={1.5} step={0.25} onChange={setLevel} format={v => `× ${num(v)}`} />
    </FlowControls>
    <FlowReadout>{silent ? <>SDR and SI-SDR have <strong>no meaning</strong> without a target. {r.leftover ? <>Report the level of the output instead: <strong>{one(10 * Math.log10(r.leftover))} dB</strong>, the untouched mixture {one(10 * Math.log10(1))} dB.</> : 'The output is silent, as it should be.'}</>
      : <>SDR <strong>{score(r.sdr)}</strong>, SI-SDR <strong>{score(r.si)}</strong>. The untouched mixture has {score(r.before)} in both scores. SDR of the quiet part alone: <strong>{score(r.quiet)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}
