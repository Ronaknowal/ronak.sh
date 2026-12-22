import { useMemo } from 'react';
import { C, Canvas, Figure, L, R, T, ink, num } from './FmShared.jsx';
import { dataDensity, drawData, drawNoise, flowPath, rectifiedEnd, velocity } from '../../../data/flow-matching-models.js';

/* Static drawings of the flow-matching lesson. Time runs from t = 0 (noise, left) to t = 1
 * (data, right) in every drawing. Densities and the flow are exact for the two-bump data; the
 * hand example's numbers are those printed by pair_lines_1d.py. */

const gauss = x => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
const steps = (lo, hi, n = 161) => Array.from({ length: n }, (_, i) => lo + (hi - lo) * i / (n - 1));

/** The (t, x) plane: t across from `left` to `right`, x up the page from lo to hi. Draws the noise
 * density sideways to the left of t = 0 and the data density to the right of t = 1. */
function Plane({ left, right, top, bottom, lo, hi, side = 30, children, densities = true }) {
  const px = t => left + t * (right - left);
  const py = x => top + (hi - Math.max(lo, Math.min(hi, x))) / (hi - lo) * (bottom - top);
  const xs = steps(lo, hi);
  const peak = 2.3;
  return <g>
    {densities && <L plain close c={ink.noise} fill={ink.noise} o={0.18} sw={1.4} p={[[px(0), py(lo)], ...xs.map(x => [px(0) - gauss(x) / 0.4 * side, py(x)]), [px(0), py(hi)]]} />}
    {densities && <L plain close c={ink.input} fill={ink.input} o={0.18} sw={1.4} p={[[px(1), py(lo)], ...xs.map(x => [px(1) + Math.min(1, dataDensity(x) / peak) * side, py(x)]), [px(1), py(hi)]]} />}
    <L plain c={ink.axis} sw={1} p={[[px(0), top], [px(0), bottom]]} />
    <L plain c={ink.axis} sw={1} p={[[px(1), top], [px(1), bottom]]} />
    {children(px, py)}
  </g>;
}

/* ------------------------------------------------------------ section 1: straight paths from noise to data */

export function PairPathsFigure() {
  const pairs = useMemo(() => { const z = drawNoise(26, 21), x = drawData(26, 22); return z.map((a, i) => [a, x[i]]); }, []);
  const lo = -2.6, hi = 2.6;
  return <Figure id="fm-pairs">
    <Canvas label="Two panels of the plane of time and value, one above the other. Time t runs across from 0 at the left edge to 1 at the right edge; the value runs up the page from −2.6 to 2.6. Upper panel: one pair traced by hand. A white straight line starts at the noise draw z = −0.6 at t = 0 and ends at the data point x = 0.9 at t = 1. A dot on it at t = 0.25 sits at x_t = −0.225, and an amber arrow along it is labelled with its constant velocity x − z = 1.5. Lower panel: the density of the noise, a standard normal, is drawn sideways in pink to the left of t = 0, and the two-bump data density in cyan to the right of t = 1. Twenty-six grey straight lines each join one noise draw at t = 0 to one data point at t = 1; many of them cross."
      height={136 + 178} max={360}>
      {E => { const left = 40, right = E - 40;
        return <g>
          <T x={0} y={12} a="start" c={ink.text}>one pair</T>
          <Plane left={left} right={right} top={22} bottom={112} lo={lo} hi={hi} densities={false}>
            {(px, py) => <g>
              <L plain c={ink.text} sw={2} p={[[px(0), py(-0.6)], [px(1), py(0.9)]]} />
              <L c={ink.param} sw={2.2} p={[[px(0.5), py(0.15) - 12], [px(0.78), py(0.57) - 12]]} />
              <C x={px(0)} y={py(-0.6)} r={3} c={ink.noise} fill={ink.noise} />
              <C x={px(1)} y={py(0.9)} r={3} c={ink.input} fill={ink.input} />
              <C x={px(0.25)} y={py(-0.225)} r={3} c={ink.text} fill={ink.text} />
              <T x={px(0.25)} y={py(-0.225) + 17} c={ink.text}>xₜ = −0.225</T>
              <T x={px(0.6)} y={py(0.3) - 24} a="end" c={ink.param}>x − z = 1.5</T>
              <T x={px(0) - 5} y={py(-0.6) + 3.6} a="end" c={ink.noise}>−0.6</T>
              <T x={px(1) + 5} y={py(0.9) + 3.6} a="start" c={ink.input}>0.9</T>
              <T x={px(0)} y={126} c={ink.muted}>t = 0</T>
              <T x={px(0.25)} y={126} c={ink.muted}>0.25</T>
              <T x={px(1)} y={126} c={ink.muted}>t = 1</T>
              <L plain c={ink.axis} sw={1} p={[[px(0.25), 109], [px(0.25), 115]]} />
            </g>}
          </Plane>
          <T x={4} y={150} a="start" c={ink.noise}>noise z</T>
          <T x={E - 4} y={150} a="end" c={ink.input}>data x</T>
          <T x={E / 2} y={150} c={ink.text}>26 pairs</T>
          <Plane left={left} right={right} top={160} bottom={296} lo={lo} hi={hi} side={32}>
            {(px, py) => <g>
              {pairs.map(([a, b], i) => <L key={i} plain c={ink.pair} sw={1} p={[[px(0), py(a)], [px(1), py(b)]]} />)}
              <T x={px(0)} y={310} c={ink.muted}>t = 0</T>
              <T x={px(1)} y={310} c={ink.muted}>t = 1</T>
            </g>}
          </Plane>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 1: three ways of counting time */

const conventions = [
  { name: 'this lesson (flow matching)', from: 't = 0', to: 't = 1' },
  { name: 'DDPM and score-based lessons', from: 't = 1 (step 1,000)', to: 't = 0' },
  { name: 'diffusers, Stable Diffusion 3', from: 'σ = 1', to: 'σ = 0' },
];

export function ConventionFigure() {
  return <Figure id="fm-time">
    <Canvas label="Three rows, each an arrow from noise at the left to data at the right, the direction in which a sample is generated. Row one, this lesson, flow matching and rectified flow: generation runs from t = 0 at the noise to t = 1 at the data. Row two, the DDPM and score-based lessons: from t = 1, or step 1,000, at the noise to t = 0 at the data. Row three, the diffusers library and Stable Diffusion 3: from σ = 1 at the noise to σ = 0 at the data."
      height={3 * 54 + 2} max={340}>
      {E => <g>{conventions.map((row, i) => { const y = 14 + i * 54;
        return <g key={row.name}>
          <T x={0} y={y} a="start" c={ink.text}>{row.name}</T>
          <C x={5} y={y + 16} r={4} c={ink.noise} fill={ink.noise} />
          <C x={E - 5} y={y + 16} r={4} c={ink.input} fill={ink.input} />
          <L c={ink.line} sw={1.6} p={[[12, y + 16], [E - 12, y + 16]]} />
          <T x={2} y={y + 33} a="start" c={ink.noise}>{`noise, ${row.from}`}</T>
          <T x={E - 2} y={y + 33} a="end" c={ink.input}>{`data, ${row.to}`}</T>
        </g>; })}</g>}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: paths that cross at one point */

export const crossing = {
  t: 0.5, point: -0.2,
  xs: [-1.15, -1.0, -0.85, 0.6, 0.8, 1.0],
  shares: [0.191, 0.211, 0.228, 0.153, 0.123, 0.095],
  average: -0.2778,
};

export function CrossingFigure() {
  const { t, point, xs, shares, average } = crossing;
  const zs = xs.map(x => (point - t * x) / (1 - t));
  const lo = -1.8, hi = 1.8;
  return <Figure id="fm-cross">
    <Canvas label={`Upper panel: the plane of time and value. Six straight pair paths all pass through one point, value −0.2 at time t = 0.5. Three, in orange, run from noise draws 0.75, 0.6 and 0.45 at t = 0 down to the data points −1.15, −1.0 and −0.85 in the left bump; three, in teal, run from −1.0, −1.2 and −1.4 up to 0.6, 0.8 and 1.0 in the right bump. Lower panel: a velocity axis from −2.5 to 2.5. Each path's velocity x − z is a stem, as tall as the share of pairs that would pass through the point along that path: −1.9, −1.6 and −1.3 for the orange paths, 1.6, 2.0 and 2.4 for the teal ones. An amber marker at −0.278 is their weighted average, a velocity that none of the six paths has.`}
      height={150 + 130} max={340}>
      {E => { const left = 14, right = E - 14, top = 20, bottom = 130;
        const vx = v => left + (v + 2.5) / 5 * (right - left), base = 230, tall = 220;
        return <g>
          <Plane left={left} right={right} top={top} bottom={bottom} lo={lo} hi={hi} densities={false}>
            {(px, py) => <g>
              {xs.map((x, i) => <L key={x} plain c={x < 0 ? ink.left : ink.right} sw={1.6} p={[[px(0), py(zs[i])], [px(1), py(x)]]} />)}
              <C x={px(t)} y={py(point)} r={3.4} c={ink.text} fill={ink.text} />
              <T x={px(t)} y={py(point) - 22} c={ink.text}>−0.2 at t = 0.5</T>
              <T x={px(0)} y={bottom + 14} a="start" c={ink.muted}>t = 0, noise</T>
              <T x={px(1)} y={bottom + 14} a="end" c={ink.muted}>t = 1, data</T>
            </g>}
          </Plane>
          <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
          {[-2, -1, 0, 1, 2].map(v => <T key={v} x={vx(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
          {xs.map((x, i) => <g key={x}>
            <L plain c={x < 0 ? ink.left : ink.right} sw={3} p={[[vx(x - zs[i]), base], [vx(x - zs[i]), base - shares[i] * tall]]} />
          </g>)}
          <L plain c={ink.param} sw={2.4} p={[[vx(average), base + 2], [vx(average), base - 58]]} />
          <T x={vx(average)} y={base - 64} c={ink.param}>average −0.278</T>
          <T x={left} y={base + 27} a="start" c={ink.left}>to left bump</T>
          <T x={right} y={base + 27} a="end" c={ink.right}>to right bump</T>
          <T x={(left + right) / 2} y={base + 41} c={ink.muted}>velocity x − z</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 3: what is trained and what is run */

export function PipelineFigure() {
  return <Figure id="fm-pipeline">
    <Canvas label="The two jobs of a flow-matching model, with one training example traced. Training, left column, top to bottom: a noise draw z = −0.6, a data point x = 0.9 and a time t = 0.25 give the point on their straight path, x_t = 0.75 × (−0.6) + 0.25 × 0.9 = −0.225. The network v-theta reads x_t and t and outputs a velocity; the loss compares it with the pair's velocity x − z = 1.5. Sampling, right column: a start is drawn from N(0, 1) at t = 0; an Euler step reads the same network's velocity at the current point and time and moves the point a little towards t = 1, and repeats until t = 1, where the point is a new sample."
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
          {box(0, 22, 'z = −0.6, x = 0.9', ink.input, 't = 0.25')}
          {down(0, 56, 74)}
          {box(0, 76, 'straight path', ink.pair, '(1 − t) z + t x')}
          {down(0, 110, 128)}
          {box(0, 130, 'network vθ', ink.param, 'xₜ = −0.225')}
          <T x={cw / 2} y={182} c={ink.param}>target x − z</T>
          <T x={cw / 2} y={196} c={ink.param}>= 1.5</T>
          {box(xr, 22, 'start at t = 0', ink.noise, 'from N(0, 1)')}
          {down(xr, 56, 74)}
          {box(xr, 76, 'Euler step', ink.computed, 'repeat to t = 1')}
          {down(xr, 110, 128)}
          {box(xr, 130, 'end at t = 1', ink.computed, 'a new sample')}
          <L c={ink.param} sw={1.6} dash="4 3" head={5} p={[[cw, 147], [cw + 9, 147], [cw + 9, 93], [xr, 93]]} />
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: pairs, flow, rectified pairs */

const panels = [
  { key: 'pairs', title: 'independent pairs: crossing' },
  { key: 'flow', title: 'their flow: curved, not crossing' },
  { key: 'rect', title: 'rectified: straight, no crossing' },
];

export function RectifyFigure() {
  const lo = -2.1, hi = 2.1;
  const { starts, ends, flows } = useMemo(() => {
    const z = drawNoise(18, 31), x = drawData(18, 32);
    return { starts: z, ends: x, flows: z.map(a => flowPath(velocity, a, 200)) };
  }, []);
  return <Figure id="fm-rectify">
    <Canvas label="Three panels, one above the other, each the plane of time and value with noise at t = 0 on the left and the two-bump data at t = 1 on the right, and the same eighteen noise draws at the left. Upper: independent pairs, each noise draw joined by a straight line to a randomly chosen data point; many lines cross. Middle: the flow trained on those pairs, drawn from the same eighteen starts; the paths are curved and never cross, and the lowest starts go to the left bump. Lower: rectified pairs, each start joined by a straight line to the point the flow carried it to; the lines are straight and never cross. Paths ending in the left bump are orange, paths ending in the right bump teal."
      height={3 * 136 + 8} max={340}>
      {E => { const left = 34, right = E - 34;
        return <g>{panels.map((panel, i) => { const top = 20 + i * 136, bottom = top + 104;
          return <g key={panel.key}>
            <T x={0} y={top - 7} a="start" c={ink.text}>{panel.title}</T>
            <Plane left={left} right={right} top={top} bottom={bottom} lo={lo} hi={hi} side={26}>
              {(px, py) => <g>
                {starts.map((z, k) => {
                  if (panel.key === 'flow') { const p = flows[k], end = p[p.length - 1][1];
                    return <L key={k} plain c={end < 0 ? ink.left : ink.right} sw={1.3} p={p.map(([t, x]) => [px(t), py(x)])} />; }
                  const end = panel.key === 'pairs' ? ends[k] : rectifiedEnd(z);
                  return <L key={k} plain c={end < 0 ? ink.left : ink.right} sw={1.3} p={[[px(0), py(z)], [px(1), py(end)]]} />;
                })}
              </g>}
            </Plane>
          </g>; })}</g>; }}
    </Canvas>
  </Figure>;
}
