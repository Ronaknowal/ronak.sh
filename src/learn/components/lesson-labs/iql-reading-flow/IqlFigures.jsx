import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './IqlShared.jsx';
import { GAMMA, MONTHS, expectile, pressHouse } from '../../../data/iql-model.js';
import { compared, dial300, thresholds } from '../../../data/iql-results.js';

/* Drawings of the IQL lesson. */

export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

/* ------------------------------------------------ section 1 */

/** The notebook as a map: the width of a line follows the number of trips. */
export function MapFigure() {
  const wide = n => 1.2 + n / 7;
  return <Figure id="map">
    <Canvas label="Map of the notebook. Garden apples: 45 trips sell them at the gate for 1, 45 trips press them to juice. Wild apples: 10 trips press them to juice. From juice, 45 trips sell for 0 and 10 trips ferment it to cider, which pays 5. A dashed way that no trip took leads from garden apples through juice to cider." height={176} max={290}>
      {E => { const j = E / 2 - 16, r = E - 44; return <g>
        <R x={2} y={34} w={50} h={34} c={ink.text} /><T x={27} y={48} c={ink.text}>garden</T><T x={27} y={61} c={ink.text}>apples</T>
        <R x={2} y={134} w={50} h={34} c={ink.text} /><T x={27} y={148} c={ink.text}>wild</T><T x={27} y={161} c={ink.text}>apples</T>
        <R x={j} y={84} w={44} h={30} c={ink.text} /><T x={j + 22} y={103} c={ink.text}>juice</T>
        <L c={ink.log} sw={wide(45)} head={13} p={[[53, 42], [r - 2, 22]]} /><T x={r + 2} y={26} a="start" c={ink.text}>pays 1</T><T x={j + 14} y={20} c={ink.log}>45 sold</T>
        <L c={ink.log} sw={wide(45)} head={13} p={[[53, 62], [j - 2, 92]]} /><T x={(51 + j) / 2 - 6} y={96} c={ink.log}>45</T>
        <L c={ink.log} sw={wide(10)} head={9} p={[[53, 146], [j - 2, 108]]} /><T x={(51 + j) / 2 + 8} y={142} c={ink.log}>10</T>
        <L c={ink.log} sw={wide(10)} head={9} p={[[j + 45, 92], [r - 2, 72]]} /><T x={(j + 44 + r) / 2 + 6} y={96} c={ink.log}>10</T><T x={r + 2} y={66} a="start" c={ink.text}>cider</T><T x={r + 2} y={79} a="start" c={ink.text}>pays 5</T>
        <L c={ink.log} sw={wide(45)} head={13} p={[[j + 45, 107], [r - 2, 134]]} /><T x={(j + 44 + r) / 2 - 4} y={141} c={ink.log}>45</T><T x={r + 2} y={139} a="start" c={ink.text}>pays 0</T>
        <L c={ink.join} sw={2.4} dash="5 4" head={8} p={[[53, 50], [j + 10, 78], [j + 38, 78], [r - 4, 60]]} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'logged trips; the wider the line, the more trips', line: true, c: ink.log }, { name: 'the joined way, which no trip took', line: true, dash: '5 4', c: ink.join }]} />
  </Figure>;
}

/** What reaches the garden apples, for two values of the juice. */
export function CarryFigure() {
  const row = (E, y, title, juice, wins) => { const press = GAMMA * juice, w = E - 66; const len = v => v / 5 * (w - 60); return <g key={title}>
    <T x={2} y={y} a="start" c={ink.text} b>{title}</T>
    {[['juice', juice, ink.neutral], ['press', press, wins ? ink.join : ink.neutral], ['sell', 1, wins ? ink.neutral : ink.join]].map(([name, v, c], i) => <g key={name}>
      <T x={2} y={y + 17 + 16 * i} a="start" c={c}>{name}</T><R x={46} y={y + 9 + 16 * i} w={len(v)} h={9} r={0} c={c} fill={c} o={0.45} /><T x={51 + len(v)} y={y + 17 + 16 * i} a="start" c={c}>{fixed(v, 2)}</T>
    </g>)}
  </g>; };
  return <Figure id="carry">
    <Canvas label="Two sets of bars. If the juice is worth 0.91, the average of what was done with it, pressing is worth 0.82, less than selling for 1. If the juice is worth 5, the best that was done with it, pressing is worth 4.50, more than selling." height={134} max={300}>
      {E => <g>{row(E, 12, 'juice at its logged average', 50 / 55, false)}{row(E, 82, 'juice at its best logged action', 5, true)}</g>}
    </Canvas>
    <Key items={[{ name: 'the better of “press” and “sell”; a longer bar is a higher value', shape: 'square', c: ink.join }]} />
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function Beam({ E, x, m, top = 5, median, y = 46 }) {
  const xs = v => 14 + (v / top) * (E - 28);
  const ticks = top <= 6 ? [0, 1, 2, 3, 4, 5].filter(v => v <= top) : top <= 12 ? [0, 5, 10] : [0, 10, 20];
  return <g>
    <L plain c={ink.line} sw={3} p={[[xs(0) - 8, y], [xs(top) + 8, y]]} />
    {x.map((v, i) => <g key={i}><R x={xs(v) - 6} y={y - 13} w={12} h={12} r={1} c={ink.log} fill={ink.log} o={0.5} /></g>)}
    <L plain close c={ink.lean} fill={ink.lean} p={[[xs(m), y + 2], [xs(m) - 7, y + 15], [xs(m) + 7, y + 15]]} />
    {median !== undefined && <L plain c={ink.other} sw={3} p={[[xs(median), y - 22], [xs(median), y + 8]]} />}
    {ticks.map(v => <T key={v} x={xs(v)} y={y + 40} c={ink.muted}>{v}</T>)}
    <T x={Math.max(26, Math.min(E - 26, xs(m)))} y={y + 26} c={ink.lean} b>{fixed(m, 2)}</T>
  </g>;
}

export function BalanceFigure() {
  return <Figure id="balance">
    <Canvas label="A beam with equal weights at 0, 1 and 5. It balances at 3.5 when a pull from above counts 0.8 for each unit of distance and a pull from below 0.2. Above: 0.8 times 1.5 is 1.2. Below: 0.2 times 3.5 plus 2.5 is 1.2." height={104} max={290}>
      {E => { const xs = v => 14 + (v / 5) * (E - 28); return <g>
        <Beam E={E} x={[0, 1, 5]} m={3.5} y={58} />
        <L c={ink.neutral} p={[[xs(3.5) - 3, 36], [xs(0), 36]]} /><T x={xs(1.7)} y={30} c={ink.neutral}>0.2 · (3.5 + 2.5)</T>
        <L c={ink.neutral} p={[[xs(3.5) + 3, 36], [xs(5), 36]]} /><T x={E - 2} y={16} a="end" c={ink.neutral}>0.8 · 1.5</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'the three values', shape: 'square', c: ink.log }, { name: 'the point of balance: the expectile at level 0.8', shape: 'triangle', c: ink.lean }]} />
  </Figure>;
}

export function LossFigure() {
  const x = [0, 1, 5], levels = [[0.5, ink.log, undefined], [0.8, ink.lean, '6 3'], [0.95, ink.luck, '2 3']];
  const loss = (m, tau) => x.reduce((s, v) => s + (v > m ? tau : 1 - tau) * (v - m) ** 2 / 3, 0);
  return <Figure id="loss">
    <Canvas label="Total lopsided square against the chosen number. For level 0.5 the lowest point is at 2, for 0.8 at 3.5, for 0.95 at 4.57." height={176} max={290}>
      {E => { const x0 = 26, x1 = E - 6, y0 = 24, y1 = 140, xs = v => x0 + (v / 5.5) * (x1 - x0), ys = v => y1 - (v / 9) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} xTicks={[0, 1, 2, 3, 4, 5].map(v => [v, String(v)])} yTicks={[[0, '0'], [4, '4'], [8, '8']]} xName="chosen number m" yName="mean lopsided square" />
        {levels.map(([tau, c, dash]) => { const m = expectile(x, [1, 1, 1], tau); return <g key={tau}>
          <L plain c={c} sw={2.4} dash={dash} p={Array.from({ length: 56 }, (_, i) => [xs(i / 10), ys(loss(i / 10, tau))])} /><C x={xs(m)} y={ys(loss(m, tau))} r={3.6} c={c} fill={c} />
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={levels.map(([tau, c, dash]) => ({ name: `level ${tau}: lowest at ${fixed(expectile(x, [1, 1, 1], tau), 2)}`, line: true, c, dash }))} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function FitsFigure() {
  const v = pressHouse(0.9);
  return <Figure id="fits">
    <Canvas label="Two states with one bar for each logged action; the height is Q, the width the number of lines. Juice: sell 0, 45 lines, ferment 5, 10 lines. The leaning mean V is 3.33. It goes back times 0.9 as the value 3.00 of pressing. Garden apples: sell 1 and press 3.00, 45 lines each, V 2.80." height={166} max={290}>
      {E => { const base = 128, up = q => base - q * 19, gx = 6, jx = E - 92, bar = (x, w, q, c) => <R x={x} y={up(q)} w={w} h={Math.max(1.5, base - up(q))} r={0} c={c} fill={c} o={0.4} />; return <g>
        <T x={gx + 40} y={12} c={ink.text} b>garden apples</T><T x={jx + 44} y={12} c={ink.text} b>juice</T>
        <L plain c={ink.axis} p={[[gx, base], [gx + 80, base]]} /><L plain c={ink.axis} p={[[jx, base], [jx + 86, base]]} />
        {bar(gx + 5, 32, 1, ink.log)}{bar(gx + 43, 32, v.press, ink.join)}
        {bar(jx + 5, 32, 0, ink.log)}{bar(jx + 60, 7, 5, ink.join)}
        <T x={gx + 21} y={base + 14}>sell</T><T x={gx + 59} y={base + 14}>press</T><T x={jx + 21} y={base + 14}>sell</T><T x={jx + 64} y={base + 14}>ferment</T>
        <T x={gx + 21} y={up(1) - 5} c={ink.log}>1</T><T x={jx + 21} y={base - 6} c={ink.log}>0</T><T x={jx + 76} y={up(5) + 10} c={ink.join}>5</T>
        <L plain c={ink.lean} sw={2.6} p={[[jx, up(v.juice)], [jx + 86, up(v.juice)]]} /><T x={jx + 22} y={up(v.juice) - 6} c={ink.lean} b>V 3.33</T>
        <L plain c={ink.lean} sw={2.6} p={[[gx, up(v.garden)], [gx + 80, up(v.garden)]]} /><T x={gx + 20} y={up(v.garden) - 6} c={ink.lean} b>V 2.80</T>
        <L c={ink.lean} dash="4 3" head={7} p={[[jx - 2, up(v.juice)], [gx + 78, up(v.press) - 1]]} /><T x={(gx + 80 + jx) / 2} y={up(v.juice) - 9} c={ink.lean}>· 0.9</T>
        <T x={gx + 59} y={up(v.press) - 5} c={ink.join}>3.00</T>
        <T x={gx + 21} y={base + 28} c={ink.muted}>45</T><T x={gx + 59} y={base + 28} c={ink.muted}>45</T><T x={jx + 21} y={base + 28} c={ink.muted}>45</T><T x={jx + 64} y={base + 28} c={ink.muted}>10</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'height: Q of a logged action; width, and the number below it: how many lines', shape: 'square', c: ink.log }, { name: 'V: the leaning mean of the bars, level 0.9', line: true, c: ink.lean }, { name: 'the plain step back: reward 0 + 0.9 · V(juice)', line: true, dash: '4 3', c: ink.lean }]} />
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function OddsFigure() {
  const rows = [[0.5, '1 : 1'], [0.7, '7 : 3'], [0.9, '9 : 1']];
  return <Figure id="odds">
    <Canvas label="Shares of selling and fermenting the juice in the policy that V stands for. Level 0.5: 82% and 18%, as logged. Level 0.7: 66% and 34%. Level 0.9: 33% and 67%." height={112} max={290}>
      {E => rows.map(([tau, odds], i) => { const f = pressHouse(tau).juice / 5, y = 22 + 30 * i, x0 = 34, w = E - 38; return <g key={tau}>
        {i === 0 && <><T x={2} y={12} a="start" c={ink.muted}>level</T><T x={E - 4} y={12} a="end" c={ink.muted}>weights above : below</T></>}
        <T x={2} y={y + 14} a="start" c={ink.lean} b>{tau}</T>
        <R x={x0} y={y} w={w * (1 - f)} h={20} r={0} c={ink.log} fill={ink.log} o={0.3} /><R x={x0 + w * (1 - f)} y={y} w={w * f} h={20} r={0} c={ink.join} fill={ink.join} o={0.4} />
        <T x={x0 + 5} y={y + 14} a="start" c={ink.text}>{`sell ${Math.round(100 * (1 - f))}%`}</T><T x={E - 9} y={y + 14} a="end" c={ink.text}>{`${Math.round(100 * f)}%`}</T><T x={E / 2 + 12} y={y + 14} c={ink.text}>{odds}</T>
      </g>; })}
    </Canvas>
    <Key items={[{ name: 'share of “sell”', shape: 'square', c: ink.log }, { name: 'share of “ferment”', shape: 'square', c: ink.join }]} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function FairFigure() {
  const panel = (x, w, title, v, note, c) => { const ys = q => 116 - q * 17; return <g key={title}>
    <T x={x + w / 2} y={12} c={ink.text} b>{title}</T>
    <L plain c={ink.axis} p={[[x, ys(0)], [x + w, ys(0)]]} />
    {Array.from({ length: 10 }, (_, i) => <C key={i} x={x + 7 + i * (w - 14) / 9} y={ys(i === 6 ? 5 : 0) - 3} r={2.8} c={ink.luck} fill={ink.luck} />)}
    <L plain c={ink.log} sw={2} dash="5 3" p={[[x, ys(1)], [x + w, ys(1)]]} />
    <L plain c={c} sw={3} p={[[x, ys(v)], [x + w, ys(v)]]} /><T x={x + 2} y={ys(Math.max(1, v)) - 5} a="start" c={c} b>{`fair: ${fixed(v, 2)}`}</T>
    <T x={x + w / 2} y={134} c={ink.text}>{note}</T>
  </g>; };
  return <Figure id="fair">
    <Canvas label="Ten years at the fair: nine pay 0, one pays 5. Leaning on the payouts at level 0.9 gives 2.50, above the gate's 1, so the apples go to the fair. The plain mean is 0.50, below the gate, so they are sold at the gate." height={140} max={290}>
      {E => { const w = (E - 22) / 2; return <g>{panel(3, w, 'lean on luck', expectile([5, 0], [1, 9], 0.9), 'to the fair', ink.lean)}{panel(E - w - 3, w, 'average first', 0.5, 'to the gate', ink.lean)}</g>; }}
    </Canvas>
    <Key items={[{ name: 'payout of one year at the fair, 0 or 5', shape: 'circle', c: ink.luck }, { name: 'what the gate pays: 1', line: true, dash: '5 3', c: ink.log }, { name: 'the value given to the fair', line: true, c: ink.lean }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function BellFigure() {
  const left = [-1.12, -1.05, -1, -0.95, -0.88], right = left.map(v => -v);
  return <Figure id="bell">
    <Canvas label="Amounts that turned out well lie in two groups, near minus 1 and near plus 1. One bell curve fitted to them has its top at 0, where nobody tried anything." height={122} max={280}>
      {E => { const xs = v => E / 2 + v * (E - 30) / 5, y1 = 92; return <g>
        <L plain c={ink.lean} sw={2.4} p={Array.from({ length: 61 }, (_, i) => { const a = -2.5 + i / 12; return [xs(a), y1 - 62 * Math.exp(-a * a / 2)]; })} />
        <L plain c={ink.axis} p={[[xs(-2.5), y1], [xs(2.5), y1]]} />
        {[...left, ...right].map(a => <C key={a} x={xs(a)} y={y1 - 4} r={3} c={ink.log} fill={ink.log} />)}
        <T x={xs(0)} y={20} c={ink.lean}>likeliest amount: 0</T>
        {[-2, -1, 0, 1, 2].map(v => <g key={v}><L plain c={ink.axis} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v)} y={y1 + 14} c={ink.muted}>{String(v).replace('-', '−')}</T></g>)}
        <T x={E - 4} y={y1 + 27} a="end" c={ink.muted}>amount</T>
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'logged amounts that turned out well', shape: 'circle', c: ink.log }, { name: 'one bell curve cloned from them; higher means likelier', line: true, c: ink.lean }]} />
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export function DialFigure() {
  return <Figure id="dial">
    <Canvas label={`For each month the smallest level at which storing wins: ${thresholds.map((t, m) => `month ${m}: ${fixed(t, 2)}`).join(', ')}. The dashed line at 0.5 is the writers' own value; only months 5 and 6 store there.`} height={176} max={290}>
      {E => { const x0 = 28, x1 = E - 4, y0 = 24, y1 = 140, w = (x1 - x0) / MONTHS, ys = v => y1 - v * (y1 - y0); return <g>
        {thresholds.map((t, m) => <g key={m}><R x={x0 + m * w + 1} y={ys(1)} w={w - 2} h={ys(t) - ys(1)} r={0} c={ink.join} fill={ink.join} o={0.35} sw={1.2} /></g>)}
        <Axes {...{ x0, x1, y0, y1, xs: m => x0 + (m + 0.5) * w, ys }} xTicks={[0, 1, 2, 3, 4, 5, 6, 7].map(m => [m, String(m)])} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} xName="month of the barrel" yName="level τV" />
        <L plain c={ink.lean} sw={2} dash="5 3" p={[[x0, ys(0.5)], [x1, ys(0.5)]]} />
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'here the best choice under Q is to store', shape: 'square', c: ink.join }, { name: 'level 0.5: the writers’ own value, one step of improvement', line: true, dash: '5 3', c: ink.lean }]} />
  </Figure>;
}

/* ------------------------------------------------ section 9 */

const armStyle = {
  allowed_actions: ['allowed actions', 'square', ink.join], iql: ['IQL', 'circle', ink.lean], cql: ['CQL', 'diamond', ink.other],
  one_step: ['one step of improvement', 'triangle', ink.log], best_trips: ['best trips', 'cross', ink.luck], clone: ['clone', 'square', ink.neutral],
};
export const armNames = Object.fromEntries(Object.entries(armStyle).map(([k, [name]]) => [k, name]));
export function ResultsFigure() {
  const sizes = ['100', '200', '300', '1000'], order = ['allowed_actions', 'iql', 'cql', 'one_step', 'best_trips', 'clone'];
  return <Figure id="results">
    <Canvas label={sizes.map(n => `${n} barrels: ${order.map(a => `${armStyle[a][0]} ${compared[n][a].joined}`).join(', ')} of 100 notebooks joined.`).join(' ')} height={196} max={300}>
      {E => { const x0 = 32, x1 = E - 4, y0 = 24, y1 = 160, w = (x1 - x0) / 4, ys = v => y1 - (v / 100) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs: i => x0 + (i + 0.5) * w, ys }} xTicks={sizes.map((n, i) => [i, n === '1000' ? '1,000' : n])} yTicks={[[0, '0'], [50, '50'], [100, '100']]} xName="barrels in the notebook" yName="notebooks joined, of 100" />
        {sizes.map((n, i) => order.map((a, k) => { const { joined, low, high } = compared[n][a], x = x0 + i * w + 6 + k * (w - 12) / 5, [, shape, c] = armStyle[a]; return <g key={a + n}>
          <L plain c={c} sw={1.6} p={[[x, ys(low)], [x, ys(high)]]} /><Mark x={x} y={ys(joined)} shape={shape} c={c} size={3.4} hollow={a === 'clone'} />
        </g>; }))}
      </g>; }}
    </Canvas>
    <Key items={[...order.map(a => ({ name: armStyle[a][0], shape: armStyle[a][1], c: armStyle[a][2], hollow: a === 'clone' })), { name: 'upright line: 95% interval of the count', line: true, c: ink.muted }]} />
  </Figure>;
}

export function GridFigure() {
  const taus = [...new Set(dial300.map(d => d.tau_V))], sharp = [...new Set(dial300.map(d => d.sharpness))];
  return <Figure id="grid">
    <Canvas label={`Notebooks joined of 100 at 300 barrels for every level and sharpness: ${dial300.map(d => `level ${d.tau_V}, sharpness ${d.sharpness}: ${d.joined}`).join('; ')}.`} height={184} max={260}>
      {E => { const x0 = 40, w = (E - x0 - 2) / sharp.length; return <g>
        <T x={2} y={12} a="start" c={ink.muted}>level</T><T x={E - 2} y={12} a="end" c={ink.muted}>sharpness</T>
        {sharp.map((s, j) => <T key={s} x={x0 + (j + 0.5) * w} y={28} c={ink.muted}>{s}</T>)}
        {taus.map((t, i) => <g key={t}><T x={2} y={47 + 18 * i} a="start" c={ink.lean}>{t}</T>
          {sharp.map((s, j) => { const { joined } = dial300.find(d => d.tau_V === t && d.sharpness === s); return <g key={s}><R x={x0 + j * w} y={34 + 18 * i} w={w} h={18} r={0} c={ink.wall} fill={ink.join} o={0.55 * joined / 100} sw={1} /><T x={x0 + (j + 0.5) * w} y={47 + 18 * i} c={ink.text}>{joined}</T></g>; })}
        </g>)}
      </g>; }}
    </Canvas>
  </Figure>;
}
