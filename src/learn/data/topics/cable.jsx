import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { EquivFigure, ExamFigure, LeakFigure, TriplingFigure, ArriveFigure, CableFigure, ChargeFigure, ConvergenceFigure, CorridorFigure, DriveFigure, HeatFigure, LookupFigure, ReadFigure, SliceFigure, SteadyFigure, StepFigure, TreeFigure, WrappedFigure } from '../../components/lesson-labs/cable-reading-flow/CblFigures.jsx';
import { MoveLab, SliceLab } from '../../components/lesson-labs/cable-reading-flow/CblLabs.jsx';
import { Table } from '../../components/lesson-labs/cable-reading-flow/CblShared.jsx';
import { branches as BR, byhand, convergence, cpu, firstTuning, forward, grid, inverse, judge, library } from '../cable-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/cable/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), systems = topic('signals-and-systems-for-neuroengineering'), signalling = topic('neurons-synapses-neural-signaling'), glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), propagation = topic('action-potential-propagation-and-myelinated-axon-conduction'), simflow = topic('brian2-nengo-neural-simulation-workflows'), clamp = topic('intracellular-electrophysiology-current-clamp-voltage-clamp-and-model-validation'), numerics = topic('numerical-methods-finite-differences-quadrature-root-finding'), pdes = topic('partial-differential-equations-conservation-boundary-conditions'), numpdes = topic('numerical-pdes-grids-finite-elements-stability'), odes = topic('ordinary-differential-equations-linear-systems'), stimulation = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems');

/* Every computed number is read from cable-results.js and rounded once, here. */
const minus = s => s.replace(/-/g, '−');
const f = (v, d = 2) => minus(v.toFixed(d));
const pc = (v, d = 1) => minus((100 * v).toFixed(d));
const sgnPc = (v, d = 2) => { const t = (100 * v).toFixed(d); return Number(t) === 0 ? `${(0).toFixed(d)}\u00a0%` : `${v > 0 ? '+' : ''}${minus(t)}\u00a0%`; };
const pcUp = (v, d = 2) => minus((Math.ceil(100 * v * 10 ** d - 1e-9) / 10 ** d).toFixed(d));   // a bound, rounded outward
const B = byhand, FC = forward.cells;
const S27 = FC.S27, S10 = FC.S10, T27 = FC.T27;
const farIdx = c => c.sites.reduce((b, s, i) => (s.path_um > c.sites[b].path_um ? i : b), 0);
const far = (c, t) => c.by_tau[String(t)].sites[farIdx(c)];
const farSteady = c => c.sites[farIdx(c)].steady;
const over = judge.far_overstatement;
const overRange = name => { const v = ['0.3', '2.4'].map(t => over[name][t]); return `${f(Math.min(...v))} to ${f(Math.max(...v))}`; };
const LOC = forward.local;
const IS = inverse.summary;
const med = (cell, s, arm, p = 'all') => IS[cell][s][arm][p].median_over_worlds;
const m3 = (cell, s, arm, p) => f(med(cell, s, arm, p), 3);
const pair = (cell, s, a, b) => inverse.pairs[`${cell}|${s}|${a} - ${b}`];
const ci = p => `${p[0] >= 0 ? '+' : '−'}${f(Math.abs(p[0]), 3)} [${f(p[1], 3)}, ${f(p[2], 3)}]`;
const cases = grid.cases;
const dlWorst = Math.max(...cases.map(c => Math.abs(c.arms.d_lambda.soma_err)));
const dlWorstCase = cases.find(c => Math.abs(c.arms.d_lambda.soma_err) === dlWorst);
const centredWorst = Math.max(...cases.map(c => Math.abs(c.arms['d_lambda, place made a centre'].soma_err)));
const oneAt1000 = cases.filter(c => c.x_um === 1000).map(c => c.arms['one per section'].soma_err);
const c1000 = cases.find(c => c.cell === 'S27' && c.x_um === 1000 && c.tau_ms === 0.6);
const tripWorst = judge.tripling_worst;
const cnRun = (dt, m) => grid.time_step.runs.find(r => r.dt_ms === dt && r.method === m);
const RE = judge.rule_errors;
const ruleMax = (rule, cell, t) => RE[rule][`${cell}|${t}`].max;
const factor = v => f(Math.exp(v), 2);
const ex2 = inverse.exam2;
const delivered = ex2.delivered_share_by_size;
const cpuTotal = cpu.forward + cpu.grid + cpu.inverse;
const LIB_CALLS = library.rhs_calls;
const sup = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sci = v => { const [m, e] = v.toExponential(2).split('e'); return `${m} × 10${String(Number(e)).split('').map(ch => sup[ch]).join('')}`; };

const lessonDefinition = {
  title: 'Cable Theory and Multicompartment Neuron Models',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="cbl-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Membrane Biophysics (one patch of membrane: capacitance, leak, time constant, conductance synapses) and Hodgkin-Huxley & Leaky Integrate-and-Fire Models (what this page leaves out: firing). One first-order differential equation and the idea of a second derivative are used; Numerical Methods (finite differences) helps for section 6.">Learn how voltage spreads along a passive dendrite, what the length constant and electrotonic distance are, why a distant input arrives later, wider and much smaller at its peak while its total still arrives with the steady-state loss, when a one-compartment neuron is enough, and how finely a compartmental model must be cut.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 3, 6, 8 and 10 without the parts marked “Deeper”.</Prose>

<Prose>Record at the cell body of a pyramidal neuron in the neocortex and activate synapses further and further out along its dendrite. One study reports: “As inputs became more distal, somatic EPSP amplitude decreased”, and its next sentence begins “Despite marked attenuation (&gt;40-fold)” <Src id="williams">Williams and Stuart 2002</Src> [from the abstract, which names neither the species (rat in the index terms) nor the preparation; the abstract does not say in that sentence which two amplitudes the 40 compares, and reading it as the dendrite’s site against the soma is ours]. In another kind of cell, the pyramidal neurons of hippocampal area CA1, the abstract of a second study states the opposite at the soma: there “dendritic EPSP amplitude increases with distance from the soma”, and “a progressive increase in synaptic conductance seems to be primarily responsible” for keeping the somatic size the same <Src id="magee">Magee and Cook 2000</Src> [from the abstract, which names neither the species (rat in the index terms) nor the preparation]. Equal synapses do not arrive equal, and one kind of cell pays to make them equal again.</Prose>

<Prose>So the question of this lesson is an engineer’s: <strong>a recording at the cell body shows a small, slow bump. Was it a small input close by, or a large one far out? What does the dendrite do to an input on its way, when does a model need the dendrite at all, and if it does, how finely must it be cut?</strong></Prose>

<Prose><strong>Nothing on this page is a claim about a patient, a treatment, a stimulator or the safety of any device.</strong> Every number carries one of three marks: <strong>[source: …]</strong> a number we read in a document, with its conditions, the document named at the mark and linked to its entry under Technical references; <strong>[choice]</strong> a number we picked; <strong>[ours]</strong> our own arithmetic or simulation. We recorded nothing ourselves; every cell on this page is simulated and passive.</Prose>

<Prose><strong>In brief.</strong> A passive dendrite is a leaky tube. A steady input fades along it over a length set by the tube’s thickness, the <strong>length constant</strong>: {f(B.lambda_m_um['2.0 um, S27'] / 1000)} mm for a textbook dendrite 2 µm thick [ours, on Gerstner and colleagues’ values]. For a brief input, <strong>the total arrives and the peak does not</strong>. The area under the bump at the soma shrinks by exactly the steady-state factor, at any input speed (a theorem for a passive cell driven by a current). The peak shrinks far more: at the far end of a 1200 µm dendrite the steady factor is {f(farSteady(S27), 3)} and the peak keeps {f(far(S27, 0.3).peak_ratio, 3)} to {f(far(S27, 2.4).peak_ratio, 3)} for input time constants of 0.3 to 2.4 ms, so the steady-state rule overstates the peak {overRange('S27')} times; the bump also arrives later and wider [ours].</Prose>

<Prose>So read the area or the shape of the bump, not its peak, and only where the bump stands well clear of the noise. Estimating an input’s charge from the somatic trace, with no noise, over ten simulated worlds: reading the peak as if the input had been at the soma was typically off by {m3('S27', '0.0', 'peak read at the soma')} in natural log (a factor of {factor(med('S27', '0.0', 'peak read at the soma'))}); reading the area, by {m3('S27', '0.0', 'area read at the soma')}; looking up the place from the bump’s rise and width on simulations of the same cell, by {m3('S27', '0.0', 'shape lookup, right cell')}; the same lookup built on a different cell, by {m3('S27', '0.0', 'shape lookup, wrong cell')} once one scale was fitted, and {m3('S27', '0.0', 'shape lookup, wrong cell, no scale')} without it [ours]. With slow noise of 0.02 mV and our chosen charges, where the bump’s peak was under 4 times the noise, the plain peak was the best of these ({m3('S27', '0.02', 'peak read at the soma', 'below 4')} against {m3('S27', '0.02', 'area read at the soma', 'below 4')} for the area).</Prose>

<Prose>A point neuron (the whole cell as one patch) is enough for questions about charge and slow signals, within the steady factor. It is not enough for peaks, timing, or the voltage at the input itself: at a thin branch tip the peak there was {f(LOC['tip end'].local_peak_per_pC / LOC['tip end'].soma_peak_per_pC, 1)} times the soma’s, which is where a synapse loses its driving force. And how finely to cut: an input lands at the centre of its compartment, and that move, not the cutting itself, set most of the error of NEURON’s usual rule here (up to {pcUp(dlWorst, 2)} % on the somatic peak); a common check, running again with three times the compartments, kept every error under {pcUp(tripWorst, 2)} % [ours].</Prose>

<Prose>The simple rivals, named plainly: <strong>the point-neuron rule</strong> (nothing is lost on the way); <strong>the steady-state rule</strong> (a peak shrinks like a steady input); <strong>the input-speed rule</strong> (read the loss at the input’s own frequency); <strong>the one-number rule</strong> (one length constant for every branch); for compartments, one per section, ten per length constant, NEURON’s <code>d_lambda</code> rule and the tripling check; and for reading at the soma, the peak or the area read as if the input had been at the soma. The area read at the soma does much of the work when there is no noise.</Prose>

<CorridorFigure />

<Prose>The page uses one picture throughout, a <strong>hostel corridor</strong> [every number in it is a choice]. The lobby with the smoke alarm is the soma. Toast burnt in a room is a brief input; a candle left burning is a steady one. In still air the smoke drifts along the corridor and leaks out through the windows on both walls, so it thins with distance; a wider corridor carries it farther before the windows lose it. A puff from a far room reaches the alarm later, weaker and spread out. The alarm trips on the peak, but the total smoke the lobby receives over the whole time loses only what the windows take. The side corridor is a branch, the dead end a sealed end, and the dashed lines are the fire inspector’s plan, which cuts the corridor into “rooms” that have no walls. Where the picture stops: real smoke rides draughts, and a wider corridor also takes longer to fill, while a membrane’s time constant does not depend on the dendrite’s thickness.</Prose>

<H2>{"1. The object: a dendrite as a row of membrane patches"}</H2>

<Prose><a href={membrane}>Membrane Biophysics</a> drew one patch of membrane as one chamber: a capacitor and a leak. A dendrite is many such patches in a row, joined by the cytoplasm inside the tube, which resists the current running along it. The drawing shows both pictures.</Prose>

<CableFigure />

<Prose>The real cell at the top is there for comparison: its dendrites are the tubes the model straightens. Start at the model’s tube. The <strong>input</strong> (amber arrow) pushes current into the tube. That current has three ways to go, and the drawing labels each: <strong>along the core</strong> towards the soma and towards the tip (orange arrows, thinner as they go, because some current is lost on the way), and <strong>out through the membrane</strong> (lavender arrows, longest near the input, where the voltage is highest). At the right the tube is capped: a <strong>sealed end</strong>, where nothing leaves along the core, so the orange arrow stops at a bar. The amber line above the tube is the steady voltage this input makes: highest at the input, lower towards the soma, which drains current, and level towards the cap.</Prose>

<Prose>The ladder below is the same tube cut into short pieces. Each rung is one patch: a capacitor <M>{"C_m"}</M> and a leak <M>{"g_L"}</M> to the outside, exactly the circuit of <a href={membrane}>Membrane Biophysics</a>. The resistors along the top rail are the cytoplasm. At the middle rung the input current arrives from above, splits along the rail both ways, and part of it leaves down through the leak. For the textbook dendrite every micrometre has {f(B.R_a_MOhm_per_um, 3)} MΩ along the core, {f(B.leak_pS_per_um, 2)} pS of leak and {f(B.cap_fF_per_um, 1)} fF of capacitance [ours, from 100 Ω·cm, 30 kΩ·cm² and 0.9 µF/cm²].</Prose>

<Prose>Three quantities describe the tube. The cytoplasm’s resistivity <M>{"R_{cyt}"}</M> (Ω·cm; NEURON calls it <code>Ra</code>, and it is a resistivity, not a resistance per length) gives the resistance along the core per unit length, <M>{"R_a = 4R_{cyt}/(\\pi D^2)"}</M>, for a tube of diameter <M>{"D"}</M>. The leak per area <M>{"g_L"}</M> (mS/cm²) times the circumference gives the leak per length, <M>{"\\pi D\\, g_L"}</M>, and the capacitance per area <M>{"C_m"}</M> the capacitance per length, <M>{"\\pi D\\, C_m"}</M>. One textbook gives “Typical values for the specific resistance of the intracellular medium and the cell membrane are 100 Ω cm and 30 kΩ cm²”, used for “a dendrite with radius ρ=1 μm” <Src id="gerstner">Gerstner and colleagues, <em>Neuronal Dynamics</em>, section 3.2</Src>. So <M>{"g_L"}</M> = 1/30 mS/cm² here. We use <M>{"C_m"}</M> = 0.9 µF/cm² <Src id="gentet">Gentet and colleagues 2000, as in the module’s opening lesson</Src>; <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> uses 1 µF/cm² from its own sources, as does the node in <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>; the value changes the time constant and nothing about the length constant. The squid axon set’s leak used in <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>, 0.3 mS/cm², is ten times larger than ours and serves another purpose: a membrane with its spike channels, not a passive dendrite.</Prose>

<H2>{"2. Steady spread: the cable equation and the length constant"}</H2>

<Prose>Apply Kirchhoff’s current law at one rung of the ladder, of length <M>{"\\Delta x"}</M>: what flows in along the core from both neighbours, plus the input, either charges the capacitor or leaves through the leak. With <M>{"\\Delta V"}</M> the voltage above rest and <M>{"x_d"}</M> the distance along the dendrite, letting the rungs shrink gives the <strong>cable equation</strong>:</Prose>

<Equation>{"\\tau_m \\frac{\\partial \\Delta V}{\\partial t} = \\lambda_m^2 \\frac{\\partial^2 \\Delta V}{\\partial x_d^2} - \\Delta V + \\frac{i_{inj}}{\\pi D g_L}"}</Equation>

<Equation>{"\\lambda_m = \\sqrt{\\frac{D}{4 R_{cyt}\\, g_L}}, \\qquad \\tau_m = \\frac{C_m}{g_L}"}</Equation>

<Prose>Read it term by term against the drawing. The second derivative is the difference between the current arriving from one side and leaving to the other: the orange arrows. <M>{"-\\Delta V"}</M> is the leak: the lavender arrows. The left side is the capacitor charging. <M>{"i_{inj}"}</M> is the input per unit length. The equation holds for a uniform passive membrane, currents in straight lines, a perfectly conducting outside and a tube thin enough that the voltage is the same across it. The textbook writes the same equation in units of <M>{"\\lambda_m"}</M> and <M>{"\\tau_m"}</M> as “an elegant unit-free form”.</Prose>

<Prose>Two scales come out. <M>{"\\tau_m"}</M> is the membrane’s own time constant, {f(B.tau_m_ms.S27, 1)} ms here, the same for every diameter because both the capacitance and the leak grow with the surface. <M>{"\\lambda_m"}</M>, the <strong>length constant</strong>, is {f(B.lambda_m_um['2.0 um, S27'], 1)} µm for the 2 µm dendrite [ours]; the textbook prints “The corresponding electrotonic length scale is λ=1.2 mm.” It grows with the square root of the diameter: a 0.7 µm branch has {f(B.lambda_m_um['0.7 um, S27'], 0)} µm. On an infinite cable a steady input makes <M>{"\\Delta V \\propto e^{-|x_d|/\\lambda_m}"}</M>, and the textbook says λ “is the length over which the stationary … membrane potential drops by a factor 1/e”. A distance measured in length constants, <M>{"X = x_d/\\lambda_m"}</M>, is the <strong>electrotonic distance</strong>.</Prose>

<SteadyFigure />

<Prose>But a real dendrite ends. The drawing compares three cases for a steady input, as a share of the voltage at the input. On an infinite cable (dashed) the share at 1200 µm is {f(B.far_end_infinite, 3)}. On a 1200 µm dendrite with a sealed far end (amber), with the input at the soma’s end, current that reaches the cap has nowhere to go, the voltage piles up and the share at the end is <M>{"1/\\cosh(L_d/\\lambda_m)"}</M> = {f(B.far_end_sealed, 3)} [ours]. Blue is the case this lesson cares about: the input at the sealed tip and the soma at the other end, which drains current and pulls the share lower again. An infinite-cable result does not hold for a finite cell; the cell’s ends and its soma decide.</Prose>

<Prose>From here on we compare everything on three simulated cells [ours]: <strong>the dendrite</strong>, a 20 µm soma with one 2 µm dendrite 1200 µm long and Gerstner’s membrane (<M>{"\\tau_m"}</M> {f(B.tau_m_ms.S27, 0)} ms, <M>{"\\lambda_m"}</M> {f(S27.lambda_trunk_um, 0)} µm); <strong>the leakier dendrite</strong>, the same with <M>{"\\tau_m"}</M> = 10 ms (<M>{"g_L"}</M> 0.09 mS/cm², <M>{"\\lambda_m"}</M> {f(S10.lambda_trunk_um, 0)} µm) [choice]; and <strong>the tree</strong>, a 2 µm trunk of 600 µm forking into two 0.7 µm tips of 400 µm, with a 1 µm basal branch of 200 µm [choice]. Each is cut into compartments of at most 10 µm and stepped with Crank–Nicolson at dt = 0.025 ms (section 6 shows both are fine enough).</Prose>

<Prose><strong>The one-number rule</strong> takes one length constant (the trunk’s) for every branch and multiplies by <M>{"e^{-x_d/\\lambda_m}"}</M>. It ignores the ends and the diameters; section 3 scores it.</Prose>

<H2>{"3. Time: later, weaker, wider, and what still arrives whole"}</H2>

<Prose>Synaptic inputs are brief. We give every input the same charge, 1 pC, as an alpha-shaped current that rises and falls with a time constant <M>{"\\tau_e"}</M> of 0.3, 0.6, 1.2 or 2.4 ms [choice]. The picture below follows one input 1000 µm out on the dendrite.</Prose>

<HeatFigure />

<Prose>In the upper panel height is the place along the dendrite (soma at the bottom) and time runs to the right; brightness is the voltage. The bright spot starts at the input and spreads up and down while it fades: charge leaves the input along the core and through the membrane, as in the cable drawing, and the voltage everywhere settles back with <M>{"\\tau_m"}</M>. The lower panel is the soma’s voltage. The same input 50 µm from the soma (amber) makes a tall, quick bump; from 1000 µm (blue) the bump is low, late and wide. The textbook says the same: “In the absence of active amplification mechanisms, synaptic input at distal dendrites produces … broader and weaker response at the soma as compared to synaptic input at proximal dendrites.”</Prose>

<Prose>Yet something arrives whole. Follow the charge.</Prose>

<ChargeFigure />

<Prose>The input puts in a charge <M>{"Q"}</M>. For a while some of it sits on the membrane’s capacitance, but the cell starts at rest and ends at rest, so in the end every bit of it has left through the leak somewhere. Integrate the cell’s equation over all time and the capacitor’s term drops out:</Prose>

<Equation>{"C\\,\\frac{dV}{dt} = -\\Gamma\\,V + I(t)"}</Equation>

<Equation>{"\\Gamma \\int_0^\\infty V\\,dt = \\int_0^\\infty I\\,dt = Q"}</Equation>

<Equation>{"\\int_0^\\infty V_{soma}\\,dt = R_{tr}\\,Q"}</Equation>

<Prose>Here <M>{"\\Gamma"}</M> is the matrix of all leak and core conductances of the compartments, and <M>{"R_{tr}"}</M> is the <strong>transfer resistance</strong>, the steady voltage at the soma per nA put in at the input’s place. So <strong>the area under the somatic bump equals the steady transfer resistance times the charge, whatever the input’s speed</strong>. The conditions: a passive linear membrane, a current input, and rest before and after. The bars in the drawing show it for the input at the far end: the area keeps the steady share, the peak much less. Section 7 shows what changes for a synapse that is a conductance rather than a current.</Prose>

<Prose>We checked the area theorem in our program, as a fixed line before the runs: the area’s share should equal the steady share within 1 × 10⁻⁴ at every place. <strong>That line failed as written</strong>: the largest difference was {sci(judge.L1_values.worst)} [ours]. The cause is the input, not the theorem: an alpha current sampled every 0.025 ms carries slightly less or more than 1 pC. Divided by the charge the sampled input actually carries (summed from its samples), the difference was {sci(judge.L1_values.worst_divided_by_sampled_charge)}. The ideas add up; the line was wrongly written.</Prose>

<ArriveFigure />

<Prose>The drawing gives the soma’s peak and area for an input at each place along the dendrite, as shares of the same input at the soma. The thick neutral line is the area, and it lies on the steady-state rule, as the theorem says. The four amber lines are the peaks, lowest for the fastest input. At the far end the steady-state rule says {f(farSteady(S27), 3)}; the peaks keep {f(far(S27, 0.3).peak_ratio, 3)}, {f(far(S27, 0.6).peak_ratio, 3)}, {f(far(S27, 1.2).peak_ratio, 3)} and {f(far(S27, 2.4).peak_ratio, 3)} for input time constants of 0.3, 0.6, 1.2 and 2.4 ms [ours]. The bump at the soma peaks {f(far(S27, 0.6).t_peak_ms, 1)} ms after the input starts against {f(S27.by_tau['0.6'].soma_t_peak, 2)} ms for the input at the soma, and is {f(far(S27, 0.6).half_width_ms, 1)} ms wide at half height against {f(S27.by_tau['0.6'].soma_half_width, 1)} (input time constant 0.6 ms).</Prose>

<Prose>The lavender dashed line is <strong>the input-speed rule</strong>: the loss read from the transfer at the single frequency 1/(2π<M>{"\\tau_e"}</M>). It is far too pessimistic: {f(far(S27, 0.6).speed_ratio, 3)} at the far end against a true {f(far(S27, 0.6).peak_ratio, 3)} at 0.6 ms. A brief input holds every frequency, and the slow ones, which pass well, carry the charge that arrives.</Prose>

<Table caption="How far each one-line rule for the somatic peak can be off: the largest |natural log of predicted ÷ true peak| over all places of each cell, and the factor it means [ours]" headings={['rule (what it is told)', 'the dendrite, input time constant 0.3 ms', 'the dendrite, 0.6 ms', 'the leakier dendrite, 0.6 ms', 'the tree, 0.6 ms']} rows={[
  ['point-neuron rule (nothing)', 'point-neuron rule'],
  ['steady-state rule (cell and membrane)', 'steady-state rule'],
  ['input-speed rule (cell, membrane and input speed)', 'input-speed rule'],
  ['one-number rule (distance and the trunk’s length constant)', 'one-number rule'],
  ['fitted rule (steady share to a power fitted on the dendrite)', 'fitted rule'],
].map(([name, key]) => [name, ...[['S27', 0.3], ['S27', 0.6], ['S10', 0.6], ['T27', 0.6]].map(([c, t]) => `${f(ruleMax(key, c, t), 3)} (factor ${factor(ruleMax(key, c, t))})`)])} />

<Prose>No one-line rule is within a factor of 1.25 at every place. The input-speed rule is worst in every column of the table, up to a factor of {factor(ruleMax('input-speed rule', 'S27', 0.3))} on the dendrite at 0.3 ms; only for slow inputs on the leakier dendrite (1.2 and 2.4 ms, not in the table) is the point-neuron rule worse. Among the rules that ignore the input’s speed, the point-neuron rule is worst, up to a factor of {factor(ruleMax('point-neuron rule', 'S10', 0.3))} on the leakier dendrite at 0.3 ms. The steady-state rule overstates the far-end peak by {overRange('S27')} times on the dendrite, {overRange('S10')} on the leakier one and {overRange('T27')} at the tree’s tip end, across the four input speeds. The one-number rule does better than the steady-state rule on peaks, by luck: an infinite cable’s exponential falls faster than a sealed dendrite’s voltage, and that error partly offsets the peak’s extra loss. <strong>The fitted rule</strong>, the steady share raised to a power fitted on the dendrite for each input speed ({f(judge.fit_a['0.6'], 2)} at 0.6 ms), is within a factor of {factor(ruleMax('fitted rule', 'T27', 0.6))} on the tree at 0.6 ms but off by a factor of {factor(ruleMax('fitted rule', 'S10', 0.6))} on the leakier dendrite: a power learnt on one membrane does not carry to another [ours]. A modelling study of reconstructed CA1 cells reports the same order in words: “Charge suffered the least and voltage suffered the most attenuation” <Src id="mainen">Mainen and colleagues 1996, from the abstract; a model</Src>.</Prose>

<Prose>The lab runs the same cells. Choose the cell, the place and the input’s speed; the readout prints the peak’s share against the steady share.</Prose>

<MoveLab />

<Prose>Move the input outwards on the dendrite at 0.3 ms, then at 2.4 ms: the steady share is the same for both, the peak’s share is not. On the tree, watch what happens once the input passes the fork into a thin tip.</Prose>

<H2>{"4. Thick and thin: how far, how fast"}</H2>

<Prose>The cable equation also says how fast a disturbance spreads. Divide it by <M>{"\\tau_m"}</M>: the voltage spreads like smoke from a puff, with a spreading coefficient <M>{"\\lambda_m^2/\\tau_m = D/(4R_{cyt}C_m)"}</M>, {f(B.spread_coefficient_um2_per_ms, 0)} µm² per ms for the 2 µm dendrite [ours]. Thicker tubes spread farther (<M>{"\\lambda_m \\propto \\sqrt{D}"}</M>) in the same time (<M>{"\\tau_m"}</M> does not depend on <M>{"D"}</M>).</Prose>

<Prose>That is the passive half of how a spike travels along an axon. <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> said the event rebuilds itself ahead of itself. The current of the event spreads along the core exactly as in this lesson’s drawing and charges the membrane ahead towards the point where it fires. If the membrane and its channels are the same per area at every size, and the wave rebuilds itself at a fixed share of its height, its speed scales as <M>{"\\lambda_m/\\tau_m \\propto \\sqrt{D}"}</M>: the square-root law that <a href={glia}>Neural Cell Biology</a> quoted for unwrapped axons, without a constant. We print no constant either: the firing half belongs to <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>, and how fast a spike runs along a wrapped fibre, and why short internodes conduct slowly, to <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>.</Prose>

<div className="cbl-branch">
<p className="cbl-branch-head"><strong>Deeper: the charging time of one wrapped stretch.</strong></p>

<WrappedFigure />

<Prose>Wrap the axon in a sheath, as in the drawing. The current along the core (orange) runs from one node towards the next, through the axon’s resistance per length, <M>{"R_a \\propto 1/D_a^2"}</M>, and charges the sheath’s capacitance per length on the way. That capacitance depends only on the ratio of the axon’s diameter to the outer one (the sheath ratio), and the leak through the sheath is so small that it drops out. Put these into the cable equation without its leak term and the time for the voltage to spread over one stretch of length <M>{"L"}</M> is</Prose>

<Equation>{"t_{charge} \\propto R_a\\, C_{sheath}\\, L^2 \\propto \\left(\\frac{L}{D_a}\\right)^2"}</Equation>

<Prose>times a factor set by the sheath ratio alone. This is the derivation <a href={glia}>Neural Cell Biology</a> pointed here for. Cable theory gives this charging time of one wrapped stretch; how fast a spike runs along a wrapped fibre, and why short internodes conduct slowly, is taken up in <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>.</Prose>
<p className="cbl-branch-end">End of the deeper part.</p>
</div>

<H2>{"5. Branches"}</H2>

<Prose>A real dendrite forks. At a fork two things hold: the voltage is the same in the parent and both daughters where they meet, and the current coming up the parent equals the sum going into the daughters.</Prose>

<TreeFigure />

<Prose>Follow the orange arrow up the trunk to the fork: there it splits into the two tips. How easily a long branch takes up current grows with its diameter to the power 3/2. So when the daughters’ <M>{"D^{3/2}"}</M> add up to the parent’s, the current at the fork sees just more trunk, and the whole path can be treated as one uniform cylinder: Rall’s equivalent cylinder. Its conditions, as one set of course notes lists them: “All the ends are the same conditions, sealed.”, “The electrotonic lengths of 1 and 2 are the same”, the same membrane and cytoplasm in every branch, and the 3/2 rule at every fork <Src id="ermentrout">Ermentrout’s course notes, “Equivalent Cylinders”</Src>. Real trees often break it: a modelling study of reconstructed CA1 cells reports that “The anatomy exhibited extreme departures from a key assumption of the equivalent cylinder model” <Src id="mainen">Mainen and colleagues 1996, from the abstract</Src>.</Prose>

<EquivFigure />

<Prose>Ours breaks it on purpose: the trunk’s sum is {f(B.three_halves.trunk, 2)} and the two tips’ is {f(B.three_halves['two tips'], 2)}. The drawing follows one path three ways, to scale along its length. Row 1 is our tree. In row 2 the two equal tips are merged into one branch: diameter <M>{"d_{eq} = (2\\,d^{3/2})^{2/3}"}</M>, here {f(BR.ours.d_eq_um, 2)} µm, at the length that keeps its electrotonic length, <M>{"L\\sqrt{d_{eq}/d}"}</M>, here {f(BR.ours.L_eq_um, 0)} µm. That merge is always allowed for equal tips and gave {f(BR.ours.cylinder / BR.ours.tree_one_tip, 4)} of the tree’s somatic peak. But the merged branch is thinner than the trunk: the red mark at the join is the step the 3/2 rule forbids. Row 3 is <strong>the uniform-cylinder rival</strong>, which ignores the step: soma to tip as one 2 µm cylinder of the same electrotonic length, {f(BR.ours.uniform_L_um, 0)} µm (computed after the main runs; it was not one of the lines fixed beforehand) [ours, <code>branches.py</code>]. On our tree it puts a tip input’s somatic peak at {f(BR.ours.uniform / BR.ours.tree_one_tip, 3)} of the tree’s. On a tree whose tips are made 1.26 µm, so that the rule holds and row 2 has no step, the same collapse gives {f(BR.obeys.uniform / BR.obeys.tree_one_tip, 3)}.</Prose>

<Prose>The bars in the drawing show the other thing a thin tip does: an input at its end raised the tip itself to {f(LOC['tip end'].local_peak_per_pC, 0)} mV per pC, against {f(LOC['tip end'].soma_peak_per_pC, 2)} mV per pC at the soma [ours, input time constant 0.5 ms]. A thin tip has little membrane to share a charge with and a high resistance back to the trunk, so its own voltage swings far.</Prose>

<H2>{"6. Compartments: how finely to cut"}</H2>

<Prose>Every cell on this page was solved by cutting it into pieces, the ladder of section 1 with finite rungs. Each piece, a <strong>compartment</strong>, is treated as one well-mixed patch. A compartment is a slice of our making, not a part of the cell: the membrane has no walls there.</Prose>

<SliceFigure />

<Prose>The drawing cuts the same dendrite into 1, 3 and 9 compartments. Each has its node at its centre (dots), and current flows only between neighbouring centres (orange). An input asked for at 1000 µm (blue pin) goes to the centre of the compartment that holds it: with one compartment that is 600 µm, with three or nine it happens to be 1000 µm. Our simulator does this; how another simulator places an input is a question for its documentation.</Prose>

<Prose>The cut ladder is a set of ordinary differential equations, one per compartment: <M>{"C\\,dV/dt = -\\Gamma\\,V + I(t)"}</M>, the left side of section 3’s theorem. <a href={numerics}>Numerical Methods</a> and <a href={numpdes}>Numerical PDEs</a> teach the finite differences behind it. Stepping it forward explicitly (new voltage from old currents alone) is cheap per step but stable only for steps below {f(grid.explicit_limit_ms * 1000, 2)} µs on our 10 µm grid [ours]. So simulators step it implicitly.</Prose>

<StepFigure />

<Prose>The drawing shows one step of <strong>Crank–Nicolson</strong>, the method our programs always use. The currents between compartments and through the leaks are taken half from the old voltages (top row, time <M>{"t"}</M>) and half from the new ones (bottom row, <M>{"t + dt"}</M>), so the new voltages of neighbours depend on each other and are found together. Because every compartment has one parent, that is fast: one sweep from the tips to the soma removes each compartment’s link to its child, and one sweep back from the soma fills in the new voltages. <strong>Backward Euler</strong> takes all the currents from the new voltages; it is more forgiving and less accurate.</Prose>

<Prose>How fine must the cut be? We fixed the test before running it [ours, <code>grid.py</code>]. For each cell, input places at 300, 700 and 1000 µm on the dendrites, and at 300 µm up the trunk and 200 and 375 µm into a tip on the tree, input time constants 0.6 and 2.4 ms, we compared the somatic peak and the peak at the input with a reference: the place made a compartment centre, compartments of about 2.5 µm, and an extrapolation from that grid and one three times finer (tripling keeps every centre a centre). Five ways of choosing the number of compartments were tried: one per section; ten per length constant; <strong>the <code>d_lambda</code> rule</strong>, NEURON’s guide’s <code>nseg = int((L/(d_lambda*lambda_f(freq))+0.9)/2)*2 + 1</code> with “<code>freq = 100</code>” Hz and “<code>d_lambda = 0.1</code>”, where <M>{"\\lambda_f"}</M> is the length constant at 100 Hz, called there “reasonable values for most models” <Src id="neuron">NEURON documentation, “Using the d_lambda rule”, version 9.0.1</Src>; <code>d_lambda</code>’s count moved to the nearest count that makes the place a centre; and <strong>the tripling check</strong>, which starts at <code>d_lambda</code> and triples until neither peak moves by 1 %.</Prose>

<TriplingFigure />

<Prose>The top chain of boxes is the tripling check: start from the <code>d_lambda</code> count n, run n and 3n, and ask whether the peak at the soma or at the input moved by 1 % or more. If yes, the arrow loops back: n becomes 3n and the question is asked again; if no, stop and keep the finer run (we allowed at most four runs). Below it is what the check is judged against: the input’s place made a centre, slices of about 2.5 µm (N of them), runs at N and 3N, and Richardson’s extrapolation. The centred differences make the error fall about nine times per tripling, so the finer run plus one eighth of the change between the two runs removes most of what is left. The last lines of the drawing give the score: each way of choosing compartments is judged by its peak ÷ the reference − 1.</Prose>

<Table caption="Error against the reference, somatic peak and peak at the input, for an input 1000 µm out on the dendrite, input time constant 0.6 ms [ours]" headings={['way of choosing compartments', 'compartments in the dendrite', 'where the input lands (µm)', 'somatic peak, error', 'peak at the input, error']} rows={Object.entries(c1000.arms).map(([k, a]) => [k.startsWith('d_lambda') ? <><code>d_lambda</code>{k.slice(8)}</> : k, String(a.nseg[0]), f(a.landed_um, 1), sgnPc(a.soma_err), sgnPc(a.local_err)])} />

<Prose>Over all {cases.length} cases: one compartment per section put the somatic peak of an input at 1000 µm {pc(Math.min(...oneAt1000), 1)} % to {pc(Math.max(...oneAt1000), 1)} % high, because it moved the input to 600 µm. The <code>d_lambda</code> rule was within {pcUp(dlWorst, 2)} % on the somatic peak everywhere, <strong>which fails the line we had fixed, 1 %</strong>: its worst case was the {dlWorstCase.cell === 'S10' ? 'leakier dendrite' : 'dendrite'} at {dlWorstCase.x_um} µm, where the input landed at {f(dlWorstCase.arms.d_lambda.landed_um, 1)} µm. With its count moved so that the place is a centre, its largest somatic error was {pc(centredWorst, 2)} %: the move of the input, not the size of the slices, made the error. The same held for the peak at the input, where the move matters most: at 1000 µm, {pc(c1000.arms.d_lambda.local_err, 2)} % snapped against {pc(c1000.arms['d_lambda, place made a centre'].local_err, 2)} % centred. The tripling check kept every error under {pcUp(tripWorst, 2)} % at a cost of 2 to 4 runs [ours].</Prose>

<ConvergenceFigure />

<Prose>The drawing shows the peak at the input against the number of compartments. With the input moved to the nearest centre (blue circles) the error jumps up and down as the centres slide past 1000 µm. With counts that keep 1000 µm a centre (amber squares), it falls smoothly: by {convergence.tripling_ratios.map(r => f(r, 1)).join(', ')} times for the successive triplings from 3 to 243 compartments [ours, <code>convergence.py</code>], so about nine times once the slices are fine, the second-order error of the centred differences.</Prose>

<Prose>And the time step, on the reference grid against dt = 0.00625 ms: Crank–Nicolson at 0.025 ms was off by {pc(cnRun(0.025, 'Crank-Nicolson').soma_err, 3)} % on the somatic peak and {pc(cnRun(0.025, 'Crank-Nicolson').local_err, 3)} % on the local one; backward Euler at 0.1 ms by {pc(cnRun(0.1, 'backward Euler').soma_err, 2)} % on the somatic peak [ours].</Prose>

<SliceLab />

<Prose>Set 29 compartments and move the input from 100 to 1100 µm: the error follows where the input lands. Then try the counts that put it on a centre.</Prose>

<Prose>With NEURON the same cell is a few lines; the program below follows the NEURON 9.0.x documentation and is <strong>not run by us</strong> (NEURON is not installed where this lesson was made), so no output is shown. Its soma is a 20 × 20 µm cylinder with the same membrane area as our sphere, and its dendrite joins the soma’s end, so its numbers would differ a little from ours.</Prose>
<Program file="neuron_route.py" />

<H2>{"7. Passive and active"}</H2>

<Prose>Every cell here is passive, and every input so far was a current. A real synapse is a conductance to a battery.</Prose>

<DriveFigure />

<Prose>The synapse’s current is its conductance times the gap between the patch’s voltage and the battery’s 0 mV (65 mV above rest): the driving force of <a href={membrane}>Membrane Biophysics</a>. As the patch rises, that gap shrinks. At a thin tip a small input already raises the patch a lot, so the synapse delivers less charge than its size promises. At the tree’s tip end a 1 nS input (time constant 0.5 ms) delivered {pc(1 - LOC['tip end'].conductance['1.0'].share_of_rest_drive, 1)} % less charge than it would at a constant 65 mV driving force, and a 20 nS input {pc(1 - LOC['tip end'].conductance['20.0'].share_of_rest_drive, 1)} % less; at the soma the same inputs lost {pc(1 - LOC.soma.conductance['1.0'].share_of_rest_drive, 1)} % and {pc(1 - LOC.soma.conductance['20.0'].share_of_rest_drive, 1)} % [ours]. The area theorem still holds for the charge the synapse delivers; it is the delivered charge that is no longer in proportion to the synapse.</Prose>

<Prose>Real dendrites are also not passive, and nothing below was simulated by us. One study recorded from the soma and from the dendrite of the same layer 5 pyramidal neurons at once, in slices of rat cortex at 35 to 37 °C, and built models of the same reconstructed cells. It reports the cytoplasm’s resistivity as “relatively low (~70 to 100 Ωcm)” and resting conductances “present at a higher density in the distal apical dendrites” <Src id="stuart">Stuart and Spruston 1998; rat</Src>. How they found that bears on this page’s own assumption, a membrane that is the same everywhere. A uniform model fitted to the steady attenuation needed a resistivity of 151, 147 and 175 Ω cm in the three cells; fitted to short pulses instead, it gave 71 to 92 Ω cm and too little steady attenuation. Only a membrane that leaks more towards the tips fitted both <Src id="stuart">Stuart and Spruston 1998, models</Src>.</Prose>

<LeakFigure />

<Prose>In the drawing, the arrows leaving the apical trunk are the resting leak. On the left they are all alike, as in every cell of this page; on the right they grow up the trunk. A uniform model can match one reading by moving the error into another number, here the resistivity, and then miss the other reading. So a fitted resistivity is only as good as the assumption about where the leak sits. In CA1 cells, “Fifty per cent attenuation of steady-state somatic voltage changes occurred at a distance of 238 microm from the soma and 409 microm after blocking the hyperpolarization-activated (H) conductance” <Src id="golding">Golding and colleagues 2005, from the abstract; rat according to the index terms</Src>; the same study’s models found “greater than 100-fold attenuation for synapses on many small, distal dendrites” <Src id="golding">Golding and colleagues 2005, model</Src>. Voltage-gated channels that amplify or regenerate an input are the machinery of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> and of later lessons.</Prose>

<H2>{"8. What can be read at the soma"}</H2>

<Prose>Back to the opening’s question. An electrode at the soma sees one bump. How large was the input that made it?</Prose>

<LookupFigure />

<Prose>Besides the peak and the area, the drawing shows a third way to read the bump, <strong>the shape lookup</strong>. Step 1: measure the bump’s rise time, its width at half height and its area. Step 2: among past simulated inputs of known place, find those whose rise and width are nearest. Step 3: take the median of their places. Step 4: divide the area by the transfer resistance of that place, which by section 3’s theorem gives the charge. The right-cell lookup builds its table from simulations of the very cell being questioned; on a real cell that model is exactly what is uncertain, so we also ran <strong>the wrong-cell lookup</strong>, whose table comes from another cell: the leakier dendrite’s table used on the dendrite, and the dendrite’s used on the tree.</Prose>

<Prose>The exam, fixed before it was run [ours, <code>inverse.py</code>]: ten worlds (seeds 1201 to 1210), each with 400 past and 400 test inputs. Past inputs sit every 50 µm with input time constants 0.3, 0.6, 1.2 and 2.4 ms; test inputs sit 25 µm off that grid with 0.42, 0.85 and 1.7 ms, so no test input repeats a past place or speed; 10 % are at the soma; charges are spread evenly on a log scale from 0.005 to 0.05 pC [choice]. Slow noise (correlation time 20 ms) of 0, 0.02 or 0.05 mV r.m.s. is added [choice]. Every way of reading gets one scale fitted on past inputs of known size from the questioned cell (such a calibration needs inputs of known size, which a real experiment would have to supply), and every way that uses the area gets its own integration window from the same list; each neighbour count is chosen only with the table that way of reading uses. The one way given no input of known size, the wrong-cell lookup without a scale, cannot fit a window either: its window is fixed at the longest, 115 ms, and its neighbour count is chosen on the wrong cell’s own simulated places. Also scored: the fitted readout (a least-squares line from the peak, area, rise and width to the log charge), the area shrunk towards the past average with one fitted weight, and the past average alone. Telling the reader the true place gives <strong>a limit</strong>, never ranked. The score is the median absolute natural-log error of each world, and the tables give the median over the ten worlds.</Prose>

<ExamFigure />

<Prose>Read the drawing from the top. On the dendrite, the amber ticks above are the past inputs, one every 50 µm with known sizes; the blue ticks below are the test inputs, halfway between, with sizes the reader must find. On the time-constant axis the amber squares are the past speeds and the blue circles the test speeds, which fall between them. The arrow is the calibration: each way of reading fits its one scale (and, if it uses the area, its window) on the past, and then uses it unchanged on the test. At the bottom, a bump at the soma sits in slow noise (the grey band), and every result is also reported in three bands of the clean peak ÷ the noise: under 4, 4 to 20, over 20.</Prose>

<ReadFigure />

<Table caption="Reading the charge of an input on the dendrite from the soma’s trace: median |natural log error| over ten worlds (no noise; 0.02 mV noise in three bands of peak ÷ noise) [ours]" headings={['way of reading', 'no noise', '0.02 mV noise, all inputs', '0.02 mV, peak under 4× noise', '0.02 mV, peak 4 to 20× noise', '0.02 mV, peak over 20× noise']} rows={['peak read at the soma', 'area read at the soma', 'shape lookup, right cell', 'shape lookup, wrong cell', 'shape lookup, wrong cell, no scale', 'fitted readout', 'area shrunk to the average', 'the past average', 'told the place (a limit)'].map(a => [a, m3('S27', '0.0', a), m3('S27', '0.02', a), m3('S27', '0.02', a, 'below 4'), m3('S27', '0.02', a, '4 to 20'), m3('S27', '0.02', a, 'above 20')])} />

<Prose>Without noise the ranking is clear. The area read at the soma beats the peak read at the soma (difference of medians {ci(pair('S27', '0.0', 'area read at the soma', 'peak read at the soma'))}, a 95 % t interval over the ten worlds: the range that would hold the true mean difference 95 times in 100 if the worlds are a fair sample), and the right-cell lookup beats the area ({ci(pair('S27', '0.0', 'shape lookup, right cell', 'area read at the soma'))}). The wrong-cell lookup also beats the area once its one scale is fitted ({ci(pair('S27', '0.0', 'shape lookup, wrong cell', 'area read at the soma'))}); without the scale it is off by a factor of {factor(med('S27', '0.0', 'shape lookup, wrong cell, no scale'))}. The fitted readout matches the right-cell lookup ({m3('S27', '0.0', 'fitted readout')}) [ours].</Prose>

<Prose><strong>Corrected after the page was checked.</strong> In our first run two ways of reading were not given the same freedom as the others: the wrong-cell lookup borrowed the neighbour count tuned with the right cell’s table, and the fitted readout borrowed the area’s window. A check of the finished page found it; we gave each its own tuning and ran the exam again. On the dendrite, the wrong-cell lookup moved from {f(firstTuning['S27|0.0|shape lookup, wrong cell|all'], 3)} to {m3('S27', '0.0', 'shape lookup, wrong cell')} without noise and from {f(firstTuning['S27|0.02|shape lookup, wrong cell|below 4'], 3)} to {m3('S27', '0.02', 'shape lookup, wrong cell', 'below 4')} under 4× noise at 0.02 mV; the fitted readout at 0.02 mV moved from {f(firstTuning['S27|0.02|fitted readout|all'], 3)} to {m3('S27', '0.02', 'fitted readout')} over all inputs and from {f(firstTuning['S27|0.02|fitted readout|above 20'], 3)} to {m3('S27', '0.02', 'fitted readout', 'above 20')} over 20×. No ordering stated on this page changed.</Prose>

<Prose>With noise, everything depends on how far the bump stands above it, and the charges are our choice, so the bands are the result to read. With 0.02 mV of noise, where the peak was under 4 times the noise ({IS.S27['0.02']['peak read at the soma']['below 4'].cases} of 4,000 test inputs), the peak read at the soma was best ({m3('S27', '0.02', 'peak read at the soma', 'below 4')}); between 4 and 20 times, the right-cell lookup ({m3('S27', '0.02', 'shape lookup, right cell', '4 to 20')}) and the wrong-cell one ({m3('S27', '0.02', 'shape lookup, wrong cell', '4 to 20')}) led the area ({m3('S27', '0.02', 'area read at the soma', '4 to 20')}); above 20 times the lookups led further. With 0.02 mV over all inputs the wrong-cell lookup led the area by {ci(pair('S27', '0.02', 'shape lookup, wrong cell', 'area read at the soma'))}. At 0.05 mV, over all inputs, the area’s lead over the peak shrank to {ci(pair('S27', '0.05', 'area read at the soma', 'peak read at the soma'))} and the lookups’ lead over the area to {ci(pair('S27', '0.05', 'shape lookup, right cell', 'area read at the soma'))} (right cell) and {ci(pair('S27', '0.05', 'shape lookup, wrong cell', 'area read at the soma'))} (wrong cell). On the tree the order was the same: without noise, peak {m3('T27', '0.0', 'peak read at the soma')}, area {m3('T27', '0.0', 'area read at the soma')}, right-cell lookup {m3('T27', '0.0', 'shape lookup, right cell')}, wrong-cell lookup {m3('T27', '0.0', 'shape lookup, wrong cell')} [ours].</Prose>

<Prose>A second exam used conductance synapses on the tree, without noise, on a grid of places, the three test speeds and sizes of 0.2, 1 and 5 nS. A 5 nS input delivered a median of {pc(delivered['5.0'].median, 0)} % of the charge it would have delivered at rest’s driving force, and as little as {pc(delivered['5.0'].min, 0)} % [ours]. Read with a scale fitted on current inputs, the area’s error at 5 nS was {f(ex2.fit_on['current past']['area read at the soma']['5.0'].median, 3)}, against {f(ex2.fit_on['current past']['area read at the soma']['0.2'].median, 3)} at 0.2 nS; even told the true place, it was {f(ex2.fit_on['current past']['told the place (a limit)']['5.0'].median, 3)} at 5 nS. Fitted on conductance inputs instead, the area’s error at 5 nS fell to {f(ex2.fit_on['conductance past']['area read at the soma']['5.0'].median, 3)}. Large synapses on thin branches hide part of their size from the soma.</Prose>

<H2>{"9. When is a point neuron enough?"}</H2>

<Table caption="The whole cell as one patch, by question [ours, on the three simulated cells]" headings={['question', 'one patch is enough?', 'the number that decides it']} rows={[
  ['total charge or a slow, steady input reaching the soma', 'yes, within the steady factor', `the steady transfer share: ${f(farSteady(S27), 3)} at the dendrite’s far end, ${f(farSteady(S10), 3)} on the leakier dendrite, ${f(farSteady(T27), 3)} at the tree’s tip end`],
  ['the peak of a brief input at the soma', 'no', `the steady-state rule overstates the far-end peak ${overRange('S27')} times on the dendrite; the point-neuron rule by a factor of up to ${factor(ruleMax('point-neuron rule', 'S27', 0.3))}`],
  ['when the input arrives and how long it lasts', 'no', `time to peak ${f(far(S27, 0.6).t_peak_ms, 1)} ms against ${f(S27.by_tau['0.6'].soma_t_peak, 2)}; half-width ${f(far(S27, 0.6).half_width_ms, 1)} against ${f(S27.by_tau['0.6'].soma_half_width, 1)} ms (0.6 ms input, far end)`],
  ['the voltage at the input itself (driving force, local channels)', 'no', `${f(LOC['tip end'].local_peak_per_pC / LOC['tip end'].soma_peak_per_pC, 1)} times the soma’s at a thin tip`],
  ['inputs at or near the soma only', 'yes', `at 50 µm the peak keeps ${f(S27.by_tau['0.6'].sites[0].peak_ratio, 3)} (0.6 ms input)`],
]} />

<H2>{"10. Where the description stops"}</H2>

<Prose>Our membrane is passive and uniform; the studies quoted in section 7 report resting conductances that change along the dendrite and an H conductance that changes attenuation by itself. There are no spines, each of which adds membrane and a thin neck. The outside of the cell is treated as a perfect conductor. Our cells are drawn, not reconstructed from a real neuron. The noise is slow noise of one kind, and the charge range of the exam is our choice; the bands of section 8 are the way to read it. And nothing here fires.</Prose>

<H2>{"11. The answer"}</H2>

<Prose>Was the small, slow bump a small input nearby or a large one far out? <strong>Its shape says which, and its area says how much.</strong> In a passive cell the area at the soma is the steady transfer resistance times the input’s charge, at any speed; the peak of a brief input shrinks far more than the steady factor ({overRange('S27')} times more at the far end of our dendrite) and arrives later and wider. Without noise, reading the area beat reading the peak ({m3('S27', '0.0', 'area read at the soma')} against {m3('S27', '0.0', 'peak read at the soma')}), and a lookup of the place from rise and width did better still ({m3('S27', '0.0', 'shape lookup, right cell')} on the same cell, {m3('S27', '0.0', 'shape lookup, wrong cell')} built on a different cell with one fitted scale). Where the bump’s peak is under 4 times the noise, the plain peak was best ({m3('S27', '0.02', 'peak read at the soma', 'below 4')} at 0.02 mV).</Prose>

<Prose>A point neuron is enough for charge and slow signals, not for peaks, timing or local voltage. No one-line rule predicts the peak within a factor of 1.25 everywhere; for fast inputs the input-speed rule is worst, and among the rules that ignore the input’s speed, the point-neuron rule. A compartmental model must be cut finely enough, but here the larger error came from where the input landed: <code>d_lambda</code> was off by up to {pcUp(dlWorst, 2)} % on the somatic peak (our 1 % line failed), {pc(centredWorst, 2)} % with the input on a centre, and the tripling check kept everything under {pcUp(tripWorst, 2)} %.</Prose>

<Table caption="Simple rivals and what they are enough for [ours]" headings={['rival', 'enough for', 'misleads on']} rows={[
  ['point-neuron rule', 'inputs at or near the soma; total charge within the steady factor', `peaks of distant inputs: up to a factor of ${factor(ruleMax('point-neuron rule', 'S10', 0.3))}`],
  ['steady-state rule', 'the area (exactly, for current inputs)', `the peak: ${overRange('S27')} times too high at the dendrite’s far end`],
  ['input-speed rule', 'nothing tested here', `the peak: far too low, ${f(far(S27, 0.6).speed_ratio, 3)} against ${f(far(S27, 0.6).peak_ratio, 3)} at the far end (0.6 ms)`],
  ['one-number rule', 'a rough peak on the cells tested, by luck', `ends and thin branches; up to a factor of ${factor(ruleMax('one-number rule', 'S27', 0.3))} on the dendrite (0.3 ms)`],
  ['one compartment per section', 'nothing tested here', `moves inputs: ${pc(Math.max(...oneAt1000), 1)} % on the somatic peak at 1000 µm`],
  [<><code>d_lambda</code> rule</>, 'somatic peaks, within the error of where the input lands', `up to ${pcUp(dlWorst, 2)} % on the somatic peak (line 1 %: failed)`],
  ['peak read at the soma', `bumps under 4 times the noise (${m3('S27', '0.02', 'peak read at the soma', 'below 4')} at 0.02 mV)`, `clean bumps: ${m3('S27', '0.0', 'peak read at the soma')} without noise`],
  ['area read at the soma', `clean bumps (${m3('S27', '0.0', 'area read at the soma')} without noise)`, `small bumps in noise: ${m3('S27', '0.02', 'area read at the soma', 'below 4')} under 4× noise; large conductance synapses`],
  ['shape lookup, wrong cell', `with one fitted scale, close to the right-cell lookup (${m3('S27', '0.0', 'shape lookup, wrong cell')} against ${m3('S27', '0.0', 'shape lookup, right cell')})`, `without that scale: ${m3('S27', '0.0', 'shape lookup, wrong cell, no scale')}`],
]} />

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python 3.12, NumPy 2.4.4 and SciPy 1.16.2 on one processor thread. <code>cablesim.py</code> is the simulator and <code>cells.py</code> the three cells. <code>byhand.py</code> is the arithmetic of sections 1 and 2. <code>forward.py</code> is section 3’s experiment, <code>grid.py</code> section 6’s, <code>inverse.py</code> section 8’s, <code>branches.py</code> section 5’s rival, and <code>judge.py</code> reads their results and judges the lines fixed before they were run. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>
<Program file="cablesim.py" />
<Program file="byhand.py" />
<Program file="byhand.stdout.txt" language="text" />
<Program file="forward.py" />
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />

<Prose>With an ordinary library, SciPy’s <code>solve_ivp</code> integrates the same compartment equations with its own step sizes. For an input 1000 µm out its somatic peak is {f(library.peak_library, 5)} mV against our fixed-step program’s {f(library.peak_ours, 5)} mV, a difference of {f(100 * Math.abs(library.peak_library / library.peak_ours - 1), 3)} %; it chose its own steps and took {LIB_CALLS} evaluations of the right-hand side, where our program takes one tridiagonal solve per step of 0.025 ms.</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<H3>{"What the plan said and what was run"}</H3>

<Prose>Twelve lines were fixed before the runs: ten with a pass mark and two that report a comparison with no direction fixed. Of the ten, eight passed and two failed, printed as failed above: the check of the area theorem, whose tolerance ignored the charge of a sampled input (section 3), and <code>d_lambda</code>’s 1 % on the somatic peak (section 6). The plan allowed 10 processor minutes; the three main programs used {f(cpuTotal / 60, 1)} processor minutes, as they print. The uniform-cylinder rival of section 5 was added after the main runs. A first plan of the noisy exam (in our design pilot) gave a window and scale fitted for one way of reading only; the final exam gives every way the same freedom. A check of the finished page found that two ways still borrowed settings (section 8) and the exam was run again with their own tuning, {f((cpu.inverse) / 60, 1)} processor minutes; the numbers on this page are from that run.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Each answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A thin basal dendrite"}</H3>
<Prose>A basal dendrite is 0.5 µm thick, with the membrane and cytoplasm of section 1. What is its length constant? How far from a steady input does the voltage halve on an infinite cable? Why does it never halve on a 300 µm dendrite with the input at one end and the other end sealed?</Prose>
<details><summary>Hint</summary><Prose>Use <M>{"\\lambda_m = \\sqrt{D/(4R_{cyt}g_L)}"}</M> in centimetres, then <M>{"\\lambda_m \\ln 2"}</M>. On the sealed cable compare <M>{"1/\\cosh(L_d/\\lambda_m)"}</M> with one half.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"\\lambda_m"}</M> = √(0.5 × 10⁻⁴ cm / (4 × 100 Ω·cm × 3.333 × 10⁻⁵ S/cm²)) = 0.0612 cm = 612.4 µm. The voltage halves after 612.4 × ln 2 = 424.5 µm. On the 300 µm sealed dendrite the far end holds 1/cosh(300/612.4) = 0.891 of the input’s voltage, and nowhere along it is lower: current that reaches the cap has nowhere to go.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Short and long"}</H3>
<Prose>A steady current enters one end of a sealed dendrite with no soma attached. Give the voltage at the far end as a share of the input end’s for electrotonic lengths <M>{"L_d/\\lambda_m"}</M> of 0.3 and 1.5. For which would the point-neuron rule be within 5 %?</Prose>
<details><summary>Hint</summary><Prose>The sealed cable’s share is <M>{"1/\\cosh(L_d/\\lambda_m)"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>1/cosh(0.3) = 0.957 and 1/cosh(1.5) = 0.425. Only the first, a loss of 4.3 %, is within 5 %; and only for steady inputs: section 3 showed that a brief input’s peak loses more.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A fork"}</H3>
<Prose>A 3 µm parent branch forks into daughters of 1.5 and 2 µm. Does the 3/2 rule hold? What diameter would the second daughter need for it to hold? Which two other conditions does an equivalent cylinder still need?</Prose>
<details><summary>Hint</summary><Prose>Compare <M>{"3^{1.5}"}</M> with the sum of the daughters’ powers; solve for the missing daughter with the power 2/3.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"3^{1.5}"}</M> = 5.196; <M>{"1.5^{1.5} + 2^{1.5}"}</M> = 1.837 + 2.828 = 4.666: it does not hold. The second daughter would need <M>{"(5.196 - 1.837)^{2/3}"}</M> = 2.243 µm. Still needed: both daughters ending at the same electrotonic length with the same (sealed) ends, and the same membrane and cytoplasm in every branch.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Counting compartments"}</H3>
<Prose>How many compartments does the <code>d_lambda</code> rule give a section 500 µm long, 1 µm thick, with a cytoplasm of 150 Ω·cm and a capacitance of 1 µF/cm²? How would you check that it is enough, and what would you report?</Prose>
<details><summary>Hint</summary><Prose><M>{"\\lambda_f"}</M> = 10⁵ × √(diam / (4π × 100 × Ra × cm)) µm; then the guide’s formula with an odd result.</Prose></details>
<details><summary>Solution</summary><Prose><M>{"\\lambda_f"}</M> = 10⁵ × √(1/(4π × 100 × 150 × 1)) = 230.3 µm; 500/(0.1 × 230.3) = 21.71; int((21.71 + 0.9)/2) × 2 + 1 = 23. Run again with 69 compartments and compare the quantities you care about (somatic peak, local peak, timing), with every input placed at a compartment centre in both runs if you can; report the geometry, the end conditions, the units, both counts, the time step and the changes.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Bounding the charge"}</H3>
<Prose>A bump at the soma has an area of 4.0 mV·ms. The input could be anywhere between the soma, where the transfer resistance is 500 MΩ, and a far tip, where it is 350 MΩ. Bound the input’s charge, assuming a current input. Why can a bound from the peak not be given without the input’s speed?</Prose>
<details><summary>Hint</summary><Prose>Section 3’s theorem: area = transfer resistance × charge. mV·ms ÷ MΩ is pC.</Prose></details>
<details><summary>Solution</summary><Prose>4.0/500 = 0.0080 pC and 4.0/350 = 0.01143 pC: between 8.0 and 11.4 fC. The peak’s share of a distant input depends on how brief the input is (0.3 or 2.4 ms gave very different peaks for the same charge), so the peak alone fixes nothing without the speed.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A thinner wrapped axon"}</H3>
<Prose>Halve the axon’s diameter inside a sheath, keeping the length of a wrapped stretch and the sheath ratio. By the Deeper part of section 4, what happens to the charging time of one stretch? What does that not tell you?</Prose>
<details><summary>Hint</summary><Prose>The time goes as <M>{"(L/D_a)^2"}</M> with the sheath-ratio factor fixed.</Prose></details>
<details><summary>Solution</summary><Prose>It grows four times. It says nothing about the conduction speed by itself: that needs the node’s own firing time and how many stretches fit in a millimetre, which are taken up in <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. The same cell in NEURON"}</H3>
<Prose>If you have NEURON, run <code>neuron_route.py</code>, then triple the compartments, then move the stimulus so that it sits at a compartment centre in both runs. Report the geometry, end conditions, units and how the somatic peak changed each time. (We could not run this one; there is no stored answer.)</Prose>
<details><summary>Hint</summary><Prose>With 29 compartments the centres sit every 41.4 µm; 1000 µm is not one of them.</Prose></details>
<details><summary>Solution</summary><Prose>Not carried out by us: NEURON is not installed where this lesson was made. Expect the tripled run to change the somatic peak by a fraction of a percent, and the move of the stimulus onto a centre to change it by about as much as section 6’s table shows for <code>d_lambda</code>; NEURON’s soma geometry differs from ours, so its absolute numbers will not match ours exactly.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch3.S2.html"><em>Neuronal Dynamics</em>, section 3.2</a>. The cable equation, its Green’s function and the sealed finite cable, free online.</li>
<li>NEURON documentation, <a href="https://www.neuronsimulator.org/en/9.0.1/guide/using_the_d_lambda_rule.html">Using the d_lambda rule</a>. The rule as code, for real cells.</li>
<li>Ermentrout, course notes “Passive cell models”, <a href="https://sites.pitt.edu/~phase/bard/bardware/classes/passive2/node14.html">Equivalent Cylinders</a>. Rall’s reduction and its conditions.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Stuart and Spruston read again, in full, on 29 December 2026.</Prose>
<ul>
<li id="ref-gerstner">Gerstner and colleagues, <a href="https://neuronaldynamics.epfl.ch/online/Ch3.S2.html"><em>Neuronal Dynamics</em>, online section 3.2</a>: 100 Ω cm and 30 kΩ cm² for a dendrite of radius 1 µm, “λ=1.2 mm”, λ as the 1/e length, and distal input giving a “broader and weaker response at the soma”.</li>
<li id="ref-williams">Williams and Stuart (2002), <a href="https://doi.org/10.1126/science.1067903">Dependence of EPSP efficacy on synapse location in neocortical pyramidal neurons</a>, <em>Science</em> 295:1907. Abstract only, through Europe PMC.</li>
<li id="ref-magee">Magee and Cook (2000), <a href="https://doi.org/10.1038/78800">Somatic EPSP amplitude is independent of synapse location in hippocampal pyramidal neurons</a>, <em>Nature Neuroscience</em> 3:895. Abstract only, through Europe PMC.</li>
<li id="ref-mainen">Mainen, Carnevale, Zador, Claiborne and Brown (1996), <a href="https://doi.org/10.1152/jn.1996.76.3.1904">Electrotonic architecture of hippocampal CA1 pyramidal neurons based on three-dimensional reconstructions</a>, <em>Journal of Neurophysiology</em> 76:1904. Abstract only, through Europe PMC; a modelling study.</li>
<li id="ref-golding">Golding, Mickus, Katz, Kath and Spruston (2005), <a href="https://doi.org/10.1113/jphysiol.2005.086793">Factors mediating powerful voltage attenuation along CA1 pyramidal neuron dendrites</a>, <em>Journal of Physiology</em>. Abstract only, through Europe PMC.</li>
<li id="ref-stuart">Stuart and Spruston (1998), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6793161/">Determinants of voltage attenuation in neocortical pyramidal neuron dendrites</a>, <em>Journal of Neuroscience</em> 18:3501. Read in full on 29 December 2026 at PubMed Central: simultaneous somatic and dendritic recordings in rat layer 5 pyramidal neurons at 35 to 37 °C, and models of three reconstructed cells.</li>
<li id="ref-ermentrout">Ermentrout, course notes “Passive cell models” (1998), <a href="https://sites.pitt.edu/~phase/bard/bardware/classes/passive2/node14.html">Equivalent Cylinders</a>: the conditions of the equivalent cylinder and the 3/2 rule.</li>
<li id="ref-neuron">NEURON documentation 9.0.1, <a href="https://www.neuronsimulator.org/en/9.0.1/guide/using_the_d_lambda_rule.html">Using the d_lambda rule</a>: the <code>lambda_f</code> formula, <code>freq = 100</code>, <code>d_lambda = 0.1</code> and the odd <code>nseg</code> formula. The paper it cites (Hines and Carnevale 2001) was not read by us.</li>
<li id="ref-gentet">Gentet, Stuart and Clements (2000), <a href="https://doi.org/10.1016/S0006-3495(00)76293-X">Direct measurement of specific membrane capacitance in neurons</a>, <em>Biophysical Journal</em> 79:314: 0.9 µF/cm², as used by the module’s opening lesson.</li>
<li>Not used: Rall’s own papers on the equivalent cylinder (1959, 1967), which would have let us check its conditions at their source; they are not on PubMed Central and the publishers’ copies are not open, so the conditions are taken from Ermentrout’s notes. Not read: an answer on the NEURON forum (<a href="https://www.neuron.yale.edu/phpBB/viewtopic.php?p=2531">neuron.yale.edu, forum thread</a>) said by a search result to advise tripling the number of compartments until the result stops changing; the site did not answer on 29 December 2026. The tripling check of section 6 is ours, fixed before the runs, and rests on no such advice.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw a dendrite as a ladder of membrane patches and say where an input’s current goes; derive the cable equation and compute a length constant with its units; tell an infinite cable from a sealed finite one; explain why the area of a somatic bump keeps the steady share exactly while its peak does not; test a tree against the 3/2 rule; and choose, step and check a compartmental model, knowing that an input lands at its compartment’s centre.</Prose>
<Prose>And you can say which simple rule is enough where, on our three simulated cells: the point-neuron rule only near the soma; the steady-state rule for the area, not the peak ({overRange('S27')} times too high at the dendrite’s far end); the input-speed rule nowhere; <code>d_lambda</code> within {pcUp(dlWorst, 2)} % (our 1 % line failed, because of where inputs land) and the tripling check within {pcUp(tripWorst, 2)} %; the area read at the soma for clean bumps ({m3('S27', '0.0', 'area read at the soma')}), the plain peak for bumps under 4 times the noise ({m3('S27', '0.02', 'peak read at the soma', 'below 4')}), and the shape lookup in between, even built on the wrong cell once one scale is fitted.</Prose>
<Prose>One question is left. Every membrane on this page was passive. Put the sodium and potassium channels of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> into every patch of the cable, and the spike rebuilds itself as its current spreads ahead: how fast does it travel, and what do a sheath and the spacing of its gaps do to that speed? That is <a href={propagation}>Action Potential Propagation and Myelinated Axon Conduction</a>. Also related: <a href={clamp}>Intracellular Electrophysiology</a>, where a clamp at the soma cannot hold a distant dendrite; <a href={simflow}>Brian2, Nengo &amp; Neural Simulation Workflows</a>, for networks of point neurons, which this page tells you when to trust; <a href={pdes}>Partial Differential Equations</a> and <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a> for the mathematics; <a href={stimulation}>Electrical Neural Stimulation</a>, where a cable is driven from outside; and <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> and <a href={systems}>Signals and Systems for Neuroengineering</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
