import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './MatShared.jsx';
import { Bars, Leaves, Page, letters, pageAsked, pageStart, percent, plantKey, plants, plot, rules } from './MatFigures.jsx';
import { album, ballot, best, crowd, crowdLeaf, kinds, loose, mean, readPage } from '../../../data/matching-model.js';
import results from '../../../data/matching-results.js';

/* Labs of the lesson Matching Networks. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Starts once when the lab comes into view, unless the reader asked for less motion. */
function useStart(box, begin) {
  const seen = useRef(false);
  useEffect(() => {
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; begin(); } }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return () => { seen.current = true; };
}
const tauText = step => { const t = 10 ** (step / 20); return t < 10 ? fixed(t, 2) : fixed(t, t < 100 ? 1 : 0); };
const Run = ({ playing, onPlay, onReset }) => <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={onPlay}>{playing ? 'Pause' : 'Play'}</button><button type="button" onClick={onReset}>Reset</button></div>;

export function LeafLab() {
  const box = useRef(null), clock = useRef(0), held = useRef(false), plane = useRef(null);
  const [step, setStep] = useState(12), [asked, setAsked] = useState(loose), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => { clock.current += 0.025; setStep(Math.round(15 - 23 * Math.cos(clock.current + 1.44))); }, 60);
    return () => clearInterval(timer);
  }, [playing]);
  const r = ballot(album, asked, 10 ** (step / 20)), first = best(r.sum), close = album[r.distance.indexOf(Math.min(...r.distance))].kind;
  const move = next => { touched(); setAsked(next); };
  const point = (x, y, event) => {
    const { x0, x1, y0, y1 } = plane.current, spot = [(x - x0) / (x1 - x0) * 10, 4 + (y1 - y) / (y1 - y0) * 9];
    if (event.type === 'pointerdown' && Math.hypot(spot[0] - asked[0], spot[1] - asked[1]) < 1.4) { held.current = true; event.currentTarget.setPointerCapture(event.pointerId); }
    if (event.type === 'pointerup' || event.type === 'pointercancel') held.current = false;
    if (held.current) move([Math.max(0, Math.min(10, spot[0])), Math.max(4, Math.min(13, spot[1]))].map(v => Math.round(10 * v) / 10));
  };
  return <FlowLab id="mat-leaf-lab" label="How loudly may a near leaf speak?">
    <Key items={plantKey} />
    <div ref={box}><Canvas label={`Tau ${tauText(step)}. The loose leaf lies at ${asked.join(', ')}. Shares: ${kinds.map((k, i) => `${k} ${fixed(r.sum[i], 3)}`).join(', ')}.`} height={148} fit max={320} onPoint={point}>
      {E => { const g = { x0: 10, x1: E - 8, y0: 6, y1: 98 }, b = plot({ ...g, xs: [0, 10], ys: [4, 13] }); plane.current = g; return <g><R x={0} y={0} w={E} h={104} c="none" sw={0} fill={ink.ground} />
        <L plain c={ink.axis} p={[[4, 2], [4, 102], [E - 4, 102]]} /><Leaves b={b} leaves={album} asked={asked} share={r.share} /><Bars x={4} w={E - 8} y={114} values={r.sum} gap={13} /></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Dial tau" value={step} min={-10} max={50} step={1} format={tauText} onChange={v => { touched(); setPlaying(false); setStep(v); }} />
      <FlowSlider name="Depth of its lobes" value={asked[0]} min={0} max={10} step={0.1} onChange={v => move([v, asked[1]])} />
      <FlowSlider name="Its width" value={asked[1]} min={4} max={13} step={0.1} onChange={v => move([asked[0], v])} />
      <FlowChoice label="Loose leaf" options={[['first', 'the first one'], ['stray', 'a stray neighbour']]} value={asked.join() === loose.join() ? 'first' : asked.join() === '1.3,6.8' ? 'stray' : ''} onChange={v => move(v === 'first' ? loose : [1.3, 6.8])} />
      <Run playing={playing} onPlay={() => { touched(); setPlaying(!playing); }} onReset={() => { touched(); setPlaying(false); clock.current = 0; setStep(12); setAsked(loose); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Vote: <strong>{kinds[first]}</strong>, share {fixed(r.sum[first], 3)}. Nearest leaf: {kinds[close]}.</FlowReadout>
  </FlowLab>;
}

export function CrowdLab() {
  const box = useRef(null), [ivy, setIvy] = useState(1), [step, setStep] = useState(18), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => { if (ivy < 6) setIvy(ivy + 1); else setPlaying(false); }, 1300);
    return () => clearTimeout(timer);
  }, [playing, ivy]);
  const leaves = crowd.slice(0, ivy + 1), r = ballot(leaves, crowdLeaf, 10 ** (step / 20), 2);
  return <FlowLab id="mat-crowd-lab" label="More leaves, more votes">
    <Key items={plantKey.filter(k => k.name !== 'maple')} />
    <div ref={box}><Canvas label={`One lilac leaf and ${ivy} ivy leaves. Added up: ivy ${fixed(r.sum[0], 3)}, lilac ${fixed(r.sum[1], 3)}. Averaged: ivy ${fixed(r.mean[0], 3)}, lilac ${fixed(r.mean[1], 3)}.`} height={186} fit max={320}>
      {E => { const b = plot({ x0: 10, x1: E - 14, y0: 6, y1: 96, xs: [2, 9], ys: [5, 11] }); return <g><L plain c={ink.axis} p={[[4, 2], [4, 102], [E - 4, 102]]} /><Leaves b={b} leaves={leaves} asked={crowdLeaf} share={r.share} />
        <T x={4} y={115} a="start">added up</T><Bars x={4} w={E - 8} y={124} values={r.sum} gap={13} /><T x={4} y={155} a="start">averaged for each name</T><Bars x={4} w={E - 8} y={164} values={r.mean} gap={13} /></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Ivy leaves" value={ivy} min={1} max={6} step={1} onChange={v => { touched(); setPlaying(false); setIvy(v); }} />
      <FlowSlider name="Dial tau" value={step} min={-6} max={40} step={1} format={tauText} onChange={v => { touched(); setStep(v); }} />
      <Run playing={playing} onPlay={() => { touched(); if (!playing && ivy === 6) setIvy(1); setPlaying(!playing); }} onReset={() => { touched(); setPlaying(false); setIvy(1); setStep(18); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Added up: <strong>{kinds[best(r.sum)]}</strong>. Averaged for each name: <strong>{kinds[best(r.mean)]}</strong>.</FlowReadout>
  </FlowLab>;
}

const route = t => [5.5 + 2.5 * Math.cos(t), 10 - 4 * Math.cos(t)];
export function ThirdLab() {
  const box = useRef(null), clock = useRef(0), [third, setThird] = useState([8, 6]), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => { clock.current += 0.03; setThird(route(clock.current).map(v => Math.round(10 * v) / 10)); }, 60);
    return () => clearInterval(timer);
  }, [playing]);
  const page = [...pageStart, third], r = readPage(page, pageAsked), alone = r.plain.indexOf(Math.min(...r.plain)), read = r.weighted.indexOf(Math.min(...r.weighted)), first = Math.round(100 * r.spread[0] / (r.spread[0] + r.spread[1])), counts = [`${first}%`, `${100 - first}%`], all = r.spread[0] + r.spread[1];
  const move = next => { touched(); setPlaying(false); setThird(next); };
  return <FlowLab id="mat-third-lab" label="A third leaf moves">
    <Key items={[...letters.map((name, i) => ({ name: `leaf ${name}`, ...plants[i] })), { name: 'the loose leaf', shape: 'cross', c: ink.text }]} />
    <div ref={box}><Canvas label={`Leaf C at ${third.join(', ')}. Depth counts ${counts[0]}, width ${counts[1]}. Alone: ${letters[alone]}. Page read: ${letters[read]}.`} height={166} fit max={320}>
      {E => { const b = plot({ x0: 12, x1: E - 18, y0: 8, y1: 120, xs: [0, 10], ys: [4, 14.5] }); return <g><L plain c={ink.axis} p={[[4, 2], [4, 126], [E - 4, 126]]} /><Page b={b} page={page} asked={pageAsked} answer={read} frame={[4, 0, E - 2, 126]} />
        {['depth', 'width'].map((name, k) => <g key={name}><T x={4} y={142 + k * 15} a="start">{`${name} counts`}</T><R x={80} y={134 + k * 15} w={E - 118} h={8} r={0} c={ink.faint} sw={1} /><R x={80} y={134 + k * 15} w={Math.max(0.6, r.spread[k] / all * (E - 118))} h={8} r={0} c="none" sw={0} fill={ink.neutral} /><T x={E - 4} y={142 + k * 15} a="end">{counts[k]}</T></g>)}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Leaf C, depth" value={third[0]} min={0} max={10} step={0.1} onChange={v => move([v, third[1]])} />
      <FlowSlider name="Leaf C, width" value={third[1]} min={4} max={14} step={0.1} onChange={v => move([third[0], v])} />
      <Run playing={playing} onPlay={() => { touched(); setPlaying(!playing); }} onReset={() => { move([8, 6]); clock.current = 0; }} />
    </FlowControls>
    <FlowReadout aria-live="off">Each leaf read alone: <strong>{letters[alone]}</strong>. Page read first: <strong>{letters[read]}</strong>.</FlowReadout>
  </FlowLab>;
}

const exams = [['1 form', '1 form'], ['2 forms', '2 forms'], ['4 forms', '4 forms'], ['5-way 5-shot', '5-way 5-shot'], ['20-way 5-shot', '20-way 5-shot']];
const spaces = [['linear map', 'linear map'], ['tilt undone', 'tilt undone'], ['stroke directions', 'stroke directions'], ['centred pixels', 'centred pixels'], ['raw pixels', 'raw pixels']];
const part = tau => (tau >= 1 ? '1' : `1/${Math.round(1 / tau)}`);
export function DialLab() {
  const box = useRef(null), [exam, setExam] = useState('1 form'), [space, setSpace] = useState('linear map'), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => { if (exam === '1 form') setExam('2 forms'); else if (exam === '2 forms') setExam('4 forms'); else { setExam('1 form'); setPlaying(false); } }, 2600);
    return () => clearTimeout(timer);
  }, [playing, exam]);
  const taus = results.taus, curve = results.curve[space][exam], now = results.even[space][exam], lines = ['average', 'nearest', ...(now.known ? ['known'] : [])], top = curve.indexOf(Math.max(...curve));
  const values = [...curve, ...lines.map(r => mean(now[r]))], low = Math.floor(20 * Math.min(...values) - 0.2) / 20, high = Math.min(1, Math.ceil(20 * Math.max(...values) + 0.2) / 20), dash = { average: '8 4', nearest: '2 4', known: '12 3 2 3' };
  return <FlowLab id="mat-dial-lab" label="The dial on many exams">
    <Key items={[{ ...rules.vote, name: 'votes at each setting of tau' }, ...lines.map(r => ({ name: rules[r].name, line: true, dash: dash[r], c: rules[r].c }))]} />
    <div ref={box}><Canvas label={`${exam}, ${space}. Votes from ${percent(curve[curve.length - 1], 1)} at tau 1/128, the loud end, to ${percent(curve[1], 1)} at tau 1, best ${percent(curve[top], 1)}. ${lines.map(r => `${rules[r].name} ${percent(mean(now[r]), 1)}`).join(', ')}.`} height={168} fit max={330}>
      {E => { const b = plot({ x0: 34, x1: E - 10, y0: 8, y1: 128, xs: [0, 7], ys: [low, high] }), x = t => b.x(7 - Math.max(0, -Math.log2(t))), step = high - low > 0.21 ? 0.1 : 0.05; return <g>
        {Array.from({ length: 21 }, (_, i) => i * step).filter(v => v >= low - 1e-9 && v <= high + 1e-9).map(v => <g key={v}><L plain c={ink.faint} p={[[34, b.y(v)], [E - 10, b.y(v)]]} /><T x={30} y={b.y(v) + 4} a="end">{percent(v)}</T></g>)}
        {lines.map(r => <L key={r} plain sw={2} dash={dash[r]} c={rules[r].c} p={[[34, b.y(mean(now[r]))], [E - 10, b.y(mean(now[r]))]]} />)}
        <L plain sw={2} c={rules.vote.c} p={curve.slice(1).map((v, i) => [x(taus[i + 1]), b.y(v)])} />{curve.slice(1).map((v, i) => <Mark key={i} x={x(taus[i + 1])} y={b.y(v)} size={2.8} {...rules.vote} hollow={i + 1 !== top} />)}
        {[1, 1 / 4, 1 / 16, 1 / 64].map(t => <T key={t} x={x(t)} y={143}>{part(t)}</T>)}<T x={34} y={161} a="start">← loud</T><T x={(E + 24) / 2} y={161}>tau</T><T x={E - 10} y={161} a="end">quiet →</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Exam" options={exams} value={exam} onChange={v => { touched(); setPlaying(false); setExam(v); }} />
      <FlowChoice label="Description" options={spaces} value={space} onChange={v => { touched(); setSpace(v); }} />
      <Run playing={playing} onPlay={() => { touched(); setPlaying(!playing); }} onReset={() => { touched(); setPlaying(false); setExam('1 form'); setSpace('linear map'); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Best setting: <strong>{top ? `tau ${part(taus[top])}` : 'the quiet end'}</strong> with {percent(curve[top], 1)}; class average {percent(mean(now.average), 1)}, nearest example {percent(mean(now.nearest), 1)}.</FlowReadout>
  </FlowLab>;
}
