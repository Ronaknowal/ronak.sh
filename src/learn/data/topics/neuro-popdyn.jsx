import { Prose, H2, H3, CodeBlock } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ChairFigure, CoordinatesFigure, ReachFigure, SequenceFigure, FamiliesFigure, FeetFigure, FixedPointFigure, FreeWalkedFigure, InstrumentFigure, KickFigure, ModelFigure, PhaseFigure, PipelineFigure, ResidualFigure, ScoresFigure, ThreeAnswersFigure, TissueFigure } from '../../components/lesson-labs/neuro-popdyn-reading-flow/PdFigures.jsx';
import { ForecastLab, HiddenLab, WhoLab, share3 } from '../../components/lesson-labs/neuro-popdyn-reading-flow/PdLabs.jsx';
import { Table } from '../../components/lesson-labs/neuro-popdyn-reading-flow/PdShared.jsx';
import { FREE_SHRINK, FREE_TURN, halfLife, periodOf } from '../neuro-popdyn-model.js';
import { results } from '../neuro-popdyn-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/neuro-popdyn/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file, children }) => <CodeBlock kind="output" language="text" filename={file}>{children}</CodeBlock>;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const manifolds = topic('dimensionality-reduction-manifold-analysis-for-neural-data'), stateest = topic('state-estimation-and-system-identification-for-neural-dynamics'),
  rates = topic('firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors'), odes = topic('ordinary-differential-equations-linear-systems'),
  chaos = topic('dynamical-systems-theory-chaos'), trains = topic('spike-trains-local-field-potentials-neural-population-activity'),
  states = topic('internally-generated-states-neural-correlates-of-behavior'), hmm = topic('hidden-markov-models-hmm'), decoding = topic('movement-speech-sensory-state-decoding'),
  multi = topic('multi-dimensional-output-prediction-closed-loop-decoding'), memory = topic('computational-models-of-memory-working-episodic-semantic'),
  spectral = topic('spectral-and-time-frequency-analysis-of-neural-signals'), signalling = topic('neurons-synapses-neural-signaling'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems');

/* Every simulated number is read from the results module (written by judge.py from runs.json) and
 * rounded once, here. */
const R = results;
const A = key => R.a[key];
const co = (key, arm) => share3(A(key).cosmooth[arm].median);
const fc = (key, arm) => share3(A(key).forecast[arm].median);
const sgn = v => `${v >= 0.0005 ? '+' : v <= -0.0005 ? '−' : ''}${Math.abs(v).toFixed(3).replace(/^0\./, '.')}`;
const ci = d => `${sgn(d.mean)} (95% t interval ${sgn(d.lo)} to ${sgn(d.hi)})`;
const settled = d => d.hi < 0 || d.lo > 0;
const line = id => R.lines.find(l => l.id.startsWith(id));
const verdict = id => (line(id).pass ? 'held' : 'failed');
const passed = R.lines.filter(l => l.pass).length;
const failedIds = R.lines.filter(l => !l.pass).map(l => l.id.split(' ')[0]);
const listWords = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
// Qualifiers that carry failed lines and the switching search into every conclusion that rests on them.
const a4Note = () => (line('A4').pass ? '' : ` (at nudges .03 the combination was not ahead of the state-space model, ${share3(R.a['0.03/120'].forecast.average_plus_residual.median)} against ${share3(R.a['0.03/120'].forecast.state_space.median)}: line A4 failed)`);
const b5Note = () => (line('B5').pass ? '' : ' (short of the bounds fixed before the runs, at least .8 free and at most .1 walked: line B5 failed, through noise in a difference of averages; the gap between the chairs is still large)');
const switchNote = () => `as searched (its stickiness was at the top of its list in ${Cc.switch_choice.filter(c => c[1] === 0.995).length} of ${Cc.runs} runs)`;
const NUDGES = ['0.003/120', '0.01/120', '0.03/120'];
const nudgeName = k => k.split('/')[0].replace(/^0/, '');
const med = arr => { const s = [...arr].filter(v => v !== null).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const f3 = v => (v === null ? '—' : v.toFixed(3).replace(/^0\./, '.'));
const f4 = v => (v === null ? '—' : v.toFixed(4).replace(/^0\./, '.'));
const B = key => R.b[key];
const top = (g, wd, arm, i) => med(g[wd][arm].map(v => v[i]));
const passCount = (g, wd, k = 2) => g[wd][`pass_k${k}`].filter(Boolean).length;
const passedIv = (g, wd, i, k = 2) => med(g[wd][`instrument_k${k}`].filter((_, j) => g[wd][`pass_k${k}`][j]).map(v => v[i]));
const rangeOf = arr => `${f3(Math.min(...arr))} to ${f3(Math.max(...arr))}`;
const b6 = B('600/0.03');
const Cc = R.c;
const cU = (h, arm) => share3(Cc[h][arm].median);
const fps = Cc.fixed_points.filter(f => f.n > 0);
const unstable = fps.filter(f => f.shrink > 1).length;
const fpShrink = med(fps.map(f => f.shrink)), fpPeriod = med(fps.map(f => (f.turn > 0 ? 2 * Math.PI * 0.05 / f.turn : null)));
const trueFeet = Cc.true_upright_feet;
const half = halfLife(FREE_SHRINK), period = periodOf(FREE_TURN);
const lab = Cc.lab_run;

export default {
  title: 'Neural Population Dynamics & Latent-State Models',
  readTime: '~55 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="pd-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Dimensionality Reduction & Manifold Analysis for Neural Data (a population as a cloud and its axes; co-smoothing as held-out channels), State Estimation and System Identification for Neural Dynamics (the state-space model, the Kalman filter and smoother, EM, and why fitted coordinates are not unique), Ordinary Differential Equations & Linear Systems and Dynamical Systems Theory & Chaos (eigenvalues, spirals, fixed points), and Firing-Rate Models and Recurrent Network Dynamics (fixed points in a network whose equations are known). Those are linked, not taught again.">Learn what a model with dynamics buys over a static picture of a neural population, and what it cannot tell you: forecasting against smoothing as two different tests, the trial average as a rival and a partner, why a rotating trajectory can be made by inputs as easily as by a circuit's own dynamics, how trial-to-trial wobble and a kick tell the two apart, switching and recurrent latent models, fixed points of a fitted flow, and which readings survive a change of coordinates.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 10. The part marked “Deeper” can be skipped; nothing later needs it.</Prose>

<Prose>An old rocking chair stands on a porch of loose floorboards, and a counter under each of 40 boards logs its creaks in 50 ms bins. Nobody can see the chair from the kitchen. Projected onto two axes, the counts go round and round in a beautiful loop. Is the chair rocking by itself, pushed once and coasting, or is someone’s hand on its back walking it along the same path? Can the counts alone say which, and what does a model with dynamics buy over a static picture of the same counts?</Prose>

<Prose>The neural form of the question is the same. A population in motor or prefrontal cortex traces a turning trajectory during a movement, trial after trial. Is that rotation made by the circuit’s own recurrent dynamics, or handed to it as input from another area? An interface that must forecast the next 100 ms and a scientist who wants to know whether the circuit <em>makes</em> the curve both need a model in which the next state depends on the present one, and both need to know what such a model can and cannot show.</Prose>

<Prose><strong>Nothing on this page is a measurement of a real chair, floorboard, neuron or device.</strong> The porch is a simulation whose rules are printed here, and its numbers are invented. Published work is quoted for definitions, methods and one benchmark table, with its conditions. The page marks where each number comes from: <strong>[source: …]</strong> names the paper, linked to its entry in the technical references; <strong>[choice]</strong> for a number we picked, <strong>[ours]</strong> for our own arithmetic or simulation.</Prose>

<InBrief />

<H2>{"1. From a cloud to a moving point"}</H2>

<Prose>Start with the biology. An array in cortex records many neurons; each site’s spikes, counted in bins, give one row of numbers per bin (<a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a>; <a href={signalling}>Neurons, Synapses &amp; Neural Signaling</a> for what a site records). <a href={manifolds}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> drew those rows as a cloud of points and found its few axes, and it noted that PCA forgets the order of the rows. Here the order is the object. Follow the drawing from the top left: the array among neurons, the grid of counts with one row per 50 ms bin, and, down the arrow, the same rows as points in a plane of two latent coordinates, joined in time order with one arrow per bin.</Prose>

<TissueFigure />

<Prose>The point moves. The question of this page is one line: <strong>where does the next point come from?</strong> The three small planes below give three answers. In the first, a field of grey arrows carries the point: its next position depends on where it is now (<strong>internal dynamics</strong>). In the second, blue arrows from outside push it at every bin (<strong>input</strong>). In the third, the same positions are stored with no rule from one to the next (a <strong>static description</strong>, which is what a factor model or PCA of the cloud gives).</Prose>

<ThreeAnswersFigure />

<Prose>A static description can still be excellent at filling in a missing neuron, because the other neurons at the same moment say where the point is. Only the first two answers can say where the point will be next, and only the first says the population moves itself. To tell them apart we need a world in which we know which answer is true.</Prose>

<H2>{"2. The rocking chair on the creaking porch"}</H2>

<Prose>Here is the world, part by part in the drawing. The chair is an ordinary rocking chair seen from the side: two curved runners under its legs, a seat, arms, and a back of spindles under a top rail. Rocking rolls it along the runners. The chair’s <strong>tilt</strong> is the angle of its back from upright (the dotted line), and its <strong>rocking speed</strong> runs along the curved runners. These two numbers are the hidden state; we write them χ<sub>t</sub> (bold χ in the equations), with the speed divided by the chair’s angular frequency so that a coasting chair traces a circle. Under the runners lie 40 floorboards (12 drawn). Each board creaks more for its own mix of where the runners are and how fast they roll; a small contact sensor stuck under board 23 logs its creaks as ticks, binned in 50 ms. A <strong>push</strong> (blue) arrives at 0.5 s in one of four sizes, small or large, forwards or backwards. The sitter’s small shifts of weight are <strong>nudges</strong> (salmon): random kicks to the state every bin.</Prose>

<ChairFigure />

<Prose>The chair rocks with a period of 3.0 s and slows over many rocks: its swing halves in about 10.4 s [choice]. In tissue: board = neuron, creaks = spikes, tilt and speed = a two-dimensional population state, the push = a brief input such as a go cue, nudges = the circuit’s own trial-to-trial variability. Real floorboards would not creak by the rule we use (below); we chose it because it is the rule the latent models assume, and the page keeps that in view.</Prose>

<Prose>The lab asks: what does the hidden state look like, and what do the boards show of it? The phase plane (labelled “hidden state”) draws the hidden state of one trial; the grid (labelled with the boards) shows the 40 boards over 6 s, darker for more. Switch the push off and on, then switch the boards from rates to counts. The nudges come from a fixed stream, so the hidden path with a push is the same each time.</Prose>

<HiddenLab />

<Prose>Two things to notice. Without a push the state wanders near the middle and the grid is nearly flat; the push sets the state circling, and each board brightens and dims in turn at its own moment of the cycle. And the counts are the rates seen through Poisson noise: the hidden path is untouched when you switch views, but the view gets much noisier. Every model on this page sees only counts.</Prose>

<H2>{"3. The state-space model, with an input"}</H2>

<Prose>Write the rule. <a href={stateest}>State Estimation and System Identification for Neural Dynamics</a> taught the linear-Gaussian state-space model, the Kalman filter that tracks its hidden state, the smoother that also uses later readings, and EM, which fits its matrices; this page uses that lesson’s program unchanged and does not teach them again. One term is new here: an <strong>input</strong> 𝐮<sub>t</sub> that enters the hidden state from outside (bold, because bare <em>u</em> is the user’s correction in <a href={topic('plasticity-sensory-systems-motor-systems')}>Plasticity, Sensory Systems &amp; Motor Systems</a>). Follow the drawing: the state at bin t goes through the step matrix 𝐀, the input 𝐮 and the nudge 𝐰 are added, and the result is the state at bin t + 1. Below, each board reads the state through its row of 𝐂, adds its offset, and the exponential gives its rate, from which a Poisson draw gives the count.</Prose>

<ModelFigure />

<Equation>{"\\boldsymbol{\\chi}_{t+1} = \\mathbf{A}\\,\\boldsymbol{\\chi}_t + \\mathbf{u}_t + \\mathbf{w}_t,\\qquad \\mathbf{w}_t \\sim \\mathcal{N}(0,\\ \\sigma_w^2 I)"}</Equation>
<Equation>{"K_{i,t} \\sim \\mathrm{Poisson}\\bigl(\\exp(b_i + \\mathbf{c}_i\\cdot\\boldsymbol{\\chi}_t)\\bigr)"}</Equation>

<Prose>For the free chair 𝐀 is a slow shrinking turn: each bin the state turns by {f4(FREE_TURN)} rad and shrinks to {FREE_SHRINK.toFixed(5)} of its size [choice], and 𝐮 is zero except for the push. The nudges have size σ<sub>w</sub> = .003, .01 or .03 per bin, and each board’s 𝐜<sub>i</sub> points in its own direction with its own length [choice]. The library of the state-estimation lesson writes the input as 𝐁𝐮<sub>t</sub>; here 𝐁 is the identity. Its Gaussian readings are applied, as in <a href={manifolds}>Dimensionality Reduction</a>, to the square roots √(K + 3/8) of the counts, which steadies the Poisson spread; the readings are written 𝐲<sub>t</sub>.</Prose>

<Prose>What does the step matrix mean? The phase plane of the free chair answers it. Tilt runs across and speed up. Each grey arrow shows where a state goes in 0.5 s; the two amber paths after a small and a large push spiral inwards slowly. The wedge at the top is one bin: the state turns through a small angle and comes back a little shorter. Eigenvalues are how that wedge is read off any fitted 𝐀, with <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a> and <a href={chaos}>Dynamical Systems Theory &amp; Chaos</a> for the theory; here we only need what they mean for a population.</Prose>

<PhaseFigure />

<div className="pd-statement">
<Prose><strong>Eigenvalues as shrink and turn [ours, derived].</strong> For χ<sub>t+1</sub> = 𝐀χ<sub>t</sub> with no input, each complex pair of eigenvalues of 𝐀 has a size, the <strong>shrink per bin</strong>, and an angle, the <strong>turn per bin</strong> (rad). A component along that pair is multiplied by the shrink every bin and turned by the turn, so its <strong>half-life</strong> is Δt · ln 2 / (−ln shrink) and its <strong>period</strong> is 2πΔt / turn, with Δt the bin width. A shrink above 1 grows; a real eigenvalue has no turn. Conditions: 𝐀 diagonalisable; no input. Free chair: shrink {FREE_SHRINK.toFixed(5)}, so half-life {half.toFixed(1)} s; turn {f4(FREE_TURN)}, so period {period.toFixed(1)} s.</Prose>
</div>

<Prose>The program of this page builds the porch on top of the state-estimation lesson’s <code>lds.py</code>, which it copies byte for byte and checks by its checksum. It adds only what is new here: the world, the static rivals, the residual tools of section 6, and the switching and flow models of section 7.</Prose>
<Program file="popdyn.py" />

<Prose>The extra machinery costs something. Is it worth it over the static factors of <a href={manifolds}>Dimensionality Reduction</a>?</Prose>

<H2>{"4. Smoothing or forecasting"}</H2>

<Prose>There are two ways to test a latent model on data it has not seen, and the drawing shows them on one test trial, time across and boards down. <strong>Co-smoothing</strong> (top) hides 10 of the 40 boards for the whole trial and asks for them from the other 30, at all times, past and future: the Neural Latents Benchmark’s name for what <a href={manifolds}>Dimensionality Reduction</a> called held-out channels. <strong>Forecasting</strong> (bottom) hides every board after a cut at 2.0 s and asks for the next 1 s from the past only.</Prose>

<ScoresFigure />

<Prose>Why both? Co-smoothing can be done well with no rule for the next state at all: the other boards at the same moment say where the chair is. A forecast needs the future of the state given its past, which only a model of steps provides. So a co-smoothing gain of a dynamical model is the benefit of its smoothing (bounded by what smoothing plus factors already reaches), and a forecasting gain is the benefit of its dynamics [ours, the argument]. The Neural Latents Benchmark says the same of its own forward-prediction score: it “assumes that future neural activity can be predicted based on prior neural activity” and “is best applied to scenarios where data can be well-modeled via autonomous dynamics” <Src id="pei">Pei et al. 2021</Src>.</Prose>

<Prose>We compared six ways of predicting, all on square-root counts, every setting chosen on training trials only (the first two thirds fit, the last third judges), never on test trials. The drawing traces the two chains, each step as a small picture of its data. Down the main chain: the grid of counts, boards by bins; the same grid after the square root, its contrasts gentler; the latent estimate, a path in a plane; the step model, arrows saying where each state goes next; and the last picture, a trace seen up to the cut at 2.0 s (vertical line) and forecast after it (dashed). The second branch starts from the square-rooted counts: the trial average for each of the four pushes, the residuals left when a trial’s average is subtracted (a cloud round zero), a step model of those residuals (arrows pulling back towards zero), and the average plus the residual forecast past the same cut.</Prose>
<ul>
<li><strong>The flat mean</strong>: each board’s average over training trials. Every score is a share of its error, so it scores 1.</li>
<li><strong>The last value</strong>: each board’s recent level (a causal exponential average, its time constant chosen), carried forward unchanged.</li>
<li><strong>The trial average</strong>: the smoothed average of the training trials with the same push (smoothing width chosen). It needs only the push label.</li>
<li><strong>Smoothing + factors</strong>: smooth each board, fit factor analysis (width up to 12 bins and up to 8 factors chosen); a static model. <strong>Factors with fitted steps</strong> adds a least-squares step between the factor scores, for forecasting.</li>
<li><strong>The state-space model</strong>: the state-estimation lesson’s EM fit, 2 to 8 hidden dimensions chosen by co-smoothing on the training split; it forecasts by filtering the past and stepping with 𝐀.</li>
<li><strong>Trial average + residual model</strong>: the trial average plus a state-space model of each trial’s departure from it.</li>
</ul>

<PipelineFigure />

<Prose>The score is the <strong>unexplained share U</strong>: the mean squared error of a prediction, against the expected square-rooted count that the simulation knows, divided by the same error of the flat training mean. The truth is read only for scoring. Beside it, the same ratio against the observed counts of the test trials, which an engineer can compute, ranks the arms the same way in every row below but is closer to 1, because counting noise adds the same amount to every arm. <strong>The limit</strong> knows the true state and rule; it marks what is possible and is never ranked.</Prose>

<ATable />

<Prose>The lab draws the forecasting errors against the horizon, from one bin (50 ms) to 20 bins (1 s), as medians over the {A('0.01/120').runs} final runs at each nudge size. Its question: at which horizons, and with how much nudging, does a dynamical model beat the plain rivals? Move the horizon, then change the nudges.</Prose>

<ForecastLab />

<AReading />

<Prose>The published parallel. The Neural Latents Benchmark scored five methods on one monkey motor-cortex data set (MC_Maze: 180 neurons, 108 reaching conditions, more than 2,000 trials, 5 ms bins), by co-smoothing and by forward prediction, both in bits per spike against each neuron’s mean rate <Src id="pei">Pei et al. 2021</Src>. Its Table 1, checked on the page image, reads:</Prose>
<Table caption={<>MC_Maze, Pei and colleagues 2021, Table 1 (± standard error of the mean, as printed) <Src id="pei">Pei et al. 2021</Src></>} headings={['Method', 'Co-smoothing (bits per spike)', 'Forward prediction (bits per spike)']} rows={[
  ['spike smoothing', '0.211', 'not scored'], ['GPFA', '0.187 ± 0.001', 'not scored'], ['SLDS (switching linear)', '0.219 ± 0.006', '−1.020 ± 0.943'],
  ['NDT (transformer)', '0.329 ± 0.005', '0.209 ± 0.010'], ['AutoLFADS (recurrent network)', '0.346 ± 0.005', '0.239 ± 0.003'],
]} />
<Prose>Two of its observations fit this section. On co-smoothing, spike smoothing alone scored about as well as the linear latent models (0.211 against 0.187 and 0.219). And forward prediction was not scored for smoothing and GPFA, which the authors say “do not have clear adaptations for forward dynamics”, while the switching linear model’s forward prediction was negative, that is, worse than each neuron’s mean rate <Src id="pei">Pei et al. 2021</Src>. That is their data and their models; it is not our simulation, and no number of ours is compared with theirs.</Prose>

<Prose>A good forecast still does not say <em>who</em> moves the chair.</Prose>

<H2>{"5. Internal dynamics or changing inputs?"}</H2>

<Prose>The question comes from a real experiment. In the drawing, a rhesus macaque reaches towards a lit target while an array in its motor cortex records many neurons; on the right, the averaged activity for each reach direction is projected onto two coordinates. Each curve starts at its own white dot, the population’s state while the monkey prepares the reach, and during the movement all of them turn the same way round. Churchland and colleagues reported this shape: during reaching, which is not a rhythmic movement, motor-cortex responses held a brief but strong rotational component whose amplitude and phase followed from the preparatory state, found with a method called jPCA, and they compared it with the rotations of a rhythmic system, the leech’s swimming <Src id="churchland">Churchland et al. 2012</Src>. They read it as a sign that the population acts as a dynamical system, its state moving by its own rule from where preparation left it, rather than as cells each tuned to a feature of the reach <Src id="churchland">Churchland et al. 2012</Src>.</Prose>

<ReachFigure />

<Prose>Now the catalogue’s question. Build two chairs, as in the drawing. In the panel labelled free, the <strong>free chair</strong>: one push, then it coasts by its own dynamics. In the panel labelled walked, the <strong>walked chair</strong>: a chair whose runners stick, so that on its own it settles back to upright quickly (shrink .85 per bin, no turning [choice]), walked by a carer’s hand resting on its top rail along exactly the average path of the free chair. Below, the two average paths, computed from the final runs, lie on top of each other.</Prose>

<FreeWalkedFigure path={b6.free.avg_path[0]} />

<div className="pd-statement">
<Prose><strong>The same average path [ours, derived].</strong> Averaging χ<sub>t+1</sub> = 𝐀χ<sub>t</sub> + 𝐮<sub>t</sub> + 𝐰<sub>t</sub> over trials of one push condition removes the zero-mean nudges: χ̄<sub>t+1</sub> = 𝐀χ̄<sub>t</sub> + 𝐮<sub>t</sub>. Give the walked chair the hand 𝐮<sub>t</sub> = χ̄<sup>free</sup><sub>t+1</sub> − 0.85 χ̄<sup>free</sup><sub>t</sub>. Then χ̄<sup>walk</sup><sub>t+1</sub> − χ̄<sup>free</sup><sub>t+1</sub> = 0.85 (χ̄<sup>walk</sup><sub>t</sub> − χ̄<sup>free</sup><sub>t</sub>), and with the same start the two average paths are equal at every bin. Conditions: the same start, the same boards; averaged <em>counts</em> differ slightly because the spread of the state differs between the chairs and the exponential bends it. Consequence: <strong>any statistic computed from the condition averages agrees in the two worlds.</strong></Prose>
</div>

<Prose>So the first comparison is a check by construction, not a finding. jPCA, a published way of finding rotations, fits a skew-symmetric map from the averaged state to its change; ours is a reduced form of it in the two dimensions of the averages, and we call its fit the <strong>rotation score</strong>: the share of the change of the averaged path explained by a pure turn. It describes averages, and since the averages are the same by design, no method that reads only averages can separate the chairs. Galgali and colleagues make the same point about their models: condition-averaged trajectories “cannot disentangle the functional effects of recurrent dynamics and inputs” <Src id="galgali">Galgali et al. 2023</Src>; and Michaels and colleagues found that jPCA “revealed rotational structure in both the representational model and the dynamical model” they built <Src id="michaels">Michaels et al. 2016</Src>. What fails here is a hand rule, not jPCA: <strong>“the averages rotate, so the population is an oscillator.”</strong></Prose>

<Prose>A rotation in the averages has a plainer source too, shown in the next drawing. On the left, five invented neurons each rise and fall once, peaking one after another in the same order in two conditions (solid amber and dashed grey), with different heights. On the right, the same rates are projected onto two fixed combinations of the five, each neuron weighted by the cosine and the sine of its place in the order: both conditions trace a loop that turns counter-clockwise. Nothing in the five curves is a dynamical rule; the order of the peaks makes the turn. Lebedev and colleagues showed this with Churchland and colleagues’ own data and with simple simulations: rotations appear whenever single neurons peak in a temporal sequence and that sequence is the same across conditions, and they doubt that the rotations reveal a population mechanism <Src id="lebedev">Lebedev et al. 2019</Src>.</Prose>

<SequenceFigure />

<Prose>Both readings fit the averages, which is the point of the two chairs: whatever made the average path, the averages alone cannot say.</Prose>

<BReadingOne />

<Prose>What differs between the chairs is how a wobble evolves.</Prose>

<H2>{"6. Residuals and their dynamics"}</H2>

<Prose>Look at single trials. In each panel the thick line is the average path and the thin lines are three single trials around it (an illustration drawn from a fixed random stream). At one bin the arrow from the average to one trial is that trial’s <strong>residual</strong> χ̃<sub>t</sub> = χ<sub>t</sub> − χ̄<sub>t</sub>; a few bins later it is drawn again. In the free chair a stray nudge is carried by the chair’s own dynamics: the residual turns with the chair and keeps its size. In the walked chair the stiff runners pull it back: it shrinks towards the average.</Prose>

<ResidualFigure />

<div className="pd-statement">
<Prose><strong>Residuals carry 𝐀 and nothing of the input [ours, derived].</strong> Subtracting the average step from a single trial’s step gives χ̃<sub>t+1</sub> = 𝐀χ̃<sub>t</sub> + 𝐰<sub>t</sub>, in both chairs. Condition: the input is the same on every trial of a push condition. A hand that also reacted to each trial’s wobble would break this (practice 7).</Prose>
</div>

<Prose>The most direct test needs no statistics at all: push the state and watch. In every other trial of each push condition we add a <strong>kick</strong> at 3.0 s, an extra 0.3 in speed, and follow the difference between the kicked and unkicked averages for 2 s. An experimenter could do the same with a brief stimulation pulse; it is the intervention of <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a> applied to a population state. The drawing shows the timeline and then the size of the kick’s effect in the estimated plane, the median over runs.</Prose>

<KickFigure free={b6.free.kick_size_median} walked={b6.walked.kick_size_median} />

<KickReading />

<Prose>Without a kick, the nudges are natural kicks, and the residuals record them. Galgali and colleagues interpret residuals “as perturbations away from the condition-averaged trajectory” and call their evolution <strong>residual dynamics</strong> <Src id="galgali">Galgali et al. 2023</Src>. Reading the step from noisy residuals has a trap, shown in the three panels (an illustration with a known step of 0.9 in each). In the first panel (plain), the next residual against the present one: counting noise on the horizontal axis smears the points sideways and the least-squares line comes out flatter than the truth. In the second (instrument, lag 2), the same next residual against the residual two bins back, whose counting noise is independent: the slope is restored. In the third (weak instrument), the same method when the residual itself is small next to the noise: refitted on four different halves of the same points (first and second, odd and even) the slope swings widely.</Prose>

<InstrumentFigure />

<div className="pd-statement">
<Prose><strong>Plain regression flattens; an instrument does not; a weak instrument swings [ours, derived].</strong> We observe 𝐲̃<sub>t</sub> = χ̃<sub>t</sub> + 𝐞<sub>t</sub> in the plane of the averages, with 𝐞<sub>t</sub> counting noise independent from bin to bin. In the scalar case, with 𝐀 a 1 × 1 matrix, the least-squares slope of 𝐲̃<sub>t+1</sub> on 𝐲̃<sub>t</sub> tends to 𝐀 · Var(χ̃)/(Var(χ̃) + Var(𝐞)): biased towards zero. The residual k ≥ 1 bins back is correlated with χ̃<sub>t</sub> but not with 𝐞<sub>t</sub> or 𝐞<sub>t+1</sub>, so Cov(𝐲̃<sub>t+1</sub>, 𝐲̃<sub>t−k</sub>) Cov(𝐲̃<sub>t</sub>, 𝐲̃<sub>t−k</sub>)<sup>−1</sup> → 𝐀: an <strong>instrumental-variable</strong> estimate, the kind of regression Galgali and colleagues use for this reason (<Src id="galgali">Galgali et al. 2023</Src>; the derivation is ours). Residuals grow from zero after the push, but every bin satisfies Cov(χ̃<sub>t+1</sub>, χ̃<sub>t−k</sub>) = 𝐀 Cov(χ̃<sub>t</sub>, χ̃<sub>t−k</sub>) because the nudge 𝐰<sub>t</sub> is independent of χ̃<sub>t−k</sub>, so pooling over bins keeps the identity. Conditions: noise independent from bin to bin (never smooth the counts before this step); 𝐀 the same at every bin; and the instrument must be <strong>strong</strong>: the method fails when the lagged covariance is small next to its sampling error, because inverting a nearly singular, noisy matrix amplifies the noise.</Prose>
</div>

<Prose>Hence a <strong>strength diagnostic</strong>, printed for every run: the smallest singular value of the sample Cov(𝐲̃<sub>t</sub>, 𝐲̃<sub>t−k</sub>) divided by its standard deviation over 200 bootstrap resamples of the training trials (within each push condition). A run is read only if this ratio exceeds 3, a threshold fixed before the final runs; the free and walked chairs’ instruments are compared only on runs that pass, and only if at least 15 of 20 runs pass in each.</Prose>

<BTable />

<BReadingTwo />

<Prose>The lab shows every final run at once. Its question: how do the three readings of the step (whole-trial model, plain regression, instrument) compare with the truth ring in each chair, and how many trials does the instrument need? Each mark is one run’s largest eigenvalue, at a distance from the corner set by its shrink and an angle set by its turn (drawn four times larger, so that .105 rad is visible); the ring is the truth. Beside it, each run’s strength diagnostic with the threshold of 3; weak runs are hollow. Switch the chair, then lower the trials.</Prose>

<WhoLab />

<Prose>Linear models so far. Real flows bend and switch.</Prose>

<H2>{"7. Bends and switches"}</H2>

<Prose>In <strong>deep rocking</strong> the tilts are large, the runners’ curve flattens and the rock slows as it deepens (the chair now follows a pendulum’s sine law, so its period lengthens with amplitude [choice]). And the sitter joins in, by a rule drawn below: below an amplitude of 0.6 the feet push off and the rocking grows; above 1.1 they stop and it fades. Between 0.6 and 1.1 both can happen, so the same state belongs to either regime, and which one depends on where the rocking has been: the switch depends on the state and on its history.</Prose>

<FeetFigure />

<Prose>Three families of models for the step from one latent state to the next, drawn below. <strong>One linear model</strong>: one matrix (with an offset) for every state. <strong>The switching model</strong>: two or three matrices, and a switch that tends to stay where it is; the regimes are found by hard EM with a sticky Viterbi pass over each trial (the regime sequence is the discrete hidden state of <a href={hmm}>Hidden Markov Models</a>). <strong>The flow network</strong>: the next state is the present one plus a small network of it, two inputs, a layer of tanh units, two outputs; it is a recurrent network of the latent state, fitted by gradient steps on the error of one-bin steps. Every model gets the same latent estimate: smoothing (2 bins) and two factors on training trials, causal smoothing on test trials. Each forecasts 1 s and 3 s ahead from cuts at 2, 4 and 6 s, beside <strong>the last value</strong> and the limit.</Prose>

<FamiliesFigure />

<Prose>Published models of this kind go further. A recurrent switching linear dynamical system lets the switch probabilities depend on “observations or continuous latent states” <Src id="linderman">Linderman et al. 2017</Src>, which is the shape of our sitter’s rule. LFADS reduces spiking to “low-dimensional temporal factors, per-trial initial conditions, and inferred inputs” with a recurrent network <Src id="lfads">Sussillo et al. 2016</Src>. Neither is run here.</Prose>

<CTable />

<CReading />

<H2>{"8. Fixed points of a fitted flow"}</H2>

<Prose>A fitted flow network can be read like a known one. <a href={rates}>Firing-Rate Models and Recurrent Network Dynamics</a> finds fixed points of networks whose equations are written down; here the equations are a fit. A <strong>fixed point</strong> χ* is a state the step leaves where it is, 𝐅(χ*) = χ*. The search used for trained recurrent networks minimises the <strong>speed objective</strong> ½‖𝐅(χ) − χ‖² from many starting states, and reads the local behaviour from the eigenvalues of the step’s Jacobian there: fixed points “along with local linearizations … provide a mechanistic description of how the network implements a computation” (Golub and Sussillo, describing the method of Sussillo and Barak <Src id="golub">Golub and Sussillo 2018</Src>). The drawing shows one final run’s fitted step as arrows (each enlarged 6 times), four descents of the speed objective (dashed), and the fixed point found from 30 starts (ring); we keep only points where the objective is below 10<sup>−10</sup>.</Prose>

<FixedPointFigure weights={lab.weights} points={lab.fixed_points.map(f => f.point)} scale={2.2} />

<FixedReading />

<H2>{"9. What can be identified"}</H2>

<Prose>The state-estimation lesson showed that a fitted state-space model’s coordinates are not unique: for any invertible 𝐓, the state 𝐓χ with step 𝐓𝐀𝐓<sup>−1</sup> and readout 𝐂𝐓<sup>−1</sup> predicts the counts identically (<a href={stateest}>State Estimation and System Identification</a>, its section on what a fit can tell). The drawing shows the consequence: the same path in two coordinate systems, one stretched and rotated. The shapes differ; the shrink and turn per bin, written under each, are the same, because similar matrices share their eigenvalues.</Prose>

<CoordinatesFigure />

<Prose>From that and the sections above, a list of what survives a change of coordinates and what does not [ours]:</Prose>
<ul>
<li><strong>Survives:</strong> eigenvalues, read as shrink and turn per bin, and so half-lives and periods; the number and kind of fixed points, and the eigenvalues of the linearisation at each (the Jacobian changes by similarity under any smooth invertible change of coordinates); forecasts and co-smoothed counts; the response of the counts to a kick.</li>
<li><strong>Does not survive:</strong> the directions of the axes, which axis “is” speed, the plane in which a rotation lies, and the shape of a trajectory on a chosen projection.</li>
<li><strong>Not in the counts at all:</strong> who moves the state. The free and walked chairs give the same averages; only residuals, read with a strong instrument, or a kick separated them here, and both rest on conditions (inputs the same on every trial; noise independent from bin to bin).</li>
</ul>

<Prose>So a latent trajectory is not a uniquely recovered biological state, and a rotation in a projection is not proof of a self-sustained oscillator.</Prose>

<H2>{"10. The answer"}</H2>

<Answer />

<ClosingTable />

<section className="lesson-branch pd-branch">
<p className="pd-branch-head"><strong>Deeper.</strong> Four branches for a second reading: Poisson state-space models, GPFA, time-varying residual dynamics, and how real pipelines differ.</p>

<Prose><strong>A Poisson state-space model.</strong> Our counts are Poisson, yet the state-space model fitted here is Gaussian, applied to √(K + 3/8). A Poisson model with an exponential link, the rule the porch obeys, would be truer to the counts, but its filter is no longer exact: each step needs an approximation of the posterior. The square root steadies the variance at about 1/4 for counts that are not too small and keeps the exact Kalman machinery; the cost is that the readout of a square root is not linear in the state when the rate is an exponential of it, which is one reason the fitted dimension often exceeded the true two.</Prose>

<Prose><strong>GPFA.</strong> Gaussian-process factor analysis gives each factor a smooth time course; the benchmark paper describes it as modelling the neural state “as a low-dimensional collection of Gaussian processes” <Src id="pei">Pei et al. 2021</Src>. It smooths with time but has no rule mapping a present state to the next, so it did not enter the benchmark’s forward prediction; in our terms it belongs with smoothing + factors.</Prose>

<Prose><strong>Time-varying residual dynamics.</strong> Galgali and colleagues fit one linear step per time and condition, because in a real circuit the local dynamics can change along a trajectory; they use subspace identification and instrumental variables because “the structured component of neural population residuals is typically dwarfed by unstructured noise” <Src id="galgali">Galgali et al. 2023</Src>. Our step is the same at every bin because our world is built that way; the pooled estimate above would mix different steps if it were not.</Prose>

<Prose><strong>How real pipelines differ.</strong> Sequential autoencoders such as LFADS infer an initial state and an input per trial, which addresses this page’s question inside one model, at the price of an inferred input that is itself a model output. Kalman decoders for interfaces use the state-space model to forecast and filter behaviour (<a href={multi}>Multi-Dimensional Output Prediction &amp; Closed-Loop Decoding</a> (planned)). Memory models ask which fixed points or slow manifolds hold information (<a href={memory}>Computational Models of Memory</a>). Rhythms in field potentials are measured by spectra rather than latent models (<a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a>); a rotating population trajectory is not the same thing as a rhythm in a field potential.</Prose>
<p className="pd-branch-end">End of the deeper branches.</p>
</section>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with NumPy and SciPy on one processor thread. <code>lds.py</code> is the state-estimation lesson’s file, copied unchanged; the test checks its checksum and the identities of this page. Then the three experiments and the judge:</Prose>
<Program file="test_popdyn.py" />
<Output file="test_popdyn.stdout.txt">{R.test_stdout}</Output>
<Program file="exp_a.py" />
<Program file="exp_b.py" />
<Program file="exp_c.py" />
<Program file="judge.py" />

<RunNotes />

<Output file="judge.stdout.txt (the success lines)">{R.lines.map(l => `${l.id}: ${l.pass ? 'held' : 'FAILED'}  ${l.text}`).join('\n') + `\n\n${passed} of ${R.lines.length} lines held`}</Output>

<Practice />

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Pei and colleagues (2021), <a href="https://arxiv.org/abs/2109.04463">Neural Latents Benchmark ’21</a>. The two scores, five baselines and four data sets, with a clear account of what forward prediction assumes.</li>
<li>Galgali, Sahani and Mante (2023), Residual dynamics resolves recurrent contributions to neural computation, <em>Nature Neuroscience</em> 26:326–338; <a href="https://discovery.ucl.ac.uk/10164395/">the authors’ accepted manuscript</a>. The idea of section 6 with real data and time-varying steps.</li>
<li>Neuromatch Academy, <a href="https://compneuro.neuromatch.io/tutorials/W2D3_LinearSystems/student/W2D3_Tutorial1.html">Linear dynamical systems, tutorial 1</a>. Phase portraits and stream plots of two-dimensional linear systems.</li>
<li>Churchland and colleagues (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3393826/">Neural population dynamics during reaching</a>, and the reply of Lebedev and colleagues (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6908571/">Analysis of neuronal ensemble activity reveals the pitfalls and shortcomings of rotation dynamics</a>: read together with section 5.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Churchland et al. and Lebedev et al. read on 29 December 2026. Only quoted fragments of running text and one table are printed; the table was checked on the rendered page image.</Prose>
<ul>
<li id="ref-pei">Pei, F. and colleagues (2021), <a href="https://arxiv.org/abs/2109.04463">Neural Latents Benchmark ’21: evaluating latent variable models of neural population activity</a>, arXiv 2109.04463. Sections 3.2–3.4 and 4.1, Table 1.</li>
<li id="ref-galgali">Galgali, A. R., Sahani, M. and Mante, V. (2023), Residual dynamics resolves recurrent contributions to neural computation, <em>Nature Neuroscience</em> 26:326–338. Read in the authors’ accepted manuscript at <a href="https://discovery.ucl.ac.uk/10164395/">UCL Discovery</a>: abstract, introduction and the text of Figures 1 and 2.</li>
<li id="ref-michaels">Michaels, J. A., Dann, B. and Scherberger, H. (2016), <a href="https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1005175">Neural population dynamics during reaching are better explained by a dynamical system than representational tuning</a>, <em>PLOS Computational Biology</em> 12:e1005175. The finding that jPCA rotations appeared in both of their models.</li>
<li id="ref-churchland">Churchland, M. M. and colleagues (2012), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3393826/">Neural population dynamics during reaching</a>, <em>Nature</em> 487:51–56 (author manuscript read at PMC). A brief, strong rotational component during non-rhythmic reaching, its amplitude and phase set by the preparatory state; jPCA; the leech-swimming and walking-monkey comparisons; the dynamical-system reading.</li>
<li id="ref-lebedev">Lebedev, M. A. and colleagues (2019), <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6908571/">Analysis of neuronal ensemble activity reveals the pitfalls and shortcomings of rotation dynamics</a>, <em>Scientific Reports</em> 9:18978 (read at PMC). Rotations arise when neurons peak in a sequence that is consistent across conditions, shown on Churchland and colleagues’ data and in simulations.</li>
<li id="ref-linderman">Linderman, S. and colleagues (2017), <a href="https://proceedings.mlr.press/v54/linderman17a.html">Bayesian learning and inference in recurrent switching linear dynamical systems</a>, AISTATS, PMLR 54 (abstract read).</li>
<li id="ref-lfads">Sussillo, D., Jozefowicz, R., Abbott, L. F. and Pandarinath, C. (2016), <a href="https://arxiv.org/abs/1608.06315">LFADS: latent factor analysis via dynamical systems</a>, arXiv 1608.06315 (abstract read).</li>
<li id="ref-golub">Golub, M. D. and Sussillo, D. (2018), <a href="https://joss.theoj.org/papers/10.21105/joss.01003">FixedPointFinder: a Tensorflow toolbox for identifying and characterizing fixed points in recurrent neural networks</a>, <em>Journal of Open Source Software</em> 3:1003. The summary of the fixed-point method.</li>
<li>Not read: Sussillo, D. and Barak, O. (2013), on finding fixed points of trained recurrent networks; the method is described here through Golub and Sussillo, and reading it would have checked our speed objective against the original.</li>
</ul>
</section>

<Readiness />
</div>,
};

/* ------------------------------------------------------------------ result-dependent parts */

function InBrief() {
  const k = '0.01/120';
  const d = A(k).diff;
  return <Prose>In brief [ours]. <strong>A model with dynamics earns its keep in forecasting, much less in smoothing.</strong> At nudges of .01, filling in hidden boards from the others left U = {co(k, 'state_space')} of the flat mean’s error for the state-space model and {co(k, 'smooth_factors')} for smoothing + factors, which has no dynamics; forecasting 1 s ahead, the state-space model left {fc(k, 'state_space')} against {fc(k, 'factor_steps')} for factors with fitted steps, and <strong>the last value left {fc(k, 'last_value')}, worse than the flat mean</strong>. <strong>The trial average for the given push, a plain rival, forecast {fc(k, 'trial_average')}</strong> ({settled(d.fc_ss_minus_trial_average) ? 'clearly behind the state-space model' : 'not settled against the state-space model'}), and adding a state-space model of each trial’s departure from it gave {fc(k, 'average_plus_residual')}{a4Note()}. <strong>A rotating average does not tell who moves the chair:</strong> a free chair and a chair walked by a hand were built to have the same average path, and a state-space model fitted to single trials without inputs reported the free chair’s turning in both (median turn {f3(top(b6, 'walked', 'whole_trial', 1))} rad per bin for the walked chair, whose own dynamics do not turn). <strong>The wobble of single trials does tell:</strong> {BrieflyResidual()} Plain regression of the residuals was pulled towards zero (median shrink {f3(top(b6, 'free', 'plain', 0))} for a chair whose true shrink is .997). On deep rocking, forecasting 3 s ahead, a small flow network beat one linear model ({cU('3s', 'flow')} against {cU('3s', 'linear')}; the 95% interval of the difference, {sgn(Cc['3s_diff'].flow_minus_linear.lo)} to {sgn(Cc['3s_diff'].flow_minus_linear.hi)}, excludes 0) and a switching model did worse {switchNote()} ({cU('3s', 'switching')}); all three stayed far from what the true state allows ({cU('3s', 'limit')}), so the estimate of the state set more of the error than the model family did. {passed} of {R.lines.length} success lines fixed before the final runs held{failedIds.length ? `; ${listWords(failedIds)} failed` : ''}.</Prose>;
}

function BrieflyResidual(cap = false) {
  const nf = passCount(b6, 'free'), nw = passCount(b6, 'walked');
  return `${cap ? 'With' : 'with'} 600 trials, the instrument passed its strength diagnostic in ${nf} and ${nw} of ${b6.runs} runs and read a median shrink of ${f3(passedIv(b6, 'free', 0))} and turn ${f3(passedIv(b6, 'free', 1))} for the free chair against ${f3(passedIv(b6, 'walked', 0))} and ${f3(passedIv(b6, 'walked', 1))} for the walked one (truth .997 and .105, .85 and 0); a kick 2 s later kept a median ${f3(med(b6.free.kick_ratio))} of its first size in the free chair and ${f3(med(b6.walked.kick_ratio))} in the walked${b5Note()}.`;
}

function ATable() {
  const rows = [
    ['co-smoothing: trial average', ...NUDGES.map(k => co(k, 'trial_average'))],
    ['co-smoothing: factors, no smoothing', ...NUDGES.map(k => co(k, 'factors_raw'))],
    ['co-smoothing: smoothing + factors', ...NUDGES.map(k => co(k, 'smooth_factors'))],
    ['co-smoothing: state-space model', ...NUDGES.map(k => co(k, 'state_space'))],
    ['forecast 1 s: last value', ...NUDGES.map(k => fc(k, 'last_value'))],
    ['forecast 1 s: trial average', ...NUDGES.map(k => fc(k, 'trial_average'))],
    ['forecast 1 s: factors with fitted steps', ...NUDGES.map(k => fc(k, 'factor_steps'))],
    ['forecast 1 s: state-space model', ...NUDGES.map(k => fc(k, 'state_space'))],
    ['forecast 1 s: trial average + residual model', ...NUDGES.map(k => fc(k, 'average_plus_residual'))],
    ['forecast 1 s: limit (true state, not ranked)', ...NUDGES.map(k => fc(k, 'limit'))],
  ];
  return <Table caption={`Unexplained share U (1 = the flat mean), medians over ${A('0.01/120').runs} final runs per column; 120 training and 60 test trials [ours]`} headings={['Arm and score', 'U at nudges .003', 'U at nudges .01', 'U at nudges .03']} rows={rows} />;
}

function AReading() {
  const ds = NUDGES.map(k => A(k).diff);
  const k40 = A('0.01/40');
  return <>
    <Prose>Read the table by score. <strong>Co-smoothing</strong>: the state-space model left less than smoothing + factors at every nudge size (paired differences {NUDGES.map((k, i) => `${ci(ds[i].co_ss_minus_smooth_factors)} at ${nudgeName(k)}`).join('; ')}), but the gap is small next to the forecasting gaps; factors without smoothing were far behind. <strong>Forecasting</strong>: the state-space model left less than factors with fitted steps ({NUDGES.map((k, i) => `${ci(ds[i].fc_ss_minus_factor_steps)} at ${nudgeName(k)}`).join('; ')}). The last value was worse than the flat mean at every nudge size: a rocking chair is never where it just was. The trial average, which knows the push and nothing else, was the strongest plain rival; against the state-space model it was {NUDGES.map((k, i) => `${settled(ds[i].fc_ss_minus_trial_average) ? (ds[i].fc_ss_minus_trial_average.mean < 0 ? 'behind' : 'ahead') : 'not settled'} at ${nudgeName(k)} (${ci(ds[i].fc_ss_minus_trial_average)})`).join('; ')}. Adding a residual model to it changed the trial average by {NUDGES.map((k, i) => `${ci(ds[i].fc_avgres_minus_trial_average)} at ${nudgeName(k)}`).join('; ')}, and the combination against the state-space model alone: {NUDGES.map((k, i) => `${ci(ds[i].fc_avgres_minus_ss)} at ${nudgeName(k)}`).join('; ')}.</Prose>
    <Prose>Lines: A1 (state-space below factors with fitted steps at every nudge) {verdict('A1')}; A2 (co-smoothing gap within .03 at nudges .03, and the forecasting gain at least three times the co-smoothing gain) {verdict('A2')}; A3 (last value above the flat mean in every run) {verdict('A3')}; A4 (trial average + residual model below both the trial average and the state-space model at every nudge) {verdict('A4')}; A5 (trial average within .01 of the state-space model at nudges .003) {verdict('A5')}. With only 40 training trials ({k40.runs} runs, fewer by a cut fixed before the runs), at nudges .01: state-space forecast {fc('0.01/40', 'state_space')}, trial average {fc('0.01/40', 'trial_average')}, factors with fitted steps {fc('0.01/40', 'factor_steps')}; co-smoothing {co('0.01/40', 'state_space')} against {co('0.01/40', 'smooth_factors')}. The chosen dimension of the state-space model ranged from {Math.min(...NUDGES.flatMap(k => A(k).dims))} to {Math.max(...NUDGES.flatMap(k => A(k).dims))} (the list went to 8; {NUDGES.reduce((s, k) => s + A(k).dim_at_edge, 0)} runs chose 8), though the true state has two numbers: the square root of an exponential is not a linear readout, and extra dimensions absorb the bend.</Prose>
  </>;
}

function BTable() {
  const rows = ['600/0.03', '200/0.03', '100/0.03', '600/0.01'].filter(k => B(k)).flatMap(k => {
    const g = B(k), [n, s] = k.split('/');
    return ['free', 'walked'].map(wd => [`${wd} chair, ${n} trials, nudges ${s.replace(/^0/, '')}`,
      `${f3(top(g, wd, 'whole_trial', 0))}, ${f3(top(g, wd, 'whole_trial', 1))}`,
      `${f3(top(g, wd, 'plain', 0))}, ${f3(top(g, wd, 'plain', 1))}`,
      `${passCount(g, wd)} of ${g.runs}`,
      passCount(g, wd) ? `${f3(passedIv(g, wd, 0))}, ${f3(passedIv(g, wd, 1))}` : 'not read',
      `${passCount(g, wd, 3)} of ${g.runs}: ${passCount(g, wd, 3) ? `${f3(passedIv(g, wd, 0, 3))}, ${f3(passedIv(g, wd, 1, 3))}` : 'not read'}`,
      `${f3(top(g, wd, 'limit', 0))}, ${f3(top(g, wd, 'limit', 1))}`]);
  });
  return <Table caption="Largest eigenvalue as median shrink and turn per bin; truth: free .997, .105; walked .850, 0 [ours]" headings={['Chair, training trials, nudges', 'Whole-trial model', 'Plain regression', 'Runs passing the diagnostic (2 bins back)', 'Instrument, passing runs (2 bins back)', 'Lag 3: passing, shrink and turn', 'Limit (true residuals)']} rows={rows} />;
}

function BReadingOne() {
  const g = b6;
  return <Prose>In the final runs (600 trials per chair, nudges .03, {g.runs} runs) the rotation score of the averages had a median of {f3(med(g.free.rotation_score))} for the free chair and {f3(med(g.walked.rotation_score))} for the walked chair; it ranged from {rangeOf(g.free.rotation_score)} and {rangeOf(g.walked.rotation_score)}. Line B1, a check by construction that it is at least .85 in both chairs in 19 of 20 runs, {verdict('B1')}{line('B1').pass ? '' : `: in ${g.free.rotation_score.filter(v => v < 0.85).length} of ${g.runs} runs the averages’ change was not mostly a pure turn in the plane of their first two axes (the shrink and the bend of the exponential readout add to it), yet in every run the two chairs agreed with each other to within ${f3(Math.max(...g.free.rotation_score.map((v, i) => Math.abs(v - g.walked.rotation_score[i]))))}, as the statement box requires`}. The genuine result is the next one. A two-dimensional state-space model fitted to whole single trials without inputs, which could have used the trials’ wobble, read a median largest eigenvalue of shrink {f3(top(g, 'free', 'whole_trial', 0))} and turn {f3(top(g, 'free', 'whole_trial', 1))} rad per bin for the free chair, and <strong>shrink {f3(top(g, 'walked', 'whole_trial', 0))} and turn {f3(top(g, 'walked', 'whole_trial', 1))} for the walked chair</strong>, whose own step does not turn at all (line B2 {verdict('B2')}: {line('B2').text.split(': ').pop()}). Fitted without being told about the hand, the model put the hand’s path into its own dynamics.</Prose>;
}

function KickReading() {
  return <Prose>In the free chair the kick’s effect after 2 s was a median {f3(med(b6.free.kick_ratio))} of its size just after the kick (the truth for the hidden state, read from the simulation, {f3(med(b6.free.kick_ratio_true))}); in the walked chair {f3(med(b6.walked.kick_ratio))} (truth {f3(med(b6.walked.kick_ratio_true))}). Line B5 (at least .8 free and at most .1 walked) {verdict('B5')}{line('B5').pass ? '' : ': both bounds were missed, and both through noise in a difference of two averages of 100 trials each; even without noise the free chair’s effect decays to about .87 after 2 s (e^(−2/15), its rate of decay; the .850 above is the hidden effect in the sampled trials), which left little room above .8, and in the walked chair the estimate stays above zero while the hidden effect has gone'}. The plain reading still holds: in every condition the free chair kept several times more of the kick than the walked chair. The kick separates the chairs without any statistics on residuals; it needs an intervention that a recording alone does not give.</Prose>;
}

function BReadingTwo() {
  const g = b6;
  return <Prose>With 600 trials per chair, plain regression read a shrink of {f3(top(g, 'free', 'plain', 0))} for the free chair and {f3(top(g, 'walked', 'plain', 0))} for the walked one: it calls a coasting chair a quickly damped one (line B4, below the instrument in the free chair in at least 19 of 20 runs, {verdict('B4')}). The instrument two bins back passed the diagnostic in {passCount(g, 'free')} and {passCount(g, 'walked')} of {g.runs} runs and, on those, read shrink {f3(passedIv(g, 'free', 0))} and turn {f3(passedIv(g, 'free', 1))} for the free chair, {f3(passedIv(g, 'walked', 0))} and {f3(passedIv(g, 'walked', 1))} for the walked chair; line B3 (at least .97 free and at most .95 walked in 90% of passing runs, median turns at least .08 and at most .03) {verdict('B3')}. So the instrument <strong>separates</strong> the chairs; it is not claimed to recover the walked chair’s .85 exactly, and the limit read from the true residuals ({f3(top(g, 'walked', 'limit', 0))}) and the lag-3 row are printed beside it. The residual state-space model (EM on every board’s residuals) read {f3(top(g, 'free', 'residual_model', 0))} for the free chair and {f3(top(g, 'walked', 'residual_model', 0))} for the walked chair: in the walked chair the residuals are small next to the counting noise, and the fit put them into the noise. With nudges of .03 every run passed the diagnostic even at 100 trials. With nudges of .01 (600 trials, {B('600/0.01').runs} runs) the walked chair’s residuals were too small: {passCount(B('600/0.01'), 'walked')} of {B('600/0.01').runs} runs passed, and the unread estimates had a median shrink of {f3(top(B('600/0.01'), 'walked', 'instrument_k2', 0))}, above 1, which is the weak instrument of the third panel; the diagnostic kept them out. In the walked chair the instrument read high: {f3(passedIv(g, 'walked', 0))} at 600 trials, {f3(passedIv(B('200/0.03'), 'walked', 0))} at 200 and {f3(passedIv(B('100/0.03'), 'walked', 0))} at 100, against .85 and a limit of {f3(top(g, 'walked', 'limit', 0))}; lag 3 read {f3(passedIv(g, 'walked', 0, 3))}, {f3(passedIv(B('200/0.03'), 'walked', 0, 3))} and {f3(passedIv(B('100/0.03'), 'walked', 0, 3))}. Why the walked chair’s estimate sits high was not studied; one candidate is that the exponential readout makes the residuals’ map into the plane change along the path, which the time-invariant estimate ignores.</Prose>;
}

function CTable() {
  const rows = [['last value', cU('1s', 'last_value'), cU('3s', 'last_value')], ['one linear model', cU('1s', 'linear'), cU('3s', 'linear')], ['switching model', cU('1s', 'switching'), cU('3s', 'switching')], ['flow network', cU('1s', 'flow'), cU('3s', 'flow')], ['limit (true state and rule, not ranked)', cU('1s', 'limit'), cU('3s', 'limit')]];
  return <Table caption={`Deep rocking: unexplained share U of forecasts, medians over ${Cc.runs} final runs; 100 training and 50 test trials of 10 s [ours]`} headings={['Model', 'U at 1 s ahead', 'U at 3 s ahead']} rows={rows} />;
}

function CReading() {
  const d1 = Cc['1s_diff'], d3 = Cc['3s_diff'];
  const verdictFlow = settled(d3.flow_minus_linear) ? (d3.flow_minus_linear.mean < 0 ? 'ahead of' : 'behind') : 'not settled against';
  return <Prose>Paired against one linear model, the switching model differed by {ci(d1.switching_minus_linear)} at 1 s and {ci(d3.switching_minus_linear)} at 3 s; the flow network by {ci(d1.flow_minus_linear)} and {ci(d3.flow_minus_linear)}. So at 3 s the flow network was {verdictFlow} one linear model (line C1 {verdict('C1')}). Its search was smaller than planned (sizes 8 and 32 hidden units with 3 starts, not up to 128 with 10, a change fixed before the runs to stay within the time budget). The smaller search can only handicap the flow network{settled(d3.flow_minus_linear) && d3.flow_minus_linear.mean < 0 ? ', so its lead is if anything understated; the 95% interval excludes 0' : ', so a narrow loss of it is not read as a verdict'}. The switching model chose {Cc.switch_choice.filter(c => c[0] === 2).length} times two regimes and {Cc.switch_choice.filter(c => c[0] === 3).length} times three; its stickiness was chosen at the top of its list (.995) in {Cc.switch_choice.filter(c => c[1] === 0.995).length} of {Cc.runs} runs, so a stickier switch might have done better and was not tried; its regimes agreed with the sitter’s feet in a median share of {f3(med(Cc.switch_feet_agreement))} of bins (seen after the final runs, an observation; 0.5 is what an unrelated labelling of two equal regimes would give). Every fitted model left far more than the limit, which knows the true state ({cU('1s', 'limit')} at 1 s; line C2, every fitted model at least five times the limit in every run, {verdict('C2')}): the latent estimate from 40 noisy boards set more of the error here than the family of the step model did.</Prose>;
}

function FixedReading() {
  return <Prose>In {fps.length} of {Cc.runs} runs the search found a fixed point near the middle of the cloud; it was unstable in {unstable} of them (line C3 {verdict('C3')}), with a median shrink of {f4(fpShrink)} per bin (above 1: small rocking grows) and a period of {fpPeriod === null ? '—' : fpPeriod.toFixed(2)} s. That is right for this chair: near upright the sitter always pushes, so rest repels. The true step there, linearised from the simulation’s rule with the feet pushing, has shrink {f4(trueFeet[0])} and period {(2 * Math.PI * 0.05 / trueFeet[1]).toFixed(2)} s (in the true coordinates; both numbers survive a change of coordinates). The fitted point is a property of the fitted flow; it is read together with that flow’s forecasting score above, and its period and growth differ from the true ones.</Prose>;
}

function Answer() {
  const k = '0.01/120';
  return <>
    <Prose>The opening asked whether the creak counts alone can say who moves the chair, and what a model with dynamics buys. In our simulation:</Prose>
    <ol>
    <li><strong>Dynamics buy forecasts.</strong> At nudges .01, forecasting 1 s ahead, the state-space model left U = {fc(k, 'state_space')}, factors with fitted steps {fc(k, 'factor_steps')}, the last value {fc(k, 'last_value')} (worse than the flat mean); in co-smoothing the state-space model left {co(k, 'state_space')} against {co(k, 'smooth_factors')} for smoothing + factors, a much smaller gap. Score a latent model by forecasting to test its dynamics; co-smoothing tests mostly its smoothing.</li>
    <li><strong>The trial average is the plain rival, and a partner.</strong> It forecast {fc(k, 'trial_average')} at nudges .01 and {fc('0.003/120', 'trial_average')} at .003 (state-space {fc('0.003/120', 'state_space')}); with a state-space model of the residuals added, {fc(k, 'average_plus_residual')} and {fc('0.003/120', 'average_plus_residual')}. At nudges .03 the combination was not ahead of the state-space model ({fc('0.03/120', 'average_plus_residual')} against {fc('0.03/120', 'state_space')}; line A4 {verdict('A4')}), and at .003 the trial average alone stayed {f3(R.a['0.003/120'].forecast.trial_average.median - R.a['0.003/120'].forecast.state_space.median)} behind the state-space model, more than the .01 line A5 allowed (A5 {verdict('A5')}).</li>
    <li><strong>A rotating average cannot say who moves the chair.</strong> The averages are equal by construction; a model fitted to single trials without inputs gave the walked chair the free chair’s turn ({f3(top(b6, 'walked', 'whole_trial', 1))} rad per bin).</li>
    <li><strong>Residuals and kicks can, with conditions.</strong> {BrieflyResidual(true)} Plain regression of residuals is fooled the other way.</li>
    <li><strong>Bends and switches:</strong> forecasting deep rocking 3 s ahead, the flow network beat one linear model ({cU('3s', 'flow')} against {cU('3s', 'linear')}; the 95% interval of the difference excludes 0) and the switching model did worse {switchNote()} ({cU('3s', 'switching')}); the limit, {cU('3s', 'limit')}, shows that the state estimate limited all three more than the family did. The fitted flow’s fixed point was unstable, as the true chair’s is near upright, with a different period.</li>
    <li><strong>Report coordinate-free readings:</strong> shrink and turn per bin, fixed points and their linearisations, forecasts, kick responses; not axis directions or projections.</li>
    </ol>
    <Prose>What the engineer does differently: forecast to test dynamics; keep the trial average as rival and partner; never read “internal oscillator” from a rotating average or from a model fitted without inputs; test internal dynamics with residuals and a strong instrument (never plain regression of noisy residuals), or with a kick; read eigenvalues and fixed points with their forecasting score.</Prose>
  </>;
}

function ClosingTable() {
  const k = '0.01/120';
  const rows = [
    ['Forecast 1 s, nudges .01', `${fc(k, 'state_space')} (state-space model)`, `trial average ${fc(k, 'trial_average')}; last value ${fc(k, 'last_value')}; factors with fitted steps ${fc(k, 'factor_steps')}`, `trial average + residual model ${fc(k, 'average_plus_residual')}${a4Note()}`],
    ['Co-smoothing, nudges .01', `${co(k, 'state_space')} (state-space model)`, `smoothing + factors ${co(k, 'smooth_factors')}`, 'a small gap: smoothing does most of it'],
    ['Who moves the chair: averages', 'equal by construction', 'rotation score: the same in both chairs', 'no method that reads only averages can tell'],
    ['Who moves the chair: whole-trial model', `walked chair read as turning ${f3(top(b6, 'walked', 'whole_trial', 1))} rad per bin`, 'plain regression of residuals: biased towards 0', 'fooled without inputs'],
    ['Who moves the chair: residuals, 600 trials', `instrument on passing runs: free ${f3(passedIv(b6, 'free', 0))}, walked ${f3(passedIv(b6, 'walked', 0))}`, `plain regression: free ${f3(top(b6, 'free', 'plain', 0))}`, `separates the chairs on runs passing the diagnostic (${passCount(b6, 'free')} and ${passCount(b6, 'walked')} of ${b6.runs})`],
    ['Who moves the chair: kick', `kept after 2 s: free ${f3(med(b6.free.kick_ratio))}, walked ${f3(med(b6.walked.kick_ratio))}`, 'needs no model', `needs an intervention${b5Note()}`],
    ['Deep rocking, 3 s', `flow network ${cU('3s', 'flow')}, switching ${cU('3s', 'switching')} ${switchNote()}`, `one linear model ${cU('3s', 'linear')}; last value ${cU('3s', 'last_value')}`, `limit ${cU('3s', 'limit')}: the estimate limits every family`],
  ];
  return <Table caption="What held where (medians, unexplained share U unless stated) [ours]" headings={['Question and setting', 'Method of this page', 'Simple rivals', 'Reading']} rows={rows} />;
}

function RunNotes() {
  return <>
    <Prose>The success lines were fixed before the final seeds 2501 to 2520 were opened (experiment A’s 40-trial world and the side row at nudges .01 used seeds 2501 to 2510). Four settings were changed before any final run, after program checks on pilot seeds: the list of state-space dimensions was widened from 2–6 to 2–8, because a pilot run chose 6; EM was capped at 100 rounds with a tolerance of 10<sup>−5</sup>; the flow network’s search was cut from sizes up to 128 with 10 starts to sizes 8 and 32 with 3 starts; and the kick test used 200 trials instead of 60. <code>judge.py</code> prints every table of this page and judges the lines; <a href={files + 'judge.stdout.txt'}>judge.stdout.txt</a> is the whole printout and the <a href={files + 'README.md'}>README</a> lists every file.</Prose>
    <Prose><strong>The processor budget was passed.</strong> The saved final runs report {R.cpu_minutes} minutes of processor time, but the work took about 113 minutes against an agreed cap of 68. When the runs were moved into batched jobs, stopping the first job runner left two of its loops running unseen; they queued the same runs a second time, so 94 runs were computed twice (deterministic by seed and code; the second result replaced the first, and the two were not compared), and seeds 2504 to 2510 of the 40-trial world ran after the budget guard had marked them “not run, budget”. All {Object.values(R.a).reduce((n, w) => n + w.runs, 0) + Object.values(R.b).reduce((n, g) => n + g.runs, 0) + Cc.runs} saved runs are used.</Prose>
  </>;
}

function Practice() {
  return <section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1, 2, 6, 7 and 8 need paper; tasks 3 and 5 need judgement; task 4 needs the programs above.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Read a fitted step"}</H3>
<Prose>A state-space model fitted to a population in bins of 20 ms has a pair of eigenvalues with shrink .95 per bin and turn .31 rad per bin. What are the half-life and the period of that component, in milliseconds?</Prose>
<details><summary>Hint</summary><Prose>Use the statement box of section 3 with Δt = 20 ms.</Prose></details>
<details><summary>Solution</summary><Prose>Half-life = 20 ms × ln 2 / (−ln 0.95) = 20 × 0.6931 / 0.05129 ≈ 270 ms. Period = 2π × 20 ms / 0.31 ≈ 405 ms. The component turns about once every 0.4 s and loses half its size in a little under 0.3 s, so it makes well under one turn before it has mostly faded.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Does this state turn?"}</H3>
<Prose>A fitted step matrix is 𝐀 = [[0.9, −0.3], [0.2, 0.95]]. Does the state turn? Give its shrink and turn per bin.</Prose>
<details><summary>Hint</summary><Prose>For a 2 × 2 matrix the eigenvalues are tr/2 ± √(tr²/4 − det). Complex eigenvalues turn.</Prose></details>
<details><summary>Solution</summary><Prose>Trace 1.85, determinant 0.855 + 0.06 = 0.915. tr²/4 − det = 0.855625 − 0.915 = −0.059375 &lt; 0, so the eigenvalues are complex: 0.925 ± 0.2437i. Shrink = √0.915 ≈ 0.957 per bin, turn = atan2(0.2437, 0.925) ≈ 0.258 rad per bin. It turns.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A rotation claim"}</H3>
<Prose>A paper reports that jPCA explains 90% of the change of the condition-averaged trajectories of a motor-cortex population, and concludes that the circuit is an oscillator. Using only what this page taught, list analyses that could test the claim, and say what each would show for the free and the walked chair.</Prose>
<details><summary>Hint</summary><Prose>Which analyses use something other than the averages?</Prose></details>
<details><summary>Solution</summary><Prose>(a) The averages themselves cannot test it: for the two chairs they are equal, so any score of them agrees. (b) Residual dynamics with an instrument, after checking the strength diagnostic: the free chair’s residual step turns with a shrink near 1; the walked chair’s shrinks quickly and does not turn. Plain regression is not enough: it flattens both. (c) A kick (stimulation) during the movement: in the free chair the effect persists and turns; in the walked chair it fades. (d) Forecasting single trials from their past, with and without the trial average as a partner, says how predictable the trajectory is, not who drives it. (e) Whatever the result, report coordinate-free readings, not the plane of the rotation.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Run the instrument yourself"}</H3>
<Prose>With <code>popdyn.py</code>, simulate the free chair with seed 777: 400 trials, nudges .03, no push spread (<code>jitter=0.0</code>), the boards from <code>make_boards</code> with the same generator. Project square-rooted counts on the plane of the smoothed averages, form residuals from bin 11 on, and report the instrument’s shrink and turn and the strength diagnostic for lags 2 and 3.</Prose>
<details><summary>Hint</summary><Prose>Follow <code>exp_b.py</code>: <code>averaged_plane</code>, then <code>Z = (Y - mu) @ V</code>, residuals against <code>trial_average(Z, cond)</code>, then <code>step_instrument</code>, <code>eig_list</code> and <code>instrument_strength</code> (our run used <code>np.random.default_rng(1)</code> for the bootstrap).</Prose></details>
<details><summary>Solution</summary><Prose>We ran it (seed 777, bootstrap generator seeded with 1). Lag 2: shrink 0.995 and turn 0.106 rad per bin, strength 25.7. Lag 3: shrink 0.993 and turn 0.103, strength 25.3. Both are far above the threshold of 3, so both are read, and both are close to the free chair’s 0.997 and 0.105. Plain regression on the same residuals gave a shrink of 0.623 and no turn: the counting noise flattened it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Two goals, two scores"}</H3>
<Prose>An invented implant team wants (a) a model that forecasts a population 150 ms ahead for cursor control, and (b) a model that shows “the circuit’s dynamics”. For each, which score and which split of the data would you use, and which rival must stand beside it?</Prose>
<details><summary>Hint</summary><Prose>Section 4 for the scores; section 5 for what a good forecast does not show.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Forecasting: predict all channels 150 ms ahead from the past only, on later sessions or held-out trials, with the last value and the trial average (if trials repeat) as rivals, and the average-plus-residual combination tried. (b) A good forecast does not establish internal dynamics: inputs that repeat on every trial are forecastable too. Use residual dynamics with an instrument and its strength diagnostic, on held-out trials, or a perturbation; report shrink and turn per bin and fixed points, not axes; and keep in mind that an input that reacts to the state cannot be separated from the circuit’s own dynamics within the measured population.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. Derive the flattening, then smooth"}</H3>
<Prose>(a) Derive the scalar flattening factor stated in section 6: with 𝐲̃<sub>t</sub> = χ̃<sub>t</sub> + 𝐞<sub>t</sub>, χ̃<sub>t+1</sub> = 𝐀χ̃<sub>t</sub> + 𝐰<sub>t</sub>, stationary χ̃ and white 𝐞, find the limit of the least-squares slope. (b) Suppose the counts were smoothed with a 3-bin box before the residuals were formed. What happens to the instrument two bins back, and which lag repairs it?</Prose>
<details><summary>Hint</summary><Prose>(a) Write the slope as Cov(𝐲̃<sub>t+1</sub>, 𝐲̃<sub>t</sub>)/Var(𝐲̃<sub>t</sub>). (b) After a 3-bin box, the noise at bins t and s shares raw noise when |t − s| ≤ 2.</Prose></details>
<details><summary>Solution</summary><Prose>(a) Cov(𝐲̃<sub>t+1</sub>, 𝐲̃<sub>t</sub>) = Cov(𝐀χ̃<sub>t</sub> + 𝐰<sub>t</sub> + 𝐞<sub>t+1</sub>, χ̃<sub>t</sub> + 𝐞<sub>t</sub>) = 𝐀 Var(χ̃), and Var(𝐲̃<sub>t</sub>) = Var(χ̃) + Var(𝐞), so the slope tends to 𝐀 Var(χ̃)/(Var(χ̃) + Var(𝐞)). (b) With a 3-bin box, the smoothed noise at t is correlated with that at t − 1 and t − 2. The instrument two bins back then shares noise with 𝐲̃<sub>t</sub> (lag 2 ≤ 2), so Cov(𝐲̃<sub>t</sub>, 𝐲̃<sub>t−2</sub>) contains a noise term and the estimate is biased again. The instrument must be at least 3 bins back, so that it shares no raw noise with either 𝐲̃<sub>t</sub> or 𝐲̃<sub>t+1</sub>; the simplest repair is not to smooth before this step.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"7. A hand that corrects"}</H3>
<Prose>The carer’s hand now also corrects the chair whenever it strays from the path: the hand adds −0.1 times the residual each bin, on top of walking the average path. The chair itself is the free chair. What would residual dynamics show, and why does that not mean the chair itself pulls back?</Prose>
<details><summary>Hint</summary><Prose>Write the residual step with the correction included.</Prose></details>
<details><summary>Solution</summary><Prose>The residual now obeys χ̃<sub>t+1</sub> = (𝐀 − 0.1 I) χ̃<sub>t</sub> + 𝐰<sub>t</sub>: residual dynamics read 𝐀 − 0.1 I, a faster-shrinking step, though the chair’s own 𝐀 is unchanged. An input that reacts to the state is, inside the measured variables, indistinguishable from the system’s own dynamics; the condition of section 6 (inputs the same on every trial) fails. Galgali and colleagues say residual dynamics reflect the “combined effects of the recurrent dynamics implemented locally in the measured area and in upstream areas providing inputs to it”. To separate them one would need to record the hand, or block it.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"8. Change the coordinates"}</H3>
<Prose>A fitted step is 𝐀 = [[0.9, 0], [0, 0.5]]. Take 𝐓 = [[1, 0], [1, 2]]. Compute 𝐓𝐀𝐓<sup>−1</sup> and its eigenvalues. Then say which of these four statements about the population survive the change: (i) “one component halves in about one bin”; (ii) “the first axis is the slow one”; (iii) “the two axes do not interact”; (iv) “the slow component’s half-life is about 6.6 bins”.</Prose>
<details><summary>Hint</summary><Prose>𝐓<sup>−1</sup> = [[1, 0], [−0.5, 0.5]].</Prose></details>
<details><summary>Solution</summary><Prose>𝐓𝐀 = [[0.9, 0], [0.9, 1.0]], and 𝐓𝐀𝐓<sup>−1</sup> = [[0.9, 0], [0.9 − 0.5, 0.5]] = [[0.9, 0], [0.4, 0.5]]. Its eigenvalues are 0.9 and 0.5, as before. (i) survives: an eigenvalue of 0.5 halves in one bin. (iv) survives: ln 2/(−ln 0.9) ≈ 6.6 bins. (ii) and (iii) do not: they describe axes. In the new coordinates the axes interact (the off-diagonal 0.4), and the slow direction, the eigenvector of 0.9, is (1, 1), the diagonal between the two axes; the first axis now mixes the slow and fast components, and the eigenvector of 0.5 is the second axis.</Prose></details>
</div>
</section>;
}

function Readiness() {
  const k = '0.01/120';
  return <section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write a state-space model with an input and read its eigenvalues as shrink and turn per bin, half-life and period; tell co-smoothing from forecasting and say which tests dynamics; use the trial average as a rival and a partner; explain why condition averages and a model fitted without inputs cannot say who moves a population; read residual dynamics with an instrument after checking its strength, and know why plain regression is flattened; describe a kick test; compare one linear model, a switching model and a flow network, and find and read a fitted flow’s fixed point; and list which readings survive a change of coordinates. In our simulation the state-space model forecast 1 s ahead with U = {fc(k, 'state_space')} against the trial average’s {fc(k, 'trial_average')}, the last value’s {fc(k, 'last_value')} and {fc(k, 'average_plus_residual')} for the two together{a4Note()}; the model fitted without inputs gave the walked chair a turn of {f3(top(b6, 'walked', 'whole_trial', 1))} rad per bin; and a kick kept {f3(med(b6.free.kick_ratio))} of its size after 2 s in the free chair against {f3(med(b6.walked.kick_ratio))} in the walked{b5Note()}. Lines {listWords(failedIds)} failed.</Prose>
<Prose>In one line: forecast to test dynamics, keep the trial average beside every model, and do not say a population moves itself until its residuals, read with a strong instrument, or a kick say so.</Prose>
<Prose>Lessons that continue from here: <a href={multi}>Multi-Dimensional Output Prediction &amp; Closed-Loop Decoding</a> (planned) for Kalman decoders; <a href={decoding}>Movement, Speech &amp; Sensory-State Decoding</a> (planned); <a href={memory}>Computational Models of Memory (Working, Episodic, Semantic)</a> for fixed points that hold information. Before this: <a href={stateest}>State Estimation and System Identification for Neural Dynamics</a>, <a href={manifolds}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a>, <a href={rates}>Firing-Rate Models and Recurrent Network Dynamics</a> and <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a>.</Prose>
</section>;
}
