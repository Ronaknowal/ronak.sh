import { C, Canvas, Figure, Key, L, Mark, Picture, R, T, fixed, ink, num, signed } from './MtsShared.jsx';
import results from '../../../data/meta-split-results.js';
import signs from '../../../data/meta-split-signs.js';
import { mean } from '../../../data/meta-split-model.js';

/* Drawings of the lesson Meta-Train / Meta-Test Split. Every one fits the narrowest column (236 units). */

export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
export const parts = { past: { name: 'past: to learn from', c: ink.past, shape: 'square' }, choosing: { name: 'to choose on', c: ink.choosing, shape: 'diamond' }, exam: { name: 'for the exam', c: ink.exam, shape: 'circle' } };

/** Axes with ticks; `b` is a plot(). */
export function Axes({ b, xs, ys, x0, x1, y0, y1, xName, yName, xText = num, yText = num }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {xs.map(v => <T key={`x${v}`} x={b.x(v)} y={y1 + 13}>{xText(v)}</T>)}{ys.map(v => <T key={`y${v}`} x={x0 - 4} y={b.y(v) + 3.5} a="end">{yText(v)}</T>)}
    <T x={(x0 + x1) / 2} y={y1 + 27}>{xName}</T><T x={2} y={10} a="start">{yName}</T></g>;
}

const o = results.opening;
export function ShelfFigure() {
  const pages = [[640, 645, 650, 655], [0, 5, 10, 13]];
  const bars = [['the archive’s test', mean(o.promised), ink.wrong], ['the new notebook', mean(o.true), ink.exam], ['your old rule on it', mean(o.nothing), ink.pixels]];
  return <Figure id="shelf"><Canvas label={`An open past notebook with four signs, a new notebook with four other signs, and three scores: the archive’s test ${percent(mean(o.promised))}, the new notebook ${percent(mean(o.true))}, the old rule on the new notebook ${percent(mean(o.nothing))}.`} height={178} max={330}>
    {E => { const w = (E - 26) / 2, size = Math.min(23, (w - 22) / 4), from = 4, unit = (E - 60) / 1; return <g>
      {pages.map((row, i) => { const x = from + i * (w + 18), c = i ? ink.exam : ink.past; return <g key={i}>
        <T x={x} y={10} a="start" c={c}>{i ? 'a new notebook' : 'past notebooks'}</T>
        {!i && <R x={x + 5} y={21} w={w} h={size + 16} c={ink.axis} fill={ink.ground} o={1} />}<R x={x} y={17} w={w} h={size + 16} c={c} fill={ink.fill} o={1} sw={2} />
        {row.map((s, j) => <Picture key={s} sign={s} writer={i ? 20 : 0} x={x + 5 + j * ((w - 10 - size) / 3)} y={25} size={size} />)}</g>; })}
      {bars.map(([name, v, c], i) => { const y = 72 + i * 35; return <g key={name}><T x={4} y={y + 9} a="start">{name}</T>
        <R x={4} y={y + 14} w={unit * v} h={11} c="none" fill={c} r={0} /><T x={4 + unit * v + 6} y={y + 23} a="start" b c={c}>{percent(v)}</T></g>; })}
      </g>; }}
  </Canvas></Figure>;
}

/** The plane of two numbers. A and B are the examples on the card; the outline joins equal distances from A. */
export function TraceFigure() {
  const panels = [{ title: 'Bo draws sign A', query: [4, 0], says: 'ruler: A, right', ok: true, d: ['4', '9.25'] }, { title: 'Di draws sign A', query: [0, 4], says: 'ruler: B, wrong', ok: false, d: ['16', '3.25'] }];
  return <Figure id="trace"><Canvas label="Two panels with the same card: example A at (0, 0), example B at (3, 3). An outline around A, four units wide and two units high, joins the points that the ruler puts at distance 1 around A. Left, Bo’s drawing of A lies at (4, 0), along the wide direction: the ruler gives 4 to A and 9.25 to B. Right, Di’s drawing of A lies at (0, 4), across it: the ruler gives 16 to A and 3.25 to B." height={150} max={330}>
    {E => { const w = (E - 16) / 2, unit = Math.min(12.5, (w - 20) / 7.2); return <g>{panels.map((p, i) => { const ox = 4 + i * (w + 8) + 2.3 * unit + 3, oy = 92, at = ([a, b]) => [ox + a * unit, oy - b * unit]; return <g key={p.title}>
      <T x={4 + i * (w + 8)} y={10} a="start" c={ink.text}>{p.title}</T>
      <L plain c="#4a4640" p={[at([-2.3, 0]), at([4.7, 0])]} /><L plain c="#4a4640" p={[at([0, -1.7]), at([0, 5])]} />
      <L plain close c={ink.exam} sw={2} p={Array.from({ length: 48 }, (_, k) => at([2 * Math.cos(k * Math.PI / 24), Math.sin(k * Math.PI / 24)]))} />
      <Mark x={at([0, 0])[0]} y={at([0, 0])[1]} shape="square" hollow c={ink.support} /><T x={at([0, 0])[0] - 5} y={at([0, 0])[1] + unit + 13} a="end" c={ink.support} b>A</T>
      <Mark x={at([3, 3])[0]} y={at([3, 3])[1]} shape="square" hollow c={ink.support} /><T x={at([3, 3])[0] + 9} y={at([3, 3])[1] + 4} a="start" c={ink.support} b>B</T>
      <C x={at(p.query)[0]} y={at(p.query)[1]} r={5} c={ink.text} fill={ink.text} />
      <T x={4 + i * (w + 8)} y={131} a="start">{`to A ${p.d[0]}, B ${p.d[1]}`}</T><T x={4 + i * (w + 8)} y={145} a="start" b c={p.ok ? ink.text : ink.wrong}>{p.says}</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'examples on the card', shape: 'square', hollow: true, c: ink.support }, { name: 'the new drawing of A', shape: 'circle', c: ink.text }, { name: 'one usual spread around A', line: true, c: ink.exam }]} /></Figure>;
}

const block = { 0: 'past', 1: 'choosing', 2: 'exam' };
export function SquareFigure() {
  const { signs: rows, writers } = signs.grid, rowPart = i => block[Math.floor(i / 2)], columnPart = j => ['past', 'past', 'past', 'choosing', 'exam', 'exam'][j];
  return <Figure id="square"><Canvas label="A square of drawings: six signs from three scripts down, six writers across. Used are only three blocks along the diagonal: past signs by past writers, choosing signs by a choosing writer, exam signs by exam writers. The drawings outside the blocks are crossed out." height={E => 24 + 6 * Math.min(29, (E - 60) / 6) + 24} max={300}>
    {E => { const s = Math.min(29, (E - 60) / 6), x0 = 54, y0 = 22, x = j => x0 + j * s, y = i => y0 + i * s; return <g>
      <T x={x0 + 3 * s} y={11}>writers</T><T x={4} y={14} a="start">signs</T>
      {['past', 'choose', 'exam'].map((name, i) => <T key={name} x={4} y={y(2 * i + 1) + 4} a="start" c={parts[block[i]].c}>{name}</T>)}
      {rows.map((sign, i) => writers.map((w, j) => { const used = rowPart(i) === columnPart(j); return <g key={`${i}-${j}`} opacity={used ? 1 : 0.32}><Picture sign={sign} writer={w} x={x(j) + 1} y={y(i) + 1} size={s - 2} />{!used && <L plain c={ink.line} sw={1.5} p={[[x(j) + 3, y(i) + s - 3], [x(j) + s - 3, y(i) + 3]]} />}</g>; }))}
      <R x={x(0)} y={y(0)} w={3 * s} h={2 * s} c={parts.past.c} sw={2.6} r={0} /><R x={x(3)} y={y(2)} w={s} h={2 * s} c={parts.choosing.c} sw={2.6} r={0} dash="6 3" /><R x={x(4)} y={y(4)} w={2 * s} h={2 * s} c={parts.exam.c} sw={2.6} r={0} />
      {[[1.5, 'past'], [3.5, 'choose'], [5, 'exam']].map(([j, name], i) => <T key={name} x={x0 + j * s} y={y(6) + 14} c={parts[block[i]].c}>{name}</T>)}</g>; }}
  </Canvas><p className="mts-caption-note">Two rows are two signs of one script. Crossed out: drawings that belong to different groups by sign and by writer. They are used nowhere.</p></Figure>;
}

export function LevelsFigure() {
  const rows = [['past', [0, 1]], ['choosing', [3, 2]], ['exam', [20, 21]]];
  return <Figure id="levels"><Canvas label="Three cards, one from each group of signs. Every card has a support row of five framed examples and a query row of the same five signs by another writer." height={3 * 72 + 2} max={320}>
    {E => { const size = Math.min(26, (E - 78) / 5), gap = (E - 70 - 5 * size) / 4; return <g>{rows.map(([part, [a, b]], i) => { const y = 4 + i * 72; return <g key={part}>
      <R x={2} y={y} w={E - 4} h={66} c={parts[part].c} dash={part === 'choosing' ? '6 3' : undefined} sw={2} /><T x={8} y={y + 38} a="start" c={parts[part].c} b>{part === 'choosing' ? 'choose' : part}</T>
      {signs.cards[part].map((s, j) => <g key={s}><R x={58 + j * (size + gap) - 1.5} y={y + 4.5} w={size + 3} h={size + 3} c={ink.support} sw={2.2} r={1} /><Picture sign={s} writer={a} x={58 + j * (size + gap)} y={y + 6} size={size} /><Picture sign={s} writer={b} x={58 + j * (size + gap)} y={y + 36} size={size} /></g>)}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'support: the examples on the card', shape: 'square', hollow: true, c: ink.support }, { name: 'below them, without a frame: the queries', shape: 'square', c: ink.pixels }]} /></Figure>;
}

const describe = { clean: 'shares nothing', 'same writers': 'shares only hands', 'same scripts': 'shares only scripts', 'sibling signs': 'one stroke apart', 'same signs': 'drawn by other hands', 'very drawings': 'the same pictures' };
export function StripsFigure() {
  return <Figure id="strips"><Canvas label="Four signs of the exam, and below them four signs from each of the six past sets: clean, same writers, same scripts, sibling signs, same signs, very drawings." height={7 * 43 + 8} max={330}>
    {E => { const size = 25; return <g>{[['the exam', signs.strips.exam, 'the same for all six'], ...results.arms.map(a => [a, signs.strips[a], describe[a]])].map(([name, row, note], i) => { const y = 4 + i * 43 + (i ? 6 : 0); return <g key={name}>
      <T x={4} y={y + 9} a="start" c={i ? ink.text : ink.exam} b>{name}</T>
      {E > 300 ? <T x={4} y={y + 23} a="start">{note}</T> : null}
      {row.map(([s, w], j) => <Picture key={j} sign={s} writer={w} x={E - 4 - (4 - j) * (size + 4)} y={y + 1} size={size} />)}
      {i === 0 && <L plain c={ink.exam} sw={2} p={[[4, y + 38], [E - 4, y + 38]]} />}</g>; })}</g>; }}
  </Canvas></Figure>;
}

/** Dots for the worlds and a bar for the interval of the mean. */
function GapRow({ b, y, values, interval, c }) {
  return <g>{values.map((v, i) => <C key={i} x={b.x(v)} y={y + (i % 2 ? 2.4 : -2.4)} r={1.9} c={c} fill={c} sw={0} />)}<L plain c={ink.text} sw={2.4} p={[[b.x(interval[1]), y + 9], [b.x(interval[2]), y + 9]]} /><L plain c={ink.text} sw={2.4} p={[[b.x(interval[0]), y + 5.5], [b.x(interval[0]), y + 12.5]]} /></g>;
}
export function GapFigure() {
  const names = results.arms.slice(1), sizes = [['264', 'a quarter of the past'], ['64', 'all of the past']], all = sizes.flatMap(([s]) => names.flatMap(a => results.ladder[s].score[a].map((v, i) => v - results.ladder[s].score.clean[i])));
  const lo = Math.min(-0.03, ...all), hi = Math.max(...all, ...sizes.flatMap(([s]) => names.map(a => results.ladder[s].gap[a][2]))) + 0.005, row = 37;
  return <Figure id="gaps"><Canvas label={`Score with an overlap minus score with a clean past, in points. ${sizes.map(([s, t]) => `${t}: ${names.map(a => `${a} ${signed(100 * results.ladder[s].gap[a][0], 1)}`).join(', ')}`).join('. ')}.`} height={2 * (5 * row + 20) + 34} max={340}>
    {E => { const b = plot({ x0: 8, x1: E - 8, y0: 0, y1: 1, xs: [lo, hi], ys: [0, 1] }), end = 2 * (5 * row + 20) + 4; return <g>
      {sizes.map(([s, title], k) => { const top = k * (5 * row + 20); return <g key={s}><T x={4} y={top + 11} a="start" c={ink.exam}>{`overlap in ${title}`}</T>
        {names.map((a, i) => { const y = top + 22 + i * row; return <g key={a}><T x={4} y={y + 8} a="start" c={ink.text}>{a}</T><R x={b.x(-0.01)} y={y + 13} w={b.x(0.01) - b.x(-0.01)} h={19} c="none" fill="#6e675c" o={0.3} r={0} /><L plain c={ink.line} p={[[b.x(0), y + 13], [b.x(0), y + 32]]} /><GapRow b={b} y={y + 18} c={ink.past} values={results.ladder[s].score[a].map((v, j) => v - results.ladder[s].score.clean[j])} interval={results.ladder[s].gap[a]} /></g>; })}</g>; })}
      <L plain c={ink.axis} p={[[8, end], [E - 8, end]]} />{[0, 0.05, 0.1, 0.15].filter(v => v < hi).map(v => <T key={v} x={b.x(v)} y={end + 13}>{v ? `+${num(100 * v)}` : '0'}</T>)}<T x={E / 2} y={end + 27}>points above the clean past</T></g>; }}
  </Canvas><Key items={[{ name: 'one world', shape: 'circle', c: ink.past }, { name: 'mean, with its 95% interval', line: true, c: ink.text }, { name: 'within one point of clean (shaded)', shape: 'square', c: '#4d483f' }]} /></Figure>;
}

export function DialFigure({ id, series, label }) {
  const { steps } = results, top = Math.max(0.03, ...series.flatMap(s => results.dials[s.key].gap.map(g => g[2]))) + 0.004, low = Math.min(-0.01, ...series.flatMap(s => results.dials[s.key].gap.map(g => g[1]))) - 0.003;
  return <Figure id={id}><Canvas label={`${label} ${series.map(s => `${s.name}: ${steps.map((p, i) => `${p}: ${signed(100 * results.dials[s.key].gap[i][0], 1)}`).join(', ')}`).join('. ')}.`} height={178} max={340}>
    {E => { const g = { x0: 28, x1: E - 10, y0: 20, y1: 142 }, b = plot({ ...g, xs: [0, 4], ys: [low, top] }), at = i => b.x(0.25 + i * 0.875); return <g>
      <Axes b={{ x: v => at(steps.indexOf(v)), y: b.y }} xs={steps} ys={Array.from({ length: 12 }, (_, i) => i * (top > 0.11 ? 0.04 : 0.02)).filter(v => v < top)} {...g} yText={v => num(100 * v)} xName={id === 'writers' ? 'writers in the past' : 'scripts in the past'} yName="gap, points" />
      <L plain c={ink.line} dash="3 3" p={[[g.x0, b.y(0)], [g.x1, b.y(0)]]} />
      {series.map((s, k) => { const shift = (k - (series.length - 1) / 2) * 7; return <g key={s.key}><L plain c={s.c} dash={s.dash} sw={2.2} p={results.dials[s.key].gap.map((v, i) => [at(i) + shift, b.y(v[0])])} />
        {results.dials[s.key].gap.map((v, i) => <g key={i}><L plain c={s.c} sw={2} p={[[at(i) + shift, b.y(v[1])], [at(i) + shift, b.y(v[2])]]} /><Mark x={at(i) + shift} y={b.y(v[0])} shape={s.shape} c={s.c} size={3.6} /></g>)}</g>; })}</g>; }}
  </Canvas><Key items={series.map(s => ({ name: s.name, shape: s.shape, c: s.c }))} /></Figure>;
}

const c = results.choose, yard = [['past drawings', 'past drawings'], ['past signs, new hands', 'past signs, new hands'], ['new signs', 'new signs']];
export function ChooseFigure() {
  const nothing = mean(c.nothing), values = yard.flatMap(([k]) => [mean(c.promised[k]), mean(c.true[k])]), lo = Math.min(nothing, ...values) - 0.04;
  return <Figure id="choosing"><Canvas label={`Promised and true score of the setting chosen by three yardsticks. ${yard.map(([k]) => `${k}: promised ${percent(mean(c.promised[k]))}, true ${percent(mean(c.true[k]))}`).join('. ')}. Nothing learned: ${percent(nothing)}.`} height={176} max={340}>
    {E => { const b = plot({ x0: 10, x1: E - 12, y0: 0, y1: 1, xs: [lo, 1], ys: [0, 1] }); return <g>
      {yard.map(([k, name], i) => { const y = 14 + i * 44, p = mean(c.promised[k]), t = mean(c.true[k]); return <g key={k}><T x={10} y={y + 2} a="start" c={ink.text}>{name}</T><L plain c={ink.axis} p={[[10, y + 18], [E - 12, y + 18]]} /><L plain c={ink.pixels} dash="2 2" sw={2.4} p={[[b.x(nothing), y + 10], [b.x(nothing), y + 26]]} />
        <L p={[[b.x(p), y + 18], [b.x(t) + Math.sign(p - t) * 7, y + 18]]} c={ink.line} sw={2} plain={Math.abs(b.x(p) - b.x(t)) < 16} /><Mark x={b.x(p)} y={y + 18} shape="diamond" hollow c={ink.wrong} size={4.4} /><C x={b.x(t)} y={y + 18} r={4.4} c={ink.exam} fill={ink.exam} /></g>; })}
      <L plain c={ink.axis} p={[[10, 142], [E - 12, 142]]} />{[0.6, 0.7, 0.8, 0.9, 1].filter(v => v > lo + 0.02).map(v => <T key={v} x={b.x(v)} a={v === 1 ? 'end' : 'middle'} y={156}>{percent(v)}</T>)}<T x={E / 2} y={171}>share right, 5 ways, 1 shot</T></g>; }}
  </Canvas><Key items={[{ name: 'promised: the score that chose', shape: 'diamond', hollow: true, c: ink.wrong }, { name: 'true: on the exam signs', shape: 'circle', c: ink.exam }, { name: 'nothing learned, on the exam signs', line: true, dash: '2 4', c: ink.pixels }]} /></Figure>;
}

export function FreedomFigure() {
  const ridges = results.ridges.filter(r => r <= 1), all = results.ladder['64'].all, curve = a => ridges.map((_, i) => mean(all[a].map(w => w[i]))), floor = mean(results.floors['stroke directions']);
  const lines = [['very drawings', ink.wrong, 'diamond', 'the very drawings were in the past'], ['clean', ink.exam, 'circle', 'clean past']];
  return <Figure id="freedom"><Canvas label={`Score against caution, 64 past signs. ${lines.map(([a]) => `${a}: ${ridges.map((r, i) => `${r}: ${percent(curve(a)[i])}`).join(', ')}`).join('. ')}. Nothing learned ${percent(floor)}.`} height={186} max={340}>
    {E => { const g = { x0: 34, x1: E - 12, y0: 18, y1: 148 }, b = plot({ ...g, x0: 46, x1: E - 18, xs: [0, ridges.length - 1], ys: [0.7, 1] }); return <g>
      <Axes b={{ x: v => b.x(ridges.length - 1 - ridges.indexOf(v)), y: b.y }} xs={ridges} ys={[0.7, 0.8, 0.9, 1]} {...g} yText={v => percent(v)} xName="ridge: cautious → free" yName="share right" />
      <L plain c={ink.pixels} dash="2 4" sw={2} p={[[g.x0, b.y(floor)], [g.x1, b.y(floor)]]} />
      {lines.map(([a, colour, shape]) => <g key={a}><L plain c={colour} sw={2.3} p={curve(a).map((v, i) => [b.x(ridges.length - 1 - i), b.y(v)])} />{curve(a).map((v, i) => <Mark key={i} x={b.x(ridges.length - 1 - i)} y={b.y(v)} shape={shape} c={colour} size={3.4} />)}</g>)}</g>; }}
  </Canvas><Key items={[...lines.map(([, colour, shape, name]) => ({ name, shape, c: colour })), { name: 'nothing learned', line: true, dash: '2 4', c: ink.pixels }]} /></Figure>;
}
