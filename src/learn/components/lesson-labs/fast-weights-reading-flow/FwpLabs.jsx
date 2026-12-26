import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink, num } from './FwpShared.jsx';
import { DeskGrid, SPEAKERS, plot, range, wayStyle } from './FwpFigures.jsx';
import { INES, WISH_INES, WISH_RAJ, addingErrors, dot, empty, freeErrors, mean, missingAdding, missingCorrecting, read, voiceAt, write } from '../../../data/fast-weights-model.js';
import results from '../../../data/fast-weights-results.js';

/* Labs of the lesson Fast-Weight Programmers. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Counts up to `last` once the box comes into view, unless the reader asked for less motion. */
function usePlay(last, start, pace) {
  const box = useRef(null), seen = useRef(false), [at, setAt] = useState(start), [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; setPlaying(true); } }, { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return undefined;
    if (at >= last) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setAt(v => v + 1), pace);
    return () => clearTimeout(timer);
  }, [playing, at]);
  const move = v => { seen.current = true; setPlaying(false); setAt(v); };
  const press = () => { seen.current = true; if (at >= last) setAt(start); setPlaying(!playing); };
  return { box, at, move, button: <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={press}>{playing ? 'Pause' : at >= last ? 'Play again' : 'Play'}</button></div> };
}

export function DeskLab() {
  const [angle, setAngle] = useState(53), raj = voiceAt(angle), overlap = dot(INES, raj);
  const desk = write(write(empty(), INES, WISH_INES), raj, WISH_RAJ), ines = read(desk, INES), other = read(desk, raj);
  const off = (got, wish) => got.reduce((s, v, i) => s + (v - wish[i]) ** 2, 0);
  return <FlowLab id="fwp-desk-lab" label="What happens when Raj walks towards Ines’s microphone?">
    <Canvas label={`Raj sings ${fixed(raj[0], 2)} into microphone 1 and ${fixed(raj[1], 2)} into microphone 2. Ines gets ${ines.map(v => fixed(v, 2)).join(', ')} and wanted 2, 0, 1. Raj gets ${other.map(v => fixed(v, 2)).join(', ')} and wanted 0, 3, 1.`} height={196} fit max={330}>
      {E => { const s = 42, x0 = 48, y0 = 62, col = [E - 122, E - 42]; return <g>
        <L plain c={ink.axis} p={[[x0, 6], [x0, y0]]} /><L plain c={ink.axis} p={[[x0 - s, y0], [x0 + s + 4, y0]]} /><L c={ink.neutral} sw={2.2} p={[[x0, y0], [x0 + s, y0]]} head={6} /><L c={ink.read} sw={2.2} p={[[x0, y0], [x0 + s * raj[0], y0 - s * raj[1]]]} head={6} />
        <L plain c={ink.warn} sw={4} p={[[x0, y0 + 4], [x0 + s * overlap, y0 + 4]]} /><T x={x0} y={y0 + 18} c={ink.warn}>{`shared ${fixed(overlap, 2)}`}</T>
        <DeskGrid x={E - 92} y={34} w={42} desk={desk} voice={null} title="the desk" />
        {['Ines', 'Raj'].map((n, i) => <T key={n} x={col[i]} y={114} c={ink.text} b>{n}</T>)}<T x={2} y={130} a="start">wish / gets</T>
        {SPEAKERS.map((name, k) => <g key={name}><T x={2} y={149 + 19 * k} a="start">{name}</T>{[[WISH_INES, ines], [WISH_RAJ, other]].map(([wish, got], i) => <T key={i} x={col[i]} y={149 + 19 * k} c={Math.abs(got[k] - wish[k]) > 0.05 ? ink.warn : ink.neutral}>{`${wish[k]} / ${fixed(got[k], 2)}`}</T>)}</g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'Ines', line: true, c: ink.neutral }, { name: 'Raj', line: true, c: ink.read }, { name: 'what they share', line: true, c: ink.warn }]} />
    <FlowControls><FlowSlider name="Angle between the voices" value={angle} min={0} max={180} step={1} onChange={setAngle} format={v => `${v}°`} /></FlowControls>
    <FlowReadout>The voices share <strong>{fixed(overlap, 2)}</strong>. {Math.abs(overlap) < 0.005 ? 'Both singers get exactly what they asked for.' : <>Ines’s middle loudspeaker should be silent and plays <strong>{fixed(ines[1], 2)}</strong>: {fixed(overlap, 2)} times Raj’s 3. Squared errors: Ines {fixed(off(ines, WISH_INES), 2)}, Raj {fixed(off(other, WISH_RAJ), 2)}.</>}{overlap < -0.005 ? ' A minus sign means that the sound comes out turned over.' : ''}{angle === 0 ? ' With the same voice for both, no desk can tell them apart.' : ''}</FlowReadout>
  </FlowLab>;
}

const MICS = 16, MOST = 48;
export function FillLab() {
  const [way, setWay] = useState('correcting'), [strength, setStrength] = useState(1), [best, setBest] = useState(false);
  const { box, at, move, button } = usePlay(32, 1, 160);
  const run = way === 'adding' ? addingErrors(at, MICS, best) : freeErrors(at, MICS, strength, best ? null : 1);
  const rival = mean(addingErrors(at, MICS, true).errors), errors = [...run.errors].reverse(), top = 3;
  return <FlowLab id="fwp-fill-lab" label="Who is still remembered when more singers come?">
    <div ref={box}><Canvas label={`${at} singers. Expected squared error of the first singer ${fixed(errors[0], 2)}, of the last ${fixed(errors[at - 1], 2)}, on average ${fixed(mean(errors), 2)}.`} height={136} fit max={350}>
      {E => { const b = plot({ x0: 26, x1: E - 4, y0: 22, y1: 116, xs: [0, MOST], ys: [0, top] }), w = b.x(1) - b.x(0); return <g>
        <T x={2} y={10} a="start">squared error</T>{[0, 1, 2, 3].map(v => <T key={v} x={22} y={b.y(v) + 3.5} a="end">{v}</T>)}<L plain c={ink.axis} p={[[26, 22], [26, 116], [E - 4, 116]]} />
        {errors.map((e, i) => <R key={i} x={b.x(i) + 0.5} y={b.y(Math.min(top, e))} w={w - 1} h={116 - b.y(Math.min(top, e))} c="none" r={0} fill={way === 'adding' ? ink.write : ink.warn} />)}
        <L plain c={ink.text} dash="2 3" sw={1.6} p={[[26, b.y(1)], [E - 4, b.y(1)]]} />
        <T x={26} y={130} a="start">singers, from first to last</T></g>; }}
    </Canvas></div>
    <Key items={[{ name: 'expected error of a singer', shape: 'square', c: way === 'adding' ? ink.write : ink.warn }, { name: 'silence', line: true, dash: '2 3', c: ink.text }]} />
    <FlowControls>
      <FlowSlider name="Singers (16 microphones)" value={at} min={1} max={MOST} step={1} onChange={move} />
      <FlowChoice label="Write by" options={[['adding', 'adding'], ['correcting', 'correcting']]} value={way} onChange={setWay} />
      {way === 'correcting' && <FlowSlider name="Write strength β" value={strength} min={0.05} max={1} step={0.05} onChange={setStrength} format={v => fixed(v, 2)} />}
      <FlowChoice label="Volume" options={[[false, '1'], [true, 'best']]} value={best} onChange={setBest} />{button}
    </FlowControls>
    <FlowReadout aria-live="off">{at} {at === 1 ? 'singer' : 'singers'}, volume {fixed(run.volume, 2)}. Error of the last singer <strong>{fixed(errors[at - 1], 2)}</strong>, of the first <strong>{fixed(errors[0], 2)}</strong>, on average <strong>{fixed(mean(errors), 2)}</strong>. Adding with its best volume: {fixed(rival, 2)} for everyone.</FlowReadout>
  </FlowLab>;
}

const LAST = 40;
export function RuleLab() {
  const [noise, setNoise] = useState(0), [strength, setStrength] = useState(1), [change, setChange] = useState(false);
  const { box, at, move, button } = usePlay(LAST, 0, 130);
  const curves = results.lab[`${noise}-${change ? 'new' : 'same'}`], turn = change ? 16 : Infinity;
  const value = { adding: k => missingAdding(k, 8, noise, turn), correcting: k => missingCorrecting(k, 8, strength, noise, turn), notebook: k => (k ? curves.notebook[k - 1] : 1), fit: k => (k ? curves.fit[k - 1] : 1) };
  const style = { ...wayStyle, adding: { ...wayStyle.adding, dash: '10 7' }, fit: { c: ink.neutral, dash: '5 4' } }, names = { adding: 'adding, best volume', correcting: 'correcting', notebook: 'notebook, by likeness', fit: 'notebook, best fit to all pairs' };
  return <FlowLab id="fwp-rule-lab" label="How much does the desk know about a singer it never heard?">
    <div ref={box}><Canvas label={`After ${at} pairs, missing: ${Object.keys(names).map(k => `${names[k]} ${fixed(value[k](at), 2)}`).join(', ')}.`} height={168} fit max={350}>
      {E => { const b = plot({ x0: 26, x1: E - 6, y0: 22, y1: 132, xs: [0, LAST], ys: [0, 2.5] }); return <g>
        <T x={2} y={10} a="start">missing</T>{[0, 1, 2].map(v => <T key={v} x={22} y={b.y(v) + 3.5} a="end">{v}</T>)}<L plain c={ink.axis} p={[[26, 22], [26, 132], [E - 6, 132]]} /><L plain c={ink.text} dash="2 3" p={[[26, b.y(1)], [E - 6, b.y(1)]]} />
        {change && <g><L plain c={ink.muted} p={[[b.x(16), 16], [b.x(16), 132]]} /><T x={b.x(16)} y={12}>new rule</T></g>}
        {['notebook', 'adding', 'fit', 'correcting'].map(k => <L key={k} plain sw={k === 'notebook' ? 3.2 : 2.4} {...style[k]} p={range(0, at, at || 1).map(n => [b.x(n), b.y(Math.min(2.5, value[k](Math.round(n))))])} />)}
        {[0, 8, 16, 24, 32, 40].map(v => <T key={v} x={b.x(v)} y={146} a={v === 40 ? 'end' : 'middle'}>{v}</T>)}<T x={(E + 20) / 2} y={162}>pairs heard</T></g>; }}
    </Canvas></div>
    <Key items={Object.keys(names).map(k => ({ name: `${names[k]}: ${fixed(value[k](at), 2)}`, line: true, ...style[k] })).concat({ name: 'silence: 1', line: true, dash: '2 3', c: ink.text })} />
    <FlowControls>
      <FlowSlider name="Pairs heard" value={at} min={0} max={LAST} step={1} onChange={move} />
      <FlowSlider name="Write strength β (correcting)" value={strength} min={0.05} max={1} step={0.05} onChange={setStrength} format={v => fixed(v, 2)} />
      <FlowChoice label="Noise on the wishes" options={[[0, 'none'], [0.5, '0.5'], [1, '1']]} value={noise} onChange={setNoise} />
      <FlowChoice label="After 16 pairs" options={[[false, 'same rule'], [true, 'new rule']]} value={change} onChange={setChange} />{button}
    </FlowControls>
    <FlowReadout aria-live="off">After {at} {at === 1 ? 'pair' : 'pairs'}, correcting misses <strong>{fixed(value.correcting(at), 2)}</strong> of the wish of a new singer, adding <strong>{fixed(value.adding(at), 2)}</strong>, the best fit <strong>{fixed(value.fit(at), 2)}</strong>. Silence misses 1.</FlowReadout>
  </FlowLab>;
}
