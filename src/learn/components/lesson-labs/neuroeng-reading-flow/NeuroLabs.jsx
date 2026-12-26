import { useMemo, useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, fixed, ink, Key, L, Mark, num, R, T, Tc } from './NeuroShared.jsx';
import { LINKS } from './NeuroFigures.jsx';
import { choices, ladder } from '../../../data/neuroeng-scales.js';
import { world } from '../../../data/neuroeng-results.js';

/* Labs of the lesson Neural Engineering: From Biological Questions to Engineered Systems.
 *
 * Lab A draws ONE arm with the rules of the clinic (public/learn-code/neuroeng/clinic.py):
 * the same times, the same noise on times, the same threshold and the same window. It is
 * one case at a time, so it shows how an answer goes wrong, not how often.
 * Lab B runs the arithmetic of the decade chart (neuroeng-scales.js, ladder.py). */

export const predicted = j => world.baseLatency + world.stepLatency * (j - 1);
/** What a blocked link passes in the lab: the middle of the clinic's range of 0 to 0.15. */
export const LAB_BLOCK = world.blockPasses / 2;

/** A small deterministic generator, so that the same controls always give the same arm. */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const normal = r => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());

/** One arm: for each link, the times at which the muscle answered. Nothing says which reply is which. */
export function traces({ blocked, share, seed }) {
  const r = rng(seed * 7919 + 13);
  const pass = Array.from({ length: 6 }, (_, j) => (j === blocked ? LAB_BLOCK : 1));
  return LINKS.map((_, i) => {
    const j = i + 1;
    let through = 1;
    for (let n = 1; n <= j; n += 1) through *= pass[n];
    through *= Math.exp(normal(r) * world.amplitudeNoise);
    const arrivals = [];
    if (through >= world.threshold) arrivals.push(predicted(j) + normal(r) * world.latencyNoise);
    const also = r(), size = Math.exp(normal(r) * world.amplitudeNoise), jitter = normal(r);
    if (j >= 3 && also < share && pass[1] * size >= world.threshold) arrivals.push(world.directLatency + jitter * world.latencyNoise);
    return arrivals.sort((a, b) => a - b);
  });
}

/** Walk out from the muscle: the first link that did not answer is named. */
export const answerWhether = rows => { for (let j = 1; j <= 5; j += 1) if (!rows[j - 1].length) return j; return 0; };
/** The same walk, but a reply counts only inside the window around the predicted time. */
export const answerWhen = rows => {
  for (let j = 1; j <= 5; j += 1) if (!rows[j - 1].some(t => Math.abs(t - predicted(j)) <= world.window)) return j;
  return 0;
};
const name = j => (j === 0 ? 'nothing is blocked' : `the ${LINKS[j - 1]}`);
const short = j => (j === 0 ? 'nothing blocked' : name(j));

/* ------------------------------------------------------------------ lab A */

export function ClinicLab() {
  const [blocked, setBlocked] = useState(5);
  const [share, setShare] = useState(world.directShare);
  const [seed, setSeed] = useState(1);
  const rows = useMemo(() => traces({ blocked, share, seed }), [blocked, share, seed]);
  const whether = answerWhether(rows), when = answerWhen(rows);
  const rowH = 25;

  return <FlowLab id="neuro-clinic-lab" label="One arm: five shocks and what came back">
    <Key items={[
      { name: 'a reply inside the window around the predicted time', shape: 'circle', c: ink.adapted },
      { name: 'a reply outside it', shape: 'circle', c: ink.warn, hollow: true },
      { name: `the window, predicted time ± ${world.window} ms`, line: true, c: ink.adapted, dash: '3 3' },
    ]} />
    <Canvas label={`Five shocks on one arm and the times at which the muscle answered. ${blocked === 0 ? 'Nothing is blocked' : `The block is at ${name(blocked)}`}. ${rows.map((a, i) => `${LINKS[i]}: ${a.length ? a.map(t => `${t.toFixed(1)} ms`).join(' and ') : 'silent'}`).join('; ')}.`} height={22 + LINKS.length * rowH + 30} fit max={330}>
      {E => {
        const left = 76, right = E - 10, tmax = 6.6;
        const tx = t => left + (right - left) * (t / tmax);
        const out = [];
        rows.forEach((arr, i) => {
          const j = i + 1, y = 22 + i * rowH, want = predicted(j);
          out.push(<T key={`n${j}`} x={left - 8} y={y + 3.4} a="end" c={ink.muted}>{`${j} ${LINKS[i]}`}</T>);
          out.push(<L key={`r${j}`} plain c={ink.axis} sw={1} p={[[left, y], [right, y]]} />);
          out.push(<R key={`w${j}`} x={tx(want - world.window)} y={y - 5} w={tx(want + world.window) - tx(want - world.window)}
            h={10} c={ink.adapted} fill={ink.adapted} o={0.16} dash="3 3" sw={1} r={1} />);
          arr.forEach((t, n) => {
            const inside = Math.abs(t - want) <= world.window;
            out.push(<Mark key={`m${j}-${n}`} x={tx(t)} y={y} shape="circle" size={3.8} c={inside ? ink.adapted : ink.warn} hollow={!inside} />);
          });
          // above the row's line and to the right of every window, so that nothing crosses the word
          if (!arr.length) out.push(<T key={`s${j}`} x={right} y={y - 8} a="end" c={ink.muted}>silent</T>);
        });
        const axisY = 22 + LINKS.length * rowH - 4;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, axisY], [right, axisY]]} />);
        for (let t = 0; t <= 6; t += 2) {
          out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[tx(t), axisY], [tx(t), axisY + 3]]} />);
          out.push(<Tc key={`t${t}`} x={tx(t)} y={axisY + 13} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
        }
        out.push(<T key="xl" x={right} y={axisY + 25} a="end" c={ink.muted}>time at the muscle (ms)</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Blocked link" value={blocked} onChange={setBlocked}
        options={[[0, 'none'], [1, 'muscle'], [2, 'junction'], [3, 'forearm'], [4, 'upper arm'], [5, 'root']]} />
      <FlowSlider name="Share of shocks that also twitch the muscle" value={share} min={0} max={1} step={0.05}
        onChange={setShare} format={v => fixed(v, 2)} />
      <FlowSlider name="Arm number" value={seed} min={1} max={40} step={1} onChange={setSeed} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      Block: <strong>{blocked === 0 ? 'none' : name(blocked)}</strong>. <em>Did it answer?</em> says <strong>{short(whether)}</strong>. <em>When?</em> says <strong>{short(when)}</strong>.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab B */

const AXIS = [
  { key: 'charge', name: 'charge needed (pC): a floor', lo: 0.01, hi: 100 },
  { key: 'opening', name: 'one opening, heart-cell channel (fC)', lo: 0.1, hi: 10 },
  { key: 'count', name: 'openings to carry it: not a floor', lo: 1, hi: 100000 },
];
const tick = v => (v >= 1000 ? `${v / 1000}k` : String(v));

export function DecadeLab() {
  const [diameterUm, setDiameterUm] = useState(Math.round(choices.diameter.value * 1e6));
  const [swingMv, setSwingMv] = useState(Math.round(choices.swing.value * 1e3));
  const [driveMv, setDriveMv] = useState(Math.round(choices.drive.value * 1e3));
  const at = drive => ladder({ diameter: diameterUm * 1e-6, swing: swingMv * 1e-3, drive: drive * 1e-3 });
  const l = at(driveMv);
  const value = { charge: l.spikeCharge * 1e12, opening: l.perOpening * 1e15, count: l.openings };
  const pitch = 50;

  return <FlowLab id="neuro-decade-lab" label="The charge of one spike, and the count of openings that would carry it">
    <Canvas label={`A sphere ${diameterUm} micrometres across, swinging ${swingMv} millivolts, must be given ${num(value.charge, 3)} picocoulombs. One opening at a drive of ${driveMv} millivolts passes ${num(value.opening, 2)} femtocoulombs, so ${Math.round(value.count)} openings would carry it.`} height={8 + AXIS.length * pitch} fit max={330}>
      {E => {
        const left = 12, right = E - 14, out = [];
        AXIS.forEach((a, i) => {
          const y = 12 + i * pitch, lineY = y + 19, n = Math.round(Math.log10(a.hi / a.lo));
          const px = v => left + (right - left) * (Math.log10(v / a.lo) / n);
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.muted}>{a.name}</T>);
          out.push(<L key={`l${i}`} plain c={ink.axis} sw={1.2} p={[[left, lineY], [right, lineY]]} />);
          for (let d = 0; d <= n; d += 1) {
            const v = a.lo * 10 ** d, x = px(v);
            out.push(<L key={`k${i}-${d}`} plain c={ink.axis} sw={1.2} p={[[x, lineY], [x, lineY + 3]]} />);
            out.push(<Tc key={`t${i}-${d}`} x={x} y={lineY + 13} c={ink.axis} lo={1} hi={E - 1}>{tick(Number(v.toPrecision(1)))}</Tc>);
          }
          out.push(<L key={`s${i}`} plain c={i === 2 ? ink.adapted : ink.neutral} sw={1.6} p={[[px(value[a.key]), lineY - 5], [px(value[a.key]), lineY]]} />);
          out.push(<Mark key={`m${i}`} x={px(value[a.key])} y={lineY - 8} shape={i === 0 ? 'square' : i === 1 ? 'circle' : 'diamond'} c={i === 2 ? ink.adapted : ink.neutral} size={3.4} />);
        });
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Diameter of the sphere (µm)" value={diameterUm} min={5} max={60} step={1} onChange={setDiameterUm} format={v => `${v}`} />
      <FlowSlider name="Swing of the spike (mV)" value={swingMv} min={40} max={120} step={1} onChange={setSwingMv} format={v => `${v}`} />
      <FlowSlider name="Driving force you assume (mV)" value={driveMv} min={20} max={110} step={1} onChange={setDriveMv} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      <strong>{num(value.charge, 3)} pC</strong>, a <strong>floor</strong>. One opening of the <strong>heart-cell</strong> channel: {num(value.opening, 2)} fC.
      {' '}<strong>{Math.round(value.count)} openings</strong>, <strong>not</strong> a floor: {Math.round(at(20).openings)} at 20 mV, {Math.round(at(110).openings)} at 110 mV.
    </FlowReadout>
  </FlowLab>;
}
