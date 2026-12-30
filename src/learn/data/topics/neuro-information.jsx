import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { WORD, BinModelFigure, CalibrationFigure, ChannelFigure, ConfusionPairFigure, DecoderFigure, ExperimentFigure, FlyFigure, InflateFigure, ONE_COUNT, OneCountFigure, PartitionFigure, RepairsFigure, SpellerFigure, SpellerRigFigure, TableFigure, WalkFigure, WordsFigure, decoderExact, extrapolationExample } from '../../components/lesson-labs/neuro-information-reading-flow/InfoFigures.jsx';
import { BlockPlot, ExcessPlot, RatesPlot, TimingPlot } from '../../components/lesson-labs/neuro-information-reading-flow/InfoPlots.jsx';
import { SpellerLab, TableLab } from '../../components/lesson-labs/neuro-information-reading-flow/InfoLabs.jsx';
import { Table } from '../../components/lesson-labs/neuro-information-reading-flow/InfoShared.jsx';
import { results } from '../neuro-information-results.js';
import { entropy, posterior } from '../neuro-information-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-information/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, at, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>{at ? `, ${at}` : ''}]</>;
const entropyL = topic('entropy-cross-entropy-kl-divergence'), mutual = topic('mutual-information-information-bottleneck'), popcode = topic('neural-population-coding-tuning-curves'), spikes = topic('spike-trains-local-field-potentials-neural-population-activity'), bayes = topic('probability-distributions-bayes-theorem'), mle = topic('maximum-likelihood-map-estimation'), tests = topic('hypothesis-testing-confidence-intervals'), psycho = topic('psychophysics-and-signal-detection-for-neural-engineering'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), decoding = topic('movement-speech-sensory-state-decoding'), encoding = topic('neural-encoding-models-glms-point-processes-and-receptive-fields');

/* Every simulated number is read from the results module (written by judge.py from the final runs) and
 * rounded once, here. */
const R = results;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const s3 = v => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(3)}`;
const s2 = v => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
const pc = v => `${Math.round(100 * v)} %`;
/* bounds: an upper bound is rounded up and a lower bound down, so that the printed sentence stays true */
const up = (v, d) => (Math.ceil(v * 10 ** d - 1e-9) / 10 ** d).toFixed(d), down = (v, d) => (Math.floor(v * 10 ** d + 1e-9) / 10 ** d).toFixed(d);
const upPc = v => `${up(100 * v, 1)} %`;
const c1 = (w, v = 21) => R.E1.find(c => c.world === w && c.values === v);
const a1 = (w, nt, arm, v = 21) => c1(w, v).tries.find(t => t.n_tr === nt).arms[arm];
const d1 = (w, nt, arm, v = 21) => a1(w, nt, arm, v).mean - c1(w, v).exact; // mean minus exact
const c2 = w => R.E2.find(c => c.world === w), t2 = (w, nt) => c2(w).tries.find(t => t.n_tr === nt);
const e3 = (err, n) => R.E3.find(r => r.errors === err && r.n_rep === n);
const line = id => R.lines.find(l => l.id === id), held = id => (line(id).pass ? 'held' : 'failed');
const passed = R.lines.filter(l => l.pass).length;
const EXACT = c1('informative').exact, EXACT8 = c1('informative', 8).exact;
const one = posterior(ONE_COUNT), hAfter = entropy(one.post);
const dec = decoderExact(), xp = extrapolationExample();
const bestF = e3('even', R.L11.formula_best), bestT = e3('even', R.L11.typed_best), r15 = e3('even', 15);
const nbBest = e3('neighbour', R.L13.best_n_rep), nb3 = e3('neighbour', 3), nb4 = e3('neighbour', 4), L13p = R.L13.peaks, L13d = R.L13.diff_3_minus_4;
const rateShare = n => t2('rate', n).share_above_0;
const z3 = v => (Math.abs(v) < 0.0005 ? '0.000' : v.toFixed(3).replace('-', '−'));
const nbFormulaBest = R.E3.filter(r => r.errors === 'neighbour').reduce((a, b) => (b.formula.mean > a.formula.mean ? b : a));
const E4a = R.E4[0];
const L10gap = Math.max(...R.E3.filter(r => r.errors === 'even' && r.p_acc.mean >= 0.6).map(r => Math.abs(r.typed.mean / r.walk.mean - 1)));
const relNullWorst = Math.max(...[10, 20, 40, 80, 160, 640].map(n => Math.abs(d1('null', n, 'relabelled'))));
const extWorst = Math.max(...['informative', 'null'].flatMap(w => [20, 40, 80, 160, 640].map(n => Math.abs(d1(w, n, 'extrapolated')))));
const shareRateMax = Math.max(...c2('rate').tries.map(t => t.share_above_0));
const shareDeadMax = Math.max(...c2('dead time').tries.map(t => t.share_above_0));

export default {
  title: 'Neural Information Measures and Communication Metrics',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="ninfo-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Entropy, Cross-Entropy & KL Divergence (entropy in bits), Mutual Information & Information Bottleneck (mutual information, the plug-in estimate from a counted table), Spike Trains, Local Field Potentials & Neural Population Activity (a spike count in a window, the Poisson count) and Neural Population Coding & Tuning Curves (decoding a stimulus from counts). Bayes’ rule is used and linked.">Learn what a number in bits says about a neural response and about an interface: entropy and mutual information on a table of stimuli against counts, why the same quantity counted from a few trials comes out too large and which repairs work, why spike timing is the hardest case, how a decoder’s accuracy and the usual bits-per-minute formula relate to information, and what a person can actually type when errors must be corrected.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 9 and the answer in section 11. Section 10 (marked “Deeper”) can be skipped; nothing later needs it.</Prose>

<Prose>A cell in a sensory area is shown one of eight stimuli, twenty times each, and its spikes are counted in a window after each stimulus. Suppose a colleague computes from these counts that the cell carries “1.2 bits per trial”. Suppose a second lab reports that cells like it carry “an extra 0.6 bits in spike timing”. And a speller, a device that types letters chosen from brain signals, is scored by the usual formula. Our simulated speller, scored that way, shows about {f1(bestF.formula.mean)} bits per minute at its best setting. What does each of these numbers mean? How much of it comes from the few trials it was computed from? And does a higher number mean a person can write faster? The question that closes the page: <strong>can a more accurate interface communicate more slowly?</strong></Prose>

<Prose>We ask these questions of a stand-in that we can run as often as we like. Two friends in neighbouring compartments of a night train talk by knocking on the partition between them. <strong>Nothing on the page is a claim about real trains, people or devices, and every number about them is invented.</strong> The knocks stand for spikes, an agreed signal for a stimulus, and the friends’ practice tries for trials. Where real cells or real reporting rules are quoted, the source is named. Every number carries a mark: <strong>[source: …]</strong> names the document we read, linked to its entry in the technical references; <strong>[choice]</strong> marks a setting we picked, and <strong>[ours]</strong> our own arithmetic or simulation.</Prose>

<Prose><strong>In brief.</strong> Information is the drop in uncertainty about the stimulus once the response is seen. It belongs to the whole table of stimuli against responses, never to one trial. Counted from few trials, it is too large. With 20 tries of each of 8 signals and 21 possible counts, the plug-in, which is the information of the counted table, came out {s2(d1('informative', 20, 'plug-in'))} bits above a true {f2(EXACT)}, and {s2(d1('null', 20, 'plug-in'))} bits above a true 0 [ours]. Of the standard repairs, the relabelled subtraction was exact when there was nothing to find, but removed too much when there was something ({s2(d1('informative', 20, 'relabelled'))}). The first-order correction removed about half the excess at 20 tries. The extrapolation from halves and quarters was closest on average ({s2(d1('informative', 20, 'extrapolated'))}), with the widest spread from one study to the next (SD {f2(a1('informative', 20, 'extrapolated').sd)} bits). Spike timing is the extreme case. Cut the window into 8 bins and the plug-in reported {f2(t2('rate', 80).arms['plug-in'].mean)} bits of “timing information” at 80 tries in a world where timing carries none. The first-order correction and the extrapolation still reported {down(t2('rate', 80).arms.extrapolated.mean, 2)} bits or more of invented timing there, and the relabelled subtraction fell below zero. The simple rival did better: decode the signal with and without timing, and compare accuracy on held-out tries. Where timing carries nothing it never favoured timing on average, but a single study still had the timing decoder ahead in up to {pc(shareRateMax)} of studies ({pc(rateShare(20))} at 20 tries). Where timing did add information it was ahead in {pc(t2('timing', 20).share_above_0)} of studies at 20 tries, short of the 90 % we had planned for, and {pc(t2('timing', 40).share_above_0)} at 40. It detects a gain; it does not say how many bits. A decoder’s accuracy, turned into bits by the interface formula, gave {f2(a1('informative', 640, 'accuracy bits').mean)} bits where the counts carried {f2(EXACT)}: the formula assumes that errors are spread evenly, and here they fall on neighbouring signals. For a speller with a backspace, what can be typed is (2p<sub>acc</sub> − 1) × log₂(N<sub>sym</sub> − 1) bits per selection, and nothing below 50 % accuracy. The formula’s best setting ({R.L11.formula_best} repetitions per selection) typed more slowly than the typing best ({R.L11.typed_best} repetitions). And <strong>yes, a more accurate setting can communicate more slowly</strong>: at 15 repetitions {(100 * r15.p_acc.mean).toFixed(2)} % of selections were right, and typing ran at {pc(r15.typed.mean / bestT.typed.mean)} of the best rate [ours].</Prose>

<H2>{"1. How much does one count tell?"}</H2>

<Prose>Start with the biology. A recording session for an information measure has a fixed shape: a set of stimuli, each shown many times in random order, one cell recorded, and its spikes counted in a window after each presentation. The drawing shows one such session, schematically; no number on this page comes from it.</Prose>

<ExperimentFigure />

<Prose>Read the drawing from the top. The stimulus set has eight members, drawn here as gratings at eight orientations, one common choice for a cell in a visual area [choice]. On this trial stimulus 5 is on the screen. The mouse faces the screen with its head held still by a plate fixed to its skull, so that the electrode stays beside the same cell for the whole session; the fine wire enters the brain through a small window in the skull. The zoom below it shows what the wire records. Only its tip is bare metal, and the tip sits beside one pyramidal cell’s body (amber), so that this cell’s spikes stand out from the rest. Then the trial strip: each tick is one spike, and the shaded window turns the trial into one number, the count K. Counting spikes in a window is the step <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> teaches. The trial is repeated N<sub>tr</sub> times for every stimulus, in random order. The result is a list of pairs (stimulus, count), and everything on this page is computed from such a list.</Prose>

<Prose>The stand-in has the same shape.</Prose>

<PartitionFigure />

<Prose>The drawing is a sleeper carriage cut open along its side. In the left compartment the sender’s hand knocks on the partition at one of eight agreed speeds, from signal 1 (slowest) to signal 8 (fastest); here it is signal 5. In the right compartment the listener lies with an ear against the partition and counts the knocks heard in a two-second window, drawn under the carriage. Below the floor the wheels run on the rails, and their noise does two things: it drowns some knocks (the coral arrows at the partition) and adds knocks that nobody made (the dashed coral ticks in the window). So the same signal gives different counts on different tries. We make the heard count Poisson, with a mean that rises evenly from 1 knock for signal 1 to 12 for signal 8 [choice]. The four lines under the drawing map each part to its place in a recording.</Prose>

<Prose>Before a knock is heard, the listener knows only that one of eight equally likely signals was sent. After hearing seven knocks, some signals have become likely and others nearly impossible.</Prose>

<OneCountFigure />

<Prose>The top panel is the state before the count: eight equal bars. Its uncertainty is the entropy H(S) = log₂ 8 = 3 bits (<a href={entropyL}>Entropy, Cross-Entropy &amp; KL Divergence</a> defines entropy and its unit). The middle panel is the chance of hearing exactly {ONE_COUNT} knocks under each signal: the Poisson probability at {ONE_COUNT} for each signal’s mean. Bayes’ rule (<a href={bayes}>Probability Distributions &amp; Bayes’ Theorem</a>) multiplies each equal prior by its bar and rescales the bars to sum to one. That gives the bottom panel, which has entropy {f2(hAfter)} bits. Hearing {ONE_COUNT} knocks removed {f2(3 - hAfter)} bits of the listener’s uncertainty [ours, exact]. Another count would have removed a different amount: a count of 0 says “one of the slow signals” firmly, while a count of 7 leaves several signals in play.</Prose>

<H2>{"2. The table and the mutual information"}</H2>

<Prose>The amount one count tells varies from count to count. A property of the cell, or of the knocking, is the average of that amount over all counts, each weighted by how often it occurs. That average is the mutual information. Every quantity it needs lives in one table.</Prose>

<TableFigure />

<Prose>Each row is a signal and each column a count: 0 to 19, with 20 or more pooled in the last column. A cell’s shade is the probability P(S = s, K = k) of that signal together with that count. The row sums at the right are the prior, one eighth each. The column sums at the bottom are how often each count is heard at all. The outlined cell, signal 3 with 4 knocks, is one term of the sum below. The <strong>mutual information</strong> is</Prose>

<Equation>{"\\begin{aligned}\\mathrm{MI}(S;K) &= H(S) - H(S\\mid K)\\\\ &= \\sum_{s,k} P(s,k)\\,\\log_2 \\frac{P(s,k)}{P(s)\\,P(k)}\\ \\text{bits}.\\end{aligned}"}</Equation>

<Prose>Here H(S | K) is the uncertainty left after the count, averaged over counts. <a href={mutual}>Mutual Information &amp; Information Bottleneck</a> defines MI, shows that it is symmetric, and shows that processing the response can never raise it. This page uses those facts and does not prove them again.</Prose>

<ChannelFigure />

<Prose>The top two rows of the drawing are one channel, read two ways. Along the knocks row, the hand sends the signal S, the wheels add their noise, and what arrives is the count K of knocks heard; a reader weighs the odds of each signal (the blue bars) and names a guess Ŝ. Along the cell row, the grating is the stimulus, the cell’s own trial-to-trial variability is the noise, the spikes in the window are the count, and a decoder plays the reader. The arithmetic below does not care which row it describes. The two circles are the usual picture of that arithmetic, with the knocks’ exact numbers [ours, exact]. The left circle is the signal’s uncertainty, 3 bits, and the right circle is the count’s. Their overlap is what a count tells about the signal: MI = {f3(EXACT)} bits out of 3. The rest of the left circle, H(S | K), is what a count leaves unknown. One count does not identify the signal, but it moves the odds by just under a bit on average.</Prose>

<Prose>That number needed the true table. A lab never has it. It has a counted table.</Prose>

<H2>{"3. Counted from twenty tries: why the number is too big"}</H2>

<Prose>Replace every probability by a share counted from the tries, and compute the MI of that counted table. This is the <strong>plug-in</strong>: the counted rule, and what most programs do when no correction is asked for. The MI lesson showed that a counted table of two unrelated variables gives a positive value. This section measures how large that error is for a recording, and what it grows with.</Prose>

<InflateFigure />

<Prose>The top panel shows one signal. The amber line is its true chance of each count; the bars are the shares counted from 20 tries. The bars are jagged, and many values were never seen at all. The bottom panel shows two signals whose true rows are exactly equal. Counted from 20 tries each, the two rows differ: one has more 5s, the other more 7s. To the plug-in, a difference between rows is information, so it finds some even here. Chance differences between counted rows push the value up on average. That is why the error is an <strong>excess</strong>, and not a scatter around the truth. Panzeri and colleagues explain it the same way: finite sampling makes the stimuli “seem more discriminable than they actually are” <Src id="panzeri">Panzeri et al. 2007</Src>.</Prose>

<Prose>How large is the excess? A second-order expansion of each −p log p term around its true value, with the multinomial variance of a counted share, gives the first-order excess. We write it out in section 4.</Prose>

<Equation>{"\\begin{aligned}&\\mathbb{E}[\\mathrm{MI}_{\\text{plug-in}}] - \\mathrm{MI}\\\\ &\\quad\\approx \\frac{\\sum_s \\big(N_{\\text{occ}}(s) - 1\\big) - \\big(N_{\\text{occ}} - 1\\big)}{2N\\ln 2}\\ \\text{bits}\\end{aligned}"}</Equation>

<Prose>Here N is the total number of tries and N<sub>occ</sub>(s) is the number of count values row s can take with non-zero chance. N<sub>occ</sub> is the same for the whole table. The excess grows with the number of response values and shrinks as one over the number of tries. This is the leading term Panzeri and colleagues give, after Miller (1955) and Panzeri and Treves (1996) as they cite them <Src id="panzeri" at="eq. 4">Panzeri et al. 2007</Src>; it holds when every possible value of every row has been seen many times. Their two-stimulus example shows why the values each row uses matter. A simulated neuron firing 1 to 10 spikes with equal chance, whatever the stimulus, carries 0 bits, yet its plug-in averaged 0.202 bits at 20 trials per stimulus. A neuron firing 1 to 6 spikes to one stimulus and 5 to 10 to the other carries 0.666 bits, and its plug-in averaged 0.703 bits, also at 20 trials per stimulus <Src id="panzeri">Panzeri et al. 2007</Src>. In the formula above the first table’s numerator is 9 and the second’s is 1 [ours, from their counts]: each informative row uses only 6 of the 10 values.</Prose>

<Prose>Magri and colleagues give the practical form: the crucial number is the ratio of trials per stimulus to the number of response values. In their simulation (LFP power at two frequencies, 6 bins each, 36 values) the plug-in needed that ratio to be about 100 to become essentially unbiased, while two of the corrections below were accurate at about 3 <Src id="magri">Magri et al. 2009</Src>. Panzeri and colleagues found the same order on simulated spike words (13 stimuli, 8 bins of 5 ms, 28 relevant responses): the plug-in needed at least 32 trials per stimulus for each relevant response, and the corrections they compared needed 2 to 4 <Src id="panzeri">Panzeri et al. 2007</Src>. Both ratios belong to those simulations, not to every recording.</Prose>

<Prose>The program below runs one practice evening: 20 tries of each signal, the counted table, and every estimate on this page beside the exact value.</Prose>

<Program file="one_table.py" />
<Output file="one_table.stdout.txt">{`counted table (rows: signals 1-8; columns: knocks heard 0 ... 20+)
  1:  8  8  2  2  0  0  0  0  0  0  0  0  0  0  0  0  0  0  0  0  0
  2:  1  3  5  4  5  2  0  0  0  0  0  0  0  0  0  0  0  0  0  0  0
  3:  0  3  1  2  6  2  3  3  0  0  0  0  0  0  0  0  0  0  0  0  0
  4:  0  0  1  2  4  2  5  2  1  2  0  1  0  0  0  0  0  0  0  0  0
  5:  0  0  0  1  0  3  1  3  3  3  3  2  0  1  0  0  0  0  0  0  0
  6:  0  0  0  0  0  3  1  3  4  2  4  0  1  1  1  0  0  0  0  0  0
  7:  0  0  0  2  0  0  2  2  3  2  3  1  0  2  1  1  1  0  0  0  0
  8:  0  0  0  0  0  0  1  0  1  1  1  4  1  0  2  2  1  1  1  4  0

exact value (the world's own table): 0.863 bits
plug-in:                1.230 bits
first-order correction: 1.050 bits (excess removed 0.180)
relabelled subtraction: 0.588 bits
extrapolation:          0.846 bits
decoder: accuracy 0.388; confusion-table MI 0.975 bits; accuracy turned into bits 0.317`}</Output>

<Prose>One evening is one draw. The colleague’s “1.2 bits” in the opening is what this evening’s plug-in gives, where the exact value is 0.863. The final runs repeated such evenings 500 times for every setting.</Prose>

<H2>{"4. Four repairs, and what each assumes"}</H2>

<Prose>Three repairs work on the counted table itself; the fourth, a decoder, comes in section 5. Here is what each one does.</Prose>

<RepairsFigure />

<Prose>(a) The <strong>relabelled subtraction</strong> gives the signal labels out again at random, keeping every count. The rows then differ only by chance, so their plug-in is an excess with nothing to find. The mean over 20 relabellings is subtracted. Magri and colleagues call this the bootstrap correction <Src id="magri">Magri et al. 2009</Src>. It is not the “shuffled trials” of <a href={popcode}>Neural Population Coding &amp; Tuning Curves</a>, which shuffles each cell’s counts within one stimulus. (b) The <strong>extrapolation</strong> computes the plug-in on all tries, on halves and on quarters. It fits a parabola in 1/N through the three points and reads it at 1/N = 0, where tries are unlimited. This is the procedure of Strong and colleagues for entropy <Src id="strong">Strong et al. 1998</Src> and of Magri and colleagues for information <Src id="magri">Magri et al. 2009</Src>; Panzeri and colleagues call it quadratic extrapolation and fit the parabola by least squares <Src id="panzeri">Panzeri et al. 2007</Src>, which with exactly three points is the parabola through them. For this drawing’s evening the three points are {f2(xp.y[0])}, {f2(xp.y[1])} and {f2(xp.y[2])} bits, and the parabola reads {f2(xp.C)}. (c) The <strong>first-order correction</strong> subtracts the formula of section 3, using the count values actually seen in each row in place of N<sub>occ</sub>(s). Panzeri and colleagues call this the Miller–Madow estimate and note that it usually underestimates the excess, because values a row can take but has not yet shown are missed; the Panzeri–Treves correction estimates those missed values, and is not run here <Src id="panzeri">Panzeri et al. 2007</Src>.</Prose>

<div className="ninfo-statement">
<Prose><strong>Why the relabelled subtraction removes too much (first order).</strong> A relabelled row is a draw of N<sub>tr</sub> counts from the column totals of the table, because the labels no longer mean anything. The column totals mix all the rows, so their spread of values is at least as wide as any one informative row’s. At N<sub>tr</sub> draws they therefore fill at least as many values. By the formula of section 3, the relabelled excess is at least the real excess, and equal only when every row is the same as the column totals: no information. So subtracting it is exact when there is nothing to find, and at first order leaves a value at most the exact one when there is something. Conditions: the first-order expansion, and equal numbers of tries per signal.</Prose>
</div>

<Prose>The final runs: ten runs (seeds 2800 to 2809), 50 evenings each for every setting, against the exact value, in two worlds. In the <strong>informative world</strong> the mean knocks heard rise from 1 to 12 across the signals, as so far. In the <strong>uninformative world</strong> every signal has a mean of 6 knocks, so the exact MI is 0; the programs call it “null”.</Prose>

<ExcessPlot />

<Table caption="Mean minus the exact value (bits), 21 count values, mean of 500 evenings over ten final runs; in brackets the SD over evenings, the spread one study sees [ours]" headings={['world and tries per signal', 'plug-in', 'first-order correction', 'relabelled subtraction', 'extrapolation', 'confusion-table MI']} rows={['informative', 'null'].flatMap(w => [5, 20, 80, 640].map(n => [`${w === 'null' ? 'uninformative' : w}, ${n} tries`, ...['plug-in', 'first-order', 'relabelled', 'extrapolated', 'confusion'].map(a => { const v = c1(w).tries.find(t => t.n_tr === n).arms[a]; return v ? `${s3(v.mean - c1(w).exact)} (${f3(v.sd)})` : 'needs 10 tries'; })]))} />

<Prose>Five things to read. First, the plug-in excess was at least {down(Math.min(d1('informative', 20, 'plug-in'), d1('null', 20, 'plug-in')), 2)} bits at 20 tries or fewer in both worlds, and {up(Math.max(d1('informative', 640, 'plug-in'), d1('null', 640, 'plug-in')), 3)} or less at 640 (line L1 {held('L1')}). With nothing to find it was {f2(d1('null', 20, 'plug-in'))} bits at 20 tries: almost half the informative world’s true value, invented. Second, the relabelled subtraction stayed within {up(relNullWorst, 3)} of zero in the uninformative world from 10 tries. In the informative world it fell {f2(-d1('informative', 20, 'relabelled'))} bits below the exact value at 20 tries, as the statement above says (line L2 {held('L2')}). Third, the first-order correction left {s2(d1('informative', 20, 'first-order'))} at 20 tries and was within {up(Math.max(...['informative', 'null'].flatMap(w => [80, 160, 640].map(n => d1(w, n, 'first-order')))), 3)} from 80 tries (line L3 {held('L3')}). It removes too little at small N because rows with few tries have not yet shown all their values. Fourth, the extrapolation was within {up(extWorst, 3)} of the exact value on average from 20 tries (line L4 {held('L4')}). But one study’s value scattered more than with any other estimate (SD {f2(a1('informative', 20, 'extrapolated').sd)} bits at 20 tries, against {f2(a1('informative', 20, 'plug-in').sd)} for the plug-in). The repair that is right on average is the least steady in a single study. Fifth, fewer count values mean less excess and less information. Pooling the counts above 7 (8 values) cut the plug-in excess at 20 tries from {f2(d1('informative', 20, 'plug-in'))} to {f2(d1('informative', 20, 'plug-in', 8))} bits. It also lowered the exact value from {f3(EXACT)} to {f3(EXACT8)}: binning trades information for reliability.</Prose>

<Prose>Try every setting of the final runs. Each strip is one estimate’s spread over the 500 evenings, and the amber line is the exact value.</Prose>

<TableLab />

<Prose>Set the world to uninformative and the tries to 5: the plug-in sits far to the right, and the relabelled subtraction is centred on zero. Switch to the informative world at the same tries: the relabelled subtraction now sits left of the line. Raise the tries and every strip narrows onto the line, the plug-in last. A rule from these runs: quote an information value only beside the tries per stimulus and the number of response values, with a correction named and the spread across repeats. Check it on a world like your data where the answer is known, as this page does.</Prose>

<H2>{"5. A decoder’s answer, in bits"}</H2>

<Prose>A second route avoids the counted table: train a decoder, and measure how often it is right.</Prose>

<DecoderFigure />

<Prose>Read the top panel at the dashed line, a count of {ONE_COUNT}. Each curve is one signal’s chance of each count, and the blue one is highest there, so the decoder answers signal {dec.choice[ONE_COUNT] + 1}. This is the likelihood readout of <a href={popcode}>Neural Population Coding &amp; Tuning Curves</a> for one cell, the maximum-likelihood rule of <a href={mle}>Maximum Likelihood &amp; MAP Estimation</a>. Doing the same for every count fills the confusion table below it. The rows are the signal sent, the columns the decoder’s answer, and the amber diagonal its right answers. With the true curves the decoder is right {pc(dec.acc)} of the time, and its confusion table holds {f2(dec.mi)} bits. The counts hold {f2(dec.miCounts)} [ours, exact]. The chain S → K → Ŝ cannot gain information at any step, so a decoder’s table holds at most what the counts hold, given unlimited tries; Panzeri and colleagues state the same bound for “decoded” information <Src id="panzeri" at="eq. 8">Panzeri et al. 2007</Src>.</Prose>

<Prose>With 20 tries, the decoder is trained and scored on the same small set. We leave each try out in turn, estimate the means from the others, and decode it. Its confusion table is itself a counted table (8 × 8), and it has its own excess. In the uninformative world it held {f2(a1('null', 20, 'confusion').mean)} bits at 20 tries, where the truth is 0. In the informative world it stayed {f3(-d1('informative', 640, 'confusion'))} bits below the exact value even at 640 tries (line L5 {held('L5')}). A decoder’s table is a lower bound only when its own table is well sampled.</Prose>

<Prose>The shortest route of all turns the decoder’s accuracy into bits with the formula interfaces use (section 7). We call it <strong>accuracy turned into bits</strong>, the hand rule. From 40 tries up it gave about {f2(a1('informative', 640, 'accuracy bits').mean)} bits, at least {down(-Math.max(...[40, 80, 160, 640].map(n => d1('informative', n, 'accuracy bits'))), 2)} below the exact value (line L6 {held('L6')}). The decoder was right only {pc(a1('informative', 640, 'accuracy').mean)} of the time, but its errors were rarely far off: a wrong answer was usually a neighbouring speed, and that still carries information. The formula assumes that a wrong answer is equally likely to be any other signal. <strong>Accuracy is not information</strong>, and turned into bits under that assumption it can be far below the counts’ information.</Prose>

<H2>{"6. Timing: words and the exploding table"}</H2>

<Prose>Do spikes carry information in their timing, beyond their number? The classic way to ask is to treat the pattern of spikes in the window as the response.</Prose>

<WordsFigure />

<Prose>Cut the window into 8 bins and write 1 for a bin with a spike, 0 without (at most one spike counted per bin). The train becomes a <strong>word</strong>, here {WORD}, and its count is {WORD.split('').filter(x => x === '1').length}. There are 9 possible counts but 256 possible words, drawn to the same scale on the right. The counted table now has 256 columns, and by section 3 the excess grows with them.</Prose>

<FlyFigure />

<Prose>This is how the question was first answered without a model of the code. Strong, Koberle, de Ruyter van Steveninck and Bialek recorded the motion-sensitive cell H1 of a fly with a tungsten microelectrode near the cell. The fly was immobilised 13.24 cm from the screen of a display oscilloscope, where a fixed pattern of vertical stripes took a random walk sideways <Src id="strong">Strong et al. 1998</Src>. Read the drawing from the left: the screen and its stripes, the fly facing it, and the electrode entering the back of the head, behind the eye. The paper says only that the fly was immobilised; the rod waxed to its thorax is how the drawing shows that, and nothing is to scale. They repeated the same movie many times. Read the drawing’s raster in two directions. Down one moment, across repeats (the amber box): words that vary only because of noise, whose entropy is the noise entropy. Along the record (the dashed blue box): words that vary with the stimulus too, whose entropy is the total entropy. Information is total minus noise. They extrapolated each entropy in 1/size, as in section 4(b), and reported that H1 transmits information “at rates of up to 90 bits/s” <Src id="strong">Strong et al. 1998</Src>. That was one cell, recorded for many hours, which is why the method worked.</Prose>

<Prose>A study with tens of trials is in another position. We ran three worlds with 8 signals. In the <strong>rate world</strong> each signal sets a total, spread evenly over the bins, so the count carries everything and timing carries exactly nothing (exact timing extra {z3(c2('rate').exact_extra)} bits). In the <strong>timing world</strong>, pairs of signals share a total, one ramping up and one down, so timing carries {f3(c2('timing').exact_extra)} bits beyond the count. In the <strong>dead-time world</strong>, the rate world gets no spike in the bin after a spike. Its exact timing extra is {f3(c2('dead time').exact_extra)} bits, small but not zero. Each estimate below is the word’s value minus the count’s.</Prose>

<BinModelFigure />

<Prose>The rival needs no word table. The <strong>bin model</strong> keeps one spike probability per bin and signal: 8 numbers per signal, not 256. The drawing scores the word 00100110 under two signals with the same total. It scores higher under the rising signal, because two of its spikes are late. The <strong>decoder comparison</strong> decodes each held-out try twice, with the bin model and with the count alone, and compares how often each is right. Its question is narrower than information’s: does adding timing improve a decoder of this kind on held-out tries?</Prose>

<TimingPlot />

<Table caption="Timing extra (bits) by each estimate, and the decoder comparison; mean over 300 studies (ten final runs) [ours]" headings={['world and tries per signal', 'exact extra', 'plug-in', 'first-order correction', 'extrapolation', 'relabelled subtraction', 'decoder comparison: share of studies with bins ahead']} rows={['rate', 'timing', 'dead time'].flatMap(w => [20, 80, 640].map(n => { const t = t2(w, n); return [`${w}, ${n} tries`, z3(c2(w).exact_extra), s3(t.arms['plug-in'].mean), s3(t.arms['first-order'].mean), s3(t.arms.extrapolated.mean), s3(t.arms.relabelled.mean), pc(t.share_above_0)]; }))} />

<Prose>In the rate world the plug-in invented at least {down(Math.min(...[10, 20, 40, 80].map(n => t2('rate', n).arms['plug-in'].mean)), 2)} bits of timing information up to 80 tries. Even the extrapolation invented {down(Math.min(...[10, 20, 40, 80, 160].map(n => t2('rate', n).arms.extrapolated.mean)), 2)} bits or more up to 160 (line L7 {held('L7')}). It came near zero only at 640 tries ({s3(t2('rate', 640).arms.extrapolated.mean)}). The relabelled subtraction swung the other way, below zero, and in the timing world it stayed below zero up to 80 tries, where the true extra is {f3(c2('timing').exact_extra)}. The decoder comparison never showed a gain in the rate world on average, and bins were ahead in at most {upPc(shareRateMax)} of studies (line L8 {held('L8')}). In the dead-time world, where bins depend on each other and the bin model is the wrong kind of model, bins were ahead in at most {upPc(shareDeadMax)} of studies. It invented no timing there either (line L9b {held('L9b')}; this world and its check were planned before any run and checked once on pilot seeds before the final runs). In the timing world bins were ahead in {pc(t2('timing', 20).share_above_0)} of studies at 20 tries, {pc(t2('timing', 40).share_above_0)} at 40 and all of them from 160. Line L9 asked for at least 90 % from 20 tries; it {held('L9')}, with {pc(t2('timing', 20).share_above_0)} at 20 tries (the pilot had given 93 %).</Prose>

<Prose>Two cautions belong with that result. The decoder comparison detects; it does not measure. Its answer is a share of studies, not a number of bits, so a study that wants bits still needs the word table and enough trials to fill it. And finding no gain does not show that timing carries nothing. The dead-time world carries {f3(c2('dead time').exact_extra)} bits of timing that the bin model never found, because it is a different kind of dependence. What an engineer does differently: test a timing code by held-out decoding with and without timing before computing any word entropy, and treat a word-entropy “timing extra” from tens of trials as excess until shown otherwise. The opening’s “extra 0.6 bits” from such a study can be entirely what the plug-in invents. Panzeri and colleagues give the reason in general: a timing code has many more possible responses than a count, so without a correction there is “a danger of concluding that spike timing is important even when it is not” <Src id="panzeri">Panzeri et al. 2007</Src>.</Prose>

<Prose>For word tables they recommend one further step, not run on this page. Shuffle each bin’s values across the trials of the same stimulus: each bin keeps its own statistics, and the dependence between bins is removed. The shuffled words are as hard to sample as the real ones, so in a combination of the real and shuffled entropies most of the excess cancels. Used with one of the corrections, that estimate was unbiased in their simulation with about as many trials per stimulus as relevant responses, four times fewer than the best correction alone needed. They add that it becomes biased downward when bins depend strongly on each other, an absolute refractory period being their example <Src id="panzeri">Panzeri et al. 2007</Src>; the dead-time world above is such a case. Whether it would have rescued the word estimates here is untested.</Prose>

<H2>{"7. Bits per selection: the interface formula and its four assumptions"}</H2>

<Prose>From cells to devices. A speller shows a grid of keys and decides which one the user means from brain signals recorded while keys light up. The same table appears: the key meant against the key chosen. It now comes with a clock.</Prose>

<SpellerRigFigure />

<Prose>Follow the drawing from the screen. Rows and columns of keys light up in turn (here one row is lit), and the person watches the key they want. Cup electrodes on the scalp record the EEG while they watch. The leads run to the amplifier, which raises the small scalp signals, and to the analogue-to-digital converter (ADC), which samples them for the computer. In the computer two parts do the work, in the names Thompson and colleagues use. The <strong>transducer</strong> “acquires physiological signals and translates them into output signals”: here, a score for every key after every flash. The <strong>control interface</strong> turns those outputs into communication: here, it types the key with the highest score, and the letter appears on the screen <Src id="thompson">Thompson et al. 2014</Src>. Event-related potential spellers of this kind are among the interfaces their tutorial covers. Our model replaces the whole chain from scalp to score with one noisy number per key and repetition [choice].</Prose>

<SpellerFigure />

<Prose>The grid has 26 letters and a space, plus a backspace (⌫): N<sub>sym</sub> = 28. One selection starts with a pause of 2.0 s. Then come repetitions of 1.2 s each, in which the keys light up in turn [choice]. In our model every repetition gives every key a noisy score, and the intended key’s score is higher on average, by 1.5 noise standard deviations [choice]. The lower panel shows the mean score after each repetition. The intended key, J, pulls away from the others as repetitions accumulate, and the highest key at the end is chosen. More repetitions mean higher accuracy and a longer selection: t<sub>sel</sub> = 2.0 + 1.2 n<sub>rep</sub> seconds. In the <strong>neighbour-error world</strong>, the keys in J’s row and column (blue) light up with it half the time, so errors fall there.</Prose>

<Prose>The formula most reports use is Wolpaw’s. Thompson and colleagues print it as</Prose>

<Equation>{"\\begin{aligned}\\text{bits per selection} &= \\log_2 N_{\\text{sym}} + p_{\\text{acc}}\\log_2 p_{\\text{acc}}\\\\ &\\quad + (1-p_{\\text{acc}})\\log_2\\frac{1-p_{\\text{acc}}}{N_{\\text{sym}}-1},\\end{aligned}"}</Equation>

<Prose>multiplied by selections per minute for the <strong>formula’s rate</strong>. They state that it equals the mutual information only under four assumptions: a memoryless, stable channel; all keys equally likely to be meant; the same accuracy for every key; and errors spread evenly over the other keys <Src id="thompson">Thompson et al. 2014</Src>. The derivation is two lines. Under those assumptions, every column of the confusion table leaves the same uncertainty: −p log₂ p − (1 − p) log₂[(1 − p)/(N<sub>sym</sub> − 1)]. MI is log₂ N<sub>sym</sub> minus that. If errors are concentrated, that uncertainty is smaller at the same accuracy, so the formula is below the table’s MI. That is section 5’s gap. Below chance the formula is not MI; our programs set it to 0.</Prose>

<ConfusionPairFigure />

<Prose>The two tables have nearly the same accuracy, so the formula gives them nearly the same bits. The table headed “even errors” spreads its errors evenly (a faint coral haze), so its MI is the formula’s value. The table headed “neighbour errors” puts its errors in the intended key’s row and column (coral bands), and its MI is larger. Thompson and colleagues ask authors to report MI where possible and the formula only when data are too few. They add that they “do not recommend using ITR to optimize BCI performance”, because it tracks achieved performance poorly <Src id="thompson">Thompson et al. 2014</Src>.</Prose>

<H2>{"8. What a person can type: the backspace walk"}</H2>

<Prose>Bits per minute assume an ideal code that uses every bit. A person with a speller types letters, and a wrong letter must be deleted.</Prose>

<WalkFigure />

<Prose>Follow the top strip, copy-typing TRAIN. The rule: if a wrong letter stands at the end, the intended key is the backspace, otherwise the next letter. Selection 3 meant A but chose E: progress falls from 2 to 1. Selection 4 meant the backspace and got it: progress back to 2. Selection 6 meant I but chose the backspace, which deleted a correct A: progress falls again. Whatever the selection meant, a right choice moves progress up by one and a wrong choice down by one. This holds when letters and the backspace are chosen right equally often, ignoring an empty text. With accuracy p<sub>acc</sub>, progress grows by p<sub>acc</sub> − (1 − p<sub>acc</sub>) = 2p<sub>acc</sub> − 1 per selection on average, and a text of L letters takes L/(2p<sub>acc</sub> − 1) selections (Wald’s identity, for p<sub>acc</sub> above ½). This is the <strong>backspace walk</strong>:</Prose>

<Equation>{"\\begin{aligned}&\\text{typed bits per minute}\\\\ &\\quad= \\max(2p_{\\text{acc}} - 1,\\ 0)\\times \\log_2(N_{\\text{sym}}-1)\\times \\frac{60}{t_{\\text{sel}}}.\\end{aligned}"}</Equation>

<Prose>It is the same expression as the utility for a speller that Thompson and colleagues print, U = (2p − 1)b/c with b = log₂(N − 1) <Src id="thompson">Thompson et al. 2014</Src>; they credit it to Dal Seno and colleagues, whose paper we could not read. Our derivation stands on its own. The lower strip adds a confirm step: a wrong letter takes k = 2 right selections to clear. Progress per selection then becomes 1 − (k + 1)(1 − p<sub>acc</sub>), and k = 1 gives back 2p<sub>acc</sub> − 1.</Prose>

<RatesPlot />

<Prose>With even errors, simulated copy-typing (8,000 letters per run and setting) agreed with the walk formula within {upPc(L10gap)} wherever accuracy was at least 0.6 (line L10 {held('L10')}). With the confirm step it agreed within {upPc(Math.max(...R.E3.filter(r => r.errors === 'even' && r.typed_k2 && 1 - 3 * (1 - r.p_acc.mean) >= 0.2).map(r => Math.abs(r.typed_k2.mean / r.walk_k2.mean - 1))))} (line L13c {held('L13c')}; planned before any run and checked once on pilot seeds before the final runs). The formula’s rate was highest at {R.L11.formula_best} repetitions: {f1(bestF.formula.mean)} bits per minute at accuracy {f3(bestF.p_acc.mean)}. Typing was fastest at {R.L11.typed_best} repetitions: {f1(bestT.typed.mean)} bits per minute at accuracy {f3(bestT.p_acc.mean)}. At the formula’s best setting a person typed {f2(R.L11.difference.mean)} ± {f2(R.L11.difference.half)} bits per minute less than at the typing best (95 % t interval over the ten runs, <a href={tests}>Hypothesis Testing &amp; Confidence Intervals</a>; line L11 {held('L11')}). The difference is small here, because the walk formula and the formula’s rate meet as accuracy approaches 1. It grows wherever accuracy is lower. At 3 repetitions the formula’s rate was {f1(e3('even', 3).formula.mean)} and the typed rate {f1(e3('even', 3).typed.mean)}. At 2 repetitions the formula gave {f1(e3('even', 2).formula.mean)} bits per minute, and a person could have typed {f1(e3('even', 2).walk.mean)}.</Prose>

<Prose>With neighbour errors the two measures part completely. The confusion table’s MI per minute was highest at 3 or 4 repetitions ({f1(nb3.confusion.mean)} and {f1(nb4.confusion.mean)} bits per minute; the runs split {L13p['3']} to {L13p['4']}, and 3 minus 4 repetitions is {s3(L13d.mean)} ± {f3(L13d.half)} bits per minute, an interval that includes 0). There accuracy is {f2(nb3.p_acc.mean)} to {f2(nb4.p_acc.mean)}, and a speller with a backspace types {f1(nb3.walk.mean)} to {f1(nb4.walk.mean)} bits per minute. The formula’s rate stayed below the table’s MI at every setting (line L13 {held('L13')}). Information per minute is what an ideal code could pass, one that used the concentrated errors, for example by asking again among the neighbours. A speller with a plain backspace cannot use those bits.</Prose>

<Prose>Set the repetitions, the error world and the cost of clearing an error. The confusion table is one final run’s; the bars are means over the ten runs; the one-minute strip of selections (amber right, coral wrong) and the progress line under it are drawn from the model at that accuracy with a fixed seed, an illustration and not a final run.</Prose>

<SpellerLab />

<Prose>At 1 or 2 repetitions the formula’s bar is long and the walk’s is empty: bits that cannot be typed. At 15 the two bars are equal and short. Switch to neighbour errors: the confusion table’s bar is the longest at low repetitions, and in the one-minute strip progress drifts down. Switch to two selections per error and the walk’s bar shrinks most where accuracy is lowest.</Prose>

<H2>{"9. Accuracy from thirty selections"}</H2>

<Prose>Every rate above used the accuracy from 40,000 selections. A study usually measures it on a calibration block of a few dozen.</Prose>

<CalibrationFigure />

<Prose>The block shows one illustrative run of 30 selections at 4 repetitions; each square is one selection, amber when right. The accuracy it gives carries a wide interval (Wilson’s 95 % interval for a proportion), and the formula’s rate inherits it. The final runs drew 20,000 such blocks.</Prose>

<BlockPlot />

<Prose>At 4 repetitions the central 95 % of block estimates ran from {f1(E4a.q[0])} to {f1(E4a.q[4])} bits per minute around a true {f1(E4a.true)}, that is {pc(E4a.q[0] / E4a.true - 1).replace('-', '−')} to +{pc(E4a.q[4] / E4a.true - 1)} (line L14 {held('L14')}). A pair of blocks put 4 and 6 repetitions in the wrong order {pc(R.E4_reversed)} of the time. Thompson and colleagues ask for confidence bounds on accuracy, the chance level, and time per selection reported two ways: per selection and per correct selection <Src id="thompson">Thompson et al. 2014</Src>. The workload of using the device is a further outcome, measured with people and not simulated here. This page makes no claim about it.</Prose>

<div className="ninfo-branch">
<p className="ninfo-branch-head"><strong>Deeper.</strong> 10. Where this page meets Fisher information. Nothing later needs this section.</p>

<Prose><a href={popcode}>Neural Population Coding &amp; Tuning Curves</a> measured how finely many cells resolve a continuous stimulus by the Fisher information J. A sketch shows how J and MI relate, and where the link stops. MI = H(S) − H(S | response). For a continuous stimulus, take a readout that is unbiased and efficient (its error variance is 1/J) with errors close to Gaussian. This needs many cells and small errors. Then the uncertainty left after a response is about the entropy of a Gaussian of variance 1/J, ½ log₂(2πe/J), and</Prose>

<Equation>{"\\mathrm{MI} \\approx H(S) - \\tfrac12\\log_2\\!\\big(2\\pi e / J\\big)\\quad\\text{bits}."}</Equation>

<Prose>Two cautions. H(S) here is a differential entropy: its value depends on the unit S is measured in (degrees or radians), and J changes with the unit in the matching way, so the MI itself does not. And the sketch says nothing for this page’s eight discrete signals. There, errors are jumps between signals, not small Gaussian errors, and MI is computed from the table as in section 2. J keeps its meaning from the population-coding lesson.</Prose>
<p className="ninfo-branch-end">End of the deeper part.</p>
</div>

<H2>{"11. The answer"}</H2>

<Prose>What do the opening’s numbers mean? A number in bits is a property of a whole table of stimuli against responses, and every way of getting it from data has its own error. Counted from 20 tries of 8 signals with 21 count values, the plug-in was {s2(d1('informative', 20, 'plug-in'))} bits above a true {f2(EXACT)}, and {s2(d1('null', 20, 'plug-in'))} above a true 0. The opening’s 1.2 bits is such a number. Which repair: the relabelled subtraction is exact only with nothing to find ({s2(d1('informative', 20, 'relabelled'))} otherwise). The first-order correction removes about half the excess at 20 tries and works from about 80. The extrapolation is right on average from 20 tries but scatters most from study to study. For timing, the plug-in invented {f2(t2('rate', 80).arms['plug-in'].mean)} bits at 80 tries where there were none, and no repair came near the true zero below 640 tries. The simple rival, the decoder comparison, never favoured timing on average where there was none, though a single study had it ahead in up to {pc(shareRateMax)} of such studies ({pc(rateShare(20))} at 20 tries). It found the real gain in {pc(t2('timing', 20).share_above_0)} of studies at 20 tries, missing the planned bar of at least 90 % (line L9 failed), and in {pc(t2('timing', 40).share_above_0)} from 40 tries. It detects a gain but gives no bits, and finding no gain does not prove that timing carries nothing. Accuracy turned into bits (the hand rule) was {f2(a1('informative', 640, 'accuracy bits').mean)} bits against {f2(EXACT)}, because errors fell on neighbours. For the interface, typed bits per minute are (2p<sub>acc</sub> − 1) log₂(N<sub>sym</sub> − 1) per selection. The formula’s best setting ({R.L11.formula_best} repetitions) typed more slowly than the typing best ({R.L11.typed_best}). With neighbour errors the information per minute peaked (at 3 or 4 repetitions) where almost nothing could be typed. And <strong>a more accurate interface can communicate more slowly</strong>: at 15 repetitions {(100 * r15.p_acc.mean).toFixed(2)} % of selections were right, and typing ran at {f1(r15.typed.mean)} bits per minute, against {f1(bestT.typed.mean)} at {R.L11.typed_best} repetitions.</Prose>

<Table caption="Closing table: each measure, what it needs, and where it stood in the final runs [ours]" headings={['measure', 'what it needs', 'informative world, 20 tries (exact 0.863)', 'where it misleads']} rows={[
  ['plug-in (counted rule)', 'the counted table', `${f3(a1('informative', 20, 'plug-in').mean)} bits`, `invents ${f2(d1('null', 20, 'plug-in'))} bits with nothing to find; ${f2(t2('rate', 80).arms['plug-in'].mean)} bits of timing at 80 tries`],
  ['first-order correction', 'values seen per row', `${f3(a1('informative', 20, 'first-order').mean)} bits`, 'removes about half the excess at 20 tries'],
  ['relabelled subtraction', '20 relabellings', `${f3(a1('informative', 20, 'relabelled').mean)} bits`, 'removes too much whenever there is information'],
  ['extrapolation', 'halves and quarters', `${f3(a1('informative', 20, 'extrapolated').mean)} bits`, `widest scatter (SD ${f2(a1('informative', 20, 'extrapolated').sd)}); fails on words below 640 tries`],
  ['confusion-table MI', 'a held-out decoder', `${f3(a1('informative', 20, 'confusion').mean)} bits`, 'its own 8 × 8 excess with few tries'],
  ['accuracy turned into bits (hand rule)', 'accuracy only', `${f3(a1('informative', 20, 'accuracy bits').mean)} bits`, 'assumes even errors; far below when errors fall on neighbours'],
  ['decoder comparison (simple rival, timing)', 'two decoders, held-out tries', `bins ahead in ${pc(t2('timing', 20).share_above_0)} of timing-world studies (planned: 90 %, missed) and in ${pc(rateShare(20))} of studies with no timing to find`, 'detects, gives no bits; no gain does not prove no timing'],
  ['formula’s rate (interface)', 'accuracy and time per selection', `best at ${R.L11.formula_best} repetitions, ${f1(bestF.formula.mean)} bits/min`, 'counts bits a person with a backspace cannot type'],
  ['typed rate (backspace walk)', 'accuracy, time, correction rule', `best at ${R.L11.typed_best} repetitions, ${f1(bestT.typed.mean)} bits/min`, 'needs equal accuracy for letters and backspace'],
]} />

<Prose>What an engineer does differently: report an information value only with the trials per stimulus, the number of response values, the correction used and the spread across repeats, and check the procedure on a simulated world with a known answer. Test a timing code by held-out decoding with and without timing before any word entropy. Never turn accuracy into bits without saying how the errors fall. Report an interface by what can be typed with its correction rule, with time per selection, chance level and an interval on accuracy, and give bits per minute only as a labelled ideal-code figure with its four assumptions.</Prose>

<H2>{"12. The programs and the final runs"}</H2>

<Prose>The model, the final runs and the program that judges them. Every setting was fixed before the final seeds were run. Two choices were changed on pilot seeds before any success line was written, and both are stated here. First, the speller’s gain per repetition was raised from 0.9 to 1.5 noise SDs, because at 0.9 accuracy reached only 0.91 at 15 repetitions. Second, a first pilot decoder smoothed its count shares with a denominator that favoured the left-out try’s own signal, giving above-chance accuracy with nothing to find. It was replaced by the leave-one-out Poisson decoder below. Lines L9b and L13c were planned before any run and checked once on pilot seeds as program checks before the final runs, without tuning.</Prose>

<Program file="world.py" />
<Program file="finals.py" />
<Program file="judge.py" />

<Prose>The final runs took about {Math.round(R.seconds / 60)} minutes of processor time. The <a href={files + 'README.md'}>README</a> lists every file, <a href={files + 'data-provenance.md'}>data-provenance.md</a> where every setting comes from, and <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is the whole printout.</Prose>

<Output file="judge.stdout.txt (the success lines)">{R.lines.map(l => `${l.id.padEnd(5)}${l.pass ? 'YES' : 'FAILED'}  ${l.text}\n      ${l.numbers}`).join('\n') + `\n\n${passed} of ${R.lines.length} lines hold.`}</Output>

<H2>{"Practice"}</H2>
<Prose>Tasks 3 and 5 need a few lines of Python (the page’s <code>world.py</code> helps); the others need paper. Every task about knocks or spellers is about the model.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A small table by hand"}</H3>
<Prose>Two signals, A and B, are tried 12 times each; the counts take the values 0 to 3. Signal A gave the values 0, 1, 2, 3 on 5, 4, 2 and 1 tries; signal B on 1, 2, 4 and 5 tries. Compute the plug-in MI and the first-order correction, and say whether a positive corrected value should be believed.</Prose>
<details><summary>Hint</summary><Prose>Joint shares are counts ÷ 24; the column totals are all 6/24. MI = H(S) + H(K) − H(S, K). For the correction, every row and the whole table use 4 values; N = 24.</Prose></details>
<details><summary>Solution</summary><Prose>H(S) = 1 bit, H(K) = 2 bits, and H(S, K) = −Σ (n/24) log₂(n/24) over the counts 5, 4, 2, 1, 1, 2, 4, 5, which gives 2.784 bits. So the plug-in is 1 + 2 − 2.784 = 0.216 bits. The first-order excess is [(4 − 1) + (4 − 1) − (4 − 1)] / (2 × 24 × ln 2) = 3 / 33.27 = 0.090 bits, leaving 0.126 bits. With 12 tries per signal and 4 values (a ratio of 3), the correction itself is uncertain: the page’s runs show the first-order correction still leaving an excess at small numbers of tries, and one study’s spread of about a tenth of a bit. A value of 0.126 bits is not clearly above zero. A relabelling test (are 20 relabelled plug-in values below 0.216?) would say whether there is anything at all.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The formula against the walk"}</H3>
<Prose>A speller has 6 keys (5 symbols and a backspace), an accuracy of 0.9 and 7 s per selection, with even errors. Compute the formula’s rate and the typed rate with a backspace, in bits per minute, and explain why they differ, and why only a little.</Prose>
<details><summary>Hint</summary><Prose>Selections per minute are 60/7. Bits per typed letter are log₂ 5.</Prose></details>
<details><summary>Solution</summary><Prose>Formula: log₂ 6 + 0.9 log₂ 0.9 + 0.1 log₂(0.1/5) = 2.585 − 0.137 − 0.564 = 1.884 bits per selection, so 1.884 × 60/7 = 16.1 bits per minute. Walk: (2 × 0.9 − 1) × log₂ 5 × 60/7 = 0.8 × 2.322 × 8.571 = 15.9 bits per minute. The formula counts the information in every selection, wrong ones included. The walk counts letters that stay in the text, each worth log₂ 5 bits, with one key spent on the backspace. At 90 % accuracy the two nearly meet. At lower accuracy the walk falls much faster and reaches zero at 50 %, where the formula is still positive.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Plan the trials, choose the bins"}</H3>
<Prose>A cell’s counts in the planned window take about 15 values. Using Magri and colleagues’ ratios with their condition, how many trials per stimulus would the plug-in need, and how many a corrected estimate? Then, in the page’s informative world, pool the counts into 4 groups of nearly equal overall probability and compute the exact MI. What does the binning cost, and what does it buy?</Prose>
<details><summary>Hint</summary><Prose>Use <code>W.exact_table(W.MEANS['informative'], 20) / 8</code>, cut where the cumulative column total first passes 0.25, 0.5 and 0.75, sum the columns within each group, and call <code>W.mi_of_table</code>.</Prose></details>
<details><summary>Solution</summary><Prose>The ratios were about 100 trials per response value for the plug-in and about 3 for the corrections, so about 1,500 and about 45 trials per stimulus. They held in their simulation of LFP power with 36 values, not necessarily for spike counts, so a simulation like this page’s is needed to check. Cutting at the cumulative totals gives the groups 0–3, 4–6, 7–10 and 11 or more knocks, with overall shares 0.30, 0.23, 0.27 and 0.19. Their exact MI is 0.737 bits against 0.863 with 21 values: 0.13 bits lost. In exchange there are 4 values in place of 21, so the excess, which grows with the number of values used, is much smaller at the same trials, and about 12 trials per stimulus reach a ratio of 3.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. “Timing adds 0.6 bits”"}</H3>
<Prose>A fictional report: 30 trials of each of 6 stimuli, spike trains cut into words of 10 bins of 3 ms, and “the word carries 0.6 bits more than the count”, computed by the plug-in. Say what the number can be made of, and design the analysis that could support a timing code.</Prose>
<details><summary>Hint</summary><Prose>Count the possible words, compare with the trials, and recall what the page’s rate world showed at a similar number of trials.</Prose></details>
<details><summary>Solution</summary><Prose>Ten bins give up to 1,024 words against 30 trials per stimulus, a ratio near 0.03. The excess is then of the order of a bit or more, and in the page’s rate world, with 256 words, the plug-in invented over a bit of timing at 10 to 40 trials. So 0.6 bits can be pure excess. An analysis that could support timing: (1) the decoder comparison, held-out decoding with a bin model (or another model of timing) against the count, with the share or a test across folds and stimuli; (2) a simulated control world with the recorded counts and no timing, analysed the same way, to see how much the procedure invents; (3) only then a corrected word estimate, with fewer bins and more trials, reported with its spread. Even a positive decoder comparison gives no number of bits, and a negative one does not prove that timing carries nothing.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. A neighbour-error table"}</H3>
<Prose>A 5-key interface is right 75 % of the time, and every error picks the next key in order (the fifth key’s errors go to the first). Compute the MI of this confusion table and the formula’s bits per selection, and explain the gap.</Prose>
<details><summary>Hint</summary><Prose>Each row has two non-zero cells, 0.75 and 0.25; every column also has 0.75 and 0.25 from two rows. Keys are meant equally often.</Prose></details>
<details><summary>Solution</summary><Prose>The column totals are equal, so H(chosen) = log₂ 5 = 2.322 bits. Each row has H = −0.75 log₂ 0.75 − 0.25 log₂ 0.25 = 0.811 bits, so MI = 2.322 − 0.811 = 1.511 bits per selection. The formula gives 2.322 + 0.75 log₂ 0.75 + 0.25 log₂(0.25/4) = 2.322 − 0.311 − 1.000 = 1.011 bits. The formula assumes that a wrong choice could be any of the 4 other keys. Here a wrong choice is always the next key, so seeing the choice still pins the intended key down to two candidates. The 0.5 bits of difference is information an interface could use, for example by asking again between the two, which a plain backspace does not.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Two interfaces, an expensive correction"}</H3>
<Prose>Two interfaces with 30 keys and even errors. A is right 98 % of the time at 10 s per selection; B is right 86 % at 4 s. Clearing an error takes 3 right selections (delete, confirm, confirm again), and retyping the letter afterwards is ordinary progress, not part of the clearing. Which types more letters per minute, and at what accuracy would B stop typing at all?</Prose>
<details><summary>Hint</summary><Prose>Use progress per selection 1 − (k + 1)(1 − p) with the right k, then multiply by selections per minute.</Prose></details>
<details><summary>Solution</summary><Prose>With k = 3, progress per selection is 1 − 4(1 − p). A: 1 − 4 × 0.02 = 0.92 letters per selection × 6 selections per minute = 5.5 letters per minute. B: 1 − 4 × 0.14 = 0.44 × 15 = 6.6 letters per minute. B is faster despite being less accurate. It stops when 1 − 4(1 − p) = 0, at p = 0.75. A correction cost of 3 makes accuracy matter far more than a backspace alone would. With k = 1, B would type (2 × 0.86 − 1) × 15 = 10.8 letters per minute.</Prose></details>
</div>

<H2>{"Further learning"}</H2>

<Prose>Thompson and colleagues (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4185283/">Performance measurement for brain-computer or brain-machine interfaces: a tutorial</a>. What to report for an interface, with the formula’s assumptions and the efficiency and utility metrics.</Prose>
<Prose>Magri and colleagues (2009), <a href="https://doi.org/10.1186/1471-2202-10-81">A toolbox for the fast information analysis of multiple-site LFP, EEG and spike train recordings</a>. The repairs of section 4, with a worked simulation.</Prose>
<Prose>Panzeri and colleagues (2007), <a href="https://doi.org/10.1152/jn.00559.2007">Correcting for the sampling bias problem in spike train information measures</a>. A short review of where the excess comes from, the main corrections compared on simulated cortical spike words, and the shuffling step for words and populations.</Prose>

<H2>{"Technical references"}</H2>

<Prose>Read on 27 December 2026; Panzeri et al. 2007 and the experimental details of Strong et al. read again on 29 December 2026. Only short quoted fragments of running text are printed from these sources; every number taken from them is in their running text, not read off a table or figure.</Prose>
<ul className="ninfo-references">
<li id="ref-thompson">Thompson, D. E., Quitadamo, L. R., Mainardi, L., Laghari, K. ur R., Gao, S., Kindermans, P.-J., Simeral, J. D., Fazel-Rezai, R., Matteucci, M., Falk, T. H., Bianchi, L., Chestek, C. A. and Huggins, J. E. (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4185283/">Performance measurement for brain–computer or brain–machine interfaces: a tutorial</a>, Journal of Neural Engineering 11:035001 (the text in PubMed Central). The formula and its four assumptions, the recommendations quoted in sections 7 and 9, the transducer and control interface of section 7, and the utility expression for a speller as printed there.</li>
<li id="ref-magri">Magri, C., Whittingstall, K., Singh, V., Logothetis, N. K. and Panzeri, S. (2009), <a href="https://doi.org/10.1186/1471-2202-10-81">A toolbox for the fast information analysis of multiple-site LFP, EEG and spike train recordings</a>, BMC Neuroscience 10:81. The ratio of trials to response values, the extrapolation, the bootstrap (relabelled) correction.</li>
<li id="ref-panzeri">Panzeri, S., Senatore, R., Montemurro, M. A. and Petersen, R. S. (2007), <a href="https://doi.org/10.1152/jn.00559.2007">Correcting for the sampling bias problem in spike train information measures</a>, Journal of Neurophysiology 98:1064–1072 (free to read at the publisher; read in a browser). The leading bias term (their eq. 4), the two-stimulus example of section 3, the ratios of trials to relevant responses, the Miller–Madow and Panzeri–Treves corrections, quadratic extrapolation, the bound on decoded information (their eq. 8), the warning about timing codes and the shuffling step of section 6.</li>
<li id="ref-ince">Ince, R. A. A., Mazzoni, A., Petersen, R. S. and Panzeri, S. (2010), <a href="https://doi.org/10.3389/neuro.01.011.2010">Open source tools for the information theoretic analysis of neural data</a>, Frontiers in Neuroscience 4:62. The limited-sampling bias described for an uninformative simulated neuron; it agrees with the account of section 3.</li>
<li id="ref-strong">Strong, S. P., Koberle, R., de Ruyter van Steveninck, R. R. and Bialek, W. (1998), <a href="https://arxiv.org/abs/cond-mat/9603127">Entropy and information in neural spike trains</a>, arXiv cond-mat/9603127v2 (published in Physical Review Letters 80:197, 1998; the arXiv text was read). Words, the extrapolation in data size, the fly H1 experiment (tungsten microelectrode, the fly immobilised 13.24 cm from a display oscilloscope, stripes on a random walk) and its rate of up to 90 bits/s.</li>
</ul>
<Prose>Not read, and what each would have checked: Wolpaw, Ramoser, McFarland and Pfurtscheller (1998), <a href="https://doi.org/10.1109/86.712231">EEG-based communication: improved accuracy by response verification</a>, IEEE Transactions on Rehabilitation Engineering 6:326–333, the formula’s origin (the formula is printed as Thompson and colleagues give it); Dal Seno and colleagues (2010), <a href="https://doi.org/10.1109/TNSRE.2009.2032642">The utility metric</a>, IEEE Transactions on Neural Systems and Rehabilitation Engineering 18:20–28, the origin of the speller utility (behind a subscription we do not have); Panzeri and Treves (1996), <a href="https://doi.org/10.1080/0954898X.1996.11978656">Analytical estimates of limited sampling biases in different information measures</a>, Network 7:87–107, the Bayesian estimate of missed values behind the Panzeri–Treves correction (named only, as Panzeri et al. 2007 describe it). The over-correction statement of section 4, the backspace walk and the sketch of section 10 are written out here.</Prose>

<H2>{"Readiness and next study"}</H2>

<Prose>You can now compute entropy and mutual information from a table of stimuli against responses and say what one count tells; explain why the plug-in from few trials is too large and what the excess grows with; say what the first-order correction, the relabelled subtraction and the extrapolation each assume and where each failed here; explain why a word table explodes and why a timing claim from tens of trials needs the decoder comparison first, which detects a gain but gives no bits; and say why accuracy turned into bits is not information. You can also derive the interface formula from MI under its four assumptions, derive the backspace walk, and explain why a more accurate setting can type more slowly. The simple rivals stand where they stood: the plug-in invents information whenever trials are few, accuracy turned into bits is far below the information when errors fall on neighbours, the decoder comparison beats every repair on timing, and the typed rate, not the formula’s rate, says what a person can write.</Prose>

<Prose>In one line: information is a property of a table, and any number in bits needs its trials, its response values, its correction and, for an interface, its correction rule beside it.</Prose>

<Prose>Lessons that continue from here: <a href={encoding}>Neural Encoding Models: GLMs, Point Processes and Receptive Fields</a> for models of timing richer than the bin model, and <a href={decoding}>Movement, Speech &amp; Sensory-State Decoding</a> for decoders built for devices. Before this: <a href={mutual}>Mutual Information &amp; Information Bottleneck</a>, <a href={popcode}>Neural Population Coding &amp; Tuning Curves</a>, and for chance level and criteria in perception, <a href={psycho}>Psychophysics and Signal Detection for Neural Engineering</a>; for trials against animals, <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a>.</Prose>

</div>,
};
