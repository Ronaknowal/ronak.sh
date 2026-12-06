import { Canvas, Cells, Figure, Key, L, Mark, Node, R, T, C, heads, ink, models, modelName, num, sub } from './GqShared.jsx';
import { groupedDefaults, groupedRead } from '../../../data/grouped-query-models.js';
import studyHistory from '../../../data/grouped-query-study.js';

/** Section 1: the same two input rows through three maps. */
export function ProjectionFigure() {
  const lanes = [
    ['query map', [[1, 0], [0, 1]], [[0, 1]], 'query', [[0, 1]], ['1']],
    ['key map', [[1, 0], [0, 1]], [[1, 0], [0, 1]], 'keys', [[1, 0], [0, 1]], ['0', '1']],
    ['value map', [[1, 1], [1, '−1']], [[1, 1], [1, '−1']], 'values', [[1, 0], [0, 1]], ['0', '1']],
  ];
  return <Figure id="projection"><Canvas label="Two input rows pass through a query map, a key map and a value map; only the newest row needs a query" height={212}>
    {E => <g>{lanes.map(([mapName, map, out, outName, input, rows], i) => {
      const x0 = (E - 232) / 2, y = 18 + i * 70, dy = input.length === 1 ? 9 : 0;
      return <g key={mapName}>
        <T x={x0 + 38} y={y - 5 + dy} c={ink.input}>{i ? 'inputs' : 'newest'}</T>
        <T x={x0 + 118} y={y - 5} c={ink.param}>{mapName}</T>
        <T x={x0 + 206} y={y - 5 + dy} c={ink.computed}>{outName}</T>
        {rows.map((row, r) => <T key={row} x={x0 + 5} y={y + dy + 12.6 + r * 18} c={ink.muted}>{row}</T>)}
        <Cells x={x0 + 14} y={y + dy} rows={input} c={ink.input} />
        <L p={[[x0 + 64, y + 18], [x0 + 92, y + 18]]} />
        <Cells x={x0 + 94} y={y} rows={map} c={ink.param} />
        <L p={[[x0 + 144, y + 18], [x0 + 180, y + 18]]} />
        <Cells x={x0 + 182} y={y + dy} rows={out} c={ink.computed} />
      </g>;
    })}</g>}
  </Canvas></Figure>;
}

/** One complete attention read: match every key, then mix every value. */
export function ReadDrawing({ label, query, keys, values, row, colour = ink.computed, name = 'query' }) {
  const n = keys.length, tier = 34 + n * 22;
  return <Canvas label={label} max={500} height={E => (E >= 484 ? tier + 37 : 2 * tier + 49)}>
    {E => {
      const wide = E >= 484, x2 = wide ? E - 232 : (E - 236) / 2, x1 = wide ? 0 : x2, y2 = wide ? 26 : tier + 38;
      return <g>
        <T x={x1} y={14} a="start" c={colour}>{name}</T>
        <Cells x={x1 + 60} y={1} w={38} rows={[query.map(v => num(v, 2))]} c={colour} />
        <T x={x1 + 36} y={40} c={colour}>key</T><T x={x1 + 82} y={40}>score</T><T x={x1 + 170} y={40} c={ink.computed}>weight</T>
        {keys.map((key, i) => { const y = 46 + i * 22; return <g key={i}>
          <T x={x1 + 5} y={y + 12.6} c={ink.muted}>{i}</T>
          <Cells x={x1 + 14} y={y} w={22} rows={[key.map(v => num(v, 2))]} c={colour} />
          <T x={x1 + 98} y={y + 12.6} a="end" c={ink.text}>{num(row.scores[i], 2)}</T>
          <R x={x1 + 106} y={y + 3} w={Math.max(0.6, 90 * row.weights[i])} h={12} c={ink.computed} fill={ink.computed} r={1} sw={0.5} />
          <T x={x1 + 235} y={y + 12.6} a="end" c={ink.computed}>{row.weights[i].toFixed(3)}</T>
        </g>; })}
        <T x={x2 + 36} y={y2 + 14} c={colour}>value</T><T x={x2 + 90} y={y2 + 14} c={ink.computed}>× weight</T><T x={x2 + 172} y={y2 + 14} c={ink.computed}>written</T>
        {values.map((value, i) => { const y = y2 + 20 + i * 22; return <g key={i}>
          <T x={x2 + 5} y={y + 12.6} c={ink.muted}>{i}</T>
          <Cells x={x2 + 14} y={y} w={22} rows={[value.map(v => num(v, 2))]} c={colour} />
          <T x={x2 + 90} y={y + 12.6} c={ink.computed}>× {row.weights[i].toFixed(3)}</T>
          <Cells x={x2 + 126} y={y} w={46} rows={[row.contributions[i].map(v => num(v, 3))]} c={ink.axis} />
        </g>; })}
        <T x={x2 + 116} y={y2 + 20 + n * 22 + 16} a="end" c={ink.text} b>sum</T>
        <Cells x={x2 + 126} y={y2 + 22 + n * 22} w={46} h={20} rows={[row.output.map(v => num(v, 3))]} c={ink.computed} sw={2.6} />
      </g>;
    }}
  </Canvas>;
}

export function OpeningReadFigure() {
  const s = 1 / Math.sqrt(2), p = Math.exp(s) / (1 + Math.exp(s)), weights = [1 - p, p], values = [[1, 1], [1, -1]];
  const contributions = values.map((row, i) => row.map(v => v * weights[i]));
  return <Figure id="one-read"><ReadDrawing label="The newest query scores both stored keys, the scores become weights, and the weighted values add up to the output" query={[0, 1]} keys={[[1, 0], [0, 1]]} values={values}
    row={{ scores: [0, s], weights, contributions, output: [1, weights[0] - weights[1]] }} /></Figure>;
}

/** Section 1: what stays in memory between steps. */
export function CacheContentsFigure() {
  const columns = [[26, '0'], [52, '1'], [78, '2'], [130, '30'], [156, '31'], [194, '32']];
  return <Figure id="kv-cache"><Canvas label="Keys and values of positions 0 to 31 stay stored; old queries do not; the query of position 32 reads every key" height={118}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 108} y={27} c={ink.muted}>not kept</T>
      {columns.map(([dx, name]) => { const now = name === '32'; return <g key={name}>
        {now && <Cells x={x + dx} y={14} rows={[['q']]} c={ink.text} sw={2.4} />}
        <Cells x={x + dx} y={38} rows={[['v'], ['k']]} c={now ? ink.text : ink.computed} sw={now ? 2.4 : 1.4} />
        <L p={[[x + dx + 12, 90], [x + dx + 12, 76]]} c={ink.computed} />
        <T x={x + dx + 12} y={110} c={now ? ink.text : ink.muted}>{name}</T>
      </g>; })}
      <T x={x + 16} y={50} a="end" c={ink.computed}>V</T><T x={x + 16} y={68} a="end" c={ink.computed}>K</T><T x={x + 16} y={27} a="end" c={ink.muted}>Q</T>
      {[113, 117, 121].map(dx => <C key={dx} x={x + dx + 0} y={56} r={0.9} fill={ink.muted} c={ink.muted} />)}
      <L plain c={ink.computed} p={[[x + 220, 23], [x + 232, 23], [x + 232, 90], [x + 38, 90]]} />
    </g>; }}
  </Canvas></Figure>;
}

/** Section 1: a known prefix is one pass; a generated future is one pass per item. */
export function PrefillDecodeFigure() {
  return <Figure id="prefill-decode"><Canvas label="Prefill reads four known inputs in one masked pass; decode needs one pass for each new item because every output becomes the next input" max={500} height={E => (E >= 440 ? 124 : 258)}>
    {E => { const wide = E >= 440, x = wide ? 0 : (E - 210) / 2, x2 = wide ? E - 210 : x, y2 = wide ? 0 : 134; return <g>
      <T x={x} y={12} a="start" b c={ink.text}>Prefill: one pass</T>
      {[0, 1, 2, 3].map(r => <g key={r}><T x={x + 56} y={35 + r * 24} a="end" c={ink.muted}>query {r}</T>
        {[0, 1, 2, 3].map(j => <R key={j} x={x + 64 + j * 24} y={22 + r * 24} w={22} h={18} c={j <= r ? ink.input : ink.axis} fill={j <= r ? ink.input : ink.ground} o={j <= r ? 0.55 : 1} dash={j <= r ? undefined : '3 3'} />)}</g>)}
      <T x={x2} y={y2 + 12} a="start" b c={ink.text}>Decode: one pass each</T>
      {[0, 1, 2, 3].map(r => <g key={r}><T x={x2 + 56} y={y2 + 35 + r * 24} a="end" c={ink.muted}>pass {r + 1}</T>
        {Array.from({ length: 2 + r }, (_, j) => <R key={j} x={x2 + 64 + j * 24} y={y2 + 22 + r * 24} w={22} h={18} c={j < 2 ? ink.input : ink.computed} fill={j < 2 ? ink.input : ink.computed} o={0.55} />)}
        <C x={x2 + 75 + (2 + r) * 24} y={y2 + 31 + r * 24} r={7} c={ink.computed} />
        {r < 3 && <L c={ink.computed} p={[[x2 + 75 + (2 + r) * 24, y2 + 38 + r * 24], [x2 + 75 + (2 + r) * 24, y2 + 46 + r * 24]]} />}</g>)}
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'known input', shape: 'square', c: ink.input }, { name: 'output of this pass', shape: 'circle', c: ink.computed, hollow: true }, { name: 'earlier output used as an input', shape: 'square', c: ink.computed }]} /></Figure>;
}

const root2 = v => (v === 0 ? '0' : v > 0 ? '√2' : '−√2');
/** Section 3: four queries and two stored groups of three records. */
export function MemoryFigure() {
  const { query, keys, values } = groupedDefaults();
  return <Figure id="four-readers"><Canvas label="Readers 0 and 1 use stored head 0; readers 2 and 3 use stored head 1; each stored head keeps three key and value records" height={152}>
    {E => { const x = (E - 236) / 2; return <g>
      {query.map((q, h) => { const g = h >> 1, cx = x + 29 + h * 59; return <g key={h}>
        <T x={cx} y={12} c={heads[g]}>reader {h}</T><Cells x={cx - 26} y={18} w={26} rows={[q.map(root2)]} c={heads[g]} />
        <L p={[[cx, 38], [cx, 52]]} c={heads[g]} /></g>; })}
      {[0, 1].map(g => { const bx = x + g * 122; return <g key={g}>
        <R x={bx} y={54} w={114} h={94} c={heads[g]} r={4} />
        <T x={bx + 36} y={70} c={heads[g]}>K{sub(g)}</T><T x={bx + 86} y={70} c={heads[g]}>V{sub(g)}</T>
        {[0, 1, 2].map(i => <T key={i} x={bx + 8} y={90 + i * 22} c={ink.muted}>{i}</T>)}
        {[0, 1, 2].map(i => <g key={i}><Cells x={bx + 16} y={77 + i * 22} w={21} rows={[keys[g][i].map(v => num(v))]} c={heads[g]} />
          <Cells x={bx + 66} y={77 + i * 22} w={21} rows={[values[g][i].map(v => num(v))]} c={heads[g]} /></g>)}
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 3: concatenate the four reads, then one learned map. */
export function OutputMapFigure() {
  const outputs = groupedRead(groupedDefaults()).map(row => row.output), row = outputs.flat();
  const map = [[1, 0, 0, 0, 0.5, 0, 0, 0], [0, 0, 0, 1, 0, 0, 0, 0.5]], update = map.map(m => m.reduce((s, v, i) => s + v * row[i], 0));
  return <Figure id="output-map"><Canvas label="Four two-number reads sit side by side and one map turns the eight numbers into a two-number update" max={290} height={172}>
    {E => { const w = Math.min(34, E / 8), x = (E - 8 * w) / 2; return <g>
      {outputs.map((out, h) => <g key={h}><T x={x + w * (2 * h + 1)} y={12} c={heads[h >> 1]}>reader {h}</T>
        <Cells x={x + w * 2 * h} y={18} w={w} rows={[out.map(v => fixed2(v))]} c={heads[h >> 1]} /></g>)}
      <L p={[[E / 2, 38], [E / 2, 64]]} /><T x={E / 2 + 12} y={54} a="start" c={ink.param}>output map</T>
      <Cells x={x} y={66} w={w} rows={map.map(r => r.map(v => num(v)))} c={ink.param} />
      <L p={[[E / 2, 104], [E / 2, 130]]} /><T x={E / 2 + 12} y={121} a="start" c={ink.computed}>update</T>
      <Cells x={E / 2 - 48} y={132} w={48} rows={[update.map(v => num(v, 3))]} c={ink.computed} sw={2.4} />
    </g>; }}
  </Canvas></Figure>;
}
const fixed2 = v => v.toFixed(2);

/** Section 3: reshape the reader axis; the stored blocks broadcast. */
export function GroupedLayoutFigure() {
  return <Figure id="reshape"><Canvas label="Four readers become a grid of two groups by two readers; each stored block is used by both readers of its row without being copied" height={176}>
    {E => { const x = (E - 230) / 2; return <g>
      {[0, 1, 2, 3].map(h => <Node key={h} x={E / 2 - 39 + h * 26} y={12} c={heads[h >> 1]}>{h}</Node>)}
      <L p={[[E / 2, 25], [E / 2, 46]]} /><T x={E / 2 + 12} y={39} a="start">reshape</T>
      <T x={x + 34} y={60} c={ink.muted}>stored</T><T x={x + 122} y={60} c={ink.muted}>reader 0</T><T x={x + 196} y={60} c={ink.muted}>reader 1</T>
      {[0, 1].map(g => { const y = 70 + g * 54; return <g key={g}>
        <Cells x={x + 4} y={y} w={30} h={24} rows={[[`K${sub(g)}`, `V${sub(g)}`]]} c={heads[g]} sw={2} />
        <Node x={x + 122} y={y + 12} c={heads[g]}>{2 * g}</Node><Node x={x + 196} y={y + 12} c={heads[g]}>{2 * g + 1}</Node>
        <L p={[[x + 66, y + 12], [x + 111, y + 12]]} c={heads[g]} />
        <L p={[[x + 34, y + 26], [x + 34, y + 38], [x + 196, y + 38], [x + 196, y + 23]]} c={heads[g]} />
      </g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 4: three cache sizes drawn to the same scale. */
export function CacheSizesFigure() {
  const rows = [['64 heads (MHA)', 80, '80 GiB'], ['8 heads (GQA)', 10, '10 GiB'], ['1 head (MQA)', 1.25, '1.25 GiB']];
  return <Figure id="cache-sizes"><Canvas label="Key and value payload for 64, 8 and 1 stored heads: 80, 10 and 1.25 GiB" max={420} height={124}>
    {E => rows.map(([name, size, text], i) => <g key={name}>
      <T x={0} y={14 + i * 42} a="start">{name}</T><T x={E} y={14 + i * 42} a="end" c={ink.text} b>{text}</T>
      <R x={1} y={20 + i * 42} w={(E - 2) * size / 80} h={13} c={ink.computed} fill={ink.computed} o={0.7} r={0} sw={1} />
    </g>)}
  </Canvas></Figure>;
}

/** Section 6: validation error of the three branches. */
export function HistoryFigure() {
  const ticks = [0.001, 0.01, 0.1];
  return <Figure id="continuation"><Canvas label="Validation error over 45 extra updates: the MHA branch starts low, jumps early and settles back; the converted GQA and MQA branches start high and recover" max={460} height={232}>
    {E => { const x = u => 42 + u / 45 * (E - 78), y = v => 192 - (Math.log10(v) + 3.2) / 2.2 * 166; return <g>
      <T x={0} y={11} a="start">validation MSE (log scale)</T>
      {ticks.map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[42, y(v)], [E - 36, y(v)]]} /><T x={36} y={y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      {[0, 15, 30, 45].map(u => <T key={u} x={x(u)} y={208} c={ink.muted}>{u}</T>)}
      <T x={(E + 6) / 2} y={225}>extra updates</T>
      {[4, 2, 1].map(h => { const { history, selected } = studyHistory[h], best = history.find(([u]) => u === selected); return <g key={h}>
        <L plain sw={2.2} c={models[h]} p={history.map(([u, v]) => [x(u), y(v)])} /><Mark x={x(best[0])} y={y(best[1])} c={models[h]} size={4} hollow />
        <T x={E - 30} y={y(history.at(-1)[1]) + (h === 4 ? 9 : h === 2 ? -1 : 0)} a="start" c={models[h]}>{modelName[h]}</T></g>; })}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 7: the three published (time, score) pairs. */
export function PublishedFigure() {
  const points = [['MHA', 1.51, 47.2, models[4], -9], ['GQA-8', 0.28, 47.1, models[2], -9], ['MQA', 0.24, 46.6, models[1], -9]];
  return <Figure id="published"><Canvas label="Table 1 of the GQA paper: MHA 1.51 seconds and score 47.2, GQA with eight groups 0.28 seconds and 47.1, MQA 0.24 seconds and 46.6" max={420} height={196}>
    {E => { const x = t => 34 + t / 1.75 * (E - 50), y = v => 158 - (v - 46.4) * 135; return <g>
      <T x={0} y={11} a="start">average development-task score</T>
      {[46.5, 47].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[34, y(v)], [E - 16, y(v)]]} /><T x={28} y={y(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      {[0, 0.5, 1, 1.5].map(t => <T key={t} x={x(t)} y={174} c={ink.muted}>{t}</T>)}
      <T x={(E + 18) / 2} y={190}>seconds per sample per chip</T>
      {points.map(([name, t, v, c]) => <g key={name}><Mark x={x(t)} y={y(v)} c={c} /><T x={x(t) + (name === 'MHA' ? -9 : 9)} y={y(v) + 3.6} a={name === 'MHA' ? 'end' : 'start'} c={c}>{name}</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

/** Section 7: one stored head can need several physical copies. */
export function DevicesFigure() {
  return <Figure id="devices"><Canvas label="Thirty-two readers split over eight devices: stored head 0 is copied to devices 0 to 3 and stored head 1 to devices 4 to 7" max={280} height={210}>
    {E => { const w = E / 4; return [0, 1].map(g => { const y = g * 108; return <g key={g}>
      <Cells x={E / 2 - 28} y={y + 2} w={28} rows={[[`K${sub(g)}`, `V${sub(g)}`]]} c={heads[g]} sw={2.2} />
      <T x={E / 2 + 36} y={y + 14.6} a="start" c={heads[g]}>stored head {g}</T>
      <L plain c={heads[g]} p={[[E / 2, y + 20], [E / 2, y + 30]]} /><L plain c={heads[g]} p={[[w / 2, y + 30], [E - w / 2, y + 30]]} />
      {[0, 1, 2, 3].map(i => { const d = 4 * g + i, cx = w * (i + 0.5); return <g key={d}>
        <L c={heads[g]} p={[[cx, y + 30], [cx, y + 42]]} />
        <R x={cx - w / 2 + 2} y={y + 43} w={w - 4} h={54} c={ink.line} r={3} />
        <T x={cx} y={y + 57} c={ink.muted}>device {d}</T><T x={cx} y={y + 73} c={heads[g]}>K{sub(g)} V{sub(g)}</T><T x={cx} y={y + 90}>{4 * d}–{4 * d + 3}</T>
      </g>; })}
    </g>; }); }}
  </Canvas></Figure>;
}

/** Section 7: which memory is fixed and which grows. */
export function OwnershipFigure() {
  return <Figure id="two-memories"><Canvas label="Over three decode steps the encoder memory keeps the same three records while the decoder's own memory grows by one" height={146}>
    {E => { const x = (E - 234) / 2; return <g>
      <T x={x + 82} y={12} c={ink.input}>source K, V</T><T x={x + 188} y={12} c={ink.computed}>own K, V</T>
      {[0, 1, 2].map(s => { const y = 24 + s * 42; return <g key={s}>
        <T x={x} y={y + 14} a="start" c={ink.muted}>step {s + 1}</T>
        {[0, 1, 2].map(j => <R key={j} x={x + 46 + j * 24} y={y} w={22} h={20} c={ink.input} fill={ink.input} o={0.5} />)}
        <L p={[[x + 122, y + 10], [x + 134, y + 10]]} plain c={ink.line} /><C x={x + 140} y={y + 10} r={5} c={ink.text} />
        {Array.from({ length: s + 1 }, (_, j) => <R key={j} x={x + 162 + j * 24} y={y} w={22} h={20} c={j === s ? ink.text : ink.computed} fill={ink.computed} o={0.5} sw={j === s ? 2.4 : 1.4} />)}
        <L p={[[x + 146, y + 10], [x + 158, y + 10]]} plain c={ink.line} />
      </g>; })}
    </g>; }}
  </Canvas>
  <Key items={[{ name: 'source record, projected once', shape: 'square', c: ink.input }, { name: 'record of a generated item', shape: 'square', c: ink.computed }, { name: 'this step’s query, reading both', shape: 'circle', c: ink.text, hollow: true }]} /></Figure>;
}

/** Two projection maps, mixed after projecting (top) or folded into one map first (bottom). */
export function FoldingDrawing({ a, b }) {
  const W = [[a, b], [-b, 2 * a]], bias = [a - b, 2 * b], out = [3 * a - 2 * b, -2 * a];
  const maps = [['map 0', [['1', '0'], ['0', '2']], [['1'], ['0']], [['3'], ['−2']], a], ['map 1', [['0', '1'], ['−1', '0']], [['−1'], ['2']], [['−2'], ['0']], b]];
  return <Canvas label={`Two maps with coefficients ${num(a)} and ${num(b)}: projecting then mixing gives the same row as projecting once with the mixed map`} height={206}>
    {E => { const x = (E - 236) / 2; return <g>
      <T x={x + 20} y={12} c={ink.param}>map</T><T x={x + 60} y={12} c={ink.param}>bias</T><T x={x + 118} y={12} c={ink.computed}>projected</T><T x={x + 216} y={12} c={ink.computed}>sum</T>
      {maps.map(([name, map, bi, p, k], i) => { const y = 18 + i * 46; return <g key={name}>
        <Cells x={x} y={y} w={20} rows={map} c={ink.param} /><Cells x={x + 48} y={y} w={22} rows={bi} c={ink.param} />
        <L p={[[x + 73, y + 18], [x + 102, y + 18]]} /><Cells x={x + 104} y={y} w={26} rows={p} c={ink.computed} />
        <T x={x + 134} y={y + 21.6} a="start">× {num(k, 2)}</T>
      </g>; })}
      <L plain p={[[x + 182, 26], [x + 188, 26], [x + 188, 92], [x + 182, 92]]} /><L plain p={[[x + 188, 59], [x + 194, 59]]} />
      <Cells x={x + 196} y={41} w={40} rows={out.map(v => [num(v, 2)])} c={ink.computed} sw={2.4} />
      <L plain c="#34312c" sw={1} p={[[x, 124], [x + 236, 124]]} />
      <T x={x + 40} y={143} c={ink.param}>mixed map</T><T x={x + 112} y={143} c={ink.param}>bias</T><T x={x + 200} y={143} c={ink.computed}>projected</T>
      <Cells x={x} y={150} w={40} rows={W.map(r => r.map(v => num(v, 2)))} c={ink.param} /><Cells x={x + 92} y={150} w={40} rows={bias.map(v => [num(v, 2)])} c={ink.param} />
      <L p={[[x + 136, 168], [x + 192, 168]]} /><Cells x={x + 196} y={150} w={40} rows={out.map(v => [num(v, 2)])} c={ink.computed} sw={2.4} />
    </g>; }}
  </Canvas>;
}
export function MeanMapFigure() { return <Figure id="mean-map"><FoldingDrawing a={0.5} b={0.5} /></Figure>; }
