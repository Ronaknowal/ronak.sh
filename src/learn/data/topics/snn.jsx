import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BackwardFigure, BinsFigure, CodesFigure, ConversionFigure, DelayFigure, ExperimentFigure, LoopFigure, NetworkFigure, OpsFigure, PspFigure, ResultsFigure, SignalsFigure, StateFigure, SurrogateFigure, SynapseFigure, TableFigure, TaskFigure, TwinFigure, UnrolledFigure, VaultFigure, WeightsFigure } from '../../components/lesson-labs/snn-reading-flow/SnnFigures.jsx';
import { ChipFigure, OwlFigure, RealSynapseFigure } from '../../components/lesson-labs/snn-reading-flow/SnnRealFigures.jsx';
import { CoincidenceLab, ConversionLab, InsideLab, SurrogateLab } from '../../components/lesson-labs/snn-reading-flow/SnnLabs.jsx';
import { Table } from '../../components/lesson-labs/snn-reading-flow/SnnShared.jsx';
import { snn } from '../snn-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/snn/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), workflows = topic('brian2-nengo-neural-simulation-workflows'), backprop = topic('backpropagation-automatic-differentiation'), rnn = topic('rnns-lstms-grus'), hebb = topic('hebbian-learning-synaptic-plasticity'), rates = topic('firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors'), signalling = topic('neurons-synapses-neural-signaling'), trains = topic('spike-trains-local-field-potentials-neural-population-activity'), info = topic('neural-information-measures-and-communication-metrics'), bio = topic('biologically-plausible-learning-rules-feedback-alignment-equilibrium-propagation'), neuromorphic = topic('neuromorphic-computing'), interfaces = topic('neuromorphic-neural-interfaces-event-processing-and-deployment-tradeoffs'), pyBasics = topic('python-basics-types-control-flow-functions-modules'), numpy = topic('numpy-arrays-broadcasting-vectorization');

/* Every number is read from snn-results.js (the saved runs) and rounded once, here. */
const minus = s => s.replace(/-/g, '−');
const f = (v, d = 3) => minus(Number(v).toFixed(d));
const sg = (v, d = 3) => (v >= 0 ? '+' : '') + f(v, d);
const F = snn.finals, S = F.summary, D = F.diff, Dm = snn.demos, CH = snn.chosen;
const mean = k => f(S[k].mean);
const ci = k => `${f(S[k].lo)} to ${f(S[k].hi)}`;
const dif = k => `${sg(D[k].mean)} (95 % t interval ${sg(D[k].lo)} to ${sg(D[k].hi)})`;
const settled = k => (D[k].lo * D[k].hi > 0 ? 'settled' : 'not settled');
const passed = k => (F.lines[k] === true ? 'passed' : F.lines[k] === false ? 'failed' : 'not run (budget)');
const half = F.half, halfMean = half.reduce((a, b) => a + b, 0) / half.length;
const halfAcc = F.spike.acc_dt_half, twinHalf = F.twin.acc_dt_half;
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const spk = F.spike.spikes_per_cell;
const SC = CH['SNN (surrogate)'].settings, TW = CH['non-spiking twin'].settings, FX = CH['fixed hidden layer'].settings;
const MLP = CH['MLP on bins'].settings, TB = CH['coincidence table'].settings, LB = CH['linear bins'].settings;
const CL = snn.clipped;
const A1 = k => F.acc[k][0];      // world 3001
const coinc5 = Dm.coincidence['5.0'], coinc20 = Dm.coincidence['20.0'];
const conv = (a, N, reset) => Dm.conversion.find(r => r.a === a && r.N === N && r.reset === reset);
const ex = Dm.exact_case;
const exWorst = Math.max(...ex.map(r => (r.formula - r.simulated) / r.formula));
// The voltage a 1 mV/ms input moves, summed over time, at a step dt: tau_m (1 - e^(-dt/tau_m)) / (1 - e^(-dt/tau_syn)) [ours, arithmetic]
const area = dt => SC.tau_m * (1 - Math.exp(-dt / SC.tau_m)) / (1 - Math.exp(-dt / SC.tau_syn));
const areaRatio = area(0.5) / area(1);
const opsIn = F.spike.ops.input_events, opsHid = F.spike.ops.hidden_events, opsTwin = F.twin.ops.twin_dense_readout;
const lib = snn.library, libWorst = Math.max(...lib.map(r => Math.max(r.rel_W_in, r.rel_W_out)));
const sweep = (k, a, b) => snn.settings.nets.find(r => r.cfg.mode === 'spike' && r.cfg.lr === 0.01 && r.cfg.k_psi === k && r.cfg.tau_syn === a && r.cfg.tau_m === b).acc;
const share = F.spike.group_share.flat(), shareHigh = share.filter(v => v > 0.5).length / share.length, shareMean = avg(share);
const W1 = F.spike.W_in_3001.map(r => avg(r.map(Math.abs))), wTop = avg(W1.slice(0, 8)), wRest = avg(W1.slice(8));

const lessonDefinition = {
  title: 'Spiking Neural Networks (SNNs)',
  readTime: '~65 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="snn-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Hodgkin-Huxley & Leaky Integrate-and-Fire Models (the integrate-and-fire cell), Brian2, Nengo & Neural Simulation Workflows (the step dt, spikes on the tick, the exact case), Backpropagation & Automatic Differentiation and RNNs, LSTMs & GRUs (the chain rule and backpropagation through time), with Python and NumPy for the programs. Hebbian Learning & Synaptic Plasticity and Firing-Rate Models are linked where they help.">Learn how cells that spike are wired into a network that computes: synaptic currents, one cell detecting spikes that arrive together, inputs written as events, why a spike has no useful derivative and how a surrogate gradient trains such a network anyway, what converting a rate network gives, and what spiking buys and costs when a simpler reader is put beside it.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 and the answer; sections 9 to 13 add the checks of the simulation, what the network learned, costs, advice and limits.</Prose>

<Prose>Sixteen sensor channels send spikes. In every trial every channel fires exactly twice, in both of two classes, so <strong>the number of spikes on every channel is the same</strong>. The classes differ only in <strong>which spikes arrive together</strong>: in class A, three of channels 0 to 3 fire within about a millisecond of each other once in the trial; in class B, three of channels 4 to 7 do. A textbook on neuronal dynamics lists such synchrony among the candidate codes beyond a rate: synchrony of a pair or of many neurons “could signify special events and convey information” [source: <Src id="gerstner">Gerstner et al., <em>Neuronal Dynamics</em></Src>, section 7.6]. So the question of this page is: <strong>can a network of leaky integrate-and-fire cells be trained by gradient descent to tell the two classes apart, although a spike has no useful derivative? And what does spiking itself buy over a network that reads the same events as numbers?</strong></Prose>

<Prose><strong>Nothing on this page is a claim about a brain, a patient or a device.</strong> Every number carries one of three marks: <strong>[source: …]</strong> read in a document, named where it is used and listed under Technical references, with its conditions; <strong>[choice]</strong> picked by us; <strong>[ours]</strong> our own arithmetic or simulation. The task is made up; we measured nothing.</Prose>

<Prose><strong>In brief</strong> [ours, ten fresh worlds of 2000 test trials each]. Anything that reads spike counts is at chance by construction ({mean('count reader')}), and so is a linear read-out of the trial cut into time bins ({mean('linear bins')}), because every bin fires equally often in both classes. A spiking network trained with a <strong>surrogate gradient</strong> reached <strong>{mean('SNN (surrogate)')}</strong>, against {mean('fixed hidden layer')} for the same network whose hidden layer never learns, which is what the true, zero gradient of a spike trains. <strong>Spikes were not what made it work:</strong> its non-spiking twin, the same filters with a smooth output and no reset, reached {mean('non-spiking twin')}, level with it (difference {dif('twin - SNN')}, {settled('twin - SNN')}). <strong>The simple rival won:</strong> logistic regression on a hand-made table of how often each pair of channels fired within {TB.dt_c} ms of each other reached <strong>{mean('coincidence table')}</strong>, ahead of the spiking network by {dif('table - SNN')}, {settled('table - SNN')}, and close to a detector that is told which channels belong to each class ({mean('hand-wired limit')}, a limit). A multilayer perceptron on time bins reached {mean('MLP on bins')}. And the trained spiking network did not survive a change of step: run at half the step, it fell to {f(avg(halfAcc))} on average.</Prose>

<VaultFigure />

<Prose>The page uses one picture, <strong>the vault with keys that must turn together</strong> [every number in it is a choice]. Sixteen key-holders each turn their key twice a day: equal counts. Holes 1 to 4 are wired to bolt A, holes 5 to 8 to bolt B. A turn pushes on a spring-loaded rod behind its bolt; the push fades within seconds (the <strong>synaptic current</strong>) and the bolt slides back on its own (the <strong>leak</strong>). The bolt throws only if pushed past the <strong>mark</strong>, the threshold. One push never throws it; three pushes within about a second do: <strong>coincidence</strong>. In the strip below, three of holes 1 to 4 turned together once, and bolt A threw. The manager does not know who belongs to which team, so the wiring must be learned. A clerk with the daily log could also list every pair of key-holders who turned within a second of each other and learn which pairs matter: <strong>the coincidence table</strong>. Where the vault stops: a bolt does not learn, and nothing in a vault carries an error backwards. Section 5 leaves the vault for that.</Prose>

<H2>{"1. Two cells and a synapse"}</H2>

<Prose><a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> built one cell driven by an injected current: a leak, a capacitor, a threshold θ and a reset. A network needs a cell driven by other cells' spikes. In tissue, one cell reaches another like this.</Prose>

<RealSynapseFigure />

<Prose>Start at <strong>cell 1</strong>, upper left. Its spike starts at the <strong>axon hillock</strong>, where the axon leaves the cell body: that is where the voltage passing θ means something. The spike runs along the <strong>axon</strong> to the right, which takes time, and reaches the axon's end on a <strong>dendrite</strong> of <strong>cell 2</strong>, a pyramidal cell. The dashed circle is that contact, and the zoom below it shows what an electron micrograph would: cell 1's <strong>bouton</strong> above, full of vesicles of transmitter, one of them releasing; the narrow <strong>cleft</strong>; and below it the head of a <strong>spine</strong> on cell 2's dendrite, its membrane lined with <strong>receptors</strong>. Transmitter opens the receptors, and a current flows into cell 2. How much current one spike produces depends on the synapse (how much transmitter, how many receptors): that is what the model's weight stands for. <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> covers the synapse itself. The model keeps three things from the drawing: a delay on the axon, a weight at the synapse, and a current into cell 2.</Prose>

<SynapseFigure />

<Prose>The model's drawing reads the same way from the left. Cell 1 fires; its spike travels along the axon and, after a delay, reaches a synapse on cell 2. The synapse adds its weight <M>{"w_j"}</M> to cell 2's <strong>synaptic current</strong> <M>{"I_{syn}"}</M>, which then decays with its own time constant <M>{"\\tau_{syn}"}</M>, as the lower trace shows: a jump, then an exponential fall. <M>{"I_{syn}"}</M> flows into cell 2's membrane, the same leak and capacitor as before, and cell 2 compares its voltage with θ. On this page <M>{"I_{syn}"}</M> is written in voltage units, mV/ms: a current divided by the capacitance, so that it says directly how fast it pushes V. Voltages are measured from rest, and θ = 20 mV [choice, as in the firing-rate lesson's pilot model].</Prose>

<Equation>{"\\tau_{syn}\\frac{dI_{syn}}{dt} = -I_{syn} + \\tau_{syn}\\sum_j w_j\\,\\delta(t - t_j)"}</Equation>

<Equation>{"\\tau_m \\frac{dV}{dt} = -V + \\tau_m I_{syn}"}</Equation>

<Prose>The sum runs over the arriving spikes; each makes <M>{"I_{syn}"}</M> jump by its weight. After a spike of cell 2, V is reset to 0 (rest). For one input spike of weight 1 mV/ms at time 0 from rest, the two equations give the <strong>postsynaptic potential</strong>, a difference of two exponentials [ours, derivation]:</Prose>

<Equation>{"V(t) = \\frac{\\tau_m\\tau_{syn}}{\\tau_m - \\tau_{syn}}\\left(e^{-t/\\tau_m} - e^{-t/\\tau_{syn}}\\right)"}</Equation>

<Equation>{"t^* = \\frac{\\tau_m\\tau_{syn}\\ln(\\tau_m/\\tau_{syn})}{\\tau_m - \\tau_{syn}}"}</Equation>

<PspFigure />

<Prose>With <M>{"\\tau_{syn}"}</M> = 5 ms and <M>{"\\tau_m"}</M> = 10 ms the voltage rises for {f(Dm.psp.peak_time, 1)} ms to a peak of {f(Dm.psp.peak, 2)} mV per mV/ms of weight, then decays [ours]. The curve is the program's own update at a step of 0.1 ms; it stays within {f(Dm.psp.max_gap, 3)} mV of the formula, the error of holding <M>{"I_{syn}"}</M> fixed over each step. Two more things make it a network. A <strong>delay</strong>: the axon can hold the spike for some milliseconds before the synapse sees it. And <strong>recurrence</strong>: a cell's spikes can feed cells of its own layer, so the network carries state forward in time. The network trained below uses neither; it is feed-forward, and each input reaches its targets in the next step.</Prose>

<H2>{"2. Equal counts, different timing"}</H2>

<Prose>One input moves V by a few millivolts. When do several make a spike? Take three inputs of equal weight, each firing once, and set the weight so that two arriving together peak at 0.9 θ: two never fire the cell, three together do [choice].</Prose>

<CoincidenceLab />

<Prose>Every setting of the lab has the same input counts, one spike each. Whether the cell fires depends only on how close in time the three arrive. With <M>{"\\tau_{syn}"}</M> = 5 ms it fires for spreads up to {coinc5.widest_firing_spread} ms and is silent at 16 ms; with <M>{"\\tau_{syn}"}</M> = 20 ms the window is so wide that it still fires at a spread of 20 ms, and fires twice at spreads up to {Math.max(...coinc20.rows.filter(r => r[1] === 2).map(r => r[0]))} ms [ours, demos.py]. <strong>The time constants set the coincidence window.</strong> A cell like this is a coincidence detector.</Prose>

<Prose>A delay turns a coincidence detector into a detector of one particular lag. The barn owl uses this to hear where a sound comes from, in a circuit that Carr and Konishi traced in its brainstem [source: <Src id="carr">Carr &amp; Konishi 1990</Src>].</Prose>

<OwlFigure />

<Prose>Start at the owl's head. A sound from the owl's right (your left, since the face looks at you) reaches the <strong>right ear first</strong>; the difference in arrival time between the two ears is the cue. Follow the zoom to <strong>nucleus laminaris</strong> of the left side, cut across. Axons carrying spikes <strong>from the left ear</strong> enter at its dorsal face and run down through it; axons <strong>from the right ear</strong> enter at the ventral face and run up. Each axon gives a branch to every cell it passes, so the time at which a cell hears each ear depends on its depth. A cell near the dorsal face hears the left ear early and the right ear late; for a sound from the right, the right ear's head start is used up on the long way up, and both ears' spikes reach that cell together: it <strong>fires</strong>. In the owl, Carr and Konishi measured the same range of conduction time, 160 µs, over the 700 µm depth of the nucleus at every frequency they tested (4 to 7.5 kHz), matching the range of time differences the owl meets; they estimated the axons' conduction velocity at 3 to 5 m/s; laminaris cells responded most when the interaural delay cancelled the difference in arrival times, with about double the response to one ear alone, and well below it at unfavourable differences [source: <Src id="carr">Carr &amp; Konishi 1990</Src>, abstract]. They concluded that the axons act as delay lines and the cells as coincidence detectors.</Prose>

<DelayFigure />

<Prose>The drawing above keeps only the idea [ours]: two input lines enter a row of cells from opposite ends. Cell 1 sits near the entry of input 1 and far along input 2, so input 1 reaches it early and input 2 late; it fires when input 2 arrives first by just that difference. Each cell along the row prefers another lag, and which cell fires reads out the lag, as depth does in the owl. <a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> what spike timing looks like as data.</Prose>

<H2>{"3. Inputs as events"}</H2>

<Prose>So timing can carry what a count cannot. How does an engineer hand a signal to such a network? As events.</Prose>

<CodesFigure />

<Prose>The same strong input, four ways. <strong>Rate</strong>: many spikes on one channel; the count says how strong. <strong>Latency</strong>: one spike, early for a strong input. <strong>Synchrony</strong>: several channels fire together, the outlined column; the counts need not change at all. <strong>Change</strong>: one event when the input goes up and one when it comes down, as an event camera does. This page's task is a synchrony code with the counts held equal.</Prose>

<TaskFigure />

<Prose>Two test trials. Each row is a channel, each tick a spike. In class A (left) the outlined volley is three of channels 0 to 3; in class B (right), three of channels 4 to 7. The bars on the right are the counts: two per channel in both, by construction. The volley's time is drawn uniformly over the 100 ms trial and each of its spikes is jittered by 1 ms [choice]; all other spikes are uniform. Spikes are kept on a grid of 1 ms, the step dt of the networks below.</Prose>

<Prose>Two simple readers are blind here, for a reason that can be said exactly. <strong>The count reader</strong>: every count is 2, so it gives the same answer for every trial and scores the share of that class, 0.5 in expectation. <strong>Linear bins</strong>: cut the trial into bins and weigh each bin's count. A jittered spike that falls outside [0, 100 ms] is reflected back inside, and a uniform time plus symmetric jitter, reflected, is uniform again; so every spike of every channel is uniform in both classes, every bin fires with the same probability in both, and <strong>every linear score has the same mean in both classes</strong>. Equal means do not by themselves force chance (the spread of the score could differ); the measured scores are given in section 8.</Prose>

<BinsFigure />

<Prose>The upper panel is the world used: both classes on one flat line. The lower panel is the first world we built, in which the volley time was drawn between 10 and 90 ms and jitter was clipped at the ends. There, class A's channels (0 to 3) fire more often in the middle of a class A trial than at its edges, while in class B trials the same channels stay flat; in a trial run a linear read-out of 10 ms bins reached .63 [ours, design pilot]. We had chosen the jitter (1 ms) and the volley size (3 channels) on the hand-wired detector alone, before any learner ran; the edge rule was changed from clipped to reflected after that trial showed the linear read-out seeing the volley. Both worlds are reported in section 8.</Prose>

<TableFigure />

<Prose>The drawing builds the hand-made rival. Take two channels and count the pairs of their spikes that lie closer than <M>{"\\Delta t_c"}</M> ms; here one pair, 1.5 ms apart, counts. Do it for all 120 pairs of the 16 channels and give the 120 counts to logistic regression. <strong>The coincidence table</strong> is told one thing, that spikes arriving together matter; it is not told which channels. A coincidence cell wired to the right channels by hand would also work, but that needs the groups: it is a limit, and called <strong>the hand-wired limit</strong>.</Prose>

<H2>{"4. The network as a recurrent network unrolled in time"}</H2>

<Prose>The network to be trained does not know the groups either.</Prose>

<NetworkFigure />

<Prose>Read it from the left. The 16 input channels connect through the weights <M>{"W_{in}"}</M> (a 16 × 32 matrix) to 32 hidden integrate-and-fire cells [choice]. Their spikes connect through <M>{"W_{out}"}</M> (32 × 2) to two readout cells, A and B. The readout cells are leaky and never spike; the network's answer for a trial is the readout whose voltage <M>{"V_{out}"}</M> is higher at its highest point. A program steps all of this with dt = 1 ms, as in <a href={workflows}>Brian2, Nengo &amp; Neural Simulation Workflows</a>, with spikes on the tick.</Prose>

<StateFigure />

<Prose>The whole state of the hidden layer at one step is three rows of numbers, one column per cell: the synaptic currents, the voltages, and the spikes <M>{"S_i[t]"}</M>, 1 if cell i fired in step t and 0 otherwise. One step runs four jobs: (1) a cell whose V is above θ = 20 mV fires (here the third); (2) the readout currents and voltages move; (3) input spikes add their rows of <M>{"W_{in}"}</M> to the synaptic currents; (4) the voltages move and the cells that fired are reset to 0. In equations, for each hidden cell i, with the decay factors written out:</Prose>

<Equation>{"S_i[t] = \\begin{cases}1 & V_i[t] > \\theta\\\\ 0 & \\text{otherwise}\\end{cases}"}</Equation>

<Equation>{"I_{syn,i}[t+1] = e^{-dt/\\tau_{syn}}\\,I_{syn,i}[t] + \\sum_c x_c[t]\\,W_{in,ci}"}</Equation>

<Equation>{"\\begin{aligned} V_i[t+1] = \\bigl(&e^{-dt/\\tau_m}V_i[t] \\\\ &+ \\tau_m(1 - e^{-dt/\\tau_m})\\,I_{syn,i}[t]\\bigr) \\\\ &\\times \\bigl(1 - S_i[t]\\bigr) \\end{aligned}"}</Equation>

<Prose>where <M>{"x_c[t]"}</M> is the number of spikes of input channel c in step t. The voltage update is exact for a current held over the step (the integrator lesson's exponential step). The readout follows the same two lines with <M>{"W_{out}"}</M>, a time constant of 20 ms [choice] and no threshold. These lines are the discrete form that the overview by Neftci, Mostafa and Zenke writes as its equations 4 and 5, there with the reset subtracting the threshold [source: <Src id="neftci">Neftci et al. 2019</Src>, arXiv preprint]; we reset to rest, as Zenke's tutorial does.</Prose>

<UnrolledFigure />

<Prose>Unrolled over steps, the network is a recurrent network. In each column, <M>{"I_{syn}"}</M> feeds V, V decides S, S feeds <M>{"V_{out}"}</M>; the arrows to the right carry each state into the next step; the dashed edge from S to the next V is the reset. The loss at the end reads the largest <M>{"V_{out}"}</M> of each class over the trial and takes the cross-entropy against the label. Recurrent networks written this way are trained by backpropagation through time: <a href={rnn}>RNNs, LSTMs &amp; GRUs</a> derives it. Why not here?</Prose>

<H2>{"5. Two ways to learn, and why the gradient dies"}</H2>

<Prose>There are two families of answers to "how should the weights change". Neftci and colleagues group the approaches into four: biologically inspired local learning rules, translating conventionally trained rate networks, smoothing the network, and a surrogate gradient [source: <Src id="neftci">Neftci et al. 2019</Src>, section on the challenges].</Prose>

<SignalsFigure />

<Prose>On the left, a <strong>local rule</strong> such as spike-timing-dependent plasticity: the synapse changes from what reaches it, the time of the presynaptic spike and the time of the postsynaptic spike. <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a> teaches those rules. Nothing about the label reaches the synapse, so a local rule alone is not told which class a trial was. On the right, a <strong>supervised objective</strong>: an error is computed at the readout from the label and carried back through <M>{"W_{out}"}</M> and through time to every synapse of <M>{"W_{in}"}</M>. That is backpropagation, and it needs the derivative of every operation on the way, including the spike.</Prose>

<Prose>The spike is a step function of V − θ. Its derivative is zero everywhere except at θ, where it does not exist [source: <Src id="neftci">Neftci et al. 2019</Src>]. V lands exactly on θ with probability zero, so every path from the loss to <M>{"W_{in}"}</M> passes through a factor 0, and <strong>the gradient of the loss with respect to <M>{"W_{in}"}</M> is exactly zero</strong>, whatever the loss [ours, derivation]. Backpropagation with the true derivative trains only <M>{"W_{out}"}</M> and leaves the hidden layer at its random start: we run that network as <strong>the fixed hidden layer</strong>.</Prose>

<H2>{"6. Surrogate gradients, trained through time"}</H2>

<Prose>The way out keeps the forward pass exactly as it is and changes one factor in the backward pass.</Prose>

<SurrogateFigure />

<Prose>On the left, the spike as a function of V − θ: a step. Its true derivative, grey on the right, is zero, with no value at θ. The coloured curves are <strong>surrogate derivatives</strong>: smooth bumps, largest at θ, used <em>in the backward pass only</em> in place of the step's derivative. This page uses SuperSpike's fast sigmoid [source: <Src id="superspike">Zenke and Ganguli 2018</Src>, methods, there with the steepness β]:</Prose>

<Equation>{"\\psi(V - \\theta) = \\frac{1}{\\bigl(k_\\psi\\,|V - \\theta| + 1\\bigr)^2}"}</Equation>

<Prose>with the steepness <M>{"k_\\psi"}</M> in mV⁻¹. Other shapes have been used (piecewise linear, exponential), and Neftci and colleagues note that the method's success seems not to depend on the details of the shape [source: <Src id="neftci">Neftci et al. 2019</Src>, Fig. 3 and text]. A later study found training robust to the shape and sensitive to the scale of the surrogate [source: <Src id="zv">Zenke and Vogels 2021</Src>, abstract].</Prose>

<BackwardFigure />

<Prose>The backward pass, drawn on the same graph. Errors flow from the loss to <M>{"V_{out}"}</M>, through <M>{"W_{out}"}</M> to the spikes, through ψ (red) into the voltages, back through time along the V and <M>{"I_{syn}"}</M> rows, and into <M>{"W_{in}"}</M>. The reset edges are cut: in the backward pass the factor (1 − <M>{"S_i[t]"}</M>) is treated as a number, not as a function of V. This is a choice called a <strong>detached reset</strong>; Zenke's tutorial code marks it with the comment “We do not want to backprop through the reset” [source: <Src id="spytorch">SpyTorch tutorial 1</Src>], and Zenke and Vogels report that with some surrogates, letting gradients through the reset hurt learning, more so in deeper networks [source: <Src id="zv">Zenke and Vogels 2021</Src>, Fig. 5]. Written out for this network, step by step backwards in time [ours, derivation; checked against PyTorch below]:</Prose>

<Equation>{"\\begin{aligned} \\frac{\\partial L}{\\partial V_i[t]} = &\\;e^{-dt/\\tau_m}\\bigl(1 - S_i[t]\\bigr)\\frac{\\partial L}{\\partial V_i[t+1]} \\\\ &+ \\psi\\bigl(V_i[t] - \\theta\\bigr)\\,\\frac{\\partial L}{\\partial S_i[t]} \\end{aligned}"}</Equation>

<Equation>{"\\begin{aligned} \\frac{\\partial L}{\\partial I_{syn,i}[t]} = &\\;\\tau_m\\bigl(1 - e^{-dt/\\tau_m}\\bigr)\\bigl(1 - S_i[t]\\bigr) \\\\ &\\times \\frac{\\partial L}{\\partial V_i[t+1]} \\\\ &+ e^{-dt/\\tau_{syn}}\\frac{\\partial L}{\\partial I_{syn,i}[t+1]} \\end{aligned}"}</Equation>

<Equation>{"\\frac{\\partial L}{\\partial W_{in,ci}} = \\sum_t x_c[t]\\,\\frac{\\partial L}{\\partial I_{syn,i}[t+1]}"}</Equation>

<Prose>Here <M>{"\\partial L/\\partial S_i[t]"}</M> comes from the readout, which starts from the output error <M>{"\\delta_{out}"}</M> = softmax − one-hot at the moment of each readout's largest voltage. With the true derivative, ψ would be 0 and the first equation would carry nothing into the hidden layer. The training loop:</Prose>

<LoopFigure />

<Prose>Each of 3000 steps [choice] draws 128 trials, runs them forward through 100 steps of 1 ms while storing <M>{"I_{syn}"}</M>, V and S, takes the loss, runs the backward recurrence above with ψ, and makes one Adam step. The program, <code>snnlib.py</code>, writes it in NumPy; its <code>loss_and_grads</code> is the three equations above.</Prose>

<SurrogateLab />

<Prose>The lab shows ψ for three steepnesses and what training reached with each on the settings world (validation accuracy, 3000 steps, four pairs of time constants). On this task the steepness mattered less than the time constants: at <M>{"\\tau_{syn}"}</M> 1 ms and <M>{"\\tau_m"}</M> 5 ms, {f(sweep(0.2, 1, 5))}, {f(sweep(1, 1, 5))} and {f(sweep(5, 1, 5))} for 0.2, 1 and 5 per mV; at 5 and 10 ms, all three lie near {f(sweep(1, 5, 10), 2)} [ours, one run each].</Prose>

<H3>{"The library route"}</H3>

<Prose>In PyTorch the same network needs one custom function: a spike whose forward pass is the step and whose backward pass returns ψ; autograd does the rest. <code>library_route.py</code> builds it and compares loss and gradients with the hand-written ones, in double precision, on one batch of 64 trials from each of the ten final worlds: the largest difference, relative to the largest gradient, was {libWorst.toExponential(0)} [ours]. This checks that the program does what its surrogate definition says; it says nothing about whether a surrogate is a good idea. snnTorch, a library built for this, is not installed here; its documentation gives its leaky cell's defaults as reset by subtraction, threshold 1, and an arctangent surrogate [source: <Src id="snntorch">snnTorch documentation</Src>, Leaky].</Prose>

<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<H2>{"7. Conversion: train a rate network, then swap the units"}</H2>

<Prose>There is a way to get a trained spiking network without training one.</Prose>

<ConversionFigure />

<Prose>Train an ordinary network of ReLU units (left), then replace each unit by a non-leaky integrate-and-fire unit (right) that adds its input a in every step and spikes when its voltage reaches 1. If the reset <em>subtracts</em> the threshold, the overshoot is kept and the unit's rate approaches a; if it resets to rest, the overshoot is lost and the rate falls short. Rueckauer and colleagues, who used non-leaky units, write that with reset by subtraction “the excess charge” is not discarded, and that reset to zero results in “a reduced firing rate” [source: <Src id="rueckauer">Rueckauer et al. 2017</Src>, section 2.1.1].</Prose>

<ConversionLab />

<Prose>In exact arithmetic, an input of 0.73 per step gives {f(conv(0.73, 1000, 'subtract').rate_exact, 3)} after 1000 steps with subtraction and {f(conv(0.73, 1000, 'rest').rate_exact, 3)} with reset to rest [ours, demos.py with fractions; in ordinary floating point the subtracting unit gives {f(conv(0.73, 1000, 'subtract').rate_float, 3)}, because adding 0.73 a thousand times does not land exactly on 730]. The lab keeps the voltage in whole hundredths, so its numbers are exact. Two costs follow. A rate needs many steps to read: the same paper ran a converted VGG-16 for 400 steps per image [source: <Src id="rueckauer">Rueckauer et al. 2017</Src>]. And on this page's task conversion cannot help at all: a converted network passes rates, and the rates are equal by construction.</Prose>

<H2>{"8. The experiment"}</H2>

<Prose>Now the comparison the question asks for. One control is added: a network that keeps everything but the spike.</Prose>

<TwinFigure />

<Prose>Left, the spiking cell. Right, its <strong>non-spiking twin</strong>: the same synaptic current, the same leaky voltage and time constants, but its output is a smooth sigmoid of V − θ, of width <M>{"s_{tw}"}</M> in mV, and it has no reset. Its true gradient exists, so it is trained with ordinary backpropagation through time. If the twin matches the spiking network, spiking is not what gives the accuracy.</Prose>

<ExperimentFigure />

<Prose>Every arm searched its own list of settings on settings world 3091 (the rivals on 3091 and 3092, the mean of the two), with validation trials, and the best was frozen; ties went to the earlier entry. Then ten fresh final worlds, 3001 to 3010, each with 6000 training and 2000 test trials, were run once. Chosen [ours]: the spiking network <M>{"\\tau_{syn}"}</M> {SC.tau_syn} ms, <M>{"\\tau_m"}</M> {SC.tau_m} ms, learning rate {SC.lr}, <M>{"k_\\psi"}</M> = {SC.k_psi} per mV; the twin {TW.tau_syn} and {TW.tau_m} ms, <M>{"s_{tw}"}</M> = {TW.s_tw} mV; the fixed hidden layer {FX.tau_syn} and {FX.tau_m} ms (the spiking network's list held two learning rates, 0.01 and 0.03; the twin's and the fixed hidden layer's held 0.01 only, so the twin had fewer settings to choose from, not more); linear bins of {LB.bw} ms; the MLP {MLP.hidden} units on {MLP.bw} ms bins; the table <M>{"\\Delta t_c"}</M> = {TB.dt_c} ms; the limit's window {CH['hand-wired limit'].settings.dt_c} ms. All networks trained for 3000 steps.</Prose>

<ResultsFigure />

<Table caption="Test accuracy over ten final worlds, 2000 test trials each: mean and 95 % t interval over the worlds [ours]"
  headings={['arm (what it reads)', 'mean test accuracy', '95 % t interval over 10 worlds']}
  rows={[['count reader (16 counts)', 'count reader'], ['linear bins (binned raster, linear)', 'linear bins'], ['MLP on bins (binned raster, one hidden layer)', 'MLP on bins'], [<span>fixed hidden layer (spiking, W<sub>in</sub> never learns)</span>, 'fixed hidden layer'], ['SNN with surrogate gradient', 'SNN (surrogate)'], ['non-spiking twin', 'non-spiking twin'], ['coincidence table (120 pair counts)', 'coincidence table'], ['hand-wired limit (told the groups; not ranked)', 'hand-wired limit']].map(([n, k]) => [n, mean(k), ci(k)])} />

<Prose>Read the table from the top. The count reader and the linear bins sit at chance, as derived. The MLP on bins, which can combine bins, reached {mean('MLP on bins')}; its chosen size, {MLP.hidden} units on {MLP.bw} ms bins, lay at the end of its widened list, so a larger MLP might do better, which we did not search. The fixed hidden layer reached {mean('fixed hidden layer')}: random spiking features already carry some coincidences. The surrogate gradient added {dif('SNN - fixed hidden layer')}, {settled('SNN - fixed hidden layer')}. The twin and the spiking network are level: the twin minus the spiking network is {dif('twin - SNN')}, {settled('twin - SNN')}; our line said the twin would be no more than 0.02 behind, and it {passed('L5')}. <strong>The coincidence table is ahead of both</strong>: {dif('table - SNN')} over the spiking network and {dif('table - twin')} over the twin, both settled. Its regularisation also sat at the strongest end of its widened list.</Prose>

<Table caption="The first, clipped world against the world used, world 3001 only, test accuracy [ours; one run each, no interval]"
  headings={['arm', 'clipped world (built first)', 'reflected world (used)']}
  rows={['count reader', 'linear bins', 'MLP on bins', 'coincidence table', 'SNN (surrogate)', 'non-spiking twin', 'hand-wired limit'].map(k => [k, f(CL[k][0]), f(A1(k))])} />

<Prose>In the clipped world the linear bins rise from {f(A1('linear bins'))} to {f(CL['linear bins'][0])} and the MLP from {f(A1('MLP on bins'))} to {f(CL['MLP on bins'][0])}: they read the volley's middle-heavy timing, not the coincidence. The networks and the table moved less. One world, one run each, so these are not settled differences.</Prose>

<H2>{"9. Is the simulation right?"}</H2>

<Prose>Four checks [ours]. <strong>The gradient</strong>: the hand-written backpropagation equals PyTorch's to {libWorst.toExponential(0)} relative, on every final world (line L9 {passed('L9')}). <strong>The exact case</strong>: one cell under a steady <M>{"I_{syn}"}</M>, stepped with the network's own update at dt = 1 ms, against the rate formula of the integrator lesson (<code>simlib.exact_rate</code>, copied unchanged from the Simulation Workflows lesson). The simulated rate was low by up to {f(100 * exWorst, 0)} % at the highest rates, and every value lay inside the tick rule's band, which a spike placed on the tick must obey. <strong>The step</strong>: we ran the trained networks again at dt = 0.5 ms, the same inputs at the same times. The spiking network fell from {mean('SNN (surrogate)')} to {f(avg(halfAcc))} on average (by {f(-Math.max(...half), 3)} to {f(-Math.min(...half), 3)} in every world); the twin fell to {f(avg(twinHalf))}. Our line said the change would stay below 0.02; it <strong>{passed('L8')}</strong>. One difference we can compute: with <M>{"\\tau_{syn}"}</M> = {SC.tau_syn} ms and <M>{"\\tau_m"}</M> = {SC.tau_m} ms, the total voltage that one input moves under this update is {f(100 * (1 - areaRatio), 0)} % smaller at 0.5 ms than at 1 ms [ours, arithmetic: τ<sub>m</sub>(1 − e<sup>−dt/τ<sub>m</sub></sup>)/(1 − e<sup>−dt/τ<sub>syn</sub></sup>)], because the discrete synaptic current is held over each step; whether that is why accuracy fell was not tested. Either way, <strong>the trained network is tied to the step it was trained at</strong>. <strong>Longer training</strong>: the check at three times the steps was planned and <strong>not run</strong>, for lack of processor time; the leads above hold at 3000 steps.</Prose>

<H2>{"10. What the trained network learned"}</H2>

<WeightsFigure />

<Prose>Rows are the input channels, columns the 32 hidden cells of the spiking network on world 3001, sorted by how much of their weight sits on channels 0 to 7; amber is positive, blue negative. The pattern is weak to the eye but clear in numbers: on world 3001 the weights from channels 0 to 7 are {f(wTop, 1)} mV/ms in size on average against {f(wRest, 1)} from channels 8 to 15, and across the ten worlds {f(100 * shareHigh, 0)} % of hidden cells put more than half of their input weight on channels 0 to 7 (on average {f(100 * shareMean, 0)} %), where equal weights would put half [ours]. The network leaned towards the right channels without being told which they were. Inspect single trials in the lab: the input raster with the volley outlined, the hidden layer and the two readouts.</Prose>

<InsideLab />

<Prose>In a right trial the readout of the true class jumps a few milliseconds after the volley and stays ahead. The spiking hidden layer fired {f(Math.min(...spk), 2)} to {f(Math.max(...spk), 2)} spikes per cell per trial on average over the worlds [ours]; the twin's hidden layer outputs a number in every step.</Prose>

<H2>{"11. Costs: operations, latency, hardware"}</H2>

<OpsFigure />

<Prose>Two ways to update a layer. Clocked: every step, every cell and every weight. Event-driven: only when a spike arrives, one addition per target. Counted with the event rule (README), the trained spiking network does {f(opsIn, 0)} additions per trial for the 32 input spikes into 32 cells and about {f(opsHid, 0)} for hidden spikes into the readout; the twin does the same {f(opsIn, 0)} for its inputs, which are spikes too, but {f(opsTwin, 0)} multiply-adds for its readout, because its hidden outputs are numbers in every step [ours, counts]. The coincidence table does 480 comparisons and 120 multiply-adds. These are counts, not energy. Rueckauer and colleagues write that in a 28 nm process an addition costs about 14 times less than a multiply-accumulate, in simulation, and, citing Horowitz, that moving data costs about two orders of magnitude more than computing [source: <Src id="rueckauer">Rueckauer et al. 2017</Src>, section 2.3]. An analytical study comparing rate-coded spiking networks with quantised networks found that with 5 to 10 time steps the spiking network needs “an average spike rate … below 6.4%” to be more efficient [source: <Src id="yan">Yan, Bai and Wong 2024</Src>, abstract; their model, not a measurement]. Whether a spiking network saves energy is a question about memory, time steps and hardware, which <a href={neuromorphic}>Neuromorphic Computing</a> takes up. The drawing shows the kind of chip that question is about.</Prose>

<ChipFigure />

<Prose>On the left a chip with its lid cut away: the silicon die is a grid of <strong>cores</strong>. On the right one core enlarged. Its <strong>own memory</strong> holds a row of weights for each cell that sends it spikes, and beside it the <strong>states</strong> of its cells. An <strong>event</strong> arrives (“cell 3 fired”); the core reads that one row, the highlighted one, and adds each weight to its cells' currents: the event rule of the counts above, one addition per target. Between cores only such small events travel, and the weights stay where they are used, which is the point of the design given what moving data costs. Lava, a framework for event-based processes on Intel's Loihi chips and on ordinary processors, describes every process as having “its own private memory” [source: <Src id="lava">Lava documentation</Src>, architecture overview]. The drawing is a schematic of that idea, not of any particular chip. On latency: the readout separates soon after the volley (lab above), and the decision could be read then; we did not measure decision times.</Prose>

<H2>{"12. What the engineer does differently"}</H2>

<Prose>First check whether counts or binned rates already separate the classes; if they do, no timing model is needed. If timing matters, try the coincidence table: here it beat the trained network. Train a spiking network when the structure is unknown and the target runs events, treat its time constants as settings to search (they mattered more than the surrogate's steepness here), keep the step you trained at, and judge it against a non-spiking twin before crediting the spikes.</Prose>

<Table caption="Ways to tell the two classes apart, on this page's task [ours; means over ten worlds]"
  headings={['way of answering', 'what it needs', 'where it is enough', 'where it misleads']}
  rows={[
    ['count reader', 'counts', 'never here (equal counts)', `chance: ${mean('count reader')}`],
    ['linear bins', 'binned raster', 'never here', `chance: ${mean('linear bins')}; reads timing artefacts (${f(CL['linear bins'][0])} in the clipped world)`],
    ['MLP on bins', 'binned raster, training', 'partly', `${mean('MLP on bins')}, best size at the end of its list`],
    ['coincidence table', 'pair counts, logistic regression', `best here: ${mean('coincidence table')}`, 'needs the idea that coincidence matters'],
    ['fixed hidden layer', 'a spiking layer, readout trained', 'no', `${mean('fixed hidden layer')}: what the true gradient trains`],
    ['SNN with surrogate gradient', 'BPTT with ψ, time constants searched', `${mean('SNN (surrogate)')}; leans towards the right channels unaided`, `tied to its step (${f(avg(halfAcc))} at half the step); behind the table`],
    ['non-spiking twin', 'the same filters, smooth output', `${mean('non-spiking twin')}, level with the SNN`, 'no event-driven readout'],
    ['conversion', 'a trained rate network', 'rate codes, with many steps', 'cannot see this task: rates are equal'],
  ]} />

<H2>{"13. Where the description stops"}</H2>

<Prose>One made-up task, two groups, 16 channels, 1 ms jitter, a feed-forward hidden layer of 32 cells, dt = 1 ms, 3000 training steps. No recurrent weights were trained, no delays were learned, and no real recordings or benchmark data sets were used. A generic recurrent network such as a GRU on the raster was not tried. The settings were searched on one world (two for the rivals); the planned re-run of the networks' settings on a second world and the check at three times the training were dropped for lack of processor time. Three choices sat at the end of their widened lists and were not searched further: the MLP's size, the regularisation of the linear bins and the regularisation of the coincidence table. No hardware was modelled; operation counts are not energy.</Prose>

<H2>{"14. The answer"}</H2>

<Prose>Can a network of integrate-and-fire cells be trained by gradient descent to tell apart spike patterns whose counts are equal? Yes. The spike's true derivative is zero, which trains only the readout ({mean('fixed hidden layer')}); a surrogate derivative in the backward pass trained the hidden cells to detect the coincidences ({mean('SNN (surrogate)')}, with {f(100 * shareHigh, 0)} % of hidden cells weighted towards the right channels). What does spiking buy? Here, no accuracy: the non-spiking twin with the same time constants was level ({mean('non-spiking twin')}, difference not settled), and the simple rival won, the coincidence table at {mean('coincidence table')}, ahead of both and settled. Readers of counts or of linear bins were at chance ({mean('count reader')}, {mean('linear bins')}). The trained spiking network did not carry over to half the step ({f(avg(halfAcc))}), so its accuracy is a property of the step it was trained at. What spiking changes is cost and form: sparse events and additions instead of dense multiply-adds, whose energy depends on hardware this page does not model.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python and NumPy on one processor thread; scikit-learn for the rivals and PyTorch for the library route only. <code>snnlib.py</code> is the task, the network and its backpropagation; <code>rivals.py</code> the rivals; <code>plan.py</code> what was fixed beforehand; <code>settings.py</code> and <code>choose.py</code> the search; <code>finals.py</code> the final runs; <code>judge.py</code> the lines; <code>demos.py</code> the small demonstrations. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>
<Program file="snnlib.py" />
<Program file="rivals.py" />
<Program file="plan.py" />
<Program file="finals.py" />
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />
<Program file="demos.py" />
<Program file="demos.stdout.txt" language="text" />

<Prose>The lines, as judged: L1 count reader at chance in every world, {passed('L1')}; L2 linear bins at chance, {passed('L2')}; L3 the surrogate's gain over the fixed hidden layer at least 0.15, settled, {passed('L3')}; L4 the spiking network at least 0.85, {passed('L4')}; L5 the twin no more than 0.02 behind, {passed('L5')}; L6 the table ahead of the spiking network, settled, {passed('L6')}; L7 the spiking network at least 0.10 ahead of the MLP, settled, {passed('L7')}; L8 less than 0.02 change at half the step, {passed('L8')}; L9 gradients equal to PyTorch's, {passed('L9')}; L10 the same order at three times the training, {passed('L10')}.</Prose>

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 60 processor minutes, with a stop to ask at 50. We used about 68 to 72, past the limit. The saved runs took {f(snn.cpu_minutes_saved_runs, 1)} minutes. Before them, four settings runs were stopped when we changed the voltage update to the exact step; their results were never used. Their time was not logged: from how long they ran we estimate they cost about 14 to 18 processor minutes, more than the 4 we first wrote down. We asked before passing 50 and were allowed up to 60; when the count passed 60 we stopped, and 3 more minutes were allowed, only for the PyTorch gradient check and the clipped-world control row. The overrun came from underestimating what each network costs when every network has its own data. To fit, training was switched from double to single precision before any settings run that is reported, the settings of the networks were searched on one world instead of two, and the check at three times the training was not run. During the settings search, the shortest pair of time constants was the best for the fixed hidden layer, so the list was widened by one shorter pair for every network before the final runs; the MLP's and the logistic arms' lists were widened once too. The design pilots used other worlds and are not printed, except the clipped world's .63.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Answers 1, 4 and 5 were worked out by hand before they were printed; solutions 2, 3 and 6 describe runs we did not make, and say so.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. How many inputs together?"}</H3>
<Prose>A cell has <M>{"\\tau_m"}</M> = 8 ms and <M>{"\\tau_{syn}"}</M> = 3 ms; each input makes <M>{"I_{syn}"}</M> jump by 2 mV/ms. Using section 1's formula, find the peak time and the peak of one input's potential, and the smallest number of inputs arriving together that reaches θ = 20 mV.</Prose>
<details><summary>Hint</summary><Prose>Compute t* first, then V(t*) for weight 1 and multiply by 2. Inputs arriving together add.</Prose></details>
<details><summary>Solution</summary><Prose>t* = 8 × 3 × ln(8/3)/(8 − 3) = 24 × 0.9808/5 = 4.708 ms. For weight 1: 24/5 × (e<sup>−4.708/8</sup> − e<sup>−4.708/3</sup>) = 4.8 × (0.55516 − 0.20819) = 4.8 × 0.34698 = 1.665 mV; for weight 2, 3.331 mV. Six together give 19.99 mV, just short of 20; <strong>seven</strong> give 23.32 mV. A tempting wrong route divides 20 by 3.331 and rounds to 6: the peak of six is a hair below the threshold.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Order instead of synchrony"}</H3>
<Prose>Change the task: channel A fires once and channel B fires once, at uniform random times in 100 ms; the class is "A first" or "B first". Counts are equal. Is a linear read-out of time bins at chance now, as in section 3? Argue first, then test it with <code>rivals.py</code>'s linear bins.</Prose>
<details><summary>Hint</summary><Prose>Give each of A's bins a weight that grows with time and each of B's bins a weight that falls with time. What does the score become?</Prose></details>
<details><summary>Solution</summary><Prose>No. With weight t on A's bin at time t and −t on B's bin, the score is t<sub>A</sub> − t<sub>B</sub>: negative exactly when A comes first, so a linear read-out separates the classes almost perfectly (only two spikes in one bin are ambiguous). Section 3's argument does not apply, because here the bins do <em>not</em> fire equally often in both classes: when A comes first, A's spike is the earlier of two uniform times, so it falls early more often, and B's late. A timing task does not by itself call for a spiking network; it calls for checking what simple readers see. The run with <code>rivals.py</code> is left to you; we did not run it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The reset's gradient"}</H3>
<Prose>In <code>snnlib.py</code>, the backward pass treats (1 − S) as a number. Write down which extra term appears in <M>{"\\partial L/\\partial V_i[t]"}</M> if the reset is not detached, using ψ for the derivative of S. Then say what Zenke and Vogels report about it, and which experiment on this page's task would test it.</Prose>
<details><summary>Hint</summary><Prose>Differentiate <M>{"(e^{-dt/\\tau_m}V + gI)(1 - S(V))"}</M> with respect to V by the product rule.</Prose></details>
<details><summary>Solution</summary><Prose>The extra term is −ψ(V<sub>i</sub>[t] − θ) × (e<sup>−dt/τ<sub>m</sub></sup>V<sub>i</sub>[t] + τ<sub>m</sub>(1 − e<sup>−dt/τ<sub>m</sub></sup>)I<sub>syn,i</sub>[t]) × ∂L/∂V<sub>i</sub>[t+1]: near the threshold, raising V would reset it more often, which lowers the next voltage. Zenke and Vogels report that letting gradients through the reset hurt learning with one family of surrogates, more in deeper networks, and did not matter with detached resets. The test here: train the spiking network with this term added, on the settings world, with the chosen time constants and several steepnesses, against the detached reset with the same starts. We did not run it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A leaky converted unit"}</H3>
<Prose>The converted unit of section 7 has no leak. Give it one: each step V becomes 0.9 V + a, threshold 1, reset by subtraction. For which inputs a does it never fire? What is its rate for a just above that value, and why does conversion then no longer match the ReLU?</Prose>
<details><summary>Hint</summary><Prose>Without spikes, V tends to a/(1 − 0.9). Compare that level with the threshold.</Prose></details>
<details><summary>Solution</summary><Prose>Without spikes V → a/0.1 = 10a, so for a ≤ 0.1 it never reaches 1 and the rate is 0, where the ReLU gives a. Just above 0.1 the voltage creeps up to the threshold very slowly, so the rate starts from 0 and rises steeply, not along the line rate = a. The unit's rate curve is that of a leaky integrator, which has a threshold and a curved rise, not a ReLU; conversion with leaky units must refit or rescale the weights for that curve.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. An energy claim"}</H3>
<Prose>A paper reports that its spiking network needs 10 times fewer operations than a conventional network of the same accuracy, and concludes that it uses 10 times less energy. List what you would need to know before accepting the conclusion, with a reason for each.</Prose>
<details><summary>Hint</summary><Prose>Section 11: what is counted, what is not counted, and what the comparison network is.</Prose></details>
<details><summary>Solution</summary><Prose>An acceptable answer covers most of: (a) the hardware, and whether energy was measured or modelled; (b) memory traffic, since moving weights and states can cost far more than the arithmetic; (c) the number of time steps the spiking network runs, which multiplies its work; (d) the spike rate, since the advantage depends on it; (e) whether the operations are of equal kind (an addition against a multiply-accumulate) and in what process; (f) whether the comparison network was quantised or otherwise made efficient too; (g) the cost of turning the input into events. Without these, an operation count says nothing about energy.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Your own event task"}</H3>
<Prose>Build a tiny event task of your own with <code>snnlib.py</code>'s pieces: two classes of input that differ in the latency of one channel's first spike (say 10 ms against 20 ms after the trial starts, 2 ms jitter), with all other spikes random and counts equal. Train the spiking network and report its encoding, time horizon, reset and learning assumptions, beside a non-spiking baseline.</Prose>
<details><summary>Hint</summary><Prose>Write a <code>make_world</code> that sets one channel's first spike by class. For the baseline, try linear bins first: is latency linear in the bins?</Prose></details>
<details><summary>Solution</summary><Prose>A report should say: encoding, latency of one channel, counts equal; time horizon, the trial length and dt; reset, to rest and detached in the backward pass; learning, surrogate gradient with its steepness and the time constants searched; and the baseline's score. Expect linear bins to do well: the class shifts where one channel's spike lands, which changes that channel's per-bin rates, so a linear read-out sees it, unlike section 3's task. If the baseline matches the spiking network, say so. This solution is a plan; it was not run.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Neftci, Mostafa and Zenke (2019), <a href="https://arxiv.org/abs/1901.09948">Surrogate gradient learning in spiking neural networks</a>, arXiv preprint: the spiking network as a recurrent network, the dead gradient, and the families of solutions, clearly drawn.</li>
<li>Zenke's <a href="https://github.com/fzenke/spytorch">SpyTorch tutorials</a>: a small spiking network trained with a surrogate gradient in PyTorch, step by step; this page's network follows its update order.</li>
<li>Gerstner and colleagues, <a href="https://neuronaldynamics.epfl.ch/online/Ch7.S6.html"><em>Neuronal Dynamics</em>, section 7.6</a>: the problem of neural coding, rates against timing.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026 unless another date is given.</Prose>
<ul>
<li id="ref-carr">Carr and Konishi (1990), <a href="https://doi.org/10.1523/JNEUROSCI.10-10-03227.1990">A circuit for detection of interaural time differences in the brain stem of the barn owl</a>, <em>Journal of Neuroscience</em> 10:3227–3246. Abstract read 29 December 2026 on PubMed Central (PMC6570189): the two sides' axons entering nucleus laminaris dorsally and ventrally, 160 µs over 700 µm at 4 to 7.5 kHz, 3 to 5 m/s, the response at a favourable time difference about double that to one ear. The scanned body was not read.</li>
<li id="ref-neftci">Neftci, Mostafa and Zenke (2019), <a href="https://arxiv.org/abs/1901.09948">arXiv 1901.09948</a>: equations 1 to 5 (the integrate-and-fire cell with exponential synapses, its discrete form), the step's derivative, the four families of approaches, Fig. 3 (surrogate shapes).</li>
<li id="ref-superspike">Zenke and Ganguli (2018), <a href="https://arxiv.org/abs/1705.11146">SuperSpike: supervised learning in multilayer spiking neural networks</a>, arXiv preprint of the article in <em>Neural Computation</em> 30: the fast-sigmoid surrogate, methods.</li>
<li id="ref-zv">Zenke and Vogels (2021), <a href="https://doi.org/10.1101/2020.06.29.176925">The remarkable robustness of surrogate gradient learning for instilling complex function in spiking neural networks</a>, bioRxiv preprint of the article in <em>Neural Computation</em> 33: shape against scale, detached resets (read in part).</li>
<li id="ref-spytorch">Zenke, <a href="https://github.com/fzenke/spytorch/blob/main/notebooks/SpyTorchTutorial1.ipynb">SpyTorch tutorial 1</a>: the detached reset and its comment.</li>
<li id="ref-rueckauer">Rueckauer and colleagues (2017), <a href="https://doi.org/10.3389/fnins.2017.00682">Conversion of continuous-valued deep networks to efficient event-driven networks for image classification</a>, <em>Frontiers in Neuroscience</em> 11:682: the two resets, time steps, operation counts (prose read; equations were images).</li>
<li id="ref-yan">Yan, Bai and Wong (2024), <a href="https://arxiv.org/abs/2409.08290">Reconsidering the energy efficiency of spiking neural networks</a>, arXiv: abstract only.</li>
<li id="ref-gerstner">Gerstner, Kistler, Naud and Paninski, <em>Neuronal Dynamics</em>, <a href="https://neuronaldynamics.epfl.ch/online/Ch7.S6.html">online section 7.6</a>: the candidate codes beyond a rate.</li>
<li id="ref-snntorch">snnTorch documentation, <a href="https://snntorch.readthedocs.io/en/latest/snn.neurons_leaky.html">Leaky</a>: defaults (not run here).</li>
<li id="ref-lava">Lava documentation, <a href="https://lava-nc.org/lava_architecture_overview.html">architecture overview</a>.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now wire integrate-and-fire cells with synaptic currents, compute one input's potential and say why a cell with short time constants detects coincidences; write inputs as rate, latency, synchrony or change events and say when counts or linear bins cannot see a pattern; write a spiking network as a recurrent network unrolled in time; say why the true gradient trains only the readout and how a surrogate derivative with a detached reset trains the hidden layer; derive the backward recurrence and check it against autograd; and say what conversion does and why it needs many steps. You can say what spiking bought on this page's task: no accuracy over a non-spiking twin ({mean('SNN (surrogate)')} against {mean('non-spiking twin')}), less than the coincidence table ({mean('coincidence table')}), a network tied to its step, and a different cost of computing that only hardware can price.</Prose>
<Prose>For learning rules that try to do without backpropagation, see <a href={bio}>Biologically Plausible Learning Rules (Feedback Alignment, Equilibrium Propagation)</a>; for the local rules themselves, <a href={hebb}>Hebbian Learning &amp; Synaptic Plasticity</a>; for networks described by rates instead of spikes, <a href={rates}>Firing-Rate Models and Recurrent Network Dynamics</a>; for the hardware, <a href={neuromorphic}>Neuromorphic Computing</a> and <a href={interfaces}>Neuromorphic Neural Interfaces</a>; for how much a spike's timing can carry, <a href={info}>Neural Information Measures and Communication Metrics</a>; and for the code foundations, <a href={pyBasics}>Python Basics</a> and <a href={numpy}>NumPy</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
