import { useMemo, useState } from 'react';
import { FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, T, Tc } from './NtiShared.jsx';
import { Bode, BODE_KEY, f2, f3, hertz, micros, Nyquist, ohms, Traces } from './NtiFigures.jsx';
import { abs, cornerOf, cpe, electrodeOf, measuredSignal, mouth, phaseDeg, poreRatios, randles, shareAt, tissueSignal } from '../../../data/neuro-interfaces-model.js';

/* Labs of the lesson Electrode-Tissue Interfaces, Impedance and Electrochemistry.
 * Lab A and Lab B run the Randles circuit of interface.py; Lab C runs the pore line of pores.py.
 * check_labs.mjs compares neuro-interfaces-model.js with results.json. */

const logSlider = (value, lo, hi) => Math.log10(value / lo) / Math.log10(hi / lo);
const fromLog = (u, lo, hi) => lo * (hi / lo) ** u;
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
/** 3 × 10⁴ style, two significant figures. */
const sci = v => { const e = Math.floor(Math.log10(v) + 1e-9), m = Number((v / 10 ** e).toPrecision(2)); return `${m === 1 ? '' : `${m} × `}10${String(e).split('').map(c => SUP[c]).join('')}`; };

/* ---------------------------------------------------------------- Lab A: the spectrum reader */
export function SpectrumLab() {
  const [r, setR] = useState(logSlider(25e-6, 5e-6, 500e-6));
  const [rough, setRough] = useState(0);
  const [leak, setLeak] = useState(logSlider(1e4, 1e2, 1e7));
  const [share, setShare] = useState(0.5);
  const radius = fromLog(r, 5e-6, 500e-6), roughness = Math.round(fromLog(rough, 1, 100)), leakArea = fromLog(leak, 1e2, 1e7);
  const e = electrodeOf({ radius, roughness, leakArea, share });
  const z1k = randles(1000, e), dl1k = abs(cpe(1000, e.zC, e.n));
  const fct = cornerOf(e), rdc = e.rS + e.rCt + e.rD;
  const label = `Spectrum of a disc of radius ${Math.round(radius * 1e6)} micrometres, real area ${roughness} times the geometric area, leak times area ${Number(leakArea.toPrecision(2))} ohm square centimetres, diffusion part ${share.toFixed(2)} of the leak. Series resistance ${ohms(e.rS)}; at 1 kilohertz the magnitude is ${ohms(abs(z1k))} with phase ${phaseDeg(z1k).toFixed(0).replace('-', 'minus ')} degrees; the leak's corner is at ${hertz(fct)}; the DC resistance is ${ohms(rdc)}.`;
  return <FlowLab id="nti-spectrum-lab" label="The spectrum reader: which part does the 1 kHz number see?">
    <Bode e={e} fit label={label} />
    <Key items={BODE_KEY} />
    <FlowControls>
      <FlowSlider name="Disc radius (µm)" value={r} min={0} max={1} step={0.01} onChange={setR} format={u => `${Math.round(fromLog(u, 5e-6, 500e-6) * 1e6)}`} />
      <FlowSlider name="Real area ÷ geometric area" value={rough} min={0} max={1} step={0.05} onChange={setRough} format={u => `${Math.round(fromLog(u, 1, 100))}`} />
      <FlowSlider name="Leak × real area (Ω·cm²)" value={leak} min={0} max={1} step={0.02} onChange={setLeak} format={u => sci(fromLog(u, 1e2, 1e7))} />
      <FlowSlider name="Diffusion part ÷ leak" value={share} min={0} max={1} step={0.05} onChange={setShare} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      Series resistance <strong>{ohms(e.rS)}</strong>; double layer at 1 kHz {ohms(dl1k)}. The 1 kHz reading is <strong>{ohms(abs(z1k))}</strong> at {phaseDeg(z1k).toFixed(0).replace('-', '−')}°, so at 1 kHz it sees mostly {e.rS > dl1k ? 'the salt water' : 'the double layer'}.
      {' '}The leak’s corner is at {hertz(fct)}; the DC resistance is <strong>{ohms(rdc)}</strong>, {rdc / abs(z1k) >= 1e4 ? sci(rdc / abs(z1k)) : Number((rdc / abs(z1k)).toPrecision(3))} times the 1 kHz reading.
      {' '}Fixed here: double layer 20 µF per cm² of real area read at 1 kHz, exponent 0.9, liquid 0.6 Ω·m, diffusion time 10 s.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab B: measured against underlying */
const SIGNAL = tissueSignal();
export function RecordingLab() {
  const [r, setR] = useState(logSlider(25e-6, 5e-6, 500e-6));
  const [leak, setLeak] = useState(logSlider(1e4, 1e2, 1e7));
  const [rin, setRin] = useState(logSlider(1e9, 1e6, 1e11));
  const radius = fromLog(r, 5e-6, 500e-6), leakArea = fromLog(leak, 1e2, 1e7), rIn = fromLog(rin, 1e6, 1e11);
  const e = electrodeOf({ radius, roughness: 1, leakArea, share: 0.5 });
  const meas = useMemo(() => measuredSignal(SIGNAL, e, 12e-12, rIn), [radius, leakArea, rIn]);
  const s4 = abs(shareAt(4, e, 12e-12, rIn)), s1k = abs(shareAt(1000, e, 12e-12, rIn));
  const label = `Tissue voltage (a 4 hertz wave of 300 microvolts and two spikes) and the voltage at the input, through a disc of radius ${Math.round(radius * 1e6)} micrometres into 12 picofarads in parallel with a DC path of ${ohms(rIn)}. The input receives ${(100 * s4).toFixed(1)} percent at 4 hertz and ${(100 * s1k).toFixed(1)} percent at 1 kilohertz.`;
  return <FlowLab id="nti-recording-lab" label="Measured against underlying: what does the interface take away, and at which frequencies?">
    <Traces under={SIGNAL} meas={meas} fit label={label} />
    <Key items={[{ name: 'tissue voltage (underlying)', line: true, c: ink.adapted }, { name: 'voltage at the input (measured)', line: true, c: ink.shared, dash: '5 3' }]} />
    <FlowControls>
      <FlowSlider name="Disc radius (µm)" value={r} min={0} max={1} step={0.01} onChange={setR} format={u => `${Math.round(fromLog(u, 5e-6, 500e-6) * 1e6)}`} />
      <FlowSlider name="Leak × area (Ω·cm²)" value={leak} min={0} max={1} step={0.02} onChange={setLeak} format={u => sci(fromLog(u, 1e2, 1e7))} />
      <FlowSlider name="Input’s DC path" value={rin} min={0} max={1} step={0.02} onChange={setRin} format={u => ohms(fromLog(u, 1e6, 1e11))} />
    </FlowControls>
    <FlowReadout>
      The input receives <strong>{(100 * s4).toFixed(1)} %</strong> of the 4 Hz wave and <strong>{(100 * s1k).toFixed(1)} %</strong> at 1 kHz, where the spikes live.
      {' '}Electrode at 4 Hz {ohms(abs(randles(4, e)))}, at 1 kHz {ohms(abs(randles(1000, e)))}.
      {' '}Fixed here: input capacitance 12 pF, smooth surface, diffusion part half the leak. A pure capacitance with no DC path would pass slow and fast alike; the DC path is what makes slow waves shrink.
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- Lab C: a pulse into pores */
export function PulseLab() {
  const [tw, setTw] = useState(logSlider(200e-6, 20e-6, 5e-3));
  const [tau, setTau] = useState(logSlider(1e-3, 1e-6, 0.1));
  const tW = fromLog(tw, 20e-6, 5e-3), tP = fromLog(tau, 1e-6, 0.1);
  const q = poreRatios(tP, tW);
  // mouth voltage over time for the pulse that delivers the storage rule's charge, in units of the window
  const scale = q.storage;   // at the end of the pulse the mouth stands at the storage ratio times the window
  const times = Array.from({ length: 121 }, (_, i) => 2 * tW * i / 120);
  const v = times.map(t => (t <= tW ? mouth(t, tP) : mouth(t, tP) - mouth(t - tW, tP)) / mouth(tW, tP) * q.storage);
  const vmax = Math.max(1.2, Math.ceil(Math.max(...v) * 5) / 5);
  const label = `Pulse width ${micros(tW)}, pore time ${micros(tP)}. With the charge the storage rule allows, the mouth reaches ${f2(scale)} times the window. Each reading divided by the true limit: storage ${f2(q.storage)}, the 1 kilohertz capacitance ${f2(q.imag1k)}, the reading at 1 over 2 pi times the width ${f2(q.naive)}, at 4 over pi squared times the width ${f3(q.matched)}, the measured rule ${f3(q.measured)}.`;
  return <FlowLab id="nti-pulse-lab" label="A pulse into pores: stored against deliverable charge">
    <Canvas max={320} height={176} fit label={label}>
      {E => {
        const left = 34, right = E - 8, top = 14, bottom = 140, x = i => left + (right - left) * i / 120, y = u => bottom - (bottom - top) * u / vmax;
        const out = [
          <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />,
          <L key="w" plain c={ink.warn} sw={1.6} dash="4 3" p={[[left, y(1)], [right, y(1)]]} />,
          <L key="v" plain c={ink.text} sw={2.2} p={v.map((u, i) => [x(i), y(u)])} />,
          <L key="end" plain c={ink.axis} sw={1} dash="2 3" p={[[x(60), top], [x(60), bottom]]} />,
          <T key="yl" x={left + 4} y={top - 2} a="start" c={ink.muted}>mouth ÷ window</T>,
          <T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>time, 0 to 2 pulse widths</T>,
          <Tc key="el" x={x(60)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>current stops</Tc>,
        ];
        (vmax <= 4 ? [0, 1, vmax] : [0, vmax / 2, vmax]).forEach(u => { out.push(<L key={`y${u}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(u)], [left, y(u)]]} />); out.push(<T key={`yt${u}`} x={left - 5} y={y(u) + 3.5} a="end" c={ink.axis}>{u.toFixed(1)}</T>); });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'mouth voltage at the storage rule’s charge', line: true, c: ink.text }, { name: 'window edge', line: true, c: ink.warn, dash: '4 3' }]} />
    <FlowControls>
      <FlowSlider name="Pulse width" value={tw} min={0} max={1} step={0.02} onChange={setTw} format={u => micros(fromLog(u, 20e-6, 5e-3))} />
      <FlowSlider name="Pore time" value={tau} min={0} max={1} step={0.02} onChange={setTau} format={u => micros(fromLog(u, 1e-6, 0.1))} />
    </FlowControls>
    <FlowReadout>
      Each reading ÷ the true limit: storage rule <strong>{f2(q.storage)}</strong>; capacitance from the spectrum at 1 kHz {f2(q.imag1k)}, at 1 ÷ (2π × width) {f2(q.naive)}, at 4 ÷ (π² × width) <strong>{f3(q.matched)}</strong>; measured rule (10 µs after) <strong>{f3(q.measured)}</strong>.
      {' '}In this model only the ratio of pore time to pulse width matters for all but the 1 kHz reading. Fixed here: a 25 µm disc, 1 mF per cm² of geometric area.
    </FlowReadout>
  </FlowLab>;
}

