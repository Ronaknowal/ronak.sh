import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, Clip, Dot, L, Pixels, R, T, Waiting, ink, num, useSaved } from './DiShared.jsx';
import {
  ddimChain, ddimMap, ddimNoisy, density, evenStarts, exactShareBelow, forwardFamily, linear, noiseCorrelation, quantileMap, rhoAt,
  scaledPaths, shareBelow, spreadStarts, summary, timesteps,
} from '../../../data/ddim-models.js';

/* Labs of the DDIM lesson. Every lab keeps its own state. The one-dimensional labs compute
 * everything live from the two-bump data of the DDPM lesson with the best possible noise
 * prediction; the spiral and digit labs read runs saved by ddim_2d.py and ddim_digits.py. */

const fmt = (v, d = 3) => num(v, d);
const pct = v => `${(100 * v).toFixed(1)}%`;
const LO = -3, HI = 3;
const etaInk = { 0: ink.param, 0.5: ink.linear, 1: ink.computed };
const etaChoices = [[0, 'η = 0'], [0.5, 'η = 0.5'], [1, 'η = 1']];

function histogram(values, lo = LO, hi = HI, bin = 0.1) {
  const n = Math.round((hi - lo) / bin), counts = new Array(n).fill(0);
  values.forEach(v => { const i = Math.floor((v - lo) / bin); if (i >= 0 && i < n) counts[i] += 1; });
  return counts.map((c, i) => [lo + i * bin, c / values.length / bin]);
}

function Bars({ values, px, base, high, colour, peak = 2.3 }) {
  const hy = d => base - Math.min(1, d / peak) * high;
  return <g>{histogram(values).map(([x, d]) => (d > 0
    ? <R key={x} x={px(x)} y={hy(d)} w={px(x + 0.1) - px(x)} h={base - hy(d)} c={colour} fill={colour} o={0.45} r={0} sw={0.6} /> : null))}</g>;
}

const curveOver = f => Array.from({ length: 181 }, (_, i) => { const x = LO + (HI - LO) * i / 180; return [x, f(x)]; });

/* ------------------------------------------------------------ section 1: same marginals, different paths */

const every10 = new Set(Array.from({ length: 101 }, (_, i) => i * 10));

export function FamilyLab() {
  const [eta, setEta] = useState(0);
  const [t, setT] = useState(500);
  const family = useMemo(() => forwardFamily(eta, 2000, 11, every10), [eta]);
  const s = linear(), now = family.states.get(t), ab = s.alphaBar[t];
  const later = Math.min(1000, t + 100), corr = t > 0 && t < 1000 ? noiseCorrelation(family, t, later) : null;
  const colour = etaInk[eta];
  return <FlowLab id="di-family" label="Do processes with different fresh noise give the same distribution at each step?">
    <Canvas label={`The forward family with η = ${eta} on the two-bump data. Upper part: 12 paths from step 0 at the top to step 1000 at the bottom, with a dashed line at step ${t}. Lower part: all 2,000 points at step ${t} as a histogram, with the exact density of xₜ dashed and the data density in cyan.`}
      height={16 + 110 + 108 + 20} max={340}>
      {E => { const left = 34, right = E - 6, px = x => left + (x - LO) / (HI - LO) * (right - left);
        const top = 16, tall = 110, py = k => top + k / 1000 * tall, base = top + tall + 108;
        const steps = [...every10].sort((a, b) => a - b);
        const pick = Array.from({ length: 12 }, (_, i) => Math.floor((i + 0.5) * 2000 / 12));
        const clampX = v => px(Math.max(LO, Math.min(HI, v)));
        const hy = d => base - Math.min(1, d / 2.3) * 78;
        return <g>
          {[0, 1000].filter(v => Math.abs(py(v) - py(t)) > 13).map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{String(v)}</T>)}
          <T x={left - 4} y={py(t) + 3.6} a="end" c={ink.text} b>{String(t)}</T>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, top + tall]]} />
          {pick.map(i => <L key={i} plain c={colour} sw={1} p={steps.map(k => [clampX(family.states.get(k)[i]), py(k)])} />)}
          {pick.map(i => <C key={`s${i}`} x={px(family.x0[i])} y={py(0)} r={1.8} c={ink.input} fill={ink.input} />)}
          <L plain c={ink.text} sw={1} dash="4 3" p={[[left, py(t)], [right, py(t)]]} />
          <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
          <Bars values={now} px={px} base={base} high={78} colour={colour} />
          <L plain c={ink.input} sw={1.4} p={curveOver(x => density(x, 1)).map(([x, d]) => [px(x), hy(d)])} />
          <L plain c={ink.exact} sw={1.6} dash="5 4" p={curveOver(x => density(x, ab)).map(([x, d]) => [px(x), hy(d)])} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Step t" value={t} min={0} max={1000} step={10} onChange={setT} format={v => String(v)} />
      <FlowChoice label="Fresh noise in each step" options={etaChoices} value={eta} onChange={setEta} />
    </FlowControls>
    <FlowReadout>With η = <strong>{eta}</strong>, at step <strong>{t}</strong>, <strong>{pct(shareBelow(now))}</strong> of the 2,000 points are below zero (the exact share for x<sub>t</sub> is {pct(exactShareBelow(ab))}).{corr !== null && <> The noise a path carries at step {t} and at step {later} has correlation <strong>{fmt(corr, 3)}</strong>.</>}</FlowReadout>
  </FlowLab>;
}


/* ------------------------------------------------------------ section 4: fewer steps */

const stepChoices = [1, 2, 5, 10, 20, 50, 100, 1000];

export function SamplerLab() {
  const [S, setS] = useState(10);
  const [eta, setEta] = useState(0);
  const run = useMemo(() => { const r = ddimChain(S, eta); return { ...r, ...summary(r.samples) }; }, [S, eta]);
  const colour = etaInk[eta];
  return <FlowLab id="di-sampler" label="How do the number of steps and the fresh noise change the samples?">
    <Canvas label={`Sampling the two-bump data with the best possible noise prediction, S = ${S} evenly spaced steps and η = ${eta}. Upper part: 12 samples traced from step 1000 at the top to step 0 at the bottom${S <= 20 ? ', with a dot at every step the sampler visits' : ''}. Lower part: all 8,000 samples as a histogram against the data density in cyan.`}
      height={16 + 110 + 108 + 20} max={340}>
      {E => { const left = 34, right = E - 6, px = x => left + (x - LO) / (HI - LO) * (right - left);
        const top = 16, tall = 110, py = k => top + (1000 - k) / 1000 * tall, base = top + tall + 108;
        const clampX = v => px(Math.max(LO, Math.min(HI, v)));
        const hy = d => base - Math.min(1, d / 2.3) * 78;
        return <g>
          <T x={left - 4} y={py(1000) + 3.6} a="end" c={ink.muted}>1000</T>
          <T x={left - 4} y={py(0) + 3.6} a="end" c={ink.muted}>0</T>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, top + tall]]} />
          {run.paths.map((p, i) => <L key={i} plain c={colour} sw={1} p={p.map(([k, v]) => [clampX(v), py(k)])} />)}
          {S <= 20 && run.paths.map((p, i) => p.map(([k, v], j) => <C key={`${i}:${j}`} x={clampX(v)} y={py(k)} r={1.5} c={colour} fill={colour} />))}
          <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={base + 13} c={ink.muted}>{num(v)}</T>)}
          <Bars values={run.samples} px={px} base={base} high={78} colour={colour} />
          <L plain c={ink.input} sw={1.6} p={curveOver(x => density(x, 1)).map(([x, d]) => [px(x), hy(d)])} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Steps S (network calls)" options={stepChoices.map(k => [k, String(k)])} value={S} onChange={setS} />
      <FlowChoice label="Fresh noise" options={etaChoices} value={eta} onChange={setEta} />
    </FlowControls>
    <FlowReadout>With <strong>{S}</strong> step{S > 1 ? 's' : ''} and η = <strong>{eta}</strong>, <strong>{pct(run.share)}</strong> of the 8,000 samples are below zero (the data: 35.0%) and their distance to the data is W<sub>1</sub> = <strong>{run.w1.toFixed(4)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 5: a map from noise to data */

const mapSteps = [2, 5, 10, 20, 100, 1000];

export function MapLab() {
  const [S, setS] = useState(10);
  const [eta, setEta] = useState(0);
  const grid = useMemo(() => Array.from({ length: 121 }, (_, i) => -3 + 6 * i / 120), []);
  const exact = useMemo(() => grid.map(quantileMap), [grid]);
  const det = useMemo(() => ddimMap(grid, S), [grid, S]);
  const dots = useMemo(() => {
    const starts = evenStarts(300);
    return eta === 1 ? starts.map((x, i) => [x, ddimNoisy([x], S, 100 + i)[0]]) : null;
  }, [S, eta]);
  const gap = det.reduce((sum, v, i) => sum + Math.abs(v - exact[i]), 0) / det.length;
  const crossed = det.filter((v, i) => (v < 0) !== (exact[i] < 0)).length;
  const flipped = dots ? dots.filter(([x, v]) => (quantileMap(x) < 0) !== (v < 0)).length : 0;
  return <FlowLab id="di-map" label="Is the sample a function of the starting noise?">
    <Canvas label={`Starting value x at step T from −3 to 3 across, sample x₀ from −1.6 to 1.6 up. The white dashed curve is the quantile map, the only order-keeping map from the start to the data. ${eta === 0 ? `The amber curve is the deterministic sampler with ${S} steps; on average it lies ${gap.toFixed(4)} from the white curve.` : `Violet dots are 300 runs of the η = 1 sampler with ${S} steps, one per start; ${flipped} of them land in a different bump from the one the white curve gives.`}`}
      height={190} max={340}>
      {E => { const left = 34, right = E - 6, top = 12, bottom = 160, yLo = -1.6, yHi = 1.6;
        const px = x => left + (x + 3) / 6 * (right - left), py = v => bottom - (Math.max(yLo, Math.min(yHi, v)) - yLo) / (yHi - yLo) * (bottom - top);
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          <L plain c={ink.axis} sw={1} dash="2 3" p={[[left, py(0)], [right, py(0)]]} />
          {[-1, 0, 1].map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={bottom + 13} c={ink.muted}>{num(v)}</T>)}
          <T x={right} y={bottom + 26} a="end" c={ink.muted}>start x<tspan dy="0.3em" fontSize="0.75em">T</tspan></T>
          <T x={2} y={top + 4} a="start" c={ink.muted}>x₀</T>
          <Clip x={left} y={top - 2} w={right - left} h={bottom - top + 4}>
            {dots && dots.map(([x, v], i) => <Dot key={i} x={px(x)} y={py(v)} r={1.6} c={ink.computed} o={0.8} />)}
            {!dots && <L plain c={ink.param} sw={2.2} p={grid.map((x, i) => [px(x), py(det[i])])} />}
            <L plain c={ink.exact} sw={1.6} dash="5 4" p={grid.map((x, i) => [px(x), py(exact[i])])} />
          </Clip>
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Steps S" options={mapSteps.map(k => [k, String(k)])} value={S} onChange={setS} />
      <FlowChoice label="Fresh noise" options={[[0, 'η = 0'], [1, 'η = 1']]} value={eta} onChange={setEta} />
    </FlowControls>
    <FlowReadout>{eta === 0
      ? <>With η = 0 and <strong>{S}</strong> steps every start has exactly one sample: the amber curve. Averaged over 121 starts from −3 to 3 it lies <strong>{gap.toFixed(4)}</strong> from the quantile map{crossed ? <>, and it sends <strong>{crossed}</strong> of those starts to the other bump</> : ''}.</>
      : <>With η = 1 and <strong>{S}</strong> steps the sample also depends on the fresh noise: <strong>{flipped}</strong> of 300 starts land in a different bump from the one the quantile map sends them to.</>}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 7: the ODE in scaled coordinates */

/** The parts of a polyline inside a box, so that nothing is drawn (or measured) outside it. */
function insideBox(points, x0, x1, y0, y1) {
  const pieces = [];
  let cur = [];
  const cut = ([ax, ay], [bx, by]) => {
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
      if (p === 0) { if (q < 0) return null; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [[ax + t0 * dx, ay + t0 * dy], [ax + t1 * dx, ay + t1 * dy], t1 < 1];
  };
  for (let i = 1; i < points.length; i += 1) {
    const seg = cut(points[i - 1], points[i]);
    if (!seg) { if (cur.length > 1) pieces.push(cur); cur = []; continue; }
    if (!cur.length) cur.push(seg[0]);
    cur.push(seg[1]);
    if (seg[2]) { pieces.push(cur); cur = []; }
  }
  if (cur.length > 1) pieces.push(cur);
  return pieces;
}

const odeSteps = [5, 10, 20, 50];

export function OdeLab() {
  const [S, setS] = useState(10);
  const starts = useMemo(() => spreadStarts(9), []);
  const fine = useMemo(() => scaledPaths(starts, 1000), [starts]);
  const coarse = useMemo(() => scaledPaths(starts, S), [starts, S]);
  const gap = Math.max(...coarse.map((p, i) => Math.abs(p[p.length - 1][1] - fine[i][fine[i].length - 1][1])));
  const inside = timesteps(1000, S).filter(t => rhoAt(t) <= 2.5).length;
  return <FlowLab id="di-ode" label="Why can the deterministic sampler take big steps, and where do they go wrong?">
    <Canvas label={`Scaled coordinates: ρ, the noise-to-signal ratio, from 2.5 on the left to 0 on the right; scaled state x̄ = x / √ᾱ up. Nine white dashed curves are 1,000-step runs, close to the exact paths. Amber polylines are the same nine starts with ${S} steps: straight segments between the steps the sampler visits, ${inside} of them inside this window. The largest gap at ρ = 0 is ${fmt(gap, 3)}.`}
      height={196} max={340}>
      {E => { const left = 34, right = E - 6, top = 12, bottom = 164, yLo = -2.6, yHi = 2.6, rMax = 2.5;
        const px = r => left + (rMax - r) / rMax * (right - left), py = v => bottom - (v - yLo) / (yHi - yLo) * (bottom - top);
        // xbar is unbounded at large rho: only the part inside the window is drawn
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          {[-2, 0, 2].map(v => <T key={v} x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T>)}
          {[2, 1, 0].map(r => <T key={r} x={px(r)} y={bottom + 13} c={ink.muted} a={r === 0 ? 'end' : 'middle'}>{num(r)}</T>)}
          <T x={(left + right) / 2} y={bottom + 27} c={ink.muted}>ρ, falling to 0 at the data</T>
          <T x={2} y={top - 2} a="start" c={ink.muted}>x / √ᾱ</T>
          {coarse.map((p, i) => { const pts = p.map(([r, v]) => [px(r), py(v)]);
            return <g key={`c${i}`}>{insideBox(pts, left, right, top, bottom).map((piece, j) => <L key={j} plain c={ink.param} sw={1.8} p={piece} />)}
              {pts.filter(([x, y]) => x >= left && x <= right && y >= top && y <= bottom).map(([x, y], j) => <C key={`d${j}`} x={x} y={y} r={1.8} c={ink.param} fill={ink.param} />)}</g>; })}
          {fine.map((p, i) => insideBox(p.filter(([r]) => r <= rMax + 0.5).map(([r, v]) => [px(r), py(v)]), left, right, top, bottom)
            .map((piece, j) => <L key={`f${i}:${j}`} plain c={ink.exact} sw={1.3} dash="4 3" p={piece} />))}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Steps S" options={odeSteps.map(k => [k, String(k)])} value={S} onChange={setS} />
    </FlowControls>
    <FlowReadout>With <strong>{S}</strong> steps, <strong>{inside}</strong> of them fall in this window, where the paths bend; the largest gap between where the amber and white paths end is <strong>{fmt(gap, 3)}</strong>.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 4: the spiral */

const spiralRuns = [[5, 'S = 5'], [10, 'S = 10'], [20, 'S = 20'], [50, 'S = 50']];

export function SpiralLab() {
  const { data, error } = useSaved('ddim-2d-runs.json');
  const [S, setS] = useState(10);
  const [eta, setEta] = useState(0);
  if (!data) return <Waiting error={error} what="saved spiral runs" />;
  const run = data.runs[`${S}-${eta}`], reach = 2.4, colour = etaInk[eta];
  const last = run.paths[run.paths.length - 1];
  return <FlowLab id="di-spiral" label="What do fewer steps do to the spiral?">
    <Canvas label={`The DDPM lesson's spiral model sampled with S = ${S} steps and η = ${eta}. Cyan: 600 held-out spiral points. ${eta === 0 ? 'Amber' : 'Violet'}: 600 samples, and the paths of 40 of them from pure noise, one segment per step.`}
      height={E => Math.min(E, 260) + 8} max={340}>
      {E => { const size = Math.min(E, 260), x0 = (E - size) / 2, y0 = 4;
        const px = v => x0 + (v + reach) / (2 * reach) * size, py = v => y0 + (reach - v) / (2 * reach) * size;
        const inBox = ([a, b]) => Math.abs(a) <= reach && Math.abs(b) <= reach;
        return <g>
          <L plain close c={ink.axis} sw={1} p={[[x0, y0], [x0 + size, y0], [x0 + size, y0 + size], [x0, y0 + size]]} />
          {data.data.map(([a, b], j) => <Dot key={`d${j}`} x={px(a)} y={py(b)} r={1.1} c={ink.input} o={0.5} />)}
          <Clip x={x0} y={y0} w={size} h={size}>
            {last.map((_, i) => <L key={`p${i}`} plain c={colour} sw={0.9} o={0.5} p={run.paths.map(state => [px(state[i][0]), py(state[i][1])])} />)}
          </Clip>
          {run.final.map((p, j) => (inBox(p) ? <Dot key={j} x={px(p[0])} y={py(p[1])} r={1.2} c={colour} o={0.85} /> : null))}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Steps S" options={spiralRuns} value={S} onChange={setS} />
      <FlowChoice label="Fresh noise" options={[[0, 'η = 0'], [1, 'η = 1']]} value={eta} onChange={setEta} />
    </FlowControls>
    <FlowReadout>Saved run of <code>ddim_2d.py</code>: S = <strong>{S}</strong> network calls per sample, η = <strong>{eta}</strong>. The frame spans −2.4 to 2.4 on both axes{(() => { const out = run.final.filter(p => !(Math.abs(p[0]) <= reach && Math.abs(p[1]) <= reach)).length; return out ? `; ${out} of the 600 samples lie outside it` : ' and holds all 600 samples'; })()}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 6: digits with fewer steps */

const digitRuns = [['1000-1', 'DDPM, 1,000 steps'], ['50-0', 'η = 0, 50 steps'], ['10-0', 'η = 0, 10 steps'], ['10-1', 'η = 1, 10 steps']];

export function DigitsLab() {
  const { data, error } = useSaved('ddim-digits.json');
  const [run, setRun] = useState('50-0');
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const { samples, labels, sure } = data.runs[run];
  const confident = sure.filter(p => p > 0.9).length;
  const colour = run.endsWith('-0') ? ink.param : ink.computed;
  return <FlowLab id="di-digits" label="What do the digits look like with fewer steps?">
    <Canvas label={`The first 24 of 500 digits sampled by "${digitRuns.find(r => r[0] === run)[1]}", each with the digit a classifier assigns to it below; bright labels mark samples it is more than 90% sure about. Labels in order: ${labels.join(', ')}.`}
      height={E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4); return Math.ceil(24 / cols) * (8 * cell + 20) + 4; }} max={360}>
      {E => { const cols = E >= 300 ? 8 : 6, cell = Math.min(4.6, (E - 4) / cols / 9.4), size = 8 * cell, gap = (E - cols * size) / (cols - 1);
        return <g>{samples.map((values, i) => { const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + 20);
          return <g key={i}>
            <Pixels x={x} y={y + 2} cell={cell} values={values.map(v => (v + 1) / 2)} c={colour} />
            <T x={x + size / 2} y={y + size + 15} c={sure[i] > 0.9 ? ink.text : ink.muted}>{String(labels[i])}</T>
          </g>; })}</g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Sampler" options={digitRuns} value={run} onChange={setRun} />
    </FlowControls>
    <FlowReadout>Saved run of <code>ddim_digits.py</code>, all four from the same 500 starting noises. Of these 24 samples the classifier is more than 90% sure about <strong>{confident}</strong>.</FlowReadout>
  </FlowLab>;
}
