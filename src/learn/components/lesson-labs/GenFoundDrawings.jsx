import { GENFOUND_DATA } from '../../data/genfound-data.js';
import { fidelityCoverage, mixturePdf, normalLogpdf, routePosterior, ROUTES, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS } from '../../data/genfound-model.js';
import { Arrow, areaPath, curvePath, Drawing, Figure, GRID, HELD, INK, MinutesAxis, MISS, MODEL, MUTED, num, prob, ROUTE_HUE, RULE, SAMPLE, scale, TRAIN, TRUTH, VALUE } from './GenFoundShared.jsx';

const D = GENFOUND_DATA;
const truePdf = x => mixturePdf(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS);
const normalPdf = (x, m, s) => Math.exp(normalLogpdf(x, m, s));
const frame = small => ({ left: small ? 44 : 60, right: small ? 345 : 700 });

/* 1. The survey: training times as a histogram, held-out times as ticks. */
export function GfSurvey() {
  const bins = Array.from({ length: 24 }, (_, i) => 10 + i * 2.5);
  const counts = bins.map(b => D.train.filter(x => x >= b && x < b + 2.5).length);
  const tallest = Math.max(...counts);
  return <Figure id="survey" caption="Each grey bar counts the training times that fall in a 2.5-minute bin; the white ticks below the axis are the 80 held-out times, one tick per person. Three bumps are visible, near 18, 35 and 52 minutes, but nothing in the file says which route anyone took.">
    <Drawing mechanism="survey" label="Histogram of 80 training commute times and a strip of 80 held-out times" width={720} height={300} narrow={{ width: 360, height: 300 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(5, 70, left, right);
        const top = 40, base = 200;
        const Y = scale(0, tallest, base, top);
        const ticks = small ? [10, 30, 50, 70] : [10, 20, 30, 40, 50, 60, 70];
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>{small ? 'training times per bin' : 'training times per 2.5-minute bin'}</text>
          {[0, 5, 10].filter(v => v <= tallest).map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          {bins.map((b, i) => counts[i] > 0 && <rect key={b} x={X(b) + 0.5} y={Y(counts[i])} width={X(b + 2.5) - X(b) - 1} height={base - Y(counts[i])} fill={`${TRAIN}88`} stroke={TRAIN} strokeWidth="1" />)}
          <MinutesAxis X={X} y={base} ticks={ticks} label={null} />
          {D.heldOut.map((x, i) => <line key={i} x1={X(x)} x2={X(x)} y1={base + 30} y2={base + 48} stroke={HELD} strokeWidth="1.4" />)}
          <text x={left} y={base + 70} fill={MUTED}>{small ? 'held-out times' : 'held-out times, one tick each'}</text>
          <text x={right} y={base + 92} textAnchor="end" fill={MUTED}>commute time (minutes)</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 2. The model as an object with three operations, traced with real values. */
export function GfAnatomy() {
  const post = routePosterior(41.2, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS);
  const p30 = truePdf(30);
  return <Figure id="anatomy" caption={`The same model answers three different questions. Evaluate: hand it a time, get back a density, here ${num(p30, 4)} per minute at 30 minutes. Sample: hand it two random numbers, get back a new time; the pair (0.7477, −0.2326) becomes a bus commute of 33.07 minutes. Infer: hand it a time, get back how probable each hidden route is; 41.2 minutes is bus with probability ${num(post[1], 2)} and train with ${num(post[2], 2)}. The parameters in the box are shared by all three.`}>
    <Drawing mechanism="model-anatomy" label="A generative model with its parameters and three operations: evaluate, sample and infer" width={720} height={390} narrow={{ width: 360, height: 530 }}>
      {small => {
        const box = small ? { x: 20, y: 10, w: 320, h: 140 } : { x: 230, y: 95, w: 260, h: 140 };
        const params = <g>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="6" fill={`${MODEL}1c`} stroke={MODEL} strokeWidth="2" />
          <text x={box.x + box.w / 2} y={box.y + 24} textAnchor="middle" fill={INK} className="gf-strong">three-route model</text>
          {ROUTES.map((r, k) => <g key={r}>
            <circle cx={box.x + 22} cy={box.y + 52 + k * 28} r="6" fill={ROUTE_HUE[k]} />
            <text x={box.x + 36} y={box.y + 57 + k * 28} fill={INK}>{`${r}: weight ${TRUE_WEIGHTS[k]}, ${TRUE_MEANS[k]} ± ${TRUE_SDS[k]} min`}</text>
          </g>)}
        </g>;
        if (small) {
          const rows = [box.y + box.h + 44, box.y + box.h + 134, box.y + box.h + 224];
          return <g>
            {params}
            <line x1={box.x + 14} x2={box.x + 14} y1={box.y + box.h} y2={rows[2] - 5} stroke={MUTED} strokeWidth="2" />
            {rows.map(y => <Arrow key={y} x1={box.x + 14} y1={y - 5} x2={box.x + 40} y2={y - 5} tone={MUTED} />)}
            <text x={box.x + 48} y={rows[0]} fill={MUTED} className="gf-strong">evaluate</text>
            <text x={box.x + 48} y={rows[0] + 24} fill={INK}>in: time 30 min</text>
            <text x={box.x + 48} y={rows[0] + 48} fill={MODEL}>{`out: ${num(p30, 4)} per min`}</text>
            <text x={box.x + 48} y={rows[1]} fill={MUTED} className="gf-strong">sample</text>
            <text x={box.x + 48} y={rows[1] + 24} fill={SAMPLE}>in: u 0.7477, ε −0.2326</text>
            <text x={box.x + 48} y={rows[1] + 48} fill={SAMPLE}>out: 33.07 min (bus)</text>
            <text x={box.x + 48} y={rows[2]} fill={MUTED} className="gf-strong">infer</text>
            <text x={box.x + 48} y={rows[2] + 24} fill={INK}>in: time 41.2 min</text>
            {ROUTES.map((r, k) => {
              const y = rows[2] + 40 + k * 30;
              return <g key={r}>
                <text x={box.x + 48} y={y + 15} fill={INK}>{r}</text>
                <rect x={box.x + 100} y={y} width={Math.max(1, 130 * post[k])} height={20} fill={ROUTE_HUE[k]} />
                <text x={box.x + 100 + Math.max(1, 130 * post[k]) + 8} y={y + 15} fill={INK}>{prob(post[k], 2)}</text>
              </g>;
            })}
          </g>;
        }
        return <g>
          {params}
          <text x={20} y={30} fill={MUTED} className="gf-strong">evaluate</text>
          <text x={20} y={58} fill={INK}>time 30 min</text>
          <Arrow x1={110} y1={66} x2={box.x - 6} y2={box.y + 30} tone={MUTED} />
          <Arrow x1={box.x - 6} y1={box.y + 60} x2={110} y2={box.y + 96} tone={MODEL} />
          <text x={20} y={box.y + 118} fill={MODEL}>density</text>
          <text x={20} y={box.y + 140} fill={MODEL}>{`${num(p30, 4)} per min`}</text>
          <text x={520} y={30} fill={MUTED} className="gf-strong">sample</text>
          <text x={520} y={58} fill={SAMPLE}>u 0.7477, ε −0.2326</text>
          <Arrow x1={560} y1={66} x2={box.x + box.w + 6} y2={box.y + 30} tone={SAMPLE} />
          <Arrow x1={box.x + box.w + 6} y1={box.y + 60} x2={560} y2={box.y + 96} tone={SAMPLE} />
          <text x={520} y={box.y + 118} fill={SAMPLE}>new time 33.07 min</text>
          <text x={520} y={box.y + 140} fill={MUTED}>(from the bus route)</text>
          <text x={20} y={box.y + box.h + 44} fill={MUTED} className="gf-strong">infer</text>
          <text x={20} y={box.y + box.h + 68} fill={INK}>time 41.2 min</text>
          <text x={20} y={box.y + box.h + 92} fill={INK}>which route?</text>
          <Arrow x1={box.x + box.w / 2} y1={box.y + box.h + 2} x2={box.x + box.w / 2} y2={box.y + box.h + 34} tone={MUTED} />
          {ROUTES.map((r, k) => {
            const x = box.x + 30 + k * 80;
            const h = 70 * post[k];
            const yb = box.y + box.h + 120;
            return <g key={r}>
              <rect x={x} y={yb - h} width={40} height={Math.max(1, h)} fill={ROUTE_HUE[k]} />
              <text x={x + 20} y={yb - h - 6} textAnchor="middle" fill={INK}>{prob(post[k], 2)}</text>
              <text x={x + 20} y={yb + 20} textAnchor="middle" fill={INK}>{r}</text>
            </g>;
          })}
          <line x1={box.x + 10} x2={box.x + box.w - 10} y1={box.y + box.h + 120} y2={box.y + box.h + 120} stroke={RULE} />
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Density is probability per minute: the shaded area is a probability. */
export function GfDensityArea() {
  return <Figure id="density-area" caption="The curve is the density of the commute distribution; its vertical axis is in probability per minute. The shaded area between 30 and 35 minutes is the probability 0.1321 that a commute lands there. The dashed rectangle, 5 minutes wide and as tall as the curve at 32.5 minutes (0.0279 per minute), gives 0.1395: width times density approximates area, and the approximation improves as the width shrinks.">
    <Drawing mechanism="density-area" label="Commute density with the area between 30 and 35 minutes shaded" width={720} height={300} narrow={{ width: 360, height: 310 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(5, 70, left, right);
        const top = 40, base = 220;
        const Y = scale(0, 0.07, base, top);
        const ticks = small ? [10, 30, 50, 70] : [10, 20, 30, 40, 50, 60, 70];
        const d325 = truePdf(32.5);
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>density (per minute)</text>
          {[0, 0.02, 0.04, 0.06].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={areaPath(truePdf, 30, 35, X, Y, base, 60)} fill={`${VALUE}55`} stroke="none" />
          <rect x={X(30)} y={Y(d325)} width={X(35) - X(30)} height={base - Y(d325)} fill="none" stroke={VALUE} strokeWidth="1.5" strokeDasharray="5 4" />
          <path d={curvePath(truePdf, 5, 70, X, Y)} fill="none" stroke={TRUTH} strokeWidth="2.5" />
          <MinutesAxis X={X} y={base} ticks={ticks} />
          <line x1={X(32.5)} x2={small ? X(46) : X(44)} y1={Y(0.012)} y2={Y(0.04)} stroke={VALUE} strokeWidth="1.2" />
          <text x={small ? X(46) - 20 : X(44) + 4} y={Y(0.04) - 6} fill={VALUE}>area 0.1321</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 4. High density is not high probability: a narrow spike against a broad bump. */
export function GfSpikeBump() {
  const spike = x => 0.02 * normalPdf(x, 25, 0.05);
  const bump = x => 0.3 * normalPdf(x, 34, 4);
  return <Figure id="spike-bump" caption="Two pieces of probability drawn on the same axes. The spike is a 2% chance concentrated within about a tenth of a minute of 25 minutes, so its peak density is 0.160 per minute, more than five times the bump's peak of 0.030. The bump spreads a 30% chance over many minutes: between 30 and 38 minutes it holds probability 0.2048, ten times the spike's whole 0.02.">
    <Drawing mechanism="spike-bump" label="A tall narrow spike holding probability 0.02 beside a low broad bump holding 0.3" width={720} height={290} narrow={{ width: 360, height: 300 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(15, 50, left, right);
        const top = 40, base = 215;
        const Y = scale(0, 0.17, base, top);
        const ticks = small ? [15, 25, 35, 45] : [15, 20, 25, 30, 35, 40, 45, 50];
        const spikePath = curvePath(spike, 24.6, 25.4, X, Y, 160);
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>density (per minute)</text>
          {[0, 0.05, 0.1, 0.15].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={areaPath(bump, 30, 38, X, Y, base, 80)} fill={`${ROUTE_HUE[1]}44`} stroke="none" />
          <path d={curvePath(bump, 15, 50, X, Y)} fill="none" stroke={ROUTE_HUE[1]} strokeWidth="2.5" />
          <path d={`${spikePath}L${X(25.4)} ${base}L${X(24.6)} ${base}Z`} fill={`${MODEL}66`} stroke={MODEL} strokeWidth="1.5" />
          <MinutesAxis X={X} y={base} ticks={ticks} />
          <text x={X(25) + 10} y={Y(0.135)} fill={MODEL}>spike: peak 0.160</text>
          <text x={X(25) + 10} y={Y(0.135) + 20} fill={MODEL}>probability 0.02</text>
          <text x={X(37)} y={Y(0.08)} fill={ROUTE_HUE[1]}>{small ? 'bump: peak 0.030' : 'bump: peak 0.030'}</text>
          <text x={X(37)} y={Y(0.08) + 20} fill={ROUTE_HUE[1]}>{small ? '30–38 min: 0.2048' : 'probability 0.2048 in 30–38 min'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 5. Reading a likelihood off two models at the held-out times. */
export function GfLikelihoodReading() {
  const [mu, sd] = D.oneNormal;
  const f = D.fitted;
  const mix = x => mixturePdf(x, f.weights, f.means, f.sds);
  const one = x => normalPdf(x, mu, sd);
  const x0 = D.heldOut[0];
  return <Figure id="likelihood-reading" caption={`The blue curve is the three-route mixture fitted to the training times, the orange curve the single normal fitted to them. Under each curve the 80 held-out times are drawn as white ticks. A model's held-out likelihood is its curve's height read off at every tick; for the first held-out time, ${x0} minutes, the mixture reads ${num(mix(x0), 4)} per minute and the normal ${num(one(x0), 4)}. The normal spends density on the empty stretches near 26 and 44 minutes and on times below 10 minutes that nobody reported, so it has less left for the ticks.`}>
    <Drawing mechanism="likelihood-reading" label="Fitted mixture and single normal densities with the held-out times as ticks" width={720} height={316} narrow={{ width: 360, height: 345 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(0, 72, left, right);
        const top = 50, base = 215;
        const Y = scale(0, 0.075, base, top);
        const ticks = small ? [0, 20, 40, 60] : [0, 10, 20, 30, 40, 50, 60, 70];
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>density (per minute)</text>
          {[0, 0.025, 0.05].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={areaPath(mix, 0, 72, X, Y, base)} fill={`${MODEL}26`} stroke="none" />
          <path d={curvePath(mix, 0, 72, X, Y)} fill="none" stroke={MODEL} strokeWidth="2.5" />
          <path d={curvePath(one, 0, 72, X, Y)} fill="none" stroke="#ff9f5a" strokeWidth="2.5" />
          <line x1={X(x0)} x2={X(x0)} y1={base} y2={Y(mix(x0))} stroke={HELD} strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx={X(x0)} cy={Y(mix(x0))} r="4.5" fill={MODEL} stroke="white" strokeWidth="1.5" />
          <circle cx={X(x0)} cy={Y(one(x0))} r="4.5" fill="#ff9f5a" stroke="white" strokeWidth="1.5" />
          {!small && <text x={X(x0) - 10} y={Y(mix(x0)) - 4} textAnchor="end" fill={MODEL}>{num(mix(x0), 4)}</text>}
          {!small && <text x={X(x0) + 9} y={Y(one(x0)) + 20} fill="#ff9f5a">{num(one(x0), 4)}</text>}
          {small && <text x={left} y={base + 112} fill={INK}>{`at ${x0} min: `}<tspan fill={MODEL}>{num(mix(x0), 4)}</tspan>{' and '}<tspan fill="#ff9f5a">{num(one(x0), 4)}</tspan></text>}
          <text x={small ? X(40) : X(55)} y={Y(0.062)} fill={MODEL}>three-route mixture</text>
          <text x={small ? X(40) : X(55)} y={Y(0.062) + 20} fill="#ff9f5a">one normal</text>
          <MinutesAxis X={X} y={base} ticks={ticks} label={null} />
          {D.heldOut.map((x, i) => <line key={i} x1={X(x)} x2={X(x)} y1={base + 28} y2={base + 46} stroke={HELD} strokeWidth="1.4" />)}
          <text x={left} y={base + 68} fill={MUTED}>held-out times</text>
          <text x={right} y={base + 90} textAnchor="end" fill={MUTED}>commute time (minutes)</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 6. Kernel density: training score keeps rising as the bumps narrow, held-out score collapses. */
export function GfBandwidthCurve() {
  const c = D.kdeCurve;
  return <Figure id="bandwidth" caption="Each pair of points is one kernel density model: a narrow normal bump of the stated width on every training time. Grey squares are the average log-likelihood on the training times, white circles on the held-out times. Narrowing the bumps always raises the training score, because each training time sits on its own bump. The held-out score peaks at a width of 3 minutes (−3.850) and then falls off the chart: −15.4 at 0.2 minutes, −51.5 at 0.1 and −197.4 at 0.05.">
    <Drawing mechanism="bandwidth-curve" label="Training and held-out average log-likelihood against kernel width" width={720} height={320} narrow={{ width: 360, height: 340 }}>
      {small => {
        const left = small ? 56 : 70, right = small ? 340 : 690;
        const lx = v => Math.log10(v);
        const X = scale(lx(0.05), lx(8), left, right);
        const top = 40, base = small ? 250 : 236;
        const Y = scale(-6, -1.5, base, top);
        const clampY = v => Math.max(Y(-6), Math.min(Y(-1.5), Y(v)));
        const tr = c.map(p => `${X(lx(p.bandwidth))},${Y(p.train)}`).join(' ');
        const shown = c.filter(p => p.held_out >= -6);
        const ho = shown.map(p => `${X(lx(p.bandwidth))},${Y(p.held_out)}`).join(' ');
        const off = c.filter(p => p.held_out < -6);
        return <g>
          <text x={left - 10} y={22} fill={MUTED}>average log-likelihood (nats)</text>
          {[-6, -5, -4, -3, -2].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{num(v)}</text>
          </g>)}
          <polyline points={tr} fill="none" stroke={TRAIN} strokeWidth="2" />
          {c.map(p => <rect key={`t${p.bandwidth}`} x={X(lx(p.bandwidth)) - 4.5} y={Y(p.train) - 4.5} width="9" height="9" fill={TRAIN} />)}
          <polyline points={ho} fill="none" stroke={HELD} strokeWidth="2" />
          {shown.map(p => <circle key={`h${p.bandwidth}`} cx={X(lx(p.bandwidth))} cy={Y(p.held_out)} r="5" fill={HELD} />)}
          {off.map(p => <g key={`o${p.bandwidth}`}>
            <Arrow x1={X(lx(p.bandwidth))} y1={clampY(-5.35)} x2={X(lx(p.bandwidth))} y2={Y(-6) + 2} tone={HELD} width={2} head={9} />
          </g>)}
          <text x={X(lx(0.05)) + 4} y={Y(-4.5) + 5} fill={HELD}>held-out off chart ↓</text>
          <text x={X(lx(2.2))} y={Y(-3.32)} fill={TRAIN}>training</text>
          <text x={X(lx(3))} y={Y(-4.38)} textAnchor="middle" fill={HELD}>held-out</text>
          <line x1={left} x2={right} y1={base} y2={base} stroke={RULE} />
          {[0.05, 0.1, 0.2, 0.5, 1, 2, 5].filter(v => !small || [0.05, 0.2, 1, 5].includes(v)).map(v => <text key={v} x={v === 0.05 ? X(lx(v)) + 2 : X(lx(v))} y={base + 21} textAnchor={v === 0.05 ? 'start' : 'middle'} fill={MUTED}>{v}</text>)}
          <text x={right} y={base + 43} textAnchor="end" fill={MUTED}>{small ? 'bump width (min, log scale)' : 'width of each bump in minutes (log scale)'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 7. The sampler: two random numbers become one commute time. */
export function GfSampler() {
  const traces = [[0.7477, -0.2326], [0.893, 1.331]];
  const cum = [0, 0.5, 0.8, 1];
  return <Figure id="sampler" caption="Two samples traced through the sampler. The first random number u lands on the weights laid end to end: 0 to 0.5 is bike, 0.5 to 0.8 bus, 0.8 to 1 train. The second, ε, is a standard normal number that is stretched by the route's spread and shifted to its centre. u = 0.7477 picks bus and ε = −0.2326 gives 34 + 4 × (−0.2326) = 33.07 minutes; u = 0.893 picks train and ε = 1.331 gives 52 + 5 × 1.331 = 58.66 minutes.">
    <Drawing mechanism="sampler" label="Two random numbers pass through route choice and a scale-and-shift to become a commute time" width={720} height={340} narrow={{ width: 360, height: 430 }}>
      {small => {
        const { left, right } = frame(small);
        const U = scale(0, 1, left, right);
        const yU = 50;
        const X = scale(5, 70, left, right);
        const yX = small ? 350 : 262;
        return <g>
          <text x={left} y={18} fill={MUTED}>{small ? 'step 1: u picks a route' : 'step 1: u picks a route (weights end to end)'}</text>
          {ROUTES.map((r, k) => <g key={r}>
            <rect x={U(cum[k])} y={yU} width={U(cum[k + 1]) - U(cum[k])} height={26} fill={`${ROUTE_HUE[k]}55`} stroke={ROUTE_HUE[k]} />
            <text x={(U(cum[k]) + U(cum[k + 1])) / 2} y={yU + 18} textAnchor="middle" fill={INK}>{r}</text>
          </g>)}
          {[0, 0.5, 0.8, 1].map(v => <text key={v} x={U(v)} y={yU - 8} textAnchor="middle" fill={MUTED}>{v}</text>)}
          {traces.map(([u], i) => <g key={i}>
            <Arrow x1={U(u)} y1={yU + 52} x2={U(u)} y2={yU + 29} tone={SAMPLE} width={2.5} head={9} />
            <text x={small ? (i === 0 ? U(u) + 4 : right) : U(u)} y={yU + 72} textAnchor={small ? 'end' : 'middle'} fill={SAMPLE}>{`u ${u}`}</text>
          </g>)}
          <text x={left} y={small ? 160 : 150} fill={MUTED}>step 2: minutes = centre + spread × ε</text>
          {small
            ? <g>
              <text x={left} y={186} fill={ROUTE_HUE[1]}>bus: 34 + 4 × (−0.2326)</text>
              <text x={left + 40} y={208} fill={ROUTE_HUE[1]}>= 33.07</text>
              <text x={left} y={236} fill={ROUTE_HUE[2]}>train: 52 + 5 × 1.331</text>
              <text x={left + 40} y={258} fill={ROUTE_HUE[2]}>= 58.66</text>
            </g>
            : <g>
              <text x={left} y={180} fill={ROUTE_HUE[1]}>bus: 34 + 4 × (−0.2326) = 33.07</text>
              <text x={left + 340} y={180} fill={ROUTE_HUE[2]}>train: 52 + 5 × 1.331 = 58.66</text>
            </g>}
          <MinutesAxis X={X} y={yX} ticks={small ? [10, 30, 50, 70] : [10, 20, 30, 40, 50, 60, 70]} />
          {[[33.07, 1], [58.66, 2]].map(([x, k]) => <g key={x}>
            <circle cx={X(x)} cy={yX - 14} r="7" fill={SAMPLE} stroke={ROUTE_HUE[k]} strokeWidth="2.5" />
            <text x={X(x)} y={yX - 28} textAnchor="middle" fill={SAMPLE}>{num(x, 2)}</text>
          </g>)}
          <text x={left} y={yX - 56} fill={MUTED}>step 3: the new time</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 8. Inverse-CDF sampling: one uniform number read across the cumulative curve. */
export function GfInverseCdf() {
  const ncdf = (x, m, s) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2)));
  const cdf = x => TRUE_WEIGHTS.reduce((a, w, k) => a + w * ncdf(x, TRUE_MEANS[k], TRUE_SDS[k]), 0);
  const reads = [[0.1, 15.48], [0.5, 25.19], [0.9, 52.0]];
  return <Figure id="inverse-cdf" caption="The cumulative curve gives, for each time, the probability of a commute at most that long; it climbs steeply where the density is high and is nearly flat in the gaps. Reading a uniform number u across to the curve and down gives a time: 0.10 becomes 15.48 minutes, 0.50 becomes 25.19 and 0.90 becomes 52.00. Because steep stretches catch many values of u, times land where the density is high.">
    <Drawing mechanism="inverse-cdf" label="Cumulative distribution of commute times with three uniform numbers read across to times" width={720} height={310} narrow={{ width: 360, height: 320 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(5, 70, left, right);
        const top = 36, base = 230;
        const Y = scale(0, 1, base, top);
        return <g>
          <text x={left - 8} y={20} fill={MUTED}>{small ? 'P(commute ≤ t)' : 'probability of a commute at most this long'}</text>
          {[0, 0.5, 1].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={curvePath(cdf, 5, 70, X, Y, 300)} fill="none" stroke={TRUTH} strokeWidth="2.5" />
          {reads.map(([u, x]) => <g key={u}>
            <line x1={left} x2={X(x)} y1={Y(u)} y2={Y(u)} stroke={SAMPLE} strokeWidth="1.5" strokeDasharray="5 4" />
            <line x1={X(x)} x2={X(x)} y1={Y(u)} y2={base} stroke={SAMPLE} strokeWidth="1.5" strokeDasharray="5 4" />
            <circle cx={X(x)} cy={base} r="5" fill={SAMPLE} />
            <text x={left + 6} y={Y(u) - 7} fill={SAMPLE}>{`u ${u.toFixed(2)}`}</text>
          </g>)}
          <MinutesAxis X={X} y={base} ticks={small ? [10, 30, 50, 70] : [10, 20, 30, 40, 50, 60, 70]} label={small ? 'time t (minutes)' : 'commute time t (minutes)'} />
        </g>;
      }}
    </Drawing>
  </Figure>;
}

function erf(x) {
  // Complementary error function approximation from Numerical Recipes (relative error below 1.2e-7).
  const t = 1 / (1 + 0.5 * Math.abs(x));
  const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418
    + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? y : -y;
}

/* 9. Latent inference: the three weighted route curves and the posterior at one time. */
export function GfRoutePosterior() {
  const xs = [30, 41.2];
  return <Figure id="route-posterior" caption="Each coloured curve is one route's share of the density, weight × route density; the three add up to the commute density. At 30 minutes the bus curve is almost the whole height, so the posterior gives bus 0.999. At 41.2 minutes the bus and train curves are both present, 0.00592 and 0.00155 per minute, and the posterior splits 0.793 to 0.207. The route that actually produced a time can still be the less probable one: the fifth fixed noise pair in the sampling programme drew train and landed at 41.17 minutes.">
    <Drawing mechanism="route-posterior" label="Weighted route densities with the posterior over routes at 30 and 41.2 minutes" width={720} height={360} narrow={{ width: 360, height: 470 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(5, 70, left, right);
        const top = 52, base = 210;
        const Y = scale(0, 0.07, base, top);
        const barTop = small ? 300 : 290;
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>{small ? 'weight × route density' : 'weight × route density (per minute)'}</text>
          {[0, 0.03, 0.06].map(v => <g key={v}>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={GRID} />
            <text x={left - 8} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          {ROUTES.map((r, k) => <path key={r} d={curvePath(x => TRUE_WEIGHTS[k] * normalPdf(x, TRUE_MEANS[k], TRUE_SDS[k]), 5, 70, X, Y)} fill="none" stroke={ROUTE_HUE[k]} strokeWidth="2.5" />)}
          {ROUTES.map((r, k) => <text key={r} x={X(TRUE_MEANS[k])} y={Y(TRUE_WEIGHTS[k] * normalPdf(TRUE_MEANS[k], TRUE_MEANS[k], TRUE_SDS[k])) - 8} textAnchor="middle" fill={ROUTE_HUE[k]}>{r}</text>)}
          {xs.map(x => <line key={x} x1={X(x)} x2={X(x)} y1={top + 20} y2={base} stroke={HELD} strokeWidth="1.5" strokeDasharray="4 4" />)}
          <MinutesAxis X={X} y={base} ticks={small ? [10, 30, 50, 70] : [10, 20, 30, 40, 50, 60, 70]} />
          {xs.map((x, i) => {
            const post = routePosterior(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS);
            const gx = small ? left : (i === 0 ? left : 390);
            const gy = small ? barTop + i * 90 : barTop;
            return <g key={x}>
              <text x={gx} y={gy - 10} fill={INK}>{`p(route | ${x} min)`}</text>
              {ROUTES.map((r, k) => {
                const bw = 72, bx = gx + k * (bw + 16);
                const w = Math.max(1, bw * post[k]);
                return <g key={r}>
                  <rect x={bx} y={gy} width={bw} height={22} fill="none" stroke={RULE} />
                  <rect x={bx} y={gy} width={w} height={22} fill={ROUTE_HUE[k]} />
                  <text x={bx} y={gy + 42} fill={INK}>{`${r} ${prob(post[k], 3)}`}</text>
                </g>;
              })}
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 10. A continuous hidden variable: traffic level z maps to minutes through a curve. */
export function GfContinuousLatent() {
  const g = z => 30 * Math.exp(0.3 * z);
  return <Figure id="continuous-latent" caption="Now the hidden variable is a traffic level z, a standard normal number drawn along the bottom. Each z sets a typical time 30 × exp(0.3z) (the curve), and the recorded time scatters 2 minutes either side of it (the band). The density of a recorded time, say 45 minutes (dashed line), adds up contributions from every z whose band reaches 45, each weighted by how probable that z is. Only z values near 1.35 contribute much, and such values are uncommon.">
    <Drawing mechanism="continuous-latent" label="Traffic level z on the horizontal axis mapped to commute minutes by a curve with a noise band" width={720} height={360} narrow={{ width: 360, height: 370 }}>
      {small => {
        const { left, right } = frame(small);
        const Z = scale(-3, 3, left, right);
        const top = 30, base = small ? 240 : 230;
        const M = scale(10, 70, base, top);
        const pz = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
        const P = scale(0, 0.4, base + 70, base + 20);
        let band = '';
        for (let i = 0; i <= 120; i += 1) { const z = -3 + i * 6 / 120; band += `${i ? 'L' : 'M'}${Z(z)} ${M(g(z) + 2)}`; }
        for (let i = 120; i >= 0; i -= 1) { const z = -3 + i * 6 / 120; band += `L${Z(z)} ${M(g(z) - 2)}`; }
        const zHit = Math.log(45 / 30) / 0.3;
        return <g>
          <text x={left - 8} y={18} fill={MUTED}>minutes</text>
          {[20, 40, 60].map(v => <g key={v}>
            <line x1={left} x2={right} y1={M(v)} y2={M(v)} stroke={GRID} />
            <text x={left - 8} y={M(v) + 5} textAnchor="end" fill={MUTED}>{v}</text>
          </g>)}
          <path d={`${band}Z`} fill={`${MODEL}33`} stroke="none" />
          <path d={curvePath(g, -3, 3, Z, M)} fill="none" stroke={MODEL} strokeWidth="2.5" />
          <line x1={left} x2={right} y1={M(45)} y2={M(45)} stroke={HELD} strokeWidth="1.5" strokeDasharray="5 4" />
          <text x={left + 6} y={M(45) - 8} fill={HELD}>time 45</text>
          <line x1={Z(zHit)} x2={Z(zHit)} y1={M(45)} y2={base + 70} stroke={VALUE} strokeWidth="1.5" strokeDasharray="3 3" />
          <path d={areaPath(pz, -3, 3, Z, P, base + 70)} fill={`${TRUTH}22`} stroke="none" />
          <path d={curvePath(pz, -3, 3, Z, P)} fill="none" stroke={TRUTH} strokeWidth="2" />
          <line x1={left} x2={right} y1={base + 70} y2={base + 70} stroke={RULE} />
          {[-3, -2, -1, 0, 1, 2, 3].filter(v => !small || v % 1 === 0).map(v => <text key={v} x={Z(v)} y={base + 90} textAnchor="middle" fill={MUTED}>{num(v)}</text>)}
          <text x={Z(zHit) + 8} y={base + 40} fill={VALUE}>z ≈ 1.35</text>
          <text x={right} y={base + 112} textAnchor="end" fill={MUTED}>traffic level z</text>
          <text x={right} y={base + 18} textAnchor="end" fill={TRUTH}>p(z)</text>
          <text x={left + 6} y={M(62)} textAnchor="start" fill={MODEL}>{small ? 'typical time' : '30 × exp(0.3z) ± 2 min'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 11. Monte Carlo estimates of p(x): 200 repeats at each sample size. */
export function GfMonteCarlo() {
  const mc = D.monteCarlo;
  const Ks = ['1', '10', '100', '1000'];
  return <Figure id="monte-carlo" caption={`Each dot is one Monte Carlo estimate of the density: draw K traffic levels from p(z), average p(x | z) over them. Two hundred repeats per K; the white line is the value from a fine grid over z, ${num(mc['30'].exact, 4)} per minute at 30 minutes and ${num(mc['60'].exact, 4)} at 60 minutes. Dots below 10⁻⁶ are drawn on the floor of the chart. At 30 minutes, 82% of the ten-draw estimates already land within a factor of two of the grid value; at 60 minutes, which needs a rare traffic level, 56% of the ten-draw estimates are essentially zero.`}>
    <Drawing mechanism="monte-carlo" label="Two hundred Monte Carlo density estimates for each number of draws, at 30 and 60 minutes" width={720} height={330} narrow={{ width: 360, height: 600 }}>
      {small => {
        const panels = ['30', '60'];
        const panelW = small ? 300 : 300, panelH = 220;
        return <g>
          {panels.map((x, pi) => {
            const ox = small ? 50 : 70 + pi * 340, oy = small ? 40 + pi * 290 : 40;
            const L = v => Math.log10(Math.max(v, 1e-6));
            const Y = scale(-6, -0.5, oy + panelH, oy);
            const X = i => ox + 30 + i * (panelW - 50) / 3;
            return <g key={x}>
              <text x={ox - 40} y={oy - 16} fill={INK}>{`time ${x} min`}</text>
              {[-6, -4, -2].map(v => <g key={v}>
                <line x1={ox} x2={ox + panelW - 10} y1={Y(v)} y2={Y(v)} stroke={GRID} />
                <text x={ox - 6} y={Y(v) + 5} textAnchor="end" fill={MUTED}>{`10${v === -6 ? '⁻⁶' : v === -4 ? '⁻⁴' : '⁻²'}`}</text>
              </g>)}
              <line x1={ox} x2={ox + panelW - 10} y1={Y(L(mc[x].exact))} y2={Y(L(mc[x].exact))} stroke={HELD} strokeWidth="2" />
              {Ks.map((k, i) => mc[x].estimates[k].map((e, j) => <circle key={`${k}-${j}`} cx={X(i) + ((j * 37) % 23 - 11) * 1.1} cy={Y(L(e))} r="2.2" fill={`${SAMPLE}aa`} />))}
              {Ks.map((k, i) => <text key={k} x={X(i)} y={oy + panelH + 22} textAnchor="middle" fill={MUTED}>{k}</text>)}
              <text x={ox + panelW - 10} y={oy + panelH + 44} textAnchor="end" fill={MUTED}>draws K per estimate</text>
            </g>;
          })}
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 12. Deeper: a scale-and-shift sampler also gives the density (change of variables). */
export function GfChangeOfVariables() {
  const phi = e => normalPdf(e, 0, 1);
  return <Figure id="change-of-variables" caption="The sampler x = 34 + 4ε maps the interval of ε from 0.5 to 0.75 (upper axis) onto 36 to 37 minutes (lower axis). Both shaded strips hold the same probability, 0.0819. The lower strip is four times wider, so to hold the same area it must be a quarter as tall: the density of x is the density of ε divided by 4, the stretch factor of the map.">
    <Drawing mechanism="change-of-variables" label="An interval of the noise variable mapped by x = 34 + 4ε onto a four times wider interval of minutes" width={720} height={360} narrow={{ width: 360, height: 360 }}>
      {small => {
        const { left, right } = frame(small);
        const E = scale(-3, 3, left, right);
        const X = scale(22, 46, left, right);
        const topBase = 140, botBase = 300;
        const YE = scale(0, 0.42, topBase, 30);
        const YX = scale(0, 0.42, botBase, botBase - 110);
        const px = x => phi((x - 34) / 4) / 4;
        return <g>
          <path d={areaPath(phi, 0.5, 0.75, E, YE, topBase, 40)} fill={`${SAMPLE}66`} stroke="none" />
          <path d={curvePath(phi, -3, 3, E, YE)} fill="none" stroke={TRUTH} strokeWidth="2.2" />
          <line x1={left} x2={right} y1={topBase} y2={topBase} stroke={RULE} />
          {[-2, 0, 2].map(v => <text key={v} x={E(v)} y={topBase + 20} textAnchor="middle" fill={MUTED}>{num(v)}</text>)}
          <text x={left} y={22} fill={MUTED}>{small ? 'noise ε: peak 0.399' : 'noise ε, standard normal: peak density 0.399'}</text>
          <path d={areaPath(px, 36, 37, X, YX, botBase, 40)} fill={`${ROUTE_HUE[1]}66`} stroke="none" />
          <path d={curvePath(px, 22, 46, X, YX)} fill="none" stroke={ROUTE_HUE[1]} strokeWidth="2.2" />
          <line x1={left} x2={right} y1={botBase} y2={botBase} stroke={RULE} />
          {[26, 34, 42].map(v => <text key={v} x={X(v)} y={botBase + 20} textAnchor="middle" fill={MUTED}>{v}</text>)}
          <text x={left} y={botBase - 110} fill={MUTED}>{small ? 'x = 34 + 4ε: peak 0.0997' : 'minutes x = 34 + 4ε: peak density 0.0997 per minute'}</text>
          <Arrow x1={E(0.5)} y1={topBase + 26} x2={X(36)} y2={botBase - 4} tone={SAMPLE} width={1.4} />
          <Arrow x1={E(0.75)} y1={topBase + 26} x2={X(37)} y2={botBase - 4} tone={SAMPLE} width={1.4} />
          <text x={right} y={botBase + 44} textAnchor="end" fill={MUTED}>{small ? 'both strips: 0.0819' : 'both shaded strips hold probability 0.0819'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 13. How fidelity and coverage are counted: k-nearest-neighbour balls in one dimension. */
const BALL_REAL = [10, 12, 13, 15, 30, 31, 33, 34];
const BALL_GEN = [11, 12, 12.5, 14, 15.5, 22, 23, 24];
export function GfKnnBalls() {
  const fc = fidelityCoverage(BALL_REAL, BALL_GEN, 2);
  const inReal = BALL_GEN.map(g => BALL_REAL.some((r, i) => Math.abs(g - r) <= fc.realRadius[i]));
  const inGen = BALL_REAL.map(r => BALL_GEN.some((g, i) => Math.abs(r - g) <= fc.generatedRadius[i]));
  return <Figure id="knn-balls" caption={`A small made-up example with k = 2. Upper row: each real time gets an interval reaching to its second-nearest real neighbour; together these intervals are the estimate of where real data lives. A generated sample counts towards fidelity if it falls inside one of them: ${inReal.filter(Boolean).length} of 8 do; the three near 23 minutes fall in the gap and get a rose ring. Lower row: the same with the roles swapped. A real time counts towards coverage if some generated sample's interval reaches it: ${inGen.filter(Boolean).length} of 8 do; the four real times in the 30s are missed, because no sample came near them.`}>
    <Drawing mechanism="knn-balls" label="Real and generated points with their nearest-neighbour intervals, used to count fidelity and coverage" width={720} height={300} narrow={{ width: 360, height: 300 }}>
      {small => {
        const { left, right } = frame(small);
        const X = scale(6, 38, left, right);
        const y1 = 70, y2 = 190;
        return <g>
          <text x={left - 30} y={24} fill={MUTED}>{small ? 'fidelity: inside a real interval?' : 'fidelity: does each generated sample fall inside a real interval?'}</text>
          {BALL_REAL.map((r, i) => <g key={`r${i}`}>
            <line x1={X(r - fc.realRadius[i])} x2={X(r + fc.realRadius[i])} y1={y1 + (i % 2) * 8} y2={y1 + (i % 2) * 8} stroke={HELD} strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
            <circle cx={X(r)} cy={y1 + (i % 2) * 8} r="4.5" fill={HELD} />
          </g>)}
          {BALL_GEN.map((g, i) => <g key={`g${i}`}>
            <circle cx={X(g)} cy={y1 + 32} r="5.5" fill={SAMPLE} />
            {!inReal[i] && <circle cx={X(g)} cy={y1 + 32} r="9" fill="none" stroke={MISS} strokeWidth="2" />}
          </g>)}
          <text x={left - 30} y={y2 - 46} fill={MUTED}>{small ? 'coverage: inside a sample interval?' : 'coverage: does each real time fall inside a generated interval?'}</text>
          {BALL_GEN.map((g, i) => <g key={`G${i}`}>
            <line x1={X(g - fc.generatedRadius[i])} x2={X(g + fc.generatedRadius[i])} y1={y2 + (i % 2) * 8} y2={y2 + (i % 2) * 8} stroke={SAMPLE} strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" />
            <circle cx={X(g)} cy={y2 + (i % 2) * 8} r="5" fill={SAMPLE} />
          </g>)}
          {BALL_REAL.map((r, i) => <g key={`R${i}`}>
            <circle cx={X(r)} cy={y2 + 32} r="4.5" fill={HELD} />
            {!inGen[i] && <circle cx={X(r)} cy={y2 + 32} r="9" fill="none" stroke={MISS} strokeWidth="2" />}
          </g>)}
          <MinutesAxis X={X} y={y2 + 52} ticks={small ? [10, 20, 30] : [10, 15, 20, 25, 30, 35]} label={null} />
          <text x={right} y={y2 + 98} textAnchor="end" fill={MUTED}>minutes (white real, violet generated)</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}
