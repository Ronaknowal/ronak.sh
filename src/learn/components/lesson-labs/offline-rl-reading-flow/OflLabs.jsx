import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, Mark, R, T, fixed, ink, num, signed } from './OflShared.jsx';
import { plot } from './OflFigures.jsx';
import { SAILS, WINDS, pushed, score, stateIndex, tableQ, tipChance, trueValue, unpack, visitedShares, yard } from '../../../data/offline-rl-model.js';
import { iqm } from './OflRuns.jsx';
import { arms, choosing, notebooks } from '../../../data/offline-rl-results.js';

/* Labs of the offline RL lesson. */

const marks = (lo, hi) => { const d = [0.5, 1, 2, 5, 10, 20].find(t => (hi - lo) / t <= 5) ?? 50, out = []; for (let v = Math.ceil(lo / d) * d; v <= hi + 1e-9; v += d) out.push(v); return out; };

/* ------------------------------------------------------- where the 20 comes from */

export function PassesLab() {
  const [passes, setPasses] = useState(1), [gamma, setGamma] = useState(0.9), [critic, setCritic] = useState('line');
  const path = useMemo(() => Array.from({ length: 61 }, (_, n) => yard(n, gamma, critic)), [gamma, critic]);
  const q = path[passes], top = Math.max(...q.filter(v => v !== null)), best = q.indexOf(top), end = Math.max(...yard(3000, gamma, critic).filter(v => v !== null));
  const honest = 1 / (1 - gamma), high = Math.max(2, end, honest) * 1.04;
  return <FlowLab id="ofl-passes-lab" label="Where does the 20 come from?">
    <Canvas label={`Values of the three sails over the passes. After ${passes} passes: sail 0 ${fixed(q[0], 2)}, sail 1 ${fixed(q[1], 2)}, sail 2 ${q[2] === null ? 'left out' : fixed(q[2], 2)}.`} height={160} max={340}>
      {E => { const b = plot({ x0: 30, x1: E - 8, y0: 20, y1: 122, xs: [0, 60], ys: [0, high] }), line = a => path.map((row, n) => [b.x(n), b.y(row[a])]); return <g>
        <T x={2} y={11} a="start" c={ink.text}>value</T>
        {marks(0, high).map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[30, b.y(v)], [E - 8, b.y(v)]]} /><T x={25} y={b.y(v) + 3.6} a="end">{num(v)}</T></g>)}
        <L plain sw={1.8} dash="2 4" c={ink.truth} p={[[30, b.y(honest)], [E - 8, b.y(honest)]]} />
        <L plain sw={2.4} c={ink.logged} p={line(1)} /><L plain sw={1.4} c={ink.logged} p={line(0)} />
        {critic !== 'logged' && <L plain sw={2.4} dash="5 4" c={ink.missing} p={line(2)} />}
        <L plain c={ink.muted} p={[[b.x(passes), 20], [b.x(passes), 122]]} />
        {q.map((v, a) => v !== null && <Mark key={a} x={b.x(passes)} y={b.y(v)} c={a === 2 ? ink.missing : ink.logged} hollow={a === 2} size={a === 0 ? 2.8 : 4} />)}
        {[0, 20, 40, 60].map(v => <T key={v} x={v === 60 ? b.x(v) - 3 : b.x(v)} y={137}>{v}</T>)}<T x={(22 + E) / 2} y={153}>passes over the notebook</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'sail 1 (thick) and sail 0 (thin), logged', line: true, c: ink.logged }, ...(critic === 'logged' ? [] : [{ name: 'sail 2, never logged', line: true, dash: '5 4', c: ink.missing }]), { name: `best true value, ${num(honest, 2)}`, line: true, dash: '2 4', c: ink.truth }]} />
    <FlowControls>
      <FlowSlider name="Passes" value={passes} min={0} max={60} step={1} onChange={setPasses} format={v => String(v)} />
      <FlowSlider name="γ" value={gamma} min={0} max={0.95} step={0.05} onChange={setGamma} format={v => fixed(v, 2)} />
      <FlowChoice label="Sail 2 gets its value from" options={[['line', 'the line'], ['table', 'its start, 0'], ['logged', 'nowhere: left out']]} value={critic} onChange={setCritic} />
    </FlowControls>
    <FlowReadout>{passes === 0 ? <>Nothing has been learned yet; every value is 0.</> : <>Largest value: <strong>{fixed(top, 2)}</strong>, for sail {best}. After very many passes it is {fixed(end, 2)}. The best that a policy can truly get is {fixed(honest, 2)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- what the notebook lets you believe */

export const believe = (name, rule, start) => {
  const book = unpack(notebooks[name]), run = tableQ(book, rule === 'start' ? start : null, rule === 'five' ? 5 : 1);
  return { N: book.N, ...run, truth: trueValue(run.sails), calm: trueValue(run.sails, true), ...visitedShares(book.N, run.sails) };
};
const percent = v => (v > 0 && v < 0.005 ? 'under 1%' : `${Math.round(100 * v)}%`);
export function NotebookLab() {
  const [name, setName] = useState('careful'), [rule, setRule] = useState('start'), [start, setStart] = useState(0);
  const { N, sails, promise, truth, calm, untried, rare } = useMemo(() => believe(name, rule, start), [name, rule, start]);
  const row = wind => stateIndex(8, wind);
  return <FlowLab id="ofl-notebook-lab" label="What does this notebook let you believe?">
    <Canvas label={`Eight miles from the goal: number of tries for each wind and sail, and the chosen sail. ${[0, 1, 2, 3, 4].map(w => `Wind ${w}: sail ${sails[row(w)]}, tried ${N[row(w)][sails[row(w)]]} times`).join('. ')}.`} height={150} max={270}>
      {E => { const w = (E - 40) / SAILS, h = 21, x0 = 34, y0 = 16; return <g>
        <T x={x0 - 5} y={10} a="end">wind</T><T x={x0 + 2.5 * w} y={10} c={ink.text}>tries, 8 miles from the goal</T>
        {Array.from({ length: WINDS }, (_, wind) => <g key={wind}><T x={x0 - 6} y={y0 + wind * h + 14} a="end">{wind}</T>
          {N[row(wind)].map((n, a) => <g key={a}><R x={x0 + a * w} y={y0 + wind * h} w={w} h={h} r={0} sw={0.8} c={ink.axis} fill={tipChance(wind, a) > 0 ? ink.warn : ink.fill} o={tipChance(wind, a) > 0 ? 0.2 : 1} /><T x={x0 + (a + 0.5) * w} y={y0 + wind * h + 14} c={n ? ink.logged : ink.muted}>{n}</T></g>)}
        </g>)}
        {Array.from({ length: WINDS }, (_, wind) => { const a = sails[row(wind)], none = N[row(wind)][a] === 0; return <R key={wind} x={x0 + a * w + 1.5} y={y0 + wind * h + 1.5} w={w - 3} h={h - 3} r={2} sw={2.4} c={none ? ink.missing : ink.truth} dash={none ? '4 3' : undefined} />; })}
        {Array.from({ length: SAILS }, (_, a) => <T key={a} x={x0 + (a + 0.5) * w} y={y0 + 5 * h + 12}>{a}</T>)}<T x={x0 + 2.5 * w} y={y0 + 5 * h + 26}>sail</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'chosen sail, tried', shape: 'square', hollow: true, c: ink.truth }, { name: 'chosen sail, never tried', shape: 'square', hollow: true, c: ink.missing }, { name: 'the cart can tip over here (the program does not know)', shape: 'square', hollow: true, c: ink.warn }]} />
    <FlowControls>
      <FlowChoice label="Notebook" options={['careful', 'master', 'mixed', 'random'].map(k => [k, k])} value={name} onChange={setName} />
      <FlowChoice label="Which sails may be chosen" options={[['start', 'all'], ['one', 'tried'], ['five', 'tried 5 times']]} value={rule} onChange={setRule} />
      {rule === 'start' && <FlowSlider name="An untried sail is worth" value={start} min={-20} max={5} step={1} onChange={setStart} format={v => num(v)} />}
    </FlowControls>
    <FlowReadout>The program promises {fixed(promise, 2)}. The truth is <strong>{fixed(truth, 2)}</strong> (normalised score {fixed(score(truth), 0)}). It sets an untried sail in {percent(untried)} of the hours and a sail with 1 to 4 tries in {percent(rare)}. {name === 'careful' || name === 'master' ? <>The calm twin would give the same notebook, and there this policy is worth {fixed(calm, 2)}.</> : <>In the calm twin the dangerous sails would have left other lines.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- the penalty */

export function PenaltyLab() {
  const [share, setShare] = useState(0.2), [wish, setWish] = useState(0.7), [c, setC] = useState(1);
  const beta = [1 - share, share], pi = [1 - wish, wish], { q, learned, truth } = pushed([2, 3], beta, pi, c);
  const rows = [['common', 2, q[0]], ['rare', 3, q[1]], ['average', truth, learned]].map((r, i) => (i < 2 ? [`${i ? 'action 2' : 'action 1'}`, r[1], r[2]] : r));
  const lo = Math.min(-1, Math.floor(Math.min(...rows.map(r => r[2])))), hi = Math.max(4, Math.ceil(Math.max(...rows.map(r => r[2]))));
  const same = Math.abs(share - wish) < 1e-9 || c === 0, move = a => (Math.abs(q[a] - 2 - a) < 0.005 ? 'does not move' : q[a] > 2 + a ? `rises by ${fixed(q[a] - 2 - a, 2)}` : `falls by ${fixed(2 + a - q[a], 2)}`);
  return <FlowLab id="ofl-penalty-lab" label="Who is pushed down, and who up?">
    <Canvas label={`Action 1: from 2 to ${fixed(q[0], 2)}. Action 2: from 3 to ${fixed(q[1], 2)}. Average under the policy: from ${fixed(truth, 2)} to ${fixed(learned, 2)}.`} height={134} max={340}>
      {E => { const x = v => 66 + (v - lo) / (hi - lo) * (E - 78); return <g>
        {marks(lo, hi).map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[x(v), 6], [x(v), 100]]} /><T x={x(v)} y={113}>{num(v)}</T></g>)}<T x={(66 + E) / 2} y={128}>value</T>
        {rows.map(([name, before, after], i) => { const y = 20 + i * 32, gap = x(after) - x(before); return <g key={name}><T x={2} y={y + 3.6} a="start" c={ink.text} b={i === 2}>{name}</T>
          {Math.abs(gap) > 12 && <L sw={2.4} c={gap > 0 ? ink.logged : ink.missing} p={[[x(before) + 5 * Math.sign(gap), y], [x(after) - 5 * Math.sign(gap), y]]} />}
          <Mark x={x(after)} y={y} c={ink.care} size={4} /><Mark x={x(before)} y={y} c={ink.truth} hollow size={4} /></g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'target (here the truth)', shape: 'circle', hollow: true, c: ink.truth }, { name: 'learned', shape: 'circle', c: ink.care }]} />
    <FlowControls>
      <FlowSlider name="Notebook’s share of action 2" value={share} min={0.05} max={0.95} step={0.05} onChange={setShare} format={v => fixed(v, 2)} />
      <FlowSlider name="Policy’s share of action 2" value={wish} min={0} max={1} step={0.05} onChange={setWish} format={v => fixed(v, 2)} />
      <FlowSlider name="c_cql" value={c} min={0} max={2} step={0.1} onChange={setC} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>{same ? <>Nothing moves{c === 0 ? ': there is no penalty' : ': the policy wants exactly what the notebook holds'}. The policy’s value is {fixed(learned, 2)}, as it should be.</> : <>Action 1 {move(0)}, action 2 {move(1)}. The policy’s value is learned as <strong>{fixed(learned, 2)}</strong>; the truth is {fixed(truth, 2)}, so the gap is {signed(learned - truth, 2)}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------- choosing without a trip */

/* A policy: [arm, true score, promise or null, fitted value, share of logged hours with a rarely or never tried choice]. */
export const rules = {
  promise: ['highest promise', 'promise'], fitted: ['highest fitted value', 'fitted'], filter: ['drop, then highest fitted', 'fitted'], clone: ['always the clone', 'fitted'], trips: ['always the best 30%', 'fitted'],
};
const first = (list, key) => list.reduce((best, p) => (best === null || p[key] > best[key] ? p : best), null);
export function choose(policies, rule) {
  const clone = policies[5], trips = policies[9];
  if (rule === 'clone') return clone;
  if (rule === 'trips') return trips;
  if (rule === 'promise') return first(policies.filter(p => p[2] !== null), 2);
  return first(rule === 'filter' ? policies.filter(p => p[4] <= 0.05) : policies, 3) ?? clone;
}
const TOP = 30, LOW = -30, amount = v => (Math.abs(v) < 1000 ? fixed(v, 2) : Math.round(v).toLocaleString('en-US').replace('-', '−'));
export function ChooseLab() {
  const [name, setName] = useState('mixed'), [rule, setRule] = useState('promise'), [book, setBook] = useState(1);
  const all = choosing[name], at = Math.min(book, all.length), policies = all[at - 1], pick = choose(policies, rule), best = Math.max(...policies.map(p => p[1]));
  const lost = iqm(all.map(list => Math.max(...list.map(p => p[1])) - choose(list, rule)[1]));
  const key = rule === 'promise' ? 2 : 3, shown = policies.filter(p => p[key] !== null), gone = rule === 'filter' ? policies.filter(p => p[4] > 0.05).length : 0;
  const xs = shown.map(p => p[key]), lo = Math.max(LOW, Math.min(-20, ...xs)), hi = Math.min(TOP, Math.max(0, ...xs)), over = xs.filter(v => v > TOP).length, under = xs.filter(v => v < LOW).length;
  return <FlowLab id="ofl-choose-lab" label="Which policy would you send out?">
    <Canvas label={`${shown.length} trained policies of one notebook: the ${rule === 'promise' ? 'promise' : 'fitted value'} across, the true normalised score up. The rule picks a policy with score ${fixed(pick[1], 0)}; the best has ${fixed(best, 0)}.`} height={172} max={340}>
      {E => { const b = plot({ x0: 34, x1: E - 10, y0: 21, y1: 132, xs: [lo, hi], ys: [-30, 104] }), at = v => b.x(Math.max(lo, Math.min(v, hi))); return <g>
        <T x={2} y={11} a="start" c={ink.text}>true score (a user cannot see it)</T>
        {[0, 50, 100].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[34, b.y(v)], [E - 10, b.y(v)]]} /><T x={29} y={b.y(v) + 3.6} a="end">{v}</T></g>)}
        {marks(lo, hi).map(v => <T key={v} x={Math.min(b.x(v), E - 10)} y={147}>{num(v)}</T>)}<T x={(34 + E) / 2} y={163}>{rule === 'promise' ? 'promise at the start' : 'fitted value at the start'}</T>
        {shown.map((p, i) => { const out = rule === 'filter' && p[4] > 0.05, c = p[0] < 2 ? ink.logged : p[0] === 2 ? ink.missing : ink.care; return <Mark key={i} x={at(p[key])} y={b.y(p[1])} shape={['circle', 'square', 'cross', 'triangle', 'diamond'][p[0]]} c={c} size={3} hollow={out} />; })}
        <C x={at(pick[key])} y={b.y(pick[1])} r={8} c={ink.truth} fill="none" sw={2.2} /></g>; }}
    </Canvas>
    <Key items={[['circle', ink.logged], ['square', ink.logged], ['cross', ink.missing], ['triangle', ink.care], ['diamond', ink.care]].map(([shape, c], i) => ({ name: arms[i], shape, c })).slice(rule === 'promise' ? 2 : 0)
      .concat({ name: 'the pick', shape: 'circle', hollow: true, c: ink.truth }, over ? [{ name: `${over} above ${TOP}, drawn at the right edge; the highest is ${amount(Math.max(...xs))}`, shape: 'cross', c: ink.missing }] : [], under ? [{ name: `${under} below −30, drawn at the left edge; the lowest is ${amount(Math.min(...xs))}`, shape: 'cross', c: ink.missing }] : [])} />
    <FlowControls>
      <FlowChoice label="Kind of notebook" options={['mixed', 'random', 'careful'].map(k => [k, k])} value={name} onChange={setName} />
      <FlowChoice label="Rule" options={Object.entries(rules).map(([k, v]) => [k, v[0]])} value={rule} onChange={setRule} />
      <FlowSlider name="Notebook number" value={at} min={1} max={all.length} step={1} onChange={setBook} format={v => `${v} of ${all.length}`} />
    </FlowControls>
    <FlowReadout>Here the rule picks {arms[pick[0]]}{pick[2] !== null ? ` with the promise ${amount(pick[2])}` : ''}, true score <strong>{fixed(pick[1], 0)}</strong>; the best of the 30 has {fixed(best, 0)}.{rule === 'filter' ? ` The filter dropped ${gone} of 30${gone === 30 ? ', so the clone is sent' : ''}.` : ''} Over all {all.length} {name} notebooks this rule loses {fixed(lost, 1)} points (mean of the middle half).</FlowReadout>
  </FlowLab>;
}
