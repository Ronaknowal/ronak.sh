import { useEffect, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink } from './EpiShared.jsx';
import { Plane, jars, looks, percent, pinch, plot, simple } from './EpiFigures.jsx';
import { bill, dealSigns, mean, nearChance, pulls, uniform } from '../../../data/episodic-model.js';
import results from '../../../data/episodic-results.js';

/* Labs of the lesson Episodic Training. */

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

const names = ['cumin', 'mustard', 'vanilla', 'caraway'], path = t => { const u = 0.5 - 0.5 * Math.cos(t); return [2.5 + 4.5 * u, 3 + 4.5 * u]; };
export function PullLab() {
  const box = useRef(null), clock = useRef(0), held = useRef(false), plane = useRef(null);
  const [at, setAt] = useState(jars.caraway), [off, setOff] = useState([]), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => { clock.current += 0.03; setAt(path(clock.current)); }, 50);
    return () => clearInterval(timer);
  }, [playing]);
  const place = { ...jars, caraway: at }, on = names.filter(n => !off.includes(n)), r = pulls(on.map(name => ({ name, at: place[name] })), pinch), share = Object.fromEntries(on.map((n, i) => [n, Math.hypot(...r.pull[i])]));
  const move = next => { touched(); setPlaying(false); setAt(next); };
  const point = (x, y, event) => {
    const { x0, x1, y0, y1 } = plane.current, spot = [(x - x0) / (x1 - x0) * 10.6 - 0.6, (y1 - y) / (y1 - y0) * 11.6 - 1.6];
    if (event.type === 'pointerdown' && Math.hypot(spot[0] - at[0], spot[1] - at[1]) < 1.6) { held.current = true; event.currentTarget.setPointerCapture(event.pointerId); }
    if (event.type === 'pointerup' || event.type === 'pointercancel') held.current = false;
    if (held.current) move(spot.map(v => Math.round(10 * Math.max(0, Math.min(10, v))) / 10));
  };
  const say = n => (off.includes(n) ? 'not in the sum' : fixed(share[n], 3));
  return <FlowLab id="epi-pull-lab" label="Who pulls on the pinch?">
    <Key items={[{ name: 'the pinch of cumin', shape: 'diamond', c: ink.text }, { name: 'pull of one rival', line: true, c: ink.pull }]} />
    <div ref={box}><Canvas label={`The pinch among the jars. Caraway stands at sharpness ${fixed(at[0], 1)}, sweetness ${fixed(at[1], 1)}. Pulls: mustard ${say('mustard')}, vanilla ${say('vanilla')}, caraway ${say('caraway')}. Loss ${fixed(r.loss, 3)}.`} height={194} fit max={320} onPoint={point}>
      {E => { const g = { x0: 16, x1: E - 12, y0: 20, y1: 174 }, b = plot({ ...g, xs: [-0.6, 10], ys: [-1.6, 10] }); plane.current = g; return <g><R x={0} y={0} w={E} h={194} c="none" sw={0} fill={ink.ground} /><L plain c={ink.axis} p={[[16, 20], [16, 174], [E - 12, 174]]} />
        <T x={E - 12} y={188} a="end">sharpness →</T><T x={8} y={11} a="start">↑ sweetness</T><Plane b={b} names={names} at={place} off={off} long={36} title={false} /></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Caraway’s sharpness" value={Math.round(10 * at[0]) / 10} min={0} max={10} step={0.1} onChange={v => move([v, at[1]])} />
      <FlowSlider name="Caraway’s sweetness" value={Math.round(10 * at[1]) / 10} min={0} max={10} step={0.1} onChange={v => move([at[0], v])} />
      <div className="flow-choice" role="group" aria-label="On the card"><span className="flow-choice-label">On the card</span>{names.slice(1).map(n => <button key={n} type="button" aria-pressed={!off.includes(n)} onClick={() => { touched(); setOff(off.includes(n) ? off.filter(m => m !== n) : [...off, n]); }}>{n}</button>)}</div>
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { touched(); setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button><button type="button" onClick={() => { move(jars.caraway); clock.current = 0; setOff([]); }}>Reset</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">Pull of mustard {say('mustard')}, vanilla {say('vanilla')}, caraway <strong>{say('caraway')}</strong>. Loss {fixed(r.loss, 3)}.</FlowReadout>
  </FlowLab>;
}

export function DealLab() {
  const box = useRef(null), [ways, setWays] = useState(5), [shots, setShots] = useState(1), [queries, setQueries] = useState(7), [near, setNear] = useState(3), [seed, setSeed] = useState(1), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  const b = bill(ways, shots, queries), fresh = (w, k, q, n, s) => { const random = uniform(s), { cards } = bill(w, k, q), now = dealSigns(random, cards, w, n), all = now.flat(); return { random, now, hit: all.filter(Boolean).length, met: all.length, deals: 1 }; };
  const [run, setRun] = useState(() => fresh(5, 1, 7, 3, 1));
  const change = part => { const next = { ways, shots, queries, near, seed, ...part }; touched(); setWays(next.ways); setShots(next.shots); setQueries(next.queries); setNear(next.near); setSeed(next.seed); setRun(fresh(next.ways, next.shots, next.queries, next.near, next.seed)); if (!calm()) setPlaying(true); };
  useEffect(() => {
    if (!playing) return undefined;
    if (run.deals >= 200) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setRun(r => { const now = dealSigns(r.random, b.cards, ways, near), all = now.flat(); return { ...r, now, hit: r.hit + all.filter(Boolean).length, met: r.met + all.length, deals: r.deals + 1 }; }), run.deals < 4 ? 900 : 160);
    return () => clearTimeout(timer);
  });
  const each = shots + queries, cells = Array.from({ length: 120 }, (_, i) => { const card = Math.floor(i / (ways * each)), inside = i % (ways * each); return card >= b.cards ? null : { card, support: inside % each < shots, hot: run.now[card]?.[Math.floor(inside / each)] }; });
  const chance = nearChance(ways, near), share = run.met ? run.hit / run.met : 0;
  return <FlowLab id="epi-deal-lab" label="What do 120 drawings buy?">
    <Key items={[{ name: 'example', shape: 'square', hollow: true, c: ink.cards }, { name: 'judged', shape: 'square', c: ink.simple }, { name: 'judged, and a near sign is a rival', shape: 'square', c: ink.pull }, { name: 'left over', shape: 'cross', c: ink.axis }]} />
    <div ref={box}><Canvas label={`${b.cards} ${b.cards === 1 ? 'card' : 'cards'} with ${ways} ways, ${shots} ${shots === 1 ? 'example' : 'examples'} and ${queries} ${queries === 1 ? 'query' : 'queries'} of each sign. ${b.judged} drawings are judged, each against ${b.rivals} ${b.rivals === 1 ? 'rival' : 'rivals'}; ${b.left} are left over. A near rival turns up for ${percent(chance, 1)} of the signs.`} height={114} fit={3.3} max={320}>
      {E => { const w = (E - 8) / 20; return <g>{cells.map((c, i) => { const x = 4 + (i % 20) * w, y = 4 + Math.floor(i / 20) * 13; return c ? <g key={i}><R x={x + 1.2} y={y} w={w - 2.6} h={9} r={0} sw={1.6} c={c.support ? ink.cards : 'none'} fill={c.support ? ink.ground : c.hot ? ink.pull : ink.simple} />{i % (ways * each) === 0 && <L plain c={ink.text} sw={2.2} p={[[x - 0.3, y - 2], [x - 0.3, y + 11]]} />}</g> : <Mark key={i} x={x + w / 2} y={y + 4.5} shape="cross" size={2.4} c={ink.axis} />; })}
        <L plain c={ink.axis} sw={6} p={[[4, 91], [E - 4, 91]]} /><L plain c={ink.pull} sw={6} p={[[4, 91], [4 + Math.max(0.5, share * (E - 8)), 91]]} /><L plain c={ink.text} sw={2} p={[[4 + chance * (E - 8), 84], [4 + chance * (E - 8), 98]]} /><T x={4} y={111} a="start">signs with a near rival: 0 to 100%</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowSlider name="Ways N" value={ways} min={2} max={60} step={1} onChange={v => { const most = Math.floor(120 / v); const k = Math.min(shots, most - 1), q = Math.min(queries, most - k); change({ ways: v, shots: k, queries: q }); }} />
      <FlowSlider name="Examples K" value={shots} min={1} max={10} step={1} onChange={v => { const k = Math.min(v, Math.floor(120 / ways) - 1); change({ shots: k, queries: Math.min(queries, Math.floor(120 / ways) - k) }); }} />
      <FlowSlider name="Queries Q of each sign" value={queries} min={1} max={15} step={1} onChange={v => change({ queries: Math.min(v, Math.floor(120 / ways) - shots) })} />
      <FlowSlider name="Near signs of each sign" value={near} min={1} max={20} step={1} onChange={v => change({ near: v })} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { touched(); if (run.deals >= 200) change({ seed: seed + 1 }); else setPlaying(!playing); }}>{playing ? 'Pause' : run.deals >= 200 ? 'Deal again' : 'Play'}</button><button type="button" onClick={() => change({ ways: 5, shots: 1, queries: 7, near: 3, seed: 1 })}>Reset</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">{b.cards} {b.cards === 1 ? 'card' : 'cards'}, <strong>{b.judged} judged</strong>, {b.rivals} {b.rivals === 1 ? 'rival' : 'rivals'} each, {b.left} left over. Near rival: <strong>{percent(chance, 1)}</strong> expected, {percent(share, 1)} after {run.deals} {run.deals === 1 ? 'deal' : 'deals'}.</FlowReadout>
  </FlowLab>;
}

const conditions = [['bare', 'bare'], ['tuned', 'tuned'], ['long', '3 × the steps'], ['more', '100 writers, bare']], exams = [['20-way 1-shot', '20-way 1-shot'], ['5-way 1-shot', '5-way 1-shot'], ['20-way 5-shot', '20-way 5-shot'], ['new writers, 20-way 1-shot', 'new writers']];
export function FightLab() {
  const box = useRef(null), [which, setWhich] = useState('bare'), [exam, setExam] = useState('20-way 1-shot'), [playing, setPlaying] = useState(false), touched = useStart(box, () => setPlaying(true));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => { const i = conditions.findIndex(([c]) => c === which); if (i < conditions.length - 1) setWhich(conditions[i + 1][0]); else { setWhich('bare'); setPlaying(false); } }, 1900);
    return () => clearTimeout(timer);
  }, [playing, which]);
  const keys = Object.keys(looks), runs = results.runs[which], floors = Object.keys(simple).filter(k => results.floors[k][exam]);
  const every = conditions.flatMap(([c]) => keys.flatMap(k => results.runs[c][k][exam])).concat(floors.flatMap(k => results.floors[k][exam])), xs = [Math.floor(20 * Math.min(...every)) / 20, Math.ceil(20 * Math.max(...every)) / 20];
  const step = xs[1] - xs[0] > 0.3 ? 0.1 : 0.05, ticks = Array.from({ length: 12 }, (_, i) => Math.ceil(xs[0] / step - 1e-9) * step + i * step).filter(v => v <= xs[1] + 1e-9);
  const [m, h] = results.gaps[which][exam], wins = runs['5-way'][exam].filter((v, i) => v > runs.names[exam][i]).length;
  const known = which === 'more' && exam.startsWith('new writers');
  return <FlowLab id="epi-fight-lab" label="Twelve worlds, three ways to train">
    <Key items={Object.values(simple).map(({ name }, i) => ({ name, shape: 'diamond', hollow: i === 0, c: ink.simple }))} />
    <div ref={box}><Canvas label={`${conditions.find(([c]) => c === which)[1]}, exam ${exam}. ${keys.map(k => `${looks[k].short} ${percent(mean(runs[k][exam]), 1)}`).join(', ')}.`} height={148} fit max={330}>
      {E => { const b = plot({ x0: 12, x1: E - 14, y0: 0, y1: 1, xs, ys: [0, 1] }); return <g>
        {ticks.map(v => <g key={v}>{keys.map((k, i) => <L key={k} plain c="#4a4640" p={[[b.x(v), 23 + i * 34], [b.x(v), 31 + i * 34]]} />)}<T x={b.x(v)} y={128}>{percent(v)}</T></g>)}<L plain c={ink.axis} p={[[12, 112], [E - 14, 112]]} /><T x={E / 2} y={143}>accuracy</T>
        {floors.map((k, i) => { const x = b.x(mean(results.floors[k][exam])); return <Mark key={k} x={x} y={106} shape="diamond" hollow={i === 0} size={3} c={ink.simple} />; })}
        {keys.map((k, i) => { const y = 27 + i * 34, look = looks[k]; return <g key={k}><T x={12} y={y - 11} a="start">{look.name}</T>{runs[k][exam].map((v, j) => <C key={j} x={b.x(v)} y={y} r={1.8} c={look.c} fill={ink.ground} sw={1.3} />)}<Mark x={b.x(mean(runs[k][exam]))} y={y} size={4.2} {...look} /></g>; })}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Training" options={conditions} value={which} onChange={v => { touched(); setPlaying(false); setWhich(v); }} />
      <FlowChoice label="Exam" options={exams} value={exam} onChange={v => { touched(); setExam(v); }} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { touched(); setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">5-way cards minus classifier: <strong>{m > 0 ? '+' : ''}{fixed(100 * m, 1)} ± {fixed(100 * h, 1)}</strong> points; ahead in {wins} of {runs.names[exam].length} worlds.{known && ' These writers also drew for this training.'}</FlowReadout>
  </FlowLab>;
}
