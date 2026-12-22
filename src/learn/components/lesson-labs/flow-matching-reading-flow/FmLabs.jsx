import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Dot, L, Pixels, Plane, R, T, Waiting, ink, num, useSaved } from './FmShared.jsx';
import {
  dataDensity, drawData, drawNoise, drawPlane, euler, flowPath, histogram, normalQuantile, pairCost, pairVelocities, pairing,
  rectifiedEnd, rectifiedVelocity, ring, shareBelow, velocity, wasserstein,
} from '../../../data/flow-matching-models.js';

/* Labs of the flow-matching lesson. Every lab keeps its own state. The one-dimensional labs compute
 * everything live from the two-bump data with the exact velocity field; the pairing lab computes
 * its pairs live; the plane and digit labs read runs saved by fm_2d.py and fm_digits.py.
 * Time runs from t = 0 (noise) to t = 1 (data). */

const fmt = (v, d = 3) => num(v, d);
const pct = v => `${(100 * v).toFixed(1)}%`;
const COUNT = 4000;
const floor = (() => { let cached = null; return () => (cached ??= wasserstein(drawData(COUNT, 99))); })();
const gauss = x => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

/** A histogram of samples against the data density. */
function Spread({ E, values, top = 0, height = 110, lo = -3, hi = 3, right }) {
  const left = 6, r = right ?? E - 6, base = top + height - 18, high = top + 8;
  const px = x => left + (x - lo) / (hi - lo) * (r - left);
  const bin = (hi - lo) / 60, bars = histogram(values, lo, hi, bin);
  const grid = Array.from({ length: 241 }, (_, i) => lo + (hi - lo) * i / 240);
  const peak = Math.max(2.3, ...bars.map(b => b[1]));
  const py = d => base - Math.min(1, d / peak) * (base - high);
  return <g>
    {bars.map(([x, d]) => (d > 0 ? <R key={x} x={px(x)} y={py(d)} w={px(x + bin) - px(x)} h={base - py(d)} c={ink.computed} fill={ink.computed} o={0.45} r={0} sw={0.6} /> : null))}
    <L plain c={ink.axis} sw={1} p={[[left, base], [r, base]]} />
    {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
    <L plain c={ink.input} sw={1.6} p={grid.map(x => [px(x), py(dataDensity(x))])} />
  </g>;
}

/** The part of the segment from (s0, x0) to (s1, x1) whose value lies in [lo, hi], or null. */
function inside(s0, x0, s1, x1, lo, hi) {
  let a = 0, b = 1;
  const dx = x1 - x0;
  if (Math.abs(dx) < 1e-12) { if (x0 < lo || x0 > hi) return null; }
  else {
    const ta = (lo - x0) / dx, tb = (hi - x0) / dx;
    a = Math.max(a, Math.min(ta, tb)); b = Math.min(b, Math.max(ta, tb));
    if (a >= b) return null;
  }
  return [[s0 + a * (s1 - s0), x0 + a * dx], [s0 + b * (s1 - s0), x0 + b * dx]];
}

/* ------------------------------------------------------------ section 2: what the field must output at a crossing */

export function CrossLab() {
  const [step, setStep] = useState(10);
  const [at, setAt] = useState(-2);
  const t = step / 20, point = at / 10;
  const groups = pairVelocities(point, t), u = velocity(point, t);
  const lines = useMemo(() => {
    const out = [];
    groups.forEach((g, k) => {
      const n = Math.round(g.share * 12);
      for (let i = 0; i < n; i += 1) out.push({ k, w: g.mean + g.sd * normalQuantile((i + 0.5) / n) });
    });
    return out;
  }, [groups[0].share, groups[0].mean, groups[1].mean, groups[0].sd, groups[1].sd]);
  return <FlowLab id="fm-cross-lab" label="Which velocity should the field give at a point that many pair paths cross?">
    <Canvas label={`Upper: the plane of time and value from t = 0 (noise) to t = 1 (data), values from −3 to 3, marked at −2, 0 and 2. Straight pair paths through the point ${fmt(point, 1)} at time t = ${fmt(t, 2)}, orange for pairs ending in the left bump and teal for the right bump, and an amber line through the point along the average velocity ${fmt(u, 3)}. Lower: the velocities x − z of all the pairs through that point, as two curves, orange for the left bump (share ${pct(groups[0].share)}, around ${fmt(groups[0].mean, 2)}) and teal for the right bump (share ${pct(groups[1].share)}, around ${fmt(groups[1].mean, 2)}), on an axis from −7 to 7, with the amber average marked.`}
      height={134 + 104} max={340}>
      {E => { const left = 26, right = E - 10, top = 10, bottom = 118, lo = -3, hi = 3;
        const px = s => left + s * (right - left), py = x => top + (hi - x) / (hi - lo) * (bottom - top);
        const vx = v => 10 + (Math.max(-7, Math.min(7, v)) + 7) / 14 * (right - 10), base = 204;
        const vs = Array.from({ length: 281 }, (_, i) => -7 + i / 20);
        const peak = Math.max(...vs.map(v => groups.reduce((s, g) => Math.max(s, g.share * gauss((v - g.mean) / g.sd) / g.sd), 0)));
        const vy = d => base - d / peak * 50;
        return <g>
          <L plain c={ink.axis} sw={1} p={[[px(0), top], [px(0), bottom]]} />
          <L plain c={ink.axis} sw={1} p={[[px(1), top], [px(1), bottom]]} />
          {lines.map(({ k, w }, i) => { const seg = inside(0, point - t * w, 1, point + (1 - t) * w, lo, hi);
            return seg && <L key={i} plain c={k ? ink.right : ink.left} sw={1.2} p={seg.map(([s, x]) => [px(s), py(x)])} />; })}
          {(() => { const s0 = Math.max(0, t - 0.12), s1 = Math.min(1, t + 0.12), seg = inside(s0, point + (s0 - t) * u, s1, point + (s1 - t) * u, lo, hi);
            return seg && <L plain c={ink.param} sw={2.4} p={seg.map(([s, x]) => [px(s), py(x)])} />; })()}
          <C x={px(t)} y={py(point)} r={3.4} c={ink.text} fill={ink.text} />
          {[-2, 0, 2].map(v => <T key={`v${v}`} x={left - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          <T x={px(0)} y={bottom + 17} a="start" c={ink.muted}>t = 0</T>
          <T x={px(1)} y={bottom + 17} a="end" c={ink.muted}>t = 1</T>
          {groups.map((g, k) => <L key={k} plain c={k ? ink.right : ink.left} sw={1.8} p={vs.map(v => [vx(v), vy(g.share * gauss((v - g.mean) / g.sd) / g.sd)])} />)}
          <L plain c={ink.axis} sw={1} p={[[10, base], [right, base]]} />
          {[-6, -3, 0, 3, 6].map(v => <T key={v} x={vx(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
          <L plain c={ink.param} sw={2.4} p={[[vx(u), base + 2], [vx(u), base - 56]]} />
          <T x={(left + right) / 2} y={base + 26} c={ink.muted}>velocity x − z</T>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Time t" value={step} min={1} max={19} step={1} onChange={setStep} format={v => fmt(v / 20, 2)} />
      <FlowSlider name="Point xₜ" value={at} min={-20} max={20} step={1} onChange={setAt} format={v => fmt(v / 10, 1)} />
    </FlowControls>
    <FlowReadout>Of the pairs whose path passes {fmt(point, 1)} at t = {fmt(t, 2)}, <strong>{pct(groups[0].share)}</strong> end in the left bump, with velocities around {fmt(groups[0].mean, 2)}, and <strong>{pct(groups[1].share)}</strong> in the right bump, around {fmt(groups[1].mean, 2)}. Their average, the field’s velocity at this point, is <strong>{fmt(u, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ sections 4 and 6: Euler steps on two flows */

const flowChoices = [['indep', 'independent pairs'], ['rect', 'rectified pairs']];
const stepChoices = [1, 2, 3, 5, 10, 100];
const starts = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95].map(normalQuantile);

/** In section 4 only the independent pairs exist; section 6 adds the rectified pairs (`rectified`). */
export function StepsLab({ rectified = false }) {
  const [kind, setKind] = useState(rectified ? 'rect' : 'indep');
  const [n, setN] = useState(rectified ? 1 : 3);
  const field = kind === 'rect' ? rectifiedVelocity : velocity;
  const z = useMemo(() => drawNoise(COUNT, 11), []);
  const out = useMemo(() => euler(field, z, n), [field, z, n]);
  const paths = useMemo(() => euler(field, starts, n, true).path, [field, n]);
  const exact = useMemo(() => starts.map(s => (kind === 'rect' ? [[0, s], [1, rectifiedEnd(s)]] : flowPath(velocity, s, 200))), [kind]);
  const share = shareBelow(out), w1 = wasserstein(out);
  return <FlowLab id={rectified ? 'fm-steps-rect' : 'fm-steps'} label={rectified ? 'How many Euler steps does the flow of the rectified pairs need?' : 'How many Euler steps does the flow need?'}>
    <Canvas label={`${n} Euler steps on the flow of the ${flowChoices.find(c => c[0] === kind)[1]}. Upper: values from −2 to 2, marked at −2, 0 and 2; ten starts at the 5, 15, …, 95 per cent points of the noise, each followed from t = 0 at the left to t = 1 at the right; the violet polylines are the Euler steps, the white dashed curves the exact paths. Lower: 4,000 samples after ${n} steps as a violet histogram against the data density in cyan; ${pct(share)} are below zero.`}
      height={166 + 124} max={340}>
      {E => { const left = 26, right = E - 6, top = 10, bottom = 150, lo = -2, hi = 2;
        const px = s => left + s * (right - left), py = x => top + (hi - Math.max(lo, Math.min(hi, x))) / (hi - lo) * (bottom - top);
        return <g>
          <L plain c={ink.axis} sw={1} p={[[px(0), top], [px(0), bottom]]} />
          <L plain c={ink.axis} sw={1} p={[[px(1), top], [px(1), bottom]]} />
          {exact.map((p, i) => <L key={`e${i}`} plain c={ink.exact} sw={1.2} dash="4 3" p={p.map(([s, x]) => [px(s), py(x)])} />)}
          {starts.map((s, i) => <L key={i} plain c={ink.computed} sw={1.8} p={paths.map((row, j) => [px(j / n), py(row[i])])} />)}
          {[-2, 0, 2].map(v => <T key={`v${v}`} x={left - 5} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          <T x={px(0)} y={bottom + 13} a="start" c={ink.muted}>t = 0</T>
          <T x={px(1)} y={bottom + 13} a="end" c={ink.muted}>t = 1</T>
          <Spread E={E} values={out} top={166} height={124} />
        </g>; }}
    </Canvas>
    <FlowControls>
      {rectified && <FlowChoice label="Pairs the field was trained on" options={flowChoices} value={kind} onChange={setKind} />}
      <FlowChoice label="Euler steps N" options={stepChoices.map(k => [k, String(k)])} value={n} onChange={setN} />
    </FlowControls>
    <FlowReadout>With <strong>{n}</strong> step{n > 1 ? 's' : ''}, <strong>{pct(share)}</strong> of the 4,000 samples fall below zero (the data: 35.0%) and their distance to the data is W<sub>1</sub> = <strong>{fmt(w1, 3)}</strong>. Sampling noise alone puts 4,000 true draws {fmt(floor(), 3)} away.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: pairing noise with data */

const pairChoices = [['indep', 'independent'], ['ot8', 'OT, batches of 8'], ['ot32', 'OT, batches of 32'], ['ot128', 'OT, batches of 128']];

export function PairingLab() {
  const [mode, setMode] = useState('indep');
  const { noise, data } = useMemo(() => drawPlane(128, 5), []);
  const match = useMemo(() => (mode === 'indep' ? pairing(noise, data, 'indep') : pairing(noise, data, 'ot', Number(mode.slice(2)))), [mode, noise, data]);
  const cost = pairCost(noise, data, match);
  return <FlowLab id="fm-pairing" label="How does pairing inside a batch change the paths?">
    <Canvas label={`The plane from −3.6 to 3.6 in both directions. 128 noise draws as pink dots near the centre and 128 data points as cyan dots in eight clusters on a circle of radius 2.5. Each noise draw is joined to its data point by a grey line: ${pairChoices.find(c => c[0] === mode)[1]} pairing. The mean squared length of the lines is ${fmt(cost, 2)}.`}
      height={E => Math.min(E, 300)} max={340}>
      {E => { const size = Math.min(E, 300) - 26, x0 = (E - size) / 2 + 8;
        return <Plane x={x0} y={4} size={size} reach={3.6} step={3}>
          {(px, py) => <g>
            {match.map((j, i) => <L key={i} plain c={ink.pair} sw={0.9} p={[[px(noise[i][0]), py(noise[i][1])], [px(data[j][0]), py(data[j][1])]]} />)}
            {noise.map((p, i) => <Dot key={`n${i}`} x={px(p[0])} y={py(p[1])} r={1.9} c={ink.noise} o={0.95} />)}
            {data.map((p, i) => <Dot key={`d${i}`} x={px(p[0])} y={py(p[1])} r={1.9} c={ink.input} o={0.95} />)}
          </g>}
        </Plane>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Pairing" options={pairChoices} value={mode} onChange={setMode} />
    </FlowControls>
    <FlowReadout>Mean squared length of the 128 lines, |x − z|<sup>2</sup>: <strong>{fmt(cost, 2)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ sections 6-7: saved runs in the plane */

const methodChoices = [['1-rectified', '1-rectified'], ['minibatch OT', 'minibatch OT'], ['2-rectified', '2-rectified']];
const savedSteps = [1, 2, 4, 100];

export function PlaneRunsLab() {
  const { data, error } = useSaved('fm-2d-runs.json');
  const [method, setMethod] = useState('1-rectified');
  const [n, setN] = useState(1);
  if (!data) return <Waiting error={error} what="saved runs" />;
  const run = data.runs[method], now = run[String(n)];
  return <FlowLab id="fm-plane-runs" label="Which pairing gives paths that one Euler step can follow?">
    <Canvas label={`Saved run of fm_2d.py: the ${method} flow sampled with ${n} Euler step${n > 1 ? 's' : ''}. The plane from −3.6 to 3.6; the eight data clusters as cyan rings; 400 samples as violet dots; twelve paths in blue from their pink starts. W2 to fresh data ${fmt(now.w2, 3)}.`}
      height={E => Math.min(E, 300)} max={340}>
      {E => { const size = Math.min(E, 300) - 26, x0 = (E - size) / 2 + 8;
        return <Plane x={x0} y={4} size={size} reach={3.6} step={3}>
          {(px, py) => <g>
            {Array.from({ length: ring.clusters }, (_, k) => { const a = 2 * Math.PI * k / ring.clusters;
              return <C key={k} x={px(ring.radius * Math.cos(a))} y={py(ring.radius * Math.sin(a))} r={(px(2 * ring.sd) - px(0))} c={ink.input} fill="none" sw={1.4} />; })}
            {now.samples.map(([a, b], i) => <Dot key={i} x={px(a)} y={py(b)} r={1.6} c={ink.computed} o={0.8} />)}
            {now.paths.map((p, i) => <g key={`p${i}`}>
              <L plain c={ink.flow} sw={1.5} p={p.map(([a, b]) => [px(a), py(b)])} />
              <Dot x={px(p[0][0])} y={py(p[0][1])} r={2.2} c={ink.noise} o={1} />
            </g>)}
          </g>}
        </Plane>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Flow" options={methodChoices} value={method} onChange={setMethod} />
      <FlowChoice label="Euler steps N" options={savedSteps.map(k => [k, String(k)])} value={n} onChange={setN} />
    </FlowControls>
    <FlowReadout>Distance of 2,000 samples to 2,000 fresh data points: W<sub>2</sub> = <strong>{fmt(now.w2, 3)}</strong>; two sets of 2,000 data points are {fmt(data.floor[0], 3)} to {fmt(data.floor[1], 3)} apart. Straightness S of this flow: <strong>{fmt(run.straightness, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: sampled digits */

const digitFlows = [['1-rectified', '1-rectified'], ['2-rectified', '2-rectified']];

export function DigitsLab() {
  const { data, error } = useSaved('digits-fm-samples.json');
  const [flow, setFlow] = useState('1-rectified');
  const [n, setN] = useState(1);
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const { samples, labels, sure } = data[flow][String(n)];
  const confident = sure.filter(p => p > 0.9).length;
  return <FlowLab id="fm-digits" label="What does each flow draw with one, two, four or a hundred steps?">
    <Canvas label={`The first 24 of the 500 digits sampled from the ${flow} flow with ${n} Euler step${n > 1 ? 's' : ''}, each with the digit a classifier assigns to it below; bright labels mark samples the classifier is more than 90% sure about. Labels in order: ${labels.join(', ')}.`}
      height={E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4); return Math.ceil(24 / cols) * (8 * cell + 20) + 4; }} max={360}>
      {E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4), size = 8 * cell, gap = (E - cols * size) / (cols - 1);
        return <g>{samples.map((values, i) => { const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + 20);
          return <g key={i}>
            <Pixels x={x} y={y + 2} cell={cell} values={values.map(v => (v + 1) / 2)} c={ink.computed} />
            <T x={x + size / 2} y={y + size + 15} c={sure[i] > 0.9 ? ink.text : ink.muted}>{String(labels[i])}</T>
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Flow" options={digitFlows} value={flow} onChange={setFlow} />
      <FlowChoice label="Euler steps N" options={savedSteps.map(k => [k, String(k)])} value={n} onChange={setN} />
    </FlowControls>
    <FlowReadout>Saved run of <code>fm_digits.py</code>; both flows start from the same 500 noise images. Of these 24 samples, the classifier is more than 90% sure about <strong>{confident}</strong>.</FlowReadout>
  </FlowLab>;
}
