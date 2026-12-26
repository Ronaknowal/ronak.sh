import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './HynShared.jsx';
import { BILLS, PATCHES, PATCH_NAMES, bestAnswers, bill, count, signalSizes, usualLaw } from '../../../data/hypernets-model.js';

/* Labs of the lesson on meta-networks and hypernetworks. */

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
const whole = v => v.toLocaleString('en-US');

const WAYS = { ordinary: 'nothing', shift: 'shifts', scale: 'scales and shifts', table: 'a table and shifts' };
export function PaperLab() {
  const [tint, setTint] = useState(0), [thirst, setThirst] = useState(1), [way, setWay] = useState('shift');
  const { box, at, move, button } = usePlay(12, 0, 170), bleed = at / 20;
  const { truth, answers, miss } = bestAnswers({ tint, thirst, bleed }), got = answers[way];
  const lo = -1.5, hi = 2, all = Object.keys(WAYS);
  return <FlowLab id="hyn-paper-lab" label="What has to be written for this paper?">
    <div ref={box}><Canvas label={`Tint ${fixed(tint, 2)}, thirst ${fixed(thirst, 2)}, bleed ${fixed(bleed, 2)}. ${PATCHES.map((_, i) => `${PATCH_NAMES[i]}: needs red ${fixed(truth[i][0], 2)}, blue ${fixed(truth[i][1], 2)}, gets ${fixed(got[i][0], 2)}, ${fixed(got[i][1], 2)}`).join('. ')}.`} height={150} fit max={350}>
      {E => { const y = v => 20 + (hi - v) / (hi - lo) * 108, x = (i, k) => 38 + (E - 40) * (i + 0.5) / 4 + (k ? 13 : -13); return <g>
        <T x={2} y={11} a="start">ink</T>{[-1, 0, 1, 2].map(v => <g key={v}><T x={26} y={y(v) + 3.5} a="end">{fixed(v, 0)}</T><L plain c={v ? '#3a3631' : ink.axis} sw={1} p={[[31, y(v)], [E - 2, y(v)]]} /></g>)}
        {PATCHES.map((_, i) => <g key={i}>{[0, 1].map(k => <g key={k}><L plain c={ink.warn} sw={3.5} p={[[x(i, k), y(truth[i][k])], [x(i, k), y(got[i][k])]]} />
          <Mark x={x(i, k)} y={y(truth[i][k])} shape={k ? 'square' : 'circle'} c={ink.text} size={4} /><Mark x={x(i, k)} y={y(got[i][k])} shape={k ? 'square' : 'circle'} c={ink.write} size={6} hollow /><Mark x={x(i, k)} y={y(truth[i][k])} shape={k ? 'square' : 'circle'} c={ink.text} size={2.6} /></g>)}
          <T x={(x(i, 0) + x(i, 1)) / 2} y={146}>{PATCH_NAMES[i]}</T></g>)}</g>; }}
    </Canvas></div>
    <Key items={[{ name: 'red ink needed', shape: 'circle', c: ink.text }, { name: 'blue ink needed', shape: 'square', c: ink.text }, { name: 'ink you get', shape: 'circle', hollow: true, c: ink.write }, { name: 'miss', line: true, c: ink.warn }]} />
    <FlowControls>
      <FlowSlider name="Bleed" value={bleed} min={0} max={0.6} step={0.05} onChange={v => move(Math.round(v * 20))} format={v => fixed(v, 2)} />
      <FlowSlider name="Tint" value={tint} min={-0.4} max={0.4} step={0.1} onChange={setTint} format={v => fixed(v, 1)} />
      <FlowSlider name="Thirst" value={thirst} min={0.6} max={1.6} step={0.1} onChange={setThirst} format={v => fixed(v, 1)} />
      <FlowChoice label="Written" options={Object.entries(WAYS)} value={way} onChange={setWay} />{button}
    </FlowControls>
    <FlowReadout aria-live="off">Best answer when this is written, typical miss: {all.map((k, i) => <span key={k}>{i ? '; ' : ''}{WAYS[k]} <strong>{fixed(miss[k], 2)}</strong></span>)}.</FlowReadout>
  </FlowLab>;
}

const HOW = { everything: 'everything', chunks: 'in chunks', thin: 'two thin tables', scales: 'scales and shifts' };
export function CountLab() {
  const [width, setWidth] = useState(40), [way, setWay] = useState('everything'), H = 32, now = count(width, H, way);
  const parts = [['the net that is written', now.main, ink.write], ['the writer’s last layer', now.last, ink.read], ['all trained weights', now.total, ink.text]];
  const top = 6; // factors of ten
  return <FlowLab id="hyn-count-lab" label="How large must the writer be?">
    <Canvas label={parts.map(([n, v]) => `${n}: ${whole(v)}`).join('. ')} height={136} fit max={350}>
      {E => { const x = v => 4 + Math.log10(v) / top * (E - 24); return <g>
        {parts.map(([name, v, c], i) => <g key={name}><T x={4} y={14 + 36 * i} a="start">{`${name}: ${whole(v)}`}</T><R x={4} y={20 + 36 * i} w={x(v) - 4} h={12} r={0} c="none" fill={c} /></g>)}
        <L plain c={ink.axis} p={[[4, 114], [x(1e6), 114]]} />{[0, 3, 6].map(p => <g key={p}><L plain c={ink.axis} p={[[x(10 ** p), 114], [x(10 ** p), 118]]} /><T x={x(10 ** p)} y={130} a={p === 0 ? 'start' : p === 6 ? 'end' : 'middle'}>{{ 0: '1', 3: '1,000', 6: '1,000,000' }[p]}</T></g>)}</g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Width of the written net" value={width} min={10} max={150} step={5} onChange={setWidth} /><FlowChoice label="Write" options={Object.entries(HOW)} value={way} onChange={setWay} /></FlowControls>
    <FlowReadout>The writer puts out <strong>{whole(now.outputs)}</strong> numbers{way === 'chunks' ? `, ${whole(now.calls)} times for one net` : ' for each paper'}. In all, <strong>{whole(now.total)}</strong> weights are trained for a net of {whole(now.main)}: {fixed(now.total / now.main, now.total / now.main < 10 ? 1 : 0)} times as many.</FlowReadout>
  </FlowLab>;
}

const START = { usual: 'usual', repaired: 'repaired', shared: 'shared table' };
export function StartLab() {
  const [power, setPower] = useState(5), [start, setStart] = useState('usual'), { box, at, move, button } = usePlay(3, 1, 900), m = 2 ** power;
  const sizes = useMemo(() => signalSizes(m, 3, start), [m, start]), last = sizes[at - 1];
  return <FlowLab id="hyn-start-lab" label="How large is the answer before any training?">
    <div ref={box}><Canvas label={`Width ${m}, ${START[start]} start. Mean square of the signal after ${at} written ${at === 1 ? 'table' : 'tables'}: ${sizes.slice(0, at).map(v => fixed(v, 1)).join(', ')}.`} height={150} fit max={340}>
      {E => { const x = l => 44 + (E - 70) * l / 3, y = v => 122 - 25 * Math.log10(Math.max(v, 0.3)), points = [[x(0), y(1)], ...sizes.slice(0, at).map((v, i) => [x(i + 1), y(v)])]; return <g>
        <T x={2} y={10} a="start">mean square</T>{[0, 1, 2, 3, 4].map(p => <g key={p}><T x={38} y={122 - 25 * p + 3.5} a="end">{['1', '10', '100', '1,000', ''][p]}</T><L plain c="#3a3631" sw={1} p={[[43, 122 - 25 * p], [E - 10, 122 - 25 * p]]} /></g>)}
        {start === 'usual' && <L plain c={ink.muted} dash="3 3" sw={1.8} p={[1, 2, 3].map(l => [x(l), y(usualLaw(m, l))])} />}
        <L plain c={ink.write} sw={2.4} p={points} />{points.map(([a, b], i) => <Mark key={i} x={a} y={b} size={4} c={i ? ink.write : ink.read} />)}
        {[0, 1, 2, 3].map(l => <T key={l} x={x(l)} y={147}>{l || 'input'}</T>)}</g>; }}
    </Canvas></div>
    <Key items={[{ name: 'after each written table, mean of 200 fresh starts', shape: 'circle', c: ink.write }, ...(start === 'usual' ? [{ name: 'the law', line: true, dash: '3 3', c: ink.muted }] : [])]} />
    <FlowControls><FlowSlider name="Width m" value={power} min={2} max={5} step={1} onChange={setPower} format={v => 2 ** v} /><FlowSlider name="Written tables" value={at} min={1} max={3} step={1} onChange={move} /><FlowChoice label="Start" options={Object.entries(START)} value={start} onChange={setStart} />{button}</FlowControls>
    <FlowReadout aria-live="off">The colour goes in with a mean square of 1. After {at} written {at === 1 ? 'table' : 'tables'} it is <strong>{last < 10 ? fixed(last, 1) : whole(Math.round(last))}</strong>{start === 'usual' ? <>; the law says {usualLaw(m, at) < 10 ? fixed(usualLaw(m, at), 1) : whole(Math.round(usualLaw(m, at)))}</> : ''}.</FlowReadout>
  </FlowLab>;
}

const PAYS = { joined: 'paper joined to the input', curves: 'curves handed in, folded', first: 'first table written', tables: 'all tables written' };
const COUNTS = [1, 2, 3, 5, 10, 20, 50, 100, 1000, 10000];
export function BillLab() {
  const { box, at, move, button } = usePlay(COUNTS.length - 1, 0, 550), n = COUNTS[at], names = Object.keys(PAYS), costs = names.map(k => bill(k, n)), top = Math.max(...costs);
  const best = names[costs.indexOf(Math.min(...costs))];
  return <FlowLab id="hyn-bill-lab" label="After how many colours has the writing paid?">
    <div ref={box}><Canvas label={`${whole(n)} colours on one paper. Multiplications: ${names.map((k, i) => `${PAYS[k]} ${whole(costs[i])}`).join(', ')}.`} height={148} fit max={360}>
      {E => <g>{names.map((k, i) => { const w = v => v / top * (E - 8), y = 37 * i; return <g key={k}><T x={2} y={y + 11} a="start" c={k === best ? ink.text : ink.neutral} b={k === best}>{`${PAYS[k]}: ${whole(costs[i])}`}</T>
        <R x={2} y={y + 17} w={w(BILLS[k].once)} h={13} r={0} c="none" fill={ink.write} /><R x={2 + w(BILLS[k].once)} y={y + 17} w={w(BILLS[k].each * n)} h={13} r={0} c="none" fill={ink.read} /></g>; })}</g>}
    </Canvas></div>
    <Key items={[{ name: 'once for the paper', shape: 'square', c: ink.write }, { name: 'for its colours', shape: 'square', c: ink.read }]} />
    <FlowControls><FlowSlider name="Colours printed on this paper" value={at} min={0} max={COUNTS.length - 1} step={1} onChange={move} format={v => whole(COUNTS[v])} />{button}</FlowControls>
    <FlowReadout aria-live="off">With {whole(n)} {n === 1 ? 'colour' : 'colours'} the cheapest is <strong>{PAYS[best]}</strong>, at {whole(Math.min(...costs))} multiplications.</FlowReadout>
  </FlowLab>;
}
