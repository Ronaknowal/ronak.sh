import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './MannShared.jsx';
import { plot } from './MannFigures.jsx';
import { basketScores, guess, slateCurve } from '../../../data/mann-model.js';
import store from '../../../data/mann-days.js';

/* Labs of the lesson Memory-Augmented Neural Networks. */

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

/** A 20 x 20 drawing kept as 400 hexadecimal digits of ink. */
function Drawing({ x, y, size, ink: code, c }) {
  const s = size / 20, rows = [];
  for (let i = 0; i < 20; i += 1) for (let j = 0; j < 20;) {
    const v = parseInt(code[20 * i + j], 16); let k = j + 1;
    while (k < 20 && code[20 * i + k] === code[20 * i + j]) k += 1;
    if (v > 1) rows.push(<R key={`${i}-${j}`} x={x + s * j} y={y + s * i} w={s * (k - j) + 0.05} h={s + 0.05} c="none" r={0} fill={c} o={Math.min(1, v / 12)} />);
    j = k;
  }
  return <g>{rows}</g>;
}

const PIECES = 25, RULES = [['nearest', 'best line'], ['cut', 'best line or “new”'], ['evidence', 'evidence']];
export function DayLab() {
  const [which, setWhich] = useState(0), [rule, setRule] = useState('evidence'), { box, at, move, button } = usePlay(PIECES, 1, 900);
  const day = store.days[which], t = at - 1, scores = basketScores(day, t, rule, store.dials), pick = guess(scores);
  const right = Array.from({ length: t }, (_, i) => guess(basketScores(day, i, rule, store.dials)) === day.basket[i]);
  const first = right.filter((_, i) => day.sight[i] === 1), later = right.filter((_, i) => day.sight[i] > 1);
  const like = t ? Math.max(...day.like[t].slice(0, t)) : 0, best = t ? day.like[t].indexOf(like) : -1;
  const count = list => `${list.filter(Boolean).length} of ${list.length}`;
  const show = v => (v < -8 ? 'no line' : fixed(v, 1));
  return <FlowLab id="mann-day-lab" label="A day at the table: which basket does the list choose?">
    <div ref={box}><Canvas label={`Piece ${at} of 25. The slate holds ${t} lines. Scores of the five baskets: ${scores.map((s, b) => `${b + 1}: ${s.lines ? fixed(s.score, 2) : 'no line yet'}`).join('; ')}. The list chooses basket ${pick + 1}.`} height={222} fit max={330}>
      {E => { const s = Math.min(26, (E - 4) / 9), x = E - 96; return <g>
        <T x={2} y={11} a="start">{`piece ${at}`}</T><R x={2} y={18} w={74} h={74} c={ink.read} fill={ink.fill} sw={1.8} /><Drawing x={5} y={21} size={68} ink={day.ink[t]} c={ink.read} />
        <T x={x - 30} y={11} a="start">basket, score</T>
        {scores.map((q, b) => <g key={b}><T x={x - 18} y={28 + 15 * b} b={b === pick} c={b === pick ? ink.write : ink.neutral}>{b + 1}</T><T x={x + 34} y={28 + 15 * b} a="end" b={b === pick} c={b === pick ? ink.write : ink.neutral}>{q.lines ? show(q.score) : rule === 'nearest' ? '–' : '0.0'}</T>
          <T x={E - 2} y={28 + 15 * b} a="end" c={ink.muted}>{b === pick ? 'chosen' : q.lines ? '' : 'free'}</T></g>)}
        <T x={2} y={110} a="start">the slate</T>
        {Array.from({ length: t }, (_, i) => { const u = 2 + s * (i % 9), v = 116 + 35 * Math.floor(i / 9); return <g key={i}><R x={u} y={v} w={s - 2} h={s - 2} c={i === best ? ink.write : '#4a4640'} sw={i === best ? 2.2 : 1} fill={ink.fill} r={1} /><Drawing x={u + 1} y={v + 1} size={s - 4} ink={day.ink[i]} c={ink.neutral} /><T x={u + s / 2 - 1} y={v + s + 7} c={i === best ? ink.write : ink.neutral}>{day.basket[i] + 1}</T></g>; })}</g>; }}
    </Canvas></div>
    <Key items={[{ name: 'most similar line; the number under a drawing is its basket', shape: 'square', hollow: true, c: ink.write }]} />
    <FlowControls>
      <FlowSlider name="Piece" value={at} min={1} max={PIECES} step={1} onChange={move} />
      <FlowChoice label="Rule" options={RULES} value={rule} onChange={setRule} />
      <FlowChoice label="Day" options={store.days.map((_, i) => [i, `${i + 1}`])} value={which} onChange={v => { setWhich(v); }} />{button}
    </FlowControls>
    <FlowReadout aria-live="off">{at < PIECES ? <>The list says basket <strong>{pick + 1}</strong>. With the next piece we will hear: <strong>{day.basket[t] + 1}</strong>{day.sight[t] === 1 ? ', a customer never seen before' : ''}.</> : <>Last piece: the list says <strong>{pick + 1}</strong>, right is <strong>{day.basket[t] + 1}</strong>.</>} Right so far: {count(first)} at first sight, {count(later)} later.</FlowReadout>
  </FlowLab>;
}

export function WipeLab() {
  const [lines, setLines] = useState(6), [kind, setKind] = useState('visits'), [known, setKnown] = useState('new'), [customers, setCustomers] = useState(10), old = known === 'old';
  const curve = (wipe, way) => slateCurve(kind, customers, wipe, way), order = curve('order', known), recent = curve('recent', known), published = curve('usage', 'published');
  const at = q => q[lines - 2], a = at(order), b = at(recent), c = at(published), gap = b - a;
  const drawn = [[recent, ink.write, undefined, 'circle', 4.6], [order, ink.read, '7 5', 'square', 2.4], ...(old ? [[published, ink.warn, '2 4', 'diamond', 3]] : [])];
  return <FlowLab id="mann-wipe-lab" label="Which line should be wiped?">
    <Canvas label={`${customers} customers, ${lines} lines. Customers still on the slate: wiping in order ${fixed(a, 2)}, wiping the least recently used ${fixed(b, 2)}${old ? `, published rule ${fixed(c, 2)}` : ''}.`} height={166} fit max={350}>
      {E => { const p = plot({ x0: 28, x1: E - 8, y0: 24, y1: 128, xs: [2, 12], ys: [0, 1] }); return <g>
        <T x={2} y={10} a="start">still on the slate</T>{[0, 0.5, 1].map(v => <T key={v} x={24} y={p.y(v) + 3.5} a="end">{v}</T>)}<L plain c={ink.axis} p={[[28, 24], [28, 128], [E - 8, 128]]} />
        <L plain c={ink.muted} dash="2 3" p={[[p.x(lines), 24], [p.x(lines), 128]]} />
        {drawn.map(([q, c1, dash]) => <L key={c1} plain c={c1} dash={dash} sw={dash ? 2.4 : 3} p={q.map((v, i) => [p.x(i + 2), p.y(v)])} />)}
        {drawn.map(([q, c1, , shape, size]) => <Mark key={c1} x={p.x(lines)} y={p.y(at(q))} c={c1} shape={shape} size={size} />)}
        {[2, 4, 6, 8, 10, 12].map(v => <T key={v} x={p.x(v)} y={142}>{v}</T>)}<T x={(E + 20) / 2} y={159}>lines on the slate</T></g>; }}
    </Canvas>
    <Key items={[...(old ? [{ name: `published rule: ${fixed(c, 2)}`, line: true, dash: '2 4', c: ink.warn }] : []), { name: `${old ? 'our repair, in order' : 'wipe in order'}: ${fixed(a, 2)}`, line: true, dash: '7 5', c: ink.read }, { name: `${old ? 'our repair, least recently used' : 'wipe the least recently used'}: ${fixed(b, 2)}`, line: true, c: ink.write }]} />
    <FlowControls>
      <FlowSlider name="Lines" value={lines} min={2} max={12} step={1} onChange={setLines} />
      <FlowChoice label="A known customer gets" options={[['new', 'a new line'], ['old', 'their old line']]} value={known} onChange={setKnown} />
      <FlowChoice label="Customers come" options={[['even', 'evenly'], ['favourites', 'with favourites'], ['visits', 'in visits']]} value={kind} onChange={setKind} />
      <FlowChoice label="Customers" options={[[5, '5'], [10, '10']]} value={customers} onChange={setCustomers} />
    </FlowControls>
    <FlowReadout>With {lines} lines, {old ? <>the published rule holds <strong>{fixed(c, 2)}</strong>. Our repair holds <strong>{fixed(a, 2)}</strong> in order and <strong>{fixed(b, 2)}</strong> by last use.</>
      : Math.abs(gap) < 0.01 ? <>the two rules hold about the same: <strong>{fixed(a, 2)}</strong> and <strong>{fixed(b, 2)}</strong>.</> : <>wiping {gap > 0 ? 'the least recently used line' : 'in order'} holds more: <strong>{fixed(Math.max(a, b), 2)}</strong> against <strong>{fixed(Math.min(a, b), 2)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}
