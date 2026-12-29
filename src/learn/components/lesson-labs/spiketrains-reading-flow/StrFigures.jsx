import { Canvas, C, Figure, ink, Key, L, Mark, num, R, T, Tc, Units } from './StrShared.jsx';
import { Basket, basketPoint, Microwire, place, Pyramidal, Stellate, stellatePoint } from '../anatomy/index.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { results } from '../../../data/spike-trains-results.js';
import { barRate, kernelRate, template } from '../../../data/spike-trains-model.js';

/* Drawings of the lesson Spike Trains, Local Field Potentials & Neural Population Activity.
 * Mechanism drawings come first in the reading flow, measurement plots after them. Numbers drawn
 * from data are read from spike-trains-results.js (generated from the programs' saved output). */

const LAB = results.finals.lab, ST = results.stats, POP = results.population;
export const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const spikeInk = ink.shared, inputInk = ink.adapted, trueInk = ink.warn;

/* Cells and electrode are drawn with the anatomy kit (in units, inside <Units>). */
const tuftSyn = (at, apical) => place([-5.6, -apical - 8], at);   // a point on the tuft's left branch
/** Boxes left free of texture under labels: [x, baseline y, anchor, text] in canvas units, moved into a slab placed at (ox, oy). */
const clearOf = (labels, ox, oy) => labels.map(([x, y, a, t]) => { const w = String(t).length * 6.2, x0 = a === 'start' ? x : a === 'end' ? x - w : x - w / 2; return [x0 - 2 - ox, y - 11 - oy, x0 + w + 2 - ox, y + 4 - oy]; });

/* ---------------------------------------------------------------- M1 */
export function ElectrodeFigure() {
  return <Figure id="electrode">
    <Canvas label="Schematic: a microwire electrode pushed down through the brain's surface into a slab of cortex, its bare tip among pyramidal cells. A near pyramidal cell fires a brief spike current; an input axon running under the surface ends with boutons on the apical tufts of two cells, making slow synaptic current loops in the cells it reaches, even a silent one; a far group of aligned pyramidal cells adds a slow contribution from far away." height={330} max={320}>
      {E => {
        const tip = [0.5 * E, 150], out = [], pia = 40;
        const nx = 0.27 * E, ny = 168, mx = 0.8 * E, my = 186, fx = 0.47 * E, fy = 268;
        const near = { x: nx, y: ny, scale: 0.6 }, mid = { x: mx, y: my, scale: 0.6 };
        const apN = (ny - pia - 34) / 0.6, apM = (my - pia - 34) / 0.6;
        const sy = tuftSyn(near, apN), sy2 = tuftSyn(mid, apM);
        const labels = [[nx, ny + 38, 'middle', 'fires: ~1 ms'], [nx, ny + 50, 'middle', '30 µm away'], [mx, my + 38, 'middle', 'out: ms-long'], [mx, my + 50, 'middle', '80 µm, silent'], [sy2[0] - 18, sy2[1] + 16, 'end', 'in'], [fx, fy + 26, 'middle', 'far group, aligned']];
        out.push(<Units key="tissue">
          <CortexSlab at={{ x: 2, y: pia }} width={E - 4} depth={244} white={0} boundaries={false} texture={0.55} vessels={false} clear={clearOf(labels, 2, pia)} />
          {[0, 1, 2].map(i => <Pyramidal key={i} at={{ x: fx - 10 + 10 * i, y: fy, scale: 0.28 }} apical={52} length={14} collaterals={false} stroke={inputInk} />)}
          <Pyramidal at={mid} apical={apM} length={30} collaterals={false} />
          <Pyramidal at={near} apical={apN} length={30} collaterals={false} stroke={spikeInk} somaFill={ink.fill} />
          <Microwire at={{ x: tip[0], y: tip[1] }} length={tip[1] - 8} bare={10} width={4.4} />
        </Units>);
        out.push(<T key="el" x={tip[0] + 6} y={22} a="start" c={ink.text}>electrode</T>);
        for (let k = 0; k < 6; k += 1) { const a = Math.PI * 2 * k / 6; out.push(<L key={`b${k}`} plain c={spikeInk} sw={1.4} p={[[nx + 9 * Math.cos(a), ny + 9 * Math.sin(a)], [nx + 14 * Math.cos(a), ny + 14 * Math.sin(a)]]} />); }
        out.push(<L key="d30" plain c={ink.muted} sw={1} dash="2 2" p={[[nx + 12, ny - 3], [tip[0] - 2, tip[1] - 2]]} />);
        out.push(<T key="l30" x={nx} y={ny + 38} a="middle" c={spikeInk}>fires: ~1 ms</T>);
        out.push(<T key="l30b" x={nx} y={ny + 50} a="middle" c={ink.muted}>30 µm away</T>);
        out.push(<Tc key="l80o" x={mx} y={my + 38} c={inputInk} lo={2} hi={E - 2}>out: ms-long</Tc>);
        out.push(<Tc key="l80" x={mx} y={my + 50} c={ink.muted} lo={2} hi={E - 2}>80 µm, silent</Tc>);
        const ay = pia + 12;
        out.push(<L key="ax" plain c={inputInk} sw={1.6} p={[[4, ay], [sy[0] - 8, ay], [sy[0], sy[1] - 2.6]]} />);
        out.push(<L key="ax2" plain c={inputInk} sw={1.6} p={[[sy[0] - 8, ay], [sy2[0] - 8, ay + 3], [sy2[0], sy2[1] - 2.6]]} />);
        out.push(<C key="s1" x={sy[0]} y={sy[1]} r={2.6} c={inputInk} fill={inputInk} />);
        out.push(<C key="s2" x={sy2[0]} y={sy2[1]} r={2.6} c={inputInk} fill={inputInk} />);
        out.push(<T key="lax" x={6} y={pia - 6} a="start" c={inputInk}>input axon</T>);
        out.push(<L key="in" c={inputInk} sw={1.4} p={[[sy2[0] - 16, sy2[1] + 6], [sy2[0] - 3.5, sy2[1] + 1.5]]} />);
        out.push(<L key="outc" c={inputInk} sw={1.4} p={[[mx + 8, my + 2], [mx + 18, my + 10]]} />);
        out.push(<T key="lin" x={sy2[0] - 18} y={sy2[1] + 16} a="end" c={inputInk}>in</T>);
        out.push(<L key="far" plain c={inputInk} sw={1.2} dash="5 4" p={[[fx + 2, fy - 26], [tip[0] + 1, tip[1] + 4]]} />);
        out.push(<Tc key="lfar" x={fx} y={fy + 26} c={inputInk} lo={2} hi={E - 2}>far group, aligned</Tc>);
        out.push(<T key="lreach" x={4} y={312} a="start" c={ink.muted}>field reach: a few hundred µm</T>);
        out.push(<T key="lreach2" x={4} y={326} a="start" c={ink.muted}>to several mm [source: Łęski 2013]</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'spike current: brief, large only near the tip', c: spikeInk, line: true }, { name: 'synaptic input and its slow current loop', c: inputInk, line: true }, { name: 'a contribution from far away', c: inputInk, line: true, dash: '5 4' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- M2 */
const M2_SPIKES = [12, 31, 38, 77];
export function TraceToCountFigure() {
  const tpl = template(0.6), width = 20;
  const spikeAt = t => { let v = 0; M2_SPIKES.forEach(s => { const i = Math.round((t - s + 0.8) * 20); if (i >= 0 && i < tpl.length) v += 170 * tpl[i]; }); return v; };
  const fieldAt = t => 55 * Math.sin(2 * Math.PI * t / 125) + 25 * Math.sin(2 * Math.PI * t / 47 + 1);
  const counts = [0, 0, 0, 0, 0];
  M2_SPIKES.forEach(s => { counts[Math.floor(s / width)] += 1; });
  return <Figure id="trace-to-count">
    <Canvas label={`From voltage to counts over 100 ms: the wide-band trace, the spike band with a threshold, ${M2_SPIKES.length} detection times, counts per 20 ms bin ${counts.join(', ')}, and the field band as a separate signal.`} height={350} max={320}>
      {E => {
        const left = 8, right = E - 8, x = t => left + (right - left) * t / 100, out = [];
        const strip = (key, top, h, fn, c, scale, label) => {
          const y = v => top + h / 2 - v * h / 2 / scale;
          out.push(<T key={key + 'l'} x={left} y={top - 4} a="start" c={ink.neutral}>{label}</T>);
          out.push(<L key={key} plain c={c} sw={1.4} p={Array.from({ length: 1001 }, (_, i) => { const t = i / 10; return [x(t), y(fn(t))]; })} />);
          return y;
        };
        strip('w', 16, 46, t => fieldAt(t) + spikeAt(t), ink.text, 220, '1. wide band (µV)');
        const y2 = strip('s', 84, 46, spikeAt, spikeInk, 175, '2. spike band, threshold dashed');
        out.push(<L key="thr" plain c={ink.muted} sw={1} dash="4 3" p={[[left, y2(-80)], [right, y2(-80)]]} />);
        M2_SPIKES.forEach((s, i) => out.push(<C key={`x${i}`} x={x(s - 0.15)} y={y2(-80)} r={2.6} c={spikeInk} fill={ink.ground} />));
        out.push(<T key="tl" x={left} y={152} a="start" c={ink.neutral}>3. keep only the times</T>);
        M2_SPIKES.forEach((s, i) => out.push(<L key={`t${i}`} plain c={spikeInk} sw={2.2} p={[[x(s), 158], [x(s), 174]]} />));
        out.push(<L key="tax" plain c={ink.axis} sw={1} p={[[left, 176], [right, 176]]} />);
        out.push(<T key="cl" x={left} y={196} a="start" c={ink.neutral}>4. count K per bin, Δt = 20 ms</T>);
        for (let b = 0; b <= 5; b += 1) out.push(<L key={`g${b}`} plain c={ink.axis} sw={1} p={[[x(20 * b), 202], [x(20 * b), 228]]} />);
        M2_SPIKES.forEach((s, i) => out.push(<L key={`t2${i}`} plain c={spikeInk} sw={1.6} p={[[x(s), 204], [x(s), 214]]} />));
        counts.forEach((k, b) => out.push(<T key={`k${b}`} x={x(20 * b + 10)} y={226} c={spikeInk} b>{String(k)}</T>));
        strip('f', 258, 40, fieldAt, inputInk, 90, '5. field band, same electrode');
        out.push(<L key="axis" plain c={ink.axis} sw={1} p={[[left, 312], [right, 312]]} />);
        [0, 20, 40, 60, 80, 100].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={326} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={342} a="end" c={ink.muted}>time (ms)</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- M3 */
export function RasterPsthFigure() {
  const set = LAB.sets['poisson|20'], trials = set.spikes_ms, width = 100, hi = 2;   // highlighted bin: 200-300 ms
  const k = Array.from({ length: 12 }, (_, b) => trials.reduce((n, tr) => n + tr.filter(s => s >= b * width && s < (b + 1) * width).length, 0));
  const rate = k.map(v => 1000 * v / (trials.length * width)), top = Math.max(...LAB.rate_5ms, ...rate) * 1.1;
  return <Figure id="raster-psth">
    <Canvas label={`A raster of ${trials.length} trials, the counts per 100 ms bin added over trials, and the bars of count divided by trials and bin width in Hz, with the true rate.`} height={330} max={320}>
      {E => {
        const left = 30, right = E - 6, x = t => left + (right - left) * t / 1200, out = [];
        out.push(<T key="h1" x={left} y={10} a="start">1. one row per trial</T>);
        out.push(<R key="hl" x={x(hi * width)} y={15} w={x(width) - x(0)} h={98} c={ink.muted} dash="3 3" sw={1} />);
        trials.forEach((tr, i) => tr.forEach((s, j) => { if (s >= 0 && s < 1200) out.push(<L key={`r${i}-${j}`} plain c={spikeInk} sw={1.2} p={[[x(s), 18 + 4.6 * i], [x(s), 21.6 + 4.6 * i]]} />); }));
        out.push(<T key="tr" x={left - 3} y={22} a="end" c={ink.muted}>1</T>);
        out.push(<T key="tr2" x={left - 3} y={18 + 4.6 * 19 + 2} a="end" c={ink.muted}>{trials.length}</T>);
        out.push(<L key="on" c={ink.text} sw={1.2} p={[[x(0) + 4, 124], [x(0) + 4, 114]]} />);
        out.push(<T key="h2" x={left} y={134} a="start">2. spikes per bin, all trials</T>);
        k.forEach((v, b) => out.push(<T key={`k${b}`} x={x(b * width + width / 2)} y={152} c={b === hi ? ink.text : spikeInk} b={b === hi}>{String(v)}</T>));
        out.push(<T key="h3" x={left} y={176} a="start">{'3. ÷ (trials × Δt): Hz'}</T>);
        const y = v => 248 - 64 * v / top;
        rate.forEach((v, b) => out.push(<R key={`b${b}`} x={x(b * width) + 1} y={y(v)} w={x(width) - x(0) - 2} h={248 - y(v)} c={spikeInk} fill={spikeInk} o={b === hi ? 0.75 : 0.4} sw={1} r={0} />));
        out.push(<L key="true" plain c={trueInk} sw={1.6} dash="5 3" p={LAB.rate_5ms.map((v, i) => [x(2.5 + 5 * i), y(v)])} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 248], [right, 248]]} />);
        [0, 400, 800, 1200].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={262} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={276} a="end" c={ink.muted}>time from stimulus (ms)</T>);
        [0, Math.round(top / 2 / 10) * 10].forEach(v => out.push(<T key={`yv${v}`} x={left - 3} y={y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        out.push(<T key="hz" x={left - 3} y={y(top) + 6} a="end" c={ink.axis}>Hz</T>);
        out.push(<T key="note" x={left} y={300} a="start" c={ink.muted}>{`bin ${hi * width}–${(hi + 1) * width} ms: ${k[hi]} spikes`}</T>);
        out.push(<T key="note2" x={left} y={314} a="start" c={ink.muted}>{`÷ (${trials.length} × 0.1 s) = ${f1(rate[hi])} Hz`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'spikes, counts and bars', c: spikeInk, line: true }, { name: 'the true rate, known only in simulation', c: trueInk, line: true, dash: '5 3' }, { name: 'one bin followed through the three steps', c: ink.muted, line: true, dash: '3 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D2 */
export const WIDTH_SHOWN = [5, 20, 80];
export function WidthsFigure() {
  const set = LAB.sets['poisson|20'], at = Array.from({ length: 241 }, (_, i) => 5 * i);
  const curves = WIDTH_SHOWN.map(s => kernelRate(set.spikes_ms, s, at));
  const ratio = s => set.kernel.ratio[LAB.sigmas_ms.indexOf(s)];
  const top = Math.max(...curves.map(c => Math.max(...c)), ...LAB.rate_5ms) * 1.05;
  return <Figure id="widths">
    <Canvas label={`The same ${set.spikes_ms.length} trials smoothed with Gaussian kernels of 5, 20 and 80 ms, each against the true rate; error divided by the best width's error ${WIDTH_SHOWN.map(s => f2(ratio(s))).join(', ')}.`} height={326} max={320}>
      {E => {
        const left = 30, right = E - 6, x = t => left + (right - left) * t / 1200, out = [];
        WIDTH_SHOWN.forEach((s, j) => {
          const top0 = 8 + 104 * j, y = v => top0 + 82 - 62 * Math.min(v, top) / top;
          out.push(<T key={`h${j}`} x={left} y={top0 + 8} a="start">{`σ = ${s} ms: error ${f2(ratio(s))} × the best`}</T>);
          out.push(<L key={`t${j}`} plain c={trueInk} sw={1.4} dash="5 3" p={LAB.rate_5ms.map((v, i) => [x(2.5 + 5 * i), y(v)])} />);
          out.push(<L key={`c${j}`} plain c={spikeInk} sw={1.6} p={at.map((t, i) => [x(t), y(curves[j][i])])} />);
          out.push(<L key={`a${j}`} plain c={ink.axis} sw={1} p={[[left, y(0)], [right, y(0)]]} />);
          out.push(<T key={`y${j}`} x={left - 3} y={y(0) + 4} a="end" c={ink.axis}>0</T>);
          out.push(<T key={`y2${j}`} x={left - 3} y={y(50) + 4} a="end" c={ink.axis}>50</T>);
        });
        [0, 400, 800, 1200].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={310} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={324} a="end" c={ink.muted}>ms; rate in Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'kernel estimate from 20 trials', c: spikeInk, line: true }, { name: 'true rate (simulation only)', c: trueInk, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- M4 */
const M4_TICKS = [18, 31, 37, 52, 60, 63, 71, 90];
export const LAG = { tau: 30, sigma: 30 };
export function KernelFigure() {
  const sg = 6, bump = (t, s) => Math.exp(-0.5 * ((t - s) / sg) ** 2);
  const phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  return <Figure id="kernels">
    <Canvas label={`Each spike replaced by a Gaussian bump, the bumps added into a curve; below, the expected estimate after a step in the rate for a causal exponential kernel of ${LAG.tau} ms, which lags, and a centred Gaussian of ${LAG.sigma} ms, which rises before the step.`} height={300} max={320}>
      {E => {
        const left = 10, right = E - 6, out = [];
        const x = t => left + (right - left) * t / 110, yb = v => 100 - 30 * v;
        out.push(<T key="h" x={left} y={10} a="start">1. a bump per spike, then add</T>);
        M4_TICKS.forEach((s, i) => {
          out.push(<L key={`t${i}`} plain c={spikeInk} sw={2} p={[[x(s), 104], [x(s), 116]]} />);
          out.push(<L key={`b${i}`} plain c={spikeInk} sw={1} so={0.6} p={Array.from({ length: 61 }, (_, j) => { const t = s - 3 * sg + j * sg / 10; return [x(t), yb(bump(t, s))]; })} />);
        });
        out.push(<L key="sum" plain c={spikeInk} sw={2} p={Array.from({ length: 221 }, (_, j) => { const t = j / 2; return [x(t), yb(M4_TICKS.reduce((a, s) => a + bump(t, s), 0))]; })} />);
        out.push(<T key="lsum" x={right} y={22} a="end" c={spikeInk}>sum of bumps</T>);
        out.push(<L key="ax1" plain c={ink.axis} sw={1} p={[[left, 100], [right, 100]]} />);
        // lag panel: expected estimates after a step from 10 to 60 Hz at 100 ms
        const X = t => left + (right - left) * t / 300, Y = v => 270 - 1.8 * v;
        out.push(<T key="h2" x={left} y={150} a="start">2. after a step in the rate</T>);
        out.push(<L key="step" plain c={trueInk} sw={1.6} dash="5 3" p={[[X(0), Y(10)], [X(100), Y(10)], [X(100), Y(60)], [X(300), Y(60)]]} />);
        out.push(<L key="causal" plain c={spikeInk} sw={2} p={Array.from({ length: 301 }, (_, t) => [X(t), Y(t < 100 ? 10 : 10 + 50 * (1 - Math.exp(-(t - 100) / LAG.tau)))])} />);
        out.push(<L key="centred" plain c={inputInk} sw={1.6} dash="2 2" p={Array.from({ length: 301 }, (_, t) => [X(t), Y(10 + 50 * phi((t - 100) / LAG.sigma))])} />);
        const half = 100 + LAG.tau * Math.LN2;
        out.push(<C key="hm" x={X(half)} y={Y(35)} r={2.6} c={spikeInk} fill={spikeInk} />);
        out.push(<T key="lh" x={X(half) + 6} y={Y(35) + 12} a="start" c={spikeInk}>{`half way at +${f1(LAG.tau * Math.LN2)} ms`}</T>);
        out.push(<L key="ax2" plain c={ink.axis} sw={1} p={[[left, 270], [right, 270]]} />);
        [0, 100, 200, 300].forEach(t => out.push(<Tc key={`a${t}`} x={X(t)} y={284} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={298} a="end" c={ink.muted}>ms</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `causal exponential, τ = ${LAG.tau} ms (uses only the past)`, c: spikeInk, line: true }, { name: `centred Gaussian, σ = ${LAG.sigma} ms (uses the future)`, c: inputInk, line: true, dash: '2 2' }, { name: 'the rate: 10 Hz, then 60 Hz', c: trueInk, line: true, dash: '5 3' }]} />
  </Figure>;
}

export function erf(x) {
  // Abramowitz and Stegun 7.1.26, error below 1.5e-7
  const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

/* ---------------------------------------------------------------- M5 */
function mulberry(seed) {
  let a = seed;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function gammaDraw(rnd, shape) {
  // Marsaglia and Tsang, with the boost for shape < 1
  if (shape < 1) return gammaDraw(rnd, shape + 1) * rnd() ** (1 / shape);
  const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x, v;
    do { const u1 = rnd(), u2 = rnd(); x = Math.sqrt(-2 * Math.log(u1 || 1e-12)) * Math.cos(2 * Math.PI * u2); v = 1 + c * x; } while (v <= 0);
    v = v * v * v; const u = rnd();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}
function exampleTrain(kind, seed, rate = 20, span = 600) {
  const rnd = mulberry(seed), out = [];
  const shape = { poisson: 1, regular: 4, bursty: 0.5, dead: 1, gain: 1 }[kind];
  const r = kind === 'gain' ? rate * [1.45, 0.6][seed % 2] : rate;
  let t = -200;
  for (;;) {
    t += (kind === 'dead' ? 2 : 0) + 1000 * gammaDraw(rnd, shape) / (shape * r);
    if (t > span) break;
    if (t >= 0) out.push(t);
  }
  return out;
}
export const KIND_ROWS = [['poisson', 'Poisson', 'nobody waits for anyone'], ['dead', 'dead time 2 ms', 'one barista pauses'], ['regular', 'regular, shape 4', 'a long queue: even gaps'], ['bursty', 'bursty, shape 0.5', 'a bus unloads a group'], ['gain', 'gain per trial', 'a sunny, a rainy morning']];
export function TrainKindsFigure() {
  return <Figure id="train-kinds">
    <Canvas label="Example trains of five kinds at a mean of 20 spikes per second over 600 ms, each with the shape of its interval histogram, CV and LV from long simulated recordings." height={5 * 62 + 24} max={320}>
      {E => {
        const left = 6, right = E - 70, x = t => left + (right - left) * t / 600, out = [];
        KIND_ROWS.forEach(([kind, name, cart], j) => {
          const top = 6 + 62 * j, L0 = ST.long[kind];
          out.push(<T key={`n${j}`} x={left} y={top + 8} a="start" c={ink.text}>{name}</T>);
          out.push(<T key={`c${j}`} x={left} y={top + 20} a="start" c={ink.muted}>{cart}</T>);
          const rows = kind === 'gain' ? [exampleTrain(kind, 12), exampleTrain(kind, 13)] : [exampleTrain(kind, 40 + j)];
          rows.forEach((tr, r) => {
            const y0 = top + 26 + 12 * r;
            if (kind === 'dead') tr.forEach((s, i) => out.push(<R key={`d${j}-${i}`} x={x(s)} y={y0} w={x(2) - x(0) + 1.2} h={10} c="none" fill={ink.muted} o={0.5} r={0} sw={0} />));
            tr.forEach((s, i) => out.push(<L key={`t${j}-${r}-${i}`} plain c={spikeInk} sw={1.4} p={[[x(s), y0], [x(s), y0 + 10]]} />));
          });
          // ISI histogram thumbnail from the lab data (200 s, flat rate)
          const h = ST.lab[`${kind}|0|200`].hist.slice(0, 30), m = Math.max(...h), hx = right + 8, hw = E - 4 - hx;
          h.forEach((v, i) => out.push(<R key={`h${j}-${i}`} x={hx + hw * i / 30} y={top + 46 - 30 * v / m} w={hw / 30} h={30 * v / m} c="none" fill={spikeInk} o={0.6} r={0} sw={0} />));
          out.push(<T key={`cv${j}`} x={E - 4} y={top + 58} a="end" c={ink.muted}>{`CV ${f2(L0.cv)}, LV ${f2(L0.lv)}`}</T>);
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 5 * 62 + 8], [right, 5 * 62 + 8]]} />);
        out.push(<T key="ms" x={left} y={5 * 62 + 22} a="start" c={ink.muted}>0 to 600 ms</T>);
        out.push(<T key="hl" x={E - 4} y={5 * 62 + 22} a="end" c={ink.muted}>ISI 0–150 ms</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D4 */
export function FanoFigure() {
  const W = ST.windows_ms, kinds = ['poisson', 'dead', 'regular', 'bursty', 'gain'];
  const style = { poisson: [ink.text, undefined, 'circle'], dead: [ink.muted, '2 2', 'square'], regular: [inputInk, undefined, 'triangle'], bursty: [spikeInk, undefined, 'diamond'], gain: [trueInk, '5 3', 'cross'] };
  return <Figure id="fano">
    <Canvas label="Fano factor of the count against the window, from 1 ms to 1 s, for five kinds of train at 20 spikes per second: every kind starts near 1 in short windows; regular and bursty trains approach the square of their CV, 0.25 and 2, drawn as dotted lines; a trial gain lifts only long windows." height={230} max={320}>
      {E => {
        const left = 30, right = E - 8, x = w => left + (right - left) * Math.log10(w) / 3, y = v => 200 - 60 * v, out = [];
        [0, 1, 2, 3].forEach(v => { out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.8} dash={v === 1 ? undefined : '2 3'} p={[[left, y(v)], [right, y(v)]]} />); out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>); });
        // the long-window limits CV² of the two renewal trains that leave 1: regular 0.25, bursty 2
        ['regular', 'bursty'].forEach(k => {
          const v = ST.exact[k].ff_long, c = style[k][0];
          out.push(<L key={`lim${k}`} plain c={c} sw={1} dash="1 4" p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`liml${k}`} x={left + 2} y={k === 'regular' ? y(v) + 11 : y(v) - 5} a="start" c={c}>{`CV² = ${num(v, 2)} (${k})`}</T>);
        });
        kinds.forEach(k => {
          const [c, dash, shape] = style[k];
          out.push(<L key={k} plain c={c} sw={1.6} dash={dash} p={W.map((w, i) => [x(w), y(ST.long[k].ff[i])])} />);
          W.forEach((w, i) => out.push(<Mark key={`${k}${i}`} x={x(w)} y={y(ST.long[k].ff[i])} shape={shape} c={c} size={2.6} />));
        });
        [1, 10, 100, 1000].forEach(w => out.push(<Tc key={`a${w}`} x={x(w)} y={214} c={ink.axis} lo={1} hi={E - 1}>{String(w)}</Tc>));
        out.push(<T key="xl" x={right} y={228} a="end" c={ink.muted}>window Δt (ms)</T>);
        out.push(<T key="yl" x={left} y={10} a="start" c={ink.muted}>Fano factor FF(Δt)</T>);
        return out;
      }}
    </Canvas>
    <Key items={kinds.map(k => ({ name: KIND_ROWS.find(r => r[0] === k)[1], c: style[k][0], shape: style[k][2] }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- CV against LV under a slow rate change */
// A hand-placed train: quiet, busy, quiet. CV and LV printed in the drawing are computed from these times.
export const CVLV_TIMES = [0, 40, 190, 250, 300, 318, 330, 348, 352, 375, 384, 410, 416, 440, 447, 470, 480, 500, 640, 700, 890, 960];
const CVLV_PAIR = 5;                                         // intervals 318→330 and 330→348
export function cvLv(times) {
  const I = times.slice(1).map((t, i) => t - times[i]), n = I.length, mean = I.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(I.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  let lv = 0;
  for (let i = 0; i + 1 < n; i += 1) lv += ((I[i] - I[i + 1]) / (I[i] + I[i + 1])) ** 2;
  return { I, cv: sd / mean, lv: 3 * lv / (n - 1) };
}
export function CvLvFigure() {
  const { I, cv, lv } = cvLv(CVLV_TIMES), a = I[CVLV_PAIR], b = I[CVLV_PAIR + 1];
  const term = ((a - b) / (a + b)) ** 2;
  return <Figure id="cv-lv">
    <Canvas label={`One train whose rate changes slowly, quiet then busy then quiet. CV pools all ${I.length} intervals, short ones from the busy stretch and long ones from the quiet stretches, so their spread is wide: CV ${num(cv, 2)}. LV compares each interval only with the next, which lies in the same stretch; one pair worked: ${a} and ${b} ms give ((${a} − ${b}) ÷ (${a} + ${b}))² = ${num(term, 2)}. LV of all pairs: ${num(lv, 2)}.`} height={286} max={320}>
      {E => {
        const out = [], left = 8, right = E - 8, x = t => left + (right - left) * t / 960;
        out.push(<T key="h" x={left} y={12} a="start" c={ink.text}>1. a train, quiet → busy → quiet</T>);
        const rate = t => 26 + 14 * Math.exp(-(((t - 400) / 110) ** 2));
        out.push(<L key="rate" plain c={trueInk} sw={1.4} dash="5 3" p={Array.from({ length: 49 }, (_, k) => [x(20 * k), 66 - rate(20 * k)])} />);
        out.push(<T key="rl" x={right} y={30} a="end" c={trueInk}>slow rate change</T>);
        CVLV_TIMES.forEach((t, i) => out.push(<L key={`t${i}`} plain c={spikeInk} sw={1.6} p={[[x(t), 46], [x(t), 60]]} />));
        I.forEach((v, i) => {
          const pair = i === CVLV_PAIR || i === CVLV_PAIR + 1, y = 68 + 5 * (i % 2);
          out.push(<L key={`i${i}`} plain c={pair ? ink.text : ink.muted} sw={pair ? 2.6 : 1.4} p={[[x(CVLV_TIMES[i]) + 0.6, y], [x(CVLV_TIMES[i + 1]) - 0.6, y]]} />);
        });
        out.push(<T key="il" x={left} y={92} a="start" c={ink.muted}>each segment is one interval</T>);
        // 2. CV: every interval on one line of lengths
        out.push(<T key="h2" x={left} y={116} a="start" c={ink.text}>2. CV pools every interval</T>);
        const lx = v => left + (right - left) * v / 200, busy = i => CVLV_TIMES[i] >= 300 && CVLV_TIMES[i + 1] <= 500;
        out.push(<T key="bl" x={left} y={134} a="start" c={spikeInk}>busy: short</T>);
        out.push(<T key="ql" x={right} y={134} a="end" c={ink.neutral}>quiet: long</T>);
        I.forEach((v, i) => out.push(<Mark key={`d${i}`} x={lx(v)} y={144} shape={busy(i) ? 'circle' : 'square'} c={busy(i) ? spikeInk : ink.neutral} hollow={!busy(i)} size={2.4} />));
        out.push(<L key="lax" plain c={ink.axis} sw={1} p={[[left, 151], [right, 151]]} />);
        [0, 100, 200].forEach(v => out.push(<Tc key={`l${v}`} x={lx(v)} y={164} c={ink.axis} lo={1} hi={E - 1}>{v === 200 ? '200 ms' : String(v)}</Tc>));
        out.push(<T key="cv" x={left} y={182} a="start" c={ink.neutral}>{`wide spread: CV = ${num(cv, 2)}, above 1`}</T>);
        // 3. LV: one interval against the next
        out.push(<T key="h3" x={left} y={206} a="start" c={ink.text}>3. LV pairs each with the next</T>);
        const t0 = CVLV_TIMES[CVLV_PAIR], zx = t => left + 30 + (Math.min(right - left - 60, 150)) * (t - t0) / (a + b);
        [t0, t0 + a, t0 + a + b].forEach((t, j) => out.push(<L key={`z${j}`} plain c={spikeInk} sw={2} p={[[zx(t), 214], [zx(t), 228]]} />));
        out.push(<L key="za" plain c={ink.text} sw={2.4} p={[[zx(t0) + 1, 234], [zx(t0 + a) - 1, 234]]} />);
        out.push(<L key="zb" plain c={ink.text} sw={2.4} p={[[zx(t0 + a) + 1, 234], [zx(t0 + a + b) - 1, 234]]} />);
        out.push(<T key="zal" x={(zx(t0) + zx(t0 + a)) / 2} y={248} c={ink.neutral}>{`${a} ms`}</T>);
        out.push(<T key="zbl" x={(zx(t0 + a) + zx(t0 + a + b)) / 2} y={248} c={ink.neutral}>{`${b} ms`}</T>);
        out.push(<T key="lv1" x={left} y={266} a="start" c={ink.neutral}>{`((${a} − ${b}) ÷ (${a} + ${b}))² = ${num(term, 2)}`}</T>);
        out.push(<T key="lv2" x={left} y={282} a="start" c={ink.neutral}>{`same stretch: LV of all pairs ${num(lv, 2)}`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- M6 */
const PAIR_SETS = {
  regular: [[40, 95, 150, 200, 252], [20, 72, 128, 181, 236], [60, 112, 166, 219]],
  bursty: [[30, 38, 45, 160, 168], [100, 108, 230, 238, 244], [52, 58, 190]],
};
export function PairsFigure() {
  const reach = 22;
  return <Figure id="pairs">
    <Canvas label="Pairs of spikes closer than a kernel's reach, for three trials of a regular and of a bursty train: within-trial pairs are rare in the regular train and common in the bursty one; the Poisson-based cost counts all pairs, the cross-trial cost only pairs from different trials." height={244} max={320}>
      {E => {
        const out = [], left = 26, right = E - 6, x = t => left + (right - left) * t / 260;
        Object.entries(PAIR_SETS).forEach(([kind, rows], p) => {
          const top = 8 + 118 * p, yr = i => top + 30 + 26 * i;
          out.push(<T key={`h${p}`} x={left} y={top + 8} a="start" c={ink.text}>{kind === 'regular' ? 'regular: few pairs in one trial' : 'bursty: many pairs in one trial'}</T>);
          rows.forEach((tr, i) => {
            out.push(<T key={`r${p}${i}`} x={left - 6} y={yr(i) + 4} a="end" c={ink.muted}>{String(i + 1)}</T>);
            out.push(<L key={`l${p}${i}`} plain c={ink.axis} sw={0.8} p={[[left, yr(i)], [right, yr(i)]]} />);
            tr.forEach((s, a) => tr.forEach((s2, b) => { if (b > a && s2 - s < reach) out.push(<L key={`w${p}${i}${a}${b}`} plain c={spikeInk} sw={1.6} p={[[x(s), yr(i) - 4], [x((s + s2) / 2), yr(i) - 13], [x(s2), yr(i) - 4]]} />); }));
            rows.forEach((tr2, j) => { if (j > i) tr.forEach((s, a) => tr2.forEach((s2, b) => { if (Math.abs(s2 - s) < reach) out.push(<L key={`c${p}${i}${j}${a}${b}`} plain c={inputInk} sw={1} so={0.8} p={[[x(s), yr(i) + 4], [x(s2), yr(j) - 4]]} />); })); });
            tr.forEach((s, a) => out.push(<L key={`t${p}${i}${a}`} plain c={ink.text} sw={2} p={[[x(s), yr(i) - 5], [x(s), yr(i) + 5]]} />));
          });
        });
        out.push(<T key="ms" x={right} y={240} a="end" c={ink.muted}>{`pairs closer than ${reach} ms joined`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'a pair inside one trial: the Poisson-based cost counts it', c: spikeInk, line: true }, { name: 'a pair from two trials: both costs count it', c: inputInk, line: true }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D9 */
export const ARM_STYLE = [['poisson_cost', 'Poisson-based cost', spikeInk, undefined, 'circle'], ['cross_trial', 'cross-trial cost', inputInk, undefined, 'square'], ['hand_fixed', 'fixed hand width', ink.muted, '5 3', 'triangle'], ['hand_scaled', 'scaled hand width', ink.text, '2 2', 'diamond']];
export function FinalsFigure({ fam = 'kernel' }) {
  const F = results.finals[fam], kinds = ['poisson', 'dead', 'regular', 'bursty', 'gain'], NS = [5, 20, 80];
  const top = Math.min(2.6, Math.max(...kinds.flatMap(k => NS.flatMap(n => ARM_STYLE.map(([a]) => F[`${k}|${n}`][a].median)))) * 1.05);
  return <Figure id={`finals-${fam}`}>
    <Canvas label={`Error divided by the oracle width's error against the number of trials, one panel per kind of train, for four ways of choosing the width (${fam === 'kernel' ? 'Gaussian kernel' : 'bins'}); lines join medians, dots are single worlds.`} height={5 * 84 + 30} max={320}>
      {E => {
        const out = [], left = 34, right = E - 10, x = j => left + (right - left) * (0.08 + 0.84 * j / 2);
        kinds.forEach((k, p) => {
          const t0 = 10 + 84 * p, y = v => t0 + 68 - 52 * (Math.min(v, top) - 1) / (top - 1);
          out.push(<T key={`h${p}`} x={left} y={t0 + 2} a="start" c={ink.text}>{KIND_ROWS.find(r => r[0] === k)[1]}</T>);
          [1, Math.round((1 + top) / 2 * 10) / 10].forEach(v => { out.push(<L key={`g${p}${v}`} plain c={ink.axis} sw={0.8} dash={v === 1 ? undefined : '2 3'} p={[[left, y(v)], [right, y(v)]]} />); out.push(<T key={`y${p}${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{v.toFixed(1)}</T>); });
          ARM_STYLE.forEach(([a, , c, dash, shape], q) => {
            const off = (q - 1.5) * 3;
            NS.forEach((n, j) => F[`${k}|${n}`][a].worlds.forEach((v, w) => out.push(<C key={`w${p}${q}${j}${w}`} x={x(j) + off} y={y(v)} r={1.1} c={c} fill={c} sw={0.5} />)));
            out.push(<L key={`l${p}${q}`} plain c={c} sw={1.6} dash={dash} p={NS.map((n, j) => [x(j) + off, y(F[`${k}|${n}`][a].median)])} />);
            NS.forEach((n, j) => out.push(<Mark key={`m${p}${q}${j}`} x={x(j) + off} y={y(F[`${k}|${n}`][a].median)} c={c} shape={shape} size={2.6} hollow />));
          });
        });
        NS.forEach((n, j) => out.push(<Tc key={`n${j}`} x={x(j)} y={5 * 84 + 16} c={ink.axis} lo={1} hi={E - 1}>{`${n} trials`}</Tc>));
        return out;
      }}
    </Canvas>
    <Key items={ARM_STYLE.map(([, name, c, dash, shape]) => ({ name, c, shape, hollow: true }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- M7 */
export function FieldGeometryFigure() {
  return <Figure id="field-geometry">
    <Canvas label="Schematic. Top: four pyramidal cells side by side in a slab of cortex, apical dendrites aligned towards the surface, with input on their upper dendrites; every current loop points the same way and the loops add at the electrode. Middle: a stellate cell whose dendrites radiate from its body, with input on each; their loops point every way and largely cancel at a distance. Bottom: a pavement sensor only adds weight, where currents can cancel." height={430} max={320}>
      {E => {
        const out = [], mid = E / 2, pia = 22, cy = 116, sc = 0.5, ap = (cy - pia - 20) / sc;
        out.push(<T key="h1" x={6} y={12} a="start" c={ink.text}>aligned cells: currents add</T>);
        out.push(<Units key="slab">
          <CortexSlab at={{ x: 2, y: pia }} width={E - 4} depth={118} white={0} boundaries={false} texture={0.5} vessels={false} />
          {[0, 1, 2, 3].map(i => <Pyramidal key={i} at={{ x: 30 + i * 34, y: cy, scale: sc }} apical={ap} length={22} collaterals={false} />)}
          <Microwire at={{ x: 30 + 4 * 34, y: 120 }} length={86} bare={8} width={3.4} />
        </Units>);
        [0, 1, 2, 3].forEach(i => {
          const cx = 30 + i * 34;
          out.push(<C key={`as${i}`} x={cx} y={cy - 40} r={2.4} c={inputInk} fill={inputInk} />);
          out.push(<L key={`ai${i}`} c={inputInk} sw={1.2} p={[[cx + 6, cy - 42], [cx + 6, cy - 9]]} />);
        });
        out.push(<T key="la" x={6} y={154} a="start" c={inputInk}>loops all point down:</T>);
        out.push(<T key="la2" x={6} y={168} a="start" c={inputInk}>a large field</T>);
        out.push(<T key="h2" x={6} y={196} a="start" c={ink.text}>around a centre: cancel</T>);
        const cx = mid, cy2 = 250, st = { x: cx, y: cy2, scale: 1.4 };
        out.push(<Units key="stellate"><Stellate at={st} length={14} /></Units>);
        [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => {
          const [tx, ty] = stellatePoint(`tip${i}`, st), dx = (tx - cx) / Math.hypot(tx - cx, ty - cy2), dy = (ty - cy2) / Math.hypot(tx - cx, ty - cy2), R = Math.hypot(tx - cx, ty - cy2), rr = 0.86 * R, o = 4.5;
          out.push(<C key={`rs${i}`} x={cx + rr * dx} y={cy2 + rr * dy} r={1.8} c={inputInk} fill={inputInk} />);
          out.push(<L key={`ri${i}`} c={inputInk} sw={1.1} p={[[cx + 0.8 * R * dx + o * dy, cy2 + 0.8 * R * dy - o * dx], [cx + 8 * dx + o * dy, cy2 + 8 * dy - o * dx]]} head={4} />);
        });
        out.push(<T key="lb" x={6} y={318} a="start" c={inputInk}>loops point every way:</T>);
        out.push(<T key="lb2" x={6} y={332} a="start" c={inputInk}>little reaches far</T>);
        out.push(<L key="sep" plain c={ink.axis} sw={0.8} dash="2 3" p={[[6, 344], [E - 6, 344]]} />);
        out.push(<T key="ih" x={6} y={362} a="start" c={ink.text}>where the cart's sensor stops</T>);
        out.push(<R key="mat" x={20} y={388} w={E - 40} h={8} c={ink.neutral} fill={ink.fill} />);
        [0.2, 0.45, 0.62, 0.8].forEach((f, i) => { const px = 20 + f * (E - 40); out.push(<C key={`p${i}`} x={px} y={375} r={4} c={inputInk} />); out.push(<L key={`pw${i}`} c={inputInk} sw={1.2} p={[[px, 380], [px, 388]]} />); });
        out.push(<T key="il" x={6} y={412} a="start" c={ink.muted}>walkers press: weight only adds;</T>);
        out.push(<T key="il2" x={6} y={426} a="start" c={ink.muted}>currents in and out of cells cancel</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- M8 */
export function FieldModelFigure() {
  const FD = results.field;
  return <Figure id="field-model">
    <Canvas label="The demonstration's wiring, cells drawn as small pyramidal cells and inhibitory interneurons: excitatory input from afar and inhibitory input from local interneurons reach 200 model cells; each cell fires by a rectified-linear rule; two read-outs are taken, the summed synaptic currents and the population rate." height={290} max={320}>
      {E => {
        const out = [], mid = E / 2;
        out.push(<T key="e" x={6} y={14} a="start" c={inputInk}>excitatory input</T>);
        out.push(<T key="e2" x={6} y={26} a="start" c={inputInk}>from afar</T>);
        [0, 1, 2].forEach(i => out.push(<L key={`e${i}`} c={inputInk} sw={1.4} p={[[14 + 20 * i, 34], [mid - 30 + 20 * i, 86]]} />));
        out.push(<T key="i" x={E - 6} y={14} a="end" c={inputInk}>local inhibitory</T>);
        out.push(<T key="i2" x={E - 6} y={26} a="end" c={inputInk}>cells</T>);
        out.push(<Units key="cells">
          {[0, 1].map(i => <Basket key={`ic${i}`} at={{ x: E - 20 - 26 * i, y: 44, scale: 0.5 }} targets={[]} stroke={inputInk} />)}
          {[0, 1, 2, 3, 4].map(i => <Pyramidal key={`c${i}`} at={{ x: mid - 40 + 20 * i, y: 128, scale: 0.36 }} apical={86} length={18} collaterals={false} />)}
        </Units>);
        [0, 1].forEach(i => { const cx = E - 20 - 26 * i; out.push(<L key={`ia${i}`} c={inputInk} sw={1.2} dash="4 3" p={[[cx - 4, 54], [mid + 20 * (i + 1) + 4, 123]]} />); });
        out.push(<L key="f" c={inputInk} sw={1.8} p={[[mid - 46, 142], [18, 172]]} />);
        out.push(<T key="fl" x={6} y={190} a="start" c={inputInk}>Σ|I|: every synaptic current</T>);
        out.push(<L key="o" c={spikeInk} sw={1.8} p={[[mid + 46, 142], [E - 14, 158], [E - 14, 200]]} />);
        out.push(<T key="ol" x={E - 6} y={216} a="end" c={spikeInk}>population rate</T>);
        out.push(<T key="cl" x={6} y={240} a="start" c={ink.neutral}>200 model cells fire when</T>);
        out.push(<T key="cl2" x={6} y={254} a="start" c={ink.neutral}>excitation − inhibition is high</T>);
        out.push(<T key="s" x={6} y={272} a="start" c={ink.muted}>{`inhibition in scenario B: × ${FD.f_inh}`}</T>);
        out.push(<T key="s2" x={6} y={286} a="start" c={ink.muted}>a model built to show the idea</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- M9 + D6 */
export function MatrixFigure() {
  const n = POP.spikes_ms.length, rest = Array.from({ length: n }, (_, c) => c).filter(c => !POP.volley_cells.includes(c) && !POP.slow_cells.includes(c));
  const order = [...POP.volley_cells, ...POP.slow_cells, ...rest];
  const groups = [['volley', 0, POP.volley_cells.length], ['slow', POP.volley_cells.length, POP.slow_cells.length], ['rest', POP.volley_cells.length + POP.slow_cells.length, rest.length]];
  const max10 = Math.max(...POP.m10.flat()), max100 = Math.max(...POP.m100.flat());
  return <Figure id="matrix">
    <Canvas label={`A raster of ${n} cells over 1.2 s, rows grouped as volley cells, slow-rise cells and the rest, with a grid of 100 ms bins, and the cells-by-bins matrix of counts at 10 ms and at 100 ms bins. The volleys stand out as thin columns at 10 ms and blur at 100 ms; the slow rise shows better at 100 ms.`} height={3 * 124 + 34} max={320}>
      {E => {
        const out = [], left = 46, right = E - 8, x = t => left + (right - left) * t / 1200, rowH = 2.3;
        const panel = (j, title) => {
          const t0 = 8 + 124 * j, y0 = t0 + 10;
          out.push(<T key={`h${j}`} x={left} y={t0 + 4} a="start" c={ink.text}>{title}</T>);
          groups.forEach(([g, start, len], q) => { out.push(<T key={`g${j}${q}`} x={left - 5} y={y0 + rowH * (start + len / 2) + 4} a="end" c={ink.muted}>{g}</T>); if (q) out.push(<L key={`gl${j}${q}`} plain c={ink.axis} sw={0.6} p={[[left, y0 + rowH * start], [right, y0 + rowH * start]]} />); });
          return y0;
        };
        let y0 = panel(0, 'cells × time: the raster');
        order.forEach((c, r) => POP.spikes_ms[c].forEach((s, i) => out.push(<L key={`s${c}-${i}`} plain c={spikeInk} sw={1} p={[[x(s), y0 + rowH * r + 0.3], [x(s), y0 + rowH * (r + 1) - 0.3]]} />)));
        y0 = panel(1, 'counts, Δt = 10 ms: 120 bins');
        order.forEach((c, r) => POP.m10[c].forEach((v, b) => { if (v) out.push(<R key={`a${c}-${b}`} x={x(10 * b)} y={y0 + rowH * r} w={x(10) - x(0) + 0.3} h={rowH} c="none" fill={spikeInk} o={0.25 + 0.75 * v / max10} sw={0} r={0} />); }));
        y0 = panel(2, 'counts, Δt = 100 ms: 12 bins');
        order.forEach((c, r) => POP.m100[c].forEach((v, b) => { if (v) out.push(<R key={`b${c}-${b}`} x={x(100 * b)} y={y0 + rowH * r} w={x(100) - x(0) - 0.4} h={rowH} c="none" fill={spikeInk} o={0.1 + 0.9 * v / max100} sw={0} r={0} />); }));
        [0, 400, 800, 1200].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={3 * 124 + 16} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={3 * 124 + 30} a="end" c={ink.muted}>ms; brighter = more spikes</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7 */
export function RampFigure() {
  const RP = POP.ramp, top = 45;
  return <Figure id="ramp">
    <Canvas label={`Twelve of 30 trials, each stepping from 5 to 40 Hz at its own time between 300 and 800 ms (marked), and below the average over the 30 trials, which rises as a ramp that no single trial has.`} height={272} max={320}>
      {E => {
        const out = [], left = 30, right = E - 8, x = t => left + (right - left) * t / 1200;
        out.push(<T key="h1" x={left} y={10} a="start" c={ink.text}>single trials: one step each</T>);
        RP.spikes_ms.forEach((tr, i) => {
          const y0 = 18 + 8 * i;
          out.push(<C key={`m${i}`} x={x(RP.steps_ms[i])} y={y0 + 3} r={1.8} c={trueInk} fill={trueInk} />);
          tr.forEach((s, j) => out.push(<L key={`t${i}-${j}`} plain c={spikeInk} sw={1} p={[[x(s), y0], [x(s), y0 + 6]]} />));
        });
        const y = v => 236 - 100 * v / top;
        out.push(<T key="h2" x={left} y={124} a="start" c={ink.text}>average of 30 trials</T>);
        RP.psth_50ms.forEach((v, b) => out.push(<R key={`p${b}`} x={x(50 * b) + 0.6} y={y(v)} w={x(50) - x(0) - 1.2} h={236 - y(v)} c="none" fill={spikeInk} o={0.4} sw={0} r={0} />));
        out.push(<L key="mean" plain c={spikeInk} sw={1.8} p={RP.mean_rate_10ms.map((v, i) => [x(5 + 10 * i), y(v)])} />);
        out.push(<L key="exact" plain c={trueInk} sw={1.6} dash="5 3" p={RP.exact_10ms.map((v, i) => [x(5 + 10 * i), y(v)])} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 236], [right, 236]]} />);
        [0, 20, 40].forEach(v => out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{String(v)}</T>));
        [0, 400, 800, 1200].forEach(t => out.push(<Tc key={`a${t}`} x={x(t)} y={250} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="ms" x={right} y={262} a="end" c={ink.muted}>ms; rate in Hz</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'step time of each trial', c: trueInk, shape: 'circle' }, { name: 'average of the 30 trials’ rates (line) and their spikes in 50 ms bars', c: spikeInk, line: true }, { name: 'the ramp expected for step times spread evenly over 300–800 ms', c: trueInk, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D8 */
export const STRIP = [
  ['one spike: trough to peak', 0.30, 0.85, 'event width: 0.30–0.85 ms [choice]'],
  ['dead time after a spike', 2, 2, 'pause after each event: 2 ms'],
  ['gap between spikes at 20 Hz', 50, 50, 'typical interval: 50 ms'],
  ['a change of the rate', 20, 150, 'rate time constant: 20–150 ms'],
  ['synaptic currents of the field', 3, 8, 'current decay: 3–8 ms [choice]'],
  ['one trial', 1200, 1200, 'scored window: 1.2 s'],
];
export function TimescaleFigure() {
  return <Figure id="timescales">
    <Canvas label="Timescales of the page on one logarithmic axis from 0.1 ms to 10 s, each band named by its kind of time." height={STRIP.length * 46 + 40} max={320}>
      {E => {
        const out = [], left = 8, right = E - 8, x = ms => left + (right - left) * (Math.log10(ms) + 1) / 5;
        out.push(<L key="axis" plain c={ink.axis} sw={1} p={[[left, STRIP.length * 46 + 10], [right, STRIP.length * 46 + 10]]} />);
        [0.1, 1, 10, 100, 1000, 10000].forEach(v => out.push(<L key={`g${v}`} plain c={ink.axis} sw={1} p={[[x(v), STRIP.length * 46 + 6], [x(v), STRIP.length * 46 + 14]]} />));
        STRIP.forEach(([name, lo, hi, kind], j) => {
          const y0 = 14 + 46 * j;
          out.push(<T key={`n${j}`} x={left} y={y0} a="start" c={ink.text}>{name}</T>);
          const a = x(lo), b = Math.max(x(hi), a + 3);
          out.push(<R key={`b${j}`} x={a} y={y0 + 5} w={b - a} h={7} c={j === 4 ? inputInk : spikeInk} fill={j === 4 ? inputInk : spikeInk} o={0.8} r={1} sw={0} />);
          out.push(<T key={`k${j}`} x={left} y={y0 + 27} a="start" c={ink.muted}>{kind}</T>);
        });
        [['0.1 ms', 0.1], ['1', 1], ['10', 10], ['100', 100], ['1 s', 1000], ['10 s', 10000]].forEach(([s, v]) => out.push(<Tc key={`a${v}`} x={x(v)} y={STRIP.length * 46 + 26} c={ink.axis} lo={1} hi={E - 1}>{s}</Tc>));
        return out;
      }}
    </Canvas>
  </Figure>;
}

export { barRate };

/* ---------------------------------------------------------------- the world: the cart */
export function CartFigure() {
  const sales = [4, 11, 13, 14, 31, 47, 52, 53, 55, 70, 88];
  return <Figure id="cart">
    <Canvas label="The coffee cart by a bus stop: each sale prints a time on the till roll and nothing else; a pavement sensor beside the cart feels every walker, buyer or not, for the seconds each is on it." height={214} max={320}>
      {E => {
        const out = [], cx = 0.3 * E;
        out.push(<R key="cart" x={cx - 30} y={40} w={60} h={34} c={ink.neutral} fill={ink.fill} />);
        out.push(<C key="w1" x={cx - 18} y={80} r={6} c={ink.neutral} />);
        out.push(<C key="w2" x={cx + 18} y={80} r={6} c={ink.neutral} />);
        out.push(<T key="cl" x={cx - 36} y={62} a="end" c={ink.text}>cart</T>);
        out.push(<T key="bus" x={E - 6} y={22} a="end" c={ink.muted}>bus stop: groups arrive</T>);
        out.push(<L key="busa" c={ink.muted} sw={1.2} p={[[E - 30, 28], [cx + 40, 54]]} />);
        // till roll: a strip of paper with printed times as ticks
        const rx = 8, rw = E - 16, ry = 110, x = m => rx + rw * m / 90;
        out.push(<T key="tl" x={rx} y={ry - 6} a="start" c={ink.text}>till roll: one printed time per sale</T>);
        out.push(<R key="roll" x={rx} y={ry} w={rw} h={22} c={ink.neutral} fill={ink.fill} r={1} />);
        sales.forEach((m, i) => out.push(<L key={`s${i}`} plain c={spikeInk} sw={2} p={[[x(m), ry + 4], [x(m), ry + 18]]} />));
        out.push(<L key="tr" c={spikeInk} sw={1.2} p={[[cx, 88], [cx, ry - 20]]} />);
        [0, 30, 60, 90].forEach(m => out.push(<Tc key={`m${m}`} x={x(m)} y={ry + 34} c={ink.axis} lo={1} hi={E - 1}>{`${m}`}</Tc>));
        out.push(<T key="mm" x={E - 8} y={ry + 48} a="end" c={ink.muted}>minutes after 7:30</T>);
        // pavement sensor
        const py = 186;
        out.push(<R key="mat" x={8} y={py} w={E - 16} h={8} c={inputInk} fill={ink.fill} />);
        [0.12, 0.3, 0.55, 0.78, 0.9].forEach((f, i) => { const px = 8 + f * (E - 16); out.push(<C key={`p${i}`} x={px} y={py - 12} r={4} c={inputInk} />); out.push(<L key={`pa${i}`} c={inputInk} sw={1} p={[[px, py - 7], [px, py - 1]]} />); });
        out.push(<T key="pl" x={8} y={py + 22} a="start" c={inputInk}>pavement sensor: every walker presses</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the experiment's layout */
export function ExperimentFigure() {
  return <Figure id="experiment">
    <Canvas label="The experiment: two settings worlds fit the hand widths; ten final worlds each hold five kinds of train (Poisson, dead time, regular, bursty, trial gain) at 5, 20 and 80 trials, 40 data sets each; every data set is simulated from −0.5 to 1.7 s and scored on 0 to 1.2 s; each rule picks one width from the list, and its error is divided by the error at the best width." height={278} max={320}>
      {E => {
        const out = [];
        out.push(<T key="h1" x={6} y={12} a="start" c={ink.text}>worlds 1, 2: fit hand widths only</T>);
        [0, 1].forEach(i => out.push(<R key={`s${i}`} x={8 + 18 * i} y={18} w={14} h={14} c={ink.muted} />));
        out.push(<T key="h2" x={6} y={50} a="start" c={ink.text}>worlds 1801–1810: scored once</T>);
        Array.from({ length: 10 }, (_, i) => out.push(<R key={`f${i}`} x={8 + 18 * i} y={56} w={14} h={14} c={spikeInk} />));
        out.push(<T key="h3" x={6} y={88} a="start" c={ink.text}>each world: 5 kinds × 3 trial counts</T>);
        const names = ['Poisson', 'dead time', 'regular', 'bursty', 'trial gain'], lab = 70;
        const gx = 6 + lab, gw = Math.min(E - 8 - gx, 168), cw = gw / 3, ch = 15, gy = 110;
        out.push(<T key="tl" x={gx - 6} y={104} a="end" c={ink.muted}>trials:</T>);
        ['5', '20', '80'].forEach((n, j) => out.push(<T key={`n${j}`} x={gx + cw * (j + 0.5)} y={104} c={ink.muted}>{n}</T>));
        names.forEach((name, r) => {
          out.push(<T key={`k${r}`} x={gx - 6} y={gy + ch * r + 11} a="end" c={ink.neutral}>{name}</T>);
          [0, 1, 2].forEach(j => out.push(<R key={`c${r}${j}`} x={gx + cw * j + 2} y={gy + ch * r + 2} w={cw - 4} h={ch - 3} c={ink.axis} r={1} />));
        });
        out.push(<T key="h4" x={6} y={200} a="start" c={ink.muted}>each cell: 40 data sets</T>);
        // one data set's timeline
        const x0 = 8, x1 = E - 8, x = t => x0 + (x1 - x0) * (t + 0.5) / 2.2;
        out.push(<L key="span" plain c={ink.neutral} sw={1.4} p={[[x(-0.5), 232], [x(1.7), 232]]} />);
        out.push(<R key="win" x={x(0)} y={224} w={x(1.2) - x(0)} h={16} c={spikeInk} fill={spikeInk} o={0.15} />);
        [[-0.5, '−0.5'], [0, '0'], [1.2, '1.2'], [1.7, '1.7 s']].forEach(([t, s]) => out.push(<Tc key={`t${t}`} x={x(t)} y={254} c={ink.axis} lo={1} hi={E - 1}>{s}</Tc>));
        out.push(<T key="wl" x={x(0.6)} y={220} c={spikeInk}>scored window</T>);
        out.push(<T key="h5" x={6} y={272} a="start" c={ink.muted}>each rule picks one width</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
