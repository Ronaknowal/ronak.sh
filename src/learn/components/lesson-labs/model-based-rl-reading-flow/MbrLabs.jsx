import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, fixed, ink } from './MbrShared.jsx';
import { Axes, Maze, SIDE, mazeHeight, mazeLeft, track } from './MbrFigures.jsx';
import { FALSE_LINES, SHUT, drift, falseLine, night, otherGoal } from '../../../data/model-based-rl-model.js';

/* Labs of the lesson on learned models. Everything is computed in the page. */

const whole = v => v.toLocaleString('en-US');

export function NightLab() {
  const [source, setSource] = useState('notebook'), [updates, setUpdates] = useState(0), [draw, setDraw] = useState(1);
  const x = useMemo(() => night(source, updates, draw), [source, updates, draw]);
  return <FlowLab id="mbr-night-lab" label="How far does one arrival spread in a night?">
    <Canvas label={`${x.known} of 39 places have a value above zero. ${x.reached ? `The best moves lead from S to F in ${x.moves} moves.` : 'From S the best moves do not lead to F yet.'}`} height={mazeHeight} max={236}>
      {E => <Maze x={mazeLeft(E)} tint={i => 0.8 * x.V[i]}>{at => x.reached && <L c={ink.real} sw={2.6} p={track(x.path, at)} />}</Maze>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Draw from" value={source} onChange={setSource} options={[['notebook', 'notebook'], ['pile', 'pile']]} />
      <FlowSlider name="Paper updates" value={updates} onChange={setUpdates} min={0} max={3000} step={100} format={whole} />
      <FlowChoice label="Draws" value={draw} onChange={setDraw} options={[[1, 'A'], [2, 'B'], [3, 'C']]} />
    </FlowControls>
    <FlowReadout><strong>{x.known} of 39 places</strong> have a value above 0. {x.reached ? <>The best moves lead from S to F in <strong>{x.moves} moves</strong>.</> : <>From S, the best moves <strong>do not lead to F</strong> yet.</>}</FlowReadout>
    <Key items={[{ name: 'the stronger the blue, the higher the learned value', shape: 'square', c: ink.value }]} />
  </FlowLab>;
}

export function DriftLab() {
  const [pull, setPull] = useState(1), [err, setErr] = useState(0.1);
  const e = useMemo(() => drift(pull, err), [pull, err]), top = Math.max(1, e[30] * 1.08), passes = e.findIndex(v => v > 1 + 1e-9);
  const ticks = top > 200 ? [200, 400] : top > 60 ? [50, 100] : top > 12 ? [10, 20, 30, 40, 50].filter(v => v < top && (top < 30 || v % 20 === 0)) : top > 3 ? [2, 4, 6, 8, 10].filter(v => v < top) : [0.5, 1, 2].filter(v => v <= top);
  return <FlowLab id="mbr-drift-lab" label="When does a small error grow?">
    <Canvas label={`Error over 30 imagined steps: ${fixed(e[5], 3)} after 5 steps, ${fixed(e[30], 3)} after 30.`} height={176} max={300}>
      {E => { const x0 = 32, x1 = E - 8, y0 = 24, y1 = 144, xs = v => x0 + (v / 30) * (x1 - x0), ys = v => y1 - (v / top) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], ...ticks.map(v => [v, String(v)])]} xTicks={[[0, '0'], [10, '10'], [20, '20'], [30, '30', 'end']]} xName="steps imagined" yName="error" />
        <L plain c={ink.model} sw={2.6} p={e.map((v, i) => [xs(i), ys(v)])} />{e.map((v, i) => i % 5 === 0 && <Mark key={i} x={xs(i)} y={ys(v)} c={ink.model} size={3} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Pull of the world" value={pull} onChange={setPull} min={0.5} max={1.2} step={0.05} format={v => fixed(v, 2)} />
      <FlowSlider name="Error added at each step" value={err} onChange={setErr} min={0} max={0.3} step={0.01} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>After 5, 10 and 30 steps: <strong>{fixed(e[5], 2)}</strong>, <strong>{fixed(e[10], 2)}</strong>, <strong>{fixed(e[30], 2)}</strong>. {err === 0 ? 'No error is added, so none appears.' : pull < 1 ? `It never passes ${fixed(err / (1 - pull), 2)}.` : 'It has no limit.'} {err > 0 && (passes > 0 ? `It is above 1 from step ${passes} on.` : 'It stays at or below 1 for these 30 steps.')}</FlowReadout>
  </FlowLab>;
}

export function FalseLineLab() {
  const [kind, setKind] = useState('gap'), [mend, setMend] = useState('no');
  const x = useMemo(() => falseLine(kind, mend === 'yes'), [kind, mend]), line = FALSE_LINES[kind][1];
  return <FlowLab id="mbr-line-lab" label="Which mistakes does the plan find?">
    <Canvas label={x.reached ? `The gardener reaches F after ${x.moves} moves.` : 'The gardener pushes the hedge again and again and never reaches F.'} height={mazeHeight} max={236}>
      {E => <Maze x={mazeLeft(E)}>{at => <>
        <L c={ink.real} sw={2.6} p={track(x.path, at)} plain={!x.reached} />
        {line && (([a, m]) => { const [px, py] = at(a), [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][m], qx = px + dx * SIDE / 2, qy = py + dy * SIDE / 2; return <L plain c={ink.warn} sw={5} p={dx ? [[qx, qy - 11], [qx, qy + 11]] : [[qx - 11, qy], [qx + 11, qy]]} />; })(line)}
      </>}</Maze>}
    </Canvas>
    <FlowControls>
      <label className="mbr-pick"><span>False line in the notebook</span><select value={kind} onChange={e => setKind(e.target.value)}>{Object.entries(FALSE_LINES).map(([key, [name]]) => <option key={key} value={key}>{name}</option>)}</select></label>
      <FlowChoice label="Correct a line that proves false" value={mend} onChange={setMend} options={[['no', 'never'], ['yes', 'at once']]} />
    </FlowControls>
    <FlowReadout>Promised at S: <strong>{fixed(x.promised, 3)}</strong>. Received: <strong>{fixed(x.received, 3)}</strong>. {x.reached ? `F is reached after ${x.moves} moves` : 'F is never reached'}{kind === 'none' ? '. No line is false.' : x.pushes === 0 ? '; the false line was never tried.' : x.reached ? `; ${x.pushes} push against a hedge.` : '; the hedge is pushed again and again.'}</FlowReadout>
    <Key items={[{ name: 'the walk in the real maze', c: ink.real, line: true }, ...(line ? [{ name: 'where the notebook is wrong', c: ink.warn, line: true }] : [])]} />
  </FlowLab>;
}

export function PlacesLab() {
  const [share, setShare] = useState(0), [goal, setGoal] = useState('F');
  const g = goal === 'F' ? 40 : 37, x = useMemo(() => { const y = otherGoal(share, g); return { ...y, moved: y.path.some(i => i !== y.path[0]) }; }, [share, g]);
  return <FlowLab id="mbr-places-lab" label="How wrong may a notebook be?">
    <Canvas label={`${x.wrong} of ${x.lines} lines lead to a wrong place. ${x.reached ? `The walk reaches the goal in ${x.moves} moves.` : 'The walk never reaches the goal.'}`} height={mazeHeight} max={236}>
      {E => <Maze x={mazeLeft(E)}>{at => <>
        {x.nxt.flatMap((row, i) => row.map((n, a) => n !== SHUT[i][a] && (([px, py]) => <Mark key={`${i}${a}`} x={px + [0, 8, 0, -8][a]} y={py + [-8, 0, 8, 0][a]} c={ink.warn} size={1.7} />)(at(i))))}
        {goal !== 'F' && <R x={at(g)[0] - 10} y={at(g)[1] - 10} w={20} h={20} c={ink.real} sw={2.6} />}
        <L c={ink.real} sw={2.6} p={track(x.path, at)} plain={!x.reached} />
      </>}</Maze>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Lines to replace" value={share} onChange={setShare} min={0} max={1} step={0.05} format={v => `${Math.round(100 * v)}%`} />
      <FlowChoice label="Goal" value={goal} onChange={setGoal} options={[['F', 'the fountain'], ['other', 'the bench']]} />
    </FlowControls>
    <FlowReadout><strong>{x.wrong} of {x.lines} lines</strong> are wrong. At S the notebook promises <strong>{fixed(x.promised + 1e-9, 3)}</strong>; the best possible is {fixed(x.best, 3)}. {x.reached ? <>The walk reaches the goal in <strong>{x.moves} moves</strong>.</> : x.moved ? <>The walk <strong>never reaches the goal</strong>.</> : <>The gardener only pushes against the hedge at S and <strong>never leaves it</strong>.</>}</FlowReadout>
    <Key items={[{ name: 'a move whose line is wrong', shape: 'circle', c: ink.warn }, { name: 'the walk in the real maze', c: ink.real, line: true }, ...(goal === 'F' ? [] : [{ name: 'the bench, the new goal', shape: 'square', c: ink.real, hollow: true }])]} />
  </FlowLab>;
}
