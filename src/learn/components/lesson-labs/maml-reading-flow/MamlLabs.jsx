import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './MamlShared.jsx';
import { Axes } from './MamlFigures.jsx';
import { GRID, HARBOUR, after, draw, fineTune, rest } from '../../../data/maml-model.js';
import { JOINT_STEP, NETS } from '../../../data/maml-weights.js';

/* Labs of the MAML lesson. Everything is computed in the page. */

export function DialLab() {
  const [alpha, setAlpha] = useState(0.5), [hillA, setHillA] = useState(0.4);
  const cafes = [HARBOUR, { a: hillA, c: 8 }];
  const rows = [['joint', 'joint', ink.joint, 'square'], ['maml', 'MAML', ink.maml, 'circle']].map(([rule, name, c, shape]) => ({ rule, name, c, shape, ...rest(cafes, alpha, rule) }));
  const [joint, maml] = rows, score = row => after(cafes, row.place ?? 5, alpha), a = score(joint), b = score(maml);
  return <FlowLab id="maml-dial-lab" label="Whom does the start serve?">
    <Canvas label={`Joint training rests at ${fixed(joint.place, 2)}. MAML ${maml.place === null ? 'has no preferred place' : `rests at ${fixed(maml.place, 2)}`}.`} height={134} max={300}>
      {E => { const x0 = 10, xs = v => x0 + v / 12 * (E - 20), w0 = 48, w1 = E - 6; return <g>
        <L plain c={ink.line} sw={3} p={[[xs(0), 30], [xs(12), 30]]} />
        {[0, 4, 12].map(v => <T key={v} x={xs(v)} y={46} c={ink.muted}>{v}</T>)}<T x={xs(2)} y={46} c={ink.harbour}>2</T><T x={xs(8)} y={46} c={ink.hill}>8</T>
        {rows.map(r => r.place !== null && <g key={r.rule}><Mark x={xs(r.place)} y={30} shape={r.shape} c={r.c} size={r.rule === 'joint' ? 6.5 : 4} hollow={r.rule === 'joint'} /></g>)}
        <T x={2} y={14} a="start" c={ink.muted}>dial</T><T x={2} y={66} a="start" c={ink.muted}>share of each cafe in the pull</T>
        {rows.map((r, i) => { const y = 74 + 30 * i, p = r.place === null ? null : r.weights[0] / r.sum, mid = w0 + (p ?? 0) * (w1 - w0); return <g key={r.rule}>
          <T x={2} y={y + 14} a="start" c={r.c}>{r.name}</T>
          {p === null ? <T x={w0 + 4} y={y + 14} a="start">no pull at all</T> : <g>
            <R x={w0} y={y} w={mid - w0} h={20} r={0} c={ink.harbour} fill={ink.harbour} o={0.3} /><R x={mid} y={y} w={w1 - mid} h={20} r={0} c={ink.hill} fill={ink.hill} o={0.12} dash="4 3" />
            {p > 0.15 && <T x={(w0 + mid) / 2} y={y + 14} c={ink.harbour}>{fixed(100 * p, 0)}%</T>}{p < 0.85 && <T x={(mid + w1) / 2} y={y + 14} c={ink.hill}>{fixed(100 * (1 - p), 0)}%</T>}
          </g>}
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step size α" value={alpha} onChange={setAlpha} min={0} max={1} step={0.025} format={v => fixed(v, 3)} />
      <FlowSlider name="Hill’s sensitivity" value={hillA} onChange={setHillA} min={0.2} max={1.6} step={0.1} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Joint training rests at <strong>{fixed(joint.place, 2)}</strong> and leaves a displeasure of {fixed(a, 3)} after the correction. {maml.place === null ? <>For MAML <strong>every start is equally good</strong>: one correction brings both cafes exactly to their best dial.</> : <>MAML rests at <strong>{fixed(maml.place, 2)}</strong> and leaves {fixed(b, 3)}.</>}</FlowReadout>
    <Key items={[{ name: 'joint training rests here', shape: 'square', c: ink.joint, hollow: true }, { name: 'MAML rests here', shape: 'circle', c: ink.maml }, { name: 'Harbour', line: true, c: ink.harbour }, { name: 'Hill', line: true, dash: '4 3', c: ink.hill }]} />
  </FlowLab>;
}

const PLACES = [[-3.8, -1.6, 0.4, 1.9, 4.2], [-4.6, -4.1, -0.7, 2.8, 3.3], [-2.9, -2.2, -1.4, 0.9, 4.7]];
export function CurveLab() {
  const [steps, setSteps] = useState(1), [A, setA] = useState(3), [b, setB] = useState(1), [where, setWhere] = useState(0);
  const truth = x => A * Math.sin(x - b);
  const runs = useMemo(() => {
    const xs = where === 'left' ? PLACES[0].map(x => -Math.abs(x)) : PLACES[where], points = xs.map(x => [x, A * Math.sin(x - b)]);
    const all = Object.fromEntries([['maml', 0.01], ['joint', JOINT_STEP]].map(([id, alpha]) => [id, fineTune(NETS[id], points, alpha, 10).map(net => GRID.map(x => draw(net, x)))]));
    return { points, all };
  }, [A, b, where]);
  const error = curve => curve.reduce((s, y, i) => s + (y - truth(GRID[i])) ** 2, 0) / GRID.length;
  const maml = runs.all.maml[steps], joint = runs.all.joint[steps];
  return <FlowLab id="maml-curve-lab" label="What does each start do with the same five points?">
    <Canvas label={`After ${steps} steps the error is ${fixed(error(maml), 2)} for MAML and ${fixed(error(joint), 2)} for joint training.`} height={190} max={320}>
      {E => { const x0 = 24, x1 = E - 6, y0 = 24, y1 = 154, xs = v => x0 + (v + 5) / 10 * (x1 - x0), ys = v => (y0 + y1) / 2 - Math.max(-8, Math.min(8, v)) / 8 * (y1 - y0) / 2; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} yTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} xName="x" yName="y" />
        <L plain c={ink.truth} sw={1.5} dash="2 3" p={GRID.map(x => [xs(x), ys(truth(x))])} />
        <L plain c={ink.joint} sw={2.2} dash="7 4" p={GRID.map((x, i) => [xs(x), ys(joint[i])])} />
        <L plain c={ink.maml} sw={2.6} p={GRID.map((x, i) => [xs(x), ys(maml[i])])} />
        {runs.points.map(([x, y]) => <Mark key={x} x={xs(x)} y={ys(y)} c={ink.truth} size={3.4} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Steps" value={steps} onChange={setSteps} min={0} max={10} step={1} format={v => fixed(v, 0)} />
      <FlowChoice label="Points" value={where} onChange={setWhere} options={[[0, 'set 1'], [1, 'set 2'], [2, 'set 3'], ['left', 'all on the left']]} />
      <FlowSlider name="Height A" value={A} onChange={setA} min={0.5} max={5} step={0.5} format={v => fixed(v, 1)} />
      <FlowSlider name="Shift b" value={b} onChange={setB} min={0} max={3} step={0.25} format={v => fixed(v, 2)} />
    </FlowControls>
    <FlowReadout>After <strong>{steps}</strong> {steps === 1 ? 'step' : 'steps'} the error over the whole range is <strong>{fixed(error(maml), 2)}</strong> for MAML and <strong>{fixed(error(joint), 2)}</strong> for joint training.</FlowReadout>
    <Key items={[{ name: 'MAML', line: true, c: ink.maml }, { name: 'joint training', line: true, dash: '7 4', c: ink.joint }, { name: 'the true curve and its five points', line: true, dash: '2 3', c: ink.truth }]} />
  </FlowLab>;
}
