import { useId } from 'react';
import { C, Canvas, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './SysShared.jsx';
import { Synapse, synapsePoint } from '../anatomy/Synapse.jsx';
import { MembranePatch } from '../anatomy/MembranePatch.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { Neuron } from '../anatomy/Neuron.jsx';
import { Headstage } from '../anatomy/Chip.jsx';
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

/** Small drawings of the four objects of the chain, about 26 by 20 units, top-left at (x, y):
 *  a bouton on a dendrite, a patch of bilayer with an open channel, a microwire's tip beside a
 *  cell body, and the headstage that carries the amplifier. */
function chainIcon(i, x, y) {
  const k = `ic${i}`;
  if (i === 0) return [<Units key={k}><Synapse at={{ x: x + 13, y: y + 14.5, scale: 0.27 }} post="shaft" vesicles={12} receptors={false} /></Units>];
  if (i === 1) return [
    <Units key={k}><MembranePatch at={{ x, y: y + 10, scale: 1.3 }} width={20} solutions={false} proteins={[{ x: 10, kind: 'channel', state: 'open' }]} /></Units>,
    <L key={`${k}e`} c={ink.shared} sw={1.2} p={[[x + 13, y], [x + 13, y + 20]]} head={3} />,
  ];
  if (i === 2) return [<Units key={k}>
    <Neuron at={{ x: x + 8, y: y + 12, scale: 0.3 }} axon={150} length={6} myelin={false} terminals={false} />
    <Microwire at={{ x: x + 19, y: y + 14, rotate: 14 }} length={15} width={2.4} bare={4} />
  </Units>];
  return [<Units key={k}><Headstage at={{ x: x + 2, y: y + 1, scale: 0.5 }} contacts={6} /></Units>];
}

export function ChainFigure() {
  return <Figure id="chain">
    <Canvas label="Four systems in a row, from top to bottom: the synapse, the membrane, the electrode in the tissue and the amplifier with its band, each with a small drawing of the object: a bouton on a dendrite, a patch of lipid bilayer with an open ion channel, a microwire's bare tip beside a cell body, and the headstage, a small board carrying the amplifier chip, with the electrode's connector on its underside. Beside each, a sketch of its answer to one brief event, all on the same span of time. A recording is the input passed through all four in turn; in frequency their responses multiply, H = H1 H2 H3 H4." height={4 * 50 + 50}>
      {E => {
        const out = [], sx = Math.max(E * 0.58, E - 110), right = E - 6;
        CHAIN.forEach(([name, what, f], i) => {
          const y0 = 8 + i * 50;
          out.push(<R key={`b${i}`} x={2} y={y0} w={sx - 14} h={40} c={ink.line} />);
          out.push(...chainIcon(i, sx - 40, y0 + 2));
          out.push(<T key={`n${i}`} x={8} y={y0 + 15} a="start" c={ink.text} b>{name}</T>);
          out.push(<Tc key={`w${i}`} x={8} y={y0 + 34} a="start" c={ink.muted} lo={4} hi={sx - 16}>{what}</Tc>);
          out.push(<L key={`ax${i}`} plain c={ink.axis} sw={1} dash="2 3" p={[[sx, y0 + 28], [right, y0 + 28]]} />);
          out.push(<L key={`h${i}`} plain c={i < 2 ? ink.shared : ink.adapted} sw={2} p={Array.from({ length: 80 }, (_, k) => { const t = k / 79; return [sx + (right - sx) * t, y0 + 28 - 18 * f(t)]; })} />);
          if (i < 3) out.push(<L key={`ar${i}`} c={ink.line} sw={1.2} p={[[20, y0 + 41], [20, y0 + 49]]} head={4} />);
        });
        const ty = 8 + 4 * 50 + 4;
        out.push(<L key="tl" c={ink.axis} sw={1.2} p={[[sx, ty], [right, ty]]} />);
        out.push(<T key="tll" x={right} y={ty + 14} a="end" c={ink.muted}>time, same span</T>);
        out.push(<T key="hh" x={2} y={ty + 14} a="start" c={ink.text}>H = H₁·H₂·H₃·H₄</T>);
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

/* ------------------------------------------------- drawings of the objects
 * Schematic.  Colours keep the page's meanings: neutral for what really happens, amber for
 * what runs while recording and the rest response, blue for what runs afterwards, salmon for
 * what is invented or lost. */

/** A patch of membrane with a synapse: the capacitor, the leak with its battery, the switched synaptic conductance with its own. */
export function PatchFigure() {
  const k = 2.4, rest = 65, above = 15;
  return <Figure id="patch">
    <Canvas max={236} height={236} label={`A patch of membrane as a circuit. Between the outside and the inside stand three branches side by side: the membrane's capacitance; the leak, a conductance g L with a battery at the resting potential, minus 65 millivolts; and the synapse, a conductance g e that a switch opens for a few milliseconds, with a battery at its reversal potential, 0 millivolts. Below, the driving force: at rest the voltage has 65 millivolts to climb to the reversal potential; ${above} millivolts above rest it has ${rest - above} left, so the same conductance pushes less current.`}>
      {E => {
        const out = [], top = 24, bot = 112, xs = [34, 118, 200];
        out.push(<T key="o" x={2} y={12} a="start" c={ink.muted}>outside</T>);
        out.push(<L key="tw" plain c={ink.line} sw={1.6} p={[[8, top], [228, top]]} />);
        out.push(<L key="bw" plain c={ink.line} sw={1.6} p={[[8, bot], [228, bot]]} />);
        out.push(<T key="i" x={2} y={bot + 14} a="start" c={ink.muted}>inside</T>);
        // capacitance
        out.push(<L key="c0" plain c={ink.line} sw={1.3} p={[[xs[0], top], [xs[0], 64], [xs[0], 64]]} />);
        out.push(<L key="c1" plain c={ink.neutral} sw={2.2} p={[[xs[0] - 10, 64], [xs[0] + 10, 64]]} />);
        out.push(<L key="c2" plain c={ink.neutral} sw={2.2} p={[[xs[0] - 10, 71], [xs[0] + 10, 71]]} />);
        out.push(<L key="c3" plain c={ink.line} sw={1.3} p={[[xs[0], 71], [xs[0], bot]]} />);
        // leak and synapse: resistor, battery
        const branch = (x, c, key, switched) => {
          out.push(<L key={`${key}0`} plain c={ink.line} sw={1.3} p={[[x, top], [x, switched ? 32 : 38]]} />);
          if (switched) {
            out.push(<L key={`${key}s`} plain c={c} sw={1.6} p={[[x, 32], [x + 7, 40]]} />);
            out.push(<C key={`${key}sp`} x={x} y={42} r={1.6} c={c} fill={c} sw={1} />);
          }
          out.push(<R key={`${key}r`} x={x - 5} y={44} w={10} h={22} c={c} fill={ink.fill} sw={1.8} r={1} />);
          out.push(<L key={`${key}1`} plain c={ink.line} sw={1.3} p={[[x, 66], [x, 80]]} />);
          out.push(<L key={`${key}b1`} plain c={c} sw={2.4} p={[[x - 10, 80], [x + 10, 80]]} />);
          out.push(<L key={`${key}b2`} plain c={c} sw={2.4} p={[[x - 5, 86], [x + 5, 86]]} />);
          out.push(<L key={`${key}2`} plain c={ink.line} sw={1.3} p={[[x, 86], [x, bot]]} />);
        };
        branch(xs[1], ink.neutral, 'l', false);
        branch(xs[2], ink.shared, 'e', true);
        out.push(<L key="cur" c={ink.shared} sw={1.6} p={[[xs[2] + 14, 46], [xs[2] + 14, 66]]} />);
        const col = (x, lines, c) => lines.forEach((t, n) => out.push(<T key={`${x}${n}`} x={x} y={bot + 30 + 16 * n} c={c}>{t}</T>));
        const sub = (a, b, rest = '') => <>{a}<tspan baselineShift="sub" fontSize="75%">{b}</tspan>{rest}</>;
        col(xs[0], [sub('C', 'm'), 'stores'], ink.neutral);
        col(xs[1], [sub('leak g', 'L'), sub('E', 'L', ' −65 mV')], ink.neutral);
        col(xs[2], [sub('synapse g', 'e'), sub('E', 'e', ' 0 mV')], ink.shared);
        // the driving force
        const y1 = 192, y2 = 222, x0 = 8;
        out.push(<T key="d1" x={x0} y={y1 - 8} a="start" c={ink.neutral}>{`at rest: ${rest} mV to climb`}</T>);
        out.push(<R key="b1" x={x0} y={y1 - 4} w={k * rest} h={7} c={ink.neutral} fill={ink.neutral} o={0.5} sw={1} r={1} />);
        out.push(<T key="d2" x={x0} y={y2 - 8} a="start" c={ink.neutral}>{`${above} mV above rest: ${rest - above} left`}</T>);
        out.push(<R key="b2" x={x0} y={y2 - 4} w={k * (rest - above)} h={7} c={ink.neutral} fill={ink.neutral} o={0.5} sw={1} r={1} />);
        out.push(<R key="b3" x={x0 + k * (rest - above)} y={y2 - 4} w={k * above} h={7} c={ink.warn} dash="2 2" sw={1.2} r={1} />);
        return out;
      }}
    </Canvas>
    <p className="sys-caption-note">Schematic. The synapse’s switch closes for a few milliseconds. The bars below are the driving force, the distance still left to climb to the synapse’s reversal potential; the dashed piece is what has gone once the cell sits higher, so the same opening pushes less current.</p>
  </Figure>;
}

/** Which samples a filter may use: causal looks back only; forward-backward also looks ahead. */
export function WindowFigure() {
  return <Figure id="window">
    <Canvas max={236} height={180} label="Two ways of running a filter over a stored trace, schematic. Top, causal: the output at time t is made from the input at t and before it only, as a filter running while recording must work. Bottom, forward-backward: a second pass runs from right to left over the result, so the output at t also uses samples after t. A spike arriving after t therefore already moves the output before the spike: the precursor.">
      {E => {
        const out = [], left = 8, right = E - 8, x = u => left + (right - left) * u, tx = 0.42, sp = 0.62;
        const spike = (base, key, c = ink.neutral, pre = 0) => out.push(<L key={key} plain c={c} sw={1.8} p={Array.from({ length: 121 }, (_, i) => { const u = i / 120, d = (u - sp) / 0.025; return [x(u), base + 18 * Math.exp(-d * d) - 9 * Math.exp(-(((u - sp - 0.05) / 0.03) ** 2)) - pre * Math.exp(-(((u - sp + 0.07) / 0.03) ** 2))]; })} />);
        const panel = (base, name, from, to, c, key) => {
          out.push(<T key={`${key}n`} x={left} y={base - 34} a="start" c={c}>{name}</T>);
          out.push(<R key={`${key}w`} x={x(from)} y={base - 24} w={x(to) - x(from)} h={34} c={c} fill={c} o={0.12} dash="3 3" sw={1} r={1} />);
          spike(base, `${key}s`);
          if (key === 'b') spike(base, 'bout', ink.adapted, 5);
          out.push(<L key={`${key}t`} plain c={ink.text} sw={1.4} p={[[x(tx), base - 26], [x(tx), base + 12]]} />);
          out.push(<T key={`${key}tl`} x={x(tx)} y={base + 26} c={ink.text}>t</T>);
        };
        panel(52, 'causal: now and before', 0.2, tx, ink.shared, 'a');
        out.push(<L key="a1" c={ink.shared} sw={1.4} p={[[x(0.04), 72], [x(0.18), 72]]} />);
        panel(136, 'forward-backward: after t too', 0.2, 0.66, ink.adapted, 'b');
        out.push(<L key="b1" c={ink.adapted} sw={1.4} p={[[x(0.8), 156], [x(0.96), 156]]} />);
        out.push(<L key="b2" c={ink.adapted} sw={1.4} p={[[x(0.96), 164], [x(0.8), 164]]} />);
        out.push(<T key="sl" x={x(0.84)} y={40} c={ink.neutral}>spike</T>);
        out.push(<T key="pl" x={x(0.16)} y={172} c={ink.warn}>precursor</T>);
        out.push(<L key="pa" c={ink.warn} sw={1.2} p={[[x(0.16), 160], [x(0.5), 145]]} />);
        return out;
      }}
    </Canvas>
    <p className="sys-caption-note">Schematic. The dashed box is the stretch of input the output at t is made from. Only the bottom run reaches past t, which is why only it can move before a spike has begun.</p>
  </Figure>;
}

/** The synapse that tires: a terminal, a spike train, each spike taking a share of what is ready to release. */
export function TireFigure() {
  const phi = 0.5, tau = 500, gap = 60, n = 6, out0 = [];
  let P = 1;
  const heights = [];
  for (let i = 0; i < n; i += 1) { heights.push(P); P = 1 - (1 - (1 - phi) * P) * Math.exp(-gap / tau); }
  const clip = useId().replace(/:/g, '');
  return <Figure id="tire">
    <Canvas max={236} height={190} label={`A synapse that tires, schematic, drawn in section: an axon swells into a nerve terminal, a bouton holding a mitochondrion and a pool of round vesicles ready to release, facing a dendritic spine across the cleft. A train of spikes arrives. Each spike releases transmitter in proportion to the release probability and then lowers it by a share phi, here ${phi}; between spikes it recovers towards rest with time constant tau P, here ${tau} milliseconds. So each answer in the train is smaller than the one before.`}>
      {E => {
        const out = out0.slice(), left = 86, right = E - 8, x = i => left + (right - left) * (i + 0.5) / n;
        const syn = { x: 44, y: 86, scale: 1 }, ves = synapsePoint('vesicle', syn);
        out.push(<Units key="syn"><defs><clipPath id={clip}><path d="M2 0H78V190H2Z" /></clipPath></defs><g clipPath={`url(#${clip})`}><Synapse at={syn} /></g></Units>);
        out.push(<T key="tl" x={4} y={12} a="start" c={ink.muted}>terminal</T>);
        out.push(<L key="tll" plain c={ink.line} sw={1} p={[[56, 10], [59, 56]]} />);
        out.push(<T key="vl" x={4} y={28} a="start" c={ink.neutral}>vesicles</T>);
        out.push(<L key="vll" plain c={ink.neutral} sw={1} p={[[24, 32], [ves[0] - 1.5, ves[1] - 1.5]]} />);
        out.push(<T key="sl" x={left} y={12} a="start" c={ink.muted}>spikes in</T>);
        heights.forEach((h, i) => {
          out.push(<L key={`s${i}`} plain c={ink.neutral} sw={1.8} p={[[x(i), 18], [x(i), 32]]} />);
          out.push(<R key={`r${i}`} x={x(i) - 7} y={112 - 64 * h} w={14} h={64 * h} c={ink.shared} fill={ink.shared} o={0.5} sw={1} r={1} />);
          if (i) out.push(<R key={`g${i}`} x={x(i) - 7} y={48} w={14} h={64 * (1 - h)} c={ink.warn} dash="2 2" sw={1} r={1} />);
        });
        out.push(<L key="base" plain c={ink.axis} sw={1} p={[[left, 112], [right, 112]]} />);
        out.push(<T key="al" x={right} y={128} a="end" c={ink.shared}>each answer</T>);
        out.push(<T key="e1" x={4} y={150} a="start" c={ink.text}>each spike: P → (1 − φ)·P</T>);
        out.push(<T key="e2" x={4} y={166} a="start" c={ink.text}>between: back towards rest,</T>);
        out.push(<T key="e3" x={4} y={180} a="start" c={ink.text}>time constant τP</T>);
        return out;
      }}
    </Canvas>
    <p className="sys-caption-note">Schematic, drawn with φ = {phi} [choice] and τP = {tau} ms [source: <a href="#ref-gerstner">Neuronal Dynamics, figure 3.3</a>] for spikes {gap} ms apart [choice]. The dashed tops are what the synapse has not recovered by the next spike. The terminal is drawn in section, not to scale, with the cleft several times too wide.</p>
  </Figure>;
}

/** A loop that feeds back a share a of its output: the response to one event, 1, a, a², … */
export function LoopFigure() {
  const a = 0.6, g = 1.25;
  return <Figure id="loop">
    <Canvas max={236} height={192} label="A loop, schematic. The input enters a sum; the sum is the output; a share a of the output is fed back into the sum at the next pass. The response to one event is 1, a, a squared, and so on. If the size of a is below 1 the terms shrink and the response dies away: the loop is stable. If it is above 1 they grow without end.">
      {E => {
        const out = [];
        out.push(<T key="in" x={4} y={30} a="start" c={ink.neutral}>input</T>);
        out.push(<L key="w1" c={ink.neutral} sw={1.4} p={[[38, 26], [70, 26]]} />);
        out.push(<C key="sum" x={78} y={26} r={8} c={ink.neutral} fill={ink.fill} sw={1.5} />);
        out.push(<L key="p1" plain c={ink.neutral} sw={1.3} p={[[74, 26], [82, 26]]} />);
        out.push(<L key="p2" plain c={ink.neutral} sw={1.3} p={[[78, 22], [78, 30]]} />);
        out.push(<L key="w2" c={ink.neutral} sw={1.4} p={[[86, 26], [180, 26]]} />);
        out.push(<T key="out" x={184} y={30} a="start" c={ink.neutral}>output</T>);
        out.push(<L key="fb" c={ink.shared} sw={1.4} p={[[150, 26], [150, 56], [78, 56], [78, 35]]} />);
        out.push(<T key="fl" x={114} y={72} c={ink.shared}>× a, next pass</T>);
        const bars = (y0, ratio, c, key, label, h0) => {
          out.push(<T key={`${key}l`} x={4} y={y0 - 36} a="start" c={c}>{label}</T>);
          for (let i = 0; i < 7; i += 1) {
            const h = Math.min(32, h0 * ratio ** i);
            out.push(<R key={`${key}${i}`} x={14 + 30 * i} y={y0 - h} w={12} h={h} c={c} fill={c} o={0.5} sw={1} r={1} />);
          }
          out.push(<L key={`${key}b`} plain c={ink.axis} sw={1} p={[[8, y0], [228, y0]]} />);
        };
        bars(126, a, ink.shared, 's', 'size of a below 1: dies away', 18);
        bars(186, g, ink.warn, 'u', 'above 1: grows without end', 6);
        return out;
      }}
    </Canvas>
    <p className="sys-caption-note">Schematic; the bar heights only show the pattern 1, a, a², … for one share below 1 and one above it.</p>
  </Figure>;
}

/** The three tests of section 2, each as an input and the output it should give. */
export function TestsFigure() {
  const h = t => (t < 0 ? 0 : Math.exp(-t / 0.18) - Math.exp(-t / 0.05));
  return <Figure id="tests">
    <Canvas max={236} height={204} label="The three tests, each drawn as inputs on the left and the outputs a linear, time-invariant system must give on the right. Doubling: an input twice as large, at the same time, must give an output twice as large. Adding: inputs A and B together must give the sum of the two outputs. Delay: the same input later must give the same output, only later.">
      {E => {
        const out = [], inX = [6, 96], outX = [128, 232], k = 30;
        const row = (y, title, ins, outs, key) => {
          out.push(<T key={`${key}t`} x={4} y={y - 34} a="start" c={ink.text} b>{title}</T>);
          out.push(<L key={`${key}ai`} plain c={ink.axis} sw={0.8} p={[[inX[0], y], [inX[1], y]]} />);
          out.push(<L key={`${key}ao`} plain c={ink.axis} sw={0.8} p={[[outX[0], y], [outX[1], y]]} />);
          out.push(<L key={`${key}ar`} c={ink.line} sw={1.3} p={[[102, y - 8], [122, y - 8]]} />);
          ins.forEach(([t0, a, c, dash], i) => out.push(<L key={`${key}i${i}`} plain c={c} sw={1.8} dash={dash} p={[[inX[0] + t0 * 90, y], [inX[0] + t0 * 90, y - 9 * a]]} />));
          outs.forEach(([t0, a, c, dash], i) => out.push(<L key={`${key}o${i}`} plain c={c} sw={1.8} dash={dash} p={Array.from({ length: 61 }, (_, m) => { const t = m / 60; return [outX[0] + t * 104, y - k * a * h(t - t0)]; })} />));
        };
        row(46, 'doubling: twice in, twice out', [[0.2, 2, ink.shared], [0.2 + 3 / 90, 1, ink.neutral]], [[0.05, 1, ink.neutral], [0.05, 2, ink.shared, '4 3']], 'd');
        row(110, 'adding: A and B, then both', [[0.2, 1, ink.neutral], [0.45, 1, ink.adapted]], [[0.05, 1, ink.neutral, '2 3'], [0.3, 1, ink.adapted, '2 3']], 'a');
        out.push(<L key="sum" plain c={ink.shared} sw={1.8} p={Array.from({ length: 61 }, (_, m) => { const t = m / 60; return [128 + t * 104, 110 - k * (h(t - 0.05) + h(t - 0.3))]; })} />);
        row(174, 'delay: later in, same out, later', [[0.2, 1, ink.neutral], [0.6, 1, ink.shared]], [[0.05, 1, ink.neutral], [0.45, 1, ink.shared, '4 3']], 'l');
        out.push(<T key="il" x={51} y={192} c={ink.muted}>input</T>);
        out.push(<T key="ol" x={180} y={192} c={ink.muted}>output</T>);
        return out;
      }}
    </Canvas>
    <p className="sys-caption-note">Sketches, not simulations. In the top and bottom rows the dashed amber trace is what a linear, time-invariant system must give for the amber input; in the top row the two inputs arrive at the same time, one twice the other. Left to right is time in every row, and each output starts when its input arrives. In the middle row the dotted traces are the answers to A and to B alone, and the solid amber line, the answer to both together, is their sum.</p>
  </Figure>;
}

/** Phase of a second-order Butterworth high-pass with corner fc (Hz) at frequency f (Hz): how far earlier a steady
 *  wave comes out (ms) and the share of its size kept. [ours: the filter's formula, H(s) = s^2 / (s^2 + sqrt2 wc s + wc^2)] */
export function phaseLead(f, fc) {
  const r = f / fc, lead = Math.PI - Math.atan2(Math.SQRT2 * r, 1 - r * r);
  return { rad: lead, ms: 1000 * lead / (2 * Math.PI * f), gain: r * r / Math.sqrt((1 - r * r) ** 2 + 2 * r * r) };
}

/** Section 6: a 5 Hz wave and spikes locked to its troughs, before and after a causal 2 Hz high-pass. */
export function PhaseFigure() {
  const { rad, gain, ms } = phaseLead(5, 2);
  return <Figure id="phase">
    <Canvas max={236} height={178} label={`A slow wave and spikes, computed by us from the filter's formula. The true 5 hertz wave, with a spike at each of its troughs. Below it the same wave after a second-order Butterworth high-pass filter at 2 hertz, run forward once: its troughs come ${ms.toFixed(1)} milliseconds before the spikes, which the filter leaves almost where they were.`}>
      {E => {
        const o = [], left = 6, right = E - 6, T0 = 400, x = t => left + (right - left) * t / T0, n = 200;
        const wave = (base, amp, shift, c, key) => o.push(<L key={key} plain c={c} sw={1.6} p={Array.from({ length: n + 1 }, (_, i) => { const t = T0 * i / n; return [x(t), base - amp * Math.cos(2 * Math.PI * 5 * t / 1000 + shift)]; })} />);
        wave(40, 18, 0, ink.neutral, 'true');
        wave(124, 18 * gain, rad, ink.shared, 'filt');
        for (let k = 0; k < 2; k++) {
          const t = 100 + 200 * k;
          o.push(<L key={`s${k}`} plain c={ink.text} sw={1.6} p={[[x(t), 62], [x(t), 74]]} />);
          o.push(<L key={`d${k}`} plain c={ink.axis} sw={1} dash="2 3" p={[[x(t), 96], [x(t), 146]]} />);
          o.push(<L key={`f${k}`} plain c={ink.shared} sw={1} dash="2 3" p={[[x(t - ms), 144], [x(t - ms), 154]]} />);
        }
        o.push(<T key="tl" x={left} y={12} a="start" c={ink.neutral}>the true 5 Hz wave</T>);
        o.push(<T key="sl" x={x(200)} y={72} c={ink.text}>spikes</T>);
        o.push(<T key="fl" x={left} y={90} a="start" c={ink.shared}>after a 2 Hz high-pass</T>);
        o.push(<T key="ml" x={x(300 - ms) - 2} y={170} a="end" c={ink.shared}>{`trough ${ms.toFixed(1)} ms early`}</T>);
        return o;
      }}
    </Canvas>
    <p className="sys-caption-note">Computed by us from the filter’s formula, not recorded. The dashed lines drop from the spikes; the short amber marks show where the filtered wave’s troughs fell.</p>
  </Figure>;
}
