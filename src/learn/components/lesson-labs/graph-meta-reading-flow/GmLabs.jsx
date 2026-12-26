import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, Piece, R, T, fixed, ink } from './GmShared.jsx';
import { Average, Line, own, plot, warmth } from './GmFigures.jsx';
import { kinds, lightNamed, lightOf, nameMessages, namedPieces, renewedAverages, tableNamed, tableNames, tableOf } from '../../../data/graph-meta-model.js';

/* Labs of the lesson Graph Neural Network-Based Meta-Learning. */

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
/** Walks through a list of states and stops at the last one. */
function useWalk(playing, step, last, setStep, stop, wait) {
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => { if (step < last) setStep(step + 1); else stop(); }, wait);
    return () => clearTimeout(timer);
  }, [playing, step]);
}
const Run = ({ playing, onPlay, onReset }) => <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={onPlay}>{playing ? 'Pause' : 'Play'}</button><button type="button" onClick={onReset}>Reset</button></div>;

const last = 5;
export function RoundsLab() {
  const box = useRef(null), [round, setRound] = useState(0), [way, setWay] = useState('names'), [far, setFar] = useState(true), [middle, setMiddle] = useState(5), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useWalk(playing, round, last, setRound, () => setPlaying(false), 1100);
  const loose = [3, 4, middle, ...(far ? [9, 10] : [])], names = way === 'names', walk = names ? nameMessages(loose, 4, last)[round] : renewedAverages(loose, last)[round];
  const leaning = names ? walk.y.map(y => (Math.abs(y - 0.5) < 1e-9 ? null : y > 0.5 ? 0 : 1)) : walk.name, now = leaning[2], share = names ? walk.share[4] : null;
  const change = f => v => { touched(); setPlaying(false); setRound(0); f(v); };
  const text = now === null ? 'no name yet' : kinds[now];
  return <FlowLab id="gm-rounds-lab" label="Two ways to talk">
    <div ref={box}><Canvas label={`${names ? 'Names travel' : 'Averages are renewed'}, round ${round}. The middle piece at ${fixed(middle, 1)}: ${text}.`} height={132} fit max={330}>
      {E => { const b = warmth(E), y = 78, spot = v => [b.x(v), v === middle ? 34 : y], all = [...namedPieces, ...loose]; return <g><T x={6} y={11} a="start" c={ink.text}>{`round ${round}`}</T><Line E={E} y={y + 12} b={b} />
        {names && all.map((v, i) => i !== 4 && share[i] > 0.002 && <L key={i} plain c={i < 2 ? own[i].c : leaning[i - 2] === null ? ink.line : own[leaning[i - 2]].c} sw={0.8 + 12 * share[i]} p={[[b.x(v), y], [b.x(middle), 34]]} />)}
        {!names && walk.centre.map((c, n) => <g key={n}><L plain c={own[n].c} dash="4 3" p={[[b.x(c), y + 12], [b.x(middle), 34]]} /><Average x={b.x(c)} y={y + 14} c={own[n].c} /></g>)}
        {namedPieces.map((v, n) => <Piece key={n} x={b.x(v)} y={y} solid {...own[n]} />)}
        {loose.map((v, i) => <Piece key={i} x={spot(v)[0]} y={i === 2 ? 34 : y} size={i === 2 ? 9 : 7} sw={i === 2 ? 2.2 : 1.8} c={leaning[i] === null ? ink.line : own[leaning[i]].c} letter={leaning[i] === null ? '?' : own[leaning[i]].letter} />)}
        <T x={6} y={114} a="start">{names ? 'middle piece: share of Harbour' : 'squared distance to the averages'}</T>
        {names ? <g><R x={6} y={119} w={E - 50} h={8} r={0} c={ink.faint} sw={1} /><R x={6} y={119} w={walk.y[2] * (E - 50)} h={8} r={0} c="none" sw={0} fill={now === null ? ink.line : own[now].c} /><L plain c={ink.text} p={[[6 + (E - 50) / 2, 117], [6 + (E - 50) / 2, 129]]} /><T x={E - 4} y={128} a="end">{fixed(walk.y[2], 3)}</T></g>
          : <g><T x={6} y={128} a="start" c={own[0].c}>{`Harbour ${fixed(walk.gap[2][0], 2)}`}</T><T x={E - 4} y={128} a="end" c={own[1].c}>{`Meadow ${fixed(walk.gap[2][1], 2)}`}</T></g>}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Way" options={[['names', 'pass names on'], ['averages', 'renew averages']]} value={way} onChange={v => { change(setWay)(v); setPlaying(!calm()); }} />
      <FlowChoice label="Pieces 9 and 10" options={[[true, 'on the table'], [false, 'taken away']]} value={far} onChange={v => { change(setFar)(v); setPlaying(!calm()); }} />
      <FlowSlider name="Round" value={round} min={0} max={last} step={1} onChange={v => { touched(); setPlaying(false); setRound(v); }} />
      <FlowSlider name="Middle piece" value={middle} min={2} max={8} step={0.1} onChange={change(setMiddle)} />
      <Run playing={playing} onPlay={() => { touched(); if (!playing && round === last) setRound(0); setPlaying(!playing); }} onReset={() => { touched(); setPlaying(false); setRound(0); setWay('names'); setFar(true); setMiddle(5); }} />
    </FlowControls>
    <FlowReadout aria-live="off">After round {round} the middle piece is named: <strong>{text}</strong>.</FlowReadout>
  </FlowLab>;
}

const tour = [[8, 8, 8], [8, 8, 8], [1, 1, 1], [4, 4, 4], [8, 3, 1], [0, 8, 0]], ruleNames = { average: 'class average', renewed: 'renewed averages', equal: 'equal totals only' };
export function MixLab() {
  const box = useRef(null), [stop, setStop] = useState(0), [counts, setCounts] = useState(tour[0]), [rule, setRule] = useState('equal'), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useWalk(playing, stop, tour.length - 1, v => { setStop(v); setCounts(tour[v]); }, () => setPlaying(false), 2000);
  const t = tableOf(counts), n = t.Q.length, shapes = ['circle', 'square', 'triangle'];
  return <FlowLab id="gm-mix-lab" label="What lies on the table?">
    <Key items={[...tableNames.map((name, k) => ({ name: `named ${name}`, shape: shapes[k], c: own[k].c })), { name: 'a wrong name, in its colour', shape: 'cross', c: ink.neutral }, { name: 'large and hollow: the known piece', shape: 'square', hollow: true, c: ink.neutral }]} />
    <div ref={box}><Canvas label={`${counts.map((c, k) => `${c} ${tableNames[k]}`).join(', ')}. Right: ${Object.entries(ruleNames).map(([k, name]) => `${name} ${t.right[k]} of ${n}`).join(', ')}.`} height={170} fit max={320}>
      {E => { const b = plot({ x0: 10, x1: E - 10, y0: 8, y1: 114, xs: [0.8, 9.4], ys: [1, 9.2] }); return <g><R x={2} y={2} w={E - 4} h={118} c={ink.faint} r={1} />
        {t.Q.map((p, i) => { const name = t.name[rule][i]; return <Mark key={i} x={b.x(p[0])} y={b.y(p[1])} size={3.4} shape={name === t.truth[i] ? shapes[name] : 'cross'} c={own[name].c} />; })}
        {tableNamed.map((p, k) => <Mark key={k} x={b.x(p[0])} y={b.y(p[1])} size={6} hollow shape={shapes[k]} c={own[k].c} />)}
        {Object.entries(ruleNames).map(([k, name], i) => <g key={k}><T x={4} y={136 + 15 * i} a="start" b={k === rule} c={k === rule ? ink.text : ink.neutral}>{name}</T><T x={E - 4} y={136 + 15 * i} a="end" b={k === rule} c={k === rule ? ink.text : ink.neutral}>{`${t.right[k]} of ${n}`}</T></g>)}</g>; }}
    </Canvas></div>
    <FlowControls>
      {tableNames.map((name, k) => <FlowSlider key={name} name={`Loose pieces of ${name}`} value={counts[k]} min={0} max={8} step={1} onChange={v => { const next = counts.map((c, i) => (i === k ? v : c)); if (next.some(c => c)) { touched(); setPlaying(false); setCounts(next); } }} />)}
      <FlowChoice label="Drawn" options={[['average', 'class average'], ['renewed', 'renewed'], ['equal', 'equal totals']]} value={rule} onChange={v => { touched(); setRule(v); }} />
      <Run playing={playing} onPlay={() => { touched(); if (!playing && stop === tour.length - 1) { setStop(0); setCounts(tour[0]); } setPlaying(!playing); }} onReset={() => { touched(); setPlaying(false); setStop(0); setCounts(tour[0]); setRule('equal'); }} />
    </FlowControls>
    <FlowReadout aria-live="off">With {ruleNames[rule]}: <strong>{t.right[rule]} of {n}</strong> right.</FlowReadout>
  </FlowLab>;
}

const lights = [[4, 0], [4, 1], [4, 2], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [8, 0]];
export function LightLab() {
  const box = useRef(null), [stop, setStop] = useState(0), [state, setState] = useState(lights[0]), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useWalk(playing, stop, lights.length - 1, v => { setStop(v); setState(lights[v]); }, () => setPlaying(false), 1400);
  const [harbour, shift] = state, r = lightOf(harbour, shift), move = next => { touched(); setPlaying(false); setState(next); };
  return <FlowLab id="gm-light-lab" label="Yellow light">
    <Key items={[{ name: 'a question named Harbour', shape: 'circle', c: ink.harbour }, { name: 'a question named Meadow', shape: 'square', c: ink.meadow }, { name: 'a wrong name, in its colour', shape: 'cross', c: ink.neutral }]} />
    <div ref={box}><Canvas label={`${harbour} of 8 questions from Harbour, light ${fixed(shift, 1)}. Right as they are: ${r.right[0]}. Right after taking away the average: ${r.right[1]}.`} height={126} fit max={330}>
      {E => <g>{[['as they are', r.x, lightNamed, r.fixed, [0, 13], 5], ['own averages taken away', r.x.map(v => v - r.average), [-2, 2], r.batch, [-6.5, 6.5], 0]].map(([title, x, known, name, xs, edge], i) => { const y = 34 + i * 62, b = plot({ x0: 8, x1: E - 8, y0: 0, y1: 1, xs, ys: [0, 1] }); return <g key={title}><T x={4} y={y - 21} a="start" c={ink.text}>{title}</T><T x={E - 4} y={y - 21} a="end">{`${r.right[i]} of 8`}</T><L plain c={ink.axis} p={[[4, y + 14], [E - 4, y + 14]]} />
        <L plain c={ink.line} dash="3 3" p={[[b.x(edge), y - 12], [b.x(edge), y + 14]]} />{known.map((v, n) => <Piece key={n} x={b.x(v)} y={y} size={6} solid {...own[n]} />)}
        {x.map((v, k) => <Mark key={k} x={b.x(v)} y={y + 14} size={3.6} shape={name[k] !== r.truth[k] ? 'cross' : name[k] ? 'square' : 'circle'} c={own[name[k]].c} />)}</g>; })}</g>}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Yellow light on the questions" value={shift} min={0} max={4} step={0.1} onChange={v => move([harbour, v])} />
      <FlowSlider name="Questions from Harbour, of 8" value={harbour} min={0} max={8} step={1} onChange={v => move([v, shift])} />
      <Run playing={playing} onPlay={() => { touched(); if (!playing && stop === lights.length - 1) { setStop(0); setState(lights[0]); } setPlaying(!playing); }} onReset={() => { setStop(0); move(lights[0]); }} />
    </FlowControls>
    <FlowReadout aria-live="off">Right as they are: <strong>{r.right[0]} of 8</strong>. After taking away the average: <strong>{r.right[1]} of 8</strong>.</FlowReadout>
  </FlowLab>;
}
