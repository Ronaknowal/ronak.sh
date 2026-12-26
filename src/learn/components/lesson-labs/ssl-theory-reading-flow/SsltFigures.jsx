import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './SsltShared.jsx';
import { CLOUDS, FERRIES, FEW, ISLAND, N, PASS, POSITION, QUESTIONS, ROADS, bellValue, judge, pairTable, slowQuestions } from '../../../data/ssl-theory-model.js';

/* Drawings of the lesson Theoretical Foundations of SSL. */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
const bell = t => Math.exp(-t * t / 2);
export const scale = (a, b, x0, x1) => v => x0 + (v - a) / (b - a) * (x1 - x0);

/** The archipelago, 236 units wide and 92 high. `yes` fills places; `wrong` crosses them. */
export function Island({ E, y = 0, yes, wrong, closed = false, ferries = true, names = true, children }) {
  const dx = (E - 236) / 2, at = i => [POSITION[i][0] + dx, POSITION[i][1] + y];
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  const shorten = (i, j, r = 8.5) => { const [a, b] = [at(i), at(j)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [[a[0] + u[0] * r, a[1] + u[1] * r], [b[0] - u[0] * r, b[1] - u[1] * r]]; };
  const beside = i => { const w = [0, 90, 180, 270][i % 4] * Math.PI / 180, turn = i === 0 ? -1 : 1, o = i > 3 && i < 8 ? w + Math.PI / 2 : i > 7 ? Math.PI - w : w; return [9 * Math.cos(o) - 10 * turn * Math.sin(o), 9 * Math.sin(o) + 10 * turn * Math.cos(o)]; };
  const across = ([p, q], r = 5) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; return [[m[0] - r * n[0], m[1] - r * n[1]], [m[0] + r * n[0], m[1] + r * n[1]]]; };
  return <g>
    {ferries && FERRIES.map(([a, b]) => <L key={`${a}${b}`} plain c={ink.line} sw={1.6} dash="2 4" p={a === 8 ? range(0, 1, 24).map(t => [at(0)[0] + 7 + 102 * t, at(0)[1] + 7 + 68 * t * (1 - t)]) : shorten(a, b)} />)}
    {ROADS.map(e => { const shut = closed && PASS.some(p => same(p, e)), p = shorten(...e); return <g key={e.join()}><L plain c={shut ? ink.axis : ink.line} sw={shut ? 1 : 2.4} p={p} />
      {shut && <L plain c={ink.warn} sw={2.6} p={across(p)} />}</g>; })}
    {POSITION.map((_, i) => { const [x, v] = at(i), on = yes?.[i]; return <g key={i}><C x={x} y={v} r={7.6} c={on ? ink.yes : ink.line} fill={on ? ink.yes : ink.ground} />
      {names && <Name x={x} y={v} on={on}>{i}</Name>}{wrong?.[i] && <Mark x={x + beside(i)[0]} y={v + beside(i)[1]} shape="cross" size={3.6} c={ink.warn} />}</g>; })}
    {['A', 'B', 'C'].map((name, k) => <T key={name} x={[40, 118, 196][k] + dx} y={[56, 34, 56][k] + y + 3.6} b c={ink.text}>{name}</T>)}
    {children?.(at)}
  </g>;
}
/** The name of a place, dark on a filled disc. */
export function Name({ x, y, on, children }) {
  return <g className={on ? 'sslt-on' : undefined}><T x={x} y={y + 3.6} c={on ? '#0a0a0a' : ink.neutral}>{children}</T></g>;
}

export function MapFigure() {
  const photo = (x, y, name) => <g><R x={x} y={y} w={46} h={26} c={ink.text} fill={ink.fill} /><L plain c={ink.line} p={[[x + 4, y + 20], [x + 14, y + 9], [x + 22, y + 17], [x + 31, y + 7], [x + 42, y + 20]]} /><T x={x + 23} y={y + 37}>{name}</T></g>;
  return <Figure id="sslt-map">
    <Canvas label="Three islands A, B and C with four places each, joined along roads; ferries join the harbours 0, 4 and 8. Two photographs of one day come from the places 5 and 6." height={150} max={300}>
      {E => <g>{photo(E / 2 - 62, 4, 'morning')}{photo(E / 2 + 16, 4, 'evening')}<L plain c={ink.yes} sw={2.4} p={[[E / 2 - 16, 17], [E / 2 + 16, 17]]} />
        <Island E={E} y={54}>{at => <g><C x={at(5)[0]} y={at(5)[1]} r={10} c={ink.yes} fill="none" sw={2.2} /><C x={at(6)[0]} y={at(6)[1]} r={10} c={ink.yes} fill="none" sw={2.2} /></g>}</Island></g>}
    </Canvas>
    <Key items={[{ name: 'road along an island', line: true, c: ink.line }, { name: 'ferry, rarely taken', line: true, dash: '2 4', c: ink.line }, { name: 'two photographs of one day: partners', line: true, c: ink.yes }]} />
    <p className="sslt-caption-note">What nobody holding the camera can see: 0, 4 and 8 are the harbours.</p>
  </Figure>;
}

const SHUFFLED = [7, 2, 9, 0, 4, 11, 5, 1, 8, 3, 10, 6];
export function RenameFigure() {
  return <Figure id="sslt-rename">
    <Canvas label="The twelve places as numbers on a line. In order, one cut separates island A. After renaming the places of A lie scattered." height={112} max={340}>
      {E => { const x = scale(0, 11, 14, E - 14); return <g>{[[0, i => i, 'numbered island by island'], [58, i => SHUFFLED[i], 'the same places, renamed']].map(([y, number, title]) => <g key={y}>
        <T x={2} y={y + 11} a="start">{title}</T><L plain c={ink.axis} p={[[8, y + 30], [E - 8, y + 30]]} />
        {Array.from({ length: N }, (_, i) => <g key={i}><C x={x(number(i))} y={y + 30} r={6.6} c={ISLAND[i] === 0 ? ink.yes : ink.line} fill={ISLAND[i] === 0 ? ink.yes : ink.ground} /><Name x={x(number(i))} y={y + 30} on={ISLAND[i] === 0}>{'ABC'[ISLAND[i]]}</Name></g>)}
        {y === 0 && <L plain c={ink.text} sw={2.2} p={[[x(3.5), 18], [x(3.5), 44]]} />}</g>)}</g>; }}
    </Canvas>
    <p className="sslt-caption-note">Each mark is a place, with the letter of its island. Both numberings share 1.661 bits with the partner. The white line is one cut.</p>
  </Figure>;
}

export function StampFigure() {
  const rows = [['place and date', 1.661, 8.512], ['date covered', 1.661, 0], ['only the island', 1.428, 0]];
  return <Figure id="sslt-stamp">
    <Canvas label="Shared information. Place and date: 10.17 bits, of which 8.51 are the date. Date covered: 1.66. Only the island visible: 1.43." height={102} max={340}>
      {E => { const w = scale(0, 10.2, 0, E - 50); return <g>{rows.map(([name, a, b], i) => <g key={name}><T x={2} y={12 + i * 34} a="start">{name}</T>
        <R x={2} y={17 + i * 34} w={w(a)} h={11} c={ink.yes} fill={ink.yes} r={0} />{b > 0 && <R x={2 + w(a)} y={17 + i * 34} w={w(b)} h={11} c={ink.line} r={0} dash="3 3" />}
        <T x={8 + w(a + b)} y={26 + i * 34} a="start" c={ink.text}>{fixed(a + b, 2)}</T></g>)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'bits about the place', shape: 'square', c: ink.yes }, { name: 'bits about the date', shape: 'square', c: ink.line, hollow: true }]} />
  </Figure>;
}

const MIXED = [3, 6, 11, 8, 1, 10, 2, 4, 9, 5, 7, 0];
export function CircleFigure() {
  const T0 = pairTable();
  const ring = (cx, cy, order, joined) => { const at = i => { const w = 2 * Math.PI * order.indexOf(i) / N - Math.PI / 2; return [cx + 38 * Math.cos(w), cy + 38 * Math.sin(w)]; };
    return <g><C x={cx} y={cy} r={38} c={ink.axis} fill="none" sw={1} />
      {joined && Array.from({ length: N }, (_, i) => Array.from({ length: i }, (__, j) => (T0[i][j] > 0.03 ? <L key={`${i}-${j}`} plain c={ink.yes} sw={1.3} p={[at(i), at(j)]} /> : null)))}
      {Array.from({ length: N }, (_, i) => <g key={i}><C x={at(i)[0]} y={at(i)[1]} r={6.4} c={ink.line} fill={ink.ground} /><T x={at(i)[0]} y={at(i)[1] + 3.6} c={ink.text}>{'ABC'[ISLAND[i]]}</T></g>)}</g>; };
  const sorted = Array.from({ length: N }, (_, i) => i);
  return <Figure id="sslt-circle">
    <Canvas label="Twelve places spread evenly on a circle, sorted by island on the left, shuffled on the right. If every photograph has only its own partner, both have the loss -1.176. If days overlap, threads join frequent partners: they are short on the left, loss -0.715, and long on the right, loss 0.07." height={246} max={300}>
      {E => { const a = E / 4, b = 3 * E / 4; return <g><T x={2} y={10} a="start">only its own partner</T>{ring(a, 60, sorted)}{ring(b, 60, MIXED)}<T x={a} y={118} c={ink.text}>−1.176</T><T x={b} y={118} c={ink.text}>−1.176</T>
        <T x={2} y={134} a="start">days overlap</T>{ring(a, 184, sorted, true)}{ring(b, 184, MIXED, true)}<T x={a} y={242} c={ink.text}>−0.715</T><T x={b} y={242} c={ink.text}>{fixed(circleLoss(MIXED), 2)}</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'places that are partners in more than 3 of 100 cases', line: true, c: ink.yes }]} />
    <p className="sslt-caption-note">Each mark is a place, with the letter of its island; the number below a circle is its loss.</p>
  </Figure>;
}
export function circleLoss(order, T0 = pairTable(), tau = 0.5) {
  const w = i => 2 * Math.PI * order.indexOf(i) / N, same = (i, j) => Math.cos(w(i) - w(j));
  let near = 0, crowd = 0;
  for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < N; j++) { near += T0[i][j] * same(i, j) / N; s += Math.exp(same(i, j) / tau) / N; } crowd += Math.log(s) / N; }
  return -near / tau + crowd;
}

/** Questions as marks on the map: the size is the size of the answer, filled for plus, hollow for minus. */
export function SlowFigure() {
  const { questions, rates } = slowQuestions(pairTable());
  const about = [ISLAND.map(k => [2, -1, -1][k]), ISLAND.map(k => [0, 1, -1][k])];
  // The rates 2 and 3 are equal, so any turn of the two questions will do: show the pair that is easiest to read.
  const project = want => { const c = [1, 2].map(q => questions[q].reduce((s, v, i) => s + v * want[i], 0)), v = questions[1].map((a, i) => c[0] * a + c[1] * questions[2][i]), n = Math.sqrt(v.reduce((s, a) => s + a * a, 0) / N); return v.map(a => a / n); };
  const wave = [0, 1, 2].flatMap(() => [0, 1, 0, -1]).map(v => v * Math.sqrt(2));
  const rows = [['rate 1: the same answer everywhere', questions[0].map(Math.abs)], [`rate ${fixed(rates[1], 3)}: A against the rest`, project(about[0])], [`rate ${fixed(rates[2], 3)}: B against C`, project(about[1])], ['rate 0.36: changes along the road', wave]];
  return <Figure id="sslt-slow">
    <Canvas label="Four questions on the map: the same answer everywhere with rate 1; A against the rest and B against C with rate 0.973; one that changes along the road, with rate about 0.36." height={4 * 94} max={300}>
      {E => <g>{rows.map(([name, values], r) => { const dx = (E - 236) / 2; return <g key={name}><T x={2} y={r * 94 + 10} a="start">{name}</T>
        {ROADS.map(([a, b]) => <L key={`${a}-${b}`} plain c={ink.axis} p={[[POSITION[a][0] + dx, POSITION[a][1] * 0.8 + r * 94 + 14], [POSITION[b][0] + dx, POSITION[b][1] * 0.8 + r * 94 + 14]]} />)}
        {values.map((v, i) => <Mark key={i} x={POSITION[i][0] + dx} y={POSITION[i][1] * 0.8 + r * 94 + 14} c={v > 0 ? ink.yes : ink.text} hollow={v < 0} size={Math.max(1.4, 4.6 * Math.sqrt(Math.abs(v)))} />)}</g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'answer above 0', shape: 'circle', c: ink.yes }, { name: 'answer below 0', shape: 'circle', c: ink.text, hollow: true }]} />
    <p className="sslt-caption-note">The larger the mark, the larger the answer. A dot is an answer near 0.</p>
  </Figure>;
}

export const markKeys = [{ name: 'promised: at most this', line: true, c: ink.text }, { name: 'found', shape: 'diamond', c: ink.yes }, { name: 'the average alone leaves', shape: 'cross', c: ink.muted }];
/** Promise, finding and the average on one line from 0 to 1. */
export function Marks({ x0, x1, y, promise, found, average }) {
  const x = scale(0, 1, x0, x1), none = promise === null || promise > 1;
  return <g><L plain c={ink.axis} p={[[x0, y], [x1, y]]} />{[0, 0.5, 1].map(v => <L key={v} plain c={ink.axis} p={[[x(v), y - 3], [x(v), y + 3]]} />)}
    {none ? <L plain c={ink.line} dash="3 3" sw={2} p={[[x0, y - 8], [x1, y - 8]]} /> : <g><L plain c={ink.text} sw={3} p={[[x0, y], [x(promise), y]]} /><L plain c={ink.text} sw={3} p={[[x(promise), y - 7], [x(promise), y + 7]]} /></g>}
    <Mark x={x(average)} y={y} shape="cross" size={4} c={ink.muted} />{found !== null && <Mark x={x(found)} y={y} shape="diamond" size={3.8} c={ink.yes} />}</g>;
}
export function PromiseFigure() {
  const T0 = pairTable();
  return <Figure id="sslt-promise">
    <Canvas label="Unexplained share with three slow questions. Island A: promised 0.04, found 0.002, average 0.889. Far side of C: promised 0.333, found 0.318, average 0.556. Every other place: promise above 1, found 1, average 1." height={128} max={340}>
      {E => <g>{['A', 'far', 'other'].map((q, i) => { const r = judge(T0, QUESTIONS[q].yes, 3); return <g key={q}><T x={2} y={11 + i * 38} a="start">{QUESTIONS[q].name}{r.promise > 1 ? ' no promise' : ''}</T><Marks x0={8} x1={E - 10} y={27 + i * 38} {...r} /></g>; })}
        <T x={8} y={125}>0</T><T x={E / 2 - 1} y={125}>0.5</T><T x={E - 10} y={125}>1</T></g>}
    </Canvas>
    <Key items={markKeys} />
  </Figure>;
}

export function PassFigure() {
  const closed = pairTable({ pass: 0.005 }), rows = [['open road, k = 3', pairTable(), 3], ['pass nearly closed, k = 3', closed, 3], ['pass nearly closed, k = 4', closed, 4]];
  const wrong = judge(closed, QUESTIONS.C.yes, 3).wrong;
  return <Figure id="sslt-pass">
    <Canvas label="The road on island C is nearly closed at two points, so the places 10 and 11 are cut off from 8 and 9. With three questions kept, the places 8 and 9 are answered wrongly. Unexplained: open road 0.002, closed 0.342 with k = 3, 0.002 with k = 4." height={222} max={300}>
      {E => <g><Island E={E} yes={QUESTIONS.C.yes} closed wrong={wrong} />{rows.map(([name, T1, k], i) => { const r = judge(T1, QUESTIONS.C.yes, k); return <g key={name}><T x={2} y={108 + i * 36} a="start">{name}</T><Marks x0={8} x1={E - 10} y={123 + i * 36} {...r} /></g>; })}
        <T x={8} y={219}>0</T><T x={E / 2 - 1} y={219}>0.5</T><T x={E - 10} y={219}>1</T></g>}
    </Canvas>
    <Key items={[...markKeys, { name: 'beside a place: answered wrongly with k = 3', shape: 'cross', c: ink.warn }]} />
    <p className="sslt-caption-note">The question is “island C?”. Short red strokes: the pass.</p>
  </Figure>;
}

const DRAWS = Array.from({ length: 16 }, (_, i) => [bellValue((i + 0.5) / 16), bellValue((0.5 + (i + 1) * 0.6180339887) % 1)]);
export function SpreadFigure() {
  // Weights of least squares for 25 labels with noise of size 1: each weight has the spread 1 / sqrt(25 * variance).
  const clouds = [['spreads equal', [1, 1]], ['same total, uneven', [1.9, 0.1]]];
  return <Figure id="sslt-spread">
    <Canvas label="Two clouds with the same total variance 2. For the round one, sixteen fitted directions of the answer stay together. For the flat one they scatter up and down." height={132} max={320}>
      {E => <g>{clouds.map(([name, v], s) => { const cx = E * (0.25 + 0.5 * s), cy = 66, u = 17; return <g key={name}><T x={cx} y={10}>{name}</T>
        {FEW.slice(0, 130).map(i => CLOUDS.truth.points[i]).filter(([a, b]) => Math.abs(a) < 2.4 && Math.abs(b) < 2.4).map(([a, b], i) => <C key={i} x={cx + u * a * Math.sqrt(v[0])} y={cy - u * b * Math.sqrt(v[1])} r={1} c={ink.axis} fill={ink.axis} sw={1} />)}
        {DRAWS.map(([a, b], i) => { const w = [1 + a / Math.sqrt(25 * v[0]), b / Math.sqrt(25 * v[1])], n = Math.hypot(...w); return <L key={i} plain c={ink.yes} sw={1.2} p={[[cx, cy], [cx + 42 * w[0] / n, cy - 42 * w[1] / n]]} />; })}
        <T x={cx} y={128} c={ink.text}>{s ? '10.53' : '2'}</T></g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'outputs of single photographs', shape: 'circle', c: ink.axis }, { name: 'direction of the answer, from 16 samples of 25 labels', line: true, c: ink.yes }]} />
    <p className="sslt-caption-note">The true direction points to the right. Below: the sum of 1/variance.</p>
  </Figure>;
}

export function Axes({ x, y, x0, x1, y0, y1, xs, ys, xName }) {
  return <g><L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />{xs.map(v => <T key={v} x={x(v)} y={y1 + 13}>{String(v).replace('-', '−')}</T>)}{ys.map(v => <T key={v} x={x0 - 4} y={y(v) + 3.6} a="end">{String(v).replace('-', '−')}</T>)}<T x={(x0 + x1) / 2} y={y1 + 27}>{xName}</T></g>;
}
export function WaveFigure() {
  return <Figure id="sslt-wave">
    <Canvas label="The average wave of two clumps at -1 and +1 is cos t. The curve of the bell falls to 0 on both sides. The gap between them is shaded." height={172} max={340}>
      {E => { const g = { x0: 26, x1: E - 8, y0: 8, y1: 138 }, x = scale(-5, 5, g.x0, g.x1), y = scale(-1, 1, g.y1, g.y0), ts = range(-5, 5, 100); return <g>
        <L plain close c="none" fill={ink.muted} o={0.28} p={[...ts.map(t => [x(t), y(bell(t))]), ...[...ts].reverse().map(t => [x(t), y(Math.cos(t))])]} />
        <Axes {...g} x={x} y={y} xs={[-4, 0, 4]} ys={[-1, 0, 1]} xName="speed of the wave, t" />
        <L plain c={ink.bell} dash="7 4" sw={2.4} p={ts.map(t => [x(t), y(bell(t))])} /><L plain c={ink.yes} sw={2.4} p={ts.map(t => [x(t), y(Math.cos(t))])} /></g>; }}
    </Canvas>
    <Key items={[{ name: 'two clumps at −1 and +1', line: true, c: ink.yes }, { name: 'the bell', line: true, dash: '7 4', c: ink.bell }, { name: 'the gap', shape: 'square', c: '#55514a' }]} />
  </Figure>;
}

export function FoldFigure() {
  const kinds = [['truth', 'truth'], ['square', 'square'], ['fold', 'fold']];
  return <Figure id="sslt-fold">
    <Canvas label="The same photographs under three pairs of outputs. Truth: a round cloud, north and south in separate halves. Square: a parabola. Fold: a round cloud again, but near and far from the middle, with north on the upper half and south on the lower half." height={kinds.length * 104} max={260}>
      {E => <g>{kinds.map(([key, name], r) => { const cx = E / 2 + 20, cy = 52 + r * 104, u = 15; return <g key={key}><T x={2} y={cy + 3} a="start" c={ink.text}>{name}</T>
        <L plain c={ink.axis} p={[[cx - 46, cy], [cx + 46, cy]]} /><L plain c={ink.axis} p={[[cx, cy - 46], [cx, cy + 46]]} />
        {FEW.slice(0, 170).map(i => [CLOUDS.truth.points[i], CLOUDS[key].points[i], i]).filter(([, z]) => Math.abs(z[0]) < 3 && Math.abs(z[1]) < 3).map(([s, z, i]) => <Mark key={i} x={cx + u * z[0]} y={cy - u * z[1]} size={1.5} shape={s[0] > 0 ? 'triangle' : 'circle'} hollow={s[0] <= 0} c={s[0] > 0 ? ink.yes : ink.text} />)}</g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'photograph from the north', shape: 'triangle', c: ink.yes }, { name: 'from the south', shape: 'circle', hollow: true, c: ink.text }]} />
    <p className="sslt-caption-note">Across: first output. Up: second output.</p>
  </Figure>;
}
