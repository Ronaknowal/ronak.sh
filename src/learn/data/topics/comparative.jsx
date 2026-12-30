import { Prose, H2, H3 } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ChainFigure, DishBodyFigure, FanFigure, fanMedian, ModelsFigure, NeuronRulesFigure, OrganismFigure, ReflexLoopFigure } from '../../components/lesson-labs/comparative-reading-flow/CompFigures.jsx';
import { ChoiceFigure, FractionatorFigure, TankFigure } from '../../components/lesson-labs/comparative-reading-flow/CompRigFigures.jsx';
import { BenchLab, ReflexLab } from '../../components/lesson-labs/comparative-reading-flow/CompLabs.jsx';
import { Table } from '../../components/lesson-labs/comparative-reading-flow/CompShared.jsx';
import { after, c1, delays, diffs, dish, dishFormula, floor, formula, lever, settings, shrink, shrinkScores, table } from '../comparative-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/comparative/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), cells = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), senses = topic('plasticity-sensory-systems-motor-systems'), repair = topic('neural-development-injury-and-repair-as-engineering-constraints'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), responsible = topic('responsible-animal-human-tissue-and-preclinical-neural-research'), regression = topic('linear-logistic-regression'), intervals = topic('hypothesis-testing-confidence-intervals'), primate = topic('non-human-primate-electrophysiology'), connectomics = topic('whole-brain-emulation-connectomics'), organoids = topic('neural-tissue-engineering-organoids-and-biohybrid-interfaces'), optogenetics = topic('optogenetics-chemogenetics-and-cell-type-specific-perturbation'), capstone = topic('neural-engineering-capstone-translation-and-participatory-design-dossier');

/* Every computed number is read from comparative-results.js and rounded once, here. */
const P = delays.parts, MOUSE = P['mouse-sized, 25 g'], BIG = P['70 kg'], MAC = P['macaque-sized, 7 kg'], SHREW = P['shrew-sized, 5 g'], ELE = P['elephant-sized, 5000 kg'];
const N = delays.neurons, NH = delays.nerveHand;
const d1 = v => v.toFixed(1), d2 = v => v.toFixed(2), d3 = v => v.toFixed(3);
const tb = (z, kind, arm) => d2(table[String(z)][kind][arm]);
const DDM = 'mouse+dog+macaque', MM = 'mouse+macaque', MR = 'mouse+rat', MD = 'mouse+dog', M4 = 'mouse+dog+marmoset+macaque';
const a = (design, rule) => `${design} | ${rule}`;
const minus = v => v.toFixed(3).replace('-', '−');
const iv = ({ mean, half }) => `${minus(mean)} (95 % t interval ${minus(mean - half)} to ${minus(mean + half)})`;
const ZS = settings.zetas, zt = z => String(z);
const S1 = diffs.s1, S2 = diffs.s2, S4 = diffs.s4;
const AV = (z, o) => after.avgMinus[z][o], SH = (kind, z) => after.stepMinusHand[kind][z];
const nbsp = (v, unit) => `${v}\u00a0${unit}`;
const pctOff = (sim, f) => `${(100 * (sim / f - 1)).toFixed(1).replace('-', '−')} %`;
const worstFormula = Math.max(...Object.values(formula).flatMap(c => Object.values(c).map(v => Math.abs(v.simulated / v.formula - 1))), ...Object.values(dishFormula).map(v => Math.abs(v.simulated / v.formula - 1)));
const c1Avg = c1.filter(r => r.arm.endsWith('average'));
const c1Two = c1.filter(r => ['mouse+rat', 'mouse+dog', 'mouse+macaque'].some(d => r.arm === a(d, 'average')));
const c1TwoText = c1Two.map(r => `${r.arm.split(' | ')[0].replaceAll('+', ' + ')} in ${r.worlds} of ${settings.worlds}`).join(', ');
const c1Four = c1.find(r => r.arm === a(M4, 'average')), c1Three = c1.find(r => r.arm === a(DDM, 'average'));
const stepCost = (() => { const v = ['same', 'size'].flatMap(k => Object.values(S4[k]).map(d => d.mean)); return { lo: Math.min(...v), hi: Math.max(...v) }; })();

const kindRows = z => [
  ['carry the mouse number', 'carry the mouse number'],
  ['nearest in size (dog)', a(DDM, 'nearest in size')],
  ['nearest relative (macaque)', a(DDM, 'nearest relative')],
  ['fixed exponent 0.25, from the dog', a(DDM, 'fixed exponent 0.25')],
  ['fixed exponent 0.25, from the macaque (mouse + macaque)', a(MM, 'fixed exponent 0.25')],
  ['average, no slope', a(DDM, 'average')],
  ['one line, mouse + rat', a(MR, 'one line')],
  ['one line, mouse + macaque', a(MM, 'one line')],
  ['one line', a(DDM, 'one line')],
  ['line + primate step', a(DDM, 'line + primate step')],
  ['measure the person', 'measure the person'],
  ['the rule-perfect limit (reads the made-up rule)', 'the rule-perfect limit'],
].map(([name, arm]) => [name, tb(z, 'same', arm), tb(z, 'size', arm), tb(z, 'lineage', arm)]);

export default {
  title: 'Comparative Neural Systems, Model Organisms and Translation',
  readTime: '~45 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="ncomp-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Functional Neuroanatomy: Brain, Spinal Cord and Peripheral Pathways. Neural Development, Injury and Repair as Engineering Constraints. Section 5 uses a straight line fitted by least squares, as taught in Linear & Logistic Regression; a reader without it can take the one formula on trust.">Learn what a worm, a fly, a fish, a mouse, a monkey and a dish of human tissue can each answer, how a number measured in one of them is carried to a larger body, and when it should not be carried at all.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 7 and leave out the parts marked “Deeper”.</Prose>

<Prose>A boatbuilder does not build a boat to find out whether it is fast. They tow a model hull, a twentieth of the size, down a long tank of water and measure the drag on it. But the drag has parts, and the parts do not carry to the full-size boat in the same way.</Prose>

<TankFigure />

<Prose>In the drawing, the carriage runs along rails above the water and drags the model by a post; the gauge on the post reads the drag, one number. Two of its causes are drawn. The grip of the paint on the water, all along the wet hull, is the same on every square metre, whatever the size. The wave the bow pushes up, the crest at the front of the model, grows with the hull, by a scaling rule that boatbuilders know. And a model built from another yard’s plans follows that yard’s rule, not this one. A single model in a single tank cannot tell these three apart. Two models of different size can tell “the same” from “scaled”, and a model from the other yard tells this yard’s rule from theirs. When the real boat can be tried on real water, that beats every model. (The tank is an analogy; it carries no numbers.)</Prose>

<Prose>A mouse is a model hull. It is small, it is a rodent, and some of what it does is the same as in any mammal. Here is the question of this lesson, in the form an engineer meets it. A small device catches a stumble in mice: it senses the slip and stimulates the leg muscle before the mouse’s own fastest reflex would. <strong>How fast must it be in a 70 kg mammal, and which numbers from the mouse can be carried there, and how?</strong> We answer for a 70 kg mammal by published scaling rules. For a person, the step that settles it is to measure people, as <a href={anatomy}>Functional Neuroanatomy</a> did when it used published timings of a route through the bodies of healthy volunteers.</Prose>

<Prose><strong>The answer, in short.</strong> First ask whether the quantity can be measured in people without harm, because what is peculiar to people cannot be learned from any other species. Otherwise, carry a number by its kind. Some quantities are the same in every mammal; some are set by size and carry by a rule; some are set by lineage, so that the rule of one group of species misleads another. The device replaces only part of the reflex: that part takes {d2(MOUSE.replaced)} ms at 25 g and {d2(BIG.replaced)} ms at 70 kg by the published rules, a factor of {d2(delays.carry.replaced_factor)}, where the whole reflex grows by a factor of {d2(delays.carry.total_factor)}. <strong>Simple rivals win more often than one might hope.</strong> On our simulated bench, carrying the number of the measured species nearest in size, scaled by a fixed textbook exponent, is within a few hundredths of the best fitted rule on quantities set by size. For a quantity that is the same everywhere, the plain average of the measured species is the best animal rule at every scatter we tried (×{tb(0.05, 'same', a(DDM, 'average'))} at ζ = 0.05, against ×{tb(0.05, 'same', 'carry the mouse number')} for carrying the mouse’s number without change), and at the smallest scatter it even beats one measurement of the person. Carrying the mouse’s number is off by a factor of about {tb(0.05, 'size', 'carry the mouse number')} for a quantity set by size. And where species scatter widely around any rule, the fixed exponent carried from a relative shows no settled difference from the best fitted rule. The convenient pair of species, a mouse and a rat, gives a line that swings wildly at a large body.</Prose>

<Prose><strong>Nothing on this page is a claim about any device, treatment or person.</strong> The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, with its conditions; <strong>[choice]</strong> for a number we picked; <strong>[ours]</strong> for our own arithmetic or simulation. The simulated species and quantities are made up, and the page says what follows from how they were made.</Prose>

<H2>{"1. Six nervous systems and a dish of tissue at one glance"}</H2>

<Prose>Before any number is carried, it helps to know what each animal is for. The counts below are the sizes of six nervous systems, and they span more than eight powers of ten.</Prose>

<OrganismFigure />

<Prose>The worm <em>C. elegans</em> has 302 neurons in the hermaphrodite and 385 in the male <Src id="wang">as quoted by Wang and colleagues 2025, from Cook and colleagues 2019</Src>, and every connection between them has been traced. The whole brain of one adult female fly, mapped cell by cell from electron microscope images, holds 139,255 neurons joined by about 54.5 million chemical synapses <Src id="flywire">Dorkenwald et al. 2024</Src>; a 2022 review still gave about 100,000, from a map of part of the brain <Src id="haynes">Haynes et al. 2022</Src>, and the 2024 paper itself writes the order of magnitude, 10⁵. An adult zebrafish brain has about 10 million, a mouse brain about 70 million, a macaque brain 6.4 billion <Src id="haynes">all as quoted by Haynes and colleagues 2022, the macaque from their Table 1, read on the page image</Src>. A rat brain, the mouse’s usual partner on the bench below, has about 200 million (200.13 million, the mean of four adult rats) <Src id="hhlent">Herculano-Houzel and Lent 2005</Src>: about three mice, not a different scale of animal. The adult male human brain has 86 billion neurons and weighs about 1.5 kg <Src id="hh2009">Herculano-Houzel 2009</Src>.</Prose>

<Prose>Size is only one column. What matters for a question is what can be <em>measured</em> in each, and on which body. The same review scores the vertebrate models for live optical imaging and for genetic tools; we copy only the four rows that matter here and the words of their scale.</Prose>

<Table caption={<>What can be asked of each model <Src id="haynes">Haynes and colleagues 2022, Table 1, read on the page image</Src>; − none, + some, ++ good, +++ excellent</>} headings={['model', 'neurons in the adult', 'live optical imaging', 'genetic tools', 'regeneration', 'useful features, in the review’s words']} rows={[
  ['human tissue', '86 billion', '−', '−', '−', '“High relevance to disease”'],
  ['macaque', '6.4 billion', '+', '+', '−', '“~92% genetic conservation to humans”'],
  ['mouse', '70 million', '+', '+++', '−', '“Highly established protocols”'],
  ['zebrafish', '10 million', '++', '+++', '++', '“transparent in the embryonic and larval stages”'],
]} />

<ModelsFigure />

<Prose>So the question decides the model, and the drawing pairs each one with its question. If you want the whole wiring of a reflex, the worm or the fly gives it. If you want to switch one type of cell on and off, the mouse has the tools. If you want to watch a whole brain at work, the larval zebrafish is transparent. If you want skilled arm movement close to ours, the macaque. If you want human cells, tissue removed in surgery can be kept alive in a dish for a while. And if you want a delay or a perception, people can often simply be measured. A matrix like this says what you can <em>ask</em>. It does not say whether the answer carries to a person. For that we need numbers measured in many species, and the plainest such number is a reflex time.</Prose>

<Prose>Choosing a model is also an ethical choice. The United Kingdom’s national organisation for the 3Rs states three principles: <strong>replacement</strong>, “avoiding or replacing the use of animals”; <strong>reduction</strong>, “minimising the number of animals used”; and <strong>refinement</strong>, “minimising the pain, suffering, distress or lasting harm” <Src id="nc3rs">NC3Rs, the 3Rs page, read 27 December 2026, which also gives updated wordings</Src>. A question that can be answered by measuring people, by tissue in a dish, or by fewer animals of a better-chosen species should be answered that way. The rules and their reasoning are the subject of <a href={responsible}>Responsible Animal, Human-Tissue and Preclinical Neural Research</a>; this page uses only the three words.</Prose>

<H2>{"2. One reflex, many sizes: what is set by size"}</H2>

<Prose>More and Donelan (2018) asked how the fastest reflex of a leg, the stretch reflex of a calf muscle, scales with body size across land mammals from shrews to elephants. They split it into six parts, from the stretch to the muscle’s peak force, and gave each part as <em>a</em> × <em>M</em><sup><em>b</em></sup> milliseconds, with <em>M</em> the body mass in kilograms <Src id="more">More and Donelan 2018, Table 1, read on the page image</Src>. Three parts they treated, in their word “preliminarily”, as the same at every size: sensing 0.6 ms, the synapse in the spinal cord 0.7 ms and the junction between nerve and muscle 0.9 ms. Three grow with size: nerve conduction 5.3 <em>M</em><sup>0.30</sup>, the muscle’s electromechanical delay 4.3 <em>M</em><sup>0.21</sup>, and force generation 17.6 <em>M</em><sup>0.20</sup>.</Prose>

<ReflexLoopFigure />

<Prose>Follow the numbers in the drawing: the stretch is sensed in the spindle (1), the signal runs up the sensory fibre (2), crosses one synapse in the spinal cord (3), runs back down the motor axon (2 again), crosses the junction (4), and the muscle takes time to start (5) and to build its force (6). The table under the loop gives each part at the two sizes of this lesson; parts 2, 5 and 6 are the ones that grow.</Prose>

<Prose>Why does nerve conduction grow? The authors had found in a previous study that the speed of the fastest nerve fibres “remains nearly constant across the full size range” of land mammals, so the time grows with the length of the fibre, and a larger animal has longer legs <Src id="more">More and Donelan 2018, on their 2010 work</Src>. Speed in a fibre is set by its diameter and its myelin, the subject of <a href={cells}>Neural Cell Biology</a>. Summed, their rules give a shrew-sized mammal of 5 g a reflex of {d1(SHREW.total)} ms and an elephant-sized one of 5000 kg {d1(ELE.total)} ms [ours, on their table]; their own words are “just 10 ms” and “about 180 ms”.</Prose>

<Prose>The lab below sums the six parts at any body mass. The mouse-sized bar stays fixed; the slider moves the other.</Prose>

<ReflexLab />

<Prose>Now the device. It senses the stumble itself and stimulates the motor nerve close to the muscle. That replaces sensing, the nerve conduction and the synapse, but the signal must still cross the junction, and the muscle must still turn it into force. <strong>So the device does not race the whole reflex; it races the parts it replaces.</strong> We assume here that the stimulation is close enough to the muscle for the remaining length of nerve to be negligible, and say so. Those three parts take {d2(MOUSE.replaced)} ms at 25 g and {d2(BIG.replaced)} ms at 70 kg [ours, on their table]: a factor of <strong>{d2(delays.carry.replaced_factor)}</strong>, larger than the whole reflex’s {d2(MOUSE.total)} to {d2(BIG.total)} ms, a factor of {d2(delays.carry.total_factor)}, because the replaced parts hold most of the nerve, which grows fastest. Carry the mouse’s number without change, and a device for a 70 kg mammal would be built about {d1(delays.carry.replaced_factor)} times faster than it needs to be, which wastes effort, but would not be too slow. Carry it the other way, from a large animal to a small one, and it would be too slow.</Prose>

<Prose>Their data are land mammals, and humans are not among them; a person is a two-legged 70 kg primate, not a 70 kg mammal of their fit. So {d1(BIG.total)} ms is a figure for a 70 kg mammal by their rules, not for a person. The simple rival is right here as well: <strong>the hand rule</strong>. If speed is constant and shape is kept, the length of a leg grows as the cube root of mass, so the nerve part should grow as <em>M</em><sup>1/3</sup>. From the mouse-sized {d2(NH.mouse)} ms that gives {d2(NH.hand_rule_70)} ms at 70 kg, against {d2(NH.fitted_70)} ms by their fitted exponent of 0.30 [ours]. A rule from one line of physics, with no data from large animals, is off by a factor of {d2(NH.hand_rule_70 / NH.fitted_70)}; the fitted exponent is what the data from large animals buy.</Prose>

<Prose>One more thing the table shows. Their single line for the whole reflex, 31.0 <em>M</em><sup>0.21</sup>, gives {d2(SHREW.fit)} ms at 5 g and {d2(ELE.fit)} ms at 5000 kg, where the six parts sum to {d2(SHREW.total)} and {d2(ELE.total)} ms [ours]. A sum of a constant and power laws is not one straight line on log-log paper, so carrying each part by its own rule is more faithful than carrying the total. Size was enough here because nerve speed is about the same in mice and elephants. The next case shows two groups of species that follow two different rules.</Prose>

<H2>{"3. Same size, different rule: what is set by lineage"}</H2>

<Prose>The counts above, and the rules below, come from one method: a brain is dissolved into a liquid of cell nuclei and drops of it are counted.</Prose>

<FractionatorFigure />

<Prose>Follow the four steps. The brain (1) is first fixed, which hardens each cell’s nucleus. It is ground in a glass homogenizer (2) in a solution with a detergent, which dissolves the cell membranes and leaves the nuclei whole, one per cell. The nuclei float in a suspension (3) that is stirred until a drop holds the same share of them as the whole. Drops go onto a ruled counting chamber under a microscope (4): a dye that binds DNA marks every nucleus, which counts the cells, and an antibody against a protein found in neurons’ nuclei, NeuN, marks the neurons. In four adult rats this gave 331.65 million cells, of which 60.31% were neurons: 200.13 million <Src id="hhlent">Herculano-Houzel and Lent 2005, Table 1</Src>. The method makes no assumption about how cells are packed in the tissue, which is why it can compare a mouse with an elephant.</Prose>

<Prose>Herculano-Houzel (2009) counted neurons this way across rodents and primates. Her summary: “a 10-fold increase in the number of neurons in a rodent brain results in a 35-fold larger brain”, while in primates it results “in an increase in brain size of only 11-fold”. So brain mass grows as neurons to the power log<sub>10</sub> 35 = {d3(N.rodent_exponent)} in rodents and log<sub>10</sub> 11 = {d3(N.primate_exponent)} in primates [ours, from her fold changes]. Carried to the human count, the rodent rule gives a brain that “would be predicted to weigh overwhelming 35 kg” <Src id="hh2009">Herculano-Houzel 2009</Src>. The human brain weighs about 1.5 kg, as the primate rule says it should.</Prose>

<NeuronRulesFigure />

<Prose>Run the rodent rule backwards from her 35 kg point, assuming it is one straight line on log-log paper: a 1.5 kg brain would hold {d1(N.rodent_rule_neurons_at_1_5_kg / 1e9)} billion neurons, where the human brain holds 86 billion [ours]. Two of her pairs make the same point at similar brain size: owl monkeys hold 1,468 million neurons and agoutis, a rodent, 857 million; capuchin monkeys 3.7 billion and capybaras 1.6 billion <Src id="hh2009">Herculano-Houzel 2009</Src>. A rule fitted on mice and rats and carried to a person would be wrong by a factor of several here, and no amount of rodent data would show it.</Prose>

<Prose>Lineage can also hide a difference of mechanism behind a likeness of behaviour. Grid cells, which fire at the corners of a lattice as an animal moves, were thought from work in rats to need a brain rhythm called theta. A review quotes the finding that “grid cells are formed in the entorhinal cortex of bats in the absence of theta oscillations” <Src id="keifer">as quoted by Keifer and Summers 2016</Src>. Similar cells, different mechanism: a likeness of what is seen does not prove a likeness of how it is made. The same review counts how narrow the field’s choice has been: “In 1970, 27% of published articles on the nervous system used rodent animal models and rose to 41% in the 1990s”, and in 2015 it was 32% <Src id="keifer">Keifer and Summers 2016</Src>.</Prose>

<Prose>So a number has a kind, and the kind decides how it carries. But nobody hands you the kind. You see a few species’ values, each with its own quirks, measured with some scatter. How badly can that go, and which species should you measure? That is a question a small simulation can answer.</Prose>

<H2>{"4. The bench of species"}</H2>

<Prose>On our bench every quantity is made up [ours]. Seven species carry body masses we chose as typical adults: mouse {settings.species.mouse[0]} kg, rat {settings.species.rat[0]} kg, marmoset {settings.species.marmoset[0]} kg, cat {settings.species.cat[0]} kg, macaque {settings.species.macaque[0]} kg, dog {settings.species.dog[0]} kg and the target, a 70 kg primate we call the person [choice]. For each quantity, the logarithm of its value is a straight line in the logarithm of body mass, plus a step for primates if the quantity is set by lineage, plus each species’ own departure from any rule:</Prose>

<Equation>{"\\log_{10} y = a + b\\,\\log_{10} M + \\delta\\,[\\text{primate}] + \\varepsilon_{\\text{species}}"}</Equation>

<Prose>A quantity <strong>the same everywhere</strong> has <em>b</em> = 0 and no step. One <strong>set by size</strong> has an exponent <em>b</em> drawn between 0.15 and 0.35. One <strong>set by lineage</strong> has that and a primate step δ of 0.2 to 0.5 in log<sub>10</sub>, up or down: a factor of 1.6 to 3.2. Each species’ own departure ε has a spread ζ (zeta) of 0.02, 0.05, 0.10 or 0.15 in log<sub>10</sub>, which is a factor of about 1.05 to 1.41. A measurement is the mean of {settings.readings} readings, each scattered by {settings.sigma} in log<sub>10</sub> [all choice]. Every rule is scored by how far its value for the person is from the person’s true value, as a <strong>factor off</strong>: ×1.25 means 25 % too high or 20 % too low. The tables give the median over {settings.perKind} quantities of each kind, averaged over {settings.worlds} final worlds (seeds {settings.seeds[0]} to {settings.seeds[1]}) that were opened only after the rules for judging them were written down.</Prose>

<Prose>The rules an engineer might use are these. <strong>Carry the mouse number.</strong> Carry the number of the measured species <strong>nearest in size</strong> to the person, or of the <strong>nearest relative</strong> (the closest primate measured). <strong>Fixed exponent:</strong> the nearest species in size, scaled by the mass ratio to the power 0.25, a textbook-style exponent [choice]; it is the average exponent of our bench, which favours this rule, and it knows nothing of the primate step. <strong>Average</strong>: the mean of the measured species, no slope. <strong>One line</strong> through the measured species, fitted by least squares as in <a href={regression}>Linear & Logistic Regression</a>, and the same <strong>line with a primate step</strong>, which needs two non-primates and one primate. Two more rows are not rivals: <strong>measure the person</strong>, with the same {settings.readings} readings, and <strong>the rule-perfect limit</strong>, which reads the made-up rule itself and misses only the person’s own departure.</Prose>

<Prose>Try the bench yourself before the tables. Which rule wins depends on the kind; watch how far the line through mouse and rat swings at the person, and what the primate step does to a quantity set by lineage.</Prose>

<BenchLab />

<Table caption={`Median factor off at the 70 kg primate, ζ = 0.05, species measured: mouse, dog and macaque unless the row says otherwise [ours; ${settings.worlds} final worlds]`} headings={['rule', 'the same everywhere', 'set by size', 'set by lineage']} rows={kindRows(0.05)} />

<Prose>Read the table by kind. For a quantity <strong>the same everywhere</strong>, everything is close, and carrying the mouse number ({tb(0.05, 'same', 'carry the mouse number')}) is as good as one line ({tb(0.05, 'same', a(DDM, 'one line'))}) and the plain average a little better ({tb(0.05, 'same', a(DDM, 'average'))}); the fixed exponent is wrong ({tb(0.05, 'same', a(DDM, 'fixed exponent 0.25'))}), because it scales what does not scale. For a quantity <strong>set by size</strong>, carrying the mouse number is off by {tb(0.05, 'size', 'carry the mouse number')}, the macaque’s number by {tb(0.05, 'size', a(DDM, 'nearest relative'))}, the dog’s by {tb(0.05, 'size', a(DDM, 'nearest in size'))}; the fixed exponent from the dog ({tb(0.05, 'size', a(DDM, 'fixed exponent 0.25'))}) is close to one line ({tb(0.05, 'size', a(DDM, 'one line'))}). For a quantity <strong>set by lineage</strong>, every rule that ignores primates misses the step: one line {tb(0.05, 'lineage', a(DDM, 'one line'))}, the dog {tb(0.05, 'lineage', a(DDM, 'nearest in size'))}. The line with a primate step gets {tb(0.05, 'lineage', a(DDM, 'line + primate step'))}, and so, nearly, does the fixed exponent carried from the macaque ({tb(0.05, 'lineage', a(MM, 'fixed exponent 0.25'))}), because the macaque already carries the step.</Prose>

<Prose>Before the final worlds were opened we wrote down what would count. <strong>Line one:</strong> on the lineage kind at ζ = 0.05, the line with a primate step through mouse, dog and macaque beats the nearest relative, the nearest in size, one line through mouse and macaque, and one line through all three, each by a paired 95 % t interval lying below zero (an interval over the {settings.worlds} worlds of the difference in log<sub>10</sub>, explained in <a href={intervals}>Hypothesis Testing & Confidence Intervals</a>). It held: against one line through all three the difference is {iv(S1[a(DDM, 'one line')])}, and against one line through mouse and macaque {iv(S1[a(MM, 'one line')])}. Against the fixed exponent from the macaque, which we only reported, the difference is {iv(S1[a(MM, 'fixed exponent 0.25')])} in log<sub>10</sub>: the step’s error is smaller, settled, and small.</Prose>

<Prose>How much the primate step is worth depends on how much each species departs from any rule. Here are the main rules for the lineage kind at every ζ, with the rule-perfect limit beside them.</Prose>

<Table caption="Set by lineage: median factor off at the 70 kg primate as each species’ own departure ζ grows [ours]" headings={['rule', ...ZS.map(z => `ζ = ${z}`)]} rows={[
  ['nearest relative (macaque)', a(DDM, 'nearest relative')], ['fixed exponent 0.25, from the macaque', a(MM, 'fixed exponent 0.25')], ['one line, mouse + dog + macaque', a(DDM, 'one line')], ['line + primate step, mouse + dog + macaque', a(DDM, 'line + primate step')], ['line + primate step, adding a marmoset', a(M4, 'line + primate step')], ['the rule-perfect limit', 'the rule-perfect limit'],
].map(([name, arm]) => [name, ...ZS.map(z => tb(z, 'lineage', arm))])} />

<Prose><strong>Line four</strong> asked that the step beat one line on the lineage kind at ζ = 0.02 and 0.05. It did at every ζ, though by less as ζ grows: {iv(S4.lineage['0.02'])} at ζ = 0.02 and {iv(S4.lineage['0.15'])} at 0.15. The step is not free: on the other two kinds, where there is no step to find, it costs a little at every ζ, between {minus(stepCost.lo)} and {minus(stepCost.hi)} in log<sub>10</sub>, all with intervals above zero. Adding a marmoset helps the step only slightly ({tb(0.05, 'lineage', a(M4, 'line + primate step'))} against {tb(0.05, 'lineage', a(DDM, 'line + primate step'))} at ζ = 0.05; the difference {iv(after.marmoset['0.05'])}, compared after the finals). As ζ grows, every rule approaches the limit, which no animal rule can pass: {d2(floor['0.02'])} at ζ = 0.02 and {d2(floor['0.15'])} at 0.15.</Prose>

<Prose><strong>Where the step stops paying against the simple rival.</strong> Compared after the finals, with no line drawn beforehand: the line with a primate step beats the fixed exponent carried from the macaque at ζ = 0.02 and 0.05 on both kinds, but at ζ = 0.10 and 0.15 the two are <strong>not settled</strong> either way. On the lineage kind the differences are {iv(SH('lineage', '0.1'))} at 0.10 and {iv(SH('lineage', '0.15'))} at 0.15; on the size kind {iv(SH('size', '0.1'))} and {iv(SH('size', '0.15'))}. Where each species scatters by 0.10 in log<sub>10</sub> or more around any rule, three species and a fitted step buy no settled gain over one relative and a textbook exponent.</Prose>

<H2>{"5. Why two rodents are not two points of evidence: the lever arm"}</H2>

<Prose>The worst design on the bench was the convenient one. Mouse and rat are both cheap and well understood, so it is tempting to fit a line through them and read off the person. Here is what that does, for thirty made-up quantities set by size, each drawn as the fitted line divided by the true rule: a perfect line would lie on 1.</Prose>

<FanFigure />

<Prose>Both lines pass close to the species they were fitted to; they part at the person. Through mouse and rat the middle line misses there by a factor of {d2(fanMedian('mouse+rat'))}; through mouse and dog by {d2(fanMedian('mouse+dog'))} [ours, on these thirty]. The reason is plain geometry. A line through two points that lie close together has a poorly known slope, and the error in the slope is multiplied by how far you carry it. For a straight line fitted by least squares (see <a href={regression}>Linear & Logistic Regression</a>), the error at the person is the error of one species multiplied by the square root of the <strong>lever arm</strong>:</Prose>

<Equation>{"\\text{lever arm} = \\frac{1}{n} + \\frac{(x_{\\text{person}} - \\bar{x})^2}{\\sum_i (x_i - \\bar{x})^2}, \\qquad x = \\log_{10} M"}</Equation>

<Prose>with <em>n</em> the number of species measured and <em>x̄</em> their mean. The person’s own departure is added on top. For our masses the lever arm is {d2(lever[MR])} for mouse and rat, {d2(lever[MM])} for mouse and macaque, {d2(lever[MD])} for mouse and dog, and {d2(lever[DDM])} for mouse, dog and macaque [ours]. The masses are our choices, and the lever arm moves with them: a dog of 10 kg gives {d2(lever.dog10)}, one of 40 kg gives {d2(lever.dog40)}. What matters is how widely the species spread on a logarithmic scale of size, and how far beyond them the target lies.</Prose>

<Table caption="One line through two species, set by size: median factor off at the 70 kg primate [ours]" headings={['rule', ...ZS.map(z => `ζ = ${z}`)]} rows={[
  ['one line, mouse + rat', 'size', a(MR, 'one line')], ['carry the rat (nearest in size)', 'size', a(MR, 'nearest in size')], ['fixed exponent 0.25, from the rat', 'size', a(MR, 'fixed exponent 0.25')], ['one line, mouse + dog', 'size', a(MD, 'one line')],
].map(([name, kind, arm]) => [name, ...ZS.map(z => tb(z, kind, arm))])} />

<Prose><strong>Line two</strong> held at every ζ. On the size kind, the line through mouse and rat is worse than the line through mouse and dog (at ζ = 0.15 by {iv(S2['0.15'].ratMinusDog)} in log<sub>10</sub>) and still better than carrying the rat’s number, which ignores size altogether (by {iv(S2['0.15'].ratMinusCarryRat)}). On the same-everywhere kind it is worse than carrying the mouse’s number at every ζ from 0.05 ({iv(S2['0.05'].sameRatMinusMouse)} at 0.05), because there it invents a slope from noise. The fixed exponent from the rat, which uses no slope from the data at all, beats the fitted line on the size kind at every ζ from 0.05 ({iv(after.ratHandMinusLine['0.05'])} at 0.05) and loses at 0.02 ({iv(after.ratHandMinusLine['0.02'])}), compared after the finals.</Prose>

<Prose>A plain middle between the line and the average was also tried, chosen before the finals: the same line with its slope shrunk by a factor <em>c</em> from {settings.shrinkList.join(', ')}, chosen per design and ζ on five separate worlds (seeds {settings.validationSeeds[0]} to {settings.validationSeeds[1]}) by the median error over the three kinds mixed equally, which is a choice of ours. It chose <em>c</em> = 1, the plain line, for every design at ζ = 0.02; for mouse and rat it chose <em>c</em> = {shrink['0.05'][MR]} at ζ = 0.05 and 0.10 and {shrink['0.15'][MR]} at 0.15; and at ζ = 0.15 it also shrank mouse and dog and mouse and macaque (<em>c</em> = {shrink['0.15'][MD]} each), while the three-species designs kept <em>c</em> = 1 throughout. For mouse and rat it helped on the same-everywhere kind at every ζ where it shrank (×{tb(0.15, 'same', a(MR, 'shrunk line'))} against ×{tb(0.15, 'same', a(MR, 'one line'))} at ζ = 0.15). On the size kind it hurt at ζ = 0.05 (×{tb(0.05, 'size', a(MR, 'shrunk line'))} against ×{tb(0.05, 'size', a(MR, 'one line'))}) and helped at 0.10 (×{tb(0.1, 'size', a(MR, 'shrunk line'))} against ×{tb(0.1, 'size', a(MR, 'one line'))}) and 0.15 (×{tb(0.15, 'size', a(MR, 'shrunk line'))} against ×{tb(0.15, 'size', a(MR, 'one line'))}). These comparisons carry no interval. Shrinking repairs a bad design only partly; choosing species that spread is the repair.</Prose>

<div className="ncomp-branch">
<p className="ncomp-branch-head">Deeper: where the formula comes from, and the test of it. A first reading can skip to section 6.</p>
<Prose>Let species <em>i</em> have <em>x</em><sub>i</sub> = log<sub>10</sub> of its mass and a measured value <em>y</em><sub>i</sub> = <em>a</em> + <em>b x</em><sub>i</sub> + ε<sub>i</sub> + <em>e</em><sub>i</sub>, where ε<sub>i</sub> has spread ζ and the reading error <em>e</em><sub>i</sub> has spread σ/√<em>k</em> for <em>k</em> readings, all independent. The least-squares line predicts the person as <em>â</em> + <em>b̂ x</em><sub>person</sub>; the person’s true value is <em>a</em> + <em>b x</em><sub>person</sub> + ε<sub>person</sub>. The prediction’s error has variance</Prose>
<Equation>{"\\operatorname{Var} = (\\zeta^2 + \\sigma^2/k)\\cdot\\text{lever arm} + \\zeta^2"}</Equation>
<Prose>and the median of the absolute error of a normal variable is 0.6745 times its standard deviation. We wrote down beforehand (line three) that this must match the simulation to within 5 % of the error in log<sub>10</sub> for three designs and every ζ, and for the corrected dish of section 6. The largest mismatch was {(100 * worstFormula).toFixed(1)} % (for example mouse and rat at ζ = 0.05: formula {d3(formula[MR]['0.05'].formula)}, simulation {d3(formula[MR]['0.05'].simulated)}, {pctOff(formula[MR]['0.05'].simulated, formula[MR]['0.05'].formula)}). Two conditions sit inside it. The rule must have the right form, a straight line on log-log paper. And the species’ departures must be independent of each other, which real species are not: related species share their departures through shared ancestry, so <em>n</em> related species carry less information than <em>n</em> independent ones. Methods that allow for this exist and are not taught here.</Prose>
<Prose>The same arithmetic explains the confounding of size and lineage. A line through the mouse and the macaque runs to the person with the primate step folded into its slope, so it carries only a share (<em>x</em><sub>person</sub> − <em>x</em><sub>macaque</sub>)/(<em>x</em><sub>macaque</sub> − <em>x</em><sub>mouse</sub>) of the step too much or too little: {d3((Math.log10(70) - Math.log10(7)) / (Math.log10(7) - Math.log10(0.025)))} of δ at our masses [ours]. That is why one line through mouse and macaque misses by {tb(0.05, 'lineage', a(MM, 'one line'))} on the lineage kind at ζ = 0.05.</Prose>
<p className="ncomp-branch-end">End of the deeper part.</p>
</div>

<H2>{"6. Dish, animal, person: the preparation shift"}</H2>

<Prose>Measuring people is not always possible, but human tissue is sometimes available: pieces of cortex removed in surgery can be kept alive in a dish for hours. Such tissue carries the person’s own departure from every animal rule, which no animal can. It brings another problem: a dish is not a body. Temperature, the missing blood supply and the cut itself can shift what is measured. Call that the <strong>preparation shift</strong>. Where the same quantity can be measured in an animal both in its body and in a dish, the animal’s shift can be subtracted from the human dish value.</Prose>

<DishBodyFigure />

<Prose>The second drawing puts the same four places on one scale: the mouse’s body and dish on the left, the person’s dish and the estimate made from it on the right, beside the person’s true value.</Prose>

<ChainFigure />

<Prose>The drawing uses example values [choice]; the bench uses its own. There the dish shifts every value by 0.1 to 0.4 in log<sub>10</sub>, up or down, plus a part that differs between species with spread ζ<sub>prep</sub> [choice]. The raw human dish value is then off by ×{d2(dish['0.05']['human tissue in a dish'])}, which is no finding: it is the middle of the shift we chose. Corrected by the mouse’s shift it is off by ×{d2(dish['0.02']['dish, shift from mouse'])} at ζ<sub>prep</sub> = 0.02 and ×{d2(dish['0.05']['dish, shift from mouse'])} at 0.05 [ours], whatever the kind of quantity. The formula of the deeper part of section 5, with three readings and two species’ parts of the shift, gives the same ({d3(dishFormula['0.05'].formula)} against {d3(dishFormula['0.05'].simulated)} in log<sub>10</sub> at 0.05). The condition is the whole argument: <strong>the corrected dish is only as good as the claim that the mouse and the person share the shift.</strong> That claim can itself be tested, in a second species whose dish and body can both be measured.</Prose>

<Prose>Population and preparation shape animal results in ways that are not about species at all. A review of animal models of stroke lists several <Src id="vdworp">van der Worp et al. 2010</Src>: “animals used in stroke models were almost invariably young”; “only about 10% of focal ischaemia studies have used animals with hypertension”; “the median time between the onset of ischaemia and start of treatment in the animal studies was just 10 minutes”; “female animals were highly underrepresented”; and “functional outcome is the primary measure of efficacy, whereas animal studies usually rely on infarct volume”. Each is a difference between the animals tested and the people a treatment is for, and each would need its own measurement to carry across. What goes unpublished, and how a literature is pooled, is the subject of <a href={responsible}>Responsible Animal, Human-Tissue and Preclinical Neural Research</a>; how many animals an experiment needs, and what counts as one sample, belongs to <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a>.</Prose>

<H2>{"7. The answer: a translation argument, written as a chain"}</H2>

<Prose>The opening asked how fast a stumble-catching device must be in a 70 kg mammal, which numbers from the mouse carry and how. Written as a chain, each link with its kind, its rule and the measurement that would test it:</Prose>

<Table caption={<>The stumble-catching device, carried from a 25 g mammal to a 70 kg one <Src id="more">More and Donelan’s rules</Src>; ours: the arithmetic</>} headings={['number', 'kind', 'how it carries', 'at 25\u00a0g', 'at 70\u00a0kg', 'what would test it']} rows={[
  ['sensing and synapse (replaced)', 'the same everywhere (taken so “preliminarily”)', 'as it is', nbsp(d1(0.6 + 0.7), 'ms'), nbsp(d1(0.6 + 0.7), 'ms'), 'the same delays measured in a large animal'],
  ['nerve conduction (replaced)', 'set by size', `fitted exponent 0.30; the hand rule 1/3 gives ${nbsp(d1(NH.hand_rule_70), 'ms')}`, nbsp(d2(MOUSE.parts['nerve conduction']), 'ms'), nbsp(d2(BIG.parts['nerve conduction']), 'ms'), 'conduction timed in the target, as in people with surface electrodes'],
  ['what the device replaces', 'the sum of the two rows above', 'part by part', nbsp(d2(MOUSE.replaced), 'ms'), nbsp(d2(BIG.replaced), 'ms'), 'the device timed in the target'],
  ['nerve–muscle junction (not replaced)', 'the same everywhere (taken so “preliminarily”)', 'as it is', nbsp(d1(0.9), 'ms'), nbsp(d1(0.9), 'ms'), 'the same delay measured in a large animal'],
  ['what the device still waits for: junction and muscle', 'a sum of a constant and two size rules', 'part by part', nbsp(d2(MOUSE.inherited), 'ms'), nbsp(d2(BIG.inherited), 'ms'), 'not needed for the deadline: the reflex waits for it too'],
  ['the whole reflex', 'replaced plus still waits for', 'part by part; one line is only an approximation', nbsp(d2(MOUSE.total), 'ms'), nbsp(d2(BIG.total), 'ms'), 'not needed: the device races only the replaced parts'],
  ['anything about a person', 'unknown until measured', 'not by these rules: humans are not in the data', '—', '—', 'measure people'],
]} />

<Prose>And the general lesson, as the bench measured it. Each rival’s factor off at ζ = 0.05, by kind:</Prose>

<Table caption="What each way of carrying a number assumes, and what it scored on the bench at ζ = 0.05 [ours]" headings={['rule', 'what it assumes', 'the same everywhere', 'set by size', 'set by lineage']} rows={[
  ['carry the mouse number', 'nothing changes', tb(0.05, 'same', 'carry the mouse number'), tb(0.05, 'size', 'carry the mouse number'), tb(0.05, 'lineage', 'carry the mouse number')],
  ['nearest in size (dog)', 'size is all that matters, and close is close enough', tb(0.05, 'same', a(DDM, 'nearest in size')), tb(0.05, 'size', a(DDM, 'nearest in size')), tb(0.05, 'lineage', a(DDM, 'nearest in size'))],
  ['nearest relative (macaque)', 'kinship is all that matters', tb(0.05, 'same', a(DDM, 'nearest relative')), tb(0.05, 'size', a(DDM, 'nearest relative')), tb(0.05, 'lineage', a(DDM, 'nearest relative'))],
  ['fixed exponent 0.25, from the macaque', 'a known exponent, and a relative to start from', tb(0.05, 'same', a(MM, 'fixed exponent 0.25')), tb(0.05, 'size', a(MM, 'fixed exponent 0.25')), tb(0.05, 'lineage', a(MM, 'fixed exponent 0.25'))],
  ['average of mouse, dog and macaque, no slope', 'nothing scales', tb(0.05, 'same', a(DDM, 'average')), tb(0.05, 'size', a(DDM, 'average')), tb(0.05, 'lineage', a(DDM, 'average'))],
  ['one line, mouse + rat', 'the slope can be read from two close species', tb(0.05, 'same', a(MR, 'one line')), tb(0.05, 'size', a(MR, 'one line')), tb(0.05, 'lineage', a(MR, 'one line'))],
  ['line + primate step, mouse + dog + macaque', 'a slope, and one step for primates', tb(0.05, 'same', a(DDM, 'line + primate step')), tb(0.05, 'size', a(DDM, 'line + primate step')), tb(0.05, 'lineage', a(DDM, 'line + primate step'))],
  ['measure the person', 'that it can be done without harm', tb(0.05, 'same', 'measure the person'), tb(0.05, 'size', 'measure the person'), tb(0.05, 'lineage', 'measure the person')],
]} />

<Prose>No rule wins everywhere. The plain average is the best animal rule for a quantity that is the same everywhere, at every ζ (×{tb(0.02, 'same', a(DDM, 'average'))} to ×{tb(0.15, 'same', a(DDM, 'average'))}), and useless otherwise; carrying the mouse number is a little worse than the average there (×{tb(0.05, 'same', 'carry the mouse number')} against ×{tb(0.05, 'same', a(DDM, 'average'))} at ζ = 0.05) and as useless otherwise. The fixed exponent from a relative is close to the best rule for quantities set by size or lineage and wrong for one that does not scale. The line with a primate step is ahead of it at small scatter, and <strong>not settled against it</strong> at ζ = 0.10 and 0.15 on both kinds (section 4); it pays a small cost where there is no step, and needs species that spread in size and include a primate. <strong>Measuring the person</strong> needs no rule; on the bench it is off by ×{tb(0.05, 'size', 'measure the person')}, which is only the reading scatter we chose. We had expected it to beat every animal rule in every world, and wrote that down as a check. <strong>It did not</strong>: at ζ = 0.02, on the same-everywhere kind, the average of four species beat it in {c1Four.worlds} of {settings.worlds} worlds (×{d3(c1Four.factor)} against ×{d3(c1Four.person)}), and the average of three in {c1Three.worlds}. The averages of two species beat the person in only some worlds ({c1TwoText}), and one line through four species beat the person in 1 world on the size kind. When species depart from a common value by less than a measurement scatters, several species measured are better than one person measured once. <strong>This reason was worked out after the finals were seen</strong>, by the same arithmetic as the deeper part of section 5 (which treats the line, not the average): the average of <em>n</em> species has variance ζ² + (ζ² + σ²/<em>k</em>)/<em>n</em>, smaller than σ²/<em>k</em> once ζ is small enough. Above that, what is peculiar to the person can only be found in the person.</Prose>

<ChoiceFigure />

<Prose>The drawing puts the answer in the order an engineer meets it. Start at the top: the person. Only if people cannot be measured without harm does the dish come next, and only if neither works does an animal number get carried, sorted by its kind into the three rows below, each with the design the bench favoured for it. The stumble device lands in the bottom rows: its nerve delay is set by size, so it is carried by a rule from species that spread, part by part.</Prose>

<Prose>What the engineer does differently, then: asks first whether people can be measured; lists which parts of a quantity the device replaces and carries only those, part by part; picks species that spread in size and include a relative of the target, not the two that are cheapest; and writes each carried number with its kind, its rule and the measurement that would test it.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with NumPy and SciPy, in a few seconds. <code>delays.py</code> holds the arithmetic of sections 2, 3 and 7. <code>bench.py</code> is the simulation of sections 4 to 6; it writes the twenty final worlds to <code>results.json</code>, and <code>judge.py</code> reads them and prints the tables and the four lines written down before the worlds were opened. <code>draws.py</code> makes the example quantities of the bench lab and the lever-arm drawing. The <a href={files + 'README.md'}>README</a> lists every file and which numbers of this page it holds.</Prose>
<Program file="delays.py" />
<Program file="delays.stdout.txt" language="text" />
<Program file="bench.py" />
<Program file="judge.py" />
<Program file="finals.txt" language="text" />
<Program file="draws.py" />

<Prose>The judge prints “C1 … NO” among its checks: that is the failed expectation of section 7, printed as it came out.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>The first, second and fifth need a calculator; the third and fourth need a paragraph each.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. How sure is “about five times”?"}</H3>
<Prose>In More and Donelan’s Table 1 the coefficient of force generation, 17.6 ms, has a 95 % interval of “×/÷ 1.4”: it may be 1.4 times larger or smaller. Recompute the whole reflex at 25 g and at 70 kg with the coefficient at each end of that interval, keeping every other part as in section 2. Does the factor between the two sizes move much? Why, or why not?</Prose>
<details><summary>Hint</summary><Prose>Only one of the six parts changes, and it is the largest part at both sizes. Work out its share of the total at each size first.</Prose></details>
<details><summary>Solution</summary><Prose>With the coefficient at 17.6 ÷ 1.4 = 12.57 ms the totals are 11.95 and 61.06 ms, a factor of 5.11; at 17.6 × 1.4 = 24.64 ms they are 17.72 and 89.28 ms, a factor of 5.04. The totals move by about a quarter, the factor by less than one per cent. Force generation is the largest part at both sizes and grows with nearly the same exponent (0.20) as the whole (0.21), so scaling it changes both totals in almost the same proportion. An uncertain coefficient matters for the deadline itself, much less for the ratio.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A cat instead of a dog"}</H3>
<Prose>Using the body masses of section 4, work out the lever arm, to three decimals, for a design of mouse and cat. Then add one more species, the rat, the marmoset, the macaque or the dog. Which one lowers the lever arm most, and why that one?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 5 with logarithms to base 10 of the masses in kilograms, and the person at 70 kg.</Prose></details>
<details><summary>Solution</summary><Prose>Mouse and cat: 2.764. Adding the rat gives 2.612, the marmoset 2.568, the macaque 1.323 and the dog 0.940. The dog lowers it most because it is the heaviest: it both widens the spread of the species and moves their mean towards the person. The rat and the marmoset sit between mouse and cat and add almost nothing. If the quantity might be set by lineage, the macaque is the better buy even so, because no design without a primate can see the step.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A stimulation setting found in rats"}</H3>
<Prose>A team found the current at which stimulating a spinal nerve root of a rat makes a leg muscle twitch. They ask whether the same setting will work in a person. Choose two complementary models to study the question before any person is involved, and say what each adds. Give one welfare consideration, using the three principles named in section 1. Name one part of the result that would not transfer automatically, and say which kind of quantity it is.</Prose>
<details><summary>Hint</summary><Prose>Think about what the current has to cross to reach the fibres, whether that grows with size, and which measurements could be made without an animal at all.</Prose></details>
<details><summary>Solution</summary><Prose>One reasonable answer: a larger animal whose roots and surrounding tissue are closer in size to a person’s (a pig or a sheep), to separate what is set by size, and human tissue or a computer model of a human root built from measured anatomy, to see what a primate or a person adds without testing in a person. Welfare: replacement first (can a model of the root and its tissue, or tissue from surgery, answer part of it?), then reduction (fewer animals, by choosing species that spread in size rather than many rats), then refinement (anaesthesia and the least harmful procedure for whatever must be done in animals). What does not transfer automatically: the threshold current depends on the distance from the electrode to the fibres and on the thickness of the tissue around them, which grow with size, so it is set by size and needs a rule, not a copy. Any feeling of the stimulation is about a person and can only be measured in people. Other answers are possible; what makes one good is that each model is chosen for a stated kind of quantity.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Grid cells in bats"}</H3>
<Prose>Section 3 quoted the finding that bats form grid cells without the theta rhythm that work in rats had linked to them. Is the rhythm’s role then “set by lineage” in the sense of this page, or is something else going on? What measurement would tell a shared mechanism from a shared behaviour of cells?</Prose>
<details><summary>Hint</summary><Prose>The page’s three kinds are about how a number carries between species. Ask whether there is a number here, and whether the rats could have been wrong about their own mechanism.</Prose></details>
<details><summary>Solution</summary><Prose>It is not a number that scales, so none of the three kinds fits exactly; it is closer to “set by lineage” in that one group of species may build the same cells another way. But a second reading is open: the rhythm may never have been necessary, even in rats, and the bat shows that. A test that separates the two removes or blocks the rhythm in the rat itself and asks whether grid cells survive. If they survive, the mechanism was never the rhythm; if they fail in the rat and form in the bat, the two lineages differ. Similar cells alone settle neither.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. When is the dish good enough?"}</H3>
<Prose>On the bench, the line with a primate step through mouse, dog and macaque was off by ×{tb(0.05, 'lineage', a(DDM, 'line + primate step'))} on the lineage kind at ζ = 0.05. Up to what spread ζ<sub>prep</sub> of the species’ own parts of the preparation shift is the dish of human tissue, corrected by the mouse’s shift, at least as good?</Prose>
<details><summary>Hint</summary><Prose>The corrected dish has three readings, each with spread σ/√<em>k</em> = 0.1/√8, and two species’ parts of the shift. Write its variance, turn the factor into a standard deviation with the 0.6745 of section 5, and solve for ζ<sub>prep</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>The variance is 3σ²/<em>k</em> + 2ζ<sub>prep</sub>². A factor of 1.14 is log<sub>10</sub> 1.14 = 0.0569, so the standard deviation may be 0.0569 ÷ 0.6745 = 0.0844, a variance of 0.00712. Three readings take 3 × 0.00125 = 0.00375, leaving 0.00337 = 2ζ<sub>prep</sub>², so ζ<sub>prep</sub> may be up to about 0.0410. Above that, the shift varies too much between mouse and person, and three animal species do better.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>More and Donelan (2018), <a href="https://doi.org/10.1098/rspb.2018.0613">Scaling of sensorimotor delays in terrestrial mammals</a>. The whole reflex split by parts across six powers of ten in body mass, with the reasoning behind each exponent.</li>
<li>Herculano-Houzel (2009), <a href="https://www.frontiersin.org/articles/10.3389/neuro.09.031.2009/full">The human brain in numbers: a linearly scaled-up primate brain</a>. How neurons are counted, and why a human brain is a primate brain scaled up rather than a large rodent brain.</li>
<li>Keifer and Summers (2016), <a href="https://www.frontiersin.org/articles/10.3389/fnsys.2016.00069/full">Putting the “biology” back into “neurobiology”</a>. A short case for a wider choice of species.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 and 27 December 2026; Dorkenwald and colleagues (2024) and Herculano-Houzel and Lent (2005) on 29 and 30 December.</Prose>
<ul>
<li id="ref-more">More and Donelan (2018), <a href="https://doi.org/10.1098/rspb.2018.0613">Scaling of sensorimotor delays in terrestrial mammals</a>, <em>Proceedings of the Royal Society B</em> 285:20180613. Table 1, read on the page image: coefficients and exponents of the six component delays of the medial gastrocnemius stretch reflex in terrestrial mammals, and of their sum (31.0 <em>M</em><sup>0.21</sup>); running text for the shrew and elephant totals and for nearly constant conduction speed (their previous work). Read from the authors’ laboratory copy.</li>
<li id="ref-hh2009">Herculano-Houzel (2009), <a href="https://www.frontiersin.org/articles/10.3389/neuro.09.031.2009/full">The human brain in numbers: a linearly scaled-up primate brain</a>, <em>Frontiers in Human Neuroscience</em> 3:31. Running text: 86 billion neurons and 1.5 kg (adult male), the fold changes for rodents and primates, the 35 kg rodent brain, the owl monkey, agouti, capuchin and capybara counts. The paper prints no exponents; ours come from its fold changes.</li>
<li id="ref-hhlent">Herculano-Houzel and Lent (2005), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6725175/">Isotropic fractionator: a simple, rapid method for the quantification of total cell and neuron numbers in the brain</a>, <em>Journal of Neuroscience</em> 25:2518. Read on PubMed Central: the method (fixation, a glass homogenizer with detergent, DAPI counts in a counting chamber, NeuN for neurons) and Table 1 for adult rats (n = 4): 331.65 million cells, 60.31% NeuN-positive, 200.13 million neurons. The running text gives the neurons’ spread as ±21.17 million where Table 1 gives ±12.17, so no spread is printed here.</li>
<li id="ref-flywire">Dorkenwald and colleagues (2024), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11446842/">Neuronal wiring diagram of an adult brain</a>, <em>Nature</em> 634:124. Read on PubMed Central (the publisher’s page answered with a server error): one adult female fly brain, 139,255 neurons and 54.5 million chemical synapses between them.</li>
<li id="ref-haynes">Haynes, Ulland and Eliceiri (2022), <a href="https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2022.867010/full">A model of discovery: the role of imaging established and emerging non-mammalian models in neuroscience</a>, <em>Frontiers in Molecular Neuroscience</em> 15:867010. Running text for the worm, fly, zebrafish and mouse counts with the papers they cite; Table 1, read on the page image, for the macaque count and the scores of live imaging, genetics and regeneration.</li>
<li id="ref-wang">Wang, Liu, Yang and colleagues (2025), <a href="https://doi.org/10.7554/eLife.102309">Dimorphic neural network architecture prioritizes sexual-related behaviors in male <em>Caenorhabditis elegans</em></a>, <em>eLife</em> 14:RP102309. Introduction: 302 neurons in the hermaphrodite and 385 in the male, from Cook and colleagues (2019).</li>
<li id="ref-keifer">Keifer and Summers (2016), <a href="https://www.frontiersin.org/articles/10.3389/fnsys.2016.00069/full">Putting the “biology” back into “neurobiology”: the strength of diversity in animal model systems for neuroscience research</a>, <em>Frontiers in Systems Neuroscience</em> 10:69. The shares of rodent studies and the bat grid-cell finding as the review quotes it.</li>
<li id="ref-vdworp">van der Worp, Howells, Sena, Porritt, Rewell, O’Collins and Macleod (2010), <a href="https://journals.plos.org/plosmedicine/article?id=10.1371/journal.pmed.1000245">Can animal models of disease reliably inform human studies?</a>, <em>PLoS Medicine</em> 7:e1000245. The differences between animals tested and patients, quoted in section 6.</li>
<li id="ref-nc3rs">NC3Rs, <a href="https://nc3rs.org.uk/who-we-are/3rs">The 3Rs</a> (United Kingdom), with basic and updated definitions; the updated ones dated November 2026.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what a worm, a fly, a zebrafish, a mouse, a macaque and a dish of human tissue can each be asked, and why the choice is also an ethical one. You can sort a number into the three kinds and carry it by its kind: as it is, by a size rule (part by part for a sum), or with a step for a lineage. You can name the simple rivals with their scores at ζ = 0.05 on our bench: the plain average (the best animal rule for the same-everywhere kind, ×{tb(0.05, 'same', a(DDM, 'average'))}, and at ζ = 0.02 better than measuring the person), carrying the mouse number (×{tb(0.05, 'same', 'carry the mouse number')} for the same-everywhere kind, ×{tb(0.05, 'size', 'carry the mouse number')} off for size), the nearest in size and the nearest relative (each good only for its own kind), and the fixed exponent from a relative (×{tb(0.05, 'size', a(MM, 'fixed exponent 0.25'))} on size and ×{tb(0.05, 'lineage', a(MM, 'fixed exponent 0.25'))} on lineage, within a few hundredths of the line with a primate step, and not settled against it at ζ = 0.10 and 0.15); and measuring the person, which wins wherever species differ by more than a measurement scatters. You can compute a lever arm, and explain why a mouse and a rat are a poor pair for a large target. And you can write a translation argument as a chain whose links each name the measurement that would test them.</Prose>
<Prose>In one line: carry a number by its kind, choose species that can tell the kinds apart, and measure the target itself whenever that can be done without harm.</Prose>
<Prose>Lessons that continue from here: <a href={responsible}>Responsible Animal, Human-Tissue and Preclinical Neural Research</a> for the rules behind the three principles and for how a literature of animal results is pooled; <a href={primate}>Non-Human Primate Electrophysiology</a> and <a href={optogenetics}>Optogenetics, Chemogenetics and Cell-Type-Specific Perturbation</a> for what the macaque and the mouse are used to measure; <a href={organoids}>Neural Tissue Engineering, Organoids and Biohybrid Interfaces</a> for human tissue grown in a dish; <a href={connectomics}>Whole-Brain Emulation & Connectomics</a> for the wiring maps of the worm and the fly; and <a href={capstone}>Neural Engineering Capstone: Translation and Participatory Design Dossier</a>, where a translation argument is written in full. For what comes before: <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a>, <a href={senses}>Plasticity, Sensory Systems & Motor Systems</a> and <a href={repair}>Neural Development, Injury and Repair as Engineering Constraints</a>.</Prose>
</section>
</div>,
};
