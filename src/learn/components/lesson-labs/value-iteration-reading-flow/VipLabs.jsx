import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { ACTIONS, CELLS, START } from '../../../data/mdp-models.js';
import { JOBS, gridActionValues, improveOnce, jobLines, jobRounds, jobSweeps, policyIteration, stopWhenSmall } from '../../../data/value-iteration-models.js';
import { Board } from './VipFigures.jsx';
import { C, Canvas, Key, L, T, cellName, ink, mapSize, num } from './VipShared.jsx';

/* ------------------------------------------------------------ sections 3 and 4: improve from any start */

const all = a => Array(CELLS.length).fill(a), target = policyIteration(all(3)).at(-1).moves;
export function ImproveLab() {
  const [{ moves, changed, rounds }, setState] = useState({ moves: all(3), changed: null, rounds: 0 });
  const { v, better, moves: next } = improveOnce(moves), todo = CELLS.flatMap((_, s) => (better[s] ? [s] : []));
  const turn = s => setState({ moves: moves.map((a, i) => (i === s ? [3, 2, 0, 1][a] : a)), changed: null, rounds: 0 });
  const improve = () => setState({ moves: next, changed: moves.map((a, s) => a !== next[s]), rounds: rounds + 1 });
  const done = !todo.length, same = moves.every((a, s) => a === target[s]);
  return <FlowLab id="vip-improve-lab" label="Does improving lead to the same policy from every start?">
    <Canvas live max={330} height={E => mapSize(E).height} label="The policy and its exact values. Select a cell to turn its arrow.">
      {E => <Board E={E} moves={moves} v={v} changed={changed} better={better} onPick={turn} describe={s => `Cell ${cellName(s)}: ${ACTIONS[moves[s]]}, value ${num(v[s], 2, true)}. Turn the arrow.`} />}
    </Canvas>
    <FlowReadout>Start: <strong>{num(v[START], 2, true)}</strong>. {done ? <>No arrow can be improved{same ? ': the best policy' : ''}.</> : <>Better moves in {todo.length} {todo.length === 1 ? 'cell' : 'cells'}.</>} Rounds: {rounds}.</FlowReadout>
    <FlowControls>
      <button type="button" disabled={done} onClick={improve}>Improve once</button>
      {[3, 2].map(a => <button key={a} type="button" onClick={() => setState({ moves: all(a), changed: null, rounds: 0 })}>All {ACTIONS[a]}</button>)}
    </FlowControls>
    <Key items={[{ name: 'a better move exists here', dot: true, c: ink.best }, { name: 'arrow just changed', box: true, hollow: true, c: '#ffffff' }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: one state, three jobs */

const jobHue = ['#e8e2d6', ink.pit, ink.value], jobDash = [undefined, '7 4', '2 3'];
export function JobsLab() {
  const [g, setG] = useState(0.95), [method, setMethod] = useState('sweeps'), [step, setStep] = useState(3);
  const sweeps = jobSweeps(g), rounds = jobRounds(g), best = rounds.at(-1).v, most = method === 'sweeps' ? Math.min(8, sweeps.length - 1) : rounds.length, k = Math.min(step, most);
  const V = sweeps[Math.min(k, sweeps.length - 1)], now = method === 'sweeps' ? V : rounds[k - 1].v;
  const pick = m => { setMethod(m); setStep(m === 'sweeps' ? 3 : 1); };
  return <FlowLab id="vip-jobs-lab" label="Why does policy iteration need so few rounds?">
    <Canvas max={360} height={204} label={`Three straight lines, one per job, and the diagonal. ${method === 'sweeps' ? `Value iteration after ${k} sweeps is at ${num(now, 2, true)}` : `Policy iteration after ${k} evaluations is at ${num(now, 2, true)}`}; the best value is ${num(best, 2, true)}.`}>
      {E => { const left = 20, bottom = 176, top = 1.12 * best, sx = (E - left - 6) / top, sy = 166 / top, x = v => left + sx * v, y = v => bottom - sy * v, path = [];
        if (method === 'sweeps') { for (let i = 0; i < k && i < sweeps.length - 1; i += 1) { path.push([x(sweeps[i]), y(sweeps[i])], [x(sweeps[i]), y(sweeps[i + 1])]); path.push([x(sweeps[i + 1]), y(sweeps[i + 1])]); } }
        else { let from = 0; path.push([x(0), y(0)]); rounds.slice(0, k).forEach(({ job, v }) => { path.push([x(from), y(jobLines(from, g)[job])], [x(v), y(v)]); from = v; }); }
        const marks = [0, 1, 2].map(i => i * (top > 14 ? 8 : top > 7 ? 5 : 2)).filter(v => v < top);
        return <g>
          <L plain p={[[left, 6], [left, bottom], [E, bottom]]} c={ink.axis} />{marks.map(v => <g key={v}><T x={x(v)} y={bottom + 13} c={ink.muted}>{v}</T>{v > 0 && <T x={left - 4} y={y(v) + 3.5} a="end" c={ink.muted}>{v}</T>}</g>)}
          <T x={E} y={bottom + 26} a="end" c={ink.muted}>V now</T><T x={left + 4} y={12} a="start" c={ink.muted}>V next</T>
          <L plain p={[[x(0), y(0)], [x(top), y(top)]]} c={ink.axis} sw={1.4} />
          {JOBS.map((_, j) => <L key={j} plain p={[[x(0), y(jobLines(0, g)[j])], [x(top), y(jobLines(top, g)[j])]]} c={jobHue[j]} dash={jobDash[j]} sw={1.8} />)}
          {path.length > 1 && <L plain p={path} c={ink.policy} sw={3} />}<C x={x(now)} y={y(now)} r={4} c={ink.policy} fill={ink.policy} /><C x={x(best)} y={y(best)} r={6.5} c={ink.best} fill="none" /></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Method" options={[['sweeps', 'value iteration'], ['rounds', 'policy iteration']]} value={method} onChange={pick} />
      <FlowSlider name={method === 'sweeps' ? 'Sweeps shown' : 'Evaluations shown'} value={k} min={1} max={most} step={1} onChange={setStep} />
      <FlowSlider name="Discount γ" value={g} min={0.5} max={0.99} step={0.01} onChange={v => setG(Number(v.toFixed(2)))} format={v => num(v, 2, true)} />
    </FlowControls>
    <FlowReadout>Now <strong>{num(now, 2, true)}</strong>, best {num(best, 2, true)}. Value iteration: <strong>{sweeps.length - 1}</strong> sweeps (last change below 0.01). Policy iteration: <strong>{rounds.length}</strong> {rounds.length === 1 ? 'evaluation' : 'evaluations'}.</FlowReadout>
    <Key items={[...JOBS.map(({ pay, on }, j) => ({ name: `job ${j + 1}: pays ${pay}, goes on with chance ${on}`, line: true, c: jobHue[j], dash: jobDash[j] })), { name: 'path of the method', line: true, c: ink.policy }, { name: 'best value', dot: true, hollow: true, c: ink.best }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: when to stop */

const DISCOUNTS = [0.9, 0.95, 0.98, 0.99, 0.995];
const SMALL = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001];
export function StopLab() {
  const [world, setWorld] = useState('offer'), [g, setG] = useState(0.99), [i, setI] = useState(5);
  const small = SMALL[i], run = stopWhenSmall(world, g, small), offer = world === 'offer', best = offer ? 0.11 / (1 - g) : policyIteration(all(3), g).at(-1).v[START];
  const curve = []; { const total = Math.max(12, Math.ceil(1.3 * run.sweeps)); let V = offer ? 0 : null;
    if (offer) for (let k = 0; k <= total; k += 1) { curve.push(V); V = 0.11 + g * V; }
    else curve.push(...gridCurve(g, total)); }
  const answer = offer ? (run.pi[0] ? 'the contract' : 'the cash') : null;
  return <FlowLab id="vip-stop-lab" label="When is a small change small enough?">
    <Canvas max={420} height={170} label={`${offer ? 'What the contract seems to be worth' : 'V at the start cell'} sweep by sweep. The run stops at sweep ${run.sweeps}, at ${num(curve[run.sweeps], 2, true)}; the true value is ${num(best, 2, true)}.`}>
      {E => { const n = curve.length - 1, low = Math.min(0, ...curve), high = Math.max(best, offer ? 10 : 0, ...curve) * 1.08, left = 24, x = k => left + (E - left - 4) * k / n, y = v => 140 - 116 * (v - low) / (high - low);
        const right = x(run.sweeps) > E * 0.6; return <g>
          <L plain p={[[left, 18], [left, 146]]} c={ink.axis} /><L plain p={[[left, y(0)], [E, y(0)]]} c={ink.axis} />
          <T x={0} y={10} a="start" c={ink.muted}>value</T><T x={E} y={161} a="end" c={ink.muted}>sweep</T>
          {[0, offer ? 10 : -2].map(v => <T key={v} x={left - 4} y={y(v) + 3.5} a="end" c={ink.muted}>{num(v)}</T>)}
          {offer && <L plain p={[[left, y(10)], [E, y(10)]]} c={ink.policy} sw={1.8} dash="7 4" />}
          <L plain p={[[left, y(best)], [E, y(best)]]} c={ink.best} sw={1.8} dash="2 3" />
          <L plain p={curve.map((v, k) => [x(k), y(v)])} c={ink.value} sw={2.6} />
          <L plain p={[[x(run.sweeps), 20], [x(run.sweeps), 146]]} c={ink.text} sw={2} /><C x={x(run.sweeps)} y={y(curve[run.sweeps])} r={4} c={ink.text} fill={ink.value} />
          <T x={x(run.sweeps)} y={161} a={right ? 'end' : run.sweeps < n / 5 ? 'start' : 'middle'} c={ink.text}>stop: sweep {run.sweeps.toLocaleString('en-US')}</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="World" options={[['offer', 'cash or contract'], ['grid', 'courier grid']]} value={world} onChange={setWorld} />
      <FlowSlider name="Stop at a change below" value={i} min={0} max={SMALL.length - 1} step={1} onChange={setI} format={v => String(SMALL[v])} />
      <FlowSlider name="Discount γ" value={DISCOUNTS.indexOf(g)} min={0} max={4} step={1} onChange={v => setG(DISCOUNTS[v])} format={v => String(DISCOUNTS[v])} />
    </FlowControls>
    <FlowReadout>{offer ? <>It takes <strong>{answer}</strong>. </> : null}Loss <strong>{num(run.loss, 2, true)}</strong>. Promised: at most {num(run.boundLargest, 2, true)} by the largest change, <strong>{num(run.boundSpan, 2, true)}</strong> by the span.</FlowReadout>
    <Key items={offer ? [{ name: 'contract, as the program sees it', line: true, c: ink.value }, { name: `contract, true worth ${num(best, 2, true)}`, line: true, c: ink.best, dash: '2 3' }, { name: 'cash: 10', line: true, c: ink.policy, dash: '7 4' }]
      : [{ name: 'V at the start cell', line: true, c: ink.value }, { name: `best value there, ${num(best, 2, true)}`, line: true, c: ink.best, dash: '2 3' }]} />
  </FlowLab>;
}
function gridCurve(g, total) {
  let V = CELLS.map(() => 0);
  const out = [0];
  for (let k = 1; k <= total; k += 1) { V = gridActionValues(V, g).map(row => Math.max(...row)); out.push(V[START]); }
  return out;
}
