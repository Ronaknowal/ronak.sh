import { useEffect, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, Mark, Pick, R, T, ink } from './MgShared.jsx';
import { TuneStrip, stripKey } from './MgFigures.jsx';
import { brokenMoves, equalPlaces, orders, runs, stepOf, tuneSound } from '../../../data/music-gen-model.js';
import { copies, floors, tunes } from '../../../data/music-gen-results.js';

/* Labs of the music generation lesson. The page computes every count from the stored notes (music-gen-model.js). */

/* ------------------------------------------------------------ what one token can see */

const frames = 7, streams = 4;
export function ViewLab() {
  const [order, setOrder] = useState('side'), [row, setRow] = useState(3), [frame, setFrame] = useState(4);
  const now = stepOf(order, row - 1, frame - 1, streams), state = (k, t) => (k === row - 1 && t === frame - 1 ? 'me' : Math.sign(stepOf(order, k, t, streams) - now));
  const all = Array.from({ length: streams * frames }, (_, i) => [Math.floor(i / frames), i % frames]);
  const count = (s, only = () => true) => all.filter(([k, t]) => only(k, t) && state(k, t) === s).length, own = (k, t) => t === frame - 1;
  const blind = all.filter(([k, t]) => state(k, t) === 0).map(([k, t]) => `row ${k + 1} of code frame ${t + 1}`);
  return <FlowLab id="mg-view-lab" label="What had already been written when this token was chosen?">
    <Canvas max={300} height={104} label={`Order ${orders[order]}. The token in row ${row} of code frame ${frame} is written in run ${now}. ${count(-1)} tokens were written before, ${count(0)} in the same run.`}>
      {E => { const x = 38, w = (E - x) / frames, h = 20; return <g>{Array.from({ length: frames }, (_, t) => <T key={t} x={x + t * w + w / 2} y={11}>{t + 1}</T>)}{Array.from({ length: streams }, (_, k) => <T key={k} x={0} y={31 + k * 22} a="start">{`row ${k + 1}`}</T>)}
        {all.map(([k, t]) => { const s = state(k, t), X = x + t * w, y = 17 + k * 22; return <g key={`${k}-${t}`}><R x={X} y={y} w={w - 2} h={h} r={0} sw={s === 'me' || s === 0 ? 2.4 : 1} dash={s === 0 ? '3 2' : undefined} c={s === 'me' ? ink.now : s === 0 ? ink.bad : ink.axis} fill={s === -1 ? '#6b675f' : ink.ground} />
          <T x={X + w / 2 - 1} y={y + 14} b={s === 'me'} c={s === 'me' ? ink.now : s === 0 ? ink.bad : s === -1 ? ink.text : ink.muted}>{stepOf(order, k, t, streams)}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Order" options={Object.entries(orders)} value={order} onChange={setOrder} />
      <FlowSlider name="Row" value={row} min={1} max={streams} step={1} onChange={setRow} format={String} />
      <FlowSlider name="Code frame" value={frame} min={1} max={frames} step={1} onChange={setFrame} format={String} />
    </FlowControls>
    <FlowReadout>Written in run <strong>{now}</strong> of {runs(order, frames, streams)}. It can use {count(-1)} earlier {count(-1) === 1 ? 'token' : 'tokens'}, <strong>{count(-1, own)} of the 3</strong> others in its own code frame. {blind.length ? `Chosen blindly at the same moment: ${blind.join('; ')}.` : 'Nothing else is chosen in this run.'}</FlowReadout>
    <Key items={[{ name: 'the token in question', shape: 'square', c: ink.now, hollow: true }, { name: 'already written', shape: 'square', c: '#6b675f' }, { name: 'written in the same run (dashed)', shape: 'square', c: ink.bad, hollow: true, dash: '3 2' }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ one sound at a time */

let playing = null;
const stopSound = () => { const last = playing; playing = null; last?.close()?.catch?.(() => {}); };
const REFUSED = 'This browser did not play the sound. Everything on this page can be read without it.';
function usePlayer() {
  const [refused, setRefused] = useState(false);
  useEffect(() => stopSound, []);
  const fail = () => { stopSound(); setRefused(true); };
  const play = make => {
    stopSound(); setRefused(false);
    try {
      const audio = new AudioContext(); playing = audio;
      const data = make(audio.sampleRate), buffer = audio.createBuffer(1, data.length, audio.sampleRate), source = audio.createBufferSource();
      buffer.copyToChannel(data, 0);
      source.buffer = buffer; source.connect(audio.destination); source.onended = () => { if (playing === audio) stopSound(); }; source.start();
      audio.resume().catch(() => {});
      setTimeout(() => { if (playing === audio && audio.state !== 'running') fail(); }, 900);
    } catch { fail(); }
  };
  return { play, halt: () => { stopSound(); setRefused(false); }, note: <span className="mg-note" role="status">{refused && REFUSED}</span> };
}

/* ------------------------------------------------------------ did the opening come back */

export function ReturnLab() {
  const [arm, setArm] = useState('near'), [index, setIndex] = useState(1), { play, halt, note } = usePlayer();
  const tune = tunes[arm].tunes[index - 1], broken = brokenMoves(tune), back = equalPlaces(tune, 4), third = equalPlaces(tune, 3), change = set => value => { halt(); set(value); };
  return <FlowLab id="mg-return-lab" label="Which writer brings the opening back, and which only obeys the rules?">
    <Canvas max={420} height={87} label={`Written by ${tunes[arm].name}: ${[0, 1, 2, 3].map(p => `phrase ${p + 1}: ${tune.slice(8 * p, 8 * p + 8).join(' ')}`).join('; ')}.`}>
      {E => <TuneStrip tune={tune} y={0} E={E} plan={arm.startsWith('plan') ? [0, 4] : undefined} />}
    </Canvas>
    <FlowControls>
      <Pick label="Written by" value={arm} options={Object.entries(tunes).map(([k, v]) => [k, v.name])} onChange={change(setArm)} />
      <FlowSlider name="Test opening" value={index} min={1} max={8} step={1} onChange={change(setIndex)} format={String} />
      <button type="button" onClick={() => play(rate => tuneSound(tune, rate))}>Play</button>
      <button type="button" onClick={halt}>Stop</button>{note}
    </FlowControls>
    <FlowReadout>Phrase 4 equals phrase 1 at <strong>{back} of 7</strong> places. {21 - broken} of 21 moves obey both rules. Phrase 3 equals phrase 1 at {third} of 7 places.</FlowReadout>
    <Key items={arm.startsWith('plan') ? [...stripKey, { name: 'note fixed by the plan', shape: 'square', c: ink.plan, hollow: true }] : stripKey} />
  </FlowLab>;
}

/* ------------------------------------------------------------ when is a match a copy */

const groups = [['repeated', 'trained 20 times'], ['once', 'trained once'], ['never', 'never trained']];
export function CopyLab() {
  const [need, setNeed] = useState(8), [search, setSearch] = useState('own'), [moment, setMoment] = useState('last');
  const hits = groups.map(([k]) => copies[moment][k][search].map(v => v >= need)), sum = hits.map(row => row.filter(Boolean).length);
  return <FlowLab id="mg-copy-lab" label="How do the length of the match and the set searched change the count of copies?">
    <Canvas max={340} height={104} label={groups.map(([, name], i) => `${name}: ${sum[i]} of 30 match`).join('. ')}>
      {E => groups.map(([k, name], i) => <g key={k}><T x={0} y={11 + i * 35} a="start">{name}</T><T x={E} y={11 + i * 35} a="end" c={ink.text}>{`${sum[i]} of 30`}</T>{hits[i].map((hit, j) => <Mark key={j} x={4 + j * (E - 8) / 29} y={23 + i * 35} size={2.7} shape={hit ? 'square' : 'circle'} c={hit ? ink.A : ink.axis} hollow={!hit} />)}</g>)}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Equal places, of 8" value={need} min={5} max={8} step={1} onChange={setNeed} format={String} />
      <FlowChoice label="Compare with" options={[['own', 'its own'], ['any', 'any trained']]} value={search} onChange={setSearch} />
      <FlowChoice label="Checkpoint" options={[['best', 'best'], ['last', 'last']]} value={moment} onChange={setMoment} />
    </FlowControls>
    <FlowReadout>Matches: <strong>{sum[0]}</strong> of 30 trained 20 times, <strong>{sum[1]}</strong> of 30 trained once, <strong>{sum[2]}</strong> of 30 never trained. A random phrase that obeys the rules would match in <strong>{floors[search][need]}%</strong> of cases.</FlowReadout>
    <Key items={[{ name: 'counts as a match', shape: 'square', c: ink.A }, { name: 'no match', shape: 'circle', c: ink.axis, hollow: true }]} />
  </FlowLab>;
}
