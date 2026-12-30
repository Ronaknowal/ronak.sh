import { useId } from 'react';
import { Canvas, C, Figure, ink, Key, L, R, T, Tc, Units } from './NtiShared.jsx';
import { line } from '../anatomy/palette.js';
import { CortexSlab } from '../anatomy/CortexSlab.jsx';
import { Pyramidal } from '../anatomy/NeuronTypes.jsx';
import { Microwire } from '../anatomy/Electrodes.jsx';
import { ElectrochemCell, electrochemPoint, Potentiostat, potentiostatPoint, TestLead } from '../anatomy/ElectrochemCell.jsx';
import { abs, cornerOf, mouth, phaseDeg, profile, randles } from '../../../data/neuro-interfaces-model.js';
import { byhand, e3, fits } from '../../../data/neuro-interfaces-results.js';

/* Drawings of the lesson Electrode-Tissue Interfaces, Impedance and Electrochemistry.
 * Schematic drawings say so in their captions.  Every plotted number is read from
 * neuro-interfaces-results.js (the saved runs) or computed by neuro-interfaces-model.js
 * (the same formulas as interface.py and pores.py). */

export const f1 = v => v.toFixed(1);
export const f2 = v => v.toFixed(2);
export const f3 = v => v.toFixed(3);
/** Ohms with a prefix, three significant figures. */
export const ohms = v => (v >= 1e12 ? `${Number((v / 1e12).toPrecision(3))} TΩ` : v >= 1e9 ? `${Number((v / 1e9).toPrecision(3))} GΩ` : v >= 1e6 ? `${Number((v / 1e6).toPrecision(3))} MΩ` : v >= 1e3 ? `${Number((v / 1e3).toPrecision(3))} kΩ` : `${Number(v.toPrecision(3))} Ω`);
export const hertz = v => (v >= 1e3 ? `${Number((v / 1e3).toPrecision(3))} kHz` : v >= 1 ? `${Number(v.toPrecision(3))} Hz` : `${Number(v.toPrecision(2))} Hz`);
export const micros = v => (v >= 0.9995e-3 ? `${Number((v * 1e3).toPrecision(3))} ms` : `${Number((v * 1e6).toPrecision(3))} µs`);
/** A subscript inside an SVG label. */
export const sub = (base, low) => <>{base}<tspan baselineShift="sub" fontSize="72%">{low}</tspan><tspan fontSize="72%">{'\u200a'}</tspan></>;

/** An outline drawn as a path, for boxes that hold a label (a filled shape must not sit under text). */
function Box({ x, y, w, h, c = ink.line, sw = 1.4, dash }) {
  return <L plain close c={c} sw={sw} dash={dash} p={[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]} />;
}

function Resistor({ x1, x2, y, c = ink.shared }) {
  return <R x={x1} y={y - 5} w={x2 - x1} h={10} c={c} fill={ink.fill} sw={1.8} r={1} />;
}
function Capacitor({ x, y, c = ink.shared, slanted = false }) {
  return <g>
    <L plain c={c} sw={2.2} p={[[x - 2.5, y - 8], [x - 2.5, y + 8]]} />
    <L plain c={c} sw={2.2} p={slanted ? [[x + 4.5, y - 8], [x + 0.5, y + 8]] : [[x + 2.5, y - 8], [x + 2.5, y + 8]]} />
  </g>;
}

/* ---------------------------------------------------------------- D0: the electrode in tissue, three zoom levels */

export function ZoomFigure() {
  const clip = useId().replace(/:/g, '');
  return <Figure id="nti-zoom">
    <Canvas max={320} height={330} label="An electrode in tissue at two zoom levels, schematic. Top: a slab of cortex cut at right angles to its surface, the pia at the top; an insulated metal microwire comes down from above into the grey matter, and a pyramidal cell stands beside its tip; the wire's upper end leads to the amplifier. A box marks the tip. Bottom: the tip enlarged: the insulation stops a short way above the etched metal point, and the bare metal stands in the salt water between cells, in which sodium and chloride ions drift; the membrane of the nearby cell runs down one side. A box marks one spot of the metal's surface, the place the next drawing enlarges again.">
      {E => {
        const out = [], pia = 34, depth = 104, wx = E * 0.52, tipY = pia + 64;
        const wire = { x: wx, y: tipY, scale: 0.85 };
        out.push(<Units key="slab">
          {/* labels sit on plain tissue (boxes in the slab's frame) and between the layer boundaries */}
          <CortexSlab at={{ x: 0, y: pia }} width={E} depth={depth} white={0} texture={0.6} vessels={false} clear={[[E - 46, 56, E, 74], [wx + 9, 16, wx + 104, 34], [wx - 87, 36, wx - 43, 54]]} />
          {/* the cell is clipped to the slab, so that no dendrite crosses the pia */}
          <clipPath id={clip}><path d={`M0.6 ${pia + 1.6}H${(E - 0.6).toFixed(2)}V${pia + depth - 0.6}H0.6Z`} /></clipPath>
          <g clipPath={`url(#${clip})`}><Pyramidal at={{ x: wx - 30, y: tipY + 4, scale: 0.42 }} apical={(tipY + 4 - pia - 16) / 0.42} length={22} collaterals={false} /></g>
          <Microwire at={wire} length={(tipY - 6) / 0.85} bare={7} />
        </Units>);
        out.push(<R key="zb" x={wx - 8} y={tipY - 12} w={16} h={16} c={ink.text} sw={1} r={0} />);
        out.push(<L key="zl1" plain c={ink.muted} sw={0.8} dash="3 2" p={[[wx - 8, tipY + 4], [8, 160]]} />);
        out.push(<L key="zl2" plain c={ink.muted} sw={0.8} dash="3 2" p={[[wx + 8, tipY + 4], [E - 8, 160]]} />);
        out.push(<T key="amp" x={wx + 8} y={14} a="start" c={ink.shared}>to the amplifier</T>);
        out.push(<T key="pia" x={4} y={pia - 6} a="start" c={ink.muted}>pia (surface)</T>);
        out.push(<T key="ctx" x={E - 4} y={pia + 70} a="end" c={ink.muted}>cortex</T>);
        out.push(<T key="cell" x={wx - 45} y={pia + 50} a="end" c={ink.neutral}>a cell</T>);
        out.push(<T key="wt" x={wx + 12} y={pia + 30} a="start" c={ink.shared}>insulated wire</T>);
        // the tip enlarged: the bare metal point in the salt water, ions round it, a cell membrane at the left
        const y0 = 162, h = 140, tx = E * 0.56, tip = { x: tx, y: y0 + h - 18, scale: 6.2 };
        out.push(<L key="zf" plain c={ink.muted} sw={1} dash="3 2" p={[[8, y0], [E - 8, y0], [E - 8, y0 + h], [8, y0 + h], [8, y0]]} />);
        out.push(<L key="mem" plain c={ink.neutral} sw={1.6} p={[[30, y0 + 2], [34, y0 + 50], [28, y0 + 100], [32, y0 + h - 2]]} />);
        out.push(<L key="mem2" plain c={ink.neutral} sw={1.6} p={[[24, y0 + 2], [28, y0 + 50], [22, y0 + 100], [26, y0 + h - 2]]} />);
        out.push(<Units key="tip"><Microwire at={tip} length={(h - 22) / 6.2} bare={7} /></Units>);
        const ions = [[0.17, 0.09, 'Na⁺'], [0.78, 0.18, 'Cl⁻'], [0.88, 0.38, 'Na⁺'], [0.26, 0.62, 'Cl⁻'], [0.72, 0.82, 'Cl⁻'], [0.2, 0.9, 'Na⁺'], [0.9, 0.86, 'Na⁺']];
        ions.forEach(([fx, fy, n], i) => out.push(<T key={`ion${i}`} x={8 + (E - 16) * fx} y={y0 + h * fy} c={ink.adapted}>{n}</T>));
        const sx = tx + 3.4, sy = y0 + h - 40;
        out.push(<R key="sb" x={sx - 5} y={sy - 6} w={12} h={12} c={ink.text} sw={1} r={0} />);
        out.push(<T key="sbt" x={sx + 12} y={sy - 18} a="start" c={ink.text}>this surface:</T>);
        out.push(<T key="sbt2" x={sx + 12} y={sy - 5} a="start" c={ink.text}>next drawing</T>);
        out.push(<T key="bare" x={tx - 16} y={y0 + h - 24} a="end" c={ink.shared}>bare metal</T>);
        out.push(<T key="ins" x={tx - 16} y={y0 + 34} a="end" c={ink.shared}>insulation</T>);
        out.push(<T key="mt" x={40} y={y0 + h + 16} a="start" c={ink.neutral}>left: a cell’s membrane</T>);
        return out;
      }}
    </Canvas>
    <p className="nti-caption-note">Schematic, not to scale: a recording microwire is tens of micrometres thick and its tip a few micrometres to tens of micrometres long; cells, ions and the wire are drawn at no common scale.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D13a: the data behind Shannon's line */

export function ShannonSetupFigure() {
  return <Figure id="nti-shannon-setup">
    <Canvas max={320} height={196} label="Where the data behind Shannon's line came from, schematic. A slab of cortex cut at right angles to its surface. On the surface, the pia, lies a flat platinum disc electrode a few millimetres across: the kind of electrode, placed on the surface of cat cortex, from which the line was drawn. Beside it, for comparison, a microelectrode's tip, tens of micrometres across, pushed into the grey matter; the review of Cogan and colleagues says microelectrodes do not follow the line's trade between charge and charge density.">
      {E => {
        const out = [], pia = 52, depth = 110, dx0 = 10, dw = E * 0.5, wx = E * 0.8;
        out.push(<Units key="slab">
          <CortexSlab at={{ x: 0, y: pia }} width={E} depth={depth} white={0} texture={0.6} vessels={false} clear={[[E - 160, 58, E, 86], [0, depth - 22, 190, depth - 6]]} />
          <Microwire at={{ x: wx, y: pia + 46, scale: 1 }} length={pia + 26} bare={7} activeColour={ink.adapted} />
        </Units>);
        out.push(<R key="disc" x={dx0} y={pia - 5} w={dw} h={5} c={ink.shared} fill={ink.shared} o={0.6} r={1.5} sw={1.2} />);
        out.push(<L key="lead" plain c={ink.shared} sw={1.4} p={[[dx0 + dw - 4, pia - 5], [dx0 + dw - 4, 38], [dx0 + dw + 14, 38]]} />);
        out.push(<T key="d1" x={dx0} y={14} a="start" c={ink.shared}>platinum disc on the pia,</T>);
        out.push(<T key="d2" x={dx0} y={27} a="start" c={ink.shared}>1.6 to 8 mm across</T>);
        out.push(<T key="m1" x={E - 4} y={pia + 70} a="end" c={ink.adapted}>microelectrode:</T>);
        out.push(<T key="m2" x={E - 4} y={pia + 83} a="end" c={ink.adapted}>does not follow the line</T>);
        out.push(<T key="ctx" x={dx0} y={pia + depth - 10} a="start" c={ink.muted}>cortex (cat, in the studies)</T>);
        return out;
      }}
    </Canvas>
    <p className="nti-caption-note">Schematic: the disc is drawn to scale against the slab only roughly (cortex is about 2 mm thick); the microelectrode is drawn far thicker than it is. The disc sizes are 0.02 to 0.5 cm², converted to diameters.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D1: two kinds of current meet */
export function CrossingFigure() {
  return <Figure id="nti-crossing">
    <Canvas max={320} height={150} label="Schematic. On the left a metal wire, in which electrons carry the current; on the right the salt water of the tissue, in which sodium and chloride ions carry it. At the surface between them electrons stop and ions stop. The two ways a current can still cross are marked: charge piling up on both sides of the surface, and a reaction at the surface.">
      {E => {
        const mid = E * 0.46, left = 4, right = E - 4;
        const out = [
          <T key="h1" x={left} y={11} a="start" c={ink.shared}>metal: electrons</T>,
          <T key="h2" x={right} y={11} a="end" c={ink.adapted}>salt water: ions</T>,
          <Box key="m" x={left} y={20} w={mid - left} h={70} c={ink.shared} />,
          <Box key="w" x={mid} y={20} w={right - mid} h={70} c={ink.adapted} />,
          <L key="s" plain c={ink.text} sw={2.4} p={[[mid, 16], [mid, 94]]} />,
        ];
        [42, 62, 82].forEach((y, i) => {
          out.push(<L key={`e${i}`} c={ink.shared} sw={1.6} p={[[left + 10, y], [mid - 12, y]]} />);
          out.push(<T key={`el${i}`} x={left + 6 + i * 14} y={y - 6} a="start" c={ink.shared}>e⁻</T>);
          out.push(<L key={`i${i}`} c={ink.adapted} sw={1.6} p={i === 1 ? [[right - 10, y], [mid + 12, y]] : [[mid + 12, y], [right - 10, y]]} />);
          out.push(<T key={`il${i}`} x={right - 8 - i * 12} y={y - 6} a="end" c={ink.adapted}>{i === 1 ? 'Cl⁻' : 'Na⁺'}</T>);
        });
        out.push(<T key="x" x={mid} y={106} c={ink.warn}>nothing crosses this line</T>);
        out.push(<T key="w1" x={left} y={126} a="start" c={ink.neutral}>1: charge piles up on both sides</T>);
        out.push(<T key="w2" x={left} y={142} a="start" c={ink.neutral}>2: a reaction carries it across</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D2: the ticket office */
export function TicketOfficeFigure() {
  return <Figure id="nti-office">
    <Canvas max={320} height={214} label="The ticket office, schematic. Travellers in the hall on the right, clerks behind a glass screen on the left. Travellers press against the glass and clerks lean opposite: the double layer. Under the glass a tray where cash and tickets change hands: the reactions. The walk from the hall doors on the far right is the salt water's resistance. A queue from the back of the hall feeds the tray: diffusion. Down a narrow passage at the bottom, small side windows: a porous coating.">
      {E => {
        const glass = E * 0.34, right = E - 4;
        const out = [
          <T key="t1" x={4} y={11} a="start" c={ink.shared}>clerks</T>,
          <T key="t2" x={right} y={11} a="end" c={ink.adapted}>hall</T>,
          <L key="g" plain c={ink.text} sw={3} p={[[glass, 18], [glass, 104]]} />,
          <T key="gl" x={glass} y={11} c={ink.text}>glass screen</T>,
          <R key="tray" x={glass - 10} y={92} w={20} h={8} c={ink.warn} fill={ink.warn} o={0.3} />,
        ];
        for (let k = 0; k < 4; k += 1) {
          out.push(<C key={`c${k}`} x={glass - 7} y={26 + k * 16} r={3.4} c={ink.shared} fill={ink.shared} />);
          out.push(<C key={`p${k}`} x={glass + 7} y={26 + k * 16} r={3.4} c={ink.adapted} fill={ink.adapted} />);
        }
        out.push(<T key="dl" x={glass + 14} y={36} a="start" c={ink.neutral}>pressed to the glass:</T>);
        out.push(<T key="dl2" x={glass + 14} y={48} a="start" c={ink.neutral}>the double layer</T>);
        out.push(<T key="tr" x={glass} y={118} c={ink.warn}>tray: reactions</T>);
        out.push(<L key="q" c={ink.adapted} sw={1.4} dash="3 3" p={[[right - 30, 88], [glass + 16, 96]]} />);
        out.push(<T key="ql" x={right} y={86} a="end" c={ink.neutral}>queue: diffusion</T>);
        out.push(<L key="door" plain c={ink.axis} sw={2} p={[[right, 18], [right, 60]]} />);
        out.push(<T key="dr" x={right} y={132} a="end" c={ink.muted}>walk: resistance</T>);
        // the passage of side windows
        const py = 150;
        out.push(<L key="pa" plain c={ink.text} sw={2} p={[[glass, py - 10], [right - 20, py - 10]]} />);
        out.push(<L key="pb" plain c={ink.text} sw={2} p={[[glass, py + 10], [right - 20, py + 10]]} />);
        for (let k = 0; k < 6; k += 1) {
          const x = glass + 10 + k * (right - 40 - glass) / 6;
          out.push(<R key={`w${k}`} x={x} y={py - 12} w={10} h={4} c={ink.text} fill={ink.text} o={0.6} />);
        }
        out.push(<T key="pl" x={4} y={py + 26} a="start" c={ink.neutral}>side windows down a passage:</T>);
        out.push(<T key="pl2" x={4} y={py + 40} a="start" c={ink.neutral}>a porous coating</T>);
        out.push(<T key="ent" x={4} y={py + 4} a="start" c={ink.muted}>passage mouth</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D3: the double layer to scale */
export function DoubleLayerFigure() {
  const b = byhand;
  return <Figure id="nti-layer">
    <Canvas max={320} height={262} label={`The double layer, schematic but to scale in nanometres. On the metal, a sheet of charge. Facing it, one layer of water molecules and then solvated ions, at the inner and outer Helmholtz planes, about 0.3 to 0.5 nanometres away. Beyond the outer plane, a diffuse cloud of ions with more positive than negative ones, facing the negative metal, over about one Debye length, ${f2(b.debye_nm)} nanometres. The potential falls in a straight line across the compact layer and then decays. At the bottom, a 4 nanometre membrane at the same scale. The compact and diffuse layers are two capacitors in series.`}>
      {E => {
        const left = 30, right = E - 6, nm = (right - left) / 4.6, x = d => left + d * nm;
        const out = [
          <Box key="m" x={4} y={14} w={left - 4} h={92} c={ink.shared} />,
          <T key="ml" x={4} y={10} a="start" c={ink.shared}>metal</T>,
          <T key="cl" x={right} y={10} a="end" c={ink.adapted}>diffuse cloud: more + than −</T>,
        ];
        for (let k = 0; k < 6; k += 1) out.push(<L key={`mm${k}`} plain c={ink.shared} sw={2} p={[[left - 12, 21 + k * 15], [left - 5, 21 + k * 15]]} />);
        for (let k = 0; k < 5; k += 1) out.push(<C key={`w${k}`} x={x(0.25)} y={22 + k * 18} r={2.6} c={ink.adapted} fill="none" sw={1.2} />);
        for (let k = 0; k < 4; k += 1) out.push(<C key={`c${k}`} x={x(0.5)} y={27 + k * 22} r={3.4} c={ink.adapted} fill={ink.adapted} />);
        // the diffuse cloud: an excess of positive ions facing the negative metal, thinning with distance
        [[1.0, 34, '+'], [1.3, 70, '+'], [1.7, 50, '+'], [2.2, 88, '+'], [2.6, 32, '−'], [3.0, 64, '+'], [3.9, 46, '−'], [4.2, 84, '+']].forEach(([d, y, q], k) => out.push(<T key={`d${k}`} x={x(d)} y={y} c={ink.adapted}>{q}</T>));
        out.push(<L key="ihp" plain c={ink.muted} sw={1} dash="2 2" p={[[x(0.25), 14], [x(0.25), 106]]} />);
        out.push(<L key="ohp" plain c={ink.muted} sw={1} dash="2 2" p={[[x(0.5), 14], [x(0.5), 106]]} />);
        // the gap d_H from the metal surface to the outer plane
        out.push(<L key="gap" plain c={ink.text} sw={1.4} p={[[left, 110], [left, 116], [left, 113], [x(0.5), 113], [x(0.5), 110], [x(0.5), 116]]} />);
        out.push(<T key="gapl" x={x(0.5) + 6} y={117} a="start" c={ink.text}>{sub('d', 'H')}{' ≈ 0.3–0.5 nm'}</T>);
        out.push(<T key="hc" x={x(0.5) - 6} y={134} a="end" c={ink.neutral}>compact</T>);
        out.push(<T key="hbar" x={x(0.5)} y={134} c={ink.neutral}>|</T>);
        out.push(<T key="hd" x={x(0.5) + 6} y={134} a="start" c={ink.neutral}>diffuse</T>);
        // potential against distance, below
        const py = 194, top = 152;
        out.push(<L key="pax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, py], [right, py]]} />);
        const pts = [[left, top + 4], [x(0.5), top + 22]];
        for (let d = 0.5; d <= 4.5; d += 0.1) pts.push([x(d), py - (py - top - 22) * Math.exp(-(d - 0.5) / b.debye_nm)]);
        out.push(<L key="pot" plain c={ink.text} sw={2} p={pts} />);
        out.push(<T key="pl" x={left + 4} y={top + 2} a="start" c={ink.muted}>potential</T>);
        [0, 1, 2, 3, 4].forEach(d => { out.push(<L key={`t${d}`} plain c={ink.axis} sw={1} p={[[x(d), py], [x(d), py + 3]]} />); out.push(<T key={`tl${d}`} x={x(d)} y={py + 14} c={ink.axis}>{String(d)}</T>); });
        out.push(<T key="nm" x={right} y={py + 28} a="end" c={ink.muted}>distance from metal (nm)</T>);
        // the membrane at the same scale
        out.push(<R key="mem" x={x(0.3)} y={234} w={4 * nm} h={10} c={ink.neutral} fill={ink.neutral} o={0.25} />);
        out.push(<T key="meml" x={x(0.3)} y={258} a="start" c={ink.neutral}>a 4 nm membrane, same scale</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the water layer: centres on the inner Helmholtz plane (left dashed line)', shape: 'circle', c: ink.adapted, hollow: true }, { name: 'solvated ions: centres on the outer Helmholtz plane (right dashed line), the edge of the compact layer', shape: 'circle', c: ink.adapted }, { name: 'metal surface charge', line: true, c: ink.shared }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D11: the three-electrode set-up */
export function SetupFigure() {
  return <Figure id="nti-setup">
    <Canvas max={320} height={228} label="The measurement set-up, schematic. A glass beaker of saline, closed by a cap, holds three electrodes: the working electrode under test, an insulated wire whose bare tip is the only metal in the liquid; a platinum counter electrode wound into a large coil, which closes the current loop; and a silver–silver chloride reference electrode, a glass barrel of salt solution with a chlorided silver wire and a porous plug at its foot, through which no current flows. Three leads clip them to the instrument, which shows the applied sine on its display. The instrument applies a small sine voltage (for a spectrum) or a slow sweep (for a voltammogram) between working and reference, drives the current through working and counter, and measures that current. Every potential on this page is the working electrode against the reference, here silver–silver chloride.">
      {E => {
        const left = 20, right = E - 20, cell = { x: E / 2, y: 196 }, copts = { w: right - left, h: 100, level: 0.7 };
        const inst = { x: left + 6, y: 18 }, iopts = { w: right - left - 12, h: 30 };
        const tops = ['workingTop', 'referenceTop', 'counterTop'].map(n => electrochemPoint(n, cell, copts));
        const jacks = [0, 1, 2].map(i => potentiostatPoint(`jack${i}`, inst, iopts));
        const cols = [ink.shared, ink.neutral, ink.muted];
        const [wx, rx, cx] = tops.map(p => p[0]), vy = tops[0][1] + 11;
        const out = [
          <T key="il" x={(left + right) / 2} y={12} c={ink.text}>instrument: sine or sweep</T>,
          <Units key="rig">
            <ElectrochemCell at={cell} {...copts} saline={ink.adapted} salineOpacity={0.12} colours={{ working: ink.shared, reference: ink.neutral, counter: ink.muted }} glass={ink.neutral} />
            <Potentiostat at={inst} {...iopts} jackColours={cols} stroke={ink.text} traceColour={ink.adapted} />
            {tops.map((t, i) => <TestLead key={i} from={jacks[i]} to={t} sag={6} colour={cols[i]} />)}
          </Units>,
          <T key="sl" x={left + 6} y={184} a="start" c={ink.adapted}>saline</T>,
        ];
        [[wx, 'working', ink.shared], [rx, 'reference', ink.neutral], [cx, 'counter', ink.muted]].forEach(([x, name, c], i) => {
          out.push(<T key={`n${i}`} x={x} y={208 + (i === 1 ? 16 : 0)} c={c}>{name}</T>);
        });
        // V is measured between working and reference; I flows in at the working electrode and out at the counter
        out.push(<L key="vb" plain c={ink.neutral} sw={1.2} p={[[wx + 3, vy - 3], [wx + 3, vy + 3], [wx + 3, vy], [rx - 3, vy], [rx - 3, vy - 3], [rx - 3, vy + 3]]} />);
        out.push(<T key="v" x={(wx + rx) / 2} y={vy - 4} c={ink.neutral}>V</T>);
        out.push(<L key="ia" c={ink.neutral} sw={1.4} p={[[cx + 9, vy + 8], [cx + 9, vy - 10]]} />);
        out.push(<T key="i" x={cx + 14} y={vy + 2} a="start" c={ink.neutral}>I</T>);
        return out;
      }}
    </Canvas>
    <p className="nti-caption-note">Schematic, not to scale: the working electrode’s tip, tens of micrometres in a real cell, is drawn many times too large.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- D4: Butler–Volmer */
export function ButlerVolmerFigure() {
  const vt = byhand.thermal_mV;
  const lin = byhand.nonlinearity;
  return <Figure id="nti-bv">
    <Canvas max={320} height={210} label={`Faradaic current against overpotential for a symmetric one-electron reaction at 37 degrees. The anodic and cathodic parts are exponentials; their difference is the net current. Near zero the net current is a straight line whose slope is one over the leak resistance. At 10 millivolts the line is ${f1(100 * lin['10'])} percent below the curve, at 50 millivolts ${f1(100 * lin['50'])} percent, at 100 millivolts ${f1(100 * lin['100'])} percent.`}>
      {E => {
        const left = 30, right = E - 8, top = 16, bottom = 170, mid = (top + bottom) / 2;
        const x = v => left + (right - left) * (v + 100) / 200, imax = 2 * Math.sinh(100 / (2 * vt));
        const y = i => mid - (bottom - top) / 2 * Math.max(-1, Math.min(1, i / imax));
        const net = [], an = [], ca = [], line = [];
        for (let v = -100; v <= 100; v += 2) {
          net.push([x(v), y(2 * Math.sinh(v / (2 * vt)))]);
          if (Math.exp(v / (2 * vt)) <= imax) an.push([x(v), y(Math.exp(v / (2 * vt)))]);
          if (Math.exp(-v / (2 * vt)) <= imax) ca.push([x(v), y(-Math.exp(-v / (2 * vt)))]);
          line.push([x(v), y(v / vt)]);
        }
        const out = [
          <R key="band" x={x(-25)} y={top} w={x(25) - x(-25)} h={bottom - top} c="none" fill={ink.neutral} o={0.08} sw={0} />,
          <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, mid], [right, mid]]} />,
          <L key="ay" plain c={ink.axis} sw={1.2} p={[[x(0), top], [x(0), bottom]]} />,
          <L key="an" plain c={ink.shared} sw={1.4} dash="4 3" p={an} />,
          <L key="ca" plain c={ink.adapted} sw={1.4} dash="4 3" p={ca} />,
          <L key="li" plain c={ink.muted} sw={1.4} p={line} />,
          <L key="net" plain c={ink.text} sw={2.4} p={net} />,
          <T key="vl" x={right} y={bottom + 28} a="end" c={ink.muted}>overpotential (mV)</T>,
          <T key="il" x={x(25) + 4} y={top + 2} a="start" c={ink.muted}>current</T>,
          <T key="bl" x={x(-27)} y={bottom - 4} a="end" c={ink.neutral}>±25 mV</T>,
        ];
        [-100, -50, 0, 50, 100].forEach(v => { out.push(<L key={`t${v}`} plain c={ink.axis} sw={1} p={[[x(v), bottom], [x(v), bottom + 3]]} />); out.push(<Tc key={`tl${v}`} x={x(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v).replace('-', '−')}</Tc>); });
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'net current', line: true, c: ink.text }, { name: 'anodic part', line: true, c: ink.shared, dash: '4 3' }, { name: 'cathodic part', line: true, c: ink.adapted, dash: '4 3' }, { name: 'straight line, slope 1 ÷ leak resistance', line: true, c: ink.muted }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D13: the diffusion layer */
export function DiffusionLayerFigure() {
  return <Figure id="nti-diffusion">
    <Canvas max={320} height={176} label="The diffusion layer, schematic. Concentration of a reactant against distance from the surface. A reaction uses it up at the surface. With no limit on the liquid, the depleted zone keeps growing as time passes: semi-infinite diffusion. With a layer of fixed thickness beyond which the liquid is stirred, the profile settles to a straight line: finite diffusion, which ends in a plain resistance at the slowest frequencies.">
      {E => {
        const left = 30, right = E - 8, top = 22, bottom = 130, x = d => left + (right - left) * d, y = c => bottom - (bottom - top) * c;
        const out = [
          <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 6], [left, bottom], [right, bottom]]} />,
          <T key="yl" x={left + 4} y={top - 8} a="start" c={ink.muted}>concentration</T>,
          <T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>distance from the surface</T>,
          <L key="bulk" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(1)], [right, y(1)]]} />,
          <T key="bk" x={right} y={y(1) - 8} a="end" c={ink.axis}>bulk</T>,
        ];
        [0.12, 0.3, 0.7].forEach((w, k) => {
          const pts = [];
          for (let d = 0; d <= 1.0001; d += 0.02) pts.push([x(d), y(Math.min(1, 0.15 + 0.85 * (1 - Math.exp(-d / w))))]);
          out.push(<L key={`s${k}`} plain c={ink.adapted} sw={1.6} dash="4 3" p={pts} />);
        });
        out.push(<L key="fin" plain c={ink.shared} sw={2.2} p={[[x(0), y(0.15)], [x(0.45), y(1)], [x(1), y(1)]]} />);
        out.push(<L key="lay" plain c={ink.shared} sw={1} dash="2 2" p={[[x(0.45), top], [x(0.45), bottom]]} />);
        out.push(<T key="ll" x={x(0.45)} y={bottom + 14} c={ink.shared}>layer edge</T>);
        out.push(<T key="sf" x={left - 4} y={y(0.15) + 4} a="end" c={ink.neutral}>low</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'semi-infinite: still growing at three times', line: true, c: ink.adapted, dash: '4 3' }, { name: 'finite layer: settled', line: true, c: ink.shared }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D5: the Randles circuit on its object */
export function RandlesFigure() {
  return <Figure id="nti-randles">
    <Canvas max={320} height={186} label="The Randles circuit drawn on the electrode it comes from, schematic. From the metal, current reaches the surface; there it either charges the double layer, a constant-phase element, or passes through the reaction, the leak resistance, followed by the diffusion part. Both paths then cross the salt water, the series resistance, to the far electrode.">
      {E => {
        const left = 6, right = E - 6, y1 = 40, y2 = 100, a = left + 26, b = a + 22, c = right - 70, d = right - 40;
        return [
          <T key="m" x={left} y={14} a="start" c={ink.shared}>metal</T>,
          <T key="w" x={right} y={14} a="end" c={ink.adapted}>salt water</T>,
          <L key="w0" plain c={ink.neutral} sw={1.6} p={[[left, 70], [a, 70], [a, y1], [b, y1]]} />,
          <L key="w1" plain c={ink.neutral} sw={1.6} p={[[a, 70], [a, y2], [b, y2]]} />,
          <L key="cp" plain c={ink.neutral} sw={1.6} p={[[b + 10, y1], [c, y1], [c, 70]]} />,
          <Capacitor key="cpe" x={b + 5} y={y1} slanted />,
          <T key="cpel" x={b + 5} y={y1 - 14} c={ink.shared}>double layer (n)</T>,
          <Resistor key="rct" x1={b} x2={b + 36} y={y2} />,
          <T key="rctl" x={b + 18} y={y2 + 20} c={ink.shared}>{sub('R', 'ct')}</T>,
          <R key="zd" x={b + 50} y={y2 - 6} w={34} h={12} c={ink.shared} fill="none" dash="3 2" />,
          <T key="zdl" x={b + 67} y={y2 + 20} c={ink.shared}>{sub('Z', 'd')}</T>,
          <L key="w2" plain c={ink.neutral} sw={1.6} p={[[b + 36, y2], [b + 50, y2]]} />,
          <L key="w3" plain c={ink.neutral} sw={1.6} p={[[b + 84, y2], [c, y2], [c, 70], [c + 6, 70]]} />,
          <Resistor key="rs" x1={c + 6} x2={d + 10} y={70} c={ink.adapted} />,
          <T key="rsl" x={(c + d + 16) / 2} y={54} c={ink.adapted}>{sub('R', 's')}</T>,
          <L key="w4" plain c={ink.neutral} sw={1.6} p={[[d + 10, 70], [right, 70]]} />,
          <T key="p1" x={left} y={140} a="start" c={ink.neutral}>top path: charge piles up</T>,
          <T key="p2" x={left} y={156} a="start" c={ink.neutral}>bottom path: reaction, then supply</T>,
          <T key="p3" x={left} y={172} a="start" c={ink.neutral}>{'then the liquid: '}{sub('R', 's')}</T>,
        ];
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- spectra: Bode and Nyquist */
const FREQS = Array.from({ length: 141 }, (_, i) => 10 ** (-2 + 7 * i / 140));
export function spectrumOf(e) {
  return FREQS.map(f => { const z = randles(f, e); return { f, z, mag: abs(z), ph: phaseDeg(z) }; });
}
export function Bode({ e, fit = false, label }) {
  const pts = spectrumOf(e), fct = cornerOf(e);
  const mags = pts.map(p => p.mag), lo = Math.floor(Math.log10(Math.min(...mags))), hi = Math.ceil(Math.log10(Math.max(...mags)));
  return <Canvas max={320} height={274} fit={fit} label={label}>
    {E => {
      const left = 38, right = E - 8, top = 34, bottom = 132, top2 = 172, bottom2 = 234;
      const x = f => left + (right - left) * (Math.log10(f) + 2) / 7;
      const y = m => bottom - (bottom - top) * (Math.log10(m) - lo) / Math.max(1, hi - lo);
      const y2 = p => top2 + (bottom2 - top2) * (-p) / 90;
      const out = [
        <T key="t0" x={2} y={11} a="start" c={ink.muted}>magnitude |Z| (Ω)</T>,
        <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />,
        <L key="k1" plain c={ink.axis} sw={1} dash="2 3" p={[[x(1000), top], [x(1000), bottom2]]} />,
        <L key="m" plain c={ink.shared} sw={2.2} p={pts.map(p => [x(p.f), y(p.mag)])} />,
        <T key="t1" x={2} y={162} a="start" c={ink.muted}>phase (degrees)</T>,
        <L key="ax2" plain c={ink.axis} sw={1.2} p={[[left, top2 - 4], [left, bottom2], [right, bottom2]]} />,
        <L key="p" plain c={ink.text} sw={2.2} p={pts.map(p => [x(p.f), y2(p.ph)])} />,
      ];
      if (fct > 0.01 && fct < 1e5) out.push(<L key="fc" plain c={ink.warn} sw={1.2} dash="3 3" p={[[x(fct), top], [x(fct), bottom]]} />);
      else out.push(<T key="fc" x={fct <= 0.01 ? left + 4 : right} y={25} a={fct <= 0.01 ? 'start' : 'end'} c={ink.warn}>{fct <= 0.01 ? `◂ corner ${hertz(fct)}` : `corner ${hertz(fct)} ▸`}</T>);
      const step = hi - lo > 4 ? 2 : 1;
      for (let k = lo; k <= hi; k += step) { out.push(<L key={`y${k}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(10 ** k)], [left, y(10 ** k)]]} />); out.push(<T key={`yl${k}`} x={left - 5} y={y(10 ** k) + 3.5} a="end" c={ink.axis}>{ohms(10 ** k).replace(' ', '')}</T>); }
      [0, -45, -90].forEach(p => { out.push(<L key={`p${p}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y2(p)], [left, y2(p)]]} />); out.push(<T key={`pl${p}`} x={left - 5} y={y2(p) + 3.5} a="end" c={ink.axis}>{String(p).replace('-', '−')}</T>); });
      [[0.01, '0.01'], [1, '1'], [100, '100'], [1e4, '10k']].forEach(([f, name]) => {
        [bottom, bottom2].forEach((b, i) => out.push(<L key={`x${f}${i}`} plain c={ink.axis} sw={1.2} p={[[x(f), b], [x(f), b + 3]]} />));
        out.push(<Tc key={`xl${f}`} x={x(f)} y={bottom2 + 14} a={f === 0.01 ? 'start' : 'middle'} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
        out.push(<Tc key={`xu${f}`} x={x(f)} y={bottom + 14} a={f === 0.01 ? 'start' : 'middle'} c={ink.axis} lo={1} hi={E - 1}>{name}</Tc>);
      });
      out.push(<T key="xt" x={E - 2} y={bottom2 + 30} a="end" c={ink.muted}>frequency (Hz)</T>);
      return out;
    }}
  </Canvas>;
}
export const BODE_KEY = [{ name: 'magnitude', line: true, c: ink.shared }, { name: 'phase', line: true, c: ink.text }, { name: 'the leak’s corner', line: true, c: ink.warn, dash: '3 3' }, { name: '1 kHz', line: true, c: ink.axis, dash: '2 3' }];
export function Nyquist({ e, fit = false, label }) {
  const pts = Array.from({ length: 221 }, (_, i) => 10 ** (-6 + 11 * i / 220)).map(f => ({ f, z: randles(f, e) }));
  const reMax = Math.max(...pts.map(p => p.z.re)), imMax = Math.max(...pts.map(p => -p.z.im));
  const span = Math.max(reMax, imMax) * 1.05;
  return <Canvas max={320} height={200} fit={fit} label={label}>
    {E => {
      const left = 38, right = E - 8, top = 18, bottom = 160, side = Math.min(right - left, bottom - top);
      const x = v => left + side * v / span, y = v => bottom - side * v / span;
      const out = [
        <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [left + side, bottom]]} />,
        <L key="c" plain c={ink.shared} sw={2.2} p={pts.map(p => [x(p.z.re), y(-p.z.im)])} />,
        <T key="xl" x={left + side} y={bottom + 28} a="end" c={ink.muted}>real part (Ω)</T>,
        <T key="yl" x={left + 4} y={top - 6} a="start" c={ink.muted}>− imaginary part (Ω)</T>,
      ];
      [0, span / 2].forEach((v, i) => { out.push(<L key={`tx${i}`} plain c={ink.axis} sw={1} p={[[x(v), bottom], [x(v), bottom + 3]]} />); out.push(<Tc key={`txl${i}`} x={x(v)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{ohms(v).replace(' ', '')}</Tc>); });
      return out;
    }}
  </Canvas>;
}
/** The default electrode of the page: 25 µm radius, smooth, leak 1e4 Ω cm², diffusion share 0.5. */
export function SpectrumFigure({ e }) {
  return <Figure id="nti-spectrum">
    <Bode e={e} label={`Bode plot of one Randles electrode: magnitude and phase from 0.01 hertz to 100 kilohertz. At the top the magnitude flattens at the series resistance, ${ohms(e.rS)}, with phase near zero; below, a slope with the constant-phase element's phase; the leak's corner at ${hertz(cornerOf(e))}; then the diffusion part; then a flat DC value of ${ohms(e.rS + e.rCt + e.rD)}.`} />
    <Key items={BODE_KEY} />
    <Nyquist e={e} label="Nyquist plot of the same electrode, from 100 kilohertz down to a millionth of a hertz: minus the imaginary part against the real part. High frequencies start near the series resistance on the left; the double layer and the leak make an arc; the diffusion part bends the end; at the lowest frequency the curve returns to the real axis at the DC resistance." />
  </Figure>;
}

/* ---------------------------------------------------------------- D6: spreading resistance */
export function SpreadingFigure() {
  return <Figure id="nti-spreading">
    <Canvas max={320} height={192 + 20} label={`Schematic. Current leaving a small disc electrode spreads out into the liquid; most of the resistance lies within a few radii of the disc. For a hemisphere of radius a-disc the liquid splits into thin shells of thickness dr, each with resistance rho-el dr over 2 pi r squared, where rho-el is the liquid's resistivity; adding them from a-disc to far away gives rho-el over 2 pi a-disc; for a flat disc the result is rho-el over 4 a-disc.`}>
      {E => {
        const cx = E * 0.4, cy = 150, r0 = 14, out = [
          <L key="pl" plain c={ink.neutral} sw={2} p={[[4, cy], [E - 4, cy]]} />,
          <T key="ins" x={E - 4} y={cy + 32} a="end" c={ink.muted}>insulating surface</T>,
        ];
        [r0, 2 * r0, 3.5 * r0, 5.5 * r0].forEach((r, k) => {
          const pts = []; for (let t = 0; t <= Math.PI + 1e-9; t += Math.PI / 40) pts.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]);
          out.push(<L key={`sh${k}`} plain c={k === 0 ? ink.shared : ink.adapted} sw={k === 0 ? 2.4 : 1.2} dash={k ? '3 3' : undefined} fill={k === 0 ? ink.shared : 'none'} o={k === 0 ? 0.35 : undefined} p={pts} />);
        });
        [0.2, 0.5, 0.8].forEach((t, k) => out.push(<L key={`ar${k}`} c={ink.adapted} sw={1.4} p={[[cx + r0 * Math.cos(t * Math.PI), cy - r0 * Math.sin(t * Math.PI)], [cx + 6 * r0 * Math.cos(t * Math.PI), cy - 6 * r0 * Math.sin(t * Math.PI)]]} />));
        out.push(<T key="a" x={cx} y={cy + 16} c={ink.shared}>{'radius '}{sub('a', 'disc')}</T>);
        out.push(<T key="dr" x={4} y={12} a="start" c={ink.neutral}>{'shell: '}{sub('ρ', 'el')}{' dr / (2π r²)'}</T>);
        out.push(<T key="sum" x={4} y={28} a="start" c={ink.neutral}>{'hemisphere: '}{sub('ρ', 'el')}{' / (2π '}{sub('a', 'disc')}{')'}</T>);
        out.push(<T key="disc" x={4} y={44} a="start" c={ink.neutral}>{'flat disc: '}{sub('ρ', 'el')}{' / (4'}{sub('a', 'disc')}{')'}</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D7: the fit and its interval */
export function FitLoopFigure() {
  return <Figure id="nti-fit-loop">
    <Canvas max={320} height={150} label="The fitting loop, schematic. Measured points of a spectrum; a model with a few parameters gives a curve; the differences between points and curve (the residuals) are squared and added (the squares box); the parameters are changed to make that sum smaller, from several starting points; at the end, the spread of the parameters that fit almost as well gives an interval.">
      {E => {
        const w = (E - 16) / 4, y = 40, names = ['points', 'model', 'squares', 'update'];
        const out = names.map((n, i) => <g key={n}><Box x={4 + i * (w + 2.6)} y={y} w={w - 2} h={30} c={i === 3 ? ink.shared : ink.text} /><Tc x={4 + i * (w + 2.6) + w / 2 - 1} y={y + 19} c={ink.text} lo={4 + i * (w + 2.6) + 1} hi={4 + i * (w + 2.6) + w - 3}>{n}</Tc></g>);
        out.push(<L key="back" c={ink.shared} sw={1.4} p={[[4 + 3.5 * (w + 2.6), y + 32], [4 + 3.5 * (w + 2.6), y + 52], [4 + 1.5 * (w + 2.6), y + 52], [4 + 1.5 * (w + 2.6), y + 34]]} />);
        out.push(<T key="rep" x={E / 2} y={y + 68} c={ink.muted}>repeat until the sum stops falling</T>);
        out.push(<T key="int" x={4} y={y + 96} a="start" c={ink.neutral}>end: an interval from near-best fits</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/** Results of E2: for each band, the four- and six-part fits' R_dc against the truth, with interval medians. */
export function IntervalFigure({ electrode, share, tauD }) {
  const cells = fits.E2.filter(c => c.electrode === electrode && Math.abs(c.r_d / c.r_ct - share) < 1e-9 && c.tau_d === tauD);
  const label = `Fitted DC resistance divided by the true one, for the electrode with leak ${ohms(cells[0].r_ct)} and a diffusion part of ${share} times the leak with time constant ${tauD} seconds, at five lowest frequencies. ` + cells.map(c => `Lowest ${c.f_low} hertz: four-part median ${f2(c.four.ratio_median)}, covering in ${c.four.covers.k} of ${c.four.covers.n}; six-part median ${f2(c.six.ratio_median)}, covering in ${c.six.covers.k} of ${c.six.covers.n}; lowest-frequency reading ${f2(c.lowest_over_truth_median)}.`).join(' ');
  return <Canvas max={320} height={40 + cells.length * 40 + 34} label={label}>
    {E => {
      const left = 6, right = E - 8, lo = -1.2, hi = 0.3, x = v => left + (right - left) * (Math.log10(Math.max(10 ** lo, Math.min(10 ** hi, v))) - lo) / (hi - lo);
      const out = [<L key="one" plain c={ink.warn} sw={1.2} dash="3 3" p={[[x(1), 10], [x(1), 40 + cells.length * 40]]} />, <T key="tl" x={x(1) + 4} y={12} a="start" c={ink.warn}>truth</T>];
      cells.forEach((c, i) => {
        const y = 30 + i * 40;
        out.push(<T key={`n${i}`} x={left} y={y} a="start" c={ink.neutral}>{`lowest ${c.f_low} Hz`}</T>);
        [['four', ink.text, 10], ['six', ink.shared, 20]].forEach(([k, col, dy]) => {
          const m = c[k];
          const over = m.ratio_high > 10 ** hi, under = m.ratio_low < 10 ** lo;   // an arrowhead marks a range that leaves the frame
          out.push(<L key={`${k}${i}`} plain={!over && !under} c={col} sw={2.2} p={under && !over ? [[x(m.ratio_high), y + dy], [x(m.ratio_low), y + dy]] : [[x(m.ratio_low), y + dy], [x(m.ratio_high), y + dy]]} />);
          out.push(<C key={`${k}c${i}`} x={x(m.ratio_median)} y={y + dy} r={3} c={col} fill={col} />);
        });
        if (c.lowest_over_truth_median >= 10 ** lo) out.push(<L key={`lw${i}`} plain c={ink.adapted} sw={2.4} p={[[x(c.lowest_over_truth_median), y + 4], [x(c.lowest_over_truth_median), y + 26]]} />);
        else out.push(<T key={`lw${i}`} x={left} y={y + 24} a="start" c={ink.adapted}>{`◂ off the frame: ${c.lowest_over_truth_median.toFixed(2)}`}</T>);
      });
      const ay = 40 + cells.length * 40;
      out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, ay], [right, ay]]} />);
      [0.1, 0.3, 1, 2].forEach(v => { out.push(<L key={`t${v}`} plain c={ink.axis} sw={1} p={[[x(v), ay], [x(v), ay + 3]]} />); out.push(<Tc key={`tl${v}`} x={x(v)} y={ay + 14} c={ink.axis} lo={1} hi={E - 1}>{String(v)}</Tc>); });
      out.push(<T key="al" x={right} y={ay + 30} a="end" c={ink.muted}>fitted ÷ true DC resistance</T>);
      return out;
    }}
  </Canvas>;
}
export const INTERVAL_KEY = [{ name: 'four-part fit: range of 20 draws, dot = median; an arrowhead: the range leaves the frame', line: true, c: ink.text }, { name: 'six-part fit: the same', line: true, c: ink.shared }, { name: 'lowest-frequency reading (median)', line: true, c: ink.adapted }];

/* ---------------------------------------------------------------- D8: a pulse */
export function PulseFigure() {
  return <Figure id="nti-pulse">
    <Canvas max={320} height={242} label="Schematic of one biphasic current pulse and the electrode's voltage. Top: the current, cathodic first, a short gap, then the anodic phase of equal charge. Bottom: the measured voltage. At each switch it jumps by the access voltage, current times series resistance; between jumps it ramps as the double layer charges. Ten microseconds after the current stops, the access voltage has vanished and what is left is the polarisation, which is compared with the water window's edge.">
      {E => {
        const left = 30, right = E - 8, t = u => left + (right - left) * u;
        const out = [
          <T key="i" x={2} y={12} a="start" c={ink.muted}>current</T>,
          <L key="i0" plain c={ink.axis} sw={1} p={[[left, 44], [right, 44]]} />,
          <L key="ip" plain c={ink.adapted} sw={2.2} p={[[t(0), 44], [t(0.1), 44], [t(0.1), 70], [t(0.4), 70], [t(0.4), 44], [t(0.5), 44], [t(0.5), 18], [t(0.8), 18], [t(0.8), 44], [t(1), 44]]} />,
          <T key="ca" x={t(0.25)} y={84} c={ink.adapted}>cathodic</T>,
          <T key="an" x={t(0.65)} y={14} c={ink.adapted}>anodic</T>,
          <T key="v" x={2} y={104} a="start" c={ink.muted}>measured voltage</T>,
          <L key="v0" plain c={ink.axis} sw={1} p={[[left, 140], [right, 140]]} />,
          <R key="win" x={left} y={196} w={right - left} h={4} c="none" fill={ink.warn} o={0.5} sw={0} />,
          <T key="wl" x={right} y={214} a="end" c={ink.warn}>window edge</T>,
          <L key="vp" plain c={ink.text} sw={2.2} p={[[t(0), 140], [t(0.1), 140], [t(0.1), 160], [t(0.4), 192], [t(0.4), 172], [t(0.5), 172], [t(0.5), 152], [t(0.8), 120], [t(0.8), 140], [t(1), 140]]} />,
          <L key="acc" c={ink.shared} sw={1.2} p={[[t(0.06), 142], [t(0.06), 158]]} />,
          <T key="accl" x={t(0.06) - 2} y={130} a="end" c={ink.shared}>access</T>,
          <C key="emc" x={t(0.42)} y={172} r={3.2} c={ink.shared} fill={ink.shared} />,
          <T key="emcl" x={t(0.44)} y={188} a="start" c={ink.shared}>{sub('V', 'mc')}</T>,
          <T key="tl" x={right} y={230} a="end" c={ink.muted}>time</T>,
        ];
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- D12: the slow-sweep voltammogram */
export function VoltammogramFigure() {
  return <Figure id="nti-cv">
    <Canvas max={320} height={210} label="Schematic of a slow-sweep voltammogram of platinum in saline: current against potential versus silver–silver chloride. The potential sweeps from the cathodic edge of the water window to the anodic edge and back. The upper branch is the anodic sweep, the lower the cathodic sweep. Near the cathodic edge, hydrogen peaks; near the anodic edge, oxide formation and on the way back an oxide reduction peak. The charge under the cathodic branch between the edges, its peaks included, is the storage capacity; it is shaded, between the zero-current line and that branch. Beyond each edge, water reacts and the current grows steeply.">
      {E => {
        const left = 30, right = E - 8, mid = 96, x = v => left + (right - left) * (v + 0.6) / 1.4;
        const up = [], dn = [];
        for (let v = -0.6; v <= 0.8001; v += 0.02) {
          const h = Math.exp(-(((v + 0.45) / 0.06) ** 2)) * 18, ox = v > 0.45 ? (v - 0.45) * 70 : 0, red = Math.exp(-(((v - 0.3) / 0.07) ** 2)) * 26;
          up.push([x(v), mid - 12 - h - ox]);
          dn.push([x(v), mid + 12 + h * 1.1 + red]);
        }
        const fill = [...dn, [x(0.8), mid], [x(-0.6), mid]];
        return [
          <L key="fill" plain c="none" fill={ink.adapted} o={0.3} close p={fill} />,
          <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, mid], [right, mid]]} />,
          <L key="up" plain c={ink.shared} sw={2.2} p={up} />,
          <L key="dn" plain c={ink.adapted} sw={2.2} p={dn} />,
          <L key="e1" plain c={ink.warn} sw={1.2} dash="3 3" p={[[x(-0.6), 16], [x(-0.6), 172]]} />,
          <L key="e2" plain c={ink.warn} sw={1.2} dash="3 3" p={[[x(0.8), 16], [x(0.8), 172]]} />,
          <T key="h" x={x(-0.58)} y={30} a="start" c={ink.neutral}>hydrogen</T>,
          <T key="o" x={x(0.78)} y={30} a="end" c={ink.neutral}>oxide</T>,
          <T key="r" x={x(0.3)} y={166} c={ink.neutral}>oxide reduced</T>,
          <T key="s" x={x(-0.05)} y={150} c={ink.adapted}>shaded: storage</T>,
          <T key="xl" x={right} y={204} a="end" c={ink.muted}>potential vs Ag|AgCl (V)</T>,
          <Tc key="x1" x={x(-0.6)} y={186} c={ink.warn} lo={1} hi={E - 1}>−0.6</Tc>,
          <Tc key="x2" x={x(0.8)} y={186} c={ink.warn} lo={1} hi={E - 1}>+0.8</Tc>,
          <T key="yl" x={left + 4} y={12} a="start" c={ink.muted}>current</T>,
        ];
      }}
    </Canvas>
    <Key items={[{ name: 'sweep towards positive', line: true, c: ink.shared }, { name: 'sweep towards negative', line: true, c: ink.adapted }, { name: 'one source’s window edges', line: true, c: ink.warn, dash: '3 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- D9: the pore ladder */
export function PoreLadderFigure() {
  const tau = 1;
  const times = [0.01, 0.1, 1];
  const prof = times.map(t => Array.from({ length: 41 }, (_, i) => profile(i / 40, t, tau)));
  return <Figure id="nti-pores">
    <Canvas max={320} height={290} label={`One pore of a porous coating, drawn in section: a narrow channel of liquid between the grains of the coating, open to the saline at its mouth and closed by the metal at its sealed bottom, its walls lined by the double layer. Under it, the same pore as a ladder, schematic: liquid resistance along the pore (rungs in a row) and double-layer capacitance to the wall (rungs to ground), from the mouth to the sealed bottom. Below, the double-layer voltage along the pore after a constant current for one hundredth, one tenth and one pore time constant. Early on only the part near the mouth is charged; the mouth is always the most polarised point.`}>
      {E => {
        const left = 20, right = E - 10, y = 98, n = 6, step = (right - left) / n;
        const out = [<T key="m" x={left} y={14} a="start" c={ink.adapted}>mouth</T>, <T key="b" x={right} y={14} a="end" c={ink.neutral}>sealed bottom</T>];
        // the real pore: grains of the coating above and below a channel of liquid, the metal at its far end
        const py0 = 44, half = 4.5, metal = right - 8, grains = [];
        for (let x = left + 4, i = 0; x < metal - 4; x += 7.5, i += 1) {
          const r1 = 4.6 + (i * 37 % 5) * 0.45, r2 = 4.4 + (i * 53 % 5) * 0.5;
          grains.push([x, py0 - half - r1 + 0.8 + (i % 2) * 0.8, r1], [x + 3.7, py0 - half - r1 * 2.1, r1 * 0.85], [x + 2, py0 + half + r2 - 0.8 - (i % 3) * 0.5, r2], [x + 5.5, py0 + half + r2 * 2.1, r2 * 0.85]);
        }
        const circle = ([cx, cy, r]) => `M${(cx + r).toFixed(2)} ${cy.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0`;
        out.push(<Units key="pore">
          <path d={`M${left - 8} ${py0 - half}H${metal}V${py0 + half}H${left - 8}Z`} fill={ink.adapted} fillOpacity={0.2} stroke="none" />
          {grains.map((g, i) => <path key={i} d={circle(g)} fill={ink.fill} stroke={ink.line} {...line(0.8)} />)}
          <path d={`M${left} ${py0 - half}H${metal}M${left} ${py0 + half}H${metal}`} fill="none" stroke={ink.shared} strokeDasharray="2 2" {...line(1.4)} />
          <path d={`M${metal} ${py0 - 24}H${right}V${py0 + 24}H${metal}Z`} fill={ink.neutral} fillOpacity={0.35} stroke={ink.neutral} {...line(1.1)} />
        </Units>);
        out.push(<T key="pl" x={left} y={py0 + 36} a="start" c={ink.muted}>one pore, in section</T>);
        out.push(<T key="ml" x={right} y={py0 + 36} a="end" c={ink.neutral}>metal</T>);
        for (let k = 0; k < n; k += 1) {
          out.push(<Resistor key={`r${k}`} x1={left + k * step + 4} x2={left + (k + 1) * step - 4} y={y} c={ink.adapted} />);
          out.push(<L key={`w${k}`} plain c={ink.neutral} sw={1.4} p={[[left + (k + 1) * step - 4, y], [left + (k + 1) * step, y], [left + (k + 1) * step, y + 12]]} />);
          out.push(<g key={`c${k}`} transform={`rotate(90 ${0} ${0})`} />);
          out.push(<L key={`cp${k}`} plain c={ink.shared} sw={2.2} p={[[left + (k + 1) * step - 7, y + 14], [left + (k + 1) * step + 7, y + 14]]} />);
          out.push(<L key={`cq${k}`} plain c={ink.shared} sw={2.2} p={[[left + (k + 1) * step - 7, y + 19], [left + (k + 1) * step + 7, y + 19]]} />);
        }
        out.push(<L key="wall" plain c={ink.shared} sw={1.4} p={[[left, y + 21], [right, y + 21]]} />);
        out.push(<T key="wl" x={left} y={y + 36} a="start" c={ink.shared}>wall (double layer)</T>);
        const top = 162, bottom = 254, vmax = Math.max(...prof[2]);
        const px = i => left + (right - left) * i / 40, py = v => bottom - (bottom - top) * v / vmax;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />);
        prof.forEach((p, k) => out.push(<L key={`p${k}`} plain c={[ink.muted, ink.neutral, ink.text][k]} sw={2} dash={k === 0 ? '3 3' : k === 1 ? '6 3' : undefined} p={p.map((v, i) => [px(i), py(Math.max(0, v))])} />));
        out.push(<T key="yl" x={left + 4} y={top - 8} a="start" c={ink.muted}>double-layer voltage</T>);
        out.push(<T key="xl" x={right} y={bottom + 14} a="end" c={ink.muted}>mouth → bottom</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'after 0.01 pore time', line: true, c: ink.muted, dash: '3 3' }, { name: 'after 0.1 pore time', line: true, c: ink.neutral, dash: '6 3' }, { name: 'after 1 pore time', line: true, c: ink.text }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- E3: curves against tau_p / t_w */
export function PoreCurvesFigure() {
  const c = e3.curve;
  const ymax = 8;
  const label = `Each reading's charge divided by the true limit, against pore time constant over pulse width, from 0.001 to 1000, in the pore model. The storage rule rises from 1 to ${f1(Math.max(...c.storage))} at the right end; it passes 2 at a ratio of ${f2(e3.storage_crosses_2)}. The reading at 1 over 2 pi times the pulse width rises to at most ${f2(Math.max(...c.naive))}; the reading at 4 over pi squared times the pulse width stays between 1 and ${f3(Math.max(...c.matched))}.`;
  return <Figure id="nti-pore-curves">
    <Canvas max={320} height={200} label={label}>
      {E => {
        const left = 30, right = E - 8, top = 16, bottom = 160;
        const x = v => left + (right - left) * (Math.log10(v) + 3) / 6, y = v => bottom - (bottom - top) * (Math.min(ymax, v) - 0.8) / (ymax - 0.8);
        const line = (vals, col, dash) => <L key={col + dash} plain c={col} sw={2.2} dash={dash} p={c.x.map((v, i) => [v, vals[i]]).filter(([, w], i) => w <= ymax || (i > 0 && vals[i - 1] <= ymax)).map(([v, w]) => [x(v), y(w)])} />;
        const out = [
          <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />,
          <L key="one" plain c={ink.axis} sw={1} dash="2 3" p={[[left, y(1)], [right, y(1)]]} />,
          line(c.storage, ink.adapted), line(c.naive, ink.neutral, '6 3'), line(c.matched, ink.shared),
        ];
        const off = c.x.findIndex((v, i) => c.storage[i] > ymax);
        if (off > 0) out.push(<L key="off" c={ink.adapted} sw={1.6} p={[[x(c.x[off]) + 6, top + 14], [x(c.x[off]) + 6, top - 2]]} />);
        [1, 2, 4, 8].forEach(v => { out.push(<L key={`y${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(v)], [left, y(v)]]} />); out.push(<T key={`yl${v}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.axis}>{String(v)}</T>); });
        [[0.001, '0.001'], [0.1, '0.1'], [10, '10'], [1000, '1000']].forEach(([v, n]) => { out.push(<L key={`x${v}`} plain c={ink.axis} sw={1} p={[[x(v), bottom], [x(v), bottom + 3]]} />); out.push(<Tc key={`xl${v}`} x={x(v)} y={bottom + 14} a={v === 0.001 ? 'start' : 'middle'} c={ink.axis} lo={x(0.001)} hi={E - 1}>{n}</Tc>); });
        out.push(<T key="xt" x={right} y={bottom + 30} a="end" c={ink.muted}>pore time ÷ pulse width</T>);
        out.push(<T key="yt" x={left + 4} y={top - 6} a="start" c={ink.muted}>reading ÷ true limit</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: `storage rule (slow sweep); the arrow: it leaves the frame, reaching ${f1(Math.max(...e3.curve.storage))} at 1000`, line: true, c: ink.adapted }, { name: 'C read at 1 ÷ (2π × width)', line: true, c: ink.neutral, dash: '6 3' }, { name: 'C read at 4 ÷ (π² × width)', line: true, c: ink.shared }]} />
  </Figure>;
}

/** The measured rule against delay / tau_p at three pulse widths. */
export function MeasuredCurveFigure() {
  const curves = e3.measured_curves, widths = Object.keys(curves);
  const ymax = Math.ceil(10 * Math.max(...widths.flatMap(w => curves[w].map(r => r.ratio)))) / 10;
  const m = e3.measured_max;
  const label = `The measured rule's charge divided by the true limit, against the 10 microsecond delay over the pore time constant, for pulses of ${widths.join(', ')} microseconds, in the pore model. Each curve is 1 when the pores are much faster than the delay (right) and rises, as the pores slow, to a level set by how the delay compares with the pulse (left). The largest value on the grid is ${f2(m.value)}, for a ${(m.t_w * 1e6).toFixed(0)} microsecond pulse, where the delay is half the pulse.`;
  return <Figure id="nti-measured">
    <Canvas max={320} height={190} label={label}>
      {E => {
        const left = 30, right = E - 8, top = 16, bottom = 150;
        const x = v => left + (right - left) * (Math.log10(v) + 4) / 5, y = v => bottom - (bottom - top) * (v - 1) / (ymax - 1);
        const cols = [ink.text, ink.shared, ink.adapted], dashes = [undefined, '6 3', '3 3'];
        const out = [<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />];
        widths.forEach((w, k) => out.push(<L key={w} plain c={cols[k]} sw={2.2} dash={dashes[k]} p={curves[w].filter(r => r.delay_over_tau >= 1e-4 && r.delay_over_tau <= 10).map(r => [x(r.delay_over_tau), y(r.ratio)])} />));
        [1, 1 + (ymax - 1) / 2, ymax].forEach(v => { out.push(<L key={`y${v}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(v)], [left, y(v)]]} />); out.push(<T key={`yl${v}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.axis}>{v.toFixed(1)}</T>); });
        [[1e-4, '0.0001'], [0.01, '0.01'], [1, '1'], [10, '10']].forEach(([v, n]) => { out.push(<L key={`x${v}`} plain c={ink.axis} sw={1} p={[[x(v), bottom], [x(v), bottom + 3]]} />); out.push(<Tc key={`xl${v}`} x={x(v)} y={bottom + 14} a={v === 1e-4 ? 'start' : 'middle'} c={ink.axis} lo={x(1e-4)} hi={E - 1}>{n}</Tc>); });
        out.push(<T key="xt" x={right} y={bottom + 30} a="end" c={ink.muted}>delay ÷ pore time</T>);
        out.push(<T key="yt" x={left + 4} y={top - 6} a="start" c={ink.muted}>measured rule ÷ true limit</T>);
        return out;
      }}
    </Canvas>
    <Key items={widths.map((w, k) => ({ name: `pulse ${w} µs`, line: true, c: [ink.text, ink.shared, ink.adapted][k], dash: [undefined, '6 3', '3 3'][k] }))} />
  </Figure>;
}

/* ---------------------------------------------------------------- D10: Shannon's plot */
export function ShannonFigure() {
  const rows = byhand.shannon_table1;
  const label = `Shannon's criterion drawn on logarithmic axes: charge density per phase against charge per phase. Lines of k-Sh = 1.5, 1.75 and 1.8 run diagonally. The seven settings of one 2024 study's table, for a 5 millimetre platinum disc with 100 microsecond pulses, lie on k-Sh from ${rows[0].k_printed} to ${rows[rows.length - 1].k_printed}. The criterion was drawn from cat cortex with platinum electrodes of about 1 millimetre and larger, using geometric area.`;
  return <Figure id="nti-shannon">
    <Canvas max={320} height={226} label={label}>
      {E => {
        const left = 34, right = E - 8, top = 26, bottom = 182, lx = [-0.5, 1.5], ly = [0, 2];
        const x = q => left + (right - left) * (Math.log10(q) - lx[0]) / (lx[1] - lx[0]), y = d => bottom - (bottom - top) * (Math.log10(d) - ly[0]) / (ly[1] - ly[0]);
        const out = [<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />];
        [1.5, 1.75, 1.8].forEach((k, i) => {
          const q1 = Math.max(10 ** lx[0], 10 ** (k - ly[1])), q2 = 10 ** lx[1];
          out.push(<L key={`k${k}`} plain c={ink.warn} sw={i === 1 ? 2 : 1.2} dash={i === 1 ? undefined : '3 3'} p={[[x(q1), y(10 ** k / q1)], [x(q2), y(10 ** k / q2)]]} />);
        });
        rows.forEach((r, i) => out.push(<C key={`p${i}`} x={x(r.q_uC)} y={y(r.d)} r={3.2} c={ink.shared} fill={ink.shared} />));
        [[0.5, '0.5'], [1, '1'], [10, '10']].forEach(([q, n]) => { out.push(<L key={`x${q}`} plain c={ink.axis} sw={1} p={[[x(q), bottom], [x(q), bottom + 3]]} />); out.push(<Tc key={`xl${q}`} x={x(q)} y={bottom + 14} c={ink.axis} lo={1} hi={E - 1}>{n}</Tc>); });
        [1, 10, 100].forEach(d => { out.push(<L key={`y${d}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(d)], [left, y(d)]]} />); out.push(<T key={`yl${d}`} x={left - 5} y={y(d) + 3.5} a="end" c={ink.axis}>{String(d)}</T>); });
        out.push(<T key="xt" x={right} y={bottom + 30} a="end" c={ink.muted}>charge per phase (µC)</T>);
        out.push(<T key="yt" x={left + 4} y={12} a="start" c={ink.muted}>µC/cm² per phase</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'Shannon lines: 1.5 and 1.8 dashed, 1.75 solid', line: true, c: ink.warn }, { name: 'one 2024 study’s seven settings', shape: 'circle', c: ink.shared }]} />
  </Figure>;
}

/** Lab B's traces: underlying and measured voltage. */
export function Traces({ under, meas, fit = false, label }) {
  const n = under.length, step = Math.max(1, Math.floor(n / 600));
  const all = [...under, ...meas], vmax = Math.max(...all.map(Math.abs)) * 1.05;
  return <Canvas max={320} height={170} fit={fit} label={label}>
    {E => {
      const left = 36, right = E - 8, top = 14, bottom = 140, mid = (top + bottom) / 2;
      const x = i => left + (right - left) * i / (n - 1), y = v => mid - (bottom - top) / 2 * v / vmax;
      const pts = arr => { const p = []; for (let i = 0; i < n; i += step) p.push([x(i), y(arr[i])]); return p; };
      const out = [
        <L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top - 4], [left, bottom], [right, bottom]]} />,
        <L key="u" plain c={ink.adapted} sw={1.4} p={pts(under)} />,
        <L key="m" plain c={ink.shared} sw={1.8} dash="5 3" p={pts(meas)} />,
        <T key="yl" x={left + 4} y={top - 2} a="start" c={ink.muted}>µV</T>,
        <T key="xl" x={right} y={bottom + 28} a="end" c={ink.muted}>time (s), 0 to 0.25</T>,
      ];
      [vmax / 1.05, -vmax / 1.05].forEach((v, i) => { out.push(<L key={`y${i}`} plain c={ink.axis} sw={1.2} p={[[left - 3, y(v)], [left, y(v)]]} />); out.push(<T key={`yt${i}`} x={left - 5} y={y(v) + 3.5} a="end" c={ink.axis}>{Math.round(v).toString().replace('-', '−')}</T>); });
      return out;
    }}
  </Canvas>;
}

export { Figure, Key };
