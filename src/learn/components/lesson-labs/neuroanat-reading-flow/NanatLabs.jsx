import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Key, ink } from './NanatShared.jsx';
import { ARMS, Bars, depthRows, LadderCanvas, legLabel, legRows, ms1, pct } from './NanatFigures.jsx';
import { fallMs, legs, rulerSpeed } from '../../../data/neuroanat-ladder.js';
import { leg, ribbon } from '../../../data/neuroanat-results.js';

/* Labs of the lesson Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways.
 * The ladder lab runs the arithmetic of ladder.py (neuroanat-ladder.js).  The leg lab and the
 * depth lab show cells of the final run itself (neuroanat-results.js, from results.json), so a
 * lab and the table beside it cannot differ. */

export function LadderLab() {
  const [height, setHeight] = useState(170);
  const [age, setAge] = useState(30);
  const [male, setMale] = useState(0);
  const [mm, setMm] = useState(175);
  const person = legs(height, age, male), t = fallMs(mm), rest = t - person.three;
  return <FlowLab id="nanat-ladder-lab" label="One person’s three timed legs, and what a catch leaves over">
    <LadderCanvas person={person} catchMs={t} range={null} fit axisMax={250} />
    <Key items={[
      { name: 'a leg that a source timed', shape: 'square', c: ink.shared },
      { name: 'not timed, for a hand, by any source used here', shape: 'square', c: ink.warn, hollow: true },
      { name: 'the catch: the mark on the axis', line: true, c: ink.adapted },
    ]} />
    <FlowControls>
      <FlowSlider name="Body height (cm)" value={height} min={145} max={197} step={1} onChange={setHeight} format={v => `${v}`} />
      <FlowSlider name="Age (years)" value={age} min={18} max={87} step={1} onChange={setAge} format={v => `${v}`} />
      <FlowChoice label="Coded as" value={male} onChange={setMale} options={[[0, 'female'], [1, 'male']]} />
      <FlowSlider name="Ruler caught at (mm)" value={mm} min={20} max={300} step={5} onChange={setMm} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      The three timed legs are {ms1(person.wayIn)} + {ms1(person.cortexToRoots)} + {ms1(person.rootsToMuscle)} = <strong>{ms1(person.three)} ms</strong>.
      {' '}A catch at {mm} mm is <strong>{ms1(t)} ms</strong>, and the ruler is then moving {rulerSpeed(t).toFixed(2)} mm per ms.
      {' '}That leaves <strong>{ms1(rest)} ms</strong> for the muscle leg and the unaccounted part together, so this catch says the muscle leg is <strong>at most {ms1(rest)} ms</strong>.
      {' '}Height and age move only the two legs on the way out; the way in is one group value.
    </FlowReadout>
  </FlowLab>;
}

const RANGES = [['10|120', '10 to 120'], ['10|60', '10 to 60'], ['10|30', '10 to 30']];
const SHIFT = [[-3, '3 shorter'], [0, 'right'], [1, '1 longer'], [2, '2 longer'], [3, '3 longer'], [6, '6 longer']];

export function LegLab() {
  const [range, setRange] = useState('10|60');
  const [error, setError] = useState(2);
  const [shift, setShift] = useState(0);
  const key = `${range}|${error}|${shift}`, c = leg[key];
  const v = arm => c[arm].mean, lead = 100 * (v('one_map_pick') - v('four_raw')), twoLead = 100 * (v('two') - v('one_map_pick'));
  const best = ARMS.reduce((a, b) => (v(b[0]) > v(a[0]) ? b : a));
  return <FlowLab id="nanat-leg-lab" label="Which leg is the longest: eight ways to answer, in one cell of the final run">
    <Bars rows={legRows(key)} max={1} ticks={[0, 0.25, 0.5, 0.75, 1]} axis="share of cases right (0 to 1)" fit
      label={legLabel(key, `Muscle leg between ${range.replace('|', ' and ')} milliseconds, reading error ${error} milliseconds, way in ${shift === 0 ? 'as the map says' : shift < 0 ? `${-shift} milliseconds shorter than the map says` : `${shift} milliseconds longer than the map says`}.`)} />
    <FlowControls>
      <FlowChoice label="Muscle leg’s range (ms)" value={range} onChange={setRange} options={RANGES} />
      <FlowChoice label="Error of one reading (ms)" value={error} onChange={setError} options={[[1, '1'], [2, '2'], [5, '5']]} />
      <FlowChoice label="True way in, against the map (ms)" value={shift} onChange={setShift} options={SHIFT} />
    </FlowControls>
    <FlowReadout>
      One reading where the map says is right in <strong>{pct(v('one_map_pick'))}%</strong> of cases; four readings with no map in <strong>{pct(v('four_raw'))}%</strong>; two readings in <strong>{pct(v('two'))}%</strong>.
      {' '}{Math.abs(lead) < 0.5 ? 'The single reading and the four raw readings are level here.' : lead > 0 ? `The single reading leads the four raw readings by ${lead.toFixed(1)} points.` : `The four raw readings lead the single reading by ${(-lead).toFixed(1)} points.`}
      {' '}{twoLead > 0.5 ? `Two readings are ${twoLead.toFixed(1)} points ahead of one.` : twoLead < -0.5 ? `Two readings are ${(-twoLead).toFixed(1)} points behind one.` : 'Two readings and one are level.'}
      {' '}Highest here: {best[1]}, {pct(v(best[0]))}%. Means of three seeds of 4,000 cases; differences under about 1 point are within what the seeds vary by.
    </FlowReadout>
  </FlowLab>;
}

export function DepthLab() {
  const [shift, setShift] = useState(0);
  const [place, setPlace] = useState('0.31');
  const key = `${place}|${shift}`, c = ribbon[key];
  const d = 100 * (c.half_reading.mean - c.best_fixed.mean), dp = 100 * (c.half_pulled.mean - c.best_fixed.mean);
  const say = x => (x > 0.5 ? `${x.toFixed(1)} points ahead of` : x < -0.5 ? `${(-x).toFixed(1)} points behind` : 'level with');
  return <FlowLab id="nanat-depth-lab" label="A point in the middle third: one depth for all sites against a reading at the site">
    <Bars rows={depthRows(key)} max={1} ticks={[0, 0.25, 0.5, 0.75, 1]} axis="share of sites hit (0 to 1)" fit
      label={`Share of sites at which the point lies in the middle third. Reading shifted by ${shift} millimetres, placement error ${place === '0' ? 'none' : '0.31 millimetres'}. ${depthRows(key).map(r => `${r.name}: ${r.text}`).join('; ')}.`} />
    <FlowControls>
      <FlowSlider name="The reading is off by (mm, either way)" value={shift} min={0} max={0.8} step={0.1} onChange={v => setShift(Math.round(v * 10) / 10)} format={v => v.toFixed(1)} />
      <FlowChoice label="Placement error, every arm" value={place} onChange={setPlace} options={[['0', 'none'], ['0.31', 'SD 0.31 mm']]} />
    </FlowControls>
    <FlowReadout>
      The best single depth is {c.bestDepth.toFixed(2)} mm and puts the point in the middle third at <strong>{pct(c.best_fixed.mean)}%</strong> of sites.
      {' '}Half the reading at the site: <strong>{pct(c.half_reading.mean)}%</strong>, {say(d)} the best single depth.
      {' '}Half the reading pulled towards 2.5 mm: <strong>{pct(c.half_pulled.mean)}%</strong>, {say(dp)} it.
    </FlowReadout>
  </FlowLab>;
}
