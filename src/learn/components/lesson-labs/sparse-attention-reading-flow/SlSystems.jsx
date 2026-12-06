import { Canvas, Cells, Figure, Key, L, Mark, Node, R, T, C, groups, ink, num } from './SlShared.jsx';
import data from '../../../data/sparse-attention-reading-data.json';

/* Drawings of sections 4, 5, 6 and 8. */

const centred = (E, width) => (E - width) / 2;

/* ---------------------------------------------------------------- section 4: random features */

export function GaussianSampleFigure() {
  const steps = [['ω · x', '−0.05', ink.computed], ['half of |x|²', '0.156', ink.computed], ['difference', '−0.206', ink.computed], ['exp: feature', '0.814', ink.text]];
  return <Figure id="one-sample"><Canvas label="An input x and a sampled direction ω as arrows, and the four steps that turn them into the positive feature 0.814" max={400} height={E => (E >= 360 ? 138 : 234)}>
    {E => { const wide = E >= 360, u = 92, ox = wide ? 40 : E / 2 - 42, oy = 92, x = wide ? E - 176 : centred(E, 176), y = wide ? 24 : 144; return <g>
      <L plain c="#34312c" sw={1} p={[[ox - 24, oy], [ox + 84, oy]]} /><L plain c="#34312c" sw={1} p={[[ox, 8], [ox, oy + 36]]} />
      <L c={ink.input} sw={2.6} p={[[ox, oy], [ox + 0.5 * u, oy + 0.25 * u]]} /><T x={ox + 0.5 * u + 10} y={oy + 0.25 * u + 8} c={ink.input} b>x</T>
      <L c={ink.neutral} sw={2.6} p={[[ox, oy], [ox + 0.3 * u, oy - 0.8 * u]]} /><T x={ox + 0.3 * u + 12} y={oy - 0.8 * u + 8} b>ω</T>
      {steps.map(([name, value, c], i) => <g key={name}><T x={x} y={y + 12.6 + i * 23} a="start" c={i === 3 ? ink.text : ink.neutral}>{name}</T><Cells x={x + 120} y={y + i * 23} w={56} rows={[[value]]} c={i === 3 ? ink.computed : ink.axis} sw={i === 3 ? 2.6 : 1.4} /></g>)}
    </g>; }}
  </Canvas></Figure>;
}

export function RatioFigure() {
  const rows = [['draw A', 1, 1, '1/2'], ['draw B', 3, 1, '3/4'], ['mean of A and B', 2, 1, '2/3']];
  return <Figure id="ratio"><Canvas label="Draw A splits 1 to 1, draw B splits 3 to 1; their shares average 5/8, but the averaged amounts split 2 to 1 and give 2/3" height={156}>
    {E => { const x = centred(E, 236), u = 38; return <g>
      {rows.map(([name, a, b, share], i) => { const y = 16 + i * 42 + (i === 2 ? 14 : 0); return <g key={name}>
        <T x={x} y={y - 4} a="start">{name}</T>
        <R x={x} y={y} w={a * u} h={18} r={0} c={ink.computed} fill={ink.computed} o={0.55} /><R x={x + a * u} y={y} w={b * u} h={18} r={0} c={ink.line} />
        <T x={x + a * u / 2} y={y + 12.6} c={ink.text}>{a}</T><T x={x + (a + b / 2) * u} y={y + 12.6}>{b}</T>
        <T x={x + 180} y={y + 12.6} a="start" c={ink.computed}>{share}</T>
      </g>; })}
      <L plain p={[[x + 202, 25], [x + 208, 25], [x + 208, 67], [x + 202, 67]]} /><T x={x + 212} y={49.6} a="start" c={ink.text} b>5/8</T>
    </g>; }}
  </Canvas></Figure>;
}

export function VarianceFigure() {
  const variance = v => Math.exp(2 * v * v) * (Math.exp(4 * v * v) - 1) / 64;
  const points = Array.from({ length: 39 }, (_, i) => 0.1 + i * 0.05);
  return <Figure id="variance"><Canvas label="Variance of the 64-feature estimate on a logarithmic axis: it rises from below 0.001 to more than 100 million as the inputs grow from 0.1 to 2" max={420} height={206}>
    {E => { const px = v => 46 + v / 2 * (E - 60), py = v => 168 - (Math.log10(v) + 4) / 13 * 148; return <g>
      <T x={0} y={11} a="start">variance (log scale)</T>
      {[[1e-4, '0.0001'], [1, '1'], [1e4, '10⁴'], [1e8, '10⁸']].map(([v, name]) => <g key={name}><L plain c="#34312c" sw={1} p={[[46, py(v)], [E - 10, py(v)]]} /><T x={40} y={py(v) + 3.6} a="end" c={ink.muted}>{name}</T></g>)}
      {[0, 0.5, 1, 1.5, 2].map(v => <T key={v} x={px(v)} y={184} c={ink.muted}>{v}</T>)}
      <T x={px(1)} y={200}>size of x and y</T>
      <L plain c={ink.computed} sw={2.4} p={points.map(v => [px(v), py(variance(v))])} />
      <Mark x={px(1)} y={py(variance(1))} c={ink.text} size={4.5} /><T x={px(1) + 2} y={py(variance(1)) - 12} a="end" c={ink.text}>6.188</T>
    </g>; }}
  </Canvas></Figure>;
}

export function OrthogonalFigure() {
  const scenes = [['independent', 0.8], ['orthogonal', Math.PI / 2]];
  return <Figure id="orthogonal"><Canvas label="Two sampled directions of lengths 2 and 1.5: independent directions may lie close together, orthogonal ones meet at a right angle" height={122}>
    {E => scenes.map(([name, angle], i) => { const ox = centred(E, 222) + 8 + i * 124, oy = 98, u = 45; return <g key={name}>
      <T x={ox + 42} y={12} c={ink.text}>{name}</T>
      <L c={ink.input} sw={2.4} p={[[ox, oy], [ox + 2 * u, oy]]} /><T x={ox + u} y={oy + 16} c={ink.input}>length 2</T>
      <L c={ink.computed} sw={2.4} p={[[ox, oy], [ox + 1.5 * u * Math.cos(angle), oy - 1.5 * u * Math.sin(angle)]]} />
      <T x={ox + (i ? 8 : 52)} y={i ? 44 : 64} a="start" c={ink.computed}>1.5</T>
      {i === 1 && <L plain c={ink.neutral} p={[[ox, oy - 9], [ox + 9, oy - 9], [ox + 9, oy]]} />}
    </g>; })}
  </Canvas></Figure>;
}

export function FixedRadiusFigure() {
  const bell = Array.from({ length: 49 }, (_, i) => -3 + i / 8);
  return <Figure id="fixed-radius"><Canvas label="A Gaussian ω can take any length and gives the average 2.718; a fixed length allows only −1 and +1 and gives 1.384" max={300} height={172}>
    {E => { const px = v => E / 2 + v * 34, py = v => 76 - v * 130; return <g>
      <L plain close c={ink.computed} fill={ink.computed} o={0.25} p={[...bell.map(v => [px(v), py(Math.exp(-v * v / 2) / Math.sqrt(2 * Math.PI))]), [px(3), 76], [px(-3), 76]]} />
      {[-1, 1].map(v => <L key={v} plain c={ink.param} sw={4} p={[[px(v), 76], [px(v), 16]]} />)}
      {[-3, -1, 0, 1, 3].map(v => <T key={v} x={px(v)} y={92} c={ink.muted}>{num(v)}</T>)}<T x={px(2)} y={92}>ω</T>
      {[['Gaussian average', 2.718, ink.computed], ['fixed-length average', 1.384, ink.param]].map(([name, v, c], i) => <g key={name}>
        <T x={E / 2 - 116} y={114 + i * 32} a="start" c={c}>{name}</T><R x={E / 2 - 116} y={118 + i * 32} w={v * 66} h={10} r={0} c={c} fill={c} o={0.6} /><T x={E / 2 + 116} y={127 + i * 32} a="end" c={c}>{v}</T></g>)}
    </g>; }}
  </Canvas><Key items={[{ name: 'Gaussian draws', shape: 'square', c: ink.computed }, { name: 'draws of fixed length 1', line: true, c: ink.param }]} /></Figure>;
}

export function CommonScaleFigure() {
  const f = Math.exp(-2), rows = [['stored', 6, 3, ink.line], ['stored × e⁻²', 6 * f, 3 * f, ink.computed], ['new record', 4, 1, ink.input], ['sum', 6 * f + 4, 3 * f + 1, ink.text]];
  return <Figure id="common-scale"><Canvas label="The stored S = 6 and z = 3 shrink by the same factor before the new record's 4 and 1 are added" height={126}>
    {E => { const x = centred(E, 236); return <g>
      <T x={x + 138} y={12} c={ink.computed} b>S</T><T x={x + 200} y={12} c={ink.computed} b>z</T>
      {rows.map(([name, s, z, c], i) => <g key={name}><T x={x} y={31 + i * 28} a="start" c={i === 3 ? ink.text : ink.neutral}>{name}</T>
        {[s, z].map((v, j) => <Cells key={j} x={x + 110 + j * 62} y={18 + i * 28} w={56} rows={[[num(v)]]} c={i === 0 ? ink.axis : c === ink.text ? ink.computed : c} sw={i === 3 ? 2.6 : 1.4} dash={i === 0 ? '3 3' : undefined} />)}
        {i === 2 && <T x={x + 102} y={31 + i * 28} c={ink.muted}>+</T>}</g>)}
    </g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 5: fewer rows */

const lengthKeys = [[1, 0], [0, 2], [2, 1], [-1, 1]], lengthValues = [2, -1, 3, 4], lengthMap = [[0.5, 0.5, 0, 0], [0, 0, 1, -0.5]];
export const lengthSummary = lengthMap.map(row => [0, 1].map(d => row.reduce((s, e, j) => s + e * lengthKeys[j][d], 0)).concat(row.reduce((s, e, j) => s + e * lengthValues[j], 0)));
export function LengthMapFigure() {
  const scores = lengthSummary.map(row => row[0] / Math.SQRT2), total = scores.reduce((s, v) => s + Math.exp(v), 0), shares = scores.map(v => Math.exp(v) / total);
  return <Figure id="length-map"><Canvas label="Four records are mixed by two rows of learned coefficients into two slots; the query then chooses between the slots" height={216}>
    {E => { const x = centred(E, 236), at = j => x + 41 + j * 27; return <g>
      {[0, 1, 2, 3].map(j => <T key={j} x={at(j) + 13} y={12} c={ink.muted}>{j}</T>)}<T x={x} y={12} a="start" c={ink.input}>record</T>
      <T x={x} y={40} a="start" c={ink.input}>key</T><T x={x} y={67} a="start" c={ink.input}>value</T>
      {lengthKeys.map((key, j) => <g key={j}><Cells x={at(j)} y={18} w={26} rows={key.map(v => [num(v)])} c={ink.input} /><Cells x={at(j)} y={54} w={26} rows={[[num(lengthValues[j])]]} c={ink.input} /></g>)}
      <T x={at(0)} y={90} a="start" c={ink.param}>learned mix</T><T x={x + 236} y={90} a="end" c={ink.computed}>key, value</T>
      {lengthMap.map((row, s) => { const y = 96 + s * 24; return <g key={s}><T x={x} y={y + 12.6} a="start" c={ink.computed}>slot {s}</T>
        {row.map((e, j) => <Cells key={j} x={at(j)} y={y} w={26} rows={[[num(e)]]} c={ink.param} text={e ? ink.text : ink.muted} />)}
        <L p={[[at(4), y + 9], [at(4) + 8, y + 9]]} /><Cells x={at(4) + 9} y={y} w={26} rows={[lengthSummary[s].map(v => num(v, 1))]} c={ink.computed} /></g>; })}
      <T x={x} y={162} a="start">query 1, 0 reads:</T>
      {shares.map((p, s) => <g key={s}><T x={x} y={180.6 + s * 22} a="start" c={ink.computed}>slot {s}</T><R x={x + 48} y={171 + s * 22} w={130 * p} h={12} r={0} c={ink.computed} fill={ink.computed} o={0.7} /><T x={x + 236} y={180.6 + s * 22} a="end" c={ink.computed}>{p.toFixed(3)}</T></g>)}
    </g>; }}
  </Canvas></Figure>;
}

/** The four blocks that landmark attention computes, and the one it never does. */
export function LandmarkFigure() {
  const { front, middle, back } = data.nystrom;
  return <Figure id="landmarks"><Canvas label="Rows are two landmark queries and four queries; columns are two landmark keys and four keys. Only the blocks A, B and F are computed" max={320} height={172}>
    {E => { const x = centred(E, 236), w = 34.5, at = j => x + 24 + j * w + (j > 1 ? 4 : 0), row = i => 34 + i * 20 + (i > 1 ? 6 : 0);
      const block = (rows, i0, j0, c) => rows.flatMap((r, i) => r.map((v, j) => <Cells key={`${i0}${i}${j0}${j}`} x={at(j0 + j)} y={row(i0 + i)} w={w} rows={[[v.toFixed(2)]]} c={c} />));
      return <g>
        <T x={at(1)} y={12} c={ink.computed}>landmarks</T><T x={at(4)} y={12} c={ink.input}>keys</T>
        {['0', '1', '0', '1', '2', '3'].map((name, j) => <g key={j}><T x={at(j) + w / 2} y={28} c={j < 2 ? ink.computed : ink.input}>{name}</T><T x={x + 12} y={row(j) + 12.6} c={j < 2 ? ink.computed : ink.input}>{name}</T></g>)}
        {block(middle, 0, 0, groups[2])}{block(back, 0, 2, groups[0])}{block(front, 2, 0, groups[1])}
        <R x={at(2)} y={row(2)} w={w * 4} h={78} c={ink.line} dash="4 4" /><T x={at(4)} y={row(2) + 34}>16 comparisons</T><T x={at(4)} y={row(2) + 50}>never made</T>
      </g>; }}
  </Canvas><Key items={[{ name: 'A: landmark queries, landmark keys', shape: 'square', c: groups[2], hollow: true }, { name: 'B: landmark queries, all keys', shape: 'square', c: groups[0], hollow: true }, { name: 'F: all queries, landmark keys', shape: 'square', c: groups[1], hollow: true }]} /></Figure>;
}
export function nystromSteps() {
  const { front, middle: [[a, b], [c, d]], back, value } = data.nystrom, det = a * d - b * c;
  const times = (m, v) => m.map(row => row.reduce((s, e, j) => s + e * v[j], 0));
  const inverse = [[d / det, -b / det], [-c / det, a / det]], first = times(back, value.map(row => row[0])), second = times(inverse, first);
  return { inverse, first, second, output: times(front, second) };
}
export function NystromChainFigure() {
  const { front, back, value } = data.nystrom, s = nystromSteps();
  const rows = [['B × messages', back, value.map(r => r[0]), s.first, groups[0]], ['A⁺ × that', s.inverse, s.first, s.second, groups[2]], ['F × that', front, s.second, s.output, groups[1]]];
  return <Figure id="landmark-chain"><Canvas label="Three small products from right to left: B with the messages, then the correction A plus, then F, give four answers" height={282}>
    {E => { const x = centred(E, 236); let y = 0; return rows.map(([name, m, v, out, c]) => { const h = Math.max(m.length, v.length) * 18, y0 = y + 18; y = y0 + h + 16; const w = 35, mid = n => y0 + (h - n * 18) / 2, cw = m[0].length === 4 ? 31 : 38; return <g key={name}>
      <T x={x} y={y0 - 5} a="start" c={c}>{name}</T>
      <Cells x={x + 125 - cw * m[0].length} y={mid(m.length)} w={cw} rows={m.map(r => r.map(e => num(e, 2)))} c={c} />
      <T x={x + 131} y={y0 + h / 2 + 3.6}>×</T><Cells x={x + 138} y={mid(v.length)} w={w} rows={v.map(e => [num(e, 2)])} c={name.startsWith('B') ? ink.input : ink.computed} />
      <L p={[[x + 177, y0 + h / 2], [x + 192, y0 + h / 2]]} /><Cells x={x + 196} y={mid(out.length)} w={38} rows={out.map(e => [num(e, 2)])} c={ink.computed} sw={2.2} />
    </g>; }); }}
  </Canvas></Figure>;
}
export function SegmentsFigure() {
  return <Figure id="uneven-segments"><Canvas label="Seven records split into groups of three, two and two, with means 2, 4.5 and 6.5" height={88}>
    {E => { const x = centred(E, 231); return [[0, 3, 2], [3, 2, 4.5], [5, 2, 6.5]].map(([start, n, mean], g) => { const a = x + start * 33, b = a + n * 33 - 5; return <g key={g}>
      {Array.from({ length: n }, (_, i) => <Cells key={i} x={a + i * 33} y={2} w={28} rows={[[start + i + 1]]} c={groups[g]} />)}
      <L plain c={groups[g]} p={[[a, 26], [a, 34], [b, 34], [b, 26]]} /><L c={groups[g]} p={[[(a + b) / 2, 34], [(a + b) / 2, 46]]} />
      <Cells x={(a + b) / 2 - 18} y={47} w={36} rows={[[num(mean)]]} c={ink.computed} /><T x={(a + b) / 2} y={82} c={groups[g]}>÷ {n}</T>
    </g>; }); }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 6: machines and modern systems */

export function PartialTileFigure() {
  return <Figure id="partial-tile"><Canvas label="A two by two tile holds one forbidden cell; in receiver 0's row only source 0 keeps a share, so the message 2 returns" height={142}>
    {E => { const x = centred(E, 236); return <g>
      <T x={x + 52} y={12} c={ink.input}>source</T>{[0, 1].map(i => <g key={i}><T x={x + 36 + i * 32} y={27} c={ink.muted}>{i}</T><T x={x + 12} y={48 + i * 28} c={ink.muted}>{i}</T></g>)}
      {[[0, 0], [1, 0], [1, 1]].map(([i, j]) => <R key={`${i}${j}`} x={x + 21 + j * 32} y={32 + i * 28} w={30} h={26} r={0} c={ink.computed} fill={ink.computed} o={0.5} />)}
      <R x={x + 53} y={32} w={30} h={26} r={0} c={ink.line} dash="3 3" />
      <R x={x + 18} y={29} w={68} h={60} c={ink.text} sw={2.4} r={0} /><T x={x + 52} y={106} c={ink.text}>one tile</T>
      <T x={x + 168} y={12} c={ink.text}>receiver 0</T>
      {[['score', '0.707', '0'], ['allowed', 'yes', 'no'], ['share', '1', '0'], ['message', '2', '−1']].map(([name, a, b], i) => <g key={name}><T x={x + 148} y={33 + i * 23} a="end" c={i === 3 ? ink.input : ink.neutral}>{name}</T><Cells x={x + 154} y={20 + i * 23} w={41} rows={[[a, b]]} c={i === 3 ? ink.input : i === 1 ? ink.line : ink.computed} /></g>)}
      <T x={x + 148} y={133} a="end" b c={ink.text}>answer</T><Cells x={x + 154} y={119} w={82} h={20} rows={[['2']]} c={ink.computed} sw={2.6} />
    </g>; }}
  </Canvas></Figure>;
}

/** Three reads of the same nine records; each result is scaled by its own gate before they are added. */
export function NsaFigure() {
  return <Figure id="nsa"><Canvas label="NSA reads the same nine records in three ways: as three compressed blocks, as one chosen block of original records, and as the last three records. Each read has its own gate" height={236}>
    {E => { const x = centred(E, 236), at = j => x + j * 20, box = (j, y, on, c) => <R key={j} x={at(j)} y={y} w={18} h={16} r={1} c={on ? c : ink.axis} fill={on ? c : ink.ground} o={on ? 0.55 : 1} dash={on ? undefined : '3 3'} />;
      const gate = (y, i) => <g><L p={[[x + 180, y], [x + 190, y]]} /><Node x={x + 200} y={y} r={10} c={ink.computed}>g{'₁₂₃'[i]}</Node><L plain p={[[x + 210, y], [x + 226, y]]} /></g>;
      return <g>
        <T x={x} y={12} a="start" c={ink.text} b>1 Compressed blocks</T>
        {Array.from({ length: 9 }, (_, j) => box(j, 18, true, ink.input))}
        {[0, 1, 2].map(b => <g key={b}><L plain c={ink.line} p={[[at(b * 3), 37], [at(b * 3), 43], [at(b * 3) + 58, 43], [at(b * 3) + 58, 37]]} /><L c={ink.line} p={[[at(b * 3) + 29, 43], [at(b * 3) + 29, 53]]} />
          <R x={at(b * 3) + 11} y={54} w={36} h={16} r={1} c={ink.computed} fill={ink.computed} o={b === 1 ? 0.65 : 0.15} /></g>)}
        {gate(62, 0)}
        <L c={ink.param} p={[[at(4) + 9, 72], [at(4) + 9, 88]]} /><T x={at(4) + 18} y={84} a="start" c={ink.param}>picks this block</T>
        <T x={x} y={102} a="start" c={ink.text} b>2 Selected block</T>
        {Array.from({ length: 9 }, (_, j) => box(j, 110, j > 2 && j < 6, ink.input))}
        <R x={at(3) - 1.5} y={107.5} w={61} h={21} c={ink.param} sw={2} r={1} />
        {gate(118, 1)}
        <T x={x} y={156} a="start" c={ink.text} b>3 Recent window</T>
        {Array.from({ length: 9 }, (_, j) => box(j, 164, j > 5, ink.input))}
        {gate(172, 2)}
        {Array.from({ length: 9 }, (_, j) => <T key={j} x={at(j) + 9} y={194} c={ink.muted}>{j}</T>)}
        <L p={[[x + 226, 62], [x + 226, 212]]} /><Node x={x + 226} y={222} r={10} c={ink.neutral}>+</Node><L p={[[x + 215, 222], [x + 178, 222]]} /><T x={x + 172} y={225.6} a="end" c={ink.computed} b>answer</T>
      </g>; }}
  </Canvas><Key items={[{ name: 'original record that is read', shape: 'square', c: ink.input }, { name: 'summary of a block of three', shape: 'square', c: ink.computed }, { name: 'g: gate between 0 and 1, computed from the input', shape: 'circle', c: ink.computed, hollow: true }]} /></Figure>;
}

export function DsaFigure() {
  const scores = [0.3, 0.15, 0.9, 0.2, 0.1, 0.75, 0.35, 0.05, 0.6, 0.25], top = [2, 5, 8];
  return <Figure id="dsa"><Canvas label="A small indexer scores all ten earlier records; the three highest scores choose which records the main query reads" height={178}>
    {E => { const x = centred(E, 236), w = 23.6; return <g>
      <T x={x} y={12} a="start" c={ink.text} b>Indexer scores every record</T>
      {scores.map((s, j) => <R key={j} x={x + j * w + 2} y={74 - 54 * s} w={w - 4} h={54 * s} r={0} c={top.includes(j) ? ink.param : ink.line} fill={top.includes(j) ? ink.param : ink.line} o={0.55} />)}
      <L plain c={ink.axis} p={[[x, 74], [x + 236, 74]]} />
      {top.map(j => <L key={j} c={ink.param} sw={2} p={[[x + (j + 0.5) * w, 76], [x + (j + 0.5) * w, 109]]} />)}
      {scores.map((_, j) => <R key={j} x={x + j * w + 2} y={110} w={w - 4} h={18} r={1} c={top.includes(j) ? ink.input : ink.axis} fill={top.includes(j) ? ink.input : ink.ground} o={top.includes(j) ? 0.55 : 1} dash={top.includes(j) ? undefined : '3 3'} />)}
      {scores.map((_, j) => <T key={j} x={x + (j + 0.5) * w} y={123} c={top.includes(j) ? ink.text : ink.muted}>{j}</T>)}
      {top.map(j => <L key={j} plain c={ink.computed} sw={2} p={[[x + (j + 0.5) * w, 128], [x + 118, 158]]} />)}
      <C x={x + 118} y={164} r={8} c={ink.text} sw={2.4} /><T x={x + 134} y={168} a="start" c={ink.text} b>query reads 3</T>
    </g>; }}
  </Canvas></Figure>;
}

export function CsaFigure() {
  const rows = [['Full', 'new memory, new choice', [1, 4, 6]], ['Reindex', 'same memory, new choice', [0, 4, 7]], ['Reuse', 'same memory, same choice', [0, 4, 7]]];
  return <Figure id="csa-modes"><Canvas label="Three layer modes: a full layer builds memory and chooses records; a reindex layer chooses again from the same memory; a reuse layer keeps memory and choice. Each has its own recent records" height={196}>
    {E => { const x = centred(E, 236); return rows.map(([name, text, picks], i) => { const y = i * 68; return <g key={name}>
      <T x={x} y={y + 12} a="start" c={ink.text} b>{name}</T><T x={x + 236} y={y + 12} a="end">{text}</T>
      {Array.from({ length: 8 }, (_, j) => <R key={j} x={x + j * 20} y={y + 20} w={18} h={18} r={1} c={picks.includes(j) ? ink.param : ink.computed} sw={picks.includes(j) ? 2.6 : 1.2} fill={picks.includes(j) ? ink.param : ink.ground} o={picks.includes(j) ? 0.6 : 1} />)}
      {[0, 1, 2].map(j => <R key={j} x={x + 178 + j * 20} y={y + 20} w={18} h={18} r={1} c={ink.input} fill={ink.input} o={0.55} />)}
      {i < 2 && <L c={ink.computed} sw={2} p={[[x + 79, y + 40], [x + 79, y + 54]]} />}
      {i === 1 && <L c={ink.param} sw={2} p={[[x + 89, y + 40], [x + 89, y + 54]]} />}
    </g>; }); }}
  </Canvas><Key items={[{ name: 'shared memory record', shape: 'square', c: ink.computed, hollow: true }, { name: 'record chosen for this layer’s query', shape: 'square', c: ink.param }, { name: 'this layer’s own recent records', shape: 'square', c: ink.input }]} /></Figure>;
}

export function CandidatePoolFigure() {
  const scores = [0.2, 0.6, 0.1, 0.8, 0.3, 0.7, 0.4, 0.5], kept = j => j > 1 && j < 6;
  return <Figure id="candidate-pool"><Canvas label="Eight scores in four blocks; the two blocks with the highest maximum, records 2 to 5, form the pool for later layers" height={134}>
    {E => { const x = centred(E, 232), w = 29; return <g>
      {scores.map((s, j) => <g key={j}><R x={x + j * w + 4} y={84 - 60 * s} w={w - 8} h={60 * s} r={0} c={kept(j) ? ink.param : ink.line} fill={kept(j) ? ink.param : ink.line} o={0.5} />
        <T x={x + (j + 0.5) * w} y={80 - 60 * s} c={ink.text}>{s}</T><T x={x + (j + 0.5) * w} y={98} c={kept(j) ? ink.text : ink.muted}>{j}</T></g>)}
      {[0, 1, 2, 3].map(b => <L key={b} plain c={b === 1 || b === 2 ? ink.param : ink.axis} sw={b === 1 || b === 2 ? 2.4 : 1.2} p={[[x + b * 58 + 4, 104], [x + b * 58 + 4, 110], [x + b * 58 + 54, 110], [x + b * 58 + 54, 104]]} />)}
      <T x={x + 116} y={128} c={ink.param}>pool for later layers</T>
    </g>; }}
  </Canvas></Figure>;
}

/* ---------------------------------------------------------------- section 8: changing the write */

export function DeltaFigure() {
  return <Figure id="delta-write"><Canvas label="The old state answers 1, −0.5 for this key; the message is 3, 2; the difference 2, 2.5 is added to that row only" height={148}>
    {E => { const x = centred(E, 236); return <g>
      {[['message', '3', '2', ink.input], ['− old answer', '1', '−0.5', ink.computed], ['= correction', '2', '2.5', ink.text]].map(([name, a, b, c], i) => <g key={name}><T x={x + 92} y={14.6 + i * 22} a="end" c={c}>{name}</T><Cells x={x + 104} y={2 + i * 22} w={36} rows={[[a, b]]} c={c === ink.text ? ink.computed : c} sw={i === 2 ? 2.6 : 1.4} /></g>)}
      {[['old S', [['1', '−0.5'], ['0.25', '1']], 0], ['write', [['2', '2.5'], ['0', '0']], 82], ['new S', [['3', '2'], ['0.25', '1']], 164]].map(([name, rows, dx], i) => <g key={name}><T x={x + dx + 36} y={98} c={ink.computed}>{name}</T><Cells x={x + dx} y={104} w={35} rows={rows} c={ink.computed} sw={i === 2 ? 2.4 : 1.4} />{i < 2 && <T x={x + dx + 76.5} y={126}>{i ? '=' : '+'}</T>}</g>)}
    </g>; }}
  </Canvas></Figure>;
}

/** Forgetting by coordinate and correcting along a key do not commute. */
export function GatedDeltaFigure() {
  const lanes = [['forget, then correct', ['2', '1'], ['1', '1'], ['1.96', '2.28'], '3'], ['correct, then forget', ['2', '1'], ['2.6', '1.8'], ['1.3', '1.8'], '2.22']];
  return <Figure id="gated-delta"><Canvas label="Forgetting first and correcting second makes the key read 3, the requested message; the other order reads 2.22" height={158}>
    {E => { const x = centred(E, 236); return lanes.map(([name, a, b, c, out], i) => { const y = i * 82; return <g key={name}>
      <T x={x} y={y + 12} a="start" c={ink.text} b>{name}</T><T x={x + 236} y={y + 12} a="end" c={ink.computed}>reads</T>
      {[a, b, c].map((rows, j) => <g key={j}><Cells x={x + j * 62} y={y + 20} w={38} rows={rows.map(v => [v])} c={ink.computed} /><L p={[[x + j * 62 + 41, y + 38], [x + j * 62 + 59, y + 38]]} /></g>)}
      <T x={x + 50} y={y + 72} c={ink.muted}>{i ? 'correct' : 'forget'}</T><T x={x + 112} y={y + 72} c={ink.muted}>{i ? 'forget' : 'correct'}</T>
      <Cells x={x + 188} y={y + 28} w={46} h={20} rows={[[out]]} c={i ? ink.computed : ink.text} sw={2.4} />
    </g>; }); }}
  </Canvas></Figure>;
}

/** After each token, the records its memory may hold. */
export function PackingFigure() {
  const tokens = ['A0', 'A1', 'A2', 'B0', 'B1', 'B2'];
  return <Figure id="packing"><Canvas label="Two documents stored one after the other: the memory grows from A0 to A2, is emptied, and grows again from B0" height={158}>
    {E => { const x = centred(E, 236); return <g>
      <T x={x} y={18} a="start">token</T>
      {tokens.map((name, i) => { const c = name[0] === 'A' ? groups[0] : groups[1], local = i % 3, cx = x + 49 + i * 32 + (i > 2 ? 10 : 0); return <g key={name}>
        <Cells x={cx - 14} y={4} w={28} rows={[[name]]} c={c} sw={2} /><L c={c} p={[[cx, 24], [cx, 46]]} />
        {Array.from({ length: local + 1 }, (_, j) => <Cells key={j} x={cx - 14} y={48 + j * 21} w={28} rows={[[`${name[0]}${j}`]]} c={c} />)}
      </g>; })}
      <T x={x} y={61} a="start">in S</T>
      <L plain c={ink.text} dash="4 4" sw={2} p={[[x + 134, 2], [x + 134, 118]]} /><T x={x + 134} y={134} c={ink.text}>S and z go back to 0</T>
      <T x={x + 76} y={152} c={groups[0]}>document A</T><T x={x + 190} y={152} c={groups[1]}>document B</T>
    </g>; }}
  </Canvas></Figure>;
}
