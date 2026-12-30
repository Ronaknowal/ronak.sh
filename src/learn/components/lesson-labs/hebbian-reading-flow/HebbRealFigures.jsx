import { Canvas, Figure, ink, L, T, Units } from './HebbShared.jsx';
import { tone } from '../anatomy/palette.js';
import { Pyramidal, pyramidalPoint } from '../anatomy/NeuronTypes.jsx';
import { Synapse, synapsePoint } from '../anatomy/Synapse.jsx';
import { CortexSlab, cortexPoint } from '../anatomy/CortexSlab.jsx';
import { Micropipette, Microwire, microwirePoint } from '../anatomy/Electrodes.jsx';

/* The real things behind two model pictures of the lesson Hebbian Learning & Synaptic Plasticity,
 * drawn with the anatomy kit: a receiving cell whose inputs end on dendritic spines, with one synapse
 * enlarged (behind "what a synapse can see"), and a pairing experiment in a slice of cortex (behind
 * "the model rule and the measured plasticity"). */

const frame = (key, pts, c, dash, sw = 1) => <L key={key} plain close c={c} sw={sw} dash={dash} p={pts} />;
const ringPts = (x, y, r, n = 28) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);
const bouton = (key, x, y, c) => <L key={key} plain close c={c} fill={c} sw={1} p={ringPts(x, y, 1.9, 12)} />;

/* ---------------------------------------------------------------- a receiving cell and its spines */

export function SpineFigure() {
  return <Figure id="spine">
    <Canvas max={300} height={288} label="The same receiving cell drawn as a real neuron, schematic. On the right a pyramidal cell, its apical dendrite rising from the cell body. Five input axons arrive from the left and end on the dendrite, each with a small swelling, a bouton; the third is highlighted. A circle marks synapse 3 and a zoom below shows it: the bouton of axon 3 above, holding vesicles of transmitter, the cleft, and the head of a spine on the receiving cell's dendrite, its membrane lined with receptors. The spikes of axon 3 arrive at the bouton: that is x 3. The receptors set how much current one spike produces: that is w 3. The receiving cell's own activity, y, starts at its cell body and reaches the spine as the voltage of the dendrite. Everything synapse 3 can use is at this one contact.">
      {E => {
        const out = [], apical = 130, cell = { x: E - 30, y: 190, scale: 0.8 }, ys = [96, 112, 128, 144, 160];
        out.push(<Units key="cell"><Pyramidal at={cell} apical={apical} length={36} collaterals={false} spines stroke={tone.outline} /></Units>);
        const trunkAt = y => pyramidalPoint('trunk', cell, { apical, t: (cell.y - 8 - y) / ((apical - 10) * cell.scale) })[0];
        ys.forEach((y, i) => {
          const sel = i === 2, c = sel ? ink.alto : ink.line, xe = trunkAt(y) - 4;
          out.push(<L key={`ax${i}`} plain c={c} sw={sel ? 1.8 : 1.2} p={[[14, y], [xe - 1.9, y]]} />);
          out.push(bouton(`b${i}`, xe, y, c));
          out.push(<T key={`x${i}`} x={14} y={y - 4} a="start" c={c}>{sel ? 'x₃ → synapse 3' : `x${'₁₂₃₄₅'[i]}`}</T>);
        });
        const s3 = [trunkAt(128) - 4, 128];
        out.push(frame('zc', ringPts(s3[0], s3[1], 7), ink.neutral, '2 2'));
        const sy = { x: 40, y: 213, scale: 0.68 }, pl = sy.x - 44 * sy.scale, pr = sy.x + 44 * sy.scale, pt = sy.y - 54 * sy.scale, pb = sy.y + 48 * sy.scale;
        out.push(frame('zp', [[pl, pt], [pr, pt], [pr, pb], [pl, pb]], ink.neutral, '3 3'));
        out.push(<L key="zl" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[s3[0] - 5, s3[1] + 5], [pr, pt]]} />);
        out.push(<Units key="syn"><Synapse at={sy} receptors stroke={tone.outline} /></Units>);
        const bt = synapsePoint('bouton', sy), rc = synapsePoint('receptor', sy), dn = synapsePoint('dendrite', sy);
        const lx = pr + 6;
        out.push(<T key="lx" x={lx} y={bt[1] + 2} a="start" c={ink.alto}>x₃ arrives</T>);
        out.push(<L key="lxl" plain c={ink.alto} sw={0.8} p={[[lx - 1, bt[1] - 2], [bt[0] + 14 * sy.scale, bt[1] - 2]]} />);
        out.push(<T key="lw" x={lx} y={rc[1] + 12} a="start" c={ink.alto}>w₃: receptors</T>);
        out.push(<L key="lwl" plain c={ink.alto} sw={0.8} p={[[lx - 1, rc[1] + 8], [rc[0] + 10 * sy.scale, rc[1] + 2]]} />);
        out.push(<T key="ly" x={lx} y={dn[1] - 2} a="start" c={ink.neutral}>y: dendrite’s V</T>);
        out.push(<T key="sp" x={lx} y={dn[1] + 12} a="start" c={ink.muted}>on a spine</T>);
        out.push(<T key="yo" x={E - 4} y={262} a="end" c={ink.neutral}>y: its spikes</T>);
        out.push(<T key="rc" x={E - 4} y={278} a="end" c={ink.neutral}>receiving cell</T>);
        return out;
      }}
    </Canvas>
    <p className="hebb-caption-note">Schematic, not to scale: a bouton is about 1 µm across and the cleft about 20 nm, so the zoom is thousands of times the cell’s scale; the dendrite carries far more spines than drawn. In the rate model of this page, one weight wᵢ stands for all the synapses one input makes on the cell.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- a pairing experiment in a slice */

export function PairingFigure() {
  return <Figure id="pairing">
    <Canvas max={300} height={262} label="A pairing experiment, schematic: a slice of cortex with its layers, the surface at the top. Two pyramidal cells in layer 5, each with a glass patch pipette sealed on its cell body, coming down from above. Pipette 1, on the sending cell, makes it spike: it sets the rate of the pairings and the timing of each spike. Pipette 2, on the receiving cell, records the response and can hold the cell's voltage: it sets the depolarisation. A thin metal stimulating electrode, its bare tip in layer 2/3, excites many input axons at once: it sets how many inputs are active together. Each of the four things the experiment sets has a physical place in the set-up.">
      {E => {
        const out = [], sw = E - 16, depth = 150, slab = { x: 8, y: 70, scale: 1 };
        const l5 = cortexPoint('V', slab, { width: sw, depth, white: 12 })[1];
        const xa = 8 + sw * 0.36, xb = 8 + sw * 0.68;
        // label boxes, kept free of the slab's cell texture (slab frame: x - 8, y - 70)
        const boxes = [[xa - 62, l5 + 31, xa - 10, l5 + 49], [xb - 68, l5 + 37, xb - 6, l5 + 55], [6, l5 - 23, 58, l5 - 5]];
        const clear = [[0, -2, sw, 14], ...boxes.map(([x0, y0, x1, y1]) => [x0 - 8, y0 - 70, x1 - 8, y1 - 70])];
        out.push(<Units key="slab"><CortexSlab at={slab} width={sw} depth={depth} white={12} texture={0.7} clear={clear} /></Units>);
        out.push(<Units key="cells">
          <Pyramidal at={{ x: xa, y: l5, scale: 0.8 }} apical={84} length={40} collaterals={false} stroke={ink.alto} />
          <Pyramidal at={{ x: xb, y: l5 + 6, scale: 0.8 }} apical={88} length={36} collaterals={false} stroke={tone.outline} />
        </Units>);
        // pipettes come in from the upper left and upper right, at an angle; their tops end below the labels
        const top = 52, k28 = Math.cos(28 * Math.PI / 180), la = (l5 - 7 - top) / k28, lb = (l5 - 1 - top) / k28;
        const pa = { x: xa - 5, y: l5 - 7, rotate: -28, scale: 1 }, pb = { x: xb + 5, y: l5 - 1, rotate: 28, scale: 1 };
        const sx = 8 + sw * 0.52, sy0 = 70 + depth * 0.24, stim = { x: sx, y: sy0, scale: 1 };
        out.push(<Units key="pip">
          <Micropipette at={pa} length={la} width={9} kind="patch" seal glass={ink.alto} />
          <Micropipette at={pb} length={lb} width={9} kind="patch" seal glass={ink.tenor} />
          <Microwire at={stim} length={sy0 - top} bare={8} width={3} />
        </Units>);
        const st = microwirePoint('tip', stim);
        out.push(<T key="p1" x={6} y={14} a="start" c={ink.alto}>pipette 1:</T>);
        out.push(<T key="p1b" x={6} y={28} a="start" c={ink.alto}>makes it spike</T>);
        out.push(<T key="p1c" x={6} y={42} a="start" c={ink.alto}>(rate, timing)</T>);
        out.push(<T key="p2" x={E - 6} y={14} a="end" c={ink.tenor}>pipette 2:</T>);
        out.push(<T key="p2b" x={E - 6} y={28} a="end" c={ink.tenor}>records, holds</T>);
        out.push(<T key="p2c" x={E - 6} y={42} a="end" c={ink.tenor}>its voltage</T>);
        out.push(<T key="st" x={st[0] - 5} y={54} a="end" c={ink.neutral}>stimulator:</T>);
        out.push(<T key="stb" x={st[0] - 5} y={66} a="end" c={ink.neutral}>many inputs</T>);
        out.push(<T key="la" x={xa - 12} y={l5 + 44} a="end" c={ink.alto}>sending</T>);
        out.push(<T key="lb" x={xb - 8} y={l5 + 50} a="end" c={ink.neutral}>receiving</T>);
        out.push(<T key="ly" x={8} y={l5 - 10} a="start" c={ink.muted}>layer 5</T>);
        return out;
      }}
    </Canvas>
    <p className="hebb-caption-note">Schematic, not to scale. Two ways to drive the input are drawn together: a pipette on one sending cell (a paired recording, as Markram and colleagues made between layer 5 pyramidal cells) or a stimulating electrode that excites many input axons at once. Pipettes are drawn far shorter and steeper than real ones.</p>
  </Figure>;
}
