import { C, Canvas, Cells, Figure, Key, L, Node, R, T, ink, owners } from './RingAttentionFlowShared.jsx';

/* Fixed drawings of the ring-attention lesson. All coordinates are in a 236-unit column. */

const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
const add = (points, dx, dy = 0) => points.map(([x, y]) => [x + dx, y + dy]);

/* ------------------------------------------------------------ section 1 */

export function TileFigure() {
  const s = 13;
  return <Figure id="ring-score-tile"><Canvas label="Sixty-four query and key pairs form a square grid; only a two-by-two tile of scores is stored, beside the rows Q, K, V and O" height={166}>
    {() => <g>
      <T x={14} y={11} a="start" b c={ink.text}>score pairs</T><T x={142} y={11} a="start" b c={ink.text}>kept rows</T>
      {times(8, i => <g key={i}><T x={20.5 + i * s} y={27} c={ink.muted}>{i}</T><T x={4} y={41.5 + i * s} c={ink.muted}>{i}</T></g>)}
      {times(64, i => <R key={i} x={14 + (i % 8) * s} y={32 + Math.floor(i / 8) * s} w={s - 1.5} h={s - 1.5} r={0} sw={1} c={i % 8 < 2 && i < 16 ? ink.computed : ink.axis} fill={i % 8 < 2 && i < 16 ? ink.computed : 'none'} o={0.45} />)}
      <R x={12} y={30} w={2 * s + 2.5} h={2 * s + 2.5} c={ink.text} sw={2.4} r={0} />
      {['Q', 'K', 'V', 'O'].map((name, j) => <g key={name}><T x={149 + j * 25} y={27} c={ink.computed}>{name}</T>
        {times(16, i => <R key={i} x={142 + j * 25 + (i % 2) * 8} y={32 + Math.floor(i / 2) * s} w={6.6} h={s - 1.5} r={0} sw={1} c={ink.computed} fill={ink.computed} o={0.2} />)}</g>)}
      <T x={14} y={154} a="start">8 × 8 = 64</T><T x={142} y={154} a="start">8 rows each</T>
    </g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function OwnerReadFigure() {
  return <Figure id="ring-owner-read"><Canvas label="Owner 1 keeps queries 2 and 3, reads keys and values 0 and 1 that arrived from owner 0, and adds the result to its running result" height={166}>
    {() => <g>
      <T x={0} y={11} a="start" c={owners[1]}>stays: queries</T><T x={236} y={11} a="end" c={owners[0]}>arrives: K and V</T>
      <Cells x={0} y={18} w={30} rows={[['q₂', 'q₃']]} c={owners[1]} text={owners[1]} />
      <Cells x={176} y={18} w={30} rows={[['k₀', 'k₁'], ['v₀', 'v₁']]} c={owners[0]} text={owners[0]} />
      <L p={[[30, 37], [30, 84], [98, 84]]} c={owners[1]} /><L p={[[206, 55], [206, 84], [138, 84]]} c={owners[0]} />
      <C x={118} y={84} r={18} c={ink.computed} /><T x={118} y={87.6} c={ink.text}>read</T>
      <L p={[[118, 103], [118, 124]]} c={ink.computed} />
      <R x={30} y={126} w={176} h={22} c={ink.computed} fill={ink.fill} /><T x={118} y={140.6} c={ink.text}>running result, 2 rows</T>
    </g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 4 */

export function LocalMaskFigure() {
  const grid = (x, title, ok) => <g>
    <T x={x} y={11} a="start" b c={ink.text}>{title}</T>
    <T x={x + 39} y={29} c={ink.muted}>0</T><T x={x + 65} y={29} c={ink.muted}>1</T>
    {times(4, i => { const r = Math.floor(i / 2), c = i % 2, on = ok(r, c), a = x + 26 + c * 26, b = 35 + r * 26; return <g key={i}>
      <R x={a} y={b} w={24} h={24} c={on ? ink.computed : ink.backward} fill={on ? ink.computed : 'none'} o={0.35} r={0} />
      {!on && <><L plain p={[[a + 7, b + 7], [a + 17, b + 17]]} c={ink.backward} sw={2.2} /><L plain p={[[a + 17, b + 7], [a + 7, b + 17]]} c={ink.backward} sw={2.2} /></>}
    </g>; })}
    <T x={x + 12} y={50.6} c={ink.muted}>4</T><T x={x + 12} y={76.6} c={ink.muted}>5</T>
  </g>;
  return <Figure id="ring-local-mask"><Canvas label="Queries 4 and 5 meet keys 0 and 1. Comparing positions allows all four pairs. A fresh triangle wrongly forbids query 4 to read key 1" height={92}>
    {() => <g>{grid(0, 'by position', () => true)}{grid(126, 'new triangle', (r, c) => c <= r)}</g>}
  </Canvas><Key items={[{ name: 'allowed pair', shape: 'square', c: ink.computed }, { name: 'forbidden pair', shape: 'cross', c: ink.backward }]} /></Figure>;
}

export function RotaryFigure() {
  const dial = (x, title, q, k) => <g>
    <T x={x} y={11} b c={ink.text}>{title}</T>
    <C x={x} y={66} r={44} c={ink.axis} fill="none" sw={1} />
    <L p={[[x, 66], [x + 42 * Math.cos(q), 66 - 42 * Math.sin(q)]]} c={ink.computed} sw={2.2} />
    <L p={[[x, 66], [x + 42 * Math.cos(k), 66 - 42 * Math.sin(k)]]} c={ink.param} sw={2.2} />
    <T x={x} y={128}>q {q}, k {k}</T><T x={x} y={144}>cos {Math.abs(q - k)} = {Math.cos(q - k).toFixed(3).replace('-', '−')}</T>
  </g>;
  return <Figure id="ring-rotary"><Canvas label="With positions 5 and 1 the two arrows are 4 radians apart; restarting the positions at 0 and 1 puts them 1 radian apart" height={150}>
    {() => <g>{dial(56, 'document', 5, 1)}{dial(180, 'restarted', 0, 1)}</g>}
  </Canvas><Key items={[{ name: 'query angle', line: true, c: ink.computed }, { name: 'key angle', line: true, c: ink.param }]} /></Figure>;
}

export function TargetFigure() {
  const at = i => 4 + i * 38.6, w = 35, mid = i => at(i) + w / 2;
  const row = (y, values, name, lost = -1) => <g><T x={4} y={y - 6} a="start">{name}</T>
    {values.map((v, i) => <Cells key={i} x={at(i)} y={y} w={w} rows={[[v]]} c={i === lost ? ink.backward : v === 'none' ? ink.axis : ink.computed} text={i === lost ? ink.backward : v === 'none' ? ink.muted : ink.text} sw={i === lost ? 2.6 : 1.4} />)}</g>;
  return <Figure id="ring-targets"><Canvas label="Each token points to the next one: 10 to 11, 11 to 12, 12 to 13 across the owner boundary, 13 to 14 and 14 to 15. Token 15 has no arrow" height={158}>
    {() => <g>
      <T x={4} y={11} a="start" c={owners[0]}>owner 0</T><T x={at(5) + w} y={11} a="end" c={owners[1]}>owner 1</T>
      {times(5, i => <L key={i} p={[[mid(i) + 5, 42], [mid(i) + 5, 26], [mid(i + 1) - 5, 26], [mid(i + 1) - 5, 42]]} c={i === 2 ? ink.text : ink.line} sw={i === 2 ? 3 : 1.6} />)}
      {times(6, i => <Cells key={i} x={at(i)} y={44} w={w} rows={[[String(10 + i)]]} c={owners[i < 3 ? 0 : 1]} text={owners[i < 3 ? 0 : 1]} />)}
      {row(86, ['11', '12', '13', '14', '15', 'none'], 'targets set first')}
      {row(130, ['11', '12', 'none', '14', '15', 'none'], 'split first, then shifted', 2)}
    </g>}
  </Canvas><Key items={[{ name: 'next token', line: true, c: ink.line }, { name: 'next token stored by the other owner', line: true, c: ink.text }, { name: 'lost target', shape: 'square', c: ink.backward, hollow: true }]} /></Figure>;
}

export function LossFigure() {
  const base = 102, u = 14, heights = [2, 2, 2, 6];
  return <Figure id="ring-loss-mean"><Canvas label="Owner 0 has three targets with loss 2 and owner 1 has one with loss 6. Their mean is 3; averaging the two owner means gives 4" height={122}>
    {() => <g>
      <L plain p={[[4, base], [232, base]]} c={ink.axis} />
      {heights.map((v, i) => <g key={i}><R x={12 + i * 34 + (i === 3 ? 16 : 0)} y={base - v * u} w={26} h={v * u} r={0} c={owners[i < 3 ? 0 : 1]} fill={owners[i < 3 ? 0 : 1]} o={0.35} /><T x={25 + i * 34 + (i === 3 ? 16 : 0)} y={base - v * u - 5}>{v}</T></g>)}
      <L plain p={[[170, base - 3 * u], [186, base - 3 * u]]} c={ink.computed} sw={3} /><T x={190} y={base - 3 * u + 3.6} a="start" c={ink.computed}>mean 3</T>
      <L plain p={[[170, base - 4 * u], [186, base - 4 * u]]} c={ink.backward} sw={3} dash="4 3" /><T x={190} y={base - 4 * u + 3.6} a="start" c={ink.backward}>not 4</T>
      <T x={59} y={base + 14} c={owners[0]}>owner 0</T><T x={143} y={base + 14} c={owners[1]}>owner 1</T>
    </g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function TileCostFigure() {
  return <Figure id="ring-tile-cost"><Canvas label="A four-by-four triangle of ten allowed cells costs ten cells with tiles of one, twelve with tiles of two and sixteen with one tile of four" height={108}>
    {() => <g>{[1, 2, 4].map((t, p) => { const x = p * 86, n = 4 / t; let cost = 0; const run = times(n * n, i => { const r = Math.floor(i / n), c = i % n, on = c <= r; if (on) cost += t * t; return on; }); return <g key={t}>
      <T x={x + 32} y={11} b c={ink.text}>{t} × {t}</T>
      {times(16, i => { const r = Math.floor(i / 4), c = i % 4; return <R key={i} x={x + c * 16} y={20 + r * 16} w={16} h={16} r={0} sw={0.8} c={ink.axis} fill={c <= r ? ink.computed : 'none'} o={0.4} />; })}
      {run.map((on, i) => on && <R key={i} x={x + (i % n) * t * 16} y={20 + Math.floor(i / n) * t * 16} w={t * 16} h={t * 16} r={0} sw={2.2} c={ink.param} />)}
      <T x={x + 32} y={101}>{cost} cells</T>
    </g>; })}</g>}
  </Canvas><Key items={[{ name: 'allowed pair', shape: 'square', c: ink.computed }, { name: 'tile that has to run', shape: 'square', c: ink.param, hollow: true }]} /></Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function TokenBudgetFigure() {
  const s = 7.5;
  const grids = (y, count, length) => times(count, g => <g key={g}>{times(length * length, i => <R key={i} x={g * (length * s + 10) + (i % length) * s} y={y + Math.floor(i / length) * s} w={s - 1} h={s - 1} r={0} sw={0.8} c={ink.computed} fill={ink.computed} o={0.3} />)}</g>);
  return <Figure id="ring-token-budget"><Canvas label="Sixteen tokens as four sequences of four make 64 pairs; as two sequences of eight they make 128 pairs" height={148}>
    {() => <g><T x={0} y={11} a="start">4 sequences of 4: 64 pairs</T>{grids(18, 4, 4)}
      <T x={0} y={72} a="start">2 sequences of 8: 128 pairs</T>{grids(79, 2, 8)}</g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function KvHeadFigure() {
  return <Figure id="ring-kv-heads"><Canvas label="Eight query heads split evenly over four owners. The two key/value heads reach only owners 0 and 1; owners 2 and 3 get none" height={104}>
    {() => <g>{times(4, i => { const x = i * 60 + 1; return <g key={i}><T x={x + 27} y={11} c={owners[i]}>owner {i}</T>
      <Cells x={x} y={20} w={27} rows={[[`Q${2 * i}`, `Q${2 * i + 1}`]]} c={owners[i]} text={owners[i]} />
      {i < 2 ? <Cells x={x} y={56} w={54} rows={[[`KV${i}`]]} c={owners[i]} text={owners[i]} /> : <Cells x={x} y={56} w={54} rows={[['none']]} c={ink.axis} text={ink.muted} dash="4 3" />}
    </g>; })}<T x={118} y={96}>8 query heads, 2 KV heads</T></g>}
  </Canvas></Figure>;
}

export function HierarchyFigure() {
  return <Figure id="ring-two-levels"><Canvas label="Inside each machine two owners exchange head slices. Between the machines, matching owners pass key and value blocks in both directions" height={196}>
    {() => <g>{[0, 1].map(m => <g key={m}>
      <R x={1} y={m * 124 + 1} w={234} h={62} c={ink.axis} r={4} /><T x={118} y={m * 124 + 58} c={ink.muted}>machine {m}</T>
      {[0, 1].map(j => <Node key={j} x={48 + j * 140} y={m * 124 + 38} r={15} c={owners[2 * m + j]}>{2 * m + j}</Node>)}
      <L p={[[65, m * 124 + 33], [171, m * 124 + 33]]} c={ink.computed} /><L p={[[171, m * 124 + 44], [65, m * 124 + 44]]} c={ink.computed} />
      </g>)}
      <T x={118} y={22} c={ink.computed}>heads</T><T x={118} y={146} c={ink.computed}>heads</T>
      {[0, 1].map(j => <g key={j}><L p={add([[42, 54], [42, 146]], j * 140)} c={ink.param} /><L p={add([[54, 146], [54, 54]], j * 140)} c={ink.param} /></g>)}
      <T x={118} y={97.6} c={ink.param}>K, V blocks</T>
    </g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 10: shapes drawn to scale */

/** 45 rows by `channels`; `at` marks one point's row. */
function Block({ x, y, channels, label, c = ink.computed, rows = 45, at = 22, unit = 2, row = 1.4, size = `${rows} × ${channels}` }) {
  const w = channels * unit, h = rows * row;
  return <g>{label && <T x={x} y={y - 5} a="start">{label}</T>}<R x={x} y={y} w={w} h={h} c={c} fill={c} o={0.22} r={0} />
    {rows === 45 && at >= 0 && <L plain p={[[x, y + (at + 0.5) * row], [x + w, y + (at + 0.5) * row]]} c={ink.text} sw={2.2} />}
    <T x={x} y={y + h + 12} a="start" c={ink.muted}>{size}</T></g>;
}

export function StemFigure() {
  return <Figure id="ring-stem-shapes"><Canvas label="45 rows of two coordinates pass through a learned map and tanh, giving 45 rows of 24 features" height={106}>
    {() => <g>
      <Block x={4} y={22} channels={2} unit={5} label="points" c={ink.input} />
      <L p={[[17, 53.5], [58, 53.5]]} /><R x={60} y={40} w={74} h={27} c={ink.param} fill={ink.fill} /><T x={97} y={57} c={ink.param}>map, tanh</T>
      <L p={[[136, 53.5], [178, 53.5]]} /><Block x={180} y={22} channels={24} label="features" />
    </g>}
  </Canvas></Figure>;
}

export function HeadsFigure() {
  return <Figure id="ring-head-shapes"><Canvas label="The 45 by 24 features go through three learned maps. Queries, keys and values each split into two heads of 12 channels" height={250}>
    {() => <g>
      <Block x={2} y={90} channels={24} label="features" />
      {['queries', 'keys', 'values'].map((name, i) => { const y = 18 + i * 80; return <g key={name}>
        <L p={[[52, 121.5], [68, 121.5], [68, y + 25], [84, y + 25]]} c={ink.param} /><R x={86} y={y + 14} w={34} h={22} c={ink.param} fill={ink.fill} /><T x={103} y={y + 28.6} c={ink.param}>map</T>
        <L p={[[122, y + 25], [138, y + 25]]} />
        {[0, 1].map(h => <g key={h}><Block x={141 + h * 50} y={y} channels={12} unit={3} row={1.1} c={ink.computed} size="45 × 12" /></g>)}
        <T x={141} y={y - 5} a="start">{name}</T></g>; })}
    </g>}
  </Canvas></Figure>;
}

export function JoinFigure() {
  return <Figure id="ring-join-shapes"><Canvas label="Two 45 by 12 reads sit side by side as 45 by 24, pass one learned output map, and the saved features are added" height={196}>
    {() => <g>
      <Block x={2} y={20} channels={12} label="head 0" /><Block x={58} y={20} channels={12} label="head 1" />
      <L p={[[84, 51.5], [108, 51.5]]} /><Block x={112} y={20} channels={24} label="joined" />
      <L p={[[162, 51.5], [184, 51.5]]} /><R x={186} y={40} w={42} h={23} c={ink.param} fill={ink.fill} /><T x={207} y={55.2} c={ink.param}>map</T>
      <L p={[[207, 64], [207, 138], [148, 138]]} />
      <Block x={2} y={116} channels={24} label="saved features" row={1.1} /><L p={[[52, 138], [124, 138]]} c={ink.computed} />
      <Node x={136} y={138} r={10}>+</Node><L p={[[136, 149], [136, 168], [156, 168]]} /><T x={160} y={171.6} a="start" c={ink.text}>45 × 24</T>
    </g>}
  </Canvas></Figure>;
}

export function PoolFigure() {
  return <Figure id="ring-pool-shapes"><Canvas label="The 45 rows are averaged into one row of 24 channels, and a learned map turns it into 15 class scores" height={100}>
    {() => <g>
      <Block x={2} y={18} channels={24} at={-1} rows={45} label="" />
      <L p={[[52, 49.5], [92, 49.5]]} /><T x={72} y={42}>mean</T>
      <R x={95} y={46} w={48} h={7} c={ink.computed} fill={ink.computed} o={0.3} r={0} /><T x={119} y={70} c={ink.muted}>1 × 24</T>
      <L p={[[146, 49.5], [194, 49.5]]} c={ink.param} /><T x={169} y={42} c={ink.param}>map</T>
      <R x={197} y={46} w={30} h={7} c={ink.computed} fill={ink.computed} o={0.3} r={0} /><T x={212} y={70} c={ink.muted}>1 × 15</T>
    </g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 11 */

export function ContextApiFigure() {
  const strip = (y, name, c) => <g><T x={0} y={y - 5} a="start" c={c}>{name}</T>{times(8, i => <Cells key={i} x={i * 29 + (i > 3 ? 4 : 0)} y={y} w={28} rows={[[String(i)]]} c={owners[i < 4 ? 0 : 1]} text={owners[i < 4 ? 0 : 1]} />)}</g>;
  return <Figure id="ring-context-api"><Canvas label="Queries, keys, values and the position table are cut at the same place. Both owners run the attention call together, and the output rows return in order" height={184}>
    {() => <g>{strip(18, 'Q, K, V rows', ink.text)}{strip(58, 'position table', ink.text)}
      <L p={[[58, 78], [58, 96]]} c={owners[0]} /><L p={[[178, 78], [178, 96]]} c={owners[1]} />
      <R x={1} y={98} w={234} h={22} c={ink.param} fill={ink.fill} /><T x={118} y={112.6} c={ink.param}>one shared attention call</T>
      <L p={[[58, 122], [58, 141]]} c={owners[0]} /><L p={[[178, 122], [178, 141]]} c={owners[1]} />
      <g>{times(8, i => <Cells key={i} x={i * 29 + (i > 3 ? 4 : 0)} y={143} w={28} rows={[[String(i)]]} c={owners[i < 4 ? 0 : 1]} text={owners[i < 4 ? 0 : 1]} />)}</g>
      <T x={0} y={176} a="start" c={ink.text}>output rows, in order</T>
    </g>}
  </Canvas><Key items={[{ name: 'owner 0', shape: 'square', c: owners[0] }, { name: 'owner 1', shape: 'square', c: owners[1] }]} /></Figure>;
}

export function BufferFigure() {
  const buffer = (y, ids, name, c) => <g><T x={0} y={y - 5} a="start" c={c}>{name}</T><Cells x={0} y={y} w={30} rows={[ids]} c={c} text={ink.text} /><Cells x={90} y={y} w={30} rows={[['pad']]} c={ink.axis} text={ink.muted} dash="4 3" /></g>;
  return <Figure id="ring-buffers"><Canvas label="While the read uses the current buffer, the next block arrives in a second buffer. The two swap only after the read and both transfers are complete" height={122}>
    {() => <g>{buffer(18, ['0', '1', '2'], 'current K, V', owners[0])}{buffer(82, ['3', '4', '5'], 'arriving K, V', owners[1])}
      <L p={[[122, 27], [160, 27]]} c={owners[0]} /><T x={164} y={30.6} a="start">read, send</T>
      <L p={[[200, 91], [124, 91]]} c={owners[1]} /><T x={204} y={94.6} a="start">wait</T>
      <L p={[[136, 82], [136, 37]]} /><T x={144} y={63.6} a="start">then swap</T>
    </g>}
  </Canvas></Figure>;
}

export function ReturnPacketFigure() {
  return <Figure id="ring-return-packet"><Canvas label="The backward packet carries keys, values and their two unfinished gradient sums; after one transfer per owner it is home again" height={108}>
    {() => <g>{['K', 'V', 'dK', 'dV'].map((name, i) => <Cells key={name} x={i * 34 + 50} y={2} w={34} rows={[[name]]} c={i > 1 ? ink.backward : ink.computed} text={i > 1 ? ink.backward : ink.computed} />)}
      {times(3, i => <Node key={i} x={38 + i * 80} y={56} r={14} c={owners[i]}>{i}</Node>)}
      <L p={[[54, 56], [100, 56]]} c={ink.backward} /><L p={[[134, 56], [180, 56]]} c={ink.backward} /><L p={[[198, 72], [198, 88], [38, 88], [38, 73]]} c={ink.backward} />
      <T x={118} y={104}>third transfer: home</T></g>}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 12 */

export function DecodeFigure() {
  const box = (x, w, y, text, c = ink.computed) => <g><R x={x} y={y} w={w} h={20} c={c} fill={ink.fill} /><T x={x + w / 2} y={y + 13.6} c={ink.text}>{text}</T></g>;
  return <Figure id="ring-decode"><Canvas label="One new query goes to both stored shards. They agree on the larger maximum, rescale their own sums, and add them before one division" height={214}>
    {() => <g>
      {box(78, 80, 1, 'new query', ink.input)}
      <L p={[[76, 11], [53, 11], [53, 34]]} c={ink.input} /><L p={[[160, 11], [183, 11], [183, 34]]} c={ink.input} />
      {[0, 1].map(i => <g key={i}><R x={i * 130} y={36} w={106} h={36} c={owners[i]} fill={ink.fill} /><T x={i * 130 + 53} y={50} c={owners[i]}>shard {i} stays</T><T x={i * 130 + 53} y={65}>m = {i ? 'ln 4' : 'ln 2'}</T>
        <L p={[[i * 130 + 53, 74], [i * 130 + 53, 88]]} c={owners[i]} /></g>)}
      {box(8, 220, 90, 'MAX: both use ln 4')}
      {[0, 1].map(i => <g key={i}><L p={[[i * 130 + 53, 111], [i * 130 + 53, 122]]} c={owners[i]} /><T x={i * 130 + 53} y={135}>{i ? 'ℓ 1.25, u 0.5' : 'ℓ 0.75, u 4.5'}</T><L p={[[i * 130 + 53, 140], [i * 130 + 53, 151]]} c={owners[i]} /></g>)}
      {box(8, 220, 153, 'SUM: ℓ = 2, u = 5')}
      <L p={[[118, 174], [118, 188]]} /><T x={118} y={203} b c={ink.text}>u ÷ ℓ = 2.5</T>
    </g>}
  </Canvas></Figure>;
}
