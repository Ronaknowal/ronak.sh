import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, shapeOf } from './ExShared.jsx';
import { betaDensity, bonusTable, gaps, routes } from '../../../data/exploration-model.js';
import { closeUp, digitsRuns, race } from '../../../data/exploration-results.js';

/* Drawings of the exploration lesson. */

const line = (points, c, more = {}) => <L plain c={c} sw={2.2} p={points} {...more} />;
/** A route's name with its shape before it. x is the left edge, y the baseline. */
export function Route({ x, y, name, b = true }) {
  return <g><Mark x={x + 5} y={y - 3.5} size={4.2} shape={shapeOf[name]} c={ink[name]} /><T x={x + 14} y={y} a="start" c={ink[name]} b={b}>{name}</T></g>;
}
/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/* ------------------------------------------------ section 1 */

export function RoadsFigure() {
  return <Figure id="three-roads">
    <Canvas label="Three roads run from the depot to the customer. The courier took Hill this morning and arrived on time. For Canal and Market the result is a question mark." height={128} max={300}>
      {E => { const a = 34, b = E - 40, m = E / 2; return <g>
        <L plain c={ink.axis} dash="4 4" sw={2} p={[[a, 68], [m - 60, 68], [m + 60, 68], [b, 68]]} />
        <L plain c={ink.axis} dash="4 4" sw={2} p={[[a, 74], [m - 50, 108], [m + 50, 108], [b, 74]]} />
        <L c={ink.Hill} sw={3} p={[[a, 62], [m - 50, 28], [m + 50, 28], [b - 1, 61]]} />
        <R x={2} y={56} w={32} h={24} c={ink.text} fill={ink.fill} /><T x={18} y={71.5} c={ink.text}>van</T>
        <R x={b} y={56} w={38} h={24} c={ink.text} fill={ink.fill} /><T x={b + 19} y={71.5} c={ink.text}>door</T>
        <Route x={m - 48} y={18} name="Hill" /><T x={m + 2} y={18} a="start" c={ink.text}>on time</T>
        <Route x={m - 48} y={60} name="Canal" /><T x={m + 14} y={60} a="start" c={ink.muted}>?</T>
        <Route x={m - 48} y={124} name="Market" /><T x={m + 20} y={124} a="start" c={ink.muted}>?</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function SilentFigure() {
  const morning = [['Hill', 1], ['Canal', 0], ['Market', 0], ['Hill', 0], ['Hill', 1], ['Hill', 1], ['Hill', 0], ['Hill', 0], ['Hill', 1], ['Hill', 0]];
  const after = { Hill: '4/8', Canal: '0/1', Market: '0/1' };
  return <Figure id="silent-lane">
    <Canvas label="Ten mornings of a greedy courier. Morning 1: Hill, on time. Morning 2: Canal, late. Morning 3: Market, late. From morning 4 on only Hill is taken: late, on time, on time, late, late, on time, late. Its average is 4 of 8. Canal and Market stay at 0 of 1." height={122} max={300}>
      {E => { const x0 = 66, w = (E - x0 - 36) / 10; return <g>
        <T x={x0 - 4} y={11} a="end" c={ink.muted}>morning</T>
        {morning.map((_, i) => (i < 4 || i === 6 || i === 9) && <T key={i} x={x0 + (i + 0.5) * w} y={11} c={ink.muted}>{i + 1}</T>)}
        {routes.map((r, j) => { const y = 36 + j * 34; return <g key={r}><Route x={0} y={y + 4} name={r} />
          <L plain c={ink.axis} sw={1} p={[[x0, y], [x0 + 10 * w, y]]} />
          {morning.map(([name, ok], i) => name === r && <g key={i}><Mark x={x0 + (i + 0.5) * w} y={y} size={5.4} shape={shapeOf[r]} c={ink[r]} hollow={!ok} /></g>)}
          <T x={E - 2} y={y + 3.6} a="end" c={ink.text}>{after[r]}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'filled: on time', shape: 'circle', c: ink.neutral }, { name: 'open: late', shape: 'circle', c: ink.neutral, hollow: true }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function AreaFigure() {
  const pulls = [20, 30, 50];
  return <Figure id="regret-areas">
    <Canvas label="One hundred mornings drawn as three blocks. Hill: 20 pulls wide, 0.2 high, area 4. Canal: 30 pulls wide, 0.1 high, area 3. Market: 50 pulls wide, no height, area 0. Together the regret is 7." height={132} max={300}>
      {E => { const x0 = 30, w = (E - x0 - 4) / 100, base = 96, up = 340; let x = x0; return <g>
        <T x={2} y={12} a="start" c={ink.muted}>gap(a)</T>
        <L plain c={ink.axis} p={[[x0, 18], [x0, base], [E - 2, base]]} />
        {[0.1, 0.2].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[x0 - 3, base - v * up], [x0, base - v * up]]} /><T x={x0 - 5} y={base - v * up + 3.5} a="end" c={ink.muted}>{v}</T></g>)}
        {routes.map((r, i) => { const left = x, wide = pulls[i] * w, h = gaps[i] * up; x += wide; const mid = left + wide / 2; return <g key={r}>
          {h > 0 ? <R x={left} y={base - h} w={wide} h={h} r={0} c={ink[r]} fill={ink[r]} o={0.35} sw={2} /> : <L plain c={ink[r]} sw={4} p={[[left, base], [left + wide, base]]} />}
          <T x={mid} y={h ? base - h / 2 + 4 : base - 8} c={ink.text} b>{h ? fixed(gaps[i] * pulls[i], 0) : '0'}</T>
          <T x={mid} y={base + 14} c={ink.muted}>{pulls[i]}</T>
          <g><Mark x={mid} y={base + 27} size={4.2} shape={shapeOf[r]} c={ink[r]} /></g></g>; })}
        <T x={E - 2} y={12} a="end" c={ink.text}>area = regret, 4 + 3 + 0</T><T x={2} y={base + 14} a="start" c={ink.muted}>pulls</T>
      </g>; }}
    </Canvas>
    <Key items={routes.map(r => ({ name: r, shape: shapeOf[r], c: ink[r] }))} />
  </Figure>;
}

export function TwoWaysFigure() {
  const { realised, regret } = closeUp.twoWays, low = -5, high = 20;
  return <Figure id="luck-and-skill">
    <Canvas label={`One courier over 300 mornings. The realised regret jumps up and down and ends at ${realised[300]}. The regret by true chances only climbs in small steps and ends at ${regret[300]}.`} height={166} max={300}>
      {E => { const x0 = 26, x1 = E - 4, y0 = 22, y1 = 134, xs = v => x0 + (v / 300) * (x1 - x0), ys = v => y1 - ((v - low) / (high - low)) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [10, '10'], [20, '20']]} xTicks={[[0, '0'], [150, '150'], [300, '300', 'end']]} xName="mornings" yName="regret" />
        <L plain c={ink.axis} sw={1} dash="2 3" p={[[x0, ys(0)], [x1, ys(0)]]} />
        {line(realised.map((v, i) => [xs(i), ys(v)]), ink.cyan, { sw: 1.4 })}
        {line(regret.map((v, i) => [xs(i), ys(v)]), ink.text, { sw: 2.6 })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'realised regret (thin, jumpy)', line: true, c: ink.cyan }, { name: <>Reg<sub>t</sub>, by true chances (thick, only up)</>, line: true, c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function SplitFigure() {
  const rows = [['Hill', false], ['Canal', true], ['Market', false]], epsilon = 0.3;
  return <Figure id="epsilon-split">
    <Canvas label="Epsilon is 0.3. Each of the three routes gets a third of it, 0.1. Canal has the best average and also gets the remaining 0.7. So Hill 0.1, Canal 0.8, Market 0.1." height={112} max={300}>
      {E => { const x0 = 66, w = (E - x0 - 34); return <g>
        {rows.map(([r, best], i) => { const y = 10 + i * 34, a = (epsilon / 3) * w; return <g key={r}><Route x={0} y={y + 14} name={r} />
          <R x={x0} y={y} w={a} h={20} r={0} c={ink.neutral} fill={ink.neutral} o={0.3} />
          {best && <R x={x0 + a} y={y} w={0.7 * w} h={20} r={0} c={ink[r]} fill={ink[r]} o={0.35} />}
          {best && <T x={x0 + a + 0.35 * w} y={y + 13.6} c={ink.text}>1 − ε = 0.7</T>}
          <T x={E - 2} y={y + 13.6} a="end" c={ink.text} b>{best ? '0.8' : '0.1'}</T></g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'explore: ε / K = 0.1 for every route', shape: 'square', c: ink.neutral }, { name: 'greedy: the rest, for the best average', shape: 'square', c: ink.Canal }]} />
  </Figure>;
}

export function GrowthFigure() {
  const rows = [['greedy (ε = 0)', closeUp.greedy, ink.orange, '2 4'], ['ε = 0.1 for ever', closeUp.constant, ink.cyan], ['ε shrinking, c = 10', closeUp.decaying, ink.violet, '8 4']], high = 280;
  return <Figure id="growth">
    <Canvas label={`Mean regret over 5,000 pulls. Greedy climbs in a straight line to ${rows[0][1].at(-1)[1]}. Epsilon 0.1 climbs in a flatter straight line to ${rows[1][1].at(-1)[1]}. The shrinking epsilon bends and reaches ${rows[2][1].at(-1)[1]}.`} height={176} max={300}>
      {E => { const x0 = 32, x1 = E - 6, y0 = 22, y1 = 144, xs = v => x0 + (v / 5000) * (x1 - x0), ys = v => y1 - (v / high) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [100, '100'], [200, '200']]} xTicks={[[0, '0'], [2500, '2,500'], [5000, '5,000', 'end']]} xName="pulls" yName="mean regret" />
        {rows.map(([name, data, c, dash]) => <g key={name}>{line([[xs(0), ys(0)], ...data.map(([t, v]) => [xs(t), ys(v)])], c, { dash })}</g>)}
      </g>; }}
    </Canvas>
    <Key items={rows.map(([name, , c, dash]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

const whiskers = (rows, E, y, top, active) => { const x0 = 66, xs = v => x0 + (v / top) * (E - x0 - 6); return <g>
  {[0, 0.5, 1, 1.5].filter(v => v <= top).map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[xs(v), y + 95], [xs(v), y + 99]]} /><T x={xs(v)} y={y + 111} c={ink.muted}>{v}</T></g>)}
  <L plain c={ink.axis} sw={1} p={[[x0, y + 95], [E - 4, y + 95]]} />
  {rows.map((r, i) => { const name = routes[i], cy = y + 10 + i * 31, end = xs(r.average + r.bonus); return <g key={name}><Route x={0} y={cy + 4} name={name} />
    <L plain c={ink[name]} sw={2} dash="4 3" p={[[xs(r.average), cy], [end, cy]]} /><L plain c={ink[name]} sw={3} p={[[end, cy - 6], [end, cy + 6]]} />
    <Mark x={xs(r.average)} y={cy} size={4.6} shape={shapeOf[name]} c={ink[name]} />
    <T x={0} y={cy + 17.5} a="start" c={ink.muted}>{r.n} pulls</T>
    {i === active && <T x={end} y={cy + 17} a="end" c={ink.text} b>taken next</T>}</g>; })}
</g>; };

export function BonusFigure() {
  const now = bonusTable([2, 6, 3], [2, 4, 3], Math.SQRT2), later = closeUp.later.pulls.map((n, i) => ({ n, average: closeUp.later.average[i], bonus: closeUp.later.bonus[i] }));
  const say = rows => rows.map((r, i) => `${routes[i]}: average ${fixed(r.average, 2)}, total ${fixed(r.average + r.bonus, 2)} after ${r.n} pulls`).join('; ');
  const best = later.reduce((b, r, i) => (r.average + r.bonus > later[b].average + later[b].bonus ? i : b), 0);
  return <Figure id="bonus-whiskers">
    <Canvas label={`Averages with their bonus. After 20 mornings: ${say(now)}. After 1,000 mornings: ${say(later)}.`} height={280} max={300}>
      {E => <g><T x={2} y={11} a="start" c={ink.text} b>after 20 mornings</T>{whiskers(now, E, 22, 1.8, 0)}
        <T x={2} y={151} a="start" c={ink.text} b>after 1,000 mornings</T>{whiskers(later, E, 162, 1.8, best)}</g>}
    </Canvas>
    <Key items={[{ name: 'mark: average so far', shape: 'circle', c: ink.neutral }, { name: 'dashes: bonus. The bar at their end is the total', line: true, c: ink.neutral, dash: '4 3' }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function BeliefFigure() {
  const beliefs = [[3, 3], [7, 5], [4, 4]], draws = [0.69, 0.785, 0.353], points = Array.from({ length: 101 }, (_, i) => Math.min(0.999, Math.max(0.001, i / 100)));
  return <Figure id="beliefs">
    <Canvas label="Three belief curves over the unknown chance. Hill, Beta(3, 3), is wide, with draw 0.690. Canal, Beta(7, 5), is narrower and further towards 1, with draw 0.785. Market, Beta(4, 4), has draw 0.353. Canal has the largest draw." height={206} max={300}>
      {E => { const x0 = 66, x1 = E - 8, xs = v => x0 + v * (x1 - x0); return <g>
        {routes.map((r, i) => { const base = 56 + i * 60, [x, y] = beliefs[i]; return <g key={r}>
          <L plain close c={ink[r]} fill={ink[r]} o={0.2} sw={1.8} p={[[xs(0), base], ...points.map(p => [xs(p), base - betaDensity(p, x, y) * 14]), [xs(1), base]]} />
          <L plain c={ink.text} sw={2} p={[[xs(draws[i]), base + 4], [xs(draws[i]), base - 32]]} />
          <T x={xs(draws[i])} y={base - 37} c={ink.text} b={i === 1}>{fixed(draws[i], 3)}</T>
          <Route x={0} y={base - 14} name={r} /><T x={1} y={base} a="start" c={ink.muted}>{`Beta(${x}, ${y})`.replace('Beta', 'B')}</T></g>; })}
        {[0, 0.5, 1].map(v => <T key={v} x={xs(v)} y={190} c={ink.muted}>{v}</T>)}<T x={E - 2} y={203} a="end" c={ink.muted}>chance of being on time</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'upright line: one random draw from the curve. B(3, 3) is short for Beta(3, 3)', line: true, c: ink.text }]} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

const families = ['wide', 'close', 'rare'];
export function ValleyFigure() {
  const panels = [['constant epsilon', 'ε', 'exploration chance ε', [0.01, 0.1]], ['bonus', 'c', 'bonus constant', [0.1, 1]]];
  const style = { wide: [ink.cyan, undefined, 'circle'], close: [ink.violet, '7 4', 'square'], rare: [ink.orange, '2 4', 'triangle'] };
  return <Figure id="valleys">
    <Canvas label={panels.map(([rule, , name]) => `${name}: ${families.map(f => `${f}, best setting ${race[f].tuned[rule].grid[race[f].tuned[rule].best]}`).join('; ')}`).join('. ')} height={330} max={300}>
      {E => panels.map(([rule, , name, ticks], k) => { const grid = race.wide.tuned[rule].grid, y0 = 22 + k * 166, y1 = y0 + 110, x0 = 32, x1 = E - 10, lo = Math.log(grid[0]), hi = Math.log(grid.at(-1)), high = 280;
        const xs = v => x0 + 6 + ((Math.log(v) - lo) / (hi - lo)) * (x1 - x0 - 6), ys = v => y1 - (v / high) * (y1 - y0); return <g key={rule}>
          <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [100, '100'], [200, '200']]} xTicks={ticks.map(v => [v, String(v)])} xName={`${name}, stretched scale`} yName="mean regret" />
          {families.map(f => { const t = race[f].tuned[rule], [c, dash, shape] = style[f]; return <g key={f}>{line(grid.map((v, i) => [xs(v), ys(t.score[i])]), c, { dash })}
            <Mark x={xs(grid[t.best])} y={ys(t.score[t.best])} size={5} shape={shape} c={c} /></g>; })}</g>; })}
    </Canvas>
    <Key items={families.map(f => ({ name: `${f}; the mark is the chosen setting`, line: true, c: style[f][0], dash: style[f][1] }))} />
  </Figure>;
}

/* ------------------------------------------------ section 9 */

const blues = v => { const mix = (a, b) => Math.round(a + (b - a) * v); return `rgb(${mix(20, 241)},${mix(19, 237)},${mix(17, 228)})`; };
export function PictureFigure() {
  const { ink: dots, guess, width, named } = closeUp.picture, top = Math.max(...guess.map((g, i) => g + width[i])), low = Math.min(...guess);
  return <Figure id="one-picture">
    <Canvas label={`A picture of a ${closeUp.picture.digit}, 8 by 8 dots, and the ten names with their estimates and bonuses after ${closeUp.picture.t} pictures. The largest total belongs to ${named}.`} height={314} max={300}>
      {E => { const side = 9, x0 = 26, xs = v => x0 + ((v - low) / (top - low)) * (E - x0 - 10); return <g>
        {dots.map((v, i) => <R key={i} x={2 + (i % 8) * side} y={4 + Math.floor(i / 8) * side} w={side} h={side} r={0} c={ink.axis} sw={0.6} fill={blues(v / 16)} />)}
        <T x={88} y={20} a="start" c={ink.text} b>context x</T><T x={88} y={36} a="start">8 × 8 dots,</T><T x={88} y={50} a="start">brighter is</T><T x={88} y={64} a="start">more ink</T>
        <T x={2} y={98} a="start" c={ink.muted}>name</T><T x={E - 2} y={98} a="end" c={ink.muted}>estimate, then bonus</T>
        <L plain c={ink.axis} dash="2 3" sw={1} p={[[xs(0), 104], [xs(0), 296]]} /><T x={xs(0)} y={309} c={ink.muted}>0</T>
        {guess.map((g, a) => { const y = 114 + a * 19, c = a === named ? ink.cyan : ink.neutral; return <g key={a}><T x={10} y={y + 3.6} c={c} b={a === named}>{a}</T>
          <L plain c={c} dash="4 3" sw={2} p={[[xs(g), y], [xs(g + width[a]), y]]} /><L plain c={c} sw={3} p={[[xs(g + width[a]), y - 5], [xs(g + width[a]), y + 5]]} /><C x={xs(g)} y={y} r={3.6} c={c} fill={c} /></g>; })}
      </g>; }}
    </Canvas>
  </Figure>;
}

export function LearningFigure() {
  const style = { 'told every label': [ink.muted, '2 4', 'told the right name each time'], LinUCB: [ink.text, undefined, 'LinUCB'], 'decaying epsilon': [ink.violet, '8 4', 'shrinking ε, same model'], 'constant epsilon': [ink.cyan, '4 3', 'constant ε, same model'], 'never looks': [ink.orange, '1 5', 'never looks at the picture'] };
  const last = 22;
  return <Figure id="digits-curves">
    <Canvas label={`Share named right, in groups of 40 pictures. Last group: ${Object.entries(style).map(([k, s]) => `${s[2]} ${fixed(digitsRuns[k].curve[last - 1], 2)}`).join(', ')}.`} height={182} max={300}>
      {E => { const x0 = 32, x1 = E - 6, y0 = 22, y1 = 150, xs = v => x0 + (v / 880) * (x1 - x0), ys = v => y1 - v * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xTicks={[[0, '0'], [400, '400'], [800, '800']]} xName="pictures seen" yName="share named right" />
        {Object.entries(style).map(([k, [c, dash]]) => <g key={k}>{line(digitsRuns[k].curve.map((v, i) => [xs(20 + i * 40), ys(v)]), c, { dash })}</g>)}
      </g>; }}
    </Canvas>
    <Key items={Object.values(style).map(([c, dash, name]) => ({ name, line: true, c, dash }))} />
  </Figure>;
}

/* ------------------------------------------------ section 10 */

export function BatchFigure() {
  return <Figure id="late-reports">
    <Canvas label="Ten pulls go out one after another. All ten reports arrive together after the tenth. While the pulls go out, the averages do not change." height={112} max={300}>
      {E => { const x0 = 8, w = (E - 62) / 10, box = E - 44; return <g>
        <T x={2} y={12} a="start" c={ink.muted}>choices go out</T>
        {Array.from({ length: 10 }, (_, i) => { const x = x0 + (i + 0.5) * w; return <g key={i}><Mark x={x} y={28} size={4.4} shape={shapeOf.Canal} c={ink.Canal} hollow /><L plain c={ink.axis} sw={1} dash="2 3" p={[[x, 36], [x, 76]]} /></g>; })}
        <L c={ink.neutral} p={[[x0 + 0.5 * w, 76], [box - 2, 76]]} />
        <R x={box} y={62} w={42} h={28} c={ink.text} fill={ink.fill} /><T x={box + 21} y={80} c={ink.text}>desk</T>
        <T x={2} y={104} a="start" c={ink.muted}>all ten reports arrive at the end</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 11 */

export function JunctionsFigure() {
  const n = 5;
  return <Figure id="junctions">
    <Canvas label="Five junctions in a row. At each one the courier can go on or leave. With a coin toss the chance of still being on the road halves each time: 1, 1/2, 1/4, 1/8, 1/16, and 1/32 at the prize." height={132} max={300}>
      {E => { const x0 = 12, w = (E - 44) / n, y = 44, share = ['1', '1/2', '1/4', '1/8', '1/16']; return <g>
        <T x={2} y={11} a="start" c={ink.muted}>chance of getting this far</T>
        {share.map((s, i) => { const x = x0 + i * w; return <g key={i}><T x={x} y={28} c={ink.text}>{s}</T>
          <L c={ink.cyan} sw={Math.max(1.2, 9 / 2 ** (i + 1))} head={6} p={[[x + 7, y], [x + w - (i === n - 1 ? 5 : 8), y]]} />
          <L c={ink.neutral} sw={Math.max(1.2, 9 / 2 ** (i + 1))} head={6} p={[[x, y + 7], [x, y + 38]]} />
          <C x={x} y={y} r={5.5} c={ink.text} /></g>; })}
        <R x={x0 + n * w - 4} y={y - 11} w={34} h={22} c={ink.cyan} fill={ink.fill} sw={2.4} /><T x={x0 + n * w + 13} y={y + 3.6} c={ink.cyan} b>+1</T>
        <T x={x0 + n * w + 13} y={28} c={ink.text}>1/32</T>
        <T x={2} y={y + 53} a="start" c={ink.neutral}>↓ leave: 0, episode ends</T><T x={2} y={y + 69} a="start" c={ink.cyan}>→ go on: costs 0.01</T>
      </g>; }}
    </Canvas>
  </Figure>;
}
