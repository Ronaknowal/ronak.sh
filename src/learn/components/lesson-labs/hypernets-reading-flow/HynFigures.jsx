import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './HynShared.jsx';
import results from '../../../data/hypernets-results.js';

/* Drawings of the lesson on meta-networks and hypernetworks. Every one fits the narrowest column (236 units).
   Solid outline = trained once and kept. Dashed amber outline = written anew for every paper. */

const DASH = '5 3';
/** A box with one or two lines of text. */
export function Box({ x, y, w, h = 24, lines, written = false, c, plain = false }) {
  const colour = c ?? (written ? ink.write : ink.read), top = y + h / 2 + 3.5 - (lines.length - 1) * 6.5;
  return <g>{!plain && <R x={x} y={y} w={w} h={h} c={colour} fill={ink.fill} sw={1.8} r={3} dash={written ? DASH : undefined} />}
    {lines.map((t, i) => <T key={i} x={x + w / 2} y={top + 13 * i} c={ink.text}>{t}</T>)}</g>;
}
const legend = [{ name: 'trained once, then the same for every paper', line: true, c: ink.read }, { name: 'written anew for each paper', line: true, dash: '6 4', c: ink.write }];

export function WaysFigure() {
  return <Figure id="ways"><Canvas label="Two ways to the profile of a new paper. First way: print patches, train a small network on them for many steps, and get the profile. Second way: read the data sheet, the writer runs once, and puts out the profile." height={186} max={330}>
    {E => { const w = 74, x = [2, E / 2 - w / 2, E - w - 2], row = (y, names, title) => <g>
      <T x={2} y={y - 8} a="start" c={ink.text} b>{title}</T>
      {names.map((n, i) => <Box key={i} x={x[i]} y={y} w={w} h={36} lines={n.t} written={n.w} c={n.c} />)}
      {[0, 1].map(i => <L key={i} p={[[x[i] + w + 1, y + 18], [x[i + 1] - 2, y + 18]]} head={4} />)}</g>; return <g>
      {row(22, [{ t: ['printed', 'patches'], c: ink.neutral }, { t: ['many', 'steps'], c: ink.warn }, { t: ['profile'], w: true }], 'fit it')}
      {row(100, [{ t: ['data sheet', '4 numbers'], c: ink.neutral }, { t: ['writer,', 'run once'] }, { t: ['profile'], w: true }], 'have it written')}
      <L c={ink.read} p={[[E / 2, 164], [E / 2, 139]]} head={5} /><T x={E / 2} y={178}>trained on many past papers</T></g>; }}
  </Canvas><Key items={legend} /></Figure>;
}

export function CornersFigure() {
  const cases = [[0, 0, 0, -0.25], [0, 1, 0, 0.25], [1, 0, 0, 0.25], [1, 1, 1, 0.75]];
  return <Figure id="corners"><Canvas label="Four cases of thirst and shade, both 0 or 1. Wanted ink: 0, 0, 0 and 1. The best adding rule gives minus a quarter, a quarter, a quarter and three quarters. Every case is missed by a quarter." height={178} max={320}>
    {E => { const y = v => 116 - 72 * v, x = i => 58 + (E - 84) * i / 3; return <g>
      <T x={2} y={12} a="start">ink</T>{[0, 0.5, 1].map(v => <g key={v}><T x={24} y={y(v) + 3.5} a="end">{v}</T><L plain c="#3a3631" sw={1} p={[[30, y(v)], [E - 6, y(v)]]} /></g>)}
      {cases.map(([s, k, want, got], i) => <g key={i}><L plain c={ink.warn} sw={4} p={[[x(i), y(want)], [x(i), y(got)]]} />
        <Mark x={x(i)} y={y(want)} shape="circle" c={ink.text} size={4.6} /><Mark x={x(i)} y={y(got)} shape="square" c={ink.read} size={4.2} hollow />
        <T x={x(i) + 10} y={(y(want) + y(got)) / 2 + 3.5} a="start" c={ink.warn}>¼</T>
        <T x={x(i)} y={156}>{s}</T><T x={x(i)} y={172}>{k}</T></g>)}
      <T x={2} y={156} a="start">thirst</T><T x={2} y={172} a="start">shade</T></g>; }}
  </Canvas><Key items={[{ name: 'ink the paper needs: thirst times shade', shape: 'circle', c: ink.text }, { name: 'best answer that only adds', shape: 'square', hollow: true, c: ink.read }, { name: 'the miss', line: true, c: ink.warn }]} /></Figure>;
}

export function MixFigure() {
  return <Figure id="mix"><Canvas label="Red and blue come in. Three hidden units: the first copies red, the second and the third copy blue. Red ink is the first plus the third, blue ink is the second. Only the third unit has a written scale g. With g zero nothing mixes, with g minus a half, half the blue is taken from the red ink." height={150} max={300}>
    {E => { const a = 34, m = E / 2, z = E - 34, top = [44, 104], mid = [30, 74, 118], line = (p, c = ink.read, dash) => <L plain c={c} sw={1.9} dash={dash} p={p} />; return <g>
      <T x={a} y={12}>colour</T><T x={m} y={12}>hidden</T><T x={z} y={12}>ink</T>
      {line([[a + 12, top[0]], [m - 12, mid[0]]])}{line([[a + 12, top[1]], [m - 12, mid[1]]])}{line([[a + 12, top[1]], [m - 12, mid[2]]])}
      {line([[m + 12, mid[0]], [z - 12, top[0]]])}{line([[m + 12, mid[1]], [z - 12, top[1]]])}{line([[m + 12, mid[2]], [z - 12, top[0]]], ink.write, DASH)}
      {top.map((y, i) => <g key={i}><C x={a} y={y} r={12} c={ink.neutral} /><T x={a} y={y + 3.5} c={ink.text}>{'rb'[i]}</T><C x={z} y={y} r={12} c={ink.neutral} /><T x={z} y={y + 3.5} c={ink.text}>{'RB'[i]}</T></g>)}
      {mid.map((y, i) => <g key={i}><C x={m} y={y} r={12} c={i === 2 ? ink.write : ink.read} /><T x={m} y={y + 3.5} c={ink.text}>{['r', 'b', 'g·b'][i]}</T></g>)}
      <T x={m} y={145} c={ink.write}>written scale g</T></g>; }}
  </Canvas><Key items={[{ name: 'weight 1, trained and shared', line: true, c: ink.read }, { name: 'passes g times blue to the red ink', line: true, dash: '6 4', c: ink.write }]} /></Figure>;
}

export function WriterFigure() {
  return <Figure id="writer"><Canvas label="Above, the writer: it takes the four numbers of a paper and puts out weights. Below, the written net: it takes a colour and gives ink. The ink is compared with the wish. The slope runs back through the written weights into the writer, where the trained weights are changed." height={218} max={320}>
    {E => { const m = E / 2, w = 84, x = m - w / 2; return <g>
      <Box x={2} y={30} w={48} h={34} lines={['paper', 's']} c={ink.neutral} /><Box x={x} y={26} w={w} h={42} lines={['writer', 'weights ω']} />
      <L p={[[52, 47], [x - 3, 47]]} head={4.5} />
      <Box x={2} y={140} w={48} h={34} lines={['colour', 'x']} c={ink.neutral} /><Box x={x} y={136} w={w} h={42} lines={['written net', 'weights w']} written /><Box x={E - 46} y={140} w={44} h={34} lines={['ink']} c={ink.neutral} />
      <L p={[[52, 157], [x - 3, 157]]} head={4.5} /><L p={[[x + w + 2, 157], [E - 49, 157]]} head={4.5} />
      <L c={ink.write} sw={2} p={[[m - 18, 70], [m - 18, 133]]} head={6} /><T x={m - 25} y={105} a="end" c={ink.write}>writes</T>
      <L c={ink.warn} sw={2} dash="2 3" p={[[E - 24, 178], [E - 24, 198], [m + 18, 198], [m + 18, 181]]} head={6} /><L c={ink.warn} sw={2} dash="2 3" p={[[m + 18, 133], [m + 18, 71]]} head={6} />
      <T x={m + 25} y={105} a="start" c={ink.warn}>slope</T><T x={2} y={213} a="start">only ω is stored and trained</T></g>; }}
  </Canvas><Key items={[...legend, { name: 'the slope of the miss, on its way back', line: true, dash: '2 3', c: ink.warn }]} /></Figure>;
}

const NAMES = { products: 'products handed in', curves: 'curves handed in', first: 'first table written', scales: 'scales and shifts written', tables: 'all tables written', joined: 'paper joined to the input', shifts: 'shifts written' };
const COLOURS = { products: ink.read, curves: ink.read, first: ink.write, scales: ink.write, tables: ink.write, joined: ink.read, shifts: ink.write };
export function ResultsFigure({ world }) {
  const rows = Object.entries(results.final[world]).sort((a, b) => a[1].mean - b[1].mean), step = 33, bottom = rows.length * step + 6;
  return <Figure id={`results-${world}`}><Canvas label={`Error on new ${world} papers, ten shops for each way, on a scale of factors of ten. Means: ${rows.map(([k, r]) => `${NAMES[k]} ${fixed(r.mean, 4)}`).join(', ')}.`} height={bottom + 34} max={360}>
    {E => { const x = v => 24 + (Math.log10(v) + 4) / 4 * (E - 40); return <g>
      {[1e-4, 1e-3, 1e-2, 1e-1, 1].map((v, i) => <g key={v}>{rows.map((_, k) => <L key={k} plain c="#3a3631" sw={1} p={[[x(v), k * step + 17], [x(v), k * step + 33]]} />)}<T x={x(v)} y={bottom + 12}>{['.0001', '.001', '.01', '.1', '1'][i]}</T></g>)}
      <T x={2} y={bottom + 28} a="start">error; 1 = ignores the paper</T>
      {rows.map(([k, r], i) => { const y = i * step + 25; return <g key={k}><T x={2} y={i * step + 12} a="start" c={ink.text}>{NAMES[k]}</T>
        {r.runs.map((v, j) => <Mark key={j} x={x(v)} y={y} size={3.2} hollow c={COLOURS[k]} />)}<L plain c={ink.text} sw={2.6} p={[[x(r.mean), y - 7], [x(r.mean), y + 7]]} /></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'one shop, something is written', shape: 'circle', hollow: true, c: ink.write }, { name: 'one shop, nothing is written', shape: 'circle', hollow: true, c: ink.read }, { name: 'mean of the ten shops', line: true, c: ink.text }]} /></Figure>;
}

export function FoldFigure() {
  return <Figure id="fold"><Canvas label="Above: a net that gets the colour and the twelve products of colour and paper. Its first table has a block for the colour and one block for each number of the paper. Below: for one paper the blocks are added up, each times its number, into one small finished table that takes the colour alone. All later layers stay the same." height={216} max={330}>
    {E => { const cell = 13, x0 = 10, wide = 5 * (3 * cell + 5), x = i => x0 + i * (3 * cell + 5); return <g>
      <T x={2} y={12} a="start" c={ink.text} b>products handed in</T>
      {[0, 1, 2, 3, 4].map(i => <g key={i}><T x={x(i) + 1.5 * cell} y={30}>{i ? `s${'₁₂₃₄'[i - 1]}·x` : 'x'}</T>{[0, 1, 2].map(a => [0, 1, 2].map(b => <R key={`${a}${b}`} x={x(i) + a * cell} y={37 + b * cell} w={cell - 2} h={cell - 2} r={0} sw={1.3} c={ink.read} fill={ink.read} o={0.12} />))}</g>)}
      {[0, 1, 2, 3, 4].map(i => <L key={i} c={ink.line} p={[[x(i) + 1.5 * cell, 79], [x0 + wide / 2 - 8 + 4 * i, 126]]} head={i === 2 ? 5 : 0.1} />)}
      <T x={2} y={148} a="start" c={ink.text} b>one paper</T>
      {[0, 1, 2].map(a => [0, 1, 2].map(b => <R key={`${a}${b}`} x={x0 + wide / 2 - 20 + a * cell} y={132 + b * cell} w={cell - 2} h={cell - 2} r={0} sw={1.5} c={ink.write} fill={ink.write} o={0.2} dash="3 2" />))}
      <T x={x0 + wide / 2 + 28} y={148} a="start">takes x</T><T x={x0 + wide / 2 + 28} y={163} a="start">alone</T>
      <T x={2} y={192} a="start" c={ink.write}>blocks times s₁ … s₄, added up</T><T x={2} y={209} a="start">the later layers do not change</T></g>; }}
  </Canvas><Key items={[{ name: 'first table, trained', shape: 'square', c: ink.read }, { name: 'first table for this paper, finished', shape: 'square', c: ink.write }]} /></Figure>;
}

export function StripFigure() {
  return <Figure id="strip"><Canvas label="A strip of printed patches. The same reader turns each patch, colour and ink, into numbers. The numbers are averaged over the strip. The average takes the place of the data sheet and goes into the writer, which writes the net." height={214} max={320}>
    {E => { const m = E / 2, x = i => 24 + i * (E - 48) / 3; return <g>
      {[0, 1, 2, 3].map(i => <g key={i}><R x={x(i) - 18} y={4} w={36} h={22} c={ink.neutral} fill={ink.fill} /><T x={x(i)} y={18.5} c={ink.text}>{i === 2 ? '…' : `x, y`}</T><L p={[[x(i), 28], [x(i), 44]]} head={4} />
        <R x={x(i) - 22} y={46} w={44} h={22} c={ink.read} fill={ink.fill} sw={1.8} r={3} /><T x={x(i)} y={60.5} c={ink.text}>reader</T><L plain c={ink.line} p={[[x(i), 70], [m - 9 + 6 * i, 92]]} /></g>)}
      <Box x={m - 40} y={94} w={80} h={22} lines={['average']} c={ink.neutral} /><L p={[[m, 118], [m, 136]]} head={5} />
      <Box x={m - 40} y={138} w={80} h={22} lines={['writer']} /><L c={ink.write} sw={2} p={[[m, 162], [m, 180]]} head={5} /><Box x={m - 40} y={183} w={80} h={24} lines={['written net']} written />
      <T x={2} y={109} a="start">8 numbers</T></g>; }}
  </Canvas><Key items={legend} /></Figure>;
}

export function MetaNetFigure() {
  return <Figure id="metanet"><Canvas label="MetaNet for one example. The example goes through the slow weights and gives a loss. The slope of that loss goes into a writer, which writes fast weights. A query then runs along two paths, one with the slow weights and one with the fast weights, and the two results are added." height={236} max={320}>
    {E => { const m = E / 2, w = 92, a = 2, b = E - w - 2; return <g>
      <T x={2} y={12} a="start" c={ink.text} b>1. read the example</T>
      <Box x={a} y={20} w={w} h={36} lines={['slow net on', 'the example']} /><L c={ink.warn} sw={2} dash="2 3" p={[[a + w + 2, 38], [b - 3, 38]]} head={5} /><T x={m} y={30} c={ink.warn}>slope</T><Box x={b} y={20} w={w} h={36} lines={['writer']} />
      <L c={ink.write} sw={2} p={[[b + w / 2, 58], [b + w / 2, 166]]} head={6} /><T x={b + w / 2 - 6} y={92} a="end" c={ink.write}>writes</T>
      <T x={2} y={118} a="start" c={ink.text} b>2. answer a query</T>
      <Box x={a} y={126} w={w} h={30} lines={['slow weights']} /><Box x={b} y={169} w={w} h={30} lines={['fast weights']} written />
      <L p={[[a + w / 2, 158], [a + w / 2, 212], [m - 13, 212]]} head={4.5} /><L p={[[b + w / 2, 201], [b + w / 2, 212], [m + 13, 212]]} head={4.5} />
      <C x={m} y={212} r={10} c={ink.neutral} /><T x={m} y={215.5} c={ink.text} b>+</T></g>; }}
  </Canvas><Key items={[{ name: 'trained once, the same for every task', line: true, c: ink.read }, { name: 'written from the example', line: true, dash: '6 4', c: ink.write }, { name: 'the slope of the loss', line: true, dash: '2 3', c: ink.warn }]} /></Figure>;
}
