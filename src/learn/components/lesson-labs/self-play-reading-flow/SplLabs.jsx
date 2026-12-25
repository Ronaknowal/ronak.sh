import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './SplShared.jsx';
import { Board, GapPlot, LanesPlot, boardKey } from './SplFigures.jsx';
import { PLANS, WIN, climb, expected, modes, planName as plainName, play, pools, population, rate, worlds } from '../../../data/self-play-model.js';

const nb = text => text.replaceAll('-', '\u2011'), planName = plan => nb(plainName(plan));
/* Labs of the self-play lesson. Everything is computed in the page. */

export function EveningsLab() {
  const [world, setWorld] = useState('circle'), [whom, setWhom] = useState('all'), [now, setNow] = useState(10);
  const run = useMemo(() => play(worlds[world].win, 60, whom), [world, whom]);
  const names = worlds[world].plans.map(planName), counts = names.map((_, j) => run.used.slice(0, now).filter(k => k === j).length);
  const used = names.flatMap((n, j) => (counts[j] ? [[n, counts[j]]] : [])).sort((a, b) => b[1] - a[1]);
  return <FlowLab id="spl-evenings-lab" label="Does the camp improve?">
    <Canvas label={`Gap over 60 evenings. On evening ${now} the newest plan has gap ${fixed(run.last[now - 1], 3)} and the average of all plans so far ${fixed(run.average[now - 1], 3)}.`} height={154} max={290}>
      {GapPlot({ last: run.last, average: run.average, scale: world === 'double' ? 2 : 1, now })}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Evening" value={now} onChange={setNow} min={1} max={60} step={1} format={v => String(v)} />
      <FlowChoice label="Answer" value={whom} onChange={setWhom} options={[['present', 'yesterday'], ['half', 'the later half'], ['all', 'every old plan']]} />
      <FlowChoice label="Plans" value={world} onChange={setWorld} options={[['circle', 'the circle'], ['double', 'one win counts double'], ['all', 'all 21'], ['ranked', '5-0-0 and 2-2-1']]} />
    </FlowControls>
    <FlowReadout>On evening {now} the camp uses <strong>{names[run.used[now - 1]]}</strong>, whose gap is {fixed(run.last[now - 1], 3)}. The average of all {now} plans has a gap of <strong>{fixed(run.average[now - 1], 3)}</strong>. Used most: {used.slice(0, 3).map(([n, c]) => `${n} (${c})`).join(', ')}. Among equally good answers the lab takes the first in its list{world === 'all' && whom === 'present' ? '; with ties drawn at random this average ends much lower (section 5)' : ''}.</FlowReadout>
    <Key items={[{ name: 'the newest plan', line: true, dash: '5 4', c: ink.ours }, { name: 'the average of all plans so far', line: true, c: ink.pool }]} />
  </FlowLab>;
}

export function RatingLab() {
  const [pool, setPool] = useState('circle'), [copies, setCopies] = useState(1);
  const rating = useMemo(() => rate(pool, copies), [pool, copies]), { names, score } = pools[pool];
  const there = rating.map((v, i) => [names[i], v]).filter(([, v]) => v !== null), look = [[ink.ours, 'circle'], [ink.theirs, 'square'], [ink.pool, 'triangle'], [ink.muted, 'diamond']];
  const pairs = [[0, 1], [1, 2], [2, 0]];
  return <FlowLab id="spl-rating-lab" label="What does the rating say about the next match?">
    <Canvas label={`Fitted ratings: ${there.map(([n, v]) => `${n} ${fixed(v, 0)}`).join(', ')}.`} height={150} max={290}>
      {E => { const x0 = 8, x1 = E - 8, xs = v => x0 + (v + 700) / 1400 * (x1 - x0); return <g>
        {there.map(([n, v], i) => <g key={n}><T x={x0} y={i * 25 + 14} a="start" c={look[i][0]}>{n}</T><L plain c="#3d3932" p={[[xs(-440), i * 25 + 10], [x1, i * 25 + 10]]} /><Mark x={xs(Math.max(-430, v))} y={i * 25 + 10} c={look[i][0]} shape={look[i][1]} /></g>)}
        <L plain c={ink.axis} p={[[xs(-440), 112], [x1, 112]]} />{[-400, 0, 400].map(v => <g key={v}><L plain c={ink.axis} p={[[xs(v), 112], [xs(v), 116]]} /><T x={xs(v)} y={128} c={ink.muted}>{fixed(v, 0)}</T></g>)}<T x={x1} y={142} a="end" c={ink.muted}>rating, average of those shown = 0</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Copies of the weak player" value={copies} onChange={setCopies} min={0} max={20} step={1} format={v => String(v)} />
      <FlowChoice label="Pool" value={pool} onChange={setPool} options={[['circle', 'the circle and 5-0-0'], ['ranked', 'three players who rank']]} />
    </FlowControls>
    <FlowReadout>{pairs.map(([i, j], k) => <span key={k}>{nb(names[i])} against {nb(names[j])}: the ratings expect <strong>{fixed(expected(rating[i], rating[j]), 2)}</strong>, the true score is {fixed(score[i][j], score[i][j] % 1 ? 2 : 0)}{k < 2 ? '. ' : '.'}</span>)}</FlowReadout>
  </FlowLab>;
}

const index = n => PLANS.findIndex(p => plainName(p) === n);
const beatsOf = main => PLANS.flatMap((_, i) => (WIN[i][main] > 0 ? [i] : []));
export function ExploiterLab() {
  const [main, setMain] = useState(index('2-2-1')), [start, setStart] = useState(index('5-0-0'));
  const path = useMemo(() => climb(start, main), [start, main]), result = WIN[path.at(-1)][main];
  const starts = useMemo(() => PLANS.filter((_, s) => WIN[climb(s, main).at(-1)][main] > 0).length, [main]);
  return <FlowLab id="spl-exploiter-lab" label="Who can find the hole?">
    <Canvas label={`Board of 21 plans. Main player at ${planName(PLANS[main])}, exploiter walks ${path.map(i => planName(PLANS[i])).join(', then ')}.`} height={214} max={260}>
      {E => <Board E={E} main={main} path={path} beats={beatsOf(main)} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Main player’s plan" value={main} onChange={setMain} min={0} max={20} step={1} format={v => planName(PLANS[v])} />
      <FlowSlider name="Exploiter starts at" value={start} onChange={setStart} min={0} max={20} step={1} format={v => planName(PLANS[v])} />
    </FlowControls>
    <FlowReadout>The exploiter {path.length > 1 ? <>goes from {path.map(i => planName(PLANS[i])).join(' to ')}</> : <>stays at {planName(PLANS[start])}</>} and <strong>{result > 0 ? 'wins' : result < 0 ? 'loses' : 'draws'}</strong> against {planName(PLANS[main])}. {starts} of the 21 starts find a winning plan.</FlowReadout>
    <Key items={boardKey} />
  </FlowLab>;
}

export function CopyLab() {
  const [mode, setMode] = useState('change'), [n, setN] = useState(8), [every, setEvery] = useState(10), [seed, setSeed] = useState(3);
  const result = useMemo(() => population(mode, n, every, seed), [mode, n, every, seed]);
  const p = v => (v < 0.001 ? fixed(v, 5) : fixed(v, 4));
  return <FlowLab id="spl-copy-lab" label="What did the population pay for?">
    <Canvas label={`Step sizes of ${n} learners over 200 steps. Copied: ${modes[mode]}. Best loss ${p(result.losses[result.best])}.`} height={174} max={290}>
      {LanesPlot({ result })}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Copy" value={mode} onChange={setMode} options={Object.entries(modes)} />
      <FlowSlider name="Learners" value={n} onChange={setN} min={2} max={16} step={1} format={v => String(v)} />
      <FlowSlider name="Copy every … steps" value={every} onChange={setEvery} min={5} max={50} step={5} format={v => String(v)} />
      <FlowSlider name="Draw of the noise" value={seed} onChange={setSeed} min={1} max={30} step={1} format={v => String(v)} />
    </FlowControls>
    <FlowReadout>Best loss at the end: <strong>{p(result.losses[result.best])}</strong>, paid with {(n * 200).toLocaleString('en-US')} steps and {result.copies.length} copies. The same history of step sizes in one new run of 200 steps: <strong>{p(result.again)}</strong>. This is one draw.</FlowReadout>
    <Key items={[{ name: 'one learner', line: true, c: ink.muted }, { name: 'the history behind the winner', line: true, c: ink.ours }]} />
  </FlowLab>;
}
