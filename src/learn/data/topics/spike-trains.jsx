import { Prose, H2, H3 } from '../../components/content';
import { Math as M, MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CartFigure, CVLV_TIMES as CVLV, CvLvFigure, cvLv, ElectrodeFigure, ExperimentFigure, FanoFigure, FieldGeometryFigure, FieldModelFigure, FinalsFigure, KernelFigure, LAG, MatrixFigure, PairsFigure, RampFigure, RasterPsthFigure, TimescaleFigure, TraceToCountFigure, TrainKindsFigure, WidthsFigure } from '../../components/lesson-labs/spiketrains-reading-flow/StrFigures.jsx';
import { FieldLab, PoissonLab, TrainsLab } from '../../components/lesson-labs/spiketrains-reading-flow/StrLabs.jsx';
import { Table } from '../../components/lesson-labs/spiketrains-reading-flow/StrShared.jsx';
import { ProbeRowsFigure } from '../../components/lesson-labs/spiketrains-reading-flow/StrSetupFigures.jsx';
import { results } from '../spike-trains-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/spike-trains/';
const Program = ({ file, language = 'python' }) => <RemoteCodeBlock source={files + file} filename={file} language={language} />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <a href={`#ref-${id}`}>{children}</a>;
const signalling = topic('neurons-synapses-neural-signaling'), sampling = topic('sampling-aliasing-and-quantization-in-neural-recordings'),
  systems = topic('signals-and-systems-for-neuroengineering'),
  design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), stochastic = topic('stochastic-processes-markov-chains-brownian-motion-poisson'),
  probability = topic('probability-distributions-bayes-theorem'), coding = topic('neural-population-coding-tuning-curves'),
  states = topic('internally-generated-states-neural-correlates-of-behavior'), manifolds = topic('dimensionality-reduction-manifold-analysis-for-neural-data'),
  oscillations = topic('neural-oscillations-attention-in-the-brain'), spectral = topic('spectral-and-time-frequency-analysis-of-neural-signals'),
  encoding = topic('neural-encoding-models-glms-point-processes-and-receptive-fields'), eeg = topic('eeg-event-related-potentials-and-meg-measurement'),
  hh = topic('hodgkin-huxley-leaky-integrate-and-fire-models'), calcium = topic('calcium-imaging-pipelines-motion-segmentation-neuropil-and-deconvolution'),
  intracranial = topic('intracranial-recording-ecog-depth-electrodes-and-high-density-probes'), sorting = topic('spike-sorting-unit-quality-drift-and-ground-truth-validation'),
  intervals = topic('hypothesis-testing-confidence-intervals');

/* Every computed number is read from spike-trains-results.js and rounded once, here. */
const neg = t => t.replace('-', '−'), d1 = v => neg(v.toFixed(1)), d2 = v => neg(v.toFixed(2)), d3 = v => neg(v.toFixed(3));
const sg = (v, d = 3) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(d)}`);
const iv = (x, d = 3) => `${sg(x.mean, d)} [${sg(x.low, d)}, ${sg(x.high, d)}]`;
const pct = v => { const r = Math.round(100 * v); return `${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r)} %`; };

const F = results.finals, K = F.kernel, B = F.bins, S = F.settings, FD = results.field, ST = results.stats, POP = results.population;
const k = (kind, n) => K[`${kind}|${n}`], b = (kind, n) => B[`${kind}|${n}`];
const med = (cell, arm) => d2(cell[arm].median);
const failed = F.lines.filter(l => !l.passed).map(l => l.line).concat(FD.lines.L8 ? [] : ['L8']);
const KINDS = ['poisson', 'dead', 'regular', 'bursty', 'gain'];
const KN = { poisson: 'Poisson', dead: 'dead time 2 ms', regular: 'regular (shape 4)', bursty: 'bursty (shape 0.5)', gain: 'gain per trial (CV 0.3)' };
const NS = [5, 20, 80];
const flats = KINDS.flatMap(kd => NS.map(n => b(kd, n).flat.median)), minFlat = Math.min(...flats), maxFlat = Math.max(...flats);
const hand80 = KINDS.map(kd => k(kd, 80).hand_fixed.median), hand5 = KINDS.map(kd => k(kd, 5).hand_fixed.median);
const scaledBest = KINDS.every(kd => NS.every(n => k(kd, n).hand_scaled.median <= k(kd, n).cross_trial.median + 0.005 && k(kd, n).hand_scaled.median <= k(kd, n).poisson_cost.median + 0.005));
const scaledExcess = KINDS.flatMap(kd => NS.map(n => ({ kd, n, e: k(kd, n).hand_scaled.median - Math.min(k(kd, n).cross_trial.median, k(kd, n).poisson_cost.median) }))).reduce((a, c) => (c.e > a.e ? c : a));
const lineWord = l => `line ${l.slice(1)}`, andList = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const crossWorst = Math.max(...KINDS.flatMap(kd => NS.map(n => k(kd, n).cross_trial.median)));
const scaledW = n => S.k.scaled_c_ms * (n / 20) ** (-S.k.scaled_e);
const BF = F.brute, UB = F.unbiased;
const bfGap = Math.max(Math.abs(BF.printed_poisson - BF.program_poisson) / Math.abs(BF.printed_poisson), Math.abs(BF.printed_cross - BF.program_cross) / Math.abs(BF.printed_cross));

const kernelRows = KINDS.flatMap(kd => NS.map(n => { const c = k(kd, n); return [`${KN[kd]}, ${n} trials`, med(c, 'poisson_cost'), med(c, 'cross_trial'), med(c, 'hand_fixed'), med(c, 'hand_scaled'), iv(c.diff_P_minus_X), `${c.pick_P} / ${c.pick_X} / ${c.pick_O}`]; }));
const binRows = KINDS.flatMap(kd => NS.map(n => { const c = b(kd, n); return [`${KN[kd]}, ${n} trials`, med(c, 'poisson_cost'), med(c, 'cross_trial'), med(c, 'hand_fixed'), med(c, 'hand_tuned'), d2(c.flat.median), iv(c.diff_P_minus_X)]; }));
const ubRows = ['regular', 'bursty', 'poisson'].flatMap(kd => [10, 20, 40].map(s => { const u = UB[`${kd}|${s}`]; return [`${KN[kd]}, σ = ${s} ms`, `${d1(u.error[0])} ± ${d1(u.error[1])}`, `${d1(u.poisson_cost[0])} ± ${d1(u.poisson_cost[1])}`, `${d1(u.cross_trial[0])} ± ${d1(u.cross_trial[1])}`]; }));
const statRows = KINDS.map(kd => { const L = ST.long[kd], E = ST.exact[kd], W = ST.windows_ms; return [KN[kd], E.cv === null ? '—' : d3(E.cv), d3(L.cv), E.lv === null ? '—' : d3(E.lv), d3(L.lv), d2(L.ff[W.indexOf(10)]), d2(L.ff[W.indexOf(1000)])]; });
const fieldRows = ['A', 'B', 'C'].map(s => { const x = FD.scenarios[s]; return [{ A: 'A: excitation doubled', B: `B: excitation doubled, inhibition × ${FD.f_inh}`, C: 'C: threshold lowered, input unchanged' }[s], pct(x.field), pct(x.weighted), `${d1(x.rate_pre)} → ${d1(x.rate_mid)} (${pct(x.rate)})`, sg(x.corr, 2)]; });
const A_ = FD.scenarios.A, B_ = FD.scenarios.B, C_ = FD.scenarios.C;

const lessonDefinition = {
  title: 'Spike Trains, Local Field Potentials & Neural Population Activity',
  readTime: '~75 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="str-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neurons, Synapses & Neural Signaling (what a spike is and what an electrode sees), Sampling, Aliasing and Quantization in Neural Recordings (how a voltage becomes numbers), and the Poisson process of Stochastic Processes (Markov Chains, Brownian Motion, Poisson). The page uses one sum over pairs of spikes and explains every symbol where it first appears.">Learn what the recorded signals are as data: a spike train as a list of times, a firing rate as an estimate with a width you choose, the Poisson train as a reference and the ways real trains depart from it, the field potential as summed slow currents rather than a smoothed rate, and population activity as a cells-by-bins table.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 9 and leave out the paragraph of section 6 marked “Deeper”.</Prose>

<Prose>You have the spike times of one cell on 20 repeats of a stimulus, and a slow trace from the same electrode. A colleague’s figure shows the cell’s “firing rate” as a smooth curve with two bumps, and its caption says the slow trace “reflects local activity”. How much of that curve is the cell, and how much is the width somebody chose for it? And what does the slow trace actually add up?</Prose>

<Prose>Every number on this page carries a mark. <strong>[source]</strong> is a number read in a document, named where it is used and linked to its entry in the technical references at the end. <strong>[choice]</strong> is a number we picked. <strong>[ours]</strong> is our own arithmetic or simulation. We recorded nothing ourselves, and nothing here is a claim about a patient or a device.</Prose>

<Prose>The short answer, which the page earns section by section. A spike train is a list of times; a rate is an <em>estimate</em> made from it, and the estimate has a width that somebody chose. Too narrow and the curve shows bumps that are chance; too wide and it flattens bumps that are real. The width can be chosen from the spikes themselves, and how depends on an assumption. The published bin-size method assumes the train is Poisson, which is a statement about pairs of spikes <em>within one trial</em>; using only pairs of spikes from <em>different</em> trials needs no such assumption. In our simulation the two choices agreed on Poisson trains, on trains with a dead time and on trains whose overall rate changes from trial to trial. On regular trains the Poisson-based choice smoothed too much (with 5 trials its error was {med(k('regular', 5), 'poisson_cost')} times the best possible, against {med(k('regular', 5), 'cross_trial')} for the cross-trial choice), and on bursty trains too little ({med(k('bursty', 5), 'poisson_cost')} against {med(k('bursty', 5), 'cross_trial')}). We had expected the two to agree with 80 trials, as the published authors argue; <strong>they did not</strong> ({med(k('regular', 80), 'poisson_cost')} against {med(k('regular', 80), 'cross_trial')} on regular trains) [ours].</Prose>

<Prose>The simple rivals matter here. The <strong>flat line</strong>, one number for the whole trial, had {d2(minFlat)} to {d2(maxFlat)} times the best error, so there is structure to find. A <strong>fixed round width</strong> of 20 ms was close to the best at 20 and 80 trials in our worlds and paid at 5. And a <strong>width set by a one-line rule</strong> fitted on two earlier simulated worlds, {d1(S.k.scaled_c_ms)} ms × (trials ÷ 20)<sup>−{S.k.scaled_e}</sup>, {scaledBest ? 'came within 0.005 of the better data-driven choice in every case we ran' : 'was close to the better data-driven choice in most cases'}. We saw that only after the finals, it was not one of the eight results we had fixed beforehand, and it is untested on a rate that changes on another timescale: when earlier recordings resemble the new one, they may already know the width. The slow trace, the <strong>field potential</strong>, is another measurement altogether: summed slow synaptic currents of many cells, near and far, so it reports input to a place more than the output of the cells there.</Prose>

<H2>{"1. A list of times"}</H2>

<Prose>Start away from the brain. A coffee cart stands by a bus stop outside an office block.</Prose>

<CartFigure />

<Prose>Every sale prints a time on the <strong>till roll</strong> (the amber ticks), and nothing else: not who bought, not what. The owner wants to know how busy the cart is through the morning, and everything this page does with spikes, the owner can do with that strip of paper. The blue mat at the bottom, a <strong>pavement sensor</strong>, feels every walker who passes, buyer or not; it returns in section 7.</Prose>

<Prose>In tissue, an electrode sits among cells. Here is what it is near, drawn schematically; only the distances written on it are meant as sizes.</Prose>

<ElectrodeFigure />

<Prose>Two kinds of current flow past the tip. The cell marked <em>fires</em>, 30 µm away, makes a brief, strong current at its body, about a millisecond long (amber); only cells close to the tip make it large there, which is why the electrode hears a few cells’ spikes and not thousands. How close was measured in rat hippocampus by recording the same cells from inside and from outside at once: spikes larger than 60 µV came from cells within about 50 µm of the tip, and beyond about 140 µm no spike could be told from noise, a cylinder that holds about 1,100 neurons, of which about 120 to 140 lie within 50 µm [source: <Src id="henze">Henze et al. 2000</Src>] (<a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> builds on the same numbers). The <em>input axon</em> (blue) ends on dendrites at synapses, the filled dots. At each one, current flows <em>in</em> and leaves the cell further along, <em>out</em>: a loop that lasts milliseconds, even in the cell marked <em>silent</em>, which does not fire at all. The dashed line from the <em>far group</em> stands for such loops from aligned cells some distance away. These slow loops, from many cells at once, add up to the second signal on the same wire; the label at the bottom gives how far it reaches in published estimates, “from a few hundred micrometers to several millimeters” [source: <Src id="leski">Łęski and colleagues 2013</Src>, quoting experimental estimates in cortex]. Section 7 comes back to it. First, the spikes.</Prose>

<TraceToCountFigure />

<Prose>Read the strips from the top. Strip 1 is the one wide-band voltage the electrode writes. Strip 2 is the same voltage filtered to the spike band; a detector marks each place where it crosses the dashed threshold (the detector of Neurons, Synapses &amp; Neural Signaling: 6 times the median absolute deviation scaled to a standard deviation). Strip 3 keeps of each detection only its <strong>time</strong>. Strip 4 counts the times in bins of width <M>{"\\Delta t"}</M>, here 20 ms, giving a count <M>{"K"}</M> per bin. Strip 5 is the field band of the same electrode, a separate signal. How fast to sample each band is in <a href={sampling}>Sampling, Aliasing and Quantization in Neural Recordings</a>.</Prose>

<Prose>From here on <strong>the spike times are taken as given</strong>. Deciding which detections belong to which cell is spike sorting, the subject of <a href={sorting}>Spike Sorting, Unit Quality, Drift and Ground-Truth Validation</a>; whether a sorted unit is clean can be checked by counting short intervals against chance, as Neurons, Synapses &amp; Neural Signaling shows. Event times can also come from calcium imaging, where they are inferred from fluorescence (<a href={calcium}>Calcium Imaging Pipelines</a>); the statistics below apply to them with that inference added. One cell’s spikes on one trial are a <strong>spike train</strong>: a list of times, in milliseconds.</Prose>

<H2>{"2. Three things called a rate"}</H2>

<Prose>“How busy?” has three answers on the till roll: sales per hour on one morning; the average number sold between 8:05 and 8:10 over forty weekday mornings; and the number sold by all the carts on the street between 8:05 and 8:10 on one morning. Neuroscience uses the same three. A standard textbook defines a rate as a spike count divided by a window on one trial, as a spike density averaged over repetitions of the same stimulus, and as population activity averaged over many cells [source: <Src id="gerstner">Gerstner and colleagues</Src>, <em>Neuronal Dynamics</em>, section 7.2]. The second one, the <strong>peri-stimulus time histogram</strong> (PSTH), is the colleague’s two-bump curve. Here it is, built step by step from 20 simulated trials.</Prose>

<RasterPsthFigure />

<Prose>Step 1 is the <strong>raster</strong>: each row is one trial, aligned so that the stimulus, the arrow, comes at 0 ms. Follow the outlined bin, 200 to 300 ms, down the page. Step 2 counts its ticks over all trials; the bold number is that count. Step 3 divides by the number of trials <M>{"N_{tr}"}</M> and the bin width <M>{"\\Delta t"}</M> (in seconds here), which gives spikes per second, hertz (Hz); the two lines under the drawing do it for the outlined bin:</Prose>

<Equation>{"\\hat R(\\text{bin}) = \\frac{K_{\\text{bin}}}{N_{tr}\\,\\Delta t}."}</Equation>

<Prose>The hat says it is an estimate of the true rate <M>{"R(t)"}</M>, which only a simulation knows (the dashed line). The textbook adds the condition: the trials must be independent samples of one and the same process [source: <Src id="gerstner">Gerstner and colleagues</Src>, section 7.2]. That condition returns in section 6. All three rates need a window, and the window is a choice.</Prose>

<H2>{"3. Windows: bins and kernels"}</H2>

<Prose>Instead of bars, each spike can be replaced by a small bump and the bumps added. A Gaussian bump of standard deviation <M>{"\\sigma_{ker}"}</M> in milliseconds (the <strong>kernel</strong>, <M>{"\\operatorname{ker}_\\sigma"}</M>) gives a smooth curve; this is convolution, as in <a href={systems}>Signals and Systems for Neuroengineering</a>, with the spike train as input.</Prose>

<KernelFigure />

<Prose>In part 1 each tick carries its own faint bump, and the bold line is their sum: where ticks crowd, bumps pile up. Part 2 shows a cost that matters to a device. After the rate steps from 10 to 60 Hz at 100 ms (dashed), the centred Gaussian (blue, dotted) starts to rise <em>before</em> the step, because it uses spikes on both sides of each moment: it uses the future, which a device running online does not have. The causal exponential (amber), which looks only backwards, has no such problem but lags: the dot marks where it reaches half way, after <M>{"\\tau_{ker}\\ln 2"}</M>, {d1(LAG.tau * Math.LN2)} ms for <M>{"\\tau_{ker}"}</M> = {LAG.tau} ms, and its mean delay is <M>{"\\tau_{ker}"}</M> itself [ours, exact]. The causal and two-sided filters of Signals and Systems behave the same way.</Prose>

<Prose>Now the width. The same 20 trials, smoothed three ways:</Prose>

<WidthsFigure />

<Prose>At 5 ms the curve jitters with every spike; at 80 ms the fast bump is flattened; each panel’s title gives its error as a multiple of the best width’s. The error, the squared difference between estimate and true rate added over the trial, has two parts. Within a bin of width <M>{"\\Delta t"}</M> the count of <M>{"N_{tr}"}</M> trials scatters around its mean, and for a Poisson count its variance equals its mean, so the noise part of the bar’s height is <M>{"\\bar R/(N_{tr}\\Delta t)"}</M>, where <M>{"\\bar R"}</M> is the rate averaged over the bin [source: <Src id="ss2006">Shimazaki and Shinomoto 2006</Src>, their equation 12]. The other part is how much the true rate wiggles inside the bin, which grows with the width. Narrow windows pay noise, wide windows pay lost detail, and more trials shrink the noise, so the best width shrinks as trials are added. Try it, with the spike times fixed:</Prose>

<TrainsLab />

<Prose>The lab’s “best width” reads the true rate, which no experimenter has; it is a limit, not a method. The two other picks in the readout come from the spikes alone, and section 6 explains them. Before that we need the reference train they disagree about.</Prose>

<H2>{"4. Poisson: the reference train"}</H2>

<Prose>The simplest model of a spike train has no memory: in every short moment (an instant, written <M>{"dt"}</M> here as in Stochastic Processes; not a simulation step) a spike comes with probability <M>{"R\\,dt"}</M>, whatever happened before. That is the Poisson process of <a href={stochastic}>Stochastic Processes (Markov Chains, Brownian Motion, Poisson)</a>, which also shows how a changing rate is handled by stretching time (operational time); we use exactly that to simulate. Two of its properties are the yardsticks of this section. The count in a window is Poisson-distributed, so its variance equals its mean (<a href={probability}>Probability Distributions &amp; Bayes’ Theorem</a>); and the intervals between successive spikes, the <strong>ISI</strong>s, are exponential, so their standard deviation equals their mean. The first row of the next drawing is such a train.</Prose>

<Prose>That gives two numbers to measure on any train. The <strong>Fano factor</strong> of the count in windows of width <M>{"\\Delta t"}</M>, <M>{"\\text{FF}(\\Delta t)"}</M>, is its variance over repeats divided by its mean; “for a Poisson process, the Fano factor is exactly one” [source: <Src id="gerstner">Gerstner and colleagues</Src>, section 7.2]. The <strong>coefficient of variation</strong> of the ISIs, CV, is their standard deviation divided by their mean, 1 for Poisson [source: <Src id="gerstner">Gerstner and colleagues</Src>, section 7.3]. The same textbook warns against the opposite inference: “once we have measured a PSTH, we can always find an inhomogeneous Poisson process which reproduces the PSTH”, but that “does not imply that neuronal firing is Poisson-like” [source: <Src id="gerstner">Gerstner and colleagues</Src>, section 7.2]. A rate curve says nothing about the train’s memory. Real cells have one.</Prose>

<H2>{"5. Four ways a train is not Poisson"}</H2>

<Prose>Each of the four has a counterpart at the cart. We simulate each at the same mean rate, 20 spikes per second, so that only the pattern differs.</Prose>

<TrainKindsFigure />

<Prose>Each row names a kind and its cart counterpart, shows example spikes over 600 ms, and on the right the shape of its interval histogram with its CV and LV (defined below), from long recordings.</Prose>

<Prose><strong>(a) A dead time.</strong> After each spike a cell cannot fire for a moment (2 ms in Neurons, Synapses &amp; Neural Signaling [choice]), the grey shading after each tick; one barista cannot serve two customers at once. If the cell fires at random once the dead time <M>{"t_{dead}"}</M> is over, the ISI is <M>{"t_{dead}"}</M> plus an exponential wait, and <M>{"\\text{CV} = 1 - t_{dead}\\,R"}</M> [source: <Src id="gerstner">Gerstner and colleagues</Src>, equation 7.17, with the mean interval written as <M>{"1/R"}</M>]: {d3(ST.exact.dead.cv)} at 20 Hz. A small departure.</Prose>

<Prose><strong>(b) Regular firing.</strong> With a long queue, sales come almost evenly. We give the ISIs a gamma distribution of shape 4: CV = 1/√4 = 0.5 [ours, exact], and the histogram has a hump instead of a peak at zero.</Prose>

<Prose><strong>(c) Bursts.</strong> A bus unloads a group, and sales come in clumps. Gamma shape 0.5 gives CV = 1/√0.5 = {d3(ST.exact.bursty.cv)} [ours, exact], with many very short intervals and a long tail.</Prose>

<Prose><strong>(d) A gain that changes from trial to trial.</strong> On rainy mornings everything is slower; a cell’s overall excitability can differ from one repeat to the next (where such shared state signals come from is <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a>). The two rows are two trials of one kind, one busy and one quiet. Within a trial the train is Poisson, so the intervals look nearly Poisson, but the count varies more: with a gain of mean 1 and coefficient of variation <M>{"\\text{CV}_g"}</M>, <M>{"\\text{FF} = 1 + E[K]\\,\\text{CV}_g^2"}</M>, which is {d2(ST.exact.gain.ff_1s)} for 20 spikes expected in 1 s and <M>{"\\text{CV}_g"}</M> = 0.3 [ours, exact]. When the same gain multiplies every cell on a trial, the cells also become correlated; <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> calls this mist.</Prose>

<Prose>How the Fano factor behaves depends on the window, and the pattern is worth learning:</Prose>

<FanoFigure />

<Prose>Read it from the left. In a short window every train sits near 1: at most one spike fits, with probability about <M>{"R\\,\\Delta t"}</M>, so variance and mean are nearly equal. To the right, a train whose intervals are independent of each other (a renewal train) approaches <M>{"\\text{CV}^2"}</M> [ours, derived from the renewal central limit]: the regular train falls towards its dotted limit, CV² = 0.25, and the bursty one climbs towards its limit, 2. The trial gain is the odd one out: flat until windows of about 100 ms, then rising, because the gain lasts the whole second. So the Fano factor without its window means little.</Prose>

<Table caption="Five kinds of train at 20 Hz, one recording of 4,000 s each: exact values from the formulas above and simulated values [ours]" headings={['kind', 'CV exact', 'CV simulated', 'LV exact', 'LV simulated', 'FF, Δt = 10 ms', 'FF, Δt = 1 s']} rows={statRows} />

<Prose>The <strong>local variation</strong> LV in that table compares each interval only with the next one, <M>{"\\text{LV} = \\frac{3}{n-1}\\sum_{i=1}^{n-1}\\big(\\tfrac{I_i - I_{i+1}}{I_i + I_{i+1}}\\big)^2"}</M> for <M>{"n"}</M> intervals <M>{"I_i"}</M> in a row [source: Shinomoto, Shima and Tanji 2003, as cited for this formula by the <Src id="docs">Elephant documentation</Src>]. It is 1 for Poisson and <M>{"3/(2a+1)"}</M> for gamma intervals of shape <M>{"a"}</M> ({d3(ST.exact.regular.lv)} and {d3(ST.exact.bursty.lv)}) [ours, exact]. Its use is the trap in the next lab. A Poisson cell whose rate rises and falls slowly has short intervals in its busy stretches and long ones in its quiet stretches, so the CV of all its intervals together comes out above 1: it looks bursty without a single burst. A study of over 1,000 neurons in 15 areas of awake monkeys writes that CV “is sensitive to firing rate fluctuations” and that local measures are “still somewhat dependent” on them [source: <Src id="shinomoto">Shinomoto and colleagues 2009</Src>]. The drawing shows why, on a short hand-placed train.</Prose>

<CvLvFigure />

<Prose>Part 1 is one train whose rate (dashed) rises and falls slowly: quiet, busy, quiet. Under the ticks each segment is one interval, short in the busy stretch and long in the quiet ones. Part 2 is what CV does: it puts every interval on one line of lengths, the short busy ones (filled dots) at the left and the long quiet ones (hollow squares) at the right, and measures their spread. The slow change itself has widened the spread, so CV comes out at {d2(cvLv(CVLV).cv)}, above 1, though no stretch contains a burst. Part 3 is what LV does: it takes each interval with the next one, here the bright pair, {cvLv(CVLV).I[5]} and {cvLv(CVLV).I[6]} ms, and scores only their difference relative to their sum, {d2(((cvLv(CVLV).I[5] - cvLv(CVLV).I[6]) / (cvLv(CVLV).I[5] + cvLv(CVLV).I[6])) ** 2)}. Two neighbours almost always share a stretch, so a change slower than a few intervals hardly enters; over all pairs of this short train LV is {d2(cvLv(CVLV).lv)}. Twenty-one intervals are far too few to measure either number well; the lab below uses thousands. Change the depth of a slow rate change and watch CV and LV:</Prose>

<PoissonLab />

<Prose>Is any of this real? The same 2009 study reports that spiking patterns “are regular in motor areas, random in the visual areas, and bursty in the prefrontal area” [source: <Src id="shinomoto">Shinomoto and colleagues 2009</Src>, 1,307 neurons from eight laboratories]. Another study of four areas of parietal cortex concludes that “Poisson-like randomness is not a universal feature of neocortex” [source: <Src id="maimon">Maimon and Assad 2009</Src>, abstract; we read no numbers from it]. Real cells sit on both sides of Poisson. Does that change the curve we draw?</Prose>

<H2>{"6. Choosing the width from the data"}</H2>

<Prose>The lab’s best width needed the true rate. Shimazaki and Shinomoto turned the error of section 3 into a quantity that can be computed from the spikes alone. Their recipe for bars: count the spikes <M>{"k_i"}</M> of all trials in each bin, take their mean <M>{"\\bar k"}</M> and variance <M>{"v"}</M> over the bins, compute <M>{"C(\\Delta t) = (2\\bar k - v)/(N_{tr}\\Delta t)^2"}</M>, and choose the width that makes it smallest [source: <Src id="ss2006">Shimazaki and Shinomoto 2006</Src>, their Table 1]. The derivation uses the Poisson property at one point: “Due to the assumed Poisson nature of the point process, the number of spikes k counted in each bin obeys a Poisson distribution: the variance of k is equal to the mean” [source: <Src id="ss2006">Shimazaki and Shinomoto 2006</Src>, section 2.1]. What does that assumption amount to? It is easiest to see for the kernel, written as a sum over pairs of spikes.</Prose>

<PairsFigure />

<Prose>Each panel shows three trials as rows of ticks. Two spikes closer than a kernel’s reach are joined: amber arches join two spikes of the <em>same</em> trial, blue lines join spikes of <em>different</em> trials. In the regular train the amber arches are few, because its spikes keep their distance; in the bursty train they are many. Now the arithmetic. The error of a kernel estimate <M>{"\\hat R"}</M> over the scored window is <M>{"\\int(\\hat R - R)^2 = \\int \\hat R^2 - 2\\int \\hat R R + \\int R^2"}</M>. The last term does not depend on the width. The first is known. The middle one needs the true rate, but it can be estimated with the blue pairs: for a spike <M>{"s'"}</M> of one trial and a spike <M>{"s"}</M> of a different trial, the expected kernel value <M>{"E[\\operatorname{ker}_\\sigma(t_{s'} - t_s)]"}</M> involves only each trial’s mean rate, because the two trials are independent. That gives the <strong>cross-trial cost</strong>,</Prose>

<Equation>{"\\begin{aligned}C_{\\times}(\\sigma) = {}&\\int \\hat R^2\\,dt\\\\ &- \\frac{2}{N_{tr}(N_{tr}-1)} \\sum_{\\substack{(s',\\,s)\\ \\text{ordered},\\\\ \\text{different trials}}} \\operatorname{ker}_\\sigma(t_{s'} - t_s),\\end{aligned}"}</Equation>

<Prose>where the sum runs over <strong>ordered</strong> pairs: the spike <M>{"s'"}</M> inside the scored window, <M>{"s"}</M> anywhere, in another trial; a pair with both spikes in the window is counted twice, once in each order. It estimates the error minus <M>{"\\int R^2"}</M> without bias for any kind of train, as long as the trials are independent and alike. It is our derivation, following least-squares cross-validation with the trial as the held-out unit. The <strong>Poisson-based cost</strong> for a kernel, which we first wrote from the same logic as the published bin method, is the kernel cost that Shimazaki and Shinomoto themselves published, their equation 10, derived under the same Poisson assumption [source: <Src id="ss2010">Shimazaki and Shinomoto 2010</Src>, equation 10]. It keeps the amber pairs too, every ordered pair except a spike with itself, and divides by <M>{"N_{tr}^2"}</M>:</Prose>

<Equation>{"\\begin{aligned}C_{P}(\\sigma) = {}&\\int \\hat R^2\\,dt\\\\ &- \\frac{2}{N_{tr}^2} \\sum_{(s',\\,s),\\ s \\ne s'} \\operatorname{ker}_\\sigma(t_{s'} - t_s).\\end{aligned}"}</Equation>

<Prose>The one difference is the amber pairs. Counting them as if they came from two trials is exactly the Poisson assumption: a train with no memory has as many close pairs inside a trial as across trials. A regular train has too few, so the Poisson-based cost sees less fine structure than there is and smooths too much; a bursty train has too many, so the cost mistakes bursts for rate and smooths too little. For bars the same holds with “same bin” in place of the kernel, and the Poisson-based bar cost equals the published recipe up to a constant.</Prose>

<Prose>We checked the printed formulas, not only the program: on one set of five regular trains, the formulas evaluated pair by pair on the exact spike times agreed with the program within {d1(100 * bfGap)} %, the difference being the program’s 1 ms grid. And we checked the claim of no bias: over 400 sets of five trials, the mean of each cost plus <M>{"\\int R^2"}</M> should equal the mean error.</Prose>

<Table caption="Mean error against mean cost + ∫R², 5 trials, 400 data sets of worlds 1801–1810, Hz² s, ± standard error [ours]" headings={['train and kernel width', 'mean error', 'Poisson-based cost + ∫R²', 'cross-trial cost + ∫R²']} rows={ubRows} />

<Prose>On Poisson trains both costs track the error. On regular trains the Poisson-based cost overstates the error of narrow kernels several times over, and on bursty trains it understates it, close to nothing; the cross-trial cost stays within about two standard errors of the error everywhere. In the three regular rows it sits above the error by about two standard errors each time, all on the same side; we did not find why, so read it as close to unbiased here, not as proven so. Does a biased cost choose a bad width? Here is the experiment.</Prose>

<H3>{"The experiment"}</H3>

<ExperimentFigure />

<Prose>Read the drawing from the top. Two worlds, 1 and 2, are used only to fit the hand widths below. Ten final worlds, numbered 1801 to 1810, are scored once; each has its own rate curve, a baseline of 5 to 10 Hz with a fast bump of 30 to 60 Hz at 150 to 350 ms and a slower one after it [choice]. Inside each world, every cell of the grid, one kind of train at 5, 20 or 80 trials, holds 40 data sets. Each data set is simulated from −0.5 to 1.7 s and scored on the shaded window, 0 to 1.2 s, so that a kernel near the edges sees spikes on both sides. Each way of choosing picks one width from the same list (kernels of 2 to 400 ms; bars of every width that divides 1.2 s, from 5 to 1,200 ms). The score is the error at the chosen width divided by the error at the best width in the list, which reads the true rate: 1 is perfect. Before any final world was opened we wrote down eight lines that would count as success, listed below with their thresholds; failures are printed as failures. “Difference” means the Poisson-based cost’s score minus the cross-trial cost’s, so a positive difference means the Poisson-based choice did worse.</Prose>

<Table caption="The eight lines, fixed before the final worlds were run; each is judged in the section named [ours]" headings={['line', 'what it asked', 'judged in']} rows={[
  ['1', 'regular trains, kernels, 5 and 20 trials: the difference’s 95% interval lies above 0, and the Poisson-based pick is wider than the best width', 'section 6'],
  ['2', 'bursty trains, kernels, 5 and 20 trials: the difference’s interval lies above 0, and the Poisson-based pick is narrower than the best width', 'section 6'],
  ['3', 'Poisson and dead-time trains, kernels, 5, 20 and 80 trials: the mean difference within ±0.05 and its interval inside ±0.08', 'section 6'],
  ['4', 'every kind, kernels, 80 trials: the mean difference within ±0.05', 'section 6'],
  ['5', 'the fixed 20 ms kernel at 80 trials: at least 1.25 times the best error for every kind', 'section 6'],
  ['6', 'the flat line: at least 1.5 times the best error for every kind and trial count (bars)', 'section 6'],
  ['7', 'bursty trains, bars, 20 trials: the difference’s interval lies above 0', 'section 6'],
  ['8', 'the field model: in scenario B the field rises by at least 50 % while the output rate stays within ±10 %; in scenario C the rate rises by at least 30 % while the field stays within ±5 %', 'section 7'],
]} />

<Prose>The rivals: the <strong>flat line</strong> (one bar for the whole window); the <strong>fixed hand width</strong> (20 ms Gaussian, 50 ms bars, round numbers); the <strong>tuned hand width</strong> (one width for everything, fitted on worlds 1 and 2: {S.k.tuned_ms} ms for kernels, {S.b.tuned_ms} ms for bars); and the <strong>scaled hand width</strong>, <M>{"c \\times (N_{tr}/20)^{-e}"}</M> with <M>{"c"}</M> and <M>{"e"}</M> fitted on the same two worlds ({S.k.scaled_c_ms} ms and {S.k.scaled_e} for kernels, so {d1(scaledW(5))}, {d1(scaledW(20))} and {d1(scaledW(80))} ms before rounding to the list; for bars the fit gave <M>{"e"}</M> = {S.b.scaled_e}, the tuned width again).</Prose>

<Table caption="Gaussian kernel: median error ÷ best error over 400 data sets; Poisson-based minus cross-trial, median per world with a 95% t interval over 10 worlds; median picks in ms [ours]" headings={['train, trials', 'Poisson-based cost', 'cross-trial cost', 'fixed 20 ms', 'scaled hand width', 'Poisson-based − cross-trial', 'picks in ms: Poisson-based / cross-trial / best']} rows={kernelRows} limit={15} />

<FinalsFigure fam="kernel" />

<Prose>In the drawing each panel is one kind of train; the hollow marks joined by lines are medians, the small dots single worlds, and 1.0 is the best width. The <a href={intervals}>95% t interval</a> treats the ten worlds as ten independent repeats of the experiment, which they are. On Poisson trains and with a dead time the two costs picked the same width in most data sets, so the median difference is 0 (line 3 passed); the same held with a trial gain, which no line covered. On regular trains the Poisson-based cost chose twice the best width with 5 trials ({k('regular', 5).pick_P} against {k('regular', 5).pick_O} ms) and lost {iv(k('regular', 5).diff_P_minus_X)}; on bursty trains it chose a third ({k('bursty', 5).pick_P} against {k('bursty', 5).pick_O} ms) and lost {iv(k('bursty', 5).diff_P_minus_X)} (lines 1 and 2 passed, at 5 and at 20 trials). With 80 trials we had expected the difference to fall below 0.05, following the published argument that spikes pooled from many trials “can be regarded as being derived repeatedly from Poisson processes” [source: <Src id="ss2006">Shimazaki and Shinomoto 2006</Src>, section 2]. <strong>Line 4 failed</strong>: with 80 trials the Poisson-based cost still lost {iv(k('regular', 80).diff_P_minus_X)} on regular and {iv(k('bursty', 80).diff_P_minus_X)} on bursty trains. Why the pooling argument did not hold here we did not test separately. A later paper by the same group addresses non-Poisson trains; we could not open it.</Prose>

<Prose>The simple rivals. The fixed 20 ms kernel was {d2(Math.min(...hand5))} to {d2(Math.max(...hand5))} times the best at 5 trials and {d2(Math.min(...hand80))} to {d2(Math.max(...hand80))} at 80; we had written that it would be at least 1.25 at 80 trials for every kind, and <strong>line 5 failed</strong>: in our worlds the best width at 80 trials, about 15 ms, happens to lie near 20 ms. The flat line was at least {d2(minFlat)} times the best (line 6 passed). And the scaled hand width was {scaledBest ? 'within 0.005 of the better cost in every row of the table' : 'close to the better cost in most rows'} (at worst {d3(scaledExcess.e)} above it, {KN[scaledExcess.kd]} with {scaledExcess.n} trials, before rounding). We noticed this only after the finals; it was not one of the eight lines, so it is an observation, not a tested result. That is not a failure of the costs: the rule was fitted on two worlds drawn the same way as the final ten, so it knows how fast these rates change. A recording whose rate changes on another timescale would need its own fit; we did not test such a change. With no earlier recordings of the same kind, the cross-trial cost is the choice that held on every kind of train here, its median within {d2(crossWorst - 1)} of the best.</Prose>

<Table caption="Bars: median error ÷ best error over 400 data sets; Poisson-based (the published recipe) minus cross-trial, 95% t interval over 10 worlds [ours]" headings={['train, trials', 'Poisson-based cost (published recipe)', 'cross-trial cost', 'fixed 50 ms', `tuned ${S.b.tuned_ms} ms`, 'flat line', 'Poisson-based − cross-trial']} rows={binRows} limit={15} />

<Prose>With bars the published recipe went the same way but less clearly: on bursty trains with 20 trials it lost {iv(b('bursty', 20).diff_P_minus_X)}, and <strong>line 7 failed</strong> because the interval reaches below 0. Every way of choosing did worse with bars than with kernels on the same trains.</Prose>

<p className="str-deeper"><strong>Deeper: why the best width shrinks with trials.</strong> For a smooth rate the noise of a kernel estimate falls as <M>{"1/(N_{tr}\\sigma_{ker})"}</M> and its bias grows as <M>{"\\sigma_{ker}^4"}</M>, so the best width falls as <M>{"N_{tr}^{-1/5}"}</M> when trials are many; for bars, as <M>{"N_{tr}^{-1/3}"}</M>. Our best widths on Poisson trains fell from {k('poisson', 5).pick_O} to {k('poisson', 80).pick_O} ms over a 16-fold rise in trials, a factor of {d2(k('poisson', 80).pick_O / k('poisson', 5).pick_O)} where <M>{"16^{-1/5}"}</M> = {d2(16 ** -0.2)}. That is a steeper fall than the rule predicts, nearer the bars’ <M>{"16^{-1/3}"}</M> = {d2(16 ** (-1 / 3))}: our list of widths is coarse, and 5 to 80 trials may be too few for the rule, which describes many trials. We did not test which. The published paper also shows that with few trials and a rate that changes little, the best bar can be the whole recording, and then “any attempt to characterize the underlying spike rate will lead to spurious results” [source: <Src id="ss2006">Shimazaki and Shinomoto 2006</Src>, abstract]. In our worlds the cross-trial cost picked the longest kernel in {Math.round(400 * k('bursty', 5).longest_pick_share.X)} of the 400 bursty five-trial data sets.</p>

<Prose>What an engineer does with this: reports every rate with its estimator, its width and its number of trials; chooses the width by holding out trials, or checks CV and LV before trusting a formula that assumes Poisson; uses a causal kernel online and states its lag. The ordinary library default deserves the same care: Elephant’s <code>instantaneous_rate</code> computes its automatic width “according to (Shimazaki and Shinomoto, 2010)” [source: <Src id="docs">Elephant documentation</Src>], a kernel method from the same group which we could not open, so we cannot say whether it behaves like the Poisson-based cost.</Prose>

<H2>{"7. The field: summed slow currents"}</H2>

<Prose>Back to strip 5 of section 1. The <strong>local field potential</strong> (LFP) is the electrode’s voltage below a few hundred hertz: a widely used data standard describes it as data “low-pass filtered, typically below 300 Hz” [source: <Src id="docs">PyNWB documentation</Src>]. It comes from transmembrane currents of the cells near the electrode [source: <Src id="mazzoni">Mazzoni and colleagues 2015</Src>], and its size depends above all on how those currents are arranged in space: a review stresses that “the main factor defining the amplitude of LFPs is the geometry of the current sources” [source: <Src id="herreras">Herreras 2016</Src>].</Prose>

<FieldGeometryFigure />

<Prose>At the top, four cells stand side by side, as pyramidal cells in cortex do, each with input (the blue dot) on its upper dendrite. The blue arrows show each current loop running down the cell: all point the same way, so they add, and the electrode beside them sees a large field. In the middle, the dendrites of a stellate cell radiate from its body, with input on each; the loops point in every direction, and seen from a distance they largely cancel. Below, the cart’s pavement sensor is the right picture for one part and wrong for the other: it feels every walker, buyers or not, the nearest the most, for the seconds each is on it, summed and slow, and mostly about the people passing, the input, rather than the sales. But weight only adds; currents can cancel.</Prose>

<Prose>Three consequences follow, each stated by our sources. The field is not local: “LFPs are anything but local”, and in many structures “most of the FP activity actually comes from remote sites” [source: <Src id="herreras">Herreras 2016</Src>]. Its reach depends on how correlated the input is: for uncorrelated input it mostly reflects a few hundred micrometres around the contact, and correlated input on one side of the dendrites raises its low-frequency power and its reach [source: <Src id="leski">Łęski and colleagues 2013</Src>, a model study]. And it is not the firing rate: in a model of a cortical network with 4,000 excitatory and 1,000 inhibitory cells, the firing rate explained the simulated field poorly (R² = 0.51), the sum of the magnitudes of the synaptic currents well (0.83), and a weighted sum with the excitatory currents delayed by 6 ms over 90 % [source: <Src id="mazzoni">Mazzoni and colleagues 2015</Src>, a model]. That is a property of their model, but it agrees with the mechanism: spikes are brief and local, synaptic currents last milliseconds and come from many cells.</Prose>

<Prose>To see what that implies we built a model whose answer is decided by its construction: the field adds up synaptic currents, the cells fire on the difference between excitation and inhibition. Its scenarios show the ideas adding up, not anything about tissue.</Prose>

<FieldModelFigure />

<Prose>Follow the arrows. Excitatory input from afar (top left) and inhibitory input from local cells (top right, dashed) reach the model cells. Each of 200 cells gets 100 excitatory and 40 inhibitory inputs, random spike trains through synaptic currents that decay in 3 and 8 ms, and fires at random with a rate proportional to how far its excitation exceeds its inhibition plus a threshold [choice, all of it]. Two read-outs leave them: on the left Σ|I|, the summed magnitude of every synaptic current, our field; on the right the population rate. Three changes, each for one second in the middle of three:</Prose>

<Table caption="The field read-outs and the population rate, medians over runs 1801–1810 (change from 0.2–0.8 s to 1.2–1.8 s) [ours, a model built to show the idea]" headings={['scenario', 'Σ|I| (field)', 'weighted, delayed form', 'population rate (Hz)', 'correlation of Σ|I| with the rate']} rows={fieldRows} />

<FieldLab />

<Prose>Doubling the excitation raised both: the field by {pct(A_.field)}, the rate about tenfold. Raising excitation and inhibition together raised the field by {pct(B_.field)}; we had set the inhibition’s factor, ×{FD.f_inh}, on a separate run so that the rate would stay put. On the final runs the rate fell by {pct(B_.rate).replace('−', '')}, beyond the 10 % we had allowed, so <strong>line 8 failed</strong> on that part; the field still nearly doubled while the cells fired slightly less. Lowering the cells’ threshold with the input unchanged raised the rate by {pct(C_.rate).replace('+', '')} and left the field where it was ({pct(C_.field)}). A field that rises says input arrived; it does not say the cells there fired. Rhythms in the field belong to <a href={oscillations}>Neural Oscillations &amp; Attention in the Brain</a> and spectra to <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a>, which also deals with spike energy that leaks into a high field band; the field at the scalp is <a href={eeg}>EEG, Event-Related Potentials and MEG Measurement</a>.</Prose>

<H2>{"8. Population activity: from rasters to a matrix"}</H2>

<Prose>With many cells recorded at once, the trains are stacked. Cut into bins, they become a table of counts: one row per cell, one column per bin, and, over repeats, one sheet per trial. That table is what later lessons read: <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> takes one column, the counts <M>{"K"}</M> of many cells in one window (and writes the window <M>{"\\Delta t"}</M> in seconds where this page uses milliseconds), and <a href={manifolds}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> takes the whole matrix. First, where the rows come from.</Prose>

<ProbeRowsFigure />

<Prose>Follow one cell across the drawing. It sits beside the probe’s shank, closest to one recording site (the dotted line); its spikes, picked out of that site’s voltage as in section 1, become one row of ticks on the right, at the cell’s own height. Six cells at six depths give six rows, and every row shares one time axis because every site is sampled by the same clock. That is all a population recording adds to a single train: many lists of times on one clock. Cutting those rows into bins gives the table.</Prose>

<MatrixFigure />

<Prose>The top panel is the raster of {POP.spikes_ms.length} cells, one row each, sorted into three groups named on the left (we know the groups because we simulated them). The two panels below are the same spikes as tables of counts, brighter for more spikes: one with <M>{"\\Delta t"}</M> = 10 ms, 120 columns, and one with <M>{"\\Delta t"}</M> = 100 ms, 12 columns. At 10 ms, {POP.volley_cells.length} cells that fire together in brief volleys stand out as thin bright columns; at 100 ms the volleys smear into their bins, and instead a slow rise in another {POP.slow_cells.length} cells, from about {Math.round(POP.slow_start_ms / 10) * 10} ms, becomes easier to see. Neither is the true picture: the bin width decides which pattern the table shows, and a description of a population names it.</Prose>

<Prose>The trial average has a trap of its own. Below, each of 30 simulated trials steps from 5 to 40 Hz once, at its own moment between 300 and 800 ms.</Prose>

<RampFigure />

<Prose>The top rows are twelve of the trials; the dot on each marks its step, after which its ticks crowd. The lower panel averages all 30: the bars are their spikes in 50 ms bins, the line the average of their rates. Averaged, the steps make a ramp that no trial has. If the step times are spread evenly over 300 to 800 ms, the expected average rises in a straight line between them (dashed) [ours, exact]; with 30 trials the average of the trials’ rates strays up to {d1(POP.ramp.max_abs_mean_minus_exact)} Hz from that line. A smooth PSTH does not show that single trials are smooth.</Prose>

<Prose>Finally the times involved, on one axis, each named by its kind:</Prose>

<TimescaleFigure />

<Prose>A spike lasts under a millisecond (the band is the range of simulated waveforms in Neurons, Synapses &amp; Neural Signaling, 0.30 to 0.85 ms from trough to peak, a choice made there; Sampling, Aliasing and Quantization measures the narrowest in its own way and gets 0.33 ms), the field’s synaptic currents several, a typical interval tens, a change of rate tens to hundreds. A rate estimate has to sit between the interval and the rate change it means to follow, which is why its width is the decision of section 6. (This strip is not the decade chart of Neural Engineering, which spans one signal from ion to movement, nor the clock of Plasticity, which times how long changes take and last.)</Prose>

<H2>{"9. The answer"}</H2>

<Prose>The colleague’s two-bump curve is a list of times smoothed with a width. Ask for the width, the estimator and the number of trials. With few trials a bump may be chance; check it on half of the trials. If the width was chosen by a formula that assumes Poisson, check the train: on regular or bursty trains that formula chose widths twice too wide or three times too narrow with 5 trials in our worlds, and was still off with 80. Choosing by pairs of spikes from different trials avoided that on every kind of train we simulated. A one-line rule fitted on earlier recordings of the same kind came within 0.005 of the better of the two costs, but we saw that only after the finals, it was not one of our eight lines, and it is untested on a rate that changes on another timescale. And the slow trace is not the cells’ rate: it adds up synaptic currents of many cells, near and far, so it says more about the input arriving than about the cells firing.</Prose>

<Table caption="Each way of choosing a width, and where it held in our simulation (Gaussian kernels unless said) [ours]" headings={['way of choosing', 'what it needs', 'where it held', 'where it did not']} rows={[
  ['flat line (no time structure)', 'nothing', 'nowhere here: every world had structure', `${d2(minFlat)} to ${d2(maxFlat)} × the best error (bars)`],
  ['fixed hand width, 20 ms', 'a round number', '20 and 80 trials in our worlds', `5 trials: ${d2(Math.min(...hand5))} to ${d2(Math.max(...hand5))} × the best`],
  ['scaled hand width, fitted on two earlier worlds', 'earlier recordings of the same kind', scaledBest ? 'within 0.005 of the better cost for every kind and trial count here (seen after the finals, not one of the eight lines)' : 'most kinds and trial counts here (seen after the finals)', 'untested on a rate that changes on another timescale'],
  ['Poisson-based cost (published for bars; our kernel form [ours])', 'Poisson trains', 'Poisson, dead time, trial gain', 'regular and bursty, at 5, 20 and 80 trials'],
  ['cross-trial cost (our derivation, following least-squares cross-validation)', 'independent, alike trials', `every kind here, median within ${d2(crossWorst - 1)} of the best`, 'not tested on trials that drift (practice 6)'],
  ['best width, read from the true rate', 'the true rate', 'a limit, not a method', '—'],
]} />

<Prose>Our eight lines: {8 - failed.length} passed; {andList(failed.map(lineWord))} failed, as sections 6 and 7 say. The two that matter most cut against our own expectations: the Poisson assumption still cost something with 80 trials, and the round 20 ms width was not as bad at 80 trials as we had predicted.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs on one processor thread with Python, NumPy and SciPy. <code>world.py</code> holds the trains and both costs; <code>finals.py</code> runs the experiment of section 6 and judges its lines; <code>stats.py</code> is sections 4 and 5; <code>field.py</code> is the model of section 7; <code>population.py</code> is section 8; <code>library_route.py</code> checks the ordinary library calls against our estimators. The <a href={files + 'README.md'}>README</a> lists every file and <a href={files + 'data-provenance.md'}>data-provenance.md</a> says where each number comes from. The labs draw from the same saved results.</Prose>
<Program file="world.py" />
<Program file="finals.py" />
<Prose>The twelve worlds took {Math.round(F.cpu_world_seconds)} seconds of processor time, the two settings worlds included. With the trial runs and the shorter programs the whole study used about 12 of the 15 processor minutes we had allowed it; this final run carried it past the 12-minute point at which we had meant to stop and decide whether to go on, without that stop.</Prose>
<Program file="finals.txt" language="text" />
<Program file="stats.py" />
<Program file="stats.stdout.txt" language="text" />
<Program file="field.py" />
<Program file="field.stdout.txt" language="text" />
<Program file="population.py" />
<Program file="population.stdout.txt" language="text" />

<Prose>The library route is short. <code>numpy.histogram</code> makes the bars and <code>scipy.ndimage.gaussian_filter1d</code> smooths 1 ms counts; both agree with our estimators to rounding. Two tools often used for this are described here from their documentation only, because they are not installed: Elephant’s <code>instantaneous_rate</code> “estimates instantaneous firing rate by kernel convolution”, with an automatic width as section 6 says, and its <code>lv</code> computes the local variation; PyNWB stores spike times in a <code>Units</code> table (“Spike times are stored in the Units table”) and the field in an <code>ElectricalSeries</code> inside an <code>LFP</code> object [source: <Src id="docs">Elephant and PyNWB documentation</Src>].</Prose>
<Program file="library_route.py" />
<Program file="library_route.stdout.txt" language="text" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>The first four need paper and a calculator; the others need the programs or careful reasoning. Every numerical answer was worked out by a program before it was printed.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. The cart’s gaps"}</H3>
<Prose>The cart sells 30 coffees an hour on average, and after each sale the barista needs 40 seconds before the next. If customers otherwise arrive at random, what is the CV of the gaps between sales? What is it in a quieter hour with 10 sales?</Prose>
<details><summary>Hint</summary><Prose>Write the mean gap in seconds first; the dead-time formula of section 5 uses it.</Prose></details>
<details><summary>Solution</summary><Prose>At 30 an hour the mean gap is 120 s, so CV = 1 − 40/120 = 0.667. At 10 an hour the mean gap is 360 s and CV = 1 − 40/360 = 0.889. The same pause matters less when the cart is quiet: the gaps are then mostly the random wait.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A fast cell"}</H3>
<Prose>A cell fires at 45 Hz with a dead time of 1.5 ms and is otherwise random. What is the CV of its intervals? What Fano factor do you expect in windows of 2 ms, and in windows of 2 s?</Prose>
<details><summary>Hint</summary><Prose>For the short window, ask how many spikes can fit in 2 ms and with what probability. For the long one, use the renewal limit.</Prose></details>
<details><summary>Solution</summary><Prose>CV = 1 − 0.0015 × 45 = 0.9325. In 2 ms almost never more than one spike fits, so the count is 0 or 1 with probability about R Δt = 0.09, and FF ≈ 1 − 0.09 = 0.91 (a simulation gave 0.916). In long windows FF approaches CV² = 0.870; a simulation with 2 s windows gave 0.924, about two standard errors above it with its roughly 2,000 windows. A window sits near 1 only when it is short compared with the mean interval.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A rate for a device"}</H3>
<Prose>A device must follow a cell’s rate and react within 50 ms of a change. Compare a causal exponential kernel with τ = 40 ms and a centred Gaussian with σ = 40 ms. Which can run online, and how far has each come 50 ms after a step?</Prose>
<details><summary>Hint</summary><Prose>The causal kernel’s expected response after a step is 1 − e^(−t/τ). The centred one needs spikes from the future: how far ahead does it reach?</Prose></details>
<details><summary>Solution</summary><Prose>The causal kernel runs online; it is half way after 40 ln 2 = 27.7 ms and has reached 1 − e^(−50/40) = 0.713 of the step after 50 ms. The centred Gaussian needs spikes up to about 2σ = 80 ms in the future, so an online version must wait about 80 ms, already beyond the 50 ms allowed. Offline, for a figure, the centred kernel is the better choice because it does not shift the curve.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Busy and quiet seconds"}</H3>
<Prose>A Poisson cell fires at 5 Hz in one second and at 50 Hz in the next, alternating. Estimate the CV of all its intervals pooled, ignoring intervals that straddle a switch. Then say what LV would show, and why.</Prose>
<details><summary>Hint</summary><Prose>Per two seconds there are about 50 short intervals (mean 20 ms) and 5 long ones (mean 200 ms). Pool two exponentials with those weights: the mean of an exponential’s square is twice its mean squared.</Prose></details>
<details><summary>Solution</summary><Prose>Weights 50/55 and 5/55: mean (50 × 0.02 + 5 × 0.2)/55 = 0.0364 s; mean square (50 × 2 × 0.02² + 5 × 2 × 0.2²)/55 = 0.0080 s²; SD 0.0817 s; CV ≈ 2.25. A simulation that keeps the straddling intervals gave 2.05. LV compares neighbouring intervals, nearly always from the same second, so it stays near 1 (simulated 1.03): the train is Poisson within each second, and only its rate changes.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Describe a population two ways"}</H3>
<Prose>Run <code>python population.py 5</code>. It prints the matrix of a different population, 40 cells over 1.2 s, in bins of 10 ms and of 100 ms. Describe what the population does using both, keeping to what the counts show, and say what each bin width hides. Do not use the field.</Prose>
<details><summary>Hint</summary><Prose>Look for columns in which many rows are high at once in the 10 ms matrix, and for rows whose counts change from the early to the late 100 ms bins.</Prose></details>
<details><summary>Solution</summary><Prose>At 10 ms, ten cells fire together in three brief volleys, in the bins starting at 220, 480 and 910 ms (25 or 26 spikes in each of those bins across the ten cells); at 100 ms those volleys spread into their bins and are hard to tell from a busier stretch. At 100 ms, ten other cells rise after about 290 ms, from 0.8 to 3.1 spikes per bin on average, which the noisy 10 ms bins hide. A full description names both, with their bin widths and the cells involved.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A session that drifts"}</H3>
<Prose>Over a session of 20 trials a cell’s gain falls steadily from 1 to 0.5. The cross-trial cost needs independent trials that are alike. Work out what the pairs from different trials then carry compared with what an unbiased estimate of the session average needs, and say what you would do before choosing a width.</Prose>
<details><summary>Hint</summary><Prose>A pair from trials i and j carries the product of their gains; the session-average rate carries the mean gain. Compare the average of the products over i ≠ j with the mean gain squared.</Prose></details>
<details><summary>Solution</summary><Prose>With gains spread evenly from 1 to 0.5, the mean gain is 0.75 and its square 0.5625; the pairs carry 0.5613 on average, a factor of 0.998. The cost itself is nearly unharmed; the trouble is elsewhere: the trials are no longer repeats of one process, so the rate the cost aims at is a session average that describes no single trial. Plot the count per trial against trial number first, and either model the drift or analyse stretches over which it is small.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Hold out a trial yourself"}</H3>
<Prose>Write the leave-one-trial-out form directly: for each trial, make the kernel estimate from the other trials, score it against the held-out trial’s spikes in the window (estimate squared, integrated, minus twice the estimate at each held-out spike), and add over trials. On bursty trains with 10 trials, does it pick the same width as the cross-trial column of <code>kernel_scores</code>? Explain why the two must nearly agree.</Prose>
<details><summary>Hint</summary><Prose>Use <code>world.fftconvolve</code> and <code>world.gauss_kernel</code>; the 1 ms counts of the held-out trial stand for its spikes.</Prose></details>
<details><summary>Solution</summary><Prose>On 40 data sets of world 1801 it picked the same width as the cross-trial cost in all 40. Both use only pairs of spikes from different trials; they differ in that the held-out form uses estimates from 9 trials, so its squared term is a little larger at narrow widths. Here that never moved the pick.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Spikes or field?"}</H3>
<Prose>For each question, choose the spikes or the field and say what could mislead you: (a) does a stimulus send input to this area? (b) do the cells under this electrode fire more during a task? (c) is there a rhythm in this region’s activity?</Prose>
<details><summary>Hint</summary><Prose>Section 7: what does each signal add up, and from how far?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The field, because it adds up synaptic input; but it can come from aligned cells elsewhere, so a second contact or a depth profile is needed before saying “this area”. (b) The spikes; the field can rise while the cells fire less. (c) Both can carry a rhythm; the field shows it in the summed input, the spikes show whether these cells take part. Neither alone says where the rhythm is made.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Gerstner, Kistler, Naud and Paninski, <a href="https://neuronaldynamics.epfl.ch/online/Ch7.html"><em>Neuronal Dynamics</em>, chapter 7</a> (online). The three definitions of rate, interval distributions, CV, the Fano factor and renewal trains, with the caveats this page quotes.</li>
<li>Neuromatch Academy, <a href="https://compneuro.neuromatch.io/tutorials/W1D1_ModelTypes/student/W1D1_Tutorial1.html">Model Types, tutorial 1</a>. Interval histograms of real neurons recorded with Neuropixels probes in mice (a published data set), in a notebook you can run.</li>
<li>Herreras (2016), <a href="https://www.frontiersin.org/articles/10.3389/fncir.2016.00101/full"><em>Local Field Potentials: Myths and Misunderstandings</em></a>, Frontiers in Neural Circuits 10:101. Why the field depends on geometry and why it is often not local.</li>
<li>NWB, <a href="https://nwb.org/training-materials/">training materials</a>. How spike times, units and field potentials are stored together in one file.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026, except where an entry gives 29 December 2026.</Prose>
<ul>
<li id="ref-gerstner">Gerstner, Kistler, Naud and Paninski, <em>Neuronal Dynamics</em>, online edition, sections 7.2 and 7.3 (neuronaldynamics.epfl.ch). Read as text: the three definitions of rate and their conditions, the Fano factor of a Poisson process, CV (equation 7.15), and the Poisson train with absolute refractoriness (equation 7.17).</li>
<li id="ref-ss2006">Shimazaki and Shinomoto (2006), <em>A recipe for optimizing a time-histogram</em>, Advances in Neural Information Processing Systems 19, 1289–1296; the conference version of their 2007 paper in Neural Computation 19, 1503–1527, which we did not open. Read on the page images: the cost (Table 1), the Poisson assumption (equation 12), the pooling argument (section 2) and the divergence of the best bin (abstract).</li>
<li id="ref-shinomoto">Shinomoto and colleagues (2009), <em>Relating neuronal firing patterns to functional differentiation of cerebral cortex</em>, PLoS Computational Biology 5, e1000433. Read as text: LV, regular, random and bursty areas, 1,307 neurons.</li>
<li id="ref-maimon">Maimon and Assad (2009), <em>Beyond Poisson: increased spike-time regularity across primate parietal cortex</em>, Neuron 62, 426–440. Abstract only.</li>
<li id="ref-mazzoni">Mazzoni, Lindén, Cuntz, Lansner, Panzeri and Einevoll (2015), <em>Computing the local field potential (LFP) from integrate-and-fire network models</em>, PLoS Computational Biology 11, e1004584. Read as text: proxies and their R², the weight 1.65 and the 6 ms delay, the model network.</li>
<li id="ref-herreras">Herreras (2016), <a href="https://www.frontiersin.org/articles/10.3389/fncir.2016.00101/full"><em>Local Field Potentials: Myths and Misunderstandings</em></a>, Frontiers in Neural Circuits 10:101. Read as text.</li>
<li id="ref-leski">Łęski, Lindén, Tetzlaff, Pettersen and Einevoll (2013), <em>Frequency dependence of signal power and spatial reach of the local field potential</em>, PLoS Computational Biology 9, e1003137. Read as text, introduction and results in part.</li>
<li id="ref-docs">Elephant documentation, <code>elephant.statistics.instantaneous_rate</code> and <code>elephant.statistics.lv</code> (which cites Shinomoto, Shima and Tanji 2003, Neural Computation 15, 2823–2842, for the LV formula); PyNWB documentation, extracellular electrophysiology tutorial. Read as text; the software was not run.</li>
<li id="ref-ss2010">Shimazaki and Shinomoto (2010), <em>Kernel bandwidth optimization in spike rate estimation</em>, Journal of Computational Neuroscience 29, 171–182, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2940025/">full text on PMC</a>. Read 29 December 2026, equations 6–11 on the rendered page: the kernel cost of equation 10, derived for Poisson spikes with trials pooled as one inhomogeneous Poisson process, which is the Poisson-based cost of section 6.</li>
<li id="ref-henze">Henze, Borhegyi, Csicsvari, Mamiya, Harris and Buzsáki (2000), <em>Intracellular features predicted by extracellular recordings in the hippocampus in vivo</em>, Journal of Neurophysiology 84, 390–400, <a href="https://journals.physiology.org/doi/full/10.1152/jn.2000.84.1.390">free full text</a>. Read 29 December 2026: rat CA1, recorded inside and outside the same cells at once; spikes above 60 µV within about 50 µm, none distinguishable beyond about 140 µm; about 1,100 neurons within 140 µm and 120 to 140 within 50 µm, from a density of 300,000 per mm³.</li>
<li>Not read: Omi and Shinomoto (2011), <em>Neural Computation</em>, on histograms for non-Poisson trains; it is not on PubMed Central and the publisher’s copy is by subscription. It would have let us compare our cross-trial choice with their published correction for non-Poisson trains.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now turn a voltage into spike times and counts and say what is kept; build a raster and a PSTH and state the estimator, width and number of trials behind it; give the lag of a causal kernel; measure CV, LV and the Fano factor with its window, and say which of a dead time, regularity, bursts or a trial gain each one detects; explain the Poisson assumption as a statement about pairs of spikes inside a trial; and choose a width by pairs from different trials. You can also say why the field adds up input rather than output, and why a bin width or a trial average can show a pattern that no single trial has.</Prose>
<Prose>And you know which simple rule held where in our simulation. The flat line was always far worse, so there was structure to find. A round 20 ms width was close to the best at 20 and 80 trials and paid at 5 (line 5 failed: we had predicted it would pay at 80). A width fitted on two earlier worlds of the same kind came within 0.005 of the better data-driven choice, an observation made after the finals rather than one of the eight lines, and untested on a different kind of rate. The Poisson-based cost lost on regular and bursty trains even with 80 trials (line 4 failed), and with bars the loss on bursty trains was not settled (line 7 failed). The field model’s balanced scenario let the rate fall by more than we had allowed (line 8 failed on that part). The cross-trial cost held on every kind of train we simulated.</Prose>
<Prose>Lessons that continue from here: <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> for what counts in a window say about a stimulus; <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a> for gains that change from trial to trial; <a href={manifolds}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> for the cells-by-bins matrix; <a href={encoding}>Neural Encoding Models: GLMs, Point Processes and Receptive Fields</a> for models of a train’s memory; <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a> and <a href={oscillations}>Neural Oscillations &amp; Attention in the Brain</a> for the field; <a href={intracranial}>Intracranial Recording: ECoG, Depth Electrodes and High-Density Probes</a> for where the contacts sit; and <a href={hh}>Hodgkin-Huxley &amp; Leaky Integrate-and-Fire Models</a> for where a dead time comes from. Questions of what counts as an independent repeat belong to <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
