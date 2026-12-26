import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, C, fixed, ink, L, Mark, num, R, T, Tc } from './SignalShared.jsx';
import { KINDS, READINGS, THRESHOLD, two } from './SignalFigures.jsx';
import results from '../../../data/signalling-results.js';
import { atLeastOne, cellsWithin, exactly, INSIDE_UV, lawUv, merged, radius } from '../../../data/signalling-model.js';

/* Labs of Neurons, Synapses & Neural Signaling.
 * A, B and C run exact formulas (signalling-model.js, the same as exact.py).
 * D shows the finals' own numbers (signalling-results.js): it computes nothing. */

const log = v => Math.log10(v);

/* ------------------------------------------------------------------ lab A: move the microphone */

export function MicrophoneLab() {
  const [r, setR] = useState(30);
  const [alpha, setAlpha] = useState(2);
  const [threshold, setThreshold] = useState(Math.round(THRESHOLD / 10) * 10);
  const amp = lawUv(r, alpha), rad = radius(threshold, alpha), heard = amp >= threshold;
  return <FlowLab id="signal-microphone-lab" label="One cell at a chosen distance from the electrode: how large its spike is, and whether it clears the threshold">
    <Canvas label={`Spike size against distance from the electrode, on logarithmic axes, for an amplitude law with exponent ${alpha}. A cell ${r} micrometres away gives ${amp.toFixed(0)} microvolts; the threshold is ${threshold} microvolts; the listening radius is ${rad.toFixed(1)} micrometres.`} height={170} fit max={330}>
      {E => {
        const left = 36, right = E - 10, top = 20, bottom = 128, out = [];
        const x = d => left + (right - left) * (log(d) - log(5)) / (log(150) - log(5));
        const y = v => bottom - (bottom - top) * log(Math.min(Math.max(v, 1), 3000)) / log(3000);
        [1, 10, 100, 1000].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 3.4} a="end" c={ink.axis}>{String(v)}</T>);
        });
        [5, 15, 50, 150].forEach(d => {
          out.push(<L key={`k${d}`} plain c={ink.axis} sw={1.2} p={[[x(d), bottom], [x(d), bottom + 3]]} />);
          out.push(<Tc key={`x${d}`} x={x(d)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(d)}</Tc>);
        });
        out.push(<L key="law" plain c={ink.neutral} sw={2} p={Array.from({ length: 60 }, (_, i) => { const d = 5 * 30 ** (i / 59); return [x(d), y(lawUv(d, alpha))]; })} />);
        out.push(<L key="thr" plain c={ink.warn} sw={1.4} dash="4 3" p={[[left, y(threshold)], [right, y(threshold)]]} />);
        out.push(<Mark key="cell" x={x(r)} y={y(amp)} shape="circle" c={heard ? ink.shared : ink.line} hollow={!heard} size={4.4} />);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>distance from the electrode (µm)</T>);
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>spike size outside (µV)</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Distance of the cell (µm)" value={r} min={5} max={150} step={1} onChange={setR} format={v => `${v}`} />
      <FlowChoice label="Amplitude falls as" value={alpha} onChange={setAlpha} options={[[1, '1/r'], [2, '1/r²'], [3, '1/r³']]} />
      <FlowSlider name="Threshold (µV)" value={threshold} min={40} max={300} step={10} onChange={setThreshold} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      At {r} µm: <strong>{amp >= 100 ? amp.toFixed(0) : num(amp, 1)} µV</strong> outside, <strong>{Math.round(INSIDE_UV / amp).toLocaleString('en-US')} to 1</strong>. {heard ? 'Audible.' : 'Under the threshold.'}
      {' '}{rad > 0 ? <>Listening radius <strong>{num(rad, 1)} µm</strong>, about <strong>{Math.round(cellsWithin(rad))} cells</strong>.</> : <>No cell clears this threshold.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab B: the relay */

/** A chance to three decimals; a chance above 0 that would print as 0.000 is written as such. */
const small = v => (v > 0 && v < 0.0005 ? 'under 0.001' : fixed(v, 3));

export function RelayLab() {
  const [p, setP] = useState(0.14);
  const [n, setN] = useState(5);
  const bars = Array.from({ length: 7 }, (_, k) => (k < 6 ? exactly(p, n, k) : 1 - Array.from({ length: 6 }, (__, j) => exactly(p, n, j)).reduce((a, b) => a + b, 0)));
  const any = atLeastOne(p, n);
  return <FlowLab id="signal-relay-lab" label="A relay that passes each press with a fixed chance: how many buzzes come out of a run of presses">
    <Canvas label={`Chance of 0, 1, 2 and more buzzes out of ${n} presses when each press passes with probability ${fixed(p, 2)}. No buzz at all: ${small(bars[0])}. Below it, the measured range of release probability, 0 to 0.53 with mean 0.14, and the chosen value.`} height={176} fit max={330}>
      {E => {
        const left = 8, right = E - 8, bottom = 96, top = 14, w = (right - left) / 7, out = [];
        bars.forEach((v, k) => {
          const h = (bottom - top) * Math.max(0, v);
          out.push(<R key={`b${k}`} x={left + k * w + 3} y={bottom - h} w={w - 6} h={h} c={k ? ink.shared : ink.line} fill={k ? ink.shared : ink.line} o={0.75} sw={1} r={1} />);
          out.push(<Tc key={`n${k}`} x={left + (k + 0.5) * w} y={bottom + 13} c={ink.axis} lo={1} hi={E - 1}>{k < 6 ? String(k) : '6+'}</Tc>);
        });
        out.push(<L key="base" plain c={ink.axis} sw={1.2} p={[[left, bottom], [right, bottom]]} />);
        out.push(<T key="xl" x={right} y={bottom + 26} a="end" c={ink.muted}>buzzes out of the run</T>);
        const sy = 150, sx = v => left + (right - left) * v / 0.6;
        out.push(<L key="axis" plain c={ink.axis} sw={1} p={[[sx(0), sy], [sx(0.6), sy]]} />);
        out.push(<L key="range" plain c={ink.neutral} sw={4} p={[[sx(0), sy], [sx(0.53), sy]]} />);
        out.push(<Mark key="mean" x={sx(0.14)} y={sy} shape="diamond" c={ink.text} size={3.4} />);
        out.push(<Mark key="p" x={sx(p)} y={sy - 9} shape="triangle" c={ink.shared} size={3.4} />);
        out.push(<T key="sl" x={left} y={sy + 16} a="start" c={ink.muted}>measured range of P<tspan dy="0.3em" style={{ fontSize: '0.78em' }}>rel</tspan><tspan dy="-0.3em">: 0 to .53</tspan></T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name={<span>Chance that one press gets through, <span style={{ whiteSpace: 'nowrap' }}>P<sub>rel</sub></span></span>} value={p} min={0} max={0.6} step={0.01} onChange={setP} format={v => fixed(v, 2)} />
      <FlowSlider name="Presses in the run, N" value={n} min={1} max={30} step={1} onChange={setN} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      {n} {n === 1 ? 'press' : 'presses'} at P<sub>rel</sub> {fixed(p, 2)}: at least one buzz <strong>{fixed(any, 3)}</strong>, none at all {small(1 - any)}.
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab C: a merged unit */

export function MergeLab() {
  const [purity, setPurity] = useState(0.5);
  const [rate, setRate] = useState(5);
  const [minutes, setMinutes] = useState(3);
  const m = merged({ purity, others: 10, rate, minutes }), single = merged({ purity: 1, others: 0, rate, minutes });
  const top = Math.max(10, m.chance * 1.15);
  return <FlowLab id="signal-merge-lab" label="A unit that mixes several cells: how many short intervals it shows, and how many chance would give">
    <Canvas label={`A unit of ${rate} detections a second recorded for ${minutes} minutes, taking the share ${fixed(purity, 2)} of them from one cell and the rest from ten others. Chance at this rate would give ${num(m.chance, 1)} short intervals; this unit is expected to show ${num(m.seen, 1)}; a single cell would show none.`} height={118} fit max={330}>
      {E => {
        const left = 6, right = E - 44, out = [];
        const x = v => left + (right - left) * Math.min(v, top) / top;
        [['chance, at the unit’s rate', m.chance, ink.neutral], ['this unit', m.seen, ink.warn], ['one cell alone', single.seen, ink.shared]].forEach(([name, v, c], i) => {
          const y = 12 + i * 34;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.muted}>{name}</T>);
          out.push(<L key={`t${i}`} plain c={ink.axis} sw={0.8} p={[[x(0), y + 10], [x(top), y + 10]]} />);
          if (v > 0) out.push(<L key={`b${i}`} plain c={c} sw={6} p={[[x(0), y + 10], [Math.max(x(v), x(0) + 0.6), y + 10]]} />);
          out.push(<T key={`v${i}`} x={right + 5} y={y + 13.4} a="start" c={ink.text}>{v >= 100 ? v.toFixed(0) : num(v, 1)}</T>);
        });
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Purity of the unit" value={purity} min={0.1} max={1} step={0.05} onChange={setPurity} format={v => fixed(v, 2)} />
      <FlowSlider name="Detections a second" value={rate} min={0.5} max={20} step={0.5} onChange={setRate} format={v => fixed(v, 1)} />
      <FlowSlider name="Minutes recorded" value={minutes} min={1} max={60} step={1} onChange={setMinutes} format={v => `${v}`} />
    </FlowControls>
    <FlowReadout>
      Chance <strong>{m.chance >= 100 ? m.chance.toFixed(0) : num(m.chance, 1)}</strong>, this unit <strong>{m.seen >= 100 ? m.seen.toFixed(0) : num(m.seen, 1)}</strong>: ratio <strong>{fixed(m.ratio, 2)}</strong>, {num(100 * m.share, 2)}% of its intervals.
      {' '}{m.chance < 5 ? 'Too few expected to tell.' : m.ratio < 0.3 ? 'Close to one cell.' : 'A mixture.'}
    </FlowReadout>
  </FlowLab>;
}

/* ------------------------------------------------------------------ lab D: which reading */

const SHORT = { limit_audible: 'limit: counts of the audible cells', units: 'units', depth_split: 'depth split', 'bands+level': 'depth bands with the level', crossings: 'the crossing count', level: 'the level', random_split: 'random split (a control)' };
const NAMES = Object.fromEntries(READINGS.map(([k, , c]) => [k, [SHORT[k], c]]));
const SHOWN = ['limit_audible', 'units', 'depth_split', 'bands+level', 'crossings', 'level', 'random_split'];

export function ReadingLab() {
  const [kind, setKind] = useState('spread');
  const [count, setCount] = useState('1');
  const cos = kind !== 'spread';
  const n = cos && !['1', '8'].includes(count) ? '1' : count;
  const data = cos ? results.cosine[n][kind] : results.sweep[n];
  const rowH = 27, best = data['bands+level'].median, units = data.units.median;
  const f = results.frozen[kind];
  return <FlowLab id="signal-reading-lab" label="The finals: every reading of the same simulated traces, by kind of neighbourhood and number of electrodes">
    <Canvas label={`${KINDS.find(k => k[0] === kind)[1]}; ${n} electrode${n === '1' ? '' : 's'}. ${SHOWN.map(k => `${NAMES[k][0]}: ${two(data[k].median)}`).join('; ')}.`} height={10 + SHOWN.length * rowH + 28} fit max={330}>
      {E => {
        const left = 4, right = E - 30, out = [];
        const x = v => left + (right - left) * Math.max(0, Math.min(1, v));
        SHOWN.forEach((k, i) => {
          const s = data[k], y = 12 + i * rowH, [name, c] = NAMES[k];
          out.push(<T key={`n${k}`} x={left} y={y} a="start" c={ink.muted}>{name}</T>);
          out.push(<L key={`t${k}`} plain c={ink.axis} sw={0.7} p={[[x(0), y + 8], [x(1), y + 8]]} />);
          if (s.median > 0.004) out.push(<L key={`b${k}`} plain c={c} sw={3.8} p={[[x(0), y + 8], [x(s.median), y + 8]]} />);
          s.worlds.forEach((v, j) => out.push(<C key={`d${k}${j}`} x={x(v)} y={y + 8} r={1.4} c={ink.text} fill={ink.text} sw={0.5} />));
          out.push(<T key={`v${k}`} x={right + 4} y={y + 11.4} a="start" c={ink.text}>{two(s.median)}</T>);
        });
        const axisY = 12 + SHOWN.length * rowH - 6;
        [0, 0.5, 1].forEach(v => out.push(<Tc key={`x${v}`} x={x(v)} y={axisY + 12} c={ink.axis} lo={1} hi={E - 1}>{v === 0 ? '0' : v === 1 ? '1' : '.5'}</Tc>));
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowChoice label="Neighbourhood" value={kind} onChange={setKind} options={[['spread', 'spread'], ['aligned', 'aligned'], ['opposed', 'opposed']]} />
      <FlowChoice label="Electrodes read together" value={n} onChange={setCount}
        options={(cos ? ['1', '8'] : ['1', '2', '4', '8', '16']).map(v => [v, v])} />
    </FlowControls>
    <FlowReadout>
      Units <strong>{two(units)}</strong>, bands with the level <strong>{two(best)}</strong>, level {two(data.level.median)}, crossing count {two(data.crossings.median)} (at {f.cross[n]} × MAD).
    </FlowReadout>
  </FlowLab>;
}
