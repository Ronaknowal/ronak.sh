import { useMemo } from 'react';
import { C, Canvas, Figure, L, T, ink, num } from './CmShared.jsx';
import { SIGMA_MAX, SIGMA_MIN, cOut, cSkip, dataDensity, denoiser, eulerStep, exactMap, karras, trajectory } from '../../../data/consistency-models.js';

/* Static drawings of the consistency-models lesson. Every number on them is computed from the
 * exact two-bump model in consistency-models.js, the same model the programmes use. */

const LN_MIN = Math.log(SIGMA_MIN), LN_MAX = Math.log(SIGMA_MAX);
const levels = Array.from({ length: 81 }, (_, i) => Math.exp(LN_MIN + (LN_MAX - LN_MIN) * i / 80));
/** The value drawn: x scaled to the DDIM lesson's x_t = x / sqrt(1 + sigma^2), so every level fits. */
const scaled = (x, s) => x / Math.sqrt(1 + s * s);
/** Points of a smooth curve from a to b bent towards `pull`, ending `gap` units short of b so that
 * an arrowhead stops before the mark it points at. */
const bend = (a, pull, b, gap = 4.5, n = 24) => {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * pull[0] + t * t * b[0], u * u * a[1] + 2 * u * t * pull[1] + t * t * b[1]]; });
  const last = pts[n], prev = pts[n - 2], d = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1;
  pts[n] = [last[0] - gap * (last[0] - prev[0]) / d, last[1] - gap * (last[1] - prev[1]) / d];
  return pts;
};
/** A label with a subscript, drawn lower at the same size (smaller text would fall under 12 px). */
const Sub = ({ base, sub }) => <>{base}<tspan dy="0.3em">{sub}</tspan></>;

const sigmaTicks = [[0.002, '0.002'], [0.1, '0.1'], [1, '1'], [10, '10'], [80, '80']];

/** Log-sigma axis along the bottom and a value axis on the left. */
function Axes({ left, right, top, bottom, px, py, yTicks }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
    <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom]]} />
    {sigmaTicks.map(([s, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[px(s), bottom], [px(s), bottom + 3]]} />
      <T x={px(s)} y={bottom + 14} c={ink.muted}>{text}</T></g>)}
    {yTicks.map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
    <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>noise level σ (log scale)</T>
  </g>;
}

/** The data density as a cyan profile hanging left of the axis at sigma_min. */
function DataEdge({ left, py, lo, hi }) {
  const pts = Array.from({ length: 121 }, (_, i) => { const x = lo + (hi - lo) * i / 120; return [left - 2 - Math.min(18, 5.4 * dataDensity(x)), py(x)]; });
  return <L plain c={ink.input} sw={1.5} fill={ink.input} o={0.25} close p={[[left - 2, py(lo)], ...pts, [left - 2, py(hi)]]} />;
}

/* ------------------------------------------------------------ section 1: trajectories and the consistency function */

const quantiles = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.7, 0.85, 0.95];
const marked = { u: 0.7, at: [20, 2, 0.3] };

export function TrajectoryFigure() {
  const paths = useMemo(() => quantiles.map(u => trajectory(u, levels)), []);
  const markedPath = useMemo(() => trajectory(marked.u, marked.at), []);
  const end = paths[quantiles.indexOf(marked.u)][0];
  return <Figure id="cm-trajectories">
    <Canvas label={`Nine blue probability-flow ODE trajectories of the two-bump data, drawn with the noise level σ on a log scale across the page, from 0.002 at the left to 80 at the right, and the value scaled by 1 / √(1 + σ²) up the page so that every level fits. They start at the right at the 5 to 95 per cent points of the noise and run left to the data, whose density hangs in cyan beside the left axis: four end in the left bump, five in the right bump. On the trajectory that starts at the 70 per cent point, three amber points at σ = 20, 2 and 0.3 each have an amber arrow to the same end point, ${num(end, 3)}, at the left: the consistency function sends every point of one trajectory to that trajectory's end.`}
      height={200} max={360}>
      {E => { const left = 34, right = E - 8, top = 26, bottom = 158, lo = -1.9, hi = 1.9;
        const px = s => left + (Math.log(s) - LN_MIN) / (LN_MAX - LN_MIN) * (right - left);
        const py = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bottom - top);
        return <g>
          <DataEdge left={left} py={py} lo={lo} hi={hi} />
          <Axes left={left} right={right} top={top} bottom={bottom} px={px} py={py} yTicks={[-1.5, 0, 1.5]} />
          {paths.map((p, i) => <L key={i} plain c={ink.linear} sw={quantiles[i] === marked.u ? 2.2 : 1.3} p={p.map((x, j) => [px(levels[j]), py(scaled(x, levels[j]))])} />)}
          {marked.at.map((s, i) => { const x0 = px(s), y0 = py(scaled(markedPath[i], s)), x1 = px(SIGMA_MIN) + 6, y1 = py(end);
            return <g key={s}><L c={ink.param} sw={1.5} p={bend([x0, y0 - 4], [(x0 + x1) / 2, y1 - 30 - 8 * i], [x1 - 6, y1])} head={5} /><C x={x0} y={y0} r={3.2} c={ink.param} fill={ink.param} /></g>; })}
          <C x={px(SIGMA_MIN)} y={py(end)} r={3.4} c={ink.param} fill={ink.ground} sw={2} />
          <T x={left} y={12} a="start" c={ink.param}>f(x, σ) sends a path to its end</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: progressive distillation halves the steps */

export function ProgressiveFigure() {
  const rows = [['teacher: 8 steps', 1], ['student 1: 4 steps', 2], ['student 2: 2 steps', 4], ['student 3: 1 step', 8]];
  return <Figure id="cm-progressive">
    <Canvas label="Four rows, one per round of progressive distillation. Each row has the same nine noise levels as dots, from the largest noise at the right to the data at the left. The teacher's row joins neighbouring dots with eight small blue arcs, one sampler step each. The first student's row joins every second dot with four larger amber arcs: each of its steps is trained to land where two teacher steps land. The second student takes two steps and the third a single step from the right end to the left end."
      height={170} max={320}>
      {E => { const left = 12, right = E - 12, gap = 38;
        const px = i => right - i * (right - left) / 8;
        return <g>
          {rows.map(([name, span], r) => { const y = 34 + r * gap, c = r === 0 ? ink.linear : ink.param;
            return <g key={name}>
              <T x={left} y={y - 17} a="start" c={c}>{name}</T>
              {Array.from({ length: 8 / span }, (_, k) => { const a = px(k * span), b = px((k + 1) * span);
                return <L key={k} c={c} sw={1.6} head={4.5} p={bend([a - 2, y - 2], [(a + b) / 2, y - 4 - 2.2 * span], [b + 2, y - 2], 2.5)} />; })}
              {Array.from({ length: 9 }, (_, i) => <C key={i} x={px(i)} y={y} r={2.2} c={ink.neutral} fill={ink.neutral} sw={1} />)}
            </g>; })}
          <T x={left} y={162} a="start" c={ink.muted}>data</T>
          <T x={right} y={162} a="end" c={ink.muted}>noise</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: the parameterisation */

export function ParamFigure() {
  const grid = levels;
  return <Figure id="cm-param">
    <Canvas label="Two curves against the noise level σ on a log scale from 0.002 to 80. The amber curve cₛₖᵢₚ, the weight of the input, is exactly 1 at σ = 0.002 and stays near 1 for small σ, then falls through one half at about σ = 0.5 towards 0. The orange dashed curve cₒᵤₜ, the weight of the network's output, is exactly 0 at σ = 0.002 and rises to about 0.5 for large σ. At σ = 0.002 the consistency function is therefore the input itself, whatever the network outputs."
      height={176} max={340}>
      {E => { const left = 30, right = E - 10, top = 30, bottom = 134;
        const px = s => left + (Math.log(s) - LN_MIN) / (LN_MAX - LN_MIN) * (right - left);
        const py = v => top + (1 - v) * (bottom - top);
        return <g>
          <Axes left={left} right={right} top={top} bottom={bottom} px={px} py={py} yTicks={[0.5, 1]} />
          <L plain c={'#2b2824'} sw={1} p={[[left, py(0.5)], [right, py(0.5)]]} />
          <L plain c={ink.param} sw={2.2} p={grid.map(s => [px(s), py(cSkip(s))])} />
          <L plain c={ink.backward} sw={2.2} dash="6 3" p={grid.map(s => [px(s), py(cOut(s))])} />
          <T x={px(4)} y={py(0.14) - 2} a="start" c={ink.param}><Sub base="c" sub="skip" /></T>
          <T x={px(4)} y={py(0.5) - 8} a="start" c={ink.backward}><Sub base="c" sub="out" /></T>
          <T x={left} y={14} a="start" c={ink.text}>at σ = 0.002: output = input</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: one distillation step */

/** The traced example: grid of 18 levels, interval from level 7 to level 8 (counting from 1). */
export const cdTrace = (() => {
  const grid = karras(18), s1 = grid[6], s2 = grid[7]; // levels 7 and 8 of the 18-level grid
  const x0 = -0.9, z = 0.5, xHi = x0 + s2 * z;
  const d = denoiser(xHi, s2), xHat = eulerStep(xHi, s2, s1), xTrue = exactMap(xHi, s2, s1);
  return { s1, s2, x0, z, xHi, d, xHat, xTrue, endHi: exactMap(xHi, s2), endHat: exactMap(xHat, s1) };
})();

export function CdStepFigure() {
  const t = cdTrace;
  const sigmas = useMemo(() => levels.filter(s => s <= t.s2 + 1e-9).concat([t.s2]), [t.s2]);
  const pathHi = useMemo(() => sigmas.map(s => exactMap(t.xHi, t.s2, s)), [sigmas, t.xHi, t.s2]);
  const lowLevels = useMemo(() => levels.filter(s => s <= t.s1 + 1e-9).concat([t.s1]), [t.s1]);
  const pathHat = useMemo(() => lowLevels.map(s => exactMap(t.xHat, t.s1, s)), [lowLevels, t.xHat, t.s1]);
  return <Figure id="cm-cd-step">
    <Canvas label={`One consistency-distillation example on the same axes, enlarged to noise levels from 0.002 to about 14. A data point at −0.9 plus noise of size 1.088 times z = 0.5 gives the violet point x at σ = 1.088, value ${num(t.xHi, 3)}. A blue teacher step, one Euler step of the ODE, takes it down to σ = 0.585 at ${num(t.xHat, 3)}, where the exact ODE would have reached ${num(t.xTrue, 3)}. Two dashed curves follow the exact ODE from both points to the data, which is what a perfect consistency function would answer: the amber one, for the student's input, ends in the left bump at ${num(t.endHi, 3)}; the orange one, for the target network's input, ends in the right bump at ${num(t.endHat, 3)}.`}
      height={206} max={360}>
      {E => { const left = 40, right = E - 10, top = 30, bottom = 160, lo = -1.4, hi = 1.4;
        const lnLo = Math.log(SIGMA_MIN), lnHi = Math.log(14);
        const px = s => left + (Math.log(s) - lnLo) / (lnHi - lnLo) * (right - left);
        const py = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bottom - top);
        const pHi = [px(t.s2), py(scaled(t.xHi, t.s2))], pHat = [px(t.s1), py(scaled(t.xHat, t.s1))];
        const eHi = [px(SIGMA_MIN), py(t.endHi)], eHat = [px(SIGMA_MIN), py(t.endHat)];
        return <g>
          <DataEdge left={left} py={py} lo={lo} hi={hi} />
          <L plain c={ink.axis} sw={1} p={[[left, bottom], [right, bottom]]} />
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom]]} />
          {[[0.002, '0.002'], [0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10']].map(([s, text]) => <g key={text}><L plain c={ink.axis} sw={1} p={[[px(s), bottom], [px(s), bottom + 3]]} /><T x={px(s)} y={bottom + 14} c={ink.muted}>{text}</T></g>)}
          {[-0.5, 0, 0.5].map(v => <T key={v} x={left - 8} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>noise level σ (log scale)</T>
          <L c={ink.param} sw={1.6} dash="5 4" head={5.5} p={sigmas.map((s, i) => [px(s), py(scaled(pathHi[i], s))]).reverse()} />
          <L c={ink.backward} sw={1.6} dash="5 4" head={5.5} p={lowLevels.map((s, i) => [px(s), py(scaled(pathHat[i], s))]).reverse()} />
          <L c={ink.linear} sw={2} head={5} p={[pHi, [pHat[0] + 4, pHat[1] + 0.4]]} />
          <C x={pHi[0]} y={pHi[1]} r={3.4} c={ink.computed} fill={ink.computed} />
          <C x={pHat[0]} y={pHat[1]} r={3.4} c={ink.linear} fill={ink.linear} />
          <T x={pHi[0] + 6} y={pHi[1] + 4} a="start" c={ink.computed}><Sub base="x" sub="8" /></T>
          <T x={pHat[0]} y={pHat[1] - 11} a="start" c={ink.linear}>teacher step</T>
          <T x={left + 10} y={eHat[1] - 8} a="start" c={ink.backward}>{`path from teacher point: ${num(t.endHat, 3)}`}</T>
          <T x={left + 10} y={eHi[1] + 16} a="start" c={ink.param}>{`path from student input: ${num(t.endHi, 3)}`}</T>
          <T x={left} y={12} a="start" c={ink.text}>student and target must agree</T>
        </g>; }}
    </Canvas>
  </Figure>;
}
