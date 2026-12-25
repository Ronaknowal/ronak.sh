import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, ink, num } from './DrlShared.jsx';
import { Axis, Cdf, Heights, Sticks, scale } from './DrlFigures.jsx';
import { atOrBelow, below, bestPlan, draw, freshAnswer, kilnLaw, mean, random, sale, settledC51, w1 } from '../../../data/distributional-rl-models.js';

const BOLD = kilnLaw(() => 'bold');

/* ------------------------------------------------------------ section 4 */

export function FitLab() {
  const [m, setM] = useState(21), [top, setTop] = useState(10);
  const { fired, raw } = useMemo(() => settledC51(-10, top, m), [m, top]);
  const worth = mean(fired), gap = worth - 3, lo = -10.5, hi = 12.5;
  return <FlowLab id="drl-fit-lab" label="What do the range and the number of places do to the learned law, and to the choice of glaze?">
    <Canvas label={`Learned CDF at raw with ${m} places from −10 to ${num(top)}, against the exact CDF. The learned mean is ${num(mean(raw), 2)}, the exact one 2.66.`} max={430} height={198}>
      {E => { const X = scale(lo, hi, 28, E - 8), Y = v => 116 - v * 106;
        return <g><Heights X={X} Y={Y} lo={lo} hi={hi} /><Cdf z={BOLD} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} sw={2} /><Cdf z={raw} lo={lo} hi={hi} X={X} Y={Y} c={ink.stored} dash="6 3" sw={2} />
          <L plain c={ink.axis} sw={1} p={[[X(lo), 156], [X(hi), 156]]} /><Sticks z={raw} X={X} y={156} tall={64} c={ink.stored} sw={m > 60 ? 1.6 : 3} least={0.004} />
          {[-10, top].map(v => <L key={v} plain c={ink.neutral} sw={1.4} p={[[X(v), 150], [X(v), 162]]} />)}
          <Axis X={X} y={162} lo={lo} hi={hi} ticks={[-10, -5, 0, 5, 10]} E={E} name="return from raw" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'exact CDF', line: true, c: ink.exact }, { name: 'learned CDF, and below it the learned weights', line: true, dash: '6 3', c: ink.stored }]} />
    <FlowControls>
      <FlowSlider name="Highest place" value={top} min={4} max={12} step={0.5} onChange={setTop} format={v => num(v, 1)} />
      <FlowSlider name="Number of places" value={m} min={5} max={101} step={2} onChange={setM} format={String} />
    </FlowControls>
    <FlowReadout>Mean at raw: <strong>{num(mean(raw), 2)}</strong> (exact 2.66). Distance W₁ to the exact law: <strong>{num(w1(raw, BOLD), 2)}</strong>. In front of a fired pot, bold looks worth <strong>{num(worth, 2)}</strong> and plain 3, so {Math.abs(gap) < 1e-6 ? <strong>the two are tied</strong> : <>a greedy learner takes <strong>{gap > 0 ? 'bold' : 'plain'}</strong></>}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const STEP = 0.5;
/** `count` further steps from x, each with one return drawn from the law. */
export function walk(x, tau, from, count) {
  const next = random(977 * from + 13);
  let place = x;
  for (let i = 0; i < count; i += 1) place += STEP * (tau - (draw(BOLD, next()) < place ? 1 : 0));
  return place;
}
export function LevelLab() {
  const [tau, setTau] = useState(0.25), [x, setX] = useState(4), [drawn, setDrawn] = useState(0);
  const lower = below(BOLD, x), up = tau * (1 - lower), down = (1 - tau) * lower, pull = up - down, lo = -6, hi = 9;
  const settled = lower <= tau + 1e-9 && atOrBelow(BOLD, x) >= tau - 1e-9;
  const go = count => { setX(Math.min(hi, Math.max(lo, walk(x, tau, drawn, count)))); setDrawn(drawn + count); };
  return <FlowLab id="drl-level-lab" label="Where does the atom settle, and why there?">
    <Canvas label={`CDF of the return at raw, the level ${num(tau, 2)} as a horizontal line and the atom at ${num(x, 2)} as a vertical line. A share ${num(lower, 2)} of the returns lies below the atom.`} max={400} height={206}>
      {E => { const X = scale(lo, hi, 28, E - 8), Y = v => 104 - v * 94, W = E - 64;
        return <g><Heights X={X} Y={Y} lo={lo} hi={hi} marks={[0, 1]} /><Cdf z={BOLD} lo={lo} hi={hi} X={X} Y={Y} c={ink.exact} sw={2} />
          <L plain c={ink.neutral} sw={1.4} dash="4 3" p={[[X(lo), Y(tau)], [X(hi), Y(tau)]]} /><L plain c={ink.stored} sw={2.8} p={[[X(x), Y(1.05)], [X(x), Y(-0.05)]]} />
          <Axis X={X} y={112} lo={lo} hi={hi} ticks={[-6, -3, 0, 3, 6, 9]} E={E} name="return from raw" />
          {[[up, 'up', ink.bold], [down, 'down', ink.bad]].map(([v, name, c], i) => <g key={name}><T x={38} y={165 + i * 22} a="end" c={c}>{name}</T><R x={44} y={156 + i * 22} w={Math.max(0.6, v * W)} h={12} r={0} c={c} fill={c} o={i ? 0.25 : 0.8} /></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'exact CDF', line: true, c: ink.exact }, { name: 'level τ', line: true, dash: '4 3', c: ink.neutral }, { name: 'the atom', line: true, c: ink.stored }, { name: 'bars: average pull up and down', shape: 'square', c: ink.bold }]} />
    <FlowControls>
      <FlowSlider name="Level τ" value={tau} min={0.05} max={0.95} step={0.05} onChange={setTau} format={v => num(v, 2)} />
      <FlowSlider name="Place of the atom" value={x} min={lo} max={hi} step={0.05} onChange={setX} format={v => num(v, 2)} />
      <button type="button" onClick={() => go(1)}>Draw 1 return</button><button type="button" onClick={() => go(100)}>Draw 100 returns</button>
    </FlowControls>
    <FlowReadout>Share of returns below the atom: <strong>{num(lower, 3)}</strong>. Upward pull τ · {num(1 - lower, 3)} = {num(up, 3)}, downward pull (1 − τ) · {num(lower, 3)} = {num(down, 3)}. {settled && Math.abs(pull) < 0.0005 ? <>They cancel: <strong>the atom stays, on average</strong>.</> : settled ? <>The atom stands <strong>on a possible return</strong> that carries this level: one step beyond it, the pull turns round.</> : <>On average the atom moves <strong>{pull > 0 ? 'up' : 'down'}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8 */

const TINT = { plain: ink.plain, bold: ink.bold, either: ink.neutral };
export function PlanLab() {
  const [c, setC] = useState(0.5), [price, setPrice] = useState(3);
  const plan = useMemo(() => bestPlan(c, price), [c, price]), fresh = freshAnswer(c, price);
  const apart = plan.glazes.map((g, k) => (g !== 'either' && fresh.glaze !== 'either' && g !== fresh.glaze ? k : null)).filter(k => k !== null);
  const names = apart.map(k => (k === 5 ? '5 or more' : String(k))), list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  return <FlowLab id="drl-plan-lab" label="When do the best plan and the fresh question disagree?">
    <Canvas label={`Best plan by number of cracks: ${plan.glazes.map((g, k) => `${k === 5 ? '5 or more' : k}: ${g}`).join(', ')}. Asked afresh, the answer is always ${fresh.glaze}.`} max={400} height={118}>
      {E => { const w = (E - 6) / 6, X = k => 3 + k * w;
        return <g><T x={3} y={11} a="start" c={ink.neutral}>best plan, after this many cracks</T>
          {plan.glazes.map((g, k) => <g key={k}><R x={X(k) + 1.5} y={32} w={w - 3} h={26} c={TINT[g]} fill={TINT[g]} o={g === 'bold' ? 0.32 : 0.08} sw={apart.includes(k) ? 2.6 : 1.2} /><T x={X(k) + w / 2} y={27} c={ink.muted}>{k === 5 ? '5+' : k}</T><T x={X(k) + w / 2} y={48.5} c={TINT[g]}>{g}</T></g>)}
          <T x={3} y={80} a="start" c={ink.neutral}>asked afresh, whatever happened before</T>
          <R x={4.5} y={87} w={E - 9} h={26} c={TINT[fresh.glaze]} fill={TINT[fresh.glaze]} o={fresh.glaze === 'bold' ? 0.32 : 0.08} sw={1.2} /><T x={E / 2} y={103.5} c={TINT[fresh.glaze]}>{fresh.glaze}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Share c of worst outcomes" value={c} min={0.1} max={1} step={0.05} onChange={setC} format={v => num(v, 2)} />
      <FlowSlider name="Price of plain" value={price} min={1} max={6} step={0.25} onChange={setPrice} format={v => num(v, 2)} />
    </FlowControls>
    <FlowReadout>The plan’s worst share averages <strong>{num(plan.value, 2)}</strong> from the start. In front of a fired pot, bold’s worst share averages {num(fresh.bold, 2)} and plain’s {num(price, 2)}. {apart.length ? <>The two answers part after <strong>{list}</strong> {apart.length === 1 && apart[0] === 1 ? 'crack' : 'cracks'}.</> : <><strong>The two never disagree</strong>.</>}</FlowReadout>
  </FlowLab>;
}
