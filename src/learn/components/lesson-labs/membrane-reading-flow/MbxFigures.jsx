import { Canvas, C, Figure, ink, Key, L, R, T, Tc, fixed } from './MbxShared.jsx';
import { EL, THETA, ghkCurrent, nernst } from '../../../data/membrane-model.js';
import { byhand, grid, taus } from '../../../data/membrane-results.js';

/* Drawings of the lesson Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance.
 * Every plotted value is read from membrane-results.js (the saved runs) or computed by
 * membrane-model.js (the arithmetic of byhand.py and finals.py); nothing is typed in here. */

const N37 = byhand.nernst_mammal['37.0'], N20 = byhand.nernst_mammal['20.0'];
const mv = (v, d = 1) => `${fixed(v, d)} mV`;

/* ---------------------------------------------------------------- shared parts */

/** A valve on a pipe: two triangles meeting at (x, y); `open` from 0 to 1 is drawn as a gap. */
function Valve({ x, y, c, open = 1 }) {
  const s = 5;
  return <g>
    <L plain close c={c} fill={ink.fill} sw={1.6} p={[[x - s, y - s], [x, y], [x - s, y + s]]} />
    <L plain close c={c} fill={ink.fill} sw={1.6} p={[[x + s, y - s], [x, y], [x + s, y + s]]} />
    <L plain c={c} sw={1.6} p={[[x, y - s - 4 * open], [x, y - s]]} />
  </g>;
}
/** A battery symbol across a vertical wire at (x, y): long plate on the + side (top). */
function Battery({ x, y, c }) {
  return <g>
    <L plain c={c} sw={2.2} p={[[x - 7, y - 3], [x + 7, y - 3]]} />
    <L plain c={c} sw={2.2} p={[[x - 4, y + 3], [x + 4, y + 3]]} />
  </g>;
}
/** A resistor on a vertical wire, centred at (x, y). */
function Resistor({ x, y, c }) {
  return <R x={x - 4} y={y - 9} w={8} h={18} c={c} fill={ink.fill} sw={1.8} r={1} />;
}

/* ---------------------------------------------------------------- F1: the lock and the circuit */

export function LockFigure() {
  return <Figure id="lock">
    <Canvas label="A canal lock and the membrane circuit it stands for. Top: a chamber in the middle joined by pipes with valves to three basins at fixed levels: a low basin on the left marked potassium, a side basin a little below the chamber's level marked chloride, and a high basin on the right marked sodium. A mark on the chamber wall stands above the water. Bottom: the same as a circuit between inside and outside: a capacitor, and three branches each with a battery and a resistor, for potassium, chloride and sodium." height={262} max={300}>
      {E => {
        const out = [], cx = E / 2, cw = Math.min(70, E * 0.26), top = 18, bottom = 112;
        const lev = v => top + (bottom - top) * (80 - v) / 180;   // +80 mV at the top, -100 at the bottom
        // chamber
        out.push(<T key="ch" x={cx} y={12} c={ink.text} b>chamber = the cell</T>);
        out.push(<L key="cw" plain c={ink.neutral} sw={1.6} p={[[cx - cw / 2, top], [cx - cw / 2, bottom], [cx + cw / 2, bottom], [cx + cw / 2, top]]} />);
        out.push(<L key="water" plain close c="none" sw={0} fill={ink.neutral} o={0.16} p={[[cx - cw / 2 + 1, lev(EL) + 0.5], [cx + cw / 2 - 1, lev(EL) + 0.5], [cx + cw / 2 - 1, bottom - 1], [cx - cw / 2 + 1, bottom - 1]]} />);
        out.push(<L key="lvl" plain c={ink.text} sw={1.6} p={[[cx - cw / 2, lev(EL)], [cx + cw / 2, lev(EL)]]} />);
        out.push(<T key="lvlt" x={cx} y={lev(EL) + 14} c={ink.text}>level = V</T>);
        out.push(<L key="mark" plain c={ink.warn} sw={1.6} dash="4 3" p={[[cx - cw / 2, lev(THETA)], [cx + cw / 2, lev(THETA)]]} />);
        out.push(<T key="markt" x={cx} y={lev(THETA) - 5} c={ink.warn}>the mark</T>);
        // basins: K low left, Cl side basin left-high, Na high right
        const bw = Math.min(48, E * 0.17);
        const basin = (key, x, v, c, name) => {
          const y = lev(v);
          out.push(<R key={key} x={x} y={y - 4} w={bw} h={12} c={c} fill={c} o={0.28} sw={1.4} r={1} />);
          out.push(<T key={`${key}t`} x={x + bw / 2} y={y - 8} c={c}>{name}</T>);
          return y;
        };
        const yK = basin('k', 4, N37.K, ink.K, 'K basin');
        const yCl = basin('cl', E - 4 - bw, N37.Cl, ink.Cl, 'Cl basin');
        const yNa = basin('na', E - 4 - bw, N37.Na, ink.Na, 'Na basin');
        // pipes with valves, from each basin's floor to the chamber wall
        const pipe = (key, x1, y1, side, yb, c) => {
          const xe = side < 0 ? cx - cw / 2 : cx + cw / 2;
          out.push(<L key={key} plain c={c} sw={2} p={[[x1, y1 + 8], [x1, yb], [xe, yb]]} />);
          out.push(<Valve key={`${key}v`} x={(x1 + xe) / 2} y={yb} c={c} />);
        };
        pipe('pk', 4 + bw / 2, yK, -1, bottom - 6, ink.K);
        pipe('pcl', E - 4 - bw / 2, yCl, 1, bottom - 6, ink.Cl);
        pipe('pna', E - 4 - bw - 6, yNa, 1, lev(-20), ink.Na);
        out.push(<T key="valves" x={cx} y={bottom + 13} c={ink.muted}>valves = conductances</T>);
        // circuit
        const y0 = 150, y1 = 240, xs = [E * 0.12, E * 0.34, E * 0.56, E * 0.78];
        out.push(<T key="in" x={4} y={y0 - 6} a="start" c={ink.neutral}>inside</T>);
        out.push(<T key="out" x={4} y={y1 + 14} a="start" c={ink.neutral}>outside</T>);
        out.push(<L key="rail1" plain c={ink.neutral} sw={1.6} p={[[xs[0], y0], [xs[3], y0]]} />);
        out.push(<L key="rail2" plain c={ink.neutral} sw={1.6} p={[[xs[0], y1], [xs[3], y1]]} />);
        // capacitor
        out.push(<L key="cwire" plain c={ink.neutral} sw={1.6} p={[[xs[0], y0], [xs[0], y1]]} />);
        out.push(<R key="cgap" x={xs[0] - 9} y={(y0 + y1) / 2 - 3} w={18} h={6} c="none" fill={ink.ground} sw={0} r={0} />);
        out.push(<L key="cp1" plain c={ink.neutral} sw={2.4} p={[[xs[0] - 9, (y0 + y1) / 2 - 3], [xs[0] + 9, (y0 + y1) / 2 - 3]]} />);
        out.push(<L key="cp2" plain c={ink.neutral} sw={2.4} p={[[xs[0] - 9, (y0 + y1) / 2 + 3], [xs[0] + 9, (y0 + y1) / 2 + 3]]} />);
        out.push(<T key="ct" x={xs[0] + 12} y={(y0 + y1) / 2 + 4} a="start" c={ink.neutral}>C</T>);
        [['K', ink.K, xs[1]], ['Cl', ink.Cl, xs[2]], ['Na', ink.Na, xs[3]]].forEach(([n, c, x]) => {
          out.push(<L key={`w${n}`} plain c={c} sw={1.6} p={[[x, y0], [x, y1]]} />);
          out.push(<Resistor key={`r${n}`} x={x} y={y0 + 22} c={c} />);
          out.push(<R key={`bg${n}`} x={x - 8} y={y0 + 54} w={16} h={8} c="none" fill={ink.ground} sw={0} r={0} />);
          out.push(<Battery key={`b${n}`} x={x} y={y0 + 58} c={c} />);
          out.push(<T key={`gt${n}`} x={x + 7} y={y0 + 26} a="start" c={c}>{`g ${n}`}</T>);
          out.push(<T key={`et${n}`} x={x + 10} y={y0 + 62} a="start" c={c}>{`E ${n}`}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F2: the Nernst balance */

export function BalanceFigure() {
  const s = byhand.sphere, ch = s.charge['65.0'];
  return <Figure id="balance">
    <Canvas label={`A membrane open only to potassium. Inside, on the left, potassium is crowded; outside, on the right, it is sparse. An arrow pointing out is labelled diffusion; an arrow pointing in is labelled electric pull. A thin layer of negative charge lines the inside face and a thin layer of positive charge the outside face. At minus 65 millivolts the layer holds ${(ch.ions / 1e6).toFixed(2)} million ions out of ${(s.K_ions_inside / 1e9).toFixed(0)} billion potassium ions inside.`} height={158} max={300}>
      {E => {
        const out = [], mx = E / 2, top = 16, bot = 118;
        out.push(<T key="in" x={mx / 2} y={11} c={ink.text} b>inside</T>);
        out.push(<T key="out" x={mx + mx / 2} y={11} c={ink.text} b>outside</T>);
        out.push(<R key="mem" x={mx - 5} y={top} w={10} h={bot - top} c={ink.neutral} fill={ink.neutral} o={0.25} sw={1.4} r={1} />);
        // ions: K+ dense left, sparse right (positions fixed, not random)
        const dot = (key, x, y) => out.push(<C key={key} x={x} y={y} r={2.6} c={ink.K} fill={ink.K} sw={1} />);
        for (let i = 0; i < 6; i += 1) for (let j = 0; j < 4; j += 1) dot(`a${i}${j}`, 12 + i * (mx - 30) / 6, 30 + j * 16);
        [[0.2, 34], [0.55, 62], [0.8, 46]].forEach(([f, y], i) => dot(`b${i}`, mx + 18 + f * (mx - 36), y));
        // charge films
        for (let k = 0; k < 5; k += 1) {
          out.push(<T key={`m${k}`} x={mx - 10} y={top + 12 + k * 14} c={ink.neutral}>−</T>);
          out.push(<T key={`p${k}`} x={mx + 10} y={top + 12 + k * 14} c={ink.neutral}>+</T>);
        }
        out.push(<L key="diff" c={ink.K} sw={2} p={[[mx - 34, 100], [mx + 34, 100]]} />);
        out.push(<T key="difft" x={mx + 38} y={104} a="start" c={ink.K}>diffusion</T>);
        out.push(<L key="pull" c={ink.neutral} sw={2} p={[[mx + 34, 112], [mx - 34, 112]]} />);
        out.push(<T key="pullt" x={mx - 38} y={116} a="end" c={ink.neutral}>electric pull</T>);
        out.push(<T key="cnt" x={E / 2} y={136} c={ink.muted}>{`charge film: ${(ch.ions / 1e6).toFixed(2)} million ions`}</T>);
        out.push(<T key="cnt2" x={E / 2} y={149} c={ink.muted}>{`potassium inside: ${(s.K_ions_inside / 1e9).toFixed(0)} billion`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F3: the voltage ruler at two temperatures */

export function RulerFigure() {
  const lo = -95, hi = -45;
  const items = c => [['K', ink.K, c.K], ['Cl', ink.Cl, c.Cl]];
  return <Figure id="ruler">
    <Canvas label={`Two vertical millivolt scales from minus 95 to minus 45, one at 20 degrees Celsius and one at 37. At 20 degrees E K is ${mv(N20.K)} and E Cl ${mv(N20.Cl)}; at 37 degrees E K is ${mv(N37.K)} and E Cl ${mv(N37.Cl)}. Rest at minus 65 and the mark at minus 50 are dashed lines across both. E Na lies far above the scale: ${mv(N20.Na)} at 20 degrees and ${mv(N37.Na)} at 37.`} height={204} max={300}>
      {E => {
        const out = [], top = 44, bot = 176, y = v => top + (bot - top) * (hi - v) / (hi - lo);
        const cols = [[E * 0.2, '20 °C', N20], [E * 0.62, '37 °C', N37]];
        out.push(<T key="na" x={E / 2} y={10} c={ink.Na}>E Na lies far above this scale:</T>);
        out.push(<T key="na2" x={E / 2} y={22} c={ink.Na}>{`+${fixed(N20.Na, 1)} at 20 °C, +${fixed(N37.Na, 1)} at 37 °C`}</T>);
        [[EL, 'rest'], [THETA, 'mark']].forEach(([v, name]) => {
          out.push(<L key={name} plain c={name === 'mark' ? ink.warn : ink.neutral} sw={1.2} dash="4 3" p={[[4, y(v)], [E - 60, y(v)]]} />);
          out.push(<T key={`${name}t`} x={E - 57} y={y(v) + 4} a="start" c={name === 'mark' ? ink.warn : ink.neutral}>{`${name} ${fixed(v, 0)}`}</T>);
        });
        cols.forEach(([x, name, c]) => {
          out.push(<T key={`h${name}`} x={x} y={top - 8} c={ink.text} b>{name}</T>);
          out.push(<L key={`ax${name}`} plain c={ink.axis} sw={1.4} p={[[x, top], [x, bot]]} />);
          items(c).forEach(([ion, col, v]) => {
            out.push(<L key={`t${name}${ion}`} plain c={col} sw={2.4} p={[[x - 5, y(v)], [x + 5, y(v)]]} />);
            out.push(<T key={`l${name}${ion}`} x={x + 8} y={y(v) + 4} a="start" c={col}>{`E ${ion} ${fixed(v, 1)}`}</T>);
          });
        });
        out.push(<T key="scale" x={E / 2} y={bot + 16} c={ink.axis}>{`both scales ${fixed(lo, 0)} to ${fixed(hi, 0)} mV`}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- F4: straight lines against GHK currents */

export function CurrentFigure() {
  const conc = { K: [5, 140, 1], Na: [145, 10, 1] };
  const vmin = -100, vmax = 80;
  const curves = Object.entries(conc).map(([ion, [o, i, z]]) => {
    const e = nernst(o, i, z, 37), chord65 = ghkCurrent(EL, o, i, z, 37) / (EL - e);
    const ghk = v => ghkCurrent(v, o, i, z, 37) / chord65;   // scaled so both agree in slope at -65 mV
    return { ion, e, ghk, lin: v => v - e };
  });
  const ys = curves.flatMap(c => [c.ghk(vmin), c.ghk(vmax), c.lin(vmin), c.lin(vmax)]);
  const ylo = Math.min(...ys), yhi = Math.max(...ys);
  return <Figure id="currents">
    <Canvas label="Current against membrane voltage for potassium and for sodium, from minus 100 to plus 80 millivolts. Each ion has a straight line and a curved GHK line; both cross zero at the ion's reversal potential and have the same slope at minus 65 millivolts. Away from minus 65 they part: the potassium curve bends upward at positive voltages, the sodium curve flattens." height={206} max={300}>
      {E => {
        const out = [], left = 6, right = E - 6, top = 10, bot = 160;
        const x = v => left + (right - left) * (v - vmin) / (vmax - vmin), y = i => bot - (bot - top) * (i - ylo) / (yhi - ylo);
        out.push(<L key="zero" plain c={ink.axis} sw={1.2} p={[[left, y(0)], [right, y(0)]]} />);
        out.push(<L key="r65" plain c={ink.axis} sw={1} dash="2 3" p={[[x(EL), top], [x(EL), bot]]} />);
        curves.forEach(({ ion, ghk, lin }) => {
          const col = ink[ion], pts = f => Array.from({ length: 61 }, (_, k) => vmin + k * (vmax - vmin) / 60).map(v => [x(v), y(f(v))]);
          out.push(<L key={`l${ion}`} plain c={col} sw={1.6} dash="5 3" p={pts(lin)} />);
          out.push(<L key={`g${ion}`} plain c={col} sw={2.2} p={pts(ghk)} />);
        });
        out.push(<T key="xl" x={E / 2} y={bot + 26} c={ink.muted}>voltage, −100 to +80 mV</T>);
        out.push(<T key="yl" x={E / 2} y={bot + 40} c={ink.muted}>up: outward current</T>);
        out.push(<Tc key="x65" x={x(EL)} y={bot + 12} c={ink.axis} lo={2} hi={E - 2}>−65</Tc>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'potassium, GHK', c: ink.K, line: true }, { name: 'potassium, straight line', c: ink.K, line: true, dash: '5 3' }, { name: 'sodium, GHK', c: ink.Na, line: true }, { name: 'sodium, straight line', c: ink.Na, line: true, dash: '5 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- F5: charging, with and without a shunt */

export function ChargingFigure() {
  // A small steady current switched on at 0 into the 10 ms membrane, alone and with a shunt equal to the leak.
  const tau = 10, rise = 4; // mV of steady rise without the shunt [choice]
  const curves = [[tau, rise, ink.neutral, 'leak only'], [tau / 2, rise / 2, ink.Cl, 'leak + equal shunt']];
  return <Figure id="charging">
    <Canvas label={`Voltage above rest against time after a small steady current is switched on. With the leak alone the voltage rises towards ${rise} millivolts with a time constant of ${tau} milliseconds. With a shunt equal to the leak added, it rises towards ${rise / 2} millivolts with a time constant of ${tau / 2} milliseconds: half as high, twice as fast.`} height={150} max={300}>
      {E => {
        const out = [], left = 6, right = E - 70, top = 10, bot = 120, tmax = 40;
        const x = t => left + (right - left) * t / tmax, y = v => bot - (bot - top) * v / (rise * 1.1);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, bot], [right, bot]]} />);
        curves.forEach(([t0, a, c, name], i) => {
          const pts = Array.from({ length: 81 }, (_, k) => k * tmax / 80).map(t => [x(t), y(a * (1 - Math.exp(-t / t0)))]);
          out.push(<L key={`c${i}`} plain c={c} sw={2.2} p={pts} />);
          out.push(<T key={`n${i}`} x={right + 4} y={y(a) + 4} a="start" c={c}>{`${fixed(a, 0)} mV`}</T>);
          out.push(<L key={`tau${i}`} plain c={c} sw={1} dash="2 3" p={[[x(t0), bot], [x(t0), y(a * (1 - Math.exp(-1)))]]} />);
        });
        out.push(<Tc key="t5" x={x(tau / 2)} y={bot + 12} c={ink.Cl} lo={2} hi={E - 2}>5</Tc>);
        out.push(<Tc key="t10" x={x(tau)} y={bot + 12} c={ink.neutral} lo={2} hi={E - 2}>10</Tc>);
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 26} c={ink.muted}>ms after switching on</T>);
        return out;
      }}
    </Canvas>
    <Key items={curves.map(([, , c, name]) => ({ name, c, line: true }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- F6: the map */

const STRENGTH = 1.4;
export const mapCell = (iE, iO, tau = '10') => taus[tau].effect[(iE * grid.strength_gL.length + grid.strength_gL.indexOf(STRENGTH)) * grid.onset_ms.length + iO];

export function MapDrawing({ highlight = null, label }) {
  const Es = grid.E_mV, Os = grid.onset_ms, bd = taus['10'].boundary_by_onset;
  const dE = Es[1] - Es[0], dO = Os[1] - Os[0];
  const shade = e => {
    if (Math.abs(e) < 0.02) return [ink.muted, 0.15];
    const k = Math.min(1, Math.abs(e) / 0.6);
    return [e > 0 ? ink.hinder : ink.help, 0.18 + 0.62 * k];
  };
  return <Canvas label={label} height={E => Math.min(230, 0.75 * E) + 40} max={300}>
    {E => {
      const out = [], left = 34, right = E - 6, top = 6, bot = top + Math.min(230, 0.75 * E) - 10;
      const x = o => left + (right - left) * (o - (Os[0] - dO / 2)) / (Os.length * dO);
      const y = e => bot - (bot - top) * (e - (Es[0] - dE / 2)) / (Es.length * dE);
      Es.forEach((e, i) => Os.forEach((o, j) => {
        const [c, op] = shade(mapCell(i, j));
        out.push(<R key={`c${i}-${j}`} x={x(o - dO / 2) + 0.3} y={y(e + dE / 2) + 0.3} w={x(o + dO / 2) - x(o - dO / 2) - 0.6} h={y(e - dE / 2) - y(e + dE / 2) - 0.6} c="none" fill={c} o={op} sw={0} r={0} />);
      }));
      out.push(<L key="mark" plain c={ink.warn} sw={1.6} dash="5 3" p={[[x(Os[0] - dO / 2), y(THETA)], [x(Os[Os.length - 1] + dO / 2), y(THETA)]]} />);
      out.push(<L key="rest" plain c={ink.neutral} sw={1.6} dash="5 3" p={[[x(Os[0] - dO / 2), y(EL)], [x(Os[Os.length - 1] + dO / 2), y(EL)]]} />);
      out.push(<L key="bd" plain c={ink.text} sw={2.4} p={bd.onset_ms.map((o, k) => [x(o), y(bd.linear[k])])} />);
      if (highlight) {
        const [i, j] = highlight;
        out.push(<R key="hl" x={x(Os[j] - dO / 2)} y={y(Es[i] + dE / 2)} w={x(Os[j] + dO / 2) - x(Os[j] - dO / 2)} h={y(Es[i] - dE / 2) - y(Es[i] + dE / 2)} c={ink.text} sw={2} r={0} />);
      }
      [-80, -65, -50, -40].forEach(v => out.push(<T key={`ye${v}`} x={left - 4} y={y(v) + 4} a="end" c={ink.axis}>{fixed(v, 0)}</T>));
      [-35, -20, -5].forEach(v => out.push(<Tc key={`xo${v}`} x={x(v)} y={bot + 13} c={ink.axis} lo={left} hi={E - 2}>{fixed(v, 0)}</Tc>));
      out.push(<T key="xl" x={E / 2} y={bot + 28} c={ink.muted}>opening’s onset, ms; input at 0</T>);
      return out;
    }}
  </Canvas>;
}

export const MAP_KEY = [
  { name: 'true boundary (where the effect changes sign)', c: ink.text, line: true },
  { name: 'the mark rule: E against −50 mV', c: ink.warn, line: true, dash: '5 3' },
  { name: 'the rest test: E against −65 mV', c: ink.neutral, line: true, dash: '5 3' },
  { name: 'hinders (deeper = more)', c: ink.hinder, shape: 'square' },
  { name: 'helps (deeper = more)', c: ink.help, shape: 'square' },
];

export function MapFigure() {
  return <Figure id="map">
    <MapDrawing label="A map of the opening's effect. Across: when the opening starts, from 37.5 milliseconds before the input to 2.5 after. Up: the opening's reversal potential, from about minus 84 to minus 36 millivolts. Steel cells: the opening makes the mark harder to reach; orange cells: easier. A solid white line, the true boundary, runs from about minus 61 millivolts at the left to about minus 50 at the right. A dashed red line at minus 50 is the mark rule, a dashed grey line at minus 65 the rest test." />
    <Key items={MAP_KEY} />
  </Figure>;
}
