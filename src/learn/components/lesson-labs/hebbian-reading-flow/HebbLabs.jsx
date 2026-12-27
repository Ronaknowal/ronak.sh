import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Figure, ink, Key } from './HebbShared.jsx';
import { median, Plot, supTen } from './HebbPlots.jsx';
import { NodFigure, WindowFigure } from './HebbSchematics.jsx';
import { e1, e3, e4 } from '../../../data/hebbian-results.js';

/* Labs of the lesson Hebbian Learning & Synaptic Plasticity.  Labs A, C and D read the saved finals
 * through hebbian-results.js; nothing is simulated in the browser.  Lab B computes the window
 * exactly from its formula. */

const fx = (v, d = 2) => v.toFixed(d).replace('-', '−');
const big = v => (v >= 1e4 ? `${fx(v / 10 ** Math.floor(Math.log10(v)), 2)} × ${supTen(Math.floor(Math.log10(v)))}` : v >= 0.01 ? fx(v, 3) : `${fx(v / 10 ** Math.floor(Math.log10(v)), 2)} × ${supTen(Math.floor(Math.log10(v)))}`);

/* ---------------------------------------------------------------- Lab A: the brakes */

export const LAB_RULES = [
  ['hebb', 'plain Hebb'], ['cov', 'covariance'], ['leak0.98', 'leak 0.98 λ₁(Qₓ)'], ['leak1.02', 'leak 1.02 λ₁(Qₓ)'],
  ['clip', 'hard bounds'], ['oja', 'Oja, raw'], ['oja_c', 'Oja, centred'],
];

export function BrakesLab() {
  const [rule, setRule] = useState('hebb');
  const [k, setK] = useState(0);
  const R = e1.apart.rules[rule];
  const len = R.final_norm[k], g = R.groups[k];
  const names = [['altos', ink.alto], ['tenors', ink.tenor], ['soloist', ink.solo], ['drone', ink.drone]];
  const dir = names.map(([n]) => g[n] / len);
  const cos = R.cos_pc1[k], cl = R.cos_loud[k];
  const med = R.norm_median.map((v, i) => [i === 0 ? 1 : 500 * i, v]).filter(([, v]) => v !== null);
  return <FlowLab id="hebb-brakes-lab" label="One rule, one choir: where the weights end up pointing, and how their length changed over 20,000 bars">
    <Figure id="lab-a">
      <GroupBars values={dir} names={names} label={`Mean final weight of each group of voices in choir ${2901 + k} under ${LAB_RULES.find(r => r[0] === rule)[1]}, divided by the length of the whole weight vector, ${big(len)}: altos ${fx(dir[0], 3)}, tenors ${fx(dir[1], 3)}, soloist ${fx(dir[2], 3)}, drone ${fx(dir[3], 3)}.`} />
      <Plot label={`Weight length against bars heard, logarithmic axis: the median of twenty choirs as a line, this choir's final length ${big(len)} as a ring at 20,000 bars.`}
        x={{ lo: 0, hi: 20000, ticks: [0, 10000, 20000], name: 'bars heard', fmt: t => t.toLocaleString('en-GB') }}
        y={{ lo: 1e-10, hi: 1e140, log: true, ticks: [1e-10, 1e40, 1e90, 1e140], name: '|w|', fmt: t => supTen(Math.round(Math.log10(t))) }}
        series={[{ pts: med, c: ink.warn }, { pts: [[20000, len]], c: ink.text, marks: true, marksOnly: true, size: 4, hollow: true }]} height={150} left={48} />
    </Figure>
    <Key items={[{ name: 'median of 20 choirs', c: ink.warn, line: true }, { name: 'this choir at the end', c: ink.text, hollow: true }]} />
    <FlowControls>
      <FlowChoice label="Rule" options={LAB_RULES} value={rule} onChange={setRule} />
      <FlowSlider name="Choir" value={k} min={0} max={19} step={1} onChange={x => setK(Math.round(x))} format={x => String(2901 + Math.round(x))} />
    </FlowControls>
    <FlowReadout>
      Length after 20,000 bars: <strong>{big(len)}</strong> (it started at {fx(R.norm_start, 3)}). Direction: cosine <strong>{fx(cos, 3)}</strong> with PC1 (the altos), <strong>{fx(cl, 3)}</strong> with the mean-rate direction (the drone).
      {rule === 'clip' && <> Weights at the upper bound: <strong>{R.at_top[k]} of 12</strong>.</>}
    </FlowReadout>
  </FlowLab>;
}

function GroupBars({ values, names, label }) {
  return <Plot label={label} x={{ lo: -0.5, hi: 3.5, ticks: [0, 1, 2, 3], name: '', fmt: i => names[i][0] }} y={{ lo: -1, hi: 1, ticks: [-1, 0, 1], name: 'group mean ÷ |w|' }}
    series={values.map((v, i) => ({ pts: [[i, 0], [i, v]], c: names[i][1], sw: 16 }))} height={130} left={34} />;
}

/* ---------------------------------------------------------------- Lab B: the window */

export function WindowLab() {
  const [lag, setLag] = useState(10);
  const [ratio, setRatio] = useState(1.05);
  const dw = lag >= 0 ? Math.exp(-lag / 20) : -ratio * Math.exp(lag / 20);
  const integral = 20 * (1 - ratio);
  return <FlowLab id="hebb-window-lab" label="One spike pair on the window: move the lag and change the balance of the two sides">
    <WindowFigure lag={lag} ratio={ratio} />
    <FlowControls>
      <FlowSlider name="Lag, post minus pre (ms)" value={lag} min={-60} max={60} step={2} onChange={x => setLag(Math.round(x))} format={x => `${Math.round(x) > 0 ? '+' : ''}${Math.round(x)}`.replace('-', '−')} />
      <FlowChoice label="A₋τ₋ ÷ A₊τ₊" options={[[0.95, '0.95'], [1.0, '1.00'], [1.05, '1.05'], [1.1, '1.10']]} value={ratio} onChange={setRatio} />
    </FlowControls>
    <FlowReadout>
      This pair changes the weight by <strong>{dw > 0 ? '+' : ''}{fx(dw, 3)} A₊</strong> (τ₊ = τ₋ = 20 ms){lag === 0 ? ': at a lag of exactly 0, the same time step, our program counts the pair as pre before post' : ''}.
      {' '}The whole window adds up to <strong>{integral > 0 ? '+' : ''}{fx(integral, 1)} A₊·ms</strong>: {integral < 0 ? 'unrelated spike pairs weaken a weight on average' : integral > 0 ? 'unrelated spike pairs strengthen a weight on average' : 'unrelated pairs leave a weight unchanged on average'}.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: leaders and echoes */

const GROUPS = [['leaders', ink.alto], ['echoes', ink.warn], ['alone', ink.neutral]];

function Bars({ values, label, unit, height = 120 }) {
  const hi = Math.max(1e-9, ...values.map(v => Math.abs(v)));
  return <Plot label={label} x={{ lo: -0.5, hi: 2.5, ticks: [0, 1, 2], name: '', fmt: i => GROUPS[i][0] }} y={{ lo: -hi, hi, ticks: [-hi, 0, hi], name: unit, fmt: t => (t === 0 ? '0' : fx(t, Math.abs(t) < 0.1 ? 4 : 2)) }}
    series={values.map((v, i) => ({ pts: [[i, 0], [i, v]], c: GROUPS[i][1], sw: 14 }))} height={height} left={52} />;
}

export function EchoLab() {
  const [delay, setDelay] = useState(10);
  const [bin, setBin] = useState(50);
  const D = e3.drift.delays.find(x => x.delay_ms === delay);
  const stdp = GROUPS.map(([g]) => median(D.groups[g].stdp));
  const rr = GROUPS.map(([g]) => median(D.groups[g][`rate_rule_${bin}ms`]));
  const pos = GROUPS.map(([g]) => D.groups[g].stdp.filter(v => v > 0).length);
  const rpos = GROUPS.map(([g]) => D.groups[g][`rate_rule_${bin}ms`].filter(v => v > 0).length);
  return <FlowLab id="hebb-echo-lab" label="Leaders, echoes and voices alone: which way does each rule push each group, for a chosen echo delay and bin width">
    <Figure id="lab-c">
      <Bars values={stdp} unit="STDP drift (A₊ per voice per s)" label={`STDP drift with the weights held, median of ten choirs, echo delay ${delay} ms: leaders ${fx(stdp[0], 3)}, echoes ${fx(stdp[1], 3)}, alone ${fx(stdp[2], 3)} A plus per voice per second.`} />
      <Bars values={rr} unit={`rate rule, ${bin} ms bins`} label={`Rate rule, covariance of spike counts in ${bin} millisecond bins, median of ten choirs: leaders ${fx(rr[0], 4)}, echoes ${fx(rr[1], 4)}, alone ${fx(rr[2], 4)}.`} />
    </Figure>
    <Key items={GROUPS.map(([g, c]) => ({ name: g, c, shape: 'square' }))} />
    <FlowControls>
      <FlowChoice label="Echo delay" options={[[5, '5 ms'], [10, '10 ms'], [20, '20 ms'], [40, '40 ms']]} value={delay} onChange={setDelay} />
      <FlowChoice label="Rate-rule bin" options={[[5, '5 ms'], [10, '10 ms'], [20, '20 ms'], [50, '50 ms'], [100, '100 ms']]} value={bin} onChange={setBin} />
    </FlowControls>
    <FlowReadout>
      STDP pushes the echoes <strong>{stdp[1] < 0 ? 'down' : 'up'}</strong> (up in {pos[1]} of 10 choirs) and the leaders <strong>{stdp[0] < 0 ? 'down' : 'up'}</strong> (up in {pos[0]} of 10).
      {' '}The rate rule with {bin} ms bins pushes the echoes <strong>{rr[1] < 0 ? 'down' : 'up'}</strong> (up in {rpos[1]} of 10) and the leaders <strong>{rr[0] < 0 ? 'down' : 'up'}</strong> (up in {rpos[0]} of 10).
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab D: the late nod */

export function NodLab() {
  const [tau, setTau] = useState(1);
  const [delay, setDelay] = useState(1);
  const row = e4.find(r => r.delay_s === delay && r.rule === 'trace' && r.tau_elig_s === tau);
  return <FlowLab id="hebb-nod-lab" label="The trace and the nod: choose the trace's time constant and the nod's delay">
    <NodFigure tau={tau} delay={delay} />
    <FlowControls>
      <FlowChoice label="Trace time constant" options={[[0.1, '0.1 s'], [0.3, '0.3 s'], [1, '1 s'], [3, '3 s'], [10, '10 s']]} value={tau} onChange={setTau} />
      <FlowChoice label="Nod after" options={[[0.5, '0.5 s'], [1, '1 s'], [2, '2 s']]} value={delay} onChange={setDelay} />
    </FlowControls>
    <FlowReadout>
      Voice 3 ends with the largest weight in <strong>{row.first} of 20</strong> choirs; its weight stands a median <strong>{fx(median(row.z), 1)}</strong> standard deviations above the other voices' (2,000 bars).
    </FlowReadout>
  </FlowLab>;
}
