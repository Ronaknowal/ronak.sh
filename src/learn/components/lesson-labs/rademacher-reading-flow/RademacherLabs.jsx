import { useState } from 'react';
import { Investigation } from '../LessonInvestigation.jsx';
import {
  Arrow, Axes, Canvas, Choice, Key, Label, NumberSlider, SignCell, SignToggles, clampX, exact, ink, niceTicks, round,
  signGlyph, signShort, textWidth,
} from './RademacherKit.jsx';
import { TERM_INK } from './RademacherFigures.jsx';
import {
  empiricalComplexity, featureEnergy, linearComplexity, mapFeatures, marginBound, marginHistogram, rampLoss,
  thresholdRows,
} from '../../../data/rademacher-models.js';
import {
  experimentSettings, fittedModels, observations, recordedFixtures, representation, roles,
} from '../../../data/rademacher-data.js';

/* Live investigations for the Rademacher-complexity lesson. Each one is a
 * drawing, one to three controls directly under it, and a live sentence. */

const THREE = [-1, 0, 1];
const signsText = pattern => pattern.map(signShort).join('');

/** A prediction cell: violet outline for a member of the class, amber when it
 * belongs to the current best (or current) row. */
function PredCell({ x, y, size, value, fs, focus = false }) {
  return <g>
    <rect x={x} y={y} width={size} height={size} rx={3} fill={ink.cell}
      stroke={focus ? ink.amber : ink.violet} strokeWidth={focus ? 2.4 : 1.5} />
    <Label x={x + size / 2} y={y + size / 2 + 0.35 * fs} anchor="middle" fill={focus ? ink.amber : ink.violet}>{signShort(value)}</Label>
  </g>;
}

/* ============================================================ §1 · one cutoff, four rows */

const CUT_ROWS = [
  { row: [1, 1, 1], range: 't ≤ −1', test: t => t <= -1 },
  { row: [-1, 1, 1], range: '−1 < t ≤ 0', test: t => t > -1 && t <= 0 },
  { row: [-1, -1, 1], range: '0 < t ≤ 1', test: t => t > 0 && t <= 1 },
  { row: [-1, -1, -1], range: 't > 1', test: t => t > 1 },
];

export function ThresholdLab() {
  const [cutoff, setCutoff] = useState(0.4);
  const current = THREE.map(value => (value >= cutoff ? 1 : -1));
  const active = CUT_ROWS.findIndex(entry => entry.test(cutoff));
  const describe = `A number line from −2 to 2 with inputs at −1, 0 and 1 and a cutoff at ${round(cutoff, 2)}. Each input at or above the cutoff is predicted +1, each below it −1, giving the row (${current.map(signGlyph).join(', ')}). Below, the four rows any cutoff can produce, with the cutoff ranges that give them; row ${active + 1} is highlighted.`;
  return <Investigation id="threshold-restriction" kicker="Investigation" title="Slide the cutoff; count the distinct rows">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const s = cutShape(W, fs);
      return s.yRows + 4 * s.rowH + 0.6 * fs;
    }}>{({ width: W, fs }) => {
      const s = cutShape(W, fs);
      const sx = value => s.left + (s.right - s.left) * (value + 2) / 4;
      const yL = s.yLine;
      const cx = sx(cutoff);
      const cutText = `cutoff t = ${round(cutoff, 2)}`;
      return <>
        {THREE.map((value, k) => <Label key={k} x={sx(value)} y={yL - 1.1 * fs} anchor="middle"
          fill={current[k] > 0 ? ink.blue : ink.rose}>{signGlyph(current[k])}</Label>)}
        <Axes box={{ left: s.left, right: s.right, top: yL, bottom: yL }} sx={sx} sy={() => yL} xTicks={[-2, -1, 0, 1, 2]} fs={fs} width={W} />
        {THREE.map(value => <circle key={value} cx={sx(value)} cy={yL} r={6} fill={ink.light} stroke={ink.ground} strokeWidth={1.5} />)}
        <line x1={cx} x2={cx} y1={yL - 0.7 * fs} y2={yL + 0.5 * fs} stroke={ink.amber} strokeWidth={3} />
        <Label x={clampX(cx, textWidth(cutText, fs), W)} y={yL + 3.1 * fs} anchor="middle" fill={ink.amber}>{cutText}</Label>
        <Label x={2} y={s.yRows - 0.5 * fs} fill={ink.muted}>the only rows any cutoff can give</Label>
        {CUT_ROWS.map((entry, r) => {
          const y = s.yRows + r * s.rowH + (s.inline ? 0 : 1.2 * fs);
          const focus = r === active;
          return <g key={r}>
            {entry.row.map((value, k) => <PredCell key={k} x={sx(THREE[k]) - s.cs / 2} y={y} size={s.cs} value={value} fs={fs} focus={focus} />)}
            <Label x={s.inline ? sx(1) + s.cs / 2 + 0.6 * fs : sx(-1) - s.cs / 2} y={s.inline ? y + s.cs / 2 + 0.35 * fs : y - 0.3 * fs}
              fill={focus ? ink.amber : ink.neutral}>{entry.range}</Label>
          </g>;
        })}
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <NumberSlider label="Cutoff t" value={cutoff} min={-2} max={2} step={0.05} decimals={2} onChange={setCutoff} />
    </div>
    <p className="rad-readout" aria-live="polite">The cutoff {round(cutoff, 2)} predicts ({current.map(signGlyph).join(', ')}).
      Every cutoff with {CUT_ROWS[active].range} gives this same row, so moving t inside that range changes nothing on
      this sample.</p>
  </Investigation>;
}

function cutShape(W, fs) {
  const left = 0.8 * fs;
  const right = W - 0.8 * fs;
  const spacing = (right - left) / 4;
  const cs = Math.min(2 * fs, spacing * 0.8);
  const labelW = textWidth('−1 < t ≤ 0', fs);
  const inline = left + 3 * spacing + cs / 2 + 0.6 * fs + labelW <= W;
  const rowH = inline ? cs * 1.2 : cs + 1.5 * fs;
  return { left, right, cs, inline, rowH, yLine: 2.2 * fs, yRows: 2.2 * fs + 5.4 * fs };
}

/* ============================================================ §1 · best row per pattern */

const BEST_ROWS = thresholdRows(THREE);
const BEST_MODEL = empiricalComplexity(BEST_ROWS);

export function BestResponseLab() {
  const [signs, setSigns] = useState([1, -1, 1]);
  const n = signs.length;
  const scores = BEST_ROWS.map(row => row.reduce((sum, value, k) => sum + value * signs[k], 0) / n);
  const best = Math.max(...scores);
  const winners = scores.map((score, r) => (Math.abs(score - best) < 1e-12 ? r : -1)).filter(r => r >= 0);
  const patternIndex = BEST_MODEL.patterns.findIndex(p => p.every((value, k) => value === signs[k]));
  const describe = `Sign pattern σ = (${signs.map(signGlyph).join(', ')}). The four threshold rows score ${scores.map(exact).join(', ')}; the best is ${exact(best)}, reached by ${winners.map(r => `(${BEST_ROWS[r].map(signGlyph).join(', ')})`).join(' and ')}. Below, the best score for each of the eight patterns, averaging ${exact(BEST_MODEL.complexity)}.`;
  return <Investigation id="best-response" kicker="Investigation" title="Flip one sign and watch the best row change">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => {
      const s = bestShape(W, fs);
      return s.yBars + s.barH + 3.2 * fs;
    }}>{({ width: W, fs }) => {
      const s = bestShape(W, fs);
      const cellX = k => s.gutter + k * s.cs * 1.15;
      const valueX = s.gutter + 3 * s.cs * 1.15 + 0.6 * fs;
      const barW = (W - 4) / 8;
      const barY = value => s.yBars + s.barH * (1 - value);
      return <>
        <Label x={0} y={s.cs / 2 + 0.35 * fs} fill={ink.light}>σ</Label>
        {signs.map((value, k) => <SignCell key={k} x={cellX(k)} y={0} size={s.cs} value={value} fs={fs} />)}
        {BEST_ROWS.map((row, r) => {
          const y = s.cs + 1.2 * fs + r * s.cs * 1.2;
          const focus = winners.includes(r);
          return <g key={r}>
            <Label x={0} y={y + s.cs / 2 + 0.35 * fs} fill={ink.muted}>h{'₁₂₃₄'[r]}</Label>
            {row.map((value, k) => <PredCell key={k} x={cellX(k)} y={y} size={s.cs} value={value} fs={fs} focus={focus} />)}
            <Label x={valueX} y={y + s.cs / 2 + 0.35 * fs} fill={focus ? ink.amber : ink.neutral}>
              {focus ? `${exact(scores[r])} best` : exact(scores[r])}</Label>
          </g>;
        })}
        <Label x={0} y={s.yBars - 3.7 * fs} fill={ink.light}>best score for each pattern</Label>
        <Label x={0} y={s.yBars - 2.2 * fs} fill={ink.amber}>their average = {exact(BEST_MODEL.complexity)} (dashed)</Label>
        {BEST_MODEL.patterns.map((pattern, k) => {
          const value = BEST_MODEL.maxima[k];
          const focus = k === patternIndex;
          const x = 2 + k * barW;
          return <g key={k}>
            <rect x={x + barW * 0.2} y={barY(value)} width={barW * 0.6} height={s.yBars + s.barH - barY(value)}
              fill={focus ? ink.amber : ink.violetFaint} stroke={focus ? ink.amber : ink.violet} strokeWidth={1.2} />
            <Label x={x + barW / 2} y={s.yBars + s.barH + 1.2 * fs} anchor="middle" fill={focus ? ink.amber : ink.neutral}>{signsText(pattern)}</Label>
            <Label x={x + barW / 2} y={barY(value) - 0.4 * fs} anchor="middle" fill={focus ? ink.amber : ink.neutral}>{exact(value)}</Label>
          </g>;
        })}
        <line x1={2} x2={W - 2} y1={barY(BEST_MODEL.complexity)} y2={barY(BEST_MODEL.complexity)} stroke={ink.amber} strokeWidth={1.6} strokeDasharray="6 4" />
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <SignToggles label="Flip a sign" signs={signs} onChange={setSigns} names={['σ₁', 'σ₂', 'σ₃']} />
    </div>
    <p className="rad-readout" aria-live="polite">For σ = ({signs.map(signGlyph).join(', ')}) the best threshold
      {winners.length > 1 ? ' rows tie at' : ' row scores'} {exact(best)}
      {best < 1 ? ': no threshold row matches this pattern exactly.' : ': this pattern is itself a threshold row.'} That
      is one of the eight bars; the dashed line is their average, {exact(BEST_MODEL.complexity)}.</p>
  </Investigation>;
}

function bestShape(W, fs) {
  const gutter = textWidth('h₄', fs) + 8;
  const cs = Math.min(2.1 * fs, (W - gutter - textWidth('−1/3 best', fs) - fs) / 3.45);
  const barH = 5.2 * fs;
  const yBars = cs + 1.2 * fs + 4 * cs * 1.2 + 5.9 * fs;
  return { gutter, cs, barH, yBars };
}

/* ============================================================ §4 · ghost-sample pair swap */

const GHOST = [{ ghost: 0.7, sample: 0.2 }, { ghost: 0.4, sample: 0.9 }, { ghost: 0.8, sample: 0.1 }];

export function GhostSwapLab() {
  const [signs, setSigns] = useState([1, 1, 1]);
  const pairs = GHOST.map((pair, k) => (signs[k] > 0
    ? { top: pair.ghost, bottom: pair.sample, swapped: false }
    : { top: pair.sample, bottom: pair.ghost, swapped: true }));
  const differences = pairs.map(pair => pair.top - pair.bottom);
  const total = differences.reduce((a, b) => a + b, 0);
  const describe = `Three pairs. Top lane: ${pairs.map(p => round(p.top, 1)).join(', ')}; bottom lane: ${pairs.map(p => round(p.bottom, 1)).join(', ')}. Swapped pairs: ${signs.map((s, k) => (s < 0 ? k + 1 : null)).filter(Boolean).join(', ') || 'none'}. Differences top minus bottom: ${differences.map(d => round(d, 1)).join(', ')}, sum ${round(total, 1)}.`;
  return <Investigation id="ghost-swap" kicker="Investigation" title="Swap a pair between the sample and the ghost sample">
    <Canvas label={describe} maxWidth={560} height={(W, fs) => 2 * ghostCell(W, fs) + 6.6 * fs}>{({ width: W, fs }) => {
      const cs = ghostCell(W, fs);
      const gutter = textWidth('S′ lane', fs) + 10;
      const step = (W - gutter) / 3;
      const cx = k => gutter + k * step + (step - cs) / 2;
      const yTop = 0.4 * fs;
      const yBottom = yTop + cs + 1.2 * fs;
      const yDiff = yBottom + cs + 1.6 * fs;
      return <>
        <Label x={0} y={yTop + cs / 2 + 0.35 * fs} fill={ink.light}>S′ lane</Label>
        <Label x={0} y={yBottom + cs / 2 + 0.35 * fs} fill={ink.light}>S lane</Label>
        <Label x={0} y={yDiff} fill={ink.muted}>top − bottom</Label>
        {pairs.map((pair, k) => <g key={k}>
          {[[yTop, pair.top], [yBottom, pair.bottom]].map(([y, value]) => <g key={y}>
            <rect x={cx(k)} y={y} width={cs} height={cs} rx={3} fill={ink.cell} stroke={pair.swapped ? ink.amber : ink.light}
              strokeWidth={pair.swapped ? 2.4 : 1.4} />
            <Label x={cx(k) + cs / 2} y={y + cs / 2 + 0.35 * fs} anchor="middle" fill={pair.swapped ? ink.amber : ink.light}>{round(value, 1)}</Label>
          </g>)}
          <Label x={cx(k) + cs / 2} y={yDiff + 1.3 * fs} anchor="middle" fill={differences[k] >= 0 ? ink.blue : ink.rose}>
            {differences[k] >= 0 ? '+' : ''}{round(differences[k], 1)}</Label>
        </g>)}
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <SignToggles label="Swap signs (−1 swaps that pair)" signs={signs} onChange={setSigns} names={['σ₁', 'σ₂', 'σ₃']} />
    </div>
    <p className="rad-readout" aria-live="polite">The differences are {differences.map(d => `${d >= 0 ? '+' : ''}${round(d, 1)}`).join(', ')},
      summing to {round(total, 1)}. Swapping pair i multiplies its difference by σ<sub>i</sub> = −1; it does not change
      which two numbers were drawn, only which lane holds them.</p>
  </Investigation>;
}

const ghostCell = (W, fs) => Math.min(2.6 * fs, (W - textWidth('S′ lane', fs) - 10) / 3 * 0.7);

/* ============================================================ §5 · the ball and the signed sum */

export function BallLab() {
  const [angle, setAngle] = useState(60);
  const [signs, setSigns] = useState([1, 1]);
  const theta = (angle * Math.PI) / 180;
  const x2 = [Number(Math.cos(theta).toFixed(12)), Number(Math.sin(theta).toFixed(12))];
  const vectors = [[1, 0], x2];
  const v = [signs[0] * 1 + signs[1] * x2[0], signs[1] * x2[1]];
  const length = Math.hypot(v[0], v[1]);
  const zero = length < 1e-9;
  const model = linearComplexity(vectors, 1);
  const describe = `The unit ball, x₁ = (1, 0) and x₂ at ${angle} degrees, signs (${signs.map(signGlyph).join(', ')}). The signed sum is v = (${round(v[0], 3)}, ${round(v[1], 3)}) with length ${round(length, 4)}. ${zero ? 'v is zero, so every coefficient scores 0.' : `The best coefficient w* = v/‖v‖ sits on the circle in the direction of v and scores ‖v‖/2 = ${round(length / 2, 4)}.`} Over all four sign patterns the exact complexity is ${round(model.complexity, 4)}; the energy bound is ${round(model.energyUpper, 4)}.`;
  return <Investigation id="ball-best-response" kicker="Investigation" title="Rotate one input and flip signs; watch the best coefficient follow v">
    <Key items={[
      { name: 'inputs σᵢxᵢ (rose dashed if σᵢ = −1)', colour: ink.light },
      { name: 'signed sum v', colour: ink.blue },
      { name: 'ball ‖w‖ ≤ 1; dot: best w*', colour: ink.amber },
    ]} />
    <Canvas label={describe} maxWidth={460} height={W => W}>{({ width: W, fs }) => {
      const span = 2.25;
      const c = W / 2;
      const s = value => (value / span) * (W / 2 - 4);
      const P = ([a, b]) => [c + s(a), c - s(b)];
      const o = P([0, 0]);
      const items = vectors.map((vector, k) => ({ tip: [signs[k] * vector[0], signs[k] * vector[1]], k }));
      const same = Math.hypot(items[0].tip[0] - items[1].tip[0], items[0].tip[1] - items[1].tip[1]) < 1e-9;
      const vt = P(v);
      const wStar = zero ? null : P([v[0] / length, v[1] / length]);
      const tips = items.map(({ tip }) => P(tip));
      /* Collision-aware label placement: each label tries positions around its
         anchor, nearest first, and takes the first whose box clears every arrow,
         the ball's circle, the dots, the drawing edge and the labels already placed. */
      const segs = tips.map(t => [o, t, 5]);
      if (!zero) segs.push([o, vt, 6]);
      const dots = [[o, 5]];
      if (wStar) dots.push([wStar, 8]);
      const placed = [];
      if (zero) {
        const w0 = textWidth('v = 0: every w scores 0', fs);
        placed.push([o[0] - w0 / 2, o[1] - s(1) - 1.55 * fs, o[0] + w0 / 2, o[1] - s(1) - 0.2 * fs]);
      }
      const hitSeg = (b, [a, z, pad]) => {
        const n = Math.max(2, Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1]) / 2));
        for (let i = 0; i <= n; i += 1) {
          const x = a[0] + (z[0] - a[0]) * i / n;
          const y = a[1] + (z[1] - a[1]) * i / n;
          if (x > b[0] - pad && x < b[2] + pad && y > b[1] - pad && y < b[3] + pad) return true;
        }
        return false;
      };
      const ring = (b, centre, r, pad) => {
        const nx = Math.max(b[0], Math.min(centre[0], b[2])) - centre[0];
        const ny = Math.max(b[1], Math.min(centre[1], b[3])) - centre[1];
        const far = Math.max(...[[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => Math.hypot(x - centre[0], y - centre[1])));
        return Math.hypot(nx, ny) <= r + pad && far >= r - pad;
      };
      const clashes = b => (b[0] < 2 || b[1] < 2 || b[2] > W - 2 || b[3] > W - 2 ? 1 : 0)
        + segs.filter(seg => hitSeg(b, seg)).length
        + (ring(b, o, s(1), 3) ? 1 : 0)
        + dots.filter(([d, r]) => d[0] > b[0] - r && d[0] < b[2] + r && d[1] > b[1] - r && d[1] < b[3] + r).length
        + placed.filter(q => q[0] < b[2] + 3 && q[2] > b[0] - 3 && q[1] < b[3] + 3 && q[3] > b[1] - 3).length;
      const place = (text, at, prefer) => {
        const w = textWidth(text, fs);
        const h = 1.2 * fs;
        let best = null;
        for (const r of [0.9, 1.3, 1.8, 2.4, 3.1, 3.9].map(k => k * fs)) {
          for (let k = 0; k < 24; k += 1) {
            const step = Math.ceil(k / 2) * (k % 2 ? 1 : -1);
            const a = prefer + step * Math.PI / 12;
            const cx = at[0] + Math.cos(a) * (r + w / 2 * Math.abs(Math.cos(a)));
            const cy = at[1] - Math.sin(a) * r;
            const b = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
            const n = clashes(b);
            if (!best || n < best.n) best = { n, cx, cy, b };
            if (n === 0) break;
          }
          if (best.n === 0) break;
        }
        placed.push(best.b);
        return best;
      };
      const dir = ([x, y]) => Math.atan2(y, x);
      const labels = [];
      if (!zero) labels.push({ key: 'v', text: 'v', at: vt, prefer: dir(v), colour: ink.blue });
      if (same) {
        labels.push({ key: 'same', text: `${signs[0] < 0 ? '−' : ''}x₁ = ${signs[1] < 0 ? '−' : ''}x₂`, at: tips[0], prefer: dir(items[0].tip) + Math.PI / 2, colour: ink.light });
      } else {
        items.forEach(({ tip, k }) => labels.push({ key: k, text: `${signs[k] < 0 ? '−' : ''}x${'₁₂'[k]}`, at: tips[k], prefer: dir(tip), colour: signs[k] > 0 ? ink.light : ink.rose }));
      }
      const spots = labels.map(label => ({ ...label, spot: place(label.text, label.at, label.prefer) }));
      return <>
        <circle cx={o[0]} cy={o[1]} r={s(1)} fill="none" stroke={ink.amber} strokeWidth={1.4} />
        <circle cx={o[0]} cy={o[1]} r={3} fill={ink.muted} />
        {items.map(({ k }) => <Arrow key={k} x1={o[0]} y1={o[1]} x2={tips[k][0]} y2={tips[k][1]} colour={signs[k] > 0 ? ink.light : ink.rose}
          dash={signs[k] > 0 ? undefined : '6 4'} width={1.8} />)}
        {!zero && <Arrow x1={o[0]} y1={o[1]} x2={vt[0]} y2={vt[1]} colour={ink.blue} width={2.6} head={10} />}
        {wStar && <circle cx={wStar[0]} cy={wStar[1]} r={6} fill={ink.amber} stroke={ink.ground} strokeWidth={1.5} />}
        {spots.map(({ key, text, colour, spot }) => <Label key={key} x={spot.cx} y={spot.cy + 0.35 * fs} anchor="middle" fill={colour}>{text}</Label>)}
        {zero && <Label x={o[0]} y={o[1] - s(1) - 0.8 * fs} anchor="middle" fill={ink.blue}>v = 0: every w scores 0</Label>}
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <NumberSlider label="Angle of x₂ (degrees)" value={angle} min={0} max={180} step={1} decimals={0} onChange={setAngle} />
      <SignToggles label="Flip a sign" signs={signs} onChange={setSigns} names={['σ₁', 'σ₂']} />
    </div>
    <p className="rad-readout" aria-live="polite">v = ({round(v[0], 3)}, {round(v[1], 3)}), length {round(length, 4)}.
      {zero ? ' The two signed inputs cancel, so every coefficient in the ball scores 0 and none is better than another.'
        : ` The best coefficient w* = v/‖v‖ (amber dot) scores B‖v‖/n = ${round(length / 2, 4)} for this pattern.`}{' '}
      Averaged over all four sign patterns, the exact complexity at {angle}° is {round(model.complexity, 4)}; the energy
      bound √(‖x₁‖² + ‖x₂‖²)/n = {round(model.energyUpper, 4)} does not depend on the angle.</p>
  </Investigation>;
}

/* ============================================================ §6 · the margin threshold */

const MARGINS = recordedFixtures.scalarMargins;
const MARGIN_ENERGY = featureEnergy(MARGINS.map(x => [x]));

export function MarginRhoLab() {
  const [rho, setRho] = useState(0.5);
  const bound = marginBound({ margins: MARGINS, radius: 1, energy: MARGIN_ENERGY, rho, delta: 0.05, comparisons: 1 });
  const describe = `The ramp loss at ρ = ${round(rho, 2)} drawn over margins from −0.5 to 2, with the four margins ${MARGINS.join(', ')} on it, charged ${bound.ramp.map(v => round(v, 3)).join(', ')}. Below, the bound for w = 1, B = 1, δ = .05 on these four observations: training ramp ${round(bound.empiricalRamp, 3)} + complexity ${round(bound.complexityAddend, 3)} + confidence ${round(bound.confidence, 3)} = ${round(bound.raw, 3)}, against the trivial ceiling 1.`;
  const parts = [
    ['ramp', `training ramp ${round(bound.empiricalRamp, 3)}`, bound.empiricalRamp],
    ['complexity', `complexity 2B·energy/ρ ${round(bound.complexityAddend, 3)}`, bound.complexityAddend],
    ['confidence', `confidence ${round(bound.confidence, 3)}`, bound.confidence],
  ];
  return <Investigation id="margin-threshold" kicker="Investigation" title="Move ρ and watch two terms trade places">
    <Canvas label={describe} maxWidth={620} height={(W, fs) => marginShape(W, fs).total}>{({ width: W, fs }) => {
      const m = marginShape(W, fs);
      const left = textWidth('1', fs) + 12;
      const right = W - 10;
      const domain = [-0.5, 2];
      const sx = value => left + (right - left) * (value - domain[0]) / (domain[1] - domain[0]);
      const sy = value => m.plotBottom - (m.plotBottom - m.plotTop) * value / 1.12;
      const curve = [domain[0], 0, rho, domain[1]].filter(value => value <= domain[1]).map(value => [value, rampLoss([value], rho)[0]]);
      const rhoX = sx(Math.min(rho, domain[1]));
      const rhoText = `ρ = ${round(rho, 2)}`;
      const rhoEnd = rhoX + 4 + textWidth(rhoText, fs) > W;
      const bx = value => 2 + (W - 4 - textWidth('6', fs)) * value / 6;
      return <>
        <line x1={rhoX} x2={rhoX} y1={m.plotTop - 0.2 * fs} y2={m.plotBottom} stroke={ink.light} strokeWidth={1.2} strokeDasharray="4 4" />
        <Label x={rhoEnd ? rhoX - 4 : rhoX + 4} y={m.plotTop - 0.4 * fs} anchor={rhoEnd ? 'end' : 'start'} fill={ink.light}>{rhoText}</Label>
        <Axes box={{ left, right, top: m.plotTop, bottom: m.plotBottom }} sx={sx} sy={sy} xTicks={[-0.5, 0, 0.5, 1, 1.5, 2]} yTicks={[0, 1]} fs={fs} width={W} />
        <polyline fill="none" stroke={ink.cyan} strokeWidth={2.4} points={curve.map(([a, b]) => `${sx(a).toFixed(2)},${sy(b).toFixed(2)}`).join(' ')} />
        {MARGINS.map((margin, k) => <circle key={k} cx={sx(margin)} cy={sy(bound.ramp[k])} r={6} fill={ink.amber} stroke={ink.ground} strokeWidth={1.5} />)}
        <Label x={0} y={m.marginRow} fill={ink.amber}>margins</Label>
        {MARGINS.map((margin, k) => <Label key={k} x={sx(margin)} y={m.marginRow + 1.45 * fs} anchor="middle" fill={ink.amber}>{round(margin, 1)}</Label>)}
        <Label x={0} y={m.barTop - 0.9 * fs} fill={ink.light}>bound terms, n = 4, δ = .05</Label>
        {(() => {
          let cursor = 0;
          return parts.map(([key, , value]) => {
            const x0 = bx(cursor);
            cursor += value;
            return <rect key={key} x={x0} y={m.barTop} width={Math.max(0, bx(cursor) - x0 - 1)} height={0.9 * fs} fill={TERM_INK[key]} />;
          });
        })()}
        <line x1={bx(1)} x2={bx(1)} y1={m.barTop - 0.3 * fs} y2={m.barTop + 1.2 * fs} stroke={ink.light} strokeWidth={1.8} strokeDasharray="4 3" />
        <Axes box={{ left: 2, right: bx(6), top: m.barTop + 1.4 * fs, bottom: m.barTop + 1.4 * fs }} sx={bx} sy={() => 0} xTicks={[0, 1, 2, 3, 4, 5, 6]} fs={fs} width={W} />
        {parts.map(([key, text], k) => <g key={key}>
          <rect x={2} y={m.listTop + k * 1.5 * fs - 0.75 * fs} width={0.8 * fs} height={0.8 * fs} fill={TERM_INK[key]} />
          <Label x={2 + 1.2 * fs} y={m.listTop + k * 1.5 * fs} fill={ink.neutral}>{text}</Label>
        </g>)}
        <Label x={2 + 1.2 * fs} y={m.listTop + 3 * 1.5 * fs} fill={ink.light} weight={600}>total {round(bound.raw, 3)} (ceiling 1, dashed)</Label>
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <NumberSlider label="Margin threshold ρ" value={rho} min={0.2} max={2} step={0.05} decimals={2} onChange={setRho} />
    </div>
    <p className="rad-readout" aria-live="polite">At ρ = {round(rho, 2)} the ramp charges {bound.ramp.map(v => round(v, 3)).join(', ')}
      {' '}(mean {round(bound.empiricalRamp, 3)}): {bound.trainingErrors} margin at or below 0 and {bound.smallMargins} inside
      the ramp. The complexity term 2B·energy/ρ is {round(bound.complexityAddend, 3)}. With only four observations the
      confidence term alone is {round(bound.confidence, 3)}, so the total {round(bound.raw, 3)} is above 1 at every ρ.</p>
  </Investigation>;
}

function marginShape(W, fs) {
  const plotTop = 1.6 * fs;
  const plotBottom = plotTop + Math.min(13 * fs, W * 0.45);
  const marginRow = plotBottom + 3.1 * fs;
  const barTop = marginRow + 4.3 * fs;
  const listTop = barTop + 4.6 * fs;
  return { plotTop, plotBottom, marginRow, barTop, listTop, total: listTop + 4.5 * 1.5 * fs };
}

/* ============================================================ §8 · the budget sweep */

const FIT = roles.find(role => role.key === 'fit');
const FIT_ROWS = observations.slice(FIT.from, FIT.to).map(row => mapFeatures(row.slice(1, 5), representation));
const FIT_LABELS = observations.slice(FIT.from, FIT.to).map(row => row[5]);
const fitMargins = weights => FIT_ROWS.map((row, i) => FIT_LABELS[i] * row.reduce((sum, value, k) => sum + value * weights[k], 0));

export function BudgetLab() {
  const [radius, setRadius] = useState(2);
  const [rho, setRho] = useState(1);
  const model = fittedModels.find(entry => entry.radius === radius);
  const rhoIndex = experimentSettings.rhoValues.indexOf(rho);
  const recorded = model.bounds[rhoIndex];
  const margins = fitMargins(model.weights);
  const histogram = marginHistogram(margins, { rho, bins: 18 });
  const ramp = rampLoss(margins, rho);
  const meanRamp = ramp.reduce((a, b) => a + b, 0) / ramp.length;
  const parts = [
    ['ramp', `training ramp ${round(meanRamp, 3)}`, meanRamp],
    ['complexity', `complexity 2B·energy/ρ ${round(recorded.complexityAddend, 3)}`, recorded.complexityAddend],
    ['confidence', `confidence ${round(experimentSettings.confidenceAddend, 3)}`, experimentSettings.confidenceAddend],
  ];
  const total = meanRamp + recorded.complexityAddend + experimentSettings.confidenceAddend;
  const describe = `Training margins of the 240 fit rows for the coefficients fitted at B = ${radius}, binned with edges at 0 and ρ = ${rho}: ${histogram.belowZero} at or below 0, ${histogram.insideRamp} inside the ramp, ${histogram.aboveRho} past ρ. Below, the bound terms: training ramp ${round(meanRamp, 3)} + complexity ${round(recorded.complexityAddend, 3)} + confidence ${round(experimentSettings.confidenceAddend, 3)} = ${round(total, 3)}, against the ceiling 1.`;
  return <Investigation id="budget-sweep" kicker="Investigation" title="Step the budget and see what the bound and the margins do">
    <Key items={[
      { name: 'margin ≤ 0: charged 1', colour: ink.rose, mark: 'block' },
      { name: 'inside the ramp: charged partly', colour: ink.peach, mark: 'block' },
      { name: 'past ρ: charged 0', colour: ink.blue, mark: 'block' },
    ]} />
    <Canvas label={describe} maxWidth={680} height={(W, fs) => budgetShape(W, fs).total}>{({ width: W, fs }) => {
      const b = budgetShape(W, fs);
      const edges = histogram.edges;
      const left = textWidth(String(Math.max(...histogram.counts) * 2), fs) + 12;
      const right = W - 8;
      const sx = value => left + (right - left) * (value - edges[0]) / (edges[edges.length - 1] - edges[0]);
      const tallest = Math.max(...histogram.counts);
      const top = niceTicks(0, tallest, 2).at(-1) >= tallest ? niceTicks(0, tallest, 2).at(-1) : tallest;
      const sy = count => b.plotBottom - (b.plotBottom - b.plotTop) * count / top;
      const colour = index => (edges[index + 1] <= 0 ? ink.rose : (edges[index] >= rho ? ink.blue : ink.peach));
      const zeroText = 'm = 0';
      const rhoText = `ρ = ${rho}`;
      const bx = value => 2 + (W - 4 - textWidth('1.8', fs)) * value / 1.8;
      const xTicks = niceTicks(edges[0], edges[edges.length - 1], 4);
      return <>
        {histogram.counts.map((count, index) => <rect key={index} x={sx(edges[index]) + 0.5} y={sy(count)}
          width={Math.max(0.5, sx(edges[index + 1]) - sx(edges[index]) - 1)} height={b.plotBottom - sy(count)} fill={colour(index)} />)}
        <Axes box={{ left, right, top: b.plotTop, bottom: b.plotBottom }} sx={sx} sy={sy} xTicks={xTicks} yTicks={niceTicks(0, top, 2)} fs={fs} width={W} />
        <line x1={sx(0)} x2={sx(0)} y1={b.plotTop - 1.8 * fs} y2={b.plotBottom} stroke={ink.light} strokeWidth={1.4} strokeDasharray="4 3" />
        <line x1={sx(rho)} x2={sx(rho)} y1={b.plotTop - 0.1 * fs} y2={b.plotBottom} stroke={ink.light} strokeWidth={1.4} strokeDasharray="4 3" />
        <Label x={clampX(sx(0) - 4, textWidth(zeroText, fs), W, 'end')} y={b.plotTop - 2 * fs} anchor="end" fill={ink.light}>{zeroText}</Label>
        <Label x={clampX(sx(rho) + 4, textWidth(rhoText, fs), W, 'start')} y={b.plotTop - 0.7 * fs} fill={ink.light}>{rhoText}</Label>
        <Label x={right} y={b.plotBottom + 3.3 * fs} anchor="end" fill={ink.muted}>training margin</Label>
        <Label x={0} y={b.barTop - 0.9 * fs} fill={ink.light}>bound terms at B = {radius}, ρ = {rho}</Label>
        {(() => {
          let cursor = 0;
          return parts.map(([key, , value]) => {
            const x0 = bx(cursor);
            cursor += value;
            return <rect key={key} x={x0} y={b.barTop} width={Math.max(0, bx(cursor) - x0 - 1)} height={0.9 * fs} fill={TERM_INK[key]} />;
          });
        })()}
        <line x1={bx(1)} x2={bx(1)} y1={b.barTop - 0.3 * fs} y2={b.barTop + 1.2 * fs} stroke={ink.light} strokeWidth={1.8} strokeDasharray="4 3" />
        <Axes box={{ left: 2, right: bx(1.8), top: b.barTop + 1.4 * fs, bottom: b.barTop + 1.4 * fs }} sx={bx} sy={() => 0} xTicks={[0, 0.5, 1, 1.5]} fs={fs} width={W} />
        {parts.map(([key, text], k) => <g key={key}>
          <rect x={2} y={b.listTop + k * 1.5 * fs - 0.75 * fs} width={0.8 * fs} height={0.8 * fs} fill={TERM_INK[key]} />
          <Label x={2 + 1.2 * fs} y={b.listTop + k * 1.5 * fs} fill={ink.neutral}>{text}</Label>
        </g>)}
        <Label x={2 + 1.2 * fs} y={b.listTop + 3 * 1.5 * fs} fill={ink.light} weight={600}>total {round(total, 3)} (ceiling 1, dashed)</Label>
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <Choice label="Budget B" value={radius} onChange={setRadius} options={experimentSettings.radii.map(value => [value, `B = ${value}`])} />
      <Choice label="Margin threshold ρ" value={rho} onChange={setRho} options={experimentSettings.rhoValues.map(value => [value, `ρ = ${value}`])} />
    </div>
    <p className="rad-readout" aria-live="polite">At B = {radius} the fitted coefficients make {model.fit.errors} of 240
      fit mistakes and {model.validation.errors} of 80 validation mistakes. At ρ = {rho}, {histogram.belowZero} training
      margins are at or below 0, {histogram.insideRamp} sit inside the ramp and {histogram.aboveRho} are past ρ, for a
      mean ramp of {round(meanRamp, 4)}. The total {round(total, 3)} is {total > 1 ? 'above' : 'below'} the ceiling 1.</p>
  </Investigation>;
}

function budgetShape(W, fs) {
  const plotTop = 3.3 * fs;
  const plotBottom = plotTop + Math.min(11 * fs, W * 0.4);
  const barTop = plotBottom + 5.9 * fs;
  const listTop = barTop + 4.6 * fs;
  return { plotTop, plotBottom, barTop, listTop, total: listTop + 4.5 * 1.5 * fs };
}

/* ============================================================ §9 · convex hull */

const HULL_BASE = [[1, 0.2], [0.3, 1], [-0.8, 0.5]];
const HULL_U = [Math.SQRT1_2, Math.SQRT1_2];
const project = point => point[0] * HULL_U[0] + point[1] * HULL_U[1];

export function HullLab() {
  const [weight, setWeight] = useState(0.35);
  const weights = [weight, 0.6 * (1 - weight), 0.4 * (1 - weight)];
  const mixture = [0, 1].map(k => HULL_BASE.reduce((sum, point, i) => sum + weights[i] * point[k], 0));
  const projections = HULL_BASE.map(project);
  const bestIndex = projections.indexOf(Math.max(...projections));
  const mixProjection = project(mixture);
  const describe = `Three base prediction vectors h₁ = (1, 0.2), h₂ = (0.3, 1), h₃ = (−0.8, 0.5) and their convex hull. Weights ${weights.map(w => round(w, 3)).join(', ')} put the mixture at (${round(mixture[0], 3)}, ${round(mixture[1], 3)}). Along the direction (1, 1)/√2 the mixture projects to ${round(mixProjection, 4)}; the best base vector, h₂, projects to ${round(projections[bestIndex], 4)}.`;
  return <Investigation id="convex-hull" kicker="Investigation" title="Move the mixture weight; the average never beats the best vertex">
    <Key items={[
      { name: 'base vectors h₁–h₃ and their hull', colour: ink.violet },
      { name: 'mixture; dashed: its projection', colour: ink.amber },
      { name: 'direction u = (1, 1)/√2', colour: ink.light },
    ]} />
    <Canvas label={describe} maxWidth={520} height={W => W * 0.72}>{({ width: W, height: H, fs }) => {
      const xr = [-1.25, 1.45];
      const scale = Math.min((W - 8) / (xr[1] - xr[0]), (H - 8) / 1.85);
      const ox = 4 + (-xr[0]) * scale;
      const oy = H - 4 - 0.35 * scale;
      const P = ([a, b]) => [ox + a * scale, oy - b * scale];
      const o = P([0, 0]);
      const reach = 1.15;
      const far = P([HULL_U[0] * reach, HULL_U[1] * reach]);
      const foot = value => P([HULL_U[0] * value, HULL_U[1] * value]);
      const hull = HULL_BASE.map(P);
      const centroid = [0, 1].map(k => HULL_BASE.reduce((s, p) => s + p[k], 0) / 3);
      const mix = P(mixture);
      const bestP = P(HULL_BASE[bestIndex]);
      const bestFoot = foot(projections[bestIndex]);
      const mixFoot = foot(mixProjection);
      return <>
        <line x1={0} x2={W} y1={o[1]} y2={o[1]} stroke={ink.grid} />
        <line x1={o[0]} x2={o[0]} y1={0} y2={H} stroke={ink.grid} />
        <polygon points={hull.map(p => p.join(',')).join(' ')} fill="#1c1828" stroke={ink.violet} strokeWidth={1.4} />
        <Arrow x1={o[0]} y1={o[1]} x2={far[0]} y2={far[1]} colour={ink.light} width={1.6} />
        <line x1={bestP[0]} y1={bestP[1]} x2={bestFoot[0]} y2={bestFoot[1]} stroke={ink.violet} strokeWidth={1.4} strokeDasharray="4 3" />
        <line x1={mix[0]} y1={mix[1]} x2={mixFoot[0]} y2={mixFoot[1]} stroke={ink.amber} strokeWidth={1.4} strokeDasharray="4 3" />
        <circle cx={bestFoot[0]} cy={bestFoot[1]} r={4} fill={ink.violet} />
        <circle cx={mixFoot[0]} cy={mixFoot[1]} r={4} fill={ink.amber} />
        {HULL_BASE.map((point, i) => {
          const p = P(point);
          const out = [point[0] - centroid[0], point[1] - centroid[1]];
          const len = Math.hypot(...out) || 1;
          const lx = p[0] + (out[0] / len) * 1.0 * fs;
          const ly = p[1] - (out[1] / len) * 1.0 * fs + 0.35 * fs;
          return <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={5} fill={ink.violet} />
            <Label x={lx} y={ly} anchor={out[0] > 0.2 ? 'start' : (out[0] < -0.2 ? 'end' : 'middle')} fill={ink.violet}>h{'₁₂₃'[i]}</Label>
          </g>;
        })}
        <circle cx={mix[0]} cy={mix[1]} r={6} fill={ink.amber} stroke={ink.ground} strokeWidth={1.5} />
        <Label x={far[0] - 0.4 * fs} y={far[1] - 0.6 * fs} anchor="end" fill={ink.light}>u</Label>
      </>;
    }}</Canvas>
    <div className="rad-controls">
      <NumberSlider label="Weight on h₁" value={weight} min={0} max={1} step={0.05} decimals={2} onChange={setWeight} />
    </div>
    <p className="rad-readout" aria-live="polite">Weights ({weights.map(w => round(w, 3)).join(', ')}) place the mixture
      at ({round(mixture[0], 3)}, {round(mixture[1], 3)}). Its projection onto u is {round(mixProjection, 4)}, a weighted
      average of the three base projections {projections.map(p => round(p, 4)).join(', ')}, so it cannot exceed the
      largest, {round(projections[bestIndex], 4)} (h₂).</p>
  </Investigation>;
}
