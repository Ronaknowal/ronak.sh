import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { ink } from './GliaShared.jsx';
import { Bars, fx, MECHANISM_NAMES, MechanismBars, pc, power10, sig } from './GliaFigures.jsx';
import { bloodLength, flows, onePass, riseBloodOnly, riseBoth, riseConductionOnly } from '../../../data/glia-models.js';
import { audible } from '../../../data/glia-results.js';

/* Labs of the lesson Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier.
 * The heat lab and the barrier lab run the arithmetic of budget.py (glia-models.js).  The count
 * lab shows cells of the final run (glia-results.js, from audible_results.json), so a lab and
 * the table beside it cannot differ. */

/** 3.03e-7 as "3.0 × 10⁻⁷": two digits and a power of ten for a rise under a thousandth of a kelvin. */
const tiny = v => {
  let e = Math.floor(Math.log10(v)), m = Number((v / 10 ** e).toPrecision(2));
  if (m >= 10) { m /= 10; e += 1; }
  return `${m.toFixed(1)} × 10⁻${String(-e).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`;
};
const kelvin = v => (v >= 100 ? `${sig(v, 2)}` : v < 1e-3 ? tiny(v) : sig(v, 3));

export function HeatLab() {
  const [logRadius, setLogRadius] = useState(-1);
  const [logPower, setLogPower] = useState(0);
  const [flow, setFlow] = useState(0.0097);
  const radiusMm = 10 ** logRadius, powerMw = 10 ** logPower, a = radiusMm / 1000, p = powerMw / 1000;
  const both = riseBoth(p, a, flow), conduction = riseConductionOnly(p, a), blood = riseBloodOnly(p, a, flow);
  const lengthMm = 1000 * bloodLength(flow);
  const rows = [
    { name: 'conduction and blood together', value: both, c: ink.shared, text: `${kelvin(both)} K` },
    { name: 'conduction only', value: conduction, c: ink.adapted, text: `${kelvin(conduction)} K` },
    { name: 'blood only', value: blood, c: ink.warn, text: `${kelvin(blood)} K` },
  ];
  const nearer = Math.abs(Math.log(conduction / both)) <= Math.abs(Math.log(blood / both)) ? 'Conduction only' : 'Blood only';
  return <FlowLab id="glia-heat-lab" label="A computed temperature rise: a sphere of one radius giving off one power">
    <Bars rows={rows} log min={1e-7} max={1e6} ticks={[1e-7, 1e-4, 0.1, 100, 1e5]} tickText={t => ({ 1e-7: '10⁻⁷', 1e-4: '10⁻⁴', 0.1: '0.1', 100: '100', 1e5: '10⁵' }[t])} axis="computed rise (K), logarithmic" fit
      label={`Computed temperature rise at the surface of a sphere of radius ${sig(radiusMm)} millimetres giving off ${sig(powerMw)} milliwatts. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`} />
    <FlowControls>
      <FlowSlider name="Radius of the sphere (mm)" value={logRadius} min={-1.3} max={1.7} step={0.05} onChange={setLogRadius} format={v => sig(10 ** v)} />
      <FlowSlider name="Power given off (mW)" value={logPower} min={-2} max={0} step={0.05} onChange={setLogPower} format={v => sig(10 ** v)} />
      <FlowChoice label="Blood flow" value={flow} onChange={setFlow} options={flows} />
    </FlowControls>
    <FlowReadout>
      Computed, not measured. A sphere of radius {sig(radiusMm)} mm giving off {sig(powerMw)} mW: <strong>{kelvin(both)} K</strong> with conduction and blood together.
      {' '}Conduction only says {kelvin(conduction)} K, which is {fx(100 * (conduction / both - 1), conduction / both > 2 ? 0 : 1)}% too high. Blood only says {kelvin(blood)} K, {blood > both ? `${sig(blood / both, 2)} times too high` : `${fx(100 * (1 - blood / both), 0)}% too low`}.
      {' '}The blood length at this flow is {fx(lengthMm, 2)} mm, {sig(lengthMm / radiusMm, 2)} times this radius. {nearer} is the nearer of the two simple pictures here.
      {' '}The formula is for small rises, a few kelvin at most: a larger rise changes the tissue and its blood flow, so the power stops at 1 mW.
    </FlowReadout>
  </FlowLab>;
}

export function BarrierLab() {
  const [logPerm, setLogPerm] = useState(-6);
  const [area, setArea] = useState(150);
  const perm = 10 ** logPerm, share = onePass(perm, area);
  const rows = [{ name: 'taken up in one pass', value: Math.max(100 * share, 0.001), c: ink.shared, text: `${sig(100 * share, 3)} %` }];
  return <FlowLab id="glia-barrier-lab" label="One pass of blood: how much of a molecule is taken up">
    <Bars rows={rows} log min={0.001} max={100} ticks={[0.001, 0.01, 0.1, 1, 10, 100]} axis="share taken up in one pass (%), logarithmic" fit
      label={`Share taken up in one pass at a permeability of ${power10(perm)} centimetres per second and a wall area of ${area} square centimetres per gram: ${sig(100 * share, 3)} percent.`} />
    <FlowControls>
      <FlowSlider name="Permeability (cm/s)" value={logPerm} min={-8} max={-4} step={0.1} onChange={v => setLogPerm(Math.round(v * 10) / 10)} format={v => power10(10 ** v)} />
      <FlowSlider name="Wall area (cm² per gram)" value={area} min={100} max={200} step={10} onChange={setArea} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      At {power10(perm)} cm/s and {area} cm² of wall per gram, one pass of blood gives up <strong>{sig(100 * share, 3)}%</strong> of the molecule.
      {' '}{share < 0.01 ? 'Nearly all of it leaves with the blood again: “it arrives with the blood” is wrong by more than a hundredfold.' : share < 0.5 ? 'Most of it leaves with the blood again.' : 'Most of it is taken up: here “it arrives with the blood” is nearly right.'}
      {' '}Ten times the permeability would give {sig(100 * onePass(10 * perm, area), 3)}%.
    </FlowReadout>
  </FlowLab>;
}

const WORLDS = [['alpha1', 'power 1'], ['alpha2', 'power 2'], ['alpha3', 'power 3']];

export function CountLab() {
  const [mechanism, setMechanism] = useState('dead zone');
  const [electrodes, setElectrodes] = useState('e32');
  const [world, setWorld] = useState('alpha2');
  const table = audible.worlds[world][electrodes], now = table[mechanism], day = table['day one'];
  const level = now.threshold / day.threshold;
  return <FlowLab id="glia-count-lab" label="Why did the count fall: three readings of one simulated array">
    <MechanismBars world={world} electrodes={electrodes} only={['day one', mechanism]} fit />
    <FlowControls>
      <FlowChoice label="What happened" value={mechanism} onChange={setMechanism} options={audible.mechanisms.map(m => [m, MECHANISM_NAMES[m].replace(/^a /, '')])} />
      <FlowChoice label="Electrodes" value={electrodes} onChange={setElectrodes} options={[['e32', '32'], ['e4', '4']]} />
      <FlowChoice label="Spike size falls with distance to the" value={world} onChange={setWorld} options={WORLDS} />
    </FlowControls>
    <FlowReadout>
      Simulated, with no sorter: these are audible cells, not units. After {MECHANISM_NAMES[mechanism]}, <strong>{pc(now.kept.median)}%</strong> of the audible set is left (set to 11 of 72 by a dial).
      {' '}The count alone cannot tell the five apart. The level: the threshold is {level > 1.01 ? <strong>{fx(level, 2)} times day one’s</strong> : 'unchanged'}{level > 1.01 ? ', which names the higher floor with no spike measured.' : ', so count and level together still leave four possibilities.'}
      {' '}Median spike ÷ threshold: <strong>{fx(now.medianOverT.median, 2)}</strong> (from {fx(now.medianOverT.min, 2)} to {fx(now.medianOverT.max, 2)} over 20 arrays), against {fx(day.medianOverT.median, 2)} on day one.
      {' '}Largest spike against day one’s: {fx(now.largest.median, 2)}.
    </FlowReadout>
  </FlowLab>;
}
