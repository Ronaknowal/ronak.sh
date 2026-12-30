import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock, Math as M } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CellFigure, EnsembleErrorFigure, EnsembleFigure, ErrorFigure, HillsFigure, LoopFigure, NetRateFigure, NetworkFigure, PipelinesFigure, SeedFigure, StairFigure, TICK_CASE, TicksFigure, TraceFigure, TuningCheckFigure, UnitsFigure, UpdateFigure, WorkflowFigure, e3Median, stairData } from '../../components/lesson-labs/simflow-reading-flow/SfwFigures.jsx';
import { MachineFigure, RealCellFigure } from '../../components/lesson-labs/simflow-reading-flow/SfwRealFigures.jsx';
import { EnsembleLab, HalvingLab, NetworkLab, StepLab } from '../../components/lesson-labs/simflow-reading-flow/SfwLabs.jsx';
import { Table } from '../../components/lesson-labs/simflow-reading-flow/SfwShared.jsx';
import { e1, e2, e3 } from '../simflow-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/simflow/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
/* code in the table breaks only at spaces, never inside a token */
const TOKEN = { overflowWrap: 'normal', wordBreak: 'keep-all' };
const Quoted = ({ file, from, children }) => <CodeBlock language="python" filename={file} title={`Excerpt quoted from ${from}, read 27 December 2026; not run here`}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), odes = topic('ordinary-differential-equations-linear-systems'), cond = topic('conditioning-stability-numerical-analysis'), notebooks = topic('reproducible-notebooks-experiment-structure'), sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'), membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), trains = topic('spike-trains-local-field-potentials-neural-population-activity'), coding = topic('neural-population-coding-tuning-curves'), snn = topic('spiking-neural-networks-snns'), pyBasics = topic('python-basics-types-control-flow-functions-modules'), numpy = topic('numpy-arrays-broadcasting-vectorization');

/* Every number is read from simflow-results.js (the saved runs) and rounded once, here. */
const minus = s => s.replace('-', '−');
const f = (v, d = 2) => minus(v.toFixed(d));
const sg = (v, d = 3) => (v >= 0 ? '+' : '') + f(v, d);
const pc = (v, d = 1) => (100 * v).toFixed(d);
const O = e1.opening, S = e1.stats, H = e1.halving;
const tickOne = S['exact-tick|1.0'], tickTenth = S['exact-tick|0.1'], eulerOne = S['euler-tick|1.0'], interpOne = S['euler-interp|1.0'];
const h1 = H['exact-tick|1.0'], h01 = H['exact-tick|0.1'];
const D1 = e2.diff['exact|1.0'], DE = e2.diff['euler|1.0'];
const settled = d => (d.lo * d.hi > 0 ? 'settled' : 'not settled');
const iv = d => `${sg(d.mean)} Hz, 95 % t interval ${sg(d.lo)} to ${sg(d.hi)} Hz`;
const N2 = e2.seeds.length;
const maxMatched = Math.max(...e2.nudge1_matched_changed), stepPairMax = Math.max(...e2.step_pair.map(w => Math.max(...w.slice(2))));
const ratio = (n, a, b) => e3Median(n, a) / e3Median(n, b);
const R3 = (n, a) => e3.rmse[String(n)][a];
const range3 = (n, a, b) => { const r = R3(n, a).map((v, i) => v / R3(n, b)[i]); return [Math.min(...r), Math.max(...r)]; };
const tick30 = range3(30, 'tick 1 ms', 'inside 1 ms'), tick100 = range3(100, 'tick 1 ms', 'inside 1 ms'), tick1000 = range3(1000, 'tick 1 ms', 'inside 1 ms');
const tickMeds = [100, 300, 1000].map(n => e3Median(n, 'tick 1 ms'));
const TK = TICK_CASE;
const rr = r => `${f(r[0], 1)} to ${f(r[1], 1)}`;
const rep30 = range3(30, 'tick 1 ms, repaired weights', 'inside 1 ms'), rep1000 = range3(1000, 'tick 1 ms, repaired weights', 'inside 1 ms');
const insideWorst = Math.max(...e3.sizes.flatMap(n => R3(n, 'inside 1 ms').map((v, i) => Math.abs(v / R3(n, 'rate read-out')[i] - 1))));
const ST = stairData();
const tickRule = r => 100 * r / 1000 / (1 + r / 1000); // per cent at dt = 1 ms

const lessonDefinition = {
  title: 'Brian2, Nengo & Neural Simulation Workflows',
  readTime: '~55 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="sfw-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Hodgkin-Huxley & Leaky Integrate-and-Fire Models (the leaky integrate-and-fire cell and its firing-rate formula), Python Basics: Types, Control Flow, Functions & Modules, and NumPy: Arrays, Broadcasting & Vectorization. One first-order differential equation and natural logarithms appear.">Learn how a neural model becomes a program you can trust: how equations become code with units, how a time step and an update rule move it forward, where a spike between two ticks is placed, how to check a program against an exact case, what a seed does and does not fix in a network, and what Brian2 and Nengo each ask of you.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8 and the answer; section 9 says where the description stops.</Prose>

<Prose>The leaky integrate-and-fire cell of <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>, held at a steady current, has an exact firing rate: a formula, no simulation needed. Take the benchmark cell of a review of neural simulators (Brette and colleagues 2007, arXiv version), the cell from which Brian2’s benchmark network example is built, at the current where the formula gives <strong>{f(O.formula)} Hz</strong>. Four short programs of the same equation print this [ours: every program on this page is ours and ran here]:</Prose>

<Table caption={`One cell, one current, four programs. The formula gives ${f(O.formula)} Hz.`} headings={['Program (what it computes)', 'Rate at dt 0.1 ms', 'Rate at dt 1 ms']} rows={[
  ['exact update, spike given the time of the tick at which it is found', `${f(O['exact-tick|0.1'])} Hz`, `${f(O['exact-tick|1.0'])} Hz`],
  ['forward Euler, spike given the tick’s time (this current only; up to ' + pc(eulerOne.worst) + ' % off at others)', `${f(O['euler-tick|0.1'])} Hz`, `${f(O['euler-tick|1.0'])} Hz`],
  ['exact update, spike time solved inside the step', `${f(O['exact-inside|0.1'])} Hz`, `${f(O['exact-inside|1.0'])} Hz`],
  ['exact update, spike time inside the step, time constant typed 0.02 (meant as seconds) in a program that counts milliseconds', `${f(O['slip|exact-inside|0.1'])} Hz`, '—'],
]} />

<Prose>The most careful update is {pc(1 - O['exact-tick|1.0'] / O.formula, 0)} % low at a 1 ms step. Forward Euler prints the right number, but only at this current and only because two errors of opposite sign cancel there. The unit slip runs without a complaint and doubles the answer. And a network of 4,000 cells has no formula at all. So the question of this lesson is: <strong>before a number from a neural simulation can be called the model’s answer, what has to be checked, and which checks can be trusted?</strong></Prose>

<Prose><strong>Brian2 and Nengo are not run here.</strong> Their code on this page is quoted from their documentation or source, marked so, with the page and the date it was read; no output is shown under it. What runs is our own NumPy code that does what their documentation says. Every number carries a mark: <strong>[source: …]</strong> read in a document, named where it is used and listed under Technical references, with its conditions; <strong>[choice]</strong> picked by us; <strong>[ours]</strong> our arithmetic or simulation. Nothing here is a claim about a brain, a device or a patient.</Prose>

<Prose><strong>In brief.</strong> A printed number is the product of three things, and each needs its own check: <strong>the model</strong> (equations, parameters, wiring), <strong>the solver</strong> (the step, the update rule and, for a spiking cell, where a spike between two ticks is placed) and <strong>the implementation</strong> (units, seeds, the order of operations in a step, versions). For this linear cell with an exact or fourth-order update, the step’s error comes from giving a spike the time of the tick at which it is found, not from the integrator; cells with voltage-gated channels also need a small step for the spike itself. That error lies between 0 and dt·R/(1 + dt·R) of the rate R: <strong>the tick rule</strong>, a hand rule. The simple rival that wins wherever it exists is <strong>the formula</strong>: run the exact case through the same program and compare. The usual <strong>halving check</strong> (“halve the step; if the number barely moves, it has converged”) passed {h1.pass_bad} of the {h1.bad} currents whose error at 1 ms exceeded 1 %, because the error is a staircase in the step [ours]. Over many currents it estimated the mean error well. In a network the reported number decides the step: in a 4,000-cell benchmark the mean rate moved by {sg(D1.mean)} Hz between 1 ms and 0.025 ms ({settled(D1)}), less than its spread over seeds ({f(e2.ref_sd, 3)} Hz), while the list of spike times shared almost nothing after 200 ms between steps of 0.1 and 0.05 ms. Brian2 asks for equations with units and steps them on a grid of 0.1 ms by default; Nengo asks what cells should compute, solves read-out weights on a rate formula and steps at 1 ms by default. In our stand-in of Nengo’s cell step (its lines quoted from Nengo’s source), that 1 ms default works because the spike time is solved inside the step; with spikes on the tick the same ensemble was {f(tick100[0], 1)} to {f(tick1000[1], 1)} times worse at 100 to 1,000 cells ({rr(tick30)} times at 30).</Prose>

<HillsFigure />

<Prose>The page uses one picture, <strong>the beacon keepers on the hills</strong> [every number in it is a choice]. Each hill has a beacon fire that dies down unless it is fed (the leak) and grows when fuel is added (the input). When the flames reach the <strong>mark</strong> on the keeper’s pole, the beacon <strong>flares</strong> (a spike), is smothered to embers (the reset) and cannot flare again for five minutes (refractoriness). The dashed <strong>sight lines</strong> show which hills see which: a flare feeds the fires it is seen from (the wiring). On the timeline below, a <strong>log-keeper</strong> looks at the fire only at the ticks, every ten minutes. The flare happens between two looks and is <strong>written down</strong> at the next look, late by the shaded gap. A careful log-keeper who knows how fast the fire grows could work back from how far past the mark it was to when it really flared. Where the hills stop: a fire’s growth is not a membrane’s exponential approach, and nothing on a hill corresponds to Nengo’s least squares.</Prose>

<H2>{"1. Three layers: the model, the solver, the implementation"}</H2>

<Prose>Before any code, write down the model and what it predicts. The model here is one cell. First, the real thing it stands for.</Prose>

<RealCellFigure />

<Prose>On the left, a neuron: its cell body, the dendrites, and the axon leaving at the lower right. A glass <strong>pipette</strong> is sealed on the cell body from above; through it an experimenter <strong>injects</strong> a steady current <M>{"I"}</M>, the input of our model. The zoom on the right is <strong>a patch of membrane</strong> from that cell: the outside fluid above (<strong>0 mV</strong>, the reference), the cytoplasm below (<strong>V</strong>), and between them the lipid <strong>bilayer</strong>, a film a few nanometres thick that keeps the two apart and stores charge, as a capacitor does. Through it pass <strong>leak channels</strong>, pores that are always open and let a small current through, as a resistor does. So the circuit below draws the bilayer as a capacitor and the leak channels as a conductance. One simplification matters for a simulation: the model has <strong>one voltage</strong> for the whole cell, as if the cell were a single patch. Cells whose dendrites matter need many patches; that is the subject of <a href={topic('cable-theory-and-multicompartment-neuron-models')}>Cable Theory and Multicompartment Neuron Models</a>. Here is the circuit that <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> built from it.</Prose>

<CellFigure />

<Prose>Follow the circuit from the left. The input current <M>{"I"}</M> flows into the cell (Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models writes it <M>{"I_{inj}"}</M>; it is the same current). It charges the capacitor <M>{"C_m"}</M>, the membrane itself, and leaks out through the conductance <M>{"g_L"}</M>, which pulls towards the battery <M>{"E_L"}</M>. On the right, a comparator watches the voltage <M>{"V"}</M>. When <M>{"V"}</M> passes <strong>the mark</strong>, the threshold, it records a spike, and the arrow back to the inside rail sets <M>{"V"}</M> to the reset value and holds it there for 5 ms. The numbers are those of the integrate-and-fire cell in the appendix of Brette and colleagues 2007 [source: <Src id="brette">Brette et al. 2007</Src>, appendix, assumed there: a benchmark’s choice, not a measurement]: <M>{"C_m"}</M> = 1 µF/cm², <M>{"g_L"}</M> = 0.05 mS/cm² (so <M>{"\\tau_m = C_m/g_L"}</M> = 20 ms), <M>{"E_L"}</M> = −60 mV, mark −50 mV, reset −60 mV for 5 ms. The example integrator of Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models has the same <M>{"C_m"}</M> and <M>{"g_L"}</M>; it differs in its resting and reset level (−65 mV) and its 2 ms hold. We keep the benchmark’s numbers because the network of section 6 is built from this cell. Below the mark the voltage obeys</Prose>

<Equation>{"\\tau_m \\frac{dV}{dt} = -(V - E_L) + \\frac{I}{g_L}."}</Equation>

<Prose>For a steady current the formula of Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models gives the rate <M>{"R"}</M> without any simulation: with <M>{"V_\\infty = E_L + I/g_L"}</M> above the mark,</Prose>

<Equation>{"R = \\frac{1}{t_{ref} + \\tau_m \\ln\\dfrac{V_\\infty - V_{reset}}{V_\\infty - \\theta}}."}</Equation>

<Prose>Here <M>{"\\theta"}</M> is the mark (−50 mV), <M>{"V_{reset}"}</M> the reset value (−60 mV) and <M>{"t_{ref}"}</M> the 5 ms hold. That is the prediction, written before the code: {f(O.formula)} Hz at <M>{"I"}</M> = {f(O.I, 2)} µA/cm² [the current is our choice]. Here is the trace a program makes of it.</Prose>

<TraceFigure />

<Prose>The amber line is the voltage. It <strong>rises</strong> towards a level above the mark, set by the leak and the input together. It crosses <strong>the mark</strong>, drops to reset and stays there for the <strong>5 ms hold</strong>, then rises again. The grey <strong>dots</strong> are the ticks, the only moments at which a program with a 1 ms step computes anything. Everything else on the line is between ticks, where the program knows nothing. After the first spike the dots fall behind the line: the program found the crossing only at a tick, later than it happened, and started its hold late. Section 4 is about that delay.</Prose>

<Prose>Every part of that trace comes from one of three layers. The table puts each part of the model beside the code that carries it in Brian2, in Nengo and in our NumPy. The last two rows belong to the solver: they have no line in the equation at all.</Prose>

<Table caption="Each part of the model, the line that carries it in three codes, and the layer it belongs to. Lines in code style are quoted from Brian2’s and Nengo’s documentation and source (read 27 December 2026); plain words describe what the tool does." headings={['Part', 'Equation', 'Brian2', 'Nengo', 'Our NumPy', 'Layer']} rows={[
  ['leak and input', <><span style={{ whiteSpace: 'nowrap' }}>τ<sub>m</sub> dV/dt</span> = <span style={{ whiteSpace: 'nowrap' }}>−(V − E<sub>L</sub>)</span> <span style={{ whiteSpace: 'nowrap' }}>+ I/g<sub>L</sub></span></>, <code style={TOKEN}>dv/dt = ... : volt</code>, <code style={TOKEN}>nengo.LIF(<wbr />tau_rc=0.02)</code>, <code style={TOKEN}>vinf + (v − vinf)·exp(−dt/tau)</code>, 'model'],
  ['threshold', 'V > mark', <code style={TOKEN}>threshold='v&gt;Vt'</code>, <code style={TOKEN}>voltage &gt; 1</code>, <code style={TOKEN}>v &gt; theta</code>, 'model'],
  ['reset', 'V ← reset', <code style={TOKEN}>reset='v = Vr'</code>, <code style={TOKEN}>voltage = 0</code>, <code style={TOKEN}>v = vr</code>, 'model'],
  ['refractoriness', 'held for 5 ms', <code style={TOKEN}>refractory=5*ms</code>, <code style={TOKEN}>tau_ref=0.002</code>, <code style={TOKEN}>ref_left</code>, 'model'],
  ['step', '—', '0.1 ms by default', <code style={TOKEN}>Simulator(<wbr />dt=0.001)</code>, <code style={TOKEN}>dt</code>, 'solver'],
  ['where a spike is placed', '—', 'at the tick', <>inside the step (<code style={TOKEN}>t_spike</code>)</>, 'either, by name', 'solver'],
  ['units', 'mV, ms, µA/cm²', 'checked when the group is built', 'seconds; voltage normalised', 'none: plain numbers', 'implementation'],
]} />

<H2>{"2. Equations to code, with units"}</H2>

<Prose>Brian2 takes the equation as a string. Its documentation states the rule: a variable’s unit “always has to be a base unit, i.e., one must write volt, not mV” [source: <Src id="brian-doc">Brian2 documentation</Src>, Equations]. Here are the equation lines of its benchmark example. The words <code>(unless refractory)</code> hold <M>{"V"}</M> during the hold.</Prose>

<Quoted file="CUBA.py" from="the Brian2 documentation, examples/CUBA (brian2.readthedocs.io, stable)">{`taum = 20*ms
taue = 5*ms
taui = 10*ms
Vt = -50*mV
Vr = -60*mV
El = -49*mV

eqs = '''
dv/dt  = (ge+gi-(v-El))/taum : volt (unless refractory)
dge/dt = -ge/taue : volt
dgi/dt = -gi/taui : volt
'''`}</Quoted>

<Prose>Every quantity carries its unit (<code>20*ms</code>, <code>-50*mV</code>), and every equation line ends with the unit of its variable. One difference from the cell of section 1: here the leak’s resting level <code>El</code> is −49 mV, above the −50 mV mark, so the leak alone carries every cell to the mark with no input from other cells. That is the −60 mV cell of section 1 with a steady drive of 11 mV × 0.05 mS/cm² = 0.55 µA/cm² [ours, arithmetic]. Brian2 checks the units when it builds the group, not when it reads the string. Its tutorial shows the message for an equation with no time constant: “Expression 1-v does not have the expected unit hertz” [source: <Src id="brian-doc">Brian2 documentation</Src>, tutorial 1]. The drawing shows what such a check compares.</Prose>

<UnitsFigure />

<Prose>Top row: the left side, a change of voltage per time, has units of volt per second. The right side, a voltage difference divided by a time constant, has volt per second too. The check <strong>accepts</strong> it. Bottom row: with the time constant left out, the right side is a plain voltage. The units differ, and the check <strong>stops</strong> the run before a single step is taken.</Prose>

<Prose>Nengo takes the cell as an object, <code>nengo.LIF(tau_rc=0.02, tau_ref=0.002)</code> [source: <Src id="nengo-src">Nengo’s source</Src>, neurons.py]. Time is in seconds. Its voltage is normalised so that the threshold is 1 and the reset 0, and its input is a dimensionless current <M>{"J"}</M>. Our NumPy has no units at all: plain numbers in ms and mV. That is how the opening’s slip ran: <M>{"\\tau"}</M> typed as 0.02, meant as seconds, in a program that counts milliseconds. The cell then charges almost at once and fires as fast as its 5 ms hold allows, {f(O['slip|exact-inside|0.1'])} Hz against a ceiling of 1/5 ms = 200 Hz. With spikes on the tick at 0.1 ms the same slip prints {f(O['slip|exact-tick|0.1'])} Hz. No choice of step reveals a unit slip. Two things do: a dimension check like Brian2’s, and the exact case. Our ten-line version of both:</Prose>

<Program file="unit_check.py" />
<Program file="unit_check.stdout.txt" language="text" />

<H2>{"3. The time-step loop"}</H2>

<Prose>With the equation in code, the computer has to move it forward in time. A clock-driven simulator does it in steps of fixed length dt, and each step runs the same short list of jobs in a fixed order.</Prose>

<LoopFigure />

<Prose>The loop follows Brian2’s default schedule, “['start', 'groups', 'thresholds', 'synapses', 'resets', 'end']” [source: <Src id="brian-doc">Brian2 documentation</Src>, Running a simulation]. <strong>1</strong>: monitors record the state. <strong>2</strong>: the update moves every voltage and input forward by one step. <strong>3</strong>: the threshold test finds the cells above the mark. <strong>4</strong>: synapses add the weights of those cells to their targets’ inputs. <strong>5</strong>: the cells that spiked are reset. Then the clock advances by <strong>t + dt</strong> and the loop repeats. The timeline below the loop shows a consequence. Cell A’s spike is found in step 1, and its target B feels it only in the update of step 2. So the step is also a delay of one dt, a second way dt enters a network.</Prose>

<Prose>Job 2, the update, is where the integrator lives. The drawing shows one step of 5 ms from reset, drawn large.</Prose>

<UpdateFigure />

<Prose>The amber curve is the true voltage, bending towards its settling level. <strong>Forward Euler</strong> takes the slope at the start of the step and follows it in a straight line. It lands above the curve, because the true slope falls as the voltage rises: Euler rises too fast. For a linear equation with the input steady over the step there is an <strong>exact update</strong>, which lands on the curve. It is what Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models calls exponential Euler: exact whenever the input and any conductance are held fixed over the step.</Prose>

<Equation>{"\\text{exact: } V(t+dt) = V_\\infty + \\bigl(V(t) - V_\\infty\\bigr)\\,e^{-dt/\\tau_m},"}</Equation>

<Equation>{"\\text{Euler: } V(t+dt) = V(t) + \\frac{dt}{\\tau_m}\\bigl(V_\\infty - V(t)\\bigr)."}</Equation>

<Prose>Brian2 picks the update for you: its groups “will use the first suitable method out of the methods 'exact', 'euler' and 'heun'” [source: <Src id="brian-doc">Brian2 documentation</Src>, Numerical integration]. For this cell, the first one fits. Fourth-order Runge–Kutta (RK4) is a third choice, four slope evaluations per step. When and why Euler becomes unstable is the subject of <a href={cond}>Conditioning, Stability &amp; Numerical Analysis</a>, and solvers in general belong to <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a>. Here one fact matters. Over 150 currents and eight steps from 0.01 to 1 ms, the exact update and RK4 printed rates whose largest relative difference was {e1.rk4_vs_exact === 0 ? '0' : e1.rk4_vs_exact.toExponential(1)} [ours]. Yet both were {pc(tickOne.worst)} % off at 1 ms. The integrator is not where the error is.</Prose>

<H2>{"4. The spike between two ticks"}</H2>

<Prose>The threshold test in job 3 runs only at the ticks. The drawing zooms in on one interval at a 1 ms step, at a current where the cell needs {f(TK.tc, 3)} ms from reset to the mark [the current is our choice, so that the crossing falls inside a step].</Prose>

<TicksFigure />

<Prose>The amber line is the voltage, computed exactly. It reaches <strong>the mark</strong> at the <strong>true crossing</strong>, between the ticks at {TK.prev} and {TK.tick} ms. The grey dots are the only voltages a stepping program has: the two <strong>tick voltages</strong>. A program that tests only at the ticks sees nothing until the <strong>tick</strong> at {TK.tick} ms and gives the spike that time. Its 5 ms hold starts there, so the <strong>shaded</strong> part of the step is lost on every interval. The two repairs are drawn too. The lavender dashed <strong>straight line between ticks</strong> joins the two tick voltages, and the small square marks where it meets the mark; here it falls almost on the true crossing. The exact repair works back from the voltage at the tick: the brackets below the axis split the step at the true crossing into <strong>t_spike</strong>, counted from the start of the step, and <strong>s</strong>, the time from the crossing to the tick. Brette and colleagues name the effect: in a clock-driven program “spike timings are aligned to a grid (ticks of the clock), thus the simulation is approximate even when the differential equations are computed exactly” [source: <Src id="brette">Brette et al. 2007</Src>, arXiv version, section 1.3].</Prose>

<Prose>How large is the loss? With the exact update and a hold of a whole number of steps, each interval is the true one rounded up to the next tick: at least the true interval <M>{"T"}</M>, and less than <M>{"T + dt"}</M>. Turning intervals into rates gives <strong>the tick rule</strong>:</Prose>

<Equation>{"\\frac{R}{1 + dt\\,R} < R_{\\text{tick}} \\le R,"}</Equation>

<Equation>{"\\text{relative error in } \\left(-\\frac{dt\\,R}{1+dt\\,R},\\ 0\\right]."}</Equation>

<Prose>At 100 Hz that is up to 1 % at 0.1 ms and up to 9 % at 1 ms, with no simulation at all. It needs the exact update. With Euler, the update’s own error is added on top, with the other sign at these settings, which is why Euler hit the opening’s number by luck.</Prose>

<Prose>Both repairs keep a fixed step. One draws the straight line between the voltages at the two ticks and takes the crossing there: Euler with interpolation, one of the variants in Brette and colleagues’ comparison, where they credit it to Hansel and colleagues. Hansel and colleagues report that with standard Euler or second-order Runge–Kutta “very small time steps are required to reproduce correctly the synchronization properties” of large integrate-and-fire networks, and propose a simple improvement [source: <Src id="hansel">Hansel et al. 1998</Src>, abstract]; Shelley and Tao describe the scheme proposed by Hansel and colleagues and by Shelley as second-order Runge–Kutta stepping, “a linear interpolant to find spike times” and a correction of the voltage after the spike; they show that it is second order and build a fourth-order version: in their network of all-to-all coupled, conductance-based integrate-and-fire cells it reached six-digit accuracy at a step of 0.5 ms, where the second-order scheme needed about 0.01 ms and a first-order one about 10⁻⁶ ms [source: <Src id="shelley">Shelley &amp; Tao 2001</Src>, abstract; their network, not ours]. The same lesson as this page: once the spike is placed inside the step, a large step can be accurate. The other solves the crossing exactly inside the step and starts the hold from it. With the exact update the crossing lay</Prose>

<Equation>{"s = \\tau_m \\ln\\frac{V_\\infty - \\theta}{V_\\infty - V(t+dt)}"}</Equation>

<Prose>before the tick. Nengo’s cell does exactly this in its normalised units. The lines below are quoted from its step; the comment lines are left out.</Prose>

<Quoted file="neurons.py" from="Nengo's source, nengo/neurons.py, LIF.step (github.com/nengo/nengo, main)">{`refractory_time -= dt
delta_t = clip((dt - refractory_time), 0, dt)
voltage -= (J - voltage) * np.expm1(-delta_t / tau_rc)
spiked_mask = voltage > 1
output[:] = spiked_mask * (self.amplitude / dt)
t_spike = dt + tau_rc * np.log1p(
    -(voltage[spiked_mask] - 1) / (J[spiked_mask] - 1)
)
voltage[voltage < min_voltage] = min_voltage
voltage[spiked_mask] = 0
refractory_time[spiked_mask] = self.tau_ref + t_spike`}</Quoted>

<Prose>Read it line by line. The hold counts down by dt, and only the part of the step after the hold ends (<code>delta_t</code>) is integrated, with the exact update. A voltage above 1 is a spike. <code>t_spike</code> is the crossing time measured from the step’s start, the bracket of that name in the drawing: dt minus our <M>{"s"}</M>, in Nengo’s units. The voltage is clipped at 0 from below and set to 0 for cells that spiked. The new hold is <code>tau_ref + t_spike</code>, so it starts at the crossing, not at the tick. Our five programs, in <code>simlib.py</code>, run on 150 steady currents (11 to 119 Hz) at eight steps; the truth is the formula [ours].</Prose>

<ErrorFigure />

<Prose>In both panels the shaded band is the tick rule. White circles, the exact update on the tick, sit inside it: at most {pc(tickTenth.worst, 2)} % off at 0.1 ms and {pc(tickOne.worst, 2)} % at 1 ms, worst at the highest rates. Blue triangles, Euler on the tick, scatter on both sides, up to {pc(eulerOne.worst, 2)} % off at 1 ms, with a mean of {sg(100 * eulerOne.mean, 2)} %: the two errors cancel on average, not at each current. Lavender squares, Euler with a straight line between ticks, sit a smooth {sg(100 * interpOne.mean, 2)} % high on average at 1 ms: Euler’s own error, now visible because the tick no longer hides it. Amber diamonds, the exact update with the crossing inside the step, are exact to {e1.inside_vs_formula.toExponential(0)} at every step, as they must be for a steady current. A program can be exact for this cell at 1 ms; a program with the most careful integrator can still be 9 % wrong.</Prose>

<Prose>The lab asks the same question for one cell at a time: <strong>where does each program put its spikes, and what rate does each print?</strong> Choose a rate and a step.</Prose>

<StepLab />

<Prose>At 25 Hz even a 1 ms step costs little, because one step is a small part of a 40 ms interval. At 150 Hz the same step is a large part of a 6.7 ms interval. The tick rule says the same thing: what matters is dt × R, not dt alone.</Prose>

<H2>{"5. Checking a program you cannot solve by hand"}</H2>

<Prose>The formula told us the truth. For most models there is none, so the usual check is to halve the step and see whether the number moves. If the error shrinks smoothly with the step, <M>{"e(dt) \\approx c\\,dt"}</M>, the change on halving estimates it: <M>{"e(dt) \\approx 2\\,(R(dt) - R(dt/2))"}</M>. For spikes on the tick the error does not shrink smoothly.</Prose>

<StairFigure />

<Prose>For one of the 150 currents the voltage needs {f(ST.Tf, 3)} ms from reset to the mark: the amber <strong>true time</strong>. A program with spikes on the tick rounds this up to whole steps, so the logged time against the step size is the light <strong>staircase</strong>, always above the truth and jumping as the step changes. The blue circle and square are steps of 1 and 0.5 ms. Both land on the same stair: {f(ST.at(1), 1)} ms. Halving the step changes nothing, though both are {f(ST.at(1) - ST.Tf, 3)} ms too long on every interval. That is a halving check that says “converged” about a wrong number.</Prose>

<Prose>How often does it happen? At 1 ms against 0.5 ms, {h1.bad} of the 150 currents were more than 1 % off [the 1 % line is our choice]. The halving check, passing when the change was below 0.5 % [our choice], passed <strong>{h1.pass_bad} of those {h1.bad}</strong> ({pc(h1.pass_bad / h1.bad)} %; 95 % interval about 20 to 38 %). The two steps printed exactly the same rate at {pc(h1.identical)} % of all currents [ours]. At 0.1 ms only {h01.bad} current was more than 1 % off, and the check caught it. The lab shows each pair of steps over all 150 currents. Its question: <strong>where do the step and half the step agree while both are wrong?</strong></Prose>

<HalvingLab />

<Prose>Over many currents the staircase averages out: across the 150, the halving estimate of the mean error at 1 ms was {f(h1.mean_est, 3)} Hz against a true {f(h1.mean_true, 3)} Hz, and at 0.1 ms {f(h01.mean_est, 4)} against {f(h01.mean_true, 4)} Hz. With Euler plus a straight line, whose error is smooth, the estimate came within 10 % of the true error at every current and every pair of steps [ours]. So there are three honest ways to check. Run the exact case through the same program whenever one exists. Halve the step over a spread of inputs, never at one input. Or place spikes inside the step, so that the error becomes smooth and halving tells the truth again.</Prose>

<H2>{"6. Networks: wiring, seeds and what can be reproduced"}</H2>

<Prose>A network adds wiring and chance, and with them a new question: what can a second run confirm? The benchmark network, quoted from Brian2’s documentation, has 4,000 cells. The first 3,200 are excitatory and the rest inhibitory. Every ordered pair is joined with probability 0.02, and a spike adds 1.62 mV to an excitatory input or −9 mV to an inhibitory one, which decay with time constants of 5 and 10 ms [source: <Src id="brian-doc">Brian2 documentation</Src>, examples/CUBA, assumed there]. The drawing shows how a simulator holds such a network.</Prose>

<NetworkFigure />

<Prose>Left: one array per state variable — <strong>V</strong>, the two inputs <strong>ge</strong> and <strong>gi</strong>, and <strong>r</strong>, the refractory clock that counts down the hold — with one entry per cell; the shaded end is the 800 inhibitory cells. Middle: the synapses as one list of <strong>targets</strong> per source cell, about 80 each, since 2 % of 4,000 is 80. Right: <strong>one step</strong>. Cell 2 spikes, its list is looked up, and 1.62 mV is added to <strong>ge</strong> of each target. The work per step is the update of 4,000 cells plus one addition per spike and target. Those arrays live in a real machine, drawn next.</Prose>

<MachineFigure />

<Prose>Start top left: <strong>your script</strong>, the equations as text and a call to run. Brian2 does not run that text directly: it writes <strong>generated code</strong> for a <strong>code target</strong>. Its documentation names a Python fallback, <code>'numpy'</code>; a compiled target, <code>'cython'</code>, which needs a C++ compiler; and a standalone device that writes a whole C++ program; by default it “will choose the compiled language target if possible and fall back to Python otherwise” [source: <Src id="brian-doc">Brian2 documentation</Src>, Computational methods and efficiency]. Below, the <strong>processor</strong> runs the step loop of section 3, and the <strong>memory</strong> holds the arrays of the drawing above: V, ge, gi and r for 4,000 cells each, and the target lists. The <strong>seed</strong> feeds the random draws that fill some of them. The <strong>spike monitor</strong> writes each spike as a cell and a time, the list the raster on the screen is drawn from. The drawing makes one point of this section concrete: the same equations can become different code on different targets, and nothing in the seed reaches the choice of target or the order of the arithmetic. Here is the rest of the example as Brian2 writes it.</Prose>

<Quoted file="CUBA.py" from="the Brian2 documentation, examples/CUBA (brian2.readthedocs.io, stable)">{`P = NeuronGroup(4000, eqs, threshold='v>Vt', reset='v = Vr', refractory=5*ms,
                method='exact')
P.v = 'Vr + rand() * (Vt - Vr)'
P.ge = 0*mV
P.gi = 0*mV

we = (60*0.27/10)*mV # excitatory synaptic weight (voltage)
wi = (-20*4.5/10)*mV # inhibitory synaptic weight
Ce = Synapses(P, P, on_pre='ge += we')
Ci = Synapses(P, P, on_pre='gi += wi')
Ce.connect('i<3200', p=0.02)
Ci.connect('i>=3200', p=0.02)

s_mon = SpikeMonitor(P)

run(1 * second)`}</Quoted>

<Prose>Our stand-in, <code>cuba.py</code>, does the same line by line: the exact update of all three variables, spikes on the tick, the hold counted in whole steps, delivery in Brian2’s order. Its random draws come from a seed, and the drawing says what a seed does and does not fix.</Prose>

<SeedFigure />

<Prose>One <strong>seed</strong> feeds the random draws: the <strong>wiring</strong>, the <strong>start V</strong> of every cell and any <strong>noise</strong>. Those are fixed by it. The step, the library version, the code target and the order in which sums are added are not, and changing any of them changes the run. Brian2’s documentation says it outright: “random numbers are not guaranteed to be reproducible across different code generation targets” [source: <Src id="brian-doc">Brian2 documentation</Src>, Random numbers]. Nengo’s simulator takes its own seed, which “will be set to network.seed + 1 if not given” [source: <Src id="nengo-src">Nengo’s source</Src>, simulator.py]. How to manage seeds in general is the subject of <a href={notebooks}>Reproducible Notebooks &amp; Experiment Structure</a>.</Prose>

<Prose>We ran the network on {N2} seeds (wiring and start), at six steps with the exact update and two with Euler, and measured the mean rate per cell from 0.1 to 1 s [ours].</Prose>

<NetRateFigure />

<Prose>Each dot is one seed. The shaded band is one standard deviation either side of the mean at 0.025 ms: {f(e2.ref_mean, 3)} ± {f(e2.ref_sd, 3)} Hz. Paired by seed against 0.025 ms, the exact update at 1 ms differed by {iv(D1)}: <strong>{settled(D1)}</strong>, and smaller than the spread between seeds. At this rate the tick rule allows at most {f(tickRule(e2.ref_mean), 2)} % for a steadily firing cell at 1 ms. Changing the method mattered more than changing the step. Euler at 1 ms was {iv(DE)}: <strong>{settled(DE)}</strong>. So for this network’s mean rate, a 1 ms step with the exact update is enough, and Euler at 1 ms is not. A difference smaller than the spread between seeds can still be systematic; it takes paired seeds to see it.</Prose>

<Prose>The spike list is another matter. Rerun a seed with the identical program and the list is identical. Change something small and see what is left. In our stand-in, with spikes on the tick, a nudge of 10⁻⁶ mV to one cell’s starting voltage left the spike list identical in {e2.nudge6_identical} of {N2} seeds: the leak erased the nudge before it moved any spike to another tick. A nudge of 1 mV moved a spike in {e2.nudge1_changed} of {N2} seeds, and in each of those, at most {pc(maxMatched, 1)} % of the spikes in the last 100 ms were still at the same cell and tick. Brette and colleagues report that deviations between runs at different resolutions, and between clock- and event-driven runs, “occurred already after short periods of simulated neural activity” [source: <Src id="brette">Brette et al. 2007</Src>, arXiv version, section 2.1]. Their event-driven runs have no grid to absorb a small change. Between steps of 0.1 and 0.05 ms our stand-in shared at most {pc(stepPairMax, 1)} % of its spikes in any 100 ms after the first 200 ms, over all {N2} seeds [ours]. The lab overlays two runs. Its question: <strong>which spikes does the second run repeat?</strong></Prose>

<NetworkLab />

<Prose>Twenty reruns of seed {e2.spread.seed}, each with one cell’s start moved by 1 mV, changed the list in {e2.spread.changed}. Their mean rates had a standard deviation of {f(e2.spread.sd, 3)} Hz, against {f(e2.ref_sd, 3)} Hz between seeds [ours]. What a second lab, a second code or a second step can confirm is therefore a statistic — a rate, an interval distribution, a correlation — with its spread over seeds. A spike list can be confirmed only by the same code, version, step and seed. <a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> says how a cell’s rate and its intervals are estimated, and how they spread across trials.</Prose>

<H2>{"7. Nengo: say what to compute"}</H2>

<Prose>Everything so far was Brian2’s way: you write the mechanism, the tool steps it. Nengo starts at the other end. The drawing puts the two side by side.</Prose>

<PipelinesFigure />

<Prose>In each column the light boxes at the top and bottom are yours, and the grey boxes between are the tool’s. Brian2 (left): you write <strong>equations with units</strong>; the tool runs the <strong>unit check</strong>, chooses a <strong>method</strong>, generates <strong>code</strong> and runs the <strong>fixed-step loop</strong> (0.1 ms by default: <code>Clock(dt=0.1 * ms, name="defaultclock")</code> in its source, devices/device.py); you read the <strong>spike monitor</strong>. Nengo (right): you say what a group of cells should <strong>represent</strong> and what function it should <strong>compute</strong>. The tool draws each cell’s <strong>tuning</strong> at random, evaluates a <strong>rate formula</strong> at sample values, solves <strong>least-squares weights</strong> and runs a <strong>spiking loop</strong> at 1 ms by default (<code>dt=0.001</code> in its simulator’s source); you read the <strong>decoded output</strong>. In the words of Nengo’s authors, “A population of neurons collectively represents a time-varying vector of real numbers”, and “Linear and non-linear functions on those vectors are computed by linear decodings” [source: <Src id="bekolay">Bekolay et al. 2014</Src>].</Prose>

<EnsembleFigure />

<Prose>Top: each line is one cell’s <strong>tuning curve</strong>, its firing rate against the represented value <M>{"x"}</M> [the twelve cells are our choice, built by Nengo’s rule]. Amber cells prefer positive <M>{"x"}</M>, blue ones negative. Each is silent on the far side of its intercept and reaches its maximum rate at its preferred end. Nengo draws maximum rates from Uniform(200, 400) Hz and intercepts from Uniform(−1, 0.9), and turns them into a gain and a bias for each cell [source: <Src id="nengo-src">Nengo’s source</Src>, ensemble.py and neurons.py]. Bottom: the <strong>weighted sum</strong> of all 100 cells’ rates traces the dashed <strong>target</strong> <M>{"x^2"}</M>. The weights come from regularised least squares on the rate formula at sample points. Nengo’s default solver is <code>LstsqL2(reg=0.1)</code>, whose regularisation is “sigma = self.reg * A.max()”, a tenth of the largest rate [source: <Src id="nengo-src">Nengo’s source</Src>, solvers.py].</Prose>

<Prose>Notice what the weights were solved for: the <em>rate formula</em>. The spiking loop must then produce those rates, at 1 ms. </Prose>

<TuningCheckFigure />

<Prose>The drawing makes that check for one cell, silent below x = 0 and at 380 Hz at x = 1 [our choice]. The amber line is its <strong>rate by the formula</strong>, the curve the weights are solved on. The light dashed line is the rate the same cell actually produces in a program that gives spikes the tick’s time at 1 ms [ours]. The two agree at low rates and part as the rate rises: the measured curve falls below the formula in steps, because with spikes on the tick an interval can only be a whole number of milliseconds, as the tick rule says. Below are the two paths to the read-out weights: <strong>weights from the formula</strong>, Nengo’s path, and <strong>weights from measured rates</strong>, the repair tested below. Our stand-in, <code>nef.py</code>, builds the ensemble with Nengo’s defaults, except that its 500 sample values are evenly spaced where Nengo draws them at random [our choice]. <code>test_standin.py</code> runs its cell step and a transcription of the quoted <code>LIF.step</code> lines side by side, 200 cells for 3,000 steps, and checks the gain-and-bias rule at three settings. All of it came out identical:</Prose>

<Program file="test_standin.stdout.txt" language="text" />

<Prose>We then ran the ensemble computing <M>{"x^2"}</M> on ten seeds, at four sizes, with four spiking programs. Each of 41 test values [our choice] was held for 2.2 s and the first 0.2 s dropped. Beside them is the rate read-out with no spikes, which the spiking programs approximate [ours; the rate read-out is a limit, not a rival].</Prose>

<EnsembleErrorFigure />

<Prose>The amber diamonds, our stand-in of Nengo’s step at 1 ms, lie on the hollow circles of the rate read-out: within {pc(insideWorst, 2)} % at every size and seed. The white circles, spikes on the tick at 1 ms, stay between {f(Math.min(...tickMeds), 3)} and {f(Math.max(...tickMeds), 3)} from 100 cells on, and are at {f(e3Median(30, 'tick 1 ms'), 3)} at 30 cells. They are {rr(tick30)} times worse at 30 cells, {rr(tick100)} at 100 and {rr(tick1000)} at 1,000, and from 100 cells on more cells stop helping. Near the top of the 200 to 400 Hz range a 1 ms step is a large part of an interval, so the rates the code produces no longer match the ones the weights were solved for. Spikes on the tick at 0.1 ms (blue triangles) come within {f(ratio(1000, 'tick 0.1 ms', 'rate read-out'), 1)} times of the limit at 1,000 cells. The lavender squares keep the tick and the 1 ms step but solve the weights on the rates that code really produces, measured at 200 values [our choice]: <strong>the repaired weights</strong>. They were {f(rep30[0], 2)} to {f(rep30[1], 2)} times the error of our stand-in of Nengo’s step at 30 cells and {f(rep1000[0], 2)} to {f(rep1000[1], 2)} times at 1,000. They were better there, though not by a margin we planned for: our line said “within 20 % either way”, and it failed at both ends. The lab draws the decoded curve of each program. Its question: <strong>how does each program’s output bend away from x²?</strong></Prose>

<EnsembleLab />

<Prose>The lesson for a Nengo user: the read-out weights assume a rate model, so check the code’s measured tuning against that model — the exact case again. Our stand-in of Nengo’s step passes this check at 1 ms. A spiking code that stamps spikes on the tick does not. It can be repaired either by placing spikes inside the step or by solving the weights on what the code really does. Tuning curves as neural coding, and readouts fitted by least squares, are the subject of <a href={coding}>Neural Population Coding &amp; Tuning Curves</a>.</Prose>

<H2>{"8. The workflow"}</H2>

<Prose>Put together, the checks on this page form a loop.</Prose>

<WorkflowFigure />

<Prose><strong>1</strong>: write the model and its prediction before the code. <strong>2</strong>: write the code with units checked, by the tool or by a test (section 2). <strong>3</strong>: run the exact case through the same program — constant current against the formula, measured tuning against the rate formula (sections 5 and 7). <strong>4</strong>: choose the step from the number you report. Use the tick rule as a first guess and check it over many inputs, not one (sections 4 and 5). <strong>5</strong>: run several seeds and report the spread beside any effect (section 6). <strong>6</strong>: report with versions, for example a line <code>brian2==2.x.y</code> or <code>nengo==4.x.y</code> pinned in a requirements file (not run here). A failed check sends you back to the layer it points at: amber model, grey solver, light code.</Prose>

<Table caption="What goes wrong, which check catches it, and which simple rival misses it, on this page’s runs." headings={['Fault', 'Check that catches it', 'Rival that misses it']} rows={[
  ['time constant typed in seconds in a millisecond program', `unit check; the exact case (${f(O['slip|exact-inside|0.1'])} against ${f(O.formula)} Hz)`, 'halving the step (no step reveals it)'],
  [`spikes on the tick at 1 ms, high rates (up to ${pc(tickOne.worst)} % off)`, 'the formula; the tick rule', `the halving check (passed ${h1.pass_bad} of ${h1.bad} such currents)`],
  ['Euler looks right at one current', 'the formula over many currents', 'one exact case at one current'],
  [`Euler at 1 ms in the network (${sg(DE.mean)} Hz)`, 'paired seeds against a small step', 'one seed (the spread between seeds is larger)'],
  ['expecting the same spike list from another step or code', 'compare statistics with their spread', 'comparing spike lists'],
  ['Nengo-style weights with spikes on the tick', 'measured tuning against the rate formula', 'the default rule (1 ms is fine only for the step inside)'],
]} />

<H2>{"9. Where the description stops"}</H2>

<Prose>Every result here is for one linear cell and a network of such cells, with steady or synaptic input. Cells with voltage-gated channels (<a href={hh}>Hodgkin–Huxley</a>) need a small step for the spike itself, which this page did not measure. Plasticity that depends on spike timing changes the network as it runs: Brette and colleagues expect “more severe effects” there [source: <Src id="brette">Brette et al. 2007</Src>, arXiv version, section 2.2]; we did not test it. Their small network also showed synchronous events that “could be delayed, canceled or generated” by the resolution; we did not reproduce synchrony. Neither Brian2 nor Nengo was run. Our stand-ins follow their documented choices, and their real code paths (generated code, standalone mode) are untested here. The nudge result is a property of our tick-stamped stand-in, not of networks in general.</Prose>

<H2>{"10. The answer"}</H2>

<Prose>Before a number from a neural simulation can be called the model’s answer, check each layer. The model: write it and its prediction first. The implementation: check units by a tool or a test, and run the exact case through the same program, which caught every faulty program here, the unit slip included. The solver: for this linear cell with an exact or fourth-order update, the error came from giving spikes the tick’s time ({pc(tickOne.worst)} % at worst at 1 ms, inside the tick rule), and solving the crossing inside the step removed it; cells with voltage-gated channels, such as Hodgkin–Huxley cells, also need a small step for the spike itself, which this page did not measure. The halving check passed {h1.pass_bad} of {h1.bad} badly wrong currents at 1 ms, so halve over many inputs or place spikes inside the step. In the network the mean rate moved {sg(D1.mean)} Hz between steps of 1 and 0.025 ms ({settled(D1)}), less than the spread between seeds, while Euler at 1 ms moved it {sg(DE.mean)} Hz ({settled(DE)}). Spike lists were not reproducible across steps. In our stand-in of Nengo’s step, the 1 ms default matched the rate read-out because spikes are placed inside the step; with spikes on the tick the error was {f(tick100[0], 1)} to {f(tick1000[1], 1)} times larger at 100 to 1,000 cells ({rr(tick30)} at 30). Weights solved on the code’s own rates repaired it, though not as planned: they were up to {pc(rep30[1] - 1, 0)} % worse than our stand-in of Nengo’s step at 30 cells and up to {pc(1 - rep1000[0], 0)} % better at 1,000, so our planned “within 20 %” line failed. The simple rivals, named plainly: the formula wins wherever it exists; the halving check at one input is not a check; the default step is safe only for the code it was chosen for.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python and NumPy on one processor thread. <code>simlib.py</code> is the cell and its five programs. <code>e1_one_cell.py</code> is section 4’s experiment, <code>cuba.py</code> and <code>e2_network.py</code> section 6’s, and <code>nef.py</code> and <code>e3_ensemble.py</code> section 7’s. <code>judge.py</code> judges twelve lines written down before these were run. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>
<Program file="simlib.py" />
<Program file="e1_one_cell.py" />
<Program file="cuba.py" />
<Program file="nef.py" />
<Program file="judge.py" />

<Prose>Eleven of the twelve lines passed. The twelfth, that the repaired weights come within 20 % of our stand-in of Nengo’s step either way, failed: they were up to {pc(rep30[1] - 1, 0)} % worse at 30 cells and up to {pc(1 - rep1000[0], 0)} % better at 1,000.</Prose>
<Program file="judge.stdout.txt" language="text" />

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 25 processor minutes for these runs. They used 18.6, as printed by the programs, plus about half a minute to time one run at 1,000 cells first. Eight smaller trial runs, made while the lesson was planned, used other seeds and currents and are not printed; they pointed the same way, except that they put the halving check’s failures at 21 of 63 currents rather than {h1.pass_bad} of {h1.bad}. The names of the programs were shortened after those trials (“grid” became “tick”); the arithmetic did not change.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Each answer was worked out by hand or by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A bound before you simulate"}</H3>
<Prose>The benchmark cell fires at 60 Hz by the formula. A program gives spikes the time of the tick. What is the worst-case rate error at dt = 0.5 ms, and which step keeps it under 0.5 %?</Prose>
<details><summary>Hint</summary><Prose>Use the tick rule with R in spikes per millisecond.</Prose></details>
<details><summary>Solution</summary><Prose>dt·R = 0.5 × 0.06 = 0.03, so the error is at most 0.03/1.03 = 2.9 %, always downwards. For 0.5 %: dt·R/(1 + dt·R) ≤ 0.005 gives dt·R ≤ 0.005/0.995, so dt ≤ 0.0050251/0.06 = 0.084 ms. In practice take 0.05 ms, or place spikes inside the step and keep a larger step.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Read the unit error"}</H3>
<Prose>A Brian2 model reads <code>dv/dt = (El - v)/tau + I : volt</code>, with <code>I</code> a current in amperes. What is wrong with its units, and what one change makes them agree?</Prose>
<details><summary>Hint</summary><Prose>Write the unit of each term on the right and compare it with the left side. Which quantity turns a current into a rate of change of voltage?</Prose></details>
<details><summary>Solution</summary><Prose>The left side and the first term are volt per second; the second term is ampere. A sum of V/s and A has no unit, so Brian2 stops with a unit error when it builds the group (we have not run it, so its exact words are not given here). A capacitance turns a current into a rate of change of voltage: ampere per farad is volt per second. Fix: <code>dv/dt = (El - v)/tau + I/C : volt</code>, with <code>C</code> in farads (for example the cell’s whole capacitance).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Two seeds and a coarser step"}</H3>
<Prose>A network gives 7.10 and 7.32 Hz with two seeds at dt = 0.1 ms, and 7.05 Hz with one seed at 1 ms. Someone writes “the coarser step lowers the rate”. What can and cannot be concluded? Design the runs that would settle it.</Prose>
<details><summary>Hint</summary><Prose>Compare 7.05 with the spread of the two seeds. Which differences does pairing remove?</Prose></details>
<details><summary>Solution</summary><Prose>Nothing about the step can be concluded. The two seeds already differ by 0.22 Hz, as large as the gaps of 0.05 and 0.27 Hz to the coarse run, and the coarse run used a third seed or one of the two (unknown). Run many seeds (say 20) at both steps with the same seed in each pair. Take the paired differences and print their mean with a 95 % t interval. Call the step’s effect settled only if the interval excludes 0, and print the spread between seeds beside it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The straight line between ticks"}</H3>
<Prose>Derive the crossing time that Euler with interpolation uses, given the voltages V₀ and V₁ at two ticks a step dt apart with V₀ below the mark θ and V₁ above it. Say why its rate error changes smoothly with dt while the error with spikes on the tick does not.</Prose>
<details><summary>Hint</summary><Prose>Draw the straight line from (0, V₀) to (dt, V₁) and solve for where it meets θ.</Prose></details>
<details><summary>Solution</summary><Prose>The line meets θ at t = dt·(θ − V₀)/(V₁ − V₀) after the first tick, that is (V₁ − θ)/(V₁ − V₀)·dt before the second. With the crossing placed at a continuous time and the hold started there, each interval no longer jumps to a whole number of steps. What remains is the update’s own error and the line’s small error, both of which change continuously with dt (first order for Euler). With spikes on the tick the interval is rounded up to whole steps, a staircase in dt that jumps whenever T/dt passes a whole number.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Halve the step instead"}</H3>
<Prose>The fastest cell of an ensemble fires at 400 Hz. A program gives spikes the tick’s time. Using only the tick rule, bound its rate error at a step of 0.5 ms and at 1 ms. Halving the step does not halve the bound: why not, and when would it nearly do so?</Prose>
<details><summary>Hint</summary><Prose>Work out dt·R in each case, then dt·R/(1 + dt·R).</Prose></details>
<details><summary>Solution</summary><Prose>At 0.5 ms, dt·R = 0.0005 s × 400 Hz = 0.2, so the bound is 0.2/1.2 = 16.7 %. At 1 ms, dt·R = 0.4 and the bound is 0.4/1.4 = 28.6 %. Halving the step shrinks the bound by a factor of 28.6/16.7 = 1.71, not 2, because dt·R/(1 + dt·R) is close to proportional to dt only when dt·R is small. At 40 Hz, for example, the bounds are 1.96 % and 3.85 %, a factor of 1.96.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Your own workflow"}</H3>
<Prose>Pick a model of your own: one cell type and one input, for example the benchmark cell driven by a sine current. Which exact case would you run through your program first, and which quantity sets your step? Write the six steps of section 8 for it.</Prose>
<details><summary>Hint</summary><Prose>An exact case can be a special input (constant, zero) or a limit (no leak, very slow input).</Prose></details>
<details><summary>Solution</summary><Prose>One answer, for a sine current around a mean: (1) model and prediction: with a very slow sine the rate follows the formula at each moment's current; (2) code with units in one convention and a unit test like unit_check.py; (3) exact cases: the sine's amplitude set to zero against the formula, and a slow sine against the formula's rate at each current; (4) the step from the reported quantity: if it is spike timing relative to the sine's phase, take a step much smaller than the timing you resolve, or place spikes inside the step, and halve the step over many phases and amplitudes; (5) several seeds, if there is noise, with the spread printed; (6) versions pinned. This solution was not run; it is a plan.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Brian2 documentation, <a href="https://brian2.readthedocs.io/en/stable/resources/tutorials/1-intro-to-brian-neurons.html">tutorial 1: neurons</a>. Equations, units, threshold and reset, step by step.</li>
<li>Nengo documentation, <a href="https://www.nengo.ai/nengo/v4.0.0/index.html">Nengo 4.0</a>, and Bekolay and colleagues (2014), <a href="https://doi.org/10.3389/fninf.2013.00048">Nengo: a Python tool for building large-scale functional brain models</a>, <em>Frontiers in Neuroinformatics</em> 7:48. The three principles and how ensembles are built.</li>
<li>Brette and colleagues (2007), <a href="https://arxiv.org/abs/q-bio/0611089">Simulation of networks of spiking neurons: a review of tools and strategies</a>, arXiv version of the article in the <em>Journal of Computational Neuroscience</em> 23:349. Clock- and event-driven simulation, their precision, and the benchmarks.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026 unless another date is given.</Prose>
<ul>
<li id="ref-brian-doc">Brian2 documentation (stable): <a href="https://brian2.readthedocs.io/en/stable/user/computation.html">Computational methods and efficiency</a> (the code targets and the default, read 30 December 2026), <a href="https://brian2.readthedocs.io/en/stable/user/numerical_integration.html">Numerical integration</a> (the method choice), <a href="https://brian2.readthedocs.io/en/stable/user/equations.html">Equations</a> (base units), <a href="https://brian2.readthedocs.io/en/stable/user/running.html">Running a simulation</a> (the schedule), <a href="https://brian2.readthedocs.io/en/stable/advanced/random.html">Random numbers</a> (reproducibility across code targets), <a href="https://brian2.readthedocs.io/en/stable/resources/tutorials/1-intro-to-brian-neurons.html">tutorial 1</a> (the unit message), <a href="https://brian2.readthedocs.io/en/stable/examples/CUBA.html">examples/CUBA</a> (the network, quoted).</li>
<li>Brian2 source, <a href="https://github.com/brian-team/brian2/blob/master/brian2/devices/device.py">brian2/devices/device.py</a>: the default clock’s 0.1 ms. The documentation pages we read did not state it.</li>
<li id="ref-nengo-src">Nengo source (main branch): <a href="https://github.com/nengo/nengo/blob/main/nengo/neurons.py">neurons.py</a> (LIF defaults, LIF.step, the rate formula, gain and bias), <a href="https://github.com/nengo/nengo/blob/main/nengo/ensemble.py">ensemble.py</a> (default tuning), <a href="https://github.com/nengo/nengo/blob/main/nengo/simulator.py">simulator.py</a> (dt 0.001, the seed), <a href="https://github.com/nengo/nengo/blob/main/nengo/connection.py">connection.py</a> and <a href="https://github.com/nengo/nengo/blob/main/nengo/solvers.py">solvers.py</a> (LstsqL2, reg 0.1, a 5 ms low-pass synapse).</li>
<li id="ref-bekolay">Bekolay and colleagues (2014), <a href="https://doi.org/10.3389/fninf.2013.00048"><em>Frontiers in Neuroinformatics</em> 7:48</a>: the three principles, decoders by least squares, benchmarks at “a 1 ms timestep”.</li>
<li id="ref-brette">Brette and colleagues (2007), <a href="https://arxiv.org/abs/q-bio/0611089">arXiv q-bio/0611089</a> (published in <em>Journal of Computational Neuroscience</em> 23:349–398; our quotations are from the arXiv text): spikes aligned to the grid, interpolation, deviations between resolutions, plasticity, and benchmark 2 with its cell.</li>
<li id="ref-hansel">Hansel, Mato, Meunier and Neltner (1998), <a href="https://doi.org/10.1162/089976698300017845">On numerical simulations of integrate-and-fire neural networks</a>, <em>Neural Computation</em> 10:467–483. Abstract read 30 December 2026 through Europe PMC (the publisher’s page refused the fetch): small steps needed with standard Euler and second-order Runge–Kutta, and a simple improvement proposed. The full text was not read.</li>
<li id="ref-shelley">Shelley and Tao (2001), <a href="https://doi.org/10.1023/A:1012885314187">Efficient and accurate time-stepping schemes for integrate-and-fire neuronal networks</a>, <em>Journal of Computational Neuroscience</em> 11:111–119. Abstract read 30 December 2026 through Europe PMC: linear interpolation of spike times with a corrected reset, second and fourth order, the steps needed in their network. The full text was not read.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write a model and its prediction before the code; carry its parts into Brian2-style equations with units, a Nengo-style object or plain NumPy; say what a clock-driven step does, in which order, and why the step is also a delay; write the exact update and Euler’s; bound the error of spikes on the tick with the tick rule, and remove it by solving the crossing inside the step. You can say why the halving check at one input can pass a wrong number (it passed {h1.pass_bad} of {h1.bad} badly wrong currents here at 1 ms), and what to do instead: the exact case, halving over many inputs, or spikes placed inside the step. You can say what a seed fixes, compare a step’s effect with the spread between seeds (here {sg(D1.mean)} Hz against {f(e2.ref_sd, 3)} Hz; Euler at 1 ms {sg(DE.mean)} Hz, {settled(DE)}), and say why a network’s spike list cannot be reproduced across steps while its statistics can. You can say what Nengo asks of you, why its read-out depends on the cells producing the rates it assumed, and how to check that.</Prose>
<Prose>In one line: run the exact case through the same program, and choose the step from the number you report, checked over many inputs and seeds.</Prose>
<Prose>One question is left. If a network’s spike list is not reproducible and its statistics are, what are those statistics and how are they estimated? <a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> covers a cell’s rate, its intervals and their spread across trials; correlations between cells are taken up in <a href={coding}>Neural Population Coding &amp; Tuning Curves</a>. For computing with networks of spiking cells, see <a href={snn}>Spiking Neural Networks (SNNs)</a>; for the code foundations, <a href={pyBasics}>Python Basics</a> and <a href={numpy}>NumPy: Arrays, Broadcasting &amp; Vectorization</a>; for the cell itself, <a href={membrane}>Membrane Biophysics</a> and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a>; and for the difference between a misplaced event and a sampled signal, <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
