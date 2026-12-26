import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, Key, L, Mark, R, T, fixed, ink } from './ImamShared.jsx';
import { GOATS, MEADOWS, pegSentence, place, slopes, trueShare, share, walkShare } from '../../../data/imaml-model.js';

/* Labs of the Implicit MAML lesson. Everything is computed in the page. */

const ROPES = [0.25, 0.5, 1, 2, 4, 8], STEPS = [1, 2, 3, 5, 10, 20, 50];
const NAMES = [['Berta', ink.berta], ['Lotte', ink.lotte]];

export function PegLab() {
  const [peg, setPeg] = useState(4), [ropeAt, setRope] = useState(2), [stepsAt, setSteps] = useState(3);
  const rope = ROPES[ropeAt], steps = STEPS[stepsAt], s = slopes(peg, rope, steps);
  return <FlowLab id="imam-peg-lab" label="Peg, rope and the length of the day">
    <Canvas label={`Peg at ${fixed(peg, 1)}, rope strength ${rope}, ${steps} steps. Berta stands at ${fixed(s.at[0], 2)}, Lotte at ${fixed(s.at[1], 2)}.`} height={186} max={300}>
      {E => { const x0 = 44, xs = v => x0 + v / 9 * (E - x0 - 10); return <g>
        {GOATS.map((g, i) => { const y = 24 + 26 * i, [name, c] = NAMES[i]; return <g key={name}><T x={2} y={y + 3.5} a="start" c={c}>{name}</T><L plain c={ink.axis} sw={1} p={[[xs(0), y], [xs(9), y]]} />
          <L plain c={ink.end} sw={1.6} p={[[xs(peg), y], [xs(s.at[i]), y]]} /><Mark x={xs(g.q)} y={y} shape="triangle" c={c} hollow size={4.4} /><Mark x={xs(place(g, peg, rope, steps))} y={y} c={c} size={4} /></g>; })}
        <L plain c={ink.truth} sw={2} p={[[xs(peg), 10], [xs(peg), 62]]} />
        {[0, 3, 6, 9].map(v => <T key={v} x={xs(v)} y={78} c={ink.muted}>{v}</T>)}<T x={2} y={78} a="start" c={ink.muted}>metres</T>
        <T x={2} y={102} a="start" c={ink.muted}>share of a move of the peg</T>
        {GOATS.map((g, i) => { const y = 110 + 36 * i, [name, c] = NAMES[i], w = E - 10 - x0; return <g key={name}><T x={2} y={y + 17} a="start" c={c}>{name}</T>
          {[[walkShare(g, rope, steps), ink.back, 0], [share(g, rope), ink.end, 15]].map(([v, col, dy]) => <g key={col}><R x={x0} y={y + dy} w={w - 34} h={11} r={0} c={ink.axis} sw={1} /><R x={x0} y={y + dy} w={(w - 34) * v} h={11} r={0} c={col} fill={col} o={0.35} /><T x={E - 2} y={y + dy + 9} a="end" c={col}>{fixed(v, 2)}</T></g>)}</g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Peg" value={peg} onChange={setPeg} min={0} max={9} step={0.5} format={v => `${fixed(v, 1)} m`} />
      <FlowSlider name="Strength of the rope λ" value={ropeAt} onChange={setRope} min={0} max={ROPES.length - 1} step={1} format={v => String(ROPES[v])} />
      <FlowSlider name="Steps in the day" value={stepsAt} onChange={setSteps} min={0} max={STEPS.length - 1} step={1} format={v => String(STEPS[v])} />
    </FlowControls>
    <FlowReadout>Slope at the peg for the walk that was done: <strong>{fixed(s.walk, 3)}</strong>. Read off at the end point: <strong>{fixed(s.formula, 3)}</strong>. {pegSentence(peg, rope, steps).text}</FlowReadout>
    <Key items={[{ name: 'where she stands', shape: 'circle', c: ink.neutral }, { name: 'where she is wanted', shape: 'triangle', hollow: true, c: ink.neutral }, { name: 'share for the walk that was done', line: true, c: ink.back }, { name: 'share by the formula', line: true, c: ink.end }]} />
  </FlowLab>;
}

const KINDS = [['open', 'open field'], ['ditch', 'ditch at 7'], ['fence', 'fence at 7'], ['soft', 'two patches, soft rope'], ['stiff', 'two patches, stiff rope']];

export function MeadowLab() {
  const [kind, setKind] = useState('ditch'), [peg, setPeg] = useState(MEADOWS.ditch.first);
  const m = MEADOWS[kind], [lo, hi, step] = m.range, at = m.end(peg), says = m.formula(peg, at), [below, above] = trueShare(kind, peg), border = Math.abs(above - below) > 0.05;
  const lines = [[]], n = 240, x = i => lo + (hi - lo) * i / n;
  for (let i = 0; i <= n; i += 1) { const last = lines[lines.length - 1], y = m.end(x(i)); if (last.length && Math.abs(y - last[last.length - 1][1]) > 1) lines.push([]); lines[lines.length - 1].push([x(i), y]); }
  const all = lines.flat().map(p => p[1]), base = Math.floor(Math.min(...all)), top = Math.ceil(Math.max(...all) + 0.01);
  return <FlowLab id="imam-meadow-lab" label="When is the formula wrong?">
    <FlowChoice label="Berta’s meadow" options={KINDS} value={kind} onChange={k => { setKind(k); setPeg(MEADOWS[k].first); }} />
    <Canvas label={`Berta’s place in the evening for every place of the peg. With the peg at ${fixed(peg, 1)} she ends at ${fixed(at, 2)}.`} height={172} max={300}>
      {E => { const x0 = 22, x1 = E - 8, y0 = 22, y1 = 138, xs = v => x0 + 6 + (v - lo) / (hi - lo) * (x1 - x0 - 6), ys = v => y1 - (v - base) / (top - base) * (y1 - y0), reach = Math.min((hi - lo) / 6, Math.abs(says) > 1e-9 ? (top - base) / 5 / Math.abs(says) : Infinity), ends = side => { const room = Math.min(reach, side < 0 ? peg - lo : hi - peg, Math.abs(says) > 1e-9 ? Math.max(0, (side * says < 0 ? at - base : top - at) / Math.abs(says)) : Infinity); return [xs(peg + side * room), ys(at + side * room * says)]; }; return <g>
        <T x={2} y={11} a="start" c={ink.muted}>Berta in the evening, metres</T>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
        {[base, top].map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        {[lo, (lo + hi) / 2, hi].map((v, i) => <T key={v} x={xs(v)} y={y1 + 14} a={i === 2 ? 'end' : i ? 'middle' : 'start'} c={ink.muted}>{fixed(v, lo < 0 ? 0 : 1)}</T>)}
        <T x={x1} y={y1 + 28} a="end" c={ink.muted}>place of the peg, metres</T>
        {lines.map((p, i) => <L key={i} plain c={ink.berta} sw={2.4} p={p.map(([a, b]) => [xs(a), ys(b)])} />)}
        <L plain c={ink.end} sw={2.6} dash="5 3" p={[ends(-1), ends(1)]} />
        <Mark x={xs(peg)} y={ys(at)} c={ink.truth} size={3.8} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Peg" value={peg} onChange={setPeg} min={lo} max={hi} step={step} format={v => `${fixed(v, 1)} m`} /></FlowControls>
    <FlowReadout>She ends at {fixed(at, 2)}. The formula says that the share <strong>{fixed(says, 2)}</strong> of a small move of the peg arrives. {border ? <>Truly it is {fixed(below, 2)} for a move down and {fixed(above, 2)} for a move up: she stands at the border of being held.</> : <>Truly it is <strong>{fixed(above, 2)}</strong>{Math.abs(above - says) < 0.005 ? ': right.' : ': wrong.'}</>}</FlowReadout>
    <Key items={[{ name: 'where she really ends', line: true, c: ink.berta }, { name: 'what the formula expects near this peg', line: true, dash: '5 3', c: ink.end }]} />
  </FlowLab>;
}
