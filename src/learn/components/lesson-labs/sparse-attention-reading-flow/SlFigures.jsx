import { Canvas, Cells, Figure, Key, L, Mark, Node, R, T, C, groups, ink, num } from './SlShared.jsx';
import { causalEdges, graphReach } from '../../../data/sparse-attention-models.js';

/* Drawings of sections 1 to 3. Drawings shared with a lab take their numbers as props. */

/* ---------------------------------------------------------------- one read */

/** Scores become shares of one total; shares scale the messages. `full` outlines the shares before a source was removed. */
export function ReadDrawing({ label, scores, amounts, weights, full, values, output, mark = -1, scoreName = 'score' }) {
  const n = scores.length, tier = 32 + n * 22, columns = values[0].length;
  return <Canvas label={label} max={500} height={E => (E >= 484 ? tier + 26 : 2 * tier + 44)}>
    {E => {
      const wide = E >= 484, x2 = wide ? E - 236 : (E - 236) / 2, x1 = wide ? 0 : x2, y2 = wide ? 0 : tier + 16;
      return <g>
        <T x={x1 + 58} y={12} a="end" c={ink.computed}>{scoreName}</T>
        {amounts && <T x={x1 + 104} y={12} a="end" c={ink.computed}>amount</T>}
        <T x={x1 + 236} y={12} a="end" c={ink.computed}>share</T>
        {scores.map((score, i) => { const y = 20 + i * 22, off = weights[i] === null, c = i === mark ? ink.text : ink.muted; return <g key={i}>
          <T x={x1 + 5} y={y + 12.6} c={c} b={i === mark}>{i}</T>
          <T x={x1 + 58} y={y + 12.6} a="end" c={off ? ink.muted : ink.text}>{num(score, 2)}</T>
          {amounts && <T x={x1 + 98} y={y + 12.6} a="end" c={ink.text}>{num(amounts[i], 2)}</T>}
          {full && <R x={x1 + 112} y={y + 2} w={Math.max(0.6, 80 * full[i])} h={14} c={ink.line} dash="3 3" r={0} sw={1.2} />}
          {!off && <R x={x1 + 112} y={y + 4} w={Math.max(0.6, 80 * weights[i])} h={10} c={ink.computed} fill={ink.computed} r={0} sw={0.5} />}
          <T x={x1 + 236} y={y + 12.6} a="end" c={off ? ink.muted : ink.computed}>{off ? 'out' : weights[i].toFixed(3)}</T>
        </g>; })}
        <T x={x2 + 48} y={y2 + 12} c={ink.input}>message</T><T x={x2 + 112} y={y2 + 12} c={ink.computed}>× share</T><T x={x2 + 188} y={y2 + 12} c={ink.computed}>written</T>
        {values.map((row, i) => { const y = y2 + 20 + i * 22, off = weights[i] === null, w = 68 / columns, v = 92 / columns; return <g key={i}>
          <T x={x2 + 5} y={y + 12.6} c={i === mark ? ink.text : ink.muted} b={i === mark}>{i}</T>
          <Cells x={x2 + 14} y={y} w={w} rows={[row.map(value => num(value, 2))]} c={off ? ink.axis : ink.input} text={off ? ink.muted : ink.text} dash={off ? '3 3' : undefined} />
          <T x={x2 + 112} y={y + 12.6} c={off ? ink.muted : ink.computed}>{off ? 'out' : `× ${weights[i].toFixed(3)}`}</T>
          {!off && <Cells x={x2 + 142} y={y} w={v} rows={[row.map(value => num(value * weights[i], 3))]} c={ink.axis} />}
        </g>; })}
        <T x={x2 + 134} y={y2 + 20 + n * 22 + 16} a="end" b c={ink.text}>{output ? 'sum' : 'no answer'}</T>
        {output && <Cells x={x2 + 142} y={y2 + 22 + n * 22} w={92 / columns} h={20} rows={[output.map(value => num(value, 3))]} c={ink.computed} sw={2.6} />}
      </g>;
    }}
  </Canvas>;
}

export function OpeningReadFigure() {
  return <Figure id="one-read"><ReadDrawing label="Three sources are scored by one query; the amounts 2, 1 and 1 become shares and the weighted messages add up to 1.75"
    scores={[Math.log(2), 0, 0]} amounts={[2, 1, 1]} weights={[0.5, 0.25, 0.25]} values={[[2], [-1], [4]]} output={[1.75]} /></Figure>;
}
export function RemovedSourceFigure() {
  return <Figure id="removed-source"><ReadDrawing label="Source 2 is removed; the other two shares grow to two thirds and one third and the answer becomes 1"
    scores={[Math.log(2), 0, 0]} weights={[2 / 3, 1 / 3, null]} full={[0.5, 0.25, 0.25]} values={[[2], [-1], [4]]} output={[1]} /></Figure>;
}

/** Every permitted receiver and source pair of six positions. */
export function PairsFigure() {
  return <Figure id="pairs"><Canvas label="Six receivers by six sources: each receiver reads itself and everything before it, 21 pairs in all" height={186}>
    {E => { const x = E / 2 - 54; return <g>
      <T x={x + 78} y={12} c={ink.input}>source</T><T x={x - 12} y={28} a="end" c={ink.text}>receiver</T>
      {[0, 1, 2, 3, 4, 5].map(i => <g key={i}>
        <T x={x + 13 + i * 26} y={28} c={ink.muted}>{i}</T><T x={x - 12} y={50 + i * 24} a="end" c={ink.muted}>{i}</T>
        {[0, 1, 2, 3, 4, 5].map(j => <R key={j} x={x + j * 26} y={36 + i * 24} w={24} h={20} r={1} c={j <= i ? ink.computed : ink.axis} fill={j <= i ? ink.computed : ink.ground} o={j <= i ? 0.55 : 1} dash={j <= i ? undefined : '3 3'} />)}
      </g>)}
    </g>; }}
  </Canvas><Key items={[{ name: 'compared and read', shape: 'square', c: ink.computed }, { name: 'future source, not allowed', shape: 'square', c: ink.axis, hollow: true }]} /></Figure>;
}

/* ---------------------------------------------------------------- the families side by side */

const family = [
  { name: 'Dense', reads: [0, 1, 2, 3, 4, 5, 6, 7], kept: [0, 1, 2, 3, 4, 5, 6, 7], note: 'reads 8 records' },
  { name: 'Window', reads: [5, 6, 7], kept: [5, 6, 7], note: 'reads 3 records' },
  { name: 'Global hub', reads: [2, 5, 6, 7], kept: [2, 5, 6, 7], hub: 2, note: 'reads 3 + hub' },
  { name: 'Hashed or routed', reads: [1, 4, 7], kept: [0, 1, 2, 3, 4, 5, 6, 7], group: [1, 4, 7], note: 'reads 1 group' },
  { name: 'Feature memory', kept: [], state: ['S', 'z'], note: 'reads 2 sums' },
  { name: 'Length summary', kept: [], state: ['slot 0', 'slot 1'], note: 'reads 2 slots' },
];
export function FamiliesFigure() {
  return <Figure id="families"><Canvas label="The same eight records under six kinds of attention, showing which records the newest query reads and which must stay stored" max={510} height={E => (E >= 486 ? 258 : 498)}>
    {E => family.map((f, i) => {
      const wide = E >= 486, lane = wide ? i % 2 : 0, row = wide ? i >> 1 : i, x = wide ? lane * (E - 236) : (E - 236) / 2, y = row * 84;
      const step = 24, cx = j => x + 11 + j * step, qx = x + 222, qy = y + 26, top = f.state ? y + 18 : y + 46, stored = j => f.kept.includes(j);
      return <g key={f.name}>
        <T x={x} y={y + 11} a="start" b c={ink.text}>{f.name}</T><T x={x + 236} y={y + 11} a="end">{f.note}</T>
        {f.reads?.map(j => <L key={j} plain c={j === f.hub ? ink.param : f.group ? groups[1] : ink.computed} sw={1.8} p={[[cx(j), top], [qx, qy]]} />)}
        {Array.from({ length: 8 }, (_, j) => <R key={j} x={cx(j) - 9} y={top} w={18} h={16} r={1}
          c={j === f.hub ? ink.param : f.group?.includes(j) ? groups[1] : stored(j) ? ink.input : ink.line} fill={stored(j) ? (j === f.hub ? ink.param : f.group?.includes(j) ? groups[1] : ink.input) : ink.ground} o={stored(j) ? 0.55 : 1} dash={stored(j) ? undefined : '3 3'} />)}
        {f.hub !== undefined && [0, 1].map(j => <L key={j} c={ink.param} p={[[cx(j), top + 16], [cx(j), top + 25], [cx(f.hub), top + 25], [cx(f.hub), top + 17]]} />)}
        {f.state && <g>
          {Array.from({ length: 8 }, (_, j) => <L key={j} plain c={ink.line} p={[[cx(j), top + 16], [cx(j), top + 22]]} />)}
          <L plain c={ink.line} p={[[cx(0), top + 22], [cx(7), top + 22]]} />
          <L c={ink.line} p={[[x + 95, top + 22], [x + 95, top + 33]]} />
          <Cells x={x + 47} y={top + 34} w={48} rows={[f.state]} c={ink.computed} sw={2} />
          <L plain c={ink.computed} sw={1.8} p={[[x + 143, top + 43], [qx, top + 43], [qx, qy + 7]]} />
        </g>}
        <C x={qx} y={qy} r={7} c={ink.text} sw={2.2} />
      </g>;
    })}
  </Canvas><Key items={[{ name: 'newest query', shape: 'circle', c: ink.text, hollow: true }, { name: 'line: what it reads', line: true, c: ink.computed }, { name: 'record kept for later queries', shape: 'square', c: ink.input }, { name: 'record that need not be kept', shape: 'square', c: ink.line, hollow: true }]} /></Figure>;
}

/* ---------------------------------------------------------------- routes through layers */

/** Positions run across; each row below is one more layer. All allowed edges are drawn and the traced route is white. */
export function GraphDrawing({ label, mask, source, target, layers, extra }) {
  const n = mask.length, { stages, paths } = graphReach(mask, source, layers), path = paths[target];
  return <Canvas label={label} max={400} height={22 + layers * 46}>
    {E => {
      const left = 18, step = (E - left) / n, r = Math.min(9, step / 2 - 1), x = j => left + (j + 0.5) * step, y = l => 10 + l * 46;
      return <g>
        {Array.from({ length: layers }, (_, l) => mask.flatMap((row, i) => row.map((on, j) => on && <L key={`${l}:${i}:${j}`} plain
          c={extra && extra[0] === j && extra[1] === i ? ink.param : stages[l][j] ? ink.computed : '#77726a'} sw={extra && extra[0] === j && extra[1] === i ? 2.4 : 1.3} p={[[x(j), y(l) + r], [x(i), y(l + 1) - r]]} />)))}
        {path && path.slice(1).map((i, l) => <L key={l} c={ink.text} sw={3.2} p={[[x(path[l]), y(l) + r], [x(i), y(l + 1) - r]]} />)}
        {stages.map((stage, l) => <g key={l}>
          <T x={0} y={y(l) + 3.6} a="start" c={ink.muted}>{l ? `L${l}` : 'in'}</T>
          {stage.map((on, j) => { const traced = path?.[l] === j; return <Node key={j} x={x(j)} y={y(l)} r={r} c={traced || (l === 0 && j === source) || (l === layers && j === target) ? ink.text : on ? ink.computed : ink.line} sw={traced ? 3 : 1.5}>{j}</Node>; })}
        </g>)}
      </g>;
    }}
  </Canvas>;
}
export const routeKey = [{ name: 'traced route', line: true, c: ink.text }, { name: 'connection the source can use', line: true, c: ink.computed }, { name: 'other allowed connection', line: true, c: '#77726a' }];

export function WindowRouteFigure() {
  return <Figure id="window-route"><GraphDrawing label="Twelve positions, windows of three keys and two layers: source 2 reaches receiver 6 through one step in each layer" mask={causalEdges(12, 3)} source={2} target={6} layers={2} /><Key items={routeKey} /></Figure>;
}
export function HubFigure() {
  const encoder = Array.from({ length: 12 }, (_, i) => Array.from({ length: 12 }, (_, j) => Math.abs(i - j) < 3 || i === 6 || j === 6));
  return <Figure id="hubs">
    <p className="sl-label">Decoder, windows only: no route from 2 to 11</p>
    <GraphDrawing label="Windows of three keys: source 2 cannot reach receiver 11 in two layers" mask={causalEdges(12, 3)} source={2} target={11} layers={2} />
    <p className="sl-label">Decoder with a hub at position 6: a route exists</p>
    <GraphDrawing label="A causal hub at position 6 gathers source 2 and passes it to receiver 11" mask={causalEdges(12, 3, 6)} source={2} target={11} layers={2} />
    <p className="sl-label">Decoder with a hub at position 0: still no route</p>
    <GraphDrawing label="A causal hub at position 0 cannot read source 2" mask={causalEdges(12, 3, 0)} source={2} target={11} layers={2} />
    <p className="sl-label">Encoder with a hub at position 6: reads in both directions</p>
    <GraphDrawing label="In an encoder the hub also carries source 11 back to receiver 2" mask={encoder} source={11} target={2} layers={2} />
    <Key items={routeKey} />
  </Figure>;
}

/* ---------------------------------------------------------------- content routing */

const hashed = [[1, 0], [0, 1], [-1, 0], [0, -1], [0.9, 0.42], [0.36, 0.95]];
const bucketOf = ([a, b]) => { const signed = [a, b, -a, -b]; return signed.indexOf(Math.max(...signed)); };
export function HashFigure() {
  const order = hashed.map((_, i) => i).sort((a, b) => bucketOf(hashed[a]) - bucketOf(hashed[b]) || a - b);
  return <Figure id="hash-buckets"><Canvas label="Six records on a plane cut into four sectors; records in one sector share a bucket, and sorting by bucket puts them side by side" height={256}>
    {E => { const cx = E / 2, cy = 88, u = 64, x = (E - 180) / 2; return <g>
      <L plain c={ink.axis} p={[[cx - 78, cy - 78], [cx + 78, cy + 78]]} /><L plain c={ink.axis} p={[[cx - 78, cy + 78], [cx + 78, cy - 78]]} />
      {hashed.map((p, i) => <Node key={i} x={cx + p[0] * u} y={cy - p[1] * u} r={9} c={groups[bucketOf(p)]} sw={2.4}>{i}</Node>)}
      <T x={x} y={186} a="start">order of arrival</T>
      {hashed.map((p, i) => <R key={i} x={x + i * 30} y={191} w={30} h={18} r={0} c={groups[bucketOf(p)]} fill={groups[bucketOf(p)]} o={0.25} />)}
      {hashed.map((p, i) => <T key={i} x={x + 15 + i * 30} y={203.6} c={ink.text}>{i}</T>)}
      <T x={x} y={228} a="start">sorted by bucket</T>
      {order.map((id, i) => <R key={id} x={x + i * 30} y={233} w={30} h={18} r={0} c={groups[bucketOf(hashed[id])]} fill={groups[bucketOf(hashed[id])]} o={0.25} />)}
      {order.map((id, i) => <T key={id} x={x + 15 + i * 30} y={245.6} c={ink.text}>{id}</T>)}
    </g>; }}
  </Canvas></Figure>;
}

export function RoutingFigure() {
  const raw = [[2, 0], [0, 2], [1, 0.5], [-1, 0]], to = [0, 1, 0, 1], centre = [[1, -1], [-1, 1]];
  return <Figure id="routing"><Canvas label="Normalization moves four records onto two learned centroids; records 0 and 2 join centroid 0, records 1 and 3 join centroid 1" height={206}>
    {E => { const u = 46, px = v => E / 2 - 8 + v * u, py = v => 108 - v * u; return <g>
      
      {raw.map(([a, b], i) => { const [c, d] = centre[to[i]], n = Math.hypot(c - a, d - b), f = (n * u - 15) / (n * u); return <L key={i} c={groups[to[i]]} sw={1.8} p={[[px(a + (c - a) * 10 / n / u), py(b + (d - b) * 10 / n / u)], [px(a + (c - a) * f), py(b + (d - b) * f)]]} />; })}
      {centre.map(([a, b], i) => <g key={i}><Mark x={px(a)} y={py(b)} shape="diamond" size={8} c={groups[i]} /><T x={px(a) + (i ? -12 : 16)} y={py(b) + 4 + (i ? 0 : 8)} a={i ? 'end' : 'start'} c={groups[i]}>{i ? 'centre 1' : 'centre 0'}</T></g>)}
      {raw.map(([a, b], i) => <Node key={i} x={px(a)} y={py(b)} r={9} c={groups[to[i]]} sw={2.4}>{i}</Node>)}
    </g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- feature memory */

/** Records are added into S (messages scaled by key features) and z (key features). A left-out record is dashed. */
export function MemoryDrawing({ label, query, keys, values, kept = keys.map(() => true), mark = -1, read }) {
  const columns = values[0].length, w = columns === 1 ? 34 : 25, g = columns * w;
  return <Canvas label={label} height={271}>
    {E => {
      const gap = (236 - 4 * g) / 3, x = (E - 236) / 2, at = i => x + i * (g + gap), mid = i => at(i) + g / 2;
      const tone = i => (kept[i] ? (i === mark ? ink.text : ink.input) : ink.axis);
      const sign = (i, y) => <T x={at(i) + g + gap / 2} y={y}>{i === 2 ? '=' : '+'}</T>;
      return <g>
        {keys.map((_, i) => <T key={i} x={mid(i)} y={12} c={i === mark ? ink.text : ink.muted} b={i === mark}>rec. {i}</T>)}
        <T x={mid(3)} y={12} c={ink.computed}>memory</T>
        <T x={x} y={32} a="start" c={ink.input}>message</T>
        {values.map((value, i) => <Cells key={i} x={at(i)} y={36} w={w} rows={[value.map(v => num(v))]} c={tone(i)} dash={kept[i] ? undefined : '3 3'} text={kept[i] ? ink.text : ink.muted} />)}
        <T x={x} y={72} a="start" c={ink.input}>key features</T><T x={mid(3)} y={72} c={ink.computed} b>z</T>
        {keys.map((key, i) => <g key={i}><Cells x={mid(i) - 14} y={76} w={28} rows={key.map(v => [num(v)])} c={tone(i)} dash={kept[i] ? undefined : '3 3'} text={kept[i] ? ink.text : ink.muted} />{sign(i, 98)}</g>)}
        <Cells x={mid(3) - 17} y={76} w={34} rows={read.normalizer.map(v => [num(v)])} c={ink.computed} sw={2.4} />
        <T x={x} y={130} a="start">key feature × message</T><T x={mid(3)} y={130} c={ink.computed} b>S</T>
        {keys.map((key, i) => <g key={i}><Cells x={at(i)} y={134} w={w} rows={key.map(k => values[i].map(v => (kept[i] ? num(k * v) : '')))} c={kept[i] ? ink.axis : '#3a3631'} dash={kept[i] ? undefined : '3 3'} />{sign(i, 156)}</g>)}
        <Cells x={at(3)} y={134} w={w} rows={read.matrix.map(row => row.map(v => num(v)))} c={ink.computed} sw={2.4} />
        <T x={x} y={190} a="start" c={mark === 'query' ? ink.text : ink.input}>query</T><Cells x={x + 40} y={178} w={28} rows={[query.map(v => num(v))]} c={mark === 'query' ? ink.text : ink.input} sw={mark === 'query' ? 2.6 : 1.4} />
        <T x={x} y={217} a="start">query · S</T><Cells x={x + 74} y={204} w={46} rows={[read.numerator.map(v => num(v))]} c={ink.computed} />
        <T x={x + 74 + columns * 46 + 12} y={217}>÷</T>
        <T x={x} y={239} a="start">query · z</T><Cells x={x + 74} y={226} w={46} rows={[[num(read.denominator)]]} c={ink.computed} />
        <T x={x} y={262} a="start" b c={ink.text}>answer</T>
        {read.output ? <Cells x={x + 74} y={248} w={46} h={20} rows={[read.output.map(v => num(v, 3))]} c={ink.computed} sw={2.6} /> : <T x={x + 74} y={262} a="start" c={ink.text}>none: query · z is 0</T>}
      </g>;
    }}
  </Canvas>;
}
export function MemoryWritesFigure() {
  return <Figure id="memory-writes"><MemoryDrawing label="Three records with scalar messages add up to S = 5, 2 and z = 2, 2; the query 2, 1 reads 12 divided by 6, which is 2"
    query={[2, 1]} keys={[[1, 0], [0, 1], [1, 1]]} values={[[2], [-1], [3]]} read={{ matrix: [[5], [2]], normalizer: [2, 2], numerator: [12], denominator: 6, output: [2] }} /></Figure>;
}
export function OuterProductFigure() {
  return <Figure id="outer-product"><Canvas label="Key features 1 and 2 multiply message coordinates 1 and −1 into a two by two write" height={84}>
    {E => { const x = E / 2 - 34; return <g>
      <T x={x - 6} y={14} a="end" c={ink.input}>message</T><Cells x={x} y={2} w={34} rows={[['1', '−1']]} c={ink.input} />
      <T x={x - 44} y={54} a="end" c={ink.input}>key</T><Cells x={x - 38} y={30} w={30} h={24} rows={[['1'], ['2']]} c={ink.input} />
      <Cells x={x} y={30} w={34} h={24} rows={[['1', '−1'], ['2', '−2']]} c={ink.computed} sw={2} /><T x={x + 76} y={58} a="start" c={ink.computed}>write</T>
    </g>; }}
  </Canvas></Figure>;
}

/** Messages pile up in S; two different piles reach the same height. */
export function CollisionFigure() {
  return <Figure id="collision"><Canvas label="Messages 1 then 3, and messages 2 then 2, both end at S = 4 and z = 2" height={146}>
    {E => [[1, 3], [2, 2]].map((history, h) => { const x = E / 2 + (h ? 14 : -110), y = v => 112 - v * 22; return <g key={h}>
      <T x={x + 48} y={12} b c={ink.text}>history {h ? 'B' : 'A'}</T>
      <L plain c={ink.axis} p={[[x, 112], [x + 96, 112]]} />
      {history.map((m, i) => { const before = i ? history[0] : 0; return <g key={i}>
        {i === 1 && <R x={x + 54} y={y(before)} w={36} h={before * 22} c={ink.input} fill={ink.input} o={0.3} r={0} />}
        <R x={x + 6 + i * 48} y={y(before + m)} w={36} h={m * 22} c={ink.computed} fill={ink.computed} o={0.5} r={0} />
        <T x={x + 24 + i * 48} y={y(before + m / 2) + 3.6} c={ink.text}>{m}</T>
        <T x={x + 24 + i * 48} y={126} c={ink.muted}>z = {i + 1}</T>
        <T x={x + 24 + i * 48} y={142} c={ink.computed}>read {i ? 2 : history[0]}</T>
      </g>; })}
    </g>; })}
  </Canvas></Figure>;
}

/** The feature map ELU + 1 as a curve, with three scaled coordinates on it. */
export function EluFigure() {
  const phi = v => (v >= 0 ? v + 1 : Math.exp(v)), points = [-1, 0, 2].map(v => [v, v / 8 ** 0.25]);
  const curve = Array.from({ length: 61 }, (_, i) => -3 + i * 0.08);
  return <Figure id="elu-features"><Canvas label="The curve of ELU plus one is always positive; the coordinates −1, 0 and 2 become the features 0.552, 1 and 2.189" height={265}>
    {E => { const px = v => E / 2 + 26 + v * 36, py = v => 146 - v * 44; return <g>
      {[0, 1, 2].map(v => <g key={v}><L plain c="#34312c" sw={1} p={[[px(-3.2), py(v)], [px(2.1), py(v)]]} /><T x={px(-3.2) - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{v}</T></g>)}
      {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={162} c={ink.muted}>{num(v)}</T>)}
      <T x={px(-3.2)} y={12} a="start" c={ink.computed}>feature</T><T x={px(-0.5)} y={178}>scaled coordinate</T>
      <L plain c={ink.computed} sw={2.2} p={curve.map(v => [px(v), py(phi(v))])} />
      {points.map(([v, s]) => <Mark key={v} x={px(s)} y={py(phi(s))} c={ink.text} size={4.5} />)}
      {(() => { const x = (E - 224) / 2; return <g>
        <T x={x + 28} y={198} c={ink.input}>input</T><T x={x + 112} y={198} c={ink.computed}>÷ ⁴√8</T><T x={x + 196} y={198} c={ink.computed}>feature</T>
        {points.map(([v, s], i) => <g key={v}><Cells x={x + 4} y={203 + i * 20} w={48} rows={[[num(v)]]} c={ink.input} /><L p={[[x + 56, 212 + i * 20], [x + 82, 212 + i * 20]]} />
          <Cells x={x + 88} y={203 + i * 20} w={48} rows={[[num(s)]]} c={ink.axis} /><L p={[[x + 140, 212 + i * 20], [x + 166, 212 + i * 20]]} /><Cells x={x + 172} y={203 + i * 20} w={48} rows={[[num(phi(s))]]} c={ink.computed} /></g>)}
      </g>; })()}
    </g>; }}
  </Canvas></Figure>;
}

/** Each quadrant of the key plane switches on its own feature. */
export function QuadrantFeatureFigure() {
  const quads = [['[1, 1]', 1, 0, 0], ['[−1, 1]', 0, 0, 1], ['[−1, −1]', 0, 1, 2], ['[1, −1]', 1, 1, 3]];
  const rows = [['u', ['0', '1', '1', '0'], ink.computed], ['next', ['1', '1', '0', '0'], ink.axis], ['u × next', ['0', '1', '0', '0'], ink.computed]];
  return <Figure id="quadrant-features"><Canvas label="Each of the four quadrants of the key plane turns on a different one of four features; the calculation is written out for the key −1, 1" height={222}>
    {E => { const cx = E / 2, cy = 72, x = (E - 220) / 2; return <g>
      <L plain c={ink.axis} p={[[cx - 116, cy], [cx + 116, cy]]} /><L plain c={ink.axis} p={[[cx, 4], [cx, 140]]} />
      {quads.map(([name, right, down, on]) => { const x0 = cx + (right ? 60 : -60), y0 = cy + (down ? 12 : -56), c = groups[on]; return <g key={name}>
        <T x={x0} y={y0 + 11} c={c} b={on === 1}>{name}</T>
        {[0, 1, 2, 3].map(j => <R key={j} x={x0 - 42 + j * 21} y={y0 + 19} w={21} h={18} r={0} c={on === 1 ? ink.text : c} fill={j === on ? c : ink.ground} o={j === on ? 0.75 : 1} />)}
      </g>; })}
      {rows.map(([name, values, c], i) => <g key={name}><T x={x} y={170 + i * 22} a="start">{name}</T><Cells x={x + 76} y={157 + i * 22} w={36} rows={[values]} c={c} sw={i === 2 ? 2.4 : 1.4} /></g>)}
    </g>; }}
  </Canvas></Figure>;
}
