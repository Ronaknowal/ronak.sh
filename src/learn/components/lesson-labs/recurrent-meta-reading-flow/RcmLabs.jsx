import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, fixed, ink, signed } from './RcmShared.jsx';
import { Meal, mealKey } from './RcmFigures.jsx';
import { FISH_CATS, family, hide, lookAhead, oneLine, ucb, watch } from '../../../data/recurrent-meta-model.js';
import network from '../../../data/recurrent-meta-network.js';

/* Labs of the lesson Recurrent Meta-Learners. */

const word = v => (v ? 'fish' : 'dry food');

export function TestLab() {
  const [lovers, setLovers] = useState(33), [dry, setDry] = useState(0.6), [meals, setMeals] = useState(3);
  const share = lovers === 33 ? 1 / 3 : lovers / 100, cats = family(share, dry), [d, f] = lookAhead(cats, [0, 0, 0, 0], meals);
  const eaten = share * 0.95 + (1 - share) * 0.05, next = (share * 0.95 ** 2 + (1 - share) * 0.05 ** 2) / eaten, cost = dry - eaten, gain = eaten * (next - dry);
  const first = f - d, most = 20;
  const gaps = useMemo(() => Array.from({ length: most }, (_, i) => { const [a, b] = lookAhead(cats, [0, 0, 0, 0], i + 1); return b - a; }), [lovers, dry]);
  const top = Math.max(0.6, ...gaps.map(Math.abs));
  const from = gaps.findIndex(v => v > 1e-9) + 1;
  return <FlowLab id="rcm-test-lab" label="From how many meals on does it pay to offer fish first?">
    <Canvas label={`Gain of offering fish first, for stays of 1 to 20 meals. At ${meals} meals: ${signed(first, 3)} meals.`} height={134} fit max={350}>
      {E => { const w = (E - 40) / most, mid = 70, k = 48 / top; return <g>
        <T x={2} y={10} a="start">meals won by fish first</T><T x={32} y={mid + 3.5} a="end">0</T><T x={32} y={mid - 48 + 7} a="end">{`+${fixed(top, 1)}`}</T><T x={32} y={mid + 48} a="end">{`−${fixed(top, 1)}`}</T>
        {gaps.map((v, i) => <R key={i} x={37 + w * i} y={v > 0 ? mid - k * v : mid} w={w - 1.5} h={k * Math.abs(v)} c={i + 1 === meals ? ink.text : 'none'} sw={2} r={0} fill={v > 0 ? ink.fish : ink.dry} />)}
        <L plain c={ink.line} p={[[36, mid], [E - 2, mid]]} /><T x={38 + w * (meals - 0.5)} y={131}>{meals}</T>{meals < 12 ? <T x={E - 2} y={131} a="end">length of stay</T> : <T x={37} y={131} a="start">length of stay</T>}</g>; }}
    </Canvas>
    <Key items={[{ name: 'fish first is better', shape: 'square', c: ink.fish }, { name: 'dry first is better', shape: 'square', c: ink.dry }]} />
    <FlowControls>
      <FlowSlider name="Length of the stay" value={meals} min={1} max={20} step={1} onChange={setMeals} />
      <FlowSlider name="Cats that love fish" value={lovers} min={3} max={60} step={3} onChange={setLovers} format={v => (v === 33 ? '1 in 3' : `${v}%`)} />
      <FlowSlider name="Dry food is eaten" value={dry} min={0.3} max={0.9} step={0.05} onChange={setDry} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Over {meals} {meals === 1 ? 'meal' : 'meals'}, the best plan starts with <strong>{first > 1e-9 ? 'fish' : Math.abs(first) <= 1e-9 ? 'either bowl' : 'dry food'}</strong>. {cost > 1e-9 ? <>The first fish costs {fixed(cost, 3)} meals. {gain > 0 ? <>If you know after it what to offer, each later meal brings {fixed(gain, 4)} on average.</> : <>Even an eaten fish does not make fish better than dry at the next meal.</>}</> : <>Fish is at least as good as dry already at the first meal.</>} {from ? `Fish first pays from ${from} ${from === 1 ? 'meal' : 'meals'} on.` : 'Fish first does not pay in any stay up to 20 meals.'}</FlowReadout>
  </FlowLab>;
}

export function CatLab() {
  const [meals, setMeals] = useState([[1, 1], [1, 0]]), [emptied, setEmptied] = useState(false);
  const now = watch(network, meals, emptied), counts = [[0, 1], [0, 0], [1, 1], [1, 0]].map(([b, e]) => meals.filter(m => m[0] === b && m[1] === e).length);
  const left = 20 - meals.length, [d, f] = lookAhead(FISH_CATS, counts, left), wide = ucb(counts, 0.15), offer = now.fish > 0.5 ? 1 : 0;
  const add = (b, e) => () => left && setMeals([...meals, [b, e]]);
  const tie = Math.abs(f - d) < 5e-4;
  return <FlowLab id="rcm-cat-lab" label="You play the cat. What does the network offer next?">
    <Canvas label={`${meals.length} meals so far. The network’s memory: 32 numbers. It offers ${word(offer)} next, chance of fish ${fixed(now.fish, 2)}.`} height={148} fit max={350}>
      {E => { const w = Math.min(17, (E - 4) / 10), bar = (E - 4) / 32; return <g>
        <T x={2} y={10} a="start">this cat, meal by meal</T>
        {Array.from({ length: 20 }, (_, i) => { const x = 2 + w * 1.3 * (i % 10) * Math.min(1, (E - 4) / (13 * w)), y = 17 + 19 * Math.floor(i / 10); return meals[i] ? <Meal key={i} x={x} y={y} w={14} bowl={meals[i][0]} eaten={meals[i][1]} /> : <R key={i} x={x} y={y} w={14} h={14} c="#3a3631" />; })}
        <T x={2} y={70} a="start" c={ink.net}>memory: 32 numbers, −1 to 1</T>
        <L plain c={ink.axis} p={[[2, 98], [E - 2, 98]]} />{now.memory.map((v, i) => <R key={i} x={2 + bar * i} y={v > 0 ? 98 - 21 * v : 98} w={bar - 1} h={21 * Math.abs(v)} c="none" r={0} fill={ink.net} />)}
        <T x={2} y={138} a="start">{`chance of fish`}</T><R x={98} y={129} w={E - 140} h={11} c={ink.line} r={0} /><R x={98} y={129} w={(E - 140) * now.fish} h={11} c="none" r={0} fill={ink.fish} /><T x={E - 2} y={138} a="end" c={ink.text}>{fixed(now.fish, 2)}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'fish', shape: 'square', c: ink.fish }, { name: 'dry food', shape: 'square', c: ink.dry }, ...mealKey]} />
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Next meal"><span className="flow-choice-label">Next meal</span>
        {[[1, 1, 'fish, eaten'], [1, 0, 'fish, refused'], [0, 1, 'dry, eaten'], [0, 0, 'dry, refused']].map(([b, e, name]) => <button key={name} type="button" disabled={!left} onClick={add(b, e)}>{name}</button>)}</div>
      <div className="flow-choice" role="group" aria-label="Go back"><button type="button" disabled={!meals.length} onClick={() => setMeals(meals.slice(0, -1))}>one meal back</button><button type="button" disabled={!meals.length} onClick={() => setMeals([])}>new cat</button></div>
      <FlowChoice label="Memory" options={[[false, 'kept'], [true, 'emptied at every meal']]} value={emptied} onChange={setEmptied} />
    </FlowControls>
    <FlowReadout>{left ? <>The network offers <strong>{word(offer)}</strong>. The one-line rule: <strong>{word(oneLine(counts))}</strong>. The best plan: <strong>{tie ? 'both bowls are worth nearly the same' : word(f > d)}</strong> (still to come: {fixed(f, 2)} meals with fish next, {fixed(d, 2)} with dry). UCB: <strong>{Math.abs(wide[1] - wide[0]) < 1e-12 ? 'either bowl' : word(wide[1] > wide[0])}</strong>.</> : <>The stay is over: twenty meals. Press “new cat”.</>} The 3,651 weights are the same at every meal.</FlowReadout>
  </FlowLab>;
}

const modes = { stay: 'for the next cat', day: 'every morning', look: 'after every look' };
export function WipeLab() {
  const [mode, setMode] = useState('day'), [seed, setSeed] = useState(4), days = 5;
  const run = hide(seed, mode, days), per = Array.from({ length: days }, (_, d) => run.looks.filter(l => l.day === d + 1));
  const means = useMemo(() => { const sum = Array(days).fill(0); for (let s = 1; s <= 2000; s++) hide(s, mode, days).looks.forEach(l => { sum[l.day - 1]++; }); return sum.map(v => v / 2000); }, [mode]);
  const shown = 8;
  return <FlowLab id="rcm-wipe-lab" label="When may the memory be emptied?">
    <Canvas label={per.map((d, i) => `Day ${i + 1}: rooms ${d.map(l => l.look + 1).join(', ')}`).join('. ')} height={136} fit max={350}>
      {E => { const s = Math.min(20, (E - 100) / shown); return <g>
        <T x={2} y={10} a="start">day</T><T x={40} y={10} a="start">rooms looked into</T><T x={E - 2} y={10} a="end">mean</T>
        {per.map((day, i) => <g key={i}><T x={12} y={33 + 23 * i}>{i + 1}</T>
          {day.slice(0, shown).map((l, j) => <g key={j}><R x={40 + s * j} y={21 + 23 * i} w={s - 3} h={17} c={l.found ? ink.text : ink.axis} fill={l.found ? ink.text : 'none'} o={0.25} /><T x={40 + s * j + (s - 3) / 2} y={33 + 23 * i} c={l.found ? ink.text : ink.muted}>{l.look + 1}</T></g>)}
          {day.length > shown && <T x={42 + s * shown} y={33 + 23 * i} a="start">…</T>}
          <T x={E - 2} y={33 + 23 * i} a="end" c={ink.text}>{fixed(means[i], 1)}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'the cat was here', shape: 'square', c: ink.text }, { name: 'wrong room', shape: 'square', c: ink.axis, hollow: true }]} />
    <FlowControls>
      <FlowChoice label="Empty the memory" options={Object.entries(modes)} value={mode} onChange={setMode} />
      <div className="flow-choice" role="group" aria-label="Another cat"><button type="button" onClick={() => setSeed(seed + 1)}>another cat</button></div>
    </FlowControls>
    <FlowReadout>This cat hides in room {run.room + 1}. Looks on days 1 to 5: <strong>{per.map(d => d.length).join(', ')}</strong>. The right column is the mean over 2,000 cats: {fixed(means[0], 1)} on day 1, {fixed(means[4], 1)} on day 5.</FlowReadout>
  </FlowLab>;
}
