import { GANFUND_DATA } from '../../data/ganfund-data.js';
import { jsNormals, LOG2, normalPdf, visitPdf } from '../../data/ganfund-model.js';
import { Arrow, areaPath, curvePath, DISC, Drawing, Figure, GRID, HELD, HoursAxis, INK, MISS, MODEL, MUTED, NONSAT, num, RULE, SAMPLE, scale, TRAIN, TRUTH, VALUE } from './GanFundShared.jsx';

const DATA = GANFUND_DATA;
const frame = small => ({ left: small ? 48 : 64, right: small ? 345 : 700 });
const lastAdam = DATA.runs.adam[DATA.runs.adam.length - 1];
const lastMomentum = DATA.runs.momentum[DATA.runs.momentum.length - 1];

/** Histogram of samples, scaled so that its area is 1 (comparable with a density). */
export function densityBars(samples, lo, hi, width) {
  const n = Math.round((hi - lo) / width);
  const counts = Array(n).fill(0);
  samples.forEach(x => { const b = Math.floor((x - lo) / width); if (b >= 0 && b < n) counts[b] += 1; });
  return counts.map((c, i) => ({ x0: lo + i * width, x1: lo + (i + 1) * width, h: c / (samples.length * width) }));
}

/** A density axis on the left with a few labelled grid lines. */
function DensityAxis({ left, right, Y, values, label = 'density (per hour)', y = 20 }) {
  return <g>
    <text x={left - 8} y={y} fill={MUTED}>{label}</text>
    {values.map(v => <g key={v}>
      <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
      <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
    </g>)}
  </g>;
}

/* 1. The data: training visits as a histogram, held-out visits as ticks. */
export function GnVisits() {
  const bars = densityBars(DATA.train, 0.2, 2.8, 0.1);
  return <Figure id="visits" caption="Grey bars: the 128 training visits in 0.1-hour bins, scaled so that the bars have total area 1 and read as probability per hour. Dashed line: the density of the process that made the data. White ticks below the axis: the 128 held-out visits. A group of short visits sits near 0.75 hours and a group of long ones near 2 hours, with almost nothing between 1.2 and 1.4 hours.">
    <Drawing mechanism="visits" label="Histogram of 128 training visit durations, the process density and a strip of 128 held-out visits" width={720} height={310} narrow={{ width: 360, height: 320 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 3, left, right);
        const top = 40, base = 200;
        const Y = scale(0, 2, base, top);
        return <g>
          <DensityAxis left={left} right={right} Y={Y} values={[0, 1, 2]} label={small ? 'per hour' : 'probability per hour'} />
          {bars.map(b => b.h > 0 && <rect key={b.x0} x={X(b.x0) + 0.5} y={Y(Math.min(b.h, 2))} width={X(b.x1) - X(b.x0) - 1} height={base - Y(Math.min(b.h, 2))} fill={`${TRAIN}88`} stroke={TRAIN} strokeWidth="1" />)}
          <path d={curvePath(visitPdf, 0, 3, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <text x={X(0.95)} y={Y(1.7)} fill={INK}>{small ? 'quick' : 'quick visits'}</text>
          <text x={X(2.15)} y={Y(0.75)} fill={INK}>{small ? 'tours' : 'full tours'}</text>
          <HoursAxis X={X} y={base} ticks={[0, 1, 2, 3]} label={null} />
          {DATA.heldOut.map((x, i) => <line key={i} x1={X(x)} x2={X(x)} y1={base + 32} y2={base + 50} stroke={HELD} strokeWidth="1.2" />)}
          <text x={left} y={base + 72} fill={MUTED}>{small ? 'held-out visits' : 'held-out visits, one tick each'}</text>
          <text x={right} y={base + 98} textAnchor="end" fill={MUTED}>visit duration (hours)</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/** A small network: one input, a few hidden units standing for 16, one output. */
function Net({ x, y, w, h, tone, label, note }) {
  const hidden = [0, 1, 2, 3].map(i => y + 14 + i * (h - 28) / 3);
  const xi = x + 8, xh = x + w / 2, xo = x + w - 8, ym = y + h / 2;
  return <g>
    <rect x={x - 10} y={y - 6} width={w + 20} height={h + 12} rx="8" fill={`${tone}14`} stroke={tone} strokeWidth="1.5" />
    {hidden.map(yh => <g key={yh}>
      <line x1={xi} y1={ym} x2={xh} y2={yh} stroke={tone} strokeWidth="1" />
      <line x1={xh} y1={yh} x2={xo} y2={ym} stroke={tone} strokeWidth="1" />
    </g>)}
    <circle cx={xi} cy={ym} r="6" fill={tone} />
    {hidden.map(yh => <circle key={yh} cx={xh} cy={yh} r="6" fill="#121318" stroke={tone} strokeWidth="2" />)}
    <circle cx={xo} cy={ym} r="6" fill={tone} />
    <text x={x + w / 2} y={y - 16} textAnchor="middle" fill={tone} className="gn-strong">{label}</text>
    {note && <text x={x + w / 2} y={y + h + 28} textAnchor="middle" fill={MUTED}>{note}</text>}
  </g>;
}

function Box({ x, y, w, h = 52, tone, lines }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill="#121318" stroke={tone} strokeWidth="1.8" />
    {lines.map((t, i) => <text key={i} x={x + w / 2} y={y + 22 + i * 20} textAnchor="middle" fill={i ? tone : INK}>{t}</text>)}
  </g>;
}

/* 2. The two players, wired together, with one sample traced at step 300 of the training run. */
export function GnAnatomy() {
  return <Figure id="anatomy" caption="The noise value z = 0.4 goes through the generator and comes out as a duration, 1.445 hours. A real training visit, 0.926 hours, goes to the discriminator directly. The same discriminator scores both; its output is the probability it gives to “this came from the data”. These are the values in the training run of section 6 after 300 steps.">
    <Drawing mechanism="anatomy" label="Generator turns noise into a visit duration; the discriminator scores a generated and a real duration" width={720} height={330} narrow={{ width: 360, height: 610 }}>
      {small => {
        if (small) {
          return <g>
            <Box x={95} y={10} w={170} tone={SAMPLE} lines={['noise', 'z = 0.4']} />
            <Arrow x1={180} y1={64} x2={180} y2={104} tone={MUTED} />
            <Net x={140} y={132} w={80} h={80} tone={MODEL} label="generator G" note="16 tanh units" />
            <Arrow x1={180} y1={250} x2={95} y2={286} tone={MUTED} />
            <Box x={10} y={290} w={160} tone={SAMPLE} lines={['generated', '1.445 h']} />
            <Box x={190} y={290} w={160} tone={HELD} lines={['real visit', '0.926 h']} />
            <Arrow x1={90} y1={344} x2={158} y2={394} tone={MUTED} />
            <Arrow x1={270} y1={344} x2={202} y2={394} tone={MUTED} />
            <Net x={140} y={420} w={80} h={80} tone={DISC} label="discriminator D" note="16 tanh units" />
            <text x={180} y={565} textAnchor="middle" fill={DISC}>P(real): generated 0.477</text>
            <text x={180} y={592} textAnchor="middle" fill={DISC}>real 0.512</text>
          </g>;
        }
        return <g>
          <Box x={10} y={40} w={130} tone={SAMPLE} lines={['noise', 'z = 0.4']} />
          <Arrow x1={142} y1={66} x2={186} y2={66} tone={MUTED} />
          <Net x={204} y={36} w={90} h={60} tone={MODEL} label="generator G" note="16 tanh units" />
          <Arrow x1={316} y1={66} x2={356} y2={66} tone={MUTED} />
          <Box x={360} y={40} w={140} tone={SAMPLE} lines={['generated', '1.445 h']} />
          <Box x={360} y={210} w={140} tone={HELD} lines={['real visit', '0.926 h']} />
          <Arrow x1={502} y1={70} x2={560} y2={138} tone={MUTED} />
          <Arrow x1={502} y1={232} x2={560} y2={182} tone={MUTED} />
          <Net x={580} y={130} w={90} h={60} tone={DISC} label="discriminator D" />
          <text x={625} y={226} textAnchor="middle" fill={DISC}>P(real)</text>
          <text x={625} y={252} textAnchor="middle" fill={DISC}>generated 0.477</text>
          <text x={625} y={278} textAnchor="middle" fill={DISC}>real 0.512</text>
          <text x={10} y={180} fill={MUTED}>G sees only noise and</text>
          <text x={10} y={202} fill={MUTED}>never a real visit</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. The generator as a map from the noise line to the duration line (after Goodfellow et al., figure 1). */
export function GnMapping() {
  const pairs = DATA.z.map((z, i) => [z, lastAdam.samples[i]]).sort((a, b) => a[0] - b[0]);
  return <Figure id="mapping" caption="Lower line: noise values z, drawn from a standard normal (its density is the faint hump). Upper line: durations. Each arrow takes one noise value to the duration the trained generator (step 3000 of section 6) makes from it; the arrows are every 13th of 200 sorted noise values, so equal numbers of samples lie between neighbouring arrows. Noise values below about −0.23 become tours and the rest become quick visits, so the map runs backwards: small z makes long visits. Where arrows bunch together, samples pile up and the generated density (blue bars) is high. The arrows from z between about −0.5 and 0 spread across the gap between the groups: every z lands somewhere, so the generator has to cross that empty stretch, and it crosses it steeply.">
    <Drawing mechanism="mapping" label="Arrows from noise values on a lower line to generated durations on an upper line, with the generated histogram and the visit density" width={720} height={420} narrow={{ width: 360, height: 440 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 3, left, right);
        const Z = scale(-2.6, 2.6, left, right);
        const top = 40, base = 190, zBase = small ? 360 : 345;
        const Y = scale(0, 3, base, top);
        const bars = densityBars(lastAdam.samples, 0, 3, 0.1);
        const picks = pairs.filter((_, i) => i % 13 === 6);
        const zY = scale(0, 0.4, zBase, zBase - 50);
        return <g>
          <DensityAxis left={left} right={right} Y={Y} values={[0, 1, 2, 3]} label={small ? 'per hour' : 'density (per hour)'} />
          {bars.map(b => b.h > 0 && <rect key={b.x0} x={X(b.x0) + 0.5} y={Y(Math.min(b.h, 3))} width={X(b.x1) - X(b.x0) - 1} height={base - Y(Math.min(b.h, 3))} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="1" />)}
          <path d={curvePath(visitPdf, 0, 3, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2" strokeDasharray="6 5" />
          <HoursAxis X={X} y={base} ticks={[0, 1, 2, 3]} label={null} />
          <text x={right} y={base + 42} textAnchor="end" fill={MUTED}>{small ? 'duration x (h)' : 'generated duration x = G(z), hours'}</text>
          {picks.map(([z, x], i) => <Arrow key={i} x1={Z(z)} y1={zBase - 6} x2={X(Math.min(3, Math.max(0, x)))} y2={base + 62} tone={SAMPLE} width={1.4} head={7} />)}
          <path d={areaPath(z => normalPdf(z, 0, 1), -2.6, 2.6, Z, zY, zBase, 120)} fill={`${INK}18`} stroke={`${INK}55`} />
          <line x1={left} x2={right} y1={zBase} y2={zBase} stroke={RULE} />
          {[-2, -1, 0, 1, 2].map(t => <g key={t}>
            <line x1={Z(t)} x2={Z(t)} y1={zBase} y2={zBase + 5} stroke={RULE} />
            <text x={Z(t)} y={zBase + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text>
          </g>)}
          <text x={right} y={zBase + 46} textAnchor="end" fill={MUTED}>{small ? 'noise z' : 'noise z, standard normal'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. One duration: the discriminator's best output balances two terms. */
export function GnPointwise() {
  const a = visitPdf(1.0), b = normalPdf(1.0, 1.5, 0.5), best = a / (a + b);
  const f = y => a * Math.log(y) + b * Math.log(1 - y);
  return <Figure id="pointwise" caption={`At 1.0 hour the data density is p = ${num(a, 4)} per hour and the generator’s is q = ${num(b, 4)}. White: p log D, the reward for calling real visits real, which rises with D. Blue: q log(1 − D), the reward for calling generated visits fake, which falls with D. Cyan: their sum, highest at D = p/(p + q) = ${num(best, 4)}.`}>
    <Drawing mechanism="pointwise" label="Two reward terms and their sum as functions of the discriminator's output at one duration" width={720} height={320} narrow={{ width: 360, height: 330 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 1, left, right);
        const top = 30, base = 250;
        const Y = scale(-2.4, 0.1, base, top);
        const clip = v => Math.min(base, Math.max(top, Y(v)));
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>{small ? 'reward' : 'reward (per hour)'}</text>
          {[0, -1, -2].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
          </g>)}
          <path d={curvePath(y => a * Math.log(y), 0.01, 0.99, X, clip, 200)} fill="none" stroke={HELD} strokeWidth="2" />
          <path d={curvePath(y => b * Math.log(1 - y), 0.01, 0.99, X, clip, 200)} fill="none" stroke={MODEL} strokeWidth="2" />
          <path d={curvePath(f, 0.01, 0.99, X, clip, 200)} fill="none" stroke={DISC} strokeWidth="3" />
          <line x1={X(best)} x2={X(best)} y1={Y(f(best))} y2={base} stroke={DISC} strokeDasharray="4 4" />
          <circle cx={X(best)} cy={Y(f(best))} r="5" fill={DISC} />
          <text x={X(best) + 10} y={Y(f(best)) + 30} fill={DISC}>{`${small ? 'D' : 'best D'} = ${num(best, 4)}`}</text>
          <text x={X(small ? 0.66 : 0.78)} y={Y(-0.42)} fill={HELD}>p log D</text>
          <text x={X(small ? 0.04 : 0.06)} y={Y(-0.32)} fill={MODEL}>q log(1 − D)</text>
          <text x={X(small ? 0.6 : 0.86)} y={Y(-1.55)} fill={DISC}>sum</text>
          <line x1={left} x2={right} y1={base} y2={base} stroke={RULE} />
          {[0, 0.5, 1].map(t => <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={base} y2={base + 5} stroke={RULE} />
            <text x={X(t)} y={base + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text>
          </g>)}
          <text x={right} y={base + 46} textAnchor="end" fill={MUTED}>{small ? 'D at 1.0 h' : 'discriminator output D at 1.0 hour'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. JS flattens at log 2 once the two distributions stop overlapping. */
export function GnJsFlat() {
  const marks = [1.0, 1.25, 1.5, 2.0];
  return <Figure id="js-flat" caption={`Data: only the quick visits, a normal with mean 0.75 and spread 0.15 hours. Generator: the same shape, centred at μ. The curve is JS between them as μ moves. Near the data it climbs steeply; by μ = 2 it has reached log 2 = ${num(LOG2, 4)}, the most JS can ever be, and its slope there is 0.0007 per hour. A generator sitting at 2 or at 2.5 hours gets the same value and almost no signal about which way to move.`}>
    <Drawing mechanism="js-flat" label="Jensen-Shannon divergence against the generator's centre, flattening at log 2" width={720} height={300} narrow={{ width: 360, height: 310 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0.25, 3, left, right);
        const top = 34, base = 220;
        const Y = scale(0, 0.8, base, top);
        const f = mu => jsNormals(0.75, mu, 0.15);
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>JS (nats)</text>
          {[0, 0.4].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
          </g>)}
          <line x1={left} x2={right} y1={Y(LOG2)} y2={Y(LOG2)} stroke={VALUE} strokeDasharray="6 5" />
          <text x={left - 8} y={Y(LOG2) + 5} textAnchor="end" fill={VALUE}>log 2</text>
          <path d={curvePath(f, 0.25, 3, X, Y, 110)} fill="none" stroke={DISC} strokeWidth="2.5" />
          {marks.map(mu => <circle key={mu} cx={X(mu)} cy={Y(f(mu))} r="4.5" fill={DISC} />)}
          <text x={X(1.0) + 10} y={Y(f(1.0)) + 5} fill={INK}>{num(f(1.0), 3)}</text>
          <text x={X(1.25) + 10} y={Y(f(1.25)) + 18} fill={INK}>{num(f(1.25), 3)}</text>
          <text x={X(2.0)} y={Y(LOG2) + 30} textAnchor="middle" fill={INK}>{small ? 'flat' : 'flat: slope 0.0007'}</text>
          <line x1={X(0.75)} x2={X(0.75)} y1={top} y2={base} stroke={TRUTH} strokeDasharray="3 4" />
          <text x={X(0.75) + 6} y={Y(0.76)} fill={TRUTH}>data</text>
          <line x1={left} x2={right} y1={base} y2={base} stroke={RULE} />
          {[0.5, 1, 1.5, 2, 2.5, 3].filter(t => !small || t % 1 === 0).map(t => <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={base} y2={base + 5} stroke={RULE} />
            <text x={X(t)} y={base + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text>
          </g>)}
          <text x={right} y={base + 46} textAnchor="end" fill={MUTED}>{small ? 'centre μ (h)' : 'generator centre μ (hours)'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 6. The two generator losses and how hard each pushes, against D(G(z)). */
export function GnLossCurves() {
  return <Figure id="loss-curves" caption="Upper panel: the two losses a generator can minimise for one sample, plotted against the discriminator’s output on that sample. Both fall as D(G(z)) rises, so both reward fooling the discriminator. Lower panel: how hard each one pushes, measured as the size of its slope in the discriminator’s logit. The minimax loss pushes with strength D(G(z)), so a sample the discriminator confidently rejects (D near 0) gets almost no push; the non-saturating loss pushes with strength 1 − D(G(z)), strongest exactly there. At D(G(z)) = 0.01, the two dots, the pushes are 0.01 and 0.99.">
    <Drawing mechanism="loss-curves" label="Minimax and non-saturating generator losses and the size of their slopes against the discriminator's output" width={720} height={500} narrow={{ width: 360, height: 520 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 1, left, right);
        const t1 = 34, b1 = 214, t2 = small ? 300 : 290, b2 = small ? 440 : 420;
        const Y1 = scale(-3, 3, b1, t1);
        const Y2 = scale(0, 1, b2, t2);
        const c1 = v => Math.min(b1, Math.max(t1, Y1(v)));
        const xAxis = (y, label) => <g>
          <line x1={left} x2={right} y1={y} y2={y} stroke={RULE} />
          {[0, 0.5, 1].map(t => <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={y} y2={y + 5} stroke={RULE} />
            <text x={X(t)} y={y + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text>
          </g>)}
          {label && <text x={right} y={y + 46} textAnchor="end" fill={MUTED}>{label}</text>}
        </g>;
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>generator loss</text>
          {[-2, 0, 2].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y1(v)} y2={Y1(v)} stroke={GRID} />
            <text x={left - 8} y={Y1(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
          </g>)}
          <path d={curvePath(d => Math.log(1 - d), 0.001, 1 - Math.exp(-3), X, c1, 200)} fill="none" stroke={MISS} strokeWidth="2.5" />
          <path d={curvePath(d => -Math.log(d), Math.exp(-3), 0.999, X, c1, 200)} fill="none" stroke={NONSAT} strokeWidth="2.5" />
          <text x={X(small ? 0.1 : 0.08)} y={Y1(-1.25)} fill={MISS}>{small ? 'log(1 − D)' : 'minimax: log(1 − D)'}</text>
          <text x={X(small ? 0.2 : 0.14)} y={Y1(2.6)} fill={NONSAT}>{small ? '−log D' : 'non-saturating: −log D'}</text>
          {xAxis(b1, null)}
          <text x={left - 8} y={t2 - 16} fill={MUTED}>{small ? 'push (|slope|)' : 'push: size of the slope in the logit'}</text>
          {[0, 0.5, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y2(v)} y2={Y2(v)} stroke={GRID} />
            <text x={left - 8} y={Y2(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
          </g>)}
          <line x1={X(0)} y1={Y2(0)} x2={X(1)} y2={Y2(1)} stroke={MISS} strokeWidth="2.5" />
          <line x1={X(0)} y1={Y2(1)} x2={X(1)} y2={Y2(0)} stroke={NONSAT} strokeWidth="2.5" />
          <circle cx={X(0.01)} cy={Y2(0.01)} r="5" fill={MISS} />
          <circle cx={X(0.01)} cy={Y2(0.99)} r="5" fill={NONSAT} />
          <text x={X(0.3)} y={Y2(0.08)} fill={MISS}>{small ? 'minimax' : 'minimax: D'}</text>
          <text x={X(0.3)} y={Y2(0.8)} fill={NONSAT}>{small ? 'non-saturating' : 'non-saturating: 1 − D'}</text>
          {xAxis(b2, small ? 'D(G(z))' : 'discriminator output on the sample, D(G(z))')}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 7. Four sample sources side by side, each over the visit density. */
const PANELS = [
  ['GAN, Adam, step 3000', { bars: lastAdam.samples }],
  ['GAN, momentum, step 3000', { bars: lastMomentum.samples }],
  ['one normal', { pdf: x => normalPdf(x, 1.213, 0.62) }],
  ['the visit process', { pdf: visitPdf }],
];

export function GnEvaluation() {
  return <Figure id="evaluation" caption="Each panel shows one source of 400 durations over the dashed visit density: the two saved GAN runs at their last step (blue bars, 200 of their samples), and the two models whose density is known (blue fill): a single normal with the training visits’ mean and standard deviation, and the visit process itself. Every panel has the same vertical scale, density from 0 to 3.2 per hour with a grid line at 3; bars taller than that are cut off and marked with a small triangle. The numbers in the table below were computed on all 400 samples of each.">
    <Drawing mechanism="evaluation" label="Four panels: samples of two GAN runs, a single normal and the visit process, each over the visit density" width={720} height={410} narrow={{ width: 360, height: 790 }}>
      {small => {
        const cols = small ? 1 : 2, pw = small ? 300 : 300, ph = 150;
        return <g>
          {PANELS.map(([title, src], k) => {
            const cx = small ? 44 : 44 + (k % cols) * 350, cy = small ? 30 + k * 186 : 30 + Math.floor(k / cols) * 186;
            const X = scale(0, 3, cx, cx + pw), base = cy + ph - 30;
            const Y = scale(0, 3.2, base, cy + 22);
            const clip = v => Math.max(cy + 22, Y(v));
            return <g key={title}>
              <text x={cx} y={cy} fill={INK} className="gn-strong">{title}</text>
              <line x1={cx} x2={cx + pw} y1={Y(3)} y2={Y(3)} stroke={GRID} />
              <text x={cx - 6} y={Y(3) + 5} textAnchor="end" fill={MUTED}>3</text>
              <text x={cx - 6} y={base + 5} textAnchor="end" fill={MUTED}>0</text>
              {src.bars && densityBars(src.bars, 0, 3, 0.1).map(b => b.h > 0 && <g key={b.x0}>
                <rect x={X(b.x0) + 0.5} y={clip(b.h)} width={X(b.x1) - X(b.x0) - 1} height={base - clip(b.h)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="1" />
                {b.h > 3.2 && <path d={`M${(X(b.x0) + X(b.x1)) / 2 - 4} ${cy + 19} L${(X(b.x0) + X(b.x1)) / 2} ${cy + 12} L${(X(b.x0) + X(b.x1)) / 2 + 4} ${cy + 19} Z`} fill={MODEL} />}
              </g>)}
              {src.pdf && <path d={areaPath(src.pdf, 0, 3, X, clip, base, 200)} fill={`${MODEL}44`} stroke={MODEL} strokeWidth="1.5" />}
              <path d={curvePath(visitPdf, 0, 3, X, Y, 200)} fill="none" stroke={TRUTH} strokeWidth="1.8" strokeDasharray="6 5" />
              <line x1={cx} x2={cx + pw} y1={base} y2={base} stroke={RULE} />
              {[0, 1, 2, 3].map(t => <g key={t}>
                <line x1={X(t)} x2={X(t)} y1={base} y2={base + 5} stroke={RULE} />
                <text x={X(t)} y={base + 22} textAnchor="middle" fill={MUTED}>{num(t)}</text>
              </g>)}
            </g>;
          })}
          <text x={small ? 344 : 694} y={small ? 780 : 400} textAnchor="end" fill={MUTED}>visit duration (hours)</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}
