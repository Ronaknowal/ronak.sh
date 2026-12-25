import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Key, L, R, T, ink, num } from './PomShared.jsx';
import { Bars, Cell, ValuePlot, f2, ladderRows, say, waitRange } from './PomFigures.jsx';
import { BEFORE, LOOKS, OLD_RIGHT, beliefAfter, edges, judge, meanGap, move, trace, twins, weigh } from '../../../data/pomdp-models.js';
import { LADDER } from '../../../data/pomdp-results.js';

const NAME = { N: 'north', S: 'south', F: 'fog' }, TURN = { N: 'S', S: 'F', F: 'N' };
const f3 = v => v.toFixed(3);

/* ------------------------------------------------------------ section 3 */

export function BeliefLab() {
  const [cells, setCells] = useState([...'SSNFFFNN']), [right, setRight] = useState(0.75), [swap, setSwap] = useState(0.05), [at, setAt] = useState(2);
  const steps = trace(cells, { right, swap }), now = steps[at];
  const tap = i => { if (i === at) setCells(cells.map((c, j) => (j === i ? TURN[c] : c))); else setAt(i); };
  return <FlowLab id="pom-belief-lab" label="How does each reading move the belief?">
    <Canvas label={`Belief that north is open after each of eight readings: ${steps.map((s, i) => `${i + 1} ${NAME[s.reading]} ${f3(s.b)}`).join('; ')}.`} max={400} height={182}>
      {E => { const x0 = 22, u = (E - x0 - 4) / LOOKS, Y = v => 142 - v * 116, X = i => x0 + (i + 0.5) * u;
        return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash={v === 0.5 ? '3 3' : undefined} p={[[x0, Y(v)], [E - 2, Y(v)]]} /><T x={x0 - 4} y={Y(v) + 3.6} a="end">{v}</T></g>)}
          <R x={X(at) - u / 2} y={24} w={u} h={120} r={0} c="none" fill={ink.point} o={0.08} />
          {steps.map((s, i) => <g key={i}>{i > 0 && <L plain c={ink.neutral} dash="3 3" p={[[X(i - 1), Y(steps[i - 1].b)], [X(i), Y(s.moved)]]} />}
            <L plain c={ink.point} sw={2.4} p={[[X(i), Y(s.moved)], [X(i), Y(s.b)]]} /><C x={X(i)} y={Y(s.b)} r={4} c={s.reading === 'N' ? ink.north : s.reading === 'S' ? ink.south : ink.fog} fill={s.reading === 'N' ? ink.north : s.reading === 'S' ? ink.south : ink.ground} />
            <T x={X(i)} y={160} c={i === at ? ink.point : ink.neutral} b={i === at}>{i + 1}</T></g>)}<T x={2} y={12} a="start">belief: chance north is open</T><T x={(x0 + E) / 2} y={176}>reading</T></g>; }}
    </Canvas>
    <FlowControls>
      <div className="flow-choice" role="group" aria-label="Readings"><span className="flow-choice-label">Readings: tap one to select it, tap it again to change it</span>
        <span className="pom-cells">{cells.map((c, i) => <button key={i} type="button" data-reading={c} aria-pressed={i === at} aria-label={`Reading ${i + 1}: ${NAME[c]}`} onClick={() => tap(i)}>{c}</button>)}</span></div>
      <FlowSlider name="A visible flash is right with chance" value={right} min={0.5} max={0.95} step={0.05} onChange={setRight} format={v => num(v, 2)} />
      <FlowSlider name="The bridges swap with chance" value={swap} min={0} max={0.5} step={0.05} onChange={setSwap} format={v => num(v, 2)} />
    </FlowControls>
    <Key items={[{ name: 'move', line: true, c: ink.neutral, dash: '3 3' }, { name: 'weigh', line: true, c: ink.point }]} />
    <FlowReadout>Reading {at + 1}, {NAME[now.reading]}: {at ? <>the step moves {f3(now.before)} to {f3(now.moved)}, and the reading</> : 'nothing has moved yet, and the reading'} makes it <strong>{f3(now.b)}</strong> ({f3(now.north)} for north against {f3(now.south)} for south).</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

export function LookLab() {
  const [b, setB] = useState(0.75), [k, setK] = useState(1), [price, setPrice] = useState(1);
  const table = useMemo(() => edges(k, price), [k, price]), { leave, wait, act } = judge(b, k, price), waits = waitRange(table[k]);
  return <FlowLab id="pom-look-lab" label="Is one more look worth its price?">
    <Canvas label={`Best value of every belief with ${k} looks left at a price of ${price}. At ${f2(b)} leaving is worth ${f2(leave)}${wait === null ? '' : ` and looking again ${f2(wait)}`}.`} max={340} height={194}>
      {E => <ValuePlot E={E} height={194} lines={[...table[k]]} edge={table[k]} waits={waits && waits[1] - waits[0] > 0.3 ? waits : null} b={b} />}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Chance that north is open" value={b} min={0} max={1} step={0.05} onChange={setB} format={v => num(v, 2)} />
      <FlowSlider name="Looks left" value={k} min={0} max={5} step={1} onChange={setK} />
      <FlowSlider name="Price of a look" value={price} min={0} max={10} step={1} onChange={setPrice} />
    </FlowControls>
    <FlowReadout>Leaving now is worth <strong>{f2(leave)}</strong>. {wait === null ? 'There is no look left.' : <>Looking again is worth <strong>{f2(wait)}</strong>.</>} Best: <strong>{act === 'wait' ? 'look again' : act === 'either' ? 'leave, by either bridge' : `ride ${act}`}</strong>. {waits ? `Looking pays between ${f2(waits[0])} and ${f2(waits[1])}.` : 'Looking pays at no belief.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

const ACT = { wait: 'look again', north: 'go north', south: 'go south' };
export function WindowLab() {
  const [k, setK] = useState(3), [road, setRoad] = useState(3), pair = useMemo(() => twins(k, road), [k, road]);
  const tail = road ? '––≈' : '';
  return <FlowLab id="pom-window-lab" label="How far back must a policy see?">
    <Canvas label={`Two histories that look the same through a window of ${k}: ${pair.map(p => `${say(p.readings + tail)}, best act ${ACT[p.act]}`).join('; ')}.`} max={400} height={106}>
      {E => pair.map((p, i) => { const all = [...p.readings + tail], u = Math.min(27, (E - 4) / 11), x0 = 2, y = 18 + i * 52;
        return <g key={i}><T x={x0} y={y - 6} a="start" c={ink.text}>north open {f2(p.there)}: <tspan fontWeight="700" fill={p.act === 'north' ? ink.north : p.act === 'south' ? ink.south : ink.point}>{ACT[p.act]}</tspan></T>
          {all.map((s, j) => <Cell key={j} x={x0 + j * u} y={y} w={u - 4} seen={s} dim={j < all.length - k} />)}
          <R x={x0 + Math.max(0, all.length - k) * u - 2} y={y - 2.5} w={Math.min(k, all.length) * u} h={27} c={ink.point} sw={1.8} /></g>; })}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Window (observations)" value={k} min={1} max={7} step={1} onChange={setK} />
      <FlowChoice label="Lamp" options={[[0, 'at the river'], [3, '3 steps before it']]} value={road} onChange={setRoad} />
    </FlowControls>
    <Canvas label={`Exact best returns with road ${road}. ${ladderRows(road).map(([n, v]) => `${n}: ${f2(v)}`).join('; ')}.`} max={340} height={180}>{E => <Bars E={E} rows={ladderRows(road)} low={road ? -3 : 0} high={road ? 8.5 : 17.1} marked={k - 1} />}</Canvas>
    <FlowReadout>Seen through the white frame, both histories are the same, but they need different acts. The best fixed policy with a window of {k} earns <strong>{f2(LADDER[road].window[k])}</strong>, the best possible one {f2(LADDER[road].belief)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

const SHOWN = [...'FNSNFFNS'];
export function PieceLab() {
  const [m, setM] = useState(2), [place, setPlace] = useState('lamp'), [swap, setSwap] = useState(0.05);
  const truth0 = beliefAfter(BEFORE, { swap }), copy0 = beliefAfter(BEFORE, { swap, right: OLD_RIGHT });
  const run = start => { const out = [start]; for (let i = 0; i < m; i += 1) { const x = move(out[i], swap); out.push(place === 'road' ? x : weigh(x, SHOWN[i]).b); } return out; };
  const paths = [['true belief', run(truth0), ink.point], ['zero start', run(0.5), ink.memory], ['stored copy', [copy0], ink.north]];
  const { zero, copy } = useMemo(() => ({ zero: meanGap(0.5, m, place, swap), copy: Math.abs(truth0 - copy0) }), [m, place, swap, truth0, copy0]);
  return <FlowLab id="pom-piece-lab" label="When does a lead-in repair the memory?">
    <Canvas label={`Belief along ${m} replayed steps. True belief: ${paths[0][1].map(f3).join(', ')}. After a zero start: ${paths[1][1].map(f3).join(', ')}. Stored copy: ${f3(copy0)}.`} max={400} height={192}>
      {E => { const x0 = 24, u = (E - x0 - 16) / 8, Y = v => 138 - v * 112, X = i => x0 + 8 + i * u;
        return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash={v === 0.5 ? '3 3' : undefined} p={[[x0, Y(v)], [E - 2, Y(v)]]} /><T x={x0 - 4} y={Y(v) + 3.6} a="end">{v}</T></g>)}
          <L plain c={ink.bad} sw={3} p={[[X(m), Y(paths[0][1][m])], [X(m), Y(paths[1][1][m])]]} />
          {paths.map(([name, p, c], i) => <g key={name}>{p.length > 1 && <L plain c={c} sw={2.2} p={p.map((v, j) => [X(j), Y(v)])} />}{p.map((v, j) => (i === 2 ? <R key={j} x={X(j) - 4} y={Y(v) - 4} w={8} h={8} r={0} c={c} fill={c} /> : <C key={j} x={X(j)} y={Y(v)} r={3.2} c={c} fill={i ? ink.ground : c} />))}</g>)}
          {Array.from({ length: m }, (_, j) => <Cell key={j} x={X(j + 1) - u / 2 + 1} y={150} w={u - 2} seen={place === 'road' ? '–' : SHOWN[j]} />)}<T x={2} y={188} a="start">replayed steps</T><T x={2} y={12} a="start">belief: chance north is open</T></g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Lead-in (steps)" value={m} min={0} max={8} step={1} onChange={setM} />
      <FlowChoice label="The lead-in runs" options={[['lamp', 'at the lamp'], ['road', 'on the empty road']]} value={place} onChange={setPlace} />
      <FlowSlider name="The bridges swap with chance" value={swap} min={0} max={0.2} step={0.05} onChange={setSwap} format={v => num(v, 2)} />
    </FlowControls>
    <FlowReadout>After {m} replayed {m === 1 ? 'step' : 'steps'} the zero start is on average <strong>{f3(zero)}</strong> away from the true belief, over everything that could have been seen. The stored copy, used without a lead-in, is {f3(copy)} away.</FlowReadout>
    <Key items={[{ name: 'true belief', shape: 'circle', c: ink.point }, { name: 'after a zero start', shape: 'circle', c: ink.memory, hollow: true }, { name: 'stored copy, written by a filter that trusted the lamp less (0.6)', shape: 'square', c: ink.north }, { name: 'the gap now', line: true, c: ink.bad }]} />
  </FlowLab>;
}
