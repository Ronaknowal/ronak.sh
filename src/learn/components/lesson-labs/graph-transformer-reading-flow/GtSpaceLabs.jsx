import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Arrow, C, Canvas, Cells, Key, L, Mark, Plane, R, T, Toggles, hues, ink, num, vec } from './GtShared.jsx';
import * as m from '../../../data/geometric-graph-models.js';

/* Labs of sections 6, 7, 9 and 10. The drawings show the x–y plane; z stays 0 unless a lab says otherwise. */

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const degrees = v => `${v}°`, shapes = ['circle', 'square', 'triangle', 'diamond'];
const two = v => vec(v.slice(0, 2), 2);
const matrix = (angle, mirror) => m.rotation(angle, mirror);

/** A plane that fills the column up to a square of 210 units. */
function Space({ label, reach, step, children }) {
  return <Canvas label={label} height={222}>{E => <Plane x={(E - 196) / 2 + 8} y={6} size={196} reach={reach} step={step}>{children}</Plane>}</Canvas>;
}

/* ------------------------------------------------------------ section 6 */

const kinds = [['position', 'position'], ['vector', 'displacement'], ['axial', 'axial vector'], ['scalar', 'energy']];
export function KindLab() {
  const [kind, setKind] = useState('position'), [angle, setAngle] = useState(90), [mirror, setMirror] = useState(false), [shift, setShift] = useState(1);
  const input = [2, 1, 0], out = kind === 'scalar' ? null : m.physicalAction(input, matrix(angle, mirror), [shift, 0, 0], kind);
  return <FlowLab id="gt-kind" label="How does each kind of quantity follow the same movement?">
    <Space label={out ? `${kind}: from ${two(input)} to ${two(out)}` : 'The energy is the same before and after'} reach={4.5}>{(px, py) => (out ? <g>
      {[[input, ink.input, 'circle'], [out, ink.computed, 'square']].map(([v, c, shape]) => <g key={c}>{kind !== 'position' && <Arrow c={c} sw={2.6} head={8} p={[[px(0), py(0)], [px(v[0]), py(v[1])]]} />}{kind === 'position' && <Mark x={px(v[0])} y={py(v[1])} shape={shape} c={c} size={5.5} />}</g>)}
    </g> : <C x={px(0)} y={py(0)} r={24} c={ink.computed} sw={3} />)}</Space>
    <FlowControls>
      <FlowChoice label="Quantity" options={kinds} value={kind} onChange={setKind} />
      <FlowSlider name="Turn" value={angle} min={0} max={345} step={15} format={degrees} onChange={setAngle} />
      <FlowSlider name="Shift in x" value={shift} min={-2} max={2} step={0.5} onChange={setShift} />
      <FlowChoice label="Mirror x" options={[[false, 'no'], [true, 'yes']]} value={mirror} onChange={setMirror} />
    </FlowControls>
    {out ? <Key items={[{ name: `before: ${two(input)}`, ...(kind === 'position' ? { shape: 'circle' } : { line: true }), c: ink.input }, { name: `after: ${two(out)}`, ...(kind === 'position' ? { shape: 'square' } : { line: true }), c: ink.computed }]} />
      : <FlowReadout>The energy is one number. No turn, shift or mirror changes it.</FlowReadout>}
  </FlowLab>;
}

export function DipoleLab() {
  const [q, setQ] = useState(-1), [shift, setShift] = useState(0), a = [1 + shift, 0], b = [shift, 1], p = [a[0] + q * b[0], q * b[1]];
  return <FlowLab id="gt-dipole" label="When does a dipole depend on where you put the origin?">
    <Space label={`Charges 1 and ${num(q)} give the dipole ${vec(p)}`} reach={3.5}>{(px, py) => <g>
      <Arrow c={ink.computed} sw={3} head={9} p={[[px(0), py(0)], [px(p[0]), py(p[1])]]} /><Mark x={px(a[0])} y={py(a[1])} c={hues[0]} /><Mark x={px(b[0])} y={py(b[1])} shape="square" c={hues[1]} />
    </g>}</Space>
    <FlowControls><FlowSlider name="Second charge" value={q} min={-1} max={1} step={0.25} onChange={setQ} /><FlowSlider name="Shift both charges in x" value={shift} min={-1} max={1} step={0.25} onChange={setShift} /></FlowControls>
    <Key items={[{ name: 'first charge: 1', shape: 'circle', c: hues[0] }, { name: `second charge: ${num(q)}`, shape: 'square', c: hues[1] }, { name: `dipole ${vec(p)}; total charge ${num(1 + q)}`, line: true, c: ink.computed }]} />
  </FlowLab>;
}

export function GateLab() {
  const [v, setV] = useState([1, -2]), [angle, setAngle] = useState(90), [gate, setGate] = useState('relu'), r = m.vectorNonlinearity([...v, 0], matrix(angle), gate);
  return <FlowLab id="gt-gate" label="Which nonlinearity respects a rotation?">
    <Space label={`Turn first gives ${two(r.first)}; turn last gives ${two(r.second)}`} reach={3.5}>{(px, py) => <g>
      <Arrow c={ink.input} sw={1.6} p={[[px(0), py(0)], [px(v[0]), py(v[1])]]} />
      {[[r.first, ink.text, 7], [r.second, ink.computed, 3.4]].map(([p, c, size]) => <g key={c}><Arrow c={c} sw={c === ink.text ? 5 : 2} head={c === ink.text ? 11 : 7} p={[[px(0), py(0)], [px(p[0]), py(p[1])]]} /><Mark x={px(p[0])} y={py(p[1])} c={c} size={size} /></g>)}
    </g>}</Space>
    <FlowControls>
      <FlowChoice label="Nonlinearity" options={[['relu', 'ReLU on each coordinate'], ['norm', 'scale by the length']]} value={gate} onChange={setGate} />
      <FlowSlider name="Turn" value={angle} min={0} max={345} step={15} format={degrees} onChange={setAngle} />
      {['x', 'y'].map((n, i) => <FlowSlider key={n} name={`Vector, ${n}`} value={v[i]} min={-2} max={2} step={0.5} onChange={z => setV(replace(v, i, z))} />)}
    </FlowControls>
    <Key items={[{ name: 'input', line: true, c: ink.input }, { name: `turn first: ${two(r.first)}`, shape: 'circle', c: ink.text }, { name: `turn last: ${two(r.second)}`, shape: 'circle', c: ink.computed }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

const start = [[0, 0, 0], [1, 0, 0], [0, 2, 0]];
export function PushLab() {
  const [points, setPoints] = useState(start), [i, setI] = useState(0), [c, setC] = useState(0.1), r = m.geometricUpdate(points, c), at = points[i], others = [0, 1, 2].filter(j => j !== i);
  const push = j => r.messages[i][j].relative.map(v => v * r.messages[i][j].scalar), total = others.map(push).reduce((a, b) => a.map((v, k) => v + b[k]));
  return <FlowLab id="gt-push" label="Where do the pushes on one point come from?">
    <Space label={`Point ${i} at ${two(at)} moves to ${two(r.output[i])}`} reach={2.9}>{(px, py) => <g>
      {points.map((p, j) => <Mark key={`m${j}`} x={px(p[0])} y={py(p[1])} shape={shapes[j]} c={hues[j]} size={j === i ? 3.4 : 5} />)}
      {others.map(j => <L key={j} plain c={ink.axis} dash="3 4" p={[[px(at[0]), py(at[1])], [px(points[j][0]), py(points[j][1])]]} />)}
      {others.map(j => <Arrow key={`p${j}`} c={hues[j]} sw={3} head={8} p={[[px(at[0]), py(at[1])], [px(at[0] + push(j)[0]), py(at[1] + push(j)[1])]]} />)}
      <Arrow c={ink.computed} sw={2} p={[[px(at[0]), py(at[1])], [px(at[0] + total[0]), py(at[1] + total[1])]]} />
    </g>}</Space>
    <FlowControls>
      <FlowChoice label="Point" options={[[0, '0'], [1, '1'], [2, '2']]} value={i} onChange={setI} />
      {['x', 'y'].map((n, k) => <FlowSlider key={n} name={`Its ${n}`} value={at[k]} min={-2} max={2} step={0.25} onChange={v => setPoints(replace(points, i, replace(at, k, v)))} />)}
      <FlowSlider name="Step size c" value={c} min={0} max={1} step={0.05} onChange={setC} />
    </FlowControls>
    <Key items={[...others.map(j => ({ name: `push away from point ${j}: ${two(push(j))}`, shape: shapes[j], c: hues[j] })), { name: `sum: ${two(total)}`, line: true, c: ink.computed }]} />
    <FlowReadout>Point {i} moves by c times the sum, to <strong>{vec(r.output[i].slice(0, 2), 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function RuleLab() {
  const [rule, setRule] = useState('radial'), [angle, setAngle] = useState(60), [mirror, setMirror] = useState(false), [c, setC] = useState(1);
  const r = m.geometryContract(start, matrix(angle, mirror), [0.5, -0.5, 0], c, rule), same = r.error < 1e-9;
  return <FlowLab id="gt-rule" label="Which update rules follow a rotation?">
    <Space label={same ? 'Both orders end at the same three points' : `The two orders end up to ${num(r.error, 2)} apart`} reach={4.5}>{(px, py) => <g>
      {[[r.left.output, ink.text, 5, undefined], [r.right, ink.computed, 2, '5 3']].map(([p, col, sw, dash]) => <g key={col}><L plain close c={col} sw={sw} dash={dash} p={p.map(([u, v]) => [px(u), py(v)])} />{p.map(([u, v], j) => <Mark key={j} x={px(u)} y={py(v)} shape={shapes[j]} c={col} size={col === ink.text ? 6 : 3} />)}</g>)}
    </g>}</Space>
    <FlowControls>
      <FlowChoice label="Rule" options={[['radial', 'scale whole arrows'], ['relu', 'cut off negative parts'], ['axis', 'listen to points further right']]} value={rule} onChange={setRule} />
      <FlowSlider name="Turn" value={angle} min={0} max={345} step={15} format={degrees} onChange={setAngle} />
      <FlowChoice label="Mirror x" options={[[false, 'no'], [true, 'yes']]} value={mirror} onChange={setMirror} />
      <FlowSlider name="Step size c" value={c} min={0} max={1} step={0.1} onChange={setC} />
    </FlowControls>
    <Key items={[{ name: 'move, then update', line: true, c: ink.text }, { name: 'update, then move', line: true, dash: '5 3', c: ink.computed }]} />
    <FlowReadout>{same ? 'Both orders end at the same points.' : <>The two orders end up to <strong>{num(r.error, 2)}</strong> apart.</>}</FlowReadout>
  </FlowLab>;
}

export function RepeatLab() {
  const [c, setC] = useState(-0.5), gaps = [1];
  for (let p = start, k = 0; k < 14; k++) { p = m.geometricUpdate(p, c).output; gaps.push(Math.hypot(...m.subtract(p[0], p[1]))); }
  return <FlowLab id="gt-repeat" label="Does a rule that respects rotations also settle down?">
    <Canvas label={`Distance between points 0 and 1 over 14 steps: ${gaps.map(v => num(v, 2)).join(', ')}`} max={420} height={146}>
      {E => { const px = k => 24 + k / 14 * (E - 34), py = v => 112 - v / 6 * 90; return <g>
        <T x={0} y={12} a="start">distance between points 0 and 1</T>{[0, 2, 4, 6].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[24, py(v)], [E - 10, py(v)]]} /><T x={18} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[0, 5, 10, 14].map(k => <T key={k} x={px(k)} y={127} c={ink.muted}>{k}</T>)}<T x={E / 2} y={142} c={ink.muted}>updates</T>
        <L plain c={ink.computed} sw={1.6} p={gaps.map((v, k) => [px(k), py(v)])} />{gaps.map((v, k) => <C key={k} x={px(k)} y={py(v)} r={2.4} c={ink.computed} fill={ink.computed} />)}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Step size c" value={c} min={-2} max={0.5} step={0.25} onChange={setC} /></FlowControls>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9 */

export function HandLab() {
  const [tall, setTall] = useState(1), [mirror, setMirror] = useState(false), [swap, setSwap] = useState(false);
  const base = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, tall]].map(([x, y, z]) => [mirror ? -x : x, y, z]), points = swap ? [base[0], base[2], base[1], base[3]] : base, chi = m.chirality(points);
  return <FlowLab id="gt-hand" label="What can tell a shape from its mirror image?">
    <Canvas label={`Four numbered points in space. The signed volume number is ${num(chi)}`} height={158}>
      {E => { const at = ([x, y, z]) => [E / 2 + 62 * x - 34 * y, 92 + 30 * y - 46 * z * 0.75 + 8 * x], p = points.map(at), o = at([0, 0, 0]); return <g>
        {[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([u, v]) => <L key={`${u}${v}`} plain c={u ? ink.axis : ink.neutral} sw={u ? 1.2 : 2} p={[p[u], p[v]]} />)}
        {p.map(([x, y], i) => <Mark key={i} x={x} y={y} shape={shapes[i]} c={hues[i]} size={i ? 5 : 5} />)}<C x={o[0]} y={o[1]} r={1.5} c={ink.ground} fill={ink.ground} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Height of point 3" value={tall} min={-1.5} max={1.5} step={0.25} onChange={setTall} />
      <Toggles label="Change" items={[['mirror x', mirror, () => setMirror(!mirror)], ['swap points 1 and 2', swap, () => setSwap(!swap)]]} />
    </FlowControls>
    <Key items={points.map((p, i) => ({ name: `point ${i}: ${vec(p)}`, shape: shapes[i], c: hues[i] }))} />
    <FlowReadout>The signed number χ is <strong>{num(chi)}</strong>. The six squared distances are {[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([i, j]) => { const d = m.subtract(points[i], points[j]); return num(m.dot(d, d), 4); }).join(', ')}.</FlowReadout>
  </FlowLab>;
}

export function SpringLab() {
  const [points, setPoints] = useState(start), [i, setI] = useState(1), [stiff, setStiff] = useState(1), r = m.energyForce(points), forces = r.forces.map(f => f.map(v => v * stiff));
  return <FlowLab id="gt-spring" label="How does a force follow from an energy?">
    <Space label={`Energy ${num(r.energy * stiff)}; forces ${forces.map(two).join(', ')}`} reach={4.5}>{(px, py) => <g>
      {[[0, 1], [0, 2], [1, 2]].map(([u, v]) => <L key={`${u}${v}`} plain c={ink.axis} sw={1.6} dash="3 3" p={[[px(points[u][0]), py(points[u][1])], [px(points[v][0]), py(points[v][1])]]} />)}
      {points.map((p, j) => <Arrow key={j} c={hues[j]} sw={3} head={8} p={[[px(p[0]), py(p[1])], [px(p[0] + forces[j][0] / 3), py(p[1] + forces[j][1] / 3)]]} />)}
      {points.map((p, j) => <Mark key={`m${j}`} x={px(p[0])} y={py(p[1])} shape={shapes[j]} c={hues[j]} size={j === i ? 5 : 3.6} />)}
    </g>}</Space>
    <FlowControls>
      <FlowChoice label="Point" options={[[0, '0'], [1, '1'], [2, '2']]} value={i} onChange={setI} />
      {['x', 'y'].map((n, k) => <FlowSlider key={n} name={`Its ${n}`} value={points[i][k]} min={-2} max={2} step={0.5} onChange={v => setPoints(replace(points, i, replace(points[i], k, v)))} />)}
      <FlowSlider name="Spring strength" value={stiff} min={0.2} max={1} step={0.2} onChange={setStiff} />
    </FlowControls>
    <Key items={forces.map((f, j) => ({ name: `force on point ${j}: ${two(f)}`, shape: shapes[j], c: hues[j] }))} />
    <FlowReadout>The energy is <strong>{num(r.energy * stiff)}</strong>. The forces always add up to 0. The arrows are drawn at a third of their length.</FlowReadout>
  </FlowLab>;
}

export function SlopeLab() {
  const [x, setX] = useState(1), [h, setH] = useState(1), energy = v => m.energyForce([start[0], [v, 0, 0], start[2]]).energy, low = energy(x - h), high = energy(x + h), slope = (high - low) / (2 * h);
  return <FlowLab id="gt-slope" label="Can two energy values check a force?">
    <Canvas label={`Energy against the x position of point 1. The line through x minus h and x plus h has slope ${num(slope)}`} max={420} height={168}>
      {E => { const px = v => 28 + (v + 3) / 6 * (E - 40), py = v => 132 - v / 16 * 112; return <g>
        <T x={0} y={12} a="start">energy</T>{[0, 5, 10, 15].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[28, py(v)], [E - 12, py(v)]]} /><T x={22} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        {[-3, -2, -1, 0, 1, 2, 3].map(v => <T key={v} x={px(v)} y={147} c={ink.muted}>{num(v)}</T>)}<T x={E / 2} y={163} c={ink.muted}>x of point 1</T>
        <L plain c={ink.computed} sw={2} p={Array.from({ length: 61 }, (_, k) => -3 + k / 10).map(v => [px(v), py(energy(v))])} />
        <L plain c={ink.param} sw={2.4} p={[[px(x - h), py(low)], [px(x + h), py(high)]]} />{[[x - h, low], [x + h, high]].map(([u, v], k) => <C key={k} x={px(u)} y={py(v)} r={4} c={ink.param} fill={ink.param} />)}<C x={px(x)} y={py(energy(x))} r={4} c={ink.text} fill={ink.text} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="x of point 1" value={x} min={-1.5} max={1.5} step={0.25} onChange={setX} /><FlowSlider name="Distance h to each side" value={h} min={0.25} max={1.5} step={0.25} onChange={setH} /></FlowControls>
    <FlowReadout>The line has slope {num(slope)}, so the force in x is <strong>{num(-slope)}</strong>.</FlowReadout>
  </FlowLab>;
}

const flip = rows => rows.map(r => r.map(v => num(v, 2)));
export function TensorLab() {
  const [v, setV] = useState([1, 2, 0]), [u, setU] = useState([0, 1, 3]), [which, setWhich] = useState(0), [axis, setAxis] = useState(0), [move, setMove] = useState('none');
  const Q = move === 'none' ? m.identity(3) : matrix(move === 'turn' ? 90 : 0, move === 'mirror'), a = m.matvec(Q, v), b = m.matvec(Q, u), M = a.map(p => b.map(q => p * q)), t = (M[0][0] + M[1][1] + M[2][2]) / 3;
  const parts = [['product', M], ['size', M.map((r, i) => r.map((_, j) => (i === j ? t : 0)))], ['twist', M.map((r, i) => r.map((z, j) => (z - M[j][i]) / 2))], ['stretch', M.map((r, i) => r.map((z, j) => (z + M[j][i]) / 2 - (i === j ? t : 0)))]];
  const current = which ? u : v, set = which ? setU : setV;
  return <FlowLab id="gt-tensor" label="What is inside the product of two vectors?">
    <Canvas label="A three by three product and the three tables that add up to it" height={166}>
      {E => { const x = (E - 236) / 2; return <g>{parts.map(([name, rows], k) => { const dx = x + 2 + (k % 2) * 122, dy = Math.floor(k / 2) * 84; return <g key={name}><T x={dx + 55} y={dy + 12} c={k ? ink.computed : ink.text}>{k ? `${k > 1 ? '+' : '='} ${name}` : name}</T><Cells x={dx} y={dy + 18} w={37} h={18} rows={flip(rows)} c={k ? ink.computed : ink.text} sw={1} /></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Vector" options={[[0, 'first'], [1, 'second']]} value={which} onChange={setWhich} />
      <FlowChoice label="Coordinate" options={[[0, 'x'], [1, 'y'], [2, 'z']]} value={axis} onChange={setAxis} />
      <FlowSlider name="Its value" value={current[axis]} min={-3} max={3} step={0.5} onChange={z => set(replace(current, axis, z))} />
      <FlowChoice label="Move both vectors" options={[['none', 'no'], ['turn', 'turn 90°'], ['mirror', 'mirror x']]} value={move} onChange={setMove} />
    </FlowControls>
    <FlowReadout>First vector {vec(a)}, second vector {vec(b)}. The size part holds one number, the twist part three and the stretch part five.</FlowReadout>
  </FlowLab>;
}

export function TypedLab() {
  const [angle, setAngle] = useState(0), [may, setMay] = useState([true, true]), t = angle * Math.PI / 180, q = [Math.cos(t), Math.sin(t)], w = m.softmax([q[0], q[1]], may), out = w && [w[0], 2 * w[1]];
  return <FlowLab id="gt-typed" label="Can attention return a direction?">
    <Space label={w ? `Weights ${w.map(v => num(v)).join(' and ')} give the direction ${vec(out)}` : 'No node may be read'} reach={2.5}>{(px, py) => { const o = [px(0), py(0)], to = v => [px(v[0]), py(v[1])]; return <g>
      <Arrow c={hues[0]} sw={may[0] ? 6 : 1.4} head={11} p={[o, to([1, 0])]} /><Arrow c={hues[1]} sw={may[1] ? 6 : 1.4} head={11} p={[o, to([0, 2])]} /><Arrow c={ink.param} sw={2} p={[o, to(q)]} />{out && <Arrow c={ink.computed} sw={3} head={9} p={[o, to(out)]} />}
    </g>; }}</Space>
    <FlowControls><FlowSlider name="Turn the query" value={angle} min={0} max={345} step={15} format={degrees} onChange={setAngle} /><Toggles label="May be read" items={['A', 'B'].map((n, i) => [n, may[i], () => setMay(replace(may, i, !may[i]))])} /></FlowControls>
    <Key items={[{ name: 'query', line: true, c: ink.param }, { name: `value of A, weight ${w ? num(w[0]) : '—'}`, line: true, c: hues[0] }, { name: `value of B, weight ${w ? num(w[1]) : '—'}`, line: true, c: hues[1] }, { name: out ? `result ${vec(out)}` : 'no result: nothing may be read', line: true, c: ink.computed }]} />
  </FlowLab>;
}

export function FilterLab() {
  const [r, setR] = useState([1, 2]), d2 = r[0] ** 2 + r[1] ** 2, size = 1 / (1 + Math.exp(-(0.5 * d2 - 1))), g = d2 ? r.map(v => v / Math.sqrt(d2) * size) : null;
  return <FlowLab id="gt-filter" label="What does a direction filter keep?">
    <Space label={g ? `The direction to the neighbour, scaled to length ${num(size)}` : 'Two points in the same place have no direction'} reach={3.5}>{(px, py) => <g>
      <Arrow c={ink.input} sw={1.8} p={[[px(0), py(0)], [px(r[0]), py(r[1])]]} /><Mark x={px(r[0])} y={py(r[1])} shape="square" c={ink.input} />{g && <Arrow c={ink.computed} sw={4} head={9} p={[[px(0), py(0)], [px(g[0]), py(g[1])]]} />}
    </g>}</Space>
    <FlowControls>{['x', 'y'].map((n, k) => <FlowSlider key={n} name={`Neighbour, ${n}`} value={r[k]} min={-3} max={3} step={0.5} onChange={v => setR(replace(r, k, v))} />)}</FlowControls>
    <FlowReadout>{g ? <>The squared distance is {num(d2)}. The learned curve turns it into the length <strong>{num(size)}</strong>.</> : 'The points coincide, so there is no direction. Such an edge must be skipped or given a zero arrow.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 10 */

export function FrameLab() {
  const [turn, setTurn] = useState(0), [shift, setShift] = useState(0), [share, setShare] = useState(0.75), [along, setAlong] = useState(1);
  const Q = matrix(turn), go = p => { const z = m.matvec(Q, [...p, 0]); return [z[0] + shift, z[1]]; };
  const frames = [{ o: [2, 0], a: 90, p: [1, 0] }, { o: [0, 2], a: -90, p: [0, along] }], world = frames.map(f => { const R = matrix(f.a), z = m.matvec(R, [...f.p, 0]); return [z[0] + f.o[0], z[1] + f.o[1]]; });
  const mix = [0, 1].map(k => (1 - share) * world[0][k] + share * world[1][k]), local = m.matvec(m.transpose(matrix(90)), [mix[0] - 2, mix[1], 0]);
  return <FlowLab id="gt-frame" label="What does a residue see when the whole protein moves?">
    <Space label={`The mixed point is at ${vec(go(mix), 2)} in the room and at ${two(local)} in frame A`} reach={4.5}>{(px, py) => { const P = v => [px(v[0]), py(v[1])]; return <g>
      {frames.map((f, k) => { const t = f.a * Math.PI / 180, tip = s => go([f.o[0] + 0.9 * Math.cos(t + s), f.o[1] + 0.9 * Math.sin(t + s)]); return <g key={k}><L c={hues[k]} sw={3} p={[P(go(f.o)), P(tip(0))]} /><L c={hues[k]} sw={1.6} p={[P(go(f.o)), P(tip(Math.PI / 2))]} /></g>; })}
      <L plain c={ink.axis} dash="3 3" p={world.map(w => P(go(w)))} />{world.map((w, k) => <Mark key={k} x={P(go(w))[0]} y={P(go(w))[1]} c={hues[k]} shape={shapes[k]} size={4.5} />)}<Mark x={P(go(mix))[0]} y={P(go(mix))[1]} shape="diamond" c={ink.computed} size={4.5} />
    </g>; }}</Space>
    <FlowControls>
      <FlowSlider name="Turn everything" value={turn} min={0} max={345} step={15} format={degrees} onChange={setTurn} />
      <FlowSlider name="Shift everything in x" value={shift} min={-1} max={1} step={0.5} onChange={setShift} />
      <FlowSlider name="Share of point B" value={share} min={0} max={1} step={0.05} onChange={setShare} />
      <FlowSlider name="Point B, second coordinate in its frame" value={along} min={-1} max={2} step={0.5} onChange={setAlong} />
    </FlowControls>
    <Key items={[{ name: `point of residue A: ${vec(go(world[0]), 2)}`, shape: 'circle', c: hues[0] }, { name: `point of residue B: ${vec(go(world[1]), 2)}`, shape: 'square', c: hues[1] }, { name: `mixture in the room: ${vec(go(mix), 2)}`, shape: 'diamond', c: ink.computed }]} />
    <FlowReadout>Seen from frame A, the mixture is at <strong>{two(local)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function GravityLab() {
  const [angle, setAngle] = useState(0), [both, setBoth] = useState(false), t = angle * Math.PI / 180, arm = [Math.cos(t), Math.sin(t)], g = both ? [Math.sin(t), -Math.cos(t)] : [0, -1];
  return <FlowLab id="gt-gravity" label="When is a rotated scene the same problem?">
    <Space label={`The arm points to ${vec(arm, 2)} and gravity to ${vec(g, 2)}`} reach={1.5} step={1}>{(px, py) => <g><Arrow c={ink.input} sw={4} head={10} p={[[px(0), py(0)], [px(arm[0]), py(arm[1])]]} /><Arrow c={ink.param} sw={2.4} head={8} p={[[px(0), py(0)], [px(g[0]), py(g[1])]]} /></g>}</Space>
    <FlowControls><FlowSlider name="Turn the arm" value={angle} min={0} max={345} step={15} format={degrees} onChange={setAngle} /><FlowChoice label="Gravity" options={[[false, 'stays down'], [true, 'turns along']]} value={both} onChange={setBoth} /></FlowControls>
    <Key items={[{ name: 'robot arm', line: true, c: ink.input }, { name: 'gravity', line: true, c: ink.param }]} />
    <FlowReadout>The part of gravity that acts along the arm is <strong>{num(m.dot(arm, g), 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

export function SpreadLab() {
  const [angle, setAngle] = useState(30), t = angle * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), S = [[4 * c * c + s * s, 3 * s * c], [3 * s * c, 4 * s * s + c * c]];
  return <FlowLab id="gt-spread" label="How does an uncertainty ellipse rotate?">
    <Space label={`Covariance rows ${vec(S[0], 2)} and ${vec(S[1], 2)}`} reach={2.5}>{(px, py) => <g><L plain close c={ink.computed} sw={2.4} fill={ink.computed} o={0.14} p={Array.from({ length: 72 }, (_, k) => { const a = k * Math.PI / 36, u = 2 * Math.cos(a), v = Math.sin(a); return [px(c * u - s * v), py(s * u + c * v)]; })} />
      <L plain c={ink.text} p={[[px(0), py(0)], [px(2 * c), py(2 * s)]]} /><L plain c={ink.text} p={[[px(0), py(0)], [px(-s), py(c)]]} /></g>}</Space>
    <FlowControls><FlowSlider name="Turn" value={angle} min={0} max={180} step={15} format={degrees} onChange={setAngle} /></FlowControls>
    <FlowReadout>The covariance table has the rows <strong>{vec(S[0], 2)}</strong> and <strong>{vec(S[1], 2)}</strong>. The half-axes stay 2 and 1.</FlowReadout>
  </FlowLab>;
}

const sizes = [100, 300, 1000, 2000, 3000, 5000, 10000, 20000], units = [[1e12, 'TB'], [1e9, 'GB'], [1e6, 'MB'], [1e3, 'kB']];
const bytesText = v => { const [u, name] = units.find(([size]) => v >= size); return `${Number((v / u).toPrecision(3)).toLocaleString('en-US')} ${name}`; };
export function BudgetLab() {
  const [k, setK] = useState(2), [heads, setHeads] = useState(8), [bytes, setBytes] = useState(4), [graphs, setGraphs] = useState(1), n = sizes[k], need = v => v * v * heads * bytes * graphs;
  return <FlowLab id="gt-budget" label="How much memory does one table of scores need?">
    <Canvas label={`Scores for ${n} nodes take ${bytesText(need(n))}`} max={420} height={190}>
      {E => { const w = E - 130, at = v => Math.max(1, (Math.log10(v) - 4) / 7.2 * w); return <g><T x={0} y={12} a="start">nodes</T><T x={E} y={12} a="end">memory</T>
        {sizes.map((v, i) => { const y = 20 + i * 21; return <g key={v}><T x={38} y={y + 12} a="end" c={i === k ? ink.text : ink.muted} b={i === k}>{v >= 1000 ? `${v / 1000}k` : v}</T><R x={46} y={y} w={at(need(v))} h={15} r={0} c={i === k ? ink.text : ink.computed} fill={ink.computed} o={i === k ? 0.75 : 0.3} /><T x={E} y={y + 12} a="end" c={i === k ? ink.text : ink.muted} b={i === k}>{bytesText(need(v))}</T></g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Nodes per graph" value={k} min={0} max={7} step={1} format={i => sizes[i].toLocaleString('en-US')} onChange={setK} />
      <FlowSlider name="Heads" value={heads} min={1} max={16} step={1} onChange={setHeads} />
      <FlowSlider name="Graphs of this size" value={graphs} min={1} max={4} step={1} onChange={setGraphs} />
      <FlowChoice label="Bytes per score" options={[[2, '2'], [4, '4']]} value={bytes} onChange={setBytes} />
    </FlowControls>
    <FlowReadout>{heads} × {n.toLocaleString('en-US')}² × {bytes}{graphs > 1 ? ` × ${graphs}` : ''} bytes = <strong>{bytesText(need(n))}</strong>. The bars use a logarithmic scale.</FlowReadout>
  </FlowLab>;
}
