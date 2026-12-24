import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, ink, num } from './MmShared.jsx';
import { EvidenceBars, signed } from './MmFigures.jsx';
import { BAD, GOOD, RECORDINGS, chance, evidence, fourStates, slide } from '../../../data/multimodal-alignment-model.js';

const MOST = 12, lags = Array.from({ length: 2 * MOST + 1 }, (_, i) => i - MOST);
const late = lag => (lag === 0 ? 'no shift' : `${num(Math.abs(lag) / 10, 1)} s ${lag > 0 ? 'late' : 'early'}`);

/** Slide the sound along the camera; the sums of all lags are drawn below. */
export function SlideLab() {
  const [kind, setKind] = useState('noises'), [lag, setLag] = useState(0);
  const { camera, sound } = RECORDINGS[kind], sums = lags.map(k => slide(camera, sound, k)), here = slide(camera, sound, lag);
  const top = Math.max(...sums), best = lags.filter((_, i) => sums[i] === top);
  return <FlowLab id="mma-slide-lab" label="How late is the sound?">
    <Canvas label={`Camera and sound events over four seconds, with the sound read ${late(lag)}. ${here} events meet. Below, the number that meets for every shift from 1.2 seconds early to 1.2 seconds late.`} height={198} max={330}>
      {E => { const x0 = 46, w = E - x0 - 4, px = n => x0 + (n + 0.5) / 40 * w, bx = k => x0 + (k + MOST + 0.5) / lags.length * w, by = v => 164 - v * 11;
        return <g>
          {camera.map((x, n) => x === 1 && sound[n + lag] === 1 && <L key={n} plain c={ink.good} sw={7} p={[[px(n), 14], [px(n), 64]]} />)}
          <T x={0} y={27} a="start" c={ink.picture}>camera</T><T x={0} y={59} a="start" c={ink.sound}>sound</T>
          <L plain c={ink.axis} sw={1} p={[[x0, 36], [x0 + w, 36]]} /><L plain c={ink.axis} sw={1} p={[[x0, 68], [x0 + w, 68]]} />
          {camera.map((x, n) => x === 1 && <L key={n} plain c={ink.picture} sw={2.6} p={[[px(n), 18], [px(n), 36]]} />)}
          {sound.map((x, n) => x === 1 && n - lag >= 0 && n - lag < 40 && <L key={n} plain c={ink.sound} sw={2.6} p={[[px(n - lag), 50], [px(n - lag), 68]]} />)}
          <T x={0} y={92} a="start" c={ink.neutral}>events that meet, for every shift</T>
          <L plain c={ink.axis} sw={1} p={[[x0, 164], [x0 + w, 164]]} />
          {lags.map((k, i) => <L key={k} plain c={k === lag ? ink.good : ink.line} sw={k === lag ? 6 : 4} p={[[bx(k), 164], [bx(k), by(sums[i]) - (sums[i] ? 0 : 1)]]} />)}
          <Mark x={bx(lag)} y={by(here) - 9} c={ink.good} shape="circle" size={3} />
          {[-10, 0, 10].map(k => <T key={k} x={bx(k)} y={178} c={ink.muted}>{num(k / 10, 1)}</T>)}
          <T x={x0 + w / 2} y={193} c={ink.muted}>seconds the sound is late</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Take the sound to be" value={lag} min={-MOST} max={MOST} step={1} onChange={setLag} format={late} />
      <FlowChoice label="Kitchen" options={[['noises', 'single noises'], ['beat', 'a steady drip']]} value={kind} onChange={setKind} />
    </FlowControls>
    <FlowReadout>With this shift <strong>{here}</strong> {here === 1 ? 'event meets' : 'events meet'}. {sums[lag + MOST] === top ? <>No other shift in the range does better.</> : <>Another shift does better.</>}{lag === best[0] && (lag === 4 ? ' It is also the true one.' : ' Yet it is not the true one: the sound is really 0.4 s late.')}</FlowReadout>
  </FlowLab>;
}

/* One decimal near the 90% limit, so that the printed chance and the decision never seem to disagree. */
const percent = p => (p < 0.01 ? 'under 1%' : p > 0.99 ? 'over 99%' : `${num(100 * p, Math.abs(Math.abs(p - 0.5) - 0.4) < 0.01 ? 1 : 0)}%`);

/** Two readings, two conditions: the evidence and what the system does. */
export function TrustLab() {
  const [picture, setPicture] = useState(0.8), [sound, setSound] = useState(0.1), [dark, setDark] = useState(false), [fan, setFan] = useState(false);
  const pn = dark ? BAD : GOOD, sn = fan ? BAD : GOOD, p = evidence(picture, pn), s = evidence(sound, sn), c = chance(p + s);
  const states = fourStates(picture, sound, pn, sn), fault = states['01'] + states['10'];
  const clash = p * s < -1e-9, sure = Math.max(c, 1 - c) >= 0.9;
  return <FlowLab id="mma-trust-lab" label="Which input is trusted, and when does the system ask?">
    <Canvas label={`Evidence for running water. Picture ${signed(p, 2)}, sound ${signed(s, 2)}, sum ${signed(p + s, 2)}. Chance of running water ${percent(c)}.`} height={92} max={330}>
      {E => <g><T x={56} y={12} a="start" c={ink.muted}>against</T><T x={E} y={12} a="end" c={ink.muted}>for water</T><EvidenceBars E={E} y={22} picture={picture} sound={sound} pictureNoise={pn} soundNoise={sn} /></g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Picture reading" value={picture} min={0} max={1} step={0.1} onChange={setPicture} format={v => num(v, 1)} />
      <FlowSlider name="Sound reading" value={sound} min={0} max={1} step={0.1} onChange={setSound} format={v => num(v, 1)} />
      <FlowChoice label="Light" options={[[false, 'on'], [true, 'off']]} value={dark} onChange={setDark} />
      <FlowChoice label="Fan" options={[[false, 'off'], [true, 'on']]} value={fan} onChange={setFan} />
    </FlowControls>
    <FlowReadout>Taking handle and water to agree, the chance of running water is <strong>{percent(c)}</strong>. {sure ? <>That is at least 90% sure, so the system answers <strong>{c > 0.5 ? 'yes' : 'no'}</strong>.</> : <>That is less than 90% sure, so the system <strong>asks a person</strong>.</>} {clash ? 'The two readings point in different directions. ' : ''}Chance of a fault, if 2% of clips have one: <strong>{percent(fault)}</strong>.</FlowReadout>
  </FlowLab>;
}
