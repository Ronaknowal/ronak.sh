import { ACTIONS, CELLS, START } from '../../../data/mdp-models.js';
import { RUNS } from '../../../data/value-iteration-work.js';
import { policyIteration, staircase } from '../../../data/value-iteration-models.js';
import { C, Canvas, Figure, GridMap, Key, L, R, T, Table, arrowIn, bend, ink, mapSize, num, valueTint } from './VipShared.jsx';

const RIGHT = Array(CELLS.length).fill(3);
const rounds = policyIteration(RIGHT);

/* ------------------------------------------------------------ opening: the offer */

export function OfferFigure() {
  return <Figure id="vip-offer">
    <Canvas max={330} height={150} label="From the offer, taking the cash pays 10 and ends. Signing pays 0.11 and leads to the contract, which pays 0.11 every day for ever.">
      {E => { const x = 36, e = E - 34, box = (cx, cy, name, c) => <g><R x={cx - 33} y={cy - 12} w={66} h={24} c={c} fill={ink.fill} sw={2} /><T x={cx} y={cy + 3.5} c={c} b>{name}</T></g>;
        return <g>
          <L p={[[x + 34, 66], [e - 36, 32]]} c={ink.policy} sw={2} /><T x={(x + e) / 2 - 8} y={34} c={ink.policy}>cash +10</T>
          <L p={[[x + 34, 80], [e - 36, 110]]} c={ink.value} sw={2} /><T x={(x + e) / 2 - 10} y={114} c={ink.value}>sign +0.11</T>
          <L p={bend([e - 14, 125], [e, 158], [e + 14, 126])} c={ink.value} sw={2} /><T x={e - 18} y={146} a="end" c={ink.value}>+0.11 a day</T>
          {box(x, 73, 'offer', ink.text)}{box(e, 28, 'end', ink.muted)}{box(e, 113, 'contract', ink.value)}</g>; }}
    </Canvas>
    <figcaption>Boxes are states, arrows are actions with their pay. The contract leads back to itself, once a day.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 1: two operations */

export function LoopFigure() {
  return <Figure id="vip-two-operations">
    <Canvas max={340} height={122} label="Evaluate turns a policy into its values. Improve turns the values into a policy that is greedy for them. Then the circle starts again.">
      {E => { const l = 44, r = E - 44; return <g>
        <L p={bend([l + 10, 46], [E / 2, 4], [r - 10, 46])} c={ink.value} sw={2.2} /><T x={E / 2} y={17} c={ink.value} b>evaluate</T>
        <L p={bend([r - 10, 76], [E / 2, 118], [l + 10, 76])} c={ink.policy} sw={2.2} /><T x={E / 2} y={113} c={ink.policy} b>improve</T>
        <R x={l - 42} y={47} w={84} h={28} c={ink.policy} fill={ink.fill} sw={2} /><T x={l} y={64.5} c={ink.policy} b>policy</T>
        <R x={r - 42} y={47} w={84} h={28} c={ink.value} fill={ink.fill} sw={2} /><T x={r} y={64.5} c={ink.value} b>values</T></g>; }}
    </Canvas>
    <figcaption>The two operations of this lesson. One reads off how good a policy is, the other uses these numbers to change it.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: one question at one cell */

export function OneCellFigure() {
  const v = rounds[0].v, rows = [['0.8', '(0, 2)', num(v[2]), ink.value], ['0.1', '(1, 2)', num(v[4]), ink.pit], ['0.1', 'pit', '0', ink.muted]];
  return <Figure id="vip-one-cell">
    <Canvas max={320} height={132} label="From cell (1, 2), up lands in (0, 2) with chance 0.8, stays in (1, 2) with chance 0.1 and falls into the pit with chance 0.1. The old values there are 6.77, minus 9.32 and 0.">
      {E => { const x = (E - 236) / 2, dot = x + 92; return <g>
        <R x={x + 1} y={52} w={48} h={28} c={ink.text} fill={ink.fill} sw={2} /><T x={x + 25} y={69.5} c={ink.text} b>(1, 2)</T>
        <L plain p={[[x + 50, 66], [dot, 66]]} c={ink.policy} sw={2.4} /><T x={x + 70} y={59} c={ink.policy} b>up</T><C x={dot} y={66} r={4} c={ink.policy} fill={ink.policy} />
        <T x={E - x} y={11} a="end" c={ink.muted}>old value there</T>
        {rows.map(([p, name, value, c], i) => { const y = 30 + 36 * i; return <g key={name}><L p={[[dot + 4, 66 + 4 * (i - 1)], [x + 138, y]]} c={ink.line} sw={i ? 1.6 : 4} head={i ? 5.5 : 8} />
          <T x={dot + (i === 1 ? 30 : 17)} y={i === 1 ? 77 : y + (i ? 5 : 6)} c={ink.text}>{p}</T><T x={x + 143} y={y + 3.5} a="start" c={ink.text}>{name}</T><T x={E - x} y={y + 3.5} a="end" c={c} b>{value}</T></g>; })}</g>; }}
    </Canvas>
    <figcaption>One new move, then the old policy. A thicker arrow is a likelier landing.</figcaption>
  </Figure>;
}

/** A policy on the map: value on top, arrow below; changed arrows in a white frame. */
export function Board({ E, moves, v, changed, better, onPick, describe }) {
  return <GridMap E={E} tint={valueTint(v)} marked={changed} onPick={onPick} describe={describe}
    inside={(s, x, y, size) => <g>{better && better[s] && <C x={x + 0.37 * size} y={y + 0.36 * size} r={3.4} c={ink.best} fill={ink.best} />}<T x={x} y={y - 0.18 * size} c={ink.text} b>{num(v[s], 2, true)}</T><L p={arrowIn(x, y + 0.2 * size, moves[s], 0.34 * size)} c={ink.policy} sw={2.8} head={6} /></g>} />;
}
export function RoundsFigure() {
  const names = ['Evaluation 1: always right', 'Evaluation 2: six arrows changed', 'Evaluation 3: one arrow changed'];
  return <Figure id="vip-rounds"><div className="vip-pair">
    {rounds.map(({ moves, v }, k) => <div key={k}><p>{names[k]}</p>
      <Canvas max={260} height={E => mapSize(E).height} label={`${names[k]}. ${CELLS.map(([r, c], s) => `(${r}, ${c}) ${ACTIONS[moves[s]]} ${num(v[s], 2, true)}`).join('; ')}.`}>
        {E => <Board E={E} moves={moves} v={v} changed={k ? moves.map((a, s) => a !== rounds[k - 1].moves[s]) : null} />}
      </Canvas></div>)}</div>
    <Key items={[{ name: 'the policy’s arrow', line: true, c: ink.policy }, { name: 'positive value', box: true, c: ink.value }, { name: 'negative value', box: true, c: ink.pit }, { name: 'arrow just changed', box: true, hollow: true, c: '#ffffff' }]} />
    <figcaption>Each number is the exact value of the arrows on the same map. After the third evaluation no arrow can be improved.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: the staircase */

export function StaircaseFigure() {
  const row = staircase(RIGHT, rounds[1].moves, START, 7), end = rounds[1].v[START];
  return <Figure id="vip-staircase">
    <Canvas max={400} height={236} label={`Value at the start for 0 to 7 steps of the new policy followed by the old one: ${row.map(x => num(x, 2, true)).join(', ')}. The new policy for ever is worth ${num(end)}.`}>
      {E => { const left = 4, w = (E - left - 2) / 8, y = v => 20 - 11.8 * (v - end); return <g>
        <L plain p={[[left, y(end)], [E, y(end)]]} c={ink.best} sw={1.8} dash="6 4" /><T x={left} y={y(end) - 7} a="start" c={ink.best}>new policy for ever: {num(end)}</T>
        {row.map((v, n) => <g key={n}><L plain p={[[left + w * n + 1, y(v)], [left + w * (n + 1) - 1, y(v)]]} c={ink.value} sw={4} />
          <T x={left + w * (n + 0.5)} y={y(v) + 13} c={ink.value}>{num(v, 1, true)}</T></g>)}
        {row.map((_, n) => <g key={n}>{Array.from({ length: 7 }, (__, i) => <R key={i} x={left + w * n + 3} y={222 - 7.4 * i - 10} w={w - 6} h={6} r={0.5} c={i < n ? ink.policy : ink.axis} fill={i < n ? ink.policy : 'none'} sw={1} />)}<T x={left + w * (n + 0.5)} y={235} c={ink.text}>{n}</T></g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'value at the start (2, 0)', line: true, c: ink.value }, { name: 'a step of the new policy', box: true, c: ink.policy }, { name: 'a step of the old policy', box: true, hollow: true, c: ink.axis }]} />
    <figcaption>Below: the first seven steps of each plan, the first step at the bottom, with <em>n</em> new steps and old ones after them for ever. Above: what the plan is worth. No step leads down.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: contraction */

export function ContractionFigure() {
  const V = [4, 8, 2], U = [6, 5, 2], q = [[7.4, 7.2], [6.95, 4.5]], unit = 11;
  const pair = (x, base, a, b, name, w = 13) => <g key={name}><R x={x - w - 1} y={base - unit * a} w={w} h={unit * a} c={ink.value} fill={ink.value} r={0} sw={1} />
    <R x={x + 1} y={base - unit * b} w={w} h={unit * b} c={ink.policy} r={0} sw={2} />
    <T x={x} y={base - unit * Math.max(a, b) - 6} c={ink.text}>{num(Math.abs(a - b))}</T><T x={x} y={base + 13} c={ink.neutral}>{name}</T></g>;
  return <Figure id="vip-contraction">
    <Canvas max={420} height={146} label="Two guesses for three states: 4, 8, 2 and 6, 5, 2, at most 3 apart. After one backup with discount 0.9, the two actions differ by 0.45 and 2.7, and their maxima by 0.45.">
      {E => { const w = E / 7; return <g>
        <T x={1.5 * w} y={10} c={ink.neutral}>two guesses</T><T x={4.5 * w} y={10} c={ink.neutral}>two actions</T><T x={6.45 * w} y={10} c={ink.neutral}>max</T>
        {['A', 'B', 'C'].map((name, i) => pair((i + 0.5) * w, 126, V[i], U[i], name))}
        {['1', '2'].map((name, i) => pair((i + 4) * w, 126, q[0][i], q[1][i], name))}{pair(6.45 * w, 126, 7.4, 6.95, 'best')}
        <L plain p={[[3.2 * w, 20], [3.2 * w, 138]]} c={ink.axis} /><L plain p={[[5.75 * w, 20], [5.75 * w, 138]]} c={ink.axis} /><L plain p={[[0, 126], [E, 126]]} c={ink.axis} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'first guess V', box: true, c: ink.value }, { name: 'second guess U', box: true, hollow: true, c: ink.policy }]} />
    <figcaption>The height of a bar is a value, and the number above a pair is their gap. Action 1 pays 2 and leads to A or B with equal chance; action 2 pays 0 and leads to B. The discount is 0.9.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: what the bound holds */

export function BandFigure() {
  return <Figure id="vip-band">
    <Canvas max={380} height={118} label="On a line of values, V after the sweep lies in the middle of an interval. Both the best value and the value of the chosen policy lie inside it, so they are at most the whole width apart.">
      {E => { const m = E / 2, h = E / 2 - 14, y = 62; return <g>
        <R x={m - h} y={y - 9} w={2 * h} h={18} c={ink.value} fill={ink.value} o={0.14} r={0} /><L plain p={[[0, y], [E, y]]} c={ink.axis} />
        <L plain p={[[m, y - 13], [m, y + 13]]} c={ink.value} sw={3} /><T x={m} y={y - 19} c={ink.value} b>V</T>
        <L plain p={[[m + 0.7 * h, y - 13], [m + 0.7 * h, y + 13]]} c={ink.best} sw={3} /><T x={m + 0.7 * h} y={y - 19} c={ink.best}>best</T>
        <L plain p={[[m - 0.6 * h, y - 13], [m - 0.6 * h, y + 13]]} c={ink.policy} sw={3} /><T x={m - 0.6 * h} y={y - 19} c={ink.policy}>policy</T>
        <L p={[[m - 3, 22], [m - h, 22]]} c={ink.line} /><L p={[[m + 3, 22], [m + h, 22]]} c={ink.line} /><T x={m - h / 2} y={14} c={ink.text}>γc/(1 − γ)</T><T x={m + h / 2} y={14} c={ink.text}>γc/(1 − γ)</T>
        <L p={[[m, 94], [m + 0.7 * h, 94]]} c={ink.text} /><L p={[[m, 94], [m - 0.6 * h, 94]]} c={ink.text} /><T x={m} y={111} c={ink.text}>loss of the policy</T></g>; }}
    </Canvas>
    <figcaption>One state on a line of values. “best” is the best value there, “policy” the value of the policy chosen in the last sweep. Both are somewhere in the band around V; where exactly, we do not know.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 7: two traps */

export function StayFigure() {
  return <Figure id="vip-stay">
    <Canvas max={300} height={92} label="One state. Stay pays 0 and leads back. Leave pays 1 and ends.">
      {E => { const x = 96, e = E - 32; return <g>
        <L p={bend([x - 20, 50], [x - 78, 57], [x - 20, 65])} c={ink.muted} sw={2} /><T x={2} y={39} a="start" c={ink.muted}>stay +0</T>
        <L p={[[x + 22, 57], [e - 26, 57]]} c={ink.policy} sw={2} /><T x={(x + e) / 2 - 2} y={48} c={ink.policy}>leave +1</T>
        <C x={x} y={57} r={21} c={ink.text} sw={2} /><T x={x} y={60.5} c={ink.text}>here</T><R x={e - 25} y={45} w={50} h={24} c={ink.muted} fill={ink.fill} sw={2} /><T x={e} y={60.5} c={ink.muted}>end</T></g>; }}
    </Canvas>
    <figcaption>One state and two actions, without a discount.</figcaption>
  </Figure>;
}
export function ShopsFigure() {
  return <Figure id="vip-shops">
    <Canvas max={320} height={150} label="Three shops. A: stay pays 1, go to B pays 0. B: stay pays 1, go to A pays 1. C: go to A pays 1, go to B pays 2.">
      {E => { const a = 46, b = E - 46, m = E / 2, node = (x, y, n) => <g><C x={x} y={y} r={14} c={ink.text} sw={2} /><T x={x} y={y + 3.5} c={ink.text} b>{n}</T></g>; return <g>
        <L p={bend([a - 11, 33], [a - 38, 14], [a - 3, 27])} c={ink.muted} sw={1.8} /><T x={a - 22} y={14} c={ink.text}>+1</T>
        <L p={bend([b + 11, 33], [b + 38, 14], [b + 3, 27])} c={ink.policy} sw={2.4} /><T x={b + 22} y={14} c={ink.policy} b>+1</T>
        <L p={bend([b - 13, 38], [m, 22], [a + 14, 38])} c={ink.policy} sw={2.4} /><T x={m} y={24} c={ink.policy} b>+1</T>
        <L p={bend([a + 13, 48], [m, 64], [b - 14, 48])} c={ink.muted} sw={1.8} /><T x={m} y={70} c={ink.text}>+0</T>
        <L p={[[m - 11, 121], [a + 8, 56]]} c={ink.muted} sw={1.8} /><T x={(m + a) / 2 - 13} y={98} c={ink.text}>+1</T>
        <L p={[[m + 11, 121], [b - 8, 56]]} c={ink.muted} sw={1.8} /><T x={(m + b) / 2 + 13} y={98} c={ink.text}>+2</T>
        {node(a, 43, 'A')}{node(b, 43, 'B')}{node(m, 132, 'C')}</g>; }}
    </Canvas>
    <figcaption>Circles are shops, arrows are actions with their pay per day. The two bold amber arrows of shop B are equally good: either way B earns 1 a day for ever.</figcaption>
  </Figure>;
}

/* ------------------------------------------------------------ section 8: work and seconds */

const METHODS = [{ name: 'value iteration', c: ink.value }, { name: 'some sweeps in between', c: ink.text }, { name: 'exact policy iteration', c: ink.policy }];
const GROUPS = [['tank', 'slow', 'tank, forgets slowly'], ['tank', 'fast', 'tank, forgets fast'], ['random', 'slow', 'random, forgets slowly'], ['random', 'fast', 'random, forgets fast']];
const GAMMAS = ['0.9', '0.99', '0.999', '0.9999'];
const DIFFERENT = new Set(['tank|fast|0.9', 'tank|fast|0.99', 'tank|fast|0.999', 'tank|fast|0.9999', 'random|slow|0.9999']);
export function WorkFigure() {
  return <Figure id="vip-work">
    <Canvas max={480} height={344} label="Work and seconds of three methods in 16 rows, four worlds times four discounts, one mark per seed. The medians of the work are in the table below. The rows where two methods change places between the panels in at least 9 of 10 seeds are marked: the fast tank at every discount, and the slow random world at 0.9999.">
      {E => { const left = 42, gap = 16, w = (E - left - gap - 4) / 2, starts = [left, left + w + gap];
        const at = [x => (Math.log10(x) + 1.6) / 4.7 * w, x => (Math.log10(x) + 3) / 4 * w], ticks = [[[0.1, '0.1'], [1, '1'], [100, '100']], [[0.001, '1 ms'], [0.1, '0.1 s'], [10, '10 s']]];
        return <g>
          <T x={starts[0] + w / 2} y={10} c={ink.text} b>work</T><T x={starts[1] + w / 2} y={10} c={ink.text} b>seconds</T>
          {GROUPS.map(([world, pace, title], i) => { const top = 18 + 74 * i; return <g key={title}><T x={0} y={top + 9} a="start" c={ink.neutral}>{title}</T>
            {GAMMAS.map((g, j) => { const y = top + 20.5 + 13.6 * j, key = `${world}|${pace}|${g}`; return <g key={g}>
              {DIFFERENT.has(key) && <L plain close p={[[starts[1] - gap / 2 - 4, y - 4], [starts[1] - gap / 2 + 4, y], [starts[1] - gap / 2 - 4, y + 4]]} c={ink.pit} fill={ink.pit} sw={1} />}
              <T x={0} y={y + 3.5} a="start" c={ink.muted}>{g}</T>
              {[0, 1].map(p => <g key={p}><L plain p={[[starts[p], y], [starts[p] + w, y]]} c="#37332e" sw={1} />
                {METHODS.map(({ c }, m) => RUNS[key][p][m].map((value, s) => { const x = starts[p] + at[p](value);
                  return m === 0 ? <C key={`${m}-${s}`} x={x} y={y} r={2.6} c={c} fill="none" sw={1.2} /> : m === 1 ? <L key={`${m}-${s}`} plain close p={[[x, y - 3.2], [x + 3.2, y], [x, y + 3.2], [x - 3.2, y]]} c={c} sw={1.2} /> : <R key={`${m}-${s}`} x={x - 2} y={y - 2} w={4} h={4} r={0} c={c} fill={c} sw={0.8} />; }))}</g>)}</g>; })}</g>; })}
          {[0, 1].map(p => <g key={p}><L plain p={[[starts[p], 320], [starts[p] + w, 320]]} c={ink.axis} />{ticks[p].map(([value, name], i) => { const x = starts[p] + at[p](value); return <g key={name}><L plain p={[[x, 317], [x, 323]]} c={ink.line} /><T x={x} y={336} a={i === 2 && p ? 'end' : i === 0 && p ? 'start' : 'middle'} c={ink.muted}>{name}</T></g>; })}</g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: METHODS[0].name, dot: true, hollow: true, c: ink.value }, { name: METHODS[1].name, diamond: true, hollow: true, c: ink.text }, { name: METHODS[2].name, box: true, c: ink.policy }, { name: 'two methods change places between the panels, in at least 9 of 10 seeds', triangle: true, c: ink.pit }]} />
    <figcaption>Each row is one world at one discount, and each mark is one of ten seeds. Further left is cheaper. Work is in million multiply-adds; both scales grow by equal factors, not equal steps.</figcaption>
  </Figure>;
}
const median = list => { const x = [...list].sort((a, b) => a - b); return (x[4] + x[5]) / 2; };
const three = x => (x >= 1 ? Number(x.toPrecision(3)).toLocaleString('en-US') : num(x, 3, true));
export function WorkTable() {
  return <div data-figure="vip-work-table"><p className="vip-caption">Work in million multiply-adds, median of ten seeds. Every method promises a loss of at most 0.01.</p>
    <div className="vip-pair">{GROUPS.map(([world, pace, title]) => <Table key={title} caption={title.replace(/^./, c => c.toUpperCase())} headings={['γ', 'value iteration', 'in between', 'exact']}
      rows={GAMMAS.map(g => [g, ...RUNS[`${world}|${pace}|${g}`][0].map(list => three(median(list)))])} />)}</div></div>;
}

/* ------------------------------------------------------------ section 9: order, and two lines */

export function OrderFigure() {
  const rows = [['far end first', [[-1, -1, -1, -1, -1, -1], [-1, -2, -2, -2, -2, -2], [-1, -2, -3, -3, -3, -3]]], ['exit first', [[-1, -2, -3, -4, -5, -6]]]];
  return <Figure id="vip-order">
    <Canvas max={380} height={178} label="A corridor of six cells beside an exit. Backed up from the far end, the numbers after three sweeps are minus 1, 2, 3, 3, 3, 3. Backed up from the exit, one sweep gives minus 1 to minus 6.">
      {E => { const left = 52, w = (E - left) / 7; let y = 0; return rows.map(([title, sweeps]) => { const top = y; y += 24 + 24 * sweeps.length + 10; return <g key={title}><T x={0} y={top + 13} a="start" c={ink.text} b>{title}</T>
        {title === 'exit first' ? <L p={[[left + w * 1.6, top + 9], [E - 3, top + 9]]} c={ink.policy} sw={2} /> : <L p={[[E - 3, top + 9], [left + w * 2, top + 9]]} c={ink.policy} sw={2} />}
        {sweeps.map((v, k) => <g key={k}><T x={0} y={top + 34 + 24 * k} a="start" c={ink.muted}>sweep {k + 1}</T><T x={left + w / 2} y={top + 34 + 24 * k} c={ink.text}>exit</T>
          {v.map((n, i) => <g key={i}><R x={left + w * (i + 1) + 1} y={top + 20 + 24 * k} w={w - 2} h={20} c={n === -(i + 1) ? ink.best : ink.axis} sw={n === -(i + 1) ? 2 : 1} /><T x={left + w * (i + 1.5)} y={top + 34 + 24 * k} c={n === -(i + 1) ? ink.best : ink.neutral}>{num(n)}</T></g>)}</g>)}</g>; }); }}
    </Canvas>
    <Key items={[{ name: 'already right', box: true, hollow: true, c: ink.best }, { name: 'not yet right', box: true, hollow: true, c: ink.axis }, { name: 'order of the backups', line: true, c: ink.policy }]} />
    <figcaption>Each row shows the six cells after one sweep. Every move costs 1 and there is no discount.</figcaption>
  </Figure>;
}
export function LinesFigure() {
  return <Figure id="vip-lines">
    <Canvas max={360} height={176} label="Two lines meet at the best policy and its values. Policy iteration jumps from one line all the way to the other and back. Value iteration takes small steps between them and reaches the same point.">
      {E => { const p = [E - 24, 88], up = t => [p[0] - t * (E - 40), p[1] - t * 66], low = t => [p[0] - t * (E - 40), p[1] + t * 66];
        const big = [up(0.95), low(0.72), up(0.5), low(0.33), up(0.2), low(0.1)], small = []; let y = 0.62;
        for (let i = 0; i < 13; i += 1) { const t = 0.86 * 0.82 ** i; small.push([p[0] - t * (E - 40), p[1] + (i % 2 ? 1 : -1) * y * t * 17 + t * 9]); }
        return <g>
          <L plain p={[up(1), p]} c={ink.value} sw={2.2} /><L plain p={[low(1), p]} c={ink.neutral} sw={2.2} dash="7 4" />
          <T x={up(0.62)[0] + 12} y={up(0.62)[1] - 6} a="start" c={ink.value}>V fits the policy</T><T x={low(0.62)[0] + 12} y={low(0.62)[1] + 15} a="start" c={ink.neutral}>policy greedy for V</T>
          <L p={big} c={ink.policy} sw={1.8} /><L p={small} c={ink.text} sw={2} /><C x={p[0]} y={p[1]} r={4.5} c={ink.text} fill={ink.text} /><T x={E} y={p[1] - 12} a="end" c={ink.text} b>best</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'policy iteration: each step finished', line: true, c: ink.policy }, { name: 'value iteration: each step cut short', line: true, c: ink.text }]} />
    <figcaption>A sketch, not a plot. On the solid line the values belong to the policy; on the dashed line the policy is greedy for the values. Both hold only where the lines meet.</figcaption>
  </Figure>;
}
