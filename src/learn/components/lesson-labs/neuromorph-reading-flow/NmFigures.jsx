import { Canvas, C, Figure, ink, Key, L, Mark, R, sub, T, Tc, fixed, Units } from './NmShared.jsx';
import { line } from '../anatomy/palette.js';
import { Capacitor, Dot, Ground, MOS, OpAmp } from '../anatomy/CircuitSymbols.jsx';
import { ChipPackage, chipPoint, Enclosure, PCB } from '../anatomy/Chip.jsx';
import { odinPower } from '../../../data/neuromorph-model.js';
import { nm } from '../../../data/neuromorph-results.js';

/* Drawings of the lesson Neuromorphic Computing. Plotted values are read from neuromorph-results.js
 * (the saved runs) or computed by neuromorph-model.js; nothing measured is typed in.
 * Colours: amber = events and spikes; blue = the clocked, dense or conventional machine;
 * lavender = the hand-made coincidence table; warn = leakage and losses; grey = structure and static parts. */

function Box({ x, y, w, h, c, lines, o = 0.08, first = true }) {
  return <g>
    <R x={x} y={y} w={w} h={h} c={c} fill={c} o={o} sw={1.5} r={3} />
    {lines.map((t, i) => <T key={i} x={x + w / 2} y={y + h / 2 + 4 + (i - (lines.length - 1) / 2) * 13.5} c={i === 0 && first ? c : ink.neutral}>{t}</T>)}
  </g>;
}
const tick = (key, x, y, c, h = 9, sw = 2) => <L key={key} plain c={c} sw={sw} p={[[x, y - h / 2], [x, y + h / 2]]} />;

/* ---------------------------------------------------------------- the van */

export function VanFigure() {
  return <Figure id="van">
    <Canvas label="The milk van's round. A street of eight houses. The full round, drawn as a dashed blue loop, stops at every house. Three houses have a note in a bottle, drawn amber; the van with notes drives only to those three, but looks each note up in the order book in its cab. Every house has a cool box topped up each morning. The van's battery feeds a fridge unit and lights while it is switched on." height={232} max={300}>
      {E => {
        const out = [], l = 14, r = E - 14, n = 8, step = (r - l) / n, y = 70;
        const notes = [1, 4, 6];
        out.push(<L key="round" plain c={ink.B} sw={1.4} dash="5 4" p={[[l, y + 26], [r, y + 26]]} />);
        out.push(<T key="rt" x={l} y={y + 44} a="start" c={ink.B}>the full round: every house</T>);
        for (let k = 0; k < n; k += 1) {
          const x = l + step * (k + 0.5), on = notes.includes(k);
          out.push(<L key={`h${k}`} plain close c={on ? ink.A : ink.line} fill={ink.fill} sw={1.5} p={[[x - 9, y], [x - 9, y - 16], [x, y - 25], [x + 9, y - 16], [x + 9, y]]} />);
          out.push(<R key={`b${k}`} x={x - 4} y={y + 3} w={8} h={6} c={ink.line} r={1} />);
          if (on) out.push(<C key={`n${k}`} x={x} y={y - 32} r={3.4} c={ink.A} fill={ink.A} />);
        }
        out.push(<T key="nt" x={E / 2} y={y - 46} c={ink.A}>notes (events): three houses</T>);
        out.push(<T key="ct" x={l} y={y + 62} a="start" c={ink.neutral}>a cool box at every house</T>);
        const vx = l + 8, vy = 160;
        out.push(<R key="van" x={vx} y={vy} w={72} h={30} c={ink.A} fill={ink.A} o={0.1} r={4} />);
        out.push(<T key="vt" x={vx + 36} y={vy + 19} c={ink.A}>van</T>);
        out.push(<R key="book" x={vx + 86} y={vy} w={Math.min(96, E - vx - 98)} h={30} c={ink.solver} fill={ink.solver} o={0.1} r={3} />);
        out.push(<T key="bt" x={vx + 86 + Math.min(96, E - vx - 98) / 2} y={vy + 19} c={ink.text}>order book</T>);
        out.push(<T key="bat" x={vx} y={vy + 48} a="start" c={ink.warn}>battery: fridge, lights</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- two machines */

export function MachinesFigure() {
  return <Figure id="machines">
    <Canvas label="Two machines drawn as hardware. Top: a conventional computer's board: a processor chip and, beside it, two memory chips that hold all the weights, joined by the copper traces of a bus; a crystal next to the processor gives the clock. Every weight must cross the bus to be used. Bottom: a neuromorphic chip, its lid cut away to show the silicon die tiled with cores; one core is enlarged beside it: its synapse memory, an array of memory cells, sits right beside the logic of its cells. Spikes travel from core to core across the die as events, drawn as amber arrows; there is no shared bus to the weights." height={E => 304} max={300}>
      {E => {
        const out = [], bw = E - 8, by = 26, bh = 84;
        // the conventional board: processor, clock crystal, two memory chips, the bus between them
        const cpu = { x: 4 + bw * 0.24, y: by + bh / 2 + 4 }, m1 = { x: 4 + bw * 0.7, y: by + bh / 2 + 4 }, m2 = { x: 4 + bw * 0.86, y: by + bh / 2 + 4 };
        const busX0 = cpu.x + 22, busX1 = m1.x - 14, bus = [-8, -3, 2, 7].map(d => [[busX0, cpu.y + d], [busX1, cpu.y + d]]);
        out.push(<Units key="board">
          <PCB at={{ x: 4, y: by }} w={bw} h={bh} stroke={ink.solver} fill={ink.fill} traces={[[[m1.x + 9, cpu.y - 12], [m2.x - 9, cpu.y - 12]], [[m1.x + 9, cpu.y + 12], [m2.x - 9, cpu.y + 12]]]} />
          <path d={bus.map(([[x0, y0], [x1, y1]]) => `M${x0} ${y0}H${x1}`).join('')} fill="none" stroke={ink.B} {...line(1.6)} />
          <ChipPackage at={cpu} w={34} h={34} pins={7} lead={3} stroke={ink.B} />
          <ChipPackage at={m1} w={18} h={34} kind="soic" pins={7} lead={2.6} stroke={ink.solver} />
          <ChipPackage at={m2} w={18} h={34} kind="soic" pins={7} lead={2.6} stroke={ink.solver} />
          <rect x={cpu.x - 38} y={cpu.y - 6} width={10} height={12} rx={4} fill={ink.ground} stroke={ink.B} {...line(1)} />
        </Units>);
        out.push(<T key="t1" x={E / 2} y={14} c={ink.B}>conventional: weights across a bus</T>);
        out.push(<T key="cpuT" x={cpu.x} y={by + bh + 15} c={ink.B}>processor</T>);
        out.push(<T key="memT" x={(m1.x + m2.x) / 2} y={by + bh + 15} c={ink.solver}>memory: weights</T>);
        out.push(<T key="busT" x={(busX0 + busX1) / 2} y={cpu.y - 14} c={ink.B}>bus</T>);
        out.push(<T key="clk" x={cpu.x - 33} y={cpu.y + 24} c={ink.B}>clock</T>);
        // the neuromorphic chip: die tiled with cores, one enlarged
        const y2 = 166, cw = Math.min(96, E * 0.38), chip = { x: 4 + cw / 2 + 4, y: y2 + cw / 2 }, opts = { w: cw, h: cw, die: 0.82, cores: [4, 4], index: [1, 1] };
        const core = chipPoint('core', chip, opts), [dx, dy] = chipPoint('die', chip, opts), [ds] = chipPoint('dieSize', chip, opts), cs = ds / 4;
        const ev = [[1, 1, 2, 1], [2, 1, 2, 2], [2, 2, 3, 3], [1, 1, 0, 2]].map(([a, b, c2, d]) => [chipPoint('core', chip, { ...opts, index: [a, b] }), chipPoint('core', chip, { ...opts, index: [c2, d] })]);
        const zx = chip.x + cw / 2 + 22, zw = E - 4 - zx, zy = y2 + 12, zh = cw - 18;
        out.push(<Units key="chip">
          <ChipPackage at={chip} {...opts} pins={9} lead={4} stroke={ink.solver} highlight={[1, 1]} highlightColour={ink.A} />
          {/* the enlarged core: an array of memory cells beside the cells' logic */}
          <rect x={zx} y={zy} width={zw} height={zh} rx={1} fill={ink.fill} stroke={ink.A} {...line(1.2)} />
          <path d={Array.from({ length: 7 }, (_, i) => `M${zx + 4} ${zy + 8 + i * (zh - 16) / 6}H${zx + zw * 0.58}`).join('') + Array.from({ length: 9 }, (_, i) => `M${zx + 4 + i * (zw * 0.58 - 4) / 8} ${zy + 8}V${zy + zh - 8}`).join('')} fill="none" stroke={ink.solver} strokeOpacity={0.7} {...line(0.6)} />
          <rect x={zx + zw * 0.64} y={zy + 8} width={zw * 0.32} height={zh - 16} rx={1} fill={ink.solver} fillOpacity={0.12} stroke={ink.solver} {...line(0.8)} />
          <path d={`M${core[0] + cs / 2} ${core[1] - cs / 2}L${zx} ${zy}M${core[0] + cs / 2} ${core[1] + cs / 2}L${zx} ${zy + zh}`} fill="none" stroke={ink.A} strokeOpacity={0.7} {...line(0.8)} />
        </Units>);
        ev.forEach(([p, q], i) => out.push(<L key={`ev${i}`} c={ink.A} sw={1.7} head={4.5} p={[[p[0] + (q[0] - p[0]) * 0.12, p[1] + (q[1] - p[1]) * 0.12], [p[0] + (q[0] - p[0]) * 0.92, p[1] + (q[1] - p[1]) * 0.92]]} />));
        out.push(<T key="t2" x={E / 2} y={y2 - 22} c={ink.A}>neuromorphic: memory beside each core</T>);
        out.push(<T key="z1" x={zx + zw * 0.31} y={y2 - 7} c={ink.solver}>synapse</T>);
        out.push(<T key="z2" x={zx + zw * 0.31} y={y2 + 6} c={ink.solver}>memory</T>);
        out.push(<T key="z3" x={zx + zw * 0.8} y={y2 + 6} c={ink.solver}>logic</T>);
        out.push(<T key="e1" x={4} y={y2 + cw + 18} a="start" c={ink.A}>spikes cross the die as events</T>);
        return out;
      }}
    </Canvas>
    <p className="nm-caption-note">Schematic, not to scale: no real chip's layout is copied; the die is drawn large in its package, with sixteen cores.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- ODIN as a chip */

export function OdinChipFigure() {
  return <Figure id="odin-chip">
    <Canvas label="ODIN drawn at three zoom levels, schematic. Left: the chip in its package with the lid cut away, the small silicon die in the middle wired to the leads. Middle: the die, a single core. Right: the core's parts: the synapse memory, the largest block, holding 64k synapses of 4 bits each (a 3-bit weight and one bit that switches learning on or off), one row per source cell; the neuron memory beside it, holding the state of the 256 cells; and the controller, which takes events from the scheduler, reads a row of weights and updates each target cell's state in turn. Events arrive as addresses on the input side and leave as addresses on the output side." height={226} max={300}>
      {E => {
        const out = [], pw = Math.min(70, E * 0.27), pkg = { x: 4 + pw / 2 + 4, y: 40 + pw / 2 }, po = { w: pw, h: pw, die: 0.34 };
        const [dx, dy] = chipPoint('die', pkg, po), [ds] = chipPoint('dieSize', pkg, po);
        const cx0 = pkg.x + pw / 2 + 26, cw = E - 4 - cx0, cy0 = 30, ch = 150;
        const syn = [cx0 + 6, cy0 + 22, cw * 0.5, ch - 44], neu = [cx0 + cw * 0.56, cy0 + 22, cw * 0.41, (ch - 44) * 0.42], ctl = [cx0 + cw * 0.56, cy0 + 22 + (ch - 44) * 0.52, cw * 0.41, (ch - 44) * 0.48];
        out.push(<Units key="pkg">
          <ChipPackage at={pkg} {...po} pins={8} lead={4} stroke={ink.solver} />
          <path d={`M${dx + ds} ${dy}L${cx0} ${cy0}M${dx + ds} ${dy + ds}L${cx0} ${cy0 + ch}`} fill="none" stroke={ink.muted} strokeDasharray="3 2" {...line(0.8)} />
          <rect x={cx0} y={cy0} width={cw} height={ch} fill={ink.fill} stroke={ink.solver} {...line(1.2)} />
          {/* the synapse memory: an array of cells, one row per source */}
          <rect x={syn[0]} y={syn[1]} width={syn[2]} height={syn[3]} fill={ink.solver} fillOpacity={0.08} stroke={ink.solver} {...line(0.9)} />
          <path d={Array.from({ length: 9 }, (_, i) => `M${syn[0]} ${syn[1] + (i + 1) * syn[3] / 10}h${syn[2]}`).join('') + Array.from({ length: 7 }, (_, i) => `M${syn[0] + (i + 1) * syn[2] / 8} ${syn[1]}v${syn[3]}`).join('')} fill="none" stroke={ink.solver} strokeOpacity={0.45} {...line(0.5)} />
          <rect x={syn[0]} y={syn[1] + 3 * syn[3] / 10} width={syn[2]} height={syn[3] / 10} fill={ink.A} fillOpacity={0.35} stroke={ink.A} {...line(0.9)} />
          <rect x={neu[0]} y={neu[1]} width={neu[2]} height={neu[3]} fill={ink.solver} fillOpacity={0.12} stroke={ink.solver} {...line(0.9)} />
          <rect x={ctl[0]} y={ctl[1]} width={ctl[2]} height={ctl[3]} fill={ink.B} fillOpacity={0.1} stroke={ink.B} {...line(0.9)} />
        </Units>);
        out.push(<L key="in" c={ink.A} sw={1.4} head={4} p={[[cx0 - 18, cy0 + ch - 10], [ctl[0] + 6, cy0 + ch - 10], [ctl[0] + 6, ctl[1] + ctl[3]]]} />);
        out.push(<L key="out" c={ink.A} sw={1.4} head={4} p={[[ctl[0] + ctl[2] - 6, ctl[1] + ctl[3]], [ctl[0] + ctl[2] - 6, cy0 + ch + 18]]} />);
        out.push(<T key="pt" x={pkg.x} y={24} c={ink.muted}>the chip</T>);
        out.push(<T key="dt" x={cx0 + cw / 2} y={cy0 - 8} c={ink.muted}>the die: one core</T>);
        out.push(<T key="s1" x={cx0 + 5} y={syn[1] - 6} a="start" c={ink.solver}>synapse memory</T>);
        out.push(<T key="s2" x={cx0} y={cy0 + ch + 15} a="start" c={ink.A}>one row per source</T>);
        out.push(<T key="n1" x={neu[0] + neu[2] / 2} y={neu[1] + neu[3] / 2 - 2} c={ink.solver}>cell</T>);
        out.push(<T key="n2" x={neu[0] + neu[2] / 2} y={neu[1] + neu[3] / 2 + 11} c={ink.solver}>state</T>);
        out.push(<T key="c1" x={ctl[0] + ctl[2] / 2} y={ctl[1] + ctl[3] / 2 + 4} c={ink.B}>control</T>);
        out.push(<T key="it" x={4} y={cy0 + ch - 14} a="start" c={ink.A}>events in</T>);
        out.push(<T key="ot" x={ctl[0] + ctl[2] - 12} y={cy0 + ch + 31} a="end" c={ink.A}>events out</T>);
        return out;
      }}
    </Canvas>
    <p className="nm-caption-note">Schematic: the blocks' sizes and places are not ODIN's layout. ODIN takes 0.086 mm² of silicon in a 28 nm process, as its paper's title gives; the package is drawn many times larger than that.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- a digital core */

export function CoreFigure() {
  return <Figure id="core">
    <Canvas label="A digital neuromorphic core, drawn after ODIN. An input event arrives as the address of the cell that spiked. The scheduler queues it. The synapse memory holds one row of weights per source cell; the row is read. For each target cell, the update logic reads that cell's state from the neuron memory, adds the weight, compares with the threshold and writes the state back. A cell that crosses the threshold sends its own address out as an event, to the router and other cores." height={300} max={300}>
      {E => {
        const out = [], w = Math.min(190, E - 96), x = Math.max(8, (E - w - 70) / 2), cx = x + w / 2;
        const rows = [['input event', 'address of the source'], ['scheduler', 'queue of events'], ['synapse memory', 'one row per source'], ['update logic', 'add, test, write'], ['output event', 'address, to the router']];
        const colours = [ink.A, ink.solver, ink.solver, ink.solver, ink.A];
        rows.forEach(([a, b], i) => {
          out.push(<Box key={`b${i}`} x={x} y={8 + i * 56} w={w} h={38} c={colours[i]} lines={[a, b]} />);
          if (i < rows.length - 1) out.push(<L key={`a${i}`} c={ink.line} p={[[cx, 46 + i * 56], [cx, 62 + i * 56]]} />);
        });
        const nx = x + w + 6;
        out.push(<R key="nm" x={nx} y={8 + 3 * 56} w={60} h={38} c={ink.solver} fill={ink.solver} o={0.15} r={3} />);
        out.push(<T key="nmt" x={nx + 30} y={8 + 3 * 56 + 16} c={ink.text}>state</T>);
        out.push(<T key="nmt2" x={nx + 30} y={8 + 3 * 56 + 30} c={ink.neutral}>memory</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one event traced */

export function TraceFigure() {
  return <Figure id="trace">
    <Canvas label="One event traced through the core, four stages. 1: the address of source cell 3 arrives. 2: row 3 of the synapse memory is read, giving the weights to cells 0, 1 and 2. 3: for each of the three targets the state is read, the weight added, the threshold compared and the state written back: three state reads and three writes. 4: target 1 crossed its threshold, so its address leaves as an event. Memory accesses: one row read, three state reads, three state writes." height={266} max={300}>
      {E => {
        const out = [], l = 12, r = E - 12, colW = (r - l - 24) / 3;
        const stage = (i, title, y) => out.push(<T key={`s${i}`} x={l} y={y} a="start" c={ink.text}>{title}</T>);
        stage(1, '1  address 3 arrives', 16);
        out.push(<R key="ad" x={l} y={24} w={44} h={18} c={ink.A} fill={ink.A} o={0.15} r={2} />);
        out.push(<T key="adt" x={l + 22} y={37} c={ink.A}>3</T>);
        stage(2, '2  row 3 of the weights is read', 66);
        [0, 1, 2].forEach(k => {
          const x = l + k * (colW + 12);
          out.push(<R key={`w${k}`} x={x} y={74} w={colW} h={18} c={ink.solver} fill={ink.solver} o={0.12} r={2} />);
          out.push(<T key={`wt${k}`} x={x + colW / 2} y={87} c={ink.neutral}>{`to cell ${k}`}</T>);
        });
        stage(3, '3  each target: read+add+test+write', 118);
        [0, 1, 2].forEach(k => {
          const x = l + k * (colW + 12);
          out.push(<R key={`v${k}`} x={x} y={126} w={colW} h={18} c={k === 1 ? ink.A : ink.line} r={2} />);
          out.push(<T key={`vt${k}`} x={x + colW / 2} y={139} c={k === 1 ? ink.A : ink.neutral}>{k === 1 ? 'crosses θ' : 'below θ'}</T>);
        });
        stage(4, '4  cell 1 sends its address out', 172);
        out.push(<R key="o" x={l} y={180} w={44} h={18} c={ink.A} fill={ink.A} o={0.15} r={2} />);
        out.push(<T key="ot" x={l + 22} y={193} c={ink.A}>1</T>);
        out.push(<T key="cnt" x={l} y={224} a="start" c={ink.muted}>memory: 1 row read,</T>);
        out.push(<T key="cnt1" x={l} y={240} a="start" c={ink.muted}>3 state reads, 3 state writes</T>);
        out.push(<T key="cnt2" x={l} y={258} a="start" c={ink.muted}>silent sources cost nothing</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- one time step */

export function StepFigure() {
  return <Figure id="step">
    <Canvas label="One time step of a chip that works in steps. Along a time line, events arrive at irregular moments and each triggers synaptic work, drawn amber. At the end of every step, every cell's leak is applied, drawn grey, whether or not anything arrived. Then all cores wait at a barrier until every core has finished the step." height={190} max={300}>
      {E => {
        const out = [], l = 20, r = E - 16, y = 70, steps = 3, w = (r - l) / steps;
        for (let s = 0; s <= steps; s += 1) out.push(<L key={`b${s}`} plain c={ink.line} sw={1.4} dash="3 3" p={[[l + s * w, y - 20], [l + s * w, y + 36]]} />);
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[l, y], [r, y]]} />);
        [[0.3, 0], [0.55, 0], [1.4, 1], [2.2, 2], [2.35, 2]].forEach(([t, s], i) => out.push(tick(`e${i}`, l + t * w, y - 12, ink.A, 14, 2.4)));
        for (let s = 0; s < steps; s += 1) out.push(<R key={`lk${s}`} x={l + (s + 1) * w - 16} y={y + 8} w={12} h={22} c={ink.solver} fill={ink.solver} o={0.25} r={1} />);
        out.push(<T key="et" x={l} y={y - 30} a="start" c={ink.A}>events: synaptic work</T>);
        out.push(<T key="lt" x={r} y={y + 50} a="end" c={ink.solver}>every cell leaks, every step</T>);
        out.push(<T key="bt" x={l} y={16} a="start" c={ink.line}>dashed: barrier between steps</T>);
        out.push(<T key="xt" x={E / 2} y={y + 72} c={ink.muted}>three steps of 1 ms</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- analog and digital neurons */

const W = ({ d, c = ink.line, sw = 1.3 }) => <path d={d} fill="none" stroke={c} {...line(sw)} />;

export function NeuronKindsFigure() {
  return <Figure id="kinds">
    <Canvas label="Two ways to build the same cell. Top, analog, drawn as Mead's Axon-Hillock circuit as Indiveri and colleagues describe it: an input current flows onto the membrane node, whose voltage is held on the capacitor C_mem to ground; a leak transistor, added here as in other designs, lets a small current out; two inverters in series act as the threshold element, and their output V_out is fed back to the node through the small capacitor C_fb; V_out also turns on a reset transistor from the node to ground, which empties C_mem and ends the spike. Eight copies made on one chip switch at slightly different voltages, drawn as a spread of ticks. Bottom, digital: a register holds the voltage as an integer, a multiplier applies the decay, an adder adds the weight, a comparator checks the threshold; every copy computes the same numbers." height={344} max={300}>
      {E => {
        const out = [], l = 12, r = E - 12, dy = 42;
        out.push(<T key="ta" x={l} y={14} a="start" c={ink.text}>analog: physics does the sum</T>);
        // the Axon-Hillock cell: node with C_mem, leak and reset transistors to ground, two inverters, C_fb feedback
        const wy = 74, n0 = l + 14, x1 = l + 30, xn = l + 46, x2 = l + 64, x3 = l + 98, i1 = l + 118, i2 = l + 150, iw = 20, ih = 18, xo = i2 + iw + 12, yf = wy - 28;
        const bubble = x => `M${x + 3.2} ${wy}m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0`;
        out.push(<Units key="an">
          <W d={`M${n0} ${wy}H${i1}`} />
          <W d={`M${i1 + iw + 3.2} ${wy}H${i2}M${i2 + iw + 3.2} ${wy}H${xo}`} />
          <Dot at={{ x: x1, y: wy }} colour={ink.line} /><Dot at={{ x: xn, y: wy }} colour={ink.line} /><Dot at={{ x: x2, y: wy }} colour={ink.line} /><Dot at={{ x: x3, y: wy }} colour={ink.line} /><Dot at={{ x: xo, y: wy }} colour={ink.line} />
          <W d={`M${x1} ${wy}V${wy + 8}`} />
          <Capacitor at={{ x: x1, y: wy + 8, rotate: 90 }} len={14} plate={16} stroke={ink.solver} plateWidth={2.2} />
          <Ground at={{ x: x1, y: wy + 22 }} stroke={ink.line} />
          <W d={`M${x2} ${wy}V${wy + 6}`} />
          <MOS at={{ x: x2, y: wy + 6, rotate: 90 }} len={18} stroke={ink.warn} width={1.5} />
          <W d={`M${x2 + 11} ${wy + 15}h5`} c={ink.warn} />
          <Ground at={{ x: x2, y: wy + 24 }} stroke={ink.line} />
          <W d={`M${x3} ${wy}V${wy + 6}`} />
          <MOS at={{ x: x3, y: wy + 6, rotate: 90 }} len={18} stroke={ink.B} width={1.5} />
          <Ground at={{ x: x3, y: wy + 24 }} stroke={ink.line} />
          <W d={`M${x3 + 11} ${wy + 15}H${xo}V${wy}`} c={ink.B} />
          <OpAmp at={{ x: i1, y: wy }} w={iw} h={ih} kind="buffer" stroke={ink.solver} fill={ink.fill} />
          <path d={bubble(i1 + iw - 1.6)} fill={ink.fill} stroke={ink.solver} {...line(1.1)} />
          <OpAmp at={{ x: i2, y: wy }} w={iw} h={ih} kind="buffer" stroke={ink.solver} fill={ink.fill} />
          <path d={bubble(i2 + iw - 1.6)} fill={ink.fill} stroke={ink.solver} {...line(1.1)} />
          <W d={`M${xo} ${wy}V${yf}H${l + 92}M${l + 78} ${yf}H${xn}V${wy}`} />
          <Capacitor at={{ x: l + 78, y: yf }} len={14} plate={12} stroke={ink.solver} plateWidth={2} />
          <W d={`M${xo} ${wy}H${xo + 8}`} />
          <W d={`M${xo + 8} ${wy}h3v-12h3v12h8`} c={ink.A} sw={1.6} />
          <W d={`M${l} ${wy}H${n0 - 4}`} c={ink.A} />
          <path d={`M${n0 - 4} ${wy - 2.6}L${n0} ${wy}L${n0 - 4} ${wy + 2.6}Z`} fill={ink.A} stroke="none" />
        </Units>);
        out.push(<T key="iin" x={l} y={wy - 6} a="start" c={ink.A}>in</T>);
        out.push(<T key="cfb" x={l + 85} y={yf - 9} c={ink.solver}>{sub('C', 'fb')}</T>);
        out.push(<T key="vo" x={xo + 6} y={yf + 4} a="start" c={ink.neutral}>{sub('V', 'out')}</T>);
        out.push(<T key="inv" x={(i1 + i2 + iw) / 2} y={wy - 16} c={ink.solver}>inverters</T>);
        out.push(<T key="cm" x={x1 - 6} y={wy + 52} a="start" c={ink.solver}>{sub('C', 'mem')}</T>);
        out.push(<T key="lk" x={x2 + 4} y={wy + 52} a="start" c={ink.warn}>leak</T>);
        out.push(<T key="rs" x={x3 + 4} y={wy + 52} a="start" c={ink.B}>reset</T>);
        out.push(<T key="cm2" x={x1 - 6} y={wy + 65} a="start" c={ink.neutral}>holds V</T>);
        out.push(<T key="rs2" x={x3 + 4} y={wy + 65} a="start" c={ink.neutral}>empties {sub('C', 'mem')}</T>);
        const sx = l, sw = Math.min(200, r - l);
        out.push(<L key="sp" plain c={ink.axis} sw={1} p={[[sx, 128 + dy], [sx + sw, 128 + dy]]} />);
        [0.38, 0.45, 0.47, 0.5, 0.52, 0.55, 0.58, 0.64].forEach((v, i) => out.push(tick(`t${i}`, sx + sw * v, 128 + dy, ink.warn, 12, 2)));
        out.push(<T key="spt" x={sx} y={150 + dy} a="start" c={ink.warn}>switching points of 8 copies:</T>);
        out.push(<T key="spt2" x={sx} y={163 + dy} a="start" c={ink.warn}>device spread</T>);
        out.push(<T key="td" x={l} y={182 + dy} a="start" c={ink.text}>digital: same numbers every copy</T>);
        const bw = Math.min(100, (r - l - 8) / 2), col = i => l + (i % 2) * (bw + 8);
        const names = [['register', 'V'], ['multiply', 'decay'], ['add', 'weight'], ['compare', 'θ']];
        names.forEach(([a, b], i) => out.push(<Box key={`d${i}`} x={col(i)} y={192 + dy + Math.floor(i / 2) * 42} w={bw} h={34} c={ink.B} lines={[a, b]} />));
        out.push(<T key="dt" x={l} y={292 + dy} a="start" c={ink.neutral}>schematic, no measured values</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- ODIN's three bills, stacked */

const ODIN_POINTS = [[75, 37.5e6, '75 MHz', 'busiest'], [10, 5e6, '10 MHz', '5 M/s'], [1.3, 650e3, '1.3 MHz', '650 k/s'], [75, 650e3, '75 MHz', '650 k/s']];
export function OdinFigure() {
  const pts = ODIN_POINTS.map(([f, r, a, b]) => ({ f, r, a, b, ...odinPower(f, r) }));
  return <Figure id="odin">
    <Canvas label={`ODIN's measured power model at four operating points: ${pts.map(p => `${p.a} and ${p.b} operations per second, ${fixed(p.globalPerOp * 1e12, 1)} picojoules per operation`).join('; ')}. Each bar splits the energy per operation into leakage, clock and the operation itself.`} height={236} max={300}>
      {E => {
        const out = [], left = 70, right = E - 10, top = 16, rowH = 42, max = 260;
        const X = v => left + (right - left) * Math.min(v, max) / max;
        pts.forEach((p, i) => {
          const y = top + i * rowH, per = p.total / p.r * 1e12;
          const parts = [[p.ops / p.r * 1e12, ink.A], [p.clock / p.r * 1e12, ink.B], [p.leak / p.r * 1e12, ink.warn]];
          let acc = 0;
          parts.forEach(([v, c], j) => { out.push(<R key={`p${i}${j}`} x={X(acc)} y={y} w={X(acc + v) - X(acc)} h={16} c={c} fill={c} o={0.55} sw={0} r={0} />); acc += v; });
          out.push(<T key={`a${i}`} x={left - 6} y={y + 7} a="end" c={ink.neutral}>{p.a}</T>);
          out.push(<T key={`b${i}`} x={left - 6} y={y + 20} a="end" c={ink.muted}>{p.b}</T>);
          out.push(<Tc key={`v${i}`} x={X(per) + 4} y={y + 30} a="start" c={ink.text} lo={left} hi={right}>{`${fixed(per, 1)} pJ`}</Tc>);
        });
        const yb = top + pts.length * rowH + 6;
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, yb - 6], [right, yb - 6]]} />);
        [0, 100, 200].forEach(v => out.push(<T key={`x${v}`} x={X(v)} y={yb + 8} c={ink.axis}>{v}</T>));
        out.push(<T key="xl" x={(left + right) / 2} y={yb + 26} c={ink.muted}>pJ per synaptic operation</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'the operation itself', c: ink.A, shape: 'square' }, { name: 'clock', c: ink.B, shape: 'square' }, { name: 'leakage', c: ink.warn, shape: 'square' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- one layer, one step, three ways */

export function LayerFigure() {
  return <Figure id="layer">
    <Canvas label="One layer for one time step, three ways. Eight inputs, two of which spiked (amber), each connected to six targets. Dense clocked: every one of the 48 weights is read and multiplied. Zero-skipping: every input is checked, and only the 12 weights of the two spiking inputs are read. Event-driven: only the two spikes arrive, and their 12 weights are read; each also reads and writes its target's state. Beside each, every target is updated once for the step either way." height={308} max={300}>
      {E => {
        const out = [], l = 14, cell = Math.min(9, (E - 40) / 22), spiking = [2, 5];
        const panel = (i, title, mode) => {
          const y = 18 + i * 92;
          out.push(<T key={`t${i}`} x={l} y={y} a="start" c={mode === 'dense' ? ink.B : ink.A}>{title}</T>);
          for (let a = 0; a < 8; a += 1) {
            const on = spiking.includes(a), x0 = l + 10;
            out.push(<C key={`i${i}${a}`} x={x0} y={y + 14 + a * cell} r={Math.min(3, cell / 2.6)} c={on ? ink.A : ink.line} fill={on ? ink.A : ink.fill} sw={1} />);
            for (let b = 0; b < 6; b += 1) {
              const used = mode === 'dense' || on;
              out.push(<R key={`w${i}${a}${b}`} x={x0 + 10 + b * cell} y={y + 10 + a * cell} w={cell - 1.2} h={cell - 1.2} c="none" fill={used ? (mode === 'dense' ? ink.B : ink.A) : ink.axis} o={used ? 0.7 : 0.25} sw={0} r={0} />);
            }
          }
          const tx = l + 10 + 10 + 6 * cell + 14;
          out.push(<T key={`n${i}`} x={tx} y={y + 30} a="start" c={ink.neutral}>{mode === 'dense' ? '48 weights read' : '12 weights read'}</T>);
          out.push(<T key={`m${i}`} x={tx} y={y + 46} a="start" c={ink.neutral}>{mode === 'dense' ? '48 multiply-adds' : mode === 'skip' ? '+ 8 checks' : '+ state read, write'}</T>);
        };
        panel(0, 'dense clocked', 'dense');
        panel(1, 'zero-skipping clocked', 'skip');
        panel(2, 'event-driven', 'event');
        out.push(<T key="u" x={l} y={300} a="start" c={ink.solver}>all three: 6 target updates per step</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the measurement boundaries */

export function BoundaryFigure() {
  return <Figure id="boundary">
    <Canvas label="Four boundaries for an energy figure, each drawn as the thing itself, one inside the next. Outermost: the whole computer, its case open, with its fan and power supply: the system, with its idle power. Inside it: the circuit board, with a host processor and input and output connectors. On the board: the neuromorphic chip in its package, the lid cut away to show the silicon die and its array of cores; the chip's global energy per operation is chip power divided by the rate and includes leakage and the clock. On the die: one core lit, one synaptic operation, where an incremental energy per operation is measured." height={272} max={300}>
      {E => {
        const out = [], sx = 6, sw = E - 12, bx = 18, bw = E - 56, by = 32, bh = 222;
        const cx0 = bx + 22, cw = bw - 44, cy0 = 60, chh = 178, ccx = cx0 + cw / 2, ccy = cy0 + chh / 2;
        const die = 0.42, dieAt = [0, -chh / 2 + 22 + Math.min(cw, chh) * die / 2], cores = [6, 6], lit = [2, 3];
        const chip = { x: ccx, y: ccy }, opts = { w: cw, h: chh, die, dieAt, cores, index: lit };
        const core = chipPoint('core', chip, opts), [dieX, dieY] = chipPoint('die', chip, opts), [ds] = chipPoint('dieSize', chip, opts);
        out.push(<Units key="obj">
          <Enclosure at={{ x: sx, y: 8 }} w={sw} h={256} stroke={ink.line} fill={ink.ground} />
          <PCB at={{ x: bx, y: by }} w={bw} h={bh} stroke={ink.solver} fill={ink.fill}
            traces={[[[bw - 40, 12], [bw - 12, 12], [bw - 8, 40]], [[bw - 52, 18], [bw - 52, 26]], [[10, bh - 10], [40, bh - 10]], [[bw - 10, bh - 30], [bw - 30, bh - 30]]]} />
          {/* the host processor and two input/output connectors on the board */}
          <ChipPackage at={{ x: bx + bw - 30, y: by + 13 }} w={22} h={11} kind="soic" pins={5} lead={2} stroke={ink.solver} />
          <path d={`M${bx + bw - 6} ${by + 40}h8v14h-8zM${bx + bw - 6} ${by + 62}h8v14h-8z`} fill={ink.fill} stroke={ink.solver} {...line(1)} />
          <ChipPackage at={chip} {...opts} pins={14} lead={4.5} stroke={ink.B} highlight={lit} highlightColour={ink.A} />
          <path d={`M${core[0]} ${core[1]}L${cx0 + 52} ${dieY + ds + 18}`} fill="none" stroke={ink.A} {...line(1.1)} />
        </Units>);
        out.push(<T key="t0" x={sx + 8} y={24} a="start" c={ink.neutral}>system: idle power</T>);
        out.push(<T key="t1" x={bx + 10} y={by + 18} a="start" c={ink.solver}>board: host, I/O</T>);
        out.push(<T key="t2" x={cx0 + 8} y={cy0 + 16} a="start" c={ink.B}>chip: leak, clock</T>);
        out.push(<T key="t3" x={cx0 + 10} y={dieY + ds + 28} a="start" c={ink.A}>one operation</T>);
        out.push(<T key="i" x={cx0 + 10} y={dieY + ds + 42} a="start" c={ink.A}>incremental energy</T>);
        out.push(<T key="g" x={cx0 + 10} y={dieY + ds + 62} a="start" c={ink.B}>global energy:</T>);
        out.push(<T key="g2" x={cx0 + 10} y={dieY + ds + 76} a="start" c={ink.B}>chip power ÷ rate</T>);
        return out;
      }}
    </Canvas>
    <p className="nm-caption-note">Schematic, not to scale: the die is drawn large in its package.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- three boundaries, one measurement */

export function RatiosFigure() {
  const R_ = nm.energy.kws_ratios;
  const rows = [['CPU', R_.CPU], ['Movidius', R_.Movidius]];
  const bounds = [['dynamic_mJ', 'dynamic'], ['running_mJ', 'total while running'], ['realtime_mJ', 'total at 100 per s']];
  return <Figure id="ratios">
    <Canvas label={`One measurement under three boundaries: the energy per inference of the CPU divided by Loihi's is ${bounds.map(([k, n]) => `${fixed(R_.CPU[k], 1)} ${n}`).join(', ')}; of the Movidius stick divided by Loihi's, ${bounds.map(([k, n]) => `${fixed(R_.Movidius[k], 1)} ${n}`).join(', ')}. Bars on a logarithmic scale from 1 to 1000.`} height={262} max={300}>
      {E => {
        const out = [], left = 12, right = E - 10, X = v => left + (right - left) * Math.log10(v) / 3;
        rows.forEach(([name, r], i) => {
          const y0 = 16 + i * 122;
          out.push(<T key={`n${i}`} x={left} y={y0} a="start" c={ink.text}>{`${name} ÷ Loihi`}</T>);
          bounds.forEach(([k, b], j) => {
            const y = y0 + 10 + j * 30;
            out.push(<R key={`b${i}${j}`} x={left} y={y} w={X(r[k]) - left} h={12} c={ink.B} fill={ink.B} o={0.5} sw={0} r={0} />);
            out.push(<Tc key={`t${i}${j}`} x={left} y={y + 25} a="start" c={ink.neutral} lo={left} hi={right}>{`${b}: ${fixed(r[k], 1)}×`}</Tc>);
          });
        });
        out.push(<L key="ax" plain c={ink.axis} sw={1} p={[[left, 242], [right, 242]]} />);
        [1, 10, 100, 1000].forEach(v => out.push(<T key={`x${v}`} x={Math.min(right - 12, Math.max(left + 6, X(v)))} y={256} c={ink.axis}>{String(v)}</T>));
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the weight grid */

export function GridFigure() {
  return <Figure id="grid">
    <Canvas label="The grid of a 3-bit weight: seven levels, minus 3 to plus 3 weight steps. A weight of 1.7 steps rounds to the nearest level, 2, an error of 0.3 steps; rounded toward zero it becomes 1, an error of 0.7 steps." height={150} max={300}>
      {E => {
        const out = [], l = 20, r = E - 20, y = 70, X = v => l + (r - l) * (v + 3.5) / 7;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[l, y], [r, y]]} />);
        for (let k = -3; k <= 3; k += 1) { out.push(tick(`k${k}`, X(k), y, ink.line, 12, 1.6)); out.push(<T key={`kt${k}`} x={X(k)} y={y + 24} c={ink.neutral}>{String(k).replace('-', '−')}</T>); }
        out.push(<C key="w" x={X(1.7)} y={y} r={4} c={ink.A} fill={ink.A} />);
        out.push(<T key="wt" x={X(1.7)} y={y - 40} c={ink.A}>weight 1.7</T>);
        out.push(<L key="n" c={ink.A} sw={1.6} p={[[X(1.7), y - 10], [X(2) - 1, y - 10]]} />);
        out.push(<Tc key="nt" x={X(2) + 4} y={y - 14} a="start" c={ink.A} lo={2} hi={E - 2}>nearest: 2</Tc>);
        out.push(<L key="z" c={ink.warn} sw={1.6} p={[[X(1.7), y - 24], [X(1) + 1, y - 24]]} />);
        out.push(<T key="zt" x={X(1) - 4} y={y - 28} a="end" c={ink.warn}>toward 0: 1</T>);
        out.push(<T key="u" x={E / 2} y={y + 50} c={ink.muted}>in weight steps; 3 bits give 7 levels</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the integer neuron */

export function DatapathFigure() {
  return <Figure id="datapath">
    <Canvas label="The integer neuron, one step. The voltage register, 24 bits, is multiplied by the decay fraction, a 12-bit number out of 4096, and rounded; the current register is added; the result is compared with the threshold, which is held six bits above the weight's step; on a spike the register is reset to zero." height={250} max={300}>
      {E => {
        const out = [], w = Math.min(210, E - 30), x = (E - w) / 2, cx = E / 2;
        const rows = [['voltage register', '24-bit integer'], [sub('× D', 'dec', ', round'), '12-bit fraction of 4096'], [sub('+ I', 'reg'), 'current register'], ['compare with θ', 'θ held 6 bits finer'], ['spike: reset to 0', 'else keep']];
        rows.forEach(([a, b], i) => {
          out.push(<Box key={`b${i}`} x={x} y={8 + i * 48} w={w} h={34} c={i === 3 ? ink.warn : ink.B} lines={[a, b]} />);
          if (i < rows.length - 1) out.push(<L key={`a${i}`} c={ink.line} p={[[cx, 42 + i * 48], [cx, 56 + i * 48]]} />);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- the frozen leak */

/** A voltage of 6 units left alone, decaying with the 12-bit fraction for tau_m = 5 ms, three ways. */
export function leakTraces(start = 6, steps = 12) {
  const D = Math.round(Math.exp(-1 / 5) * 4096) / 4096;
  const near = [start], zero = [start], exact = [start];
  for (let k = 0; k < steps; k += 1) {
    const v = near[k] * D; near.push(Math.sign(v) * Math.floor(Math.abs(v) + 0.5));
    zero.push(Math.trunc(zero[k] * D));
    exact.push(exact[k] * Math.exp(-1 / 5));
  }
  return { D, near, zero, exact };
}
export function LeakFigure() {
  const t = leakTraces();
  return <Figure id="leak">
    <Canvas label={`A voltage of 6 units left alone for 12 steps with the decay fraction ${t.D * 4096} out of 4096. Exact decay falls smoothly towards 0. Rounded to the nearest integer each step it goes ${t.near.join(', ')}: it stops at 2. Rounded toward zero it goes ${t.zero.join(', ')}.`} height={200} max={300}>
      {E => {
        const out = [], left = 30, right = E - 10, top = 14, bot = 150, X = k => left + (right - left) * k / 12, Y = v => bot - (bot - top) * v / 6;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
        [0, 2, 4, 6].forEach(v => out.push(<T key={`y${v}`} x={left - 6} y={Y(v) + 4} a="end" c={ink.axis}>{v}</T>));
        out.push(<L key="ex" plain c={ink.solver} sw={1.6} dash="4 3" p={t.exact.map((v, k) => [X(k), Y(v)])} />);
        out.push(<L key="nr" plain c={ink.A} sw={2} p={t.near.map((v, k) => [X(k), Y(v)])} />);
        out.push(<L key="zr" plain c={ink.warn} sw={2} p={t.zero.map((v, k) => [X(k), Y(v)])} />);
        t.near.forEach((v, k) => out.push(<Mark key={`n${k}`} x={X(k)} y={Y(v)} c={ink.A} size={2.4} />));
        t.zero.forEach((v, k) => out.push(<Mark key={`z${k}`} x={X(k)} y={Y(v)} c={ink.warn} size={2.4} shape="square" />));
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 18} c={ink.muted}>steps of 1 ms</T>);
        out.push(<T key="yl" x={right} y={top + 4} a="end" c={ink.muted}>V in units</T>);
        return out;
      }}
    </Canvas>
    <Key items={[{ name: 'rounded to nearest: stops at 2', c: ink.A, shape: 'circle' }, { name: 'rounded toward zero: drains', c: ink.warn, shape: 'square' }, { name: 'exact decay', c: ink.solver, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the precision experiment */

export function ExperimentFigure() {
  return <Figure id="experiment">
    <Canvas label="The precision experiment. The ten trained networks of the spiking-network lesson, one per final world, are rounded in several ways and run on the chip model, each tested on its world's 2000 test trials. Settings such as the clip fraction and the fine-tuning steps were chosen on two separate settings worlds. Beside them, the non-spiking twin and the coincidence table are rounded the same way." height={260} max={300}>
      {E => {
        const out = [], w = Math.min(230, E - 20), x = (E - w) / 2, cx = E / 2;
        const rows = [['ten trained networks', 'worlds 3001–3010, floating point'], ['round the weights', '8, 6, 5, 4, 3, 2 bits'], ['run on the chip model', 'state bits, rounding, clipping'], ['test: 2000 trials each', 'accuracy per world']];
        rows.forEach(([a, b], i) => {
          out.push(<Box key={`b${i}`} x={x} y={8 + i * 52} w={w} h={36} c={i === 2 ? ink.B : ink.solver} lines={[a, b]} />);
          if (i < rows.length - 1) out.push(<L key={`a${i}`} c={ink.line} p={[[cx, 44 + i * 52], [cx, 60 + i * 52]]} />);
        });
        out.push(<T key="s" x={cx} y={228} c={ink.muted}>settings chosen on worlds 3491, 3492</T>);
        out.push(<T key="r" x={cx} y={246} c={ink.table}>rivals: the twin and the table, rounded</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- accuracy against bits */

const PREC_ARMS = [['chip B_V 6', 'chip, 6 extra state bits', ink.B, 'circle'], ['chip B_V 0', 'chip, state at the weight step', ink.warn, 'square'], ['toward zero', 'rounded toward zero', ink.line, 'triangle'], ['table', 'coincidence table', ink.table, 'diamond']];
export function BitsFigure() {
  const S = nm.judge.summary;
  return <Figure id="bits">
    <Canvas label={`Mean test accuracy over the ten worlds against weight bits, from 8 down to 2. ${PREC_ARMS.map(([k, n]) => `${n}: ${nm.widths.map(b => `${b} bits ${fixed(S[`${k}|${b}`].mean, 3)}`).join(', ')}`).join('. ')}. Floating point: ${fixed(S.float.mean, 3)}.`} height={240} max={300}>
      {E => {
        const out = [], left = 36, right = E - 20, top = 30, bot = 180;
        const X = b => left + 10 + (right - left - 10) * (8 - b) / 6, Y = v => bot - (bot - top) * (v - 0.45) / 0.55;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[left, top], [left, bot], [right, bot]]} />);
        [0.5, 0.7, 0.9].forEach(v => out.push(<T key={`y${v}`} x={left - 6} y={Y(v) + 4} a="end" c={ink.axis}>{String(v).replace('0.', '.')}</T>));
        nm.widths.forEach(b => out.push(<T key={`x${b}`} x={X(b)} y={bot + 16} c={ink.axis}>{b}</T>));
        out.push(<L key="fl" plain c={ink.solver} sw={1.2} dash="4 3" p={[[left, Y(S.float.mean)], [right, Y(S.float.mean)]]} />);
        PREC_ARMS.forEach(([k, , c, shape], j) => {
          const dx = (j - (PREC_ARMS.length - 1) / 2) * 5;   // side by side, so that equal means (all near 0.5 at 2 bits) stay visible
          const p = nm.widths.map(b => [X(b) + dx, Y(S[`${k}|${b}`].mean)]);
          out.push(<L key={`l${k}`} plain c={c} sw={1.6} p={p} />);
          p.forEach(([x, y], i) => out.push(<Mark key={`m${k}${i}`} x={x} y={y} c={c} shape={shape} size={3.4} />));
        });
        out.push(<T key="xl" x={(left + right) / 2} y={bot + 34} c={ink.muted}>weight bits</T>);
        out.push(<T key="yl" x={left} y={12} a="start" c={ink.muted}>accuracy, mean of 10 worlds</T>);
        return out;
      }}
    </Canvas>
    <Key items={[...PREC_ARMS.map(([, n, c, shape]) => ({ name: n, c, shape })), { name: 'floating point', c: ink.solver, line: true, dash: '4 3' }]} />
  </Figure>;
}

/* ---------------------------------------------------------------- the on-chip learning loop */

export function LoopFigure() {
  const counts = [3, 0, 5, 1, 2], lit = 2;
  return <Figure id="loop">
    <Canvas label="Learning the readout on the chip, drawn as the network and the memory it writes to. Left: one trial's input spikes. Middle: five cells of the hidden layer, trained beforehand and frozen at 8 bits, each with its spike count for the trial (3, 0, 5, 1, 2). Right: the readout cell, reached from each hidden cell by one synapse whose weight is stored in the synapse memory below. A teacher gives the readout the right class; the readout's error, target minus output, comes back to every synapse. At the highlighted synapse, from the cell with 5 spikes, the change is the step size times that count times the error: only signals that reach that synapse. A rounding unit, to the nearest level or at random, puts the new weight back on the grid in the synapse memory. Dashed, the alternative: a computer learns the weights and downloads them into the same memory." height={300} max={300}>
      {E => {
        const out = [], hx = E * 0.36, rx = E - 46, ry = 86, hy = i => 34 + i * 26;
        // input spikes
        [0, 1, 2, 3].forEach(k => {
          const y = 40 + k * 22;
          out.push(<L key={`in${k}`} plain c={ink.axis} sw={0.6} p={[[8, y], [hx - 32, y]]} />);
          [0.15, 0.4, 0.62, 0.8].filter((v, j) => (j + k) % 3 !== 0).forEach((v, j) => out.push(tick(`s${k}${j}`, 8 + (hx - 40) * v, y, ink.A, 8, 1.6)));
        });
        out.push(<T key="int" x={8} y={20} a="start" c={ink.A}>input spikes</T>);
        // hidden cells with their counts, synapses to the readout
        counts.forEach((n, i) => {
          const y = hy(i), on = i === lit, sx = hx + 0.68 * (rx - 12 - hx), sy = y + 0.68 * (ry - y);
          out.push(<L key={`ax${i}`} plain c={on ? ink.A : ink.line} sw={on ? 1.8 : 1} p={[[hx + 9, y], [rx - 12, ry + (y - ry) * 0.12]]} />);
          out.push(<R key={`sy${i}`} x={sx - 3} y={sy - 3} w={6} h={6} c={on ? ink.A : ink.solver} fill={on ? ink.A : ink.solver} o={0.8} r={1} />);
          out.push(<C key={`h${i}`} x={hx} y={y} r={9} c={on ? ink.A : ink.solver} fill={ink.fill} sw={on ? 2 : 1.4} />);
          out.push(<T key={`n${i}`} x={hx} y={y + 4} c={on ? ink.A : ink.neutral}>{String(n)}</T>);
        });
        out.push(<T key="hid" x={hx} y={hy(4) + 26} c={ink.solver}>hidden, frozen</T>);
        out.push(<C key="ro" x={rx} y={ry} r={12} c={ink.solver} fill={ink.fill} sw={1.8} />);
        out.push(<T key="z" x={rx} y={ry + 4} c={ink.neutral}>z</T>);
        out.push(<T key="rot" x={rx} y={ry - 20} c={ink.solver}>readout</T>);
        // the teacher and the error coming back to the synapse
        out.push(<L key="te" c={ink.warn} sw={1.4} head={4} p={[[E - 8, ry + 50], [E - 8, ry + 20], [rx + 9, ry + 9]]} />);
        out.push(<T key="tet" x={E - 4} y={ry + 70} a="end" c={ink.warn}>teacher: y</T>);
        const syn = [hx + 0.68 * (rx - 12 - hx), hy(lit) + 0.68 * (ry - hy(lit))];
        out.push(<L key="er" c={ink.warn} sw={1.3} dash="3 2" head={3.5} p={[[rx - 6, ry + 10], [syn[0] + 5, syn[1] + 4]]} />);
        out.push(<T key="ert" x={rx - 4} y={ry + 38} a="end" c={ink.warn}>error</T>);
        // the rounding unit and the synapse memory below
        const my = 222, mw = Math.min(150, E - 70), mx = rx + 12 - mw, cw = mw / counts.length;
        out.push(<R key="ru" x={syn[0] - 30} y={my - 44} w={60} h={22} c={ink.B} fill={ink.B} o={0.12} r={3} />);
        out.push(<T key="rut" x={syn[0]} y={my - 29} c={ink.B}>round</T>);
        out.push(<L key="ru1" c={ink.A} sw={1.2} head={3.5} p={[[syn[0], syn[1] + 4], [syn[0], my - 45]]} />);
        out.push(<L key="ru2" c={ink.B} sw={1.2} head={3.5} p={[[syn[0], my - 22], [mx + (lit + 0.5) * cw, my - 1]]} />);
        counts.forEach((n, i) => out.push(<R key={`m${i}`} x={mx + i * cw + 1} y={my} w={cw - 2} h={18} c={i === lit ? ink.A : ink.solver} fill={i === lit ? ink.A : ink.solver} o={i === lit ? 0.3 : 0.1} r={1} />));
        counts.forEach((n, i) => out.push(<T key={`mw${i}`} x={mx + (i + 0.5) * cw} y={my + 13} c={i === lit ? ink.A : ink.neutral}>{`w${i + 1}`}</T>));
        out.push(<T key="mt" x={mx + mw / 2} y={my + 34} c={ink.solver}>synapse memory</T>);
        out.push(<T key="up" x={8} y={198} a="start" c={ink.A}>change at w3:</T>);
        out.push(<T key="up2" x={8} y={212} a="start" c={ink.A}>step × 5 × error</T>);
        // the alternative: learned on a computer, downloaded
        out.push(<L key="dl" c={ink.muted} sw={1.2} dash="4 3" head={4} p={[[24, 266], [mx - 8, my + 12]]} />);
        out.push(<T key="dlt" x={8} y={280} a="start" c={ink.muted}>or: a computer learns</T>);
        out.push(<T key="dlt2" x={8} y={294} a="start" c={ink.muted}>the weights, downloads them</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ---------------------------------------------------------------- rounding one small update */

export function UpdateFigure() {
  return <Figure id="update">
    <Canvas label="A weight on the grid at level 2 receives an update of 0.2 weight steps. Rounded to the nearest level it returns to 2: the update is lost. Rounded stochastically it moves to 3 with probability 0.2 and stays at 2 with probability 0.8, so on average it moves by 0.2 steps." height={170} max={300}>
      {E => {
        const out = [], l = 30, r = E - 30, y = 90, X = v => l + (r - l) * (v - 0.5) / 3;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[l, y], [r, y]]} />);
        [1, 2, 3].forEach(k => { out.push(tick(`k${k}`, X(k), y, ink.line, 12, 1.6)); out.push(<T key={`t${k}`} x={X(k)} y={y + 24} c={ink.neutral}>{`level ${k}`}</T>); });
        out.push(<C key="w" x={X(2)} y={y} r={4} c={ink.solver} fill={ink.solver} />);
        out.push(<C key="w2" x={X(2.2)} y={y} r={3} c={ink.muted} fill={ink.fill} />);
        out.push(<L key="n" c={ink.A} sw={1.6} p={[[X(2.2), y - 12], [X(2.03), y - 12]]} />);
        out.push(<T key="nt" x={X(2) - 4} y={y - 18} a="end" c={ink.A}>nearest: back</T>);
        out.push(<L key="s1" c={ink.B} sw={1.6} p={[[X(2.2), y - 34], [X(2.97), y - 34]]} />);
        out.push(<T key="st" x={X(2.6)} y={y - 42} c={ink.B}>stochastic: 0.2</T>);
        out.push(<T key="st2" x={X(2.2)} y={y - 58} c={ink.muted}>2 + 0.2 steps</T>);
        out.push(<T key="u" x={E / 2} y={y + 52} c={ink.muted}>stochastic stays at 2 with 0.8</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
