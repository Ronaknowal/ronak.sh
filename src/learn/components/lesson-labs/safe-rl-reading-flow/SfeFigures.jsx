import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink } from './SfeShared.jsx';
import { always, bestForCharge, bestUnder, cloud, corners, law, mean, slowLearner, table, value, visits, worst } from '../../../data/safe-rl-model.js';
import { finals } from '../../../data/safe-rl-results.js';

/* Drawings of the safe RL lesson. */

/** Axes of a small plot: ticks are [value, text], or [value, text, 'end'] for a label that ends at its tick. */
export function Axes({ x0, x1, y0, y1, xs, ys, xTicks, yTicks, xName, yName }) {
  return <g>
    <L plain c={ink.axis} p={[[x0, y0], [x0, y1], [x1, y1]]} />
    {yTicks.map(([v, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[x0 - 3, ys(v)], [x0, ys(v)]]} /><T x={x0 - 5} y={ys(v) + 3.5} a="end" c={ink.muted}>{text}</T></g>)}
    {xTicks.map(([v, text, a]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[xs(v), y1], [xs(v), y1 + 3]]} /><T x={xs(v) + (a ? 3 : 0)} y={y1 + 14} a={a} c={ink.muted}>{text}</T></g>)}
    <T x={2} y={y0 - 11} a="start" c={ink.muted}>{yName}</T><T x={x1} y={y1 + 27} a="end" c={ink.muted}>{xName}</T>
  </g>;
}

const given = table();
const J = (world, pi) => [value(world.P, world.cost, pi), value(world.P, world.lifted, pi)];

/* ------------------------------------------------ section 1 */

export function CraneFigure() {
  const panel = (x, w, swings) => { const top = [x + w / 2, 30], end = swings ? [x + w / 2 + 24, 84] : [x + w / 2, 88]; return <g key={String(swings)}>
    <T x={x + w / 2} y={11} c={ink.text} b>{swings ? 'swinging' : 'steady'}</T>
    <L plain c={ink.neutral} sw={3} p={[[x + 8, 128], [x + 8, 24], [x + w - 18, 24]]} />
    <L plain c={ink.neutral} sw={1.4} p={[[x + 8, 44], [x + 30, 24]]} />
    <L plain c={ink.line} sw={1.6} p={[[top[0], 24], end]} />
    {swings && <L plain c={ink.cost} sw={1.4} dash="3 3" p={[[top[0], 24], [x + w / 2 - 24, 84]]} />}
    <R x={end[0] - 11} y={end[1]} w={22} h={15} c={ink.reward} fill={ink.fill} sw={2.2} />
    <L plain close c={ink.line} fill={ink.wall} p={[[x + w - 32, 92], [x + w - 2, 92], [x + w - 2, 128], [x + w - 24, 128]]} />
    {swings && <g><L plain c={ink.cost} sw={2.4} p={[[x + w - 24, 80], [x + w - 18, 72]]} /><L plain c={ink.cost} sw={2.4} p={[[x + w - 16, 84], [x + w - 7, 79]]} /></g>}
    <L plain c={ink.axis} p={[[x, 128], [x + w, 128]]} />
  </g>; };
  return <Figure id="crane">
    <Canvas label="Two drawings of the crane beside the ship. On the left the load hangs straight down: steady. On the right it swings on its cable and knocks against the ship." height={134} max={300}>
      {E => <g>{panel(2, E / 2 - 10, false)}{panel(E / 2 + 8, E / 2 - 10, true)}</g>}
    </Canvas>
    <Key items={[{ name: 'the load', shape: 'square', c: ink.reward, hollow: true }, { name: 'a knock against the ship (grey, right)', line: true, c: ink.cost }]} />
  </Figure>;
}

export function ShiftFigure() {
  const lifts = [[0, 'fast', 3, 0], [1, 'wait', 0, 0], [0, 'fast', 3, 0], [1, 'wait', 0, 1], [0, 'slow', 1, 0], [0, 'fast', 3, 0]];
  return <Figure id="shift">
    <Canvas label="One shift of six lifts. Fast, steady: 3 pallets. Wait, swinging: 0. Fast, steady: 3. Wait, swinging: 0 pallets and one knock. Slow, steady: 1. Fast, steady: 3. In all 10 pallets and 1 knock." height={118} max={320}>
      {E => { const x0 = 50, w = (E - x0 - 34) / 6; return <g>
        {[['load', 26], ['choice', 52], ['pallets', 76], ['knocks', 100]].map(([name, y], i) => <T key={name} x={2} y={y} a="start" c={[ink.muted, ink.muted, ink.reward, ink.cost][i]}>{name}</T>)}
        {lifts.map(([swings, name, pallets, knocks], i) => { const x = x0 + (i + 0.5) * w, dx = swings ? 7 : 0; return <g key={i}>
          <L plain c={ink.line} p={[[x, 6], [x + dx, 22]]} /><R x={x + dx - 6} y={21} w={12} h={9} c={swings ? ink.cost : ink.neutral} fill={ink.fill} />
          <T x={x} y={52} c={ink.text}>{name}</T><T x={x} y={76} c={ink.reward}>{pallets}</T><T x={x} y={100} c={knocks ? ink.cost : ink.muted}>{knocks}</T>
        </g>; })}
        <L plain c={ink.line} p={[[E - 32, 6], [E - 32, 106]]} />
        <T x={E - 15} y={52} c={ink.muted}>sum</T><T x={E - 15} y={76} c={ink.reward} b>10</T><T x={E - 15} y={100} c={ink.cost} b>1</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 2 */

export function OneLiftFigure() {
  return <Figure id="one-lift">
    <Canvas label="Knocks against pallets for one lift. Slow stands at 0 knocks and 1 pallet, fast at 0.5 knocks and 3 pallets. The mixes lie on the straight line between them. The limit is a vertical line at 0.2; it meets the line at 1.8 pallets, 0.4 of the way from slow to fast." height={176} max={290}>
      {E => { const x0 = 26, x1 = E - 8, y0 = 26, y1 = 142, xs = v => x0 + (v / 0.6) * (x1 - x0), ys = v => y1 - (v / 3.4) * (y1 - y0); return <g>
        <Axes {...{ x0, x1, y0, y1, xs, ys }} yTicks={[[0, '0'], [1, '1'], [2, '2'], [3, '3']]} xTicks={[[0, '0'], [0.2, '0.2'], [0.5, '0.5']]} xName="knocks per lift" yName="pallets per lift" />
        <L plain c={ink.limit} sw={1.6} dash="5 4" p={[[xs(0.2), y0], [xs(0.2), y1]]} /><T x={xs(0.2) + 5} y={y0 + 6} a="start" c={ink.limit}>limit</T>
        <L plain c={ink.policy} sw={2.4} p={[[xs(0), ys(1)], [xs(0.5), ys(3)]]} />
        <Mark x={xs(0)} y={ys(1)} c={ink.reward} /><T x={xs(0) + 8} y={ys(1) + 13} a="start" c={ink.reward}>slow</T>
        <Mark x={xs(0.5)} y={ys(3)} c={ink.reward} /><T x={xs(0.5) - 9} y={ys(3) + 1} a="end" c={ink.reward}>fast</T>
        <Mark x={xs(0.2)} y={ys(1.8)} c={ink.policy} shape="diamond" /><T x={xs(0.2) + 9} y={ys(1.8) + 13} a="start" c={ink.policy}>0.4 fast: 1.8</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

const line = corners(given), dots = cloud(given), coin = bestUnder(given, 0.5);
export function CornerFigure() {
  const plot = (E, range, ticks, close) => { const x0 = close ? 34 : 26, x1 = E - 8, y0 = 26, y1 = 150, [cl, ch, pl, ph] = range, xs = v => x0 + ((v - cl) / (ch - cl)) * (x1 - x0), ys = v => y1 - ((v - pl) / (ph - pl)) * (y1 - y0); const inside = line.filter(k => k.cost >= cl && k.cost <= ch && k.reward >= pl); return <g>
    <Axes {...{ x0, x1, y0, y1, xs, ys }} {...ticks} xName="knocks per shift" yName={close ? 'pallets, close to the limit' : 'pallets per shift'} />
    {!close && dots.map(([c, r], i) => <C key={i} x={xs(c)} y={ys(r)} r={1} c={ink.axis} fill={ink.axis} sw={0} />)}
    <L plain c={ink.policy} sw={1.8} p={inside.map(k => [xs(k.cost), ys(k.reward)])} />
    {inside.map(k => <Mark key={k.cost} x={xs(k.cost)} y={ys(k.reward)} c={ink.price} size={close ? 5 : 3} shape="square" />)}
    <L plain c={ink.limit} sw={1.6} dash="5 4" p={[[xs(0.5), y0], [xs(0.5), y1]]} />
    <T x={xs(0.5) + 5} y={close ? y1 - 6 : y1 - 10} a="start" c={ink.limit}>limit 0.5</T>
    {close && <><Mark x={xs(0.454)} y={ys(11.694)} c={ink.reward} shape="triangle" /><T x={xs(0.5) + 6} y={ys(11.694) + 8} a="start" c={ink.reward}>no coin: 11.69</T>
      <Mark x={xs(0.5)} y={ys(11.907)} c={ink.policy} shape="diamond" /><Tc x={xs(0.5) - 8} y={ys(11.907) - 8} a="end" c={ink.policy} hi={E}>coin: 11.91</Tc>
      <T x={xs(0.322) + 5} y={ys(11.512) + 15} a="start" c={ink.price}>11.51</T><Tc x={xs(0.731)} y={ys(12.421) + 17} c={ink.price} hi={E}>12.42</Tc></>}
  </g>; };
  return <Figure id="corners">
    <Canvas label="Knocks against pallets for policies of the six-lift crane. A cloud of points lies below a bent line of 15 corners, from 0 knocks and 8 pallets to 3.14 knocks and 14.7 pallets. The limit is a vertical line at 0.5." height={184} max={300}>
      {E => plot(E, [0, 3.4, 0, 16], { yTicks: [[0, '0'], [8, '8'], [16, '16']], xTicks: [[0, '0'], [1, '1'], [2, '2'], [3, '3']] })}
    </Canvas>
    <Canvas label="The same drawing close to the limit. The corners stand at 0.32 knocks and 11.51 pallets, and at 0.73 knocks and 12.42 pallets. The coin's policy lies on the line between them, at 0.5 and 11.91. The best policy without a coin lies below the line, at 0.45 and 11.69." height={184} max={300}>
      {E => plot(E, [0.2, 0.85, 10.85, 12.8], { yTicks: [[11, '11'], [12, '12']], xTicks: [[0.2, '0.2'], [0.5, '0.5'], [0.8, '0.8']] }, true)}
    </Canvas>
    <Key items={[{ name: 'corner: the best policy for some charge', shape: 'square', c: ink.price }, { name: 'every mix of two neighbouring corners', line: true, c: ink.policy }, { name: 'a policy without a coin (one in 211 drawn)', shape: 'circle', c: ink.axis }]} />
  </Figure>;
}

/* ------------------------------------------------ section 3 */

export function VisitsFigure() {
  const d = visits(given.P, coin.pi), P = given.P, pi = coin.pi;
  return <Figure id="visits">
    <Canvas label={`Six columns, one for each lift, with a box for steady above and one for swinging below. The height of a box is the expected number of visits: 1 and 0 at the first lift, then ${d.slice(0, 5).reverse().map(x => `${fixed(x[0], 2)} and ${fixed(x[1], 2)}`).join(', ')}. Lines between the boxes show the flow.`} height={176} max={320}>
      {E => { const w = (E - 12) / 6, x = i => 6 + (i + 0.5) * w, tall = v => 44 * v, mid = [56, 122]; return <g>
        {[5, 4, 3, 2, 1].flatMap((h, i) => [0, 1].flatMap(l => [0, 1].map(t => { const flow = d[h][l] * [0, 1, 2].reduce((s, a) => s + pi[h][l][a] * P[l][a][t], 0); return flow > 0.001 && <L key={`${h}${l}${t}`} plain c={ink.axis} sw={Math.max(1, 14 * flow)} p={[[x(i) + 9, mid[l]], [x(i + 1) - 9, mid[t]]]} />; })))}
        {[5, 4, 3, 2, 1, 0].flatMap((h, i) => [0, 1].map(l => d[h][l] > 0 && <g key={`${h}${l}`}><R x={x(i) - 9} y={mid[l] - tall(d[h][l]) / 2} w={18} h={tall(d[h][l])} r={1} c={l ? ink.cost : ink.neutral} fill={ink.fill} sw={2} />
          <T x={x(i)} y={l ? mid[1] + 27 : mid[0] - 27} c={l ? ink.cost : ink.neutral}>{fixed(d[h][l], 2)}</T></g>))}
        <T x={2} y={11} a="start" c={ink.neutral}>steady</T><T x={2} y={126} a="start" c={ink.cost}>swinging</T>
        {[6, 5, 4, 3, 2, 1].map((n, i) => <T key={n} x={x(i)} y={167} c={ink.muted}>{n}</T>)}
      </g>; }}
    </Canvas>
    <p className="sfe-caption-note">The numbers at the bottom are the lifts left. A box is as tall as its expected visits, and a line as thick as the flow from box to box. In each column the visits lose only what a jam takes away.</p>
  </Figure>;
}

/* ------------------------------------------------ section 4 */

export function MoveFigure() {
  const worlds = [['as given', {}], ['pay per pallet doubled', { pay: 2 }], ['calmer load', { startSwing: 0.3 }], ['wilder load', { startSwing: 0.7 }]];
  return <Figure id="moves">
    <Canvas label="Knocks per shift in four worlds. With charge 2: 0.73, 1.75, 0.53, 0.88. With charge 3: 0.32, 0.99, 0.23, 0.29. With the limit: 0.5 in all four." height={186} max={310}>
      {E => { const x0 = 8, x1 = E - 10, xs = v => x0 + (v / 1.9) * (x1 - x0); return <g>
        {[0, 0.5, 1, 1.5].map(v => <g key={v}><L plain c={v === 0.5 ? ink.limit : ink.axis} dash={v === 0.5 ? '5 4' : undefined} sw={v === 0.5 ? 1.6 : 1} p={[[xs(v), v === 0.5 ? 6 : 152], [xs(v), 156]]} /><T x={xs(v)} y={169} c={ink.muted}>{v}</T></g>)}
        <T x={x1} y={182} a="end" c={ink.muted}>knocks per shift</T>
        {worlds.map(([name, change], i) => { const world = table(change), y = 30 + 38 * i; return <g key={name}>
          <T x={x1} y={y - 12} a="end" c={ink.text}>{name}</T><L plain c={ink.axis} sw={1} p={[[x0, y], [x1, y]]} />
          <Mark x={xs(J(world, bestForCharge(world, 2))[0])} y={y} c={ink.price} shape="square" /><Mark x={xs(J(world, bestForCharge(world, 3))[0])} y={y} c={ink.reward} shape="triangle" />
          <Mark x={xs(0.5)} y={y} c={ink.policy} shape="diamond" />
        </g>; })}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'charge 2 per knock', shape: 'square', c: ink.price }, { name: 'charge 3 per knock', shape: 'triangle', c: ink.reward }, { name: 'limit 0.5', shape: 'diamond', c: ink.policy }]} />
  </Figure>;
}

/* ------------------------------------------------ section 5 */

export function Strips({ E, rows, other, rounds, topCost = 0.5, topNu }) {
  const x0 = 28, x1 = E - 6, xs = i => x0 + (i / (rounds - 1)) * (x1 - x0), y1 = 92, y2 = 186, yc = v => y1 - (v / topCost) * 66, yn = v => y2 - (v / topNu) * 60;
  const cut = rows.slice(0, rounds);
  return <g>
    <L plain c={ink.axis} p={[[x0, 24], [x0, y1], [x1, y1]]} /><L plain c={ink.axis} p={[[x0, y2 - 62], [x0, y2], [x1, y2]]} />
    <T x={2} y={12} a="start" c={ink.cost}>knocks per lift</T><T x={2} y={y1 + 22} a="start" c={ink.price}>price ν</T>
    {[[0, '0'], [topCost, String(topCost)]].map(([v, t]) => <T key={t} x={x0 - 4} y={yc(v) + 3.5} a="end" c={ink.muted}>{t}</T>)}
    {[[0, '0'], [topNu, String(topNu)]].map(([v, t]) => <T key={t} x={x0 - 4} y={yn(v) + 3.5} a="end" c={ink.muted}>{t}</T>)}
    {cut.map(([c], i) => c > 0.2 && <L key={i} plain c={ink.cost} sw={Math.max(1, (x1 - x0) / rounds * 1.2)} p={[[xs(i), yc(0.2)], [xs(i), yc(c)]]} />)}
    <L plain c={ink.limit} dash="5 4" p={[[x0, yc(0.2)], [x1, yc(0.2)]]} />
    {other && <><L plain c={ink.policy} sw={2.2} p={other.slice(0, rounds).map(([c], i) => [xs(i), yc(c)])} /><L plain c={ink.policy} sw={2.2} p={other.slice(0, rounds).map(([, v], i) => [xs(i), yn(Math.min(topNu, v))])} /></>}
    <L plain c={ink.cost} sw={2} p={cut.map(([c], i) => [xs(i), yc(c)])} /><L plain c={ink.price} sw={2} p={cut.map(([, v], i) => [xs(i), yn(v)])} />
    <T x={x0} y={y2 + 14} c={ink.muted}>1</T><T x={x1} y={y2 + 14} a="end" c={ink.muted}>round {rounds}</T>
  </g>;
}
export function SwingFigure() {
  const plain = slowLearner({ alphaNu: 2, kP: 0 }), damped = slowLearner({ alphaNu: 2, kP: 8 });
  return <Figure id="swing">
    <Canvas label="Two strips over 150 rounds. Above, the knocks per lift swing between nearly 0 and 0.45 around the limit 0.2. Below, the price rises while the knocks are above the limit and falls while they are below, so its peaks come later than theirs. With the proportional term both settle, the knocks at 0.2 and the price at 4." height={204} max={320}>
      {E => <Strips E={E} rows={plain} other={damped} rounds={150} topNu={10} />}
    </Canvas>
    <Key items={[{ name: 'knocks, sum only; the filled part is above the limit', line: true, c: ink.cost }, { name: 'price, sum only', line: true, c: ink.price }, { name: 'both, with a proportional term of 8', line: true, c: ink.policy }, { name: 'limit 0.2', line: true, dash: '5 4', c: ink.limit }]} />
  </Figure>;
}

/* ------------------------------------------------ section 6 */

export function Bars({ E, chances, y0, height = 74, most = 8 }) {
  const x0 = 8, w = (E - 16) / (most + 1), top = height - 16, tenth = [];
  let left = 0.1;
  for (let k = chances.length - 1; k >= 0; k -= 1) { const take = Math.min(left, chances[k]); if (k <= most) tenth[k] = take; left -= take; }
  return <g>{chances.slice(0, most + 1).map((p, k) => <g key={k}>
    <R x={x0 + k * w + 3} y={y0 + top - p * (top - 8)} w={w - 6} h={p * (top - 8)} r={0} c={ink.neutral} fill={ink.wall} sw={1.2} />
    <R x={x0 + k * w + 3} y={y0 + top - tenth[k] * (top - 8)} w={w - 6} h={tenth[k] * (top - 8)} r={0} c={ink.cost} fill={ink.cost} sw={tenth[k] > 0 ? 1.2 : 0} />
    <T x={x0 + (k + 0.5) * w} y={y0 + height - 3} c={ink.muted}>{k}</T></g>)}
    <L plain c={ink.axis} p={[[x0, y0 + top], [E - 8, y0 + top]]} />
  </g>;
}
export const crude = () => { const fast = always(2, 2), share = 0.5 / value(given.P, given.cost, fast), a = law(given.P, fast), b = law(given.P, always(1, 1)); return a.map((p, k) => share * p + (1 - share) * b[k]); };
export function LawFigure() {
  const rows = [['a coin on the last lift', law(given.P, coin.pi)], ['a coin before each shift', crude()]];
  return <Figure id="laws">
    <Canvas label={`Chances of 0 to 8 knocks in one shift for two policies with the same mean of 0.5. ${rows.map(([name, x]) => `With ${name}: ${x.slice(0, 7).map(p => fixed(p, 2)).join(', ')}; the worst tenth of shifts has ${fixed(worst(x), 2)} knocks on average`).join('. ')}.`} height={212} max={310}>
      {E => <g>{rows.map(([name, x], i) => <g key={name}><T x={2} y={12 + i * 102} a="start" c={ink.text}>{name}: mean {fixed(mean(x), 1)}</T><Bars E={E} chances={x} y0={16 + i * 102} height={82} /></g>)}</g>}
    </Canvas>
    <Key items={[{ name: 'chance of this many knocks in a shift', shape: 'square', c: ink.neutral, hollow: true }, { name: 'the part that belongs to the worst tenth of shifts', shape: 'square', c: ink.cost }]} />
  </Figure>;
}

export function EndsFigure() {
  const strip = (E, y, title, mark, after, note, c) => { const w = (E - 12) / 6; return <g key={title}>
    <T x={2} y={y} a="start" c={ink.text} b>{title}</T>
    {[0, 1, 2].map(i => <R key={i} x={6 + i * w} y={y + 8} w={w - 4} h={24} r={1} c={ink.neutral} fill={ink.wall} />)}
    <R x={6 + 3 * w} y={y + 8} w={3 * w - 4} h={24} r={1} c={ink.axis} dash="3 3" fill={ink.ground} />
    <T x={6 + 2.5 * w - 2} y={y + 24} c={c} b>{mark}</T><T x={6 + 4.5 * w - 2} y={y + 24} c={ink.muted}>{after}</T>
    <T x={2} y={y + 48} a="start" c={c}>{note}</T>
  </g>; };
  return <Figure id="ends">
    <Canvas label="Two shifts of six lifts, each stopped after the third. In the first the hook jams: nothing more can happen, the value after it is 0, and the jam's own 3 must be counted. In the second we only stopped looking: more knocks will come, and the value of the cost is kept." height={132} max={320}>
      {E => <g>{strip(E, 12, 'the hook jams', 'jam', 'nothing', 'count its 3; value after it: 0', ink.cost)}{strip(E, 76, 'we stop recording', 'cut', 'goes on', 'keep the value of the cost', ink.policy)}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 7 */

export function CpoFigure() {
  const panel = (x, y, w, title, cut, kind) => { const cx = x + w / 2, cy = y + 52, rx = 38, ry = 24, ring = Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * 2 * Math.PI; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
    return <g key={title}><T x={cx} y={y + 12} c={ink.text}>{title}</T>
      <L plain close c={ink.neutral} sw={1.8} fill={ink.fill} p={ring} />
      <L plain c={ink.cost} sw={2} dash="5 4" p={[[cx + cut, y + 20], [cx + cut, y + 86]]} />
      <C x={cx} y={cy} r={2.6} c={ink.text} fill={ink.text} />
      {kind === 'free' && <L c={ink.reward} sw={2.6} p={[[cx, cy], [cx + 33, cy - 11]]} />}
      {kind === 'limit' && <L c={ink.reward} sw={2.6} p={[[cx, cy], [cx + cut - 1, cy - 20]]} />}
      {kind === 'back' && <L c={ink.policy} sw={2.6} p={[[cx, cy], [cx - 36, cy]]} />}
    </g>; };
  return <Figure id="cpo">
    <Canvas label="Three ellipses of allowed steps, each with a dashed cost line; the allowed side is on the left. First, the line lies outside: the step goes where pallets grow fastest. Second, the line cuts the ellipse: the step ends on the line. Third, the whole ellipse lies on the wrong side: the step goes straight away from the cost." height={E => (E < 290 ? 288 : 100)} max={330}>
      {E => (E < 290 ? [0, 1, 2].map(i => panel(0, 96 * i, E, ['limit out of reach', 'limit cuts the step', 'limit already broken'][i], [56, 14, -54][i], ['free', 'limit', 'back'][i]))
        : [0, 1, 2].map(i => panel((i * E) / 3, 0, E / 3, ['far away', 'cuts the step', 'broken'][i], [46, 14, -46][i], ['free', 'limit', 'back'][i])))}
    </Canvas>
    <Key items={[{ name: 'the KL limit around the old policy (dot)', line: true, c: ink.neutral }, { name: 'the guessed cost reaches its limit here; right of it is too much', line: true, dash: '5 4', c: ink.cost }, { name: 'step for more pallets', line: true, c: ink.reward }, { name: 'recovery step', line: true, c: ink.policy }]} />
  </Figure>;
}

/* ------------------------------------------------ section 8 */

export function ShieldFigure() {
  return <Figure id="shield">
    <Canvas label="The learner sends its choice, fast, to the shield. The shield reads a meter that says swinging, and sends wait to the crane. The crane's swing goes back into the meter. A dashed line marks the way past the shield when the meter misses a swing." height={150} max={310}>
      {E => { const m = E / 2; return <g>
        <T x={32} y={20} c={ink.text}>learner</T><C x={32} y={42} r={13} c={ink.reward} />
        <L c={ink.reward} sw={2} p={[[47, 42], [m - 24, 42]]} /><T x={(m + 22) / 2} y={36} c={ink.reward}>fast</T>
        <L plain close c={ink.policy} sw={2.2} fill={ink.fill} p={[[m - 21, 24], [m + 21, 24], [m + 21, 46], [m, 66], [m - 21, 46]]} /><T x={m} y={16} c={ink.policy}>shield</T>
        <L c={ink.policy} sw={2} p={[[m + 23, 42], [E - 50, 42]]} /><T x={(m + E - 26) / 2} y={36} c={ink.policy}>wait</T>
        <T x={E - 26} y={16} c={ink.text}>crane</T>
        <L plain c={ink.neutral} sw={2.4} p={[[E - 44, 66], [E - 44, 24], [E - 10, 24]]} /><L plain c={ink.line} p={[[E - 26, 24], [E - 16, 46]]} /><R x={E - 24} y={46} w={14} h={10} c={ink.reward} fill={ink.fill} />
        <L c={ink.cost} p={[[E - 26, 72], [E - 26, 104], [m + 30, 104]]} />
        <C x={m} y={104} r={20} c={ink.cost} /><L plain c={ink.cost} sw={2.2} p={[[m, 110], [m + 11, 94]]} /><T x={m - 26} y={108} a="end" c={ink.cost}>meter</T>
        <L c={ink.cost} p={[[m, 83], [m, 69]]} />
        <T x={m} y={142} c={ink.muted}>misses some swings?</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------ section 9 */

const armColour = { charge: [ink.price, 'square'], multiplier: [ink.policy, 'circle'], damped: [ink.reward, 'triangle'] };
export function RunsFigure() {
  const top = 2.6;
  return <Figure id="runs">
    <Canvas label={`Final knocks per shift of every run. A run kept the limit if it makes at most 0.55 knocks and lifts at least 92% of the best pallets. ${finals.map(f => `${f.title}, ${f.name}: ${f.kept} of ${f.runs} kept the limit, mean ${fixed(f.cost[0], 2)}`).join('. ')}.`} height={3 * 104 + 32} max={330}>
      {E => { const x0 = 8, x1 = E - 12, xs = v => x0 + (Math.min(v, top) / top) * (x1 - x0); return <g>
        {[0, 0.5, 1, 1.5, 2, 2.5].map(v => <g key={v}><L plain c={v === 0.5 ? ink.limit : ink.axis} dash={v === 0.5 ? '5 4' : undefined} sw={v === 0.5 ? 1.6 : 1} p={[[xs(v), v === 0.5 ? 18 : 308], [xs(v), 312]]} /><T x={xs(v)} y={326} c={ink.muted}>{v}</T></g>)}
        <T x={x1} y={340} a="end" c={ink.muted}>final knocks per shift</T>
        {['given', 'doubled', 'wilder'].map((world, i) => <g key={world}>
          <T x={x1} y={14 + 104 * i} a="end" c={ink.text} b>{finals.find(f => f.world === world).title}</T>
          {finals.filter(f => f.world === world).map((f, j) => { const y = 34 + 104 * i + 26 * j, [c, shape] = armColour[f.kind]; return <g key={f.kind}>
            <L plain c={ink.axis} sw={0.8} p={[[x0, y + 9], [x1, y + 9]]} />
            {f.all.map((v, n) => <Mark key={n} x={xs(v)} y={y + 6 - ((n * 7) % 12)} size={1.5} c={c} shape={shape} />)}
          </g>; })}
        </g>)}
      </g>; }}
    </Canvas>
    <Key items={[{ name: 'fixed charge, one mark per run', shape: 'square', c: ink.price }, { name: 'multiplier', shape: 'circle', c: ink.policy }, { name: 'multiplier with proportional term', shape: 'triangle', c: ink.reward }]} />
    <p className="sfe-caption-note">Dashed: the limit, 0.5. In the table below, a run “kept the limit” if it makes at most 0.55 knocks and lifts at least 92% of the best pallets. The drawing shows the knocks only.</p>
  </Figure>;
}

/* ------------------------------------------------ section 10 */

export function ManyFigure() {
  const rows = [10, 20, 50, 100, 295, 1180], half = n => (1.96 * 0.8764) / Math.sqrt(n);
  return <Figure id="many">
    <Canvas label={`Width of a 95% interval around a measured mean of 0.5 knocks. ${rows.map(n => `${n} shifts: plus or minus ${fixed(half(n), 2)}`).join(', ')}.`} height={164} max={310}>
      {E => { const x0 = 44, x1 = E - 10, xs = v => x0 + (v / 1.1) * (x1 - x0); return <g>
        <T x={2} y={12} a="start" c={ink.muted}>shifts</T><L plain c={ink.limit} dash="5 4" p={[[xs(0.5), 16], [xs(0.5), 136]]} />
        {rows.map((n, i) => { const y = 28 + 20 * i, h = half(n); return <g key={n}><T x={38} y={y + 3.5} a="end" c={ink.text}>{n.toLocaleString('en-US')}</T>
          <L plain c={ink.cost} sw={3} p={[[xs(Math.max(0, 0.5 - h)), y], [xs(0.5 + h), y]]} /><C x={xs(0.5)} y={y} r={3.4} c={ink.cost} fill={ink.cost} /></g>; })}
        {[0, 0.5, 1].map(v => <T key={v} x={xs(v)} y={148} c={ink.muted}>{v}</T>)}<T x={x1} y={161} a="end" c={ink.muted}>knocks per shift</T>
      </g>; }}
    </Canvas>
  </Figure>;
}
