import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink } from './PgmShared.jsx';
import { Hill, patternColours, signed } from './PgmFigures.jsx';
import { bonusRuns, corridors, patternEstimates, patternSlope, restPoint, rewardSets } from '../../../data/policy-gradients-model.js';

/* Labs of the policy gradient lesson. */

const sizes = [1, 3, 10, 30, 100, 300, 1000];
const count = n => (n === 1000 ? '1,000' : String(n));
export function DrawsLab() {
  const [at, setAt] = useState(0), [set, setSet] = useState('basic'), [seed, setSeed] = useState(1);
  const draws = sizes[at], rewards = rewardSets[set], { slope, spread, J } = patternSlope(rewards);
  const clouds = useMemo(() => patternEstimates(rewards, draws, seed), [rewards, draws, seed]);
  const reach = Math.max(1, ...clouds.flat().map(Math.abs), ...slope.map(Math.abs)) * 1.05;
  const bins = 61, piles = slope.map((_, k) => { const n = Array(bins).fill(0); clouds.forEach(e => { n[Math.min(bins - 1, Math.floor((e[k] + reach) / (2 * reach) * bins))]++; }); return n; });
  const rightSign = clouds.filter(e => e[2] > 0).length;
  return <FlowLab id="pgm-draws-lab" label="How many draws make a usable direction?">
    <Canvas label={`200 estimates of the slope, each the average of ${draws} draws. ${slope.map((s, k) => `Logit ${k + 1}: exact ${signed(s, 2)}, spread ${fixed(spread[k] / Math.sqrt(draws), 2)}`).join('. ')}.`} height={170} max={330}>
      {E => { const mid = E / 2, k = (E / 2 - 8) / reach; return <g>
        <L plain c={ink.axis} p={[[mid, 2], [mid, 140]]} />
        {slope.map((s, i) => { const y = 16 + i * 44; return <g key={i}><T x={2} y={y - 5} a="start" c={patternColours[i]} b>logit {i + 1}</T><T x={E - 2} y={y - 5} a="end">{`exact ${signed(s, 2)}`}</T>
          {piles[i].map((n, j) => { const w = 2 * reach * k / bins, h = 24 * n / Math.max(...piles[i]); return n > 0 && <R key={j} x={mid - reach * k + j * w} y={y + 25 - h} w={w} h={h} r={0} sw={0.8} c={patternColours[i]} fill={patternColours[i]} o={0.55} />; })}
          <L plain sw={2.4} c={ink.text} p={[[mid + s * k, y + 1], [mid + s * k, y + 29]]} /></g>; })}
        <T x={8} y={153} a="start">{fixed(-reach, 1)}</T><T x={mid} y={153}>0</T><T x={E - 4} y={153} a="end">{fixed(reach, 1)}</T><T x={mid} y={167}>estimated slope</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'bars: 200 estimates, higher where more of them fall', c: ink.neutral, shape: 'square' }, { name: 'white line: the exact slope', line: true, c: ink.text }]} />
    <FlowControls>
      <FlowSlider name="Draws in each estimate" value={at} min={0} max={sizes.length - 1} step={1} onChange={setAt} format={i => count(sizes[i])} />
      <FlowChoice label="Rewards" options={[['basic', '1, 2, 6'], ['raised', '11, 12, 16'], ['equal', '2, 2, 2']]} value={set} onChange={setSet} />
      <FlowChoice label="Draws" options={[['again', 'draw again']]} value={null} onChange={() => setSeed(seed + 1)} />
    </FlowControls>
    <FlowReadout>The average reward J is {fixed(J, 2)}. One estimate from {count(draws)} {draws === 1 ? 'draw' : 'draws'} has a spread of {spread.map(s => fixed(s / Math.sqrt(draws), 2)).join(', ')} for the three logits. {set === 'equal' ? <strong>The exact slope is 0: no pattern is better than another.</strong> : <><strong>{rightSign} of 200</strong> estimates push logit 3 up, which is the right way.</>} The scale at the bottom follows the estimates.</FlowReadout>
  </FlowLab>;
}

const where = p => (p > 0.9995 ? 'at the edge, p = 1' : `at p = ${fixed(p, 3)}`);
export function ClimbLab() {
  const [p, setP] = useState(0.5), [share, setShare] = useState(0.8), [gamma, setGamma] = useState(0.9);
  const now = corridors(p, gamma, share), a = restPoint('gradient', gamma, share), b = restPoint('without', gamma, share);
  const way = s => (Math.abs(s) < 5e-4 ? 'does not move' : s > 0 ? 'moves p up' : 'moves p down');
  return <FlowLab id="pgm-climb-lab" label="Where does the climb end, and what moves it?">
    <Canvas label={`J at discount ${fixed(gamma, 2)} with ${fixed(100 * share, 0)}% of the starts in the west. Your p is ${fixed(p, 2)}, J ${fixed(now.J, 3)}. With gamma to the t the climb rests ${where(a)}; without it, ${where(b)}.`} height={178} max={330}>
      {E => <Hill E={E} gamma={gamma} share={share} marks={[{ p: a, c: ink.real, shape: 'diamond' }, { p: b, c: ink.guess, shape: 'square', hollow: true }, { p, c: ink.text, shape: 'circle' }]} />}
    </Canvas>
    <Key items={[{ name: 'your p', shape: 'circle', c: ink.text }, { name: `with γᵗ: rests ${where(a)}`, shape: 'diamond', c: ink.real }, { name: `without: rests ${where(b)}`, shape: 'square', c: ink.guess, hollow: true }]} />
    <FlowControls>
      <FlowSlider name="p, chance of going east" value={p} min={0.05} max={0.95} step={0.05} onChange={setP} format={v => fixed(v, 2)} />
      <FlowSlider name="Discount gamma" value={gamma} min={0.5} max={1} step={0.05} onChange={setGamma} format={v => fixed(v, 2)} />
      <FlowSlider name="Starts in the west" value={share} min={0.5} max={0.85} step={0.05} onChange={setShare} format={v => `${fixed(100 * v, 0)}%`} />
    </FlowControls>
    <FlowReadout>At your p, J is <strong>{fixed(now.J, 3)}</strong>. Visits with fading weight: west {fixed(now.visits[0], 3)}, east {fixed(now.visits[1], 3)}. Push at each visit: west {signed(now.push[0], 3)}, east {signed(now.push[1], 3)}. The slope is {signed(now.gradient, 3)}, so the climb {way(now.gradient)}. The update without γᵗ is {signed(now.without, 3)}: it {way(now.without)}.</FlowReadout>
  </FlowLab>;
}

export function BonusLab() {
  const [alpha, setAlpha] = useState(1), [cEnt, setCEnt] = useState(0), [seed, setSeed] = useState(1);
  const ends = useMemo(() => bonusRuns(alpha, cEnt, seed), [alpha, cEnt, seed]);
  const best = [0, 0, 0];
  ends.forEach(p => { best[p.indexOf(Math.max(...p))]++; });
  const mean = ends.reduce((s, p) => s + p[0] + 2 * p[1] + 6 * p[2], 0) / ends.length;
  return <FlowLab id="pgm-bonus-lab" label="When does a bonus rescue a run?">
    <Canvas label={`Where 200 runs ended after 2,000 updates, in the triangle of the three chances. Mostly pattern 1: ${best[0]} runs, pattern 2: ${best[1]}, pattern 3: ${best[2]}.`} height={176} max={300}>
      {E => { const H = 128, W = H / 0.866, x0 = (E - W) / 2, y0 = 156, at = ([a, b, c]) => [x0 + W * (b + c / 2), y0 - H * c]; const jit = i => [((i * 37) % 11 - 5) * 0.7, ((i * 53) % 11 - 5) * 0.7]; return <g>
        <L plain close c={ink.line} p={[at([1, 0, 0]), at([0, 1, 0]), at([0, 0, 1])]} />
        {ends.map((p, i) => { const [x, y] = at(p), [dx, dy] = jit(i); return <C key={i} x={x + dx} y={y + dy} r={1.9} c={patternColours[p.indexOf(Math.max(...p))]} fill="none" sw={1.2} />; })}
        <Mark x={at([0.6, 0.3, 0.1])[0]} y={at([0.6, 0.3, 0.1])[1]} shape="cross" c={ink.text} size={3.6} />
        <T x={E / 2} y={14} c={patternColours[2]} b>{`pattern 3: ${best[2]} runs`}</T>
        <T x={2} y={173} a="start" c={patternColours[0]} b>{`pattern 1: ${best[0]}`}</T><T x={E - 2} y={173} a="end" c={patternColours[1]} b>{`pattern 2: ${best[1]}`}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'one run at its end', shape: 'circle', hollow: true, c: ink.neutral }, { name: 'white cross: the common start', shape: 'cross', c: ink.text }]} />
    <FlowControls>
      <FlowChoice label="Step size" options={[[0.03, '0.03'], [0.1, '0.1'], [0.3, '0.3'], [1, '1']]} value={alpha} onChange={setAlpha} />
      <FlowChoice label="Weight of the bonus" options={[[0, 'none'], [0.1, '0.1'], [0.3, '0.3'], [1, '1']]} value={cEnt} onChange={setCEnt} />
      <FlowChoice label="Runs" options={[['again', 'fresh runs']]} value={null} onChange={() => setSeed(seed + 1)} />
    </FlowControls>
    <FlowReadout><strong>{best[0] + best[1]} of 200</strong> runs ended on a wrong pattern. The final policies earn {fixed(mean, 2)} on average; the best possible is 6.</FlowReadout>
  </FlowLab>;
}
