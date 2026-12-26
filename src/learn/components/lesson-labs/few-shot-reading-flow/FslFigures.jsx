import { C, Canvas, Figure, Key, L, Mark, Picture, R, T, fixed, ink, num, signed } from './FslShared.jsx';
import results from '../../../data/few-shot-results.js';

/* Drawings of the lesson Few-Shot Learning & N-Way K-Shot Setup. Every one fits the narrowest column (236 units). */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
export const percent = (v, digits = 0) => `${fixed(100 * v, digits)}%`;
const middle = a => a.reduce((s, v) => s + v, 0) / a.length;
const deviation = a => { const m = middle(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };

export const looks = {
  'raw pixels': { name: 'raw pixels', shape: 'circle', c: ink.pixels, dash: '2 4' },
  'stroke directions': { name: 'stroke directions, no training', shape: 'triangle', c: ink.strokes, dash: '7 4' },
  'trained encoder': { name: 'encoder trained on other signs', shape: 'square', c: ink.encoder },
};

/** Axes with ticks; `b` is a plot(). */
export function Axes({ b, xs, ys, x0, x1, y0, y1, xName, yName, xText = num, yText = num }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {xs.map(v => <T key={`x${v}`} x={b.x(v)} y={y1 + 13}>{xText(v)}</T>)}{ys.map(v => <T key={`y${v}`} x={x0 - 4} y={b.y(v) + 3.5} a="end">{yText(v)}</T>)}
    <T x={(x0 + x1) / 2} y={y1 + 27}>{xName}</T><T x={2} y={10} a="start">{yName}</T></g>;
}

/** One example picture with its frame: a double line for an example on the card, a plain one for a query. */
export function Example({ sign, writer, x, y, size }) {
  return <g><R x={x - 2} y={y - 2} w={size + 4} h={size + 4} c={ink.support} sw={2.4} r={1} /><Picture sign={sign} writer={writer} x={x} y={y} size={size} /></g>;
}

const firstCard = [4, 10, 16, 19, 22], secondCard = [13, 22, 7];
export function CardFigure() {
  return <Figure id="card"><Canvas label="A card with five signs in a row, one drawing of each, labelled 1 to 5. Under every sign wait three query drawings of the same sign by other writers. A second, smaller card shows three signs; the sign that had label 5 on the first card has label 2 there." height={262} max={330}>
    {E => { const size = 30, gap = (E - 14 - 5 * size) / 4, at = i => 7 + i * (size + gap), g2 = 40; return <g>
      <T x={2} y={10} a="start" c={ink.support}>the card: 5 ways, 1 shot</T>
      {firstCard.map((s, i) => <g key={s}><Example sign={s} writer={(i * 7 + 2) % 20} x={at(i)} y={18} size={size} /><T x={at(i) + size / 2} y={64} b c={ink.text}>{i + 1}</T>
        {[0, 1, 2].map(k => <Picture key={k} sign={s} writer={(i * 7 + 5 + 3 * k) % 20} x={at(i)} y={86 + k * (size + 4)} size={size} />)}</g>)}
      <T x={2} y={80} a="start">the queries: 3 of each sign</T>
      <L plain c={ink.axis} p={[[2, 194], [E - 2, 194]]} />
      <T x={2} y={209} a="start" c={ink.support}>another card: 3 ways</T>
      {secondCard.map((s, i) => <g key={s}><Example sign={s} writer={(i * 5 + 1) % 20} x={7 + i * (size + g2)} y={216} size={size} /><T x={7 + i * (size + g2) + size + 11} y={235} b c={ink.text}>{i + 1}</T></g>)}</g>; }}
  </Canvas><p className="fsl-caption-note">The last sign of the first card, label 5, is the middle sign of the second card. There its label is 2.</p></Figure>;
}

export function WritersFigure() {
  return <Figure id="writers"><Canvas label="Top row: one sign drawn by seven writers, leaning, wide, narrow, thin and thick. Bottom row: four different signs of one family, which differ in one stroke." height={106} max={330}>
    {E => { const size = 28, gap = (E - 8 - 7 * size) / 6, at = i => 4 + i * (size + gap); return <g>
      <T x={2} y={10} a="start">one sign, seven writers</T>{[0, 3, 5, 8, 11, 14, 17].map((w, i) => <Picture key={w} sign={10} writer={w} x={at(i)} y={16} size={size} />)}
      <T x={2} y={62} a="start">four signs, one writer</T>{[0, 1, 2, 3].map(s => <Picture key={s} sign={s} writer={4} x={at(s)} y={68} size={size} />)}</g>; }}
  </Canvas></Figure>;
}

const traced = { A: [2, 5, 8], B: [4, 5, 6], C: [1, 4, 7, 8, 9] }, asked = [['A', [2, 5]], ['B', [4, 5]], ['C', [2, 5, 8, 9]]];
export function TraceFigure() {
  const cell = 9.5, grid = (x, y, on, other) => <g>{range(1, 9, 8).map(n => { const cx = x + ((n - 1) % 3) * cell, cy = y + Math.floor((n - 1) / 3) * cell, a = on.includes(n), differs = other && a !== other.includes(n);
    return <g key={n}><R x={cx} y={cy} w={cell} h={cell} c="#4a4640" sw={1} r={0} fill={a ? ink.text : ink.fill} />{differs && <Mark x={cx + cell / 2} y={cy + cell / 2} shape="cross" size={2.4} c={ink.wrong} />}</g>; })}</g>;
  return <Figure id="trace"><Canvas label="Three examples A, B and C on a grid of 3 by 3 cells, and three queries. Crosses mark the cells where query and example differ. Query A differs in 1, 3 and 7 cells and is called A. Query B differs in 3, 1 and 5 cells and is called B. Query C differs in 1, 5 and 5 cells and is wrongly called A." height={210} max={320}>
    {E => { const col = i => 64 + i * ((E - 72) / 3), row = j => 62 + j * 50; return <g>
      <T x={4} y={24} a="start" c={ink.support}>card</T><T x={4} y={52} a="start">queries</T>
      {Object.entries(traced).map(([name, on], i) => <g key={name}><R x={col(i) - 2} y={8} w={3 * cell + 4} h={3 * cell + 4} c={ink.support} sw={2.4} r={1} />{grid(col(i), 10, on)}<T x={col(i) + 3 * cell + 9} y={28} b c={ink.text}>{name}</T></g>)}
      {asked.map(([truth, on], j) => { const d = Object.values(traced).map(t => range(1, 9, 8).filter(n => t.includes(n) !== on.includes(n)).length), best = d.indexOf(Math.min(...d)); return <g key={truth}>
        {grid(4, row(j), on)}<T x={40} y={row(j) + 18} b c={ink.text}>{truth}</T>
        {Object.values(traced).map((t, i) => <g key={i}>{grid(col(i), row(j), on, t)}<T x={col(i) + 3 * cell + 10} y={row(j) + 18} b={i === best} c={i !== best ? ink.muted : 'ABC'[best] === truth ? ink.text : ink.wrong}>{d[i]}</T></g>)}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'a cell where query and example differ', shape: 'cross', c: ink.wrong }]} /></Figure>;
}

/** Counts of cards with each number of right answers out of 75. */
const bars = counts => { const h = Array(76).fill(0); counts.forEach(k => { h[k] += 1; }); return h; };
const ranked = [...results.six.pixels].sort((a, b) => a - b);
export const opening = { low: ranked[29] / 75, high: ranked[570] / 75 };
export function HistogramFigure() {
  const h = bars(results.six.pixels), top = Math.max(...h), low = opening.low * 75, high = opening.high * 75, mean = middle(results.six.pixels);
  return <Figure id="histogram"><Canvas label={`How many of 600 cards got each score. The scores run from ${percent(ranked[0] / 75)} to ${percent(ranked[599] / 75)} around a mean of ${percent(mean / 75)}. The two scores of the opening, ${percent(opening.low)} and ${percent(opening.high)}, are marked. A shaded band from 12% to 29% shows where guessing usually ends up.`} height={190} max={340}>
    {E => { const g = { x0: 28, x1: E - 14, y0: 36, y1: 152 }, b = plot({ ...g, xs: [0, 60], ys: [0, top] }), w = (g.x1 - g.x0) / 60; return <g>
      <R x={b.x(8.5)} y={g.y0} w={b.x(22.5) - b.x(8.5)} h={g.y1 - g.y0} c="none" fill="#6e675c" o={0.35} r={0} /><T x={b.x(15.5)} y={48}>guessing</T>
      {h.slice(0, 61).map((n, k) => (n ? <R key={k} x={b.x(k) - w / 2 + 0.2} y={b.y(n)} w={w - 0.4} h={g.y1 - b.y(n)} c="none" sw={0} r={0} fill={k === low || k === high ? ink.support : ink.pixels} /> : null))}
      <Axes b={b} xs={[0, 15, 30, 45, 60]} ys={[20, 40]} {...g} xText={v => percent(v / 75)} xName="score of the card" yName="number of cards" />
      <T x={b.x(low)} y={30} c={ink.support}>{percent(opening.low)}</T><T x={b.x(high)} y={30} c={ink.support}>{percent(opening.high)}</T>
      {[low, high].map(v => <L key={v} plain c={ink.support} dash="3 3" p={[[b.x(v), 34], [b.x(v), b.y(h[v]) - 1]]} />)}</g>; }}
  </Canvas><Key items={[{ name: 'cards with this score', shape: 'square', c: ink.pixels }, { name: 'the two cards of the opening', shape: 'square', c: ink.support }, { name: 'where guessing lands on 95% of cards (shaded)', shape: 'square', c: '#4d483f' }]} /></Figure>;
}

export const causes = [{ name: 'which signs', c: ink.support, dash: undefined }, { name: 'which examples', c: ink.encoder }, { name: 'which queries', c: ink.pixels }];
export function CausesFigure() {
  const rows = Object.entries(results.spread).map(([name, { v }]) => { const p = [v[0], v[1], v[2] / 15], s = p[0] + p[1] + p[2]; return { name, share: p.map(x => x / s), total: Math.sqrt(s) }; });
  return <Figure id="causes"><Canvas label={`Shares of the three causes in the variance of a card’s score. ${rows.map(r => `${r.name} shot: signs ${percent(r.share[0])}, examples ${percent(r.share[1])}, queries ${percent(r.share[2])}`).join('. ')}.`} height={rows.length * 34 + 6} max={340}>
    {E => <g>{rows.map(({ name, share, total }, i) => { const y = 4 + i * 34; let x = 4; const [what, shot] = name.split(', '); return <g key={name}><T x={4} y={y + 9} a="start" c={ink.text}>{`${what}, ${shot} ${shot === '1' ? 'shot' : 'shots'}`}</T><T x={E - 4} y={y + 9} a="end">{`spread ${fixed(100 * total, 1)}`}</T>
      {share.map((s, k) => { const w = s * (E - 8), left = x; x += w; return <g key={k}><R x={left} y={y + 13} w={w} h={14} c={ink.ground} sw={1.5} r={0} fill={causes[k].c} />{s > 0.075 && <Dark x={left + w / 2} y={y + 23.5}>{percent(s)}</Dark>}</g>; })}</g>; })}</g>}
  </Canvas><Key items={causes.map(({ name, c }) => ({ name, shape: 'square', c }))} /></Figure>;
}
const Dark = ({ x, y, children }) => <T x={x} y={y} c="#0a0a0a" plain>{children}</T>;

export function WaysFigure() {
  const e = results.ways.exact, d = results.ways.dealt;
  return <Figure id="ways"><Canvas label={`Accuracy with one example against the number of ways. The exact mean falls from ${percent(e[0])} at 2 ways to ${percent(e[3])} at 5 and ${percent(e[18])} at 20. Guessing falls from 50% to 5%. The mistaken rule, two-way accuracy to the power N minus 1, falls much faster.`} height={196} max={340}>
    {E => { const g = { x0: 34, x1: E - 10, y0: 18, y1: 158 }, b = plot({ ...g, xs: [2, 20], ys: [0, 0.8] }), line = f => range(2, 20, 18).map(n => [b.x(n), b.y(f(n))]); return <g>
      <Axes b={b} xs={[2, 5, 10, 15, 20]} ys={[0, 0.2, 0.4, 0.6, 0.8]} {...g} yText={v => percent(v)} xName="ways N" yName="accuracy" />
      <L plain c={ink.muted} dash="2 4" sw={2} p={line(n => 1 / n)} /><L plain c={ink.wrong} dash="7 4" sw={2} p={line(n => e[0] ** (n - 1))} /><L plain c={ink.text} sw={2.6} p={line(n => e[n - 2])} />
      {Object.entries(d).map(([n, [m]]) => <Mark key={n} x={b.x(Number(n))} y={b.y(m)} hollow c={ink.support} size={3.6} />)}</g>; }}
  </Canvas><Key items={[{ name: 'mean over every possible card', line: true, c: ink.text }, { name: 'mean of 2,000 dealt cards', shape: 'circle', hollow: true, c: ink.support }, { name: '“every rival is a new coin toss”', line: true, dash: '7 4', c: ink.wrong }, { name: 'guessing', line: true, dash: '2 4', c: ink.muted }]} /></Figure>;
}

/* Two signs as clouds of examples, drawn for the sentence about averaging: one fixed draw. */
const cloud = [[-0.9, 1.1], [0.7, 0.4], [-0.3, -1.2], [1.1, -0.6], [-0.4, 0.5]], cloudB = [[0.6, 1.2], [-1.2, 0.1], [0.5, -0.9], [-0.2, 0.7], [0.8, -1.0]];
export function ShotsFigure() {
  return <Figure id="shots"><Canvas label="Two signs as circles of the same size, at three numbers of shots. With 1 shot the example lies anywhere in the circle. The mean of 2, and then of 5 examples, lies closer and closer to the centre. The circle, in which a query can fall, keeps its size." height={222} max={330}>
    {E => { const r = 27, s = 17, left = 78, right = E - 34; return <g>{[1, 2, 5].map((k, i) => { const y = 34 + i * 72; return <g key={k}>
      <T x={2} y={y + 3} a="start" c={ink.text}>{k === 1 ? '1 shot' : `${k} shots`}</T>
      {[[left + 6, cloud, ink.support], [right, cloudB, ink.encoder]].map(([x, pts, c]) => { const use = pts.slice(0, k), m = [0, 1].map(j => middle(use.map(p => p[j]))); return <g key={x}><C x={x} y={y} r={r + 3} c="#55514a" fill="none" /><Mark x={x} y={y} shape="cross" size={2.6} c={ink.muted} />
        {use.map(([a, d], j) => <Mark key={j} x={x + a * s} y={y + d * s} hollow size={2.8} c={c} />)}<Mark x={x + m[0] * s} y={y + m[1] * s} shape="diamond" size={3.6} c={c} /></g>; })}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'one example', shape: 'circle', hollow: true, c: ink.support }, { name: 'mean of the examples', shape: 'diamond', c: ink.support }, { name: 'true centre of the sign', shape: 'cross', c: ink.muted }, { name: 'where queries of the sign fall', shape: 'circle', hollow: true, c: '#8b857a' }]} /></Figure>;
}

export function PairFigure() {
  const { pixels, untrained } = results.six, count = new Map();
  pixels.forEach((k, i) => { const id = `${k},${untrained[i]}`; count.set(id, (count.get(id) ?? 0) + 1); });
  return <Figure id="pairs"><Canvas label="Each of 600 cards as a dot: its score with raw pixels across, with the untrained encoder upward. The dots form a cloud along the diagonal, more of them above it than below." height={226} max={330}>
    {E => { const g = { x0: 36, x1: E - 8, y0: 18, y1: 188 }, b = plot({ ...g, xs: [5, 65], ys: [5, 65] }); return <g>
      <Axes b={b} xs={[15, 30, 45, 60]} ys={[15, 30, 45, 60]} {...g} xText={v => percent(v / 75)} yText={v => percent(v / 75)} xName="raw pixels" yName="untrained encoder" />
      {[...count].map(([id, n]) => { const [x, y] = id.split(',').map(Number); return <C key={id} x={b.x(x)} y={b.y(y)} r={1.1 + 0.45 * n} c={ink.pixels} fill={ink.pixels} sw={0} />; })}
      <L plain c={ink.support} dash="7 4" sw={2} p={[[b.x(5), b.y(5)], [b.x(65), b.y(65)]]} /></g>; }}
  </Canvas><Key items={[{ name: 'one card (larger: several cards)', shape: 'circle', c: ink.pixels }, { name: 'both rules score the same', line: true, dash: '7 4', c: ink.support }]} /></Figure>;
}

const order = ['three measurements', 'raw pixels', 'untrained encoder', 'centred pixels', 'stroke directions', 'trained encoder', 'linear map'], learned = { 'trained encoder': 'encoder trained on other signs', 'linear map': 'linear map from other signs' };
export function RulesFigure() {
  const one = results.rules['5 ways, 1 shot'], five = results.rules['5 ways, 5 shots'];
  return <Figure id="rules"><Canvas label={`Accuracy of seven descriptions with 5 ways. ${order.map(k => `${k}: ${percent(one[k][0], 1)} with 1 shot, ${percent(five[k][0], 1)} with 5 shots`).join('. ')}. Guessing gives 20%.`} height={order.length * 32 + 34} max={340}>
    {E => { const b = plot({ x0: 10, x1: E - 10, y0: 0, y1: 1, xs: [0.2, 1], ys: [0, 1] }), y1 = order.length * 32 + 4; return <g>
      {[0.2, 0.4, 0.6, 0.8, 1].map(v => <g key={v}><L plain c={v === 0.2 ? ink.muted : '#2f2c28'} dash={v === 0.2 ? '2 4' : undefined} p={[[b.x(v), 4], [b.x(v), y1]]} /><T x={v === 1 ? E - 2 : v === 0.2 ? 2 : b.x(v)} a={v === 1 ? 'end' : v === 0.2 ? 'start' : 'middle'} y={y1 + 13}>{percent(v)}</T></g>)}
      <T x={E / 2} y={y1 + 26}>accuracy, 5 ways</T>
      {order.map((k, i) => { const y = 24 + i * 32; return <g key={k}><T x={14} y={y - 9} a="start" c={learned[k] ? ink.text : ink.neutral}>{learned[k] ?? k}</T>
        <L plain c="#4a4640" p={[[b.x(0.2), y], [b.x(five[k][0]), y]]} />
        {[[one, 'circle', ink.support], [five, 'square', ink.encoder]].map(([set, shape, c]) => <g key={shape}><L plain sw={2} c={c} p={[[b.x(set[k][0] - set[k][1]), y], [b.x(set[k][0] + set[k][1]), y]]} /><Mark x={b.x(set[k][0])} y={y} shape={shape} size={3.6} c={c} /></g>)}</g>; })}</g>; }}
  </Canvas><Key items={[{ name: '1 shot', shape: 'circle', c: ink.support }, { name: '5 shots', shape: 'square', c: ink.encoder }, { name: 'guessing', line: true, dash: '2 4', c: ink.muted }]} /></Figure>;
}
export { deviation, middle, signed };
