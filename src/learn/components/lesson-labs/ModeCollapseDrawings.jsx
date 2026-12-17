import { CENTRES, fixedNoise, LOG4, mixtureSamples, NEAR, SD } from '../../data/modecollapse-model.js';
import { MC_DATA } from '../../data/modecollapse-data.js';
import { Arrow, COVER, DISC, Drawing, Figure, GRID, INK, MISS, MUTED, num, RULE, SAMPLE, scale, TRAIN, VALUE } from './ModeCollapseShared.jsx';

const ALL = [0, 1, 2, 3, 4, 5, 6, 7];
const REAL = mixtureSamples(fixedNoise(400, 5), ALL, SD);

/** Text with an optional subscript and superscript, e.g. θ with D below and k above. */
export function Sym({ x, y, base, sub, sup, fill = INK, anchor = 'middle', className }) {
  return <text x={x} y={y} textAnchor={anchor} fill={fill} className={className}>
    {base}
    {sub && <tspan dy="5" fontSize="13">{sub}</tspan>}
    {sup && <tspan dy={sub ? -14 : -7} dx={sub ? -7 : 0} fontSize="13">{sup}</tspan>}
  </text>;
}

/** The ring of eight modes on equal x and y scales. */
export function RingFrame({ cx, cy, half, extent = 2.7, children }) {
  const X = scale(-extent, extent, cx - half, cx + half);
  const Y = scale(-extent, extent, cy + half, cy - half);
  return <g>
    <circle cx={X(0)} cy={Y(0)} r={X(2) - X(0)} fill="none" stroke={RULE} strokeDasharray="3 6" />
    {children(X, Y)}
  </g>;
}

/* 1. The data and the counting rule: eight modes, and one mode seen up close. */
export function McRing() {
  const inside = [2.07, 0.06], outside = [2.18, 0.27];
  const gapIn = Math.hypot(inside[0] - 2, inside[1]), gapOut = Math.hypot(outside[0] - 2, outside[1]);
  return <Figure id="ring" caption={`The panel with the whole ring shows 400 points from it, 50 per mode on average, with the eight modes numbered 0 to 7 anticlockwise from the positive x axis. Each mode is a round Gaussian bump of standard deviation ${SD} around its centre on the dashed circle of radius 2. The other panel enlarges mode 0. The white ring is its good-sample disc of radius 3 × ${SD} = ${NEAR.toFixed(2)}: a generated point inside it, like the violet one ${num(gapIn, 2)} from the centre, counts as a good sample of mode 0; the one ${num(gapOut, 2)} from the centre does not count for any mode.`}>
    <Drawing mechanism="ring" label="Four hundred points from a ring of eight Gaussian modes, and mode 0 enlarged with its good-sample disc" width={720} height={380} narrow={{ width: 360, height: 700 }}>
      {small => {
        const ring = small ? { cx: 180, cy: 175, half: 165 } : { cx: 190, cy: 190, half: 175 };
        const zoom = small ? { cx: 180, cy: 535, half: 140 } : { cx: 545, cy: 190, half: 150 };
        const ZX = scale(1.65, 2.35, zoom.cx - zoom.half, zoom.cx + zoom.half);
        const ZY = scale(-0.35, 0.35, zoom.cy + zoom.half, zoom.cy - zoom.half);
        return <g>
          <RingFrame {...ring}>
            {(X, Y) => <g>
              {REAL.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="2.2" fill={TRAIN} />)}
              {CENTRES.map(([x, y], i) => {
                const lx = X(x * 1.25), ly = Y(y * 1.25) + 5;
                return <text key={i} x={lx} y={ly} textAnchor="middle" fill={INK}>{i}</text>;
              })}
              <rect x={X(1.65)} y={Y(0.35)} width={X(2.35) - X(1.65)} height={Y(-0.35) - Y(0.35)} fill="none" stroke={MUTED} strokeDasharray="4 4" />
            </g>}
          </RingFrame>
          <text x={zoom.cx - zoom.half} y={zoom.cy - zoom.half - 12} fill={MUTED}>mode 0 enlarged</text>
          <rect x={zoom.cx - zoom.half} y={zoom.cy - zoom.half} width={2 * zoom.half} height={2 * zoom.half} fill="none" stroke={GRID} />
          {REAL.filter(([x, y]) => x > 1.65 && x < 2.35 && Math.abs(y) < 0.35).map(([x, y], i) => <circle key={i} cx={ZX(x)} cy={ZY(y)} r="3" fill={TRAIN} />)}
          <circle cx={ZX(2)} cy={ZY(0)} r={ZX(2 + NEAR) - ZX(2)} fill="none" stroke={INK} strokeWidth="2" />
          <line x1={ZX(2)} y1={ZY(0)} x2={ZX(2 + NEAR)} y2={ZY(0)} stroke={INK} strokeWidth="1.5" />
          <text x={ZX(2 + NEAR) + 6} y={ZY(0) + 5} fill={INK}>{NEAR.toFixed(2)}</text>
          <circle cx={ZX(inside[0])} cy={ZY(inside[1])} r="6" fill={SAMPLE} stroke="#121318" strokeWidth="1.5" />
          <circle cx={ZX(outside[0])} cy={ZY(outside[1])} r="6" fill={SAMPLE} stroke="#121318" strokeWidth="1.5" />
          <text x={ZX(outside[0]) - 12} y={ZY(outside[1]) + 5} textAnchor="end" fill={SAMPLE}>not good</text>
          <text x={zoom.cx - zoom.half + 10} y={zoom.cy + zoom.half - 14} fill={SAMPLE}>violet: generated points</text>
          <text x={zoom.cx - zoom.half + 10} y={zoom.cy - zoom.half + 24} fill={INK}>good-sample disc</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/** A parameter node: a circle with a symbol. */
function Node({ x, y, r = 22, tone, children }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill="#121318" stroke={tone} strokeWidth="2" />
    {children}
  </g>;
}

/* 2. Unrolling: the generator's gradient passes through K look-ahead discriminator steps. */
export function McUnroll() {
  return <Figure id="unroll" caption={<>{'Each panel is one generator update. Violet lines run forwards: the generator’s weights θ'}<sub>{'G'}</sub>{' make samples, and the samples feed every discriminator step and the generator’s loss. Dashed amber lines carry the generator’s gradient backwards. In the upper panel (unrolled, here with K = 3) the gradient reaches the samples once directly from the loss and once through each look-ahead step, which says how the discriminator would move if the samples moved. In the lower panel (plain training, with or without extra discriminator steps) the discriminator’s weights are fixed numbers during the generator update, so only the direct path exists. The look-ahead steps are thrown away after the update; the real discriminator still takes one ordinary step.'}</>}>
    <Drawing mechanism="unroll" label="Computation graphs of an unrolled generator update and a plain generator update, with forward and gradient paths" width={720} height={430} narrow={{ width: 360, height: 470 }}>
      {small => {
        const r = small ? 18 : 22;
        const xs = small ? [118, 176, 234, 292] : [250, 360, 470, 580];
        const gX = small ? 24 : 44, boxX = small ? 50 : 82, boxW = small ? 62 : 92;
        const lossX = small ? 352 : 690;
        const panel = (y0, unrolled) => {
          const busY = y0 + 100, gradY = y0 + 120, last = xs[3];
          const mids = unrolled ? xs.slice(0, 3).map((x, k) => (x + xs[k + 1]) / 2) : [];
          return <g>
            {unrolled
              ? xs.map((x, k) => <g key={k}>
                <circle cx={x} cy={y0} r={r} fill="#121318" stroke={DISC} strokeWidth="2" />
                <Sym x={x} y={y0 + 5} base="θ" sub="D" sup={String(k)} fill={DISC} />
                {k < 3 && <Arrow x1={x + r + 2} y1={y0} x2={xs[k + 1] - r - 3} y2={y0} tone={DISC} />}
              </g>)
              : <g>
                <circle cx={last} cy={y0} r={r} fill="#121318" stroke={DISC} strokeWidth="2" />
                <Sym x={last} y={y0 + 5} base="θ" sub="D" fill={DISC} />
              </g>}
            <Arrow x1={last + r + 2} y1={y0} x2={lossX - (small ? 40 : 66)} y2={y0} tone={INK} />
            <text x={lossX} y={y0 + 5} textAnchor="end" fill={INK}>{small ? 'loss' : 'G loss'}</text>
            <circle cx={gX} cy={busY} r={r} fill="#121318" stroke={SAMPLE} strokeWidth="2" />
            <Sym x={gX} y={busY + 5} base="θ" sub="G" fill={SAMPLE} />
            <Arrow x1={gX + r + 2} y1={busY} x2={boxX - 3} y2={busY} tone={SAMPLE} head={7} />
            <rect x={boxX} y={busY - 16} width={boxW} height={32} rx="6" fill="#121318" stroke={SAMPLE} strokeWidth="1.5" />
            <text x={boxX + boxW / 2} y={busY + 5} textAnchor="middle" fill={SAMPLE}>samples</text>
            <line x1={boxX + boxW} y1={busY} x2={last} y2={busY} stroke={SAMPLE} strokeWidth="1.5" />
            <Arrow x1={last} y1={busY} x2={last} y2={y0 + r + 3} tone={SAMPLE} width={1.5} head={7} />
            {mids.map(m => <Arrow key={m} x1={m - 6} y1={busY} x2={m - 6} y2={y0 + 6} tone={SAMPLE} width={1.5} head={7} />)}
            <path d={`M${last + 10} ${y0 + r + 2} L${last + 10} ${gradY} L${boxX + boxW / 2} ${gradY} L${boxX + boxW / 2} ${busY + 19}`} stroke={VALUE} strokeWidth="1.8" strokeDasharray="5 4" fill="none" />
            {mids.map(m => <line key={m} x1={m + 6} y1={y0 + 6} x2={m + 6} y2={gradY} stroke={VALUE} strokeWidth="1.8" strokeDasharray="5 4" />)}
            <path d={`M${boxX} ${busY + 10} L${gX + r + 4} ${busY + 10}`} stroke={VALUE} strokeWidth="1.8" strokeDasharray="5 4" fill="none" />
          </g>;
        };
        const t1 = small ? 70 : 76, t2 = small ? 300 : 280;
        return <g>
          <text x={small ? 8 : 20} y={small ? 22 : 24} fill={INK} className="mc-strong">{small ? 'unrolled, K = 3' : 'unrolled generator step, K = 3 look-ahead steps'}</text>
          {!small && <text x={xs[0]} y={t1 - r - 12} textAnchor="middle" fill={MUTED}>now</text>}
          {!small && <text x={xs[3]} y={t1 - r - 12} textAnchor="middle" fill={MUTED}>3 steps ahead</text>}
          {panel(t1, true)}
          <text x={small ? 8 : 20} y={t2 - (small ? 44 : 48)} fill={INK} className="mc-strong">{small ? 'plain' : 'plain generator step: D held fixed'}</text>
          {panel(t2, false)}
          <text x={small ? 8 : 20} y={small ? 462 : 420} fill={VALUE}>{small ? 'dashed: gradient' : 'dashed amber: the generator’s gradient; violet: forward'}</text>
        </g>;
      }}
    </Drawing>
  </Figure>;
}

/* 3. Minibatch features: how close each sample's projected features are to the rest of its batch. */
function closeness(points, proj) {
  const m = points.map(([x, y]) => proj.map(row => row.map(([a, b]) => a * x + b * y)));
  return m.map((mi, i) => mi.map((rowI, b) => m.reduce((s, mj, j) => (j === i ? s : s + Math.exp(-rowI.reduce((t, v, c) => t + Math.abs(v - mj[b][c]), 0))), 0)));
}
const PROJ = [[[1.1, -0.4], [0.3, 0.9], [-0.7, 0.5]], [[0.2, 1.2], [-0.9, -0.3], [0.6, 0.6]]];
const REAL_BATCH = [[2, 0], [0, 2], [-1.41, -1.41], [1.41, -1.41]];
const FAKE_BATCH = [[1.43, 1.39], [1.4, 1.43], [1.45, 1.42], [1.41, 1.38]];

export function McMinibatch() {
  const project = pts => pts.map(([x, y]) => PROJ.map(row => row.map(([a, b]) => a * x + b * y)));
  const cell = v => (v >= 0 ? `rgba(255, 194, 102, ${Math.min(1, Math.abs(v) / 3) * 0.9 + 0.08})` : `rgba(109, 174, 255, ${Math.min(1, Math.abs(v) / 3) * 0.9 + 0.08})`);
  const panel = (title, pts, tone, ox, oy) => {
    const m = project(pts), c = closeness(pts, PROJ);
    const X = scale(-2.6, 2.6, ox, ox + 96), Y = scale(-2.6, 2.6, oy + 96, oy);
    const gx = ox + 112, bx = ox + 212;
    return <g>
      <text x={ox} y={oy - 16} fill={INK} className="mc-strong">{title}</text>
      <rect x={ox} y={oy} width="96" height="96" fill="none" stroke={GRID} />
      <circle cx={X(0)} cy={Y(0)} r={X(2) - X(0)} fill="none" stroke={RULE} strokeDasharray="3 5" />
      {pts.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="4.5" fill={tone} stroke="#121318" strokeWidth="1" />)}
      <text x={gx} y={oy - 16} fill={MUTED}>M</text>
      <text x={bx} y={oy - 16} fill={MUTED}>closeness</text>
      {m.map((mi, i) => {
        const y = oy + i * 30;
        return <g key={i}>
          <text x={gx - 8} y={y + 18} textAnchor="end" fill={tone}>{i + 1}</text>
          {mi.map((row, b) => row.map((v, k) => <rect key={`${b}-${k}`} x={gx + k * 15 + b * 52} y={y + 4} width="14" height="20" fill={cell(v)} stroke="#121318" strokeWidth="1" />))}
          {c[i].map((v, b) => <rect key={b} x={bx} y={y + 4 + b * 11} width={Math.max(1, 24 * v)} height="9" fill={tone} />)}
          <text x={bx + 78} y={y + 18} fill={tone}>{num(Math.max(...c[i]), 2)}</text>
        </g>;
      })}
      <text x={gx} y={oy + 136} fill={MUTED}>kernel 1, 2</text>
      <text x={bx} y={oy + 136} fill={MUTED}>bars: 0 to 3</text>
    </g>;
  };
  return <Figure id="minibatch" caption={<>{'Two batches of four points go through the same minibatch layer. Each point’s features (here simply its x and y) are multiplied by a fixed tensor T into a matrix M with two kernels of three numbers each, drawn as two groups of three cells: amber for positive values, blue for negative, stronger for larger. For each kernel the layer adds up exp(−L1 distance) between this point’s kernel and the same kernel of the other three points; the two bars show those sums and the number is the larger. The four real points, spread around the ring, have M matrices that differ, and every closeness is below 0.2. The four collapsed fakes have nearly identical M matrices and closeness near 3, the most three neighbours can give. The discriminator receives these numbers beside each point’s own features, so a batch of near-identical samples is easy to call fake even when each sample alone looks real.'}</>}>
    <Drawing mechanism="minibatch" label="A spread real batch and a collapsed fake batch: each sample's projected matrix and the closeness it gets from Salimans' minibatch layer" width={720} height={270} narrow={{ width: 360, height: 520 }}>
      {small => <g>
        {panel('real batch', REAL_BATCH, TRAIN, small ? 10 : 20, 56)}
        {panel('collapsed fakes', FAKE_BATCH, SAMPLE, small ? 10 : 400, small ? 316 : 56)}
      </g>}
    </Drawing>
  </Figure>;
}

/* 4. Spectral normalisation: W stretches the unit circle into an ellipse; dividing by sigma shrinks it to touch the circle. */
const W = [[1.6, 0.6], [0.3, 0.9]];
function sigmaMax(m) {
  const [[a, b], [c, d]] = m;
  const s1 = a * a + c * c, s2 = b * b + d * d, s12 = a * b + c * d;
  return Math.sqrt((s1 + s2) / 2 + Math.sqrt(((s1 - s2) / 2) ** 2 + s12 * s12));
}
export const SPECTRAL_EXAMPLE = { W, sigma: sigmaMax(W) };

export function McSpectral() {
  const sigma = sigmaMax(W);
  // the input direction stretched most is the top eigenvector of WᵀW; W maps it to the longest semi-axis
  const [[a, b], [c, d]] = W, p = a * a + c * c, q = a * b + c * d;
  const lam = sigma * sigma, vx = q, vy = lam - p, vn = Math.hypot(vx, vy);
  const top = [(a * vx + b * vy) / vn, (c * vx + d * vy) / vn];
  const ellipse = (m, s, X, Y) => Array.from({ length: 121 }, (_, i) => {
    const t = 2 * Math.PI * i / 120, x = Math.cos(t), y = Math.sin(t);
    return `${i ? 'L' : 'M'}${X((m[0][0] * x + m[0][1] * y) / s).toFixed(1)} ${Y((m[1][0] * x + m[1][1] * y) / s).toFixed(1)}`;
  }).join('') + 'Z';
  const panel = (title, s, ox, oy, note) => {
    const X = scale(-2, 2, ox, ox + 230), Y = scale(-2, 2, oy + 230, oy);
    return <g>
      <text x={ox} y={oy - 14} fill={INK} className="mc-strong">{title}</text>
      <line x1={X(-2)} x2={X(2)} y1={Y(0)} y2={Y(0)} stroke={GRID} />
      <line x1={X(0)} x2={X(0)} y1={Y(-2)} y2={Y(2)} stroke={GRID} />
      <circle cx={X(0)} cy={Y(0)} r={X(1) - X(0)} fill="none" stroke={INK} strokeDasharray="4 4" />
      <path d={ellipse(W, s, X, Y)} fill={`${DISC}22`} stroke={DISC} strokeWidth="2" />
      <Arrow x1={X(0)} y1={Y(0)} x2={X(top[0] / s)} y2={Y(top[1] / s)} tone={VALUE} width={2} />
      <text x={X(top[0] / s) + 8} y={Y(top[1] / s) - 10} fill={VALUE}>{s === 1 ? `σ = ${num(sigma, 3)}` : 'length 1'}</text>
      <text x={ox} y={oy + 256} fill={DISC}>{note}</text>
    </g>;
  };
  return <Figure id="spectral" caption={`The matrix W = [[1.6, 0.6], [0.3, 0.9]] sends the dashed unit circle (every input of length 1) to the cyan ellipse. Its longest semi-axis is the largest stretch, the spectral norm σ(W) = ${num(sigma, 3)}. Dividing W by σ(W) shrinks the ellipse until its longest semi-axis has length 1, so it touches the circle and no input direction is stretched. A layer normalised this way cannot change its output faster than its input changes; stacking such layers with ReLU between them bounds the whole discriminator the same way.`}>
    <Drawing mechanism="spectral" label="The unit circle mapped by a 2 by 2 matrix to an ellipse, before and after dividing by its spectral norm" width={720} height={330} narrow={{ width: 360, height: 640 }}>
      {small => <g>
        {panel('W stretches by up to σ(W)', 1, small ? 65 : 70, 50, `longest stretch ${num(sigma, 3)}`)}
        {panel('W / σ(W)', sigma, small ? 65 : 420, small ? 365 : 50, 'longest stretch 1')}
      </g>}
    </Drawing>
  </Figure>;
}

/* 5. Diagnosis: the losses of a collapsed run and a healthy run, against their coverage. */
export function McDiagnosis() {
  const plain = MC_DATA.replay.plain, r1 = MC_DATA.replay.r1;
  const series = [[plain, MISS, 'plain, seed 0', '6 4'], [r1, VALUE, 'R1, seed 1', undefined]];
  return <Figure id="diagnosis" caption={<>{'Both saved runs, every 250 steps. Upper panel: the discriminator loss (each value is the average over the 250 steps before it) sits within 0.02 of log 4 = 1.386 in both runs from the first checkpoint on, and the generator loss within 0.03 of log 2 = 0.693, the values of a discriminator that says 1/2 to everything. Lower panel: modes covered. The plain run never covers more than one mode at a time, while the R1 run covers all eight from step 1250 on, with a few dips. Nothing in the upper panel separates the two runs.'}</>}>
    <Drawing mechanism="diagnosis" label="Discriminator and generator losses of a collapsed and a healthy run, and the modes each covers, over 6000 steps" width={720} height={470} narrow={{ width: 360, height: 500 }}>
      {small => {
        const left = small ? 52 : 70, right = small ? 345 : 700;
        const T = scale(0, 6000, left, right);
        const L = scale(0.6, 1.5, small ? 200 : 190, 40);
        const top2 = small ? 300 : 280, base2 = small ? 430 : 410;
        const V = scale(0, 8, base2, top2);
        const path = (vals, Y) => vals.map((v, i) => (v === null ? null : `${T(i * 250).toFixed(1)},${Y(v).toFixed(1)}`)).filter(Boolean).join(' ');
        return <g>
          <text x={left - 8} y={22} fill={MUTED}>{small ? 'losses' : 'losses (average over the previous 250 steps)'}</text>
          {[[LOG4, 'log 4'], [Math.log(2), 'log 2']].map(([v, t]) => <g key={t}>
            <line x1={left} x2={right} y1={L(v)} y2={L(v)} stroke={RULE} strokeDasharray="4 5" />
            <text x={left - 8} y={L(v) + 5} textAnchor="end" fill={MUTED}>{t}</text>
          </g>)}
          {series.map(([run, tone, , dash]) => <g key={tone}>
            <polyline points={path(run.lossD, L)} fill="none" stroke={tone} strokeWidth="2" strokeDasharray={dash} />
            <polyline points={path(run.lossG, L)} fill="none" stroke={tone} strokeWidth="2" strokeDasharray={dash} />
          </g>)}
          <text x={right} y={L(LOG4) - 12} textAnchor="end" fill={INK}>D loss</text>
          <text x={right} y={L(Math.log(2)) + 24} textAnchor="end" fill={INK}>G loss</text>
          <text x={left - 8} y={top2 - 22} fill={MUTED}>modes covered</text>
          {[0, 4, 8].map(v => <g key={v}><line x1={left} x2={right} y1={V(v)} y2={V(v)} stroke={GRID} /><text x={left - 8} y={V(v) + 5} textAnchor="end" fill={MUTED}>{v}</text></g>)}
          {series.map(([run, tone, , dash]) => <polyline key={tone} points={path(run.covered, V)} fill="none" stroke={tone} strokeWidth="2.2" strokeDasharray={dash} />)}
          {[0, 2000, 4000, 6000].map(v => <text key={v} x={T(v)} y={base2 + 22} textAnchor={v === 0 ? 'start' : v === 6000 ? 'end' : 'middle'} fill={MUTED}>{v}</text>)}
          <text x={right} y={base2 + 46} textAnchor="end" fill={MUTED}>training step</text>
        </g>;
      }}
    </Drawing>
    <p className="mc-key">
      <span style={{ color: MISS }}><i className="mc-key-dash" />plain, seed 0</span>
      <span style={{ color: VALUE }}><i className="mc-key-bar" style={{ background: VALUE }} />R1, seed 1</span>
    </p>
  </Figure>;
}

export { ALL, REAL, COVER, MISS };
