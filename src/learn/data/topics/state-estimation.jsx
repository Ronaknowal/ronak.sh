import { Prose, H2, H3 } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { ChainFigure, ConditionFigure, DeviceFigure, DriftFigure, FitFigure, GapFigure, LayoutFigure, LoopFigure, ObserveFigure, PrecisionFigure, PredictCorrectFigure, PunchbagFigure, ReadoutFigure, RivalsFigure, SmootherCaseFigure, SmootherFigure, StepFigure, SurpriseFigure, TissueFigure } from '../../components/lesson-labs/state-estimation-reading-flow/SestFigures.jsx';
import { LagLab, TransformLab, TrustLab } from '../../components/lesson-labs/state-estimation-reading-flow/SestLabs.jsx';
import { DimsFigure, LagCurveFigure, ObserveBars, PresentFigure } from '../../components/lesson-labs/state-estimation-reading-flow/SestPlots.jsx';
import { fixed, Table } from '../../components/lesson-labs/state-estimation-reading-flow/SestShared.jsx';
import { results } from '../state-estimation-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/state-estimation/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Stdout = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="text" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A source named at its claim, linked to its entry in the technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const systems = topic('signals-and-systems-for-neuroengineering'), bayes = topic('bayesian-inference-conjugate-priors'), hmm = topic('hidden-markov-models-hmm'),
  trains = topic('spike-trains-local-field-potentials-neural-population-activity'), coding = topic('neural-population-coding-tuning-curves'),
  states = topic('internally-generated-states-neural-correlates-of-behavior'), manifolds = topic('dimensionality-reduction-manifold-analysis-for-neural-data'),
  pca = topic('pca-dimensionality-reduction'), gmm = topic('gaussian-mixture-models-gmm-em-algorithm'), eig = topic('eigenvalues-eigenvectors'),
  odes = topic('ordinary-differential-equations-linear-systems'), tsv = topic('time-series-validation-forecasting-baselines'),
  rv = topic('random-variables-expectation-covariance'), mle = topic('maximum-likelihood-map-estimation'),
  rates = topic('firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors'), dynamics = topic('neural-population-dynamics-latent-state-models'),
  multi = topic('multi-dimensional-output-prediction-closed-loop-decoding'), closed = topic('closed-loop-brain-computer-interfaces'),
  spectral = topic('spectral-and-time-frequency-analysis-of-neural-signals'), opening = topic('neural-engineering-from-biological-questions-to-engineered-systems');

/* Every simulated number is read from the results module (make_results.py, from the final runs) and
 * rounded once, here. */
const R = results, W = R.worked, LAB = R.lab;
const cell = (period, noise, train, count = 'told') => R.A[`${period}/${noise.toFixed(1)}/${train}/${count}`];
const md = (c, arm, key = 'present') => c.arms[arm][key].median;
const f2 = v => fixed(v, 2), f3 = v => fixed(v, 3), f4 = v => fixed(v, 4);
const rng3 = s => `${f3(s.lo)} to ${f3(s.hi)}`;
const pct = v => `${Math.round(100 * v)}%`;
const sgn = (v, k = 3) => `${v >= 0 ? '+' : '−'}${fixed(Math.abs(v), k)}`;
// enough digits that no end of the interval prints as zero
const places = t => { let k = 3; while (k < 6 && t.some(v => Math.abs(v) < 0.5 * 10 ** -k)) k += 1; return k; };
const ival = t => { const k = places(t); return `${sgn(t[0], k)} (95% t interval ${sgn(t[1], k)} to ${sgn(t[2], k)})`; };
const settled = t => (t[1] > 0 || t[2] < 0 ? 'clear of zero' : 'not clear of zero');
const line = id => R.lines.find(l => l.id === id);
const held = id => (line(id).passed ? 'held' : 'failed');
const nHeld = R.lines.filter(l => l.passed).length;

const T10 = cell(10, 2.0, 1000, 'chosen'), S1 = cell('None', 2.0, 1000, 'chosen');
const t10 = cell(10, 2.0, 1000), t40 = cell(40, 2.0, 1000), s1 = cell('None', 2.0, 1000);
const t10_300 = cell(10, 2.0, 300), t10_3000 = cell(10, 2.0, 3000), t40_3000 = cell(40, 2.0, 3000), s_3000 = cell('None', 2.0, 3000), s_300 = cell('None', 2.0, 300);
const n10 = cell(10, 4.0, 1000), nS = cell('None', 4.0, 1000);
const nWorlds = T10.worlds.length, n3000 = t10_3000.worlds.length;
const cuts = k => R.B[k]['true model'].map(x => x.cut), share5 = k => R.B[k]['true model'].map(x => x.share['5']), share8 = k => R.B[k]['true model'].map(x => x.share['8']);
const lo = a => Math.min(...a), hi = a => Math.max(...a);
const nB = R.B['10/2.0']['true model'].length;
const Cw = Object.entries(R.C);
const eR = k => R.E[k].map(r => r.filtered_second), eS = k => R.E[k].map(r => r.smoothed_second);
const Fr = k => R.F[k];
const nisTest = k => Fr(k).map(r => r.nis_2000_3000), nisDrift = k => Fr(k).map(r => r.nis_3000_4000), lag1 = k => Fr(k).map(r => r.lag1);
const tk = W.punchbag.ticks;
const ll = W.local_level;
const chosenCounts = T10.chosen.count, chosenS = S1.chosen.count;
const countText = arr => { const c = {}; arr.forEach(v => { c[v] = (c[v] || 0) + 1; }); const e = Object.entries(c); return e.length === 1 ? `${e[0][0]} in all ${arr.length} worlds` : `${e.map(([k, v]) => `${k} in ${v}`).join(', ')} of ${arr.length} worlds`; };
const windows = c => countText(c.chosen.window);
const lab = LAB.lag;
const surprise = LAB.surprise;
const dBest = Object.values(R.D).filter(v => v.eps === 1.0).map(v => v.best);
const tickPC = { ...tk[1], reading_mean: tk[1].readings_pooled.mean, reading_sd: tk[1].readings_pooled.sd };
const ARMS = ['training mean', 'last reading', 'smoother on each neuron', 'pooling then smoothing', 'autoregression on each neuron', 'window regression', 'two-step fit', 'fitted model', 'true model (limit)'];
const rowA = (c, arm) => [arm, f3(md(c, arm, 'U')), c.arms[arm].present ? f3(md(c, arm)) : '—'];

const lessonDefinition = {
  title: 'State Estimation and System Identification for Neural Dynamics',
  readTime: '~60 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="sest-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Signals and Systems for Neuroengineering (a linear filter, causal against forward-backward), Bayesian Inference & Conjugate Priors (section 7: combining a prior and a reading by precision), Eigenvalues & Eigenvectors, and Random Variables, Expectation & Covariance (covariance matrices). Dimensionality Reduction & Manifold Analysis for Neural Data helps for principal axes and held-out choices; Gaussian Mixture Models & EM for EM itself.">Estimate a hidden neural state from noisy readings bin by bin with the Kalman filter, improve it afterwards with the smoother, fit the model’s rules from the recording, and learn what such a fit can and cannot tell you.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 5, 7 and 9 and the answer at the end. Sections 6, 8 and 10 widen the picture. Every number is marked by where it comes from: <strong>[source: …]</strong> read in a text, with its conditions, and named there with a link to the technical references; <strong>[choice]</strong> a number this page picks; <strong>[ours]</strong> our own arithmetic or simulation. No recording is used anywhere: every trace on this page is a drawing or a simulation, and nothing here is a claim about a real device or patient.</Prose>

<Prose>An array in motor cortex records 30 neurons. In each 20 ms bin, each neuron’s activity is noisy, yet the neurons rise and fall together, as if a few hidden numbers drove them all, and those numbers move smoothly, even turning in a regular cycle during a rhythmic movement. Two people want the hidden numbers. A device engineer needs them <em>now</em>, bin by bin, to move a cursor or time a stimulus. An analyst wants the best estimate <em>afterwards</em>, using the whole recording. Both must decide, in every bin, how much to trust the new readings against what the recent past predicts; and both need the rules of the hidden motion, which nobody gave them and which must be fitted from the recording itself. <strong>When does a model of the hidden motion beat simply smoothing the readings, what does looking at later readings buy, and how much of a fitted model can be believed?</strong></Prose>

<Prose>The short answer, which the page earns. The Kalman filter is a running weighted average whose weights are computed, not chosen. Against plain rivals in our simulated worlds [ours]: where the hidden state turns once every 10 bins, the fitted model’s estimate of the noise-free activity left a median {f3(md(T10, 'fitted model'))} of the signal variance as error, <strong>pooling the neurons and smoothing</strong> {f3(md(T10, 'pooling then smoothing'))}, and <strong>a smoother on each neuron alone</strong> {f3(md(t10, 'smoother on each neuron'))}, no better than the training mean. Where the hidden state only drifts, <strong>pooling then smoothing was level with the model</strong> within the margin of ±0.010 fixed beforehand (difference {ival(S1.fitted_minus_pooling_present)}: the model ahead by a small amount, an interval that does not contain 0): the dynamics bought almost nothing there. Predicting the next bin, a <strong>window regression</strong> on the last bins of all neurons came within a median {f3(t10_3000.window_minus_fitted_U.median)} of the model with 3,000 training bins and fell {f3(t10_300.window_minus_fitted_U.median)} behind with 300. Waiting 5 bins (100 ms) got at least {pct(lo([...share5('10/2.0'), ...share5('40/2.0'), ...share5('None/2.0')]))} of everything the full smoother adds at noise SD 2. A fit recovers the turn and the fading of the hidden motion, never its coordinates; and a model checks itself on new data by the size <em>and</em> the whiteness of its surprises, because the size alone missed a model with too few hidden components. The whiteness check has a limit too: it fell short for a model fitted without a turn in {lag1('no turn/clean').filter(v => v <= 0.05).length} of {lag1('no turn/clean').length} worlds, so the line we fixed for it (F2) failed.</Prose>

<H2>{"1. A hidden state and its readings"}</H2>

<Prose>Two pictures fix what is hidden and what is measured. First the tissue: two hidden numbers, drawn as dials, feed every neuron; a probe whose three shanks stand between the cells, their recording sites level with the cell bodies, records the neurons; each bin gives one column of readings.</Prose>

<TissueFigure />

<Prose>Look at what the drawing separates. The dials at the top are the <strong>hidden state</strong> χ<sub>t</sub>, here N<sub>χ</sub> = 2 numbers per bin; no electrode touches them. The columns at the bottom are the <strong>readings</strong> 𝐲<sub>t</sub>, N = 30 numbers per bin of width Δt = 20 ms [choice]. Every neuron reads a mixture of both hidden numbers and adds noise of its own, which is why one neuron alone is a poor guide. <a href={trains}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> built the bins; <a href={manifolds}>Dimensionality Reduction &amp; Manifold Analysis for Neural Data</a> showed that such a population lies near a few dimensions; <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a> treated hidden states as causes. Here the hidden state <em>moves</em>, and an estimate at one bin should use the bins before it.</Prose>

<Prose>Where do the readings go, and when is an estimate needed? The next drawing follows them. The array sits on the arm area of motor cortex, the amber strip just in front of the central sulcus; its cable runs to a computer whose decoder moves the cursor on the screen towards the target, bin by bin. The row of bins underneath says which readings each kind of estimate may use. The <strong>filter</strong> (amber bracket) gives the estimate for bin t at bin t, from the readings up to t: that is all a cursor can wait for. A <strong>fixed lag</strong> of 3 (dashed) commits to bin t at t + 3, three bins (60 ms) late. The <strong>smoother</strong> of an analysis (blue) waits for the end and uses every bin, later ones included. The engineer and the analyst of the opening differ exactly in which bracket they may use.</Prose>

<DeviceFigure />

<Prose>An everyday scene keeps the ideas in view. Across the street from a café, a punchbag hangs inside a boxing gym’s window.</Prose>

<PunchbagFigure />

<Prose>From your table you glimpse, through the clear stripes, how far the bag has swung out across the window: its <strong>angle</strong>, blurred by the frosting. You never see its <strong>speed</strong>. Each tick (a quarter of a second [choice]) the angle turns into speed and the speed back into angle, as a swinging thing does, and the swing loses a little height; boxers hit it now and then by amounts nobody announces, the <strong>pushes</strong>. Behind the pillar you see nothing. Your friend, through a more frosted part, sees it more blurred. The car of <a href={systems}>Signals and Systems for Neuroengineering</a> showed the bounce after one bump, watched in full (an impulse response); the punchbag is hidden and glimpsed, and the question is how to estimate where it is. In tissue: the bag is the population’s hidden state, a tick a bin, a glimpse one neuron’s reading, the blur that neuron’s noise, the pushes input the model does not see. All the bag’s numbers are invented.</Prose>

<H2>{"2. The model: one rule for the motion, one for the readings"}</H2>

<Prose>To use the past we need a rule for how the hidden state moves and a rule for how the readings depend on it. The chain below is the whole model: hidden states in a row along time, each producing the readings of its bin.</Prose>

<ChainFigure />

<Prose>Read it top row first. Each hidden state χ<sub>t</sub> comes from the one before through the <strong>step matrix</strong> 𝐀, plus a push 𝐰<sub>t</sub>. Each reading vector comes from the hidden state of its own bin through the <strong>readout matrix</strong> 𝐂, plus noise 𝐯<sub>t</sub>. Nothing else connects them: given χ<sub>t</sub>, the readings of bin t tell nothing more about anything. In symbols (bold letters on this page are matrices and vectors of this model only):</Prose>

<Equation>{"\\begin{gathered}\\boldsymbol{\\chi}_t=\\mathbf A\\,\\boldsymbol{\\chi}_{t-1}+\\mathbf w_t,\\quad \\mathbf w_t\\sim\\mathcal N(\\mathbf 0,\\mathbf Q);\\\\ \\mathbf y_t=\\mathbf C\\,\\boldsymbol{\\chi}_t+\\mathbf d+\\mathbf v_t,\\quad \\mathbf v_t\\sim\\mathcal N(\\mathbf 0,\\mathbf R)\\end{gathered}"}</Equation>

<Prose>𝐐 is the spread of the pushes, 𝐝 each neuron’s offset and 𝐑 the spread of each neuron’s own noise (diagonal: neurons’ noises are independent). This is the <strong>linear-Gaussian state-space model</strong>, also called a linear dynamical system. The chain at the bottom of the drawing is the one of <a href={hmm}>Hidden Markov Models</a>: same arrows, but there the hidden state is one of a few labels and the rules are tables. The words carry over: <em>filtered</em> means using readings up to now, <em>smoothed</em> means using all of them.</Prose>

<Prose>What does 𝐀 do? Draw the hidden state as a point in a plane, the <strong>state plane</strong>, angle across and speed up.</Prose>

<StepFigure />

<Prose>One step of 𝐀 turns the point by 36° and keeps 0.97 of its distance from the centre [choice]; ten steps make one turn, and the point spirals in. Without pushes it would come to rest; the pushes keep throwing it out, and the grey cloud is where it ends up spending its time, the hidden state’s own spread 𝚺<sub>∞</sub>, the solution of 𝚺 = 𝐀𝚺𝐀<sup>T</sup> + 𝐐. In the lower panel, the <strong>slow world</strong>: 𝐀 only shrinks (0.99 per bin) and there is no turn, so the next state is the present one, a little smaller, plus a push. These two worlds will decide when a model of the motion is worth having.</Prose>

<Prose>And 𝐂: each neuron weighs the two hidden components, adds its offset, and then its noise.</Prose>

<ReadoutFigure />

<Prose>In the simulations of this page, 30 neurons have weights drawn at random (standard normal), offsets with SD 0.5 and reading noise SD 2 for every neuron [choice]; the pushes are scaled so each hidden component has variance 1. With noise SD 2, one neuron’s reading is mostly noise: its signal has variance about 2 against 4 of noise.</Prose>

<H2>{"3. One step of the filter: predict, then correct"}</H2>

<Prose>Start with one hidden number and one reading, the case of <a href={bayes}>Bayesian Inference &amp; Conjugate Priors</a>, section 7. The prediction says “about {W.one_step.m_pred}, with spread (variance) {W.one_step.P_pred}”; the reading says “{W.one_step.y}, with spread {W.one_step.var_v}”.</Prose>

<PrecisionFigure w={W.one_step} />

<Prose>The corrected estimate lies between them, nearer the sharper one, and is narrower than either [ours, worked.py]. The share of the gap it moves is the <strong>gain</strong>, here written with bold 1 × 1 quantities: predicted spread 𝐏<sup>−</sup>, reading spread σ<sub>v</sub><sup>2</sup>:</Prose>

<Equation>{`\\begin{gathered}\\mathbf K=\\frac{\\mathbf P^-}{\\mathbf P^-+\\sigma_v^2}=\\frac{${W.one_step.P_pred}}{${W.one_step.P_pred}+${W.one_step.var_v}}=${f4(W.one_step.K)},\\\\ \\hat\\chi=${W.one_step.m_pred}+${f4(W.one_step.K)}\\,(${W.one_step.y}-${W.one_step.m_pred})=${f4(W.one_step.m)},\\\\ \\mathbf P=\\Big(\\tfrac1{\\mathbf P^-}+\\tfrac1{\\sigma_v^2}\\Big)^{-1}=${f4(W.one_step.P)}\\end{gathered}`}</Equation>

<Prose>Precisions (one over spread) add; the estimate is the precision-weighted average. The Kalman filter repeats this in every bin, with two additions: between bins the estimate is carried forward by the model of the motion, and with many hidden numbers and many readings, the spreads become covariance matrices. In the state plane, one bin of the punchbag with both readers looks like this:</Prose>

<PredictCorrectFigure tick={tickPC} />

<Prose>Follow the drawing. The dashed ellipse is the belief carried forward from the last tick: the old estimate turned by 𝐀, its uncertainty turned too and grown by 𝐐. The grey band is what the two readings say: only about the angle, nothing about speed, and with your sharper reading weighing four times your friend’s (spreads 0.25 and 1), together the same as one reading at {f2(tickPC.reading_mean)} with SD {f2(tickPC.reading_sd)}. The filled ellipse is the corrected belief. It is narrower across, as expected; it has also moved <em>up or down</em>, in speed, which nobody read. The reason is visible in the dashed ellipse’s tilt: in the prediction, angle and speed rose together, so a bag further out than predicted is also one swinging back more slowly (speed above zero means outwards), and a reading about the angle corrects the speed too. Here the readings were below the predicted angle, so the speed estimate moved down: the bag is taken to be swinging back faster. In numbers: the predicted angle was {f3(tk[1].predicted[0])}, the readings {tk[1].readings[0]} and {tk[1].readings[1]}; the gain for your reading was {f3(tk[1].gain[0][0])} on the angle and {f3(tk[1].gain[1][0])} on the speed, and the corrected estimate is angle {f3(tk[1].corrected[0])}, speed {f3(tk[1].corrected[1])}, down from a predicted {f3(tk[1].predicted[1])} [ours, worked.py]. Both gains are positive: that is the upward tilt.</Prose>

<Prose>In general, with the predicted mean χ̂<sub>t|t−1</sub> and covariance 𝐏<sub>t|t−1</sub>:</Prose>

<Equation>{"\\begin{aligned}\\text{predict:}\\quad &\\hat{\\boldsymbol\\chi}_{t|t-1}=\\mathbf A\\hat{\\boldsymbol\\chi}_{t-1|t-1},\\\\ &\\mathbf P_{t|t-1}=\\mathbf A\\mathbf P_{t-1|t-1}\\mathbf A^{\\mathsf T}+\\mathbf Q\\\\ \\text{surprise:}\\quad &\\mathbf e_t=\\mathbf y_t-\\mathbf C\\hat{\\boldsymbol\\chi}_{t|t-1}-\\mathbf d,\\\\ &\\mathbf S_t=\\mathbf C\\mathbf P_{t|t-1}\\mathbf C^{\\mathsf T}+\\mathbf R\\\\ \\text{gain:}\\quad &\\mathbf K_t=\\mathbf P_{t|t-1}\\mathbf C^{\\mathsf T}\\mathbf S_t^{-1}\\\\ \\text{update:}\\quad &\\hat{\\boldsymbol\\chi}_{t|t}=\\hat{\\boldsymbol\\chi}_{t|t-1}+\\mathbf K_t\\mathbf e_t,\\\\ &\\mathbf P_{t|t}=\\mathbf P_{t|t-1}-\\mathbf K_t\\mathbf S_t\\mathbf K_t^{\\mathsf T}\\end{aligned}"}</Equation>

<Prose>These are the Kalman filter’s equations as Särkkä’s textbook states them (Theorem 4.2, written there with H for 𝐂) <Src id="sarkka">Särkkä 2013</Src>. The derivation below uses two facts from <a href={rv}>Random Variables, Expectation &amp; Covariance</a> (conditions throughout: a linear readout and Gaussian noises independent of the state and of each other). The <strong>surprise</strong> 𝐞<sub>t</sub> (the “innovation”) is what the reading says that the prediction did not; 𝐒<sub>t</sub> is how large it ought to be.</Prose>

<Prose><strong>Predict.</strong> If the corrected belief at t − 1 has mean χ̂ and covariance 𝐏, then 𝐀χ<sub>t−1</sub> + 𝐰<sub>t</sub> has mean 𝐀χ̂, and by the linear-map rule Cov(𝐌𝐳 + 𝐛) = 𝐌Cov(𝐳)𝐌<sup>T</sup>, plus the covariance of an independent push, Var(𝐀χ<sub>t−1</sub> + 𝐰<sub>t</sub>) = 𝐀𝐏𝐀<sup>T</sup> + 𝐐. That is the predict line.</Prose>

<Prose><strong>Correct.</strong> Write χ̂<sup>−</sup> and 𝐏<sup>−</sup> for the predicted mean and covariance. The reading 𝐲<sub>t</sub> = 𝐂χ<sub>t</sub> + 𝐝 + 𝐯<sub>t</sub> is a linear map of the pair (χ<sub>t</sub>, 𝐯<sub>t</sub>), so χ<sub>t</sub> and 𝐲<sub>t</sub> are jointly Gaussian, and the same rule gives every mean and covariance of the pair: Cov(χ<sub>t</sub>, 𝐲<sub>t</sub>) = 𝐏<sup>−</sup>𝐂<sup>T</sup> and Var(𝐲<sub>t</sub>) = 𝐂𝐏<sup>−</sup>𝐂<sup>T</sup> + 𝐑 = 𝐒.</Prose>

<Equation>{"\\begin{pmatrix}\\boldsymbol\\chi_t\\\\ \\mathbf y_t\\end{pmatrix}\\sim\\mathcal N\\!\\left(\\begin{pmatrix}\\hat{\\boldsymbol\\chi}^-\\\\ \\mathbf C\\hat{\\boldsymbol\\chi}^-+\\mathbf d\\end{pmatrix},\\;\\begin{pmatrix}\\mathbf P^- & \\mathbf P^-\\mathbf C^{\\mathsf T}\\\\ \\mathbf C\\mathbf P^- & \\mathbf S\\end{pmatrix}\\right)"}</Equation>

<Prose>For one hidden number and one reading, the best straight-line prediction of the number from the reading has slope Cov/Var. With vectors the slope becomes the matrix Cov(χ<sub>t</sub>, 𝐲<sub>t</sub>)Var(𝐲<sub>t</sub>)<sup>−1</sup>, and for a jointly Gaussian pair the mean given the reading lies exactly on that line, while the leftover covariance is what the line does not explain:</Prose>

<Equation>{"\\begin{gathered}\\mathbb E[\\boldsymbol\\chi_t\\mid\\mathbf y_t]=\\hat{\\boldsymbol\\chi}^-+\\underbrace{\\mathbf P^-\\mathbf C^{\\mathsf T}\\mathbf S^{-1}}_{\\mathbf K}\\,(\\mathbf y_t-\\mathbf C\\hat{\\boldsymbol\\chi}^--\\mathbf d),\\\\ \\operatorname{Var}[\\boldsymbol\\chi_t\\mid\\mathbf y_t]=\\mathbf P^--\\mathbf P^-\\mathbf C^{\\mathsf T}\\mathbf S^{-1}\\mathbf C\\mathbf P^-=\\mathbf P^--\\mathbf K\\mathbf S\\mathbf K^{\\mathsf T}\\end{gathered}"}</Equation>

<Prose>These are the gain and update lines. The drawing shows the scalar case of section 3’s first numbers: the joint law of the reading and the hidden number, sliced at the value read.</Prose>

<ConditionFigure w={W.one_step} />

<Prose>The slice’s centre sits on the line of slope Cov/Var = {W.one_step.P_pred}/({W.one_step.P_pred} + {W.one_step.var_v}), and its width does not depend on where the slice falls, a property of Gaussians. With one hidden number read once (𝐂 = 1, 𝐝 = 0, 𝐑 = σ<sub>v</sub><sup>2</sup>), 𝐒 = 𝐏<sup>−</sup> + σ<sub>v</sub><sup>2</sup> and 𝐊 = 𝐏<sup>−</sup>/(𝐏<sup>−</sup> + σ<sub>v</sub><sup>2</sup>), the gain at the start of this section; the corrected spread 𝐏<sup>−</sup> − (𝐏<sup>−</sup>)<sup>2</sup>/(𝐏<sup>−</sup> + σ<sub>v</sub><sup>2</sup>) = 𝐏<sup>−</sup>σ<sub>v</sub><sup>2</sup>/(𝐏<sup>−</sup> + σ<sub>v</sub><sup>2</sup>) is the same as adding precisions. As an algorithm, the filter is a loop that keeps two things from bin to bin:</Prose>

<LoopFigure />

<Prose>The reading and the model’s matrices are given; the rest is computed. Our implementation is plain NumPy. With 30 readings and 2 hidden components, inverting the 30 × 30 matrix 𝐒 every bin is wasteful, so <code>kalman_filter</code> uses an equivalent form that inverts only 2 × 2 matrices (the Woodbury identity, possible because 𝐑 is diagonal), and checks itself against the plain form above: the two agree to 6 × 10<sup>−16</sup> in the means [ours, test_lds.py]. A reading given as NaN is treated as missing: that bin has no update.</Prose>

<Program file="lds.py" />

<Prose>The worked numbers of this section, and of sections 4 and 8, come from one short program:</Prose>
<Program file="worked.py" />
<Stdout file="worked.stdout.txt" />

<Prose>In tick 2 the bag was behind the pillar: no update, and the uncertainty of the angle grew (SD {f3(tk[2].corrected_sd[0])} against {f3(tk[1].corrected_sd[0])}). A negative speed here means swinging back towards the middle.</Prose>

<H2>{"4. When to trust a new reading"}</H2>

<Prose>The gain answers the question a decoder asks in every bin. Follow it over a longer run of the bag with one reader, the bag hidden behind the pillar for twelve ticks:</Prose>

<GapFigure />

<Prose>The gain on the angle starts high, because the filter begins unsure, and within a few ticks settles at a constant value: the <strong>settled gain</strong>. Behind the pillar it is zero, the estimate coasts along the predicted swing and the band widens; when the bag reappears, the first glimpse gets a large gain again. Notice that the estimate keeps swinging behind the pillar: the model knows the bag turns. Try the two quantities that decide the gain: how hard the bag is pushed, and how blurred the glimpses are. How large is the settled gain at each setting, and how does the estimate follow the glimpses?</Prose>

<TrustLab />

<Prose>Small pushes and heavy blur: the gain falls low, the estimate leans on the prediction and smooths the glimpses into a gentle swing that can lag a sudden push. Large pushes and a sharp view: the gain nears 1 and the estimate follows each glimpse. Nothing in between is a guess: the gain is computed from 𝐐 and 𝐑.</Prose>

<Prose>One case is worth knowing by heart, because it names the simplest rival. Take one hidden number that drifts with no rule (a random walk, 𝐀 = 1), read once in each bin (𝐂 = 1), with push variance σ<sub>w</sub><sup>2</sup> and reading variance σ<sub>v</sub><sup>2</sup>: the <strong>local-level model</strong>. The loop collapses:</Prose>

<SmootherCaseFigure ll={ll} />

<Prose>The settled predicted spread solves 𝐏<sup>−</sup> = 𝐏<sup>−</sup>σ<sub>v</sub><sup>2</sup>/(𝐏<sup>−</sup> + σ<sub>v</sub><sup>2</sup>) + σ<sub>w</sub><sup>2</sup>, that is (𝐏<sup>−</sup>)<sup>2</sup> − σ<sub>w</sub><sup>2</sup>𝐏<sup>−</sup> − σ<sub>w</sub><sup>2</sup>σ<sub>v</sub><sup>2</sup> = 0, and the update becomes χ̂<sub>t</sub> = (1 − 𝐊)χ̂<sub>t−1</sub> + 𝐊y<sub>t</sub>: an <strong>exponential smoother</strong> whose one weight is the settled gain, a function of σ<sub>w</sub><sup>2</sup>/σ<sub>v</sub><sup>2</sup> alone. With σ<sub>w</sub><sup>2</sup> = {ll.var_w} and σ<sub>v</sub><sup>2</sup> = {ll.var_v}, 𝐏<sup>−</sup> = {f4(ll.P_settled)} and 𝐊 = {f4(ll.K_settled)}; run on a simulated drift, the smoother with that weight matched the filter to {fixed(ll.smoother_vs_filter_after_50 * 1e15, 1)} × 10<sup>−15</sup> from bin 50 on [ours, worked.py]. The equivalence is exact for this model only (a random walk, one reading, the gain settled): the hand rule “smooth each neuron with a tuned weight” is the filter’s simplest case, and the filter is what replaces it when the hidden state moves by a rule, when many neurons read it, when bins are missing and when the noise changes. Whether those additions are worth anything on neural data is the next question.</Prose>

<H2>{"5. Does the model beat the plain rivals?"}</H2>

<Prose>The ways to predict the next bin’s readings, from no fitting at all to the fitted model, each drawn as the part of the recent past it reads:</Prose>

<RivalsFigure />

<Prose>The <strong>training mean</strong> and the <strong>last reading</strong> fit nothing (the last reading is the no-model rival). The <strong>smoother on each neuron</strong> is the hand rule: one weight, tuned. <strong>Pooling then smoothing</strong> projects the 30 readings onto principal axes of the training stretch (as in <a href={pca}>PCA &amp; Dimensionality Reduction</a>), smooths the axis values with one tuned weight and maps them back: pooling without any model of the motion. The <strong>autoregression on each neuron</strong> predicts each neuron from its own last two bins: dynamics without pooling. The <strong>window regression</strong> fits ridge weights from the last L bins of all 30 neurons to the next bin: a fixed linear filter learned from data, the rival the first neural Kalman decoders were compared with <Src id="wu">Wu et al. 2002</Src>. The <strong>two-step fit</strong> and the <strong>fitted model</strong> are state-space models fitted from the readings alone (section 7). Every setting is tuned on the last quarter of the training stretch, the same freedom for every method:</Prose>

<LayoutFigure />

<Prose>Each simulated world is one run of 5,000 bins. The scored stretch, bins 3,000 to 4,999, is the same for every training length; the training stretch is the 300, 1,000 or 3,000 bins just before it. Two scores, never mixed. <strong>U</strong> is the error of predicting every neuron’s next reading, as a share of the training mean’s error, against the next reading: available to an engineer. The <strong>present-estimate error</strong> is the error of the estimate of each neuron’s noise-free activity at the current bin, from readings up to that bin, as a share of the signal’s variance: it reads the simulation’s truth, so it is a check, not something an engineer could compute. The co-smoothing check below is the engineer’s counterpart. In the two main settings, every method with a count (the fitted model’s number of hidden components, the number of axes of pooling and of the two-step fit) chose it from 1 to 4 on the last quarter of the training stretch.</Prose>

<PresentFigure cells={[{ title: 'turn every 10 bins, 1,000 bins', cell: T10 }, { title: 'slow world, 1,000 bins', cell: S1 }]} arms={['pooling then smoothing', 'two-step fit', 'fitted model', 'true model (limit)']} />

<Prose>Where the hidden state turns once every 10 bins, the fitted model left a median {f3(md(T10, 'fitted model'))} of the signal variance as error and pooling then smoothing {f3(md(T10, 'pooling then smoothing'))}; the model was ahead in {T10.fitted_below_pooling} of {nWorlds} worlds and its error was a median {f2(T10.fitted_over_pooling_present.median)} times pooling’s (line A1: {held('A1')}) [ours]. In the slow world the two were level within the margin fixed beforehand: fitted minus pooling {ival(S1.fitted_minus_pooling_present)}, so the model’s lead is small but real: its 95% interval is {settled(S1.fitted_minus_pooling_present)} (we call an interval <em>clear of zero</em> when it does not contain 0), {pct(-S1.fitted_minus_pooling_present[0] / md(S1, 'pooling then smoothing'))} of pooling’s error (line A2 asked for an interval inside ±0.010: {held('A2')}; at 3,000 training bins, {n3000} worlds, {ival(s_3000.fitted_minus_pooling_present)}). The count chosen on the training stretch was {countText(chosenCounts)} with a turn and {countText(chosenS)} without; pooling’s number of axes was {countText(T10.chosen.pooled_axes)} and {countText(S1.chosen.pooled_axes)} respectively. With the count told instead (2, the truth), the numbers barely move: {f3(md(t10, 'fitted model'))} against {f3(md(t10, 'pooling then smoothing'))} with a turn, {f3(md(s1, 'fitted model'))} against {f3(md(s1, 'pooling then smoothing'))} without.</Prose>

<Prose>Why does pooling lose only when the state turns? Its smoother must average over several bins to beat the noise, and over those bins a turning state has moved: in the turning world pooling’s best weight was {countText(T10.chosen.pooled_weight)}, and a weight of 1 means no smoothing at all, and it kept the noise. The model predicts the turn and can average along it. In the slow world nothing moves much between bins, and averaging the recent past is all there is to do; the model, fitted, does the same thing. The full table for the two settings with the count told, U first:</Prose>

<Table caption="Medians over the worlds, count told (2), 1,000 training bins, noise SD 2: next-bin share U and present-estimate error. True model: a limit." headings={['method', 'U, turn every 10 bins', 'present-estimate error, turn every 10 bins', 'U, slow world', 'present-estimate error, slow world']} rows={ARMS.map(a => [a, f3(md(t10, a, 'U')), t10.arms[a].present ? f3(md(t10, a)) : '—', f3(md(s1, a, 'U')), s1.arms[a].present ? f3(md(s1, a)) : '—'])} />

<Prose>Three things to read here. First, U’s differences are small: the next bin carries its own reading noise and a push nobody can predict, so even the true model reaches only {f3(md(t10, 'true model (limit)', 'U'))} and {f3(md(s1, 'true model (limit)', 'U'))}. Second, the last reading is worse than the training mean ({f3(md(t10, 'last reading', 'U'))}): one noisy bin is a poor forecast. Third, the smoother on each neuron, tuned, chose a weight of {countText(t10.chosen.smoother)} with a turn every 10 bins, and a weight of 0 means the training mean: even the smallest positive weight tried, 0.005, did no better on the tuning stretch, so it could not beat the training mean, and its present-estimate error was {f3(md(t10, 'smoother on each neuron'))} (line A4: {held('A4')}). In the slow world it reached {f3(md(s1, 'smoother on each neuron'))}: a smoother needs many neurons pooled before it can compete.</Prose>

<Prose>The window regression is the honest rival of the next-bin forecast. Its median gap to the fitted model in U, by training length, with a turn every 10 bins: {f3(t10_300.window_minus_fitted_U.median)} at 300 bins, {f3(t10.window_minus_fitted_U.median)} at 1,000 and {f3(t10_3000.window_minus_fitted_U.median)} at 3,000 ({n3000} worlds at 3,000 bins, to keep within the processor budget); with a turn every 40 bins {f3(cell(40, 2.0, 300).window_minus_fitted_U.median)}, {f3(t40.window_minus_fitted_U.median)} and {f3(t40_3000.window_minus_fitted_U.median)}; in the slow world {f3(s_300.window_minus_fitted_U.median)}, {f3(s1.window_minus_fitted_U.median)} and {f3(s_3000.window_minus_fitted_U.median)} (line A3: {held('A3')}). The reason is a derivation, not a guess: with a constant gain, the filter’s prediction is a weighted sum of past readings with weights that shrink geometrically, which is exactly what a window regression can learn given enough data.</Prose>

<div className="sest-statement">
<Prose><strong>The settled filter is a fixed linear filter.</strong> With a constant gain 𝐊<sub>∞</sub>, χ̂<sub>t|t</sub> = (𝐈 − 𝐊<sub>∞</sub>𝐂)𝐀χ̂<sub>t−1|t−1</sub> + 𝐊<sub>∞</sub>(𝐲<sub>t</sub> − 𝐝), so χ̂<sub>t|t</sub> = Σ<sub>j≥0</sub> [(𝐈 − 𝐊<sub>∞</sub>𝐂)𝐀]<sup>j</sup>𝐊<sub>∞</sub>(𝐲<sub>t−j</sub> − 𝐝). Conditions: the gain has settled (constant model, no missing readings), and the eigenvalues of (𝐈 − 𝐊<sub>∞</sub>𝐂)𝐀 lie inside the unit circle, so the weights die out [ours, derived].</Prose>
</div>

<Prose>What the model has over the window is size. It carries 𝐀 (4 numbers), 𝐐 (3, symmetric), 𝐂 (60), 𝐝 (30) and 𝐑 (30), 127 in all, of which 123 are identifiable (section 8). The window regression carries 30 × 30 weights per bin of window plus 30 intercepts: {R.worked.counts.window['4']} at a window of 4 bins, the window it chose in {t10.chosen.window.filter(v => v === 4).length} of {t10.worlds.length} turning worlds at 1,000 bins (chosen windows: {windows(t10)}). About 120 numbers against thousands is why the model needs less training; it also does what no window can: carry on through gaps, state its uncertainty and check it (section 9). At a lower signal, noise SD 4, the model’s present-estimate error was {f3(md(n10, 'fitted model'))} against pooling’s {f3(md(n10, 'pooling then smoothing'))} with a turn and {f3(md(nS, 'fitted model'))} against {f3(md(nS, 'pooling then smoothing'))} in the slow world (count told).</Prose>

<Prose>The engineer’s check of the present estimate: hide ten neurons in the scored stretch and predict their readings at each bin from the other twenty up to that bin (“co-smoothing”, the Neural Latents Benchmark’s name for predicting held-out neurons from held-in ones <Src id="pei">Pei et al. 2021</Src>). As a share of the training mean’s error, with a turn every 10 bins: fitted model {f3(T10.cosmoothing['fitted model'].median)}, pooling then smoothing {f3(T10.cosmoothing['pooling then smoothing'].median)}, window regression {f3(T10.cosmoothing['window regression'].median)}, true model {f3(T10.cosmoothing['true model (limit)'].median)}; in the slow world {f3(S1.cosmoothing['fitted model'].median)}, {f3(S1.cosmoothing['pooling then smoothing'].median)}, {f3(S1.cosmoothing['window regression'].median)} and {f3(S1.cosmoothing['true model (limit)'].median)}. The floor is the held-out neurons’ own noise, so the differences are smaller than in the simulation-only score, with the same verdict: the model ahead of pooling with a turn, level with it without.</Prose>

<Prose>The program of all experiments, with the rivals written out:</Prose>
<Program file="finals.py" />

<H2>{"6. Using later readings: the smoother and the lag"}</H2>

<Prose>Everything so far used only the past, as a device must. An analyst has the whole recording, and a reading at t + 1 says something about t: the bag’s position a tick later constrains where it was. The smoother runs the filter forward, then a second pass backward:</Prose>

<SmootherFigure />

<Prose>The backward pass corrects each filtered estimate by how much the next bin’s smoothed estimate differs from what was predicted for it (Särkkä’s Theorem 8.2, the Rauch–Tung–Striebel smoother, also called the Kalman smoother <Src id="sarkka">Särkkä 2013</Src>):</Prose>

<Equation>{"\\begin{gathered}\\mathbf G_t=\\mathbf P_{t|t}\\mathbf A^{\\mathsf T}\\mathbf P_{t+1|t}^{-1},\\\\ \\hat{\\boldsymbol\\chi}_{t|T}=\\hat{\\boldsymbol\\chi}_{t|t}+\\mathbf G_t\\big(\\hat{\\boldsymbol\\chi}_{t+1|T}-\\hat{\\boldsymbol\\chi}_{t+1|t}\\big),\\\\ \\mathbf P_{t|T}=\\mathbf P_{t|t}+\\mathbf G_t\\big(\\mathbf P_{t+1|T}-\\mathbf P_{t+1|t}\\big)\\mathbf G_t^{\\mathsf T}\\end{gathered}"}</Equation>

<Prose>A device cannot wait for the end of the recording, but it can wait a few bins: a <strong>fixed lag</strong> commits to bin t only at t + lag, using the same backward pass over the last few bins. How much does waiting buy? Slide the wait for one neuron of one simulated world (turn every 10 bins, noise SD 2, true model):</Prose>

<LagLab lab={lab} />

<Prose>Over the whole scored stretch, waiting cut the error from {f4(lab.error['0'])} (the filter) to {f4(lab.error['5'])} at 5 bins and {f4(lab.error.all)} with the full smoother [ours, lab_data.py]. Over {nB} worlds (to keep within the processor budget), the full smoother cut the present-estimate error by {pct(lo(cuts('10/2.0')))} to {pct(hi(cuts('10/2.0')))} with a turn every 10 bins (line B1: {held('B1')}), and by {pct(lo(cuts('None/2.0')))} to {pct(hi(cuts('None/2.0')))} in the slow world. How much of that a short wait gets:</Prose>

<LagCurveFigure B={R.B} />

<Prose>At noise SD 2, waiting 5 bins got {pct(lo([...share5('10/2.0'), ...share5('40/2.0'), ...share5('None/2.0')]))} to {pct(hi([...share5('10/2.0'), ...share5('40/2.0'), ...share5('None/2.0')]))} of the full smoother’s cut in every world and setting (line B2: {held('B2')}); at noise SD 4 a lower gain means the filter averages over longer stretches, and 5 bins got {pct(lo([...share5('10/4.0'), ...share5('None/4.0')]))} to {pct(hi([...share5('10/4.0'), ...share5('None/4.0')]))}, 8 bins {pct(lo([...share8('10/4.0'), ...share8('None/4.0')]))} to {pct(hi([...share8('10/4.0'), ...share8('None/4.0')]))}. So the engineer’s choice is not “filter or smoother” but a lag the task can afford: 100 ms at these bins buys nearly everything here. The other way round matters as much: a smoothed trajectory uses readings the brain had not yet produced at that moment. A smoothed latent state shown in an analysis is not what a real-time interface could have had, and an apparent lead of the latent state over behaviour can be made by the smoother itself (the same point as forward-backward filtering in <a href={systems}>Signals and Systems for Neuroengineering</a>, section 6).</Prose>

<H2>{"7. Fitting the unknowns: system identification"}</H2>

<Prose>Filter and smoother both assumed 𝐀, 𝐂, 𝐐 and 𝐑 known. Finding them from data is <strong>system identification</strong>, and the drawing shows its cases on invented traces, one row each. In the first, the hidden state is measured during training (amber, a hand’s position), so 𝐀 is the slope of the state against its last value, the scatter drawn with its fitted blue line, and 𝐂 is fitted the same way, each reading against the state. In the second, the state is never measured and the first principal axis of the readings (dashed amber) stands in for it; its scatter is noisier, and noise on the horizontal axis flattens the fitted slope: compare the two blue lines. In the third, EM, the smoother gives a path with a band of uncertainty, the regressions are refitted on that path, and the two steps repeat.</Prose>

<FitFigure />

<Prose>When the hidden state is measured during training, fitting is two regressions. The first neural Kalman decoders took hand position, velocity and acceleration as the state, measured during a cursor task while about 40 neurons in the arm area of primary motor cortex were measured, and learned the models “via least squares”; the Kalman decoder was more accurate than a fixed linear filter on the same data (higher correlation, lower mean-squared error) <Src id="wu">Wu et al. 2002</Src>. That case, the first row of the drawing, belongs to the decoding lessons. Here the hidden state is <em>never</em> measured. The <strong>two-step fit</strong> (second row) lets principal axes of the readings stand in for it, then regresses each axis value on the last. <strong>EM</strong> (third row) (expectation-maximization, taught in general in <a href={gmm}>Gaussian Mixture Models &amp; EM</a>) does better: its E-step runs the smoother to get the expected hidden path and its uncertainty; its M-step does the two regressions on that path, with the uncertainty included:</Prose>

<Equation>{"\\begin{gathered}\\mathbf A=\\Big(\\sum_t\\mathbb E[\\boldsymbol\\chi_t\\boldsymbol\\chi_{t-1}^{\\mathsf T}]\\Big)\\Big(\\sum_t\\mathbb E[\\boldsymbol\\chi_{t-1}\\boldsymbol\\chi_{t-1}^{\\mathsf T}]\\Big)^{-1},\\\\ [\\mathbf C\\;\\mathbf d]=\\Big(\\sum_t\\mathbf y_t\\,\\mathbb E[\\boldsymbol\\chi_t;1]^{\\mathsf T}\\Big)\\Big(\\sum_t\\mathbb E\\big[[\\boldsymbol\\chi_t;1][\\boldsymbol\\chi_t;1]^{\\mathsf T}\\big]\\Big)^{-1}\\end{gathered}"}</Equation>

<Prose>and 𝐐, 𝐑 are the leftover spreads (Särkkä, Theorem 12.5 and Algorithm 12.5 <Src id="sarkka">Särkkä 2013</Src>; <Src id="ghahramani">Ghahramani and Hinton 1996</Src>). The likelihood never falls from one round to the next; our <code>em</code> starts from the two-step fit and is tested for exactly that [ours, test_lds.py]. In the main table EM beat the two-step fit on the present-estimate error in every cell, by a median {f3(md(t10, 'two-step fit') - md(t10, 'fitted model'))} with a turn and {f3(md(s1, 'two-step fit') - md(s1, 'fitted model'))} without: principal axes treat each bin alone, while EM’s hidden path uses the bins around it.</Prose>

<Prose>How many hidden components? The training likelihood can only rise as components are added, so it cannot choose; held-out bins can. In a world with the turning pair plus a third, slow component read at full strength, we fitted 1 to 4 components on 2,000 bins and scored the next 2,000:</Prose>

<DimsFigure D={R.D} />

<Prose>The held-out likelihood was highest at {countText(dBest)} (line D1 asked for 3 in at least 7 of 8: {held('D1')}). The same test with the third component read at a tenth of the strength, where the data might not decide, was planned and not run, to keep within the processor budget. In section 5 the same choice, made on the training stretch’s last quarter, picked {countText(chosenCounts)}, where the truth was 2.</Prose>

<H2>{"8. What a fit can and cannot tell"}</H2>

<Prose>The fit returns numbers. Which of them mean anything? Take any invertible matrix 𝐓 and describe the hidden state in new coordinates χ′ = 𝐓χ. Then</Prose>

<Equation>{"\\begin{gathered}\\boldsymbol\\chi'_t=(\\mathbf T\\mathbf A\\mathbf T^{-1})\\,\\boldsymbol\\chi'_{t-1}+\\mathbf T\\mathbf w_t,\\\\ \\mathbf y_t=(\\mathbf C\\mathbf T^{-1})\\,\\boldsymbol\\chi'_t+\\mathbf d+\\mathbf v_t\\end{gathered}"}</Equation>

<Prose>so the parameters (𝐓𝐀𝐓<sup>−1</sup>, 𝐓𝐐𝐓<sup>T</sup>, 𝐂𝐓<sup>−1</sup>, 𝐝, 𝐑) produce exactly the same readings, in distribution [ours, derived; conditions: Gaussian noise, no measured input]. No amount of data can choose between them. Roweis and Ghahramani point out the same degeneracy in their review of linear Gaussian models, and use it: any structure in 𝐐 can be moved into 𝐀 and 𝐂, so 𝐐 = 𝐈 may be assumed without loss of generality, while 𝐑 cannot be restricted in the same way, because the readings are observed <Src id="roweis">Roweis and Ghahramani 1999</Src>. What survives every 𝐓: the eigenvalues of 𝐀 (similar matrices share them, <a href={eig}>Eigenvalues &amp; Eigenvectors</a>), the readings’ covariance at every lag, 𝐂𝐀<sup>j</sup>𝚺<sub>∞</sub>𝐂<sup>T</sup> (plus 𝐑 at lag 0), and the likelihood. That is why the model has 127 numbers but only 123 identifiable: the 4 entries of 𝐓 are free. Turn and stretch the coordinates yourself. Does anything the readings can see change?</Prose>

<TransformLab />

<Prose>The hidden path tilts and stretches, the readout arrow turns with it, and the entries of the step matrix change; the readings and the eigenvalues do not. An eigenvalue of modulus 0.97 and angle 0.6283 rad means: the state fades to 0.97 of its size per bin, a half-life of ln 2 / −ln 0.97 = 22.8 bins, and turns by 2π/10, a period of 10 bins, 200 ms at 20 ms bins [choice] (for the link to a continuous-time system, <a href={odes}>Ordinary Differential Equations &amp; Linear Systems</a>). In the simulations, ten EM fits from random starts on one recording (and six on a second recording, to keep within the processor budget):</Prose>

<Table caption="EM from random starts on one simulated recording each (turn every 10 bins, 1,000 training bins). Spreads are largest minus smallest over the starts." headings={['world', 'starts', 'log-likelihood per bin, spread', 'eigenvalue modulus', 'eigenvalue angle (rad)', 'largest spread of an entry of the step matrix', 'step matrix after aligning to the truth, largest error']} rows={Cw.map(([w, v]) => [w, String(v.starts), v.ll_spread.toExponential(1), `${f4(v.mod[0])} to ${f4(v.mod[1])}`, `${f4(v.ang[0])} to ${f4(v.ang[1])}`, f2(v.entry_spread), f3(v.aligned_err)])} />

<Prose>Every start reached the same likelihood, with step matrices whose entries differed by up to {f2(hi(Cw.map(([, v]) => v.entry_spread)))}, and the same eigenvalues (line C1: {held('C1')}; the truth: modulus 0.97, angle 0.6283). Aligned to the true coordinates, which only a simulation knows, each fitted matrix is the true one to within {f3(hi(Cw.map(([, v]) => v.aligned_err)))}. So: report eigenvalues, predictions and likelihoods; never the entries of a fitted 𝐀 or 𝐂 as if they named something. A smooth fitted trajectory is not evidence of a uniquely identified mechanism either: an LDS fitted to any smooth data returns smooth latents, and whether they reflect the circuit’s own dynamics or its inputs is the question of <a href={dynamics}>Neural Population Dynamics &amp; Latent-State Models</a>, which starts from the model fitted here.</Prose>

<Prose>A second limit is harsher: a part of the hidden state that no reading reaches cannot be estimated at all. Suppose every neuron read only the angle:</Prose>

<ObserveFigure />

<Prose>With a turn, the speed reaches the readings a bin later, through the turn. Without one, it never does. The test is a rank: the hidden state can be recovered from noise-free readings over N<sub>χ</sub> bins exactly when the stacked matrix [𝐂; 𝐂𝐀; …; 𝐂𝐀<sup>N<sub>χ</sub>−1</sup>] has rank N<sub>χ</sub> (<strong>observability</strong>) [ours, derived]. For readers of the angle only, [𝐂; 𝐂𝐀] has rank 2 with a turn every 10 or every 40 bins and rank 1 with no turn [ours, worked.py]. With noise, rank is not the whole story:</Prose>

<ObserveBars E={R.E} />

<Prose>The filter recovered the never-read component to within {f2(lo(eR('10')))} to {f2(hi(eR('10')))} of its variance with a turn every 10 bins, {f2(lo(eR('40')))} to {f2(hi(eR('40')))} with a turn every 40 bins (same rank, slower turn, so the readings carry it more weakly through the same noise), and not at all without a turn ({f2(lo(eR('None')))} to {f2(hi(eR('None')))}, the error of guessing its average) (line E1: {held('E1')}). The smoother did better where there was something to recover ({f2(lo(eS('10')))} to {f2(hi(eS('10')))} with a turn every 10 bins). In the punchbag, the swing towards and away from you is such a part: it never shows, and nothing fitted from your glimpses describes it.</Prose>

<H2>{"9. Checking the model on new data: surprises"}</H2>

<Prose>A fit can be right in everything it claims and still be wrong for tomorrow’s recording. The model offers its own check. If it is right, the surprises 𝐞<sub>t</sub> are independent from bin to bin, with covariance 𝐒<sub>t</sub>; then the <strong>normalised surprise</strong> 𝐞<sub>t</sub><sup>T</sup>𝐒<sub>t</sub><sup>−1</sup>𝐞<sub>t</sub> has a chi-squared distribution with N degrees of freedom: mean 30, SD √60 = 7.7 for 30 neurons [ours, derived; conditions: the model and its parameters right]. We test it on held-out bins with the window re-frosted at bin 3,000: a third of the neurons lose half their weights and shift their offsets, as an electrode drifting would do. The drawing shows what that means in tissue. Before, each shank’s recording site sits level with its cell’s body, and the bars underneath, each site’s weight on its cell, are equal. After, the third shank has slid up a few tens of micrometres: its site now faces the start of the apical dendrite, and the same cell reaches it through half the weight (salmon). Nothing about the hidden state changed; only 𝐂 did.</Prose>

<DriftFigure />

<Prose>Here is the normalised surprise of the fitted model on those held-out bins:</Prose>

<SurpriseFigure trace={surprise} />

<Prose>Before the drift the windowed mean sits near 30 ({f2(surprise.mean_2000_3000)} over bins 2,000–2,999 in this world); after it, {f2(surprise.mean_3000_4000)}. Over {Fr('fitted model (2)/drift').length} worlds, the drift raised the mean from {f2(lo(nisTest('fitted model (2)/clean')))}–{f2(hi(nisTest('fitted model (2)/clean')))} to {f2(lo(nisDrift('fitted model (2)/drift')))}–{f2(hi(nisDrift('fitted model (2)/drift')))} (line F1: {held('F1')}). But size alone is not enough. A model with too few hidden components (1) had a mean of {f2(lo(nisTest('too few (1)/clean')))} to {f2(hi(nisTest('too few (1)/clean')))} on clean held-out bins, near 30 too: fitting tunes the noise 𝐑 until the size fits. What exposed it was the surprises’ correlation from one bin to the next: {f3(lo(lag1('too few (1)/clean')))} to {f3(hi(lag1('too few (1)/clean')))} for too few components and {f3(lo(lag1('no turn/clean')))} to {f3(hi(lag1('no turn/clean')))} for a model fitted without a turn, against {f3(lo(lag1('fitted model (2)/clean')))} to {f3(hi(lag1('fitted model (2)/clean')))} for the right model. Line F2 asked for more than 0.05 for both wrong models in every world: the model fitted without a turn stayed below it in {lag1('no turn/clean').filter(v => v <= 0.05).length} of {lag1('no turn/clean').length} worlds ({f3(lo(lag1('no turn/clean')))}), so the line {held('F2')}; even so, it was {fixed(lo(lag1('no turn/clean')) / Math.max(...lag1('fitted model (2)/clean').map(Math.abs)), 1)} times the largest size the right model’s correlation reached. A model that misses some of the motion leaves predictable structure in its surprises, but a mild miss may leave little.</Prose>

<Table caption="Surprise checks on held-out bins, medians over the worlds (expected size: 30). Drift: from bin 3,000." headings={['model', 'mean normalised surprise, bins 2,000–2,999', 'after the drift, bins 3,000–3,999', 'lag-one correlation of surprises', 'first alarm, clean data (window of 50 above the training maximum)', 'first alarm, drift data']} rows={['fitted model (2)', 'too few (1)', 'no turn'].map(m => {
  const c = Fr(`${m}/clean`), d = Fr(`${m}/drift`), med = a => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];
  const al = rows => { const v = rows.map(r => r.nis_alarm_first_bin); const none = v.filter(x => x === null).length; return none === v.length ? 'none' : `${v.length - none} of ${v.length} worlds, median bin ${med(v.filter(x => x !== null))}`; };
  return [m, f2(med(c.map(r => r.nis_2000_3000))), f2(med(d.map(r => r.nis_3000_4000))), f3(med(c.map(r => r.lag1))), al(c), al(d)];
})} />

<Prose>The alarm columns hold a warning of their own, seen after the final runs (no line was fixed for it): a threshold at the largest windowed value seen in training was passed on clean data too, in {Fr('fitted model (2)/clean').filter(r => r.nis_alarm_first_bin !== null).length} of {Fr('fitted model (2)/clean').length} worlds for the right model, because about 1,950 new windows will often exceed the largest of about 1,750 old ones; a threshold should come from the expected distribution of the statistic, not from the training maximum. The rule for an engineer: before trusting a fitted model on new data, check both the size of its surprises against the number of readings and their whiteness, on bins the fit never saw. The raw squared error of predictions also rises with a drift, but it has no expected value to compare with: only the training stretch can say what is normal for it.</Prose>

<H2>{"10. Deeper: where the linear-Gaussian model stops"}</H2>

<p className="sest-deeper">Spike counts are not Gaussian: at low rates most bins hold 0 or 1 spikes, and their variance grows with their mean. A Gaussian filter on raw counts can still work, but its surprises are skewed and its normalised surprise does not have the size it claims; a square-root transform of the counts or a filter built on a Poisson observation model are the usual repairs. We did not run this comparison here (it was dropped to keep within the processor budget). Macke and colleagues (2011) report that a latent dynamical model fitted to cortical population recordings fitted better than coupled generalized linear models, and that a point-process observation model fitted “slightly better” than a Gaussian one <Src id="macke">Macke et al. 2011, abstract</Src>. A nonlinear motion needs the extended or unscented filters (Särkkä, chapters 5 and 9); parameters that change with time need refitting on a sliding window or adaptive filters, which belong to <a href={closed}>Closed-Loop Brain-Computer Interfaces</a>.</p>

<H2>{"What held and what did not"}</H2>

<Prose>Every line below was fixed before the final worlds (seeds 2301 to 2308) were run. Cuts made to keep within the processor budget, approved before the runs they affect: the 3,000-bin cells of the main comparison on 4 worlds, the smoother experiment on 4, the repeated starts on 2 worlds (10 and 6 starts), the count test only at full strength, the Poisson comparison not run. {nHeld} of {R.lines.length} lines held.</Prose>

<Table caption="The success lines, judged on the runs made." headings={['line', 'what it asked', 'result']} rows={R.lines.map(l => [l.id, l.text, l.passed ? 'held' : 'failed'])} />

<H2>{"The answer"}</H2>

<Prose>When does a model of the hidden motion beat simply smoothing the readings? When the hidden state moves by a rule faster than the noise lets a smoother average: with a turn every 10 bins, the fitted model’s present estimate left a median {f3(md(T10, 'fitted model'))} of the signal variance against {f3(md(T10, 'pooling then smoothing'))} for <strong>pooling then smoothing</strong> and {f3(md(t10, 'smoother on each neuron'))} for <strong>a smoother on each neuron</strong>. When the hidden state only drifts, <strong>pooling then smoothing is level with the model</strong> within ±0.010 (the model ahead by {f3(-S1.fitted_minus_pooling_present[0])}, an interval clear of zero): pool, then smooth, and the modelling buys little. For a next-bin forecast, a <strong>window regression</strong> on the last bins of all neurons is within {f3(t10_3000.window_minus_fitted_U.median)} of the model with 3,000 training bins and {f3(t10_300.window_minus_fitted_U.median)} behind with 300: the model’s lead is data efficiency (about 120 numbers against thousands), plus gaps, uncertainty and a self-check. The <strong>last reading</strong> is worse than the training mean.</Prose>

<Prose>What does looking at later readings buy? A cut of {pct(lo(cuts('10/2.0')))} to {pct(hi(cuts('10/2.0')))} in the error with a turn every 10 bins, most of it after a 5-bin wait at noise SD 2. A device chooses a lag; an analysis says when it used the future. How much of a fitted model can be believed? Its eigenvalues (the turn and the fading), its predictions and its likelihood, not its coordinates; nothing about parts no reading reaches; and only after its surprises pass both checks on new data, knowing that whiteness exposed a model with too few components in every world but a model without a turn only in {lag1('no turn/clean').filter(v => v > 0.05).length} of {lag1('no turn/clean').length} (line F2 failed).</Prose>

<Table caption={`Closing table: medians over the worlds, noise SD 2, 1,000 training bins. Present-estimate error is simulation only. Turn every 10 bins and slow world with the count chosen for the fitted model, pooling and the two-step fit; other methods have no count. ${nHeld} of ${R.lines.length} lines held; F2 (whiteness exposing both wrong models in every world) failed.`} headings={['method', 'present-estimate error, turn every 10 bins', 'present-estimate error, slow world', 'next-bin U, turn every 10 bins', 'verdict']} rows={[
  ['last reading', f3(md(t10, 'last reading')), f3(md(s1, 'last reading')), f3(md(t10, 'last reading', 'U')), 'worse than the training mean'],
  ['smoother on each neuron', f3(md(t10, 'smoother on each neuron')), f3(md(s1, 'smoother on each neuron')), f3(md(t10, 'smoother on each neuron', 'U')), 'useless with a fast turn'],
  ['pooling then smoothing', f3(md(T10, 'pooling then smoothing')), f3(md(S1, 'pooling then smoothing')), f3(md(T10, 'pooling then smoothing', 'U')), `level within ±0.010 in the slow world; model ahead by ${f3(-S1.fitted_minus_pooling_present[0])} (${settled(S1.fitted_minus_pooling_present)})`],
  ['window regression', '—', '—', f3(md(t10, 'window regression', 'U')), `${f3(t10.window_minus_fitted_U.median)} behind at 1,000 bins, ${f3(t10_3000.window_minus_fitted_U.median)} at 3,000`],
  ['two-step fit', f3(md(T10, 'two-step fit')), f3(md(S1, 'two-step fit')), f3(md(T10, 'two-step fit', 'U')), 'behind EM in every cell'],
  ['fitted model', f3(md(T10, 'fitted model')), f3(md(S1, 'fitted model')), f3(md(T10, 'fitted model', 'U')), 'ahead where the state turns'],
  ['true model (limit)', f3(md(T10, 'true model (limit)')), f3(md(S1, 'true model (limit)')), f3(md(T10, 'true model (limit)', 'U')), 'a limit, not a rival'],
]} />

<Prose>What the engineer does differently after reading: choose between a smoother and a model by what the hidden state does between readings; fit on early stretches and score on later ones; choose the lag a task can afford instead of filter or smoother; report eigenvalues and predictions, not entries of a fitted matrix; test observability before promising to estimate a component; run both surprise checks on new data before trusting a fit.</Prose>

<H2>{"Run it yourself"}</H2>

<Prose>Everything runs with NumPy and SciPy on one processor thread; no filtering library is used. <code>lds.py</code> holds the model (filter, smoother, fixed lag, EM, the two-step fit, and versions for many equal-length trials); <code>test_lds.py</code> checks it; <code>finals.py</code> runs the experiments world by world; <code>lab_data.py</code> and <code>worked.py</code> make the figures’ numbers; <code>make_results.py</code> summarises the runs and judges the lines. The final runs took {fixed(R.cpu_seconds.total / 60, 1)} minutes of processor time, within the 65 approved. The <a href={files + 'README.md'}>README</a> lists every file.</Prose>
<Program file="test_lds.py" />
<Stdout file="test_lds.stdout.txt" />
<Program file="lab_data.py" />
<Program file="make_results.py" />

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two steps by hand"}</H3>
<Prose>A hidden number drifts as a random walk with push variance 0.5 per bin; each bin it is read once with reading variance 2. The first predicted variance is 3. Compute the first two gains and corrected variances, then the settled gain and the weight of the exponential smoother it becomes.</Prose>
<details><summary>Hint</summary><Prose>Gain = predicted ÷ (predicted + reading variance); corrected = (1 − gain) × predicted; the next predicted variance adds the push. For the settled value solve the quadratic of section 4.</Prose></details>
<details><summary>Solution</summary><Prose>Bin 1: 𝐊 = 3/5 = 0.6, corrected 0.6 × 2 = 1.2. Bin 2: predicted 1.2 + 0.5 = 1.7, 𝐊 = 1.7/3.7 = 0.459, corrected 0.541 × 1.7 = 0.919. Settled: (𝐏<sup>−</sup>)<sup>2</sup> − 0.5𝐏<sup>−</sup> − 1 = 0, 𝐏<sup>−</sup> = (0.5 + √(0.25 + 4))/2 = 1.281; 𝐊 = 1.281/3.281 = 0.390. The smoother’s weight is 0.390.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Which parts can be recovered?"}</H3>
<Prose>Three hidden components: a pair that turns by 90° per bin and keeps its size (rows (0, −1, 0) and (1, 0, 0)), and a third that keeps 0.9 of itself and is not fed by the pair (row (0, 0, 0.9)). Every neuron reads only the first component. (a) Which components can be recovered, by the rank test? (b) Now the third component also feeds the first: the first row becomes (0, −1, 0.5). What changes?</Prose>
<details><summary>Hint</summary><Prose>Stack 𝐂, 𝐂𝐀 and 𝐂𝐀<sup>2</sup> with 𝐂 = (1, 0, 0), and look at the third column.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 𝐂 = (1, 0, 0), 𝐂𝐀 = (0, −1, 0), 𝐂𝐀<sup>2</sup> = (−1, 0, 0): rank 2, and the third column is zero in every row, so the turning pair can be recovered and the third component cannot. (b) 𝐂𝐀 = (0, −1, 0.5) and 𝐂𝐀<sup>2</sup> = (−1, 0, 0.45). The matrix with rows (1, 0, 0), (0, −1, 0.5), (−1, 0, 0.45) has determinant −0.45, not zero: rank 3. The third component now reaches the readings through the first, and can be recovered.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. Stress a fit with drift"}</H3>
<Prose>With <code>lds.py</code>, simulate 30 neurons reading a hidden state that turns once every 16 bins (keep 0.95 per bin, reading noise SD 1.5, seed 77) for 4,000 bins. Fit EM with 2 components on the first 2,000 bins. Over the next 2,000, turn the readout weights of half the neurons slowly, by a total of 60° over the stretch (rotate their two weights). Detect the change with the two surprise checks (a window of 100 bins), report when each first passes the largest value it reached on the training stretch, and compare with refitting EM every 500 bins on the last 1,000.</Prose>
<details><summary>Hint</summary><Prose><code>kalman_filter</code> returns <code>nis</code> and <code>e</code>; compute a running mean of <code>nis</code> and a running lag-one correlation of each neuron’s surprise, averaged over neurons. Keep one clean copy of the data to count false alarms.</Prose></details>
<details><summary>Solution</summary><Prose>This task was designed for this page and its solution was not run by us; no results are given. What to expect from the derivation of section 9: a slow rotation raises the size of the surprises gradually, so the size check passes its threshold some hundreds of bins into the drift; the whiteness check may pass later or not at all, because a readout change leaves the motion right. Refitting tracks the drift at the cost of a fit every 500 bins. On the clean copy, expect false alarms if the threshold is the largest windowed value seen in training: section 9 found that rule fires on clean data in most worlds. Take the threshold from the statistic’s own distribution instead: for a right model, a mean of 100 normalised surprises has mean 30 and SD √(60/100) ≈ 0.77, so a threshold such as 30 + 4 × 0.77 ≈ 33.1 should rarely be passed on clean data (windows overlap, so count alarms per stretch, not per window).</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Reading two fits"}</H3>
<Prose>Two fits of 2-component models to the same 10 ms bins returned step matrices with rows (0.88, −0.30), (0.20, 0.88) and (0.95, −0.15), (0.40, 0.81). For each, find the fading per bin, the half-life in ms and the period in ms. Could both come from the same recording?</Prose>
<details><summary>Hint</summary><Prose>For a 2 × 2 matrix with a complex pair of eigenvalues, modulus = √determinant and cos(angle) = trace/(2 × modulus).</Prose></details>
<details><summary>Solution</summary><Prose>First: determinant 0.7744 + 0.06 = 0.8344, modulus 0.9135; trace 1.76, cos(angle) = 0.88/0.9135 = 0.9634, angle 0.2715 rad. Second: determinant 0.7695 + 0.06 = 0.8295, modulus 0.9108; trace 1.76, cos(angle) = 0.88/0.9108 = 0.9662, angle 0.2607 rad. Half-lives ln 2/−ln 0.9135 = 7.66 bins (77 ms) and ln 2/−ln 0.9108 = 7.42 bins (74 ms); periods 2π/0.2715 = 23.1 bins (231 ms) and 2π/0.2607 = 24.1 bins (241 ms). The entries differ a lot but the eigenvalues nearly agree: they could be two fits of one recording (or of two recordings with very similar dynamics); the entries alone cannot say.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Choose the lag"}</H3>
<Prose>A lag curve at noise SD 3 with 25 ms bins gives the share of the full smoother’s cut reached by waiting 1, 2, 3, 4, 6 and 10 bins: 0.41, 0.63, 0.77, 0.85, 0.93 and 0.98. Choose filter, a fixed lag or the smoother, and the lag in bins, for (a) a cursor updated every bin with a latency budget of 50 ms, (b) an offline analysis of the recording, (c) a stimulus that must follow a detected event within 120 ms, of which 30 ms are needed to deliver it.</Prose>
<details><summary>Hint</summary><Prose>Convert each budget to whole bins; take the largest lag that fits.</Prose></details>
<details><summary>Solution</summary><Prose>(a) 50 ms = 2 bins: a fixed lag of 2, 0.63 of the cut. (b) The full smoother: nothing waits, and the analysis says that it used later readings. (c) 120 − 30 = 90 ms = 3.6 bins, so 3 bins: 0.77 of the cut.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul>
<li>Särkkä (2013), <a href="https://users.aalto.fi/~ssarkka/pub/cup_book_online_20131111.pdf">Bayesian Filtering and Smoothing</a>, the free online copy. Chapters 4, 8 and 12: the filter, the smoother and parameter estimation, with derivations.</li>
<li>Neuromatch Academy, <a href="https://compneuro.neuromatch.io/tutorials/W3D3_HiddenDynamics/student/W3D3_Tutorial3.html">Hidden Dynamics, tutorial 3</a>: the one-dimensional filter as adding information, with a tracked cat; it does not cover the smoother or fitting.</li>
<li>Libraries not run here: pykalman and the state-space module of statsmodels implement filters and fitting; nothing on this page rests on them.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026; Roweis and Ghahramani read on 29 December 2026. Only running text was used; no number was taken from a table or figure of any paper.</Prose>
<ul>
<li id="ref-sarkka">Särkkä, S. (2013), <a href="https://users.aalto.fi/~ssarkka/pub/cup_book_online_20131111.pdf"><em>Bayesian Filtering and Smoothing</em></a>, Cambridge University Press (free online copy). Theorem 4.2 (the Kalman filter), Theorem 8.2 (the Rauch–Tung–Striebel smoother), Theorem 12.5 and Algorithm 12.5 (EM for linear models). Särkkä names Rauch, Tung and Striebel (1965) as the smoother’s origin; not read by us.</li>
<li id="ref-ghahramani">Ghahramani, Z. and Hinton, G. E. (1996), <a href="https://mlg.eng.cam.ac.uk/zoubin/papers/tr-96-2.pdf">Parameter estimation for linear dynamical systems</a>, Technical Report CRG-TR-96-2, University of Toronto. The model and its EM algorithm.</li>
<li id="ref-roweis">Roweis, S. and Ghahramani, Z. (1999), <a href="https://mlg.eng.cam.ac.uk/zoubin/papers/lds.pdf">A unifying review of linear Gaussian models</a>, <em>Neural Computation</em> 11:305–345 (the authors’ preprint of October 1998 was read). Section 2 and its footnote 4: the degeneracy that lets 𝐐 be set to the identity, with the explicit change of coordinates; why 𝐑 cannot be restricted the same way.</li>
<li id="ref-wu">Wu, W., Black, M. J., Gao, Y., Serruya, M., Shaikhouni, A., Donoghue, J. P. and Bienenstock, E. (2002), <a href="https://papers.nips.cc/paper/2002/hash/169779d3852b32ce8b1a1724dbf5217d-Abstract.html">Neural decoding of cursor motion using a Kalman filter</a>, <em>Advances in Neural Information Processing Systems</em> 15, 133–140. Running text: about 40 neurons in the arm area of primary motor cortex, models learned by least squares, Kalman more accurate than a fixed linear filter.</li>
<li id="ref-pei">Pei, F. and colleagues (2021), <a href="https://arxiv.org/abs/2109.04463">Neural Latents Benchmark ’21</a>, arXiv 2109.04463. The definition of co-smoothing; its scores are discussed in Neural Population Dynamics &amp; Latent-State Models.</li>
<li id="ref-macke">Macke, J. H., Buesing, L., Cunningham, J. P., Yu, B. M., Shenoy, K. V. and Sahani, M. (2011), <a href="https://papers.nips.cc/paper/2011/hash/7143d7fbadfa4693b9eec507d9d37443-Abstract.html">Empirical models of spiking in neural populations</a>, <em>Advances in Neural Information Processing Systems</em> 24 (abstract read).</li>
<li>Not read (no open copy found; the journal is a subscription): Kalman, R. E. (1960), A new approach to linear filtering and prediction problems, <em>Journal of Basic Engineering</em> 82:35–45, the paper Särkkä gives as the filter’s origin. It would have let us quote the filter in its original form; every equation here is taken from Särkkä.</li>
<li>Not read: Smith, A. C. and Brown, E. N. (2003), on state-space models with point-process observations. It would have given the filter for spike counts that section 10 describes and does not run.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now write the linear-Gaussian state-space model and say what each matrix means; run one step of the Kalman filter by hand and read its gain; say when the filter becomes an exponential smoother; choose a lag for a device; fit a model by EM and choose its size on held-out bins; say what a fit can identify (eigenvalues, predictions, the likelihood) and what it cannot (coordinates, unread parts); and check a fitted model on new data by the size and the whiteness of its surprises, remembering that whiteness can miss a mild error (line F2 failed: the model without a turn slipped past it in {lag1('no turn/clean').filter(v => v <= 0.05).length} of {lag1('no turn/clean').length} worlds). In our simulations, with a turn every 10 bins, the fitted model left {f3(md(T10, 'fitted model'))} of the signal variance as error against {f3(md(T10, 'pooling then smoothing'))} for pooling then smoothing; in the slow world <strong>pooling then smoothing was level with it</strong> within ±0.010, the model ahead by only {f3(-S1.fitted_minus_pooling_present[0])} (an interval clear of zero); a window regression came within {f3(t10_3000.window_minus_fitted_U.median)} of it on the next-bin forecast with 3,000 training bins; the last reading was worse than the training mean.</Prose>
<Prose>Lessons that continue from here: <a href={dynamics}>Neural Population Dynamics &amp; Latent-State Models</a> starts from the fitted model and asks what its dynamics mean; <a href={rates}>Firing-Rate Models and Recurrent Network Dynamics</a> builds the networks such dynamics might come from; <a href={multi}>Multi-Dimensional Output Prediction &amp; Closed-Loop Decoding</a> builds the velocity Kalman decoder; <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a> describes rhythms without a model. Before this: <a href={hmm}>Hidden Markov Models</a> for the discrete case, <a href={bayes}>Bayesian Inference &amp; Conjugate Priors</a>, <a href={coding}>Neural Population Coding &amp; Tuning Curves</a>, <a href={tsv}>Time-Series Validation &amp; Forecasting Baselines</a>, <a href={rv}>Random Variables, Expectation &amp; Covariance</a>, <a href={mle}>Maximum Likelihood &amp; MAP Estimation</a> and <a href={opening}>Neural Engineering: From Biological Questions to Engineered Systems</a>.</Prose>
</section>
</div>,
};

export default lessonDefinition;
