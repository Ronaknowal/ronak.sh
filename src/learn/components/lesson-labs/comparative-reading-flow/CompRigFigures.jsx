import { Canvas, Figure, L, T, ink, Units } from './CompShared.jsx';
import { RatBrainDorsal } from '../anatomy/RatBrainDorsal.jsx';
import { smooth } from '../anatomy/geom.js';
import { line, tone } from '../anatomy/palette.js';
import { icon } from './CompFigures.jsx';

/* Drawings of real things for the lesson Comparative Neural Systems, Model Organisms and
 * Translation, added or redrawn in the full drawing pass: the towing tank of the opening story,
 * the way neurons are counted (the isotropic fractionator), and the order in which a question
 * picks its model.  Blue is an animal or a model, amber the person or the full-size thing, rose a
 * rule, as on every drawing of the page. */

const Caption = ({ children }) => <figcaption className="ncomp-caption-note">{children}</figcaption>;
const f = v => (Math.round(v * 100) / 100).toString();

/** A hull seen from the side, stern at x0, `len` long, deck at yd, `h` from deck to keel; the bow on the right. */
const hullPoints = (x0, yd, len, h) => [[x0, yd], [x0 + len * 0.45, yd + h * 0.04], [x0 + len * 0.8, yd - h * 0.06], [x0 + len, yd - h * 0.2],
  [x0 + len * 0.965, yd + h * 0.35], [x0 + len * 0.9, yd + h * 0.78], [x0 + len * 0.7, yd + h], [x0 + len * 0.3, yd + h], [x0 + len * 0.08, yd + h * 0.72], [x0 + len * 0.01, yd + h * 0.5]];
const hullPath = pts => `${smooth(pts.slice(0, 4))}L${f(pts[4][0])} ${f(pts[4][1])}${smooth(pts.slice(4)).replace(/^M[^C]*/, '')}Z`;

/* ------------------------------------------------------------ the towing tank */
export function TankFigure() {
  return <Figure id="ncomp-tank">
    <Canvas label="A towing tank seen from the side. A carriage runs on rails along the top of a long tank of water; a post hangs from it to a model hull at one twentieth of full size, with a force gauge on the post that measures the drag. The hull pushes up a wave at its bow. Above, faint, the full-size boat with the same lines. Labels: the paint's grip on the water, the same per square metre at any size; the bow wave, which carries to the full boat by a scaling rule; and a model from another yard, which follows that yard's own rule." height={222} max={320}>
      {E => {
        const out = [], x0 = 4, w = E - 8;
        // the full boat, faint, at the top
        out.push(<T key="t1" x={x0} y={11} a="start" c={ink.muted}>the full boat (20 times longer)</T>);
        const big = hullPoints(x0 + 6, 26, w * 0.86, 18);
        out.push(<Units key="big"><path d={hullPath(big)} fill={ink.person} fillOpacity={0.1} stroke={ink.person} {...line(1.2)} /></Units>);
        out.push(<Units key="bigwl"><path d={`M${f(x0 + 6 + w * 0.01)} ${f(26 + 18 * 0.42)}H${f(x0 + 6 + w * 0.86 * 0.975)}`} fill="none" stroke={ink.person} strokeOpacity={0.5} strokeDasharray="2 2" {...line(0.7)} /></Units>);
        // the tank: rails, carriage, post and gauge, water, walls and floor
        const rail = 72, water = 132, floor = 154, len = w * 0.36, hx = x0 + w * 0.34, deck = water - 8, mid = hx + len * 0.5;
        out.push(<L key="rail" plain c={ink.line} sw={1.4} p={[[x0, rail], [x0 + w, rail]]} />);
        out.push(<L key="rail2" plain c={ink.axis} sw={0.8} p={[[x0, rail + 3], [x0 + w, rail + 3]]} />);
        out.push(<T key="lrail" x={x0} y={rail - 5} a="start" c={ink.muted}>rail</T>);
        const cx0 = mid - 24, cx1 = mid + 24, ctop = rail - 16;
        out.push(<L key="car" plain close c={ink.neutral} fill={ink.fill} o={1} sw={1.2} p={[[cx0, ctop], [cx1, ctop], [cx1, rail - 4], [cx0, rail - 4]]} />);
        out.push(<L key="truss" plain c={ink.axis} sw={0.8} p={[[cx0, rail - 4], [cx0 + 12, ctop], [cx0 + 24, rail - 4], [cx0 + 36, ctop], [cx1, rail - 4]]} />);
        [cx0 + 7, cx1 - 7].forEach((x, i) => out.push(<L key={`w${i}`} plain close c={ink.neutral} fill={ink.fill} o={1} sw={1} p={Array.from({ length: 17 }, (_, k) => [x + 3.4 * Math.cos(k * Math.PI / 8), rail - 3.4 + 3.4 * Math.sin(k * Math.PI / 8)])} />));
        out.push(<T key="lcar" x={cx1 + 6} y={ctop + 9} a="start" c={ink.muted}>carriage</T>);
        // the post down to the hull, with the force gauge on it
        out.push(<L key="post" plain c={ink.line} sw={1.6} p={[[mid, rail], [mid, deck - 1]]} />);
        out.push(<L key="gauge" plain close c={ink.rule} fill={ink.fill} o={1} sw={1.2} p={[[mid - 5, 88], [mid + 5, 88], [mid + 5, 100], [mid - 5, 100]]} />);
        out.push(<L key="needle" plain c={ink.rule} sw={1} p={[[mid, 97], [mid + 3, 91]]} />);
        out.push(<T key="lgauge" x={mid - 9} y={97} a="end" c={ink.rule}>force gauge</T>);
        // the water: still behind the stern, a crest at the bow, ripples ahead
        const bowX = hx + len;
        out.push(<L key="water1" plain c={ink.axis} sw={1.2} p={[[x0, water], [hx + 2, water]]} />);
        out.push(<Units key="wave"><path d={smooth([[bowX - len * 0.12, water - 1], [bowX - 2, water - 5.5], [bowX + 4, water - 6], [bowX + 10, water - 1], [bowX + 16, water + 1.2], [bowX + 24, water - 1.6], [bowX + 32, water], [x0 + w, water]])} fill="none" stroke={ink.axis} {...line(1.2)} /></Units>);
        out.push(<L key="tank" plain c={ink.axis} sw={1.4} p={[[x0, water - 12], [x0, floor], [x0 + w, floor], [x0 + w, water - 12]]} />);
        // the model hull, drawn over the water
        const model = hullPoints(hx, deck, len, 17);
        out.push(<Units key="hull"><path d={hullPath(model)} fill={ink.animal} fillOpacity={0.22} stroke={ink.animal} {...line(1.5)} /></Units>);
        out.push(<T key="lhull" x={hx - 4} y={deck - 4} a="end" c={ink.animal}>model, 1:20</T>);
        // labels for the three parts of the drag
        out.push(<L key="kwave" plain c={ink.axis} sw={0.8} p={[[bowX + 2, water - 8], [bowX + 10, water - 20]]} />);
        out.push(<T key="lwave" x={bowX + 12} y={water - 22} a="start" c={ink.text}>bow wave</T>);
        out.push(<L key="kpaint" plain c={ink.axis} sw={0.8} p={[[hx + len * 0.22, deck + 16.4], [hx - 2, floor - 7]]} />);
        out.push(<T key="lpaint" x={hx - 4} y={floor - 3} a="end" c={ink.text}>paint</T>);
        const rows = ['paint: the same per m² at any size', 'bow wave: carries by a scaling rule', 'another yard’s model: its own rule'];
        rows.forEach((a, i) => out.push(<T key={`r${i}`} x={x0 + 2} y={172 + i * 18} a="start" c={ink.text}>{`· ${a}`}</T>));
        return out;
      }}
    </Canvas>
    <Caption>Notice that the gauge on the post measures one number, the drag, while the drawing shows two of its causes: the paint rubbing the water all along the wet hull, and the wave pushed up at the bow. A towing tank and its carriage are drawn schematically; the analogy carries no numbers.</Caption>
  </Figure>;
}

/* ------------------------------------------------------------ counting neurons: the isotropic fractionator */
/* Herculano-Houzel and Lent 2005, adult rats (n = 4, Table 1): 331.65 million cells, 60.31 % of them
 * stained for NeuN, 200.13 million neurons in the whole brain. */
export const FRACTIONATOR = { cells: 331.65, neuronShare: 60.31, neurons: 200.13 };

export function FractionatorFigure() {
  const steps = [
    ['1. the fixed brain', 'of one adult rat'],
    ['2. ground in detergent', 'membranes go, nuclei stay'],
    ['3. a suspension of nuclei', 'stirred until even'],
    ['4. count a sample', 'dot: nucleus; ring: neuron'],
  ];
  return <Figure id="ncomp-fractionator">
    <Canvas label={`How neurons are counted by dissolving a brain, in four steps. One: the fixed brain of an adult rat. Two: it is ground in a glass homogenizer in a solution with detergent, which dissolves the cell membranes but leaves each cell's nucleus whole. Three: the nuclei float in a suspension stirred until it is even, so one drop holds the same share of them as the whole. Four: drops are counted on a counting chamber under a microscope; a dye that marks every nucleus gives the cells, and an antibody that marks only neurons' nuclei gives the share of neurons. For adult rats: ${FRACTIONATOR.cells} million cells, ${FRACTIONATOR.neuronShare} percent of them neurons, ${FRACTIONATOR.neurons} million neurons.`} height={196} max={300}>
      {E => {
        const out = [], tx = 66, rowY = i => 8 + i * 40;
        // 1. the brain from above
        out.push(<Units key="brain"><RatBrainDorsal at={{ x: 30, y: rowY(0) + 15, scale: 0.3 }} /></Units>);
        // 2. a glass homogenizer: a tube with the pestle inside, tissue and liquid at the bottom
        const g = rowY(1);
        out.push(<L key="tube" plain c={ink.neutral} sw={1.1} p={[[22, g + 2], [22, g + 30], [26, g + 34], [34, g + 34], [38, g + 30], [38, g + 2]]} />);
        out.push(<L key="liquid" plain close c="none" fill={ink.animal} o={0.18} sw={0} p={[[22.6, g + 20], [37.4, g + 20], [37.4, g + 30], [33.8, g + 33.4], [26.2, g + 33.4], [22.6, g + 30]]} />);
        out.push(<L key="pestle" plain close c={ink.neutral} fill={ink.fill} o={1} sw={1} p={[[29, g - 4], [31, g - 4], [31, g + 22], [33.6, g + 26], [33.6, g + 30], [26.4, g + 30], [26.4, g + 26], [29, g + 22]]} />);
        out.push(<L key="turn" c={ink.axis} sw={0.9} head={3} p={[[41, g + 6], [45, g + 2], [41, g - 2]]} />);
        // 3. a tube of suspension with free nuclei
        const s = rowY(2), dots = [[25, 20], [29, 26], [33, 22], [27, 31], [35, 29], [31, 17], [24, 27], [36, 18], [30, 33]];
        out.push(<L key="tube3" plain c={ink.neutral} sw={1.1} p={[[22, s + 2], [22, s + 30], [26, s + 34], [34, s + 34], [38, s + 30], [38, s + 2]]} />);
        out.push(<L key="liq3" plain close c="none" fill={ink.animal} o={0.18} sw={0} p={[[22.6, s + 12], [37.4, s + 12], [37.4, s + 30], [33.8, s + 33.4], [26.2, s + 33.4], [22.6, s + 30]]} />);
        dots.forEach(([x, y], k) => out.push(<L key={`n${k}`} plain close c={ink.text} fill={ink.text} o={1} sw={0.5} p={Array.from({ length: 9 }, (_, j) => [x + 1 * Math.cos(j * Math.PI / 4), s + y + 1 * Math.sin(j * Math.PI / 4)])} />));
        // 4. the counting chamber: a ruled grid with nuclei; neurons' nuclei ringed
        const c = rowY(3), gx = 12, gw = 36, gy = c + 2, gh = 30;
        const grid = [];
        for (let k = 0; k <= 4; k += 1) { grid.push([[gx + gw * k / 4, gy], [gx + gw * k / 4, gy + gh]]); grid.push([[gx, gy + gh * k / 4], [gx + gw, gy + gh * k / 4]]); }
        grid.forEach((p, k) => out.push(<L key={`g${k}`} plain c={ink.axis} sw={0.7} p={p} />));
        const nuc = [[16, 6, 1], [22, 13, 0], [30, 5, 1], [41, 9, 1], [18, 22, 1], [27, 20, 0], [35, 17, 1], [44, 25, 0], [24, 28, 1], [39, 29, 1]];
        nuc.forEach(([x, y, n], k) => {
          const ring = r => Array.from({ length: 13 }, (_, j) => [x + r * Math.cos(j * Math.PI / 6), gy + y + r * Math.sin(j * Math.PI / 6)]);
          out.push(<L key={`c${k}`} plain close c={ink.text} fill={ink.text} o={1} sw={0.5} p={ring(1.1)} />);
          if (n) out.push(<L key={`r${k}`} plain close c={ink.rule} sw={0.9} p={ring(2.6)} />);
        });
        steps.forEach(([a, b], i) => {
          out.push(<T key={`a${i}`} x={tx} y={rowY(i) + 14} a="start" c={ink.text} b>{a}</T>);
          out.push(<T key={`b${i}`} x={tx} y={rowY(i) + 27} a="start" c={ink.muted}>{b}</T>);
        });
        out.push(<T key="sum1" x={4} y={178} a="start" c={ink.animal}>{`adult rat: ${FRACTIONATOR.cells} million cells,`}</T>);
        out.push(<T key="sum2" x={4} y={191} a="start" c={ink.animal}>{`${FRACTIONATOR.neuronShare} % neurons = ${FRACTIONATOR.neurons} million`}</T>);
        return out;
      }}
    </Canvas>
    <Caption>Notice that nothing is counted in the brain itself: the brain becomes a liquid in which every cell is one nucleus, and a few drops stand for the whole. The counts are the means of four adult rats [source: <a href="#ref-hhlent">Herculano-Houzel and Lent 2005</a>, Table 1]; the vessels, grid and nuclei are schematic, not to scale, and the ringed share in the drawing is not the measured one.</Caption>
  </Figure>;
}

/* ------------------------------------------------------------ which model for which question */
export function ChoiceFigure() {
  const rows = [
    ['person', ink.person, 'Can people be measured', 'without harm?', 'yes: measure people'],
    ['dish', ink.person, 'Does tissue in a dish', 'share the quantity?', 'yes: dish, minus a shift'],
    ['mouse', ink.animal, 'Same in every mammal?', '', 'average the species'],
    ['dog', ink.animal, 'Set by size?', '', 'species that spread, a rule'],
    ['macaque', ink.animal, 'Set by lineage?', '', 'add a relative, a step'],
  ];
  return <Figure id="ncomp-choice">
    <Canvas label="The order in which a question picks its model, read from the top. First: can people be measured without harm? If yes, measure people. If not: does human tissue in a dish carry the quantity? If yes, measure the dish and subtract a preparation shift measured in an animal. If not, carry an animal number by its kind: a quantity the same in every mammal, by the average of the species measured; one set by size, by a rule fitted on species that spread in size; one set by lineage, by a rule with a step, which needs a close relative among the species." height={rows.length * 36 + 12} max={300}>
      {E => {
        const out = [], ix = 18, tx = 40, rowY = i => 8 + i * 36;
        rows.forEach(([kind, c, q1, q2, ans], i) => {
          const y = rowY(i);
          if (kind === 'dog') out.push(...icon('mouse', ix - 9, y + 16, c, `i${i}a`, 0.7), ...icon('mouse', ix + 6, y + 12, c, `i${i}b`, 1.3));
          else out.push(...icon(kind, ix, y + 12, c, `i${i}`, kind === 'person' ? 1.3 : 1.6, { slice: 'cortex' }));
          out.push(<T key={`q${i}`} x={tx} y={y + 10} a="start" c={ink.text} b>{q1}</T>);
          if (q2) out.push(<T key={`q2${i}`} x={tx} y={y + 22} a="start" c={ink.text} b>{q2}</T>);
          out.push(<T key={`a${i}`} x={tx + 4} y={y + (q2 ? 33 : 22)} a="start" c={ink.rule}>{`→ ${ans}`}</T>);
        });
        return out;
      }}
    </Canvas>
    <Caption>Notice that the animal rows come last, and that among them the kind of quantity, not the convenience of a species, decides the design: the person and the dish are amber because they are the target’s own body and tissue; the animals blue. The first two questions are asked in order, each only if the one above says no; the last three sort an animal number by its kind.</Caption>
  </Figure>;
}
