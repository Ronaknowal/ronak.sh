import { Prose, H2, H3 } from '../../components/content';
import { MathBlock } from '../../components/content/Math.jsx';
import RemoteCodeBlock from '../../components/content/RemoteCodeBlock.jsx';
import { LessonIntro } from '../../components/lesson-labs/LessonElements.jsx';
import { DialsFigure, EnvelopePlot, F1row, f2, f3, FieldFigure, LoopFigure, PhaseWheelFigure, RegimesFigure, SwingsFigure, WindowFigure } from '../../components/lesson-labs/oscillations-reading-flow/OscFigures.jsx';
import { AttentionRigFigure } from '../../components/lesson-labs/oscillations-reading-flow/OscRigFigures.jsx';
import { ClosingMap, CountingFigure, EyeFigure, F2row, lagText, LinkFigure, MatchedFigure, MeasuresFigure, PulseFigure, ResetFigure, WiringsFigure } from '../../components/lesson-labs/oscillations-reading-flow/OscFigures2.jsx';
import { AttentionLab, BehaviourLab, RegimeLab, WiringLab } from '../../components/lesson-labs/oscillations-reading-flow/OscLabs.jsx';
import { Table } from '../../components/lesson-labs/oscillations-reading-flow/OscShared.jsx';
import { results as X } from '../oscillations-results.js';
import '../../components/lesson-labs/neural-lesson-elements.css';
import '../../components/lesson-labs/lesson-flow.css';
import '../../components/lesson-labs/neural-lesson-neutral.css';

const files = '/learn-code/oscillations/';
const Program = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="python" />;
const Output = ({ file }) => <RemoteCodeBlock source={files + file} filename={file} language="text" />;
const Equation = ({ children }) => <div className="neural-equation" tabIndex={0} role="region" aria-label="Equation"><MathBlock>{children}</MathBlock></div>;
const topic = id => `/learn/topic/${id}`;
/* A claim's source, named where the claim stands and linked to its entry under Technical references. */
const Src = ({ id, children }) => <>[source: <a href={`#ref-${id}`}>{children}</a>]</>;
const spikes = topic('spike-trains-local-field-potentials-neural-population-activity'), spectral = topic('spectral-and-time-frequency-analysis-of-neural-signals'),
  rates = topic('firing-rate-models-and-recurrent-network-dynamics-e-i-balance-and-attractors'), states = topic('internally-generated-states-neural-correlates-of-behavior'),
  signals = topic('signals-and-systems-for-neuroengineering'), odes = topic('ordinary-differential-equations-linear-systems'),
  info = topic('neural-information-measures-and-communication-metrics'), perturb = topic('causal-neural-inference-confounding-and-perturbation-evidence'),
  eeg = topic('eeg-event-related-potentials-and-meg-measurement'), closed = topic('closed-loop-neurotechnology-prostheses-and-rehabilitation'),
  bci = topic('brain-computer-interfaces-bci'), testing = topic('hypothesis-testing-confidence-intervals'),
  design = topic('neuroscience-experimental-design-pseudoreplication-and-statistical-power'), simflow = topic('brian2-nengo-neural-simulation-workflows');

/* Every simulated number is read from the data module and rounded once, here. */
const median = v => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const span = v => [Math.min(...v), Math.max(...v)];
const pc = v => `${(Math.floor(1000 * v + 0.5 + 1e-9) / 10).toFixed(1)}%`; // ties up: shares are counts of 400
const hz = v => `${Math.round(v)} Hz`;
const rng3 = ([a, b]) => `${f3(a)} to ${f3(b)}`;
const iv = q => `${f3(q.mean - q.half)} to ${f3(q.mean + q.half)}`;

// F1
const F1 = X.F1;
const runsAt = (mus, s, k = 'env_cv') => mus.flatMap(m => F1row(m, s)[k]);
const SUS = [0.8, 0.95], DAM = [1.05, 1.2], SIG = [0.05, 0.1, 0.2, 0.3];
const susCV = s => span(runsAt(SUS, s)), damCV = s => span(runsAt(DAM, s));
const L1ok = susCV(0.1)[1] < damCV(0.1)[0];
const overlapAt = SIG.find(s => susCV(s)[1] >= damCV(s)[0]);
const rivalMed = (m, s) => median(F1row(m, s).rival_env_cv);
const L2gap = DAM.map(m => [m, median(F1row(m, 0.1).env_cv) - rivalMed(m, 0.1)]);
const L2ok = L2gap.every(([, g]) => Math.abs(g) <= 0.06);
const rivalAll = span(SIG.flatMap(s => [...SUS, ...DAM].map(m => rivalMed(m, s))));
const share6 = (mus, s) => span(mus.map(m => median(F1row(m, s).share6)));
const peakAll = s => span([...SUS, ...DAM].map(m => median(F1row(m, s).f_peak)));
const rivalPeakGap = Math.max(...SIG.flatMap(s => [...SUS, ...DAM].map(m => Math.abs(median(F1row(m, s).f_peak) - median(F1row(m, s).rival_f_peak)))));
const ratioAll = span(SIG.flatMap(s => [...SUS, ...DAM].flatMap(m => F1row(m, s).peak_ratio)));
const cycles = (mus, s) => { const v = mus.flatMap(m => F1row(m, s).cycles_kept).filter(Number.isFinite); return span(v); };
const cv20 = (mus, s) => span(runsAt(mus, s, 'env_cv_20s'));
const L1ok20 = cv20(SUS, 0.1)[1] < cv20(DAM, 0.1)[0];
const driveRows = F1.b.filter(r => r.tau_I === 4).sort((a, b) => a.mu - b.mu);
const driveMed = driveRows.map(r => median(r.f_peak));
const rankOf = v => { const s = [...v].map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = Array(v.length); let i = 0; while (i < s.length) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j += 1; for (let k = i; k <= j; k += 1) r[s[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
const spearman = (() => { const a = rankOf(driveRows.map(r => r.mu)), b = rankOf(driveMed), n = a.length, ma = (n + 1) / 2; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i += 1) { sab += (a[i] - ma) * (b[i] - ma); saa += (a[i] - ma) ** 2; sbb += (b[i] - ma) ** 2; } return sab / Math.sqrt(saa * sbb); })();
const fTop = Math.max(...driveMed), fTopAt = driveRows[driveMed.indexOf(fTop)].mu, fLast = driveMed[driveMed.length - 1];
const hopfBetween = (() => { const k = driveRows.findIndex(r => r.kind === 'ring'); return [driveRows[k - 1].mu, driveRows[k].mu]; })();
const tauRows = mu => F1.b.filter(r => r.mu === mu).sort((a, b) => a.tau_I - b.tau_I);
const tauMed = mu => tauRows(mu).map(r => median(r.f_peak));
const L5ok = [0.8, 1.05].every(mu => tauMed(mu).every((v, i, a) => i === 0 || v < a[i - 1]));
const tauKinds = mu => tauRows(mu).map(r => r.kind);
const halv = F1.halving;
const damMedCV = m => median(F1row(m, 0.1).env_cv);

// F2
const F2 = X.F2, W = ['A drives B', 'hidden source, 2 and 7 ms', 'hidden source, 4 and 4 ms', 'no link', 'A drives B and hidden source'];
const lagMed = w => median(F2row(w, false).lag), plvSpan = w => span(F2row(w, false).plv);
const L6gap = Math.abs(lagMed(W[1]) - lagMed(W[0]));
const above = w => F2row(w, true).above20;
const ci = w => F2row(w, true).above20_ci.map(v => (100 * v).toFixed(0)).join(' to ');
const L7ok = above(W[0]) >= 19 && above(W[4]) >= 19 && [W[1], W[2], W[3]].every(w => above(w) <= 3);
const L8ok = above(W[4]) >= 19;
const conc = (w, k = 'B20') => span(F2row(w, true)[k]);
const lagSpanW = w => span(F2row(w, false).lag);

// F3
const F3 = X.F3, N4 = F3.noise['4.0'], N1 = F3.noise['1.0'];
const truth = F3.true_ppc['0.5'];
const inside = (q, lo, hi) => q.mean - q.half >= lo && q.mean + q.half <= hi;
const clearAbove = q => q.mean - q.half > 1;
const L9 = nz => clearAbove(F3.noise[nz]['rate +20%'].sfc_ratio_t) && inside(F3.noise[nz]['rate +20%'].ppc_ratio_t, 0.9, 1.1);
const L10 = nz => clearAbove(F3.noise[nz]['power +69%'].ppc_ratio_t) && inside(F3.noise[nz]['power +69%'].matched_ratio_t, 0.9, 1.1);
const L11 = nz => clearAbove(F3.noise[nz].timing.ppc_ratio_t) && clearAbove(F3.noise[nz].timing.matched_ratio_t);
const FF = F3.field;
const L12 = FF['power +69%'].coherence_diff_t.mean - FF['power +69%'].coherence_diff_t.half > 0
  && Math.abs(FF['power +69%'].transfer_diff_t.mean) + FF['power +69%'].transfer_diff_t.half <= 0.03
  && FF['link 0.5'].coherence_diff_t.mean - FF['link 0.5'].coherence_diff_t.half > 0 && FF['link 0.5'].transfer_diff_t.mean - FF['link 0.5'].transfer_diff_t.half > 0;
const basePPC = nz => median(F3.noise[nz].base.ppc);
const small = (nz, c, n, m) => median(F3.small[nz][`${c}|${n}`][m]);
const plvFormula = n => Math.sqrt(truth + (1 - truth) / n);
const L12bPLV = nz => small(nz, 'base', 30, 'plv') > plvFormula(30) - 0.02;
const spikesBase = nz => median(F3.noise[nz].base.N);
const ffMed = (c, k) => median(FF[c][k]);

// F4
const F4 = X.F4, row4 = n => F4.rows.find(r => r.row === n), band = F4.band;
const inBand = v => v >= band[0] - 1e-12 && v <= band[1] + 1e-12;
const NORH = ['no course', 'rho 0', 'rho 0.5', 'rho 0.8', 'rho 0.9'];
const COURSE = ['rho 0', 'rho 0.5', 'rho 0.8', 'rho 0.9'];
const shufSpan = span(COURSE.map(n => row4(n).called.shuffle)), arSpan = span(NORH.map(n => row4(n).called.ar1));
const detSpan = span(COURSE.map(n => row4(n).called.detrend4));
const L13ok = inBand(row4('no course').called.shuffle), L14ok = COURSE.every(n => row4(n).called.shuffle > 0.3);
const L15bad = NORH.filter(n => !inBand(row4(n).called.ar1)), L16ok = row4('rho 0.8, rhythm 0.5').called.ar1 >= 0.9;
const cpuMin = X.cpu_seconds / 60;

const okText = ok => (ok ? 'held' : 'failed');

export default {
  title: 'Neural Oscillations & Attention in the Brain',
  readTime: '~50 min read + programs and practice',
  hasIntegratedGuide: true,
  content: () => <div className="osc-lesson lesson-flow neural-lesson neural-lesson-neutral">

<LessonIntro prerequisites="Spike Trains, Local Field Potentials & Neural Population Activity, Signals and Systems for Neuroengineering, Ordinary Differential Equations & Linear Systems, Spectral and Time-Frequency Analysis of Neural Signals and Firing-Rate Models and Recurrent Network Dynamics. Each is reminded in a line where it is used.">Learn what a neural oscillation is as a physical thing, how a loop of excitatory and inhibitory cells makes one in two different ways, what that mechanism predicts that a spectral peak does not, why two rhythms in step do not show that one drives the other, what else rises when attention “raises synchrony”, how a rhythm in behaviour can be found where there is none, and which measurements make a claim about rhythms and attention strong.</LessonIntro>

<Prose opening="route">For a first pass, read sections 1 to 8. Nothing is hidden: every derivation stands in the text, and the practice at the end can wait.</Prose>

<Prose>Two swings hang side by side in a playground. Some afternoons they swing in step for minutes on end; on others they drift apart. On the afternoons when the parent watches the left-hand child closely, the two swings move more in step. Is the left swing pulling the right one along through the shared crossbar? Is the parent, standing between them, simply pushing both? Or did the parent push harder that day, so that both swings went higher and their swaying was easier to see?</Prose>

<SwingsFigure />

<Prose>In the drawing, the <strong>crossbar</strong> is the only path by which swing A could pull swing B. The <strong>parent</strong> pushes both and links neither. The <strong>gusts</strong> push at random. Each of the three questions above names one of these parts.</Prose>

<Prose>A recording asks the same three questions. A monkey keeps its eyes on a dot and attends to one of two drifting gratings while electrodes in two visual areas, V1 and V4, record the local field and spikes. When the grating that drives a V1 site is attended, the gamma rhythm of that site and of the V4 site move more in step <Src id="bosman">Bosman et al. 2012, abstract</Src>. <strong>Does the shared rhythm carry the attended signal from V1 to V4, or does it only come with it? And what would an engineer have to measure before building on the rhythm, for example a stimulator timed to its phase?</strong></Prose>

<AttentionRigFigure />

<Prose>On the left is what the monkey sees: a fixation dot, where its eyes must stay, and two drifting gratings; the cue says which grating to attend, here the left one, ringed. On the right, the same experiment inside the head: a site in V1, at the back of the brain, sees the attended grating, and a site in V4, in front of it, receives from V1, along the arrow. The parts of the swings map onto this: the arrow from V1 to V4 is the crossbar, a common input from elsewhere would be the parent, and the noise of each site the gusts.</Prose>

<Prose><strong>Nothing on this page is about a real patient or a real device.</strong> The networks, recordings and experiments here are simulations whose rules are printed on the page. Each number says where it comes from: <strong>[source: …]</strong> for a paper, named at the mark and linked to its entry under Technical references, <strong>[choice]</strong> for a setting we picked, <strong>[ours]</strong> for our own arithmetic or simulation. A simulated number is never called measured, and a number from a paper never stands in a sentence with one of ours.</Prose>

<Prose>In brief, with our simulated numbers [ours]. A loop of excitatory and inhibitory cells makes a rhythm either as a <strong>sustained</strong> rhythm that runs by itself or as a <strong>damped</strong> ring that noise keeps kicking. Both give a clear spectral peak, and the simplest rival, <strong>filtered noise</strong> (a two-number linear resonator fitted to the trace), puts its peak within {rivalPeakGap.toFixed(0)} Hz of the network's for both (in median). At low noise (SD 0.1) the steadiness of the amplitude told them apart: envelope CV {rng3(susCV(0.1))} for the sustained runs against {rng3(damCV(0.1))} for the damped ones; {overlapAt ? <>from noise SD {overlapAt} on the ranges overlap</> : <>the ranges never overlapped on our grid</>}. The rhythm's frequency followed the drive and the speed of inhibition, as an E/I loop predicts. Two sites locked by a <strong>hidden source</strong> with unequal delays showed a lag within {L6gap.toFixed(1)} ms of a real link's, so <strong>the lag rule (“the leader drives”) names the wrong wiring</strong>, and with equal delays the source still made a “leader” because the two sites differ; <strong>the no-model check, a brief pulse into one site, found the link</strong> in {above(W[0])} of 20 runs and no link in {20 - above(W[1])} of 20 for the hidden source, though beside a common source it found a weaker link in only {above(W[4])} of 20. With every spike's timing fixed, raising the rate by 20 % raised spike-field coherence ({iv(N4['rate +20%'].sfc_ratio_t)} times base) while pairwise phase consistency stayed level; a stronger rhythm raised the phase consistency too ({iv(N4['power +69%'].ppc_ratio_t)} times). <strong>The plain rivals are the rate difference itself and a comparison matched for power and spike count</strong>; in our design the matching kept a real change of timing but was too noisy to show the power effect gone (interval {iv(N4['power +69%'].matched_ratio_t)}). A common test for rhythms in detection called {pc(shufSpan[0])} to {pc(shufSpan[1])} of simulated experiments rhythmic when there was no rhythm and each person had a course over delays; <strong>a test against an aperiodic surrogate</strong> called {pc(arSpan[0])} to {pc(arSpan[1])}.</Prose>

<H2>{"1. What an oscillation is"}</H2>

<Prose>Start with the thing itself. An electrode in the brain sits among many cells. The <strong>local field</strong> it records is mostly the sum of synaptic currents flowing near its tip; <a href={spikes}>Spike Trains, Local Field Potentials &amp; Neural Population Activity</a> builds that field from currents. A rhythm appears in the field when many cells receive their inputs at the same moment of every cycle, so that their currents add up instead of cancelling.</Prose>

<FieldFigure />

<Prose>Walk through it by its labels. The <strong>E</strong> cells (amber, each with a long dendrite rising to the surface) are excitatory pyramidal cells; the small grey cells among their bodies are inhibitory basket cells whose axons <strong>wrap the bodies</strong> of the pyramidal cells. The small arrows are synaptic currents, all drawn at the same moment of one cycle. The <strong>field electrode</strong> sums them. Below, on one time axis of 100 ms, the <strong>field</strong> rises and falls about four times (a rhythm near 40 Hz), and the <strong>spikes</strong> of the four cells fall mostly near its troughs: the cells fire when inhibition has worn off. The drawing is schematic; its trace is drawn, not recorded.</Prose>

<Prose>Because spikes gather at one part of the cycle, it helps to name where in a cycle a moment lies. That is the <strong>phase</strong> φ, in radians.</Prose>

<PhaseWheelFigure />

<Prose>One cycle of the field is unrolled above a circle. Walking once round the circle is walking once through the cycle: 0, π/2, π, 3π/2 and back to 2π. The <strong>excitable half</strong> (shaded) is the part of the cycle when inhibition is lowest; the bars round the circle count spikes in each eighth of the cycle, and most stand in the excitable half. How phase is computed from a recorded trace (a band-pass filter and the analytic signal), how power is estimated and how window length trades time against frequency are taught in <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a>; this page uses those measurements and asks what produces the rhythm and what it can be taken to mean.</Prose>

<Prose>Rhythms are named by frequency band, and the names are ranges that authors choose. Gamma is “30-90 Hz” in one review <Src id="fries">Fries 2015, abstract</Src>, 30–100 Hz in another <Src id="jensen">Jensen and Mazaheri 2010, abstract</Src>, 30–80 Hz in one study of monkey V1 <Src id="ray">Ray and Maunsell 2010, abstract</Src>, 25–90 Hz in another <Src id="burns">Burns, Xing and Shapley 2011, abstract</Src> and 20–80 Hz in a study of mouse barrel cortex <Src id="cardin">Cardin et al. 2009, abstract</Src>. Alpha is 8–13 Hz in Jensen and Mazaheri; Fries groups “alpha-beta” at 8–20 Hz. <strong>A band name is a range somebody chose, not a mechanism and not a mental function.</strong> Two rhythms in one band may come from different circuits, and one circuit may move from one band to another, as section 3 shows.</Prose>

<H2>{"2. How a loop makes a rhythm"}</H2>

<Prose>What makes many cells receive their inputs at the same moment of every cycle? The commonest answer for fast rhythms is a loop between excitation and inhibition: in a review of gamma rhythms, “gamma-band rhythmogenesis is inextricably tied to perisomatic inhibition”, and gamma oscillations “are short-lived and typically emerge from the coordinated interaction of excitation and inhibition” <Src id="buzsaki">Buzsáki and Wang 2012, abstract</Src>. The same review’s body adds the mechanism: inhibitory currents onto the cell bodies synchronise cells more effectively than excitatory currents onto the dendrites, and gamma waves are largely synchronous inhibitory currents from fast-spiking interneurons; it also warns that more power in the gamma band, or more spiking, is not by itself an oscillation <Src id="buzsaki">Buzsáki and Wang 2012</Src>.</Prose>

<LoopFigure />

<Prose>The drawing shows the loop as two populations. <strong>E</strong> excites itself (coupling <em>w</em><sub>EE</sub>) and excites <strong>I</strong> (<em>w</em><sub>IE</sub>); I inhibits E (<em>w</em><sub>EI</sub>, flat arrowhead) and itself (<em>w</em><sub>II</sub>). Couplings are written target first: <em>w</em><sub>EI</sub> is from I onto E. The external drive μ<sub>ext,E</sub> and noise enter E; noise enters I. The four small panels trace one cycle: (1) E rises; (2) E drives I up, which takes I's time constant τ<sub>I</sub>; (3) I silences E; (4) I decays, E is free again, and the cycle repeats. The time one turn of the loop takes sets the rhythm's period.</Prose>

<Prose><a href={rates}>Firing-Rate Models and Recurrent Network Dynamics</a> writes this loop as two equations for the population rates <em>R</em><sub>E</sub> and <em>R</em><sub>I</sub>, finds their fixed point and classifies it from the Jacobian. We use its equations and its program unchanged:</Prose>

<Equation>{"\\tau_E \\frac{dR_E}{dt} = -R_E + F_E(\\mu_E)"}</Equation>
<Equation>{"\\mu_E = \\mu_{\\text{ext},E} + w_{EE} R_E - w_{EI} R_I + \\text{noise}"}</Equation>
<Equation>{"\\tau_I \\frac{dR_I}{dt} = -R_I + F_I(\\mu_I)"}</Equation>
<Equation>{"\\mu_I = \\mu_{\\text{ext},I} + w_{IE} R_E - w_{II} R_I + \\text{noise}"}</Equation>

<Prose>Here the rate curve <em>F</em> is a sigmoid shifted to 0 at zero input, so <strong>rates and drive have no unit</strong> on this page (the rate-model lesson also runs the same program with a curve in Hz and mV). The couplings, gains and thresholds are the oscillatory set of the Neuromatch Academy tutorial on this model (<em>w</em><sub>EE</sub> 6.4, <em>w</em><sub>EI</sub> 4.8, <em>w</em><sub>IE</sub> 6.0, <em>w</em><sub>II</sub> 1.2) <Src id="neuromatch">Neuromatch W2D5 Tutorial 3, the tutorial's choice</Src>; τ<sub>E</sub> = 2 ms and τ<sub>I</sub> = 4 ms are our choice [choice], so that the rhythms fall at about 20 to 55 Hz. The noise is an Ornstein–Uhlenbeck input with a 2 ms time constant [choice]. Near the fixed point the loop has a pair of complex eigenvalues −γ<sub>d</sub> ± i·2π<em>f</em><sub>d</sub>; whether it rings or keeps going depends on the sign of the real part.</Prose>

<RegimesFigure />

<Prose>Read the four panels from the top. On the left, <strong>damped</strong>: in the plane of the two rates the path is a spiral winding into the fixed point (a stable focus, which the rate-model program calls “ring”); every noise kick restarts it, so the trace below has bursts that start and fade. On the right, <strong>sustained</strong>: past the point where the real part changes sign (the Hopf point) the path is a closed loop (a limit cycle, “oscillate”), which noise only jitters; its trace keeps a steady height. The two traces are 200 ms of our simulated runs. The third panel is the rival: <strong>the linear resonator</strong>, white noise passed through a two-number filter (an AR(2) process: its pole radius sets how fast a ring dies, its pole angle the frequency). It makes a peak, and because its output is Gaussian its envelope varies by a fixed amount: an envelope CV (SD of the amplitude ÷ its mean) of √(4/π − 1) ≈ 0.523. The fourth panel is <strong>cycles kept</strong>: many repeats of a damped ring started in step spread into a fan after about 1/γ<sub>d</sub>, so its phase can be forecast only about <em>f</em><sub>d</sub>/γ<sub>d</sub> cycles ahead; with weak noise a limit cycle's phase drifts slowly and is kept for many more. How weak the noise must be is a question for the runs below.</Prose>

<Prose>This program classifies one network of each kind with the rate-model program, runs each for 20 s with noise and fits the resonator to each trace.</Prose>

<Program file="one_rhythm.py" />
<Output file="one_rhythm.stdout.txt" />

<Prose>Both networks have a clear peak, and so does the resonator fitted to each. The difference is in the envelope. Over the final runs (20 runs of 60 s per setting [ours]), every run had a peak far above its background (peak power {Math.round(ratioAll[0])} to {Math.round(ratioAll[1]).toLocaleString('en-US')} times the median power outside it), and the resonator's peak lay within {rivalPeakGap.toFixed(0)} Hz of the network's in median. The plot gathers the envelope CV of every run.</Prose>

<EnvelopePlot />

<Prose>At noise SD 0.1 the sustained runs (amber) lie between {f3(susCV(0.1)[0])} and {f3(susCV(0.1)[1])}, the damped runs (blue) between {f3(damCV(0.1)[0])} and {f3(damCV(0.1)[1])}, and the resonator fitted to each run sits near the Gaussian line (medians {rng3(rivalAll)} over all settings). {overlapAt ? <>At noise SD {overlapAt} and above the two ranges overlap: with strong noise the limit cycle is pushed about so much that its amplitude varies almost as much as a damped ring's, and the damped network's amplitude varies less than filtered noise (seen after the final runs; we did not test why).</> : null} The share of time with power above 6 × its median, the burst statistic of the spectral lesson (1/64 ≈ .016 for any Gaussian rhythm), was {f3(share6(SUS, 0.1)[1])} in every sustained setting at noise 0.1, and medians {f3(share6(DAM, 0.1)[0])} and {f3(share6(DAM, 0.1)[1])} for the two damped drives, with runs from {f3(span(runsAt(DAM, 0.1, 'share6'))[0])} to {f3(span(runsAt(DAM, 0.1, 'share6'))[1])}: a steady amplitude almost never jumps to six times its median, while the damped networks scatter around the Gaussian value too widely for one run to show that they are Gaussian. Seen after the final runs: <strong>cycles kept</strong> did not separate the regimes at noise 0.1: about {cycles(SUS, 0.1).map(v => v.toFixed(1)).join(' to ')} cycles for the sustained runs and {cycles(DAM, 0.1).map(v => v.toFixed(1)).join(' to ')} for the damped ones (our measure counts whole cycles: the first autocorrelation peak below 1/e). Only at the weakest noise did the sustained rhythm keep clearly more ({cycles([0.8], 0.05).map(v => v.toFixed(1)).join(' to ')} at drive 0.8, noise 0.05). In this model, even a self-sustained rhythm lost its phase within a few cycles at moderate noise. With only 20 s of recording the envelope CV ranges {L1ok20 ? 'still did not overlap' : 'already overlapped'} at noise 0.1 (sustained {rng3(cv20(SUS, 0.1))}, damped {rng3(cv20(DAM, 0.1))}).</Prose>

<Prose>Try it in the lab. Which settings give a peak that a filtered-noise rival also gives, and which give a rhythm whose amplitude stays steady?</Prose>

<RegimeLab />

<Prose>At every setting the dashed resonator spectrum peaks within {rivalPeakGap.toFixed(0)} Hz of the solid one (in median): <strong>a peak alone does not say that an oscillator is there.</strong> The envelope says more, and only while the noise is weak. What did recorded gamma look like? In monkey V1, “Gamma-band bursts in LFP data were statistically indistinguishable from those found in filtered broadband noise”, so that the recordings “did not contain clock-like gamma-band signals” <Src id="burns">Burns, Xing and Shapley 2011, abstract</Src>; in awake and anaesthetized monkeys, gamma came in “brief oscillatory epochs (&lt;100 ms on average)” with “stochastic statistics of the incidence and duration of oscillatory events” <Src id="xing">Xing et al. 2012, abstract</Src>. That is consistent with the damped kind; other generators, nonlinear networks among them, would look the same, so it does not prove it. In the playground: gusts on a swing that would stop by itself give the damped kind; a child pumping gives the sustained kind.</Prose>

<H2>{"3. What the mechanism predicts"}</H2>

<Prose>If the rhythm comes from the loop, its frequency should move with whatever changes the time a turn takes. Two dials do that: the drive into E and the time constant of inhibition.</Prose>

<DialsFigure />

<Prose>The top of the drawing puts a dial on each. Below, on the left, each mark is the median peak frequency of 20 runs at one drive (noise 0.1): it rose from {hz(driveMed[0])} at drive {driveRows[0].mu} to {hz(fTop)} at {fTopAt}{fLast < fTop ? <> and then fell back slightly, to {hz(fLast)} at {driveRows[driveRows.length - 1].mu}</> : null} [ours]. The network changed from sustained (hollow) to damped (filled) between drives {hopfBetween[0]} and {hopfBetween[1]}, and the frequency kept rising across that change. On the right, making inhibition slower lowered the frequency at both drives: from {hz(tauMed(0.8)[0])} to {hz(tauMed(0.8)[3])} at drive 0.8 and from {hz(tauMed(1.05)[0])} to {hz(tauMed(1.05)[3])} at 1.05, as τ<sub>I</sub> went from 3 to 6 ms. At drive 1.05 the slower inhibition also tipped the damped network into a sustained rhythm ({tauKinds(1.05).map((k, i) => `${[3, 4, 5, 6][i]} ms: ${k === 'ring' ? 'damped' : 'sustained'}`).join('; ')}). So a change in frequency can come with a change of regime.</Prose>

<Prose>In model networks of spiking cells the frequency is “determined essentially by the ratio of time scales of excitatory and inhibitory currents” and by “the balance between the mean recurrent excitation and inhibition” <Src id="brunel">Brunel and Wang 2003, abstract</Src>. In monkey V1, “gamma frequency increases monotonically with contrast”, and sites as little as 400 µm apart oscillated at different frequencies <Src id="ray">Ray and Maunsell 2010, abstract; the second part as their abstract summarises it</Src>. A locally generated E/I rhythm predicts exactly this, a frequency that follows local drive; a clock of fixed frequency shared across cortex would not. (A common input whose own frequency moved with contrast is not excluded.) Here the playground stops: a swing's period is set by its chain and hardly changes with the push, while a network's frequency moves with its drive.</Prose>

<Prose>That the inhibitory cells set the rhythm has also been tested by setting them. Driving fast-spiking interneurons with light in mouse barrel cortex, at frequencies from 8 to 200 Hz, “amplified gamma”, and “the timing of a sensory input relative to a gamma cycle determined the amplitude and precision of evoked responses” <Src id="cardin">Cardin et al. 2009, abstract</Src>. The second half of that sentence leads to the next question.</Prose>

<H2>{"4. Phase as a window: candidate mechanisms"}</H2>

<Prose>If a cell is more excitable in one half of every cycle, the moment at which an input arrives matters. Two hypotheses build on that.</Prose>

<WindowFigure />

<Prose>In the first row, the receiver's excitability rises and falls each cycle. A volley that arrives <strong>in the window</strong> gets a large response; one that arrives <strong>out of the window</strong> gets a small one. The second row is the proposal called communication through coherence: when two senders converge on one receiver, the one whose rhythm is <strong>in step</strong> with the receiver's excitable half gets through, the one out of step does not. In its author's words, “I propose that synchronization affects communication between neuronal groups”, and attention makes the attended stimulus's representation show “stronger and higher-frequency gamma-band synchronization”, so that it “selectively entrains postsynaptic neurons” <Src id="fries">Fries 2015, abstract</Src>. The third row is a second hypothesis: a slow alpha rhythm as “pulsed inhibition reducing the processing capabilities of a given area”, so that “information is gated by inhibiting task-irrelevant regions” <Src id="jensen">Jensen and Mazaheri 2010, abstract</Src>. Both are hypotheses. A third proposal ties rhythms to the direction of a signal in the cortex: the superficial layers, which send signals forward to the next area, synchronise mainly at gamma, and the deep layers, which send feedback, mainly at alpha and beta, so that forward messages would ride on gamma and feedback on slower rhythms <Src id="bastos">Bastos et al. 2012, a theoretical review</Src>. Cardin's sentence shows that the timing of an input within a cycle can matter; none of the three shows that the brain routes signals this way.</Prose>

<Prose>Rhythms of different frequencies are also said to be coupled, for example the amplitude of gamma rising and falling with the phase of a slower rhythm. Such coupling is easy to find by accident: “apparent CFC can appear because of spectral correlations due to common non-stationarities” <Src id="aru">Aru et al. 2015, abstract; CFC is cross-frequency coupling</Src>. This page does not take it further. Every hypothesis in the drawing needs two rhythms in step, so the next question is what being in step shows.</Prose>

<H2>{"5. Phase locking does not name a wiring"}</H2>

<Prose>Two recorded sites, A and B, whose rhythms keep a steady phase difference are <strong>phase locked</strong>. The phase-locking value (PLV) measures it: the length of the mean of the unit arrows e<sup>i(φ<sub>A</sub> − φ<sub>B</sub>)</sup>, 1 for a fixed difference, near 0 for none. How coherence between two signals is estimated, its bias with few trials, and the zero-lag locking that one source seen by two electrodes produces are taught in the spectral lesson. Here the question is the one the catalogue asks: <strong>does phase locking imply that one region controls another?</strong></Prose>

<WiringsFigure />

<Prose>The drawing holds the two recorded sites fixed and changes only the wiring. In wiring 1, A drives B with a 5 ms delay. In wiring 2, a <strong>hidden source</strong> S (dashed) that no electrode records drives A after 2 ms and B after 7 ms, and nothing links A and B. In wiring 3, S reaches both after 4 ms. Wiring 4 has no link; wiring 5 has both the link and the source. Each site is an E/I network of section 2 (drives 0.90 for A, 0.95 for B, 0.92 for S [choice]); the weights were set on a separate tuning run so that every locked wiring has a PLV of 0.80 (A drives B: {f3(F2.weights[W[0]])}; hidden source: {f3(F2.weights[W[1]])} and {f3(F2.weights[W[2]])}) [ours]. Under each panel stands the median over 20 runs of 30 s.</Prose>

<Prose>The tempting rule reads the wiring from the lag: <strong>the site that leads drives the other</strong>. For linear followers, a source that reaches A after <em>d</em><sub>A</sub> and B after <em>d</em><sub>B</sub> puts B behind A by <em>d</em><sub>B</sub> − <em>d</em><sub>A</sub> whatever links them; a link from A to B with delay <em>d</em><sub>AB</sub> puts B behind by <em>d</em><sub>AB</sub>:</Prose>

<Equation>{"\\text{lag}_{\\text{source}} = d_B - d_A, \\qquad \\text{lag}_{\\text{link}} = d_{AB}"}</Equation>

<Prose>With 2 and 7 ms the source fakes exactly the link's 5 ms. In our networks the lag was {lagText(lagMed(W[0]))} for the link and {lagText(lagMed(W[1]))} for the hidden source (medians; gap {L6gap.toFixed(2)} ms) [ours]. And the equal-delay source, which by the formula should give no lag, gave {lagText(lagMed(W[2]))}: when the two followers differ (here in their drives), each adds its own phase shift at the rhythm's frequency, and a “leader” appears with no delay difference at all. <strong>The lag rule fails twice over.</strong> This is the point made in <a href={states}>Internally Generated States &amp; Neural Correlates of Behavior</a>: a correlation does not say which way it was made, and setting one of the variables does; here it returns with phases.</Prose>

<Prose>The setting here is a brief pulse into A at random times (2 ms long, every 250 to 450 ms, {F2.n_pulses} pulses in 30 s [choice]). A pulse resets A's phase by an amount that depends on where in the cycle it lands. If A drives B, B's phase a fixed time after the pulses is pulled together across pulses; if B is independent of A, B's phase at those times is as scattered as {F2.n_pulses} random angles, whose concentration exceeds {f2(F2.null95)} only 5 % of the time.</Prose>

<PulseFigure />

<Prose>The dashed lines mark the pulses. In the top panel (the link) A's rhythm resets at each pulse and B's follows a few milliseconds later. In the panel below (the hidden source) A resets and B carries on as before. The circles gather B's phase 20 ms after every pulse of the run: bunched on the left, scattered on the right. This program runs both wirings once, prints the lag and the concentration:</Prose>

<Program file="pulse_test.py" />
<Output file="pulse_test.stdout.txt" />

<Prose>Over 20 runs [ours], B's concentration 20 ms after the pulses rose above the chance level in {above(W[0])} of 20 runs with the link (95 % interval {ci(W[0])} %), in {above(W[4])} of 20 with the link plus the source, and in {above(W[1])}, {above(W[2])} and {above(W[3])} of 20 for the two hidden sources and for no link. So the pulse found a link that acted alone, every time, and never invented one. <strong>When a common source also locked the two sites, the pulse found the link in only {above(W[4])} of 20 runs</strong> (95 % interval {ci(W[4])} %; median concentration {f2(median(F2row(W[4], true).B20))} against the chance level {f2(F2.null95)}). Seen after the final runs: in that wiring the link was weaker ({f3(F2.weights[W[4]][0])} against {f3(F2.weights[W[0]])}), because the source provided part of the locking; we did not test whether a longer run or stronger pulses would find it. Explore every wiring, with and without the pulses:</Prose>

<WiringLab />

<Prose>Wiring 2 and wiring 1 differ in the lab only once the pulses are on. Wiring 3 shows a lag although its delays are equal. Wiring 5 shows the limit: with a common input doing part of the locking, a weak link is easy to miss in 30 s. In the playground: tap swing A and watch swing B. If the crossbar links them, B's swing shifts; if the parent alone keeps them together, B goes on as before.</Prose>

<H2>{"6. When attention raises coherence: what else rises"}</H2>

<Prose>The attention results quoted in the opening and section 4 are measured as a rise in synchrony: between spikes and the field, or between the fields of two areas. A rise in a synchrony measure is not yet a change in the timing of spikes. The same attention also raises firing rates (in V4 by 23 %, as <a href={states}>Internally Generated States</a> quotes from Buffalo and colleagues), and it may raise the rhythm's power. Each of those can raise a synchrony measure by itself.</Prose>

<CountingFigure />

<Prose>The drawing keeps the <strong>locking</strong> of spikes to the rhythm fixed in all three rows: the phase histograms on the right have the same shape. In the second row there are more spikes. In the third the rhythm is stronger under the same noise, so the phase read from the field (the grey band of its error) is more accurate. A measure of timing should move in neither row. Three common measures count differently:</Prose>

<MeasuresFigure />

<Prose><strong>PLV</strong> is the length of the mean of the spike-phase arrows. With <em>N</em><sub>sp</sub> independent spike phases whose true locking value is <em>L</em><sub>φ</sub>, its square has the expected value</Prose>

<Equation>{"\\operatorname{E}[\\text{PLV}^2] = L_\\varphi^2 + \\frac{1 - L_\\varphi^2}{N_{\\text{sp}}}"}</Equation>

<Prose>so a few spikes always look locked. <strong>PPC</strong>, the pairwise phase consistency, averages the cosine of the angle between pairs of spikes; it removes that term and is unbiased for <em>L</em><sub>φ</sub>², and “the sample estimate of the PPC is a bias-free and consistent estimator” <Src id="vinck">Vinck et al. 2010, abstract</Src>. We use only pairs of spikes from different trials, so that an error of the phase shared within a trial cannot create locking. <strong>Spike-field coherence</strong> divides the cross-spectrum of spike train and field by both spectra; for a broad class of spiking models it “depends on the expected rate of spiking”, and “This rate dependence confounds the phase locking of spike events” <Src id="lepage">Lepage, Kramer and Eden 2011, abstract</Src>. A last measure is a procedure, not a formula:</Prose>

<MatchedFigure />

<Prose>The <strong>matched comparison</strong> sorts the trials of both conditions into ten bins of band power, keeps the same number of trials from each bin in both conditions (dark bars), draws the spikes down to one count, and only then computes PPC. Whatever differs after that is not the power and not the count.</Prose>

<Prose>Our simulation [ours]: each trial of 1 s has a field made of a 40 Hz rhythm (rms 1) plus white noise (rms 4, or 1 as a second level) [choice]; spikes arrive at 10 Hz as a Poisson process whose rate rises and falls with the rhythm's true phase, with a locking concentration ν<sub>φ</sub> = 0.5 (true <em>L</em><sub>φ</sub>² = {f3(truth)}) [choice]; every measure reads the phase from the field, as a recording must. All conditions share their random numbers and differ only in the named factor; 300 trials per condition, 20 runs. The control that needs the effect is a real change of timing (ν<sub>φ</sub> 0.5 → 0.6).</Prose>

<Table caption="Ratio of each measure to the base condition (rate 10 Hz, rhythm rms 1, locking 0.5), field noise rms 4: mean over 20 runs with its 95 % t interval" headings={['Change from base', 'PLV ratio', 'PPC ratio', 'Spike-field coherence ratio', 'Matched PPC ratio']}
  rows={[['rate +20 %', 'rate +20%'], ['rhythm power +69 %', 'power +69%'], ['both', 'both'], ['timing (locking 0.6)', 'timing']].map(([name, c]) => [name, iv(N4[c].plv_ratio_t), iv(N4[c].ppc_ratio_t), iv(N4[c].sfc_ratio_t), iv(N4[c].matched_ratio_t)])} />

<Prose>Read the table by rows. A 20 % higher rate left PPC {inside(N4['rate +20%'].ppc_ratio_t, 0.9, 1.1) ? 'level (its interval inside 0.9 to 1.1)' : 'not shown to be level (its interval reaches beyond 0.9 to 1.1)'} and raised spike-field coherence. A stronger rhythm raised PPC {clearAbove(N4['power +69%'].ppc_ratio_t) ? 'clearly' : '(not clearly)'} although no spike moved: the base PPC was only {f3(basePPC('4.0'))} against the true {f3(truth)}, because the phase read from a noisy field is wrong by a spread that shrinks as the rhythm strengthens; after matching on power and spike count the ratio was {iv(N4['power +69%'].matched_ratio_t)}{inside(N4['power +69%'].matched_ratio_t, 0.9, 1.1) ? ', level' : <>: the rise was smaller on average, but the interval is too wide to show it gone. Matching keeps only the trials whose power the other condition also reaches (about {Math.round(median(N4['power +69%'].matched_trials))} of 300 here) and so pays for its fairness in noise</>}. The real change of timing raised PPC and kept a rise after matching ({iv(N4.timing.matched_ratio_t)}): the matched measure keeps a true effect. In the quieter field (noise rms 1) the base PPC was {f3(basePPC('1.0'))} and the power effect on PPC {iv(N1['power +69%'].ppc_ratio_t)}. PLV, with about {Math.round(spikesBase('4.0')).toLocaleString('en-US')} spikes per condition here, behaved like PPC; its bias matters at small counts (seen after the final runs): subsampled to 30 spikes, base PLV was {f3(small('4.0', 'base', 30, 'plv'))} and at 100 spikes {f3(small('4.0', 'base', 100, 'plv'))} (medians over runs of the mean of 50 subsamples), while PPC from the same subsamples stayed near its full-count value ({f3(small('4.0', 'base', 30, 'ppc'))} and {f3(small('4.0', 'base', 100, 'ppc'))} against {f3(basePPC('4.0'))}): with few spikes PLV looks locked, PPC does not.</Prose>

<AttentionLab />

<Prose>Between two areas, the same arithmetic holds for the coherence of two fields. Draw the link first:</Prose>

<LinkFigure />

<Prose>The <strong>sender</strong>'s field reaches the <strong>receiver</strong> through a link of gain 0.4 and 8 ms delay; the receiver adds its own rhythm and noise [choice]. If <em>S</em><sub>send</sub>(<em>f</em>) is the sender's power density at the rhythm's frequency (as measured, with the noise it transmits) and <em>S</em><sub>noise</sub>(<em>f</em>) the receiver's own, the coherence |<em>C</em>|² is <em>g</em>²<em>S</em><sub>send</sub>/(<em>g</em>²<em>S</em><sub>send</sub> + <em>S</em><sub>noise</sub>): it rises with the sender's power at a fixed link, while the transfer, cross-spectrum ÷ sender spectrum, reads <em>g</em> itself. Over 20 runs of 60 s [ours], raising the sender's rhythm from rms 1 to 1.3 raised coherence from {f3(ffMed('base', 'coherence'))} to {f3(ffMed('power +69%', 'coherence'))} (median; difference {iv(FF['power +69%'].coherence_diff_t)}), while the transfer moved by {iv(FF['power +69%'].transfer_diff_t)} (true gain 0.4); raising the link to 0.5 moved both. A published reading of inter-areal coherence says the same of real recordings: coherence is “not the cause but the consequence of communication”, and it “depends in a lawful manner on power and phase-locking in the sender and connectivity” <Src id="schneider">Schneider et al. 2021, abstract</Src>.</Prose>

<Prose>One more thing rises in some attention experiments: the eyes move.</Prose>

<EyeFigure />

<Prose>Even during fixation the eyes make small, involuntary saccades. Their rate dips after a stimulus and then rebounds; each one comes with a brief electrical spike from the eye muscles that scalp electrodes, above all those near the eye, pick up as a broadband burst. The induced gamma response of scalp EEG is “tightly time locked to the onset of involuntary miniature eye movements” and “reflects properties of miniature saccade dynamics rather than neuronal oscillations” <Src id="yuval">Yuval-Greenberg et al. 2008, abstract</Src>. If attention changes how the eyes move, it changes this signal too. Measuring the eyes, and how to clean such signals, belongs to <a href={eeg}>EEG, Event-Related Potentials and MEG Measurement</a>.</Prose>

<H2>{"7. Rhythms in behaviour: attention that samples"}</H2>

<Prose>Rhythms are also claimed in behaviour itself. After a flash at one of two places, the chance of detecting a faint target at each place was reported to fluctuate: “a 4 Hz rhythm was directly visible in the time courses of behavioral performance at both stimulus locations”, and “the two rhythms were in antiphase” <Src id="landau">Landau and Fries 2012, abstract</Src>. A review puts it as “Attention itself samples stimuli at a 7-8 Hz theta rhythm” <Src id="fries">Fries 2015, abstract</Src>. Before EEG, phase alone “accounted for at least 16% of variability in detection performance”, strongest “in the theta and alpha frequency bands” <Src id="busch">Busch, Dubois and VanRullen 2009, abstract; flashes at each person's threshold</Src>.</Prose>

<ResetFigure />

<Prose>The timeline is the usual design. A <strong>flash</strong> at one place resets attention; after a <strong>delay</strong> drawn from a grid (here 50 delays, 100 to 1,080 ms in 20 ms steps [choice]) a <strong>target</strong> appears and the person reports it. The curve below is the group's detection rate against delay in one of our simulated experiments that contains <strong>no rhythm</strong>, only each person's own slow course over the delays. A test asks whether the curve has more 4–8 Hz amplitude than chance would give. The question is what “chance” keeps. The common test <strong>shuffles each person's trials across delays</strong>: its null is a flat band, binomial scatter only. Any variation over delays beyond that, slow or not, then counts as a rhythm. The <strong>aperiodic surrogate</strong> instead fits an AR(1) series (one carry-over from each delay to the next) to the detrended curve and asks whether 4–8 Hz exceeds what such slow wandering gives. The spectral lesson makes the same point for field spectra: an aperiodic background is not a rhythm.</Prose>

<Prose>Our simulation [ours]: 12 people, 30 trials per delay; each person's log-odds of detecting is 0.4 plus their own course over the delays, an AR(1) series with SD 0.6 and carry-over ρ<sub>AR</sub>, fixed across their trials, plus a 6 Hz rhythm in some rows [choice]; 400 experiments per row, 300 null draws each. A third, plainer rival removes a fourth-order polynomial instead of a second-order one before shuffling (<strong>detrend-only</strong>).</Prose>

<Table caption="Share of 400 simulated experiments called rhythmic at p < .05 (95 % Wilson interval). Without a rhythm a correct test calls 3.0 % to 7.25 % (the 2.5 % and 97.5 % binomial quantiles of 400 experiments at 5 %)" headings={['Experiments', 'Shuffle-in-time', 'Detrend-only', 'AR(1) surrogate']}
  rows={F4.rows.map(r => [r.row === 'no course' ? 'no course, no rhythm' : r.row.replace('rho', 'ρ').replace('rhythm', '6 Hz rhythm').replace(/^ρ ([0-9.]+)$/, 'ρ $1, no rhythm'), ...['shuffle', 'detrend4', 'ar1'].map(t => `${pc(r.called[t])} (${pc(r.called_ci[t][0])} to ${pc(r.called_ci[t][1])})`)])} />

<Prose>With no course at all the shuffle held its rate ({pc(row4('no course').called.shuffle)}). As soon as each person had a course over delays, it called {pc(shufSpan[0])} to {pc(shufSpan[1])} of rhythm-free experiments rhythmic, including at ρ<sub>AR</sub> = 0, where the course has no slowness at all and is simply different at each delay: <strong>the shuffle tests for any structure over delays, not for a rhythm</strong>. The stronger detrend did not repair it ({pc(detSpan[0])} to {pc(detSpan[1])}). The aperiodic surrogate called {pc(arSpan[0])} to {pc(arSpan[1])} of the rhythm-free experiments rhythmic{L15bad.length ? <> (outside the 3.0–7.25 % band in {L15bad.length} row{L15bad.length > 1 ? 's' : ''}: {L15bad.map(n => n.replace('rho', 'ρ')).join(', ')})</> : ''} and still found the real rhythm: in {pc(row4('rho 0.8, rhythm 0.15').called.ar1)}, {pc(row4('rho 0.8, rhythm 0.25').called.ar1)} and {pc(row4('rho 0.8, rhythm 0.5').called.ar1)} of experiments at the three rhythm sizes.</Prose>

<Prose>A published reanalysis reached the same verdict with other simulations: on 1,000 simulated experiments of each kind of rhythm-free noise, tested at p &lt; .05, the shuffle analysis of Landau and Fries called 21.9% rhythmic when each person’s course was white noise held over trials, 22.6% when it was AR(1) noise and 46.0% when it was a random walk (8.3% on fully random data), while an AR surrogate called 2.7% to 4.4% <Src id="brookshire">Brookshire 2022, Table 1</Src>. Applied to published data sets, the same paper found “no evidence for behavioural rhythms in attentional switching after accounting for aperiodic temporal structure” <Src id="brookshire">Brookshire 2022, abstract</Src>. Its simulations and ours differ in their noise and their analyses; they agree on the direction: a shuffle across delays tests for any structure over delays.</Prose>

<BehaviourLab />

<H2>{"8. The measurements that make a claim strong"}</H2>

<Prose>Each section ended with a plain reading that competes with the rhythm story and a measurement that separates them. The map gathers them.</Prose>

<ClosingMap />

<Table caption="What each claim needs, the rival that competes, our simulated result and what it cannot settle" headings={['Claim', 'Plain reading (rival)', 'What separates them', 'Our result [ours]', 'What it cannot settle']}
  rows={[
    ['a spectral peak is an oscillator', 'filtered noise (the linear resonator)', 'envelope CV, share above 6 × median', `envelope CV at noise 0.1: ${rng3(susCV(0.1))} sustained, ${rng3(damCV(0.1))} damped`, 'with strong noise the regimes overlap; cycles kept did not separate them; a recording is not our model'],
    ['the rhythm is a local E/I loop', 'a clock of fixed frequency', <>frequency against drive and against τ<sub>I</sub></>, `${hz(driveMed[0])} to ${hz(fTop)} across drive`, 'a common input with a moving frequency'],
    ['A drives B', 'a hidden source (lag rule fooled)', 'pulse one site, read the other’s phase', `link alone found in ${above(W[0])} of 20; hidden source flagged in ${above(W[1])} of 20; link beside a source found in ${above(W[4])} of 20`, 'a weak link beside a common source; needs a way to set one site'],
    ['attention changes timing', 'rate or power rose', 'PPC, matched for power and spike count', `rate +20 %: spike-field coherence ${iv(N4['rate +20%'].sfc_ratio_t)} times, PPC level; power +69 %: PPC ${iv(N4['power +69%'].ppc_ratio_t)} times`, 'matching costs trials: here too noisy to show the power effect gone'],
    ['attention samples rhythmically', 'slow (aperiodic) course over delays', 'aperiodic surrogate', `shuffle ${pc(shufSpan[0])} to ${pc(shufSpan[1])}; surrogate ${pc(arSpan[0])} to ${pc(arSpan[1])}`, 'a rhythm much weaker than the course'],
  ]} />

<Prose>For an engineer the plan follows. Record two sites with spikes and fields, and the eyes. Report rate and band power for each condition beside every synchrony number, and compare synchrony with PPC after matching. Never read a wiring from a lag. Test behavioural rhythms against an aperiodic surrogate. Before building a stimulator that fires at a rhythm's phase, measure how many cycles its phase is kept: a damped ring's phase can be forecast only about <em>f</em><sub>d</sub>/γ<sub>d</sub> cycles ahead, and in our model even the sustained rhythm kept only about two cycles at moderate noise. Ask also whether its frequency moves with drive, as section 3 found. And the no-model check stands last: <strong>perturb one rhythm and look</strong> at the other, as the pulse test did here and as light-driven interneurons did in Cardin's study. How such designs are built and controlled belongs to <a href={perturb}>Causal Neural Inference, Confounding and Perturbation Evidence</a>.</Prose>

<H2>{"9. What the final runs were held to"}</H2>

<Prose>The success lines were written down before the final runs, with the seeds (27000 + 100 × part + run for the network runs). Rates of “held” refer to the line as written; a line that failed is printed as failed. Intervals are 95 % t intervals over runs (<a href={testing}>Hypothesis Testing &amp; Confidence Intervals</a>); counts carry 95 % Wilson intervals. A ratio counts as level only if its whole interval lies within 0.9 to 1.1, and a transfer change only within ±0.03.</Prose>

<Table caption="Success lines fixed before the final runs and what the runs gave" headings={['Line', 'What it required', 'Result']}
  rows={[
    ['1', 'at noise 0.1, every sustained run’s envelope CV below every damped run’s', `${okText(L1ok)} (${rng3(susCV(0.1))} against ${rng3(damCV(0.1))})`],
    ['2', 'at noise 0.1, the damped networks’ median envelope CV within ±.06 of the fitted resonator’s', L2ok ? 'held' : `failed: ${L2gap.map(([m, g]) => `drive ${m}: ${g >= 0 ? '+' : '−'}${f3(Math.abs(g))}`).join('; ')} (the damped network’s envelope varies more than filtered noise)`],
    ['3', 'the noise at which the two regimes’ ranges first overlap is printed, whatever it is', overlapAt ? `noise SD ${overlapAt}` : 'no overlap on the grid'],
    ['4', 'peak frequency rises with drive across 0.75 to 1.4 (Spearman above .9 on the medians)', `${okText(spearman > 0.9)} (Spearman ${f3(spearman)}${fLast < fTop ? `; the medians fall back from ${hz(fTop)} to ${hz(fLast)} at the top of the range` : ''})`],
    ['5', 'slower inhibition lowers the peak frequency at both drives', okText(L5ok)],
    ['6', 'the lag of the unequal hidden source within ±1 ms of the link’s (median)', `${okText(L6gap <= 1)} (${L6gap.toFixed(2)} ms)`],
    ['7', 'pulse-locked concentration above chance in at least 19 of 20 runs with a link, at most 3 of 20 without (a check)', `${okText(L7ok)} (${W.map(w => above(w)).join(', ')} of 20 for wirings 1 to 5${L7ok ? '' : '; fails only through wiring 5, which is line 8'})`],
    ['8', 'with link and hidden source, the pulse still finds the link in at least 19 of 20', okText(L8ok)],
    ['9', 'rate +20 %: spike-field coherence ratio clear above 1, PPC ratio inside 0.9 to 1.1 (both noise levels)', `${okText(L9('4.0') && L9('1.0'))} (noise 4: ${iv(N4['rate +20%'].sfc_ratio_t)} and ${iv(N4['rate +20%'].ppc_ratio_t)}; noise 1: ${iv(N1['rate +20%'].sfc_ratio_t)} and ${iv(N1['rate +20%'].ppc_ratio_t)})`],
    ['10', 'power +69 %: PPC ratio clear above 1, matched PPC ratio inside 0.9 to 1.1 (both noise levels)', `${okText(L10('4.0') && L10('1.0'))} (noise 4: ${iv(N4['power +69%'].ppc_ratio_t)} and ${iv(N4['power +69%'].matched_ratio_t)}; noise 1: ${iv(N1['power +69%'].ppc_ratio_t)} and ${iv(N1['power +69%'].matched_ratio_t)})`],
    ['11', 'a real timing change raises PPC, also after matching (both noise levels)', `${okText(L11('4.0') && L11('1.0'))} (noise 4: ${iv(N4.timing.ppc_ratio_t)}, matched ${iv(N4.timing.matched_ratio_t)})`],
    ['12', 'field-field: coherence rises with sender power; transfer change inside ±0.03; a larger link moves both', okText(L12)],
    ['12b', <>at 30 spikes, PLV above √(<em>L</em><sub>φ</sub>² + (1 − <em>L</em><sub>φ</sub>²)/30) − .02 with the true <em>L</em><sub>φ</sub>² (a check)</>, `${okText(L12bPLV('4.0') && L12bPLV('1.0'))} (noise 4: ${f3(small('4.0', 'base', 30, 'plv'))} against ${f3(plvFormula(30) - 0.02)}; noise 1: ${f3(small('1.0', 'base', 30, 'plv'))})`],
    ['13', 'shuffle within 3.0 % to 7.25 % with no course', `${okText(L13ok)} (${pc(row4('no course').called.shuffle)})`],
    ['14', 'shuffle above 30 % at every carry-over with a course and no rhythm', `${okText(L14ok)} (${pc(shufSpan[0])} to ${pc(shufSpan[1])})`],
    ['15', 'AR(1) surrogate within 3.0 % to 7.25 % in every rhythm-free row', L15bad.length ? `failed in ${L15bad.length}: ${L15bad.map(n => `${n.replace('rho', 'ρ')} (${pc(row4(n).called.ar1)})`).join('; ')}` : 'held'],
    ['16', 'AR(1) surrogate finds the 6 Hz rhythm of size 0.5 in at least 90 %', `${okText(L16ok)} (${pc(row4('rho 0.8, rhythm 0.5').called.ar1)})`],
  ]} />

<Prose>Line 12b was mis-specified twice. It used the true locking of the spikes, while every measure reads the phase from the noisy field, which lowers the locking it can see (section 6); and it compared the <em>mean</em> PLV of the subsamples with √(<em>L</em><sub>φ</sub>² + (1 − <em>L</em><sub>φ</sub>²)/<em>N</em><sub>sp</sub>), which is the root mean square √E[PLV²], always a little larger than the mean. With the locking of the read phases (the full-count PPC), the expected mean PLV of 30 phases is .202 and .231 (400,000 simulated sets of 30 von Mises phases in <a href={files + 'plv_mean_check.py'}><code>plv_mean_check.py</code></a>, seen after the final runs), within .001 of the observed values; the line's formula gives .224 and .254. We print the line as written. The step-halving check (dt 0.05 against 0.1 ms, 20 s, drive 1.05) gave peaks of {hz(halv['0.05'].f_peak)} and {hz(halv['0.1'].f_peak)} and envelope CVs of {f3(halv['0.05'].env_cv)} and {f3(halv['0.1'].env_cv)}; the two steps draw different noise sequences, and both differences lie within the run-to-run spread at that setting ({rng3(span(F1row(1.05, 0.1).env_cv))} over 20 runs of 60 s), so the step does not decide any result. All final runs together used {cpuMin.toFixed(1)} processor minutes. The programs and their data are listed in the <a href={files + 'README.md'}>README</a> and <a href={files + 'data-provenance.md'}>data provenance</a>; the rate equations come from <code>ratemodel.py</code>, the file of the rate-model lesson, copied unchanged and checked by <code>test_ratemodel_copy.py</code>.</Prose>

<section className="lesson-ending lesson-ending--practice" data-lesson-ending="practice">
<H2>{"Practice"}</H2>
<Prose>Tasks 1, 2, 3, 5 and 6 need paper only. Task 4 needs Python with NumPy. Every study in these tasks is invented.</Prose>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"1. Two lock-ins"}</H3>
<Prose>In two experiments, sites X and Y lock with a phase-locking value of .7, and Y lags X by 3 ms. In the first, brief stimulation of X shifts Y's phase; in the second it does not. Draw a wiring for each, and say what a third experiment could add if X could not be stimulated at all.</Prose>
<details><summary>Hint</summary><Prose>Which wiring of section 5 gives a lag without any link? What else could be set or recorded?</Prose></details>
<details><summary>Solution</summary><Prose>First experiment: X drives Y (or a path through X reaches Y), since setting X's phase moves Y's. Second: a common source reaches both, X earlier than Y by about 3 ms in effect, or the two differ enough that a source with equal delays still puts X ahead; nothing from X reaches Y. Without stimulating X: stimulate Y and check that X does not follow (it would if Y drove X); record a third candidate site and test whether conditioning on it removes the locking; or record across states in which the candidate source is silenced or changes frequency and see whether X and Y follow it together. None of these is as direct as setting X.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"2. Cycles kept"}</H3>
<Prose>A damped ring at 30 Hz has a decay rate γ<sub>d</sub> = 45 per second. About how many cycles ahead can its phase be forecast usefully? A stimulator reads the phase and must fire 50 ms later: how much of the phase information is left by then?</Prose>
<details><summary>Hint</summary><Prose>Cycles kept ≈ <em>f</em><sub>d</sub>/γ<sub>d</sub>; the phase's predictability decays like e<sup>−γ<sub>d</sub>t</sup>.</Prose></details>
<details><summary>Solution</summary><Prose>30/45 ≈ 0.67 cycles: less than one cycle. After 50 ms (1.5 cycles), e<sup>−45 × 0.05</sup> = e<sup>−2.25</sup> ≈ 0.11 of the forecast's concentration is left: the stimulator would fire at a phase barely better than random. It needs a shorter delay, a sustained rhythm, or a design that does not depend on forecasting the phase.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"3. A coherence rise"}</H3>
<Prose>A study reports that attention raised spike-field coherence by 15 % and the firing rate by 18 %. List what you would ask for before accepting a change of timing. Then compute the expected PLV with no locking at all for 40 and for 400 spikes.</Prose>
<details><summary>Hint</summary><Prose>With no locking, E[PLV²] = 1/<em>N</em><sub>sp</sub>; for large <em>N</em><sub>sp</sub> the mean length of the resultant of <em>N</em><sub>sp</sub> random unit arrows is about √(π/(4<em>N</em><sub>sp</sub>)).</Prose></details>
<details><summary>Solution</summary><Prose>Ask for: PPC (or another unbiased measure) instead of spike-field coherence; the comparison repeated with spikes subsampled to equal counts and trials matched on band power; the band power in each condition; eye movements in each condition; and a control showing that the analysis detects a real timing change. With no locking: √(π/160) ≈ 0.140 for 40 spikes and √(π/1600) ≈ 0.044 for 400. A difference in spike count alone moves PLV.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"4. Two nulls in code"}</H3>
<Prose>Simulate one experiment: 10 people, 36 delays in 25 ms steps, 40 trials per delay; each person's log-odds of detecting is 0.3 plus their own AR(1) course over the delays (SD 0.5, carry-over 0.7), and no rhythm. Compute the largest 4–8 Hz amplitude of the group curve after removing a second-order polynomial, and its p value against 500 shuffles of each person's trials across delays and against 500 AR(1) surrogates fitted to the detrended curve. Repeat for 200 experiments and report how often each test says p &lt; .05.</Prose>
<details><summary>Hint</summary><Prose>Shuffling a person's trials across delays keeps their total hits and spreads them evenly: <code>rng.multivariate_hypergeometric([40] * 36, hits, size=500)</code> draws it directly. For the surrogate, estimate the lag-1 correlation of the detrended curve and generate series with that carry-over and the same SD.</Prose></details>
<details><summary>Solution</summary><Prose>The shuffle's null keeps only binomial scatter, so the person-level courses push the observed amplitude above it in most experiments. This program does the task as written:</Prose><Program file="practice_4_solution.py" /><Output file="practice_4_solution.stdout.txt" /><Prose>The shuffle called 63.0 % of the 200 rhythm-free experiments rhythmic; the AR(1) surrogate called 8.5 % (17 of 200; a 95 % Wilson interval runs from 5.4 % to 13.2 %), somewhat above its nominal 5 %. How the AR(1) is fitted matters with only 36 delays: the carry-over estimated from one detrended curve is uncertain, and another fit (another detrend, a window, a corrected p value) can give another rate; we did not test which choice holds 5 % best. The shuffle answers “is there any structure over delays?”, the surrogate “is there more 4–8 Hz than slow wandering gives?”. Only the second is a question about a rhythm.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"5. Transfer: a stimulator timed to a rhythm"}</H3>
<Prose>A team plans to stimulate at the trough of a 6 Hz rhythm read from a surface electrode, in a simulation of a closed-loop device. Name the checks you would run first, and for each, the result that would stop the plan.</Prose>
<details><summary>Hint</summary><Prose>Sections 2, 3 and 6: what kind of rhythm, how stable its frequency, what else the electrode sees, and what a sham must control.</Prose></details>
<details><summary>Solution</summary><Prose>Sustained or damped: the envelope's steadiness and the cycles kept; a ring that keeps less than the delay between reading and firing stops the plan. Frequency stability: how the peak moves with drive or state; a frequency that drifts by more than the forecast can follow stops it. Other sources: eye and muscle signals at the electrode; a rhythm that follows saccades or movement stops it. Sham: stimulation at random phases with the same count and timing statistics; no difference from the sham means no phase-specific effect. Each check gives a number that a rule of the plan can be written against.</Prose></details>
</div>

<div className="lesson-exercise" data-lesson-exercise="">
<H3>{"6. The swings"}</H3>
<Prose>On days the parent watches the left child closely, both swings go higher and move more in step. Name one change to the playground that would tell whether the crossbar or the parent makes them move together, and one reason why “they go higher” alone could make them look more in step.</Prose>
<details><summary>Hint</summary><Prose>Section 5 for the first part, section 6 for the second.</Prose></details>
<details><summary>Solution</summary><Prose>Tap one swing (or hold it still for a moment) while the parent keeps pushing, and watch whether the other swing's timing changes: through the crossbar it would, through the parent alone it would not. Or ask the parent to stop pushing for a while and see whether the swings stay in step. Higher swings are easier to time against the wind's random pushes, just as a stronger rhythm gives a more accurate phase; a measure of being in step can rise without any change in how they are linked.</Prose></details>
</div>
</section>

<section className="lesson-ending lesson-ending--further-learning" data-lesson-ending="further-learning">
<H2>{"Further learning"}</H2>
<ul><li>Fries (2015), <a href="https://europepmc.org/article/PMC/PMC4605134">Rhythms for cognition: communication through coherence</a>, the hypothesis of section 4 in full, by its author.</li>
<li>Schneider and colleagues (2021), <a href="https://europepmc.org/article/PMC/PMC8691951">A mechanism for inter-areal coherence through communication based on connectivity and oscillatory power</a>, the rival reading of section 6.</li>
<li>Burns, Xing and Shapley (2011), <a href="https://europepmc.org/article/PMC/PMC3518456">Is gamma-band activity in the local field potential of V1 cortex a “clock” or filtered noise?</a>, the question of section 2 asked of real recordings.</li>
<li>Fries, Reynolds, Rorie and Desimone (2001), Modulation of oscillatory neuronal synchronization by selective visual attention, <em>Science</em> 291:1560, an early report on attention and gamma synchronization in V4 (not read by us beyond its record).</li></ul>
</section>

<section className="lesson-ending lesson-ending--references" data-lesson-ending="references">
<H2>{"Technical references"}</H2>
<Prose>Read on 27 December 2026 as abstracts served by the Europe PMC search service, unless stated; Bastos and colleagues (2012), Brookshire (2022) and Buzsáki and Wang (2012) in full on 29 December. Every quotation comes from an abstract or running text; the only numbers taken from a table are Brookshire’s, marked where they stand.</Prose>
<ul>
<li id="ref-aru">Aru et al. (2015), Untangling cross-frequency coupling in neuroscience, <em>Current Opinion in Neurobiology</em> 31:51. <a href="https://doi.org/10.1016/j.conb.2014.08.002">doi</a>.</li>
<li id="ref-bastos">Bastos, Usrey, Adams, Mangun, Fries and Friston (2012), Canonical microcircuits for predictive coding, <em>Neuron</em> 76:695. Full text read on PubMed Central on 29 December 2026: the layers that send forward and feedback, and their gamma and alpha/beta synchrony; a theoretical review. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3777738/">PubMed Central</a>.</li>
<li id="ref-bosman">Bosman et al. (2012), Attentional stimulus selection through selective synchronization between monkey visual areas, <em>Neuron</em> 75:875. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3457649/">PubMed Central</a>.</li>
<li id="ref-brookshire">Brookshire (2022), Putative rhythms in attentional switching can be explained by aperiodic temporal structure, <em>Nature Human Behaviour</em> 6:1266. Full text read on PubMed Central on 29 December 2026; the false-positive rates from its Table 1, read as the HTML table there. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9489532/">PubMed Central</a>.</li>
<li id="ref-brunel">Brunel and Wang (2003), What determines the frequency of fast network oscillations with irregular neural discharges? I, <em>Journal of Neurophysiology</em> 90:415. <a href="https://doi.org/10.1152/jn.01095.2002">doi</a>.</li>
<li id="ref-burns">Burns, Xing and Shapley (2011), <em>Journal of Neuroscience</em> 31:9658. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3518456/">PubMed Central</a>.</li>
<li id="ref-busch">Busch, Dubois and VanRullen (2009), The phase of ongoing EEG oscillations predicts visual perception, <em>Journal of Neuroscience</em> 29:7869. <a href="https://doi.org/10.1523/JNEUROSCI.0113-09.2009">doi</a>.</li>
<li id="ref-buzsaki">Buzsáki and Wang (2012), Mechanisms of gamma oscillations, <em>Annual Review of Neuroscience</em> 35:203. Abstract read on 27 December, the full text on PubMed Central on 29 December 2026. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4049541/">PubMed Central</a>.</li>
<li id="ref-cardin">Cardin et al. (2009), Driving fast-spiking cells induces gamma rhythm and controls sensory responses, <em>Nature</em> 459:663. <a href="https://doi.org/10.1038/nature08002">doi</a>.</li>
<li id="ref-fries">Fries (2015), Rhythms for cognition: communication through coherence, <em>Neuron</em> 88:220. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4605134/">PubMed Central</a>.</li>
<li id="ref-jensen">Jensen and Mazaheri (2010), Shaping functional architecture by oscillatory alpha activity: gating by inhibition, <em>Frontiers in Human Neuroscience</em> 4:186. <a href="https://doi.org/10.3389/fnhum.2010.00186">doi</a>.</li>
<li id="ref-landau">Landau and Fries (2012), Attention samples stimuli rhythmically, <em>Current Biology</em> 22:1000. <a href="https://doi.org/10.1016/j.cub.2012.03.054">doi</a>.</li>
<li id="ref-lepage">Lepage, Kramer and Eden (2011), The dependence of spike field coherence on expected intensity, <em>Neural Computation</em> 23:2209. <a href="https://doi.org/10.1162/NECO_a_00169">doi</a>.</li>
<li id="ref-ray">Ray and Maunsell (2010), Differences in gamma frequencies across visual cortex restrict their possible use in computation, <em>Neuron</em> 67:885. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3001273/">PubMed Central</a>.</li>
<li id="ref-schneider">Schneider et al. (2021), <em>Neuron</em> 109:4050. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8691951/">PubMed Central</a>.</li>
<li id="ref-vinck">Vinck, van Wingerden, Womelsdorf, Fries and Pennartz (2010), The pairwise phase consistency: a bias-free measure of rhythmic neuronal synchronization, <em>NeuroImage</em> 51:112. <a href="https://doi.org/10.1016/j.neuroimage.2010.01.073">doi</a>.</li>
<li id="ref-xing">Xing et al. (2012), Stochastic generation of gamma-band activity in primary visual cortex of awake and anesthetized monkeys, <em>Journal of Neuroscience</em> 32:13873. <a href="https://doi.org/10.1523/JNEUROSCI.5644-11.2012">doi</a>.</li>
<li id="ref-yuval">Yuval-Greenberg, Tomer, Keren, Nelken and Deouell (2008), Transient induced gamma-band response in EEG as a manifestation of miniature saccades, <em>Neuron</em> 58:429. <a href="https://doi.org/10.1016/j.neuron.2008.03.027">doi</a>.</li>
<li id="ref-neuromatch">Neuromatch Academy, Computational Neuroscience, W2D5 Tutorial 3 (Wilson–Cowan model): equations and the oscillatory parameter set. <a href="https://compneuro.neuromatch.io/tutorials/W2D5_DynamicalSystems/student/W2D5_Tutorial3.html">the tutorial</a>.</li>
</ul>
</section>

<section className="lesson-ending lesson-ending--next" data-lesson-ending="next">
<H2>{"Readiness and next study"}</H2>
<Prose>You can now draw what makes a field rhythm (cells, synaptic currents, an electrode) and say what phase is. You can draw the E/I loop, say why it makes a rhythm in two ways, sustained and damped, and tell them apart by the envelope while noise is weak (not by how many cycles the phase is kept, which was about two in both at moderate noise); you know that a spectral peak alone does not, because filtered noise, the simplest rival, makes the same peak. You expect a loop's frequency to follow drive and inhibition. You know that a lag between two locked rhythms does not name a wiring, that a hidden source fakes a leader even with equal delays, and that pulsing one site and reading the other's phase found a link acting alone every time, but missed a weaker link beside a common source in most runs. You report rate and power beside any synchrony number, prefer PPC to PLV and spike-field coherence, match on power and spike count when the data allow it (matching costs trials: in our runs it was too noisy to show the power effect removed), and treat the rate difference as the plain rival for an attention effect. You test a rhythm in behaviour against an aperiodic surrogate, not a shuffle, and you record the eyes.</Prose>
<Prose>In one line: a peak is not a clock, a lag is not a wire, a rise in coherence is not yet a change of timing, and only perturbing one rhythm shows what it drives.</Prose>
<Prose>Lessons that continue from here: <a href={info}>Neural Information Measures and Communication Metrics</a> asks how much a signal carries, in bits; <a href={perturb}>Causal Neural Inference, Confounding and Perturbation Evidence</a> builds the perturbation designs of section 8; <a href={eeg}>EEG, Event-Related Potentials and MEG Measurement</a> treats scalp rhythms and their artifacts as measurements; <a href={closed}>Closed-Loop Neurotechnology, Prostheses and Rehabilitation</a> and <a href={bci}>Brain-Computer Interfaces (BCI)</a> use rhythms in devices. <a href={rates}>Firing-Rate Models and Recurrent Network Dynamics</a> holds the loop's equations, <a href={spectral}>Spectral and Time-Frequency Analysis of Neural Signals</a> the measurements, <a href={simflow}>Brian2, Nengo &amp; Neural Simulation Workflows</a> the habits of checking a simulation, and <a href={design}>Neuroscience Experimental Design, Pseudoreplication and Statistical Power</a> what counts as a sample.</Prose>
</section>
</div>,
};
