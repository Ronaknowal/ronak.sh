import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, T, fixed, ink, signed } from './AzrShared.jsx';
import { Slots } from './AzrFigures.jsx';
import { after, evenChances, firstBest, flatVisits, getBoard, getFutures, startSearch, terms, visits, wrongArrows } from '../../../data/alphazero-model.js';
import { loops } from '../../../data/alphazero-results.js';

/* Labs of the AlphaZero lesson. Searches run in the page; the loops of the repeat lab are read from repeat.py's results. */

const list = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const word = q => (q > 0 ? 'wins' : q < 0 ? 'loses' : 'draws');

const lookBoards = [['p', 'after 1, 3, 3, 2', [1, 3, 3, 2]], ['third', 'after 2, 4, 2, 2', [2, 4, 2, 2]], ['empty', 'empty board', []]];
export function LookLab() {
  const [at, setAt] = useState('p'), [n, setN] = useState(0);
  const root = after(...lookBoards.find(([k]) => k === at)[2]), b = getBoard();
  const search = useMemo(() => { const s = startSearch(b, root, x => b.prior[x], x => b.value[x]); for (let i = 0; i < n; i++) s.simulate(); return s; }, [b, root, n]);
  const t = terms(search.top), next = firstBest(t.map(x => (x ? x.mean + x.bonus : -Infinity))), last = search.log.at(-1);
  const open = [0, 1, 2, 3].filter(a => t[a]);
  const move = k => { setAt(k); setN(0); };
  return <FlowLab id="azr-look-lab" label="Where does the next simulation go, and why?">
    <Canvas label={`Alma to move. ${open.map(a => `Slot ${a + 1}: ${search.top.N[a]} visits, mean ${fixed(t[a].mean, 2)}, bonus ${fixed(t[a].bonus, 2)}`).join('; ')}.`} height={196} max={300}>
      {E => <g><Slots s={root} x={E / 2 - 38} y={2} u={19} />
        {[['slot', 0.06], ['visits', 0.25], ['mean', 0.47], ['bonus', 0.7], ['score', 0.92]].map(([h, x]) => <T key={h} x={E * x + 2} y={112} c={ink.muted}>{h}</T>)}
        {open.map((a, i) => { const y = 131 + i * 18, on = a === next, c = on ? ink.text : ink.neutral; return <g key={a}>{on && <R x={1} y={y - 12} w={E - 2} h={17} c={ink.prior} />}
          <T x={E * 0.06 + 2} y={y} c={c} b={on}>{a + 1}</T><T x={E * 0.25 + 2} y={y} c={c}>{search.top.N[a]}</T><T x={E * 0.47 + 2} y={y} c={c}>{fixed(t[a].mean, 2)}</T><T x={E * 0.7 + 2} y={y} c={c}>{fixed(t[a].bonus, 2)}</T><T x={E * 0.92 + 2} y={y} c={c} b={on}>{fixed(t[a].mean + t[a].bonus, 2)}</T></g>; })}
      </g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Position" value={at} onChange={move} options={lookBoards.map(([k, name]) => [k, name])} />
      <FlowSlider name="Simulations done" value={n} onChange={setN} min={0} max={24} step={1} format={String} />
    </FlowControls>
    <FlowReadout>{last ? <>Simulation {n} went {last.path.length === 1 ? 'to slot' : 'through slots'} <strong>{last.path.join(', ')}</strong>, {last.how === 'end' ? 'reached an end' : 'opened a new place'} and brought back <strong>{signed(last.atRoot, 2)}</strong> for Alma.</> : 'No simulation yet. All means count as 0.'} The next one starts with slot <strong>{next + 1}</strong>, the highest score.</FlowReadout>
    <p className="azr-caption-note">Alma is to move. Hatched: closed. Scores are compared before rounding. If two are equal, the lower slot is taken.</p>
  </FlowLab>;
}

export function PriorLab() {
  const [power, setPower] = useState(4), [hidden, setHidden] = useState(0.05), [rest, setRest] = useState(0);
  const n = 2 ** power, prior = useMemo(() => [hidden, ...Array(3).fill((1 - hidden) / 3)], [hidden]);
  const N = useMemo(() => flatVisits([1, rest, rest, rest], prior, n), [prior, rest, n]);
  const share = N[0] / n, before = hidden + (1 - hidden) * rest, now = share + (1 - share) * rest, change = Math.abs(now - before) < 1e-9 ? 0 : now - before;
  return <FlowLab id="azr-prior-lab" label="When do the visits beat the first chances?">
    <Canvas label={`Good move: chance ${fixed(hidden, 2)}, share of visits ${fixed(share, 2)}. Each of the three others: chance ${fixed(prior[1], 2)}, shares ${N.slice(1).map(x => fixed(x / n, 2)).join(', ')}.`} height={138} max={300}>
      {E => { const w = E - 124; return <g>{N.map((count, a) => { const y = 4 + a * 34; return <g key={a}><T x={2} y={y + 15} a="start" c={a ? ink.muted : ink.text} b={!a}>{a ? `other ${a}` : 'good move'}</T>
        <R x={66} y={y} w={w} h={9} r={0} c={ink.wall} sw={1} /><R x={66} y={y} w={w * prior[a]} h={9} r={0} c={ink.prior} /><T x={E - 2} y={y + 9} a="end" c={ink.prior}>{fixed(prior[a], 3)}</T>
        <R x={66} y={y + 14} w={w} h={9} r={0} c={ink.wall} sw={1} /><R x={66} y={y + 14} w={w * count / n} h={9} r={0} c={ink.visits} fill={ink.visits} /><T x={E - 2} y={y + 23} a="end" c={ink.visits}>{fixed(count / n, 3)}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Simulations" value={power} onChange={setPower} min={0} max={11} step={1} format={v => (2 ** v).toLocaleString('en-US')} />
      <FlowSlider name="Chance of the good move" value={hidden} onChange={setHidden} min={0.01} max={0.4} step={0.01} format={v => fixed(v, 2)} />
      <FlowSlider name="Value of the others" value={rest} onChange={setRest} min={-0.5} max={1} step={0.25} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>The good move, worth 1, was visited <strong>{N[0].toLocaleString('en-US')}</strong> {N[0] === 1 ? 'time' : 'times'}. A move drawn from the first chances is worth {fixed(before, 3)} on average, one drawn from the visits <strong>{fixed(now, 3)}</strong>: {change > 0 ? 'better' : change < 0 ? 'worse' : 'no change'}.</FlowReadout>
    <Key items={[{ name: 'first chance', shape: 'square', c: ink.prior, hollow: true }, { name: 'share of the visits', shape: 'square', c: ink.visits }]} />
  </FlowLab>;
}

export function RepeatLab() {
  const [start, setStart] = useState('hunch'), [n, setN] = useState(4), [round, setRound] = useState(1);
  const rows = loops[start][n], now = rows[round], wrong = now.wrong.reduce((a, b) => a + b, 0);
  return <FlowLab id="azr-repeat-lab" label="How far does repeating carry each search?">
    <Canvas label={`Share of right choices after rounds 0 to 20: ${rows.map(r => fixed(r.share, 3)).join(', ')}.`} height={154} max={320}>
      {E => { const x = r => 34 + r / 20 * (E - 48), y = v => 120 - (v - 0.3) / 0.7 * 108; return <g>
        {[0.4, 0.6, 0.8, 1].map(v => <g key={v}><L plain c={ink.wall} sw={1} p={[[x(0), y(v)], [x(20), y(v)]]} /><T x={28} y={y(v) + 3.6} a="end" c={ink.muted}>{fixed(v, 1)}</T></g>)}
        <L plain c={ink.alma} sw={2} p={rows.map((r, i) => [x(i), y(r.share)])} /><C x={x(round)} y={y(now.share)} r={4.5} c={ink.alma} fill={ink.ground} sw={2.2} />
        {[0, 5, 10, 15, 20].map(r => <T key={r} x={x(r)} y={135} c={ink.muted}>{r}</T>)}<T x={x(20)} y={148} a="end" c={ink.muted}>round</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Start" value={start} onChange={setStart} options={[['hunch', 'her hunch'], ['even', 'even chances, value 0']]} />
      <FlowChoice label="Simulations" value={n} onChange={setN} options={[[1, '1'], [2, '2'], [4, '4'], [16, '16']]} />
      <FlowSlider name="Round" value={round} onChange={setRound} min={0} max={20} step={1} format={String} />
    </FlowControls>
    <FlowReadout>After round {round}: right in <strong>{fixed(now.share * 100, 1)}%</strong> of the decision positions, wrong in {wrong.toLocaleString('en-US')}. Against a perfect Bruno, Alma, moving first from the empty board, gives away <strong>{now.lost}</strong> of the 2 points between a win and a loss.</FlowReadout>
    <p className="azr-caption-note">Height: share of decision positions in which the most visited slot is a best one. In round 0 it is the favourite before any search. Equal scores, visits or chances: the lowest slot is taken. Another rule changes some of these results, as the text above says.</p>
  </FlowLab>;
}

const futureBoards = [['a', 'after 3, 3', [3, 3]], ['b', 'after 1, 3, 3, 2', [1, 3, 3, 2]], ['c', 'after 2, 4, 2, 2', [2, 4, 2, 2]]];
export function FutureLab() {
  const [at, setAt] = useState('b'), [power, setPower] = useState(4), [faults, setFaults] = useState(0);
  const b = getBoard(), f = getFutures(), s = after(...futureBoards.find(([k]) => k === at)[2]), n = 2 ** power;
  const table = useMemo(() => (faults ? { ...f.table, child: wrongArrows(f.table, faults / 100) } : f.table), [f, faults]);
  const onBoard = useMemo(() => visits(b, s, x => evenChances(b.legal[x]), () => 0, n), [b, s, n]);
  const inNumbers = useMemo(() => visits(table, f.id[s], x => evenChances(table.legal[x]), () => 0, n), [f, table, s, n]);
  const same = onBoard.every((x, a) => x === inNumbers[a]), pick = firstBest(inNumbers), open = [0, 1, 2, 3].filter(a => b.legal[s][a]);
  const who = b.discs[s] % 2 ? 'Bruno' : 'Alma', good = open.filter(a => b.q[s][a] === b.v[s]).map(a => a + 1);
  return <FlowLab id="azr-future-lab" label="Does the search need the board?">
    <Canvas label={`Visits on the board ${open.map(a => onBoard[a]).join(', ')}; visits in the future numbers ${open.map(a => inNumbers[a]).join(', ')}, for slots ${open.map(a => a + 1).join(', ')}.`} height={112 + open.length * 17} max={300}>
      {E => <g><Slots s={s} x={E * 0.27 - 38} y={2} u={19} /><R x={E * 0.76 - 38} y={28} w={76} h={40} c={ink.prior} fill={ink.ground} /><T x={E * 0.76} y={44} c={ink.muted}>number</T><T x={E * 0.76} y={59} c={ink.text} b>{f.id[s]}</T>
        <T x={2} y={106} a="start" c={ink.muted}>slot</T><T x={E * 0.27} y={106} c={ink.muted}>visits</T><T x={E * 0.76} y={106} c={ink.muted}>visits</T>
        {open.map((a, i) => <g key={a}><T x={10} y={124 + i * 17} a="start">{a + 1}</T><T x={E * 0.27} y={124 + i * 17} c={ink.text}>{onBoard[a]}</T><T x={E * 0.76} y={124 + i * 17} c={ink.prior}>{inNumbers[a]}</T></g>)}</g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Position" value={at} onChange={setAt} options={futureBoards.map(([k, name]) => [k, name])} />
      <FlowSlider name="Simulations" value={power} onChange={setPower} min={0} max={8} step={1} format={v => String(2 ** v)} />
      <FlowChoice label="Wrong arrows" value={faults} onChange={setFaults} options={[[0, 'none'], [5, 'one in 20'], [20, 'one in 5']]} />
    </FlowControls>
    <FlowReadout>The two columns are <strong>{same ? 'the same' : 'different'}</strong>. In the numbers, slot <strong>{pick + 1}</strong> has the most visits; on the true board it {word(b.q[s][pick])}. {good.length === open.length ? 'All open slots are equally good here.' : `Best for ${who}: slot${good.length > 1 ? 's' : ''} ${list(good)}.`}</FlowReadout>
    <p className="azr-caption-note">Hatched: closed. Left: the search on the board. Right: the search in future numbers only. Both start with even chances and value 0 everywhere. If two slots have equal visits, the lower one counts.</p>
  </FlowLab>;
}
