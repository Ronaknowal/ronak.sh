import { C, Canvas, Figure, Key, L, Mark, R, T, ink } from './WarpedShared.jsx';
import { bottom, demand, walk } from '../../../data/warped-model.js';
import { CURVES, GROWTH, LAB, STREETS } from '../../../data/warped-results.js';

/* Drawings of the Warped Gradient Descent lesson. */

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ------------------------------------------------ the ground seen from above */

/** Cut a path where it leaves the square [lo, hi]²; `out` says that it did. */
export function cut(places, lo, hi) {
  const inside = ([a, b]) => a >= lo && a <= hi && b >= lo && b <= hi, kept = [places[0]];
  for (let i = 1; i < places.length; i += 1) {
    const [p, q] = [places[i - 1], places[i]];
    if (inside(q)) { kept.push(q); continue; }
    let t = 1;
    [0, 1].forEach(k => { const d = q[k] - p[k]; if (q[k] > hi) t = Math.min(t, (hi - p[k]) / d); if (q[k] < lo) t = Math.min(t, (lo - p[k]) / d); });
    kept.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    return { path: kept, out: true };
  }
  return { path: kept, out: false };
}

/** Square map. `steep` and `flat` are the sharpnesses along (1, 1) and (1, −1); rings at discomfort 0.5, 2 and 4.5. */
export function Ground({ x, y, size, lo, hi, goal, steep, flat, paths = [], ticks, xName, yName, children }) {
  const at = ([a, b]) => [x + (a - lo) / (hi - lo) * size, y + size - (b - lo) / (hi - lo) * size];
  const ring = level => {
    const a = Math.sqrt(2 * level / steep), b = Math.sqrt(2 * level / flat), points = range(121, i => { const t = i / 60 * Math.PI, u = a * Math.cos(t) / Math.SQRT2, v = b * Math.sin(t) / Math.SQRT2; return [goal[0] + u + v, goal[1] + u - v]; });
    const parts = [[]];
    points.forEach(p => { if (p.every(q => q >= lo && q <= hi)) parts[parts.length - 1].push(p); else if (parts[parts.length - 1].length) parts.push([]); });
    return parts.filter(p => p.length > 1);
  };
  return <g>
    <R x={x} y={y} w={size} h={size} c={ink.axis} sw={1} r={0} />
    {ticks.map(v => <g key={v}><T x={at([v, lo])[0]} y={y + size + 12} c={ink.muted}>{String(v).replace('-', '−')}</T><T x={x - 4} y={at([lo, v])[1] + 3.5} a="end" c={ink.muted}>{String(v).replace('-', '−')}</T></g>)}
    <T x={x + size} y={y + size + 25} a="end" c={ink.muted}>{xName}</T><T x={x - 18} y={y - 6} a="start" c={ink.muted}>{yName}</T>
    {[0.5, 2, 4.5].flatMap(level => ring(level).map((p, i) => <L key={`${level}-${i}`} plain c={ink.line} sw={1.1} p={p.map(at)} />))}
    {paths.map(({ p, c, dash, dots = true, sw = 2 }, i) => { const { path, out } = cut(p, lo, hi), q = path.map(at); return <g key={i}><L plain={!out && dots} c={c} sw={sw} dash={dash} p={q} />{dots && (out ? q.slice(1, -1) : q.slice(1)).map(([a, b], j) => <C key={j} x={a} y={b} r={1.9} c={c} fill={c} sw={1} />)}</g>; })}
    <Mark x={at(goal)[0]} y={at(goal)[1]} shape="diamond" c={ink.truth} hollow size={3.6} />
    <C x={at([0, 0])[0]} y={at([0, 0])[1]} r={2.6} c={ink.truth} fill={ink.truth} />
    {children?.(at)}
  </g>;
}

/* ------------------------------------------------ section 1 */

export function HouseFigure() {
  return <Figure id="house">
    <Canvas label="A terraced house cut open. Downstairs and upstairs each have a radiator with a valve, and an open stairwell joins the floors. One turn of a valve warms its own floor by 2 degrees and the other floor by 1 degree." height={184} max={290}>
      {E => { const x0 = 26, w = E - 52, mid = 96, r = x0 + w; return <g>
        <L plain c={ink.neutral} sw={1.8} p={[[x0 - 8, 40], [x0 + w / 2, 8], [r + 8, 40]]} />
        <L plain c={ink.neutral} sw={1.8} p={[[x0, 36], [x0, 160], [r, 160], [r, 36]]} />
        <L plain c={ink.neutral} sw={1.8} p={[[x0, mid], [r - 62, mid]]} />
        {range(6, i => <L key={i} plain c={ink.line} sw={1.3} p={[[r - 62 + i * 10, 160 - i * 10.7], [r - 62 + i * 10, 149.3 - i * 10.7], [r - 52 + i * 10, 149.3 - i * 10.7]]} />)}
        {[['upstairs', 58], ['downstairs', 122]].map(([name, y]) => <g key={name}>
          <T x={x0 + 8} y={y - 4} a="start" c={ink.text}>{name}</T>
          {range(6, i => <R key={i} x={x0 + 10 + i * 6} y={y + 6} w={4} h={20} c={ink.box} sw={1.3} r={1.5} />)}<L plain c={ink.box} sw={1.4} p={[[x0 + 46, y + 23], [x0 + 54, y + 23]]} /><C x={x0 + 57} y={y + 23} r={3.4} c={ink.truth} />
          <T x={x0 + 66} y={y + 16} a="start" c={ink.box} b>+2°</T>
        </g>)}
        <L c={ink.box} sw={1.6} p={[[r - 74, 140], [r - 74, 78]]} /><T x={r - 80} y={112} a="end" c={ink.box}>+1°</T>
        <L c={ink.box} sw={1.6} p={[[r - 64, 78], [r - 64, 126]]} /><T x={r - 59} y={84} a="start" c={ink.box}>+1°</T>
        <T x={x0} y={178} a="start" c={ink.muted}>one turn, one night later</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

const WISH = [3, 0], third = v => v / 9;
export const INVERSE = [[third(5), third(-4)], [third(-4), third(5)]], PLAIN = [[0.2, 0], [0, 0.2]];

export function ValleyFigure() {
  const direct = walk(INVERSE, WISH, 1), plain = walk(PLAIN, WISH, 10);
  return <Figure id="valley">
    <Canvas label="The discomfort over the two valve settings, seen from above: a long narrow valley from upper left to lower right, with its bottom at 2 turns downstairs and minus 1 upstairs. Plain steps jump across the valley and creep along it. One turned step goes straight to the bottom." height={E => Math.min(E - 34, 230) + 50} max={280}>
      {E => { const size = Math.min(E - 34, 230); return <Ground x={(E - size - 30) / 2 + 28} y={18} size={size} lo={-3.2} hi={4.2} goal={bottom(WISH)} steep={9} flat={1} ticks={[-2, 0, 2, 4]} xName="turns downstairs" yName="turns upstairs"
        paths={[{ p: direct, c: ink.box, dots: false, sw: 3.4 }, { p: plain, c: ink.other, dash: '4 2.5', sw: 1.5 }]}>{() => null}</Ground>; }}
    </Canvas>
    <Key items={[{ name: 'start, both valves at 0', shape: 'circle', c: ink.truth }, { name: 'right answer', shape: 'diamond', hollow: true, c: ink.truth }, { name: 'plain steps of 0.2, ten evenings', line: true, dash: '4 3', c: ink.other }, { name: 'one turned step', line: true, c: ink.box }]} />
    <p className="wgd-caption-note">The rings join settings with the same discomfort: 0.5, 2 and 4.5.</p>
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function BoxFigure() {
  return <Figure id="box">
    <Canvas label="The hand turns dial 1 by one. A fixed box passes this on to both valves: the downstairs valve opens by two thirds of a turn, the upstairs valve closes by one third. In the house downstairs gets 2 times 2/3 minus 1/3, that is 1 degree warmer. Upstairs gets 2/3 minus 2 times 1/3, that is no change." height={154} max={250}>
      {E => { const x = (E - 206) / 2, valves = [[40, 'downstairs', '+2/3 turn'], [80, 'upstairs', '−1/3 turn']]; return <g>
        <T x={x} y={12} a="start" c={ink.muted}>your hand</T><T x={x + 90} y={12} c={ink.muted}>the box</T><T x={x + 136} y={12} a="start" c={ink.muted}>the valves</T>
        <C x={x + 26} y={60} r={8} c={ink.truth} sw={1.8} /><L plain c={ink.truth} sw={1.8} p={[[x + 26, 60], [x + 31.6, 54.4]]} /><T x={x + 26} y={81} c={ink.neutral}>dial 1</T>
        <L c={ink.line} p={[[x + 38, 60], [x + 62, 60]]} />
        <R x={x + 64} y={22} w={52} h={76} c={ink.box} sw={2.4} fill={ink.box} o={0.1} />
        {valves.map(([y, name, turn]) => <g key={name}><L c={ink.box} sw={1.8} p={[[x + 67, 60], [x + 113, y]]} /><L c={ink.line} p={[[x + 118, y], [x + 133, y]]} /><T x={x + 136} y={y - 2} a="start" c={ink.text}>{name}</T><T x={x + 136} y={y + 11} a="start" c={ink.box} b>{turn}</T></g>)}
        <T x={x} y={119} a="start" c={ink.muted}>in the house, one night later</T>
        {[[134, 'downstairs', '2 · 2/3 − 1/3 = +1°'], [149, 'upstairs', '2/3 − 2 · 1/3 = 0°']].map(([y, name, sum]) => <g key={name}><T x={x} y={y} a="start" c={ink.text}>{name}</T><T x={x + 76} y={y} a="start" c={ink.box}>{sum}</T></g>)}
      </g>; }}
    </Canvas>
    <p className="wgd-caption-note">Dial 2 is at rest here. It does the mirror image: downstairs valve −1/3, upstairs valve +2/3, and only upstairs gets warmer, by 1 degree.</p>
  </Figure>;
}

export function DialsFigure() {
  const dials = walk(INVERSE, WISH, 1).map(([a, b]) => [2 * a + b, a + 2 * b]);
  return <Figure id="dials">
    <Canvas label="The same discomfort drawn over the two new dials. The rings are circles around dial 1 at 3 and dial 2 at 0. The slope at the start points straight at the bottom, and one step arrives." height={E => Math.min(E - 34, 190) + 50} max={280}>
      {E => { const size = Math.min(E - 34, 190); return <Ground x={(E - size - 30) / 2 + 28} y={18} size={size} lo={-3.2} hi={6.2} goal={WISH} steep={1} flat={1} ticks={[-2, 0, 2, 4, 6]} xName="dial 1" yName="dial 2" paths={[{ p: dials, c: ink.box, dots: false }]} />; }}
    </Canvas>
    <Key items={[{ name: 'one plain step on the new dials', line: true, c: ink.box }, { name: 'right answer', shape: 'diamond', hollow: true, c: ink.truth }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

const log = (v, lo, hi, a, b) => a + Math.log(v / lo) / Math.log(hi / lo) * (b - a);
const ARMS = [['nothing', 'leave the valves', ink.other], ['one step, shrinking', 'one step, smaller each evening', ink.plain], ['momentum, shrinking', 'the same with momentum', ink.plain], ['learned step for each valve', 'learned step for each valve', ink.plain], ['one step for each evening', 'one step for each evening', ink.plain], ['curvature from nudges', 'measured curvature, inverted', ink.calc], ['learned box', 'learned box', ink.box]];

/** One row for each arm, its name above its dots. */
function Rows({ E, y, rows, lo, hi, ticks, name }) {
  const x0 = 8, x1 = E - 10, xs = v => log(v, lo, hi, x0, x1), end = y + rows.length * 27;
  return <g>
    {ticks.map(v => <g key={v}>{rows.map((_, i) => <L key={i} plain c={ink.axis} sw={1} p={[[xs(v), y + 27 * i + 16], [xs(v), y + 27 * i + 25]]} />)}<T x={xs(v)} y={end + 11} c={ink.muted}>{String(v)}</T></g>)}
    {rows.map(([key, text, c, values], i) => <g key={key}><T x={x0 - 4} y={y + 27 * i + 11} a="start" c={c}>{text}</T><L plain c={ink.axis} sw={1} p={[[x0, y + 27 * i + 20.5], [x1, y + 27 * i + 20.5]]} />{values.map((v, j) => <C key={j} x={xs(v)} y={y + 27 * i + 20.5} r={2.6} c={c} fill={ink.ground} sw={1.5} />)}</g>)}
    <T x={x1} y={end + 25} a="end" c={ink.muted}>{name}</T>
  </g>;
}

export function StreetsFigure() {
  const panel = c => ARMS.map(([key, text, color]) => [key, text, color, STREETS[c][key]]);
  return <Figure id="streets">
    <Canvas label="Mean discomfort in ten streets for seven ways, in two panels. With one plan the learned box and the measured curvature stand near 0.18, one step for each evening near 0.55, the other plain ways above 1.1. When plans vary the first two stand near 0.37, all others above 1." height={480} max={330}>
      {E => <g>
        <T x={2} y={12} a="start" c={ink.text} b>all houses share one plan</T><Rows {...{ E, y: 18, rows: panel('one plan'), lo: 0.15, hi: 3.4, ticks: [0.2, 0.5, 1, 2], name: 'mean discomfort, log scale' }} />
        <T x={2} y={254} a="start" c={ink.text} b>plans vary from house to house</T><Rows {...{ E, y: 260, rows: panel('plans vary'), lo: 0.15, hi: 3.4, ticks: [0.2, 0.5, 1, 2], name: 'mean discomfort, log scale' }} />
      </g>}
    </Canvas>
    <p className="wgd-caption-note">Each circle is one street: the mean over 400 new houses after four evenings.</p>
  </Figure>;
}

export function GrowthFigure() {
  const lines = [['learned box, weak pump', ink.box, undefined, 'square'], ['one step, shrinking, weak pump', ink.plain, undefined, 'triangle'], ['learned box, ordinary', ink.box, '6 4', 'square'], ['one step, shrinking, ordinary', ink.plain, '6 4', 'triangle']];
  const words = { 'learned box, weak pump': 'box, weak pump', 'one step, shrinking, weak pump': 'plain steps, weak pump', 'learned box, ordinary': 'box, ordinary houses', 'one step, shrinking, ordinary': 'plain steps, ordinary houses' };
  const ticks = [[1, '1'], [1e3, '1,000'], [1e6, '10⁶'], [1e9, '10⁹'], [1e12, '10¹²']];
  return <Figure id="growth">
    <Canvas label="Discomfort of the middle house after each of four evenings. With the box in ordinary houses it falls from 7.3 to 0.3. With plain steps it first rises above 20 and then falls to about 1, in both kinds of houses. With the box in weak-pump houses it rises from 8,929 to more than ten to the twelfth." height={196} max={310}>
      {E => { const x0 = 40, x1 = E - 12, y0 = 22, y1 = 156, xs = j => x0 + 12 + j / 3 * (x1 - x0 - 20), ys = v => log(v, 0.1, 2e13, y1, y0); return <g>
        <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} /><T x={2} y={11} a="start" c={ink.muted}>discomfort, log scale</T>
        {ticks.map(([v, t]) => <g key={t}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{t}</T></g>)}
        {range(4, j => <T key={j} x={xs(j)} y={y1 + 14} c={ink.muted}>{j + 1}</T>)}<T x={x1} y={y1 + 28} a="end" c={ink.muted}>evening</T>
        {lines.map(([key, c, dash, shape]) => { const p = GROWTH[key].map((v, j) => [xs(j), ys(v)]); return <g key={key}><L plain c={c} sw={1.8} dash={dash} p={p} />{p.map(([a, b], j) => <Mark key={j} x={a} y={b} shape={shape} c={c} hollow={Boolean(dash)} size={2.8} />)}</g>; })}
      </g>; }}
    </Canvas>
    <Key items={lines.map(([key, c, dash, shape]) => ({ name: words[key], shape, c, hollow: Boolean(dash) }))} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function LayersFigure() {
  const nets = [['plain network', ['W', 'W', 'W'], []], ['with fixed layers', ['W', 'T', 'W', 'T', 'W'], [1, 3]]];
  return <Figure id="layers">
    <Canvas label="Two networks as strips of layers. The plain one has three layers, and all of them move on a new task. The other has a fixed layer T after the first and after the second moving layer W." height={118} max={300}>
      {E => <g>{nets.map(([name, layers, fixed], i) => { const y = 24 + 60 * i, w = 24, gap = (E - 30 - 5 * w) / 6; return <g key={name}>
        <T x={2} y={y - 8} a="start" c={ink.text}>{name}</T>
        <T x={6} y={y + 18} c={ink.muted}>x</T>
        {layers.map((t, j) => { const slot = fixed.length ? j : 2 * j, x = 14 + gap + slot * (w + gap), last = j === layers.length - 1; return <g key={j}><L c={ink.line} p={[[j === 0 ? 12 : x - (fixed.length ? gap : 2 * gap + w) + 1, y + 14], [x - 1, y + 14]]} />{t === 'T' ? <R x={x} y={y} w={w} h={28} c={ink.box} sw={3} fill={ink.box} o={0.25} r={0} /> : <R x={x} y={y} w={w} h={28} c={ink.neutral} sw={1.6} dash="4 3" />}<T x={x + w / 2} y={y + 18} c={t === 'T' ? ink.box : ink.text} b={t === 'T'}>{t}</T>{last && <L c={ink.line} p={[[x + w + 1, y + 14], [E - 10, y + 14]]} />}</g>; })}
        <T x={E - 4} y={y + 18} c={ink.muted}>y</T>
      </g>; })}</g>}
    </Canvas>
    <Key items={[{ name: 'dashed frame: moves on a new task', line: true, dash: '4 3', c: ink.neutral }, { name: 'full frame: fixed on a new task, learned from past ones', line: true, c: ink.box }]} />
    <p className="wgd-caption-note">After each T comes a bend, here tanh. In the plain network it comes after the first two W.</p>
  </Figure>;
}

export function TargetsFigure() {
  return <Figure id="targets">
    <Canvas label="Two ways to judge the fixed layers. Through the walk: only the end is judged, and the slope runs back through all steps. Local: from every place that was visited, one step is judged at the place it reaches, and no slope runs further back." height={178} max={300}>
      {E => { const xs = j => 16 + j * (E - 36) / 4, places = y => range(5, j => [xs(j), y + [0, -9, -3, -12, -7][j]]); return <g>{[['through the walk', 44], ['local', 128]].map(([name, y], i) => { const p = places(y); return <g key={name}>
        <T x={2} y={y - 30} a="start" c={ink.text}>{name}</T>
        {p.slice(1).map((q, j) => <L key={j} c={ink.plain} sw={1.6} p={[p[j], [q[0] - 4, q[1]]]} />)}
        {p.map(([a, b], j) => <C key={j} x={a} y={b} r={3.2} c={ink.plain} fill={ink.ground} />)}
        {(i ? [1, 2, 3, 4] : [4]).map(j => <Mark key={j} x={p[j][0]} y={p[j][1]} shape="diamond" c={ink.truth} size={3.4} />)}
        {i === 0 ? <L c={ink.box} sw={2} dash="5 3" p={[[xs(4), y + 4], [xs(4), y + 22], [xs(0), y + 22], [xs(0), y + 7]]} /> : range(4, j => <L key={j} c={ink.box} sw={2} dash="5 3" p={[[xs(j + 1) - 5, y + 4], [xs(j + 1) - 5, y + 20], [xs(j) + 5, y + 20], [xs(j) + 5, y + 7]]} />)}
      </g>; })}<T x={2} y={170} a="start" c={ink.muted}>steps on one task, left to right</T></g>; }}
    </Canvas>
    <Key items={[{ name: 'step on the task', line: true, c: ink.plain }, { name: 'place that is judged on fresh examples', shape: 'diamond', c: ink.truth }, { name: 'way of the slope back to the fixed layers', line: true, dash: '5 3', c: ink.box }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function FamilyFigure() {
  const grid = range(41, i => -1 + i / 20), all = LAB.houses.map(h => grid.map(v => demand(h, v, 0))), top = Math.max(...all.flat()), low = Math.min(...all.flat());
  return <Figure id="family">
    <Canvas label="Heat demand over outside warmth, without wind, for six houses. Every curve falls with warmth and then bends to a nearly flat part. Height, slope and the place of the bend differ from house to house." height={170} max={300}>
      {E => { const x0 = 24, x1 = E - 8, y0 = 20, y1 = 134, xs = v => x0 + (v + 1) / 2 * (x1 - x0), ys = v => y1 - (v - low) / (top - low) * (y1 - y0); return <g>
        <L plain c={ink.axis} p={[[x0, y0 - 6], [x0, y1 + 4], [x1, y1 + 4]]} /><T x={2} y={11.5} a="start" c={ink.muted}>heat demand</T>
        {[0, 1, 2].filter(v => v < top).map(v => <T key={v} x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{v}</T>)}
        <T x={xs(-1)} y={y1 + 18} a="start" c={ink.muted}>−1, cold</T><T x={xs(1)} y={y1 + 18} a="end" c={ink.muted}>warm, 1</T><T x={x1} y={y1 + 31} a="end" c={ink.muted}>outside</T>
        {all.map((row, i) => <L key={i} plain c={ink.truth} sw={i ? 1.4 : 2.6} dash={i % 2 ? '5 3' : undefined} p={row.map((v, j) => [xs(grid[j]), ys(v)])} />)}
      </g>; }}
    </Canvas>
  </Figure>;
}

const NETS = [['ordinary start, plain steps', 'plain steps', ink.plain], ['ordinary start, momentum', 'momentum', ink.plain], ['steps for each block', 'learned step for each block', ink.plain], ['fixed layers, through the walk', 'fixed layers', ink.box], ['learned start', 'learned start', ink.start], ['learned start and steps for each block', 'learned start, steps for each block', ink.start], ['learned start and fixed layers', 'learned start and fixed layers', ink.box], ['no network', 'no network', ink.none]];

export function CurvesFigure() {
  return <Figure id="curves">
    <Canvas label="Mean squared error after ten steps in five worlds. Plain steps near 0.038, fixed layers near 0.019, learned start near 0.015, with a step for each block near 0.014, learned start and fixed layers near 0.012, no network near 0.005." height={260} max={330}>
      {E => <Rows {...{ E, y: 4, rows: NETS.map(([key, text, c]) => [key, text, c, CURVES[key]]), lo: 0.004, hi: 0.05, ticks: [0.005, 0.01, 0.02, 0.04], name: 'mean squared error, log scale' }} />}
    </Canvas>
    <p className="wgd-caption-note">Each circle is one world: one ordinary start and everything trained from it. The first four rows keep that start; the average curvature is in the table.</p>
  </Figure>;
}
