import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Box, Canvas, fixed, ink, Key, L, Mark, R, T, Tc } from './InfoShared.jsx';
import { ARM_STYLE } from './InfoPlots.jsx';
import { rng } from '../../../data/neuro-information-model.js';
import { results } from '../../../data/neuro-information-results.js';

/* Labs of the lesson Neural Information Measures and Communication Metrics. Both read the final runs.
 * Lab 1 (the counted table): for the chosen world, number of count values and tries per signal, the
 *   counted table of the first repeat of the first final run, and the spread of each estimate over the
 *   500 repeats of the ten final runs (5th to 95th percentile line, 25th to 75th box, median mark) against
 *   the exact value.
 * Lab 2 (the speller): for the chosen repetitions, error world and correction cost, the confusion table of
 *   one final run (40,000 selections), the rates averaged over the ten runs, and a 60-second timeline drawn
 *   from the model with that accuracy (an illustration with a fixed seed, not a final run). */

const TRIES = [5, 10, 20, 40, 80, 160, 640];
const ARMS = ['plug-in', 'first-order', 'relabelled', 'extrapolated', 'confusion'];
/* One horizontal scale for every reachable state, so that nothing is cut off. */
const ALL = results.E1.flatMap(c => c.tries.flatMap(t => Object.entries(t.arms).filter(([a]) => ARMS.includes(a)).flatMap(([, v]) => [v.q[0] - c.exact, v.q[4] - c.exact])));
const XLO = Math.floor(Math.min(...ALL) * 2) / 2, XHI = Math.ceil(Math.max(...ALL) * 2) / 2;

export function TableLab() {
  const [world, setWorld] = useState('informative'), [values, setValues] = useState(21), [ti, setTi] = useState(2);
  const cell = results.E1.find(c => c.world === world && c.values === values);
  const t = cell.tries[ti];
  const T0 = t.example, vmax = Math.max(...T0.flat());
  const pi = t.arms['plug-in'], ex = t.arms.extrapolated;
  return <FlowLab id="ninfo-table-lab" label="The counted table and the spread of five estimates">
    <Key items={ARMS.map(a => ARM_STYLE[a])} />
    <Canvas fit={7} max={320} height={342} label={`${world === 'null' ? 'uninformative' : world} world, ${values} count values, ${t.n_tr} tries per signal. Exact value ${fixed(cell.exact, 3)} bits. Medians minus the exact value: ${ARMS.filter(a => t.arms[a]).map(a => `${ARM_STYLE[a].name} ${fixed(t.arms[a].q[2] - cell.exact, 2)}`).join(', ')}.`}>
      {E => {
        const out = [], left = 22, right = E - 6, cw = (right - left) / values, ch = 13;
        out.push(<T key="tt" x={2} y={10} a="start" c={ink.neutral}>{`counted table, ${t.n_tr} tries per signal`}</T>);
        T0.forEach((row, i) => {
          out.push(<T key={`r${i}`} x={left - 5} y={18 + i * ch + 10} a="end" c={ink.axis}>{`${i + 1}`}</T>);
          row.forEach((v, j) => { if (v) out.push(<R key={`c${i}-${j}`} x={left + j * cw} y={18 + i * ch} w={cw - 0.6} h={ch - 0.6} r={0} c="none" fill={ink.neutral} o={0.2 + 0.8 * v / vmax} sw={0} />); });
        });
        out.push(<R key="fr" x={left} y={18} w={right - left} h={8 * ch} r={0} c={ink.axis} sw={1} />);
        out.push(<T key="kl" x={right} y={18 + 8 * ch + 12} a="end" c={ink.muted}>{`knocks heard 0 … ${values === 21 ? '20+' : '7+'}`}</T>);
        // strips
        const top = 164, sl = 8, sr = E - 8, px = v => sl + ((sr - sl) * (v - XLO)) / (XHI - XLO);
        out.push(<T key="st" x={2} y={top - 10} a="start" c={ink.neutral}>500 repeats: estimate − exact (bits)</T>);
        const gap = t.arms.extrapolated ? null : [top + 14 + 3 * 25 - 10, top + 14 + 3 * 25 + 8];
        for (let v = XLO; v <= XHI + 1e-9; v += 0.5) {
          const seg = gap ? [[[px(v), top], [px(v), gap[0]]], [[px(v), gap[1]], [px(v), top + 128]]] : [[[px(v), top], [px(v), top + 128]]];
          seg.forEach((q, n) => out.push(<L key={`g${v}-${n}`} plain c={v === 0 ? ink.line : '#2a2724'} sw={v === 0 ? 1.6 : 1} p={q} />));
          out.push(<Tc key={`gl${v}`} x={px(v)} y={top + 142} c={v === 0 ? ink.line : ink.axis} lo={1} hi={E - 1}>{fixed(v, 1)}</Tc>);
        }
        ARMS.forEach((a, i) => {
          const y = top + 14 + i * 25, s = ARM_STYLE[a];
          const v = t.arms[a];
          if (!v) { out.push(<T key={`na${a}`} x={E / 2} y={y + 4} a="middle" c={ink.muted}>extrapolation needs 10 tries or more</T>); return; }
          const q = v.q.map(x => x - cell.exact);
          out.push(<L key={`w${a}`} plain c={s.c} sw={1.4} p={[[px(q[0]), y], [px(q[4]), y]]} />);
          out.push(<R key={`b${a}`} x={px(q[1])} y={y - 5} w={px(q[3]) - px(q[1])} h={10} r={0} c={s.c} fill={s.c} o={0.25} sw={1.2} />);
          out.push(<Mark key={`m${a}`} x={px(q[2])} y={y} size={3} shape={s.shape} c={s.c} />);
        });
        out.push(<T key="zl" x={E - 2} y={top + 156} a="end" c={ink.line}>amber line: the exact value</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="tries per signal" options={TRIES.map((n, i) => [i, `${n}`])} value={ti} onChange={setTi} />
      <FlowChoice label="count values" options={[[21, '21'], [8, '8']]} value={values} onChange={setValues} />
      <FlowChoice label="world" options={[['informative', 'informative'], ['null', 'uninformative']]} value={world} onChange={setWorld} />
    </FlowControls>
    <FlowReadout>Exact value <strong>{fixed(cell.exact, 3)} bits</strong>. Over the 500 repeats the plug-in averaged <strong>{fixed(pi.mean, 3)}</strong>{ex ? <> and the extrapolation <strong>{fixed(ex.mean, 3)}</strong> (SD {fixed(ex.sd, 3)})</> : null}; the relabelled subtraction averaged <strong>{fixed(t.arms.relabelled.mean, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

const REPS = [1, 2, 3, 4, 5, 6, 8, 10, 15];
export function SpellerLab() {
  const [ri, setRi] = useState(3), [errors, setErrors] = useState('even'), [cost, setCost] = useState(1);
  const row = results.E3.find(r => r.errors === errors && r.n_rep === REPS[ri]);
  const p = row.p_acc.mean, walk = cost === 1 ? row.walk.mean : row.walk_k2.mean;
  const typed = cost === 1 ? row.typed : row.typed_k2;
  const timeline = useMemo(() => {
    const g = rng(500 + ri * 7 + (errors === 'even' ? 0 : 3)), n = Math.floor(60 / row.t_sel);
    let prog = 0; const s = [];
    for (let i = 0; i < n; i += 1) { const ok = g.next() < p; prog += ok ? 1 : -cost; s.push({ ok, prog }); }
    return s;
  }, [ri, errors, cost, p, row.t_sel]);
  const C = row.confusion_counts;
  const bars = [['formula’s rate', row.formula.mean, ink.warn], ['confusion-table MI', row.confusion.mean, ink.rule], [`walk formula, cost ${cost}`, walk, ink.line]];
  if (typed) bars.push([`typed, cost ${cost}`, typed.mean, ink.line]);
  return <FlowLab id="ninfo-speller-lab" label="The speller: accuracy, the formula's rate and what can be typed">
    <Canvas fit={7} max={320} height={390} label={`${REPS[ri]} repetition${REPS[ri] === 1 ? '' : 's'}, ${errors} errors, correction cost ${cost}: accuracy ${fixed(p, 3)}, ${fixed(row.t_sel, 1)} s per selection; formula ${fixed(row.formula.mean, 1)}, confusion-table MI ${fixed(row.confusion.mean, 1)}, walk formula ${fixed(walk, 1)} bits per minute${typed ? `, typed ${fixed(typed.mean, 1)}` : ''}.`}>
      {E => {
        const out = [], size = 96, cell = size / 28, tot = C.map(r => r.reduce((a, b) => a + b, 0));
        out.push(<T key="ct" x={2} y={10} a="start" c={ink.neutral}>confusion table</T>);
        C.forEach((r, i) => r.forEach((v, j) => { if (v) out.push(<R key={`c${i}-${j}`} x={2 + j * cell} y={18 + i * cell} w={cell} h={cell} r={0} c="none" fill={i === j ? ink.line : ink.warn} o={Math.min(1, i === j ? v / tot[i] : 6 * v / tot[i])} sw={0} />); }));
        out.push(<R key="cf" x={2} y={18} w={size} h={size} r={0} c={ink.axis} sw={1} />);
        out.push(<T key="acc" x={size + 12} y={40} a="start" c={ink.text}>{`accuracy ${fixed(p, 3)}`}</T>);
        out.push(<T key="ts" x={size + 12} y={56} a="start" c={ink.muted}>{`${fixed(row.t_sel, 1)} s per selection`}</T>);
        const bx = 2, bw = E - 6, px = v => bx + (bw * v) / 30, y0 = size + 40;
        out.push(<T key="bt" x={2} y={y0 - 8} a="start" c={ink.neutral}>bits per minute</T>);
        bars.forEach(([name, v, c], i) => {
          const y = y0 + i * 26;
          out.push(<R key={`b${i}`} x={bx} y={y} w={Math.max(0.5, px(v) - bx)} h={8} r={0} c={c} fill={c} o={0.55} sw={0} />);
          out.push(<T key={`bl${i}`} x={bx} y={y + 20} a="start" c={c}>{`${name} ${fixed(v, 1)}`}</T>);
        });
        // timeline
        const top = y0 + 4 * 26 + 18, left = 4, right = E - 4, n = timeline.length, w = (right - left) / 18;
        out.push(<T key="tl" x={2} y={top - 6} a="start" c={ink.neutral}>{`one minute: ${n} selections`}</T>);
        timeline.forEach((s, i) => out.push(<R key={`s${i}`} x={left + i * w} y={top} w={w - 2} h={14} r={2} c={s.ok ? ink.line : ink.warn} fill={s.ok ? ink.line : ink.warn} o={0.5} sw={0} />));
        const last = timeline.length ? timeline[timeline.length - 1].prog : 0;
        out.push(<T key="pl" x={2} y={top + 32} a="start" c={ink.muted}>{`progress: ${String(last).replace('-', '−')} letters`}</T>);
        const maxP = Math.max(18, ...timeline.map(s => Math.abs(s.prog))), py = v => top + 80 - (34 * v) / maxP;
        out.push(<L key="z" plain c={ink.axis} sw={1} p={[[left, py(0)], [right, py(0)]]} />);
        out.push(<L key="pr" plain c={ink.line} sw={1.8} p={[[left, py(0)], ...timeline.map((s, i) => [left + (i + 1) * w - 1, py(s.prog)])]} />);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="repetitions" options={REPS.map((n, i) => [i, `${n}`])} value={ri} onChange={setRi} />
      <FlowChoice label="errors" options={[['even', 'even'], ['neighbour', 'neighbour']]} value={errors} onChange={setErrors} />
      <FlowChoice label="selections to clear an error" options={[[1, '1 (backspace)'], [2, '2 (backspace, confirm)']]} value={cost} onChange={setCost} />
    </FlowControls>
    <FlowReadout>At <strong>{REPS[ri]}</strong> repetition{REPS[ri] === 1 ? '' : 's'} the accuracy is <strong>{fixed(p, 3)}</strong>; the formula gives <strong>{fixed(row.formula.mean, 1)}</strong> bits per minute and a person could type <strong>{fixed(walk, 1)}</strong>{typed ? <> (simulated: <strong>{fixed(typed.mean, 1)}</strong>)</> : <> (not simulated for this setting)</>}.</FlowReadout>
  </FlowLab>;
}
