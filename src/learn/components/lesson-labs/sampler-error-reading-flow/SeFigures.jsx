import { C, Canvas, Figure, Key, L, Mark, T, ink, num } from './SeShared.jsx';
import { denoiser, grid, solve } from '../../../data/sampler-error-models.js';

/* Static drawings of the sampler-error lesson. Measured values are the printed output of the
 * programme named beside each table; paths and grids are computed from sampler-error-models.js. */

export const solverStyle = {
  euler: { name: 'Euler', c: ink.linear, shape: 'circle' },
  heun: { name: 'Heun', c: ink.backward, shape: 'square' },
  '2S': { name: '2S', c: ink.noise, shape: 'diamond' },
  '2M': { name: '2M', c: ink.param, shape: 'triangle' },
};
const solverKey = Object.values(solverStyle).map(({ name, c, shape }) => ({ name, c, shape }));

/** Text for a power of ten or a small decimal. */
const tick = v => (v >= 0.001 ? num(v, 3) : `10${{ '-4': '⁻⁴', '-5': '⁻⁵' }[Math.round(Math.log10(v))]}`);

/** Both axes logarithmic. curves: [{ xs, ys, c, shape, dash }] */
function LogPlot({ E, y0 = 0, h = 150, xs, ys, xName, title, curves, levels = [], left = 38 }) {
  const right = E - 10, top = y0 + 22, bottom = y0 + h - 32;
  const lx = Math.log(xs[0]), hx = Math.log(xs[xs.length - 1]), ly = Math.log(ys[0]), hy = Math.log(ys[ys.length - 1]);
  const px = v => left + 6 + (Math.log(v) - lx) / (hx - lx) * (right - left - 12);
  const py = v => bottom - (Math.log(v) - ly) / (hy - ly) * (bottom - top);
  return <g>
    <T x={2} y={y0 + 11} a="start" c={ink.text}>{title}</T>
    {ys.map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{tick(v)}</T></g>)}
    <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
    {xs.map(v => <T key={v} x={px(v)} y={bottom + 13} c={ink.muted}>{String(v)}</T>)}
    <T x={(left + right) / 2} y={bottom + 27} c={ink.muted}>{xName}</T>
    {levels.map(({ v, c }) => <L key={v} plain c={c} sw={1.6} dash="6 4" p={[[left, py(v)], [right, py(v)]]} />)}
    {curves.map((k, i) => <g key={i}><L plain c={k.c} sw={1.8} dash={k.dash} p={k.xs.map((x, j) => [px(x), py(k.ys[j])])} />
      {k.shape && k.xs.map((x, j) => <Mark key={x} x={px(x)} y={py(k.ys[j])} shape={k.shape} c={k.c} size={3} />)}</g>)}
  </g>;
}

/* ------------------------------------------------------------ section 1 */

export function SplitFigure() {
  const truth = 0.8197, exact = 0.8191, fine = 0.8255, few = 0.7846;
  const rows = [
    ['start −0.0006', truth, exact, 'circle', 'diamond', ink.input, ink.exact],
    ['model +0.0064', exact, fine, 'diamond', 'square', ink.exact, ink.model],
    ['solver −0.0409', fine, few, 'square', 'cross', ink.model, ink.computed],
  ];
  return <Figure id="se-split">
    <Canvas label="A number line from 0.78 to 0.83 with one sample followed through three changes. The truth is 0.8197. Starting from pure noise at σ = 80 moves the end point by −0.0006 to 0.8191. Replacing the exact denoiser by the trained network moves it by +0.0064 to 0.8255. Replacing the fine solver by 15 Euler steps moves it by −0.0409 to 0.7846, the finished sample. The three moves add up to −0.0351." height={170} max={360}>
      {E => { const left = 14, right = E - 14, px = v => left + (v - 0.78) / 0.05 * (right - left);
        return <g>
          {rows.map(([name, a, b, sa, sb, ca, cb], i) => { const y = 30 + i * 40, dir = Math.sign(b - a), room = Math.abs(px(b) - px(a)) > 24;
            return <g key={name}>
              <T x={left} y={y - 12} a="start" c={ink.text}>{name}</T>
              <L plain c="#2b2824" sw={1} p={[[left, y], [right, y]]} />
              {room && <L c={ink.neutral} sw={1.8} p={[[px(a) + 6 * dir, y], [px(b) - 7 * dir, y]]} />}
              <Mark x={px(a)} y={y} shape={sa} c={ca} size={4} /><Mark x={px(b)} y={y} shape={sb} c={cb} size={4} />
            </g>; })}
          <L plain c={ink.axis} sw={1} p={[[left, 134], [right, 134]]} />
          {[0.78, 0.79, 0.8, 0.81, 0.82, 0.83].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), 134], [px(v), 138]]} /><T x={px(v)} y={150} c={ink.muted}>{v.toFixed(2)}</T></g>)}
          <T x={E / 2} y={164} c={ink.muted}>value of the finished sample</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'truth, 0.8197', shape: 'circle', c: ink.input }, { name: 'exact denoiser, 0.8191', shape: 'diamond', c: ink.exact },
      { name: 'network, fine steps, 0.8255', shape: 'square', c: ink.model }, { name: 'network, 15 Euler steps, 0.7846', shape: 'cross', c: ink.computed }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3 */

const calls = [7, 15, 31, 63, 127];
export function FloorFigure() {
  return <Figure id="se-floor">
    <Canvas label="Solver error against model calls, both on log scales. Euler falls slowly from 0.184 at 7 calls to 0.0086 at 127. 2M starts higher, at 0.329, and falls faster, to 0.0005. A dashed line marks the model error, 0.0087, and a lower one the start error, 0.0018. 2M passes under the model line at 31 calls; Euler only reaches it at 127." height={196} max={360}>
      {E => <LogPlot E={E} h={196} xs={calls} ys={[0.0001, 0.001, 0.01, 0.1, 1]} xName="model calls per sample" title="mean solver error"
        levels={[{ v: 0.0087, c: ink.model }, { v: 0.0018, c: ink.input }]}
        curves={[{ xs: calls, ys: [0.1844, 0.0821, 0.037, 0.0176, 0.0086], ...solverStyle.euler }, { xs: calls, ys: [0.3293, 0.0561, 0.0085, 0.0019, 0.0005], ...solverStyle['2M'] }]} />}
    </Canvas>
    <Key items={[solverKey[0], solverKey[3], { name: 'model error, 0.0087', line: true, dash: '5 3', c: ink.model }, { name: 'start error, 0.0018', line: true, dash: '5 3', c: ink.input }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 4 */

const steps = [8, 16, 32, 64, 128, 256];
const order = {
  median: { euler: [1.1e-1, 4.7e-2, 2.3e-2, 1.1e-2, 5.7e-3, 2.9e-3], heun: [1.3e-1, 2.2e-2, 4.1e-3, 9.2e-4, 2.2e-4, 5.3e-5], '2S': [1.8e-2, 5.2e-3, 1.4e-3, 3.8e-4, 9.7e-5, 2.5e-5], '2M': [1.7e-1, 3.5e-2, 5.6e-3, 1.2e-3, 2.8e-4, 6.7e-5] },
  rms: { euler: [2.5e-1, 1.5e-1, 9.6e-2, 6.3e-2, 4.4e-2, 2.6e-2], heun: [1.5e-1, 2.9e-2, 4.9e-3, 1.3e-3, 3.5e-4, 9.4e-5], '2S': [1.1e-1, 5.8e-2, 3.2e-2, 2.1e-2, 8.1e-4, 2.0e-4], '2M': [2.3e-1, 7.2e-2, 3.2e-2, 2.0e-2, 1.1e-3, 2.8e-4] },
};
const byName = data => Object.entries(data).map(([k, ys]) => ({ xs: steps.slice(0, ys.length), ys, ...solverStyle[k] }));
export function OrderFigure() {
  const ys = [0.00001, 0.0001, 0.001, 0.01, 0.1, 1];
  return <Figure id="se-order">
    <Canvas label="Two log-log plots of error against steps from 8 to 256 for four solvers. In the first, the median error, Euler falls along a line of slope one and Heun, 2S and 2M along steeper parallel lines of slope two. In the second, the root-mean-square error of the same runs, 2S and 2M fall by only about a third between 32 and 64 steps, to 0.02, and then drop by a factor of about 20 at 128 steps, and Euler falls more slowly than slope one." height={372} max={360}>
      {E => <g><LogPlot E={E} h={184} xs={steps} ys={ys} xName="steps" title="median error" curves={byName(order.median)} />
        <LogPlot E={E} y0={188} h={184} xs={steps} ys={ys} xName="steps" title="root-mean-square error" curves={byName(order.rms)} /></g>}
    </Canvas>
    <Key items={solverKey} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5 */

const LN = [Math.log(0.002), Math.log(80)];
const ticks = [[0.002, '0.002'], [0.1, '0.1'], [1, '1'], [10, '10'], [80, '80']];
export const gridNames = { sigma: 'even σ', t: 'even t', log: 'even log σ', karras: 'Karras, ρ = 7' };
export function GridFigure() {
  return <Figure id="se-grids">
    <Canvas label="Four rows of ten dots on a log axis of noise level from 0.002 to 80. Even σ puts nine of its ten levels above 8 and then jumps to 0.002. Even t crowds between 0.3 and 80 and then jumps from 0.35 to 0.002. Even log σ spreads its levels equally along the axis. The Karras grid is spaced a little wider at low noise and a little closer at high noise than even log σ." height={194} max={360}>
      {E => { const left = 12, right = E - 14, px = s => left + (Math.log(s) - LN[0]) / (LN[1] - LN[0]) * (right - left);
        return <g>
          {Object.entries(gridNames).map(([key, name], i) => { const y = 28 + i * 36;
            return <g key={key}><T x={left} y={y - 11} a="start" c={ink.text}>{name}</T><L plain c="#2b2824" sw={1} p={[[left, y], [right, y]]} />
              {grid(key, 10).slice(0, -1).map((s, j) => <C key={j} x={px(s)} y={y} r={3} c={ink.linear} fill={ink.linear} sw={1} />)}</g>; })}
          <L plain c={ink.axis} sw={1} p={[[left, 154], [right, 154]]} />
          {ticks.map(([s, text], i) => <g key={text}><L plain c={ink.axis} sw={1} p={[[px(s), 154], [px(s), 158]]} /><T x={i ? i === 4 ? right + 8 : px(s) : left - 8} a={i ? i === 4 ? 'end' : 'middle' : 'start'} y={170} c={ink.muted}>{text}</T></g>)}
          <T x={E / 2} y={187} c={ink.muted}>noise level σ (log scale)</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: what a step assumes about D */

export const holdExample = (() => {
  const fineSteps = (a, b, n = 200) => Array.from({ length: n + 1 }, (_, i) => a * (b / a) ** (i / n));
  const sOld = 1.5, s = 0.75, s1 = 0.375, xOld = 1.1;
  const down = (x, a, b) => { const l = fineSteps(a, b), p = solve('heun', denoiser, x, l); return { l, p, end: p[p.length - 1] }; };
  const first = down(xOld, sOld, s), second = down(first.end, s, s1), x = first.end;
  const dOld = denoiser(xOld, sOld), d = denoiser(x, s), m = Math.sqrt(s * s1);
  const mid = denoiser(m / s * x + (1 - m / s) * d, m), slope = (d - dOld) / Math.log(sOld / s), h = Math.log(s / s1);
  const step = guess => s1 / s * x + (1 - s1 / s) * guess;
  return { sOld, s, s1, m, x, dOld, d, mid, slope, h, truth: second.end, euler: step(d), twoS: step(mid), twoM: step(d + 0.5 * h * slope),
    curve: [...first.l.map((v, i) => [v, denoiser(first.p[i], v)]), ...second.l.map((v, i) => [v, denoiser(second.p[i], v)])] };
})();
export function HoldFigure() {
  const k = holdExample;
  return <Figure id="se-hold">
    <Canvas label={`The denoiser's guess D along one exact path, against log noise level running from 1.5 at the right to 0.375 at the left. The dashed white curve rises from ${num(k.dOld)} at σ = 1.5 through ${num(k.d)} at σ = 0.75. For the step from 0.75 to 0.375, Euler holds the value ${num(k.d)}, a flat blue line. 2S holds the value ${num(k.mid)} measured halfway, a flat pink line. 2M continues the straight line through the guesses at 1.5 and 0.75, in amber.`} height={204} max={360}>
      {E => { const left = 34, right = E - 12, top = 14, bottom = 160, ys = k.curve.map(p => p[1]), end = k.d + k.h * k.slope;
        const lo = Math.min(...ys) - 0.06, hi = Math.max(...ys, end) + 0.06;
        const px = s => left + 6 + Math.log(s / k.s1) / Math.log(k.sOld / k.s1) * (right - left - 12), py = v => bottom - (v - lo) / (hi - lo) * (bottom - top);
        const marks = [0.2, 0.4, 0.6, 0.8, 1].filter(v => v > lo && v < hi);
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          {marks.map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          {[[k.s1, '0.375'], [k.s, '0.75'], [k.sOld, '1.5']].map(([s, text], i) => <g key={text}><L plain c={ink.axis} sw={1} dash="2 3" p={[[px(s), top], [px(s), bottom]]} /><T x={i === 2 ? right : px(s)} a={i === 2 ? 'end' : 'middle'} y={bottom + 13} c={ink.muted}>{text}</T></g>)}
          <T x={(left + right) / 2} y={bottom + 30} c={ink.muted}>noise level σ (log scale)</T>
          <L plain c={ink.exact} sw={1.8} dash="5 4" p={k.curve.filter((_, i) => i % 4 === 0).map(([s, v]) => [px(s), py(v)])} />
          <L plain c={ink.linear} sw={2.2} p={[[px(k.s), py(k.d)], [px(k.s1), py(k.d)]]} />
          <L plain c={ink.noise} sw={2.2} p={[[px(k.s), py(k.mid)], [px(k.s1), py(k.mid)]]} />
          <L plain c={ink.param} sw={2.2} p={[[px(k.sOld), py(k.dOld)], [px(k.s1), py(end)]]} />
          <Mark x={px(k.sOld)} y={py(k.dOld)} shape="triangle" c={ink.param} size={4} /><Mark x={px(k.s)} y={py(k.d)} shape="circle" c={ink.linear} size={4} /><Mark x={px(k.m)} y={py(k.mid)} shape="diamond" c={ink.noise} size={4} />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'D along the exact path', line: true, dash: '5 3', c: ink.exact }, { name: 'Euler: hold the last guess', shape: 'circle', c: ink.linear },
      { name: '2S: hold a guess from halfway', shape: 'diamond', c: ink.noise }, { name: '2M: extend a line from the older guess', shape: 'triangle', c: ink.param }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7 */

const amounts = [0, 2, 5, 10, 20];
const churn = [
  { name: 'start too low', ys: [0.0535, 0.0346, 0.0207, 0.0076, 0.0034], c: ink.input, shape: 'circle' },
  { name: 'wrong at σ 2 to 8, churn below 2', ys: [0.0872, 0.0667, 0.0502, 0.0331, 0.0266], c: ink.linear, shape: 'diamond' },
  { name: 'wrong at σ 0.1 to 0.4, churn everywhere', ys: [0.0889, 0.0956, 0.1161, 0.131, 0.1442], c: ink.bad, shape: 'cross' },
  { name: 'nothing wrong, 16 steps', ys: [0.0244, 0.0325, 0.0464, 0.0534, 0.0534], c: ink.param, shape: 'triangle' },
];
export function ChurnFigure() {
  return <Figure id="se-churn">
    <Canvas label="Distance to the data against the amount of churn, 0 to 20, for four cases. With a start that is too low the distance falls from 0.054 to 0.003. With a denoiser that is wrong only at σ from 2 to 8 and churn below that it falls from 0.087 to 0.027. With a denoiser wrong at σ from 0.1 to 0.4 it rises from 0.089 to 0.144. With an exact denoiser and only 16 steps it rises from 0.024 to 0.053." height={204} max={360}>
      {E => { const left = 38, right = E - 12, top = 24, bottom = 168, px = v => left + 6 + v / 20 * (right - left - 12), py = v => bottom - v / 0.15 * (bottom - top);
        return <g><T x={2} y={11} a="start" c={ink.text}>W1 distance to the data</T>
          {[0, 0.05, 0.1, 0.15].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          {amounts.map(v => <T key={v} x={px(v)} y={bottom + 13} c={ink.muted}>{String(v)}</T>)}
          <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>churn</T>
          {churn.map(k => <g key={k.name}><L plain c={k.c} sw={1.8} p={k.ys.map((v, i) => [px(amounts[i]), py(v)])} />{k.ys.map((v, i) => <Mark key={i} x={px(amounts[i])} y={py(v)} shape={k.shape} c={k.c} size={3.2} />)}</g>)}
        </g>; }}
    </Canvas>
    <Key items={churn.map(({ name, c, shape }) => ({ name, c, shape }))} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8 */

const gCalls = [7, 11, 15, 19, 31, 63, 127];
const guide = {
  1: { euler: [0.0703, 0.0443, 0.0329, 0.0263, 0.0163, 0.0081, 0.004], heun: [0.3694, 0.2009, 0.0775, 0.0476, 0.0152, 0.0033, 0.0008], '2S': [0.0789, 0.0335, 0.0229, 0.015, 0.0063, 0.0016, 0.0004], '2M': [0.0033, 0.0205, 0.0164, 0.011, 0.0038, 0.0008, 0.0002] },
  7.5: { euler: [0.1715, 0.0573, 0.0353, 0.0273, 0.0162, 0.0078, 0.0039], heun: [19.8265, 5.6566, 1.344, 0.3087, 0.052, 0.0065, 0.0012], '2S': [0.1263, 0.0477, 0.0318, 0.0317, 0.0163, 0.0042, 0.001], '2M': [1.3395, 0.4076, 0.125, 0.0571, 0.0142, 0.0026, 0.0006] },
};
export function GuidanceFigure() {
  const ys = [0.0001, 0.001, 0.01, 0.1, 1, 10, 100];
  const curves = w => Object.entries(guide[w]).map(([k, v]) => ({ xs: gCalls, ys: v, ...solverStyle[k] }));
  return <Figure id="se-guidance">
    <Canvas label="Two log-log plots of solver error against model calls from 7 to 127. At guidance scale 1 all four solvers stay below 0.4 and 2M is lowest throughout. At scale 7.5 the errors at 7 calls spread from 0.13 for 2S and 0.17 for Euler to 1.3 for 2M and 20 for Heun; 2M passes below Euler only at 31 calls and Heun at 63." height={392} max={360}>
      {E => <g><LogPlot E={E} h={194} xs={gCalls} ys={ys} xName="model calls per sample" title="scale 1: solver error" curves={curves(1)} />
        <LogPlot E={E} y0={198} h={194} xs={gCalls} ys={ys} xName="model calls per sample" title="scale 7.5: solver error" curves={curves(7.5)} /></g>}
    </Canvas>
    <Key items={solverKey} />
  </Figure>;
}
