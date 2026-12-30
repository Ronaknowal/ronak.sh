import { Prose, H2, H3 } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ClockFigure, ClubFigure, ColliderFigure, DriftFigure, f3, GainFigure, NoisyFigure, ResidualFigure, RigFigure, SharedFigure, SharesFigure, SplitFigure, trueTotal, UniqueFigure, WiringsFigure } from '../../components/lesson-labs/neurostates-reading-flow/NeurostatesFigures.jsx';
import { AttentionFigure, ImagingFigure, InterveneFigure, ReadingsFigure, TaskFigure } from '../../components/lesson-labs/neurostates-reading-flow/NeurostatesDrawings.jsx';
import { DriftLab, RegressLab, StackLab, WiringLab } from '../../components/lesson-labs/neurostates-reading-flow/NeurostatesLabs.jsx';
import { Table } from '../../components/lesson-labs/neurostates-reading-flow/NeurostatesShared.jsx';
import { results as X } from '../neurostates-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neurostates/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="text" />;
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
const spikes = topic('spike-trains-local-field-potentials-neural-population-activity'), coding = topic('neural-population-coding-tuning-curves'), design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), causal = topic('causal-inference-do-calculus'), regression = topic('linear-logistic-regression'), ridge = topic('regularization-l1-l2-elastic-net-dropout'), pca = topic('pca-dimensionality-reduction'), plasticity = topic('plasticity-sensory-systems-motor-systems'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems'), manifold = topic('dimensionality-reduction-manifold-analysis-for-neural-data'), dynamics = topic('neural-population-dynamics-latent-state-models'), rhythms = topic('neural-oscillations-attention-in-the-brain'), perturb = topic('causal-neural-inference-confounding-and-perturbation-evidence'), tracking = topic('behavioral-tracking-stimulus-annotation-and-neural-behavior-alignment'), encoding = topic('neural-encoding-models-glms-point-processes-and-receptive-fields'), testing = topic('hypothesis-testing-confidence-intervals');

/* Every simulated number is read from the data module and rounded once, here. */
const pc = v => `${(100 * v).toFixed(1)}%`;
const CELLS = [5, 10, 20, 40, 80, 320];
const f1 = (cells, q, rel = 0.5, trials = 600) => X.F1.rows.find(r => r.cells === cells && r.q_inner === q && r.rel === rel && r.trials === trials);
const med = (cells, q, arm) => f1(cells, q).median[arm];
const iv = d => `${d.mean >= 0 ? '+' : '−'}${f3(Math.abs(d.mean))} ± ${f3(d.half)}`;
const settled = d => (Math.abs(d.mean) > d.half ? 'settled' : 'not settled');
const leadFrom = q => CELLS.find(n => { const d = f1(n, q).peers_minus_camera; return d.mean - d.half > 0 && CELLS.filter(m => m > n).every(m => { const e = f1(m, q).peers_minus_camera; return e.mean - e.half > 0; }); });
const lead25 = leadFrom(0.25), lead0 = leadFrom(0);
const camAhead5 = q => { const d = f1(5, q).peers_minus_camera; return d.mean + d.half < 0; };
const range = (q, arm, cells = CELLS) => { const v = cells.map(n => med(n, q, arm)); return [Math.min(...v), Math.max(...v)]; };
const r2 = ([a, b]) => `${f3(a)} to ${f3(b)}`;
const alpha = X.F1.alphas;
const cnt = (arm, a) => alpha[arm][a] ?? 0;
const tot = arm => Object.values(alpha[arm]).reduce((s, v) => s + v, 0);
const extra = (rel, trials) => f1(80, 0.25, rel, trials).median;
const L4arms = ['running split', 'pupil', 'camera readings', 'population total', 'peer reading', 'camera + peers', 'linear on true states', 'limit'];
const L4gap = L4arms.map(a => [a, Math.abs(extra(0.5, 1200)[a] - med(80, 0.25, a))]);
const L4bad = L4gap.filter(([, g]) => g > 0.03);
const popRange = (() => { const v = f1(80, 0.25).every['population total']; return [Math.min(...v), Math.max(...v)]; })();
const L3ratio = med(80, 0, 'camera readings') / med(80, 0, 'linear on true states');
const L3others = CELLS.filter(n => n !== 80).map(n => med(n, 0, 'camera readings') / med(n, 0, 'linear on true states'));
const addCam = Math.max(...CELLS.filter(n => n >= 10).map(n => med(n, 0.25, 'camera + peers') - med(n, 0.25, 'peer reading')));

const F2 = X.F2;
const main = w => F2.find(c => c.wiring === w && c.kind === 'main');
const lagCase = (tf, ty) => F2.find(c => c.wiring === 'A' && c.tau_f === tf && c.tau_y === ty);
const span = v => [Math.min(...v), Math.max(...v)];
const lagSpan = c => { const [a, b] = span(c.lag); const s = x => (x > 0 ? `+${x}` : String(x).replace('-', '−')); return a === b ? s(a) : `${s(a)} to ${s(b)}`; };
const corrMain = span(['A', 'B', 'C'].flatMap(w => main(w).corr));
const corrAll = span(F2.flatMap(c => c.corr));
const slopeAC = span([...main('A').set_slope, ...main('C').set_slope]);
const slopeB = span(main('B').set_slope);
const slopeAllA = span(F2.filter(c => c.wiring === 'A').flatMap(c => c.set_slope));
const mean = v => v.reduce((s, x) => s + x, 0) / v.length;
const faceVar = mean(main('C').face_var), faceVarSil = mean(main('C').face_var_silenced);
const L6rows = F2.filter(c => c.wiring === 'A' && Math.max(c.tau_f, c.tau_y) >= 2);
const L6bad = L6rows.filter(c => c.lag_follows_slower < 19);
const L6good = L6rows.filter(c => c.lag_follows_slower >= 19);
const pathName = c => (c.tau_y > c.tau_f ? `cell ${c.tau_y} bins slower` : `camera ${c.tau_f} bins slower`);

const F3 = X.F3.cells;
const cellF3 = c => F3.find(x => x.cell === c);
const co = (c, arm) => cellF3(c).coef[arm];
const L8bad = F3.filter(c => Math.abs(c.coef['plain difference'].median - c.truth.total) > 0.05);
const sdRatio = c => c.coef['pupil (before the grating)'].sd / c.coef['plain difference'].sd;
const L11bad = F3.filter(c => !(Math.abs(c.coef['pupil (before the grating)'].median - c.coef['plain difference'].median) <= 0.05 && sdRatio(c) < 0.95));
const narrowed = F3.filter(c => sdRatio(c) < 0.95).length;
const lickOnly = cellF3('lick-only'), gratingCell = cellF3('grating'), decision = cellF3('decision'), unin = cellF3('uninstructed');
const shuffleGap = Math.max(...F3.flatMap(c => [Math.abs(c.shares.unique_grating_shuffle - c.shares.unique_grating_refit), Math.abs(c.shares.unique_lick_shuffle - c.shares.unique_lick_refit)]));
const lickRatio = decision.shares.unique_lick_refit / decision.shares.unique_grating_refit;
const conf = X.F3.confound;
const confGap = Math.max(...conf.map(c => Math.abs(c.adjusted_mean - c.formula_coef)));
const cellLabel = c => (c.cell === 'uninstructed' ? 'grating + uninstructed' : c.cell);

const F4 = name => X.F4.find(r => r.row === name);
const taus = ['tau2', 'tau5', 'tau20', 'tau100'];
const handGap = Math.max(...taus.map(t => Math.abs(F4(t).hand_rule - F4(t).rates.naive)));
const nullRows = ['tau0', 'tau2', 'tau5', 'tau20', 'tau100', 'trend', 'walk'];
const band = v => v >= 0.0365 && v <= 0.0635;
const L16bad = nullRows.filter(r => !band(F4(r).rates.session));
const L17bad = ['tau0', 'tau2', 'tau5', 'tau20', 'tau100'].filter(r => !band(F4(r).rates.shift));
const twoTests = nullRows.flatMap(r => [F4(r).rates.shift, F4(r).rates.session]);
const rowName = { tau0: 'unrelated, no carry-over', tau2: 'unrelated, time constant 2 bins', tau5: 'unrelated, 5 bins', tau20: 'unrelated, 20 bins', tau100: 'unrelated, 100 bins', trend: 'unrelated, both fall over every session (20 bins)', walk: 'unrelated, both wander (random walks)', coupled: 'related (correlation .2, 20 bins)' };
const cpuMin = X.cpu_seconds / 60;

export default {
  title: 'Internally Generated States & Neural Correlates of Behavior',
  readTime: '~55 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="nst-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Neural Population Coding & Tuning Curves, Plasticity, Sensory Systems & Motor Systems, Neuroscience Experimental Design, Pseudoreplication and Statistical Power, Linear & Logistic Regression and Causal Inference & Do-Calculus. Each is reminded in a line where it is used.">Learn where the trial-to-trial variation of a cell comes from when the stimulus does not change, how much of it behaviour readings and the other recorded cells can predict, why a reading that predicts a cell does not say what causes what, when regressing out behaviour helps and when it hides or invents an effect, and how two slow signals can look related when they are not.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8. The marked deeper part in section 6 can be skipped; nothing later needs it.</Prose>

<Prose>A comedian closes every show at a small club with the same joke, told the same way. One night the laugh runs 2 s, the next night 9 s. The bar’s till says that on nights with more drinks sold the laugh runs longer, and the chatter before the joke says so too. Is the difference from night to night just noise? Do the drinks make the laugh? And if the comedian tries a new delivery, should the room be “subtracted” first?</Prose>

<ClubFigure />

<Prose>In the drawing, the comedian at the microphone on the <strong>stage</strong> tells the joke, the arrow carries it to every numbered <strong>table</strong>, and each table’s laugh is measured in seconds. Over the tables hangs the room’s mood, drawn dashed because nobody measures it. The mood reaches the laughs and the bar’s till alike, so the till and the laughs rise together on lively nights although neither causes the other.</Prose>

<Prose>A recording has the same three questions. A mouse on a wheel sees the same grating hundreds of times while cameras film its pupil and its face. A cell in visual cortex fires 2 spikes on one showing and 9 on another. The face camera predicts part of that difference. <strong>Is the variation noise? Does the movement drive the cell? And should behaviour be regressed out before conditions are compared?</strong></Prose>

<Prose><strong>Nothing on this page is about a real animal, a real device or a real patient.</strong> The club and the mouse are simulations whose rules are printed on the page. The page marks where each number comes from: <strong>[source: Author Year]</strong> for a paper, linked to its entry in the technical references, <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation. Simulated numbers are never called measured, and a share from a paper never stands in the same sentence as a share of ours.</Prose>

<Prose>In brief, with our simulated numbers [ours] and settings we chose [choice]. Much of a cell’s variation to an unchanged grating is shared with other cells and follows states the animal is in. The simplest rival without any camera, <strong>the other recorded cells on the same trial</strong>, predicted more of it than everything the cameras read (pupil, running and face motion together) from {lead25} cells on, in our world where part of the shared state is unseen and the cameras read arousal with reliability .5; and from {lead0} cells on in the same world with no unseen state. With 5 cells the cameras were ahead in both. At 80 cells, with the unseen state, the other cells predicted a median {f3(med(80, 0.25, 'peer reading'))} of the single-trial variation, the cameras {f3(med(80, 0.25, 'camera readings'))}, the pupil alone {f3(med(80, 0.25, 'pupil'))}, and two means split by running {f3(med(80, 0.25, 'running split'))}, while the most that any reading could predict was {f3(med(80, 0.25, 'limit'))}. A reading that predicts a cell is not a cause: three wirings gave the same correlation of .50, and only setting the face separated them. Regressing out a reading taken <strong>before</strong> the grating left the grating’s effect where it was; regressing out the lick the task asks for <strong>after</strong> the grating took about half of a real effect away ({f3(co('grating', 'lick').median)} instead of 1) and, for a cell driven only by the lick, gave the grating a false negative effect ({f3(co('lick-only', 'lick').median)}). The plain difference of trial means, with gratings chosen by a coin, answered “does the grating change this cell?” correctly in every case. And two unrelated slow signals passed the ordinary test of a correlation in {pc(F4('tau5').rates.naive)} to {pc(F4('tau100').rates.naive)} of pairs (time constants of 5 to 100 bins), where a shift test and a comparison across sessions stayed near 5%. The plainest check of all needs no model: set the variable and look.</Prose>

<H2>{"1. The same grating, a different response"}</H2>

<Prose>Start with the experiment itself. The drawing shows the layout that this page simulates and that many laboratories use: a head-fixed mouse runs or rests on a wheel, a screen shows a grating, one camera films the pupil, another films the face, and a microscope above visual cortex records the activity of many cells at once. Every stream runs on one clock.</Prose>

<RigFigure />

<Prose>Walk through it by its labels. Light from the <strong>screen</strong> reaches the eye (dashed arrow). The <strong>pupil camera</strong> and the <strong>face camera</strong> point at the eye and the snout; the <strong>wheel</strong> records running; the <strong>microscope</strong> images cells under a window in the skull (blue dots). Below the rig, the streams share one clock. The dashed amber line is <strong>arousal</strong>, a state of the animal that the simulation keeps and no instrument measures. The solid lines are what is measured: whether the mouse ran on each trial, the pupil, the face motion and one cell’s spike count in the second after each grating. The pupil, the running and the face rise and fall with arousal, each in its own noisy way. The cell does too.</Prose>

<Prose>At the size of the whole rig the cells are only dots. The next drawing zooms in twice, to show what “one cell’s spike count” is made from.</Prose>

<ImagingFigure />

<Prose>On the left the head is cut across under the <strong>objective</strong>. A piece of skull has been replaced by a <strong>glass window</strong>, so the light reaches the brain without passing through bone. Below lies <strong>visual cortex</strong> in its layers, and the three <strong>pyramidal cells</strong> drawn in it have their cell bodies in layer II/III, with the apical dendrite climbing to the surface. The laser light converges (blue dashes) to one <strong>focal plane</strong>, so only cells whose bodies lie in that plane are seen; the middle cell is in focus. On the right is that plane seen from above, as the microscope images it: each cell body is a bright ring round its dark nucleus. The blue outlines are the recorded cells, and one of them, <strong>cell i</strong>, is filled. Its row of numbers is its count in the second after the grating on the first eight trials, the same cell as the bottom trace of the rig drawing. What the real form makes clear is that “the population” is a set of neighbours in one thin plane of tissue, sampled by one window: they sit in one patch of cortex and can share the inputs and the neuromodulators that reach it, which is one way their variation can be shared at all.</Prose>

<Prose>Each trial has an order in time that matters for everything below. The pupil and the face can be read in the second before the grating, when nothing about the grating has happened yet; the spikes are counted while the grating is on; in the task of section 5 the mouse licks afterwards.</Prose>

<ClockFigure />

<Prose>Now the count itself. <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> describes spikes as events and counts them in a window Δ<em>t</em>; here Δ<em>t</em> = 1 s [choice]. If a cell fired as a Poisson process at a fixed rate, the variance of its count would equal its mean (a Fano factor of 1). This program draws one simulated recording, prints the counts of one cell to grating A and then asks how much of the variation each reading predicts; section 3 explains the readings.</Prose>

<Program file="one_recording.py" />
<Output file="one_recording.stdout.txt" />

<Prose>The variance is larger than the mean: something beyond the spiking dice changes the count from trial to trial. Split the variance of the count <em>K</em> for one grating ξ into two parts. With <em>K̄</em> the expected count given the grating and every hidden state,</Prose>

<Equation>{"\\operatorname{Var}(K \\mid \\xi) = \\operatorname{Var}(\\bar K \\mid \\xi) + \\operatorname{E}[\\bar K \\mid \\xi]"}</Equation>

<Prose>for Poisson spiking around <em>K̄</em>. The first part is the most that any reading of the states could predict; we call its share of the total <strong>the limit</strong>. It reads the simulation’s own record, so no experiment can reach it; it marks a ceiling, not a rival. The second part is the spiking dice: no reading predicts it.</Prose>

<H2>{"2. Where shared variation comes from: states and their readings"}</H2>

<Prose>An <strong>internal state</strong> is anything that changes the response to the same stimulus and is not the stimulus. It has to be defined by how it is measured. A <strong>reading of a state</strong> is a measured stream taken as a sign of it: pupil diameter, running speed, motion of the face, licking, a task score. The reading is not the state. Arousal, the state, is a variable of a model; the pupil is a measurement made at a time, in a unit, with its own noise and lag.</Prose>

<ReadingsFigure />

<Prose>The drawing shows how the three readings of this page are made. The <strong>pupil camera</strong> films the eye in infrared light, in which the pupil is dark whatever the screen shows; an ellipse (dashed) is fitted to the pupil in every frame, and its width is the pupil diameter, small on the <strong>calm</strong> frame and large on the <strong>aroused</strong> one. The <strong>wheel</strong> carries a <strong>rotary encoder</strong> on its axle, a slotted disc whose slots are counted as it turns; turns per second times the wheel’s circumference give running speed in cm/s. The <strong>face camera</strong> films the whisker pad (dashed box); two frames in a row differ where the whiskers moved (the two positions drawn), the <strong>change</strong> between them is kept pixel by pixel, and principal components (<a href={pca}>PCA &amp; Dimensionality Reduction</a>) compress it into a few numbers per frame. Each step adds its own noise and delay, which is why the reading is never the state.</Prose>

<SharedFigure />

<Prose>The drawing shows the picture that the rest of the page tests. Three hidden states, dashed, sit at the top: <strong>arousal</strong> sends arrows to the pupil, running, the face and the cells; <strong>movement</strong> to the face and the cells; the <strong>inner</strong> state only to the cells, so no camera sees it. The <strong>grating</strong> enters the cells from below. A recording sees a correlation between face and cells, the dotted line, without any arrow between them.</Prose>

<Prose>Each part of this picture has been reported in real recordings. Running: in mouse visual cortex, comparing standing still with running, “most neurons showed more than a doubling of visually-evoked firing rate”, “without changes in spontaneous firing or stimulus selectivity” <Src id="niell">Niell and Stryker 2010</Src> (abstract; awake head-fixed mice, layer 2/3, drifting gratings). Arousal and movement: recording over 10,000 neurons in mouse visual cortex, Stringer and colleagues report that spontaneous activity encodes “a high-dimensional latent state, which is partially related to the mouse’s ongoing behavior” <Src id="stringer-pre">Stringer et al. 2018, preprint abstract</Src>. Movement during a task: in mice performing a task, “Cortex-wide activity was dominated by movements, especially uninstructed movements” <Src id="musall-pre">Musall et al. 2018, preprint abstract</Src>. Arousal is not simply “more is louder”, either: in mice detecting a tone in noise, with whole-cell recordings from auditory cortex and the pupil filmed throughout, detection and the sound-evoked responses were best at <em>intermediate</em> pupil-indexed arousal, when the membrane potential before the tone was steadily hyperpolarized; at low arousal the membrane showed slow rhythmic swings, and at the highest arousal it depolarized and the mice walked <Src id="mcginley">McGinley et al. 2015</Src>. One state, read by one pupil, can change a cell in different ways at different levels; the simulation below keeps only the simplest, monotone form.</Prose>

<Prose>Attention is an internal state of the same kind, with a reading that is a task rather than a camera. Buffalo, Fries, Landman, Liang and Desimone (2009) recorded cells in V1, V2 and V4 of two rhesus monkeys in the experiment drawn here.</Prose>

<AttentionFigure />

<Prose>The monkey keeps its gaze on the <strong>fixation</strong> point while two drifting gratings play, one on each side, and reports a colour change in the <strong>attended</strong> one (dashed ring); the other is <strong>ignored</strong>. Which grating to attend was set by two instruction trials at the start of each block, so that “the different attention conditions were physically identical”: the screen in the drawing is the same in both conditions, and only the monkey’s state differs. The <strong>electrode</strong> recorded single cells in the three visual areas. Sustained attentional effects appeared in “73% (n = 85), 44% (n = 41), and 26% (n = 35)” of cells in V4, V2 and V1, and the median attention index corresponded to “an overall increase in firing rate with attention of 23%, 19%, and 5%” <Src id="buffalo">Buffalo et al. 2009</Src> (running text). The stimulus did not change; the state did. How attention relates to rhythms in the brain belongs to <a href={rhythms}>Neural Oscillations &amp; Attention in the Brain</a>.</Prose>

<Prose>How does a state act on a cell? The simplest model that matches “more spikes, same selectivity” is a gain: the state multiplies the whole response.</Prose>

<GainFigure />

<Prose>In the drawing, the same cell answers gratings A and B on a <strong>calm</strong> trial and an <strong>aroused</strong> one. Both bars grow by the same factor, so the cell prefers A by the same ratio; only its loudness changed. Our simulation writes this on the log scale. Cell <em>i</em> on trial <em>t</em> has expected count</Prose>

<Equation>{"\\bar K_{i,t} = R_i(\\xi_t)\\, G_{i,t}, \\qquad G_{i,t} = \\exp\\Big(\\sum_j q_{i,j}\\, \\chi_{j,t}\\Big),"}</Equation>

<Prose>where <em>R</em><sub><em>i</em></sub>(ξ) is the cell’s rate to grating ξ, χ<sub><em>j,t</em></sub> are the hidden states (χ<sub>arousal</sub>, χ<sub>move</sub>, χ<sub>inner</sub>) and <em>q</em><sub><em>i,j</em></sub> is how strongly cell <em>i</em> follows state <em>j</em>. The couplings differ from cell to cell and can have either sign [choice]: some cells grow louder with arousal, others quieter. <a href={coding}>Neural Population Coding &amp; Tuning Curves</a> calls a gain shared by every cell “mist”; that is the special case of this model in which every cell has the same coupling to one state, so that <em>G</em><sub><em>i,t</em></sub> is the same for all <em>i</em>. That lesson asks what a shared gain does to a decoder; this one asks where it comes from and what readings can see of it.</Prose>

<H2>{"3. How much each reading predicts"}</H2>

<Prose>The simulated recording has 600 trials of 4 s [choice], one of two gratings chosen by a coin on each. Arousal changes slowly from trial to trial, the movement faster, the inner state in between; the pupil reads arousal with reliability .5 (half of its variance is arousal) [choice]; running is on when arousal and chance are high (about 30% of trials); eight components of face motion mix movement with noise, as principal components of a face video would (<a href={pca}>PCA &amp; Dimensionality Reduction</a>). Every setting is in <code>world.py</code>.</Prose>

<Prose>Before the table, look at one cell. The lab stacks its counts to grating A, one bar per showing. Sort the stack by each reading and watch whether the long bars gather at the bottom.</Prose>

<StackLab />

<Prose>Sorted by trial order the bars look like dice. This cell barely sorts by running or by hidden arousal itself: its own coupling to arousal is small. Sorted by face motion the long bars gather a little towards the bottom. Sorted by the pupil they gather towards the <em>top</em>: this cell happens to fire less when the pupil is large, because couplings can have either sign. Sorted by the other cells’ prediction the long bars gather clearly at the bottom, and more so with more cells recorded. That is the section’s result in one cell, and its warning too: one cell’s link to one reading can be weak or reversed while the population’s shared state still predicts it. To make it a measurement, each reading predicts the single-trial deviation of every cell from its grating’s mean, on trials it was not fitted on.</Prose>

<Prose>The arms, all on the same trials: <strong>the trial average</strong> (each grating’s mean, nothing else; it explains 0 by definition, the no-model rival); <strong>the running split</strong> (two means per grating, running and still: the counted rule); <strong>the pupil</strong>; <strong>the camera readings</strong> (pupil, running and the eight face components together); <strong>the population total</strong> (the summed count of the other cells, one slope per cell); <strong>the peer reading</strong> (all other cells, the rival that needs no camera); camera readings and peers together; and two limits that read the simulation’s record, a straight-line fit on the true states and the true expected count. Fits use ridge regression (<a href={regression}>Linear &amp; Logistic Regression</a>, <a href={ridge}>Regularization (L1, L2, Elastic Net, Dropout)</a>), with one penalty strength per arm and fold chosen on held-back training trials. The test trials are five <strong>contiguous</strong> blocks, not trials picked at random: slow states make neighbouring trials alike, and a random split would let a test trial’s neighbours sit in the training set (section 6 shows how much slow series can fool a test).</Prose>

<SplitFigure />

<Prose>The drawing shows the two ways of holding out trials. The amber dashed line at the top is a <strong>slow state</strong> wandering through the session (the simulated arousal of one recording, 10 trials per cell of the strips). In the <strong>contiguous blocks</strong> strip, the test trials (amber) form one block; the training trials around it are mostly far away in time, at other levels of the slow state, and only the two block edges touch. In the <strong>random trials</strong> strip, test trials picked at random (with a fixed seed) nearly all have training trials right beside them (red outlines), at almost the same level of the slow state. A model fitted on those neighbours can predict a test trial from the state alone, so a random split rewards it for tracking time, not for reading the cell. Every share in this lesson is held out the first way.</Prose>

<Table caption="Held-out share of single-trial variation explained, median of 20 simulated worlds; pupil reliability .5; inner coupling .25 (part of the shared state unseen) and 0 (nothing unseen) side by side [ours]" headings={['cells recorded', ...['running split', 'pupil', 'camera readings', 'peer reading', 'peers minus cameras, 95% t interval', 'limit'].map(h => <>{h} <span style={{ whiteSpace: 'nowrap' }}>(.25 | 0)</span></>)]} rows={CELLS.map(n => [
  String(n), `${f3(med(n, 0.25, 'running split'))} | ${f3(med(n, 0, 'running split'))}`, `${f3(med(n, 0.25, 'pupil'))} | ${f3(med(n, 0, 'pupil'))}`, `${f3(med(n, 0.25, 'camera readings'))} | ${f3(med(n, 0, 'camera readings'))}`, `${f3(med(n, 0.25, 'peer reading'))} | ${f3(med(n, 0, 'peer reading'))}`, `${iv(f1(n, 0.25).peers_minus_camera)} (${settled(f1(n, 0.25).peers_minus_camera)}) | ${iv(f1(n, 0).peers_minus_camera)} (${settled(f1(n, 0).peers_minus_camera)})`, `${f3(med(n, 0.25, 'limit'))} | ${f3(med(n, 0, 'limit'))}`,
])} />

<Prose>The 95% t interval is the mean difference over the 20 worlds plus or minus 2.09 standard errors (<a href={testing}>Hypothesis Testing &amp; Confidence Intervals</a>); “settled” means it excludes 0. Read across the rows. With the unseen state (coupling .25), the peer reading leads the cameras with an interval clear of zero from <strong>{lead25} cells</strong> on; with nothing unseen (coupling 0), from <strong>{lead0} cells</strong> on. With 5 cells the cameras lead in both worlds ({iv(f1(5, 0.25).peers_minus_camera)} and {iv(f1(5, 0).peers_minus_camera)}, peers minus cameras). The cameras’ share hardly moves with the number of cells ({r2(range(0.25, 'camera readings'))} with the unseen state, {r2(range(0, 'camera readings'))} without), because it is a reading of the animal, not of the population. The peer reading grows with every cell added, because each cell is one more noisy copy of the states the cells share, including the one no camera sees. Removing the unseen state lowers the limit, narrows the peers’ lead and moves the crossing from {lead25} to {lead0} cells: part of the peers’ win is the unseen state we put in.</Prose>

<SharesFigure />

<Prose>The bars show the same table as parts of one whole. Each bar is a cell’s variation: the white part is what the <strong>camera readings</strong> predict, the blue part what the <strong>other cells</strong> add on top, the dashed part the <strong>rest of the limit</strong> that no reading here reached, and the dark part the <strong>spiking dice</strong>. The blue part grows to the right; the white part stays.</Prose>

<Prose>Three more things the runs showed [ours]. The pupil’s share follows its reliability: at 80 cells, {f3(extra(0.2, 600).pupil)} at reliability .2, {f3(med(80, 0.25, 'pupil'))} at .5 and {f3(extra(0.8, 600).pupil)} at .8, while the peer reading did not change ({f3(extra(0.2, 600)['peer reading'])}, {f3(med(80, 0.25, 'peer reading'))}, {f3(extra(0.8, 600)['peer reading'])}). The population total, one summed column, was a weak rival: a median {f3(med(80, 0.25, 'population total'))} at 80 cells, from {f3(popRange[0])} to {f3(popRange[1])} across worlds; the couplings have both signs, so a plain sum can cancel, but we did not test why it varied so much. Adding the cameras to the peers added at most {f3(addCam)} from 10 cells up (with the unseen state), and {f3(med(5, 0.25, 'camera + peers') - med(5, 0.25, 'peer reading'))} at 5 cells, where the peers are few.</Prose>

<Prose>Real recordings show the same shape, measured differently, so the numbers are not comparable with ours. In mouse V1 (spontaneous activity, the first 128 components of the population), 16 dimensions of face motion predicted 21% ± 1% of the total variance, which is 31% ± 3% of the reliable variance, and running, pupil and whisking together predicted 11% ± 1% SE of the total <Src id="stringer">Stringer et al. 2019</Src>; in the same paper’s brain-wide Neuropixels recordings, about 16 behavioural dimensions predicted on average 21.9% of the total variance, 40% of the estimated maximum <Src id="stringer">Stringer et al. 2019</Src>. Predicting single neurons from their peers, “The peak predictability of 20.2% ± 1.7% of variance explained is obtained when predicting from 256 peer PCs”, average single-neuron variance in two-photon imaging of V1 <Src id="stringer-pre">Stringer et al. 2018, preprint, Figure S8 caption</Src>; we did not find this figure in the published article’s text. During a task, in widefield imaging (n = 22 sessions), uninstructed movements predicted cvR²<sub>Uninstructed</sub> = 38.3 ± 0.9% of variance against cvR²<sub>Task</sub> = 17.6 ± 0.6% for task variables (cross-validated R²) <Src id="musall">Musall et al. 2019</Src>.</Prose>

<Prose>So what is the variation? Not each cell’s own dice alone: a large part is shared, and readings of the animal predict a part of the shared part. What would an engineer do differently? Record the population and the behaviour together. If the goal is only to account for shared variation (to clean a measurement, say), the other cells did it best here once there were a few dozen; if the goal is to say <em>what</em> the shared variation is, the behaviour readings are needed, and they still only correlate with it. Which brings the second question.</Prose>

<H2>{"4. A correlate is not a cause"}</H2>

<Prose>The face camera predicts the cell. Does the face drive the cell? Three wirings can produce the same correlation:</Prose>

<WiringsFigure />

<Prose>Read the rows of the drawing. In <strong>A</strong>, arousal (the dashed circle) sends one arrow to the face and one to the cell, and nothing passes between face and cell. In <strong>B</strong>, arousal moves the face and the movement itself drives the cell (for instance through the senses that report the movement). In <strong>C</strong>, arousal drives the cell and the cell drives the movement. Two Gaussian variables with a given correlation can be made by any of the three: their joint distribution alone cannot tell them apart. <a href={causal}>Causal Inference &amp; Do-Calculus</a> calls such graphs indistinguishable by observation and names the way out: intervene. Here the intervention is to <strong>set the face</strong> and see whether the cell follows; in C, silencing the cell would stop the movement it drives.</Prose>

<InterveneFigure />

<Prose>The drawing shows both interventions on a close-up of the head-fixed mouse. The <strong>air puff</strong> from the nozzle moves the whiskers and the face at times the experimenter draws by a coin (the ticks on the time line), so the face no longer follows arousal: it is set, not watched, and any arousal-driven link between face and cell is broken. If the cell still follows the puffs, the face (or what the face’s movement makes the senses report) drives it, as in B. The <strong>optical fibre</strong> above the window stands for a way of silencing the cells below it; switching them off tests C, because only there does the face depend on the cell. In our simulation both are done by changing the rules, not with hardware.</Prose>

<Prose>We simulated the three wirings in bins of 100 ms, 20,000 bins per run, with each wiring’s weight set so that face and cell correlate by .50 [ours; a demonstration, by construction]. A common habit is to read the direction from timing: if the cell follows the face by a few bins, the face must drive the cell. The lab shows the correlation, the correlogram (the correlation at each lag) and what happens when the face is set.</Prose>

<WiringLab />

<Prose>Over 20 runs of each wiring [ours], the observed correlation lay between {f3(corrMain[0])} and {f3(corrMain[1])}. The peak of the correlogram sat at {lagSpan(main('A'))} bins in A, {lagSpan(main('B'))} in B and {lagSpan(main('C'))} in C. So the cell “followed” the face <em>more</em> clearly in A, where the face does nothing to the cell, than in B, where it does: in A the cell integrates arousal over 5 bins while the camera sees it at once. Make the camera’s path the slower one and A looks like C (camera 5 bins slower: {lagSpan(lagCase(5, 0))} bins). The lag follows the slower path, a property of the filters we built in, shown by simulation (at a slower path of 5 or 10 bins in all 20 runs; at 2 bins in {L6bad.map(c => c.lag_follows_slower).join(' and ')} of 20, the peak falling on 0 in the rest); about tissue it says only that a lag cannot name the arrow. Setting the face separated the wirings: the slope of the cell on the set face was {f3(slopeAC[0])} to {f3(slopeAC[1])} in A and C and {f3(slopeB[0])} to {f3(slopeB[1])} in B. Silencing the cell in C lowered the face’s variance from {f3(faceVar)} to {f3(faceVarSil)}.</Prose>

<Prose>Adjusting for a reading of the common cause is the observational repair, and it is only as good as the reading. Suppose running has no effect on a cell but both follow arousal, and the pupil reads arousal with reliability rel.</Prose>

<NoisyFigure />

<Prose>In the drawing, <strong>arousal</strong> drives the <strong>pupil</strong> (thick arrow: the reading), <strong>running</strong> and the <strong>cell</strong>; the dashed line with a question mark is the arrow from running to the cell that an analysis would test, and here it does not exist. Regress the cell on running and the pupil together. If running correlates <em>c</em> with arousal and arousal adds γ to the cell per unit, running’s coefficient is</Prose>

<Equation>{"\\gamma\\, c\\, \\frac{1 - \\text{rel}}{1 - c^{2}\\,\\text{rel}} ,"}</Equation>

<Prose>instead of γ<em>c</em> without the pupil and 0 with a perfect reading (linear, Gaussian, the pupil’s noise independent of everything). At <em>c</em> = .45 and γ = 1 the simulated coefficient [ours, mean of 20 runs of 20,000 samples] was {conf.map(r => `${f3(r.adjusted_mean)} at reliability ${String(r.rel).replace('0.', '.')} (formula ${f3(r.formula_coef)})`).join(', ')}. A pupil that reads arousal with reliability .5 leaves {f3(conf[1].formula_share)} of the false effect in place. Jonas and Kording (2017) ran familiar analyses on a microprocessor whose wiring is known: removing single transistors found “186 transistors which resulted in loss of function for a single game”, which invites a name like “Donkey Kong transistor”, yet such transistors “implement simple functions, like full adders” <Src id="jonas">Jonas and Kording 2017</Src>. A link between an element and a behaviour can be real and still not mean what it seems.</Prose>

<H2>{"5. Regressing out behaviour: when it helps, hides or invents"}</H2>

<Prose>Now the third question. Analyses often <strong>regress out</strong> behaviour: fit the cell on a reading and keep the residual, the part the reading did not predict, then compare conditions on the residual (or, nearly the same, put the reading into the regression beside the condition).</Prose>

<ResidualFigure />

<Prose>In the drawing, each blue dot is a trial: the cell’s count against a reading. The white line is the fitted straight line, and each short blue stroke from a dot to the line is that trial’s <strong>residual</strong>. Regressing out keeps the strokes and throws the line away. Whether that is right depends on when the reading was taken and on what causes it. Take a task, drawn here as a rig.</Prose>

<TaskFigure />

<Prose>On each trial a coin chooses whether the <strong>screen</strong> shows a grating or a blank; the <strong>pupil camera</strong> reads the pupil in the second before; a sensor on the <strong>lick spout</strong> in front of the mouth counts licks. The task asks the mouse to lick after a grating, and an aroused mouse licks more, also after a blank. So the lick is caused by two things, the grating and arousal, and it comes after the grating on the clock of section 1.</Prose>

<ColliderFigure />

<Prose>Read the drawing from the top. The <strong>grating</strong> and <strong>arousal</strong> both send arrows into the <strong>lick</strong>; the lick-only cell follows the lick, and arousal reaches the cell too (dashed). Below, the grid sorts simulated trials by grating or blank and by lick or none, and shades each corner by the mean arousal of its trials. Inside the outlined lick column, the blank trials are the most aroused ones. Comparing grating with blank <em>within</em> lick trials, which is what regressing out the lick does, therefore compares calmer grating trials with aroused blank trials. A variable caused by two others is a <strong>collider</strong> (<a href={causal}>Causal Inference &amp; Do-Calculus</a>); holding it fixed links its causes even when they were independent. The program fits the lick-only cell both ways, with statsmodels and by hand.</Prose>

<Program file="regress_out.py" />
<Output file="regress_out.stdout.txt" />

<Prose>The pupil before the grating left the plain difference in place; the lick turned it negative, and the last two lines show why. We ran four cells, 20 runs of 2,000 trials each [ours]: a <strong>lick-only</strong> cell (lick plus arousal), a <strong>grating</strong> cell (grating plus arousal), a <strong>decision</strong> cell that responds to the grating and itself drives the lick, and a grating cell that also follows an <strong>uninstructed</strong> movement which the grating does not cause.</Prose>

<RegressLab />

<Table caption="The grating’s coefficient, median of 20 runs, by what is regressed out; true direct and total effects from the generating rules [ours]" headings={['cell', 'true direct, total (lick-only total estimated from 10⁶ trials)', 'nothing (plain difference)', 'pupil, before the grating', 'uninstructed movement', 'lick', 'pupil + lick']} rows={F3.map(c => [
  cellLabel(c), `${f3(c.truth.direct)}, ${f3(trueTotal(c))}`, f3(c.coef['plain difference'].median), f3(c.coef['pupil (before the grating)'].median), f3(c.coef['uninstructed reading'].median), f3(c.coef.lick.median), f3(c.coef['pupil + lick'].median),
])} />

<Prose>Read the columns. <strong>Nothing regressed out</strong>, the plain difference of trial means, gave each cell’s total effect within .05 ({F3.map(c => f3(c.coef['plain difference'].median)).join(', ')} against {F3.map(c => f3(trueTotal(c))).join(', ')}): the coin made grating and blank trials alike in everything else, so the simplest comparison is right. <strong>The pupil before the grating</strong> left the medians within .05 of the plain difference and narrowed the spread over runs to below .95 of the plain difference’s in {narrowed} of 4 cells (ratios {F3.map(c => f3(sdRatio(c))).join(', ')}, in the table’s order). <strong>The uninstructed movement</strong>, not caused by the grating, gave {f3(co('uninstructed', 'uninstructed reading').median)} against a true 1 for the cell that follows it, with a spread of {f3(co('uninstructed', 'uninstructed reading').sd)} instead of {f3(co('uninstructed', 'plain difference').sd)}. <strong>The lick</strong> went wrong in every cell: it took about half of the grating cell’s real effect ({f3(gratingCell.coef.lick.median)}), invented a negative effect for the lick-only cell (median {f3(lickOnly.coef.lick.median)}; mean of the 20 runs {f3(lickOnly.coef.lick.interval.mean)}, 95% t interval of that mean {f3(lickOnly.coef.lick.interval.mean - lickOnly.coef.lick.interval.half)} to {f3(lickOnly.coef.lick.interval.mean + lickOnly.coef.lick.interval.half)}), and halved the decision cell’s ({f3(decision.coef.lick.median)}), whose lick is its own consequence. Adding the pupil to the lick repaired part of it, as section 4’s formula leads one to expect for a noisy reading. Regressing out in two steps (fit on the lick, then compare the residuals) was worse still for the grating cell ({f3(gratingCell.coef['lick, two steps'].median)}).</Prose>

<UniqueFigure />

<Prose>Shares tell the same story in another currency, and the drawing shows how they fit together. Musall and colleagues measure each group of regressors by its <strong>unique share</strong>: the drop in held-out share when that group is removed (they shuffle it in time; refitting without it gave the same values here to within {f3(shuffleGap)}). In the drawing, the top bar is the share the <strong>grating alone</strong> predicts for the grating cell ({f3(gratingCell.shares.grating_alone)}), the middle bar what the <strong>lick alone</strong> predicts ({f3(gratingCell.shares.lick_alone)}), and the bottom bar what <strong>both together</strong> predict ({f3(gratingCell.shares.full)}). The two single bars overlap between the dotted lines: that overlap is the <strong>shared</strong> part ({f3(gratingCell.shares.shared_refit)}), which either regressor can explain on its own. What is left of each bar outside the overlap is its <strong>unique</strong> part: {f3(gratingCell.shares.unique_grating_refit)} for the grating and {f3(gratingCell.shares.unique_lick_refit)} for the lick. The grating and the lick come together, and the shared part belongs to neither. For the decision cell, the lick’s unique share ({f3(decision.shares.unique_lick_refit)}) was {lickRatio.toFixed(0)} times the grating’s ({f3(decision.shares.unique_grating_refit)}), although the grating drives the cell and the cell drives the lick. A unique share says how much a group adds to the others, not what causes the cell. Musall and colleagues report the split in widefield imaging (n = 22 sessions): instructed movements predicted cvR²<sub>Instructed</sub> = 17.3 ± 0.6%, and their unique contribution was ΔR²<sub>Instructed</sub> = 3.6 ± 0.2%, against 2.9 ± 0.2% for the task variables <Src id="musall">Musall et al. 2019</Src>; uninstructed movements had a “5-fold higher unique contribution”, ΔR²<sub>Uninstructed</sub> = 17.8 ± 0.6% <Src id="musall-pre">Musall et al. 2018, preprint</Src>.</Prose>

<Prose>The rule that follows: regress out a reading taken before the stimulus, or one the stimulus does not cause; report the total, the unique and the shared share, not one number; and when a movement the stimulus causes matters, change the design (a delay before the response is allowed, trials without the movement) rather than the regression. How to read such designs as causal graphs, with controls, is the subject of <a href={perturb}>Causal Neural Inference, Confounding and Perturbation Evidence</a>.</Prose>

<H2>{"6. Slow drifts and correlations that mean nothing"}</H2>

<Prose>Every regression so far treated trials as separate draws. States are slow, and so are many recorded signals: a cell’s rate drifts as the electrode settles, the pupil drifts as the session goes on. Two unrelated slow series wander together for a while by chance, and the ordinary test of a correlation, which counts every bin as independent, mistakes that for a relation. Such results are called “nonsense correlations”, a name Harris (2020) credits to the statistician Yule, in a preprint that compares tests for neural data.</Prose>

<DriftFigure />

<Prose>The drawing has three rows. At the top, a <strong>cell</strong> and a <strong>pupil</strong> series, made independently, drift slowly. In the middle, the <strong>shift test</strong>: the pupil series is slid against the cell by every offset from −250 to +250 bins and the size of the correlation is drawn at each; the amber stroke is the unshifted value, and the test asks whether it stands out among the shifted ones. Harris writes that it asks “whether neural activity predicts simultaneous behavior better than behavior taken from a different part of the experiment”. At the bottom, <strong>session permutation</strong>: correlations between the cell of each of six sessions and the pupil of each session; a real relation should be stronger on the amber diagonal, where each session meets itself, and the test needs “at least 5 sessions (since 5! = 120)” <Src id="harris">Harris 2020, preprint</Src>. How wrong is the ordinary test? This program compares it with a one-line rule.</Prose>

<Program file="drift_rule.py" />
<Output file="drift_rule.stdout.txt" />

<Prose>The rule is the slow-drift hand rule. For two independent stationary series whose values carry over by e<sup>−1/τ</sup> per bin (τ, the time constant, in bins), the sample correlation varies as if there were only</Prose>

<Equation>{"n_{\\text{eff}} = n \\tanh\\!\\left(\\tfrac{1}{2}\\left(\\tfrac{1}{\\tau_K} + \\tfrac{1}{\\tau_B}\\right)\\right)"}</Equation>

<Prose>independent bins; for equal time constants this is <em>n</em> tanh(1/τ). So the ordinary test calls an unrelated pair significant at about 2Φ(−1.96√tanh(1/τ)), whatever the length of the recording (for <em>n</em> much larger than τ). Here τ<sub><em>K</em></sub> is the cell’s time constant, τ<sub><em>B</em></sub> the behaviour’s, and Φ the standard normal distribution function.</Prose>

<div className="nst-branch"><p className="nst-branch-head"><strong>Deeper: where the rule comes from.</strong> Skippable; section 7 does not need it.</p>
<Prose>For independent zero-mean series <em>x</em> and <em>y</em> of length <em>n</em>, the variance of their sample correlation is approximately (1/<em>n</em>) Σ<sub><em>k</em></sub> ρ<sub><em>x</em></sub>(<em>k</em>) ρ<sub><em>y</em></sub>(<em>k</em>), summed over all lags <em>k</em> (Bartlett’s formula). With ρ<sub><em>x</em></sub>(<em>k</em>) = e<sup>−|<em>k</em>|/τ<sub><em>K</em></sub></sup> and ρ<sub><em>y</em></sub>(<em>k</em>) = e<sup>−|<em>k</em>|/τ<sub><em>B</em></sub></sup>, write <em>a</em> = e<sup>−1/τ<sub><em>K</em></sub> − 1/τ<sub><em>B</em></sub></sup>; the sum is 1 + 2<em>a</em>/(1 − <em>a</em>) = (1 + <em>a</em>)/(1 − <em>a</em>). Independent bins would give 1/<em>n</em>, so <em>n</em><sub>eff</sub> = <em>n</em>(1 − <em>a</em>)/(1 + <em>a</em>) = <em>n</em> tanh(½(1/τ<sub><em>K</em></sub> + 1/τ<sub><em>B</em></sub>)). The ordinary test’s statistic is then too large by √(<em>n</em>/<em>n</em><sub>eff</sub>), and it passes ±1.96 in 2Φ(−1.96 √(<em>n</em><sub>eff</sub>/<em>n</em>)) of pairs. Conditions: stationary series with this exponential carry-over, and <em>n</em> much larger than τ. Trends break the first condition, which is why the tests below also include series that fall over every session.</Prose>
<p className="nst-branch-end">End of the deeper part.</p></div>

<Prose>The lab draws pairs of unrelated series at five time constants. Each pair shows its correlation, the ordinary test’s p and the shift test’s curve; the readout gives the rates over 1,000 pairs.</Prose>

<DriftLab />

<Prose>We ran four tests on 1,000 sets of six sessions per row [ours]: the ordinary test; the effective-count correction (the ordinary test with <em>n</em><sub>eff</sub> from carry-overs fitted to each series); the shift test; and session permutation over all 720 pairings of six sessions. Seven rows are unrelated by construction, so every “significant” call there is false; the last row has a real relation, so there a call is a hit.</Prose>

<Table caption="Share of pairs called significant at the 5% line, 1,000 sets per row; series of 1,000 bins [ours]" headings={['pair of series', 'ordinary test', 'hand rule (ordinary test)', 'effective-count correction', 'shift test', 'session permutation']} rows={['tau0', 'tau2', 'tau5', 'tau20', 'tau100', 'trend', 'walk', 'coupled'].map(r => {
  const x = F4(r);
  return [rowName[r], pc(x.rates.naive), x.cfg.kind === 'ar' && x.hand_rule ? pc(x.hand_rule) : '—', pc(x.rates.n_eff), pc(x.rates.shift), pc(x.rates.session)];
})} />

<Prose>The ordinary test was wrong in {pc(F4('tau2').rates.naive)} of unrelated pairs at a time constant of 2 bins and in {pc(F4('tau100').rates.naive)} at 100, and the hand rule tracked it within {f3(handGap)}. The effective-count correction held for stationary series and failed when both series fell over every session ({pc(F4('trend').rates.n_eff)}): there the clock is a common cause, and the correction assumes stationary series. The shift test and session permutation stayed between {pc(Math.min(...twoTests))} and {pc(Math.max(...twoTests))} in every unrelated row, the trend and the random walks included. This test slides one series against one other and judges a single correlation; <a href={manifold}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> slides every one of many cells by its own offset and judges a held-out gain, and there drifting series did beat the slid copies; which difference matters was not studied. Harris reports that the linear shift test “produced approximately double the rate of false positives than should occur” in his simulations <Src id="harris">Harris 2020, preprint</Src>; it did not in ours, with these series, and we did not study which conditions differ. With a real relation, session permutation found it in {pc(F4('coupled').rates.session)} of sets and the shift test in {pc(F4('coupled').rates.shift)}. Session permutation needs the experiment repeated at least five times under the same conditions. <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a> makes the same point about units: a time bin is not an independent sample any more than a cell of one rat is.</Prose>

<H2>{"7. What an engineer does with this"}</H2>

<Prose>A device that reads cells, a decoder or a closed-loop trigger or a marker of a condition, reads the states too. The page gives four habits, each tied to a result above.</Prose>

<ul>
<li><strong>Record the states’ readings and the population.</strong> Pupil, running and face cost little beside a recording; with them, a change in the signal can be checked against a change in the animal. With a few dozen cells, the other cells accounted for shared variation better than the cameras did here (section 3).</li>
<li><strong>Regress out only what came before the stimulus or is not caused by it,</strong> and report total, unique and shared shares (section 5). For “does the stimulus change the cell?”, the plain difference of trial means with a randomized stimulus is the answer.</li>
<li><strong>Test correlations between slow signals against shifted or other-session pairings</strong> (section 6; for a structure found across many cells at once, slid copies were not enough in Dimensionality Reduction &amp; Manifold Analysis for Neural Data), and hold out contiguous blocks or whole sessions, never random trials.</li>
<li><strong>Say what was measured, what was predicted and what was set.</strong> “The face predicts the cell” is a correlation; “setting the face moves the cell” is an intervention (section 4).</li>
</ul>

<Table caption="Each question, the rival that answers it, and what our runs showed [ours]" headings={['question', 'simplest rival', 'what the runs showed', 'what it cannot settle']} rows={[
  ['how much of a cell’s variation is shared?', 'the trial average (0) and the running split', `cameras ${f3(med(80, 0.25, 'camera readings'))}, other cells ${f3(med(80, 0.25, 'peer reading'))}, limit ${f3(med(80, 0.25, 'limit'))} at 80 cells with an unseen state; other cells lead from ${lead25} cells (${lead0} with nothing unseen); cameras lead at 5`, 'what the shared state is'],
  ['does the face drive the cell?', 'set the face and look', `same correlation in three wirings; set-face slope ${f3(slopeAC[0])} to ${f3(slopeAC[1])} (A, C) against ${f3(slopeB[0])} to ${f3(slopeB[1])} (B)`, 'anything, without the intervention; the lag follows the slower filter (not always at 2 bins)'],
  ['does the grating change the cell?', 'the plain difference of trial means', `right in all four cells; the lick regressed out gave ${f3(gratingCell.coef.lick.median)} and ${f3(lickOnly.coef.lick.median)}`, 'which path the effect takes'],
  ['are two slow signals related?', 'session permutation, the shift test', `ordinary test false in ${pc(F4('tau5').rates.naive)} to ${pc(F4('tau100').rates.naive)} (5 to 100 bins); the two tests near 5%`, 'a cause shared by every session'],
]} />

<Prose>And the check that needs no model at all: set the variable and look. A neural marker that predicts a behaviour is a hypothesis about a cause until someone moves one of them.</Prose>

<H2>{"8. What the final runs were held to"}</H2>

<Prose>Before the final runs we wrote down what each part had to show. Seeds are in the programs (part F<em>k</em> uses 20000 + 100<em>k</em> + run); every number above is read from the saved runs; the finals used {cpuMin.toFixed(1)} processor minutes. No arm, seed or setting was changed after a final number was read.</Prose>

<Table caption="Success lines fixed before the final runs, and what came out [ours]" headings={['line', 'what it asked', 'result']} rows={[
  ['1', 'at 80 cells (unseen state), peers minus cameras above 0 with an interval clear of 0', f1(80, 0.25).peers_minus_camera.mean - f1(80, 0.25).peers_minus_camera.half > 0 ? `held (${iv(f1(80, 0.25).peers_minus_camera)})` : 'failed'],
  ['2', 'at 5 cells, cameras at least level with peers in median', camAhead5(0.25) && camAhead5(0) ? `held (peers minus cameras ${iv(f1(5, 0.25).peers_minus_camera)} and ${iv(f1(5, 0).peers_minus_camera)})` : 'failed'],
  ['3', 'with nothing unseen, at 80 cells, the cameras reach at least .7 of the straight-line fit on the true states', L3ratio >= 0.7 ? `held (${f3(L3ratio)}; at the other cell counts ${L3others.map(f3).join(', ')})` : `failed (${f3(L3ratio)})`],
  ['4', 'at 80 cells, every arm’s median within .03 between 600 and 1,200 trials', L4bad.length ? `failed in ${L4bad.length}: ${L4bad.map(([a, g]) => `${a} (${f3(g)})`).join('; ')}` : 'held'],
  ['5', 'the three main wirings correlate between .48 and .52 in all 60 runs (a check)', corrMain[0] >= 0.48 && corrMain[1] <= 0.52 ? `held (${f3(corrMain[0])} to ${f3(corrMain[1])}; with the lag variants ${f3(corrAll[0])} to ${f3(corrAll[1])})` : 'failed'],
  ['6', 'in wiring A, the lag follows the slower path in at least 19 of 20 runs at every time constant of 2 bins or more (a property of the built-in filters)', L6bad.length ? `failed in ${L6bad.length}: ${L6bad.map(c => `${pathName(c)} (${c.lag_follows_slower} of 20, 95% interval ${f3(c.lag_follows_interval[0])} to ${f3(c.lag_follows_interval[1])})`).join('; ')}; held in the other ${L6good.length}` : 'held'],
  ['7', 'setting the face: slope within ±.05 of 0 in A and C, above .9 in B, in every run (a check)', (slopeAC[0] >= -0.05 && slopeAC[1] <= 0.05 && slopeB[0] > 0.9) ? 'held' : `failed: A and C ${f3(slopeAC[0])} to ${f3(slopeAC[1])} (with A’s lag variants ${f3(slopeAllA[0])} to ${f3(slopeAllA[1])}); B ${f3(slopeB[0])} to ${f3(slopeB[1])}, clear of 0 but below the .9 written down`],
  ['8', 'the plain difference within ±.05 of the total effect, every cell', L8bad.length ? `failed in ${L8bad.length}` : 'held'],
  ['9', 'grating cell, lick regressed out: median below .70', gratingCell.coef.lick.median < 0.7 ? `held (${f3(gratingCell.coef.lick.median)})` : 'failed'],
  ['10', 'lick-only cell, lick in the regression: median below 0 with an interval clear of 0', lickOnly.coef.lick.interval.mean + lickOnly.coef.lick.interval.half < 0 ? `held (${f3(lickOnly.coef.lick.median)})` : 'failed'],
  ['11', 'pupil before the grating: median within ±.05 of the plain difference and spread below .95 of it, every cell', L11bad.length ? `failed in ${L11bad.length}: ${L11bad.map(c => `${cellLabel(c)} (spread ratio ${f3(sdRatio(c))})`).join('; ')}` : 'held'],
  ['12', 'uninstructed movement regressed out: within ±.05 of the true effect', Math.abs(co('uninstructed', 'uninstructed reading').median - unin.truth.direct) <= 0.05 ? `held (${f3(co('uninstructed', 'uninstructed reading').median)})` : 'failed'],
  ['13', 'adjusting for the pupil matches the formula within .02', confGap <= 0.02 ? `held (largest gap ${f3(confGap)})` : 'failed'],
  ['14', 'the ordinary test above 30% at a time constant of 5 bins', F4('tau5').rates.naive > 0.3 ? `held (${pc(F4('tau5').rates.naive)})` : 'failed'],
  ['15', 'the hand rule within .06 of the ordinary test at time constants of 2 bins or more', handGap <= 0.06 ? `held (largest gap ${f3(handGap)})` : 'failed'],
  ['16', 'session permutation between 3.65% and 6.35% in every unrelated row', L16bad.length ? `failed in ${L16bad.length}` : 'held'],
  ['17', 'the shift test in that band in the stationary rows', L17bad.length ? `failed in ${L17bad.length}` : `held; ${pc(F4('trend').rates.shift)} with trends and ${pc(F4('walk').rates.shift)} with random walks, printed as found`],
]} />

<Prose>Lines 5 and 13 check our arithmetic. Line 6 failed at the shortest time constant only: with a filter of 2 bins on the slower path the peak fell on lag 0 instead in {L6bad.map(c => 20 - c.lag_follows_slower).join(' and ')} of 20 runs ({L6bad.map(pathName).join('; ')}); we did not study why. Line 7 failed twice over: A’s slope reached just beyond ±.05 in at least one run, and the threshold for B had been written from a pilot whose weights were later set to the common correlation of .50; B’s slope is clearly positive in every run, which is all section 4 uses. Line 4 failed for the population total only, the arm that varied most between worlds. Line 11 failed in the cell that follows the uninstructed movement, where the pupil narrowed the spread by less than the line asked. The penalty strengths searched ran from 10<sup>−3</sup> to 10<sup>5</sup>; the largest was never chosen, and the smallest was chosen in {cnt('pupil', '0.001')} of {tot('pupil')} fits for the pupil and {cnt('camera readings', '0.001')} of {tot('camera readings')} for the cameras, where it is already the unpenalized fit (480 training trials against a penalty of 10<sup>−3</sup>).</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1, 2, 3, 5 and 6 need paper only. Task 4 needs Python with NumPy. Every study in these tasks is invented.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. A state defined by its own result"}</H3>
<Prose>A study calls a trial “engaged” when the mouse licked in the preceding 10 s, and reports that engaged trials have larger visual responses. Give two different readings of this result and one measurement that would tell them apart.</Prose>
<details><summary>Hint</summary><Prose>What else changes on trials after a lick, and could the lick itself fall inside the response window?</Prose></details>
<details><summary>Solution</summary><Prose>Reading one: engagement (attention to the task) raises the visual response. Reading two: a lick marks an aroused or moving animal, and arousal or movement raises the response whether or not the mouse attends; or the licking itself, if it continues into the response window, adds movement-related activity. Measurements that separate them: read the pupil and the face in the second before the stimulus and see whether “engaged” still predicts the response once they are in the model (a reading taken before the stimulus is safe to adjust for); exclude trials with licks inside the response window; or manipulate engagement directly (blocks in which the stimulus is relevant or not, with identical stimuli) instead of defining it by licking.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. The hand rule"}</H3>
<Prose>A cell’s rate and the pupil both have time constants of 12 s, sampled once a second for 30 minutes. Work out the effective number of independent samples and the rate at which the ordinary test calls an unrelated pair significant.</Prose>
<details><summary>Hint</summary><Prose>n = 1,800 bins, τ = 12 bins; tanh(1/12) ≈ 0.0831; Φ(−0.565) ≈ 0.286.</Prose></details>
<details><summary>Solution</summary><Prose><em>n</em><sub>eff</sub> = 1,800 × tanh(1/12) ≈ 1,800 × 0.0831 ≈ 150 bins. The rate is 2Φ(−1.96 × √0.0831) = 2Φ(−0.565) ≈ 0.57: more than half of unrelated pairs would pass. The length of the recording hardly matters: 3,600 bins would give the same rate.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. What adjusting leaves"}</H3>
<Prose>Running correlates .5 with arousal; the pupil reads arousal with reliability .6; running itself has no effect on the cell. What share of the false running effect survives adjusting for the pupil? What reliability would leave a tenth?</Prose>
<details><summary>Hint</summary><Prose>Share left = (1 − rel)/(1 − c²·rel). For the second part, solve (1 − rel)/(1 − 0.25 rel) = 0.1.</Prose></details>
<details><summary>Solution</summary><Prose>(1 − 0.6)/(1 − 0.25 × 0.6) = 0.4/0.85 ≈ 0.47: almost half of the false effect remains. For a tenth: 1 − rel = 0.1 − 0.025 rel, so rel = 0.9/0.975 ≈ 0.92. The pupil would have to read arousal almost perfectly.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Unique and shared"}</H3>
<Prose>Simulate 500 trials: a coin chooses <code>x</code> (grating or blank); arousal <code>a</code> is standard normal; running <code>run = 1</code> when <code>0.9 x + 0.7 a + noise &gt; 0.8</code> (noise SD 0.5); the cell <code>y = 0.8 x + 0.6 a + noise</code> (noise SD 1). Fit held-out shares (five random folds) for x alone, running alone and both; report the unique share of each and the shared share, and say which question each number answers.</Prose>
<details><summary>Hint</summary><Prose>Unique share of x = share(both) − share(running alone); shared = share(x alone) + share(running alone) − share(both). Running is caused by x here.</Prose></details>
<details><summary>Solution</summary><Prose>Running is caused by both the grating and arousal, so much of what running predicts overlaps with the grating, and the shared share is large; the unique share of the grating is smaller than its share alone even though the grating drives the cell directly with weight 0.8. The share of x alone answers “how much does the grating predict?”; its unique share answers “how much does the grating add once running is known?”, which is not a measure of its effect when running is partly its consequence; the shared part belongs to neither. This solution states the pattern, not numbers: we did not run this exact task. Shares from 500 trials move by a few hundredths between seeds, so fit several seeds before comparing.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Transfer: a decoder that worsens in the afternoon"}</H3>
<Prose>A simulated cursor decoder, trained on morning sessions, makes larger errors in afternoon sessions. Name three explanations and a check for each that the page’s tools allow, and say what claim each check would support.</Prose>
<details><summary>Hint</summary><Prose>Arousal, the recording itself, and the clock. Which readings, which splits, which intervention?</Prose></details>
<details><summary>Solution</summary><Prose>Arousal or engagement differs in the afternoon: record pupil and face, and see whether afternoon errors shrink when trials are matched on those readings (a correlate; to claim arousal causes the errors, the state would have to be changed). The recording drifts (electrodes settle, units change): compare spike shapes and rates of sorted units across the day, and test whether error grows with time since implantation across days rather than with the hour. The clock itself is a common cause of both state and drift: use session permutation (pair one day’s morning model with other days’ afternoons) so that a relation must hold session by session, and hold out whole sessions, never random trials. Each check narrows the explanation; none alone shows the cause.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. The club"}</H3>
<Prose>The comedian tries a new delivery of the closing joke on nights chosen by a coin. Which of these may be used to sharpen the comparison of laugh lengths, and why: the chatter in the minute before the joke; drinks sold in the hour before; how many people lean forward during the joke’s set-up; the laugh at the previous joke?</Prose>
<details><summary>Hint</summary><Prose>Which of them can the new delivery itself change?</Prose></details>
<details><summary>Solution</summary><Prose>The chatter before the joke and the drinks sold in the hour before are readings of the room taken before the delivery; the coin makes them unrelated to the delivery, so adjusting for them can only sharpen the comparison. The laugh at the previous joke is also earlier, so it is safe if the previous joke was told the same way on every night (if the new delivery changes the run-up, it is not). Leaning forward during the set-up is caused by the delivery and by the room’s mood: it is a collider like the lick, and adjusting for it can hide or invent an effect. The plain comparison of laugh lengths on coin-flipped nights is right without any adjustment.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Musall, Kaufman, Juavinett, Gluf and Churchland (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6768091/">Single-trial neural dynamics are dominated by richly varied movements</a>. Read the unique and shared contributions beside section 5.</li>
<li>Harris (2020), <a href="https://www.biorxiv.org/content/10.1101/2020.11.29.402719v1.full">Nonsense correlations in neuroscience</a>, a preprint comparing tests for correlations between slow neural and behavioural series.</li>
<li>Jonas and Kording (2017), <a href="https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1005268">Could a neuroscientist understand a microprocessor?</a> The usual analyses, run where the answer is known.</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>First read on 27 December 2026; the published Stringer, Musall and McGinley articles were read on 29 December 2026 in a browser at PubMed Central. Quotations come from running text, an abstract or a figure caption.</Prose>
<ul>
<li id="ref-niell">Niell and Stryker (2010), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3184003/">Modulation of visual responses by behavioral state in mouse visual cortex</a>, <em>Neuron</em> 65:472. Abstract and running text.</li>
<li id="ref-stringer">Stringer, Pachitariu, Steinmetz, Reddy, Carandini and Harris (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6525101/">Spontaneous behaviors drive multidimensional, brainwide activity</a>, <em>Science</em> 364:eaav7893. Author manuscript at PubMed Central: results text and the caption of Fig. 2.</li>
<li id="ref-stringer-pre">Stringer, Pachitariu, Steinmetz, Reddy, Carandini and Harris (2018), <a href="https://www.biorxiv.org/content/10.1101/306019v2.full">Spontaneous behaviors drive multidimensional, brain-wide activity</a>, bioRxiv 306019, version 2 (December 2018), the preprint of the article above: abstract and the Figure S8 caption. The 20.2% peer-prediction figure is quoted from this version only.</li>
<li id="ref-musall">Musall, Kaufman, Juavinett, Gluf and Churchland (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6768091/">Single-trial neural dynamics are dominated by richly varied movements</a>, <em>Nature Neuroscience</em> 22:1677. Results text at PubMed Central.</li>
<li id="ref-musall-pre">Musall, Kaufman, Juavinett, Gluf and Churchland (2018), <a href="https://www.biorxiv.org/content/10.1101/308288v3.full">the same title</a>, bioRxiv 308288, version 3, the preprint: abstract, results and methods text. The uninstructed unique share (17.8%) and “5-fold” are quoted from this version.</li>
<li id="ref-mcginley">McGinley, David and McCormick (2015), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4631312/">Cortical membrane potential signature of optimal states for sensory signal detection</a>, <em>Neuron</em> 87:179. Abstract and introduction at PubMed Central.</li>
<li id="ref-buffalo">Buffalo, Fries, Landman, Liang and Desimone (2009), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2806732/">A backward progression of attentional effects in the ventral stream</a>, <em>PNAS</em> 107:361. Running text.</li>
<li id="ref-harris">Harris (2020), <a href="https://www.biorxiv.org/content/10.1101/2020.11.29.402719v1.full">Nonsense correlations in neuroscience</a>, bioRxiv 2020.11.29.402719 (no journal article found). Abstract and running text.</li>
<li id="ref-jonas">Jonas and Kording (2017), <a href="https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1005268">Could a neuroscientist understand a microprocessor?</a>, <em>PLOS Computational Biology</em> 13:e1005268. Abstract and running text.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now say what an internal state is and why it has to be defined by its reading, and draw the layout of an experiment that records cells, a stimulus and the readings of states on one clock. You can split a count’s variance into what readings could predict and the spiking dice, and test readings on held-out contiguous blocks against the trial average, the running split and the other cells; you know that the other cells, the rival that needs no camera, predicted more than all camera readings together from {lead25} cells on in our world with an unseen state ({lead0} with none), and that with 5 cells the cameras led. You can draw three wirings that give one correlation, explain why a lag cannot name the arrow, and say what setting the face would show. You know that regressing out a reading taken before a randomized stimulus is safe, and that regressing out a movement the stimulus causes can take away much of a real effect or invent a false one, while the plain difference of trial means stays right; and you can report total, unique and shared shares. You can predict with the hand rule how often two unrelated slow series pass the ordinary test, and test them with the shift test or session permutation instead.</Prose>
<Prose>In one line: a reading of a state predicts, the population predicts more, neither explains, and only setting a variable says what it causes.</Prose>
<Prose>Lessons that continue from here: <a href={manifold}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> asks how few dimensions hold the shared variation the other cells carried here; <a href={dynamics}>Neural Population Dynamics &amp; Latent-State Models</a> models the hidden states over time; <a href={rhythms}>Neural Oscillations &amp; Attention in the Brain</a> takes attention and rhythms further; <a href={perturb}>Causal Neural Inference, Confounding and Perturbation Evidence</a> turns section 4 into designs with controls; <a href={tracking}>Behavioral Tracking, Stimulus Annotation and Neural-Behavior Alignment</a> treats the readings as measurements with their own errors and clocks; and <a href={encoding}>Neural Encoding Models: GLMs, Point Processes and Receptive Fields</a> fits stimulus and state together in one model. <a href={plasticity}>Plasticity, Sensory Systems &amp; Motor Systems</a> holds the biology of the senses and movement used above; <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a> frames what an engineered answer owes.</Prose>
</section>
</div>,
};
