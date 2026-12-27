import { Prose, H2, H3 } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { BitsFigure, BoundaryFigure, CoreFigure, DatapathFigure, ExperimentFigure, GridFigure, LayerFigure, LeakFigure, LoopFigure, MachinesFigure, NeuronKindsFigure, OdinFigure, RatiosFigure, StepFigure, TraceFigure, UpdateFigure, VanFigure, leakTraces } from '../../components/lesson-labs/neuromorph-reading-flow/NmFigures.jsx';
import { LayerLab, LearningLab, OdinLab, PrecisionLab } from '../../components/lesson-labs/neuromorph-reading-flow/NmLabs.jsx';
import { Table } from '../../components/lesson-labs/neuromorph-reading-flow/NmShared.jsx';
import { nm } from '../neuromorph-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuromorph/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const snnLesson = topic('spiking-neural-networks-snns'), units = topic('physical-units-and-circuit-foundations-for-neural-engineering'), sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'), glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'), signalling = topic('neurons-synapses-neural-signaling'), hebb = topic('hebbian-learning-synaptic-plasticity'), backprop = topic('backpropagation-automatic-differentiation'), conditioning = topic('conditioning-stability-numerical-analysis'), workflows = topic('brian2-nengo-neural-simulation-workflows'), bio = topic('biologically-plausible-learning-rules-feedback-alignment-equilibrium-propagation'), interfaces = topic('neuromorphic-neural-interfaces-event-processing-and-deployment-tradeoffs'), embedded = topic('embedded-processing-fpga-pipelines-and-real-time-neural-firmware'), telemetry = topic('wireless-neural-telemetry-power-budgets-and-thermal-constraints'), amplifiers = topic('biopotential-amplifiers-analog-front-ends-and-adc-design'), logistic = topic('linear-logistic-regression');

/* Every number is read from neuromorph-results.js (the saved runs) and rounded once, here. */
const minus = s => String(s).replace(/-/g, '−');
const f = (v, d = 3) => minus(Number(v).toFixed(d));
const sg = (v, d = 3) => (v >= 0 ? '+' : '') + f(v, d);
const J = nm.judge, S = J.summary, D = J.diff, Ln = J.lines, EN = nm.energy, CH = nm.chosen;
const mean = k => f(S[k].mean);
const offd = k => dif(`offchip - ${k}`);
const dif = k => `${sg(D[k].mean)} (95 % t interval ${sg(D[k].lo)} to ${sg(D[k].hi)})`;
const settled = k => (D[k].lo * D[k].hi > 0 ? 'settled' : 'not settled');
const passed = k => (Ln[k] === true ? 'passed' : 'failed');
const lo = k => f(Math.min(...S[k].values)), hi = k => f(Math.max(...S[k].values));
const O = EN.odin, K = EN.kws, KR = EN.kws_ratios, TR = EN.trial_odin, B32 = EN.bills['32'], B8 = EN.bills['8'];
const pct = (v, d = 0) => `${f(100 * v, d)} %`;
const allL5 = nm.widths.every(b => Ln["L5'"][String(b)]);
const leak = leakTraces();
const oc = CH.onchip;
const odinOp = (fm, r) => O.find(o => o.f_mhz === fm && Math.abs(o.rate - r) < 1);
const busy = odinOp(75, 37.5e6), slow = odinOp(1.3, 650e3), worst = odinOp(75, 650e3);

const lessonDefinition = {
  title: 'Neuromorphic Computing',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nm-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Spiking Neural Networks (SNNs) (the network this page puts on a chip, and its training), Physical Units and Circuit Foundations for Neural Engineering (power, energy and charge) and Linear & Logistic Regression (the readout rule and the hand-made rival), with Python and NumPy for the programs. Sampling, Aliasing and Quantization in Neural Recordings is linked for the rounding error of a step.">Learn what a neuromorphic chip is built from and what it costs to run: a core that handles spikes as addresses, the three bills of a chip's energy (being switched on, updating every cell every step, and each synaptic operation), when sparse activity actually saves work, what fixed-point weights and integer voltages do to a trained network, how a chip can keep learning with few-bit weights, and how to read an efficiency claim by its boundary.</LessonIntro>

<Prose opening="route">For a first pass, read the opening, sections 1 to 5, section 8, section 9 and the answer; section 6 (integer voltages) and section 7 (training for the chip) add the mechanism behind the precision results.</Prose>

<Prose>The page <a href={snnLesson}>Spiking Neural Networks (SNNs)</a> trained a network of 16 inputs, 32 leaky integrate-and-fire cells and two readout cells, in 32-bit floating point on a laptop, to tell apart two classes of spike patterns that differ only in which spikes arrive together. It left two promises: that the network's work is a sparse handful of additions, and that whether this saves energy “depends on hardware”. This page puts that network on a chip in a battery-powered sensor and asks three questions. <strong>Does it use less energy than an ordinary processor? Does it still answer correctly when its weights become 8-, 4- or 3-bit integers and its voltages become integers? Can it keep learning on the chip, where weights are few-bit and a learning rule sees only what reaches the synapse?</strong></Prose>

<Prose><strong>No chip was run, and nothing on this page is a claim about a patient or a device's safety.</strong> Every number carries one of three marks: <strong>[source]</strong> read in a document, with its conditions; <strong>[choice]</strong> picked by us; <strong>[ours]</strong> our own simulation of a fixed-point network, or our arithmetic on published constants, said each time. The task is made up.</Prose>

<Prose><strong>In brief.</strong> A chip's energy is three bills, and spikes pay only one of them. On an ODIN-like core alone (ODIN's measured constants at 0.55 V and 24 °C), with the network priced at ODIN's 3-bit synapse width and 8.43 pJ per operation, run in real time on one 100 ms trial with its clock at 1.3 MHz, no input, output or host counted and the cells' per-step leak events not costed, the network's {f(TR['3 bits'].sops, 0)} synaptic operations would cost {f(TR['3 bits'].dynamic_nJ, 2)} nJ against {f(TR['3 bits'].leak_realtime_uJ, 2)} µJ of leakage: <strong>the operations are {pct(TR['3 bits'].sop_share_realtime, 1)} of the bill</strong> [ours, arithmetic on ODIN's measured constants]. Sparsity saves the synaptic bill, but under our cost model, by its assumption that both make the same memory accesses, a conventional processor that skips zero inputs saves exactly as much. Rounding the trained weights to 8 bits cost nothing (chip {mean('chip B_V 6|8')} against {mean('float')} in floating point, ten worlds); below 5 bits how one rounds mattered more than the number of bits. <strong>The simple rival won at every width:</strong> the coincidence table of the spiking-network page, its weights rounded the same way, averaged {mean('table|2')} even at 2 bits, settled ahead of the best chip arm at every width from 8 bits down to 2. On the chip, rounding each learning update to the nearest weight step stalled at small step sizes while stochastic rounding learned; given each its own step size (and largest weight, as searched), the two were level. Learning off the chip and downloading the weights beat both, by about 1 point at 8 bits, settled.</Prose>

<VanFigure />

<Prose>The page uses one picture, <strong>the milkman's electric van</strong> [every number in it is a choice]. A dairy can run <strong>the full round</strong>: stop at every house every morning, whether or not milk is wanted. That is a clocked pass, every weight in every step. Or it can drive only to houses that left <strong>a note in a bottle</strong>: an event. But each note has to be looked up in <strong>the order book</strong> in the cab, and looking up costs more than handing over a bottle: that is the memory read of a weight and of a cell's state. Every house has <strong>a cool box</strong> that is topped up each morning whatever happens: the update every cell needs every step. And the van's <strong>battery</strong> runs down while it is switched on, heater, lights and fridge unit, even parked: static power. On a quiet morning with three notes the round is mostly the fridge unit. The order book records <strong>whole pints only</strong>, which is section 5's fixed-point weight. Where the van stops: it does not add, fire or learn; section 2 leaves it for the circuit.</Prose>

<H2>{"1. What the brain does that a laptop does not"}</H2>

<Prose>“Neuromorphic” claims to borrow from the brain, so the borrowings come first. A brain runs on about 15 to 20 W (the figure and its sources are in <a href={glia}>Neural Cell Biology</a>). Three things in how it computes differ from a laptop. <strong>Memory sits where it is used:</strong> a synapse stores its weight beside the cell that uses it. <strong>Cells talk in sparse, all-or-none events</strong>, the spikes of <a href={signalling}>Neurons, Synapses & Neural Signaling</a>. <strong>Learning uses what reaches each synapse</strong>: the rules of <a href={hebb}>Hebbian Learning & Synaptic Plasticity</a>. A review of the field names the first two as its “paradigm shifts”: processing and memory “tightly co-located”, and sparse event-driven processing in which “time represents itself” [source: Frenkel, Bol and Indiveri 2023]. The word itself was coined by Carver Mead for transistors run below threshold, whose currents mimic the dynamics of ion channels [source: the same review's account].</Prose>

<MachinesFigure />

<Prose>The drawing sets the two machines side by side. In the conventional one, at the top, the processor and the memory are separate and joined by a bus; a clock drives every step; every weight has to cross the bus to be used. In the neuromorphic layout, below, each cell has its synapse memory under it, and spikes move between cells as events. One caution, said once: a neuromorphic chip copies these organising principles, not the biology. It is not a detailed simulation of a brain, and the cells on it are the simple integrate-and-fire cells of the spiking-network page.</Prose>

<H2>{"2. Inside a neuromorphic core"}</H2>

<Prose>Every energy and precision question below is about one part of a real machine, so here is the machine. The drawing follows ODIN, a small digital chip whose designers published its circuit and its measurements: 256 cells, 64k synapses of 4 bits each (a 3-bit weight and one bit that switches learning on or off), in a 28 nm process [source: Frenkel and colleagues 2019].</Prose>

<CoreFigure />

<Prose>Read it from the top. An <strong>input event</strong> is just the address of the cell that spiked; nothing else travels (this is called address-event representation). The <strong>scheduler</strong> queues events. The <strong>synapse memory</strong> holds one row of weights for each source cell, and the arriving address selects a row. The <strong>update logic</strong> then works through the targets in that row: for each, it reads the target's state from the state memory beside it, adds the weight, compares the result with the threshold and writes the state back. A cell that crosses its threshold sends its own address out as an <strong>output event</strong>, to a router and other cores. The same circuit serves all 256 cells one after another, which is called time multiplexing.</Prose>

<TraceFigure />

<Prose>The stages of one event, traced: address 3 arrives; row 3 of the weights is read; each of the three targets has its state read, the weight added, the threshold checked and the state written; target 1 crossed and leaves as an event. Count the memory accesses at the bottom: one row read, three state reads, three state writes. A source that stays silent costs nothing here. The review states the trade of this design: time multiplexing shrinks the area by one to three orders of magnitude, and its penalty is in memory accesses to the shared state, while circuits built fully in parallel pay instead in leakage [source: Frenkel, Bol and Indiveri 2023].</Prose>

<StepFigure />

<Prose>Events are not the whole story. The cells leak, and a digital chip applies the leak once per time step to every cell, whether or not anything arrived: in the drawing, the grey blocks at the end of each step. Between steps, the cores wait for each other at a barrier. Measurements of Intel's Loihi chip list “core barrier sync” among the sources of its power [source: Blouw and colleagues 2019]. So synaptic work follows the events, but cell updates follow the clock.</Prose>

<NeuronKindsFigure />

<Prose>The other way to build a cell is analog, at the top of the drawing: a capacitor holds the voltage, a transistor lets the leak current out, a comparator fires at the threshold. Physics does the sum, in parallel and at very low energy per event. The price is that copies made on one chip differ slightly: in the drawing, eight copies with eight thresholds. We call this <strong>device spread</strong>; the review lists noise, “mismatch” and sensitivity to supply voltage and temperature as what analog designs must live with [source]. The digital cell below computes with integers, and every copy computes the same numbers. The rest of this page is about digital chips, because their numbers can be simulated exactly on a laptop.</Prose>

<H2>{"3. Three bills: the energy of a chip"}</H2>

<Prose>Energy is power multiplied by time, and power is what a chip draws per second (<a href={units}>Physical Units and Circuit Foundations</a>). ODIN's designers measured how their chip's power splits into three parts, at 0.55 V and 24 °C [source: Frenkel and colleagues 2019, eq. 2]:</Prose>

<Equation>{'P = P_{\\mathrm{leak}} + P_{\\mathrm{idle}}\\, f_{\\mathrm{clk}} + E_{\\mathrm{SOP}}\\, r_{\\mathrm{SOP}}'}</Equation>

<Prose>Here P<sub>leak</sub> = 27.3 µW is leakage, drawn whenever the chip is powered; P<sub>idle</sub> = 1.78 µW per MHz is the cost of running the clock with nothing to do, multiplied by the clock frequency f<sub>clk</sub>; and E<sub>SOP</sub> = 8.43 pJ is the energy of one <strong>synaptic operation</strong> (SOP: one weight added into one target, reading and writing the target's state included), multiplied by the rate r<sub>SOP</sub> of operations per second [source, Fig. 8b, checked on the page image]. One operation takes two clock cycles, so r<sub>SOP</sub> can be at most f<sub>clk</sub>/2.</Prose>

<Prose>Dividing by the rate gives the energy per operation that the whole chip spends, its <strong>global</strong> energy per operation, against the <strong>incremental</strong> 8.43 pJ that each extra operation adds [the two definitions are the paper's]:</Prose>

<Equation>{'E_{\\mathrm{tot,SOP}} = \\frac{P}{r_{\\mathrm{SOP}}} = E_{\\mathrm{SOP}} + \\frac{P_{\\mathrm{leak}} + P_{\\mathrm{idle}}\\, f_{\\mathrm{clk}}}{r_{\\mathrm{SOP}}}'}</Equation>

<Prose>The second term is the static power shared out over the operations of one second: it is small only when the chip is busy. Check it on the paper's two measured points. At 75 MHz and 37.5 million operations per second the formula gives {f(busy.power_uW, 1)} µW and {f(busy.global_pJ, 2)} pJ per operation; the paper measured 477 µW and 12.7 pJ. At 1.3 MHz and 650 thousand operations per second, the pace of all 256 cells firing ten times a second, it gives {f(slow.power_uW, 2)} µW and {f(slow.global_pJ, 2)} pJ, of which leakage is {pct(slow.leak_share)}; the paper measured 35 µW and 54 pJ [ours, arithmetic; source for the measured values].</Prose>

<OdinFigure />

<Prose>Each bar splits one operating point's energy per operation into the operation itself (amber), the clock (blue) and leakage (red). Busy, the operation dominates; at a biological pace, leakage does; with a fast clock and little to do, the clock does: {f(worst.global_pJ, 0)} pJ per operation at 75 MHz and 650 thousand operations per second [ours, arithmetic]. The same chip doing the same operations costs anything from {f(busy.global_pJ, 1)} to {f(worst.global_pJ, 0)} pJ per operation. The lab asks why.</Prose>

<Prose>Why does the same chip cost 13 or 256 pJ per synaptic operation? Move the rate and the clock and watch which bill grows.</Prose>

<OdinLab />

<Prose>Now the network of the spiking-network page. One trial, 100 ms, brings 32 input spikes to 32 cells each, and the hidden cells' spikes reach the two readout cells. ODIN's synapses hold 3-bit weights, so we price the network as rounded to 3 bits and run on the chip model of section 6 (accuracy {mean('chip B_V 6|3')}, against {mean('float')} in floating point), which fires {f(TR['3 bits'].hidden_spikes_per_cell, 2)} hidden spikes per cell per trial: {f(TR['3 bits'].sops, 0)} synaptic operations, {f(TR['3 bits'].dynamic_nJ, 2)} nJ at 8.43 pJ each. Run in real time, the chip is on for the whole 100 ms: leakage costs {f(TR['3 bits'].leak_realtime_uJ, 2)} µJ and a 1.3 MHz clock {f(TR['3 bits'].clock_realtime_uJ, 3)} µJ, so the operations are {pct(TR['3 bits'].sop_share_realtime, 1)} of the bill. Run as fast as the chip can (75 MHz, one operation every two cycles) and switched off afterwards, the trial takes {f(TR['3 bits'].accelerated_us, 1)} µs and {f(TR['3 bits'].accelerated_total_nJ, 1)} nJ in all [ours, arithmetic]. The conditions stand with every one of these figures: ODIN's constants at 0.55 V and 24 °C; the core alone, no input, output or host; the network assumed to fit one core; the per-step leak events of the cells not costed, because the paper gives no separate figure for them; and 8.43 pJ as measured on ODIN's 3-bit synapses. ODIN never ran this network.</Prose>

<Prose>The lesson of the three bills: <strong>a chip that is switched on and waiting pays more than its spikes do</strong>. Static power is set by the chip and the time it is on; the synaptic bill is the one activity controls. When does sparse activity reduce that one?</Prose>

<H2>{"4. When sparse activity actually reduces work"}</H2>

<LayerFigure />

<Prose>The drawing shows one layer for one time step, three ways. Eight inputs, two of which spiked, each connected to six targets. A <strong>dense clocked</strong> pass reads and multiplies all 48 weights, because a zero input is multiplied like any other. A <strong>zero-skipping</strong> processor, still clocked, checks each input and reads only the 12 weights of the two that spiked. An <strong>event-driven</strong> core never sees the silent inputs: two events arrive and their 12 weights are read; for each target it also reads and writes the state, as in section 2. In all three, every target is updated once for the step.</Prose>

<Prose>To price these we need a cost for each operation. We use one stated table, a model, not a measurement of any chip [source: figures for a 45 nm process from Horowitz, as quoted by Lemaire and colleagues 2022, who also used them for an analytical estimate of spiking networks]: a 32-bit integer addition 0.1 pJ, a multiplication 3.1 pJ, one access to an 8 kB on-chip memory 10 pJ (a 1 MB memory, 100 pJ). The ratios that matter are in the same source chain: an 8-bit fixed-point addition costs 3.3 times less than a 32-bit one, an 8-bit multiplication 15.5 times less [source: Sze and colleagues 2017, quoting Horowitz]. The memory access is a hundred times the addition. With e<sub>add</sub>, e<sub>mul</sub>, e<sub>mac</sub> = e<sub>add</sub> + e<sub>mul</sub> and e<sub>rd</sub> for the table's entries, k<sub>fan</sub> targets per input and a share r<sub>in</sub> of inputs spiking, the synaptic work of one step for 16 inputs is</Prose>

<Equation>{'E_{\\mathrm{dense}} = 16\\,k_{\\mathrm{fan}}\\,(e_{\\mathrm{mac}} + e_{\\mathrm{rd}})'}</Equation>

<Equation>{'E_{\\mathrm{event}} = r_{\\mathrm{in}}\\,16\\,k_{\\mathrm{fan}}\\,(e_{\\mathrm{add}} + 3\\,e_{\\mathrm{rd}})'}</Equation>

<Prose>The event-driven term counts three memory accesses per target (the weight, the state read, the state write) and an addition; the dense term one access and a multiply-add. Events are cheaper when r<sub>in</sub> &lt; (e<sub>mac</sub> + e<sub>rd</sub>)/(e<sub>add</sub> + 3 e<sub>rd</sub>), which with the table is <strong>{f(EN.crossover, 2)}</strong> [ours, arithmetic]. That number is a property of the model's access count, not a hardware finding: pack several weights into one memory word, or keep the state in registers, and it moves. The zero-skipping processor pays the same r<sub>in</sub> 16 k<sub>fan</sub>(e<sub>add</sub> + 3 e<sub>rd</sub>) plus 16 checks: <strong>under this model, by its equal-traffic assumption, event-driven and zero-skipping cost the same</strong>, apart from the checks. What can break the tie is a cost the zero-skipper does not pay, such as routing each event through a network of cores; the lab has a control for it.</Prose>

<Prose>When does sparse activity reduce the work of one layer in one step, and what breaks the tie between events and skipping zeros? Move the activity, the fan-out and the routing cost.</Prose>

<LayerLab />

<Prose>The spiking-network page's network, one whole trial under the same table: a dense clocked pass costs {f(B32.dense_nJ, 0)} nJ with 32-bit arithmetic and {f(B8.dense_nJ, 0)} nJ with 8-bit, because the memory reads, not the arithmetic, set the bill; event-driven synaptic work costs {f(B32.event_nJ, 1)} nJ, and the zero-skipper adds {f(B32.skip_checks_nJ, 2)} nJ of checks to the same; the per-step updates of the 34 cells cost {f(B32.updates_nJ, 1)} nJ either way, more than all the synaptic work [ours, arithmetic under the model]. Its input layer has {pct(EN.input_activity)} of inputs spiking per step, far below the crossover. These 45 nm model figures and section 3's ODIN figures belong to different technologies and boundaries; their ratio means nothing and is not formed here. <strong>So sparsity saves the synaptic bill on any machine that skips what is silent; what is distinctive about a neuromorphic core is the memory beside each cell and the absence of a pass over everything.</strong></Prose>

<H2>{"5. Fixed-point weights"}</H2>

<Prose>The memory reads dominate, and memory scales with the number of bits stored [source: Sze and colleagues 2017], so chips store weights in few bits: ODIN in 3, Loihi in up to 8 with a shared exponent; Intel's Lava framework, which models Loihi, uses “full 8 bit precision” for weights by default [source: Lava documentation, Dense]. What does that do to a network trained in floating point?</Prose>

<GridFigure />

<Prose>With B<sub>w</sub> bits a weight becomes an integer between −(2<sup>B<sub>w</sub>−1</sup> − 1) and 2<sup>B<sub>w</sub>−1</sup> − 1 times one <strong>weight step</strong> W<sub>LSB</sub> per layer, here the largest weight divided by 2<sup>B<sub>w</sub>−1</sup> − 1: 3 bits give the seven levels of the drawing. A weight of 1.7 steps <strong>rounded to the nearest</strong> level becomes 2; <strong>rounded toward zero</strong> it becomes 1. Rounded to the nearest, one weight's error is spread evenly over half a step on either side, with root-mean-square W<sub>LSB</sub>/√12: the same σ<sub>q</sub> as a converter's step in <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a>. Toward zero every weight shrinks, by up to a whole step. Loihi rounds a weight it cannot hold toward zero when it is first written, by bit shifts [source: Michaelis and colleagues 2022, describing the chip for their emulator].</Prose>

<ExperimentFigure />

<Prose>The experiment. The ten networks are the spiking-network page's own final networks, one per world 3001 to 3010, retrained with the same program and settings: they reproduce its accuracies to four decimals in every world (line L0, {passed('L0')}), and so do its twin and its coincidence table. Every choice of this page (clip fractions, fine-tuning steps and rates, on-chip step sizes) was made on two other worlds, 3491 and 3492, and frozen before the final runs. Each network is rounded at 8, 6, 5, 4, 3 and 2 bits and tested on its world's 2000 test trials, in several ways: with the weights rounded but the voltages still in floating point (<strong>weights only</strong>), and on the <strong>chip model</strong>, where everything is an integer (section 6).</Prose>

<Prose>At 8 bits nothing was lost: the chip model averaged {mean('chip B_V 6|8')} against {mean('float')}, and its difference from floating point stayed within 0.01 in every world (L1, {passed('L1')}; mean {dif('L1')}). Rounding toward zero lost {f(S['chip B_V 6|5'].mean - S['toward zero|5'].mean, 3)} at 5 bits and {f(S['chip B_V 6|4'].mean - S['toward zero|4'].mean, 3)} at 4 bits against rounding to the nearest ({dif('L3')} at 5 bits, {settled('L3')}; L3, {passed('L3')}). Is low precision a spiking problem? The non-spiking twin, its weights rounded the same way, was neither more nor less fragile at 4 bits: difference {dif('L4')}, on five worlds (L4, {passed('L4')}; the twin was run on five worlds only, to save processor time). At 6 bits the twin was ahead by a small settled {f(-D['SNN - twin weights only 6'].mean, 4)}.</Prose>

<H2>{"6. Integer voltages: the leak that freezes"}</H2>

<DatapathFigure />

<Prose>The weights are not the only integers. A digital chip holds each cell's voltage and current in registers. The drawing shows one step of the integer cell, after Lava's bit-accurate model of Loihi's cell: the voltage register (24 bits there) is multiplied by the decay as a 12-bit fraction out of 4096 and rounded, the current register I<sub>reg</sub> is added, the sum is compared with the threshold, and a spike resets the register; Loihi holds its threshold “left-shifted by 6-bits” to align it with state variables of higher precision [source: Lava documentation, LIF]. In our chip model I<sub>reg</sub> holds the synaptic current times the factor τ<sub>m</sub>(1 − e<sup>−dt/τ<sub>m</sub></sup>) that turns it into a voltage step, and both registers count in units of W<sub>LSB</sub>/2<sup>B<sub>V</sub></sup>, where B<sub>V</sub> is the number of <strong>state bits below the weight step</strong> [our model; the update order is exactly the spiking-network page's, and with nothing rounded it gives the same scores].</Prose>

<LeakFigure />

<Prose>Here is what can go wrong. With τ<sub>m</sub> = 5 ms and dt = 1 ms the decay fraction D<sub>dec</sub> is {f(leak.D * 4096, 0)}/4096 = {f(leak.D, 4)}. A voltage of v units decays to v D<sub>dec</sub>, and rounding to the nearest integer gives v back whenever v(1 − D<sub>dec</sub>) &lt; ½, that is v &lt; 1/(2(1 − D<sub>dec</sub>)) = {f(1 / (2 * (1 - leak.D)), 2)}. So voltages of 1 and 2 units never decay: in the drawing, rounded to the nearest, 6 units fall to 2 and stop. Rounded toward zero instead, at least one unit is removed every step and the voltage drains to 0. For a slow leak the frozen band grows roughly as τ/(2 dt). If one unit is a whole weight step, a frozen voltage is a large part of the threshold, and cells fire when they should not; drained voltages make them fire too little.</Prose>

<Prose>The runs show it. At 3 bits, the chip with its voltages at the weight's own step (B<sub>V</sub> = 0) averaged {mean('chip B_V 0|3')}, with {f(nm.spikes['3']['chip B_V 0'], 2)} hidden spikes per cell against {f(nm.spikes.float, 2)} in floating point; with six extra state bits (B<sub>V</sub> = 6) it averaged {mean('chip B_V 6|3')}: {dif('L2')}, {settled('L2')} (L2, {passed('L2')}). A control arm keeps the coarse state but rounds every decay toward zero, so nothing can freeze: it averaged {mean('B_V 0, decay toward zero|3')} with {f(nm.spikes['B_V 0, decay toward zero']['3'], 2)} hidden spikes per cell, no better (L7, {passed('L7')}: at least 0.10 below the six-bit chip in {S['B_V 0, decay toward zero|3'].values.filter((v, i) => v <= S['chip B_V 6|3'].values[i] - 0.1).length} of 10 worlds). {Ln.L2 && Ln.L7 ? 'So the cause is the resolution of the state in both directions, too many spikes when small voltages freeze and too few when they drain, tested by the control arm; six extra state bits repair both.' : 'Why coarse state fails is therefore untested here.'} At 4 bits the extra state bits still helped: {dif('L2 at 4')}.</Prose>

<H2>{"7. Training for the chip"}</H2>

<Prose>Below 4 bits even rounding to the nearest with fine state lost points, and the losses varied from network to network: at 3 bits the six-bit chip ranged from {lo('chip B_V 6|3')} to {hi('chip B_V 6|3')} across the ten worlds. Two repairs were tried, each with its settings chosen on the settings worlds. The first <strong>clips the scale</strong>: the weight step is set from a fraction of the largest weight, so that the many small weights get more levels and the few largest are cut off. The second is <strong>rounding-aware fine-tuning</strong>: starting from the trained network, train on, with the forward and backward passes using the rounded weights and the update applied to a full-precision copy. That is the straight-through estimator of <a href={backprop}>Backpropagation & Automatic Differentiation</a>, applied to rounding. The review points out what it needs: “a full-resolution copy of the weights”, which a chip that learns on its own does not have [source: Frenkel, Bol and Indiveri 2023].</Prose>

<Prose>The clipped scale chose fractions of {CH.clip['4']} at 4 bits and {CH.clip['3']} at 3 and 2 bits (the end of the first list, so it was widened for every width before the final runs) and none above 4 bits. It averaged {mean('clipped|4')} at 4 bits, {mean('clipped|3')} at 3 and <strong>{mean('clipped|2')} at 2 bits</strong>, where every arm without clipping was at chance. Fine-tuning ({CH.tune['4'].steps} steps at rate {CH.tune['4'].lr} for 4 bits; {CH.tune['3'].steps} at {CH.tune['3'].lr} for 3 bits, a rate at the end of its list, so possibly undersold) averaged {mean('fine-tuned|4')} at 4 bits and {mean('fine-tuned|3')} at 3, a settled gain over the untuned chip at 3 bits of {dif('L6')} (L6, {passed('L6')}). At the settings stage the 1,200-step checkpoint won, so the chosen rate was run on to 2,400 steps; it did worse there, and 1,200 stayed. Fine-tuning at 2 bits was not run in the final runs, to stay within the processor budget: every settings-world score at 2 bits was at chance (0.4955).</Prose>

<BitsFigure />

<Prose>The plot gathers the means against weight bits. Floating point is the dashed line. The six-bit chip (blue circles) holds to 5 bits and falls below; the chip with state at the weight step (red squares) falls further at 3 bits; rounding toward zero (grey triangles) falls first; the coincidence table (lavender diamonds) stays flat at every width.</Prose>

<Prose>How do the arms compare at one width, world by world? Pick the width.</Prose>

<PrecisionLab />

<Prose><strong>The simple rival.</strong> The coincidence table is logistic regression (see <a href={logistic}>Linear & Logistic Regression</a>) on a hand-made count, for every pair of channels, of spike pairs closer than 3 ms. Its 120 weights and its bias, rounded the same way, averaged {mean('table|8')} at 8 bits and {mean('table|2')} at 2 bits. Against the best chip arm in each world (the six-bit chip, the clipped scale or fine-tuning, whichever scored highest there), it was ahead {allL5 ? 'at every width, 8, 6, 5, 4, 3 and 2 bits, every difference settled' : `at the widths ${nm.widths.filter(b => Ln["L5'"][String(b)]).join(', ')}`}: by {dif("L5' 8")} at 8 bits and {dif("L5' 3")} at 3 bits (lines L5 and L5′, {passed('L5')}). At 3 bits the best chip arm includes fine-tuning, whose rate sat at the end of its list, so that margin holds for fine-tuning's 3-bit rate as searched. Even at 2 bits it beat the best chip arm at 8 bits: {dif('table 2 vs chip 8')}. The table had less freedom than the chip arms, no clipping search and no fine-tuning, so its win is conservative. Its 480 comparisons and 120 multiply-adds per trial, counted on the spiking-network page, would run on any microcontroller.</Prose>

<H2>{"8. Learning on the chip"}</H2>

<Prose>Fine-tuning lives on a laptop. A sensor that must re-learn after it is deployed, because a person or a sensor drifts, has to learn on the chip, with few-bit weights and a rule that uses only what reaches each synapse. Silicon practice is modest: the review notes that on-chip spike-timing rules have so far been applied only “to single-layer networks or to the output layer of a network with frozen hidden layers” [source]. On Loihi, few-shot learning was shown by pre-training the hidden layers off the chip and learning the output layer on it, with plastic weights of 8 bits “stochastically rounded according to the programmed weight precision” [source: Stewart and colleagues 2020]. ODIN learned a 10-output classifier of downsampled handwritten digits on the chip to 85 % against 91.9 % with weights trained off the chip by gradient descent, at 105 nJ per training sample [source: Frenkel and colleagues 2019, its task and its 3-bit weights].</Prose>

<LoopFigure />

<Prose>The loop of the drawing, which this page simulates: the hidden layer is the trained network on the 8-bit chip model, frozen. For each trial it counts each hidden cell's spikes N<sub>spk,i</sub>. The readout scores z = Σ<sub>i</sub> w<sub>i</sub> N<sub>spk,i</sub> + w<sub>0</sub>. After the trial a teacher gives the right class y, and each weight w<sub>i</sub> changes by η<sub>chip</sub> × N<sub>spk,i</sub> × (y − logistic(z)), with logistic(z) = 1/(1 + e<sup>−z</sup>): the cell's own count times the error at the readout, signals that reach that synapse. This is the update of online logistic regression, one trial at a time. Credit assignment deeper than one layer, without such a teacher at every cell, is the subject of <a href={bio}>Biologically Plausible Learning Rules</a>. A <strong>rounding unit</strong> puts each new weight back on the grid.</Prose>

<UpdateFigure />

<Prose>Rounding the update is where the bits bite. A weight on level 2 receiving an update of 0.2 steps returns to 2 if rounded to the nearest: whenever |η<sub>chip</sub> × N<sub>spk,i</sub> × (y − logistic(z))| &lt; W<sub>LSB</sub>/2, the update is lost. <strong>Stochastic rounding</strong> moves it to 3 with probability 0.2 and leaves it at 2 with probability 0.8: on average it moves by exactly the update, and the variance it adds is p(1 − p)W<sub>LSB</sub>² ≤ W<sub>LSB</sub>²/4, with p the fractional part. (The general idea is in <a href={conditioning}>Conditioning, Stability & Numerical Analysis</a>; Müller and Indiveri compared both roundings for low-resolution weights in several networks [source].) The van's milkman: rounding every nudge to the nearest pint never changes a booking; rolling a die keeps the booking right on average.</Prose>

<Prose>Every arm learned from zero over one pass of the 6000 training trials, with its own step size and largest weight chosen on the settings worlds (stochastic arms averaged over three seeds per world). At the step size chosen for stochastic rounding at 8 bits ({oc.stochastic['8'].eta}), rounding to the nearest barely moved: {mean("on nearest at stochastic's rate|8")} against {mean('on stochastic|8')}, {dif('L8')} (L8, {passed('L8')}). <strong>Given each its own step size, rounding to the nearest caught up:</strong> at 8 bits {mean('on nearest|8')} against {mean('on stochastic|8')}, {dif('L9')} (L9, {passed('L9')}); at 4 bits {mean('on nearest|4')} against {mean('on stochastic|4')}, stochastic minus nearest {dif('L10')}, {settled('L10')} (L10, {passed('L10')}). The largest weight was chosen at an end of its list (0.5 or 2) for five of the eight rounded arms, so these comparisons hold for the largest weight as searched. What stochastic rounding buys here is that a small step works; what it does not buy is accuracy.</Prose>

<Prose>How does the step size decide which rounding learns? Pick the width and compare the two curves.</Prose>

<LearningLab />

<Prose><strong>The rival that needs no on-chip learning.</strong> Logistic regression trained off the chip in floating point on the same counts, its weights rounded to 8 bits and downloaded, scored {mean('on offchip|8')}; at 4 bits {mean('on offchip|4')} and at 3 bits {mean('on offchip|3')}. The on-chip rule without any rounding reached {mean('onchip float')}, {f(-D.L11.mean, 4)} below off-chip training at 8 bits ({dif('L11')}, {settled('L11')}; L11, which allowed a loss of at most 0.01, {passed('L11')}). Its step size, its largest weight and the off-chip regularisation each sat at the end of their lists, as searched. Off-chip training also beat both rounded on-chip arms: at 8 bits by {offd('nearest 8')} against rounding to the nearest and {offd('stochastic 8')} against stochastic rounding, both settled; at 4 bits by {offd('nearest 4')} and {offd('stochastic 4')}. Learning on the chip costs a little accuracy even before rounding, and more with few bits: at 3 bits both on-chip arms fell to {mean('on nearest|3')} and {mean('on stochastic|3')}. If the device can reach a computer, train there and download.</Prose>

<H2>{"9. Reading an efficiency claim"}</H2>

<BoundaryFigure />

<Prose>Every energy figure belongs to a boundary, drawn as nested boxes: one synaptic operation (the incremental energy), the chip (the global energy: chip power divided by the rate), the board with its embedded host processors and input and output links, and the whole system with its idle power. A figure measured on one box says nothing about another.</Prose>

<Prose>One published measurement shows how much the boundary matters. Blouw and colleagues ran the same keyword spotter, a network of two 256-unit hidden layers listening for one word, on a CPU, a GPU, a Jetson board, a Movidius stick and a Loihi board, batch size 1, and logged power for 15 minutes on each [source: Blouw and colleagues 2019]. They define energy per inference as the running power minus the idle power, divided by inferences per second (their Table 1, checked on the page image).</Prose>

<Table caption="Blouw and colleagues 2019, Table 1, and our arithmetic on it: energy per inference of the keyword spotter (mJ) under three boundaries. Batch size 1; 100 inferences per second is real time for 10 ms frames." headings={['device', 'idle power (W)', 'running power (W)', 'inferences per second', 'dynamic energy (mJ), Table 1', 'total while running (mJ), ours', 'total at 100 per second (mJ), ours']} rows={[['GPU', '14.97', '37.83', '770.39', '29.8', f(K.GPU.running_mJ, 1), f(K.GPU.realtime_mJ, 1)], ['CPU', '17.01', '28.48', '1813.63', '6.3', f(K.CPU.running_mJ, 1), f(K.CPU.realtime_mJ, 1)], ['Jetson', '2.64', '4.98', '419', '5.6', f(K.Jetson.running_mJ, 1), f(K.Jetson.realtime_mJ, 1)], ['Movidius', '0.210', '0.647', '300', '1.5', f(K.Movidius.running_mJ, 2), f(K.Movidius.realtime_mJ, 2)], ['Loihi', '0.029', '0.110', '296', '0.27', f(K.Loihi.running_mJ, 3), f(K.Loihi.realtime_mJ, 3)]]} />

<Prose>The spiking version on Loihi scored 93.8 % against 92.7 % for the conventional network on the others, on 192 test utterances; the authors note that the gap is a single test item [source]. Three boundaries, one measurement: the dynamic energy per inference (their figure); the total while running, P<sub>run</sub> divided by the rate; and the total at the real-time rate of 100 inferences per second, P<sub>idle</sub>/100 plus the dynamic energy, which charges each device its whole idle power for the 10 ms between frames, with no sleep or power gating.</Prose>

<RatiosFigure />

<Prose>Under these three boundaries the CPU uses <strong>{f(KR.CPU.dynamic_mJ, 1)}</strong>, <strong>{f(KR.CPU.running_mJ, 1)}</strong> and <strong>{f(KR.CPU.realtime_mJ, 0)}</strong> times Loihi's energy per inference, and the Movidius stick {f(KR.Movidius.dynamic_mJ, 1)}, {f(KR.Movidius.running_mJ, 1)} and {f(KR.Movidius.realtime_mJ, 1)} times [ours, arithmetic on Table 1]. None of them is “the” efficiency. The CPU's idle power is a workstation's, 17.01 W; the authors measured Loihi's idle power from boot and say this overestimates its dynamic power by up to about 70 mW; the software stacks differ; input and output energy could not be separated on most devices; two devices were read off a meter by eye [source: their stated caveats].</Prose>

<Prose>Energy per synaptic operation is quoted for many chips, and the ODIN paper's own survey table warns that these values “do not follow a standardized measurement process”. Each comes with its own definition, so they are listed here, not ranked: an analog chip's 77 fJ is incremental and excludes broadcasting; SpiNNaker's 26.6 nJ is global, at its maximum rate, and excludes cell updates; TrueNorth's 26 pJ was measured with all cells firing at 20 Hz and 128 active synapses; Loihi's 23.6 pJ is a lower bound from simulations before the chip was made [source: Frenkel and colleagues 2019, Table I and its notes, checked on the page image].</Prose>

<Prose>Two analyses can sound opposed and both be true. Lemaire and colleagues estimate, with an analytical 45 nm model that counts memory accesses, that their spiking networks would use 6.25 to 8.02 times less energy than equivalent 32-bit networks [source]. The review concludes that brain-like chip designs “can struggle to achieve the efficiency of dedicated machine-learning accelerators at iso-accuracy” [source]. The first compares with an unoptimised 32-bit network in a model; the second with optimised accelerators on silicon at the same accuracy. Read every claim for: the boundary; whether energy was measured or modelled; the baseline and its precision; the accuracy of both sides; the rate, and whether idle time is charged; and what the input encoding and the host cost.</Prose>

<H2>{"10. What the engineer does differently"}</H2>

<Table caption="Ways to answer “should this run on a neuromorphic chip, and how?”, with what each needs and where it misleads." headings={['way', 'needs', 'enough when', 'misleads when']} rows={[
  ['measure the deployed system', 'the device, the real input, a power meter, the deployment rate', 'always the final word', 'the boundary is not stated or idle time is left out'],
  ['the three bills by hand', 'static power, cells and steps, events per second, energy per operation', 'choosing a chip and a clock before building', 'the per-operation figures come from another process or boundary'],
  ['operation counts only', 'the network and its spike rates', 'comparing two networks on one machine', 'read as energy: memory and static power are missing'],
  ['a conventional processor that skips zeros', 'sparse inputs, a processor with that support', `inputs as sparse as this page's ${pct(EN.input_activity)}`, 'per-event routing on a chip is cheap and the processor must stay on'],
  ['the coincidence table on a microcontroller', 'knowing that coincidences matter', `here: ${mean('table|2')} at 2 bits, ahead of every chip arm at every width`, 'the structure of the task is unknown'],
  ['the spiking network on a chip at 8 bits', 'the trained network, rounding to the nearest', `here: ${mean('chip B_V 6|8')}, level with floating point`, 'the clock and leakage outweigh the spikes'],
  ['the chip at 3 to 4 bits', 'extra state bits, rounding to the nearest, a clipped scale or fine-tuning', `here: best arm ${mean('best chip|4')} at 4 bits, ${mean('best chip|3')} at 3 (fine-tuning's 3-bit rate as searched)`, 'voltages are held at the weight step, or weights are rounded toward zero'],
  ['off-chip training, then download', 'a link to a computer', `here: ${mean('on offchip|8')} at 8 bits`, 'the device must adapt where no computer can be reached'],
  ['learning the readout on the chip', 'a teacher signal, a rounding unit', `here: ${mean('on nearest|8')} to ${mean('on stochastic|8')} at 8 bits, largest weight as searched`, 'the step size is below half a weight step and rounding is to the nearest'],
]} />

<Prose>In short: before choosing a chip, write the three bills for the deployment rate; compare with a processor that skips zeros and with the hand-made rival at the same accuracy; quote any energy figure with its boundary. Ship 8-bit weights; below that, give the state more bits than the weights, round to the nearest, and clip or fine-tune at 3 bits. Learn only the readout on the chip, and check it against training off the chip.</Prose>

<H2>{"11. Where the description stops"}</H2>

<Prose>No chip was run. The chip model is ours: a simple digital cell, one scale per layer, 12-bit decays, the spiking-network page's update order; real chips differ in their rounding, their exponents and their cell models. ODIN's constants were applied to a network ODIN never ran, and the per-step leak events of its cells were not costed. The per-operation table is one source chain at 45 nm, a model. One made-up task, ten networks, one time step of 1 ms: the spiking-network page found that its network did not carry over to half the step, so the chip must run the step the network was trained at. Device spread on an analog chip is simulated only in a practice task. On-chip learning was readout-only, one pass, from zero. No latency was measured. To stay within the processor budget the twin was run on five worlds, the stochastic arms on three seeds instead of five, and fine-tuning at 2 bits was not run.</Prose>

<H2>{"12. The answer"}</H2>

<Prose>Does the network use less energy on a neuromorphic chip? Its spikes are cheap, {f(TR['3 bits'].sops, 0)} synaptic operations and {f(TR['3 bits'].dynamic_nJ, 2)} nJ per trial on an ODIN-like core, but in real time the chip's leakage costs about three hundred times more ({f(TR['3 bits'].leak_realtime_uJ, 2)} µJ; the core alone, ODIN's constants at 0.55 V and 24 °C, the network priced at 3-bit weights and 8.43 pJ per operation, the per-step leak events not costed, no input, output or host). Sparse activity saves the synaptic bill, and under our cost model, by its equal-traffic assumption, a processor that skips zero inputs saves as much. Does it still answer correctly with integer weights and voltages? At 8 bits, yes ({mean('chip B_V 6|8')} against {mean('float')}); at 4 and 3 bits only with care: extra state bits, rounding to the nearest, a clipped scale or fine-tuning (best arm {mean('best chip|4')} and {mean('best chip|3')}, with fine-tuning's 3-bit rate as searched). The simple rival, the hand-made coincidence table, beat the best chip arm at every width from 8 bits to 2, settled each time, and scored {mean('table|2')} with 2-bit weights. Can it keep learning on the chip? The readout, yes, with either rounding given its own step size ({mean('on nearest|8')} and {mean('on stochastic|8')} at 8 bits), with step sizes and largest weights as searched, a little below training off the chip and downloading ({mean('on offchip|8')}; about 1 point, settled). And any efficiency figure is a figure for one boundary: the same measurement makes Loihi {f(KR.CPU.dynamic_mJ, 0)} times as efficient as the CPU by dynamic energy, {f(KR.CPU.running_mJ, 0)} times by total power while running, and {f(KR.CPU.realtime_mJ, 0)} times at 100 inferences per second with the whole idle power charged (a workstation CPU idling at 17.01 W, no sleep).</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with Python and NumPy on one processor thread, scikit-learn for the logistic regressions. <code>chiplib.py</code> is the chip model, the fine-tuning and the on-chip rule; <code>energy.py</code> prints every energy number; <code>plan.py</code> is what was fixed beforehand; <code>settings.py</code> and <code>choose.py</code> the search; <code>finals.py</code> the final runs; <code>judge.py</code> the lines. <code>snnlib.py</code> and <code>rivals.py</code> are the spiking-network page's, copied as they are. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>
<Program file="chiplib.py" />
<Program file="energy.py" />
<Program file="energy.stdout.txt" language="text" />
<Program file="plan.py" />
<Program file="finals.py" />
<Program file="judge.py" />
<Program file="judge.stdout.txt" language="text" />
<Program file="choose.stdout.txt" language="text" />

<Prose>The lines, as judged: L0 reproduction, {passed('L0')}; L1 8 bits within 0.01 of floating point in every world, {passed('L1')}; L2 extra state bits at 3 bits, settled, {passed('L2')}; L3 nearest ahead of toward zero at 5 bits, settled, {passed('L3')}; L4 twin and network equally fragile at 4 bits, within ±0.03, {passed('L4')}; L5 and L5′ the table ahead of the best chip arm, at 3 bits and at every width, {passed('L5')} {allL5 ? '(every width)' : ''}; L6 fine-tuning at 3 bits, settled, {passed('L6')}; L7 the control arm at least 0.10 below in 9 of 10 worlds, {passed('L7')}; L8 nearest stalls at stochastic's step, {passed('L8')}; L9 level at 8 bits with own steps, within ±0.02, {passed('L9')}; L10 stochastic not ahead at 4 bits, {passed('L10')}; L11 the on-chip rule at most 0.01 below off-chip training on average, {passed('L11')}.</Prose>

<H3>{"What the plan said and what was run"}</H3>

<Prose>The plan allowed 45 processor minutes, with a stop to ask at 36; we used between about 31 and 38, depending on one run whose time was not logged. One final training run was stopped by a time limit that also counted its time waiting in the queue; its processor time was not logged, so we count it at up to 6.2 minutes, the length of a full run. Counting that run in full, the projection passed 36, so we asked and were allowed to go on to about 39, dropping fine-tuning at 2 bits. Cuts written before the final runs and applied: the twin on five worlds, stochastic rounding on three seeds. Widened after the settings search, before the final runs: the clip fractions (0.35 won, so 0.25 and 0.18 were added for every width), the fine-tuning steps (the chosen rate continued to 2,400 steps, which did worse), and the on-chip step sizes (0.0003 was added for every arm, because two arms had chosen 0.001; the arm without rounding then chose 0.0003, the new end). The off-chip regularisation, the 3-bit fine-tuning rate and the largest weight of six on-chip arms also sat at the ends of their lists and were not widened; every result that rests on them is said to hold as searched. After the final runs: practice 4's solution (24 s), and reruns of the choosing program (to flag the largest weight's list ends; no choice changed) and of the judging program (to print off-chip training against the rounded on-chip arms), a few seconds each. The design pilots used worlds 3001 and 3491 and are not printed.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A chip's break-even rate"}</H3>
<Prose>An invented chip leaks 600 µW, its clock costs 4 µW per MHz and runs at 100 MHz, and each synaptic operation costs 20 pJ. At what operation rate is its global energy per operation twice the incremental one? What does that mean for a sensor that delivers ten events a second, each feeding 50 targets?</Prose>
<details><summary>Hint</summary><Prose>Section 3's second equation: set the static term equal to E<sub>SOP</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>The static power is 600 + 4 × 100 = 1000 µW, 1 mW. The global energy is twice the incremental when 1 mW / r = 20 pJ, so r = 10⁻³ / (20 × 10⁻¹²) = 50 million operations per second. The sensor delivers 10 × 50 = 500 operations per second, 100,000 times fewer: its global energy per operation is 1 mW / 500 + 20 pJ ≈ 2 µJ, almost all static. Such a sensor should power the chip down between events, or slow its clock, or use a chip with less leakage, before worrying about the operations.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Your own cost table"}</H3>
<Prose>Suppose a memory access costs 2 pJ, a multiplication 1 pJ and an addition 0.05 pJ, with section 4's access counts. Derive the crossover activity, and say whether the spiking-network page's input layer is on the event side.</Prose>
<details><summary>Hint</summary><Prose>Section 4: (e<sub>mac</sub> + e<sub>rd</sub>)/(e<sub>add</sub> + 3 e<sub>rd</sub>), with e<sub>mac</sub> = e<sub>add</sub> + e<sub>mul</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>(0.05 + 1 + 2)/(0.05 + 6) = 3.05/6.05 ≈ 0.504. The crossover rises above section 4's because memory is cheaper relative to the multiplication. The input layer, at 2 % activity, is far on the event side either way; the result changes only for layers that are more than half active.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. The readout's frozen leak"}</H3>
<Prose>The readout cells have τ<sub>out</sub> = 20 ms; dt is 1 ms and the decay is a 12-bit fraction rounded to the nearest. Which voltages, in register units, never decay? How many state bits below the weight step bring the frozen band below 1 % of a threshold that is 64 units at B<sub>V</sub> = 0?</Prose>
<details><summary>Hint</summary><Prose>Section 6: v &lt; 1/(2(1 − D<sub>dec</sub>)), with D<sub>dec</sub> = round(4096 e<sup>−dt/τ</sup>)/4096. Each extra state bit doubles the threshold in units but leaves the frozen band the same in units.</Prose></details>
<details><summary>Solution</summary><Prose>4096 e<sup>−0.05</sup> = 3896.2, so D<sub>dec</sub> = 3896/4096 and 1 − D<sub>dec</sub> = 200/4096; the bound is 4096/400 = 10.24, so voltages of 1 to 10 units never decay. The threshold in units is 64 × 2<sup>B<sub>V</sub></sup>; the band (10 units) is below 1 % of it when 64 × 2<sup>B<sub>V</sub></sup> &gt; 1000, that is 2<sup>B<sub>V</sub></sup> &gt; 15.6, so B<sub>V</sub> = 4. A slow leak needs more state bits than a fast one.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Device spread"}</H3>
<Prose>Simulate an analog chip's spread with <code>chiplib.py</code>: round each trained network's weights to 8 bits, multiply every weight by (1 + σε), with ε standard normal and fixed per chip, and run the network with voltages in floating point, as an analog cell holds them. Use σ = 0.05, 0.1, 0.2 and 0.4 and five chips per world. At which σ does the mean accuracy first fall two points below the rounded network without spread, and how many chips fall that far at the σ before it?</Prose>
<details><summary>Hint</summary><Prose>Load a network from the saved runs, round with <code>quantize(W, 8)</code> and multiply back by the step, perturb, and pass the weights to <code>chip_forward</code> with no bits; average the loss against the unperturbed network over chips and worlds.</Prose></details>
<details><summary>Solution</summary><Prose>Run on the ten final worlds with <a href={files + 'practice_spread.py'}>practice_spread.py</a> (output: <a href={files + 'practice_spread.stdout.txt'}>practice_spread.stdout.txt</a>): without spread the rounded networks average 0.913. With σ = 0.05 the mean loss is 0.004 and 1 chip of 50 is two points or more below its world's network; with σ = 0.1 the loss is 0.015 and 11 of 50 chips are; with σ = 0.2 the mean loss is 0.049, the first σ past two points, and 47 of 50 chips are; with σ = 0.4, 0.144 and all 50. So this network tolerates a spread of about 5 % per weight and degrades steadily beyond 10 %. A careful answer reports the spread over chips, not only the mean: at σ = 0.1 most chips are fine and some are not.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The noise of stochastic rounding"}</H3>
<Prose>Show that stochastic rounding of x = (k + p) W<sub>LSB</sub>, with k a whole number and 0 ≤ p &lt; 1, has mean x and variance p(1 − p)W<sub>LSB</sub>². A weight on the grid receives 100 updates of 0.1 W<sub>LSB</sub> each, rounded stochastically one after another: what are the mean and the standard deviation of its change?</Prose>
<details><summary>Hint</summary><Prose>The rounded value is k W<sub>LSB</sub> plus W<sub>LSB</sub> times a yes-or-no variable that is 1 with probability p. In the second part the weight is back on the grid after every update, so every update starts from the same situation.</Prose></details>
<details><summary>Solution</summary><Prose>Mean: k W<sub>LSB</sub> + p W<sub>LSB</sub> = x; the variance of W<sub>LSB</sub> times a yes-or-no variable with probability p is p(1 − p)W<sub>LSB</sub>². For the 100 updates: after each one the weight is on the grid again, so each update independently moves it up one step with probability 0.1 and otherwise leaves it. The change is W<sub>LSB</sub> times a binomial count with 100 trials and probability 0.1: mean 10 W<sub>LSB</sub>, exactly the sum of the updates, and standard deviation √(100 × 0.1 × 0.9) = 3 W<sub>LSB</sub>. Rounding to the nearest would give no change at all.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Three boundaries, two devices"}</H3>
<Prose>Device A idles at 0.5 W, runs at 2.0 W and does 400 inferences per second; device B idles at 0.02 W, runs at 0.12 W and does 50 per second. Compute A's energy per inference divided by B's under the three boundaries of section 9, and say which a battery sensor making 5 inferences a second should use.</Prose>
<details><summary>Hint</summary><Prose>Dynamic: (running − idle)/rate. Total while running: running/rate. At 5 per second: idle/5 plus the dynamic energy.</Prose></details>
<details><summary>Solution</summary><Prose>Dynamic: A 1.5/400 = 3.75 mJ, B 0.1/50 = 2.0 mJ, ratio 1.875. While running: A 5.0 mJ, B 2.4 mJ, ratio 2.08. At 5 per second: A 100 + 3.75 = 103.75 mJ, B 4 + 2 = 6 mJ, ratio 17.3. The sensor should use the third, because it is idle 99 % of the time; better still, it should ask whether A can sleep between inferences, which would change A's idle term.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Two architectures for one workload"}</H3>
<Prose>A sensor must classify 10 trials a second of the spiking-network page's task. Compare the coincidence table on a microcontroller (invent its static power and energy per comparison and multiply-add, and say where the numbers would come from) with the spiking network on an ODIN-like core. State the accuracy target, the system boundary, and which costs need a hardware measurement.</Prose>
<details><summary>Hint</summary><Prose>Use section 3's three bills for the core and the same three for the microcontroller; the table's 480 comparisons and 120 multiply-adds per trial are on the spiking-network page.</Prose></details>
<details><summary>Solution</summary><Prose>A good answer fixes an accuracy target both reach (the table's {mean('table|8')} beats the network's, so the network must be judged at its own accuracy, or the target set at what both reach); draws one boundary for both (chip or microcontroller, its memory, the sensor interface; not the battery's own losses); computes each side's static power over the 100 ms of each trial, or over the sleep time if it can power down, plus its per-trial work; and names what must be measured: static power at the operating temperature, sleep and wake-up cost, the cost of turning the sensor's signal into events or into pair counts, and memory access energy on the real part. With invented numbers either side can win; the point is that the static terms decide at 10 trials a second.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Frenkel, Bol and Indiveri (2023), <a href="https://arxiv.org/abs/2106.01288">Bottom-up and top-down approaches for the design of neuromorphic processing systems</a>, arXiv version of the article in <em>Proceedings of the IEEE</em>: the field's design styles, time multiplexing, on-chip learning and fair comparisons, with a summary table of chips.</li>
<li>Frenkel, Lefebvre, Legat and Bol (2019), <a href="https://arxiv.org/abs/1804.07858">A 0.086-mm² 12.7-pJ/SOP 64k-synapse 256-neuron online-learning digital spiking neuromorphic processor in 28-nm CMOS</a>, arXiv version: one chip described down to its memory words and its power model.</li>
<li>Lava documentation, <a href="https://lava-nc.org/lava_architecture_overview.html">architecture overview</a>: how a framework for event-based chips describes processes that talk only through messages; compare with <a href={workflows}>Brian2, Nengo & Neural Simulation Workflows</a>.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026.</Prose>
<ul>
<li>Frenkel, Lefebvre, Legat and Bol (2019), arXiv 1804.07858 (arXiv version of the article in <em>IEEE Transactions on Biomedical Circuits and Systems</em>): eq. 2 and 3, Fig. 8b (checked on the page image), the measured operating points, on-chip and off-chip learning results, Table I and its notes (checked on the page image).</li>
<li>Frenkel, Bol and Indiveri (2023), arXiv 2106.01288 v2: sections I to V; the paradigm shifts, time multiplexing, analog non-idealities, on-chip learning in silicon, the comparison with accelerators.</li>
<li>Blouw, Choo, Hunsberger and Eliasmith (2019), <a href="https://arxiv.org/abs/1812.01739">Benchmarking keyword spotting efficiency on neuromorphic hardware</a>, arXiv v2: Table 1 (checked on the page image), methods and caveats.</li>
<li>Lemaire and colleagues (2022), <a href="https://arxiv.org/abs/2210.13107">An analytical estimation of spiking neural networks energy efficiency</a>, arXiv: per-operation energies quoted from Horowitz, their model and results.</li>
<li>Sze, Chen, Yang and Emer (2017), <a href="https://arxiv.org/abs/1703.09039">Efficient processing of deep neural networks: a tutorial and survey</a>, arXiv: the energy of fixed-point arithmetic and memory (quoting Horowitz), Fig. 22.</li>
<li>Müller and Indiveri (2015), <a href="https://arxiv.org/abs/1504.05767">Rounding methods for neural networks with low resolution synaptic weights</a>, arXiv: randomized against normal rounding during training.</li>
<li>Michaelis and colleagues (2022), <a href="https://arxiv.org/abs/2109.12308">Brian2Loihi: an emulator for the neuromorphic chip Loihi using the spiking neural network simulator Brian</a>, arXiv version of the article in <em>Frontiers in Neuroinformatics</em>: Loihi's weight format and rounding.</li>
<li>Stewart, Orchard, Shrestha and Neftci (2020), <a href="https://arxiv.org/abs/1910.04972">On-chip few-shot learning with surrogate gradient descent on a neuromorphic processor</a>, arXiv: on-chip learning of the output layer on Loihi.</li>
<li>Lava documentation, <a href="https://lava-nc.org/lava/lava.proc.lif.html">LIF</a> and <a href="https://lava-nc.org/lava/lava.proc.dense.html">Dense</a> processes: the bit-accurate models (not installed, not run here).</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw a digital neuromorphic core and trace an event through it, counting its memory accesses; split a chip's power into leakage, clock and operations and say why the same chip's energy per operation can vary twentyfold; say when sparse activity saves work and why, under an equal-traffic model, a processor that skips zeros saves as much; round a trained network's weights, say why rounding toward zero and voltages held at the weight's step fail, and repair them; say what stochastic rounding buys an on-chip learner and what it does not; and read an efficiency claim by its boundary. You can also say what the measurements here showed: 8-bit weights cost nothing; the hand-made coincidence table, rounded the same way, beat the best chip arm at every width from 8 bits to 2 ({mean('table|2')} at 2 bits); and training off the chip beat learning on it, by about 1 point at 8 bits, settled.</Prose>
<Prose>For the network and its training, see <a href={snnLesson}>Spiking Neural Networks (SNNs)</a>; for learning rules beyond one layer without a teacher at every cell, <a href={bio}>Biologically Plausible Learning Rules</a>; for event processing on real neural data, <a href={interfaces}>Neuromorphic Neural Interfaces</a> (planned); for the processors that would run the rivals, <a href={embedded}>Embedded Processing, FPGA Pipelines and Real-Time Neural Firmware</a> (planned); for a device's whole power budget, <a href={telemetry}>Wireless Neural Telemetry, Power Budgets and Thermal Constraints</a> (planned); and for the converter's own bits, <a href={amplifiers}>Biopotential Amplifiers, Analog Front Ends and ADC Design</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
