import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './MarShared.jsx';
import { Axes, Bars, DarkTable } from './MarFigures.jsx';
import { ACTS, DARK, averages, childPay, explored, miraMdp, missOf, monotoneFits, picks, settle, sumFit, worstPay } from '../../../data/marl-model.js';

/* Labs of the multi-agent lesson. Everything is computed in the page. */


export function RopeLab() {
  const [p, setP] = useState(0.9), [gamma, setGamma] = useState(0.9);
  const { q, reward, free } = useMemo(() => miraMdp(p, gamma), [p, gamma]);
  const pick = ([a, b]) => (Math.abs(a - b) < 1e-9 ? -1 : a > b ? 0 : 1);
  const top = Math.max(...q.free, ...q.tangled, 1);
  return <FlowLab id="mar-rope-lab" label="How does Joss’s habit change Mira’s best act?">
    <Canvas label={`Values of Mira's acts. Free rope: lift ${fixed(q.free[0], 2)}, tidy ${fixed(q.free[1], 2)}. Tangled rope: untangle ${fixed(q.tangled[0], 2)}, tidy ${fixed(q.tangled[1], 2)}.`} height={136} max={290}>
      {E => <g>
        <T x={2} y={11} a="start" c={ink.text} b>rope free</T><Bars E={E} y={18} rows={[['lift', q.free[0]], ['tidy', q.free[1]]]} positive scale={top} on={pick(q.free)} />
        <T x={2} y={81} a="start" c={ink.text} b>rope tangled</T><Bars E={E} y={88} rows={[['untangle', q.tangled[0]], ['tidy', q.tangled[1]]]} positive scale={top} on={pick(q.tangled)} />
      </g>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Joss lifts with chance" value={p} onChange={setP} min={0} max={1} step={0.01} format={v => fixed(v, 2)} />
      <FlowSlider name="γ" value={gamma} onChange={setGamma} min={0} max={0.95} step={0.05} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>Free: <strong>{['lift', 'tidy'][pick(q.free)] ?? 'both the same'}</strong>. Tangled: <strong>{['untangle', 'tidy'][pick(q.tangled)] ?? 'both the same'}</strong>. Lifting pays {fixed(reward.free[0], 1)} on average and leaves the rope free with chance {fixed(free.free[0], 2)}.</FlowReadout>
    <p className="mar-caption-note">Bar length: value of the act for Mira, all bars on one scale. The filled bar is the better act.</p>
  </FlowLab>;
}

const starts = [[2, 2], [0, 0], [1, 1], [0, 1]];
export function HabitLab() {
  const [start, setStart] = useState(0), [first, setFirst] = useState(0), [epsilon, setEpsilon] = useState(0.1);
  const path = useMemo(() => settle(starts[start], first, epsilon), [start, first, epsilon]);
  const [i, j] = path.at(-1), name = ([a, b]) => `${ACTS[a]} / ${ACTS[b]}`;
  return <FlowLab id="mar-habit-lab" label="Where do two learners come to rest?">
    <Canvas label={`Path of the greedy pair: ${path.map(name).join(', then ')}.`} height={144} max={270}>
      {E => <DarkTable E={E} mark={(a, b) => (a === i && b === j ? ink.team : null)}>{(at, w, h) => path.slice(1).map(([a, b], k) => { const [x0, y0] = at(...path[k]), [x1, y1] = at(a, b), dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); const shift = dy ? [w * 0.32, 0] : [0, h * 0.32]; return <L key={k} c={dy ? ink.mira : ink.joss} sw={2.4} p={[[x0 + shift[0] + dx * 12, y0 + shift[1] + dy * 6], [x1 + shift[0] - dx * 10, y1 + shift[1] - dy * 6]]} />; })}</DarkTable>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Start (Mira / Joss)" value={start} onChange={setStart} options={[[0, 'stool / stool'], [1, 'backdrop / backdrop'], [2, 'wagon / wagon'], [3, 'backdrop / wagon']]} />
      <FlowChoice label="Changes first" value={first} onChange={setFirst} options={[[0, 'Mira'], [1, 'Joss']]} />
      <FlowSlider name="Each explores with ε" value={epsilon} onChange={setEpsilon} min={0} max={0.55} step={0.01} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>They rest at <strong>{name([i, j])}</strong>, worth <strong>{fixed(DARK[i][j], 0)}</strong>, after {path.length - 1} {path.length === 2 ? 'change' : 'changes'}. There, against a Joss who explores, Mira’s acts average {averages(0, j, epsilon).map((v, a) => `${ACTS[a]} ${fixed(v, 2)}`).join(', ')}.</FlowReadout>
    <Key items={[{ name: 'Mira changes', line: true, c: ink.mira }, { name: 'Joss changes', line: true, c: ink.joss }, { name: 'where they rest', shape: 'square', c: ink.team, hollow: true }]} />
  </FlowLab>;
}

const presets = { dark: DARK, jobs: [[1, 3, 4], [2, 4, 5], [4, 6, 7]], same: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] };
const presetNames = [['dark', 'the dark change'], ['jobs', 'separate jobs'], ['same', 'do the same']];
const clean = v => { const n = Number(v); return Number.isFinite(n) ? Math.max(-99, Math.min(99, Math.round(n))) : 0; };
export function MixLab() {
  const [cells, setCells] = useState(DARK.map(r => r.map(String))), [where, setWhere] = useState('even'), [epsilon, setEpsilon] = useState(0.1);
  const table = useMemo(() => cells.map(r => r.map(clean)), [cells]);
  const row = useMemo(() => (where === 'even' ? [1 / 3, 1 / 3, 1 / 3] : explored(0, epsilon)), [where, epsilon]);
  const fits = useMemo(() => ({ sum: [sumFit(table, row, row)], mix: monotoneFits(table, row, row) }), [table, row]);
  const verdict = list => { const pairs = picks(list); return pairs.length === 1 ? <>picks <strong>{ACTS[pairs[0][0]]} / {ACTS[pairs[0][1]]}</strong>, worth <strong>{table[pairs[0][0]][pairs[0][1]]}</strong></> : <>has <strong>no single pick</strong>: {pairs.length} pairs share the top, worth {pairs.map(([i, j]) => String(table[i][j]).replace('-', '−')).join(', ')}</>; };
  const best = Math.max(...table.flat());
  const small = (title, list) => { const pairs = picks(list); return <div className="mar-fit"><p>{title}</p><table aria-label={title}><tbody>{list[0].map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className={pairs.some(([a, b]) => a === i && b === j) ? 'mar-top' : undefined}>{fixed(Math.abs(v) < 0.005 ? 0 : v, 2)}</td>)}</tr>)}</tbody></table><p className="mar-fit-note">average squared miss {fixed(missOf(table, list[0], row, row), 2)}</p></div>; };
  return <FlowLab id="mar-mix-lab" label="Can separate scores hold this table?">
    <div className="mar-fits">
      <div className="mar-fit"><p>the team’s true value</p><table aria-label="True team value, editable"><tbody>{cells.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}><input type="text" inputMode="numeric" value={v} aria-label={`Mira ${ACTS[i]}, Joss ${ACTS[j]}`} onChange={e => setCells(cells.map((line, a) => line.map((old, b) => (a === i && b === j ? e.target.value.slice(0, 3) : old))))} /></td>)}</tr>)}</tbody></table><p className="mar-fit-note">rows Mira, columns Joss; type to change</p></div>
      {small('best sum', fits.sum)}{small('best monotone mix', fits.mix)}
    </div>
    <FlowControls>
      <FlowChoice label="Table" value={presetNames.find(([k]) => presets[k].flat().join() === table.flat().join())?.[0] ?? ''} onChange={k => setCells(presets[k].map(r => r.map(String)))} options={presetNames} />
      <FlowChoice label="How often each pair occurs" value={where} onChange={setWhere} options={[['even', 'all equally'], ['near', 'around backdrop / backdrop']]} />
      {where === 'near' && <FlowSlider name="ε of both hands" value={epsilon} onChange={setEpsilon} min={0.05} max={1} step={0.05} format={v => fixed(v, 2)} />}
    </FlowControls>
    <FlowReadout>The highest true value is {String(best).replace('-', '−')}. The sum {verdict(fits.sum)}. The mix {verdict(fits.mix)}.{fits.mix.length > 1 && ` ${fits.mix.length} mixes fit equally well; one is shown.`}</FlowReadout>
    <p className="mar-caption-note">A framed cell has the highest fitted value, in the fit shown or in another one that is equally good.</p>
  </FlowLab>;
}

export function UsherLab() {
  const [door, setDoor] = useState(0.5), [usher, setUsher] = useState(0.5);
  const pay = childPay(door, usher), worst = worstPay(door), answer = childPay(door, 1) < childPay(door, 0) - 1e-9 ? 'always guard the door' : childPay(door, 1) > childPay(door, 0) + 1e-9 ? 'always guard the window' : null;
  return <FlowLab id="mar-usher-lab" label="What does a score against one opponent say?">
    <Canvas label={`The child's average pay against its chance of going to the door. Against this usher it is ${fixed(pay, 3)}, against the usher who answers best ${fixed(worst, 3)}.`} height={166} max={290}>
      {E => { const x0 = 34, x1 = E - 8, y0 = 24, y1 = 134, xs = v => x0 + v * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1', 'end']]} xName="child’s chance of the door" yName="child’s average pay" />
        <L plain c={ink.child} sw={2.4} p={[[xs(0), ys(childPay(0, usher))], [xs(1), ys(childPay(1, usher))]]} />
        <L plain c={ink.warn} sw={2.4} dash="6 4" p={[0, 0.375, 1].map(v => [xs(v), ys(worstPay(v))])} />
        <Mark x={xs(door)} y={ys(pay)} c={ink.child} /><Mark x={xs(door)} y={ys(worst)} shape="diamond" c={ink.warn} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Child: chance of the door" value={door} onChange={setDoor} min={0} max={1} step={0.025} format={v => fixed(v, 3)} />
      <FlowSlider name="Usher: chance of the door" value={usher} onChange={setUsher} min={0} max={1} step={0.025} format={v => fixed(v, 3)} />
    </FlowControls>
    <FlowReadout>Against this usher the child gets <strong>{fixed(pay, 3)}</strong>. Against the usher who answers best it gets <strong>{fixed(worst, 3)}</strong>{answer ? ` (${answer})` : ' (whatever that usher does)'}. That is {fixed(Math.max(0, 0.375 - worst), 3)} below the value of the contest, 0.375.</FlowReadout>
    <Key items={[{ name: 'against the usher you set', line: true, c: ink.child }, { name: 'against the usher who answers best', line: true, dash: '6 4', c: ink.warn }]} />
  </FlowLab>;
}
