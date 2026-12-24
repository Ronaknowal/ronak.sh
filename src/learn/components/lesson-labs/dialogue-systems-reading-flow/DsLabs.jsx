import { useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, ink, num } from './DsShared.jsx';
import { StateGrid } from './DsFigures.jsx';
import { HEARINGS, LAB_TURNS, MOVES, apart, cheapest, costOf, moveCosts, persist, policyFor, settle, tiers } from '../../../data/dialogue-systems-models.js';

const share = v => v.toFixed(2), exact = v => v.toFixed(3);

/* ------------------------------------------------------------ section 4: what does one mistake cost? */

export function MistakeLab() {
  const [mistake, setMistake] = useState(2), [wanted, setRepair] = useState(LAB_TURNS + 1);
  const repair = Math.max(wanted, mistake + 1), result = persist(mistake, repair), never = repair > LAB_TURNS;
  return <FlowLab id="ds-mistake-lab" label="How much does one mistake cost by the end of the conversation?">
    <StateGrid rows={result.rows} label={`Stored state after each of ${LAB_TURNS} turns. The ${result.slot} is wrong from turn ${mistake} ${never ? 'to the end' : `until it is corrected at turn ${repair}`}. ${result.wrong} of ${LAB_TURNS} rows are wrong.`} />
    <FlowControls>
      <FlowSlider name="Mistake at turn" value={mistake} min={1} max={5} step={1} onChange={setMistake} />
      <FlowSlider name="Corrected at turn" value={repair} min={mistake + 1} max={LAB_TURNS + 1} step={1} onChange={setRepair} format={v => (v > LAB_TURNS ? 'never' : v)} />
    </FlowControls>
    <FlowReadout>One missed update, <strong>{result.wrong}</strong> wrong {result.wrong === 1 ? 'state' : 'states'}. Update accuracy {exact(result.update)}, slot accuracy {exact(result.slotAccuracy)}, joint goal accuracy <strong>{exact(result.joint)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: which move is cheapest? */

const LOOK = { accept: { c: ink.state, dash: undefined }, implicit: { c: ink.user, dash: '7 3' }, explicit: { c: ink.system, dash: '2 3' }, 'ask again': { c: ink.best, dash: '10 3 2 3' } };
const BAND = { accept: 'accept', implicit: 'in passing', explicit: 'right?', 'ask again': 'ask again' };
const SAY = { accept: 'accept', implicit: 'confirm in passing', explicit: 'ask “is that right?”', 'ask again': 'ask again' };

export function ConfirmLab() {
  const [wrong, setWrong] = useState(20), [notices, setNotices] = useState(0.7), [p, setP] = useState(0.8);
  const { C } = settle(notices, wrong), costs = moveCosts(p, C, notices, wrong), move = cheapest(costs), bands = tiers(notices, wrong);
  const from = apart(bands.slice(1).map(([at]) => at), [0, 1, p]), shown = Object.fromEntries(MOVES.map((name, i) => [name, apart(MOVES.map(m => costs[m]))[i]]));
  const parts = bands.map(([, name], i) => (i === 0 ? `${SAY[name]} below ${from[0]}` : i === bands.length - 1 ? `then ${SAY[name]}` : `${SAY[name]} up to ${from[i]}`));
  const top = Math.max(3.4, 1.15 * (1 + C)), h = 140, y = v => 10 + (1 - v / top) * h;
  return <FlowLab id="ds-confirm-lab" label="Which move is cheapest at this belief?">
    <Canvas max={340} height={210} label={`Expected cost in turns of four moves against belief, from 0 to ${num(top, 1)}. The cheapest move is, from low to high belief: ${bands.length > 1 ? parts.join(', ') : SAY[move]}.`}>
      {E => { const x = v => 26 + v * (E - 40);
        const segment = name => { const at = v => moveCosts(v, C, notices, wrong)[name], a = at(0), b = at(1); let from = 0, to = 1;
          if (a > top) from = (a - top) / (a - b);
          if (b > top) to = 1;
          return [[x(from), y(at(from))], [x(to), y(at(to))]]; };
        return <g>
          {Array.from({ length: Math.floor(top) + 1 }, (_, i) => <g key={i}><L plain c="#2f2c28" sw={1} p={[[x(0), y(i)], [x(1), y(i)]]} /><T x={x(0) - 7} y={y(i) + 3.5} a="end" c={ink.muted}>{i}</T></g>)}
          {MOVES.map(name => <L key={name} plain c={LOOK[name].c} dash={LOOK[name].dash} sw={2.2} p={segment(name)} />)}
          <L plain c={ink.text} sw={1.2} p={[[x(p), y(top)], [x(p), y(0)]]} />
          <Mark x={x(p)} y={y(costs[move])} shape="circle" c={LOOK[move].c} size={5} />
          {bands.map(([start, name], i) => { const w = x(i + 1 < bands.length ? bands[i + 1][0] : 1) - x(start);
            return <g key={name + start}><R x={x(start)} y={y(0) + 6} w={w} h={18} r={0} c={LOOK[name].c} fill={ink.fill} sw={1.4} />
              {w > BAND[name].length * 6.4 + 8 && <T x={x(start) + w / 2} y={y(0) + 18.5} c={LOOK[name].c}>{BAND[name]}</T>}</g>; })}
          <T x={x(0)} y={y(0) + 40} c={ink.muted}>0</T><T x={x(0.5)} y={y(0) + 40} c={ink.muted}>belief in the best guess</T><T x={x(1)} y={y(0) + 40} c={ink.muted}>1</T>
        </g>; }}
    </Canvas>
    <Key items={MOVES.map(name => ({ name: `${SAY[name]} ${shown[name]}`, c: LOOK[name].c, dash: LOOK[name].dash, line: true }))} />
    <FlowControls>
      <FlowSlider name="Belief" value={p} min={0.02} max={1} step={0.02} onChange={setP} format={share} />
      <FlowSlider name="A wrong booking costs" value={wrong} min={2} max={60} step={2} onChange={setWrong} format={v => `${v} turns`} />
      <FlowSlider name="Users who notice" value={notices} min={0} max={1} step={0.05} onChange={setNotices} format={v => `${Math.round(100 * v)}%`} />
    </FlowControls>
    <FlowReadout>At belief {share(p)} the cheapest move is to <strong>{SAY[move]}</strong>, at {shown[move]} turns. {bands.length === 1 ? 'The same move is cheapest at every belief.' : <>From low to high belief: {parts.join(', ')}.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10: tuned on one user, used by another */

export function SimulatedUserLab() {
  const [simulated, setSimulated] = useState(1), [real, setReal] = useState(0.5);
  const policy = policyFor(simulated), promised = costOf(policy, simulated), paid = costOf(policy, real), best = settle(real).C;
  const [sim, now, least] = apart([promised, paid, best]), lost = Number(now) - Number(least), digits = now.split('.')[1].length;
  const top = 3.8, h = 140, y = v => 10 + (1 - v / top) * h, grid = Array.from({ length: 41 }, (_, i) => i / 40);
  return <FlowLab id="ds-simulated-user-lab" label="Does the policy that wins in simulation still win with other users?">
    <Canvas max={340} height={190} label={`Expected cost in turns against the share of errors the real user notices. The policy tuned on a simulated user who notices ${Math.round(100 * simulated)} percent costs ${num(costOf(policy, 0), 2)} at 0 percent and ${num(costOf(policy, 1), 2)} at 100 percent. The best possible policy costs ${num(settle(0).C, 2)} and ${num(settle(1).C, 2)}.`}>
      {E => { const x = v => 32 + v * (E - 50);
        return <g>
          {[0, 1, 2, 3].map(i => <g key={i}><L plain c="#2f2c28" sw={1} p={[[x(0), y(i)], [x(1), y(i)]]} /><T x={x(0) - 13} y={y(i) + 3.5} a="end" c={ink.muted}>{i}</T></g>)}
          <L plain c={ink.state} sw={2.2} dash="6 4" p={grid.map(u => [x(u), y(settle(u, 20, 60).C)])} />
          <L plain c={ink.user} sw={2.4} p={[0, 1].map(u => [x(u), y(costOf(policy, u))])} />
          <L plain c={ink.bad} sw={3} p={[[x(real), y(paid)], [x(real), y(best)]]} />
          <Mark x={x(simulated)} y={y(promised)} shape="diamond" c={ink.best} size={5} hollow /><Mark x={x(real)} y={y(paid)} shape="circle" c={ink.user} size={5} />
          <T x={x(0)} y={y(0) + 17} c={ink.muted}>0%</T><T x={x(1) - 4} y={y(0) + 17} c={ink.muted}>100%</T><T x={x(0.5)} y={y(0) + 33} c={ink.muted}>errors a user notices</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'tuned policy', c: ink.user, line: true }, { name: 'best possible', c: ink.state, line: true, dash: '6 4' }, { name: 'simulated user', c: ink.best, shape: 'diamond', hollow: true }, { name: 'real user', c: ink.user, shape: 'circle' }, { name: 'loss', c: ink.bad, line: true }]} />
    <FlowControls>
      <FlowSlider name="Simulated user notices" value={simulated} min={0} max={1} step={0.05} onChange={setSimulated} format={v => `${Math.round(100 * v)}%`} />
      <FlowSlider name="Real user notices" value={real} min={0} max={1} step={0.05} onChange={setReal} format={v => `${Math.round(100 * v)}%`} />
    </FlowControls>
    <FlowReadout>In simulation this policy costs {sim} turns. With the real user it costs <strong>{now}</strong>; the best possible is {least}, so {paid - best < 1e-9 ? 'nothing is lost' : <>{lost.toFixed(digits)} turns are lost</>}. Its moves: {HEARINGS.map(([p], i) => `${p} ${SAY[policy[i]]}`).join('; ')}.</FlowReadout>
  </FlowLab>;
}
