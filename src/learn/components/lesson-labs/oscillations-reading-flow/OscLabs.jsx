import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout } from '../LessonFlow.jsx';
import { Canvas, C, ink, L, Mark, R, sb, T } from './OscShared.jsx';
import { F1row, f2, f3 } from './OscFigures.jsx';
import { F2row, lagText, WiringPanel, WIRINGS } from './OscFigures2.jsx';
import { results } from '../../../data/oscillations-results.js';

/* Labs of the lesson Neural Oscillations & Attention in the Brain.
 * Every lab reads the saved final runs from the data module; none simulates anything itself.
 * Lab 1: F1 (a), run 1 drawn, all 20 runs summarised.  Lab 2: F2, run 1 drawn, 20 runs counted.
 * Lab 3: F3 ratios to the base condition, 20 runs.     Lab 4: F4, 400 experiments per row. */

const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const span = v => [Math.min(...v), Math.max(...v)];
const pct = v => `${(Math.floor(1000 * v + 0.5 + 1e-9) / 10).toFixed(1)}%`; // ties up: shares are counts of 400

/* ------------------------------------------------------------ lab 1: damped or sustained */

const DRIVES = [[0.8, '0.8'], [0.95, '0.95'], [1.05, '1.05'], [1.2, '1.2']];
const SIGMAS = [[0.05, '.05'], [0.1, '.1'], [0.2, '.2'], [0.3, '.3']];

function RegimeCanvas({ row }) {
  const tr = row.trace.slice(0, 400), env = row.envelope.slice(0, 400);
  const mean = tr.reduce((s, v) => s + v, 0) / tr.length;
  const dev = tr.map(v => v - mean);
  const amp = Math.max(0.05, ...dev.map(Math.abs), ...env);
  const sp = row.spectrum, top = Math.log10(Math.max(...sp.P, ...sp.P_rival)), bottom = top - 5;
  const c = row.kind === 'ring' ? ink.b : ink.exc;
  return <Canvas fit label={`One simulated run at drive ${row.mu} and noise SD ${row.sigma}: 400 ms of the excitatory rate with its band envelope, and the spectrum of the run beside that of the linear resonator fitted to it.`} max={300} height={232}>
    {E => {
      const x0 = 30, x1 = E - 6, ym = 52, h = 40;
      const X = i => x0 + (x1 - x0) * i / (tr.length - 1);
      const fx = f => x0 + (x1 - x0) * f / 120, py = p => 210 - 88 * (Math.log10(Math.max(p, 10 ** bottom)) - bottom) / 5;
      return <g>
        <L plain c={ink.axis} p={[[x0, ym], [x1, ym]]} />
        <L plain c={c} sw={1.2} p={dev.map((v, i) => [X(i), ym - h * v / amp])} />
        <L plain c={ink.neutral} sw={1} dash="3 2" p={env.map((v, i) => [X(i), ym - h * v / amp])} />
        <T x={x0} y={108} a="start" c={ink.muted}>400 ms; dashed: envelope</T>
        <L plain c={ink.axis} p={[[x0, 118], [x0, 210], [x1, 210]]} />
        <L plain c={ink.rival} sw={1.2} dash="4 2" p={sp.f.map((f, i) => [fx(f), py(sp.P_rival[i])])} />
        <L plain c={c} sw={1.6} p={sp.f.map((f, i) => [fx(f), py(sp.P[i])])} />
        {[0, 40, 80, 120].map(f => <T key={f} x={fx(f)} y={224} a={f === 120 ? 'end' : f === 0 ? 'start' : 'middle'} c={ink.muted}>{f}</T>)}
        <T x={x1} y={128} a="end" c={ink.muted}>Hz; log power</T>
      </g>;
    }}
  </Canvas>;
}

export function RegimeLab() {
  const [mu, setMu] = useState(1.05), [sigma, setSigma] = useState(0.1);
  const row = F1row(mu, sigma);
  const cv = span(row.env_cv), rv = median(row.rival_env_cv), sh = median(row.share6);
  const name = row.kind === 'ring' ? 'damped (a stable focus kicked by noise)' : 'sustained (a limit cycle jittered by noise)';
  return <FlowLab id="osc-regime-lab" label="Damped or sustained: one simulated E/I network, its spectrum and its envelope">
    <RegimeCanvas row={row} />
    <FlowControls>
      <FlowChoice label="Drive" options={DRIVES} value={mu} onChange={setMu} />
      <FlowChoice label="Noise SD" options={SIGMAS} value={sigma} onChange={setSigma} />
    </FlowControls>
    <FlowReadout>
      At drive {String(mu)} the network is <strong>{name}</strong>. Its spectrum peaks at a median <strong>{median(row.f_peak).toFixed(0)} Hz</strong>, and the fitted linear resonator (dashed salmon) peaks at a median <strong>{median(row.rival_f_peak).toFixed(0)} Hz</strong>. Envelope CV over 20 runs: <strong>{f3(cv[0])} to {f3(cv[1])}</strong> (resonator median {f3(rv)}, Gaussian value .523); share of time with power above 6 × its median: median <strong>{f3(sh)}</strong> (Gaussian 1/64 ≈ .016).
    </FlowReadout>
    <p className="osc-caption-note">Solid line: the excitatory rate of run 1, mean removed; dashed: its envelope in the band ±10 Hz around the peak. Below: the run's spectrum (solid) and the resonator's (dashed salmon), log scale, 5 decades.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 2: coupled or common input */

function WiringCanvas({ wiring, pulses }) {
  const lab = results.F2.lab[`${wiring}|${pulses ? 'pulses' : 'none'}`];
  const all = [...lab.A, ...lab.B], lo = Math.min(...all), hi = Math.max(...all);
  return <Canvas fit label={`Wiring "${wiring}", pulses ${pulses ? 'on' : 'off'}: the wiring, 400 ms of the rhythms of A and B in run 1${pulses ? ", and B's phase 20 ms after each pulse on a circle" : ''}.`} max={260} height={pulses ? 250 : 178}>
    {E => { const o = (E - 240) / 2; const tr = (v, y) => v.map((q, i) => [o + 24 + 210 * i / (v.length - 1), y - 22 * (q - lo) / (hi - lo)]);
      return <g>
        <WiringPanel wiring={wiring} x0={o + 40} y0={4} />
        {pulses && lab.pulses_in_window.map(t => <L key={t} plain c={ink.rival} dash="2 2" p={[[o + 24 + 210 * t / 400, 78], [o + 24 + 210 * t / 400, 158]]} />)}
        <L plain c={ink.exc} sw={1.3} p={tr(lab.A, 112)} /><T x={o + 4} y={106} a="start" c={ink.exc}>A</T>
        <L plain c={ink.b} sw={1.3} p={tr(lab.B, 152)} /><T x={o + 4} y={146} a="start" c={ink.b}>B</T>
        <T x={o + 234} y={168} a="end" c={ink.muted}>400 ms</T>
        {pulses && <g><C x={o + 120} y={212} r={28} c={ink.axis} fill="none" />
          {lab.B_phase_20ms.map((p, i) => <C key={i} x={o + 120 + 28 * Math.cos(p)} y={212 - 28 * Math.sin(p)} r={1.6} c={ink.b} fill={ink.b} sw={0.6} />)}
          <T x={o + 160} y={216} a="start" c={ink.muted}>B, 20 ms</T><T x={o + 160} y={229} a="start" c={ink.muted}>after pulses</T></g>}
      </g>; }}
  </Canvas>;
}

export function WiringLab() {
  const [wiring, setWiring] = useState(WIRINGS[1]), [pulses, setPulses] = useState(false);
  const r = F2row(wiring, pulses), n = results.F2.n_pulses, null95 = results.F2.null95;
  return <FlowLab id="osc-wiring-lab" label="Coupled or common input: phase locking, lag and the pulse test">
    <WiringCanvas wiring={wiring} pulses={pulses} />
    <FlowControls>
      <FlowChoice label="Wiring" options={WIRINGS.map((w, k) => [w, `${k + 1}`])} value={wiring} onChange={setWiring} />
      <FlowChoice label="Pulses into A" options={[[false, 'off'], [true, 'on']]} value={pulses} onChange={setPulses} />
    </FlowControls>
    <FlowReadout>
      Wiring {WIRINGS.indexOf(wiring) + 1}, <em>{wiring}</em>: phase-locking value median <strong>{f2(median(r.plv))}</strong>{wiring === 'no link' ? '' : <>, lag (B behind A; negative: B ahead) median <strong>{lagText(median(r.lag))}</strong></>} (20 runs).{' '}
      {pulses ? <>B's phase 20 ms after the {n} pulses: concentration median <strong>{f2(median(r.B20))}</strong>, above the chance level {f2(null95)} in <strong>{r.above20} of 20</strong> runs.</>
        : <>Switch the pulses on to ask whether a reset of A reaches B.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 3: what attention raised */

const CHANGES = [['rate +20%', 'rate +20 %'], ['power +69%', 'power +69 %'], ['both', 'both'], ['timing', 'timing']];
const MEASURES = [['plv_ratio', 'PLV'], ['ppc_ratio', 'PPC'], ['sfc_ratio', 'spike field'], ['matched_ratio', 'matched PPC']];

function RatioCanvas({ d }) {
  const all = MEASURES.flatMap(([k]) => d[k]);
  const lo = Math.min(0.8, ...all), hi = Math.max(1.6, ...all);
  return <Canvas fit label="Ratio of each measure to the base condition, one mark per run, for PLV, PPC, spike-field coherence and matched PPC, with a line at 1 (no change) and a band from 0.9 to 1.1." max={300} height={208}>
    {E => { const x0 = 40, x1 = E - 6, Y = v => 170 - 150 * (v - lo) / (hi - lo); /* height 208 leaves room under the two-line names */
      return <g>
        <R x={x0} y={Y(1.1)} w={x1 - x0} h={Y(0.9) - Y(1.1)} c="none" fill={ink.muted} o={0.15} r={0} />
        <L plain c={ink.axis} p={[[x0, 20], [x0, 170], [x1, 170]]} />
        <L plain c={ink.neutral} dash="3 3" p={[[x0, Y(1)], [x1, Y(1)]]} />
        {[0.8, 1, 1.2, 1.4, 1.6, 1.8, 2].filter(v => v >= lo && v <= hi).map(v => <T key={v} x={x0 - 4} y={Y(v) + 3.5} a="end" c={ink.muted}>{v.toFixed(1)}</T>)}
        {MEASURES.map(([k, name], j) => { const cx = x0 + (x1 - x0) * (j + 0.5) / 4; return <g key={k}>
          {d[k].map((v, i) => <Mark key={i} x={cx - 9 + 18 * ((i * 7) % 20) / 19} y={Y(v)} c={k === 'sfc_ratio' ? ink.b : ink.exc} size={2} />)}
          <T x={cx} y={186} c={ink.muted}>{name.split(' ')[0]}</T>{name.includes(' ') && <T x={cx} y={199} c={ink.muted}>{name.split(' ').slice(1).join(' ')}</T>}
        </g>; })}
      </g>; }}
  </Canvas>;
}

export function AttentionLab() {
  const [change, setChange] = useState('rate +20%'), [noise, setNoise] = useState('4.0');
  const d = results.F3.noise[noise][change];
  const t = k => d[`${k}_t`];
  const iv = q => `${f3(q.mean - q.half)} to ${f3(q.mean + q.half)}`;
  return <FlowLab id="osc-attention-lab" label="What attention raised: four synchrony measures under a change of rate, power or timing">
    <RatioCanvas d={d} />
    <FlowControls>
      <FlowChoice label="Change from base" options={CHANGES} value={change} onChange={setChange} />
      <FlowChoice label="Field noise rms" options={[['1.0', '1'], ['4.0', '4']]} value={noise} onChange={setNoise} />
    </FlowControls>
    <FlowReadout>
      {change === 'timing' ? 'Only the locking of spikes to the rhythm changed.' : 'The locking of every spike to the rhythm is the same as in the base condition.'} Ratios to base, mean over 20 runs with its 95 % t interval:
      PLV <strong>{iv(t('plv_ratio'))}</strong>; PPC <strong>{iv(t('ppc_ratio'))}</strong>; spike-field coherence <strong>{iv(t('sfc_ratio'))}</strong>; PPC after matching on power and spike count <strong>{iv(d.matched_ratio_t)}</strong>.
    </FlowReadout>
    <p className="osc-caption-note">One mark per run; dashed line: no change; grey band: 0.9 to 1.1, the margin within which a ratio counts as level.</p>
  </FlowLab>;
}

/* ------------------------------------------------------------ lab 4: a rhythm in detection? */

const ROWS = [['rho 0', <span key="a">ρ<sub>AR</sub> 0</span>], ['rho 0.5', <span key="b">ρ<sub>AR</sub> .5</span>], ['rho 0.8', <span key="c">ρ<sub>AR</sub> .8</span>], ['rho 0.9', <span key="d">ρ<sub>AR</sub> .9</span>], ['no course', 'no course']];
const RHYTHMS = [[0, 'none'], [0.15, '.15'], [0.25, '.25'], [0.5, '.5']];

function BehaviourCanvas({ row }) {
  const ex = row.example, lo = Math.min(...ex), hi = Math.max(...ex), band = results.F4.band;
  const tests = [['shuffle', 'shuffle', ink.rival], ['detrend4', 'detrend-only', ink.inh], ['ar1', 'AR(1) surrogate', ink.exc]];
  return <Canvas fit label="Top: the group's detection rate against delay in one simulated experiment of this row. Bottom: the share of 400 experiments that each test calls rhythmic, with the band expected when the test holds its 5 % rate." max={300} height={212}>
    {E => { const x0 = 30, x1 = E - 6, bx = v => x0 + (x1 - x0) * v;
      return <g>
        <L plain c={ink.axis} p={[[x0, 24], [x0, 80], [x1, 80]]} />
        <L plain c={ink.neutral} sw={1.5} p={ex.map((v, i) => [x0 + (x1 - x0) * i / (ex.length - 1), 76 - 48 * (v - lo) / Math.max(hi - lo, 1e-9)])} />
        <T x={x1} y={94} a="end" c={ink.muted}>delay 100 to 1,080 ms</T>
        <T x={x0} y={14} a="start" c={ink.muted}>detection rate</T>
                {tests.map(([k, name, c], j) => { const y = 120 + 30 * j; return <g key={k}>
          <R x={bx(band[0])} y={y - 2} w={bx(band[1]) - bx(band[0])} h={14} c="none" fill={ink.muted} o={0.3} r={0} />
          <R x={x0} y={y} w={Math.max(0.5, bx(row.called[k]) - x0)} h={10} c={c} fill={c} o={0.7} r={0} />
          <T x={x0} y={y - 6} a="start" c={c}>{`${name}: ${pct(row.called[k])}`}</T>
        </g>; })}
        <T x={x1} y={204} a="end" c={ink.muted}>{`grey: ${(100 * band[0]).toFixed(1)}% to ${(100 * band[1]).toFixed(2)}%`}</T>
      </g>; }}
  </Canvas>;
}

export function BehaviourLab() {
  const [course, setCourse] = useState('rho 0.8'), [rhythm, setRhythm] = useState(0);
  const name = rhythm && course === 'rho 0.8' ? `rho 0.8, rhythm ${rhythm}` : course;
  const row = results.F4.rows.find(r => r.row === name);
  const shownRhythm = name.includes('rhythm') ? rhythm : 0;
  return <FlowLab id="osc-behaviour-lab" label="A rhythm in detection? Two tests on simulated experiments with and without a rhythm">
    <BehaviourCanvas row={row} />
    <FlowControls>
      <FlowChoice label="Each person's own course" options={ROWS} value={course} onChange={setCourse} />
      <FlowChoice label="6 Hz rhythm (only with .8)" options={RHYTHMS} value={rhythm} onChange={setRhythm} />
    </FlowControls>
    <FlowReadout>
      {shownRhythm ? <>A real 6 Hz rhythm of logit amplitude {String(shownRhythm)} is present.</> : <>There is <strong>no rhythm</strong> in these experiments{course === 'no course' ? ', and no course over delays either' : ''}.</>}{' '}
      {rhythm && course !== 'rho 0.8' ? <>(The rhythm rows were run with ρ<sub>AR</sub> .8 only, so none is added here.) </> : null}
      Called rhythmic at p &lt; .05: shuffle-in-time <strong>{pct(row.called.shuffle)}</strong>, AR(1) surrogate <strong>{pct(row.called.ar1)}</strong>, detrend-only <strong>{pct(row.called.detrend4)}</strong> of {results.F4.experiments} experiments.
    </FlowReadout>
  </FlowLab>;
}

export const labHelpers = { median, span, pct, sb };
