import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Axes, Shirt } from './ScodeFigures.jsx';
import { Canvas, Key, L, Mark, T, fixed, ink } from './ScodeShared.jsx';
import { GRID, PARTS, PLACES, allSteps, codeSteps, draw, fitShirt, meanSquare, withCode } from '../../../data/small-codes-model.js';
import { ALPHA, ALPHA_ALL, NET } from '../../../data/small-codes-results.js';

/* Labs of the lesson on small codes. Everything is computed in the page. */

/* ------------------------------------------------ the shirt */

const CUSTOMERS = { tall: ['tall', [6, 9, 0, 0]], both: ['tall and slim', [4, 6, -4, -5]], arm: ['one long arm', [5, 0, 0, 0]] };
const REPORTS = { sleeve: ['sleeve', [1, 0, 0, 0]], two: ['sleeve, waist', [1, 0, 0, 1]], all: ['all four', [1, 1, 1, 1]] };
export function ShirtLab() {
  const [who, setWho] = useState('tall'), [what, setWhat] = useState('sleeve'), [steps, setSteps] = useState(20);
  const wanted = CUSTOMERS[who][1], reported = REPORTS[what][1];
  const alone = fitShirt(wanted, reported, steps, false).shirt, sized = fitShirt(wanted, reported, steps, true), off = shirt => Math.max(...shirt.map((v, k) => Math.abs(v - wanted[k])));
  const names = [['alone', 'each part alone', alone, ink.all], ['sized', 'two sizes', sized.shirt, ink.code]];
  return <FlowLab id="scode-shirt-lab" label="Which way fits this customer?">
    <Canvas label={`After ${steps} steps the worst part is off by ${fixed(off(alone), 1)} centimetres when each part moves alone and by ${fixed(off(sized.shirt), 1)} with two sizes.`} height={236} max={330}>
      {E => <g>{names.map(([key, name, shirt, c], q) => { const X = E / 4 + q * E / 2; return <g key={key}>
        <T x={X} y={11} c={c} b>{name}</T><Shirt X={X} Y={20} u={16} parts={wanted} c={ink.truth} dash="3 3" sw={1.6} /><Shirt X={X} Y={20} u={16} parts={shirt} c={c} sw={2.2} />
      </g>; })}
        <T x={E * 0.62} y={150} a="end" c={ink.all}>alone</T><T x={E * 0.80} y={150} a="end" c={ink.code}>sizes</T><T x={E - 2} y={150} a="end" c={ink.text}>needs</T>
        {PARTS.map((part, k) => { const y = 168 + 18 * k; return <g key={part}><T x={2} y={y} a="start" c={reported[k] ? ink.text : ink.muted} b={!!reported[k]}>{part}{reported[k] ? ' ●' : ''}</T><T x={E * 0.62} y={y} a="end" c={ink.all}>{fixed(alone[k], 1)}</T><T x={E * 0.80} y={y} a="end" c={ink.code}>{fixed(sized.shirt[k], 1)}</T><T x={E - 2} y={y} a="end" c={ink.text}>{fixed(wanted[k], 1)}</T></g>; })}
      </g>}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Customer" options={Object.entries(CUSTOMERS).map(([k, v]) => [k, v[0]])} value={who} onChange={setWho} />
      <FlowChoice label="Reports" options={Object.entries(REPORTS).map(([k, v]) => [k, v[0]])} value={what} onChange={setWhat} />
      <FlowSlider name="Steps" value={steps} onChange={setSteps} min={0} max={60} step={1} format={v => fixed(v, 0)} />
    </FlowControls>
    <FlowReadout>Worst part after {steps} {steps === 1 ? 'step' : 'steps'}: <strong>{fixed(off(alone), 1)} cm</strong> off with each part alone, <strong>{fixed(off(sized.shirt), 1)} cm</strong> off with two sizes (tall {fixed(sized.code[0], 1)}, wide {fixed(sized.code[1], 1)}).</FlowReadout>
    <Key items={[{ name: 'what the customer needs', line: true, dash: '3 3', c: ink.truth }, { name: 'reported part', shape: 'circle', c: ink.text }]} />
  </FlowLab>;
}

/* ------------------------------------------------ turning the dials */

/** Height and shift of the sine curve nearest to a drawing. */
function nearestSine(ys) {
  let [ss, sc, cc, sy, cy] = [0, 0, 0, 0, 0];
  GRID.forEach((x, i) => { const s = Math.sin(x), c = Math.cos(x); ss += s * s; sc += s * c; cc += c * c; sy += s * ys[i]; cy += c * ys[i]; });
  const det = ss * cc - sc * sc, u = (sy * cc - cy * sc) / det, v = (cy * ss - sy * sc) / det;   // u sin x + v cos x
  return { A: Math.hypot(u, v), b: Math.atan2(-v, u) };
}
const TOP = 7, REACH = 2;
export function DialLab() {
  const [z1, setZ1] = useState(1), [z2, setZ2] = useState(0), ys = useMemo(() => draw(withCode(NET, [z1, z2]), GRID), [z1, z2]);
  const standard = useMemo(() => draw(NET, GRID), []), near = nearestSine(ys);
  return <FlowLab id="scode-dial-lab" label="What does each dial do to the curve?">
    <Canvas label={`The curve drawn by the trained network with the code ${fixed(z1, 1)}, ${fixed(z2, 1)}. The nearest sine curve has height ${fixed(near.A, 1)} and shift ${fixed(near.b, 1)}.`} height={176} max={320}>
      {E => { const x0 = 24, x1 = E - 6, y0 = 22, y1 = 142, xs = v => x0 + (v + 5) / 10 * (x1 - x0), at = v => (y0 + y1) / 2 - Math.max(-TOP, Math.min(TOP, v)) / TOP * (y1 - y0) / 2; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys: at }} xTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} yTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} xName="x" yName="y" />
        <L plain c={ink.line} sw={1.4} dash="3 3" p={GRID.map((x, i) => [xs(x), at(standard[i])])} /><L plain c={ink.code} sw={2.6} p={GRID.map((x, i) => [xs(x), at(ys[i])])} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="First dial z₁" value={z1} onChange={setZ1} min={-REACH} max={REACH} step={0.1} format={v => fixed(v, 1)} />
      <FlowSlider name="Second dial z₂" value={z2} onChange={setZ2} min={-REACH} max={REACH} step={0.1} format={v => fixed(v, 1)} />
    </FlowControls>
    <FlowReadout>Nearest sine curve: height <strong>{fixed(near.A, 1)}</strong>, shift <strong>{fixed(near.b, 1)}</strong>.</FlowReadout>
    <Key items={[{ name: 'the network with this code', line: true, c: ink.code }, { name: 'with the code 0, 0', line: true, dash: '3 3', c: ink.line }]} />
  </FlowLab>;
}

/* ------------------------------------------------ outside the family */

const KINDS = { family: ['sine', x => 3 * Math.sin(x - 1)], lifted: ['lifted sine', x => 3 * Math.sin(x - 1) + 2], line: ['straight line', x => 0.7 * x] };
export function OutsideLab() {
  const [kind, setKind] = useState('lifted'), [K, setK] = useState(20), [steps, setSteps] = useState(100);
  const f = KINDS[kind][1], result = useMemo(() => { const xs = PLACES.slice(0, K), ys = xs.map(f), z = codeSteps(NET, xs, ys, ALPHA, steps)[steps]; return { z, code: draw(withCode(NET, z), GRID), all: draw(allSteps(NET, xs, ys, ALPHA_ALL, steps), GRID), xs, ys }; }, [f, K, steps]);
  const truth = GRID.map(f), errors = [meanSquare(result.code, truth), meanSquare(result.all, truth)], better = errors[0] < errors[1] ? 'the code' : 'all weights';
  return <FlowLab id="scode-outside-lab" label="When do two numbers fail?">
    <Canvas label={`One network adapted in two ways to ${K} points of a ${KINDS[kind][0]}. Error with the code ${fixed(errors[0], 2)}, with all weights ${fixed(errors[1], 2)}.`} height={186} max={320}>
      {E => { const x0 = 24, x1 = E - 6, y0 = 22, y1 = 152, xs = v => x0 + (v + 5) / 10 * (x1 - x0), at = v => (y0 + y1) / 2 - Math.max(-6.5, Math.min(6.5, v)) / 6.5 * (y1 - y0) / 2; return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys: at }} xTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} yTicks={[-5, 0, 5].map(v => [v, fixed(v, 0)])} xName="x" yName="y" />
        <L plain c={ink.truth} sw={1.5} dash="2 3" p={GRID.map((x, i) => [xs(x), at(truth[i])])} /><L plain c={ink.all} sw={2} dash="7 4" p={GRID.map((x, i) => [xs(x), at(result.all[i])])} /><L plain c={ink.code} sw={2.6} p={GRID.map((x, i) => [xs(x), at(result.code[i])])} />
        {result.xs.map((x, i) => <Mark key={x} x={xs(x)} y={at(result.ys[i])} c={ink.truth} size={2.4} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="New task" options={Object.entries(KINDS).map(([k, v]) => [k, v[0]])} value={kind} onChange={setKind} />
      <FlowSlider name="Points" value={K} onChange={setK} min={5} max={60} step={5} format={v => fixed(v, 0)} />
      <FlowSlider name="Steps" value={steps} onChange={setSteps} min={0} max={200} step={10} format={v => fixed(v, 0)} />
    </FlowControls>
    <FlowReadout>Error with the code: <strong>{fixed(errors[0], 2)}</strong>. With all weights of the same network: <strong>{fixed(errors[1], 2)}</strong>. {steps === 0 ? 'Before any step both draw the same curve.' : `${fixed(errors[0], 2) === fixed(errors[1], 2) ? 'To two decimals they are equal.' : `Here ${better} ${better === 'the code' ? 'is' : 'are'} ahead.`}`}</FlowReadout>
    <Key items={[{ name: 'two numbers adapted', line: true, c: ink.code }, { name: 'all 1,761 weights adapted', line: true, dash: '7 4', c: ink.all }, { name: 'the new task and its points', line: true, dash: '2 3', c: ink.truth }]} />
  </FlowLab>;
}
