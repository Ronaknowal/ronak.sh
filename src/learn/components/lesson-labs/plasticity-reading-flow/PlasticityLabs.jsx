import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, fixed, ink, Key, L, Mark, R, T, Tc } from './PlasticityShared.jsx';
import { acc, ClockCanvas } from './PlasticityFigures.jsx';
import { cliff, world } from '../../../data/plasticity-results.js';
import { clock, clockAxis } from '../../../data/plasticity-sources.js';

/* Labs of the lesson Plasticity, Sensory Systems & Motor Systems.
 *
 * Lab 1 greys the bands of the clock that have not begun by a chosen time.
 * Lab 2 runs ONE record of the toy loop with the page's settings (world.py): the same
 *   noise, the same forgetting, the same allowance. One record shows how a pair of rates
 *   behaves, not how often; the tables beside it are means over 200 runs.
 * Lab 3 shows the per-day means of the final runs (experiment E1), read from the data
 *   module: it computes nothing itself. */

/* ------------------------------------------------------------------ lab 1 */

const STEPS = Math.round(10 * Math.log10(clockAxis.hi / clockAxis.lo));
export const clockTime = i => (i >= STEPS ? clockAxis.hi : clockAxis.lo * 10 ** (i / 10));
export const sayTime = s => {
  if (s < 0.9995) return `${Math.round(s * 1000)} ms`;
  if (s < 59.5) return `${Number(s.toPrecision(2))} s`;
  if (s < 3570) return `${Number((s / 60).toPrecision(2))} min`;
  if (s < 86000) return `${Number((s / 3600).toPrecision(2))} h`;
  return `${Number((s / 86400).toPrecision(2))} days`;
};

export function ClockLab() {
  const [step, setStep] = useState(STEPS);
  const until = clockTime(step), begun = clock.filter(b => b.spans[0][0] <= until);
  return <FlowLab id="plast-clock-lab" label="The clock: which changes have begun by a chosen time">
    <ClockCanvas until={until} fit />
    <FlowControls>
      <FlowSlider name="Time since the cause" value={step} min={0} max={STEPS} step={1} onChange={setStep} format={v => sayTime(clockTime(v))} />
    </FlowControls>
    <FlowReadout>
      {begun.length === 0
        ? <>By <strong>{sayTime(until)}</strong> nothing on this chart has begun. The shortest figure here is a window of 20 ms, and it is the width of a cause, not the time a change takes.</>
        : <>By <strong>{sayTime(until)}</strong>, <strong>{begun.length} of {clock.length}</strong> have begun. The latest to begin: {begun.reduce((x, y) => (y.spans[0][0] >= x.spans[0][0] ? y : x)).long}</>}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 2 */

/** A small deterministic generator, so that the same controls always give the same record. */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const normal = r => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());

export const LOOP = { trials: 300, changeAt: 100, settleFrom: 150, frame: 3.5 };

/** One record of the two learners: the page's noise, forgetting and allowance. */
export function record({ etaU, etaW, change, seed }) {
  const r = rng(seed * 7919 + 13), rho = world.keep_session ** (1 / world.trials);
  let p = 0, u = 0, w = 0, passed = null;
  const errors = [];
  for (let t = 0; t < LOOP.trials; t += 1) {
    if (t === LOOP.changeAt) p += change;
    const e = p - u - w + world.sigma * normal(r);
    errors.push(e);
    if (Math.abs(e) > 1e6) { passed = t; break; }
    u = Math.max(-world.allowance, Math.min(world.allowance, rho * u + etaU * e));
    w += etaW * e;
  }
  const late = errors.slice(LOOP.settleFrom), after = errors.slice(LOOP.changeAt);
  const spread = late.length ? Math.sqrt(late.reduce((a, e) => a + e * e, 0) / late.length) : NaN;
  const wrong = after.length ? after.filter(e => Math.abs(e) > world.tolerance).length / after.length : NaN;
  const outside = errors.filter(e => Math.abs(e) > LOOP.frame).length;
  const largest = errors.reduce((a, e) => Math.max(a, Math.abs(e)), 0);
  return { errors, passed, spread, wrong, outside, largest };
}
/** The settled spread of the linear loop: shared error, nothing forgotten, no ceiling. */
export const settled = eta => (eta > 0 && eta < 2 ? world.sigma * Math.sqrt(eta / (2 - eta)) : null);
export const regime = (etaU, etaW) => {
  const eta = etaU + etaW;
  if (eta === 0) return 'nothing adapts';
  if (eta <= 1) return 'settles';
  if (eta < 2) return 'rings: the mismatch changes sign each trial, and still settles';
  if (etaW < 2) return 'does not settle: it swings as wide as the user’s allowance lets it';
  return 'grows without limit: the device’s rate alone has passed 2';
};
const big = v => (v >= 1e6 ? 'over a million' : v >= 100 ? Math.round(v).toLocaleString('en-US') : fixed(v, 2));

export function LoopLab() {
  const [etaU, setEtaU] = useState(world.eta_u);
  const [etaW, setEtaW] = useState(world.eta_w);
  const [change, setChange] = useState(1.5);
  const [seed, setSeed] = useState(1);
  const run = useMemo(() => record({ etaU, etaW, change, seed }), [etaU, etaW, change, seed]);
  const eta = etaU + etaW, formula = settled(eta);

  return <FlowLab id="plast-loop-lab" label="Two learners on one error: one record of 300 trials">
    <Key items={[
      { name: 'the error of each trial, e', line: true, c: ink.text },
      { name: `inside the tolerance of ±${world.tolerance} key: the letter is right`, line: true, c: ink.shared, dash: '3 3' },
      { name: 'an error beyond the edge of the drawing', shape: 'triangle', c: ink.warn },
    ]} />
    <Canvas label={`The error of each of ${LOOP.trials} trials, with the user's rate ${fixed(etaU, 2)} and the device's rate ${fixed(etaW, 2)}, and a change of ${fixed(change, 2)} key-widths at trial ${LOOP.changeAt}. ${regime(etaU, etaW)}. Share of wrong letters after the change: ${Number.isNaN(run.wrong) ? 'none counted' : acc(run.wrong)}. ${run.outside} errors lie beyond the edge of the drawing; the largest error is ${big(run.largest)} key-widths.`} height={170} fit max={330}>
      {E => {
        const left = 30, right = E - 10, top = 20, bottom = 136, F = LOOP.frame, out = [];
        const px = t => left + (right - left) * t / LOOP.trials, py = v => (top + bottom) / 2 - (bottom - top) / 2 * Math.max(-F, Math.min(F, v)) / F;
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.muted}>error e (key-widths)</T>);
        out.push(<R key="tol" x={left} y={py(world.tolerance)} w={right - left} h={py(-world.tolerance) - py(world.tolerance)} c={ink.shared} fill={ink.shared} o={0.12} dash="3 3" sw={1} r={0} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [-3, 0, 3].forEach(v => {
          out.push(<L key={`yk${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />);
          out.push(<T key={`yt${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{String(v).replace('-', '−')}</T>);
        });
        [0, 100, 200, 300].forEach(t => {
          out.push(<L key={`xk${t}`} plain c={ink.axis} sw={1.2} p={[[px(t), bottom], [px(t), bottom + 3.4]]} />);
          out.push(<Tc key={`xt${t}`} x={px(t)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
        });
        out.push(<L key="rec" plain c={ink.text} sw={1.1} p={run.errors.map((e, t) => [px(t), py(e)])} />);
        run.errors.forEach((e, t) => {
          if (Math.abs(e) > F) out.push(<Mark key={`o${t}`} x={px(t)} y={py(e) + (e > 0 ? 3 : -3)} shape="triangle" size={2.2} c={ink.warn} />);
        });
        out.push(<T key="xl" x={right} y={bottom + 27} a="end" c={ink.muted}>trial (the change comes at 100)</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name={<span>User’s rate η<sub>u</sub></span>} value={etaU} min={0} max={1.6} step={0.05} onChange={setEtaU} format={v => fixed(v, 2)} />
      <FlowSlider name={<span>Device’s rate η<sub>w</sub></span>} value={etaW} min={0} max={2.4} step={0.02} onChange={setEtaW} format={v => fixed(v, 2)} />
      <FlowSlider name="Size of the change (key-widths)" value={change} min={0} max={3} step={0.25} onChange={setChange} format={v => fixed(v, 2)} />
      <FlowSlider name="Record number" value={seed} min={1} max={20} step={1} onChange={setSeed} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      Sum of the rates <strong>{fixed(eta, 2)}</strong>: <strong>{regime(etaU, etaW)}</strong>.{' '}
      {run.passed !== null
        ? <>The error passed one million at trial <strong>{run.passed}</strong>; the record stops there.</>
        : <>Wrong letters after the change: <strong>{acc(run.wrong)}</strong>. Spread of the error over the last {LOOP.trials - LOOP.settleFrom} trials: <strong>{big(run.spread)}</strong>{formula !== null ? <>; if it has settled by trial {LOOP.settleFrom}, a settled mismatch of {fixed(formula, 3)} plus the trial’s own noise would give {fixed(Math.sqrt(formula * formula + world.sigma * world.sigma), 3)}.</> : '.'}</>}
      {run.outside > 0 && run.passed === null ? <> {run.outside} of {LOOP.trials} errors lie beyond the drawing’s edge; the largest is {big(run.largest)}.</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 3 */

const POLICIES = [['frozen', 'frozen'], ['topup', 'top-up daily'], ['slow', 'slow nudge'], ['detect_refit', 'detector, refit'], ['detect_topup', 'detector, top-up']];
const policyName = { frozen: 'the frozen device (one fit on day 1)', topup: 'a top-up every day (block of 20)', slow: 'the slow nudge (rate .02)', detect_refit: 'the detector with a 20-trial refit', detect_topup: 'the detector with a top-up in place' };
export const labRows = cliff.filter(r => r.allowance === world.allowance);
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

export function PolicyLab() {
  const [policy, setPolicy] = useState('frozen');
  const [index, setIndex] = useState(labRows.findIndex(r => r.change === 2.5));
  const row = labRows[index], cell = row[policy], days = cell.perday;
  const before = mean(days.slice(1, 10)), after = mean(days.slice(10));

  return <FlowLab id="plast-policy-lab" label="Twenty days of one policy after one change">
    <Canvas label={`Share of wrong letters on each of 20 days for ${policyName[policy]}, with one change of ${fixed(row.change, 1)} key-widths at the start of day 11 and the user's allowance at ${world.allowance}. Days 2 to 10: ${acc(before)}. Days 11 to 20: ${acc(after)}. ${days.map((v, i) => `Day ${i + 1}: ${acc(v)}`).join('; ')}.`} height={170} fit max={330}>
      {E => {
        const left = 30, right = E - 8, top = 28, bottom = 136, out = [];
        const w = (right - left) / 20, py = v => bottom - (bottom - top) * v;
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.muted}>share of wrong letters</T>);
        [0, 0.5, 1].forEach(v => {
          out.push(<L key={`yk${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />);
          out.push(<T key={`yt${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{v === 0.5 ? '.5' : String(v)}</T>);
        });
        days.forEach((v, i) => out.push(<R key={`b${i}`} x={left + i * w + 1} y={py(v)} w={w - 2} h={bottom - py(v)} c={i >= 10 ? ink.warn : ink.adapted} fill={i >= 10 ? ink.warn : ink.adapted} o={0.75} sw={1} r={0.5} />));
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [1, 5, 10, 15, 20].forEach(d => out.push(<Tc key={`xt${d}`} x={left + (d - 0.5) * w} y={bottom + 13} c={ink.axis} lo={1} hi={E - 1}>{String(d)}</Tc>));
        out.push(<T key="xl" x={right} y={bottom + 26} a="end" c={ink.muted}>day (the change comes on day 11)</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Policy" value={policy} onChange={setPolicy} options={POLICIES} />
      <FlowSlider name="Size of the change (key-widths)" value={index} min={0} max={labRows.length - 1} step={1} onChange={setIndex} format={v => fixed(labRows[v].change, 1)} />
    </FlowControls>
    <FlowReadout>
      A change of <strong>{fixed(row.change, 1)}</strong> with an allowance of {world.allowance}: {policyName[policy]} gives <strong>{acc(before)}</strong> over days 2 to 10 and <strong>{acc(after)}</strong> over days 11 to 20.{' '}
      {policy === 'frozen'
        ? <>In <strong>{Math.round(100 * cell.above)}%</strong> of the 200 runs more than half the letters were wrong.</>
        : <>The frozen device gives {acc(row.frozen.mean)} there.</>}
      {row.change <= 0.5 ? ' At this size every policy is level: that is the answer, not a fault of the lab.' : ''}
    </FlowReadout>
  </FlowLab>;
}
