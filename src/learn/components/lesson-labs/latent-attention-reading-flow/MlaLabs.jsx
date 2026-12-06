import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Axes, Canvas, Cells, Key, L, Mark, Pick, R, T, entries, entryOf, heads, ink, num, place, setEntry, vec } from './MlaShared.jsx';
import { OutputMapDrawing } from './MlaFigures.jsx';
import { latentBasisStatus, latentBlockMerge, latentCaseRead, latentManualCase } from '../../../data/latent-attention-reading-fixtures.js';
import { latentBudget, matvec, multiply, rankOne, rotationOrder } from '../../../data/latent-attention-models.js';

const start = latentManualCase(), names = ['A', 'B', 'C'];
const contentRead = state => latentCaseRead(state, { positioned: false });
const first = contentRead(start);
const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const two = value => num(value, 2);
const HeadChoice = ({ value, onChange }) => <FlowChoice label="Head" options={[[0, '0'], [1, '1']]} value={value} onChange={onChange} />;
const EntryChoice = ({ label = 'Number to change', value, onChange }) => <Pick label={label} options={entries} value={value} onChange={onChange} />;
const shapes = ['circle', 'square', 'triangle'];

/* ------------------------------------------------------------ section 2 */

export function StoredLatentLab() {
  const [record, setRecord] = useState(0), [latent, setLatent] = useState(start.latent);
  const read = contentRead({ ...start, latent });
  return <FlowLab id="mla-stored" label="Change one stored description and compare the two heads that read it">
    <Canvas label="The three stored descriptions stand in the middle; the weights of head 0 extend to one side and those of head 1 to the other" height={112}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 38} y={12} c={heads[0]}>head 0</T><T x={x + 118} y={12} c={ink.computed}>c</T><T x={x + 198} y={12} c={heads[1]}>head 1</T>
        {latent.map((row, i) => { const y = 22 + i * 30, [a, b] = read.heads.map(h => h.weights[i]), [a0, b0] = first.heads.map(h => h.weights[i]); return <g key={i}>
          <Cells x={x + 84} y={y} w={34} rows={[row.map(two)]} c={i === record ? ink.text : ink.computed} sw={i === record ? 2.8 : 1.6} />
          <T x={x} y={y + 12.6} a="start">{a.toFixed(3)}</T><T x={x + 236} y={y + 12.6} a="end">{b.toFixed(3)}</T>
          <R x={x + 80 - 44 * a} y={y + 2} w={44 * a} h={14} c={heads[0]} fill={heads[0]} o={0.7} r={0} sw={0.5} /><R x={x + 156} y={y + 2} w={44 * b} h={14} c={heads[1]} fill={heads[1]} o={0.7} r={0} sw={0.5} />
          <L plain c={ink.text} sw={2} p={[[x + 80 - 44 * a0, y - 1], [x + 80 - 44 * a0, y + 19]]} /><L plain c={ink.text} sw={2} p={[[x + 156 + 44 * b0, y - 1], [x + 156 + 44 * b0, y + 19]]} />
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Record" options={names.map((name, i) => [i, name])} value={record} onChange={setRecord} />
      {['First', 'Second'].map((name, axis) => <FlowSlider key={name} name={`${name} number of c`} value={latent[record][axis]} min={-4} max={4} step={0.05} format={two} onChange={value => setLatent(all => replace(all, record, replace(all[record], axis, value)))} />)}
    </FlowControls>
    <FlowReadout>White ticks mark the weights at the start. Head 0 now writes <strong>{vec(read.heads[0].absorbedOutput)}</strong> and head 1 writes <strong>{vec(read.heads[1].absorbedOutput)}</strong>.</FlowReadout>
  </FlowLab>;
}

const fit = (reach, sizes) => sizes.find(size => size * 0.96 >= reach) ?? sizes.at(-1);
const changeable = [['q:0', 'query, first'], ['q:1', 'query, second'], ...entries.map(([key, text]) => [key, `map, ${text}`])];
export function EffectiveQueryLab() {
  const [head, setHead] = useState(0), [part, setPart] = useState('q:0'), [queries, setQueries] = useState(start.queries), [maps, setMaps] = useState(start.keyUp);
  const own = part.startsWith('q'), index = Number(part.at(-1)), [r, c] = own ? [0, 0] : entryOf(part);
  const value = own ? queries[head][index] : maps[head][r][c];
  const change = next => (own ? setQueries(all => replace(all, head, replace(all[head], index, next))) : setMaps(all => replace(all, head, setEntry(all[head], part, next))));
  const result = contentRead({ ...start, queries, keyUp: maps }).heads[head], q = result.effective, size = fit(Math.max(1.4, ...q.map(Math.abs)), [2.4, 4.4, 8.6]), length = Math.hypot(...q);
  return <FlowLab id="mla-effective" label="What does one head look for among the stored descriptions?">
    <Canvas label={`The stored descriptions A, B and C as points and the effective query ${vec(q, 2)} of head ${head} as an arrow`} height={220}>
      {E => <Axes x={(E - 190) / 2 + 8} y={6} size={190} low={-size} high={size} step={size > 5 ? 4 : size > 3 ? 2 : 1}>{(px, py) => <g>
        {length > 0.05 && start.latent.map((row, i) => { const t = result.absorbedContent[i] / length ** 2; return <L key={i} plain c={ink.muted} sw={1.2} dash="3 3" p={[[px(row[0]), py(row[1])], [px(q[0] * t), py(q[1] * t)]]} />; })}
        {start.latent.map((row, i) => <Mark key={i} x={px(row[0])} y={py(row[1])} shape={shapes[i]} c={ink.computed} size={5.6} hollow />)}
        {length > 0.05 && <L c={heads[head]} sw={2.6} p={[[px(0), py(0)], [px(q[0]), py(q[1])]]} />}
      </g>}</Axes>}
    </Canvas>
    <FlowControls>
      <HeadChoice value={head} onChange={setHead} />
      <FlowChoice label="Number to change" options={changeable} value={part} onChange={setPart} />
      <FlowSlider name="Its value" value={value} min={-2} max={2} step={0.05} format={two} onChange={change} />
    </FlowControls>
    <Key items={[{ name: `head ${head}’s effective query ${vec(q, 2)}`, line: true, c: heads[head] }, ...names.map((name, i) => ({ name: `${name}: match ${num(result.absorbedContent[i], 2)}, weight ${result.weights[i].toFixed(3)}`, shape: shapes[i], c: ink.computed, hollow: true }))]} />
  </FlowLab>;
}

export function ValueMapLab() {
  const [head, setHead] = useState(1), [entry, setEntryKey] = useState('0:0'), [maps, setMaps] = useState(start.valueUp), [r, c] = entryOf(entry);
  const result = contentRead({ ...start, valueUp: maps }).heads[head];
  return <FlowLab id="mla-value" label="Change a value map and watch what one head delivers">
    <Canvas label={`The triangle of stored descriptions and the triangle of head ${head}'s values, each with its weighted mixture`} height={220}>
      {E => <Axes x={(E - 190) / 2 + 8} y={6} size={190} low={-4.4} high={4.4} step={2}>{(px, py) => { const at = rows => rows.map(([a, b]) => [px(a), py(b)]); return <g>
        <L plain close c={heads[head]} fill={heads[head]} o={0.14} p={at(result.values)} />
        <L plain close c={ink.computed} dash="4 3" p={at(start.latent)} />
        {result.values.map(([a, b], i) => <Mark key={i} x={px(a)} y={py(b)} shape={shapes[i]} c={heads[head]} size={4} />)}
        <Mark x={px(result.mixture[0])} y={py(result.mixture[1])} shape="diamond" c={ink.computed} size={3.8} />
        <Mark x={px(result.absorbedOutput[0])} y={py(result.absorbedOutput[1])} shape="diamond" c={ink.text} size={3.8} />
      </g>; }}</Axes>}
    </Canvas>
    <FlowControls>
      <HeadChoice value={head} onChange={setHead} />
      <EntryChoice label="Number in its value map" value={entry} onChange={setEntryKey} />
      <FlowSlider name="Its value" value={maps[head][r][c]} min={-2} max={2} step={0.05} format={two} onChange={value => setMaps(all => replace(all, head, setEntry(all[head], entry, value)))} />
    </FlowControls>
    <Key items={[{ name: 'stored c of A, B and C (dashed)', line: true, dash: '4 3', c: ink.computed }, { name: `their mixture ${vec(result.mixture)}`, shape: 'diamond', c: ink.computed }, { name: 'this head’s values of A, B and C', shape: 'circle', c: heads[head] }, { name: `its output ${vec(result.absorbedOutput)}`, shape: 'diamond', c: ink.text }]} />
  </FlowLab>;
}

export function OutputMapLab() {
  const [row, setRow] = useState(0), [column, setColumn] = useState(0), [map, setMap] = useState(start.outputMap);
  const read = contentRead({ ...start, outputMap: map });
  return <FlowLab id="mla-output" label="Change one number of the output map">
    <OutputMapDrawing joined={read.absorbedJoined} map={map} result={read.absorbedOutput} selected={[row, column]} />
    <FlowControls>
      <FlowChoice label="Row of the map" options={[[0, '1'], [1, '2']]} value={row} onChange={setRow} />
      <FlowChoice label="Column" options={[0, 1, 2, 3].map(i => [i, String(i + 1)])} value={column} onChange={setColumn} />
      <FlowSlider name="Its value" value={map[row][column]} min={-2} max={2} step={0.05} format={two} onChange={value => setMap(all => replace(all, row, replace(all[row], column, value)))} />
    </FlowControls>
    <FlowReadout>The map above now writes <strong>{vec(read.absorbedOutput)}</strong>. The starting map writes {vec(first.absorbedOutput)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const degrees = value => `${value}°`;
export function RotationOrderLab() {
  const [turn, setTurn] = useState(90), [direction, setDirection] = useState(0), [entry, setEntryKey] = useState('0:0'), [map, setMap] = useState([[2, 0], [0, 1]]), [r, c] = entryOf(entry);
  const at = angle => rotationOrder(map, [Math.cos(angle), Math.sin(angle)], turn * Math.PI / 180);
  const ring = Array.from({ length: 49 }, (_, i) => at(i * Math.PI / 24)), here = at(direction * Math.PI / 180);
  const reach = Math.max(...ring.flatMap(item => [...item.projectThenRotate, ...item.rotateThenProject]).map(Math.abs)), size = fit(Math.max(1.5, reach), [2.4, 4.4]);
  return <FlowLab id="mla-order" label="For which maps and turns does the order not matter?">
    <Canvas label="Every input on a circle of radius one, carried by the map and the turn in both orders; thin lines join the two results of the same input" height={220}>
      {E => <Axes x={(E - 190) / 2 + 8} y={6} size={190} low={-size} high={size} step={size > 3 ? 2 : 1}>{(px, py) => { const to = key => ring.map(item => [px(item[key][0]), py(item[key][1])]); return <g>
        {ring.filter((_, i) => i % 3 === 0).map((item, i) => <L key={i} plain c={ink.muted} sw={0.9} p={[item.projectThenRotate, item.rotateThenProject].map(([a, b]) => [px(a), py(b)])} />)}
        <L plain c={ink.param} sw={2} p={to('projectThenRotate')} /><L plain c={ink.computed} sw={2} dash="5 3" p={to('rotateThenProject')} />
        <Mark x={px(here.projectThenRotate[0])} y={py(here.projectThenRotate[1])} c={ink.param} size={4.8} /><Mark x={px(here.rotateThenProject[0])} y={py(here.rotateThenProject[1])} shape="square" c={ink.computed} size={4} />
      </g>; }}</Axes>}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Turn" value={turn} min={0} max={360} step={5} format={degrees} onChange={setTurn} />
      <FlowSlider name="Direction of the marked input" value={direction} min={0} max={360} step={5} format={degrees} onChange={setDirection} />
      <EntryChoice label="Number in the map" value={entry} onChange={setEntryKey} />
      <FlowSlider name="Its value" value={map[r][c]} min={-2} max={2} step={0.05} format={two} onChange={value => setMap(all => setEntry(all, entry, value))} />
    </FlowControls>
    <Key items={[{ name: `map, then turn: ${vec(here.projectThenRotate, 2)}`, shape: 'circle', c: ink.param }, { name: `turn, then map: ${vec(here.rotateThenProject, 2)}`, shape: 'square', c: ink.computed }]} />
    <FlowReadout>{Math.max(...here.commutator.flat().map(Math.abs)) < 1e-9 ? 'Every thin line has shrunk to a point: for this map and turn the order never matters.' : 'Thin lines remain, so the order matters for at least some inputs.'}</FlowReadout>
  </FlowLab>;
}

const extra = [[0, 0], [1, -1], [2, 0]];
export function PermissionLab() {
  const [query, setQuery] = useState(2), [count, setCount] = useState(3), [record, setRecord] = useState(0), [ids, setIds] = useState([0, 1, 2, 3, 4, 5]);
  const on = Math.min(record, count - 1), positions = ids.slice(0, count);
  const read = latentCaseRead({ ...start, latent: [...start.latent, ...extra].slice(0, count), keyRotary: positions.map(() => [1, 0]), positions, queryPosition: query });
  const letter = i => 'ABCDEF'[i];
  return <FlowLab id="mla-permission" label="Which stored records may the query read?">
    <Canvas label={`${count} stored records, each wired to its position; the query stands at position ${query}`} height={146}>
      {E => { const x = (E - 234) / 2, at = v => x + 13 + v * 26, slot = i => x + 20 + i * 39; return <g>
        {positions.map((id, i) => { const ok = id <= query, c = ok ? ink.computed : ink.muted; return <g key={i}>
          <T x={slot(i)} y={12} c={ok ? ink.computed : ink.muted}>{read.defined ? read.heads[0].weights[i].toFixed(3) : '—'}</T>
          <L plain={!ok} c={c} dash={ok ? undefined : '3 3'} p={[[slot(i), 42], [at(id), 96]]} />
          <Cells x={slot(i) - 14} y={20} w={28} h={20} rows={[[letter(i)]]} c={i === on ? ink.text : c} text={c} sw={i === on ? 3 : 1.6} />
        </g>; })}
        {Array.from({ length: 9 }, (_, v) => <g key={v}><R x={at(v) - 11} y={98} w={22} h={9} c={v <= query ? ink.input : ink.axis} fill={v <= query ? ink.input : ink.ground} o={v <= query ? 0.5 : 1} dash={v <= query ? undefined : '3 3'} r={0} /><T x={at(v)} y={122} c={v === query ? ink.input : ink.muted} b={v === query}>{v}</T></g>)}
        <T x={x + 117} y={141} c={ink.muted}>position</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Position of the query" value={query} min={0} max={8} step={1} onChange={setQuery} />
      <FlowChoice label="Record" options={positions.map((_, i) => [i, letter(i)])} value={on} onChange={setRecord} />
      <FlowSlider name={`Position of record ${letter(on)}`} value={ids[on]} min={0} max={8} step={1} onChange={value => setIds(all => replace(all, on, value))} />
      <FlowSlider name="Records in storage" value={count} min={2} max={6} step={1} onChange={setCount} />
    </FlowControls>
    <FlowReadout>{read.defined ? <>Head 0 may read <strong>{positions.map((id, i) => (id <= query ? letter(i) : null)).filter(Boolean).join(', ')}</strong>; the number above each record is its weight. Head 0 writes {vec(read.heads[0].absorbedOutput)}.</> : 'Every record lies after the query. There is nothing to read, so no weights exist.'}</FlowReadout>
  </FlowLab>;
}

export function TurnRateLab() {
  const [rate, setRate] = useState(90), [offset, setOffset] = useState(0);
  const radians = v => v * Math.PI / 180, match = back => Math.cos(radians(offset + rate * back));
  const read = latentCaseRead({ ...start, frequency: radians(rate), queryRotary: [[Math.cos(radians(offset)), Math.sin(radians(offset))], start.queryRotary[1]] }).heads[0];
  return <FlowLab id="mla-turn-rate" label="How does the position match change with distance?">
    <Canvas label={`Position match against the number of steps back, for ${rate} degrees per step`} max={380} height={154}>
      {E => { const x = v => 34 + v / 6 * (E - 46), y = v => 72 - v * 46; return <g>
        <T x={0} y={11} a="start">position match</T>
        {[-1, 0, 1].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[34, y(v)], [E - 6, y(v)]]} /><T x={27} y={y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        <L plain c={ink.muted} p={Array.from({ length: 145 }, (_, i) => [x(i / 24), y(match(i / 24))])} />
        {Array.from({ length: 7 }, (_, i) => <g key={i}><Mark x={x(i)} y={y(match(i))} shape={i < 3 ? shapes[2 - i] : 'circle'} c={i < 3 ? place : ink.muted} size={i < 3 ? 5 : 3} /><T x={x(i)} y={136} c={ink.muted}>{i}</T></g>)}
        <T x={(E + 28) / 2} y={151} c={ink.muted}>steps back from the query</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Turn per position" value={rate} min={0} max={180} step={5} format={degrees} onChange={setRate} />
      <FlowSlider name="Starting angle of the query pair" value={offset} min={0} max={360} step={5} format={degrees} onChange={setOffset} />
    </FlowControls>
    <Key items={names.map((name, i) => ({ name: `${name}: match ${num(read.rotary[i], 2)}, head 0 weight: ${read.weights[i].toFixed(3)}`, shape: shapes[i], c: place }))} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export function BasisLab() {
  const [entry, setEntryKey] = useState('0:0'), [basis, setBasis] = useState([[2, 0], [0, 0.5]]), [adjusted, setAdjusted] = useState('yes'), [r, c] = entryOf(entry);
  const status = latentBasisStatus(basis), changed = start.latent.map(row => matvec(basis, row)), map = start.keyUp[0], keys = start.latent.map(row => matvec(map, row));
  const through = adjusted === 'no' ? changed.map(row => matvec(map, row)) : status.inverse ? changed.map(row => matvec(multiply(map, status.inverse), row)) : null;
  const reach = Math.max(2, ...changed.flat().map(Math.abs), ...(through ?? []).flat().map(Math.abs)), size = fit(reach, [2.3, 4.4, 8.6]);
  const same = through && Math.max(...through.flat().map((v, i) => Math.abs(v - keys.flat()[i]))) < 1e-9;
  return <FlowLab id="mla-basis" label="Store c in other coordinates without changing the keys">
    <Canvas label="Three small planes: the stored descriptions, the same descriptions in new coordinates, and the keys of head 0 reached by both routes" height={272}>
      {E => { const x = (E - 232) / 2, plane = (px0, py0, draw) => <Axes x={px0} y={py0} size={100} low={-size} high={size} ticks={false} step={size > 5 ? 4 : size > 3 ? 2 : 1}>{draw}</Axes>; const marks = (rows, color, hollow, s = 4) => (px, py) => rows.map(([a, b], i) => <Mark key={i} x={px(a)} y={py(b)} shape={shapes[i]} c={color} size={s} hollow={hollow} />); return <g>
        <T x={x + 50} y={12} c={ink.computed}>c</T><T x={x + 182} y={12} c={ink.computed}>new c</T>
        {plane(x, 18, marks(start.latent, ink.computed))}{plane(x + 132, 18, marks(changed, ink.computed))}
        <L c={ink.param} p={[[x + 103, 78], [x + 129, 78]]} /><T x={x + 116} y={70} c={ink.param}>S</T>
        <L c={ink.param} p={[[x + 36, 121], [x + 36, 214], [x + 62, 214]]} /><T x={x + 30} y={196} a="end" c={ink.param}>U</T>
        <L c={ink.param} p={[[x + 196, 121], [x + 196, 214], [x + 170, 214]]} /><T x={x + 202} y={196} a="start" c={ink.param}>{adjusted === 'yes' ? 'US⁻¹' : 'U'}</T>
        <T x={x + 116} y={148} c={heads[0]}>keys</T>
        {plane(x + 66, 156, (px, py) => <g>{marks(keys, ink.text, true, 6.5)(px, py)}{through && marks(through, heads[0], false, 3.2)(px, py)}</g>)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <EntryChoice label="Number in S" value={entry} onChange={setEntryKey} />
      <FlowSlider name="Its value" value={basis[r][c]} min={-2} max={2} step={0.05} format={two} onChange={value => setBasis(all => setEntry(all, entry, value))} />
      <FlowChoice label="Key map for the new c" options={[['yes', 'adjusted by the inverse of S'], ['no', 'left as it was']]} value={adjusted} onChange={setAdjusted} />
    </FlowControls>
    <FlowReadout>{through === null ? 'This S has no inverse: different descriptions land on the same new c, so no key map can separate them again.' : same ? 'The filled marks sit inside the hollow ones: both routes give the same keys.' : 'The filled marks have left the hollow ones: the head now sees different keys.'}</FlowReadout>
  </FlowLab>;
}

export function ReluLab() {
  const [a, setA] = useState(-1), [b, setB] = useState(1), [weight, setWeight] = useState(0.5);
  const relu = v => Math.max(0, v), mix = weight * a + (1 - weight) * b, after = weight * relu(a) + (1 - weight) * relu(b);
  return <FlowLab id="mla-relu" label="Apply ReLU before or after mixing two values">
    <Canvas label="The ReLU curve, two values on it, and the gap between mixing their ReLU outputs and applying ReLU to their mixture" max={300} height={E => Math.min(E - 40, 230) / 2 + 44}>
      {E => { const S = Math.min(E - 40, 230), x0 = (E - S) / 2 + 10, px = v => x0 + (v + 2.2) / 4.4 * S, py = v => S / 2 + 8 - v * S / 4.4; return <g>
        {[-2, -1, 0, 1, 2].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), py(2.2)], [px(v), py(-0.15)]]} /><T x={px(v)} y={S / 2 + 34} c={ink.muted}>{num(v)}</T></g>)}
        {[0, 1, 2].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(-2.2), py(v)], [px(2.2), py(v)]]} /><T x={px(-2.2) - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
        <L plain c={ink.param} sw={2.4} p={[[px(-2.2), py(0)], [px(0), py(0)], [px(2.2), py(2.2)]]} />
        <L plain c={ink.neutral} dash="4 3" p={[[px(a), py(relu(a))], [px(b), py(relu(b))]]} />
        {[a, b].map((v, i) => <Mark key={i} x={px(v)} y={py(relu(v))} c={ink.neutral} size={4} />)}
        <L plain c={ink.text} sw={3} p={[[px(mix), py(after)], [px(mix), py(relu(mix))]]} />
        <Mark x={px(mix)} y={py(after)} shape="square" c={heads[0]} size={4.2} /><Mark x={px(mix)} y={py(relu(mix))} shape="diamond" c={heads[1]} size={4.2} />
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="First value" value={a} min={-2} max={2} step={0.1} format={two} onChange={setA} />
      <FlowSlider name="Second value" value={b} min={-2} max={2} step={0.1} format={two} onChange={setB} />
      <FlowSlider name="Weight of the first" value={weight} min={0} max={1} step={0.05} format={two} onChange={setWeight} />
    </FlowControls>
    <Key items={[{ name: `ReLU first, then mix: ${num(after)}`, shape: 'square', c: heads[0] }, { name: `mix first, then ReLU: ${num(relu(mix))}`, shape: 'diamond', c: heads[1] }]} />
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5 */

const whole = value => Math.round(value).toLocaleString('en-US');
/** One mark per row on a shared logarithmic axis. */
function LogRows({ label, rows, low, high, unit }) {
  const superscript = v => String(v).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  return <Canvas label={label} max={420} height={rows.length * 34 + 34}>
    {E => { const x = v => 12 + (Math.log10(v) - low) / (high - low) * (E - 28), marks = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter(v => high - low < 6 || v % 2 === 0); return <g>
      {rows.map(([name, value, c, text], i) => { const y = i * 34; return <g key={name}>
        <T x={0} y={y + 12} a="start" c={c}>{name}</T><T x={E} y={y + 12} a="end" c={ink.text}>{text}</T>
        <L plain c="#34312c" sw={1} p={[[12, y + 23], [E - 16, y + 23]]} />
        {marks.map(v => <L key={v} plain c={ink.axis} sw={1} p={[[x(10 ** v), y + 19], [x(10 ** v), y + 27]]} />)}
        <Mark x={x(value)} y={y + 23} c={c} size={4.6} />
      </g>; })}
      {marks.map(v => <T key={v} x={x(10 ** v)} y={rows.length * 34 + 12} c={ink.muted}>10{superscript(v)}</T>)}
      <T x={E / 2} y={rows.length * 34 + 29} c={ink.muted}>{unit}</T>
    </g>; }}
  </Canvas>;
}

export function RecordWidthLab() {
  const [latent, setLatent] = useState(512), [rotary, setRotary] = useState(64), [readers, setReaders] = useState(128), [groups, setGroups] = useState(8), [width, setWidth] = useState(128);
  const kept = Math.min(groups, readers), rows = [['MHA', readers * 2 * width, ink.neutral], [`GQA, ${kept} stored heads`, kept * 2 * width, heads[0]], ['MQA', 2 * width, heads[1]], ['MLA', latent + rotary, ink.computed]];
  return <FlowLab id="mla-record" label="What decides the size of one stored record?">
    <LogRows label="Stored numbers per token and layer for MHA, GQA, MQA and MLA" low={1} high={5} unit="numbers per token and layer" rows={rows.map(([name, value, c]) => [name, value, c, whole(value)])} />
    <FlowControls>
      <FlowSlider name="MLA: numbers in c" value={latent} min={64} max={1024} step={64} onChange={setLatent} />
      <FlowSlider name="MLA: numbers in the position key" value={rotary} min={16} max={128} step={16} onChange={setRotary} />
      <FlowSlider name="Query heads" value={Math.log2(readers)} min={3} max={7} step={1} format={v => String(2 ** v)} onChange={v => setReaders(2 ** v)} />
      <FlowChoice label="GQA: stored heads" options={[2, 4, 8].map(v => [v, String(v)])} value={kept} onChange={setGroups} />
      <FlowSlider name="Numbers in one key or value" value={width} min={32} max={256} step={32} onChange={setWidth} />
    </FlowControls>
    <FlowReadout>MLA stores <strong>{latent + rotary}</strong> numbers for each token in each layer. The number of query heads is not part of that sum.</FlowReadout>
  </FlowLab>;
}

const size = value => (value >= 2 ** 30 ? `${num(value / 2 ** 30, 3)} GiB` : `${num(value / 2 ** 20, 1)} MiB`);
export function HistorySizeLab() {
  const [positions, setPositions] = useState(32768), [layers, setLayers] = useState(60), [requests, setRequests] = useState(1), [bytes, setBytes] = useState(2);
  const total = latentBudget({ batch: requests, layers, length: positions, heads: 128, content: 128, value: 128, latent: 512, rotary: 64, bytes, queries: 1 }).compact;
  return <FlowLab id="mla-history" label="From one record to a whole history">
    <Canvas label={`${requests} stacked rectangles, ${positions} positions wide and ${layers} layers tall`} max={320} height={150}>
      {E => { const w = (E - 34) * positions / 65536, h = 100 * layers / 80; return <g>
        <T x={1} y={12} a="start">width: positions, height: layers</T>
        {Array.from({ length: requests }, (_, i) => requests - 1 - i).map(i => <R key={i} x={2 + i * 4} y={22 + i * 4} w={w} h={h} c={ink.computed} fill="#33294a" r={0} sw={1.2} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Stored positions" value={positions} min={8192} max={65536} step={8192} format={whole} onChange={setPositions} />
      <FlowSlider name="Layers" value={layers} min={20} max={80} step={20} onChange={setLayers} />
      <FlowSlider name="Requests at once" value={requests} min={1} max={8} step={1} onChange={setRequests} />
      <FlowChoice label="Bytes per number" options={[1, 2, 4].map(v => [v, String(v)])} value={bytes} onChange={setBytes} />
    </FlowControls>
    <FlowReadout>With 576 numbers per record, the stored history takes <strong>{size(total)}</strong>.</FlowReadout>
  </FlowLab>;
}

const power = value => { const e = Math.floor(Math.log10(value)); return `${(value / 10 ** e).toFixed(2)} × 10${String(e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
export function WorkLab() {
  const [queries, setQueries] = useState(1), [latent, setLatent] = useState(512), [width, setWidth] = useState(128);
  const r = latentBudget({ batch: 1, layers: 1, length: 32768, heads: 128, content: width, value: width, latent, rotary: 64, bytes: 2, queries });
  const rows = [['keys and values ready', r.expandedOps, heads[0]], ['rebuild them first', r.expandedOps + r.reconstruction, heads[1]], ['read c directly', r.absorbedOps, ink.computed]];
  return <FlowLab id="mla-work" label="Which route needs the least arithmetic?">
    <LogRows label="Arithmetic of three routes over 32,768 stored records" low={8} high={16} unit="multiplications and additions" rows={rows.map(([name, value, c]) => [name, value, c, power(value)])} />
    <FlowControls>
      <FlowChoice label="New queries at once" options={[1, 64, 4096, 32768].map(v => [v, whole(v)])} value={queries} onChange={setQueries} />
      <FlowSlider name="Numbers in c" value={latent} min={64} max={1024} step={64} onChange={setLatent} />
      <FlowSlider name="Numbers in one key or value" value={width} min={32} max={256} step={32} onChange={setWidth} />
    </FlowControls>
    <FlowReadout>Starting from the compact cache, {r.absorbedOps < r.expandedOps + r.reconstruction ? <>reading <strong>c directly</strong> needs less arithmetic than rebuilding</> : <><strong>rebuilding first</strong> needs less arithmetic than reading c directly</>}. This counts one layer with 128 heads and says nothing about time.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function RankLab() {
  const [map, setMap] = useState([[3, 1], [0, 2]]), [input, setInput] = useState([2, -3]), [entry, setEntryKey] = useState('0:0'), [r, c] = entryOf(entry);
  const result = rankOne(map, input), lead = matvec(result.reduced, result.direction), n = Math.hypot(...lead), reach = Math.max(...result.full.map(Math.abs), ...result.output.map(Math.abs)), span = fit(Math.max(3, reach), [8.5, 17, 34]);
  return <FlowLab id="mla-rank" label="Keep one direction of a map and compare its output with the full output">
    <Canvas label="The output of the full map and the output of the map that keeps one direction; the second always lies on one line" height={220}>
      {E => <Axes x={(E - 190) / 2 + 8} y={6} size={190} low={-span} high={span} step={span > 20 ? 16 : span > 10 ? 8 : 4}>{(px, py) => <g>
        {n > 1e-9 && <L plain c={ink.muted} dash="4 3" p={[-1, 1].map(s => { const k = s * span / Math.max(...lead.map(Math.abs)); return [px(lead[0] * k), py(lead[1] * k)]; })} />}
        <L plain c={ink.text} sw={1.6} p={[result.full, result.output].map(([a, b]) => [px(a), py(b)])} />
        <Mark x={px(result.full[0])} y={py(result.full[1])} c={heads[0]} size={5} /><Mark x={px(result.output[0])} y={py(result.output[1])} shape="square" c={ink.computed} size={4} />
      </g>}</Axes>}
    </Canvas>
    <FlowControls>
      {['First', 'Second'].map((name, axis) => <FlowSlider key={name} name={`${name} input number`} value={input[axis]} min={-4} max={4} step={0.1} format={two} onChange={value => setInput(all => replace(all, axis, value))} />)}
      <EntryChoice label="Number in the map" value={entry} onChange={setEntryKey} />
      <FlowSlider name="Its value" value={map[r][c]} min={-4} max={4} step={0.1} format={two} onChange={value => setMap(all => setEntry(all, entry, value))} />
    </FlowControls>
    <Key items={[{ name: `both directions: ${vec(result.full, 2)}`, shape: 'circle', c: heads[0] }, { name: `one direction: ${vec(result.output, 2)}`, shape: 'square', c: ink.computed }]} />
    <FlowReadout>The singular values are <strong>{num(result.singular[0])}</strong> and <strong>{num(result.singular[1])}</strong>; the second direction is dropped.{result.tied ? ' They are equal, so any direction would be as good a choice.' : ''}</FlowReadout>
  </FlowLab>;
}

const positioned = latentCaseRead(start);
export function MergeLab() {
  const [head, setHead] = useState(0), [split, setSplit] = useState(1), h = positioned.heads[head];
  const merged = latentBlockMerge(h.logits, start.latent, positioned.legal, split), block = i => (i < split ? 0 : 1), hue = [ink.input, ink.param];
  const means = merged.blocks.map(b => b.numerator.map(v => v / b.mass)), naive = means[0].map((v, d) => (v + means[1][d]) / 2);
  return <FlowLab id="mla-merge" label="Read a history in two blocks and combine the results">
    <Canvas label="Each block has its own exponentials; multiplying each block by one factor puts them on a common scale" height={130}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 56} y={12} a="end">score</T><T x={x + 66} y={12} a="start">in block</T><T x={x + 122} y={12} a="start">factor</T><T x={x + 176} y={12} a="start" c={ink.computed}>common</T>
        {h.logits.map((score, i) => { const b = block(i), y = 22 + i * 36, local = Math.exp(score - merged.blocks[b].maximum), shared = local * merged.factors[b]; return <g key={i}>
          <T x={x + 4} y={y + 12} c={hue[b]}>{names[i]}</T><T x={x + 56} y={y + 12} a="end" c={ink.text}>{num(score)}</T>
          <T x={x + 66} y={y + 9} a="start" c={hue[b]}>{num(local)}</T><R x={x + 66} y={y + 14} w={48 * local} h={10} c={hue[b]} fill={hue[b]} o={0.5} r={0} sw={1} />
          <T x={x + 122} y={y + 12} a="start" c={hue[b]}>× {num(merged.factors[b])}</T>
          <T x={x + 176} y={y + 9} a="start" c={ink.computed}>{num(shared)}</T><R x={x + 176} y={y + 14} w={48 * shared} h={10} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={1} />
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <HeadChoice value={head} onChange={setHead} />
      <FlowChoice label="First block" options={[[1, 'A'], [2, 'A and B']]} value={split} onChange={setSplit} />
    </FlowControls>
    <FlowReadout>The combined mixture is <strong>{vec(merged.output)}</strong>, the same as one read of all three records. Averaging the two separate block results would give {vec(naive)}.</FlowReadout>
  </FlowLab>;
}
