import { useMemo } from 'react';
import { C, Canvas, Figure, L, R, T, Tc, ink, num } from './ScShared.jsx';
import { blurredParts, dataDensity, density, flowPath, mixDensity, normalQuantile, parts, rng, scoreOf, vp } from '../../../data/score-sde-models.js';

/* Static drawings of the score-based models lesson. Densities and scores are exact for the
 * two-bump data; the hand example's numbers are those printed by the lesson's programmes. */

const curve = (f, lo, hi, n = 241) => Array.from({ length: n }, (_, i) => { const x = lo + (hi - lo) * i / (n - 1); return [x, f(x)]; });

/* ------------------------------------------------------------ section 1: density and score */

const scoreRows = [
  { name: 'data', sigma: 0, clip: 15, ticks: [-15, 0, 15] },
  { name: 'data + noise, σ = 0.5', sigma: 0.5, clip: 4, ticks: [-4, 0, 4] },
];

export function ScoreFigure() {
  const lo = -2.5, hi = 2.5;
  return <Figure id="sc-score">
    <Canvas label="Two panels, one above the other. Upper: the density of the data, two bumps near −1 and 0.8, shaded cyan, and under it its score, the slope of the log-density, in amber, cut off at ±15. Inside each bump the score is a steep falling line through zero at the bump's centre; between the bumps it jumps from strongly negative to strongly positive at about −0.32, where the pulls of the two bumps cancel. Lower: the same data with noise of standard deviation 0.5 added. The bumps are wider and overlap, and the score, cut off at ±4, is a gentle curve that crosses zero three times."
      height={2 * 162 + 12} max={340}>
      {E => { const left = 34, right = E - 6, px = x => left + (x - lo) / (hi - lo) * (right - left);
        return <g>{scoreRows.map((row, i) => {
          const top = 14 + i * 162, base = top + 46, mid = top + 102, half = 32;
          const p = blurredParts(row.sigma), f = scoreOf(p);
          const dens = curve(x => mixDensity(p, x), lo, hi);
          const peak = Math.max(...dens.map(d => d[1]));
          const sc = curve(f, lo, hi, 501).map(([x, s]) => [px(x), mid - Math.max(-row.clip, Math.min(row.clip, s)) / row.clip * half]);
          const cut = row.sigma === 0 ? -0.3195 : null;
          return <g key={row.name}>
            <T x={left} y={top} a="start" c={ink.text} b>{row.name}</T>
            <L plain close c={ink.input} fill={ink.input} o={0.2} sw={1.6} p={[[px(lo), base], ...dens.map(([x, d]) => [px(x), base - d / peak * 34]), [px(hi), base]]} />
            <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
            <T x={left - 4} y={base - 14} a="end" c={ink.input}>p</T>
            <L plain c={ink.axis} sw={1} dash="2 3" p={[[left, mid], [right, mid]]} />
            <L plain c={ink.axis} sw={1} p={[[left, mid - half], [left, mid + half]]} />
            {row.ticks.map(v => <T key={v} x={left - 4} y={mid - v / row.clip * half + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
            <L plain c={ink.param} sw={2} p={sc} />
            {cut !== null && <g><L plain c={ink.text} sw={1.2} dash="3 3" p={[[px(cut), mid - half], [px(cut), mid + half]]} />
              <Tc x={px(cut) + 4} y={mid + half + 12} a="start" hi={E - 2} c={ink.text}>score 0 at −0.32</Tc></g>}
            {i === 1 && [-2, 0, 2].map(v => <T key={v} x={px(v)} y={mid + half + 14} c={ink.muted}>{num(v)}</T>)}
            <T x={right} y={mid - half - 5} a="end" c={ink.param}>{`score, cut at ±${row.clip}`}</T>
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: denoising score matching by hand */

const dsm = { points: [-1.05, -0.9, 0.65, 0.8, 0.95], noisy: -0.2, sigma: 0.5 };
dsm.weights = (() => { const w = dsm.points.map(x => Math.exp(-0.5 * (dsm.noisy - x) ** 2 / dsm.sigma ** 2)); const s = w.reduce((a, b) => a + b, 0); return w.map(v => v / s); })();
dsm.targets = dsm.points.map(x => (x - dsm.noisy) / dsm.sigma ** 2);
dsm.average = dsm.weights.reduce((a, w, i) => a + w * dsm.targets[i], 0);

export function DsmFigure() {
  const lo = -1.3, hi = 1.2;
  return <Figure id="sc-dsm">
    <Canvas label={`Denoising score matching for one noisy point. Five data points sit on a number line at −1.05, −0.9, 0.65, 0.8 and 0.95. A noisy point at −0.2 could have come from any of them with noise of standard deviation 0.5. Each possible origin gives a target (x − x̃)/σ²: −3.4, −2.8, 3.4, 4.0 and 4.6, drawn as arrows whose thickness shows how likely that origin is: 0.22, 0.36, 0.22, 0.13 and 0.07. The best single answer, the weighted average of the targets, is ${num(dsm.average, 3)}: a short amber arrow pointing left.`}
      height={182} max={340}>
      {E => { const left = 8, right = E - 8, px = x => left + (x - lo) / (hi - lo) * (right - left);
        const line = 150, unit = (right - left) / 12;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, line], [right, line]]} />
          {[-1, 0, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), line], [px(v), line + 4]]} /><T x={px(v)} y={line + 16} c={ink.muted}>{num(v)}</T></g>)}
          {dsm.points.map(x => <C key={x} x={px(x)} y={line} r={3} c={ink.input} fill={ink.input} />)}
          <C x={px(dsm.noisy)} y={line} r={3.4} c={ink.computed} fill={ink.computed} />
          <Tc x={px(dsm.noisy)} y={line - 10} hi={E - 2} c={ink.computed}>x̃ = −0.2</Tc>
          {dsm.points.map((x, i) => { const y = 14 + i * 20, end = px(dsm.noisy) + dsm.targets[i] * unit / 2;
            return <g key={`a${x}`}>
              <L c={ink.neutral} sw={0.8 + 6 * dsm.weights[i]} head={6} p={[[px(dsm.noisy), y], [end, y]]} />
              <Tc x={dsm.targets[i] < 0 ? px(dsm.noisy) + 6 : end + 6} y={y + 3.6} a="start" hi={E - 2} c={ink.neutral}>{`${num(dsm.targets[i], 1)}, p ${num(dsm.weights[i], 2)}`}</Tc>
            </g>; })}
          <L c={ink.param} sw={2.6} head={6} p={[[px(dsm.noisy), 118], [px(dsm.noisy) + dsm.average * unit / 2 - 1, 118]]} />
          <Tc x={px(dsm.noisy) + 10} y={122} a="start" hi={E - 2} c={ink.param}>{`average ${num(dsm.average, 3)}`}</Tc>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ sections 5 and 7: the density over time */

const lo = -3, hi = 3;

/** p_t(x) of the VP SDE as a shaded field: time across (t = 0 at the left), x up. */
function Field({ left, right, top, bottom, sde }) {
  const cols = 48, rows = 72, cells = [];
  for (let i = 0; i < cols; i += 1) {
    const t = (i + 0.5) / cols, column = Array.from({ length: rows }, (_, j) => density(sde, hi - (j + 0.5) / rows * (hi - lo), t));
    const top2 = Math.max(...column);
    column.forEach((d, j) => cells.push([i, j, Math.sqrt(d / top2)]));
  }
  const w = (right - left) / cols, h = (bottom - top) / rows;
  /* opaque cells, the cyan mixed into the page colour, so that overlapping edges leave no lattice */
  const mix = o => { const a = 0.5 * o, from = [10, 10, 10], to = [125, 213, 233]; return `rgb(${from.map((f, k) => Math.round(f + a * (to[k] - f))).join(',')})`; };
  return <g>{cells.map(([i, j, o]) => (o > 0.04 ? <R key={`${i}:${j}`} x={left + i * w} y={top + j * h} w={w + 0.6} h={h + 0.6} r={0} sw={0} c="none" fill={mix(o)} /> : null))}</g>;
}

function TimeAxes({ left, right, top, bottom, px, py }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
    {[-2, 0, 2].map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
    {[0, 0.5, 1].map(v => <T key={v} x={px(v)} y={bottom + 14} c={ink.muted} a={v === 1 ? 'end' : v === 0 ? 'start' : 'middle'}>{num(v)}</T>)}
    <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>time t</T>
  </g>;
}

/** Forward VP SDE paths by Euler-Maruyama from fixed data points (seeded). */
function forwardPaths(sde, starts, steps = 200, seed = 4) {
  const g = rng(seed);
  return starts.map(x0 => { let x = x0; const out = [[0, x]];
    for (let k = 0; k < steps; k += 1) { const t = k / steps, h = 1 / steps; x += sde.f(x, t) * h + sde.g(t) * Math.sqrt(h) * g.gauss(); out.push([t + h, x]); }
    return out; });
}

/** Reverse SDE path from x(1) with the exact score (seeded), as [[t, x], ...]. */
function reversePath(sde, x1, steps = 400, seed = 9) {
  const g = rng(seed);
  let x = x1; const out = [[1, x]];
  for (let k = 0; k < steps; k += 1) {
    const t = 1 - k / steps, h = 1 / steps, s = scoreOf(parts(sde, t))(x);
    x -= (sde.f(x, t) - sde.g(t) ** 2 * s) * h;
    if (k < steps - 1) x += sde.g(t) * Math.sqrt(h) * g.gauss();
    out.push([t - h, x]);
  }
  return out;
}

export function SdePictureFigure() {
  const sde = useMemo(() => vp(), []);
  const paths = useMemo(() => forwardPaths(sde, [-1.08, -0.93, 0.62, 0.85, 1.02]), [sde]);
  const back = useMemo(() => [reversePath(sde, 1.2, 400, 9), reversePath(sde, -0.4, 400, 21)], [sde]);
  return <Figure id="sc-sde-picture">
    <Canvas label="The VP SDE drawn over time. Time runs from 0 at the left to 1 at the right; the value x runs up the page from −3 to 3. The cyan shading is the density of x(t): two bands at the left, near −1 and 0.8, which widen, drift towards zero and merge into one band by about t = 0.2 and become the standard normal. Five violet forward paths start on the data at the left and wander into the noise. Two amber paths run the other way, from the right edge back to the data, as the reverse-time SDE draws them with the exact score."
      height={210} max={360}>
      {E => { const left = 30, right = E - 8, top = 36, bottom = 172;
        const px = t => left + t * (right - left), py = x => top + (hi - Math.max(lo, Math.min(hi, x))) / (hi - lo) * (bottom - top);
        return <g>
          <Field left={left} right={right} top={top} bottom={bottom} sde={sde} />
          <TimeAxes left={left} right={right} top={top} bottom={bottom} px={px} py={py} />
          {paths.map((p, i) => <L key={i} plain c={ink.computed} sw={1.2} p={p.map(([t, x]) => [px(t), py(x)])} />)}
          {back.map((p, i) => <L key={`b${i}`} plain c={ink.param} sw={1.6} p={p.map(([t, x]) => [px(t), py(x)])} />)}
          <T x={left} y={12} a="start" c={ink.computed}>forward SDE: data → noise</T>
          <T x={left} y={26} a="start" c={ink.param}>reverse SDE: noise → data</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

const quantiles = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95];

export function FlowFigure() {
  const sde = useMemo(() => vp(), []);
  const flows = useMemo(() => quantiles.map(u => flowPath(sde, normalQuantile(u), 400)), [sde]);
  const noisy = useMemo(() => reversePath(sde, normalQuantile(0.35), 400, 33), [sde]);
  return <Figure id="sc-flow">
    <Canvas label="The same shaded density of the VP SDE over time. Seven blue curves are probability-flow ODE trajectories, started at the right at the 5, 20, 35, 50, 65, 80 and 95 per cent points of the standard normal and followed back to t = 0. They never cross. The lowest three end in the left bump, the 35 per cent curve at its upper edge near −0.64, and the other four in the right bump. One rough violet path is the reverse SDE from the same start as the 35 per cent curve; it wanders and ends elsewhere."
      height={196} max={360}>
      {E => { const left = 30, right = E - 54, top = 22, bottom = 158;
        const px = t => left + t * (right - left), py = x => top + (hi - Math.max(lo, Math.min(hi, x))) / (hi - lo) * (bottom - top);
        return <g>
          <Field left={left} right={right} top={top} bottom={bottom} sde={sde} />
          <TimeAxes left={left} right={right} top={top} bottom={bottom} px={px} py={py} />
          <L plain c={ink.computed} sw={1.1} p={noisy.map(([t, x]) => [px(t), py(x)])} />
          {flows.map((p, i) => <L key={i} plain c={ink.linear} sw={1.8} p={p.map(([t, x]) => [px(t), py(x)])} />)}
          {quantiles.map((u, i) => (i % 2 === 0 ? <T key={u} x={right + 4} y={py(flows[i][0][1]) + 3.6} a="start" c={ink.linear}>{`${Math.round(u * 100)}%`}</T> : null))}
          <T x={left} y={12} a="start" c={ink.linear}>flow ODE, from noise back to data</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: what is trained and what is run */

const trace = { x0: 0.8, t: 0.5, scale: 0.2812, std: 0.9597, z: -1, xt: -0.7347, target: 1.0420 };

export function PipelineFigure() {
  return <Figure id="sc-pipeline">
    <Canvas label={`The two jobs of a score-based model, with one training example traced. Training, left column, top to bottom: a data point x(0) = 0.8 and a time t = 0.5 enter the forward kernel of the VP SDE, which multiplies the point by 0.281 and adds 0.96 × z with z = −1, giving x(t) = −0.735. The network s-theta reads x(t) and t and outputs a score; the loss compares it with the target −z / dₜ = −z / 0.96 = 1.042. Sampling, right column: x(1) is drawn from N(0, 1); a solver step reads the same network's score at the current x and t and moves x a little towards t = 0, and repeats until t = 0, where x(0) is a new sample.`}
      height={214} max={300}>
      {E => { const cw = (E - 18) / 2, xr = cw + 18;
        const box = (x, y, label, c, sub) => <g key={label}>
          <R x={x} y={y} w={cw} h={34} c={c} />
          <T x={x + cw / 2} y={y + 15} c={c}>{label}</T>
          {sub && <T x={x + cw / 2} y={y + 28} c={ink.muted}>{sub}</T>}
        </g>;
        const down = (x, y1, y2) => <L c={ink.line} sw={1.4} p={[[x + cw / 2, y1], [x + cw / 2, y2]]} />;
        return <g>
          <T x={0} y={12} a="start" c={ink.text} b>training</T>
          <T x={xr} y={12} a="start" c={ink.text} b>sampling</T>
          {box(0, 22, 'x(0) = 0.8', ink.input, 't = 0.5')}
          {down(0, 56, 74)}
          {box(0, 76, 'kernel', ink.noise, '×0.281, +0.96 z')}
          {down(0, 110, 128)}
          {box(0, 130, 'network sθ', ink.param, 'x(t) = −0.735')}
          <T x={cw / 2} y={182} c={ink.param}>target −z / dₜ</T>
          <T x={cw / 2} y={196} c={ink.param}>{`= ${num(trace.target, 3)}`}</T>
          {box(xr, 22, 'x(1)', ink.computed, 'from N(0, 1)')}
          {down(xr, 56, 74)}
          {box(xr, 76, 'solver step', ink.computed, 'repeat to t = 0')}
          {down(xr, 110, 128)}
          {box(xr, 130, 'x(0)', ink.computed, 'a new sample')}
          <L c={ink.param} sw={1.6} dash="4 3" head={5} p={[[cw, 147], [cw + 9, 147], [cw + 9, 93], [xr, 93]]} />
        </g>; }}
    </Canvas>
  </Figure>;
}
