import { Canvas, Figure, ink, Key, L, Mark, R, T, Tc } from './SysShared.jsx';
import results from '../../../data/systems-results.js';

/* Drawings for Signals and Systems for Neuroengineering.  Every trace is a drawing or a
 * simulation of ours, never a recording.  Colours keep one meaning in every drawing:
 * neutral for what really happens (raw spike, true voltage), amber for what runs while
 * recording and the rest response, blue for what runs afterwards or is measured during the
 * activity, salmon for what is invented or lost.  Labels have lines of their own, or are
 * named in the key under the drawing; no line is drawn through a label's height. */

export const { e1, e2, e3, worked } = results;
/* Rounded once, half away from zero, so that 0.565 prints as 0.57 whatever its last binary digit. */
const round = (v, k) => Math.sign(v) * Math.round(Math.abs(v) * 10 ** k + 1e-6) / 10 ** k;
export const d2 = v => (Math.abs(v) < 0.005 ? '0.00' : round(v, 2).toFixed(2)).replace('-', '−');
export const d3 = v => (Math.abs(v) < 0.0005 ? '0.000' : round(v, 3).toFixed(3)).replace('-', '−');
export const pc = (v, d = 1) => `${(100 * v).toFixed(d).replace('-', '−')}%`;
export const caseOf = (order, lo, width) => e1.cases.find(c => c.order === order && c.lo === lo && c.width === width);
const log = Math.log10;

/* ------------------------------------------------- 1. the car over the speed bumps */

const bounce = t => (t < 0 ? 0 : Math.exp(-t / 0.35) * Math.sin(2 * Math.PI * t / 0.9) / 0.62);

export function CarFigure() {
  return <Figure id="car">
    <Canvas label="The car over the speed bumps, a drawing with invented numbers. Top: one bump and the body's bounce: up, once below its rest height, then still. Middle: three bumps a car-length apart; each makes the same bounce, shifted, and the body follows their sum. Bottom: the dash-cam film smoothed afterwards with frames before and after each instant: the smoothed body starts to rise before the wheel reaches the bump." height={252}>
      {E => {
        const left = 8, right = E - 8, out = [];
        const x = t => left + (right - left) * (t + 0.3) / 3.3;
        const row = (base, name, f, c, key, extra) => {
          out.push(<T key={`n${key}`} x={left} y={base - 44} a="start" c={ink.text} b>{name}</T>);
          out.push(<L key={`a${key}`} plain c={ink.axis} sw={1} dash="2 3" p={[[left, base], [right, base]]} />);
          if (extra) extra.forEach(e => out.push(e));
          out.push(<L key={`w${key}`} plain c={c} sw={2.2} p={Array.from({ length: 121 }, (_, i) => { const t = -0.3 + 3.3 * i / 120; return [x(t), base - 26 * f(t)]; })} />);
        };
        const bump = (t0, key, base) => <L key={key} plain c={ink.neutral} sw={1.4} close fill={ink.neutral} o={0.35} p={[[x(t0) - 4, base + 12], [x(t0), base + 6], [x(t0) + 4, base + 12]]} />;
        row(62, 'one bump: one bounce', t => bounce(t), ink.shared, 'one', [bump(0, 'b1', 62)]);
        row(146, 'three bumps: the bounces add', t => bounce(t) + bounce(t - 0.7) + bounce(t - 1.4), ink.shared, 'three',
          [bump(0, 'b2', 146), bump(0.7, 'b3', 146), bump(1.4, 'b4', 146),
            ...[0, 0.7, 1.4].map(s => <L key={`c${s}`} plain c={ink.line} sw={1} dash="3 3" p={Array.from({ length: 121 }, (_, i) => { const t = -0.3 + 3.3 * i / 120; return [x(t), 146 - 26 * bounce(t - s)]; })} />)]);
        const smooth = t => { let s = 0, w = 0; for (let k = -12; k <= 12; k += 1) { const u = k * 0.03, g = Math.exp(-((u / 0.15) ** 2)); s += g * bounce(t + u); w += g; } return s / w; };
        row(224, 'the film, smoothed afterwards', smooth, ink.adapted, 'film', [bump(0, 'b5', 224)]);
        out.push(<T key="early" x={right} y={248} a="end" c={ink.warn}>rises before the bump</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the body, as it moves', c: ink.shared, line: true }, { name: 'each bump’s own bounce', c: ink.line, line: true, dash: '3 3' }, { name: 'the film, smoothed with frames before and after', c: ink.adapted, line: true }]} />
    <p className="sys-caption-note">A drawing; the shapes and spacings are invented. The swing below the rest line is the part of the car that maps onto the spike band of section 6, not onto a cell’s membrane, which does not swing back.</p>
  </Figure>;
}

/* ------------------------------------------------- 2. the chain of systems */

const CHAIN = [
  ['synapse', 'a brief opening', t => (t < 0.05 ? 0 : Math.exp(-(t - 0.05) / 0.12))],
  ['membrane', 'rises, leaks away', t => (t < 0.05 ? 0 : (Math.exp(-(t - 0.05) / 0.4) - Math.exp(-(t - 0.05) / 0.12)) * 1.9)],
  ['electrode', 'passes a share', t => (t < 0.05 ? 0 : (t < 0.09 ? 1 : 0) - 0.25 * Math.exp(-(t - 0.05) / 0.5))],
  ['band', 'swings back', t => (t < 0.05 ? 0 : Math.exp(-(t - 0.05) / 0.08) * Math.cos(2 * Math.PI * (t - 0.05) / 0.32))],
];

export function ChainFigure() {
  return <Figure id="chain">
    <Canvas label="Four systems in a row, from top to bottom: the synapse, the membrane, the electrode and the amplifier with its band. Beside each, a sketch of its answer to one brief event. A recording is the input passed through all four in turn." height={4 * 46 + 10}>
      {E => {
        const out = [], sx = Math.max(E * 0.58, E - 110), right = E - 6;
        CHAIN.forEach(([name, what, f], i) => {
          const y0 = 8 + i * 46;
          out.push(<R key={`b${i}`} x={2} y={y0} w={sx - 14} h={36} c={ink.line} />);
          out.push(<T key={`n${i}`} x={8} y={y0 + 15} a="start" c={ink.text} b>{name}</T>);
          out.push(<Tc key={`w${i}`} x={8} y={y0 + 29} a="start" c={ink.muted} lo={4} hi={sx - 16}>{what}</Tc>);
          out.push(<L key={`ax${i}`} plain c={ink.axis} sw={1} dash="2 3" p={[[sx, y0 + 24], [right, y0 + 24]]} />);
          out.push(<L key={`h${i}`} plain c={i < 2 ? ink.shared : ink.adapted} sw={2} p={Array.from({ length: 80 }, (_, k) => { const t = k / 79; return [sx + (right - sx) * t, y0 + 24 - 18 * f(t)]; })} />);
          if (i < 3) out.push(<L key={`ar${i}`} c={ink.line} sw={1.2} p={[[20, y0 + 37], [20, y0 + 45]]} head={4} />);
        });
        return out;
      }}
    </Canvas>
    <p className="sys-caption-note">Sketches, not simulations. Each answer to one brief event is drawn on the right over the same short span of time.</p>
  </Figure>;
}

/* ------------------------------------------------- 3. frequency response */

export const membraneGain = f => 1 / Math.sqrt(1 + (2 * Math.PI * f * 0.01) ** 2);
export const bandGain = (f, lo = 300, order = 2, hi = 6000) => 1 / Math.sqrt(1 + (lo / f) ** (2 * order)) / Math.sqrt(1 + (f / hi) ** (2 * order));

export function FrequencyFigure() {
  const fc = worked.membrane.fc_Hz;
  return <Figure id="frequency">
    <Canvas label={`How much of a steady wave survives, against its frequency, both on logarithmic axes from 10 Hz to 10 kHz. The membrane with a 10 ms time constant passes slow waves whole and falls from its corner at ${fc.toFixed(1)} Hz, ten times per decade. The spike band, 300 to 6000 Hz with second-order edges, passes a middle range and falls on both sides.`} height={194}>
      {E => {
        const left = 34, right = E - 10, top = 26, bottom = 136, out = [];
        const x = f => left + (right - left) * (log(f) - 1) / 3;
        const y = g => top + (bottom - top) * (-log(Math.max(g, 1e-3))) / 3;
        [1, 0.1, 0.01, 0.001].forEach(g => {
          out.push(<L key={`g${g}`} plain c={ink.axis} sw={0.6} p={[[left, y(g)], [right, y(g)]]} />);
          out.push(<T key={`gl${g}`} x={left - 4} y={y(g) + 3.5} a="end" c={ink.axis}>{String(g)}</T>);
        });
        [10, 100, 1000, 10000].forEach(f => out.push(<Tc key={`f${f}`} x={x(f)} y={bottom + 19} c={ink.axis} lo={1} hi={E - 1}>{f >= 1000 ? `${f / 1000}k` : String(f)}</Tc>));
        const pts = g => Array.from({ length: 161 }, (_, i) => { const f = 10 ** (1 + 3 * i / 160); return [x(f), y(g(f))]; });
        out.push(<L key="mem" plain c={ink.shared} sw={2.2} p={pts(membraneGain)} />);
        out.push(<L key="band" plain c={ink.adapted} sw={2.2} p={pts(f => bandGain(f))} />);
        out.push(<Mark key="fc" x={x(fc)} y={y(membraneGain(fc))} shape="diamond" c={ink.shared} size={3.4} />);
        out.push(<T key="xl" x={right} y={bottom + 33} a="end" c={ink.muted}>frequency (Hz)</T>);
        out.push(<T key="yl" x={2} y={10} a="start" c={ink.muted}>share of the wave that survives</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'membrane, time constant 10 ms', c: ink.shared, line: true }, { name: `its corner, ${fc.toFixed(1)} Hz`, shape: 'diamond', c: ink.shared }, { name: 'spike band, 300–6000 Hz, second order each edge', c: ink.adapted, line: true }]} />
  </Figure>;
}

/* ------------------------------------------------- 4. one spike through the band */

export function SpikeFigure() {
  const c = caseOf(2, 300, 0.9), tr = c.trace;
  const shown = [['raw', ink.neutral, 2.2], ['forward-backward', ink.adapted, 2], ['causal', ink.shared, 2]];
  return <Figure id="spike">
    <Canvas label={`The broad waveform (${d2(c.raw_trough_to_peak_ms)} ms trough to peak) before and after the 300 to 6000 Hz band with second-order edges. Run causally, its trough keeps ${d3(c.causal.depth_kept)} of the depth and comes ${Math.abs(Math.round(c.causal.trough_shift_us))} microseconds early, and the rebound grows to ${d2(c.causal.rebound_over_trough)} times the trough. Run forward and backward, the trough stays within ${Math.round(c['forward-backward'].trough_shift_us)} microseconds with ${d3(c['forward-backward'].depth_kept)} of the depth, but the trace moves ${d3(c['forward-backward'].precursor)} of the depth before the spike has started.`} height={196}>
      {E => {
        const left = 8, right = E - 8, mid = 92, out = [];
        const x = t => left + (right - left) * (t + 1) / 4;
        const y = v => mid - 62 * v;
        out.push(<L key="zero" plain c={ink.axis} sw={1} dash="2 3" p={[[left, mid], [right, mid]]} />);
        out.push(<R key="pre" x={left} y={20} w={x(-0.4) - left} h={140} c="none" fill={ink.warn} o={0.12} sw={0} r={0} />);
        shown.forEach(([name, col, sw]) => out.push(<L key={name} plain c={col} sw={sw} p={tr.t_ms.map((t, i) => [x(t), y(tr[name][i])])} />));
        out.push(<Mark key="tr" x={x(0)} y={y(-1)} shape="circle" c={ink.neutral} size={3.4} />);
        out.push(<Mark key="ctr" x={x(c.causal.trough_shift_us / 1000)} y={y(-c.causal.depth_kept)} shape="triangle" c={ink.shared} size={3.6} />);
        [-1, 0, 1, 2, 3].forEach(t => out.push(<Tc key={`t${t}`} x={x(t)} y={176} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>));
        out.push(<T key="xl" x={right} y={190} a="end" c={ink.muted}>ms from the true trough</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the spike before the band', c: ink.neutral, line: true }, { name: 'causal (as while recording)', c: ink.shared, line: true }, { name: 'forward-backward (afterwards)', c: ink.adapted, line: true }, { name: 'the true trough', shape: 'circle', c: ink.neutral }, { name: 'the causal trough', shape: 'triangle', c: ink.shared }]} />
    <p className="sys-caption-note">The shaded strip on the left is time before the spike begins. Only the forward-backward trace moves there. Simulation of ours on the signalling lesson’s waveform, drawn on a window long enough for its rebound to end.</p>
  </Figure>;
}

/* ------------------------------------------------- 5. the over-prediction against depolarization */

export function OverFigure() {
  const rates = Object.keys(e2.rates).map(Number).sort((a, b) => a - b);
  const pts = rates.map(r => [e2.rates[r].dV.median, e2.rates[r].arms['rest response'].mean_err.median, e2.rates[r].claimed]);
  const dE = worked.overshoot.dE;
  return <Figure id="over">
    <Canvas label={`How much the response measured at rest over-predicts the mean depolarization, against the depolarization itself, for six input rates (simulation). The points lie on the curve dV over (${dE} mV minus dV). The over-prediction passes 10 % at ${worked.overshoot.ten_percent_at.toFixed(2)} mV. Rates above 15 mV are drawn hollow: a real cell would be firing there.`} height={200}>
      {E => {
        const left = 34, right = E - 10, top = 26, bottom = 146, out = [];
        const x = v => left + (right - left) * v / 22;
        const y = v => bottom - (bottom - top) * v / 0.5;
        [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={v === 0.1 ? 1.1 : 0.6} dash={v === 0.1 ? '4 3' : undefined} p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`gl${v}`} x={left - 4} y={y(v) + 3.5} a="end" c={ink.axis}>{`${Math.round(v * 100)}%`}</T>);
        });
        [0, 5, 10, 15, 20].forEach(v => out.push(<Tc key={`x${v}`} x={x(v)} y={bottom + 19} c={ink.axis} lo={1} hi={E - 1}>{String(v)}</Tc>));
        out.push(<L key="lim" plain c={ink.warn} sw={1.2} dash="3 3" p={[[x(15), top], [x(15), bottom]]} />);
        out.push(<L key="curve" plain c={ink.shared} sw={2} p={Array.from({ length: 81 }, (_, i) => { const v = 22 * i / 80; return [x(v), y(v / (dE - v))]; })} />);
        pts.forEach(([v, e, claimed], i) => out.push(<Mark key={`p${i}`} x={x(v)} y={y(e)} shape="circle" c={ink.text} hollow={!claimed} size={3.6} />));
        out.push(<T key="xl" x={right} y={bottom + 33} a="end" c={ink.muted}>mean depolarization above rest (mV)</T>);
        out.push(<T key="yl" x={2} y={10} a="start" c={ink.muted}>over-prediction of the mean</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'ΔV/(ΔE − ΔV), ΔE = 65 mV', c: ink.shared, line: true }, { name: 'simulated, 10 runs each (median)', shape: 'circle', c: ink.text }, { name: 'above 15 mV: spikes blocked', shape: 'circle', c: ink.text, hollow: true }, { name: '15 mV', c: ink.warn, line: true, dash: '3 3' }]} />
  </Figure>;
}

/* ------------------------------------------------- 6. the synapse that tires */

export function TiringFigure() {
  const phis = ['0.2', '0.5', '0.8'], rates = [1, 2, 5, 10, 20, 50];
  const shapes = { '0.2': 'square', '0.5': 'circle', '0.8': 'triangle' };
  const cols = { '0.2': ink.neutral, '0.5': ink.shared, '0.8': ink.adapted };
  return <Figure id="tiring">
    <Canvas label="The share of the first answer that a synapse which tires still gives, on average, in a random train, against the train's rate from 1 to 50 Hz on a logarithmic axis, for three choices of the share lost per input. Lines: 1 over (1 plus phi times rate times 0.5 s). Marks: simulated trains. The first answer over-predicts a train's mean by the inverse of this share." height={194}>
      {E => {
        const left = 34, right = E - 10, top = 26, bottom = 138, out = [];
        const x = r => left + (right - left) * log(r) / log(50);
        const y = v => bottom - (bottom - top) * v;
        [0, 0.25, 0.5, 0.75, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.6} p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`gl${v}`} x={left - 4} y={y(v) + 3.5} a="end" c={ink.axis}>{v.toFixed(2)}</T>);
        });
        rates.forEach(r => out.push(<Tc key={`x${r}`} x={x(r)} y={bottom + 19} c={ink.axis} lo={1} hi={E - 1}>{String(r)}</Tc>));
        phis.forEach(p => {
          out.push(<L key={`l${p}`} plain c={cols[p]} sw={1.8} p={Array.from({ length: 81 }, (_, i) => { const r = 50 ** (i / 80); return [x(r), y(1 / (1 + Number(p) * r * 0.5))]; })} />);
          rates.forEach(r => out.push(<Mark key={`m${p}${r}`} x={x(r)} y={y(e3.trains[p][String(r)].random_sim)} shape={shapes[p]} c={cols[p]} size={3} />));
        });
        out.push(<T key="xl" x={right} y={bottom + 33} a="end" c={ink.muted}>rate of the train (Hz)</T>);
        out.push(<T key="yl" x={2} y={10} a="start" c={ink.muted}>share of the first answer</T>);
        return out;
      }}
    </Canvas>
    <Key items={phis.map(p => ({ name: `φ = ${p}`, shape: shapes[p], c: cols[p] }))} />
    <p className="sys-caption-note">Time-invariant: the same train later gives the same answers later. Not additive: two trains together give less than the two answers added.</p>
  </Figure>;
}
