import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, R, T, Waiting, ink, num, useSaved } from './RlcShared.jsx';
import { StepTrack, scoresOf } from './RlcFigures.jsx';
import { RIGHT, STAY, cutShare, exactValues, iqm, smallStudies, target } from '../../../data/rl-contracts-models.js';

/* ------------------------------------------------------------ section 3 */

const BOUNDARIES = [['on', 'goes on'], ['ended', 'ends'], ['stopped', 'is cut'], ['both', 'ends and is cut']];
export function TargetLab() {
  const [kind, setKind] = useState('stopped'), [value, setValue] = useState(60);
  const terminated = kind === 'ended' || kind === 'both', truncated = kind === 'stopped' || kind === 'both';
  const reward = terminated ? 30 : 3, right = target(reward, terminated, value), faulty = target(reward, terminated || truncated, value);
  const rows = [['by terminated', right, !terminated, ink.keeps], ['by either flag', faulty, !(terminated || truncated), ink.stops]];
  return <FlowLab id="rlc-target-lab" label="Which targets does this boundary allow?">
    <p className="rlc-name">Bars: the target each rule computes</p>
    <Canvas label={`The last step pays ${reward}. Terminated is ${terminated}, truncated is ${truncated}. The target that uses terminated is ${num(right, 2)}; the one that uses either flag is ${num(faulty, 2)}.`} max={400} height={150}>
      {E => <g>
        <StepTrack E={E} kind={kind} reward={reward} />
        {rows.map(([name, total, keeps, c], i) => { const y = 82 + i * 36, wide = (E - 4) / 90;
          return <g key={name}><T x={2} y={y} a="start" c={c} b>{name}</T><T x={E - 2} y={y} a="end" c={ink.text}>{keeps ? `${reward} + 0.95 × ${num(value)} = ${num(total, 2)}` : num(total, 2)}</T>
            <R x={2} y={y + 5} w={reward * wide} h={9} r={0} c={c} fill={c} o={0.75} />
            {keeps && value > 0 && <R x={2 + reward * wide} y={y + 5} w={0.95 * value * wide} h={9} r={0} c={c} fill={c} o={0.18} />}</g>; })}
      </g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="At this step the episode" options={BOUNDARIES} value={kind} onChange={setKind} />
      <FlowSlider name="Value stored for the last observation" value={value} min={0} max={60} step={5} onChange={setValue} />
    </FlowControls>
    <FlowReadout>terminated is <strong>{String(terminated)}</strong>, truncated is <strong>{String(truncated)}</strong>. {right === faulty ? 'Both rules give the same target here.' : <>The faulty rule loses <strong>{num(right - faulty, 2)}</strong>, everything the learner knew about the time after the cut.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export const LIMITS = [...Array.from({ length: 18 }, (_, i) => i + 3), 25, 30, 40, 50, 60];
export const GAMMAS = [0.8, 0.85, 0.9, 0.93, 0.95, 0.97, 0.99];
const choose = Q => (Math.abs(Q[4][STAY] - Q[4][RIGHT]) < 1e-9 ? 'either' : Q[4][STAY] > Q[4][RIGHT] ? 'load' : 'board');
export function LimitLab() {
  const [l, setL] = useState(3), [ferryPay, setPay] = useState(30), [g, setG] = useState(4), limit = LIMITS[l], gamma = GAMMAS[g];
  const { keeps, stops, share } = useMemo(() => ({ keeps: exactValues({ ferryPay, gamma }), stops: exactValues({ limit, ferryPay, gamma }), share: cutShare(limit)[4][STAY] }), [limit, ferryPay, gamma]);
  const rows = [['keeps', keeps, ink.keeps], ['stops', stops, ink.stops]], most = Math.max(keeps[4][STAY], keeps[4][RIGHT], ferryPay);
  return <FlowLab id="rlc-limit-lab" label="When does the faulty rule change the choice at the pile?">
    <p className="rlc-name">Bars: value of loading and of boarding on plank 4</p>
    <Canvas label={`Values on plank 4. ${rows.map(([name, Q]) => `${name}: load ${num(Q[4][STAY], 1)}, board ${num(Q[4][RIGHT], 1)}, so it chooses ${choose(Q)}`).join('; ')}.`} max={400} height={138}>
      {E => rows.map(([name, Q, c], i) => { const y = 12 + i * 66, x0 = 48, wide = (E - x0 - 46) / most;
        return <g key={name}><T x={2} y={y} a="start" c={c} b>{name}</T><T x={E - 2} y={y} a="end" c={ink.text}>chooses {choose(Q)}</T>
          {[['load', STAY], ['board', RIGHT]].map(([word, action], j) => <g key={word}><T x={2} y={y + 20 + j * 18} a="start">{word}</T>
            <R x={x0} y={y + 11 + j * 18} w={Q[4][action] * wide} h={11} r={0} c={c} fill={c} o={action === STAY ? 0.7 : 0.15} />
            <T x={x0 + Q[4][action] * wide + 4} y={y + 20 + j * 18} a="start" c={ink.text}>{num(Q[4][action], 1)}</T></g>)}
          {i === 0 && <L plain c={ink.axis} sw={1} dash="2 3" p={[[2, y + 51], [E - 2, y + 51]]} />}</g>; })}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Training limit (steps)" value={l} min={0} max={LIMITS.length - 1} step={1} onChange={setL} format={i => String(LIMITS[i])} />
      <FlowSlider name="Ferry pays" value={ferryPay} min={5} max={50} step={5} onChange={setPay} />
      <FlowSlider name="Discount γ" value={g} min={0} max={GAMMAS.length - 1} step={1} onChange={setG} format={i => String(GAMMAS[i])} />
    </FlowControls>
    <FlowReadout>Of the loading steps at the pile, <strong>{num(100 * share, 1)}%</strong> are the last before a cut, so “stops” looks ahead as if γ were <strong>{num(gamma * (1 - share), 3)}</strong> there, not {num(gamma, 2)}. {choose(keeps) === choose(stops) ? 'Both make the same choice.' : 'The two choices differ.'}</FlowReadout>
  </FlowLab>;
}


/* ------------------------------------------------------------ section 9 */

export const SIZES = [3, 4, 5, 6, 8, 10, 15, 20, 30, 50];
const FRAME = 170;
export function StudyLab() {
  const { data, error } = useSaved('scores.json');
  const [n, setN] = useState(0), [kind, setKind] = useState('two'), [seed, setSeed] = useState(1), size = SIZES[n];
  const result = useMemo(() => {
    if (!data) return null;
    const a = scoresOf(data, 'CartPole', 50, 'keeps'), b = kind === 'two' ? scoresOf(data, 'CartPole', 50, 'stops') : a;
    return { truth: iqm(a) - iqm(b), studies: smallStudies(a, b, size, 1000 * seed + size) };
  }, [data, kind, size, seed]);
  if (!result) return <Waiting error={error} what="saved scores" />;
  const { truth, studies } = result, differs = studies.filter(([, low, high]) => low > 0 || high < 0).length, misses = studies.filter(([, low, high]) => low > truth || high < truth).length;
  return <FlowLab id="rlc-study-lab" label="How often does a small study tell the truth?">
    <p className="rlc-name">Interval for the difference of the two IQMs, in points. Longer ones are cut off at −170 and 170.</p>
    <Canvas label={`100 studies with ${size} runs per learner. ${misses} of the 100 intervals miss the true gap of ${num(truth, 0)}; ${differs} leave out 0.`} max={430} height={172}>
      {E => { const X = i => 38 + (i + 0.5) * (E - 42) / 100, Y = v => 80 - (Math.max(-FRAME, Math.min(FRAME, v)) / FRAME) * 74;
        return <g>{[-150, -75, 0, 75, 150].map(v => <T key={v} x={34} y={Y(v) + 3.5} a="end">{num(v)}</T>)}
          {studies.map(([, low, high], i) => { const out = low > 0 || high < 0; return <L key={i} plain c={out ? ink.keeps : ink.line} sw={out ? 2.2 : 1.1} p={[[X(i), Y(low)], [X(i), Y(high)]]} />; })}
          <L plain c={ink.point} sw={1.4} p={[[38, Y(0)], [E - 2, Y(0)]]} />{truth > 1 && <L plain c={ink.stopped} sw={1.6} dash="5 4" p={[[38, Y(truth)], [E - 2, Y(truth)]]} />}
          <T x={E - 2} y={168} a="end">100 studies, one interval each</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Runs per learner" value={n} min={0} max={SIZES.length - 1} step={1} onChange={setN} format={i => String(SIZES[i])} />
      <FlowChoice label="Compare" options={[['two', 'keeps with stops'], ['same', 'keeps with itself']]} value={kind} onChange={setKind} />
      <button type="button" onClick={() => setSeed(seed + 1)}>Draw 100 other studies</button>
    </FlowControls>
    <FlowReadout><strong>{differs}</strong> of 100 intervals leave out 0 and would be reported as a difference. <strong>{misses}</strong> of 100 miss the {kind === 'two' ? <>gap between all 200 runs, {num(truth, 0)}</> : 'truth, which is 0 here'}.</FlowReadout>
    <Key items={[{ name: 'interval leaves out 0', line: true, c: ink.keeps }, { name: 'interval contains 0', line: true, c: ink.line }, ...(kind === 'two' ? [{ name: 'gap between all 200 runs', line: true, c: ink.stopped, dash: '5 4' }] : [])]} />
  </FlowLab>;
}
