import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, Mark, R, T, Tc } from './RepairShared.jsx';
import { acc, ReadingsCanvas, readingsKey } from './RepairFigures.jsx';
import { detect, trajectories } from '../../../data/neurorepair-results.js';

/* Labs of the lesson Neural Development, Injury and Repair as Engineering Constraints.
 *
 * Lab 1 computes the race exactly in the browser (the formula of race.py).
 * Lab 2 shows sixteen single injuries saved by trajectories.py: it computes nothing itself.
 * Lab 3 shows the final runs' balanced accuracies (finals.py, judge.py) at three arrival speeds. */

/* ------------------------------------------------------------------ lab 1: the race */

export const A_INF = { stump: 13 / 99, graft: 41 / 99 };
const TAU_W = 47, LO = 2, HI = 28;
export const reconnect = (d, v, aInf) => (v <= 0 ? aInf
  : aInf + (1 - aInf) * Math.exp(-d / (v * TAU_W)) * TAU_W * (Math.exp(-LO / TAU_W) - Math.exp(-HI / TAU_W)) / (HI - LO));
const days = x => `${Number(x.toFixed(x < 10 ? 1 : 0))} days`;

export function RaceLab() {
  const [d, setD] = useState(30), [v, setV] = useState(1);
  const label = `Share of cut axons that reconnect against distance from the injury to the muscle, at ${v} mm per day: `
    + `${acc(reconnect(d, v, A_INF.stump))} at ${d} mm with the stump-and-muscle condition, ${acc(reconnect(d, v, A_INF.graft))} with the graft condition.`;
  return <FlowLab id="nrep-race-lab" label="The race between regrowth and the closing window">
    <Canvas label={label} max={330} height={176} fit>
      {E => {
        const left = 34, right = E - 10, top = 8, bottom = 138;
        const x = mm => left + (right - left) * mm / 150, y = s => bottom - (bottom - top) * s;
        const out = [];
        [0, 0.25, 0.5, 0.75, 1].forEach(s => {
          out.push(<L key={`g${s}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(s)], [right, y(s)]]} />);
          out.push(<T key={`gy${s}`} x={left - 5} y={y(s) + 4} a="end" c={ink.axis}>{s === 0 ? '0' : s === 1 ? '1' : acc(s).slice(0, 3)}</T>);
        });
        [0, 50, 100, 150].forEach(mm => out.push(<Tc key={`x${mm}`} x={x(mm)} y={bottom + 14} lo={1} hi={E - 1} c={ink.axis}>{String(mm)}</Tc>));
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>mm from the injury to the muscle</T>);
        [['stump', undefined], ['graft', '5 4']].forEach(([k, dash]) => {
          const pts = [];
          for (let mm = 0; mm <= 150; mm += 2.5) pts.push([x(mm), y(reconnect(mm, v, A_INF[k]))]);
          out.push(<L key={`c${k}`} plain c={ink.regrowth} sw={1.8} dash={dash} p={pts} />);
          out.push(<Mark key={`m${k}`} x={x(d)} y={y(reconnect(d, v, A_INF[k]))} shape={k === 'stump' ? 'circle' : 'square'} size={3.6} c={ink.regrowth} hollow={k === 'graft'} />);
        });
        out.push(<L key="now" plain c={ink.line} sw={1} p={[[x(d), bottom], [x(d), top]]} dash="3 3" />);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'stump and muscle denervated together (13 of 99 at a long wait)', line: true, c: ink.regrowth },
      { name: 'graft denervated (41 of 99 at a long wait)', line: true, dash: '5 4', c: ink.regrowth }]} />
    <FlowControls>
      <FlowSlider name="Distance to the muscle" value={d} min={5} max={150} step={5} onChange={setD} format={x => `${x} mm`} />
      <FlowSlider name="Growth rate" value={v} min={0} max={3} step={0.5} onChange={setV} format={x => `${x} mm/day`} />
    </FlowControls>
    <FlowReadout>
      {v === 0
        ? <>At a growth rate of 0 nothing arrives: no cut axon reconnects. The curves show only where the acceptance would settle after a very long wait.</>
        : <>Axons start past the repair between day 2 and day 28 and arrive between <strong>{days(LO + d / v)}</strong> and <strong>{days(HI + d / v)}</strong>; the calendar rule says {days(d)}. Share that reconnects, before misdirected axons are taken away: <strong>{acc(reconnect(d, v, A_INF.stump))}</strong> (stump and muscle) or <strong>{acc(reconnect(d, v, A_INF.graft))}</strong> (graft). Both read a count made after a delayed repair as acceptance at the moment of arrival.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 2: three routes back */

const LINES = [['score', 'task score', 'square'], ['amp', 'amplitude ÷ 100', 'triangle'], ['count', 'motor units ÷ 100', 'cross'], ['late', 'share of motor units late', 'circle']];
const value = (row, key) => (key === 'amp' ? row.force / 100 : key === 'count' ? row.count / 100 : row[key]);

export function RoutesLab() {
  const [cut, setCut] = useState(0.9), [regrowth, setRegrowth] = useState('on'), [comp, setComp] = useState(0.3), [displace, setDisplace] = useState(false);
  const caseRows = trajectories.find(c => c.cut === cut && c.regrowth === regrowth && c.comp === comp && c.displace === displace).rows;
  const last = caseRows[caseRows.length - 1], first = caseRows[0];
  const returned = last.force - first.force;
  const label = `Four readings of one simulated injury over 240 days. On day 240: score ${acc(last.score)}, amplitude ${acc(last.force / 100)} of the uninjured muscle, ${last.count} motor units, share late ${acc(last.late)}. `
    + `Of the score, ${acc(first.score)} is the survivors' own, ${acc(last.takeover / 100)} take-over, ${acc(last.regrown / 100)} regrowth and ${acc(last.comp)} compensation.`;
  return <FlowLab id="nrep-routes-lab" label="Three routes back: four readings of one injury">
    <Canvas label={label} max={330} height={210} fit>
      {E => {
        const left = 34, right = E - 10, top = 8, bottom = 120;
        const x = dd => left + (right - left) * dd / 240, y = s => bottom - (bottom - top) * Math.min(1, s);
        const out = [];
        [0, 0.5, 1].forEach(s => {
          out.push(<L key={`g${s}`} plain c={ink.axis} sw={0.8} dash="2 4" p={[[left, y(s)], [right, y(s)]]} />);
          out.push(<T key={`gy${s}`} x={left - 5} y={y(s) + 4} a="end" c={ink.axis}>{s === 0.5 ? '.5' : String(s)}</T>);
        });
        [0, 60, 120, 180, 240].forEach(dd => out.push(<Tc key={`x${dd}`} x={x(dd)} y={bottom + 14} lo={1} hi={E - 1} c={ink.axis}>{String(dd)}</Tc>));
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>days after the injury</T>);
        // marks of the four lines sit on different days, so that lines lying on top of each other stay told apart
        LINES.forEach(([key, , shape], i) => {
          out.push(<L key={`l${key}`} plain c={ink.neutral} sw={1.5} p={caseRows.map(r => [x(r.day), y(value(r, key))])} />);
          caseRows.filter(r => r.day % 60 === 15 * (i + 1) % 60).forEach(r => out.push(<Mark key={`m${key}${r.day}`} x={x(r.day)} y={y(value(r, key))} shape={shape} size={3.2} c={ink.neutral} />));
        });
        // what made the day-240 score: one bar, split by route
        const by = 168, bw = right - left, parts = [['own', first.score, ink.line], ['takeover', last.takeover / 100, ink.takeover], ['regrowth', last.regrown / 100, ink.regrowth], ['comp', last.comp, ink.comp]];
        out.push(<T key="bt" x={left} y={by - 8} a="start" c={ink.text}>day 240 score, by route</T>);
        let at = left;
        parts.forEach(([k, share, c]) => { if (share > 1e-6) out.push(<R key={`b${k}`} x={at} y={by} w={bw * share} h={12} c={c} fill={c} o={0.75} sw={1} r={1} />); at += bw * share; });
        out.push(<R key="bframe" x={left} y={by} w={bw} h={12} c={ink.axis} sw={1} r={1} />);
        out.push(<T key="b0" x={left} y={by + 26} a="start" c={ink.axis}>0</T>);
        out.push(<T key="b1" x={right} y={by + 26} a="end" c={ink.axis}>1</T>);
        return out;
      }}
    </Canvas>
    <Key items={[...LINES.map(([, name, shape]) => ({ name, shape, c: ink.neutral })),
      { name: 'survivors’ own', line: true, c: ink.line }, { name: 'take-over (blue)', line: true, c: ink.takeover },
      { name: 'regrowth (amber)', line: true, c: ink.regrowth }, { name: 'compensation (salmon)', line: true, c: ink.comp }]} />
    <FlowControls>
      <FlowChoice label="Cut share" options={[[0.5, 'half'], [0.9, '90 %']]} value={cut} onChange={setCut} />
      <FlowChoice label="Regrowth" options={[['on', 'arrives'], ['stopped', 'stops at the repair']]} value={regrowth} onChange={setRegrowth} />
      <FlowChoice label="Compensation" options={[[0, 'none'], [0.3, 'up to 0.3']]} value={comp} onChange={setComp} />
      <FlowChoice label="Sprouts pushed out by arriving axons" options={[[false, 'no'], [true, 'yes']]} value={displace} onChange={setDisplace} />
    </FlowControls>
    <FlowReadout>
      On day 240 the score is <strong>{acc(last.score)}</strong>, the amplitude <strong>{acc(last.force / 100)}</strong> of an uninjured muscle, the count <strong>{last.count}</strong> motor units, and <strong>{acc(last.late)}</strong> of them late{regrowth === 'stopped' && last.late > 0.0005 ? ' (none regrew: these are surviving motor units, slow by chance or through their sprouts)' : ''}.{' '}
      {returned > 0.5
        ? <>Of the force that came back, regrowth carries <strong>{acc(last.regrown / returned)}</strong> and take-over <strong>{acc(last.takeover / returned)}</strong>.</>
        : <>No force came back.</>}
      {last.comp > 0.0005 ? <> Compensation adds <strong>{acc(last.comp)}</strong> to the score and nothing to the force.</> : null}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab 3: when the latency tells */

const PSI = [['default', '0.3'], ['psi0_0.5', '0.5'], ['psi0_0.7', '0.7']];
const OTHERS = ['score gain', 'constrained score gain', 'amplitude ratio', 'motor-unit count ratio'];
const NAMES = { 'score gain': 'the score gain', 'constrained score gain': 'the constrained score gain', 'amplitude ratio': 'the amplitude', 'motor-unit count ratio': 'the motor-unit count' };

export function ReadingsLab() {
  const [setting, setSetting] = useState('default');
  const D = detect[setting];
  const best = day => OTHERS.reduce((a, k) => (D[day][k].mean > D[day][a].mean ? k : a), OTHERS[0]);
  const label = `Balanced accuracy of five readings at days 30, 60, 120 and 240 when newly arrived fibres conduct at ${PSI.find(p => p[0] === setting)[1]} of normal speed. `
    + `Late motor units: ${['30', '60', '120', '240'].map(dd => acc(D[dd]['late motor units'].mean)).join(', ')}.`;
  return <FlowLab id="nrep-readings-lab" label="When the latency reading tells">
    <ReadingsCanvas detect={D} label={label} fit />
    <Key items={readingsKey} />
    <FlowControls>
      <FlowChoice label="Speed of a newly arrived fibre, share of normal" options={PSI.map(([k, t]) => [k, t])} value={setting} onChange={setSetting} />
    </FlowControls>
    <FlowReadout>
      Day 30: late motor units <strong>{acc(D['30']['late motor units'].mean)}</strong>, the best other reading ({NAMES[best('30')]}) <strong>{acc(D['30'][best('30')].mean)}</strong>.
      Day 240: late motor units <strong>{acc(D['240']['late motor units'].mean)}</strong>, {NAMES[best('240')]} <strong>{acc(D['240'][best('240')].mean)}</strong>. A coin scores .500.
    </FlowReadout>
  </FlowLab>;
}
