import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CellZoomFigure } from '../../components/lesson-labs/population-coding-reading-flow/PopRigFigures.jsx';
import { BiasFigure, CoverageFigure, ErrorVsNFigure, ExperimentFigure, FlankFigure, GapsFigure, HillFigure, InfoCurveFigure, LimitFigure, NoiseCausesFigure, ReadoutsFigure, RingFigure, ShuffleFigure, TuningFromTrialsFigure, WidthFigure } from '../../components/lesson-labs/population-coding-reading-flow/PopFigures.jsx';
import { ReadoutLab, SharedNoiseLab } from '../../components/lesson-labs/population-coding-reading-flow/PopLabs.jsx';
import { Table } from '../../components/lesson-labs/population-coding-reading-flow/PopShared.jsx';
import { results } from '../population-coding-results.js';
import { DEG, faces, meterJ } from '../population-coding-model.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/population-coding/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const probability = topic('probability-distributions-bayes-theorem'), spikes = topic('spike-trains-local-field-potentials-neural-population-activity'), mle = topic('maximum-likelihood-map-estimation'), irt = topic('item-response-theory-irt-1pl-2pl-3pl-models'), psycho = topic('psychophysics-and-signal-detection-for-neural-engineering'), regression = topic('linear-logistic-regression'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), signalling = topic('neurons-synapses-neural-signaling'), states = topic('internally-generated-states-neural-correlates-of-behavior'), manifolds = topic('dimensionality-reduction-manifold-analysis-for-neural-data'), information = topic('neural-information-measures-and-communication-metrics'), encoding = topic('neural-encoding-models-glms-point-processes-and-receptive-fields'), decoding = topic('movement-speech-sensory-state-decoding'), tests = topic('hypothesis-testing-confidence-intervals');

/* Every simulated number is read from the results module (written from the final runs by judge.py)
 * and rounded once, here. */
const R = results;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3), f4 = v => v.toFixed(4);
const e1c = N => R.E1.find(c => c.N === N), e1 = (N, arm) => e1c(N).arms[arm].rms.mean, b1 = N => e1c(N).bound_mean;
const FL = 'fitted line, 2000 past trials';
const h = N => R.E1h.find(c => c.N === N);
const e2 = u => R.E2.find(c => c.unevenness === u);
const e3 = (N, dt, nu) => R.E3.find(c => c.N === N && c.dt === dt && c.nu === nu);
const e4 = (noise, N) => R.E4.find(c => c.noise === noise && c.N === N);
const e5 = noise => R.E5.find(c => c.noise === noise).arms;
const line = id => R.lines.find(l => l.id === id), held = id => (line(id).pass ? 'held' : 'failed');
const passed = R.lines.filter(l => l.pass).length;
const pct = v => `${(100 * v).toFixed(0)}%`;
const upPct = v => `${Math.ceil(100 * v - 1e-9)}%`;
/* derived numbers, unrounded */
const tieWorst = Math.max(...R.E1.map(c => Math.abs(c.arms['vector sum'].rms.mean / c.arms['likelihood readout'].rms.mean - 1)));
const boundWorst = Math.max(...[16, 32, 64, 128, 256].map(N => e1(N, 'likelihood readout') / b1(N) - 1));
const brightRatio = [16, 32, 64, 128, 256].map(N => e1(N, 'brightest meter') / e1(N, 'likelihood readout'));
const fall = e1(256, 'likelihood readout') / e1(16, 'likelihood readout');
const vs8 = e2(0.8).bias['vector sum'], lk8 = e2(0.8).bias['likelihood readout'];
const vsWorst8 = Math.max(...vs8.map(b => Math.abs(b.mean))), lkWorst8 = Math.max(...lk8.map(b => Math.abs(b.mean)));
const oneJ = Array.from({ length: 3601 }, (_, i) => [-180 + i * 0.1, meterJ((-180 + i * 0.1) * DEG, 0, 0.25)]).reduce((a, b) => (b[1] > a[1] ? b : a));
const g16 = R.E3.filter(c => c.N === 16 && c.dt === 0.05), best16 = g16.reduce((a, b) => (b.rms.mean < a.rms.mean ? b : a));
const fl1024mist = e4('mist', 1024).arms[FL].mean;
const ridgeTop = R.ridge_top_picks, ridgePicks = R.ridge_picks;

export default {
  title: 'Neural Population Coding & Tuning Curves',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="pop-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Spike Trains, Local Field Potentials & Neural Population Activity (a spike count in a window, the Poisson count and its Fano factor) and Probability Distributions & Bayes’ Theorem (Bayes’ rule, the Poisson distribution). Maximum likelihood and d′ are used and linked, not taught again.">Learn how many unreliable neurons can carry one reliable number: tuning curves built from repeated trials, the population response, four ways to read a direction from it, Fisher information as slope over spread, where that bound stops, and why noise shared by all the cells decides the limit while its size in correlation does not.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10 and the answer in section 13. Section 11 (marked “Deeper”) can be skipped; nothing later needs it.</Prose>

<Prose>A cell in the motor cortex of a monkey fires a few more spikes when the arm reaches one way than another, and on any single reach its count wobbles by about as much as that difference. Can a reader of many such unreliable cells say where the arm went, and how well? And what decides how well: the number of cells, how their preferred directions are spread, how broadly each one is tuned, or noise they share?</Prose>

<Prose>This page asks the question of a stand-in that we can run as often as we like. A ring of light meters on a pole counts clicks for a quarter of a second, more when a walker’s lantern stands in front of a meter. The keeper sees only the counts and has to say where the lantern is. <strong>Nothing on the page is a claim about real light meters, and every number about them is invented</strong>; the meters stand for cells, the lantern for a stimulus or a reach direction, a meter’s click count for a cell’s spike count in a window. Where real cells are quoted, the paper is named. The page marks where each number comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, <strong>[choice]</strong> for a setting we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<Prose>In brief. Yes: with noise that is independent from meter to meter, a fixed window (0.25 s) and a fixed set of tuning curves, the error of the best readout fell from {f1(e1(8, 'likelihood readout'))}° with 8 meters to {f1(e1(128, 'likelihood readout'))}° with 128, one quarter at 16 times as many, as one over the square root of the number says [ours]. The plain <strong>vector sum</strong>, in which every meter votes for the way it faces with its count, was as good as the best readout (within {upPct(tieWorst)}) <strong>on an even ring of meters with the same tuning shape and peak rate, under independent noise</strong>; with unequal peak rates it was {f2(h(32).ratio_median)} times worse at 32 meters (median over ten rings), and with meters bunched on one side it was pulled up to {f1(vsWorst8)}° towards the bunch. <strong>The brightest meter</strong>, the hand rule, was {f1(Math.min(...brightRatio))} to {f1(Math.max(...brightRatio))} times worse than the best readout from 16 meters up; <strong>the fitted line</strong> (least squares on past trials) was close behind the best everywhere once its regularisation was searched widely; <strong>the fixed guess</strong>, always the same direction, is off by {f1(e1(32, 'fixed guess'))}° RMS. The most active meter is not the most useful one for small turns: one meter’s Fisher information is zero at its preferred direction and largest {f1(Math.abs(oneJ[0]))}° either side. And the limit is set by shared noise of one shape only: a sway of the pole that turns every meter’s view by 3° kept the error above 3° however many meters were added, although its pairwise correlations were too small to measure on 3,000 trials, while a mist that dimmed all meters together correlated them at {f2(e4('mist', 256).corr_mean.mean)} and cost almost nothing.</Prose>

<H2>{"1. One cell, many reaches"}</H2>

<Prose>Start with the biology. Georgopoulos and colleagues recorded single cells in the motor cortex of monkeys while the monkeys made arm movements in eight directions, 45° apart. A cell fired most for one direction and less for the others, falling off gradually. In the words of a later review by Mahan and Georgopoulos, such tuning “is broad and is readily captured by a cosine tuning function” <Src id="mahan">Mahan and Georgopoulos 2013</Src>. The 1982 paper’s own summary gives the counts: of 606 cells related to movements of the upper arm, 323 were active in the task and studied in detail, and 241 of those (74.6%) changed their firing in an orderly way with the direction; in about three-quarters of the 241, the firing fitted a cosine of the angle between the movement and the cell’s preferred direction <Src id="georgopoulos">Georgopoulos et al. 1982, abstract</Src>. So a quarter of the active cells were not tuned, and a quarter of the tuned ones were not cosines. The same review adds a caution worth keeping beside the word cosine: it notes that “it is possible to attribute the wide presence of cosine tuning (i.e., a tuning midwidth of 90°) to the use of 8 movement directions”.</Prose>

<ExperimentFigure />

<Prose>The drawing is our own schematic, not the 1982 apparatus, and its spikes are those of an invented cell [ours]. What it shows is the design: one quantity is varied (the reach direction, eight values), one cell is recorded, and its spikes are counted in a window, here the first 0.25 s of each trial (the shaded band). Every direction is repeated over many trials, because one trial says little. Where do the spikes come from? The next drawing zooms into the cortex under the wire.</Prose>

<CellZoomFigure />

<Prose>Motor cortex, like the rest of the neocortex, is a sheet of six layers, I at the surface to VI at the bottom; the large pyramidal cells of layer V send their axons out of the cortex, and their apical dendrites climb to the surface. The wire’s bare tip sits beside one such cell. Read the trace under it: each tall downward spike is that cell firing, because a spike’s voltage at the tip falls off fast with distance, so the farther cell’s spikes stay small. Counting the tall spikes in the shaded first quarter of a second gives the count K for that trial. Counting spikes in a window is the step <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> teaches; this page takes the count K in a window Δt (seconds) as given.</Prose>

<Prose>Stack the counts of many trials at each direction and take their mean: that mean, drawn against the direction, is the cell’s <strong>tuning curve</strong>.</Prose>

<TuningFromTrialsFigure />

<Prose>A tuning curve is a <strong>conditional mean</strong>: the expected count given the stimulus, E[K | direction]. It summarises the cell, and it hides as much as it shows, so it is always drawn or quoted with two more things: the spread of counts around it, and the window it was counted in. For a Poisson count the variance equals the mean (<a href={probability}>Probability Distributions &amp; Bayes’ Theorem</a>, section 7), so the spread at the top is about √10 clicks on a mean of 10: about as large as the curve’s whole swing. The <strong>preferred direction</strong> is where the mean is highest. It is not the only direction the cell answers: this one still fires at 90° off its preference, above its baseline over half the circle.</Prose>

<H2>{"2. A ring of meters"}</H2>

<Prose>One count at one trial could have come from two directions, one on each side of the cell’s peak. A second cell with another preference breaks the tie. Here is the stand-in, with eight meters.</Prose>

<RingFigure />

<Prose>Meter i faces direction ξ<sub>i</sub>; the lantern stands at ξ. Every meter has the same bump [choice], shifted to its own face:</Prose>

<Equation>{"R_i(\\xi) = R_0 + R_{\\max}\\, e^{\\,\\nu(\\cos(\\xi-\\xi_i)-1)}"}</Equation>

<Prose>clicks per second, with R<sub>0</sub> = 2, R<sub>max</sub> = 40 and ν = 1, and in a window Δt = 0.25 s meter i gives a Poisson count K<sub>i</sub> with mean Δt·R<sub>i</sub>(ξ). R<sub>0</sub> is a glow from the sky that every meter sees; ν sets how broad the bump is (ν = 1 is broad, close to a cosine; a larger ν is a hood that narrows the meter’s view). How the preferred directions are spread around the ring is the population’s <strong>coverage</strong>. One trial gives one count from every meter: a noisy hill whose top sits near the lantern.</Prose>

<HillFigure />

<Prose>The same lantern on another trial gives other bars. The keeper’s job is to turn one hill into one angle.</Prose>

<H2>{"3. Four ways to read the counts"}</H2>

<Prose>Four readouts, each named after what it computes, all applied to the same trial:</Prose>

<ReadoutsFigure />

<ul>
<li><strong>The brightest meter</strong>: the facing direction of the meter with most clicks; ties are broken at random. The hand rule. In tissue, “the most active cell”.</li>
<li><strong>The vector sum</strong>: every meter is an arrow along its facing direction, as long as its clicks minus the glow (K<sub>i</sub> − R<sub>0</sub>Δt); the answer is the direction of their sum. This is Georgopoulos’s <strong>population vector</strong>, described in the review as “the vectorial average of preferred directions weighted by the change in cell activity” <Src id="mahan">Mahan and Georgopoulos 2013</Src>. The counted rule.</li>
<li><strong>The fitted line</strong>: least squares from the counts to the cosine and sine of the direction, learned on 2,000 past trials whose directions were known, with a ridge penalty chosen on a quarter of them (<a href={regression}>Linear &amp; Logistic Regression</a>). The answer is the angle of the predicted (cosine, sine). The fitted rival: it uses no tuning curves, only examples.</li>
<li><strong>The likelihood readout</strong>: Bayes’ rule over directions. Given the tuning curves and independent Poisson counts, the log probability of the counts if the lantern were at ξ is a sum over meters; with a flat prior, the log posterior is the same up to a constant:</li>
</ul>

<Equation>{"\\log p(\\xi \\mid K) = \\sum_i K_i \\log R_i(\\xi) - \\Delta t \\sum_i R_i(\\xi) + c"}</Equation>

<Prose>where c does not depend on ξ.</Prose>

<Prose>Its peak, searched over 720 directions, is the answer: the posterior peak, which with a flat prior is also the maximum-likelihood estimate of <a href={mle}>Maximum Likelihood &amp; MAP Estimation</a>. It uses everything the model knows, and it assumes three things the others do not: that the tuning curves are known, that the meters’ noise is independent, and that nothing else (mist, sway) moves the counts. The fifth answer is <strong>the fixed guess</strong>, always the same direction, which needs nothing at all. The program that produced the trial of the drawing:</Prose>

<Program file="one_trial.py" />
<Output file="one_trial.stdout.txt">{`meter faces (deg)  expected clicks  clicks this trial
          -157.5             1.86                  3
          -112.5             2.16                  2
           -67.5             3.73                  5
           -22.5             7.26                 10
            22.5            10.41                 10
            67.5             8.63                  5
           112.5             4.69                  3
           157.5             2.50                  2

readout                         answer (deg)   error (deg)
brightest meter                        -22.5          52.5
vector sum                               2.0          28.0
likelihood readout                       2.0          28.0
fitted line (2000 past trials)           1.1          28.9

Fisher information at 30 deg: J = 14.89 rad^-2, so 1/sqrt(J) = 14.8 deg
(the smallest RMS error an unbiased readout can reach, as counts grow; one trial is one draw)`}</Output>

<Prose>On this trial three readouts land near 2°, 28° from the lantern, and the brightest meter picks one of two tied meters. One trial is one draw: the meter facing 67.5° happened to give 5 clicks where it expects 8.6. Whether a readout is good is a question about many trials. Try it: which readout is closest over 100 trials, and what moves that answer?</Prose>

<ReadoutLab />

<Prose>With 32 even meters of the default width the vector sum and the likelihood readout land on nearly the same answers and the brightest meter is far behind. Narrow the meters with few meters and a short window, and large errors appear; make the ring uneven, and the vector sum leans towards the crowded side. The next sections measure each of these on 200,000 trials per setting.</Prose>

<H2>{"4. How the error falls with the number of meters"}</H2>

<Prose>Every cell below is the RMS error in degrees over ten final runs (seeds 1900 to 1909) of 20,000 trials each, lantern anywhere on the circle, even ring, ν = 1, window 0.25 s, independent (Poisson) noise only. The bound 1/√J is section 6’s; read it for now as the error the best unbiased readout can approach.</Prose>

<ErrorVsNFigure />

<Table caption="RMS error (degrees) by readout and number of meters; mean of ten runs; even ring, ν = 1, window 0.25 s, own noise [ours]" headings={['meters N', 'fixed guess', 'brightest meter', 'vector sum', 'likelihood readout', 'fitted line (2,000 past trials)', 'fitted line (200 past trials)', 'bound 1/√J']} rows={R.E1.map(c => [String(c.N), f1(c.arms['fixed guess'].rms.mean), f1(c.arms['brightest meter'].rms.mean), f2(c.arms['vector sum'].rms.mean), f2(c.arms['likelihood readout'].rms.mean), f2(c.arms[FL].rms.mean), f2(c.arms['fitted line, 200 past trials'].rms.mean), f2(c.bound_mean)])} />

<Prose>Three things to read. First, several unreliable meters do support a reliable estimate: the likelihood readout’s error at 256 meters is {f3(fall)} of its error at 16, close to the 0.25 that 1/√N predicts for 16 times as many (line L4 {held('L4')}), and from 16 meters up it is within {upPct(boundWorst)} of the bound (line L1 {held('L1')}). That holds under three conditions together: independent noise, a fixed window, and a fixed set of tuning curves. Second, the vector sum ties the likelihood readout at every count, within {upPct(tieWorst)} (line L2 {held('L2')}), and section 11 shows why: on an even ring of meters with the same bump and peak rate it computes almost the same thing. Third, the brightest meter stalls: it can only ever answer with a facing direction, and noise makes it pick a neighbour often, so it stays {f1(Math.min(...brightRatio))} to {f1(Math.max(...brightRatio))} times worse from 16 meters up (line L3 {held('L3')}). The fitted line needs past data to do as well: with 200 past trials it was {f2(e1(16, 'fitted line, 200 past trials'))}° at 16 meters against {f2(e1(16, FL))}° with 2,000.</Prose>

<Prose>Real cells do not all have the same peak rate. In ten rings whose peak rates were drawn from a lognormal spread (SD of the log 0.5, mean 40 clicks/s) [choice], the tie broke: the vector sum weighs loud meters more, whatever direction they face.</Prose>

<Table caption="Unequal peak rates: RMS error (degrees), median over ten rings (one per run), even ring, ν = 1, window 0.25 s [ours]" headings={['meters N', 'vector sum', 'vector sum on counts divided by each meter’s own peak', 'likelihood readout (told each curve)', 'fitted line (2,000 past trials)', 'vector sum ÷ likelihood, median', 'rings with that ratio below 1.2']} rows={R.E1h.map(c => { const med = a => { const v = c.worlds.map(w => w.rms[a]).sort((x, y) => x - y); return (v[4] + v[5]) / 2; }; return [String(c.N), f2(med('vector sum')), f2(med('vector sum on counts divided by own peak')), f2(med('likelihood readout')), f2(med(FL)), f2(c.ratio_median), `${Math.round(10 * c.share_below_1_2)} of 10`]; })} />

<Prose>The median ratio was {f2(h(32).ratio_median)} at 32 meters and {f2(h(128).ratio_median)} at 128. Line L15 asked for at least 1.4 at 32 meters and 1.2 at 128, fixed after a pilot of six rings whose median at 32 meters was about 1.8; it {held('L15')}{line('L15').pass ? '' : ' at 32 meters'}: the ratio swings from ring to ring with which meters happen to be loud, from {f2(Math.min(...h(32).ratio))} to {f2(Math.max(...h(32).ratio))} at 32 meters. The simplest repair, dividing every count by its own meter’s peak before voting, brought the median ratio to {f2(h(32).ratio_peak_median)} and {f2(h(128).ratio_peak_median)} (line L16 {held('L16')}): most of the loss, not all of it, because dividing also turns down the loud meters whose counts are the most reliable for their size. So the vector sum ties the best readout only on an even ring of meters with the same tuning shape and peak rate, under independent noise.</Prose>

<H2>{"5. Coverage: an uneven ring"}</H2>

<Prose>Every meter so far faced a different, evenly spaced way. Recordings are rarely so kind: an electrode samples the cells near it, and their preferences need not cover the circle evenly. Bunch the meters towards one side and see what the votes do.</Prose>

<CoverageFigure />

<Prose>The crowd near 0° outvotes the few meters near the lantern, and the sum swings towards the crowd. Two plain repairs follow from the drawing: divide each vote by how crowded its part of the ring is (the <strong>crowding weights</strong>, 1/(1 + 0.8·cos ξ<sub>i</sub>) here), or, for loud meters, divide each count by its own peak. With noise, on 32 meters, the final runs give this:</Prose>

<BiasFigure />

<Table caption="Uneven rings of 32 meters: RMS error (degrees, lantern anywhere) and the mean signed error (degrees) at a lantern of −135°; mean of ten runs, window 0.25 s, own noise [ours]" headings={['readout', 'even ring: RMS', 'unevenness 0.4: RMS', 'unevenness 0.8: RMS', 'unevenness 0.8: mean error at −135°']} rows={['vector sum', 'vector sum with crowding weights', 'likelihood readout', FL, 'brightest meter'].map(a => [a === FL ? 'fitted line (2,000 past trials)' : a, f2(e2(0).uniform[a].mean), f2(e2(0.4).uniform[a].mean), f2(e2(0.8).uniform[a].mean), `${e2(0.8).bias[a][0].mean >= 0 ? '+' : '−'}${f1(Math.abs(e2(0.8).bias[a][0].mean))}`])} />

<Prose>At unevenness 0.8 the vector sum’s mean answer was off by up to {f1(vsWorst8)}° (line L5 {held('L5')}); the likelihood readout, which knows where every meter faces, stayed within {f2(lkWorst8)}° of the lantern at all eight directions tested. The crowding weights brought the vector sum to {f2(e2(0.8).uniform['vector sum with crowding weights'].mean)}° RMS against {f2(e2(0.8).uniform['likelihood readout'].mean)}° (line L6 {held('L6')}), and the fitted line, which learns from past trials without being told the coverage, reached {f2(e2(0.8).uniform[FL].mean)}°. So the readout must suit the coverage: the vector sum with an uneven set of cells needs crowding weights at least.</Prose>

<H2>{"6. Fisher information: how much one meter tells about a small turn"}</H2>

<Prose>The likelihood readout seems to be the best we can do. Is there a number that says how good the best can be, from the tuning curves alone, without trying readouts? Look at one meter and ask how well its count tells two lantern directions 10° apart.</Prose>

<FlankFigure />

<Prose>A small turn moves the expected count by the slope of the tuning curve times the turn, while the spread of the count stays about √(mean). What matters is the ratio, slope over spread. Squared, and for a Poisson count, this is the meter’s <strong>Fisher information</strong> about the direction:</Prose>

<Equation>{"J_i(\\xi) = \\frac{\\big(\\Delta t\\, R_i'(\\xi)\\big)^2}{\\Delta t\\, R_i(\\xi)} = \\frac{\\Delta t\\, R_i'(\\xi)^2}{R_i(\\xi)}\\quad \\text{rad}^{-2}."}</Equation>

<InfoCurveFigure />

<Prose>It is zero at the preferred direction, where the curve is flat, and largest {f1(Math.abs(oneJ[0]))}° either side for this meter [ours, exact]; narrower meters move the peak closer in (37.0° at ν = 4, 19.1° at ν = 16). The meter most useful for telling two nearby directions apart is the one on whose flank they fall, not the one that fires most. Meters with independent noise add their information: J = Σ<sub>i</sub> J<sub>i</sub>. <a href={mle}>Maximum Likelihood &amp; MAP Estimation</a> met Fisher information as the curvature of a log-likelihood, and <a href={irt}>Item Response Theory</a> uses the same formula to pick the test item whose answer is most uncertain; here a meter plays the item and the lantern the ability.</Prose>

<div className="pop-statement">
<Prose><strong>Two uses of J, with their conditions.</strong> (a) <strong>A bound.</strong> Any <strong>unbiased</strong> readout has variance at least 1/J (the Cramér–Rao bound), so its RMS error in radians is at least 1/√J. The likelihood readout comes near the bound only as the counts grow; with few clicks it can make large errors that the bound does not describe (section 7). (b) <strong>Discrimination.</strong> For telling direction ξ from ξ + Δ by the log-likelihood ratio, d′ ≈ Δ·√J when Δ is small. Both assume independent counts and known tuning curves.</Prose>
</div>

<Prose>The bound is drawn in section 4’s figure. For (b), d′ is the separation of two spreads in units of their width, taught in <a href={psycho}>Psychophysics and Signal Detection for Neural Engineering</a>; the derivation is in section 11. The final runs simulated the likelihood-ratio readout for 32 meters at turns of 1° to 20°:</Prose>

<Table caption="d′ of the likelihood-ratio readout between 0° and a turn, 32 meters, window 0.25 s; mean of ten runs of 20,000 trials per direction [ours]" headings={['turn', 'simulated d′', '95% interval half-width', 'turn × √J']} rows={R.E6.map(c => [`${c.turn}°`, f3(c.simulated.mean), f3(c.simulated.half), f3(c.predicted)])} />

<Prose>Up to 10° the two agree to within {upPct(Math.max(...R.E6.filter(c => c.turn <= 10).map(c => Math.abs(c.simulated.mean / c.predicted - 1))))} (line L14 {held('L14')}). The 95% interval is a t interval over the ten runs (<a href={tests}>Hypothesis Testing &amp; Confidence Intervals</a>). So the smallest turn this ring tells apart at d′ = 1 is about 1/√J = {f1(1 / Math.sqrt(R.J_at_0_N32) / DEG)}°.</Prose>

<H2>{"7. Where the bound stops: width and window"}</H2>

<Prose>A bound is a promise about small errors. A hood that narrows each meter steepens its flanks and raises J; what happens when the keeper has only a few clicks?</Prose>

<GapsFigure />

<WidthFigure />

<Prose>With 16 meters and a 0.05 s window, the bound kept falling as the meters were narrowed, from {f1(e3(16, 0.05, 0.5).bound)}° at ν = 0.5 to {f1(e3(16, 0.05, 64).bound)}° at ν = 64, while the real error was lowest at ν = {best16.nu} ({f1(best16.rms.mean)}°) and rose again to {f1(e3(16, 0.05, 64).rms.mean)}° at ν = 64, with {pct(e3(16, 0.05, 64).big.mean)} of the answers more than 45° off (line L7 {held('L7')}). With 64 meters and a 0.25 s window the error stayed within {upPct(Math.max(...R.E3.filter(c => c.N === 64 && c.dt === 0.25).map(c => c.rms.mean / c.bound - 1)))} of the bound at every width (line L8 {held('L8')}). Narrow meters with few clicks leave gaps where no meter sees the lantern, and the posterior then has several peaks; Fisher information measures only the curvature at the right one. In the words of one review, it is “local in stimulus space” and gives “only a lower bound on the coding resolution, which may or may not be tight” <Src id="silveira">Azeredo da Silveira and Rieke 2021</Src>. The practical rule: quote 1/√J only beside a readout’s real error, and only where the share of large errors is near zero.</Prose>

<H2>{"8. Shared noise: mist and sway"}</H2>

<Prose>Every meter’s clicks so far were its own. Now let the meters share something. Two shared disturbances, and the meters’ own clicks, enter at different places:</Prose>

<NoiseCausesFigure />

<Prose><strong>Mist</strong> multiplies every meter’s rate by the same factor on a trial (log of the factor normal with SD 0.3 [choice]): a trial gain shared by every cell. <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> showed what one cell’s trial gain does to its Fano factor; a gain shared by all cells also correlates them. Where such shared gains come from in a brain (arousal, attention, movement) is the subject of <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a>. <strong>Sway</strong> turns the lantern’s direction by the same small angle for every meter (SD 3° [choice]): noise that arrives before the population, in what the meters are given to see. Section 11 shows the consequence in one line: noise that moves the counts exactly as a turn of the lantern would adds the sway’s variance to every readout’s, so with J growing without end the error still cannot fall below the sway’s SD. We call this <strong>the sway limit</strong>.</Prose>

<LimitFigure />

<Table caption="RMS error (degrees) of the likelihood readout by noise and number of meters, and correlations of the meters’ counts at one lantern direction (3,000 repeats); mean of ten runs, even ring, window 0.25 s [ours]" headings={['noise', 'meters N', 'likelihood readout', 'vector sum', 'fitted line (2,000 past trials)', 'told the shared factor (a limit)', 'mean correlation of a pair', 'mean |correlation|, measured', 'mean |correlation| in the model']} rows={R.E4.map(c => [c.noise === 'own' ? 'own' : c.noise, String(c.N), f2(c.arms['likelihood readout'].mean), f2(c.arms['vector sum'].mean), f2(c.arms[FL].mean), c.noise === 'sway' ? f2(c.arms['likelihood told the sway (a limit)'].mean) : c.noise === 'mist' ? f2(c.arms['likelihood told the gain (a limit)'].mean) : '—', `${c.corr_mean.mean < -0.0005 ? '−' : ''}${f3(Math.abs(c.corr_mean.mean))}`, f3(c.corr_abs_mean.mean), f3(c.corr_abs_model)])} />

<Prose>Read the sway rows first. At 1,024 meters the likelihood readout’s error was {f2(e4('sway', 1024).arms['likelihood readout'].mean)}°, against {f2(e4('own', 1024).arms['likelihood readout'].mean)}° with own noise alone (line L9 {held('L9')}); told the trial’s sway, which no real keeper is, it fell to {f2(e4('sway', 1024).arms['likelihood told the sway (a limit)'].mean)}°. No readout in the table passes the sway limit: the vector sum and the fitted line sit with the likelihood readout. Yet the sway’s correlations are tiny. Its mean pair correlation is near 0, because two meters on the same flank of the lantern move together and two on opposite flanks move apart; its mean absolute correlation in the model is {f3(e4('sway', 256).corr_abs_model)}, while counting noise alone is expected to give a mean of {f3(e4('own', 256).corr_abs_sampling)} on 3,000 repeats (measured with own noise at 256 meters: {f4(e4('own', 256).corr_abs_mean.mean)}) (line L12b {held('L12b')}). The noise that sets the limit could not be seen pair by pair at this number of trials.</Prose>

<Prose>The mist is the opposite case. Its correlations were large, {f2(e4('mist', 256).corr_mean.mean)} on average, and at 256 meters it raised the likelihood readout’s error only from {f2(e4('own', 256).arms['likelihood readout'].mean)}° to {f2(e4('mist', 256).arms['likelihood readout'].mean)}° (line L10 {held('L10')}). A gain moves all counts up or down together, along the hill itself; on an even ring that change is at right angles to the change a turn makes (section 11), so a readout that looks at the shape of the hill ignores it. The fitted line was hurt a little more ({f2(e4('mist', 1024).arms[FL].mean)}° at 1,024 meters, against {f2(e4('mist', 1024).arms['likelihood readout'].mean)}°); why was not studied. The size of a correlation is not its harm; what matters is whether the shared noise moves the counts the way the signal does.</Prose>

<Prose>One common analysis can hide all of this: <strong>shuffling</strong> trials, so that each meter’s counts at one direction are paired with another trial’s counts of the other meters.</Prose>

<ShuffleFigure />

<Prose>For sway at 1,024 meters the shuffled analysis gave {f2(e4('sway', 1024).at0_shuffled.mean)}° where the real trials gave {f2(e4('sway', 1024).at0_real.mean)}° (line L11 {held('L11')}): shuffling removes the shared noise from the analysis, not from the cells, and so it hides the sway limit. With mist, shuffling made the error larger ({f2(e4('mist', 256).at0_shuffled.mean)}° against {f2(e4('mist', 256).at0_real.mean)}° at 256 meters): a gain that is shared cancels in the shape of the hill, a gain made independent by shuffling does not. With own noise, shuffling changed nothing beyond chance (line L12, whose second half {e4('own', 256).at0_shuffled.mean / e4('own', 256).at0_real.mean <= 1.05 ? 'held' : 'failed'}; its first half asked for measured correlations below 0.01, which counting 3,000 repeats cannot give, so L12 {held('L12')} as a whole and L12b replaced its first half before the final runs).</Prose>

<Prose>Real cells show the same signature. A study of mouse primary visual cortex (two-photon calcium imaging of layer 2/3 in awake mice, drifting gratings in eight directions at 10% contrast; 273 to 386 neurons per session, 16 sessions in 4 mice) reports in its preprint that information about the direction “scales sublinearly, due to the presence of correlated noise”, that removing correlations by shuffling trials makes it grow linearly, and that “tens of thousands of neurons are required to encode 95% of the information” <Src id="kafashan2020">Kafashan et al. 2020, preprint</Src>; the published paper keeps the conclusion, that “tens of thousands of neurons encode 95% of the information”, and prefers a model with limited information over one without <Src id="kafashan2021">Kafashan et al. 2021</Src>. Its numbers moved between versions: for one pair of directions (135° against 180°) the preprint gave an asymptote of 4651 rad⁻² and about 48,000 neurons for 95% <Src id="kafashan2020">Kafashan et al. 2020, preprint</Src>, while the published figure for the same pair reads, by eye, about 60 rad⁻², with all pairs between about 10 and 1,000 rad⁻² <Src id="kafashan2021">Kafashan et al. 2021, Fig. 4, read by eye</Src>. Such a limit is an estimate from a few hundred cells carried to tens of thousands, and depends on the model fitted. The way to look for a limit is the one in the figure above: decoding error, or information, against the number of cells, on real trials.</Prose>

<Prose>Move the noise and its size, and the number of meters:</Prose>

<SharedNoiseLab />

<Prose>Set the sway to 0 and the curve falls as 1/√N; at any sway above 0 it bends towards that sway’s size. Set the mist to its largest value: the cloud stretches along the diagonal and the correlation rises; the final runs at mist 0.3 (the diamonds) sit close to own noise.</Prose>

<H2>{"9. Mist on an uneven ring"}</H2>

<Prose>Mist did little harm only because the ring was even. On a ring bunched as in section 5, the total of the expected counts depends on the direction, so a gain that the readout does not model looks like a turn towards or away from the bunch.</Prose>

<Table caption="Mist on an uneven ring (unevenness 0.8), 32 meters: RMS error (degrees), mean of ten runs, window 0.25 s [ours]" headings={['noise', 'likelihood readout, gain 1', 'likelihood readout that also fits the gain', 'vector sum with crowding weights', 'fitted line (2,000 past trials)']} rows={R.E5.map(c => [c.noise === 'own' ? 'own' : 'mist', f2(c.arms['likelihood readout, gain 1'].mean), f2(c.arms['likelihood readout, gain fitted'].mean), f2(c.arms['vector sum with crowding weights'].mean), f2(c.arms[FL].mean)])} />

<Prose>Under mist the likelihood readout that assumes a gain of 1 rose to {f2(e5('mist')['likelihood readout, gain 1'].mean)}°; a readout that fits one shared gain for each candidate direction came back to {f2(e5('mist')['likelihood readout, gain fitted'].mean)}°, against {f2(e5('own')['likelihood readout, gain 1'].mean)}° with no mist at all (line L13 {held('L13')}). Fitting the gain costs a little when there is no mist ({f2(e5('own')['likelihood readout, gain fitted'].mean)}°). A readout has to model any shared factor that the code does not cancel by its own symmetry.</Prose>

<H2>{"10. What a decoder’s accuracy does and does not show"}</H2>

<Prose>Everything so far measures the keeper. The same counts gave {f2(e2(0.8).uniform['vector sum'].mean)}° with the vector sum and {f2(e2(0.8).uniform['likelihood readout'].mean)}° with the likelihood readout (section 5), and {f2(e5('mist')['likelihood readout, gain 1'].mean)}° or {f2(e5('mist')['likelihood readout, gain fitted'].mean)}° depending on whether the readout modelled the shared gain (section 9). Accuracy is a property of the counts and the readout together. And Fisher information gives, in the review’s words, “only a lower bound on the coding resolution, which may or may not be tight”. So decoding a recording shows what is <em>available</em> in the recorded counts under the analyst’s model: at least the accuracy achieved. It does not show which cells, which readout, or what accuracy the animal uses. Never read a decoder’s accuracy as how well the animal knows the stimulus. Two more cautions carry over from section 1 and from <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a>: a tuning curve’s shape depends on which stimuli were shown (eight directions make many curves look like cosines), and many trials from one animal are not many animals.</Prose>

<H2>{"11. Deeper: three derivations"}</H2>

<div className="pop-branch">
<p className="pop-branch-head"><strong>Deeper.</strong> Why the vector sum ties the likelihood readout on an even ring, why it drifts on an uneven one, and why sway caps information. Nothing later needs these.</p>

<Prose><strong>The vector sum is a likelihood readout.</strong> With no glow (R<sub>0</sub> = 0), log R<sub>i</sub>(ξ) = const + ν cos(ξ − ξ<sub>i</sub>). On an even ring Σ<sub>i</sub> R<sub>i</sub>(ξ) does not depend on ξ, so the log posterior is, up to constants, ν Σ<sub>i</sub> K<sub>i</sub> cos(ξ − ξ<sub>i</sub>) = ν·Re[e<sup>−iξ</sup> Σ<sub>i</sub> K<sub>i</sub> e<sup>iξ<sub>i</sub></sup>], which is largest exactly at the angle of Σ<sub>i</sub> K<sub>i</sub> e<sup>iξ<sub>i</sub></sup>: the vector sum. With the glow the two differ slightly, and with unequal peaks the log rates are no longer cosines of one size, which is why the tie needs the same tuning shape and peak rate.</Prose>

<Prose><strong>Why it drifts.</strong> The vector sum’s expected value is Σ<sub>i</sub> Δt(R<sub>i</sub>(ξ) − R<sub>0</sub>) e<sup>iξ<sub>i</sub></sup>. With facing directions spread with density ρ, this tends to N∫ρ(φ)·Δt(R(ξ − φ) − R<sub>0</sub>)·e<sup>iφ</sup> dφ, which points towards where ρ is large unless ρ is flat. Dividing each vote by ρ(ξ<sub>i</sub>) restores the flat integral: the crowding weights.</Prose>

<Prose><strong>Why sway caps information.</strong> A sway adds to every expected count about K̄<sub>i</sub>′ times the sway angle, where K̄<sub>i</sub> = ΔtR<sub>i</sub> is the expected count, so the covariance of the counts becomes Σ = Σ<sub>0</sub> + σ<sub>sway</sub><sup>2</sup> K̄′K̄′<sup>T</sup>. The information a linear readout can extract is K̄′<sup>T</sup>Σ<sup>−1</sup>K̄′, and the Sherman–Morrison identity gives</Prose>

<Equation>{"\\frac{1}{J} = \\frac{1}{J_0} + \\sigma_{\\text{sway}}^2 ,"}</Equation>

<Prose>so J stays below 1/σ<sub>sway</sub><sup>2</sup> for every number of meters, and the RMS error above σ<sub>sway</sub>. At 256 meters, √({f2(e4('sway', 256).arms['likelihood told the sway (a limit)'].mean)}² + 3²) = {f2(Math.sqrt(e4('sway', 256).arms['likelihood told the sway (a limit)'].mean ** 2 + 9))}°, against {f2(e4('sway', 256).arms['likelihood readout'].mean)}° measured. Noise of this form, along K̄′, is what Moreno-Bote and colleagues call “differential correlations”, correlations in proportion to the product of the tuning curves’ slopes; they show that such correlations are the only ones that make information saturate as cells are added, at 1/ε where ε is the size of the shared part (here ε = σ<sub>sway</sub><sup>2</sup>), whatever the shape of the tuning curves <Src id="morenobote">Moreno-Bote et al. 2014</Src>. A mist adds σ<sub>mist</sub><sup>2</sup>-sized covariance along K̄ itself; on an even ring Σ<sub>i</sub> K̄<sub>i</sub>K̄<sub>i</sub>′ = ½ d/dξ Σ<sub>i</sub> K̄<sub>i</sub><sup>2</sup> = 0, so that direction is at right angles to K̄′ and costs a readout of the hill’s shape almost nothing.</Prose>

<p className="pop-branch-end">End of the deeper part.</p>
</div>

<H2>{"12. The programs and the final runs"}</H2>

<Prose>The model, the readouts and the final runs, then the program that judges them. Every setting was fixed before the final seeds were run; one setting was changed after a run on a development seed, and is printed here: the fitted line’s list of ridge strengths was widened from 0.001–10,000 to 0.001–100,000,000 because that run picked the top of the list. In the final runs {ridgeTop} of {ridgePicks} picks fell at the widened top end{R.ridge_bottom_picks ? `, and ${R.ridge_bottom_picks} at the bottom end, all at ${R.ridge_bottom_N.join(' and ')} meters, where every strength scored the same and the first in the list was taken` : ''}. Line L12b was added at the same time, before the final runs.</Prose>

<Program file="world.py" />
<Program file="finals.py" />
<Program file="judge.py" />

<Prose>The final runs took about {Math.round(R.seconds / 60)} minutes of processor time. The <a href={files + 'README.md'}>README</a> lists every file, <a href={files + 'data-provenance.md'}>data-provenance.md</a> where every setting comes from, and <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is the whole printout.</Prose>
<Output file="judge.stdout.txt (the success lines)">{R.lines.map(l => `${l.id.padEnd(5)}${l.pass ? 'YES' : 'FAILED'}  ${l.text}\n       ${l.numbers}`).join('\n') + `\n\n${passed} of ${R.lines.length} lines hold`}</Output>

<H2>{"13. The answer"}</H2>

<Prose>Can several unreliable meters, or cells, support a reliable estimate? Yes, under stated conditions. With independent noise, a fixed window and fixed tuning curves, the best readout’s error fell as 1/√N, from {f1(e1(8, 'likelihood readout'))}° at 8 meters to {f1(e1(128, 'likelihood readout'))}° at 128 (window 0.25 s), close to the Fisher-information bound. What decides how well:</Prose>

<ol>
<li><strong>The readout, matched to the coverage.</strong> The vector sum ties the likelihood readout only on an even ring of meters with the same tuning shape and peak rate, under independent noise; uneven coverage pulled it up to {f1(vsWorst8)}° and unequal peaks made it {f2(h(32).ratio_median)} times worse at 32 meters, with crowding weights and division by each meter’s peak as plain repairs. The brightest meter was {f1(Math.min(...brightRatio))} to {f1(Math.max(...brightRatio))} times worse throughout; the fitted line was close behind the best wherever it had 2,000 past trials and a widely searched penalty; the fixed guess is {f1(e1(32, 'fixed guess'))}° off.</li>
<li><strong>Width and window, through the bound’s limits.</strong> Fisher information, J = Σ ΔtR′²/R, is largest on a tuning curve’s flank and bounds unbiased readouts; with few clicks and narrow tuning the real error was {f1(e3(16, 0.05, 32).rms.mean / e3(16, 0.05, 32).bound)} times the bound at ν = 32 (16 meters, 0.05 s).</li>
<li><strong>Shared noise along the signal.</strong> A sway of 3° set a limit near 3° that no readout passed ({f2(e4('sway', 1024).arms['likelihood readout'].mean)}° at 1,024 meters) although its correlations were too small to measure on 3,000 trials, and shuffling hid it; a mist with correlations of {f2(e4('mist', 256).corr_mean.mean)} cost little on an even ring and needed a readout that fits the gain on an uneven one.</li>
</ol>

<Table caption="Closing table: what each readout needs and where it stood in the final runs [ours]" headings={['readout', 'what it uses', 'even ring, same peaks, own noise', 'uneven or unequal-peak ring', 'sway of 3°']} rows={[
  ['fixed guess (no model)', 'nothing', `${f1(e1(32, 'fixed guess'))}° at any N`, 'the same', 'the same'],
  ['brightest meter (hand rule)', 'one meter', `${f1(e1(32, 'brightest meter'))}° at 32 meters`, `${f1(e2(0.8).uniform['brightest meter'].mean)}° at unevenness 0.8`, 'not run'],
  ['vector sum (counted rule)', 'counts and facing directions', `ties the best: ${f2(e1(32, 'vector sum'))}° at 32 meters`, `${f2(e2(0.8).uniform['vector sum'].mean)}° at unevenness 0.8; ${f2(h(32).ratio_median)} × the best with unequal peaks; repaired by weights`, `${f2(e4('sway', 1024).arms['vector sum'].mean)}° at 1,024 meters`],
  ['fitted line (fitted rival)', '2,000 past trials', `${f2(e1(32, FL))}° at 32 meters`, `${f2(e2(0.8).uniform[FL].mean)}° at unevenness 0.8`, `${f2(e4('sway', 1024).arms[FL].mean)}° at 1,024 meters`],
  ['likelihood readout', 'tuning curves, independence', `${f2(e1(32, 'likelihood readout'))}° at 32 meters, near the bound`, `${f2(e2(0.8).uniform['likelihood readout'].mean)}° at unevenness 0.8`, `${f2(e4('sway', 1024).arms['likelihood readout'].mean)}° at 1,024 meters`],
]} />

<Prose>What an engineer does differently: report a tuning curve with its spread and its window; choose a readout by the coverage and the gains of the recorded cells, not by habit; expect 1/√N only while noise is independent, and test for a limit by plotting decoding error against the number of cells on real trials, not by the size of pairwise correlations or by shuffling; quote 1/√J only beside a readout’s actual error; and never read a decoder’s accuracy as the animal’s.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 and 5 need the page’s programs, or a few lines of Python; the others need paper. Every task about meters is about the model.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Which population decodes better?"}</H3>
<Prose>Population P has 64 meters, all facing within a 120° sector (evenly spread inside it); population Q has 16 meters evenly around the whole ring. Both have the page’s bump (ν = 1), window 0.25 s, own noise, and the lantern can be anywhere. Predict which has the lower RMS error with the likelihood readout and which with the vector sum, and whether either answer flips if the lantern only ever stands inside P’s sector. Then check with <code>world.py</code>.</Prose>
<details><summary>Hint</summary><Prose>Count, coverage and the vector sum’s weakness are separate questions. Behind P’s sector every meter sees only the glow and the far tail of its bump; use <code>Ring(phi)</code>, <code>counts</code>, <code>likelihood</code> and <code>vector_sum</code> with 20,000 trials.</Prose></details>
<details><summary>Solution</summary><Prose>Predict before running: P has four times as many meters, but none of them faces the back half of the ring, and P’s vector sum is pulled towards the middle of its sector. Q covers the circle with broad bumps. Running it (seed 1, 20,000 trials): with the lantern anywhere, the likelihood readout gave P 6.2° and Q 10.7°, and the vector sum gave P 93.2° and Q 10.8°. P wins only with a readout that knows its coverage; its vector sum is worse than useless for lanterns behind it. With the lantern restricted to P’s sector, the likelihood readout gave P 4.8° and Q 10.6°, but P’s vector sum still gave 25.1° against Q’s 10.6°: inside its own sector, P’s votes are pulled towards the sector’s middle, so with the vector sum the smaller, even population still wins. The answer depends on the coverage and the readout, not on the count alone.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Fisher information by hand"}</H3>
<Prose>Three cells, counted in a window of 0.5 s, have at one stimulus value these rates and slopes: cell A 12 spikes/s and +30 spikes/s per radian; cell B 30 spikes/s and 0; cell C 6 spikes/s and −18 spikes/s per radian. Assume independent Poisson counts. Compute J, the smallest RMS error in degrees an unbiased readout could reach, and the turn at which d′ = 1. Which cell contributes most, and which nothing?</Prose>
<details><summary>Hint</summary><Prose>J = Δt Σ R′²/R; then 1/√J in radians, converted to degrees.</Prose></details>
<details><summary>Solution</summary><Prose>J = 0.5 × (900/12 + 0/30 + 324/6) = 0.5 × (75 + 0 + 54) = 64.5 rad⁻². 1/√J = 0.1245 rad = 7.1°. d′ = Δ√J = 1 at Δ = 1/√J, the same 7.1°. Cell A contributes most (37.5 of 64.5); cell B, at its peak with zero slope, contributes nothing although it fires most.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Where to test a cell"}</H3>
<Prose>A cell has R(s) = 5 + 20·exp(3(cos(s − s₀) − 1)) spikes/s. An experimenter wants to measure how well this one cell tells two nearby stimuli apart and may choose where the pair sits. Where should it sit, and why not at s₀? Say also what changes if the window is made ten times shorter.</Prose>
<details><summary>Hint</summary><Prose>Maximise R′²/R over the offset s − s₀ numerically, on a fine grid.</Prose></details>
<details><summary>Solution</summary><Prose>R′²/R is zero at s₀ (zero slope) and at the opposite direction, and largest at an offset of about ±39° (grid of 0.1°: 38.8°). Put the pair on the flank, centred about 39° from the preferred stimulus. A shorter window multiplies J by the same factor at every offset, so the best place does not move; the bound’s promise, though, weakens, because with fewer spikes large errors appear (section 7), and a discrimination test with a few spikes per trial needs many more trials.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. “Correlations are tiny, so the cells are independent”"}</H3>
<Prose>A fictional report records 300 cells on 2,000 trials of one stimulus and finds a mean pairwise noise correlation of 0.01; it concludes that the cells can be treated as independent and that decoding error will keep falling with more cells. Say what the number does and does not exclude, and design two analyses that could reveal a limit, one of which does not shuffle anything.</Prose>
<details><summary>Hint</summary><Prose>Compare the number with what counting noise alone gives on 2,000 trials, and recall which shape of shared noise limits information.</Prose></details>
<details><summary>Solution</summary><Prose>On 2,000 trials, counting alone gives a mean absolute correlation of about √(2/π)/√1999 = 0.0178, so a mean of 0.01 cannot even be told from zero, and a mean near zero is what noise along the signal produces (pairs on the same flank positive, on opposite flanks negative). It excludes large shared gains of one sign; it does not exclude a limit. Analyses: (1) decode with increasing numbers of cells (several random orders), on held-out real trials, and look for the error to bend away from 1/√N; (2) estimate the covariance’s component along the tuning curves’ derivative (the change of the mean pattern between two nearby stimuli), with enough trials for a bias-corrected estimate; and only as a contrast, the same decoding on shuffled trials, which by construction cannot show the limit.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Crowding weights by hand"}</H3>
<Prose>Five meters face 0°, 20°, 40°, 180° and 270°; on one trial, with the glow already subtracted, their counts are 6, 9, 7, 2 and 1. Estimate the local density of facing directions by giving each meter a weight proportional to the arc halfway to its neighbours on either side. Compute the plain and the weighted vector sums. Which do you expect to be nearer the likelihood readout’s answer, and why?</Prose>
<details><summary>Hint</summary><Prose>Arcs: half the gap to each neighbour, going round the circle (the neighbours of 0° are 270° and 20°).</Prose></details>
<details><summary>Solution</summary><Prose>Arcs: 0°: (90 + 20)/2 = 55; 20°: (20 + 20)/2 = 20; 40°: (20 + 140)/2 = 80; 180°: (140 + 90)/2 = 115; 270°: (90 + 90)/2 = 90. Weights proportional to the arcs (a crowded meter has a small arc). Plain sum: x = 6 + 9cos20° + 7cos40° − 2 = 17.82, y = 9sin20° + 7sin40° − 1 = 6.58: 20.3°. Weighted: x = 330 + 169.1 + 429.0 − 230 = 698.1, y = 61.6 + 360.0 − 90 = 331.5: 25.4°. The three meters bunched between 0° and 40° outvote the rest in the plain sum; the weighted sum corrects for the bunching, which is what the likelihood readout does implicitly by knowing every facing direction, so it is expected to be nearer (for a lantern beyond 40° the plain sum is pulled back into the bunch). With five meters both answers are rough.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. A decoder is not the animal"}</H3>
<Prose>Invented numbers: a lab decodes reach direction from 100 motor-cortex cells with a fitted line at 8° RMS, while the monkeys’ own reaches scatter by about 12° around the targets. A reader concludes that the cells “know” the direction better than the arm executes it. List three reasons the two numbers need not agree, and what each would predict.</Prose>
<details><summary>Hint</summary><Prose>Section 10, and what the decoder was given that the animal’s readout may not have.</Prose></details>
<details><summary>Solution</summary><Prose>(1) The decoder was trained on the same task and stimuli and reads all 100 cells optimally for its model; the animal’s downstream readout may use other cells, fewer cells or another rule; this predicts that changing the decoder changes the 8° without any change in behaviour. (2) The two numbers measure different things: decoding error of the intended or actual reach direction from cortex versus scatter of the hand, which adds noise after the cortex (muscles, limb); this predicts that decoding error of the actual hand direction is larger than that of the target. (3) Trials and conditions: if the decoder was scored on trials from the same session, or within one animal, its error may not transfer, and many trials from one animal are not many animals; this predicts a larger error on held-out sessions. None of these lets the decoding accuracy be read as how well the animal knows the direction.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Mahan and Georgopoulos (2013), <a href="https://www.frontiersin.org/articles/10.3389/fncir.2013.00092/full">Motor directional tuning across brain areas: directional resonance and the role of inhibition for directional accuracy</a>. Directional tuning and the population vector, told by one of their authors, with the caution about eight directions.</li>
<li>Azeredo da Silveira and Rieke (2021), <a href="https://arxiv.org/abs/2102.00772">The geometry of information coding in correlated neural populations</a>. A review that draws noise correlations as geometry, the way section 8’s clouds do.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Georgopoulos and colleagues (1982), Kafashan and colleagues (2021) and Moreno-Bote and colleagues (2014) on 29 December. Only quoted fragments of running text and the counts of an abstract are printed from these sources, with one value read by eye from a figure, marked as such.</Prose>
<ul>
<li id="ref-mahan">Mahan, M. Y. and Georgopoulos, A. P. (2013), <a href="https://www.frontiersin.org/articles/10.3389/fncir.2013.00092/full">Motor directional tuning across brain areas: directional resonance and the role of inhibition for directional accuracy</a>, <em>Frontiers in Neural Circuits</em> 7:92. Broad tuning, the cosine, the caution about eight directions, the population vector; monkeys.</li>
<li id="ref-georgopoulos">Georgopoulos, A. P., Kalaska, J. F., Caminiti, R. and Massey, J. T. (1982), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6564361/">On the relations between the direction of two-dimensional arm movements and cell discharge in primate motor cortex</a>, <em>Journal of Neuroscience</em> 2:1527. Abstract read on PubMed Central: 606 cells examined, 323 active in the task, 241 (74.6%) tuned, about 75% of these fitted by a cosine. The body is scanned pages and was not read.</li>
<li id="ref-kafashan2021">Kafashan, M., Jaffe, A. W., Chettih, S. N., Nogueira, R., Arandia-Romero, I., Harvey, C. D., Moreno-Bote, R. and Drugowitsch, J. (2021), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7817840/">Scaling of sensory information in large neural populations shows signatures of information-limiting correlations</a>, <em>Nature Communications</em> 12:473. Read on PubMed Central (the publisher answered with a server error): sessions, mice and neurons, the 95% statement, the model comparison; Fig. 4 looked at, values read by eye. Its supplementary file was not opened.</li>
<li id="ref-kafashan2020">Kafashan, M., Jaffe, A., Chettih, S. N., Nogueira, R., Arandia-Romero, I., Harvey, C. D., Moreno-Bote, R. and Drugowitsch, J. (2020), <a href="https://doi.org/10.1101/2020.01.10.902171">Scaling of information in large neural populations reveals signatures of information-limiting correlations</a>, bioRxiv preprint 10.1101/2020.01.10.902171, the earlier version of the paper above: information against population size, shuffling, the 95% statement, and the example asymptote of 4651 rad⁻² and about 48,000 neurons.</li>
<li id="ref-morenobote">Moreno-Bote, R., Beck, J., Kanitscheider, I., Pitkow, X., Latham, P. and Pouget, A. (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4486057/">Information-limiting correlations</a>, <em>Nature Neuroscience</em> 17:1410. Read on PubMed Central at the level of its text (the equations are images): differential correlations and the saturation at 1/ε.</li>
<li id="ref-silveira">Azeredo da Silveira, R. and Rieke, F. (2021), <a href="https://arxiv.org/abs/2102.00772">The geometry of information coding in correlated neural populations</a>, <em>Annual Review of Neuroscience</em> (arXiv 2102.00772). Fisher information as local and a lower bound.</li>
<li id="ref-salinas">Named only, not read: Salinas, E. and Abbott, L. F. (1994), <a href="https://doi.org/10.1007/BF00962720">Vector reconstruction from firing rates</a>, <em>Journal of Computational Neuroscience</em> 1:89, for the optimal linear estimator, the fitted line’s published name; nothing on the page rests on it. The Cramér–Rao bound and the derivations of sections 6 and 11 are written out here.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now build a tuning curve from repeated trials and say what it hides; read a population response as a hill; compute the brightest meter, the vector sum and the likelihood readout, and say what each assumes; say when the vector sum ties the best readout (an even ring, the same tuning shape and peak rate, independent noise) and how to repair it when it does not (crowding weights, division by each cell’s peak); compute a cell’s and a population’s Fisher information, explain why it peaks on the flank, and use it as a bound for unbiased readouts and as d′ = Δ√J, while knowing that it describes only small errors and fails with few spikes and narrow tuning; and tell shared noise that limits information (along the signal, invisible in pairwise correlations and hidden by shuffling) from shared noise that does not (a gain, on an even ring). You can also say why a decoder’s accuracy is not the animal’s. The simple rivals stand where they stood: the fixed guess is never useful, the brightest meter is several times worse than the best, the vector sum ties it only under the stated conditions, and the fitted line comes close with enough past trials.</Prose>
<Prose>In one line: many noisy cells give one precise number when their noise is their own; what they share along the signal sets the limit, and the readout must suit their coverage.</Prose>
<Prose>Lessons that continue from here: <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a> for where shared signals come from; <a href={manifolds}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> for population activity as a low-dimensional shape; <a href={information}>Neural Information Measures and Communication Metrics</a> for information beyond the local, linear J; <a href={encoding}>Neural Encoding Models: GLMs, Point Processes and Receptive Fields</a> for fitting tuning curves with history and diagnostics; and <a href={decoding}>Movement, Speech &amp; Sensory-State Decoding</a> for readouts built for devices. Before this: <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a>, <a href={probability}>Probability Distributions &amp; Bayes’ Theorem</a> and, for a unit as a sorter’s hypothesis, <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a>.</Prose>
</section>
</div>,
};
