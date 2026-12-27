import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { C, Canvas, fixed, ink, Key, L, Mark, P8, T, Tc } from './PopShared.jsx';
import { CloudPanel, READOUTS, cloud, cloudRange } from './PopFigures.jsx';
import { DEG, GRID, R0, boundDeg, density, faces, rate, rng, wrap } from '../../../data/population-coding-model.js';
import { results } from '../../../data/population-coding-results.js';

/* Labs of the lesson Neural Population Coding & Tuning Curves.
 *
 * Lab 1 runs the page's model (world.py, ported to population-coding-model.js): one numbered trial
 *   drawn on the ring, its counts and its posterior, and the error of three readouts over 100 trials
 *   at the same settings (lantern drawn uniformly), beside the bound 1/sqrt(J). The fitted line is
 *   left out of the lab: it needs 2,000 past trials for every setting; the tables give it.
 * Lab 2 draws two meters' counts under the chosen noise (a 10 s window, as in the drawing above it)
 *   and the error against the number of meters: 1/sqrt(J) for own noise, sqrt(1/J + sway^2) for the
 *   sway (section 8's formula), with the final runs' points at mist 0.3 and sway 3 degrees. */

const COUNTS = [4, 8, 16, 32, 64, 128, 256];
const NUS = [0.5, 1, 2, 4, 8, 16, 32, 64];
const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];

function table(phis, nu, dt) {
  const logF = GRID.map(g => phis.map(p => Math.log(rate(g, p, nu) * dt)));
  const sumF = GRID.map(g => phis.reduce((s, p) => s + rate(g, p, nu) * dt, 0));
  return { logF, sumF };
}
function decode(k, phis, dt, tab) {
  const L = tab.logF.map((row, g) => row.reduce((s, lf, i) => s + k[i] * lf, 0) - tab.sumF[g]);
  let best = 0;
  L.forEach((v, i) => { if (v > L[best]) best = i; });
  let mx = 0, vx = 0, vy = 0;
  k.forEach((c, i) => { if (c > k[mx]) mx = i; const w = c - R0 * dt; vx += w * Math.cos(phis[i]); vy += w * Math.sin(phis[i]); });
  return { L, likelihood: GRID[best], vector: Math.atan2(vy, vx), brightest: phis[mx] };
}
function oneTrial(seed, phis, nu, dt) {
  const r = rng(seed), xi = -Math.PI + 2 * Math.PI * r.next();
  return { xi, k: phis.map(p => r.poisson(rate(xi, p, nu) * dt)) };
}
const err = (a, b) => Math.abs(wrap(a - b)) / DEG;
/** An angle in whole degrees, with −180 shown as 180 so that one direction has one name. */
const ang = x => { let v = Math.round(wrap(x) / DEG); if (v === -180) v = 180; return `${v}`.replace('-', '−'); };

export function ReadoutLab() {
  const [n, setN] = useState(3), [nuI, setNuI] = useState(1), [dt, setDt] = useState(0.25), [u, setU] = useState(0), [trialNo, setTrial] = useState(1);
  const N = COUNTS[n], nu = NUS[nuI];
  const phis = useMemo(() => faces(N, u), [N, u]);
  const tab = useMemo(() => table(phis, nu, dt), [phis, nu, dt]);
  const t = useMemo(() => oneTrial(9000 + trialNo, phis, nu, dt), [trialNo, phis, nu, dt]);
  const d = useMemo(() => decode(t.k, phis, dt, tab), [t, phis, dt, tab]);
  const run = useMemo(() => {
    const e = { brightest: [], vector: [], likelihood: [] };
    for (let i = 0; i < 100; i += 1) {
      const tr = oneTrial(20000 + i, phis, nu, dt), dd = decode(tr.k, phis, dt, tab);
      Object.keys(e).forEach(key => e[key].push(err(dd[key], tr.xi)));
    }
    const rms = v => Math.sqrt(v.reduce((a, b) => a + b * b, 0) / v.length);
    return { brightest: rms(e.brightest), vector: rms(e.vector), likelihood: rms(e.likelihood), big: e.likelihood.filter(x => x > 45).length };
  }, [phis, nu, dt, tab]);
  const bound = useMemo(() => boundDeg(phis, dt, nu), [phis, dt, nu]);
  const Lmax = Math.max(...d.L), span = 12;
  const kmax = Math.max(4, ...t.k);
  const colour = i => (N === 8 && u === 0 ? P8[i] : ink.neutral);
  return <FlowLab id="pop-readout-lab" label="The keeper's readouts on one trial, and over 100 trials">
    <Key items={[{ name: 'lantern', shape: 'triangle', c: ink.text }, ...Object.values(READOUTS).slice(0, 3).map(r => ({ name: r.name, shape: r.shape, c: ink.line })), { name: 'log posterior', line: true, c: ink.line }]} />
    <Canvas fit={7.5} max={320} height={350} label={`Trial ${trialNo}: ${N} meters, width nu ${nu}, window ${dt} s, unevenness ${u}. Lantern at ${fixed(t.xi / DEG, 0)} degrees; brightest meter ${fixed(d.brightest / DEG, 0)}, vector sum ${fixed(d.vector / DEG, 0)}, likelihood readout ${fixed(d.likelihood / DEG, 0)} degrees.`}>
      {E => {
        const out = [], cx = E / 2, cy = 92, rr = 38;
        out.push(<C key="pole" x={cx} y={cy} r={3} c={ink.rule} />);
        phis.forEach((p, i) => out.push(<L key={`m${i}`} plain c={colour(i)} sw={N > 64 ? 0.8 : 2} p={[polar(cx, cy, rr - 12, p), polar(cx, cy, rr - 12 + 2 + 14 * t.k[i] / kmax, p)]} />));
        const [lx, ly] = polar(cx, cy, rr + 30, t.xi);
        out.push(<Mark key="lan" x={lx} y={ly} shape="triangle" size={3.6} c={ink.text} />);
        [['brightest', 'square', rr + 6], ['vector', 'triangle', rr + 14], ['likelihood', 'diamond', rr + 22]].forEach(([key, shape, r2]) => {
          const [x, y] = polar(cx, cy, r2, d[key]);
          out.push(<Mark key={`r${key}`} x={x} y={y} shape={shape} size={2.8} c={ink.line} hollow={key !== 'likelihood'} />);
        });
        out.push(<T key="lab1" x={2} y={10} a="start" c={ink.muted}>{`${N} meters; ticks grow with clicks`}</T>);
        // counts against facing direction, and the posterior
        const left = 30, right = E - 8, top = 184, bottom = 240;
        const px = deg => left + ((right - left) * (deg + 180)) / 360, pyk = v => bottom - ((bottom - top) * v) / kmax;
        out.push(<T key="cl" x={2} y={top - 8} a="start" c={ink.muted}>{`clicks in ${dt} s, by facing direction`}</T>);
        out.push(<L key="cax" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        out.push(<T key="ck" x={left - 6} y={top + 3.4} a="end" c={ink.axis}>{`${kmax}`}</T>);
        out.push(<T key="c0" x={left - 6} y={bottom + 3.4} a="end" c={ink.axis}>0</T>);
        phis.forEach((p, i) => t.k[i] > 0 && out.push(<L key={`b${i}`} plain c={colour(i)} sw={N > 64 ? 1 : 2.4} p={[[px(p / DEG), bottom], [px(p / DEG), pyk(t.k[i])]]} />));
        const t2 = 268, b2 = 316, pyl = v => b2 - ((b2 - t2) * (Math.max(Lmax - span, v) - (Lmax - span))) / span;
        out.push(<L key="pax" plain c={ink.axis} sw={1.2} p={[[left, b2], [right, b2]]} />);
        out.push(<L key="post" plain c={ink.line} sw={1.8} p={d.L.map((v, i) => [px(-180 + i * 0.5), pyl(v)])} />);
        out.push(<Mark key="lt" x={px(t.xi / DEG)} y={b2 + 7} shape="triangle" size={3} c={ink.text} />);
        [-180, 0, 180].forEach(v => out.push(<Tc key={`x${v}`} x={px(v)} y={b2 + 22} c={ink.axis} lo={1} hi={E - 1}>{`${v}°`.replace('-', '−')}</Tc>));
        out.push(<T key="pl" x={2} y={t2 - 8} a="start" c={ink.muted}>log posterior (top 12 units)</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Number of meters" value={n} min={0} max={COUNTS.length - 1} step={1} onChange={setN} format={v => `${COUNTS[v]}`} />
      <FlowSlider name="Tuning concentration ν (higher is narrower)" value={nuI} min={0} max={NUS.length - 1} step={1} onChange={setNuI} format={v => `${NUS[v]}`} />
      <FlowSlider name="Window (s)" value={dt} min={0.05} max={0.5} step={0.05} onChange={v => setDt(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} />
      <FlowSlider name="Unevenness of the ring" value={u} min={0} max={0.8} step={0.1} onChange={v => setU(Math.round(v * 10) / 10)} format={v => fixed(v, 1)} />
      <FlowSlider name="Trial number" value={trialNo} min={1} max={50} step={1} onChange={setTrial} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      This trial: lantern at <strong>{ang(t.xi)}°</strong>; the brightest meter says {ang(d.brightest)}° (off by {fixed(err(d.brightest, t.xi), 0)}°), the vector sum {ang(d.vector)}° (off by {fixed(err(d.vector, t.xi), 0)}°), the likelihood readout {ang(d.likelihood)}° (off by {fixed(err(d.likelihood, t.xi), 0)}°).
      {' '}Over 100 trials at these settings the RMS errors are <strong>{fixed(run.brightest, 1)}°</strong>, <strong>{fixed(run.vector, 1)}°</strong> and <strong>{fixed(run.likelihood, 1)}°</strong>; the bound <span className="pop-nowrap">1/√J</span> is <strong>{fixed(bound, 1)}°</strong>.
      {run.big > 0 ? <> {run.big} of the 100 likelihood answers {run.big === 1 ? 'was' : 'were'} more than 45° off: {run.big === 1 ? 'an error' : 'errors'} the bound does not count.</> : null}
      {u > 0 ? <> On an uneven ring the vector sum leans towards the crowded side.</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 2 */
const SIZES = [16, 32, 64, 128, 256, 512, 1024];
function meanAbsCorr(N, kind, size, dt = 0.25) {
  if (kind === 'own' || size === 0) return 0;
  const phis = faces(N), lam0 = phis.map(p => rate(0, p) * dt);
  if (kind === 'mist') {
    const v = Math.exp(size * size) - 1; let s = 0, c = 0;
    for (let i = 0; i < N; i += 1) for (let j = i + 1; j < N; j += 1) { s += (v * lam0[i] * lam0[j]) / Math.sqrt((v * lam0[i] ** 2 + lam0[i]) * (v * lam0[j] ** 2 + lam0[j])); c += 1; }
    return s / c;
  }
  const nodes = 40, zs = Array.from({ length: nodes }, (_, q) => -4 + (8 * (q + 0.5)) / nodes), ws = zs.map(z => Math.exp(-z * z / 2)), W = ws.reduce((a, b) => a + b, 0);
  const lam = zs.map(z => phis.map(p => rate(z * size * DEG, p) * dt));
  const mu = phis.map((_, i) => lam.reduce((s, row, q) => s + ws[q] * row[i], 0) / W);
  const dev = lam.map(row => row.map((v, i) => v - mu[i]));
  const vr = phis.map((_, i) => dev.reduce((s, row, q) => s + ws[q] * row[i] ** 2, 0) / W + mu[i]);
  let s = 0, c = 0;
  for (let i = 0; i < N; i += 1) for (let j = i + 1; j < N; j += 1) {
    let cv = 0;
    for (let q = 0; q < nodes; q += 1) cv += ws[q] * dev[q][i] * dev[q][j];
    s += Math.abs(cv / W) / Math.sqrt(vr[i] * vr[j]); c += 1;
  }
  return s / c;
}

export function SharedNoiseLab() {
  const [kind, setKind] = useState('sway'), [mist, setMist] = useState(0.3), [sway, setSway] = useState(3), [n, setN] = useState(4);
  const N = SIZES[n], size = kind === 'mist' ? mist : kind === 'sway' ? sway : 0;
  const pts = useMemo(() => cloud(kind, size, 300, 5), [kind, size]);
  const [lo, hi] = cloudRange([pts]);
  const bounds = useMemo(() => SIZES.map(m => boundDeg(faces(m), 0.25)), []);
  const curveAt = i => (kind === 'sway' ? Math.sqrt(bounds[i] ** 2 + sway ** 2) : bounds[i]);
  const corr = useMemo(() => meanAbsCorr(Math.min(N, 256), kind, size), [N, kind, size]);
  const finals = k => results.E4.filter(c => c.noise === k);
  const colour = { own: ink.own, mist: ink.mist, sway: ink.sway }[kind];
  return <FlowLab id="pop-shared-noise-lab" label="Shared noise: two meters, and the error as meters are added">
    <Key items={[{ name: `${kind === 'own' ? 'own noise' : kind}: two meters, 300 trials`, shape: 'circle', c: colour }, { name: 'a 5° turn (× 2)', line: true, c: ink.text }, { name: kind === 'sway' ? 'error by the formula' : 'the bound 1/√J', line: true, c: colour }, { name: kind === 'own' ? 'final runs, own noise' : kind === 'mist' ? 'final runs at mist 0.3' : 'final runs at sway 3°', shape: 'diamond', c: ink.muted, hollow: true }]} />
    <Canvas fit max={340} height={204} label={`${kind}, size ${size}; left: two meters' counts in a 10 second window; right: error against the number of meters, ${N} marked, ${fixed(curveAt(n), 2)} degrees`}>
      {E => {
        const out = [], w = Math.min(120, (E - 16) * 0.44);
        CloudPanel({ out, x0: 2, y0: 18, w, h: w, pts, k: 'c', title: `${lo}–${hi} clicks`, colour, lo, hi });
        out.push(<T key="ca" x={2} y={18 + w + 44} a="start" c={ink.muted}>10 s window; across:</T>);
        out.push(<T key="cb" x={2} y={18 + w + 56} a="start" c={ink.muted}>meter at 0°, up: at 60°</T>);
        const left = w + 34, right = E - 6, top = 18, bottom = 18 + w;
        const lx = v => left + ((right - left) * (Math.log2(v) - 4)) / 6, ly = v => bottom - ((bottom - top) * (Math.log10(v) - Math.log10(0.8))) / (Math.log10(16) - Math.log10(0.8));
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bottom], [right, bottom]]} />);
        [1, 3, 10].forEach(v => out.push(<T key={`y${v}`} x={left - 4} y={ly(v) + 3.4} a="end" c={ink.axis}>{`${v}°`}</T>));
        [16, 1024].forEach(v => out.push(<Tc key={`x${v}`} x={lx(v)} y={bottom + 14} c={ink.axis} lo={left - 10} hi={E - 1}>{`${v}`}</Tc>));
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>meters</T>);
        out.push(<T key="yl" x={left - 2} y={top - 6} a="start" c={ink.muted}>RMS error</T>);
        out.push(<L key="cv" plain c={colour} sw={2} p={SIZES.map((m, i) => [lx(m), ly(curveAt(i))])} />);
        finals(kind).forEach(c => out.push(<Mark key={`f${kind}${c.N}`} x={lx(c.N)} y={ly(c.arms['likelihood readout'].mean)} shape="diamond" size={2.2} c={ink.muted} hollow />));
        out.push(<Mark key="now" x={lx(N)} y={ly(curveAt(n))} shape="circle" size={3.2} c={colour} />);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Noise" options={[['own', 'own'], ['mist', 'mist'], ['sway', 'sway']]} value={kind} onChange={setKind} />
      {kind === 'mist' ? <FlowSlider name="Mist: SD of the log gain" value={mist} min={0} max={0.6} step={0.05} onChange={v => setMist(Math.round(v * 100) / 100)} format={v => fixed(v, 2)} /> : null}
      {kind === 'sway' ? <FlowSlider name="Sway: SD of the turn (deg)" value={sway} min={0} max={10} step={0.5} onChange={setSway} format={v => fixed(v, 1)} /> : null}
      <FlowSlider name="Number of meters" value={n} min={0} max={SIZES.length - 1} step={1} onChange={setN} format={v => `${SIZES[v]}`} />
    </FlowControls>
    <FlowReadout>
      {kind === 'own' ? <>Own noise: every pair of meters is uncorrelated, and the error falls as 1/√N: <strong>{fixed(curveAt(n), 2)}°</strong> at {N} meters (the bound <span className="pop-nowrap">1/√J</span>, window 0.25 s).</>
        : kind === 'sway' ? <>Sway of {fixed(sway, 1)}°: the error by the formula <span className="pop-nowrap">√(1/J + sway²)</span> is <strong>{fixed(curveAt(n), 2)}°</strong> at {N} meters and never falls below {fixed(sway, 1)}°. The mean absolute correlation of two meters’ counts (window 0.25 s{N > 256 ? ', computed on 256 meters' : ''}) is {corr < 0.0146 ? 'only ' : ''}<strong>{fixed(corr, 4)}</strong>{corr < 0.0146 ? ', below the 0.0146 that counting 3,000 repeats would show by chance' : ''}.</>
        : <>Mist of {fixed(mist, 2)}: the mean correlation of two meters’ counts (window 0.25 s{N > 256 ? ', computed on 256 meters' : ''}) is <strong>{fixed(corr, 3)}</strong>. The final runs at mist 0.3 (the diamonds) stay close to the bound on this even ring; no run was made at other sizes, and no formula is drawn for the mist.</>}
    </FlowReadout>
  </FlowLab>;
}

export { density };
