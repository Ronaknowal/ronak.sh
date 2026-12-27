import { Canvas, C, Figure, ink, Key, L, Mark, R, sub, T, Tc, fixed } from './NmShared.jsx';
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
    <Canvas label="Two machines. Top: a conventional computer, one processor and one memory joined by a bus, driven by a clock; every weight crosses the bus to be used. Bottom: a neuromorphic layout, four cells each with its own synapse memory beside it; spikes travel between cells as events; there is no shared bus to the weights." height={250} max={300}>
      {E => {
        const out = [], mid = E / 2;
        out.push(<T key="t1" x={mid} y={14} c={ink.B}>conventional: memory across a bus</T>);
        out.push(<Box key="cpu" x={mid - 106} y={26} w={84} h={36} c={ink.B} lines={['processor', 'clock']} />);
        out.push(<Box key="mem" x={mid + 22} y={26} w={84} h={36} c={ink.solver} lines={['memory', 'all weights']} />);
        out.push(<L key="bus" c={ink.B} sw={2.2} p={[[mid + 20, 44], [mid - 20, 44]]} />);
        out.push(<T key="bt" x={mid} y={78} c={ink.neutral}>every weight crosses the bus</T>);
        out.push(<T key="t2" x={mid} y={108} c={ink.A}>neuromorphic: memory beside each cell</T>);
        const xs = [mid - 96, mid - 32, mid + 32, mid + 96];
        xs.forEach((x, i) => {
          out.push(<C key={`c${i}`} x={x} y={150} r={13} c={ink.solver} />);
          out.push(<R key={`m${i}`} x={x - 14} y={170} w={28} h={14} c={ink.solver} fill={ink.solver} o={0.15} r={2} />);
          if (i < 3) out.push(<L key={`e${i}`} c={ink.A} sw={1.8} p={[[x + 14, 150], [xs[i + 1] - 15, 150]]} />);
        });
        out.push(<T key="cl" x={xs[0]} y={130} c={ink.text}>a cell</T>);
        out.push(<T key="ml" x={mid} y={204} c={ink.neutral}>synapse memory under each cell</T>);
        out.push(<T key="el" x={mid} y={226} c={ink.A}>spikes move as events, no bus</T>);
        return out;
      }}
    </Canvas>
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

export function NeuronKindsFigure() {
  return <Figure id="kinds">
    <Canvas label="Two ways to build the same cell. Top, analog: a capacitor holds the voltage, a transistor lets a small leak current out, a comparator fires when the voltage passes the threshold; eight copies made on one chip have slightly different thresholds, drawn as a spread of ticks. Bottom, digital: a register holds the voltage as an integer, a multiplier applies the decay, an adder adds the weight, a comparator checks the threshold; every copy computes the same numbers." height={302} max={300}>
      {E => {
        const out = [], l = 12, r = E - 12, mid = E / 2;
        out.push(<T key="ta" x={l} y={14} a="start" c={ink.text}>analog: physics does the sum</T>);
        const bw = Math.min(100, (r - l - 8) / 2), col = i => l + (i % 2) * (bw + 8);
        [['capacitor', 'holds V', ink.solver], ['transistor', 'leaks charge', ink.warn], ['comparator', 'fires at θ', ink.solver]].forEach(([a, b, c], i) => out.push(<Box key={`a${i}`} x={col(i)} y={24 + Math.floor(i / 2) * 42} w={bw} h={34} c={c} lines={[a, b]} />));
        const sx = l, sw = Math.min(200, r - l);
        out.push(<L key="sp" plain c={ink.axis} sw={1} p={[[sx, 128], [sx + sw, 128]]} />);
        [0.38, 0.45, 0.47, 0.5, 0.52, 0.55, 0.58, 0.64].forEach((v, i) => out.push(tick(`t${i}`, sx + sw * v, 128, ink.warn, 12, 2)));
        out.push(<T key="spt" x={sx} y={150} a="start" c={ink.warn}>θ of 8 copies: device spread</T>);
        out.push(<T key="td" x={l} y={182} a="start" c={ink.text}>digital: same numbers every copy</T>);
        const names = [['register', 'V'], ['multiply', 'decay'], ['add', 'weight'], ['compare', 'θ']];
        names.forEach(([a, b], i) => out.push(<Box key={`d${i}`} x={col(i)} y={192 + Math.floor(i / 2) * 42} w={bw} h={34} c={ink.B} lines={[a, b]} />));
        out.push(<T key="dt" x={l} y={292} a="start" c={ink.neutral}>schematic, no measured values</T>);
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
    <Canvas label="Four nested boxes, each a boundary for an energy figure. Innermost: one synaptic operation, where an incremental energy per operation is measured. Around it: the chip, where a global energy per operation includes leakage and the clock. Around that: the board, with embedded processors and the input and output links. Outermost: the whole computer or system, with its idle power." height={266} max={300}>
      {E => {
        const out = [], boxes = [['system: idle power', ink.line], ['board: host, I/O', ink.solver], ['chip: leak, clock', ink.B], ['one operation', ink.A]];
        const geo = [[8, 252], [30, 208], [52, 164], [82, 56]];
        boxes.forEach(([t, c], i) => {
          const pad = i * 14, x = 6 + pad, [y, h] = geo[i], w = E - 12 - 2 * pad;
          out.push(<R key={`b${i}`} x={x} y={y} w={w} h={h} c={c} fill={c} o={0.04} sw={1.6} r={4} />);
          out.push(<T key={`t${i}`} x={x + 8} y={y + 16} a="start" c={c === ink.line ? ink.neutral : c}>{t}</T>);
        });
        out.push(<T key="i" x={6 + 42 + 8} y={82 + 40} a="start" c={ink.A}>incremental energy</T>);
        out.push(<T key="g" x={6 + 28 + 8} y={158} a="start" c={ink.B}>global energy:</T>);
        out.push(<T key="g2" x={6 + 28 + 8} y={178} a="start" c={ink.B}>chip power ÷ rate</T>);
        return out;
      }}
    </Canvas>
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
  return <Figure id="loop">
    <Canvas label="Learning the readout on the chip. Spikes come in; the hidden layer, trained beforehand and frozen at 8 bits, counts its spikes for the trial. The readout cell adds its weights for those counts. A teacher signal gives the right answer. Each readout weight changes by the step size times its cell's count times the error, target minus output: only signals that reach that synapse. A rounding unit puts the new weight back on the grid, by rounding to the nearest level or stochastically with a random number. The dashed path is the alternative: a computer learns the weights and downloads them." height={322} max={300}>
      {E => {
        const out = [], w = Math.min(210, E - 30), x = (E - w) / 2, cx = E / 2;
        const rows = [['input spikes', 'one trial'], ['hidden layer, frozen', 'spike count per cell'], ['readout cell', 'sum of weight × count'], ['teacher: target − output', 'the error at the cell'], ['rounding unit', 'nearest, or random'], ['synapse memory', 'weight written back']];
        const cols = [ink.A, ink.solver, ink.solver, ink.warn, ink.B, ink.solver];
        rows.forEach(([a, b], i) => {
          out.push(<Box key={`b${i}`} x={x} y={8 + i * 48} w={w} h={34} c={cols[i]} lines={[a, b]} />);
          if (i < rows.length - 1) out.push(<L key={`a${i}`} c={ink.line} p={[[cx, 42 + i * 48], [cx, 56 + i * 48]]} />);
        });
        if (E - (x + w) > 18) out.push(<L key="back" c={ink.line} p={[[x + w, 8 + 5 * 48 + 17], [x + w + 10, 8 + 5 * 48 + 17], [x + w + 10, 8 + 2 * 48 + 17], [x + w, 8 + 2 * 48 + 17]]} />);
        if (x > 18) out.push(<L key="off" c={ink.muted} dash="4 3" p={[[x - 10, 8 + 1 * 48 + 17], [x - 10, 8 + 5 * 48 + 17], [x, 8 + 5 * 48 + 17]]} />);
        out.push(<T key="offt" x={E / 2} y={312} c={ink.muted}>{x > 18 ? 'dashed: learned on a computer, downloaded' : 'or: learned on a computer, downloaded'}</T>);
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
