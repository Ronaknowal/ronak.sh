import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './NcxShared.jsx';
import { line, Microwire, Neuron } from '../anatomy/index.js';
import { circuitPoint, Ground, OpAmp } from '../anatomy/CircuitSymbols.jsx';
import { HeadLateral } from '../anatomy/Head.jsx';
import { ScalpElectrode, scalpElectrodePoint } from '../anatomy/ScalpElectrode.jsx';
import { Headstage, headstagePoint, Monitor, monitorPoint } from '../anatomy/Chip.jsx';
import { amplifierInput, electrode, elementFor, magnitude, share } from '../../../data/neuro-circuits-model.js';
import { budget as budgetResults, byhand, claims, jar, scalp as scalpResults } from '../../../data/neuro-circuits-results.js';

/* Drawings of the lesson Physical Units and Circuit Foundations for Neural Engineering.
 * Every plotted value is read from neuro-circuits-results.js (the final run) or computed by
 * neuro-circuits-model.js (the same arithmetic as circuits.py); nothing is typed in here. */

export const f1 = v => v.toFixed(1);
export const f2 = v => v.toFixed(2);
export const pct1 = v => (100 * v).toFixed(1);
/** Per cent with one decimal, or two when the value is under 1 %: a small loss must not print as 0.0. */
export const pctFine = v => (100 * v).toFixed(v < 0.01 ? 2 : 1);
/** Megohms or kilohms, whichever reads better. */
export const ohms = v => (v >= 1e9 ? `${Number((v / 1e9).toPrecision(3))} GΩ` : v >= 1e6 ? `${Number((v / 1e6).toPrecision(3))} MΩ` : `${Number((v / 1e3).toPrecision(3))} kΩ`);

/* ---------------------------------------------------------------- shared forms */

/** Horizontal bars, each with its name on a line of its own above it.
 *  rows: {name, value, low, high, c, text, hollow}; `mark` draws a short line at one value on every row. */
export function Bars({ rows, max, ticks, axis, label, fit = false, mark = null, below = false }) {
  const pitch = below ? 38 : 26, top = 4;
  return <Canvas label={label} height={top + rows.length * pitch + 40} fit={fit} max={320}>
    {E => {
      const left = 6, right = E - 50, x = v => left + (right - left) * Math.max(0, Math.min(1, v / max)), out = [];
      rows.forEach((row, i) => {
        const y = top + i * pitch;
        out.push(<T key={`n${i}`} x={left} y={y + 10} a="start" c={ink.neutral}>{row.name}</T>);
        out.push(<R key={`b${i}`} x={left} y={y + 14} w={x(row.value) - left} h={8} c={row.c} fill={row.hollow ? 'none' : row.c} o={0.55} sw={1.2} r={1} />);
        if (row.low !== undefined) [row.low, row.high].forEach((s, n) => out.push(<L key={`s${i}-${n}`} plain c={ink.text} sw={1.6} p={[[x(s), y + 12], [x(s), y + 24]]} />));
        if (mark !== null) out.push(<L key={`m${i}`} plain c={ink.warn} sw={1.4} dash="3 2" p={[[x(mark), y + 12], [x(mark), y + 24]]} />);
        const end = Math.max(x(row.value), row.high !== undefined ? x(row.high) : 0, mark !== null && Math.abs(x(mark) - x(row.value)) < 8 ? x(mark) : 0);
        out.push(below ? <T key={`v${i}`} x={left} y={y + 35} a="start" c={ink.text}>{row.text}</T> : <T key={`v${i}`} x={end + 5} y={y + 22} a="start" c={ink.text}>{row.text}</T>);
      });
      const ay = top + rows.length * pitch + 4;
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      ticks.forEach(t => {
        out.push(<L key={`k${t}`} plain c={ink.axis} sw={1.2} p={[[x(t), ay], [x(t), ay + 3]]} />);
        out.push(<Tc key={`t${t}`} x={x(t)} y={ay + 13} c={ink.axis} lo={1} hi={E - 1}>{String(t)}</Tc>);
      });
      out.push(<T key="al" x={E - 2} y={ay + 28} a="end" c={ink.muted}>{axis}</T>);
      return out;
    }}
  </Canvas>;
}

/** A resistor drawn as the plain rectangle symbol, between x1 and x2 on the wire at height y. */
function Resistor({ x1, x2, y, c = ink.shared }) {
  return <R x={x1} y={y - 5} w={x2 - x1} h={10} c={c} fill={ink.fill} sw={1.8} r={1} />;
}
/** A capacitor: two plates across the wire at x, wire running horizontally at height y. */
function Capacitor({ x, y, c = ink.shared, slanted = false }) {
  return <g>
    <L plain c={c} sw={2.2} p={[[x - 2.5, y - 8], [x - 2.5, y + 8]]} />
    <L plain c={c} sw={2.2} p={slanted ? [[x + 4.5, y - 8], [x + 0.5, y + 8]] : [[x + 2.5, y - 8], [x + 2.5, y + 8]]} />
  </g>;
}

/* ---------------------------------------------------------------- section 1: the jar */

/** A path in units (inside <Units>), with a stroke that does not scale. */
const P = ({ d, c = 'none', fill = 'none', o, sw = 1.2, dash, so }) => <path d={d} stroke={c} strokeOpacity={so} fill={fill} fillOpacity={o} strokeDasharray={dash} {...line(sw)} />;
const rnd = v => Math.round(v * 100) / 100;

/** The jar in section: starter inside, the glass wall, the thermometer taped to the outside, the air, the room;
 *  below it, the rise falling across the same places. */
export function JarFigure() {
  const s = jar.share;
  return <Figure id="ncx-jar">
    <Canvas max={320} height={196} label={`The jar in section: a glass jar with a lid, half full of sourdough starter with bubbles in it, and a small digital thermometer taped to the outside of the glass. Heat crosses the glass, worth ${jar.glass}, and then leaves the thermometer through the air, worth ${jar.air}. Below the jar, a line shows the temperature across the same places: a rise of ${jar.rise} degrees inside falls to ${f2(jar.arrives)} degrees at the thermometer and to nothing in the room.`}>
      {E => {
        const left = 4, w = E - 8, right = left + w, t = Math.max(8, 0.045 * w);
        const xL = left + 2, a = left + 0.4 * w, b = a + t, tw = 9, c = b + 0.24 * w;
        const jt = 40, jb = 124, fillTop = 76, neck = 6;
        const top = 146, bottom = 172, at = top + (1 - s) * (bottom - top);
        // the jar: outer outline of the glass, then the inside, so the walls show their thickness
        const outer = `M${rnd(xL + neck)} ${jt}V${jt + 4}Q${rnd(xL)} ${jt + 8} ${rnd(xL)} ${jt + 16}V${jb - 5}Q${rnd(xL)} ${jb} ${rnd(xL + 5)} ${jb}H${rnd(b - 5)}Q${rnd(b)} ${jb} ${rnd(b)} ${jb - 5}V${jt + 16}Q${rnd(b)} ${jt + 8} ${rnd(b - neck)} ${jt + 4}V${jt}Z`;
        const inner = `M${rnd(xL + neck + t * 0.7)} ${jt}V${jt + 6}Q${rnd(xL + t)} ${jt + 10} ${rnd(xL + t)} ${jt + 18}V${jb - t - 3}Q${rnd(xL + t)} ${rnd(jb - t)} ${rnd(xL + t + 3)} ${rnd(jb - t)}H${rnd(a - 3)}Q${rnd(a)} ${rnd(jb - t)} ${rnd(a)} ${jb - t - 3}V${jt + 18}Q${rnd(a)} ${jt + 10} ${rnd(b - neck - t * 0.7)} ${jt + 6}V${jt}Z`;
        const dough = `M${rnd(xL + t)} ${fillTop + 2}Q${rnd((xL + a) / 2)} ${fillTop - 5} ${rnd(a)} ${fillTop + 1}V${jb - t - 3}Q${rnd(a)} ${rnd(jb - t)} ${rnd(a - 3)} ${rnd(jb - t)}H${rnd(xL + t + 3)}Q${rnd(xL + t)} ${rnd(jb - t)} ${rnd(xL + t)} ${jb - t - 3}Z`;
        const bubbles = [[0.18, 92, 1.6], [0.32, 104, 1.2], [0.5, 86, 1.4], [0.62, 110, 1.8], [0.78, 96, 1.1], [0.42, 116, 1.0], [0.25, 112, 1.3], [0.7, 84, 1.0]]
          .map(([u, y, r]) => { const x = xL + t + (a - xL - t) * u; return `M${rnd(x + r)} ${y}a${r} ${r} 0 1 0 ${rnd(-2 * r)} 0a${r} ${r} 0 1 0 ${rnd(2 * r)} 0`; }).join('');
        const ty = 82, th = 24, tx = b;
        const out = [
          <T key="t1" x={left} y={11} a="start" c={ink.shared}>inside the jar</T>,
          <T key="t2" x={right} y={11} a="end" c={ink.neutral}>the room</T>,
          <T key="t3" x={(a + b) / 2} y={27} c={ink.neutral}>glass {jar.glass}</T>,
          <T key="t4" x={(b + tw + c) / 2 + 4} y={27} c={ink.adapted}>air {jar.air}</T>,
          <Units key="jar">
            {/* the air the heat leaves through, around the thermometer: a dashed outline */}
            <P d={`M${rnd(b + tw)} ${ty - 10}H${rnd(c)}V${ty + th + 10}H${rnd(b + tw)}`} c={ink.adapted} sw={1.2} dash="4 3" />
            <P d={dough} fill={ink.shared} o={0.32} c={ink.shared} so={0.8} sw={1} />
            <P d={bubbles} c={ink.shared} so={0.7} sw={0.8} />
            <P d={`${outer}${inner}`} fill={ink.neutral} o={0.22} c={ink.neutral} sw={1.1} />
            {/* the lid, screwed on the neck */}
            <P d={`M${rnd(xL + neck - 2)} ${jt - 7}H${rnd(b - neck + 2)}V${jt + 1}H${rnd(xL + neck - 2)}Z`} fill={ink.line} o={0.35} c={ink.line} sw={1.1} />
            <P d={[0.2, 0.4, 0.6, 0.8].map(u => `M${rnd(xL + neck - 2 + (b - xL - 2 * neck + 4) * u)} ${jt - 6}v6`).join('')} c={ink.axis} sw={0.8} />
            {/* the digital thermometer taped to the outside of the glass */}
            <P d={`M${rnd(tx)} ${ty}h${tw - 2}q2 0 2 2v${th - 4}q0 2 -2 2h${-(tw - 2)}Z`} fill={ink.fill} c={ink.text} sw={1.2} />
            <P d={`M${rnd(tx + 1.6)} ${ty + 3}h${tw - 3.6}v6h${-(tw - 3.6)}Z`} fill={ink.text} o={0.25} c={ink.text} sw={0.7} />
            <P d={`M${rnd(tx + 4.5)} ${ty + 15}a1.5 1.5 0 1 0 0.01 0`} c={ink.text} sw={0.8} />
            <P d={`M${rnd(tx - 5)} ${ty + 4}h${tw + 8}M${rnd(tx - 5)} ${ty + th - 4}h${tw + 8}`} c={ink.muted} so={0.7} sw={2.4} />
            {/* where each place lies on the line below */}
            <P d={`M${rnd(a)} ${jb + 2}V${top - 4}M${rnd(b)} ${ty + th + 2}V${top - 4}M${rnd(c)} ${ty + th + 12}V${top - 4}`} c={ink.axis} sw={0.8} dash="2 3" />
          </Units>,
          <T key="t5" x={left} y={top - 6} a="start" c={ink.shared}>+{f2(jar.rise)} °C</T>,
          <T key="t6" x={right} y={bottom - 6} a="end" c={ink.neutral}>+0</T>,
          <L key="p" plain c={ink.shared} sw={2} p={[[left, top], [a, top], [b, at], [c, bottom], [right - 22, bottom]]} />,
          <C key="m" x={b} y={at} r={4} c={ink.text} fill={ink.text} />,
          <Tc key="t7" x={b} y={190} c={ink.text} lo={2} hi={E - 2}>the thermometer reads +{f2(jar.arrives)} °C</Tc>,
        ];
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the rise, from the inside to the room', line: true, c: ink.shared },
      { name: 'the thermometer', shape: 'circle', c: ink.text },
      { name: 'the path through the air, which a foam pad lengthens', shape: 'square', c: ink.adapted, hollow: true },
    ]} />
    <p className="ncx-caption-note">Not to scale: the glass is drawn thicker than a jar’s, so that the fall across it shows.</p>
  </Figure>;
}

export function JarBars() {
  const rows = [
    { name: 'what she is looking for', value: jar.arrives, c: ink.shared, text: `${f2(jar.arrives)} °C` },
    { name: 'scatter: averages away', value: jar.wobble, c: ink.adapted, text: `${jar.wobble.toFixed(3)} °C` },
    { name: 'the sun on the jar: does not', value: jar.sunArrives, c: ink.warn, text: `${f2(jar.sunArrives)} °C` },
  ];
  return <Figure id="ncx-jar-bars"><Bars rows={rows} max={0.6} ticks={[0, 0.2, 0.4, 0.6]} axis="at the thermometer (°C)"
    label={`At the thermometer: the rise she looks for is ${f2(jar.arrives)} degrees, the scatter of the difference of two averages is ${jar.wobble.toFixed(3)} degrees, and the sun adds ${f2(jar.sunArrives)} degrees.`} /></Figure>;
}

/* ---------------------------------------------------------------- section 2: by hand */

export function RowSideFigure() {
  const row = byhand.row.ohm / 1e6, side = byhand.side.ohm / 1e6;
  return <Figure id="ncx-row-side">
    <Canvas max={320} height={150} label={`Two resistances in a row, 1.2 and 13.3 megohms, add to ${f1(row)} megohms. Two side by side, 100 and 13.3 megohms, make ${f2(side)} megohms, less than the smaller one.`}>
      {E => {
        const left = 6, right = E - 6, mid = (left + right) / 2, q = (right - left) / 4;
        return [
          <T key="a0" x={left} y={11} a="start" c={ink.text}>in a row: same current through both</T>,
          <T key="a1" x={left + q} y={25} c={ink.shared}>1.2 MΩ</T>,
          <T key="a2" x={left + 3 * q} y={25} c={ink.adapted}>13.3 MΩ</T>,
          <L key="w1" plain c={ink.line} p={[[left, 36], [left + q - 22, 36]]} />,
          <Resistor key="r1" x1={left + q - 22} x2={left + q + 22} y={36} c={ink.shared} />,
          <L key="w2" plain c={ink.line} p={[[left + q + 22, 36], [left + 3 * q - 22, 36]]} />,
          <Resistor key="r2" x1={left + 3 * q - 22} x2={left + 3 * q + 22} y={36} c={ink.adapted} />,
          <L key="w3" plain c={ink.line} p={[[left + 3 * q + 22, 36], [right, 36]]} />,
          <T key="a3" x={left} y={56} a="start" c={ink.neutral}>together {f1(row)} MΩ</T>,
          <T key="b0" x={left} y={80} a="start" c={ink.text}>side by side: same voltage on both</T>,
          <T key="b1" x={mid} y={94} c={ink.shared}>100 MΩ</T>,
          <L key="v1" plain c={ink.line} p={[[left, 114], [left + 30, 114]]} />,
          <L key="v2" plain c={ink.line} p={[[left + 30, 102], [left + 30, 126]]} />,
          <L key="v3" plain c={ink.line} p={[[left + 30, 102], [mid - 22, 102]]} />,
          <Resistor key="r3" x1={mid - 22} x2={mid + 22} y={102} c={ink.shared} />,
          <L key="v4" plain c={ink.line} p={[[mid + 22, 102], [right - 30, 102]]} />,
          <L key="v5" plain c={ink.line} p={[[left + 30, 126], [mid - 22, 126]]} />,
          <Resistor key="r4" x1={mid - 22} x2={mid + 22} y={126} c={ink.adapted} />,
          <L key="v6" plain c={ink.line} p={[[mid + 22, 126], [right - 30, 126]]} />,
          <L key="v7" plain c={ink.line} p={[[right - 30, 102], [right - 30, 126]]} />,
          <L key="v8" plain c={ink.line} p={[[right - 30, 114], [right, 114]]} />,
          <T key="b2" x={mid} y={146} c={ink.adapted}>13.3 MΩ: together {f2(side)} MΩ</T>,
        ];
      }}
    </Canvas>
  </Figure>;
}

/** The circuit of the step drawing: step source, 1.2 MΩ in a row, 12 pF to the reference. */
function stepCircuit(E) {
  const y = 20, x0 = 14, xr = 70, xc = Math.min(E - 40, 170), low = 44;
  return [
    <C key="sc" x={x0} y={(y + low) / 2} r={8} c={ink.shared} fill={ink.fill} sw={1.6} />,
    <L key="sg" plain c={ink.shared} sw={1.4} p={[[x0 - 4, (y + low) / 2 + 3], [x0, (y + low) / 2 + 3], [x0, (y + low) / 2 - 3], [x0 + 4, (y + low) / 2 - 3]]} />,
    <L key="sw1" plain c={ink.line} p={[[x0, (y + low) / 2 - 8], [x0, y], [xr - 18, y]]} />,
    <Resistor key="sr" x1={xr - 18} x2={xr + 18} y={y} c={ink.shared} />,
    <T key="srl" x={xr} y={y - 9} c={ink.shared}>1.2 MΩ</T>,
    <L key="sw2" plain c={ink.line} p={[[xr + 18, y], [xc, y], [xc, low - 15]]} />,
    <L key="cp1" plain c={ink.adapted} sw={2.2} p={[[xc - 8, low - 15], [xc + 8, low - 15]]} />,
    <L key="cp2" plain c={ink.adapted} sw={2.2} p={[[xc - 8, low - 10], [xc + 8, low - 10]]} />,
    <T key="cpl" x={xc + 12} y={low - 8} a="start" c={ink.adapted}>12 pF</T>,
    <L key="sw3" plain c={ink.line} p={[[xc, low - 10], [xc, low], [x0, low], [x0, (y + low) / 2 + 8]]} />,
    <T key="stl" x={x0 + 14} y={low - 6} a="start" c={ink.shared}>step</T>,
  ];
}

export function StepFigure() {
  const tau = byhand.rc.tau_us, end = 5 * tau;
  return <Figure id="ncx-step">
    <Canvas max={320} height={214} label={`A step of 100 microvolts through 1.2 megohms into 12 picofarads, drawn as a circuit above the curve: a step source, the resistance in a row with the capacitor, and the capacitor to the reference. The voltage on the capacitor reaches ${f1(byhand.rc.step_uV_at_tau)} microvolts after one time constant of ${f1(tau)} microseconds and 95 microvolts after three.`}>
      {E => {
        const pre = stepCircuit(E);
        const left = 30, right = E - 8, top = 76, bottom = 166, x = t => left + (right - left) * t / end, y = v => bottom - (bottom - top) * v / 100;
        const curve = Array.from({ length: 81 }, (_, i) => { const t = end * i / 80; return [x(t), y(100 * (1 - Math.exp(-t / tau)))]; });
        const out = [
          ...pre,
          <T key="yt" x={2} y={65} a="start" c={ink.muted}>on the capacitor (µV)</T>,
          <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />,
          <L key="in" plain c={ink.shared} sw={1.6} dash="5 3" p={[[left, bottom], [left, y(100)], [right, y(100)]]} />,
          <L key="cv" plain c={ink.adapted} sw={2.2} p={curve} />,
        ];
        [0, 50, 100].forEach(v => { out.push(<L key={`y${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(v)], [left, y(v)]]} />); out.push(<T key={`yl${v}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.axis}>{v}</T>); });
        [0, 1, 2, 3, 4, 5].forEach(k => { out.push(<L key={`x${k}`} plain c={ink.axis} sw={1.2} p={[[x(k * tau), bottom], [x(k * tau), bottom + 3]]} />); out.push(<Tc key={`xl${k}`} x={x(k * tau)} y={bottom + 14} a={k === 0 ? 'start' : 'middle'} c={ink.axis} lo={1} hi={E - 1}>{f1(k * tau)}</Tc>); });
        [1, 3].forEach(k => out.push(<Mark key={`m${k}`} x={x(k * tau)} y={y(100 * byhand.rc.after[String(k)])} shape="circle" c={ink.text} size={3.6} />));
        out.push(<T key="xt" x={E - 2} y={bottom + 29} a="end" c={ink.muted}>time after the step (µs)</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the step put in: 100 µV', line: true, c: ink.shared, dash: '5 3' },
      { name: 'what stands on the capacitor', line: true, c: ink.adapted },
      { name: `after one time constant (${f1(100 * byhand.rc.after['1'])} %) and after three (${f1(100 * byhand.rc.after['3'])} %)`, shape: 'circle', c: ink.text },
    ]} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 3: the range chart */

const DECADES = [-7, -6, -5, -4, -3, -2, -1, 0];   // powers of ten, in volts
export function RangeChart({ rows }) {
  const pitch = 26, top = 4;
  return <Figure id="ncx-range">
    <Canvas max={320} height={top + rows.length * pitch + 40} label={`The range chart: sizes on one logarithmic axis from a tenth of a microvolt to one volt. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`}>
      {E => {
        const left = 6, right = E - 8, x = v => left + (right - left) * (Math.log10(v) + 7) / 7, out = [];
        rows.forEach((row, i) => {
          const y = top + i * pitch, c = { signal: ink.shared, floor: ink.warn, limit: ink.adapted }[row.kind];
          out.push(<T key={`n${i}`} x={left} y={y + 10} a="start" c={ink.neutral}>{row.name}</T>);
          out.push(<L key={`g${i}`} plain c={ink.axis} sw={1} dash="1 3" p={[[left, y + 18], [right, y + 18]]} />);
          if (row.high) out.push(<R key={`b${i}`} x={x(row.low)} y={y + 14} w={x(row.high) - x(row.low)} h={8} c={c} fill={c} o={0.55} sw={1.2} r={1} />);
          else out.push(<Mark key={`m${i}`} x={x(row.low)} y={y + 18} shape={{ signal: 'circle', floor: 'diamond', limit: 'square' }[row.kind]} c={c} size={4} />);
        });
        const ay = top + rows.length * pitch + 4;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
        DECADES.forEach(d => {
          out.push(<L key={`k${d}`} plain c={ink.axis} sw={1.2} p={[[x(10 ** d), ay], [x(10 ** d), ay + 3]]} />);
          if (d % 2 !== 0) out.push(<Tc key={`t${d}`} x={x(10 ** d)} y={ay + 13} c={ink.axis} lo={1} hi={E - 1}>{{ '-7': '0.1 µV', '-5': '10 µV', '-3': '1 mV', '-1': '0.1 V' }[d]}</Tc>);
        });
        out.push(<T key="al" x={E - 2} y={ay + 28} a="end" c={ink.muted}>volts, each tick ten times the last</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'a signal from the tissue', shape: 'circle', c: ink.shared },
      { name: 'a floor', shape: 'diamond', c: ink.warn },
      { name: 'a limit or a step of the instrument', shape: 'square', c: ink.adapted },
    ]} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 4: the electrode */

export function ElectrodeFigure() {
  return <Figure id="ncx-electrode">
    <Canvas max={320} height={186} label="The electrode as a circuit. From the voltage in the tissue the path runs through the series resistance, then through the almost-capacitor with the leak beside it, to the amplifier's input. From the input a 12 picofarad capacitance leads to the reference. The electrode is the first of two things in a row and the input capacitance is the second.">
      {E => {
        const left = 6, right = E - 6, w = right - left, y = 62, a = left + 0.2 * w, b = left + 0.5 * w, c = left + 0.78 * w;
        return [
          <T key="t0" x={left} y={11} a="start" c={ink.shared}>the electrode: first in the row</T>,
          <T key="t1" x={a} y={y + 20} c={ink.shared}>series</T>,
          <T key="t2" x={b} y={25} c={ink.shared}>almost-capacitor</T>,
          <L key="w0" plain c={ink.line} p={[[left, y], [a - 16, y]]} />,
          <Resistor key="rs" x1={a - 16} x2={a + 16} y={y} />,
          <L key="w1" plain c={ink.line} p={[[a + 16, y], [b - 30, y]]} />,
          <L key="w2" plain c={ink.line} p={[[b - 30, y - 16], [b - 30, y + 16]]} />,
          <L key="w3" plain c={ink.line} p={[[b - 30, y - 16], [b - 2.5, y - 16]]} />,
          <Capacitor key="cp" x={b} y={y - 16} slanted />,
          <L key="w4" plain c={ink.line} p={[[b + 4.5, y - 16], [b + 30, y - 16]]} />,
          <L key="w5" plain c={ink.line} p={[[b - 30, y + 16], [b - 16, y + 16]]} />,
          <Resistor key="rl" x1={b - 16} x2={b + 16} y={y + 16} />,
          <L key="w6" plain c={ink.line} p={[[b + 16, y + 16], [b + 30, y + 16]]} />,
          <L key="w7" plain c={ink.line} p={[[b + 30, y - 16], [b + 30, y + 16]]} />,
          <L key="w8" plain c={ink.line} p={[[b + 30, y], [right, y]]} />,
          <C key="n0" x={left} y={y} r={3.4} c={ink.shared} fill={ink.shared} />,
          <C key="n1" x={c} y={y} r={3.4} c={ink.text} fill={ink.text} />,
          <T key="t3" x={b} y={y + 36} c={ink.shared}>the leak</T>,
          <L key="w9" plain c={ink.line} p={[[c, y], [c, y + 44]]} />,
          <L key="c1" plain c={ink.adapted} sw={2.2} p={[[c - 8, y + 44], [c + 8, y + 44]]} />,
          <L key="c2" plain c={ink.adapted} sw={2.2} p={[[c - 8, y + 49], [c + 8, y + 49]]} />,
          <L key="w10" plain c={ink.line} p={[[c, y + 49], [c, y + 62]]} />,
          <L key="gr" plain c={ink.neutral} sw={2} p={[[c - 10, y + 62], [c + 10, y + 62]]} />,
          <T key="t4" x={left} y={y + 78} a="start" c={ink.shared}>● the voltage in the tissue</T>,
          <T key="t5" x={right} y={y + 91} a="end" c={ink.text}>the input ●</T>,
          <T key="t6" x={right} y={y + 104} a="end" c={ink.adapted}>12 pF to the reference:</T>,
          <T key="t7" x={right} y={y + 117} a="end" c={ink.adapted}>second in the row</T>,
        ];
      }}
    </Canvas>
  </Figure>;
}

/** Magnitude of the electrode and of the amplifier's input against frequency, and the share lost below. */
export function Spectrum({ z1k, rS, n, leak = null, cIn = 12e-12, fit = false }) {
  const zC = elementFor(z1k, rS, n, leak);
  const freqs = Array.from({ length: 61 }, (_, i) => 10 * 10 ** (3 * i / 60));
  const points = freqs.map(f => { const zE = electrode(f, rS, zC, n, leak), zIn = amplifierInput(f, cIn); return { f, ze: magnitude(zE), re: Math.max(zE.re, 1), zin: magnitude(zIn), lost: 1 - share(zE, zIn) }; });
  const at = f => points.reduce((a, b) => (Math.abs(Math.log(b.f / f)) < Math.abs(Math.log(a.f / f)) ? b : a));
  const lostMax = Math.max(0.2, Math.ceil(Math.max(...points.map(p => p.lost)) * 5) / 5);
  const label = `Electrode reading ${ohms(z1k)} at 1 kilohertz with exponent ${n.toFixed(2)}, against an input of ${Math.round(cIn * 1e12)} picofarads. At 10 hertz the electrode is ${ohms(at(10).ze)} and the input ${ohms(at(10).zin)}; at 10 kilohertz ${ohms(at(1e4).ze)} and ${ohms(at(1e4).zin)}. The share lost is ${pct1(at(10).lost)} percent at 10 hertz, ${pct1(at(1000).lost)} percent at 1 kilohertz and ${pct1(at(1e4).lost)} percent at 10 kilohertz.`;
  return <Canvas max={320} height={268} fit={fit} label={label}>
    {E => {
      const left = 34, right = E - 8, top = 20, bottom = 130, top2 = 172, bottom2 = 222;
      const x = f => left + (right - left) * Math.log10(f / 10) / 3;
      const y = z => bottom - (bottom - top) * (Math.log10(Math.max(1e3, Math.min(1e10, z))) - 3) / 7;
      const y2 = v => bottom2 - (bottom2 - top2) * v / lostMax;
      const out = [
        <T key="t0" x={2} y={11} a="start" c={ink.muted}>impedance (Ω), ticks 100× apart</T>,
        <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />,
        <L key="k1" plain c={ink.axis} sw={1} dash="2 3" p={[[x(1000), top], [x(1000), bottom]]} />,
        <L key="zin" plain c={ink.adapted} sw={2.2} p={points.map(p => [x(p.f), y(p.zin)])} />,
        <L key="ze" plain c={ink.shared} sw={2.2} p={points.map(p => [x(p.f), y(p.ze)])} />,
        <L key="re" plain c={ink.shared} sw={1.6} dash="4 3" p={points.map(p => [x(p.f), y(p.re)])} />,
        <T key="t1" x={2} y={162} a="start" c={ink.muted}>share lost (%)</T>,
        <L key="ax2" plain c={ink.axis} sw={1.2} p={[[left, top2 - 4], [left, bottom2], [right, bottom2]]} />,
        <L key="k2" plain c={ink.axis} sw={1} dash="2 3" p={[[x(1000), top2], [x(1000), bottom2]]} />,
        <L key="lost" plain c={ink.text} sw={2.2} p={points.map(p => [x(p.f), y2(p.lost)])} />,
      ];
      [[1e3, '1k'], [1e5, '100k'], [1e7, '10M'], [1e9, '1G']].forEach(([z, name]) => { out.push(<L key={`y${z}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(z)], [left, y(z)]]} />); out.push(<T key={`yl${z}`} x={left - 5} y={y(z) + 3.5} a="end" c={ink.axis}>{name}</T>); });
      [0, lostMax].forEach(v => { out.push(<L key={`v${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y2(v)], [left, y2(v)]]} />); out.push(<T key={`vl${v}`} x={left - 5} y={y2(v) + 3.5} a="end" c={ink.axis}>{Math.round(100 * v)}</T>); });
      [[10, '10'], [100, '100'], [1000, '1 kHz'], [10000, '10k']].forEach(([f, name]) => {
        [bottom, bottom2].forEach((b, i) => out.push(<L key={`x${f}${i}`} plain c={ink.axis} sw={1.2} p={[[x(f), b], [x(f), b + 3]]} />));
        out.push(<Tc key={`xl${f}`} x={x(f)} y={bottom2 + 14} a={f === 10 ? 'start' : 'middle'} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
        out.push(<Tc key={`xu${f}`} x={x(f)} y={bottom + 14} a={f === 10 ? 'start' : 'middle'} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
      });
      out.push(<T key="xt" x={E - 2} y={bottom2 + 29} a="end" c={ink.muted}>frequency (Hz)</T>);
      return out;
    }}
  </Canvas>;
}
export const SPECTRUM_KEY = [
  { name: 'the electrode: magnitude', line: true, c: ink.shared },
  { name: 'the electrode: real part only', line: true, c: ink.shared, dash: '4 3' },
  { name: 'the amplifier’s input: magnitude', line: true, c: ink.adapted },
  { name: 'share lost', line: true, c: ink.text },
];
export function SpectrumFigure() {
  return <Figure id="ncx-spectrum"><Spectrum z1k={1.2e6} rS={50e3} n={0.9} /><Key items={SPECTRUM_KEY} /></Figure>;
}

/* ---------------------------------------------------------------- section 6: squares that add */

/** Three squares whose areas add to the fourth; then the spike against five times the floor. */
export function Squares({ b, peak, wanted = 5, fit = false, label }) {
  const sides = [b.hashInput, b.thermalInput, b.amp, b.total];
  return <Canvas max={320} height={196} fit={fit} label={label}>
    {E => {
      const left = 6, w = E - 12, gaps = 12 + 12 + 18, k = Math.min(9, (w - gaps) / sides.reduce((a, v) => a + v, 0), 88 / Math.max(...sides)), base = 100;
      const s = sides.map(v => Math.max(0.6, v * k)), out = [];
      let x = left;
      const styles = [[ink.shared, ink.shared, 0.55], [ink.shared, 'none', 1], [ink.adapted, ink.adapted, 0.55], [ink.text, 'none', 1]];
      s.forEach((side, i) => {
        if (i === 0 && !(sides[0] > 0)) return; // no hash: no square and no "+" for it
        out.push(<R key={`q${i}`} x={x} y={base - side} w={side} h={side} c={styles[i][0]} fill={styles[i][1]} o={styles[i][2]} sw={1.8} r={0.5} />);
        x += side;
        if (i < 2) { out.push(<T key={`p${i}`} x={x + 6} y={base - 2} c={ink.muted}>+</T>); x += 12; }
        if (i === 2) { out.push(<T key="eq" x={x + 9} y={base - 2} c={ink.muted}>=</T>); x += 18; }
      });
      const top = 112, at = peak * b.share, need = wanted * b.total, max = Math.max(at, need) * 1.02, bx = v => left + (w - 44) * v / max;
      out.push(<T key="n1" x={left} y={top + 10} a="start" c={ink.neutral}>the spike’s peak at the input</T>);
      out.push(<R key="b1" x={left} y={top + 14} w={bx(at) - left} h={8} c={ink.shared} fill={ink.shared} o={0.55} sw={1.2} r={1} />);
      out.push(<T key="v1" x={bx(at) + 5} y={top + 22} a="start" c={ink.text}>{f1(at)}</T>);
      out.push(<T key="n2" x={left} y={top + 36} a="start" c={ink.neutral}>{wanted} times the floor</T>);
      out.push(<R key="b2" x={left} y={top + 40} w={bx(need) - left} h={8} c={ink.warn} sw={1.4} r={1} />);
      out.push(<T key="v2" x={bx(need) + 5} y={top + 48} a="start" c={ink.text}>{f1(need)}</T>);
      out.push(<T key="u" x={E - 2} y={top + 66} a="end" c={ink.muted}>microvolts; squares: side = r.m.s.</T>);
      return out;
    }}
  </Canvas>;
}
export const SQUARES_KEY = b => [
  { name: `the hash at the input: ${f2(b.hashInput)}`, shape: 'square', c: ink.shared },
  { name: `the electrode’s thermal noise: ${f2(b.thermalInput)}`, shape: 'square', c: ink.shared, hollow: true },
  { name: `the amplifier: ${f2(b.amp)}`, shape: 'square', c: ink.adapted },
  { name: `the floor, their sum as areas: ${f2(b.total)}`, shape: 'square', c: ink.text, hollow: true },
];
export function SquaresFigure() {
  const base = budgetResults.base, b = { ...base, amp: 2.4 };
  return <Figure id="ncx-squares">
    <Squares b={b} peak={claims.A.peak} label={`Three squares whose areas add: the hash at the input ${f2(b.hashInput)} microvolts on a side, the electrode's thermal noise ${f2(b.thermalInput)}, the amplifier ${f2(b.amp)}. Their sum as areas is a square ${f2(b.total)} microvolts on a side. The spike's peak at the input is ${f1(claims.A.peak * b.share)} microvolts; five times the floor is ${f1(5 * b.total)}.`} />
    <Key items={SQUARES_KEY(b)} />
  </Figure>;
}

/* ---------------------------------------------------------------- section 7: the claims */

export const CLAIM_NAMES = { A: 'A: 1.2 MΩ wire, 300–5000 Hz, 25 µV', B: 'B: 5 MΩ tip, 600–3000 Hz, 60 µV', C: 'C: 67 kΩ site, 300–10 000 Hz, 50 µV' };
export function claimRows(name, figure = '10', reading = 'rms') {
  const cell = claims[name][reading][figure], a = cell.arms, clip = v => (v > 8 ? `${f1(v)}, off the axis` : f2(v));
  // a range is rounded outward, as on the page
  const lowest = (Math.floor(cell.low * 100 + 1e-9) / 100).toFixed(2), highest = (Math.ceil(cell.high * 100 - 1e-9) / 100).toFixed(2);
  return [
    { name: 'full sum: central, lowest–highest', value: cell.central, low: cell.low, high: cell.high, c: ink.shared, text: `${f2(cell.central)} (${lowest}–${highest})` },
    { name: 'peak ÷ √(hash² + datasheet²)', value: a.datasheetRival, c: ink.adapted, text: clip(a.datasheetRival) },
    { name: 'peak ÷ hash', value: a.peakOverHash, c: ink.adapted, text: clip(a.peakOverHash) },
    { name: '1 kHz rule with amplifier and hash', value: a.ruleAmpHash, c: ink.neutral, text: clip(a.ruleAmpHash) },
    { name: '1 kHz rule, bare', value: a.ruleBare, c: ink.neutral, hollow: true, text: clip(a.ruleBare) },
    { name: 'the datasheet figure alone', value: a.datasheetAlone, c: ink.neutral, hollow: true, text: clip(a.datasheetAlone) },
  ];
}
export function ClaimFigure({ name }) {
  const rows = claimRows(name);
  return <Figure id={`ncx-claim-${name}`}><Bars rows={rows} max={8} ticks={[0, 2, 4, 6, 8]} mark={5} below axis="ratio, peak over r.m.s. floor"
    label={`Claim ${CLAIM_NAMES[name]}, at a hash of 10 microvolts r.m.s. A ratio of 5 is asked for. ${rows.map(r => `${r.name}: ${r.text}`).join('; ')}.`} /></Figure>;
}

/* ---------------------------------------------------------------- drawings of the objects
 * Schematic, not to scale.  Colours keep the page's meanings: amber for what comes from the
 * tissue and the electrode, blue for the amplifier, warn for what does not go away. */

const ground = (x, y, key, c = ink.neutral) => [
  <L key={`${key}g1`} plain c={c} sw={2} p={[[x - 10, y], [x + 10, y]]} />,
  <L key={`${key}g2`} plain c={c} sw={1.6} p={[[x - 6, y + 4], [x + 6, y + 4]]} />,
  <L key={`${key}g3`} plain c={c} sw={1.2} p={[[x - 2.5, y + 8], [x + 2.5, y + 8]]} />,
];
/** A resistor standing upright, centred on x, from y1 to y2. */
const UpRes = ({ x, y1, y2, c }) => <R x={x - 5} y={y1} w={10} h={y2 - y1} c={c} fill={ink.fill} sw={1.8} r={1} />;

/** Faint cell bodies in a block of tissue: fixed positions, so the texture is the same every time. */
const TEXTURE = [[0.08, 0.12], [0.22, 0.3], [0.37, 0.08], [0.55, 0.22], [0.71, 0.1], [0.9, 0.18], [0.14, 0.52], [0.44, 0.26], [0.63, 0.6], [0.84, 0.44], [0.3, 0.74], [0.52, 0.86], [0.75, 0.82], [0.93, 0.7], [0.1, 0.9], [0.4, 0.64]];
const DENDS_SMALL = [[-140, 20, 1.8, 1], [-80, 22, 1.9, 1], [-20, 18, 1.6, 0], [150, 18, 1.6, 0], [100, 20, 1.7, 1], [40, 16, 1.5, 0]];

/** The whole recording: tissue, electrode, reference, ground, headstage, cable, and where each part of the floor enters. */
export function SetupFigure() {
  return <Figure id="ncx-setup">
    <Canvas max={236} height={200} label="A recording set-up, schematic and not to scale. A fine insulated wire electrode enters a block of tissue; its bare tip sits beside one neuron, whose spike is the signal; the other neurons around it make the hash. A reference electrode, a wire with a longer bare end, sits in the tissue further away. Both run to the electrode connector of the headstage, a small circuit board whose amplifier, drawn as its symbol, records the voltage between them and adds its own noise; the board is tied to ground, and a cable takes the result to a computer. The electrode adds its own thermal noise.">
      {E => {
        const tx0 = 4, tx1 = 130, ty0 = 98, ty1 = 192;
        const hs = { x: 142, y: 30 }, hw = 44, hh = 42, opts = { w: hw, h: hh, connector: 'left', contacts: 6 };
        const inA = headstagePoint('inFirst', hs, opts), inB = headstagePoint('inLast', hs, opts), outP = headstagePoint('out', hs, opts), gnd = headstagePoint('gnd', hs, opts);
        const ex = 46, eTip = 130, eTop = inA[1], rx = 116, rTip = 168, rTop = inB[1];
        const mon = { x: 202, y: 92 }, mw = 30, monTop = monitorPoint('screen', mon, { w: mw });
        const amp = { x: hs.x + 13, y: hs.y + hh / 2 };
        const surface = `M${tx0} ${ty0 + 2}C${tx0 + 30} ${ty0 - 2} ${tx0 + 70} ${ty0 + 4} ${tx1} ${ty0}V${ty1}H${tx0}Z`;
        const dots = TEXTURE.map(([u, v]) => { const x = tx0 + 4 + (tx1 - tx0 - 8) * u, y = ty0 + 6 + (ty1 - ty0 - 10) * v; return `M${rnd(x + 1.1)} ${rnd(y)}a1.1 1.1 0 1 0 -2.2 0a1.1 1.1 0 1 0 2.2 0`; }).join('');
        const out = [];
        out.push(<Units key="tissue">
          <P d={surface} fill={ink.neutral} o={0.07} c={ink.axis} sw={1} />
          <P d={dots} c={ink.axis} so={0.7} sw={0.7} />
          {/* the cells whose summed activity is the hash */}
          {[[90, 112, 20], [102, 152, 200], [70, 170, 120], [104, 182, 300], [20, 176, 60]].map(([x, y, axon], i) =>
            <Neuron key={i} at={{ x, y, scale: 0.36 }} axon={axon} length={14} myelin={false} terminals={false} dendrites={DENDS_SMALL} stroke={ink.shared} fill={ink.fill} />)}
          {/* the cell the electrode is aimed at */}
          <Neuron at={{ x: 30, y: 140, scale: 0.55 }} axon={110} length={30} myelin={false} terminals={false} stroke={ink.shared} fill={ink.fill} somaFill={ink.shared} />
          {/* electrode and reference: insulated wires with a bare tip */}
          <Microwire at={{ x: ex, y: eTip }} length={eTip - eTop - 4} bare={6} width={3.4} metal={ink.shared} insulation={ink.fill} stroke={ink.shared} />
          <Microwire at={{ x: rx, y: rTip }} length={rTip - rTop - 4} bare={26} width={3.4} metal={ink.neutral} insulation={ink.fill} stroke={ink.neutral} />
          <P d={`M${ex} ${eTop + 4}Q${ex} ${eTop} ${ex + 4} ${eTop}H${rnd(inA[0])}`} c={ink.shared} sw={2} />
          <P d={`M${rx} ${rTop + 4}Q${rx} ${rTop} ${rx + 4} ${rTop}H${rnd(inB[0])}`} c={ink.neutral} sw={2} />
          {/* the headstage: a small board with the electrode connector on its left; its amplifier drawn as the symbol */}
          <Headstage at={hs} {...opts} chip={false} stroke={ink.line} fill={ink.fill} />
          <P d={`M${rnd(hs.x)} ${rnd(hs.y + hh * 0.3)}H${rnd(amp.x)}M${rnd(hs.x)} ${rnd(hs.y + hh * 0.7)}H${rnd(amp.x)}`} c={ink.line} sw={1} />
          <OpAmp at={amp} w={20} h={hh * 0.8} stroke={ink.adapted} fill={ink.fill} plusTop width={1.6} />
          <P d={`M${rnd(amp.x + 20)} ${rnd(amp.y)}H${rnd(outP[0] - 12)}V${rnd(outP[1])}H${rnd(outP[0] - 7)}`} c={ink.adapted} sw={1.2} />
          {/* ground */}
          <P d={`M${rnd(gnd[0])} ${rnd(gnd[1])}V140`} c={ink.line} sw={1.3} />
          <Ground at={{ x: gnd[0], y: 140 }} w={18} stroke={ink.neutral} width={1.6} />
          {/* the cable to the computer */}
          <P d={`M${rnd(outP[0])} ${rnd(outP[1])}C${rnd(outP[0] + 14)} ${rnd(outP[1])} ${rnd(monTop[0])} ${rnd(outP[1] + 10)} ${rnd(monTop[0])} ${mon.y}`} c={ink.line} sw={1.6} />
          <Monitor at={mon} w={mw} stroke={ink.neutral} traceColour={ink.shared} />
        </Units>);
        out.push(<T key="tl" x={6} y={92} a="start" c={ink.muted}>tissue</T>);
        out.push(<T key="sp" x={36} y={188} a="start" c={ink.shared}>spike</T>);
        out.push(<L key="spl" plain c={ink.axis} sw={1} p={[[42, 179], [32, 145]]} />);
        out.push(<T key="hl" x={70} y={138} a="start" c={ink.shared}>hash</T>);
        out.push(<T key="ell" x={52} y={64} a="start" c={ink.shared}>electrode</T>);
        out.push(<T key="eln" x={52} y={78} a="start" c={ink.shared}>+ noise</T>);
        out.push(<T key="rfl" x={136} y={178} a="start" c={ink.neutral}>reference</T>);
        out.push(<T key="hs" x={164} y={12} c={ink.adapted}>headstage</T>);
        out.push(<T key="an" x={164} y={25} c={ink.adapted}>+ amplifier noise</T>);
        out.push(<T key="gl" x={gnd[0] + 12} y={152} a="start" c={ink.neutral}>ground</T>);
        out.push(<T key="pcl" x={234} y={133} a="end" c={ink.neutral}>computer</T>);
        return out;
      }}
    </Canvas>
    <p className="ncx-caption-note">Schematic, not to scale: the electrode is drawn many times thicker than a 25–50 µm wire, and the headstage’s amplifier is drawn as its symbol on the board. Amber is what comes from the tissue and the electrode, blue what the amplifier adds. The recording is the voltage between the electrode and the reference: everything that reaches either one arrives with it.</p>
  </Figure>;
}

/** The tip of an electrode in salt water, each part pointed at the piece of the circuit it becomes. */
export function TipFigure() {
  return <Figure id="ncx-tip">
    <Canvas max={236} height={212} label="The tip of an electrode in salt water, schematic and not to scale. A metal wire is coated with insulation except at its very end. Around the bare metal, charge piles up on both sides of the surface in a thin double layer: this is the almost-capacitor, with exponent n. A little charge crosses the surface: this is the leak. Current from a nearby neuron, drawn with its cell body and dendrites, reaches the tip through the liquid around it: this is the series resistance. At the top the wire runs to the amplifier's input, which holds 12 picofarads to the reference.">
      {E => {
        const out = [], x = 60;
        out.push(<L key="ins" plain close c={ink.line} sw={1.2} fill={ink.neutral} o={0.2} p={[[x - 8, 6], [x + 8, 6], [x + 8, 128], [x + 4, 132], [x - 4, 132], [x - 8, 128]]} />);
        out.push(<L key="core" plain c={ink.text} sw={2.4} p={[[x, 4], [x, 132]]} />);
        out.push(<L key="tip" plain close c={ink.text} sw={1.2} fill={ink.text} o={0.85} p={[[x - 4, 132], [x + 4, 132], [x, 162]]} />);
        out.push(<L key="dl1" plain c={ink.shared} sw={1.4} dash="2 2" p={[[x - 7, 132], [x - 1, 168], [x + 1, 168], [x + 7, 132]]} />);
        out.push(<L key="dl2" plain c={ink.shared} sw={1.4} dash="2 2" p={[[x - 10, 132], [x - 2, 174], [x + 2, 174], [x + 10, 132]]} />);
        out.push(<Units key="cell"><Neuron at={{ x: 20, y: 178, scale: 0.6 }} axon={160} length={16} myelin={false} terminals={false} stroke={ink.shared} fill={ink.fill} somaFill={ink.shared} /></Units>);
        out.push(<L key="cur" c={ink.shared} sw={1.8} p={[[33, 173], [51, 165]]} />);
        out.push(<T key="nl" x={4} y={208} a="start" c={ink.shared}>a neuron</T>);
        const tag = (key, from, to, y, lines, c = ink.neutral) => {
          out.push(<L key={`${key}l`} plain c={ink.axis} sw={1} p={[from, to]} />);
          lines.forEach((s, i) => out.push(<T key={`${key}${i}`} x={to[0] + 4} y={y + 14 * i} a="start" c={c}>{s}</T>));
        };
        tag('in', [x + 2, 8], [96, 10], 14, ['wire to the input:', '12 pF to reference'], ink.adapted);
        tag('is', [x + 8, 56], [96, 52], 56, ['insulation']);
        tag('cp', [x + 8, 140], [96, 108], 112, ['double layer:', 'almost-capacitor, n'], ink.shared);
        tag('lk', [x + 4, 152], [96, 146], 150, ['charge crossing:', 'the leak'], ink.shared);
        tag('rs', [x + 12, 174], [96, 182], 186, ['liquid: series', 'resistance'], ink.shared);
        return out;
      }}
    </Canvas>
    <p className="ncx-caption-note">Schematic, not to scale. Only the bare end of the wire touches the liquid. Each labelled part becomes one piece of the circuit drawn next, in the same order: liquid, then the surface with its leak, then the input.</p>
  </Figure>;
}

/** An unequal pair on the scalp: one common voltage, two electrodes that differ by ΔZ, two inputs, one subtraction. */
export function PairFigure() {
  return <Figure id="ncx-pair">
    <Canvas max={236} height={192} label="An unequal pair, schematic. Mains pickup puts the same voltage on both scalp electrodes. One electrode has impedance Z, the other Z plus delta Z. Each feeds one input of a differential amplifier, and each input has an impedance Z in to the reference, so each electrode and its input form a divider. Because the two dividers differ, the two inputs receive slightly different shares of the common voltage, and the amplifier, which subtracts them, puts a part of about delta Z over Z in into the recording, its output.">
      {E => {
        const out = [], a = 60, b = 176, mx = 118;
        const wave = Array.from({ length: 13 }, (_, i) => [mx - 6 + i, 16 - 4 * Math.sin(Math.PI * i / 6)]);
        out.push(<C key="ms" x={mx} y={16} r={10} c={ink.warn} fill={ink.fill} sw={1.6} />);
        out.push(<L key="wv" plain c={ink.warn} sw={1.4} p={wave} />);
        out.push(<T key="msl" x={134} y={20} a="start" c={ink.warn}>mains</T>);
        out.push(<L key="ca" c={ink.warn} sw={1.4} dash="3 3" p={[[mx - 9, 22], [a + 4, 42]]} />);
        out.push(<L key="cb" c={ink.warn} sw={1.4} dash="3 3" p={[[mx + 9, 22], [b - 4, 42]]} />);
        out.push(<T key="same" x={mx} y={62} c={ink.warn}>same on both</T>);
        out.push(<UpRes key="za" x={a} y1={46} y2={74} c={ink.shared} />);
        out.push(<UpRes key="zb" x={b} y1={46} y2={74} c={ink.shared} />);
        out.push(<T key="zal" x={a - 10} y={64} a="end" c={ink.shared}>Z</T>);
        out.push(<T key="zbl" x={b + 10} y={64} a="start" c={ink.shared}>Z + ΔZ</T>);
        out.push(<L key="wa" plain c={ink.line} sw={1.3} p={[[a, 74], [a, 106]]} />);
        out.push(<L key="wb" plain c={ink.line} sw={1.3} p={[[b, 74], [b, 106]]} />);
        out.push(<L key="ia" plain c={ink.line} sw={1.3} p={[[a, 90], [104, 90]]} />);
        out.push(<L key="ib" plain c={ink.line} sw={1.3} p={[[b, 90], [132, 90]]} />);
        out.push(<L key="amp" plain close c={ink.adapted} sw={1.8} fill={ink.adapted} o={0.12} p={[[100, 82], [136, 82], [118, 110]]} />);
        out.push(<UpRes key="ra" x={a} y1={106} y2={134} c={ink.adapted} />);
        out.push(<UpRes key="rb" x={b} y1={106} y2={134} c={ink.adapted} />);
        out.push(<T key="ral" x={a - 10} y={124} a="end" c={ink.adapted}>Z in</T>);
        out.push(<T key="rbl" x={b + 10} y={124} a="start" c={ink.adapted}>Z in</T>);
        out.push(<L key="ra2" plain c={ink.line} sw={1.3} p={[[a, 134], [a, 150], [b, 150], [b, 134]]} />);
        out.push(...ground(mx, 150, 'g'));
        out.push(<T key="refl" x={136} y={166} a="start" c={ink.neutral}>reference</T>);
        out.push(<L key="out" c={ink.text} sw={1.8} p={[[mx, 110], [mx, 124]]} />);
        out.push(<T key="ol" x={mx} y={138} c={ink.text}>recording</T>);
        out.push(<T key="sv" x={mx} y={186} c={ink.text}>≈ ΔZ ÷ Z in of it gets through</T>);
        return out;
      }}
    </Canvas>
    <p className="ncx-caption-note">Schematic. Each electrode and its input form a divider, the row of section 2. Equal electrodes give equal shares and the subtraction removes the common voltage; an unequal pair gives unequal shares, and their difference is what stays in the recording.</p>
  </Figure>;
}

/** Section 9: the scalp, as it is wired. Two cup electrodes on a head, their leads to the two inputs of one
 *  amplifier; mains pickup reaches both alike. */
export function ScalpFigure() {
  const head = { x: 24, y: 42, scale: 0.6 }, place2 = ([x, y]) => [head.x + head.scale * x, head.y + head.scale * y];
  const eA = { ...(() => { const [x, y] = place2([65, -8.6]); return { x, y }; })(), rotate: 0, scale: 0.9 };
  const eB = { ...(() => { const [x, y] = place2([125, 22]); return { x, y }; })(), rotate: 48, scale: 0.9 };
  const amp = { x: 170, y: 88 }, minus = circuitPoint('OpAmp', 'minus', amp), plus = circuitPoint('OpAmp', 'plus', amp), out = circuitPoint('OpAmp', 'out', amp);
  const la = scalpElectrodePoint('lead', eA), lb = scalpElectrodePoint('lead', eB);
  return <Figure id="ncx-scalp">
    <Canvas max={236} height={176} label="Scalp recording as it is wired, schematic. A head seen from the side, cut open to show the brain, with two metal cup electrodes pressed onto the scalp in paste, one on the top of the head and one further back. Each electrode's lead runs to one input of a single differential amplifier, which records the difference between them. The mains reaches both electrodes alike, as pickup common to both; the amplifier's reference is drawn below it. The first electrode presents an impedance Z, the second Z plus delta Z.">
      {E => {
        const o = [];
        o.push(<Units key="head"><HeadLateral at={head} /><ScalpElectrode at={eA} colour={ink.shared} /><ScalpElectrode at={eB} colour={ink.shared} /></Units>);
        o.push(<L key="wa" plain c={ink.shared} sw={1.3} p={[la, [la[0] + 30, la[1] - 2], [140, 30], [150, minus[1]], minus]} />);
        o.push(<L key="wb" plain c={ink.shared} sw={1.3} p={[lb, [lb[0] + 18, lb[1] + 6], [140, plus[1]], plus]} />);
        o.push(<Units key="ampu"><OpAmp at={amp} stroke={ink.adapted} /></Units>);
        o.push(<L key="out" c={ink.text} sw={1.6} p={[out, [out[0] + 22, out[1]]]} />);
        o.push(<T key="rec" x={E - 2} y={out[1] + 30} a="end" c={ink.text}>recording</T>);
        o.push(<T key="za" x={108} y={20} a="start" c={ink.shared}>Z</T>);
        o.push(<T key="zb" x={112} y={plus[1] + 18} a="start" c={ink.shared}>Z + ΔZ</T>);
        o.push(<T key="ms" x={E - 2} y={12} a="end" c={ink.warn}>mains, on both</T>);
        o.push(<L key="m1" c={ink.warn} sw={1.2} dash="3 3" p={[[E - 60, 16], [eA.x + 8, eA.y - 6]]} />);
        o.push(<L key="m2" c={ink.warn} sw={1.2} dash="3 3" p={[[E - 40, 18], [eB.x + 8, eB.y - 4]]} />);
        return o;
      }}
    </Canvas>
    <p className="ncx-caption-note">Schematic, not to scale. The two cups are metal pressed into conductive paste on the skin; the amplifier’s reference is left out here and drawn in the next drawing, the same wiring as a circuit.</p>
  </Figure>;
}

/** Section 9: averaging. One trial, then the averages of 400 and 2500, of a 3 µV response under 30 µV r.m.s.
 *  [ours: a seeded simulation of the arithmetic in the text, not a recording]. */
export function AveragingFigure() {
  const { peak, floor, repeats } = scalpResults.suppose, rows = [[1, 'one trial'], [repeats['2'], `the average of ${repeats['2'].toFixed(0)}`], [repeats['5'], `the average of ${repeats['5'].toFixed(0)}`]];
  let seed = 17;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => Math.max(-3, Math.min(3, Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand())));
  const resp = t => peak * Math.exp(-(((t - 0.45) / 0.08) ** 2));
  return <Figure id="ncx-averaging">
    <Canvas max={236} height={232} label={`Averaging, simulated by us. A response of ${peak} microvolts peak, the same in every trial, lies under a floor of ${floor} microvolts r.m.s. that differs from trial to trial. In one trial the response cannot be seen. In the average of ${repeats['2'].toFixed(0)} trials the floor has fallen to ${(floor / Math.sqrt(repeats['2'])).toFixed(1)} microvolts and the response stands at twice it; in the average of ${repeats['5'].toFixed(0)}, ${(floor / Math.sqrt(repeats['5'])).toFixed(1)} microvolts and five times. Each trace is drawn larger so that its floor fills the same height, and has its own scale bar.`}>
      {E => {
        const o = [], left = 4, right = E - 58, n = 120;
        rows.forEach(([N, name], i) => {
          const y0 = 46 + 70 * i, sd = floor / Math.sqrt(N), scale = 10 / (3 * sd);   // the floor's ±3 r.m.s. fills the same height in every row
          const pts = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [left + (right - left) * t, y0 - scale * (resp(t) + sd * gauss())]; });
          o.push(<T key={`n${i}`} x={left} y={y0 - 32} a="start" c={ink.neutral}>{name}</T>);
          o.push(<L key={`t${i}`} plain c={i ? ink.adapted : ink.line} sw={1.2} p={pts} />);
          const bar = sd;
          o.push(<L key={`b${i}`} plain c={ink.text} sw={2.6} p={[[E - 50, y0 + 2 + scale * bar], [E - 50, y0 + 2 - scale * bar]]} />);
          o.push(<T key={`bl${i}`} x={E - 46} y={y0 + 6} a="start" c={ink.text}>{`±${bar >= 10 ? bar.toFixed(0) : bar.toFixed(1)} µV`}</T>);
        });
        o.push(<L key="mk" plain c={ink.shared} sw={1.2} p={[[left + 0.45 * (right - left), 226], [left + 0.45 * (right - left), 212]]} />);
        o.push(<T key="mkl" x={left + 0.45 * (right - left) + 4} y={226} a="start" c={ink.shared}>the response</T>);
        return o;
      }}
    </Canvas>
    <p className="ncx-caption-note">A simulation of ours, with a fixed seed: white noise of {floor} µV r.m.s. per trial and a response of {peak} µV peak at the mark below. Each row is drawn larger so that what is left of the floor fills the same height, and its scale bar reaches one r.m.s. of that floor either side of zero: averaging N trials lowers the floor by √N and leaves the response as it is, so the response grows in the drawing.</p>
  </Figure>;
}

/** Section 6: thermal noise follows the real part of the electrode; the 1 kHz rule takes the size at 1 kHz as a flat resistance. */
export function RealPartFigure({ z1k = 1.2e6, rS = 50e3, n = 0.9, leak = 100e6 }) {
  const zC = elementFor(z1k, rS, n, leak);
  const freqs = Array.from({ length: 81 }, (_, i) => 10 ** (4 * i / 80));
  const pts = freqs.map(f => { const z = electrode(f, rS, zC, n, leak); return { f, mag: magnitude(z), re: Math.max(z.re, 1) }; });
  return <Figure id="ncx-realpart">
    <Canvas max={236} height={196} label={`An electrode reading ${ohms(z1k)} at 1 kilohertz, exponent ${n}, series resistance ${ohms(rS)}, leak ${ohms(leak)}, from 1 hertz to 10 kilohertz on logarithmic axes. Its size falls with frequency. Its real part, the part that makes thermal noise, lies well below the size across 300 to 5000 hertz and climbs above ${ohms(z1k)} in the slow band below a few hundred hertz. The 1 kilohertz rule takes ${ohms(z1k)} as a flat resistance at every frequency: too large in the spike band, too small in the slow band.`}>
      {E => {
        const out = [], left = 30, right = E - 6, top = 22, bottom = 140;
        const x = f => left + (right - left) * Math.log10(f) / 4;
        const y = z => bottom - (bottom - top) * (Math.log10(Math.min(1e9, Math.max(1e4, z))) - 4) / 5;
        out.push(<L key="b1" plain close c="none" sw={0} fill={ink.neutral} o={0.1} p={[[x(1), top], [x(300), top], [x(300), bottom], [x(1), bottom]]} />);
        out.push(<L key="b2" plain close c="none" sw={0} fill={ink.shared} o={0.1} p={[[x(300), top], [x(5000), top], [x(5000), bottom], [x(300), bottom]]} />);
        out.push(<T key="b1l" x={x(17)} y={152} c={ink.muted}>1–300 Hz</T>);
        out.push(<T key="b2l" x={x(1225)} y={152} c={ink.shared}>300–5000 Hz</T>);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />);
        out.push(<L key="rule" plain c={ink.warn} sw={1.6} dash="5 3" p={[[left, y(z1k)], [right, y(z1k)]]} />);
        out.push(<L key="mag" plain c={ink.shared} sw={2} p={pts.map(p => [x(p.f), y(p.mag)])} />);
        out.push(<L key="re" plain c={ink.shared} sw={1.6} dash="4 3" p={pts.map(p => [x(p.f), y(p.re)])} />);
        [[1e4, '10k'], [1e6, '1M'], [1e8, '100M']].forEach(([z, name]) => { out.push(<L key={`y${z}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(z)], [left, y(z)]]} />); out.push(<T key={`yl${z}`} x={left - 5} y={y(z) + 3.5} a="end" c={ink.axis}>{name}</T>); });
        [[1, '1'], [100, '100'], [1e4, '10k']].forEach(([f, name]) => out.push(<Tc key={`x${f}`} x={x(f)} y={166} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>));
        out.push(<T key="xt" x={right} y={180} a="end" c={ink.muted}>frequency (Hz)</T>);
        out.push(<T key="yt" x={2} y={11} a="start" c={ink.muted}>ohms, ticks 100× apart</T>);
        return out;
      }}
    </Canvas>
    <Key items={[
      { name: 'the electrode’s size', line: true, c: ink.shared },
      { name: 'its real part: what makes thermal noise', line: true, c: ink.shared, dash: '4 3' },
      { name: 'the 1 kHz rule: its size at 1 kHz, flat', line: true, c: ink.warn, dash: '5 3' },
    ]} />
    <p className="ncx-caption-note">The central electrode of the one-at-a-time table, with its leak [choice]. The rule draws a flat line at the electrode’s size at one frequency. The noise follows the dashed real part instead: under the line across the spike band, above it in the slow band.</p>
  </Figure>;
}
