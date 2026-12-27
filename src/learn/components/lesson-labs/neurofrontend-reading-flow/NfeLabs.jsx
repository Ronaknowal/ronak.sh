import { useState } from 'react';
import { FlowChoice, FlowControls, FlowLab, FlowReadout, FlowSlider } from '../LessonFlow.jsx';
import { Canvas, ink, Key, L, R, T, subs } from './NfeShared.jsx';
import { LadderCanvas, f1, f2 } from './NfeFigures.jsx';
import { budget } from '../../../data/neuro-frontend-results.js';
import { crosstalkDb, FLOOR, ladder, LAB_T, recovery } from '../../../data/neuro-frontend-model.js';

/* Labs of the lesson Biopotential Amplifiers, Analog Front Ends and ADC Design.  Each runs the
 * arithmetic of the programs (neuro-frontend-model.js) or reads their saved output
 * (neuro-frontend-results.js); check_labs.mjs compares the two. */

const sig = v => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(3));

/* ---------------------------------------------------------------- A: the ladder */

const GAINS = [3, 6, 12, 24, 48, 96, 192, 384, 768];
const CORNERS = [[0.1, '0.1 Hz'], [1, '1 Hz'], [10, '10 Hz'], [300, '300 Hz'], [null, 'none']];

export function LadderLab() {
  const [gi, setGi] = useState(6);
  const [fL, setFL] = useState(0.1);
  const [jump, setJump] = useState(30);
  const [reset, setReset] = useState(false);
  const gain = GAINS[gi];
  const m = ladder({ gain, fL, jump, reset });
  const blind = m.blind.reduce((s, [a, b]) => s + (b - a), 0);
  const lost = budget.lab_spikes.filter(([t]) => m.blind.some(([a, b]) => t >= a && t < b)).length;
  const stepOk = m.step <= FLOOR;
  const ruleT = fL === null ? null : recovery(Math.abs(jump), fL, m.lim);
  return <FlowLab id="nfe-ladder-lab" label="Where does the waveform break? Gain, high-pass corner, jump size and reset">
    <LadderCanvas gain={gain} fL={fL} jump={jump} reset={reset} label={`Gain ${gain}, high-pass ${fL === null ? 'none' : `${fL} Hz`}, jump ${jump} mV${reset ? ', reset on' : ''}: clipped for ${f2(blind)} of the ${LAB_T} s shown; ${lost} of ${budget.lab_spikes.length} spikes lost.`} />
    <Key items={[{ name: 'from the tissue', c: ink.shared, line: true }, { name: 'inside the instrument', c: ink.adapted, line: true }, { name: 'clip level; clipped stretch; lost spike', c: ink.warn, line: true, dash: '4 3' }]} />
    <FlowControls>
      <FlowSlider name="Gain (V/V)" value={gi} min={0} max={GAINS.length - 1} step={1} onChange={setGi} format={v => String(GAINS[v])} />
      <FlowChoice label="High-pass corner" value={fL} onChange={setFL} options={CORNERS} />
      <FlowSlider name="Jump (mV)" value={jump} min={0} max={100} step={5} onChange={setJump} format={v => String(v)} />
      <FlowChoice label="Reset" value={reset} onChange={setReset} options={[[false, 'off'], [true, 'on (best case)']]} />
    </FlowControls>
    <FlowReadout>
      The span at the electrode is ±{sig(m.lim)} mV and the converter’s step there is {sig(m.step)} µV, {stepOk ? 'below' : 'above'} a {FLOOR} µV floor.
      {' '}{fL === null ? (m.blind.length ? <>The offset itself does not fit the span: <strong>clipped for {f2(blind)} s</strong>.</> : <>The offset and the jump both fit: <strong>nothing is clipped</strong>{stepOk ? '' : ', but the step is coarser than the floor'}.</>)
        : reset && m.blind.length ? <>The reset holds the output for {f2(1000 * blind)} ms: <strong>{lost} spikes lost</strong>.</>
          : m.blind.length ? <>The jump clips the output; the recovery rule gives {f2(ruleT)} s{ruleT + 0.5 > LAB_T ? ', longer than the window shows' : ''}: <strong>{lost} of {budget.lab_spikes.length} spikes lost</strong>.</> : <>The jump stays inside the span: <strong>nothing is clipped</strong>.</>}
    </FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- B: settling */

const SIZES = [[0.2, 'spike 200 µV'], [1, '1 mV'], [6.39, 'full scale 6.39 mV']];

export function SettleLab() {
  const [k, setK] = useState(6);
  const [size, setSize] = useState(6.39);
  const db = crosstalkDb(k), ghost = size * 1000 * Math.exp(-k);
  return <FlowLab id="nfe-settle-lab" label="How long must the converter wait after the multiplexer switches?">
    <Canvas fit label={`Settle time ${k} time constants: ${f1(db)} dB of crosstalk; a neighbour of ${size} mV leaves a ghost of ${sig(ghost)} µV against a ${FLOOR} µV floor.`} height={104} max={320}>
      {E => {
        const left = 8, right = E - 6, top = 18, h = 50, X = u => left + (right - left) * u / 12, lo = 1e-3, hi = 1e4;
        const Y = v => top + h * (Math.log10(hi) - Math.log10(Math.max(lo, v))) / (Math.log10(hi) - Math.log10(lo)), out = [];
        const pts = Array.from({ length: 121 }, (_, i) => { const u = 12 * i / 120; return [X(u), Y(size * 1000 * Math.exp(-u))]; });
        out.push(<L key="c" plain c={ink.adapted} sw={1.8} p={pts} />);
        out.push(<L key="f" plain c={ink.warn} sw={1.2} dash="4 3" p={[[left, Y(FLOOR)], [right, Y(FLOOR)]]} />);
        out.push(<T key="ft" x={right} y={Y(FLOOR) - 3} a="end" c={ink.warn}>{`floor ${FLOOR} µV`}</T>);
        out.push(<L key="s" plain c={ink.text} sw={1.4} p={[[X(k), top + h - 4], [X(k), top + h + 4]]} />);
        out.push(<R key="m" x={X(k) - 2.5} y={Y(ghost) - 2.5} w={5} h={5} c={ink.text} fill={ink.text} r={1} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top + h + 2], [right, top + h + 2]]} />);
        [0, 2, 4, 6, 8, 10, 12].forEach(u => out.push(<T key={`t${u}`} x={X(u)} y={top + h + 15} c={ink.muted}>{String(u)}</T>));
        out.push(<T key="u" x={right} y={top + h + 30} a="end" c={ink.muted}>settle time in time constants</T>);
        out.push(<T key="yl" x={left} y={top - 2} a="start" c={ink.muted}>left of the neighbour, µV (log)</T>);
        return out;
      }}
    </Canvas>
    <FlowControls>
      <FlowSlider name="Settle time (time constants)" value={k} min={2} max={12} step={0.5} onChange={setK} format={v => v.toFixed(1)} />
      <FlowChoice label="The neighbour" value={size} onChange={setSize} options={SIZES} />
    </FlowControls>
    <FlowReadout>Crosstalk <strong>{f1(db)} dB</strong>: the neighbour leaves <strong>{sig(ghost)} µV</strong>, {ghost < FLOOR ? 'below' : 'above'} the floor.</FlowReadout>
  </FlowLab>;
}

/* ---------------------------------------------------------------- C: which number limits */

const ELECTRODES = [['10 kohm scalp', '10 kΩ scalp'], ['67 kohm site', '67 kΩ site'], ['1.2 Mohm wire', '1.2 MΩ wire'], ['5 Mohm tip', '5 MΩ tip']];
const AMPLIFIERS = [['INA128', 'INA128'], ['INA333', 'INA333'], ['Intan', 'Intan chip']];
const BANDS = [['300-5000', '300–5000 Hz'], ['1-300', '1–300 Hz']];
const HASH = 10;      // µV r.m.s. after the band [choice, N6]

export function BudgetLab() {
  const [e, setE] = useState('1.2 Mohm wire');
  const [a, setA] = useState('INA128');
  const [b, setB] = useState('300-5000');
  const leak = 'none';
  const r = budget.noise.table[`${b}|${e}|${leak}|${a}`];
  const o = budget.noise.offsets[`${e}|${a}`];
  const hashIn = r.share * HASH;
  const parts = [
    { name: 'the hash at the input', v: hashIn, c: ink.shared },
    { name: 'electrode thermal', v: r.thermal, c: ink.neutral },
    { name: a === 'Intan' ? 'amplifier voltage (as printed, band unstated)' : 'amplifier voltage', v: r.voltage, c: ink.adapted },
    { name: 'amplifier current × |electrode ∥ input|', v: r.current, c: ink.warn },
  ];
  const total = Math.sqrt(parts.reduce((s, p) => s + p.v ** 2, 0));
  const worst = parts.slice(1).reduce((m, p) => (p.v > m.v ? p : m));
  const mv = v => (v >= 1 ? `${sig(v)} V` : v >= 1e-3 ? `${sig(v * 1e3)} mV` : `${sig(v * 1e6)} µV`);
  const rng = (lo, hi) => (mv(lo) === mv(hi) ? mv(lo) : `${mv(lo)} to ${mv(hi)}`);
  return <FlowLab id="nfe-budget-lab" label="Which datasheet number limits you? Electrode, amplifier and band">
    <Canvas fit label={`${ELECTRODES.find(x => x[0] === e)[1]}, ${a}, ${BANDS.find(x => x[0] === b)[1]}: floor ${sig(total)} µV r.m.s.; the largest instrument term is ${worst.name} at ${sig(worst.v)} µV.`} height={92} max={320}>
      {E => {
        const out = [], cap = 40, scale = 2.2;
        let x = 4;
        parts.forEach((p, i) => {
          const s = Math.min(cap, Math.max(1, p.v * scale));
          out.push(<R key={`r${i}`} x={x} y={52 - s} w={s} h={s} c={p.c} fill={p.c} o={1} r={0} />);
          out.push(<T key={`v${i}`} x={x} y={66} a="start" c={ink.muted}>{sig(p.v)}</T>);
          x += Math.max(s, 34) + 8;
        });
        out.push(<T key="t" x={4} y={84} a="start" c={ink.text}>{`floor ${sig(total)} µV r.m.s.`}</T>);
        return out;
      }}
    </Canvas>
    <Key items={parts.map(p => ({ name: p.name, c: p.c, shape: 'square' }))} />
    <p className="nfe-caption-note">Squares’ sides in µV r.m.s., drawn at most 18 µV; the floor is the square root of the sum of their areas.</p>
    <FlowControls>
      <FlowChoice label="Electrode" value={e} onChange={setE} options={ELECTRODES} />
      <FlowChoice label="Amplifier" value={a} onChange={setA} options={AMPLIFIERS} />
      <FlowChoice label="Band" value={b} onChange={setB} options={BANDS} />
    </FlowControls>
    <FlowReadout>
      The datasheet voltage figure alone says {sig(r.voltage)} µV; with the electrode the floor is <strong>{sig(total)} µV</strong>, and the largest instrument term is {subs(worst.name, true)}.
      {' '}Offset from the bias current, I<sub>b</sub> × R<sub>dc</sub> with R<sub>dc</sub> from its lowest reading to 1 GΩ{e === '10 kohm scalp' ? ' (the scalp contact taken at 10 kΩ only)' : ''}: {o.lo_typ === null ? <>whether typical or guaranteed not stated (inputs within ±0.2 V) <strong>{rng(o.lo_max, o.hi_max)}</strong></> : <>typical <strong>{rng(o.lo_typ, o.hi_typ)}</strong> (at the maximum {rng(o.lo_max, o.hi_max)})</>}, against an input range of ±5 mV after coupling and an allowed offset of ±0.4 V.
    </FlowReadout>
  </FlowLab>;
}
