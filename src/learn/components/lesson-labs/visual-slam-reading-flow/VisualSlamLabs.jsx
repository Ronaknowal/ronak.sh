import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Axis, Canvas, Clip, Key, L, Mark, R, T, box, ink, num } from './VisualSlamShared.jsx';
import { Eye } from './VisualSlamFigures.jsx';
import { CAMERAS, POINTS, TRUE_WALK, bundleRun, choice, measure, rayRange } from '../../../data/visual-slam-models.js';

/* ------------------------------------------------------------ section 4: which movement made these pictures? */

export function MovementLab() {
  const [which, setWhich] = useState('1'), [size, setSize] = useState(1);
  const m = choice(Number(which), size), a = m.points[0];
  return <FlowLab id="vs-movement-lab" label="Which of the four movements could have made these two pictures?">
    <Canvas label={`Seen from above: camera 1, camera 2 placed by choice ${which}, and the five places where their rays meet. ${m.front} of 5 are in front of both cameras. The two pictures shown under the drawing are the same for every choice and every size.`} max={330} height={259}>
      {E => { const s = Math.min((E - 8) / 5, 25), X = v => E / 2 + v * s, Y = v => 106 - v * s, page = v => [v[0], -v[1]], bottom = 212;
        const strip = (y, c, key, name) => <g><T x={0} y={y + 4} a="start" c={c}>{name}</T><R x={62} y={y - 7} w={E - 64} h={14} r={0} c={c} />{m.points.map((p, i) => <L key={i} plain c={ink.point} sw={2.4} p={[[62 + (p[key] + 0.5) / 640 * (E - 64), y - 7], [62 + (p[key] + 0.5) / 640 * (E - 64), y + 7]]} />)}</g>;
        return <g><Clip x={0} y={0} w={E} h={bottom}>
          {m.points.map((p, i) => <g key={i}><L plain c={ink.one} sw={1} dash={p.Z1 > 0 ? undefined : '3 4'} p={[[X(0), Y(0)], [X(p.point[0]), Y(p.point[1])]]} /><L plain c={ink.two} sw={1} dash={p.Z2 > 0 ? undefined : '3 4'} p={[[X(m.C[0]), Y(m.C[1])], [X(p.point[0]), Y(p.point[1])]]} /></g>)}
          <Eye x={X(0)} y={Y(0)} ahead={[0, -1]} c={ink.one} size={14} /><Eye x={X(m.C[0])} y={Y(m.C[1])} ahead={page(m.ahead)} c={ink.two} size={14} />
          {m.points.map((p, i) => <Mark key={i} x={X(p.point[0])} y={Y(p.point[1])} shape={p.front ? 'circle' : 'cross'} c={p.front ? ink.point : ink.bad} size={3.4} />)}</Clip>
          {strip(227, ink.one, 'u1', 'picture 1')}{strip(250, ink.two, 'u2', 'picture 2')}</g>; }}
    </Canvas>
    <Key items={[{ name: 'in front of both', shape: 'circle', c: ink.point }, { name: 'behind a camera', shape: 'cross', c: ink.bad }]} />
    <FlowControls>
      <FlowChoice label="Movement" options={[['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]} value={which} onChange={setWhich} />
      <FlowSlider name="Scene size" value={size} min={0.8} max={1.2} step={0.1} onChange={setSize} format={v => `×\u00a0${num(v, 1)}`} />
    </FlowControls>
    <FlowReadout><strong>{m.front} of 5</strong> points lie in front of both cameras. The step is {num(Math.hypot(...m.C), 2)} m. The leftmost mark stays at column {num(a.u1, 1)} in picture 1 and {num(a.u2, 1)} in picture 2.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: when does a pixel or two matter? */

const metres = v => (v === Infinity ? 'no limit' : `${num(v, 2)} m`);
export function RaysLab() {
  const [b, setB] = useState(0.1), [Z, setZ] = useState(4), [slip, setSlip] = useState('2');
  const s = Number(slip), { angle, near, far } = rayRange(Z, b, s), end = 12;
  return <FlowLab id="vs-rays-lab" label="When does a pixel or two matter?">
    <Canvas label={`Two cameras ${num(b, 2)} metres apart and a point ${Z} metres away. The rays meet at ${num(angle, 2)} degrees. With an error of ${slip} pixels in picture 2, the depth lies between ${metres(near)} and ${metres(far)}.`} max={400} height={136}>
      {E => { const g = box(0, end, -0.2, 1.8, 12, E - 8, 8, 96), beam = z => { const t = Math.min(z, 400); return [g.X(t), g.Y(b * (1 - t / z))]; };
        return <g><Clip x={0} y={0} w={E} h={97}>
          <L plain close c="none" sw={0} fill={ink.two} o={0.35} p={[[g.X(0), g.Y(b)], [g.X(30), g.Y(b * (1 - 30 / near))], [g.X(30), g.Y(b * (1 - 30 / Math.min(far, 1e9)))]]} />
          <L plain c={ink.one} sw={1.6} p={[[g.X(0), g.Y(0)], [g.X(30), g.Y(0)]]} /><L plain c={ink.two} sw={1.6} p={[[g.X(0), g.Y(b)], beam(Z)]} />
          <L plain c={ink.bad} sw={6} p={[[g.X(near), g.Y(0)], [g.X(Math.min(far, 30)), g.Y(0)]]} />
          <Mark x={g.X(0)} y={g.Y(0)} c={ink.one} size={4} /><Mark x={g.X(0)} y={g.Y(b)} c={ink.two} size={4} /><Mark x={g.X(Z)} y={g.Y(0)} c={ink.point} size={4} /></Clip>
          <Axis b={g} y={98} ticks={[0, 2, 4, 6, 8, 10, 12]} label="depth Z, metres" /></g>; }}
    </Canvas>
    <Key items={[{ name: 'camera 1', shape: 'circle', c: ink.one }, { name: 'camera 2', shape: 'circle', c: ink.two }, { name: 'possible depths', line: true, c: ink.bad }]} />
    <FlowControls>
      <FlowSlider name="Step" value={b} min={0.05} max={1.6} step={0.05} onChange={setB} format={v => `${num(v, 2)}\u00a0m`} />
      <FlowSlider name="Distance" value={Z} min={1} max={8} step={0.5} onChange={setZ} format={v => `${num(v, 1)}\u00a0m`} />
      <FlowChoice label="Error" options={[['0', 'none'], ['0.5', '½ px'], ['2', '2 px']]} value={slip} onChange={setSlip} />
    </FlowControls>
    <FlowReadout>The rays meet at <strong>{num(angle, 1)}°</strong>. {s === 0 ? <>Without an error the depth is exactly <strong>{num(Z, 1)} m</strong>, at any step.</> : <>An error of {slip} px either way gives a depth from <strong>{metres(near)}</strong> to <strong>{metres(far)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: what does one step change? */

export function BundleLab() {
  const [step, setStep] = useState(0), [moving, setMoving] = useState('both'), [noise, setNoise] = useState('yes');
  const states = useMemo(() => bundleRun(moving, noise === 'yes'), [moving, noise]), now = states[step];
  return <FlowLab id="vs-bundle-lab" label="What does one step of the adjustment change?">
    <Canvas label={`Four cameras and five points from above after ${step} steps, with their true places. The RMS pixel error is ${num(now.rms, 2)}. The camera that is furthest off is ${num(now.off, 3)} metres from its true place.`} max={330} height={E => (E - 24) / 2.2 * 4.5 * 0.36 + 22}>
      {E => { const m = (E - 24) / 2.2, X = v => 12 + (v + 0.75) * m, Y = v => 10 + (4.35 - v) * m * 0.36;
        return <g>
          {now.cameras.map((C, i) => now.points.map((P, j) => <L key={`${i}${j}`} plain c={ink.axis} sw={0.7} p={[[X(C[0]), Y(C[1])], [X(P[0]), Y(P[1])]]} />))}
          {POINTS.map((P, i) => <g key={i}><Mark x={X(P[0])} y={Y(P[1])} c={ink.world} hollow size={4.6} /><Mark x={X(now.points[i][0])} y={Y(now.points[i][1])} c={ink.point} size={2.6} /></g>)}
          {CAMERAS.map((C, i) => <g key={i}><Mark x={X(C[0])} y={Y(C[1])} c={ink.world} hollow shape="square" size={5} /><Mark x={X(now.cameras[i][0])} y={Y(now.cameras[i][1])} c={i ? ink.two : ink.one} shape="square" size={2.8} /></g>)}
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'true places', shape: 'circle', hollow: true, c: ink.world }, { name: 'cameras', shape: 'square', c: ink.two }, { name: 'points', shape: 'circle', c: ink.point }]} />
    <FlowControls>
      <FlowSlider name="Steps" value={step} min={0} max={6} step={1} onChange={setStep} />
      <FlowChoice label="May move" options={[['both', 'both'], ['cameras', 'cameras'], ['points', 'points']]} value={moving} onChange={setMoving} />
      <FlowChoice label="Pixel noise" options={[['yes', '1 px'], ['no', 'none']]} value={noise} onChange={setNoise} />
    </FlowControls>
    <FlowReadout>RMS pixel error: <strong>{num(now.rms, 2)} px</strong> (at the start {num(states[0].rms, 1)}). The worst camera is <strong>{num(100 * now.off, 1)} cm</strong> from its true place.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: which error does each score see? */

export function WalkLab() {
  const [mistake, setMistake] = useState('slip'), [at, setAt] = useState(12), [alignment, setAlignment] = useState('first');
  const m = measure(mistake, at, alignment), cm = v => `${num(100 * v, 1)} cm`;
  const how = { first: 'first camera only', rigid: 'rigid', scale: 'with scale' }[alignment];
  return <FlowLab id="vs-walk-lab" label="Which mistake does each score see?">
    <Canvas label={`A walk round a square of 5 metres, true and as found, aligned: ${how}. Absolute error ${cm(m.absolute)}, relative error over 8 steps ${cm(m.relative)}.`} max={300} height={E => Math.min(E - 20, 180) + 26}>
      {E => { const s = Math.min(E - 20, 180) / 6.6, X = v => E / 2 + (v - 2.5) * s, Y = v => (Math.min(E - 20, 180) + 26) / 2 - (v - 2.5) * s, page = P => P.map(p => [X(p[0]), Y(p[1])]), T0 = page(TRUE_WALK.place), P0 = page(m.path);
        return <g>{P0.map((p, i) => <L key={i} plain c={ink.axis} sw={1} p={[p, T0[i]]} />)}
          <L plain c={ink.world} sw={2} dash="6 4" p={T0} /><L plain c={ink.one} sw={2} p={P0} />
          {mistake === 'slip' && <Mark x={P0[at][0]} y={P0[at][1]} c={ink.bad} size={4} />}<Mark x={P0[0][0]} y={P0[0][1]} shape="square" c={ink.one} size={3.6} /><Mark x={P0[40][0]} y={P0[40][1]} shape="cross" c={ink.one} size={4} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'true walk', line: true, dash: '6 4', c: ink.world }, { name: 'found walk', line: true, c: ink.one }, ...(mistake === 'slip' ? [{ name: 'slip', shape: 'circle', c: ink.bad }] : [])]} />
    <FlowControls>
      <FlowChoice label="Mistake" options={[['none', 'none'], ['slip', '5° slip'], ['short', 'short']]} value={mistake} onChange={setMistake} />
      {mistake === 'slip' && <FlowSlider name="Slip at step" value={at} min={1} max={39} step={1} onChange={setAt} />}
      <FlowChoice label="Alignment" options={[['first', 'first'], ['rigid', 'rigid'], ['scale', 'scale']]} value={alignment} onChange={setAlignment} />
    </FlowControls>
    <FlowReadout>Aligned: {how}. Absolute error <strong>{cm(m.absolute)}</strong>; relative error over 8 steps <strong>{cm(m.relative)}</strong>. The end misses the start by {cm(m.gap)}{mistake === 'short' ? ', although every step is wrong' : ''}.</FlowReadout>
  </FlowLab>;
}
