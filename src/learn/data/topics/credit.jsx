import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BackwardFigure, ControlFigure, CortexFigure, DendriteFigure, FeedbackFigure, ExperimentFigure, FlowFigure, LoopFigure, NetworkFigure, NewsroomFigure, PhasesFigure, PlaneFigure, SettlingFigure, StoreFigure, TaskFigure, WorldsFigure } from '../../components/lesson-labs/credit-reading-flow/CreditFigures.jsx';
import { AlignmentLab, NudgeLab, SettleLab, SynapseLab } from '../../components/lesson-labs/credit-reading-flow/CreditLabs.jsx';
import { Table } from '../../components/lesson-labs/credit-reading-flow/CreditShared.jsx';
import { credit } from '../credit-results.js';
import { feedForward } from '../credit-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/credit/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const backprop = topic('backpropagation-automatic-differentiation'), hebb = topic('hebbian-learning-synaptic-plasticity'), snn = topic('spiking-neural-networks-snns'),
  ebm = topic('energy-based-models-ebms'), hopfield = topic('modern-hopfield-networks'), logistic = topic('linear-logistic-regression'), rnn = topic('rnns-lstms-grus'),
  ode = topic('ordinary-differential-equations-linear-systems'), multi = topic('multivariate-calculus-gradients'), imaml = topic('implicit-maml-imaml'),
  decomp = topic('matrix-decompositions-svd-qr-cholesky-lu'), signalling = topic('neurons-synapses-neural-signaling'),
  anatomy = topic('functional-neuroanatomy-brain-spinal-cord-and-peripheral-pathways'), predictive = topic('predictive-coding-free-energy-principle'),
  neuromorphic = topic('neuromorphic-computing'), perceptron = topic('perceptrons-neurons-activation-functions');

/* Every number is read from credit-results.js (the saved runs) and rounded once, here. */
const minus = s => s.replace(/-/g, '−');
const f = (v, d = 3) => minus(Number(v).toFixed(d));
const sg = (v, d = 3) => (v >= 0 ? '+' : '') + f(v, d);
const J = credit.judge, S = J.summary, Dd = J.diff, L = J.lines, B = credit.basic, CH = a => credit.settings[a].chosen;
const EP = J.ep_chosen;
const mean = a => f(S[a].mean);
const ci = a => `${f(S[a].lo)} to ${f(S[a].hi)}`;
const dif = k => `${sg(Dd[k].mean)} (95 % t interval ${sg(Dd[k].lo)} to ${sg(Dd[k].hi)})`;
const settled = k => (Dd[k].lo * Dd[k].hi > 0 ? 'settled' : 'not settled');
const passed = k => (L[k] === true ? 'passed' : L[k] === false ? 'failed' : 'not run');
const tr = a => f(J.train[a].mean);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = (v, d = 0) => { const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${m.toFixed(d)} × 10${String(e).split('').map(c => SUP[c]).join('')}`; };
const range = a => `${f(Math.min(...S[a].values))} to ${f(Math.max(...S[a].values))}`;
const firstAngles = Object.values(J.alignment.first10), lastAngles = Object.values(J.alignment.last_epoch);
const C3 = credit.labC.rows, est = (free, sym, beta, nudge = 2000) => C3.find(r => r.free === free && r.nudge === nudge && r.symmetric === sym && r.beta === beta);
const ratios = Object.values(J.estimator.ratio_05_to_001), cosSym = Object.values(J.estimator.cos_sym_001);
const skipMax = Math.max(...Object.values(J.skips.max_epoch_share)), skipAll = Object.values(J.skips.share);
const weak = J.skips.weak_worlds;
const clipRuns = J.side_clip;
const ops = J.ops;
const labA = feedForward();
const frozenVals = S['feedback alignment, readout frozen'].values, frozenMax = Math.max(...frozenVals), frozenOver = frozenVals.filter(v => v > 0.56).length;
const SH = Object.values(credit.shallow), shAll = b => SH.map(g => g['all 64'].rel[b]);
const shMax001 = Math.max(...shAll('0.001')), shOver1 = shAll('0.1').filter(v => v > 1).length, sh01ok = shAll('0.01').filter(v => v < 0.01).length;
const shStable = SH.filter(g => g['smallest eigenvalue at least 0.1']).map(g => g['smallest eigenvalue at least 0.1'].rel['0.01']);
const LG = credit.long, w1 = credit.worlds[3101].acc;
const failedLines = Object.entries(L).filter(([, v]) => v === false).map(([k]) => k);
const opsExact = Object.entries(ops).find(([k]) => k.startsWith('exact'))[1];

const lessonDefinition = {
  title: 'Biologically Plausible Learning Rules (Feedback Alignment, Equilibrium Propagation)',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="credit-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Backpropagation & Automatic Differentiation (the chain rule and the transpose in the backward pass), Hebbian Learning & Synaptic Plasticity (what a synapse can see), Energy-Based Models (an energy as a score) and Linear & Logistic Regression (the rivals), with Python and NumPy for the programs. Spiking Neural Networks, Ordinary Differential Equations & Linear Systems and Implicit MAML are linked where they help.">Learn why backpropagation asks a synapse for numbers it cannot have, and two proposals that do without them: feedback alignment, which sends the error back through fixed random synapses, and equilibrium propagation, which lets a network settle twice and compares. Run both on a small task beside backprop and plain rivals, see what each needs at the synapse, and keep what a simulation can show apart from what a brain is known to do.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 and the answer; sections 9 to 14 add the checks, what the hidden units learned, costs, the biological evidence and limits.</Prose>

<Prose>A synapse in an early sensory area sits several connections away from the cells whose output is judged. Axons carry signals one way, and the feedback that runs between cortical areas travels on <em>other</em> axons ending on <em>other</em> synapses. Backpropagation, the rule that trains almost every artificial network, tells that early synapse to change by its input times an error sent back through the <strong>transpose of the forward weights</strong>: the feedback path would have to hold exact copies of the forward synapses' strengths. Lillicrap and colleagues describe the demand as “a precisely choreographed transport of synaptic weight information” <Src id="lillicrap14">Lillicrap et al. 2014</Src>. Can a network's hidden synapses learn without it?</Prose>

<Prose><strong>Nothing on this page is a claim about a brain, a patient or a device.</strong> Every number carries one of three marks: <strong>[source: …]</strong> read in a document, with its conditions, named there and linked to the technical references; <strong>[choice]</strong> picked by us; <strong>[ours]</strong> our own arithmetic or simulation. The task is made up and its quantities have no unit: inputs are standard-normal numbers, accuracies are shares of 2000 test examples, angles are in degrees.</Prose>

<Prose><strong>In brief</strong> [ours, ten fresh worlds, on this task and at this size: 20 inputs, 32 hidden units]. Training only the readout on 32 fixed random hidden units scores {mean('random features, 32')}, near chance; 1024 of them reach {mean('random features, 1024')}. <strong>Feedback alignment</strong>, which sends the error back through fixed random weights, reaches <strong>{mean('feedback alignment')}</strong> against backprop's <strong>{mean('backprop')}</strong>. Kolen–Pollack, whose feedback synapses learn, reached {mean('Kolen-Pollack')}. Feedback alignment works because the readout weights come to agree with the random feedback: lock the readout and it falls to {mean('feedback alignment, readout frozen')} on average while backprop with the same lock keeps {mean('backprop, readout frozen')} (but in {frozenOver} of ten worlds the locked version kept more than the .56 we had allowed, up to {f(frozenMax)}). <strong>Equilibrium propagation</strong> trains a different, settling network from two local products per synapse and reached <strong>{mean(EP)}</strong>; its estimate matched the true gradient at a tiny nudge (0.001) and was far off at the nudges that trained best, and it trained <em>better</em> than the exact gradient on the same network ({mean('exact gradient')}), for a reason we did not find. <strong>The simple rival wins:</strong> logistic regression on all products of input pairs, told only that pairs matter, reached <strong>{mean('pairwise rule')}</strong>. At larger scale, Bartunov and colleagues found feedback alignment and related rules “significantly worse than BP” on CIFAR and ImageNet <Src id="bartunov">Bartunov et al. 2018</Src>. None of the papers read here measures either rule in a brain. Three of the lines we fixed in advance failed ({failedLines.join(', ')}); section 4 explains L4, section 7 explains L9, and section 9 explains L11.</Prose>

<NewsroomFigure />

<Prose>The page uses one picture, <strong>the newsroom with no way back up the stairs</strong> [every number in it is a choice]. Twenty wire feeds come in; thirty-two reporters each write a piece from their own mix of the feeds; the editor builds the front page from the pieces, taking some of each; readers send complaints about the front page. Each reporter must learn how to change their mix. <strong>Backprop</strong> (top panel): the editor passes the complaints down in exactly the proportions in which each reporter's piece went into each story, so every reporter needs a copy of the editor's blending sheet. <strong>Feedback alignment</strong> (middle): complaints go down on a fixed, randomly drawn routing slip that has nothing to do with the blend. At first reporters change at random; but the editor keeps adjusting the blend from what reporters write, and reporters write what the slip pushes them towards, so the blend comes to agree with the slip. <strong>Equilibrium propagation</strong> (bottom): no slips at all. Reporters and editor talk both ways across one table, each listening as much as being listened to; the room settles on a page, the editor leans it slightly towards what readers wanted, the room settles again, and each reporter compares what they wrote before and after. A clerk who simply lists which pairs of feeds ran together on liked stories is the pairwise rule. Where the picture stops: reporters can read each other's notes; synapses cannot.</Prose>

<H2>{"1. A hidden synapse and an error far away"}</H2>

<CortexFigure />

<Prose>Read the schematic from the left. A pyramidal cell in a lower area sends its axon down into the white matter and across (amber) to a cell in a higher area, where it rises to layer IV and ends on a basal dendrite; the strength of that forward synapse lives at its end in the higher area. A <em>different</em> cell, deep in the higher area, sends an axon back (blue), up through the lower area to layer I, ending on the lower cell's apical dendrite. Lillicrap and colleagues point to such reciprocal connections within and between neocortical areas <Src id="lillicrap14">Lillicrap et al. 2014</Src>; the point here is only that the feedback synapse is a separate object with its own strength. <a href={anatomy}>Functional Neuroanatomy</a> and <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> give the anatomy and the synapse.</Prose>

<NetworkFigure />

<Prose>The network of this page is the smallest one with the problem. Twenty inputs x feed 32 hidden units through weights <M>{"W_{in}"}</M> and biases <M>{"b_{hid}"}</M>; each hidden unit applies tanh; two linear outputs <M>{"y_{out} = W_{out}\\,y_{hid} + b_{out}"}</M> are compared with a one-hot target <M>{"y^*"}</M> by the squared error <M>{"L = \\tfrac12\\lVert y_{out} - y^*\\rVert^2"}</M>, whose output error is <M>{"\\delta_{out} = y_{out} - y^*"}</M> [choice]. Look at the circled synapse <M>{"W_{in,ij}"}</M> and its dashed box. <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a> called a rule <strong>local</strong> if it uses only what is inside such a box: the synapse's input <M>{"x_j"}</M>, its own cell's activity, and whatever signal arrives <em>at its cell</em>. What signal would make this synapse change usefully?</Prose>

<H2>{"2. What backprop asks the synapse to know"}</H2>

<Prose><a href={backprop}>Backpropagation &amp; Automatic Differentiation</a> derives the answer by the chain rule; here is its result for this network. The hidden cell receives</Prose>

<Equation>{"\\delta_{hid} = \\left(W_{out}^{\\mathsf T}\\,\\delta_{out}\\right)\\odot\\left(1 - y_{hid}^2\\right)"}</Equation>

<Equation>{"\\Delta W_{in} = -\\eta_{syn}\\,\\delta_{hid}\\,x^{\\mathsf T}"}</Equation>

<Prose>where ⊙ multiplies element by element, <M>{"1 - y_{hid}^2"}</M> is the slope of tanh, and <M>{"\\eta_{syn}"}</M> is the learning rate. Everything in <M>{"\\Delta W_{in,ij}"}</M> is local except one factor, <M>{"(W_{out}^{\\mathsf T}\\delta_{out})_i"}</M>: it needs every entry of <M>{"W_{out}"}</M>'s column i, the strengths of the synapses <em>leaving</em> cell i. Delivered by a separate feedback pathway, those strengths would have to be copied onto the feedback synapses. That is the <strong>weight transport problem</strong>, named after Grossberg (1987) as cited by Liao, Leibo and Poggio <Src id="liao">Liao et al. 2016</Src>; Akrout and colleagues write that there is “no known pathway” by which synapses could transmit their weights <Src id="akrout">Akrout et al. 2019</Src>. Two further objections are often listed, separate phases for inference and learning and an error carried as a second signal <Src id="nokland">Nøkland 2016</Src>; this page keeps to weight transport.</Prose>

<BackwardFigure />

<Prose>In the left network the error runs back through <M>{"W_{out}^{\\mathsf T}"}</M> (blue), and the dashed red arrow marks the copy. In the right network the error runs back through a matrix <M>{"B_{fb}"}</M> (dashed blue) that is fixed and random; nothing is copied. Step through one update under each rule:</Prose>

<SynapseLab />

<Prose>Under backprop, step 3 lists the copied weights; under feedback alignment, step 3 lists the synapse cell's own feedback weights instead. With these numbers, chosen for the lab, the two signals into the three hidden cells point {f(labA.angle, 0)}° apart — the random feedback has not yet been made useful, which section 4 explains. The equilibrium-propagation option belongs to section 6; it uses a small settling network of the same shape.</Prose>

<H2>{"3. The task, and why the hidden layer must learn"}</H2>

<Prose>For any rule to matter, the hidden synapses must have something to find. In every world two hidden <strong>directions</strong> <M>{"u_1, u_2"}</M> (unit vectors in 20 dimensions) are drawn at random; an example x is 20 standard-normal numbers, and its class is 1 when <em>exactly one</em> of <M>{"u_1\\cdot x"}</M> and <M>{"u_2\\cdot x"}</M> is positive [choice].</Prose>

<TaskFigure />

<Prose>The drawing is the plane of those two numbers; the other 18 directions are noise. Class 1 (amber) fills two opposite quadrants. Flipping x to −x keeps the class (both signs flip) and is equally likely, and that settles what <strong>logistic regression</strong> on x can do: its convex loss is unchanged when every example of a class is replaced by its mirror, so its best weight vector is 0 and it scores the class share, {mean('linear readout')} [ours, the argument just given, and measured]. That is not true of every linear boundary. One threshold along <M>{"(u_1 + u_2)/\\sqrt2"}</M>, chosen for accuracy, reached <strong>{f(B.threshold.accuracy)}</strong> on {(B.threshold.draws / 1e6).toFixed(0)} million draws (right panel) [ours, creditlib.py], because class 0 spreads wider along that line than class 1. No learner here is told that line.</Prose>

<Prose>A hidden layer can do much better if it finds <M>{"u_1"}</M> and <M>{"u_2"}</M>. Random fixed hidden units with a trained readout show how much finding matters: with 32 tanh units and random biases the best ridge readout scored {mean('random features, 32')}, with 1024 units {mean('random features, 1024')} [ours]. A trap worth naming: tanh units with zero biases are odd functions of x, so they cannot see a class that ignores the sign of x; our first pilot scored chance that way, and the rival here gets random biases.</Prose>

<H2>{"4. Feedback alignment: send the error back through random synapses"}</H2>

<Prose>Lillicrap and colleagues replaced the transpose by “a matrix of fixed random weights, B” <Src id="lillicrap14">Lillicrap et al. 2014</Src>. For this network:</Prose>

<Equation>{"\\delta_{hid} = \\left(B_{fb}\\,\\delta_{out}\\right)\\odot\\left(1 - y_{hid}^2\\right)"}</Equation>

<Equation>{"\\Delta W_{in} = -\\eta_{syn}\\,\\delta_{hid}\\,x^{\\mathsf T},\\quad \\Delta W_{out} = -\\eta_{syn}\\,\\delta_{out}\\,y_{hid}^{\\mathsf T}"}</Equation>

<Prose><M>{"B_{fb}"}</M> (32 × 2) is drawn once per run from a normal distribution and never changes [choice]. The readout learns exactly as in backprop. Why should a random signal help? Their condition: the update helps on average when <M>{"\\delta_{out}^{\\mathsf T}W_{out}B_{fb}\\,\\delta_{out} > 0"}</M>, which says the signal sent, <M>{"B_{fb}\\delta_{out}"}</M>, lies within 90° of backprop's <M>{"W_{out}^{\\mathsf T}\\delta_{out}"}</M> (<Src id="lillicrap14">Lillicrap et al. 2014</Src>, their eq. 1; the journal version states the same condition, <Src id="lillicrap">Lillicrap et al. 2016</Src>). At the start it need not. It becomes true because <M>{"W_{out}"}</M> changes.</Prose>

<Prose>The one-cell chain shows it exactly. Take one input, one hidden and one output unit, all linear, <M>{"y_{out} = W_{out}W_{in}x"}</M>, feedback weight <M>{"B_{fb}"}</M>, and follow the average updates as a differential equation in time (<a href={ode}>Ordinary Differential Equations &amp; Linear Systems</a> covers such equations). With <M>{"\\delta_{out} = y_{out} - y^*"}</M>:</Prose>

<Equation>{"\\frac{dW_{in}}{dt} = -\\eta_{syn}B_{fb}\\langle\\delta_{out}x\\rangle"}</Equation>

<Equation>{"\\frac{dW_{out}}{dt} = -\\eta_{syn}W_{in}\\langle\\delta_{out}x\\rangle"}</Equation>

<Prose>Multiply the second by <M>{"B_{fb}"}</M> and compare with <M>{"\\tfrac{d}{dt}\\tfrac12W_{in}^2 = W_{in}\\,dW_{in}/dt"}</M>: both equal <M>{"-\\eta_{syn}B_{fb}W_{in}\\langle\\delta_{out}x\\rangle"}</M>. So <M>{"2B_{fb}W_{out} - W_{in}^2"}</M> never changes [ours, derivation]; Lillicrap and colleagues state the matrix form, BW + WᵀBᵀ equal to W₀W₀ᵀ plus a constant matrix <Src id="lillicrap14">Lillicrap et al. 2014</Src>. Started at zero, <M>{"B_{fb}W_{out} = W_{in}^2/2 \\ge 0"}</M>: <M>{"W_{out}"}</M> takes the sign of <M>{"B_{fb}"}</M>, and then the condition above holds. Conditions: average (not single-example) updates, continuous time, linear units, a start near zero; Lillicrap and colleagues note a small region of starts that goes to bad solutions <Src id="lillicrap14">Lillicrap et al. 2014</Src>.</Prose>

<FlowFigure />

<Prose>The flow field is that chain with <M>{"B_{fb}"}</M> = 1 and target y* = x [ours, checks.py]. Arrows show the average change of <M>{"(W_{in}, W_{out})"}</M>; the solid curves are the solutions <M>{"W_{in}W_{out} = 1"}</M>. The amber path from the origin climbs the dashed parabola <M>{"2W_{out} - W_{in}^2 = 0"}</M> and stops on the upper-right curve, where <M>{"W_{out}"}</M> has <M>{"B_{fb}"}</M>'s sign (a small Euler step drifted the kept quantity by at most {sci(B.conserved_drift, 1)}). If <M>{"W_{out}"}</M> could not move, nothing would make the random feedback useful. That is a claim we can test.</Prose>

<ControlFigure />

<AlignmentLab />

<Prose>The lab replays world 3101 [ours, saved runs]. Lillicrap and colleagues describe the same course on their own networks: the angle between the two signals starts near 90°, shrinks, and never reaches zero <Src id="lillicrap">Lillicrap et al. 2016</Src>. In ours, with the readout learning, the angle between feedback alignment's hidden signal and backprop's starts near 90° (over the first ten minibatches, {f(Math.min(...firstAngles), 0)}° to {f(Math.max(...firstAngles), 0)}° across the ten worlds) and falls to {f(Math.min(...lastAngles), 0)}° to {f(Math.max(...lastAngles), 0)}° by the last epoch [ours]. Switch to “frozen”: the readout stays at its random start, the angle falls much less (ending at {f(credit.labB.frozen.angle_epoch.at(-1), 0)}° against {f(credit.labB.fa.angle_epoch.at(-1), 0)}°), and test accuracy ends at {f(credit.labB.frozen.test.at(-1))} instead of {f(credit.labB.fa.test.at(-1))}. Over the ten worlds, feedback alignment with the readout locked scored {mean('feedback alignment, readout frozen')}, backprop with the same lock {mean('backprop, readout frozen')}: difference {dif('BP frozen - FA frozen')} [ours]. The locked readout removes exactly the cause the chain predicts, and almost all of the gain goes with it. Not all: our line asked the locked version to stay at or below .56 in every world, and it scored above that in {frozenOver} worlds (up to {f(frozenMax)}), so the line failed; a little hidden learning survives without alignment in some worlds, which the chain does not explain (not studied further).</Prose>

<Prose>Two relatives, scored in section 8. <strong>Sign symmetry</strong> feeds back only the signs of <M>{"W_{out}^{\\mathsf T}"}</M>, with fixed magnitudes; Liao and colleagues found that “the signs of feedback weights do matter” and their magnitudes do not, with normalisation tricks <Src id="liao">Liao et al. 2016</Src>. It still transports one bit per weight. <strong>Kolen–Pollack</strong> lets each feedback synapse learn by the same local rule as its forward partner plus the same decay: <M>{"\\Delta B_{fb} = -\\eta_{syn}(y_{hid}\\delta_{out}^{\\mathsf T} + \\lambda_{KP}B_{fb})"}</M>, while <M>{"W_{out}"}</M> gets <M>{"-\\eta_{syn}(\\delta_{out}y_{hid}^{\\mathsf T} + \\lambda_{KP}W_{out})"}</M>; the difference <M>{"W_{out} - B_{fb}^{\\mathsf T}"}</M> then shrinks by a factor <M>{"1 - \\eta_{syn}\\lambda_{KP}"}</M> each step, so the feedback becomes the transpose without being copied (<Src id="akrout">Akrout et al. 2019</Src>, section 5, after Kolen and Pollack 1994 as cited there). The price is a feedback synapse that learns at the same rate and decay as its forward partner. <strong>Direct feedback alignment</strong> sends the output error through its own random matrix straight to every hidden layer <Src id="nokland">Nøkland 2016</Src>; this page's network has one hidden layer, and practice 2 asks what that implies.</Prose>

<Prose>The drawing puts the four feedback paths side by side, as a corner of the matrix that carries the output error back to the hidden cells: four hidden cells (rows) by the two outputs (columns), shaded by sign, the forward weights the same in every grid. Backprop’s grid is the transpose of the forward weights, copied exactly (salmon, because that copy is the problem). Feedback alignment’s numbers are random and never change. Sign symmetry keeps only the signs of the forward weights, here ±0.5, so each feedback synapse must still agree with its partner on one bit. Kolen–Pollack’s grid started random and, after learning with the shared update and decay, sits close to backprop’s without any copying.</Prose>

<FeedbackFigure />

<Prose>Feedback alignment still needs something at each hidden cell: an error signal, separate from its activity, arriving from somewhere. Could the activities themselves carry the error?</Prose>

<H2>{"5. A network that settles: energy and equilibrium"}</H2>

<Prose>Equilibrium propagation works on a different kind of network: one whose answer is the state it settles into. <a href={ebm}>Energy-Based Models</a> used an energy as a score to be sampled from; here an energy is minimised over the <em>state</em> of the network, deterministically, for one clamped input, much like the recall of <a href={hopfield}>Modern Hopfield Networks</a>.</Prose>

<SettlingFigure />

<Prose>The input x is clamped (squares). Hidden activities <M>{"y_{hid}"}</M> and outputs <M>{"y_{out}"}</M> are numbers between 0 and 1. Every hidden–output connection is two-way with <em>one</em> weight: the same <M>{"W_{out}"}</M> entry carries the hidden unit's influence up and the output's influence down. Scellier and Bengio's energy, in our symbols (<Src id="scellier">Scellier and Bengio 2017</Src>, their eq. 1):</Prose>

<Equation>{"\\begin{aligned}E_{net} = {}&\\tfrac12\\lVert y_{hid}\\rVert^2 + \\tfrac12\\lVert y_{out}\\rVert^2\\\\ &- \\bar y_{hid}^{\\mathsf T}(W_{in}x + b_{hid})\\\\ &- \\bar y_{out}^{\\mathsf T}(W_{out}\\,\\bar y_{hid} + b_{out})\\end{aligned}"}</Equation>

<Prose>where a bar means <M>{"\\mathrm{clip}_0^1"}</M>, the unit's curve (inset): 0 below 0, the value itself between, 1 above. The state moves downhill, <M>{"y \\leftarrow \\mathrm{clip}_0^1\\!\\left(y - \\varepsilon_{settle}\\,\\partial E_{net}/\\partial y\\right)"}</M>, which for a hidden unit off the clip reads <M>{"y_{hid} \\leftarrow y_{hid} + \\varepsilon_{settle}\\,(W_{in}x + b_{hid} + W_{out}^{\\mathsf T}\\bar y_{out} - y_{hid})"}</M>: a leaky unit pulled towards its total input, from below and from above. The clip after each step is Scellier and Bengio's eq. 43 <Src id="scellier">Scellier and Bengio 2017</Src>; the settling step <M>{"\\varepsilon_{settle}"}</M> = 0.5 is theirs too, and 40 steps is our choice [choice]. The settled outputs are the prediction.</Prose>

<H2>{"6. Equilibrium propagation: free, then nudged"}</H2>

<Prose>Training adds a gentle pull. The total energy is <M>{"E_{tot} = E_{net} + \\beta_{nudge}L"}</M>: with <M>{"\\beta_{nudge}"}</M> = 0 the network settles freely to the <strong>free state</strong>; then <M>{"\\beta_{nudge}"}</M> is set to a small positive number, which adds a force <M>{"\\beta_{nudge}(y^* - y_{out})"}</M> on the outputs only, and the network settles again to the <strong>nudged state</strong>. The change starts at the outputs and spreads back to the hidden units through the same two-way weights.</Prose>

<PhasesFigure />

<SettleLab />

<Prose>Slide the nudge in the lab [ours, live]: the outputs move towards their targets and hidden unit h1 shifts with them; h2 sits on the clip at 0 and does not move. Each synapse then changes by the difference of two products of its own two activities, one stored at the free state and one at the nudged state (<Src id="scellier">Scellier and Bengio 2017</Src>, eq. 10):</Prose>

<Equation>{"\\Delta W_{in,ij} = \\frac{\\eta_{syn}}{\\beta_{nudge}}\\left(\\bar y^{\\,nudged}_{hid,i} - \\bar y^{\\,free}_{hid,i}\\right)x_j"}</Equation>

<Equation>{"\\Delta W_{out,ki} = \\frac{\\eta_{syn}}{\\beta_{nudge}}\\left(\\bar y^{\\,nudged}_{out,k}\\,\\bar y^{\\,nudged}_{hid,i} - \\bar y^{\\,free}_{out,k}\\,\\bar y^{\\,free}_{hid,i}\\right)"}</Equation>

<Prose>It is local in space, pre and post of one synapse, but needs a memory across the switch. Why is it the gradient? Treat “the total energy at the settled state” as a function of the weights and of <M>{"\\beta_{nudge}"}</M>. Because the state is settled, the energy does not change when the state moves a little, so the derivative of that settled energy with respect to <M>{"\\beta_{nudge}"}</M> is just <M>{"L"}</M> at the settled state, and its derivative with respect to a weight is just <M>{"\\partial E_{tot}/\\partial W"}</M> at the settled state. Taking the two derivatives in either order gives the same result (mixed partial derivatives agree; see <a href={multi}>Multivariate Calculus &amp; Gradients</a>), so</Prose>

<Equation>{"\\begin{aligned}\\frac{\\partial L(\\text{free})}{\\partial W} = \\lim_{\\beta_{nudge}\\to 0}\\frac{1}{\\beta_{nudge}}\\Big(&\\frac{\\partial E_{tot}}{\\partial W}\\Big|_{\\text{nudged}}\\\\ &- \\frac{\\partial E_{tot}}{\\partial W}\\Big|_{\\text{free}}\\Big)\\end{aligned}"}</Equation>

<Prose>and with <M>{"\\partial E_{net}/\\partial W_{in,ij} = -\\bar y_{hid,i}x_j"}</M> the update above is minus this gradient (<Src id="scellier">Scellier and Bengio 2017</Src>, Theorem 1; the short argument is ours). The conditions belong to the statement: the settled state must be an exact strict minimum that moves smoothly with the weights and <M>{"\\beta_{nudge}"}</M> (the implicit function theorem, used in <a href={imaml}>Implicit MAML</a>); both phases must reach the same minimum; the couplings must be symmetric; and <M>{"\\beta_{nudge} \\to 0"}</M>. Scellier and Bengio call the symmetric weights “a troubling issue” from a biological perspective <Src id="scellier">Scellier and Bengio 2017</Src>. Fully clamping the outputs instead of nudging them gives the older contrastive Hebbian learning, which they show optimises a different and less sound objective <Src id="scellier">Scellier and Bengio 2017</Src>.</Prose>

<H2>{"7. Limit and finite step"}</H2>

<Prose>The theorem is a limit. A computer uses a finite nudge and a finite number of settling steps. Two expansions say what to expect when the products change smoothly with <M>{"\\beta_{nudge}"}</M>: the one-sided difference is off by a term proportional to <M>{"\\beta_{nudge}"}</M>; the <strong>symmetric</strong> estimate, (state at +β minus state at −β) ÷ 2β, cancels it and is off only by a term in <M>{"\\beta_{nudge}^2"}</M> (<Src id="laborieux">Laborieux et al. 2021</Src>, appendix). To test this we need the exact gradient of L at the free state. For units off the clip the free state solves a linear system whose matrix is the identity minus the coupling between hidden and output units; differentiating it gives a second system with the same matrix and <M>{"\\partial L/\\partial y"}</M> on the right, whose solution (the adjoint) yields every weight's gradient (a linear solve; see <a href={decomp}>Matrix Decompositions</a>). It agrees with finite differences of L to a relative gap of {sci(credit.labC.worst_fd_gap)} or less on world 3101 [ours, checks.py].</Prose>

<NudgeLab />

<Prose>The design pilot, on another snapshot of the network, showed the textbook picture: the one-sided error shrinking in proportion to β and the symmetric one faster [ours, design pilot]. The snapshots of the final runs, taken after 20 epochs of training, did not [ours, saved runs]. On world 3101 (the lab) the one-sided error was {f(est(2000, false, 0.5).rel, 2)} at β = 0.5 and still {f(est(2000, false, 0.01).rel, 2)} at 0.01; the symmetric estimate reached {f(est(2000, true, 0.01).rel, 2)} at 0.01. A relative error near or above 1 means the estimate is no closer to the gradient than zero is. Across the ten worlds, with full settling and the symmetric nudge, the error was below 0.01 at β = 0.01 in {sh01ok} worlds, above 1 at β = 0.1 in {shOver1}, and at most {sci(shMax001)} at β = 0.001 in every world [ours, checks.py]. So the theorem holds on these networks, but its limit is reached only at nudges far smaller than the ones equilibrium propagation trained with (section 8 chose β = {CH(EP).beta}). Seen after the final runs: we suspected examples with shallow minima (a smallest eigenvalue near the guard) and tested it by leaving them out; the error at β = 0.01 stayed between {f(Math.min(...shStable), 4)} and {f(Math.max(...shStable), 2)} across worlds, so that is not the reason. Units crossing a clip under the nudge are another candidate, not tested. Set the free phase to 20 steps in the lab: an unsettled free state looks like a nudge, and dividing by a small β magnifies it ({f(est(20, false, 0.01).rel, 1)} at β = 0.01).</Prose>

<H2>{"8. The experiment"}</H2>

<ExperimentFigure />

<Prose>Every arm's settings were chosen on two settings worlds (3191 and 3192, training on 1500 examples and scoring on the other 500), frozen, and run once on each of ten final worlds 3101–3110 with 2000 training and 2000 test examples [choice]. Where a chosen setting sat at the end of its list, the list was widened before the finals for every arm with that kind of dial; one list was not widened for time (the symmetric nudge, β up to 1), and random features with 32 units kept the smallest ridge tried even after widening (its scores were flat from 10⁻⁴ to 1); both are marked “as searched”. Networks of one run start from the same initial weights where their shapes agree. Feed-forward networks trained for 200 epochs, settling networks for 100, all in minibatches of 32. The two families are ranked only within themselves: feedback alignment and its relatives against backprop on the feed-forward network, equilibrium propagation against the <strong>guarded exact-gradient arm</strong>, which is backprop on the settling network (the recurrent-backprop gradient at the free state, from section 7). That arm skips an example whose matrix is nearly singular (smallest eigenvalue below 0.01); without the guard it diverged in the design pilot.</Prose>

<LoopFigure />

<Prose>Every network trains by one of the two loops in the drawing. In the <strong>feed-forward</strong> loop (left), each step takes a <strong>minibatch of 32</strong> examples, runs the <strong>forward pass</strong>, forms the <strong>output error δ</strong>, sends the <strong>hidden signal</strong> back (through the transpose of <M>{"W_{out}"}</M> for backprop, through <M>{"B_{fb}"}</M> for feedback alignment and Kolen–Pollack, through the signs for sign symmetry), and then <strong>updates the weights</strong>. In the <strong>settling</strong> loop (right), the same minibatch settles <strong>free, 40 steps</strong>, then <strong>nudged, 10 steps</strong> (twice, at +β and −β, for the symmetric estimate); each synapse forms its <strong>products ÷ β</strong>, and the weights are updated. The guarded exact-gradient arm runs the same free phase and replaces the nudged phase and the products with the linear solve of section 7.</Prose>

<WorldsFigure note title="Feed-forward network" arms={['backprop', 'feedback alignment', 'sign symmetry', 'Kolen-Pollack', 'feedback alignment, readout frozen', 'backprop, readout frozen']} names={{ 'Kolen-Pollack': 'Kolen–Pollack', 'feedback alignment': 'feedback align.', 'feedback alignment, readout frozen': 'FA, locked', 'backprop, readout frozen': 'BP, locked' }} />

<WorldsFigure title="Settling network" arms={['EP, one-sided', 'EP, symmetric', 'exact gradient']} names={{ 'exact gradient': 'exact (guarded)' }} />

<Prose>On the feed-forward network, backprop minus feedback alignment was {dif('BP - FA')}, {settled('BP - FA')} [ours]; Kolen–Pollack minus feedback alignment {dif('KP - FA')}; backprop minus sign symmetry {dif('BP - SS')}. On the settling network, {EP === 'EP, one-sided' ? 'one-sided' : 'symmetric'} equilibrium propagation (the variant chosen on the settings worlds) minus the guarded exact-gradient arm was {dif('EP - exact gradient')}, {settled('EP - exact gradient')}; one-sided minus symmetric {dif('EP one-sided - EP symmetric')} (symmetric searched with β up to 1 only). The guard skipped at most {f(100 * skipMax, 1)} % of the examples in any epoch of any world{weak.length ? `, more than 5 % in world${weak.length > 1 ? 's' : ''} ${weak.join(', ')}, where the reference is weak` : ', so no world has a weak reference'} [ours]. {Object.keys(clipRuns).length ? <>A side run on one world, not a test of the cause, never skipped and clipped the gradient's length to 1 instead [choice]; it gave {Object.entries(clipRuns).map(([w, v]) => `${f(v)} (world ${w})`).join(', ')} against the guarded arm's {Object.keys(clipRuns).map(w => f(credit.worlds[w].acc['exact gradient'])).join(', ')}.</> : null} Why equilibrium propagation trained better than the guarded exact gradient was not tested: units pulled off the clip by a finite nudge, the guard's skips and step instability are all candidates.</Prose>

<Table caption="All arms, ten final worlds: mean test accuracy with 95 % t interval, and mean training accuracy where it applies. Different networks; not a ranking across them." headings={['arm (network)', 'test accuracy', '95 % interval', 'train accuracy']} rows={[
  ['linear readout: logistic regression on x', mean('linear readout'), ci('linear readout'), '—'],
  ['random features, 32 (fixed tanh units, ridge readout; ridge as searched)', mean('random features, 32'), ci('random features, 32'), '—'],
  ['random features, 1024 (fixed tanh units, ridge readout)', mean('random features, 1024'), ci('random features, 1024'), '—'],
  ['pairwise rule: logistic regression on x and all products', mean('pairwise rule'), ci('pairwise rule'), '—'],
  ['backprop (feed-forward)', mean('backprop'), ci('backprop'), tr('backprop')],
  ['feedback alignment (feed-forward)', mean('feedback alignment'), ci('feedback alignment'), tr('feedback alignment')],
  ['sign symmetry (feed-forward)', mean('sign symmetry'), ci('sign symmetry'), tr('sign symmetry')],
  ['Kolen–Pollack (feed-forward)', mean('Kolen-Pollack'), ci('Kolen-Pollack'), tr('Kolen-Pollack')],
  ['feedback alignment, readout locked (feed-forward)', mean('feedback alignment, readout frozen'), ci('feedback alignment, readout frozen'), tr('feedback alignment, readout frozen')],
  ['backprop, readout locked (feed-forward)', mean('backprop, readout frozen'), ci('backprop, readout frozen'), tr('backprop, readout frozen')],
  ['equilibrium propagation, one-sided (settling)', mean('EP, one-sided'), ci('EP, one-sided'), tr('EP, one-sided')],
  ['equilibrium propagation, symmetric, β up to 1 as searched (settling)', mean('EP, symmetric'), ci('EP, symmetric'), tr('EP, symmetric')],
  ['guarded exact gradient, backprop on the settling network', mean('exact gradient'), ci('exact gradient'), tr('exact gradient')],
  ['limit: told the two directions (never ranked)', mean('limit'), ci('limit'), '—'],
]} limit={14} />

<Prose>The pairwise rule minus backprop was {dif('pairwise - BP')}, {settled('pairwise - BP')}: {Dd['pairwise - BP'].lo > 0 ? 'the hand-made rival is ahead' : Dd['pairwise - BP'].hi < 0 ? 'backprop is ahead' : 'neither is ahead'} [ours]. Feedback alignment minus 1024 random features was {dif('FA - random features 1024')}; equilibrium propagation minus 1024 random features {dif('EP - random features 1024')}. The networks fit their training sets more closely than the test sets: train {tr('backprop')} against test {mean('backprop')} for backprop, {tr(EP)} against {mean(EP)} for equilibrium propagation.</Prose>

<H2>{"9. Is the simulation right?"}</H2>

<Prose>The exact gradient agreed with finite differences (section 7). On every final world, the symmetric estimate at β = 0.01 with full settling had cosine {f(Math.min(...cosSym), 5)} or more with the exact gradient, and the one-sided error at β = 0.5 was {f(Math.min(...ratios), 1)} to {f(Math.max(...ratios), 1)} times its error at β = 0.01 [ours]. Halving the settling step to 0.25 with twice the steps gave {Object.entries(J.halfstep).map(([w, r]) => `${f(r.half)} against ${f(r.finals)} (world ${w})`).join(', ')} for {EP === 'EP, one-sided' ? 'one-sided' : 'symmetric'} equilibrium propagation [ours]. {Object.keys(J.long).length ? <>Three times the training gave, for backprop, feedback alignment, equilibrium propagation and the guarded exact gradient: {Object.entries(J.long).map(([w, r]) => `world ${w}: ${f(r.backprop)}, ${f(r['feedback alignment'])}, ${f(r[EP])}, ${f(r['exact gradient'])}`).join('; ')} [ours].</> : null} In world 3101 backprop and feedback alignment had tied exactly in the final run ({f(w1.backprop)}); with three times the training backprop fell to {f(LG[3101].backprop)} while feedback alignment kept {f(LG[3101]['feedback alignment'])}, so the sign of their difference changed and line L11 failed; backprop's training accuracy was already {tr('backprop')} on average, and the fall looks like overfitting (seen after the final runs, not tested). The other signs held. The estimator line L9 failed for the reason in section 7. Every line was fixed before the finals:</Prose>

<Table caption="Lines fixed before the final runs, and their results" headings={['line', 'what it asked', 'result']} rows={[
  ['L1', 'linear readout within .5 ± .02', passed('L1')],
  ['L2', 'feedback alignment beats 1024 random features by at least .10, settled', passed('L2')],
  ['L3', 'feedback alignment within .03 of backprop (upper end of the interval)', passed('L3')],
  ['L4', 'locked readout: FA at most .56 in every world; BP − FA at least .25, settled', passed('L4')],
  ['L5', 'alignment angle above 70° at first, below 60° at the end, every world', passed('L5')],
  ['L6', 'pairwise rule ahead of backprop, settled', passed('L6')],
  ['L7', 'equilibrium propagation at least .80, and ahead of 1024 random features by .08, settled', passed('L7')],
  ['L8', 'equilibrium propagation against the guarded exact-gradient arm', `${sg(Dd['EP - exact gradient'].mean)}, ${settled('EP - exact gradient')}; cause not tested (no direction was predicted)`],
  ['L9', 'estimator: symmetric cosine at least .999 at β .01; one-sided error 5× smaller at β .01 than at .5', passed('L9')],
  ['L10', 'half the settling step changes EP accuracy by less than .02 (worlds 3101 and 3102; planned 3101–3103)', passed('L10')],
  ['L11', 'three times the training keeps the signs of BP − FA, pairwise − BP, EP − exact (worlds 3101 and 3102; planned 3101–3103)', passed('L11')],
]} />

<H2>{"10. What the hidden units learned"}</H2>

<PlaneFigure />

<Prose>A random weight vector puts about 2 of its 20 dimensions, a share of 0.1, in the plane of <M>{"u_1, u_2"}</M>; the untrained networks show {f(J.plane_share.untrained, 2)}. After training, backprop's hidden units put {f(J.plane_share.backprop, 2)} of their squared weight in that plane and feedback alignment's {f(J.plane_share['feedback alignment'], 2)}; equilibrium propagation's {f(J.plane_share['EP, one-sided'], 2)} [ours]. The rules that work find the two directions; that is what the readout alone cannot do.</Prose>

<H2>{"11. Costs"}</H2>

<StoreFigure />

<Prose>Counted as multiply-adds per training example for this 20–32–2 size [ours, judge.py; rule in the README]: backprop and feedback alignment {ops.backprop}, Kolen–Pollack {ops['Kolen-Pollack']} (its feedback weights learn too), one-sided equilibrium propagation {ops['EP, one-sided']} and symmetric {ops['EP, symmetric']} (each settling step passes activity both ways through <M>{"W_{out}"}</M>), the exact gradient {opsExact} plus a linear solve. On a computer equilibrium propagation costs the most operations of the local rules; Scellier and Bengio expect its advantage, if any, on analog hardware that settles physically <Src id="scellier">Scellier and Bengio 2017</Src>. Published results at larger scale, each in its authors' setting: on handwritten digits (a 784–1000–10 network, 10,000 test images), Lillicrap and colleagues report mean test errors over 20 runs of 2.4 % for backprop and 2.1 % for feedback alignment, against 7.2 % when only the last layer learns <Src id="lillicrap">Lillicrap et al. 2016</Src>; on ImageNet with ResNet-18, Akrout and colleagues report top-1 errors of 97.4 % for feedback alignment, 39.2 % for sign symmetry, 29.2 % for Kolen–Pollack and 30.1 % for backprop <Src id="akrout">Akrout et al. 2019</Src>; Laborieux and colleagues report 11.7 % on CIFAR-10 for equilibrium propagation with symmetric nudging against 86 % with a nudge of one sign <Src id="laborieux">Laborieux et al. 2021</Src>. Hardware with on-chip learning is the subject of <a href={neuromorphic}>Neuromorphic Computing</a>.</Prose>

<H2>{"12. Feasible is not shown: what each rule assumes about a brain"}</H2>

<Table caption="What each rule needs, and what the sources read say about it" headings={['rule', 'needs at the synapse', 'needs in the circuit', 'evidence in the sources read']} rows={[
  ['backprop', 'the transpose of the forward weights', 'a feedback path holding copies', 'implausible by the weight transport argument'],
  ['feedback alignment', 'an error signal at each hidden cell', 'random feedback; a readout free to align', 'a model; no measurement reported'],
  ['sign symmetry', 'an error signal; feedback signs matching', 'sign agreement set up somehow', 'a model; no measurement reported'],
  ['Kolen–Pollack', 'an error signal; feedback synapses that learn', 'equal rates and decay in both paths', 'a model; no measurement reported'],
  ['equilibrium propagation', 'its own two activities at two times', 'symmetric couplings; a settling time; a phase switch', 'a model; no measurement reported'],
]} />

<Prose>Each proposal moves the biological burden rather than removing it [ours, from the sources read]. One proposal places the error signal in the cell’s own anatomy. In neocortical pyramidal cells, input from lower areas arrives largely on the basal dendrites near the cell body, while feedback from higher areas reaches the distal apical tuft in layer I, far away.</Prose>

<DendriteFigure />

<Prose>Read the drawing from the bottom: the amber forward axons end on basal dendrites in layer V, next to the cell body, and their sum drives the cell’s output down its axon; the blue feedback axons run in along layer I and end on the tuft, the far end of the apical dendrite, where long calcium plateaus start. On the right is the same cell as the two-compartment unit of a model: forward input <M>{"W_{in}x"}</M> below, feedback <M>{"B_{fb}\\delta_{out}"}</M> above. Guerguiev, Lillicrap and Richards built networks of such units: the basal compartment sums the forward input, the apical one receives the feedback, and the separation lets each hidden layer form a local error signal from its feedback, even when the feedback weights into the apical compartment are random, as in feedback alignment; the apical plateau potentials are their biological motivation <Src id="guerguiev">Guerguiev et al. 2017</Src>. On handwritten digits their network beat a single-layer network and used its layers to build hierarchical representations <Src id="guerguiev">Guerguiev et al. 2017</Src>. The drawing shows where a separate error signal could arrive; it does not show that one does.</Prose>

<Prose>It is a model too. Lillicrap and colleagues add one fact that bears on sparse wiring: with half of the forward and half of the feedback connections removed at random, so that a given pair of cells had only a 25 % chance of being connected both ways, feedback alignment still reached 2.4 % test error on their digits task over 20 runs <Src id="lillicrap">Lillicrap et al. 2016</Src>. Less symmetric feedback does not prove that a rule runs in a brain; and the proposals do not share convergence conditions: feedback alignment's argument needs a readout that can move and a start near zero, equilibrium propagation's needs exact minima, symmetric weights and a vanishing nudge. A test would look different for each: does silencing feedback onto apical dendrites stop learning in the lower area; do feedback synapses come to match forward ones over learning; does a synapse's change depend on its activity before and after a teaching signal arrives?</Prose>

<H2>{"13. What the engineer does differently"}</H2>

<Table caption="Ways to train the hidden layer on this task, what each needs, and where it is enough" headings={['way', 'needs', 'enough when', 'misleads when']} rows={[
  ['readout alone, random features', 'nothing beyond the readout', 'the features happen to fit', 'the rule hides in a few directions'],
  ['pairwise rule', 'knowing that pairs matter', 'the rule is second order', 'higher-order rules'],
  ['backprop', 'the transpose on the way back', 'the hardware can read weights backwards', 'claimed as a brain mechanism'],
  ['feedback alignment', 'a fixed random matrix, a plastic readout', 'shallow networks like this one', 'deep or convolutional networks at scale (published)'],
  ['Kolen–Pollack', 'feedback that learns with matched rate and decay', 'feedback alignment falls short', 'rates cannot be matched'],
  ['equilibrium propagation', 'symmetric couplings, settling, a small nudge', 'a substrate that settles physically', 'settling is cut short or the nudge is large'],
]} />

<Prose>First check the plain answers: the readout alone and the pairwise rule. If hidden learning is needed and the hardware cannot read a weight matrix backwards, a fixed random feedback matrix trained this shallow network almost as well as backprop, at the cost of keeping the readout plastic. If the substrate settles on its own, equilibrium propagation needs symmetric couplings, a settled free phase, and either a small nudge or the symmetric estimate.</Prose>

<H2>{"14. Where the description stops"}</H2>

<Prose>One task, one hidden layer, 20 inputs and 32 hidden units; rates, not spikes (<a href={snn}>Spiking Neural Networks</a> trains spiking cells); no depth study of our own, so the published scale results stand as published; no hardware; a squared-error loss for all networks. Prediction-error networks that approximate backprop belong to <a href={predictive}>Predictive Coding &amp; Free Energy Principle</a>.</Prose>

<H2>{"15. The answer"}</H2>

<Prose>Can hidden synapses learn without the transpose? <strong>On this task, at this size, yes.</strong> Feedback alignment reached {mean('feedback alignment')} against backprop's {mean('backprop')} [ours], because the readout came to agree with the random feedback (locked readout: {mean('feedback alignment, readout frozen')}). Kolen–Pollack, with learning feedback, reached {mean('Kolen-Pollack')}. Equilibrium propagation reached {mean(EP)} on its settling network, ahead of the guarded exact-gradient arm ({mean('exact gradient')}, difference {dif('EP - exact gradient')}); its update matched the gradient only at a nudge of 0.001, not at the nudge it trained with, and why the finite nudge trained better was not found. Three lines fixed in advance failed: the locked readout kept more than .56 in {frozenOver} worlds (L4), the estimator check (L9), and one sign under longer training (L11). Both beat 32 or 1024 random features ({mean('random features, 32')}, {mean('random features, 1024')}). <strong>The pairwise rule</strong>, told only that pairs of inputs matter, scored {mean('pairwise rule')}. At scale, published comparisons put feedback alignment “significantly worse than BP” <Src id="bartunov">Bartunov et al. 2018</Src>. Each rule shifts what a brain would need; none of the sources read measures one in a brain.</Prose>

<section className="lesson-ending lesson-ending--run" data-lesson-ending="run">
<H2>{"Run it yourself"}</H2>
<Prose>The programs need Python 3 with NumPy and scikit-learn. <code>creditlib.py</code> holds the task, both networks and every rule; <code>settings.py</code> chose the settings on the settings worlds; <code>finals.py</code> runs one final world; <code>checks.py</code> runs the threshold check, the flow field, the estimator grid and the step and length checks; <code>judge.py</code> applies the lines and prints the summary below.</Prose>
<Program file="creditlib.py" />
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />
<H3>{"What the plan said and what was run"}</H3>
<Prose>The plan, settings lists, lines and seeds were fixed before the final runs. Lists that put a choice at an end were widened before the finals; the symmetric nudge's list (β up to 1) was not, for time. The exact-gradient arm's learning-rate list was widened downwards before the finals at a design reviewer's request. To stay within the processor budget, the half-step check and the three-times-longer training ran on two worlds (3101 and 3102) instead of three, and the clipped-length side run on world 3101 only. The first attempt at world 3101 was stopped by a time limit that also counted its wait for a free processor; it was run again unchanged, and only the complete run is used. Nothing was changed after a final result.</Prose>
</section>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. One feedback-alignment update by hand"}</H3>
<Prose>A 2–2–1 linear network (no tanh): <M>{"W_{in} = \\begin{pmatrix}1 & 0\\\\ 0.5 & 1\\end{pmatrix}"}</M>, <M>{"W_{out} = (1,\\ -1)"}</M>, <M>{"B_{fb} = (1,\\ 0.5)^{\\mathsf T}"}</M>, one example x = (1, 1) with target 0. Compute the signal backprop sends to the two hidden units, the signal feedback alignment sends, and the angle between them. Does the condition of section 4 hold for this example?</Prose>
<details><summary>Hint</summary><Prose>First the hidden activities and the output error, then multiply the error by the transpose of the readout and by the feedback matrix.</Prose></details>
<details><summary>Solution</summary><Prose>Hidden activities (1, 1.5), output 1 − 1.5 = −0.5, error −0.5. Backprop sends (1, −1)ᵀ × (−0.5) = (−0.5, 0.5); feedback alignment sends (1, 0.5)ᵀ × (−0.5) = (−0.5, −0.25). Their dot product is 0.25 − 0.125 = 0.125; their lengths are 0.707 and 0.559, so the cosine is 0.316 and the angle about 71.6°. The condition δ W<sub>out</sub> B<sub>fb</sub> δ &gt; 0 reads 0.25 × (1 × 1 − 1 × 0.5) = 0.125 &gt; 0: it holds, so this step helps on average even before any alignment.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Direct and indirect"}</H3>
<Prose>Write direct feedback alignment's update for the first hidden layer of a network with two hidden layers, using a random matrix for each layer. Then show that with one hidden layer it is the same rule as feedback alignment.</Prose>
<details><summary>Hint</summary><Prose>In direct feedback alignment the output error reaches each hidden layer through its own fixed matrix, without passing through the layers above.</Prose></details>
<details><summary>Solution</summary><Prose>With hidden layers h₁ and h₂, direct feedback alignment gives the first layer (D₁ δ<sub>out</sub>) ⊙ slope(h₁) and the second (D₂ δ<sub>out</sub>) ⊙ slope(h₂), where D₁ and D₂ are fixed random matrices with one column per output (D₁ has a row per unit of h₁). Feedback alignment instead gives the first layer (B₁ ((B₂ δ<sub>out</sub>) ⊙ slope(h₂))) ⊙ slope(h₁), where B₂ maps the outputs to h₂ and B₁ maps h₂ to h₁: the signal passes through the second layer. With one hidden layer there is no layer in between: both rules send (B<sub>fb</sub> δ<sub>out</sub>) ⊙ slope(h), the same update.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Equilibrium propagation by hand on a chain"}</H3>
<Prose>One clamped input x, one hidden unit and one output unit, both linear and never clipped, energy <M>{"\\tfrac12 y_{hid}^2 + \\tfrac12 y_{out}^2 - w_1\\,y_{hid}\\,x - w_2\\,y_{out}\\,y_{hid}"}</M> with |w₂| &lt; 1. Solve the free state and the nudged state with nudge β<sub>nudge</sub> towards target y*, form the one-sided estimate for the weight w₁, and find the exact factor, as a function of β<sub>nudge</sub> and w₂, by which it differs from the negative gradient of ½(y<sub>out</sub> − y*)² at the free state. Then find the same factor for the symmetric estimate.</Prose>
<details><summary>Hint</summary><Prose>At a settled state both partial derivatives of the total energy vanish: two linear equations in y<sub>hid</sub> and y<sub>out</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>Free: setting both derivatives to 0 gives y<sub>hid</sub> = w₁x + w₂y<sub>out</sub> and y<sub>out</sub> = w₂y<sub>hid</sub>, so y<sub>out</sub><sup>free</sup> = w₂w₁x/(1 − w₂²). Nudged: y<sub>out</sub>(1 + β<sub>nudge</sub>) = w₂y<sub>hid</sub> + β<sub>nudge</sub>y* and y<sub>hid</sub> = w₁x + w₂y<sub>out</sub> give y<sub>out</sub><sup>nudged</sup> = (w₂w₁x + β<sub>nudge</sub>y*)/(1 + β<sub>nudge</sub> − w₂²) and y<sub>hid</sub><sup>nudged</sup> − y<sub>hid</sub><sup>free</sup> = w₂(y<sub>out</sub><sup>nudged</sup> − y<sub>out</sub><sup>free</sup>) = β<sub>nudge</sub>w₂(y* − y<sub>out</sub><sup>free</sup>)/(1 + β<sub>nudge</sub> − w₂²). The one-sided estimate for w₁ is x(y<sub>hid</sub><sup>nudged</sup> − y<sub>hid</sub><sup>free</sup>)/β<sub>nudge</sub> = xw₂(y* − y<sub>out</sub><sup>free</sup>)/(1 + β<sub>nudge</sub> − w₂²). The exact negative gradient of ½(y<sub>out</sub><sup>free</sup> − y*)² is xw₂(y* − y<sub>out</sub><sup>free</sup>)/(1 − w₂²), since dy<sub>out</sub><sup>free</sup>/dw₁ = w₂x/(1 − w₂²). The one-sided estimate is the exact value times (1 − w₂²)/(1 + β<sub>nudge</sub> − w₂²). The symmetric estimate averages the factors at +β<sub>nudge</sub> and −β<sub>nudge</sub>, giving the factor (1 − w₂²)²/((1 − w₂²)² − β<sub>nudge</sub>²) = 1 + β<sub>nudge</sub>²/((1 − w₂²)² − β<sub>nudge</sub>²).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Wrong signs"}</H3>
<Prose>In sign symmetry, flip the sign of a randomly chosen share p of the feedback signs, once, before training. Predict what happens at p = 0.25 and p = 0.5, then change <code>train_ff</code> in <code>creditlib.py</code> to test it on world 3101.</Prose>
<details><summary>Hint</summary><Prose>At p = 0.5 the feedback signs carry no information about the forward signs. Which rule is that close to?</Prose></details>
<details><summary>Solution</summary><Prose>At p = 0.5 the feedback is a random sign pattern with fixed magnitude: a feedback-alignment matrix, so expect roughly feedback alignment's accuracy, provided the readout can align. At p = 0.25 most signs still agree and the signal starts within 90° of backprop's, so expect something between sign symmetry and feedback alignment. This solution is a prediction; we did not run it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A plausibility claim"}</H3>
<Prose>A paper writes: “our rule is biologically plausible because it uses no symmetric weights”. List what the rule may still need at the synapse and in the circuit, and what measurement would support the claim.</Prose>
<details><summary>Hint</summary><Prose>Use the rows of section 12's table as a checklist.</Prose></details>
<details><summary>Solution</summary><Prose>An acceptable answer asks: does each hidden cell receive a separate error signal, and through what pathway; does the rule need a phase switch or a memory across phases; must some weights stay plastic (as feedback alignment's readout must); are learning rates or decays matched between paths; are signs or magnitudes transported in another form; how many steps of settling or how long a delay it needs. A supporting measurement would show the predicted signal in the predicted compartment, and that blocking it stops learning in the lower area. A simulation that learns is evidence of feasibility only.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Your own comparison"}</H3>
<Prose>Pick a task of your own (another rule hidden in a few directions, or a parity of three signs). Compare backprop with one local variant from this page, beside the readout alone and a hand-made rival. Report the signals each rule needs, its assumptions and one failure condition you tested.</Prose>
<details><summary>Hint</summary><Prose>Reuse <code>make_world</code> with a new class rule, and the locked-readout control for feedback alignment.</Prose></details>
<details><summary>Solution</summary><Prose>A good report names: the task and why a hidden layer is needed (the readout alone near chance); the variant's signals (for feedback alignment, an error at each hidden cell through a fixed matrix); its assumptions (a plastic readout, a start near zero); a tested failure (the locked readout); and the hand-made rival's score, said plainly if it wins. For a parity of three signs, products of pairs no longer suffice, so the pairwise rule should drop to chance while a hidden layer can still learn: worth checking. This solution is a plan; it was not run.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Lillicrap, Cownden, Tweed and Akerman, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5105169/">Random synaptic feedback weights support error backpropagation for deep learning</a> (2016): the weight transport problem drawn, feedback alignment, the one-cell flow field and the sparse-wiring test.</li>
<li>Scellier and Bengio, <a href="https://arxiv.org/abs/1602.05179">Equilibrium propagation</a> (2017): the energy, the two phases and the theorem, clearly set out.</li>
<li>Akrout and colleagues, <a href="https://arxiv.org/abs/1904.05391">Deep learning without weight transport</a> (2019): Kolen–Pollack and weight mirrors, with the scale comparison.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; the journal version of Lillicrap et al. and the published version of Guerguiev et al. read on 29 December 2026.</Prose>
<ul>
<li id="ref-lillicrap">Lillicrap, Cownden, Tweed and Akerman (2016), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5105169/">Random synaptic feedback weights support error backpropagation for deep learning</a>, <em>Nature Communications</em> 7:13276 (read at PMC; Fig. 3 read as an image). The weight transport argument, the 90° condition, the course of the alignment angle (Fig. 2b), the digits results over 20 runs (backprop 2.4 %, feedback alignment 2.1 %, last layer only 7.2 %, checked on Fig. 3a), and 2.4 % with half the forward and feedback connections removed. </li>
<li id="ref-lillicrap14">Lillicrap, Cownden, Tweed and Akerman (2014), <a href="https://arxiv.org/abs/1411.0247">Random feedback weights support learning in deep neural networks</a>, arXiv 1411.0247 v1, the preprint read first: the quotations, the reciprocal connections, eq. 1 and 2, the conserved matrix form and the small region of starts that go to bad solutions; its 2.4 % and 2.1 % (p. 4) agree with the journal version.</li>
<li id="ref-scellier">Scellier and Bengio (2017), <a href="https://arxiv.org/abs/1602.05179">Equilibrium propagation</a>, arXiv 1602.05179 v5: eq. 1, 3, 10, 43, Theorem 1, section 4.1, section 6.</li>
<li id="ref-nokland">Nøkland (2016), <a href="https://arxiv.org/abs/1609.01596">Direct feedback alignment provides learning in deep neural networks</a>, arXiv 1609.01596 (NIPS 2016): introduction and method.</li>
<li id="ref-liao">Liao, Leibo and Poggio (2016), <a href="https://arxiv.org/abs/1510.05067">How important is weight symmetry in backpropagation?</a>, arXiv 1510.05067 (AAAI 2016): abstract and introduction.</li>
<li id="ref-akrout">Akrout, Wilson, Humphreys, Lillicrap and Tweed (2019), <a href="https://arxiv.org/abs/1904.05391">Deep learning without weight transport</a>, arXiv 1904.05391 v5 (NeurIPS 2019): sections 2–6.</li>
<li id="ref-bartunov">Bartunov, Santoro, Richards, Marris, Hinton and Lillicrap (2018), <a href="https://arxiv.org/abs/1807.04587">Assessing the scalability of biologically-motivated deep learning algorithms and architectures</a>, arXiv 1807.04587: abstract.</li>
<li id="ref-laborieux">Laborieux, Ernoult, Scellier, Bengio, Grollier and Querlioz (2021), <a href="https://arxiv.org/abs/2006.03824">Scaling equilibrium propagation to deep ConvNets by drastically reducing its gradient estimator bias</a>, arXiv 2006.03824: abstract and appendix.</li>
<li id="ref-guerguiev">Guerguiev, Lillicrap and Richards (2017), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5716677/">Towards deep learning with segregated dendrites</a>, <em>eLife</em> 6:e22901 (published version read at PMC). Basal and apical compartments as in neocortical pyramidal cells, local error signals from feedback to the apical compartment, random feedback weights, apical plateau potentials as the motivation, the comparison with a single-layer network on digits.</li>
<li>Named only, not read: Grossberg (1987), Crick (1989), Kolen and Pollack (1994) and Xie and Seung (2003), cited here as the papers read cite them for the history of the weight transport problem.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say which factor of backprop's update needs the transpose of the forward weights; write feedback alignment's update and the condition under which it helps; derive the kept quantity of the one-cell chain and test the alignment explanation with a locked readout; write a settling network's energy, run its free and nudged phases and form equilibrium propagation's local update; state the theorem with its conditions and say what a finite nudge and an unsettled free phase do to it; and judge a plausibility claim by what it still needs. On this page's task the pairwise rule ({mean('pairwise rule')}) was {Dd['pairwise - BP'].lo > 0 ? 'ahead of' : 'level with'} backprop ({mean('backprop')}), feedback alignment reached {mean('feedback alignment')} and equilibrium propagation {mean(EP)}; lines {failedLines.join(', ') || 'none'} failed (section 9).</Prose>
<Prose>Related lessons: <a href={snn}>Spiking Neural Networks</a> for training spiking cells, <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a> for the local rules, <a href={rnn}>RNNs, LSTMs &amp; GRUs</a> for recurrent networks trained through time, <a href={perceptron}>Perceptrons, Neurons &amp; Activation Functions</a> for the units, <a href={logistic}>Linear &amp; Logistic Regression</a> for the rivals, <a href={predictive}>Predictive Coding &amp; Free Energy Principle</a> and <a href={neuromorphic}>Neuromorphic Computing</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
