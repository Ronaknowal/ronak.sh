import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { CloggingFigure, FactorFigure, FieldFigure, GaugeFigure, HarmonicsFigure, HeadDirectionFigure, HeldoutFigure, LinkFigure, NeighbourFigure, ProjectionFigure, ReversalFigure, SlideFigure, SmoothingFigure, ThreeAxesFigure, ThreeCountsFigure, TissueFigure, TrapFigure, TwoNNFigure, VectorSumFigure } from '../../components/lesson-labs/neuro-manifolds-reading-flow/DrFigures.jsx';
import { KeepLab, RingLab, StructureLab, share3 } from '../../components/lesson-labs/neuro-manifolds-reading-flow/DrLabs.jsx';
import { Table } from '../../components/lesson-labs/neuro-manifolds-reading-flow/DrShared.jsx';
import { besselScaled } from '../neuro-manifolds-model.js';
import { results } from '../neuro-manifolds-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-manifolds/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const trains = topic('spike-trains-local-field-potentials-neural-population-activity'), coding = topic('neural-population-coding-tuning-curves'), states = topic('internally-generated-states-neural-correlates-of-behavior'), pca = topic('pca-dimensionality-reduction'), svd = topic('matrix-decompositions-svd-qr-cholesky-lu'), tsne = topic('t-sne-umap-manifold-learning'), cv = topic('cross-validation-hyperparameter-tuning'), ica = topic('independent-component-analysis-ica'), nmf = topic('non-negative-matrix-factorization-nmf'), signalling = topic('neurons-synapses-neural-signaling'), plasticity = topic('plasticity-sensory-systems-motor-systems'), dynamics = topic('neural-population-dynamics-latent-state-models'), decoding = topic('movement-speech-sensory-state-decoding'), telemetry = topic('wireless-neural-telemetry-power-budgets-and-thermal-constraints'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems');

/* Every simulated number is read from the results module (written from the final runs by judge.py
 * through make_results.py) and rounded once, here. Exact values come from the formulas. */
const R = results;
const A = (world, tr = 'sqrt') => R.a.find(r => r.world === world && r.transform === tr);
const arm = (world, name, tr = 'sqrt') => A(world, tr).arms[name];
const U = (world, name, tr = 'sqrt') => share3(arm(world, name, tr).median_U);
const Q = (world, name, tr = 'sqrt') => { const v = arm(world, name, tr).median_q; return Number.isInteger(v) ? String(v) : v.toFixed(1); };
const ex = (world, name, tr = 'sqrt') => arm(world, name, tr).median_excess;
const within = (world, name, tr = 'sqrt') => `${arm(world, name, tr).within_05}/${A(world, tr).runs}`;
const sgn = v => `${v >= 0.0005 ? '+' : v <= -0.0005 ? '−' : ''}${Math.abs(v).toFixed(3).replace(/^0\./, '.')}`;
const ci = v => `${sgn(v[0])} (95% t interval ${sgn(v[1])} to ${sgn(v[2])})`;
const line = id => R.lines.find(l => l.id === id);
const verdict = id => (line(id).pass ? 'held' : 'failed');
const passed = R.lines.filter(l => l.pass).length;
const bx = nu => R.b_exact.find(r => r.nu === nu);
const bs = (nu, sp) => R.b.find(r => r.nu === nu && r.sig_pres === sp);
const deg = v => `${v.toFixed(1)}°`;
const err = (nu, sp, key) => deg(bs(nu, sp).error_median[key]);
const dint = (nu, sp, key) => bs(nu, sp).d_int_median[key].toFixed(2);
const drange = (nu, sp, key) => bs(nu, sp).d_int_range[key].map(v => v.toFixed(1)).join(' to ');
const cw = name => R.c[name];
const cpRange = v => `${v[0].toFixed(2)} to ${v[1].toFixed(2)}`;
const rng = o => `${share3(o.min)} to ${share3(o.max)}`;
const WORLDS = ['base', 'dim', 'bright', 'wide', 'narrow', 'n20', 'n120', 'nopressure'];
const WNAME = { base: 'base: 60 gauges, peak 2, ν 4, pressure SD 0.3', dim: 'dim gauges: peak 0.5', bright: 'bright gauges: peak 8', wide: 'wide jet: ν 1', narrow: 'narrow jet: ν 16', n20: '20 gauges', n120: '120 gauges', nopressure: 'no pressure changes' };
const a4count = WORLDS.filter(w => A(w).smoothpca_minus_smooth[2] < 0 && A(w).smoothpca_minus_best[2] < 0).length;
const spBelowSmooth = WORLDS.filter(w => A(w).smoothpca_minus_smooth[2] < 0).length;
const spWorse = WORLDS.filter(w => A(w).smoothpca_minus_best[1] > 0), spLevel = WORLDS.filter(w => A(w).smoothpca_minus_best[1] <= 0 && A(w).smoothpca_minus_best[2] >= 0);
const spBelowRaw = WORLDS.filter(w => A(w, 'raw').smoothpca_minus_best[2] < 0).length;
const names = ws => ws.map(w => WNAME[w].split(':')[0]).join(', ');
const libGood = WORLDS.filter(w => arm(w, "library's choice").median_excess <= 0.05), libBad = WORLDS.filter(w => arm(w, "library's choice").median_excess > 0.05);
const cl = cw('clogging only'), gun = cw('rain gun');
const coef = { 4: [0, 1, 2, 3].map(n => besselScaled(n, 4)), 16: [0, 1, 2, 3].map(n => besselScaled(n, 16)) };
const READOUTS = [['PC1-PC2', 'counts'], ['PC1-PC2', 'smoothed counts'], ['vector sum', 'counts'], ['vector sum', 'smoothed counts'], ['Isomap 10', 'counts'], ['Isomap 5', 'smoothed counts'], ['Isomap 10', 'smoothed counts'], ['Isomap 20', 'smoothed counts'], ['PC2-PC3', 'smoothed counts']];

export default {
  title: 'Dimensionality Reduction & Manifold Analysis for Neural Data',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="dr-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Spike Trains, Local Field Potentials & Neural Population Activity (counts in bins, the population matrix), PCA & Dimensionality Reduction (projection, rebuilding, scores and axes), Matrix Decompositions (the SVD) and NumPy. Tuning curves and the vector sum of Neural Population Coding & Tuning Curves are used and linked, not taught again.">Learn to describe the activity of many recorded neurons with a few numbers, and to say which few: the cloud of population states, its axes and its curved shape, three different meanings of “how many dimensions”, how to choose the number of axes to keep from the data alone, and what a neat two-dimensional picture can keep, lose or invent.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10. The part marked “Deeper” can be skipped; nothing later needs it.</Prose>

<Prose>A groundsman’s rain gun turns in the middle of a cricket field. Round it stand 60 rain gauges, and each clicks once for every few millilitres it catches. A logger records every gauge’s clicks, second by second, and must radio them to the pavilion. Sixty numbers a second is more than the radio likes. The tutorial rule says: rotate to principal axes and keep as many as hold 80% of the variance. On these gauges that keeps a median of {Q('base', '80% rule', 'raw')} of the 60 numbers. Yet only two things drive every gauge: where the jet points and how hard the mains pushes. How many numbers does the field really need, how can the logger find that number from the clicks alone, and what does a neat two-dimensional picture of the clicks keep and lose?</Prose>

<Prose>The neural form of the question is the same. An array records 60 neurons; their activity is a cloud of points in a space with one axis per neuron. A decoder, a wireless link, or a check that an implant still records the same population, each must choose how many coordinates of that cloud to carry. The question is the shape of the cloud and an honest way to count its dimensions.</Prose>

<Prose><strong>Nothing on this page is a measurement of a real gauge, neuron or device.</strong> The field is a simulation whose rules are printed here, and its numbers are invented. Published work is quoted for definitions and for how it was done. The page marks where each number comes from: <strong>[source: …]</strong> names the paper, linked to its entry in the technical references; <strong>[choice]</strong> is a number we picked; <strong>[ours]</strong> is our own arithmetic or simulation.</Prose>

<Prose>In brief [ours]. “How many dimensions” has three meanings: the number of hidden causes (here 2), the number of straight axes the clean activity needs (for one hidden angle, {bx(1).count80}, {bx(4).count80} or {bx(16).count80} for 80% of the variance at a wide, medium or narrow jet, exactly), and the number of axes worth keeping in noisy counts for a stated purpose. <strong>The 80% rule answers none of them.</strong> On raw counts at the base setting it left an unexplained share U, measured against the true rate, of {U('base', '80% rule', 'raw')} of the training mean’s error, where the best number of axes left {U('base', 'best kept count', 'raw')}; on dim gauges it left {U('dim', '80% rule', 'raw')}, worse than sending the training mean; on bright gauges it was within .05 of the best ({U('bright', '80% rule', 'raw')} against {U('bright', 'best kept count', 'raw')}). Rules that use the data a second time land closer: the <strong>shuffle line</strong> ({U('base', 'shuffle line')} on square-root counts at the base setting), <strong>held-out gauges</strong> ({U('base', 'held-out gauges')}) and <strong>factor analysis scored on held-out time</strong> ({U('base', 'factor analysis')}), against a best of {U('base', 'best kept count')}. A simple rival stays strong: <strong>smoothing each gauge alone</strong> in time, with no model across gauges, left {U('base', 'smoothing alone')} at the base setting and {U('n20', 'smoothing alone')} with 20 gauges, where the best number of axes left {U('n20', 'best kept count')}. On square-root counts, smoothing first and then keeping axes beat smoothing alone in {spBelowSmooth} of 8 settings, but beat the best number of axes in only {a4count} of 8; it was worse in {spWorse.length} and level in {spLevel.length}. A flat picture of the first two axes can lose the hidden angle of a narrow jet. And when every gauge drifts on its own, with no shared cause at all, a steep spectrum and a held-out gain appear, and the test we planned to unmask them, beating copies of the data slid in time, <strong>failed</strong>: the drifting gauges beat all their slid copies in {cl.above_slid} of 20 runs.</Prose>

<H2>{"1. Many cells, one cloud"}</H2>

<Prose>Start with the biology. An electrode shank in tissue has several recording sites; each site picks up the spikes of the neurons near it, and a threshold turns them into events (<a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a>). Counting a site’s events in bins of a fixed width turns a recording into numbers (<a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a>). One row per bin and one column per site or neuron is the <strong>population matrix</strong>. The drawing follows four sites from left to right: the shank with its four amber sites among the neurons, each site’s ticks on its own row, the dashed one-second bins, and, down the white arrow, the matrix below, where each cell counts the ticks of one site in one bin.</Prose>

<TissueFigure />

<Prose>Many recordings show that the activity of N neurons is far more constrained than N independent numbers: the cells rise and fall together in a few patterns. A widely used survey notes that the stochastic part of spiking “tends to be Poisson-like” and recommends methods that separate it from what is shared across neurons <Src id="cunningham">Cunningham and Yu 2014</Src>. A head-direction population is the canonical example of a few patterns. The drawing shows the setting from above: a mouse in a round arena, its recording cap and cable on its head, its head pointing 40° clockwise from the arena’s 0° mark (the amber arrow and arc). On the right are eight head-direction cells, each drawn at the direction it prefers with an arrow pointing that way. The two whose preferred directions lie near 40° are firing (filled amber, with spikes beside them); the others are nearly silent. Turn the mouse and the firing moves round the ring of preferred directions: one angle, the heading, decides the activity of every cell.</Prose>

<HeadDirectionFigure />

<Prose>That is why such a population lies on a ring. A survey reports that thalamic head-direction activity in mice lies on a ring with intrinsic dimensionality 1, whose embedding dimensionality was “much larger than one” (Jazayeri and Ostojic, describing Chaudhuri and colleagues <Src id="jazayeri">Jazayeri and Ostojic 2021</Src>). The cells’ arrangement by preferred direction is a way of drawing them, not their layout in the thalamus. The field below is built to have such a ring.</Prose>

<FieldFigure />

<Prose>Here is the world, part by part in the drawing, seen from above. The gun in the centre, a turntable with a barrel, points its jet, the amber wedge, in direction ξ; it turns about once every 36 seconds, at a speed that wanders by about 40% [choice]. The twelve drawn gauges (sixty in the runs) stand round it, each a round funnel seen from above; gauge i, ringed in white, stands at direction ξ<sub>i</sub>, the white arc measured from the dotted 0° line, as the amber arc measures the jet’s ξ. The gauges filled amber are catching water now. Each gauge catches most when the jet points its way: its rate follows a tuning bump whose narrowness is ν, set by the nozzle (section 4 draws a medium and a narrow bump). This is the tuning curve of <a href={coding}>Neural Population Coding &amp; Tuning Curves</a>, where a ring of light meters reads a lantern one window at a time; what is new here is the whole cloud of all gauges over time. The blue pipe brings the mains at pressure G, which wanders slowly and makes every gauge wetter or drier together.</Prose>

<Prose>What does a gauge record? The next drawing cuts one open. Water from the jet falls into the funnel and drips into one of two small buckets on a pivot. The raised bucket fills until it is heavy enough to tip; it empties through the drain and lifts the other bucket under the spout. On each tip, the salmon magnet on the bucket passes the switch on the wall, and one click runs down the cable to the logger. Below, the logger’s record: seven clicks in four seconds, counted in one-second bins as 2, 0, 3 and 2. That is the same path as the first drawing of this section, a threshold event per spike and a count per bin, and the same matrix comes out.</Prose>

<GaugeFigure />

<Prose>A tip comes whenever a bucket is full, at a moment no one chooses, so we model each gauge’s clicks in a bin of Δt = 1 s as Poisson counts K<sub>i</sub> around its rate R<sub>i</sub> [choice]:</Prose>

<Equation>{"R_i(t) = G(t)\\,\\bigl(R_0 + R_{\\max,i}\\, e^{\\,\\nu\\,(\\cos(\\xi(t)-\\xi_i)-1)}\\bigr)"}</Equation>
<Equation>{"K_i(t) \\sim \\mathrm{Poisson}\\bigl(R_i(t)\\bigr)"}</Equation>

<Prose>with R<sub>0</sub> = 0.1 clicks per bin, R<sub>max,i</sub> = 2 clicks per bin times a size factor that differs between gauges, ν = 4, and a standard deviation of log pressure σ<sub>pres</sub> = 0.3 at the base setting [choice] (the bins are one second long, so per bin and per second are the same number). In tissue: gauge = neuron, click = spike, jet direction = head direction, narrowness = tuning width, pressure = a shared gain such as arousal (<a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a> treats its sources).</Prose>

<Prose>Now look at three gauges only, facing 0°, 80° and 170°, and give each an axis: K<sub>1</sub>, K<sub>2</sub>, K<sub>3</sub> in the drawing. One bin, three rates: one point. The white point is one bin, and its dashed drop to the floor and along the K<sub>1</sub> axis reads off its three coordinates. As the jet turns once, the point goes once round the closed loop, whose colour follows the jet’s direction (the wheel at the top left is the key).</Prose>

<ThreeAxesFigure />

<Prose>That is the whole subject in one drawing. A <strong>state space</strong> has one axis per cell; each bin is a point; the points of a recording form a cloud, and here the cloud lies on a curve, because one angle decides where the point is. A smooth curve or surface of states described by a few continuous variables is a <strong>manifold</strong>. With 60 gauges the loop lives in 60 axes and cannot be drawn; we need rulers.</Prose>

<H2>{"2. The population matrix and its axes"}</H2>

<Prose>Write the counts as a matrix with N<sub>b</sub> rows (bins) and N columns (gauges). <a href={pca}>PCA &amp; Dimensionality Reduction</a> taught the operations: subtract each column’s mean, rotate to orthogonal axes ordered by the variance along them, keep the first few, and rebuild the data from them. The kept coordinates of a bin are its <strong>scores</strong>; what is not kept is lost. The SVD of the centred matrix gives all of it at once (<a href={svd}>Matrix Decompositions</a>, section 5). The drawing does it with three gauges: the grey plane is the plane of the first two axes, the white points are bins on the loop, each salmon dashed line is a drop onto the plane (what is lost), and each hollow square is the foot of a drop, whose two coordinates in the plane are the bin’s two scores.</Prose>

<ProjectionFigure />

<Prose>In a device the two halves of that operation sit at the two ends of a radio link. Follow the next drawing from the top. The array in cortex gives 60 counts per bin. The chip on the headstage multiplies them by the q kept axes, fitted beforehand, and sends only the q scores (amber). The receiver, a computer at the other end, rebuilds 60 rates as the training mean plus the scores times the same axes. The radio carries q numbers per bin instead of 60, and what the receiver shows is the cloud flattened onto the kept axes: the drops of the drawing above are exactly what never arrives. Choosing q is therefore a choice of what to lose.</Prose>

<LinkFigure />

<Prose>Three facts carry over to recordings. Rows are bins, so the axes describe how gauges vary together across time. The variance along axis j, written σ<sub>j</sub><sup>2</sup>, is in squared clicks per bin. And raw counts are uneven in their noise: a Poisson count’s variance equals its mean, so busy gauges are noisier than quiet ones. Taking √(K + 3/8) steadies that spread to about 1/4 for counts that are not too small [choice: a standard variance-stabilising transform; below about one click per bin the variance is smaller than 1/4]. The page runs every rule on raw counts and on square-root counts.</Prose>

<Prose>The first program builds a small field of 12 gauges, computes the axes by the SVD, checks them against scikit-learn, and counts.</Prose>
<Program file="one_field.py" />
<Output file="one_field.stdout.txt">{`population matrix: rows = bins, columns = gauges: (1200, 12)
first three bins of clicks:
    2  0  2  1  0  0  0  0  0  0  0  0
    1  1  0  0  0  0  0  0  1  0  1  0
    2  0  0  0  0  0  0  0  0  0  1  0

variance along each axis: 0.513 0.254 0.198 0.155 0.104 0.097 0.096 0.089 0.086 0.080 0.071 0.070
same from scikit-learn's PCA: True
cumulative share: 0.28 0.42 0.53 0.62 0.67 0.73 0.78 0.83 0.88 0.92 0.96 1.00
80% rule keeps 8 axes; largest gap keeps 1
participation ratio PR = (sum var)^2 / sum var^2 = 7.28
shuffle line (95th percentile of slid copies): 0.288 0.233 0.207 0.184 0.170 ...
shuffle line keeps 2 axes

first held-out bin on axes 1 and 2: [1.244 0.388]
held-out input error by kept count 0..12:
   0.139 0.103 0.084 0.066 0.055 0.048 0.041 0.033 0.025 0.019 0.012 0.006 0.000
never rises: True`}</Output>
<Prose>The variances fall steeply over the first few axes and then flatten at about 0.07 to 0.10: that flat floor is the clicks’ own noise, spread over every direction. Here it sits well below 1/4, because these gauges click less than once per bin on average. The rest of the page asks which axes are worth keeping. The last lines already show a trap, taken up in section 5.</Prose>

<H2>{"3. Three counts that are not the same"}</H2>

<Prose>“How many dimensions does this population have?” has three different answers, and every number on this page says which one it is. The drawing shows them on three rings coloured by the same angle: a flat ring, a twisted ring that rises and falls twice as it goes round, and the flat ring blurred by noise into a band of points.</Prose>

<ThreeCountsFigure />

<ul>
<li>The <strong>intrinsic count</strong>: the number of hidden continuous variables needed to say where the state is. Jazayeri and Ostojic define it as “the minimal number of continuous variables needed to parametrize the manifold” <Src id="jazayeri">Jazayeri and Ostojic 2021</Src>. All three rings have intrinsic count 1. In the field it is 2 (jet direction and pressure), or 1 with the pressure held still.</li>
<li>The <strong>linear count</strong>: the number of straight axes the clean states need; their “embedding dimension” is “the number of dimensions explored by the manifold within the ambient Euclidean space” <Src id="jazayeri">Jazayeri and Ostojic 2021</Src>. The flat ring needs 2, the twisted ring 3.</li>
<li>The <strong>kept count</strong> q<sub>kept</sub>: the number of axes worth keeping in noisy data for a stated purpose (here, rebuilding the rates). For the noisy ring it depends on how thick the band is. It moves with the noise, the number of gauges and the length of the recording.</li>
</ul>

<Prose>A share of variance turns into a count only with a threshold. A smooth count that needs none is the <strong>participation ratio</strong>, defined here as</Prose>

<Equation>{"\\mathrm{PR} = \\frac{\\bigl(\\sum_j \\sigma_j^2\\bigr)^2}{\\sum_j \\sigma_j^4}"}</Equation>

<Prose>If one axis holds all the variance, PR = 1; if M axes share it equally, PR = M; otherwise it lies between. The small field of section 2 has PR = 7.28 on its counts, much of it noise. The next section computes the linear count exactly for the clean ring.</Prose>

<H2>{"4. One hidden angle, many straight axes"}</H2>

<Prose>Take an even ring (gauges evenly spaced, all the same size), no pressure changes, and a jet that spends equal time in every direction. Then the clean rates have an exact spectrum. Write the bump as a sum of cosines, e<sup>ν cos d</sup> = I<sub>0</sub>(ν) + 2 Σ<sub>n≥1</sub> I<sub>n</sub>(ν) cos(nd), where d is the jet’s direction minus the gauge’s and I<sub>n</sub> is the modified Bessel function of order n (a standard function; numerical libraries compute it). On an even ring the axes are pairs of patterns round the ring, cos(nξ<sub>i</sub>) and sin(nξ<sub>i</sub>), and each axis of pair n has variance proportional to I<sub>n</sub>(ν)<sup>2</sup>.</Prose>

<div className="dr-statement">
<Prose><strong>The exact ring spectrum [ours, derived].</strong> Even ring of equal gauges, jet direction uniform over the circle, no pressure changes: each axis of pair n (n = 1, 2, …) has variance N·R<sub>max</sub><sup>2</sup>·(e<sup>−ν</sup>I<sub>n</sub>(ν))<sup>2</sup>, and the shares follow from Σ<sub>n</sub> I<sub>n</sub>(ν)<sup>2</sup> = I<sub>0</sub>(2ν), the sum running over all integers n. With pressure G independent of the jet, the pairs are scaled by the mean of G<sup>2</sup> and one more axis appears, along the mean pattern (all gauges wetter), with variance N·Var(G)·(R<sub>0</sub> + R<sub>max</sub>e<sup>−ν</sup>I<sub>0</sub>(ν))<sup>2</sup>.</Prose>
</div>

<Prose>The drawing shows why the count grows. In each panel the amber curve is one gauge’s bump against the angle between jet and gauge; the blue dashed curve is the bump rebuilt from the first harmonic pair only, the salmon dotted curve from the first three pairs. At ν = 4 three pairs already match the bump; at ν = 16 the bump’s sharp edges need many more.</Prose>

<HarmonicsFigure coef={coef} />

<Table caption="Linear count of one hidden angle on an even ring (clean rates, exact) [ours]" headings={['narrowness ν', 'participation ratio', 'axes for 80%', 'axes for 90%', 'share kept by the first two axes']} rows={R.b_exact.map(r => [String(r.nu), r.PR.toFixed(2), String(r.count80), String(r.count90), share3(r.first_two)])} />

<Prose>A simulation of 120 evenly spaced gauges of unequal size agrees ({R.b_sim_check.map(s => `ν = ${s.nu}: PR ${s.PR.toFixed(2)}, 80% at ${s.count80}`).join('; ')}; line B1 {verdict('B1')}). One angle, and at ν = 16 the clean loop needs {bx(16).count80} straight axes for 80% of its variance. In the lab, move the narrowness and the pressure: the bars are the shares of the first twelve axes (amber for jet pairs, blue for “all gauges wetter”), and the picture on the right places the clean states on the first two axes, coloured by the jet’s direction.</Prose>

<RingLab />

<Prose>With enough pressure change (try an SD of 0.8 at a medium jet), the axis “all gauges wetter” overtakes the first jet pair, and the flat picture of the first two axes shows the pressure on one of them. Which pattern the first axis follows depends on how much each cause varies, not on which cause matters.</Prose>

<H2>{"5. Choosing how many axes to keep"}</H2>

<Prose>The clean rates are never seen; the logger has clicks. Can the clicks say how many axes to keep? First, the trap. Fit the axes on the first part of the recording and rebuild the later bins from them. The error between a held-out bin and its rebuilt copy can only fall as more axes are kept. The bars are the errors printed by the program of section 2, for 0 to 12 kept axes: each is lower than the one before, down to zero.</Prose>

<TrapFigure />

<div className="dr-statement">
<Prose><strong>Held-out input error never rises [ours, derived].</strong> For fixed orthonormal axes v<sub>1</sub>, v<sub>2</sub>, … fitted on training bins, and any bin x with training mean μ, the squared error of rebuilding x from q axes is ‖x − μ‖<sup>2</sup> − Σ<sub>j≤q</sub> ((x − μ)·v<sub>j</sub>)<sup>2</sup>, which cannot rise as q grows. Holding the bins out does not change this, so this error cannot choose q<sub>kept</sub>: it always says “keep everything”. In our final runs it never rose ({line('A5').numbers}).</Prose>
</div>

<Prose>An honest choice needs a target that noise cannot satisfy. In a simulation the true rate is known, so we score every rule by the <strong>unexplained share</strong> U: the mean squared distance between the rebuilt rate and the true rate over the 1,000 later seconds, divided by the same for the training mean. U = 1 is no better than sending the mean; U = 0 is perfect. The true rate is read only to score; no rule sees it, and the best kept count found with it is a limit, not a rule. The logger, who has no true rate, needs rules that use the clicks a second time.</Prose>

<Prose><strong>The shuffle line</strong>, a time-respecting variant of parallel analysis: slide every gauge’s series in time by its own random offset, wrapping round at the end; compute the axis variances of the slid copy; repeat 20 times; keep the leading axes whose variance beats the 95th percentile of the same axis in the slid copies. In the drawing, the left four traces are four gauges as recorded, their bumps lined up because one jet drives them; on the right each is slid by its own offset (dotted: where it wraps round). Each keeps its own wiggles; the alignment, which is what a shared cause makes, is gone.</Prose>

<SlideFigure />

<Prose><strong>Held-out gauges</strong>: leave out a group of gauges, fit a given number of axes on the others, fit a straight-line map from those scores to the left-out gauges, and score the predictions on later bins; repeat for every group. The drawing numbers the steps on the matrix: (1) fit the axes on the held-in gauges in the fitting stretch, (2) fit the map to the held-out gauges in the same stretch, (3) project the later bins of the held-in gauges, (4) predict and score the held-out gauges there. A shared cause lets the held-in gauges predict the held-out ones; noise does not. The Neural Latents Benchmark calls this co-smoothing and scores it with a Poisson likelihood in bits per spike, against a flat mean rate <Src id="pei">Pei et al. 2021</Src>; we score squared error on square-root counts. It is the few-column form of the peer prediction in <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a>.</Prose>

<HeldoutFigure />

<Prose><strong>Factor analysis scored on held-out time</strong>: factor analysis is the probabilistic PCA of <a href={pca}>PCA &amp; Dimensionality Reduction</a> (section 10.3, where every coordinate shares one noise variance) with a private noise variance for every gauge instead. The drawing shows the model. The two shared causes at the top, the jet and the pressure, send arrows to every gauge; an arrow’s width is the factor’s weight on that gauge, its loading. What the factors give a gauge is its shared part. The salmon bells underneath are each gauge’s private noise: in probabilistic PCA all six have one width; in factor analysis each has its own, so a busy gauge, whose Poisson clicks scatter more, can have a wider bell than a quiet one.</Prose>

<FactorFigure />

<Prose>To choose its size, fit 1, 2, 3, … factors and keep the number whose likelihood on held-out stretches of time is highest, as a study of recordings from macaque visual cortex did (“selected the value for m that maximized the cross-validated data-likelihood” <Src id="williamson">Williamson et al. 2016</Src>).</Prose>

<Prose>Against them stand the rules that read the spectrum once: <strong>the 80% rule</strong> (and its 90% twin), the hand rule taught in many tutorials, with 80% “a common threshold” according to Jazayeri and Ostojic <Src id="jazayeri">Jazayeri and Ostojic 2021</Src>; <strong>the largest gap</strong> between neighbouring axis variances, an automatic elbow; and <strong>the library’s choice</strong>, scikit-learn’s <code>PCA(n_components="mle")</code> (Minka’s estimate). And the rivals that keep no axes: <strong>send every gauge</strong>, <strong>the training mean</strong>, and <strong>smoothing each gauge alone</strong> with a Gaussian kernel in time, its width chosen by predicting each bin from its neighbours with the bin itself left out (drawn below). A plain middle, <strong>shrink each axis</strong>, keeps every axis but scales its score by max(0, 1 − noise/σ<sub>j</sub><sup>2</sup>), with the noise variance set to the mean count on raw counts and 1/4 on square-root counts; it was planned at design and run once on trial seeds as a program check, not tuned. Finally <strong>smoothing + PCA</strong>: smooth first, then choose q<sub>kept</sub> by held-out gauges on the smoothed counts.</Prose>

<Prose>The drawing shows smoothing each gauge alone on one gauge. The grey bars are its clicks in 32 seconds. The shaded bell is the kernel window centred on one bin t: the smoothed rate at t is the mean of the bars weighted by the bell’s height, and the amber line is that mean at every bin as the window slides along (the arrow). To set the bell’s width, bin t is left out (the dashed box) and predicted from its neighbours alone (the white dot); the width whose left-out predictions miss least over all bins is kept. No other gauge is used.</Prose>

<SmoothingFigure />

<Prose>Why should the 80% rule fail on clicks? Independent Poisson noise adds about the mean count to the variance along every axis, the flat floor of section 2. With dim gauges the hidden structure holds only a small part of the total variance, and 80% of the total can be reached only by keeping many axes of floor, which puts noise back into the rebuilt rates. Each setting below ran on 20 seeds (square root) and 10 seeds (raw counts) of 3,000 seconds, the first 2,000 to fit, the last 1,000 to score [ours]. The lab reads one of those runs: the bars are the axis variances with the salmon shuffle line over them, the amber curve below is U for every kept count with the rules’ choices marked under it, and the lower plot is one gauge’s clicks, its true rate and the rate rebuilt from your kept count.</Prose>

<KeepLab />

<Table caption="Median unexplained share U against the true rate, and median kept count, square-root counts, 20 runs per setting [ours]" headings={['setting', 'best kept count (a limit)', '80% rule', 'shuffle line', 'held-out gauges', 'factor analysis', 'smoothing alone', 'smoothing + PCA']} rows={WORLDS.map(w => [WNAME[w], `${U(w, 'best kept count')} at ${Q(w, 'best kept count')}`, `${U(w, '80% rule')} at ${Q(w, '80% rule')}`, `${U(w, 'shuffle line')} at ${Q(w, 'shuffle line')}`, `${U(w, 'held-out gauges')} at ${Q(w, 'held-out gauges')}`, `${U(w, 'factor analysis')} at ${Q(w, 'factor analysis')}`, U(w, 'smoothing alone'), `${U(w, 'smoothing + PCA')} at ${Q(w, 'smoothing + PCA')}`])} />

<Table caption="The same (U against the true rate) on raw counts, 10 runs per setting [ours]" headings={['setting', 'best kept count (a limit)', '80% rule', 'shuffle line', 'held-out gauges', 'factor analysis', 'smoothing alone', 'smoothing + PCA']} rows={WORLDS.map(w => [WNAME[w], `${U(w, 'best kept count', 'raw')} at ${Q(w, 'best kept count', 'raw')}`, `${U(w, '80% rule', 'raw')} at ${Q(w, '80% rule', 'raw')}`, `${U(w, 'shuffle line', 'raw')} at ${Q(w, 'shuffle line', 'raw')}`, `${U(w, 'held-out gauges', 'raw')} at ${Q(w, 'held-out gauges', 'raw')}`, `${U(w, 'factor analysis', 'raw')} at ${Q(w, 'factor analysis', 'raw')}`, U(w, 'smoothing alone', 'raw'), `${U(w, 'smoothing + PCA', 'raw')} at ${Q(w, 'smoothing + PCA', 'raw')}`])} />

<Table caption="The other rules and rivals: median U against the true rate, square-root counts, 20 runs per setting [ours]" headings={['setting', '90% rule', 'largest gap', "library's choice", 'shrink each axis (program check)', 'send every gauge', 'training mean']} rows={WORLDS.map(w => [WNAME[w], U(w, '90% rule'), U(w, 'largest gap'), U(w, "library's choice"), U(w, 'shrink each axis'), U(w, 'send every gauge'), U(w, 'training mean')])} />

<Prose>The training mean’s U on square-root counts is a little above 1: its rates are the back-transformed mean of square roots, which sits below the mean count.</Prose>

<Prose>What the tables say, with the success lines that were fixed before the final runs:</Prose>
<ul>
<li><strong>The 80% rule follows the noise (line A1 {verdict('A1')}).</strong> On raw counts its median excess over the best kept count was {sgn(ex('base', '80% rule', 'raw'))} at peak 2, {sgn(ex('dim', '80% rule', 'raw'))} on dim gauges and {sgn(ex('bright', '80% rule', 'raw'))} on bright gauges. The square root helps it only a little ({sgn(ex('base', '80% rule'))} at the base setting).</li>
<li><strong>Rules that use the data twice (line A2 {verdict('A2')}):</strong> the shuffle line was within .05 of the best kept count (median excess) in {WORLDS.filter(w => ex(w, 'shuffle line') <= 0.05).length} of 8 settings, held-out gauges in {WORLDS.filter(w => ex(w, 'held-out gauges') <= 0.05).length} of 8, factor analysis in {WORLDS.filter(w => ex(w, 'factor analysis') <= 0.05).length} of 8. Runs within .05, setting by setting in the order of the table: shuffle line {WORLDS.map(w => within(w, 'shuffle line')).join(', ')}; held-out gauges {WORLDS.map(w => within(w, 'held-out gauges')).join(', ')}.</li>
<li><strong>Smoothing alone against axes (line A3 {verdict('A3')}).</strong> Smoothing each gauge alone minus the best kept count: {ci(A('n20').smooth_minus_best)} with 20 gauges, {ci(A('n120').smooth_minus_best)} with 120. With few gauges there is little to borrow across gauges, and a slowly turning jet lets each gauge borrow across time instead; this reason was not tested by a separate run.</li>
<li><strong>Both together (line A4 {verdict('A4')}).</strong> On square-root counts, the counts this line was set on, smoothing + PCA was below smoothing alone in {spBelowSmooth} of 8 settings, but below the best kept count, interval excluding 0, in only {a4count} of 8 ({names(WORLDS.filter(w => A(w).smoothpca_minus_best[2] < 0))}); it was above it in {spWorse.length} ({names(spWorse)}) and level in {spLevel.length} ({names(spLevel)}). Seen after the final runs, not a planned line: on raw counts smoothing + PCA was below the best kept count in {spBelowRaw} of 8 settings, partly because the best kept count is worse on raw counts. The two figures do not conflict: {a4count} of 8 is on square-root counts, {spBelowRaw} of 8 on raw counts.</li>
<li><strong>The library’s choice (seen after the final runs).</strong> On square-root counts Minka’s estimate was within .05 of the best kept count (median excess) in {libGood.length} of 8 settings ({names(libGood)}) and not in {names(libBad)}.</li>
</ul>

<H2>{"6. What a flat picture keeps"}</H2>

<Prose>With the axes chosen, the next question is the curriculum’s: does a neat two-dimensional plot keep the relationship we care about? Here that relationship is the jet’s direction. Plot each bin at its first two scores, read the angle of the point round the centre, fit a rotation and a reflection on the training bins (a picture’s angle has no fixed zero or direction), and measure the error on later bins.</Prose>

<div className="dr-statement">
<Prose><strong>On an even ring the flat picture is the vector sum [ours, derived].</strong> Even ring, equal gauges, no pressure changes: the first two axes are the first cosine–sine pair, so a bin’s two scores are Σ(K<sub>i</sub> − K̄)cos ξ<sub>i</sub> and Σ(K<sub>i</sub> − K̄)sin ξ<sub>i</sub> (scaled alike), and the angle of the point is the angle of Σ K<sub>i</sub>e<sup>iξ<sub>i</sub></sup>, the vector sum of <a href={coding}>Neural Population Coding &amp; Tuning Curves</a>, up to a fixed rotation and reflection. With gauges at random places, of unequal sizes or under pressure, and with noisy counts, the two differ. At ν = 16 the first pair holds only .312 of the clean variance (the table of section 4), so it stands less clearly above the next pair.</Prose>
</div>

<Prose>The drawing shows the identity for one bin. On the left, each gauge of an even ring that clicked in this bin gives a grey arrow pointing its way, as long as its count (the numbers beside the gauges); laid head to tail, the arrows end where the amber arrow, their sum, points. On the right, the same bin is the white dot in the picture of the first two axes, among the other bins coloured by the jet’s direction, and the dashed ray to it has the angle of the amber sum. Where the box’s conditions fail (random places, unequal sizes, pressure), the two angles part.</Prose>

<VectorSumFigure />

<Prose>Our final runs place gauges at random directions with unequal sizes, so the two are printed side by side. Against them stands a neighbour map, <strong>Isomap</strong> (<a href={tsne}>t-SNE, UMAP &amp; Manifold Learning</a>, section 9, builds it). The drawing shows its idea on 24 invented bins along a curve shaped like a C. Each bin is joined to its nearest neighbours by the thin grey lines. The two ends, A and B, are close in a straight line (salmon dashed), which is what PCA measures, but far apart along the graph (amber), which is the way round the curve. Isomap measures shortest paths through the graph and places the bins so that those lengths are kept: on the right the C is laid flat, with A and B at opposite ends. For a ring of states the same rule keeps bins with distant angles apart even where the ring passes close to itself. It needs a number of neighbours; we ran 5, 10 and 20 on smoothed counts and 10 on raw counts, each fitted on 2,000 training bins, in this world only [ours, 20 runs per setting, 60 gauges, peak 2, 6,000 seconds with the last 2,000 scored].</Prose>

<NeighbourFigure />

<Table caption="Mean error of the jet direction read back, median over 20 runs, in degrees [ours]" headings={['readout', 'ν 4, no pressure', 'ν 4, pressure SD 0.3', 'ν 16, no pressure', 'ν 16, pressure SD 0.3']} rows={READOUTS.map(([k, n]) => [`${k}, ${n}`, err(4, 0, `${k}, ${n}`), err(4, 0.3, `${k}, ${n}`), err(16, 0, `${k}, ${n}`), err(16, 0.3, `${k}, ${n}`)])} />

<Prose>Line B3 {verdict('B3')}: {line('B3').numbers}. Seen after the final runs, not a planned comparison: on smoothed counts the vector sum, which needs no picture, read the angle within one degree of the best Isomap or better at every setting ({['4,0', '4,0.3', '16,0', '16,0.3'].map(k => { const [n, p] = k.split(',').map(Number); return err(n, p, 'vector sum, smoothed counts'); }).join(', ')}), and on raw counts far better than Isomap at ν = 16 ({err(16, 0.3, 'vector sum, counts')} against {err(16, 0.3, 'Isomap 10, counts')}). That fits the statement box above: the vector sum reads the first pair directly, and with gauges spread round the whole ring it is the readout <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> studies. Why the PC1–PC2 picture failed at ν = 16 where the vector sum did not was not tested by a separate run; the axes of a fitted PCA need not be the cosine–sine pair when the conditions of the box do not hold. A flat picture is for seeing the shape; for reading out the angle the vector sum did as well. The second and third axes (PC2–PC3) read the angle badly everywhere: the angle lives in the first pair, and choosing the wrong two axes of a correct analysis gives a wrong picture.</Prose>

<Prose>Can the clicks give the intrinsic count directly? The <strong>two-nearest-neighbour estimate</strong> d̂<sub>int</sub> uses only distances. In the drawing, the white point on the curve has its nearest neighbour at distance r<sub>1</sub> (amber) and its second nearest at r<sub>2</sub> (blue dashed), here on the other side and about twice as far; for points spaced at random along a curve the ratio r<sub>2</sub>/r<sub>1</sub> has a median of 2. In many dimensions, neighbours lie on every side and r<sub>2</sub> is barely longer than r<sub>1</sub>.</Prose>

<TwoNNFigure />

<Prose>Facco and colleagues introduce an estimator built on “only the distance of the first and the second nearest neighbor” <Src id="facco">Facco et al. 2017</Src>. Their condition is mild: the density need only be roughly even up to the second neighbour’s distance, and then the distribution of the neighbour ratio ρ<sub>nn</sub> = r<sub>2</sub>/r<sub>1</sub> depends on the dimension d and not on the density. For points spread evenly on a d-dimensional set it has density d·ρ<sub>nn</sub><sup>−d−1</sup> for ρ<sub>nn</sub> ≥ 1. Their published estimator uses the cumulative distribution: it plots −ln(1 − F(ρ<sub>nn</sub>)) against ln ρ<sub>nn</sub> for the points’ empirical distribution F, fits a straight line through the origin, and reads d as its slope, after discarding the 10% of points with the largest ratio, whose heavy tail unsettles the fit <Src id="facco">Facco et al. 2017</Src>. We use instead the maximum-likelihood estimate from the same density, a variant of theirs and not their estimator [ours, derived]. From n points it is</Prose>

<Equation>{"\\hat d_{\\mathrm{int}} = \\frac{n}{\\sum_{k=1}^{n} \\ln \\rho_{nn,k}}"}</Equation>

<Prose>(natural logarithm; condition: locally even density and no noise; unlike the published fit, it keeps every point). On 2,000 points per run [ours, ν = 4]: on the clean rates it read {dint(4, 0, 'clean rates')} without pressure and {dint(4, 0.3, 'clean rates')} with it, close to the true 1 and 2; without pressure, on the raw counts {dint(4, 0, 'counts')} ({drange(4, 0, 'counts')} over runs) and on smoothed counts {dint(4, 0, 'smoothed counts')}; with pressure SD 0.3, {dint(4, 0.3, 'counts')} and {dint(4, 0.3, 'smoothed counts')}. Noise at the scale of the nearest-neighbour distance fills every direction, so an intrinsic count estimated from raw counts measures mostly the noise (line B2 {verdict('B2')}: {line('B2').numbers}).</Prose>

<H2>{"7. Axes are not names"}</H2>

<Prose>It is tempting to name an axis after what it resembles: “PC1 is pressure”, “PC2 is the jet”. The lab of section 4 shows why that is unsafe: which pattern comes first depends on how much each cause varied in this recording. A small pressure change gave the jet the first two axes; a larger one put the pressure first. An axis is a direction of large variance in one recording, not a variable with a meaning. To claim that a direction follows a variable, change the variable and see the direction follow, and check that the claim survives another recording. <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a> owns the measured sources of shared signals (arousal, movement) and how to regress them out; this page owns only the geometry.</Prose>

<H2>{"8. Time in the picture, and the reversal test"}</H2>

<Prose>A picture of the scores is often drawn as a path, joining the bins in time order. Whether that path tells you anything PCA found is the subject of practice 3. A trial average over repeats of the same path draws a closed loop whenever the path repeats, whatever the code.</Prose>

<Prose>A stronger test changes the path. Switch the gun to its part-circle setting: on the left of the drawing it sweeps forward (amber) from 60° to 300° and back (blue). If the gauges code the jet’s direction, a forward and a backward visit to the same direction must land on the same state, whatever the time since the sweep began: on the right, each forward visit (circle) and backward visit (square) to the same direction sit together on the curve of states.</Prose>

<ReversalFigure />

<Prose>In our sweeps [ours, 20 runs, smoothed square-root counts of 60 gauges], the distance between forward and backward states matched by the same direction was a median {R.reversal['by angle'].median.toFixed(3)} of the mean distance between two random bins, and matched by the same time since the sweep began, at different directions, {R.reversal['by time'].median.toFixed(3)}. The world was built so that this must happen: the numbers show what the test looks like, not that it discovers anything. With real cells the test is a design choice: make the hidden variable return along another path. Rotations, flow fields and dynamical models of trajectories are the subject of <a href={dynamics}>Neural Population Dynamics &amp; Latent-State Models</a>.</Prose>

<H2>{"9. Structure with no shared cause"}</H2>

<Prose>Switch the jet off. Let every gauge’s nozzle clog and clear on its own: each gauge’s log rate takes an independent random walk, and nothing at all is shared. Now compute the axes [ours, 20 runs, square-root counts].</Prose>

<Prose>The drawing shows four such gauges. The jet is off, so nothing reaches them together. Each salmon line is one gauge’s rate, rising and falling on its own as its nozzle clogs and clears; the ticks under it are its clicks, dense where its rate is high. No line follows another: any structure the axes find here comes from slow drift, not from a shared cause.</Prose>

<CloggingFigure />

<Prose>The clean log rates put {rng(cw('clogging only')['clean PC1 share'])} of their variance on the first axis and needed only {cw('clogging only')['clean 80% count'].min} to {cw('clogging only')['clean 80% count'].max} axes for 80% (line C1 {verdict('C1')}: {line('C1').numbers}). This is a known property of random walks: in the limit of a long walk in many dimensions, the share of axis q tends to 6/(π<sup>2</sup>q<sup>2</sup>), about 60% on the first axis and 80% on the first two, and the walk drawn on two axes traces smooth Lissajous curves <Src id="antognini">Antognini and Sohl-Dickstein 2018</Src>. Our 60 gauges over 2,000 seconds are not that limit; the shares above are our own. The held-out gain, the share of held-out error removed by the best number of held-in axes on later bins, was {rng(cw('clogging only').gain)} with no shared cause, against {rng(cw('rain gun').gain)} for the rain gun.</Prose>

<Prose>The test we planned for telling them apart was the shift test of <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a>, applied to every gauge at once: compute the same gain after sliding every gauge’s series by its own offset (the drawing of section 5), 19 times, and believe a shared cause only if the real gain beats all 19. The idea is that a drift survives the slide and alignment between gauges does not. <strong>The planned test did not separate them (line C2 {verdict('C2')}).</strong> The rain gun beat all 19 slid copies in {gun.above_slid} of 20 runs and the gun with clogging in {cw('gun + clogging').above_slid} of 20, but the clogging-only world, with no shared cause at all, beat them too in {cl.above_slid} of 20 runs (95% interval {cpRange(cl.above_slid_ci)}), where a fair comparison would do so about once in 20. A slide makes one jump where each series wraps round; reversing a random half of the gauges in time keeps each drift without a jump, and did not repair it: the clogging world beat all 9 reversed copies in {cl.above_reversed} of 20 runs, where about 2 would be fair, and the gun in {gun.above_reversed} of 20. Why the copies fall short with drifting gauges was not studied. Nor is this the shift test as that lesson ran it, where it held for random walks: there one series is slid against one other and the statistic is a single correlation; here every gauge is slid by its own offset and the statistic is the held-out gain over 60 gauges. Which of these lets drift through was not studied either. The shuffle line, which applies the same slide to the spectrum, kept exactly one axis in {cl.shuffle_le1} of 20 clogging-only runs and four or five in every gun run (line C3 {verdict('C3')}): it, too, found one axis where nothing is shared.</Prose>

<Prose>An observation made only after the final runs, from these runs alone and not a test that has been shown to work: the size of the margin differed. The gun’s gain ({rng(gun.gain)}) stood far above its largest slid gain (at most {share3(gun.slid_max.max)}), while the clogging gain ({rng(cl.gain)}) lay inside the range of its own slid copies (their largest had a median of {share3(cl.slid_max.median)}). What the page can say is narrower: a structure test needs a null whose drift matches the data’s, and copies made by sliding or reversing did not match it here. Practice 7 tries one more transform; another recording or another session is another way to look.</Prose>

<Prose>In the lab, choose a world. On the left, the first bins on the first two axes, joined in time order from the amber dot; with counts this noisy the path is a tangle in every world, and the smooth curves of the clean walks are hidden under the clicks’ noise. On the right, the real held-out gain (amber diamond) beside the gains of the 19 slid copies (salmon crosses). The lab shows seed 2101, one of the {20 - cl.above_slid} clogging runs in which the real gain did not beat every slid copy; in the other {cl.above_slid} it did.</Prose>

<StructureLab />

<H2>{"10. The answer"}</H2>

<Prose>How many numbers does the field need? It depends on which count is meant. The hidden causes are two. The straight axes for the clean activity of one hidden angle are {bx(1).count80}, {bx(4).count80} or {bx(16).count80} for 80% at a wide, medium or narrow jet, exactly. The axes worth keeping in the clicks, for rebuilding the rates, were a median of {Q('base', 'best kept count')} at the base setting on square-root counts [ours]. The 80% rule kept {Q('base', '80% rule', 'raw')} on raw counts and left {U('base', '80% rule', 'raw')} of the training mean’s error against a best of {U('base', 'best kept count', 'raw')}; on dim gauges it was worse than the mean ({U('dim', '80% rule', 'raw')}), on bright gauges within .05 of the best ({U('bright', '80% rule', 'raw')} against {U('bright', 'best kept count', 'raw')}). The logger finds a good count from the clicks alone with the shuffle line, held-out gauges or factor analysis scored on held-out time; on raw counts held-out gauges overshoots more ({U('base', 'held-out gauges', 'raw')} at the base setting). Smoothing each gauge alone is a strong rival: {U('n20', 'smoothing alone')} against a best of {U('n20', 'best kept count')} with 20 gauges, {U('n120', 'smoothing alone')} against {U('n120', 'best kept count')} with 120; on square-root counts, smoothing and then keeping axes beat smoothing alone in {spBelowSmooth} of 8 settings but the best number of axes in only {a4count} of 8 (worse in {spWorse.length}, level in {spLevel.length}). A flat picture of the first two axes read the jet’s direction well at a medium jet (ν 4: {err(4, 0.3, 'PC1-PC2, smoothed counts')} on smoothed counts with pressure) and poorly at a narrow jet (ν 16: {err(16, 0.3, 'PC1-PC2, smoothed counts')}), where a neighbour map kept it ({err(16, 0.3, 'Isomap 10, smoothed counts')}), and so did the vector sum without any picture ({err(16, 0.3, 'vector sum, smoothed counts')}; the vector sum: seen after the final runs). And a steep spectrum is no evidence of a shared cause: independent drift made one, and our planned test, beating slid copies of the data, was fooled by drift in {cl.above_slid} of 20 runs. A structure test needs a null whose drift matches the data’s; ours did not.</Prose>

<Table caption="The page in one table" headings={['question', 'answer', 'the numbers behind it']} rows={[
  ['How many dimensions?', 'Three different counts: hidden causes, straight axes, axes worth keeping.', `hidden causes 2; straight axes for 80% ${bx(1).count80}, ${bx(4).count80}, ${bx(16).count80} at ν 1, 4, 16 [ours, exact]; kept median ${Q('base', 'best kept count')} at the base setting [ours]`],
  ['Does the 80% rule choose well?', 'No: it follows the noise. Within .05 of the best on bright gauges, worse than the mean on dim ones (raw counts).', `U against the true rate ${U('base', '80% rule', 'raw')} vs best ${U('base', 'best kept count', 'raw')} at peak 2; ${U('dim', '80% rule', 'raw')} at peak 0.5; ${U('bright', '80% rule', 'raw')} vs ${U('bright', 'best kept count', 'raw')} at peak 8 [ours]`],
  ['What chooses well from the clicks alone?', 'The shuffle line, held-out gauges and factor analysis on held-out time.', `U against the true rate, base, square root: ${U('base', 'shuffle line')}, ${U('base', 'held-out gauges')}, ${U('base', 'factor analysis')} vs best ${U('base', 'best kept count')} [ours]`],
  ['Is a model across gauges needed at all?', 'Not with few gauges: smoothing each gauge alone wins there. On square-root counts, smoothing then axes beat smoothing alone everywhere, but the best number of axes only in some settings.', `U against the true rate, 20 gauges: smoothing ${U('n20', 'smoothing alone')} vs best axes ${U('n20', 'best kept count')}; 120 gauges: ${U('n120', 'smoothing alone')} vs ${U('n120', 'best kept count')}; square-root counts: smoothing then axes below smoothing alone in ${spBelowSmooth} of 8, below the best axes in ${a4count} of 8, worse in ${spWorse.length} [ours]`],
  ['Can held-out rebuilding error choose the count?', 'No: it never rises, so it always says keep everything.', `never rose: ${line('A5').numbers} [ours, derived]`],
  ['Does the flat picture keep the hidden angle?', 'It kept it at a medium jet (ν 4) and lost much of it at a narrow jet (ν 16). There a neighbour map kept it better, and the vector sum, with no picture, did as well (seen after the final runs).', `smoothed, pressure SD 0.3: ν 4 PC1-PC2 ${err(4, 0.3, 'PC1-PC2, smoothed counts')}; ν 16: PC1-PC2 ${err(16, 0.3, 'PC1-PC2, smoothed counts')}, vector sum ${err(16, 0.3, 'vector sum, smoothed counts')}, Isomap 10 ${err(16, 0.3, 'Isomap 10, smoothed counts')} [ours]`],
  ['Can the intrinsic count be read from raw counts?', 'No: noise fills every direction.', `two-nearest-neighbour estimate, ν 4 with pressure: clean ${dint(4, 0.3, 'clean rates')}, counts ${dint(4, 0.3, 'counts')}, smoothed ${dint(4, 0.3, 'smoothed counts')} [ours]`],
  ['Is a steep spectrum evidence of a shared cause?', 'No: independent drift makes one. Beating slid copies was not enough either: drift fooled that test. A null must match the data’s drift.', `gain above all slid copies: gun ${gun.above_slid}/20, clogging only (no shared cause) ${cl.above_slid}/20 [ours]`],
]} />

<H3>{"What this page did not show"}</H3>
<ul>
<li>The field is a model: Poisson clicks, one smooth bump per gauge, a slow pressure that multiplies every gauge. Real neurons are not Poisson, their tuning is not one bump, and shared signals need not multiply.</li>
<li>The best kept count was found against the true rate, which a recording never has. Other purposes (decoding a behaviour, compressing for a radio with a bit budget) can want a different count; we scored only the rebuilding of rates.</li>
<li>Every split was in time within one recording. A claim about another day, another animal or another array needs splits of that kind (<a href={cv}>Cross-Validation &amp; Hyperparameter Tuning</a>).</li>
<li>We analysed no recording. The neural examples (head direction, macaque visual cortex) are quoted from papers for what they did.</li>
<li>Why slid and reversed copies fall short of drifting gauges, so that drift alone beats them, was not studied; nor was any other null (for example one fitted to each gauge’s drift).</li>
<li>Shrink each axis was run once on trial seeds as a program check and not tuned. Its noise variance of 1/4 on square-root counts is too large for gauges that click less than about once per bin, where the true spread is smaller, so it keeps too few axes there.</li>
</ul>

<section className="lesson-branch dr-branch">
<p className="dr-branch-head"><strong>Deeper.</strong> Three branches for a second reading: why factor analysis, two repeats of the same path, and how real pipelines differ.</p>

<Prose><strong>Factor analysis.</strong> PCA treats all variance alike; factor analysis models each gauge as a few shared factors plus a private noise of its own size. Poisson noise is private and grows with the rate, so factor analysis separates it better on raw counts. Cunningham and Yu describe it as PCA “with the addition of an explicit noise model” that “preserves variance that is shared across neurons” <Src id="cunningham">Cunningham and Yu 2014</Src>. Williamson and colleagues found that the shared dimensionality chosen this way rose with the number of neurons and the number of trials in their recordings <Src id="williamson">Williamson et al. 2016</Src>, a reminder that a kept count describes a recording, not the brain.</Prose>

<Prose><strong>Two repeats of the same path.</strong> If the jet could take exactly the same path twice, the two recordings K<sup>(1)</sup> = S + E<sub>1</sub> and K<sup>(2)</sup> = S + E<sub>2</sub> would share the signal S and have independent noises. Then the covariance between the two repeats, E[(K<sup>(1)</sup> − μ)(K<sup>(2)</sup> − μ)<sup>T</sup>], equals the covariance of S: the noise drops out [ours, derived; condition: noises with mean zero, independent of each other and of S]. Projecting both repeats on axes fitted to one of them gives each axis’s signal variance with no noise floor, a fourth way to choose a count when repeats exist. Stringer and colleagues published this as cross-validated PCA: about 10,000 neurons recorded at once in mouse primary visual cortex while 2,800 natural images were shown twice in the same order; axes found from the first repeat were scored on the second, so that only variance tied to the images survived <Src id="stringer">Stringer et al. 2019</Src>. The variance of the n-th axis fell as a power law, close to 1/n, and the authors argue it is not inherited from the images’ own spectrum, since it persisted after the images were whitened <Src id="stringer">Stringer et al. 2019</Src>. That is the same identity with a different purpose: there it measured how stimulus-related variance spreads over thousands of axes, not how many to keep.</Prose>

<Prose><strong>How real pipelines differ.</strong> Demixed PCA looks for axes that follow chosen task variables; GPFA and sequential autoencoders smooth in time with a dynamical model (<a href={dynamics}>Neural Population Dynamics &amp; Latent-State Models</a>); <a href={ica}>Independent Component Analysis (ICA)</a> and <a href={nmf}>Non-Negative Matrix Factorization (NMF)</a> change what a good axis is. For implants, decoders built on a few latent coordinates have been used to ask which new activity patterns a brain can learn (<a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a> quotes one such study); a link’s bit budget is the subject of <a href={telemetry}>Wireless Neural Telemetry, Power Budgets and Thermal Constraints</a>.</Prose>
<p className="dr-branch-end">End of the deeper branches.</p>
</section>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with NumPy, SciPy and scikit-learn on one processor thread. The world and the rules, the four final programs and the judge:</Prose>
<Program file="field.py" />
<Program file="rules.py" />
<Program file="finals_a.py" />
<Program file="finals_b.py" />
<Program file="finals_c.py" />
<Program file="reversal.py" />
<Program file="judge.py" />

<Prose>The final runs took {(R.cpu_minutes.a + R.cpu_minutes.b + R.cpu_minutes.c).toFixed(1)} minutes of processor time ({R.cpu_minutes.a.toFixed(1)} for experiment A, {R.cpu_minutes.b.toFixed(1)} for B, {R.cpu_minutes.c.toFixed(1)} for C). That passed the budget: 55 minutes were planned, 65 approved during the runs when the first estimate rose, and experiment A then cost nearly twice our estimate; all runs were already queued and were completed, and nothing was run after them. The success lines were fixed before the final seeds 2101 to 2120 were opened; raw counts ran on seeds 2101 to 2110 only, a cut fixed before the runs to keep within the time budget. <code>judge.py</code> prints every table of this page and then judges the lines. The <a href={files + 'README.md'}>README</a> lists every file and <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is the whole printout.</Prose>
<Output file="judge.stdout.txt (the success lines)">{R.lines.map(l => `${l.id.padEnd(4)}${l.pass ? 'YES' : 'FAILED'}  ${l.text}\n     ${l.numbers}`).join('\n') + `\n\n${passed} of ${R.lines.length} lines hold`}</Output>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1 to 3 need paper; tasks 4 to 8 need the programs above or a few lines of NumPy. Every task about gauges is about the model.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Count a small spectrum"}</H3>
<Prose>Four axes have variances 4, 2, 1 and 1 (squared clicks per bin). Compute the participation ratio and the number of axes the 80% rule keeps. Then add a fifth axis of variance 0.5: which of the two changes?</Prose>
<details><summary>Hint</summary><Prose>PR divides the square of the sum by the sum of the squares. For the rule, add shares from the top until 0.8 is reached.</Prose></details>
<details><summary>Solution</summary><Prose>Sum 8, sum of squares 16 + 4 + 1 + 1 = 22, PR = 64/22 = 2.91. Shares 0.5, 0.75, 0.875: the 80% rule keeps 3. With the fifth axis: sum 8.5, sum of squares 22.25, PR = 72.25/22.25 = 3.25; shares 0.471, 0.706, 0.824, so the rule still keeps 3. PR moved by about a tenth while the rule did not move: PR responds smoothly to every axis, the rule only when a share crosses its threshold.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. A narrower jet by hand"}</H3>
<Prose>On an even ring with no pressure, the values of e<sup>−8</sup>I<sub>n</sub>(8) for n = 1 to 10 are 0.1341, 0.1099, 0.0792, 0.0505, 0.0287, 0.0146, 0.0067, 0.0028, 0.0011 and 0.0004 (higher orders are below 0.0002). Using the statement box of section 4, find the share of the clean variance kept by the first four axes and the number of axes needed for 90%.</Prose>
<details><summary>Hint</summary><Prose>Each n gives two axes of equal variance, proportional to the square of its value. The total is the sum over all pairs.</Prose></details>
<details><summary>Solution</summary><Prose>Squares: 0.01799, 0.01208, 0.00627, 0.00255, 0.00082, 0.00021, 0.00005, 0.00001 (the rest are negligible); their sum is 0.03999, so the total over both axes of every pair is 0.07997. The first four axes are pairs 1 and 2: 2 × 0.03007/0.07997 = 0.752. Five axes add one axis of pair 3: 0.752 + 0.00627/0.07997 = 0.830; six axes: 2 × 0.03634/0.07997 = 0.909. So 90% needs 6 axes.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Shuffle the rows"}</H3>
<Prose>You randomly reorder the bins (rows) of a population matrix before running PCA. Which of these change: the axes, the variances, the set of scores, the trajectory drawn through the scores in row order, the held-out-gauges score with contiguous blocks of rows? Why?</Prose>
<details><summary>Hint</summary><Prose>Which quantities depend on the covariance only, and which on the order of the rows?</Prose></details>
<details><summary>Solution</summary><Prose>The axes, the variances and the set of scores do not change: the centred covariance is a sum over rows, unchanged by their order, and each row keeps its own scores. The drawn trajectory changes completely: it was made by joining rows in time order, information PCA never used. The held-out score changes because the contiguous blocks now hold bins from all times, so the scored bins are no longer later than the fitting bins, and a slow drift can leak from one to the other.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Plan the split for the claim"}</H3>
<Prose>An invented implant team records 96 channels in two sessions a day for 10 days. They want two claims: (a) a decoder built on q<sub>kept</sub> latent coordinates fitted on day 1 still works on day 10; (b) “these channels share a five-dimensional latent signal”. For each, say how you would split the data to choose q<sub>kept</sub> and to test the claim, and which rule of this page you would use.</Prose>
<details><summary>Hint</summary><Prose>The split should leave out what the claim is about.</Prose></details>
<details><summary>Solution</summary><Prose>(a) The claim is about days: fit the axes and the decoder on day 1 only, choose q<sub>kept</sub> inside day 1 by contiguous time folds (held-out channels or factor analysis), and test once on day 10, untouched; a choice made with day-10 data would leak the answer. (b) The claim is about shared structure: choose q<sub>kept</sub> by held-out channels or factor analysis on later blocks within each session, do not rely on beating copies in which every channel is slid in time (on this page drifting channels with nothing shared beat such copies in most runs): look at the structure after removing slow drift and check that it recurs in other sessions, and report the count per session and whether it is stable across days, since a count that grows with recording length or channel count describes the recording. The 80% rule for neither.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. The component that moved"}</H3>
<Prose>In session A of an invented recording, the first principal component follows the pupil. In session B, a day later and with the same cells, the first component follows running speed, and the direction that follows the pupil is now the third. A colleague concludes that “the arousal signal moved”. (a) Give an explanation that needs no change in the cells. (b) What would you compare between the sessions instead of component numbers? (c) Name one check that the pupil relation in session A is not chance.</Prose>
<details><summary>Hint</summary><Prose>What decides the order of the axes? And a direction can be carried from one session to another as a fixed set of weights over the same cells.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Axes are ordered by variance in each recording. If the animal ran much more in session B, running took the largest share and pushed the pupil direction down the list, with the cells’ responses unchanged. (b) Compare directions, not ranks: take session A’s pupil-following direction (its weights over the cells), project session B’s activity on it and ask whether that projection still follows the pupil; or measure the angle between the two sessions’ pupil directions. (c) Two slow series correlate by chance, so test the pupil–component relation against copies of the pupil series shifted in time, and repeat in another session.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Run the shuffle line yourself"}</H3>
<Prose>With <code>field.py</code> and <code>rules.py</code>, build a field with 40 gauges, narrowness 8, peak 1, seed 31 and 3,000 bins. Take square roots, use the first 2,000 bins and compute the shuffle line’s kept count. Repeat with peak 4. Report both counts. Does brighter mean more axes kept here?</Prose>
<details><summary>Hint</summary><Prose><code>F.make_field(np.random.default_rng(31), n_bins=3000, N=40, nu=8.0, peak=1.0)</code>, then <code>R.pca_fit</code> and <code>R.q_shuffle</code> with a generator of your own (our run used <code>np.random.default_rng(1)</code> for the slides).</Prose></details>
<details><summary>Solution</summary><Prose>We ran it: the shuffle line keeps 6 axes at peak 1 and also 6 at peak 4. Brighter gauges did not add an axis here, although they raise every jet axis further above the noise floor (the median of the last ten axis variances was 0.046 and 0.067). Six axes are the first three jet pairs; from the values of practice 2, the fourth pair holds about 6% of the clean variance at ν = 8, and in this run it did not beat its slid copies at either brightness. Why it fails at peak 4 too was not studied. The count is the number of axes that beat the slid copies in this recording, not the linear count of the clean ring.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. Difference the drift away"}</H3>
<Prose>In the clogging-only world, replace each gauge’s square-root counts by their change from one bin to the next before computing the share of the first axis and the held-out gain. Predict first, then run it with seed 2101 and check.</Prose>
<details><summary>Hint</summary><Prose><code>np.diff(Z, axis=0)</code>. A random walk’s steps are independent.</Prose></details>
<details><summary>Solution</summary><Prose>Prediction: the steps of independent random walks are independent across gauges and times, so the spectrum of the changes should be nearly flat and the held-out gain near zero. We ran it on seed 2101: on the square-root counts the first axis held 0.182 of the variance and the held-out gain was 0.206; on the bin-to-bin changes the first axis held 0.026 (a perfectly flat spectrum of 60 axes would give 0.017) and the gain was 0.000, with no kept axis helping. Differencing removes the drift and the false structure with it; it would also weaken slow real signals, such as the pressure in the rain gun.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Prove the two-repeat identity"}</H3>
<Prose>Show the identity of the deeper branch: with K<sup>(1)</sup> = S + E<sub>1</sub> and K<sup>(2)</sup> = S + E<sub>2</sub>, the noises having mean zero and being independent of each other and of S, the cross-covariance of the repeats is the covariance of S. Then say what changes when both repeats share a slow drift D (K<sup>(r)</sup> = S + D + E<sub>r</sub>).</Prose>
<details><summary>Hint</summary><Prose>Expand the product and take expectations term by term.</Prose></details>
<details><summary>Solution</summary><Prose>With S centred: E[(S + E<sub>1</sub>)(S + E<sub>2</sub>)<sup>T</sup>] = E[SS<sup>T</sup>] + E[SE<sub>2</sub><sup>T</sup>] + E[E<sub>1</sub>S<sup>T</sup>] + E[E<sub>1</sub>E<sub>2</sub><sup>T</sup>]; the last three vanish by independence and zero means, leaving Cov(S). With a centred drift D shared by both repeats and independent of S, the cross-covariance becomes Cov(S) + Cov(D): the drift is counted as signal. The identity removes only noise that differs between repeats; anything common to both, drift included, survives.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Cunningham and Yu (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4433019/">Dimensionality reduction for large-scale neural recordings</a>. A survey of the methods and of how to choose among them.</li>
<li>Jazayeri and Ostojic (2021), <a href="https://arxiv.org/abs/2107.04084">Interpreting neural computations by examining intrinsic and embedding dimension of neural activity</a>. Short, with the ring as its running example.</li>
<li>Neuromatch Academy, <a href="https://compneuro.neuromatch.io/tutorials/W1D4_DimensionalityReduction/student/W1D4_Tutorial3.html">Dimensionality reduction, tutorial 3</a>. PCA on images, with the threshold rules this page questions.</li>
<li>Stringer and colleagues (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6642054/">High-dimensional geometry of population responses in visual cortex</a>. Cross-validated PCA on 10,000 neurons, and an argument for why the spectrum falls as it does; read with the deeper branch.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Facco et al. and Stringer et al. read in full on 29 December 2026. Only quoted fragments of running text are printed; no number was taken from a table or figure of any paper.</Prose>
<ul>
<li id="ref-cunningham">Cunningham, J. P. and Yu, B. M. (2014), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4433019/">Dimensionality reduction for large-scale neural recordings</a>, <em>Nature Neuroscience</em> 17:1500–1509. The description of factor analysis, the Poisson-like noise and the advice on choosing a dimensionality.</li>
<li id="ref-jazayeri">Jazayeri, M. and Ostojic, S. (2021), <a href="https://arxiv.org/abs/2107.04084">Interpreting neural computations by examining intrinsic and embedding dimension of neural activity</a>, arXiv 2107.04084 (published in <em>Current Opinion in Neurobiology</em>; the preprint was read). The definitions, the 80% threshold and the account of Chaudhuri and colleagues’ head-direction ring.</li>
<li id="ref-williamson">Williamson, R. C., Cowley, B. R., Litwin-Kumar, A., Doiron, B., Kohn, A., Smith, M. A. and Yu, B. M. (2016), <a href="https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1005141">Scaling properties of dimensionality reduction for neural populations and network models</a>, <em>PLOS Computational Biology</em> 12:e1005141. The choice of factor count by cross-validated likelihood, and its growth with neurons and trials.</li>
<li id="ref-pei">Pei, F. and colleagues (2021), <a href="https://arxiv.org/abs/2109.04463">Neural Latents Benchmark ’21</a>, arXiv 2109.04463. Section 3.2: co-smoothing and bits per spike.</li>
<li id="ref-antognini">Antognini, J. M. and Sohl-Dickstein, J. (2018), <a href="https://arxiv.org/abs/1806.08805">PCA of high dimensional random walks with comparison to neural network training</a>, arXiv 1806.08805. Equation 12 and the sentence after it; the Lissajous curves.</li>
<li id="ref-facco">Facco, E., d’Errico, M., Rodriguez, A. and Laio, A. (2017), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5610237/">Estimating the intrinsic dimension of datasets by a minimal neighborhood information</a>, <em>Scientific Reports</em> 7:12140 (full text read at PMC; its equations are images and were read as such). The condition of even density up to the second neighbour, the distribution of the neighbour ratio, and their estimator: a straight line through the origin fitted to the empirical distribution after discarding the 10% of points with the largest ratio. The maximum-likelihood form on this page is our variant.</li>
<li id="ref-stringer">Stringer, C., Pachitariu, M., Steinmetz, N., Carandini, M. and Harris, K. D. (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6642054/">High-dimensional geometry of population responses in visual cortex</a>, <em>Nature</em> 571:361–365 (author manuscript read at PMC). About 10,000 neurons, 2,800 images shown twice, cross-validated PCA, a power-law spectrum close to 1/n that persisted after whitening.</li>
<li>Named only, not read: Chaudhuri and colleagues (2019) on the head-direction ring, quoted through Jazayeri and Ostojic; Minka (2000) for the library’s automatic choice; Gao and colleagues (2017) on dimensionality and task complexity. Nothing on this page rests on them.</li>
<li>Not read (PubMed’s cookie wall stopped the only attempt): Elsayed, G. F. and Cunningham, J. P. (2017), on surrogate data that keep a recording’s simpler features, <em>Nature Neuroscience</em> 20:1310. It would have checked whether their published test, a null of that kind, matches drifting gauges better than the slid copies of section 9; section 9 rests on our runs alone.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw a population as a cloud in a space of one axis per cell, say what a manifold is, and tell the intrinsic count, the linear count and the kept count apart. You can compute a participation ratio, derive why one hidden angle needs many straight axes, explain why held-out rebuilding error cannot choose a count, and choose one with the shuffle line, held-out gauges or factor analysis, keeping smoothing each gauge alone in view as the rival that wins with few gauges. You can say when a flat picture keeps a hidden angle, why an intrinsic count from raw counts measures noise, why an axis is not a name, and why a test for a shared cause needs a null with the data’s own drift. In our simulation the 80% rule left an unexplained share U against the true rate of {U('base', '80% rule', 'raw')} of the training mean’s error on raw counts at the base setting against a best of {U('base', 'best kept count', 'raw')}, the shuffle line {U('base', 'shuffle line')} on square-root counts against {U('base', 'best kept count')}, smoothing alone {U('base', 'smoothing alone')}; smoothing then axes beat the best number of axes in only {a4count} of 8 settings on square-root counts, and slid copies of the data failed to unmask drift in {cl.above_slid} of 20 runs.</Prose>
<Prose>In one line: say which count you mean, choose it with a check the noise cannot pass, and do not believe a shared structure until it survives a null whose drift matches the data’s; copies slid in time were not such a null here.</Prose>
<Prose>Lessons that continue from here: <a href={dynamics}>Neural Population Dynamics &amp; Latent-State Models</a> for trajectories as dynamics; <a href={decoding}>Movement, Speech &amp; Sensory-State Decoding</a> for reading behaviour from a few coordinates; <a href={tsne}>t-SNE, UMAP &amp; Manifold Learning</a> for neighbour maps in depth. Before this: <a href={pca}>PCA &amp; Dimensionality Reduction</a>, <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> and <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a>.</Prose>
</section>
</div>,
};
