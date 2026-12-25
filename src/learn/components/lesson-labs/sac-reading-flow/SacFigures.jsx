import { C, Canvas, Figure, Key, L, Mark, R, T, fixed, ink, num } from './SacShared.jsx';
import { freePolicy, logPi, logSlope, softMax, softmaxPolicy, supper } from '../../../data/sac-model.js';

/* Drawings of the SAC lesson. Every one fits the narrowest column (236 units). */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
export const plot = ({ x0, x1, y0, y1, xs, ys }) => ({ x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) });
const Box = ({ x, y, w, h, c, dash, children }) => <g><R x={x} y={y} w={w} h={h} c={c} sw={2} dash={dash} fill={ink.fill} r={3} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={ink.text}>{children}</T></g>;

/* ------------------------------------------------------- the supper */

export function MapFigure() {
  return <Figure id="map"><Canvas label="The supper as rooms with doors. From the menu, one door leads to the soufflé side and one to the stew side. Each side has two steps. In a soufflé step one of four doors goes on and three end the evening with nothing. In a stew step all four doors go on. The soufflé is worth 10 at the end, the stew 9. Every step costs 1." height={214} max={330}>
    {E => { const w = 66, a = E * 0.27, b = E * 0.73, m = E / 2; return <g>
      <Box x={m - 30} y={4} w={60} h={24} c={ink.line}>menu</Box>
      <L c={ink.actor} sw={2} p={[[m - 14, 30], [a + 8, 52]]} /><L c={ink.critic} sw={2} p={[[m + 14, 30], [b - 8, 52]]} />
      {[[a, 'soufflé', ink.actor, 1], [b, 'stew', ink.critic, 4]].map(([x, name, c, open]) => <g key={name}>
        {[0, 1].map(k => { const y = 54 + k * 62; return <g key={k}>
          <Box x={x - w / 2} y={y} w={w} h={24} c={c}>{`${name} ${k + 1}`}</Box>
          {[0, 1, 2, 3].map(i => { const px = x - 24 + i * 16, ok = i < open; return <g key={i}><L plain={!ok} c={ok ? c : ink.muted} sw={ok ? 2.2 : 1.4} dash={ok ? undefined : '2 3'} p={[[px, y + 25], [px, y + (ok ? 58 : 38)]]} />{!ok && <Mark x={px} y={y + 43} shape="cross" c={ink.warn} size={2.6} />}</g>; })}
        </g>; })}
        <T x={x} y={192} c={ink.text}>{open === 1 ? 'served: 10' : 'served: 9'}</T></g>)}
      <T x={m} y={209}>every step costs 1</T></g>; }}
  </Canvas><Key items={[{ name: 'a move that goes on', line: true, c: ink.text }, { name: 'a move that ruins it: the evening ends with nothing', shape: 'cross', c: ink.warn }]} /></Figure>;
}

export function StackFigure() {
  const rows = [0.2, 0.342, 0.5].map(tau => { const r = supper(tau); return { tau, q: r.menu, p: r.chance }; });
  return <Figure id="stack"><Canvas label={`What each dish is worth at the menu for three temperatures: the taste part, and the part that later open choices add. ${rows.map(r => `Temperature ${r.tau}: soufflé ${fixed(r.q[0], 2)}, stew ${fixed(r.q[1], 2)}`).join('. ')}.`} height={184} max={340}>
    {E => { const x0 = 52, full = (E - x0 - 34) / 6; return <g>
      {rows.map((r, i) => { const y = 18 + i * 54; return <g key={r.tau}>
        <T x={2} y={y - 5} a="start" c={ink.text} b>{`temperature ${r.tau}`}</T>
        {[['soufflé', 5.39, r.q[0], ink.actor], ['stew', 4.58, r.q[1], ink.critic]].map(([name, plain, q, c], k) => <g key={name}>
          <T x={x0 - 5} y={y + 11 + k * 17} a="end" c={c}>{name}</T>
          <R x={x0} y={y + 1 + k * 17} w={plain * full} h={13} c={c} fill={c} o={0.35} r={0} />
          {q - plain > 0.01 && <R x={x0 + plain * full} y={y + 1 + k * 17} w={(q - plain) * full} h={13} c={ink.entropy} dash="3 2" fill={ink.entropy} o={0.25} r={0} />}
          <T x={x0 + q * full + 4} y={y + 11 + k * 17} a="start" c={ink.text}>{fixed(q, 2)}</T></g>)}</g>; })}
      <T x={E / 2} y={179}>length: worth at the menu</T></g>; }}
  </Canvas><Key items={[{ name: 'taste minus costs (solid)', shape: 'square', c: ink.neutral }, { name: 'choices that stay open later (dashed)', line: true, dash: '3 2', c: ink.entropy }]} /></Figure>;
}

export function OneStateFigure() {
  const q = [3, 2, 0], p = softmaxPolicy(q, 1), v = softMax(q, 1), other = [0.5, 0.3, 0.2];
  return <Figure id="one-state"><Canvas label={`One state with q = 3, 2 and 0 at temperature 1. Heights: the three values, and the soft maximum ${fixed(v, 3)} just above the highest. Chances of the best soft policy: ${p.map(x => fixed(x, 3)).join(', ')}. The policy 0.5, 0.3, 0.2 reaches 3.130, lower by its KL, 0.219.`} height={176} max={320}>
    {E => { const box = plot({ x0: 24, x1: E - 60, y0: 14, y1: 104, xs: [0, 3], ys: [0, 3.5] }); return <g>
      <L plain c={ink.axis} p={[[22, 104], [E - 4, 104]]} />
      {q.map((x, i) => { const c = box.x(i + 0.5); return <g key={i}>{x > 0 && <R x={c - 12} y={box.y(x)} w={24} h={104 - box.y(x)} c={ink.critic} fill={ink.critic} o={0.3} r={0} />}<T x={c} y={x === 0 ? 100 : box.y(x) + 14} c={ink.text}>{x}</T><T x={c} y={118}>{`q${i + 1}`}</T><T x={c} y={138} c={ink.text}>{fixed(p[i], 3)}</T><T x={c} y={156}>{fixed(other[i], 1)}</T></g>; })}
      <L plain sw={2.4} c={ink.entropy} dash="6 3" p={[[22, box.y(v)], [E - 48, box.y(v)]]} /><T x={E - 44} y={box.y(v) + 1} a="start" c={ink.entropy}>3.349</T>
      <L plain sw={1.6} c={ink.neutral} p={[[E - 60, box.y(3.13)], [E - 48, box.y(3.13)]]} /><T x={E - 44} y={box.y(3.13) + 10} a="start">3.130</T>
      <T x={E - 44} y={138} a="start" c={ink.text}>best</T><T x={E - 44} y={156} a="start">other</T><T x={E / 2} y={172}>rows below: chances</T></g>; }}
  </Canvas><Key items={[{ name: 'soft maximum: value plus entropy of the best soft policy', line: true, dash: '6 3', c: ink.entropy }, { name: 'value plus entropy of the other policy', line: true, c: ink.neutral }]} /></Figure>;
}

export function BackupFigure() {
  return <Figure id="backup"><Canvas label="Two backups of the first stew step at temperature 0.5. Left, ordinary: the four moves of the next state are worth 8 each, the maximum passes 8 up, and the value is −1 + 0.9 · 8 = 6.2. Right, soft: the same four eights, but the soft maximum passes 8.693 up, 0.693 more for the open choice, and the value is 6.824." height={168} max={340}>
    {E => <g>{[[E * 0.25, 'ordinary', '8', '6.2', ink.critic], [E * 0.75, 'soft', '8.693', '6.824', ink.entropy]].map(([x, name, up, q, c]) => <g key={name}>
      <T x={x} y={12} c={ink.text} b>{name}</T>
      <T x={x} y={30} c={ink.text}>{`−1 + 0.9 · ${up}`}</T><T x={x} y={45} c={ink.text}>{`= ${q}`}</T>
      <L p={[[x, 84], [x, 50]]} c={c} sw={2.2} /><T x={x + 6} y={70} a="start" c={c}>{up}</T>
      <C x={x} y={94} r={9} c={c} />
      {[-36, -12, 12, 36].map(d => <g key={d}><L plain p={[[x + d * 0.2, 103], [x + d, 126]]} /><T x={x + d} y={138} c={ink.critic}>8</T></g>)}
      <T x={x} y={156}>{name === 'soft' ? 'soft maximum' : 'maximum'}</T></g>)}
      <L plain dash="3 4" c={ink.axis} p={[[E / 2, 4], [E / 2, 160]]} /></g>}
  </Canvas></Figure>;
}

export function CostFigure() {
  const taus = range(0, 2, 80), rows = taus.map(t => supper(t));
  return <Figure id="cost"><Canvas label="Return of the best soft cook over the temperature, from 0 to 2. The ordinary return stays near 5.39 up to about 0.1, falls fastest around 0.34, where the cook changes sides, and flattens near 4.6. The soft return rises from 5.39 to 9.6." height={164} max={330}>
    {E => { const b = plot({ x0: 24, x1: E - 8, y0: 8, y1: 122, xs: [0, 2], ys: [4, 10] }), cut = rows.filter(r => r.soft <= 10).length; return <g>
      {[4, 6, 8, 10].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[24, b.y(v)], [E - 8, b.y(v)]]} /><T x={20} y={b.y(v) + 3.6} a="end">{v}</T></g>)}
      <L plain sw={1.6} dash="2 4" c={ink.neutral} p={[[b.x(0.342), 8], [b.x(0.342), 122]]} />
      <L plain sw={2.4} dash="6 3" c={ink.entropy} p={rows.slice(0, cut).map((r, i) => [b.x(taus[i]), b.y(r.soft)])} />
      <L plain sw={2.8} c={ink.actor} p={rows.map((r, i) => [b.x(taus[i]), b.y(r.ordinary)])} />
      {[0, 0.5, 1, 1.5, 2].map(v => <T key={v} x={b.x(v) - (v === 2 ? 2 : 0)} y={137}>{num(v)}</T>)}<T x={(16 + E) / 2} y={155}>temperature</T><T x={b.x(0.42)} y={22} a="start" c={ink.text}>return</T></g>; }}
  </Canvas><Key items={[{ name: 'ordinary return of the best soft cook', line: true, c: ink.actor }, { name: 'its soft return', line: true, dash: '6 3', c: ink.entropy }, { name: '0.342: both dishes equally likely', line: true, dash: '2 4', c: ink.neutral }]} /></Figure>;
}

export function PotFigure() {
  return <Figure id="pot"><Canvas label="The pot. From the pot, three moves lead back to the pot. Each costs 0.2 and brings a new choice, which the bonus pays for again. One move, serve, brings 1 and leads to the end. After the end there is no choice and no bonus." height={126} max={330}>
    {E => { const y = 66, p = 74, e = E - 40; return <g>
      <C x={p} y={y} r={22} c={ink.critic} sw={2.4} /><T x={p} y={y + 3.6} c={ink.text}>pot</T>
      {[9, 15, 21].map((r, i) => { const reach = Math.sqrt(22 ** 2 - (r * 0.77) ** 2) + 2.5, cx = p - reach - r * 0.64; return <L key={i} c={ink.critic} sw={1.8} head={5} p={range(50, 310, 26).map(d => [cx + r * Math.cos(d * Math.PI / 180), y - r * Math.sin(d * Math.PI / 180)])} />; })}
      <T x={4} y={14} a="start">stir: −0.2</T><T x={4} y={118} a="start" c={ink.entropy}>+ bonus, every time</T>
      <L c={ink.actor} sw={2.4} p={[[p + 25, y], [e - 26, y]]} /><T x={(p + e) / 2} y={y - 8} c={ink.actor}>serve: +1</T>
      <R x={e - 23} y={y - 17} w={46} h={34} c={ink.line} sw={3} fill={ink.fill} /><T x={e} y={y + 3.6} c={ink.text}>end</T><T x={e + 34} y={y + 34} a="end">no bonus</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------- amounts */

export function SquashFigure() {
  const m = 0.5, s = 0.6, us = range(m - 3 * s, m + 3 * s, 120), as = range(-0.98, 0.997, 150);
  const slices = range(-1.6, 2.4, 10);
  return <Figure id="squash"><Canvas label="A bell curve over u with centre 0.5 and spread 0.6 is carried by tanh to an action between −1 and 1. Eleven marks stand at equal distances on the u line. On the line of a they are wide apart in the middle and crowded near the ends, so the same chance is piled higher there. The density of a is lower than the bell in the middle and has its top near 0.6." height={218} max={340}>
    {E => { const u = v => 8 + (v + 1.6) / 4 * (E - 16), a = v => 8 + (v + 1) / 2 * (E - 16), yu = v => 74 - v * 78, ya = v => 190 - v * 42; return <g>
      <L plain close c={ink.critic} fill={ink.critic} o={0.18} sw={2.2} p={us.filter(x => x >= -1.6 && x <= 2.4).map(x => [u(x), yu(Math.exp(-0.5 * ((x - m) / s) ** 2) / s / 2.5066)]).concat([[u(2.3), 74], [u(-1.3), 74]])} />
      <L plain c={ink.line} p={[[4, 74], [E - 4, 74]]} /><T x={6} y={14} a="start" c={ink.critic}>u</T>
      {slices.map(v => <g key={v}><L plain sw={1.1} c={ink.neutral} p={[[u(v), 71], [u(v), 78], [a(Math.tanh(v)), 114], [a(Math.tanh(v)), 121]]} /></g>)}
            <L plain close c={ink.actor} fill={ink.actor} o={0.18} sw={2.2} p={as.map(x => [a(x), ya(Math.exp(logPi(Math.atanh(x), m, s)))]).concat([[a(0.997), 190], [a(-0.98), 190]])} />
      <L plain c={ink.line} p={[[4, 190], [E - 4, 190]]} /><T x={6} y={150} a="start" c={ink.actor}>a = tanh(u)</T>
      {[-1, 0, 1].map(v => <T key={v} x={a(v) + (v ? -v * 4 : 0)} y={205}>{num(v)}</T>)}</g>; }}
  </Canvas><Key items={[{ name: 'density of u: a bell curve', line: true, c: ink.critic }, { name: 'density of a = tanh(u): same area, 1', line: true, c: ink.actor }]} /></Figure>;
}

export function SlopeFigure() {
  const f = Math.fround, us = range(4, 12, 160), direct = u => { const t = f(Math.tanh(u)); return Math.log(f(1 - f(t * t))); };
  const added = u => { const t = f(Math.tanh(u)); return Math.log(f(f(1 - f(t * t)) + 1e-6)); };
  return <Figure id="slope"><Canvas label="The correction log(1 − tanh² u) for u from 4 to 12, computed in 32 bits in three ways. The safe form is a straight line down to −22.6. The direct form begins to jump in steps near 7 and falls to minus infinity a little after 9. With a small constant added it bends away near 7 and stays at −13.8." height={160} max={330}>
    {E => { const b = plot({ x0: 28, x1: E - 8, y0: 8, y1: 118, xs: [4, 12], ys: [-23, -6] }), fine = us.filter(u => Number.isFinite(direct(u))); return <g>
      {[-10, -15, -20].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[28, b.y(v)], [E - 8, b.y(v)]]} /><T x={24} y={b.y(v) + 3.6} a="end">{num(v)}</T></g>)}
      <L plain sw={5} c={ink.line} p={us.map(u => [b.x(u), b.y(logSlope(u))])} />
      <L plain sw={1.8} c={ink.warn} p={fine.map(u => [b.x(u), b.y(direct(u))])} /><Mark x={b.x(fine[fine.length - 1])} y={b.y(direct(fine[fine.length - 1]))} shape="cross" c={ink.warn} size={4} />
      <L plain sw={2.4} dash="6 3" c={ink.critic} p={us.map(u => [b.x(u), b.y(added(u))])} />
      {[4, 6, 8, 10, 12].map(v => <T key={v} x={b.x(v) - (v === 12 ? 3 : 0)} y={133}>{v}</T>)}<T x={(20 + E) / 2} y={150}>u</T><T x={E - 8} y={14} a="end" c={ink.text}>log(1 − tanh² u)</T></g>; }}
  </Canvas><Key items={[{ name: 'safe form', line: true, c: ink.line }, { name: 'direct; at the cross it breaks', line: true, c: ink.warn }, { name: 'direct + 0.000001', line: true, dash: '6 3', c: ink.critic }]} /></Figure>;
}

export function HumpsFigure() {
  const free = freePolicy(0.1), bell = (m, s, g) => range(-0.995, 0.995, 398).map(a => [a, Math.exp(logPi(Math.atanh(a), m, s))]).filter(([, v]) => v > g);
  const ends = [[0.6954, 0.0758, 'right', '0.785'], [0.1477, 0.7612, 'both', '0.425']];
  return <Figure id="humps"><Canvas label="Two good amounts, at 0.6 and −0.6. The free policy at temperature 0.1 has two humps, 72% of its mass on the right one. Upper drawing: a Gaussian stand-in that started on the right sits on the right hump only, score 0.785. Lower drawing: one that started wide covers both humps and the bad middle, score 0.425." height={222} max={330}>
    {E => <g>{ends.map(([m, s, name, score], k) => { const b = plot({ x0: 6, x1: E - 6, y0: 16 + k * 94, y1: 84 + k * 94, xs: [-1, 1], ys: [0, 8.6] }), row = bell(m, s, 0.01); return <g key={name}>
      <L plain close c={ink.critic} fill={ink.critic} o={0.28} sw={1.6} p={free.map(([a, v]) => [b.x(a), b.y(v)])} />
      <L plain sw={2.6} c={ink.actor} p={row.map(([a, v]) => [b.x(a), b.y(v)])} />
      <L plain c={ink.axis} p={[[6, 84 + k * 94], [E - 6, 84 + k * 94]]} />
      <T x={b.x(-0.98)} y={25 + k * 94} a="start" c={ink.text}>{k ? 'started wide' : 'started right'}</T><T x={b.x(-0.98)} y={39 + k * 94} a="start" c={ink.actor}>{`score ${score}`}</T></g>; })}
      {[-1, -0.6, 0, 0.6, 1].map(v => <T key={v} x={6 + (v + 1) / 2 * (E - 12) + (v === -1 ? 5 : v === 1 ? -3 : 0)} y={194}>{num(v)}</T>)}<T x={E / 2} y={211}>across: amount a, up: density</T></g>}
  </Canvas><Key items={[{ name: 'free policy, score 0.818', shape: 'square', c: ink.critic }, { name: 'Gaussian stand-in after climbing', line: true, c: ink.actor }]} /></Figure>;
}

export function DrawFigure() {
  return <Figure id="draw"><Canvas label="The way of one draw. The actor gives m = 0.2 and σ = 0.5. A draw ξ = 1 comes from outside. Together u = 0.7, and a = tanh u = 0.604. From there one arrow goes to Q, with slope −1.217, and one to the entropy term. Backwards the slopes give −1.015 for m and −0.307 for log σ." height={212} max={330}>
    {E => { const w = 66, a = 4, c = E - w - 4, m = E / 2; return <g>
      <Box x={a} y={6} w={w} h={36} c={ink.actor}>{''}</Box><T x={a + w / 2} y={21} c={ink.text}>m 0.2</T><T x={a + w / 2} y={35} c={ink.text}>σ 0.5</T>
      <Box x={c} y={6} w={w} h={36} c={ink.line} dash="4 3">{''}</Box><T x={c + w / 2} y={21} c={ink.text}>ξ = 1</T><T x={c + w / 2} y={35}>outside</T>
      <L sw={2} p={[[a + w + 2, 32], [m - 16, 58]]} /><L sw={2} p={[[c - 2, 32], [m + 16, 58]]} />
      <Box x={m - 40} y={60} w={80} h={24} c={ink.actor}>u = 0.7</Box><L sw={2} p={[[m, 86], [m, 100]]} />
      <Box x={m - 40} y={102} w={80} h={24} c={ink.actor}>a = 0.604</Box>
      <L sw={2} p={[[m - 18, 128], [a + 44, 146]]} /><L sw={2} p={[[m + 18, 128], [c + 22, 146]]} />
      <Box x={a} y={148} w={w + 18} h={24} c={ink.critic}>Q(a)</Box><Box x={c - 18} y={148} w={w + 18} h={24} c={ink.entropy} dash="5 3">log π</Box>
      <T x={2} y={190} a="start">pull on m</T><T x={E - 2} y={190} a="end" c={ink.text}>−0.773 − 0.242 = −1.015</T>
      <T x={2} y={206} a="start">on log σ</T><T x={E - 2} y={206} a="end" c={ink.text}>−0.507 + 0.2 = −0.307</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------- one update */

export function NetworksFigure() {
  return <Figure id="networks"><Canvas label="One update of SAC. A batch comes from the buffer. The actor draws a fresh action at the next state S′. Two slow critics value it, the smaller counts, and minus temperature times log π is added. This is the target, and both critics move towards it. Then the actor draws a fresh action at S and climbs the smaller of the two critics plus entropy. Last, the temperature moves. Slow copies exist for the two critics only, not for the actor." height={266} max={340}>
    {E => { const w = 84, h = 26, a = 4, b = E - w - 16, m = (a + b + w) / 2; return <g>
      <Box x={m - 62} y={4} w={124} h={24} c={ink.line}>batch from buffer</Box>
      <L p={[[m - 40, 30], [a + w / 2, 52]]} /><T x={a + w / 2 - 4} y={46} a="end">S′</T><L p={[[m + 40, 30], [b + w / 2, 52]]} /><T x={b + w / 2 + 4} y={46} a="start">S</T>
      <Box x={a} y={54} w={w} h={h} c={ink.actor}>actor</Box><Box x={b} y={54} w={w} h={h} c={ink.actor}>actor</Box><T x={m} y={71} c={ink.actor}>same</T>
      <L c={ink.actor} p={[[a + w / 2, 82], [a + w / 2, 104]]} /><T x={a + w / 2 + 6} y={97} a="start" c={ink.actor}>draw</T>
      <Box x={a} y={106} w={w} h={h} c={ink.critic} dash="5 3">slow Q₁ Q₂</Box>
      <L c={ink.critic} p={[[a + w / 2, 134], [a + w / 2, 160]]} /><T x={a + w / 2 + 6} y={151} a="start" c={ink.critic}>smaller</T>
      <Box x={a} y={162} w={w} h={h} c={ink.line}>target</Box>
      <L c={ink.actor} p={[[b + w * 0.75, 82], [b + w * 0.75, 160]]} /><L c={ink.critic} sw={2.2} p={[[b + w * 0.4, 160], [b + w * 0.4, 82]]} />
      <T x={b + w * 0.4 - 5} y={118} a="end" c={ink.critic}>slope of</T><T x={b + w * 0.4 - 5} y={131} a="end" c={ink.critic}>smaller</T>
      <Box x={b} y={162} w={w} h={h} c={ink.critic}>Q₁ and Q₂</Box><L sw={2.2} p={[[a + w + 2, 175], [b - 2, 175]]} /><T x={m} y={169}>pulls</T>
      <Box x={m - 60} y={210} w={120} h={h} c={ink.entropy} dash="5 3">temperature</Box>
      <L c={ink.entropy} p={[[m - 40, 208], [a + w / 2, 190]]} /><T x={a} y={206} a="start" c={ink.entropy}>entropy</T>
      <L c={ink.entropy} plain p={[[m + 60, 223], [E - 1.5, 223], [E - 1.5, 67]]} /><L c={ink.entropy} p={[[E - 1.5, 67], [b + w + 2, 67]]} />
      <T x={m} y={256}>no slow copy of the actor</T></g>; }}
  </Canvas><Key items={[{ name: 'learned', shape: 'square', hollow: true, c: ink.actor }, { name: 'slow copies', line: true, dash: '5 3', c: ink.critic }, { name: 'entropy enters here', line: true, c: ink.entropy }]} /></Figure>;
}
