import { useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Cells, Key, L, Mark, Node, Pick, R, T, heads, ink, num, sub, vec } from './GqShared.jsx';
import { FoldingDrawing, ReadDrawing } from './GqFigures.jsx';
import { conversionRead, groupedDefaults, groupedRead } from '../../../data/grouped-query-models.js';

const replace = (list, index, value) => list.map((item, i) => (i === index ? value : item));
const setXY = (row, axis, value) => replace(row, axis, value);

/* ------------------------------------------------------------ section 2 */

/** The same eight readers wired to eight, two and one stored heads. */
export function SharingLab() {
  const [reader, setReader] = useState(5);
  const panels = [['MHA', 8], ['GQA', 2], ['MQA', 1]];
  const group = n => Math.floor(reader / (8 / n));
  return <FlowLab id="gqa-sharing" label="Which stored head does one reader use?">
    <Canvas label={`Eight readers use eight stored heads in MHA, two in GQA and one in MQA; reader ${reader} is highlighted`} max={290} height={384}>
      {E => panels.map(([name, n], p) => { const y = p * 130, step = E / 8, w = 22, at = g => step * ((g + 0.5) * 8 / n); return <g key={name}>
        <T x={0} y={y + 12} a="start" b c={ink.text}>{name}</T><T x={E} y={y + 12} a="end" c={ink.muted}>{n} stored {n === 1 ? 'head' : 'heads'}</T>
        {Array.from({ length: 8 }, (_, h) => { const g = Math.floor(h / (8 / n)), x = step * (h + 0.5), on = h === reader; return <g key={h}>
          <L plain c={heads[g]} sw={on ? 4 : 1.4} p={[[x, y + 38], [at(g), y + 76]]} />
          <Node x={x} y={y + 28} r={9.5} c={on ? ink.text : heads[g]} sw={on ? 3.4 : 1.6}>{h}</Node></g>; })}
        {Array.from({ length: n }, (_, g) => <Cells key={g} x={at(g) - w / 2} y={y + 77} w={w} rows={[[`K${sub(g)}`], [`V${sub(g)}`]]} c={g === group(n) ? ink.text : heads[g]} text={heads[g]} sw={g === group(n) ? 3 : 1.6} />)}
      </g>; })}
    </Canvas>
    <FlowControls><FlowSlider name="Reader to follow" value={reader} min={0} max={7} step={1} onChange={setReader} /></FlowControls>
    <FlowReadout>Reader <strong>{reader}</strong> uses stored head <strong>{reader}</strong> in MHA, stored head <strong>{group(2)}</strong> in GQA and stored head <strong>0</strong> in MQA. It keeps its own question in all three.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 3 */

const starting = groupedDefaults(), startingRead = groupedRead(starting);

export function QueryLab() {
  const [reader, setReader] = useState(0), [query, setQuery] = useState(starting.query);
  const row = groupedRead({ ...starting, query })[reader], g = row.group;
  return <FlowLab id="gqa-query" label="Change one reader's question">
    <ReadDrawing label={`Reader ${reader} matches the three keys of stored head ${g} and mixes its three values`} query={query[reader]} keys={starting.keys[g]} values={starting.values[g]} row={row} colour={heads[g]} />
    <FlowControls>
      <FlowChoice label="Reader" options={[0, 1, 2, 3].map(h => [h, String(h)])} value={reader} onChange={setReader} />
      {['x', 'y'].map((name, axis) => <FlowSlider key={name} name={`Query ${name}`} value={query[reader][axis]} min={-4} max={4} step={0.01} format={value => num(value, 2)} onChange={value => setQuery(all => replace(all, reader, setXY(all[reader], axis, value)))} />)}
    </FlowControls>
    <FlowReadout>Reader {reader} uses stored head {g}. Its output is <strong>{vec(row.output)}</strong>. The other three readers keep their own questions and outputs.</FlowReadout>
  </FlowLab>;
}

export function KeyLab() {
  const [record, setRecord] = useState(0), [keys, setKeys] = useState(starting.keys[0]);
  const rows = groupedRead({ ...starting, keys: [keys, starting.keys[1]] }).slice(0, 2);
  return <FlowLab id="gqa-key" label="Change one shared key and compare its two readers">
    <Canvas label="The three shared keys stand in the middle; reader 0's weights extend to one side and reader 1's to the other" height={112}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 38} y={12} c={heads[0]}>reader 0</T><T x={x + 118} y={12} c={heads[0]}>keys</T><T x={x + 198} y={12} c={heads[0]}>reader 1</T>
        {keys.map((key, i) => { const y = 22 + i * 30, a = rows[0].weights[i], b = rows[1].weights[i], a0 = startingRead[0].weights[i], b0 = startingRead[1].weights[i]; return <g key={i}>
          <Cells x={x + 84} y={y} w={34} rows={[key.map(v => num(v, 2))]} c={i === record ? ink.text : heads[0]} sw={i === record ? 2.8 : 1.4} />
          <T x={x} y={y + 12.6} a="start" c={ink.computed}>{a.toFixed(3)}</T><T x={x + 236} y={y + 12.6} a="end" c={ink.computed}>{b.toFixed(3)}</T>
          <R x={x + 80 - 44 * a} y={y + 2} w={44 * a} h={14} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={0.5} /><R x={x + 156} y={y + 2} w={44 * b} h={14} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={0.5} />
          <L plain c={ink.text} sw={2} p={[[x + 80 - 44 * a0, y - 1], [x + 80 - 44 * a0, y + 19]]} /><L plain c={ink.text} sw={2} p={[[x + 156 + 44 * b0, y - 1], [x + 156 + 44 * b0, y + 19]]} />
        </g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Key record" options={[0, 1, 2].map(i => [i, String(i)])} value={record} onChange={setRecord} />
      {['x', 'y'].map((name, axis) => <FlowSlider key={name} name={`Key ${name}`} value={keys[record][axis]} min={-4} max={4} step={0.01} format={value => num(value, 2)} onChange={value => setKeys(all => replace(all, record, setXY(all[record], axis, value)))} />)}
    </FlowControls>
    <FlowReadout>Violet bars are the weights now; white ticks mark where they started. Outputs: reader 0 <strong>{vec(rows[0].output)}</strong>, reader 1 <strong>{vec(rows[1].output)}</strong>.</FlowReadout>
  </FlowLab>;
}

const shapes = ['circle', 'square', 'triangle'];
export function ValueLab() {
  const [record, setRecord] = useState(0), [values, setValues] = useState(starting.values[0]);
  const rows = groupedRead({ ...starting, values: [values, starting.values[1]] }).slice(0, 2);
  return <FlowLab id="gqa-value" label="Change one shared value and watch both outputs move">
    <Canvas label="The three shared values are the corners of a triangle; both readers' outputs lie inside it" height={222}>
      {E => { const S = 190, x0 = (E - S) / 2 + 6, px = v => x0 + (v + 4.4) / 8.8 * S, py = v => 8 + (4.4 - v) / 8.8 * S; return <g>
        {[-4, -2, 0, 2, 4].map(v => <g key={v}><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(v), py(-4.4)], [px(v), py(4.4)]]} /><L plain c={v ? '#2b2824' : ink.axis} sw={1} p={[[px(-4.4), py(v)], [px(4.4), py(v)]]} />
          <T x={px(v)} y={212} c={ink.muted}>{num(v)}</T><T x={x0 - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        <L plain close c={heads[0]} fill={heads[0]} o={0.14} p={values.map(([a, b]) => [px(a), py(b)])} />
        {values.map(([a, b], i) => <Mark key={i} x={px(a)} y={py(b)} shape={shapes[i]} c={heads[0]} size={i === record ? 7 : 5} />)}
        {rows.map((row, h) => <Mark key={h} x={px(row.output[0])} y={py(row.output[1])} shape="diamond" c={h ? ink.text : ink.computed} size={4} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Value record" options={[0, 1, 2].map(i => [i, String(i)])} value={record} onChange={setRecord} />
      {['x', 'y'].map((name, axis) => <FlowSlider key={name} name={`Value ${name}`} value={values[record][axis]} min={-4} max={4} step={0.01} format={value => num(value, 2)} onChange={value => setValues(all => replace(all, record, setXY(all[record], axis, value)))} />)}
    </FlowControls>
    <Key items={[...values.map((value, i) => ({ name: `value ${i}: ${vec(value, 2)}`, shape: shapes[i], c: heads[0] })), { name: `reader 0’s output: ${vec(rows[0].output)}`, shape: 'diamond', c: ink.computed }, { name: `reader 1’s output: ${vec(rows[1].output)}`, shape: 'diamond', c: ink.text }]} />
  </FlowLab>;
}

export function RoutingLab() {
  const [reader, setReader] = useState(1), [mapping, setMapping] = useState(starting.mapping);
  const rows = groupedRead({ ...starting, mapping });
  return <FlowLab id="gqa-routing" label="Connect one reader to the other stored head">
    <Canvas label={`Readers 0 to 3 use stored heads ${mapping.join(', ')}; each reader's output is printed above it`} max={280} height={134}>
      {E => { const x = h => E / 4 * (h + 0.5), m = g => E / 4 * (2 * g + 1); return <g>
        {rows.map((row, h) => { const g = mapping[h], on = h === reader; return <g key={h}>
          <T x={x(h)} y={12} c={ink.computed}>{row.output[0].toFixed(3)}</T><T x={x(h)} y={27} c={ink.computed}>{row.output[1].toFixed(3)}</T>
          <L plain c={heads[g]} sw={on ? 4 : 1.5} p={[[x(h), 55], [m(g) + (h % 2 ? 8 : -8), 108]]} />
          <Node x={x(h)} y={46} r={9.5} c={on ? ink.text : heads[g]} sw={on ? 3.2 : 1.6}>{h}</Node>
        </g>; })}
        {[0, 1].map(g => <Cells key={g} x={m(g) - 26} y={110} w={26} h={20} rows={[[`K${sub(g)}`, `V${sub(g)}`]]} c={heads[g]} sw={2} />)}
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Reader" options={[0, 1, 2, 3].map(h => [h, String(h)])} value={reader} onChange={setReader} />
      <FlowChoice label="Stored head it uses" options={[[0, '0'], [1, '1']]} value={mapping[reader]} onChange={g => setMapping(all => replace(all, reader, g))} />
    </FlowControls>
    <FlowReadout>Reader {reader} now outputs <strong>{vec(rows[reader].output)}</strong>; with the usual wiring it outputs {vec(startingRead[reader].output)}. No key, value or query changed.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4 */

export function CacheGrowthLab() {
  const [stored, setStored] = useState(3);
  const newest = stored - 1, names = ['K₀', 'V₀', 'K₁', 'V₁'];
  return <FlowLab id="gqa-cache" label="Append records to a compact cache">
    <Canvas label={`A cache with room for five positions holds ${stored}; position ${newest} was added last`} height={138}>
      {E => { const x = (E - 234) / 2, w = 33; return <g>
        {names.map((name, r) => { const y = 2 + r * 24 + (r > 1 ? 8 : 0), g = r >> 1; return <g key={name}>
          <T x={x} y={y + 13.6} a="start" c={heads[g]}>{name}</T>
          {[0, 1, 2, 3, 4].map(i => { const on = i < stored, last = i === newest; return <R key={i} x={x + 20 + i * w} y={y} w={w - 3} h={20} c={last ? ink.text : on ? heads[g] : ink.axis} fill={on ? heads[g] : ink.ground} o={on ? (r % 2 ? 0.35 : 0.65) : 1} dash={on ? undefined : '3 3'} sw={last ? 2.8 : 1.4} r={1} />; })}
        </g>; })}
        {[0, 1, 2, 3, 4].map(i => <T key={i} x={x + 20 + i * w + (w - 3) / 2} y={122} c={i === newest ? ink.text : ink.muted}>{i}</T>)}
        {[0, 1].map(g => { const y = 2 + g * 56; return <g key={g}><L plain c={heads[g]} p={[[x + 187, y], [x + 192, y], [x + 192, y + 44], [x + 187, y + 44]]} />
          {[0, 1].map(r => <g key={r}><L plain c={heads[g]} p={[[x + 192, y + 22], [x + 212, y + 11 + 22 * r]]} /><Node x={x + 221} y={y + 11 + 22 * r} c={heads[g]}>{2 * g + r}</Node></g>)}</g>; })}
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Positions stored" value={stored} min={1} max={5} step={1} onChange={setStored} /></FlowControls>
    <FlowReadout>Two stored heads hold <strong>{64 * stored} bytes</strong> of keys and values (8 bytes per number). Copying them to all four readers would take {128 * stored} bytes. The five reserved columns take {64 * 5} bytes whether or not they are full.</FlowReadout>
  </FlowLab>;
}

export function MaskLab() {
  const [first, setFirst] = useState(3), [rule, setRule] = useState('position'), [order, setOrder] = useState('sorted');
  const positions = order === 'sorted' ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0];
  const allowed = [0, 1].map(r => positions.map((id, j) => (rule === 'position' ? id <= first + r : j <= r)));
  const read = r => positions.filter((_, j) => allowed[r][j]).sort((a, b) => a - b).join(', ');
  return <FlowLab id="gqa-mask" label="Which stored keys may two new queries read?">
    <Canvas label={`Queries at positions ${first} and ${first + 1} against five stored keys at positions ${positions.join(', ')}`} max={270} height={86}>
      {E => { const w = Math.min(38, (E - 60) / 5), x = (E - 60 - 5 * w) / 2 + 60; return <g>
        <T x={x - 8} y={14} a="end" c={ink.muted}>key</T>
        {positions.map((id, j) => <T key={id} x={x + (j + 0.5) * w} y={14} c={heads[0]}>{id}</T>)}
        {[0, 1].map(r => <g key={r}><T x={x - 8} y={39 + r * 30} a="end">query {first + r}</T>
          {positions.map((id, j) => <g key={id}><R x={x + j * w + 1.5} y={24 + r * 30} w={w - 3} h={24} c={allowed[r][j] ? ink.computed : ink.axis} fill={allowed[r][j] ? ink.computed : ink.ground} o={allowed[r][j] ? 0.45 : 1} dash={allowed[r][j] ? undefined : '3 3'} />
            {!allowed[r][j] && <Mark shape="cross" c={ink.muted} size={4} x={x + (j + 0.5) * w} y={36 + r * 30} />}</g>)}</g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'may be read', shape: 'square', c: ink.computed }, { name: 'blocked', shape: 'cross', c: ink.muted }]} />
    <FlowControls>
      <FlowSlider name="First new query is at position" value={first} min={0} max={3} step={1} onChange={setFirst} />
      <FlowChoice label="Rule" options={[['position', 'Compare positions'], ['triangle', 'Upper-left triangle']]} value={rule} onChange={setRule} />
      <FlowChoice label="Stored order" options={[['sorted', '0 to 4'], ['reversed', '4 to 0']]} value={order} onChange={setOrder} />
    </FlowControls>
    <FlowReadout>Query {first} reads positions <strong>{read(0)}</strong>; query {first + 1} reads positions <strong>{read(1)}</strong>.</FlowReadout>
  </FlowLab>;
}

const bytes = value => (value >= 2 ** 30 ? `${num(value / 2 ** 30, 2)} GiB` : `${num(value / 2 ** 20, 1)} MiB`);
export function PayloadLab() {
  const [positions, setPositions] = useState(32768), [stored, setStored] = useState(8), [requests, setRequests] = useState(1), [size, setSize] = useState(2);
  const total = n => requests * 80 * positions * n * 256 * size;
  return <FlowLab id="gqa-payload" label="What makes the cache large?">
    <Canvas label={`A rectangle ${positions} positions wide and ${stored} stored heads tall, inside the outline that 64 stored heads would need`} max={320} height={180}>
      {E => { const w = (E - 4) * positions / 65536, full = 130; return <g>
        <T x={1} y={12} a="start">height: stored heads, width: positions</T>
        <R x={2} y={22} w={w} h={full} c={ink.muted} dash="4 3" r={0} />
        <R x={2} y={22 + full - full * stored / 64} w={w} h={full * stored / 64} c={ink.computed} fill={ink.computed} o={0.65} r={0} sw={1} />
        <T x={1} y={170} a="start" c={ink.muted}>dashed: one head for each of 64 readers</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Stored K/V heads" options={[1, 2, 4, 8, 16, 32, 64].map(n => [n, String(n)])} value={stored} onChange={setStored} />
      <FlowSlider name="Stored positions" value={positions} min={4096} max={65536} step={4096} format={value => value.toLocaleString('en-US')} onChange={setPositions} />
      <FlowSlider name="Requests at once" value={requests} min={1} max={8} step={1} onChange={setRequests} />
      <FlowChoice label="Bytes per number" options={[1, 2, 4].map(n => [n, String(n)])} value={size} onChange={setSize} />
    </FlowControls>
    <FlowReadout>The keys and values take <strong>{bytes(total(stored))}</strong>. With 64 stored heads they would take {bytes(total(64))}.</FlowReadout>
  </FlowLab>;
}

export function ProjectionSizeLab() {
  const [width, setWidth] = useState(512), [stored, setStored] = useState(2), [dk, setDk] = useState(64), [dv, setDv] = useState(64);
  const maps = [['Q map', 8 * dk, width], ['K map', stored * dk, width], ['V map', stored * dv, width], ['O map', width, 8 * dv]];
  const weights = width * (8 + stored) * (dk + dv);
  return <FlowLab id="gqa-weights" label="Which widths change the learned maps?">
    <Canvas label="The query, key, value and output maps drawn as rectangles, outputs tall and inputs wide" max={300} height={88}>
      {E => { const step = E / 4, unit = (step - 8) / 512; return maps.map(([name, tall, wide], i) => <g key={name}>
        <T x={i * step + 2} y={12} a="start" c={ink.param}>{name}</T>
        <R x={i * step + 2} y={20} w={unit * wide} h={unit * tall} c={ink.param} fill={ink.param} o={0.4} r={0} />
      </g>); }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Stored K/V heads" options={[1, 2, 4, 8].map(n => [n, String(n)])} value={stored} onChange={setStored} />
      <FlowSlider name="Model width D" value={width} min={128} max={512} step={64} onChange={setWidth} />
      <FlowSlider name="Numbers per query or key" value={dk} min={16} max={64} step={16} onChange={setDk} />
      <FlowSlider name="Numbers per value" value={dv} min={16} max={64} step={16} onChange={setDv} />
    </FlowControls>
    <FlowReadout>The four maps hold <strong>{weights.toLocaleString('en-US')} weights</strong>. This layer stores {(stored * (dk + dv)).toLocaleString('en-US')} numbers per position.</FlowReadout>
  </FlowLab>;
}

export function StepTimeLab() {
  const [share, setShare] = useState(0.6), [factor, setFactor] = useState(8);
  const after = 1 - share + share / factor;
  return <FlowLab id="gqa-step-time" label="How much faster can one step become?">
    <Canvas label={`Step time before is 1; after it is ${num(after)}`} max={360} height={88}>
      {E => [['before', 1, share], ['after', after, share / factor]].map(([name, total, moved], i) => { const y = i * 44, w = E - 2; return <g key={name}>
        <T x={0} y={y + 12} a="start">{name}</T><T x={E} y={y + 12} a="end" c={ink.text}>{num(total)}</T>
        <R x={1} y={y + 19} w={w * (1 - share)} h={18} c={ink.muted} fill={ink.muted} o={0.4} r={0} sw={1} />
        <R x={1 + w * (1 - share)} y={y + 19} w={w * moved} h={18} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={1} />
      </g>; })}
    </Canvas>
    <Key items={[{ name: 'all other work', shape: 'square', c: ink.muted }, { name: 'moving keys and values', shape: 'square', c: ink.computed }]} />
    <FlowControls>
      <FlowSlider name="Share spent moving K/V" value={share} min={0} max={0.9} step={0.1} format={value => num(value, 1)} onChange={setShare} />
      <FlowSlider name="That part becomes faster by" value={factor} min={1} max={16} step={1} format={value => `${value}×`} onChange={setFactor} />
    </FlowControls>
    <FlowReadout>The whole step becomes <strong>{num(1 / after, 2)} times</strong> as fast, if these two assumptions hold.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6 */

export function MeanMemoryLab() {
  const [query, setQuery] = useState([1, 2]), [difference, setDifference] = useState(1);
  const keys = [[2, 0], [2 - 2 * difference, 2 * difference]], values = [[1, 3], [1 + 4 * difference, 3 - 4 * difference]];
  const result = conversionRead(query, keys, values);
  const blocks = [['head 0', keys[0], values[0], heads[0]], ['head 1', keys[1], values[1], heads[1]], ['mean', result[0].averagedKeys, result[0].averagedValues, ink.computed]];
  return <FlowLab id="gqa-mean-memory" label="Does a shared average memory give the old answers?">
    <Canvas label="Two memories and their mean; below, each reader's output with its own memory and with the mean memory" height={236}>
      {E => { const x = (E - 236) / 2, px = v => x + 14 + (v + 1) / 6 * 208; return <g>
        {blocks.map(([name, k, v, c], b) => <g key={name}><T x={x + 32 + b * 86} y={12} c={c}>{name}</T>
          <T x={x + 16 + b * 86} y={27} c={ink.muted}>K</T><T x={x + 48 + b * 86} y={27} c={ink.muted}>V</T>
          <Cells x={x + b * 86} y={33} w={32} rows={k.map((value, i) => [num(value, 2), num(v[i], 2)])} c={c} sw={b === 2 ? 2.4 : 1.4} /></g>)}
        {result.map((row, h) => { const y = 114 + h * 62; const own = `own: ${num(row.original, 2)}`, mean = `mean: ${num(row.converted, 2)}`;
          const clamp = (value, text) => Math.max(x + text.length * 3.1 + 1, Math.min(x + 235 - text.length * 3.1, px(value))); return <g key={h}>
          <T x={clamp(row.original, own)} y={y - 11} c={heads[h]}>{own}</T>
          <L plain c={ink.axis} p={[[px(-1), y], [px(5), y]]} />{[-1, 1, 3, 5].map(v => <L key={v} plain c={ink.axis} p={[[px(v), y - 3], [px(v), y + 3]]} />)}
          <Mark x={px(row.original)} y={y} c={heads[h]} size={5} /><Mark x={px(row.converted)} y={y} shape="diamond" hollow c={ink.computed} size={5} />
          <T x={clamp(row.converted, mean)} y={y + 19} c={ink.computed}>{mean}</T></g>; })}
        {[-1, 1, 3, 5].map(v => <T key={v} x={px(v)} y={218} c={ink.muted}>{num(v)}</T>)}<T x={x + 118} y={233} c={ink.muted}>output</T>
      </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Difference between the two memories" value={difference} min={0} max={1} step={0.25} onChange={setDifference} />
      {[0, 1].map(h => <FlowSlider key={h} name={`Reader ${h}’s query`} value={query[h]} min={-2} max={4} step={0.25} onChange={value => setQuery(all => replace(all, h, value))} />)}
    </FlowControls>
    <FlowReadout>{difference === 0 ? 'The two memories are identical, so their mean is the same memory and neither reader changes.' : <>Using the mean memory moves reader 0 by <strong>{num(result[0].outputDelta, 2)}</strong> and reader 1 by <strong>{num(result[1].outputDelta, 2)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}

export function SharedKeyLab() {
  const [shared, setShared] = useState(1);
  const d = [Math.abs(shared - 2), Math.abs(shared)];
  return <FlowLab id="gqa-shared-key" label="Where is the total squared distance smallest?">
    <Canvas label={`A shared key of ${num(shared)} is ${num(d[0])} from head 0's key and ${num(d[1])} from head 1's key; the squares show the squared distances`} height={180}>
      {E => { const x = (E - 236) / 2, px = v => x + 38 + (v + 0.5) / 3 * 160, unit = 38; return <g>
        <T x={px(0)} y={12} c={heads[1]}>head 1</T><T x={px(2)} y={12} c={heads[0]}>head 0</T>
        <L plain c={ink.axis} p={[[px(-0.5), 26], [px(2.5), 26]]} />
        <Mark x={px(0)} y={26} c={heads[1]} /><Mark x={px(2)} y={26} c={heads[0]} /><Mark x={px(shared)} y={26} shape="diamond" hollow c={ink.computed} />
        <T x={px(shared)} y={47} c={ink.computed}>shared</T>
        <T x={x + 58} y={72} c={heads[1]}>{num(d[1], 2)}² = {num(d[1] ** 2, 3)}</T><T x={x + 178} y={72} c={heads[0]}>{num(d[0], 2)}² = {num(d[0] ** 2, 3)}</T>
        <R x={x + 58 - unit * d[1] / 2} y={82} w={unit * d[1]} h={unit * d[1]} c={heads[1]} fill={heads[1]} o={0.35} r={0} /><R x={x + 178 - unit * d[0] / 2} y={82} w={unit * d[0]} h={unit * d[0]} c={heads[0]} fill={heads[0]} o={0.35} r={0} />
      </g>; }}
    </Canvas>
    <FlowControls><FlowSlider name="Shared key" value={shared} min={-0.5} max={2.5} step={0.1} format={value => num(value, 1)} onChange={setShared} /></FlowControls>
    <FlowReadout>The two squares add up to <strong>{num(d[0] ** 2 + d[1] ** 2, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7 */

export function GradientLab() {
  const [weights, setWeights] = useState([0.3, 0.6]), [upstream, setUpstream] = useState([2, -3]);
  const parts = weights.map((w, i) => w * upstream[i]);
  return <FlowLab id="gqa-gradient" label="One shared value receives a signal from each reader">
    <Canvas label={`Reader 0 sends ${num(parts[0])} and reader 1 sends ${num(parts[1])} back to one shared value`} height={162}>
      {E => { const x = (E - 236) / 2; return <g>
        <T x={x + 118} y={12} c={heads[0]}>shared value</T>
        <Cells x={x + 70} y={18} w={96} h={22} rows={[[`receives ${num(parts[0] + parts[1], 2)}`]]} c={heads[0]} text={ink.backward} sw={2.4} />
        {[0, 1].map(h => { const bx = x + h * 124; return <g key={h}>
          <L c={ink.backward} dash="5 3" p={[[bx + 56, 88], [x + 96 + h * 44, 43]]} />
          <R x={bx} y={90} w={112} h={70} r={5} c={ink.neutral} fill={ink.fill} />
          <T x={bx + 56} y={106} b c={ink.text}>reader {h}</T><T x={bx + 56} y={122} c={ink.computed}>weight {num(weights[h], 2)}</T>
          <T x={bx + 56} y={138} c={ink.backward}>× signal {num(upstream[h], 2)}</T><T x={bx + 56} y={154} c={ink.backward} b>= {num(parts[h], 2)}</T></g>; })}
      </g>; }}
    </Canvas>
    <FlowControls>
      {[0, 1].map(h => <FlowSlider key={`w${h}`} name={`Reader ${h}’s weight on this value`} value={weights[h]} min={0} max={1} step={0.1} format={value => num(value, 1)} onChange={value => setWeights(all => replace(all, h, value))} />)}
      {[0, 1].map(h => <FlowSlider key={`u${h}`} name={`Signal at reader ${h}’s output`} value={upstream[h]} min={-5} max={5} step={0.5} onChange={value => setUpstream(all => replace(all, h, value))} />)}
    </FlowControls>
  </FlowLab>;
}

export function FoldingLab() {
  const [k, setK] = useState([0.25, 0.75]);
  return <FlowLab id="gqa-folding" label="Fold two weighted maps into one">
    <FoldingDrawing a={k[0]} b={k[1]} />
    <FlowControls>{k.map((value, i) => <FlowSlider key={i} name={`Coefficient of map ${i}`} value={value} min={-2} max={2} step={0.25} onChange={next => setK(all => replace(all, i, next))} />)}</FlowControls>
    <FlowReadout>Both routes give <strong>{vec([3 * k[0] - 2 * k[1], -2 * k[0]], 2)}</strong>.</FlowReadout>
  </FlowLab>;
}
