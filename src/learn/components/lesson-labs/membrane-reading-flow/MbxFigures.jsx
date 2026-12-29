import { Canvas, C, Figure, ink, Key, L, R, T, Tc, Units, fixed } from './MbxShared.jsx';
import { place } from '../anatomy/geom.js';
import { Neuron, neuronPoint } from '../anatomy/Neuron.jsx';
import { Synapse } from '../anatomy/Synapse.jsx';
import { MembranePatch } from '../anatomy/MembranePatch.jsx';
import { IonChannel } from '../anatomy/IonChannel.jsx';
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
    <Canvas label={`A membrane open only to potassium: a lipid bilayer, drawn upright as its head groups and tails, with two separate potassium channels through it, the diffusion arrow passing through the pore of one and the electric-pull arrow through the other. Inside, on the left, potassium is crowded; outside, on the right, it is sparse. An arrow pointing out is labelled diffusion; an arrow pointing in is labelled electric pull. A thin layer of negative charge lines the inside face and a thin layer of positive charge the outside face. At minus 65 millivolts the layer holds ${(ch.ions / 1e6).toFixed(2)} million ions out of ${(s.K_ions_inside / 1e9).toFixed(0)} billion potassium ions inside.`} height={172} max={300}>
      {E => {
        const out = [], mx = E / 2, top = 16, bot = 118;
        out.push(<T key="in" x={mx / 2} y={11} c={ink.text} b>inside</T>);
        out.push(<T key="out" x={mx + mx / 2} y={11} c={ink.text} b>outside</T>);
        // the bilayer, upright, with two open potassium channels where the arrows cross
        // two separate open K⁺ channels, each pore on one of the two arrows
        out.push(<Units key="mem">
          <MembranePatch at={{ x: mx, y: top, rotate: 90, scale: 1.6 }} width={(bot + 18 - top) / 1.6} solutions={false} proteins={[90, 124].map(y => ({ x: (y - top) / 1.6, kind: 'channel', state: 'open' }))} />
          {[90, 124].map(y => <IonChannel key={y} at={{ x: mx, y, rotate: 90, scale: 1.6 }} stroke={ink.K} />)}
        </Units>);
        // ions: K+ dense left, sparse right (positions fixed, not random)
        const dot = (key, x, y) => out.push(<C key={key} x={x} y={y} r={2.6} c={ink.K} fill={ink.K} sw={1} />);
        for (let i = 0; i < 6; i += 1) for (let j = 0; j < 4; j += 1) dot(`a${i}${j}`, 12 + i * (mx - 30) / 6, 30 + j * 16);
        [[0.2, 34], [0.55, 62], [0.8, 46]].forEach(([f, y], i) => dot(`b${i}`, mx + 18 + f * (mx - 36), y));
        // charge films
        for (let k = 0; k < 5; k += 1) {
          out.push(<T key={`m${k}`} x={mx - 14} y={top + 12 + k * 14} c={ink.neutral}>−</T>);
          out.push(<T key={`p${k}`} x={mx + 14} y={top + 12 + k * 14} c={ink.neutral}>+</T>);
        }
        out.push(<L key="diff" c={ink.K} sw={2} p={[[mx - 34, 90], [mx + 34, 90]]} />);
        out.push(<T key="difft" x={mx + 38} y={94} a="start" c={ink.K}>diffusion</T>);
        out.push(<L key="pull" c={ink.neutral} sw={2} p={[[mx + 34, 124], [mx - 34, 124]]} />);
        out.push(<T key="pullt" x={mx - 38} y={128} a="end" c={ink.neutral}>electric pull</T>);
        out.push(<T key="cnt" x={E / 2} y={150} c={ink.muted}>{`charge film: ${(ch.ions / 1e6).toFixed(2)} million ions`}</T>);
        out.push(<T key="cnt2" x={E / 2} y={163} c={ink.muted}>{`potassium inside: ${(s.K_ions_inside / 1e9).toFixed(0)} billion`}</T>);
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

/* ---------------------------------------------------------------- F7: one channel, two places */

/** A ring drawn as a path, so that the layout checks treat it as a stroke and not as a box. */
const ring = (x, y, r, n = 48) => Array.from({ length: n + 1 }, (_, k) => [x + r * Math.cos(2 * Math.PI * k / n), y + r * Math.sin(2 * Math.PI * k / n)]);

/* The neuron of sections 1 and 8, drawn with the anatomy kit: a cell body with tapering dendrites
 * (none straight up, where the arrow comes in), an axon running right and a presynaptic bouton on a
 * dendritic spine of the next cell (the kit's Synapse, turned so its axon comes from the left). */
const DEND9 = [[-150, 24, 2.2, 2], [-125, 22, 2.0, 1], [-55, 14, 1.6, 0], [160, 22, 2.0, 1], [125, 18, 2.1, 1], [85, 11, 1.7, 0]];
/** A point a fraction t along dendrite trunk i of the kit's Neuron (the same arithmetic as Neuron.jsx). */
function trunkAt(i, t, at, axon = 0) {
  const r = d => d * Math.PI / 180, a = DEND9[i][0] + axon - 10, bend = (((i + 2) * 37) % 11 - 5) * 1.6;
  const x = 6.2 * Math.cos(r(a)) + t * DEND9[i][1] * Math.cos(r(a + bend * 1.6 * t)), y = 6.2 * Math.sin(r(a)) + t * DEND9[i][1] * Math.sin(r(a + bend * 1.6 * t));
  return [at.x + x * at.scale, at.y + y * at.scale];
}
/** Draws the cell: soma at `cell`, the bouton's middle at bx; returns the landmarks used for labels. */
function cellParts(cell, bx, k) {
  const syn = { x: bx + 18 * k, y: cell.y, scale: k, rotate: -90 };
  const start = place([0, -52], syn), length = (start[0] - cell.x) / cell.scale - 9 + 0.5;
  return {
    el: <g>
      <Synapse at={syn} receptors={false} />
      <Neuron at={cell} axon={0} length={length} myelin={false} terminals={false} dendrites={DEND9} />
    </g>,
    somaTop: neuronPoint('edge', cell, { angle: -90 }),
    boutonTop: place([20.5, -18], syn), bouton: place([0, -18], syn),
  };
}

/** The same light-gated chloride channel at the soma and at a presynaptic terminal, with opposite effects. */
export function TwoPlacesFigure() {
  return <Figure id="two-places">
    <Canvas label="A schematic neuron, not to scale: cell body on the left with branching dendrites, axon running right and swelling into a presynaptic terminal, a bouton full of vesicles facing a spine of the next cell. The same light-gated chloride channel sits in the membrane at both places, on top of the cell body and on top of the bouton. At the cell body chloride's reversal potential lies below the voltage there, so chloride flows in and the voltage is pulled down: the soma is inhibited. At the terminal chloride's reversal potential lies above the voltage there, so chloride flows out and the voltage is pulled up: the terminal is depolarized." height={192} max={300}>
      {E => {
        const out = [], cy = 70, cx = Math.max(58, E * 0.22), tx = E - 40, cell = { x: cx, y: cy, scale: 1.55 };
        out.push(<T key="top" x={E / 2} y={12} c={ink.text} b>light opens the same Cl⁻ channel</T>);
        const parts = cellParts(cell, tx, 0.5), st = parts.somaTop, bt = parts.boutonTop;
        out.push(<Units key="cell">{parts.el}</Units>);
        // the channel at both places, and which way chloride goes
        out.push(<R key="chs" x={st[0] - 3} y={st[1] - 3} w={6} h={6} c={ink.Cl} fill={ink.Cl} sw={1} r={1} />);
        out.push(<R key="cht" x={bt[0] - 3} y={bt[1] - 3} w={6} h={6} c={ink.Cl} fill={ink.Cl} sw={1} r={1} />);
        out.push(<L key="ins" c={ink.Cl} sw={2} p={[[st[0], st[1] - 34], [st[0], st[1] + 6]]} />);
        out.push(<T key="inst" x={st[0] + 6} y={st[1] - 22} a="start" c={ink.Cl}>Cl⁻ in</T>);
        out.push(<L key="outt" c={ink.Cl} sw={2} p={[[bt[0], bt[1] + 6], [bt[0], bt[1] - 34]]} />);
        out.push(<T key="outtt" x={bt[0] - 6} y={bt[1] - 18} a="end" c={ink.Cl}>Cl⁻ out</T>);
        // what follows at each place
        const col = (x, rows, lo, hi) => rows.forEach(([text, c, b], i) => out.push(<Tc key={`${x}${i}`} x={x} y={cy + 56 + 13 * i} c={c} b={b} lo={lo} hi={hi}>{text}</Tc>));
        col(cx, [['soma', ink.text, true], ['E Cl below V', ink.Cl], ['V pulled down', ink.neutral], ['inhibited', ink.neutral, true]], 2, E / 2 - 2);
        col(parts.bouton[0], [['terminal', ink.text, true], ['E Cl above V', ink.Cl], ['V pulled up', ink.neutral], ['depolarized', ink.neutral, true]], E / 2 + 2, E - 2);
        out.push(<T key="sch" x={2} y={cy + 116} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Notice that the channel is the same in both columns; only the comparison on the second line differs. V is the voltage that part of the cell would otherwise have. The drawing shows only the signs: the paper gives no concentrations for the two places, so none is drawn. The effects are those Messier and colleagues report [source: <a href="#ref-messier">Messier et al. 2018</a>]; why the two places differ is what sections 1 to 6 build up.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F8: a patch of membrane with three ions and the pump */

/** Inside and outside concentrations as bars to scale, a channel per ion, and the pump's exchange. */
export function PatchFigure() {
  const ions = [['K⁺', ink.K, 140, 5], ['Na⁺', ink.Na, 10, 145], ['Cl⁻', ink.Cl, 7, 120]];
  return <Figure id="patch">
    <Canvas label="A schematic patch of membrane, inside on the left and outside on the right: a lipid bilayer, drawn as its two rows of head groups with their fatty tails, standing upright, with concentrations drawn as bars to scale. Potassium: 140 millimolar inside, 5 outside. Sodium: 10 inside, 145 outside. Chloride, our choice: 7 inside, 120 outside. Each ion has its own channel, a protein with a water-filled pore spanning the bilayer, with that ion in the pore. Below, the pump, a larger protein in the bilayer: three sodium ions out and two potassium ions in for each ATP." height={188} max={300}>
      {E => {
        const out = [], mx = E / 2, w = c => (mx - 52) * c / 145;
        out.push(<T key="in" x={mx / 2} y={12} c={ink.text} b>inside</T>);
        out.push(<T key="out" x={mx + mx / 2} y={12} c={ink.text} b>outside</T>);
        ions.forEach(([name, c, ci, co], i) => {
          const y = 38 + 28 * i;
          out.push(<T key={`n${i}`} x={2} y={y + 4} a="start" c={c} b>{name}</T>);
          out.push(<R key={`bi${i}`} x={mx - 8 - w(ci)} y={y - 4} w={w(ci)} h={8} c={c} fill={c} o={0.35} sw={1.2} r={1} />);
          out.push(<R key={`bo${i}`} x={mx + 8} y={y - 4} w={w(co)} h={8} c={c} fill={c} o={0.35} sw={1.2} r={1} />);
          out.push(<T key={`ti${i}`} x={mx - 12 - w(ci)} y={y + 4} a="end" c={c}>{String(ci)}</T>);
          out.push(<T key={`to${i}`} x={mx + 12 + w(co)} y={y + 4} a="start" c={c}>{String(co)}</T>);
        });
        // the membrane: a lipid bilayer turned upright (outside to the right), a channel at each row, the pump below
        const mk = 1.6, prot = [...ions.map((_, i) => ({ x: (38 + 28 * i - 20) / mk, kind: 'channel', state: 'open' })), { x: (134 - 20) / mk, kind: 'pump' }];
        out.push(<Units key="mem"><MembranePatch at={{ x: mx, y: 20, rotate: 90, scale: mk }} width={130 / mk} solutions={false} proteins={prot} /></Units>);
        // each ion in its own channel's pore
        ions.forEach(([, c], i) => out.push(<C key={`ip${i}`} x={mx} y={38 + 28 * i} r={1.8} c={c} fill={c} sw={0.8} />));
        out.push(<T key="unit" x={mx + 12} y={124} a="start" c={ink.muted}>mM</T>);
        // the pump
        const py = 134;
        out.push(<L key="pna" c={ink.Na} sw={2} p={[[mx - 32, py - 4], [mx + 32, py - 4]]} />);
        out.push(<L key="pk" c={ink.K} sw={2} p={[[mx + 32, py + 4], [mx - 32, py + 4]]} />);
        out.push(<T key="pnat" x={mx + 36} y={py} a="start" c={ink.Na}>3 Na⁺ out</T>);
        out.push(<T key="pkt" x={mx - 36} y={py + 8} a="end" c={ink.K}>2 K⁺ in</T>);
        out.push(<T key="atp" x={mx} y={164} c={ink.text}>pump: 1 ATP per cycle</T>);
        out.push(<T key="sch" x={2} y={180} a="start" c={ink.muted}>schematic membrane; bars to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Notice that every ion is out of balance: each bar is long on one side and short on the other. Concentrations in mM. Sodium and potassium are the textbook’s values for a mammalian neuron [source: <a href="#ref-gerstner">Gerstner et al.</a>]; chloride’s are our choice, explained in section 2 [choice]. The pump exchanges three sodium ions for two potassium ions per ATP [source: <a href="#ref-forrest">Forrest 2014</a>]. The membrane is drawn about 4 nm thick against bars in mM, so its thickness is not to the bars' scale; ions are drawn larger than they are.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F9: driving forces on one voltage axis */

/** For each ion an arrow from its reversal potential to V = rest: length is the driving force, rightward is outward. */
export function DriveFigure() {
  const vmin = -100, vmax = 80;
  const rows = [['K', N37.K, 34], ['Cl', N37.Cl, 70], ['Na', N37.Na, 106]];
  const df = e => EL - e, word = e => (df(e) > 0 ? 'outward' : 'inward');
  return <Figure id="drive">
    <Canvas label={`One voltage axis from minus 100 to plus 80 millivolts at 37 degrees Celsius, with the resting voltage V at minus 65 marked. For each ion an arrow starts at V and points at its reversal potential, the way the open channel pulls the voltage; the arrow's length is the size of the driving force V minus E. Potassium: towards ${mv(N37.K)}, driving force ${fixed(df(N37.K), 1)} millivolts, pointing left, an outward current that pulls V down. Chloride: towards ${mv(N37.Cl)}, ${fixed(df(N37.Cl), 1)} millivolts, pointing left, an outward current carried by chloride ions moving in. Sodium: towards ${mv(N37.Na)}, ${fixed(df(N37.Na), 1)} millivolts, pointing right, an inward current that pulls V up. Rest sits between them as their weighted average.`} height={226} max={300}>
      {E => {
        const out = [], left = 10, right = E - 10, ax = 146, x = v => left + (right - left) * (v - vmin) / (vmax - vmin), xv = x(EL);
        out.push(<Tc key="vt" x={xv} y={12} c={ink.text} b lo={2} hi={E - 2}>{`V = ${fixed(EL, 0)} mV`}</Tc>);
        out.push(<L key="vl" plain c={ink.text} sw={1} dash="3 3" p={[[xv, 18], [xv, ax]]} />);
        rows.forEach(([ion, e, y]) => {
          const c = ink[ion], d = df(e);
          out.push(<T key={`l${ion}`} x={xv + 6} y={y - 8} a="start" c={c}>{`${ion}: ${d > 0 ? '+' : ''}${fixed(d, 1)} mV, ${word(e)}`}</T>);
          out.push(<C key={`e${ion}`} x={x(e)} y={y} r={2.6} c={c} fill={c} sw={1} />);
          out.push(<L key={`a${ion}`} c={c} sw={2.2} p={[[xv, y], [x(e) + (e < EL ? 3 : -3), y]]} />);
          out.push(<Tc key={`n${ion}`} x={x(e)} y={y + 14} c={c} lo={2} hi={E - 2}>{`E ${ion}`}</Tc>);
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ax], [right, ax]]} />);
        [-100, -50, 0, 50].forEach(v => {
          out.push(<L key={`k${v}`} plain c={ink.axis} sw={1.2} p={[[x(v), ax], [x(v), ax + 4]]} />);
          out.push(<Tc key={`kt${v}`} x={x(v)} y={ax + 16} c={ink.axis} lo={2} hi={E - 2}>{v > 0 ? `+${v}` : fixed(v, 0)}</Tc>);
        });
        out.push(<T key="axt" x={E / 2} y={ax + 30} c={ink.muted}>membrane voltage (mV)</T>);
        out.push(<T key="dir" x={E / 2} y={ax + 44} c={ink.muted}>arrow to the left: outward current,</T>);
        out.push(<T key="dir2" x={E / 2} y={ax + 57} c={ink.muted}>pulls V down</T>);
        out.push(<T key="w" x={E / 2} y={ax + 74} c={ink.text}>V: a weighted average of the three E</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Notice that sodium’s arrow is the longest and the only one pointing right, up the axis. Each arrow starts at the resting voltage and points at the ion’s reversal potential, the way that open channel pulls V; its length is the size of the driving force V − E, and an arrow to the left means V − E is positive, an outward current. Values at 37 °C on the textbook’s sodium and potassium concentrations and our chosen chloride ones [ours]. Chloride’s outward current is carried by chloride ions moving in.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F10: how few ions charge the membrane */

/** The sphere of section 2 with its film of excess charge on the two faces and potassium filling the inside. */
export function SphereFigure() {
  const s = byhand.sphere, ch = s.charge['65.0'];
  return <Figure id="sphere">
    <Canvas label={`On the left, a real cell drawn small, with a body, branching dendrites and an axon, labelled real cell; on the right the model, a sphere 20 micrometres across, drawn as a circle, which stands for the body alone. Potassium ions fill the inside. A thin film of negative charge lines the inner face of the membrane and a film of positive charge the outer face; the film is drawn far thicker than it is. At minus 65 millivolts the film holds ${(ch.ions / 1e6).toFixed(2)} million ions, against ${(s.K_ions_inside / 1e9).toFixed(0)} billion potassium ions inside: ${(ch.share_of_K * 1e5).toFixed(1)} in every 100 000.`} height={202} max={300}>
      {E => {
        const out = [], cx = E - 58, cy = 66, r = 44;
        out.push(<T key="d" x={E / 2} y={12} c={ink.text} b>a sphere 20 µm across</T>);
        // a real cell beside the model, drawn small
        out.push(<Units key="real"><Neuron at={{ x: 48, y: 70, scale: 1.25 }} axon={115} length={14} myelin={false} /></Units>);
        out.push(<T key="rc" x={48} y={136} c={ink.neutral}>real cell</T>);
        out.push(<T key="rm" x={cx} y={136} c={ink.muted}>the model</T>);
        out.push(<L key="mem" plain close c={ink.neutral} fill={ink.fill} sw={2} p={ring(cx, cy, r, 72)} />);
        for (let i = -4; i <= 4; i += 1) for (let j = -4; j <= 4; j += 1) {
          const x = cx + 8 * i + (j % 2 ? 4 : 0), y = cy + 8 * j;
          if (Math.hypot(x - cx, y - cy) < r - 11) out.push(<C key={`k${i}${j}`} x={x} y={y} r={1.6} c={ink.K} fill={ink.K} sw={0.6} />);
        }
        for (let k = 0; k < 16; k += 1) {
          const a = 2 * Math.PI * k / 16, ux = Math.cos(a), uy = Math.sin(a), pi = [cx + (r - 5) * ux, cy + (r - 5) * uy], po = [cx + (r + 5) * ux, cy + (r + 5) * uy];
          out.push(<L key={`m${k}`} plain c={ink.neutral} sw={1.4} p={[[pi[0] - 2, pi[1]], [pi[0] + 2, pi[1]]]} />);
          out.push(<L key={`p${k}`} plain c={ink.neutral} sw={1.4} p={[[po[0] - 2, po[1]], [po[0] + 2, po[1]]]} />);
          out.push(<L key={`q${k}`} plain c={ink.neutral} sw={1.4} p={[[po[0], po[1] - 2], [po[0], po[1] + 2]]} />);
        }
        out.push(<T key="f" x={E / 2} y={156} c={ink.neutral}>{`film of charge: ${(ch.ions / 1e6).toFixed(2)} million ions`}</T>);
        out.push(<T key="k" x={E / 2} y={169} c={ink.K}>{`K⁺ inside: ${(s.K_ions_inside / 1e9).toFixed(0)} billion`}</T>);
        out.push(<T key="r" x={E / 2} y={182} c={ink.text}>{`${(ch.share_of_K * 1e5).toFixed(1)} in every 100 000`}</T>);
        out.push(<T key="sch" x={E / 2} y={196} c={ink.muted}>film drawn far thicker than it is</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Notice that the ions that set the voltage are only a rim on the membrane, while the potassium that powers it fills the inside. The counts are the arithmetic of the paragraph above, at −65 mV [ours]. The sphere models the cell body alone; the real cell beside it, drawn far smaller than the sphere, has much more membrane in its dendrites and axon.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F11 (extra): the simulated trial */

/** The two conductances of one trial of section 7 on a shared time axis: the input at 0 and the opening at two onsets. */
export function TrialFigure() {
  const tmin = -45, tmax = 35, alpha = (t, tau) => (t <= 0 ? 0 : (t / tau) * Math.exp(1 - t / tau));
  const early = grid.onset_ms[0], late = 0;
  return <Figure id="trial">
    <Canvas label={`One simulated trial on a time axis from minus 45 to plus 35 milliseconds. Top row: the excitatory input, a conductance that rises and falls with a time constant of 2 milliseconds, starting at 0. Bottom row: the extra opening, a conductance with a time constant of 10 milliseconds, drawn at two onsets: ${fixed(early, 1)} milliseconds, early, and 0, together with the input. For each case the program finds the smallest input that brings the voltage to the mark at minus 50 millivolts, with and without the opening, and prints the natural log of their ratio.`} height={196} max={300}>
      {E => {
        const out = [], left = 6, right = E - 6, x = t => left + (right - left) * (t - tmin) / (tmax - tmin);
        const curve = (key, y0, h, tau, on, c, dash) => out.push(<L key={key} plain c={c} sw={2} dash={dash} p={Array.from({ length: 161 }, (_, k) => { const t = tmin + (tmax - tmin) * k / 160; return [x(t), y0 - h * alpha(t - on, tau)]; })} />);
        out.push(<T key="h1" x={2} y={12} a="start" c={ink.text}>input: g e, τ 2 ms, E e 0 mV</T>);
        out.push(<L key="b1" plain c={ink.axis} sw={0.8} p={[[left, 62], [right, 62]]} />);
        curve('ge', 62, 36, 2, 0, ink.text);
        out.push(<T key="h2" x={2} y={80} a="start" c={ink.Cl}>opening: g c, τ 10 ms, E c</T>);
        out.push(<L key="b2" plain c={ink.axis} sw={0.8} p={[[left, 130], [right, 130]]} />);
        curve('ce', 130, 36, 10, early, ink.Cl);
        curve('ct', 130, 36, 10, late, ink.Cl, '4 3');
        [[20, 66], [86, 134]].forEach(([a, b], i) => out.push(<L key={`zero${i}`} plain c={ink.text} sw={1} dash="2 3" p={[[x(0), a], [x(0), b]]} />));
        out.push(<Tc key="le" x={x(early)} y={144} c={ink.Cl} lo={2} hi={E - 2}>{`early, ${fixed(early, 1)}`}</Tc>);
        out.push(<Tc key="lt" x={x(late) + 4} y={144} a="start" c={ink.Cl} lo={2} hi={E - 2}>together, 0</Tc>);
        out.push(<T key="ax" x={E / 2} y={160} c={ink.muted}>time from the input (ms)</T>);
        out.push(<T key="q1" x={E / 2} y={176} c={ink.text}>smallest input reaching −50 mV,</T>);
        out.push(<T key="q2" x={E / 2} y={189} c={ink.text}>with and without the opening</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'opening early', line: true, c: ink.Cl }, { name: 'opening together with the input', line: true, c: ink.Cl, dash: '4 3' }]} />
    <p className="mbx-caption-note">Notice that the early opening is past its peak and closing when the input begins, while the coinciding one opens as the input acts. Both are drawn at the same height; strength is a separate setting of the grid. Shapes and time constants are our choices [choice]. The input is drawn in white and the opening in the lavender this page keeps for chloride and the extra opening; neither colour names an ion current here.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- F12: where the channel sits, and when */

/** The somatodendritic targeting fix, and chloride inside falling with age. */
export function PlacesFigure() {
  const e37 = byhand.cl_development['37'], e12 = byhand.cl_development['12'];
  return <Figure id="places">
    <Canvas label={`A schematic neuron, not to scale: a cell body with branching dendrites, an axon running right to a presynaptic bouton on a spine of the next cell. The light-gated chloride channel is kept in the cell body and dendrites, where it inhibits, and kept out of the axon and its terminal, where chloride's reversal potential lies above the voltage and the channel drove release; with the channel kept out, less transmitter is released. Below: chloride inside falls with age, from 37 millimolar at embryonic day 18 to 12 at postnatal day 16, which moves chloride's reversal potential at 37 degrees from ${mv(e37)} to ${mv(e12)} with 120 millimolar outside.`} height={206} max={300}>
      {E => {
        const out = [], cy = 58, cx = Math.max(54, E * 0.2), tx = E - 38, cell = { x: cx, y: cy, scale: 1.15 };
        out.push(<T key="h" x={2} y={12} a="start" c={ink.text} b>where the channel is kept</T>);
        const parts = cellParts(cell, tx, 0.42), st = parts.somaTop, bt = parts.boutonTop;
        out.push(<Units key="cell">{parts.el}</Units>);
        // kept: on three dendrites and on the soma
        [0, 3, 4].forEach(i => { const [x, y] = trunkAt(i, 0.55, cell); out.push(<R key={`dc${i}`} x={x - 2.5} y={y - 2.5} w={5} h={5} c={ink.Cl} fill={ink.Cl} sw={1} r={1} />); });
        out.push(<R key="sc" x={st[0] - 2.5} y={st[1] - 2.5} w={5} h={5} c={ink.Cl} fill={ink.Cl} sw={1} r={1} />);
        // kept out: of the axon and of the terminal
        [[(cx + tx) / 2, cy - 1], [bt[0], bt[1]]].forEach(([x, y], i) => {
          out.push(<L key={`xo${i}`} plain c={ink.Cl} sw={1.2} p={[[x - 3, y - 3], [x + 3, y - 3], [x + 3, y + 3], [x - 3, y + 3], [x - 3, y - 3]]} />);
          out.push(<L key={`xa${i}`} plain c={ink.muted} sw={1.4} p={[[x - 5, y - 5], [x + 5, y + 5]]} />);
          out.push(<L key={`xb${i}`} plain c={ink.muted} sw={1.4} p={[[x - 5, y + 5], [x + 5, y - 5]]} />);
        });
        const col = (x, rows, lo, hi) => rows.forEach(([t, c, b], i) => out.push(<Tc key={`${x}${i}`} x={x} y={108 + 13 * i} c={c} b={b} lo={lo} hi={hi}>{t}</Tc>));
        col(cx, [['soma, dendrites', ink.text, true], ['channel kept here', ink.Cl], ['inhibits', ink.neutral]], 2, E / 2 - 2);
        col(parts.bouton[0], [['axon, terminal', ink.text, true], ['channel kept out', ink.muted], ['less release', ink.neutral]], E / 2 + 2, E - 2);
        out.push(<T key="age" x={2} y={160} a="start" c={ink.text} b>chloride inside falls with age</T>);
        out.push(<T key="age1" x={2} y={174} a="start" c={ink.Cl}>37 mM at E18 → 12 mM at P16</T>);
        out.push(<T key="age2" x={2} y={188} a="start" c={ink.Cl}>{`E Cl: ${mv(e37)} → ${mv(e12)} at 37 °C`}</T>);
        out.push(<T key="sch" x={2} y={202} a="start" c={ink.muted}>schematic, not to scale</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Notice that the fix changes where the channel is, not what it is: the same channel inhibits where it is kept and no longer reaches the part of the cell where it drove release. The targeting result, and that lowering chloride in the axon and terminals reduced the release, are what Messier and colleagues report [source: <a href="#ref-messier">Messier et al. 2018</a>]; the two ages are from Hui and colleagues, species not stated in the part we read [source: <a href="#ref-hui">Hui et al. 2022</a>]; the reversal potentials use our chosen 120 mM outside [ours].</p>
  </Figure>;
}
