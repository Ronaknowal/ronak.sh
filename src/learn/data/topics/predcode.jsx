import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { FerryFigure } from '../../components/lesson-labs/predcode-reading-flow/PcRigFigures.jsx';
import { ActionFigure, ChainCodeFigure, CircuitFigure, DesignsFigure, GenerativeFigure, HierarchyFigure, KalmanFigure, LadderFigure, MechanismsFigure, NetFigure, RetinaFigure, SynapseLearnFigure } from '../../components/lesson-labs/predcode-reading-flow/PcFigures.jsx';
import { ActionPathFigure, BoundFigure, LandscapeFigure, PosteriorFigure, RmseFigure, ShrinkFigure } from '../../components/lesson-labs/predcode-reading-flow/PcPlots.jsx';
import { DesignLab, HierarchyLab, OneCauseLab, SpreadLab } from '../../components/lesson-labs/predcode-reading-flow/PcLabs.jsx';
import { Table } from '../../components/lesson-labs/predcode-reading-flow/PcShared.jsx';
import { action, backprop, backpropCheck, chain, freeenergy, learning, onecause, residual, sequences } from '../predcode-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/predcode/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const bayes = topic('bayesian-inference-conjugate-priors'), vi = topic('variational-inference'), popdyn = topic('neural-population-dynamics-latent-state-models'),
  sest = topic('state-estimation-and-system-identification-for-neural-dynamics'), hebb = topic('hebbian-learning-synaptic-plasticity'),
  bioplaus = topic('biologically-plausible-learning-rules-feedback-alignment-equilibrium-propagation'), backpropTopic = topic('backpropagation-automatic-differentiation'),
  sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'), expdesign = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'),
  glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), rbm = topic('boltzmann-machines-restricted-boltzmann-machines-rbm'),
  contrastive = topic('contrastive-learning-simclr-moco-infonce-loss'), osc = topic('neural-oscillations-attention-in-the-brain'),
  memory = topic('computational-models-of-memory-working-episodic-semantic'), neuromorphic = topic('neuromorphic-computing'), plasticity = topic('plasticity-sensory-systems-motor-systems');

/* Every computed number is read from predcode-results.js and rounded once, here. */
const f = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−');
const sg = (v, d = 3) => (v >= 0.5 * 10 ** -d ? '+' : '') + f(v, d);
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const lo = (v, d = 2) => f(Math.floor(v * 10 ** d + 1e-9) / 10 ** d, d), hi = (v, d = 2) => f(Math.ceil(v * 10 ** d - 1e-9) / 10 ** d, d);
const sci = v => { const e = Math.floor(Math.log10(v)); return `${f(v / 10 ** e, 1)} × 10${String(e).replace('-', '⁻').split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789⁻'.indexOf(ch)] ?? ch).join('')}`; };
const count = (a, p) => a.filter(p).length;
const tci = v => { const n = v.length, m = v.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)), h = 2.093024 * sd / Math.sqrt(n); return [m, m - h, m + h]; };

/* one cause */
const OC = onecause, lev = v => OC.runs.filter(r => r.var_y === v);
const rm = (v, k) => median(lev(v).map(r => r.rmse[k]));
const sum = (v, k) => lev(v).reduce((s, r) => s + r[k], 0);
const totalCross = v => OC.n * lev(v).length;
const ex = v => OC.example.find(e => e.var_y === v);
const meanWins = OC.levels.map(v => count(lev(v), r => r.rmse.mean < r.rmse.mode));
/* chain */
const CH = chain.chains;
/* free energy */
const FE = freeenergy;
/* learning */
const SP = learning.spread, sp = s2 => SP.find(r => r.s2 === s2);
const allFinal = (s2, arm, key = '20000') => sp(s2)[key][arm].flat();
const spMed = (s2, arm, key = '20000') => median(sp(s2)[key][arm].map(r => r[1]));
const below = (s2, arm, x) => count(allFinal(s2, arm), v => v < x);
const roots = s2 => sp(s2).roots;
const W = learning.weight;
/* backprop */
const BP = (off, v = 1) => backprop.runs.filter(r => r.offset === off && r.var_out === v);
const BC = off => backpropCheck.runs.filter(r => r.offset === off);
/* action */
const AR = v => action.rows.find(r => r.var_chi === v);
/* residual */
const RC = (c, s, b) => residual.conditions.find(r => r.corr === c && r.sn === s && r.B === b);
const rmed = (c, s, b, k) => median(RC(c, s, b)[k]);
const r1 = count(RC(0.95, 0, 3).tuned.map((v, i) => v <= 0.5 * RC(0.95, 0, 3).raw[i]), x => x);
const r3 = count(RC(0.95, 2, 3).clean_air.map((v, i) => v > RC(0.95, 2, 3).raw[i]), x => x), r3m = count(RC(0.95, 2, 3).clean_air.map((v, i) => v > RC(0.95, 2, 3).mean[i]), x => x);
/* sequences */
const MD = sequences.models;
const adaptAll = key => MD.adaptation.contrasts[key].map(tci);
const distAll = key => MD.adaptation_by_distance.contrasts[key].map(tci);
const ctrAll = (m, key) => MD[m].contrasts[key].map(tci);
const aSet = (share, tau, cross) => MD.adaptation.settings.findIndex(([a, b, c]) => a === share && b === tau && c === cross);
const def = aSet(0.4, 3, 0.3), defLeak = sequences.leaks.indexOf(0.95);
const cDef = (m, key) => (m === 'adaptation' ? tci(MD.adaptation.contrasts[key][def]) : tci(MD[m].contrasts[key][defLeak]));

const lessonDefinition = {
  title: 'Predictive Coding & Free Energy Principle',
  readTime: '~70 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="pc-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Bayesian Inference & Conjugate Priors (a prior times a likelihood, and combining two noisy numbers by precision, its section 7), Variational Inference (an objective that bounds the evidence, its sections 2 and 3), Neural Population Dynamics & Latent-State Models (a hidden state that readings depend on). Hebbian Learning & Synaptic Plasticity is used for what a synapse can see, and State Estimation and System Identification for Neural Dynamics for one Kalman step; each is recalled where it is used.">Learn how a network of cells that send only what they did not expect can work out a hidden cause, learn its world and steer, using only signals each synapse can see; what the free energy is (a bound in nats, not heat); where local learning goes wrong; and which parts of the free-energy story are derivations, which are models that could be wrong, and which are a contested theory.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 and 10 to 12, and the answer in section 13. Section 9 (prediction errors and backprop) and the paragraphs marked “Deeper” can be skipped. Every number is marked by where it comes from: <strong>[source: …]</strong> for a paper we read, named at the mark with what part of it we read and linked to its entry under Technical references; <strong>[choice]</strong> for a number we picked; <strong>[ours]</strong> for our own arithmetic or simulation. We measured nothing: every trace on this page is a drawing or a simulation, and <strong>nothing here is a claim about any patient, device or person’s experience</strong>.</Prose>

<Prose>The eye does not send the brain its raw light levels. In the retina, cells with an antagonistic surround subtract “a weighted mean of the signals in neighbouring receptors” from the centre, so that “the entire dynamic range of the interneuron can be devoted to encoding a small range of intensities” (Srinivasan, Laughlin and Dubs 1982) <Src id="srinivasan">Srinivasan et al. 1982, abstract</Src>. That is predictive coding in its first sense: <strong>send what you did not expect</strong>. Rao and Ballard (1999) carried the idea into cortex: “feedback connections from a higher- to a lower-order visual cortical area carry predictions of lower-level neural activities, whereas the feedforward connections carry the residual errors” <Src id="rao">Rao and Ballard 1999, abstract</Src>. Friston (2005) went much further: perception and learning both minimise one quantity, “the free energy induced by a stimulus” <Src id="friston2005">Friston 2005, abstract</Src>; later the same quantity was said to account for “action, perception and learning” (Friston 2010) <Src id="friston2010">Friston 2010, abstract</Src>.</Prose>

<Prose><strong>The question.</strong> A cell that reports only what it did not expect: can a network of such cells work out a hidden cause, learn the rules of its world and steer, using only signals each synapse can see? And when someone says “the brain minimises free energy”, which part is a proven piece of mathematics, which part is a model that could be wrong, and which part is a contested theory?</Prose>

<Prose><strong>Plain rivals win where they can be afforded, and the page says so first.</strong> In our simulations the exact answer on a grid has a smaller error than the network’s answer at every noise level; the <strong>counted rule</strong> (store every reading, fit by maximum likelihood) learns what the network’s local rules get wrong; and a <strong>proportional controller</strong> ends at exactly where the network’s steering ends, and gets there faster. What predictive coding buys is a circuit that needs no normalising integral and no stored data, built from signals each synapse can see, and a message format (send the residual) that saves range.</Prose>

<Prose>In brief, from our simulations [ours]. Sending the residual through a channel of few levels cut the error to about a third when successive readings were well correlated and clean, and stopped paying when the readings were noisy. A network of prediction and error nodes settled exactly on the most probable cause, the <em>mode</em>, in every one of {(3 * totalCross(1)).toLocaleString('en-GB')} crossings, but the mode is not the mean, and the mean had the smaller error. Stacked linear levels gave the exact answer. The free energy is a bound in nats; the network minimises it only after throwing away an infinite constant, and that is where its local learning goes wrong: the rule for the plan’s spread fell to zero whenever the true spread was below three times the reading noise. Acting on the error is a proportional controller. And a larger response to a rare sound is predicted by plain adaptation as well as by prediction error; the published tests are mixed.</Prose>

<H2>{"1. The ferry crossing in fog"}</H2>

<Prose>One world carries the page. A small ferry crosses a harbour in fog. The drawing shows who is on board and what each of them does.</Prose>

<FerryFigure />

<Prose>Read the drawing from the left. The <strong>pier horn</strong>, the trumpet on its post above the piles, blasts every half minute; its loudness heard on deck falls with distance, as the square of it, and is 1 <strong>horn unit</strong> at 400 m [choice]. The <strong>lookout</strong>, standing at the bow nearest the pier, hears each blast, muffled by gusts: that is the reading <M>{"y"}</M>. The ferry’s distance from the pier is the hidden cause <M>{"\\chi"}</M>, in hundreds of metres; nobody sees it in fog. In the wheelhouse the <strong>mate</strong> keeps the running belief <M>{"\\hat\\chi"}</M>. The <strong>skipper</strong> holds the plan: where the ferry should be by now, <M>{"\\chi_p"}</M>, and how far the log usually drifts. The lookout calls back through a <strong>voice pipe</strong>, the dashed blue line along the deck, that carries only a few distinct levels over the engine’s noise. The <strong>helmsman</strong>, at the wheel behind them, steers against a <strong>cross-current</strong> (drawn under the hull; it flows across the course). On some days the <strong>breakwater horn</strong> blasts too. Every number about the harbour is invented.</Prose>

<Prose>The world stops in two places. A crew argues, knows the plan and chooses; nodes in a circuit only add, subtract and multiply what reaches them. And real distances in a harbour do not have bell-shaped priors; ours do, because that is what the models below assume.</Prose>

<H2>{"2. Send what you did not expect"}</H2>

<Prose>Start with the biology. A light receptor in the eye has a limited range of outputs, and the cells after it add noise of their own. The drawing is a schematic of a retina cut across, with a centre and a surround.</Prose>

<RetinaFigure />

<Prose>Read it from the top. Seven receptors catch light, which reaches them from below, through the other cells. A horizontal cell under them touches all seven and takes their weighted mean: neighbouring points of a natural scene are usually alike, so that mean is a <strong>prediction</strong> of the centre (amber). The bipolar cell under the centre receptor carries the centre minus the prediction (blue) to a ganglion cell, which sends only that on, a small number most of the time, so its whole range can be spent on small differences. Srinivasan and colleagues derived how wide and strong the surround should be from “statistical estimation theory”, and found that it should depend “strongly upon the signal: noise ratio”: “the inhibitory surround should become weaker and more diffuse at low intensities”, which they report for “the first-order interneurons of the fly’s compound eye” <Src id="srinivasan">Srinivasan et al. 1982, abstract</Src>. The bottom of the drawing shows that change. Retinal ganglion cells also re-tune their prediction “after a few seconds in a new environment” (Hosoya, Baccus and Meister 2005) <Src id="hosoya">Hosoya et al. 2005, abstract</Src>.</Prose>

<Prose>The engineering question is the voice pipe: a channel with a few levels over a fixed range. The drawing is the chain an engineer would build.</Prose>

<ChainCodeFigure />

<Prose>The sender subtracts a prediction made from the last reconstruction, sends the residual through the pipe, and the receiver adds the same prediction back. Both ends keep an identical copy of the predictor, fed by the same reconstruction, so they never drift apart. The pipe carries <M>{"2^B"}</M> levels between <M>{"-R"}</M> and <M>{"+R"}</M>; <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a> explains bits and levels. In our test the loudness wanders around 3 horn units with successive readings correlated .95 or .5, the lookout’s gusts add noise of SD 0, 0.5, 1 or 2, and every arm gets the same search for its range on separate tuning seeds [choice]. The prediction weight of the tuned arm is searched too; the clean-air arm keeps it equal to the correlation, the best weight when there are no gusts.</Prose>

<Table caption="Error of the reconstructed reading (RMS, horn units), median of 20 seeds, 20,000 readings each [ours]" headings={['correlation, gust SD, bits', 'send raw', 'subtract the mean', 'clean-air weight', 'tuned residual (its weight)', 'bits raw needs to match']} rows={[0.95, 0.5].flatMap(c => [0, 0.5, 1, 2].flatMap(s => [3, 5].map(b => [`${c}, ${s}, ${b}`, f(rmed(c, s, b, 'raw'), 3), f(rmed(c, s, b, 'mean'), 3), f(rmed(c, s, b, 'clean_air'), 3), `${f(rmed(c, s, b, 'tuned'), 3)} (${f(RC(c, s, b).w_tuned, 2)})`, RC(c, s, b).raw_bits_needed ?? 'more than 12'])))} />

<Prose>Three lines were fixed before the runs. <strong>R1</strong>: with correlation .95, no gusts and 3 bits, the tuned residual’s error is at most half of sending raw in all 20 seeds; it was {f(rmed(0.95, 0, 3, 'tuned'), 3)} against {f(rmed(0.95, 0, 3, 'raw'), 3)}, at most half in {r1} of 20: {r1 === 20 ? 'passed' : 'failed'}. <strong>R2</strong>: the tuned weight falls as the gusts grow, Srinivasan’s direction; at correlation .95 and 3 bits it went {[0, 0.5, 1, 2].map(s => f(RC(0.95, s, 3).w_tuned, 2)).join(', ')} (one weight per condition, chosen on the tuning seeds), and at .5: {[0, 0.5, 1, 2].map(s => f(RC(0.5, s, 3).w_tuned, 2)).join(', ')}: passed. <strong>R3</strong>: with gust SD 2 the clean-air weight is worse than sending raw in at least 18 of 20 seeds (correlation .95, 3 bits); it was worse in {r3} of 20: <strong>{r3 >= 18 ? 'passed' : 'failed'}</strong>. The reason is our raw arm, not the residual: the plan said its window’s range and offset would both be searched, but the program searched only the top of a window that starts at 0 (a slip found after the runs), so with strong gusts every reading below 0 is clipped and more bits never help (the last column says “more than 12”). The arm that subtracts the long-run mean is the raw arm with its window centred, and against it the clean-air weight is worse in {r3m} of 20 seeds ({f(rmed(0.95, 2, 3, 'clean_air'), 3)} against {f(rmed(0.95, 2, 3, 'mean'), 3)}), as R3 meant. So a prediction that is right for clean readings is wrong for noisy ones: the weight must follow the signal-to-noise ratio, as the fly’s surround does. And with correlation .5 there is little to predict: the tuned residual beat subtracting the mean by at most {f(Math.max(...[0, 0.5, 1, 2].map(s => 1 - rmed(0.5, s, 3, 'tuned') / rmed(0.5, s, 3, 'mean'))) * 100, 0)} % at 3 bits.</Prose>

<Prose>Residuals save range only when there is a prediction. In the harbour the thing worth predicting, the distance, is never heard directly. Where does a prediction come from when the cause is hidden?</Prose>

<H2>{"3. One hidden cause, one ambiguous reading"}</H2>

<Prose>Write down how a reading is made. The drawing is the model the crew carries in its head.</Prose>

<GenerativeFigure />

<Prose>The plan draws a distance from a bell curve, <M>{"\\chi \\sim \\mathcal N(\\chi_p, \\sigma^2_\\chi)"}</M>, here 400 m with variance 1 (hundreds of metres squared) [choice]. The loudness rule turns it into a predicted loudness <M>{"y_{pred}(\\chi) = k_{horn}/\\chi^2"}</M> with <M>{"k_{horn} = 16"}</M>, so 1 horn unit at 400 m. Gusts add noise of variance <M>{"\\sigma^2_y"}</M>. The arrows mean “generates”; working out the distance from a reading runs them backwards. <a href={bayes}>Bayesian Inference &amp; Conjugate Priors</a> teaches that step: the posterior is the prior times the likelihood, divided by the probability of the reading. Here is one crossing, computed on a fine grid: the lookout hears 16/9 horn units, the loudness the rule predicts at 300 m, with gust variance 0.2.</Prose>

<PosteriorFigure />

<Prose>The plan (amber) says 400 m. The reading (white) is lopsided: loudness falls steeply close to the pier and flatly far away, so a reading pins a short distance more tightly than a long one. Their product, the posterior, is lopsided too: its peak, the <strong>mode</strong>, is at {f(ex(0.2).mode, 3)}, and its <strong>mean</strong> is further out, at {f(ex(0.2).mean, 3)} (hundreds of metres) [ours]. A circuit cannot easily do this. The posterior is not a bell, so two numbers do not describe it; and dividing by the probability of the reading needs an integral over every distance.</Prose>

<Prose>A good guess without the integral would do. The integral only rescales the curve; it does not move its peak. So climb the curve without it.</Prose>

<H2>{"4. Settling on the best guess: prediction and error nodes"}</H2>

<Prose>The logarithm of the prior times the likelihood, the <strong>log joint</strong>, has the same peak as the posterior and needs no integral:</Prose>

<Equation>{"\\ln p(y,\\chi) = -\\frac{(\\chi-\\chi_p)^2}{2\\sigma^2_\\chi} - \\frac{(y-y_{pred}(\\chi))^2}{2\\sigma^2_y} + \\text{const}"}</Equation>

<Prose>Its slope in <M>{"\\chi"}</M> has two parts, each a difference divided by a variance. Give them names: the <strong>reading error</strong> <M>{"\\varepsilon_y"}</M> and the <strong>prior error</strong> <M>{"\\varepsilon_\\chi"}</M>. Dividing by a variance is multiplying by its inverse, the <strong>precision</strong>: an error counts more when its source is more reliable.</Prose>

<Equation>{"\\varepsilon_y = \\frac{y - y_{pred}(\\hat\\chi)}{\\sigma^2_y}, \\qquad \\varepsilon_\\chi = \\frac{\\hat\\chi - \\chi_p}{\\sigma^2_\\chi}"}</Equation>

<Equation>{"\\frac{d\\hat\\chi}{dt} = \\varepsilon_y\\, y_{pred}'(\\hat\\chi) - \\varepsilon_\\chi"}</Equation>

<Prose>The last equation climbs the log joint: the estimate <M>{"\\hat\\chi"}</M> moves in the direction its slope points. It is a <strong>derivation</strong>, true for any model of this form: Gaussian prior, Gaussian noise, a smooth loudness rule. The network that computes it is the one Oliviers, Bogacz and Meulemans (2024) write down in their equations 14 and 15 <Src id="oliviers">Oliviers et al. 2024, full text</Src>: a <strong>value node</strong> for the estimate and an <strong>error node</strong> for each difference. The drawing is that circuit for one cause.</Prose>

<CircuitFigure />

<Prose>Follow the wires by their signs. The error node <M>{"\\varepsilon_\\chi"}</M> at the top takes the estimate (+) and the plan (−), carried from a <strong>tonic unit</strong> of constant activity 1 through a wire of strength <M>{"\\chi_p"}</M>; it holds itself down with strength <M>{"\\sigma^2_\\chi"}</M>, and that self-inhibition is what divides its difference by the variance when it settles. The error node <M>{"\\varepsilon_y"}</M> at the bottom takes the reading (+) and the prediction <M>{"y_{pred}(\\hat\\chi)"}</M> sent down from the value node (−), and holds itself down with strength <M>{"\\sigma^2_y"}</M>. The value node in the middle is pushed down by <M>{"\\varepsilon_\\chi"}</M> and pushed by <M>{"\\varepsilon_y"}</M> through the slope of the loudness rule. Predictions travel on the amber wires, errors on the blue ones. Nothing in the drawing names a cell type: the circuit is a <strong>model</strong> of computation, not a map of tissue. Bogacz’s tutorial on this framework notes that networks with excitatory and inhibitory connections like this one “have oscillatory tendencies”, so they settle more slowly than a plain step down the slope would <Src id="bogacz">Bogacz 2017</Src>; section 5’s bound on the step size is about the same thing.</Prose>

<Prose>Here is the settle of the crossing above, as a walk downhill on minus the log joint, and as three traces against time.</Prose>

<LandscapeFigure />

<Prose>At the start the estimate is the plan, 4, and the reading error is large and positive: the horn is louder than expected, so the ferry must be closer. The estimate moves in; the prior error grows negative, pulling it back towards the plan. It stops where the two pulls balance, at {f(ex(0.2).settled, 3)}, the bottom of the landscape and the peak of the posterior: the mode. The program below does the same in plain Python, then the same crossing with SciPy, the ordinary library route.</Prose>

<Program file="pc_by_hand.py" />
<Program file="pc_by_hand.stdout.txt" language="text" />
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<Prose>SciPy’s minimiser finds the same mode as the network and the grid, and its integral gives the same evidence as the grid. A computer would use the library; the network is interesting because it reaches the same place with only local additions and multiplications. Try it: change how wide the plan is, how gusty it is and what the lookout hears.</Prose>

<OneCauseLab />

<Prose>Things to look for. With a narrow plan the estimate barely leaves 400 m. With calm air (small gust variance) it goes close to the distance read straight off the loudness rule. With a reading the plan did not expect, the posterior becomes lopsided and the mode and the mean part. The width bar around the mode is the <strong>Laplace width</strong>, the spread a bell centred on the mode with the same curvature would have; keep it in mind for section 8.</Prose>

<H2>{"5. Mode, not mean, and the time it takes"}</H2>

<Prose>How good is the settled mode, against the exact answer and against things you could do with no network at all? For each of three gust levels and 20 seeds we drew 1,000 crossings from the plan, made the readings, and compared five answers [ours]: the settled mode; the grid’s <strong>posterior mean</strong> (exact in one dimension, a limit rather than a rival, since it needs the integral); <strong>the prior alone</strong> (always say 400 m); <strong>invert the reading</strong> (the distance at which the rule predicts exactly the reading heard); and <strong>the straightened average</strong> (replace the loudness rule by its straight tangent at 400 m, read a distance off it and combine that with the plan by precision).</Prose>

<RmseFigure />

<Table caption="RMS error of each answer (hundreds of metres), median of 20 seeds × 1,000 crossings [ours]" headings={['gust variance', 'settled mode', 'grid mean (limit)', 'the prior alone', 'invert the reading', 'straightened average']} rows={OC.levels.map(v => [String(v), f(rm(v, 'mode'), 3), f(rm(v, 'mean'), 3), f(rm(v, 'prior'), 3), f(rm(v, 'invert'), 3), f(rm(v, 'straightened'), 3)])} />

<Prose>The mean had the smaller error in {meanWins.map((k, i) => `${k} of 20 seeds at ${OC.levels[i]}`).join(', ')}: on squared error the mean is the best possible answer, and the network does not report it. Against the rivals the mode did better at every level here; the straightened average comes closest when the gusts are strong ({f(rm(1, 'straightened'), 3)} against {f(rm(1, 'mode'), 3)} at variance 1) and is the worst of all in calm air ({f(rm(0.05, 'straightened'), 3)} at 0.05), where the tangent is a poor stand-in for a steep curve; inverting the reading is the opposite, good in calm air ({f(rm(0.05, 'invert'), 3)}) and poor in gusts. Line M1 asked that the settled value equal the grid’s mode within 0.001 in at least 99.5 % of crossings; it did in {OC.levels.map(v => `${sum(v, 'mode_match').toLocaleString('en-GB')} of ${totalCross(v).toLocaleString('en-GB')}`).join(', ')}: passed.</Prose>

<Prose><strong>How long does it take?</strong> The estimate settles at the rate set by the flattest direction of the landscape and may only step as far as the steepest direction allows. In a linear model the curvature of minus the log joint (its second derivative) is a fixed number per direction; a simple step of size <M>{"dt"}</M> converges if and only if <M>{"dt"}</M> is below 2 divided by the largest curvature, and the slowest error shrinks at the rate of the smallest. Near the pier the loudness rule bends sharply and the curvature grows, more so when the reading is precise. Our first version used a fixed step of 0.005 and it ran away: in a pilot at gust variance 0.05 its error was 13.1 hundred metres. The finals keep that arm and add a step cut to 0.5 divided by the local curvature where that is smaller. The fixed step ran away (ended more than 100 m from the mode) in {OC.levels.map(v => `${sum(v, 'fixed_runaway')} of ${totalCross(v).toLocaleString('en-GB')} crossings at ${v}`).join(', ')}; the bound cut the step at some point in {OC.levels.map(v => `${sum(v, 'bound_hit').toLocaleString('en-GB')} at ${v}`).join(', ')}. Halving the step changed no estimate by more than {sci(Math.max(...OC.runs.map(r => r.half_step_max_diff)))} hundred metres [ours]. A circuit made of real cells has no step size, but it has the same problem as speed: precise inputs make a network stiff, and a stiff network needs fast error nodes or it overshoots.</Prose>

<Prose>One level hears; the plan sits above it. What happens when levels are stacked?</Prose>

<H2>{"6. Stacking levels: predictions down, errors up"}</H2>

<Prose>Put the plan in a node of its own, let it predict the distance, and let the distance predict two lookouts’ readings. The drawing shows the wiring that results.</Prose>

<HierarchyFigure />

<Prose>Every level does the same thing: it sends a <strong>prediction</strong> down (amber) and receives the <strong>error</strong> between what arrived and what it predicted (blue); its value node moves by the error from below that it can explain, minus its own error from above. That is Rao and Ballard’s scheme. Trained on natural images, their network “developed simple-cell-like receptive fields”, and “a subset of neurons responsible for carrying the residual errors showed endstopping and other extra-classical receptive-field effects” <Src id="rao">Rao and Ballard 1999, abstract</Src>; we do not reproduce their image experiment. The column at the right is a <strong>model</strong>: Bastos and colleagues (2012) propose a “correspondence between the microcircuitry of the cortical column and the connectivity implied by predictive coding” <Src id="bastos">Bastos et al. 2012, abstract</Src>; it is proposed, not settled. The same review links the layers to rhythms: superficial layers, which send errors forward, synchronise mainly at gamma, and deep layers, which send predictions back, at alpha and beta <Src id="bastos">Bastos et al. 2012, full text</Src>, a proposal taken up in <a href={osc}>Neural Oscillations &amp; Attention in the Brain</a>. Friston’s own account of hierarchical models puts the same two populations in every level, state units that hold the expectations and error units that hold the precision-weighted prediction errors, and calls its assignment of them to superficial and deep pyramidal cells speculative <Src id="friston2008">Friston 2008, Fig. 8 and its caption</Src>.</Prose>

<Prose>The catalogue’s question for this page is the one in the lab: what changes when an unexpected observation arrives? Both lookouts call 600 and 640 m where the plan said 400. Move the time slider and change how much each level is trusted.</Prose>

<HierarchyLab />

<Prose>The errors appear at the bottom first, then the distance error rises as the distance node moves, then the plan’s error. As the network settles they shrink, but not to zero: at rest each error is exactly what the precision-weighted compromise leaves. With a very reliable plan the plan barely moves and the distance stays near 400; with unreliable lookouts the readings barely count.</Prose>

<Prose>When everything is linear and Gaussian, the settled network gives the exact answer [ours]. In 20 random chains (2 to 8 readings, variances between 0.25 and 4) the largest difference between the settled values and Gaussian conditioning was {sci(Math.max(...CH.map(r => r.max_err)))}; the free energy (section 7) never rose along the settle in {count(CH, r => r.F_never_rises)} of 20; and a step of 1.2 times the stability bound diverged in {count(CH, r => r.over_bound_diverged)} of 20. Lines H1 and H2: passed. One step of a Kalman filter is the same thing, drawn below.</Prose>

<KalmanFigure />

<Prose><a href={sest}>State Estimation and System Identification for Neural Dynamics</a> teaches the filter: predict, then correct by the innovation (State Estimation calls it the surprise: reading minus prediction) times a gain. Put the prediction in a prior node and the reading below it; the settled value node is the corrected state, the reading error is that innovation divided by its variance, and the gain is the share of the precisions. Over 20 random draws the settled two-level network and the filter’s step differed by at most {sci(Math.max(...chain.kalman.map(r => r.diff)))} (line H3, passed) [ours].</Prose>

<Prose>So far the network climbs a log joint. Why do papers call the quantity it descends a <em>free energy</em>?</Prose>

<H2>{"7. The free energy, without heat"}</H2>

<Prose><a href={vi}>Variational Inference</a> builds an objective without the evidence (its section 2). Take any distribution <M>{"q(\\chi)"}</M> over the hidden cause. The <strong>free energy</strong> 𝓕 of <M>{"q"}</M> is</Prose>

<Equation>{"\\mathcal F(q) = \\mathbb E_q[\\ln q(\\chi) - \\ln p(y,\\chi)]"}</Equation>

<Equation>{"\\mathcal F(q) = -\\ln p(y) + \\mathrm{KL}\\big(q\\,\\|\\,p(\\chi\\mid y)\\big) \\;\\ge\\; -\\ln p(y)"}</Equation>

<Prose>The second form follows by writing <M>{"p(y,\\chi) = p(\\chi\\mid y)\\,p(y)"}</M> inside the expectation. The divergence KL is never negative and is zero only when <M>{"q"}</M> is the posterior, so the free energy 𝓕 is never below the <strong>surprise</strong> in the information sense, <M>{"-\\ln p(y)"}</M> (not the filter’s surprise of section 6): a <strong>derivation</strong>, true for any model and any <M>{"q"}</M>. It is the negative of what Variational Inference calls the ELBO. Its unit is the nat (natural-log units of information). The drawing gives four choices of <M>{"q"}</M> for the crossing of section 3.</Prose>

<BoundFigure />

<Prose>The surprise is {f(FE.surprise, 3)} nats. The best bell-shaped <M>{"q"}</M> (mean {f(FE.best_gauss.m, 2)}, SD {f(FE.best_gauss.s, 2)}) reaches {f(FE.best_gauss.F, 3)}; the <strong>Laplace q</strong>, a bell at the mode with the Laplace width ({f(FE.laplace.s, 3)}), reaches {f(FE.laplace.F, 3)}; narrower bells at the mode climb, {FE.narrow.map(r => `${f(r.F, 2)} at SD ${r.s}`).join(', ')} [ours]. The identity was checked: the free energy minus the surprise minus a separately computed KL was at most {sci(FE.identity_check)} on our grid; the plan asked for 10⁻⁶, so the check reached only the looser value. We did not test why (a finer grid is the obvious suspect).</Prose>

<Prose><strong>Where the network fits.</strong> The network of section 4 keeps one number, <M>{"\\hat\\chi"}</M>: its <M>{"q"}</M> is a point. A point has entropy <M>{"-\\infty"}</M>, so</Prose>

<Equation>{"\\mathcal F(\\delta_{\\hat\\chi}) = -\\ln p(y,\\hat\\chi) + \\underbrace{\\mathbb E_q[\\ln q]}_{+\\infty,\\ \\text{the same for every}\\ \\hat\\chi}"}</Equation>

<Prose>[ours, derived]. Moving <M>{"\\hat\\chi"}</M> to lower the free energy 𝓕 is the same as climbing the log joint, so the settle of section 4 <em>is</em> free-energy descent, but only after an infinite constant that does not depend on <M>{"\\hat\\chi"}</M> has been dropped (Bogacz’s tutorial drops the same term, writing that “we denote it by a constant” and ignore it <Src id="bogacz">Bogacz 2017</Src>). The Laplace <M>{"q"}</M> keeps a finite version: 𝓕 ≈ <M>{"-\\ln p(y,\\hat\\chi) - \\tfrac12 \\ln(2\\pi e/\\text{curvature})"}</M>, and in a linear-Gaussian model that is exact.</Prose>

<Prose><strong>Not heat.</strong> The name comes from statistical physics, where a free energy has the form “energy minus temperature times entropy”. Here the “energy” is <M>{"-\\ln p(y,\\chi)"}</M>, the temperature is 1, and the unit is the nat. Nothing is burnt: the free energy 𝓕 is not the metabolic energy a brain spends, which is a separate quantity in joules (see <a href={glia}>Neural Cell Biology</a> for metabolism, and <a href={rbm}>Boltzmann Machines</a> for the physics sense of the word in a model).</Prose>

<Prose>During inference the dropped constant looks harmless: it does not move the estimate. During learning it is not harmless.</Prose>

<H2>{"8. Learning with local rules, and what a point estimate gets wrong"}</H2>

<Prose>Over many crossings the crew should learn the horn’s loudness and how far the log drifts. The free energy 𝓕 of a point <M>{"q"}</M> gives a rule for each by its slope: for the loudness weight, <M>{"\\Delta k_{horn} = \\eta_{syn}\\, \\varepsilon_y / \\hat\\chi^2"}</M>; for the plan’s variance, a change driven by <M>{"\\varepsilon_\\chi^2 - 1/\\sigma^2_\\chi"}</M> [derived]. The drawing shows which synapse sees what.</Prose>

<SynapseLearnFigure />

<Prose>The loudness weight sits on the wire from the value node to the reading’s error node; its change is the receiving end’s activity times the sending end’s, a <strong>Hebbian</strong> product in the sense of <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a>, using only what is inside the dashed box. The plan’s variance is the strength of the prior error node’s self-connection; its change uses that node’s activity and the strength itself. Both are <strong>local</strong>. Both use the settled point <M>{"\\hat\\chi"}</M> and nothing about how uncertain it is.</Prose>

<Prose>To see what that costs, use the simplest case, where everything can be checked: a lookout who calls the distance directly, with call noise of variance 1, and a plan of known mean 4 whose true variance is <M>{"s^2"}</M> [choice]. Here the settled estimate is exact (section 6) and can be written down: <M>{"\\hat\\chi - 4 = \\frac{\\sigma^2_\\chi}{\\sigma^2_\\chi+1}(y-4)"}</M>. Four arms learn <M>{"\\sigma^2_\\chi"}</M>, one call at a time, rate 0.002, 20 seeds, starts 0.5, 1 and 4: <strong>the point rule</strong> (the local rule above); <strong>the floor</strong> (the point rule, never below 1 [choice]; Friston (2005) imposed a minimum of 1 on estimated variances, as Bogacz’s tutorial reports <Src id="bogacz">Bogacz 2017</Src>); <strong>the Laplace rule</strong> (the same rule plus the posterior’s variance, the term the Laplace <M>{"q"}</M> keeps); and <strong>the counted rule</strong> (store all 20,000 calls and take their variance minus the call noise’s, the maximum-likelihood answer). The rules are written as the slope times <M>{"2\\sigma_\\chi^4"}</M>, which keeps their resting points and keeps their steps finite near zero [choice].</Prose>

<Table caption="Learned plan variance after 20,000 calls, median of 20 seeds starting at 1 (call-noise variance 1) [ours]" headings={['true variance s²', 'the point rule', 'the floor', 'the Laplace rule', 'the counted rule']} rows={SP.map(r => [String(r.s2), f(spMed(r.s2, 'point'), 3), f(spMed(r.s2, 'floor'), 3), f(spMed(r.s2, 'laplace'), 3), f(median(r.counted), 3)])} />

<Prose>The point rule lost the spread completely below a true variance of 4. Why? The drawing shows it.</Prose>

<ShrinkFigure />

<Prose>Each settled estimate is pulled towards the plan by the share <M>{"\\sigma^2_\\chi/(\\sigma^2_\\chi+1)"}</M>, so the estimates are less spread than the true distances. The point rule sets the plan’s variance to the spread of the estimates, which shrinks the estimates further next time. Averaged over calls, it rests where</Prose>

<Equation>{"\\sigma^2_\\chi = \\frac{\\sigma^4_\\chi\\,(s^2+1)}{(\\sigma^2_\\chi+1)^2}"}</Equation>

<Equation>{"\\sigma^2_\\chi = 0 \\quad\\text{or}\\quad \\sigma^2_\\chi = \\tfrac12\\Big[(s^2-1) \\pm \\sqrt{(s^2-3)(s^2+1)}\\Big]"}</Equation>

<Prose>[ours, derived], in units of the call noise’s variance. The square root is real only if <M>{"s^2 \\ge 3"}</M>: <strong>when the true spread is below three times the reading noise, zero is the only resting point</strong>; above it, the larger root is stable but lies below the truth. Conditions: a linear reading, a known plan mean and call noise, and the rule averaged over calls (single calls jitter around that average). The program checked the roots numerically before this page printed them: for <M>{"s^2"}</M> = 4 it found {roots(4).numeric.map(v => f(v, 4)).join(' and ')} against the formula’s {roots(4).closed.map(v => f(v, 4)).join(' and ')}, and for 8, {roots(8).numeric.map(v => f(v, 4)).join(' and ')} against {roots(8).closed.map(v => f(v, 4)).join(' and ')}; for 0.5, 1 and 2 it found no positive root, and for 3 the formula’s double root at 1 is a point where the drift touches zero without crossing it, so the scan found none. Lines fixed before the runs: <strong>L1</strong>, the point rule below 0.05 for every true variance below 3, every seed and start: {[0.5, 1, 2].map(s => below(s, 'point', 0.05)).reduce((a, b) => a + b, 0)} of {3 * 60}, {[0.5, 1, 2].every(s => below(s, 'point', 0.05) === 60) ? 'passed' : 'failed'}. <strong>L2</strong>, the point rule within 10 % of the larger root at 4 and 8: {[4, 8].map(s => `${count(allFinal(s, 'point'), v => Math.abs(v - roots(s).closed[1]) <= 0.1 * roots(s).closed[1])} of 60 at ${s}`).join(', ')}. <strong>L3</strong>, the Laplace rule within 5 % of the truth: {SP.map(r => count(allFinal(r.s2, 'laplace'), v => Math.abs(v - r.s2) <= 0.05 * r.s2)).reduce((a, b) => a + b, 0)} of {60 * SP.length}; the counted rule within 5 %: {SP.map(r => count(r.counted, v => Math.abs(v - r.s2) <= 0.05 * r.s2)).reduce((a, b) => a + b, 0)} of {20 * SP.length}. <strong>L4</strong>, the floor at 1.00 ± .05 below 3: {[0.5, 1, 2].map(s => count(allFinal(s, 'floor'), v => Math.abs(v - 1) <= 0.05)).reduce((a, b) => a + b, 0)} of 180. The floor hides the collapse by holding the variance at 1, which is wrong in the other direction for a true variance of 0.5 or 2.</Prose>

<SpreadLab />

<Prose>The same happens to a weight. With <M>{"y = k\\chi + \\text{noise}"}</M>, <M>{"\\chi \\sim \\mathcal N(0,1)"}</M>, noise variance 1 and a true <M>{"k"}</M> of 2, the point rule’s weight reached a median of {f(median(W['20000'].point.flat()), 2)} after 20,000 readings and {f(median(W['60000'].point.flat()), 2)} after 60,000, still climbing; the Laplace rule ended at {f(median(W['20000'].laplace.flat()), 3)} and the counted rule at {f(median(W.counted), 3)} [ours]. Line L5 (the point rule above 1.5 times the truth in every run at 20,000) {count(W['20000'].point.flat(), v => v > 3) === 60 ? 'passed' : 'failed'}; L6 (the counted rule within 5 %) {count(W.counted, v => Math.abs(v - 2) <= 0.1) === 20 ? 'passed' : 'failed'}. Oliviers and colleagues (2024) report the same failure in their linear model, “PC’s weight to ±∞”, and name the cause: predictive coding “uses the maximum a-posteriori estimate of x<sub>l</sub> in its parameter updates, instead of the full posterior distribution” <Src id="oliviers">Oliviers et al. 2024, full text</Src>. Their repair adds noise to the settle so that the value nodes sample the posterior (Monte Carlo predictive coding); ours adds the posterior variance. Either way, the uncertainty that the point estimate throws away is exactly what learning needs.</Prose>

<H2>{"9. Deeper: prediction errors as a teaching signal"}</H2>

<Prose>The same local errors can train a network on a task. Hold the output of a small network at a target and let the hidden value nodes settle; the drawing shows the wiring.</Prose>

<NetFigure />

<Prose>The hidden errors settle to a share of the output error sent back through <M>{"W_{out}^{\\mathsf T}"}</M>, and the local updates (error × activity) can be compared with the backprop gradient of <a href={backpropTopic}>Backpropagation &amp; Automatic Differentiation</a> on the same input. Whittington and Bogacz (2017) show that, under conditions they set out, the weight change in a predictive-coding network converges to backprop’s <Src id="whittington">Whittington and Bogacz 2017, abstract</Src>. Which conditions matter here can be read off the settled network itself [ours, derived]: near its resting point, with hidden variance 1, the hidden error settles to</Prose>

<Equation>{"\\varepsilon_h = \\big(\\sigma^2_{out} I + W_{out}^{\\mathsf T} W_{out}\\big)^{-1} W_{out}^{\\mathsf T}\\,(\\text{target} - \\text{output})"}</Equation>

<Prose>which points along backprop’s direction, <M>{"W_{out}^{\\mathsf T}(\\text{target} - \\text{output})"}</M>, only when the output variance is large compared with the hidden variance; a smaller output variance bends it away. Note what this network still needs: the error wires use <M>{"W_{out}^{\\mathsf T}"}</M>, the same numbers as the forward weights, so the weight-transport problem of <a href={bioplaus}>Biologically Plausible Learning Rules</a> is <strong>not</strong> removed here.</Prose>

<Table caption="Predictive-coding update against the backprop gradient, 20 random 4-8-2 networks, output variance 1 [ours]" headings={['target offset', 'cosine, first layer (median, lowest)', 'cosine, second layer (median)', 'size ratio, first layer (median)']} rows={[1, 0.1, 0.01].map(o => [String(o), `${f(median(BP(o).map(r => r.cos_in)), 3)}, ${f(Math.min(...BP(o).map(r => r.cos_in)), 3)}`, f(median(BP(o).map(r => r.cos_out)), 3), f(median(BP(o).map(r => r.ratio_in)), 3)])} />

<Prose>The directions agree closely on average but not in every network: line B1 asked for a first-layer cosine of at least .99 at the smallest offset in all 20 networks, and only {count(BP(0.01), r => r.cos_in >= 0.99)} of 20 reached it ({f(Math.min(...BP(0.01).map(r => r.cos_in)), 3)} at worst): <strong>failed</strong>. The size of the update is about a third of backprop’s here. The first-layer cosine is the same in all three rows by construction: this settle is linear in the offset, so the offset scales every error and every update by the same factor, and a cosine ignores scale. With the output variance set to 0.1, the planned step of 0.05 diverged in every network: ten times the precision is ten times the curvature (section 5). A check run after the final runs at a step of 0.005 shows the direction the formula predicts: at the smallest offset the first-layer cosine fell from {f(median(BP(0.01).map(r => r.cos_in)), 3)} (median; lowest {f(Math.min(...BP(0.01).map(r => r.cos_in)), 3)}) at output variance 1 to {f(median(BC(0.01).map(r => r.cos_in)), 3)} (median; lowest {f(Math.min(...BC(0.01).map(r => r.cos_in)), 3)}) at 0.1, with a size ratio of {f(median(BC(0.01).map(r => r.ratio_in)), 3)} [ours].</Prose>

<H2>{"10. Acting to make the prediction come true"}</H2>

<Prose>So far the crew only listened. The helmsman can also change what the lookout hears, by steering. In active inference the same error drives both the belief and the action. The drawing shows the loop beside a proportional controller.</Prose>

<ActionFigure />

<Prose>The plan says “on the line”, an offset of 0. A cross-current pushes the ferry off. The reading error goes two ways: the belief moves towards the reading, and the helm turns against the error, <M>{"a_{helm} = -k_{helm}\\,\\varepsilon_y"}</M>. At rest both errors are equal, so</Prose>

<Equation>{"\\hat\\chi = x\\,\\frac{\\sigma^2_\\chi}{\\sigma^2_\\chi+\\sigma^2_y},\\qquad \\varepsilon_y = \\frac{x}{\\sigma^2_\\chi+\\sigma^2_y}"}</Equation>

<Equation>{"x_{rest} = \\text{push}\\times\\frac{\\sigma^2_\\chi+\\sigma^2_y}{k_{helm}}"}</Equation>

<Prose>[ours, derived]: exactly what a <strong>proportional controller</strong> with gain <M>{"k_{helm}/(\\sigma^2_\\chi+\\sigma^2_y)"}</M> does. The vaguer the plan, the more of the push the helmsman “explains away” by believing the ferry is off course, and the less he steers. Baltieri and Buckley (2019) show “how PID controllers can fit a more general theory of life and cognition under the principle of (variational) free energy minimisation when using approximate linear generative models” <Src id="baltieri">Baltieri and Buckley 2019, abstract</Src>.</Prose>

<Table caption="Offset after the push (hundreds of metres; push 1, reading variance 1, helm gain 2) [ours]" headings={['plan variance', 'active inference', 'proportional, matched gain', 'formula', 'largest gap along the way', 'time to stay within 10 %: active / matched / gain 2']} rows={action.rows.map(r => [String(r.var_chi), f(r.dt.ai_final, 3), f(r.dt.p_matched_final, 3), f(r.theory, 3), f(r.dt.max_gap, 3), `${f(r.dt.t90_ai, 1)} / ${f(r.dt.t90_p_matched, 1)} / ${f(r.dt.t90_p2, 1)}`])} />

<ActionPathFigure />

<Prose>Line A1 (steady offsets equal within 1 %) passed at every plan variance; at variance 10 the active helmsman was still {f(100 * (1 - AR(10).dt.ai_final / AR(10).theory), 1)} % short of its rest after 100 time units. Line A2 (the gap along the way grows with the plan’s variance) passed: {action.rows.map(r => f(r.dt.max_gap, 3)).join(', ')}. The belief lags, so active inference settles more slowly than the matched controller, and the controller with a fixed gain of 2, an engineer’s ordinary choice, holds the ferry closest to the line. Halving the step changed the largest gap by at most {f(Math.max(...action.rows.map(r => Math.abs(r.half.max_gap - r.dt.max_gap))), 3)}. Where the two descriptions agree, as here, the free-energy wording adds no prediction a controller does not already make.</Prose>

<p className="pc-deeper">Deeper. Planning further ahead is formulated in active inference with an <em>expected</em> free energy over future outcomes; Friston and colleagues (2017) derive neuronal dynamics from “the premise that all neuronal processing (and action selection) can be explained by maximizing Bayesian model evidence—or minimizing variational free energy” <Src id="friston2017">Friston et al. 2017, abstract</Src>. This page does not compute it.</p>

<Prose>Is any of this what neurons do? A theory earns belief by predicting something its rivals do not.</Prose>

<H2>{"11. What would show it: adaptation, prediction and the designs that tell them apart"}</H2>

<Prose>Play a sound often and a rare one now and then; neurons and scalp recordings answer the rare one more strongly. That “mismatch” is often read as a prediction error. But a cell that simply tires of what it hears often does the same. The drawing shows three sequence designs on the two horns.</Prose>

<DesignsFigure />

<Prose>In the <strong>oddball</strong> design pitch 0 plays nine times in ten and pitch 5 is the rare <strong>deviant</strong>. In the <strong>many-standards</strong> design ten pitches play equally often: pitch 5 is just as rare, but it breaks no pattern, so it is the <strong>control</strong>. In the <strong>alternation</strong> the two pitches take turns, and now and then one repeats: the surprise is a <strong>repetition</strong>. The drawing below is three ways a response can depend on what came before.</Prose>

<MechanismsFigure />

<Prose><strong>Adaptation alone</strong>: each pitch has a freshness; a blast answers with its pitch’s freshness, then uses up a share of it, and a smaller share (the cross share) of every other pitch’s; freshness recovers over a few blasts [choice]. No prediction anywhere. <strong>The frequency counter</strong> predicts each pitch by its recent share and answers with the Euclidean length of (what came − what it predicted). <strong>The transition counter</strong> predicts from what followed the last pitch before, and answers the same way. The error measure was fixed before the runs. The contrasts, with 95 % t intervals over 20 seeds (the t interval for a mean from few samples, as in <a href={expdesign}>Neuroscience Experimental Design</a>), at a share of .4, a recovery time of 3 blasts, a cross share of .3 and a leak of .95 [ours]:</Prose>

<Table caption="Contrasts in each design, mean over 20 seeds [95 % t interval] [ours]" headings={['model', 'oddball: deviant − standard', 'deviant − control (many-standards)', 'alternation: repetition − change']} rows={[['adaptation alone', 'adaptation'], ['the frequency counter', 'frequency_counter'], ['the transition counter', 'transition_counter']].map(([n, m]) => [n, ...['dev_std', 'dev_ctr', 'rep_change'].map(k => { const c = cDef(m, k); return `${sg(c[0], 3)} [${f(c[1], 3)}, ${f(c[2], 3)}]`; })])} />

<Prose>The oddball cannot tell them apart: all three answer the deviant more strongly (line S1: positive at every setting, {count(adaptAll('dev_std'), c => c[0] > 0) + count(ctrAll('frequency_counter', 'dev_std'), c => c[0] > 0) + count(ctrAll('transition_counter', 'dev_std'), c => c[0] > 0)} of {adaptAll('dev_std').length + 2 * sequences.leaks.length} settings). The many-standards control separates adaptation from both counters: adaptation alone gives a deviant-minus-control contrast between {lo(Math.min(...adaptAll('dev_ctr').map(c => c[0])), 3)} and {hi(Math.max(...adaptAll('dev_ctr').map(c => c[0])), 3)} over its 36 settings (line S3, within ±0.02: {count(adaptAll('dev_ctr'), c => Math.abs(c[0]) <= 0.02)} of 36), while the counters give positive contrasts. The alternation separates the counters from each other: a repetition is answered <em>less</em> by adaptation ({count(adaptAll('rep_change').filter((_, i) => MD.adaptation.settings[i][2] < 1), c => c[0] < 0)} of 36 settings negative, line S2) and by the frequency counter, and <em>more</em> by the transition counter ({count(ctrAll('transition_counter', 'rep_change'), c => c[0] > 0)} of {sequences.leaks.length} leaks positive). If the cross share depends on how close two pitches are, adaptation alone gives deviant-minus-control contrasts from {lo(Math.min(...distAll('dev_ctr').map(c => c[0])), 3)} to {hi(Math.max(...distAll('dev_ctr').map(c => c[0])), 3)}: the control is only clean when the pitches are evenly spaced, which is why published studies space them so.</Prose>

<DesignLab />

<p className="pc-deeper">Deeper. With another error measure, the sum of absolute differences, the frequency counter’s deviant-minus-control contrast is exactly 0 [ours, derived: the deviant at share .1 in the oddball gives 0.9 + 0.9, and the control at share .1 among ten gives 0.9 + 9 × 0.1], so the many-standards control separates adaptation from a frequency counter only for some ways of measuring the error. It was not run.</p>

<Prose><strong>The published record</strong>, each with its conditions. Parras and colleagues (2017) recorded single neurons in the auditory midbrain, thalamus and cortex of anaesthetised rats, and multi-units in awake mice, with pure-tone oddballs and both the cascade and the many-standards controls; they report that “prediction error is organized hierarchically along the central auditory pathway”, growing from midbrain to cortex <Src id="parras">Parras et al. 2017, full text</Src>. Their prediction-error index (deviant against control, on normalised responses) went from {'−0.08'} in the lemniscal midbrain to 0.27 in the non-lemniscal auditory cortex of the rats, as their text gives it <Src id="parras">Parras et al. 2017, full text, prose values</Src>; most of the mismatch below cortex was repetition suppression rather than prediction error, in their words “responses of lemniscal neurons were mostly dependent on tone frequency, with little sensitivity to the different conditions”, “particularly … at subcortical levels” <Src id="parras">Parras et al. 2017, full text</Src>. Solomon and colleagues (2021) showed macaques and people a fixed sequence of images and violated it on a few trials: “spiking, LFP and EEG responses to expected and pattern-violating stimuli were nearly identical” in V1, V4 and the scalp <Src id="solomon">Solomon et al. 2021, abstract</Src>; in people, a response to violations appeared only when they were told to look for them <Src id="solomon">Solomon et al. 2021, full text</Src>. A review by Walsh and colleagues (2020) concludes that, although many studies report expectation effects, “a significant contingent failed to replicate these effects”, with direct neuronal recordings less often positive than global measures <Src id="walsh">Walsh et al. 2020, full text</Src>.</Prose>

<Table caption="Other tests, each limited to what its abstract states (Todorovic and de Lange 2012 also read in full); each is listed under Technical references" headings={['study', 'finding', 'method and species', 'condition']} rows={[
  ['Summerfield and colleagues 2008', 'repetition suppression “was reduced when stimulus repetitions were improbable”', 'fMRI, people (face area)', 'the probability of a repetition was varied'],
  ['Todorovic and de Lange 2012', 'repetition attenuates at 40–60 ms, expectation at 100–200 ms', 'MEG, 20 people analysed (24 tested), pairs of 20 ms pure tones', 'repetition and expectation varied separately'],
  ['Horváth and Winkler 2004', 'occasional repetitions among changing sounds evoke a “repetition negativity”, with three rival readings', 'EEG, people, tones', 'global repetition probability 5, 20, 50 %'],
  ['Keller, Bonhoeffer and Hübener 2012', 'layer 2/3 of V1 driven by “mismatch between actual and expected visual feedback”', 'two-photon imaging, mice in virtual reality', 'during locomotion; flow halted at times'],
  ['Kok, Jehee and de Lange 2012', 'expectation lowers V1 response amplitude but improves its decoding', 'fMRI and pattern analysis, people', 'gratings, expected orientation cued'],
  ['Garrido and colleagues 2009', 'the mismatch negativity: “adaptation hypothesis” against “model adjustment hypothesis”', 'review, people', 'auditory oddball paradigms'],
]} />

<Prose>So the evidence question is a design question: which prediction (of frequency, or of order) a design can tell from adaptation, in which species and under which state. Keller and Mrsic-Flogel (2018) discuss “how its implementation could be falsified experimentally” <Src id="keller2018">Keller and Mrsic-Flogel 2018, abstract</Src>. Oscillation-band claims of predictive coding are left to <a href={osc}>Neural Oscillations &amp; Attention in the Brain</a>.</Prose>

<H2>{"12. Derivation, model, principle"}</H2>

<Prose>“The brain minimises free energy” bundles three kinds of claim. The drawing puts them on three rungs.</Prose>

<LadderFigure />

<Prose>The bottom rung is a <strong>derivation</strong>. The free energy bounds the surprise for any model and any <M>{"q"}</M> (section 7), and under a Gaussian model with a point or Laplace <M>{"q"}</M>, descending it is the prediction-error dynamics (sections 4 and 7). That is mathematics; our programs check it, and it cannot be wrong given its assumptions, only inapplicable when they fail.</Prose>

<Prose>The middle rung is a <strong>model</strong>: cortex computes this, with separate prediction and error cells in particular layers. It could be wrong and can be tested one design at a time (section 11): Parras and colleagues found a prediction-error part beyond adaptation in rodent auditory neurons; Solomon and colleagues found none for sequence violations in macaque visual cortex and human EEG; the review by Walsh and colleagues finds the record mixed.</Prose>

<Prose>The top rung is a <strong>principle</strong>: any system that persists can be described as minimising free energy. That claim is contested on its own mathematics. Aguilera, Millidge, Tschantz and Buckley (2022) worked through linear stochastic systems and found that “the statistical structure required by the FEP only arises in a very narrow class of systems, requiring stringent conditions such as fully symmetric agent-environment interactions” <Src id="aguilera">Aguilera et al. 2022, full text, conclusion</Src>. Biehl, Pollock and Kanai (2021) “prove by counterexamples that the original free energy lemma, when taken at face value, is wrong” <Src id="biehl">Biehl et al. 2021, abstract</Src>. Friston replied to Aguilera and colleagues in a comment titled “Very particular” (2022); the reply exists and is not summarised here. This page does not settle the dispute. It notes that the derivation on the bottom rung does not need the principle on the top one.</Prose>

<H2>{"13. The answer, and what an engineer does with it"}</H2>

<Prose>Back to the question. Yes: a network that sends only what it did not expect can work out a hidden cause. Its value and error nodes settle on the most probable cause, the mode, with no normalising integral and only local signals; stacked linear levels give the exact answer, and one Kalman step is such a settle. Sending residuals saves range when a prediction is available and the readings are clean, and the prediction must follow the noise. Learning with the same local signals goes wrong where it needs the uncertainty the point estimate throws away: the plan’s spread collapsed to zero below three times the reading noise and the horn’s weight ran upwards, unless the posterior’s variance was added back. Steering with the error is proportional control. On the second half of the question: that the free energy bounds the surprise, and that the settle descends it, are derivations; that cortex computes this way is a model with mixed evidence; that every persisting system minimises free energy is a principle whose derivation is disputed.</Prose>

<Prose><strong>The plain rivals.</strong> The grid’s posterior mean had a smaller error than the settled mode; the counted rule learned the spread and the weight correctly where the point rule failed; a proportional controller reached the same offset sooner. Predictive coding is a way to compute locally, not the best way to compute.</Prose>

<Prose><strong>What the engineer does differently.</strong> Someone building a low-power sensor link, an inference circuit, a neuromorphic model or an experiment: (1) sends residuals over a channel of few levels and sets the prediction weight from the measured signal-to-noise ratio, not once for all conditions; (2) treats a predictive-coding network as an iterative solver for the mode, budgets its settle time and bounds its step by the curvature; (3) never learns a spread or a gain from point estimates alone, but adds the posterior variance (or samples) and checks against the counted rule; (4) tunes a linear active-inference controller as the proportional controller it is; (5) does not read a mismatch response as prediction error until adaptation is controlled, and says which prediction the design can tell apart. Whether any of this suits a particular device was not tested here.</Prose>

<Table caption="The page in one table [ours unless marked]" headings={['question', 'what held in our runs', 'the plain rival and how it did', 'planned line']} rows={[
  ['does sending the residual pay?', `yes when clean: ${f(rmed(0.95, 0, 3, 'tuned'), 3)} against ${f(rmed(0.95, 0, 3, 'raw'), 3)} (3 bits, correlation .95); not with strong gusts`, `subtract the mean: ${f(rmed(0.95, 2, 3, 'mean'), 3)} at gust SD 2, close to the tuned residual ${f(rmed(0.95, 2, 3, 'tuned'), 3)}`, `R1 ${r1 === 20 ? 'passed' : 'failed'}, R2 passed, R3 ${r3 >= 18 ? 'passed' : 'failed (our raw arm clipped readings below 0)'}`],
  ['does the network find the mode?', 'yes, in every crossing; the step bound was needed', 'the grid mean has the smaller error', 'M1 passed'],
  ['do stacked levels give the exact answer?', 'yes in the linear-Gaussian case; one Kalman step is a settle', '—', 'H1–H3 passed'],
  ['is the free energy heat?', 'no: a bound on the surprise, in nats', '—', `identity within ${sci(FE.identity_check)} (planned 10⁻⁶)`],
  ['can local rules learn the spread?', 'not from point estimates: zero below 3× the reading noise', 'the counted rule and the Laplace rule: correct', `L1 ${[0.5, 1, 2].every(s => below(s, 'point', 0.05) === 60) ? 'passed' : 'failed'}; L3, L5 as in section 8`],
  ['do errors carry the backprop signal?', `on average (first-layer cosine ${f(median(BP(0.01).map(r => r.cos_in)), 3)}), not in every network`, 'backprop itself', 'B1 failed'],
  ['is active inference a new controller?', 'here it is proportional control at rest, slower on the way', 'proportional control: same rest, sooner', 'A1, A2 passed'],
  ['does a mismatch show prediction?', 'not in an oddball; many-standards and alternation designs separate the models', 'adaptation alone explains the oddball', 'S1–S3 as in section 11'],
]} />

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 20 processor minutes for the final runs, with a stop to ask at 16. The final runs used about {Math.round((OC.cpu_s + chain.cpu_s + learning.cpu_s + backprop.cpu_s + action.cpu_s + residual.cpu_s + sequences.cpu_s + 15) / 60)} processor minutes. Before any final run, after timing one seed, the one-cause runs were cut from 2,000 to 1,000 crossings per seed and the settle from 6,000 to 3,000 steps, and the ferry-rule version of the weight experiment was dropped; the record of these choices lies beside the programs. The backprop check at a step of 0.005 was added after the final runs, to test the cause of the divergence at output variance 0.1. Seeds were chosen before the runs: 3201 to 3220 for every final run, 101 to 110 for tuning the residual coder.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Every program is in <a href={files + 'README.md'}>the program folder</a>, with the settings and seeds in <a href={files + 'data-provenance.md'}>data-provenance.md</a>; all printed lines of the final runs are in <a href={files + 'runs.stdout.txt'}>runs.stdout.txt</a> and every saved number in <a href={files + 'results.json'}>results.json</a>. The shared pieces:</Prose>

<Program file="pclib.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A straight rule by hand"}</H3>
<Prose>A lookout calls a distance directly (reading = distance + noise). The plan says 5 with variance 2; the call noise has variance 0.5; the call is 7. Where does the network settle, what are the two errors there, and do they balance?</Prose>
<details><summary>Hint</summary><Prose>With a straight rule the slope is 1, so at rest the reading error equals the prior error. Write both in terms of the settled value and solve.</Prose></details>
<details><summary>Solution</summary><Prose>At rest (7 − χ̂)/0.5 = (χ̂ − 5)/2, so 4(7 − χ̂) = χ̂ − 5 and χ̂ = 33/5 = 6.6. Reading error (7 − 6.6)/0.5 = 0.8; prior error (6.6 − 5)/2 = 0.8: they balance. It is the precision-weighted average, (5/2 + 7/0.5)/(1/2 + 1/0.5). A tempting wrong route averages 5 and 7 with the variances as weights instead of the precisions, which gives 5.4.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The step bound"}</H3>
<Prose>A two-level linear chain has plan variance 2, distance variance 1 and three readings of variance 0.5 each. Write the curvature matrix of minus the log joint, find the largest stable step and the slowest settling rate, then run <code>chain.py</code>’s <code>settle_chain</code> with a step 10 % above the bound and describe what happens.</Prose>
<details><summary>Hint</summary><Prose>The matrix is [[1/2 + 1, −1], [−1, 1 + 3/0.5]]. The bound is 2 divided by its largest eigenvalue.</Prose></details>
<details><summary>Solution</summary><Prose>The matrix [[1.5, −1], [−1, 7]] has eigenvalues 1.32 and 7.18 (trace 8.5, determinant 9.5), so steps below 2/7.18 ≈ 0.279 converge and the slowest error decays like e<sup>−1.32 t</sup>. At 1.1 × 0.279 the component along the steep direction is multiplied by about 1 − 1.1 × 2 = −1.2 each step: it flips sign and grows, so the estimates oscillate with growing size and the free energy rises. Not run by us at these values.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Where the point rule rests"}</H3>
<Prose>With call-noise variance 1 and a true plan variance of 5, where does the point rule rest, and where does the Laplace rule rest? Check one of them by running <code>learning.py</code>’s <code>spread_run</code> with that true variance.</Prose>
<details><summary>Hint</summary><Prose>Use the resting-point formula of section 8 and take the larger root; for the Laplace rule add the posterior’s variance before averaging.</Prose></details>
<details><summary>Solution</summary><Prose>Point rule: ½[(5 − 1) + √((5 − 3)(5 + 1))] = ½(4 + √12) ≈ 3.732 (the smaller root, 0.268, is unstable; 0 is also stable, so a start below 0.268 collapses). Laplace rule: 5, since at σ²<sub>χ</sub> = 5 the shrunk spread 25/6 plus the posterior variance 5/6 is exactly 5. Not run by us at 5.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A design critique"}</H3>
<Prose>A study plays an oddball of two tones to awake animals, finds larger responses to the rare tone, and concludes that the neurons signal prediction error. Which control would you add, what would adaptation alone, a frequency counter and a transition counter each predict in it, and which outcome would support the claim?</Prose>
<details><summary>Hint</summary><Prose>Think of a sequence in which the rare tone is equally rare but breaks no rule, and one in which the surprise is a repetition.</Prose></details>
<details><summary>Solution</summary><Prose>Add a many-standards control (or cascades) with evenly spaced tones, and an alternation with occasional repetitions. Adaptation alone predicts deviant ≈ control and a smaller response to a repetition; a frequency counter predicts deviant above control (with a Euclidean error) and no larger response to a repetition; a transition counter predicts deviant above control and a larger response to a repetition. A deviant clearly above the control supports a prediction component beyond adaptation; a larger response to repetitions in an alternation supports a prediction of order. State the species, the anaesthesia and the spacing of the tones with the result. Acceptable answers name at least one control that holds rarity fixed and say what adaptation predicts in it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A claim critique"}</H3>
<Prose>Take the sentence: “The brain minimises free energy, so attention is precision.” Mark which part is a derivation, which a model and which a principle, and name one observation that would count against the model part.</Prose>
<details><summary>Hint</summary><Prose>Which part is true for any probability model? Which part says what cells do? Which part says what every system does?</Prose></details>
<details><summary>Solution</summary><Prose>Derivation: in a Gaussian model, raising an input’s precision raises the weight its errors get in the settle (section 4); that holds for any such model. Model: that attention in cortex works by changing the gain of prediction-error cells for the attended input; it could be wrong. Principle: “the brain minimises free energy”, as a statement about every persisting system, is contested (section 12). Against the model part: attending to an input without any change in the gain of the cells that carry its errors, or error cells whose gain does not follow the reliability of the input. A good answer keeps the three apart and does not let the derivation stand as evidence for the model.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Repair the weight"}</H3>
<Prose>In <code>learning.py</code>, the point rule for the horn weight runs upwards. Using the free energy of the Laplace <M>{"q"}</M>, derive the term that the weight’s rule is missing, and compare your corrected rule with the counted rule over 20,000 readings.</Prose>
<details><summary>Hint</summary><Prose>Average −(y − kχ)²/2 over a bell with mean χ̂ and variance v: the result has an extra −k²v/2.</Prose></details>
<details><summary>Solution</summary><Prose>The expected log likelihood is −[(y − kχ̂)² + k²v]/2 (noise variance 1), whose slope in k is ε<sub>y</sub>χ̂ − kv. The extra −kv pulls the weight back; with v = 1/(k² + 1) this is the Laplace rule already in <code>weight_run</code>, which ended near 2 in our runs, as the counted rule did. Writing it yourself and running it is the exercise; the program’s Laplace arm is the check.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Parr, Pezzulo and Friston (2022), <em>Active Inference: The Free Energy Principle in Mind, Brain, and Behavior</em> (MIT Press, open access): the framework from its authors, including expected free energy. Not read by us for this page.</li>
<li>Millidge, Seth and Buckley (2021), <a href="https://arxiv.org/abs/2107.12979">Predictive coding: a theoretical and experimental review</a>: algorithms, relations to backprop and the empirical record. Not read by us for this page.</li>
<li>Friston (2008), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2570625/">Hierarchical models in the brain</a>, <em>PLoS Computational Biology</em> 4:e1000211: one scheme for hierarchical dynamic models, with the state-unit and error-unit architecture of section 6.</li>
<li>Oliviers, Bogacz and Meulemans (2024), <a href="https://doi.org/10.1371/journal.pcbi.1012532">Learning probability distributions of sensory inputs with Monte Carlo predictive coding</a>: the sampling repair of section 8.</li>
<li>Aguilera, Millidge, Tschantz and Buckley (2022), <a href="https://doi.org/10.1016/j.plrev.2021.11.001">How particular is the physics of the free energy principle?</a>: the principle tested on linear systems.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, through Europe PMC unless stated; the full texts marked 29 December were read on PubMed Central by the route recorded in the lesson’s research record.</Prose>
<ul>
<li id="ref-srinivasan">Srinivasan, Laughlin and Dubs (1982), Predictive coding: a fresh view of inhibition in the retina, <em>Proc. R. Soc. Lond. B</em> 216:427–459. Abstract only. <a href="https://doi.org/10.1098/rspb.1982.0085">doi</a>.</li>
<li id="ref-hosoya">Hosoya, Baccus and Meister (2005), Dynamic predictive coding by the retina, <em>Nature</em> 436:71–77. Abstract only. <a href="https://doi.org/10.1038/nature03689">doi</a>.</li>
<li id="ref-rao">Rao and Ballard (1999), Predictive coding in the visual cortex, <em>Nature Neuroscience</em> 2:79–87. Abstract only. <a href="https://doi.org/10.1038/4580">doi</a>.</li>
<li id="ref-friston2005">Friston (2005), A theory of cortical responses, <em>Phil. Trans. R. Soc. B</em> 360:815–836. Abstract and framing read on PubMed Central on 29 December. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1569488/">PubMed Central</a>.</li>
<li id="ref-friston2010">Friston (2010), The free-energy principle: a unified brain theory?, <em>Nature Reviews Neuroscience</em> 11:127–138. Abstract only. <a href="https://doi.org/10.1038/nrn2787">doi</a>.</li>
<li id="ref-friston2008">Friston (2008), Hierarchical models in the brain, <em>PLoS Computational Biology</em> 4:e1000211. Read on PubMed Central on 29 December: state units and error units in every level, precision weighting, and Fig. 8 with its caption, which calls the laminar assignment speculative. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2570625/">PubMed Central</a>.</li>
<li id="ref-bogacz">Bogacz (2017), A tutorial on the free-energy framework for modelling perception and learning, <em>Journal of Mathematical Psychology</em> 76:198–211. Running text read on PubMed Central on 29 December (its equations are images and were not checked symbol by symbol): the dropped constant, the oscillatory tendencies, the minimum variance of 1 that Friston (2005) imposed. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5341759/">PubMed Central</a>.</li>
<li id="ref-oliviers">Oliviers, Bogacz and Meulemans (2024), Learning probability distributions of sensory inputs with Monte Carlo predictive coding, <em>PLoS Computational Biology</em> 20:e1012532. Full text: section 2.3, equations 14–15 and 19, the comparison with predictive coding. <a href="https://doi.org/10.1371/journal.pcbi.1012532">doi</a>.</li>
<li id="ref-whittington">Whittington and Bogacz (2017), An approximation of the error backpropagation algorithm in a predictive coding network with local Hebbian synaptic plasticity, <em>Neural Computation</em> 29:1229–1262. Abstract only. <a href="https://doi.org/10.1162/NECO_a_00949">doi</a>.</li>
<li id="ref-baltieri">Baltieri and Buckley (2019), PID control as a process of active inference with linear generative models, <em>Entropy</em> 21:257. Full text: abstract, section 4.1, conclusions. <a href="https://doi.org/10.3390/e21030257">doi</a>.</li>
<li id="ref-friston2017">Friston, FitzGerald, Rigoli, Schwartenbeck and Pezzulo (2017), Active inference: a process theory, <em>Neural Computation</em> 29:1–49. Abstract only. <a href="https://doi.org/10.1162/NECO_a_00912">doi</a>.</li>
<li id="ref-bastos">Bastos, Usrey, Adams, Mangun, Fries and Friston (2012), Canonical microcircuits for predictive coding, <em>Neuron</em> 76:695–711. Full text read on PubMed Central on 29 December: the correspondence it proposes, and gamma in superficial, alpha/beta in deep layers. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3777738/">PubMed Central</a>.</li>
<li id="ref-parras">Parras and colleagues (2017), Neurons along the auditory pathway exhibit a hierarchical organization of prediction error, <em>Nature Communications</em> 8:2148. Full text; values printed from its prose, not its table. <a href="https://doi.org/10.1038/s41467-017-02038-6">doi</a>.</li>
<li id="ref-walsh">Walsh, McGovern, Clark and O’Connell (2020), Evaluating the neurophysiological evidence for predictive processing as a model of perception, <em>Annals of the New York Academy of Sciences</em> 1464:242–268. Full text: summaries of hypotheses 1 to 4. <a href="https://doi.org/10.1111/nyas.14321">doi</a>.</li>
<li id="ref-solomon">Solomon, Tang, Sussman and Kohn (2021), Limited evidence for sensory prediction error responses in visual cortex of macaques and humans, <em>Cerebral Cortex</em> 31:3136–3152. Abstract on 27 December; full text on PubMed Central on 29 December (the condition on people’s task). <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8599921/">PubMed Central</a>.</li>
<li id="ref-aguilera">Aguilera, Millidge, Tschantz and Buckley (2022), How particular is the physics of the free energy principle?, <em>Physics of Life Reviews</em> 40:24–50. Full text: highlights and conclusion. <a href="https://doi.org/10.1016/j.plrev.2021.11.001">doi</a>.</li>
<li id="ref-friston2022">Friston (2022), Very particular: comment on the above, <em>Physics of Life Reviews</em> 41:58–60: title only. <a href="https://doi.org/10.1016/j.plrev.2022.05.002">doi</a>.</li>
<li id="ref-biehl">Biehl, Pollock and Kanai (2021), A technical critique of some parts of the free energy principle, <em>Entropy</em> 23:293. Abstract only. <a href="https://doi.org/10.3390/e23030293">doi</a>.</li>
<li id="ref-todorovic">Todorovic and de Lange (2012), Repetition suppression and expectation suppression are dissociable in time in early auditory evoked fields, <em>Journal of Neuroscience</em> 32:13389–13395. Full text read on PubMed Central on 29 December: 20 of 24 participants analysed, 20 ms pure tones, the two time windows. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6621367/">PubMed Central</a>.</li>
<li id="ref-summerfield">Summerfield and colleagues (2008), Neural repetition suppression reflects fulfilled perceptual expectations, <em>Nature Neuroscience</em> 11:1004–1006. Abstract only. <a href="https://doi.org/10.1038/nn.2163">doi</a>.</li>
<li id="ref-horvath">Horváth and Winkler (2004), How the human auditory system treats repetition amongst change, <em>Neuroscience Letters</em> 368:157–161. Abstract only. <a href="https://doi.org/10.1016/j.neulet.2004.07.004">doi</a>.</li>
<li id="ref-keller2012">Keller, Bonhoeffer and Hübener (2012), Sensorimotor mismatch signals in primary visual cortex of the behaving mouse, <em>Neuron</em> 74:809–815. Abstract only. <a href="https://doi.org/10.1016/j.neuron.2012.03.040">doi</a>.</li>
<li id="ref-keller2018">Keller and Mrsic-Flogel (2018), Predictive processing: a canonical cortical computation, <em>Neuron</em> 100:424–435. Abstract only. <a href="https://doi.org/10.1016/j.neuron.2018.10.003">doi</a>.</li>
<li id="ref-kok">Kok, Jehee and de Lange (2012), Less is more: expectation sharpens representations in the primary visual cortex, <em>Neuron</em> 75:265–270. Abstract only. <a href="https://doi.org/10.1016/j.neuron.2012.04.034">doi</a>.</li>
<li id="ref-garrido">Garrido, Kilner, Stephan and Friston (2009), The mismatch negativity: a review of underlying mechanisms, <em>Clinical Neurophysiology</em> 120:453–463. Abstract only. <a href="https://doi.org/10.1016/j.clinph.2008.11.029">doi</a>.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write the reading and prior errors of a one-cause model, say why their balance is the mode and not the mean, draw the circuit with the sign of every wire, bound the settling step by the curvature, show that a Kalman step is a settled two-level network, write the free energy as surprise plus KL and say why it is in nats, explain why a point estimate makes local learning collapse a variance below three times the reading noise (and how the posterior’s variance repairs it), recognise linear active inference as proportional control, and choose a sequence design that tells adaptation from prediction. You can also say plainly where the plain rivals won: the grid mean, the counted rule and the proportional controller.</Prose>
<Prose>From here: <a href={memory}>Computational Models of Memory</a> for networks that store and recall; <a href={neuromorphic}>Neuromorphic Computing</a> for chips that run local rules; <a href={bioplaus}>Biologically Plausible Learning Rules</a> for credit assignment without weight transport; <a href={contrastive}>Contrastive learning</a> for Contrastive Predictive Coding, a training loss that shares the name but not the idea; <a href={popdyn}>Neural Population Dynamics &amp; Latent-State Models</a> for hidden states that move in time; <a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a> for adaptation as a measurement.</Prose>
</section>
</div>,
};

export default lessonDefinition;
