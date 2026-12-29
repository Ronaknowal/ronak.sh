import { Canvas, Figure, ink, L, T, Units, fixed } from './MbxShared.jsx';
import { MembranePatch } from '../anatomy/MembranePatch.jsx';
import { IonChannel } from '../anatomy/IonChannel.jsx';
import { byhand } from '../../../data/membrane-results.js';

/* Two more drawings of the lesson Membrane Biophysics: the membrane as the constant-field
 * (Goldman-Hodgkin-Katz) equation pictures it, and the two transporters that set chloride inside
 * a neuron, beside a GABA-gated channel that passes bicarbonate as well as chloride.
 * Colours keep the page's meanings (MbxShared.jsx): blue potassium, amber sodium, lavender chloride. */

/* ---------------------------------------------------------------- section 3: the constant field */

/** The bilayer cut across, upright (inside left, outside right), with the voltage drawn across it. */
export function ConstantFieldFigure() {
  return <Figure id="field">
    <Canvas label="The membrane as the constant-field equation pictures it, schematic. A lipid bilayer stands upright in the middle, the inside of the cell on the left and the outside on the right, drawn far thicker than its 4 nanometres. Over it, the voltage: flat at minus 65 millivolts in the cytoplasm, flat at 0 in the outside solution, and in between a straight line across the membrane, which is what a constant electric field means. At each face a small box marks the concentration of an ion just inside the membrane, taken to be in proportion to the concentration in the solution beside it. The membrane is drawn the same all the way across: homogeneous." height={212} max={300}>
      {E => {
        const out = [], mx = E / 2, half = 22, top = 30, bot = 150, vy = v => 46 + (0 - v) * 1.2;   // 0 mV at y 46, -65 at y 124
        out.push(<T key="in" x={mx / 2 - 6} y={12} c={ink.text} b>inside</T>);
        out.push(<T key="out" x={mx + mx / 2 + 6} y={12} c={ink.text} b>outside</T>);
        out.push(<Units key="mem"><MembranePatch at={{ x: mx, y: top, rotate: 90, scale: half / 4.95 }} width={(bot - top) / (half / 4.95)} solutions={false} /></Units>);
        // the voltage profile
        out.push(<L key="v" plain c={ink.text} sw={2.2} p={[[6, vy(-65)], [mx - half, vy(-65)], [mx + half, vy(0)], [E - 6, vy(0)]]} />);
        out.push(<T key="vi" x={6} y={vy(-65) - 6} a="start" c={ink.text}>−65 mV</T>);
        out.push(<T key="vo" x={E - 6} y={vy(0) - 6} a="end" c={ink.text}>0 mV</T>);
        // edge concentrations: one small box at each face
        [[mx - half + 3, 140, ink.K], [mx + half - 3, 140, ink.K]].forEach(([x, y, c], i) => out.push(<L key={`b${i}`} plain close c={c} fill={c} o={0.5} sw={1} p={[[x - 2.5, y - 2.5], [x + 2.5, y - 2.5], [x + 2.5, y + 2.5], [x - 2.5, y + 2.5]]} />));
        out.push(<T key="s1" x={mx} y={170} c={ink.text}>straight line across: a constant field</T>);
        out.push(<T key="s2" x={mx} y={184} c={ink.K}>boxes: edge concentrations, in</T>);
        out.push(<T key="s3" x={mx} y={197} c={ink.K}>proportion to the solutions’</T>);
        out.push(<T key="s4" x={mx} y={210} c={ink.muted}>the same all across: homogeneous</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Schematic: the bilayer is about 4 nm thick and is drawn hugely enlarged; the voltage outside the membrane is drawn flat, as the equation takes it. Each label is one of the three assumptions quoted in the text.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- section 8: what sets chloride inside */

/** NKCC1 loads chloride, KCC2 removes it; a GABA-gated channel lets chloride and bicarbonate through. */
export function TransporterFigure() {
  const e37 = byhand.cl_development['37'], e12 = byhand.cl_development['12'];
  return <Figure id="transporters">
    <Canvas label={`What sets chloride inside a neuron, schematic. A patch of membrane, outside above and inside below, with three proteins. On the left, the transporter NKCC1 carries one sodium, one potassium and two chloride ions into the cell together: it loads chloride. In the middle, the transporter KCC2 carries one potassium and one chloride ion out together: it removes chloride. On the right, a GABA-gated channel, open, through which chloride and bicarbonate both pass. Below: while NKCC1 dominates, as early in development, chloride inside is high, 37 millimolar at embryonic day 18; when KCC2 dominates it is low, 12 millimolar at postnatal day 16, which moves chloride's reversal potential at 37 degrees from ${fixed(e37, 1)} to ${fixed(e12, 1)} millivolts with 120 millimolar outside.`} height={232} max={300}>
      {E => {
        const out = [], y0 = 92, k = 2.4, w = (E - 8) / k, xs = [0.17, 0.5, 0.83].map(f => f * w);
        const prot = [{ x: xs[0], kind: 'pump' }, { x: xs[1], kind: 'pump' }, { x: xs[2], kind: 'channel', state: 'open' }];
        out.push(<Units key="mem">
          <MembranePatch at={{ x: 4, y: y0, scale: k }} width={w} proteins={prot} />
          <IonChannel at={{ x: 4 + xs[2] * k, y: y0, scale: k }} state="open" stroke={ink.Cl} />
        </Units>);
        const cx = xs.map(x => 4 + x * k);
        out.push(<T key="o" x={(cx[0] + cx[1]) / 2} y={y0 - 20} c={ink.muted}>outside</T>);
        out.push(<T key="i" x={(cx[0] + cx[1]) / 2} y={y0 + 30} c={ink.muted}>inside</T>);
        // names
        [['NKCC1', 'loads Cl⁻'], ['KCC2', 'removes Cl⁻'], ['GABA channel', 'Cl⁻, HCO₃⁻']].forEach(([n, s], i) => {
          out.push(<T key={`n${i}`} x={cx[i]} y={12} c={ink.text} b>{n}</T>);
          out.push(<T key={`s${i}`} x={cx[i]} y={25} c={ink.Cl}>{s}</T>);
        });
        // NKCC1: down (in); KCC2: up (out); the channel: chloride in, bicarbonate out
        out.push(<L key="a0" c={ink.Cl} sw={2} p={[[cx[0], y0 - 40], [cx[0], y0 + 26]]} />);
        out.push(<T key="t0" x={cx[0] + 4} y={y0 - 44} a="start" c={ink.text}>Na⁺ K⁺ 2Cl⁻</T>);
        out.push(<L key="a1" c={ink.Cl} sw={2} p={[[cx[1], y0 + 26], [cx[1], y0 - 40]]} />);
        out.push(<T key="t1" x={cx[1] + 4} y={y0 + 34} a="start" c={ink.text}>K⁺ Cl⁻</T>);
        out.push(<L key="a2" c={ink.Cl} sw={2} p={[[cx[2] - 6, y0 - 40], [cx[2] - 6, y0 + 26]]} />);
        out.push(<L key="a3" c={ink.neutral} sw={2} dash="3 2" p={[[cx[2] + 6, y0 + 26], [cx[2] + 6, y0 - 40]]} />);
        out.push(<T key="t2" x={cx[2] - 9} y={y0 - 44} a="end" c={ink.Cl}>Cl⁻</T>);
        out.push(<T key="t3" x={cx[2] + 9} y={y0 + 34} a="start" c={ink.neutral}>HCO₃⁻</T>);
        // what follows
        out.push(<T key="y1" x={4} y={160} a="start" c={ink.text} b>NKCC1 ahead: Cl⁻ inside high</T>);
        out.push(<T key="y2" x={4} y={173} a="start" c={ink.Cl}>{`37 mM at E18, E Cl ${fixed(e37, 1)} mV`}</T>);
        out.push(<T key="y3" x={4} y={194} a="start" c={ink.text} b>KCC2 ahead: Cl⁻ inside low</T>);
        out.push(<T key="y4" x={4} y={207} a="start" c={ink.Cl}>{`12 mM at P16, E Cl ${fixed(e12, 1)} mV`}</T>);
        out.push(<T key="sch" x={4} y={226} a="start" c={ink.muted}>schematic; ions drawn as arrows</T>);
        return out;
      }}
    </Canvas>
    <p className="mbx-caption-note">Schematic: the two transporters are drawn as solid proteins and the channel in section; their shapes are not their real structures. The ions each transporter carries per cycle and the channel’s bicarbonate are from Kilb’s review [source: <a href="#ref-kilb">Kilb 2021</a>]; the two ages are Hui and colleagues’ [source: <a href="#ref-hui">Hui et al. 2022</a>]; the reversal potentials use our chosen 120 mM outside [ours].</p>
  </Figure>;
}
