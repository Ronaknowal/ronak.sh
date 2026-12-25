import { C, Canvas, Figure, Key, L, Mark, R, T, Tc, fixed, ink, num } from './DtdShared.jsx';
import { expectedReturn, promiseErrors, spike, twoWays, walk } from '../../../data/ddpg-td3-model.js';
import { delayPaths } from '../../../data/ddpg-td3-results.js';

/* Drawings of the DDPG and TD3 lesson. Every one fits the narrowest column (236 units). */

const range = (lo, hi, n) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);

/** Axes for a small plot. `x` and `y` turn values into places. */
export function plot({ x0, x1, y0, y1, xs, ys }) {
  return { x: v => x0 + (v - xs[0]) / (xs[1] - xs[0]) * (x1 - x0), y: v => y1 - (v - ys[0]) / (ys[1] - ys[0]) * (y1 - y0) };
}

/* ------------------------------------------------------- action out, action in */

const Box = ({ x, y, w, h, c, children }) => <g><R x={x} y={y} w={w} h={h} c={c} sw={2} fill={ink.fill} r={3} /><T x={x + w / 2} y={y + h / 2 + 3.6} c={ink.text}>{children}</T></g>;

export function TwoCriticsFigure() {
  return <Figure id="action-in"><Canvas label="Left: a critic for buttons. The state goes in and one value per button comes out: 1.2, 0.4 and 2.0. One pass is enough for the maximum. Right: a critic for amounts. The state and one amount, 0.3, go in, and one value, 1.7, comes out. Every other amount needs another pass." height={138} max={330}>
    {E => { const m = E / 2, w = 52, a = m / 2 - 4, b = m + m / 2 + 2; return <g>
      <T x={a} y={12} c={ink.text} b>buttons</T><T x={b} y={12} c={ink.text} b>amounts</T>
      <T x={a} y={30}>state</T><L p={[[a, 34], [a, 48]]} /><Box x={a - w / 2} y={50} w={w} h={26} c={ink.critic}>critic</Box>
      {[-34, 0, 34].map((d, i) => <g key={d}><L p={[[a + d * 0.55, 77], [a + d, 94]]} /><T x={a + d} y={106} c={ink.critic}>{['1.2', '0.4', '2.0'][i]}</T></g>)}
      <T x={a} y={128}>one pass</T>
      <T x={b - 28} y={30}>state</T><T x={b + 26} y={30} c={ink.actor}>a = 0.3</T>
      <L p={[[b - 26, 34], [b - 14, 48]]} /><L c={ink.actor} p={[[b + 24, 34], [b + 13, 48]]} /><Box x={b - w / 2} y={50} w={w} h={26} c={ink.critic}>critic</Box>
      <L p={[[b, 77], [b, 94]]} /><T x={b} y={106} c={ink.critic}>1.7</T><T x={b} y={128}>a pass for each a</T>
      <L plain dash="3 4" c={ink.axis} p={[[m, 4], [m, 132]]} /></g>; }}
  </Canvas></Figure>;
}

export function PostFigure() {
  return <Figure id="post"><Canvas label="The value of a steering amount from −2 to 2. Two hills: the left one has its top at −1 with value 0.7, the right one at +1 with value 1. Between them, at 0, the value is almost 0: the post. An actor that starts at −0.3 climbs to −1. One that starts at 0.3 climbs to +1." height={146} max={330}>
    {E => { const { x, y } = plot({ x0: 26, x1: E - 8, y0: 18, y1: 112, xs: [-2, 2], ys: [0, 1] }), up = 6; return <g>
      <L plain c={ink.axis} p={[[26, 112], [E - 8, 112]]} />{[0, 1].map(v => <T key={v} x={20} y={y(v) + 3.6} a="end">{v}</T>)}
      <L plain sw={2.6} c={ink.critic} p={range(-2, 2, 160).map(a => [x(a), y(twoWays(a))])} />
      {[[-0.3, -0.92], [0.3, 0.92]].map(([a, b]) => <g key={a}><L c={ink.actor} sw={2.2} p={range(a, b, 14).map(v => [x(v), y(twoWays(v)) - up])} /><Mark x={x(a)} y={y(twoWays(a))} c={ink.actor} size={4} hollow /></g>)}
      <T x={x(-1)} y={y(0.7) - 11}>0.7</T><T x={x(1)} y={11}>1</T><T x={x(0)} y={92} c={ink.warn}>post</T>
      {[-2, -1, 0, 1, 2].map(v => <T key={v} x={Math.min(x(v), E - 6)} y={126}>{num(v)}</T>)}<T x={(26 + E - 8) / 2} y={141}>steering amount a</T></g>; }}
  </Canvas><Key items={[{ name: 'value of the amount', line: true, c: ink.critic }, { name: 'actor’s start', shape: 'circle', hollow: true, c: ink.actor }, { name: 'the actor’s way up', line: true, c: ink.actor }]} /></Figure>;
}

/* ------------------------------------------------------- the greenhouse */

export function ChainFigure() {
  const rows = walk(0.2, 4, 3);
  return <Figure id="chain"><Canvas label="The chain at one state, s = 4, with k = 0.2. A little more k makes the action lower: slope −4. A little more action makes q lower: slope −8.396. So a little more k makes q higher: 33.59. Below, the first three steps of the journey with their weights 1, 0.9 and 0.81 and the products 33.59, 14.81 and 6.53." height={196} max={330}>
    {E => { const w = 58, xs = [2, (E - w) / 2, E - w - 2], y = 26, h = 34; return <g>
      <T x={E / 2} y={12} c={ink.text} b>one state, s = 4</T>
      {[['k', '0.2', ink.actor], ['action', '−0.8', ink.actor], ['q', '−29.19', ink.critic]].map(([n, v, c], i) => <g key={n}><R x={xs[i]} y={y} w={w} h={h} c={c} sw={2} fill={ink.fill} /><T x={xs[i] + w / 2} y={y + 14}>{n}</T><T x={xs[i] + w / 2} y={y + 27} c={ink.text}>{v}</T></g>)}
      {[[0, '−4'], [1, '−8.396']].map(([i, t]) => <g key={i}><L sw={2} p={[[xs[i] + w + 2, y + h / 2], [xs[i + 1] - 2, y + h / 2]]} /><T x={(xs[i] + w + xs[i + 1]) / 2} y={y + h + 14} c={i ? ink.critic : ink.actor}>{t}</T></g>)}
      <T x={E / 2} y={92} c={ink.text}>(−4) · (−8.396) = 33.59</T>
      <L plain c={ink.axis} p={[[2, 104], [E - 2, 104]]} />
      <T x={2} y={120} a="start">s</T><T x={E * 0.42} y={120} a="end">product</T><T x={E * 0.68} y={120} a="end">weight</T><T x={E - 2} y={120} a="end">counts</T>
      {rows.map((r, i) => <g key={i}><T x={2} y={138 + i * 16} a="start" c={ink.text}>{fixed(r.s, 2)}</T><T x={E * 0.42} y={138 + i * 16} a="end">{fixed(r.turn * r.up, 2)}</T><T x={E * 0.68} y={138 + i * 16} a="end">{fixed(r.fade, 2)}</T><T x={E - 2} y={138 + i * 16} a="end" c={ink.text}>{fixed(r.product, 2)}</T></g>)}
      <T x={2} y={189} a="start">and so on: whole journey</T><T x={E - 2} y={189} a="end" c={ink.text} b>60.08</T></g>; }}
  </Canvas></Figure>;
}

export function ReturnFigure() {
  return <Figure id="return"><Canvas label="J over k from 0 to 1. J rises from −36.9 at k = 0 to its top, −12.83, at k = 0.628, and falls again to −15.1 at k = 1. At k = 0.2 the straight line with slope 37.55 touches the curve." height={158} max={330}>
    {E => { const { x, y } = plot({ x0: 34, x1: E - 10, y0: 8, y1: 120, xs: [0, 1], ys: [-38, -11] }); return <g>
      {[-30, -20].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[34, y(v)], [E - 10, y(v)]]} /><T x={29} y={y(v) + 3.6} a="end">{num(v)}</T></g>)}
      <L plain c={ink.axis} p={[[34, 122], [E - 10, 122]]} />
      <L plain sw={2.6} c={ink.truth} p={range(0, 1, 100).map(k => [x(k), y(expectedReturn(k))])} />
      <L plain sw={2} dash="6 4" c={ink.actor} p={[0.06, 0.36].map(k => [x(k), y(-18.247 + 37.551 * (k - 0.2))])} />
      <Mark x={x(0.2)} y={y(-18.247)} c={ink.actor} size={4.5} /><Mark x={x(0.628)} y={y(-12.826)} shape="diamond" c={ink.actor} size={4.5} />
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map(k => <T key={k} x={x(k)} y={136}>{num(k)}</T>)}<T x={(34 + E - 10) / 2} y={152}>k, the policy’s number</T></g>; }}
  </Canvas><Key items={[{ name: 'J, exact', line: true, c: ink.truth }, { name: 'k = 0.2, and the slope 37.55 from the theorem', shape: 'circle', c: ink.actor }, { name: 'best k, 0.628', shape: 'diamond', c: ink.actor }]} /></Figure>;
}

/* ------------------------------------------------------- the loop */

export function LoopFigure() {
  return <Figure id="loop"><Canvas label="One update of DDPG. From the buffer comes a batch of steps. The slow actor names the next action, the slow critic values it, and with the reward this gives the target. The critic moves towards the target. Then the actor moves up the critic. The slow copies move a little towards the critic and the actor. The actor’s step does not change the critic, and no step changes the target." height={262} max={340}>
    {E => { const w = 78, h = 28, a = 4, b = E - w - 4, m = E / 2; return <g>
      <Box x={m - 62} y={4} w={124} h={24} c={ink.line}>batch from buffer</Box>
      <L p={[[m - 40, 30], [a + w / 2, 52]]} /><T x={(m - 40 + a + w / 2) / 2 - 4} y={36} a="end">S′</T>
      <R x={a} y={54} w={w} h={h} c={ink.actor} sw={2} dash="5 3" fill={ink.fill} /><T x={a + w / 2} y={71.6} c={ink.text}>slow actor</T>
      <L c={ink.actor} p={[[a + w / 2, 84], [a + w / 2, 106]]} /><T x={a + w / 2 + 6} y={98} a="start" c={ink.actor}>next action</T>
      <R x={a} y={108} w={w} h={h} c={ink.critic} sw={2} dash="5 3" fill={ink.fill} /><T x={a + w / 2} y={125.6} c={ink.text}>slow critic</T>
      <L c={ink.critic} p={[[a + w / 2, 138], [a + w / 2, 160]]} />
      <R x={a} y={162} w={w} h={h} c={ink.line} sw={1.6} fill={ink.fill} /><T x={a + w / 2} y={179.6} c={ink.text}>target</T>
      <L p={[[m + 40, 30], [b + w / 2, 52]]} /><T x={(m + 40 + b + w / 2) / 2 + 4} y={36} a="start">S</T>
      <Box x={b} y={54} w={w} h={h} c={ink.actor}>actor</Box>
      <L c={ink.actor} p={[[b + w * 0.72, 84], [b + w * 0.72, 160]]} />
      <L c={ink.critic} sw={2.2} p={[[b + w * 0.28, 160], [b + w * 0.28, 84]]} />
      <T x={b + w * 0.28 - 5} y={126} a="end" c={ink.critic}>slope</T>
      <Box x={b} y={162} w={w} h={h} c={ink.critic}>critic</Box>
      <L sw={2.2} p={[[a + w + 2, 176], [b - 2, 176]]} /><T x={m} y={170}>pulls</T>
      <L plain c={ink.axis} p={[[4, 204], [E - 4, 204]]} />
      <T x={4} y={220} a="start" c={ink.text}>1 critic towards target</T><T x={4} y={236} a="start" c={ink.text}>2 actor up the slope</T><T x={4} y={252} a="start" c={ink.text}>3 slow copies: a small move</T></g>; }}
  </Canvas><Key items={[{ name: 'solid actor and critic: these two learn', line: true, c: ink.neutral }, { name: 'dashed boxes are slow copies', line: true, dash: '5 3', c: ink.neutral }, { name: 'actor', shape: 'square', c: ink.actor }, { name: 'critic', shape: 'square', c: ink.critic }]} /></Figure>;
}

/* ------------------------------------------------------- noise */

export function PlaneFigure() {
  const points = Array.from({ length: 46 }, (_, i) => { const s = -4 + 8 * ((i * 0.618034) % 1), e = 1.5 * (((i * 0.754878) % 1) - 0.5) * 2; return [s, -0.2 * s, e]; });
  return <Figure id="plane"><Canvas label="Two maps with temperature across and action up. Left, without noise, all data lie on one line, a = −0.2 s. Right, with noise, they fill a band around the line. Beside the line on the left there is no data that could say whether a higher action is better." height={134} max={360}>
    {E => { const w = (E - 14) / 2; return <g>{[0, 1].map(i => { const x0 = i * (w + 14), { x, y } = plot({ x0, x1: x0 + w, y0: 20, y1: 106, xs: [-4.4, 4.4], ys: [-3, 3] }); return <g key={i}>
      <T x={x0 + w / 2} y={12} c={ink.text} b>{i ? 'with noise' : 'without noise'}</T><R x={x0} y={20} w={w} h={86} r={0} c={ink.axis} sw={1} />
      <L plain sw={1.4} c={ink.actor} p={[[x(-4.4), y(0.88)], [x(4.4), y(-0.88)]]} />
      {points.map(([s, a, e], j) => <C key={j} x={x(s)} y={y(a + (i ? e : 0))} r={1.7} c={ink.critic} fill={ink.critic} sw={1} />)}
      {!i && <><T x={x(0)} y={y(2) + 3}>?</T><T x={x(0)} y={y(-2) + 3}>?</T></>}
      <T x={x0 + w / 2} y={120}>temperature s</T></g>; })}</g>; }}
  </Canvas><Key items={[{ name: 'one stored step (height: its action)', shape: 'circle', c: ink.critic }, { name: 'the policy, a = −0.2 s', line: true, c: ink.actor }]} /></Figure>;
}

/* ------------------------------------------------------- limits */

export function TanhFigure() {
  return <Figure id="tanh"><Canvas label="Above: tanh(u) for u from −4 to 4; it runs from −1 to 1 and is flat at both ends. Below: its slope, 1 at u = 0, 0.42 at 1, 0.07 at 2, 0.01 at 3." height={176} max={330}>
    {E => { const top = plot({ x0: 30, x1: E - 8, y0: 14, y1: 80, xs: [-4, 4], ys: [-1, 1] }), low = plot({ x0: 30, x1: E - 8, y0: 104, y1: 144, xs: [-4, 4], ys: [0, 1] }), us = range(-4, 4, 120); return <g>
      {[-1, 0, 1].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[30, top.y(v)], [E - 8, top.y(v)]]} /><T x={25} y={top.y(v) + 3.6} a="end">{num(v)}</T></g>)}
      <L plain sw={2.6} c={ink.actor} p={us.map(u => [top.x(u), top.y(Math.tanh(u))])} />
      <T x={34} y={30} a="start" c={ink.actor}>share of a_max</T>
      {[0, 1].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[30, low.y(v)], [E - 8, low.y(v)]]} /><T x={25} y={low.y(v) + 3.6} a="end">{v}</T></g>)}
      <L plain sw={2.6} c={ink.critic} p={us.map(u => [low.x(u), low.y(1 - Math.tanh(u) ** 2)])} />
      <T x={34} y={117} a="start" c={ink.critic}>slope</T>
      {[1, 2, 3].map(u => <g key={u}><Mark x={top.x(u)} y={top.y(Math.tanh(u))} c={ink.actor} size={3.4} /><Mark x={low.x(u)} y={low.y(1 - Math.tanh(u) ** 2)} c={ink.critic} size={3.4} /></g>)}
      <T x={low.x(1) + 8} y={low.y(0.42)} a="start">0.42</T>
      {[-4, -2, 0, 1, 2, 3].map(u => <T key={u} x={low.x(u)} y={157}>{num(u)}</T>)}<T x={(30 + E - 8) / 2} y={171}>u, before tanh</T></g>; }}
  </Canvas></Figure>;
}

/* ------------------------------------------------------- the promise */

const errors = promiseErrors(30, 1, 7, 400);
export function GapsFigure() {
  const lo = -2, hi = 3, bins = 25, count = list => { const n = Array(bins).fill(0); list.forEach(v => { n[Math.max(0, Math.min(bins - 1, Math.floor((v - lo) / (hi - lo) * bins)))]++; }); return n; };
  const rows = [['at a random setting', count(errors.anywhere), ink.critic], ['where the actor stops', count(errors.stop), ink.actor]], most = Math.max(...rows.flatMap(r => r[1])), beyond = [...errors.anywhere, ...errors.stop].filter(v => v < lo || v > hi).length;
  return <Figure id="gaps"><Canvas label="Two piles of 400 promise errors, critic minus truth. At a random setting the pile stands around 0. Where the actor stops, almost the whole pile lies to the right of 0." height={156} max={340}>
    {E => { const x = v => 6 + (v - lo) / (hi - lo) * (E - 12), w = (E - 12) / bins; return <g>
      {rows.map(([name, n, c], i) => { const base = 62 + i * 64; return <g key={name}><T x={6} y={base - 46} a="start" c={c} b>{name}</T>
        {n.map((v, j) => v > 0 && <R key={j} x={6 + j * w} y={base - 40 * v / most} w={w} h={40 * v / most} r={0} c={c} fill={c} o={0.5} sw={0.8} />)}<L plain c={ink.axis} p={[[6, base], [E - 6, base]]} /></g>; })}
      {[[21, 65], [85, 128]].map(([from, to]) => <L key={from} plain sw={2} c={ink.truth} p={[[x(0), from], [x(0), to]]} />)}
      {[-2, -1, 0, 1, 2, 3].map(v => <T key={v} x={v === -2 ? x(v) + 4 : v === 3 ? x(v) - 3 : x(v)} y={139}>{num(v)}</T>)}<T x={E / 2} y={152}>promise minus truth</T></g>; }}
  </Canvas><Key items={[{ name: 'height: how many of 400 fresh curves', shape: 'square', c: ink.neutral }, { name: 'white line: a fair promise', line: true, c: ink.truth }, ...(beyond ? [{ name: `${beyond} of 800 errors lie beyond the edges and stand in the outermost bars`, shape: 'square', hollow: true, c: ink.neutral }] : [])]} /></Figure>;
}

/* ------------------------------------------------------- waiting and smoothing */

const delayStyles = [['every', 'every update', ink.actor, undefined], ['second', 'every 2nd update', ink.critic, undefined], ['half', 'every update, half the step', ink.truth, '2 4'], ['fifth', 'every 5th update', ink.second, '7 4']];
export function DelayFigure() {
  return <Figure id="delay"><Canvas label="k over 40 critic updates, from 0. The best value is 0.628. Moving at every update, k first falls to −0.28. At every second update it falls to −0.19, and with half the step also to −0.19, on almost the same path. At every fifth it falls to −0.07." height={184} max={350}>
    {E => { const { x, y } = plot({ x0: 32, x1: E - 10, y0: 22, y1: 146, xs: [0, 40], ys: [-0.35, 0.75] }); return <g>
      <T x={2} y={11} a="start" c={ink.text}>k, the policy’s number</T>
      {[0, 0.5].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[32, y(v)], [E - 10, y(v)]]} /><T x={27} y={y(v) + 3.6} a="end">{num(v)}</T></g>)}
      <L plain sw={1.4} dash="1 4" c={ink.neutral} p={[[32, y(0.628)], [E - 10, y(0.628)]]} /><T x={34} y={y(0.628) - 5} a="start">best k</T>
      {delayStyles.map(([k, , c, dash]) => <L key={k} plain sw={k === 'half' ? 2.6 : 2.2} c={c} dash={dash} p={delayPaths[k].map((v, i) => [x(i), y(v)])} />)}
      {[0, 10, 20, 30, 40].map(v => <T key={v} x={x(v) - (v === 40 ? 4 : 0)} y={160}>{v}</T>)}<T x={(32 + E - 10) / 2} y={176}>critic updates</T></g>; }}
  </Canvas><Key items={delayStyles.map(([, name, c, dash]) => ({ name: `the actor moves at ${name}`.replace('at every update, half', 'at every update, with half'), line: true, c, dash }))} /></Figure>;
}

export function SpikeFigure() {
  const hill = a => 0.9 - 1.1 * (a + 0.4) ** 2;
  return <Figure id="spike"><Canvas label="A critic with a gentle hill, top at −0.4, and a false narrow spike of height 2 at 0.4. After averaging over neighbours the spike is a low bump of height 0.49, and the hill is again the best place." height={150} max={330}>
    {E => { const { x, y } = plot({ x0: 26, x1: E - 8, y0: 8, y1: 116, xs: [-1.3, 1.1], ys: [-1.6, 2.4] }), as = range(-1.3, 1.1, 240); return <g>
      {[-1, 0, 1, 2].map(v => <g key={v}><L plain sw={0.8} c={ink.axis} p={[[26, y(v)], [E - 8, y(v)]]} /><T x={21} y={y(v) + 3.6} a="end">{num(v)}</T></g>)}
      <L plain sw={1.8} c={ink.critic} p={as.map(a => [x(a), y(hill(a) + spike(a, 0))])} />
      <L plain sw={2.8} c={ink.actor} p={as.map(a => [x(a), y(hill(a) - 0.044 + spike(a, 0.2))])} />
      {[-1.3, -0.4, 0.4, 1.1].map((v, i) => <T key={v} x={x(v) + (i === 3 ? -7 : i === 0 ? 6 : 0)} y={130}>{num(v)}</T>)}<T x={(26 + E - 8) / 2} y={145}>action a</T></g>; }}
  </Canvas><Key items={[{ name: 'the critic, with a false spike', line: true, c: ink.critic }, { name: 'averaged with noise of spread 0.2', line: true, c: ink.actor }]} /></Figure>;
}
