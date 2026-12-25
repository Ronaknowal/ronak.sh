import { Canvas, Figure, Key, L, R, T, ink } from './PgmShared.jsx';
import { cartpoleRuns } from '../../../data/policy-gradients-results.js';

const arms = [['none', 'REINFORCE'], ['average', 'minus average'], ['critic', 'minus V'], ['a2c', 'A2C']];

/** Four panels: evaluation return at ten checks, one thin line per run, the interquartile mean thick. */
export function RunsFigure() {
  return <Figure id="runs"><Canvas label={arms.map(([k, n]) => `${n}: interquartile mean of the evaluation return at ten checks ${cartpoleRuns[k].middle.join(', ')}`).join('. ')} height={272} max={420}>
    {E => { const left = 26, gap = 10, w = (E - left - gap - 4) / 2, h = 88; return <g><T x={2} y={11} a="start">up: evaluation return</T>{arms.map(([key, name], i) => {
      const x0 = left + (i % 2) * (w + gap), y0 = 32 + Math.floor(i / 2) * 118, x = c => x0 + (c + 1) / 10 * w, y = v => y0 + h - v / 500 * h;
      return <g key={key}><T x={x0 + 2} y={y0 - 6} a="start" c={ink.text} b>{name}</T>
        <R x={x0} y={y0} w={w} h={h} r={0} c={ink.axis} sw={1} />
        {i % 2 === 0 && [0, 250, 500].map(v => <T key={v} x={x0 - 4} y={y(v) + 3.6} a="end">{v}</T>)}
        {cartpoleRuns[key].curves.map((c, j) => <L key={j} plain sw={0.9} c={ink.west} p={c.map((v, t) => [x(t), y(v)])} />)}
        <L plain sw={2.8} c={ink.east} p={cartpoleRuns[key].middle.map((v, t) => [x(t), y(v)])} />
        {i > 1 && <><T x={x0 + 4} y={y0 + h + 13} a="start">0</T><T x={x0 + w} y={y0 + h + 13} a="end">60,000</T></>}
      </g>; })}<T x={E / 2} y={267}>environment steps</T></g>; }}
  </Canvas><Key items={[{ name: 'one run, evaluation return', line: true, c: ink.west }, { name: 'interquartile mean of 12 runs', line: true, c: ink.east }]} /></Figure>;
}
