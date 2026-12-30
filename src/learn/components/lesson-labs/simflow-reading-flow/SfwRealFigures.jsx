import { Canvas, Figure, ink, L, T, Units } from './SfwShared.jsx';
import { tone } from '../anatomy/palette.js';
import { Neuron } from '../anatomy/Neuron.jsx';
import { Micropipette } from '../anatomy/Electrodes.jsx';
import { MembranePatch, membranePoint } from '../anatomy/MembranePatch.jsx';
import { ChipPackage, PCB, Monitor, monitorPoint } from '../anatomy/Chip.jsx';

/* The real things behind two pictures of the lesson Brian2, Nengo & Neural Simulation Workflows,
 * drawn with the anatomy kit: the cell the circuit stands for (a neuron with a patch pipette that
 * injects the current, and a patch of its membrane), and the machine a simulation runs on (the
 * script, the generated code, the processor, the memory that holds the network's arrays, and the
 * spike monitor's output). */

const frame = (key, pts, c, dash, sw = 1) => <L key={key} plain close c={c} sw={sw} dash={dash} p={pts} />;
const box = (key, x0, y0, x1, y1, c, dash) => frame(key, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, dash);

/* ---------------------------------------------------------------- the cell the circuit stands for */

export function RealCellFigure() {
  return <Figure id="real-cell">
    <Canvas max={300} height={236} label="The real cell the circuit stands for, schematic. Left: a neuron, its cell body with dendrites and an axon, and a glass patch pipette sealed on the cell body from above; the pipette injects the input current I. Right: a zoom on a patch of the cell's membrane: the outside fluid above, the cytoplasm below, between them the lipid bilayer, a thin insulating film that stores charge, which the circuit draws as the capacitor C m; through it pass leak channels, open pores that let a small steady current through, which the circuit draws as the conductance g L. The voltage V is the inside minus the outside. The model treats the whole membrane as one patch at one voltage.">
      {E => {
        const out = [], cell = { x: 56, y: 150, scale: 1.25 };
        const pip = { x: 52, y: 141, rotate: -24, scale: 1 }, plen = (141 - 40) / Math.cos(24 * Math.PI / 180);
        out.push(<Units key="cell">
          <Neuron at={cell} axon={50} length={34} myelin={false} stroke={tone.outline} />
          <Micropipette at={pip} length={plen} width={9} kind="patch" seal glass={ink.model} />
        </Units>);
        out.push(<T key="pi" x={4} y={14} a="start" c={ink.model}>pipette: injects I</T>);
        out.push(<T key="pi2" x={4} y={28} a="start" c={ink.model}>into the cell body</T>);
        out.push(<T key="rc" x={cell.x - 4} y={226} c={ink.neutral}>the real cell</T>);
        // the membrane zoom
        const W = Math.min(110, E - 136), px = E - 4 - W, py = 112, patch = { x: px, y: py, scale: 1.25 }, pw = W / 1.25;
        const proteins = [{ x: pw * 0.3, kind: 'channel', state: 'open' }, { x: pw * 0.75, kind: 'channel', state: 'open' }];
        out.push(<Units key="patch"><MembranePatch at={patch} width={pw} proteins={proteins} /></Units>);
        out.push(box('zp', px, py - 20, px + W, py + 20, ink.neutral, '3 3'));
        out.push(<L key="z1" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[cell.x + 11, cell.y - 6], [px, py - 20]]} />);
        out.push(<L key="z2" plain c={ink.neutral} sw={0.8} dash="2 3" p={[[cell.x + 11, cell.y + 2], [px, py + 20]]} />);
        const ch = membranePoint('protein', patch, { width: pw, proteins, index: 1 });
        out.push(<T key="ou" x={E - 6} y={py - 26} a="end" c={ink.muted}>outside: 0 mV</T>);
        out.push(<T key="in" x={px + 2} y={py + 34} a="start" c={ink.text}>inside: V</T>);
        out.push(<T key="bl" x={px} y={py - 46} a="start" c={ink.model}>bilayer: C<tspan fontSize="75%" dy="0.3em">m</tspan></T>);
        out.push(<L key="bll" plain c={ink.model} sw={0.8} p={[[px + 4, py - 42], [px + 3, py - 3]]} />);
        out.push(<T key="lk" x={E - 4} y={py + 52} a="end" c={ink.model}>leak channel: g<tspan fontSize="75%" dy="0.3em">L</tspan></T>);
        out.push(<L key="lkl" plain c={ink.model} sw={0.8} p={[[ch[0], py + 42], [ch[0], ch[1] + 9]]} />);
        out.push(<T key="pz" x={E - 4} y={py - 62} a="end" c={ink.neutral}>a patch of membrane</T>);
        return out;
      }}
    </Canvas>
    <p className="sfw-caption-note">Schematic, not to scale: a membrane is about 4 nm thick, so the zoom is tens of thousands of times the cell’s scale. The circuit below keeps one patch for the whole cell: the model has a single voltage, the same in the cell body, the dendrites and the axon.</p>
  </Figure>;
}

/* ---------------------------------------------------------------- the machine a simulation runs on */

export function MachineFigure() {
  return <Figure id="machine">
    <Canvas max={300} height={262} label="Where a simulation runs, schematic. Top left: the script you write, with the equations as text. An arrow leads to the generated code for the chosen code target: NumPy, Cython or standalone C++. Below: the computer's processor, a chip with several cores, which runs the step loop, and its memory, a module of memory chips, which holds the arrays of the network: V, ge, gi and r for 4,000 cells and the target lists of the synapses. A seed feeds the random draws of the run. The spike monitor writes the spikes as a list of cell and time, shown on a screen as a raster.">
      {E => {
        const out = [], mid = E / 2;
        // the script and the generated code
        out.push(box('s', 4, 20, mid - 8, 64, ink.code));
        out.push(<T key="st" x={4} y={14} a="start" c={ink.muted}>your script</T>);
        out.push(<T key="s1" x={10} y={38} a="start" c={ink.model}>dv/dt = …</T>);
        out.push(<T key="s2" x={10} y={54} a="start" c={ink.code}>run(1*second)</T>);
        out.push(box('g', mid + 8, 20, E - 4, 64, ink.code, '3 2'));
        out.push(<T key="gt" x={mid + 8} y={14} a="start" c={ink.muted}>generated code</T>);
        out.push(<T key="g1" x={mid + 14} y={38} a="start" c={ink.code}>numpy, cython</T>);
        out.push(<T key="g2" x={mid + 14} y={54} a="start" c={ink.code}>or C++</T>);
        out.push(<L key="a1" c={ink.code} sw={1.4} p={[[mid - 6, 42], [mid + 6, 42]]} />);
        // the processor and the memory
        const cpu = { x: 40, y: 118, scale: 0.7 };
        out.push(<L key="a2" c={ink.code} sw={1.4} p={[[mid + 30, 66], [mid + 30, 82], [cpu.x + 30, 82], [cpu.x + 30, 90]]} />);
        out.push(<Units key="cpu"><ChipPackage at={cpu} w={60} h={60} pins={9} die={0.6} cores={[2, 2]} /></Units>);
        out.push(<T key="ct" x={4} y={cpu.y + 40} a="start" c={ink.solver}>processor:</T>);
        out.push(<T key="ct2" x={4} y={cpu.y + 54} a="start" c={ink.solver}>runs the loop</T>);
        const mx = Math.max(92, E - 136), mw = E - 4 - mx, my = 98, mh = 32;
        out.push(<Units key="ram"><PCB at={{ x: mx, y: my, scale: 1 }} w={mw} h={mh} holes={false} fingers={14} />
          {[0, 1, 2, 3].map(i => <ChipPackage key={i} at={{ x: mx + mw * (0.15 + 0.233 * i), y: my + 12, scale: 1 }} w={mw * 0.15} h={14} pins={4} kind="soic" lead={1.6} />)}
        </Units>);
        out.push(<L key="bus" plain c={ink.solver} sw={1.4} dash="3 2" p={[[cpu.x + 26, cpu.y], [mx - 2, cpu.y]]} />);
        out.push(<T key="mt" x={mx} y={my + mh + 16} a="start" c={ink.solver}>memory: arrays</T>);
        out.push(<T key="m1" x={mx} y={my + mh + 30} a="start" c={ink.neutral}>V, ge, gi, r ×4,000</T>);
        out.push(<T key="m2" x={mx} y={my + mh + 44} a="start" c={ink.neutral}>target lists</T>);
        out.push(<T key="sd" x={4} y={196} a="start" c={ink.code}>seed → wiring, start V</T>);
        // the output
        const mon = { x: E - 64, y: 196, scale: 1 };
        out.push(<Units key="mon"><Monitor at={mon} w={58} trace={false} /></Units>);
        const scr = monitorPoint('screen', mon, { w: 58 });
        [0, 1, 2, 3, 4].forEach(r => [0.12, 0.31, 0.47, 0.66, 0.84].forEach((t, k) => { const x = mon.x + 5 + 48 * ((t + r * 0.13) % 1), y = mon.y + 7 + r * 5.5; out.push(<L key={`r${r}${k}`} plain c={ink.model} sw={1.2} p={[[x, y - 1.6], [x, y + 1.6]]} />); }));
        out.push(<T key="mo" x={E - 70} y={scr[1] + 4} a="end" c={ink.model}>spike monitor</T>);
        out.push(<T key="mo2" x={E - 70} y={scr[1] + 18} a="end" c={ink.neutral}>(cell, time) list</T>);
        return out;
      }}
    </Canvas>
    <p className="sfw-caption-note">Schematic; the chips are drawn as packages, not to scale. What the drawing shows: the same equations become different code depending on the target, the arrays of section 6 sit in memory, and only the seed’s draws are fixed by the seed.</p>
  </Figure>;
}
