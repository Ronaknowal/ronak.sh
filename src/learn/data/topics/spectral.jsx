import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { EdgeFigure, LobesFigure, MorletFigure, PipelineFigure, ShoeFigure, SpreadFigure, TaperFigure, TilesFigure, TrialsFigure, WelchFigure, WindowFigure } from '../../components/lesson-labs/spectral-reading-flow/SpxFiguresA.jsx';
import { AmbiguityFigure, BurstPowerFigure, ChangesFigure, CoherenceFigure, FieldSpreadFigure, DecisionFigure, EventFigure, FlankFigure, GeneratorFigure, LogLogFigure, MatchedFigure, PhaseFigure, PixelsFigure, PowerFigure, SpikeLeakFigure, SurrogateFigure } from '../../components/lesson-labs/spectral-reading-flow/SpxFiguresB.jsx';
import { BackgroundLab, CoherenceLab, ShakeLab, TriptychLab } from '../../components/lesson-labs/spectral-reading-flow/SpxLabs.jsx';
import { Table } from '../../components/lesson-labs/spectral-reading-flow/SpxShared.jsx';
import { results } from '../spectral-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/spectral/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'), fourier = topic('complex-numbers-fourier-laplace-transforms'),
  systems = topic('signals-and-systems-for-neuroengineering'), spikes = topic('spike-trains-local-field-potentials-neural-population-activity'),
  signalling = topic('neurons-synapses-neural-signaling'), audio = topic('audio-sampling-spectrograms-speech-data-pipelines'),
  oscillations = topic('neural-oscillations-attention-in-the-brain'), estimation = topic('state-estimation-and-system-identification-for-neural-dynamics'),
  information = topic('neural-information-measures-and-communication-metrics'), noise = topic('neural-recording-noise-referencing-grounding-and-interference'),
  multiple = topic('multiple-comparisons-bonferroni-holm-bonferroni-benjamini-hochberg-fdr'), testing = topic('hypothesis-testing-confidence-intervals'),
  circuits = topic('physical-units-and-circuit-foundations-for-neural-engineering'), intracranial = topic('intracranial-recording-ecog-depth-electrodes-and-high-density-probes'),
  eeg = topic('eeg-event-related-potentials-and-meg-measurement');

/* Every computed number is read from spectral-results.js and rounded once, here. */
const d1 = v => v.toFixed(1), d2 = v => v.toFixed(2), d3 = v => v.toFixed(3), d4 = v => v.toFixed(4);
const sg = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(d)}`);
const pc = (v, d = 0) => (100 * v).toFixed(d);
const iv = (x, d = 2) => `${sg(x.mean, d)} [${sg(x.low, d)}, ${sg(x.high, d)}]`;
const sh = (p, d = 2) => `${p.share.toFixed(d)} [${p.low.toFixed(d)}, ${p.high.toFixed(d)}]`;
const line = id => results.lines.find(l => l.line === id);
const passed = id => line(id).passed;
const failed = results.lines.filter(l => !l.passed).map(l => l.line);

const E1 = results.e1, S = E1.table.shallow, ST = E1.table.steep, TH = E1.theory;
const arm = (name, k = 'sd_db') => S[name][k].mean;
const E2 = results.e2, cell = key => E2.cells[key], pw = (key, k = 'share') => cell(key).power[k];
const gauss = q => cell(`gauss|${q}`), steady = q => cell(`steady|${q}`);
const E3 = results.e3, ch = (c, k) => E3.changes[c][k];
const X4 = results.extras, CO = X4.coherence, SPK = X4.spikes, FL = X4.filtered, PX = X4.pixels;
const ttp = SPK.ttp_ms;
const eventsGauss = [4, 1, 0.25].map(q => gauss(q).mean.events.mean);
const eventsBurst = q => cell(`bursts|2|${q}`).mean.events.mean;
const hgRatio = [Math.min(...SPK.hg_ratio_40), Math.max(...SPK.hg_ratio_40)];
const lowMoved = Math.max(...SPK.low_moved);
const minutes = Math.round(results.process_seconds / 60);
const rates = [1, 2, 4, 8, 16, 32];
const maxBand = Math.max(...rates.flatMap(R => [4, 1, 0.25].map(q => pw(`bursts|${R}|${q}`, 'band').share)));
const cv = key => { const m = cell(key).mean.band; return (m.high - m.low) / 2 / 1.9842 * 10 / m.mean; };
const cvRatio = cv('bursts|1|4') / cv('gauss|4');
const maxFwhm = Math.max(...rates.flatMap(R => [4, 1, 0.25].map(q => pw(`bursts|${R}|${q}`, 'fwhm').share)));
const burstKeys = rates.flatMap(R => [4, 1, 0.25].map(q => `bursts|${R}|${q}`));
const fwhmTop = pw(burstKeys.find(k => pw(k, 'fwhm').share === maxFwhm), 'fwhm');
/* Seen after the final runs: which way band power's flagged sessions went (make_results.py, from the saved runs). */
const BD = results.after.band_direction, bandTop = BD.cells[burstKeys.find(k => pw(k, 'band').share === maxBand)];
const share32 = q => pw(`bursts|32|${q}`);

const estimatorRows = [
  ['periodogram, rectangular', 'periodogram, rectangular window'], ['periodogram, Hann', 'periodogram, Hann window'], ['periodogram, Hann, 16 s', 'the same, record 4 × longer'],
  ['periodogram, Hann, padded 4x', 'the same, padded to 4 × the length'], ['Welch 2 s', 'Welch, 2 s segments'], ['Welch 1 s', 'Welch, 1 s segments'], ['Welch 0.5 s', 'Welch, 0.5 s segments'],
  ['multitaper NW 2', 'multitaper NW 2 (3 tapers)'], ['multitaper NW 3', 'multitaper NW 3 (5 tapers)'], ['multitaper NW 4', 'multitaper NW 4 (7 tapers)'], ['multitaper NW 6', 'multitaper NW 6 (11 tapers)'], ['multitaper NW 8', 'multitaper NW 8 (15 tapers)'],
  ['smoothed m 2', 'Hann periodogram, 5 bins averaged'], ['smoothed m 4', 'Hann periodogram, 9 bins averaged'], ['smoothed m 8', 'Hann periodogram, 17 bins averaged'],
].map(([k, name]) => [name, d2(S[k].sd_db.mean), sg(S[k].bias_2_100.mean), d2(S[k].two_peaks.mean)]);

const leakRows = [['periodogram, rectangular', 'periodogram, rectangular'], ['periodogram, Hann', 'periodogram, Hann'], ['Welch 1 s', 'Welch, 1 s segments'], ['multitaper NW 4', 'multitaper NW 4, all 7 tapers'], ['multitaper NW 4, low-bias', `multitaper NW 4, the ${E1.tapers_kept_low_bias} tapers concentrated at least 99 %`]]
  .map(([k, name]) => [name, sg(ST[k].error_200_400.mean), sg(E1.excess[k])]);

const burstRows = rates.map(R => [String(R), sh(pw(`bursts|${R}|4`)), sh(pw(`bursts|${R}|1`)), sh(pw(`bursts|${R}|0.25`)), d2(pw(`bursts|${R}|1`, 'events').share), d2(pw(`bursts|${R}|4`, 'band').share), d2(pw(`bursts|${R}|4`, 'fwhm').share)]);
const rhythmRows = [['Gaussian rhythm', gauss], ['steady rhythm', steady]].flatMap(([name, g]) => [4, 1, 0.25].map(q => [`${name}, ratio ${q}`, `${d4(g(q).mean.share.mean)} [${d4(g(q).mean.share.low)}, ${d4(g(q).mean.share.high)}]`, d4(g(q).sd_share), d3(g(q).mean.ratio.mean), d2(g(q).mean.events.mean), d2(g(q).mean.fwhm.mean)]));
const burstFwhm = d2(cell('bursts|2|4').mean.fwhm.mean);

const changeRows = [['band alpha 8-12', 'band power, 8–12 Hz'], ['relative alpha 8-12', 'relative power, 8–12 Hz'], ['relative gamma 30-45', 'relative power, 30–45 Hz'], ['flank alpha', 'flank rule, 8–12 Hz'], ['fit alpha', 'fitted line, 8–12 Hz']]
  .map(([k, name]) => [name, iv(ch('exponent 1.7', k)), iv(ch('offset +3 dB', k)), iv(ch('peak +3 dB', k)), iv(ch('exponent 1.7 and peak +3 dB', k))]);

const cohRows = Object.entries(CO.cases).map(([name, v]) => [name, d3(v.mean_abs_c), d4(v.mean_c2), d4(v.mean_abs_im), `${sg(v.mean_angle_deg, 1)}°`]);

const lessonDefinition = {
  title: 'Spectral and Time-Frequency Analysis of Neural Signals',
  readTime: '~80 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="spx-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Sampling, Aliasing and Quantization in Neural Recordings (sample rate, folding, the field band) and Complex Numbers, Fourier & Laplace Transforms (the discrete Fourier transform, leakage, windows and the density's units, section 8). The page also uses the field potential of Spike Trains, Local Field Potentials & Neural Population Activity and the filters of Signals and Systems for Neuroengineering, and says what it needs from each.">Learn to read a recording's spectrum and its time-frequency map without being fooled: what a single spectrum can and cannot settle, how Welch, multitaper and wavelet estimates trade time, frequency and noise, how to tell brief bursts from a sustained rhythm, how to separate a rhythm from the background it sits on, and how to read phase and coherence with their biases.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 11 and leave out the part marked “Deeper” after the answer.</Prose>

<Prose>In human MEG and mouse field recordings over the touch area of cortex, power at 15–29 Hz (beta) averaged over trials looks like a band that lasts the whole second before a touch. Shin and colleagues looked at the single trials and found something else: in almost all trials fewer than four brief events in that second, with mean durations of 167 ms (human detection task), 145 ms (mouse detection task) and 153 ms (human attention task), each 8.6, 10.6 and 8.9 Hz wide <Src id="shin">Shin et al. 2017</Src>. Averaged, such events are, in their words, “often misinterpreted as a sustained rhythm”. And spectra of human cortex fall with frequency as a power law over a wide range, with an exponent near 4 between 80 and 500 Hz (<Src id="miller">Miller et al. 2009</Src>, recordings from the brain surface), so a change in that background moves the power in every named band. Two questions follow for anyone who reads a spectrum. <strong>When a frequency band is bright, is there a sustained rhythm? And when a band’s power changes, did a rhythm change at all?</strong> Underneath both: which window and which estimator answer a stated question?</Prose>

<Prose>Every number on this page carries a mark. <strong>[source: …]</strong> is a number read in a paper or a manual, named there and linked to the technical references. <strong>[choice]</strong> is a setting we picked. <strong>[ours]</strong> is our own arithmetic or simulation. We measured no brain ourselves, and nothing here is a claim about a patient or a device.</Prose>

<Prose>The short answer, which the page earns. <strong>The average cannot tell brief bursts from a sustained rhythm, exactly:</strong> 20 Hz bursts at random times and the same burst shape driven by continuous noise have the same expected spectrum (Campbell’s rule from Signals and Systems for Neuroengineering), so peak width called bursty sessions bursty in at most {d2(maxFwhm)} of sessions in any cell ({sh(fwhmTop)} at its highest, near the 5 % a Gaussian rhythm gives), and band power, whose average is the same, flagged rare bursts only because one session’s band power scatters more, in both directions (up to {d2(maxBand)} of sessions; the line we wrote expecting at most .10 failed) [ours]. What differs is how the power is spread in time: a rhythm made of many small independent pieces spends 1/64 of its time above 6 times its median, bursts spend more, a steady rhythm less. Measured against copies of the same trials with scrambled phases, that share found bursts at one or two per second in {pc(Math.min(...[1, 2].flatMap(R => [4, 1].map(q => pw(`bursts|${R}|${q}`).share))))} % of sessions or more whenever the rhythm was at least as strong as the background; at 32 per second, when bursts overlap, it found them in {pc(Math.min(...[4, 1, 0.25].map(q => share32(q).share)))} to {pc(Math.max(...[4, 1, 0.25].map(q => share32(q).share)))} %: the share falls toward chance, but with the rhythm four times the background it stays above it ({sh(share32(4))}). The published event rule, counting peaks above 6 times the median, found {d2(Math.min(...eventsGauss))} to {d2(Math.max(...eventsGauss))} “events” per one-second trial in a rhythm that has no bursts at all [ours].</Prose>

<Prose><strong>A changed background reads as a changed rhythm.</strong> Flattening the background’s exponent from 2.0 to 1.7, with the alpha peak untouched, moved band power at 8–12 Hz by {sg(ch('exponent 1.7', 'band alpha 8-12').mean)} dB and <em>relative</em> power there by {sg(ch('exponent 1.7', 'relative alpha 8-12').mean)} dB. A plain <strong>flank rule</strong>, the peak band against a line through its neighbours, moved by {sg(ch('exponent 1.7', 'flank alpha').mean)} dB, as little as a fitted model of the background ({sg(ch('exponent 1.7', 'fit alpha').mean)} dB) [ours]. <strong>And one spectrum never settles:</strong> each frequency of a periodogram scatters by 5.57 dB however long the record. Averaging over segments (Welch), over tapers (multitaper) or over neighbouring frequencies buys a steadier estimate at the price of resolution; at the same steadiness multitaper kept two peaks 4 Hz apart visible in {pc(E1.matched.multitaper.mean)} % of records, Welch in {pc(E1.matched.Welch.mean)} %, a smoothed periodogram in {pc(E1.matched.smoothed.mean)} % [ours].</Prose>

<Prose>The simple rivals stand beside every conclusion: <strong>band power</strong> (the counted rule), <strong>relative band power</strong>, the <strong>peak-width rule</strong> (“bursts make wider peaks”), the <strong>event rule</strong>, the <strong>flank rule</strong>, <strong>recording longer</strong>, <strong>zero padding</strong>, the <strong>smoothed periodogram</strong>, the <strong>trial-shuffled level</strong> of coherence, its <strong>imaginary part</strong>, and, always on screen, the raw single trials. Where a simple rival wins or ties, the page says so.</Prose>

<H2>{"1. Bursts or a hum: the question on one electrode"}</H2>

<Prose>Start with the object. An electrode sits in cortex and records the field, the slow part of the voltage that summed synaptic currents make (Spike Trains, Local Field Potentials &amp; Neural Population Activity explains where it comes from). Here are five single trials of one second, and what happens when their power at 20 Hz is averaged over trials.</Prose>

<TrialsFigure />

<Prose>On the left, the electrode among the cells, drawn as a schematic, not to scale. On the right, each trial has one or two brief events, marked by an amber bar, each at a different moment. Below, their power averaged across trials: because power is never negative, the events pile up into a band that seems to last the whole second, although no single trial holds a rhythm for that long. Every tool on this page is judged by one question: can it tell the top of this drawing from the bottom?</Prose>

<H2>{"2. The runner’s shoe pod"}</H2>

<Prose>The same question in an everyday trace. A club runner clips a small motion sensor, the pod, to the laces of one shoe (top left in the drawing, the shoe seen from the side with its sole, foam midsole and upper); it stores the shoe’s up-and-down acceleration, in m/s², along the arrow, many times a second. The coach downloads a session and asks: did she hold her stride rate the whole time, or only in bursts?</Prose>

<ShoeFigure />

<Prose>Three sessions, top to bottom: a steady run; a run whose stride force waxes and wanes, on uneven ground; and interval sprints with walking between. Their spectra, at the bottom, can be the same, with the stride band at about 1.4 strides per second. The world has five more pieces, one for each section to come. The coach averages laps to steady a spectrum (section 5). She reads one stretch through several gentle weightings (section 5 again). The shoe also fidgets — kerbs, shuffles at a crossing — with more slow movement than fast: a background that is not a rhythm (section 8). Two pods on the two shoes of one runner agree perfectly at zero delay, although neither shoe drives the other (section 10). And a short reading window catches the start of a sprint but cannot tell two close stride rates apart, while a long window can and smears the start (section 6). Where the world stops: a field potential has no runner and no intended rate; many sources add and partly cancel. All numbers in the world are invented.</Prose>

<H2>{"3. From samples to µV² per hertz"}</H2>

<Prose>Complex Numbers, Fourier &amp; Laplace Transforms, section 8, derives every step of a density from a finite record; here is the path in one drawing, in the units of a field recording.</Prose>

<PipelineFigure />

<Prose>Read it top to bottom. The samples <M>{"x[\\ell]"}</M> in µV, taken <M>{"f_s"}</M> times a second as Sampling, Aliasing and Quantization in Neural Recordings describes, are multiplied by a window <M>{"w[\\ell]"}</M> (drawn blue: it is a choice). The discrete Fourier transform turns them into coefficients <M>{"X(f)"}</M>. Their squared size, divided by <M>{"f_s \\sum w^2"}</M>, is a density in µV² per hertz; doubling every frequency except 0 Hz and half the rate folds the negative frequencies onto the positive side:</Prose>

<Equation>{"\\begin{aligned}X_w(f) &= \\sum_{\\ell} w[\\ell]\\,x[\\ell]\\,e^{-i2\\pi f \\ell/f_s},\\\\ \\hat S_x(f) &= \\frac{c(f)\\,|X_w(f)|^2}{f_s \\sum_{\\ell} w[\\ell]^2}\\end{aligned}"}</Equation>

<Prose>Here <M>{"c(f)"}</M> is 2 between 0 Hz and half the rate <M>{"f_N"}</M>, and 1 at those two ends. The hat says it is an estimate of the true density <M>{"S_x(f)"}</M>. The side branch is for a single steady tone, where the meaningful number is its amplitude in µV: divide <M>{"|X|"}</M> by the sum of the weights, not of their squares, and double. The two denominators answer different questions, and a plotted “spectrum” without its scaling says neither.</Prose>

<WindowFigure />

<Prose>The window decides how a single tone spreads. On the left are the weights; on the right, the spread of one tone over neighbouring frequencies, in dB. The rectangular window (orange) has the narrowest centre and side lobes that fall slowly: power leaks far away. Hann (blue) has a wider centre and side lobes that fall fast. On a spectrum that falls steeply, leakage from the strong low frequencies can bury everything above them, as section 5 measures.</Prose>

<SpreadFigure />

<Prose>The top two rows answer a common question. Padding the record with zeros to four times its length (top) adds display points between the measured ones: the same transform drawn on a finer grid, nothing more measured. Recording four times longer (second row) gives four times as many measured points, each one fresh, and — the surprise of the next section — each as scattered as before.</Prose>

<H2>{"4. One spectrum does not settle"}</H2>

<Prose>Look at the bottom of the last drawing. For a stationary rhythm made of many small independent pieces, one bin’s coefficient over many records scatters as a round cloud in the complex plane (bottom left). Its squared size, the power, then follows an exponential distribution around the true density; on a log scale (bottom right), <M>{"10\\log_{10}(\\hat S_x/S_x)"}</M> has a mean of −2.51 dB and a standard deviation of 5.57 dB:</Prose>

<Equation>{"\\begin{aligned}\\text{mean} &= -\\gamma\\,\\tfrac{10}{\\ln 10} = -2.51\\ \\text{dB},\\\\ \\text{SD} &= \\tfrac{\\pi}{\\sqrt 6}\\,\\tfrac{10}{\\ln 10} = 5.57\\ \\text{dB}\\end{aligned}"}</Equation>

<Prose>Here γ is Euler’s constant, 0.5772. The bias is a property of the log scale: the power estimate itself is unbiased, but the average of its logarithm sits 2.51 dB low. Neither number depends on the record’s length. The conditions: a Gaussian, stationary signal, a frequency away from 0 Hz and half the rate (there the spread is larger), and a window narrow against how fast the density changes. In our simulated world, a periodogram scattered by {d2(arm('periodogram, Hann'))} dB with 4 s records and {d2(arm('periodogram, Hann, 16 s'))} dB with 16 s records, with mean errors of {sg(arm('periodogram, Hann', 'bias_2_100'))} and {sg(arm('periodogram, Hann, 16 s', 'bias_2_100'))} dB [ours]. <strong>Recording longer</strong> narrowed the bins and did nothing for their scatter; <strong>zero padding</strong> did nothing at all ({d2(arm('periodogram, Hann, padded 4x'))} dB). To steady a spectrum, something has to be averaged.</Prose>

<H2>{"5. Averaging three ways: segments, tapers, neighbours"}</H2>

<Prose>There are three common things to average, and each pays in resolution. The first is Welch’s method.</Prose>

<WelchFigure />

<Prose>The record (top) is cut into segments that overlap by half, each weighted by a Hann window (blue humps). Each segment gives its own scattered spectrum (grey); their average (amber) scatters less. The price is in the bottom-right label: a segment of length <M>{"\\Delta t"}</M> resolves only <M>{"1/\\Delta t"}</M> hertz, not <M>{"1/T_{rec}"}</M>. Averaging <M>{"N_{avg}"}</M> independent exponential estimates would shrink the log spread to <M>{"\\tfrac{10}{\\ln 10}\\sqrt{\\psi'(N_{avg})}"}</M>, with <M>{"\\psi'"}</M> the trigamma function: 2.73, 2.04, 1.70 and 1.14 dB for 3, 5, 7 and 15 of them, with biases −0.76, −0.45, −0.32 and −0.15 dB [ours, arithmetic]. Overlapping segments are not independent, so Welch gains a little less than its count suggests.</Prose>

<Prose>The second is multitaper. Instead of cutting the record, weight the whole record several times, each time differently.</Prose>

<TaperFigure />

<Prose>The top shows the first five Slepian tapers (discrete prolate spheroidal sequences) over one record. They are orthogonal: each picks out a different part of the record’s variation. Below, each taper’s spectral window: all five keep almost all their power inside a band of width <M>{"2W_{hb}"}</M>, the shaded box, where <M>{"W_{hb}"}</M> is the half-bandwidth in hertz. The key lists how much of each taper’s power stays inside. Software names the band by <M>{"NW = T_{rec}\\,W_{hb}"}</M>, and about <M>{"2NW-1"}</M> tapers fit. Their spectra are nearly independent estimates of the same band, so their average has <M>{"2(2NW-1)"}</M> degrees of freedom, and its resolution is <M>{"2W_{hb}"}</M> (<Src id="docs">nitime documentation</Src> for the degrees of freedom; <Src id="docs">SciPy documentation</Src> for NW). The condition: the true density is nearly flat across <M>{"2W_{hb}"}</M>; otherwise the estimate is the density smoothed over that band.</Prose>

<Prose>The third is the plainest: take one Hann periodogram and average each frequency with its neighbours, <M>{"m"}</M> on each side. That is the <strong>smoothed periodogram</strong>, our simple rival to the other two. The three at about the same spread look like this:</Prose>

<LobesFigure />

<Prose>Each curve is how the estimator spreads one frequency. At the same spread, the multitaper window (amber) is flattest across its band and falls most steeply at its edges; Welch with 1 s segments (blue dashes) is rounder; the smoothed periodogram (grey dots) has a flat top but soft shoulders. Two peaks 4 Hz apart (orange triangles) are told apart if the window lets the dip between them show.</Prose>

<Prose>Lab B shows what that means in a world whose true density is known: a background plus two narrow peaks at 18 and 22 Hz [choice]. Pick an estimator and watch eight records of the same world.</Prose>

<ShakeLab />

<Prose>With the plain periodogram the eight estimates scatter widely around the amber truth; with Welch at 0.5 s they hug a smooth curve that has merged the two peaks into one. Try the 16 s periodogram: a finer grid, the same scatter. Over five worlds of 200 records each:</Prose>

<Table caption="One 4 s record, many estimators, against the exact density (five worlds of 200 records of 4 s; the 16 s row: 30 records of 16 s per world, 150 in all; [ours])" headings={['estimator', 'spread at 50–70 Hz, dB', 'mean error 2–100 Hz, dB', 'two peaks seen (share)']} rows={estimatorRows} />

<MatchedFigure />

<Prose>Each family’s dial trades spread for resolution: move left (steadier) and the share of records in which the two peaks stay apart falls. At the same spread of 1.6 dB, read along the dashed line, multitaper kept the two peaks apart in {pc(E1.matched.multitaper.mean)} % of records, Welch in {pc(E1.matched.Welch.mean)} % (difference {iv(E1.matched_diff)}, five worlds, {passed('E1-c') ? 'settled' : 'not settled'}) [ours]. The smoothed periodogram reached {pc(E1.matched.smoothed.mean)} %: {passed('E1-d') ? 'as good as Welch' : `${E1.smoothed_diff.mean < 0 ? 'worse than' : 'better than'} Welch — the plan had expected a tie within .05, and that line, E1-d, failed`}. The multitaper spreads matched the χ² arithmetic ({passed('E1-b') ? 'within 10 % at NW 3 to 8' : 'not within 10 % everywhere'}): the tapers really are nearly independent.</Prose>

<Prose>Leakage needs a steep spectrum to show. On a second background, falling as 1/f⁴ above its knee — Miller and colleagues report an exponent near 4 at high frequencies <Src id="miller">Miller et al. 2009</Src>. On that background we measured each estimator’s error at 200–400 Hz, far from the strong low frequencies, and compared it with what its own log bias predicts [ours]:</Prose>

<Table caption="Steep background, error at 200–400 Hz in dB: measured, and above each estimator's own expected log error ([ours])" headings={['estimator', 'error against the truth', 'above its expected log error']} rows={leakRows} />

<Prose>The rectangular window read {sg(E1.excess['periodogram, rectangular'], 1)} dB above its expected error: power from the low frequencies leaking through its slow side lobes. Hann and Welch read what their log bias predicts. {E1.leak_printed ? <>Multitaper with all seven tapers read {sg(E1.excess['multitaper NW 4'], 1)} dB high, and keeping only the {E1.tapers_kept_low_bias} best-concentrated tapers brought that to {sg(E1.excess['multitaper NW 4, low-bias'], 1)} dB. Our explanation, not separately tested: Slepian tapers do not reach zero at the ends of the record, so their far side lobes fall at only 6 dB per octave, while this background falls at 12; the least concentrated tapers leak most. MNE’s multitaper, by default, keeps only tapers “with more than 90% spectral concentration” <Src id="docs">MNE documentation</Src>.</> : 'Multitaper showed no leakage beyond its expected error here.'}</Prose>

<H2>{"6. Windows that slide: spectrograms and wavelets"}</H2>

<Prose>Everything so far averages over the whole record, and so hides <em>when</em>. To see time, slide a short window along the record and take a spectrum at each position, as Audio Sampling, Spectrograms &amp; Speech Data Pipelines does for sound (its sections 5 to 7 build a spectrogram step by step). Each reading covers a patch of the time-frequency plane:</Prose>

<TilesFigure />

<Prose>A short window (left) gives tall thin tiles: sharp in time, blurred in frequency. A long window (middle) gives short wide tiles. Wavelets with a fixed number of cycles (right) change the tile with frequency: short in time at high frequencies, long at low ones. The tiles have about the same area in every panel, because no window can be narrow in both.</Prose>

<MorletFigure />

<Prose>The wavelet most used for field potentials is the Morlet wavelet: a carrier at frequency <M>{"f"}</M> under a Gaussian envelope (top). Its width is set by the number of cycles <M>{"n_{cyc}"}</M>:</Prose>

<Equation>{"\\begin{aligned}\\psi(t) &= e^{-t^2/2\\sigma_{wav}^2}\\,e^{i2\\pi f t},\\\\ \\sigma_{wav} &= \\frac{n_{cyc}}{2\\pi f},\\\\ \\mathrm{FWHM} &= 2\\sqrt{2\\ln 2}\\;\\sigma_{wav}\\end{aligned}"}</Equation>

<Prose>(<Src id="docs">MNE documentation of its morlet function</Src>.) At 20 Hz with 7 cycles, <M>{"\\sigma_{wav}"}</M> is 55.7 ms and the full width at half maximum 131 ms [ours, arithmetic]: a burst of 150 ms is about one wavelet long. The wavelet’s spectrum is a Gaussian of standard deviation <M>{"f/n_{cyc}"}</M>, 2.86 Hz here. For power, both widths shrink by √2 and their product is <M>{"1/(4\\pi)"}</M>, the smallest any window can reach. Slid along the trace (bottom), the wavelet gives one complex number at each moment: drawn as an arrow, its length is the amplitude and its angle the phase. The condition: the frequency is well above the wavelet’s own spread, so that the negative-frequency side does not matter.</Prose>

<EdgeFigure />

<Prose>At the ends of a record the wavelet hangs over samples that do not exist, and the longer the wavelet, the further in that reaches. Torrence and Compo call the region where edge effects matter the cone of influence and define it so that the power of an edge discontinuity drops by a factor of e⁻² outside it <Src id="torrence">Torrence &amp; Compo 1998</Src>. On every map on this page the edges are cut off or shaded grey.</Prose>

<H2>{"7. Does a bright band mean a sustained rhythm?"}</H2>

<Prose>Back to the question of section 1, now with the tools. The experiment needs rhythms with the same band power and different structure in time. Here is the generator.</Prose>

<GeneratorFigure />

<Prose>One burst shape (left): a 20 Hz carrier under a Gaussian envelope 150 ms wide [choice]. That width sits inside the 145–167 ms average durations Shin and colleagues report <Src id="shin">Shin et al. 2017</Src>. Drive A is a few impulses at random times, at <M>{"R_b"}</M> per second: each one starts a burst. Drive B is continuous noise of the same strength. Both drives pass through the same shape. Campbell’s rule, from Signals and Systems for Neuroengineering, gives the expected density of the result in both cases:</Prose>

<Equation>{"\\begin{aligned}\\text{bursts:}\\quad S_x(f) &= R_b\\,\\mathbb{E}[s^2]\\,|B(f)|^2,\\\\ \\text{noise drive:}\\quad S_x(f) &= \\sigma_{drive}^2\\,|B(f)|^2\\end{aligned}"}</Equation>

<Prose>with <M>{"B(f)"}</M> the shape’s transform. With equal drive strength the two are identical: no spectrum, however well estimated, can separate them. We call the result of drive B the <strong>Gaussian rhythm</strong>: always on, its size wandering. A third generator, the <strong>steady rhythm</strong>, has constant amplitude; it is matched to the other two in band power only, and its spectrum is a narrow line, not the bursts’ shape. Each rhythm sits on a background falling as 1/f², at a stated ratio of rhythm to background power in 15–29 Hz [choice].</Prose>

<PowerFigure />

<Prose>What differs is in time. These are the powers at 20 Hz over seven seconds, each divided by its own median, with a dashed line at 6 times the median. The steady rhythm (top) stays near its median. The Gaussian rhythm (middle) wanders and crosses the line now and then. The bursts (bottom) sit low and jump far above it. For any Gaussian rhythm, background included, the wavelet’s output at one frequency is a circular complex Gaussian number, so its power is exponential, and an exponential’s median is its mean times ln 2:</Prose>

<Equation>{"\\begin{aligned}P(\\text{power} > 6\\,\\mathrm{med}) &= e^{-6\\ln 2} = \\tfrac{1}{64},\\\\ \\text{mean}/\\mathrm{med} &= 1/\\ln 2 = 1.443\\end{aligned}"}</Equation>

<Prose>This <strong>1/64 law</strong> holds whatever the ratio of rhythm to background — but for the process’s true median. With the median taken from one session of 20 one-second trials, the share scatters: over 100 sessions of a Gaussian rhythm its standard deviation was {d4(gauss(4).sd_share)}, {d4(gauss(1).sd_share)} and {d4(gauss(0.25).sd_share)} at the three ratios, around a mean of {d4(gauss(4).mean.share.mean)}, {d4(gauss(1).mean.share.mean)} and {d4(gauss(0.25).mean.share.mean)} [ours]. One session is never read against 1/64 alone; it is read against a reference distribution.</Prose>

<EventFigure />

<Prose>The published <strong>event rule</strong> works on the whole time-frequency map. Divide each pixel by its frequency’s median, outline pixels above 6 times it, and mark local maxima among them as events (<Src id="shin">Shin et al. 2017</Src>, who report it captured about 20 % of beta-band local maxima in their data). Here it runs on a Gaussian rhythm, which contains no bursts — and marks events. That is no fault of the rule: a wandering rhythm does exceed 6 times its median now and then. It means an event count is informative only against the count the same rule gives on a burst-free rhythm with the same spectrum.</Prose>

<SurrogateFigure />

<Prose>Such a reference can be made from the data itself. Transform each trial, keep the amplitudes, draw fresh phases at random, and transform back: the copy has the trial’s spectrum and no bursts — it is a Gaussian rhythm. Compute the statistic on the session and on 19 copies; if the session’s value is above all 19, call it bursty at the 5 % level. In our finals we made the reference from 500 simulated Gaussian sessions per ratio [ours]; on 40 sessions we checked that phase-scrambled copies give a threshold within 15 % of it: the largest of 19 copies had a median of {d4(E2.surrogate.median_max)}, against the reference threshold {d4(E2.surrogate.reference)} ({pc(E2.surrogate.median_max / E2.surrogate.reference - 1)} % higher), and the two kinds of verdict agreed in {E2.surrogate.agree} of {E2.surrogate.n} sessions [ours].</Prose>

<Prose>Lab A puts the three views side by side — the raw trace, its spectrum, its time-frequency map — for one simulated 10-second trace. Change the burst duration from 100 ms to a steady rhythm: the band power and the spectrum hardly change, the map and the share above 6 times the median do. Then shorten the wavelet to 3 cycles and lengthen it to 15: with 3 cycles each burst becomes a tall bar, sharp in time but spread over many frequencies; with 15 cycles each blob is narrow in frequency and stretched in time, wider than the burst itself. The background buttons change how much of the map stands above the background, and the band-power reading with it.</Prose>

<TriptychLab />

<Prose>One trace of 10 seconds is a small sample, and the share in the readout scatters as the reference distribution above warns. The finals used sessions of 20 trials, 100 sessions per cell, rates of 1 to 32 bursts per second, and three ratios of rhythm to background: 4 (the rhythm four times the background in 15–29 Hz), 1 and 0.25 [choice].</Prose>

<BurstPowerFigure />

<Table caption="Share of bursty sessions called bursty at the 5 % level (100 sessions each; 95 % Wilson intervals; [ours])" headings={['bursts per second', 'share test, ratio 4', 'share test, ratio 1', 'share test, ratio 0.25', 'event rule, ratio 1', 'band power, ratio 4 (either side)', 'peak width, ratio 4 (either side)']} rows={burstRows} />

<Prose>At one or two bursts per second the share test found the bursts in at least {pc(Math.min(...[1, 2].flatMap(R => [4, 1].map(q => pw(`bursts|${R}|${q}`).share))))} % of sessions when the rhythm was at least as strong as the background; with the rhythm a quarter of the background it found them in {pc(pw('bursts|1|0.25').share)} % of sessions at one burst per second and {pc(pw('bursts|2|0.25').share)} % at two. As the rate rises the bursts overlap and the sum becomes a Gaussian rhythm by the central limit theorem: at 32 per second the share test called {pc(Math.min(...[4, 1, 0.25].map(q => pw(`bursts|32|${q}`).share)))} to {pc(Math.max(...[4, 1, 0.25].map(q => pw(`bursts|32|${q}`).share)))} % of sessions bursty ({passed('E2-d') ? 'line E2-d passed' : 'line E2-d failed'}): falling toward the 5 % a Gaussian rhythm gives, but at ratio 4 still above it, {sh(share32(4))}. The <strong>peak-width rule</strong> stayed near chance everywhere (at most {d2(maxFwhm)}; {sh(fwhmTop)} in that cell), as Campbell’s rule says it must. The <strong>counted rule</strong>, band power, did not quite: its average is the same, but with one burst per second a session holds about 20 bursts, and how many it happens to hold makes its band power scatter {d1(cvRatio)} times as much from session to session as a Gaussian rhythm’s at ratio 4 (seen after the finals). A test of one session’s band power against Gaussian sessions therefore flagged up to {d2(maxBand)} of sessions, in both directions — over all cells {BD.low} flagged sessions were too low and {BD.high} too high, {bandTop.low} and {bandTop.high} in the cell at {d2(maxBand)} (counts seen after the final runs) — and line E2-a, which expected at most .10 for both rules, failed. Band power still cannot say which way a session differs, and so cannot say “bursty”; a scatter over many sessions could, but that is a test of the distribution in time again, by another road. The event rule, read against the same reference, found bursts less often than the share test at every cell shown here. The three rhythms with no bursts, read the same way:</Prose>

<Table caption="Rhythms without bursts: 100 sessions per row ([ours])" headings={['rhythm and ratio', 'share above 6 × median, mean [95 % t]', 'its SD per session', 'mean ÷ median', 'events per 1 s trial', 'peak width, Hz']} rows={rhythmRows} />

<Prose>The Gaussian rhythm sat on the 1/64 law ({passed('E2-b') ? 'line E2-b passed' : 'line E2-b failed'}) and its mean ÷ median on 1.443; the steady rhythm sat below both, as a rhythm of constant size must. The event rule found {d2(Math.min(...eventsGauss))} to {d2(Math.max(...eventsGauss))} events per trial in the Gaussian rhythm, against {d2(eventsBurst(4))} in bursts at two per second and ratio 4: counted alone, these numbers say little. The steady rhythm’s peak is the narrowest (the line widened only by the one-second trial), the bursts’ is {burstFwhm} Hz wide at ratio 4 — and the Gaussian rhythm, with the bursts’ own spectrum, is just as wide, so peak width cannot separate the two that matter.</Prose>

<Prose>What an engineer does with this: before calling a band “bursty” or “sustained”, compute the share above 6 times the median (or the event count) and compare it with phase-scrambled copies of the same trials; say the burst rate and duration at which the answer would vanish; and never read burstiness from an averaged spectrogram or from band power.</Prose>

<H2>{"8. Rhythm or background?"}</H2>

<Prose>The second question of the opening. A spectrum on log-log axes is often close to a straight line plus bumps.</Prose>

<LogLogFigure />

<Prose>The straight line is the aperiodic part, written <M>{"S_x \\propto f^{-\\chi_{ap}}"}</M> with exponent <M>{"\\chi_{ap}"}</M> and an offset; the bump at 10 Hz is the alpha peak. The dashed orange curve has the same bump on a flatter line, exponent 1.7 instead of 2.0, turned about 20 Hz. Every band box below 20 Hz loses power, every band above gains it — although no rhythm changed. In numbers, a change of the exponent by <M>{"\\Delta\\chi_{ap}"}</M> changes the background at frequency <M>{"f"}</M> by <M>{"-10\\,\\Delta\\chi_{ap}\\log_{10}(f/f_{piv})"}</M> dB. Donoghue and colleagues make the general point: standard analyses “can conflate periodic parameters” with aperiodic ones <Src id="donoghue">Donoghue et al. 2020</Src>. Their simulations show four different changes behind one apparent drop of alpha power, drawn below in our own spectra. Each panel holds the same baseline (grey) and one change (salmon, dashed): <em>peak lower</em>, a weaker rhythm; <em>peak moved</em>, the same rhythm at 11.8 Hz, partly out of the band; <em>all lower</em>, the whole spectrum down by 1.5 dB; <em>line flatter</em>, the aperiodic exponent 1.5 instead of 2.0, turned about 20 Hz. In every panel the mean power in the grey 8–12 Hz box falls, by the amount printed under it [ours, arithmetic on the drawn spectra], and band power alone cannot say which change happened. They also note that band power is never zero, even where no rhythm is present: the aperiodic line alone fills the box <Src id="donoghue">Donoghue et al. 2020</Src>. Whether the exponent itself reflects the balance of excitation and inhibition is a hypothesis we do not test here.</Prose>

<AmbiguityFigure />

<FlankFigure />

<Prose>Two readings measure the peak above the background instead of the band’s total. The <strong>flank rule</strong> draws a straight line in log-log through the flanks, 5–7 and 13–15 Hz, and takes the average height of 8–12 Hz above it. The <strong>fitted line</strong> fits 2–45 Hz with 6–14 Hz left out and takes the largest height in 8–12 Hz above it [choice, both fixed before the runs]. Any change that is a straight line in log-log — an offset or a turn — cancels in both. A full published method, specparam (formerly FOOOF), fits the aperiodic part and Gaussian peaks together, with defaults such as a peak threshold of 2 standard deviations and peak widths between 0.5 and 12 Hz <Src id="docs">FOOOF documentation</Src>. Our fitted line is a reduced form of its first step [choice].</Prose>

<Prose>Lab C uses the exact spectrum, no noise. Move the exponent, the offset and the peak height, and watch the five readings.</Prose>

<BackgroundLab />

<Prose>Turn the exponent down to 1.6: band power at 8–12 Hz falls, relative power rises — opposite signs for one change — and the flank rule and the fitted line barely move. Raise the offset: band power follows, relative power and the two peak readings do not. Only the peak slider moves all of them. With noise, over five worlds of 50 sessions per condition:</Prose>

<ChangesFigure />

<Table caption="Change each reading reports, in dB, mean [95 % t over five worlds] ([ours])" headings={['reading', 'exponent 2.0 → 1.7', 'offset +3 dB', 'peak +3 dB at its centre', 'exponent 1.7 and peak +3 dB']} rows={changeRows} />

<Prose>Under the exponent change band power moved by {sg(ch('exponent 1.7', 'band alpha 8-12').mean)} dB, relative alpha by {sg(ch('exponent 1.7', 'relative alpha 8-12').mean)} and relative 30–45 Hz power by {sg(ch('exponent 1.7', 'relative gamma 30-45').mean)}: three “findings”, none of them a rhythm. The flank rule ({iv(ch('exponent 1.7', 'flank alpha'))}) and the fitted line ({iv(ch('exponent 1.7', 'fit alpha'))}) stayed near zero ({passed('E3-a') ? 'line E3-a passed' : 'line E3-a failed'}). Under a real 3 dB change of the peak the fitted line read {sg(ch('peak +3 dB', 'fit alpha').mean)} dB and the flank rule {sg(ch('peak +3 dB', 'flank alpha').mean)}: the flank rule averages over the whole band and under-reads the peak’s centre, but it is not fooled by the background, and it needs no fitting. For a wide peak, 3 Hz SD, the flank rule read {sg(E3.wide.flank.mean)} against the fit’s {sg(E3.wide.fit.mean)}: its flanks then sit inside the peak ({passed('E3-e') ? 'as expected beforehand' : 'less than expected beforehand'}). The engineer’s rule: no claim about a band before the background is taken out, at least by the flank rule.</Prose>

<H2>{"9. Spikes in the field band"}</H2>

<Prose>Spike Trains, Local Field Potentials &amp; Neural Population Activity left one question here: what spikes do to the high end of the field band. A spike is brief, so its spectrum is broad.</Prose>

<SpikeLeakFigure />

<Prose>Top left, a cell beside the electrode (a schematic). Its spike, in the shape of Neurons, Synapses &amp; Neural Signaling (copied unchanged, trough-to-peak {d3(ttp)} ms), has a spectrum that reaches kilohertz (top right). A low-pass filter at 300 Hz, which makes the field band, keeps the part to the left of the blue dashed line at 300 Hz, including a tail in 80–200 Hz. Below are field-band densities from our simulation: no firing (grey); five nearby cells each firing at 40 Hz (amber), a broad rise over the high frequencies with no peak; and a 50 Hz rhythm added with the cells at 10 Hz (orange dashes), a narrow peak. Over five worlds, 80–200 Hz power rose {d1(hgRatio[0])} to {d1(hgRatio[1])} times from no firing to 40 Hz, in proportion to the rate (R² at least {d3(Math.min(...SPK.r2))}), while 4–30 Hz moved by at most {d2(100 * lowMoved)} % [ours]. One line, E5-c, failed: we had asked that no point of the rise stand more than 1.5 times above a smooth curve fitted to it, and the largest point stood {d2(Math.max(...SPK.peaks))} times above. Seen after the finals: the largest departures sit at the low end of 60–250 Hz, where the field is many times larger than the spikes’ share and the difference of two estimated densities is mostly their scatter; the 50 Hz rhythm, by contrast, raised its band {d1(Math.min(...SPK.gamma))} to {d1(Math.max(...SPK.gamma))} times.</Prose>

<Prose>In two monkeys’ primary visual cortex, with static gratings of six sizes, Ray and Maunsell found the same distinction in real recordings: a gamma rhythm at 30–80 Hz appeared as a bump about 20 Hz wide that grew with the grating’s size, while power above about 100 Hz was broadband, “remained tightly correlated with spiking activity” and fell as the grating grew <Src id="ray">Ray &amp; Maunsell 2011</Src>. They also found that sites with almost no isolated spikes still showed the high-frequency change, and conclude it reflects a larger pool of nearby neurons, not only the cells one could isolate. A broad high-frequency rise is evidence about spiking, not about a rhythm.</Prose>

<H2>{"10. Phase, and coherence, cautiously"}</H2>

<Prose>A wavelet or a band-pass filter gives an amplitude and a phase at every moment. Before reading a phase, see what a filter does to noise.</Prose>

<PhaseFigure />

<Prose>White noise goes in (top). An 8–12 Hz band-pass filter (blue box) lets out a trace that looks like an alpha rhythm, with a smoothly wandering envelope (dashed) and a phase at every moment, drawn as the rotating arrow on the right. Nothing in the input was rhythmic. Its envelope follows the same law as the Gaussian rhythm of section 7: in a long simulated record of filtered pink noise, the share of time above 6 times the median power was {d4(FL.share)} and mean ÷ median {d3(FL.mean_over_median)} [ours]. A phase always exists after filtering; it means something only where there is a rhythm, which section 7’s test can check. For timing, the filter must not shift the phase: run it forward and backward, as Signals and Systems for Neuroengineering shows in its section 6.</Prose>

<CoherenceFigure />

<Prose>Coherence asks whether two channels keep a consistent phase relation across trials. For each trial, the cross-spectrum <M>{"X_{tr}Y_{tr}^{*}"}</M> at one frequency is an arrow (blue); the coherency <M>{"C"}</M> is their average, normalised by the power, and the coherence <M>{"|C|"}</M> is its length:</Prose>

<Equation>{"\\begin{aligned}C &= \\frac{\\sum_{tr} X_{tr} Y^{*}_{tr}}{\\sqrt{\\sum_{tr}|X_{tr}|^2\\,\\sum_{tr}|Y_{tr}|^2}},\\\\ \\mathbb{E}\\,|C|^2 &= 1/N_{tr}\\ \\text{(independent)}\\end{aligned}"}</Equation>

<Prose>Aligned arrows (first panel) give a long average. Random arrows mostly cancel (second) — but not completely: with five trials (third) the average is clearly longer than zero. That is the bias with few trials, and its size is exact for independent Gaussian signals. Bastos and Schoffelen list it first among the pitfalls, with field spread and common input <Src id="bastos">Bastos &amp; Schoffelen 2016</Src>. The fourth panel is field spread: one source seen by both electrodes at the same moment gives arrows along the real axis, at zero lag. The imaginary part of <M>{"C"}</M> ignores such arrows — and, as the same tutorial says, the price is “not being able to detect true interactions occurring at near zero-phase” <Src id="bastos">Bastos &amp; Schoffelen 2016</Src>. The next drawing shows field spread as it happens in tissue.</Prose>

<FieldSpreadFigure />

<Prose>A patch of pyramidal cells is active together (amber); their synaptic currents make one source, and its field spreads through the conducting tissue, drawn as nested dashed contours. Shank A stands near the patch, shank B farther off, and the reference lies on the surface far away. Underneath, the two recordings: the same wave, smaller at B because B sits on a weaker contour, peaking at the same moments (the dashed line). Their arrows in the fourth panel above point along the real axis for exactly this reason, and a coherence near 1 here says that two electrodes see one source, not that two sites talk. The shoe pods of section 2 agree at zero delay for the same kind of reason: one runner moves both. Lab D lets you make coherence out of nothing.</Prose>

<CoherenceLab />

<Prose>With no shared source and five trials, coherence near 0.4 is common; with 200 trials it shrinks towards zero. The <strong>trial-shuffled level</strong>, coherence after pairing each trial of one channel with a different trial of the other, tracks that bias without any formula. Add a shared source: coherence rises, and the imaginary part stays near zero. Our simulations, 2,000 sets per case, 20 trials each unless stated:</Prose>

<Table caption="Coherence at 20 Hz, one Hann taper, 1 s trials (2,000 sets per case; [ours])" headings={['case', 'mean |C|', 'mean |C|²', 'mean |Im C|', 'angle of the mean C']} rows={cohRows} />

<Prose>For independent signals the mean of <M>{"|C|^2"}</M> was {Object.entries(CO.independent).map(([n, v]) => `${d4(v.mean_c2)} with ${n} trials`).join(', ')}, on <M>{"1/N_{tr}"}</M> each time ({passed('E4-a') ? 'line E4-a passed' : 'line E4-a failed'}); shuffling the trials of a truly coupled pair gave {d4(CO.cases['coupled, trials shuffled'].mean_c2)}, the same level. One source in both electrodes gave a large coherence with a smaller imaginary part than independent signals ({d4(CO.cases['one source mixed into both (a = 0.5)'].mean_abs_im)} against {d4(CO.cases['independent, 20 trials'].mean_abs_im)}); a 5 ms lag at 20 Hz turned the arrows by about 36° and lifted the imaginary part to {d4(CO.cases['coupled with a 5 ms lag'].mean_abs_im)}; a true coupling at zero lag left it at {d4(CO.cases['coupled at zero lag'].mean_abs_im)}, below the independent level — missed [ours]. Two simple rules follow: print the trial-shuffled level beside every coherence, and treat zero-lag coherence as possibly one source seen twice. Whether a consistent phase relation means one region drives another, or both follow a third, is the subject of Neural Oscillations &amp; Attention in the Brain, which also treats phase-locking measures for spikes; a shared reference electrode is a cause of zero-lag coherence treated in Neural Recording Noise, Referencing, Grounding and Interference.</Prose>

<H2>{"11. The answer"}</H2>

<Prose>When a band is bright, is there a sustained rhythm, and when its power changes, did a rhythm change? The answer is a chain of decisions, drawn here and then given with its numbers.</Prose>

<DecisionFigure />

<Prose>First the question: a peak’s frequency, a burst’s timing, burstiness, coupling. Then what must be resolved: two rhythms how many hertz apart, events how many milliseconds long. That fixes the window (<M>{"1/\\Delta t"}</M> hertz of resolution), the multitaper half-bandwidth or the wavelet cycles, and the number of averages. Then a reference with the same spectrum or background: phase-scrambled copies for burstiness, the flank line for a peak, shuffled trials for coherence. Only then the claim, with its settings and the simple rival beside it.</Prose>

<Table caption="What each reading can and cannot tell, with the simple rival beside it (numbers from sections 4 to 10; [ours])" headings={['question', 'reading that works here', 'simple rival and how it did']} rows={[
  ['is the band bursty or sustained?', `share above 6 × median against Gaussian copies: found bursts at 1–2 per second in ${pc(Math.min(...[1, 2].flatMap(R => [4, 1].map(q => pw(`bursts|${R}|${q}`).share))))} % of sessions or more (ratio 1 or 4)`, `peak width: near chance (at most ${d2(maxFwhm)}); band power: same average, only more scatter (up to ${d2(maxBand)} flagged, either side); event count alone: ${d2(Math.min(...eventsGauss))}–${d2(Math.max(...eventsGauss))} events per trial with no bursts`],
  ['did the rhythm change, or the background?', `fitted line: ${sg(ch('exponent 1.7', 'fit alpha').mean)} dB under an exponent change, ${sg(ch('peak +3 dB', 'fit alpha').mean)} for a 3 dB peak`, `flank rule: ${sg(ch('exponent 1.7', 'flank alpha').mean)} and ${sg(ch('peak +3 dB', 'flank alpha').mean)} dB — as safe, less exact; band power ${sg(ch('exponent 1.7', 'band alpha 8-12').mean)}, relative ${sg(ch('exponent 1.7', 'relative alpha 8-12').mean)} dB under the exponent change`],
  ['how steady is one spectrum?', `average: multitaper kept close peaks apart in ${pc(E1.matched.multitaper.mean)} % at 1.6 dB spread`, `record longer, zero padding: still 5.57 dB; Welch ${pc(E1.matched.Welch.mean)} %, smoothed periodogram ${pc(E1.matched.smoothed.mean)} %`],
  ['is a broad 80–200 Hz rise a rhythm?', `it scales with firing (R² at least ${d3(Math.min(...SPK.r2))}); a rhythm raises a narrow band ${d1(Math.min(...SPK.gamma))}× or more (our smoothness line failed on estimation scatter)`, 'calling every high-band rise “gamma”: wrong for spikes'],
  ['are two channels coupled?', 'coherence against its trial-shuffled level; imaginary part for zero-lag mixing', `raw coherence: mean |C|² ${d3(CO.independent['5'].mean_c2)} with 5 independent trials; imaginary part: misses true zero-lag coupling`],
]} />

<Prose>What cannot be read from a spectrum at all: whether power came from bursts or a wandering rhythm (only time can say), whether a bump is a rhythm or a background feature (only the background’s line can say), and whether coherent channels are wired together (only an experiment can say).</Prose>

<H2>{"12. Deeper: many pixels, many tests"}</H2>

<Prose className="spx-deeper">A time-frequency comparison between two conditions tests every pixel. The reminder is in Multiple Comparisons (Bonferroni, Holm-Bonferroni, Benjamini-Hochberg FDR); the idea added here is clusters.</Prose>

<PixelsFigure />

<Prose>A map with no effect at all (top) still shows filled pixels past the 5 % level, and because neighbouring pixels are correlated they come in blobs. In 200 simulated data sets with no effect, each of {PX.n_pix.toLocaleString('en-US')} pixels, {d3(PX.share_pixels)} of pixels passed the 5 % level, and {pc(PX.any_pixel)} % of data sets had at least one such pixel [ours]. Bonferroni’s correction made a false call in {sh(PX.bonferroni, 3)} of data sets; a cluster test — sum the statistic in each blob, compare the largest with the largest found after shuffling the condition labels 500 times — in {sh(PX.cluster, 3)} ({passed('E7-c') ? 'line E7-c passed' : 'line E7-c failed'}). A cluster test controls the chance of any false call, but, as the MNE tutorial warns, once a cluster is significant “no further inference on the cluster (e.g., peak location) can be made” <Src id="docs">MNE documentation</Src>: it does not say where in the blob the effect is.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with Python, NumPy and SciPy. <code>world.py</code> holds the estimators, the wavelet and every simulated world; <code>spikeshape.py</code> is the spike shape of Neurons, Synapses &amp; Neural Signaling, copied unchanged and checked; <code>estimators.py</code> is section 5, <code>bursts.py</code> section 7, <code>aperiodic.py</code> section 8, <code>extras.py</code> sections 9 and 10 and the Deeper part; <code>judge.py</code> reads every saved run and judges the lines written down before the finals. The <a href={files + 'README.md'}>README</a> lists every file and command, and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from.</Prose>

<Program file="world.py" />
<Program file="spikeshape.py" />
<Program file="estimators.py" />
<Program file="bursts.py" />
<Program file="aperiodic.py" />
<Program file="extras.py" />
<Program file="judge.py" />

<Prose>The finals took about {minutes} minutes of processor time. Of {results.lines.length} lines, {results.lines.length - failed.length} passed{failed.length ? `; ${failed.join(', ')} failed, as the sections say` : ''}.</Prose>
<Program file="finals.txt" language="text" />

<Prose>The library route is short. <code>scipy.signal.periodogram</code>, <code>welch</code> and <code>windows.dpss</code> give the same densities as the scratch functions; <code>spectrogram</code> is the sliding-window route; <code>coherence</code> averages Welch segments of one record rather than trials. MNE’s multitaper and Morlet functions do the same for many channels at once; they are not installed here, so they are named, not run.</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<H3>{"What the first plan got wrong"}</H3>

<Prose>The first design printed two biases of the χ² arithmetic in its second decimal wrongly (−0.72 and −0.43 dB for 3 and 5 averages; they are −0.76 and −0.45) and read one session’s share against 1/64 directly; both were corrected before the finals, and the share is now always read against a reference distribution. A timing run on a seed that is not among the finals showed two lines worded too loosely, and they were made precise before any final seed was opened: the padding line now says “spread within 2 %”, and the zero-lag line says the imaginary part is “not above” the independent level, because a strong coupling makes it fall below. The plan expected the smoothed periodogram to tie Welch at the same spread; {passed('E1-d') ? 'it did' : 'it did not, and the page says so'}.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>The first six need paper and a calculator; the last two need the programs. Every answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two stride rates"}</H3>
<Prose>The coach wants to tell a runner’s 1.40 from 1.45 strides per second within one session. About how long must the record be, at least? And in a 300 s session, how many Slepian tapers fit a half-bandwidth of 0.025 Hz?</Prose>
<details><summary>Hint</summary><Prose>Resolution is about one over the record length. For tapers use <M>{"NW = T_{rec}\\,W_{hb}"}</M> and the count <M>{"2NW-1"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The rates differ by 0.05 per second, so the record must be at least 1 ÷ 0.05 = 20 s (longer in practice, since a window widens the peak). NW = 300 × 0.025 = 7.5, so 2 × 7.5 − 1 = 14 tapers.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Amplitude or density"}</H3>
<Prose>A 2 s record taken 1,000 times a second is weighted by a periodic Hann window. At the 10 Hz bin the transform’s size is 3,000 µV. If a steady tone sits exactly there, what is its amplitude? If the record were noise instead, what would the one-sided density be at that bin? Which of the two numbers means something, and what would you need to know to say?</Prose>
<details><summary>Hint</summary><Prose>For a periodic Hann window of N points, the sum of the weights is N/2 and the sum of their squares 3N/8.</Prose></details>
<details><summary>Solution</summary><Prose>N = 2,000, so Σw = 1,000 and Σw² = 750. Amplitude: 2 × 3,000 ÷ 1,000 = 6 µV. Density: 2 × 3,000² ÷ (1,000 × 750) = 24 µV²/Hz. Which is meaningful depends on what is there: for a tone, the amplitude (its density grows with the record length); for noise, the density (its “amplitude” grows with the square root of the length). One bin of one record cannot say which; a second, longer record, or several records, can. And one noise density from one record scatters by 5.57 dB.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A burst hidden in noise"}</H3>
<Prose>Make one session with <code>world.burst_trial</code>: 20 trials of bursts at 3 per second, ratio 0.5, from <code>numpy.random.default_rng(3)</code>, and draw the copies from the same generator afterwards. Compute its time-frequency power with 3-cycle and with 12-cycle wavelets (change <code>NCYC</code> in a copy of the program), report the settings and each wavelet’s time and frequency width at 20 Hz, and decide whether the session is bursty with the share above 6 times the median against 19 phase-scrambled copies.</Prose>
<details><summary>Hint</summary><Prose>Use <code>world.morlet_bank</code> with your cycles, <code>world.session_measures</code> for the statistic and <code>world.surrogate</code> for the copies. The widths come from <M>{"\\sigma_{wav} = n_{cyc}/(2\\pi f)"}</M> and a spectral SD of <M>{"f/n_{cyc}"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>At 20 Hz, 3 cycles give an envelope SD of 23.9 ms (FWHM 56 ms) and a spectral SD of 6.67 Hz; 12 cycles give 95.5 ms (FWHM 225 ms) and 1.67 Hz. With this seed (trials drawn first, then the copies from the same generator) the share above 6 times the median was 0.0228 with 3 cycles against a largest copy of 0.0283 — not shown bursty — and 0.0585 with 12 cycles against 0.0308 — bursty at the 5 % level. A likely reason, not tested: the short wavelet spreads each burst over the whole 15–29 Hz band, where the background competes, while the long one gathers a 150 ms burst’s power into a narrow band. The report names both settings and both verdicts; the averaged spectrum alone would not have decided anything.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Alpha fell, gamma rose"}</H3>
<Prose>A study reports that after a drug, alpha power fell and 30–45 Hz power rose, and its spectra look flatter. Which two numbers would you compute first, and what result would show that no rhythm changed?</Prose>
<details><summary>Hint</summary><Prose>Section 8 has a reading that cancels any straight-line change in log-log.</Prose></details>
<details><summary>Solution</summary><Prose>The aperiodic exponent (the slope of a line fitted in log-log away from the peak) before and after, and the alpha peak above that line (the flank rule or a fitted line). If the exponent fell and the peak above the line stayed the same within its interval, the band changes are the background turning, not a rhythm changing: band power below the pivot falls and above it rises with no change of any peak.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Coherence from eight trials"}</H3>
<Prose>A paper reports a coherence of 0.35 at 20 Hz between two electrodes, from 8 trials. Compare it with what independent signals give, and say what you would add before believing it.</Prose>
<details><summary>Hint</summary><Prose>The expected squared coherence of independent signals is <M>{"1/N_{tr}"}</M>; compare squared with squared.</Prose></details>
<details><summary>Solution</summary><Prose>For independent signals the expected <M>{"|C|^2"}</M> is 1/8 = 0.125, so a typical |C| is about 0.35 (the square root, roughly): the reported value is what nothing at all gives. Add the trial-shuffled level, more trials (with 100 trials the independent level of |C|² is 0.01), the phase of C (zero lag suggests one source seen twice) and the reference scheme.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Cycles for a fixed width"}</H3>
<Prose>You want wavelets with a temporal FWHM of 200 ms at 6 Hz and at 60 Hz. How many cycles does each need, and what is each one’s spectral SD? Which could tell 58 from 62 Hz?</Prose>
<details><summary>Hint</summary><Prose><M>{"\\mathrm{FWHM} = 2\\sqrt{2\\ln 2}\\,\\sigma_{wav}"}</M> and <M>{"\\sigma_{wav} = n_{cyc}/(2\\pi f)"}</M>.</Prose></details>
<details><summary>Solution</summary><Prose>The envelope SD is 0.2 ÷ 2.355 = 84.9 ms. At 6 Hz that takes 2π × 6 × 0.0849 = 3.2 cycles; at 60 Hz, 32 cycles. Both have the same spectral SD, 1 ÷ (2π × 0.0849) = 1.87 Hz, since the width in time is the same. At 60 Hz, 58 and 62 Hz are about two SDs apart: separable, but only just; the 6 Hz wavelet is irrelevant there.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. More tapers"}</H3>
<Prose>Using the functions of <code>world.py</code> and <code>estimators.py</code>, draw 100 records of 8 s (twice the length used on this page) from the shallow world with seed 43, and run only multitaper with NW 5, 10 and 16. Predict first how the spread and the two-peak share change, then measure them.</Prose>
<details><summary>Hint</summary><Prose>The spread should follow the χ² arithmetic for 2NW − 1 tapers; resolution is <M>{"2NW/T_{rec}"}</M> hertz.</Prose></details>
<details><summary>Solution</summary><Prose>NW 5, 10 and 16 give 9, 19 and 31 tapers, so the predicted spreads are 1.49, 1.01 and 0.79 dB. Measured with seed 43: 1.48, 1.01 and 0.80 dB, and two-peak shares 1.00, 0.96 and 0.15. The resolution <M>{"2NW/T_{rec}"}</M> is 1.25, 2.5 and 4 Hz on an 8 s record: at NW 16 the band is as wide as the 4 Hz gap, and the two peaks merge in most records.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. A large map"}</H3>
<Prose>A comparison tests a time-frequency map of 40 × 250 pixels at the 5 % level each. How many false pixels do you expect with no effect? Why is the chance of at least one not 1 − 0.95 to the power 10,000? What does a cluster test tell you, and what not?</Prose>
<details><summary>Hint</summary><Prose>The formula assumes independent pixels.</Prose></details>
<details><summary>Solution</summary><Prose>0.05 × 10,000 = 500 false pixels on average. The formula assumes independent tests; neighbouring pixels are correlated, so false pixels come in blobs and the chance of at least one is high but below that formula’s near-certainty. A cluster test controls the chance of any false cluster at 5 %; it says that the data contain an effect somewhere in a significant cluster, not where its peak is or how far it extends.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Torrence and Compo (1998), <em>A Practical Guide to Wavelet Analysis</em>, Bulletin of the American Meteorological Society 79, 61–78, <a href="https://paos.colorado.edu/research/wavelets/">paos.colorado.edu</a>. Wavelet power, the cone of influence and significance against a red-noise background, worked on climate series: the same steps as section 6 on another signal.</li>
<li>Bastos and Schoffelen (2016), <em>A Tutorial Review of Functional Connectivity Analysis Methods and Their Interpretational Pitfalls</em>, Frontiers in Systems Neuroscience 9, 175. Coherence, its biases, field spread, common reference and common input, with simulations; read it with section 10.</li>
<li>The FOOOF (specparam) documentation, <a href="https://fooof-tools.github.io/fooof/">fooof-tools.github.io</a>: the full method behind section 8’s fitted line, with tutorials on its settings.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; the full text of Donoghue et al. read on 29 December 2026.</Prose>
<ul>
<li id="ref-shin">Shin, Law, Tsutsui, Moore and Jones (2017), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5683757/"><em>The rate of transient beta frequency events predicts behavior across tasks and species</em></a>, eLife 6, e29086; full text read through Europe PMC (PMC5683757), first part of the text. Read as text: events as local maxima of 15–29 Hz power above 6 times the median, capturing about 20 % of local maxima; mean durations 167, 145 and 153 ms and spans 8.6, 10.6 and 8.9 Hz (human detection, mouse detection, human attention); fewer than four events per prestimulus second in almost all trials; MEG at 600 Hz, mouse field potentials resampled to 1000 Hz; a 7-cycle Morlet wavelet in the caption of figure 1.</li>
<li id="ref-ray">Ray and Maunsell (2011), <a href="https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1000610"><em>Different origins of gamma rhythm and high-gamma activity in macaque visual cortex</em></a>, PLoS Biology 9, e1000610. Read as text: two rhesus macaques, primary visual cortex, a 96-electrode array, static gratings of six sizes; gamma 30–80 Hz as a band-limited bump about 20 Hz wide; high-gamma broadband and correlated with spiking; spike-locked broadband power above about 100 Hz.</li>
<li id="ref-miller">Miller, Sorensen, Ojemann and den Nijs (2009), <a href="https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1000609"><em>Power-law scaling in the brain surface electric potential</em></a>, PLoS Computational Biology 5, e1000609. Read as text: an exponent near 4 between 80 and 500 Hz in human recordings from the brain surface.</li>
<li id="ref-bastos">Bastos and Schoffelen (2016), <a href="https://www.frontiersin.org/articles/10.3389/fnsys.2015.00175/full"><em>A Tutorial Review of Functional Connectivity Analysis Methods and Their Interpretational Pitfalls</em></a>, Frontiers in Systems Neuroscience 9, 175. Read as text: coherence and coherency, sample-size bias, field spread at zero lag, the imaginary part and its price, common reference, common input.</li>
<li id="ref-donoghue">Donoghue and colleagues (2020), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8106550/"><em>Parameterizing neural power spectra into periodic and aperiodic components</em></a>, Nature Neuroscience 23, 1655–1665; author manuscript read at PMC. The abstract (standard approaches can conflate periodic and aperiodic parameters), the simulations of Fig. 1 (one apparent drop in alpha power from a lower peak, a shifted centre frequency, a broadband shift or a changed exponent; band power above zero with no rhythm), and the aperiodic model, power proportional to 1/f raised to the exponent.</li>
<li id="ref-torrence">Torrence and Compo (1998), <a href="https://paos.colorado.edu/research/wavelets/"><em>A Practical Guide to Wavelet Analysis</em></a>, Bulletin of the American Meteorological Society 79, 61–78. Read as text extracted from the authors’ PDF, page 67: the cone of influence and its e⁻² definition.</li>
<li id="ref-docs">MNE documentation: <code>mne.time_frequency.morlet</code> (sigma equal to <code>n_cycles</code> ÷ 2πf, and the FWHM), <code>psd_array_multitaper</code> (“more than 90% spectral concentration”), and the background statistics tutorial (cluster tests and their limits), <a href="https://mne.tools/stable/">mne.tools</a>. SciPy documentation: <code>welch</code>, <code>windows.dpss</code>, <a href="https://docs.scipy.org/doc/scipy/">docs.scipy.org</a>. nitime documentation, multitaper example (twice as many degrees of freedom as tapers), <a href="https://nipy.org/nitime/">nipy.org</a>. FOOOF documentation (default settings, the knee form), <a href="https://fooof-tools.github.io/fooof/">fooof-tools.github.io</a>.</li>
<li>Not read (not in PMC; subscription only): Cohen, M. X. (2019), on parameterising Morlet wavelets by their full width at half maximum. It would have checked the FWHM convention of section 6, which is taken from the MNE documentation.</li>
<li>Not read (Europe PMC served an error): Prerau and colleagues (2017), a tutorial on multitaper spectral analysis of sleep recordings. Nothing on the page rests on it; it would have given a second account of section 5’s taper trade-offs.</li>
<li>Not read (the page only redirected): the FieldTrip tutorial on cluster-based permutation tests. Section 12 rests on the MNE tutorial instead.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now take a recording from samples to a density in µV² per hertz with its scaling stated; say why one periodogram scatters by 5.57 dB however long the record, and why padding adds nothing; choose between Welch, multitaper and a smoothed periodogram by the resolution and steadiness a question needs (at the same spread, multitaper kept close peaks apart most often here, and the smoothed periodogram {passed('E1-d') ? 'matched Welch' : 'fell behind Welch'}); pick wavelet cycles for a burst’s duration and keep away from the edges; test burstiness against phase-scrambled copies instead of reading it from band power, peak width or an event count alone — and say at which burst rate the question stops having an answer; separate a peak from its background before claiming a band changed (the flank rule is as safe as a fitted model and less exact); read a broad high-frequency rise as spiking; and read coherence against its trial-shuffled level and its imaginary part.</Prose>
<Prose>Lessons that continue from here: <a href={oscillations}>Neural Oscillations &amp; Attention in the Brain</a> for what makes a rhythm and how phase and coupling claims are tested; <a href={estimation}>State Estimation and System Identification for Neural Dynamics</a> for model-based (autoregressive) spectra; <a href={information}>Neural Information Measures and Communication Metrics</a> for what a signal carries; <a href={noise}>Neural Recording Noise, Referencing, Grounding and Interference</a> (planned) for where shared references and line noise come from; <a href={eeg}>EEG, Event-Related Potentials and MEG Measurement</a> (planned) for the field at the scalp; and <a href={intracranial}>Intracranial Recording: ECoG, Depth Electrodes and High-Density Probes</a> (planned) for the electrodes behind these signals. Earlier: <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a>, <a href={fourier}>Complex Numbers, Fourier &amp; Laplace Transforms</a>, <a href={systems}>Signals and Systems for Neuroengineering</a>, <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a>, <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a>, <a href={audio}>Audio Sampling, Spectrograms &amp; Speech Data Pipelines</a>, <a href={multiple}>Multiple Comparisons</a> (planned), <a href={testing}>Hypothesis Testing &amp; Confidence Intervals</a> and <a href={circuits}>Physical Units and Circuit Foundations for Neural Engineering</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
