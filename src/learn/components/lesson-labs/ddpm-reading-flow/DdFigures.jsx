import { C, Canvas, Figure, L, Pixels, T, Tc, Waiting, ink, num, sub, useSaved } from './DdShared.jsx';
import { density, named } from '../../../data/ddpm-models.js';

/* Static drawings of the DDPM lesson. Numbers of the hand trace are those printed by
 * hand_trace.py and forward_process.py; densities are computed exactly from the two-bump data. */

const fmt = (v, d = 3) => num(v, d);
const toUnit = values => values.map(v => (v + 1) / 2);

/** A density curve over [lo, hi] as points, scaled so that `top` is the tallest value. */
function curve(f, lo, hi, n = 241) {
  return Array.from({ length: n }, (_, i) => { const x = lo + (hi - lo) * i / (n - 1); return [x, f(x)]; });
}

/* ------------------------------------------------------------ section 1: the two chains */

const chainSteps = [0, 100, 250, 500, 1000];

export function ChainFigure() {
  const s = named('linear');
  const lo = -3, hi = 3;
  const rows = chainSteps.map(t => ({ t, ab: s.alphaBar[t], pts: curve(x => density(x, s.alphaBar[t]), lo, hi) }));
  const peak = Math.max(...rows.flatMap(r => r.pts.map(p => p[1])));
  return <Figure id="dd-chain">
    <Canvas label="The two chains of a diffusion model, drawn as the distribution of one number at five steps. At step 0 it is the data: two bumps, near −1 and near 0.8. Going down, the forward process q adds a little noise at every step; by step 250 the bumps have blurred together, and at step 1000 the distribution is the standard normal. Going up, the reverse process pθ is learned: it starts from the standard normal and removes a little noise at every step until the two bumps reappear."
      height={E => 30 + chainSteps.length * 44 + 22} max={340}>
      {E => { const left = 40, right = E - 34, w = right - left;
        const px = x => left + (x - lo) / (hi - lo) * w;
        return <g>
          <T x={4} y={12} a="start" c={ink.computed}>forward q ↓</T>
          <T x={E - 4} y={12} a="end" c={ink.param}>↑ reverse p<tspan dy="0.3em" fontSize="0.75em">θ</tspan></T>
          {rows.map((r, i) => { const base = 30 + i * 44 + 38, hgt = 30;
            const py = d => base - d / peak * hgt;
            const path = r.pts.map(([x, d]) => [px(x), py(d)]);
            const c = i === 0 ? ink.input : ink.computed;
            return <g key={r.t}>
              <T x={4} y={base - 8} a="start" c={c}>{`x${sub(r.t)}`}</T>
              <L plain c={ink.axis} sw={1} p={[[left, base], [right, base]]} />
              <L plain close c={c} fill={c} o={0.18} sw={1.6} p={[[px(lo), base], ...path, [px(hi), base]]} />
              {i < rows.length - 1 && <g>
                <L c={ink.computed} sw={1.4} p={[[14, base + 4], [14, base + 22]]} />
                <L c={ink.param} sw={1.4} p={[[E - 14, base + 22], [E - 14, base + 4]]} />
                <T x={E / 2} y={base + 16} c={ink.muted}>⋮</T>
              </g>}
            </g>; })}
          {[-2, 0, 2].map(v => <T key={v} x={px(v)} y={30 + chainSteps.length * 44 + 12} c={ink.muted}>{num(v)}</T>)}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 2: two steps by hand */

const hand = { x0: 0.8, x1: 0.9171, x2: 0.3730, s1: 0.7589, s2: 0.8203, sc: 0.6788 };

export function HandStepsFigure() {
  const lo = 0.2, hi = 1.05;
  const rows = [
    { name: 'step 1', from: hand.x0, shrink: hand.s1, to: hand.x1, a: '× √0.9', b: '+ √0.1 × 0.5', start: 'x₀ = 0.8', end: 'x₁ = 0.917', c0: ink.input },
    { name: 'step 2', from: hand.x1, shrink: hand.s2, to: hand.x2, a: '× √0.8', b: '+ √0.2 × (−1)', start: 'x₁', end: 'x₂ = 0.373', c0: ink.computed },
    { name: 'shortcut', from: hand.x0, shrink: hand.sc, to: hand.x2, a: '× √0.72', b: '+ √0.28 × (−0.578)', start: 'x₀ = 0.8', end: 'x₂ = 0.373', c0: ink.input },
  ];
  return <Figure id="dd-hand-steps">
    <Canvas label="Two noising steps on the number line. Step 1: the value 0.8 is shrunk by the square root of 0.9 to 0.759, then noise √0.1 × 0.5 is added, giving 0.917. Step 2: 0.917 is shrunk by √0.8 to 0.820, then √0.2 × (−1) is added, giving 0.373. Shortcut: 0.8 shrunk once by √0.72 to 0.679, plus one noise term √0.28 × (−0.578), reaches the same 0.373."
      height={3 * 76 + 2} max={340}>
      {E => { const left = 6, w = E - 12, px = x => left + (x - lo) / (hi - lo) * w;
        return <g>
          {rows.map((r, i) => { const y = 30 + i * 76, up = r.to > r.from;
            return <g key={r.name}>
              <T x={left} y={y - 18} a="start" c={ink.text} b>{r.name}</T>
              <L plain c={ink.axis} sw={1} p={[[left, y + 14], [left + w, y + 14]]} />
              <L c={ink.computed} sw={2} head={4.5} p={[[px(r.from), y - 1], [px(r.shrink), y - 1]]} />
              <T x={px(r.from)} y={y - 6} a={up ? 'start' : 'end'} c={ink.computed}>{r.a}</T>
              <L c={ink.noise} sw={2} head={4.5} p={[[px(r.shrink), y + 6], [px(r.to), y + 6]]} />
              <Tc x={(px(r.shrink) + px(r.to)) / 2} y={y + 28} hi={E - 2} c={ink.noise}>{r.b}</Tc>
              <C x={px(r.from)} y={y + 14} r={2.6} c={r.c0} fill={r.c0} />
              <C x={px(r.to)} y={y + 14} r={2.6} c={ink.computed} fill={ink.computed} />
              <Tc x={px(r.from) + (up ? 3 : -3)} y={y + 42} a={up ? 'end' : 'start'} hi={E - 2} c={r.c0}>{r.start}</Tc>
              <Tc x={px(r.to) + (up ? -3 : 3)} y={y + 42} a={up ? 'start' : 'end'} hi={E - 2} c={ink.computed}>{r.end}</Tc>
            </g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ sections 4 and 5: the reverse step by hand */

const post = { x0: 0.8, x1: 0.9171, x2: 0.373, mean: 0.6613, sd: 0.2673, guessMean: 0.5438, guessX0: 0.6267 };

/** Number line from lo to hi with normal bells; `bells`: [{ mean, sd, c, dash, fill }]. */
function BellLine({ E, top, lo, hi, bells, marks }) {
  const left = 6, w = E - 12, px = x => left + (x - lo) / (hi - lo) * w, base = top + 70;
  const peak = 1 / (post.sd * Math.sqrt(2 * Math.PI));
  return <g>
    <L plain c={ink.axis} sw={1} p={[[left, base], [left + w, base]]} />
    {[0, 0.5, 1].map(v => <g key={v}><L plain c={ink.axis} sw={1} p={[[px(v), base], [px(v), base + 4]]} /><T x={px(v)} y={base + 16} c={ink.muted}>{num(v)}</T></g>)}
    {bells.map(b => { const pts = curve(x => Math.exp(-0.5 * ((x - b.mean) / b.sd) ** 2) / (b.sd * Math.sqrt(2 * Math.PI)), lo, hi, 161).map(([x, d]) => [px(x), base - d / peak * 54]);
      return <g key={b.mean}><L plain close={!!b.fill} fill={b.fill ? b.c : 'none'} o={0.16} c={b.c} sw={1.8} dash={b.dash} p={b.fill ? [[px(lo), base], ...pts, [px(hi), base]] : pts} />
        <L plain c={b.c} sw={1.4} dash="3 3" p={[[px(b.mean), base], [px(b.mean), base - 54]]} /></g>; })}
    {marks.map(m => <g key={m.name}>
      <L plain c={m.c} sw={2.4} p={[[px(m.x), base - 7], [px(m.x), base + 7]]} />
      <Tc x={px(m.x)} y={m.above ? base - 60 - (m.lift || 0) : base + 32 + (m.drop || 0)} a={m.a || 'middle'} hi={E - 2} c={m.c}>{m.name}</Tc>
    </g>)}
  </g>;
}

export function PosteriorFigure() {
  return <Figure id="dd-posterior">
    <Canvas label={`The reverse step when the start is known. On a number line, x₀ = 0.8 and x₂ = 0.373 are marked. The normal q(x₁ | x₂, x₀) has its mean at 0.661, between them, and a standard deviation of 0.267. The x₁ that was actually drawn, 0.917, lies inside this bell.`} height={130} max={340}>
      {E => <BellLine E={E} top={10} lo={-0.2} hi={1.45}
        bells={[{ mean: post.mean, sd: post.sd, c: ink.computed, fill: true }]}
        marks={[{ name: 'x₂ = 0.373', x: post.x2, c: ink.computed, a: 'end' }, { name: 'x₀ = 0.8', x: post.x0, c: ink.input, a: 'start', drop: 14 },
          { name: 'x₁ drawn: 0.917', x: post.x1, c: ink.neutral, a: 'start', above: true, lift: -2 }, { name: 'mean 0.661', x: post.mean, c: ink.computed, above: true, a: 'end', lift: -2 }]} />}
    </Canvas>
  </Figure>;
}

export function GuessFigure() {
  return <Figure id="dd-guess">
    <Canvas label="The same number line with two bells of the same width. The dashed white bell is q(x₁ | x₂, x₀), mean 0.661, which uses the true x₀ = 0.8. The amber bell is the model's step pθ(x₁ | x₂), mean 0.544, built from a noise guess of −0.3, which implies x₀ ≈ 0.627. The gap between the two means is 0.118."
      height={142} max={340}>
      {E => <BellLine E={E} top={18} lo={-0.2} hi={1.45}
        bells={[{ mean: post.mean, sd: post.sd, c: ink.exact, dash: '5 4' }, { mean: post.guessMean, sd: post.sd, c: ink.param, fill: true }]}
        marks={[{ name: 'x₀ guess 0.627', x: post.guessX0, c: ink.param, a: 'end', drop: 0 }, { name: 'x₀ = 0.8', x: post.x0, c: ink.input, a: 'start', drop: 14 },
          { name: 'model 0.544', x: post.guessMean, c: ink.param, above: true, a: 'end', lift: 0 }, { name: 'true 0.661', x: post.mean, c: ink.exact, above: true, a: 'start', lift: 0 }]} />}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 6: the weights L_simple drops */

export function WeightsFigure() {
  const s = named('linear');
  const pts = [];
  for (let t = 2; t <= s.T; t += 1) pts.push([t, s.beta[t] ** 2 / (2 * s.betaTilde[t] * s.alpha[t] * (1 - s.alphaBar[t]))]);
  const yLo = -3, yHi = 0.3;
  return <Figure id="dd-weights">
    <Canvas label="The weight of each step's squared noise error in the true bound, for the linear schedule with σ² = β̃, on a logarithmic scale from 0.001 to 1. It is 0.6 at step 2, falls below 0.01 by step 100, and stays near 0.005 to 0.01 for the rest of the chain. L_simple gives every step the same weight, the flat line at 1."
      height={150} max={360}>
      {E => { const left = 40, right = E - 8, top = 14, bottom = 118;
        const px = t => left + (t - 0) / 1000 * (right - left), py = v => bottom - (Math.log10(v) - yLo) / (yHi - yLo) * (bottom - top);
        return <g>
          <L plain c={ink.axis} sw={1} p={[[left, top], [left, bottom], [right, bottom]]} />
          {[0.001, 0.01, 0.1, 1].map(v => <g key={v}><L plain c="#2b2824" sw={1} p={[[left, py(v)], [right, py(v)]]} /><T x={left - 4} y={py(v) + 3.6} a="end" c={ink.muted}>{String(v)}</T></g>)}
          {[0, 500, 1000].map(t => <T key={t} x={px(t)} y={bottom + 14} c={ink.muted} a={t === 1000 ? 'end' : t === 0 ? 'start' : 'middle'}>{String(t)}</T>)}
          <T x={(left + right) / 2} y={bottom + 28} c={ink.muted}>step t</T>
          <L plain c={ink.param} sw={2} p={[[left, py(1)], [right, py(1)]]} />
          <T x={right} y={py(1) - 7} a="end" c={ink.param}>L<tspan dy="0.3em" fontSize="0.75em">simple</tspan><tspan dy="-0.3em">: 1 for every step</tspan></T>
          <L plain c={ink.computed} sw={2} p={pts.map(([t, v]) => [px(t), py(v)])} />
          <T x={px(2) + 6} y={py(0.6) + 4} a="start" c={ink.computed}>0.60 at t = 2</T>
          <T x={px(150)} y={py(0.04)} a="start" c={ink.computed}>the bound's weight</T>
        </g>; }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ section 10: digits */

export function useDigits() {
  return useSaved('digits-samples.json');
}

export function DigitsChainFigure() {
  const { data, error } = useDigits();
  if (!data) return <Waiting error={error} what="saved digit samples" />;
  const steps = ['1000', '500', '250', '100', '0'];
  return <Figure id="dd-digits-chain">
    <Canvas label={`Two samples part way through the reverse chain, at steps 1000, 500, 250, 100 and 0. In each upper row is the state xₜ itself, which starts as pure noise; in each lower row is the network's guess of the finished image at that step. The guess settles on the digit's overall shape early, around step 500 to 250, and the state catches up only near the end.`}
      height={E => { const size = 8 * Math.min(5.2, (E - 58) / 40); return 20 + 2 * (2 * size + 16); }} max={300}>
      {E => { const cell = Math.min(5.2, (E - 34 - 4 * 6) / 40), size = 8 * cell, gap = (E - 34 - 5 * size) / 4;
        return <g>
          <T x={2} y={12} a="start" c={ink.muted}>t</T>
          {steps.map((t, j) => <T key={t} x={34 + j * (size + gap) + size / 2} y={12} c={ink.muted}>{t}</T>)}
          {[0, 1].map(k => { const y = 20 + k * (2 * size + 16);
            return <g key={k}>
              <T x={2} y={y + size / 2 + 3.6} a="start" c={ink.computed}>xₜ</T>
              <T x={2} y={y + size + 6 + size / 2 + 3.6} a="start" c={ink.param}>x̂₀</T>
              {steps.map((t, j) => { const x = 34 + j * (size + gap);
                return <g key={t}>
                  <Pixels x={x} y={y} cell={cell} values={toUnit(data.chain[t][k])} c={ink.computed} />
                  {t !== '0' ? <Pixels x={x} y={y + size + 6} cell={cell} values={toUnit(data.predicted[t][k])} c={ink.param} />
                    : <T x={x + size / 2} y={y + size + 6 + size / 2 + 3.6} c={ink.muted}>—</T>}
                </g>; })}
            </g>; })}
        </g>; }}
    </Canvas>
  </Figure>;
}
