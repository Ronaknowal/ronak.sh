import { C, Canvas, Figure, Key, L, Mark, Photo, R, T, fixed, ink, num } from './SsldShared.jsx';
import { Case, Cell } from './SsldLabs.jsx';
import { DESK, FUNCTIONS, ORDER, STORE, countDirections, crossTable, mean, oneOutput } from '../../../data/decorrelation-model.js';
import { ARMS, PAIRS, SHIFT, STRICTNESS, WIDTH } from '../../../data/decorrelation-results.js';

/* Drawings of the lesson on Barlow Twins and VICReg. Every one fits the narrowest column (236 units). */

const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });

/* ------------------------------------------------ the office */
export function OfficeFigure() {
  return <Figure id="office"><Canvas max={300} height={172} label="Two photographs of one suitcase, taken at the desk and in the store. An encoder and a head turn each photograph into a card with four boxes. The two cards for the case must match. On the evening's cards every box of every case says: case.">
    {E => { const x = [2, E / 2 + 4], w = E / 2 - 6; return <g>
      {['desk', 'store'].map((s, i) => <g key={s}><Photo x={x[i]} y={16} size={50} src={PAIRS[0][i]} /><T x={x[i] + 25} y={11}>{s}</T>
        <L p={[[x[i] + 53, 41], [x[i] + 66, 41]]} />
        {[0, 1, 2, 3].map(k => <R key={k} x={x[i] + 69} y={17 + k * 12} w={w - 71} h={12} c={ink.neutral} r={0} fill={ink.fill} o={1} />)}</g>)}
      <T x={x[0] + 69} y={80} a="start" c={ink.muted}>card</T><T x={x[1] + 69} y={80} a="start" c={ink.muted}>card</T>
      <T x={2} y={101} a="start" c={ink.text} b>in the evening</T>
      {PAIRS.slice(0, 2).map((pair, r) => <g key={r}>{pair.map((src, i) => <g key={i}><Photo x={x[i]} y={108 + r * 33} size={30} src={src} />
        <R x={x[i] + 36} y={112 + r * 33} w={w - 38} h={21} c={ink.neutral} r={0} fill={ink.fill} o={1} /><T x={x[i] + 36 + (w - 38) / 2} y={126 + r * 33} c={ink.text}>case, case …</T></g>)}</g>)}
    </g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ three ways to look at the batch */
export function ColumnsFigure() {
  return <Figure id="columns"><Canvas max={300} height={151} label="Two tables of outputs, one for the desk photographs and one for the store photographs; rows are suitcases, columns are the boxes. Agreement compares the same row and column in the two tables. Variance looks down one column. Covariance looks at two columns of one table together.">
    {E => { const w = 18, x = [22, E - 22 - 4 * w], y0 = 20, h = 16; return <g>
      {['Z1, desk', 'Z2, store'].map((s, t) => <g key={s}><T x={x[t] + 2 * w} y={12} c={ink.text}>{s}</T>
        {Array.from({ length: 24 }, (_, k) => <R key={k} x={x[t] + (k % 4) * w} y={y0 + Math.floor(k / 4) * h} w={w} h={h} c={ink.axis} r={0} sw={0.8} />)}</g>)}
      <T x={11} y={y0 + 52} a="middle" c={ink.muted}>B</T><T x={x[0] + 3 * w} y={y0 + 6 * h + 13} c={ink.muted}>d boxes</T>
      <R x={x[0] + w} y={y0 + h} w={w} h={h} c={ink.text} fill={ink.text} o={0.5} r={0} sw={2} /><R x={x[1] + w} y={y0 + h} w={w} h={h} c={ink.text} fill={ink.text} o={0.5} r={0} sw={2} />
      <L p={[[x[0] + 4 * w + 3, y0 + 1.5 * h], [x[1] + w - 3, y0 + 1.5 * h]]} dash="4 3" /><L p={[[x[1] - 3, y0 + 1.5 * h], [x[0] + 2 * w + 3, y0 + 1.5 * h]]} dash="4 3" />
      <T x={E / 2} y={y0 + 1.5 * h - 6} c={ink.text} b>1</T>
      <R x={x[0]} y={y0 + 2 * h} w={w} h={4 * h} c={ink.text} fill={ink.neutral} o={0.2} r={0} sw={2} /><T x={x[0] + w / 2} y={y0 + 6 * h + 13} c={ink.text} b>2</T>
      <R x={x[1] + 2 * w} y={y0 + 2 * h} w={w} h={4 * h} c={ink.text} fill={ink.neutral} o={0.2} r={0} sw={2} /><R x={x[1] + 3 * w} y={y0 + 2 * h} w={w} h={4 * h} c={ink.text} fill={ink.neutral} o={0.2} r={0} sw={2} /><T x={x[1] + 3 * w} y={y0 + 6 * h + 13} c={ink.text} b>3</T>
      <T x={E / 2} y={147}>1 agreement  2 variance  3 covariance</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------ one output in the balance */
export function BalanceFigure() {
  const r = 0.3, panels = [['hinge on the spread', 'std', 0.357], ['hinge on the variance', 'variance', 0]];
  return <Figure id="balance"><Canvas max={320} height={152} label="Loss of one box that reads something with agreement 0.3, against its spread. With the hinge on the spread the sum is lowest at a spread of 0.36. With the hinge on the variance the sum is lowest at 0.">
    {E => { const w = (E - 26) / 2; return panels.map(([name, kind, low], i) => { const x0 = 20 + i * (w + 6), b = plot({ x0, x1: x0 + w - 4, y0: 24, y1: 112, xs: [0, 1.1], ys: [0, 1.7] }), line = f => Array.from({ length: 45 }, (_, k) => k * 1.1 / 44).map(s => [b.x(s), b.y(f(oneOutput(s, r, kind)))]), sum = oneOutput(low, r, kind); return <g key={kind}>
      <T x={x0 + w / 2 - 2} y={12} c={ink.text}>{E > 280 ? name : name.replace('hinge on the ', 'on ')}</T>
      <L plain c={ink.axis} p={[[x0, 20], [x0, 112], [x0 + w - 4, 112]]} />{i === 0 && [0, 1].map(v => <T key={v} x={x0 - 4} y={b.y(v) + 3.6} a="end">{v}</T>)}
      <L plain sw={1.8} dash="5 3" c={ink.neutral} p={line(q => q.pull)} /><L plain sw={1.8} dash="1.5 3" c={ink.neutral} p={line(q => q.hold)} /><L plain sw={2.6} c={ink.text} p={line(q => q.pull + q.hold)} />
      <Mark x={b.x(low)} y={b.y(sum.pull + sum.hold)} c={ink.text} size={4.2} hollow />
      {[0, 1].map(v => <T key={v} x={b.x(v)} y={126}>{v}</T>)}<T x={x0 + w / 2 - 2} y={143}>spread s</T></g>; }); }}
  </Canvas><Key items={[{ name: 'agreement: pulls the spread to 0', line: true, dash: '5 3', c: ink.neutral }, { name: 'variance hinge: pushes it up to 1', line: true, dash: '1.5 3', c: ink.neutral }, { name: 'sum of the two', line: true, c: ink.text }, { name: 'lowest point', shape: 'circle', hollow: true, c: ink.text }]} /></Figure>;
}

/* ------------------------------------------------ the table by hand */
export function TraceFigure() {
  const table = crossTable(DESK, STORE);
  return <Figure id="trace"><Canvas max={300} height={222} label="Four suitcases a to d with the numbers of two boxes, desk and store. The entry in row desk 2 and column store 1 is built from the box 2 numbers at the desk, 1, -3, 3, -1, and the box 1 numbers in the store, 1, 3, -1, -3: products 1, -9, -3, 3, sum -8, divided by 20 gives -0.4. The whole table is 0.8, 0; -0.4, 1.">
    {E => { const c = (E - 30) / 5, x = k => 28 + k * c, a = DESK.map(r => r[1]), b = STORE.map(r => r[0]); return <g>
      {[['desk', 'box 2'], ['store', 'box 1'], ['product', '']].map(([p, q], k) => <g key={p}><T x={x(k * 1.62) + c * 0.72} y={11}>{p}</T><T x={x(k * 1.62) + c * 0.72} y={24}>{q}</T></g>)}
      {'abcd'.split('').map((n, i) => <g key={n}><T x={12} y={42 + i * 18}>{n}</T>
        {[a[i], b[i], a[i] * b[i]].map((v, k) => <Cell key={k} x={x(k * 1.62)} y={29 + i * 18} w={c * 1.44} h={18} v={v} digits={0} top={k === 2 ? 9 : 3} />)}
        <T x={x(1.53)} y={42 + i * 18} c={ink.text}>×</T></g>)}
      <T x={x(2 * 1.62) + c * 0.72} y={115} c={ink.text} b>sum −8</T><T x={E / 2} y={133} c={ink.text}>−8 / 20 = −0.4</T>
      {(() => { const w = 46, x0 = E / 2 - w + 24, y0 = 156; return <g>{[1, 2].map(q => <T key={q} x={x0 + (q - 0.5) * w} y={y0 - 5}>{`store ${q}`}</T>)}
        {[0, 1].map(p => <g key={p}><T x={x0 - 6} y={y0 + 19 + p * 30} a="end">{`desk ${p + 1}`}</T>{[0, 1].map(q => <Cell key={q} x={x0 + q * w} y={y0 + p * 30} w={w} h={30} v={table[p][q]} digits={1} top={1} />)}</g>)}
        <R x={x0 + 2} y={y0 + 32} w={w - 4} h={26} c={ink.amber} sw={2.4} r={0} /></g>; })()}
    </g>; }}
  </Canvas><p className="ssld-caption-note">The framed entry is the one worked out above. 20 is the number of cases, 4, times the spread of each column, √5 and √5.</p></Figure>;
}

/* ------------------------------------------------ point, line, disc */
export function CloudsFigure() {
  const g = i => { const a = Math.sin(i * 12.9898) * 43758.5453; return a - Math.floor(a); }, bell = i => (g(i) + g(i + 100) + g(i + 200) - 1.5) * 1.35;
  const shapes = [['a point', () => [0, 0], [0, 0]], ['a line', i => [bell(i) * 0.8, bell(i) * 0.8], [1, 0]], ['stretched', i => [bell(i) * 0.95 + bell(i + 7) * 0.3, bell(i) * 0.95 - bell(i + 7) * 0.3], [3, 1]], ['a disc', i => [bell(i), bell(i + 50)], [1, 1]]];
  return <Figure id="clouds"><Canvas max={330} height={132} label="Four clouds of cards with two boxes. A point: all cards equal, no direction. A line: the boxes copy each other, one direction. Stretched, with singular values 3 and 1: 1.75 directions. A disc: two directions.">
    {E => { const w = E / 4; return shapes.map(([name, f, sv], k) => { const cx = (k + 0.5) * w, cy = 46, m = Math.min(w, 60), s = m * 0.32; return <g key={name}>
      <L plain c={ink.axis} p={[[cx - m * 0.44, cy], [cx + m * 0.44, cy]]} /><L plain c={ink.axis} p={[[cx, cy - m * 0.44], [cx, cy + m * 0.44]]} />
      {Array.from({ length: 34 }, (_, i) => { const [a, b] = f(i + 1); return <C key={i} x={cx + a * s} y={cy - b * s} r={1.7} c={ink.text} fill={ink.text} sw={0.4} />; })}
      <T x={cx} y={92} c={ink.text}>{name}</T><T x={cx} y={108}>{sv[0] ? `${sv[0]} and ${sv[1]}` : '0 and 0'}</T><T x={cx} y={125} c={ink.text} b>{num(countDirections(sv), 2)}</T></g>; }); }}
  </Canvas><p className="ssld-caption-note">Across: box 1. Up: box 2. Each dot is one card. Below each cloud stand its two singular values and, in bold, the number of directions.</p></Figure>;
}

/* ------------------------------------------------ results */
/** Ten dots and their mean on a horizontal scale. */
function Row({ X, y, values, name, E, digits }) {
  const m = mean(values);
  return <g><T x={2} y={y} a="start" c={ink.text}>{name}</T>{values.map((v, k) => <C key={k} x={X(v)} y={y + 7 + (k % 3) * 3.2} r={1.7} c={ink.neutral} fill={ink.neutral} sw={0.5} />)}
    <L plain sw={2.8} c={ink.text} p={[[X(m), y + 4], [X(m), y + 17]]} /><T x={E - 2} y={y + 14} a="end" c={ink.text} b>{fixed(m, digits)}</T></g>;
}
const SHOWN = [['untrained', 'untrained'], ['agreement', 'agreement only'], ['agreement+variance', 'agreement, variance'], ['barlow-diagonal', 'Barlow, diagonal only'], ['variance+covariance', 'variance, covariance'], ['vicreg', 'VICReg, all three'], ['barlow', 'Barlow Twins']];
export function ArmsFigure() {
  return <Figure id="arms"><Canvas max={360} height={SHOWN.length * 29 + 53} label={SHOWN.map(([k, n]) => `${n}: ${k === 'agreement' ? 'z is a point' : `${fixed(mean(ARMS[k].z_rank), 1)} directions of z`}, score ${fixed(mean(ARMS[k].few), 2)}`).join('. ')}>
    {E => { const g = 12, w = (E - g) / 2, A = v => 4 + v / 32 * (w - 36), B = v => w + g + 4 + (v - 0.5) / 0.45 * (w - 38), y1 = 34 + SHOWN.length * 29; return <g>
      <T x={2} y={11} a="start" c={ink.muted}>directions of z</T><T x={w + g + 2} y={11} a="start" c={ink.muted}>share right</T>
      {SHOWN.map(([k, n], i) => { const y = 31 + i * 29; return <g key={k}>{k === 'agreement' ? <g><T x={2} y={y} a="start" c={ink.text}>{n}</T><T x={2} y={y + 14} a="start" c={ink.muted}>z is a point</T></g> : <Row X={A} y={y} values={ARMS[k].z_rank} name={n} E={w} digits={1} />}<Row X={B} y={y} values={ARMS[k].few} name="" E={E} digits={2} /></g>; })}
      {[0, 32].map(v => <T key={v} x={A(v) + (v ? 0 : 3)} y={y1 + 12}>{v}</T>)}{[0.5, 0.9].map(v => <T key={v} x={B(v) + (v < 0.6 ? 4 : 0)} y={y1 + 12}>{v}</T>)}</g>; }}
  </Canvas><Key items={[{ name: 'one office, one training', shape: 'circle', c: ink.neutral }, { name: 'mean of ten', line: true, c: ink.text }]} /></Figure>;
}

export function QuestionsFigure() {
  const list = STRICTNESS.filter(g => g.d === 16);
  return <Figure id="questions"><Canvas max={330} height={7 * 19 + 47} label={`Sixteen boxes. ${list.map(g => `Strictness ${g.strict}: ${FUNCTIONS.map((f, i) => `${f} ${Math.round(100 * g.use[i])}%`).join(', ')}.`).join(' ')}`}>
    {E => { const x0 = 94, w = (E - x0 - 2) / list.length; return <g>
      {ORDER.map((q, i) => <g key={q}><T x={x0 - 5} y={16 + i * 19} a="end" c={ink.text}>{FUNCTIONS[q]}</T>{list.map((g, k) => <g key={k}><R x={x0 + k * w} y={2 + i * 19} w={w} h={19} c={ink.axis} r={0} sw={0.8} />{g.use[q] > 0.004 && <C x={x0 + (k + 0.5) * w} y={11.5 + i * 19} r={Math.min(w / 2, 9.5) * Math.sqrt(g.use[q])} c={ink.text} fill={ink.text} sw={0.6} />}</g>)}</g>)}
      {list.map((g, k) => <T key={k} x={x0 + (k + 0.5) * w} y={7 * 19 + 16}>{String(g.strict).replace(/^0/, '')}</T>)}<T x={(x0 + E) / 2} y={7 * 19 + 33}>strictness</T></g>; }}
  </Canvas><p className="ssld-caption-note">The area of a dot is the share of the boxes spent on that question.</p></Figure>;
}

export function WidthFigure() {
  const d = [8, 32, 128, 512].filter(k => WIDTH[`${k}|strictness 3`]), shapes = { 8: 'circle', 32: 'square', 128: 'triangle', 512: 'diamond' }, strict = [0.3, 1, 3, 10, 30], ys = [0.55, 0.92], floor = mean(ARMS.untrained.few);
  const score = key => mean(WIDTH[key].few);
  return <Figure id="width"><Canvas max={340} height={306} label={`Share right with 8 and 8 labels. Same weight .005: ${d.map(k => `width ${k} ${fixed(score(`${k}|weight 0.005`), 2)}`).join(', ')}. Same weight .5: ${d.map(k => `width ${k} ${fixed(score(`${k}|weight 0.5`), 2)}`).join(', ')}. By strictness: ${d.map(k => `width ${k}: ${strict.map(s => fixed(score(`${k}|strictness ${s}`), 2)).join(', ')}`).join('; ')}.`}>
    {E => { const a = plot({ x0: 34, x1: E - 14, y0: 24, y1: 112, xs: [0, d.length - 1], ys }), b = plot({ x0: 34, x1: E - 14, y0: 170, y1: 258, xs: [0, 4], ys }), frame = p => [0.6, 0.7, 0.8, 0.9].map(v => <g key={v}><T x={28} y={p.y(v) + 3.6} a="end">{num(v, 1)}</T><L plain c={ink.axis} dash="1 4" p={[[32, p.y(v)], [E - 6, p.y(v)]]} /></g>); return <g>
      <T x={2} y={11} a="start" c={ink.text} b>the same weight at every width</T>{frame(a)}<L plain c={ink.muted} sw={1.6} dash="1.5 3" p={[[32, a.y(floor)], [E - 6, a.y(floor)]]} />
      {[['0.005', '7 3'], ['0.5', undefined]].map(([o, dash]) => <g key={o}><L plain sw={2} c={ink.neutral} dash={dash} p={d.map((k, i) => [a.x(i), a.y(score(`${k}|weight ${o}`))])} />{d.map((k, i) => <Mark key={k} x={a.x(i)} y={a.y(score(`${k}|weight ${o}`))} shape={shapes[k]} c={ink.text} size={4} hollow={k === 8} />)}</g>)}
      {d.map((k, i) => <T key={k} x={a.x(i)} y={126}>{k}</T>)}<T x={(34 + E) / 2} y={141}>width d</T>
      <T x={2} y={157} a="start" c={ink.text} b>the same strictness</T>{frame(b)}<L plain c={ink.muted} sw={1.6} dash="1.5 3" p={[[32, b.y(floor)], [E - 6, b.y(floor)]]} />
      {d.map(k => <g key={k}><L plain sw={1.2} c={ink.line} p={strict.map((s, i) => [b.x(i), b.y(score(`${k}|strictness ${s}`))])} />{strict.map((s, i) => <Mark key={s} x={b.x(i)} y={b.y(score(`${k}|strictness ${s}`))} shape={shapes[k]} c={ink.text} size={4} hollow={k === 8} />)}</g>)}
      {strict.map((s, i) => <T key={s} x={b.x(i)} y={272}>{String(s).replace(/^0/, '')}</T>)}<T x={(34 + E) / 2} y={288}>strictness: weight × (d − 1)</T></g>; }}
  </Canvas><Key items={[{ name: 'weight 0.5', line: true, c: ink.neutral }, { name: 'weight 0.005', line: true, dash: '7 3', c: ink.neutral }, { name: 'untrained encoder', line: true, dash: '1.5 3', c: ink.muted }, ...d.map(k => ({ name: `width ${k}`, shape: shapes[k], c: ink.text, hollow: k === 8 }))]} /></Figure>;
}

export function ShiftFigure() {
  const rows = [['measurements', 'hand-made rule', 'square', undefined], ['vicreg', 'VICReg', 'circle', undefined], ['barlow', 'Barlow Twins', 'diamond', undefined], ['cca', 'linear CCA', 'triangle', '6 3'], ['labels', 'labels only', 'cross', '2 3']], ys = [0.6, 1];
  return <Figure id="shift"><Canvas max={320} height={192} label={`Share right with 8 and 8 labels when the case moves by up to 1.5 or up to 3 pixels. ${rows.map(([k, n]) => `${n}: ${fixed(mean(SHIFT['1.5'][k]), 2)} and ${fixed(mean(SHIFT['3'][k]), 2)}`).join('. ')}.`}>
    {E => { const b = plot({ x0: 58, x1: E - 34, y0: 14, y1: 150, xs: [0, 1], ys }); return <g>
      {[0.6, 0.7, 0.8, 0.9, 1].map(v => <g key={v}><T x={30} y={b.y(v) + 3.6} a="end">{num(v, 1)}</T><L plain c={ink.axis} dash="1 4" p={[[34, b.y(v)], [E - 6, b.y(v)]]} /></g>)}
      {rows.map(([k, , shape, dash]) => { const p = ['1.5', '3'].map((s, i) => [b.x(i), b.y(mean(SHIFT[s][k]))]); return <g key={k}><L plain sw={1.8} c={ink.neutral} dash={dash} p={p} />{p.map(([x, y], i) => <Mark key={i} x={x} y={y} shape={shape} c={ink.text} size={4.4} hollow={shape === 'diamond'} />)}</g>; })}
      <T x={b.x(0)} y={168}>1.5</T><T x={b.x(1)} y={168}>3</T><T x={(34 + E) / 2} y={184}>moved by up to (pixels)</T></g>; }}
  </Canvas><Key items={rows.map(([k, n, shape]) => ({ name: `${n}: ${fixed(mean(SHIFT['1.5'][k]), 2)}, then ${fixed(mean(SHIFT['3'][k]), 2)}`, shape, c: ink.text, hollow: shape === 'diamond' }))} /></Figure>;
}
