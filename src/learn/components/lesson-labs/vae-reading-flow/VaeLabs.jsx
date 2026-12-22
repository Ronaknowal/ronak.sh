import { useMemo, useState } from 'react';
import { FlowLab, FlowControls, FlowChoice, FlowSlider, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, Dot, L, Pixels, R, T, Waiting, digitHue, ink, num } from './VaeShared.jsx';
import { Axis, LOGP60, RingPlot, X60, box, offCircle, sample } from './VaeFigures.jsx';
import { keyOf, pixelsOf, useAudit, useDigits, useRing } from './VaeModel.jsx';
import { aggregateDensity, digitDecode, elboParts, exactGradient, gradientDraws, meanOf, nearest, normalLogPdf, posteriorDensity, priorDensity2, ringDecode, ringLogDensity, sdOf } from '../../../data/vae-models.js';

/* Labs of the VAE lesson. Every lab keeps its own state and computes its model live. */

const fmt = (v, d = 3) => num(v, d);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/* ------------------------------------------------------------ section 2: the ELBO of one commute */

const BEST = [2.276, 0.112];

/** Symmetric round ticks that stay inside ±reach: 0 and ±(the largest 1, 2 or 5 times a power of 10 below 0.85 reach). */
function niceTicks(reach) {
  const top = 0.85 * reach, p = 10 ** Math.floor(Math.log10(top));
  const step = [5, 2, 1].map(k => k * p).find(v => v <= top);
  return [-step, 0, step];
}

export function ElboLab() {
  const [m, setM] = useState(2.2), [s, setS] = useState(0.25), [preset, setPreset] = useState('guess');
  const parts = useMemo(() => elboParts(X60, m, s, LOGP60), [m, s]);
  const choose = key => { setPreset(key); const [a, b] = { guess: [2.2, 0.25], best: BEST, prior: [0, 1] }[key]; setM(a); setS(b); };
  const lo = -20, inRange = parts.elbo >= lo;
  return <FlowLab id="vae-elbo-lab" label="How far is the bound from log p(x), and which part of it moves when q changes?">
    <Canvas label={`Densities over the traffic level z for a 60-minute commute: the prior, dashed; the exact posterior, violet; and q(z) = N(${fmt(m, 2)}, ${fmt(s, 2)}²), amber. Below, a scale in nats: log p(60) = ${fmt(LOGP60, 3)}, and the ELBO = ${fmt(parts.elbo, 3)}, which is ${fmt(parts.gap, 3)} lower. The ELBO is the reconstruction term ${fmt(parts.recon, 3)} minus the KL to the prior ${fmt(parts.kl, 3)}.`} height={238}>
      {E => { const b = box(-3, 3.6, 0, 3.8, 8, E - 8, 24, 126);
        const n = box(lo, 0, 0, 1, 22, E - 14, 164, 204), elboX = n.X(Math.max(lo, parts.elbo));
        const curve = (f, c, dash) => <L plain c={c} sw={2} dash={dash} p={sample(f, -3, 3.6, 400).map(([z, d]) => [b.X(z), b.Y(Math.min(3.8, d))])} />;
        return <g>
          <Axis b={b} ticks={[-2, -1, 0, 1, 2, 3]} label="z →" />
          {curve(z => Math.exp(normalLogPdf(z, 0, 1)), ink.neutral, '5 4')}
          {curve(z => posteriorDensity(X60, z, LOGP60), ink.computed)}
          {curve(z => Math.exp(normalLogPdf(z, m, s)), ink.param)}
          <ElboLabels b={b} m={m} s={s} />
          <L plain c={ink.axis} sw={1} p={[[n.left, 200], [n.right, 200]]} />
          {[-20, -15, -10, -5, 0].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[n.X(v), 200], [n.X(v), 203]]} /><T x={n.X(v)} y={214} c={ink.muted}>{num(v)}</T></g>)}
          <T x={n.right} y={228} a="end" c={ink.muted}>nats →</T>
          <R x={elboX} y={184} w={Math.max(0, n.X(LOGP60) - elboX)} h={10} c={ink.bad} fill={ink.bad} o={0.35} r={0} sw={1} />
          <L plain c={ink.computed} sw={2.4} p={[[n.X(LOGP60), 174], [n.X(LOGP60), 200]]} />
          <L plain c={ink.param} sw={2.4} p={[[elboX, 180], [elboX, 200]]} />
          {!inRange && <L c={ink.param} sw={2} p={[[n.left + 14, 189], [n.left + 2, 189]]} />}
          <T x={n.X(LOGP60) + 4} y={171} a="start" c={ink.computed}>log p(60)</T>
          {inRange && elboX - n.left > 34 ? <T x={elboX - 4} y={176} a="end" c={ink.param}>ELBO</T> : <T x={elboX + 4} y={176} a="start" c={ink.param}>ELBO</T>}
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Mean m of q" value={m} min={-1} max={3.5} step={0.01} onChange={v => { setPreset(null); setM(v); }} format={v => fmt(v, 2)} />
      <FlowSlider name="Spread s of q" value={s} min={0.02} max={1.5} step={0.01} onChange={v => { setPreset(null); setS(v); }} format={v => fmt(v, 2)} />
      <FlowChoice label="Set q to" options={[['guess', 'the guess N(2.2, 0.25²)'], ['best', 'the best Gaussian'], ['prior', 'the prior']]} value={preset} onChange={choose} />
    </FlowControls>
    <FlowReadout>ELBO <strong>{fmt(parts.elbo, 3)}</strong> = reconstruction {fmt(parts.recon, 3)} − KL to the prior {fmt(parts.kl, 3)}. It sits <strong>{fmt(parts.gap, 3)}</strong> nats below log p(60) = {fmt(LOGP60, 3)}; that gap is KL(q ‖ posterior).{!inRange ? ' The ELBO is off the left end of the scale.' : ''}</FlowReadout>
  </FlowLab>;
}

/* Places the three curve labels of the ELBO lab. Each label tries slots beside its curve; a slot is
 * free when no curve (prior, posterior, q) and no label already placed passes through the label's
 * box, measured in drawing units at the current font (a label is 10 units tall and each character
 * about 6.4 units wide). A label with no free slot goes to the row above the plot. */
function ElboLabels({ b, m, s }) {
  const curves = [z => Math.exp(normalLogPdf(z, 0, 1)), z => posteriorDensity(X60, z, LOGP60), z => Math.exp(normalLogPdf(z, m, s))];
  const yOf = (f, z) => b.Y(Math.min(3.8, f(z)));
  const boxOf = (x, y, anchor, text) => { const w = text.length * 6.4 + 4, x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x; return [x0, x0 + w, y - 10, y + 3]; };
  const zAt = u => -3 + (u - b.left) / (b.right - b.left) * 6.6;
  const crosses = ([x0, x1, y0, y1]) => {
    if (x0 < b.left - 1 || x1 > b.right + 1) return true;
    return curves.some(f => {
      let prev = yOf(f, zAt(x0));
      for (let u = x0; u <= x1 + 0.5; u += 0.5) {
        const yy = yOf(f, zAt(Math.min(u, x1))), lo2 = Math.min(prev, yy) - 1.5, hi2 = Math.max(prev, yy) + 1.5;
        if (hi2 >= y0 && lo2 <= y1) return true;
        prev = yy;
      }
      return false;
    });
  };
  const placed = [], out = [];
  const clash = r => placed.some(p => p[0] < r[1] && r[0] < p[1] && p[2] < r[3] && r[2] < p[3]);
  const header = { prior: [b.left, 'start'], posterior: [(b.left + b.right) / 2, 'middle'], 'q(z)': [b.right, 'end'] };
  const place = (text, c, slots) => {
    const hit = slots.map(([z, h, anchor]) => [b.X(z), b.Y(h), anchor]).find(([x, y, anchor]) => { const r = boxOf(x, y, anchor, text); return !crosses(r) && !clash(r); });
    const [x, y, anchor] = hit || [header[text][0], 12, header[text][1]];
    placed.push(boxOf(x, y, anchor, text));
    out.push(<T key={text} x={x} y={y} a={anchor} c={c}>{text}</T>);
  };
  place('posterior', ink.computed, [[2.05, 3.5, 'end'], [2.5, 3.5, 'start'], [1.95, 2.2, 'end'], [2.55, 2.2, 'start']]);
  place('q(z)', ink.param, [[3.6, 3.5, 'end'], [m + 2.2 * s, Math.min(3.4, 0.4 / s * 0.6), 'start'], [m - 2.2 * s, Math.min(3.4, 0.4 / s * 0.6), 'end'], [-3, 3.5, 'start']]);
  place('prior', ink.neutral, [[-1.25, 0.45, 'end'], [0, 0.6, 'middle'], [1.25, 0.45, 'start'], [-1.6, 1.0, 'end'], [-0.2, 1.2, 'middle']]);
  return <g>{out}</g>;
}

/* ------------------------------------------------------------ section 4: two gradient estimates */

export function GradientLab() {
  const [m, setM] = useState(2.2), [copies, setCopies] = useState(1);
  const S = 0.25, count = 200;
  const draws = useMemo(() => gradientDraws(X60, m, S, count, copies, 1), [m, copies]);
  const exact = useMemo(() => exactGradient(X60, m, S), [m]);
  const sdS = sdOf(draws.score), sdP = sdOf(draws.pathwise);
  const reach = Math.max(10, 2.2 * sdS, 2.2 * sdP, Math.abs(exact) * 1.4);
  return <FlowLab id="vae-gradient-lab" label="How noisy is each kind of single-draw gradient?">
    <Canvas label={`Two strips of ${count} single-draw estimates of the derivative of the ELBO with respect to the mean m of q, at m = ${fmt(m, 2)} and spread 0.25, for ${copies} commute${copies > 1 ? 's' : ''} of 60 minutes. Upper strip: score-function estimates, standard deviation ${fmt(sdS, 1)}. Lower strip: pathwise estimates, standard deviation ${fmt(sdP, 1)}. The vertical line marks the derivative itself, ${fmt(exact, 2)}. Both strips use the same horizontal scale, from −${fmt(reach, 0)} to ${fmt(reach, 0)}.`} height={150}>
      {E => { const b = box(-reach, reach, 0, 1, 8, E - 8, 10, 118);
        const strip = (values, y, c) => values.map((v, i) => { const x = b.X(clamp(v, -reach, reach)); const jitter = ((i * 37) % 13) - 6; return <Dot key={i} x={x} y={y + jitter * 1.3} r={1.7} c={c} o={0.75} />; });
        return <g>
          <T x={b.left} y={20} a="start" c={ink.neutral}>score function</T>
          {strip(draws.score, 44, ink.param)}
          <T x={b.left} y={78} a="start" c={ink.neutral}>pathwise</T>
          {strip(draws.pathwise, 100, ink.computed)}
          <L plain c={ink.text} sw={1.4} dash="4 3" p={[[b.X(exact), 26], [b.X(exact), 118]]} />
          <Axis b={b} ticks={niceTicks(reach)} label="estimate of dELBO/dm →" />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Mean m of q" value={m} min={1.6} max={3} step={0.01} onChange={setM} format={v => fmt(v, 2)} />
      <FlowChoice label="Commutes in log p" options={[[1, '1'], [10, '10'], [100, '100']]} value={copies} onChange={setCopies} />
    </FlowControls>
    <FlowReadout>Spread of single-draw estimates: score function <strong>{fmt(sdS, 1)}</strong>, pathwise <strong>{fmt(sdP, 1)}</strong>; variance ratio about <strong>{fmt((sdS / sdP) ** 2, 0)}</strong>. Their averages, {fmt(meanOf(draws.score), 2)} and {fmt(meanOf(draws.pathwise), 2)}, both estimate the derivative, {fmt(exact, 2)}.</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 9: four ring models */

const ringRuns = [['beta 1', 'β = 1'], ['beta 0.2', 'β = 0.2'], ['beta 4', 'β = 4'], ['beta 1, s_x starts at 1', 'β = 1, sₓ starts at 1']];

export function RingLab() {
  const { data, error } = useRing();
  const [run, setRun] = useState('beta 1');
  const stats = useMemo(() => {
    if (!data) return null;
    const m = data.models[run], w = m.weights;
    const logp = ringLogDensity(w, data.test);
    const kl = m.test_mu.reduce((sum, mu, i) => sum + 0.5 * (mu * mu + m.test_sigma[i] ** 2 - 1 - 2 * Math.log(m.test_sigma[i])), 0) / m.test_mu.length;
    return { logp: meanOf(logp), kl, sx: Math.exp(w.log_sx) };
  }, [data, run]);
  if (!data) return <Waiting error={error} what="saved ring models" />;
  const name = ringRuns.find(([key]) => key === run)[1];
  return <FlowLab id="vae-ring-lab" label="What does each ring model use its code for?">
    <RingPlot ring={data} run={run} label={`The ring model trained with ${name}: training points in cyan, the decoder's mean r(z) for codes from −3 to 3 in violet with white dots at whole numbers, and the model density p(x) in amber. Test points: average exact log p(x) ${fmt(stats.logp, 3)}, average KL of q(z | x) from the prior ${fmt(stats.kl, 3)} nats, learned noise s_x = ${fmt(stats.sx, 3)}.`} />
    <FlowControls>
      <FlowChoice label="Model" options={ringRuns} value={run} onChange={setRun} />
    </FlowControls>
    <FlowReadout>Exact log p(x), averaged over the 200 test points: <strong>{fmt(stats.logp, 3)}</strong>. Average KL from q(z | x) to the prior: <strong>{fmt(stats.kl, 3)}</strong> nats. Learned noise s<sub>x</sub> = <strong>{fmt(stats.sx, 3)}</strong>. {stats.kl < 0.1 ? 'The code carries almost nothing: every point gets nearly the prior, the decoder ignores z and the model is one round blob.' : 'The code carries the position around the ring, and the density follows the ring.'}</FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ section 8: the digits' code plane */

const REACH = 3.6;

export function CodePlaneLab() {
  const { data, error } = useDigits();
  const audit = useAudit();
  const [beta, setBeta] = useState(1), [probe, setProbe] = useState([0.8, -0.6]);
  const train = useMemo(() => (audit.data ? audit.data.train_pixels.map(pixelsOf) : null), [audit.data]);
  const model = data ? data.models[keyOf(beta)] : null;
  const holes = useMemo(() => {
    if (!model) return [];
    const n = 36, cells = [];
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
      const z = [-REACH + 2 * REACH * (i + 0.5) / n, -REACH + 2 * REACH * (j + 0.5) / n];
      if (Math.hypot(z[0], z[1]) > 2.5) continue;
      if (aggregateDensity(model.train_mu, model.train_sigma, z) < 0.1 * priorDensity2(z)) cells.push(z);
    }
    return { n, cells };
  }, [model]);
  if (!data || !audit.data || !train) return <Waiting error={error || audit.error} what="saved VAEs" />;
  const res = audit.data.results[keyOf(beta)];
  const image = digitDecode(model.decoder, probe), near = nearest(image, train);
  const ratio = aggregateDensity(model.train_mu, model.train_sigma, probe) / priorDensity2(probe);
  const off = near.distance > res.threshold, kl = model.test.kl.reduce((a, b) => a + b, 0);
  const move = (a, b) => setProbe([clamp(a, -REACH, REACH), clamp(b, -REACH, REACH)]);
  return <FlowLab id="vae-code-plane" label="Where do the codes of real digits sit, and what does the decoder make of the rest of the prior?">
    <Canvas label={`The code plane of the digits VAE trained with beta = ${num(beta)}, from −3.6 to 3.6 on both axes. Each training image's code mean is a dot in its digit's hue. Dashed circles mark radius 1 and 2 of the prior. Rose cells inside radius 2.5 are holes, where the encoded training images put less than a tenth of the prior's density. The probe at (${fmt(probe[0], 2)}, ${fmt(probe[1], 2)}) decodes to the image below, ${fmt(near.distance, 3)} from the nearest training image, a ${data.train.labels[near.index]}; the threshold for off the data is ${fmt(res.threshold, 3)}.`}
      height={E => Math.min(E, 320) - 8 + 118}>
      {E => { const size = Math.min(E, 320) - 30, o = (E - size) / 2 + 10, sc = size / (2 * REACH);
        const X = v => o + (v + REACH) * sc, Y = v => 18 + (REACH - v) * sc, bottom = Y(-REACH), row = bottom + 48;
        const cellSize = size / holes.n;
        const drag = event => { const box2 = event.currentTarget.ownerSVGElement.getBoundingClientRect(); const ux = (event.clientX - box2.left) / box2.width * E, uy = (event.clientY - box2.top) / box2.width * E; move((ux - o) / sc - REACH, REACH - (uy - 18) / sc); };
        return <g>
          {holes.cells.map(([a, b], k) => <R key={k} x={X(a) - cellSize / 2} y={Y(b) - cellSize / 2} w={cellSize} h={cellSize} c="none" fill={ink.bad} o={0.3} r={0} sw={0} />)}
          <R x={X(-REACH)} y={Y(REACH)} w={size} h={size} c={ink.axis} r={0} sw={1} />
          {[1, 2].map(r => <L key={r} plain c={ink.neutral} sw={1.2} dash="4 4" p={sample(t => [Math.cos(t), Math.sin(t)], 0, 2 * Math.PI, 90).map(([, [a, b]]) => [X(r * a), Y(r * b)])} />)}
          {model.train_mu.map(([a, b], k) => Math.abs(a) <= REACH && Math.abs(b) <= REACH && <Dot key={k} x={X(a)} y={Y(b)} r={1.5} c={digitHue[data.train.labels[k]]} o={0.8} />)}
          {(() => { const placed = []; return data.medians(keyOf(beta)).map(([a0, b0], d) => { const [a, b] = offCircle(a0, b0); if (Math.abs(a) > REACH - 0.3 || Math.abs(b) > REACH - 0.3) return null; if (placed.some(([p, q]) => Math.abs(p - X(a)) < 10 && Math.abs(q - Y(b)) < 12)) return null; placed.push([X(a), Y(b)]); return <T key={d} x={X(a)} y={Y(b) + 3.6} c={digitHue[d]} b halo={5}>{String(d)}</T>; }); })()}
          {[-3, 0, 3].map(v => <g key={v}><T x={X(v)} y={bottom + 13} c={ink.muted}>{num(v)}</T><T x={o - 4} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={X(REACH)} y={bottom + 27} a="end" c={ink.muted}>code 1 →</T>
          <T x={X(-REACH)} y={12} a="start" c={ink.muted}>code 2 ↑</T>
          <g><Dot x={X(probe[0])} y={Y(probe[1])} r={4.4} c={ink.probe} o={1} /><Dot x={X(probe[0])} y={Y(probe[1])} r={2.4} c={ink.ground} o={1} /></g>
          <rect x="0" width="100%" y={`${(100 * (Y(REACH) - 2)) / (bottom + 122)}%`} height={`${(100 * (bottom - Y(REACH) + 4)) / (bottom + 122)}%`} fill="transparent" style={{ cursor: 'crosshair', touchAction: 'none' }}
            onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
            onPointerMove={event => { if (event.buttons) drag(event); }} />
          <T x={2} y={row - 6} a="start" c={ink.computed}>probe decoded</T>
          <Pixels x={2} y={row} values={image} c={off ? ink.bad : ink.computed} />
          <T x={E - 2} y={row - 6} a="end" c={ink.input}>nearest training image</T>
          <Pixels x={E - 50} y={row} values={train[near.index]} c={ink.input} />
        </g>; }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="β" options={data.betas.map(b => [b, num(b)])} value={beta} onChange={setBeta} />
      <FlowSlider name="Code 1" value={probe[0]} min={-REACH} max={REACH} step={0.05} onChange={v => move(v, probe[1])} format={v => fmt(v, 2)} />
      <FlowSlider name="Code 2" value={probe[1]} min={-REACH} max={REACH} step={0.05} onChange={v => move(probe[0], v)} format={v => fmt(v, 2)} />
    </FlowControls>
    <FlowReadout>At β = {num(beta)} the test images average a reconstruction term of <strong>{fmt(model.test.reconstruction, 1)}</strong> and a KL of <strong>{fmt(kl, 2)}</strong> nats. At the probe the encoded images’ density is <strong>{ratio < 0.01 ? 'under 0.01' : fmt(ratio, 2)}</strong> times the prior’s{ratio < 0.1 ? ', a hole' : ''}, and the decoded image is <strong>{fmt(near.distance, 3)}</strong> from the nearest training image, {off ? 'off the data' : 'on the data'} by the threshold of {fmt(res.threshold, 3)}.</FlowReadout>
  </FlowLab>;
}
