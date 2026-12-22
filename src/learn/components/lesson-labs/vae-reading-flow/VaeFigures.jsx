import { useMemo } from 'react';
import { Canvas, Dot, Figure, Key, L, Pixels, R, T, Waiting, digitHue, ink, num } from './VaeShared.jsx';
import { keyOf, pixelsOf, useAmortised, useAudit, useDigits, useIwae, useRing } from './VaeModel.jsx';
import { aggregateDensity, digitDecode, klToStandard, logMarginal, nearest, normalLogPdf, posteriorDensity, priorDensity2, ringDecode, ringLogDensity, seeded } from '../../../data/vae-models.js';

/* Static drawings of the VAE lesson. Colours: the prior is neutral and dashed, the exact
 * posterior violet (computed), the proposal q amber (its mean and spread are chosen or learned),
 * observed data and the noise eps cyan, backward (gradient) arrows orange. */

const fmt = (v, d = 3) => num(v, d);
export const X60 = 60;
export const LOGP60 = logMarginal(X60);

/** Maps a data range to a plot box in drawing units. */
export function box(x0, x1, y0, y1, left, right, top, bottom) {
  return {
    X: v => left + (v - x0) / (x1 - x0) * (right - left),
    Y: v => bottom - (v - y0) / (y1 - y0) * (bottom - top),
    left, right, top, bottom,
  };
}

/** A curve sampled at n points of [a, b]. */
export const sample = (f, a, b, n = 240) => Array.from({ length: n }, (_, i) => { const v = a + (b - a) * i / (n - 1); return [v, f(v)]; });

export function Axis({ b, ticks, y = b.bottom, label, c = ink.muted }) {
  return <g>
    <L plain c={ink.axis} sw={1} p={[[b.left, y], [b.right, y]]} />
    {ticks.map(t => <g key={t}><L plain c={ink.axis} sw={1} p={[[b.X(t), y], [b.X(t), y + 3]]} /><T x={b.X(t)} y={y + 13} c={c}>{num(t)}</T></g>)}
    {label && <T x={b.right} y={y + 27} a="end" c={c}>{label}</T>}
  </g>;
}

/* ------------------------------------------------------------ section 1: where to draw z */

export function ProposalFigure() {
  const draws = useMemo(() => {
    const rng = seeded(11);
    const prior = Array.from({ length: 20 }, () => rng.normal());
    const q = Array.from({ length: 20 }, () => 2.2 + 0.25 * rng.normal());
    return { prior, q };
  }, []);
  const near = draws.prior.filter(z => z > 1.95 && z < 2.6).length;
  return <Figure id="vae-proposal">
    <Canvas label={`Densities over the traffic level z for a 60-minute commute. The prior N(0, 1), dashed, is spread around zero. The exact posterior p(z | 60) is a narrow peak at about z = 2.28. The proposal q(z) = N(2.2, 0.25²) sits over the peak. Below, 20 draws from the prior, of which ${near} land between 1.95 and 2.6, and 20 draws from q, which all land near the peak.`} height={226}>
      {E => { const b = box(-3, 3.6, 0, 3.8, 8, E - 8, 16, 122);
        const curve = (f, c, dash, sw = 2) => <L plain c={c} sw={sw} dash={dash} p={sample(f, -3, 3.6, 400).map(([z, d]) => [b.X(z), b.Y(d)])} />;
        return <g>
          <Axis b={b} ticks={[-2, -1, 0, 1, 2, 3]} label="traffic level z →" />
          {curve(z => Math.exp(normalLogPdf(z, 0, 1)), ink.neutral, '5 4')}
          {curve(z => Math.exp(normalLogPdf(z, 2.2, 0.25)), ink.param)}
          {curve(z => posteriorDensity(X60, z, LOGP60), ink.computed)}
          <T x={b.X(-1.25)} y={b.Y(0.45)} a="end" c={ink.neutral}>prior p(z)</T>
          <T x={b.X(2.05)} y={b.Y(3.5)} a="end" c={ink.computed}>posterior p(z | 60)</T>
          <T x={b.X(2.62)} y={b.Y(1.05)} a="start" c={ink.param}>q(z)</T>
          <T x={b.left} y={168} a="start" c={ink.neutral}>20 draws from the prior</T>
          {draws.prior.map((z, i) => <L key={`p${i}`} plain c={ink.neutral} sw={1.6} p={[[b.X(z), 174], [b.X(z), 186]]} />)}
          <T x={b.left} y={203} a="start" c={ink.param}>20 draws from q</T>
          {draws.q.map((z, i) => <L key={`q${i}`} plain c={ink.param} sw={1.6} p={[[b.X(z), 209], [b.X(z), 221]]} />)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: Jensen's inequality */

const fiveLogW = [-11.893, -19.193, -5.568, -7.349, -6.968];

export function JensenFigure() {
  const w = fiveLogW.map(Math.exp);
  const meanW = w.reduce((a, c) => a + c, 0) / w.length, meanLog = fiveLogW.reduce((a, c) => a + c, 0) / w.length;
  return <Figure id="vae-jensen">
    <Canvas label={`The curve log w against the weight w. Five weights from five draws of q sit on the curve, at log w = ${fiveLogW.map(v => fmt(v, 2)).join(', ')}. Their average point lies below the curve: the average weight is ${meanW.toExponential(2)}, whose log is ${fmt(Math.log(meanW), 2)}, while the average of the logs is ${fmt(meanLog, 2)}.`} height={196}>
      {E => { const b = box(0, 0.0042, -20.5, -3.5, 34, E - 8, 16, 160);
        return <g>
          <Axis b={b} ticks={[0, 0.001, 0.002, 0.003, 0.004]} label="weight w →" />
          {[-20, -15, -10, -5].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} /><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={b.left} y={10} a="start" c={ink.muted}>log w</T>
          <L plain c={ink.neutral} sw={1.6} p={sample(v => Math.log(v), 2.1e-9, 0.0042, 400).map(([v, lv]) => [b.X(v), b.Y(Math.max(-20.5, lv))])} />
          {w.map((v, i) => <Dot key={i} x={b.X(v)} y={b.Y(fiveLogW[i])} r={3.2} c={ink.param} o={1} />)}
          <L plain c={ink.computed} sw={1.4} dash="3 3" p={[[b.X(meanW), b.Y(meanLog)], [b.X(meanW), b.Y(Math.log(meanW))]]} />
          <Dot x={b.X(meanW)} y={b.Y(Math.log(meanW))} r={3.6} c={ink.computed} o={1} />
          <R x={b.X(meanW) - 3.4} y={b.Y(meanLog) - 3.4} w={6.8} h={6.8} c={ink.text} fill={ink.ground} r={0} sw={1.8} />
          <T x={b.X(meanW) + 7} y={b.Y(Math.log(meanW)) + 15} a="start" c={ink.computed}>{`log of the mean ${fmt(Math.log(meanW), 2)}`}</T>
          <T x={b.X(meanW) + 7} y={b.Y(meanLog) + 15} a="start" c={ink.text}>{`mean of the logs ${fmt(meanLog, 2)}`}</T>
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'one draw from q: (w, log w)', shape: 'circle', c: ink.param }, { name: 'average of the five points', shape: 'square', c: ink.text, hollow: true }, { name: 'log of the average weight', shape: 'circle', c: ink.computed }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 3: the closed-form KL */

export function KlCostFigure() {
  const spread = s => 0.5 * (s * s - 1 - 2 * Math.log(s));
  return <Figure id="vae-kl-cost">
    <Canvas label="Two curves that add up to the KL divergence from N(m, s²) to N(0, 1). Upper: the location cost m²/2, a parabola, equal to 2.42 at m = 2.2. Lower: the spread cost (s² − 1 − log s²)/2, zero at s = 1, rising steeply as s shrinks towards 0 and slowly as s grows; it is 0.918 at s = 0.25 and 1.70 at s = 0.112, and the dot at s = 1 marks its zero." height={256}>
      {E => { const a = box(-3, 3, 0, 4.6, 26, E - 8, 18, 100), c = box(0, 2.6, 0, 3, 26, E - 8, 150, 222);
        const pts = [[2.2, 2.42, 'm = 2.2: 2.42']];
        const spts = [[0.25, spread(0.25), `s = 0.25: ${fmt(spread(0.25), 3)}`], [0.112, spread(0.112), `s = 0.112: ${fmt(spread(0.112), 2)}`], [1, 0, '']];
        return <g>
          <T x={a.left} y={12} a="start" c={ink.neutral}>location cost m²/2</T>
          <Axis b={a} ticks={[-3, -2, -1, 0, 1, 2, 3]} label="m →" />
          <L plain c={ink.param} sw={2} p={sample(m => m * m / 2, -3, 3).map(([m, v]) => [a.X(m), a.Y(Math.min(4.6, v))])} />
          {pts.map(([m, v, t]) => <g key={t}><Dot x={a.X(m)} y={a.Y(v)} r={3.2} c={ink.text} o={1} /><T x={a.X(m) - 6} y={a.Y(v) + 3.6} a="end" c={ink.text}>{t}</T></g>)}
          <T x={c.left} y={144} a="start" c={ink.neutral}>spread cost (s² − 1 − log s²)/2</T>
          <Axis b={c} ticks={[0, 0.5, 1, 1.5, 2, 2.5]} label="s →" />
          <L plain c={ink.param} sw={2} p={sample(spread, 0.075, 2.6).map(([s, v]) => [c.X(s), c.Y(Math.min(3, v))])} />
          {spts.map(([s, v, t]) => <g key={t}><Dot x={c.X(s)} y={c.Y(v)} r={3.2} c={ink.text} o={1} />{t && <T x={c.X(s) + 6} y={c.Y(v) + 3.6} a="start" c={ink.text}>{t}</T>}</g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 4: two ways to differentiate */

function NodeBox({ x, y, w = 34, c, children, text = ink.text }) {
  return <g><R x={x - w / 2} y={y - 9} w={w} h={18} c={c} fill={ink.fill} /><T x={x} y={y + 3.6} c={text}>{children}</T></g>;
}

export function ReparamFigure() {
  return <Figure id="vae-reparam">
    <Canvas label="Two computation graphs for one draw. Upper: m and s set q, a draw from q gives z, and z gives log p(x, z). The backward arrow from log p reaches z but stops at the draw, which has no derivative. Lower: the noise ε is drawn first from N(0, 1); then z = m + s × ε is ordinary arithmetic, so the backward arrows reach m with factor 1 and s with factor ε." height={216}>
      {E => { const o = (E - 236) / 2, col = [o + 20, o + 78, o + 136, o + 206];
        return <g>
          <T x={o + 2} y={12} a="start" c={ink.neutral}>draw z from q directly</T>
          <NodeBox x={col[0]} y={36} c={ink.param}>m</NodeBox>
          <NodeBox x={col[0]} y={64} c={ink.param}>s</NodeBox>
          <NodeBox x={col[1]} y={50} w={40} c={ink.line}>draw</NodeBox>
          <NodeBox x={col[2]} y={50} c={ink.computed}>z</NodeBox>
          <NodeBox x={col[3]} y={50} w={52} c={ink.computed}>log p</NodeBox>
          <L c={ink.line} p={[[col[0] + 18, 36], [col[1] - 21, 46]]} /><L c={ink.line} p={[[col[0] + 18, 64], [col[1] - 21, 54]]} />
          <L c={ink.line} p={[[col[1] + 21, 50], [col[2] - 18, 50]]} /><L c={ink.line} p={[[col[2] + 18, 50], [col[3] - 27, 50]]} />
          <L c={ink.backward} sw={1.6} p={[[col[3] - 27, 62], [col[2] + 18, 62]]} />
          <L c={ink.backward} sw={1.6} p={[[col[2] - 18, 62], [col[1] + 24, 62]]} />
          <L plain c={ink.bad} sw={2.2} p={[[col[1] + 14, 67], [col[1] + 24, 77]]} /><L plain c={ink.bad} sw={2.2} p={[[col[1] + 14, 77], [col[1] + 24, 67]]} />
          <T x={col[1]} y={92} c={ink.bad}>no derivative here</T>

          <T x={o + 2} y={122} a="start" c={ink.neutral}>draw ε first, then compute z</T>
          <NodeBox x={col[0]} y={170} c={ink.input}>ε</NodeBox>
          <NodeBox x={col[1]} y={140} c={ink.param}>s</NodeBox>
          <NodeBox x={col[1]} y={200} c={ink.param}>m</NodeBox>
          <NodeBox x={col[1]} y={170} w={40} c={ink.text}>m+sε</NodeBox>
          <NodeBox x={col[2]} y={170} c={ink.computed}>z</NodeBox>
          <NodeBox x={col[3]} y={170} w={52} c={ink.computed}>log p</NodeBox>
          <L c={ink.line} p={[[col[0] + 18, 170], [col[1] - 21, 170]]} />
          <L c={ink.line} p={[[col[1] - 6, 149], [col[1] - 6, 161]]} /><L c={ink.line} p={[[col[1] - 6, 191], [col[1] - 6, 179]]} />
          <L c={ink.line} p={[[col[1] + 21, 166], [col[2] - 18, 166]]} /><L c={ink.line} p={[[col[2] + 18, 166], [col[3] - 27, 166]]} />
          <L c={ink.backward} sw={1.6} p={[[col[3] - 27, 176], [col[2] + 18, 176]]} />
          <L c={ink.backward} sw={1.6} p={[[col[2] - 18, 176], [col[1] + 21, 176]]} />
          <L c={ink.backward} sw={1.6} p={[[col[1] + 6, 161], [col[1] + 6, 149]]} /><L c={ink.backward} sw={1.6} p={[[col[1] + 6, 179], [col[1] + 6, 191]]} />
          <T x={col[1] + 20} y={158} a="start" c={ink.backward}>× ε</T>
          <T x={col[1] + 16} y={190} a="start" c={ink.backward}>× 1</T>
          <T x={(col[2] + col[3]) / 2} y={196} c={ink.backward}>∂ log p/∂z</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 5: one encoder for every x */

export function AmortisedFigure() {
  const { data, error } = useAmortised();
  if (!data) return <Waiting error={error} what="saved encoders" />;
  const last = data.times[data.times.length - 1];
  return <Figure id="vae-amortised">
    <Canvas label={`For each commute length x from 12 to 110 minutes, the mean m of the Gaussian q(z) chosen three ways: each x's own best Gaussian, an encoder with 8 tanh units, and a straight-line encoder. Ticks along the bottom mark the 2,000 commutes the encoders were trained on, up to ${fmt(last, 1)} minutes. The tanh encoder follows each x's own best mean closely up to the last training commute and bends away beyond it; the straight line misses at both ends.`} height={196}>
      {E => { const b = box(10, 112, -2, 7, 22, E - 8, 10, 150);
        const line = (key, c, dash) => <L plain c={c} sw={2} dash={dash} p={data.curve.map(p => [b.X(p.x), b.Y(Math.min(7, p[key][0]))])} />;
        return <g>
          {[0, 2, 4, 6].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} /><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={b.left + 2} y={b.top + 8} a="start" c={ink.muted}>mean m of q(z)</T>
          {data.times.filter((_, i) => i % 5 === 0).map((t, i) => <L key={i} plain c={ink.input} sw={0.8} p={[[b.X(t), b.bottom - 5], [b.X(t), b.bottom]]} />)}
          <L plain c={ink.line} sw={1} dash="3 3" p={[[b.X(last), b.top], [b.X(last), b.bottom]]} />
          {line('best', ink.computed)}
          {line('8 tanh units', ink.param)}
          {line('straight line', ink.param, '6 4')}
          <Axis b={b} ticks={[20, 40, 60, 80, 100]} label="commute x, minutes →" />
        </g>; }}
    </Canvas>
    <Key items={[{ name: 'each x’s own best Gaussian', line: true, c: ink.computed }, { name: 'encoder with 8 tanh units', line: true, c: ink.param }, { name: 'straight-line encoder', line: true, c: ink.param, dash: '6 4' }, { name: 'training commutes; dotted line: the longest', line: true, c: ink.input }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 5: the VAE's parts */

export function AnatomyFigure() {
  const { data, error } = useDigits();
  const audit = useAudit();
  if (!data || !audit.data) return <Waiting error={error || audit.error} what="saved VAE" />;
  const model = data.models['1.0'];
  const i = 3, x = audit.data.train_pixels[i].split('').map(ch => (ch.charCodeAt(0) - 97) / 16);
  const mu = model.train_mu[i], sigma = model.train_sigma[i], eps = [0.6, -1.1];
  const z = [mu[0] + sigma[0] * eps[0], mu[1] + sigma[1] * eps[1]];
  const r = digitDecode(model.decoder, z);
  const kl = mu.reduce((sum, m, j) => sum + klToStandard(m, sigma[j]), 0);
  const cell = (cx, cy, v, c) => <g><R x={cx} y={cy} w={30} h={14} c={c} fill={ink.fill} r={0} /><T x={cx + 15} y={cy + 10.6} c={ink.text}>{fmt(v, 2)}</T></g>;
  return <Figure id="vae-anatomy">
    <Canvas label={`A variational autoencoder at work on one training image, a ${data.train.labels[i]}. The encoder reads the 64 pixels x and outputs a mean μ = (${fmt(mu[0], 2)}, ${fmt(mu[1], 2)}) and a spread σ = (${fmt(sigma[0], 3)}, ${fmt(sigma[1], 3)}) for each of the two code numbers. A noise value ε = (0.6, −1.1), one possible draw from N(0, I), gives the code z = μ + σ × ε = (${fmt(z[0], 2)}, ${fmt(z[1], 2)}). The decoder turns z into 64 pixel means r. The loss charges the KL of (μ, σ) from the prior, ${fmt(kl, 2)} nats here, and how unlikely x is under N(r, s_x²).`} height={196}>
      {W => { const o = (W - 236) / 2; return <g>
        <T x={o + 20} y={34} c={ink.input}>x</T>
        <Pixels x={o + 2} y={40} values={x} cell={4.5} c={ink.input} />
        <L plain close c={ink.param} fill={ink.param} o={0.12} p={[[o + 44, 40], [o + 64, 50], [o + 64, 66], [o + 44, 76]]} />
        <T x={o + 54} y={108} c={ink.param}>encoder</T>
        <T x={o + 85} y={16} c={ink.computed}>μ</T>{cell(o + 70, 22, mu[0], ink.computed)}{cell(o + 70, 36, mu[1], ink.computed)}
        <T x={o + 67} y={84} a="end" c={ink.computed}>σ</T>{cell(o + 70, 66, sigma[0], ink.computed)}{cell(o + 70, 80, sigma[1], ink.computed)}
        <T x={o + 67} y={136} a="end" c={ink.input}>ε</T>{cell(o + 70, 118, eps[0], ink.input)}{cell(o + 70, 132, eps[1], ink.input)}
        <L c={ink.line} p={[[o + 101, 43], [o + 134, 68]]} /><L c={ink.line} p={[[o + 101, 80], [o + 134, 74]]} /><L c={ink.line} p={[[o + 101, 132], [o + 134, 80]]} />
        <T x={o + 151} y={52} c={ink.computed}>z</T>{cell(o + 136, 58, z[0], ink.computed)}{cell(o + 136, 72, z[1], ink.computed)}
        <L plain close c={ink.param} fill={ink.param} o={0.12} p={[[o + 170, 64], [o + 192, 54], [o + 192, 90], [o + 170, 80]]} />
        <T x={o + 182} y={108} c={ink.param}>decoder</T>
        <T x={o + 216} y={48} c={ink.computed}>r</T>
        <Pixels x={o + 198} y={54} values={r} cell={4.5} c={ink.computed} />
        <T x={o + 2} y={168} a="start" c={ink.neutral}>{`KL to the prior: ${fmt(kl, 2)} nats`}</T>
        <T x={o + 2} y={186} a="start" c={ink.neutral}>reconstruction: log N(x; r, s²ₓ I)</T>
      </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ sections 6 and 9: the ring */

/** The ring model's density in the plane, its decoder curve, and the data. */
/* Places one "z = …" label beside each decoded tick dot of a ring plot. Candidates sit just outside
 * the dot, on the side away from the plot centre (outward, then turning up to 90 degrees either way,
 * never inward). A candidate must stay in the frame, miss the decoder curve, other dots and labels
 * already placed, and be nearer its own dot than any other. If none fits, the same directions are tried
 * farther out with a short leader line from the dot. Training points and density cells are allowed
 * under a label; the text halo keeps it legible. No label is ever dropped. */
function placeTickLabels(dots, curvePts, centre, [x0, x1, y0, y1]) {
  const hh = 6.5, placed = [];
  return dots.map(([z, px, py], idx) => {
    const text = `z = ${num(z)}`, hw = text.length * 3.2 + 2;
    let ox = px - centre[0], oy = py - centre[1]; const len = Math.hypot(ox, oy) || 1; ox /= len; oy /= len;
    const tryAt = (gap, angles) => {
      for (const deg of angles) {
        const t = deg * Math.PI / 180, vx = ox * Math.cos(t) - oy * Math.sin(t), vy = ox * Math.sin(t) + oy * Math.cos(t);
        const reach = gap + Math.abs(vx) * hw + Math.abs(vy) * hh, cx = px + vx * reach, cy = py + vy * reach;
        const box = [cx - hw, cx + hw, cy - hh, cy + hh];
        if (box[0] < x0 + 2 || box[1] > x1 - 2 || box[2] < y0 + 2 || box[3] > y1 - 2) continue;
        const inBox = (x, y, m) => x > box[0] - m && x < box[1] + m && y > box[2] - m && y < box[3] + m;
        if (curvePts.some(([x, y]) => inBox(x, y, 2))) continue;
        if (dots.some(([, x, y], k) => k !== idx && inBox(x, y, 4))) continue;
        if (placed.some(p => p[0] < box[1] + 2 && box[0] < p[1] + 2 && p[2] < box[3] + 1 && box[2] < p[3] + 1)) continue;
        const own = Math.hypot(cx - px, cy - py);
        if (dots.some(([, x, y], k) => k !== idx && Math.hypot(cx - x, cy - y) < own)) continue;
        return { cx, cy, box, vx, vy, gap };
      }
      return null;
    };
    const angles = [0, 25, -25, 50, -50, 75, -75, 90, -90];
    let hit = tryAt(5, angles), leader = null;
    for (const g of [16, 28, 40]) { if (hit) break; hit = tryAt(g, angles); }
    if (!hit) { const reach = 5 + Math.abs(ox) * hw + Math.abs(oy) * hh; hit = { cx: px + ox * reach, cy: py + oy * reach, gap: 5, vx: ox, vy: oy }; hit.box = [hit.cx - hw, hit.cx + hw, hit.cy - hh, hit.cy + hh]; }
    if (hit.gap > 5) leader = [[px + hit.vx * 4, py + hit.vy * 4], [px + hit.vx * (hit.gap - 2), py + hit.vy * (hit.gap - 2)]];
    placed.push(hit.box);
    return { z, px, py, cx: hit.cx, cy: hit.cy, leader };
  });
}

export function RingPlot({ ring, run, label }) {
  const w = ring.models[run].weights;
  const grid = useMemo(() => {
    const n = 40, pts = [];
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) pts.push([-2.4 + 4.8 * (i + 0.5) / n, -2.4 + 4.8 * (j + 0.5) / n]);
    const logd = ringLogDensity(w, pts), top = Math.max(...logd);
    return { n, pts, rel: logd.map(v => Math.exp(v - top)) };
  }, [w]);
  const curve = useMemo(() => sample(z => ringDecode(w, z), -3, 3, 200).map(([, p]) => p), [w]);
  const ticks = [-2, -1, 0, 1, 2].map(z => [z, ringDecode(w, z)]);
  return <Canvas label={label} max={300} height={E => Math.min(E, 300) * 0.94 + 20}>
    {E => { const size = Math.min(E, 300) * 0.94, o = (E - size) / 2, sc = size / 4.8, cellSize = size / grid.n;
      const X = v => o + (v + 2.4) * sc, Y = v => 2 + (2.4 - v) * sc;
      const collapsed = Math.max(...ticks.map(([, [p, q]]) => Math.hypot(X(p) - X(ticks[0][1][0]), Y(q) - Y(ticks[0][1][1])))) < 90;
      const [[ax, ay], [bx, by]] = [ticks[0][1], ticks[4][1]], dx = X(bx) - X(ax), dy = Y(by) - Y(ay);
      const runCaption = Math.hypot(dx, dy) < 20 ? 'dots for z = −2 … 2 coincide' : `dots for z = −2 … 2 run ${Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'left to right' : 'right to left') : (dy > 0 ? 'top to bottom' : 'bottom to top')}`;
      return <g>
        {grid.pts.map(([a, b], k) => grid.rel[k] > 0.02 && <R key={k} x={X(a) - cellSize / 2} y={Y(b) - cellSize / 2} w={cellSize} h={cellSize} c="none" fill={ink.param} o={0.55 * grid.rel[k]} r={0} sw={0} />)}
        <R x={o} y={2} w={size} h={size} c={ink.axis} r={0} sw={1} />
        {ring.train.map(([a, b], k) => <Dot key={k} x={X(a)} y={Y(b)} r={1.1} c={ink.input} o={0.8} />)}
        <L plain c={ink.computed} sw={2.2} p={curve.map(([a, b]) => [X(a), Y(b)])} />
        {collapsed && <g>{ticks.map(([z, [a, b]]) => <Dot key={z} x={X(a)} y={Y(b)} r={3} c={ink.text} o={1} />)}
          <T x={o + size / 2} y={size + 16} c={ink.text}>{runCaption}</T></g>}
        {!collapsed && placeTickLabels(ticks.map(([z, [a, b]]) => [z, X(a), Y(b)]), curve.map(([a, b]) => [X(a), Y(b)]), [X(0), Y(0)], [o, o + size, 2, 2 + size]).map(({ z, px, py, cx, cy, leader }) => <g key={z}>
          <Dot x={px} y={py} r={3} c={ink.text} o={1} />
          {leader && <L plain c={ink.text} sw={1} p={leader} />}
          <T x={cx} y={cy + 3.6} c={ink.text}>{`z = ${num(z)}`}</T></g>)}
      </g>; }}
  </Canvas>;
}

export function RingFigure() {
  const { data, error } = useRing();
  if (!data) return <Waiting error={error} what="saved ring model" />;
  return <Figure id="vae-ring">
    <RingPlot ring={data} run="beta 1" label="The 600 training points around a circle of radius 1.5, in cyan. The violet curve is the decoder's mean r(z) as the one-number code z runs from −3 to 3, with white dots at z = −2, −1, 0, 1 and 2: the line of codes is bent once around the ring, and both ends of it meet near the bottom. The amber shading is the model's density p(x), darker where it is higher: a band around the ring, of the width of the learned noise." />
    <Key items={[{ name: 'training points', shape: 'circle', c: ink.input }, { name: 'decoder mean r(z), z from −3 to 3', line: true, c: ink.computed }, { name: 'model density p(x), darker is higher', shape: 'square', c: ink.param }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 8: the trade-off */

/** Where each beta's label sits beside its dot: [dx, dy, anchor]. */
const labelAt = { 0.25: [0, 16, 'middle'], 1: [0, -9, 'middle'], 4: [-8, -6, 'end'], 8: [8, 14, 'start'], 16: [8, 6, 'start'] };

export function TradeoffFigure() {
  const { data, error } = useDigits();
  if (!data) return <Waiting error={error} what="saved VAEs" />;
  const pts = data.betas.map(beta => { const m = data.models[keyOf(beta)]; return { beta, kl: m.test.kl.reduce((a, b) => a + b, 0), rec: m.test.reconstruction }; });
  const recLo = Math.floor(Math.min(...pts.map(p => p.rec)) / 5) * 5 - 2, recHi = Math.ceil(Math.max(...pts.map(p => p.rec)) / 5) * 5 + 2;
  return <Figure id="vae-tradeoff">
    <Canvas label={`For each value of beta, the average KL from q(z | x) to the prior (horizontal) and the reconstruction term (vertical) on the 271 test images: ${pts.map(p => `beta ${num(p.beta)}: KL ${fmt(p.kl, 2)}, reconstruction ${fmt(p.rec, 1)}`).join('; ')}.`} height={196}>
      {E => { const b = box(-0.5, 9, recLo, recHi + 4, 30, E - 12, 22, 166);
        const ticksY = []; for (let v = Math.ceil(recLo / 10) * 10; v <= recHi; v += 10) ticksY.push(v);
        return <g>
          {ticksY.map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} /><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={b.left} y={10} a="start" c={ink.muted}>reconstruction term, nats</T>
          <Axis b={b} ticks={[0, 2, 4, 6, 8]} label="KL to the prior, nats →" />
          <L plain c={ink.line} sw={1.4} dash="4 3" p={pts.map(p => [b.X(p.kl), b.Y(p.rec)])} />
          {pts.map(p => { const [dx, dy, anchor] = labelAt[p.beta] || [8, -6, 'start']; return <g key={p.beta}><Dot x={b.X(p.kl)} y={b.Y(p.rec)} r={3.6} c={ink.param} o={1} />
            <T x={b.X(p.kl) + dx} y={b.Y(p.rec) + dy} a={anchor} c={ink.text}>{`β = ${num(p.beta)}`}</T></g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: importance-sampled log p(x) */

export function IwaeFigure() {
  const { data, error } = useIwae();
  if (!data) return <Waiting error={error} what="saved estimates" />;
  const ks = Object.keys(data.curve).map(Number), vals = ks.map(k => data.curve[k]);
  const lo = Math.floor(Math.min(...vals, data.ppca2, data.ppca10) / 5) * 5 - 2, hi = Math.ceil(Math.max(...vals, data.ppca2, data.ppca10) / 5) * 5 + 2;
  return <Figure id="vae-iwae">
    <Canvas label={`The importance-weighted bound on the average log-likelihood of the 271 test digits under the beta = 1 VAE, against the number of draws K on a logarithmic axis: ${ks.map(k => `K = ${k}: ${fmt(data.curve[k], 2)}`).join(', ')}. Dashed reference lines: probabilistic PCA with 2 components, ${fmt(data.ppca2, 2)}, and with 10 components, ${fmt(data.ppca10, 2)}.`} height={190}>
      {E => { const b = box(0, Math.log10(5000), lo, hi, 30, E - 12, 22, 160);
        const ticksY = []; for (let v = Math.ceil(lo / 10) * 10; v <= hi; v += 10) ticksY.push(v);
        return <g>
          {ticksY.map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[b.left, b.Y(v)], [b.right, b.Y(v)]]} /><T x={b.left - 4} y={b.Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
          <T x={b.left} y={10} a="start" c={ink.muted}>nats per test image</T>
          <L plain c={ink.axis} sw={1} p={[[b.left, b.bottom], [b.right, b.bottom]]} />
          {ks.map(k => <g key={k}><T x={b.X(Math.log10(k))} y={b.bottom + 13} c={ink.muted}>{String(k)}</T></g>)}
          <T x={b.right} y={b.bottom + 27} a="end" c={ink.muted}>draws K, log scale →</T>
          {[['ppca2', 'PCA, 2 components'], ['ppca10', 'PCA, 10 components']].map(([key, name]) => <g key={key}>
            <L plain c={ink.neutral} sw={1.4} dash="5 4" p={[[b.left, b.Y(data[key])], [b.right, b.Y(data[key])]]} />
            <T x={b.right} y={b.Y(data[key]) - 5} a="end" c={ink.neutral}>{`probabilistic ${name}`}</T></g>)}
          <L plain c={ink.computed} sw={2.2} p={ks.map(k => [b.X(Math.log10(k)), b.Y(data.curve[k])])} />
          {ks.map(k => <Dot key={k} x={b.X(Math.log10(k))} y={b.Y(data.curve[k])} r={3.4} c={ink.computed} o={1} />)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 11: samples from the prior */

export function PriorSamplesFigure() {
  const { data, error } = useDigits();
  const audit = useAudit();
  const items = useMemo(() => {
    if (!data || !audit.data) return null;
    const model = data.models['1.0'], res = audit.data.results['1.0'];
    const train = audit.data.train_pixels.map(pixelsOf);
    return audit.data.z.slice(0, 32).map(z => {
      const image = digitDecode(model.decoder, z), near = nearest(image, train);
      const hole = aggregateDensity(model.train_mu, model.train_sigma, z) < 0.1 * priorDensity2(z);
      return { image, off: near.distance > res.threshold, hole };
    });
  }, [data, audit.data]);
  if (!items) return <Waiting error={error || audit.error} what="saved VAE" />;
  const offCount = items.filter(t => t.off).length, holeCount = items.filter(t => t.hole).length;
  return <Figure id="vae-prior-samples">
    <Canvas label={`The first 32 of the 1,000 codes drawn from the prior, decoded by the beta = 1 VAE. ${offCount} decoded images are off the data by the yardstick (rose frame); ${holeCount} codes lie in a hole of the aggregate posterior (rose dot above the image).`} height={E => { const per = E >= 300 ? 8 : 4; return Math.ceil(32 / per) * 52 + 6; }}>
      {E => { const per = E >= 300 ? 8 : 4, cell = 5, gap = (E - per * 40) / (per + 1);
        return <g>{items.map((t, k) => { const col = k % per, row = Math.floor(k / per), x = gap + col * (40 + gap), y = row * 52;
          return <g key={k}><Pixels x={x} y={y + 6} values={t.image} cell={cell} c={t.off ? ink.bad : ink.line} />
            {t.off && <R x={x - 1.5} y={y + 4.5} w={43} h={43} c={ink.bad} sw={2.2} r={0} />}
            {t.hole && <Dot x={x + 20} y={y + 1.5} r={2.4} c={ink.bad} o={1} />}</g>; })}</g>; }}
    </Canvas>
    <Key items={[{ name: 'decoded image off the data', shape: 'square', c: ink.bad, hollow: true }, { name: 'code in a hole: aggregate posterior below a tenth of the prior', shape: 'circle', c: ink.bad }]} />
  </Figure>;
}

/* ------------------------------------------------------------ section 7: where the digits' codes sit */

/** Moves a numeral's centre off the dashed circles of radius 1 and 2, along its radius. */
export function offCircle(a, b) {
  const r = Math.hypot(a, b) || 1e-9;
  for (const ring of [1, 2]) if (Math.abs(r - ring) < 0.22) { const t = (r < ring ? ring - 0.24 : ring + 0.24) / r; return [a * t, b * t]; }
  return [a, b];
}

export function CodeMeansFigure() {
  const { data, error } = useDigits();
  if (!data) return <Waiting error={error} what="saved VAE" />;
  const model = data.models['1.0'], reach = 3.6;
  return <Figure id="vae-code-means">
    <Canvas label="The code plane of the digits VAE with beta = 1, from −3.6 to 3.6 on both axes. Each training image's code mean μ is a dot in its digit's hue, with the digit's numeral above the middle of its cloud. Dashed circles mark radius 1 and 2, inside which about 39% and 86% of draws from the standard-normal prior fall. The ten clouds crowd into the disc of radius 2 and spill a little beyond it, pressed against one another." max={320} height={E => Math.min(E, 320) - 30 + 18 + 32}>
      {E => { const size = Math.min(E, 320) - 30, o = (E - size) / 2 + 10, sc = size / (2 * reach);
        const X = v => o + (v + reach) * sc, Y = v => 18 + (reach - v) * sc;
        return <g>
          <T x={X(-reach)} y={12} a="start" c={ink.muted}>code 2 ↑</T>
          <T x={X(reach)} y={Y(-reach) + 27} a="end" c={ink.muted}>code 1 →</T>
          <R x={X(-reach)} y={Y(reach)} w={size} h={size} c={ink.axis} r={0} sw={1} />
          {[1, 2].map(r => <L key={r} plain c={ink.neutral} sw={1.2} dash="4 4" p={sample(t => [Math.cos(t), Math.sin(t)], 0, 2 * Math.PI, 90).map(([, [a, b]]) => [X(r * a), Y(r * b)])} />)}
          {model.train_mu.map(([a, b], k) => <Dot key={k} x={X(a)} y={Y(b)} r={1.5} c={digitHue[data.train.labels[k]]} o={0.8} />)}
          {data.medians('1.0').map(([a, b], d) => { const [u, v] = offCircle(a, b); return <T key={d} x={X(u)} y={Y(v) + 3.6} c={digitHue[d]} b halo={5}>{String(d)}</T>; })}
          {[-3, 0, 3].map(v => <g key={v}><T x={X(v)} y={Y(-reach) + 13} c={ink.muted}>{num(v)}</T><T x={o - 4} y={Y(v) + 3.6} a="end" c={ink.muted}>{num(v)}</T></g>)}
        </g>; }}
    </Canvas>
  </Figure>;
}
