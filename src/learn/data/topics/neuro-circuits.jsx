import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { AveragingFigure, ClaimFigure, ElectrodeFigure, ScalpFigure, JarBars, JarFigure, ohms, PairFigure, RangeChart, RealPartFigure, RowSideFigure, SetupFigure, SpectrumFigure, SquaresFigure, StepFigure, TipFigure } from '../../components/lesson-labs/neurocircuits-reading-flow/NcxFigures.jsx';
import { BudgetLab, ImpedanceLab } from '../../components/lesson-labs/neurocircuits-reading-flow/NcxLabs.jsx';
import { Table } from '../../components/lesson-labs/neurocircuits-reading-flow/NcxShared.jsx';
import { budget, byhand, claims, electrode, grid, jar, scalp, share, thermal } from '../neuro-circuits-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-circuits/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), signalling = topic('neurons-synapses-neural-signaling'), systems = topic('signals-and-systems-for-neuroengineering'), sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'), membrane = topic('membrane-biophysics-ion-gradients-reversal-potentials-and-conductance'), interfaces = topic('electrode-tissue-interfaces-impedance-and-electrochemistry'), amplifiers = topic('biopotential-amplifiers-analog-front-ends-and-adc-design'), referencing = topic('neural-recording-noise-referencing-grounding-and-interference'), eeg = topic('eeg-event-related-potentials-and-meg-measurement'), stimulation = topic('electrical-neural-stimulation-recruitment-charge-and-model-limits'), complexNumbers = topic('complex-numbers-fourier-laplace-transforms'), calculus = topic('single-variable-calculus-limits-derivatives-integrals'), algebra = topic('algebra-functions-exponentials-logarithms'), variance = topic('random-variables-expectation-covariance');

/* Every computed number is read from neuro-circuits-results.js and rounded once, here.
 * A bound ("at most", "at least", "from … to") is rounded outward, never towards the claim. */
const d2 = v => v.toFixed(2), d1 = v => v.toFixed(1), d3 = v => v.toFixed(3);
const down = (v, digits = 2) => (Math.floor(v * 10 ** digits + 1e-9) / 10 ** digits).toFixed(digits);
const up = (v, digits = 2) => (Math.ceil(v * 10 ** digits - 1e-9) / 10 ** digits).toFixed(digits);
const pc = (v, digits = 1) => (100 * v).toFixed(digits);
const sgn = v => `${v < 0 ? '−' : '+'}${Math.abs(100 * v).toFixed(1)} %`;
const span = (s, digits = 2) => `${down(s.low, digits)} to ${up(s.high, digits)}`;
const dash = (low, high, digits = 2) => `${down(low, digits)}–${up(high, digits)}`;

const H = byhand, T = H.thermal, RC = H.rc, SH = H.sheet;
const A = claims.A, B = claims.B, Cl = claims.C, D = claims.D;
const base = budget.base, rem = budget.remainder;
const buy = start => budget.purchases.find(p => p.change.startsWith(start));
const suppose = level => budget.suppose.find(s => s.hash === level);
const spike = thermal.spans.spike, low = thermal.spans.low;
const cellOf = (bandName, n, leak) => thermal.cells[bandName][`${n}|${leak}`];
const LEAK_NAMES = [['none', 'no leak'], ['1000M', '1000 MΩ'], ['100M', '100 MΩ'], ['12M', '12 MΩ']];
const EXPONENTS = grid.exponents.map(n => n.toFixed(2));
const thermalRows = bandName => EXPONENTS.map(n => [n, ...LEAK_NAMES.map(([key]) => d2(cellOf(bandName, n, key)))]);
const arm = (c, figure, reading, name) => c[reading][figure].arms[name];
const rel = (c, name) => arm(c, '10', 'rms', name) / c.rms['10'].central - 1;
const recorded = c => c.peak / c.rms['10'].centralBudget.total;
const others = share.others;
const HEADLINE = 'at a hash of 10 µV r.m.s. or more the instrument hardly matters';

const rangeRows = [
  { name: 'one converter count [ours]', low: H.count_uV * 1e-6, kind: 'limit', text: `${d3(H.count_uV)} microvolts` },
  { name: 'noise [source: Intan datasheet]', low: grid.amp_uV * 1e-6, kind: 'floor', text: `the headstage’s own noise, ${grid.amp_uV} microvolts r.m.s.` },
  { name: '1 MΩ over 10 kHz, thermal [ours]', low: T['1MOhm_10kHz_body'] * 1e-6, kind: 'floor', text: `${d1(T['1MOhm_10kHz_body'])} microvolts r.m.s.` },
  { name: 'floor [source: Marblestone 2013]', low: 10e-6, high: 20e-6, kind: 'floor', text: 'more than 10 to 20 microvolts, kind not stated' },
  { name: 'floor [source: Greenhorn 2024]', low: 20e-6, kind: 'floor', text: '20 microvolts, kind not stated' },
  { name: 'spike [source: Marblestone 2013]', low: 100e-6, high: 1000e-6, kind: 'signal', text: 'a spike beside the electrode, 100 to 1000 microvolts peak' },
  { name: 'window [source: Intan datasheet]', low: 5e-3, kind: 'limit', text: 'the input’s working window, plus or minus 5 millivolts' },
  { name: 'offset [source: Intan datasheet]', low: 0.4, kind: 'limit', text: 'the standing offset the input allows, plus or minus 0.4 volts' },
];

const claimTable = figure => [['A', A], ['B', B], ['C', Cl]].map(([name, c]) => {
  const cell = c.rms[figure], a = cell.arms;
  return [name, `${d2(cell.central)} (${dash(cell.low, cell.high)}); ${cell.passing} of ${cell.rows}`, d2(a.datasheetRival), d2(a.peakOverHash), d2(a.ruleAmpHash), d2(a.ruleBare), d1(a.datasheetAlone)];
});

const lessonDefinition = {
  title: 'Physical Units and Circuit Foundations for Neural Engineering',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="ncx-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neural Engineering: From Biological Questions to Engineered Systems. The page uses powers of ten, square roots and logarithms; complex numbers and one integral appear only in parts marked “Deeper”.">Learn the arithmetic a neural engineer does before any biology: units and sizes by hand, the few circuit rules behind every recording, what an electrode is as a circuit, and how to decide whether a recording could have seen what someone says it saw.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10 without the parts marked “Deeper”.</Prose>

<Prose>A slide at a lab meeting reads: <em>“spikes from single cells on 1.2 MΩ tungsten, 300 Hz to 5 kHz, 25 µV, at a signal-to-noise ratio of 5.”</em> We made this sentence up, as we made up the three other claims this page decides; sentences of this kind are common, and the question about them is always the same. Could that recording have seen that?</Prose>

<Prose>To answer you need four numbers, each with its unit: the height of the spike in microvolts (µV, millionths of a volt), the size of everything else the electrode hears from the tissue, the noise the instrument makes itself, and the range of frequencies in which the last two were counted. The slide gives the first and the last. (Its other units, megohms and kilohertz, are explained in section 2.) This lesson teaches how to get the other two by hand, and what the electrode does to all of them.</Prose>

<Prose><strong>Nothing on this page is a claim about a patient, a treatment or the safety of any device.</strong> Every number carries one of three marks. <strong>[source: …]</strong> is a number we read in a document, named where it is used and listed under Technical references, and we say which kind: a manufacturer’s datasheet, a published measurement, somebody else’s simulation, or a requirement in a guideline. <strong>[choice]</strong> is a number we picked. <strong>[ours]</strong> is our own arithmetic. We recorded nothing ourselves.</Prose>

<Prose>In brief, and it starts against the electrode. The voltage made by all the other neurons near the tip is called the <strong>hash</strong>. We could not find a document that reports the hash by itself, so we chose two levels for it, 10 and 20 µV r.m.s., under two published totals. (R.m.s. is the usual way of giving the size of a noise; section 3 explains it.) With that choice, <strong>{HEADLINE}</strong>: a perfect electrode would improve the slide’s ratio by {pc(buy('no electrode').relative)} %, halving the hash by {pc(buy('hash 10 to 5').relative, 0)} %. The simplest sum, the spike’s peak divided by √(hash² + the datasheet’s noise²), with no model of the electrode at all, lands within {up(100 * Math.max(rel(A, 'datasheetRival'), rel(B, 'datasheetRival'), rel(Cl, 'datasheetRival')), 0)} % of the full calculation on our three recordings in tissue. The circuit arithmetic of this page pays where there is little or no hash (on the bench, in salt water, a perfect electrode would improve the ratio by {pc(suppose(0).gain, 0)} %), at the extremes (a very fine tip), and whenever you must say which part to change.</Prose>

<Prose>And the slide? <strong>Not possible if the floor figures are r.m.s.; undecided, and decided by the electrode, if they are peak-to-peak.</strong> Those two words name two ways of stating the size of a noise, about six times apart, and neither published total says which it uses. Read one way, the slide’s ratio is {dash(A.rms['20'].low, A.rms['10'].high, 1)} where 5 was claimed. Read the other way it is {dash(A.pp['20'].low, A.pp['10'].high, 1)}, the electrode decides, and the simplest sum is {pc(arm(A, '10', 'pp', 'datasheetRival') / A.pp['10'].central - 1, 0)} % too high. Section 8 works this out.</Prose>

<H2>{"1. A thermometer taped to a jar"}</H2>

<Prose>Before any volts, the same job in degrees. Ines keeps a jar of sourdough starter on the kitchen windowsill. An hour after feeding it she says: “it woke up, it warmed by half a degree.” Her evidence is a small digital thermometer taped to the outside of the glass. Could that thermometer have seen that? Every number in this story is invented [choice]; it says nothing about how much a real starter warms.</Prose>

<Prose>The thermometer is not in the dough. Heat leaves the dough through the glass, and then leaves the thermometer into the room. These are two things in a row, and the thermometer sits between them, so it shows a temperature somewhere between the inside and the room. Where, depends on both. Say the glass resists heat with a strength of {jar.glass} and the air around the thermometer with a strength of {jar.air}, in the same unit. Then the thermometer sits {jar.air} ÷ ({jar.glass} + {jar.air}) = {d1(jar.share)} of the way up from the room to the inside. We call that fraction <strong>the share</strong>.</Prose>

<JarFigure />

<Prose>The drawing shows the rise falling across the two paths. Half a degree inside arrives at the thermometer as {d2(jar.arrives)} °C. Notice that the share cannot be read off the glass alone. Tape a foam pad over the thermometer and the second path becomes {jar.pad} instead of {jar.air}; the share becomes {jar.pad} ÷ ({jar.glass} + {jar.pad}) = {d1(jar.sharePadded)}, with the same glass.</Prose>

<Prose>Now the things that disturb the reading. One look at the display scatters by {jar.scatter} °C, because draughts come and go. The display also moves in steps of {jar.step} °C, which adds a little more. So Ines takes {jar.readings} readings before feeding and {jar.readings} after, and compares the two averages. Averaging helps: the difference of the two averages scatters by only {d3(jar.wobble)} °C. Her {d2(jar.arrives)} °C stands {d1(jar.above)} times above that.</Prose>

<Prose>But during that hour the sun comes round onto the sill and warms the whole jar by {jar.sun} °C. At the thermometer that is {d2(jar.sunArrives)} °C. It is real heat in the real jar, it is larger than what she is looking for, and no amount of averaging removes it, because it is the same in every reading.</Prose>

<JarBars />

<Prose>Three things follow, and the rest of the page repeats them in volts. A thermometer with ten times finer steps would improve the scatter by {pc(jar.fineGain)} %: the thermometer was never the problem. The foam pad raises her signal from {d2(jar.arrives)} to {d2(jar.arrivesPadded)} °C, and raises the sun’s part from {d2(jar.sunArrives)} to {d2(jar.sunArrivesPadded)} °C: the share is taken from both alike, so their ratio stays {jar.rise} ÷ {jar.sun}. What would work is a second jar beside the first, same glass, same thermometer, not fed, and the difference between the two. So the thermometer could have seen {d2(jar.arrives)} °C. It could not tell hers from the sun’s.</Prose>

<Prose>One more thing about the thermometer: it lags. After a sudden change it has covered {pc(jar.lagAfter['40'], 0)} % of the way after {jar.lag} seconds and {pc(jar.lagAfter['120'], 0)} % after two minutes. Section 2 shows where those two percentages come from.</Prose>

<H2>{"2. Circuits by hand"}</H2>

<Prose>Her degrees now become volts. Four rules carry almost every calculation in this field, and all four can be done on paper. A <strong>voltage</strong> (unit volt, V) is always a difference between two places, as a temperature rise is; a recording is the voltage between an electrode and a second, reference electrode. A <strong>current</strong> (ampere, A) is charge flowing per second. A <strong>resistance</strong> (ohm, Ω) says how much voltage it takes to push a current through something.</Prose>

<SetupFigure />

<Prose>Follow the drawing from the tissue to the computer. The recording is the voltage between the electrode and the reference. Four things reach it: the spike of the cell beside the tip and the hash of all the others, both in the tissue; the electrode’s own noise; and the amplifier’s noise, added in the headstage. The rest of the page weighs them against one another, and the four rules below are all it takes.</Prose>

<H3>{"Ohm’s law, and the prefixes"}</H3>

<Equation>{"V = I \\times R, \\qquad P = V \\times I"}</Equation>

<Prose>Voltage equals current times resistance; power <M>{"P"}</M> (watt, W) equals voltage times current. Neural quantities are far from 1 in every unit, so the prefixes do the work: pico (p) is 10⁻¹², nano (n) 10⁻⁹, micro (µ) 10⁻⁶, milli (m) 10⁻³, kilo (k) 10³, mega (M) 10⁶, giga (G) 10⁹. To multiply, add the powers. The current through one ion channel is of order 1 pA and a resting neuron has a resistance of about 100 MΩ to 10 GΩ <Src id="kleinfeld">Kleinfeld, lecture notes</Src>. One picoampere through one gigaohm is 10⁻¹² × 10⁹ = 10⁻³ V = {d1(H.products['1pA_1GOhm_mV'])} mV. That one product explains why single channels can move a small cell’s voltage at all.</Prose>

<Prose><strong>Do this one yourself:</strong> an amplifier lets up to 20 pA leak through its input <Src id="intan">Intan RHD2000 datasheet, for inputs within ±0.2 V</Src>. What voltage does that make across 100 MΩ?</Prose>
<Prose>Result: 20 × 10⁻¹² × 100 × 10⁶ = 2000 × 10⁻⁶ V = {d1(H.products['20pA_100MOhm_mV'])} mV [ours]. A second one, which the datasheet itself prints: 5 nA through 1 MΩ is {d1(H.products['5nA_1MOhm_mV'])} mV.</Prose>

<H3>{"Two in a row, two side by side"}</H3>

<Prose>Two resistances <strong>in a row</strong> carry the same current, and their voltages add, so their resistances add. That is the jar: glass, then air. Two resistances <strong>side by side</strong> have the same voltage across them and share the current, so the pair is easier to pass than either one: their reciprocals add.</Prose>

<Equation>{"R_{\\text{row}} = R_1 + R_2, \\qquad \\frac{1}{R_{\\text{side}}} = \\frac{1}{R_1} + \\frac{1}{R_2}"}</Equation>

<RowSideFigure />

<Prose>In a row, the voltage divides in proportion to the resistances, exactly as the temperature did across glass and air. The second one’s part of the whole is</Prose>

<Equation>{"\\text{share} = \\frac{R_2}{R_1 + R_2}"}</Equation>

<Prose>With {jar.glass} and {jar.air} this is the jar’s {d1(jar.share)}. Hold on to this formula: section 5 is nothing else.</Prose>

<H3>{"A capacitor stores charge"}</H3>

<Prose>Two conductors close together with an insulator between them form a <strong>capacitor</strong>. It lets no steady current through. It holds a charge <M>{"Q"}</M> (coulomb, C) in proportion to the voltage across it, and the proportion is its capacitance <M>{"C"}</M> (farad, F):</Prose>

<Equation>{"Q = C \\times V, \\qquad I = C \\times \\frac{\\text{change of } V}{\\text{time}}"}</Equation>

<Prose>The second form says the same thing over time: to change the voltage on a capacitor you must deliver charge, and that takes current. The input of a recording amplifier has a capacitance of 12 pF <Src id="intan">Intan RHD2000 datasheet</Src>. At 100 µV it holds 12 × 10⁻¹² × 100 × 10⁻⁶ = {d1(H.charge['12pF_100uV_fC'])} fC, where f is femto, 10⁻¹⁵. Two products worth knowing by heart: 1 pF at 1 V holds {H.charge['1pF_1V_pC'].toFixed(0)} pC, and 1 nA flowing for 1 ms carries {H.charge['1nA_1ms_pC'].toFixed(0)} pC. <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> counts the charge of one spike in the same unit, and <a href={membrane}>Membrane Biophysics</a> builds the cell’s membrane out of exactly this capacitor.</Prose>

<H3>{"A resistance, then a capacitor: nothing happens at once"}</H3>

<Prose>Put a resistance in a row with a capacitor and apply a sudden step of voltage. The capacitor’s voltage cannot jump, because charge has to arrive through the resistance first. At the start the whole step stands across the resistance and the current is largest; as the capacitor fills, less voltage is left to push, the current falls, and the filling slows. A quantity that approaches its goal at a rate proportional to the distance left follows</Prose>

<Equation>{"V_C(t) = V_{\\text{step}}\\left(1 - e^{-t/\\tau}\\right), \\qquad \\tau = R \\times C"}</Equation>

<Prose>The product <M>{"\\tau"}</M> is the <strong>time constant</strong>. Its unit check: ohm × farad = (V/A) × (A·s/V) = seconds. After one time constant the capacitor has covered {pc(RC.after['1'])} % of the step, after three {pc(RC.after['3'])} %, after five {pc(RC.after['5'])} %. These are the thermometer’s percentages from section 1: its lag is a time constant of {jar.lag} s.</Prose>

<StepFigure />

<Prose>The drawing uses the numbers that matter later: 1.2 MΩ and 12 pF give 1.2 × 10⁶ × 12 × 10⁻¹² = {d1(RC.tau_us)} µs. A 100 µV step stands at {d1(RC.step_uV_at_tau)} µV after {d1(RC.tau_us)} µs. A spike outside a cell lasts about a millisecond <Src id="greenhorn">Greenhorn and colleagues 2024, measured in rats</Src>, roughly seventy of these time constants, so this pair would pass its shape almost untouched.</Prose>

<H3>{"The same capacitor, frequency by frequency"}</H3>

<Prose>A slow voltage gives the capacitor time to fill, and then no current flows: it blocks. A fast voltage keeps it charging and discharging: it passes. For a steady wave of frequency <M>{"f"}</M> (hertz, Hz, cycles per second) a capacitor therefore behaves like a resistance that shrinks with frequency. The general word for “resistance that may depend on frequency” is <strong>impedance</strong>, written <M>{"Z"}</M>, still in ohms:</Prose>

<Equation>{"|Z_C| = \\frac{1}{2\\pi f C}"}</Equation>

<Prose>For 12 pF this is {H.capacitor['10Hz_MOhm'].toFixed(0)} MΩ at 10 Hz and {d1(H.capacitor['1kHz_MOhm'])} MΩ at 1 kHz [ours]; the datasheet prints 1300 and 13 MΩ. The frequency at which a resistance and a capacitor have equal impedance is <M>{"1/(2\\pi R C)"}</M>; for 1.2 MΩ and 12 pF that is {(RC.corner_Hz / 1000).toFixed(0)} kHz. How a whole signal is built from such waves, and what a filter does to it, is the subject of <a href={systems}>Signals and Systems for Neuroengineering</a>.</Prose>

<H3>{"Decibels, and one unit check"}</H3>

<Prose>Ratios of voltages in this field run over many powers of ten, so they are often given in <strong>decibels</strong> (dB): 20 times the <a href={algebra}>logarithm to base 10</a> of the ratio. A ratio of 10 is 20 dB, a ratio of 100 is 40 dB, and a ratio of 2 is about {d1(20 * Math.log10(2))} dB.</Prose>

<Prose><strong>Do this one yourself:</strong> a datasheet says an amplifier rejects a voltage common to both its inputs by 82 dB. By what factor is that?</Prose>
<Prose>Result: 82 ÷ 20 = 4.1, and 10 to the power 4.1 is {H.decibel['82'].toFixed(0)} [ours]. For 90 dB it is {H.decibel['90'].toFixed(0)}.</Prose>

<Prose><strong>And a unit check to do yourself:</strong> section 6 will use the product “energy × resistance × frequency”, in joule × ohm × hertz. Show that this is a voltage squared.</Prose>
<Prose>Result: a joule is a watt-second, and a watt is a volt times an ampere, so J = V·A·s. An ohm is V/A. A hertz is 1/s. Multiplying: (V·A·s) × (V/A) × (1/s) = V². A formula whose units do not come out right is wrong; one whose units do come out right may still be wrong, but it has passed the cheapest test there is.</Prose>

<H2>{"3. Sizes: the range chart"}</H2>

<Prose>With the units in hand, here is what one amplifier input has to cope with. The chart puts eight sizes on one axis on which every tick is ten times the one before. The <a href={opening}>decade chart of Neural Engineering: From Biological Questions to Engineered Systems</a> shows the span biology covers, from one ion to one spike; this one shows the span a single input must survive.</Prose>

<RangeChart rows={rangeRows} />

<Prose>Read it from the right. Where metal meets salt water a standing voltage appears, and the input must allow up to ±0.4 V of it <Src id="intan">Intan RHD2000 datasheet</Src>. That is {H.ratios.offsetOverSpike.toFixed(0)} times a 100 µV spike, or {d1(H.decibel.ratio4000_dB)} dB. The amplifier works properly only inside a window of ±5 mV <Src id="intan">Intan RHD2000 datasheet</Src>, {H.ratios.offsetOverWindow.toFixed(0)} times smaller than that offset, which is why the first thing every recording amplifier does is remove the steady part. A spike from a neuron right beside the electrode has a peak of 100 to 1000 µV (its source writes 0.1 to 1.0 mV; we converted) and falls by a factor of <em>e</em>, about 2.7, for every 28 µm of distance, as measured in salamander retina and cat cortex <Src id="marblestone">Marblestone and colleagues 2013, a review; the temperature is not stated</Src>. Voltages outside a cell are always given in microvolts on this page; across the membrane the same event is about a thousand times larger, and <a href={signalling}>Neurons, Synapses & Neural Signaling</a> says how much larger at which distance.</Prose>

<Prose>Then the floors. Two documents give a total for everything a recording shows when no spike is there. A review writes that noise and interference together “realistically” produce more than 10 to 20 µV of voltage fluctuations <Src id="marblestone">Marblestone and colleagues 2013</Src>. A paper on flexible electrode arrays in rats reports a background noise of 20 µV after filtering to 300 Hz–10 kHz <Src id="greenhorn">Greenhorn and colleagues 2024, measured</Src>. Neither says whether its figure is an r.m.s. or a peak-to-peak value, and both are the whole floor, instrument included. Keep that in mind; it comes back in sections 7 and 8. Below them sits the amplifier’s own noise, {grid.amp_uV} µV r.m.s. [source: <a href="#ref-intan">Intan RHD2000 datasheet</a>; “typical”; the conditions cell of the table is blank; the table is headed 25 °C; a comment says it varies slightly, by less than 15 %, with the amplifier’s bandwidth]. At the far left is the smallest step a 16-bit converter can show over ±10 mV: 20 mV ÷ 2¹⁶ = {d3(H.count_uV)} µV [ours]. What that step does to a signal belongs to <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a>.</Prose>

<Prose><strong>R.m.s.</strong> needs one sentence. A noise has no single height; its root-mean-square value is the square root of the average of its squared values, and for the bell-shaped noise met here it is the standard deviation. A “peak-to-peak” figure for the same noise is commonly taken as about six times the r.m.s. [choice: six standard deviations].</Prose>

<H2>{"4. The electrode is a circuit"}</H2>

<Prose>The microvolts of section 3 have to get from the tissue into a wire, and what stands in between is not a wire. Where metal meets salt water, charge cannot simply cross. It piles up on both sides of the surface, which makes the surface behave almost like a capacitor, and a little of it does cross, which is a leak beside that capacitor. Before the surface, the current has to squeeze through the liquid around the tip, which is a plain resistance. So an electrode is three parts, and unlike Ines’s glass, it changes with frequency.</Prose>

<TipFigure />

<Prose>Look at the tip first. The insulation leaves only the very end of the wire bare. Current from the neuron crosses the liquid around the tip, then meets the double layer on the metal, where most of the charge is stored and a little crosses. Each of those becomes one part of the circuit below.</Prose>

<ElectrodeFigure />

<Prose>The circuit shows them in order. From the tissue the path runs through the <strong>series resistance</strong> <M>{"R_s"}</M>, then through the <strong>almost-capacitor</strong> with the <strong>leak</strong> <M>{"R_{ct}"}</M> side by side with it, and arrives at the amplifier’s input. From there the input’s 12 pF lead to the reference. This is section 2’s row: the electrode is the first thing in it, the input’s capacitance the second.</Prose>

<Prose>Why “almost”? An ideal capacitor’s impedance falls in proportion to 1/<M>{"f"}</M>. A real electrode surface falls a little more slowly, as 1/<M>{"f^{\\,n}"}</M> with an exponent <M>{"n"}</M> just under 1. On paper with logarithmic axes that is a straight line of slope −<M>{"n"}</M>. One paper that fitted this circuit to its electrodes reports <M>{"n"}</M> between 1 and 0.88 and leaks of 0.7 and 0.98 MΩ on flexible sites against 97 MΩ on a rigid one <Src id="greenhorn">Greenhorn and colleagues 2024, measured in salt solution, on sites reading 44 to 67 kΩ at 1 kHz, under a 500 mV bias</Src>. We know of no such fit for a 1.2 MΩ wire or a 5 MΩ tip, so wherever this page puts those exponents and leaks on larger electrodes, that is a [choice], and we widen it: <M>{"n"}</M> from 0.80 to 1, leaks from 12 MΩ to none. The source fits two such stages in a row; we use one.</Prose>

<Prose>An electrode is usually described by one number, the size of its impedance at 1 kHz. A whole family of electrodes shares any such number, and a source says of the practice <Src id="akwaboah">Akwaboah and Etienne-Cummings 2024</Src> that a single-frequency reading “does not offer sufficient spectral impedance information”. Sections 5 and 6 compute how much that matters, and section 7 shows that in tissue, {HEADLINE}, so the family’s differences are small beside what the tissue adds. What the surface is chemically, and how materials change it, belongs to <a href={interfaces}>Electrode-Tissue Interfaces, Impedance and Electrochemistry</a>.</Prose>

<div className="ncx-branch">
<p className="ncx-branch-head">Deeper: the almost-capacitor in symbols. A first reading can skip to section 5.</p>
<Prose>Impedances that shift a wave in time as well as scaling it are written as <a href={complexNumbers}>complex numbers</a>, with <M>{"j"}</M> the square root of −1. With <M>{"f_0"}</M> = 1 kHz, the almost-capacitor (the sources call it a constant-phase element) and the whole electrode are</Prose>
<Equation>{"Z_{\\text{cpe}}(f) = Z_c\\,(j f/f_0)^{-n}"}</Equation>
<Equation>{"Z_e(f) = R_s + \\left(\\frac{1}{Z_{\\text{cpe}}(f)} + \\frac{1}{R_{ct}}\\right)^{-1}"}</Equation>
<Prose>where <M>{"Z_c"}</M> is the element’s size at 1 kHz. Since <M>{"j^{-n} = \\cos(n\\pi/2) - j\\sin(n\\pi/2)"}</M>, the element’s size is <M>{"Z_c (f_0/f)^n"}</M>, its phase is −90<M>{"n"}</M> degrees at every frequency (hence the name), and its real part is its size times <M>{"\\cos(n\\pi/2)"}</M>. At <M>{"n"}</M> = 0.9 that factor is {d3(electrode.realPart.find(r => r.n === 0.9).realOverMagnitude)}; at <M>{"n"}</M> = 1 it is 0. The sources write the element as 1/(Q(jω)ⁿ); it is the same object with <M>{"Z_c = 1/(Q(2\\pi f_0)^n)"}</M>. Not every combination exists: the series part and the leak together must exceed the size asked for at 1 kHz, and our programs refuse the rest.</Prose>
<p className="ncx-branch-end">End of the deeper part.</p>
</div>

<H2>{"5. What the electrode takes away"}</H2>

<Prose>An impedance means nothing alone, just as Ines’s glass meant nothing without the path behind the thermometer. The electrode and the amplifier’s input are two things in a row, so the input sees a share of the voltage in the tissue:</Prose>

<Equation>{"\\beta(f) = \\left|\\frac{Z_{\\text{in}}(f)}{Z_e(f) + Z_{\\text{in}}(f)}\\right|"}</Equation>

<Prose>This is section 2’s share with impedances in place of resistances; <M>{"\\beta"}</M> is our letter for it. From the two sizes at 1 kHz alone, a shortcut is 1 ÷ (1 + |Z<sub>e</sub>| ÷ |Z<sub>in</sub>|). The drawing shows both impedances for an electrode that reads 1.2 MΩ at 1 kHz, against the 12 pF input, and below them the share that is lost.</Prose>

<SpectrumFigure />

<Prose>Both lines fall with frequency, almost in parallel, so the loss is nearly the same across three powers of ten of frequency. The table gives it for four electrodes that all read 1.2 MΩ at 1 kHz with a series resistance of 50 kΩ.</Prose>

<Table caption="Share of the tissue’s voltage lost before the input: four electrodes reading 1.2 MΩ at 1 kHz, series resistance 50 kΩ, input 12 pF [ours]" headings={['frequency', 'electrode’s size (n 0.9, no leak)', 'input’s size', 'lost: n 0.9, no leak', 'lost: n 0.9, 100 MΩ leak', 'lost: n 0.8, no leak', 'lost: n 1.0, no leak']}
  rows={share.table.map(r => [r.f >= 1000 ? `${r.f / 1000} kHz` : `${r.f} Hz`, ohms(r.ze), ohms(r.zin), `${pc(r.n09, 2)} %`, `${pc(r.n09leak, 2)} %`, `${pc(r.n08, 2)} %`, `${pc(r.n10, 2)} %`])} />

<Prose>Two things in it are worth a pause. The loss is slightly <em>larger</em> at high frequency, not at low. “A capacitive electrode blocks slow signals” is wrong for this pair, because what it is divided against is a capacitor too; with <M>{"n"}</M> = 1 both are capacitors and the loss is the same at every frequency. And the one number at 1 kHz is enough here: the shortcut gives {pc(others['1200k'].shortcut, 2)} %, and the four electrodes lose between {pc(share.at1kHz.low, 2)} % and {pc(share.at1kHz.high, 2)} % at 1 kHz.</Prose>

<Prose>The loss is not always small. At 1 kHz a 67 kΩ site loses {pc(others['67k']['1000'], 1)} %, a 0.5 MΩ electrode {pc(others['500k']['1000'], 1)} %, the 1.2 MΩ wire {pc(others['1200k']['1000'], 1)} % and a 5 MΩ tip {pc(others['5000k']['1000'], 1)} % [ours]. The lab below lets you change the electrode, its exponent and the input’s capacitance. Its question is: when does the share stop being close to 1?</Prose>

<ImpedanceLab />

<H3>{"Who pays the share"}</H3>

<Prose>Here the jar gives the answer before the algebra. The pad raised Ines’s signal and the sun’s part alike. In the same way, the spike and the hash are both voltages in the tissue, both stand before the electrode, and both reach the input multiplied by the same share. The noise the electrode makes itself (section 6) arises inside the electrode, in the same row, and is divided in the same way. Only the amplifier’s own noise is added after the divider and is spared. Writing <M>{"\\sigma"}</M> for an r.m.s. noise, <M>{"\\sigma_{bg}"}</M> for the hash, <M>{"\\sigma_{th}"}</M> for the electrode’s own, <M>{"\\sigma_{amp}"}</M> for the amplifier’s, and <M>{"A"}</M> for the spike’s peak at the tip:</Prose>

<Equation>{"\\sigma_{tot}^2 = \\beta^2\\left(\\sigma_{th}^2 + \\sigma_{bg}^2\\right) + \\sigma_{amp}^2, \\qquad \\text{ratio} = \\frac{\\beta A}{\\sigma_{tot}}"}</Equation>

<Prose>We call <M>{"\\sigma_{tot}"}</M> <strong>the floor</strong>: everything at the amplifier’s input when no spike is there, in a named band of frequencies. The squares are there because independent noises add as squares, like the sides of a right triangle (<a href={variance}>Random Variables, Expectation & Covariance</a> shows why). Two consequences. Against the hash alone the share cancels: <M>{"\\beta A"}</M> over <M>{"\\beta\\sigma_{bg}"}</M> is <M>{"A/\\sigma_{bg}"}</M>. And a small share does only one thing: it makes the amplifier’s own noise count for more, by 1/<M>{"\\beta"}</M>. Even the 5 MΩ tip, which loses over a quarter of the signal, loses the same quarter of the hash; what the tip costs is its own noise and a heavier amplifier term, which section 8 puts at {pc(rel(B, 'datasheetRival'), 0)} % of the ratio. That is why {HEADLINE}.</Prose>

<Prose>The conditions, once. The statement holds frequency by frequency; over a band the electrode’s own noise passes with an effective share of {d3(base.thermalShare)} where the spike and a flat hash pass with {d3(base.share)}. It needs an input that is a pure capacitance; an input with a resistance adds noise of its own. The amplifier also pushes a small noise current back through the electrode, which grows with the electrode’s impedance; the datasheet gives no figure for it and it is not in our sums. And the reference electrode has an impedance and a noise too, which we leave out. These belong to <a href={amplifiers}>Biopotential Amplifiers, Analog Front Ends and ADC Design</a>.</Prose>

<H2>{"6. What the electrode adds"}</H2>

<Prose>The electrode takes a share from everything alike. Does it add anything of its own? Unlike the glass, yes. The charges in any resistance are jostled by heat, and that jostling is a small random voltage. Johnson measured it in 1928 and Nyquist derived it in the same year. For a plain resistance <M>{"R"}</M> at absolute temperature <M>{"T_K"}</M> (kelvin, K), counted over a band of width <M>{"\\Delta f"}</M>:</Prose>

<Equation>{"\\sigma_{th} = \\sqrt{4\\,k_B\\,T_K\\,R\\,\\Delta f}"}</Equation>

<Prose>Here <M>{"k_B"}</M> is Boltzmann’s constant, 1.380 649 × 10⁻²³ joule per kelvin, exact by definition <Src id="nist">NIST CODATA</Src>. The product <M>{"k_B T_K"}</M> is an energy, {(T.kT_body_J * 1e21).toFixed(3)} × 10⁻²¹ J at 37 °C; sources write it kT, and it is the same product. Under the root stands energy × resistance × frequency, which section 2 showed to be a voltage squared. Conditions: one temperature throughout, and a passive part that responds in proportion.</Prose>

<Prose>For work by hand, fold the constants into one number, <strong>the thermal constant</strong>: at 37 °C,</Prose>

<Equation>{`\\sigma_{th} \\approx ${d3(T.constant_body)}\\ \\mu\\text{V} \\times \\sqrt{R\\,[\\text{M}\\Omega] \\times \\Delta f\\,[\\text{Hz}]}`}</Equation>

<Prose>and {d3(T.constant_room)} at 25 °C [ours]. One megohm over 10 kHz: {d3(T.constant_body)} × √(1 × 10 000) = {d1(T['1MOhm_10kHz_body'])} µV r.m.s. Two of our sources make this estimate. One prints “≃ 12 µV” for 1 MΩ over 10 kHz and the other “≈ 9 µV” for 0.5 MΩ over 10 kHz [source: <a href="#ref-kleinfeld">Kleinfeld, lecture notes</a>, and <a href="#ref-marblestone">Marblestone and colleagues 2013</a>; both resistances and the bandwidth are assumed there]; at 37 °C we get {d2(T['1MOhm_10kHz_body'])} and {d2(T.halfMOhm_10kHz_body)}, at 25 °C {d2(T['1MOhm_10kHz_room'])} and {d2(T.halfMOhm_10kHz_room)}.</Prose>

<H3>{"A published table you can rebuild"}</H3>

<Prose>The headstage’s datasheet lists the largest resistor that may be put in series with each input if a 10 % rise in noise over its 2.4 µV r.m.s. is accepted. A 10 % rise means a total of 2.64 µV, so the added part is √(2.64² − 2.4²) = {d3(SH.addedInAll_uV)} µV. The resistors sit on both inputs, so each may add {d3(SH.addedInAll_uV)} ÷ √2 = {d3(SH.addedEach_uV)} µV. Solving the formula for <M>{"R"}</M> with the datasheet’s own kT of 4.12 × 10⁻²¹ J gives the middle column.</Prose>

<Table caption={<>The datasheet’s series-resistor table rebuilt from the formula [ours], beside what it prints [source: <a href="#ref-intan">Intan RHD2000 datasheet</a>, read on the page image]</>} headings={['amplifier bandwidth', 'computed', 'largest standard resistor value below it', 'the datasheet prints']}
  rows={SH.rows.map(r => [r.bandwidth >= 1000 ? `${r.bandwidth / 1000} kHz` : `${r.bandwidth} Hz`, `${d2(r.computed / 1000)} kΩ`, `${r.standard / 1000} kΩ`, `${r.printed / 1000} kΩ`])} />

<Prose>All six rows land on the printed value. That resistors come in a standard series of values, and that the table rounds down to it, is our reading of how the table was made; the datasheet does not say so.</Prose>

<H3>{"An electrode is not a resistance"}</H3>

<Prose>Now the catch. Johnson’s own summary says the quantity that enters is the <em>real</em> component of the impedance: the part that turns electrical energy into heat. A capacitor stores energy and gives it back; it has no such part and makes no thermal noise. An electrode is mostly an almost-capacitor, so only a fraction of its size counts. The dashed line in the drawing of section 5 is that fraction: it lies well under the solid one. The honest sum adds up the real part across the band; we call it <strong>the full sum</strong>.</Prose>

<Prose>The usual rule of thumb ignores this. It takes the size at 1 kHz, treats it as a resistance, and applies the formula above. We call it <strong>the 1 kHz rule</strong>. The two estimates quoted above are this rule in print, each marked as approximate by its author. For electrodes that all read 1.2 MΩ at 1 kHz with a series resistance of 50 kΩ, the rule says {d2(thermal.rule.spike)} µV r.m.s. in a 300–5000 Hz band for every one of them. The full sum says:</Prose>

<Table caption={`The electrode’s own thermal noise in µV r.m.s., 300–5000 Hz, for electrodes reading 1.2 MΩ at 1 kHz, series resistance 50 kΩ, 37 °C [ours]. The 1 kHz rule gives ${d2(thermal.rule.spike)} for every cell.`} headings={['exponent n', ...LEAK_NAMES.map(([, name]) => name)]} rows={thermalRows('spike')} />

<Prose>In this band the rule is {span(spike.ruleOverAll)} times too large on every row (from {down(spike.ruleOverAllSeries.low)} times if the series resistance is 150 kΩ). It is a cautious over-estimate and a wasteful one. Change the band to 1–300 Hz, sixteen times narrower, and the rule says {d2(thermal.rule.low)} µV:</Prose>

<Table caption={`The same electrodes, 1–300 Hz [ours]. The 1 kHz rule gives ${d2(thermal.rule.low)} for every cell.`} headings={['exponent n', ...LEAK_NAMES.map(([, name]) => name)]} rows={thermalRows('low')} />

<Prose>Now the rule is too <em>small</em>, by a factor of {down(1 / low.ruleOverLeak.high, 1)} to {up(1 / low.ruleOverLeak.low, 1)}, for every electrode with a leak, and for those without one up to <M>{"n"}</M> = 0.95. Only one corner goes the other way: an ideal capacitor with no leak (<M>{"n"}</M> = 1) makes just the noise of its 50 kΩ series resistance, {d2(cellOf('low', '1.00', 'none'))} µV, and there the rule is {up(low.ruleOverNoLeak.high, 1)} times too large. No fit we read has that corner; every one has a leak. Notice also that the narrow band is not quieter than the wide one. The real part of the impedance climbs as the frequency falls, and takes back what the narrower band gave.</Prose>

<RealPartFigure />

<Prose>The drawing shows why the rule errs both ways. The rule is the flat line at the electrode’s size at one frequency. The noise follows the dashed real part, which lies under that line across the spike band and climbs over it in the slow band.</Prose>

<Prose>Which unknown matters most? Starting from <M>{"n"}</M> = 0.90 with a 100 MΩ leak ({d2(thermal.oneAtATime.base)} µV in the 300–5000 Hz band), one change at a time:</Prose>

<Table caption="One change at a time to an electrode reading 1.2 MΩ at 1 kHz: thermal noise in 300–5000 Hz [ours]" headings={['change', 'thermal noise', 'against the starting value']}
  rows={thermal.oneAtATime.rows.map(r => [r.change.replace('|Z_e|(1 kHz)', 'size at 1 kHz').replace('R_s', 'series resistance').replace(/ to /g, ' → ').replace(/MOhm/g, 'MΩ').replace(/kOhm/g, 'kΩ'), `${d2(r.value)} µV r.m.s.`, sgn(r.relative)])} />

<Prose>Halving the size at 1 kHz is worth less than a change of 0.1 in the exponent. The slope of the electrode’s line carries more than its height, and a one-frequency reading reports only the height.</Prose>

<Prose>How much does all of this matter for a recording in tissue? Little: {HEADLINE}, and the whole table above moves between {down(spike.all.low, 1)} and {up(spike.all.high, 1)} µV beside a hash of 10. The simplest rival ignores the electrode’s noise entirely and is {sgn(rel(A, 'datasheetRival'))} off for the slide’s wire. Where these tables decide is the bench, in section 8. And the rule’s error below 300 Hz matters only there too: in tissue that band holds the slow voltages of the tissue itself, far larger than 5 µV, which <a href={signalling}>Neurons, Synapses & Neural Signaling</a> and <a href={systems}>Signals and Systems for Neuroengineering</a> take up.</Prose>

<div className="ncx-branch">
<p className="ncx-branch-head">Deeper: a formula for the bare almost-capacitor, and the capacitor cap. A first reading can skip to section 7.</p>
<Prose>In general the full sum is an <a href={calculus}>integral</a> over the band, <M>{"\\sigma_{th}^2 = 4 k_B T_K \\int \\mathrm{Re}\\,Z_e(f)\\,df"}</M>. Johnson’s abstract writes it per unit of angular frequency ω = 2πf with the factor 2kT/π; since dω = 2π df, that is the same 4 k<sub>B</sub>T<sub>K</sub> per hertz. For an electrode that is only an almost-capacitor (no series part, no leak, <M>{"n"}</M> below 1) reading <M>{"Z_{1k}"}</M> at 1 kHz, the integral can be done by hand:</Prose>
<Equation>{"\\sigma_{th}^2 = 4 k_B T_K \\cos\\!\\left(\\tfrac{n\\pi}{2}\\right) Z_{1k}\\, f_0^{\\,n}\\; \\frac{f_2^{\\,1-n} - f_1^{\\,1-n}}{1-n}"}</Equation>
<Prose>Against our numerical sum on 100 combinations of size, exponent and band, the largest relative difference is {electrode.closedFormWorst < 1e-8 ? 'below one part in a hundred million' : 'below one part in a million'}. Dividing the rule by this formula, the size and the temperature cancel, so one small table covers every bare electrode:</Prose>
<Table caption="The 1 kHz rule divided by the full sum, for a bare almost-capacitor of any size [ours]" headings={['exponent n', 'in 300–5000 Hz the rule is this many times the truth', 'in 1–300 Hz']} rows={electrode.ratioBare.map(r => [r.n.toFixed(2), d2(r.spike), d2(r.low)])} />
<Prose><strong>The capacitor cap.</strong> We found this after our first calculations, not before, so treat it as an afterthought with its scores attached. Read the 1 kHz size as a capacitance, <M>{"C_e = 1/(2\\pi f_0 Z_{1k})"}</M>. For an ideal capacitor with any leak beside it, the noise summed over <em>all</em> frequencies is <M>{"\\sqrt{k_B T_K / C_e}"}</M> whatever the leak is; the leak decides only where in frequency the noise lies. For 1.2 MΩ that is {d1(electrode.cap.c_e_pF)} pF and {d2(electrode.cap.formula)} µV; a sum from 10⁻⁴ to 10⁷ Hz gives {d2(electrode.cap.integral)} µV. It explains why the 1–300 Hz table hardly depends on <M>{"n"}</M> once there is a leak. As a rule of thumb it does not earn a name. With the same amplifier and hash at 10 µV r.m.s. it gives {d2(arm(A, '10', 'rms', 'capNoShare'))} for the slide’s wire (full sum {dash(A.rms['10'].low, A.rms['10'].high)}) and {d2(arm(Cl, '10', 'rms', 'capNoShare'))} for the 67 kΩ site ({dash(Cl.withSourceLeaks.low, Cl.withSourceLeaks.high)}), but {d2(arm(B, '10', 'rms', 'capNoShare'))} for the 5 MΩ tip, below every one of the {B.rms['10'].rows} electrodes ({dash(B.rms['10'].low, B.rms['10'].high)}): in a narrow band it overshoots, because it counts noise at all frequencies. On the bench claim of section 8 it says {d2(D.capNoShare)} µV without the share and {d2(D.capShare)} with the shortcut share, where every electrode gives at most {up(D.high)}. With the share applied the three tissue figures are {d2(arm(A, '10', 'rms', 'capShare'))}, {d2(arm(Cl, '10', 'rms', 'capShare'))} and {d2(arm(B, '10', 'rms', 'capShare'))}.</Prose>
<p className="ncx-branch-end">End of the deeper part.</p>
</div>

<H2>{"7. The floor that is not yours"}</H2>

<Prose>So buy a better electrode, and watch what happens. This is the sun on Ines’s jar. An electrode in tissue hears, besides the cell it is aimed at, every other active cell around it. Their summed voltage is the <strong>hash</strong>; what makes it is the subject of <a href={signalling}>Neurons, Synapses & Neural Signaling</a>, where the hash is the floor a detection threshold sits on. On this page “the floor” is the total at the input, and the hash is its largest part in tissue.</Prose>

<Prose>How large is the hash? We have to be careful here. The two published figures of section 3, “more than 10 to 20 µV” and “20 µV”, are whole floors: hash, electrode and amplifier together, and neither says r.m.s. or peak-to-peak. The review adds that interference from other neurons “has been reported to exceed” the electrode’s thermal noise. The paper behind that phrase is a model, not a measurement: it computed the voltage of 325 model neurons around a model microelectrode, at a density of 9.5 × 10⁶ neurons per cm³ firing 20 times a second, and found 10.2 µV of this background (a standard deviation, that is an r.m.s. value) in a band of 450–5000 Hz, against about 6.2 µV of thermal noise from the electrode (6.18 to 6.32 µV over the contact sizes modelled); at a quarter of the density it found 3.86 µV, and in a wider band of 100–10,000 Hz 17.7 µV <Src id="lempka">Lempka and colleagues 2011, a simulation</Src>. We found no document that measures the hash alone. The simulation of Neurons, Synapses &amp; Neural Signaling gives about 29 µV r.m.s. before its band, but that is a model of ours resting on a chosen law, so it is not used here either. So on this page the hash is a <strong>[choice]</strong>: 10 and 20 µV r.m.s. after the band, taken under those two totals; the lower one is close to that modelled 10.2 µV.</Prose>

<Prose>That the hash is the largest part of such a floor is then our own argument, and it is a subtraction. Take the slide’s 1.2 MΩ wire in 300–5000 Hz. The electrode’s thermal noise and the amplifier’s {grid.amp_uV} µV together make {d2(rem.central)} µV r.m.s. at the input for our central electrode, and at most {up(rem.largest)} µV, the largest value over all {rem.rows} electrodes of our grid with the share applied [ours]. If a recording’s floor is 10 µV r.m.s., then at least √(10² − {up(rem.largest)}²) = {down(rem.floors['10'].atLeast)} µV of it comes from somewhere other than this instrument; of a 20 µV floor, at least {down(rem.floors['20'].atLeast)} µV. This conclusion has no measurement of its own behind it. It rests on two totals of unstated kind and on our circuit.</Prose>

<Prose>Now the budget for the slide, with the hash at 10 µV r.m.s. [choice], the central electrode (series resistance 50 kΩ, <M>{"n"}</M> = 0.9, no leak) and the amplifier at {grid.amp_uV} µV [choice: the datasheet gives one typical figure and no band; we use it in every band]. At the input the share is {d3(base.share)}, so the hash arrives as {d2(base.hashInput)} µV, the electrode adds {d2(base.thermalInput)} µV and the amplifier {d2(grid.amp_uV)} µV.</Prose>

<SquaresFigure />

<Prose>The three squares have these as their sides, and their areas add up to the fourth: a floor of {d2(base.total)} µV r.m.s. The two small squares are almost nothing beside the large one. The spike’s 25 µV arrives as {d1(A.peak * base.share)} µV, so the ratio is {d2(base.ratio)}, not 5. (We take the slide’s 25 µV as the voltage at the tip. If it is what the recording showed, it has already paid the share, and the ratio is {d2(recorded(A))}.) What would each purchase buy?</Prose>

<Table caption={`One change at a time to the slide’s recording: 1.2 MΩ at 1 kHz, 300–5000 Hz, 25 µV peak, hash 10 µV r.m.s., n 0.9, no leak [ours, on chosen values]. Starting ratio ${d2(base.ratio)}.`} headings={['change, with the series resistance used', 'floor at the input', 'ratio', 'gain in ratio']}
  rows={budget.purchases.map(p => [p.change.replace(/R_s/g, 'series resistance').replace(/MOhm/g, 'MΩ').replace(/kOhm/g, 'kΩ').replace(/uV/g, 'µV').replace('28 um', '28 µm').replace('500-3000', '500–3000').replace(/ to /g, ' → ').replace('rms', 'r.m.s.'), `${d2(p.total)} µV r.m.s.`, d2(p.ratio), sgn(p.relative)])} />

<Prose>Every change to the instrument is worth less than {up(100 * Math.max(...budget.purchases.slice(0, 6).map(p => p.relative)), 0)} %. Even no electrode at all, an imaginary one with a share of 1 and no noise, buys {pc(buy('no electrode').relative)} %. Halving the hash buys {pc(buy('hash 10 to 5').relative, 0)} %, and moving the tip 28 µm closer to the cell, which multiplies the peak by <em>e</em>, buys {pc(buy('28 um').relative, 0)} %. The row that narrows the band assumes the narrower band passes the same peak, which a real filter does not quite do. This is the headline of the page: {HEADLINE}.</Prose>

<Prose>The condition in that sentence is not decoration. Suppose the hash were smaller; we do not say it is. The same recording, the hash lowered step by step:</Prose>

<Table caption="Suppose the hash were smaller: the slide’s recording with its electrode, and with no electrode at all [ours, on chosen values]" headings={['hash, µV r.m.s. after the band', 'ratio with the 1.2 MΩ electrode', 'ratio with no electrode at all', 'what a perfect electrode would buy']}
  rows={budget.suppose.map(s => [s.hash === 0 ? '0 (salt water on the bench)' : String(s.hash), d2(s.ratio), d2(s.perfect), sgn(s.gain)])} />

<Prose>With no hash the electrode is most of the floor, and a perfect one would be worth {pc(suppose(0).gain, 0)} %. Circuit work pays on the bench, under a small hash, and at the extremes of section 5.</Prose>

<H2>{"8. The check"}</H2>

<Prose>Now decide the slide, and three more claims, all four invented by us. The convention: <strong>the ratio</strong> is the spike’s peak divided by the r.m.s. floor in the stated band. One source defines its ratio that way (peak over “voltage fluctuation floor”), and another calls five times the r.m.s. an “eye-ball” signal-to-noise ratio of 1: a spike five r.m.s. high is about the smallest that stands out by eye. So each claim asks for a ratio of 5.</Prose>

<Prose>For each claim we run the full sum over every electrode of the grid ({A.rms['10'].rows} of them for the wire and the tip: six exponents, four leaks, four series resistances) and put five simpler answers beside it. Two use no model of the electrode: <strong>peak ÷ √(hash² + datasheet²)</strong>, the two numbers anyone has, and <strong>peak ÷ hash</strong>. Two use the 1 kHz rule, once with the same amplifier and hash as the full sum (with no share applied) and once bare, as “an impedance number at 1 kHz and nothing else”. The last is the datasheet’s {grid.amp_uV} µV taken alone.</Prose>

<ClaimFigure name="A" />

<Prose>That is the slide. Every bar ends far to the left of the dashed mark at 5 except the datasheet figure alone, which says {d1(arm(A, '10', 'rms', 'datasheetAlone'))}: it is answering a question about the amplifier, and the amplifier is not what limits this recording. The 1 kHz rule gets the verdict right for a reason that is not the real one: it blames {d1(thermal.rule.spike)} µV of electrode noise that is really {d1(base.thermalTissue)}.</Prose>

<Table caption="Three invented claims in tissue, each asking for a ratio of 5, at a hash of 10 µV r.m.s. after the band [ours, on chosen values]. A: 1.2 MΩ wire, 300–5000 Hz, 25 µV. B: 5 MΩ tip, 600–3000 Hz, 60 µV. C: 67 kΩ site, 300–10 000 Hz, 50 µV." headings={['claim', 'full sum: central (lowest–highest); electrodes at or above 5', 'peak ÷ √(hash² + datasheet²)', 'peak ÷ hash', '1 kHz rule with amplifier and hash', '1 kHz rule, bare', 'datasheet figure alone']} rows={claimTable('10')} />

<Table caption="The same three claims at a hash of 20 µV r.m.s. after the band [ours, on chosen values]" headings={['claim', 'full sum: central (lowest–highest); electrodes at or above 5', 'peak ÷ √(hash² + datasheet²)', 'peak ÷ hash', '1 kHz rule with amplifier and hash', '1 kHz rule, bare', 'datasheet figure alone']} rows={claimTable('20')} />

<Prose><strong>Claim B, the fine tip, is possible only in a corner.</strong> At a hash of 10 it clears 5 on {B.rms['10'].passing} of {B.rms['10'].rows} electrodes: with a series resistance of 50 kΩ it needs <M>{"n"}</M> of 0.88 or more with almost no leak, and it never passes with a 12 MΩ leak. The central electrode passes up to a hash of {down(B.hashForFive)} µV. At a hash of 20 it fails everywhere (highest {up(B.rms['20'].high)}). This is the one claim where the simple rival is not enough: peak ÷ √(hash² + datasheet²) says {d2(arm(B, '10', 'rms', 'datasheetRival'))}, {pc(rel(B, 'datasheetRival'), 0)} % above the central {d2(B.rms['10'].central)}, because behind a share of {d3(B.rms['10'].centralBudget.share)} the electrode’s own {d2(B.rms['10'].centralBudget.thermalInput)} µV is no longer small. And the 1 kHz rule, given the same hash, says {d2(arm(B, '10', 'rms', 'ruleAmpHash'))}: it rejects a recording that can exist. The claim owes two numbers, its hash and its electrode’s exponent. It also leans on the amplifier figure we chose:</Prose>

<Table caption="Claim B at a hash of 10 µV r.m.s. if the amplifier’s noise in this band were different from the datasheet’s 2.4 µV [ours]" headings={['amplifier noise, µV r.m.s.', 'full sum, central electrode', `electrodes at or above 5, of ${B.rms['10'].rows}`]} rows={B.amplifier.map(r => [d2(r.amp), d2(r.central), String(r.passing)])} />

<Prose>The slide’s ratio moves only from {d2(A.amplifier[0].central)} to {d2(A.amplifier[3].central)} over the same four amplifier figures.</Prose>

<Prose><strong>Claim C, the array site, was built on the border</strong>: 50 µV over 10 µV is exactly 5 before the instrument is counted. With the site’s own two fitted leaks added to the grid, all {Cl.withSourceLeaks.rows} electrodes give {dash(Cl.withSourceLeaks.low, Cl.withSourceLeaks.high)}; the claim would pass at a hash below {down(Cl.hashForFive, 1)} µV. Here the instrument’s few per cent decide, and the uncertainty of the hash swamps them: no arithmetic settles this claim, only a measurement of the hash. At 60 µV the same site passes on every electrode ({dash(Cl.at60.low, Cl.at60.high)}), so the border is the exception. The bare 1 kHz rule says {d1(arm(Cl, '10', 'rms', 'ruleBare'))}: used with nothing else it has no term for the hash at all. Given the hash it says {d2(arm(Cl, '10', 'rms', 'ruleAmpHash'))} and agrees with the full sum.</Prose>

<Prose><strong>Claim D is on the bench</strong>: the 1.2 MΩ wire in salt water, 300–5000 Hz, reported at 6 µV r.m.s. of noise in total. There is no hash, so the instrument is everything. All {D.rows} electrodes give between {down(D.low)} and {up(D.high)} µV: the claim is possible. The 1 kHz rule with the amplifier says {d2(D.ruleAmp)} µV and so declares a possible measurement impossible. This is where sections 5 and 6 earn their place. The datasheet figure alone, {d2(D.datasheetAlone)} µV, is the lowest row of the range; it would equally accept a claim of 2.5 µV, which only an ideal capacitor with no series resistance reaches.</Prose>

<H3>{"The slide again: four readings of one number"}</H3>

<Prose>We chose the hash under two published totals whose kind is not stated. The verdict on the slide has to be given under every way of reading such a figure. It may be the hash or already the whole floor; it may be r.m.s. or peak-to-peak, which we take as six r.m.s.</Prose>

<Table caption="The slide’s ratio (5 claimed) under four readings of a floor figure of “10 µV” and of “20 µV” [ours]" headings={['the figure is read as', 'ratio at “10 µV”', 'ratio at “20 µV”', 'verdict']} rows={[
  ['the hash, r.m.s.', `${d2(A.rms['10'].central)} (${dash(A.rms['10'].low, A.rms['10'].high)})`, `${d2(A.rms['20'].central)} (${dash(A.rms['20'].low, A.rms['20'].high)})`, 'not possible on any electrode'],
  ['the whole floor, r.m.s.', d2(arm(A, '10', 'rms', 'peakOverHash')), d2(arm(A, '20', 'rms', 'peakOverHash')), 'not possible'],
  ['the hash, peak-to-peak', `${d2(A.pp['10'].central)} (${dash(A.pp['10'].low, A.pp['10'].high)}); ${A.pp['10'].passing} of ${A.pp['10'].rows} electrodes at or above 5`, `${d2(A.pp['20'].central)} (${dash(A.pp['20'].low, A.pp['20'].high)}); ${A.pp['20'].passing} of ${A.pp['20'].rows}`, 'undecided: the electrode decides'],
  ['the whole floor, peak-to-peak', d1(arm(A, '10', 'pp', 'peakOverHash')), d1(arm(A, '20', 'pp', 'peakOverHash')), `a floor of ${d2(A.pp['10'].level)} or ${d2(A.pp['20'].level)} µV r.m.s., below the ${d2(rem.central)} µV this electrode and amplifier make alone: not a floor this recording could have`],
]} />

<Prose>So: <strong>not possible if the floor figures are r.m.s.; undecided, and decided by the electrode, if they are peak-to-peak.</strong> The second reading reverses more than the verdict. With a hash of {d2(A.pp['10'].level)} µV r.m.s. the electrode’s own noise is the largest square, {A.pp['10'].passing} of {A.pp['10'].rows} electrodes pass and the rest fail, and the simple rivals collapse: peak ÷ hash says {d1(arm(A, '10', 'pp', 'peakOverHash'))}, {pc(arm(A, '10', 'pp', 'peakOverHash') / A.pp['10'].central - 1, 0)} % too high, and peak ÷ √(hash² + datasheet²) says {d2(arm(A, '10', 'pp', 'datasheetRival'))}, {pc(arm(A, '10', 'pp', 'datasheetRival') / A.pp['10'].central - 1, 0)} % too high. The headline of this page, that {HEADLINE}, holds under the r.m.s. reading only. A published sentence shows how easily the kind goes missing: one of our sources divides spikes of 100 to 400 µV peak-to-peak by its 20 µV and prints a signal-to-noise ratio of 5 to 20.</Prose>

<Prose>The lab holds the whole budget. Its question: at what hash does the electrode start to decide? Start with the slide (claim A), lower the hash, and watch which square is largest and how far the simple rival drifts from the full sum. Then change the exponent at a small hash and at a large one.</Prose>

<BudgetLab />

<Prose>What an engineer does differently after this. Write the four numbers with their units before buying anything. Ask a claim for its floor, the band it was counted in, and whether its figures are peak, peak-to-peak or r.m.s. In tissue, start with peak ÷ √(hash² + datasheet²), and reach for the electrode’s circuit when the hash is small, the electrode extreme, or the question is which part to change. And ask an electrode for its slope across frequency, not only its size at 1 kHz.</Prose>

<H2>{"9. The scalp: a control"}</H2>

<Prose>Everything so far said the electrode’s impedance matters little in tissue. A reader could leave with “impedance never matters”, and that would be wrong. The same two rules give a different answer for electrodes on the scalp, where a second circuit comes in: two electrodes on the two inputs of one amplifier.</Prose>

<ScalpFigure />

<Prose>Start at the head. Each electrode is a small metal cup pressed into a dab of conductive paste on the skin, far larger than the wire of the slide, and its lead runs to one input of a single amplifier, which records the difference between the two. Call the first electrode’s impedance Z and the second’s Z + ΔZ. The mains in the walls of the room reaches both alike, so it arrives as a voltage common to the two inputs. Whether that common voltage stays out of the recording depends on the two impedances, as the rest of this section works out.</Prose>

<Prose>One document we read, the manuscript of an invited review of minimum technical requirements for ambulatory EEG for the Journal of Clinical Neurophysiology <Src id="tatum">Tatum and colleagues, a requirement, not a measurement</Src>, asks for scalp electrode impedances below 10 kΩ, amplifiers with an input impedance above 10 MΩ and a common-mode rejection ratio above 90 dB, and recommends 16 bits, giving 0.3 µV at ±10 mV. What follows is our arithmetic on those numbers. It says nothing about any recording of any person, and nothing about instruments in use.</Prose>

<Prose>First, noise. A 10 kΩ resistance over 1–40 Hz makes {d3(T['10kOhm_1to40Hz_uV'])} µV r.m.s.: the thermal constant times √(0.01 × 39). That is about a quarter of one step of the converter ({d3(H.count_uV)} µV). And the share: 10 kΩ against 10 MΩ loses {pc(scalp.shareLoss, 2)} %. So neither of this page’s two main effects is at work here, and the amplifier’s own figure is the instrument’s floor. Compare the tissue, where {HEADLINE} because the hash is larger than anything the instrument adds; on the scalp the electrode hardly matters for noise because it adds almost nothing.</Prose>

<Prose>What does matter is a voltage common to both electrodes, such as pickup from the mains. An ideal amplifier subtracts it away. But each input sees its own share, and if the two electrodes differ by ΔZ the two shares differ, so a part of the common voltage survives the subtraction:</Prose>

<Equation>{"\\frac{V_{\\text{diff}}}{V_{\\text{cm}}} \\approx \\frac{|\\Delta Z|}{|Z_{\\text{in}}|}"}</Equation>

<Prose>This holds when both electrodes are small beside the input impedance, and when “input impedance” means from each input to the reference, which a specification does not always mean. We call two such electrodes <strong>an unequal pair</strong>.</Prose>

<PairFigure />

<Prose>In the drawing the mains reaches both electrodes alike. Each electrode and its input form a divider; with Z + ΔZ on one side the two inputs receive slightly different shares, and the amplifier, which subtracts them, passes the difference into the recording.</Prose>

<Table caption="An unequal pair against an input impedance of 10 MΩ, the document’s stated minimum [ours]" headings={['difference between the two electrodes', 'the pair lets through what an amplifier of this rejection would', 'left in the recording per volt of common voltage']}
  rows={scalp.pairs.slice(1).map(p => [ohms(p.difference), `${d1(p.dB)} dB`, `${p.uVperVolt.toFixed(0)} µV`])} />

<Prose>At the stated minimum of 10 MΩ, a 1 kΩ difference between two electrodes lets through what an 80 dB amplifier would, so there the electrodes, not the amplifier, would set the limit. To let through no more than a 90 dB amplifier does, the pair would have to match within {down(scalp.for90dB['10M'], 0)} Ω; against 100 MΩ, within {down(scalp.for90dB['100M'] / 1000, 1)} kΩ; against 1 GΩ, within {down(scalp.for90dB['1G'] / 1000, 1)} kΩ [ours]. How many volts of common voltage there are, and what a driven reference does about them, belongs to <a href={referencing}>Neural Recording Noise, Referencing, Grounding and Interference</a>; scalp recording itself to <a href={eeg}>EEG, Event-Related Potentials and MEG Measurement</a>. The headstage’s own 82 dB <Src id="intan">Intan RHD2000 datasheet, typical</Src> describes the chip alone; its inputs share one reference pin with a much larger capacitance than each input’s 12 pF, so the two paths are unequal by design and our formula does not describe them.</Prose>

<Prose>One more tool, from the jar. Averaging removes what differs from repeat to repeat. In an idealised drawing of event-related potentials, the responses are drawn against a scale bar of 3 µV and the raw EEG against one of 30 µV, and the text says the background EEG is at least an order of magnitude larger than the small responses, so that hundreds or even thousands of trials are averaged <Src id="woodman">Woodman 2010, Figure 1</Src>. Take those two bars as a response of {scalp.suppose.peak} µV peak under a floor of {scalp.suppose.floor} µV r.m.s. [choice: reading a scale bar as a peak and as an r.m.s.]. Averaging <M>{"N"}</M> repeats lowers the floor by √<M>{"N"}</M>, so a ratio of 2 needs ({scalp.suppose.floor} × 2 ÷ {scalp.suppose.peak})² = {scalp.suppose.repeats['2'].toFixed(0)} repeats and a ratio of 5 needs {scalp.suppose.repeats['5'].toFixed(0)} [ours], hundreds to thousands, as the source says. It does nothing against a voltage that is the same in every repeat, as it did nothing against the sun.</Prose>

<AveragingFigure />

<Prose>Read the drawing from the top. In one trial the response at the mark is lost: the floor is ten times its size. Each lower trace is an average, drawn larger so that its floor fills the same height; the scale bar beside it reaches one r.m.s. of what is left either side of zero, {scalp.suppose.floor} µV, then {(scalp.suppose.floor / Math.sqrt(scalp.suppose.repeats['2'])).toFixed(1)} µV after {scalp.suppose.repeats['2'].toFixed(0)} trials and {(scalp.suppose.floor / Math.sqrt(scalp.suppose.repeats['5'])).toFixed(1)} µV after {scalp.suppose.repeats['5'].toFixed(0)} [ours]. The response itself does not change; only the floor under it shrinks, so it rises out of it, at twice the floor and then five times.</Prose>

<H2>{"10. The answer"}</H2>

<Prose>Could the slide’s recording have seen 25 µV spikes at a ratio of 5 on a 1.2 MΩ wire? <strong>Not if the floor figures are r.m.s.</strong>: with a hash of 10 or 20 µV r.m.s. the ratio is {dash(A.rms['20'].low, A.rms['10'].high, 1)}, on every electrode, and the simplest sum says the same ({d2(arm(A, '10', 'rms', 'datasheetRival'))} and {d2(arm(A, '20', 'rms', 'datasheetRival'))}). <strong>Undecided, and decided by the electrode, if they are peak-to-peak</strong>: {dash(A.pp['20'].low, A.pp['10'].high, 1)}, where the simplest sum ({d2(arm(A, '10', 'pp', 'datasheetRival'))}) is {pc(arm(A, '10', 'pp', 'datasheetRival') / A.pp['10'].central - 1, 0)} % too high. What the slide owes is its floor, with the kind stated.</Prose>

<Prose>And the wider answer: {HEADLINE}; circuit work pays at the bench and at the extremes. The table says where each way of answering is enough.</Prose>

<Table caption="Five ways to check a claimed recording, and where each is enough [ours; hash values are choices]" headings={['way of answering', 'what it needs', 'where it is enough', 'where it misleads, with the number']} rows={[
  ['peak ÷ √(hash² + datasheet²)', 'the peak, a hash level, one datasheet figure', `in tissue at a hash of 10 µV r.m.s. or more: ${sgn(rel(A, 'datasheetRival'))}, ${sgn(rel(B, 'datasheetRival'))} and ${sgn(rel(Cl, 'datasheetRival'))} against the full sum on claims A, B and C`, `a 5 MΩ tip (${sgn(rel(B, 'datasheetRival'))}); a small hash (${pc(arm(A, '10', 'pp', 'datasheetRival') / A.pp['10'].central - 1, 0)} % too high at ${d2(A.pp['10'].level)} µV r.m.s.); the bench, where it is the datasheet figure alone`],
  ['peak ÷ hash', 'the peak and a hash level', `in tissue at a hash of 10 µV r.m.s. or more, away from the border: ${sgn(rel(A, 'peakOverHash'))}, ${sgn(rel(B, 'peakOverHash'))}, ${sgn(rel(Cl, 'peakOverHash'))}`, `the border (claim C: exactly ${d2(arm(Cl, '10', 'rms', 'peakOverHash'))} where the full sum says ${d2(Cl.rms['10'].central)}); a small hash (${pc(arm(A, '10', 'pp', 'peakOverHash') / A.pp['10'].central - 1, 0)} % too high)`],
  ['the 1 kHz rule', 'the electrode’s size at 1 kHz', `the share (shortcut ${pc(others['1200k'].shortcut, 1)} % against ${pc(share.at1kHz.low, 1)} to ${pc(share.at1kHz.high, 1)} %); an upper bound on the electrode’s noise in 300–5000 Hz`, `${span(spike.ruleOverAll, 1)} times too large in 300–5000 Hz; too small by ${down(1 / low.ruleOverLeak.high, 1)} to ${up(1 / low.ruleOverLeak.low, 1)} times in 1–300 Hz with a leak; rejects the possible claims B (${d2(arm(B, '10', 'rms', 'ruleAmpHash'))}) and D (${d2(D.ruleAmp)} µV); used bare it accepts C at ${d1(arm(Cl, '10', 'rms', 'ruleBare'))}`],
  ['the datasheet figure alone', 'one typical value', `the instrument’s own floor with a small electrode: at the scalp the electrode adds ${d3(T['10kOhm_1to40Hz_uV'])} µV`, `in tissue it accepts every claim (the slide at ${d1(arm(A, '10', 'rms', 'datasheetAlone'))}); its band and conditions are not stated`],
  ['the full sum', 'the electrode’s size, slope, series resistance and leak; the input’s capacitance; a hash level', 'the bench, a small hash, an extreme electrode, and saying which part to change', `in tissue at a hash of 10 µV r.m.s. or more it changes the simplest answer by ${up(100 * Math.max(rel(A, 'datasheetRival'), rel(B, 'datasheetRival'), rel(Cl, 'datasheetRival')), 0)} % at most on our three claims; it cannot supply the hash`],
  ['plug it in and look', 'the electrode made and in place', 'always right about that recording', 'only afterwards, and it does not say which part to change'],
]} />

<Prose>Not covered here, and where to find it: what makes the signal and the hash, in <a href={signalling}>Neurons, Synapses & Neural Signaling</a>; filters and transfer functions, in <a href={systems}>Signals and Systems for Neuroengineering</a>; converters, in <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a>; the chemistry of the surface, in <a href={interfaces}>Electrode-Tissue Interfaces, Impedance and Electrochemistry</a>. Passing current <em>into</em> tissue through an electrode raises questions of charge and charge density that this page names and does not teach; they belong to <a href={stimulation}>Electrical Neural Stimulation: Recruitment, Charge and Model Limits</a>.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with Python and NumPy, in a few seconds. <code>circuits.py</code> is the electrode, the share, the sums over a band and the budget. <code>byhand.py</code> is the calculator’s record for sections 2, 3 and 6, and <code>jar.py</code> for section 1. <code>finals.py</code> builds every table of the page and judges ten lines that were written down before it was run. The <a href={files + 'README.md'}>README</a> lists every file, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>
<Program file="circuits.py" />
<Program file="byhand.py" />
<Program file="byhand.stdout.txt" language="text" />
<Program file="jar.py" />
<Program file="finals.py" />

<Prose>The run ends with its ten lines. None failed. Lines 9 and 10 are about this page and were judged on it after it was built.</Prose>
<Program file="finals.txt" language="text" />

<Prose>The route with an ordinary library is short, and it is worth seeing what it costs. SciPy’s adaptive integrator and root finder replace our fixed grid and our bisection, and agree with them to the digits shown.</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<Prose>The library chooses its own points and reports an error estimate, which our grid does not; in return it called the electrode function 147 times for one number where the grid calls it once for a whole array, and it needs the function in a form it can call one frequency at a time. For a table of several hundred electrodes the grid is the faster tool; for one difficult integral the library is the safer one.</Prose>

<H3>{"What the first calculations got wrong"}</H3>

<Prose>The first calculation of the thermal-noise tables asked for electrodes that cannot exist (a leak too small for the size asked) and silently returned a plain resistor, which made the 1 kHz rule look exact; the programs now refuse such rows. The first grid stopped at <M>{"n"}</M> = 0.95 and so missed the corner where the rule is too large in the low band. The first design scored the 1 kHz rule without the hash while the full sum had it, and concluded that the rule “fails in both directions”; given the same terms it only rejects too much. It took the two published totals for the hash itself and for r.m.s. values, and so called the slide impossible without condition. And its story was a beehive on a scale, whose share is two supports side by side, not two things in a row. An independent check of the design found the second half of this list. One document was withdrawn before the page was written, because we could not show how our copy had been obtained; a figure of sizes on the scalp went with it.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>All nine need paper and a calculator, and the thermal constant from section 6. Each answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A time constant"}</H3>
<Prose>Treat a fine electrode as a plain resistance of 5 MΩ feeding a 12 pF input. What is the time constant, and at what frequency do the two have equal impedance? A sudden step of 80 µV appears in the tissue: what stands on the input one time constant later? Is a spike lasting a millisecond slowed?</Prose>
<details><summary>Hint</summary><Prose>Multiply ohms by farads, adding the powers of ten. Then use the percentage for one time constant from section 2.</Prose></details>
<details><summary>Solution</summary><Prose>5 × 10⁶ × 12 × 10⁻¹² = 60 × 10⁻⁶ s, so 60 µs. Equal impedance at 1 ÷ (2π × 60 µs) = 2653 Hz. After one time constant, 63.2 % of 80 µV, which is 50.6 µV. A millisecond is about 17 time constants, so the spike’s slow parts pass, but 2653 Hz lies inside a spike band of 300–5000 Hz: the fastest parts of the spike are reduced. That is the share of section 5 for this tip, seen in time.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A different rise"}</H3>
<Prose>The datasheet’s table allows a 10 % rise in noise. Work out the largest standard resistor for a 20 % rise at a bandwidth of 5 kHz, with resistors on both inputs. Standard values in each decade are 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8 and 8.2.</Prose>
<details><summary>Hint</summary><Prose>Find the total allowed, then the added part by subtracting squares, then split it between two resistors by dividing by √2. Use the datasheet’s kT.</Prose></details>
<details><summary>Solution</summary><Prose>A 20 % rise is 2.88 µV, so √(2.88² − 2.4²) = 1.592 µV may be added, 1.126 µV per resistor. R = (1.126 × 10⁻⁶)² ÷ (4 × 4.12 × 10⁻²¹ × 5000) = 15.4 kΩ. The largest standard value below is 15 kΩ.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Reading an electrode off its plot"}</H3>
<Prose>An electrode reads 300 kΩ at 1 kHz. On logarithmic axes its size flattens at 20 kΩ at the high-frequency end, and along the sloping part the phase is −67.5°. Name the exponent and the series resistance. A program then gives its thermal noise over 500–8000 Hz as 3.00 µV r.m.s. What does the 1 kHz rule say, and what does the capacitor cap of section 6 say?</Prose>
<details><summary>Hint</summary><Prose>The phase of the almost-capacitor is −90 times the exponent. The flat end is the part that does not change with frequency. For the cap, turn 300 kΩ at 1 kHz into a capacitance first.</Prose></details>
<details><summary>Solution</summary><Prose>The exponent is 67.5 ÷ 90 = 0.75 and the series resistance 20 kΩ. The rule: 0.131 × √(0.3 × 7500) = 6.21 µV, 2.07 times too large. The cap: C = 1 ÷ (2π × 1000 × 300 000) = 531 pF, and √(k<sub>B</sub>T<sub>K</sub> ÷ C) = 2.84 µV, which is <em>below</em> the true 3.00. An exponent of 0.75 lies outside the range the cap was derived for, and here it is not even a cap.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. An unequal pair"}</H3>
<Prose>Two scalp electrodes read 3 kΩ and 9 kΩ. The amplifier presents 50 MΩ from each input to the reference. What rejection does the pair allow, and how many microvolts are left per volt of common voltage?</Prose>
<details><summary>Hint</summary><Prose>Divide the input impedance by the difference, then turn the ratio into decibels.</Prose></details>
<details><summary>Solution</summary><Prose>The difference is 6 kΩ, and 50 MΩ ÷ 6 kΩ = 8333, which is 78.4 dB. Per volt of common voltage, 1 V ÷ 8333 = 120 µV is left.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Another jar"}</H3>
<Prose>A thicker jar: the glass is worth 4 and the air path 3. The claim is a rise of 1.4 °C. Thirty readings a side, each scattering by 0.3 °C, on a display that steps by 0.1 °C. What arrives at the thermometer, how far above the scatter of the difference does it stand, and is a display that steps by 0.01 °C worth buying?</Prose>
<details><summary>Hint</summary><Prose>A display step adds its size divided by √12 to the scatter of one reading, as squares. The difference of two averages of N readings scatters by √(2/N) times one reading.</Prose></details>
<details><summary>Solution</summary><Prose>The share is 3 ÷ 7 = 0.429, so 0.60 °C arrives. One reading scatters by √(0.3² + 0.029²) = 0.301 °C, the difference by 0.301 × √(2/30) = 0.078 °C; the rise stands 7.7 times above it. With the finer display the scatter of the difference falls by 0.46 %. It is not worth buying.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. No band will do"}</H3>
<Prose>You need a ratio of 5 on a spike of 30 µV peak over a hash of 15 µV r.m.s. Is there any electrode, amplifier or band that gets you there?</Prose>
<details><summary>Hint</summary><Prose>Ask what the ratio would be with a perfect instrument.</Prose></details>
<details><summary>Solution</summary><Prose>No. With no instrument noise at all the ratio is 30 ÷ 15 = 2.0, and every real instrument lowers it (1.97 with the datasheet’s 2.4 µV). The share cannot help, because it falls on spike and hash alike. Only a smaller hash or a closer cell can.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A claim with no convention"}</H3>
<Prose>A claim says “spikes of 45 µV at a signal-to-noise ratio of 4” and names no convention. The hash is 7 µV r.m.s. and the amplifier adds 2.4 µV r.m.s. Work the claim three ways and say what it must add to be checkable.</Prose>
<details><summary>Hint</summary><Prose>The floor is at least √(7² + 2.4²). Then take 45 µV as a peak, as a peak-to-peak value, and compare peak-to-peak with a peak-to-peak noise of six r.m.s.</Prose></details>
<details><summary>Solution</summary><Prose>The floor is at least 7.40 µV r.m.s. If 45 µV is a peak, the ratio is 6.08 and the claim stands. If it is peak-to-peak, the peak is about 22.5 µV and the ratio 3.04: it fails. If both are peak-to-peak, 45 ÷ (6 × 7.40) = 1.01. The claim must say peak or peak-to-peak for the spike, and r.m.s. or peak-to-peak for the noise, and name the band.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Kelvin over farad"}</H3>
<Prose>Show that k<sub>B</sub>T<sub>K</sub> ÷ C is a voltage squared, and work out √(k<sub>B</sub>T<sub>K</sub> ÷ C) for 1 pF and for 100 pF at 37 °C.</Prose>
<details><summary>Hint</summary><Prose>A farad is a coulomb per volt, and a joule is a coulomb times a volt.</Prose></details>
<details><summary>Solution</summary><Prose>J ÷ F = (C·V) ÷ (C/V) = V². For 1 pF: √(4.282 × 10⁻²¹ ÷ 10⁻¹²) = 65.4 µV. For 100 pF it is ten times smaller, 6.54 µV. A smaller capacitor is noisier.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"9. A bench report"}</H3>
<Prose>An 800 kΩ electrode is tested in salt water over 1–300 Hz and reported at 3 µV r.m.s. of noise in total. What do the 1 kHz rule, the datasheet figure and the tables of section 6 suggest, and which single further measurement would settle it?</Prose>
<details><summary>Hint</summary><Prose>Use the thermal constant for the rule and add the amplifier’s 2.4 µV as squares. Then recall which way the rule errs in this band.</Prose></details>
<details><summary>Solution</summary><Prose>The rule: 0.131 × √(0.8 × 299) = 2.02 µV; with the amplifier, 3.14 µV, just above the report. The datasheet alone, 2.4 µV, allows it. But in this band the rule is too small for any electrode with a leak: a program gives 3.90 to 5.04 µV with a leak and 2.45 to 4.14 µV without, and only 1 of 24 electrodes on the grid comes in at or below 3 µV, the ideal capacitor with no leak. So the report is possible only for an electrode that hardly leaks at all. The measurement that settles it is the electrode’s impedance across the band, real part included, not its size at 1 kHz. We also do not know the amplifier’s noise in this band.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Johnson (1928), <a href="https://journals.aps.org/pr/abstract/10.1103/PhysRev.32.97">Thermal Agitation of Electricity in Conductors</a>, and Nyquist (1928), <a href="https://journals.aps.org/pr/abstract/10.1103/PhysRev.32.110">Thermal Agitation of Electric Charge in Conductors</a>. The measurement and the derivation, side by side in one journal issue; the abstracts are free to read.</li>
<li>Akwaboah and Etienne-Cummings (2024), <a href="https://arxiv.org/abs/2403.07758">HermEIS: A Parallel Multichannel Approach to Rapid Spectral Characterization of Neural MEAs</a>. Why and how one measures an electrode across frequency instead of at 1 kHz.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 26 December 2026, and the last two entries on 29 December 2026. For the five documents without a link, we read a saved copy whose address was not recorded; what each copy shows about itself is in <a href={files + 'data-provenance.md'}>data-provenance.md</a>.</Prose>
<ul>
<li id="ref-nist">NIST, <a href="https://physics.nist.gov/cgi-bin/cuu/Value?k">Boltzmann constant</a>, 2022 CODATA: 1.380 649 × 10⁻²³ J K⁻¹, exact.</li>
<li>Johnson (1928), <a href="https://journals.aps.org/pr/abstract/10.1103/PhysRev.32.97">Thermal Agitation of Electricity in Conductors</a>, <em>Physical Review</em> 32, 97. Abstract only: the mean-square current as an integral over frequency of the real component of the conductor’s impedance.</li>
<li>Nyquist (1928), <a href="https://journals.aps.org/pr/abstract/10.1103/PhysRev.32.110">Thermal Agitation of Electric Charge in Conductors</a>, <em>Physical Review</em> 32, 110. Abstract only: the derivation from thermodynamics and statistical mechanics.</li>
<li id="ref-intan">Intan Technologies, <em>RHD2000 Series Digital Electrophysiology Interface Chips</em>, datasheet dated 11 December 2012, updated 8 December 2023. Two tables read on the page image. Electrical characteristics, headed 25 °C: input range ±5.0 mV; allowable offset ±0.4 V; common-mode rejection 82 dB typical; input bias current below 20 pA within ±0.2 V; input capacitance 12 pF; input impedance 1300 MΩ at 10 Hz and 13 MΩ at 1 kHz; input-referred noise 2.4 µV r.m.s. typical, conditions blank. The section on series resistors: the noise formula, kT = 4.12 × 10⁻²¹ J at 25 °C, the six-row table, resistors on both inputs, and 5 nA into 1 MΩ.</li>
<li id="ref-marblestone">Marblestone and colleagues (2013), <em>Physical Principles for Scalable Neural Recording</em>, arXiv:1306.5709. A review: spikes of 0.1 to 1.0 mV from adjacent neurons; a fall-off length of about 28 µm measured in salamander retina and cat cortex; a thermal estimate of about 9 µV for an assumed 0.5 MΩ and 10 kHz; interference from other neurons reported to exceed it; more than 10 to 20 µV of fluctuations from noise and interference together; the ratio defined as peak over the fluctuation floor.</li>
<li id="ref-kleinfeld">Kleinfeld, lecture notes for Physics 178/278, University of California San Diego. Channel current of order 1 pA; resting resistance of a neuron about 100 MΩ to 10 GΩ; about 12 µV r.m.s. for an assumed 1 MΩ over 10 kHz; five times the r.m.s. as an “eye-ball” ratio of 1.</li>
<li id="ref-greenhorn">Greenhorn and colleagues (2024), <em>Ultrathin, flexible and MRI-compatible microelectrode array for chronic single units recording within subcortical layers</em>, arXiv:2402.04389, manuscript. Two pages read on the page image: sizes at 1 kHz of about 44, 67 and 46 kΩ in phosphate buffer under a 500 mV bias, spectra from 1 Hz to 500 kHz; the fitted element with exponents between 1 and 0.88 and resistances of 0.7 and 0.98 MΩ against 97 MΩ. In rats: a band of 300 Hz–10 kHz, a background noise of 20 µV of unstated kind, spikes of millisecond duration and 100 to 400 µV peak-to-peak.</li>
<li id="ref-akwaboah">Akwaboah and Etienne-Cummings (2024), <a href="https://arxiv.org/abs/2403.07758">HermEIS</a>, arXiv:2403.07758. Abstract only: a single-frequency impedance reading does not offer sufficient spectral information.</li>
<li id="ref-tatum">Tatum and colleagues, <em>Minimum Technical Requirements for Performing Ambulatory EEG</em>, manuscript of an invited review for the <em>Journal of Clinical Neurophysiology</em>. Used only for five stated requirements: electrode impedance below 10 kΩ, input impedance above 10 MΩ, common-mode rejection above 90 dB, and 16 bits giving 0.3 µV at ±10 mV.</li>
<li id="ref-lempka">Lempka, Johnson, Moffitt, Otto, Kipke and McIntyre (2011), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3196618/">Theoretical analysis of intracortical microelectrode recordings</a>, <em>Journal of Neural Engineering</em>. Read on 29 December 2026, abstract and results: a model of 325 neurons around a microelectrode, 9.5 × 10⁶ neurons per cm³ firing at 20 Hz, 450–5000 Hz; background from the neurons 10.2 µV and thermal noise 6.18 to 6.32 µV over the contact sizes, about 6.2 µV (standard deviations); 3.86 µV at 2.4 × 10⁶ neurons per cm³ and 17.7 µV in 100–10,000 Hz. A simulation, not a measurement.</li>
<li id="ref-woodman">Woodman (2010), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3816929/">A brief introduction to the use of event-related potentials in studies of perception and attention</a>, <em>Attention, Perception, &amp; Psychophysics</em>, the author manuscript on PMC. Read on 29 December 2026: Figure 1 as an image, idealised waveforms with scale bars of 3 µV for the responses and 30 µV for the raw EEG, and the text on the background EEG being at least an order of magnitude larger, so that hundreds or even thousands of trials are averaged. The figure is an illustration, not data.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now multiply through the prefixes, check a formula by its units, and turn a ratio into decibels. You can use Ohm’s law, add resistances in a row and side by side, find a share, and say what a capacitor does to a step and to a wave. You can describe an electrode as a series resistance, an almost-capacitor and a leak, compute what share of a voltage it passes to an input, and compute the thermal noise of a resistance with the thermal constant. You can write the budget of a recording as squares that add, and decide a claim from it.</Prose>
<Prose>And you can say which simple way of answering wins where. In tissue, {HEADLINE}: peak ÷ √(hash² + datasheet²) came within {up(100 * Math.max(rel(A, 'datasheetRival'), rel(B, 'datasheetRival'), rel(Cl, 'datasheetRival')), 0)} % of the full sum on our three claims, and failed by {pc(arm(A, '10', 'pp', 'datasheetRival') / A.pp['10'].central - 1, 0)} % when the same floor figure was read as peak-to-peak. Circuit work pays at the bench (a perfect electrode worth {pc(suppose(0).gain, 0)} % with no hash, {pc(buy('no electrode').relative)} % at a hash of 10) and at the extremes. The slide: not possible if the floor figures are r.m.s.; undecided, and decided by the electrode, if they are peak-to-peak.</Prose>
<Prose>In one line: before buying a better instrument, find out whether the instrument is what you are hearing.</Prose>
<Prose>Lessons that continue from here: <a href={systems}>Signals and Systems for Neuroengineering</a> for filters and what they do to a spike; <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a> for the converter; <a href={membrane}>Membrane Biophysics: Ion Gradients, Reversal Potentials and Conductance</a>, which builds a cell from the resistance and the capacitor of section 2; and <a href={signalling}>Neurons, Synapses & Neural Signaling</a> for what the spike and the hash are.</Prose>
</section>
</div>,
};

export default lessonDefinition;
