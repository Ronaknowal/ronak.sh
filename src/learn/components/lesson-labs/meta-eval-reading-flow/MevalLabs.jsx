import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, num } from './MevalShared.jsx';
import { Weather, five, looks, path, percent, plot } from './MevalFigures.jsx';
import { alarm, averageCurve, boxes, habitCurve, ownCurve } from '../../../data/meta-eval-model.js';
import results from '../../../data/meta-eval-results.js';

/* Labs of the lesson Meta-Learning Evaluation, Task Shift & Adaptation Baselines. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Plays `steps` states once when the lab comes into view, unless the reader asked for less motion or has already acted. */
function usePlay(steps, pause, show) {
  const box = useRef(null), seen = useRef(false), [frame, setFrame] = useState(null);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; setFrame(0); } }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (frame === null) return undefined;
    show(frame);
    const timer = setTimeout(() => setFrame(frame + 1 < steps ? frame + 1 : null), pause);
    return () => clearTimeout(timer);
  }, [frame]); // eslint-disable-line react-hooks/exhaustive-deps
  return { box, playing: frame !== null, stop: () => { seen.current = true; setFrame(null); }, toggle: () => { seen.current = true; setFrame(frame === null ? 0 : null); } };
}
const PlayButton = ({ play }) => <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={play.toggle}>{play.playing ? 'Pause' : 'Play again'}</button></div>;

const compared = ['learned habit', 'pull to the average', 'own notes alone', 'average kiosk'];
const kindNames = { busier: 'busier', cold: 'new on cold days', hot: 'new on hot days' };
export function MoveLab() {
  const [kind, setKind] = useState('cold'), [size, setSize] = useState(3), [n, setN] = useState(5);
  const play = usePlay(4, 1300, setSize), act = f => v => { play.stop(); f(v); };
  const cell = size ? `${kind} ${size}` : 'parks 0', miss = name => results.miss.parks[n][name][cell], best = [...compared].sort((a, b) => miss(a) - miss(b))[0];
  const { f, days, notes } = five(kind, size, n), [, freedom] = results.settings[`parks|${n}|learned habit`], [width, dial] = results.settings[`parks|${n}|own notes alone`];
  const habit = habitCurve(days, notes, freedom), own = ownCurve(days, notes, width, dial);
  return <FlowLab id="meval-move-lab" label="Who forecasts best when the kiosk moves away from the past?">
    <Key items={[{ name: 'really used', c: ink.truth, line: true }, { name: 'learned habit', c: ink.habit, line: true, dash: '6 3' }, { name: 'own notes alone', c: ink.own, line: true, dash: '2 3' }]} />
    <div ref={play.box}><Canvas label={`One kiosk, ${size ? `${kindNames[kind]}, size ${size}` : 'an ordinary park kiosk'}, and two forecasts after ${n} noted days. Below, the mean typical miss over 8,000 such kiosks: ${compared.map(m => `${m} ${fixed(miss(m), 2)}`).join(', ')}.`} height={226} fit max={340}>
      {E => { const x0 = 26, x1 = E - 6, y0 = 10, y1 = 112, b = plot({ x0, x1, y0, y1, xs: [0, 1], ys: [0, 26] }), w = plot({ x0: 78, x1: E - 34, y0: 0, y1: 1, xs: [0, 3.7], ys: [0, 1] }); return <g>
        <Weather b={b} x0={x0} x1={x1} y0={y0} y1={y1} />
        <L plain c={ink.truth} sw={2.2} p={path(b, f)} /><L plain c={ink.habit} sw={2.4} dash="6 3" p={path(b, habit)} /><L plain c={ink.own} sw={2.4} dash="2 3" p={path(b, own)} />
        {days.map((x, i) => <Mark key={i} x={b.x(x)} y={b.y(notes[i])} size={2.6} c={ink.truth} />)}
        <T x={2} y={145} a="start">typical miss, 8,000 kiosks</T>
        {[['habit', compared[0]], ['pull', compared[1]], ['own notes', compared[2]], ['average', compared[3]]].map(([short, m], i) => <g key={m}><T x={2} y={163 + 18 * i} a="start">{short}</T><R x={78} y={154 + 18 * i} w={w.x(miss(m)) - 78} h={11} r={0} c="none" fill={looks[m].c} /><T x={w.x(miss(m)) + 4} y={163 + 18 * i} a="start" b={m === best}>{fixed(miss(m), 2)}</T></g>)}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Size of the change, boxes" value={size} min={0} max={3} step={1} onChange={act(setSize)} />
      <FlowChoice label="Kind" options={[['busier', 'busier'], ['cold', 'cold days'], ['hot', 'hot days']]} value={kind} onChange={act(setKind)} />
      <FlowChoice label="Noted days" options={[[5, '5'], [10, '10']]} value={n} onChange={act(setN)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>Best: <strong>{best}</strong>, {fixed(miss(best), 2)} boxes.</FlowReadout>
  </FlowLab>;
}

const choosers = { parks: 'parks', drill: 'drill', 'warm drill': 'warm drill' };
const dialNames = { 'learned habit': 'learned habit', 'pull to the average': 'pull to the average' };
const lowest = row => row.indexOf(Math.min(...row));
/** Habit: 0 to 70. Pull: .02 to 150. Beyond that every curve only climbs. */
export const dialRange = { 'learned habit': [0, 29], 'pull to the average': [0, 29] };
export function DialLab() {
  const [method, setMethod] = useState('learned habit'), [chooser, setChooser] = useState('drill');
  const row = (m, kind) => results.dial.miss[`${m}|${kind}`], [at, setAt] = useState(lowest(row('learned habit', 'drill')));
  const play = usePlay(3, 1700, i => { const c = Object.keys(choosers)[i === 2 ? 1 : i === 1 ? 2 : 0]; setChooser(c); setAt(lowest(row(method, c))); });
  const jump = (m, c) => { play.stop(); setMethod(m); setChooser(c); setAt(lowest(row(m, c))); };
  const dials = results.dial.dials[method], [lo, hi] = dialRange[method], c = looks[method].c, best = lowest(row(method, chooser)), parks = row(method, 'parks')[at], hill = row(method, 'cold 3')[at];
  return <FlowLab id="meval-dial-lab" label="Which setting do the choosing kiosks pick, and what does it cost elsewhere?">
    <Key items={[{ name: 'in parks', c, line: true }, { name: 'at the hill, size 3', c, line: true, dash: '7 4' }, { name: `kiosks that choose: ${choosers[chooser]}`, c: ink.truth, line: true, dash: '2 3' }, { name: 'their lowest point', c: ink.truth, shape: 'circle', hollow: true }]} />
    <div ref={play.box}><Canvas label={`Typical miss after five noted days against the dial of ${method}. At ${num(dials[at], 4)} it is ${fixed(parks, 2)} in parks and ${fixed(hill, 2)} at the hill. The ${choosers[chooser]} curve is lowest at ${num(dials[best], 4)}.`} height={184} fit max={340}>
      {E => { const x0 = 20, x1 = E - 6, y0 = 20, y1 = 142, b = plot({ x0, x1, y0, y1, xs: [lo - 0.6, hi + 0.6], ys: [0, 4] }), line = kind => row(method, kind).slice(lo, hi + 1).map((v, i) => [b.x(lo + i), b.y(Math.min(v, 4))]); return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />{[0, 1, 2, 3, 4].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.5} a="end">{v}</T>)}
        <T x={2} y={10} a="start">typical miss, boxes</T><L plain c={ink.line} sw={2} p={[[b.x(at), y0], [b.x(at), y1]]} />
        {chooser !== 'parks' && <L plain c={ink.truth} sw={1.8} dash="2 3" p={line(chooser)} />}<L plain c={c} sw={2.4} p={line('parks')} /><L plain c={c} sw={2.4} dash="7 4" p={line('cold 3')} />
        <Mark x={b.x(best)} y={b.y(row(method, chooser)[best])} hollow c={ink.truth} size={4.4} /><Mark x={b.x(at)} y={b.y(parks)} shape="square" c={c} size={3} /><Mark x={b.x(at)} y={b.y(Math.min(hill, 4))} shape="square" c={c} size={3} />
        <T x={x0} y={y1 + 15} a="start">trust the past</T><T x={x1} y={y1 + 15} a="end">trust the notes</T><T x={x0} y={y1 + 32} a="start">{`dial ${num(dials[at], 4)}`}</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Kiosks that choose" options={Object.entries(choosers)} value={chooser} onChange={v => jump(method, v)} />
      <FlowSlider name="Dial" value={at} min={lo} max={hi} step={1} onChange={v => { play.stop(); setAt(v); }} format={v => num(dials[v], 4)} />
      <FlowChoice label="Method" options={Object.entries(dialNames)} value={method} onChange={v => jump(v, chooser)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>In parks <strong>{fixed(parks, 2)}</strong>, at the hill <strong>{fixed(hill, 2)}</strong> boxes. {at === best ? `This is the lowest point of the ${choosers[chooser]} curve.` : `The ${choosers[chooser]} curve is lowest at ${num(dials[best], 4)}.`}</FlowReadout>
  </FlowLab>;
}

const TOP = 48, STEP = 4;
export function AlarmLab() {
  const [first, setFirst] = useState(4), [second, setSecond] = useState(20), [size, setSize] = useState(3);
  const path1 = [28, 24, 20, 16, 12, 10, 8, 6, 4], play = usePlay(path1.length, 650, i => setFirst(path1[i])), act = f => v => { play.stop(); f(v); };
  const days = [first, second, 16, 22, 25, 28], now = useMemo(() => alarm(days.map(d => d / 30), size), [first, second, size]); // eslint-disable-line react-hooks/exhaustive-deps
  const inBin = (rows, i) => rows.filter(v => Math.min(Math.floor(v / STEP), TOP / STEP) === i).length, over = now.hill.filter(v => v > now.limit), bins = Array.from({ length: TOP / STEP + 1 }, (_, i) => inBin(now.hill, i)), loud = bins.map((_, i) => inBin(over, i)), f = boxes(results.kiosk, 'cold', size);
  return <FlowLab id="meval-alarm-lab" label="Which noted days wake the alarm?">
    <Key items={[{ name: 'average kiosk', c: ink.average, line: true, dash: '6 4' }, { name: size ? 'one hill kiosk' : 'one park kiosk', c: ink.truth, line: true }, { name: 'noted day', c: ink.own, shape: 'circle' }, { name: 'limit; coloured: alarm', c: ink.wrong, line: true }]} />
    <div ref={play.box}><Canvas label={`Six noted days at ${days.join(', ')} degrees. Below, the surprise of 400 ${size ? 'hill' : 'park'} kiosks with the limit ${fixed(now.limit, 1)}. ${percent(now.share)} lie above it.`} height={218} fit max={340}>
      {E => { const x0 = 26, x1 = E - 6, y0 = 8, y1 = 84, b = plot({ x0, x1, y0, y1, xs: [-0.05, 1], ys: [0, 24] }), h = plot({ x0: 8, x1: E - 8, y0: 122, y1: 186, xs: [0, TOP + STEP], ys: [0, Math.max(120, ...bins)] }); return <g>
        <Weather b={b} x0={x0} x1={x1} y0={y0} y1={y1} />
        <L plain c={ink.average} sw={2} dash="6 4" p={path(b, averageCurve)} /><L plain c={ink.truth} sw={2.2} p={path(b, f)} />
        {days.map((d, i) => <Mark key={i} x={b.x(d / 30)} y={b.y(f(d / 30))} size={i < 2 ? 4 : 2.8} c={ink.own} />)}
        <T x={2} y={114} a="start">{`400 ${size ? 'hill' : 'park'} kiosks by surprise`}</T><L plain c={ink.axis} p={[[8, 186], [E - 8, 186]]} />
        {bins.map((v, i) => <g key={i}><R x={h.x(i * STEP) + 0.6} y={h.y(v)} w={h.x(STEP) - h.x(0) - 1.2} h={186 - h.y(v)} r={0} c="none" fill={ink.line} /><R x={h.x(i * STEP) + 0.6} y={h.y(loud[i])} w={h.x(STEP) - h.x(0) - 1.2} h={186 - h.y(loud[i])} r={0} c="none" fill={ink.wrong} /></g>)}
        <L plain c={ink.wrong} sw={2.4} p={[[h.x(now.limit), 120], [h.x(now.limit), 186]]} />
        {[0, 12, 24, 36].map(v => <T key={v} x={h.x(v)} y={199}>{v}</T>)}<T x={E - 2} y={199} a="end">{`${TOP}+`}</T><T x={E - 2} y={214} a="end">surprise</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Day 1" value={first} min={0} max={30} step={1} onChange={act(setFirst)} format={v => `${v}°`} />
      <FlowSlider name="Day 2" value={second} min={0} max={30} step={1} onChange={act(setSecond)} format={v => `${v}°`} />
      <FlowSlider name="Size of the change, boxes" value={size} min={0} max={3} step={0.5} onChange={act(setSize)} />
      <PlayButton play={play} />
    </FlowControls>
    <FlowReadout aria-live={play.playing ? 'off' : 'polite'}>The alarm sounds for <strong>{percent(now.share)}</strong> of 400 {size ? 'hill kiosks' : 'park kiosks'}.</FlowReadout>
  </FlowLab>;
}
