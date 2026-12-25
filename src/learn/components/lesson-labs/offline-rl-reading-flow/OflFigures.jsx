import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink } from './OflShared.jsx';
import { logSumForm, tipChance, yard } from '../../../data/offline-rl-model.js';

/* Drawings of the offline RL lesson. Every one fits the narrowest column (236 units). */

/** Axes for a small plot. `x` and `y` turn values into places. */
export function plot({ x0, x1, y0, y1, xs, ys }) {
  return { x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) };
}

/* ------------------------------------------------------- the cart */

export function CartFigure() {
  return <Figure id="cart"><Canvas label="A cart with a sail on a dry lake, 8 miles from the goal. The wind is 3 and the sail is 1. Below, the line that the notebook gets for this hour: 8 miles, wind 3, sail 1, reward −1, then 7 miles, wind 2, the trip goes on." height={178} max={330}>
    {E => { const x = m => 24 + (8 - m) / 8 * (E - 44), cx = x(8) + 6; return <g>
      <T x={2} y={12} a="start" c={ink.text}>wind 3</T>{[0, 1, 2].map(i => <L key={i} c={ink.neutral} p={[[50 + i * 26, 8.5], [70 + i * 26, 8.5]]} />)}
      <L plain sw={2.2} c={ink.neutral} p={[[cx, 66], [cx, 24]]} /><L plain close sw={1.8} c={ink.logged} fill={ink.fill} p={[[cx + 2, 26], [cx + 24, 50], [cx + 2, 50]]} /><T x={cx + 32} y={44} a="start" c={ink.logged}>sail 1</T>
      <R x={cx - 16} y={60} w={34} h={9} c={ink.text} fill={ink.fill} sw={2} /><C x={cx - 9} y={73} r={4.5} c={ink.text} /><C x={cx + 11} y={73} r={4.5} c={ink.text} />
      <L plain c={ink.line} p={[[4, 78], [E - 4, 78]]} />
      {[8, 6, 4, 2, 0].map(m => <g key={m}><L plain c={ink.line} p={[[x(m), 78], [x(m), 83]]} /><T x={x(m)} y={95}>{m || 'goal'}</T></g>)}
      <T x={E / 2} y={110}>miles left</T>
      <R x={2} y={122} w={E - 4} h={50} c={ink.axis} fill={ink.fill} />
      <T x={8} y={136} a="start" c={ink.text} b>one hour in the notebook</T>
      <T x={8} y={151} a="start">8 miles, wind 3, sail 1</T><T x={8} y={165} a="start">reward −1, then 7 miles, wind 2</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------- who wrote what */

const zero = [0, 0, 0, 0, 0], one = a => zero.map((_, i) => (i === a ? 1 : 0));
const careful = [[0, 0, 0.2, 0.8, 0], [0, 0.2, 0.8, 0, 0], [0.2, 0.8, 0, 0, 0], one(0), one(0)];
const drivers = [['random', zero.map(() => zero.map(() => 0.2))], ['careful', careful], ['master', zero.map((_, w) => one(4 - w))]];
drivers.push(['mixed', zero.map((_, w) => zero.map((__, a) => drivers.slice(0, 3).reduce((s, d) => s + d[1][w][a] / 3, 0)))]);

export function MapsFigure() {
  return <Figure id="maps"><Canvas label="Four maps, one for each kind of notebook. Down: wind 0 to 4. Across: sail 0 to 4. The dot shows how often the driver takes this sail in this wind. Random: every sail equally often. Careful: small sails only, never a square in which the cart can tip over. Master: one sail for each wind, 4 minus the wind. Mixed: a thin dot everywhere and larger ones where careful and master drive. Squares with wind plus sail above 4 are the ones where the cart can tip over." height={286} max={300}>
    {E => { const s = 17, w = 5 * s, gx = (E - 2 * w - 34) / 3; return <g>{drivers.map(([name, share], i) => { const x0 = 22 + gx * 0.6 + (i % 2) * (w + gx + 22), y0 = 18 + Math.floor(i / 2) * 140; return <g key={name}>
      <T x={x0 + w / 2} y={y0 - 5} c={ink.text} b>{name}</T>
      {share.map((row, wind) => row.map((p, a) => <g key={`${wind}${a}`}><R x={x0 + a * s} y={y0 + wind * s} w={s} h={s} r={0} sw={0.8} c={ink.axis} fill={tipChance(wind, a) > 0 ? ink.warn : ink.fill} o={tipChance(wind, a) > 0 ? 0.22 : 1} />
        {p > 0 && <C x={x0 + (a + 0.5) * s} y={y0 + (wind + 0.5) * s} r={7.2 * Math.sqrt(p)} c={ink.logged} fill={ink.logged} sw={0.5} />}</g>))}
      {zero.map((_, v) => <g key={v}><T x={x0 + (v + 0.5) * s} y={y0 + w + 11}>{v}</T><T x={x0 - 4} y={y0 + (v + 0.5) * s + 3.6} a="end">{v}</T></g>)}
      <T x={x0 + w / 2} y={y0 + w + 24}>sail</T><T x={x0 - 4} y={y0 - 5} a="end">wind</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'how often the driver takes this sail in this wind (area of the dot)', shape: 'circle', c: ink.logged }, { name: 'reddish square: the cart can tip over here', shape: 'square', hollow: true, c: ink.warn }]} /></Figure>;
}

/* ------------------------------------------------------- the straight line */

export function LineFigure() {
  const passes = [1, 3, 10, 200];
  return <Figure id="line"><Canvas label="Values of the three sails after 1, 3, 10 and 200 passes. The notebook holds sails 0 and 1. A straight line through their values goes on to sail 2: 2, 5.42, 13.03 and 20.00. The truth for sail 2 is far below: 4 if it is used once." height={196} max={330}>
    {E => { const b = plot({ x0: 34, x1: E - 46, y0: 24, y1: 152, xs: [0, 2], ys: [0, 20] }); return <g>
      {[0, 10, 20].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[34, b.y(v)], [E - 46, b.y(v)]]} /><T x={29} y={b.y(v) + 3.6} a="end">{v}</T></g>)}
      {passes.map(n => { const q = yard(n, 0.9, 'line'); return <g key={n}><L plain sw={2} c={ink.logged} p={[[b.x(0), b.y(q[0])], [b.x(1), b.y(q[1])]]} /><L plain sw={2} dash="5 4" c={ink.missing} p={[[b.x(1), b.y(q[1])], [b.x(2), b.y(q[2])]]} />
        {[0, 1].map(a => <Mark key={a} x={b.x(a)} y={b.y(q[a])} c={ink.logged} size={3.4} />)}<Mark x={b.x(2)} y={b.y(q[2])} c={ink.missing} size={3.6} hollow />
        <T x={b.x(2) + 8} y={b.y(q[2]) + 3.6} a="start" c={ink.missing}>{fixed(q[2], 2)}</T></g>; })}
      <Mark x={b.x(2)} y={b.y(4)} shape="cross" c={ink.truth} size={4} />
      {[0, 1, 2].map(a => <T key={a} x={b.x(a)} y={168}>{a}</T>)}<T x={b.x(1)} y={184}>sail</T><T x={2} y={11} a="start" c={ink.text}>value</T></g>; }}
  </Canvas><Key items={[{ name: 'in the notebook', shape: 'circle', c: ink.logged }, { name: 'read off the line, after 1, 3, 10 and 200 passes', shape: 'circle', hollow: true, c: ink.missing }, { name: 'truth: sail 2 once, then the best, 4', shape: 'cross', c: ink.truth }]} /></Figure>;
}

/* ------------------------------------------------------- one notebook, two worlds */

export function TwoWorldsFigure() {
  return <Figure id="two-worlds"><Canvas label="One careful notebook. An arrow to the storm world, where the cart can tip over, and one to the calm twin, where it never does. Staying inside the notebook is worth −10.66 in both. Trying the untried sails is worth −12.65 in the storm world and −9.07 in the calm twin." height={178} max={330}>
    {E => { const w = (E - 16) / 2, xs = [2, E - w - 2]; return <g>
      <R x={E / 2 - 58} y={2} w={116} h={22} c={ink.logged} sw={2} fill={ink.fill} /><T x={E / 2} y={16.5} c={ink.text}>careful notebook</T>
      {['storm world', 'calm twin'].map((name, i) => <g key={name}><L p={[[E / 2 + (i ? 30 : -30), 26], [xs[i] + w / 2, 46]]} />
        <R x={xs[i]} y={48} w={w} h={126} c={ink.line} fill={ink.fill} /><T x={xs[i] + w / 2} y={63} c={ink.text} b>{name}</T>
        <T x={xs[i] + w / 2} y={79}>{i ? 'never tips over' : 'can tip over'}</T>
        <T x={xs[i] + w / 2} y={100} c={ink.logged}>stay inside</T><T x={xs[i] + w / 2} y={115} c={ink.text}>−10.66</T>
        <T x={xs[i] + w / 2} y={140} c={ink.missing}>try the untried</T><T x={xs[i] + w / 2} y={155} c={ink.text} b={i === 1}>{i ? '−9.07' : '−12.65'}</T></g>)}</g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------- three ways */

export function ThreeWaysFigure() {
  const beta = [0.05, 0.5, 0.35, 0.1, 0];
  return <Figure id="three-ways"><Canvas label="Three rows. Allowed actions: five sails with cloned chances 0.05, 0.5, 0.35, 0.1 and 0; a gate at one fifth of the largest chance lets sails 1, 2 and 3 through. Pull: the actor's amount is tied by a spring to the logged amount; the critic's slope pulls the other way. Push down: the value of every sail is pressed down where the policy wants to go and pushed up where the notebook has been." height={294} max={330}>
    {E => { const x = a => 20 + a * (E - 40) / 4, m = E / 2; return <g>
      <T x={2} y={12} a="start" c={ink.text} b>1 allowed actions: a gate</T>
      {beta.map((p, a) => { const open = p >= 0.1; return <g key={a}><R x={x(a) - 12} y={72 - 88 * p} w={24} h={Math.max(1, 88 * p)} c={open ? ink.logged : ink.missing} fill={open ? ink.logged : 'none'} o={0.5} dash={open ? undefined : '3 3'} /><T x={x(a)} y={85} c={open ? ink.logged : ink.missing}>{open ? 'in' : 'out'}</T></g>; })}
      <L plain sw={1.8} dash="6 3" c={ink.truth} p={[[4, 63.2], [E - 4, 63.2]]} />
      <L plain c={ink.axis} p={[[2, 95], [E - 2, 95]]} />
      <T x={2} y={110} a="start" c={ink.text} b>2 pull: a spring</T>
      <L plain c={ink.line} p={[[10, 142], [E - 10, 142]]} /><Mark x={m - 60} y={142} c={ink.logged} size={5} /><Mark x={m + 20} y={142} c={ink.care} size={5} shape="diamond" />
      <L plain sw={1.8} c={ink.logged} p={Array.from({ length: 13 }, (_, i) => [m - 53 + i * 5.3, 142 + (i === 0 || i === 12 ? 0 : i % 2 ? -6 : 6)])} />
      <L sw={2.4} c={ink.care} p={[[m + 28, 142], [m + 62, 142]]} />
      <T x={m - 60} y={128} c={ink.logged}>logged</T><T x={m + 20} y={128} c={ink.care}>actor</T><T x={m + 58} y={162} c={ink.care}>critic’s slope</T>
      <T x={2} y={178} a="start">an amount, from low to high</T>
      <L plain c={ink.axis} p={[[2, 188], [E - 2, 188]]} />
      <T x={2} y={203} a="start" c={ink.text} b>3 push: a weight on Q</T>
      {[[0, 24, 1], [1, 30, 1], [2, 40, 0], [3, 44, 0]].map(([i, h, up]) => { const cx = 24 + i * (E - 48) / 3; return <g key={i}><R x={cx - 13} y={272 - h} w={26} h={h} c={up ? ink.logged : ink.missing} fill={up ? ink.logged : 'none'} o={0.4} dash={up ? undefined : '4 3'} />
        <L sw={2.4} c={up ? ink.logged : ink.missing} p={up ? [[cx, 270 - h], [cx, 252 - h]] : [[cx, 212 + (44 - h)], [cx, 226 + (44 - h)]]} /></g>; })}
      <T x={24 + (E - 48) / 6} y={287} c={ink.logged}>logged</T><T x={24 + 5 * (E - 48) / 6} y={287} c={ink.missing}>rare, but wanted</T></g>; }}
  </Canvas><Key items={[{ name: 'the gate: one fifth of the largest cloned chance', line: true, dash: '6 3', c: ink.truth }, { name: 'row 1: height is the cloned chance; row 3: height is Q', shape: 'square', c: ink.neutral }]} /></Figure>;
}

/* ------------------------------------------------------- the penalty */

export function PenaltyFigure() {
  const rows = [['common action', 'share 0.8', 2, 2.625, '+0.625'], ['rare action', 'share 0.2', 3, 0.5, '−2.5'], ['average under π', '0.3 and 0.7', 2.7, 1.1375, '−1.5625']];
  return <Figure id="penalty"><Canvas label="Values before and after the penalty. Common action: from 2 to 2.625, up by 0.625. Rare action: from 3 to 0.5, down by 2.5. Average under the policy: from 2.70 to 1.1375, down by 1.5625." height={184} max={330}>
    {E => { const x = v => 6 + v / 3.2 * (E - 12); return <g>{rows.map(([name, note, before, after, change], i) => { const y = 8 + i * 52; return <g key={name}>
      <T x={6} y={y + 6} a="start" c={ink.text} b={i === 2}>{name}</T><T x={E - 6} y={y + 6} a="end">{note}</T>
      <L plain sw={0.8} c={ink.axis} p={[[6, y + 22], [E - 6, y + 22]]} />
      <L sw={2.4} c={after > before ? ink.logged : ink.missing} p={[[x(before) + (after > before ? 5 : -5), y + 22], [x(after) + (after > before ? -5 : 5), y + 22]]} />
      <Mark x={x(before)} y={y + 22} c={ink.truth} hollow size={4} /><Mark x={x(after)} y={y + 22} c={ink.care} size={4} />
      <T x={(x(before) + x(after)) / 2} y={y + 38} c={after > before ? ink.logged : ink.missing}>{change}</T></g>; })}
      {[0, 1, 2, 3].map(v => <T key={v} x={v ? x(v) : 9} y={166}>{v}</T>)}<T x={E / 2} y={180}>value</T></g>; }}
  </Canvas><Key items={[{ name: 'before (here the truth)', shape: 'circle', hollow: true, c: ink.truth }, { name: 'after, c_cql = 1', shape: 'circle', c: ink.care }]} /></Figure>;
}

export function CrossFigure() {
  const places = Array.from({ length: 81 }, (_, i) => -2 + 5 * i / 80), curve = a => places.map(p => [p, logSumForm([2, 3], [0.8, 0.2], 10 ** p)[a]]);
  return <Figure id="cross"><Canvas label="Q of the common and the rare action over the size of the penalty, from 0.01 to 1,000. At a small penalty the rare action stands at 3 and the common one at 2. The lines cross at 0.533, where both are 2.2. For a large penalty they level off at 2.477 and 1.091." height={178} max={330}>
    {E => { const b = plot({ x0: 26, x1: E - 10, y0: 16, y1: 130, xs: [-2, 3], ys: [0.8, 3.1] }); return <g>
      <T x={2} y={10} a="start" c={ink.text}>Q</T>
      {[1, 2, 3].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[26, b.y(v)], [E - 10, b.y(v)]]} /><T x={21} y={b.y(v) + 3.6} a="end">{v}</T></g>)}
      <L plain sw={2.6} c={ink.logged} p={curve(0).map(([p, v]) => [b.x(p), b.y(v)])} /><L plain sw={2.6} dash="6 4" c={ink.missing} p={curve(1).map(([p, v]) => [b.x(p), b.y(v)])} />
      <Mark x={b.x(Math.log10(8 / 15))} y={b.y(2.2)} c={ink.truth} size={4} />
      {[[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1,000']].map(([p, t]) => <T key={p} x={Math.min(b.x(p), E - 17)} y={145}>{t}</T>)}
      <T x={E / 2} y={161}>size of the penalty, c_cql</T><T x={E / 2} y={175}>(each mark is ten times more)</T></g>; }}
  </Canvas><Key items={[{ name: 'common action, true value 2', line: true, c: ink.logged }, { name: 'rare action, true value 3', line: true, dash: '6 4', c: ink.missing }, { name: 'both 2.2, at c_cql = 0.533', shape: 'circle', c: ink.truth }]} /></Figure>;
}
