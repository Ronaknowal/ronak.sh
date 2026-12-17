import { useEffect, useRef, useState } from 'react';
import { variationalDivergenceState } from '../../data/divergence-reading-models.js';
import { Figure, LawKey, Svg, Dot, Plot, Bars, Table, Ops, Controls, Range, useStudy, COLORS, fmt, show } from './DivergenceReadingElements.jsx';

const P3 = [.7, .2, .1];
const Q3 = [.4, .5, .1];
const KL = P3.reduce((sum, p, i) => sum + p * Math.log(p / Q3[i]), 0);
const grid = (start, end, f, count = 161) => Array.from({ length: count }, (_, i) => { const t = start + i * (end - start) / (count - 1); return [t, f(t)]; });
const rawKl = u => (u === 0 ? 0 : u * Math.log(u));
const NEUTRAL = COLORS.neutral;

// Donsker–Varadhan value for an arbitrary critic on the fixed three-outcome laws.
function donskerVaradhan(scores) {
  const reward = P3.reduce((sum, p, i) => sum + p * scores[i], 0);
  return reward - Math.log(Q3.reduce((sum, q, i) => sum + q * Math.exp(scores[i]), 0));
}

export function ConjugateLine() {
  const u0 = 1.75, slope = 1 + Math.log(u0), intercept = -u0, probe = .5;
  const line = u => slope * u + intercept;
  return <Figure id="D44" caption="The raw generator u ln u is negative between 0 and 1; that is allowed for this generator and does not change the divergence total.">
    <Plot label="Raw KL generator u ln u with its tangent line at u equal to 1.75 lying below the curve" xDomain={[0, 3]} yDomain={[-2, 3.5]} xLabel="ratio u" yLabel="height" series={[{ points: grid(0, 3, rawKl), color: COLORS.difference }, { points: grid(0, 3, line), color: NEUTRAL, dashed: true }]}>{({ xy }) => <>
      <line x1={xy(probe, rawKl(probe))[0]} x2={xy(probe, line(probe))[0]} y1={xy(probe, rawKl(probe))[1]} y2={xy(probe, line(probe))[1]} stroke="#f0dfc3" strokeWidth="4" />
      <Dot x={xy(u0, rawKl(u0))[0]} y={xy(u0, rawKl(u0))[1]} role="neutral" selected />
      <rect x={xy(0, intercept)[0] - 5} y={xy(0, intercept)[1] - 5} width="10" height="10" fill={NEUTRAL} />
    </>}</Plot>
    <ul className="fd-legend">
      <li><b className="fd-swatch fd-swatch--violet" /> Curve f(u) = u ln u.</li>
      <li><b className="fd-swatch fd-swatch--dashed" /> Tangent line; the outlined point is where it touches, u* = 1.75, with slope T* = 1 + ln 1.75. The small square is its intercept, −1.75, on the vertical axis.</li>
      <li><b className="fd-swatch fd-swatch--light" /> The vertical gap between curve and line at u = .5.</li>
    </ul>
    <Ops label="Tangent arithmetic" steps={[
      { label: 'Slope at the touch point', value: `f′(1.75) = 1 + ln 1.75 ≈ ${fmt(slope)}` },
      { label: 'Line through (1.75, f(1.75))', value: `height = ${fmt(slope)} u − 1.75` },
      { label: 'Gap at u = .5', value: `f(.5) − line(.5) = ${fmt(rawKl(probe))} − (${fmt(line(probe))}) = ${fmt(rawKl(probe) - line(probe))}` },
    ]} />
  </Figure>;
}

export function RewardPenalty() {
  const [state, update, reset] = useStudy('variational');
  const s = variationalDivergenceState(state.scale, state.offset);
  const extent = Math.max(1, ...s.rows.flatMap(r => [Math.abs(r.reward), r.penalty]));
  const axis = Math.ceil(extent * 10) / 10;
  return <Figure id="D45">
    <p>Critic Tᵢ = 1 + a ln(pᵢ/qᵢ) + c with a = {fmt(state.scale, 2)} and c = {fmt(state.offset, 2)}. Amber rows are P-weighted rewards; cyan rows are Q-weighted penalties. Both use one nats axis from −{fmt(axis, 2)} to {fmt(axis, 2)}.</p>
    <LawKey />
    {s.rows.map(row => <Bars key={row.label} label={`Outcome ${row.label}, critic score T = ${fmt(row.score, 4)}`} minimum={-axis} maximum={axis} unit="nats" rows={[
      { label: `reward p·T = ${fmt(row.p, 2)} × ${fmt(row.score, 4)}`, value: row.reward, role: 'P' },
      { label: `penalty q·exp(T−1) = ${fmt(row.q, 2)} × ${fmt(Math.exp(row.score - 1), 4)}`, value: row.penalty, role: 'Q' },
    ]} />)}
    <Table caption="Row arithmetic for the current critic" headers={['Outcome', 'T', 'Reward', 'Penalty', 'Reward − penalty']} rows={[...s.rows.map(r => [r.label, fmt(r.score, 6), fmt(r.reward, 6), fmt(r.penalty, 6), fmt(r.bound, 6)]), ['Total', '—', fmt(s.rows.reduce((a, r) => a + r.reward, 0), 6), fmt(s.rows.reduce((a, r) => a + r.penalty, 0), 6), fmt(s.bound, 6)]]} />
    <p aria-live="polite">Lower bound {fmt(s.bound, 6)} nats; true KL {fmt(s.truth, 6)} nats; gap {fmt(s.gap, 6)} nats.</p>
    <Controls reset={state.reset} onReset={reset} name="Reset to the optimal critic">
      <Range label="Critic scale a" value={state.scale} min={0} max={1.5} step={.05} onChange={scale => update({ scale })} />
      <Range label="Critic offset c" value={state.offset} min={-2} max={2} step={.1} onChange={offset => update({ offset })} />
      <div className="fd-actions"><button type="button" onClick={() => update({ scale: 0, offset: 0 })}>Constant critic T = 1</button></div>
    </Controls>
  </Figure>;
}

export function ShiftGap() {
  const [state] = useStudy('variational');
  const gap = c => Math.expm1(c) - c;
  const c = state.offset;
  return <Figure id="D46" caption="Only the optimal scale a = 1 makes this curve the whole gap; the sentence above says which case the investigation is in.">
    <Plot label="Gap e to the c minus 1 minus c for a shifted optimal critic, minimum zero at c equal to 0" xDomain={[-2, 2]} yDomain={[0, 4.5]} xLabel="offset c" yLabel="gap in nats" series={[{ points: grid(-2, 2, gap), color: COLORS.difference }]}>{({ xy }) => <>
      <rect x={xy(.5, gap(.5))[0] - 5} y={xy(.5, gap(.5))[1] - 5} width="10" height="10" fill={NEUTRAL} />
      {state.scale === 1 && <Dot x={xy(c, gap(c))[0]} y={xy(c, gap(c))[1]} role="neutral" selected />}
    </>}</Plot>
    <ul className="fd-legend">
      <li><b className="fd-swatch fd-swatch--violet" /> Gap e<sup>c</sup> − 1 − c of the shifted optimal critic; zero only at c = 0.</li>
      <li>The small square marks c = .5, where the gap is .148721 nats.</li>
    </ul>
    <p aria-live="polite">{state.scale === 1
      ? <>Current critic above: a = 1, c = {fmt(c, 2)}. Gap e<sup>c</sup> − 1 − c = {fmt(gap(c), 6)} nats, so the bound is {fmt(KL - gap(c), 6)} nats (outlined point).</>
      : `Current critic above has a = ${fmt(state.scale, 2)}, so this shift-only curve is not its gap; the table above gives the actual gap.`}</p>
  </Figure>;
}

export function DonskerVaradhanShift() {
  const fenchel = c => KL + c - Math.exp(c) + 1;
  return <Figure id="D54" caption="Both curves use the optimal critic shifted by c. The Donsker–Varadhan value stays on the true KL for every shift; the Fenchel value used before only touches it at c = 0.">
    <Plot label="Fenchel lower bound falls away from KL as the shift moves from zero, while the Donsker–Varadhan value stays flat at KL" xDomain={[-1.5, 1.5]} yDomain={[-2, .6]} xLabel="offset c added to the optimal critic" yLabel="value in nats" series={[{ points: grid(-1.5, 1.5, fenchel), color: COLORS.difference }, { points: [[-1.5, KL], [1.5, KL]], color: '#f0dfc3', dashed: true }]}>{({ xy }) => <>
      {[-.5, .5].map(c => <rect key={c} x={xy(c, fenchel(c))[0] - 5} y={xy(c, fenchel(c))[1] - 5} width="10" height="10" fill={COLORS.difference} />)}
    </>}</Plot>
    <ul className="fd-legend">
      <li><b className="fd-swatch fd-swatch--dashed" /> Donsker–Varadhan value: {fmt(KL, 6)} nats for every c.</li>
      <li><b className="fd-swatch fd-swatch--violet" /> Fenchel value KL + c − e<sup>c</sup> + 1; the squares mark c = −.5 and c = .5. The thin grey dashed line is zero.</li>
    </ul>
    <Table caption="Two variational values for the same critics" headers={['Critic', 'Fenchel value', 'Donsker–Varadhan value']} rows={[[0, 0], [1, 0], [1, .5], [1, -.5], [.5, -1]].map(([a, c]) => {
      const scores = P3.map((p, i) => 1 + a * Math.log(p / Q3[i]) + c);
      return [`a = ${a}, c = ${c}`, fmt(variationalDivergenceState(a, c).bound, 6), fmt(donskerVaradhan(scores), 6)];
    })} />
  </Figure>;
}

export function ThreeObjectives() {
  const empirical = t => t - 1;
  const population = t => .5 * t - .5 * Math.exp(t - 1);
  return <Figure id="D47">
    <Bars label="Known laws P = (.7, .2, .1), Q = (.4, .5, .1): exact population objectives" minimum={0} maximum={.25} unit="nats" rows={[
      { label: 'Constant critic T = 1', value: 0, color: NEUTRAL },
      { label: 'Optimal critic T*', value: KL, color: COLORS.difference },
    ]} />
    <p>A different pair: true P = Q = (.5, .5), so KL = 0. The observed P sample is one A; the observed Q sample is one B. The critic is T(A) = t, T(B) = 1.</p>
    <Plot label="For t from 1 to 4 the empirical objective t minus 1 rises above zero while the population objective stays at or below zero" xDomain={[1, 4]} yDomain={[-8.5, 3.2]} xLabel="critic value t at A" yLabel="objective in nats" series={[{ points: grid(1, 4, empirical), color: '#f0dfc3' }, { points: grid(1, 4, population), color: COLORS.difference, dashed: true }, { points: [[1, 0], [4, 0]], color: '#777' }]} />
    <ul className="fd-legend">
      <li><b className="fd-swatch fd-swatch--light" /> Empirical objective t − 1 on the two observed points: positive for every t above 1.</li>
      <li><b className="fd-swatch fd-swatch--violet-dashed" /> Population objective ½t − ½e<sup>t−1</sup>: never above zero.</li>
      <li><b className="fd-swatch fd-swatch--grey" /> True KL = 0.</li>
    </ul>
    <Table caption="Selected values of the two objectives" headers={['t', 'Empirical t − 1', 'Population ½t − ½exp(t−1)']} rows={[1, 2, 3].map(t => [t, fmt(empirical(t), 6), fmt(population(t), 6)])} />
  </Figure>;
}

export function OptimalDiscriminator() {
  const rows = P3.map((p, i) => {
    const q = Q3[i], d = p / (p + q);
    return { label: 'ABC'[i], p, q, d, term: p * Math.log(d) + q * Math.log(1 - d) };
  });
  const total = rows.reduce((a, r) => a + r.term, 0);
  const scale = 170 / 1.2;
  // Each D* label needs about 7.2 text widths of room; in a narrow column (large text relative to the
  // 480-unit drawing) the values move into a line of text under the columns instead of overlapping.
  const frame = useRef(null), [inside, setInside] = useState(true);
  useEffect(() => { const el = frame.current; if (!el) return undefined; const check = () => { const units = parseFloat(getComputedStyle(document.documentElement).fontSize) * 480 / (el.getBoundingClientRect().width || 480); setInside(7.2 * units <= 136); }; check(); const ro = new ResizeObserver(check); ro.observe(el); return () => ro.disconnect(); }, []);
  return <Figure id="D48">
    <LawKey />
    <p>Column height is the combined mass p + q on a 0–1.2 scale; the amber part is P's share.</p>
    <div ref={frame}>
    <Svg label="For A, B and C the combined mass column splits into P and Q portions; P's fraction is the optimal discriminator value" height={270}>
      <line x1="40" x2="450" y1="210" y2="210" stroke="#999" />
      {rows.map((r, i) => {
        const x = 80 + i * 140, hp = r.p * scale, hq = r.q * scale;
        return <g key={r.label}>
          <rect x={x} y={210 - hp} width="64" height={hp} fill={COLORS.P} />
          <rect x={x} y={210 - hp - hq} width="64" height={hq} fill={COLORS.Q} />
          <text x={x + 32} y="236" textAnchor="middle">{r.label}</text>
          {inside && <text x={x + 32} y={210 - hp - hq - 10} textAnchor="middle">D* = {fmt(r.d, 6)}</text>}
        </g>;
      })}
    </Svg></div>
    {!inside && <p>Optimal discriminator D* = p/(p+q): {rows.map(r => `${r.label} ${fmt(r.d, 6)}`).join(', ')}.</p>}
    <Table caption="Each row's optimal log term p ln D* + q ln(1 − D*)" headers={['Outcome', 'p', 'q', 'D* = p/(p+q)', 'Log term']} rows={[...rows.map(r => [r.label, r.p, r.q, fmt(r.d, 6), fmt(r.term, 6)]), ['Total', '—', '—', '—', fmt(total, 6)]]} />
    <Ops steps={[
      { label: 'Sum of the optimal log terms', value: `${fmt(total, 6)} nats` },
      { label: 'Same value from −ln 4 + 2 JS(P, Q)', value: `−${fmt(Math.log(4), 6)} + 2 × .053923 ≈ ${fmt(total, 6)}` },
    ]} />
  </Figure>;
}

export function TvCeilings() {
  const pinsker = k => Math.sqrt(k / 2);
  const bh = k => Math.sqrt(1 - Math.exp(-k));
  return <Figure id="D55" caption="Any TV above one is impossible, so a ceiling above the dashed line says nothing.">
    <Plot label="Two TV ceilings as functions of KL: Pinsker's square root of KL over 2 crosses one at KL 2, Bretagnolle–Huber stays below one" xDomain={[0, 5]} yDomain={[0, 1.6]} xLabel="KL in nats" yLabel="ceiling on TV" series={[{ points: grid(0, 5, pinsker), color: COLORS.difference }, { points: grid(0, 5, bh), color: '#f0dfc3' }, { points: [[0, 1], [5, 1]], color: '#777', dashed: true }]}>{({ xy }) => <>
      <line x1={xy(KL, 0)[0]} x2={xy(KL, 0)[0]} y1={xy(KL, 0)[1]} y2={xy(KL, bh(KL))[1]} stroke="#777" strokeDasharray="3 3" />
      <Dot x={xy(KL, .3)[0]} y={xy(KL, .3)[1]} role="neutral" selected />
    </>}</Plot>
    <ul className="fd-legend">
      <li><b className="fd-swatch fd-swatch--violet" /> Pinsker ceiling √(KL/2).</li>
      <li><b className="fd-swatch fd-swatch--light" /> Bretagnolle–Huber ceiling √(1 − e<sup>−KL</sup>).</li>
      <li><b className="fd-swatch fd-swatch--grey-dashed" /> TV = 1, the largest possible value.</li>
      <li>The outlined point is our laws: KL = .208473 nats and actual TV = .3.</li>
    </ul>
    <Table caption="Ceilings at three KL values" headers={['KL (nats)', 'Pinsker', 'Bretagnolle–Huber']} rows={[[KL, 'our laws'], [2, ''], [5, '']].map(([k, note]) => [note ? `${fmt(k, 6)} (${note})` : k, fmt(pinsker(k), 6), fmt(bh(k), 6)])} />
  </Figure>;
}

