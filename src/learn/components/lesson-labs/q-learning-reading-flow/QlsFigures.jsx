import { Canvas, Figure, Key, L, C, R, STYLE, T, Waiting, ink, num, useSaved } from './QlsShared.jsx';
import { bestActions, slowGuess } from '../../../data/q-learning-models.js';

/* Drawings of the Q-learning and SARSA lesson. */

const STEP = [[0, -1], [0, 1], [-1, 0], [1, 0]]; // up, down, left, right as (x, y)

/** The cliff. children(X, Y, u) get the centre of a column or row and the size of a cell. */
export function Board({ E, top = 0, first = 0, columns = 12, names = true, children }) {
  const u = (E - 2) / columns, X = c => 1 + (c + 0.5) * u, Y = r => top + 1 + (r - first + 0.5) * u, rows = 4 - first;
  const drop = Math.min(10, columns - 1);
  return <g>
    <R x={1} y={top + 1} w={E - 2} h={rows * u} r={0} c="none" fill={ink.fill} />
    <R x={X(1) - u / 2} y={Y(3) - u / 2} w={drop * u} h={u} r={0} c="none" fill={ink.cliff} />
    {Array.from({ length: columns + 1 }, (_, i) => <L key={`c${i}`} plain c="#3a3631" sw={0.8} p={[[1 + i * u, top + 1], [1 + i * u, top + 1 + (i > 1 && i <= drop ? rows - 1 : rows) * u]]} />)}
    {Array.from({ length: rows + 1 }, (_, i) => <L key={`r${i}`} plain c="#3a3631" sw={0.8} p={[[1, top + 1 + i * u], [E - 1, top + 1 + i * u]]} />)}
    {children && children(X, Y, u)}
    {names && <g><T x={X(0)} y={Y(3) + 3.6} c={ink.text} b>S</T>{columns === 12 && <T x={X(11)} y={Y(3) + 3.6} c={ink.text} b>G</T>}</g>}
  </g>;
}
const size = (rows = 4, columns = 12, extra = 0) => E => rows * (E - 2) / columns + 2 + extra;

/* ------------------------------------------------------------ opening */

export function MapFigure() {
  return <Figure id="qls-map">
    <Canvas label="A grid of 4 rows and 12 columns. The start S is the bottom left cell, the goal G the bottom right cell. The ten cells between them in the bottom row are the drop." max={430} height={size()}>
      {E => <Board E={E}>{(X, Y) => <T x={(X(1) + X(10)) / 2} y={Y(3) + 3.6} c={ink.bad} halo={0.1}>the drop</T>}</Board>}
    </Canvas>
    <Key items={[{ name: 'S: start', shape: 'square', c: ink.text }, { name: 'G: goal, the only cell that ends an episode', shape: 'square', c: ink.text }, { name: 'the drop: pay −100, back to S, carry on', shape: 'square', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 1 */

export function CellFigure() {
  return <Figure id="qls-cell">
    <Canvas label="The same cell twice. On one side it holds one number, V = −9. On the other side it is cut into four triangles, one for each action: up −11, down −113, left −11, right −9. Right is the largest." max={280} height={118}>
      {E => { const w = 92, x1 = E * 0.25 - w / 2 + 2, x2 = E * 0.75 - w / 2 - 2, y = 20, m = x2 + w / 2, n = y + w / 2;
        return <g>
          <T x={x1 + w / 2} y={12} c={ink.neutral}>one value</T><T x={m} y={12} c={ink.neutral}>four values</T>
          <R x={x1} y={y} w={w} h={w} r={0} c={ink.line} fill={ink.fill} /><T x={x1 + w / 2} y={n + 4} c={ink.text}>V = −9</T>
          <L plain close c="none" sw={0} fill={ink.max} o={0.28} p={[[x2 + w, y], [x2 + w, y + w], [m, n]]} />
          <R x={x2} y={y} w={w} h={w} r={0} c={ink.line} /><L plain c={ink.line} p={[[x2, y], [x2 + w, y + w]]} /><L plain c={ink.line} p={[[x2 + w, y], [x2, y + w]]} />
          <T x={m} y={y + 18}>−11</T><T x={m} y={y + w - 10} c={ink.bad}>−113</T><T x={x2 + 18} y={n + 4}>−11</T><T x={x2 + w - 16} y={n + 4} c={ink.text} b>−9</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function TimelineFigure() {
  return <Figure id="qls-timeline">
    <Canvas label="One step of experience from left to right: state s, action a, reward r, next state s prime, next action a prime. The entry Q(s, a) is changed; the entry Q(s prime, a prime) is read." max={330} height={104}>
      {E => { const y = 34, x = [18, E * 0.27, E * 0.7, E - 14], a = 12;
        return <g>
          <L c={ink.line} p={[[x[0] + a, y], [x[1] - 6, y]]} /><L c={ink.line} p={[[x[1] + 6, y], [x[2] - a - 1, y]]} /><L c={ink.line} p={[[x[2] + a, y], [x[3] - 6, y]]} />
          <C x={x[0]} y={y} r={a} c={ink.sarsa} /><T x={x[0]} y={y + 3.6} c={ink.text}>s</T><C x={x[2]} y={y} r={a} c={ink.point} /><T x={x[2]} y={y + 3.6} c={ink.text}>s′</T>
          <C x={x[1]} y={y} r={5} c={ink.sarsa} fill={ink.sarsa} /><T x={x[1]} y={y - 12} c={ink.sarsa}>a</T><C x={x[3]} y={y} r={5} c={ink.point} fill={ink.point} /><T x={x[3]} y={y - 12} c={ink.point}>a′</T>
          <T x={(x[1] + x[2]) / 2} y={y - 8}>reward r</T>
          <L plain c={ink.sarsa} sw={1.6} p={[[x[0] - 12, 56], [x[0] - 12, 62], [x[1] + 6, 62], [x[1] + 6, 56]]} /><L plain c={ink.point} sw={1.6} p={[[x[2] - 12, 56], [x[2] - 12, 62], [x[3] + 6, 62], [x[3] + 6, 56]]} />
          <T x={(x[0] + x[1]) / 2 - 3} y={78} c={ink.sarsa}>Q(s, a)</T><T x={(x[0] + x[1]) / 2 - 3} y={92} c={ink.sarsa}>changes</T>
          <T x={(x[2] + x[3]) / 2 - 3} y={78} c={ink.point}>Q(s′, a′)</T><T x={(x[2] + x[3]) / 2 - 3} y={92} c={ink.point}>is read</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const LINES = [{ name: 'edge', row: 2, c: '#ece6d8', dash: undefined, dx: 5 }, { name: 'middle', row: 1, c: '#c4bdae', dash: '7 4', dx: 0 }, { name: 'top', row: 0, c: '#a39c8d', dash: '2 3', dx: -5 }];
export function RoadsFigure() {
  return <Figure id="qls-roads">
    <Canvas label="Three roads from S to G. The edge road runs directly above the drop, the middle road one row higher, the top road along the top wall." max={430} height={size()}>
      {E => <Board E={E} names={false}>{(X, Y, u) => <g>{LINES.map(({ name, row, c, dash, dx }) => { const w = name.length * 6.2 / 2 + 4, m = X(5.5);
        return <g key={name}><L plain c={c} dash={dash} sw={2.2} p={[[X(0) + dx, Y(3) - u * 0.3], [X(0) + dx, Y(row)], [m - w, Y(row)]]} /><L c={c} dash={dash} sw={2.2} p={[[m + w, Y(row)], [X(11) - dx, Y(row)], [X(11) - dx, Y(3) - u * 0.24]]} /><R x={m - w + 2} y={Y(row) - 7} w={2 * w - 4} h={14} r={0} c="none" fill={ink.fill} /><T x={m} y={Y(row) + 3.4} c={c}>{name}</T></g>; })}
        <T x={X(0)} y={Y(3) + 6.5} c={ink.text} b>S</T><T x={X(11)} y={Y(3) + 6.5} c={ink.text} b>G</T></g>}</Board>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ return plots and road bars */

/** Returns on a logarithmic axis: −10 at the top, larger losses further down. */
export function ReturnPlot({ E, top, bottom, lowest, series, reference = [], width, label = 'episode', ticks }) {
  const left = 40, right = E - 8, log = v => Math.log10(Math.min(-v, 1e9)), end = Math.max(2.3, log(lowest) + 0.05);
  const X = v => left + v / width * (right - left), Y = v => top + (log(v) - 1) / (end - 1) * (bottom - top);
  return <g>
    {[-10, -30, -100, -300, -1000, -3000, -10000, -30000, -100000].filter(v => log(v) <= end).map(v => <g key={v}><L plain c="#3a3631" sw={0.8} p={[[left, Y(v)], [right, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{v <= -10000 ? `−${-v / 1000}k` : num(v, 0)}</T></g>)}
    {reference.map(({ v, dash }) => <L key={v} plain c={ink.text} sw={1.2} dash={dash} p={[[left, Y(v)], [right, Y(v)]]} />)}
    {series.map(({ name, points }) => <L key={name} plain c={STYLE[name].c} dash={STYLE[name].dash} sw={2.2} p={points.map(([x, v]) => [X(x), Y(v)])} />)}
    {ticks.map(t => <T key={t} x={X(t)} y={bottom + 14} a={t === ticks.at(-1) ? 'end' : 'middle'} c={ink.muted}>{t}</T>)}
    <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>{label}</T>
  </g>;
}
export const blocks = (returns, n) => Array.from({ length: Math.floor(returns.length / n) }, (_, i) => [(i + 0.5) * n, returns.slice(i * n, (i + 1) * n).reduce((a, b) => a + b, 0) / n]);

const PARTS = [['edge', '#ece6d8'], ['middle', '#a39c8d'], ['top', '#5f594f'], ['longer', '#332f2a'], ['never arrives', '#f08a7a']];
export function RoadBars({ rows, label }) {
  return <div role="group" aria-label={label}>
    {rows.map(([name, counts]) => { const total = PARTS.reduce((sum, [key]) => sum + counts[key], 0);
      return <div key={name}><p className="qls-name"><strong>{name}:</strong> {PARTS.filter(([key]) => counts[key]).map(([key]) => `${key} ${counts[key]}`).join(', ')}</p>
        <Canvas label={`${name}: ${PARTS.map(([key]) => `${key} ${counts[key]}`).join(', ')} of ${total} runs.`} max={430} height={14}>
          {E => { let x = 1; return PARTS.map(([key, fill]) => { const w = counts[key] / total * (E - 2), at = x; x += w; return w ? <R key={key} x={at} y={1} w={w} h={12} r={0} c={ink.line} sw={0.8} fill={fill} /> : null; }); }}
        </Canvas></div>; })}
    <Key items={PARTS.map(([name, c]) => ({ name: { edge: 'edge road, −13', middle: 'middle road, −15', top: 'top road, −17', longer: 'arrives, but takes longer' }[name] ?? 'never arrives', shape: 'square', c }))} />
  </div>;
}

/* ------------------------------------------------------------ section 5 */

const THREE = ['SARSA', 'expected SARSA', 'Q-learning'];
export function ScoresFigure() {
  const { data, error } = useSaved('two-scores.json');
  if (!data) return <Waiting error={error} what="training runs" />;
  return <Figure id="qls-scores">
    <Canvas label="Training return per episode, averaged over 1,000 runs, on a logarithmic axis. All three curves climb from about −300, the average of the first ten episodes. Expected SARSA ends highest, SARSA a little lower, and Q-learning levels off far below both." max={430} height={190}>
      {E => <ReturnPlot E={E} top={8} bottom={156} lowest={Math.min(...THREE.map(name => blocks(data[name].mean, 10)[0][1]))} width={500} ticks={[0, 250, 500]} series={THREE.map(name => ({ name, points: blocks(data[name].mean, 10) }))} reference={[{ v: -13, dash: '1 4' }, { v: -20.71, dash: '10 5' }]} />}
    </Canvas>
    <Key items={[...THREE.map(name => ({ name, line: true, ...STYLE[name] })), { name: 'best possible with exploration off, −13', line: true, c: ink.text, dash: '1 4' }, { name: 'best possible with exploration 0.1, −20.7', line: true, c: ink.text, dash: '10 5' }]} />
    <RoadBars label="The road each of the 1,000 final tables drives with exploration off" rows={THREE.map(name => [name, data[name].counts])} />
  </Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function StepFigure({ rows }) {
  const { data, error } = useSaved('step-noise.json');
  if (!data) return <Waiting error={error} what="training runs" />;
  return <Figure id={rows[0][0].startsWith("shrinking") ? "qls-fading" : "qls-steps"}><RoadBars label="The road each of the 200 final tables drives with exploration off" rows={rows.map(([key, name]) => [name, data[key]])} /></Figure>;
}

/* ------------------------------------------------------------ section 7 */

const KS = Array.from({ length: 61 }, (_, i) => Math.round(10 ** (i / 10)));
export function SlowFigure() {
  const marks = [...new Set(KS)], curves = [{ p: 1, c: ink.sarsa, name: 'step 1/k' }, { p: 0.7, c: ink.max, dash: '7 4', name: 'step k^−0.7' }];
  return <Figure id="qls-slow">
    <Canvas label="One guess that should fall from 1 to 0, against the number of updates on a logarithmic axis up to one million. With step 1/k it is still 0.24 at the end. With step k to the power −0.7 it has reached 0 after about 10,000." max={430} height={150}>
      {E => { const X = k => 30 + Math.log10(k) / 6 * (E - 48), Y = v => 118 - v * 108;
        return <g>{[0, 0.5, 1].map(v => <g key={v}><L plain c="#3a3631" sw={0.8} p={[[30, Y(v)], [E - 18, Y(v)]]} /><T x={25} y={Y(v) + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
          {[[1, '1'], [100, '100'], [1e4, '10⁴'], [1e6, '10⁶']].map(([k, t]) => <T key={t} x={X(k)} y={131} c={ink.muted}>{t}</T>)}<T x={(E + 12) / 2} y={145} c={ink.muted}>updates k</T>
          {curves.map(({ p, c, dash }) => <L key={p} plain c={c} dash={dash} sw={2.2} p={slowGuess(p, marks).map((v, i) => [X(marks[i]), Y(v)])} />)}</g>; }}
    </Canvas>
    <Key items={[{ name: <>α<sub>k</sub> = 1/k</>, line: true, c: ink.sarsa }, { name: <>α<sub>k</sub> = k<sup>−0.7</sup></>, line: true, c: ink.max, dash: '7 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function FourTablesFigure() {
  return <Figure id="qls-four">
    <Canvas label="Two options, each guessed as plus 1 or minus 1. Four equally likely tables: plus and plus, plus and minus, minus and plus, minus and minus. The largest guess is 1 in the first three and minus 1 in the last." max={330} height={100}>
      {E => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map((pair, i) => { const w = (E - 24) / 4, x = 2 + i * (w + 6.6), top = Math.max(...pair);
        return <g key={i}>{pair.map((v, j) => <g key={j}><R x={x} y={4 + j * 26} w={w} h={22} r={0} c={v === top && pair.indexOf(top) === j ? ink.max : ink.line} sw={v === top && pair.indexOf(top) === j ? 2.6 : 1} fill={ink.fill} /><T x={x + w / 2} y={19 + j * 26} c={ink.text}>{v > 0 ? '+1' : '−1'}</T></g>)}
          <T x={x + w / 2} y={74} c={ink.max}>{top > 0 ? '+1' : '−1'}</T></g>; }).concat(<T key="t" x={E / 2} y={92} c={ink.neutral}>largest: average +0.5</T>)}
    </Canvas>
  </Figure>;
}

export function NoisyWorldFigure() {
  return <Figure id="qls-noisy-world">
    <Canvas label="State A has two actions. Right ends the episode with reward 0. Left pays 0 and leads to state B, where each of ten options ends the episode with a noisy reward of mean −0.1 and spread 1." max={330} height={112}>
      {E => { const a = E * 0.74, b = E * 0.33, y = 34;
        return <g>
          <L c={ink.line} p={[[a + 12, y], [E - 13, y]]} /><R x={E - 12} y={y - 6} w={11} h={12} r={0} c={ink.neutral} fill="#4a4640" /><T x={(a + E) / 2} y={y - 12}>0</T>
          <L c={ink.line} p={[[a - 12, y], [b + 13, y]]} /><T x={(a + b) / 2} y={y - 6}>left, 0</T>
          <C x={a} y={y} r={12} /><T x={a} y={y + 3.6} c={ink.text}>A</T><C x={b} y={y} r={12} /><T x={b} y={y + 3.6} c={ink.text}>B</T>
          {Array.from({ length: 10 }, (_, i) => { const yy = 4 + i * 6.8; return <L key={i} plain c={ink.muted} sw={1} p={[[b - 12, y], [E * 0.08, yy]]} />; })}
          <R x={E * 0.08 - 7} y={0} w={7} h={69} r={0} c={ink.neutral} fill="#4a4640" />
          <T x={2} y={86} a="start">ten options,</T><T x={2} y={100} a="start">mean −0.1, spread 1</T><T x={E - 1} y={62} a="end">right, end</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

const FOUR = [...THREE, 'double Q-learning'];
export function GoesLeftFigure() {
  const { data, error } = useSaved('noisy-choice.json');
  if (!data) return <Waiting error={error} what="training runs" />;
  const points = name => blocks(data[`${name} -0.1`].left.slice(0, 500), 10);
  return <Figure id="qls-goes-left">
    <Canvas label="Share of 10,000 runs that go left, over the first 500 episodes. Q-learning rises highest, then SARSA and expected SARSA; all three fall slowly afterwards. Double Q-learning falls quickly towards the 5 percent that exploration alone causes." max={430} height={180}>
      {E => { const left = 36, X = e => left + e / 500 * (E - left - 8), Y = v => 146 - v * 138;
        return <g>{[0, 0.25, 0.5, 0.75, 1].map(v => <g key={v}><L plain c="#3a3631" sw={0.8} p={[[left, Y(v)], [E - 8, Y(v)]]} /><T x={left - 5} y={Y(v) + 3.5} a="end" c={ink.muted}>{`${v * 100}%`}</T></g>)}
          <L plain c={ink.text} sw={1.2} dash="1 4" p={[[left, Y(0.05)], [E - 8, Y(0.05)]]} />
          {FOUR.map(name => <L key={name} plain sw={2.2} c={STYLE[name].c} dash={STYLE[name].dash} p={points(name).map(([x, v]) => [X(x), Y(v)])} />)}
          <T x={X(0)} y={160} c={ink.muted}>0</T><T x={X(250)} y={160} c={ink.muted}>250</T><T x={X(500)} y={160} a="end" c={ink.muted}>500</T><T x={(left + E) / 2} y={174} c={ink.muted}>episode</T></g>; }}
    </Canvas>
    <Key items={[...FOUR.map(name => ({ name, line: true, ...STYLE[name] })), { name: '5%: exploration alone', line: true, c: ink.text, dash: '1 4' }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function TwoTablesFigure() {
  const one = [4.1, 5, 3.2], two = [4.4, 3.9, 4.8];
  return <Figure id="qls-two-tables">
    <Canvas label="Two tables hold their own values of the same three actions in the next state. Table 1 holds 4.1, 5.0 and 3.2, so it names the second action. Table 2 holds 4.4, 3.9 and 4.8; its value of the second action, 3.9, is used." max={330} height={122}>
      {E => { const left = 58, w = (E - left - 2) / 3, cell = (values, y, pick, c) => values.map((v, i) => <g key={i}><R x={left + i * w} y={y} w={w} h={26} r={0} c={i === pick ? c : ink.line} sw={i === pick ? 2.8 : 1} fill={ink.fill} /><T x={left + (i + 0.5) * w} y={y + 17} c={i === pick ? c : ink.muted}>{v.toFixed(1)}</T></g>);
        return <g>
          <T x={0} y={25} a="start">Table 1</T>{cell(one, 8, 1, ink.max)}
          <L c={ink.max} sw={1.8} p={[[left + 1.5 * w, 36], [left + 1.5 * w, 68]]} /><T x={left + 1.5 * w - 7} y={56} a="end" c={ink.max}>names it</T>
          <T x={0} y={87} a="start">Table 2</T>{cell(two, 70, 1, ink.point)}
          <T x={left + 1.5 * w} y={112} c={ink.point}>values it</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10 */

const DRIVE = [[3, 0, 0], [2, 0, 3], [2, 1, 3], [2, 2, 1]];
export function ReachFigure() {
  return <Figure id="qls-reach"><div className="qls-pair">{[1, 3].map(n => <div key={n}><p className="qls-name"><strong>n = {n}:</strong> {n === 1 ? 'one entry hears of the fall' : 'three entries hear of it'}</p>
    <Canvas label={`Part of the cliff. The cart drives up, right, right and then down into the drop. With n = ${n}, the last ${n === 1 ? 'move' : 'three moves'} before the fall change${n === 1 ? 's' : ''} by about 100.`} max={250} height={size(2, 5)}>
      {E => <Board E={E} first={2} columns={5}>{(X, Y, u) => DRIVE.map(([r, c, a], i) => { const hears = i >= 4 - n, [dx, dy] = STEP[a], from = i ? 0.18 : 0.34;
        return <L key={i} c={hears ? ink.bad : ink.line} dash={hears ? undefined : '3 3'} sw={hears ? 3 : 1.6} p={[[X(c) + dx * u * from, Y(r) + dy * u * from], [X(c) + dx * u * 0.78, Y(r) + dy * u * 0.78]]} />; })}</Board>}
    </Canvas></div>)}</div>
    <Key items={[{ name: 'the entry moves by about 100', line: true, c: ink.bad }, { name: 'it moves by a few points', line: true, c: ink.line, dash: '3 3' }]} />
  </Figure>;
}

/** Arrows of the best actions in every cell (used by the road lab). */
export function BestArrows({ Q, X, Y, u, on }) {
  return Array.from({ length: 37 }, (_, s) => { const r = Math.floor(s / 12), c = s % 12, lit = on.has(s);
    if (s === 36) return null;
    return bestActions(Q, s).map(a => { const [dx, dy] = STEP[a], n = u * 0.3; return <L key={`${s}-${a}`} head={lit ? 5 : 4} c={lit ? ink.point : ink.axis} sw={lit ? 2 : 1.1} p={[[X(c) - (bestActions(Q, s).length > 1 ? 0 : dx * n), Y(r) - (bestActions(Q, s).length > 1 ? 0 : dy * n)], [X(c) + dx * n * 1.2, Y(r) + dy * n * 1.2]]} />; }); });
}
