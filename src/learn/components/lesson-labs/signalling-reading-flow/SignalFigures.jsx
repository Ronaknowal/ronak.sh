import { useId } from 'react';
import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './SignalShared.jsx';
import { Neuron } from '../anatomy/Neuron.jsx';
import { Synapse, synapsePoint } from '../anatomy/Synapse.jsx';
import { Micropipette, Microwire } from '../anatomy/Electrodes.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import results from '../../../data/signalling-results.js';
import { lawUv, R_STOP } from '../../../data/signalling-model.js';

/* Drawings for Neurons, Synapses & Neural Signaling.  Every trace drawn here is a drawing
 * or a simulation of ours, never a recording.  Colours mean the same in every drawing:
 * amber for the event picture (a unit, a named sender), blue for the trace picture (the
 * level, the crossing count, the depth bands), salmon for the threshold and what is lost,
 * neutral for tissue, cells and limits read from the simulation's record.
 *
 * Every label has a line of its own or is clamped inside the drawing; no line, bar or
 * axis is drawn at the height of a label. */

export const two = v => (Math.abs(v) < 0.005 ? '.00' : v.toFixed(2).replace(/^(-?)0\./, '$1.').replace('-', '−'));
const A = results.audibility;
export const THRESHOLD = A.threshold.median;
export const EARSHOT = A.radius.median;

/** The lesson's waveform (a drawing aid; the same formula as template() in stairwell.py). */
export const wave = (t, w) => -Math.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * Math.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2));
/** A small fixed generator: the same picture on every visit. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/* ------------------------------------------------- 1. two pictures of one event */

/** Left: the event inside the cell, drawn to a millivolt bar. Right: the same event outside, to a microvolt bar. */
export function TwoPicturesFigure() {
  const edge = Math.round(A.ratioAtEdge / 10) * 10;
  return <Figure id="two-pictures">
    <Canvas label={`Two drawings of one event. Inside the cell it is an upward swing of about 100 millivolts lasting a millisecond or two. Outside the cell, 50 micrometres away, it is a downward dip of about 60 microvolts: about 1,667 times smaller. Neither drawing is a recording.`} height={184}>
      {E => {
        const mid = E / 2, out = [], base = 122;
        const panel = (x0, x1, up, name, bar, barLabel, c) => {
          const w = x1 - x0, pts = [];
          for (let i = 0; i <= 60; i += 1) {
            const t = -1 + 3.2 * i / 60, v = up ? Math.exp(-((t / 0.42) ** 2)) - 0.12 * Math.exp(-(((t - 1.1) / 0.8) ** 2)) : 0.34 * wave(t, 0.6);
            pts.push([x0 + 8 + (w - 16) * i / 60, base - 78 * v - (up ? 0 : 60)]);
          }
          out.push(<T key={`n${x0}`} x={x0 + 4} y={12} a="start" c={ink.text} b>{name}</T>);
          out.push(<L key={`a${x0}`} plain c={ink.axis} sw={1} dash="2 3" p={[[x0 + 4, up ? base : base - 60], [x1 - 4, up ? base : base - 60]]} />);
          out.push(<L key={`w${x0}`} plain c={c} sw={2.2} p={pts} />);
          out.push(<L key={`b${x0}`} plain c={ink.text} sw={2} p={[[x1 - 12, base - 78 * bar - (up ? 0 : 20)], [x1 - 12, base - (up ? 0 : 20)]]} />);
          out.push(<T key={`l${x0}`} x={x1 - 4} y={148} a="end" c={ink.text}>{barLabel}</T>);
        };
        panel(0, mid - 6, true, 'inside the cell', 1, 'bar: 100 mV', ink.neutral);
        panel(mid + 6, E, false, '50 µm outside', 0.34, 'bar: 60 µV', ink.adapted);
        out.push(<T key="time" x={4} y={163} a="start" c={ink.muted}>each drawing spans about 3 ms</T>);
        out.push(<T key="foot" x={4} y={177} a="start" c={ink.muted}>drawings, not recordings</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">The two bars differ by a factor of 1,667. At the edge of earshot ({EARSHOT.toFixed(0)} µm in our simulation) the factor is about {edge}; at 15 µm, where our law stops, it is 150.</p>
  </Figure>;
}

/* ------------------------------------------------- 2. the event */

/** A schematic event inside the cell: threshold, swing, dead time. */
export function EventFigure() {
  return <Figure id="event">
    <Canvas label="A schematic event inside the cell. The voltage rests near minus 65 millivolts. A push that stays below the threshold, 20 to 30 millivolts above rest, dies away. A push that reaches it sets off the full swing of about 100 millivolts, the same size however hard the push. For about 2 milliseconds afterwards no second event can start." height={190}>
      {E => {
        const left = 8, right = E - 8, rest = 128, thr = 102, out = [];
        const x = t => left + (right - left) * t / 10;
        const small = [], big = [];
        for (let i = 0; i <= 50; i += 1) { const t = 0.4 + 2.6 * i / 50; small.push([x(t), rest - 18 * Math.exp(-(((t - 1.5) / 0.5) ** 2))]); }
        for (let i = 0; i <= 90; i += 1) {
          const t = 4 + 5.4 * i / 90, rise = 26 * Math.min(1, Math.max(0, (t - 4.2) / 0.9));
          const spike = t > 5.1 ? 84 * Math.exp(-(((t - 5.45) / 0.3) ** 2)) - 10 * Math.exp(-(((t - 6.4) / 0.7) ** 2)) : 0;
          big.push([x(t), rest - (t < 5.1 ? rise : 26 * Math.exp(-(t - 5.1) / 0.12)) - spike]);
        }
        out.push(<L key="rest" plain c={ink.axis} sw={1} p={[[left, rest], [right, rest]]} />);
        out.push(<L key="thr" plain c={ink.warn} sw={1.2} dash="4 3" p={[[left, thr], [right, thr]]} />);
        out.push(<T key="thrl" x={right} y={thr - 5} a="end" c={ink.warn}>threshold</T>);
        out.push(<T key="restl" x={left} y={170} a="start" c={ink.muted}>rest, about −65 mV (the level line)</T>);
        out.push(<L key="s" plain c={ink.neutral} sw={2} p={small} />);
        out.push(<L key="b" plain c={ink.shared} sw={2.2} p={big} />);
        out.push(<Tc key="l1" x={x(1.5)} y={rest + 13} c={ink.neutral} lo={2} hi={E - 2}>dies away</Tc>);
        out.push(<Tc key="l2" x={x(5.45)} y={12} c={ink.shared} b lo={2} hi={E - 2}>full swing, ~100 mV</Tc>);
        out.push(<R key="dead" x={x(5.3)} y={150} w={x(7.3) - x(5.3)} h={5} c={ink.warn} fill={ink.warn} o={0.5} sw={1} r={1} />);
        out.push(<T key="l3" x={left} y={184} a="start" c={ink.warn}>dead time, ~2 ms (the bar)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a push that stays under the threshold', line: true, c: ink.neutral },
      { name: 'a push that reaches it: the event (a drawing, not a recording)', line: true, c: ink.shared },
    ]} />
  </Figure>;
}

/* ------------------------------------------------- 3. who is in earshot */

/** A slice through the simulated sphere: the electrode, the stop of the law, the listening radius, the sphere. */
export function EarshotFigure() {
  const r = rng(77), cells = [];
  // a slab 12 um thick holds about 3.6 cells per 1,000 square micrometres at the stated density
  for (let i = 0; i < 41; i += 1) { const a = 2 * Math.PI * r(), d = 60 * Math.sqrt(r()); cells.push([d * Math.cos(a), d * Math.sin(a), d]); }
  return <Figure id="earshot">
    <Canvas label={`A slice through the tissue around the electrode, drawn to scale. Cells are dots at the published density. Inside the listening radius of ${EARSHOT.toFixed(0)} micrometres a cell's spike clears the threshold of ${THRESHOLD.toFixed(0)} microvolts; outside it the cell only adds to the hash. The law stops at ${R_STOP} micrometres. The sphere simulated cell by cell ends at 60 micrometres.`} height={236} max={236}>
      {E => {
        const cx = E / 2, cy = 112, s = 1.62, out = [];
        [[60, ink.axis, '4 3'], [EARSHOT, ink.warn, undefined], [R_STOP, ink.muted, '2 2']].forEach(([rad, c, dash], i) => {
          const pts = Array.from({ length: 73 }, (_, k) => [cx + s * rad * Math.cos(k * Math.PI / 36), cy + s * rad * Math.sin(k * Math.PI / 36)]);
          out.push(<L key={`ring${i}`} plain c={c} sw={1.4} dash={dash} p={pts} />);
        });
        cells.forEach(([x, y, d], i) => out.push(<C key={`c${i}`} x={cx + s * x} y={cy + s * y} r={d <= EARSHOT ? 2.6 : 1.7}
          c={d <= EARSHOT ? ink.shared : ink.line} fill={d <= EARSHOT ? ink.shared : ink.fill} sw={1.2} />));
        out.push(<Mark key="e" x={cx} y={cy} shape="cross" c={ink.text} size={3.4} />);
        out.push(<T key="l" x={2} y={229} a="start" c={ink.muted}>{`rings at ${R_STOP}, ${EARSHOT.toFixed(0)} and 60 µm`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the electrode', shape: 'cross', c: ink.text },
      { name: `the listening radius: a spike here is ${THRESHOLD.toFixed(0)} µV after the band`, line: true, c: ink.warn },
      { name: 'a cell in the audible set', shape: 'circle', c: ink.shared },
      { name: 'a cell that only adds to the hash', shape: 'circle', c: ink.line, hollow: true },
      { name: `where our law stops (${R_STOP} µm) and where the simulated sphere ends (60 µm)`, line: true, c: ink.axis, dash: '4 3' },
    ]} />
    <p className="signal-caption-note">A slice 12 µm thick, so about one cell in seven of the sphere is drawn. Positions are drawn at random at the stated density; this is not a picture of tissue.</p>
  </Figure>;
}

/* ------------------------------------------------- 4. the band's price */

export function BandFigure() {
  const rows = results.exact.band;
  return <Figure id="band">
    <Canvas label={`Share of tissue in which the broadest of our waveforms stops being audible, against where the lower corner of the band is put. At 150 hertz it is ${(100 * rows.find(b => b.lo === 150).loss2).toFixed(1)} per cent, at 300 hertz ${(100 * rows.find(b => b.lo === 300).loss2).toFixed(1)} per cent, at 500 hertz ${(100 * rows.find(b => b.lo === 500).loss2).toFixed(1)} per cent, for an inverse-square law.`} height={170}>
      {E => {
        const left = 30, right = E - 8, top = 22, bottom = 128, out = [];
        const x = f => left + (right - left) * (f - 100) / 500, y = v => bottom - (bottom - top) * v / 0.7;
        [0, 0.2, 0.4, 0.6].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} p={[[left, y(v)], [right, y(v)]]} />);
          if (v) out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 3.4} a="end" c={ink.axis}>{`${Math.round(v * 100)}%`}</T>);
        });
        [100, 200, 300, 400, 500, 600].forEach(f => {
          out.push(<L key={`k${f}`} plain c={ink.axis} sw={1.2} p={[[x(f), bottom], [x(f), bottom + 3]]} />);
          out.push(<Tc key={`x${f}`} x={x(f)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(f)}</Tc>);
        });
        out.push(<L key="a3" plain c={ink.warn} sw={1.6} dash="5 3" p={rows.map(b => [x(b.lo), y(b.loss3)])} />);
        out.push(<L key="a2" plain c={ink.warn} sw={2.4} p={rows.map(b => [x(b.lo), y(b.loss2)])} />);
        const b300 = rows.find(b => b.lo === 300);
        out.push(<Mark key="m" x={x(300)} y={y(b300.loss2)} shape="circle" c={ink.text} size={3.6} />);
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>lower corner of the band (Hz)</T>);
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>tissue lost for the broad spike</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'amplitude falling as 1/r² (the lesson’s law)', line: true, c: ink.warn },
      { name: 'amplitude falling as 1/r³', line: true, c: ink.warn, dash: '5 3' },
      { name: 'the usual corner, 300 Hz', shape: 'circle', c: ink.text },
    ]} />
  </Figure>;
}

/* ------------------------------------------------- 5. the sweep */

export const READINGS = [
  ['limit_audible', 'limit: true counts of the audible cells', ink.neutral, 'diamond', true],
  ['units', 'units (16 groups by shape)', ink.shared, 'circle', false],
  ['depth_split', 'the same detections, 8 groups by depth alone', ink.shared, 'circle', true],
  ['bands+level', 'depth bands with the level', ink.adapted, 'square', false],
  ['crossings', 'the crossing count', ink.adapted, 'triangle', true],
  ['level', 'the level', ink.adapted, 'triangle', false],
  ['random_split', 'control: the detections split at random', ink.muted, 'cross', false],
];

/** R² against the number of electrodes: the median over the eight spread worlds, one line per reading. */
export function SweepFigure() {
  const counts = ['1', '2', '4', '8', '16'];
  const text = READINGS.map(([k, name]) => `${name}: ${counts.map(n => `${two(results.sweep[n][k].median)} with ${n}`).join(', ')}`).join('. ');
  return <Figure id="sweep">
    <Canvas label={`How well each reading of the simulated traces tells where the dial stood, as R squared, against the number of electrodes; medians over eight simulated worlds. ${text}.`} height={212}>
      {E => {
        const left = 26, right = E - 10, top = 22, bottom = 172, out = [];
        const x = i => left + 6 + (right - left - 12) * i / 4, y = v => bottom - (bottom - top) * v;
        [0, 0.25, 0.5, 0.75, 1].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 3.4} a="end" c={ink.axis}>{v === 0 ? '0' : v === 1 ? '1' : String(v).slice(1)}</T>);
        });
        counts.forEach((n, i) => out.push(<Tc key={`x${n}`} x={x(i)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{n}</Tc>));
        READINGS.forEach(([k, , c, shape, hollow]) => {
          const pts = counts.map((n, i) => [x(i), y(Math.max(0, results.sweep[n][k].median))]);
          out.push(<L key={`l${k}`} plain c={c} sw={1.6} dash={hollow ? '4 3' : undefined} p={pts} />);
          pts.forEach(([px, py], i) => out.push(<Mark key={`m${k}${i}`} x={px} y={py} shape={shape} c={c} size={3} hollow={hollow} />));
        });
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>electrodes read together</T>);
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>R² of the dial (simulation)</T>);
        return out;
      }}
    </Canvas>
    <Key items={READINGS.map(([, name, c, shape, hollow]) => ({ name, c, shape, hollow }))} />
  </Figure>;
}

/* ------------------------------------------------- 6. three kinds of neighbourhood */

const KIND_ROWS = [['units', 'units', ink.shared], ['bands+level', 'bands with the level', ink.adapted], ['level', 'the level', ink.adapted], ['crossings', 'the crossing count', ink.adapted]];
export const KINDS = [['aligned', 'aligned: every cell prefers the same setting'], ['spread', 'spread: preferences all round the dial'], ['opposed', 'opposed: each cell prefers one end or the other']];

/** One electrode, cosine axis: a bar to the median over four worlds, a dot for each world. */
export function KindsFigure() {
  const below = (k, a) => results.cosine['1'][k][a].worlds.filter(v => v < 0).map(v => v.toFixed(3).replace(/^-0\./, '−.')).join(' and ');
  const d = results.cosine['1'], rowH = 20, blockH = 14 + KIND_ROWS.length * rowH + 8;
  const text = KINDS.map(([k, name]) => `${name}: ${KIND_ROWS.map(([a, n]) => `${n} ${two(d[k][a].median)}`).join(', ')}`).join('. ');
  return <Figure id="kinds">
    <Canvas label={`One electrode, three kinds of simulated neighbourhood, scored on the one axis of the dial that all three can report; medians over four worlds. ${text}.`} height={KINDS.length * blockH + 40}>
      {E => {
        const left = 4, right = E - 30, out = [];
        const x = v => left + (right - left) * Math.max(0, v);
        KINDS.forEach(([k, name], b) => {
          const y0 = 12 + b * blockH;
          out.push(<T key={`h${k}`} x={left} y={y0} a="start" c={ink.text} b>{name.split(':')[0]}</T>);
          KIND_ROWS.forEach(([a, label, c], i) => {
            const s = d[k][a], y = y0 + 14 + i * rowH;
            out.push(<T key={`n${k}${a}`} x={left} y={y} a="start" c={ink.muted}>{label}</T>);
            out.push(<L key={`t${k}${a}`} plain c={ink.axis} sw={0.7} p={[[x(0), y + 6], [x(1), y + 6]]} />);
            if (s.median > 0.004) out.push(<L key={`b${k}${a}`} plain c={c} sw={3.6} p={[[x(0), y + 6], [x(s.median), y + 6]]} />);
            s.worlds.forEach((v, n) => out.push(<C key={`d${k}${a}${n}`} x={x(v)} y={y + 6} r={1.5} c={ink.text} fill={ink.text} sw={0.5} />));
            out.push(<T key={`v${k}${a}`} x={right + 4} y={y + 9.4} a="start" c={ink.text}>{two(s.median)}</T>);
          });
        });
        const axisY = 12 + KINDS.length * blockH - 4;
        [0, 0.5, 1].forEach(v => out.push(<Tc key={`x${v}`} x={x(v)} y={axisY + 10} c={ink.axis} lo={1} hi={E - 1}>{v === 0 ? '0' : v === 1 ? '1' : '.5'}</Tc>));
        out.push(<T key="xl" x={right} y={axisY + 22} a="end" c={ink.muted}>R², one axis, one electrode</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">A bar ends at the median of four simulated worlds; each white dot is one world. A world that scored below 0, worse than always guessing the average, is drawn at 0 (the spread worlds’ crossing count {below('spread', 'crossings')}, their level {below('spread', 'level')} and random split {below('spread', 'random_split')}; the opposed worlds’ random split {below('opposed', 'random_split')}, the last two shown only in the lab below). Amber: detections grouped into units or depth groups; blue: readings with no grouping step.</p>
  </Figure>;
}

/* ------------------------------------------------- 7. the refractory check */

/** Each unit with 5 or more short intervals expected by chance: its purity against observed over expected. */
export function RefractoryFigure() {
  const q = results.quality['8'];
  return <Figure id="refractory">
    <Canvas label={`Each dot is one simulated unit for which chance alone would give 5 or more short intervals: ${q.dots.length} of ${q.units} units at 8 groups per electrode. Across: the unit's purity, read from the simulation's record. Up: short intervals observed, divided by the number chance would give at the unit's rate. Impure units lie near ${two(q.pooledImpure.median)}, nearly pure ones near ${two(q.pooledPure.median)}. The curve is one minus purity squared.`} height={186}>
      {E => {
        const left = 30, right = E - 10, top = 22, bottom = 144, out = [];
        const x = v => left + (right - left) * v, y = v => bottom - (bottom - top) * Math.min(v, 1.5) / 1.5;
        [0, 0.5, 1, 1.5].forEach(v => {
          out.push(<L key={`g${v}`} plain c={ink.axis} sw={0.7} p={[[left, y(v)], [right, y(v)]]} />);
          out.push(<T key={`y${v}`} x={left - 4} y={y(v) + 3.4} a="end" c={ink.axis}>{String(v)}</T>);
        });
        [0, 0.5, 0.8, 1].forEach(v => out.push(<Tc key={`x${v}`} x={x(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{v === 0 ? '0' : v === 1 ? '1' : String(v).slice(1)}</Tc>));
        out.push(<L key="curve" plain c={ink.muted} sw={1.4} dash="4 3" p={Array.from({ length: 41 }, (_, i) => [x(i / 40), y(1 - (i / 40) ** 2)])} />);
        q.dots.forEach(([p, r], i) => out.push(<C key={`d${i}`} x={x(p)} y={y(r)} r={1.7} c={p >= 0.8 ? ink.shared : p < 0.5 ? ink.warn : ink.line} fill={p >= 0.8 ? ink.shared : p < 0.5 ? ink.warn : ink.line} sw={0.5} />));
        out.push(<T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>purity of the unit</T>);
        out.push(<T key="yl" x={2} y={11} a="start" c={ink.muted}>short intervals: observed / chance</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'an impure unit (purity under .5)', shape: 'circle', c: ink.warn },
      { name: 'a nearly pure unit (.8 or more)', shape: 'circle', c: ink.shared },
      { name: 'in between', shape: 'circle', c: ink.line },
      { name: 'the arithmetic: 1 − purity², the rest spread thin', line: true, c: ink.muted, dash: '4 3' },
    ]} />
    <p className="signal-caption-note">Ratios above 1.5 are drawn at 1.5. Only units for which chance gives 5 or more short intervals are shown.</p>
  </Figure>;
}

/* ------------------------------------------------- 8. where each electrode stands */

/** One cell, a pipette inside it, a tip 50 um outside it, and the far reference both are read against. */
export function ElectrodesFigure() {
  return <Figure id="electrodes">
    <Canvas label="A schematic, not to scale. One neuron drawn as it looks: a cell body with its nucleus, branching dendrites that taper, and an axon leaving at the lower left and ending in terminal branches. A glass micropipette, its shank tapering to a fine tip, comes down from above and its tip sits inside the cell body; it reads the swing of about 100 millivolts. A thin insulated metal microwire with a bare, etched tip comes down from the upper right and its tip stands 50 micrometres from the cell body, outside the cell; it reads a dip of about 60 microvolts. A reference electrode far away, at the bottom right, is what both voltages are read against." height={208}>
      {E => {
        const out = [], cx = E * 0.34, cy = 110, tip = cx + 74, cell = { x: cx, y: cy, scale: 1.55 };
        out.push(<T key="pl" x={2} y={12} a="start" c={ink.text} b>pipette: inside</T>);
        out.push(<T key="pv" x={2} y={25} a="start" c={ink.neutral}>~100 mV swing</T>);
        out.push(<T key="tl" x={E - 2} y={12} a="end" c={ink.adapted} b>tip: outside</T>);
        out.push(<T key="tv" x={E - 2} y={25} a="end" c={ink.adapted}>~60 µV dip</T>);
        out.push(<Units key="cell">
          <Neuron at={cell} axon={125} length={24} myelin={false} />
          {/* the glass pipette: its tip inside the cell body */}
          <Micropipette at={{ x: cx + 1, y: cy - 1 }} kind="sharp" length={cy - 33} width={9} glass={ink.text} />
          {/* the microwire: insulated shank, bare tip 50 µm from the soma */}
          <Microwire at={{ x: tip, y: cy, rotate: 10.4 }} length={78} width={4.4} bare={9} metal={ink.adapted} />
        </Units>);
        // the distance, from the soma's centre to the wire's tip
        const dy = cy + 40;
        out.push(<L key="dim" plain c={ink.muted} sw={1.2} p={[[cx, dy], [tip, dy]]} />);
        [cx, tip].forEach((x, i) => out.push(<L key={`tick${i}`} plain c={ink.muted} sw={1.2} p={[[x, dy - 5], [x, dy + 5]]} />));
        out.push(<L key="g1" plain c={ink.axis} sw={0.8} dash="2 3" p={[[tip, cy + 4], [tip, dy - 6]]} />);
        out.push(<L key="g0" plain c={ink.axis} sw={0.8} dash="2 3" p={[[cx, cy + 12], [cx, dy - 6]]} />);
        out.push(<T key="dimt" x={(cx + tip) / 2 + 6} y={dy + 16} c={ink.muted}>50 µm</T>);
        // the reference, far away
        const gx = E - 20;
        out.push(<L key="gs" plain c={ink.neutral} sw={1.6} p={[[gx, 166], [gx, 176]]} />);
        [[9, 176], [6, 180], [3, 184]].forEach(([w, y], i) => out.push(<L key={`gl${i}`} plain c={ink.neutral} sw={1.6} p={[[gx - w, y], [gx + w, y]]} />));
        out.push(<T key="gt" x={gx - 14} y={182} a="end" c={ink.neutral}>reference, far away</T>);
        out.push(<T key="sch" x={E - 2} y={202} a="end" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that both electrodes are read against the same far reference: only the side of the membrane differs. Inside, the swing is about 100 mV [source: <a href="#ref-gerstner">Gerstner and colleagues, textbook</a>]; at 50 µm outside, the dip is about 60 µV, the size above which spikes came only from within about 50 µm in recordings from rat hippocampus [source: <a href="#ref-henze">Henze and colleagues 2000</a>]. Not to scale: the pipette's taper and the wire are drawn far thicker and shorter than they are, and the dendrites much less branched.</p>
  </Figure>;
}

/* ------------------------------------------------- 9. the neuron, with a spike on its way */

/** The end of dendrite trunk i of the kit's Neuron (the same arithmetic as Neuron.jsx), in the cell's frame. */
const DEND = [[-150, 26, 2.2, 2], [-110, 30, 2.4, 2], [160, 22, 2.0, 1], [115, 25, 2.1, 2], [70, 16, 1.8, 1]];
function trunkEnd(i, axon, at) {
  const r = d => d * Math.PI / 180, a = DEND[i][0] + axon - 10, bend = (((i + 2) * 37) % 11 - 5) * 1.6;
  const x = 6.2 * Math.cos(r(a)) + DEND[i][1] * Math.cos(r(a + bend * 1.6)), y = 6.2 * Math.sin(r(a)) + DEND[i][1] * Math.sin(r(a + bend * 1.6));
  return [at.x + x * at.scale, at.y + y * at.scale];
}

/** Dendrites, soma, trigger zone, axon with the spike and the dead stretch behind it, terminals. */
export function NeuronFigure() {
  return <Figure id="neuron">
    <Canvas label="A schematic neuron, not to scale, drawn left to right as it looks: branching, tapering dendrites joining a cell body with its nucleus, and one long axon leaving it to the right. Inputs arrive on the dendrites. Where the axon leaves the body, at the axon hillock, is the trigger zone: if the voltage there reaches a threshold 20 to 30 millivolts above rest, a spike starts. Along the axon the spike is a bright band moving right, a swing of about 100 millivolts inside. The stretch just behind it is dead for about 2 milliseconds, so the spike only rebuilds itself ahead and travels one way, to the terminal branches and their boutons at the right. Inside the cell rests near minus 65 millivolts." height={198}>
      {E => {
        const out = [], cell = { x: 62, y: 100, scale: 1.6 }, { x: cx, y: cy } = cell, k = cell.scale, xe = E - 34;
        const length = (xe - cx) / k - 9, a0 = cx + 9.5 * k, a1 = cx + 21 * k;
        const sx = a1 + 0.62 * (xe - a1), dead = 26;
        out.push(<T key="in" x={2} y={12} a="start" c={ink.neutral}>inputs arrive on dendrites</T>);
        out.push(<Units key="cell"><Neuron at={cell} axon={0} length={length} myelin={false} dendrites={DEND} /></Units>);
        // an input arriving at the end of three dendrites
        [0, 1, 2].forEach(i => {
          const to = trunkEnd(i, 0, cell), dx = to[0] - cx, dy = to[1] - cy, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
          out.push(<L key={`i${i}`} c={ink.neutral} sw={1.4} head={4} p={[[to[0] + 11 * ux, to[1] + 11 * uy], [to[0] + 2 * ux, to[1] + 2 * uy]]} />);
        });
        // trigger zone (the hillock and initial segment), the spike, and the dead stretch behind it
        out.push(<L key="ais" plain c={ink.warn} sw={4} p={[[a0, cy], [a1, cy]]} />);
        out.push(<R key="dead" x={sx - 6 - dead} y={cy - 4} w={dead} h={8} c={ink.warn} fill={ink.warn} o={0.45} sw={1} r={1} />);
        out.push(<R key="spike" x={sx - 6} y={cy - 5} w={12} h={10} c={ink.shared} fill={ink.shared} sw={1} r={2} />);
        out.push(<Tc key="spt" x={sx} y={cy - 50} c={ink.shared} b lo={2} hi={E - 2}>spike, ~100 mV</Tc>);
        out.push(<Tc key="way" x={sx + 8} y={cy - 36} c={ink.shared} lo={2} hi={E - 2}>travels one way</Tc>);
        out.push(<L key="arrow" c={ink.shared} sw={1.8} p={[[sx - 14, cy - 26], [sx + 30, cy - 26]]} />);
        out.push(<Tc key="deadt" x={sx - 6 - dead / 2} y={cy + 20} c={ink.warn} lo={2} hi={E - 2}>dead, ~2 ms</Tc>);
        out.push(<T key="term" x={E - 2} y={cy + 36} a="end" c={ink.neutral}>terminals</T>);
        // the soma's label, on a leader from above the cell
        out.push(<L key="sl" plain c={ink.line} sw={1} p={[[cx + 4, cy - 9], [cx + 20, cy - 58]]} />);
        out.push(<T key="somat" x={cx + 22} y={cy - 62} a="start" c={ink.text}>soma</T>);
        // the trigger zone's label, below, on a short leader
        out.push(<L key="lead" plain c={ink.warn} sw={1} p={[[(a0 + a1) / 2, cy + 5], [(a0 + a1) / 2, cy + 31]]} />);
        out.push(<T key="trig" x={78} y={cy + 43} a="start" c={ink.warn} b>trigger zone</T>);
        out.push(<T key="thr" x={E - 2} y={cy + 56} a="end" c={ink.warn}>threshold 20–30 mV above rest</T>);
        out.push(<T key="rest" x={2} y={cy + 76} a="start" c={ink.muted}>inside rests near −65 mV</T>);
        out.push(<T key="sch" x={2} y={cy + 90} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that whether a spike starts is decided at the trigger zone, and that the dead stretch behind it is why it travels one way. Rest, threshold and the size of the swing are textbook values [source: <a href="#ref-gerstner">Gerstner and colleagues</a>]; the 2 ms dead time is the one our simulation uses [choice]. The trigger zone is drawn where the axon leaves the soma, as textbook drawings usually place it; this page does not source that place. Not to scale: the axon is drawn short, bare of myelin, and the dendrites much less branched than a real cell's.</p>
  </Figure>;
}

/* ------------------------------------------------- 10. the synapse as a relay */

/** Bouton, vesicles, cleft, receptors on a spine; then the two outcomes of one arriving spike. */
export function SynapseFigure() {
  const clip = useId().replace(/:/g, '');
  return <Figure id="synapse">
    <Canvas label="A schematic synapse in section, not to scale, as an electron micrograph shows it. A spike arrives down the axon into the sending terminal, a swollen bouton that holds a mitochondrion and many small round vesicles of transmitter; one vesicle lies docked against the terminal's lower face, at the active zone, and there the outcome splits. Released, with a mean chance of 0.14 at one terminal, straight down: transmitter crosses the narrow cleft to the receptors in the dense band on the head of a dendritic spine of the receiving cell, their channels open and a small, slow current flows. Or, to the right, nothing: the vesicle stays, the spike is lost, which is the usual case." height={240}>
      {E => {
        const out = [], at = { x: 72, y: 87, scale: 1.6 }, P = n => synapsePoint(n, at), right = at.x + 40;
        const cut = at.x + 30 * at.scale; // the dendrite is drawn cut short at both ends
        const dock = P('docked'), cleft = P('cleft'), head = P('spineHead');
        out.push(<Units key="syn">
          <defs><clipPath id={clip}><rect x={at.x - 30 * at.scale} y="0" width={60 * at.scale} height="400" /></clipPath></defs>
          <g clipPath={`url(#${clip})`}><Synapse at={at} /></g>
          <path d={`M${cut} ${at.y + 34 * at.scale}a2 ${6 * at.scale} 0 0 1 0 ${12 * at.scale}M${2 * at.x - cut} ${at.y + 34 * at.scale}a2 ${6 * at.scale} 0 0 0 0 ${12 * at.scale}`} fill="none" stroke={ink.axis} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
          <path d={`M${dock[0] + 3.5} ${dock[1]}a3.5 3.5 0 1 0 -7 0a3.5 3.5 0 1 0 7 0`} fill={ink.shared} stroke={ink.shared} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </Units>);
        // the arriving spike, beside the axon
        out.push(<L key="sp" c={ink.shared} sw={1.8} p={[[at.x + 10, 3], [at.x + 10, 19]]} />);
        out.push(<T key="spt" x={at.x + 16} y={14} a="start" c={ink.shared}>spike arrives</T>);
        // the terminal and its vesicles, named on leaders from the right
        const ves = P('vesicle');
        out.push(<L key="tl" plain c={ink.line} sw={1} p={[[at.x + 30, 44], [right + 8, 40]]} />);
        out.push(<T key="tt" x={right + 10} y={43} a="start" c={ink.neutral}>terminal</T>);
        out.push(<L key="vl" plain c={ink.line} sw={1} p={[[ves[0] + 4, ves[1]], [right + 8, 58]]} />);
        out.push(<T key="vt" x={right + 10} y={61} a="start" c={ink.neutral}>vesicles</T>);
        // the split, at the docked vesicle: to the right, nothing
        out.push(<L key="br" c={ink.line} sw={1.6} p={[[dock[0] + 5, dock[1] - 2], [right + 9, 74]]} />);
        out.push(<T key="no" x={right + 14} y={84} a="start" c={ink.text} b>nothing</T>);
        out.push(<T key="nop" x={right + 14} y={97} a="start" c={ink.neutral}>spike lost</T>);
        out.push(<T key="nom" x={right + 14} y={110} a="start" c={ink.muted}>the usual case</T>);
        // straight down, released: transmitter in the cleft, the arrow into the spine head
        [-6.5, -3.5, 0.5, 3.5].forEach((dx, i) => out.push(<C key={`tr${i}`} x={cleft[0] + dx} y={cleft[1] + (i % 2 ? 0.6 : -0.6)} r={0.9} c={ink.shared} fill={ink.shared} sw={0.6} />));
        out.push(<L key="rel" c={ink.shared} sw={1.6} head={4} p={[[dock[0], dock[1] + 6], [dock[0], head[1] + 2]]} />);
        out.push(<L key="cl" plain c={ink.line} sw={1} p={[[cleft[0] + 21, cleft[1]], [right + 12, 126]]} />);
        out.push(<T key="ct" x={right + 14} y={130} a="start" c={ink.muted}>cleft</T>);
        out.push(<L key="pl" plain c={ink.line} sw={1} p={[[cut - 4, at.y + 42 * at.scale], [right + 12, 172]]} />);
        out.push(<T key="pt" x={right + 14} y={180} a="start" c={ink.muted}>receiving cell</T>);
        out.push(<T key="ps" x={right + 14} y={193} a="start" c={ink.muted}>(a dendrite)</T>);
        out.push(<T key="rl" x={2} y={180} a="start" c={ink.shared} b>released: mean 0.14</T>);
        out.push(<T key="op" x={2} y={194} a="start" c={ink.neutral}>channels open</T>);
        const pts = Array.from({ length: 41 }, (_, k) => { const t = 8 * k / 40; return [10 + 80 * k / 40, 202 + 24 * (1 - Math.exp(-t / 0.35)) * Math.exp(-t / 2.4)]; });
        out.push(<L key="cur0" plain c={ink.axis} sw={0.8} dash="2 3" p={[[10, 202], [90, 202]]} />);
        out.push(<L key="cur" plain c={ink.shared} sw={2} p={pts} />);
        out.push(<T key="curt" x={2} y={236} a="start" c={ink.neutral}>small, slow current</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that the split happens in the sending terminal, at the docked vesicle, and that the branch to nothing is the usual outcome. Schematic, not to scale: a bouton is about 1 µm across and the cleft about 20 nm, so the cleft and receptors are drawn several times too wide; the current is a drawing. Release chance at one terminal: mean 0.14, from 0 to 0.53 over 43 terminals in rat hippocampal slices at 24 °C [source: <a href="#ref-holderith">Holderith and colleagues 2012</a>]. The current decays in about 2 to 5 ms at the commonest fast excitatory receptor, and rises in about 1 ms and decays in about 6 ms at the commonest fast inhibitory one [source: <a href="#ref-gerstner">Gerstner and colleagues, textbook</a>].</p>
  </Figure>;
}

/* ------------------------------------------------- 10b. one connection: several contacts, one delay */

/** Two measured connections, drawn as one: cell A's axon makes several contacts on cell B; below, a spike
 *  in A, the response it gives in B after the measured latency, and a trial in which it gives none. */
export const CONNECTION = { latency: 1.47, latencySem: 0.14, amplitude: 0.43, amplitudeSem: 0.07, failures: 21.91, pairs: 59, contacts: [4, 8], contactsMean: 5.5, toPeak: 6.66, decay: 16.22 };
/* The response is drawn as exp(-u/td) - exp(-u/tr). tr puts its peak at c.toPeak after its start; td is then chosen so
 * that the fall from 80 % to 20 % of the peak takes c.decay, the way Jouhanneau and colleagues measured their decay time. */
const riseFor = (tp, td) => { let lo = 0.01, hi = td - 0.01; for (let k = 0; k < 60; k++) { const r = (lo + hi) / 2, t = r * td / (td - r) * Math.log(td / r); if (t < tp) lo = r; else hi = r; } return (lo + hi) / 2; };
const epsp = (u, tr, td) => Math.exp(-u / td) - Math.exp(-u / tr);
export function fallTime(tp, tr, td) {
  const top = epsp(tp, tr, td), cross = level => { let lo = tp, hi = tp + 40 * td; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (epsp(m, tr, td) > level * top) lo = m; else hi = m; } return (lo + hi) / 2; };
  return cross(0.2) - cross(0.8);
}
export function connectionShape(tp, fall) {
  let lo = fall / 4, hi = fall * 2;
  for (let k = 0; k < 60; k++) { const td = (lo + hi) / 2; if (fallTime(tp, riseFor(tp, td), td) < fall) lo = td; else hi = td; }
  const td = (lo + hi) / 2;
  return { td, tr: riseFor(tp, td) };
}
export function ConnectionFigure() {
  const c = CONNECTION, A0 = { x: 46, y: 100, scale: 0.9 }, B0 = { x: 160, y: 100, scale: 0.9 }, shape = { apical: 60, length: 44 };
  const contacts = [[149.6, 107.2], [157, 108.4], [163.4, 108.8], [170.4, 107.2], [154.3, 77.2]];
  return <Figure id="connection">
    <Canvas max={236} height={284} label={`One connection between two pyramidal cells of the cortex, schematic. Cell A, the sending cell, on the left; cell B, the receiving cell, on the right, each with its triangular cell body, an apical dendrite rising to a tuft and basal dendrites below. Cell A's axon runs down, turns right and branches to make five contacts on cell B's dendrites, four on the basal dendrites and one on an oblique branch of the apical dendrite: one connection, several terminals. Below, on one time axis in milliseconds: a spike in cell A at 0; in cell B a small response that starts ${c.latency} milliseconds later and is about ${c.amplitude} millivolts high; and a trial in which the same spike gives no response at all.`}>
      {E => {
        const out = [];
        out.push(<Units key="cells">
          <Pyramidal at={A0} {...shape} collaterals={false} />
          <Pyramidal at={B0} {...shape} axon={false} />
        </Units>);
        out.push(<T key="ta" x={46} y={12} c={ink.shared}>cell A, sending</T>);
        out.push(<T key="tb" x={160} y={12} c={ink.neutral}>cell B, receiving</T>);
        // A's axon to B, branching to the contacts
        const trunk = [[46, 126], [56, 134], [90, 134], [122, 126]];
        out.push(<L key="ax" plain c={ink.shared} sw={1.4} p={trunk} />);
        const branch = (to, via, key) => out.push(<L key={key} plain c={ink.shared} sw={1} p={[[122, 126], ...via, to]} />);
        branch(contacts[0], [[136, 116]], 'b0'); branch(contacts[1], [[140, 120], [150, 117]], 'b1'); branch(contacts[2], [[142, 123], [158, 120]], 'b2');
        branch(contacts[3], [[144, 126], [166, 122]], 'b3'); branch(contacts[4], [[130, 110], [140, 92], [148, 82]], 'b4');
        contacts.forEach(([x, y], i) => out.push(<C key={`k${i}`} x={x} y={y} r={1.9} c={ink.shared} fill={ink.shared} sw={1} />));
        out.push(<T key="ct" x={E - 2} y={136} a="end" c={ink.shared}>contacts</T>);
        out.push(<L key="ctl" plain c={ink.axis} sw={1} p={[[E - 54, 130], [contacts[3][0] + 2.4, contacts[3][1] + 2.2]]} />);
        // the traces
        const x = t => 30 + (E - 40) * t / 20, axY = 254;
        out.push(<T key="ra" x={E - 2} y={160} a="end" c={ink.shared}>spike in A</T>);
        out.push(<L key="sa" plain c={ink.shared} sw={1.6} p={[[x(-1.4), 172], [x(-0.2), 172], [x(0), 152], [x(0.25), 175], [x(0.6), 172], [x(20), 172]]} />);
        out.push(<T key="rb" x={E - 2} y={186} a="end" c={ink.neutral}>response in B</T>);
        const { tr, td } = connectionShape(c.toPeak, c.decay), top = epsp(c.toPeak, tr, td);
        const resp = Array.from({ length: 81 }, (_, k) => { const t = c.latency + (20 - c.latency) * k / 80, u = t - c.latency; return [x(t), 214 - 14 * epsp(u, tr, td) / top]; });
        out.push(<L key="sb0" plain c={ink.neutral} sw={1.6} p={[[x(-1.4), 214], [x(c.latency), 214]]} />);
        out.push(<L key="sb" plain c={ink.neutral} sw={1.6} p={resp} />);
        const peak = [x(c.latency + c.toPeak), 200];
        out.push(<L key="amp" plain c={ink.text} sw={1.4} p={[[peak[0], 214], [peak[0], 200]]} />);
        out.push(<T key="ampt" x={peak[0] + 4} y={196} a="start" c={ink.text}>{`${c.amplitude} mV`}</T>);
        out.push(<L key="g" plain c={ink.axis} sw={1} dash="2 3" p={[[x(c.latency), 176], [x(c.latency), 212]]} />);
        out.push(<L key="br" plain c={ink.warn} sw={1.3} p={[[x(0), 218], [x(0), 222], [x(c.latency), 222], [x(c.latency), 218]]} />);
        out.push(<T key="brt" x={x(c.latency / 2) - 4} y={234} a="start" c={ink.warn}>{`${c.latency} ms`}</T>);
        out.push(<T key="rf" x={E - 2} y={232} a="end" c={ink.muted}>a failure: no response</T>);
        out.push(<L key="sf" plain c={ink.muted} sw={1.4} dash="4 3" p={[[x(-1.4), 240], [x(20), 240]]} />);
        out.push(<L key="axl" plain c={ink.axis} sw={1.2} p={[[x(0), axY], [x(20), axY]]} />);
        [0, 5, 10, 15, 20].forEach(v => {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[x(v), axY], [x(v), axY + 3]]} />);
          out.push(<Tc key={`t${v}`} x={x(v)} y={axY + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v)}</Tc>);
        });
        out.push(<T key="at" x={E - 2} y={axY + 28} a="end" c={ink.muted}>ms after the spike in A</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Schematic cells, contacts and traces; the rows are not drawn to one voltage scale, and the response is drawn with the measured time to peak, {c.toPeak} ms after its start, and decay time from 80 % to 20 % of the peak, {c.decay} ms, of the same study; the bar stands at the peak. The number of contacts, 4 to 8 per connection with a mean of 5.5, is from connections between large pyramidal cells of layer 5 in slices of young rats’ cortex [source: <a href="#ref-markram">Markram and colleagues 1997</a>]; the latency of {c.latency} ms and the mean response of {c.amplitude} mV are from {c.pairs} connections between pyramidal cells of layer 2 in anaesthetised mice at 37 °C [source: <a href="#ref-jouhanneau">Jouhanneau and colleagues 2015</a>]. Two preparations, drawn together to show the parts of one connection.</p>
  </Figure>;
}

/* ------------------------------------------------- 11. what a sorter does */

const SORT_CELLS = { A: { depth: 22, w: 0.3, shape: 'circle' }, B: { depth: 15, w: 0.8, shape: 'triangle' }, C: { depth: 14, w: 0.74, shape: 'square' } };
const SORT_EVENTS = [[0.1, 'A'], [0.25, 'B'], [0.42, 'C'], [0.58, 'A'], [0.72, 'C'], [0.88, 'B']];

/** Trace and threshold, snippets, two numbers per snippet and the groups; shapes give the true cell. */
export function SortingFigure() {
  const r = rng(31), phase = Array.from({ length: 4 }, () => 2 * Math.PI * r());
  const noise = f => 0.6 * Math.sin(97 * f + phase[0]) + 0.5 * Math.sin(173 * f + phase[1]) + 0.35 * Math.sin(311 * f + phase[2]) + 0.25 * Math.sin(523 * f + phase[3]);
  return <Figure id="sorting">
    <Canvas label="A drawing of spike sorting in three steps, not output of our simulation. First, a trace with six dips below a threshold; under each dip a shape says which of three cells really made it, which only a simulation can know. Second, the six snippets cut out at the crossings, laid over each other: one cell's are deep and narrow, the other two cells' are shallower, broad and alike. Third, each of the six snippets as a point, its depth across and its width up, with two groups drawn round the points. Unit 1 holds only the deep narrow cell. Unit 2 holds both broad cells: a merge." height={282}>
      {E => {
        const out = [], left = 4, right = E - 4, y0 = 36, span = 40;
        const v = f => SORT_EVENTS.reduce((s, [fe, k]) => s - SORT_CELLS[k].depth * wave((f - fe) * span, SORT_CELLS[k].w), 0);
        // 1. trace and threshold
        out.push(<T key="h1" x={2} y={11} a="start" c={ink.text} b>1. trace and threshold</T>);
        out.push(<L key="trace" plain c={ink.adapted} sw={1.5} p={Array.from({ length: 801 }, (_, i) => { const f = i / 800; return [left + (right - left) * f, y0 + noise(f) + v(f)]; })} />);
        out.push(<L key="thr" plain c={ink.warn} sw={1.2} dash="4 3" p={[[left, y0 + 10], [right, y0 + 10]]} />);
        SORT_EVENTS.forEach(([fe, k], i) => out.push(<Mark key={`e${i}`} x={left + (right - left) * fe} y={74} shape={SORT_CELLS[k].shape} c={ink.neutral} size={3.2} />));
        // 2. snippets laid over each other
        out.push(<T key="h2" x={2} y={98} a="start" c={ink.text} b>2. snippets cut at each crossing</T>);
        const sx = E / 2, sw = 52;
        out.push(<L key="s0" plain c={ink.axis} sw={0.8} dash="2 3" p={[[sx - sw, 118], [sx + sw, 118]]} />);
        SORT_EVENTS.forEach(([, k], i) => {
          const c = SORT_CELLS[k];
          out.push(<L key={`s${i}`} plain c={k === 'A' ? ink.text : ink.neutral} sw={1.4} dash={k === 'C' ? '3 2' : undefined}
            p={Array.from({ length: 41 }, (_, j) => { const t = -1 + 2.6 * j / 40; return [sx - sw + 2 * sw * j / 40, 118 - (c.depth + (i % 2) * 1.5) * wave(t, c.w)]; })} />);
        });
        // 3. two numbers per snippet, and the groups
        out.push(<T key="h3" x={2} y={164} a="start" c={ink.text} b>3. two numbers each, grouped</T>);
        const ax = 18, top = 178, bot = 256;
        const px = d => ax + 12 + (right - ax - 20) * (d - 10) / 14, py = w => bot - 8 - (bot - top - 14) * (w - 0.2) / 0.8;
        out.push(<L key="xa" plain c={ink.axis} sw={1} p={[[ax, bot], [right, bot]]} />);
        out.push(<L key="ya" plain c={ink.axis} sw={1} p={[[ax, top], [ax, bot]]} />);
        out.push(<T key="xat" x={right} y={bot + 13} a="end" c={ink.muted}>depth of the dip</T>);
        out.push(<T key="yat" x={ax + 4} y={top + 2} a="start" c={ink.muted}>width</T>);
        const centre = k => [px(SORT_CELLS[k].depth), py(SORT_CELLS[k].w)];
        const [u1x, u1y] = centre('A'), [bx, by] = centre('B'), [ccx, ccy] = centre('C'), u2x = (bx + ccx) / 2, u2y = (by + ccy) / 2;
        const ring = (key, x, y, rx, ry) => out.push(<L key={key} plain c={ink.shared} sw={1.5} dash="4 3" p={Array.from({ length: 49 }, (_, j) => [x + rx * Math.cos(j * Math.PI / 24), y + ry * Math.sin(j * Math.PI / 24)])} />);
        ring('u1', u1x, u1y, 20, 9);
        ring('u2', u2x, u2y, 30, 14);
        // six points, one per dip of step 1: two per cell, spaced so every shape shows
        [['A', u1x - 8, u1y - 2], ['A', u1x + 8, u1y + 2], ['B', u2x - 19, u2y - 4], ['B', u2x - 7, u2y + 5], ['C', u2x + 6, u2y - 4], ['C', u2x + 18, u2y + 4]]
          .forEach(([k, x, y], j) => out.push(<Mark key={`p${j}`} x={x} y={y} shape={SORT_CELLS[k].shape} c={k === 'A' ? ink.text : ink.neutral} size={2.8} />));
        out.push(<T key="u1t" x={u1x - 24} y={u1y + 4} a="end" c={ink.shared}>unit 1: one cell</T>);
        out.push(<Tc key="u2t" x={u2x} y={u2y + 28} c={ink.shared} lo={ax + 4} hi={E - 2}>unit 2: two cells</Tc>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the trace', line: true, c: ink.adapted },
      { name: 'the threshold', line: true, c: ink.warn, dash: '4 3' },
      { name: 'cell A', shape: 'circle', c: ink.text },
      { name: 'cell B', shape: 'triangle', c: ink.neutral },
      { name: 'cell C', shape: 'square', c: ink.neutral },
      { name: 'a unit: a group the sorter proposes', line: true, c: ink.shared, dash: '4 3' },
    ]} />
    <p className="signal-caption-note">Notice that unit 2 looks like one tidy group: only the shapes show that it holds two cells. A drawing, not output of our simulation. Which cell made each dip is known only in a simulation; on a real electrode the shapes are missing. Our sorter keeps 5 summary numbers per detection and makes 16 units per electrode [choice]; two numbers and two groups are drawn here.</p>
  </Figure>;
}

/* ------------------------------------------------- 12 (extra). the standing bill */

const BUDGET = [['receiving side of synapses', 50], ['action potentials', 21], ['resting potentials', 20], ['release of transmitter', 5], ['recycling transmitter', 4]];

/** One published budget of signalling energy, as shares of one bar and one row per share. */
export function BudgetFigure() {
  return <Figure id="budget">
    <Canvas label={`One published energy budget for signalling in neocortex, as shares of a whole: ${BUDGET.map(([n, v]) => `${n} ${v} per cent`).join(', ')}. Resting potentials and action potentials take about the same share.`} height={18 + BUDGET.length * 26}>
      {E => {
        const out = [], left = 2, right = E - 34, x = v => left + (right - left) * v / 50;
        BUDGET.forEach(([name, v], i) => {
          const y = 12 + 26 * i, c = name === 'resting potentials' || name === 'action potentials' ? ink.shared : ink.line;
          out.push(<T key={`n${i}`} x={left} y={y} a="start" c={c === ink.line ? ink.neutral : c}>{name}</T>);
          out.push(<R key={`b${i}`} x={left} y={y + 5} w={x(v) - left} h={7} c={c} fill={c} o={0.55} sw={1} r={1} />);
          out.push(<T key={`v${i}`} x={x(v) + 4} y={y + 12} a="start" c={ink.text}>{`${v}%`}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice the two amber bars: keeping the resting voltage costs about as much as the spikes. A calculated budget at an assumed 4 spikes a second per cell [source: <a href="#ref-howarth">Howarth, Gleeson and Attwell 2012</a>].</p>
  </Figure>;
}

/* ------------------------------------------------- 13 (extra). what each plain reading takes from a trace */

/** One stretch of drawn trace with the crossing threshold and three depth bands; the counts are read from the drawing. */
export function ReadingsFigure() {
  const r = rng(31), phase = Array.from({ length: 4 }, () => 2 * Math.PI * r());
  const noise = f => 0.6 * Math.sin(97 * f + phase[0]) + 0.5 * Math.sin(173 * f + phase[1]) + 0.35 * Math.sin(311 * f + phase[2]) + 0.25 * Math.sin(523 * f + phase[3]);
  const v = f => noise(f) + SORT_EVENTS.reduce((s, [fe, k]) => s - SORT_CELLS[k].depth * wave((f - fe) * 40, SORT_CELLS[k].w), 0);
  const troughs = SORT_EVENTS.map(([fe]) => Math.max(...Array.from({ length: 41 }, (_, j) => v(fe - 0.01 + 0.02 * j / 40))));
  const edges = [8, 11.3, 14, 20], cross = 8;
  const bands = edges.slice(0, -1).map((lo, i) => troughs.filter(t => t >= lo && t < edges[i + 1]).length);
  const crossings = troughs.filter(t => t >= cross).length;
  return <Figure id="readings">
    <Canvas label={`A drawn stretch of trace with six dips. A dashed threshold: ${crossings} dips cross it, so the crossing count is ${crossings}. Three shaded bands of depth from the threshold down: the dips fall ${bands.join(', ')} to a band, from shallow to deep. The level is the trace's r.m.s. size and detects no event. Units group the same dips by shape, as in the drawing of section 6.`} height={154}>
      {E => {
        const out = [], left = 4, right = E - 4, y0 = 30, k = 2.4, y = d => y0 + k * d;
        edges.slice(0, -1).forEach((lo, i) => out.push(<R key={`band${i}`} x={left} y={y(lo)} w={right - left} h={y(edges[i + 1]) - y(lo)} c="none" fill={ink.adapted} o={0.1 + 0.08 * i} sw={0} r={0} />));
        out.push(<L key="thr" plain c={ink.warn} sw={1.2} dash="4 3" p={[[left, y(cross)], [right, y(cross)]]} />);
        out.push(<L key="trace" plain c={ink.adapted} sw={1.5} p={Array.from({ length: 801 }, (_, i) => { const f = i / 800; return [left + (right - left) * f, y0 + k * v(f)]; })} />);
        out.push(<T key="r1" x={2} y={96} a="start" c={ink.adapted}>{`crossing count: ${crossings}`}</T>);
        out.push(<T key="r2" x={2} y={109} a="start" c={ink.adapted}>{`depth bands: ${bands.join(', ')}`}</T>);
        out.push(<T key="r3" x={2} y={122} a="start" c={ink.adapted}>level: r.m.s. of the trace</T>);
        out.push(<T key="r4" x={2} y={135} a="start" c={ink.shared}>units: groups by shape</T>);
        out.push(<T key="r5" x={2} y={148} a="start" c={ink.muted}>a drawing, not our simulation</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that the three blue readings never ask which cell made a dip: they count dips past a line, count them by depth, or measure the trace’s size. Only units, in amber, group by shape. Three bands are drawn, shaded deeper as they go down, and counted shallow to deep; ours are six, from 3.5 × MAD up [choice]. The crossing line is drawn at the top band’s edge only to save space: the two thresholds need not be the same, and in the spread worlds the crossing count did best at 8 to 12 × MAD, deeper than the bands’ start.</p>
  </Figure>;
}

/* ------------------------------------------------- 14 (extra). the test bench of section 7 */

const sbox = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];

/** The dial with eight settings, three cells' rates against the setting, and trials split into a fitting half and a scoring half. */
export function BenchFigure() {
  const prefs = [2, 5, 7], dial = 3, trials = [3, 7, 1, 5, 8, 2, 6, 4];
  const rate = (k, p) => 1 + Math.cos(2 * Math.PI * (k - p) / 8);
  return <Figure id="bench">
    <Canvas label="The test bench of section 7, as a drawing. Left: a dial with eight settings, here at setting 3. Right: the firing rate of three simulated cells against the setting; each is highest at its own preferred setting and lowest at the opposite one, and the dots mark their rates at setting 3. Below: a row of one-second trials, each at a new setting. A linear fit learns from the readings of one set of trials to tell the dial's position, and is scored by R squared on other trials it has not seen; on this page 100 and 100." height={176}>
      {E => {
        const out = [], dx = 34, dy = 46, r = 22;
        out.push(<L key="dial" plain c={ink.neutral} sw={1.6} p={Array.from({ length: 49 }, (_, k) => [dx + r * Math.cos(2 * Math.PI * k / 48), dy + r * Math.sin(2 * Math.PI * k / 48)])} />);
        for (let k = 1; k <= 8; k += 1) {
          const a = -Math.PI / 2 + 2 * Math.PI * (k - 1) / 8;
          out.push(<L key={`tk${k}`} plain c={ink.neutral} sw={1.2} p={[[dx + (r - 4) * Math.cos(a), dy + (r - 4) * Math.sin(a)], [dx + r * Math.cos(a), dy + r * Math.sin(a)]]} />);
          out.push(<T key={`dn${k}`} x={dx + (r + 8) * Math.cos(a)} y={dy + (r + 8) * Math.sin(a) + 3.5} c={k === dial ? ink.text : ink.muted}>{String(k)}</T>);
        }
        const pa = -Math.PI / 2 + 2 * Math.PI * (dial - 1) / 8;
        out.push(<L key="ptr" c={ink.text} sw={2} head={4} p={[[dx, dy], [dx + (r - 6) * Math.cos(pa), dy + (r - 6) * Math.sin(pa)]]} />);
        out.push(<T key="dl" x={2} y={92} a="start" c={ink.neutral}>the dial</T>);
        // tuning
        const left = 84, right = E - 6, top = 16, bot = 74, x = k => left + (right - left) * (k - 1) / 7, y = v => bot - (bot - top) * v / 2;
        out.push(<T key="tl" x={left} y={10} a="start" c={ink.muted}>rate of three cells</T>);
        out.push(<L key="tax" plain c={ink.axis} sw={1} p={[[left, bot], [right, bot]]} />);
        out.push(<L key="mk" plain c={ink.text} sw={0.8} dash="2 3" p={[[x(dial), top + 4], [x(dial), bot]]} />);
        prefs.forEach((p, i) => {
          out.push(<L key={`tc${i}`} plain c={ink.shared} sw={1.6} dash={['', '4 3', '1.5 2.5'][i] || undefined} p={Array.from({ length: 57 }, (_, j) => { const k = 1 + 7 * j / 56; return [x(k), y(rate(k, p))]; })} />);
          out.push(<C key={`td${i}`} x={x(dial)} y={y(rate(dial, p))} r={2.4} c={ink.text} fill={ink.text} sw={0.8} />);
        });
        [1, 8].forEach(k => out.push(<T key={`ax${k}`} x={x(k)} y={bot + 13} c={ink.muted}>{String(k)}</T>));
        out.push(<T key="axl" x={(left + right) / 2} y={bot + 13} c={ink.muted}>setting</T>);
        // trials
        const bw = (E - 12) / trials.length, ty = 112;
        out.push(<T key="trl" x={2} y={ty - 8} a="start" c={ink.neutral}>one-second trials, one setting each</T>);
        trials.forEach((k, i) => {
          out.push(<L key={`tb${i}`} plain c={i < 4 ? ink.adapted : ink.neutral} sw={1.4} p={sbox(4 + i * bw + 1, ty, bw - 4, 18)} />);
          out.push(<T key={`tn${i}`} x={4 + i * bw + bw / 2 - 1} y={ty + 13} c={ink.text}>{String(k)}</T>);
        });
        const half = 4 + 4 * bw;
        [[4, half - 4, 'fit learns here', ink.adapted], [half, E - 8, 'R² scored here', ink.neutral]].forEach(([a, b, t, c], i) => {
          out.push(<L key={`bk${i}`} plain c={c} sw={1.2} p={[[a, ty + 24], [a, ty + 28], [b, ty + 28], [b, ty + 24]]} />);
          out.push(<Tc key={`bt${i}`} x={(a + b) / 2} y={ty + 42} c={c} lo={2} hi={E - 2}>{t}</Tc>);
        });
        out.push(<T key="n" x={2} y={ty + 58} a="start" c={ink.muted}>on the page: 100 trials each</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that the trials the fit learns from are never the ones it is scored on. A drawing; the cells’ rule is our [choice] and the scores are in the table below [ours]. R² is 1 for a perfect reading and 0 for one no better than always guessing the average.</p>
  </Figure>;
}

/* ------------------------------------------------- 15 (extra). three kinds of neighbourhood */

/** Each line is one cell's preferred setting on the dial: spread all round, aligned on one, opposed on two ends. */
export function NeighbourhoodsFigure() {
  const kinds = [['spread', Array.from({ length: 9 }, (_, i) => 2 * Math.PI * i / 9)], ['aligned', Array.from({ length: 9 }, (_, i) => -0.9 + 0.07 * (i - 4))], ['opposed', Array.from({ length: 9 }, (_, i) => (i % 2 ? Math.PI : 0) - 0.9 + 0.08 * (i - 4))]];
  return <Figure id="neighbourhoods">
    <Canvas label="Three dials, one per kind of neighbourhood; each line from the centre is one simulated cell's preferred setting. Spread: preferences all round the dial. Aligned: every cell prefers the same setting. Opposed: each cell prefers one setting or its opposite." height={100}>
      {E => {
        const out = [], w = E / 3, r = Math.min(26, w / 2 - 8);
        kinds.forEach(([name, angles], i) => {
          const cx = w * (i + 0.5), cy = 36;
          out.push(<L key={`d${i}`} plain c={ink.axis} sw={1.2} p={Array.from({ length: 49 }, (_, k) => [cx + r * Math.cos(2 * Math.PI * k / 48), cy + r * Math.sin(2 * Math.PI * k / 48)])} />);
          angles.forEach((a, k) => out.push(<L key={`a${i}${k}`} plain c={ink.shared} sw={1.4} p={[[cx, cy], [cx + (r - 2) * Math.cos(a), cy + (r - 2) * Math.sin(a)]]} />));
          out.push(<T key={`n${i}`} x={cx} y={80} c={ink.text} b>{name}</T>);
        });
        out.push(<T key="k" x={E / 2} y={96} c={ink.muted}>each line: one cell’s preferred setting</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that the same cells are used in all three; only their preferences change [choice]. Where the lines point together, the whole neighbourhood gets busier and quieter as one.</p>
  </Figure>;
}

/* ------------------------------------------------- 16 (extra). the short interval inside a merged unit */

/** Two cells' spikes, each with no interval under 2 ms; merged into one unit, a pair closer than 2 ms appears. */
export function MergeEventFigure() {
  const c1 = [3, 11, 19.5, 27, 36], c2 = [6.5, 12.2, 24, 33];
  return <Figure id="merge-event">
    <Canvas label="Spike times over 40 milliseconds. Cell 1 fires at 3, 11, 19.5, 27 and 36 milliseconds; cell 2 at 6.5, 12.2, 24 and 33. Neither has two spikes closer than 2 milliseconds, which one cell's dead time forbids. A unit that merges the two holds all nine, and two of them, at 11 and 12.2 milliseconds, are 1.2 milliseconds apart: an interval no single cell could give." height={156}>
      {E => {
        const out = [], left = 6, right = E - 6, x = t => left + (right - left) * t / 40;
        const row = (key, y0, title, times, c, shape) => {
          out.push(<T key={`${key}t`} x={2} y={y0} a="start" c={c}>{title}</T>);
          out.push(<L key={`${key}b`} plain c={ink.axis} sw={0.8} p={[[left, y0 + 20], [right, y0 + 20]]} />);
          times.forEach(([t, s], i) => {
            out.push(<L key={`${key}k${i}`} plain c={c} sw={2} p={[[x(t), y0 + 8], [x(t), y0 + 20]]} />);
            if (shape) out.push(<Mark key={`${key}m${i}`} x={x(t)} y={y0 + 27} shape={s} c={ink.neutral} size={2.4} />);
          });
        };
        row('a', 10, 'cell 1', c1.map(t => [t]), ink.text);
        row('b', 44, 'cell 2', c2.map(t => [t]), ink.neutral);
        row('u', 78, 'the unit: both merged', [...c1.map(t => [t, 'circle']), ...c2.map(t => [t, 'triangle'])], ink.shared, true);
        out.push(<L key="pair" plain c={ink.warn} sw={1.4} p={[[x(11), 120], [x(11), 124], [x(12.2), 124], [x(12.2), 120]]} />);
        out.push(<Tc key="pairt" x={x(11.6)} y={137} c={ink.warn} lo={2} hi={E - 2}>1.2 ms: under 2 ms</Tc>);
        out.push(<L key="sc" plain c={ink.muted} sw={1.6} p={[[right - (x(2) - x(0)), 146], [right, 146]]} />);
        out.push(<T key="sct" x={right - (x(2) - x(0)) - 4} y={149} a="end" c={ink.muted}>2 ms</T>);
        return out;
      }}
    </Canvas>
    <p className="signal-caption-note">Notice that each cell on its own keeps at least 2 ms between spikes; only the merge makes the short pair. Spike times are invented for the drawing; the shapes under the unit’s spikes say which cell made each, as in section 6’s sorting drawing.</p>
  </Figure>;
}
