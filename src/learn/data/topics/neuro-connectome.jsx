import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CircuitFigure, EmailFigure, FlyMapFigure, LadderFigure, MiniBrainFigure, RecordFigure, ScaleFigure, ToldFigure } from '../../components/lesson-labs/neuro-connectome-reading-flow/CxFigures.jsx';
import { AtlasFigure, DetectorFigure, ErrorsFigure, MatrixFigure, MicronsFigure, ModelsFigure, PipelineFigure, VolumeFigure } from '../../components/lesson-labs/neuro-connectome-reading-flow/CxDrawings.jsx';
import { ErrorLab, HubLab, ResponseLab, RunsFigure, StateFigure, f3 } from '../../components/lesson-labs/neuro-connectome-reading-flow/CxLabs.jsx';
import { Table } from '../../components/lesson-labs/neuro-connectome-reading-flow/CxShared.jsx';
import { results } from '../neuro-connectome-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-connectome/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), graphs = topic('graph-fundamentals-adjacency-laplacian-connectivity'),
  popdyn = topic('neural-population-dynamics-latent-state-models'), comparative = topic('comparative-neural-systems-model-organisms-and-translation'),
  rates = topic('firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors'), psycho = topic('psychophysics-and-signal-detection-for-neural-engineering'),
  plasticity = topic('plasticity-sensory-systems-motor-systems'), snn = topic('spiking-neural-networks-snns'), hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'),
  neuromorphic = topic('neuromorphic-computing'), optogenetics = topic('optogenetics-chemogenetics-and-cell-type-specific-perturbation'),
  imaging = topic('calcium-and-voltage-imaging-indicators-optics-and-measurement-limits'), organoids = topic('neural-tissue-engineering-organoids-and-biohybrid-interfaces'),
  intervals = topic('hypothesis-testing-confidence-intervals'), signalling = topic('neurons-synapses-neural-signaling'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'),
  design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power');

/* Every simulated number is read from the results module (written by judge.py from runs.json) and rounded once, here. */
const R = results, S = R.summary;
const M = (cond, arm, score = 'corr') => f3(S[cond].arms[arm][score].median);
const sgn = v => `${v >= 0.0005 ? '+' : v <= -0.0005 ? '−' : ''}${f3(Math.abs(v))}`;
const ci = key => { const d = R.diffs[key]; return `${sgn(d.mean)} (95% t interval ${sgn(d.lo)} to ${sgn(d.hi)})`; };
const line = id => R.lines.find(l => l.id === id);
const verdict = id => (line(id).pass_ ? 'held' : 'failed');
const passed = R.lines.filter(l => l.pass_).length;
const failedIds = R.lines.filter(l => !l.pass_).map(l => l.id);
const drop = (cond, arm) => f3(R.drops[cond][arm].median);
const hubCalls = tau => { const g = R.hub.grid.filter(r => r.tau_slow === tau); return Object.fromEntries(['fast', 'slow', 'mixed', 'steady'].map(c => [c, g.filter(r => r.call === c).length])); };
const dtMax = Math.max(...Object.values(R.dt_check).flatMap(v => v.slice(0, 3).map(Math.abs)));
const g12 = hubCalls(1.2), g24 = hubCalls(2.4);
const a2gap = ci('base: bare map − walks'), a6 = line('A6').detail;
const halfReal = () => { const d = R.diffs['err_realistic: map + half rates − bare map']; return `${ci('err_realistic: map + half rates − bare map')}, positive in ${Math.round(d.share_pos * d.n)} of ${d.n} worlds`; };
const uMax = Math.max(...Object.values(R.dt_check).map(v => Math.abs(v[3])));
const Src = ({ id, children, more }) => <>[source: <a href={`#ref-${id}`}>{children}</a>{more ? `; ${more}` : ''}]</>;
/* P(X ≥ k + 1) for X ~ Binomial(n, p), for the detector box of section 7. */
const binomSf = (k, n, p) => { let c = 1, t = 0; for (let x = 0; x <= n; x += 1) { if (x > k) t += c * p ** x * (1 - p) ** (n - x); c = c * (n - x) / (x + 1); } return t; };
const per = (tau, k) => (1 / R.hub.grid.find(r => r.tau_slow === tau)[k]).toFixed(2);

export default {
  title: 'Whole-Brain Emulation & Connectomics',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="cx-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Functional Neuroanatomy (what the regions of a brain are), Graph Fundamentals (a directed graph with weighted edges and its adjacency matrix), Firing-Rate Models and Recurrent Network Dynamics (a cell as a rate with a threshold-linear curve, and couplings written target first), Neural Population Dynamics & Latent-State Models (fitting dynamics to recordings: the opposite route to the one taken here), and Comparative Neural Systems (why worm, fly and mouse answer different questions). Those are linked, not taught again.">Learn what a complete wiring diagram of a brain records and what it leaves out; how such a map is made from electron-microscope images and where it goes wrong; why the same wiring can produce different behaviour; how well a model built on the map predicts responses to a stimulation it has never seen, against plain rivals that use no map at all; and how to grade a claim that a brain has been emulated.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10. The part marked “Deeper” can be skipped; nothing later needs it.</Prose>

<Prose>One female fruit fly’s brain was cut into thousands of sections thinner than a wavelength of light, every section was photographed in an electron microscope, and every neuron in it was traced, with every chemical synapse between them. You are handed that map. Someone switches on two sensory neurons. <strong>Can you say from the map which other neurons will respond? And is a simulation built on the map an emulation of that brain?</strong></Prose>

<Prose>The engineer’s form of the question: a team proposes to “emulate” a brain from its connectome, its wiring diagram. What would they have to measure besides the wiring? How would you test their model? Which of their claims are reconstruction, which are choices, and which are predictions that were checked?</Prose>

<Prose><strong>No number on this page is a measurement of ours on a real brain.</strong> Published maps are quoted with their conditions (animal, sex, tissue, what was counted). Our experiments run on a small simulated brain whose rules are printed here and whose numbers are invented. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the claim and linked to the technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<InBrief />

<H2>{"1. A complete map of a small brain"}</H2>

<Prose>Start with the object. At the top of the drawing is the whole fly from the side, its head marked in amber: the brain fills most of the head, behind the two compound eyes. Below, that brain is seen from the front, schematically: an optic lobe on each side, behind each compound eye, and the central brain between them, with the hole the gut passes through low on the midline (<a href={anatomy}>Functional Neuroanatomy</a> for how regions are named; <a href={comparative}>Comparative Neural Systems</a> for why the fly). Follow the amber neuron: its cell body sits at the edge of the right optic lobe, and its fibre runs through the lobula into the central brain, where it branches. The small blue square on the left half of the central brain is one image tile: the whole brain was imaged as millions of such tiles, section after section, and that neuron had to be followed through all the tiles it crosses.</Prose>

<FlyMapFigure />

<Prose>The map of that brain, the FlyWire connectome, reports for one adult female <em>Drosophila</em> “127,978 neurons … and 53 million synapses between them”, and, counting every synapse detected in the brain whether or not both partners were traced, “∼130 million synapses” <Src id="dorkenwald2023" more="bioRxiv version 1, Introduction and Results">Dorkenwald et al. 2023</Src>. Its abstract rounds the first count to 5 × 10⁷ chemical synapses. The version published in 2024 counts 139,255 neurons and 54.5 million chemical synapses between them, in 0.0175 mm³ of neuropil <Src id="dorkenwald2024">Dorkenwald et al. 2024</Src>; the fly models quoted later were built on the earlier counts. These are different numbers because they count different things at different stages of proofreading, and a map’s scale is never one number: say which neurons, which synapses and which release.</Prose>

<Prose>With that map in hand, what can be predicted, and what is still missing? First, how such a map is made, and where it can be wrong.</Prose>

<H2>{"2. From tissue to graph"}</H2>

<Prose>The six panels below follow one brain from tissue to graph; each is drawn as the thing itself. <strong>1. Cut:</strong> the brain is fixed, stained with heavy metals and embedded in a block of resin (the darker core in the block is the tissue). The block is lowered past the edge of a diamond knife again and again, and each pass shaves off one section, which floats away on the water of the knife’s boat; the sections stay stuck edge to edge in a ribbon. The fly brain of FlyWire was imaged at a resolution of 4 × 4 × 40 nm, the last figure the step from one section to the next <Src id="buhmann2020" more="the data set’s resolution">Buhmann et al. 2020</Src>; a cubic millimetre of human cortex, from surgically removed temporal cortex of one 45-year-old patient with drug-resistant epilepsy, was cut into sections averaging 33 nm <Src id="shapsoncoe2021" more="the tissue source is a condition of every number from this volume, not a clinical statement">Shapson-Coe et al. 2021</Src>. <strong>2. Image:</strong> each section goes into an electron microscope. Follow the blue beam down the column: electrons leave the gun at the top, the magnetic lenses (the coils) spread and refocus them, they pass through the section on the specimen holder pushed in from the side, and the camera at the bottom records an image tile. In the tile, cell profiles are cut across and packed with only a thin gap between them; their membranes, stained dark in a real micrograph, are drawn light here, and a few hold mitochondria. <strong>3. Segment:</strong> a program, now usually a trained network, decides which pixels belong to which cell and gives each cell its own colour, the same colour in the next section, so that a cell can be followed through the stack. <strong>4. Synapses:</strong> look for the profile packed with round vesicles: at its lower membrane sits a dense T-shaped body, the <strong>T-bar</strong> of a fly synapse, and it faces not one but three receiving profiles. In the fly “many synapses are polyadic (i.e., one pre-synaptic site connects to several post-synaptic sites)” <Src id="buhmann2020">Buhmann et al. 2020</Src>, so a detector must find the T-bar and then name each of its partners. <strong>5. Proofread:</strong> people, and in FlyWire many volunteers, repair the reconstruction: the amber and blue pieces of one neurite are joined, and two neurites that touched and were painted as one are cut apart. <strong>6. Graph:</strong> each cell is a node; an edge from cell j to cell i carries the number of synapses, the <strong>synapse count</strong> N<sub>syn,ij</sub>; a sign, excitatory (arrowhead) or inhibitory (bar), is guessed for each cell from the images.</Prose>

<PipelineFigure />

<Prose>The result is a directed graph with weighted edges, the object of <a href={graphs}>Graph Fundamentals</a>. Below, the three cells of panel 6 are drawn again beside their adjacency matrix. Read the matrix by rows: row i lists what cell i receives, column j what cell j sends (target first, the convention of <a href={rates}>Firing-Rate Models</a>). Trace the edge from cell 1 to cell 2: its 7 synapses sit in row 2, column 1. Cell 2 is inhibitory, so everything in its column carries a minus sign, which the map stores once per cell, under the column, not once per synapse.</Prose>

<MatrixFigure />

<Prose>Every step can go wrong, and the five ways are drawn below on the same kinds of object. A <strong>split</strong> (1) leaves one neuron in two colours, two identities; a <strong>merge</strong> (2) paints two touching neurites as one. A <strong>missed synapse</strong> (3) is a real T-bar partner the detector did not link (the dashed arrow); a <strong>false synapse</strong> (4) is a link reported between two profiles where there is no T-bar and no vesicles. A <strong>wrong sign</strong> (5) is a guess about the transmitter that decides whether every effect of that cell is an arrowhead or a bar.</Prose>

<ErrorsFigure />

<Prose>How often? The published rates belong to their conditions. For the fly data set, an automatic detector of synaptic partners reached precision 0.72 and recall 0.77 on its validation cubes (of the synapses it reported, 72% were real; of the real ones, it found 77%), and “between 92% and 96% of edges linking connected neurons are correctly classified” for connections of at least 5 synapses <Src id="buhmann2020" more="abstract and section 3.1">Buhmann et al. 2020</Src>. The edge counts behind the higher figure, for connections from 138 projection neurons to 528 Kenyon cells in the calyx of the mushroom body, at the threshold of 5 synapses: 1,965 real strong connections found, 74 missed, 28 reported as strong that are not, and 212 pairs correctly left out <Src id="buhmann2021" more="Fig. 2e, read on the figure">Buhmann et al. 2021</Src>. That is (1,965 + 212) / 2,279 = 95.5% of pairs right, 74 of 2,039 real strong connections missed (3.6%) and 28 of 1,993 reported ones false (1.4%) [ours, arithmetic on those counts]. A rule that calls two neurons connected whenever they pass close to each other scored 0.39 in the calyx and 0.69 in the lateral horn, against 0.96 and 0.92 for the detector <Src id="buhmann2021">Buhmann et al. 2021</Src>. A classifier that guesses a fly neuron’s transmitter from the images was right for about 87% of single synapses and 94% of neurons after a vote over the neuron’s synapses, on 185 neurons it had not been trained on <Src id="eckstein2020">Eckstein et al. 2020</Src>; the sign then follows from an assumption that GABA and glutamate inhibit, which is itself a simplification. In that human cortex volume (the same surgically removed tissue), proofreading showed “the number of missed synapses (i.e., false negatives) was 12%” and “the final false positive rate was 1.5%” <Src id="shapsoncoe2021">Shapson-Coe et al. 2021</Src>. FlyWire calls two neurons connected when they share at least 5 synapses, a threshold its authors call “a reasonable but arbitrary one”; synapses were not proofread one by one, so, they write, “we are likely undercounting the number of true connections” <Src id="dorkenwald2023" more="Methods">Dorkenwald et al. 2023</Src>.</Prose>

<Prose>Even a perfect map records some things and not others. Which?</Prose>

<H2>{"3. What the map records and what it does not"}</H2>

<Prose>Look at one connection at the scale of a synapse. On the left, the presynaptic ending holds vesicles of transmitter; across the cleft, receptors on the postsynaptic side turn transmitter into current (<a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a>). Below them, a gap junction joins the two cells directly, an electrical synapse. On the right, an axon of a third cell passes by and swells into a varicosity full of dense-core vesicles; the neuromodulator it releases (the dots) drifts round the whole contact, and it touches neither cell at a synapse (<a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a> for the biology). Of everything in this drawing, the map holds only the first part: two partners and how many synapses join them.</Prose>

<RecordFigure />

<Table caption="What an electron-microscope map holds for one connection" headings={['Property', 'In the map?', 'Why it matters']} rows={[
  ['the two partners, and how many synapses', 'recorded (with detection errors)', 'who can influence whom, and a guess at how much'],
  ['excitatory or inhibitory', 'predicted from images', 'the sign of every effect downstream'],
  ['strength of each synapse', 'not recorded', 'a count of synapses is not a size of effect'],
  ['receptor kinetics, short-term changes', 'not recorded', 'how the effect unfolds in time'],
  ['gap junctions', 'not recorded in FlyWire: “the identification of electrical synapses awaits a future EM dataset with higher resolution”', 'direct coupling the map cannot see'],
  ['each cell’s own currents and threshold', 'not recorded', 'whether an input makes the cell fire at all'],
  ['neuromodulators and their receptors', 'not recorded', 'the same wiring in a different state'],
  ['the body and the world', 'not in a brain map', 'where inputs come from and where outputs go'],
]} />

<Prose>Does the missing part change what the circuit does? The worm <em>C. elegans</em> has had its wiring mapped for decades, so it is where this was measured. The drawing shows the experiment. In the enlarged head, the nerve ring wraps round the pharynx, and the head’s neurons send their processes into it, where most of their synapses lie. Light (blue) switches on one neuron while the activity of every neuron in the head is imaged. The amber neuron is its wired partner, joined by a synapse in the ring, and it responds; the neuron marked “no wire” has no synapse from the stimulated one, and it responds too.</Prose>

<AtlasFigure />

<Prose>Done for 23,427 pairs of neurons, this showed that “signal propagation differs from predictions based on anatomy”. Mutants pointed to one reason: signalling outside the wiring, through neuropeptides released from dense-core vesicles (the dashed line), often between neurons with no wired connection; and the measured atlas predicted the worm’s spontaneous activity better than the anatomical wiring did <Src id="randi2023" more="abstract">Randi et al. 2023</Src>. Hold the wiring fixed and look for yourself.</Prose>

<H2>{"4. Same wiring, different behaviour"}</H2>

<Prose>Five cells, and every connection between them is inhibitory (bar ends). On the left, the <strong>fast pair</strong>: two cells that inhibit each other and tire. On the right, the <strong>slow pair</strong>: the same, but they tire more slowly. Below, the <strong>hub</strong>, inhibited by one cell of each pair, with strengths g fast and g slow. This wiring diagram never changes in this section.</Prose>

<CircuitFigure />

<Prose>Each cell is a rate R<sub>i</sub> with a threshold-linear curve, as in <a href={rates}>Firing-Rate Models</a>, plus a tiredness a<sub>i</sub> that grows while the cell is active and decays when it rests:</Prose>

<Equation>{"\\tau_R\\,\\frac{dR_i}{dt} = -R_i + \\Bigl[\\textstyle\\sum_j w_{ij} R_j + \\mu_{\\mathrm{ext}} - a_i\\Bigr]_+"}</Equation>
<Equation>{"\\tau_{\\mathrm{adapt}}\\,\\frac{da_i}{dt} = -a_i + b_{\\mathrm{adapt}}\\,R_i"}</Equation>

<Prose>Here w<sub>ij</sub> is the weight from cell j to cell i (negative: all inhibitory here), μ<sub>ext</sub> the drive, [·]<sub>+</sub> keeps the positive part, τ<sub>R</sub> = 20 ms, and the pair cells tire with strength b<sub>adapt</sub> = 1.5 and time constant τ<sub>adapt</sub> [choice; rates and drive have no unit here]. Why does a pair alternate? The active cell silences its partner, but its tiredness grows; when its own input minus tiredness falls below the partner’s input, the partner escapes and the roles swap. The longer the tiring time, the longer each phase: the fast pair (τ<sub>adapt</sub> = 0.25 s) has a period of {per(1.2, 'f_fast')} s and the slow pair (τ<sub>adapt</sub> = 1.2 s) {per(1.2, 'f_slow')} s [ours, hub_circuit.py]. The hub has no tiredness; it is silenced whenever one of its inhibitors is active.</Prose>

<Prose>The lab asks the catalogue’s question directly: can identical wiring produce different behaviour? Move the two strengths and the slow pair’s tiring time. The traces show the last 10 s of one fast cell, one slow cell and the hub; the readout says which pair’s rhythm carries more than .8 of the hub’s power (counted at each pair’s frequency and its second and third harmonics).</Prose>

<HubLab />

<Prose>At a slow tiring time of 1.2 s: with the slow pair’s strength at 0 the hub follows the fast pair at every positive fast strength; with the fast strength at 0 it follows the slow pair; with both strong it mixes them; with both at 0 it is steady, because nothing inhibits it. Over the grid of 13 × 13 strengths at a slow tiring time of 1.2 s, the hub followed the fast rhythm at {g12.fast} settings, the slow one at {g12.slow} and mixed them at {g12.mixed} [ours]. The wiring diagram is the same at all {13 * 13} settings. At a tiring time of 2.4 s the slow rhythm never carried more than .8 of the hub’s power within three harmonics (calls: {g24.fast} fast, {g24.slow} slow, {g24.mixed} mixed): its long, sharp phases spread their power to higher harmonics, so the readout calls them mixed. The lab offers 1.2 and 2.4 s only; at 0.6 s the slow pair’s second harmonic falls on the fast pair’s frequency and the readout cannot tell them apart. Halving the time step to 0.5 ms changed none of 48 calls checked [ours].</Prose>

<Prose>This is a toy, but the published circuits behave the same way. In a model of a crab’s stomach circuit, a hub neuron coupled to a fast and a slow oscillator “can be switched between the fast and slow oscillators by multiple network mechanisms” <Src id="gutierrez2013" more="abstract">Gutierrez, O’Leary and Marder 2013</Src>. The converse holds too: in a three-cell model of the crab’s pyloric rhythm with 31 parameters, “virtually indistinguishable activity can arise from vastly different membrane and synaptic conductances” <Src id="goncalves2019">Gonçalves et al. 2019</Src>. So the wiring does not fix the behaviour, and the behaviour does not fix the parameters. Five cells is a toy. At the scale of a brain, what does the map buy?</Prose>

<H2>{"5. The firm’s email log, and a mini-brain where we know the answer"}</H2>

<Prose>A firm of 120 people; IT keeps a log of every email, who wrote to whom and how many times. A memo lands with two people in one department. By Friday, who has acted on it? The drawing shows the log as a graph: four departments of desks, arrows with email counts, a manager whose emails say “no” (bar ends), the memo arriving in blue, and a dashed line to the coffee machine, where people talk without leaving a trace in the log.</Prose>

<EmailFigure />

<Prose>The log is the map. It never says how much a person heeds a sender (the efficacy behind a count), it guesses “please do” or “ignore that” from subject lines (a predicted sign), it misses the coffee machine (gap junctions), and it cannot hold quarter-end, when the managers stop saying no (a modulator that turns inhibition down). Who is busy at their desk on an ordinary morning, seen by walking the floor, is the resting rate; where the world stops, in a brain this is a recording of every cell at rest. In tissue: stimulating sugar-sensing neurons of the fly and asking which neurons respond is exactly this question, asked of the FlyWire map (section 6).</Prose>

<Prose>To score answers we need a brain in which the true answer is known. Ours is simulated: 120 rate cells, 20 sensory cells in four senses, 80 interneurons of which 24 inhibit, and 20 output cells, wired in four modules (cells of one module connect more often). The drawing shows 11 of the 120 cells (4 sensory, 5 interneurons, 2 output cells) in two panels. The panel headed “the map” shows what the map holds: the cells, who connects to whom with the synapse count, and a sign per cell. The panel headed “what it hides” shows the same cells with what the map does not hold: each connection’s real efficacy (line width), each interneuron’s own threshold (a level mark inside the cell), a gap junction between two interneurons (zigzag) and the dial that scales all inhibition.</Prose>

<MiniBrainFigure />

<Prose>In equations, each true cell follows the rate rule of section 4 without tiredness, with its own time constant τ<sub>i</sub> (10 to 40 ms), gain and threshold θ<sub>i</sub>, a drive μ<sub>0</sub> = 6 to every cell and 30 more to a stimulated one, and the true weight w<sub>ij</sub> = sign<sub>j</sub> × N<sub>syn,ij</sub> × efficacy<sub>ij</sub>, where the efficacy is log-normal with mean 1 and spread 0.5 [choice; every number of the mini-brain is a choice]. A cell “rises” or “falls” when its rate changes by more than 1 Hz between rest and the last 100 ms of a 300 ms stimulation, simulated in steps of dt = 1 ms.</Prose>

<Prose>Now the ways of predicting, each drawn with what it is told. Every arm except the training average is told which two cells were stimulated.</Prose>

<ToldFigure />

<ul>
<li><strong>One hop</strong> (the hand rule): a cell’s score is the signed synapse count it receives from the stimulated cells.</li>
<li><strong>The walks</strong> (the counted rule): signed paths of the map up to a length L, each step weighted by a factor; both tuned. No dynamics at all.</li>
<li><strong>The bare map</strong>: the rate model wired as the map says, w<sub>ij</sub> = sign<sub>j</sub> × N<sub>syn,ij</sub> × k<sub>map</sub>, with identical cells and one global strength k<sub>map</sub> tuned. This is how the published fly model was built (section 6).</li>
<li><strong>Map + resting rates</strong>: the bare map, with each cell’s threshold set so that the model reproduces that cell’s measured resting rate (the box below).</li>
<li><strong>Map + half rates</strong>: the same with only a random half of the cells measured; the others are given the median of the measured rates.</li>
<li><strong>The look-up</strong>: what happened, on average, when other pairs of the same sense were stimulated on this same brain. It uses no map; it is told the sense of the stimulated cells and needs past experiments.</li>
<li><strong>The training average</strong>: the average of every past stimulation; “always the average”.</li>
<li><strong>The blend</strong>: map + resting rates and the look-up added with two weights fitted on the past stimulations.</li>
<li><strong>The shuffled map</strong> (a control): map + resting rates on a map whose partners are permuted, each cell keeping its number and kind of inputs.</li>
<li><strong>Measure it</strong>, the rival with no model: record the cells. It answers every question exactly and costs an experiment per question; the <strong>limit</strong>, the true network, stands for it.</li>
</ul>

<div className="cx-statement">
<Prose><strong>Thresholds from resting rates [ours, derived].</strong> At rest a model cell satisfies R<sub>i</sub> = 4 [k<sub>map</sub> · 0.1 · Σ<sub>j</sub> w<sub>ij</sub> R<sub>j</sub> + μ<sub>0</sub> − θ<sub>i</sub>]<sub>+</sub>. For a cell seen firing at rate R<sub>i</sub><sup>obs</sup>, setting θ<sub>i</sub> = k<sub>map</sub> · 0.1 · Σ<sub>j</sub> w<sub>ij</sub> R<sub>j</sub><sup>obs</sup> + μ<sub>0</sub> − R<sub>i</sub><sup>obs</sup>/4 reproduces its rate exactly. For a cell seen silent only an inequality is known, θ<sub>i</sub> ≥ its input; θ<sub>i</sub> is set a margin above it, and the margin is tuned. Conditions: the slope of the model’s rate curve is assumed the same for every cell, so the operating point is matched at rest only, not under stimulation.</Prose>
</div>

<Prose>Settings of every arm (the walks’ factor and length, k<sub>map</sub>, the margin, the blend’s two weights) were chosen on 8 past stimulations, two per sense, by the mean correlation; 12 new stimulations, three per sense, were scored once. Two scores: the <strong>correlation</strong> over the 100 non-sensory cells between predicted and true rate change (0 = no information, 1 = perfect), and the <strong>rise area</strong>, the ROC area of <a href={psycho}>Psychophysics and Signal Detection</a> for telling cells that rise from the rest (.5 = chance, 1 = perfect). We stimulate two cells of one sense.</Prose>

<H2>{"6. What the map predicts"}</H2>

<Prose>Medians over 20 simulated brains (worlds 3501 to 3520), each scored on 12 new stimulations [ours]:</Prose>

<BaseTable />

<RunsFigure cond="base" score="corr" />

<AReading />

<Prose>The lab shows one brain, world 3501, and its 12 new stimulations. Each mark is one of the 100 non-sensory cells: across, an arm’s prediction (on its own scale); up, the true change in rate. A good predictor puts the rising cells (amber circles) to the right and the falling ones (salmon crosses) to the left. Step through the stimulations and switch arms.</Prose>

<ResponseLab />

<Prose>Try the bare map against map + resting rates on stimulation 1: the same wiring, the same model, and only the thresholds differ. Then the look-up: it sorts the cells that usually rise well, without any map. The numbers in the lab are those of world 3501 only; the table above gives the medians over 20 worlds.</Prose>

<H3>{"What breaks the bare map"}</H3>

<Prose>Two hidden things could make the bare map fail: the scatter of each connection’s efficacy around what its count suggests, and the gap junctions the map does not see. Varying each while the other is held fixed (10 worlds each) [ours]:</Prose>

<FactorialTable />

<FactorialReading />

<H3>{"The published versions of this test"}</H3>

<Prose>Two published models were tested this way on real flies; the drawing shows what each covered. In the first, sugar-sensing neurons in the labellum, the tip of the proboscis (blue), send their axons up into the suboesophageal zone at the bottom of the brain; the question was which neurons respond, among them MN9, a motor neuron of the proboscis whose axon runs down to the proboscis muscles (amber). In the second, the model covered the optic lobes (amber), the visual system.</Prose>

<ModelsFigure />

<Prose>The fly brain model built on FlyWire did what our bare map does: all 127,400 proofread neurons as identical spiking cells, weights from synapse counts with a sign from the predicted transmitter, and one free strength, set so that activating sugar-sensing neurons at 100 Hz gave “roughly 80% of maximal” firing of one proboscis motor neuron; it reported that “91% of predictions were consistent with our empirical results” across 164 testable predictions (84% without one screen) <Src id="shiu2023" more="bioRxiv version 1">Shiu et al. 2023</Src>. Its authors list what it leaves out: gap junctions, neuropeptides and neuromodulation, internal state; and they focus on changes in firing because absolute rates are “unlikely to be accurate”. A fly visual-system model kept the connectivity and signs fixed from the map and trained 734 unknowns (time constants, resting potentials, a scale per synapse type) on a motion task; an ensemble of 50 such models predicted the contrast preference of all 31 cell types for which it is established <Src id="lappalainen2023" more="bioRxiv version 1">Lappalainen et al. 2023</Src>. The conditions differ from ours: real tissue, a judgement of “consistent” per prediction, and no look-up or path-counting rival. Our simulation adds those rivals and a world in which the answer is known; it cannot say how the fly would score on them.</Prose>

<Prose>The map was exact so far. Real maps are not.</Prose>

<H2>{"7. When the map is wrong"}</H2>

<Prose>We damaged the map, not the brain: synapses missed at random (12% or 25%), false connections added (1% of the true ones, 1 or 2 synapses each), the sign flipped for 6% of the interneurons, all three together (“all three”: 25% missed, 1% false, 6% wrong signs), and a heavy case (half the synapses missed, 3% false, 15% wrong signs). These levels are our choices, placed near the published rates of section 2; they are not a claim about the error rates of any real map as a whole [choice]. The lab compares each arm with an exact map (outline) and with the damaged one (filled), on worlds 3501 to 3510.</Prose>

<ErrorLab />

<BReading />

<div className="cx-statement">
<Prose><strong>A threshold on synapse counts is a detector [ours, derived].</strong> If each real synapse is found with probability ρ<sub>det</sub>, independently, a connection of N<sub>syn</sub> real synapses shows Binomial(N<sub>syn</sub>, ρ<sub>det</sub>) synapses in the map, and it clears a threshold of 5 with probability P(X ≥ 5) = Σ<sub>x=5</sub><sup>N<sub>syn</sub></sup> C(N<sub>syn</sub>, x) ρ<sub>det</sub><sup>x</sup> (1 − ρ<sub>det</sub>)<sup>N<sub>syn</sub>−x</sup>. At ρ<sub>det</sub> = 0.77, a connection of exactly 5 synapses survives with probability 0.77<sup>5</sup> = 0.271, and one of 10 synapses with probability 0.987. Conditions: detections independent; false synapses ignored. Connections near the threshold are the ones a map is least sure of.</Prose>
<Prose>The drawing shows one connection of 7 real synapses. Each is a T-bar on the axon facing the dendrite; the detector found the filled ones and missed the dashed ones. Count the tally under them: 4 found, one short of the threshold, so the map records no connection between these two cells at all. At ρ<sub>det</sub> = 0.77 a connection of 7 synapses clears the threshold with probability {binomSf(4, 7, 0.77).toFixed(3)}, so a case like the drawn one, 4 or fewer found, happens about {Math.round(100 * (1 - binomSf(4, 7, 0.77)))}% of the time [ours].</Prose>
<DetectorFigure />
</div>

<Prose>An exact map in the wrong state is another matter.</Prose>

<H2>{"8. The same map in another state"}</H2>

<Prose>Leave the map and the wiring alone, and turn the dial: inhibitory output scaled to 0.3 or 0.6, as a neuromodulator might do. Every arm was tuned in the ordinary state. The drawing shows, for world 3501 and its first new stimulation, which of the 100 cells rise in which state.</Prose>

<StateFigure k={0} />

<CReading />

<H2>{"9. What emulation would require, and how claims are graded"}</H2>

<Prose>An emulation, in the sense used by those who propose it, is a model detailed enough to do what the original does, not merely to look like it. The ladder grades a claim by what was shown, from the bottom. <strong>Anatomy reconstructed</strong>, with its error rates. <strong>Parameters chosen</strong>, by hand or by a rule (the bare map). <strong>Parameters measured</strong> (the resting rates of our arm, the strengths no map records). <strong>New stimulations predicted</strong> and checked at the level of neurons. <strong>Behaviour in a body</strong>, in an environment, reproduced. A claim is graded by the highest rung it has shown; the rungs need not all be climbed in order (the published fly models predicted new stimulations without measuring their parameters), but each rung shown is evidence of its own kind. Above the dashed line, <strong>outside what this page can test</strong>: claims about a mind, consciousness or a person; a simulation that behaves like an animal does not settle them, and nothing on this page argues them either way.</Prose>

<LadderFigure />

<Prose>The three markers stand at the step “new stimulations predicted”; none reaches the step above it. The fly brain model chose its parameters (one strength) and checked new predictions against experiments; the fly visual models fitted their unknowns on a task and checked predictions; our map + resting rates measured one quantity per cell and was checked against the truth of a simulation. None reaches behaviour in a body. A proposal for the worm states what the higher rungs would take: identifying a neuron’s input-output function requires perturbing “each input and combinations of inputs while observing all the outputs” <Src id="haspel2023" more="abstract">Haspel et al. 2023</Src>.</Prose>

<Prose>Scale is the other axis. The numbers of neurons below are not of one kind, and the shapes say which.</Prose>

<ScaleFigure />

<ul>
<li><strong>Worm</strong> (hermaphrodite <em>C. elegans</em>): 302 neurons, 385 in the male [source: as quoted on the page of <a href={comparative}>Comparative Neural Systems</a>, from Cook et al. 2019]. Quoted.</li>
<li><strong>First-instar larval fly</strong>: “3,000 neurons, 5×10⁵ synapses” [source: as quoted by <a href="#ref-dorkenwald2023">Dorkenwald et al. 2023</a>]. Quoted.</li>
<li><strong>Human cortex, about 1 mm³</strong>, from surgically removed temporal cortex of one 45-year-old patient with drug-resistant epilepsy: 57,216 cells, of which 16,087 neurons, in a 1.4-petabyte image volume of 4 × 4 nm pixels; the abstract gives “133.7 million synaptic connections” and the results “149.8 M synapses in the volume …” (the sentence goes on to name the targets), and the text we read does not reconcile the two; 104 cells were proofread by hand <Src id="shapsoncoe2021" more="bioRxiv version 4">Shapson-Coe et al. 2021</Src>. Mapped. The tissue source is a condition of every one of these numbers, not a clinical statement.</li>
<li><strong>Adult fly brain</strong>, one female: 139,255 neurons and 54.5 million synapses between them in the published map <Src id="dorkenwald2024">Dorkenwald et al. 2024</Src> (127,978 and 53 million in its preprint). Mapped.</li>
<li><strong>Mouse visual cortex, about 1 mm³</strong> (1.3 × 0.87 × 0.82 mm³ as imaged in the living mouse), not drawn because the count is of cells, not neurons: “more than 200,000 cells and 0.5 billion synapses” (in the results, “524 million synaptic clefts across both subvolumes”), with 75,909 neurons recorded by calcium imaging before the tissue was imaged and 601 neurons extensively proofread <Src id="microns2021" more="bioRxiv version 3">MICrONS Consortium 2021</Src>. Mapped.</li>
<li><strong>Mouse brain</strong>: about 70 million neurons [source: as quoted on the page of <a href={comparative}>Comparative Neural Systems</a>]. Quoted.</li>
<li><strong>Human brain</strong> (adult males): 86 billion neurons, 16 billion of them in the cerebral cortex and 69 billion in the cerebellum, counted by dissolving tissue and counting nuclei (the isotropic fractionator) <Src id="herculano2009" more="citing the measurements of Azevedo and colleagues">Herculano-Houzel 2009</Src>. Counted, not mapped.</li>
</ul>

<Prose>Volume makes the difference plain. The drawing puts three mapped volumes on one scale: the whole neuropil of the fly brain, 0.0175 mm³, drawn as a cube of the same volume, {Math.cbrt(0.0175).toFixed(2)} mm on a side [ours, from <a href="#ref-dorkenwald2024">Dorkenwald et al. 2024</a>]; the human cortex sample of about 1 mm³; and the mouse visual-cortex volume of 1.3 × 0.87 × 0.82 mm. The fly’s whole brain is the smallest box; each cortex sample is a small piece of a far larger brain.</Prose>

<VolumeFigure />

<Prose>Of the maps quoted here, the only complete adult brain is the fly’s; the human map is of a cubic millimetre of cortex, a tiny fraction of the whole. Simulating a mapped brain at scale is a separate computing question that this page does not take up; <a href={neuromorphic}>Neuromorphic Computing</a> covers chips that run spiking cells, and why they are not detailed brain simulations. Recording its activity is another (<a href={imaging}>Calcium and Voltage Imaging</a>, planned). Now the answer.</Prose>

<H2>{"10. The answer"}</H2>

<Answer />

<ClosingTable />

<Prose>Every success line was fixed before the final runs; {passed} of {R.lines.length} held. The two that failed stand in answer points 1 and 4 and in the table above: line A2 expected the bare map and the walks to be level, and the bare map was ahead; line A6 expected the bare map to fall at least .2 behind map + resting rates at a spread of 0.5 without gap junctions, and it fell {f3(a6.spread05_nogap)} behind.</Prose>

<Table caption="The success lines fixed before the final runs, as judge.py judged them [ours]" headings={['Line', 'Verdict', 'What it asked']} rows={R.lines.map(l => [l.id, l.pass_ ? 'held' : 'failed', l.text])} />

<div className="cx-branch">
<Prose className="cx-branch-head"><strong>Deeper.</strong> How the experiments were run, how real pipelines differ, and what functional connectomics adds. Nothing before this point needs it.</Prose>

<H2>{"11. Deeper"}</H2>

<H3>{"11.1 The programs"}</H3>

<Prose>The mini-brain, its map and every arm are one program. Its <code>run</code> function builds a world from a seed, simulates the true responses, damages the map if asked, tunes every arm on the past stimulations and scores it on the new ones; <code>simulate</code> integrates the rate rule for many stimulations at once.</Prose>
<Program file="connectome_sim.py" />

<Prose>The five-cell circuit and its readout:</Prose>
<Program file="hub_circuit.py" />

<Prose><code>judge.py</code> reads <a href={files + 'runs.json'}>runs.json</a> and <a href={files + 'hub.json'}>hub.json</a>, prints every table of this page and judges the success lines; <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is its whole printout and the <a href={files + 'README.md'}>README</a> lists every file.</Prose>

<RunNotes />

<H3>{"11.2 Why resting rates help, and where that stops"}</H3>

<Prose>The box of section 5 sets each cell’s threshold so that the model reproduces the resting rate. Any error in the map’s weights into that cell, from scattered efficacies or missed synapses, shifts its total input at rest, and the threshold absorbs that shift [ours, from the box; not tested beyond rest]. Under stimulation the input changes along the same wrong weights, so the repair is partial. A silent cell gives only an inequality, which is why the margin is tuned; with half the cells measured, half the thresholds are set from a median that is wrong for most of them; with an exact map that lost the whole gain over the bare map, while with the realistic map errors of section 7 half the rates still added {halfReal()}. In a different state the resting rates themselves move ({f3(S.state03.rest_moved)} of cells changed their resting rate by more than 1 Hz at a dial of 0.3, median over worlds), which is why re-measuring them helps.</Prose>

<H3>{"11.3 How real pipelines differ"}</H3>

<Prose>Our cells are rate cells; the fly brain model used leaky integrate-and-fire spiking cells (<a href={hh}>Hodgkin-Huxley and Leaky Integrate-and-Fire Models</a>; <a href={snn}>Spiking Neural Networks</a>). The fly visual models fitted their unknowns by training on a task rather than by measuring them. In the worm, signalling through neuropeptides, outside the synaptic wiring, has been mapped as a network of its own, and the stimulation atlas quoted in section 3 is one measurement of how far function departs from anatomy. Body models (a simulated fly body walking on simulated legs) close the loop between brain and world, which no brain map holds. Perturbation tools that a test of a connectome model needs are taught in <a href={optogenetics}>Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation</a> (planned).</Prose>

<H3>{"11.4 Functional connectomics"}</H3>

<Prose>The drawing shows the order of the experiment. First, through a glass window in the skull of a living mouse, a microscope recorded the activity of 75,909 neurons in visual cortex by calcium imaging while the mouse watched visual stimuli; then the same tissue was cut and imaged in the electron microscope, as in section 2 <Src id="microns2021">MICrONS Consortium 2021</Src>.</Prose>

<MicronsFigure />

<Prose> Activity recorded first is the measurement our map + resting rates stands for, at a much larger scale: activity and wiring from the same cells. It moves a map one rung up the ladder of section 9 for the cells that were both recorded and traced.</Prose>
<Prose className="cx-branch-end">End of the deeper part.</Prose>
</div>

<Practice />

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Dorkenwald and colleagues (2023), <a href="https://www.biorxiv.org/content/10.1101/2023.06.27.546656v1">Neuronal wiring diagram of an adult brain</a> (the FlyWire map; the preprint version). How a whole brain was reconstructed and proofread, with its counts and its threshold.</li>
<li>Shiu and colleagues (2023), <a href="https://www.biorxiv.org/content/10.1101/2023.05.02.539144v1">A leaky integrate-and-fire computational model based on the connectome of the entire adult Drosophila brain</a> (the preprint version). The published bare map, its predictions and its own list of omissions.</li>
<li>Lappalainen and colleagues (2023), <a href="https://www.biorxiv.org/content/10.1101/2023.03.11.532232v1">Connectome-constrained networks predict neural activity across the fly visual system</a> (the preprint version). What a map plus fitted unknowns can predict, and the variety of models that fit one map.</li>
<li>Not read by us (the document could not be opened): Sandberg and Bostrom (2008), <a href="http://web.archive.org/web/20250808153200/https://www.fhi.ox.ac.uk/brain-emulation-roadmap-report.pdf"><em>Whole Brain Emulation: A Roadmap</em></a>, Future of Humanity Institute technical report 2008-3 (archived copy; the institute’s site is closed). It would have checked how those who propose emulation define its levels; nothing on this page is attributed to it.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026 as running text through a text extraction, except where an entry says otherwise; the only figure value printed is Buhmann et al.’s Fig. 2e, read on the figure image.</Prose>
<ul>
<li id="ref-dorkenwald2023">Dorkenwald, S. and colleagues (2023), <a href="https://www.biorxiv.org/content/10.1101/2023.06.27.546656v1">Neuronal wiring diagram of an adult brain</a>, bioRxiv 10.1101/2023.06.27.546656, version 1. Abstract, Introduction, Results (“Synapses and connections”), Methods (“Connection threshold”).</li>
<li id="ref-dorkenwald2024">Dorkenwald, S. and colleagues (2024), Neuronal wiring diagram of an adult brain, <em>Nature</em> 634:124–138; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11446842/">open copy at PMC</a>, read on 29 December 2026: 139,255 neurons, 54.5 million synapses between them, 0.0175 mm³ of neuropil.</li>
<li id="ref-buhmann2020">Buhmann, J. and colleagues (2020), <a href="https://www.biorxiv.org/content/10.1101/2019.12.12.874172v2">Automatic detection of synaptic partners in a whole-brain Drosophila EM dataset</a>, bioRxiv 10.1101/2019.12.12.874172, version 2. Abstract; section 3.1; the sentence on polyadic synapses and the data set’s resolution of 4 × 4 × 40 nm (re-read 29 December 2026).</li>
<li id="ref-buhmann2021">Buhmann, J. and colleagues (2021), Automatic detection of synaptic partners in a whole-brain Drosophila electron microscopy data set, <em>Nature Methods</em> 18:771–774; <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7611460/">author manuscript at PMC</a>, read on 29 December 2026: Fig. 2e (edge counts for the calyx at a threshold of 5 synapses, read on the figure) and the edge accuracies against the neuron-proximity baseline.</li>
<li id="ref-eckstein2020">Eckstein, N., Bates, A. S., Du, M., Hartenstein, V., Jefferis, G. S. X. E. and Funke, J. (2020), <a href="https://www.biorxiv.org/content/10.1101/2020.06.12.148775v1">Neurotransmitter classification from electron microscopy images at synaptic sites in Drosophila</a>, bioRxiv 10.1101/2020.06.12.148775, version 1. Section 3 (classifier accuracy, neuron split).</li>
<li id="ref-shiu2023">Shiu, P. K. and colleagues (2023), <a href="https://www.biorxiv.org/content/10.1101/2023.05.02.539144v1">A leaky integrate-and-fire computational model based on the connectome of the entire adult Drosophila brain</a>, bioRxiv 10.1101/2023.05.02.539144, version 1.</li>
<li id="ref-lappalainen2023">Lappalainen, J. K. and colleagues (2023), <a href="https://www.biorxiv.org/content/10.1101/2023.03.11.532232v1">Connectome-constrained deep mechanistic networks predict neural responses across the fly visual system at single-neuron resolution</a>, bioRxiv 10.1101/2023.03.11.532232, version 1.</li>
<li id="ref-randi2023">Randi, F., Sharma, A. K., Dvali, S. and Leifer, A. M. (2023), Neural signal propagation atlas of <em>Caenorhabditis elegans</em>, <em>Nature</em> 623:406–414; <a href="https://arxiv.org/abs/2208.04790">arXiv 2208.04790, version 3</a>, abstract read (re-read 29 December 2026): 23,427 pairs, signalling through neuropeptides, the atlas’s better prediction of spontaneous activity. The full text, which would give the conditions of each comparison, was not read (the PDF exceeded our fetch tool’s size).</li>
<li id="ref-gutierrez2013">Gutierrez, G. J., O’Leary, T. and Marder, E. (2013), Multiple mechanisms switch an electrically coupled, synaptically inhibited neuron between competing rhythmic oscillators, <em>Neuron</em> 77:845–858; <a href="https://scholarworks.brandeis.edu/esploro/outputs/journalArticle/Multiple-mechanisms-switch-an-electrically-coupled/9923906590901921">abstract at the Brandeis repository</a>.</li>
<li id="ref-goncalves2019">Gonçalves, P. J. and colleagues (2019), <a href="https://www.biorxiv.org/content/10.1101/838383v1">Training deep neural density estimators to identify mechanistic models of neural dynamics</a>, bioRxiv 10.1101/838383, version 1. The pyloric-network section.</li>
<li id="ref-shapsoncoe2021">Shapson-Coe, A. and colleagues (2021), <a href="https://www.biorxiv.org/content/10.1101/2021.05.29.446289v4">A connectomic study of a petascale fragment of human cerebral cortex</a>, bioRxiv 10.1101/2021.05.29.446289, version 4. Abstract; Results (sample, imaging, cellular organisation, synaptic connectivity).</li>
<li id="ref-microns2021">The MICrONS Consortium (2021), <a href="https://www.biorxiv.org/content/10.1101/2021.07.28.454025v3">Functional connectomics spanning multiple areas of mouse visual cortex</a>, bioRxiv 10.1101/2021.07.28.454025, version 3.</li>
<li id="ref-herculano2009">Herculano-Houzel, S. (2009), <a href="https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/neuro.09.031.2009/full">The human brain in numbers: a linearly scaled-up primate brain</a>, <em>Frontiers in Human Neuroscience</em> 3:31.</li>
<li id="ref-haspel2023">Haspel, G. and colleagues (2023), <a href="https://arxiv.org/abs/2308.06578">The time is ripe to reverse engineer an entire nervous system: simulating behavior from neural interactions</a>, arXiv 2308.06578 (abstract read).</li>
</ul>
</section>

<Readiness />
</div>,
};

/* ------------------------------------------------------------------ result-dependent parts */

function InBrief() {
  return <Prose>In brief [ours, simulation]. <strong>A wiring map alone predicted responses to a new stimulation only moderately</strong> (median correlation {M('base', 'bare map')} for a model wired as the map says with identical cells, ahead of counting paths at {M('base', 'walks')}). <strong>One measurement without stimulation, the resting rate of every cell, raised it to {M('base', 'map + rates')}</strong>; with an exact map, half the cells measured lost the gain ({M('base', 'map + half rates')}), though with realistic map errors half the rates still added {ci('err_realistic: map + half rates − bare map')} over the bare map; on a shuffled map it fell to {M('base', 'shuffled map + rates')}. <strong>A plain look-up of past stimulations of the same sense, with no map, was level on the correlation ({M('base', 'look-up')}) and better at saying which cells rise</strong> (rise area {M('base', 'look-up', 'rise')} against {M('base', 'map + rates', 'rise')}); the two together were best ({M('base', 'blend')}), and with five past stimulations per sense instead of two the look-up led on the correlation too ({M('train5', 'look-up')} against {M('train5', 'map + rates')}). Realistic map errors cost little ({drop('err_realistic', 'map + rates')}); a change of state cost much: the true network itself, simulated in the old state, scored {M('state03', 'limit, training state')}. In a five-cell circuit whose wiring never changes, strengths alone switched one cell between two rhythms. {passed} of {R.lines.length} success lines fixed before the runs held. Two failed: line A2 expected the bare map to be level with counting paths, and it was ahead by {a2gap}; line A6 expected the hidden scatter of efficacies to put the bare map at least .2 behind map + resting rates without gap junctions, and it fell {f3(a6.spread05_nogap)} behind (the direction held, the size did not).</Prose>;
}

function BaseTable() {
  const arms = ['one hop', 'walks', 'bare map', 'map + rates', 'map + half rates', 'shuffled map + rates', 'training average', 'look-up', 'blend'];
  const told = { 'one hop': 'map', walks: 'map', 'bare map': 'map', 'map + rates': 'map, resting rates', 'map + half rates': 'map, half the rates', 'shuffled map + rates': 'shuffled map, resting rates', 'training average': 'past stimulations', 'look-up': 'past stimulations, their sense', blend: 'map, resting rates, past stimulations' };
  return <Table caption="New stimulations, 20 simulated brains, medians [ours]" headings={['Arm', 'Told', 'Correlation (0 = nothing)', 'Rise area (.5 = chance)', 'Fall area (.5 = chance)']} rows={arms.map(a => [a, told[a], M('base', a), M('base', a, 'rise'), M('base', a, 'fall')])} />;
}

function AReading() {
  return <>
    <Prose>Read the table from the top. <strong>One hop</strong> and <strong>the walks</strong> know only the wiring and no dynamics: correlations of {M('base', 'one hop')} and {M('base', 'walks')}. <strong>The bare map</strong>, the same wiring run as a network of identical cells, reached {M('base', 'bare map')}, ahead of the walks by {ci('base: bare map − walks')}. We had expected the two to be level (line A2: within .03): it {verdict('A2')}: in this world, running the wiring as a network of cells with thresholds and inhibition did better than counting paths. Why was not studied.</Prose>
    <Prose><strong>Map + resting rates</strong> rose to {M('base', 'map + rates')}, above the bare map by {ci('base: map + rates − bare map')} (line A1 {verdict('A1')}). The wiring is doing work once each cell sits at its operating point: on the shuffled map the same arm fell to {M('base', 'shuffled map + rates')} (line A3 {verdict('A3')}). With an exact map it takes every cell: with half the cells measured, {M('base', 'map + half rates')}, no better than the bare map ({ci('base: map + half rates − bare map')}); with map errors the picture differs (section 7).</Prose>
    <Prose><strong>The look-up</strong>, with no map at all, matched map + resting rates on the correlation ({M('base', 'look-up')}; map + rates minus look-up {ci('base: map + rates − look-up')}, not settled) and beat it at saying which cells rise (rise area {M('base', 'look-up', 'rise')} against {M('base', 'map + rates', 'rise')}; difference {ci('base: look-up − map + rates (rise area)')}; line A4 {verdict('A4')}). Even <strong>the training average</strong>, which ignores which cells were stimulated, had a rise area of {M('base', 'training average', 'rise')}: many cells rise after almost any stimulation. The look-up needs past experiments on this brain and is told the sense; it fails on cells that respond to a new combination, which is where the map helps (rise area among the cells the look-up expects not to move: map + rates {M('base', 'map + rates', 'rise_unexpected')}, look-up {M('base', 'look-up', 'rise_unexpected')}). <strong>The blend</strong> of the two was best: {M('base', 'blend')}, above map + rates by {ci('base: blend − map + rates')} and above the look-up by {ci('base: blend − look-up')} (line A5 {verdict('A5')}).</Prose>
    <Prose>How much this depends on our choices: with five past stimulations per sense instead of two the look-up rose to {M('train5', 'look-up')} against {M('train5', 'map + rates')}; with one, it fell to {M('train1', 'look-up')} against {M('train1', 'map + rates')}. Without modules (every pair of cells equally likely to connect), the look-up fell to {M('modular0', 'look-up')} and map + rates reached {M('modular0', 'map + rates')} (10 worlds each). The modularity is a [choice] that helps the look-up; both are printed.</Prose>
  </>;
}

function FactorialTable() {
  const rows = [['0 (counts are strengths)', 'spread0_nogap', 'spread0_gap'], ['0.5', 'spread05_nogap', 'base'], ['1.0', 'spread1_nogap', 'spread1_gap']];
  return <Table caption="Median correlation, bare map / map + resting rates [ours]" headings={['Efficacy spread', 'Without gap junctions', 'With gap junctions']} rows={rows.map(([n, a, b]) => [n, `${M(a, 'bare map')} / ${M(a, 'map + rates')}`, `${M(b, 'bare map')} / ${M(b, 'map + rates')}${b === 'base' ? ' (20 worlds)' : ''}`])} />;
}

function FactorialReading() {
  const a6 = line('A6').detail;
  return <Prose>Gap junctions changed little: the bare map scored {M('spread0_nogap', 'bare map')} without them and {M('spread0_gap', 'bare map')} with them when counts were exact, {M('spread05_nogap', 'bare map')} and {M('base', 'bare map')} at a spread of 0.5. The efficacy spread is what broke it: {M('spread0_gap', 'bare map')} at 0, {M('base', 'bare map')} at 0.5, {M('spread1_gap', 'bare map')} at 1.0, with gap junctions. With exact counts the bare map was as good as map + resting rates (with gap junctions, a gap of {f3(Math.abs(a6.spread0_gap))}) and without gap junctions even better ({M('spread0_nogap', 'bare map')} against {M('spread0_nogap', 'map + rates')}; seen after the final runs, not studied). We had also fixed that at a spread of 0.5 without gap junctions the bare map would fall at least .2 behind map + resting rates; it fell {f3(a6.spread05_nogap)} behind, so line A6 {verdict('A6')}: the direction held, the size did not.</Prose>;
}

function BReading() {
  return <Prose>Missed synapses and false connections at our levels hardly touched map + resting rates (median drops {drop('err_miss12', 'map + rates')} at 12% missed, {drop('err_miss25', 'map + rates')} at 25%, {drop('err_false1', 'map + rates')} for 1% false), and all three errors together cost it {drop('err_realistic', 'map + rates')} (line B1 {verdict('B1')}: under .10, and still above the bare map by {ci('err_realistic: map + rates − bare map')}). The bare map lost more: {drop('err_miss25', 'bare map')} at 25% missed and {drop('err_sign6', 'bare map')} with 6% wrong signs. A likely reason is the one given in section 11.2 for the efficacy spread: the thresholds absorb errors in a cell’s input at rest [ours; not tested]. With half the cells’ resting rates the map model fared differently than with an exact map: with all three errors it stayed above the bare map by {halfReal()} ({M('err_realistic', 'map + half rates')} against {M('err_realistic', 'bare map')}): the errors cost the half-rates arm {drop('err_realistic', 'map + half rates')} and the bare map {drop('err_realistic', 'bare map')} (median drops). The heavy case cost map + resting rates {drop('err_heavy', 'map + rates')} (to {M('err_heavy', 'map + rates')}), and the look-up, which uses no map, stayed at {M('err_heavy', 'look-up')}. Drops are paired by world with the exact map and are medians over 10 worlds; the table in the program’s printout gives their intervals.</Prose>;
}

function CReading() {
  return <>
    <Prose>With inhibition at 0.3, {f3(S.state03.call_changed)} of the cells changed their rise-or-not answer to the same stimulation (median over 10 worlds) [ours]. Every arm tuned in the ordinary state fell: map + resting rates to {M('state03', 'map + rates')}, the look-up to {M('state03', 'look-up')}, the training average to {M('state03', 'training average')}. <strong>The true network simulated in the ordinary state scored {M('state03', 'limit, training state')}</strong> (line C1 {verdict('C1')}), below one hop ({M('state03', 'one hop')}): a perfect copy of the wiring and every cell, in the wrong state, predicted worse than counting synapses. Re-measuring the resting rates in the new state, with the same map and settings, recovered {M('state03', 'map + rates re-measured')}, above the old rates by {ci('state03: map + rates re-measured − map + rates')} (line C2 {verdict('C2')}). At a dial of 0.6 the same pattern was milder: old rates {M('state06', 'map + rates')}, re-measured {M('state06', 'map + rates re-measured')}, the true network in the old state {M('state06', 'limit, training state')}.</Prose>
    <Prose>Here the state acts only through inhibition, and the resting rates carry most of its effect; in tissue a modulator can also change how cells respond to a drive without changing their rest, and then one resting measurement would not carry across states. That case was not simulated.</Prose>
  </>;
}

function Answer() {
  return <>
    <Prose>The opening asked whether the map says which neurons respond to a new stimulation, and whether a simulation on the map is an emulation. In our simulation:</Prose>
    <ol>
    <li><strong>The map constrains, it does not determine.</strong> Run as a network of identical cells it predicted a new stimulation’s effects with a median correlation of {M('base', 'bare map')}; counting paths gave {M('base', 'walks')} and one hop {M('base', 'one hop')}. Line A2 had expected the bare map and path counting to be level; the bare map was ahead by {a2gap}, so A2 failed. In a five-cell circuit with fixed wiring, strengths alone chose the rhythm.</li>
    <li><strong>The missing measurement is the operating point.</strong> Each cell’s resting rate raised the map model to {M('base', 'map + rates')}; the wiring then mattered (shuffled map {M('base', 'shuffled map + rates')}). With an exact map, half the cells’ rates bought nothing over the bare map ({M('base', 'map + half rates')}); with realistic map errors they added {halfReal()}.</li>
    <li><strong>The plain rival is the look-up of past experiments</strong>, with no map: level on the correlation ({M('base', 'look-up')}), ahead at saying which cells rise ({M('base', 'look-up', 'rise')} against {M('base', 'map + rates', 'rise')}), and further ahead with more past experiments ({M('train5', 'look-up')} against {M('train5', 'map + rates')} at five per sense). The training average had a rise area of {M('base', 'training average', 'rise')}. The map helped most on cells the look-up does not expect to move, and the two together were best ({M('base', 'blend')}).</li>
    <li><strong>Hidden strengths break the bare map; gap junctions did little here.</strong> With counts equal to strengths the bare map reached {M('spread0_gap', 'bare map')}. Line A6 asked that at a spread of 0.5 without gap junctions the bare map fall at least .2 behind map + resting rates; it fell {f3(a6.spread05_nogap)} behind, so A6 failed: the direction held, the size did not.</li>
    <li><strong>Realistic map errors cost little; a change of state cost much.</strong> All three errors at our realistic levels cost map + resting rates {drop('err_realistic', 'map + rates')}; turning inhibition down to 0.3 brought even the true network, simulated in the old state, to {M('state03', 'limit, training state')}, until the resting rates were measured again ({M('state03', 'map + rates re-measured')}).</li>
    <li><strong>Emulation is a ladder of evidence.</strong> A connectome is its bottom rung. Published whole-brain models chose or fitted their parameters and checked predictions at the level of neurons; none of the claims quoted here reaches behaviour in a body, and claims about a mind are outside what such tests can settle.</li>
    </ol>
    <Prose>What the engineer does differently: treat a connectome as a constraint, not a model; budget for the measurements it lacks (resting activity of every cell, the strengths it cannot record, gap junctions, the animal’s state) before promising an emulation, knowing that with an exact map half the cells’ resting rates bought nothing in our worlds, while with realistic map errors they added {halfReal()}; score any connectome model against one hop, path counting, the look-up of past experiments and measuring the cell, on stimulations it has never seen and in more than one state; report the map’s error rates beside every prediction; and grade every emulation claim by the highest rung it has shown.</Prose>
  </>;
}

function ClosingTable() {
  const rows = [
    ['New stimulation, exact map, 20 worlds', `map + resting rates ${M('base', 'map + rates')} (rise area ${M('base', 'map + rates', 'rise')})`, `look-up ${M('base', 'look-up')} (rise area ${M('base', 'look-up', 'rise')}); training average ${M('base', 'training average')} (${M('base', 'training average', 'rise')}); bare map ${M('base', 'bare map')}; walks ${M('base', 'walks')}; one hop ${M('base', 'one hop')}`, `blend ${M('base', 'blend')}; the look-up wins the rise area; half the rates ${M('base', 'map + half rates')} (exact map); line A2 failed: the bare map was ahead of the walks by ${a2gap}, a tie was expected`],
    ['Shuffled wiring, 20 worlds', `map + resting rates ${M('base', 'map + rates')}`, `shuffled map + resting rates ${M('base', 'shuffled map + rates')}`, 'the wiring matters once cells sit at their operating point'],
    ['Five past stimulations per sense, 10 worlds', `map + resting rates ${M('train5', 'map + rates')}`, `look-up ${M('train5', 'look-up')}`, 'the look-up leads with more past experiments'],
    ['No modules, 10 worlds', `map + resting rates ${M('modular0', 'map + rates')}`, `look-up ${M('modular0', 'look-up')}`, 'the look-up’s strength is a property of the modular world'],
    ['Counts equal strengths, 10 worlds', `bare map ${M('spread0_gap', 'bare map')}`, `walks ${M('spread0_gap', 'walks')}`, `hidden strengths, not gap junctions, break the bare map; line A6 failed: at spread 0.5 without gap junctions the bare map fell ${f3(a6.spread05_nogap)} behind map + resting rates, at least .2 was asked`],
    ['All three map errors, 10 worlds', `map + resting rates ${M('err_realistic', 'map + rates')} (drop ${drop('err_realistic', 'map + rates')})`, `bare map ${M('err_realistic', 'bare map')}; look-up ${M('err_realistic', 'look-up')}`, `realistic errors cost little; half the rates ${M('err_realistic', 'map + half rates')}, above the bare map by ${ci('err_realistic: map + half rates − bare map')}`],
    ['Inhibition at 0.3, 10 worlds', `rates re-measured ${M('state03', 'map + rates re-measured')}`, `one hop ${M('state03', 'one hop')}; look-up ${M('state03', 'look-up')}; true network in the old state ${M('state03', 'limit, training state')}`, 'a perfect copy in the wrong state predicts worse than counting synapses'],
    ['Five cells, fixed wiring', `fast at ${g12.fast}, slow at ${g12.slow}, mixed at ${g12.mixed} of ${13 * 13} settings`, 'no rival: the wiring is the same', 'strengths alone choose the rhythm'],
  ];
  return <Table caption="What held where (median correlation unless stated) [ours, simulation]" headings={['Question and setting', 'Map-based method', 'Simple rivals', 'Reading']} rows={rows} />;
}

function RunNotes() {
  return <Prose>The success lines were fixed before the final worlds 3501 to 3520 were opened (20 at the base condition, 3501 to 3510 at every other condition). Before the finals, on pilot worlds 1 to 10 only, three lists of settings were widened because choices sat at their ends (the walks’ factor, k<sub>map</sub>, the margin); the margin of 0 that the half-rates arm often chooses is a bound of what the observation allows (a cell seen silent cannot sit above its threshold), not the end of a list. The half-rates and re-measured arms were added after a design review, before the finals. Halving the time step to 0.5 ms on world 3501 moved no arm’s correlation, rise area or fall area by more than {f3(dtMax)}; the rise area among cells the look-up expects not to move moved by up to {f3(uMax)} [ours]. The saved runs used {R.cpu_minutes} minutes of processor time.</Prose>;
}

function Practice() {
  return <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 and 4 need judgement; task 2 needs paper; task 3 needs the program above.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Audit a claim"}</H3>
<Prose>An invented press release: “We have emulated the whole larval zebrafish brain. Starting from its complete connectome, we built a model of every neuron, and the simulated fish swims towards light, just like a real one. Our model contains 100,000 neurons and runs in real time.” Sort each claim into reconstructed, chosen, measured, validated or unresolved, and name the two measurements that would most change your verdict.</Prose>
<details><summary>Hint</summary><Prose>Use the ladder of section 9 and the table of section 3. What would “swims towards light” have to be compared with, and what does “every neuron” leave unsaid?</Prose></details>
<details><summary>Solution</summary><Prose>Reconstructed: the connectome, if it exists, with error rates that the release does not give. Chosen: every neuron’s parameters, unless stated otherwise; the sign of each cell; the strengths (probably from synapse counts); the body and the light. Measured: nothing is named. Validated: “swims towards light” is a behaviour, but compared with what? A model with random or shuffled wiring, or a simple rule (turn towards the brighter side), might swim towards light too; until it is compared with them, and with recorded neural responses to new stimulations, it is unresolved. Unresolved also: “runs in real time” says how fast the program is, not whether it is right; “emulated” is a claim of the top rungs. The two most useful measurements: recordings of the real fish’s neurons during new stimulations the model was not tuned on (to compare cell by cell), and the same behavioural test run on a shuffled-wiring model and on a hand rule. A good answer also asks for the map’s error rates and the animal’s state during the behaviour.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The threshold arithmetic"}</H3>
<Prose>A better detector finds each real synapse with probability 0.8, independently. A real connection has 6 synapses. What is the chance that the map records it as a connection under a rule of at least 5 synapses? What does your answer say about connections just above the threshold?</Prose>
<details><summary>Hint</summary><Prose>Use the box of section 7: you need P(X ≥ 5) for X ~ Binomial(6, 0.8), the sum of two terms.</Prose></details>
<details><summary>Solution</summary><Prose>P(X = 6) = 0.8⁶ = 0.2621; P(X = 5) = 6 × 0.8⁵ × 0.2 = 6 × 0.32768 × 0.2 = 0.3932. Sum 0.655: about a third of such connections drop below the threshold and vanish from the map, even with a detector better than the one quoted in section 2. Connections just above the threshold are the least reliable entries, and a rule like “at least 5” loses many weak but real connections, which is why such maps likely undercount connections.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Change the stimulation"}</H3>
<Prose>With <code>connectome_sim.py</code>, stimulate pairs that mix two senses: <code>run(seed, 'base', mixed=True)</code> replaces each new pair with one cell of its sense and one of the next sense, and the look-up averages the two senses’ past responses. Run worlds 3501 to 3510. Does the look-up still beat map + resting rates on the rise area?</Prose>
<details><summary>Hint</summary><Prose>Loop over seeds, collect <code>r['res']['look-up'][1]</code> and <code>r['res']['map + rates'][1]</code> (index 1 is the rise area), and compare medians and the per-world differences.</Prose></details>
<details><summary>Solution</summary><Prose><MixedSolution /></Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Design"}</H3>
<Prose>Your map shows no synapses between two interneurons, yet stimulating one changes the other within a few tens of milliseconds. List three explanations this page names, and an experiment that tells them apart.</Prose>
<details><summary>Hint</summary><Prose>Section 2 for errors of the map, section 3 for what a map does not record, and the walks for paths through other cells.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A path through other cells: the effect is indirect, which the walks or the map model would predict; test by silencing the cells on the path and seeing whether the effect disappears. (b) A gap junction or extrasynaptic signalling (a neuropeptide) that the map cannot see; test with a mutant or a blocker of that route (as the worm atlas did for dense-core-vesicle signalling), or by a map at higher resolution. (c) An error of the map: a missed synapse, or one of the two “cells” is part of a merged or split reconstruction; test by proofreading the two cells and their contacts by hand. A useful experiment compares the delay with a direct synapse’s delay (a few milliseconds) and repeats the stimulation with the intermediate cells silenced.</Prose></details>
</div>
</section>;
}

function MixedSolution() {
  return <>We ran it once with <a href={files + 'practice_mixed.py'}>practice_mixed.py</a> (worlds 3501 to 3510, base condition; its output is <a href={files + 'practice_mixed.stdout.txt'}>practice_mixed.stdout.txt</a>). The look-up still had the better rise area, ahead of map + resting rates in 8 of the 10 worlds (by about 0.05 on average), though by less than for pairs of one sense; on the correlation the median of map + resting rates was about 0.02 higher than the look-up’s. Many cells rise after almost any stimulation, so a look-up keeps much of its advantage even for a combination it has never seen; the blend was best on both scores.</>;
}

function Readiness() {
  return <section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now describe how a connectome is made and the five ways it goes wrong, with published rates and their conditions; say what a map records and what it leaves out; show with a five-cell circuit that the same wiring gives different behaviour; build a map model, set its operating point from resting rates and say why that helps; score it on new stimulations against one hop, path counting, the look-up of past experiments, the training average and measuring the cell; and grade an emulation claim on the evidence ladder. In our simulation the bare map reached {M('base', 'bare map')}, map + resting rates {M('base', 'map + rates')}, half the rates {M('base', 'map + half rates')} with an exact map, the look-up {M('base', 'look-up')} with the better rise area ({M('base', 'look-up', 'rise')} against {M('base', 'map + rates', 'rise')}), and the blend {M('base', 'blend')}; lines {failedIds.join(' and ')} failed.</Prose>
<Prose>In one line: a connectome tells you who can talk to whom; what they say depends on measurements the map does not hold, and a plain look-up of past experiments is the rival to beat.</Prose>
<Prose>Lessons that continue from here: <a href={neuromorphic}>Neuromorphic Computing</a> for chips that run spiking networks and what their energy claims rest on; <a href={optogenetics}>Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation</a> (planned) and <a href={imaging}>Calcium and Voltage Imaging</a> (planned) for the measurements a test of a map needs; <a href={organoids}>Neural Tissue Engineering, Organoids and Biohybrid Interfaces</a> (planned). Before this: <a href={popdyn}>Neural Population Dynamics &amp; Latent-State Models</a>, <a href={rates}>Firing-Rate Models</a>, <a href={comparative}>Comparative Neural Systems</a>, <a href={design}>Neuroscience Experimental Design</a> for what counts as an independent sample (here, a simulated brain), <a href={intervals}>Hypothesis Testing &amp; Confidence Intervals</a> for the 95% t intervals, and <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a>.</Prose>
</section>;
}
