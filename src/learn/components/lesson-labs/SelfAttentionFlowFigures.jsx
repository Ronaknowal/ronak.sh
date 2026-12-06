import { attentionRead } from '../../data/self-attention-models.js';
import { ink, num, vec, Drawing, T, Sub, Arrow, Cut, Grid, Key, placeLabel } from './SelfAttentionShared.jsx';

// The three-position worked example: queries, keys and values for A, B and C.
export const example = {
  queries: [[1, 0], [0, 1], [1, 1]],
  keys: [[1, 0], [0, 1], [1, 1]],
  values: [[2, 0], [0, 2], [1, 1]],
};
const names = ['A', 'B', 'C', 'D'];
const reads = (rows = example.queries, keys = example.keys, values = example.values) => rows.map(q => attentionRead(q, keys, values));

export function ProjectionDrawing() {
  return <><Drawing id="projection" label="One input table feeds three learned maps, which produce the queries, the keys and the values" height={322}>
    <T x={62} y={136} color={ink.input}>input X</T>
    <Grid x={26} y={146} cw={24} values={[[1, 0, 0], [0, 1, 0], [0, 0, 1]]} role="input" rows={names.slice(0, 3)} />
    {[['Q', 'queries', example.queries], ['K', 'keys', example.keys], ['V', 'values', example.values]].map(([letter, word, values], i) => {
      const y = 30 + i * 108;
      return <g key={letter}>
        <Arrow x1={103} y1={180 + (i - 1) * 16} x2={153} y2={y + 33} />
        <T x={188} y={y - 9} color={ink.param}>map W<Sub>{letter}</Sub></T>
        <Grid x={160} y={y} ch={22} values={values} role="param" />
        <Arrow x1={221} y1={y + 33} x2={246} y2={y + 33} />
        <T x={300} y={y - 9} color={ink.computed}>{word} {letter}</T>
        <Grid x={272} y={y} ch={22} values={values} rows={names.slice(0, 3)} />
      </g>;
    })}
  </Drawing>
  <Key items={[[ink.input, 'input'], [ink.param, 'learned map'], [ink.computed, 'computed vectors']]} /></>;
}

/** A's query against every key. The last column shows either the waiting values or the resulting weights. */
export function MatchingDrawing({ query = [1, 0], keys = example.keys, values = example.values, weights }) {
  return <Drawing id="matching" label="A's query is multiplied with each key, coordinate by coordinate, and the products are added into one score per donor" height={weights ? 172 : 192}>
    <T x={24} y={14} anchor="start" color={ink.computed}>A's query</T>
    <Grid x={24} y={22} cw={36} ch={25} values={[query]} />
    {[['key', 60], ['query × key', 151], ['score', 227], [weights ? 'weight' : 'value', 299]].map(([text, x]) => <T key={text} x={x} y={66} color={ink.muted}>{text}</T>)}
    {keys.map((key, j) => {
      const y = 74 + j * 32, products = key.map((k, i) => k * query[i]);
      return <g key={j}>
        <T x={16} y={y + 17}>{names[j]}</T>
        <Grid x={24} y={y} cw={36} ch={25} values={[key]} />
        <Grid x={107} y={y} cw={44} ch={25} values={[products]} />
        <Grid x={204} y={y} cw={46} ch={25} values={[[products[0] + products[1]]]} />
        {weights ? <><T x={266} y={y + 13} anchor="start">{num(weights[j], 4)}</T><rect x={266} y={y + 18} width={70 * weights[j]} height={6} fill={ink.computed} /></>
          : <Grid x={267} y={y} cw={34} ch={25} values={[values[j]]} plain />}
      </g>;
    })}
    {!weights && <><line x1={258} x2={258} y1={56} y2={166} stroke={ink.faint} strokeDasharray="4 4" /><T x={170} y={186} color={ink.muted}>values wait: they are not compared</T></>}
  </Drawing>;
}

export function NormalizationDrawing() {
  const result = attentionRead([1, 0], example.keys, example.values), mass = result.scores.map(Math.exp), total = mass.reduce((a, b) => a + b, 0);
  return <Drawing id="normalization" label="Each scaled score becomes a positive mass; every mass is divided by the same total to give the weights" height={184}>
    <T x={54} y={14} color={ink.muted}>scaled</T><T x={54} y={32} color={ink.muted}>score</T>
    <T x={166} y={14} color={ink.muted}>positive</T><T x={166} y={32} color={ink.muted}>mass</T><T x={304} y={32} color={ink.muted}>weight</T>
    {mass.map((m, j) => {
      const y = 44 + j * 38;
      return <g key={j}><T x={10} y={y + 17}>{names[j]}</T><T x={54} y={y + 17}>{num(result.scores[j], 4)}</T>
        <Arrow x1={84} y1={y + 12} x2={106} y2={y + 12} />
        <rect x={112} y={y} width={34 * m} height={24} fill={ink.computed} fillOpacity=".45" /><T x={190} y={y + 17} anchor="start">{num(m, 4)}</T>
        <Arrow x1={245} y1={y + 12} x2={270} y2={y + 12} /><T x={304} y={y + 17} color={ink.computed}>{num(result.weights[j], 4)}</T></g>;
    })}
    <T x={170} y={176}>every mass ÷ the same total, {num(total, 4)}</T>
  </Drawing>;
}

/** Donor values, the region a weighted average can reach, and the mixture, on equal scales. */
export function ValuePlane({ values = example.values, output, weights, low = 0, high = 2, left = 0, right = 2, unit = 62 }) {
  const pad = 22, x0 = 34, y0 = 26, w = (right - left) * unit + 2 * pad, h = (high - low) * unit + 2 * pad,
    px = v => x0 + pad + (v - left) * unit, py = v => y0 + pad + (high - v) * unit,
    ticks = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i),
    dots = values.map(v => [px(v[0]), py(v[1])]), mix = [px(output[0]), py(output[1])],
    cross = (values[1][0] - values[0][0]) * (values[2][1] - values[0][1]) - (values[1][1] - values[0][1]) * (values[2][0] - values[0][0]),
    segments = (Math.abs(cross) < 1e-9 ? [[0, 1], [0, 2], [1, 2]] : [[0, 1], [1, 2], [2, 0]]).map(([a, b]) => [...dots[a], ...dots[b]]),
    discs = [...dots.map(d => [...d, 6]), [...mix, 11]], boxes = [],
    letters = dots.map(([x, y], i) => {
      const spot = placeLabel({ x, y, w: 8, lines: segments, discs, boxes, bounds: [x0 + 3, y0 + 3, x0 + w - 3, y0 + h - 3] });
      if (spot) boxes.push(spot.box);
      return spot;
    }), listX = x0 + w + 16;
  return <Drawing id="value-plane" label={`Donor values and their mixture; the reachable region is a ${Math.abs(cross) < 1e-9 ? 'line segment' : 'triangle'}`} height={y0 + h + 62}>
    <T x={4} y={14} anchor="start" color={ink.muted}>value coordinate 2</T>
    <path d={`M${x0},${y0} V${y0 + h} H${x0 + w}`} fill="none" stroke={ink.edge} />
    {ticks(left, right).map(v => <g key={`x${v}`}><line x1={px(v)} x2={px(v)} y1={y0 + h} y2={y0 + h + 5} stroke={ink.edge} /><T x={px(v)} y={y0 + h + 19} color={ink.muted}>{num(v)}</T></g>)}
    {ticks(low, high).map(v => <g key={`y${v}`}><line x1={x0 - 5} x2={x0} y1={py(v)} y2={py(v)} stroke={ink.edge} /><T x={x0 - 8} y={py(v) + 4.5} anchor="end" color={ink.muted}>{num(v)}</T></g>)}
    {segments.map((s, i) => <line key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke={ink.computed} strokeWidth={2} />)}
    {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5.5} fill={ink.computed} />)}
    <circle cx={mix[0]} cy={mix[1]} r={10} fill="none" stroke="#fff" strokeWidth={2} />
    {letters.map((spot, i) => spot && <T key={i} x={spot.x} y={spot.y}>{names[i]}</T>)}
    {values.map((v, i) => <g key={i}><T x={listX} y={y0 + 16 + i * 44} anchor="start">{names[i]} {vec(v, 2)}</T><T x={listX} y={y0 + 33 + i * 44} anchor="start" color={ink.computed}>× {num(weights[i], 4)}</T></g>)}
    <T x={4} y={y0 + h + 37} anchor="start" color={ink.muted}>value coordinate 1</T>
    <T x={4} y={y0 + h + 56} anchor="start">white ring: mixture {vec(output, 4)}</T>
  </Drawing>;
}

export function WorkedDrawing() {
  const rows = reads(), x = 92, abc = names.slice(0, 3);
  return <Drawing id="worked-head" label="Nine scores become three rows of weights, and the weights produce three mixtures; receiver A's row is outlined in each grid" height={404}>
    <T x={4} y={14} anchor="start">scores: receiver rows, donor columns</T>
    <Grid x={x} y={42} cw={60} values={rows.map(r => r.raw)} rows={abc} columns={abc} marked={[[0, 0, 3]]} />
    <Arrow x1={182} y1={119} x2={182} y2={144} /><T x={196} y={136} anchor="start" color={ink.muted}>÷ √2, softmax</T>
    <T x={4} y={161} anchor="start">weights: every row sums to 1</T>
    <Grid x={x} y={186} cw={60} values={rows.map(r => r.weights)} rows={abc} marked={[[0, 0, 3]]} columns={abc} />
    <Arrow x1={182} y1={263} x2={182} y2={288} /><T x={196} y={280} anchor="start" color={ink.muted}>× values</T>
    <T x={4} y={305} anchor="start">mixtures: two value coordinates</T>
    <Grid x={x} y={328} cw={60} values={rows.map(r => r.output)} rows={abc} marked={[[0, 0, 2]]} columns={['1', '2']} />
  </Drawing>;
}

/** Which donors may send information to one receiver. Blocked edges are dashed and crossed. */
export function LegalDrawing({ donors = names.slice(0, 3), receiver = 'B', allowed = [true, true, false], values, weights, output, id = 'legal' }) {
  const step = 280 / donors.length, cx = i => 58 + step * (i + .5), top = values ? 20 : 0, rx = 198;
  return <Drawing id={id} label={`Arrows into ${receiver}: ${donors.map((d, i) => `${d} ${allowed[i] ? 'may send' : 'is blocked'}`).join(', ')}`} height={(output ? 208 : 186) + top}>
    <T x={2} y={14} anchor="start" color={ink.muted}>edge</T>{values && <T x={2} y={34} anchor="start" color={ink.muted}>value</T>}<T x={2} y={34 + top} anchor="start" color={ink.muted}>weight</T>
    {donors.map((name, i) => {
      const x = cx(i), yes = allowed[i];
      return <g key={name}><T x={x} y={14}>{yes ? 'open' : 'blocked'}</T>{values && <T x={x} y={34}>{vec(values[i], 2)}</T>}<T x={x} y={34 + top} color={ink.computed}>{num(weights[i], 3)}</T>
        <circle cx={x} cy={62 + top} r={15} fill="none" stroke={yes ? ink.computed : ink.faint} strokeWidth={1.6} /><T x={x} y={66.5 + top}>{name}</T>
        <Arrow x1={x} y1={80 + top} x2={rx + (x - rx) * .12} y2={142 + top} color={yes ? ink.edge : '#77736b'} dashed={!yes} />
        {!yes && <Cut x={x + (rx + (x - rx) * .12 - x) * .42} y={80 + 62 * .42 + top} />}</g>;
    })}
    <circle cx={rx} cy={160 + top} r={15} fill="none" stroke="#fff" strokeWidth={2} /><T x={rx} y={164.5 + top}>{receiver}</T><T x={rx + 24} y={170 + top} anchor="start" color={ink.muted}>receiver</T>
    {output && <T x={rx} y={200 + top}>output {vec(output, 4)}</T>}
  </Drawing>;
}

export function PaddingDrawing() {
  return <Drawing id="padding" label="The dummy donor column is crossed out for every receiver; the dummy receiver's output is crossed out before the mean" height={172}>
    <T x={153} y={14} color={ink.muted}>donors read by each row</T><T x={299} y={14} color={ink.muted}>output</T>
    <Grid x={72} y={40} cw={54} ch={30} values={[['read', 'read', ''], ['read', 'read', ''], ['read', 'read', '']]} rows={['real 1', 'real 2', 'dummy']} columns={['real 1', 'real 2', 'dummy']} />
    {[0, 1, 2].map(i => <g key={i}><Cut x={207} y={55 + i * 30} /><Arrow x1={240} y1={55 + i * 30} x2={266} y2={55 + i * 30} />
      <rect x={272} y={40 + i * 30} width={50} height={30} fill="none" stroke={i < 2 ? ink.computed : ink.faint} strokeDasharray={i < 2 ? undefined : '4 4'} />{i < 2 ? <T x={297} y={59.5 + i * 30}>keep</T> : <Cut x={297} y={115} />}</g>)}
    <path d="M324,55 H334 V158 H262 M324,85 H334" fill="none" stroke={ink.edge} strokeWidth={1.4} /><polygon points="255,158 263,154 263,162" fill={ink.edge} />
    <T x={246} y={162.5} anchor="end">mean of the two real outputs</T>
  </Drawing>;
}

export function HeadDrawing({ one, two, inputs, map }) {
  const values = two.projected.value, weights = two.headReads.map(head => head[0].weights);
  return <Drawing id="heads" label="One head mixes both value coordinates with one set of weights; two heads mix one coordinate each with their own weights, then their results are joined and pass through the output map" height={520}>
    <T x={60} y={14} color={ink.input}>inputs</T><T x={170} y={14} color={ink.param}>value map</T><T x={290} y={14} color={ink.computed}>values</T>
    <Grid x={22} y={22} cw={38} values={inputs} role="input" rows={['A', 'B']} /><Arrow x1={103} y1={46} x2={126} y2={46} />
    <Grid x={132} y={22} cw={38} values={map} role="param" /><Arrow x1={212} y1={46} x2={234} y2={46} />
    <Grid x={252} y={22} cw={38} values={values} rows={['A', 'B']} />
    <T x={4} y={98} anchor="start">one head: one set of weights</T>
    <Grid x={22} y={124} cw={62} values={[one.headReads[0][0].weights]} columns={['A', 'B']} /><Arrow x1={152} y1={136} x2={186} y2={136} />
    <Grid x={196} y={124} cw={66} values={[one.output[0]]} /><T x={262} y={118} color={ink.muted}>A's mixture</T>
    <T x={4} y={178} anchor="start">two heads: each has its own weights</T>
    {[0, 1].map(head => {
      const x = 16 + head * 172, c = x + 66;
      return <g key={head}>
        <T x={c} y={201} color={head ? ink.second : ink.computed}>head {head + 1}</T>
        <T x={c} y={219} color={ink.muted}>weights of A, B</T><Grid x={x} y={225} cw={66} values={[weights[head]]} colors={Array(2).fill(head ? ink.second : ink.computed)} />
        <T x={c} y={267} color={ink.muted}>× values</T><Grid x={x} y={273} cw={66} values={[values.map(row => row[head])]} colors={Array(2).fill(head ? ink.second : ink.computed)} />
        <Arrow x1={c} y1={301} x2={c} y2={319} />
        <Grid x={c - 33} y={324} cw={66} values={[[two.merged[0][head]]]} colors={[head ? ink.second : ink.computed]} />
        <Arrow x1={c} y1={352} x2={137 + head * 66} y2={374} />
      </g>;
    })}
    <T x={96} y={397} anchor="end" color={ink.muted}>joined</T><Grid x={104} y={380} cw={66} values={[two.merged[0]]} colors={[ink.computed, ink.second]} />
    <Arrow x1={170} y1={408} x2={170} y2={424} />
    <Grid x={136} y={430} cw={34} ch={22} values={[[1, 0], [0, 1]]} role="param" /><T x={212} y={456} anchor="start" color={ink.param}>output map W<Sub>O</Sub></T>
    <Arrow x1={170} y1={477} x2={170} y2={487} head={6} />
    <Grid x={104} y={492} cw={66} values={[two.output[0]]} /><T x={96} y={509} anchor="end" color={ink.muted}>output</T>
  </Drawing>;
}

/** One position-by-feature table is cut into head tables and joined again. */
export function SplitDrawing() {
  const pair = [ink.computed, ink.second], eight = [...Array(4).fill(pair[0]), ...Array(4).fill(pair[1])],
    cells = (from, count, mark = '') => ['A', 'B', 'C'].map(p => Array.from({ length: count }, (_, j) => `${p}${from + j}${mark}`));
  return <Drawing id="split-merge" label="A table of three positions by eight features is cut into two tables of three by four, each head mixes its own table, and the results are joined in the same feature order" height={366}>
    <T x={4} y={14} anchor="start">3 positions × 8 features</T>
    <Grid x={40} y={24} cw={36} ch={22} values={cells(1, 8)} colors={eight} rows={['A', 'B', 'C']} />
    <Arrow x1={112} y1={94} x2={96} y2={116} /><Arrow x1={256} y1={94} x2={262} y2={116} /><T x={184} y={110} color={ink.muted}>cut</T>
    {[0, 1].map(head => <g key={head}><T x={96 + head * 166} y={133} color={pair[head]}>head {head + 1}: 3 × 4</T>
      <Grid x={26 + head * 170} y={142} cw={35} ch={22} values={cells(1 + 4 * head, 4)} colors={Array(4).fill(pair[head])} rows={['A', 'B', 'C']} />
      <Arrow x1={96 + head * 166} y1={212} x2={head ? 256 : 112} y2={262} /></g>)}
    <T x={184} y={229} color={ink.muted}>each head</T><T x={184} y={246} color={ink.muted}>mixes rows</T>
    <T x={4} y={280} anchor="start">joined: 3 × 8 again, ′ marks mixed values</T>
    <Grid x={40} y={290} cw={36} ch={22} values={cells(1, 8, '′')} colors={eight} rows={['A', 'B', 'C']} />
  </Drawing>;
}

export function PipelineDrawing() {
  const path = [[.05, .05], [.07, .3], [.25, .7], [.55, .9], [.8, .8], [.95, .4]],
    blank = (n, m) => Array.from({ length: n }, () => Array(m).fill('')), note = (y, a, b) => <g><T x={172} y={y} anchor="start">{a}</T>{b && <T x={172} y={y + 17} anchor="start" color={ink.muted}>{b}</T>}</g>;
  return <Drawing id="pipeline" label="Recorded points pass through one shared map, two attention heads and an added copy of the features; their mean gives fifteen class scores" height={452}>
    <polyline points={path.map(([x, y]) => `${46 + 88 * x},${62 - 54 * y}`).join(' ')} fill="none" stroke={ink.edge} />{path.map(([x, y], i) => <circle key={i} cx={46 + 88 * x} cy={62 - 54 * y} r={3.5} fill={ink.input} />)}
    {note(28, 'recorded movement', '45 points in order')}
    <Arrow x1={90} y1={70} x2={90} y2={86} />
    <Grid x={66} y={92} cw={24} ch={14} values={blank(3, 2)} role="input" />{note(108, '45 × 2', 'coordinates x, y')}
    <Arrow x1={90} y1={140} x2={90} y2={164} /><T x={172} y={157} anchor="start" color={ink.param}>same map, then tanh</T>
    <Grid x={34} y={170} cw={14} ch={14} values={blank(3, 8)} />{note(186, '45 × 24', 'point features')}
    <Arrow x1={90} y1={218} x2={90} y2={242} /><T x={172} y={235} anchor="start" color={ink.param}>two attention heads</T>
    <Grid x={34} y={248} cw={14} ch={14} values={blank(3, 8)} />{note(264, '45 × 24', 'mixed features')}
    <path d="M32,191 H14 V320 H70" fill="none" stroke={ink.edge} strokeWidth={1.4} /><polygon points="77,320 69,316 69,324" fill={ink.edge} />
    <Arrow x1={90} y1={292} x2={90} y2={307} /><circle cx={90} cy={320} r={12} fill="none" stroke={ink.text} /><path d="M84,320 H96 M90,314 V326" stroke={ink.text} strokeWidth={1.6} />
    <T x={172} y={324.5} anchor="start">add the features back</T>
    <Arrow x1={90} y1={334} x2={90} y2={348} /><Grid x={34} y={352} cw={14} ch={14} values={blank(1, 8)} />{note(357, 'mean over points', '24 features')}
    <Arrow x1={90} y1={370} x2={90} y2={404} /><T x={172} y={397} anchor="start" color={ink.param}>learned class map</T>
    <Grid x={22} y={410} cw={9} ch={14} values={blank(1, 15)} />{note(422, '15 class scores')}
    <T x={4} y={446} anchor="start" color={ink.muted}>grids are sketches, not drawn to size</T>
  </Drawing>;
}

export function PermutationDrawing() {
  const abc = names.slice(0, 3), back = [...abc].reverse(), before = reads().map(r => r.weights),
    after = reads([...example.queries].reverse(), [...example.keys].reverse(), [...example.values].reverse()).map(r => r.weights);
  return <Drawing id="permutation" label="Reversing the positions reverses both the rows and the columns of the weights; the weight from C to B keeps its value" height={140}>
    <T x={82} y={14}>order A, B, C</T><T x={268} y={14}>order C, B, A</T>
    <Grid x={17} y={42} cw={43} values={before} digits={3} rows={abc} columns={abc} marked={[[1, 2]]} />
    <Arrow x1={152} y1={78} x2={180} y2={78} />
    <Grid x={206} y={42} cw={43} values={after} digits={3} rows={back} columns={back} marked={[[1, 0]]} />
    <T x={4} y={132} anchor="start" color={ink.muted}>outlined: B reading C, 0.401 both times</T>
  </Drawing>;
}

export function RankDrawing() {
  const p = 1 / (1 + Math.E);
  return <Drawing id="rank" label="A score grid of rank one becomes a weight grid of rank two after row softmax" height={84}>
    <T x={60} y={14}>scores: rank 1</T><T x={278} y={14}>weights: rank 2</T>
    <Grid x={10} y={26} cw={50} values={[[0, 0], [0, 1]]} /><T x={164} y={40} color={ink.muted}>row softmax</T><Arrow x1={128} y1={52} x2={202} y2={52} />
    <Grid x={218} y={26} cw={60} values={[[.5, .5], [p, 1 - p]]} />
  </Drawing>;
}

/** kind: 'probability' or 'derivative' against the scaled gap, or the 'entropy' ceiling against the donor count. */
export function CurveDrawing({ kind, gap = 0 }) {
  const entropy = kind === 'entropy', derivative = kind === 'derivative', x0 = 52, x1 = 326, y0 = 168, y1 = 32,
    from = entropy ? 1 : -8, to = entropy ? 17 : 8, top = entropy ? 3 : derivative ? .25 : 1,
    height = x => entropy ? Math.log(x) : derivative ? Math.exp(-x) / (1 + Math.exp(-x)) ** 2 : 1 / (1 + Math.exp(-x)),
    px = x => x0 + (x - from) / (to - from) * (x1 - x0), py = y => y0 - y / top * (y0 - y1),
    curve = Array.from({ length: 121 }, (_, i) => from + (to - from) * i / 120);
  return <Drawing small={!entropy} id={`curve-${kind}`} label={entropy ? 'Largest possible entropy against the number of legal donors' : `${derivative ? 'Slope of the probability' : 'First donor probability'} against the scaled score gap`} height={216}>
    <T x={4} y={14} anchor="start">{entropy ? 'largest entropy (nats)' : derivative ? 'slope of that probability' : 'first donor’s probability'}</T>
    <path d={`M${x0},${y1 - 6} V${y0} H${x1 + 6}`} fill="none" stroke={ink.edge} />
    {(entropy ? [1, 5, 9, 13, 17] : [-8, -4, 0, 4, 8]).map(x => <g key={x}><line x1={px(x)} x2={px(x)} y1={y0} y2={y0 + 5} stroke={ink.edge} /><T x={px(x)} y={y0 + 22} color={ink.muted}>{num(x)}</T></g>)}
    {(entropy ? [0, 1, 2, 3] : [0, top / 2, top]).map(y => <g key={y}><line x1={x0 - 5} x2={x0} y1={py(y)} y2={py(y)} stroke={ink.edge} /><T x={x0 - 8} y={py(y) + 4.5} anchor="end" color={ink.muted}>{num(y, 3)}</T></g>)}
    <polyline points={curve.map(x => `${px(x)},${py(height(x))}`).join(' ')} fill="none" stroke={derivative ? ink.second : ink.computed} strokeWidth={2.2} />
    {!entropy && Math.abs(gap) <= 8 && <circle cx={px(gap)} cy={py(height(gap))} r={7} fill="none" stroke="#fff" strokeWidth={2} />}
    <T x={186} y={y0 + 42} color={ink.muted}>{entropy ? 'number of legal donors' : 'scaled score gap'}</T>
  </Drawing>;
}

export function GradientDrawing() {
  return <><Drawing id="gradient" label="Forward, two weighted values are added into the mixture 3; backward, the derivative 1 divides into value and score derivatives for each donor" height={312}>
    <T x={4} y={14} anchor="start" color={ink.muted}>forward: mix the values</T>
    {[['0', '0.25'], ['4', '0.75']].map(([value, weight], i) => <g key={i}><T x={80 + 180 * i} y={40}>value {value}</T><T x={80 + 180 * i} y={57} color={ink.computed}>× weight {weight}</T><Arrow x1={80 + 180 * i} y1={65} x2={i ? 187 : 153} y2={92} /></g>)}
    <circle cx={170} cy={97} r={15} fill="none" stroke={ink.text} /><T x={170} y={101.5}>Σ</T><T x={170} y={130}>mixture 3</T>
    <T x={4} y={164} anchor="start" color={ink.muted}>backward: share out the derivative</T>
    <T x={170} y={188} color={ink.backward}>derivative 1 at the mixture</T>
    {[['0.25', '0', '−0.75'], ['0.75', '4', '0.75']].map(([weight, value, score], i) => <g key={i}><Arrow x1={i ? 200 : 140} y1={196} x2={i ? 256 : 84} y2={219} color={ink.backward} dashed />
      <rect x={3 + 171 * i} y={224} width={163} height={82} rx={4} fill="none" stroke={ink.backward} />
      {[`value: 1 × ${weight}`, `= ${weight}`, `score: ${weight} × (${value}−3)`, `= ${score}`].map((line, k) => <T key={k} x={84.5 + 171 * i} y={243 + 18 * k} color={k % 2 ? ink.backward : ink.text}>{line}</T>)}</g>)}
  </Drawing><Key items={[[ink.edge, 'forward values'], [ink.backward, 'derivatives going back', true]]} /></>;
}

export function CopyDrawing() {
  const sub = '₀₁₂₃₄₅₆₇';
  const row = (y, color, first) => [...sub].map((s, i) => {
    const given = first && i === 0;
    return <g key={i}><rect x={8 + i * 41} y={y} width={37} height={26} fill="none" stroke={given ? ink.edge : color} strokeDasharray={given ? '4 3' : undefined} strokeWidth={1.6} /><T x={26.5 + i * 41} y={y + 18}>s{s}</T></g>;
  });
  return <Drawing id="copy-targets" label="Seventeen tokens: the first is given, then seven new random targets, one separator target and eight copied targets" height={206}>
    <T x={4} y={14} anchor="start" color={ink.muted}>positions 0 to 7</T>{row(22, ink.input, true)}
    <T x={26.5} y={66} color={ink.muted}>given</T><T x={70} y={66} anchor="start" color={ink.input}>7 new random targets</T>
    <rect x={8} y={82} width={44} height={26} fill="none" stroke={ink.param} strokeWidth={1.6} /><T x={30} y={100}>SEP</T><T x={70} y={100} anchor="start" color={ink.param}>position 8: 1 separator target</T>
    <T x={4} y={133} anchor="start" color={ink.muted}>positions 9 to 16</T>{row(141, ink.computed)}
    <T x={8} y={186} anchor="start" color={ink.computed}>8 copied targets, below their originals</T>
  </Drawing>;
}

export function StorageDrawing({ heads, length, matrix, cache }) {
  return <Drawing id="storage" label="Attention weights form a square of positions by positions; the cache keeps one row of keys and values per position" height={232}>
    <T x={78} y={14}>weights, one head</T><T x={78} y={31} color={ink.muted}>{length} × {length}</T>
    <T x={259} y={14}>cache, one layer</T><T x={259} y={31} color={ink.muted}>{length} rows</T>
    {Array.from({ length: 8 }, (_, i) => <g key={i} fill="none" stroke={ink.computed}>{Array.from({ length: 8 }, (_, j) => <rect key={j} x={10 + j * 17} y={42 + i * 17} width={17} height={17} />)}<rect x={186} y={42 + i * 17} width={68} height={17} /><rect x={264} y={42 + i * 17} width={68} height={17} /></g>)}
    <T x={220} y={196} color={ink.muted}>keys</T><T x={298} y={196} color={ink.muted}>values</T>
    <T x={78} y={207}>{heads} heads:</T><T x={78} y={225} color={ink.computed}>{matrix}</T><T x={259} y={225} color={ink.computed}>12 layers: {cache}</T>
  </Drawing>;
}

export function BlocksDrawing() {
  return <Drawing id="blocks" label="Three donor masses and weighted values are added into two block totals, then one overall total, and divided once" height={262}>
    {[[1, 1, 1], [2, 3, 6], [4, 6, 24]].map(([mass, value, product], i) => {
      const x = 58 + 112 * i;
      return <g key={i}><T x={x} y={14}>donor {i + 1}</T>{Array.from({ length: mass }, (_, k) => <rect key={k} x={x - 7 * mass + 14 * k + 1} y={22} width={12} height={12} fill={ink.computed} />)}
        <T x={x} y={52}>mass {mass}</T><T x={x} y={69}>× value {value}</T><T x={x} y={86} color={ink.computed}>= {product}</T><Arrow x1={x} y1={93} x2={[104, 124, 282][i]} y2={115} /></g>;
    })}
    <T x={114} y={131} color={ink.muted}>block 1</T><T x={114} y={148}>mass 1 + 2 = 3</T><T x={114} y={165}>sum 1 + 6 = 7</T>
    <T x={282} y={131} color={ink.muted}>block 2</T><T x={282} y={148}>mass 4</T><T x={282} y={165}>sum 24</T>
    <Arrow x1={114} y1={173} x2={152} y2={195} /><Arrow x1={282} y1={173} x2={196} y2={195} />
    <T x={170} y={212}>total mass 3 + 4 = 7</T><T x={170} y={229}>total sum 7 + 24 = 31</T><T x={170} y={252} color={ink.computed}>mixture 31 ÷ 7 = 4.4286</T>
  </Drawing>;
}

/** Signed contributions of three donors under two fixed rows of weights. */
export function ContributionsDrawing({ result, values }) {
  const rows = [['A', result.first, result.contributionsA, result.outputA], ['B', result.second, result.contributionsB, result.outputB]], zero = 208, unit = 15;
  return <Drawing id="contributions" label="Weight times value for three donors under two weight rows, with the sum of each row" height={252}>
    {rows.map(([name, weights, products, total], r) => {
      const y = 14 + r * 128;
      return <g key={name}><T x={4} y={y} anchor="start">row {name}</T>
        <line x1={zero} x2={zero} y1={y + 6} y2={y + 106} stroke={ink.edge} />
        {[...products, total].map((v, i) => <g key={i}><T x={4} y={y + 24 + i * 25} anchor="start" color={i === 3 ? ink.text : ink.muted}>{i === 3 ? 'sum' : `${num(weights[i], 2)}×${num(values[i], 2)}`}</T>
          <rect x={v < 0 ? zero + v * unit : zero} y={y + 12 + i * 25} width={Math.abs(v) * unit} height={15} fill={i === 3 ? 'none' : ink.computed} stroke={i === 3 ? '#fff' : 'none'} strokeWidth={1.6} />
          <T x={336} y={y + 24 + i * 25} anchor="end">{num(v, 3)}</T></g>)}</g>;
    })}
  </Drawing>;
}

/** One head on the recorded movement: every donor point sized by its weight, and the same weights as bars in visit order.
 * The data uses image coordinates, so y grows downwards here too. */
export function MovementDrawing({ points, weights, reader, head }) {
  const x0 = 38, y0 = 46, scale = 738, left = .325, top = .185, w = 288, h = 140,
    px = x => x0 + (x - left) * scale, py = y => y0 + (y - top) * scale, largest = Math.max(...weights), at = weights.indexOf(largest),
    radius = v => 10 * Math.sqrt(v / largest), dots = points.map(p => [px(p[0]), py(p[1])]),
    segments = dots.slice(1).map((d, i) => [...dots[i], ...d]).filter(s => Math.hypot(s[0] - s[2], s[1] - s[3]) > .5),
    discs = [...dots.map((d, i) => [...d, Math.max(2, radius(weights[i]))]), [...dots[reader], 14]], boxes = [],
    ends = [['start', dots[0]], ['end', dots[44]]].map(([name, [x, y]]) => {
      const spot = placeLabel({ x, y, w: 8 * name.length, lines: segments, discs, boxes, bounds: [x0 + 3, y0 + 3, x0 + w - 3, y0 + h - 3], radii: [17, 22, 28, 36, 46, 58, 72, 90] });
      if (spot) boxes.push(spot.box);
      return spot && <T key={name} x={spot.x} y={spot.y}>{name}</T>;
    }), bar = w / 45, base = y0 + h + 100, color = head ? ink.second : ink.computed;
  return <Drawing id={`movement-head-${head + 1}`} small label={`Head ${head + 1}: donor weights read by point ${reader + 1}; the largest, ${num(largest, 3)}, goes to point ${at + 1}`} height={base + 34}>
    <T x={4} y={14} anchor="start" color={color}>head {head + 1}, read by point {reader + 1}</T>
    <T x={4} y={32} anchor="start" color={ink.muted}>largest weight {num(largest, 3)}, point {at + 1}</T>
    <path d={`M${x0},${y0} V${y0 + h} H${x0 + w}`} fill="none" stroke={ink.edge} />
    {[.4, .5, .6, .7].map(v => <g key={v}><line x1={px(v)} x2={px(v)} y1={y0 + h} y2={y0 + h + 5} stroke={ink.edge} /><T x={px(v)} y={y0 + h + 19} color={ink.muted}>{v}</T></g>)}
    {[.2, .3].map(v => <g key={v}><line x1={x0 - 5} x2={x0} y1={py(v)} y2={py(v)} stroke={ink.edge} /><T x={x0 - 8} y={py(v) + 4.5} anchor="end" color={ink.muted}>{v}</T></g>)}
    <T x={px(.65) - 9} y={y0 + h + 19}>x</T><Arrow x1={px(.65) - 1} x2={px(.65) + 15} y1={y0 + h + 15} y2={y0 + h + 15} />
    <T x={22} y={py(.25) - 8}>y</T><Arrow x1={22} x2={22} y1={py(.25)} y2={py(.25) + 16} />
    <polyline points={dots.map(d => d.join(',')).join(' ')} fill="none" stroke={ink.edge} />
    {dots.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={radius(weights[i])} fill={color} fillOpacity=".55" /><circle cx={x} cy={y} r={1.6} fill={ink.text} /></g>)}
    <circle cx={dots[reader][0]} cy={dots[reader][1]} r={13} fill="none" stroke="#fff" strokeWidth={2} />{ends}
    {weights.map((v, i) => <rect key={i} x={x0 + i * bar + .8} y={base - 62 * v / largest} width={bar - 1.6} height={62 * v / largest} fill={color} />)}
    <line x1={x0} x2={x0 + w} y1={base} y2={base} stroke={ink.edge} /><T x={x0 - 6} y={base - 52} anchor="end" color={ink.muted}>{num(largest, 2)}</T><T x={x0 - 6} y={base + 4} anchor="end" color={ink.muted}>0</T>
    <polygon points={`${x0 + (reader + .5) * bar},${base + 2} ${x0 + (reader + .5) * bar - 5},${base + 11} ${x0 + (reader + .5) * bar + 5},${base + 11}`} fill="#fff" />
    {[1, 15, 30, 45].map(v => <T key={v} x={x0 + (v - .5) * bar} y={base + 27} color={ink.muted}>{v}</T>)}
  </Drawing>;
}

/** Fifteen class probabilities, with white marks at their values for the recorded movement alone. */
export function ClassDrawing({ probabilities, reference }) {
  const x0 = 38, base = 162, bar = 19.6, py = v => base - 120 * v;
  return <Drawing id="class-probabilities" label="Class probabilities with the dummy points, and white marks where they were without them" height={204}>
    <T x={4} y={14} anchor="start">class probability</T>
    <path d={`M${x0},36 V${base} H${x0 + 15 * bar + 2}`} fill="none" stroke={ink.edge} />
    {[0, .5, 1].map(v => <T key={v} x={x0 - 8} y={py(v) + 4.5} anchor="end" color={ink.muted}>{v}</T>)}
    {probabilities.map((p, i) => <g key={i}><rect x={x0 + i * bar + 3} y={py(p)} width={bar - 4} height={base - py(p)} fill={ink.computed} /><line x1={x0 + i * bar + 1} x2={x0 + (i + 1) * bar + 1} y1={py(reference[i])} y2={py(reference[i])} stroke="#fff" strokeWidth={2} /></g>)}
    {[1, 4, 5, 10, 15].map(c => <T key={c} x={x0 + (c - .5) * bar + 1} y={base + 18} color={ink.muted}>{c}</T>)}
    <T x={186} y={base + 37} color={ink.muted}>class number</T>
  </Drawing>;
}
