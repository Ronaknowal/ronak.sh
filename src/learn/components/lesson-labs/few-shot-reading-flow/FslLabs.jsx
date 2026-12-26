import { useEffect, useMemo, useRef, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, Picture, R, T, fixed, ink, num } from './FslShared.jsx';
import { Axes, Example, looks, percent, plot } from './FslFigures.jsx';
import { accuracy, answers, boxInterval, dealCard, mean, plan, spreadOf, uniform } from '../../../data/few-shot-model.js';
import results from '../../../data/few-shot-results.js';

/* Labs of the lesson Few-Shot Learning & N-Way K-Shot Setup. */

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const kinds = [['queries', 'the queries'], ['examples', '+ the examples'], ['signs', '+ the signs']];
const ROW = 40;
const start = (seed, queries) => { const random = uniform(seed), base = dealCard(random, queries); return { random, base, card: base, rows: { queries: [], examples: [], signs: [] } }; };

export function DealLab() {
  const [queries, setQueries] = useState(5), [kind, setKind] = useState('queries'), [seed, setSeed] = useState(11), [game, setGame] = useState(() => start(11, 5)), [playing, setPlaying] = useState(false);
  const box = useRef(null), seen = useRef(false);
  useEffect(() => {
    // Starts by itself when it comes into view, unless the reader asked for less motion.
    if (calm()) return undefined;
    const observer = new IntersectionObserver(rows => { if (rows.some(r => r.isIntersecting) && !seen.current) { seen.current = true; setPlaying(true); } }, { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const deal = what => setGame(g => {
    if (g.rows[what].length >= ROW) return g;
    const keep = what === 'queries' ? { signs: g.base.signs, examples: g.base.examples } : what === 'examples' ? { signs: g.base.signs } : {};
    const card = dealCard(g.random, queries, keep);
    return { ...g, card, rows: { ...g.rows, [what]: [...g.rows[what], accuracy(answers(card))] } };
  });
  const full = kinds.every(([k]) => game.rows[k].length >= ROW);
  useEffect(() => {
    if (!playing) return undefined;
    // Plays the three rows one after the other.
    if (game.rows[kind].length >= ROW) { const next = kinds.find(([k]) => game.rows[k].length < ROW); if (next) setKind(next[0]); else setPlaying(false); return undefined; }
    const timer = setTimeout(() => deal(kind), game.rows[kind].length < 4 ? 700 : 140);
    return () => clearTimeout(timer);
  });
  const again = (nextSeed, q) => { seen.current = true; setSeed(nextSeed); setQueries(q); setKind('queries'); setGame(start(nextSeed, q)); setPlaying(!calm()); };
  const given = useMemo(() => answers(game.card), [game.card]), now = accuracy(given);
  const across = queries === 1 ? 1 : queries === 5 ? 3 : 4;
  return <FlowLab id="fsl-deal-lab" label="What makes the score of a card move?">
    <Key items={[{ name: 'example on the card', shape: 'square', hollow: true, c: ink.support }, { name: 'query given the wrong label', shape: 'cross', c: ink.wrong }]} />
    <div ref={box}><Canvas label={`A card of five signs with ${queries} queries of each. This card scores ${percent(now)}. Below, one row of scores for each kind of new deal.`} height={222} fit max={330}>
      {E => { const size = 28, col = i => 6 + i * ((E - 12 - 40) / 4), small = queries === 1 ? 24 : queries === 5 ? 13 : 9.6, b = plot({ x0: 12, x1: E - 12, y0: 0, y1: 1, xs: [0, 1], ys: [0, 1] }); return <g>
        {game.card.signs.map((s, i) => <g key={i}><Example sign={s} writer={game.card.examples[i]} x={col(i) + 6} y={5} size={size} />
          {game.card.asked[i].map((w, j) => { const x = col(i) + (queries === 1 ? 8 : 0) + (j % across) * (small + 0.6), y = 41 + Math.floor(j / across) * (small + 1.4); return <g key={j}><Picture sign={s} writer={w} x={x} y={y} size={small} />{given[i][j] !== i && <Mark x={x + small / 2} y={y + small / 2} shape="cross" size={small * 0.24} c={ink.wrong} />}</g>; })}</g>)}
        {kinds.map(([k], r) => { const y = 109 + r * 34, values = game.rows[k], tally = {}, tall = Math.max(1, ...Object.values(values.reduce((t, v) => ({ ...t, [v.toFixed(3)]: (t[v.toFixed(3)] ?? 0) + 1 }), {}))), up = Math.min(2.6, 15 / tall); return <g key={k}>
          <T x={4} y={y - 6} a="start" c={k === kind ? ink.support : ink.neutral}>{['new queries', 'new examples, new queries', 'new signs, all new'][r]}</T>
          <L plain c={ink.axis} p={[[b.x(0), y + 16], [b.x(1), y + 16]]} />
          {values.map((v, i) => { const id = v.toFixed(3); tally[id] = (tally[id] ?? 0) + 1; return <C key={i} x={b.x(v)} y={y + 14 - (tally[id] - 1) * up} r={1.7} c={ink.pixels} fill={i === values.length - 1 && k === kind ? ink.support : ink.pixels} sw={0} />; })}
          {values.length > 1 && <L plain sw={2} c={ink.encoder} p={[[b.x(Math.max(0, mean(values) - spreadOf(values))), y + 19], [b.x(Math.min(1, mean(values) + spreadOf(values))), y + 19]]} />}</g>; })}
        {[0, 0.5, 1].map(v => <T key={v} x={b.x(v)} a={v === 0 ? 'start' : v === 1 ? 'end' : 'middle'} y={212}>{percent(v)}</T>)}</g>; }}
    </Canvas></div>
    <FlowControls>
      <FlowChoice label="Deal anew" options={kinds} value={kind} onChange={k => { seen.current = true; setPlaying(false); setKind(k); deal(k); }} />
      <FlowChoice label="Queries of each sign" options={[[1, '1'], [5, '5'], [15, '15']]} value={queries} onChange={q => again(seed, q)} />
      <div className="flow-choice" role="group" aria-label="Run"><button type="button" onClick={() => { seen.current = true; if (full) again(seed, queries); else setPlaying(!playing); }}>{playing ? 'Pause' : full ? 'Play again' : 'Play'}</button><button type="button" onClick={() => again(seed + 1, queries)}>Another first card</button></div>
    </FlowControls>
    <FlowReadout aria-live="off">This card: <strong>{percent(now)}</strong>. Spread of the rows: {kinds.map(([k], i) => `${['queries', 'examples', 'signs'][i]} ${game.rows[k].length > 1 ? fixed(100 * spreadOf(game.rows[k]), 0) : '—'}`).join(', ')} points.</FlowReadout>
  </FlowLab>;
}

export function PlanLab() {
  const [cards, setCards] = useState(100), [queries, setQueries] = useState(15), [rule, setRule] = useState('raw pixels, 1');
  const { parts, spread, half } = plan(results.spread[rule].v, cards, queries), max = 0.048;
  const names = ['which signs', 'which examples', 'which queries'], colours = [ink.support, ink.encoder, ink.pixels];
  return <FlowLab id="fsl-plan-lab" label="More queries, or more cards?">
    <Key items={names.map((name, i) => ({ name, shape: 'square', c: colours[i] }))} />
    <Canvas label={`Variance of one card’s score in three parts, and the interval of the mean of ${cards} cards: plus or minus ${fixed(100 * half, 1)} points.`} height={106} fit max={340}>
      {E => { const b = plot({ x0: 6, x1: E - 6, y0: 0, y1: 1, xs: [0, max], ys: [0, 1] }), c = plot({ x0: 6, x1: E - 6, y0: 0, y1: 1, xs: [-0.16, 0.16], ys: [0, 1] }); let x = 0; return <g>
        <T x={4} y={10} a="start">variance of one card’s score</T>
        <L plain c={ink.axis} p={[[b.x(0), 38], [b.x(max), 38]]} />
        {parts.map((p, i) => { const left = x; x += p; return <R key={i} x={b.x(left)} y={18} w={b.x(left + p) - b.x(left)} h={18} c={ink.ground} sw={1.5} r={0} fill={colours[i]} />; })}
        <T x={4} y={60} a="start">interval of the mean, in points</T>
        <L plain c={ink.axis} p={[[c.x(-0.16), 82], [c.x(0.16), 82]]} />{[-0.15, 0, 0.15].map(v => <T key={v} x={c.x(v)} a={v < 0 ? 'start' : v > 0 ? 'end' : 'middle'} y={99}>{v > 0 ? '+15' : num(100 * v)}</T>)}
        <L plain c={ink.support} sw={5} p={[[c.x(-half), 76], [c.x(half), 76]]} /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Cards" value={cards} min={10} max={1000} step={10} onChange={setCards} />
      <FlowSlider name="Queries of each sign" value={queries} min={1} max={60} step={1} onChange={setQueries} />
      <FlowChoice label="Rule" options={[['raw pixels, 1', 'pixels, 1 shot'], ['raw pixels, 5', 'pixels, mean of 5 shots'], ['stroke directions, 1', 'strokes, 1 shot']]} value={rule} onChange={setRule} />
    </FlowControls>
    <FlowReadout>{(cards * queries * 5).toLocaleString('en-US')} answers. Spread between cards {fixed(100 * spread, 1)} points; the mean is known to <strong>± {fixed(100 * half, 2)}</strong> points.</FlowReadout>
  </FlowLab>;
}

export function WaysShotsLab() {
  const [way, setWay] = useState(5), [shot, setShot] = useState(1), rules = Object.keys(looks);
  const at = (k, n, s = shot) => results.shots[s][k][n - 2];
  return <FlowLab id="fsl-ways-lab" label="How do ways and shots act together?">
    <Key items={[...rules.map(k => ({ ...looks[k], line: true })), { name: 'guessing', line: true, dash: '1 3', c: ink.muted }]} />
    <Canvas label={`Accuracy of the nearest class mean against ways with ${shot} shots. At ${way} ways: ${rules.map(k => `${k} ${percent(at(k, way))}`).join(', ')}, guessing ${percent(1 / way)}.`} height={194} fit max={340}>
      {E => { const g = { x0: 34, x1: E - 10, y0: 18, y1: 158 }, b = plot({ ...g, xs: [2, 20], ys: [0, 1] }), line = f => Array.from({ length: 19 }, (_, i) => [b.x(i + 2), b.y(f(i + 2))]); return <g>
        <Axes b={b} xs={[2, 5, 10, 15, 20]} ys={[0, 0.25, 0.5, 0.75, 1]} {...g} yText={v => percent(v)} xName="ways N" yName="accuracy" />
        <L plain c={ink.line} dash="3 3" p={[[b.x(way), g.y0], [b.x(way), g.y1]]} /><L plain c={ink.muted} dash="1 3" sw={2} p={line(n => 1 / n)} />
        {rules.map(k => <g key={k}><L plain c={looks[k].c} dash={looks[k].dash} sw={2.3} p={line(n => at(k, n))} /><Mark x={b.x(way)} y={b.y(at(k, way))} shape={looks[k].shape} c={looks[k].c} size={3.6} /></g>)}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Ways N" value={way} min={2} max={20} step={1} onChange={setWay} />
      <FlowChoice label="Shots K" options={[[1, '1'], [2, '2'], [5, '5'], [10, '10']]} value={shot} onChange={setShot} />
    </FlowControls>
    <FlowReadout>Nearest class mean, {way} ways, {shot} {shot === 1 ? 'shot' : 'shots'}: raw pixels <strong>{percent(at('raw pixels', way))}</strong>, stroke directions <strong>{percent(at('stroke directions', way))}</strong>, trained encoder <strong>{percent(at('trained encoder', way))}</strong>. Guessing gets {percent(1 / way)}.</FlowReadout>
  </FlowLab>;
}

const SHOWN = 30, average = mean(results.boxes.map(b => b[0]));
export function BoxesLab() {
  const [step, setStep] = useState(6), [target, setTarget] = useState('own'), cards = [50, 100, 200, 300, 400, 500, 600, 1000, 1500, 2000, 3000, 5000][step];
  const n = results.boxes.length, hit = b => { const { middle, half } = boxInterval(b, cards), goal = target === 'own' ? b[0] : (average * n - b[0]) / (n - 1); return Math.abs(middle - goal) < half; };
  const held = results.boxes.filter(hit).length, width = mean(results.boxes.map(b => boxInterval(b, cards).half));
  return <FlowLab id="fsl-boxes-lab" label="What does the interval hold?">
    <Key items={[{ name: 'interval that holds its target', line: true, c: ink.pixels }, { name: 'interval that misses it', line: true, dash: '3 2', c: ink.wrong }, target === 'own' ? { name: 'true mean of this box', shape: 'diamond', c: ink.support } : { name: 'average of all boxes', line: true, c: ink.support }]} />
    <Canvas label={`Intervals of ${SHOWN} boxes after ${cards} cards each. ${held} of all ${n} boxes hold ${target === 'own' ? 'the true mean of their own box' : 'the average of the other boxes'}.`} height={SHOWN * 5.4 + 34} fit max={340}>
      {E => { const b = plot({ x0: 6, x1: E - 6, y0: 0, y1: 1, xs: [0.38, 0.52], ys: [0, 1] }), y1 = SHOWN * 5.4 + 6; return <g>
        {target !== 'own' && <L plain c={ink.support} sw={2} p={[[b.x(average), 2], [b.x(average), y1]]} />}
        {results.boxes.slice(0, SHOWN).map((row, i) => { const { middle, half } = boxInterval(row, cards), y = 6 + i * 5.4, ok = hit(row); return <g key={i}><L plain c={ok ? ink.pixels : ink.wrong} dash={ok ? undefined : '3 2'} sw={2} p={[[b.x(Math.max(0.38, middle - half)), y], [b.x(Math.min(0.52, middle + half)), y]]} />{target === 'own' && <Mark x={b.x(row[0])} y={y} shape="diamond" size={1.7} c={ink.support} />}</g>; })}
        <L plain c={ink.axis} p={[[6, y1], [E - 6, y1]]} />{[0.4, 0.45, 0.5].map(v => <T key={v} x={b.x(v)} y={y1 + 13}>{percent(v)}</T>)}<T x={E / 2} y={y1 + 26}>mean accuracy</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Cards from each box" value={step} min={0} max={11} step={1} onChange={setStep} format={() => cards.toLocaleString('en-US')} />
      <FlowChoice label="Should hold" options={[['own', 'the mean of its own box'], ['all', 'the average of boxes']]} value={target} onChange={setTarget} />
    </FlowControls>
    <FlowReadout>Intervals of ± {fixed(100 * width, 2)} points. <strong>{held} of {n}</strong> hold {target === 'own' ? 'the true mean of their own box' : 'the average of the other boxes'}.</FlowReadout>
    <p className="fsl-caption-note">We dealt 600 cards from each box. For other numbers the lab does not deal again: it scales each box’s error as much as its interval. So the count for “its own box” stays the same.</p>
  </FlowLab>;
}
