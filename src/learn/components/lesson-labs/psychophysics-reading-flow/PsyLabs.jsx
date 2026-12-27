import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, fixed, ink, Key, L, Mark, T, Tc } from './PsyShared.jsx';
import { acc, SpreadsCanvas } from './PsyFigures.jsx';
import { RULES, aimLevel, exact, loglinearDprime, staircase } from '../../../data/psychophysics-model.js';
import { results } from '../../../data/psychophysics-results.js';

/* Labs of the lesson Psychophysics and Signal Detection for Neural Engineering.
 *
 * Lab 1 draws the two spreads and her line, and computes every measure from the exact shares, the
 *   formulas of section 3 (no sampling). The spoon counts are those shares times the spoons, rounded.
 * Lab 2 runs ONE staircase with the page's taster and rules (world.py), on a numbered run. One run
 *   shows how a staircase moves, not how often; beside it stands the mean of the final runs. */

/* ------------------------------------------------------------------ lab 1 */

export function SpreadsLab() {
  const [mean, setMean] = useState(1.0);
  const [c, setC] = useState(0.5);
  const [sig, setSig] = useState(1.0);
  const [spoons, setSpoons] = useState(100);
  const e = exact(mean, c, sig), half = spoons / 2;
  const hits = Math.round(e.pHit * half), fas = Math.round(e.pFa * half);
  const extreme = hits === 0 || hits === half || fas === 0 || fas === half;
  const fromCounts = loglinearDprime(hits, half, fas, half);
  return <FlowLab id="psy-spreads-lab" label="Two spreads and a line: what each measure says">
    <Key items={[{ name: 'blank spoons', line: true, c: ink.blank }, { name: 'salted spoons', line: true, c: ink.salted }, { name: 'her line', line: true, c: ink.line }]} />
    <SpreadsCanvas mean={mean} c={c} sig={sig} fit />
    <FlowControls>
      <FlowSlider name="Her sense: mean of the salted spread" value={mean} min={0} max={3} step={0.1} onChange={setMean} format={v => fixed(v, 1)} />
      <FlowSlider name="Her willingness: criterion c (lower is readier)" value={c} min={-1.5} max={1.5} step={0.1} onChange={setC} format={v => fixed(v, 1)} />
      <FlowSlider name="Width of the salted spread" value={sig} min={0.8} max={1.5} step={0.05} onChange={setSig} format={v => fixed(v, 2)} />
      <FlowSlider name="Spoons in the session (half salted)" value={spoons} min={20} max={400} step={20} onChange={setSpoons} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      Of {half} salted spoons she calls about <strong>{hits}</strong> salty (hit share <strong>{acc(e.pHit)}</strong>); of {half} blank spoons, about <strong>{fas}</strong> (false-alarm share <strong>{acc(e.pFa)}</strong>).
      {' '}Percent correct <strong>{acc(e.percentCorrect)}</strong>, hits minus false alarms <strong>{acc(e.hitsMinusFa)}</strong>, d′ from the two shares <strong>{fixed(e.dprime, 2)}</strong>, two-spoon score <strong>{acc(e.twoSpoons)}</strong>.
      {Math.abs(sig - 1) > 1e-9 ? <> With unequal widths d′ is not the mean of the salted spread: move her willingness and watch it change.</> : null}
      {extreme ? <> The rounded counts hold a share of 0 or 1, where z is infinite; with the log-linear rule (add 0.5 to each count, 1 to each total) d′ from the counts is <strong>{fixed(fromCounts, 2)}</strong>.</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 2 */

const finalMean = (rule, spoons) => {
  const name = { yesno: '1-up-1-down (yes/no)', two2: '1-up-2-down (two spoons)', two3: '1-up-3-down (two spoons)' }[rule];
  return results.b.find(r => r.method === name && r.spoons === spoons);
};

export function StaircaseLab() {
  const [rule, setRule] = useState('two2');
  const [c, setC] = useState(0.5);
  const [lapse, setLapse] = useState(0);
  const [seed, setSeed] = useState(1);
  const spoons = 160, line = c + 0.5; // the line's height above the blank mean, for the pinch whose mean is 1 (d' = 1)
  const run = useMemo(() => staircase({ rule, line, lapse, spoons, seed }), [rule, line, lapse, seed]);
  const aim = aimLevel(rule, line), fin = finalMean(rule, spoons);
  const trials = run.levels.length;
  return <FlowLab id="psy-staircase-lab" label="One staircase, step by step">
    <Key items={[
      { name: 'a right answer (yes/no: “salty”)', shape: 'circle', c: ink.salted },
      { name: 'a wrong answer (yes/no: “not salty”)', shape: 'cross', c: ink.warn },
      { name: 'the level the rule aims at', line: true, c: ink.line, dash: '4 3' },
      { name: 'a reversal', shape: 'circle', c: ink.line, hollow: true },
      { name: 'below 0.25 g/L, drawn at the floor', shape: 'triangle', c: ink.muted },
    ]} />
    <Canvas label={`One run of the ${RULES[rule].label} staircase, ${trials} trials from ${spoons} spoons, her criterion ${fixed(c, 1)}, lapse share ${fixed(lapse, 2)}. After one wrong answer the pinch goes up; after ${RULES[rule].down} right in a row it goes down. It aims at ${aim >= 0.25 ? aim.toFixed(3) + ' g/L' : 'a level below 0.25 g/L, under the drawing'}. ${run.levels.filter(x => x < 0.25).length} trials lie below 0.25 g/L and are drawn at the floor. ${run.reversals.length} reversals; estimate ${run.estimate === null ? 'none: too few reversals' : run.estimate.toFixed(3) + ' g/L'}.`} height={176} fit max={330}>
      {E => {
        const out = [], left = 34, right = E - 10, top = 22, bottom = 140, lo = Math.log10(0.25), hi = Math.log10(2.5);
        const px = t => left + (right - left) * t / Math.max(1, trials - 1), py = x => bottom - (bottom - top) * (Math.log10(Math.max(0.25, Math.min(2.5, x))) - lo) / (hi - lo);
        out.push(<T key="yl" x={4} y={11} a="start" c={ink.muted}>pinch x (g/L), log scale</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.3} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [0.25, 0.5, 1, 2].forEach(v => {
          out.push(<L key={`yk${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3.4, py(v)], [left, py(v)]]} />);
          out.push(<T key={`yt${v}`} x={left - 6} y={py(v) + 3.4} a="end" c={ink.axis}>{String(v)}</T>);
        });
        if (aim >= 0.25) out.push(<L key="aim" plain c={ink.line} dash="4 3" sw={1.4} p={[[left, py(aim)], [right, py(aim)]]} />);
        out.push(<L key="track" plain c={ink.neutral} sw={1} p={run.levels.map((x, t) => [px(t), py(x)])} />);
        run.reversals.filter(({ x }) => x >= 0.25).forEach(({ t, x }) => out.push(<Mark key={`r${t}`} x={px(t)} y={py(x)} shape="circle" size={3.6} c={ink.line} hollow />));
        run.levels.forEach((x, t) => out.push(x < 0.25
          ? <Mark key={`a${t}`} x={px(t)} y={bottom - 6} shape="triangle" size={2} c={ink.muted} />
          : run.answers[t]
          ? <Mark key={`a${t}`} x={px(t)} y={py(x)} shape="circle" size={1.9} c={ink.salted} />
          : <Mark key={`a${t}`} x={px(t)} y={py(x)} shape="cross" size={2.1} c={ink.warn} />));
        [0, trials - 1].forEach((t, i) => {
          out.push(<L key={`xk${i}`} plain c={ink.axis} sw={1.2} p={[[px(t), bottom], [px(t), bottom + 3.4]]} />);
          out.push(<Tc key={`xt${i}`} x={px(t)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(t + 1)}</Tc>);
        });
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>trial</T>);
        out.push(<T key="rule" x={4} y={bottom + 28} a="start" c={ink.text}>{`one wrong: up; ${RULES[rule].down} right: down`}</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Rule" options={Object.entries(RULES).map(([k, v]) => [k, v.label])} value={rule} onChange={setRule} />
      <FlowSlider name="Her willingness: criterion c" value={c} min={-1} max={1} step={0.1} onChange={setC} format={v => fixed(v, 1)} />
      <FlowSlider name="Lapse share" value={lapse} min={0} max={0.1} step={0.01} onChange={setLapse} format={v => fixed(v, 2)} />
      <FlowSlider name="Run number" value={seed} min={1} max={20} step={1} onChange={setSeed} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      {RULES[rule].label}: {trials} trials from {spoons} spoons; it aims at {RULES[rule].aim}, {rule === 'yesno' && line <= 0 ? <>which she reaches <strong>with no salt at all</strong>: her line lies at or below the blank mean, so she calls half or more of the blank spoons salty.</> : <>which for this taster is <strong>{aim.toFixed(3)} g/L</strong>.</>}{' '}
      {run.estimate === null ? <>This run had too few reversals for an estimate.</> : <>This run’s estimate, from {run.used} reversals after the first four: <strong>{run.estimate.toFixed(3)} g/L</strong>{run.estimate < 0.25 ? ', below the floor of the drawing' : ''}.</>}
      {rule === 'yesno' ? <> Her criterion moves the level this rule aims at.</> : <> Her criterion does not enter the two-spoon task: move it and nothing changes.</>}
      {' '}In the final runs at {spoons} spoons, criterion 0.5 and no lapses, this rule’s mean was <strong>{fin.mean.toFixed(3)} g/L</strong> (central 68% within ±{Math.ceil(fin.halfwidth_pct)}%).
    </FlowReadout>
  </FlowLab>;
}
