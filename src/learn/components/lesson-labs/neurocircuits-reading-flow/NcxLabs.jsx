import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Key } from './NcxShared.jsx';
import { f1, f2, ohms, pct1, pctFine, Spectrum, SPECTRUM_KEY, Squares, SQUARES_KEY } from './NcxFigures.jsx';
import { amplifierInput, budget, electrode, elementFor, rivals, share, shortcutShare } from '../../../data/neuro-circuits-model.js';

/* Labs of the lesson Physical Units and Circuit Foundations for Neural Engineering.
 * Both run the arithmetic of circuits.py (neuro-circuits-model.js); check_labs.mjs compares
 * the model with results.json at the settings the page prints. */

const ELECTRODES = { A: { z1k: 1.2e6, rS: 50e3, f1: 300, f2: 5000, peak: 25, name: '1.2 MΩ wire' }, B: { z1k: 5e6, rS: 50e3, f1: 600, f2: 3000, peak: 60, name: '5 MΩ tip' }, C: { z1k: 67e3, rS: 10e3, f1: 300, f2: 10000, peak: 50, name: '67 kΩ site' } };

export function BudgetLab() {
  const [which, setWhich] = useState('A');
  const [n, setN] = useState(0.9);
  const [hash, setHash] = useState(10);
  const e = ELECTRODES[which], peak = e.peak;
  const b = budget({ peak, z1k: e.z1k, rS: e.rS, n, f1: e.f1, f2: e.f2, hash });
  const r = rivals({ peak, z1k: e.z1k, f1: e.f1, f2: e.f2, hash });
  const gap = r.datasheetRival / b.ratio - 1;
  return <FlowLab id="ncx-budget-lab" label="The budget: three squares that add, and the spike against five times the floor">
    <Squares b={b} peak={peak} fit label={`${e.name}, ${e.f1} to ${e.f2} hertz, exponent ${n.toFixed(2)}, no leak, hash ${f1(hash)} microvolts r.m.s., peak ${peak} microvolts. At the input: hash ${f2(b.hashInput)}, thermal ${f2(b.thermalInput)}, amplifier ${f2(b.amp)}, floor ${f2(b.total)} microvolts r.m.s. Ratio ${f2(b.ratio)}.`} />
    <Key items={SQUARES_KEY(b)} />
    <FlowControls>
      <FlowChoice label="Claim" value={which} onChange={setWhich} options={[['A', 'A: 1.2 MΩ wire'], ['B', 'B: 5 MΩ tip'], ['C', 'C: 67 kΩ site']]} />
      <FlowSlider name="Hash (µV r.m.s. after the band)" value={hash} min={0} max={20} step={0.5} onChange={setHash} format={v => v.toFixed(1)} />
      <FlowSlider name="Exponent n" value={n} min={0.8} max={1} step={0.01} onChange={v => setN(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
    </FlowControls>
    <FlowReadout>
      The share is {b.share.toFixed(3)}. The floor is <strong>{f2(b.total)} µV r.m.s.</strong> and the ratio <strong>{f2(b.ratio)}</strong>: {b.ratio >= 5 ? 'at or above' : 'below'} the 5 asked for.
      {' '}With no electrode model, peak ÷ √(hash² + datasheet²) gives {f2(r.datasheetRival)}, {Math.abs(gap) < 0.005 ? 'level with the full sum' : `${pct1(Math.abs(gap))} % ${gap > 0 ? 'above' : 'below'} the full sum`}
      {hash > 0 ? <>; peak ÷ hash gives {f2(r.peakOverHash)}</> : <>; peak ÷ hash has nothing to divide by</>}; the 1 kHz rule with the same amplifier and hash gives {f2(r.ruleAmpHash)}.
      {' '}Fixed here: a peak of {peak} µV at the tip, the band {e.f1}–{e.f2} Hz, a series resistance of {ohms(e.rS)}, no leak.
    </FlowReadout>
  </FlowLab>;
}

const SIZES = { '67': [67e3, 10e3], '500': [0.5e6, 50e3], '1200': [1.2e6, 50e3], '5000': [5e6, 50e3] };

export function ImpedanceLab() {
  const [size, setSize] = useState('1200');
  const [n, setN] = useState(0.9);
  const [pf, setPf] = useState(12);
  const [z1k, rS] = SIZES[size], cIn = pf * 1e-12, zC = elementFor(z1k, rS, n);
  const lost = f => 1 - share(electrode(f, rS, zC, n), amplifierInput(f, cIn));
  return <FlowLab id="ncx-impedance-lab" label="Two impedances in a row: the electrode and the amplifier’s input">
    <Spectrum z1k={z1k} rS={rS} n={n} cIn={cIn} fit />
    <Key items={SPECTRUM_KEY} />
    <FlowControls>
      <FlowChoice label="Electrode reads, at 1 kHz" value={size} onChange={setSize} options={[['67', '67 kΩ'], ['500', '0.5 MΩ'], ['1200', '1.2 MΩ'], ['5000', '5 MΩ']]} />
      <FlowSlider name="Exponent n" value={n} min={0.8} max={1} step={0.01} onChange={v => setN(Math.round(v * 100) / 100)} format={v => v.toFixed(2)} />
      <FlowSlider name="Input capacitance (pF)" value={pf} min={2} max={50} step={1} onChange={setPf} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      The input takes <strong>{pct1(1 - lost(1000))} %</strong> of the tissue’s voltage at 1 kHz; {pctFine(lost(10))} % is lost at 10 Hz, <strong>{pctFine(lost(1000))} %</strong> at 1 kHz and {pctFine(lost(10000))} % at 10 kHz.
      {' '}From the two magnitudes at 1 kHz alone the loss is {pctFine(1 - shortcutShare(z1k, cIn))} %.
      {' '}The series resistance is fixed at {ohms(rS)}, with no leak. Below about 10 Hz a real input is no longer a plain capacitance, so the drawing stops there.
    </FlowReadout>
  </FlowLab>;
}
