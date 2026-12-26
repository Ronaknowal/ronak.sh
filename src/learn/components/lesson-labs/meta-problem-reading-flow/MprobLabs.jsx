import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink, num } from './MprobShared.jsx';
import { Axes, Cloud, Query, Support, lineKeys, plot } from './MprobFigures.jsx';
import { PAST, START, bestCurve, bestWeight, familyError, groupAt, mixedPeople, mixtureErrors, outerStep, people, personError } from '../../../data/meta-problem-model.js';

/* Labs of the lesson Meta-Learning Problem Formulation. */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
const walks = k => (k === 1 ? 'single walk' : `${k} walks`);

export function LeaningLab() {
  const [spread, setSpread] = useState(1.5), [k, setK] = useState(2);
  const w = bestWeight(k, spread), rows = useMemo(() => people(spread, k).map(([m, q]) => [m, q]), [spread, k]);
  const out = rows.filter(r => r.some(v => v <= 2 || v >= 22)).length, best = familyError(12, w, k, spread);
  return <FlowLab id="mprob-leaning-lab" label="What makes the walks of one person worth more?">
    <Key items={[lineKeys.person, lineKeys.everyone, lineKeys.mix]} />
    <Canvas label={`Sixty people. The best line gives the person the weight ${fixed(w, 2)}.`} height={200} fit max={340}>
      {E => <Cloud E={E} rows={rows} lines={[{ f: m => m, c: ink.walk, dash: '2 4' }, { f: () => 12, c: ink.shared, dash: '7 4' }, { f: m => 12 + w * (m - 12), c: ink.adapted, sw: 2.8 }]} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Spread between people" value={spread} min={0} max={5} step={0.1} onChange={setSpread} format={v => fixed(v, 1)} />
      <FlowSlider name="Timed walks K" value={k} min={1} max={12} step={1} onChange={setK} />
    </FlowControls>
    <FlowReadout>Weight on the person: <strong>{fixed(w, 2)}</strong>. {spread === 0 ? 'All people are alike: believe the family fully.' : `The family counts as ${num(9 / spread ** 2, 1)} walks.`} Avoidable error: mix {fixed(best, 2)}, person {fixed(9 / k, 2)}, everyone {fixed(spread ** 2, 2)}.{out > 0 ? ` ${out} dots lie outside.` : ''}</FlowReadout>
  </FlowLab>;
}

const LAST = 600;
export function LoopsLab() {
  const [scoreOn, setScoreOn] = useState('query'), [trail, setTrail] = useState([START]), [playing, setPlaying] = useState(false);
  const box = useRef(null), seen = useRef(false), now = trail[trail.length - 1];
  useEffect(() => {
    // Starts by itself when it comes into view, unless the reader asked for less motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; setPlaying(true); } }, { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const step = () => setTrail(t => (t[t.length - 1].step >= LAST ? t : [...t, outerStep(t[t.length - 1], scoreOn)]));
  useEffect(() => {
    if (!playing) return undefined;
    if (now.step >= LAST) { setPlaying(false); return undefined; }
    const timer = setTimeout(step, now.step < 5 ? 900 : now.step < 40 ? 160 : 30);
    return () => clearTimeout(timer);
  });
  const restart = kind => { seen.current = true; setScoreOn(kind); setTrail([START]); setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const group = groupAt(now.step).map(i => PAST[i]);
  return <FlowLab id="mprob-loops-lab" label="How do the start and the trust find their places?">
    <Key items={[{ name: 'shared start θ', line: true, dash: '7 4', c: ink.shared }, { name: 'shared trust α', line: true, c: ink.shared }, { name: 'support walk', shape: 'circle', hollow: true, c: ink.walk }, scoreOn === 'query' ? { name: 'scored on: mean of the later walks', shape: 'square', c: ink.walk } : { name: 'scored on: mean of the same two walks', shape: 'cross', c: ink.warn }, { name: 'inner step: from the start to the adapted pace', line: true, c: ink.adapted }]} />
    <div ref={box}><Canvas label={`Outer step ${now.step}. Start ${fixed(now.theta, 2)}, trust ${fixed(now.alpha, 2)}.`} height={222} fit max={340}>
      {E => { const b = plot({ x0: 8, x1: E - 8, y0: 0, y1: 1, xs: [0, 24], ys: [0, 1] }), g = { x0: 30, x1: E - 30, y0: 138, y1: 196 }, c = plot({ ...g, xs: [0, LAST], ys: [0, 1] }); return <g>
        <T x={2} y={10} a="start">four past people, min/km</T>
        <L plain c={ink.shared} sw={2.4} p={[[b.x(now.theta), 15], [b.x(now.theta), 97]]} />
        {group.map(({ support, query }, i) => { const y = 25 + i * 20, m = (support[0] + support[1]) / 2, phi = now.theta - now.alpha * (now.theta - m), target = scoreOn === 'query' ? query.reduce((s, v) => s + v, 0) / 5 : m; return <g key={i}>
          <L plain c="#3a3631" p={[[8, y], [E - 8, y]]} />{support.map((v, j) => <Support key={j} x={b.x(v)} y={y} size={3.4} />)}
          {scoreOn === 'query' ? <Query x={b.x(target)} y={y} size={3.4} /> : <Mark x={b.x(m)} y={y} shape="cross" size={3} c={ink.warn} />}
          <L c={ink.adapted} sw={2.2} p={[[b.x(now.theta), y - 6], [b.x(phi), y - 6]]} head={3.5} /></g>; })}
        {[0, 6, 12, 18, 24].map(v => <T key={v} x={b.x(v) + (v === 24 ? -4 : 0)} y={110}>{v}</T>)}
        <T x={2} y={129} a="start" c={ink.shared}>start θ</T><T x={E - 2} y={129} a="end" c={ink.shared}>trust α</T>
        <L plain c={ink.axis} p={[[g.x0, g.y0], [g.x0, g.y1], [g.x1, g.y1], [g.x1, g.y0]]} />
        {[8, 12].map(v => <T key={v} x={26} y={c.y((v - 6) / 8) + 3.5} a="end">{v}</T>)}{[0, 0.5, 1].map(v => <T key={v} x={g.x1 + 4} y={c.y(v) + 3.5} a="start">{num(v)}</T>)}
        <L plain c={ink.shared} dash="7 4" sw={2.2} p={trail.map(t => [c.x(t.step), c.y((t.theta - 6) / 8)])} /><L plain c={ink.shared} sw={2.2} p={trail.map(t => [c.x(t.step), c.y(t.alpha)])} />
        <T x={(g.x0 + g.x1) / 2} y={211}>outer steps, 0 to 600</T></g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Score on" options={[['query', 'later walks'], ['support', 'the same walks']]} value={scoreOn} onChange={restart} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { seen.current = true; if (now.step >= LAST) restart(scoreOn); else setPlaying(!playing); }}>{playing ? 'Pause' : now.step >= LAST ? 'Play again' : 'Play'}</button><button type="button" disabled={now.step >= LAST} onClick={() => { seen.current = true; setPlaying(false); step(); }}>One step</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">After {now.step} outer {now.step === 1 ? 'step' : 'steps'}: start <strong>{fixed(now.theta, 2)}</strong>, trust <strong>{fixed(now.alpha, 2)}</strong>. Avoidable error on new people {fixed(familyError(now.theta, now.alpha, 2), 2)}; the best possible is 1.50.</FlowReadout>
  </FlowLab>;
}

export function OwnWalkerLab() {
  const [pace, setPace] = useState(9), [k, setK] = useState(2), [held, setHeld] = useState(false);
  const a = held ? 1 / 3 : bestWeight(k), mix = personError(pace, a, k), alone = 9 / k, all = (pace - 12) ** 2, top = 12;
  const word = Math.abs(mix - alone) < 0.005 ? 'level with' : mix < alone ? 'better than' : 'worse than';
  return <FlowLab id="mprob-own-lab" label="For whom is the shared rule bad?">
    <Key items={[lineKeys.person, lineKeys.everyone, { name: 'shared rule', line: true, c: ink.adapted }, { name: 'where the family’s paces lie (shaded)', shape: 'square', c: '#55514a' }]} />
    <Canvas label={`Expected avoidable error against a person’s typical pace. At ${fixed(pace, 1)}: shared rule ${fixed(mix, 2)}, person alone ${fixed(alone, 2)}, everyone ${fixed(all, 2)}.`} height={200} fit max={340}>
      {E => { const g = { x0: 28, x1: E - 8, y0: 23, y1: 166 }, b = plot({ ...g, xs: [4, 20], ys: [0, top] }), curve = f => range(4, 20, 160).map(p => [p, f(p)]).filter(([, v]) => v <= top).map(([p, v]) => [b.x(p), b.y(v)]); return <g>
        <L plain close c="none" fill={ink.muted} o={0.25} p={[[b.x(4), g.y1], ...range(4, 20, 80).map(p => [b.x(p), b.y(3.4 * Math.exp(-((p - 12) ** 2) / 4.5))]), [b.x(20), g.y1]]} />
        <Axes b={b} xs={[4, 8, 12, 16, 20]} ys={[0, 4, 8, 12]} {...g} xName="the person’s typical pace" yName="expected avoidable error" />
        <L plain c={ink.walk} dash="2 4" sw={2.2} p={curve(() => alone)} /><L plain c={ink.shared} dash="7 4" sw={2} p={curve(p => (p - 12) ** 2)} /><L plain c={ink.adapted} sw={2.6} p={curve(p => personError(p, a, k))} />
        <L plain c={ink.line} dash="3 3" p={[[b.x(pace), g.y0], [b.x(pace), g.y1]]} /><Mark x={b.x(pace)} y={b.y(Math.min(top, mix))} hollow={mix > top} c={ink.adapted} size={4} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Typical pace" value={pace} min={4} max={20} step={0.1} onChange={setPace} format={v => fixed(v, 1)} />
      <FlowSlider name="Timed walks K" value={k} min={1} max={12} step={1} onChange={setK} />
      <FlowChoice label="Trust" options={[[false, 'right for K'], [true, 'held at 1/3']]} value={held} onChange={setHeld} />
    </FlowControls>
    <FlowReadout>The shared rule is <strong>{word}</strong> this person’s {walks(k)}: {fixed(mix, 2)} against {fixed(alone, 2)}. Over the whole family: {fixed(familyError(12, a, k), 2)} against {fixed(alone, 2)}.</FlowReadout>
  </FlowLab>;
}

export function RunnersLab() {
  const [r, setR] = useState(6), e = mixtureErrors(r), rows = useMemo(() => mixedPeople(r).map(p => [p.m, p.later, p.runner]), [r]);
  const gap = e.line - e.best;
  return <FlowLab id="mprob-runners-lab" label="When does a straight rule stop being enough?">
    <Key items={[{ name: 'walker', shape: 'circle', c: '#a9a397' }, { name: 'second group', shape: 'triangle', c: '#a9a397' }, { name: 'best line', line: true, dash: '7 4', c: ink.shared }, { name: 'best rule', line: true, c: ink.adapted }]} />
    <Canvas label={`Half the people have typical paces around ${fixed(r, 1)}. Best line ${fixed(e.line, 2)}, best rule ${fixed(e.best, 2)}.`} height={200} fit max={340}>
      {E => <Cloud E={E} rows={rows} size={[-2, 20]} ticks={[0, 6, 12, 18]} lines={[{ f: m => e.centre + e.slope * (m - e.centre), c: ink.shared, dash: '7 4', sw: 2.6 }, { f: m => bestCurve(m, r), c: ink.adapted, sw: 2.6 }]} />}
    </Canvas>
    <FlowControls><FlowSlider name="Average pace of the second group" value={r} min={5} max={12} step={0.1} onChange={setR} format={v => fixed(v, 1)} /></FlowControls>
    <FlowReadout>Avoidable error: best line {fixed(e.line, 2)}, best rule {fixed(e.best, 2)}. {gap < 0.005 ? 'A straight line is enough here.' : <>The bend is worth <strong>{fixed(gap, 2)}</strong>.</>} Each person alone: 4.50.</FlowReadout>
  </FlowLab>;
}
