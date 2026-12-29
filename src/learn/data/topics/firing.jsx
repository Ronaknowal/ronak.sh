import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { moment, AdaptFigure, ChargeFigure, EXAMPLE, GalleryFigure, GateCurvesFigure, GatesFigure, IntegratorFigure, IVFigure, MembraneFigure, ProtocolFigure, RateFigure, RefractoryFigure, ShuntFigure, ShuntTracesFigure, SpikeFigure, StartFigure, StepFigure, ThresholdFigure } from '../../components/lesson-labs/firing-reading-flow/FirFigures.jsx';
import { InterneuronFigure, SquidFigure } from '../../components/lesson-labs/firing-reading-flow/FirSetupFigures.jsx';
import { GatedLab, IntegratorLab } from '../../components/lesson-labs/firing-reading-flow/FirLabs.jsx';
import { Table } from '../../components/lesson-labs/firing-reading-flow/FirShared.jsx';
import { firing } from '../firing-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/firing/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), signalling = topic('neurons-synapses-neural-signaling'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), systems = topic('signals-and-systems-for-neuroengineering'), odes = topic('ordinary-differential-equations-linear-systems'), workflows = topic('brian2-nengo-neural-simulation-workflows'), cable = topic('cable-theory-and-multicompartment-neuron-models'), spikes = topic('spike-trains-local-field-potentials-neural-population-activity'), clamp = topic('intracellular-electrophysiology-current-clamp-voltage-clamp-and-model-validation'), dynamics = topic('dynamical-systems-theory-chaos'), ito = topic('ito-calculus-stochastic-differential-equations'), conduction = topic('action-potential-propagation-and-myelinated-axon-conduction');

/* Every computed number is read from firing-results.js and rounded once, here. */
const minus = s => s.replace(/-/g, '−');
const f = (v, d = 1) => minus(Number(v).toFixed(d));
const J = firing.judge, Dm = firing.demos, MS = firing.models.S, MW = firing.models.W;
const KEYS = ['0.7', '1.4', '2.8'];
const sh = (m, c, k) => J[`${m}-${c}`].shunts[k];
const rule = (m, c, k, name) => sh(m, c, k).rules[name][0];
const form = (m, c, k, name) => sh(m, c, k).forms[name][0];
const span = vals => `${f(Math.min(...vals), 1)} to ${f(Math.max(...vals), 1)}`;
const each = fn => KEYS.map(fn);
const three = (fn, d = 1) => each(k => f(fn(k), d)).join(', ');
const best = (m, c, k) => Math.min(form(m, c, k, 'divide_current'), form(m, c, k, 'divide_rate'));
const ratio = (m, c, k) => form(m, c, k, 'shift') / best(m, c, k);
const L = J.lines, H = J.half_step;
const SQ = Dm.squid, S18 = Dm.squid18, WB = Dm.interneuron, OP = Dm.onset_protocols;
const firstFiring = (m) => m.I[m.rate[0].findIndex(r => r > 0)];
const lastSilent = (m) => m.I[m.rate[0].findIndex(r => r > 0) - 1];
const pct = (a, b) => Math.round(100 * (a / b - 1));
const told = ['ignore the shunt', 'divide the current', 'divide the rate', 'subtract at the mark', 'subtract at the mean voltage'];
const bestTold = k => Math.min(...told.map(n => rule('S', 'steady', k, n)));
const cpuF = firing.cpu.finals / 60, cpuD = firing.cpu.demos / 60;
const passed = k => (L[k] ? 'passed' : 'failed');
const RATE_GRID_S = `${f(MS.I[0], 2)} to ${f(MS.I[MS.I.length - 1], 2)} µA/cm² in steps of 0.5`;
const RATE_GRID_W = `${f(MW.I[0], 3)} to ${f(MW.I[MW.I.length - 1], 3)} µA/cm² in steps of 0.05`;
const PROTOCOL = 'each current a step from rest, spikes counted as upward crossings of −20 mV from 200 to 3200 ms';
const jumpRate = MS.rate[0][MS.I.indexOf(firstFiring(MS))];
const meanAbove = (() => { const v = MW.mean_V[0].filter((_, i) => MW.rate[0][i] > 0).map(x => x - MW.rest); return [Math.min(...v), Math.max(...v)]; })();
const shuntRange = (() => { const g = MW.gc[2], idx = MW.I.map((_, i) => i).filter(i => MW.rate[2][i] > 0);
  const A = idx.map(i => g * (MW.mean_V[2][i] - MW.rest)), Rr = idx.map(i => MW.rate[2][i]);
  return { I: [MW.I[idx[0]], MW.I[idx[idx.length - 1]]], R: [Math.min(...Rr), Math.max(...Rr)], A: [Math.min(...A), Math.max(...A)] }; })();
const kFall = moment('fall'), SP_fall_h = Dm.squid.trace.h[kFall], SP_fall_na = Dm.squid.trace.INa[kFall], SP_fall_k = Dm.squid.trace.IK[kFall];
const adaptAt2 = Dm.adapt_adapting.rate[20], plainAt2 = Dm.adapt_plain.rate[20];

const lessonDefinition = {
  title: 'Hodgkin-Huxley & Leaky Integrate-and-Fire Models',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="fir-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance (driving force, conductance, the membrane equation, shunting) and Ordinary Differential Equations & Linear Systems (a first-order equation and its exponential solution).">Learn how a membrane fires: the leaky integrate-and-fire model and its rate against current, the voltage-gated sodium and potassium conductances of the Hodgkin-Huxley model and what each gate does, why threshold and refractoriness are not fixed numbers, what one spike costs in charge, and whether a simple integrator knows enough to predict what an added conductance does to a firing cell.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 5 and 10; sections 6 to 9 add what the integrator loses, the checks of the simulation, advice and limits.</Prose>

<Prose><a href={membrane}>Membrane Biophysics</a> ended with an engineer who has a channel that, opened, holds a neuron’s membrane at its resting level: a <strong>shunt</strong>. Below the firing point it halves the steady response to other inputs when its conductance equals the rest of the membrane’s. Now the cell is firing, say 60 spikes a second. Will opening the shunt halve the rate?</Prose>

<Prose>One modelling paper says no. Holt and Koch report that shunting has “a subtractive effect on the firing rate in most circumstances”, because “the spiking mechanism effectively clamps the somatic membrane potential” [source: <Src id="holt">Holt and Koch 1997</Src>, abstract; their models were compartmental]. A later modelling paper adds a condition: “divisive modulation of firing rate by shunting inhibition requires synaptic noise”, and noise alone gives “only a modest divisive effect” [source: <Src id="prescott">Prescott and De Koninck 2003</Src>, abstract; “a biophysically realistic neuron model”]. So this page asks two questions at once. <strong>What makes a membrane fire? And does the simple model with a painted threshold know enough to say how a conductance changes the rate, or do you need the channels’ gates?</strong></Prose>

<Prose><strong>Nothing on this page is a claim about a patient, a treatment or the safety of any device.</strong> Every number carries one of three marks: <strong>[source]</strong> a number we read in a document, named where it is used and linked to its entry in the technical references, with its conditions; <strong>[choice]</strong> a number we picked; <strong>[ours]</strong> our own arithmetic or simulation. We recorded nothing from a cell. Our “truth” is two published membrane models that we simulate, not cells.</Prose>

<Prose><strong>In brief.</strong> In both membrane models we ran, a squid-axon set at 6.3 °C and a hippocampal interneuron model, with a steady drive applied as a step from rest, a shunt at rest <strong>shifts</strong> the rate–current curve to the right: the best shift of the unshunted curve misses the shunted one by {span(['S', 'W'].flatMap(m => each(k => form(m, 'steady', k, 'shift'))))} Hz (root mean square), the best division by {span(['S', 'W'].flatMap(m => each(k => best(m, 'steady', k))))} Hz [ours]. Subtract, not divide, except at the largest shunt in the interneuron, where both forms miss by about 10 to 20 Hz. How large the shift is depends on how a cell starts to fire. The interneuron model starts from near 0 Hz at the knee of its steady current–voltage curve, and reading the shift off that curve (<strong>the I–V rule</strong>) predicted its shunted rates within {three(k => rule('W', 'steady', k, 'the I-V rule'))} Hz at shunts of 0.7, 1.4 and 2.8 times the leak, better than every other rule, in the one class I model we ran. The squid set has no knee: it starts firing with a jump to {f(jumpRate, 0)} Hz, and none of the five simple rules (ignore the shunt, the two divisions, subtract at the mark, subtract at the mean voltage) came within {three(k => bestTold(k))} Hz of it at the three shunts. With a fluctuating drive of 4 mV, the squid set’s change becomes closer to a division than to a shift; the interneuron’s stays a shift.</Prose>

<Prose>The simple rules, named plainly. <strong>Ignore the shunt</strong>: wrong by {span(['S', 'W'].flatMap(m => each(k => rule(m, 'steady', k, 'ignore the shunt'))))} Hz. <strong>Divide</strong>, the subthreshold factor of Membrane Biophysics carried over to firing, either on the current or on the rate: wrong by {span(['S', 'W'].flatMap(m => each(k => Math.min(rule(m, 'steady', k, 'divide the current'), rule(m, 'steady', k, 'divide the rate')))))} Hz at its better form. <strong>A leaky integrate-and-fire model fitted to the unshunted curve</strong>, with the shunt added to its leak: best on the squid set at the two smaller shunts ({f(rule('S', 'steady', '0.7', 'LIF fitted'))} and {f(rule('S', 'steady', '1.4', 'LIF fitted'))} Hz, with its fitted reset on the edge of its search, so these scores depend on that range), worse than dividing at the largest ({f(rule('S', 'steady', '2.8', 'LIF fitted'))} against {f(rule('S', 'steady', '2.8', 'divide the rate'))}), and on the interneuron worse than the I–V rule at every shunt ({three(k => rule('W', 'steady', k, 'LIF fitted'))} Hz), because a fitted leak is a curve-fitting number, not the cell’s conductance.</Prose>

<GalleryFigure />

<Prose>The page starts from one picture, a <strong>gallery room with a head-count limit</strong> [every number in it is a choice]. Visitors walk in, at some rate: that is the injected current. Each visitor leaves on their own, at random, so the more people inside, the more leave each minute: that is the leak. A counter on the wall shows the head count against the room’s limit, the firing threshold. When the count reaches the limit, the guard leads a group on to the next room and a few visitors stay: the spike and the reset. While the guard is away the door stays shut: the refractory period. Groups led on per hour are the firing rate. The side door is the shunt: a second way out that visitors take at random.</Prose>

<Prose>The gallery already answers part of the question. With few walk-ins the side door keeps the count below the limit for good. With many, groups are led on often, the room always holds between “a few” and “the limit”, and the side door loses roughly the same number of visitors per hour whatever the walk-in rate. It subtracts from the walk-ins; it does not divide the groups. Where the gallery stops: the guard counts and decides. A membrane has no guard; section 3 leaves the gallery to say what decides instead. And a head count cannot go below an empty room, so an opening that hyperpolarizes has no picture here.</Prose>

<H2>{"1. The integrator you already have"}</H2>

<Prose>Membrane Biophysics wrote the membrane’s equation with a leak and an injected current, outward current positive:</Prose>

<Equation>{"C_m \\frac{dV}{dt} = -g_L\\,(V - E_L) + I_{inj}"}</Equation>

<Prose>with <M>{"C_m"}</M> in µF/cm², <M>{"g_L"}</M> in mS/cm², <M>{"I_{inj}"}</M> in µA/cm² and <M>{"V"}</M> in mV. It is the part of a firing model below the firing point. Add one rule: <strong>when V reaches θ, record a spike, set V to V<sub>reset</sub>, and hold it there for t<sub>ref</sub></strong>. That is the <strong>leaky integrate-and-fire model</strong> (LIF). The textbook that writes it this way says plainly: “No attempt is made to describe the shape of an action potential” [source: <Src id="gerstner">Gerstner et al., <em>Neuronal Dynamics</em></Src>, chapter 1.3].</Prose>

<IntegratorFigure />

<Prose>Walk through the circuit from the left. The injected current flows into the inside rail. The capacitor C<sub>m</sub> stores the charge that sets V. The leak is a resistor of conductance g<sub>L</sub> in a row with a battery at E<sub>L</sub>, so it pulls V towards E<sub>L</sub>. The dashed branch is a shunt: a second conductance with its own battery at the resting voltage; it stays closed until section 5. On the right the comparator watches V; when V reaches θ it counts a spike and closes the reset switch, which sets V to V<sub>reset</sub> and keeps it there for t<sub>ref</sub>. In the trace below the circuit, V charges towards a level above the mark, touches the mark, drops to the reset and stays flat for the refractory period. The dotted lines mark where spikes are counted: the model draws no spike. <strong>The reset is a rule of the model, not a biological event</strong>: nothing in a membrane jumps from −50 to −65 mV. In the gallery, the guard.</Prose>

<H2>{"2. How fast does it fire?"}</H2>

<Prose>After a reset, with a steady current, the voltage approaches <M>{"V_\\infty = E_L + I_{inj}/g_L"}</M> along an exponential with time constant <M>{"\\tau_m = C_m/g_L"}</M>, exactly as in Membrane Biophysics. It reaches θ after the time that solves <M>{"V_\\infty + (V_{reset} - V_\\infty)e^{-t/\\tau_m} = \\theta"}</M>. Add the refractory period and invert:</Prose>

<Equation>{"\\text{ISI} = t_{ref} + \\tau_m \\ln\\frac{V_\\infty - V_{reset}}{V_\\infty - \\theta}"}</Equation>

<Equation>{"R = \\frac{1000}{\\text{ISI}}\\ \\text{Hz (ISI in ms)}"}</Equation>

<Prose>It holds only when <M>{"V_\\infty > \\theta"}</M>; otherwise the voltage never gets there and the rate is zero. So the smallest current that fires, the <strong>rheobase</strong>, is <M>{"I_{rh} = g_L(\\theta - E_L)"}</M>. Just above it the logarithm is large and the rate rises from zero with an infinitely steep start. For large currents the interval tends to <M>{"t_{ref} + C_m(\\theta - V_{reset})/I_{inj}"}</M>, so the rate grows almost in proportion to the current and can never pass <M>{"1/t_{ref}"}</M>. Conditions: a constant current, V held at V<sub>reset</sub> during t<sub>ref</sub>, a linear leak.</Prose>

<RateFigure />

<Prose>The drawing is that formula for the page’s example integrator (C<sub>m</sub> 1 µF/cm², g<sub>L</sub> 0.05 mS/cm², E<sub>L</sub> and V<sub>reset</sub> −65 mV, θ −50 mV, t<sub>ref</sub> 2 ms [choice]); its ceiling 1/t<sub>ref</sub>, 500 Hz, lies far above the plot. Now open the shunt, a conductance <M>{"g_c"}</M> at <M>{"E_c = E_L"}</M>. Two things change. The rheobase rises to <M>{"(g_L + g_c)(\\theta - E_L)"}</M>: a shift of <M>{"g_c(\\theta - E_L)"}</M>. And at high rates, the shunt’s current <M>{"g_c(V - E_L)"}</M>, averaged over an interval in which V runs between V<sub>reset</sub> and θ, is roughly a constant; to first order in <M>{"1/I_{inj}"}</M> the interval becomes <M>{"t_{ref} + C_m(\\theta - V_{reset})/(I_{inj} - (g_L+g_c)(\\bar V - E_L))"}</M> with <M>{"\\bar V"}</M> between V<sub>reset</sub> and θ. The shunt takes a fixed current away: a shift, not a division. Between those two limits neither form is exact, which is why the page measures.</Prose>

<IntegratorLab />

<Prose>In the lab, move the current up with the shunt at 1 × g<sub>L</sub>: the shunted curve runs to the right of the unshunted one, nearly parallel, and the divided curve sags far below it. The readout says how much more current brings the rate back. Then the question of this page becomes: does a membrane with real channels do the same?</Prose>

<H2>{"3. What the painted mark hides: the Hodgkin-Huxley model"}</H2>

<H3>{"3.1 Channels that open with voltage"}</H3>

<Prose>The integrator’s threshold was painted. In a membrane, what makes the voltage run away? Channels whose conductance depends on the voltage itself. Sodium is high outside and potassium high inside, as Membrane Biophysics showed; sodium’s reversal potential lies far above rest, potassium’s a little below.</Prose>

<MembraneFigure />

<Prose>Read the three panels from the top. <strong>At rest</strong> both voltage-gated channels are mostly shut; small sodium, potassium and leak currents balance (the leak channel is not drawn). <strong>Rising</strong>: the sodium channel is open and sodium ions flow in, an inward current that raises V further, which opens more sodium channels. That loop of positive feedback is what the painted mark stood for. <strong>Falling</strong>: sodium still flows in, through fewer channels than at the peak because h is closing (h = {f(SP_fall_h, 2)} when V passes 0 mV on the way down), but potassium now flows out faster ({f(SP_fall_k, 0)} against {f(-SP_fall_na, 0)} µA/cm² inward), so the net current is outward and V falls. Two brakes stop the runaway, both slower than the sodium channel’s opening: sodium channels close again (inactivation), and potassium channels open.</Prose>

<H3>{"3.2 Gates"}</H3>

<Prose>Hodgkin and Huxley described each conductance with <strong>gates</strong>: imagined parts of a channel that are open or shut, so that the channel conducts only when all its gates are open. For a large number of channels, the share of gates of one kind that are open, <M>{"x"}</M>, follows</Prose>

<Equation>{"\\frac{dx}{dt} = \\alpha_x(V)\\,(1 - x) - \\beta_x(V)\\,x"}</Equation>

<Equation>{"\\frac{dx}{dt} = \\frac{x_\\infty(V) - x}{\\tau_x(V)}"}</Equation>

<Equation>{"x_\\infty = \\frac{\\alpha_x}{\\alpha_x + \\beta_x}, \\quad \\tau_x = \\frac{1}{\\alpha_x + \\beta_x}"}</Equation>

<Prose>where <M>{"\\alpha_x"}</M> is the rate (ms⁻¹) at which a shut gate opens and <M>{"\\beta_x"}</M> the rate at which an open one shuts. In one textbook’s words, “For a fixed voltage u, the variable x approaches the target value x0(u) with a time constant τx(u)” [source: <Src id="gerstner">Gerstner et al.</Src>, chapter 2.2]. The membrane equation of section 1 then gains two currents:</Prose>

<Equation>{"\\begin{aligned} C_m \\frac{dV}{dt} = &-\\bar g_{Na}\\, m^3 h\\,(V - E_{Na}) - \\bar g_K\\, n^4 (V - E_K) \\\\ &- g_L (V - E_L) + I_{inj} \\end{aligned}"}</Equation>

<Prose><M>{"\\bar g_{Na}"}</M> and <M>{"\\bar g_K"}</M> are the conductances with every gate open (mS/cm²); the momentary conductance is <M>{"g_{Na} = \\bar g_{Na} m^3 h"}</M>. “The variable m is called an activation variable” [source: <Src id="gerstner">Gerstner et al.</Src>, chapter 2.2]: it opens with depolarization. <M>{"h"}</M> is the inactivation gate: it shuts with depolarization, more slowly. <M>{"n"}</M> activates potassium, more slowly still. The powers 3 and 4 were chosen to fit the shape of measured currents; they are not a count of protein parts.</Prose>

<GatesFigure />

<Prose>The upper drawing puts the gates on the channels: three m gates and one h gate (the ball on a chain) on the sodium channel, four n gates on the potassium channel. The table under it gives each gate’s share open at rest, at the peak of the spike of section 3.3 and in the undershoot after it [ours]: m goes from {f(SQ.gates_at.rest[0], 2)} to {f(SQ.gates_at.peak[0], 2)} at the peak, h falls from {f(SQ.gates_at.rest[1], 2)} to {f(SQ.gates_at.undershoot[1], 2)} in the undershoot, n rises from {f(SQ.gates_at.rest[2], 2)} to {f(SQ.gates_at.undershoot[2], 2)}. The lower drawing is the same membrane as a circuit, Membrane Biophysics’ batteries and resistors, with arrows through the sodium and potassium resistors because those conductances change with voltage and time.</Prose>

<GateCurvesFigure />

<Prose>The curves say the same in numbers: m’s steady share rises steeply over a few millivolts and its time constant is a fraction of a millisecond; h falls over the same range but takes milliseconds; n rises more gently and slowly. The model on this page is the squid giant axon set, as printed in the exercise code that accompanies Neuronal Dynamics, with voltage measured from rest there [source: <Src id="neurodynex">neurodynex3 code</Src>, E<sub>Na</sub> 115, E<sub>K</sub> −12, E<sub>L</sub> 10.6 mV from rest; ḡ<sub>Na</sub> 120, ḡ<sub>K</sub> 36, g<sub>L</sub> 0.3 mS/cm²; C<sub>m</sub> 1 µF/cm²]. Both model sets use C<sub>m</sub> = 1 µF/cm² [source: <Src id="neurodynex">neurodynex3 code</Src>; <Src id="wb">Wang and Buzsáki 1996</Src>], and so does our example integrator [choice]; Membrane Biophysics simulated 0.9 µF/cm², the measured value it cites, and each page keeps its own sources’ value. We shift every voltage by −65 mV so that rest is −65 mV, as in Neurons, Synapses &amp; Neural Signaling and Membrane Biophysics: E<sub>Na</sub> = +50, E<sub>K</sub> = −77 and E<sub>L</sub> = −54.4 mV. One set of course notes prints the same rate functions already in that convention [source: <Src id="bertram">Bertram 2023</Src>, course notes on the Hodgkin-Huxley model]. We also read the page of Hodgkin and Huxley’s own 1952 paper that lists the rate functions: they are the same functions, written with the voltage measured from rest and a depolarization counted <em>negative</em>, so where this page has <M>{"V + 40"}</M> the paper has <M>{"V + 25"}</M> with the sign of V turned round [source: <Src id="hh">Hodgkin and Huxley 1952</Src>, p. 519]. Its authors call the equations an empirical description: that they fit the measurements is, in their words, not evidence for the mechanism they picture [source: <Src id="hh">Hodgkin and Huxley 1952</Src>, p. 541].</Prose>

<SquidFigure />

<Prose>The axon is the one in the drawing. Find the stellate ganglion on each side of the mantle, just behind the head: from it, nerves fan back along the mantle wall, and the hindmost and longest holds the largest axon, the <strong>giant axon</strong>, marked in amber on one side. Everything in the squid set, the gates and their rates, describes a patch of that axon’s membrane, all at one voltage. Keep the picture in mind when the page sets it beside the second model: they are different cells, of different animals, at different temperatures.</Prose>

<Prose><strong>Two traps when you program it.</strong> First, the sign: this page’s current is outward positive, and the voltage is inside minus outside; a source that measures voltage from rest needs the shift above before its numbers mean the same. Second, the rate functions divide zero by zero. For the squid set, <M>{"\\alpha_m = 0.1\\,(V + 40)/(1 - e^{-(V+40)/10})"}</M> is 0/0 at V = −40 mV, and <M>{"\\alpha_n"}</M> is 0/0 at −55 mV. The function has a limit there (1 ms⁻¹ for <M>{"\\alpha_m"}</M>), but a program that evaluates the formula as written returns “{Dm.zero_over_zero.naive}” when V lands on the point [ours], and one bad value spreads through the whole run. Our programs compute <M>{"x/(1 - e^{-x/k})"}</M> with its limit k near x = 0; Brian 2 writes the same functions with its <code>exprel</code> function [source: <Src id="brian">Brian 2 documentation example</Src>].</Prose>

<Prose><strong>Temperature.</strong> The gate rates of the squid set belong to one temperature. Course notes on the model say the rates speed up with temperature by a factor <M>{"Q_{10}"}</M> for every 10 °C, “For the giant axon at 6° C, Q10 ≈ 3”, and that maximal conductances change much less (Q<sub>10</sub> 1.2 to 1.5) [source: <Src id="bertram">Bertram 2023</Src>]. Hodgkin and Huxley’s paper says the same of its rates: they belong to 6.3 °C and “must be scaled with a Q10 of 3” for other temperatures [source: <Src id="hh">Hodgkin and Huxley 1952</Src>, p. 519]. We multiply every α and β by the gate-rate factor, 3 raised to the power (temperature in °C − 6.3)/10, and hold the conductances fixed. Parameters measured in one preparation, at one temperature, are not constants of neurons.</Prose>

<StepFigure />

<Prose>How the programs step this system forward: in each step of length dt = 0.01 ms, each gate moves exactly as if the voltage were frozen at its value at the start of the step, <M>{"x \\leftarrow x_\\infty + (x - x_\\infty)e^{-dt/\\tau_x}"}</M>; then the voltage moves exactly as if the new conductances were frozen, towards the level they settle at. The drawing stretches one step so that both curves show. This is the exponential Euler method. Its choice, and how to check any solver, is the subject of <a href={workflows}>Brian2, Nengo &amp; Neural Simulation Workflows</a>; section 7 checks ours.</Prose>

<H3>{"3.3 One spike taken apart"}</H3>

<SpikeFigure />

<Prose>One half-millisecond pulse of {f(SQ.pulse_used, 1)} µA/cm², 1.2 times the smallest that fires, given to the squid set at rest at 6.3 °C [ours]. Read the three panels together, left to right. <strong>Rise</strong>: m opens within a fraction of a millisecond while h is still mostly open, the sodium current dips inward and V climbs. <strong>Peak</strong>: {f(SQ.peak, 1)} mV at {f(SQ.t_peak, 2)} ms, below E<sub>Na</sub> = +50 mV, because h is closing and n has begun to open. <strong>Fall</strong>: h keeps closing ({f(SQ.gates_at.peak[1], 2)} at the peak, {f(SP_fall_h, 2)} when V passes 0 mV) while n opens further, so the outward potassium current outgrows the inward sodium current and V falls. <strong>Undershoot</strong>: V reaches {f(SQ.undershoot, 1)} mV at {f(SQ.t_undershoot, 1)} ms, close to E<sub>K</sub>, because n is still open. <strong>Recovery</strong>: n closes and h reopens over several milliseconds. The spike is {f(SQ.width_minus20, 2)} ms wide where it crosses −20 mV. None of this exists in the integrator: its “spike” is a count and a reset.</Prose>

<H3>{"3.4 What one spike costs in charge"}</H3>

<Prose><a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> left a question for this page: during a spike inward and outward currents overlap, so more charge crosses than the capacitance alone demands. How much more?</Prose>

<ChargeFigure />

<Prose>In the spike of section 3.3, <strong>{f(SQ.Q_Na, 0)} nC/cm² of sodium enter</strong>. Raising the membrane from rest to the peak needs only <M>{"C_m(V_{peak} - V_{rest})"}</M> = {f(SQ.capacitive_minimum, 0)} nC/cm², the <strong>capacitive minimum</strong>: {f(SQ.ratio, 1)} times as much sodium as the capacitance alone asks for [ours, squid set, 6.3 °C]. The rest is cancelled by potassium flowing out at the same time: {f(100 * SQ.overlap_share, 0)} % of the sodium enters while the potassium current is above a tenth of its peak. At 18 °C the same set needs {f(S18.ratio, 1)} times ({f(S18.Q_Na, 0)} nC/cm²), and the interneuron model of section 4 only {f(WB.ratio, 2)} times [ours].</Prose>

<Prose>A published comparison of model neurons computed the same quantity. For the squid axon model at 6.3 °C its authors give “11.2 times” the capacitive load (“efficiency … 9%”), at 18 °C “331 nC cm−2”, “3.85 times the capacitive load of 86 nC cm−2” (about 26 %), and for several mammalian models efficiencies near 100 % [source: <Src id="sengupta">Sengupta et al. 2010</Src>]. Ours are higher: {f(SQ.ratio, 1)} against 11.2 times at 6.3 °C ({pct(SQ.ratio, 11.2)} % higher), and {f(S18.Q_Na, 0)} against 331 nC/cm² at 18 °C ({pct(S18.Q_Na, 331)} % higher). The protocols differ. Their methods say “We compute this charge in response to a constant current injection”, integrating the sodium load over a single period of repetitive firing [source: <Src id="sengupta">Sengupta et al. 2010</Src>, Methods]. The amplitude behind these loads is not stated in the text; the 20 µA/cm² they name is the current of their later optimisation runs. Ours is one spike from rest, evoked by a half-millisecond pulse of 1.2 times its threshold. The {pct(SQ.ratio, 11.2)} and {pct(S18.Q_Na, 331)} % differences are therefore between different protocols; we did not run theirs, and the difference is printed, not explained.</Prose>

<H3>{"3.5 Threshold is not one voltage; refractoriness has a time course"}</H3>

<Prose><a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> described the threshold as “some 20 to 30 mV above rest”, and its simulation chose a refractory period of 2 ms. The gated membrane shows what such numbers summarise.</Prose>

<ThresholdFigure />

<Prose>The smallest pulse that fires depends on how long it lasts [ours, squid set, 6.3 °C]. Short pulses need about the same <em>charge</em>: {f(Dm.threshold[0].charge, 2)} nC/cm² at {Dm.threshold[0].duration} ms and {f(Dm.threshold[2].charge, 2)} at {Dm.threshold[2].duration} ms. Long pulses need about the same <em>current</em>: {f(Dm.threshold[Dm.threshold.length - 1].current, 2)} µA/cm² for {Dm.threshold[Dm.threshold.length - 1].duration} ms makes one spike. And steady repetitive firing needs more again, {f(OP.step_from_rest_first_firing, 2)} µA/cm² (section 4). No single voltage separates firing from not firing: the gates decide, and they depend on how the voltage got there.</Prose>

<RefractoryFigure />

<Prose>Give a first pulse, then a second after a gap, and find the smallest second pulse that fires again [ours]. At 6.3 °C no second pulse up to {Dm.second_pulse.squid.tested_up_to} times the first threshold fires within {Dm.second_pulse.squid.rows.filter(r => r.relative === null).slice(-1)[0].gap} ms; after {Dm.second_pulse.squid.rows[3].gap} ms it needs {f(Dm.second_pulse.squid.rows[3].relative, 2)} times, after {Dm.second_pulse.squid.rows[7].gap} ms {f(Dm.second_pulse.squid.rows[7].relative, 2)} times, after {Dm.second_pulse.squid.rows[8].gap} ms {f(Dm.second_pulse.squid.rows[8].relative, 2)}. At 18 °C it needs {f(Dm.second_pulse.squid18.rows[0].relative, 2)} times after {Dm.second_pulse.squid18.rows[0].gap} ms and {f(Dm.second_pulse.squid18.rows[3].relative, 2)} after {Dm.second_pulse.squid18.rows[3].gap} ms. The reason is in the gates: after a spike h is shut and n open, and both take milliseconds to return. A refractory period is therefore a property of a membrane at a temperature, and the integrator’s t<sub>ref</sub> is one number standing in for this whole curve.</Prose>

<GatedLab />

<Prose>Try it in the lab: find the smallest single pulse that fires, then add a second pulse and shorten the gap until it stops firing; switch to 18 °C and watch the spike narrow and the gap shrink. The readout compares the sodium that entered with the charge on the capacitance.</Prose>

<H2>{"4. Two ways to start firing"}</H2>

<Prose>The integrator’s rate rose from zero. Does a gated membrane’s? We ran a second, independently published model beside the squid set: a hippocampal interneuron, with ḡ<sub>Na</sub> 35, ḡ<sub>K</sub> 9 and g<sub>L</sub> 0.1 mS/cm², E<sub>Na</sub> 55, E<sub>K</sub> −90 and E<sub>L</sub> −65 mV, the m gate at its steady value at every instant and h and n five times faster than their rate functions [source: <Src id="wb">Wang and Buzsáki 1996</Src>, Materials and Methods; the same values as Brian 2’s example]. A third set, the cortical set of Neuronal Dynamics’ table 2.1, was dropped because our program did not reproduce the firing range the book gives.</Prose>

<InterneuronFigure />

<Prose>Where that cell lives: on the left, the hippocampus cut across, with its CA1 field marked; on the right, CA1’s cell layer enlarged. The pyramidal cells stand in a row with their apical dendrites rising; between them sits a <strong>basket cell</strong>, an inhibitory interneuron whose axon (blue) ends in baskets around the pyramidal cells’ bodies. Wang and Buzsáki built their model for a network of such interneurons, and like the squid set it is a model of one patch of membrane. The two models therefore differ in everything at once, animal, cell, temperature and channels, and a result that holds in both is not a property of one preparation.</Prose>

<ProtocolFigure />

<Prose>Every run of the rest of the page follows the protocol in the drawing: the cell sits at rest, a current step starts and lasts 3200 ms, and spikes are counted only from 200 to 3200 ms, as upward crossings of −20 mV; the rate is the count divided by 3 s, so rates below one spike in 3 s (0.33 Hz) cannot be seen. A shunt, when present, is held open for the whole run.</Prose>

<StartFigure />

<Prose>Under that protocol the squid set at 6.3 °C is silent at {f(lastSilent(MS), 2)} µA/cm² and fires at {f(MS.rate[0][MS.I.indexOf(firstFiring(MS))], 1)} Hz at {f(firstFiring(MS), 2)} µA/cm² [ours, grid {RATE_GRID_S}]: it starts with a jump. On a finer grid (steps of 0.05) it first fires at {f(OP.step_from_rest_first_firing, 2)} µA/cm². This model is often described as able both to rest and to fire over a range of currents, so the onset can depend on how the current is applied. We tried a second protocol: the cell first fires at 10 µA/cm² for 300 ms and is then stepped down to each current; it kept firing from {f(OP.from_firing_lowest_firing, 2)} µA/cm², the same onset to within the grid’s 0.05 µA/cm². A slow ramp from rest was not measured. The interneuron model is silent at {f(lastSilent(MW), 3)} and fires at {f(MW.rate[0][MW.I.indexOf(firstFiring(MW))], 1)} Hz at {f(firstFiring(MW), 3)} µA/cm² [ours, grid {RATE_GRID_W}, 3 s counted]: it starts from near 0 Hz.</Prose>

<IVFigure />

<Prose>The difference shows in the <strong>steady current–voltage curve</strong>: the current needed to hold the membrane at each voltage with every gate at its steady value. The top drawing shows how it is measured: a pipette holds the voltage at a command that is ramped slowly, and the amplifier reports the current it injects; how this is done in practice is the subject of <a href={clamp}>Intracellular Electrophysiology</a>. For the interneuron the curve rises from rest to a <strong>knee</strong>, a local peak of {f(WB.knee.current, 3)} µA/cm² at {f(WB.knee.voltage, 2)} mV [ours], and then falls, because sodium’s steady current grows faster than the others. A steady drive above the knee has no voltage at which it can settle, and the cell fires, at first very slowly. The squid set’s curve has no knee: it rises everywhere, steady states never vanish, and, at the end of the range where rest stops being stable, firing begins as an oscillation that grows. The textbook names the two cases by the shape of the rate curve: “Gain functions with a discontinuity are called ’type II’” [source: <Src id="gerstner">Gerstner et al.</Src>, chapter 2.2]; the other is type I, and this page says class I and class II. Why the two arise (two kinds of bifurcation) is the subject of <a href={dynamics}>Dynamical Systems Theory &amp; Chaos</a>. The integrator is class I by construction.</Prose>

<H2>{"5. The experiment: does a shunt divide or subtract the rate?"}</H2>

<Prose>Back to the opening. In both models, open a shunt held at rest, of 0.7, 1.4 and 2.8 times the leak, and measure the rate at every current of the grid. These shunt sizes and currents were fixed before the runs and lie between the values used while designing (0.5, 1, 2 times the leak). First, what a shunt does inside a firing cell:</Prose>

<ShuntTracesFigure />

<Prose>The upper panel shows the interneuron model firing with and without a shunt of 1.4 times the leak at the same current: the shunted cell fires less often. The lower panel is the current through the shunt, <M>{"g_c(V - E_c)"}</M>. It is a sawtooth: in each interval it ramps up from about zero as the voltage climbs towards the next spike, jumps to a brief peak during the spike, and dips very slightly inward in the undershoot below rest. What is nearly fixed is not its value at any moment but its average: in the final runs, over every current at which the shunted interneuron fired ({f(shuntRange.I[0], 3)} to {f(shuntRange.I[1], 3)} µA/cm², rates from {f(shuntRange.R[0], 1)} to {f(shuntRange.R[1], 1)} Hz), the average shunt current <M>{"g_c(\\bar V - E_c)"}</M> stayed between {f(shuntRange.A[0], 2)} and {f(shuntRange.A[1], 2)} µA/cm² [ours]. A nearly fixed current taken away is Holt and Koch’s argument, and the gallery’s side door; the sawtooth and the peaks are what the gallery leaves out.</Prose>

<ShuntFigure model="S" />
<ShuntFigure model="W" />

<Prose><strong>Which form fits?</strong> For each shunt we searched the best single shift of the unshunted curve to the right, the best division of the current and the best division of the rate, each dial over a fixed list (1201 shifts, 601 divisors from 1 to 4), and scored each by its root-mean-square error over the currents where either curve fires. These forms read the shunted truth, so they are limits, not rules. In the drawings, the dashed steel curve is the best shift for 1.4 × g<sub>L</sub> and the dotted orange curve the best division of the rate.</Prose>

<Table caption="Best of each form against the shunted rate curve, steady drive, r.m.s. error in Hz [ours; forms read the truth: limits, not rules]"
  headings={['membrane and shunt', 'best shift (Hz)', 'best division of the current (Hz)', 'best division of the rate (Hz)', 'shift ÷ better division']}
  rows={['S', 'W'].flatMap(m => KEYS.map(k => [`${m === 'S' ? 'squid set' : 'interneuron'}, ${k} × g_L`, `${f(form(m, 'steady', k, 'shift'), 2)} (shift ${f(sh(m, 'steady', k).forms.shift[1], 3)} µA/cm²)`, `${f(form(m, 'steady', k, 'divide_current'), 2)}${sh(m, 'steady', k).forms.at_list_end.divide_current ? ' (divisor at the list end, 4)' : ''}`, `${f(form(m, 'steady', k, 'divide_rate'), 2)}${sh(m, 'steady', k).forms.at_list_end.divide_rate ? ' (divisor at the list end, 4)' : ''}`, f(ratio(m, 'steady', k), 3)]))} />

<Prose>A shift fits better than either division in both membranes at every shunt. We had written down, before the runs, that the shift’s error should be below half of the better division’s at every shunt in both models; that line <strong>{passed('L1')}</strong>: it held everywhere except the interneuron at 2.8 × g<sub>L</sub>, where the ratio is {f(ratio('W', 'steady', '2.8'), 3)}. There the divisions’ best divisor sat at the end of its list (4), so a wider list could only have lowered their error. At that size a large part of the interneuron’s curve falls silent, and neither form fits well.</Prose>

<Prose><strong>Which rule predicts it?</strong> A rule is told what an engineer could measure without the shunt: the unshunted rate curve f<sub>0</sub>, measured with the same drive, and the shunt’s conductance g<sub>c</sub>. Each rule then predicts the shunted curve.</Prose>
<ul>
<li><strong>ignore the shunt</strong>: f<sub>0</sub> itself, the no-model rival;</li>
<li><strong>divide the current</strong>: <M>{"f_0(I\\,g_0/(g_0+g_c))"}</M>, Membrane Biophysics’ subthreshold factor, with <M>{"g_0"}</M> the <em>slope</em> conductance at rest (the change of steady current per millivolt there: {f(MS.g0_slope, 3)} mS/cm² for the squid set, {f(MW.g0_slope, 4)} for the interneuron [ours]);</li>
<li><strong>divide the rate</strong>: <M>{"f_0(I)/(1 + g_c/g_0)"}</M>;</li>
<li><strong>subtract at the mark</strong>: <M>{"f_0(I - g_c(\\theta - E_{rest}))"}</M>, with θ the rest voltage plus the first firing current divided by g<sub>0</sub> (a stand-in mark for a gated membrane, which has none painted; {f(J['S-steady'].theta, 2)} and {f(J['W-steady'].theta, 2)} mV);</li>
<li><strong>subtract at the mean voltage</strong>: <M>{"f_0(I - g_c(\\bar V(I) - E_{rest}))"}</M>, with <M>{"\\bar V"}</M> the mean voltage during firing without the shunt: Holt and Koch’s argument as a rule;</li>
<li><strong>the I–V rule</strong>: shift f<sub>0</sub> by the change in the knee’s current when <M>{"g_c(V - E_{rest})"}</M> is added to the steady current; it needs a knee, so it applies to the interneuron only;</li>
<li><strong>LIF fitted</strong>: an integrator with C<sub>m</sub> 1 µF/cm² and E<sub>L</sub> at rest, its g<sub>L</sub>, θ, V<sub>reset</sub> and t<sub>ref</sub> fitted by least squares to the unshunted steady curve, then given the shunt in its leak.</li>
</ul>
<Prose>The shunted model itself, <strong>try it</strong>, is the truth here; on a real cell it is the experiment the engineer can always run, once per shunt, and it is not ranked.</Prose>

<Table caption="Each rule’s r.m.s. error in Hz against the shunted rate curve, steady drive, at shunts of 0.7 / 1.4 / 2.8 × g_L [ours]"
  headings={['rule (what it is told)', 'squid set (Hz)', 'interneuron (Hz)']}
  rows={['ignore the shunt', 'divide the current', 'divide the rate', 'subtract at the mark', 'subtract at the mean voltage', 'the I-V rule', 'LIF fitted'].map(n => [n === 'the I-V rule' ? 'the I–V rule (the steady I–V curve)' : n === 'LIF fitted' ? 'LIF fitted (f₀, then its leak)' : `${n} (f₀${n.includes('mark') ? ', the mark' : n.includes('mean') ? ', mean V' : n.includes('divide') ? ', g₀' : ''})`,
    n === 'the I-V rule' ? 'does not apply: no knee' : KEYS.map(k => f(rule('S', 'steady', k, n), 1)).join(' / '), KEYS.map(k => f(rule('W', 'steady', k, n), 1)).join(' / ')])} />

<Prose><strong>In the interneuron model</strong>, the one class I model we ran, the I–V rule is the best rule at every shunt: {three(k => rule('W', 'steady', k, 'the I-V rule'))} Hz. The cheaper “subtract at the mark” is close at the smallest shunt ({f(rule('W', 'steady', '0.7', 'subtract at the mark'))} Hz) and falls behind as the shunt grows. Dividing misses by {span(each(k => Math.min(rule('W', 'steady', k, 'divide the current'), rule('W', 'steady', k, 'divide the rate'))))} Hz. Our line said the I–V rule would beat both divisions by half and “subtract at the mark” at every shunt; it <strong>{passed('L3')}</strong>: at 2.8 × g<sub>L</sub> it is ahead of dividing the current by only {f(rule('W', 'steady', '2.8', 'divide the current') - rule('W', 'steady', '2.8', 'the I-V rule'), 1)} Hz. Holt and Koch’s mean-voltage rule does worse than ignoring the shunt at the two smaller shunts ({f(rule('W', 'steady', '0.7', 'subtract at the mean voltage'))} against {f(rule('W', 'steady', '0.7', 'ignore the shunt'))} Hz at 0.7 × g<sub>L</sub>). The best shift is only {f(sh('W', 'steady', '0.7').implied_shift_per_gc_mV, 1)} to {f(sh('W', 'steady', '2.8').implied_shift_per_gc_mV, 1)} mV times g<sub>c</sub>, while the mean voltage during firing lies {f(meanAbove[0], 1)} to {f(meanAbove[1], 1)} mV above rest: the cell spends most of each interval near the knee, a few millivolts above rest. That reading was made after scoring and was not tested by a separate run.</Prose>

<Prose><strong>In the squid set</strong>, none of the five simple rules (ignore the shunt, the two divisions, subtract at the mark, subtract at the mean voltage) did well: the best of them missed by {three(k => bestTold(k))} Hz. The fitted integrator did best at the two smaller shunts ({f(rule('S', 'steady', '0.7', 'LIF fitted'))} and {f(rule('S', 'steady', '1.4', 'LIF fitted'))} Hz), but at 2.8 × g<sub>L</sub> it missed by {f(rule('S', 'steady', '2.8', 'LIF fitted'))} Hz, more than dividing the rate ({f(rule('S', 'steady', '2.8', 'divide the rate'))}). Our line that it would beat every such rule at every shunt <strong>{passed('L4')}</strong> at the largest shunt. It reaches the jump-start of this membrane only with a reset at {f(MS.lif.Vreset, 2)} mV, within {f(MS.lif.Vreset - MS.lif.bounds[0][2], 2)} mV of the lower end of its search ({f(MS.lif.bounds[0][2], 1)} mV) and far below any voltage the membrane visits; with the fit on that edge, all its squid scores, and line L4, depend on the search range we chose. The best shift here is {f(sh('S', 'steady', '0.7').implied_shift_per_gc_mV, 1)} to {f(sh('S', 'steady', '2.8').implied_shift_per_gc_mV, 1)} mV times g<sub>c</sub>, much larger than the mark or the mean voltage give.</Prose>

<H3>{"With a fluctuating drive"}</H3>

<Prose>Prescott and De Koninck’s condition was noise. We repeated every run with a fluctuating current added to the step: a random current with its own time constant of 5 ms [choice], scaled so that the voltage at rest would fluctuate by 2 mV or 4 mV root mean square (for the squid set {f(MS.noise4.sd_I, 2)} µA/cm² at 4 mV, for the interneuron {f(MW.noise4.sd_I, 3)}), on two random paths each, the same path for every shunt of one current. How such noise is described with its own time constant is in <a href={ito}>Itô Calculus &amp; Stochastic Differential Equations</a>.</Prose>

<Table caption="Best of each form with a fluctuating drive, 4 mV at rest, r.m.s. error in Hz, mean rate over two paths [ours; limits, not rules]"
  headings={['membrane and shunt', 'best shift (Hz)', 'best division of the current (Hz)', 'best division of the rate (Hz)']}
  rows={['S', 'W'].flatMap(m => KEYS.map(k => [`${m === 'S' ? 'squid set' : 'interneuron'}, ${k} × g_L, 4 mV`, `${f(form(m, 'noise4', k, 'shift'), 2)}${sh(m, 'noise4', k).forms.at_list_end.shift ? ' (best shift 0: ignoring)' : ''}`, f(form(m, 'noise4', k, 'divide_current'), 2), f(form(m, 'noise4', k, 'divide_rate'), 2)]))} />

<Prose>With 4 mV of fluctuation the squid set’s shunted curve is closer to a division of the rate than to any shift: {three(k => form('S', 'noise4', k, 'divide_rate'), 2)} Hz against {three(k => form('S', 'noise4', k, 'shift'), 2)} for the best shift. Our line that noise would move the squid set towards division <strong>{passed('L2')}</strong>. This points the same way as Prescott and De Koninck’s report, in a different model and with current noise where theirs was synaptic; it is not a test of their result. The interneuron stays a shift with noise ({three(k => form('W', 'noise4', k, 'shift'), 2)} Hz against {three(k => best('W', 'noise4', k), 2)} for the better division), and the I–V rule stays its best rule ({three(k => rule('W', 'noise4', k, 'the I-V rule'))} Hz). At 2 mV the squid set lies in between; every number is in the program output below.</Prose>

<H2>{"6. What the integrator keeps and what it loses"}</H2>

<Table caption="The leaky integrate-and-fire model against the two gated membranes [ours unless marked]"
  headings={['property', 'the integrator', 'the gated membranes', 'measured here']}
  rows={[
    ['integration with leak below threshold', 'kept: the same equation', 'the same equation plus gated currents', 'by construction'],
    ['rate against current, once fitted', 'kept for the curve it was fitted to', '—', `fit within ${f(Math.sqrt(MW.rate[0].reduce((s, r, i) => s + (r - MW.lif_rate_exact[0][i]) ** 2, 0) / MW.I.length), 2)} Hz r.m.s. (interneuron)`],
    ['a shift under a shunt', 'partly: its own shunted curves are closer to a shift than to a division, by a small margin', 'a shift under steady drive', `its own curves: shift ${three(k => sh('W', 'steady', k).lif_own_forms.shift[0])} Hz against division ${three(k => Math.min(sh('W', 'steady', k).lif_own_forms.divide_current[0], sh('W', 'steady', k).lif_own_forms.divide_rate[0]))} (interneuron fit)`],
    ['the size of a shunt’s effect', 'lost: its fitted leak is not the cell’s conductance', '—', `fitted g_L ${f(MW.lif.gL, 4)} mS/cm² against the model’s leak 0.1 and slope ${f(MW.g0_slope, 4)}`],
    ['spike shape, peak, undershoot', 'lost: no waveform', 'section 3.3', 'by construction'],
    ['charge per spike', 'lost', `${f(SQ.ratio, 1)} times the minimum (squid, 6.3 °C), ${f(WB.ratio, 2)} (interneuron)`, 'section 3.4'],
    ['threshold', 'one fixed voltage', 'depends on the stimulus', 'section 3.5'],
    ['refractoriness', 'one dead time t_ref', 'a recovery curve that depends on temperature', 'section 3.5'],
    ['a jump-start (class II)', `only with a reset at ${f(MS.lif.Vreset, 1)} mV`, 'squid set', 'section 5'],
    ['adaptation', 'an add-on: a second variable', 'not in these two models', 'below'],
  ]} />

<Prose>The decisive row for the engineer is the fourth. A fitted integrator reproduces the curve it was fitted to, but its leak is whatever made that fit work: {f(MW.lif.gL, 4)} mS/cm² for the interneuron, against the model’s leak of 0.1 and slope conductance of {f(MW.g0_slope, 4)}. Adding a real, measured conductance to that number mixes two different kinds of quantity. Our line that the fitted integrator would lose to the I–V rule on the interneuron at every shunt <strong>{passed('L5')}</strong>.</Prose>

<Prose><strong>Adaptation as an add-on.</strong> Many cortical cells slow down during a long step; the textbook’s figure of “Multiple firing patterns in cortical neurons” shows several kinds [source: <Src id="gerstner">Gerstner et al.</Src>, chapter 6.1]. The integrator gains it with one more variable, an adaptation current <M>{"I_{adapt}"}</M> (µA/cm²) that jumps by <M>{"\\Delta I_{adapt}"}</M> at every spike and decays with time constant <M>{"\\tau_{adapt}"}</M>:</Prose>

<Equation>{"C_m \\frac{dV}{dt} = -g_L(V - E_L) - I_{adapt} + I_{inj}"}</Equation>

<Equation>{"\\tau_{adapt}\\frac{dI_{adapt}}{dt} = -I_{adapt}"}</Equation>

<Prose>and at each spike <M>{"I_{adapt}"}</M> grows by <M>{"\\Delta I_{adapt}"}</M>.</Prose>

<Prose>The textbook’s adaptive exponential integrate-and-fire model writes the same idea as <M>{"\\tau_w\\,dw/dt = a(u - u_{rest}) - w + b\\,\\tau_w\\sum\\delta(t - t^{(f)})"}</M> [source: <Src id="gerstner">Gerstner et al.</Src>, chapter 6.1, eq. 6.4], with <em>w</em> fed back “with resistance R”; its <em>w</em> and <em>b</em> are our I<sub>adapt</sub> and ΔI<sub>adapt</sub> (with a voltage term a that we leave out). At a steady rate R the adaptation current settles near <M>{"\\Delta I_{adapt}\\,\\tau_{adapt}\\,R"}</M>, which is subtracted from the drive; when the interval is much longer than t<sub>ref</sub>, this divides the slope of the rate curve at high current from <M>{"1/(C_m(\\theta - V_{reset}))"}</M> to <M>{"1/(C_m(\\theta - V_{reset}) + \\Delta I_{adapt}\\tau_{adapt})"}</M>.</Prose>

<AdaptFigure />

<Prose>With ΔI<sub>adapt</sub> = {Dm.adapt_settings.jump} µA/cm² and τ<sub>adapt</sub> = {Dm.adapt_settings.tau} ms [choice], the example integrator at 2 µA/cm² settles at {f(adaptAt2, 1)} Hz instead of {f(plainAt2, 1)} Hz, and its intervals lengthen from the first spike on [ours]. Neither of our two gated membranes adapts; adaptation is shown on the integrator only.</Prose>

<H2>{"7. Is the simulation right?"}</H2>

<Prose>Four checks [ours]. <strong>The step.</strong> Halving dt from 0.01 to 0.005 ms, on every fourth current of the grid (a cut made to stay within the processor budget, before the runs), left every squid rate unchanged; for the interneuron, some rates moved by one spike in 3 s ({f(H.W.max_rate_change, 2)} Hz), which moved a rule’s error by up to {f(H.W.max_error_change, 3)} Hz and changed no ranking. Our line asked that no rule’s error change by 0.3 Hz or more; one changed by {f(H.W.max_error_change, 3)} Hz, so it <strong>{passed('L6')}</strong>. <strong>The exact case.</strong> Simulated step by step, the fitted integrators stay within {f(Math.max(J.lif_exact_gap.S, J.lif_exact_gap.W), 2)} Hz of the formula of section 2 (line {passed('L7')}). <strong>The 0/0 points</strong> of section 3.2 are handled by the limit. <strong>A library.</strong> SciPy’s <code>solve_ivp</code> with its own steps and error control gives the spike of section 3.3 a peak of {f(firing.library.ivp_peak, 2)} mV and {f(firing.library.ivp_q, 1)} nC/cm² of sodium, against our {f(firing.library.own_peak, 2)} mV and {f(firing.library.own_q, 1)} [ours, below]. <a href={workflows}>Brian2, Nengo &amp; Neural Simulation Workflows</a> builds simulations of an integrator and a network and checks them; its methods apply to the models here.</Prose>

<H2>{"8. What the engineer does differently"}</H2>

<Prose>To predict what an added conductance does to a firing cell, do not divide: the subthreshold factor was wrong by tens of hertz in both models. Measure the rate–current curve with and without it where you can; that is the experiment, and the only arm that is always right for its cell. Before choosing a rule, find out how the cell starts to fire: from near zero (class I) or with a jump (class II). For a class I cell, the steady current–voltage curve from a slow voltage-clamp ramp gave the best prediction in the one such model we ran. Do not add a measured conductance to a fitted integrator’s leak. And use the gated model when the question is about one channel, the spike’s shape or its cost; use the integrator for rates in large networks, with its parameters fitted for that purpose.</Prose>

<Table caption="Ways to predict how a shunt at rest changes a firing cell’s rate [ours; steady drive, shunts 0.7 to 2.8 × g_L, r.m.s. errors in Hz]"
  headings={['way of answering', 'what it needs', 'where it is enough', 'where it misleads']}
  rows={[
    ['ignore the shunt', 'nothing', 'never here', `wrong by ${span(['S', 'W'].flatMap(m => each(k => rule(m, 'steady', k, 'ignore the shunt'))))} Hz`],
    ['divide (current or rate)', 'f₀ and the slope conductance at rest', 'nowhere under steady drive; the squid set with 4 mV of noise is closer to a division', `wrong by ${span(['S', 'W'].flatMap(m => each(k => Math.min(rule(m, 'steady', k, 'divide the current'), rule(m, 'steady', k, 'divide the rate')))))} Hz at its better form`],
    ['subtract at the mark', 'f₀, the first firing current, the slope conductance', `the interneuron at the smallest shunt (${f(rule('W', 'steady', '0.7', 'subtract at the mark'))} Hz)`, `larger shunts and the squid set (${three(k => rule('S', 'steady', k, 'subtract at the mark'))} Hz)`],
    ['the I–V rule', 'f₀ and the steady I–V curve (a slow clamp ramp)', `the interneuron, the one class I model we ran: ${three(k => rule('W', 'steady', k, 'the I-V rule'))} Hz`, 'needs a knee: does not apply to the squid set'],
    ['LIF fitted', 'f₀, a fit', `the squid set at the two smaller shunts (${f(rule('S', 'steady', '0.7', 'LIF fitted'))}, ${f(rule('S', 'steady', '1.4', 'LIF fitted'))} Hz), with its fitted reset on the edge of its search, so these depend on the search range`, `the interneuron (${three(k => rule('W', 'steady', k, 'LIF fitted'))} Hz) and the largest squid shunt`],
    ['try it', 'the cell and the shunt', 'always, for that cell and shunt', 'one shunt per trial; it does not say why'],
  ]} />

<H2>{"9. Where the description stops"}</H2>

<Prose>One compartment: the shunt, the input and the spike are at one place. Holt and Koch also treat shunts far from the cell body, where the answer can differ; spread along a dendrite is the subject of <a href={cable}>Cable Theory and Multicompartment Neuron Models</a>, and how a spike travels along a fibre, including why short internodes conduct slowly, of <a href={conduction}>Action Potential Propagation and Myelinated Axon Conduction</a>. Two models only, from two preparations, each at one temperature; the class I result rests on one model. Current noise, not the synaptic conductance noise of Prescott and De Koninck. No calcium, A-type or other currents. A shunt at rest only: a hyperpolarizing opening is untested. Spikes counted by crossing −20 mV [choice], each current applied as a step from rest; a slow ramp was not measured.</Prose>

<H2>{"10. The answer"}</H2>

<Prose>Will opening a shunt halve a firing cell’s rate? Not in our two models under a steady drive. It shifts the rate–current curve: the best shift missed by {span(['S', 'W'].flatMap(m => each(k => form(m, 'steady', k, 'shift'))))} Hz, the best division by {span(['S', 'W'].flatMap(m => each(k => best(m, 'steady', k))))} Hz; dividing as below threshold was wrong by {span(['S', 'W'].flatMap(m => each(k => Math.min(rule(m, 'steady', k, 'divide the current'), rule(m, 'steady', k, 'divide the rate')))))} Hz and ignoring the shunt by {span(['S', 'W'].flatMap(m => each(k => rule(m, 'steady', k, 'ignore the shunt'))))} Hz. How large the shift is depends on how the cell starts to fire. In the interneuron model, the one class I model we ran, reading it off the knee of the steady current–voltage curve was best ({three(k => rule('W', 'steady', k, 'the I-V rule'))} Hz). In the squid set, which jumps into firing, none of the five simple rules (ignore the shunt, the two divisions, subtract at the mark, subtract at the mean voltage) came within {three(k => bestTold(k))} Hz, and a fitted integrator, whose reset sat on the edge of its search, did best only at the two smaller shunts. With 4 mV of current noise the squid set’s change became closer to a division. What makes a membrane fire is sodium’s gates opening with voltage and two slower brakes: sodium inactivation and potassium activation. The integrator keeps the integration and, once fitted, the rate curve; it loses the spike, its cost ({f(SQ.ratio, 1)} times the capacitive minimum in the squid set), a stimulus-dependent threshold, the time course of refractoriness, and the meaning of its leak.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python and NumPy on one processor thread; SciPy is used for one fit and the library route. <code>hhlib.py</code> holds the two membranes and the integrator. <code>demos.py</code> makes the figures of sections 3 and 4 and the adaptation run. <code>finals.py</code> is the experiment of section 5, in twelve parts; <code>judge.py</code> reads their results, scores every rule and form and judges the seven lines written down before the runs. The README lists every file; data-provenance.md says where each number comes from.</Prose>

<Program file="hhlib.py" />
<Program file="demos.py" />
<Program file="demos.stdout.txt" language="text" />
<Program file="finals.py" />
<Program file="finals-S-steady.stdout.txt" language="text" />
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />

<Prose>The lines, as judged: L1 (a shift beats division by half, steady) {passed('L1')}; L2 (noise moves the squid set towards division) {passed('L2')}; L3 (the I–V rule, interneuron) {passed('L3')}; L4 (the fitted integrator, squid set) {passed('L4')}; L5 (the fitted integrator loses on the interneuron) {passed('L5')}; L6 (half step) {passed('L6')}; L7 (simulation against the exact formula) {passed('L7')}.</Prose>

<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<Prose>The library chooses its own steps and controls its error; it took {firing.library.ivp_calls} calls of the right-hand side for one spike, one cell at a time, where our program steps hundreds of cells together.</Prose>

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 25 processor minutes for the final runs and the figures, with a stop to ask at 20. After timing the first part we cut the step check to every fourth current; later we cut the second-pulse and threshold searches in the figures program to fewer sizes and lengths. The twelve final parts used {f(cpuF, 1)} processor minutes and the figures program {f(cpuD, 1)}: {f(cpuF + cpuD, 1)} in all, past the mark of 20 at which we should have stopped to ask, because the figures program took twice our estimate. Checking the practice answers took a few more minutes. The design pilots used the shunts 0.5, 1 and 2 times the leak and other current grids; their numbers are not printed. The integrator’s search range for V<sub>reset</sub> was widened before the final runs, because a pilot fit for the squid set sat at the edge of the earlier range.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Each answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Three injections, predicted then simulated"}</H3>
<Prose>Give the squid set at 6.3 °C steady currents of 1, 4 and 10 µA/cm² for 200 ms, each as a step from rest. Predict for each: nothing, one spike and then quiet, or repeated firing. Then run <code>hhlib.Membrane</code> and count. Explain the middle case.</Prose>
<details><summary>Hint</summary><Prose>Section 3.5 gives the current that makes one spike when it lasts long, and section 4 the current that makes the membrane fire again and again.</Prose></details>
<details><summary>Solution</summary><Prose>1 µA/cm²: no spike (below the long-pulse threshold). 4 µA/cm²: one spike, at 3.45 ms, then quiet. 10 µA/cm²: repeated firing, 14 spikes in 200 ms. The middle case lies above the current that makes one spike when held, but below the current at which the membrane keeps firing: after the first spike, h stays partly shut and n partly open, the membrane settles at a raised voltage, and the gates never return far enough for a second runaway.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. An integrator by hand"}</H3>
<Prose>C<sub>m</sub> 1 µF/cm², g<sub>L</sub> 0.1 mS/cm², E<sub>L</sub> −65 mV, θ −50 mV, V<sub>reset</sub> −70 mV, t<sub>ref</sub> 2 ms. Find the rheobase and the rate at 3 µA/cm². Then open a shunt of 0.1 mS/cm² at −65 mV: what is the rate at 3 µA/cm² now, and what current gives back the old rate? Is the change a shift, a division, or neither exactly?</Prose>
<details><summary>Hint</summary><Prose>Use section 2’s formula with V<sub>∞</sub> = E<sub>L</sub> + I/g; with the shunt, g becomes g<sub>L</sub> + g<sub>c</sub>. For the last part, compare the extra current needed at the rheobase and at the old rate.</Prose></details>
<details><summary>Solution</summary><Prose>Rheobase 0.1 × 15 = 1.50 µA/cm². At 3 µA/cm², V<sub>∞</sub> = −35 mV and ISI = 2 + 10 ln(35/15) = 10.47 ms: 95.48 Hz. With the shunt, g = 0.2 mS/cm² and V<sub>∞</sub> = −50 mV: it never passes θ, so the rate is 0; the rheobase has doubled to 3.00. The old 95.48 Hz comes back at 3.900 µA/cm². The extra current is 1.50 at the rheobase and 0.90 at 95 Hz: mostly a shift, but not a constant one, so neither form is exact; it is much nearer a shift than a division, which would never silence the cell.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A gate at its 0/0 point"}</H3>
<Prose>The squid set at 6.3 °C has <M>{"\\alpha_n = 0.01\\,(V + 55)/(1 - e^{-(V+55)/10})"}</M> and <M>{"\\beta_n = 0.125\\,e^{-(V+65)/80}"}</M> (ms⁻¹). Find, by hand, <M>{"n_\\infty"}</M> and <M>{"\\tau_n"}</M> at V = −55 mV, exactly where <M>{"\\alpha_n"}</M> divides zero by zero. Then check with <code>hhlib.Squid().rates</code>.</Prose>
<details><summary>Hint</summary><Prose>Expand <M>{"1 - e^{-x/k}"}</M> for small x to find what <M>{"\\alpha_n"}</M> tends to.</Prose></details>
<details><summary>Solution</summary><Prose>Since <M>{"1 - e^{-x/k} \\approx x/k"}</M> for small x, <M>{"x/(1 - e^{-x/k}) \\to k"}</M>, so <M>{"\\alpha_n"}</M> = 0.01 × 10 = 0.1 ms⁻¹. <M>{"\\beta_n"}</M> = 0.125 × e<sup>−10/80</sup> = 0.1103 ms⁻¹. So <M>{"n_\\infty"}</M> = 0.1/0.2103 = 0.4755 and <M>{"\\tau_n"}</M> = 1/0.2103 = 4.755 ms. The program gives the same, because it switches to the limit near x = 0; a program that evaluates the formula as written would return nan there.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Colder"}</H3>
<Prose>Cool the squid set to 0 °C. By what factor do all gate rates change? Predict from section 3.4’s numbers at 6.3 and 18 °C whether the sodium charge of one spike, as a multiple of the capacitive minimum, rises or falls. Then run it with a half-millisecond pulse of 1.2 times the threshold and give the number.</Prose>
<details><summary>Hint</summary><Prose>The gate-rate factor is 3 to the power (temperature in °C − 6.3)/10. Warming made the brakes act sooner after sodium opens.</Prose></details>
<details><summary>Solution</summary><Prose>3<sup>−0.63</sup> = 0.50: every rate halves. Warming lowered the multiple, so cooling should raise it: the slower h and n gates let sodium and potassium overlap for longer. The run gives a peak of 40.41 mV and 2777 nC/cm² of sodium: 26.35 times the capacitive minimum, about twice the multiple at 6.3 °C.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Which model for which question?"}</H3>
<Prose>For each, say which model you would use and why, with this page’s results: (a) a drug that slows sodium inactivation; (b) ten thousand cells firing at mean rates in a network; (c) the energy budget of a fibre; (d) predicting a shunt’s effect on the rate of a membrane that jumps into firing.</Prose>
<details><summary>Hint</summary><Prose>Look at the table of section 6: which rows does the question touch?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The gated model: the drug acts on h, which the integrator does not have. (b) The integrator, fitted to the cells’ rate curves: cheap and enough for rates. (c) The gated model: the charge per spike is not in the integrator, and it differs tenfold between the two models here (section 3.4), so the right parameters for that fibre matter. (d) Measure it, or use a gated model fitted to that cell: on the squid set none of the five simple rules did well, and the fitted integrator, its reset on the edge of its search, failed at the largest shunt (section 5).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Does the adaptation current add up?"}</H3>
<Prose>Section 6 says the adapting example integrator settles at {f(adaptAt2, 1)} Hz at 2 µA/cm², with ΔI<sub>adapt</sub> {Dm.adapt_settings.jump} µA/cm² and τ<sub>adapt</sub> {Dm.adapt_settings.tau} ms. Estimate the mean adaptation current at that rate, subtract it from the drive, and use section 2’s formula for the plain integrator at the current that is left. How close do you come?</Prose>
<details><summary>Hint</summary><Prose>Each spike adds ΔI<sub>adapt</sub>, which decays with τ<sub>adapt</sub>: its average contribution is ΔI<sub>adapt</sub> × τ<sub>adapt</sub> per spike, times the number of spikes per second. Mind the units of τ<sub>adapt</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>Mean adaptation current 0.1 × 0.1 s × 59 per s = 0.590 µA/cm²; the current left is 1.410 µA/cm². The plain formula there gives V<sub>∞</sub> = −36.8 mV and 58.20 Hz, within about 1 Hz of the simulated 59.0. The estimate treats the adaptation current as constant; it ripples around its mean between spikes.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch2.S2.html"><em>Neuronal Dynamics</em>, chapter 2.2</a>: the Hodgkin-Huxley model, its gates and its rate curve, free online; chapter 1.3 has the integrator and chapter 6.1 adaptation.</li>
<li>The Brian 2 documentation’s <a href="https://brian2.readthedocs.io/en/stable/examples/frompapers.Wang_Buszaki_1996.html">Wang and Buzsáki example</a>: the interneuron model of this page as runnable simulator code.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except where an entry gives 29 December 2026.</Prose>
<ul>
<li id="ref-gerstner">Gerstner and colleagues, <em>Neuronal Dynamics</em>, online chapters <a href="https://neuronaldynamics.epfl.ch/online/Ch1.S3.html">1.3</a>, <a href="https://neuronaldynamics.epfl.ch/online/Ch2.S2.html">2.2</a> and <a href="https://neuronaldynamics.epfl.ch/online/Ch6.S1.html">6.1</a>: the integrator and its reset, the gating equations, “type II”, the table of cortical parameters, adaptive integrate-and-fire.</li>
<li id="ref-neurodynex">Neuronal Dynamics exercises, <a href="https://neuronaldynamics-exercises.readthedocs.io/en/latest/_modules/neurodynex3/hodgkin_huxley/HH.html">neurodynex3 hodgkin_huxley code</a>: the squid set with voltage measured from rest.</li>
<li id="ref-bertram">Bertram, <a href="https://www.math.fsu.edu/~bertram/notes/HH_model.pdf">course notes on the Hodgkin-Huxley model</a> (Florida State University, 2023): the squid rate functions with rest at −65 mV; Q<sub>10</sub> ≈ 3 for the rates, 1.2 to 1.5 for conductances.</li>
<li id="ref-brian">Brian 2 documentation, <a href="https://brian2.readthedocs.io/en/stable/examples/frompapers.Wang_Buszaki_1996.html">example after Wang and Buzsáki (1996)</a>: the interneuron model as simulator code, and the <code>exprel</code> function.</li>
<li id="ref-wb">Wang and Buzsáki (1996), <em>Gamma oscillation by synaptic inhibition in a hippocampal interneuronal network model</em>, Journal of Neuroscience 16:6402–6413, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6578902/">full text on PMC</a>. Read 29 December 2026, Materials and Methods: C<sub>m</sub> 1 µF/cm², g<sub>L</sub> 0.1, ḡ<sub>Na</sub> 35 and ḡ<sub>K</sub> 9 mS/cm², E<sub>L</sub> −65, E<sub>Na</sub> 55 and E<sub>K</sub> −90 mV, m instantaneous, h and n kinetics multiplied by 5: every value this page uses.</li>
<li id="ref-holt">Holt and Koch (1997), <a href="https://doi.org/10.1162/neco.1997.9.5.1001">Shunting inhibition does not have a divisive effect on firing rates</a>, <em>Neural Computation</em> 9:1001–1013. Abstract only, from the Caltech repository; the full text was not available to us (not on PMC, and the publisher’s copy is by subscription), so it would have let us check the models and conditions behind the abstract’s sentences.</li>
<li id="ref-prescott">Prescott and De Koninck (2003), <a href="https://doi.org/10.1073/pnas.0337591100">Gain control of firing rate by shunting inhibition: roles of synaptic noise and dendritic saturation</a>, <em>PNAS</em> 100:2076–2081. Abstract, read again on 29 December 2026 in the <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC149961/">full text on PMC</a>, which agrees: shunting alone fails to divide the rate, noise is needed, and dendritic saturation strengthens the division.</li>
<li id="ref-sengupta">Sengupta, Stemmler, Laughlin and Niven (2010), <a href="https://doi.org/10.1371/journal.pcbi.1000840">Action potential energy efficiency varies among neuron types in vertebrates and invertebrates</a>, <em>PLoS Computational Biology</em> 6:e1000840. Read again on 29 December 2026 in the <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2895638/">full text on PMC</a>: the squid model at 6.3 °C, 1098 nC/cm², 11.2 times the capacitive load, 9 %; at 18 °C, 331 nC/cm², 3.85 times the capacitive load of 86 nC/cm²; their protocol, the sodium load over one period of firing under a constant current (the currents per model are in a supplementary table we did not read; 20 µA/cm² was the current of their optimisation runs).</li>
<li id="ref-hh">Hodgkin and Huxley (1952), <em>A quantitative description of membrane current and its application to conduction and excitation in nerve</em>, Journal of Physiology 117:500–544, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1392413/">scanned on PMC</a>. Read 29 December 2026 on the page images of pages 519 and 540–544: the rate functions, with voltage from rest and depolarization negative, “appropriate to a temperature of 6.3° C” and scaled with a Q<sub>10</sub> of 3; the authors’ remark that agreement is not evidence for the mechanism. The model’s numbers on this page still come from the code and notes above.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write the leaky integrate-and-fire model with its threshold, reset and refractory period, compute its rheobase and its rate for a steady current, and say why a shunt shifts its rate curve. You can describe the Hodgkin-Huxley membrane: what the m, h and n gates do, how their steady shares and time constants depend on voltage, how one spike rises, peaks, falls and undershoots, why it costs more sodium than the capacitance demands ({f(SQ.ratio, 1)} times in the squid set at 6.3 °C, {f(WB.ratio, 2)} in the interneuron model), why threshold depends on the stimulus and refractoriness on temperature, and where a program can divide zero by zero.</Prose>
<Prose>And you can say what a shunt does to a firing cell in our two models: a shift under steady drive, with division wrong by {span(['S', 'W'].flatMap(m => each(k => Math.min(rule(m, 'steady', k, 'divide the current'), rule(m, 'steady', k, 'divide the rate')))))} Hz; the I–V rule best in the one class I model ({three(k => rule('W', 'steady', k, 'the I-V rule'))} Hz); nothing simple good enough for the squid set, where the fitted integrator (its reset on the edge of its search) was best only at the two smaller shunts; closer to a division with 4 mV of noise in the squid set.</Prose>
<Prose>Next: <a href={workflows}>Brian2, Nengo &amp; Neural Simulation Workflows</a> for building and trusting such simulations; <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> for inputs and shunts away from the cell body; <a href={conduction}>Action Potential Propagation and Myelinated Axon Conduction</a> for the spike travelling along a fibre; <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> for irregular firing as data; <a href={clamp}>Intracellular Electrophysiology</a> for measuring a rate curve and a steady I–V curve; <a href={systems}>Signals and Systems for Neuroengineering</a> for the membrane below threshold as a filter; and <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a> and <a href={dynamics}>Dynamical Systems Theory &amp; Chaos</a> for the mathematics underneath.</Prose>
</section>
</div>,
};

export default lessonDefinition;
