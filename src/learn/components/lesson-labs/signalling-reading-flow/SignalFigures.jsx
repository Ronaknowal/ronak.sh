import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './SignalShared.jsx';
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
