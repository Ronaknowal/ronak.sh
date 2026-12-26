import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc } from './NcxShared.jsx';
import { amplifierInput, electrode, elementFor, magnitude, share } from '../../../data/neuro-circuits-model.js';
import { budget as budgetResults, byhand, claims, jar } from '../../../data/neuro-circuits-results.js';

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

export function JarFigure() {
  const s = jar.share;
  return <Figure id="ncx-jar">
    <Canvas max={320} height={134} label={`The jar in section. Heat crosses the glass, worth ${jar.glass}, and then leaves the thermometer through the air, worth ${jar.air}. A rise of ${jar.rise} degrees inside falls to ${f2(jar.arrives)} degrees at the thermometer and to nothing in the room.`}>
      {E => {
        const left = 4, w = E - 8, a = left + 0.24 * w, b = a + 0.2 * w, c = b + 0.3 * w, right = left + w;
        const top = 78, bottom = 108, at = top + (1 - s) * (bottom - top);
        return [
          <T key="t1" x={left} y={11} a="start" c={ink.shared}>inside the jar</T>,
          <T key="t2" x={right} y={11} a="end" c={ink.neutral}>the room</T>,
          <T key="t3" x={(a + b) / 2} y={25} c={ink.neutral}>glass {jar.glass}</T>,
          <T key="t4" x={(b + c) / 2} y={25} c={ink.adapted}>air {jar.air}</T>,
          <R key="r1" x={left} y={31} w={a - left} h={24} c={ink.shared} fill={ink.shared} o={0.35} />,
          <R key="r2" x={a} y={31} w={b - a} h={24} c={ink.neutral} fill={ink.neutral} o={0.3} />,
          <R key="r3" x={b} y={31} w={c - b} h={24} c={ink.adapted} dash="4 3" />,
          <R key="r4" x={c} y={31} w={right - c} h={24} c={ink.axis} />,
          <C key="th" x={b} y={43} r={5} c={ink.text} fill={ink.text} />,
          <T key="t5" x={left} y={72} a="start" c={ink.shared}>+{f2(jar.rise)} °C</T>,
          <T key="t6" x={right} y={102} a="end" c={ink.neutral}>+0</T>,
          <L key="p" plain c={ink.shared} sw={2} p={[[left, top], [a, top], [b, at], [c, bottom], [right - 22, bottom]]} />,
          <C key="m" x={b} y={at} r={4} c={ink.text} fill={ink.text} />,
          <Tc key="t7" x={b} y={128} c={ink.text} lo={2} hi={E - 2}>the thermometer reads +{f2(jar.arrives)} °C</Tc>,
        ];
      }}
    </Canvas>
    <Key items={[
      { name: 'the rise, from the inside to the room', line: true, c: ink.shared },
      { name: 'the thermometer', shape: 'circle', c: ink.text },
      { name: 'the path through the air, which a foam pad lengthens', shape: 'square', c: ink.adapted, hollow: true },
    ]} />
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

export function StepFigure() {
  const tau = byhand.rc.tau_us, end = 5 * tau;
  return <Figure id="ncx-step">
    <Canvas max={320} height={160} label={`A step of 100 microvolts through 1.2 megohms into 12 picofarads. The voltage on the capacitor reaches ${f1(byhand.rc.step_uV_at_tau)} microvolts after one time constant of ${f1(tau)} microseconds and 95 microvolts after three.`}>
      {E => {
        const left = 30, right = E - 8, top = 22, bottom = 112, x = t => left + (right - left) * t / end, y = v => bottom - (bottom - top) * v / 100;
        const curve = Array.from({ length: 81 }, (_, i) => { const t = end * i / 80; return [x(t), y(100 * (1 - Math.exp(-t / tau)))]; });
        const out = [
          <T key="yt" x={2} y={11} a="start" c={ink.muted}>on the capacitor (µV)</T>,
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
