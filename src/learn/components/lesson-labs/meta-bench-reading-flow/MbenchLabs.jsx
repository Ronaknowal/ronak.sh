import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink, num, signed } from './MbenchShared.jsx';
import { percent, plot } from './MbenchFigures.jsx';
import { bestScore, chance, line } from '../../../data/meta-bench-model.js';
import results from '../../../data/meta-bench-results.js';

/* Labs of the lesson Meta-Learning Benchmarks. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Calls `start` once, when the lab comes into view, unless the reader asked for less motion or has already acted. */
function useFirstView(start) {
  const box = useRef(null), seen = useRef(false);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; start(); } }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return [box, seen];
}

const GAP = 0.4;
export const lineWords = ratio => (ratio >= 3 ? 'The lead stands far above it.' : ratio >= 1.96 ? 'The lead stands clear of it.' : ratio >= 1 ? 'The lead is easily lost in it.' : 'The wobble is larger.');
export function LineLab() {
  const [ease, setEase] = useState(4.6), [answers, setAnswers] = useState(750), [ways, setWays] = useState(5), [playing, setPlaying] = useState(false);
  const [box, seen] = useFirstView(() => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    // Slides once from the easiest line to the hardest and back to the middle.
    const from = performance.now(); let frame;
    const move = now => { const t = (now - from) / 9000; if (t >= 1) { setEase(0.5); setPlaying(false); return; } setEase(Math.round((t < 0.7 ? 5 - 10 * t / 0.7 : -5 + 5.5 * (t - 0.7) / 0.3) * 20) / 20); frame = requestAnimationFrame(move); };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  const act = f => v => { seen.current = true; setPlaying(false); f(v); };
  const now = line(-ease, ways, GAP, answers), ratio = now.lead / now.wobble, best = bestScore(ways), needed = Number(now.needed.toPrecision(2)).toLocaleString('en-US');
  return <FlowLab id="mbench-line-lab" label="On which line of the chart does a difference show?">
    <Key items={[{ name: 'weaker reader', shape: 'circle', c: ink.early }, { name: 'stronger reader', shape: 'square', c: ink.network }, { name: 'score where an answer tells most', line: true, dash: '3 3', c: ink.support }]} />
    <div ref={box}><Canvas label={`Chance of a right answer against how easy the line is, an S-shaped curve. The two readers score ${percent(now.weak, 1)} and ${percent(now.strong, 1)}. Lead ${fixed(100 * now.lead, 1)} points, wobble of the lead ${fixed(100 * now.wobble, 1)} points. About ${needed} answers of each reader make the lead 1.96 wobbles.`} height={230} fit max={340}>
      {E => { const g = { x0: 36, x1: E - 8, y0: 18, y1: 132 }, b = plot({ ...g, xs: [-5.3, 5.3], ys: [0, 1] }), w = plot({ x0: 74, x1: E - 8, y0: 0, y1: 1, xs: [0, 0.12], ys: [0, 1] }); return <g>
        <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1]]} />{[0, 0.5, 1].map(v => <T key={v} x={g.x0 - 4} y={b.y(v) + 3.5} a="end">{percent(v)}</T>)}<T x={2} y={10} a="start">{`right answers: ${percent(now.weak, 1)}, ${percent(now.strong, 1)}`}</T>
        <T x={g.x0} y={g.y1 + 13} a="start">hard line</T><T x={g.x1} y={g.y1 + 13} a="end">easy line</T>
        <L plain c={ink.support} dash="3 3" p={[[g.x0, b.y(best)], [g.x1, b.y(best)]]} />
        <L plain c={ink.line} sw={2} p={Array.from({ length: 54 }, (_, i) => { const e = -5.3 + i * 0.2; return [b.x(e), b.y(chance(0, -e, ways))]; })} />
        <Mark x={b.x(ease - GAP / 2)} y={b.y(now.weak)} shape="circle" size={3.8} c={ink.early} /><Mark x={b.x(ease + GAP / 2)} y={b.y(now.strong)} shape="square" size={3.6} c={ink.network} />
        <T x={2} y={170} a="start">lead</T><R x={74} y={161} w={w.x(now.lead) - 74} h={11} c="none" r={0} fill={ink.network} />
        <T x={2} y={188} a="start">wobble</T><R x={74} y={179} w={Math.min(E - 8, w.x(now.wobble)) - 74} h={11} c="none" r={0} fill={ink.early} />
        {[0, 5, 10].map(v => <T key={v} x={w.x(v / 100)} y={206}>{v}</T>)}<T x={2} y={206} a="start">points</T><T x={2} y={224} a="start">{`lead = 1.96 wobbles: ${needed} answers`}</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Easiness of the line" value={ease} min={-5} max={5} step={0.05} onChange={act(setEase)} format={v => num(v, 2)} />
      <FlowChoice label="Answers of each" options={[[100, '100'], [750, '750'], [5000, '5,000']]} value={answers} onChange={act(setAnswers)} />
      <FlowChoice label="Ways" options={[[5, '5'], [20, '20'], [1e9, 'endless']]} value={ways} onChange={act(setWays)} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { seen.current = true; setPlaying(!playing); }}>{playing ? 'Pause' : 'Play again'}</button></div>
    </FlowControls>
    <FlowReadout aria-live={playing ? 'off' : 'polite'}>Lead <strong>{fixed(100 * now.lead, 1)}</strong>, wobble <strong>{fixed(100 * now.wobble, 1)}</strong> points. {lineWords(ratio)}</FlowReadout>
  </FlowLab>;
}

const leads = { close: ['1st start', '2nd start'], far: ['linear map', 'network'] };
const pairNames = { close: 'one recipe, two starts', far: 'linear map, network' }, first = { close: 'the first start', far: 'the linear map' }, second = { close: 'the second start', far: 'the network' };
export function ChartsLab() {
  const [pair, setPair] = useState('close'), [size, setSize] = useState('20'), [world, setWorld] = useState(0), [shown, setShown] = useState(40), [playing, setPlaying] = useState(false);
  const [box, seen] = useFirstView(() => { setShown(0); setPlaying(true); });
  const data = results.charts[pair], all = data[size][world], gaps = all.slice(0, shown), whole = data['160'][world].reduce((s, v) => s + v, 0) / 5;
  useEffect(() => {
    if (!playing) return undefined;
    if (shown >= all.length) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setShown(shown + 1), size === '20' ? 90 : 400);
    return () => clearTimeout(timer);
  });
  const act = f => v => { seen.current = true; setPlaying(false); setShown(40); f(v); };
  const other = gaps.filter(g => Math.sign(g) !== Math.sign(whole)).length, ends = [...data['20'].flat(), 0], lo = Math.floor(Math.min(...ends)), hi = Math.ceil(Math.max(...ends));
  const leader = whole > 0 ? first[pair] : second[pair], done = gaps.length === all.length;
  return <FlowLab id="mbench-charts-lab" label="Does the order survive on another set of signs?">
    <Key items={[{ name: 'chart with the order of all 800 signs', shape: 'circle', c: ink.network }, { name: 'chart with the other order', shape: 'cross', c: ink.wrong }, { name: 'gap over all 800 signs', line: true, c: ink.support }]} />
    <div ref={box}><Canvas label={`Gap between ${first[pair]} and ${second[pair]} on ${all.length} separate charts of ${size} signs. Over all signs the gap is ${signed(whole, 2)} points. ${other} of ${gaps.length} charts show the other order.`} height={134} fit max={340}>
      {E => { const b = plot({ x0: 12, x1: E - 12, y0: 0, y1: 1, xs: [lo, hi], ys: [0, 1] }), bins = {}, wide = (hi - lo) / (E - 24) * 7.2, ticks = [0]; for (let v = 2; v <= hi; v += 2) ticks.push(v); for (let v = -2; v >= lo; v -= 2) ticks.push(v); return <g>
        <L plain c={ink.text} dash="3 3" p={[[b.x(0), 6], [b.x(0), 92]]} /><L plain c={ink.support} sw={2.4} p={[[b.x(whole), 6], [b.x(whole), 92]]} /><L plain c={ink.axis} p={[[8, 92], [E - 8, 92]]} />
        {gaps.map((g, i) => { const bin = Math.floor(g / wide), n = bins[bin] = (bins[bin] ?? 0) + 1, same = Math.sign(g) === Math.sign(whole); return <Mark key={i} x={b.x((bin + 0.5) * wide)} y={86 - (n - 1) * 7.6} shape={same ? 'circle' : 'cross'} size={same ? 2.7 : 2.5} c={same ? ink.network : ink.wrong} />; })}
        {ticks.map(v => <T key={v} x={b.x(v)} y={105}>{v > 0 ? `+${v}` : num(v)}</T>)}<T x={E / 2} y={118}>gap on the chart, points</T>{lo < -1 && <T x={2} y={131} a="start">{`← ${leads[pair][1]} ahead`}</T>}<T x={E - 2} y={131} a="end">{`${leads[pair][0]} ahead →`}</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Pair" options={Object.entries(pairNames)} value={pair} onChange={act(setPair)} />
      <FlowChoice label="Signs on a chart" options={[['20', '20'], ['160', '160']]} value={size} onChange={act(setSize)} />
      <FlowSlider name="World" value={world + 1} min={1} max={results.worlds.length} step={1} onChange={act(v => setWorld(v - 1))} />
    </FlowControls>
    <FlowReadout aria-live={playing ? 'off' : 'polite'}>{done ? <>Over all 800 signs of this world {leader} is ahead by {fixed(Math.abs(whole), 2)} points. <strong>{other} of {all.length}</strong> charts of {size} signs put the other one first.</> : <>{gaps.length} of {all.length} charts read, {other} with the other order.</>}</FlowReadout>
  </FlowLab>;
}
