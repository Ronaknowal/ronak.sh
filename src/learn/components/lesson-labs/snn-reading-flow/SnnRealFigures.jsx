import { Canvas, Figure, ink, L, sub, T, Units } from './SnnShared.jsx';
import { tone } from '../anatomy/palette.js';
import { Neuron, neuronPoint } from '../anatomy/Neuron.jsx';
import { Pyramidal, pyramidalPoint } from '../anatomy/NeuronTypes.jsx';
import { Synapse, synapsePoint } from '../anatomy/Synapse.jsx';
import { BarnOwlHead, owlPoint, NucleusLaminaris, laminarisPoint } from '../anatomy/Laminaris.jsx';
import { ChipPackage, chipPoint } from '../anatomy/Chip.jsx';

/* The real things behind three model pictures of the lesson Spiking Neural Networks (SNNs), drawn
 * with the anatomy kit: two neurons joined by a chemical synapse (behind "two cells and a synapse"),
 * the barn owl's delay lines and coincidence cells (Carr & Konishi 1990), and an event-driven chip
 * whose cores keep their own memory (behind "costs"). */

/** A closed path through points: a frame drawn as a path, not as a rect. */
const frame = (key, pts, c, dash, sw = 1) => <L key={key} plain close c={c} sw={sw} dash={dash} p={pts} />;
const ringPts = (x, y, r, n = 28) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);

/* ---------------------------------------------------------------- two real cells and their synapse */

export function RealSynapseFigure() {
  return <Figure id="real-synapse">
    <Canvas max={300} height={252} label="Two real neurons, schematic. Upper left, cell 1: its cell body with dendrites, and the axon leaving from the axon hillock, where its spikes start, running to the right. Right, cell 2, a pyramidal cell with its apical dendrite rising from the cell body. Cell 1's axon ends on cell 2's dendrite. A circle marks the contact, and a zoom below shows it as an electron micrograph would: cell 1's bouton above, filled with vesicles of transmitter, the narrow cleft, and below it the head of a spine on cell 2's dendrite, its membrane lined with receptors. A spike arriving at the bouton releases transmitter; the receptors open and a current flows into cell 2. In the model that current is I syn, and the synapse's strength is the weight w j.">
      {E => {
        const out = [];
        const c1 = { x: 42, y: 62, scale: 1 }, apical = 100, c2 = { x: E - 36, y: 166, scale: 0.85 };
        const target = pyramidalPoint('trunk', c2, { apical, t: 0.55 });
        const ang = Math.atan2(target[1] - c1.y, target[0] - 2 - c1.x) * 180 / Math.PI;
        const len = Math.hypot(target[0] - 2 - c1.x, target[1] - c1.y) - 20;
        out.push(<Units key="cells">
          <Pyramidal at={c2} apical={apical} length={34} collaterals={false} stroke={tone.outline} />
          <Neuron at={c1} axon={ang} length={len} myelin={false} stroke={ink.A} />
        </Units>);
        const hl = neuronPoint('hillock', c1, { axon: ang });
        // the contact and its zoom
        const zc = [target[0] - 5, target[1]], zr = 8;
        out.push(frame('zc', ringPts(zc[0], zc[1], zr), ink.neutral, '2 2'));
        const sy = { x: 58, y: 184, scale: 0.74 }, pl = sy.x - 44 * sy.scale, pr = sy.x + 44 * sy.scale, pt = sy.y - 54 * sy.scale, pb = sy.y + 48 * sy.scale;
        out.push(frame('zp', [[pl, pt], [pr, pt], [pr, pb], [pl, pb]], ink.neutral, '3 3'));
        out.push(<L key="zl" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[zc[0] - 3, zc[1] + zr], [pr, pt]]} />);
        out.push(<Units key="syn"><Synapse at={sy} release receptors stroke={tone.outline} accent={ink.A} /></Units>);
        const bout = synapsePoint('bouton', sy), cleft = synapsePoint('cleft', sy), head = synapsePoint('spineHead', sy), rec = synapsePoint('receptor', sy), den = synapsePoint('dendrite', sy);
        out.push(<T key="c1" x={c1.x} y={12} c={ink.A}>cell 1</T>);
        out.push(<T key="hl" x={6} y={116} a="start" c={ink.warn}>axon hillock: V &gt; θ</T>);
        out.push(<L key="hll" plain c={ink.warn} sw={0.9} p={[[hl[0] + 6, 106], [hl[0] + 1, hl[1] + 3]]} />);
        out.push(<T key="ax" x={88} y={48} a="start" c={ink.A}>axon: spike, delayed</T>);
        out.push(<T key="c2" x={c2.x} y={246} c={ink.neutral}>cell 2</T>);
        out.push(<T key="de" x={c2.x - 34} y={66} a="end" c={ink.neutral}>its dendrite</T>);
        out.push(<L key="del" plain c={ink.neutral} sw={0.8} p={[[c2.x - 32, 63], [target[0] - 1, target[1] - 16]]} />);
        const lx = pr + 6;
        out.push(<T key="bo" x={lx} y={bout[1] + 4} a="start" c={ink.A}>bouton</T>);
        out.push(<L key="bol" plain c={ink.A} sw={0.8} p={[[lx - 1, bout[1]], [bout[0] + 15 * sy.scale, bout[1]]]} />);
        out.push(<T key="cl" x={lx} y={cleft[1] + 4} a="start" c={ink.neutral}>cleft</T>);
        out.push(<T key="re" x={lx} y={rec[1] + 18} a="start" c={ink.model}>{sub('receptors: w', 'j')}</T>);
        out.push(<L key="rel" plain c={ink.model} sw={0.8} p={[[lx - 1, rec[1] + 14], [rec[0] + 10 * sy.scale, rec[1] + 2]]} />);
        out.push(<T key="sp" x={lx} y={head[1] + 28} a="start" c={ink.neutral}>spine</T>);
        out.push(<T key="is" x={lx} y={den[1] + 24} a="start" c={ink.model}>{sub('current: I', 'syn')}</T>);
        return out;
      }}
    </Canvas>
    <p className="snn-caption-note">Schematic, not to scale: a real bouton is about 1 µm across and the cleft about 20 nm, so the zoom is several thousand times the cells’ scale, and the axon is drawn far shorter than most are. The model of the next drawing keeps three things from this: a delay on the axon, a weight at the synapse and a current into cell 2.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- the barn owl's delay lines */

export function OwlFigure() {
  return <Figure id="owl">
    <Canvas max={300} height={292} label="Left: a barn owl's head from the front, with its heart-shaped facial disc. Sound arrives from the owl's right, which is on the viewer's left, and reaches the right ear first. A dashed line leads from the owl's brainstem to the right: nucleus laminaris of the left side, cut across, about 700 micrometres from its dorsal face at the top to its ventral face at the bottom. Axons from the left ear's side enter from the dorsal face and run down; axons from the right ear's side enter from the ventral face and run up. Each axon gives a branch to every cell it passes, so a cell near the dorsal face hears the left ear early and the right ear late. Sound from the right reaches the right ear first, and the late right-ear spikes then meet the left-ear spikes at a dorsal cell, which fires most: the highlighted cell. The depth of the cell that fires reads out the time difference.">
      {E => {
        const out = [], owl = { x: 50, y: 58, scale: 1.25 };
        const nl = { x: E - 100, y: 64, scale: 1 }, W = 62, D = 150;
        out.push(<Units key="owl"><BarnOwlHead at={owl} earColour={{ right: ink.B, left: ink.A }} /></Units>);
        const eR = owlPoint('earRight', owl), eL = owlPoint('earLeft', owl), bs = owlPoint('brainstem', owl);
        // sound from the owl's right: wavefronts arriving from the left of the drawing
        [0, 1, 2].forEach(k => { const x = 4 + k * 5; out.push(<L key={`w${k}`} plain c={ink.B} sw={1.1} p={[[x, eR[1] - 14 + k * 2], [x + 3, eR[1]], [x, eR[1] + 14 - k * 2]]} />); });
        out.push(<T key="er" x={4} y={14} a="start" c={ink.B}>right ear first</T>);
        out.push(<L key="erl" plain c={ink.B} sw={0.8} p={[[22, 18], [eR[0] - 0.5, eR[1] - 6]]} />);
        out.push(<T key="el" x={eL[0] + 10} y={32} a="start" c={ink.A}>left ear</T>);
        out.push(<L key="ell" plain c={ink.A} sw={0.8} p={[[eL[0] + 9, 30], [eL[0] + 1, eL[1] - 6]]} />);
        out.push(<T key="ow" x={owl.x} y={106} c={ink.muted}>barn owl</T>);
        out.push(<T key="snd" x={4} y={120} a="start" c={ink.B}>sound from</T>);
        out.push(<T key="snd2" x={4} y={134} a="start" c={ink.B}>its right</T>);
        // one dashed line from the brainstem to the nucleus
        out.push(<L key="bs" plain close c={ink.neutral} sw={1} p={[[bs[0] + 3, bs[1] - 2], [bs[0] + 7, bs[1] - 2], [bs[0] + 7, bs[1] + 2], [bs[0] + 3, bs[1] + 2]]} />);
        out.push(<L key="z1" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[bs[0] + 7, bs[1]], [nl.x - 3, nl.y + 80]]} />);
        out.push(<Units key="nl"><NucleusLaminaris at={nl} width={W} depth={D} axons={2} ipsiColour={ink.A} contraColour={ink.B} highlight={0} highlightColour={ink.warn} /></Units>);
        const ip = laminarisPoint('ipsi', nl, { width: W, depth: D }), co = laminarisPoint('contra', nl, { width: W, depth: D }), hc = laminarisPoint('cell', nl, { width: W, depth: D, index: 0 });
        out.push(<T key="h1" x={nl.x + W / 2 - 4} y={12} c={ink.text} b>nucleus laminaris</T>);
        out.push(<T key="ip" x={ip[0] - 4} y={nl.y - 14} a="start" c={ink.A}>from left ear</T>);
        out.push(<T key="co" x={co[0] + 4} y={nl.y + D + 24} a="end" c={ink.B}>from right ear</T>);
        out.push(<T key="do" x={nl.x - 6} y={nl.y + 4} a="end" c={ink.muted}>dorsal</T>);
        out.push(<T key="ve" x={nl.x - 6} y={nl.y + D + 4} a="end" c={ink.muted}>ventral</T>);
        // the depth bracket: 700 µm
        const bx = nl.x + W + 8;
        out.push(<L key="br" plain c={ink.neutral} sw={1} p={[[bx - 3, nl.y], [bx, nl.y], [bx, nl.y + D], [bx - 3, nl.y + D]]} />);
        out.push(<T key="bt" x={bx + 3} y={nl.y + D / 2 - 4} a="start" c={ink.neutral}>700</T>);
        out.push(<T key="bu" x={bx + 3} y={nl.y + D / 2 + 10} a="start" c={ink.neutral}>µm</T>);
        out.push(<T key="fi" x={nl.x - 6} y={hc[1] + 12} a="end" c={ink.warn}>fires</T>);
        out.push(<L key="fil" plain c={ink.warn} sw={0.8} p={[[nl.x - 4, hc[1] + 8], [hc[0] - 3.5, hc[1] + 1]]} />);
        out.push(<T key="n1" x={4} y={266} a="start" c={ink.neutral}>160 µs of travel across the nucleus;</T>);
        out.push(<T key="n2" x={4} y={282} a="start" c={ink.neutral}>which depth fires: the time difference</T>);
        return out;
      }}
    </Canvas>
    <p className="snn-caption-note">Schematic, not to scale, after the circuit Carr and Konishi (1990) described in the barn owl: the real nucleus holds many more cells and axons than the five cells and two axons a side drawn here, and the axons are drawn straight. The numbers are theirs [source: Carr &amp; Konishi 1990]. The owl’s face is drawn from the front, so its right ear is on your left.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- an event-driven chip */

export function ChipFigure() {
  return <Figure id="chip">
    <Canvas max={300} height={222} label="Left: a chip in its package, its lid cut away to show the silicon die, which is divided into a grid of sixteen cores; one core is highlighted. Right, an enlargement of that core: its own memory holds the weights of its synapses and the state of its cells (voltage and synaptic current). An event from a cell on another core arrives through the router; the core looks up that source's row of weights in its own memory and adds each weight to its cells' currents. When one of its cells spikes, it sends one small event out to the cores that need it. Schematic, not the layout of any particular chip.">
      {E => {
        const out = [], ck = 0.78, ch = { x: 44, y: 96, scale: ck }, w = 76, opts = { w, h: w, die: 0.66, cores: [4, 4] };
        out.push(<Units key="chip"><ChipPackage at={ch} w={w} h={w} pins={10} die={0.66} cores={[4, 4]} highlight={[2, 1]} highlightColour={ink.A} /></Units>);
        const core = chipPoint('core', ch, { ...opts, index: [2, 1] });
        out.push(<T key="h1" x={4} y={14} a="start" c={ink.text} b>a chip, lid off</T>);
        out.push(<T key="cg" x={4} y={30} a="start" c={ink.muted}>die: 16 cores</T>);
        // the enlarged core
        const x0 = Math.max(90, E - 160), x1 = E - 4, y0 = 30, y1 = 212;
        out.push(frame('cf', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ink.A, undefined, 1.4));
        out.push(<L key="z1" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[core[0] + 2, core[1] - 2], [x0, y0]]} />);
        out.push(<L key="z2" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[core[0] + 2, core[1] + 2], [x0, y1]]} />);
        out.push(<T key="ct" x={(x0 + x1) / 2} y={y0 - 6} c={ink.A}>one core</T>);
        // its memory: a grid of weights, rows = source cells
        const mx0 = x0 + 8, mx1 = x1 - 8, my0 = y0 + 26, rows = 5, cols = 6, rh = 8, cw = (mx1 - mx0) / cols;
        out.push(<T key="mt" x={mx0} y={my0 - 6} a="start" c={ink.neutral}>own memory: weights</T>);
        for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
          const lit = r === 2;
          out.push(<L key={`m${r}${c}`} plain close c={lit ? ink.A : ink.axis} sw={lit ? 1.2 : 0.8} fill={lit ? ink.A : 'none'} o={lit ? 0.25 : 0} p={[[mx0 + c * cw + 1, my0 + r * rh + 1], [mx0 + (c + 1) * cw - 1, my0 + r * rh + 1], [mx0 + (c + 1) * cw - 1, my0 + (r + 1) * rh - 1], [mx0 + c * cw + 1, my0 + (r + 1) * rh - 1]]} />);
        }
        const sy0 = my0 + rows * rh + 24;
        out.push(<T key="st" x={mx0} y={sy0 - 6} a="start" c={ink.neutral}>{sub('cell states: V, I', 'syn')}</T>);
        for (let c = 0; c < cols; c += 1) out.push(<L key={`s${c}`} plain close c={ink.solver} sw={0.8} p={[[mx0 + c * cw + 1, sy0], [mx0 + (c + 1) * cw - 1, sy0], [mx0 + (c + 1) * cw - 1, sy0 + 10], [mx0 + c * cw + 1, sy0 + 10]]} />);
        // the event in and out
        const ey = my0 + 2.5 * rh;
        out.push(<L key="ein" c={ink.A} sw={1.6} p={[[x0 - 2, y1 - 40], [x0 + 4, y1 - 40], [x0 + 4, ey], [mx0 - 1, ey]]} />);
        out.push(<T key="ei" x={x0 + 10} y={y1 - 50} a="start" c={ink.A}>event in:</T>);
        out.push(<T key="ei2" x={x0 + 10} y={y1 - 36} a="start" c={ink.A}>“cell 3 fired”</T>);
        out.push(<T key="eo" x={x0 + 10} y={y1 - 10} a="start" c={ink.muted}>spikes out: events</T>);
        return out;
      }}
    </Canvas>
    <p className="snn-caption-note">Schematic, not the layout of any particular chip; the number of cores and the sizes are ours. The point it shows: each core keeps its weights and states beside its own arithmetic, so a spike travels as one small message, and the core then reads one row of weights.</p>
  </Figure>;
}
