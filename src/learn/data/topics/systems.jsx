import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CarFigure, caseOf, ChainFigure, d2, d3, e1, e2, e3, FrequencyFigure, LoopFigure, OverFigure, PatchFigure, pc, SpikeFigure, TestsFigure, PhaseFigure, phaseLead, TireFigure, TiringFigure, WindowFigure, worked } from '../../components/lesson-labs/systems-reading-flow/SysFigures.jsx';
import { BandLab, CarryLab, ConvolutionLab } from '../../components/lesson-labs/systems-reading-flow/SysLabs.jsx';
import { Table } from '../../components/lesson-labs/systems-reading-flow/SysShared.jsx';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/systems/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const lead5 = phaseLead(5, 2), lead1k = phaseLead(1000, 2);
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems');
const signalling = topic('neurons-synapses-neural-signaling');
const plasticity = topic('plasticity-sensory-systems-motor-systems');
const circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering');
const sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings');
const membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance');
const hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models');
const cable = topic('cable-theory-and-multicompartment-neuron-models');
const spectral = topic('spectral-and-time-frequency-analysis-of-neural-signals');
const transforms = topic('complex-numbers-fourier-laplace-transforms');
const odes = topic('ordinary-differential-equations-linear-systems');
const vectors = topic('vectors-matrices-tensor-operations');
const estimation = topic('state-estimation-and-system-identification-for-neural-dynamics');
const hemo = topic('neurovascular-coupling-and-indirect-measures-of-neural-activity');
const chronic = topic('neural-interface-materials-mechanics-and-foreign-body-response');
const intervals = topic('hypothesis-testing-confidence-intervals');

/* Numbers read from the programs' own outputs (systems-results.js). */
const W = worked, R = e2.rates, L1 = e1.lines, L2 = e2.lines;
const narrow = caseOf(2, 300, 0.35), middle = caseOf(2, 300, 0.6), broad = caseOf(2, 300, 0.9), steep = caseOf(2, 500, 0.9);
const cutBroad = e1.cases_cut.find(c => c.order === 2 && c.lo === 300 && c.width === 0.9), LC = e1.lines_cut;
const arm = (rate, name) => R[rate].arms[name];
const err = (rate, name) => arm(rate, name).rmse_sd.median;
const best = (rate, n) => Math.min(R[rate].averaged[n].raw_rmse_sd.median, R[rate].averaged[n].shape_rmse_sd.median);
const claimed = L2.claimed_rates;
const us = v => `${v > 0.5 ? '+' : ''}${Math.round(v).toString().replace('-', '−')} µs`;
const ms = v => (v / 1000).toFixed(2);
const tl = e1.tissue_loss;
const d4 = v => v.toFixed(4).replace('-', '−');
const ival = s => `${d4(s.lo)} to ${d4(s.hi)}`;
const verdict = s => (s.lo > 0 || s.hi < 0 ? (Math.min(Math.abs(s.lo), Math.abs(s.hi)) < 0.005 ? 'settled, but only just' : 'settled') : 'not settled');
const own = r => R[r].own_mean['fitted kernel'].rmse_sd.median;
const signed3 = v => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(3)}`;
const causalCases = e1.cases.filter(c => !c.causal.deepest_is_filter_made);
const shiftRange = [Math.min(...causalCases.map(c => c.causal.trough_shift_us)), Math.max(...causalCases.map(c => c.causal.trough_shift_us))];
const delayRange = [Math.min(...e1.cases.map(c => c.one_delay_rule_us)), Math.max(...e1.cases.map(c => c.one_delay_rule_us))];
const fbShift = Math.round(Math.max(...e1.cases.map(c => Math.abs(c['forward-backward'].trough_shift_us))));
const preRange = [Math.min(...e1.cases.map(c => c['forward-backward'].precursor)), Math.max(...e1.cases.map(c => c['forward-backward'].precursor))];
const T3 = e3.tests, P3 = e3.paired, TR = e3.trains, A100 = e3.added_100;
const lateGap = Math.max(...Object.values(A100).map(v => Math.abs(v.late_rel_gap)));
const v4800 = (rate, n) => R[rate].averaged[n];
const val = n => e2.validation[n].reduce((a, b) => a + b, 0) / e2.validation[n].length;

const lessonDefinition = {
  title: 'Signals and Systems for Neuroengineering',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="sys-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Physical Units and Circuit Foundations for Neural Engineering, for resistance, capacitance, the RC step, the corner frequency and decibels. Vectors, Matrices & Tensor Operations, for sums written as products of lists. Neurons, Synapses & Neural Signaling helps for the spike band but is not needed.">Find out when one measured response predicts every other one, what a filter really does to a spike, and where a neuron stops being a linear system</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 4, 6 and 7 and the answer at the end. Sections 5, 8 and 9 widen the picture and can wait. Every number is marked by where it comes from: <strong>[source: …]</strong> read in a text, named there and listed under Technical references, with its conditions; <strong>[choice]</strong> a number this page picks; <strong>[ours]</strong> arithmetic or simulation of ours. No recording is used anywhere: every trace on this page is a drawing or a simulation.</Prose>

<Prose>A spike lasts about a millisecond, and one synaptic input a few. Yet the voltage an input causes in a cell lasts tens of milliseconds, and what an electrode records of a spike after the usual filter lasts two to three, swings the wrong way afterwards, and can even start before the spike did. This page asks one question: <strong>can a single measured response tell you what every other input will do?</strong></Prose>

<Prose>The short answer, which the rest of the page earns. For a system that is <em>linear</em> and <em>time-invariant</em>, yes: its answer to one brief event predicts its answer to anything. Electrodes, amplifiers and software filters are such systems; but a filter does not simply delay a spike, it reshapes it, and the honest way to know what it did is to put a known waveform through it. A neuron’s membrane is such a system only near the state in which its response was measured. There, two plain rivals win: a <strong>free hand rule</strong> built on the driving force predicts the membrane better than anything measured, near rest; and a response <strong>fitted from known input times</strong> predicts it best further from rest: clearly at 12 mV above rest, and by a margin that only just clears the noise at 9 mV; nothing between was simulated. A response measured by averaging test inputs during the activity loses to both, even with 1,200 of them [ours].</Prose>

<H2>{"1. A short event, a long answer"}</H2>

<Prose>Follow one input through three things in a row. A spike arrives at a synapse and opens channels for a few milliseconds. The cell’s membrane turns that brief opening into a voltage that rises and then leaks away over tens of milliseconds, because the membrane is a capacitor with a leak across it (<a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a> builds that circuit). Outside the cell, the electrode, the amplifier and the filter of the spike band each reshape what they are given again. A biologist asks what the cell did; an engineer has to know what each of these three did to the answer first.</Prose>

<ChainFigure />

<Prose>Each box can be described by one thing: what it gives back when it is handed one brief event. That description is enough to predict everything else, but only if the box obeys two rules. A car makes the two rules easy to see.</Prose>

<CarFigure />

<Prose>Drive over one speed bump: the body rises, swings once below its rest height and settles. Drive over three: each bump makes the same bounce, shifted to its own moment, and the body does the sum. Load the car with four people and luggage, and the same bump lifts it less and it settles faster: the bounce depends on the state the car is in. Film the drive and smooth the film afterwards, using frames from before and after each instant, and the smoothed body starts to rise before the wheel reaches the bump. Every one of these four facts comes back in this page with a neuron or an instrument in the car’s place. One part of the car does not carry over to a cell: a washboard road shakes it hard at one speed only, because a car on springs has a frequency it prefers. A passive membrane has none, as section 4 shows.</Prose>

<H2>{"2. Two rules, three tests"}</H2>

<Prose>Call the input <M>{"x(t)"}</M> and the output <M>{"y(t)"}</M>, both against time <M>{"t"}</M> in milliseconds. A system is <strong>linear</strong> if it scales and adds: twice the input gives twice the output, and two inputs together give the sum of the two outputs. It is <strong>time-invariant</strong> if it does not care about the clock: the same input later gives the same output later. Each rule is a test you can run:</Prose>

<ul>
<li><strong>The doubling test.</strong> Give the input twice as large. Is the output exactly twice as large?</li>
<li><strong>The adding test.</strong> Give input A, then input B, then both. Is the answer to both the sum of the two answers?</li>
<li><strong>The delay test.</strong> Give the same input later. Is the output the same, only later?</li>
</ul>

<TestsFigure />

<Prose>The drawing shows each test as an input and the output it must give: twice the input, twice the output; two inputs, the sum of their outputs; the same input later, the same output later.</Prose>

<Prose>The answer to one very brief event of size 1 is called the system’s <strong>impulse response</strong>, written <M>{"h(t)"}</M>; this page also calls it <strong>the response to one event</strong>, and other texts call it the kernel. Its first value belongs to the moment of the event, lag 0. A system is <strong>causal</strong> if <M>{"h"}</M> is zero before lag 0: nothing comes out before something goes in. Anything that runs while it records is causal. A program run afterwards on a stored recording need not be, and section 6 shows what that buys and costs.</Prose>

<H2>{"3. An output built from shifted copies"}</H2>

<Prose>Pass both tests, and the output to any train of inputs follows from <M>{"h"}</M> alone. Write the input as brief events of sizes <M>{"x_0, x_1, x_2, \\ldots"}</M> at steps of 1 ms. By the delay test, the event at step <M>{"k"}</M> gives a copy of <M>{"h"}</M> starting at step <M>{"k"}</M>; by the doubling test, that copy is scaled by <M>{"x_k"}</M>; by the adding test, the output is the sum of all the copies:</Prose>

<Equation>{"y_n = \\sum_k x_k \\, h_{n-k}"}</Equation>

<Prose>This sum is a <strong>convolution</strong>, written <M>{"y = x \\ast h"}</M>. Done by hand, with inputs of 2, 0, 1 and 1 at 0, 1, 2 and 3 ms and a response of 1, 0.5 and 0.25 mV at lags 0, 1 and 2 ms [choice]:</Prose>

<Program file="worked.stdout.txt" language="text" />

<Prose>Three things to see in it. The output is longer than the input: four inputs and a three-step response give 4 + 3 − 1 = 6 values. The step of each value is its time: index 0 is 0 ms, the moment of the first input, not the moment of the first output worth seeing. And the output’s largest value need not sit at the time of the largest input: change the response and it moves, which the lab shows. With 0.1 ms steps instead of 1 ms the sum becomes an integral, <M>{"y(t) = \\int h(s)\\, x(t-s)\\, ds"}</M>, and nothing else changes.</Prose>

<ConvolutionLab />

<Prose>For a cell’s membrane driven by a small current, the response to one brief pulse of charge is known in closed form. The membrane obeys a linear equation, and its impulse response is an exponential decay, <M>{"h(s) = \\tfrac{1}{C}\\, e^{-s/\\tau_m}"}</M> for <M>{"s \\ge 0"}</M>, where <M>{"C"}</M> is the membrane’s capacitance and <M>{"\\tau_m"}</M> its time constant, which a textbook puts “in the range of 10ms” for a typical neuron <Src id="gerstner">Gerstner and colleagues, <em>Neuronal Dynamics</em>, section 1.3</Src>. The same text writes the voltage for any input current as exactly this convolution integral.</Prose>

<H2>{"4. What a system does to a steady wave"}</H2>

<Prose>Convolution is slow to do by hand for a long input. For one kind of input there is a shortcut. A steady sine wave of frequency <M>{"f"}</M> (Hz) passed through a linear time-invariant system comes out as a sine wave of the same frequency, only scaled and shifted in time. How much it is scaled, and by how much it is shifted, as functions of <M>{"f"}</M>, make the system’s <strong>frequency response</strong> <M>{"H(f)"}</M>: its size <M>{"|H(f)|"}</M> and its phase. For the membrane with time constant <M>{"\\tau_m"}</M>:</Prose>

<Equation>{"\\frac{|H(f)|}{|H(0)|} = \\frac{1}{\\sqrt{1 + (2\\pi f \\tau_m)^2}}, \\qquad f_c = \\frac{1}{2\\pi\\tau_m}"}</Equation>

<Prose>The membrane is a <strong>low-pass filter</strong>: slow waves pass whole and fast ones are cut. Its corner <M>{"f_c"}</M>, where the size has fallen to 1/√2 (−3 dB, as <a href={circuits}>Physical Units and Circuit Foundations</a> defines the decibel), is the same corner frequency as an RC circuit’s; it is a first-order stage. With <M>{"\\tau_m"}</M> = 10 ms the corner is {W.membrane.fc_Hz.toFixed(1)} Hz, a 100 Hz wave keeps {d3(W.membrane.gain['100'])} of its size and lags by {Math.abs(W.membrane.phase_deg['100']).toFixed(0)} degrees, and a 1000 Hz wave keeps {d3(W.membrane.gain['1000'])} [ours, on the textbook’s time constant]. A size that only falls with frequency has no favourite frequency; that is why the car’s washboard has no counterpart here.</Prose>

<FrequencyFigure />

<Prose>The two descriptions are one. The frequency response is the Fourier transform of the impulse response, and convolution in time becomes multiplication in frequency, as the textbook notes too <Src id="gerstner"><em>Neuronal Dynamics</em>, section 1.3</Src>. The mathematics is taught in <a href={transforms}>Complex Numbers, Fourier & Laplace Transforms</a>; here the use is enough. A filter that cuts slow waves is a <strong>high-pass</strong> filter, and one that keeps a middle range, like the spike band drawn above, a <strong>band-pass</strong> filter. A band-pass filter does have a range it prefers, so the car’s washboard maps onto it, and so does the car’s swing below its rest height. The <strong>order</strong> of a filter says how steeply it falls past its corner: about ten times less per tenfold of frequency for each order. On this page <M>{"f_c"}</M> always names the −3 dB corner of one stage, with its order stated.</Prose>

<H2>{"5. The recording chain: systems in a row"}</H2>

<Prose>Put systems in a row and the rules still hold: the output of the first is the input of the second. In time, the impulse responses convolve; in frequency, the frequency responses multiply, <M>{"H = H_1 H_2 H_3 \\cdots"}</M>. One condition: no stage may load the stage before it. At the electrode that condition fails, and <a href={circuits}>Physical Units and Circuit Foundations</a> computes the share of the tissue’s voltage that reaches the amplifier’s input for exactly that reason; the share is then one stage of the chain.</Prose>

<Prose>The last stage of a spike recording is usually a band-pass filter. <a href={signalling}>Neurons, Synapses & Neural Signaling</a> uses 300 to 6000 Hz, and shows that the lower corner costs a broad spike more depth than a narrow one. That lesson noted that its simulation holds nothing below 300 Hz for the filter to remove, so what the corner buys was not tested there; it is not tested here either. What it left aside is the other half of a filter. A size plot says how much of each frequency survives. It does not say <em>when</em> each frequency comes out. That is the phase, and it decides the timing of every spike.</Prose>

<H2>{"6. Causal and zero-phase: the filter that knows the future"}</H2>

<Prose>Take the spike band, 300 to 6000 Hz with second-order edges, and run it three ways on the signalling lesson’s waveforms, which measure {d2(narrow.raw_trough_to_peak_ms)}, {d2(middle.raw_trough_to_peak_ms)} and {d2(broad.raw_trough_to_peak_ms)} ms from trough to peak by our program [ours] (Neurons, Synapses &amp; Neural Signaling prints 0.30 ms for the narrowest, from its own measuring program; our measurement, made differently, gives 0.33 ms.):</Prose>
<ul>
<li><strong>causal</strong>: forward once, as any filter in a device or in a program that reacts while recording must run;</li>
<li><strong>same magnitude, no phase</strong>: the causal filter’s size at every frequency, with its phase removed;</li>
<li><strong>forward-backward</strong>: forward, then backward over the reversed result, as offline analysis software commonly runs a filter. Its size is the causal size squared and its phase is zero, so it is causal no longer.</li>
</ul>
<Prose>The last two together are called <strong>zero-phase</strong>. The difference between the first two is the phase alone.</Prose>

<WindowFigure />

<Prose>The drawing shows the difference in which samples each run may use. The causal run looks back from t only. The forward-backward run, having passed once each way, also looks ahead, and that is where an output before the spike comes from.</Prose>

<SpikeFigure />

<Table caption="One spike through the spike band, 300–6000 Hz, second order each edge, three ways [ours, simulation]" headings={['waveform (trough to peak)', 'causal: trough moved, depth kept', 'causal: rebound ÷ trough', 'same magnitude, no phase: trough moved, depth kept', 'forward-backward: trough moved, depth kept', 'forward-backward: before the spike', 'one-delay rule predicts']}
rows={[narrow, middle, broad].map((c, i) => [`${['narrow', 'middle', 'broad'][i]} (${d2(c.raw_trough_to_peak_ms)} ms)`, `${us(c.causal.trough_shift_us)}, ${d3(c.causal.depth_kept)}`, d2(c.causal.rebound_over_trough), `${us(c['same magnitude, no phase'].trough_shift_us)}, ${d3(c['same magnitude, no phase'].depth_kept)}`, `${us(c['forward-backward'].trough_shift_us)}, ${d3(c['forward-backward'].depth_kept)}`, d3(c['forward-backward'].precursor), us(c.one_delay_rule_us)])} />

<Prose>Run causally, the band does not delay the spike; it reshapes it. The narrow trough keeps {d3(narrow.causal.depth_kept)} of its depth and the rebound after it grows to {d2(narrow.causal.rebound_over_trough)} times the trough, so the spike now looks larger upwards than downwards. For the broad waveform the trough comes {Math.abs(Math.round(broad.causal.trough_shift_us))} µs early and the rebound reaches {d2(broad.causal.rebound_over_trough)} times the trough. At steeper settings the deepest point of the filtered trace is no longer the spike’s trough at all: with a 500 Hz corner and second-order edges, the broad waveform’s deepest point is a lobe the filter made, {ms(steep.causal.deepest_moves_us)} ms after the true trough [ours]. A detector that times the deepest point would time the wrong thing. Over all 27 settings of the lab below (three corners, three orders, three waveforms), this happened in {L1.causal_jumps}; where the trough survived as the deepest point it moved by {us(shiftRange[0])} to {us(shiftRange[1])} [ours].</Prose>

<Prose>The rival that sums a filter up in one number, <strong>the one-delay rule</strong> (“a filter delays by its group delay”, read at the frequency where the spike’s spectrum peaks), predicted shifts of {us(delayRange[0])} to {us(delayRange[1])}. It was off by more than 50 µs in {L1.E1a} of the 27 causal settings [ours]. The <strong>no-change rule</strong>, which assumes the filter does nothing to the spike, is right about time for the zero-phase arms, which moved the trough by at most {fbShift} µs, and wrong about depth everywhere. The one prediction that was exact in every setting needs no model at all: put the waveform itself through the filter and look. With a real chain, that means sending a known test waveform through it.</Prose>

<Prose>Run forward and backward, the trough stays put, but the trace now moves before the spike has begun: by {d3(broad['forward-backward'].precursor)} of the broad spike’s depth here, and by {d3(preRange[0])} to {d3(preRange[1])} of the depth over the 27 settings [ours]. This is the car lifting before the bump in the smoothed film.</Prose>

<Prose>One fault of ours changed these numbers, and is kept in view. The signalling lesson’s waveform, as its program stores it, stops 1.4 ms after the trough, while the broad waveform’s rebound is still at {d2(e1.cut_tail_broad)} of the depth there; the copy drops to zero in one step. Our first run of E1 used that copy. The step made the filters answer as if to a second event: at 300 Hz with second-order edges the broad waveform then showed a filter-made deepest point {ms(cutBroad.causal.deepest_moves_us)} ms late and {d3(cutBroad['forward-backward'].precursor)} of its depth before the spike, and the deepest point was filter-made in {LC.causal_jumps} of 27 settings instead of {L1.causal_jumps}. Every number in this section comes from the same formula on a window from −3 to +6 ms, where every waveform has ended; the lines written beforehand held and failed alike on both [ours].</Prose>

<Prose>Removing the phase alone, without squaring the size, moved the trough by up to {Math.round(L1.E1b)} µs, and the line we wrote down beforehand said it would stay within 20 µs: <strong>that line failed</strong>. The phase alone cost depth in {L1.E1c} of the 27 settings: the causal arm kept less depth than the arm with the same size and no phase every time [ours].</Prose>

<Prose>Published work says the same in two fields. In recordings from rat striatum and monkey pallidum, a causal 300–6000 Hz Butterworth band gave “a lower amplitude trough followed by an additional positive phase”, and the authors recommend “recording wide-band signals followed by zero phase filtering” <Src id="yael17">Yael and Bar-Gad 2017</Src>. In EEG, a simulation with a 30 Hz zero-phase low-pass filter showed that “a neuronal process that actually starts between 150 and 180 ms post-stimulus can appear to start as early as 100 ms” <Src id="vanrullen">VanRullen 2011</Src>; and a reply showed that “causal filtering does not advance the onset of the sin wave, whereas non-causal filtering does” <Src id="rousselet">Rousselet 2012</Src>.</Prose>

<Prose>A later paper from the same group turns the point onto the slow waves recorded beside spikes, the local field potential. A causal filter shifts every frequency by its own amount, so two signals of different frequency are shifted apart: with a 2 Hz high-pass filter, a 5 Hz wave appears “tens of milliseconds” earlier relative to spikes near 1 kHz, whose timing is almost unaltered; a zero-phase filter keeps the timing but cannot run while recording, and running a similar filter over the time-reversed recording afterwards restores it <Src id="yael18">Yael, Vecht and Bar-Gad 2018</Src>. The drawing puts numbers of ours on that case.</Prose>

<PhaseFigure />

<Prose>The neutral wave is the true 5 Hz signal and the ticks are spikes locked to its troughs. The amber wave is the same signal after a second-order Butterworth high-pass at 2 Hz, run forward once: its troughs now come before the spikes. By the filter’s phase, a steady 5 Hz wave is moved {lead5.ms.toFixed(1)} ms earlier, keeping {d3(lead5.gain)} of its size, while a 1 kHz component is moved {(1000 * lead1k.ms).toFixed(2)} µs [ours, on that filter]. A spike timed against the filtered wave therefore looks as if it fired {lead5.ms.toFixed(1)} ms after the trough, when it fired at it.</Prose>

<Prose>One consequence for the signalling lesson’s own result. That lesson works out how much less tissue the broad cell is audible in than the narrow one, with a zero-phase band and its amplitude law of exponent 2; on our grid and full window the same sum gives {pc(tl['forward-backward'].trough['2'])}. The same band run causally gives {pc(tl.causal.trough['2'])} if the detector reads the trough, and {pc(tl.causal['largest deflection']['2'])} if it reads the largest deflection of either sign, because the causal rebound is then larger than the trough [ours].</Prose>

<BandLab />

<Prose>What an engineer does differently. Time spikes and measure their widths on a wide-band recording filtered afterwards with zero phase; then read no onset from it, because zero phase spreads every event backwards. A device that must react while recording has to filter causally: it should be set on the shape the causal filter produces, measured by putting known waveforms through the real chain, not on shapes from offline analysis. When reporting a time or a width, say which filter, which order and which way it was run.</Prose>

<H2>{"7. When adding fails: the same input does less"}</H2>

<Prose>Everything so far assumed a linear system. Electrodes and filters are, to very good accuracy. A membrane driven by small currents is. But synapses do not inject a current.</Prose>

<div className="sys-box">
<Prose><strong>One fact taken ahead of its lesson.</strong> An excitatory synapse opens channels: it adds a conductance <M>{"g_e"}</M> (nS) to the membrane, and the current through those channels is</Prose>
<Equation>{"I = g_e\\,(V - E_e)"}</Equation>
<Prose>with current leaving the cell counted as positive. <M>{"E_e"}</M> is the channels’ <strong>reversal potential</strong>: the voltage at which this current is zero. For excitatory synapses a textbook puts it at about 0 mV <Src id="gerstner"><em>Neuronal Dynamics</em>, section 3.1</Src>, far above the resting potential of about −65 mV <Src id="gerstner"><em>Neuronal Dynamics</em>, section 1.2</Src>. The quantity <M>{"V - E_e"}</M> is called the driving force; this page uses only its size, <M>{"E_e - V"}</M>, the distance still left to climb. Where the reversal potential comes from, and how several conductances share the membrane, is taught in <a href={membrane}>Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance</a>.</Prose>
</div>

<PatchFigure />

<Prose>In the drawing the three branches stand side by side between outside and inside. With the synapse’s switch open, the leak alone holds the cell at −65 mV. Close it, and current flows in through the synaptic conductance, pushed by the distance still left to that branch’s battery at 0 mV. The bars underneath show that distance shrinking as the cell climbs.</Prose>

<Prose>That one fact breaks the doubling test. The closer the voltage comes to <M>{"E_e"}</M>, the less current the same conductance pushes. Hold a conductance <M>{"g_e"}</M> constant beside the leak and the voltage settles where the two currents cancel. Write <M>{"E_L"}</M> for the resting potential (−65 mV, where the leak alone holds the cell), <M>{"g_L"}</M> for the leak’s conductance (nS), and <M>{"\\Delta E = E_e - E_L"}</M> = 65 mV for the distance from rest to the reversal potential and <M>{"\\Delta V"}</M> for how far the cell has moved above rest:</Prose>

<Equation>{"\\Delta V = \\Delta E\\,\\frac{g_e}{g_L + g_e}"}</Equation>

<Prose>while the response measured at rest, which treats the input as a fixed current, predicts</Prose>

<Equation>{"\\Delta V_{\\text{lin}} = \\Delta E\\,\\frac{g_e}{g_L}"}</Equation>

<Prose>Twice the conductance does not give twice the voltage. Dividing the two, the response measured at rest over-predicts by exactly</Prose>

<Equation>{"\\frac{\\Delta V_{\\text{lin}}}{\\Delta V} - 1 = \\frac{\\Delta V}{\\Delta E - \\Delta V}"}</Equation>

<Prose>which depends only on how far the cell sits above rest. It is 10 % at {W.overshoot.ten_percent_at.toFixed(2)} mV, 25 % at {W.overshoot.quarter_at.toFixed(2)} mV and {pc(W.overshoot.at['15'], 1)} at 15 mV [ours]. The same algebra gives the membrane’s effective time constant, <M>{"\\tau_m (1 - \\Delta V / \\Delta E)"}</M>: the depolarized membrane is also quicker, and its corner frequency higher. Turned round, the formula is a hand rule. <strong>The driving-force rule</strong> takes the prediction of the rest response at each moment, <M>{"\\Delta V_{\\text{lin}}(t)"}</M>, and applies the steady state to it moment by moment: <M>{"\\Delta V(t) \\approx \\Delta V_{\\text{lin}}(t) / (1 + \\Delta V_{\\text{lin}}(t)/\\Delta E)"}</M>. It needs no measurement beyond the rest response and the reversal potential.</Prose>

<H3>{"How far does one measured response carry?"}</H3>

<Prose>To see how this plays out with real, fluctuating input, we simulated one patch of membrane: time constant 10 ms <Src id="gerstner"><em>Neuronal Dynamics</em>, 1.3</Src>, rest −65 mV <Src id="gerstner"><em>Neuronal Dynamics</em>, 1.2</Src>, an excitatory conductance that decays with a time constant of 5 ms and reverses at 0 mV <Src id="gerstner"><em>Neuronal Dynamics</em>, 3.1, “e.g., τ=5 ms”</Src>, sized so that one input at rest gives a response peaking at 0.5 mV [choice]. Many inputs arrive at random, lumped into one train of 200 to 3000 inputs a second [choice]. The membrane has no threshold; it never fires. The textbook puts spike initiation “about 20 to 30 mV above the resting potential” <Src id="gerstner"><em>Neuronal Dynamics</em>, 1.2</Src>, so claims on this page stop at 15 mV above rest. Above that, the simulated membrane is a membrane whose spikes are blocked: it appears in the figure below as hollow points, at 2000 Hz in the lab, and in one sentence after it, and in no claim.</Prose>

<Prose>Six ways of predicting the voltage, each told something different:</Prose>
<ul>
<li><strong>the rest response</strong>: the answer to one input at rest, convolved with the input train;</li>
<li><strong>Campbell’s rule</strong>: the same answer used for the mean and spread only, with no convolution: mean = rate × area, variance = rate × the area of its square;</li>
<li><strong>the driving-force rule</strong>: the rest response bent by the formula above;</li>
<li><strong>the averaged response</strong>: an experimenter adds test inputs during the activity, one every 250 ms, and averages the voltage after each, each measured from the 5 ms before it, over 75 to 4,800 test inputs [choice]; used raw, and as a <strong>two-number shape</strong> (size and decay) fitted to the average;</li>
<li><strong>the fitted kernel</strong>: a response fitted by least squares to 20 s of the input train and the voltage at the same rate. It is told the input times, which the averaged response is not; in an experiment that means the inputs are known, as when they are delivered by a stimulator;</li>
<li><strong>mean only</strong>: the true mean voltage, a flat line: the floor every other way must beat.</li>
</ul>
<Prose>Beside them stand two <strong>limits</strong>, not rivals, because no living cell allows them: <strong>twin runs</strong>, which replay the identical background with and without the test inputs, and the answer computed on the mean conductance, which reads the simulation’s own rate. The <strong>trace error</strong> is the root-mean-square error of a prediction divided by the spread (standard deviation) of the true voltage; mean only scores exactly 1. Ten test runs of 4 s at each rate [ours].</Prose>

<OverFigure />

<Prose>The rest response’s error in the mean followed the formula: it differed from <M>{"\\Delta V/(\\Delta E - \\Delta V)"}</M> by at most {d2(100 * Math.max(...claimed.map(r => Math.abs(arm(r, 'rest response').mean_err.median - R[r].formula_overshoot.median))))} percentage points over the four claimed rates ({d2(100 * L2.S1)} at all six, spikes blocked included), and it crossed 10 % between 500 Hz ({pc(arm('500', 'rest response').mean_err.median)}) and 1000 Hz ({pc(arm('1000', 'rest response').mean_err.median)}) [ours].</Prose>

<Table caption="Trace error (root-mean-square error ÷ spread of the true voltage; mean only = 1), median of 10 test runs [ours, simulation]" headings={['input rate', 'mean depolarization', 'rest response', 'driving-force rule', 'fitted kernel', 'averaged response, best of raw and shape at 1,200 test inputs', 'twin runs (a limit)']}
rows={claimed.map(r => [`${r} Hz`, `${d2(R[r].dV.median)} mV`, d3(err(r, 'rest response')), d3(err(r, 'driving-force rule')), d3(err(r, 'fitted kernel')), d3(best(r, '1200')), d3(err(r, 'limit: twin runs'))])} />

<Prose>The plain rivals won. <strong>Near rest the driving-force rule was the best predictor anyone could use</strong>: {d3(err('200', 'driving-force rule'))} at 200 Hz and {d3(err('500', 'driving-force rule'))} at 500 Hz, against {d3(err('200', 'fitted kernel'))} and {d3(err('500', 'fitted kernel'))} for the fitted kernel. The difference was {verdict(R['200'].rule_minus_fitted)} at 200 Hz and {verdict(R['500'].rule_minus_fitted)} at 500 Hz (rule minus fitted kernel {signed3(R['200'].rule_minus_fitted.mean)}, 95 % t interval {ival(R['200'].rule_minus_fitted)}, and {signed3(R['500'].rule_minus_fitted.mean)}, {ival(R['500'].rule_minus_fitted)}; <a href={intervals}>Hypothesis Testing & Confidence Intervals</a> explains the interval; “only just” means that the near end of the interval lies within 0.005 of zero, a wording we chose after seeing the results). At 1000 Hz, {d2(R['1000'].dV.median)} mV above rest, the fitted kernel scored lower ({d3(err('1000', 'fitted kernel'))} against {d3(err('1000', 'driving-force rule'))}), and the difference was {verdict(R['1000'].rule_minus_fitted)} ({ival(R['1000'].rule_minus_fitted)}). At 1500 Hz the fitted kernel was ahead, {verdict(R['1500'].rule_minus_fitted)} ({d3(err('1500', 'fitted kernel'))} against {d3(err('1500', 'driving-force rule'))}; {ival(R['1500'].rule_minus_fitted)}) [ours]. The rule’s weakness is the spread: it under-states the fluctuations, to {d3(arm('1000', 'driving-force rule').sd_ratio.median)} of their true size at 1000 Hz and {d3(arm('1500', 'driving-force rule').sd_ratio.median)} at 1500 Hz, because it does not make the membrane quicker as the formula says it should [ours].</Prose>

<Prose>How the measured arms were scored. Each predicts from what it could know: the fitted kernel around the mean voltage and mean input of its own 20 s fitting run, the averaged response around the voltage just before its test inputs and the input rate of its own runs, the twin runs around their own runs. Our first scoring used the test run’s own mean voltage for these arms, which none of them could know, while the rule had to find the mean itself; an independent check found the difference, and the scoring was changed afterwards. It moved little: the fitted kernel scored {d3(own('200'))}, {d3(own('500'))}, {d3(own('1000'))} and {d3(own('1500'))} the first way, and at 1000 Hz the difference from the rule was then not settled ({ival(R['1000'].rule_minus_fitted_own_mean)}) [ours].</Prose>

<Prose>The averaged response lost to the driving-force rule at every rate and at 75, 300 and 1,200 test inputs; with 4,800 it was still behind at 200, 500 and 1000 Hz and ahead at 1500 Hz ({d3(Math.min(v4800('1500', '4800').raw_rmse_sd.median, v4800('1500', '4800').shape_rmse_sd.median))} against {d3(err('1500', 'driving-force rule'))}, one draw only) [ours]. The fault is not the estimator: on the same membrane driven by currents, where the true answer is known, its error fell from {d3(val('75'))} mV with 75 test inputs to {d3(val('4800'))} mV with 4,800, close to the one-over-square-root law (error × √N {d2(val('75') * Math.sqrt(75))} and {d2(val('4800') * Math.sqrt(4800))}) [ours]. It is the background: each 0.5 mV test answer sits on fluctuations of about a millivolt, and thousands of repeats are needed to see it. Only twin runs, which no cell allows, measured the response cleanly ({d3(err('200', 'limit: twin runs'))} to {d3(err('1500', 'limit: twin runs'))}). Campbell’s rule had the rest response’s errors in the mean and the spread, as it must: it is the rest response’s own statistics.</Prose>

<Prose>This conclusion turned round twice while the experiment was being built, and both turns are part of the result. In our first pilot the response measured during the activity beat everything. That pilot replayed the identical background twice, which is a limit, not a measurement. Measured the honest way, the averaged response then seemed hopeless at every budget, until the baseline turned out to be taken from the whole trace, test answers included; by our estimate that shifted every point of the average down by a few hundredths of a millivolt, and the faulty average scored 0.267 at 200 Hz with 1,200 test inputs (a pilot, kept with the lesson’s teaching record), where the repaired one scores {d3(R['200'].averaged['1200'].raw_rmse_sd.median)} raw. With each test input’s baseline taken from the 5 ms before it, the numbers above are the ones that stand.</Prose>

<CarryLab />

<Prose>What an engineer does differently: near rest, bend the rest response by the driving force; that costs nothing. Once the cell sits well above rest and the input times are known, fit the response to inputs and voltage together. Averaging test inputs during ongoing activity needs thousands of repeats before it helps. And whatever is used, say at which operating point it was measured: a response is a fact about a state, not about a cell.</Prose>

<Prose>At 3000 Hz the simulated membrane sat {d2(R['3000'].dV.median)} mV above rest, where a real cell would be firing. There, a membrane whose spikes are blocked, the rest response over-predicted the mean by {pc(arm('3000', 'rest response').mean_err.median)} [ours].</Prose>

<H2>{"8. When the answer depends on the last input: the synapse that tires"}</H2>

<Prose>A second way a synapse breaks the rules. At many synapses a spike that comes soon after another releases less transmitter: the synapse tires and recovers. A textbook model writes the release probability <M>{"P_{\\text{rel}}"}</M> (as in <a href={signalling}>Neurons, Synapses & Neural Signaling</a>) as recovering towards its resting value with a time constant <M>{"\\tau_P"}</M> and losing a share at each spike, “the parameter f<sub>D</sub> with 0&lt;f<sub>D</sub>&lt;1 controls the amount of depression per spike” <Src id="gerstner"><em>Neuronal Dynamics</em>, section 3.1, equation 3.8</Src>. We write that share <M>{"\\varphi"}</M>, because <M>{"f"}</M> is a frequency here. The text’s figure uses <M>{"\\tau_P"}</M> = 500 ms for a depressing synapse <Src id="gerstner"><em>Neuronal Dynamics</em>, figure 3.3</Src> and gives no value for the share; we try <M>{"\\varphi"}</M> = 0.2, 0.5 and 0.8 [choice]. The model goes back to a study of pairs of connected pyramidal neurons in the neocortex, which keeps the transmitter’s resources in three states (ready, in use, recovering) and lets each spike use a fixed fraction of the ready resources; its fits to two connections gave a recovery time constant of 800 ms with a fraction of 0.67 per spike, and 450 ms with 0.55 <Src id="tsodyks">Tsodyks and Markram 1997, Figure 1</Src>. That fraction plays the part of our <M>{"\\varphi"}</M> [ours: in both models each spike removes a fixed share of what is ready], so the measured connections sit between our middle and our strongest choice, and their recovery is slower than the textbook’s 500 ms. In the five parts that <a href={plasticity}>Plasticity, Sensory Systems & Motor Systems</a> asks of every change: what changes is <M>{"P_{\\text{rel}}"}</M>; by how much is the share below; over what time and for how long, <M>{"\\tau_P"}</M>; in what preparation, none: it is a model.</Prose>

<TireFigure />

<Prose>In the drawing each spike takes a share of what the terminal is ready to release, and the gap to the next spike is too short to win it all back, so the answers shrink until loss and recovery balance.</Prose>

<Prose>Run the three tests of section 2 on this synapse, with its answers passed through the membrane at rest. The delay test passes exactly: the largest gap between a train and the same train 137 ms later, shifted back, was {T3['0.5'].delay_gap_mV.toExponential(0)} mV, rounding error [ours]. Nothing in the model looks at a clock. The adding test fails: for two independent 10 Hz trains, the two answers added were {d3(T3['0.2'].sum_over_joint)}, {d3(T3['0.5'].sum_over_joint)} and {d3(T3['0.8'].sum_over_joint)} times the answer to both trains together, for <M>{"\\varphi"}</M> = 0.2, 0.5 and 0.8; a synapse that does not tire gave exactly {d3(T3['0.0'].sum_over_joint)} [ours]. So the tiring synapse is time-invariant but not linear. Its answer to a spike depends on the spikes before it: two spikes 50 ms apart give a second answer of <M>{"1 - \\varphi\\, e^{-\\Delta/\\tau_P}"}</M> of the first, {d3(P3['0.5']['50'])} at <M>{"\\varphi"}</M> = 0.5 [ours].</Prose>

<Prose>For a random train at rate <M>{"R"}</M> (Hz) the average share works out to <M>{"1/(1 + \\varphi R \\tau_P)"}</M> [ours, derived: a random train finds the synapse, on average, in its average state]. So the response to the first spike over-predicts the train’s mean by the factor <M>{"1 + \\varphi R \\tau_P"}</M>: at 20 Hz that is {W.tiring['0.2'].overshoot_20Hz.toFixed(0)}, {W.tiring['0.5'].overshoot_20Hz.toFixed(0)} or {W.tiring['0.8'].overshoot_20Hz.toFixed(0)}, by the choice of <M>{"\\varphi"}</M>. The plain repair is one number: the first response times the average share at that rate.</Prose>

<TiringFigure />

<Prose>The line we wrote beforehand said that ten simulated trains of 60 s would match the formula within 1 % at every rate. <strong>It failed</strong>: the largest gap was {pc(e3.lines.E3b_worst_rel_gap, 2)}. Two explanations were tested afterwards, not planned, at 5, 10 and 50 Hz: the spread between only ten trains, and the synapse starting rested at the beginning of each train. With 100 other trains alone the gaps still reached {pc(Math.max(...Object.values(A100).map(v => Math.abs(v.rel_gap))), 2)}; leaving out the first second of each train as well brought every gap within {pc(lateGap, 2)} [ours].</Prose>

<Prose>One more kind of failure is worth naming, with no number because none of ours measures it. Suppose an electrode’s coupling to the tissue changes over weeks. The same spike then gives a different answer in week one and week six, and the delay test fails: that system is truly time-varying. Long-term recordings live with this; <a href={chronic}>Neural Interface Materials, Mechanics and Foreign-Body Response</a> takes up why the tissue around an implant changes.</Prose>

<H2>{"9. Stability, in one paragraph"}</H2>

<Prose>A system is <strong>stable</strong> if its response to one event dies away: the sum of the sizes of <M>{"h"}</M> is finite. A loop that feeds back a share <M>{"a"}</M> of its output at each pass has the response <M>{"1, a, a^2, \\ldots"}</M>, which sums to <M>{"1/(1-a)"}</M> when <M>{"|a| < 1"}</M> and grows without end otherwise. <a href={plasticity}>Plasticity, Sensory Systems & Motor Systems</a> meets the same arithmetic in a person and a device that both correct the same error: their two rates add, and the pair settles only while the sum stays below 2, which is the condition <M>{"|a| < 1"}</M> for that loop’s share <M>{"a"}</M> = 1 − (sum of rates). A device that is stable on the bench can be unstable against a person.</Prose>

<LoopFigure />

<Prose>In the drawing each pass round the loop multiplies by <M>{"a"}</M>: the response is the row of bars 1, <M>{"a"}</M>, <M>{"a^2"}</M>, …, which dies away only while <M>{"a"}</M> is smaller than 1 in size.</Prose>

<H2>{"What held and what did not"}</H2>

<Prose>The lines we wrote down before the final runs, as the programs printed them. Two failed, E1b and E3b, and both are reported above where they belong; every line of E2 held.</Prose>

<Program file="finals.txt" language="text" />

<Prose>The programs, and their full outputs:</Prose>
<Program file="systems.py" />
<Program file="e1_band.py" />
<Program file="e2_membrane.py" />
<Program file="e2.stdout.txt" language="text" />
<Program file="e3_synapse.py" />

<H2>{"The answer"}</H2>

<Prose>Can a single measured response tell you what every other input will do? For a linear, time-invariant system, yes, by convolution; the three tests of section 2 say whether a system is one.</Prose>
<ol>
<li>A filter reshapes a spike rather than delaying it. Run causally, the 300–6000 Hz band kept {d3(narrow.causal.depth_kept)} of the narrow trough and, for the broad waveform made its rebound {d2(broad.causal.rebound_over_trough)} times its trough; the one-delay rule missed by more than 50 µs in {L1.E1a} of 27 settings. Forward and backward, the trough stays but up to {d3(preRange[1])} of the depth appears before the spike. The only exact prediction is the no-model one: put a known waveform through the chain [ours].</li>
<li>A membrane fed by synapses is linear only near where its response was measured: the rest response over-predicts the mean by <M>{"\\Delta V/(\\Delta E - \\Delta V)"}</M>, 10 % at {W.overshoot.ten_percent_at.toFixed(2)} mV. Trace error of the free driving-force rule against the fitted kernel, which is told the input times: {claimed.map(r => `${d3(err(r, 'driving-force rule'))} against ${d3(err(r, 'fitted kernel'))} at ${r} Hz (${R[r].rule_minus_fitted.mean < 0 ? 'rule ahead' : 'kernel ahead'}, ${verdict(R[r].rule_minus_fitted)})`).join('; ')}. The averaged response stayed behind the rule within 1,200 test inputs at every rate [ours].</li>
<li>A tiring synapse passes the delay test and fails the adding test; its first response over-predicts a train by <M>{"1 + \\varphi R \\tau_P"}</M>, {W.tiring['0.5'].overshoot_20Hz.toFixed(0)} at 20 Hz for <M>{"\\varphi"}</M> = 0.5 [ours].</li>
</ol>

<Table caption="Seven ways to predict a response, and where each is enough [ours]" headings={['way of predicting', 'what it needs', 'where it is enough', 'where it misleads, with the number']} rows={[
  ['no-change rule', 'nothing', 'timing after a zero-phase filter (trough moved at most ' + fbShift + ' µs)', `depth everywhere; and onsets: up to ${d3(preRange[1])} of the depth before the spike`],
  ['one-delay rule', 'the filter’s group delay', 'nowhere on our spikes', `off by more than 50 µs in ${L1.E1a} of 27 causal settings`],
  ['test waveform through the chain', 'the chain and a known waveform', 'every filter setting (exact by construction)', 'nowhere for a linear chain'],
  ['rest response, convolved', 'one response at rest', `within 10 % below ${W.overshoot.ten_percent_at.toFixed(2)} mV above rest`, `${pc(arm('1500', 'rest response').mean_err.median)} too high at 1500 Hz (${d2(R['1500'].dV.median)} mV)`],
  ['driving-force rule', 'the rest response and the reversal potential', `best at 200 and 500 Hz (${d3(err('200', 'driving-force rule'))}, ${d3(err('500', 'driving-force rule'))})`, `spread too small: ${d3(arm('1500', 'driving-force rule').sd_ratio.median)} of the truth at 1500 Hz`],
  ['fitted kernel', 'known input times and 20 s of voltage at that state', `best at 1000 Hz (${d3(err('1000', 'fitted kernel'))}, ${verdict(R['1000'].rule_minus_fitted)}) and 1500 Hz (${d3(err('1500', 'fitted kernel'))})`, `behind the rule near rest (${d3(err('200', 'fitted kernel'))} at 200 Hz)`],
  ['averaged response', 'test inputs during the activity', `ahead of the rule with 4,800 test inputs at 1500 Hz (one draw), still behind the fitted kernel’s ${d3(err('1500', 'fitted kernel'))}`, `behind the rule at every rate within 1,200 test inputs (${d3(best('200', '1200'))} at 200 Hz)`],
]} />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>None of these is answered above, in a figure, a program output or any state the labs can reach.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A convolution by hand"}</H3>
<Prose>Inputs of 1, 0 and 2 arrive at 0, 1 and 2 ms. One input’s response is 3, 2 and 1 mV at lags 0, 1 and 2 ms. Write the output with its time axis, say when it peaks, and reproduce it with <code>numpy.convolve</code>, naming the time of each index.</Prose>
<details><summary>Hint</summary><Prose>Each output value at step n sums input k times response at n − k. The output has 3 + 3 − 1 values.</Prose></details>
<details><summary>Solution</summary><Prose>3, 2, 7, 4, 2 mV at 0, 1, 2, 3, 4 ms; the peak is at 2 ms, when the large input’s first copy meets the tail of the first. <code>numpy.convolve([1, 0, 2], [3, 2, 1])</code> gives the same list; index n is n ms after the first input.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A slower membrane"}</H3>
<Prose>A cell has a membrane time constant of 25 ms. Where is its corner, and what share of a 50 Hz wave survives?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 4 with τ<sub>m</sub> in seconds.</Prose></details>
<details><summary>Solution</summary><Prose>The corner is 1/(2π × 0.025) = 6.37 Hz. At 50 Hz, 2π × 50 × 0.025 = 7.85, and 1/√(1 + 7.85²) = 0.126.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A detector that squares"}</H3>
<Prose>A detector squares the voltage and averages it over the last 1 ms. Run the three tests of section 2 on it.</Prose>
<details><summary>Hint</summary><Prose>Try an input of size 1 and of size 2. Then try two inputs that overlap in time.</Prose></details>
<details><summary>Solution</summary><Prose>Doubling the input gives four times the output, so the doubling test fails; two overlapping inputs give an extra cross term, so the adding test fails. The detector looks at no clock, so the delay test passes. It is time-invariant but not linear, like the tiring synapse.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. A synapse that changes nothing on its own"}</H3>
<Prose>An inhibitory synapse reverses exactly at the resting potential, −65 mV. What does its response at rest predict for it alone? What does it do to an excitatory input that arrives at the same moment? Which of the three tests fails?</Prose>
<details><summary>Hint</summary><Prose>At rest its current is g<sub>i</sub>(V − E<sub>i</sub>) with V = E<sub>i</sub>. Then add a second conductance and look at where the voltage settles.</Prose></details>
<details><summary>Solution</summary><Prose>Alone at rest it passes no current, so its response at rest is zero, and a linear model would say it does nothing. With an excitatory input it adds to the conductance that the excitatory current must charge against, so the excitatory answer is smaller. The adding test fails: zero plus the excitatory answer is not the answer to both. <a href={membrane}>Membrane Biophysics</a> calls this shunting.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A regular train"}</H3>
<Prose>A tiring synapse loses a share 0.4 of its release at each spike and recovers with τ<sub>P</sub> = 300 ms. It is driven by a perfectly regular train at 8 Hz. What share of the first answer does each spike give once the train has settled?</Prose>
<details><summary>Hint</summary><Prose>Just before a spike the synapse has share P. It drops to (1 − 0.4)P, then recovers towards 1 for 125 ms. In the settled train it is back at P.</Prose></details>
<details><summary>Solution</summary><Prose>With e = exp(−0.125/0.3) = 0.659, P = (1 − e)/(1 − 0.6e) = 0.341/0.605 = 0.564.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A trigger within half a millisecond"}</H3>
<Prose>A device must trigger a pulse within 0.5 ms of a spike’s trough. Which of the three ways of running the band can it use, and what must its builder measure before setting its threshold?</Prose>
<details><summary>Hint</summary><Prose>Ask which runs need samples that have not arrived yet.</Prose></details>
<details><summary>Solution</summary><Prose>Only the causal run: the other two use the future, the forward-backward run the whole recording. The builder must put known waveforms of the widths expected through the real causal chain and set the threshold, and the polarity, on what comes out. For broad waveforms the deepest point may be the filter’s own lobe, which comes too late.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A loop"}</H3>
<Prose>A loop passes 80 % of its output back to its input 5 ms later. What is the total of its response to one event? What happens at 110 %?</Prose>
<details><summary>Hint</summary><Prose>The response is 1, 0.8, 0.8², … at 0, 5, 10, … ms.</Prose></details>
<details><summary>Solution</summary><Prose>The sum is 1/(1 − 0.8) = 5. At 110 % each pass is larger than the last and the response grows without end: the loop is unstable.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch1.S3.html"><em>Neuronal Dynamics</em>, section 1.3</a>: the membrane as a linear filter, from the pulse to the convolution integral to the Fourier picture, in a free official edition.</li>
<li>Yael and Bar-Gad (2017), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0174790">Filter based phase distortions in extracellular spikes</a>: what a causal spike band does to recorded spikes, and how to undo it.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except the two papers of 1997 and 2018, read on 29 December 2026. Where only part of a text was read, that is said.</Prose>
<ul>
<li id="ref-gerstner">Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch1.S2.html"><em>Neuronal Dynamics</em></a>, free official edition, sections 1.2, 1.3 and 3.1. Rest “about –65 mV”; spike initiation “about 20 to 30 mV above the resting potential”; the passive membrane as “a linear differential equation” with τ<sub>m</sub> “in the range of 10ms”; the “impulse-response function”; synaptic conductance “e.g., τ=5 ms”; excitatory reversal “E<sub>syn</sub> ≈ 0”; the depression equation 3.8 and τ<sub>P</sub> = 500 ms in figure 3.3. Textbook values.</li>
<li id="ref-yael17">Yael and Bar-Gad (2017), <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0174790">Filter based phase distortions in extracellular spikes</a>, <em>PLoS ONE</em> 12: e0174790. Recordings from rat striatum and monkey globus pallidus externus; “a 4-pole Butterworth bandpass (300–6000 Hz)”.</li>
<li id="ref-vanrullen">VanRullen (2011), <a href="https://www.frontiersin.org/articles/10.3389/fpsyg.2011.00365/full">Four common conceptual fallacies in mapping the time course of recognition</a>, <em>Frontiers in Psychology</em> 2: 365. The section on filtering; a simulation with a 30 Hz low-pass filter.</li>
<li id="ref-rousselet">Rousselet (2012), <a href="https://www.frontiersin.org/articles/10.3389/fpsyg.2012.00131/full">Does filtering preclude us from studying ERP time-courses?</a>, <em>Frontiers in Psychology</em> 3: 131. Text and appendix; its tables were not read.</li>
<li id="ref-mne">MNE-Python, <a href="https://mne.tools/stable/auto_tutorials/preprocessing/25_background_filtering.html">Background information on filtering</a>. First 100,000 characters read: zero-phase filtering “does not delay the timing of events”.</li>
<li>The signalling lesson’s programs, <a href="/learn-code/signalling/README.md">public/learn-code/signalling</a>: the waveform and the band’s frequency weight, copied.</li>
<li id="ref-tsodyks">Tsodyks and Markram (1997), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC19580/">The neural code between neocortical pyramidal neurons depends on neurotransmitter release probability</a>, <em>PNAS</em>. Read on 29 December 2026, full text: the model of resources in three states, each spike using a fraction U<sub>SE</sub> of the recovered ones; Figure 1’s fits, τ<sub>rec</sub> = 800 ms with U<sub>SE</sub> = 0.67, and 450 ms with 0.55. Fits of a model to two connections, not general values.</li>
<li id="ref-yael18">Yael, Vecht and Bar-Gad (2018), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5952323/">Filter-based phase shifts distort neuronal timing information</a>, <em>eNeuro</em>. Read on 29 December 2026, full text: phase shifts that depend on frequency; with a 2 Hz high-pass filter a 5 Hz wave appears “tens of milliseconds” early relative to spikes near 1 kHz; zero-phase filtering cannot run online; filtering the time-reversed signal offline restores the timing.</li>
<li>Unread, so nothing here rests on it: the Neuromatch tutorials on synapses, whose page was not found on 27 December 2026; they would have given a second teaching form of the depression model.</li>
<li><a href={files + 'README.md'}>How to run the programs</a>, <a href={files + 'e1.stdout.txt'}>E1’s full output</a>, <a href={files + 'e3.stdout.txt'}>E3’s full output</a> and <a href={files + 'data-provenance.md'}>where each number comes from</a>.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now run the doubling, adding and delay tests on a system; build an output from shifted copies of a response, by hand and with a program, with the time axis right; read a frequency response and find a first-order corner; say what a causal and a zero-phase filter each do to a spike, and which one a device can use; derive the over-prediction <M>{"\\Delta V/(\\Delta E - \\Delta V)"}</M> of a response measured at rest; and say why a tiring synapse is time-invariant but not linear.</Prose>
<Prose>And you can name the plain ways that won. For a filter, no model at all: a known waveform through the chain was exact where the one-delay rule failed in {L1.E1a} of 27 settings. For a membrane near rest, the free driving-force rule ({d3(err('200', 'driving-force rule'))} at 200 Hz, ahead of the fitted kernel’s {d3(err('200', 'fitted kernel'))}); further from rest, the kernel fitted from known input times ({d3(err('1500', 'fitted kernel'))} at 1500 Hz against the rule’s {d3(err('1500', 'driving-force rule'))}); and averaging test inputs during the activity behind the rule at every rate within 1,200 of them.</Prose>
<Prose>In one line: a response is a fact about a state; measure it where you will use it, or bend it by what you know.</Prose>
<Prose>Lessons that continue from here: <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a> for what happens when the voltage becomes numbers; <a href={membrane}>Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance</a> for the reversal potential and several conductances at once; <a href={hh}>Hodgkin-Huxley & Leaky Integrate-and-Fire Models</a> for the threshold this page left out; <a href={cable}>Cable Theory and Multicompartment Neuron Models</a> for a membrane that is not one patch; <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a> for spectra of recordings; <a href={estimation}>State Estimation and System Identification for Neural Dynamics</a> for fitting responses properly; <a href={hemo}>Neurovascular Coupling and Indirect Measures of Neural Activity</a>, where a blood-flow signal is the same convolution with a much slower response; and <a href={odes}>Ordinary Differential Equations & Linear Systems</a> and <a href={vectors}>Vectors, Matrices & Tensor Operations</a> for the mathematics underneath. <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> places all of this in the field.</Prose>
</section>
</div>,
};

export default lessonDefinition;
