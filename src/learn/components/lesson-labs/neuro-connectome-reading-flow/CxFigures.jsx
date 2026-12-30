import { Canvas, C, Figure, ink, Key, L, Mark, R, T, Tc, Units } from './CxShared.jsx';
import { FlyBrain } from '../anatomy/FlyBrain.jsx';
import { Fly, flyPoint } from '../anatomy/ModelOrganisms.jsx';
import { GapJunction, Synapse, synapsePoint, gapJunctionPoint } from '../anatomy/index.js';

/* Drawings for Whole-Brain Emulation & Connectomics.
 * Amber: what the wiring map records, and the arms that use it. Blue: stimulation and drive. Salmon: inhibition,
 * errors and what the map gets wrong. Neutral: cells and tissue. Muted: hidden parts and rivals with no map.
 * Inhibition ends in a bar, excitation in an arrowhead. Anatomy is schematic and says so. Every label has a line
 * of its own; no line is drawn through a label. */

/** An inhibitory connection: a line ending in a short bar across it. */
export function Bar({ p, c = ink.warn, sw = 1.6 }) {
  const [x1, y1] = p[p.length - 2], [x2, y2] = p[p.length - 1];
  const t = Math.atan2(y2 - y1, x2 - x1), n = 5;
  return <g><L plain c={c} sw={sw} p={p} />
    <L plain c={c} sw={sw + 0.6} p={[[x2 - n * Math.sin(t), y2 + n * Math.cos(t)], [x2 + n * Math.sin(t), y2 - n * Math.cos(t)]]} /></g>;
}

/** Lays out panels of fixed size in as many columns as fit. Each panel: (x, y, w) => elements; its height is `h`. */
export function panels(E, list, w0, h, gap = 12, top = 0) {
  const cols = Math.max(1, Math.min(list.length, Math.floor((E + gap) / (w0 + gap))));
  const w = (E - gap * (cols - 1)) / cols, out = [];
  list.forEach((draw, i) => {
    const x = (i % cols) * (w + gap), y = top + Math.floor(i / cols) * (h + gap);
    out.push(<g key={`panel${i}`}>{draw(x, y, w)}</g>);
  });
  return { out, height: top + Math.ceil(list.length / cols) * (h + gap) - gap, cols };
}
export const panelHeight = (E, n, w0, h, gap = 12, top = 0) => {
  const cols = Math.max(1, Math.min(n, Math.floor((E + gap) / (w0 + gap))));
  return top + Math.ceil(n / cols) * (h + gap) - gap + 4;
};

/* ------------------------------------------------------------ D1. the fly brain, mapped */

export function FlyMapFigure() {
  return <Figure id="cx-flymap">
    <Canvas label="Schematic, not to scale. Top: the whole fly seen from the side, its head marked; the brain fills most of the head. Below: that brain seen from the front. In the middle, the central brain, with the hole for the gut low on the midline, the antennal lobes either side of it, the mushroom bodies and the ring-shaped ellipsoid body; on each side an optic lobe, made of the lamina outermost, the large medulla and the lobula inside it. One neuron is traced from its cell body in the right optic lobe, through the lobula, into the central brain. A small square on the left half of the central brain marks one image tile; the whole brain was cut into thousands of thin sections and every section imaged in an electron microscope." height={220} max={330}>
      {E => {
        const out = [], cx = E / 2, cy = 136, s = Math.min(2, (E - 8) / 126), at = { x: cx, y: cy, scale: s };
        const P = (x, y) => [cx + x * s, cy + y * s];
        const fs = 0.8, fat = { x: 8 + 6 * fs, y: 22 + 14 * fs, scale: fs }, head = flyPoint('head', fat);
        out.push(<Units key="fly"><Fly at={fat} highlight={ink.map} highlightPart="head" /></Units>);
        out.push(<L key="hl" plain c={ink.map} sw={1} p={[[head[0] + 2, head[1] - 9 * fs], [head[0] + 2, 10], [8 + 108 * fs, 10]]} />);
        out.push(<Tc key="ht" x={12 + 108 * fs} y={14} a="start" hi={E - 2} c={ink.map}>head holds the brain</Tc>);
        out.push(<T key="s" x={E - 4} y={62} a="end" c={ink.muted}>schematic, not to scale</T>);
        const neuron = [[40.5, 18.6], [37.4, 13], [35.2, 5], [30, 0.4], [23, -5.6], [16.4, -10], [12.6, -12.4]].map(([x, y]) => P(x, y));
        const twigs = [[[35.2, 5], [37.6, 0.6]], [[35.2, 5], [33.2, -0.6]], [[36.4, 9], [38.4, 6.4]], [[12.6, -12.4], [11, -15]], [[12.6, -12.4], [10.4, -11.2]]].map(p => p.map(([x, y]) => P(x, y)));
        out.push(<Units key="brain"><FlyBrain at={at} /></Units>);
        out.push(<L key="n" plain c={ink.map} sw={2} p={neuron} />);
        twigs.forEach((t, i) => out.push(<L key={`tw${i}`} plain c={ink.map} sw={1.3} p={t} />));
        out.push(<C key="soma" x={neuron[0][0]} y={neuron[0][1]} r={3.2} c={ink.map} fill={ink.map} />);
        const lobeY = cy + 21 * s + 12, lobeX = 47 * s;
        out.push(<T key="lcb" x={cx} y={cy + 26.6 * s + 13} c={ink.neutral}>central brain</T>);
        out.push(<Tc key="lol" x={cx - lobeX} y={lobeY} lo={2} hi={E - 2} c={ink.neutral}>optic lobe</Tc>);
        out.push(<Tc key="lor" x={cx + lobeX} y={lobeY} lo={2} hi={E - 2} c={ink.neutral}>optic lobe</Tc>);
        const [nx, ny] = P(35.2, 3);
        out.push(<L key="nl" plain c={ink.map} sw={1} p={[[nx, ny], [nx, 80]]} />);
        out.push(<Tc key="ln" x={nx} y={76} hi={E - 2} c={ink.map}>one neuron, traced</Tc>);
        const [tx, ty] = P(-21, -13);
        out.push(<R key="tile" x={tx - 4} y={ty - 4} w={8} h={8} c={ink.input} sw={1.4} r={0} />);
        out.push(<L key="tl" plain c={ink.input} sw={1} p={[[tx, ty - 4], [tx, 80]]} />);
        out.push(<T key="tt" x={Math.max(4, tx - 60)} y={76} a="start" c={ink.input}>one image tile</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* D2 (the pipeline) and D3 (the errors) are drawn in CxDrawings.jsx, with the real objects. */

/* ------------------------------------------------------------ D4. what a connection record holds */

export function RecordFigure() {
  return <Figure id="cx-record">
    <Canvas label="One connection at the scale of a synapse, schematic, drawn in section as an electron micrograph shows it. On the left, the presynaptic ending, a swelling of the axon, holds a cluster of vesicles, some docked at the membrane facing the cleft; across the narrow cleft, the head of a dendritic spine on the right, the postsynaptic side, carries receptors (blue) in its membrane. Below them, enlarged and drawn from another place where the same two cells touch, a gap junction joins them directly: the two membranes run close together, bridged by channel proteins. An axon of a third cell passes by on the right and swells into a varicosity full of dense-core vesicles; the neuromodulator it releases (dots) bathes the whole contact. The map records the two partners and counts the synapses; it predicts the sign from the images; it does not record the strength of each synapse, the receptors' kinetics, the gap junction, the modulator or the cells' own currents. The cleft and the receptors are drawn several times too large." height={176} max={330}>
      {E => {
        const out = [], cx = E / 2, sat = { x: cx, y: 72, scale: 0.85, rotate: -90 }, gat = { x: cx, y: 132, scale: 1.15, rotate: -90 };
        const ves = synapsePoint('vesicle', sat), rec = synapsePoint('receptor', sat), gap = gapJunctionPoint('gap', gat);
        out.push(<Units key="syn">
          <Synapse at={sat} receptorColour={ink.input} />
          <GapJunction at={gat} width={30} connexons={3} spacing={8.5} />
        </Units>);
        out.push(<T key="lpre" x={cx - 44} y={22} c={ink.map}>presynaptic</T>);
        out.push(<T key="lpost" x={cx + 48} y={22} c={ink.input}>postsynaptic</T>);
        out.push(<L key="lvl" plain c={ink.map} sw={1} p={[[ves[0], ves[1]], [cx - 58, 102], [cx - 66, 102]]} />);
        out.push(<T key="lv" x={cx - 68} y={105.5} a="end" c={ink.map}>vesicles</T>);
        out.push(<L key="lrl" plain c={ink.input} sw={1} p={[[rec[0] + 0.6, rec[1] - 6], [rec[0] + 0.6, 44]]} />);
        out.push(<T key="lr" x={rec[0] - 3} y={42} a="end" c={ink.input}>receptors</T>);
        out.push(<L key="lgl" plain c={ink.muted} sw={1} p={[[gap[0] - 19.5, gap[1]], [cx - 26, gap[1]]]} />);
        out.push(<T key="lg" x={cx - 29} y={gap[1] + 3.5} a="end" c={ink.muted}>gap junction</T>);
        out.push(<T key="lg2" x={cx - 29} y={gap[1] + 16} a="end" c={ink.muted}>elsewhere</T>);
        // a third cell: an axon passing by, swollen into a varicosity full of dense-core vesicles, releasing modulator
        const ax = [[cx + 86, 104], [cx + 72, 118], [cx + 62, 134], [cx + 60, 158]];
        out.push(<L key="ax3" plain c={ink.muted} sw={2.2} p={ax} />);
        out.push(<C key="var" x={cx + 66} y={126} r={7} c={ink.muted} fill={ink.fill} sw={1.2} />);
        [[cx + 63.6, 124], [cx + 68.4, 125], [cx + 66, 129.4]].forEach(([x, y], i) => out.push(<C key={`dcv${i}`} x={x} y={y} r={1.5} c={ink.muted} fill={ink.muted} sw={0.5} />));
        [[cx + 52, 132], [cx + 46, 142], [cx + 50, 118], [cx + 40, 126], [cx + 36, 150], [cx + 28, 140], [cx - 20, 160], [cx + 8, 158], [cx - 62, 66], [cx - 46, 164]].forEach(([x, y], i) => out.push(<C key={`mm${i}`} x={x} y={y} r={1.5} c={ink.muted} fill={ink.muted} sw={0.6} />));
        out.push(<Tc key="lm" x={cx + 88} y={90} lo={cx + 44} hi={E - 2} c={ink.muted}>third cell</Tc>);
        out.push(<T key="lm2" x={cx + 20} y={173} a="start" c={ink.muted}>modulator</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D5. the five-cell circuit */

export function circuitParts(E, top, gFast, gSlow) {
  const out = [], cx = E / 2, xs = Math.min(70, E * 0.26);
  const cells = { f1: [cx - xs - 20, top + 18], f2: [cx - xs + 20, top + 18], s1: [cx + xs - 20, top + 18], s2: [cx + xs + 20, top + 18], hub: [cx, top + 86] };
  out.push(<T key="lf" x={cx - xs} y={top - 4} c={ink.map}>fast pair</T>);
  out.push(<T key="ls" x={cx + xs} y={top - 4} c={ink.map}>slow pair</T>);
  [['f1', 'f2'], ['s1', 's2']].forEach(([a, b]) => {
    out.push(<Bar key={`${a}${b}`} p={[[cells[a][0] + 9, cells[a][1] - 3], [cells[b][0] - 10, cells[b][1] - 3]]} />);
    out.push(<Bar key={`${b}${a}`} p={[[cells[b][0] - 9, cells[b][1] + 4], [cells[a][0] + 10, cells[a][1] + 4]]} />);
  });
  const wF = 0.8 + (gFast ?? 1.5) * 0.8, wS = 0.8 + (gSlow ?? 1.5) * 0.8;
  out.push(<Bar key="fh" sw={wF} p={[[cells.f1[0] + 4, cells.f1[1] + 10], [cells.hub[0] - 9, cells.hub[1] - 8]]} />);
  out.push(<Bar key="sh" sw={wS} p={[[cells.s1[0] - 4, cells.s1[1] + 10], [cells.hub[0] + 9, cells.hub[1] - 8]]} />);
  out.push(<T key="gf" x={(cells.f1[0] + cells.hub[0]) / 2 - 8} y={(cells.f1[1] + cells.hub[1]) / 2 + 6} a="end" c={ink.warn}>{gFast === undefined ? 'g fast' : `g fast ${gFast.toFixed(2)}`}</T>);
  out.push(<T key="gs" x={(cells.s1[0] + cells.hub[0]) / 2 + 8} y={(cells.s1[1] + cells.hub[1]) / 2 + 6} a="start" c={ink.warn}>{gSlow === undefined ? 'g slow' : `g slow ${gSlow.toFixed(2)}`}</T>);
  Object.entries(cells).forEach(([k, [x, y]]) => out.push(<C key={`c${k}`} x={x} y={y} r={9} c={k === 'hub' ? ink.text : ink.neutral} fill={ink.fill} />));
  out.push(<T key="lh" x={cx} y={top + 112} c={ink.text}>hub</T>);
  return { out, cells };
}

export function CircuitFigure() {
  return <Figure id="cx-circuit">
    <Canvas label="The five-cell circuit. Left, the fast pair: two cells that inhibit each other and tire. Right, the slow pair: the same, but they tire more slowly. Below, the hub, inhibited by one cell of the fast pair (strength g fast) and one cell of the slow pair (strength g slow). Every connection here is inhibitory and ends in a bar. The wiring never changes; only the strengths and the slow pair's tiring time do." height={138} max={330}>
      {E => circuitParts(E, 16).out}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D6. the firm's email log */

export function EmailFigure() {
  return <Figure id="cx-email">
    <Canvas label="The firm's email log, as a drawing. Four departments, each a group of desks. Arrows between desks carry the number of emails logged from one person to another. A manager's arrows end in bars: their emails say no. A memo, in blue, lands with two people in one department. A dashed line to the coffee machine marks conversations the log never sees." height={E => (E >= 300 ? 190 : 276)} max={330}>
      {E => {
        const out = [], wide = E >= 300, dw = wide ? (E - 30) / 4 : (E - 10) / 2, dh = 70;
        const depts = [0, 1, 2, 3].map(i => ({ x: wide ? i * (dw + 10) : (i % 2) * (dw + 10), y: wide ? 24 : 24 + Math.floor(i / 2) * (dh + 34) }));
        const desks = depts.map(d => [[d.x + dw * 0.25, d.y + 22], [d.x + dw * 0.7, d.y + 22], [d.x + dw * 0.48, d.y + 52]]);
        depts.forEach((d, i) => {
          out.push(<R key={`d${i}`} x={d.x} y={d.y} w={dw} h={dh} c={ink.axis} fill="none" sw={1} r={4} />);
          out.push(<T key={`dl${i}`} x={d.x + dw / 2} y={d.y + dh + 13} c={ink.muted}>{['sales', 'legal', 'design', 'ops'][i]}</T>);
        });
        const arrow = (a, b, n, key, inhib = false, at = 0.4, side = 1) => {
          const [x1, y1] = a, [x2, y2] = b, t = Math.atan2(y2 - y1, x2 - x1), s = 9;
          const p = [[x1 + s * Math.cos(t), y1 + s * Math.sin(t)], [x2 - s * Math.cos(t), y2 - s * Math.sin(t)]];
          out.push(inhib ? <Bar key={key} p={p} /> : <L key={key} c={ink.map} sw={1.4} p={p} />);
          let nx = -Math.sin(t), ny = Math.cos(t); if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
          nx *= side; ny *= side;
          out.push(<T key={`${key}n`} x={(1 - at) * x1 + at * x2 + 11 * nx} y={(1 - at) * y1 + at * y2 + 11 * ny + 4} c={inhib ? ink.warn : ink.map}>{n}</T>);
        };
        arrow(desks[0][0], desks[0][1], 7, 'a1');
        arrow(desks[0][1], desks[0][2], 3, 'a2', false, 0.5, -1);
        arrow(desks[0][1], desks[1][0], 2, 'a3', true, 0.3);
        arrow(desks[1][0], desks[1][2], 5, 'a4');
        arrow(desks[2][1], desks[3][0], 4, 'a5', false, 0.3);
        desks.flat().forEach(([x, y], i) => out.push(<C key={`k${i}`} x={x} y={y} r={6} c={ink.neutral} fill={ink.fill} />));
        const memo = desks[0][0];
        out.push(<L key="memo" c={ink.input} sw={1.8} p={[[memo[0] - 4, 8], [memo[0] - 1, memo[1] - 8]]} />);
        out.push(<T key="ml" x={memo[0] + 4} y={12} a="start" c={ink.input}>memo</T>);
        const cof = wide ? [E - 14, 168] : [E - 14, 254];
        const c2 = desks[2][2];
        out.push(<L key="cf" plain dash="3 3" c={ink.muted} sw={1.2} p={[[c2[0] + 6, c2[1] + 4], [cof[0] - 8, cof[1] - 4]]} />);
        out.push(<R key="cup" x={cof[0] - 8} y={cof[1] - 8} w={10} h={10} c={ink.muted} fill="none" sw={1.2} r={1} />);
        out.push(<T key="cl" x={E - 2} y={cof[1] + 18} a="end" c={ink.muted}>coffee: not logged</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D7. the mini-brain: map and hidden parts */

export function MiniBrainFigure() {
  return <Figure id="cx-minibrain">
    <Canvas label="The simulated mini-brain, 11 of its 120 cells drawn (4 sensory, 5 interneurons, 2 output cells), in two panels. The first panel, the map, shows: sensory cells of four senses, interneurons and output cells, connections with their synapse counts, and a sign per cell (bar ends for the inhibitory interneurons). The second panel, what it hides, shows the same cells with each connection's real efficacy (line width), each interneuron's own threshold (a level mark inside the cell), a gap junction between two interneurons (zigzag), and the dial that scales all inhibition." height={E => (E >= 300 ? 170 : 330)} max={330}>
      {E => {
        const out = [], wide = E >= 300, pw = wide ? (E - 16) / 2 : E, ph = 150;
        const draw = (x0, y0, hidden) => {
          const col = [x0 + 26, x0 + pw / 2, x0 + pw - 24];
          const S = [0, 1, 2, 3].map(i => [col[0], y0 + 28 + i * 28]);
          const I = [0, 1, 2, 3, 4].map(i => [col[1], y0 + 24 + i * 24]);
          const O = [0, 1].map(i => [col[2], y0 + 52 + i * 44]);
          out.push(<T key={`h${hidden}`} x={x0 + pw / 2} y={y0 + 6} c={hidden ? ink.muted : ink.map}>{hidden ? 'what it hides' : 'the map'}</T>);
          const edges = [[S[0], I[0], 6, 1.6, 0], [S[1], I[1], 4, 0.6, 0], [S[2], I[2], 5, 2.4, 0], [S[3], I[4], 3, 1.0, 0], [I[0], O[0], 5, 1.2, 0], [I[1], I[2], 4, 0.5, 1], [I[2], O[1], 6, 2.0, 0], [I[3], O[0], 2, 1.4, 1], [I[4], I[3], 3, 0.8, 0]];
          edges.forEach(([a, b, n, eff, inh], i) => {
            const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
            const p = [[a[0] + 8 * Math.cos(t), a[1] + 8 * Math.sin(t)], [b[0] - 9 * Math.cos(t), b[1] - 9 * Math.sin(t)]];
            const sw = hidden ? 0.6 + eff * 1.2 : 1.4;
            out.push(inh ? <Bar key={`e${hidden}${i}`} sw={sw} p={p} /> : <L key={`e${hidden}${i}`} c={hidden ? ink.muted : ink.map} sw={sw} p={p} />);
            if (!hidden && i < 4) out.push(<T key={`en${i}`} x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 - 7} c={ink.map}>{n}</T>);
          });
          [...S, ...I, ...O].forEach(([x, y], i) => out.push(<C key={`n${hidden}${i}`} x={x} y={y} r={7} c={i < 4 ? ink.input : ink.neutral} fill={ink.fill} />));
          if (hidden) {
            out.push(<L key="gj" plain c={ink.muted} sw={1.3} p={[[I[3][0] + 7, I[3][1] + 3], [I[3][0] + 13, I[3][1] + 8], [I[3][0] + 7, I[3][1] + 12], [I[3][0] + 13, I[3][1] + 16], [I[4][0] + 7, I[4][1] - 3]]} />);
            out.push(<T key="gjl" x={I[3][0] + 18} y={I[3][1] + 14} a="start" c={ink.muted}>gap</T>);
            I.forEach(([x, y], i) => out.push(<L key={`tk${i}`} plain c={ink.text} sw={1.6} p={[[x - 4, y + 3 - 1.5 * i], [x + 4, y + 3 - 1.5 * i]]} />));
            out.push(<C key="dial" x={x0 + pw - 16} y={y0 + 16} r={8} c={ink.warn} fill="none" sw={1.2} />);
            out.push(<L key="dn" plain c={ink.warn} sw={1.6} p={[[x0 + pw - 16, y0 + 16], [x0 + pw - 11, y0 + 11]]} />);
            out.push(<T key="dl" x={x0 + pw - 28} y={y0 + 20} a="end" c={ink.warn}>dial</T>);
          }
          out.push(<T key={`c0${hidden}`} x={col[0]} y={y0 + ph} c={ink.input}>sensory</T>);
          out.push(<T key={`c1${hidden}`} x={col[1]} y={y0 + ph} c={ink.neutral}>inter</T>);
          out.push(<T key={`c2${hidden}`} x={col[2]} y={y0 + ph} c={ink.neutral}>output</T>);
        };
        draw(0, 6, 0);
        draw(wide ? pw + 16 : 0, wide ? 6 : 172, 1);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D8. what each arm is told */

const TOLD = [
  ['stimulated cells', ink.input], ['the map', ink.map], ['resting rates', ink.neutral], ['past experiments on this brain', ink.muted], ['the sense of the stimulated cells', ink.muted], ['the true network', ink.text],
];
const ARMS_TOLD = [
  ['one hop', [1, 1, 0, 0, 0, 0]], ['walks', [1, 1, 0, 0, 0, 0]], ['bare map', [1, 1, 0, 0, 0, 0]], ['map + rates', [1, 1, 1, 0, 0, 0]],
  ['map + half rates', [1, 1, 0.5, 0, 0, 0]], ['look-up', [1, 0, 0, 1, 1, 0]], ['training average', [0, 0, 0, 1, 0, 0]], ['blend', [1, 1, 1, 1, 1, 0]], ['limit', [1, 0, 0, 0, 0, 1]],
];

export function ToldFigure() {
  return <Figure id="cx-told">
    <Canvas label={`What each way of predicting is told. Columns: ${TOLD.map(t => t[0]).join('; ')}. A filled mark means the arm is told it, a half mark resting rates of half the cells, an empty ring that it is not. ${ARMS_TOLD.map(([n, v]) => `${n}: ${TOLD.filter((_, i) => v[i]).map((t, i) => t[0]).join(', ')}`).join('. ')}. Every arm except the training average is told which cells were stimulated; the look-up and the average need past experiments on this same brain, and only the look-up and the blend are told the sense; only the limit sees the true network.`}
      height={40 + ARMS_TOLD.length * 22 + 108} max={330}>
      {E => {
        const out = [], x0 = Math.min(118, E * 0.42), cw = (E - x0 - 4) / TOLD.length;
        TOLD.forEach(([name, c], j) => out.push(<T key={`n${j}`} x={x0 + cw * (j + 0.5)} y={14} c={c}>{String(j + 1)}</T>));
        ARMS_TOLD.forEach(([name, v], i) => {
          const y = 40 + i * 22;
          out.push(<T key={`a${i}`} x={4} y={y + 4} a="start" c={name === 'limit' ? ink.text : name.includes('map') || ['one hop', 'walks', 'blend'].includes(name) ? ink.map : ink.muted}>{name}</T>);
          v.forEach((k, j) => {
            const cx = x0 + cw * (j + 0.5), c = TOLD[j][1];
            if (k === 1) out.push(<C key={`m${i}${j}`} x={cx} y={y} r={5} c={c} fill={c} />);
            else if (k === 0.5) out.push(<g key={`m${i}${j}`}><C x={cx} y={y} r={5} c={c} fill="none" /><L plain close c={c} fill={c} sw={0.5} p={Array.from({ length: 13 }, (_, t) => [cx + 5 * Math.cos(Math.PI / 2 + Math.PI * t / 12), y - 5 * Math.sin(Math.PI / 2 + Math.PI * t / 12)])} /></g>);
            else out.push(<C key={`m${i}${j}`} x={cx} y={y} r={5} c={ink.axis} fill="none" sw={1.1} />);
          });
        });
        const ky = 40 + ARMS_TOLD.length * 22 + 6;
        TOLD.forEach(([name, c], j) => {
          out.push(<T key={`k${j}`} x={4} y={ky + 10 + j * 16} a="start" c={c}>{`${j + 1} ${name}`}</T>);
        });
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D10. the evidence ladder */

const RUNGS = ['anatomy reconstructed', 'parameters chosen', 'parameters measured', 'new stimulations predicted', 'behaviour in a body', 'outside what this page can test'];

const LADDER_MARKS = [['this page', 'square', ink.map, 88], ['fly brain model', 'triangle', ink.input, 88], ['fly visual models', 'diamond', ink.neutral, 88]];

export function LadderFigure() {
  return <Figure id="cx-ladder">
    <Canvas label="The evidence ladder for an emulation claim, from the bottom: anatomy reconstructed, with its error rates; parameters chosen; parameters measured; responses to new stimulations predicted and checked at the level of neurons; behaviour reproduced in a body and an environment; and, above the ladder, claims about a mind, outside what this page can test. Each rung needs the ones below it. Markers place this page's map plus resting rates, the published fly brain model with one hand-set strength, and the fly visual-system models trained on a task." height={210} max={330}>
      {E => {
        const out = [], x1 = 8, x2 = 186;
        out.push(<L key="r1" plain c={ink.rule} sw={2} p={[[x1, 200], [x1, 44]]} />);
        out.push(<L key="r2" plain c={ink.rule} sw={2} p={[[x2, 200], [x2, 44]]} />);
        RUNGS.forEach((name, i) => {
          const y = 190 - i * 30, top = i === RUNGS.length - 1;
          if (!top) out.push(<L key={`g${i}`} plain c={ink.rule} sw={2} p={[[x1, y], [x2, y]]} />);
          out.push(<T key={`t${i}`} x={top ? x1 : x1 + 6} y={top ? 26 : y - 6} a="start" c={top ? ink.muted : ink.neutral}>{name}</T>);
        });
        out.push(<L key="dash" plain dash="3 3" c={ink.axis} sw={1} p={[[x1, 36], [x2 + 30, 36]]} />);
        LADDER_MARKS.forEach(([, shape, c, y], k) => out.push(<Mark key={`m${k}`} x={x2 + 14 + 12 * k} y={y} shape={shape} c={c} size={4} />));
        return out;
      }}
    </Canvas>
    <Key items={LADDER_MARKS.map(([name, shape, c]) => ({ name, shape, c }))} />
  </Figure>;
}

/* ------------------------------------------------------------ D11. the scale ladder */

export const SCALE = [
  // [label, neurons, kind, note]
  ['worm (hermaphrodite)', 302, 'quoted'],
  ['first-instar larva', 3000, 'quoted'],
  ['human cortex, 1 mm³ †', 16087, 'mapped'],
  ['adult fly brain', 139255, 'mapped'],
  ['mouse brain', 7e7, 'quoted'],
  ['human brain', 8.6e10, 'counted'],
];
const KIND = { mapped: ['square', ink.map], counted: ['circle', ink.neutral], quoted: ['triangle', ink.muted] };

export function ScaleFigure() {
  return <Figure id="cx-scale">
    <Canvas label={`Numbers of neurons on a logarithmic axis from 100 to 100 billion. ${SCALE.map(([l, n, k]) => `${l}: ${n.toLocaleString('en-US')} (${k})`).join('; ')}. Squares are counts from an electron-microscope map, the circle a count by cell-nucleus counting, triangles numbers quoted by another source. The human cortex count (marked with a dagger) is from surgically removed temporal cortex of one 45-year-old patient with drug-resistant epilepsy.`} height={46 + SCALE.length * 20 + 34} max={330}>
      {E => {
        const out = [], x0 = 10, x1 = E - 10, lo = 2, hi = 11;
        const X = n => x0 + (Math.log10(n) - lo) / (hi - lo) * (x1 - x0);
        const ay = 30;
        out.push(<L key="ax" plain c={ink.axis} sw={1.2} p={[[x0, ay], [x1, ay]]} />);
        [[2, '10²'], [5, '10⁵'], [8, '10⁸'], [11, '10¹¹']].forEach(([e, s]) => { out.push(<L key={`t${e}`} plain c={ink.axis} sw={1} p={[[X(10 ** e), ay - 4], [X(10 ** e), ay + 4]]} />); out.push(<T key={`tl${e}`} x={X(10 ** e)} y={ay - 9} a={e === 11 ? 'end' : e === 2 ? 'start' : 'middle'} c={ink.muted}>{s}</T>); });
        SCALE.forEach(([label, n, kind], i) => {
          const y = ay + 22 + i * 20, x = X(n), [shape, c] = KIND[kind];
          out.push(<L key={`s${i}`} plain c={c} sw={2} p={[[x, ay - 3], [x, ay + 3]]} />);
          out.push(<Mark key={`m${i}`} x={x} y={y} shape={shape} c={c} size={4} />);
          const right = x < (x0 + x1) / 2;
          out.push(<T key={`l${i}`} x={right ? x + 9 : x - 9} y={y + 4} a={right ? 'start' : 'end'} c={c}>{label}</T>);
        });
        const ky = ay + 22 + SCALE.length * 20 + 6;
        [['mapped', 'EM map'], ['counted', 'counted'], ['quoted', 'quoted']].forEach(([k, name], j) => {
          const [shape, c] = KIND[k], x = 10 + j * (E - 20) / 3;
          out.push(<Mark key={`k${j}`} x={x + 4} y={ky} shape={shape} c={c} size={4} />);
          out.push(<T key={`kl${j}`} x={x + 14} y={ky + 4} a="start" c={c}>{name}</T>);
        });
        return out;
      }}
    </Canvas>
    <p className="cx-caption-note">† Human cortex: surgically removed temporal cortex of one 45-year-old patient with drug-resistant epilepsy; one cubic millimetre, 16,087 neurons among 57,216 cells.</p>
  </Figure>;
}
