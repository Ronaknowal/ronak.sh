import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ClipFigure, ClockFigure, DecimateFigure, FoldFigure, JitterFigure, MuxFigure, PathFigure, RateFigure, ShapesFigure, StaircaseFigure, ThresholdFigure } from '../../components/lesson-labs/neurosampling-reading-flow/NspFigures.jsx';
import { BandsFigure, ChannelFigure, ElectrodeWorldFigure, RigFigure } from '../../components/lesson-labs/neurosampling-reading-flow/NspSetupFigures.jsx';
import { FoldLab, SpikeLab, StepLab } from '../../components/lesson-labs/neurosampling-reading-flow/NspLabs.jsx';
import { Table } from '../../components/lesson-labs/neurosampling-reading-flow/NspShared.jsx';
import { results } from '../neuro-sampling-results.js';
import { averaged } from '../neuro-sampling-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-sampling/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const systems = topic('signals-and-systems-for-neuroengineering'), signalling = topic('neurons-synapses-neural-signaling'), circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'),
  fourier = topic('complex-numbers-fourier-laplace-transforms'), audio = topic('audio-sampling-spectrograms-speech-data-pipelines'), images = topic('digital-images-sampling-color-geometric-transforms'),
  rateDistortion = topic('rate-distortion-theory'), spectral = topic('spectral-and-time-frequency-analysis-of-neural-signals'), amplifiers = topic('biopotential-amplifiers-analog-front-ends-and-adc-design'),
  noise = topic('neural-recording-noise-referencing-grounding-and-interference'), sync = topic('neural-data-synchronization-event-timing-and-lab-streaming-layer'),
  telemetry = topic('wireless-neural-telemetry-power-budgets-and-thermal-constraints'), sorting = topic('spike-sorting-unit-quality-drift-and-ground-truth-validation');

/* Every computed number is read from neuro-sampling-results.js and rounded once, here. */
const d1 = v => v.toFixed(1), d2 = v => v.toFixed(2), d3 = v => v.toFixed(3);
const sg = (v, d = 3) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(d)}`);
const pc = (v, d = 1) => (100 * v).toFixed(d);
const up1 = v => (Math.ceil(1000 * v - 1e-9) / 10).toFixed(1);   /* a bound in per cent, rounded outward */
const spc = (v, d = 1) => `${v < 0 ? '−' : '+'}${Math.abs(100 * v).toFixed(d)} %`;
const end = (v, d = 3) => (v !== 0 && Math.abs(v) < 0.5 * 10 ** -d ? sg(v, d + 1) : sg(v, d));
const iv = (x, d = 3) => `${end(x.mean, d)} [${end(x.low, d)}, ${end(x.high, d)}]`;

const F = results.finals, G = F.groups, Q = results.quantize, SP = results.spike, FD = results.fold;
const MOD = "module's range, 0.33 ms or more", MID = '0.25 to 0.33 ms', NAR = 'narrower than 0.25 ms';
const diff = (g, arm) => G[g][arm].common_shared.diff;
const iso = (w, fs, corner) => SP.table[corner ? `${w}|${fs}|${corner}` : `${w}|${fs}`];
const rule = (w, c = 0.25) => SP.rule[`${w}|${c}`];
const thr = name => F.thresholds[name];
const line = id => F.lines.find(l => l.line === id);
const failed = F.lines.filter(l => !l.passed).map(l => l.line);
const cellRange = g => `${Math.min(...F.counts[g])}–${Math.max(...F.counts[g])}`;
const ttpMod = rule(0.35).ttp, ttpWide = rule(0.9).ttp;
const avgBias = averaged(0.5, Infinity).error;   /* how far the expected average itself is from the bump */
const products = Object.keys(SP.rule).filter(key => key.endsWith('|0.25')).map(key => SP.rule[key].r95 / 1000 * SP.rule[key].ttp);
const prodLow = (Math.floor(100 * Math.min(...products)) / 100).toFixed(2), prodHigh = (Math.ceil(100 * Math.max(...products)) / 100).toFixed(2);
const lowSweep = Math.max(...['0.25', '0.5', '1.0'].map(r => Math.abs(F.sweep[r].mean)));

const rateRows = [['20k', '20,000'], ['15k', '15,000'], ['12k', '12,000'], ['10k', '10,000'], ['15k corner 0.4', '15,000, corner 0.4 of the rate'], ['10k corner 0.4', '10,000, corner 0.4 of the rate'], ['10k no filter', '10,000, no filter'], ['10k interpolated', '10,000, interpolated 3 times before the detector']]
  .map(([arm, name]) => [name, iv(diff(MOD, arm)), iv(diff(MID, arm)), iv(diff(NAR, arm))]);

const bitRows = [['12 bits', '12 bits, step 3.1 µV'], ['10 bits', '10 bits, step 12.5 µV'], ['9 bits', '9 bits, step 25 µV'], ['8 bits', '8 bits, step 50 µV']]
  .map(([n, name]) => [name, `${d1(thr(n).own.mean)} (${spc(thr(n).relative.mean)})`, d2(thr(n).other.mean), d3(G[MOD].bits[n].own_hits.mean)]);

const sweepRows = ['0.25', '0.5', '1', '1.5', '2', '3'].map(r => [r, spc(F.sweep[r === '1' ? '1.0' : r === '2' ? '2.0' : r === '3' ? '3.0' : r].mean)]);

const floorRows = [['tissue: hash and amplifier', 'tissue'], ['tissue, hash made of narrower far cells', 'narrow hash'], ['salt water: amplifier only', 'saline']]
  .map(([name, k]) => [name, d3(F.floors[k].filter.mean), d3(F.floors[k].none.mean), spc(F.floors[k].rise.mean)]);

const fieldRows = ['1-30', '30-100', '100-300'].map(b => [b.replace('-', '–') + ' Hz', d2(F.field[b].dropped.mean), d2(F.field[b].filtered.mean), `${d2(F.field[b].ratio.mean)} [${d2(F.field[b].ratio.low)}, ${d2(F.field[b].ratio.high)}]`, d1(F.field[b].field)]);

const isoRows = [0.2, 0.25, 0.3, 0.35, 0.5, 0.9].map(w => {
  const r = iso(w, 10000);
  return [`${w}${w < 0.35 ? ' (narrower)' : ''}`, d3(rule(w).ttp), d3(r.kept), d3(r.raw), d3(r.interp), d1(rule(w).r95 / 1000), d1(rule(w, 0.4).r95 / 1000)];
});

const lessonDefinition = {
  title: 'Sampling, Aliasing and Quantization in Neural Recordings',
  readTime: '~70 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nsp-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Signals and Systems for Neuroengineering (what a filter does to a signal, and what a frequency response is). The page also uses the spike of Neurons, Synapses & Neural Signaling and the noise floor of Physical Units and Circuit Foundations for Neural Engineering, and says what it needs from each. One integral and one sum appear; the proof of the sampling theorem is linked, not repeated.">Learn what is lost and what is invented when a continuous voltage becomes numbers: the sample rate and the folding it causes, the filter that has to come before the converter, the converter’s steps and its span, and how to choose a rate and a step for spikes and for field potentials.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 11 and leave out section 12, which is marked “Deeper”.</Prose>

<Prose>A widely used recording chip can store each channel at up to 30,000 samples per second, in steps of 0.195 µV (microvolts, millionths of a volt) [source: <Src id="intan">Intan RHD2000 datasheet</Src>]. A widely used probe stores its spike band at 30,000 samples per second as well, and its field potential, the slow part of the same voltage, at only 2,500 [source: <Src id="imec">imec Neuropixels 1.0 datasheet</Src>]. Why those numbers? A third of the rate would cost a third of the data. What would 10,000 samples per second lose? What would 10 bits instead of 16 lose, or a narrower span? And is there anything such a change <em>invents</em>, something that is in the numbers but was never in the brain?</Prose>

<Prose>Every number on this page carries a mark. <strong>[source]</strong> is a number read in a document, named where it is used and linked to its entry in the technical references at the end: a manufacturer’s datasheet or a paper. <strong>[choice]</strong> is a number we picked. <strong>[ours]</strong> is our own arithmetic or simulation. We recorded nothing ourselves, and nothing here is a claim about a patient or about the safety of any device.</Prose>

<Prose>The short answer, which the page earns section by section. A rate loses nothing it can hold and invents everything it cannot: a component faster than half the rate is not lost, it <strong>folds</strong> down to a false slower frequency, and nothing in the numbers marks it. So the decisive step happens before the converter, in an analog filter; a digital filter afterwards cannot tell the folded part from the real one. How fast is fast enough is set by the narrowest spike you need, and we can only state it conditionally: for the spike shape this module uses, with a third-order filter whose corner is at a quarter of the rate, keeping 95 % of a spike’s trough needs a rate of at least <strong>4.3 ÷ trough-to-peak time</strong> (thousand samples per second, trough-to-peak in milliseconds) [ours]. That one-line rule, the <strong>width rule</strong>, is the simple rival that wins here: in our simulation it predicted which cells lose spikes when the rate drops. For spikes of the shape that Neurons, Synapses &amp; Neural Signaling uses, whose narrowest trough-to-peak is {d2(ttpMod)} ms, the rule asks for {d1(4.3 / ttpMod)} thousand per second, and 10,000 per second cost those cells only {d3(-diff(MOD, '10k').mean)} of the spikes found. Narrower spikes, which we add as an extension, lost {d3(-diff(NAR, '10k').mean)}. The bare “twice the top of the band” rule, the <strong>2× rule</strong>, still lost {d3(-diff(NAR, '12k').mean)} of them. Real tissue has such narrow spikes: in mouse hippocampus and neocortex, fast-spiking parvalbumin (PV) interneurons had a median trough-to-peak of 0.29 ms (middle half 0.25 to 0.35 ms) and pyramidal cells 0.77 ms [source: <Src id="sukman">Sukman &amp; Stark 2022</Src>, Table 1]. By the width rule that asks for {d1(4.3 / 0.29)} thousand samples per second to keep the median PV cell, {d1(4.3 / 0.25)} thousand to keep PV cells down to 0.25 ms, and {d1(4.3 / 0.77)} thousand for the median pyramidal cell [ours], with the filter stated above; their widths were measured on recordings filtered below 5 kHz and sampled 20,000 times a second, and a filter widens a spike a little (section 5), so the true need may be somewhat higher.</Prose>

<Prose>Bits matter less than it seems, until they matter more than it seems. Once the step is at or below the noise floor, the floor hardly moves; the <strong>step-below-floor rule</strong> is enough. A coarse step does its damage elsewhere: it makes the usual noise estimate shrink, so the detector’s threshold falls and it fires on noise. The often-quoted 98 dB of a 16-bit converter says nothing about either. Below one step a single trace shows nothing, yet averaging many trials can recover a response smaller than a step, but only because noise was in front of the converter.</Prose>

<H2>{"1. The clock under the camera"}</H2>

<Prose>Before any electronics, a picture of the whole problem. A corner shop’s security camera keeps one still picture every so many seconds, and the wall clock is in view. Here are five stills taken 55 seconds apart, and five taken 20 seconds apart.</Prose>

<ClockFigure />

<Prose>Between two of the first stills the second hand really goes nearly once round: 55 seconds of a 60-second turn. In the pictures it seems to have gone back by 5 seconds. Put the stills in a row and the hand creeps <em>backwards</em>, one turn in 11 minutes. That backward hand is not in the shop. It is made by taking pictures too seldom for a hand that fast. With a still every 20 seconds the hand moves forward a third of a turn per picture, and the pictures show what the room shows. The hour hand, which needs 12 hours for a turn, is shown correctly by either camera: a slow thing survives seldom pictures.</Prose>

<Prose>Three more things in the same shop. With a long exposure, the shutter open for most of the interval, the second hand smears into a grey disc and no false motion can appear, while the hour hand stays sharp; this has to happen <em>while</em> the picture is taken, because nothing done to a finished still can tell a real hand from a false one. In a small picture the hand can only be read to the nearest of the 60 marks. And when the afternoon sun falls on the face, part of it is plain white: whatever the hand did there is gone. Seldom pictures, smearing before the picture, marks, and white-out: the rest of the page is these four, in a recording.</Prose>

<H2>{"2. A trace becomes a list"}</H2>

<Prose>The voltage at an electrode is defined at every instant; call it <M>{"x(t)"}</M>, in microvolts, as in <a href={systems}>Signals and Systems for Neuroengineering</a>. A recording keeps only its values at equally spaced instants. If <M>{"f_s"}</M> values are taken per second (the <strong>sample rate</strong>, in samples per second or hertz, Hz), value number <M>{"\\ell"}</M> is taken at <M>{"t = \\ell / f_s"}</M> and written <M>{"x[\\ell]"}</M>. Between those instants the numbers say nothing. Each value is then rounded to one of the converter’s fixed steps, and any value beyond the converter’s span is cut off at its end. First the objects that do this.</Prose>

<RigFigure />

<Prose>Start at the bottom. A silicon probe stands in the cortex, and one of its recording sites, near the tip, lies a few tens of micrometres from a nearby cell (amber); when that cell fires, its current changes the voltage at the site by tens to hundreds of microvolts, and the many distant cells add a small, restless background, the <strong>hash</strong>. Follow the flexible cable up from the top of the shank to the <strong>headstage</strong>, a small board that sits on or just above the head. Its chip does everything this page is about: it amplifies, filters, samples and rounds every channel. Only then does the cable carry numbers to the computer. That is what the real arrangement makes clear: every loss on this page is fixed on the headstage, beside the head, before any number reaches the computer where the analysis happens.</Prose>

<Prose>Here is the same path as a signal, with the place where each loss happens.</Prose>

<PathFigure />

<Prose>Read it from the top. The amplifier is the subject of <a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a>; here it only makes the voltage large enough and adds its own noise. The three stages below it are this page: the low-pass filter before the converter (section 4), the sample clock (sections 3 and 5) and the rounding to steps within a span (sections 7 to 9). Each takes something that no later step can give back. Follow the one spike down the drawing: the amplifier adds its noise, the filter takes off the fastest wiggles (the faint trace is what it removed), the clock keeps one value every 33.3 µs, the rounding snaps each value to a step, and what is stored is a list of integers.</Prose>

<H2>{"3. What a rate cannot hold"}</H2>

<Prose>Why can a rate not hold a fast component? Take a cosine at frequency <M>{"f"}</M> and sample it. Its samples are <M>{"\\cos(2\\pi f \\ell / f_s + \\varphi)"}</M>, where <M>{"\\varphi"}</M> is the cosine’s starting phase (not the share of the tiring synapse in Signals and Systems). Now add a whole multiple <M>{"k"}</M> of the rate to the frequency:</Prose>

<Equation>{"\\begin{gathered}\\cos\\!\\big(2\\pi (f + k f_s)\\,\\ell/f_s + \\varphi\\big)\\\\ = \\cos\\!\\big(2\\pi f\\,\\ell/f_s + 2\\pi k\\ell + \\varphi\\big)\\\\ = \\cos\\!\\big(2\\pi f\\,\\ell/f_s + \\varphi\\big).\\end{gathered}"}</Equation>

<Prose>The extra <M>{"2\\pi k \\ell"}</M> is a whole number of turns at every sample, so it changes nothing. A cosine at <M>{"f"}</M> and one at <M>{"f + 30{,}000"}</M> Hz give the same samples at 30,000 per second. And because a cosine cannot tell a frequency from its negative, a component at <M>{"f"}</M> is seen at its distance from the nearest whole multiple of the rate, a number between 0 and <M>{"f_s/2"}</M>. That limit, half the rate, is the <strong>Nyquist frequency</strong> <M>{"f_N = f_s/2"}</M>. Below it a component keeps its place; above it, it <strong>folds</strong>. The folded copy is called an <strong>alias</strong>. When the nearest multiple lies above the true frequency, the alias even runs backwards, like the second hand. A 31 kHz tone sampled 30,000 times a second is seen at {FD.tones[1][2] / 1000} kHz, right in the middle of the band where spikes live; a 50 Hz tone stays at 50 Hz [ours].</Prose>

<Prose>Could a set of samples have come from a faster oscillation? Move the tone and the rate and watch which slower tone passes through the same twelve samples.</Prose>

<FoldLab />

<Prose>This is the whole of aliasing. The same idea appears for sound in <a href={audio}>Audio Sampling, Spectrograms & Speech Data Pipelines</a> and for pictures in <a href={images}>Digital Images, Sampling, Color & Geometric Transforms</a>. The converse is a theorem. Shannon’s sampling theorem says that a signal with no frequencies above <M>{"W"}</M> is “completely determined” by its values at instants <M>{"1/(2W)"}</M> apart, and can be rebuilt from them by adding one <M>{"\\sin(\\pi u)/(\\pi u)"}</M> pulse per sample [source: <Src id="shannon">Shannon 1949</Src>, Theorem 1 and its equation 7, read on the page image]. The proof is in <a href={fourier}>Complex Numbers, Fourier & Laplace Transforms</a>. Note its condition, <em>no</em> frequencies above <M>{"W"}</M>; Shannon himself remarks that a signal cannot be limited in band and in time both, so the condition is never met exactly. A real voltage has something above any limit, which is why the next section exists.</Prose>

<H2>{"4. Filter before the converter, not after"}</H2>

<Prose>If folding cannot be undone, the components that would fold must be removed while the voltage is still a voltage. That is the job of a low-pass filter between the amplifier and the converter, often called the anti-alias filter; we call it the filter before the converter. Filters in general belong to <a href={systems}>Signals and Systems for Neuroengineering</a>; here we need two facts about one of them. Its <strong>corner</strong> <M>{"f_c"}</M> is the frequency where its gain has fallen to 0.707 (3 dB below the pass band), and its order says how fast the gain falls beyond it. One widely used chip puts a third-order Butterworth filter at the top of each amplifier, adjustable from 10 Hz to 20 kHz, and its datasheet says the filters can “minimize aliasing” [source: <Src id="intan">Intan RHD2000 datasheet</Src>, read on the page image]. Here is where such a filter sits in the chip.</Prose>

<ChannelFigure />

<Prose>At the top, the chip with its lid cut away: its silicon die holds 32 amplifiers, which “can be sampled up to 30 kSamples/s each” [source: <Src id="intan">Intan RHD2000 datasheet</Src>], and one converter that they share (the layout of the die is our sketch). Below, one channel as a circuit. Follow the voltage from the left: the amplifier takes the difference between the electrode and the reference; its output passes the resistor and capacitor of the filter’s first stage, then a second-order stage, and only then reaches the switch that connects this channel to the shared converter. Under the switch, the clock closes a second switch for an instant, the capacitor marked “hold” keeps the voltage of that instant, and the converter turns it into an integer. That instant is the sample of section 3. The circuit makes the rule of this section plain: whatever the filter has not removed is in the voltage when the hold switch closes, folded part and all, and no circuit after the converter is ever handed anything else. A third-order Butterworth filter has gain</Prose>

<Equation>{"|H(f)| = \\frac{1}{\\sqrt{1 + (f/f_c)^6}}\\,,"}</Equation>

<Prose>which is {d3(FD.gains['2.0'])} at twice the corner and {d3(FD.gains['3.0'])} at three times [ours]; the datasheet’s own table prints 0.12 at twice the corner [source: <Src id="intan">Intan RHD2000 datasheet</Src>, read on the page image]. What matters is the gain at the frequencies that fold onto the band you keep. The drawing shows where every frequency is seen at 30,000 samples per second, and the gain of the filter at two corners.</Prose>

<FoldFigure />

<Prose>With the corner at a quarter of the rate, the frequency that folds onto the corner, <M>{"f_s - f_c"}</M>, is three times the corner and passes {d3(FD.gains['f_s/4'].fold)} of its size. With the corner at 0.4 of the rate it passes {d3(FD.gains['0.4 f_s'].fold)}. This is why the 2× rule, a rate of exactly twice the top of the wanted band, does not work with a real filter: at that rate the corner would have to sit at half the rate, where a third-order filter still passes most of what folds. Every real design leaves a margin; the question is how much, and we come back to it in section 5. Where to put the corner is a trade: higher keeps more of what you want, lower lets less fold.</Prose>

<Prose>How much does the folding cost? Textbooks warn that without the filter all the noise above half the rate folds in and raises the floor. We tried it on the voltage of our simulated electrode (built in section 6), with no spikes nearby: the hash, which is the sum of every distant cell’s spikes as in <a href={signalling}>Neurons, Synapses & Neural Signaling</a>, plus the amplifier’s own noise. The amplifier’s size is the chip’s datasheet figure, 2.4 µV r.m.s. [source: <Src id="intan">Intan RHD2000 datasheet</Src>, “typical”, conditions blank; it varies by less than 15 % with the amplifier’s bandwidth]; its spectrum, flat up to 20 kHz and falling beyond, is our assumption. We read the floor in 300–2000 Hz at 10,000 samples per second, with the filter (corner 2.5 kHz) and without it, over ten worlds [ours].</Prose>

<Table caption="The floor in 300–2000 Hz at 10,000 samples per second, µV r.m.s., mean over ten worlds [ours]" headings={['what is in front of the converter', 'with the filter', 'without', 'change']} rows={floorRows} />

<Prose>In salt water, where only the amplifier’s flat noise is left, removing the filter raised the floor by {pc(F.floors.saline.rise.mean, 0)} %: it doubled. In tissue it raised it by {pc(F.floors.tissue.rise.mean)} %, and by {pc(F.floors['narrow hash'].rise.mean)} % when we built the hash from narrower cells. The hash is made of spikes, and spikes carry little above a few kilohertz, so there is little to fold. A bench test in salt water therefore shows a cost that the brain hides. What the brain does not hide is a tone: interference at 31 kHz lands at 1 kHz with or without tissue, and only the filter removes it.</Prose>

<H2>{"5. What a spike needs"}</H2>

<Prose>How fast must the rate be for spikes? Not “fast enough for the spike band”: a band is a name, and what decides is the spike’s shape. We use the spike of <a href={signalling}>Neurons, Synapses & Neural Signaling</a>, copied exactly: a fast downward trough and a slower, smaller rebound, scaled by a width parameter. In that lesson the width runs from 0.35 to 0.9, which gives <strong>trough-to-peak</strong> times (from the trough to the top of the rebound) from {d2(ttpMod)} to {d2(ttpWide)} ms [ours]. (Neurons, Synapses &amp; Neural Signaling prints 0.30 ms for the narrowest, from its own measuring program; our measurement, made differently, gives 0.33 ms.) We call that the module’s range. To ask what happens to narrower spikes, we add widths down to 0.2, which we mark everywhere as <em>narrower than the module’s world</em> [choice]. They are not hypothetical. The pyramidal cells of mouse cortex, with a median trough-to-peak of 0.77 ms, fall inside the module’s range; fast-spiking PV interneurons, with a median of 0.29 ms and a quarter of them at 0.25 ms or less, fall in the extension [source: <Src id="sukman">Sukman &amp; Stark 2022</Src>, Table 1], and a study of mouse barrel cortex classed every unit with a trough-to-peak of 0.4 ms or less as fast-spiking [source: <Src id="shin">Shin &amp; Moore 2019</Src>].</Prose>

<ShapesFigure />

<Prose>The trough is the narrowest part. In the shape’s formula it is <M>{"e^{-(t/0.45w)^2}"}</M>, a bell of standard deviation <M>{"\\tau_{tr} = 0.45\\,w/\\sqrt{2}"}</M>, about a third of the trough-to-peak time ({d3(0.45 * 0.35 / Math.SQRT2)} ms against {d2(ttpMod)} ms at width 0.35). A bell’s spectrum is again a bell, <M>{"e^{-(2\\pi f \\tau_{tr})^2/2}"}</M>, so a narrower trough reaches higher frequencies, in proportion. That proportion is the whole reason a rate can be tied to a width.</Prose>

<Prose>What does a rate do to one spike? Pick a width, a rate and a corner, and look at the spike before and after the filter, its samples at the worst moment, and the curve interpolated through those samples.</Prose>

<SpikeLab />

<Prose>Two things happen, and they need different repairs. First, the filter shrinks the trough: at 10,000 per second with the corner at a quarter of the rate, the module’s narrowest spike keeps {d3(iso(0.35, 10000).kept)} of its depth. Nothing after the converter brings that back. Second, the samples miss the bottom: in the worst phase the deepest sample shows only {d3(iso(0.35, 10000).raw)} of the filtered trough, up to {d1(iso(0.35, 10000).raw_us)} µs early or late. For the sampled peak of one isolated spike that has a plain repair, better than sampling faster: interpolating band-limited samples recovers the filtered trough to {d3(iso(0.35, 10000).interp)} [ours]. For finding spikes in a noisy trace it helps much less, as section 6 shows: the narrowest spikes lost {d3(-diff(NAR, '10k interpolated').mean)} at 10,000 per second interpolated three times, against {d3(-diff(NAR, '15k').mean)} at 15,000 and {d3(-diff(NAR, '20k').mean)} at 20,000. It works only because the filter made the samples band-limited; without the filter, interpolation of the narrowest extension spike reaches only {d3(iso(0.2, 10000, 'none').interp)}.</Prose>

<Prose>So the rule is about the first effect. For each width we found the smallest rate at which the filter, with its corner at a quarter of the rate, keeps 95 % of the trough. Rate times trough-to-peak came out almost constant, between {prodLow} and {prodHigh} thousand-per-second times milliseconds over every width we tried [ours], so before running any recording we fixed the <strong>width rule</strong> at its largest value, rounded up:</Prose>

<Equation>{"f_s \\;\\ge\\; \\frac{4.3}{\\text{trough-to-peak}}\\quad\\text{(corner at } f_s/4\\text{, third order)},"}</Equation>

<Equation>{"f_s \\;\\ge\\; \\frac{2.8}{\\text{trough-to-peak}}\\quad\\text{(corner at } 0.4\\,f_s\\text{)},"}</Equation>

<Prose>with <M>{"f_s"}</M> in thousands of samples per second and the trough-to-peak time in milliseconds.</Prose>

<Table caption="One spike at 10,000 samples per second, corner at a quarter of the rate, and the smallest rate keeping 95 % of the trough (thousand per second) [ours]" headings={['width', 'trough-to-peak, ms', 'trough kept by the filter', 'worst sample ÷ filtered trough', 'interpolated ÷ filtered trough', '95 % kept from, corner at a quarter of the rate', '95 % kept from, corner at 0.4 of the rate']} rows={isoRows} />

<Prose>The rule keeps a trough; it says nothing yet about whether a detector finds the spike. That is the next section’s experiment.</Prose>

<H2>{"6. Does the rate change what a detector finds?"}</H2>

<Prose>Here is the simulated electrode. Each of ten worlds (seeds 801 to 810) is ten seconds of one electrode, made at 240,000 values per second as a stand-in for the continuous voltage [ours]. In it are the hash and the amplifier’s noise of section 4, scaled so that the hash is 10 µV r.m.s. in 300–6000 Hz [choice]; 32 nearby cells, 16 with widths in the module’s range and 16 narrower, each firing about six times a second with a trough of 60 to 200 µV [choice]; and four slow artifacts of 1 to 4 mV, such as movement makes [choice]. The detector is the one of <a href={signalling}>Neurons, Synapses & Neural Signaling</a>, exactly: the band 300–6000 Hz, a threshold of <M>{"\\lambda = 6"}</M> times the median absolute deviation scaled to a standard deviation (MAD ÷ 0.6745), and 1 ms of dead time after each detection. A detection within 0.8 ms of a planted trough is a hit [choice].</Prose>

<ElectrodeWorldFigure />

<Prose>The drawing shows what one world stands for. The electrode stands in the middle; inside the dashed circle are the nearby cells whose spikes the detector should find, the wider ones drawn as pyramidal cells (amber) and the narrower ones as fast-spiking basket cells (pale), the two kinds of real cell that section 5 matched to these widths. Outside the circle, the faint distant cells make the hash, and below are the three kinds of voltage a world contains: a wider spike, a narrower one, and the slow artifact of a movement. The simulation itself has no positions and no cell types: it plants each cell’s spikes by trough size and width, and the drawing is what those choices stand for.</Prose>

<Prose>Only the rate may change between two arms, so every rate is also run with one common band, 300–4500 Hz, which every rate from 10,000 up can hold, and with the threshold of the 30,000 reference. Each change is a difference within a world, summarised over the ten worlds with a 95 % t interval (a t interval uses the spread of the ten differences and the t distribution with 9 degrees of freedom, which is right for so few). Thirteen lines were written down before the worlds were opened.</Prose>

<RateFigure />

<Table caption="Change in the share of spikes found against 30,000 per second, common band 300–4500 Hz, reference threshold; mean over ten worlds [95 % t interval] [ours]" headings={['thousand samples per second', `module’s range, 0.33 ms or more (${cellRange(MOD)} cells per world)`, `0.25 to 0.33 ms (${cellRange(MID)} cells)`, `narrower than 0.25 ms (${cellRange(NAR)} cells)`]} rows={rateRows} />

<Prose>Groups are by trough-to-peak time, so a cell whose width is just above 0.35 but whose trough-to-peak falls just under 0.33 ms counts in the middle group (one cell, in world 802). In the module’s world 10,000 samples per second is nearly enough: cells in its range lost {d3(-diff(MOD, '10k').mean)} of the spikes found, interval {iv(diff(MOD, '10k'))}, so the loss is small but settled (line 1 asked for no more than 0.02). Spikes narrower than 0.25 ms lost {d3(-diff(NAR, '10k').mean)} at 10,000 and {d3(-diff(NAR, '15k').mean)} at 15,000 (line 2). The 2× rule’s 12,000 per second, twice a 6 kHz band, lost {d3(-diff(NAR, '12k').mean)} of them (line 3). The width rule predicted the losses cell by cell: across all rates, cells whose rate met the rule lost {d3(F.rule.met.mean)} on average ({F.rule.met.n} cells and rates), and cells whose rate fell short of it by more than a quarter lost {d3(F.rule.unmet.mean)} ({F.rule.unmet.n}) (line 4).</Prose>

<Prose>Two arms argue with each other. Moving the corner from a quarter of the rate to 0.4 of it gave back {d3(G[NAR]['corner trade at 10k'].mean)} of the narrowest cells’ spikes at 10,000 per second, interval {iv(G[NAR]['corner trade at 10k'])} (line 5). Removing the filter altogether did better still for them, which we saw only after the run (no line was written for it); we did not test why, and one possible reason is that the folded part of a narrow trough is still a downward deflection that can cross the threshold. It invented no false detections that we could count (about {d2(F.other['10k no filter'].mean)} per second, as at 30,000 with the filter). In this world the folding costs nothing we measure, because the hash has little to fold. That holds only for this world: a 31 kHz interference, or an amplifier noisier than the hash, would fold with nothing to stop it. At 7,500 per second, which cannot hold the common band, the module’s cells lost {d3(-G[MOD]['7.5k'].own_own.diff.mean)}, interval {iv(G[MOD]['7.5k'].own_own.diff)}, in a band of 300–3375 Hz with their own threshold (against 30,000 in 300–6000 Hz; so band and rate both change there). Interpolating the 10,000-per-second samples three times before the detector gained little ({iv(diff(NAR, '10k interpolated'))} against {iv(diff(NAR, '10k'))}): what the filter took from the trough is gone.</Prose>

<Prose>So the simple rivals stand as follows. The width rule wins: one line, fixed before the simulation, and right about which cells lose. The 2× rule loses spikes narrower than the module’s world. Record-everything, 30,000 samples per second, is safe and costs three times the data of 10,000; in the module’s world it buys about one spike in a hundred.</Prose>

<H2>{"7. The step"}</H2>

<Prose>The rate fixes <em>when</em> the voltage is read; the converter decides <em>how finely</em>. A converter with <M>{"B"}</M> bits has <M>{"2^B"}</M> codes over its span <M>{"V_{span}"}</M>, so its step, often called the least significant bit, is</Prose>

<Equation>{"V_{LSB} = \\frac{V_{span}}{2^B}."}</Equation>

<Prose>For the chip above, <M>{"V_{LSB}"}</M> = 0.195 µV “referred to the electrode” and <M>{"B"}</M> = 16 [source: <Src id="intan">Intan RHD2000 datasheet</Src>, read on the page image], so its span at the electrode is 0.195 µV × 2¹⁶ = {d2(FD.intan.span_mV)} mV [ours]. Rounding to the nearest step draws a staircase, and the error is a sawtooth until the span ends.</Prose>

<StaircaseFigure />

<Prose>How large is the error on average? If the input’s values are spread evenly across each step, the error <M>{"e"}</M> is spread evenly between <M>{"-V_{LSB}/2"}</M> and <M>{"+V_{LSB}/2"}</M>, and its mean square is the integral</Prose>

<Equation>{"\\overline{e^2} = \\frac{1}{V_{LSB}}\\int_{-V_{LSB}/2}^{+V_{LSB}/2} e^2\\,de = \\frac{V_{LSB}^2}{12},\\qquad \\sigma_q = \\frac{V_{LSB}}{\\sqrt{12}}."}</Equation>

<Prose>The condition, that the input’s density is nearly flat across each step, is the high-resolution condition of the standard treatment [source: <Src id="mit">MIT 6.441 lecture notes</Src>, chapter 23]. It fails exactly where it is most tempting to rely on it. A slow input with no noise on it sits on a few codes and its error is a fixed function of the input: at the centre of a step the error is 0, near the boundary it is almost <M>{"V_{LSB}/2"}</M>, and the error moves with the signal. Clipping is a different error again, unbounded. And a converter’s real noise, its bandwidth and its calibration are separate from all of this. What makes the formula true in a recording is the noise in front of the converter. Move it and see.</Prose>

<StepLab />

<Prose>With no noise, the error of a slow sine of three steps is {d3(Q.sine['0.0'][0])} times <M>{"V_{LSB}/\\sqrt{12}"}</M> and correlated with the sine ({sg(Q.sine['0.0'][1])}): it is part of the signal, not noise. With noise of half a step in front of the converter the error is {d3(Q.sine['0.5'][0])} times the formula and its correlation {sg(Q.sine['0.5'][1], 4)} [ours, exact expectations]. The same noise is what makes averaging work. A response 0.3 steps high rounds to 0 in every trial when there is no noise, and the average of any number of trials is 0. With noise of half a step, one average of 10,000 trials is typically off by {d3(Q.avg['0.5'][3])} of the response’s size (r.m.s. over the bump, spread and bias together), and the expected average itself by only {d3(avgBias)} [ours]. This is the point of the topic note behind this section: a step’s formula is a statement about how the input is spread, not a property of the converter.</Prose>

<H2>{"8. Bits against the floor"}</H2>

<Prose>How small must the step be? Add the step’s error to the floor as squares, as every independent noise adds:</Prose>

<Equation>{"\\sigma_{tot,q} = \\sqrt{\\sigma_{tot}^2 + V_{LSB}^2/12}."}</Equation>

<Prose>A step equal to the floor raises it by {pc(Q.floor['1.0|1.0'] - 1, 2)} %, and the chip’s 0.195 µV against a floor of 10 µV by {pc(Q.floor['10.0|0.195'] / 10 - 1, 3)} % [ours]. That is the step-below-floor rule, <M>{"V_{LSB} \\le \\sigma_{tot}"}</M>, and on its own terms it is enough. The often-quoted figure for a converter, 6.02 dB per bit plus 1.76, about 98 dB for 16 bits [ours], is the ratio of a full-span sine to the step’s error; a spike of 100 µV in a span of 12.8 mV is nowhere near full span, so the figure does not describe it.</Prose>

<Prose>The real danger of a coarse step is the detector. Its threshold is six times a noise estimate taken from the trace itself, the scaled MAD. When most samples round to the same few codes, that estimate shrinks, the threshold falls, and the detector fires on noise; we call this the <strong>shrunken MAD</strong>. Here is the reference world of section 6 at 30,000 samples per second and ±6.4 mV, with fewer bits.</Prose>

<ThresholdFigure />

<Table caption="Fewer bits at 30,000 samples per second over ±6.4 mV: the detector’s own threshold, its detections near no planted spike, and the share of spikes found in the module’s range; mean over ten worlds [ours]" headings={['converter', 'own threshold, µV (change)', 'false detections per second', 'spikes found, module’s range']} rows={[['16 bits, step 0.20 µV', d1(F.thresholds.reference_own.mean), d2(F.reference_other_own.mean), d3(G[MOD]['30k'].own_own.hits.mean)], ...bitRows]} />

<Prose>At 10 bits the threshold <em>rose</em> by {pc(thr('10 bits').relative.mean)} %: the step adds its own noise. At 9 bits it fell by {pc(-thr('9 bits').relative.mean)} %, and the module’s cells were found more often ({d3(G[MOD].bits['9 bits'].own_hits.mean)} against {d3(G[MOD]['30k'].own_own.hits.mean)}) together with more detections of nothing ({d2(thr('9 bits').other.mean)} against {d2(F.reference_other_own.mean)} per second): a lower threshold, not a better recording. At 8 bits it fell by {pc(-thr('8 bits').relative.mean)} % and the detector made {d1(thr('8 bits').other.mean)} false detections per second. Line 8 had asked for a fall of at least 15 % at 9 bits; it was {pc(-thr('9 bits').relative.mean)} %, so <strong>line 8 failed</strong>. The 15 % was set on a pilot with 16 nearby cells, where 9 bits lowered the threshold by 19 to 22 % at a floor of about 10.9 µV; the world was then given 32 nearby cells before the final run, and the line was not changed. What follows is our reading after the run: what matters is the step against the floor, and with 32 nearby cells this world’s floor in the detector’s band is {d1(F.sweep_floor.mean)} µV, so a 9-bit step of 25 µV is about twice the floor, not more. At a step of exactly twice the floor the sweep below gives {spc(F.sweep['2.0'].mean)}, a little more than the {pc(-thr('9 bits').relative.mean)} % of the 9-bit arm.</Prose>

<Table caption={`The detector’s own threshold against step ÷ floor, at 30,000 samples per second, artifacts left out so that only the step changes; floor ${d1(F.sweep_floor.mean)} µV (scaled MAD in the band), mean over ten worlds [ours]`} headings={['step ÷ floor', 'change of the own threshold']} rows={sweepRows} />

<Prose>Up to a step equal to the floor the threshold moved by at most {up1(lowSweep)} %; from twice the floor it fell by more than a tenth (line 9). So the step-below-floor rule holds, and is all that is needed. A probe datasheet we read gives 10 bits and eight gain settings from 50 to 3000, and an input range of “±5 mVpp” without saying at which gain [source: <Src id="imec">imec Neuropixels 1.0 datasheet</Src>, read on the page image]. A step at the electrode is the converter’s range divided by <M>{"2^{10}"}</M> and by the gain, so it cannot be read from that sheet, and we do not set it against the chip’s 0.195 µV.</Prose>

<H2>{"9. Span and clipping"}</H2>

<Prose>For a fixed number of bits, a narrower span gives a finer step. The price is clipping: a value beyond the span is recorded as the end of the span, and what it held is gone, like the sunlit part of the clock. The chip we have been using takes an input of ±5.0 mV in its linear range, and asks that electrode potentials be held within ±400 mV of its ground, its amplifier rejecting the steady part completely [source: <Src id="intan">Intan RHD2000 datasheet</Src>, read on the page image]. Slow artifacts of a few millivolts, which movement or stimulation produce, are what a span must hold. In our worlds a span of ±1.6 mV with 10 bits clipped {pc(thr('10 bits +-1.6 mV').clipped.mean, 2)} % of the samples and lost {d3(-F.span_diff.mean)} of the module’s spikes against ±6.4 mV with the same bits, interval {iv(F.span_diff)} [ours] (line 12). Small, because the artifacts are short; a long artifact would cost in proportion to its length.</Prose>

<ClipFigure />

<Prose>In the drawing the record follows the voltage until the artifact runs past the end of the span; from there it is a flat line at the end, and the spike riding on the artifact is gone.</Prose>

<Prose>This is also why one channel is often split into two bands. A field potential can be a millivolt; a spike is tens to hundreds of microvolts; the floor is about ten. One converter of 10 bits spanning ±5 mV would have a step of about 10 µV [ours], which is the floor itself. Splitting the voltage into a slow band and a spike band, each with its own gain, lets each band have its own span. The probe datasheet above lists exactly this: a spike band of 0.3–10 kHz at 30,000 samples per second and a field band of 0.5–500 Hz at 2,500 [source: <Src id="imec">imec Neuropixels 1.0 datasheet</Src>, read on the page image]. The probe’s makers give the reason in the paper that introduced it: they chose 10-bit converters to keep the probe’s base small and its power low, and because 10 bits are not enough for the whole band at once, each channel is split into a spike band and a field band (0.5–1000 Hz in that first paper), amplified and converted separately [source: <Src id="jun">Jun et al. 2017</Src>]. Ten bits and the split come as a pair.</Prose>

<BandsFigure />

<Prose>Start at the left: the probe’s shank, its checkerboard of sites, one marked, and above them the base, which carries the chip. On this probe the amplifiers and converters sit on the base itself, not on a separate headstage. The marked site’s voltage, drawn at the top right, is the slow field with spikes riding on it. On the base it goes two ways, each through its own amplifier and converter: the field branch keeps the field at a low gain, with few samples and a wide span; the spike branch keeps the spikes at a high gain, so they fill its span, with many samples and a fine step.</Prose>

<H2>{"10. Field potentials at a lower rate"}</H2>

<Prose>A field band that ends at 500 Hz needs far fewer samples than spikes: 2,500 per second leaves a margin of 2.5. A lower rate is often taken from a stream that is already sampled, which is called <strong>decimation</strong>, and it is sampling again: keeping every twelfth sample of a 30,000-per-second stream folds everything between 1,250 and 15,000 Hz into 0–1,250 Hz, part of which is the field band. Library decimation filters first and then keeps every twelfth value. We compared the two on everything in our worlds that is not field (spikes, hash and amplifier noise), taken to 2,500 per second, and set it against a field of 40 µV r.m.s. made of slow noise up to 300 Hz [choice].</Prose>

<DecimateFigure />

<Prose>The drawing shows the difference. Kept as it is, every twelfth sample lets the spikes and the hash above 1,250 Hz fold down onto the field band; filtered first, they are gone before anything is dropped.</Prose>

<Table caption="What is not field, in the field band at 2,500 per second, µV r.m.s., mean over ten worlds; ratio with 95 % t interval [ours]" headings={['band', 'every twelfth sample', 'filtered, then every twelfth', 'ratio', 'the field itself']} rows={fieldRows} />

<Prose>Dropping samples carried {d2(F.field['1-30'].ratio.mean)} and {d2(F.field['30-100'].ratio.mean)} times as much into 1–30 and 30–100 Hz, but only {d2(F.field['100-300'].ratio.mean)} times as much into 100–300 Hz, below the 1.2 that line 13 asked for: <strong>line 13 failed</strong>. Our reading after the run, not tested by a separate arm: in that band most of what is not field is there before any folding, since in 100–300 Hz filtering first still leaves {d2(F.field['100-300'].filtered.mean)} µV r.m.s. of it against {d2(F.field['100-300'].dropped.mean)} without, and filtering cannot remove what lies in the band itself. The spike activity in a field band is a question for <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a>; what this section shows is only that dropping samples adds to it and filtering first does not.</Prose>

<H2>{"11. The answer"}</H2>

<Prose>What is lost and what is invented when a voltage becomes numbers, and what does an engineer do differently? Three things are lost for good: whatever the filter before the converter removed, detail below a step when there is no noise in front of the converter, and everything beyond the span. One thing is invented: every component above half the rate, folded to a false frequency that nothing marks. The order of work follows. Name the narrowest spike that must be kept, and set the rate by the width rule with the corner and order stated. Put the filter before the converter and check its gain at <M>{"f_s - f_c"}</M>: in our tissue worlds leaving it out did no harm we could see in finding spikes and raised the floor only {pc(F.floors.tissue.rise.mean)} % (seen after the run, cause untested), but anything that folds, an interference tone or flat noise as in salt water, gets through without it. Place the corner knowing the trade. Make the step no larger than the floor and the span larger than the largest artifact. Compute a MAD threshold only on a trace whose step is below the floor, or fix it in microvolts. Decimate with a filter.</Prose>

<Table caption="Simple ways of choosing a rate or a step, and where each is enough in our simulation [ours]" headings={['way of choosing', 'what it says', 'where it is enough', 'where it misleads']} rows={[
  ['the 2× rule', 'rate = twice the top of the band', 'never with a real filter', `12,000 per second lost ${d3(-diff(NAR, '12k').mean)} of spikes narrower than 0.25 ms`],
  ['the width rule', 'rate ≥ 4.3 ÷ trough-to-peak, for this module’s spike shape and a third-order filter at a quarter of the rate', `predicted the losses cell by cell: ${d3(F.rule.met.mean)} where met`, `needs the narrowest wanted width: for mouse PV interneurons, median 0.29 ms (Sukman & Stark 2022), it asks ${d1(4.3 / 0.29)} thousand per second`],
  ['record everything', '30,000 per second, 16 bits', 'always safe here', `three times the data of 10,000; in the module’s world it buys ${d3(-diff(MOD, '10k').mean)} of the spikes`],
  ['sample faster to see the peak', 'more samples per trough', `finding narrow spikes: 15,000 lost ${d3(-diff(NAR, '15k').mean)} and 20,000 lost ${d3(-diff(NAR, '20k').mean)} of the narrowest, against ${d3(-diff(NAR, '10k interpolated').mean)} at 10,000 interpolated three times`, `the sampled peak of one isolated spike: interpolating the 10,000-per-second samples already recovers the filtered trough to ${d3(iso(0.35, 10000).interp)}`],
  ['filter later', 'no analog filter; a digital filter after the converter', `our tissue worlds, seen after the run and cause untested: no filter at 10,000 lost ${d3(-diff(NAR, '10k no filter').mean)} of the narrowest spikes against ${d3(-diff(NAR, '10k').mean)} with it (${d3(-diff(MOD, '10k no filter').mean)} against ${d3(-diff(MOD, '10k').mean)} in the module’s range), and the floor rose ${pc(F.floors.tissue.rise.mean)} %`, `anything that folds: a 31 kHz tone lands at 1 kHz at 30,000 per second; flat noise, as in salt water (+${pc(F.floors.saline.rise.mean, 0)} %)`],
  ['the step-below-floor rule', 'step ≤ floor', `own threshold within ${up1(lowSweep)} % up to step = floor`, 'nowhere in our runs'],
  ['the 6 dB-per-bit count', '98 dB at 16 bits', 'a full-span sine', 'a spike far below full span, and the detector’s threshold'],
]} />

<Prose>Our numbers rest on a simulated electrode whose spikes, hash, noise and artifacts are chosen, and on one shape of spike. The rules are derived from that shape and that filter; for another shape or another filter, repeat the derivation with the programs below before trusting the constants.</Prose>

<H2>{"12. Deeper: one converter for many channels, and the clock"}</H2>

<Prose>The chip we have used has one converter for all its channels. It converts up to 1.05 million values per second, which “permits 35 channels to be sampled at 30 kS/s each”, in turn [source: <Src id="intan">Intan RHD2000 datasheet</Src>, read on the page image]. So two neighbouring channels are read {d3(FD.intan.per_channel_s * 1e6)} µs apart [ours], not at the same instant. Against a spike lasting a millisecond that is small; for subtracting one channel from another at high frequency it is not nothing, and <a href={noise}>Neural Recording Noise, Referencing, Grounding and Interference</a> takes it up. Aligning recordings from separate devices is the subject of <a href={sync}>Neural Data Synchronization, Event Timing and Lab Streaming Layer</a>.</Prose>

<MuxFigure />

<Prose>In the drawing the switch visits the channels in turn, so each channel’s samples sit a little later than its neighbour’s.</Prose>

<Prose>A sample taken a little early or late is an error too. If the instant of a sample wanders by a small time <M>{"\\delta t"}</M>, the value is off by about the slope times <M>{"\\delta t"}</M>; for a sine of amplitude <M>{"A"}</M> and frequency <M>{"f"}</M>, with a wander of r.m.s. <M>{"\\sigma_t"}</M>, the r.m.s. error is <M>{"2\\pi f A\\,\\sigma_t"}</M>. Fast, large components suffer most, which is one more reason the analog filter comes first. And the rebuilding pulse of section 3 lasts for ever in both directions; real interpolation uses finite filters, which is why programs differ at the edges of a recording, as the library route below shows.</Prose>

<JitterFigure />

<Prose>In the drawing the same small delay costs a large error on the steep flank and almost none at the trough.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with Python, NumPy and SciPy. <code>world.py</code> is the simulated electrode and the recording set-up, with the spike shape and detector of Neurons, Synapses &amp; Neural Signaling. <code>fold.py</code> is the arithmetic of sections 1, 3, 4 and 12; <code>spike_sampling.py</code> is section 5; <code>quantize.py</code> is sections 7 and 8; <code>finals.py</code> runs the ten worlds and judges the thirteen lines. The <a href={files + 'README.md'}>README</a> lists every file and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from. The labs run the same arithmetic in JavaScript.</Prose>
<Program file="world.py" />
<Program file="fold.py" />
<Program file="fold.stdout.txt" language="text" />
<Program file="spike_sampling.py" />
<Program file="quantize.py" />
<Program file="quantize.stdout.txt" language="text" />
<Program file="finals.py" />

<Prose>The run took {Math.round(F.process_seconds)} seconds of processor time. Eleven lines passed; {failed.join(' and ')} failed, as sections 8 and 10 say.</Prose>
<Program file="finals.txt" language="text" />

<Prose>The library route is short, and each call has its own assumption. <code>decimate</code> and <code>resample_poly</code> filter before they drop samples; keeping every eighth value does not, and doubles the 1 kHz component with the folded 31 kHz one. <code>resample</code> works on whole spectra and treats the piece it is given as one period of a repeating signal, so a step at the edge rings.</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<H3>{"What the first plan got wrong"}</H3>

<Prose>The first design of this experiment used spikes about three times narrower than the neighbouring lessons’ and concluded that 10,000 samples per second loses many spikes; with the module’s spike it hardly loses any, and the narrow spikes are now a declared extension. Its width rule assumed a filter corner it did not use, and its detector differed from that lesson’s in the order of its band filter; both were corrected before the final run. The constant 4.3 was first written as 4.2, below the largest product it is meant to cover, and was raised before any world was opened. The line on 9 bits was set on a pilot with 16 nearby cells; the final worlds have 32, a change made after the line was written and before the run, and, in our reading after the run, it is part of why that line failed.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>The first six need paper and a calculator; the last two need the programs. Every answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Stills every 40 seconds"}</H3>
<Prose>The shop’s camera is set to take a still every 40 seconds. Which way does the second hand seem to move in the stills, and how long does it seem to take for a turn?</Prose>
<details><summary>Hint</summary><Prose>Work out what part of a turn the hand really makes between two stills. More than half a turn forward looks like less than half a turn back.</Prose></details>
<details><summary>Solution</summary><Prose>40 seconds is two thirds of a turn, which looks like a third of a turn backwards. So the hand seems to go backwards, a third of a turn per still, a whole turn in 3 stills: 120 seconds.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Interference from a nearby supply"}</H3>
<Prose>A switching power supply near a rig puts 230 kHz onto the leads. The system samples 100,000 times a second, with a third-order Butterworth filter before the converter, its corner at 25 kHz. At what frequency does the interference appear in the numbers, and what share of its size gets through?</Prose>
<details><summary>Hint</summary><Prose>Find the distance from 230 kHz to the nearest multiple of 100 kHz. For the share, use the gain formula of section 4 at the interference’s own frequency.</Prose></details>
<details><summary>Solution</summary><Prose>The nearest multiple is 200 kHz, so it appears at 30 kHz, folded from below. The gain at 230 kHz is 1 ÷ √(1 + 9.2⁶) = 0.00128, about an eight-hundredth. The filter, not the rate, decides how much arrives.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Repair an acquisition plan"}</H3>
<Prose>A plan for a 64-channel recording reads: 8,000 samples per second, no filter before the converter, 12 bits over ±50 mV, and the field band made by keeping every fourth sample. The floor is 8 µV r.m.s. in the spike band, the narrowest spike that must be kept has a trough-to-peak of 0.25 ms, and artifacts reach 3 mV. What would you change, and why? Say what the plan as written cannot recover later.</Prose>
<details><summary>Hint</summary><Prose>Check the rate with the width rule, the step against the floor, the span against the artifacts, and the way the field band is made.</Prose></details>
<details><summary>Solution</summary><Prose>The width rule asks for 4.3 ÷ 0.25 = 17.2 thousand per second with the corner at a quarter of the rate, so for example 20,000 per second with a third-order filter at 5 kHz; 8,000 per second with no filter both shrinks narrow spikes and lets everything above 4 kHz fold, and neither can be undone later. The step of 12 bits over ±50 mV is 100 mV ÷ 4096 = 24.4 µV, three times the floor; a span of ±5 mV, still larger than the 3 mV artifacts, gives 2.44 µV with the same 12 bits (or 0.153 µV with 16). The field band must be filtered before every fourth sample is kept. What the plan as written loses for good: folded components, the depth of narrow troughs, and detail below 24 µV in quiet stretches.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. The gain decides the step"}</H3>
<Prose>A 10-bit converter spans ±1 V and sits behind an amplifier with a gain of 400. What is its step referred to the electrode? Against a floor of 7 µV r.m.s., does it meet the step-below-floor rule? And with a gain of 100?</Prose>
<details><summary>Hint</summary><Prose>Divide the span by 2¹⁰, then by the gain.</Prose></details>
<details><summary>Solution</summary><Prose>2 V ÷ 1024 ÷ 400 = 4.88 µV, below the floor: the rule is met. With a gain of 100 the step is 19.5 µV, nearly three times the floor: it is not. A datasheet that gives bits and a range without the gain therefore does not give the step.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Averaging under a coarse step"}</H3>
<Prose>An evoked response of 2 µV is recorded with a step of 5 µV and averaged over 400 trials. In one recording the noise in front of the converter is 0.5 µV r.m.s., in another 4 µV r.m.s. In which does the average show the response, and why?</Prose>
<details><summary>Hint</summary><Prose>Express everything in steps. What does one trial round to when the noise is a tenth of a step? Think about section 7’s lab, but do the sum for a response of 0.4 steps.</Prose></details>
<details><summary>Solution</summary><Prose>In steps the response is 0.4 and the noises are 0.1 and 0.8. With 0.1 a trial reaches the next code only when the noise passes +1 standard deviation, so the expected average is 0.79 µV instead of 2: the average is biased, and more trials do not help. With 0.8 the expected average is 2.00 µV, with a standard error of 0.21 µV over 400 trials: the response shows. The noisier recording is the better one here.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A data budget"}</H3>
<Prose>A 96-channel recorder may send at most 40 Mbit per second. Choose a rate and bits for the spike band and for the field band, state the condition under which your spike rate is enough, and add up the data.</Prose>
<details><summary>Hint</summary><Prose>Data rate is channels × samples per second × bits. Use the width rule for the spike band and a margin of 2.5 for a field band ending at 500 Hz.</Prose></details>
<details><summary>Solution</summary><Prose>One answer: spikes at 20,000 per second and 12 bits, 96 × 20,000 × 12 = 23.04 Mbit/s; fields at 2,500 per second and 16 bits, 3.84 Mbit/s; together 26.88 Mbit/s, under the limit with room for packet overhead. The spike rate is enough by the width rule for spikes with trough-to-peak of at least 4.3 ÷ 20 = 0.215 ms, with the corner at 5 kHz. Twelve bits suit a span whose step stays below the floor; that has to be checked against the amplifier’s gain, as in practice 4.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A noisier amplifier"}</H3>
<Prose>In <code>world.py</code>, raise the amplifier’s noise from 2.4 to 6 µV r.m.s. and compare the floor in 300–2000 Hz at 10,000 samples per second with and without the filter, in tissue, for world 801. Predict first: more or less than section 4’s change?</Prose>
<details><summary>Hint</summary><Prose>The amplifier’s noise is flat to 20 kHz, so a larger share of it lies above half the rate than of the hash.</Prose></details>
<details><summary>Solution</summary><Prose>More. With 6 µV of amplifier noise world 801’s floor rose from 10.89 to 11.37 µV, by 4.4 %, against 1.1 % in the same world at 2.4 µV. The more of the floor is flat noise rather than hash, the more the filter matters, up to the doubling seen in salt water.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A corner that keeps 95 %"}</H3>
<Prose>At 10,000 samples per second, where must a third-order corner sit to keep 95 % of the trough of the spike of width 0.3? Use <code>spike_sampling.py</code>. What share of a component at 10 kHz minus that corner then gets through?</Prose>
<details><summary>Hint</summary><Prose>Search between a quarter of the rate and 0.5 of it with <code>filtered(0.3, 10000, corner)</code>, by halving the interval.</Prose></details>
<details><summary>Solution</summary><Prose>At 0.365 of the rate, 3.65 kHz. The component at 6.35 kHz, which folds onto the corner, passes 0.187 of its size, five times the 0.037 of a corner at a quarter of the rate. A corner chosen for one spike is a setting that follows the spike, and it has its own folding cost.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Shannon (1949), <em>Communication in the Presence of Noise</em>, Proceedings of the IRE 37, 10–21. Section II states and proves the sampling theorem in two pages, with the rebuilding pulse and the remark about band and time limits.</li>
<li>The quantization chapter of the MIT 6.441 Information Theory notes (2016), <a href="https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/">ocw.mit.edu</a>. Uniform quantization, the high-resolution condition and 6 dB per bit, with the step to rate-distortion theory, which <a href={rateDistortion}>Rate-Distortion Theory</a> continues.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>The datasheets, Shannon and the MIT notes were read on 27 December 2026, the three papers on 29 December 2026.</Prose>
<ul>
<li id="ref-intan">Intan Technologies, <a href="https://intantech.com/files/Intan_RHD2000_series_datasheet.pdf"><em>RHD2000 Series Digital Electrophysiology Interface Chips</em></a>, datasheet dated 11 December 2012, updated 8 December 2023. Read on the page images: a 16-bit converter, step 0.195 µV referred to the electrode, upper filter third-order Butterworth from 10 Hz to 20 kHz (page 6); input-referred noise 2.4 µV r.m.s. typical, conditions blank, varying by less than 15 % with bandwidth, and 32 amplifiers sampled up to 30,000 per second each (page 7); the filter gain table and “minimize aliasing” (page 24); ±5.0 mV linear input range at 3.3 V, electrode potentials within ±400 mV of chip ground, 1.05 million conversions per second for 35 channels at 30,000 each (page 27).</li>
<li id="ref-imec">imec, <a href="https://www.neuropixels.org/_files/ugd/328966_c5e4d31e8a974962b5eb8ec975408c9f.pdf"><em>Neuropixels 1.0</em></a> datasheet. Read on the page image (page 3): spike band 0.3–10 kHz sampled at 30 kHz, field band 0.5–500 Hz at 2.5 kHz, 10 bits, eight gains from 50 to 3000, input range printed as “±5 mVpp” with no gain stated, spike-band noise 5.9 µV r.m.s. typical.</li>
<li id="ref-shannon">Shannon (1949), <em>Communication in the Presence of Noise</em>, Proceedings of the IRE 37, 10–21, <a href="https://fab.cba.mit.edu/classes/S62.12/docs/Shannon_noise.pdf">scanned copy</a>. Read on the page images of a scanned copy: Theorem 1 and equations 6–7 (pages 11–12).</li>
<li id="ref-mit">MIT 6.441 Information Theory, lecture notes, chapter 23, section 23.1.1 (2016), <a href="https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/">ocw.mit.edu</a>. Read as text: mean-square error <M>{"V_{LSB}^2/12"}</M> under the high-rate condition, and 6.02 dB per bit.</li>
<li id="ref-jun">Jun, Steinmetz, Siegle et al. (2017), <em>Fully integrated silicon probes for high-density recording of neural activity</em>, Nature 551, 232–236, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5955206/">author manuscript on PMC</a>. Read 29 December 2026 (main text): 10-bit converters chosen “to minimize base area and power consumption”, and each channel split into a spike band (0.3–10 kHz, 30 kHz) and a field band (0.5–1000 Hz, 2.5 kHz), separately amplified and converted. The field band of this first paper differs from the later datasheet’s 0.5–500 Hz.</li>
<li id="ref-sukman">Sukman &amp; Stark (2022), <em>Cortical Pyramidal and Parvalbumin Cells Exhibit Distinct Spatiotemporal Extracellular Electric Potentials</em>, eNeuro 9(6), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9744183/">full text on PMC</a>. Read 29 December 2026, Table 1: freely moving mice, CA1 and neocortex, 411 pyramidal and 101 PV cells identified by optogenetic tagging or connectivity; trough-to-peak, median [interquartile range], pyramidal 0.77 [0.76–0.77] ms, PV 0.29 [0.25–0.35] ms; recordings filtered 1–5000 Hz and sampled at 20 kHz.</li>
<li id="ref-shin">Shin &amp; Moore (2019), <em>Persistent gamma spiking in SI nonsensory fast spiking cells predicts perceptual success</em>, Neuron 103, 1150–1164, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6763387/">full text on PMC</a>. Read 29 December 2026: mouse barrel cortex, tetrodes; units with a trough-to-peak of 0.4 ms or less classed as fast-spiking (a classification threshold, not a measured mean).</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say where a component above half the rate appears and why nothing in the numbers marks it; why the filter has to come before the converter whenever something can fold (in our tissue worlds leaving it out did no harm we could see in finding spikes, seen after the run), and how to read its gain at the frequency that folds onto its corner; how a spike’s trough-to-peak time sets a rate, with the filter’s corner and order stated; why interpolation, not a faster rate, recovers the sampled peak of one isolated spike, and why it cannot recover what the filter took (for finding spikes, 10,000 interpolated lost {d3(-diff(NAR, '10k interpolated').mean)} of the narrowest, 15,000 lost {d3(-diff(NAR, '15k').mean)} and 20,000 lost {d3(-diff(NAR, '20k').mean)}); what a converter’s step and span are, when the step’s error is <M>{"V_{LSB}/\\sqrt{12}"}</M> and when not; how noise lets averaging recover a response below one step; and why decimation needs a filter.</Prose>
<Prose>And which simple rule wins where. The width rule, one line fixed before the simulation for this module’s spike shape and filter, predicted which cells lose spikes when the rate drops ({d3(F.rule.met.mean)} lost where met, {d3(F.rule.unmet.mean)} where missed by more than a quarter); the 2× rule lost {d3(-diff(NAR, '12k').mean)} of the narrowest spikes; record-everything is safe and, in the module’s world, buys {d3(-diff(MOD, '10k').mean)} of the spikes over 10,000 per second at three times the data. The step-below-floor rule was enough wherever we tried it; the 6 dB-per-bit count describes no spike. {failed.length === 2 ? 'Two' : failed.length} of our thirteen lines failed: the 9-bit threshold fell less than we expected (its 15 % was set on a pilot with half as many nearby cells), and dropping samples added less than expected to the 100–300 Hz band.</Prose>
<Prose>Lessons that continue from here: <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a> for spectra of recordings; <a href={amplifiers}>Biopotential Amplifiers, Analog Front Ends and ADC Design</a> for the converter and the amplifier as circuits; <a href={noise}>Neural Recording Noise, Referencing, Grounding and Interference</a> for where interference comes from; <a href={telemetry}>Wireless Neural Telemetry, Power Budgets and Thermal Constraints</a> for the cost of every bit; and <a href={sorting}>Spike Sorting, Unit Quality, Drift and Ground-Truth Validation</a> for what a spike’s shape is used for once it is recorded.</Prose>
</section>
</div>,
};

export default lessonDefinition;
