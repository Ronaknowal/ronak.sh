import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ChainFigure, CouplingFigure, DeviceFigure, DensityFigure, DiffFigure, FinalsFigure, LadderFigure, MuxFigure, NefFigure, RuleFigure, StagesFigure, WindowFigure, WorldFigure } from '../../components/lesson-labs/neurofrontend-reading-flow/NfeFigures.jsx';
import { BudgetLab, LadderLab, SettleLab } from '../../components/lesson-labs/neurofrontend-reading-flow/NfeLabs.jsx';
import { Table } from '../../components/lesson-labs/neurofrontend-reading-flow/NfeShared.jsx';
import { bench, budget, finals } from '../neuro-frontend-results.js';
import { recovery } from '../neuro-frontend-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-frontend/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in Technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'),
  systems = topic('signals-and-systems-for-neuroengineering'), signalling = topic('neurons-synapses-neural-signaling'), glia = topic('neural-cell-biology-glia-myelin-metabolism-and-the-blood-brain-barrier'),
  interfaces = topic('electrode-tissue-interfaces-impedance-and-electrochemistry'), noiseRow = topic('neural-recording-noise-referencing-grounding-and-interference'),
  embedded = topic('embedded-processing-fpga-pipelines-and-real-time-neural-firmware'), telemetry = topic('wireless-neural-telemetry-power-budgets-and-thermal-constraints'),
  stimulation = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), eeg = topic('eeg-event-related-potentials-and-meg-measurement');

const practiceCode = '/learn-code/neuro-frontend/practice.py', practiceOut = '/learn-code/neuro-frontend/practice.stdout.txt';
/* Every computed number is read from neuro-frontend-results.js and rounded once, here. */
const d0 = v => v.toFixed(0), d1 = v => v.toFixed(1), d2 = v => v.toFixed(2), d3 = v => v.toFixed(3);
const sg = (v, d = 3) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(d)}`);
const pc = (v, d = 1) => (100 * v).toFixed(d);
const S = finals.summary, B = budget, NT = B.noise.table, OF = B.noise.offsets, HP = B.highpass, BI = B.bits, ST = B.settle;
const mod = arm => S[arm].mod;
const iv3 = d => `${sg(d.mean)} [${sg(d.low)}, ${sg(d.high)}]`;
const iv = arm => `${sg(mod(arm).mean)} [${sg(mod(arm).low)}, ${sg(mod(arm).high)}]`;
const line = id => finals.lines.find(l => l.line === id);
const failed = finals.lines.filter(l => !l.passed).map(l => l.line);
const nt = (band, e, a, leak = 'none') => NT[`${band}|${e}|${leak}|${a}`];
const wire = nt('300-5000', '1.2 Mohm wire', 'INA128');
const ratio128 = wire.current / wire.voltage;
const unc = finals.events.filter(e => e.f_l !== 0.1 && !e.censored && e.rule > 0);
const gaps = unc.map(e => Math.abs(e.sim - e.rule) / e.rule).sort((a, b) => a - b);
const over3 = gaps.filter(g => g > 0.03).length, medianGap = gaps[Math.floor(gaps.length / 2)];
const censored = finals.events.filter(e => e.censored).length;
const slow = finals.events.filter(e => e.f_l === 0.1 && !e.censored);
const slowWorst = slow.reduce((w, e) => (e.sim - e.rule > w.sim - w.rule ? e : w));
const blindRule = (dv, fl) => HP.blind[`${fl}|${dv}`];
const T = finals.template, WL = finals.widthLoss;
const mvOf = v => (v >= 1 ? `${+v.toPrecision(3)} V` : v >= 1e-3 ? `${+(v * 1e3).toPrecision(3)} mV` : `${+(v * 1e6).toPrecision(3)} µV`);
const span = (lo, hi) => (mvOf(lo) === mvOf(hi) ? mvOf(lo) : `${mvOf(lo)} to ${mvOf(hi)}`);
const offRow = (e, a) => { const o = OF[`${e}|${a}`]; return o.lo_typ === null ? `whether typical or guaranteed not stated; ${span(o.lo_max, o.hi_max)}` : `${span(o.lo_typ, o.hi_typ)} (at the maximum ${span(o.lo_max, o.hi_max)})`; };

const stageRows = B.stages.rows.map(r => [String(r.g1), d2(r.sigma), `${sg(100 * r.over, 1)} %`]);
const cmrrRows = B.cmrr.rows.map(r => [r.dz >= 1e6 ? `${d0(r.dz / 1e6)} MΩ` : `${d0(r.dz / 1e3)} kΩ`, `${d1(r.uv_per_v)} µV`, `${d1(r.db)} dB`]);
const ELS = [['10 kohm scalp', '10 kΩ scalp contact'], ['67 kohm site', '67 kΩ array site'], ['1.2 Mohm wire', '1.2 MΩ wire'], ['5 Mohm tip', '5 MΩ tip']];
const noiseRows = ELS.map(([k, name]) => [name, ...['INA128', 'INA333', 'Intan'].map(a => { const r = nt('300-5000', k, a); return `${d2(r.voltage)} / ${r.current < 0.01 ? r.current.toFixed(3) : d2(r.current)}`; })]);
const lowRows = ['67 kohm site', '1.2 Mohm wire', '5 Mohm tip'].map(k => [ELS.find(x => x[0] === k)[1], ...['INA128', 'INA333'].map(a => `${d1(nt('1-300', k, a).current)} / ${d1(nt('1-300', k, a, '100M').current)}`)]);
const offRows = ELS.map(([k, name]) => [name, ...['INA128', 'INA333', 'Intan'].map(a => offRow(k, a))]);
const flickerRows = [0, 10, 100, 1000].map(f => [`${f} Hz`, d3(B.flicker[`${f}|1-300`]), d3(B.flicker[`${f}|300-5000`])]);
const bitRows = [[5, '±5 mV (offset removed first)'], [100, '±100 mV'], [175, '±175 mV (our world’s largest)'], [400, '±0.4 V (the allowed offset)']]
  .map(([mv, name]) => [name, ...['12.9', '10', '2.4'].map(f => d2(BI.rows[`${f}|${mv}`]))]);
const spanRows = ['6.4', '50', '200', '400'].map(s => [`±${s} mV`, d1(BI.spans[s].gain), ...['12', '14', '16'].map(b => (BI.spans[s][`step${b}`] < 1 ? BI.spans[s][`step${b}`].toFixed(3) : d1(BI.spans[s][`step${b}`])))]);
const hpRows = ['0.1', '1', '10', '300'].map(f => [`${f} Hz`, d3(HP.gain[f]['1']), d3(HP.gain[f]['10']), ...['10', '30', '50', '100'].map(v => { const t = HP.blind[`${f}|${v}`]; return t >= 1 ? `${d2(t)} s` : `${d1(1000 * t)} ms`; })]);
const planRows = [
  ['AC 0.1 Hz', 'offset removed first, f_L 0.1 Hz'], ['AC 1 Hz', 'removed first, f_L 1 Hz'], ['AC 10 Hz', 'removed first, f_L 10 Hz'], ['AC 300 Hz', 'removed first, f_L 300 Hz'],
  ['AC 0.1 Hz reset', 'f_L 0.1 Hz, reset on the first clipped sample (best case)'], ['AC 1 Hz reset', 'f_L 1 Hz, reset (best case)'], ['AC 10 Hz reset', 'f_L 10 Hz, reset (best case)'], ['AC 300 Hz reset', 'f_L 300 Hz, reset (best case)'],
  ['AC 0.1 Hz reset 10 ms late', 'f_L 0.1 Hz, reset 10 ms after clipping'],
  ['AC 0.1 Hz span 20 mV', 'f_L 0.1 Hz, gain turned down to ±20 mV'], ['AC 0.1 Hz span 50 mV', 'f_L 0.1 Hz, gain turned down to ±50 mV'], ['AC 0.1 Hz span 100 mV', 'f_L 0.1 Hz, gain turned down to ±100 mV'],
  ['DC 200 mV 20 bits', 'offset converted, ±200 mV, 20 bits'], ['DC 200 mV 16 bits', 'converted, ±200 mV, 16 bits'], ['DC 200 mV 14 bits', 'converted, ±200 mV, 14 bits'], ['DC 200 mV 12 bits', 'converted, ±200 mV, 12 bits'],
  ['DC 400 mV 16 bits', 'converted, ±0.4 V, 16 bits'], ['DC 100 mV 16 bits', 'converted, ±100 mV, 16 bits'], ['DC at the AC gain', 'converted at the gain of the first chain (±6.4 mV)'],
].map(([arm, name]) => [name.replace('f_L', 'corner'), iv(arm), `${pc(S[arm].clipped, 2)}\u00a0%`, d2(S[arm].otherOwn), `${sg(100 * S[arm].thresholdRel, 1)} %`]);
const rateRows = [['1 jump: AC 0.1 Hz', '1 jump in 10 s'], ['AC 0.1 Hz', '4 jumps (the main world)'], ['10 jumps: AC 0.1 Hz', '10 jumps'], ['10 mV jumps: AC 0.1 Hz', 'four jumps of 10 mV'], ['50 mV jumps: AC 0.1 Hz', 'four jumps of 50 mV']]
  .map(([arm, name]) => [name, iv(arm), iv(arm.replace('AC 0.1 Hz', 'AC 1 Hz')), `${sg(mod(arm + ' reset').mean)} / ${sg(mod(arm.replace('AC 0.1 Hz', 'AC 1 Hz') + ' reset').mean)}`]);
const templateRows = ['0.35', '0.6', '0.9'].map(w => [d3(T[w].ttp), d1(T[w].depth_ref), d1(T[w].depth_300), d3(T[w].ratio)]);
const widthRows = Object.entries(WL).map(([k, v]) => [k, String(v.cells), sg(v.mean)]);
const LINE_TEXT = {
  L1: 'coupled at 0.1 Hz with 4 jumps: change in spikes found ≤ −0.10, interval below 0',
  L2: 'a reset at every corner brings the change within 0.01 of the reference',
  L3: 'the recovery rule within 3 % on every jump not cut short by the next, corners 1 and 10 Hz',
  L4: 'coupled at 1 Hz: the rule’s blind share per world within 10 % of the simulation',
  L5: 'converted over ±200 mV with 16 bits: change within 0.02',
  L6: 'the bits rule at its boundary: own threshold more than 10 % off at 14 bits, within 6 % at 16 bits',
  L7: '12 bits: other detections at least 10 times the reference’s',
  L8: 'gain turned down to ±50 mV: clipped ≤ 1 % and change within 0.02',
  L9: 'the 300 Hz corner without jumps loses ≥ 0.03',
  L10: 'bench floor at 16 bits over 20 bits, ±200 mV: salt water rises ≥ 5 %, tissue < 1 %',
  L11: 'jump rate: the 0.1 Hz loss grows from 1 to 4 to 10 jumps; the reset within 0.01 at every rate',
  L12: 'jump size: the 0.1 Hz loss larger at 50 mV than at 10 mV; the reset within 0.01 at both',
  L13: 'the 300 Hz cause: broader spikes lose more trough depth, and in the chain without jumps broad cells lose more spikes than narrow ones',
};
const plainValue = v => v.replace(/(^|[\s(\[:,])-(?=\d)/g, '$1−').replace(/AC (\d+) Hz reset/g, 'reset at $1 Hz').replace(/largest relative gap/g, 'largest gap');
const lineRows = finals.lines.map(l => [l.line, LINE_TEXT[l.line], l.passed ? 'passed' : 'failed', plainValue(l.value)]);

const lessonDefinition = {
  title: 'Biopotential Amplifiers, Analog Front Ends and ADC Design',
  readTime: '~75 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nfe-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Physical Units and Circuit Foundations for Neural Engineering (the share, the floor, the electrode as a circuit, decibels); Sampling, Aliasing and Quantization in Neural Recordings (the converter’s step and span, the step-below-floor rule); Electrode-Tissue Interfaces, Impedance and Electrochemistry (the electrode’s DC resistance and offset). The page also uses the first-order high-pass of Signals and Systems for Neuroengineering and the spike and detector of Neurons, Synapses & Neural Signaling, and says what it needs from each.">Trace a microvolt electrode voltage through the amplifier chain to the converter: where the gain must go, what the electrode’s offset forces on the design, what one datasheet noise number hides, how long a coupled amplifier is blind after a jump, and how long a shared converter must wait between channels.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 12 and leave out section 13, which is marked “Deeper”.</Prose>

<Prose>An electrode in tissue delivers spikes of 60 to 200 µV (microvolts) that ride on a standing offset of up to a tenth of a volt, and in our simulated world that offset jumps by 5 to 50 mV when the electrode moves. Those jump sizes are an invented [choice]: no source we read gives sizes or rates of such jumps. A widely used headstage chip promises 2.4 µV r.m.s. of noise, a gain of 192, 16 bits and an input range of ±5 mV [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7]. Where must the gain go, what must happen to the offset before it, and which number on which datasheet is the one that actually limits this recording?</Prose>

<Prose>Every number on this page carries a mark. <strong>[source: …]</strong> is a number read in a document, named at the claim and linked to its entry in the technical references, with its kind: a datasheet (with “typical” or a bound and its conditions), a paper, a review. <strong>[choice]</strong> is a number we picked. <strong>[ours]</strong> is our own arithmetic or simulation. We recorded nothing ourselves, and nothing here is a claim about a patient or about the safety of any device.</Prose>

<Prose>The short answer, which the page earns. <strong>Gain does not make a recording quieter; it decides which noise counts.</strong> Each stage’s noise is divided by all the gain in front of it, so once the first stage’s gain is large the first stage alone sets the floor, and more gain only spends room. <strong>The offset decides the architecture.</strong> Between a gain so large that the offset clips and a gain so small that the converter’s step rises above the floor lies a window, and its width is set by one line, the <strong>bits rule</strong>: a converter needs at least log₂(2 × largest excursion ÷ floor) bits. Removing the offset before the gain needs few bits, and has a price paid in time: a coupled amplifier that meets a jump larger than its span is blind for a time the <strong>recovery rule</strong> gives, τ·ln(jump ÷ limit). In our ten simulated worlds, four jumps per 10 seconds cost a chain coupled at 0.1 Hz {d3(-mod('AC 0.1 Hz').mean)} of the spikes it would otherwise find. A reset on the first clipped sample, the best case of a reset, brought that back to {sg(mod('AC 0.1 Hz reset').mean)}. Two plain rivals did as well: <strong>turn the gain down</strong> (a span of ±50 mV, {sg(mod('AC 0.1 Hz span 50 mV').mean)}) and <strong>convert the offset</strong> with 16 bits over ±200 mV ({sg(mod('DC 200 mV 16 bits').mean)}); with 12 bits the detector fired {d1(S['DC 200 mV 12 bits'].otherOwn)} times a second on noise. And which datasheet number limits you depends on the electrode: an amplifier quoted at 8 nV/√Hz makes {d1(wire.current)} µV r.m.s. through its current noise on a 1.2 MΩ wire, {d0(ratio128)} times its voltage figure, and its bias current puts millivolts of offset on the same wire before that.</Prose>

<Prose>Three of our thirteen pre-written success lines failed, and the page says where: a reset did not rescue the 300 Hz corner, which loses spikes through its filter whether or not the electrode jumps; the recovery rule missed by more than 3 % on {over3} of {unc.length} jumps; and on the bench the floor did not grow with a coarse step as we predicted, for a reason a later check traced to where our standing offset happened to sit on the converter’s codes.</Prose>

<H2>{"1. The saffron on the spice scale"}</H2>

<Prose>Before any electronics, a picture of the whole problem. A spice seller weighs a pinch of saffron, about 0.15 g, in a brass bowl of about 450 g. Every number in this story is invented [choice].</Prose>

<WorldFigure />

<Prose>On the fine scale, which reads to 0.001 g but only up to 50 g, the bowl alone shows OVERLOAD. On the market scale, which holds 5 kg in steps of 1 g, the bowl reads 450 g and the pinch changes nothing on the display. Neither scale can weigh the saffron as it stands. A counter scale built for the job subtracts the bowl first: put the bowl on, press <strong>tare</strong>, and the scale reads from the bowl’s weight, its fine steps free for the pinch. Many scales also have an <strong>auto-zero</strong> that creeps back to zero on its own. It forgives slow drift, but it also zeroes away a slow trickle of saffron as it falls; and when a customer knocks the bowl so that it rests 200 g heavier on the pan, the fine scale shows OVERLOAD until the auto-zero has crept back, longer the slower it creeps. Pressing tare at once ends the wait. A breeze over the stall makes the last digit dance, and a display with more digits weighs the pinch no better. Finally, one display serves four scales through a knob; read too soon after turning it, the number still holds part of the previous scale’s weight.</Prose>

<Prose>The bowl is the electrode’s offset, the pinch is the spike, the fine and market scales are a chain with much and little gain, tare is removing the offset before the gain, the auto-zero is a high-pass filter and its blindness after a knock is the recovery after a jump, the breeze is the floor, and the shared display is a multiplexed converter. Where the story stops: a scale has no gain stage of its own, no frequencies, and nothing like the amplifier’s current noise. The rest of the page is these five things in volts.</Prose>

<H2>{"2. The chain, stage by stage"}</H2>

<Prose>The thing itself first. <a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a> showed what one input must cope with (its range chart) and the electrode as a circuit; <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a> showed the converter at the end. In between sits the chain this page is about, and first the object it is built into. In the top of the drawing a rat carries a chronic implant: electrodes in its brain under a cement cap, a connector on the cap, and a small <strong>headstage</strong> board plugged into it, with a thin cable to the computer. The middle enlarges the headstage: the <strong>electrode connector</strong> on its lower edge, the <strong>amplifier chip</strong> in the middle, and the connector <strong>to the cable</strong> on the right. The bottom opens the chip: one amplifier per electrode (four of <strong>32 amplifiers</strong> drawn), a <strong>multiplexer</strong> that connects them one after another to a single <strong>converter</strong>, and numbers out. So the microvolts travel only a few millimetres from the electrode before they are amplified; the cable carries numbers, not microvolts.</Prose>

<DeviceFigure />

<Prose>The next drawing is that chip’s chain, stage by stage, as circuit symbols.</Prose>

<ChainFigure />

<Prose>Read it from the top. The electrode delivers the spike on top of its offset. The <strong>differential input</strong> takes the difference between the electrode and a reference electrode; it has an input capacitance and lets a tiny <strong>bias current</strong> flow. The <strong>first stage</strong> amplifies by a gain <M>{"G_1"}</M> (volts out per volt in, V/V), and in the commonest design its coupling capacitor removes the offset below a corner <M>{"f_L"}</M>. A <strong>band filter</strong> with an upper corner <M>{"f_H"}</M> comes before the converter (the filter of the sampling lesson). A <strong>second stage</strong> <M>{"G_2"}</M> brings the signal up to volts. Then one converter serves many channels: a <strong>multiplexer</strong> switches them to a <strong>hold capacitor</strong> in turn, and the <strong>converter</strong> turns the held voltage into one of <M>{"2^B"}</M> codes over its span. The chip we quote has a total gain of 192 V/V “in midband region between fL and fH”, which “yields an ADC step size (VLSB) of 0.195 μV, referred to the electrode”, and no gain at all at zero frequency, “Complete DC rejection” [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 6, read on the page image].</Prose>

<Prose>Now follow one stretch of voltage down the chain. The drawing below is the same 3 seconds at three points, each on its own scale: a 30 mV jump arrives at 0.5 s on a 100 mV offset.</Prose>

<LadderFigure />

<Prose>Row 1 is the electrode: the offset and the jump. Row 2 is after a high-pass at 0.1 Hz: the standing offset is gone, but the jump arrives whole and dies away only slowly. Row 3 is after the gain: the dashed lines are where the stage clips, and the bar under it marks how long it stays there. Row 4 marks the spikes of one of our simulated worlds in the same 3 seconds: every one inside the clipped stretch is lost. The rest of the page asks why each row looks as it does.</Prose>

<H2>{"3. A subtraction at the input"}</H2>

<Prose>The first box subtracts. Both inputs carry the voltages that reach both electrodes alike, the <strong>common voltage</strong> <M>{"V_{cm}"}</M>, and one of them also carries the small difference <M>{"V_{diff}"}</M> that is the recording; both symbols are those of Physical Units and Circuit Foundations. A real amplifier passes the difference with a large gain <M>{"G_D"}</M> (the datasheet calls it A<sub>D</sub>) and the common voltage with a small gain <M>{"G_{CM}"}</M>. Their ratio is the <strong>common-mode rejection ratio</strong>, CMRR <M>{"= G_D/G_{CM}"}</M>, usually in decibels. The chip we quote gives 82 dB typical at 50 or 60 Hz and at 1 kHz [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7, page image]: {d0(1 / B.cmrr.amp_left)} to 1.</Prose>

<DiffFigure />

<Prose>In the drawing the common voltage reaches both inputs; the amplifier’s output holds the amplified difference and a small remainder of the common voltage. Physical Units and Circuit Foundations showed a second way for common voltage to leak in: two electrodes that differ by <M>{"\\Delta Z"}</M> divide it unequally against the input impedance, leaving about <M>{"|\\Delta Z|/|Z_{in}|"}</M> of it as a difference. The two add. With signs unknown, what is left per volt of common voltage is at most about</Prose>

<Equation>{"\\frac{1}{\\mathrm{CMRR}} + \\frac{|\\Delta Z|}{|Z_{in}|}\\,."}</Equation>

<Prose>For the quoted chip’s 82 dB and its input of 12 pF, which is {d0(B.cmrr.z_in_50 / 1e6)} MΩ at 50 Hz [ours from the datasheet’s 12 pF]:</Prose>

<Table caption="What is left of one volt of common voltage at 50 Hz, for an amplifier of 82 dB and electrodes that differ by ΔZ at 50 Hz [ours]" headings={['difference between the two electrodes at 50 Hz', 'left in the recording per volt', 'as a rejection']} rows={cmrrRows} />

<Prose>A better amplifier moves only the first term. A discrete instrumentation amplifier, the AD620, guarantees at least 100 dB at a gain of 10 [source: <Src id="ad620">AD620 datasheet</Src>, page 1], 10 µV left per volt [ours], eight times less than the chip’s 82 dB; the second column of the table, set by the electrodes, does not change. The amplifier’s own rejection matters only while the electrodes are well matched: at a difference of 100 kΩ at 50 Hz [choice] the pair, not the amplifier, already sets the limit. How many volts of common voltage a recording meets, and what a shared or driven reference does about them, belongs to <a href={noiseRow}>Neural Recording Noise, Referencing, Grounding and Interference</a> (planned). One more thing reaches every channel that shares a reference electrode: that electrode’s own noise and pickup. They cancel between two channels and never within one.</Prose>

<H2>{"4. Where the noise is decided"}</H2>

<Prose>After the subtraction, how large should the difference be made, and where? Every stage adds noise of its own. Write <M>{"\\sigma_1"}</M> for the first stage’s noise referred to its input, <M>{"\\sigma_2"}</M> for the second stage’s, and <M>{"\\sigma_q"}</M> for the converter’s step error (the sampling lesson’s <M>{"V_{LSB}/\\sqrt{12}"}</M>). At the output these are <M>{"\\sigma_1 G_1 G_2"}</M>, <M>{"\\sigma_2 G_2"}</M> and <M>{"\\sigma_q"}</M>, independent, so their squares add. Divide the output by the whole gain to say it at the electrode, where the spike is:</Prose>

<Equation>{"\\sigma_{in}^2 = \\sigma_1^2 + \\left(\\frac{\\sigma_2}{G_1}\\right)^2 + \\left(\\frac{\\sigma_q}{G_1 G_2}\\right)^2 ."}</Equation>

<Prose>Each stage’s noise is divided by all the gain in front of it. The conditions: independent noises, linear stages, each term counted over the same band. Take a first stage of 2.4 µV, a second stage of 20 µV [choice] and a 16-bit converter over 2.4 V [choice], whose own step error is {d2(B.stages.sigma_q_conv)} µV at its input, with the total gain fixed at 192 [ours]:</Prose>

<StagesFigure />

<Table caption="Noise referred to the electrode for a total gain of 192, split between the first stage and the second [ours]" headings={['first-stage gain G₁', 'input-referred noise (µV r.m.s.)', 'above the first stage alone']} rows={stageRows} />

<Prose>With the gain split evenly the second stage dominates; with a first-stage gain of 20 the total is within {d1(100 * B.stages.rows[4].over)} % of the first stage alone; at 50 within {d1(100 * B.stages.rows[5].over)} %. That is the simple rival of this section, <strong>the first stage alone</strong>: once <M>{"G_1"}</M> is large, read the first stage’s noise and nothing else. How large is large depends on the second stage: to be within 1 % the first stage needs a gain of {d1(B.stages.within1['5'])}, {d1(B.stages.within1['20'])} or {d1(B.stages.within1['100'])} for a second stage of 5, 20 or 100 µV [ours].</Prose>

<Prose>And the hand rule <strong>more gain</strong>, “turn it up until the trace looks big”, buys nothing past that point. Gain multiplies the spike and every noise in front of it alike, as the share of Physical Units and Circuit Foundations did; it cannot lift a spike out of a floor that was already at the input. What it does do is spend room, and section 7 shows what that costs.</Prose>

<H2>{"5. What one noise number hides"}</H2>

<Prose>So the first stage decides. Its datasheet usually gives one number, and the chip we quote gives 2.4 µV r.m.s., “Typical. Varies slightly (&lt; 15%) with amplifier bandwidth”, with the conditions cell blank [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7, page image]. A general-purpose instrumentation amplifier gives more: its noise per root hertz, the <strong>noise density</strong> <M>{"e_n(f)"}</M>, at several frequencies, and a <strong>current noise</strong> <M>{"i_n(f)"}</M> as well. One bipolar part, the INA128, prints 10, 8 and 8 nV/√Hz at 10 Hz, 100 Hz and 1 kHz, at a gain of 1000 with a source resistance of zero, and a current noise of 0.9 pA/√Hz at 10 Hz and 0.3 pA/√Hz at 1 kHz; these are the values of its chip-site origin “SHE”, which the sheet prints beside another origin’s lower ones [source: <Src id="ina128">INA128 datasheet</Src>, page 6, page image]. Another bipolar part, the AD620, prints 9 nV/√Hz at 1 kHz and 0.28 µV peak to peak over 0.1–10 Hz on its first page [source: <Src id="ad620">AD620 datasheet</Src>, page 1; its tables were not read]. A CMOS “zero-drift” part, the INA333, prints 50 nV/√Hz at 10 Hz, 100 Hz and 1 kHz at a gain of 100, and 100 fA/√Hz at 10 Hz [source: <Src id="ina333">INA333 datasheet</Src>, page 5, page image].</Prose>

<Prose>A density turns into an r.m.s. figure over a band (the band of Physical Units and Circuit Foundations) by integrating its square. Many amplifiers rise at low frequency, as <M>{"e_n^2(f) = e_w^2\\,(1 + f_{fl}/f)"}</M>, white at <M>{"e_w"}</M> above a corner <M>{"f_{fl}"}</M> and rising as 1/f below it. Then</Prose>

<Equation>{"\\sigma^2 = \\int_{f_1}^{f_2} e_n^2\\,df = e_w^2\\left[(f_2 - f_1) + f_{fl}\\,\\ln\\frac{f_2}{f_1}\\right],"}</Equation>

<Prose>with the natural logarithm. The 1/f part grows with the number of decades, not with the width, so it hurts a field band of 1–300 Hz far more than a spike band of 300–5000 Hz. For a white level of 20 nV/√Hz [choice]:</Prose>

<Table caption="Noise over two bands for a white level of 20 nV/√Hz and four 1/f corners [ours]" headings={['1/f corner f_fl', '1–300 Hz (µV r.m.s.)', '300–5000 Hz (µV r.m.s.)']} rows={flickerRows} />

<Prose>The INA128’s two printed points fit this model with <M>{"e_w"}</M> = {d2(B.noise.ina128_fit.e_w)} nV/√Hz and a corner of {d1(B.noise.ina128_fit.f_fl)} Hz, and its current noise with {d3(B.noise.ina128_fit.i_w)} pA/√Hz and a corner of {d0(B.noise.ina128_fit.f_fl_i)} Hz [ours: two points fit two numbers exactly]. A zero-drift part is flat down to 10 Hz by design; section 13 says how.</Prose>

<Prose>Now the current. A noise current at the input flows into whatever the input sees, the electrode in parallel with the input’s own capacitance, and makes a voltage there, density by density:</Prose>

<Equation>{"\\sigma_i^2 = \\int_{f_1}^{f_2} i_n^2(f)\\,\\big|Z_e \\,\\|\\, Z_{in}\\big|^2 df ."}</Equation>

<Prose>We use the electrode of Physical Units and Circuit Foundations (series resistance, almost-capacitor of exponent 0.9, no leak unless said), and each amplifier’s own input capacitance: 9 pF for the INA128 (common-mode, page 4), 3 pF for the INA333 (page 5), 12 pF for the chip [source: <Src id="ina128">INA128</Src>, <Src id="ina333">INA333</Src> and <Src id="intan">Intan RHD2000</Src> datasheets]. Datasheets do not say whether voltage and current noise are correlated; we add them as independent. The quoted chip prints no current noise at all. For it we use only a bound we derive and label as an assumption: if its input leakage, below 20 pA, were shot-like, its current noise would be at most <M>{"\\sqrt{2 q_e I_b}"}</M> = {d2(B.noise.shot * 1e15)} fA/√Hz, where <M>{"q_e"}</M> is the electron’s charge [ours, assumption]. Its voltage figure stays 2.4 µV as printed, band and spectrum unstated.</Prose>

<DensityFigure />

<Prose>In the drawing the solid lines are the two voltage densities and the dashed lines their current noise multiplied by the 1.2 MΩ wire in parallel with each input. Between the dashed amber lines of the spike band the INA128’s dashed line lies about two decades above its solid one. Summed over 300–5000 Hz [ours]:</Prose>

<Table caption="Amplifier noise over 300–5000 Hz on four electrodes, µV r.m.s.: voltage term / current term. Each amplifier with its own input capacitance; the chip’s voltage term is its printed 2.4 µV and its current term an assumed shot bound [ours]" headings={['electrode', 'INA128 (bipolar)', 'INA333 (CMOS, zero-drift)', 'the chip']} rows={noiseRows} />

<Prose>On the scalp contact the bipolar part is the quietest of the three. On the 1.2 MΩ wire its current term is {d1(wire.current)} µV, {d0(ratio128)} times its voltage term: <strong>the datasheet voltage figure alone</strong>, the simple rival here, is right on the scalp and wrong by that factor on the wire. In the field band, where the almost-capacitor’s impedance keeps rising, the current terms grow further; with no leak they have no ceiling at all, and with a leak of 100 MΩ they are smaller but still large:</Prose>

<Table caption="Current term over 1–300 Hz, µV r.m.s.: no leak / a 100 MΩ leak [ours]" headings={['electrode', 'INA128', 'INA333']} rows={lowRows} />

<Prose>Before any of this, the bias current decides. A steady current <M>{"I_b"}</M> through the electrode’s DC resistance <M>{"R_{dc}"}</M> is a steady offset, <M>{"V_{off} = I_b R_{dc}"}</M>. What <M>{"R_{dc}"}</M> is, and why the lowest-frequency reading of a spectrum is only a lower bound on it, belongs to <a href={interfaces}>Electrode-Tissue Interfaces, Impedance and Electrochemistry</a>; we use a range from that reading up to 1 GΩ. The bias currents: the INA128 ±2 nA typical (SHE origin) and ±5 nA at most [source: <Src id="ina128">INA128 datasheet</Src>, page 6]; the INA333 ±70 pA typical and ±200 pA at most [source: <Src id="ina333">INA333 datasheet</Src>, page 5]; the chip below 20 pA only “for inputs within ±0.2 V”, below 500 pA to ±0.3 V and below 20 nA to ±0.4 V, with neither “typical” nor a bound stated [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7, page image].</Prose>

<Table caption="Offset from the bias current, I_b × R_dc, with R_dc from the electrode’s lowest reading to 1 GΩ; the scalp contact is taken at 10 kΩ only, one value [ours]" headings={['electrode', 'INA128', 'INA333', 'the chip (inputs within ±0.2 V)']} rows={offRows} />

<Prose>On the wire the INA128 puts at least {mvOf(OF['1.2 Mohm wire|INA128'].lo_typ)} on the input, and volts if the DC path is a gigaohm: beyond the ±5 mV a coupled chain accepts after its coupling, and possibly beyond what any amplifier allows. So on a microwire the bias current rules the bipolar part out before its current noise does. The chip’s bound holds only within ±0.2 V; our simulated offset reaches 175 mV, close to that edge.</Prose>

<Prose>Which number limits you? Choose the electrode, the amplifier and the band, and watch which square is largest. The hash at 10 µV r.m.s. after the band is the [choice] of Physical Units and Circuit Foundations, and the electrode’s thermal noise is its full sum.</Prose>

<BudgetLab />

<H2>{"6. Noise costs current"}</H2>

<Prose>Why not simply buy the quietest amplifier? Less noise costs current, and on a probe with hundreds of channels current is heat in tissue (<a href={glia}>Neural Cell Biology</a> says why heat matters there). The usual measure is the <strong>noise efficiency factor</strong>,</Prose>

<Equation>{"\\mathrm{NEF} = v_{n,rms}\\sqrt{\\frac{2\\,I_{tot}}{\\pi\\,V_T\\,4 k_B T_K\\,f_{BW}}}\\,,"}</Equation>

<Prose>where <M>{"v_{n,rms}"}</M> is the input-referred noise “assuming a single-pole low-pass filter located at the signal bandwidth” <M>{"f_{BW}"}</M>, <M>{"I_{tot}"}</M> the amplifier’s current and <M>{"V_T"}</M> the thermal voltage <M>{"k_B T_K/q_e"}</M>, {d1(B.nef.v_t * 1000)} mV at 37 °C [source: <Src id="hall">Hall, Makinwa &amp; Jang 2023</Src>, equation 1; ours for the number]. The factor π/2 is the noise bandwidth of a one-pole filter; the authors note that leaving it out reduces a reported NEF “by 20%”. Solved for the current, <M>{"I_{tot} \\propto 1/v_{n,rms}^2"}</M>: halving the noise takes four times the current. Their derivation puts a MOS differential pair at 2.02, for long a working lower limit [source: <Src id="hall">Hall, Makinwa &amp; Jang 2023</Src>, page 30].</Prose>

<NefFigure />

<Prose>In the drawing the two lines are a NEF of 2.02 and of 4; each mark is a current our program computed: {d2(B.nef.rows[0].current_ua)} µA for 2.4 µV at 2.02 over 7.5 kHz, {d2(B.nef.rows[1].current_ua)} µA for half the noise [ours]. The chip we quote draws “approximately 7.6 µA/kHz per amplifier” of its upper corner [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 22, page image], {d1(B.nef.intan_ua_at_7k5)} µA at 7.5 kHz. Its NEF cannot be read from the sheet, because the band of its 2.4 µV is not stated; we mark its current and nothing more.</Prose>

<H2>{"7. The offset and the gain window"}</H2>

<Prose>Noise is decided at the input. The other enemy at the input is the offset. Where metal meets tissue a standing voltage appears; a review gives it as able to “reach the levels of up to 100 mV” [source: <Src id="zhou">Zhou et al. 2023</Src>, section 2], the chip allows ±0.4 V [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7], and a tutorial asks a neural front end to tolerate more than ±50 mV [source: <Src id="chen">Chen et al. 2022</Src>, Table II]. Where the offset comes from is the electrochemistry of the interface lesson; here it is simply a size.</Prose>

<Prose>Put a converter of full scale <M>{"V_{conv}"}</M> behind a total gain <M>{"G_{tot}"}</M> (<M>{"G_{tot} = G_1 G_2"}</M>). Its span at the electrode is <M>{"V_{conv}/G_{tot}"}</M> and its step <M>{"V_{conv}/(G_{tot}\\,2^B)"}</M>. Two demands. Nothing may clip: <M>{"V_{conv}/G_{tot} \\ge 2V_{largest}"}</M>, where <M>{"V_{largest}"}</M> is the largest excursion the chain must hold. The step must be at or below the floor, the step-below-floor rule of the sampling lesson: <M>{"V_{conv}/(G_{tot}\\,2^B) \\le \\sigma_{tot}"}</M>. A gain meeting both exists exactly when</Prose>

<Equation>{"2^B \\ge \\frac{2\\,V_{largest}}{\\sigma_{tot}} \\quad\\Longleftrightarrow\\quad B \\ge \\log_2\\frac{2\\,V_{largest}}{\\sigma_{tot}} ."}</Equation>

<Prose>That is <strong>the bits rule</strong>. It inherits the conditions of the step-below-floor rule, which the sampling lesson checked on its simulated world. The range of gains between the two demands is the <strong>gain window</strong>:</Prose>

<WindowFigure />

<Table caption="Bits needed by the bits rule for three floors [ours]" headings={['largest excursion', 'floor 12.9 µV', 'floor 10 µV', 'floor 2.4 µV (bench)']} rows={bitRows} />

<Prose>The 12.9 µV floor is that of the sampling lesson’s simulated tissue in its detector band; 10 µV is the hash level of Physical Units and Circuit Foundations; 2.4 µV is the chip’s own figure, what is left on the bench. Removing the offset first leaves about ±5 mV to hold and needs about 10 bits; holding the offset itself needs 14 to 16 bits in tissue and 16 to 18 on the bench. So there are two ways out. <strong>Remove the offset first</strong>, before the gain (a coupling capacitor, the chip’s “Complete DC rejection”), or <strong>convert the offset</strong>, with little gain and many bits, which a review describes as “a limited gain of frontend amplifier and very high resolution of ADC” [source: <Src id="zhou">Zhou et al. 2023</Src>, section 2]. For our converter of 2.4 V:</Prose>

<Table caption="Gain and step at the electrode for a 2.4 V converter, by the span the chain must hold [ours]" headings={['span at the electrode', 'gain (V/V)', 'step at 12 bits (µV)', 'at 14 bits (µV)', 'at 16 bits (µV)']} rows={spanRows} />

<H2>{"8. The price of removing the offset first"}</H2>

<Prose>Removing the offset looks free. It is not. Here is the commonest coupling circuit.</Prose>

<CouplingFigure />

<Prose>In the upper drawing the input capacitor <M>{"C_{in}"}</M> passes changes and blocks the steady offset; the amplifier with a feedback capacitor <M>{"C_f"}</M> has a gain of <M>{"C_{in}/C_f"}</M>, and a very large feedback element beside <M>{"C_f"}</M>, in chips often “pseudo-resistors”, sets the high-pass corner <M>{"f_L"}</M> [source: <Src id="chen">Chen et al. 2022</Src>, page 2]. The same tutorial notes that “input capacitors in the range of tens pF are required to obtain a high-pass pole around 1 Hz with a gain of 40 dB”, and a review that such pseudo-resistors vary by a factor of ten either way with process, voltage and temperature [source: <Src id="zhou">Zhou et al. 2023</Src>, section 2]. The chip we quote sets its corner from 0.1 Hz to 500 Hz on chip (0.02 Hz to 1 kHz with an outside resistor), with a “1-pole roll-off below fL” [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 6].</Prose>

<Prose>A first-order high-pass (the causal filter of <a href={systems}>Signals and Systems for Neuroengineering</a>) costs two things. First, slow signals: its gain at frequency <M>{"f"}</M> is <M>{"f/\\sqrt{f^2 + f_L^2}"}</M>, so a corner at 10 Hz keeps only {d3(HP.gain['10']['1'])} of a 1 Hz field. Second, time. A jump <M>{"\\Delta V_{out}"}</M> (the output just after the jump, including any tail left from earlier ones) dies away as <M>{"\\Delta V_{out}\\,e^{-t/\\tau_L}"}</M>, with <M>{"\\tau_L = 1/(2\\pi f_L)"}</M>. If the stage clips at <M>{"\\pm V_{lim}"}</M> (said at the electrode), it stays clipped until the remainder falls to <M>{"V_{lim}"}</M>:</Prose>

<Equation>{"t_{blind} = \\tau_L \\ln\\frac{\\Delta V_{out}}{V_{lim}} \\qquad (\\Delta V_{out} > V_{lim}),"}</Equation>

<Prose>and zero otherwise. That is <strong>the recovery rule</strong>. Its conditions: a linear first-order filter before the clip, our model of the chain. A real coupled amplifier recovers by its own circuit (its feedback saturates, its pseudo-resistors are not fixed), so the rule describes our model, not any datasheet. For a span of ±{HP.v_lim_mv} mV [ours]:</Prose>

<Table caption="What a first-order high-pass keeps of a slow signal, and how long it is blind after a jump, for a span of ±6.4 mV at the electrode [ours]" headings={['corner f_L', 'gain at 1 Hz', 'gain at 10 Hz', 'blind after 10 mV', 'after 30 mV', 'after 50 mV', 'after 100 mV']} rows={hpRows} />

<Prose>The chip’s answer is a reset: “it may be useful to reset the amplifiers if a large input signal causes the output signals to saturate”, with a “recommended duration of a fast settle pulse” of 2.5/<M>{"f_H"}</M>, 250 µs at 10 kHz [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 24, page image]. The datasheet leaves the trigger to the user. In our programs <strong>the reset</strong> fires on the first clipped sample, holds the output at zero for 2.5/<M>{"f_H"}</M> ({d2(HP.reset_hold_s * 1000)} ms at our <M>{"f_H"}</M> of 7.5 kHz) and restarts the filter with no memory: <strong>reset on the first clipped sample (our trigger)</strong>, the best case of a reset, since nothing real notices clipping sooner.</Prose>

<Prose>Where does the waveform break? Change the gain, the corner, the size of the jump and the reset. The gain also sets the span and the step at the electrode (for a 2.4 V converter), so the lab shows the window of section 7 at the same time. The lab’s jump is instantaneous, so with the reset on, the output is blind only for the hold.</Prose>

<LadderLab />

<H2>{"9. The electrode that moves: the main experiment"}</H2>

<Prose>One jump is arithmetic. A recording has many, and a detector reads the result. Our simulated world is that of the sampling lesson, unchanged: 10 seconds of one electrode with 32 nearby cells, a hash of 10 µV r.m.s. in band and the chip’s 2.4 µV of amplifier noise, with the spike shape and the detector of <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> (its band, its threshold of 6 times the median absolute deviation scaled to a standard deviation, its 1 ms dead time). We add a standing offset of 100 mV and four jumps per 10 s of 5 to 50 mV with a 1 ms rise, each turned back towards 100 mV once the offset has wandered 25 mV from it, so that it stays between 25 and 175 mV [all choices]. Ten worlds (3801 to 3810), every front end on the same ones, scored by the spikes found among the cells of the shared spike range (trough-to-peak 0.33 ms or more, as in Sampling, Aliasing and Quantization) at the reference chain’s threshold, against a reference chain coupled at 0.1 Hz on the same world with no jumps. Thirteen lines were written down before the run; a 95 % t interval is the range that covers the mean of ten worlds 95 times in 100 under the usual assumptions, computed with Student’s t because ten is few.</Prose>

<FinalsFigure />

<Table caption="Ten worlds, four jumps per 10 s: spikes found among shared-range cells at the reference’s threshold, minus the reference, mean [95 % t interval]; share of samples clipped; other detections per second at each chain’s own threshold; its own threshold against the reference’s [ours]" headings={['front end', 'change in spikes found', 'clipped', 'other detections per s', 'own threshold']} rows={planRows} limit={20} />

<Prose>Removing the offset at 0.1 Hz with nothing else lost {d3(-mod('AC 0.1 Hz').mean)} of the spikes: that chain was clipped {pc(S['AC 0.1 Hz'].clipped)} % of the time. And a clipped stretch does a second harm: after the detector’s band it is flat, so the median absolute deviation shrinks and the chain’s own threshold fell to {d1(S['AC 0.1 Hz'].threshold)} µV on average, against {d1(S.reference.threshold)} µV, with {d1(S['AC 0.1 Hz'].otherOwn)} other detections per second. At 1 Hz the loss was {d3(-mod('AC 1 Hz').mean)}, at 10 Hz {d3(-mod('AC 10 Hz').mean)}. The reset on the first clipped sample, the best case of a reset, brought 0.1, 1 and 10 Hz to {sg(mod('AC 0.1 Hz reset').mean)}, {sg(mod('AC 1 Hz reset').mean)} and {sg(mod('AC 10 Hz reset').mean)}; triggered 10 ms late it still came to {sg(mod('AC 0.1 Hz reset 10 ms late').mean)}.</Prose>

<Prose>Two plain rivals did as well as the reset. <strong>Turn the gain down</strong> until the jumps fit: with a span of ±50 mV the chain clipped {pc(S['AC 0.1 Hz span 50 mV'].clipped, 2)} % of the time and lost {d3(-mod('AC 0.1 Hz span 50 mV').mean)}; at ±20 mV, too little room, it lost {d3(-mod('AC 0.1 Hz span 20 mV').mean)}; at ±100 mV {d3(-mod('AC 0.1 Hz span 100 mV').mean)}. <strong>Convert the offset</strong>: with no high-pass at all, 16 bits over ±200 mV (step {d1(BI.spans['200'].step16)} µV) came to {sg(mod('DC 200 mV 16 bits').mean)}, as the bits rule predicts for that span. At 14 bits (step {d1(BI.spans['200'].step14)} µV, about twice the floor) the own threshold rose {d1(100 * S['DC 200 mV 14 bits'].thresholdRel)} %; at 12 bits it fired {d1(S['DC 200 mV 12 bits'].otherOwn)} times a second on noise (the shrunken median absolute deviation of the sampling lesson). A span too small for the offset, ±100 mV, clipped {pc(S['DC 100 mV 16 bits'].clipped)} % of the time, and the same converter at the first chain’s gain clipped all the time and found nothing: <strong>16 bits cannot rescue a clipped amplifier</strong>.</Prose>

<Prose>The 300 Hz corner is a separate story. It lost {d3(-mod('AC 300 Hz').mean)} with almost no clipping, and {d3(-mod('AC 300 Hz no jumps').mean)} on the same worlds with no jumps at all: the loss is the filter, not the jumps, so a reset cannot help it (line L2 failed on that arm alone). Those losses are at the reference chain’s threshold; at the 300 Hz chain’s own threshold, which its smaller noise lowers, the loss is about half: {iv3(S['AC 300 Hz'].modOwn)}, and {sg(S['AC 300 Hz no jumps'].modOwn.mean)} with no jumps. Why? A first-order high-pass at 300 Hz in front of the detector’s own 300 Hz band takes depth from a spike’s trough, more from broad spikes, whose energy lies lower. Our template check, part of the same run and judged by line L13, written before it, says so for the spike shapes used here:</Prose>

<Table caption="Depth of one spike’s trough after the detector’s band, through the reference chain and through a 300 Hz high-pass, spike 100 µV deep [ours]" headings={['trough-to-peak (ms)', 'depth, reference (µV)', 'depth, 300 Hz (µV)', 'kept']} rows={templateRows} />

<Table caption="The 300 Hz chain without jumps: change in each cell’s share of spikes found against the reference, by trough-to-peak, all cells of the ten worlds [ours]" headings={['trough-to-peak', 'cells', 'mean change']} rows={widthRows} />

<Prose>Broader spikes lost more depth and, in the worlds, more spikes: the two come in the same order, which is what line L13 checks (not their sizes). It passed, so we name the cause, for this spike shape and this detector.</Prose>

<Prose>How much of all this is our choice of jumps? The rate and the size were varied, as planned, on the same worlds:</Prose>

<Table caption="The jump world varied: change in spikes found, mean [95 % t interval], at corners of 0.1 Hz and 1 Hz without a reset, and the mean with a reset at 0.1 Hz / 1 Hz [ours]" headings={['jumps', 'f_L 0.1 Hz', 'f_L 1 Hz', 'with the reset (0.1 / 1 Hz)']} rows={rateRows} />

<Prose>The loss grows with the number and the size of jumps, and the reset holds at every one. So the number of spikes lost belongs to one invented world; what carries over is the blind time per jump, which needs no world. Here is the recovery rule against the simulation for every jump of the ten worlds:</Prose>

<RuleFigure />

<Prose>At 1 and 10 Hz the median jump that recovered before the next one was within {pc(medianGap, 2)} % of the rule; {over3} of {unc.length} were more than 3 % off, the largest by {d1(100 * gaps[gaps.length - 1])} %, so line L3 failed. We did not test why. Summed over each world’s jumps at 1 Hz, the rule gave the share of time clipped within {d1(100 * Number(line('L4').value.split(' ').pop()))} % (L4 passed). At 0.1 Hz {censored} of the jumps were cut short by the next one and are drawn hollow. Of the {slow.length} that were not, most lie on the diagonal; seen after the final run, one, whose output just after the jump was only {d1(slowWorst.step)} mV against a limit of 6.4 mV, stayed clipped for {d2(slowWorst.sim)} s where the rule gives {d2(slowWorst.rule)} s, again for a reason we did not test.</Prose>

<Prose>The thirteen lines, as the program judged them:</Prose>

<Table caption="Success lines written before the run, and the run’s verdict [ours]" headings={['line', 'what it asked', 'verdict', 'value']} rows={lineRows} limit={14} />

<Prose>Line L10 was our prediction that on the bench a 16-bit step over ±200 mV ({d1(BI.spans['200'].step16)} µV, against a floor there of {d2(finals.floors.saline['DC 200 mV 20 bits'].mean)} µV in the detector band) would raise the floor. In the final run it fell instead, by {d1(-100 * finals.floorRise.saline.mean)} %, and at 14 bits to {d1(finals.floors.saline['DC 200 mV 14 bits'].mean)} µV. Seen after the final runs: 100 mV is exactly 16,384 steps at 16 bits, so on the noiseless bench our standing offset sat on the centre of a code and almost every sample rounded to that one code. A check program, <a href="/learn-code/neuro-frontend/bench_check.py">bench_check.py</a>, moved the offset by a quarter and by half a step on worlds 3801 and 3802: at 16 bits the floor was {d3(bench['3801|16|0.0'].floor)}, {d3(bench['3801|16|0.25'].floor)} and {d3(bench['3801|16|0.5'].floor)} µV in world 3801 ({d3(bench['3802|16|0.0'].floor)}, {d3(bench['3802|16|0.25'].floor)} and {d3(bench['3802|16|0.5'].floor)} in 3802), against {d3(bench['3801|20|0.0'].floor)} µV at 20 bits in every position. So the shrink holds only because 100 mV lands on a code; at almost any other offset the coarse step raises the bench floor, by {d0(100 * (bench['3801|16|0.25'].floor / bench['3801|20|0.25'].floor - 1))} % a quarter step off and {d0(100 * (bench['3801|16|0.5'].floor / bench['3801|20|0.5'].floor - 1))} % half a step off. A coarse step does not lower a floor; it can hide noise below a step only when the signal stays on one code. L10 stays failed: the line was judged on the run as written. In tissue the same step changed the floor by {sg(100 * finals.floorRise.tissue.mean, 2)} %. The bits rule flags the bench case either way.</Prose>

<H2>{"10. The converter end"}</H2>

<Prose>The converter’s step at the electrode is its step at its own input divided by the gain, <M>{"V_{conv}/(G_{tot}\\,2^B)"}</M>; the chip’s 0.195 µV is its 16 bits behind a gain of 192 (the sampling lesson used it). Which stage clips first? Each stage has its own room: the first stage’s output swing divided by <M>{"G_1"}</M>, the converter’s span divided by the whole gain. In our chain we put the clip at one place, the converter’s ±6.4 mV at the electrode; in a real chain the smallest of these sets <M>{"V_{lim}"}</M>, and a datasheet’s “input range” (the chip’s ±5.0 mV) is usually that smallest one. The lesson of section 9 holds wherever the clip is: what was clipped is gone, and no number of bits afterwards brings it back.</Prose>

<H2>{"11. Sharing one converter"}</H2>

<Prose>The chip has one converter for its channels: its multiplexer switches up to 1.05 million times a second, and “32 amplifiers can be sampled up to 30 kSamples/s each” [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7, page image], so one channel has {d3(ST.slot_us)} µs [ours]. Within that slot the hold capacitor must move from the last channel’s voltage to this one’s.</Prose>

<MuxFigure />

<Prose>In the drawing the switch turns at the dashed line, and the hold node’s voltage moves towards the new channel as <M>{"e^{-t/\\tau_{mux}}"}</M>, a single time constant assumed. At the sampling instant, after a settle time <M>{"t_s"}</M>, the share of the old channel still there is <M>{"e^{-t_s/\\tau_{mux}}"}</M>, a crosstalk of <M>{"20\\,t_s/(\\tau_{mux}\\ln 10)"}</M> dB. So −68 dB needs {d2(ST.rows['68'])} time constants and 96.3 dB, half a step of 16 bits, {d2(ST.rows['96.3'])} [ours]. The chip gives −68 dB typical, “measured between adjacent amplifiers on chip”, over 0.1 Hz–10 kHz [source: <Src id="intan">Intan RHD2000 datasheet</Src>, page 7]; it does not say what causes it, so we do not say the multiplexer does. What it means: a neighbour at full scale, {d2(ST.full_scale_mv)} mV, leaves {d2(ST.left_68)} µV, below a floor; keeping a full-scale neighbour below a 12.9 µV floor needs {d1(ST.isolation_db)} dB, {d2(ST.isolation_tau)} time constants [ours]. Spikes of neighbours leave far less; large artifacts are what crosstalk carries.</Prose>

<SettleLab />

<H2>{"12. The answer"}</H2>

<Prose>Could the chain hear the spike, and which number limits it? Write the budget before buying: the floor at the input in its band, with the amplifier’s current noise through the electrode and not only its voltage noise; the bias current times the electrode’s DC resistance against the input range; the largest excursion, and from it and the floor the bits; the gain, enough in the first stage that the first stage alone sets the floor and no more; the high-pass corner with the blind time of every jump you expect, and the reset; and the converter’s settling against the largest neighbour. In our worlds removing the offset first at 0.1 Hz with nothing else lost {d3(-mod('AC 0.1 Hz').mean)} of the spikes; the best-case reset, turning the gain down to ±50 mV and converting the offset with 16 bits each came within {d3(Math.max(...['AC 0.1 Hz reset', 'AC 0.1 Hz span 50 mV', 'DC 200 mV 16 bits'].map(a => Math.abs(mod(a).mean))))} of the reference.</Prose>

<Table caption="Ways of answering, and where each is enough [ours; the jump world and hash are choices]" headings={['way of answering', 'what it needs', 'where it is enough', 'where it misleads, with the number']} rows={[
  ['the first stage alone', 'the first stage’s noise', `a first-stage gain large against the later stages: within 1 % at G₁ ≥ ${d1(B.stages.within1['20'])} for a 20 µV second stage`, `a small first-stage gain: ${d1(B.stages.rows[0].sigma)} µV against 2.4 at G₁ = 1`],
  ['the datasheet voltage figure alone', 'one density or r.m.s. number', `low-impedance electrodes: the scalp contact, where the INA128 is the quietest of the three`, `a 1.2 MΩ wire: ${d0(ratio128)} times too small for the INA128; the field band; the bias offset is not in it`],
  ['more gain', 'nothing', 'never past the first stage’s share', 'it multiplies spike and floor alike and spends the room the offset needs'],
  ['turn the gain down', 'the largest jump', `±50 mV: ${sg(mod('AC 0.1 Hz span 50 mV').mean)}`, `±20 mV, too little room: ${sg(mod('AC 0.1 Hz span 20 mV').mean)}`],
  ['the bits rule', 'largest excursion and floor', `predicted the 16-bit plan over ±200 mV (${sg(mod('DC 200 mV 16 bits').mean)}) and the 12- and 14-bit failures`, 'on the bench it predicted a floor that grows; in the run the floor shrank, because the offset sat on a code centre, and a quarter step off it grew (L10 failed)'],
  ['the recovery rule', 'the jump, the corner and the limit', `blind time per jump at 1 and 10 Hz: median within ${pc(medianGap, 2)} %`, `${over3} of ${unc.length} jumps more than 3 % off (largest ${d1(100 * gaps[gaps.length - 1])} %); a real amplifier recovers by its own circuit`],
  ['reset on the first clipped sample', 'a trigger', `every corner but 300 Hz: within ${d3(Math.max(...['AC 0.1 Hz reset', 'AC 1 Hz reset', 'AC 10 Hz reset'].map(a => Math.abs(mod(a).mean))))}`, 'it is the best case; at 300 Hz the filter itself loses spikes'],
  ['plug it in and look', 'the chain built and in place', 'always right about that recording', 'only afterwards, and it does not say which part to change'],
]} />

<Prose>What nothing later returns: a clipped stretch, detail below the floor, and a spike the threshold missed because clipped stretches pulled it down.</Prose>

<H2>{"13. Deeper: chopping, the hold capacitor, and the noise of a transistor"}</H2>

<Prose>A <strong>chopper</strong> beats 1/f noise by moving the signal away from it. A switch at the input reverses the signal’s polarity at a frequency far above the 1/f corner, the amplifier amplifies it there, where its noise is white, and a second switch after the amplifier reverses it back; the amplifier’s own low-frequency noise and offset meet only the second switch and are moved up, where a filter removes them [source: <Src id="chen">Chen et al. 2022</Src>, section IV]. That is why a zero-drift part prints the same density at 10 Hz as at 1 kHz.</Prose>

<Prose>The <strong>hold capacitor</strong> has a noise of its own when the switch opens: the capacitor cap of Physical Units and Circuit Foundations, <M>{"\\sqrt{k_B T_K/C}"}</M>, {d1(ST.ktc_1pf_uv)} µV for 1 pF at 37 °C [ours]. At the converter that is beside its step; referred to the electrode it is divided by the whole gain, one more reason the gain comes before the converter.</Prose>

<Prose>Where the 2.02 comes from: Hall and colleagues start from the shot noise of the transistor’s current, <M>{"2 q_e I"}</M> per hertz, divide by the square of its transconductance (the current it gives per volt at its gate), and count the noise over the one-pole band <M>{"\\pi f_{BW}/2"}</M>. For a bipolar transistor the transconductance is <M>{"I/V_T"}</M>, which gives a NEF of <M>{"1/\\sqrt{2}"}</M> for one transistor; a MOS transistor in weak inversion gives a little less transconductance per current, and a differential pair has two noisy transistors sharing the current, which brings it to 2.02 [source: <Src id="hall">Hall, Makinwa &amp; Jang 2023</Src>, pages 29–30]. Designs that reuse one current in several stacked transistors go below it.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with Python, NumPy and SciPy. <code>world.py</code> is the simulated electrode of the sampling lesson and <code>circuits.py</code> the electrode circuit of Physical Units and Circuit Foundations, both copied unchanged. <code>frontend.py</code> is the chain: the coupling high-pass with its reset, the wide-span conversion, and the rules. <code>budget.py</code> is the arithmetic of sections 3 to 8 and 11; <code>finals.py</code> runs the ten worlds and judges the thirteen lines. The <a href={files + 'README.md'}>README</a> lists every file and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from. The labs run the same arithmetic in JavaScript.</Prose>
<Program file="frontend.py" />
<Program file="budget.py" />
<Program file="budget.stdout.txt" language="text" />
<Program file="finals.py" />

<Prose>The run took {Math.round(finals.processSeconds)} seconds of processor time. {finals.lines.length - failed.length} lines passed; {failed.join(', ')} failed, as section 9 says.</Prose>
<Program file="finals.txt" language="text" />

<Prose>The library route is short. SciPy’s <code>lfilter</code> with <code>lfilter_zi</code> runs the high-pass started on the standing offset, and a reset is a restart of the filter with fresh initial conditions; our explicit loop over samples gives the same numbers far more slowly. <code>quad</code> computes one noise integral adaptively against our fixed logarithmic grid.</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<H3>{"What the first plan got wrong"}</H3>

<Prose>The first design assumed that the chip’s 2.4 µV meant a white density over its band; the chip’s own remark that the figure varies by less than 15 % with bandwidth rules that out, and the arm was withdrawn before any run. It used one input capacitance for every amplifier; each now has its own. It stated the jumps of an electrode as a fact; they are a choice, and their size and rate were varied. Timing one of the final worlds before the run showed two faults in our programs, both fixed before the run without changing a setting: a lookup copied from the sampling lesson failed when a trace gave exactly one detection, and the wide-span chain’s filter started from zero and rang on the standing offset. That timing run also showed, before the final run, that lines L2, L10 and L13 might fail; L13 then passed on ten worlds.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>The first seven need paper and a calculator; the last two need the programs. Every answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The knocked bowl"}</H3>
<Prose>The fine scale’s auto-zero halves whatever error is left every 3 seconds. A customer knocks the bowl so that it rests 200 g heavier, and the scale shows OVERLOAD while the error is above 50 g. How long is the scale blind?</Prose>
<details><summary>Hint</summary><Prose>Count how many halvings take 200 to 50.</Prose></details>
<details><summary>Solution</summary><Prose>Two halvings: 200, 100, 50. Six seconds. This is the recovery rule with a time constant of 3 s ÷ ln 2. Worked by <a href={practiceCode}>practice.py</a>, item 1 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. How much first-stage gain"}</H3>
<Prose>A first stage of 3 µV r.m.s. and a second stage of 45 µV, total gain 400, converter negligible. What is the smallest first-stage gain at which the first stage alone is within 2 % of the total? What is the input-referred noise with a first-stage gain of 4?</Prose>
<details><summary>Hint</summary><Prose>Within 2 % means σ₂/G₁ ≤ σ₁·√(1.02² − 1).</Prose></details>
<details><summary>Solution</summary><Prose>√(1.02² − 1) = 0.201, so G₁ ≥ 45 ÷ (3 × 0.201) = 74.6: a gain of 75. At G₁ = 4 the total is √(3² + (45/4)²) = 11.64 µV, almost four times the first stage. Worked by <a href={practiceCode}>practice.py</a>, item 2 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Can it convert the offset?"}</H3>
<Prose>A 14-bit converter spans ±1.5 V. The floor is 7 µV r.m.s. and electrode offsets reach ±60 mV. Can a chain with no high-pass meet the bits rule? What is the largest gain, and what step does it give at the electrode?</Prose>
<details><summary>Hint</summary><Prose>Compute log₂(2 × 60 mV ÷ 7 µV), then the gain that just holds ±60 mV.</Prose></details>
<details><summary>Solution</summary><Prose>It needs 14.07 bits: no, though only just. The largest gain is 3 V ÷ 0.12 V = 25, and its step is 3 V ÷ (25 × 16384) = 7.32 µV, above the floor. Remove the offset first, or use more bits. Worked by <a href={practiceCode}>practice.py</a>, item 3 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Voltage or current?"}</H3>
<Prose>An amplifier has a flat current noise of 40 fA/√Hz and a flat voltage noise of 15 nV/√Hz. Treat the electrode as a 3 MΩ resistance and ignore the input capacitance. Over 700–7000 Hz, which term wins, by what factor, and what does the voltage figure alone claim?</Prose>
<details><summary>Hint</summary><Prose>Multiply the current density by 3 MΩ, then each density by √6300.</Prose></details>
<details><summary>Solution</summary><Prose>The current term is 120 nV/√Hz, 9.52 µV over the band; the voltage term 1.19 µV. The current term is 8 times larger, and the total is 9.60 µV, where the voltage figure alone claims 1.19. Worked by <a href={practiceCode}>practice.py</a>, item 4 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A large jump"}</H3>
<Prose>A chain is coupled with f<sub>L</sub> = 0.5 Hz and clips at ±5 mV at the electrode. A 120 mV jump arrives. How long is it blind by the recovery rule, and with a reset at f<sub>H</sub> = 5 kHz?</Prose>
<details><summary>Hint</summary><Prose>τ = 1/(2π × 0.5 Hz); the reset holds for 2.5/f<sub>H</sub>.</Prose></details>
<details><summary>Solution</summary><Prose>τ = 0.318 s and ln(120/5) = 3.18, so 1.01 s. With the reset, 0.50 ms, if it fires at once. Worked by <a href={practiceCode}>practice.py</a>, item 5 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A faster multiplexer"}</H3>
<Prose>One converter serves 64 channels at 20,000 samples per second each. Half of each slot is left for settling, and the hold node settles with a time constant of 120 ns. What is the crosstalk in decibels, and is the ghost of a 4 mV neighbour below a 9 µV floor?</Prose>
<details><summary>Hint</summary><Prose>The slot is 1 ÷ (64 × 20,000) s.</Prose></details>
<details><summary>Solution</summary><Prose>The slot is 0.781 µs, half of it 0.391 µs = 3.26 time constants: e<sup>−3.26</sup>, 28.3 dB. The ghost is 154 µV, far above the floor; the settling, not the converter’s bits, limits this design. Worked by <a href={practiceCode}>practice.py</a>, item 6 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Choose a front end"}</H3>
<Prose>Three invented datasheets. A: bipolar instrumentation amplifier, 6 nV/√Hz and 0.5 pA/√Hz flat, bias 3 nA, no coupling. B: CMOS chopper amplifier, 40 nV/√Hz and 50 fA/√Hz flat, bias 100 pA, no coupling. C: neural front-end chip, 3 µV r.m.s. over 1–7500 Hz stated, bias below 30 pA for inputs within ±0.25 V, coupled with f<sub>L</sub> 0.1–300 Hz and a reset, 16 bits over ±6 mV at the electrode, CMRR 80 dB. Choose for (a) a 1.5 MΩ microwire in tissue, spike band 300–5000 Hz, (b) the same wire on the bench in salt water, (c) scalp contacts of 10 kΩ, band 1–40 Hz. Treat electrodes as resistances and ignore input capacitance. Give the noise terms and the offset for each choice.</Prose>
<details><summary>Hint</summary><Prose>For each sheet compute voltage density × √band, current density × electrode × √band, and bias × electrode (and × 1 GΩ for a microwire’s DC path). For C use only the stated 3 µV and, as an assumption, the shot bound of its bias.</Prose></details>
<details><summary>Solution</summary><Prose>(a) A: current 51.4 µV and an offset of 4.5 mV to 3 V: out. B: 2.74 µV voltage and 5.14 µV current, 5.83 µV in all, offset 0.15 to 100 mV. C: 3 µV as stated, and at most 0.32 µV from an assumed shot bound, offset at most 30 mV, coupled with a reset: C. (b) On the bench there is no hash, so the instrument is the floor: C at 3 µV beats B at 5.83. (c) A: 0.038 µV voltage, 0.031 µV current, 30 µV offset: the quietest, and DC coupling is easy at that offset; C’s 3 µV is far larger. A for the scalp. Worked by <a href={practiceCode}>practice.py</a>, item 7 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Twenty jumps"}</H3>
<Prose>With <code>frontend.py</code>, give world 3801 twenty jumps in 10 s (<code>offsets(np.random.default_rng(99), k=20)</code>) and run the chain coupled at 1 Hz. Predict the share of time clipped by summing the recovery rule over the jumps (each capped at the time to the next jump), then measure it.</Prose>
<details><summary>Hint</summary><Prose>Read ΔV<sub>out</sub> from the filtered trace 1 ms after each jump, as <code>finals.py</code> does.</Prose></details>
<details><summary>Solution</summary><Prose>The rule gives 24.2 % of the time; the simulation clips 24.0 %. Twenty jumps leave the chain blind for about a quarter of the recording. Worked by <a href={practiceCode}>practice.py</a>, item 8 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"9. A noise efficiency factor"}</H3>
<Prose>An amplifier makes 3.1 µV r.m.s. over a one-pole band of 10 kHz while drawing 6 µA. What is its NEF at 37 °C? How much current would 1.5 µV take at the same NEF?</Prose>
<details><summary>Hint</summary><Prose>Use the formula of section 6 with V<sub>T</sub> = k<sub>B</sub>T<sub>K</sub>/q<sub>e</sub>; then the current goes as one over the noise squared.</Prose></details>
<details><summary>Solution</summary><Prose>NEF = 2.83. At the same NEF, 1.5 µV takes 6 × (3.1/1.5)² = 25.6 µA. Worked by <a href={practiceCode}>practice.py</a>, item 9 of <a href={practiceOut}>its output</a>.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Hall, Makinwa and Jang (2023), <em>Quantifying Biomedical Amplifier Efficiency: The Noise Efficiency Factor</em>, IEEE Solid-State Circuits Magazine 15(2), 28–33. Six pages on what NEF measures, the common mistake in computing it, and the designs that go below 2.</li>
<li>Chen and colleagues (2022), <a href="https://arxiv.org/abs/2205.13812"><em>Recent Trends and Future Prospects of Neural Recording Circuits and Systems: A Tutorial Brief</em></a>. A short map of the whole chain: specifications, coupled and direct-coupled amplifiers, multiplexing, chopping.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except where a later date is given.</Prose>
<ul>
<li id="ref-intan">Intan Technologies, <a href="https://intantech.com/files/Intan_RHD2000_series_datasheet.pdf"><em>RHD2000 Series Digital Electrophysiology Interface Chips</em></a>, datasheet updated 8 December 2023. Read on the page images: differential gain 192 V/V in midband, step 0.195 µV referred to the electrode, DC gain 0, low corner 0.02 Hz–1 kHz with a one-pole roll-off (0.1–500 Hz on chip), high corner third-order Butterworth (page 6); input range ±5.0 mV, allowed offset ±0.4 V, CMRR 82 dB typical, crosstalk −68 dB typical between adjacent amplifiers, bias current below 20 pA within ±0.2 V, 500 pA to ±0.3 V, 20 nA to ±0.4 V, input capacitance 12 pF, noise 2.4 µV r.m.s. typical with a blank conditions cell, multiplexer 1.05 MHz with 32 amplifiers at 30,000 samples per second each (page 7); 7.6 µA per kHz of upper corner per amplifier (page 22); the fast settle function, 2.5/f<sub>H</sub> (page 24). Read as text: offset rejected by internal capacitors (page 1), the digital offset-removal filter (pages 32–33).</li>
<li id="ref-ina128">Texas Instruments, <a href="https://www.ti.com/lit/ds/symlink/ina128.pdf"><em>INA128, INA129</em></a> datasheet SBOS051G. Read on the page image (page 6): voltage noise 10, 8, 8 nV/√Hz at 10 Hz, 100 Hz, 1 kHz and current noise 0.9 and 0.3 pA/√Hz at 10 Hz and 1 kHz for chip-site origin SHE (origin FRE: 7, 6.9, 6.9 nV/√Hz and 0.17 pA/√Hz at 1 kHz); bias ±2 nA typical, ±5 nA at most. Page 4: input impedance 100 GΩ ∥ 9 pF common-mode.</li>
<li id="ref-ina333">Texas Instruments, <a href="https://www.ti.com/lit/ds/symlink/ina333.pdf"><em>INA333</em></a> datasheet SBOS445C. Read on the page image (page 5): 50 nV/√Hz at 10 Hz, 100 Hz and 1 kHz, 1 µV peak-to-peak over 0.1–10 Hz, current noise 100 fA/√Hz at 10 Hz, bias ±70 pA typical and ±200 pA at most, input impedance 100 GΩ ∥ 3 pF.</li>
<li id="ref-hall">Hall, Makinwa and Jang (2023), <a href="https://doi.org/10.1109/MSSC.2023.3256353">IEEE Solid-State Circuits Magazine 15(2), 28–33</a>, read as text from the authors’ laboratory copy: the NEF formula with the π/2 noise bandwidth, the 20 % mistake, 2.02 for a MOS differential pair (pages 29–30), no account of flicker noise (page 32).</li>
<li id="ref-chen">Chen, Tarkhan, Wu, Noshahr, Yang and Sawan (2022), <a href="https://arxiv.org/abs/2205.13812">arXiv:2205.13812</a>, read as text: target specifications (Table II), the coupled amplifier with gain C<sub>in</sub>/C<sub>f</sub> and pseudo-resistors, tens of picofarads for 1 Hz at 40 dB (page 2), chopping (section IV).</li>
<li id="ref-zhou">Zhou, Song, Wang, Wan, Yang, Yu and Zhao (2023), <a href="https://www.mdpi.com/2079-9292/12/12/2676"><em>A Review on Direct Digital Conversion Techniques for Biomedical Signal Acquisition</em></a>, Electronics 12, 2676, read as text: offsets up to 100 mV, pseudo-resistor variation, limited gain and high converter resolution for direct coupling (sections 1–2).</li>
<li id="ref-ad620">Analog Devices, <a href="https://www.analog.com/media/en/technical-documentation/data-sheets/ad620.pdf"><em>AD620</em></a> datasheet, Rev. H. Page 1 only (its features list), read on 29 December 2026: CMRR at least 100 dB at a gain of 10, 9 nV/√Hz at 1 kHz, 0.28 µV peak to peak over 0.1–10 Hz (B-grade figures where graded). Its specification tables were not read.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw the chain from electrode to code and say what each stage does; combine an amplifier’s CMRR with an unequal pair; refer every stage’s noise to the input and say when the first stage alone is enough; turn a noise density into an r.m.s. figure over a band, with its 1/f part; compute what an amplifier’s current noise and bias current do through an electrode; say what NEF measures and why halving the noise costs four times the current; find the gain window and the bits a converter needs; and compute how long a coupled amplifier is blind after a jump, and how long a shared converter must settle.</Prose>
<Prose>And which simple rule wins where. The first stage alone is enough once its gain is large; the datasheet voltage figure alone is right on the scalp and {d0(ratio128)} times too small for a bipolar part on a microwire, whose bias offset rules it out first; more gain buys nothing. In our worlds a chain coupled at 0.1 Hz lost {d3(-mod('AC 0.1 Hz').mean)} of its spikes to four jumps in 10 seconds, and the best-case reset, turning the gain down to ±50 mV and converting the offset with 16 bits each came within {d3(Math.max(...['AC 0.1 Hz reset', 'AC 0.1 Hz span 50 mV', 'DC 200 mV 16 bits'].map(a => Math.abs(mod(a).mean))))} of the reference. Three of the thirteen lines failed: the reset could not repair the 300 Hz corner, whose filter loses spikes by itself (L2); the recovery rule missed by more than 3 % on {over3} jumps (L3); and on the bench the floor shrank instead of growing (L10), only because our 100 mV offset sat on a code centre; a check after the run found it growing at other offsets.</Prose>
<Prose>Lessons that continue from here: <a href={noiseRow}>Neural Recording Noise, Referencing, Grounding and Interference</a> (planned) for where common voltage comes from and what references do; <a href={embedded}>Embedded Processing, FPGA Pipelines and Real-Time Neural Firmware</a> (planned) for what happens to the codes; <a href={telemetry}>Wireless Neural Telemetry, Power Budgets and Thermal Constraints</a> (planned) for the cost of every channel; <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a> (planned) for the pulses that make the largest jumps; and <a href={eeg}>EEG, Event-Related Potentials and MEG Measurement</a> (planned) for the scalp.</Prose>
</section>
</div>,
};

export default lessonDefinition;
