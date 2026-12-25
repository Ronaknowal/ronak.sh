import { C, Canvas, Figure, Key, L, Mark, R, T, ink } from './AtsShared.jsx';
import { FAMILY, WINGS, compress } from '../../../data/atari-scale-models.js';
import { GAMES, RUNS } from '../../../data/atari-scale-results.js';

export const f2 = v => v.toFixed(2).replace('-', '−');
export const AGENTS = { agent57: { name: 'Agent57', c: ink.amber, shape: 'circle' }, muzero: { name: 'MuZero', c: ink.blue, shape: 'diamond' } };
export const SCORES = Object.fromEntries(Object.keys(AGENTS).map(a => [a, GAMES.map(g => g[a])]));

/* ------------------------------------------------------------ the 57 games */

/** All games of both agents on a log scale. Results at or below 1% stand in their own column on the left. */
export function GamesPlot({ E, height, marks = {}, cap }) {
  const x0 = 34, x1 = E - 8, X = v => x0 + (Math.log10(Math.max(v, 1)) / 5) * (x1 - x0), base = height - 33;
  return <g>
    {[1, 10, 100, 1000, 10000, 100000].map((v, i) => <g key={v}><L plain c={v === 100 ? ink.point : ink.axis} sw={v === 100 ? 1.8 : 1} dash={v === 100 ? undefined : '2 4'} p={[[X(v), 18], [X(v), base]]} />
      <T x={X(v)} y={base + 14.5} a={i === 5 ? 'end' : 'middle'}>{['≤1', '10', '100', '1k', '10k', '100k'][i]}</T></g>)}
    <T x={X(100)} y={11} c={ink.point}>human</T>
    <T x={E / 2} y={height - 4}>% of human, one mark per game</T>
    {Object.entries(AGENTS).map(([key, { c, shape }], row) => { const y0 = 34 + row * ((base - 26) / 2), order = [...SCORES[key]].sort((a, b) => a - b), last = {};
      return <g key={key}>{order.map((v, i) => { const bin = Math.round(X(v) / 7), n = (last[bin] = (last[bin] ?? -1) + 1); return <Mark key={i} x={X(v)} y={y0 + n * 8} size={3} shape={shape} c={c} hollow={v <= 100} />; })}
        {marks[key] !== undefined && <g><L plain c={c} sw={2.6} p={[[X(marks[key]), y0 - 14], [X(marks[key]), y0 - 5]]} /><L plain c={ink.point} sw={1} p={[[X(marks[key]), y0 - 5], [X(marks[key]), y0 + (base - 26) / 2 - 18]]} dash="2 2" /></g>}</g>; })}
    {cap !== undefined && <R x={X(cap)} y={18} w={x1 - X(cap)} h={base - 18} r={0} c="none" fill={ink.point} o={0.1} />}
  </g>;
}
export const GAME_KEY = Object.values(AGENTS).flatMap(({ name, c, shape }) => [{ name: `${name}, above the human`, shape, c }, { name: `${name}, not above`, shape, c, hollow: true }]);
export function GamesFigure() {
  return <Figure id="games"><Canvas label="Scores of two programs in 57 games as a percentage of a human tester, on a scale from 1 to 100,000 percent. All 57 marks of Agent57 lie to the right of the human line. Six marks of MuZero lie left of it, four of them at zero or below." max={440} height={196}>
    {E => <GamesPlot E={E} height={196} />}</Canvas><Key items={GAME_KEY.filter((_, i) => i !== 1)} /></Figure>;
}

/* ------------------------------------------------------------ section 2 */

export function ActorsFigure() {
  const rates = ['0.4', '0.064', '0.010', '0.0007'];
  return <Figure id="actors"><Canvas label="Four actors with exploration rates 0.4, 0.064, 0.010 and 0.0007 send steps, each with a first priority, into one replay store. The learner draws steps from the store, sends corrected priorities back, and sends copies of its weights to the actors." max={420} height={196}>
    {E => { const sx = E * 0.56, sw = E * 0.42;
      return <g><T x={2} y={11} a="start">actors</T>
        {rates.map((r, i) => <g key={r}><R x={2} y={20 + i * 32} w={64} h={22} c={ink.blue} fill={ink.blue} o={0.08} /><T x={34} y={34.5 + i * 32} c={ink.text}>ε {r}</T>
          <L c={ink.amber} p={[[68, 31 + i * 32], [sx - 3, 42 + i * 13]]} /></g>)}
        <R x={sx} y={26} w={sw} h={66} c={ink.amber} fill={ink.amber} o={0.08} /><T x={sx + sw / 2} y={42} c={ink.text}>one store</T>
        {[14, 5, 9, 26, 7, 11].map((h, i) => <R key={i} x={sx + sw / 2 - 40 + i * 14} y={84 - h} w={9} h={h} r={0} c={ink.amber} fill={ink.amber} o={0.75} />)}
        <R x={sx} y={132} w={sw} h={22} c={ink.point} fill={ink.fill} /><T x={sx + sw / 2} y={146.5} c={ink.text}>learner</T>
        <L c={ink.neutral} p={[[sx + sw * 0.25, 94], [sx + sw * 0.25, 130]]} /><T x={sx + sw * 0.25 + 4} y={107} a="start">draw</T>
        <L c={ink.neutral} p={[[sx + sw * 0.72, 130], [sx + sw * 0.72, 94]]} /><T x={sx + sw * 0.72 - 4} y={125} a="end">fix</T>
        <L c={ink.blue} dash="4 3" p={[[sx + sw * 0.5, 156], [sx + sw * 0.5, 172], [34, 172], [34, 141]]} /><T x={E / 2} y={188} c={ink.blue}>new weights, now and then</T></g>; }}
  </Canvas><Key items={[{ name: 'height of a bar: priority of one stored step', shape: 'square', c: ink.amber }]} /></Figure>;
}

/* ------------------------------------------------------------ sections 3 and 4 */

export function PiecesFigure() {
  return <Figure id="pieces"><Canvas label="One episode of 240 steps. Pieces of 80 trained steps begin every 40 steps, so neighbours share 40. The first three pieces are drawn. A lead-in of 40 steps stands in front of the second and third piece; the first piece begins with the episode and has none. A dot at the front of each lead-in is the stored memory." max={440} height={140}>
    {E => { const X = t => 8 + (t / 240) * (E - 16), rows = [0, 40, 80];
      return <g><L plain c={ink.neutral} sw={2} p={[[X(0), 26], [X(240), 26]]} />
        {[0, 80, 160, 240].map((t, i) => <g key={t}><L plain c={ink.neutral} p={[[X(t), 21], [X(t), 31]]} /><T x={X(t)} y={15} a={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'}>{t === 0 ? 'step 0' : t}</T></g>)}
        {rows.map((t, i) => { const y = 44 + i * 27, lead = t > 0;
          return <g key={t}>{lead && <R x={X(t - 40)} y={y} w={X(40) - X(0)} h={18} r={0} c={ink.violet} dash="3 3" fill={ink.violet} o={0.12} />}
            <R x={X(t)} y={y} w={X(80) - X(0)} h={18} r={0} c={ink.blue} fill={ink.blue} o={0.3} /><T x={X(t + 40)} y={y + 12.6} c={ink.text}>piece {i + 1}</T>
            <C x={X(lead ? t - 40 : 0)} y={y + 9} r={4} c={ink.amber} fill={ink.amber} /></g>; })}
        <T x={E / 2} y={136}>steps of one episode</T></g>; }}
  </Canvas><Key items={[{ name: 'trained steps', shape: 'square', c: ink.blue }, { name: 'lead-in, read without training', line: true, dash: '3 3', c: ink.violet }, { name: 'memory saved while playing', shape: 'circle', c: ink.amber }]} /></Figure>;
}

export function ArchiveFigure() {
  return <Figure id="archive"><Canvas label="An episode of eight steps. At the first step the clerk reads the parcel's label, at the last it stands at two doors. The episode is cut into two pieces of four steps. The label lies in the first piece, the doors in the second." max={400} height={112}>
    {E => { const u = (E - 8) / 8, X = i => 4 + i * u;
      return <g>{Array.from({ length: 8 }, (_, i) => <g key={i}><R x={X(i) + 2} y={22} w={u - 4} h={26} c={i === 0 || i === 7 ? ink.point : ink.axis} fill={i === 0 || i === 7 ? ink.point : ink.fill} o={i === 0 || i === 7 ? 0.12 : 1} /><T x={X(i) + u / 2} y={39} c={ink.text}>{i}</T></g>)}
        <T x={4} y={14} a="start" c={ink.text}>reads the label</T><T x={E - 4} y={14} a="end" c={ink.text}>two doors</T>
        <L plain c={ink.blue} sw={3} p={[[X(0) + 2, 58], [X(4) - 3, 58]]} /><L plain c={ink.blue} sw={3} p={[[X(4) + 3, 58], [X(8) - 2, 58]]} />
        <T x={X(2)} y={74} c={ink.blue}>piece 1</T><T x={X(6)} y={74} c={ink.blue}>piece 2</T>
        <T x={E / 2} y={102}>steps; 1 to 6 are dark corridor</T></g>; }}
  </Canvas></Figure>;
}

/** One mark per run, stacked. More than five runs with nearly the same score share one filled mark with their number. */
function Strip({ E, rows, low, high, ticks, step, unit, right = 6 }) {
  const x0 = 8, X = v => x0 + ((v - low) / (high - low)) * (E - x0 - right), h = 52, foot = rows.length * h;
  return <g>{ticks.map(([v, text], i) => <g key={v}>{rows.map((_, r) => <L key={r} plain c={ink.axis} sw={1} dash="2 4" p={[[X(v), r * h + 21], [X(v), r * h + 52]]} />)}
    <T x={i === 0 ? 2 : i === ticks.length - 1 ? E - 2 : X(v)} y={foot + 14} a={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>{text}</T></g>)}
    {rows.map(({ name, values, c }, r) => { const y = r * h + 46, bins = {};
      values.forEach(v => { const b = Math.round(v / step); (bins[b] = bins[b] || []).push(v); });
      return <g key={name}><T x={2} y={r * h + 13} a="start" c={ink.text}>{name}</T>
        {Object.entries(bins).map(([b, list]) => (list.length > 5
          ? <g key={b}><Mark x={X(list[0])} y={y} size={3.4} shape="circle" c={c} /><T x={Math.min(X(list[0]) + 9, E - 2)} y={y - (bins[b - 1] ? 21 : 9)} a="end" c={c}>×{list.length}</T></g>
          : list.map((v, n) => <Mark key={`${b}-${n}`} x={X(v)} y={y - n * 5.2} size={2.4} shape="circle" c={c} hollow />)))}</g>; })}
    <T x={E / 2} y={foot + 29}>{unit}</T></g>;
}
const stripKey = (n, word) => [{ name: 'one run', shape: 'circle', c: ink.neutral, hollow: true }, { name: `×${n}: ${word} runs with nearly the same score`, shape: 'circle', c: ink.neutral }];
export const ARM_NAMES = { zero: 'zero start', lead2: 'zero, lead-in 2', lead4: 'zero, lead-in 4', stored: 'stored', stored_lead2: 'stored, lead-in 2', whole: 'whole episode' };
export function StartsFigure() {
  const rows = Object.keys(ARM_NAMES).filter(k => RUNS.archive[k]).map(k => ({ name: `${ARM_NAMES[k]} (${RUNS.archive[k].length} runs)`, values: RUNS.archive[k], c: k.startsWith('stored') ? ink.amber : k === 'whole' ? ink.point : ink.violet }));
  return <Figure id="starts"><Canvas label={`Speed of every training run by the start of its pieces. ${rows.map(r => `${r.name}: ${f2(Math.min(...r.values))} to ${f2(Math.max(...r.values))}`).join('; ')}. Always choosing the large door earns 1.00, the best possible is 1.50.`} max={420} height={rows.length * 52 + 34}>
    {E => <Strip E={E} rows={rows} low={0.72} high={1.52} step={0.02} ticks={[[0.75, 'coin'], [1, 'large'], [1.25, '1.25'], [1.5, 'best 1.5']]} unit="speed: mean of 10 checks" />}
  </Canvas><Key items={stripKey(9, 'nine')} /></Figure>;
}

/* ------------------------------------------------------------ section 5 */

export function CompressFigure() {
  const points = Array.from({ length: 101 }, (_, x) => [x, compress(x)]), half = compress(100) / 2;
  return <Figure id="compress"><Canvas label="The curve compress(x) for x from 0 to 100, rising steeply and then slowly to 9.15. A straight line joins its ends. Halfway along the line, at x 50, the height is 4.575. The curve reaches that height already at x 29.75." max={400} height={196}>
    {E => { const x0 = 26, X = x => x0 + (x / 100) * (E - x0 - 12), Y = y => 158 - (y / 10) * 140;
      return <g>{[0, 5, 10].map(y => <g key={y}><L plain c={ink.axis} sw={1} dash={y ? '2 4' : undefined} p={[[x0, Y(y)], [E - 8, Y(y)]]} /><T x={x0 - 4} y={Y(y) + 3.6} a="end">{y}</T></g>)}
        <L plain c={ink.amber} dash="5 4" sw={1.8} p={[[X(0), Y(0)], [X(100), Y(compress(100))]]} />
        <L plain c={ink.blue} sw={2.6} p={points.map(([x, y]) => [X(x), Y(y)])} />
        <L c={ink.point} sw={1.4} p={[[X(50), Y(half)], [X(30.6), Y(half)]]} /><C x={X(50)} y={Y(half)} r={3.6} c={ink.amber} fill={ink.amber} />
        <L c={ink.point} sw={1.4} dash="3 3" p={[[X(29.75), Y(half) + 3], [X(29.75), Y(0) - 1]]} />
        <T x={X(29.75)} y={171} c={ink.point}>29.75</T><T x={X(50) + 6} y={Y(half) + 14} a="start" c={ink.amber}>mean 4.575</T><T x={X(50)} y={171}>50</T><L plain c={ink.axis} sw={1} dash="2 4" p={[[X(50), Y(half) + 4], [X(50), Y(0)]]} />
        <T x={X(100)} y={171} a="end">100</T><T x={x0} y={10} a="start">compress(x)</T><T x={(x0 + E) / 2} y={190}>x, the return</T></g>; }}
  </Canvas><Key items={[{ name: 'compress(x)', line: true, c: ink.blue }, { name: 'mixtures of 0 and 100', line: true, dash: '5 4', c: ink.amber }]} /></Figure>;
}

/* ------------------------------------------------------------ section 6 */

export function NearFigure() {
  const old = [[0.2, 0.3], [0.23, 0.36], [0.17, 0.42], [0.62, 0.72], [0.7, 0.64], [0.86, 0.22]];
  const panels = [['a room seen before', [0.21, 0.31]], ['a new room', [0.52, 0.2]]];
  return <Figure id="near"><Canvas label="Two panels with the same six stored rooms as points. In the first, the present room lies almost on top of a stored point, so that neighbour counts nearly 1 and the score is low. In the second it lies far from all of them, every neighbour counts nearly 0 and the score is high." max={420} height={150}>
    {E => panels.map(([name, now], p) => { const w = E / 2 - 6, x = p * (E / 2 + 3) + 2, X = v => x + v * w, Y = v => 20 + v * 100;
      return <g key={name}><R x={x} y={18} w={w} h={104} c={ink.axis} />{old.map(o => <L key={o} plain c={ink.axis} sw={1} dash="2 3" p={[[X(now[0]), Y(now[1])], [X(o[0]), Y(o[1])]]} />)}
        {old.map(o => <C key={`c${o}`} x={X(o[0])} y={Y(o[1])} r={3.4} c={ink.amber} fill={ink.amber} />)}<Mark x={X(now[0])} y={Y(now[1])} size={5} shape="cross" c={ink.point} />
        <T x={x + w / 2} y={12} c={ink.text}>{p ? 'new room' : 'seen before'}</T><T x={x + w / 2} y={138}>{p ? 'near: 0, 0, 0 …' : 'near: 1, 0, 0 …'}</T></g>; })}
  </Canvas><Key items={[{ name: 'rooms stored tonight, as features', shape: 'circle', c: ink.amber }, { name: 'the present room', shape: 'cross', c: ink.point }]} /></Figure>;
}

/** The building. `steps` counts tonight's steps per room, `ever` marks rooms seen on any night so far. */
export function Building({ E, steps = {}, ever, last }) {
  const u = Math.min(34, (E - 58) / 6.1), x0 = 54, Y = i => 14 + i * 36, at = {};
  at[0] = [19, Y(1) + 12];
  WINGS.forEach((wing, i) => wing.forEach((room, k) => { at[room] = [x0 + k * u + u / 2, Y(i) + 12]; }));
  return <g>{WINGS.map((wing, i) => <L key={i} plain c={ink.line} p={[[36, Y(1) + 12], [x0 + 1, Y(i) + 12]]} />)}
    {Object.entries(at).map(([room, [x, y]]) => { const n = steps[room] || 0, known = !ever || ever.has(Number(room)), w = room === '0' ? 32 : u - 4;
      return <g key={room}><R x={x - w / 2} y={y - 12} w={w} h={24} c={n || room === '0' ? ink.point : !ever ? ink.neutral : known ? ink.amber : ink.axis} dash={known ? undefined : '2 3'} fill={n ? ink.blue : ink.fill} o={n ? 0.35 : 1} sw={Number(room) === last ? 3 : 1.5} />
        <T x={x} y={y + 3.6} c={ink.text}>{room === '0' && !n ? 'desk' : n || (known ? '' : '?')}</T></g>; })}</g>;
}
export function BuildingFigure() {
  return <Figure id="building"><Canvas label="A desk with three corridors behind it. The first has three rooms in a row, the second four, the third six." max={300} height={116}>{E => <Building E={E} />}</Canvas></Figure>;
}

/* ------------------------------------------------------------ section 7 */

export function FamilyFigure() {
  return <Figure id="family"><Canvas label="The 32 policies of Never Give Up as points. The horizontal axis is the bonus weight from 0 to 0.3, the vertical axis the discount from 0.99 to 0.997. Policy 0 has weight 0 and discount 0.997, policy 31 weight 0.3 and discount 0.99. The first eleven policies all have weights below 0.011, the last eleven above 0.29." max={400} height={190}>
    {E => { const x0 = 40, X = c => x0 + 6 + (c / 0.3) * (E - x0 - 16), Y = g => 148 - ((g - 0.99) / 0.007) * 122;
      return <g>{[0.99, 0.993, 0.997].map(g => <g key={g}><L plain c={ink.axis} sw={1} dash="2 4" p={[[x0, Y(g)], [E - 4, Y(g)]]} /><T x={x0 - 4} y={Y(g) + 3.6} a="end">{g}</T></g>)}
        {[0, 0.1, 0.2, 0.3].map((c, i) => <T key={c} x={X(c)} y={166} a={i === 3 ? 'end' : 'middle'}>{c}</T>)}
        {FAMILY.map(({ j, c, gamma }) => <C key={j} x={X(c)} y={Y(gamma)} r={3.2} c={ink.blue} fill={j === 0 ? ink.point : ink.ground} />)}
        <T x={X(0) + 9} y={Y(0.997) - 5} a="start" c={ink.point}>policy 0</T><T x={X(0.3) - 8} y={Y(0.99) - 7} a="end" c={ink.blue}>policy 31</T>
        <T x={2} y={10} a="start">discount</T><T x={(x0 + E) / 2} y={184}>weight of the bonus</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 8 */

export function SplitFigure() {
  return <Figure id="split"><Canvas label="A picture and the policy number j go into two separate networks. One is trained on the real reward, the other on the bonus. Their outputs are combined as real value plus c j times bonus value, and the best action of that sum is used by both." max={420} height={158}>
    {E => { const bx = E * 0.36, bw = E * 0.34, sx = E * 0.8;
      return <g><T x={2} y={68} a="start" c={ink.text}>picture,</T><T x={2} y={82} a="start" c={ink.text}>policy j</T>
        {[['real reward', ink.amber, 14], ['bonus', ink.blue, 92]].map(([name, c, y]) => <g key={name}><L c={ink.neutral} p={[[58, y ? 72 : 72], [bx - 3, y + 18]]} />
          <R x={bx} y={y} w={bw} h={36} c={c} fill={c} o={0.1} /><T x={bx + bw / 2} y={y + 15} c={ink.text}>network</T><T x={bx + bw / 2} y={y + 28} c={c}>{name}</T>
          <L c={c} p={[[bx + bw + 2, y + 18], [sx + 2, y < 50 ? 64 : 82]]} /></g>)}
        <R x={sx} y={58} w={E - sx - 2} h={30} c={ink.point} fill={ink.fill} /><T x={(sx + E - 2) / 2} y={77} c={ink.text}>sum</T>
        <T x={(sx + E - 2) / 2} y={49} c={ink.amber}>× 1</T><T x={(sx + E - 2) / 2} y={104} c={ink.blue}>× c<tspan dy="3">j</tspan></T><T x={E / 2} y={150}>one best action, taken from the sum</T></g>; }}
  </Canvas></Figure>;
}
export function NetworksFigure() {
  const names = { one: 'one network', one_scaled: 'one, targets divided', two: 'two networks' }, colour = { one: ink.violet, one_scaled: ink.blue, two: ink.amber };
  const rows = RUNS.networks.map(r => ({ name: `bonus ${r.bonus}: ${names[r.arm]}`, values: r.share, c: colour[r.arm] }));
  return <Figure id="networks"><Canvas label={`Share of 48 squares where policy 0 picks a best move, one mark per run. ${rows.map(r => `${r.name}: ${f2(Math.min(...r.values))} to ${f2(Math.max(...r.values))}`).join('; ')}.`} max={420} height={rows.length * 52 + 34}>
    {E => <Strip E={E} rows={rows} low={0.4} high={1.01} step={0.02} ticks={[[0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1']]} unit="share of best moves" right={8} />}
  </Canvas><Key items={stripKey(20, 'twenty')} /></Figure>;
}

/* ------------------------------------------------------------ section 9 */

export function PayFigure() {
  const N = 1200, early = [2, 6], late = [10, 3], pay = (t, k) => { const w = 1 / (1 + Math.exp(-(t - 500) / 40)); return (1 - w) * early[k] + w * late[k]; };
  return <Figure id="pay"><Canvas label="Mean pay of two of the eight policies over 1,200 episodes. The plain policy earns 2 at first and 10 after about episode 650. The most curious one earns 6 at first and 3 later. They cross near episode 480." max={420} height={170}>
    {E => { const x0 = 24, X = t => x0 + (t / N) * (E - x0 - 8), Y = v => 132 - v * 10.8, line = k => Array.from({ length: 61 }, (_, i) => [X(i * 20), Y(pay(i * 20, k))]);
      return <g>{[0, 5, 10].map(v => <g key={v}><L plain c={ink.axis} sw={1} dash={v ? '2 4' : undefined} p={[[x0, Y(v)], [E - 4, Y(v)]]} /><T x={x0 - 4} y={Y(v) + 3.6} a="end">{v}</T></g>)}
        <L plain c={ink.amber} sw={2.6} p={line(0)} /><L plain c={ink.blue} dash="6 3" sw={2.6} p={line(1)} />
        <T x={X(1180)} y={Y(10) + 14} a="end" c={ink.amber}>plain</T><T x={X(1180)} y={Y(3) + 14} a="end" c={ink.blue}>most curious</T>
        {[0, 400, 800, 1200].map((t, i) => <T key={t} x={X(t)} y={146} a={i === 3 ? 'end' : 'middle'}>{t.toLocaleString('en-US')}</T>)}<T x={2} y={10} a="start">mean pay</T><T x={(x0 + E) / 2} y={164}>episode</T></g>; }}
  </Canvas></Figure>;
}
export function TraceFigure() {
  const weights = [1, 0.45, 0];
  return <Figure id="trace"><Canvas label="Three stored steps in a row. The first counts with weight 1, the second with 0.45, the third with 0, because its action was a random one. The trace is cut in front of it." max={400} height={98}>
    {E => { const u = (E - 6) / 3; return <g>{weights.map((w, i) => { const x = 3 + i * u, on = w > 0; return <g key={i}><R x={x + 3} y={20} w={u - 14} h={34} c={on ? ink.blue : ink.axis} dash={on ? undefined : '3 3'} fill={on ? ink.blue : ink.fill} o={on ? 0.08 + 0.3 * w : 1} />
      <T x={x + u / 2 - 4} y={41} c={ink.text}>step {i + 1}</T><T x={x + u / 2 - 4} y={70} c={on ? ink.text : ink.muted}>weight {w}</T>{i < 2 && <L c={on && weights[i + 1] ? ink.blue : ink.bad} dash={weights[i + 1] ? undefined : '2 3'} p={[[x + u + 1, 37], [x + u - 9, 37]]} />}</g>; })}
      <T x={3 + 2 * u} y={13} c={ink.bad}>cut</T><T x={E / 2} y={92}>news travels back, right to left</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------------ section 11 */

export function WholeFigure() {
  const boxes = [['1', 'bandit: picks policy j', ink.point, 0], ['2', 'actors: play policy j', ink.blue, 1], ['3', 'bonus: tonight × lifetime', ink.blue, 2], ['4', 'store: pieces, memories', ink.amber, 3], ['5', 'learner: two networks', ink.violet, 4]];
  return <Figure id="whole"><Canvas label="Agent57 from top to bottom. A bandit picks a policy, actors play it, a bonus is added to every step, pieces with their memories and priorities go into the store, and the learner trains two networks. New weights go back to the actors, and the return of each episode goes back to the bandit." max={330} height={206}>
    {E => { const x = 26, w = E - 60;
      return <g>{boxes.map(([n, text, c, i]) => <g key={n}><R x={x} y={6 + i * 42} w={w} h={26} c={c} fill={c} o={0.08} /><T x={x + 7} y={23 + i * 42} a="start" c={ink.text}><tspan fontWeight="700" fill={c}>{n}</tspan> {text}</T>{i < 4 && <L c={ink.neutral} p={[[x + w / 2, 33 + i * 42], [x + w / 2, 46 + i * 42]]} />}</g>)}
        <L c={ink.violet} dash="4 3" p={[[x + w + 1, 187], [E - 12, 187], [E - 12, 61], [x + w + 3, 61]]} /><L c={ink.point} dash="2 3" p={[[x - 1, 61], [9, 61], [9, 19], [x - 3, 19]]} /></g>; }}
  </Canvas><Key items={[{ name: 'return of each episode', line: true, dash: '2 3', c: ink.point }, { name: 'new weights, now and then', line: true, dash: '4 3', c: ink.violet }]} /></Figure>;
}
