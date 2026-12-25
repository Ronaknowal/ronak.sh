import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { ACTIONS, BOTTOM_ROUTE, EVEN, LIVE, RANDOM_MOVES, START, batteryChance, bestPolicy, fadedTotal, fixPolicy, gridWorld, hourlyAverages, hoursLeft, journeys, valueOf } from '../../../data/mdp-models.js';
import { Battery, Canvas, GridMap, Key, L, R, T, arrowIn, cellName, ink, liveCells, mapSize, num, valueTint } from './MdpShared.jsx';

const G = 0.9;

/* ------------------------------------------------------------ section 4: hours left */

export function HoursLab() {
  const [h, setH] = useState(3), [chance, setChance] = useState(0.4);
  const rows = hoursLeft(6, chance), row = rows[h - 1], p = batteryChance(chance), { before, q, best } = row;
  const hours = n => `${n} ${n === 1 ? 'hour' : 'hours'}`;
  const sum = (s, a) => `${{ charged: { easy: '3', rush: '5' }, low: { easy: '0', rush: '−1' } }[s][a]} + ${num(p[s][a], 1)} × ${num(before.charged)} + ${num(1 - p[s][a], 1)} × ${num(before.low)}`;
  const verdict = s => (best[s] === 'tie' ? 'a tie' : best[s]);
  return <FlowLab id="mdp-hours-lab" label="How does the best action depend on the hours left and on how fast a low battery recovers?">
    <Canvas max={420} height={146} label={`Best action and value for 6 to 1 hours left when an easy hour recharges a low battery with chance ${num(chance, 1)}. With ${hours(h)} left: charged ${verdict('charged')}, ${num(row.v.charged)}; low ${verdict('low')}, ${num(row.v.low)}.`}>
      {E => { const w = E / 6; return <g>
        <T x={0} y={10} a="start" c={ink.muted}>hours left</T>
        {rows.map((r, i) => { const x = E - w * (i + 0.5), on = r.h === h; return <g key={r.h}>
          <R x={x - w / 2 + 1.5} y={15} w={w - 3} h={128} c={on ? '#ffffff' : '#3a3631'} sw={on ? 2.4 : 1} />
          <T x={x} y={28} c={on ? ink.text : ink.muted} b={on}>{r.h}</T>
          {['charged', 'low'].map((s, j) => { const y = 36 + 54 * j; return <g key={s}><Battery x={x - 10} y={y} w={20} state={s} />
            <T x={x} y={y + 25} c={ink[r.best[s]] ?? ink.text} b>{r.best[s]}</T><T x={x} y={y + 39} c={ink.text}>{num(r.v[s])}</T></g>; })}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'charged', battery: 'charged' }, { name: 'low', battery: 'low' }]} />
    <FlowControls>
      <FlowSlider name="Hours left" value={h} min={1} max={6} step={1} onChange={setH} />
      <FlowSlider name="Chance that an easy hour recharges a low battery" value={chance} min={0.1} max={0.9} step={0.1} onChange={v => setChance(Number(v.toFixed(1)))} format={v => num(v, 1)} />
    </FlowControls>
    <FlowReadout>With {hours(h)} left and a <strong>charged</strong> battery: easy {sum('charged', 'easy')} = <strong>{num(q.charged.easy)}</strong>, rush {sum('charged', 'rush')} = <strong>{num(q.charged.rush)}</strong>. Best: {verdict('charged')}.</FlowReadout>
    <FlowReadout>With a <strong>low</strong> battery: easy {sum('low', 'easy')} = <strong>{num(q.low.easy)}</strong>, rush {sum('low', 'rush')} = <strong>{num(q.low.rush)}</strong>. Best: {verdict('low')}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: discount */

export function FadeLab() {
  const [g, setG] = useState(0.5), hours = 10;
  const rush = hourlyAverages('rush', hours), easy = hourlyAverages('easy', hours), totals = { rush: fadedTotal('rush', g), easy: fadedTotal('easy', g) };
  const gap = totals.easy - totals.rush, ahead = gap > 0 ? 'Riding easy' : 'Rushing', most = Math.max(totals.rush, totals.easy);
  return <FlowLab id="mdp-fade-lab" label="At which discount does the early money stop winning?">
    <Canvas max={420} height={184} label={`Average reward of each hour multiplied by its discount, gamma ${num(g)}. Total over all hours: rush ${num(totals.rush)}, easy ${num(totals.easy)}.`}>
      {E => { const w = E / hours; return <g>
        {rush.map((_, k) => { const f = g ** k; return <g key={k}><R x={w * k + 2} y={106 - 18 * rush[k] * f} w={w / 2 - 3} h={18 * rush[k] * f} c={ink.rush} fill={ink.rush} r={0} sw={1} /><R x={w * (k + 0.5)} y={106 - 18 * easy[k] * f} w={w / 2 - 3} h={18 * easy[k] * f} c={ink.easy} r={0} sw={1.4} /><T x={w * (k + 0.5)} y={119} c={ink.muted}>{k}</T></g>; })}
        <L plain p={[[0, 106], [E, 106]]} c={ink.axis} /><T x={E} y={11} a="end" c={ink.muted}>faded reward, hours 0 to 9</T>
        <T x={0} y={136} a="start" c={ink.neutral}>total over all hours</T>
        {['rush', 'easy'].map((a, i) => <g key={a}><T x={0} y={154 + 20 * i} a="start" c={ink[a]}>{a}</T><R x={32} y={144.5 + 20 * i} w={(E - 80) * totals[a] / most} h={12} c={ink[a]} fill={a === 'rush' ? ink.rush : 'none'} r={1} /><T x={E} y={154 + 20 * i} a="end" c={ink.text} b>{num(totals[a], 2, true)}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'rush when charged', box: true, c: ink.rush }, { name: 'easy when charged', box: true, hollow: true, c: ink.easy }]} />
    <FlowControls><FlowSlider name="Discount γ" value={g} min={0} max={0.98} step={0.01} onChange={v => setG(Number(v.toFixed(2)))} format={v => num(v)} /></FlowControls>
    <FlowReadout>{ahead} is ahead by <strong>{num(Math.abs(gap))}</strong>: {num(Math.max(totals.easy, totals.rush))} against {num(most === totals.easy ? totals.rush : totals.easy)}. Hour 5 counts {num(g ** 5, 3)} of its reward.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: set the arrows */

const plain = gridWorld(-1);
function Moves({ x, y, cell, list, bold }) {
  const n = Math.min(17, 0.26 * cell);
  const from = list.length === 1 ? -n / 2 : 2, to = list.length === 1 ? n / 2 + 2 : n;
  return list.map(a => { const [[x1, y1], [x2, y2]] = arrowIn(x, y, a, 1), dx = x2 - x1, dy = y2 - y1;
    return <L key={a} p={[[x + from * dx, y + from * dy], [x + to * dx, y + to * dy]]} c={a === bold ? ink.text : ink.muted} sw={a === bold ? 2.8 : 1.3} head={5} />; });
}
export function ArrowsLab() {
  const [state, setState] = useState({ moves: BOTTOM_ROUTE, note: null }), [cell, setCell] = useState(START);
  const { moves, note } = state, v = valueOf(moves, plain, G), fixed = fixPolicy(moves, plain);
  const say = a => (a === EVEN ? 'even chances' : ACTIONS[a]);
  const change = a => {
    const next = moves.map((old, s) => (s === cell ? a : old)), after = valueOf(next, plain, G);
    const moved = liveCells.filter(s => Math.abs(after[s] - v[s]) > 0.005);
    setState({ moves: next, note: { cell, a, moved, same: a === moves[cell] } });
  };
  const start = (which, name) => setState({ moves: which, note: { name } });
  const parts = fixed.P[cell].flatMap((p, t) => (p > 1e-12 && t < LIVE ? [`${num(p, 3)} × ${num(v[t], 2, true)}`] : []));
  const sentence = () => {
    if (!note) return 'Select a cell and give it another move.';
    if (note.name) return `All nine cells are set to the ${note.name}.`;
    const head = `Cell ${cellName(note.cell)} set to ${say(note.a)}: `;
    if (note.same) return `${head}it already had this move, so no value changed.`;
    if (!note.moved.length) return `${head}no value changed by more than 0.005.`;
    return `${head}${note.moved.length} of 9 values changed, ${note.moved.map(cellName).join(', ')}.`;
  };
  return <FlowLab id="mdp-arrows-lab" label="Which values change when one cell gets another move?">
    <Canvas live max={330} height={E => mapSize(E).height} label="Value of the current policy in each cell. Select a cell to change its move.">
      {E => <GridMap E={E} tint={valueTint(v)} picked={cell} onPick={setCell} describe={s => `Cell ${cellName(s)}: ${say(moves[s])}, value ${num(v[s])}`}
        inside={(s, x, y, size) => <g><T x={x} y={y - 0.18 * size} c={ink.text} b>{num(v[s], 2, true)}</T><Moves x={x} y={y + 0.17 * size} cell={0.78 * size} list={moves[s] === EVEN ? [0, 1, 2, 3] : [moves[s]]} bold={moves[s]} /></g>} />}
    </Canvas>
    <FlowReadout>Cell {cellName(cell)}: {num(fixed.r[cell], 2)} + 0.9 × ({parts.join(' + ')}) = <strong>{num(v[cell], 2, true)}</strong></FlowReadout>
    <FlowControls>
      <FlowChoice label={`Move in ${cellName(cell)}`} options={[...ACTIONS.map((a, i) => [i, a]), [EVEN, 'even chances']]} value={moves[cell]} onChange={change} />
      <button type="button" onClick={() => start(BOTTOM_ROUTE, 'bottom route')}>All: bottom route</button>
      <button type="button" onClick={() => start(RANDOM_MOVES, 'random moves')}>All: random moves</button>
    </FlowControls>
    <FlowReadout>{sentence()}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: pay per move */

export function PayLab() {
  const [pay, setPay] = useState(-1), [g, setG] = useState(0.9);
  const world = gridWorld(pay), { tied, moves, v } = bestPolicy(world, g), trip = journeys(moves, world);
  const percent = x => (x > 0 && x < 0.0005 ? 'under 0.05%' : `${num(100 * x, 1)}%`), several = tied.some(list => list.length > 1);
  return <FlowLab id="mdp-pay-lab" label="What does the best policy do when each move is paid, free or dear?">
    <Canvas max={330} height={E => mapSize(E).height} label={`Best moves when every move earns ${num(pay)} and gamma is ${num(g)}.`}>
      {E => <GridMap E={E} inside={(s, x, y, size) => <Moves x={x} y={y} cell={1.2 * size} list={tied[s]} bold={moves[s]} />} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pay per move" value={pay} min={-8} max={2} step={0.5} onChange={setPay} />
      <FlowChoice label="Discount γ" options={[[0.5, '0.5'], [0.7, '0.7'], [0.9, '0.9'], [0.99, '0.99']]} value={g} onChange={setG} />
    </FlowControls>
    <FlowReadout>{trip.never ? <>From the start this courier <strong>never delivers</strong>: moving on for ever is worth {num(v[START])}.</> : <>From the start it ends in the pit in <strong>{percent(trip.pit)}</strong> of episodes and takes <strong>{num(trip.steps, 2, true)}</strong> moves on average.</>}{several ? ' Some cells have several best moves: all are drawn, and the bold one is followed.' : ''}</FlowReadout>
  </FlowLab>;
}
