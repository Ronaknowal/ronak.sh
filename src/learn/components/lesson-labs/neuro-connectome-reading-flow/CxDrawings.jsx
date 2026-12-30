import { Canvas, C, Figure, ink, L, R, T, Tc, Units } from './CxShared.jsx';
import { Bar, panels, panelHeight } from './CxFigures.jsx';
import { ElectronMicroscope, microscopePoint, NeuropilSection, PolyadicSynapse, polyadicPoint, SectionRibbon } from '../anatomy/ElectronMicroscopy.jsx';
import { FlyBrain, flyBrainPoint } from '../anatomy/FlyBrain.jsx';
import { Worm } from '../anatomy/ModelOrganisms.jsx';
import { Rodent, rodentPoint } from '../anatomy/Rodent.jsx';
import { ellipse, smooth, tube } from '../anatomy/geom.js';
import { tone } from '../anatomy/palette.js';

/* Drawings added in the full pass (December 2026): the real objects of the connectome pipeline (the cut, the
 * microscope, an image tile of neuropil, a polyadic fly synapse, reconstructed neurites), the five errors drawn on
 * them, the adjacency matrix, a detector at a threshold, the worm stimulation atlas, the two published fly models,
 * the mapped volumes to one scale, and the functional-connectomics experiment.  Colour roles as in CxShared.jsx:
 * amber what the map records, blue stimulation and drive, salmon errors and inhibition, neutral cells and tissue,
 * muted hidden parts.  Labels sit outside the anatomy, with leaders that end on their part. */

/* Paths in units drawn through <Units> are scaled by the canvas; these helpers keep strokes in the canvas's style. */
const P = (d, { fill = 'none', stroke = tone.outline, sw = 1, o, dash } = {}) => <path d={d} fill={fill} fillOpacity={o} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />;

/** A reconstructed neurite: a tapering tube through `pts` with half-widths `w`. */
const Neurite = ({ pts, w, c, o = 0.55 }) => <Units>{P(tube(pts, w, w, { capStart: true }), { fill: c, o, stroke: c, sw: 1 })}</Units>;

const SEG = [ink.map, ink.input, ink.neutral, ink.muted, ink.rule]; // segmentation colours: identity only
const segColours = () => Object.fromEntries(Array.from({ length: 22 }, (_, i) => [i, i === 0 ? ink.map : [1, 2, 3].includes(i) ? ink.input : SEG[2 + (i % 3)]]));

/* ------------------------------------------------------------ D2. from tissue to graph, drawn as the objects */

const STAGES = [
  ['1. cut', (x, y, w) => {
    const s = Math.min((w - 8) / 58, 1.5), at = { x: x + (w - 58 * s) / 2 + 12 * s, y: y + 22 + 40 * s, scale: s };
    return [<Units key="u"><SectionRibbon at={at} highlight={ink.map} /></Units>, <T key="l" x={x + w / 2} y={y + 118} c={ink.muted}>serial sections</T>];
  }],
  ['2. image', (x, y, w) => {
    const s = 0.74, at = { x: x + 17, y: y + 22 + 0 * s, scale: s }, cam = microscopePoint('camera', at), t = Math.min(42, w - 58);
    return [<Units key="u"><ElectronMicroscope at={at} beam={ink.input} /><NeuropilSection at={{ x: x + w - t - 2, y: y + 52 }} w={t} h={t} /></Units>,
      <L key="a" c={ink.input} sw={1.2} p={[[cam[0] + 6, cam[1] - 3], [x + w - t - 6, y + 52 + t / 2]]} />,
      <T key="l" x={x + w / 2} y={y + 118} c={ink.muted}>EM image</T>];
  }],
  ['3. segment', (x, y, w) => {
    const t = Math.min(w - 16, 84);
    return [<Units key="u"><NeuropilSection at={{ x: x + (w - t) / 2, y: y + 20 }} w={t} h={t} colours={segColours()} /></Units>,
      <T key="l" x={x + w / 2} y={y + 118} c={ink.muted}>a colour per cell</T>];
  }],
  ['4. synapses', (x, y, w) => {
    const s = Math.min(1.3, (w - 10) / 52), at = { x: x + w / 2, y: y + 22 + 31 * s, scale: s }, tb = polyadicPoint('tbar', at);
    const out = [<Units key="u"><PolyadicSynapse at={at} highlight={ink.map} partnerColours={{ 0: ink.input, 1: ink.input, 2: ink.input }} /></Units>];
    [0, 1, 2].forEach(i => { const q = polyadicPoint('partner', at, { index: i }); out.push(<L key={`a${i}`} c={ink.map} sw={1.4} head={4.5} p={[[tb[0], tb[1] + 2], [q[0], q[1] - 2]]} />); });
    out.push(<T key="l" x={x + w / 2} y={y + 118} c={ink.muted}>1 pre → 3 post</T>);
    return out;
  }],
  ['5. proofread', (x, y, w) => {
    const cx = x + w / 2, k = (w - 12) / 90;
    const X = (u, v) => [cx + u * k, v];
    const a = [X(-44, y + 44), X(-24, y + 40), X(-6, y + 42)], b = [X(6, y + 42), X(24, y + 38), X(44, y + 34)], br = [X(-24, y + 40), X(-14, y + 28), X(-4, y + 24)];
    const c1 = [X(-44, y + 92), X(-14, y + 80), X(8, y + 72), X(44, y + 64)], c2 = [X(-40, y + 64), X(-12, y + 70), X(10, y + 80), X(42, y + 94)];
    return [<Neurite key="a" pts={a} w={[3, 2.4, 2]} c={ink.map} />, <Neurite key="br" pts={br} w={[1.6, 1.2, 0.9]} c={ink.map} />, <Neurite key="b" pts={b} w={[2, 1.8, 1.4]} c={ink.input} />,
      <L key="j" plain c={ink.text} sw={1.4} dash="2 2" p={[X(-5, y + 42), X(5, y + 42)]} />,
      <Neurite key="c1" pts={c1} w={[2.4, 2, 1.8, 1.4]} c={ink.neutral} o={0.5} />, <Neurite key="c2" pts={c2} w={[2.2, 1.9, 1.7, 1.3]} c={ink.neutral} o={0.5} />,
      <L key="x" plain c={ink.warn} sw={1.8} p={[X(-2, y + 66), X(6, y + 84)]} />,
      <T key="l" x={cx} y={y + 118} c={ink.muted}>join, cut</T>];
  }],
  ['6. graph', (x, y, w) => {
    const o = [], cx = x + w / 2;
    const A = [cx - 28, y + 40], B = [cx + 28, y + 40], Cc = [cx, y + 82];
    o.push(<L key="ab" c={ink.map} sw={1.6} p={[[A[0] + 8, A[1]], [B[0] - 8, B[1]]]} />);
    o.push(<T key="abl" x={cx} y={A[1] - 6} c={ink.map}>7</T>);
    o.push(<Bar key="bc" p={[[B[0] - 4, B[1] + 7], [Cc[0] + 6, Cc[1] - 6]]} />);
    o.push(<T key="bcl" x={cx + 24} y={y + 66} a="start" c={ink.warn}>3</T>);
    o.push(<L key="ac" c={ink.map} sw={1.6} p={[[A[0] + 4, A[1] + 7], [Cc[0] - 6, Cc[1] - 6]]} />);
    o.push(<T key="acl" x={cx - 24} y={y + 66} a="end" c={ink.map}>2</T>);
    [A, B, Cc].forEach(([a, b], i) => o.push(<C key={`n${i}`} x={a} y={b} r={7} c={ink.neutral} fill={ink.fill} />));
    o.push(<T key="l" x={cx} y={y + 118} c={ink.muted}>counts, signs</T>);
    return o;
  }],
];

export function PipelineFigure() {
  const W0 = 100, H = 124;
  return <Figure id="cx-pipeline">
    <Canvas label="From tissue to graph in six steps, each drawn as the thing itself. 1, cut: a resin block holding the stained brain (its darker core) is lowered past a diamond knife, and the sections it cuts float away on the water of the knife's boat as a ribbon. 2, image: a transmission electron microscope, the electron beam (blue) running down its column through the magnetic lenses and the section on the specimen holder, records each section as image tiles; one tile shows cell profiles cut across, their membranes, mitochondria, and a synapse. 3, segment: the same tile with every profile given its own colour, so that each cell can be followed from section to section. 4, synapses: one fly synapse enlarged: a presynaptic bouton full of vesicles with a T-shaped dense body (the T-bar) at its membrane, facing three postsynaptic profiles; the detector names one sender and its several receivers. 5, proofread: two pieces of one neurite, given different identities, are joined; two neurites that touch and were merged into one are cut apart. 6, graph: cells as nodes, edges carrying synapse counts, an arrowhead for an excitatory cell and a bar for an inhibitory one. Not to scale." height={E => panelHeight(E, 6, W0, H)} max={330}>
      {E => panels(E, STAGES.map(([title, draw]) => (x, y, w) => [<T key="t" x={x + w / 2} y={y + 11} c={ink.text}>{title}</T>, ...draw(x, y, w)]), W0, H).out}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D2b. the graph as a matrix */

export function MatrixFigure() {
  return <Figure id="cx-matrix">
    <Canvas label="The same three-cell graph as a drawing and as its adjacency matrix. Left: cell 1 sends 7 synapses to cell 2 and 2 synapses to cell 3; cell 2, inhibitory, sends 3 synapses to cell 3 (a bar end). Right: the matrix N syn, with one row per receiving cell i and one column per sending cell j: row 2, column 1 holds 7; row 3, column 1 holds 2; row 3, column 2 holds 3; every other entry is 0. Under the columns, the sign of each sending cell: plus, minus, plus. Target first: a row lists what a cell receives." height={132} max={330}>
      {E => {
        const out = [], gw = 92, gx = Math.max(4, (E - gw - 112) / 3), mx = gx + gw + Math.max(16, (E - gw - 112) / 3), cs = 22, my = 34;
        const A = [gx + 16, 54], B = [gx + gw - 16, 54], Cc = [gx + gw / 2, 116];
        out.push(<L key="ab" c={ink.map} sw={1.6} p={[[A[0] + 10, A[1]], [B[0] - 10, B[1]]]} />);
        out.push(<T key="abl" x={(A[0] + B[0]) / 2} y={A[1] - 7} c={ink.map}>7</T>);
        out.push(<L key="ac" c={ink.map} sw={1.6} p={[[A[0] + 5, A[1] + 9], [Cc[0] - 6, Cc[1] - 8]]} />);
        out.push(<T key="acl" x={(A[0] + Cc[0]) / 2 - 8} y={(A[1] + Cc[1]) / 2 + 4} a="end" c={ink.map}>2</T>);
        out.push(<Bar key="bc" p={[[B[0] - 5, B[1] + 9], [Cc[0] + 6, Cc[1] - 8]]} />);
        out.push(<T key="bcl" x={(B[0] + Cc[0]) / 2 + 8} y={(B[1] + Cc[1]) / 2 + 4} a="start" c={ink.warn}>3</T>);
        [A, B, Cc].forEach(([a, b], i) => { out.push(<C key={`n${i}`} x={a} y={b} r={9} c={i === 1 ? ink.warn : ink.neutral} fill={ink.fill} />); out.push(<T key={`nl${i}`} x={a} y={b + 4} c={ink.text}>{String(i + 1)}</T>); });
        const N = [[0, 0, 0], [7, 0, 0], [2, 3, 0]], sign = ['+', '−', '+'];
        out.push(<T key="fj" x={mx + 1.5 * cs} y={12} c={ink.muted}>from j</T>);
        [0, 1, 2].forEach(j => out.push(<T key={`cj${j}`} x={mx + (j + 0.5) * cs} y={my - 6} c={ink.muted}>{String(j + 1)}</T>));
        [0, 1, 2].forEach(i => out.push(<T key={`ri${i}`} x={mx - 6} y={my + (i + 0.5) * cs + 4} a="end" c={ink.muted}>{String(i + 1)}</T>));
        out.push(<T key="ti" x={mx - 6} y={my - 6} a="end" c={ink.muted}>to i</T>);
        N.forEach((row, i) => row.forEach((v, j) => {
          out.push(<R key={`c${i}${j}`} x={mx + j * cs} y={my + i * cs} w={cs} h={cs} c={ink.axis} sw={1} r={0} fill={v ? ink.map : 'none'} o={v ? 0.18 : undefined} />);
          out.push(<T key={`v${i}${j}`} x={mx + (j + 0.5) * cs} y={my + (i + 0.5) * cs + 4} c={v ? (j === 1 ? ink.warn : ink.map) : ink.axis}>{String(v)}</T>);
        }));
        sign.forEach((s, j) => out.push(<T key={`s${j}`} x={mx + (j + 0.5) * cs} y={my + 3 * cs + 16} c={j === 1 ? ink.warn : ink.map}>{s}</T>));
        out.push(<T key="sg" x={mx - 6} y={my + 3 * cs + 16} a="end" c={ink.muted}>sign</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ D3. the five errors, on the objects */

const ERRORS = [
  ['1. split', (x, y, w) => {
    const cx = x + w / 2, k = (w - 14) / 90, X = (u, v) => [cx + u * k, y + 14 + v];
    return [<Neurite key="a" pts={[X(-44, 50), X(-22, 46), X(-3, 44)]} w={[3, 2.5, 1.4]} c={ink.map} />, <Neurite key="b" pts={[X(-22, 46), X(-14, 32), X(-4, 26)]} w={[1.6, 1.2, 0.9]} c={ink.map} />,
      <Neurite key="c" pts={[X(3, 44), X(22, 42), X(44, 36)]} w={[1.4, 1.8, 1.4]} c={ink.input} />, <Neurite key="d" pts={[X(22, 42), X(30, 54), X(40, 60)]} w={[1.3, 1, 0.8]} c={ink.input} />,
      <T key="l" x={cx} y={y + 98} c={ink.muted}>one cell, two IDs</T>];
  }],
  ['2. merge', (x, y, w) => {
    const cx = x + w / 2, k = (w - 14) / 90, X = (u, v) => [cx + u * k, y + 14 + v];
    return [<Neurite key="a" pts={[X(-44, 26), X(-12, 38), X(12, 46), X(44, 58)]} w={[2.2, 2, 1.8, 1.4]} c={ink.map} />, <Neurite key="b" pts={[X(-44, 60), X(-12, 50), X(10, 40), X(44, 28)]} w={[2.2, 2, 1.8, 1.4]} c={ink.map} />,
      <T key="l" x={cx} y={y + 98} c={ink.muted}>two cells, one ID</T>];
  }],
  ['3. missed synapse', (x, y, w) => {
    const s = 1.25, at = { x: x + w / 2, y: y + 56, scale: s }, tb = polyadicPoint('tbar', at), out = [<Units key="u"><PolyadicSynapse at={at} /></Units>];
    [0, 1, 2].forEach(i => { const q = polyadicPoint('partner', at, { index: i }); out.push(<L key={`a${i}`} c={i === 2 ? ink.muted : ink.map} dash={i === 2 ? '2 2' : undefined} sw={1.3} head={4} p={[[tb[0], tb[1] + 2], [q[0], q[1]]]} />); });
    out.push(<T key="l" x={x + w / 2} y={y + 98} c={ink.muted}>real, not found</T>);
    return out;
  }],
  ['4. false synapse', (x, y, w) => {
    const cx = x + w / 2, a = smooth(ellipse(cx - 17, y + 52, 16, 18, 0, 360, 24, 10), true), b = smooth(ellipse(cx + 17, y + 52, 16, 17, 0, 360, 24, -8), true);
    return [<Units key="ab">{P(a, { fill: tone.tissue })}{P(b, { fill: tone.tissue })}</Units>,
      <L key="e" c={ink.warn} sw={1.6} head={4.5} p={[[cx - 16, y + 52], [cx + 16, y + 52]]} />, <T key="l" x={cx} y={y + 98} c={ink.muted}>found, not real</T>];
  }],
  ['5. wrong sign', (x, y, w) => {
    const at = { x: x + w / 2, y: y + 56, scale: 1.25 }, q0 = polyadicPoint('partner', at, { index: 0, partners: 2 }), q1 = polyadicPoint('partner', at, { index: 1, partners: 2 });
    return [<Units key="u"><PolyadicSynapse at={at} partners={2} highlight={ink.muted} /></Units>,
      <L key="e" c={ink.map} sw={1.4} head={4} p={[[at.x - 2, at.y - 4], [q0[0], q0[1]]]} />, <Bar key="f" sw={1.4} p={[[at.x + 2, at.y - 4], [q1[0], q1[1]]]} />,
      <T key="l" x={x + w / 2} y={y + 98} c={ink.muted}>which sign?</T>];
  }],
];

export function ErrorsFigure() {
  const W0 = 112, H = 104;
  return <Figure id="cx-errors">
    <Canvas label="Five ways a map can be wrong, drawn on reconstructed neurites and synapses. 1, split: one neuron reconstructed as two pieces, amber and blue, two identities for one cell. 2, merge: two neurites that touch, painted in one colour, one identity for two cells. 3, missed synapse: a T-bar synapse with three receivers; two links are found (amber arrows), the third is real but not found (dashed). 4, false synapse: two profiles that touch with no vesicles and no T-bar, yet a synapse is reported between them (salmon arrow). 5, wrong sign: one bouton, and the transmitter guessed from the image decides whether its effect is drawn as an arrowhead (excites) or a bar (inhibits)." height={E => panelHeight(E, 5, W0, H)} max={330}>
      {E => panels(E, ERRORS.map(([title, draw]) => (x, y, w) => [<T key="t" x={x + w / 2} y={y + 11} c={ink.text}>{title}</T>, ...draw(x, y, w)]), W0, H).out}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ the worm stimulation atlas */

export function AtlasFigure() {
  return <Figure id="cx-atlas">
    <Canvas label="The worm experiment, schematic. Top: the whole worm, C. elegans, its head boxed. Below, the head enlarged: the pharynx (a muscular tube with two bulbs) inside the body, the nerve ring wrapped round the pharynx, where most of the head's synapses lie, and the cell bodies of head neurons on either side of it, each sending a process into the ring. Light (blue) falls on one neuron and switches it on, while every neuron's activity is imaged. A wired partner, connected to it by a synapse in the ring (amber), responds. Another neuron with no wire to the stimulated one responds too (dashed salmon line): the signal travels outside the wiring, through neuropeptides released from dense-core vesicles. Not to scale." height={E => 78 + 96 * Math.min(1.25, (E - 20) / 200)} max={330}>
      {E => {
        const out = [], ws = Math.min(2.4, (E - 24) / 104), wat = { x: 14, y: 30, scale: ws };
        out.push(<Units key="w"><Worm at={wat} /></Units>);
        out.push(<R key="box" x={12} y={30 - 9 * ws} w={18 * ws} h={18 * ws} c={ink.text} sw={1} dash="3 2" r={1} />);
        const k = Math.min(1.25, (E - 20) / 200), ox = 10, oy = 66 + 54 * k, X = (u, v) => [ox + u * k, oy + v * k];
        const half = u => 4 + 22 * (1 - Math.exp(-u / 40));
        const top = Array.from({ length: 41 }, (_, i) => X(i * 5, -half(i * 5))), bot = Array.from({ length: 41 }, (_, i) => X(200 - i * 5, half(200 - i * 5)));
        out.push(<L key="body" plain c={tone.outline} fill={tone.skin} sw={1} p={[...top, ...bot, X(0, 4), X(-2, 0), X(0, -4)]} />);
        const pharynx = smooth([X(4, -2.6), X(58, -3), X(62, -6), X(72, -7.4), X(80, -3), X(118, -2.6), X(122, -8), X(132, -9.6), X(144, -8), X(147, 0), X(144, 8), X(132, 9.6), X(122, 8), X(118, 2.6), X(80, 3), X(72, 7.4), X(62, 6), X(58, 3), X(4, 2.6)], true, 0.6);
        out.push(<Units key="ph">{P(pharynx, { fill: tone.white, stroke: tone.faint, sw: 0.9 })}</Units>);
        out.push(<L key="ring" plain close c={tone.pale} fill={tone.grey} sw={1} p={[X(95, -20), X(105, -20), X(105, 20), X(95, 20)]} />);
        const somata = [[120, -18], [134, -16], [148, -19], [86, -18], [110, 19], [130, 17], [156, 19], [86, 18]];
        somata.forEach(([u, v], i) => { const s = X(u, v), ring = X(100, v < 0 ? -12 : 12); out.push(<L key={`p${i}`} plain c={tone.faint} sw={0.9} p={[s, ring]} />); });
        const S = X(120, -18), W = X(110, 19), U = X(156, 19);
        out.push(<L key="cone" plain close c={ink.input} fill={ink.input} o={0.22} sw={0.6} p={[X(110, -50), X(130, -50), S]} />);
        out.push(<L key="wire" plain c={ink.map} sw={1.8} p={[S, X(100, -12), X(100, 12), W]} />);
        out.push(<C key="syn" x={X(100, 6)[0]} y={X(100, 6)[1]} r={2} c={ink.map} fill={ink.map} sw={1} />);
        out.push(<L key="pep" plain c={ink.warn} sw={1.4} dash="3 2" p={[S, X(150, -6), X(162, 4), U]} />);
        somata.forEach(([u, v], i) => { const [a, b] = X(u, v), hit = i === 0 ? ink.input : (u === 110 ? ink.map : u === 156 ? ink.warn : null); out.push(<C key={`s${i}`} x={a} y={b} r={3.4} c={hit ?? tone.outline} fill={i === 0 ? ink.input : ink.fill} sw={hit ? 1.6 : 1} />); });
        out.push(<Tc key="ll" x={X(120, 0)[0]} y={oy - 52 * k - 6} hi={E - 2} c={ink.input}>light on one neuron</Tc>);
        out.push(<L key="nrl" plain c={ink.neutral} sw={0.9} p={[X(98, -20), X(80, -38)]} />);
        out.push(<T key="nr" x={X(78, -40)[0]} y={X(78, -40)[1] + 2} a="end" c={ink.neutral}>nerve ring</T>);
        out.push(<L key="phl" plain c={ink.neutral} sw={0.9} p={[X(66, 8), X(66, 30)]} />);
        out.push(<Tc key="phx" x={X(66, 30)[0]} y={X(66, 30)[1] + 12} hi={E - 2} c={ink.neutral}>pharynx</Tc>);
        out.push(<Tc key="wl" x={W[0]} y={X(0, 30)[1] + 12} hi={E - 2} c={ink.map}>wired</Tc>);
        out.push(<Tc key="ul" x={U[0]} y={X(0, 30)[1] + 12} hi={E - 2} c={ink.warn}>no wire</Tc>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ a threshold on counts is a detector */

export function DetectorFigure() {
  const found = [1, 0, 1, 1, 0, 1, 0]; // which of 7 real synapses the detector finds: 4 of 7 [choice, an illustration]
  return <Figure id="cx-detector">
    <Canvas label="One real connection of 7 synapses between an axon (above) and a dendrite (below), each synapse a T-bar on the axon's membrane facing the dendrite. The detector finds 4 of them (filled amber) and misses 3 (dashed outlines). Below, the tally: 4 boxes filled of 7; a line after the fifth box marks the threshold of 5. With 4 found, the map records no connection between these two cells, although 7 real synapses join them." height={132} max={330}>
      {E => {
        const out = [], x0 = 10, x1 = E - 10, n = found.length, step = (x1 - x0 - 20) / (n - 1);
        out.push(<L key="ax" plain close c={ink.neutral} fill={tone.tissue} sw={1} p={[[x0, 18], [x1, 18], [x1, 32], [x0, 32]]} />);
        out.push(<L key="de" plain close c={ink.neutral} fill={tone.tissue} sw={1} p={[[x0, 40], [x1, 40], [x1, 56], [x0, 56]]} />);
        found.forEach((f, i) => {
          const x = x0 + 10 + i * step, c = f ? ink.map : ink.muted;
          const tb = [[x - 1, 32], [x - 1, 29], [x - 5, 29], [x - 5, 27], [x + 5, 27], [x + 5, 29], [x + 1, 29], [x + 1, 32]];
          out.push(<L key={`t${i}`} plain close c={c} fill={f ? c : 'none'} sw={1} dash={f ? undefined : '1.5 1.5'} p={tb} />);
          out.push(<L key={`d${i}`} plain c={f ? ink.map : ink.axis} sw={f ? 2 : 1} dash={f ? undefined : '2 2'} p={[[x - 4, 41.5], [x + 4, 41.5]]} />);
        });
        out.push(<T key="la" x={x0} y={12} a="start" c={ink.neutral}>axon</T>);
        out.push(<T key="ld" x={x0} y={70} a="start" c={ink.neutral}>dendrite</T>);
        const bw = Math.min(18, (E - 40) / 8), bx = x0;
        found.slice().sort((a, b) => b - a).forEach((f, i) => out.push(<R key={`b${i}`} x={bx + i * (bw + 3)} y={82} w={bw} h={12} c={f ? ink.map : ink.axis} fill={f ? ink.map : 'none'} sw={1} r={1} />));
        const tx = bx + 5 * (bw + 3) - 1.5;
        out.push(<L key="th" plain c={ink.warn} sw={1.6} p={[[tx, 76], [tx, 100]]} />);
        out.push(<T key="tt" x={tx + 4} y={112} a="start" c={ink.warn}>threshold 5</T>);
        out.push(<T key="tf" x={bx} y={112} a="start" c={ink.map}>4 found</T>);
        out.push(<T key="tr" x={bx} y={126} a="start" c={ink.muted}>no connection in the map</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ the two published fly models */

function Head({ at, s }) {
  // A fly's head seen from the front, schematic: the head capsule round the brain, the compound eyes at the sides,
  // and the proboscis hanging below with its labellum.
  const X = ([u, v]) => [at.x + u * s, at.y + v * s];
  const capsule = smooth([[-66, -8], [-56, -28], [-30, -36], [0, -38], [30, -36], [56, -28], [66, -8], [62, 14], [44, 30], [16, 36], [-16, 36], [-44, 30], [-62, 14]].map(X), true, 0.8);
  const eye = side => smooth(ellipse(side * 74, -2, 14, 26, 0, 360, 30).map(X), true);
  const prob = tube([[0, 32], [0, 48], [0, 62]].map(X), [13 * s, 10 * s, 7 * s], [13 * s, 10 * s, 7 * s], { capEnd: false });
  return <g>
    <path d={eye(-1)} fill={tone.muscle} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
    <path d={eye(1)} fill={tone.muscle} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
    <path d={prob} fill={tone.skin} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
    <path d={smooth(ellipse(-7, 67, 9, 6.4).map(X), true)} fill={tone.skin} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
    <path d={smooth(ellipse(7, 67, 9, 6.4).map(X), true)} fill={tone.skin} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
    <path d={capsule} fill={tone.skin} stroke={tone.outline} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
  </g>;
}

export function ModelsFigure() {
  return <Figure id="cx-models">
    <Canvas label="The two published fly models, drawn on the fly's head seen from the front, schematic. First, the whole-brain model: sugar-sensing neurons in the labellum, the tip of the proboscis (blue), send their axons up into the suboesophageal zone at the bottom of the brain; the model predicts which neurons respond, among them MN9, a motor neuron of the proboscis whose axon runs down to the proboscis muscles (amber). Second, the visual-system models: the optic lobes on both sides (amber), where the modelled cell types of motion vision lie. Not to scale; axons drawn as single lines." height={E => 2 * (30 + 128 * Math.min(1.1, (E - 16) / 176)) + 4} max={330}>
      {E => {
        const out = [], s = Math.min(1.1, (E - 16) / 176), h = 30 + 128 * s;
        // panel A: the whole-brain model, sugar in, MN9 out
        const a = { x: E / 2, y: 22 + 40 * s, scale: s };
        out.push(<T key="ta" x={4} y={12} a="start" c={ink.text}>whole-brain model</T>);
        out.push(<Units key="ha"><Head at={{ x: a.x, y: a.y }} s={s} /><FlyBrain at={a} /></Units>);
        const sez = flyBrainPoint('sez', a), lab = [a.x - 7 * s, a.y + 67 * s], mus = [a.x + 4 * s, a.y + 48 * s];
        out.push(<L key="gr" plain c={ink.input} sw={1.6} p={[[lab[0], lab[1]], [a.x - 2 * s, a.y + 40 * s], [sez[0] - 2 * s, sez[1]]]} />);
        [[-11, 67], [-6, 70], [-4, 64]].forEach(([u, v], i) => out.push(<C key={`g${i}`} x={a.x + u * s} y={a.y + v * s} r={1.6} c={ink.input} fill={ink.input} sw={0.8} />));
        out.push(<C key="mn" x={sez[0] + 3 * s} y={sez[1] + 1} r={2.4} c={ink.map} fill={ink.map} sw={0.8} />);
        out.push(<L key="mx" plain c={ink.map} sw={1.6} p={[[sez[0] + 3 * s, sez[1] + 1], [a.x + 3 * s, a.y + 40 * s], mus]} />);
        out.push(<Units key="mu">{P(smooth(ellipse(mus[0] / s + 2, mus[1] / s + 3, 2.4, 7, 0, 360, 20).map(([u, v]) => [u * s, v * s]), true), { fill: tone.muscle, stroke: ink.map, sw: 1.2 })}</Units>);
        const ly = a.y + 74 * s + 14;
        out.push(<L key="gl" plain c={ink.input} sw={0.9} p={[[a.x - 15 * s, a.y + 69 * s], [a.x - 40 * s, ly - 10]]} />);
        out.push(<Tc key="gt" x={a.x - 40 * s} y={ly} a="end" lo={2} hi={E - 2} c={ink.input}>sugar neurons</Tc>);
        out.push(<L key="ml" plain c={ink.map} sw={0.9} p={[[mus[0] + 5 * s, mus[1] + 4 * s], [a.x + 40 * s, ly - 10]]} />);
        out.push(<Tc key="mt" x={a.x + 40 * s} y={ly} a="start" lo={2} hi={E - 2} c={ink.map}>MN9</Tc>);
        // panel B: the visual-system models, the optic lobes
        const b = { x: E / 2, y: h + 26 + 40 * s, scale: s };
        out.push(<T key="tb" x={4} y={h + 12} a="start" c={ink.text}>visual-system models</T>);
        out.push(<Units key="hb"><Head at={{ x: b.x, y: b.y }} s={s} /><FlyBrain at={b} highlight={{ lamina: ink.map, medulla: ink.map, lobula: ink.map, lobulaPlate: ink.map }} /></Units>);
        const ol = flyBrainPoint('opticLobe', b);
        out.push(<L key="oll" plain c={ink.map} sw={0.9} p={[[ol[0], ol[1] + 22 * s], [ol[0] - 6, b.y + 74 * s]]} />);
        out.push(<Tc key="olt" x={ol[0] - 6} y={b.y + 74 * s + 12} hi={E - 2} c={ink.map}>optic lobe</Tc>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ the mapped volumes, to one scale */

export const VOLUMES = [
  // [label, x, y, z in mm]
  ['fly', Math.cbrt(0.0175), Math.cbrt(0.0175), Math.cbrt(0.0175)],
  ['human', 1, 1, 1],
  ['mouse', 1.3, 0.82, 0.87],
];

export function VolumeFigure() {
  return <Figure id="cx-volume">
    <Canvas label={`Three mapped volumes drawn to one scale as boxes. Fly: the whole neuropil of one fly brain, 0.0175 cubic millimetres, drawn as a cube of the same volume, ${Math.cbrt(0.0175).toFixed(2)} mm on a side. Human: the cortex sample, about one cubic millimetre, drawn as a 1 mm cube. Mouse: the visual-cortex volume, 1.3 by 0.87 by 0.82 mm. A scale bar marks 1 mm. The whole fly brain's neuropil is a small fraction of either cortex sample.`} height={E => 46 + Math.min(70, (E - 40) / 3.7) * 1.5} max={330}>
      {E => {
        const out = [], u = Math.min(70, (E - 40) / 3.7), dx = 0.5, dy = 0.3, base = 26 + u * 1.3;
        let x = 6;
        VOLUMES.forEach(([name, w, h, d], i) => {
          const W = w * u, H = h * u, D = d * u, X = x, Y = base;
          const front = [[X, Y], [X + W, Y], [X + W, Y - H], [X, Y - H]], topf = [[X, Y - H], [X + W, Y - H], [X + W + D * dx, Y - H - D * dy], [X + D * dx, Y - H - D * dy]], side = [[X + W, Y], [X + W + D * dx, Y - D * dy], [X + W + D * dx, Y - H - D * dy], [X + W, Y - H]];
          const c = i === 0 ? ink.map : ink.neutral;
          out.push(<L key={`s${i}`} plain close c={c} fill={c} o={0.16} sw={1} p={side} />);
          out.push(<L key={`t${i}`} plain close c={c} fill={c} o={0.28} sw={1} p={topf} />);
          out.push(<L key={`f${i}`} plain close c={c} fill={c} o={0.1} sw={1.2} p={front} />);
          out.push(<T key={`l${i}`} x={X + W / 2} y={Y + 14} c={c}>{name}</T>);
          x += W + D * dx + Math.max(10, u * 0.25);
        });
        out.push(<L key="sb" plain c={ink.text} sw={1.6} p={[[E - 6 - u, 12], [E - 6, 12]]} />);
        out.push(<T key="sbl" x={E - 6 - u / 2} y={26} c={ink.text}>1 mm</T>);
        return out;
      }}
    </Canvas>
  </Figure>;
}

/* ------------------------------------------------------------ functional connectomics: activity, then wiring */

export function MicronsFigure() {
  return <Figure id="cx-microns">
    <Canvas label="Functional connectomics, schematic. Top: a mouse with a head plate and a glass window in its skull over the visual cortex; a microscope objective above the window records the activity of neurons by calcium imaging while the mouse sees visual stimuli. Below: afterwards, the same cubic millimetre of tissue is cut into sections and imaged in the electron microscope, so that activity and wiring belong to the same cells. Not to scale." height={E => 78 * Math.min(1, (E - 20) / 210) + 136} max={330}>
      {E => {
        const out = [], s = Math.min(1, (E - 20) / 210), at = { x: 4 + 22 * s, y: 24 + 56 * s, scale: s };
        out.push(<Units key="m"><Rodent at={at} headplate window /></Units>);
        const win = rodentPoint('window', at), lens = [win[0], win[1] - 6 * s];
        out.push(<L key="obj" plain close c={tone.outline} fill={tone.bone} sw={1} p={[[lens[0] - 5, lens[1]], [lens[0] + 5, lens[1]], [lens[0] + 9, lens[1] - 14], [lens[0] + 9, 6], [lens[0] - 9, 6], [lens[0] - 9, lens[1] - 14]]} />);
        out.push(<L key="lt" plain c={ink.input} sw={1.6} p={[[lens[0], lens[1] + 1], [win[0], win[1] - 1]]} />);
        out.push(<L key="ol" plain c={ink.input} sw={0.9} p={[[lens[0] + 10, 16], [lens[0] + 22, 16]]} />);
        out.push(<T key="ot" x={lens[0] + 25} y={20} a="start" c={ink.input}>calcium imaging</T>);
        const y2 = 24 + 78 * s + 12;
        const cube = [[12, y2 + 40], [40, y2 + 40], [40, y2 + 12], [12, y2 + 12]];
        out.push(<L key="cf" plain close c={ink.neutral} fill={ink.neutral} o={0.12} sw={1.2} p={cube} />);
        out.push(<L key="ct" plain close c={ink.neutral} fill={ink.neutral} o={0.25} sw={1} p={[[12, y2 + 12], [40, y2 + 12], [50, y2 + 4], [22, y2 + 4]]} />);
        out.push(<L key="cs" plain close c={ink.neutral} fill={ink.neutral} o={0.18} sw={1} p={[[40, y2 + 40], [50, y2 + 32], [50, y2 + 4], [40, y2 + 12]]} />);
        out.push(<Tc key="cl" x={31} y={y2 + 56} lo={2} hi={E - 2} c={ink.neutral}>same tissue</Tc>);
        const em = { x: E - 50, y: y2 + 2, scale: 0.8 };
        out.push(<L key="arr" c={ink.text} sw={1.4} p={[[60, y2 + 26], [E - 76, y2 + 26]]} />);
        out.push(<Units key="em"><ElectronMicroscope at={em} beam={ink.input} /></Units>);
        out.push(<Tc key="el" x={E - 50} y={y2 + 98} hi={E - 2} c={ink.neutral}>electron microscope</Tc>);
        return out;
      }}
    </Canvas>
  </Figure>;
}
